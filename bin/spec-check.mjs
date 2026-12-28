#!/usr/bin/env node
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const toolRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const configArg = args[args.indexOf('--config') + 1]
const strictWarnings = args.includes('--strict-warnings')

if (!configArg || configArg.startsWith('--')) {
  console.error('Usage: design-system-check --config <config.json> [--strict-warnings]')
  process.exit(2)
}

const configPath = resolve(process.cwd(), configArg)
const config = JSON.parse(readFileSync(configPath, 'utf8'))
const repoRoot = resolve(dirname(configPath), config.repositoryRoot)
const componentRoot = resolve(repoRoot, config.componentRoot)
const issues = []

function add(severity, rule, path, message) {
  issues.push({ severity, rule, path: relative(repoRoot, path), message })
}

function walk(path) {
  if (!existsSync(path)) return []
  return readdirSync(path).flatMap((name) => {
    if (name === 'node_modules' || name === 'dist' || name === 'es' || name === 'lib' || name === 'site') return []
    const child = join(path, name)
    return statSync(child).isDirectory() ? walk(child) : [child]
  })
}

function hasMatchingFile(root, patterns) {
  const files = walk(root).map((path) => relative(root, path).replaceAll('\\', '/'))
  return patterns.some((pattern) => {
    const expression = new RegExp(`^${pattern.replaceAll('.', '\\.').replaceAll('**', '.+').replaceAll('*', '[^/]+')}$`)
    return files.some((file) => expression.test(file))
  })
}

if (!existsSync(componentRoot)) {
  console.error(`Component root does not exist: ${componentRoot}`)
  process.exit(2)
}

const ignored = new Set(config.ignoreComponents ?? [])
const subcomponents = new Set(config.subcomponents ?? [])
const components = readdirSync(componentRoot)
  .map((name) => ({ name, path: join(componentRoot, name) }))
  .filter(({ name, path }) => statSync(path).isDirectory() && existsSync(join(path, 'index.ts')) && !ignored.has(name))

const orthogonalAxisComponents = new Set([
  'alert',
  'badge',
  'button',
  'message',
  'notice-bar',
  'progress',
  'section',
  'switch',
  'tag',
])

for (const component of components) {
  const isSubcomponent = subcomponents.has(component.name)
  const indexPath = join(component.path, 'index.ts')
  const indexSource = readFileSync(indexPath, 'utf8')

  if (!isSubcomponent && !existsSync(join(component.path, 'props.ts'))) {
    add('warning', 'component/props-file', component.path, 'public component has no props.ts')
  }
  if (!isSubcomponent && !existsSync(join(component.path, config.docs))) {
    add('warning', 'component/docs', component.path, `public component has no ${config.docs}`)
  }
  if (!isSubcomponent && !hasMatchingFile(component.path, config.testGlobs)) {
    add('warning', 'component/tests', component.path, 'public component has no behavior test')
  }

  if (!isSubcomponent && !/export\s+default\s+/m.test(indexSource)) {
    add('warning', 'exports/default', indexPath, 'missing default export')
  }

  const sources = walk(component.path).filter((path) => /\.(?:vue|tsx?|less)$/.test(path))
  for (const sourcePath of sources) {
    const source = readFileSync(sourcePath, 'utf8')
    const relativeSource = relative(component.path, sourcePath).replaceAll('\\', '/')
    const isExample = /(?:^|\/)(?:__demos__|example|__tests__)(?:\/|$)/.test(relativeSource)
    if (!isExample && /console\.log\s*\(/.test(source)) {
      add('error', 'source/no-console-log', sourcePath, 'console.log is forbidden')
    }

    const hardcodedName = new RegExp(
      `(?:name:\\s*['\"]${config.componentPrefix}[A-Z]|defineOptions\\(\\s*\\{\\s*name:\\s*['\"])`,
    )
    if (!isExample && /\.(?:vue|tsx?|ts)$/.test(sourcePath) && hardcodedName.test(source)) {
      add('warning', 'source/namespace-name', sourcePath, 'component name must come from createNamespace()')
    }

    if (!isExample && /\.(?:vue|tsx?|ts)$/.test(sourcePath)) {
      for (const axis of ['status', 'variant', 'mode']) {
        const bareDynamic = new RegExp(
          `(?:n\\(\\s*\\\`--\\\$(?:\\{(?:props\\.)?${axis}\\})\\\`\\s*\\)|['\"]--['\"]\\s*\\+\\s*(?:props\\.)?${axis}\\b)`,
        )
        const canonicalPrefixed = new RegExp(`--${axis}-`)
        if (bareDynamic.test(source) && !canonicalPrefixed.test(source)) {
          add(
            'error',
            'bem/prefixed-axis-modifier',
            sourcePath,
            `enum axis "${axis}" must emit canonical "--${axis}-<value>" modifier instead of bare "--<value>" alone`,
          )
        }
      }
    }

    if (sourcePath.endsWith('.less')) {
      for (const match of source.matchAll(/^\s*(--[a-z][a-z0-9-]*)\s*:/gm)) {
        const token = match[1]
        if (!token.startsWith(config.tokenPrefix)) {
          add('error', 'token/prefix', sourcePath, `custom property ${token} must start with ${config.tokenPrefix}`)
        }
        if (sourcePath.endsWith('token.less') || token.startsWith(`${config.tokenPrefix}internal-`)) {
          const rest = token.slice(config.tokenPrefix.length).replace(/^internal-/, '')
          if (/(^|-)(bg|fg|bdr|br|rad|fz|fs|lh|fw|pad|mar|px|py|btn|desc)(-|$)/.test(rest)) {
            add('error', 'token/no-abbreviation', sourcePath, `custom property ${token} uses forbidden abbreviation; use full CSS property words`)
          }
          if (/(^|-)(padding|margin)-(x|y)(-|$)/.test(rest)) {
            add('error', 'token/padding-direction', sourcePath, `custom property ${token} must use padding/margin-horizontal or vertical`)
          }
          if (/(^|-)color-(bg|text|border|icon|fill|background|foreground|title)(-|$)/.test(rest)) {
            add('error', 'token/property-suffix-order', sourcePath, `custom property ${token} must place property word as suffix`)
          }
          if (/(^|-)color-(?!picker-).*-(background-color|text-color|border-color)$/.test(rest)) {
            add('error', 'token/no-redundant-color', sourcePath, `custom property ${token} must not repeat color prefix`)
          }
          if (/(^|-)(hover|active|focus|disabled|checked|selected|pressed)-(background-color|text-color|border-color|icon-color|color)$/.test(rest)) {
            add('error', 'token/state-suffix-order', sourcePath, `custom property ${token} must place state word as suffix (e.g. background-color-hover)`)
          }
          if (/(^|-)background(?!-(?:color|image|size|position|repeat|clip|mix|opacity|gradient)\b)(?=-|$)/.test(rest)) {
            add('error', 'token/explicit-background-color', sourcePath, `custom property ${token} must use background-color instead of bare background`)
          }
          if (/(^|(?<!border)-)radius(-|$)/.test(rest)) {
            add('error', 'token/explicit-border-radius', sourcePath, `custom property ${token} must use border-radius instead of bare radius`)
          }
          if (token.startsWith(`${config.tokenPrefix}internal-`) && /(^|-)border$/.test(rest)) {
            add('error', 'token/internal-register-full-name', sourcePath, `internal register ${token} must use border-color instead of bare border`)
          }
        }
      }
      const legacyVarRe = new RegExp(`${config.tokenPrefix}color-(?:bg|text|fill|border|body|disabled|primary|info|success|warning|danger)(?![a-z0-9-])`, 'g')
      for (const m of source.matchAll(legacyVarRe)) {
        add('error', 'token/no-legacy-color-alias', sourcePath, `legacy variable ${m[0]} is removed; use ${config.tokenPrefix}sys-color-*`)
      }
      const wrongBem = new RegExp(`&--${config.classPrefix}-[a-z]`)
      if (wrongBem.test(source)) {
        add('error', 'bem/modifier-prefix', sourcePath, `BEM modifier must not repeat ${config.classPrefix}-`)
      }
      if (orthogonalAxisComponents.has(component.name)) {
        const crossAxis =
          /(?:--variant-[a-z0-9-@{}]+[^\n,{]*--(?:status|color)-[a-z0-9-@{}]+|--(?:status|color)-[a-z0-9-@{}]+[^\n,{]*--variant-[a-z0-9-@{}]+)/
        for (const line of source.split('\n')) {
          if (/^\s*\/\//.test(line)) continue
          if (crossAxis.test(line)) {
            add(
              'error',
              'bem/orthogonal-axis-register',
              sourcePath,
              `cross-axis compound selector (${line.trim()}) is forbidden; use orthogonal internal custom property registers`,
            )
          }
        }
      }
      const firstSemanticStatus = source.search(/&--(?:info|success|warning|danger)\b(?!-)/)
      const bareDefault = source.search(/(?<!status-default,\s*\n\s*)&--default\s*\{/)
      if (firstSemanticStatus !== -1 && bareDefault > firstSemanticStatus && !source.includes('&--status-default')) {
        add(
          'error',
          'bem/status-default-order',
          sourcePath,
          'bare &--default modifier declared after semantic status modifiers causes equal-specificity cascade bugs',
        )
      }
    }
  }
}

const counts = { error: 0, warning: 0 }
for (const issue of issues) {
  counts[issue.severity] += 1
  const marker = issue.severity === 'error' ? 'ERROR' : 'WARN '
  console.log(`${marker} ${issue.rule} ${issue.path}: ${issue.message}`)
}

console.log(`\n${config.name}: ${components.length} components, ${counts.error} errors, ${counts.warning} warnings`)
console.log(`Shared standards: ${relative(process.cwd(), join(toolRoot, 'standards'))}`)
process.exit(counts.error > 0 || (strictWarnings && counts.warning > 0) ? 1 : 0)
