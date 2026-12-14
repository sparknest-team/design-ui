export type PlaygroundFramework = 'vue' | 'react'
export type PlaygroundLocale = 'zh-CN' | 'en-US'
export type PlaygroundThemeMode = 'light' | 'dark'
export type PlaygroundDirection = 'ltr' | 'rtl'
export type PlaygroundNetworkMode = 'auto' | 'global' | 'cn'
export type PlaygroundNetworkChannel = 'global' | 'cn'
export type PlaygroundEsmStrategy = 'esm-sh' | 'cdn-esm'

export interface PlaygroundNetworkEndpoints {
  region: PlaygroundNetworkChannel
  registryBase: string
  cdnBase: string
  fallbackCdnBase?: string
  esmBase: string
  esmStrategy: PlaygroundEsmStrategy
  fallbackEsmBase?: string
  fallbackEsmStrategy?: PlaygroundEsmStrategy
  channels: {
    registry: PlaygroundNetworkChannel
    cdn: PlaygroundNetworkChannel
    esm: PlaygroundNetworkChannel
  }
}

export interface PlaygroundNetworkOverrides {
  globalRegistryBase?: string
  cnRegistryBase?: string
  globalCdnBase?: string
  cnCdnBases?: string[]
  globalEsmBase?: string
  cnEsmBase?: string
}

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
  localPackageBaseUrl?: string
  network?: PlaygroundNetworkOverrides
}

export interface VersionFilterOptions {
  minMajor?: number
  minMinor?: number
  limit?: number
  includePrerelease?: boolean
  fallback?: string[]
  networkMode?: PlaygroundNetworkMode
  endpoints?: PlaygroundNetworkEndpoints
  timeoutMs?: number
}

export interface DetectNetworkOptions {
  mode?: PlaygroundNetworkMode
  timeoutMs?: number
  force?: boolean
  custom?: PlaygroundNetworkOverrides
  probe?: (url: string, timeoutMs: number) => Promise<boolean>
}

export const PLAYGROUND_HASH_PREFIX = 'playground='

const DEFAULT_GLOBAL_REGISTRY = 'https://registry.npmjs.org'
const DEFAULT_CN_REGISTRY = 'https://registry.npmmirror.com'
const DEFAULT_GLOBAL_CDN = 'https://cdn.jsdelivr.net/npm'
const DEFAULT_CN_CDNS = ['https://fastly.jsdelivr.net/npm', 'https://gcore.jsdelivr.net/npm', 'https://unpkg.com']
const DEFAULT_CN_ESM_BASES = ['https://fastly.jsdelivr.net/npm', 'https://gcore.jsdelivr.net/npm']
const DEFAULT_GLOBAL_ESM = 'https://esm.sh'
const EMPTY_ESM_DATA_URL = 'data:text/javascript,export%20default%20%7B%7D;'
const DEFAULT_PROBE_TIMEOUT_MS = 2500
const NETWORK_CACHE_STORAGE_KEY = 'ds-playground-network-v1'
const NETWORK_CACHE_TTL_MS = 10 * 60 * 1000

export const DEFAULT_GLOBAL_ENDPOINTS: PlaygroundNetworkEndpoints = {
  region: 'global',
  registryBase: DEFAULT_GLOBAL_REGISTRY,
  cdnBase: DEFAULT_GLOBAL_CDN,
  fallbackCdnBase: DEFAULT_CN_CDNS[0],
  esmBase: DEFAULT_GLOBAL_ESM,
  esmStrategy: 'esm-sh',
  fallbackEsmBase: DEFAULT_CN_CDNS[0],
  fallbackEsmStrategy: 'cdn-esm',
  channels: {
    registry: 'global',
    cdn: 'global',
    esm: 'global',
  },
}

export const DEFAULT_CN_ENDPOINTS: PlaygroundNetworkEndpoints = {
  region: 'cn',
  registryBase: DEFAULT_CN_REGISTRY,
  cdnBase: DEFAULT_CN_CDNS[0],
  fallbackCdnBase: DEFAULT_CN_CDNS[1],
  esmBase: DEFAULT_CN_CDNS[0],
  esmStrategy: 'cdn-esm',
  fallbackEsmBase: DEFAULT_GLOBAL_ESM,
  fallbackEsmStrategy: 'esm-sh',
  channels: {
    registry: 'cn',
    cdn: 'cn',
    esm: 'cn',
  },
}

function trimTrailingSlash(url: string): string {
  return url.replace(/\/+$/, '')
}

function readGlobalNetworkOverrides(): PlaygroundNetworkOverrides | undefined {
  if (typeof globalThis === 'undefined') return undefined
  const custom = (globalThis as { __DS_PLAYGROUND_NETWORK__?: PlaygroundNetworkOverrides }).__DS_PLAYGROUND_NETWORK__
  return custom && typeof custom === 'object' ? custom : undefined
}

function mergeNetworkOverrides(custom?: PlaygroundNetworkOverrides): Required<
  Pick<PlaygroundNetworkOverrides, 'globalRegistryBase' | 'cnRegistryBase' | 'globalCdnBase' | 'cnCdnBases' | 'globalEsmBase'>
> & { cnEsmBase?: string } {
  const globalCustom = readGlobalNetworkOverrides()
  const merged = { ...globalCustom, ...custom }
  const cnCdnBases = (merged.cnCdnBases?.length ? merged.cnCdnBases : DEFAULT_CN_CDNS).map(trimTrailingSlash)
  return {
    globalRegistryBase: trimTrailingSlash(merged.globalRegistryBase ?? DEFAULT_GLOBAL_REGISTRY),
    cnRegistryBase: trimTrailingSlash(merged.cnRegistryBase ?? DEFAULT_CN_REGISTRY),
    globalCdnBase: trimTrailingSlash(merged.globalCdnBase ?? DEFAULT_GLOBAL_CDN),
    cnCdnBases,
    globalEsmBase: trimTrailingSlash(merged.globalEsmBase ?? DEFAULT_GLOBAL_ESM),
    cnEsmBase: merged.cnEsmBase ? trimTrailingSlash(merged.cnEsmBase) : undefined,
  }
}

function pickCnEsmBase(chosenCdn: string, cnCdnBases: string[]): string {
  if (chosenCdn.includes('jsdelivr.net')) return chosenCdn
  const jsdelivrCandidate = cnCdnBases.find((item) => item.includes('jsdelivr.net'))
  return jsdelivrCandidate ?? DEFAULT_CN_ESM_BASES[0]
}

function buildPresetEndpoints(
  region: PlaygroundNetworkChannel,
  overrides: ReturnType<typeof mergeNetworkOverrides>,
): PlaygroundNetworkEndpoints {
  if (region === 'global') {
    return {
      region: 'global',
      registryBase: overrides.globalRegistryBase,
      cdnBase: overrides.globalCdnBase,
      fallbackCdnBase: overrides.cnCdnBases[0],
      esmBase: overrides.globalEsmBase,
      esmStrategy: 'esm-sh',
      fallbackEsmBase: overrides.cnEsmBase ?? pickCnEsmBase(overrides.cnCdnBases[0], overrides.cnCdnBases),
      fallbackEsmStrategy: overrides.cnEsmBase ? 'esm-sh' : 'cdn-esm',
      channels: { registry: 'global', cdn: 'global', esm: 'global' },
    }
  }
  const primaryCnCdn = overrides.cnCdnBases[0]
  const secondaryCnCdn = overrides.cnCdnBases[1] ?? overrides.globalCdnBase
  const cnEsm = overrides.cnEsmBase ?? pickCnEsmBase(primaryCnCdn, overrides.cnCdnBases)
  return {
    region: 'cn',
    registryBase: overrides.cnRegistryBase,
    cdnBase: primaryCnCdn,
    fallbackCdnBase: secondaryCnCdn,
    esmBase: cnEsm,
    esmStrategy: overrides.cnEsmBase ? 'esm-sh' : 'cdn-esm',
    fallbackEsmBase: overrides.globalEsmBase,
    fallbackEsmStrategy: 'esm-sh',
    channels: { registry: 'cn', cdn: 'cn', esm: 'cn' },
  }
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit = {},
  timeoutMs = DEFAULT_PROBE_TIMEOUT_MS,
): Promise<Response> {
  if (typeof AbortController === 'undefined') {
    return fetch(url, init)
  }
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    return await fetch(url, { ...init, signal: controller.signal })
  } finally {
    clearTimeout(timer)
  }
}

async function defaultProbeUrl(url: string, timeoutMs: number): Promise<boolean> {
  try {
    const response = await fetchWithTimeout(url, { method: 'GET', cache: 'no-store' }, timeoutMs)
    return response.ok
  } catch {
    return false
  }
}

interface StoredNetworkCache {
  timestamp: number
  endpoints: PlaygroundNetworkEndpoints
}

const networkMemoryCache = new Map<string, Promise<PlaygroundNetworkEndpoints>>()

function readStoredAutoNetwork(): PlaygroundNetworkEndpoints | undefined {
  if (typeof sessionStorage === 'undefined') return undefined
  try {
    const raw = sessionStorage.getItem(NETWORK_CACHE_STORAGE_KEY)
    if (!raw) return undefined
    const parsed = JSON.parse(raw) as StoredNetworkCache
    if (!parsed || typeof parsed.timestamp !== 'number' || !parsed.endpoints) return undefined
    if (Date.now() - parsed.timestamp > NETWORK_CACHE_TTL_MS) {
      sessionStorage.removeItem(NETWORK_CACHE_STORAGE_KEY)
      return undefined
    }
    return parsed.endpoints
  } catch {
    return undefined
  }
}

function writeStoredAutoNetwork(endpoints: PlaygroundNetworkEndpoints): void {
  if (typeof sessionStorage === 'undefined') return
  try {
    const payload: StoredNetworkCache = { timestamp: Date.now(), endpoints }
    sessionStorage.setItem(NETWORK_CACHE_STORAGE_KEY, JSON.stringify(payload))
  } catch {
    // Ignore storage quota or privacy-mode errors.
  }
}

export function clearPlaygroundNetworkCache(): void {
  networkMemoryCache.clear()
  if (typeof sessionStorage !== 'undefined') {
    try {
      sessionStorage.removeItem(NETWORK_CACHE_STORAGE_KEY)
    } catch {
      // Ignore storage access errors.
    }
  }
}

export function detectPlaygroundNetwork(options: DetectNetworkOptions = {}): Promise<PlaygroundNetworkEndpoints> {
  const mode = options.mode ?? 'auto'
  const timeoutMs = options.timeoutMs ?? DEFAULT_PROBE_TIMEOUT_MS
  const overrides = mergeNetworkOverrides(options.custom)
  const useCustomProbe = typeof options.probe === 'function'

  if (mode === 'global') {
    return Promise.resolve(buildPresetEndpoints('global', overrides))
  }
  if (mode === 'cn') {
    if (!options.force && !useCustomProbe) {
      const cachedCn = networkMemoryCache.get('cn')
      if (cachedCn) return cachedCn
    }
    const probe = options.probe ?? defaultProbeUrl
    const task = (async (): Promise<PlaygroundNetworkEndpoints> => {
      let chosenCdn = overrides.cnCdnBases[0]
      for (const candidate of overrides.cnCdnBases) {
        if (await probe(`${candidate}/ms@2.1.3/package.json`, timeoutMs)) {
          chosenCdn = candidate
          break
        }
      }
      const fallbackCdn = overrides.cnCdnBases.find((item) => item !== chosenCdn) ?? overrides.globalCdnBase
      const cnEsm = overrides.cnEsmBase ?? pickCnEsmBase(chosenCdn, overrides.cnCdnBases)
      return {
        region: 'cn',
        registryBase: overrides.cnRegistryBase,
        cdnBase: chosenCdn,
        fallbackCdnBase: fallbackCdn,
        esmBase: cnEsm,
        esmStrategy: overrides.cnEsmBase ? 'esm-sh' : 'cdn-esm',
        fallbackEsmBase: overrides.globalEsmBase,
        fallbackEsmStrategy: 'esm-sh',
        channels: { registry: 'cn', cdn: 'cn', esm: 'cn' },
      }
    })()
    if (!useCustomProbe) networkMemoryCache.set('cn', task)
    return task
  }

  // mode === 'auto': prefer global endpoints when reachable; fall back per channel on timeout/error.
  if (!options.force && !useCustomProbe) {
    const cached = networkMemoryCache.get('auto')
    if (cached) return cached
    const stored = readStoredAutoNetwork()
    if (stored) {
      const resolved = Promise.resolve(stored)
      networkMemoryCache.set('auto', resolved)
      return resolved
    }
  }

  const probe = options.probe ?? defaultProbeUrl
  const pending = (async (): Promise<PlaygroundNetworkEndpoints> => {
    const [registryOk, cdnOk, esmOk] = await Promise.all([
      probe(`${overrides.globalRegistryBase}/ms/latest`, timeoutMs),
      probe(`${overrides.globalCdnBase}/ms@2.1.3/package.json`, timeoutMs),
      probe(`${overrides.globalEsmBase}/ms@2.1.3`, timeoutMs),
    ])

    let cdnBase = overrides.globalCdnBase
    let fallbackCdnBase = overrides.cnCdnBases[0]
    let cdnChannel: PlaygroundNetworkChannel = 'global'
    if (!cdnOk) {
      cdnChannel = 'cn'
      cdnBase = overrides.cnCdnBases[0]
      for (const candidate of overrides.cnCdnBases) {
        if (await probe(`${candidate}/ms@2.1.3/package.json`, timeoutMs)) {
          cdnBase = candidate
          break
        }
      }
      fallbackCdnBase = overrides.cnCdnBases.find((item) => item !== cdnBase) ?? overrides.globalCdnBase
    }

    const registryChannel: PlaygroundNetworkChannel = registryOk ? 'global' : 'cn'
    const esmChannel: PlaygroundNetworkChannel = esmOk ? 'global' : 'cn'
    const registryBase = registryOk ? overrides.globalRegistryBase : overrides.cnRegistryBase
    const cnEsmFallback = overrides.cnEsmBase ?? pickCnEsmBase(cdnBase, overrides.cnCdnBases)
    const esmBase = esmOk ? overrides.globalEsmBase : cnEsmFallback
    const esmStrategy: PlaygroundEsmStrategy = esmOk || overrides.cnEsmBase ? 'esm-sh' : 'cdn-esm'
    const fallbackEsmBase = esmOk ? cnEsmFallback : overrides.globalEsmBase
    const fallbackEsmStrategy: PlaygroundEsmStrategy = esmOk
      ? (overrides.cnEsmBase ? 'esm-sh' : 'cdn-esm')
      : 'esm-sh'

    const region: PlaygroundNetworkChannel = registryOk && cdnOk && esmOk ? 'global' : 'cn'
    const endpoints: PlaygroundNetworkEndpoints = {
      region,
      registryBase,
      cdnBase,
      fallbackCdnBase,
      esmBase,
      esmStrategy,
      fallbackEsmBase,
      fallbackEsmStrategy,
      channels: {
        registry: registryChannel,
        cdn: cdnChannel,
        esm: esmChannel,
      },
    }
    if (!useCustomProbe) writeStoredAutoNetwork(endpoints)
    return endpoints
  })()

  if (!useCustomProbe) networkMemoryCache.set('auto', pending)
  return pending
}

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

export function clearPackageVersionCache(): void {
  versionCache.clear()
}

function buildRegistryCandidateOrder(options: VersionFilterOptions): string[] {
  const overrides = mergeNetworkOverrides()
  if (options.endpoints) {
    const primary = trimTrailingSlash(options.endpoints.registryBase)
    const secondary = primary === overrides.globalRegistryBase ? overrides.cnRegistryBase : overrides.globalRegistryBase
    return options.networkMode === 'global' ? [primary] : Array.from(new Set([primary, secondary]))
  }
  if (options.networkMode === 'global') return [overrides.globalRegistryBase]
  if (options.networkMode === 'cn') return [overrides.cnRegistryBase, overrides.globalRegistryBase]
  // auto: prefer global registry first, fall back to CN mirror (npmmirror) on timeout/error.
  return [overrides.globalRegistryBase, overrides.cnRegistryBase]
}

let localPackageServerPromise: Promise<string | undefined> | undefined

export function isLocalPlaygroundOrigin(hostname?: string): boolean {
  const raw =
    hostname ??
    (typeof window !== 'undefined' && window.location ? window.location.hostname : '')
  const host = raw.trim().toLowerCase()
  if (!host) return false
  return (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '0.0.0.0' ||
    host === '[::1]' ||
    host === '::1' ||
    host.endsWith('.local') ||
    host.endsWith('.localhost')
  )
}

export function probeLocalPackageServer(basePath?: string): Promise<string | undefined> {
  if (typeof window === 'undefined' || !window.location?.origin) {
    return Promise.resolve(undefined)
  }
  if (!isLocalPlaygroundOrigin() && !window.location.port) {
    return Promise.resolve(undefined)
  }
  if (localPackageServerPromise) return localPackageServerPromise
  const resolvedBaseUrl = new URL(basePath || '/', window.location.origin)
  const cleanPrefix = trimTrailingSlash(resolvedBaseUrl.href)
  const candidateBase = `${cleanPrefix}/__ds_local_pkg__`
  localPackageServerPromise = (async () => {
    try {
      const res = await fetchWithTimeout(`${candidateBase}/ping`, { method: 'GET', cache: 'no-store' }, 800)
      if (!res.ok) return undefined
      const data = (await res.json()) as { ok?: boolean }
      return data?.ok ? candidateBase : undefined
    } catch {
      return undefined
    }
  })()
  return localPackageServerPromise
}

export function fetchNpmPackageVersions(pkgName: string, options: VersionFilterOptions = {}): Promise<string[]> {
  const registries = buildRegistryCandidateOrder(options)
  const cacheKey = JSON.stringify([
    pkgName,
    options.minMajor ?? 0,
    options.minMinor ?? 0,
    options.limit ?? 40,
    Boolean(options.includePrerelease),
    registries,
  ])
  const cached = versionCache.get(cacheKey)
  if (cached) return cached
  const fallback = options.fallback ?? []
  const primaryTimeoutMs = options.timeoutMs ?? DEFAULT_PROBE_TIMEOUT_MS
  const request = (async () => {
    let sawNotFound = false
    for (let i = 0; i < registries.length; i += 1) {
      const base = registries[i]
      const timeoutMs = i === 0 ? primaryTimeoutMs : Math.max(primaryTimeoutMs * 2, 5000)
      try {
        const response = await fetchWithTimeout(
          `${base}/${encodeURIComponent(pkgName)}`,
          { headers: { Accept: 'application/vnd.npm.install-v1+json' } },
          timeoutMs,
        )
        if (response.status === 404) {
          sawNotFound = true
          continue
        }
        if (!response.ok) continue
        const data = (await response.json()) as { versions?: Record<string, unknown> }
        const keys = Object.keys(data.versions ?? {})
        const filtered = filterPackageVersions(keys, options)
        if (filtered.length) return filtered
      } catch {
        // Try next registry candidate.
      }
    }
    if (sawNotFound) {
      return []
    }
    versionCache.delete(cacheKey)
    return fallback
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

function classifyStyleSpecifier(
  spec: string,
  uiPackage: string,
  iconsPackage: string,
): 'library-style' | 'external-css' | undefined {
  const isUiOrIcons =
    spec === uiPackage ||
    spec === iconsPackage ||
    spec.startsWith(`${uiPackage}/`) ||
    spec.startsWith(`${iconsPackage}/`)
  if (isUiOrIcons && (/(?:^|\/)style(?:\/(?:index|css)(?:\.m?js)?)?$/.test(spec) || /\.(?:css|less|sass|scss)$/.test(spec))) {
    return 'library-style'
  }
  if (/\.css$/.test(spec)) {
    return 'external-css'
  }
  return undefined
}

function createExternalCssModuleUrl(cssUrl: string): string {
  const js = `const l=document.createElement('link');l.rel='stylesheet';l.href=${JSON.stringify(cssUrl)};document.head.appendChild(l);export default {};`
  return 'data:text/javascript;base64,' + encodeUtf8Base64(js)
}

function formatSubpathEsmUrl(
  esmBase: string,
  strategy: PlaygroundEsmStrategy,
  pkgName: string,
  version: string,
  subpath: string,
  query: string,
): string {
  const cleanSub = subpath.replace(/^\/+/, '')
  if (strategy === 'cdn-esm') {
    return `${esmBase}/${pkgName}@${version}/${cleanSub}/+esm`
  }
  return `${esmBase}/${pkgName}@${version}/${cleanSub}${query}`
}

function createDecimalCdnEsmShimUrl(cdnBase: string): string {
  const js = `import Decimal from ${JSON.stringify(`${cdnBase}/decimal.js@10.6.0/decimal.mjs`)};export { Decimal };export default Decimal;`
  return 'data:text/javascript;base64,' + encodeUtf8Base64(js)
}

const KNOWN_UI_EXTERNAL_DEPS = [
  '@js-temporal/polyfill',
  'b-validate',
  'compute-scroll-into-view',
  'dayjs',
  'decimal.js',
  'lodash-es',
  'resize-observer-polyfill',
  'rrule',
  'scroll-into-view-if-needed',
  'sortablejs',
]

export function buildImportMap(
  config: PlaygroundSandboxConfig,
  versions: { uiVersion: string; frameworkVersion: string },
  sourceCode: string,
  extraImports: Record<string, string> = {},
  endpoints: PlaygroundNetworkEndpoints = DEFAULT_GLOBAL_ENDPOINTS,
): { imports: Record<string, string> } {
  const ui = versions.uiVersion === 'local' ? config.currentVersion : versions.uiVersion
  const fw = versions.frameworkVersion === 'local' ? config.frameworkVersion : versions.frameworkVersion
  const iconsPackage = config.iconsPackage ?? config.packageName.replace(/\/ui-(vue|react)$/, '/icons-$1')
  const iconsVersion = versions.uiVersion === 'local' ? (config.iconsVersion ?? config.currentVersion) : ui
  const useLocalUi = versions.uiVersion === 'local' && Boolean(config.localPackageBaseUrl)
  const localBase = useLocalUi ? trimTrailingSlash(config.localPackageBaseUrl!) : ''
  const imports: Record<string, string> = {}
  const esmBase = trimTrailingSlash(endpoints.esmBase)
  const cdnBase = trimTrailingSlash(endpoints.cdnBase)
  const reactDepsQuery = `?deps=react@${fw},react-dom@${fw}`
  const reactIconDepsQuery = `?deps=react@${fw}`
  const vueExternalQuery = '?external=vue'
  const uiQuery = config.framework === 'react' ? reactDepsQuery : vueExternalQuery
  const iconQuery = config.framework === 'react' ? reactIconDepsQuery : vueExternalQuery

  if (endpoints.esmStrategy === 'cdn-esm') {
    if (config.framework === 'react') {
      imports.react = `${esmBase}/react@${fw}/+esm`
      imports['react/jsx-runtime'] = `${esmBase}/react@${fw}/jsx-runtime/+esm`
      imports['react/jsx-dev-runtime'] = `${esmBase}/react@${fw}/jsx-dev-runtime/+esm`
      imports['react-dom'] = `${esmBase}/react-dom@${fw}/+esm`
      imports['react-dom/client'] = `${esmBase}/react-dom@${fw}/client/+esm`
    } else {
      imports.vue = `${esmBase}/vue@${fw}/+esm`
    }
  } else if (config.framework === 'react') {
    imports.react = `${esmBase}/react@${fw}`
    imports['react/jsx-runtime'] = `${esmBase}/react@${fw}/jsx-runtime`
    imports['react/jsx-dev-runtime'] = `${esmBase}/react@${fw}/jsx-dev-runtime`
    imports['react-dom'] = `${esmBase}/react-dom@${fw}`
    imports['react-dom/client'] = `${esmBase}/react-dom@${fw}/client`
  } else {
    imports.vue = `${esmBase}/vue@${fw}`
  }

  if (useLocalUi) {
    imports[config.packageName] = `${localBase}/ui`
    imports[iconsPackage] = `${localBase}/icons`
    if (config.framework === 'vue') {
      const scope = config.packageName.split('/')[0]
      if (scope.startsWith('@')) {
        imports[`${scope}/shared-vue`] = `${localBase}/shared`
        imports[`${scope}/use-vue`] = `${localBase}/use`
      }
      imports['vue/server-renderer'] =
        endpoints.esmStrategy === 'cdn-esm'
          ? `${esmBase}/@vue/server-renderer@${fw}/+esm`
          : `${esmBase}/@vue/server-renderer@${fw}?external=vue`
    }
    for (const dep of KNOWN_UI_EXTERNAL_DEPS) {
      imports[dep] = endpoints.esmStrategy === 'cdn-esm' ? `${esmBase}/${dep}/+esm` : `${esmBase}/${dep}`
    }
    imports['dayjs/'] = `${esmBase}/dayjs/`
  } else if (endpoints.esmStrategy === 'cdn-esm') {
    imports[config.packageName] = `${esmBase}/${config.packageName}@${ui}/+esm`
    imports[iconsPackage] = `${esmBase}/${iconsPackage}@${iconsVersion}/+esm`
    const decimalShim = createDecimalCdnEsmShimUrl(cdnBase)
    imports['decimal.js'] = decimalShim
    imports[`${esmBase}/decimal.js/+esm`] = decimalShim
    imports[`${esmBase}/decimal.js@10.6.0/+esm`] = decimalShim
  } else {
    imports[config.packageName] = `${esmBase}/${config.packageName}@${ui}${uiQuery}`
    imports[iconsPackage] = `${esmBase}/${iconsPackage}@${iconsVersion}${iconQuery}`
  }

  if (config.framework === 'react') {
    const providerSub = config.packageName.includes('cedar') ? 'config-provider' : 'locale-provider'
    imports[`${config.packageName}/${providerSub}`] = useLocalUi
      ? `${localBase}/ui/${providerSub}`
      : formatSubpathEsmUrl(esmBase, endpoints.esmStrategy, config.packageName, ui, providerSub, uiQuery)
    imports[`${config.packageName}/locale`] = useLocalUi
      ? `${localBase}/ui/locale`
      : formatSubpathEsmUrl(esmBase, endpoints.esmStrategy, config.packageName, ui, 'locale', uiQuery)
  }

  // Per WHATWG Import Maps spec, trailing-slash prefix keys MUST map to URLs ending with '/'.
  imports[`${config.packageName}/`] = useLocalUi ? `${localBase}/ui/` : `${esmBase}/${config.packageName}@${ui}/`
  imports[`${iconsPackage}/`] = useLocalUi ? `${localBase}/icons/` : `${esmBase}/${iconsPackage}@${iconsVersion}/`

  for (const [spec, target] of Object.entries(extraImports)) {
    imports[spec] = target
  }

  for (const spec of extractBareSpecifiers(sourceCode)) {
    if (Object.prototype.hasOwnProperty.call(extraImports, spec)) continue
    const styleKind = classifyStyleSpecifier(spec, config.packageName, iconsPackage)
    if (styleKind === 'library-style') {
      imports[spec] = EMPTY_ESM_DATA_URL
      continue
    }
    if (styleKind === 'external-css') {
      imports[spec] = createExternalCssModuleUrl(`${cdnBase}/${spec}`)
      continue
    }
    if (spec.startsWith(`${config.packageName}/`)) {
      const subpath = spec.slice(config.packageName.length + 1)
      imports[spec] = useLocalUi
        ? `${localBase}/ui/${subpath}`
        : formatSubpathEsmUrl(esmBase, endpoints.esmStrategy, config.packageName, ui, subpath, uiQuery)
      continue
    }
    if (spec.startsWith(`${iconsPackage}/`)) {
      const subpath = spec.slice(iconsPackage.length + 1)
      imports[spec] = useLocalUi
        ? `${localBase}/icons/${subpath}`
        : formatSubpathEsmUrl(esmBase, endpoints.esmStrategy, iconsPackage, iconsVersion, subpath, iconQuery)
      continue
    }
    if (!isMappedByPrefix(imports, spec)) {
      imports[spec] = endpoints.esmStrategy === 'cdn-esm' ? `${esmBase}/${spec}/+esm` : `${esmBase}/${spec}`
    }
  }

  return { imports }
}

export function buildVueCompilerUrls(
  vueVersion: string,
  endpoints: PlaygroundNetworkEndpoints = DEFAULT_GLOBAL_ENDPOINTS,
): string[] {
  const path = `@vue/compiler-sfc@${vueVersion}/dist/compiler-sfc.esm-browser.js`
  const candidates: string[] = []
  if (endpoints.esmStrategy === 'esm-sh') {
    candidates.push(`${trimTrailingSlash(endpoints.esmBase)}/${path}`)
  }
  candidates.push(`${trimTrailingSlash(endpoints.cdnBase)}/${path}`)
  if (endpoints.fallbackCdnBase) {
    candidates.push(`${trimTrailingSlash(endpoints.fallbackCdnBase)}/${path}`)
  }
  if (endpoints.fallbackEsmBase && endpoints.fallbackEsmStrategy === 'esm-sh') {
    candidates.push(`${trimTrailingSlash(endpoints.fallbackEsmBase)}/${path}`)
  }
  return Array.from(new Set(candidates))
}

export function buildTypeScriptModuleUrls(
  tsVersion: string,
  endpoints: PlaygroundNetworkEndpoints = DEFAULT_GLOBAL_ENDPOINTS,
): string[] {
  const formatUrl = (base: string, strategy: PlaygroundEsmStrategy) =>
    strategy === 'cdn-esm' ? `${trimTrailingSlash(base)}/typescript@${tsVersion}/+esm` : `${trimTrailingSlash(base)}/typescript@${tsVersion}`
  const candidates = [formatUrl(endpoints.esmBase, endpoints.esmStrategy)]
  if (endpoints.fallbackEsmBase) {
    candidates.push(formatUrl(endpoints.fallbackEsmBase, endpoints.fallbackEsmStrategy ?? 'cdn-esm'))
  }
  if (endpoints.cdnBase) {
    candidates.push(formatUrl(endpoints.cdnBase, 'cdn-esm'))
  }
  return Array.from(new Set(candidates))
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

export function importModuleWithTimeout<T = unknown>(url: string, timeoutMs = 8000): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    let settled = false
    const timer = setTimeout(() => {
      if (settled) return
      settled = true
      reject(new Error(`Timed out loading module (${timeoutMs}ms): ${url}`))
    }, timeoutMs)
    import(/* @vite-ignore */ url).then(
      (mod) => {
        if (settled) return
        settled = true
        clearTimeout(timer)
        resolve(mod as T)
      },
      (err) => {
        if (settled) return
        settled = true
        clearTimeout(timer)
        reject(err)
      },
    )
  })
}

async function loadTypeScriptCompiler(
  tsVersion: string,
  endpoints: PlaygroundNetworkEndpoints = DEFAULT_GLOBAL_ENDPOINTS,
): Promise<TypeScriptCompilerLike> {
  const existing = tsModuleCache.get(tsVersion)
  if (existing) return existing
  const urls = buildTypeScriptModuleUrls(tsVersion, endpoints)
  const pending = (async () => {
    let lastError: unknown
    for (const url of urls) {
      try {
        const mod = await importModuleWithTimeout<{ default?: TypeScriptCompilerLike } & TypeScriptCompilerLike>(url, 8000)
        const ts = mod.default ?? mod
        if (ts && typeof ts.transpileModule === 'function') {
          return ts
        }
      } catch (cause) {
        lastError = cause
      }
    }
    tsModuleCache.delete(tsVersion)
    throw lastError instanceof Error ? lastError : new Error(`Failed to load TypeScript ${tsVersion}`)
  })()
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
    endpoints?: PlaygroundNetworkEndpoints
  },
): Promise<{ code: string; diagnostics: string[] }> {
  const ts = await loadTypeScriptCompiler(options.tsVersion, options.endpoints)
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

function escapeHtmlAttrValue(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;')
}

function renderStylesheetLink(primaryUrl: string, fallbackUrl?: string): string {
  const safePrimary = escapeHtmlAttrValue(primaryUrl)
  if (!fallbackUrl || fallbackUrl === primaryUrl) {
    return `<link rel="stylesheet" href="${safePrimary}" />`
  }
  const safeFallback = escapeHtmlAttrValue(fallbackUrl)
  return `<link rel="stylesheet" href="${safePrimary}" onerror="if(!this.dataset.fb){this.dataset.fb='1';this.href='${safeFallback}';}" />`
}

function resolveBrandAttr(packageName: string, theme: PlaygroundThemeMode): string {
  if (packageName.includes('cedar')) return `cedar-theme="${theme}"`
  if (packageName.includes('maple')) return `maple-theme="${theme}"`
  return ''
}

function sandboxErrorReporterScript(locale: PlaygroundLocale, esmBase: string): string {
  const timeoutMsg =
    locale === 'en-US'
      ? `CDN sandbox timed out loading modules from ${esmBase}. Try switching CDN source or returning to local mode.`
      : `CDN 沙箱加载超时（当前源：${esmBase}），请尝试切换顶部「源」为国内镜像或切回「当前本地」模式。`
  return `
var __dsPgDone = false;
function reportError(err) {
  __dsPgDone = true;
  clearTimeout(__dsPgTimer);
  var msg = err && err.stack ? String(err.stack) : String(err && err.message ? err.message : err);
  try { window.parent.postMessage({ type: 'ds-playground-error', message: msg }, '*'); } catch {}
}
function reportReady() {
  __dsPgDone = true;
  clearTimeout(__dsPgTimer);
  try { window.parent.postMessage({ type: 'ds-playground-ready' }, '*'); } catch {}
}
var __dsPgTimer = setTimeout(function() {
  if (!__dsPgDone) reportError(${JSON.stringify(timeoutMsg)});
}, 12000);
window.addEventListener('error', function(e) { reportError(e.error || e.message); });
window.addEventListener('unhandledrejection', function(e) { reportError(e.reason); });
`
}

function renderDiagnoseImportErrorScript(
  locale: PlaygroundLocale,
  depSpecs: string[],
  importMap: { imports: Record<string, string> },
): string {
  const en = locale === 'en-US'
  return `
async function diagnoseAndReport(err) {
  var raw = String(err && err.message ? err.message : err);
  if (raw.indexOf('data:text/javascript') !== -1) {
    var specs = ${escapeJsonForScript(depSpecs)};
    var map = ${escapeJsonForScript(importMap.imports)};
    for (var i = 0; i < specs.length; i++) {
      var s = specs[i];
      try {
        await import(s);
      } catch (subErr) {
        var target = map[s] || s;
        var detail = String(subErr && subErr.message ? subErr.message : subErr);
        reportError(${
          en
            ? `'Failed to load dependency "' + s + '" from ' + target + ' (' + detail + '). Check if this package version is published on npm.'`
            : `'依赖模块加载失败: "' + s + '" -> ' + target + '\\n原因: ' + detail + '\\n提示: 请确认该包版本已发布至 npm，或将版本切回「当前本地」。'`
        });
        return;
      }
    }
  }
  reportError(err);
}`
}

export interface SandboxRenderInput {
  config: PlaygroundSandboxConfig
  state: PlaygroundState
  compiledCode: string
  extraCss?: string
  endpoints?: PlaygroundNetworkEndpoints
  knownFrameworkVersions?: readonly string[]
}

export function buildReactSandboxHtml({
  config,
  state,
  compiledCode,
  extraCss = '',
  endpoints = DEFAULT_GLOBAL_ENDPOINTS,
}: SandboxRenderInput): string {
  const ui = state.uiVersion === 'local' ? config.currentVersion : state.uiVersion
  const iconsPackage = config.iconsPackage ?? config.packageName.replace(/\/ui-react$/, '/icons-react')
  const iconsVersion = state.uiVersion === 'local' ? (config.iconsVersion ?? config.currentVersion) : ui
  const useLocalUi = state.uiVersion === 'local' && Boolean(config.localPackageBaseUrl)
  const localBase = useLocalUi ? trimTrailingSlash(config.localPackageBaseUrl!) : ''
  const cdnBase = trimTrailingSlash(endpoints.cdnBase)
  const fallbackCdnBase = endpoints.fallbackCdnBase ? trimTrailingSlash(endpoints.fallbackCdnBase) : undefined
  const uiStylePath = config.stylePath ?? 'es/style.css'
  const iconsStylePath = config.iconsStylePath ?? 'style.css'
  const uiCssUrl = useLocalUi ? `${localBase}/ui/${uiStylePath}` : `${cdnBase}/${config.packageName}@${ui}/${uiStylePath}`
  const uiCssFallbackUrl =
    !useLocalUi && fallbackCdnBase ? `${fallbackCdnBase}/${config.packageName}@${ui}/${uiStylePath}` : undefined
  const iconsCssUrl = useLocalUi
    ? `${localBase}/icons/${iconsStylePath}`
    : `${cdnBase}/${iconsPackage}@${iconsVersion}/${iconsStylePath}`
  const iconsCssFallbackUrl =
    !useLocalUi && fallbackCdnBase ? `${fallbackCdnBase}/${iconsPackage}@${iconsVersion}/${iconsStylePath}` : undefined
  const combinedSource = `${state.code}\n${compiledCode}`
  const userModuleUrl = 'data:text/javascript;base64,' + encodeUtf8Base64(compiledCode)
  const importMap = buildImportMap(
    config,
    state,
    combinedSource,
    { './__playground_app__.js': userModuleUrl },
    endpoints,
  )
  const depSpecs = extractBareSpecifiers(combinedSource)
  const brandAttr = resolveBrandAttr(config.packageName, state.theme)
  const isCedar = config.packageName.includes('cedar')
  const providerSpec = `${config.packageName}/${isCedar ? 'config-provider' : 'locale-provider'}`
  const localeSpec = `${config.packageName}/locale`
  const localeWrap = isCedar
    ? `const provider = ProviderMod.ConfigProvider || UIFallback.ConfigProvider;
const localeData = ${JSON.stringify(state.locale)} === 'en-US' ? (LocaleMod.cedarEnUS || UIFallback.cedarEnUS) : (LocaleMod.cedarZhCN || UIFallback.cedarZhCN);
const node = provider ? ReactRuntime.createElement(provider, { locale: localeData }, ReactRuntime.createElement(Demo)) : ReactRuntime.createElement(Demo);`
    : `const provider = ProviderMod.LocaleProvider || UIFallback.LocaleProvider;
const enMsg = LocaleMod.enUS || UIFallback.enUS;
const zhMsg = LocaleMod.zhCN || UIFallback.zhCN;
const messages = enMsg && zhMsg ? { 'en-US': enMsg, 'zh-CN': zhMsg } : undefined;
const node = provider && messages ? ReactRuntime.createElement(provider, { locale: ${JSON.stringify(state.locale)}, messages }, ReactRuntime.createElement(Demo)) : ReactRuntime.createElement(Demo);`

  return `<!doctype html>
<html lang="${state.locale}" dir="${state.dir}" data-theme="${state.theme}" ${brandAttr}>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
${renderStylesheetLink(uiCssUrl, uiCssFallbackUrl)}
${renderStylesheetLink(iconsCssUrl, iconsCssFallbackUrl)}
<style>
  html, body { margin: 0; padding: 0; color-scheme: ${state.theme}; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
  body { padding: 20px; background: var(--c-sys-color-surface-default, var(--mp-sys-color-surface-page, ${state.theme === 'dark' ? '#17171a' : '#ffffff'})); color: var(--c-sys-color-content-primary, var(--mp-sys-color-content-primary, ${state.theme === 'dark' ? '#f2f3f5' : '#1d2129'})); }
  ${escapeStyleContent(extraCss)}
</style>
<script type="importmap">${escapeJsonForScript(importMap)}</script>
<script>${sandboxErrorReporterScript(state.locale, endpoints.esmBase)}${renderDiagnoseImportErrorScript(state.locale, depSpecs, importMap)}</script>
</head>
<body>
<div id="app"></div>
<script type="module" onerror="reportError('Failed to load sandbox module from ${escapeHtmlAttrValue(endpoints.esmBase)}')">
(async () => {
  try {
    const [ReactMod, ReactDOMClient, ProviderMod, LocaleMod, AppModule] = await Promise.all([
      import('react'),
      import('react-dom/client'),
      import(${JSON.stringify(providerSpec)}).catch(() => ({})),
      import(${JSON.stringify(localeSpec)}).catch(() => ({})),
      import('./__playground_app__.js'),
    ]);
    const ReactRuntime = ReactMod.createElement ? ReactMod : (ReactMod.default || ReactMod);
    const hasSubpathProvider = Boolean(ProviderMod.ConfigProvider || ProviderMod.LocaleProvider);
    const UIFallback = hasSubpathProvider ? {} : await import(${JSON.stringify(config.packageName)}).catch(() => ({}));
    const createRoot = ReactDOMClient.createRoot || (ReactDOMClient.default && ReactDOMClient.default.createRoot);
    const Demo = AppModule.default;
    if (typeof Demo !== 'function' && typeof Demo !== 'object') {
      throw new Error('Missing default React component export.');
    }
    class Boundary extends ReactRuntime.Component {
      constructor(props) { super(props); this.state = { error: null }; }
      static getDerivedStateFromError(error) { return { error }; }
      componentDidCatch(error) { reportError(error); }
      render() { return this.state.error ? ReactRuntime.createElement('pre', { style: { color: '#f53f3f', whiteSpace: 'pre-wrap' } }, String(this.state.error)) : this.props.children; }
    }
    ${localeWrap}
    createRoot(document.getElementById('app')).render(ReactRuntime.createElement(Boundary, null, node));
    reportReady();
  } catch (err) {
    await diagnoseAndReport(err);
  }
})();
</script>
</body>
</html>`
}

export function buildVueSandboxHtml({
  config,
  state,
  compiledCode,
  extraCss = '',
  endpoints = DEFAULT_GLOBAL_ENDPOINTS,
  knownFrameworkVersions = [],
}: SandboxRenderInput): string {
  const ui = state.uiVersion === 'local' ? config.currentVersion : state.uiVersion
  const fw = state.frameworkVersion === 'local' ? config.frameworkVersion : state.frameworkVersion
  const iconsPackage = config.iconsPackage ?? config.packageName.replace(/\/ui-vue$/, '/icons-vue')
  const iconsVersion = state.uiVersion === 'local' ? (config.iconsVersion ?? config.currentVersion) : ui
  const isCedar = config.packageName.includes('cedar')
  const useLocalUi = state.uiVersion === 'local' && Boolean(config.localPackageBaseUrl)
  const localBase = useLocalUi ? trimTrailingSlash(config.localPackageBaseUrl!) : ''
  const cdnBase = trimTrailingSlash(endpoints.cdnBase)
  const esmBase = trimTrailingSlash(endpoints.esmBase)
  const fallbackCdnBase = endpoints.fallbackCdnBase ? trimTrailingSlash(endpoints.fallbackCdnBase) : undefined
  const uiStylePath = config.stylePath ?? (isCedar ? 'es/cedar.css' : 'es/maple.css')
  const iconsStylePath = config.iconsStylePath ?? 'style.css'
  const uiCssUrl = useLocalUi ? `${localBase}/ui/${uiStylePath}` : `${cdnBase}/${config.packageName}@${ui}/${uiStylePath}`
  const uiCssFallbackUrl =
    !useLocalUi && fallbackCdnBase ? `${fallbackCdnBase}/${config.packageName}@${ui}/${uiStylePath}` : undefined
  const iconsCssUrl = useLocalUi
    ? `${localBase}/icons/${iconsStylePath}`
    : `${cdnBase}/${iconsPackage}@${iconsVersion}/${iconsStylePath}`
  const iconsCssFallbackUrl =
    !useLocalUi && fallbackCdnBase ? `${fallbackCdnBase}/${iconsPackage}@${iconsVersion}/${iconsStylePath}` : undefined
  const combinedSource = `${state.code}\n${compiledCode}`
  const userModuleUrl = 'data:text/javascript;base64,' + encodeUtf8Base64(compiledCode)
  const extraImports: Record<string, string> = { './__playground_app__.js': userModuleUrl }
  if (endpoints.esmStrategy === 'cdn-esm') {
    const pinnedVueUrl = `${esmBase}/vue@${fw}/+esm`
    for (const candidate of knownFrameworkVersions) {
      if (candidate && candidate !== fw) {
        extraImports[`${esmBase}/vue@${candidate}/+esm`] = pinnedVueUrl
      }
    }
  }
  const importMap = buildImportMap(
    config,
    state,
    combinedSource,
    extraImports,
    endpoints,
  )
  const depSpecs = extractBareSpecifiers(combinedSource)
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
${renderStylesheetLink(uiCssUrl, uiCssFallbackUrl)}
${renderStylesheetLink(iconsCssUrl, iconsCssFallbackUrl)}
<style>
  html, body { margin: 0; padding: 0; color-scheme: ${state.theme}; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
  body { padding: 20px; background: var(--c-sys-color-surface-default, var(--mp-sys-color-surface-page, ${state.theme === 'dark' ? '#17171a' : '#ffffff'})); color: var(--c-sys-color-content-primary, var(--mp-sys-color-content-primary, ${state.theme === 'dark' ? '#f2f3f5' : '#1d2129'})); }
  ${escapeStyleContent(extraCss)}
</style>
<script type="importmap">${escapeJsonForScript(importMap)}</script>
<script>${sandboxErrorReporterScript(state.locale, endpoints.esmBase)}${renderDiagnoseImportErrorScript(state.locale, depSpecs, importMap)}</script>
</head>
<body>
<div id="app"></div>
<script type="module" onerror="reportError('Failed to load sandbox module from ${escapeHtmlAttrValue(endpoints.esmBase)}')">
(async () => {
  try {
    const [VueMod, UI, Icons, AppModule] = await Promise.all([
      import('vue'),
      import(${JSON.stringify(config.packageName)}),
      import(${JSON.stringify(iconsPackage)}).catch(() => ({})),
      import('./__playground_app__.js'),
    ]);
    const { createApp } = VueMod;
    const Demo = AppModule.default;
    if (!Demo) throw new Error('Missing default Vue component export.');
    ${localeSetup}
    const app = createApp(Demo);
    app.config.errorHandler = (err) => { reportError(err); };
    if (UI.default) app.use(UI.default);
    for (const [name, icon] of Object.entries(Icons)) {
      if (name.startsWith('Icon') && icon && typeof icon.install === 'function') app.use(icon);
    }
    app.mount('#app');
    reportReady();
  } catch (err) {
    await diagnoseAndReport(err);
  }
})();
</script>
</body>
</html>`
}
