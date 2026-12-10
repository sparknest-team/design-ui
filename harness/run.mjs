#!/usr/bin/env node
import { execFileSync, spawn } from 'node:child_process'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const tasksDir = resolve(__dirname, 'tasks')
const reportsDir = resolve(__dirname, 'reports')
const workspaceParent = resolve(__dirname, '..', '..')

function sanitizeText(text) {
  if (!text) return ''
  return String(text)
    .replace(/\b(?:\d{1,3}\.){3}\d{1,3}(?::\d+)?\b/g, '[REDACTED_IP]')
    .replace(/\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9_]{20,}\b/g, '[REDACTED_TOKEN]')
    .replace(/\bsk-[A-Za-z0-9_-]{16,}\b/g, '[REDACTED_KEY]')
    .replace(/\bBearer\s+[A-Za-z0-9._~+/=-]+/gi, 'Bearer [REDACTED_TOKEN]')
    .replace(/((?:token|secret|password|api[_-]?key)\s*[=:]\s*)[^\s"',;]+/gi, '$1[REDACTED]')
}

function parseArgs(argv) {
  const opts = {
    list: false,
    all: false,
    task: null,
    executor: 'agy',
    model: 'gemini-4-carbon-medium',
    keep: false,
    dryRun: false,
    help: false,
  }
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--list') opts.list = true
    else if (arg === '--all') opts.all = true
    else if (arg === '--keep') opts.keep = true
    else if (arg === '--dry-run') opts.dryRun = true
    else if (arg === '--help' || arg === '-h') opts.help = true
    else if (arg === '--task') opts.task = argv[++i] ?? null
    else if (arg.startsWith('--task=')) opts.task = arg.slice('--task='.length)
    else if (arg === '--executor') opts.executor = argv[++i] ?? null
    else if (arg.startsWith('--executor=')) opts.executor = arg.slice('--executor='.length)
    else if (arg === '--model') opts.model = argv[++i] ?? null
    else if (arg.startsWith('--model=')) opts.model = arg.slice('--model='.length)
    else throw new Error(`Unknown argument: ${arg}`)
  }
  return opts
}

function printUsage() {
  console.log(`Usage:
  node harness/run.mjs --list
  node harness/run.mjs --task <id> [--executor agy|none] [--model <model>] [--keep] [--dry-run]
  node harness/run.mjs --all [--executor agy|none] [--model <model>] [--keep] [--dry-run]`)
}

function loadTasks() {
  const entries = readdirSync(tasksDir)
    .filter((file) => file.endsWith('.json'))
    .sort()
  return entries.map((file) => {
    const fullPath = join(tasksDir, file)
    const data = JSON.parse(readFileSync(fullPath, 'utf8'))
    return { ...data, _file: file, _path: fullPath }
  })
}

function resolveTask(tasks, query) {
  return tasks.find(
    (t) =>
      t.id === query ||
      t._file === query ||
      t._file === `${query}.json` ||
      t._file.startsWith(`${query}-`),
  )
}

function formatIsoFilename(date = new Date()) {
  return date.toISOString().replace(/[:.]/g, '-')
}

function linkWorkspaceNodeModules(repoDir, worktreeDir) {
  const rootModules = join(repoDir, 'node_modules')
  const targetRootModules = join(worktreeDir, 'node_modules')
  if (existsSync(rootModules) && !existsSync(targetRootModules)) {
    symlinkSync(rootModules, targetRootModules, 'dir')
  }
  const packagesDir = join(repoDir, 'packages')
  if (!existsSync(packagesDir)) return
  for (const entry of readdirSync(packagesDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue
    const pkgModules = join(packagesDir, entry.name, 'node_modules')
    const targetPkgDir = join(worktreeDir, 'packages', entry.name)
    const targetPkgModules = join(targetPkgDir, 'node_modules')
    if (existsSync(pkgModules) && existsSync(targetPkgDir) && !existsSync(targetPkgModules)) {
      symlinkSync(pkgModules, targetPkgModules, 'dir')
    }
  }
}

function collectDiffInfo(worktreeDir) {
  const statOut = execFileSync('git', ['-C', worktreeDir, 'diff', '--stat'], {
    encoding: 'utf8',
  }).trim()
  const isNodeModulesEntry = (p) => /(?:^|\/)node_modules(?:\/|$)/.test(p)
  const trackedNames = execFileSync('git', ['-C', worktreeDir, 'diff', '--name-only'], {
    encoding: 'utf8',
  })
    .split('\n')
    .map((s) => s.trim())
    .filter((s) => Boolean(s) && !isNodeModulesEntry(s))
  const untrackedNames = execFileSync(
    'git',
    ['-C', worktreeDir, 'ls-files', '--others', '--exclude-standard'],
    { encoding: 'utf8' },
  )
    .split('\n')
    .map((s) => s.trim())
    .filter((s) => Boolean(s) && !isNodeModulesEntry(s))

  const allFiles = Array.from(new Set([...trackedNames, ...untrackedNames]))
  let insertions = 0
  let deletions = 0
  const insMatch = /(\d+)\s+insertions?\(\+\)/.exec(statOut)
  const delMatch = /(\d+)\s+deletions?\(-\)/.exec(statOut)
  if (insMatch) insertions = Number(insMatch[1])
  if (delMatch) deletions = Number(delMatch[1])

  const summaryParts = []
  if (statOut) summaryParts.push(statOut.split('\n').at(-1).trim())
  if (untrackedNames.length > 0) summaryParts.push(`${untrackedNames.length} untracked file(s)`)

  return {
    stat: statOut,
    summary: summaryParts.join('; ') || '0 files changed',
    trackedFiles: trackedNames,
    untrackedFiles: untrackedNames,
    files: allFiles,
    filesChanged: allFiles.length,
    insertions,
    deletions,
  }
}

function runProcess({ command, args, cwd, env, shell = false, timeoutSec = 300, stdinIgnore = true }) {
  return new Promise((resolvePromise) => {
    const started = Date.now()
    let stdout = ''
    let stderr = ''
    let timedOut = false

    const child = spawn(command, args, {
      cwd,
      env,
      shell,
      detached: true,
      stdio: [stdinIgnore ? 'ignore' : 'pipe', 'pipe', 'pipe'],
    })

    child.stdout.on('data', (chunk) => {
      stdout += chunk.toString()
    })
    child.stderr.on('data', (chunk) => {
      stderr += chunk.toString()
    })

    const killGroup = (signal) => {
      try {
        process.kill(-child.pid, signal)
      } catch {
        try {
          child.kill(signal)
        } catch {
          // process already exited
        }
      }
    }

    let timer = null
    let forceKillTimer = null
    if (timeoutSec && timeoutSec > 0) {
      timer = setTimeout(() => {
        timedOut = true
        killGroup('SIGTERM')
        forceKillTimer = setTimeout(() => killGroup('SIGKILL'), 3000)
      }, timeoutSec * 1000)
    }

    child.on('error', (err) => {
      if (timer) clearTimeout(timer)
      if (forceKillTimer) clearTimeout(forceKillTimer)
      resolvePromise({
        code: -1,
        signal: null,
        timedOut,
        durationMs: Date.now() - started,
        stdout,
        stderr: `${stderr}\n${err.message}`.trim(),
      })
    })

    child.on('close', (code, signal) => {
      if (timer) clearTimeout(timer)
      if (forceKillTimer) clearTimeout(forceKillTimer)
      resolvePromise({
        code: code ?? -1,
        signal,
        timedOut,
        durationMs: Date.now() - started,
        stdout,
        stderr,
      })
    })
  })
}

function checkRelativePathDependencies(cmd, worktreeDir) {
  const matches = cmd.matchAll(/(?:^|\s)(\.\.\/[^\s"'`;&|]+)/g)
  for (const match of matches) {
    const relTarget = match[1]
    const resolvedTarget = resolve(worktreeDir, relTarget)
    if (!existsSync(resolvedTarget)) {
      return `Missing relative command dependency: ${relTarget} (resolved from worktree to ${resolvedTarget})`
    }
  }
  return null
}

function extractFailureReason(result) {
  if (result.timedOut) {
    return `Timed out after ${(result.durationMs / 1000).toFixed(1)}s`
  }
  const combined = sanitizeText(`${result.stderr}\n${result.stdout}`.trim())
  if (!combined) return `Exited with code ${result.code}`
  const lines = combined
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
  const tail = lines.slice(-6).join(' | ')
  return tail.length > 360 ? `${tail.slice(0, 357)}...` : tail
}

async function evaluateJudge(judge, worktreeDir, diffInfo) {
  const weight = Number(judge.weight ?? 1)
  const started = Date.now()

  if (judge.type === 'file') {
    const target = resolve(worktreeDir, judge.path)
    const pass = existsSync(target)
    return {
      name: judge.name,
      type: judge.type,
      weight,
      pass,
      durationMs: Date.now() - started,
      reason: pass ? null : `File not found: ${judge.path}`,
    }
  }

  if (judge.type === 'diff') {
    const minFiles = Number(judge.min_files ?? 1)
    const count = diffInfo.filesChanged
    const pass = count >= minFiles
    return {
      name: judge.name,
      type: judge.type,
      weight,
      pass,
      durationMs: Date.now() - started,
      reason: pass ? null : `Modified files (${count}) < min_files (${minFiles})`,
    }
  }

  if (judge.type === 'cmd') {
    const missingDep = checkRelativePathDependencies(judge.cmd, worktreeDir)
    if (missingDep) {
      return {
        name: judge.name,
        type: judge.type,
        cmd: judge.cmd,
        weight,
        pass: false,
        durationMs: Date.now() - started,
        reason: sanitizeText(missingDep),
      }
    }

    const result = await runProcess({
      command: judge.cmd,
      args: [],
      cwd: worktreeDir,
      env: process.env,
      shell: true,
      timeoutSec: Number(judge.timeout ?? 180),
    })
    const pass = !result.timedOut && result.code === 0
    return {
      name: judge.name,
      type: judge.type,
      cmd: judge.cmd,
      weight,
      pass,
      durationMs: result.durationMs,
      reason: pass ? null : extractFailureReason(result),
    }
  }

  return {
    name: judge.name,
    type: String(judge.type),
    weight,
    pass: false,
    durationMs: Date.now() - started,
    reason: `Unsupported judge type: ${judge.type}`,
  }
}

function buildAgyEnv() {
  const realHome = homedir()
  const localBin = join(realHome, '.local', 'bin')
  const proxyUrl = ['http://127', '0', '0', '1:7897'].join('.')
  return {
    ...process.env,
    HOME_REAL: realHome,
    HTTPS_PROXY: proxyUrl,
    HTTP_PROXY: proxyUrl,
    PATH: `${localBin}:${process.env.PATH ?? ''}`,
  }
}

function printDryRunTask(task, opts, ts) {
  const repoDir = resolve(workspaceParent, task.repo)
  const sampleWorktree = join(workspaceParent, `.harness-worktree-${task.id}-<rand>`)
  const agyBin = join(homedir(), '.local', 'bin', 'agy')
  console.log(`\n[DRY-RUN] Task ${task.id}: ${task.title} (weight=${task.weight})`)
  console.log(`  1. git -C ${repoDir} worktree add --detach ${sampleWorktree} ${task.base}`)
  console.log(`  2. symlink workspace node_modules from ${repoDir} -> ${sampleWorktree}`)
  if (opts.executor === 'agy') {
    const singleLinePrompt = task.prompt.replace(/\s+/g, ' ').trim()
    console.log(
      `  3. (cd ${sampleWorktree} && ${agyBin} -p ${JSON.stringify(singleLinePrompt)} --mode accept-edits --dangerously-skip-permissions --disable-slash-commands --model ${opts.model} </dev/null) > harness/reports/${ts}-${task.id}.log 2>&1`,
    )
  } else {
    console.log(`  3. executor=none (skip AI execution)`)
  }
  console.log(`  4. git -C ${sampleWorktree} diff --stat`)
  for (const judge of task.judges) {
    if (judge.type === 'cmd') {
      console.log(`  5. [judge:${judge.name}] (cd ${sampleWorktree} && ${judge.cmd}) # timeout=${judge.timeout ?? 180}s, weight=${judge.weight ?? 1}`)
    } else if (judge.type === 'file') {
      console.log(`  5. [judge:${judge.name}] check file exists: ${judge.path} # weight=${judge.weight ?? 1}`)
    } else if (judge.type === 'diff') {
      console.log(`  5. [judge:${judge.name}] check git diff files >= ${judge.min_files} # weight=${judge.weight ?? 1}`)
    }
  }
  if (opts.keep) {
    console.log(`  6. --keep enabled: keep worktree at ${sampleWorktree}`)
  } else {
    console.log(`  6. git -C ${repoDir} worktree remove --force ${sampleWorktree}`)
  }
}

async function executeTask(task, opts, ts) {
  const repoDir = resolve(workspaceParent, task.repo)
  if (!existsSync(repoDir)) {
    throw new Error(`Sibling repository not found: ${repoDir}`)
  }

  // Place temp worktree alongside sibling repos so relative paths like ../design-ui/... resolve identically.
  let worktreeBaseDir = workspaceParent
  let worktreeDir
  try {
    worktreeDir = mkdtempSync(join(worktreeBaseDir, `.harness-wt-${task.id}-`))
  } catch {
    worktreeBaseDir = tmpdir()
    worktreeDir = mkdtempSync(join(worktreeBaseDir, `harness-wt-${task.id}-`))
  }
  // git worktree add expects either an empty or newly created path; remove pre-created dir so git populates cleanly.
  rmSync(worktreeDir, { recursive: true, force: true })

  const taskStart = Date.now()
  let worktreeAdded = false

  try {
    execFileSync('git', ['-C', repoDir, 'worktree', 'add', '--detach', worktreeDir, task.base], {
      stdio: 'pipe',
    })
    worktreeAdded = true
    linkWorkspaceNodeModules(repoDir, worktreeDir)

    let executorResult = null
    if (opts.executor === 'agy') {
      const agyBin = join(homedir(), '.local', 'bin', 'agy')
      const logPath = join(reportsDir, `${ts}-${task.id}.log`)
      const res = await runProcess({
        command: agyBin,
        args: [
          '-p',
          task.prompt,
          '--mode',
          'accept-edits',
          '--dangerously-skip-permissions',
          '--disable-slash-commands',
          '--model',
          opts.model,
        ],
        cwd: worktreeDir,
        env: buildAgyEnv(),
        shell: false,
        timeoutSec: 900,
        stdinIgnore: true,
      })
      const logContent = sanitizeText(
        `# Task: ${task.id}\n# Model: ${opts.model}\n# Exit: ${res.code} (timedOut=${res.timedOut}, durationMs=${res.durationMs})\n\n--- STDOUT ---\n${res.stdout}\n\n--- STDERR ---\n${res.stderr}\n`,
      )
      mkdirSync(reportsDir, { recursive: true })
      writeFileSync(logPath, logContent, 'utf8')
      executorResult = {
        exitCode: res.code,
        timedOut: res.timedOut,
        durationMs: res.durationMs,
        logFile: `harness/reports/${ts}-${task.id}.log`,
      }
    }

    const diffInfo = collectDiffInfo(worktreeDir)
    const judgeResults = []
    const judgeStart = Date.now()

    for (const judge of task.judges) {
      const res = await evaluateJudge(judge, worktreeDir, diffInfo)
      judgeResults.push(res)
    }

    const judgeDurationMs = Date.now() - judgeStart
    const totalJudgeWeight = judgeResults.reduce((sum, j) => sum + j.weight, 0)
    const passedJudgeWeight = judgeResults
      .filter((j) => j.pass)
      .reduce((sum, j) => sum + j.weight, 0)
    const score = totalJudgeWeight > 0 ? Number((passedJudgeWeight / totalJudgeWeight).toFixed(4)) : 0

    if (opts.keep) {
      console.log(`[KEEP] Worktree preserved for ${task.id}: ${worktreeDir}`)
    }

    return {
      id: task.id,
      title: task.title,
      repo: task.repo,
      base: task.base,
      weight: Number(task.weight ?? 1),
      score,
      passedWeight: passedJudgeWeight,
      totalWeight: totalJudgeWeight,
      durationMs: Date.now() - taskStart,
      judgeDurationMs,
      worktreeKept: opts.keep ? worktreeDir : null,
      executorRun: executorResult,
      diff: {
        stat: sanitizeText(diffInfo.stat),
        summary: sanitizeText(diffInfo.summary),
        filesChanged: diffInfo.filesChanged,
        insertions: diffInfo.insertions,
        deletions: diffInfo.deletions,
        files: diffInfo.files,
      },
      judges: judgeResults,
    }
  } finally {
    if (!opts.keep) {
      if (worktreeAdded) {
        try {
          execFileSync('git', ['-C', repoDir, 'worktree', 'remove', '--force', worktreeDir], {
            stdio: 'pipe',
          })
        } catch {
          rmSync(worktreeDir, { recursive: true, force: true })
          try {
            execFileSync('git', ['-C', repoDir, 'worktree', 'prune'], { stdio: 'pipe' })
          } catch {
            // ignore prune failure
          }
        }
      } else if (existsSync(worktreeDir)) {
        rmSync(worktreeDir, { recursive: true, force: true })
      }
    }
  }
}

function padCell(str, width) {
  let displayWidth = 0
  for (const ch of str) {
    displayWidth += ch.codePointAt(0) > 0x7f ? 2 : 1
  }
  const pad = Math.max(0, width - displayWidth)
  return str + ' '.repeat(pad)
}

function printSummaryTable(results, overallScore, reportRelPath) {
  const headers = ['题号', '标题', '得分', '耗时', '失败项', '改动文件数']
  const rows = results.map((r) => {
    const failed = r.judges.filter((j) => !j.pass).map((j) => j.name)
    const pct = `${(r.score * 100).toFixed(1)}% (${r.passedWeight}/${r.totalWeight})`
    const sec = `${(r.durationMs / 1000).toFixed(1)}s`
    return [
      r.id,
      r.title,
      pct,
      sec,
      failed.length ? failed.join(', ') : '-',
      String(r.diff.filesChanged),
    ]
  })

  const widths = headers.map((h, idx) => {
    const allCells = [h, ...rows.map((row) => row[idx])]
    return Math.max(
      ...allCells.map((cell) => {
        let w = 0
        for (const ch of cell) w += ch.codePointAt(0) > 0x7f ? 2 : 1
        return w
      }),
    )
  })

  const sep = widths.map((w) => '-'.repeat(w)).join(' | ')
  console.log('\n' + headers.map((h, i) => padCell(h, widths[i])).join(' | '))
  console.log(sep)
  for (const row of rows) {
    console.log(row.map((cell, i) => padCell(cell, widths[i])).join(' | '))
  }
  console.log(sep)
  console.log(
    `加权总分: ${(overallScore * 100).toFixed(1)}% | 报告: ${reportRelPath}\n`,
  )
}

async function main() {
  const opts = parseArgs(process.argv.slice(2))
  if (opts.help) {
    printUsage()
    return
  }

  const tasks = loadTasks()

  if (opts.list) {
    console.log('Available harness tasks:')
    for (const t of tasks) {
      console.log(
        `  - ${t.id.padEnd(10)} [repo=${t.repo}, base=${t.base}, weight=${t.weight}, judges=${t.judges.length}] ${t.title}`,
      )
    }
    return
  }

  if (!['agy', 'none'].includes(opts.executor)) {
    throw new Error(`Invalid --executor "${opts.executor}". Expected "agy" or "none".`)
  }

  let selected = []
  if (opts.all) {
    selected = tasks
  } else if (opts.task) {
    const found = resolveTask(tasks, opts.task)
    if (!found) {
      throw new Error(
        `Task "${opts.task}" not found. Available: ${tasks.map((t) => t.id).join(', ')}`,
      )
    }
    selected = [found]
  } else {
    printUsage()
    process.exitCode = 1
    return
  }

  const now = new Date()
  const ts = formatIsoFilename(now)
  const modelLabel = opts.executor === 'none' ? 'baseline' : opts.model

  if (opts.dryRun) {
    for (const task of selected) {
      printDryRunTask(task, opts, ts)
    }
    console.log(
      `\n[DRY-RUN] Report would be written to: harness/reports/${ts}-${opts.executor}-${modelLabel}.json`,
    )
    return
  }

  const results = []
  for (const task of selected) {
    console.log(`==> Running ${task.id} (${task.title}) [executor=${opts.executor}] ...`)
    const res = await executeTask(task, opts, ts)
    results.push(res)
  }

  const totalTaskWeight = results.reduce((sum, r) => sum + r.weight, 0)
  const weightedScoreSum = results.reduce((sum, r) => sum + r.score * r.weight, 0)
  const overallScore =
    totalTaskWeight > 0 ? Number((weightedScoreSum / totalTaskWeight).toFixed(4)) : 0

  mkdirSync(reportsDir, { recursive: true })
  const safeModel = String(modelLabel).replace(/[^A-Za-z0-9._-]+/g, '-')
  const reportFilename = `${ts}-${opts.executor}-${safeModel}.json`
  const reportRelPath = `harness/reports/${reportFilename}`
  const reportFullPath = join(reportsDir, reportFilename)

  const reportPayload = {
    generatedAt: now.toISOString(),
    executor: opts.executor,
    model: modelLabel,
    overallScore,
    totalTaskWeight,
    tasks: results,
  }

  writeFileSync(reportFullPath, sanitizeText(JSON.stringify(reportPayload, null, 2)) + '\n', 'utf8')
  printSummaryTable(results, overallScore, reportRelPath)
}

main().catch((err) => {
  console.error(`[harness] Error: ${sanitizeText(err?.message ?? String(err))}`)
  process.exitCode = 1
})
