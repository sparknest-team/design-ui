import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

const PALETTE_GROUPS = [
  'red',
  'orangered',
  'orange',
  'gold',
  'yellow',
  'lime',
  'green',
  'cyan',
  'blue',
  'brand',
  'purple',
  'pinkpurple',
  'magenta',
  'gray',
]

const FUNCTIONAL_PALETTE_ALIASES = {
  success: 'green',
  primary: 'brand',
  danger: 'red',
  warning: 'orange',
  link: 'brand',
}

function deepMerge(target, source) {
  for (const [k, v] of Object.entries(source)) {
    if (v && typeof v === 'object' && !Array.isArray(v) && !('$value' in v)) {
      if (!target[k] || typeof target[k] !== 'object') target[k] = {}
      deepMerge(target[k], v)
    } else {
      target[k] = v
    }
  }
  return target
}

export function loadDtcgTokens(tokensDir) {
  const tree = {}
  if (!existsSync(tokensDir)) return tree

  const topFiles = readdirSync(tokensDir, { withFileTypes: true }).sort((a, b) =>
    a.name.localeCompare(b.name),
  )
  for (const entry of topFiles) {
    const full = resolve(tokensDir, entry.name)
    if (entry.isFile() && entry.name.endsWith('.json')) {
      deepMerge(tree, JSON.parse(readFileSync(full, 'utf8')))
    } else if (entry.isDirectory()) {
      const subFiles = readdirSync(full)
        .filter((f) => f.endsWith('.json'))
        .sort()
      for (const sf of subFiles) {
        deepMerge(tree, JSON.parse(readFileSync(resolve(full, sf), 'utf8')))
      }
    }
  }
  return tree
}

export function dtcgPathToCssVar(tokenPath, prefix, namespaceMap = {}) {
  const parts = tokenPath.split('.')
  if (parts[0] === 'ref') {
    return `--${prefix}-${parts.slice(1).join('-')}`
  }
  if (parts[0] === 'sys') {
    return `--${prefix}-sys-${parts.slice(1).join('-')}`
  }
  if (parts[0] === 'comp') {
    const compDir = parts[1]
    const ns = compDir in namespaceMap ? namespaceMap[compDir] : compDir === 'field-decorator' ? 'field' : compDir
    return ns ? `--${prefix}-${ns}-${parts.slice(2).join('-')}` : `--${prefix}-${parts.slice(2).join('-')}`
  }
  if (parts[0] === 'internal') {
    const compDir = parts[1]
    const ns = compDir in namespaceMap ? namespaceMap[compDir] : compDir === 'field-decorator' ? 'field' : compDir
    return ns
      ? `--${prefix}-internal-${ns}-${parts.slice(2).join('-')}`
      : `--${prefix}-internal-${parts.slice(2).join('-')}`
  }
  throw new Error(`Invalid top-level DTCG token group "${parts[0]}" in "${tokenPath}"`)
}

export function compileValueExpression(rawValue, prefix, namespaceMap = {}) {
  if (typeof rawValue !== 'string') return String(rawValue)
  return rawValue.replace(/\{([a-z0-9.-]+)\}/g, (_, refPath) => {
    const cssVar = dtcgPathToCssVar(refPath, prefix, namespaceMap)
    return `var(${cssVar})`
  })
}

export function resolvePlatformValue(token, platform, mode = 'light') {
  const ext = token.$extensions?.sparknest
  if (ext?.platforms && Array.isArray(ext.platforms) && !ext.platforms.includes(platform)) {
    return undefined
  }
  if (mode === 'dark') {
    if (ext?.dark !== undefined) {
      if (typeof ext.dark === 'string') return ext.dark
      if (ext.dark && typeof ext.dark === 'object' && ext.dark[platform] !== undefined) {
        return ext.dark[platform]
      }
    }
    return undefined
  }
  if (ext && typeof ext[platform] === 'string') {
    return ext[platform]
  }
  return token.$value
}

export function compileReferenceColorLess({ flat, prefix, darkAttr }) {
  const lessLines = [
    '// Auto-generated from W3C DTCG 2025.10 Single Source of Truth (@sparknest/design-tokens).',
    '// Standard CSS <color> values; bare RGB channel tuples are retired.',
    '',
  ]
  for (const hue of PALETTE_GROUPS) {
    for (let i = 1; i <= 10; i++) {
      const tok = flat.get(`ref.${hue}-${i}`)
      lessLines.push(`@${hue}-${i}: ${tok.$value};`)
    }
    lessLines.push('')
  }
  for (const hue of PALETTE_GROUPS) {
    for (let i = 1; i <= 10; i++) {
      const tok = flat.get(`ref.${hue}-${i}`)
      const darkHex = tok.$extensions?.sparknest?.dark ?? tok.$value
      lessLines.push(`@dark-${hue}-${i}: ${darkHex};`)
    }
    lessLines.push('')
  }
  for (const [role, src] of Object.entries(FUNCTIONAL_PALETTE_ALIASES)) {
    for (let i = 1; i <= 10; i++) {
      lessLines.push(`@${role}-${i}: var(~'--${prefix}-${src}-${i}');`)
    }
    lessLines.push('')
    for (let i = 1; i <= 10; i++) {
      lessLines.push(`@dark-${role}-${i}: var(~'--${prefix}-${src}-${i}');`)
    }
    lessLines.push('')
  }

  const lightCssVars = []
  const darkCssVars = []
  for (const hue of PALETTE_GROUPS) {
    for (let i = 1; i <= 10; i++) {
      const tok = flat.get(`ref.${hue}-${i}`)
      lightCssVars.push(`  --${prefix}-${hue}-${i}: ${tok.$value};`)
      const darkHex = tok.$extensions?.sparknest?.dark ?? tok.$value
      darkCssVars.push(`  --${prefix}-${hue}-${i}: ${darkHex};`)
    }
  }
  for (const [role, src] of Object.entries(FUNCTIONAL_PALETTE_ALIASES)) {
    for (let i = 1; i <= 10; i++) {
      lightCssVars.push(`  --${prefix}-${role}-${i}: var(--${prefix}-${src}-${i});`)
      darkCssVars.push(`  --${prefix}-${role}-${i}: var(--${prefix}-${src}-${i});`)
    }
  }

  const cssVarsLess = [
    "@import '../theme/local-scope.less';",
    "@import './colors.less';",
    '// Auto-generated from W3C DTCG 2025.10 Single Source of Truth (@sparknest/design-tokens).',
    ':root {',
    ...lightCssVars,
    '}',
    '',
    `:root[${darkAttr}='dark'] {`,
    ...darkCssVars,
    '}',
    '',
  ].join('\n')

  return {
    colorsLess: lessLines.join('\n').trimEnd() + '\n',
    cssVariablesLess: cssVarsLess,
  }
}

export function compileSystemLess({ flat, platform, prefix, darkAttr }) {
  const lightLines = []
  const darkLines = []

  for (const [tokenPath, token] of flat.entries()) {
    if (!tokenPath.startsWith('sys.')) continue
    const cssVar = dtcgPathToCssVar(tokenPath, prefix)
    const lightRaw = resolvePlatformValue(token, platform, 'light')
    if (lightRaw !== undefined) {
      if (token.$description) {
        lightLines.push(`  /* ${token.$description} */`)
      }
      lightLines.push(`  ${cssVar}: ${compileValueExpression(lightRaw, prefix)};`)
    }
    const darkRaw = resolvePlatformValue(token, platform, 'dark')
    if (darkRaw !== undefined) {
      darkLines.push(`  ${cssVar}: ${compileValueExpression(darkRaw, prefix)};`)
    }
  }

  let out = `@import 'local-scope.less';\n// Auto-generated from W3C DTCG 2025.10 Single Source of Truth (@sparknest/design-tokens).\n// Do not edit manually.\n:root {\n${lightLines.join('\n')}\n}\n`
  if (darkLines.length > 0) {
    out += `\n:root[${darkAttr}='dark'] {\n${darkLines.join('\n')}\n}\n`
  }
  return out
}

export function compileComponentTokenLess({
  flat,
  componentDir,
  platform,
  prefix,
  darkAttr,
  namespaceMap = {},
  localScopeImport = '../../style/theme/local-scope.less',
  extraHeader = '',
  extraFooter = '',
}) {
  const lightLines = []
  const darkLines = []

  for (const [tokenPath, token] of flat.entries()) {
    if (
      !tokenPath.startsWith(`comp.${componentDir}.`) &&
      !tokenPath.startsWith(`internal.${componentDir}.`)
    ) {
      continue
    }
    const cssVar = dtcgPathToCssVar(tokenPath, prefix, namespaceMap)
    const lightRaw = resolvePlatformValue(token, platform, 'light')
    if (lightRaw !== undefined) {
      lightLines.push(`  ${cssVar}: ${compileValueExpression(lightRaw, prefix, namespaceMap)};`)
    }
    const darkRaw = resolvePlatformValue(token, platform, 'dark')
    if (darkRaw !== undefined) {
      darkLines.push(`  ${cssVar}: ${compileValueExpression(darkRaw, prefix, namespaceMap)};`)
    }
  }

  if (lightLines.length === 0 && darkLines.length === 0) return null

  let out = `@import '${localScopeImport}';\n`
  if (extraHeader) out += `${extraHeader.trim()}\n`
  out += `// Auto-generated from W3C DTCG 2025.10 Single Source of Truth.\n:root {\n${lightLines.join('\n')}\n}\n`
  if (darkLines.length > 0) {
    out += `\n:root[${darkAttr}='dark'] {\n${darkLines.join('\n')}\n}\n`
  }
  if (extraFooter) out += `\n${extraFooter.trim()}\n`
  return out
}

export function getSortedSystemTokenNames(flat) {
  return [...flat.keys()]
    .filter((k) => k.startsWith('sys.'))
    .map((k) => k.slice('sys.'.length))
    .sort()
}

export function writeIfChanged(filePath, content) {
  mkdirSync(dirname(filePath), { recursive: true })
  if (existsSync(filePath) && readFileSync(filePath, 'utf8') === content) {
    return false
  }
  writeFileSync(filePath, content, 'utf8')
  return true
}
