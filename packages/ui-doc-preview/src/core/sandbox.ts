export type PlaygroundFramework = 'vue' | 'react'
export type PlaygroundLocale = 'zh-CN' | 'en-US'
export type PlaygroundThemeMode = 'light' | 'dark'
export type PlaygroundDirection = 'ltr' | 'rtl'

export interface PlaygroundState {
  code: string
  uiVersion: string
  frameworkVersion: string
  tsVersion: string
  theme: PlaygroundThemeMode
  dir: PlaygroundDirection
  locale: PlaygroundLocale
}

export interface PlaygroundSandboxConfig {
  framework: PlaygroundFramework
  packageName: string
  currentVersion: string
  iconsPackage?: string
  iconsVersion?: string
  frameworkVersion: string
  stylePath?: string
  iconsStylePath?: string
}

export interface VersionFilterOptions {
  minMajor?: number
  minMinor?: number
  limit?: number
  includePrerelease?: boolean
  fallback?: string[]
}

export const PLAYGROUND_HASH_PREFIX = 'playground='

interface CompactPlaygroundPayload {
  c?: string
  ui?: string
  fw?: string
  ts?: string
  t?: PlaygroundThemeMode
  d?: PlaygroundDirection
  l?: PlaygroundLocale
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = ''
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary)
}

function base64ToBytes(encoded: string): Uint8Array {
  const binary = atob(encoded)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}

export function encodeUtf8Base64(text: string): string {
  return bytesToBase64(new TextEncoder().encode(text))
}

export function encodePlaygroundState(state: Partial<PlaygroundState>): string {
  const payload: CompactPlaygroundPayload = {}
  if (state.code !== undefined) payload.c = state.code
  if (state.uiVersion) payload.ui = state.uiVersion
  if (state.frameworkVersion) payload.fw = state.frameworkVersion
  if (state.tsVersion) payload.ts = state.tsVersion
  if (state.theme) payload.t = state.theme
  if (state.dir) payload.d = state.dir
  if (state.locale) payload.l = state.locale
  const base64 = encodeUtf8Base64(JSON.stringify(payload))
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export function decodePlaygroundState(hash: string): Partial<PlaygroundState> | undefined {
  const raw = hash.startsWith('#') ? hash.slice(1) : hash
  if (!raw.startsWith(PLAYGROUND_HASH_PREFIX)) return undefined
  const token = raw.slice(PLAYGROUND_HASH_PREFIX.length)
  if (!token) return undefined
  try {
    const padded = token.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (token.length % 4)) % 4)
    const parsed = JSON.parse(new TextDecoder().decode(base64ToBytes(padded))) as CompactPlaygroundPayload
    if (!parsed || typeof parsed !== 'object') return undefined
    const state: Partial<PlaygroundState> = {}
    if (typeof parsed.c === 'string') state.code = parsed.c
    if (typeof parsed.ui === 'string' && parsed.ui) state.uiVersion = parsed.ui
    if (typeof parsed.fw === 'string' && parsed.fw) state.frameworkVersion = parsed.fw
    if (typeof parsed.ts === 'string' && parsed.ts) state.tsVersion = parsed.ts
    if (parsed.t === 'light' || parsed.t === 'dark') state.theme = parsed.t
    if (parsed.d === 'ltr' || parsed.d === 'rtl') state.dir = parsed.d
    if (parsed.l === 'zh-CN' || parsed.l === 'en-US') state.locale = parsed.l
    return state
  } catch {
    return undefined
  }
}

export function buildPlaygroundShareUrl(baseHref: string, state: PlaygroundState, demoPath?: string): string {
  const url = new URL(baseHref)
  url.searchParams.set('mode', 'edit')
  url.searchParams.set('dir', state.dir)
  if (demoPath) {
    url.searchParams.set('demo', demoPath)
  } else {
    url.searchParams.delete('demo')
  }
  url.hash = PLAYGROUND_HASH_PREFIX + encodePlaygroundState(state)
  return url.href
}

interface ParsedSemver {
  major: number
  minor: number
  patch: number
  prerelease: string
}

const semverPattern = /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?$/

function parseSemver(version: string): ParsedSemver | undefined {
  const match = semverPattern.exec(version.trim())
  if (!match) return undefined
  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
    prerelease: match[4] ?? '',
  }
}

export function compareSemverDesc(left: string, right: string): number {
  const a = parseSemver(left)
  const b = parseSemver(right)
  if (!a && !b) return right.localeCompare(left)
  if (!a) return 1
  if (!b) return -1
  if (a.major !== b.major) return b.major - a.major
  if (a.minor !== b.minor) return b.minor - a.minor
  if (a.patch !== b.patch) return b.patch - a.patch
  if (!a.prerelease && b.prerelease) return -1
  if (a.prerelease && !b.prerelease) return 1
  return b.prerelease.localeCompare(a.prerelease, undefined, { numeric: true })
}

export function filterPackageVersions(versions: readonly string[], options: VersionFilterOptions = {}): string[] {
  const { minMajor = 0, minMinor = 0, limit = 40, includePrerelease = false } = options
  const unique = Array.from(new Set(versions))
  const valid = unique.filter((version) => {
    const parsed = parseSemver(version)
    if (!parsed) return false
    if (parsed.major < minMajor) return false
    if (parsed.major === minMajor && parsed.minor < minMinor) return false
    return true
  })
  const stable = valid.filter((version) => !parseSemver(version)?.prerelease)
  const pool = includePrerelease || stable.length === 0 ? valid : stable
  return pool.sort(compareSemverDesc).slice(0, limit)
}

const versionCache = new Map<string, Promise<string[]>>()

export function fetchNpmPackageVersions(pkgName: string, options: VersionFilterOptions = {}): Promise<string[]> {
  const cacheKey = JSON.stringify([pkgName, options.minMajor ?? 0, options.minMinor ?? 0, options.limit ?? 40, Boolean(options.includePrerelease)])
  const cached = versionCache.get(cacheKey)
  if (cached) return cached
  const fallback = options.fallback ?? []
  const request = (async () => {
    try {
      const response = await fetch('https://registry.npmjs.org/' + encodeURIComponent(pkgName), {
        headers: { Accept: 'application/vnd.npm.install-v1+json' },
      })
      if (!response.ok) return fallback
      const data = (await response.json()) as { versions?: Record<string, unknown> }
      const keys = Object.keys(data.versions ?? {})
      const filtered = filterPackageVersions(keys, options)
      return filtered.length ? filtered : fallback
    } catch {
      return fallback
    }
  })()
  versionCache.set(cacheKey, request)
  return request
}

const bareImportPattern =
  /(?:^|[\s;])(?:import|export)\s+(?:[^'"]*?\s+from\s+)?['"]([^'"\n]+)['"]|import\(\s*['"]([^'"\n]+)['"]\s*\)/g

export function extractBareSpecifiers(source: string): string[] {
  const specifiers = new Set<string>()
  for (const match of source.matchAll(bareImportPattern)) {
    const spec = (match[1] ?? match[2] ?? '').trim()
    if (!spec) continue
    if (spec.startsWith('.') || spec.startsWith('/') || /^(?:https?:|data:|blob:)/.test(spec)) continue
    specifiers.add(spec)
  }
  return Array.from(specifiers)
}

function isMappedByPrefix(imports: Record<string, string>, specifier: string): boolean {
  if (Object.prototype.hasOwnProperty.call(imports, specifier)) return true
  for (const key of Object.keys(imports)) {
    if (key.endsWith('/') && specifier.startsWith(key)) return true
  }
  return false
}

export function buildImportMap(
  config: PlaygroundSandboxConfig,
  versions: { uiVersion: string; frameworkVersion: string },
  sourceCode: string,
  extraImports: Record<string, string> = {},
): { imports: Record<string, string> } {
  const ui = versions.uiVersion === 'local' ? config.currentVersion : versions.uiVersion
  const fw = versions.frameworkVersion === 'local' ? config.frameworkVersion : versions.frameworkVersion
  const iconsPackage = config.iconsPackage ?? config.packageName.replace(/\/ui-(vue|react)$/, '/icons-$1')
  const iconsVersion = versions.uiVersion === 'local' ? (config.iconsVersion ?? config.currentVersion) : ui
  const imports: Record<string, string> = {}

  if (config.framework === 'react') {
    const depsQuery = `?deps=react@${fw},react-dom@${fw}`
    imports.react = `https://esm.sh/react@${fw}`
    imports['react/jsx-runtime'] = `https://esm.sh/react@${fw}/jsx-runtime`
    imports['react/jsx-dev-runtime'] = `https://esm.sh/react@${fw}/jsx-dev-runtime`
    imports['react-dom'] = `https://esm.sh/react-dom@${fw}`
    imports['react-dom/client'] = `https://esm.sh/react-dom@${fw}/client`
    imports[config.packageName] = `https://esm.sh/${config.packageName}@${ui}${depsQuery}`
    imports[`${config.packageName}/`] = `https://esm.sh/${config.packageName}@${ui}/${depsQuery}`
    imports[iconsPackage] = `https://esm.sh/${iconsPackage}@${iconsVersion}?deps=react@${fw}`
    imports[`${iconsPackage}/`] = `https://esm.sh/${iconsPackage}@${iconsVersion}/?deps=react@${fw}`
  } else {
    imports.vue = `https://esm.sh/vue@${fw}`
    imports[config.packageName] = `https://esm.sh/${config.packageName}@${ui}?external=vue`
    imports[`${config.packageName}/`] = `https://esm.sh/${config.packageName}@${ui}/?external=vue`
    imports[iconsPackage] = `https://esm.sh/${iconsPackage}@${iconsVersion}?external=vue`
    imports[`${iconsPackage}/`] = `https://esm.sh/${iconsPackage}@${iconsVersion}/?external=vue`
  }

  for (const [spec, target] of Object.entries(extraImports)) {
    imports[spec] = target
  }

  for (const spec of extractBareSpecifiers(sourceCode)) {
    if (!isMappedByPrefix(imports, spec)) {
      imports[spec] = `https://esm.sh/${spec}`
    }
  }

  return { imports }
}

interface TypeScriptCompilerLike {
  ScriptTarget: { ESNext: number }
  ModuleKind: { ESNext: number; CommonJS: number }
  JsxEmit: { ReactJSX: number; Preserve: number }
  flattenDiagnosticMessageText(messageText: unknown, newLine: string): string
  transpileModule(
    input: string,
    options: {
      fileName?: string
      reportDiagnostics?: boolean
      compilerOptions: Record<string, unknown>
    },
  ): {
    outputText: string
    diagnostics?: Array<{ code: number; messageText: unknown }>
  }
}

const tsModuleCache = new Map<string, Promise<TypeScriptCompilerLike>>()

async function loadTypeScriptCompiler(tsVersion: string): Promise<TypeScriptCompilerLike> {
  const existing = tsModuleCache.get(tsVersion)
  if (existing) return existing
  const url = `https://esm.sh/typescript@${tsVersion}`
  const pending = import(/* @vite-ignore */ url).then((mod: { default?: TypeScriptCompilerLike } & TypeScriptCompilerLike) => {
    const ts = mod.default ?? mod
    if (!ts || typeof ts.transpileModule !== 'function') {
      throw new Error(`Failed to load TypeScript ${tsVersion}`)
    }
    return ts
  })
  tsModuleCache.set(tsVersion, pending)
  return pending
}

export async function transpileTypeScript(
  source: string,
  options: {
    tsVersion: string
    jsx: 'react' | 'preserve'
    moduleFormat: 'esm' | 'cjs'
    fileName?: string
  },
): Promise<{ code: string; diagnostics: string[] }> {
  const ts = await loadTypeScriptCompiler(options.tsVersion)
  const result = ts.transpileModule(source, {
    fileName: options.fileName ?? (options.jsx === 'react' ? 'App.tsx' : 'App.ts'),
    reportDiagnostics: true,
    compilerOptions: {
      target: ts.ScriptTarget.ESNext,
      module: options.moduleFormat === 'cjs' ? ts.ModuleKind.CommonJS : ts.ModuleKind.ESNext,
      jsx: options.jsx === 'react' ? ts.JsxEmit.ReactJSX : ts.JsxEmit.Preserve,
      esModuleInterop: true,
      allowSyntheticDefaultImports: true,
    },
  })
  const diagnostics = (result.diagnostics ?? []).map(
    (item) => `TS${item.code}: ${ts.flattenDiagnosticMessageText(item.messageText, '\n')}`,
  )
  return { code: result.outputText, diagnostics }
}

function escapeStyleContent(css: string): string {
  return css.replace(/<\/style>/gi, '<\\/style>')
}

function escapeJsonForScript(data: unknown): string {
  return JSON.stringify(data, null, 2).replace(/<\/script>/gi, '<\\/script>')
}

function resolveBrandAttr(packageName: string, theme: PlaygroundThemeMode): string {
  if (packageName.includes('cedar')) return `cedar-theme="${theme}"`
  if (packageName.includes('maple')) return `maple-theme="${theme}"`
  return ''
}

function sandboxErrorReporterScript(): string {
  return `
function reportError(err) {
  var msg = err && err.stack ? String(err.stack) : String(err && err.message ? err.message : err);
  try { window.parent.postMessage({ type: 'ds-playground-error', message: msg }, '*'); } catch {}
}
window.addEventListener('error', function(e) { reportError(e.error || e.message); });
window.addEventListener('unhandledrejection', function(e) { reportError(e.reason); });
`
}

export interface SandboxRenderInput {
  config: PlaygroundSandboxConfig
  state: PlaygroundState
  compiledCode: string
  extraCss?: string
}

export function buildReactSandboxHtml({ config, state, compiledCode, extraCss = '' }: SandboxRenderInput): string {
  const ui = state.uiVersion === 'local' ? config.currentVersion : state.uiVersion
  const iconsPackage = config.iconsPackage ?? config.packageName.replace(/\/ui-react$/, '/icons-react')
  const iconsVersion = state.uiVersion === 'local' ? (config.iconsVersion ?? config.currentVersion) : ui
  const uiCssUrl = `https://cdn.jsdelivr.net/npm/${config.packageName}@${ui}/${config.stylePath ?? 'es/style.css'}`
  const iconsCssUrl = `https://cdn.jsdelivr.net/npm/${iconsPackage}@${iconsVersion}/${config.iconsStylePath ?? 'style.css'}`
  const userModuleUrl = 'data:text/javascript;base64,' + encodeUtf8Base64(compiledCode)
  const importMap = buildImportMap(config, state, state.code, {
    './__playground_app__.js': userModuleUrl,
  })
  const brandAttr = resolveBrandAttr(config.packageName, state.theme)
  const isCedar = config.packageName.includes('cedar')
  const localeWrap = isCedar
    ? `const provider = UI.ConfigProvider;
const localeData = ${JSON.stringify(state.locale)} === 'en-US' ? UI.cedarEnUS : UI.cedarZhCN;
const node = provider ? React.createElement(provider, { locale: localeData }, React.createElement(Demo)) : React.createElement(Demo);`
    : `const provider = UI.LocaleProvider;
const messages = UI.enUS && UI.zhCN ? { 'en-US': UI.enUS, 'zh-CN': UI.zhCN } : undefined;
const node = provider && messages ? React.createElement(provider, { locale: ${JSON.stringify(state.locale)}, messages }, React.createElement(Demo)) : React.createElement(Demo);`

  return `<!doctype html>
<html lang="${state.locale}" dir="${state.dir}" data-theme="${state.theme}" ${brandAttr}>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<link rel="stylesheet" href="${uiCssUrl}" />
<link rel="stylesheet" href="${iconsCssUrl}" />
<style>
  html, body { margin: 0; padding: 0; color-scheme: ${state.theme}; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
  body { padding: 20px; background: var(--c-sys-color-surface-default, var(--mp-sys-color-surface-page, ${state.theme === 'dark' ? '#17171a' : '#ffffff'})); color: var(--c-sys-color-content-primary, var(--mp-sys-color-content-primary, ${state.theme === 'dark' ? '#f2f3f5' : '#1d2129'})); }
  ${escapeStyleContent(extraCss)}
</style>
<script type="importmap">${escapeJsonForScript(importMap)}</script>
<script>${sandboxErrorReporterScript()}</script>
</head>
<body>
<div id="app"></div>
<script type="module">
import * as React from 'react';
import { createRoot } from 'react-dom/client';
import * as UI from ${JSON.stringify(config.packageName)};
import * as AppModule from './__playground_app__.js';

const Demo = AppModule.default;
if (typeof Demo !== 'function' && typeof Demo !== 'object') {
  throw new Error('Missing default React component export.');
}
class Boundary extends React.Component {
  constructor(props) { super(props); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error) { window.parent.postMessage({ type: 'ds-playground-error', message: String(error && error.stack ? error.stack : error) }, '*'); }
  render() { return this.state.error ? React.createElement('pre', { style: { color: '#f53f3f', whiteSpace: 'pre-wrap' } }, String(this.state.error)) : this.props.children; }
}
${localeWrap}
createRoot(document.getElementById('app')).render(React.createElement(Boundary, null, node));
window.parent.postMessage({ type: 'ds-playground-ready' }, '*');
</script>
</body>
</html>`
}

export function buildVueSandboxHtml({ config, state, compiledCode, extraCss = '' }: SandboxRenderInput): string {
  const ui = state.uiVersion === 'local' ? config.currentVersion : state.uiVersion
  const iconsPackage = config.iconsPackage ?? config.packageName.replace(/\/ui-vue$/, '/icons-vue')
  const iconsVersion = state.uiVersion === 'local' ? (config.iconsVersion ?? config.currentVersion) : ui
  const isCedar = config.packageName.includes('cedar')
  const uiCssUrl = `https://cdn.jsdelivr.net/npm/${config.packageName}@${ui}/${config.stylePath ?? (isCedar ? 'es/cedar.css' : 'es/maple.css')}`
  const iconsCssUrl = `https://cdn.jsdelivr.net/npm/${iconsPackage}@${iconsVersion}/${config.iconsStylePath ?? 'style.css'}`
  const userModuleUrl = 'data:text/javascript;base64,' + encodeUtf8Base64(compiledCode)
  const importMap = buildImportMap(config, state, state.code, {
    './__playground_app__.js': userModuleUrl,
  })
  const brandAttr = resolveBrandAttr(config.packageName, state.theme)
  const localeSetup = isCedar
    ? `if (UI.addI18nMessages && UI.cedarEnUS) UI.addI18nMessages({ 'en-US': UI.cedarEnUS });
if (UI.useLocale) UI.useLocale(${JSON.stringify(state.locale)});`
    : `if (UI.Locale) { UI.Locale.add('en-US', UI.Locale.enUS); UI.Locale.use(${JSON.stringify(state.locale)}); }`

  return `<!doctype html>
<html lang="${state.locale}" dir="${state.dir}" data-theme="${state.theme}" ${brandAttr}>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<link rel="stylesheet" href="${uiCssUrl}" />
<link rel="stylesheet" href="${iconsCssUrl}" />
<style>
  html, body { margin: 0; padding: 0; color-scheme: ${state.theme}; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
  body { padding: 20px; background: var(--c-sys-color-surface-default, var(--mp-sys-color-surface-page, ${state.theme === 'dark' ? '#17171a' : '#ffffff'})); color: var(--c-sys-color-content-primary, var(--mp-sys-color-content-primary, ${state.theme === 'dark' ? '#f2f3f5' : '#1d2129'})); }
  ${escapeStyleContent(extraCss)}
</style>
<script type="importmap">${escapeJsonForScript(importMap)}</script>
<script>${sandboxErrorReporterScript()}</script>
</head>
<body>
<div id="app"></div>
<script type="module">
import { createApp } from 'vue';
import * as UI from ${JSON.stringify(config.packageName)};
import * as Icons from ${JSON.stringify(iconsPackage)};
import * as AppModule from './__playground_app__.js';

const Demo = AppModule.default;
if (!Demo) throw new Error('Missing default Vue component export.');
${localeSetup}
const app = createApp(Demo);
app.config.errorHandler = (err) => {
  window.parent.postMessage({ type: 'ds-playground-error', message: String(err && err.stack ? err.stack : err) }, '*');
};
if (UI.default) app.use(UI.default);
for (const [name, icon] of Object.entries(Icons)) {
  if (name.startsWith('Icon') && icon && typeof icon.install === 'function') app.use(icon);
}
app.mount('#app');
window.parent.postMessage({ type: 'ds-playground-ready' }, '*');
</script>
</body>
</html>`
}
