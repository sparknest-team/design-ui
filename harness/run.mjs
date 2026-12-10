#!/usr/bin/env node
import { execFileSync, spawn } from 'node:child_process'
import {
  chmodSync,
  copyFileSync,
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  readlinkSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { delimiter, dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const tasksDir = resolve(__dirname, 'tasks')
const reportsDir = resolve(__dirname, 'reports')
const executorsPath = resolve(__dirname, 'executors.json')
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

function expandHome(value) {
  if (typeof value !== 'string') return value
  const home = homedir()
  return value.replace(/\$\{HOME\}|\$HOME(?=$|[^A-Za-z0-9_])/g, home)
}

function loadExecutors() {
  if (!existsSync(executorsPath)) {
    throw new Error(`Executors configuration not found: ${executorsPath}`)
  }
  const parsed = JSON.parse(readFileSync(executorsPath, 'utf8'))
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error(`Invalid executors configuration in ${executorsPath}`)
  }
  return parsed
}

function parseArgs(argv) {
  const opts = {
    list: false,
    all: false,
    task: null,
    executor: null,
    model: null,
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

function printUsage(executorNames = []) {
  const execHint = executorNames.length > 0 ? executorNames.join('|') : '<executor>'
  console.log(`Usage:
  node harness/run.mjs --list
  node harness/run.mjs --task <id> [--executor ${execHint}] [--model <model>] [--keep] [--dry-run]
  node harness/run.mjs --all [--executor ${execHint}] [--model <model>] [--keep] [--dry-run]`)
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

function buildExecutorEnv(executorCfg) {
  const env = { ...process.env }
  if (executorCfg.env && typeof executorCfg.env === 'object') {
    for (const [key, val] of Object.entries(executorCfg.env)) {
      if (val !== undefined && val !== null) {
        env[key] = expandHome(String(val))
      }
    }
  }
  const prepend = Array.isArray(executorCfg.pathPrepend)
    ? executorCfg.pathPrepend.map((p) => expandHome(String(p))).filter(Boolean)
    : []
  if (prepend.length > 0) {
    const existingPath = env.PATH ?? ''
    env.PATH = existingPath
      ? `${prepend.join(delimiter)}${delimiter}${existingPath}`
      : prepend.join(delimiter)
  }
  return env
}

function buildExecutorInvocation(executorCfg, { prompt, model }) {
  const bin = expandHome(executorCfg.bin)
  const rawArgs = Array.isArray(executorCfg.args) ? executorCfg.args : []
  const args = rawArgs.map((item) =>
    String(item).replaceAll('{prompt}', prompt).replaceAll('{model}', model),
  )
  return { bin, args }
}

function linkSingleNodeModules(srcModules, dstModules) {
  if (!existsSync(srcModules) || existsSync(dstModules)) return
  mkdirSync(dstModules, { recursive: true })

  for (const entry of readdirSync(srcModules)) {
    const srcEntry = join(srcModules, entry)
    const dstEntry = join(dstModules, entry)

    if (entry === '.bin') {
      const stat = lstatSync(srcEntry)
      if (stat.isDirectory()) {
        mkdirSync(dstEntry, { recursive: true })
        for (const binName of readdirSync(srcEntry)) {
          const srcBin = join(srcEntry, binName)
          const dstBin = join(dstEntry, binName)
          const binStat = lstatSync(srcBin)
          if (binStat.isSymbolicLink()) {
            const linkTarget = readlinkSync(srcBin)
            symlinkSync(linkTarget, dstBin)
          } else if (binStat.isFile()) {
            copyFileSync(srcBin, dstBin)
            chmodSync(dstBin, binStat.mode)
          }
        }
        continue
      }
    }

    if (entry.startsWith('@')) {
      const stat = lstatSync(srcEntry)
      if (stat.isDirectory()) {
        const subEntries = readdirSync(srcEntry)
        const hasWorkspaceLinks = subEntries.some((sub) => {
          const subPath = join(srcEntry, sub)
          if (!lstatSync(subPath).isSymbolicLink()) return false
          const target = readlinkSync(subPath)
          return target.startsWith('..') && !target.includes('.pnpm')
        })
        if (hasWorkspaceLinks) {
          mkdirSync(dstEntry, { recursive: true })
          for (const sub of subEntries) {
            const srcSub = join(srcEntry, sub)
            const dstSub = join(dstEntry, sub)
            const subStat = lstatSync(srcSub)
            if (subStat.isSymbolicLink()) {
              const target = readlinkSync(srcSub)
              if (target.startsWith('..') && !target.includes('.pnpm')) {
                symlinkSync(target, dstSub)
                continue
              }
            }
            symlinkSync(srcSub, dstSub)
          }
          continue
        }
      }
    }

    symlinkSync(srcEntry, dstEntry)
  }
}

function linkWorkspaceNodeModules(repoDir, worktreeDir) {
  linkSingleNodeModules(join(repoDir, 'node_modules'), join(worktreeDir, 'node_modules'))

  const packagesDir = join(repoDir, 'packages')
  if (!existsSync(packagesDir)) return

  const prebuiltDirNames = ['lib', 'es', 'types', 'types-generated', 'dist']

  for (const entry of readdirSync(packagesDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue
    const srcPkgDir = join(packagesDir, entry.name)
    const dstPkgDir = join(worktreeDir, 'packages', entry.name)
    if (!existsSync(dstPkgDir)) continue

    linkSingleNodeModules(join(srcPkgDir, 'node_modules'), join(dstPkgDir, 'node_modules'))

    for (const dirName of prebuiltDirNames) {
      const srcBuilt = join(srcPkgDir, dirName)
      const dstBuilt = join(dstPkgDir, dirName)
      if (existsSync(srcBuilt) && !existsSync(dstBuilt)) {
        cpSync(srcBuilt, dstBuilt, { recursive: true })
      }
    }
  }
}

function applyTaskFixtures(task, worktreeDir) {
  const fixtures = Array.isArray(task.fixtures) ? task.fixtures : []
  const injected = []

  for (const item of fixtures) {
    if (!item || typeof item.from !== 'string' || typeof item.to !== 'string') {
      throw new Error(`Invalid fixture entry in task ${task.id}: expected { from, to }`)
    }
    const srcPath = resolve(__dirname, item.from)
    const relFromHarness = relative(__dirname, srcPath)
    if (relFromHarness.startsWith('..')) {
      throw new Error(`Fixture "from" path escapes harness/: ${item.from}`)
    }
    if (!existsSync(srcPath)) {
      throw new Error(`Fixture source file not found: ${srcPath}`)
    }

    const dstPath = resolve(worktreeDir, item.to)
    const relFromWorktree = relative(worktreeDir, dstPath)
    if (relFromWorktree.startsWith('..')) {
      throw new Error(`Fixture "to" path escapes worktree: ${item.to}`)
    }

    mkdirSync(dirname(dstPath), { recursive: true })
    copyFileSync(srcPath, dstPath)
    injected.push({ from: item.from, to: item.to })
  }

  return injected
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

async function resolveExecutorVersion(executorCfg) {
  if (!executorCfg || !executorCfg.bin) {
    return 'none'
  }
  const bin = expandHome(executorCfg.bin)
  const env = buildExecutorEnv(executorCfg)
  const res = await runProcess({
    command: bin,
    args: ['--version'],
    cwd: __dirname,
    env,
    shell: false,
    timeoutSec: 15,
    stdinIgnore: true,
  })
  if (res.timedOut || res.code !== 0) {
    return 'unknown'
  }
  const firstLine = `${res.stdout}\n${res.stderr}`
    .split('\n')
    .map((line) => line.trim())
    .find(Boolean)
  return firstLine ? sanitizeText(firstLine) : 'unknown'
}

function checkRelativePathDependencies(cmd, worktreeDir) {
  const baseDirs = [worktreeDir]
  for (const dirMatch of cmd.matchAll(/(?:--dir(?:=|\s+)|-C\s+)([^\s"'`;&|]+)/g)) {
    baseDirs.push(resolve(worktreeDir, dirMatch[1]))
  }

  const matches = cmd.matchAll(/(?:^|\s)(\.\.\/[^\s"'`;&|]+)/g)
  for (const match of matches) {
    const relTarget = match[1]
    const found = baseDirs.some((base) => existsSync(resolve(base, relTarget)))
    if (!found) {
      const resolvedTarget = resolve(baseDirs.at(-1), relTarget)
      return `Missing relative command dependency: ${relTarget} (resolved to ${resolvedTarget})`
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
  const judgeType = judge.type ?? (judge.cmd ? 'cmd' : undefined)
  const weight = Number(judge.weight ?? 1)
  const started = Date.now()

  if (judgeType === 'file') {
    const target = resolve(worktreeDir, judge.path)
    const pass = existsSync(target)
    return {
      name: judge.name,
      type: judgeType,
      weight,
      pass,
      durationMs: Date.now() - started,
      reason: pass ? null : `File not found: ${judge.path}`,
    }
  }

  if (judgeType === 'diff') {
    const minFiles = Number(judge.min_files ?? 1)
    const count = diffInfo.filesChanged
    const pass = count >= minFiles
    return {
      name: judge.name,
      type: judgeType,
      weight,
      pass,
      durationMs: Date.now() - started,
      reason: pass ? null : `Modified files (${count}) < min_files (${minFiles})`,
    }
  }

  if (judgeType === 'cmd') {
    const missingDep = checkRelativePathDependencies(judge.cmd, worktreeDir)
    if (missingDep) {
      return {
        name: judge.name,
        type: judgeType,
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
      type: judgeType,
      cmd: judge.cmd,
      weight,
      pass,
      durationMs: result.durationMs,
      reason: pass ? null : extractFailureReason(result),
    }
  }

  return {
    name: judge.name,
    type: String(judgeType),
    weight,
    pass: false,
    durationMs: Date.now() - started,
    reason: `Unsupported judge type: ${judgeType}`,
  }
}

function printDryRunTask(task, executorName, executorCfg, modelLabel, keep, ts) {
  const repoDir = resolve(workspaceParent, task.repo)
  const sampleWorktree = join(workspaceParent, `.harness-wt-${task.id}-<rand>`)
  let step = 1

  console.log(`\n[DRY-RUN] Task ${task.id}: ${task.title} (weight=${task.weight})`)
  console.log(`  ${step++}. git -C ${repoDir} worktree add --detach ${sampleWorktree} ${task.base}`)
  console.log(`  ${step++}. link workspace node_modules & prebuilt package outputs from ${repoDir} -> ${sampleWorktree}`)

  if (executorCfg.bin) {
    const singleLinePrompt = task.prompt.replace(/\s+/g, ' ').trim()
    const { bin, args } = buildExecutorInvocation(executorCfg, {
      prompt: singleLinePrompt,
      model: modelLabel,
    })
    const argvPreview = [bin, ...args].map((a) => JSON.stringify(a)).join(' ')
    console.log(
      `  ${step++}. [executor:${executorName}] (cd ${sampleWorktree} && exec ${argvPreview} </dev/null) > harness/reports/${ts}-${task.id}.log 2>&1`,
    )
    console.log(`  ${step++}. [version] ${JSON.stringify(bin)} "--version" (capture first line)`)
  } else {
    console.log(`  ${step++}. [executor:${executorName}] bin=null (skip AI execution)`)
  }

  console.log(`  ${step++}. git -C ${sampleWorktree} diff --stat`)

  const fixtures = Array.isArray(task.fixtures) ? task.fixtures : []
  if (fixtures.length > 0) {
    for (const item of fixtures) {
      console.log(
        `  ${step++}. [fixture] cp ${join('harness', item.from)} ${join(sampleWorktree, item.to)}`,
      )
    }
  } else {
    console.log(`  ${step++}. [fixture] none`)
  }

  for (const judge of task.judges) {
    const judgeType = judge.type ?? (judge.cmd ? 'cmd' : undefined)
    if (judgeType === 'cmd') {
      console.log(
        `  ${step++}. [judge:${judge.name}] (cd ${sampleWorktree} && ${judge.cmd}) # timeout=${judge.timeout ?? 180}s, weight=${judge.weight ?? 1}`,
      )
    } else if (judgeType === 'file') {
      console.log(
        `  ${step++}. [judge:${judge.name}] check file exists: ${judge.path} # weight=${judge.weight ?? 1}`,
      )
    } else if (judgeType === 'diff') {
      console.log(
        `  ${step++}. [judge:${judge.name}] check git diff files >= ${judge.min_files} # weight=${judge.weight ?? 1}`,
      )
    }
  }

  if (keep) {
    console.log(`  ${step++}. --keep enabled: keep worktree at ${sampleWorktree}`)
  } else {
    console.log(`  ${step++}. git -C ${repoDir} worktree remove --force ${sampleWorktree}`)
  }
}

async function executeTask(task, executorName, executorCfg, modelLabel, keep, ts) {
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
    if (executorCfg.bin) {
      const { bin, args } = buildExecutorInvocation(executorCfg, {
        prompt: task.prompt,
        model: modelLabel,
      })
      const logPath = join(reportsDir, `${ts}-${task.id}.log`)
      const res = await runProcess({
        command: bin,
        args,
        cwd: worktreeDir,
        env: buildExecutorEnv(executorCfg),
        shell: false,
        timeoutSec: Number(executorCfg.timeout ?? 900),
        stdinIgnore: true,
      })
      const logContent = sanitizeText(
        `# Task: ${task.id}\n# Executor: ${executorName}\n# Model: ${modelLabel}\n# Exit: ${res.code} (timedOut=${res.timedOut}, durationMs=${res.durationMs})\n\n--- STDOUT ---\n${res.stdout}\n\n--- STDERR ---\n${res.stderr}\n`,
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
    const fixturesInjected = applyTaskFixtures(task, worktreeDir)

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
    const score =
      totalJudgeWeight > 0 ? Number((passedJudgeWeight / totalJudgeWeight).toFixed(4)) : 0

    if (keep) {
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
      worktreeKept: keep ? worktreeDir : null,
      executorRun: executorResult,
      fixtures: fixturesInjected,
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
    if (!keep) {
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

function printSummaryTable(results, score, executorVersion, totalDurationMs, reportRelPath) {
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
    `加权总分: ${(score * 100).toFixed(1)}% | 总耗时: ${(totalDurationMs / 1000).toFixed(1)}s | 执行器版本: ${executorVersion} | 报告: ${reportRelPath}\n`,
  )
}

async function main() {
  const executors = loadExecutors()
  const executorNames = Object.keys(executors)
  const opts = parseArgs(process.argv.slice(2))

  if (opts.help) {
    printUsage(executorNames)
    return
  }

  const tasks = loadTasks()

  if (opts.list) {
    console.log('Available harness tasks:')
    for (const t of tasks) {
      const fixtureCount = Array.isArray(t.fixtures) ? t.fixtures.length : 0
      console.log(
        `  - ${t.id.padEnd(10)} [repo=${t.repo}, base=${t.base}, weight=${t.weight}, fixtures=${fixtureCount}, judges=${t.judges.length}] ${t.title}`,
      )
    }
    return
  }

  const executorName = opts.executor ?? executorNames[0]
  if (!executorName || !Object.hasOwn(executors, executorName)) {
    throw new Error(
      `Invalid --executor "${opts.executor}". Available executors: ${executorNames.join(', ')}`,
    )
  }

  const executorCfg = executors[executorName]
  const isBaseline = executorName === 'none' || !executorCfg.bin
  const modelLabel = isBaseline
    ? 'baseline'
    : (opts.model ?? executorCfg.defaultModel ?? 'default')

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
    printUsage(executorNames)
    process.exitCode = 1
    return
  }

  const now = new Date()
  const ts = formatIsoFilename(now)

  if (opts.dryRun) {
    for (const task of selected) {
      printDryRunTask(task, executorName, executorCfg, modelLabel, opts.keep, ts)
    }
    console.log(
      `\n[DRY-RUN] Report would be written to: harness/reports/${ts}-${executorName}-${modelLabel}.json`,
    )
    return
  }

  const runStartedAt = Date.now()
  const results = []
  for (const task of selected) {
    console.log(
      `==> Running ${task.id} (${task.title}) [executor=${executorName}, model=${modelLabel}] ...`,
    )
    const res = await executeTask(task, executorName, executorCfg, modelLabel, opts.keep, ts)
    results.push(res)
  }

  const executorVersion = await resolveExecutorVersion(executorCfg)
  const totalDurationMs = Date.now() - runStartedAt

  const totalTaskWeight = results.reduce((sum, r) => sum + r.weight, 0)
  const weightedScoreSum = results.reduce((sum, r) => sum + r.score * r.weight, 0)
  const score =
    totalTaskWeight > 0 ? Number((weightedScoreSum / totalTaskWeight).toFixed(4)) : 0
  const weightedScore = Number(weightedScoreSum.toFixed(4))

  mkdirSync(reportsDir, { recursive: true })
  const safeModel = String(modelLabel).replace(/[^A-Za-z0-9._-]+/g, '-')
  const reportFilename = `${ts}-${executorName}-${safeModel}.json`
  const reportRelPath = `harness/reports/${reportFilename}`
  const reportFullPath = join(reportsDir, reportFilename)

  const reportPayload = {
    generatedAt: now.toISOString(),
    executor: executorName,
    executorVersion,
    model: modelLabel,
    score,
    maxScore: 1,
    weightedScore,
    totalTaskWeight,
    totalDurationMs,
    tasks: results,
  }

  writeFileSync(reportFullPath, sanitizeText(JSON.stringify(reportPayload, null, 2)) + '\n', 'utf8')
  printSummaryTable(results, score, executorVersion, totalDurationMs, reportRelPath)
}

main().catch((err) => {
  console.error(`[harness] Error: ${sanitizeText(err?.message ?? String(err))}`)
  process.exitCode = 1
})
