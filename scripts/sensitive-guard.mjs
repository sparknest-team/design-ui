import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const DEFAULT_CONFIG_PATH = join(homedir(), '.config', 'git-sensitive-guard', 'rules.json')
export const DEFAULT_ALLOWED_EMAIL_DOMAINS = ['qq.com']
export const INLINE_IGNORE_MARKER = 'sensitive-guard:ignore'
const GIT_MAX_BUFFER = 64 * 1024 * 1024

export const GENERIC_RULES = [
  {
    id: 'secret-private-key',
    category: 'secrets',
    severity: 'block',
    description: 'Private key header',
    regex: /-----BEGIN (?:RSA |EC |DSA |OPENSSH |PGP )?PRIVATE KEY-----/,
  },
  {
    id: 'secret-github-token',
    category: 'secrets',
    severity: 'block',
    description: 'GitHub classic access token',
    regex: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{36,}\b/,
  },
  {
    id: 'secret-github-fine-grained-pat',
    category: 'secrets',
    severity: 'block',
    description: 'GitHub fine-grained personal access token',
    regex: /\bgithub_pat_[A-Za-z0-9_]{22,}\b/,
  },
  {
    id: 'secret-gitlab-token',
    category: 'secrets',
    severity: 'block',
    description: 'GitLab personal access token',
    regex: /\bglpat-[A-Za-z0-9_-]{20,}\b/,
  },
  {
    id: 'secret-npm-token',
    category: 'secrets',
    severity: 'block',
    description: 'npm access token',
    regex: /\bnpm_[A-Za-z0-9]{36,}\b/,
  },
  {
    id: 'secret-npmrc-authtoken',
    category: 'secrets',
    severity: 'block',
    description: 'Hardcoded npm registry authToken',
    regex: /\/\/[^/\s]+\/:_authToken\s*=\s*(?!\$\{)[^\s]+/,
  },
  {
    id: 'secret-aws-access-key',
    category: 'secrets',
    severity: 'block',
    description: 'AWS access key ID',
    regex: /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/,
  },
  {
    id: 'secret-api-key',
    category: 'secrets',
    severity: 'block',
    description: 'Provider API secret key (sk-...)',
    regex: /\bsk-(?:proj-|ant-api\d+-)?[A-Za-z0-9_-]{32,}\b/,
  },
  {
    id: 'secret-slack-token',
    category: 'secrets',
    severity: 'block',
    description: 'Slack API token',
    regex: /\bxox[baprs]-[0-9A-Za-z-]{10,}\b/,
  },
  {
    id: 'secret-google-api-key',
    category: 'secrets',
    severity: 'block',
    description: 'Google API key',
    regex: /\bAIza[0-9A-Za-z_-]{35}\b/,
  },
  {
    id: 'secret-im-webhook',
    category: 'secrets',
    severity: 'block',
    description: 'IM bot webhook URL (WeCom / DingTalk / Feishu / Slack)',
    regex:
      /https:\/\/(?:qyapi\.weixin\.qq\.com\/cgi-bin\/webhook\/send\?key=[A-Za-z0-9-]{20,}|oapi\.dingtalk\.com\/robot\/send\?access_token=[A-Za-z0-9]{20,}|open\.(?:feishu\.cn|larksuite\.com)\/open-apis\/bot\/v2\/hook\/[A-Za-z0-9-]{20,}|hooks\.slack\.com\/services\/T[A-Z0-9]+\/B[A-Z0-9]+\/[A-Za-z0-9]+)/,
  },
  {
    id: 'secret-db-uri-password',
    category: 'secrets',
    severity: 'block',
    description: 'Database or broker URI with embedded credentials',
    regex:
      /\b(?:mysql|postgres(?:ql)?|mongodb(?:\+srv)?|rediss?|amqp):\/\/[^/\s:@]+:[^/\s@]+@(?!(?:localhost|127\.0\.0\.1|example\.com)\b)[A-Za-z0-9.-]+/i,
  },
  {
    id: 'infra-private-ip',
    category: 'internal-infra',
    severity: 'block',
    description: 'RFC1918 private IPv4 address',
    regex:
      /(?<![\d.])(?:10\.(?:25[0-5]|2[0-4]\d|1?\d?\d)|172\.(?:1[6-9]|2\d|3[01])|192\.168)\.(?:25[0-5]|2[0-4]\d|1?\d?\d)\.(?:25[0-5]|2[0-4]\d|1?\d?\d)(?![\d.])/,
  },
  {
    id: 'infra-internal-tld',
    category: 'internal-infra',
    severity: 'block',
    description: 'Internal domain URL (.corp / .internal / .intranet / .oa / .lan)',
    regex: /https?:\/\/[a-z0-9.-]+\.(?:corp|internal|intranet|oa|lan)(?::\d+)?(?:\/|\b)/i,
  },
  {
    id: 'local-home-path',
    category: 'sensitive-files',
    severity: 'block',
    description: 'Local machine home directory path',
    regex:
      /(?<![A-Za-z0-9._-])(?:\/(?:Users|home)\/(?!(?:your-?name|user(?:name)?|alice|bob|dev(?:eloper)?|runner|ci|example|test|foo|bar)(?:\/|$))[A-Za-z0-9._-]+\/|[A-Z]:\\Users\\(?!(?:your-?name|user(?:name)?|alice|bob|dev(?:eloper)?|runner|ci|example|test|foo|bar)(?:\\|$))[A-Za-z0-9._-]+\\)/,
  },
]

export const BLOCKED_FILE_PATTERNS = [
  {
    id: 'file-env-secret',
    category: 'sensitive-files',
    severity: 'block',
    description: 'Environment file (only .env.example/.sample/.template are allowed)',
    regex: /(?:^|\/)\.env(?:\.(?!example$|sample$|template$)[^/]+)?$/i,
  },
  {
    id: 'file-cert-or-keystore',
    category: 'sensitive-files',
    severity: 'block',
    description: 'Certificate, private key, or keystore file',
    regex: /\.(?:pem|p12|pfx|jks|keystore|kdbx)$/i,
  },
  {
    id: 'file-ssh-private-key',
    category: 'sensitive-files',
    severity: 'block',
    description: 'SSH private key file',
    regex: /(?:^|\/)id_(?:rsa|dsa|ecdsa|ed25519)$/i,
  },
]

export const BINARY_NOTICE_PATTERN = /\.(?:png|jpe?g|webp|gif|pdf|zip|tar\.gz|tgz)$/i

function emptyConfig(source = null) {
  return {
    source,
    rules: [],
    allowedEmailDomains: [...DEFAULT_ALLOWED_EMAIL_DOMAINS],
    blockedEmailDomains: [],
    blockedAuthorPatterns: [],
    allowlist: {
      paths: [],
      linePatterns: [],
    },
  }
}

function compileRuleEntry(entry, defaultCategory = 'company-identity') {
  const flags = typeof entry.flags === 'string' ? entry.flags.replace(/g/g, '') : ''
  return {
    id: String(entry.id),
    category: entry.category ? String(entry.category) : defaultCategory,
    severity: entry.severity === 'warn' ? 'warn' : 'block',
    description: entry.description ? String(entry.description) : String(entry.id),
    regex: new RegExp(entry.pattern, flags),
  }
}

export function loadConfig(configPath) {
  const resolved = configPath ?? process.env.GIT_SENSITIVE_GUARD_CONFIG ?? DEFAULT_CONFIG_PATH
  if (!resolved || resolved === 'none') {
    return emptyConfig(null)
  }
  if (!existsSync(resolved)) {
    return emptyConfig(null)
  }
  const raw = JSON.parse(readFileSync(resolved, 'utf8'))
  const rules = Array.isArray(raw.rules) ? raw.rules.map((entry) => compileRuleEntry(entry)) : []
  const allowedEmailDomains = Array.isArray(raw.allowedEmailDomains)
    ? raw.allowedEmailDomains.map((domain) => String(domain).trim().toLowerCase()).filter(Boolean)
    : [...DEFAULT_ALLOWED_EMAIL_DOMAINS]
  const blockedEmailDomains = Array.isArray(raw.blockedEmailDomains)
    ? raw.blockedEmailDomains.map((domain) => String(domain).trim().toLowerCase()).filter(Boolean)
    : []
  const blockedAuthorPatterns = Array.isArray(raw.blockedAuthorPatterns)
    ? raw.blockedAuthorPatterns.map((pattern) => new RegExp(String(pattern), 'i'))
    : []
  const allowPaths = Array.isArray(raw.allowlist?.paths)
    ? raw.allowlist.paths.map((pattern) => new RegExp(String(pattern)))
    : []
  const allowLines = Array.isArray(raw.allowlist?.linePatterns)
    ? raw.allowlist.linePatterns.map((pattern) => new RegExp(String(pattern)))
    : []

  return {
    source: resolved,
    rules,
    allowedEmailDomains,
    blockedEmailDomains,
    blockedAuthorPatterns,
    allowlist: {
      paths: allowPaths,
      linePatterns: allowLines,
    },
  }
}

export function compileAllRules(config) {
  return [...GENERIC_RULES, ...(config?.rules ?? [])]
}

export function isAllowedPath(filePath, config) {
  const normalized = filePath.replace(/\\/g, '/')
  return (config?.allowlist?.paths ?? []).some((regex) => regex.test(normalized))
}

export function isAllowedLine(line, config) {
  if (line.includes(INLINE_IGNORE_MARKER)) {
    return true
  }
  return (config?.allowlist?.linePatterns ?? []).some((regex) => regex.test(line))
}

function redactSecret(value) {
  if (value.length > 10) {
    return `${value.slice(0, 4)}***${value.slice(-2)}`
  }
  return '***'
}

export function maskSnippet(line, matchText, rule) {
  let display = line.trim()
  if (rule?.category === 'secrets' && matchText) {
    display = display.split(matchText).join(redactSecret(matchText))
  }
  if (display.length > 120) {
    display = `${display.slice(0, 117)}...`
  }
  return display
}

export function checkFileName(filePath, config) {
  const findings = []
  if (isAllowedPath(filePath, config)) {
    return findings
  }
  for (const entry of BLOCKED_FILE_PATTERNS) {
    if (entry.regex.test(filePath)) {
      findings.push({
        ruleId: entry.id,
        category: entry.category,
        severity: entry.severity,
        description: entry.description,
        file: filePath,
        line: 0,
        snippet: filePath,
      })
    }
  }
  for (const rule of config?.rules ?? []) {
    const match = rule.regex.exec(filePath)
    if (match) {
      findings.push({
        ruleId: rule.id,
        category: rule.category,
        severity: rule.severity,
        description: `${rule.description} (in file path)`,
        file: filePath,
        line: 0,
        snippet: maskSnippet(filePath, match[0], rule),
      })
    }
  }
  if (BINARY_NOTICE_PATTERN.test(filePath)) {
    findings.push({
      ruleId: 'binary-asset-review',
      category: 'binary-asset',
      severity: 'warn',
      description: 'Binary/archive file changed — verify no internal watermark, URL, or metadata is included',
      file: filePath,
      line: 0,
      snippet: filePath,
    })
  }
  return findings
}

export function scanLine(filePath, lineNumber, line, rules, config) {
  if (!line || isAllowedLine(line, config)) {
    return []
  }
  const findings = []
  for (const rule of rules) {
    const match = rule.regex.exec(line)
    if (match) {
      findings.push({
        ruleId: rule.id,
        category: rule.category,
        severity: rule.severity,
        description: rule.description,
        file: filePath,
        line: lineNumber,
        snippet: maskSnippet(line, match[0], rule),
      })
    }
  }
  return findings
}

function runGit(args, { cwd = process.cwd(), allowFailure = false } = {}) {
  try {
    return execFileSync('git', ['-c', 'core.quotepath=false', ...args], {
      cwd,
      encoding: 'utf8',
      maxBuffer: GIT_MAX_BUFFER,
      stdio: ['ignore', 'pipe', 'pipe'],
    })
  } catch (error) {
    if (allowFailure) {
      return ''
    }
    throw error
  }
}

export function parseUnifiedZeroDiff(diffText) {
  const entries = []
  let currentFile = null
  let nextLineNumber = 0
  const lines = diffText.split(/\r?\n/)
  for (const line of lines) {
    if (line.startsWith('diff --git ')) {
      currentFile = null
      nextLineNumber = 0
    } else if (line.startsWith('+++ ')) {
      const target = line.slice(4)
      if (target === '/dev/null') {
        currentFile = null
      } else if (target.startsWith('b/')) {
        currentFile = target.slice(2)
      } else {
        currentFile = target
      }
    } else if (line.startsWith('@@ ')) {
      const hunkMatch = /\+(\d+)(?:,\d+)?\s+@@/.exec(line)
      nextLineNumber = hunkMatch ? Number(hunkMatch[1]) : 1
    } else if (currentFile && line.startsWith('+')) {
      entries.push({
        file: currentFile,
        line: nextLineNumber,
        content: line.slice(1),
      })
      nextLineNumber += 1
    }
  }
  return entries
}

function extractEmailDomain(email) {
  const atIndex = email.lastIndexOf('@')
  if (atIndex === -1) {
    return ''
  }
  return email
    .slice(atIndex + 1)
    .trim()
    .toLowerCase()
    .replace(/>$/, '')
}

function isBlockedDomain(domain, blockedDomains) {
  if (!domain) {
    return false
  }
  return blockedDomains.some((blocked) => domain === blocked || domain.endsWith(`.${blocked}`))
}

export function getEffectiveGitIdentity({ cwd = process.cwd(), env = process.env } = {}) {
  const configEmail = runGit(['config', 'user.email'], { cwd, allowFailure: true }).trim()
  const configName = runGit(['config', 'user.name'], { cwd, allowFailure: true }).trim()
  return {
    authorEmail: env.GIT_AUTHOR_EMAIL?.trim() || configEmail,
    committerEmail: env.GIT_COMMITTER_EMAIL?.trim() || configEmail,
    authorName: env.GIT_AUTHOR_NAME?.trim() || configName,
    committerName: env.GIT_COMMITTER_NAME?.trim() || configName,
    configEmail,
    configName,
  }
}

export function checkGitIdentity({ cwd = process.cwd(), config, env = process.env } = {}) {
  const findings = []
  const identity = getEffectiveGitIdentity({ cwd, env })
  const allowedDomains = config?.allowedEmailDomains ?? DEFAULT_ALLOWED_EMAIL_DOMAINS
  const blockedDomains = config?.blockedEmailDomains ?? []
  const blockedAuthorPatterns = config?.blockedAuthorPatterns ?? []
  const localRules = config?.rules ?? []

  const emails = [...new Set([identity.authorEmail, identity.committerEmail].filter(Boolean))]
  for (const email of emails) {
    const domain = extractEmailDomain(email)
    const notAllowed = allowedDomains.length > 0 && !allowedDomains.includes(domain)
    if (notAllowed) {
      const allowedList = allowedDomains.join(', ')
      findings.push({
        ruleId: 'git-author-email',
        category: 'pii-metadata',
        severity: 'block',
        description: `Commit email must use an allowed domain (${allowedList})`,
        file: '<git-config>',
        line: 0,
        snippet: `${email} (allowed: ${allowedList}; fix: git config --local user.email "<your>@${allowedDomains[0]}")`,
      })
      continue
    }
    const domainBlocked = isBlockedDomain(domain, blockedDomains)
    const patternBlocked =
      blockedAuthorPatterns.some((regex) => regex.test(email)) ||
      localRules.some((rule) => rule.regex.test(email))
    if (domainBlocked || patternBlocked) {
      findings.push({
        ruleId: 'git-author-email',
        category: 'pii-metadata',
        severity: 'block',
        description: 'Blocked email in git author/committer identity',
        file: '<git-config>',
        line: 0,
        snippet: `${email} (fix: git config --local user.email "<your>@${allowedDomains[0] ?? 'qq.com'}")`,
      })
    }
  }

  const names = [...new Set([identity.authorName, identity.committerName].filter(Boolean))]
  for (const name of names) {
    const nameBlocked =
      blockedAuthorPatterns.some((regex) => regex.test(name)) ||
      localRules.some((rule) => rule.regex.test(name))
    if (nameBlocked) {
      findings.push({
        ruleId: 'git-author-name',
        category: 'pii-metadata',
        severity: 'block',
        description: 'Blocked company identifier in git author/committer name',
        file: '<git-config>',
        line: 0,
        snippet: `${name} (fix: git config --local user.name "<personal-name>")`,
      })
    }
  }

  return findings
}

export function formatFindings(findings, { title = 'Sensitive information gate' } = {}) {
  const blockers = findings.filter((item) => item.severity === 'block')
  const warnings = findings.filter((item) => item.severity === 'warn')
  const lines = []
  if (blockers.length > 0) {
    lines.push(`${title}: blocked (${blockers.length} finding${blockers.length === 1 ? '' : 's'})`)
    for (const item of blockers) {
      const location = item.line > 0 ? `${item.file}:${item.line}` : item.file
      lines.push(`  [BLOCK][${item.category}/${item.ruleId}] ${location} — ${item.description}`)
      lines.push(`    ${item.snippet}`)
    }
  }
  if (warnings.length > 0) {
    lines.push(`${title}: warnings (${warnings.length})`)
    for (const item of warnings) {
      const location = item.line > 0 ? `${item.file}:${item.line}` : item.file
      lines.push(`  [WARN][${item.category}/${item.ruleId}] ${location} — ${item.description}`)
    }
  }
  return lines.join('\n')
}

export function checkStagedChanges({ cwd = process.cwd(), configPath, env = process.env, silent = false } = {}) {
  const config = loadConfig(configPath)
  const rules = compileAllRules(config)
  const findings = []

  const stagedFilesRaw = runGit(['diff', '--cached', '--name-only', '--diff-filter=ACMR', '-z'], { cwd })
  const stagedFiles = stagedFilesRaw.split('\0').filter(Boolean)
  for (const filePath of stagedFiles) {
    findings.push(...checkFileName(filePath, config))
  }

  if (stagedFiles.length > 0) {
    const diffText = runGit(['diff', '--cached', '--unified=0', '--no-color', '--diff-filter=ACMR'], { cwd })
    const addedLines = parseUnifiedZeroDiff(diffText)
    for (const entry of addedLines) {
      if (isAllowedPath(entry.file, config)) {
        continue
      }
      findings.push(...scanLine(entry.file, entry.line, entry.content, rules, config))
    }
  }

  findings.push(...checkGitIdentity({ cwd, config, env }))

  const blockers = findings.filter((item) => item.severity === 'block')
  const warnings = findings.filter((item) => item.severity === 'warn')
  if (!silent && warnings.length > 0 && blockers.length === 0) {
    console.warn(formatFindings(warnings))
  }
  if (blockers.length > 0) {
    throw new Error(formatFindings(findings))
  }
  return { findings, blockers, warnings, filesScanned: stagedFiles.length }
}

export function checkCommitMessage(message, { configPath } = {}) {
  const config = loadConfig(configPath)
  const rules = compileAllRules(config)
  const scissorsIndex = message.indexOf('# ------------------------ >8 ------------------------')
  const body = scissorsIndex >= 0 ? message.slice(0, scissorsIndex) : message
  const lines = body.split(/\r?\n/)
  const findings = []
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index]
    if (line.trimStart().startsWith('#')) {
      continue
    }
    findings.push(...scanLine('<commit-msg>', index + 1, line, rules, config))
  }
  const blockers = findings.filter((item) => item.severity === 'block')
  if (blockers.length > 0) {
    throw new Error(formatFindings(findings, { title: 'Sensitive information in commit message' }))
  }
  return { findings, blockers }
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url))) {
  try {
    const mode = process.argv[2]
    if (mode === 'staged') {
      checkStagedChanges()
    } else if (mode === 'commit-msg') {
      const msgFile = process.argv[3]
      if (!msgFile) {
        throw new Error('Usage: node scripts/sensitive-guard.mjs commit-msg <message-file>')
      }
      checkCommitMessage(readFileSync(msgFile, 'utf8'))
    } else {
      throw new Error('Usage: node scripts/sensitive-guard.mjs <staged|commit-msg>')
    }
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
