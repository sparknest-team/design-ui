<script setup lang="ts">
import Prism from 'prismjs'
import { computed, createApp, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  buildPlaygroundShareUrl,
  buildVueSandboxHtml,
  clearPackageVersionCache,
  decodePlaygroundState,
  DEFAULT_GLOBAL_ENDPOINTS,
  detectPlaygroundNetwork,
  extractBareSpecifiers,
  fetchNpmPackageVersions,
  filterPackageVersions,
  isLocalPlaygroundOrigin,
  PLAYGROUND_HASH_PREFIX,
  probeLocalPackageServer,
  type PlaygroundDirection,
  type PlaygroundLocale,
  type PlaygroundNetworkEndpoints,
  type PlaygroundNetworkMode,
  type PlaygroundSandboxConfig,
  type PlaygroundThemeMode,
} from '../core/sandbox'
import { loadSource } from '../core/source-data'
import { compileVueSfc, type VueSfcCompilerLike } from './compile-vue-sfc'
import PlaygroundSelect, { type PlaygroundSelectOption } from './PlaygroundSelect.vue'
import type { PlaygroundLibrary } from './playground-vue'

const prismReady = ref(0)
if (typeof globalThis !== 'undefined') {
  ;(globalThis as { Prism?: typeof Prism }).Prism = Prism
}

declare const __DEMO_PLAYGROUND__: PlaygroundLibrary | undefined

const props = withDefaults(
  defineProps<{
    library?: PlaygroundLibrary
    defaultMobileViewport?: boolean
    loadLocalModules?: () => Promise<Record<string, unknown>>
    loadLocalCompiler?: () => Promise<VueSfcCompilerLike>
  }>(),
  {
    defaultMobileViewport: false,
  },
)

const resolvedLibrary = computed<PlaygroundLibrary>(
  () =>
    props.library ??
    (typeof __DEMO_PLAYGROUND__ !== 'undefined'
      ? __DEMO_PLAYGROUND__
      : typeof globalThis !== 'undefined' && (globalThis as { __DEMO_PLAYGROUND__?: PlaygroundLibrary }).__DEMO_PLAYGROUND__
        ? (globalThis as { __DEMO_PLAYGROUND__: PlaygroundLibrary }).__DEMO_PLAYGROUND__
        : {
            name: '@cedar-design/ui-vue',
            version: '1.7.5',
            iconsVersion: '1.7.5',
            vueVersion: '3.5.46',
            demoDependencies: {},
          }),
)

const localPackageBaseUrl = ref<string>()

const sandboxConfig = computed<PlaygroundSandboxConfig>(() => {
  const lib = resolvedLibrary.value
  return {
    framework: 'vue',
    packageName: lib.name,
    currentVersion: lib.version.replace(/^[^0-9]*/, '') || lib.version,
    iconsPackage: lib.name.replace(/\/ui-vue$/, '/icons-vue'),
    iconsVersion: lib.iconsVersion.replace(/^[^0-9]*/, '') || lib.iconsVersion,
    frameworkVersion: lib.vueVersion.replace(/^[^0-9]*/, '') || '3.5.46',
    localPackageBaseUrl: localPackageBaseUrl.value,
  }
})

function starterSfc(pkgName: string): string {
  const tag = pkgName.includes('maple') ? 'mp-button' : 'c-button'
  return [
    '<script setup lang="ts">',
    "import { ref } from 'vue'",
    '',
    'const count = ref(0)',
    '</' + 'script>',
    '',
    '<template>',
    `  <${tag} status="primary" @click="count++">Count: {{ count }}</${tag}>`,
    '</template>',
    '',
  ].join('\n')
}

function readHostTheme(): PlaygroundThemeMode {
  if (typeof document === 'undefined') return 'light'
  const root = document.documentElement
  return root.dataset.theme === 'dark' ||
    root.getAttribute('cedar-theme') === 'dark' ||
    root.getAttribute('maple-theme') === 'dark'
    ? 'dark'
    : 'light'
}

const searchParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : new URLSearchParams()
const hashState = typeof window !== 'undefined' ? decodePlaygroundState(window.location.hash) : undefined
const sourceUrl = searchParams.get('source') ?? ''
const demoName = searchParams.get('name') || 'App.vue'
const locale = ref<PlaygroundLocale>(
  hashState?.locale ?? (searchParams.get('lang') === 'en-US' ? 'en-US' : 'zh-CN'),
)
const en = computed(() => locale.value === 'en-US')

const originalSource = ref(starterSfc(resolvedLibrary.value.name))
const draft = ref(hashState?.code ?? starterSfc(resolvedLibrary.value.name))
const initialAllowLocal = isLocalPlaygroundOrigin()
const allowLocal = computed(() => isLocalPlaygroundOrigin() || Boolean(localPackageBaseUrl.value))

function resolveInitialVersion(fromHash: string | undefined, allowLocalMode: boolean, fallbackVersion: string): string {
  if (fromHash && (fromHash !== 'local' || allowLocalMode)) return fromHash
  return allowLocalMode ? 'local' : fallbackVersion
}

const uiVersion = ref(resolveInitialVersion(hashState?.uiVersion, initialAllowLocal, sandboxConfig.value.currentVersion))
const frameworkVersion = ref(
  resolveInitialVersion(hashState?.frameworkVersion, initialAllowLocal, sandboxConfig.value.frameworkVersion),
)
const tsVersion = ref(hashState?.tsVersion ?? 'auto')
const theme = ref<PlaygroundThemeMode>(hashState?.theme ?? readHostTheme())
const dir = ref<PlaygroundDirection>(hashState?.dir ?? (searchParams.get('dir') === 'rtl' ? 'rtl' : 'ltr'))
const mobileViewport = ref(props.defaultMobileViewport || sandboxConfig.value.packageName.includes('maple'))

const uiVersions = ref<string[]>(
  Array.from(new Set([sandboxConfig.value.currentVersion, ...(uiVersion.value !== 'local' ? [uiVersion.value] : [])])),
)
const vueVersions = ref<string[]>(
  Array.from(
    new Set([
      sandboxConfig.value.frameworkVersion,
      ...(frameworkVersion.value !== 'local' ? [frameworkVersion.value] : []),
    ]),
  ),
)
const tsVersions = ref<string[]>([])
const networkMode = ref<PlaygroundNetworkMode>('auto')
const networkEndpoints = ref<PlaygroundNetworkEndpoints>(DEFAULT_GLOBAL_ENDPOINTS)
const networkReady = ref(false)
const shareHint = ref('')
const compiling = ref(false)
const error = ref('')
const sandboxHtml = ref('')
const runSeq = ref(0)
const previewHost = ref<HTMLElement>()
const highlightEl = ref<HTMLPreElement>()
const gutterEl = ref<HTMLDivElement>()
const autoRun = ref(true)

const hasUntrustedSharedCode = ref(Boolean(hashState?.code))

function canResolveAllBareImportsLocally(sourceText: string): boolean {
  const allowed = new Set<string>(['vue', sandboxConfig.value.packageName])
  if (sandboxConfig.value.iconsPackage) {
    allowed.add(sandboxConfig.value.iconsPackage)
  }
  for (const spec of extractBareSpecifiers(sourceText)) {
    if (!allowed.has(spec)) return false
  }
  return true
}

const isCdnMode = computed(() => {
  if (uiVersion.value === 'local' && frameworkVersion.value === 'local') {
    return false
  }
  if (
    !allowLocal.value &&
    Boolean(props.loadLocalModules) &&
    !hasUntrustedSharedCode.value &&
    uiVersion.value === sandboxConfig.value.currentVersion &&
    frameworkVersion.value === sandboxConfig.value.frameworkVersion &&
    canResolveAllBareImportsLocally(draft.value)
  ) {
    return false
  }
  return true
})
const trustedLocalShared = ref(!(hashState?.code && uiVersion.value === 'local' && frameworkVersion.value === 'local'))

let localMountedApp: ReturnType<typeof createApp> | undefined
let localStyleEl: HTMLStyleElement | undefined
let activeCompileId = 0
let autoRunTimer: ReturnType<typeof setTimeout> | undefined

const highlightedHtml = computed(() => {
  void prismReady.value
  const source = draft.value.endsWith('\n') ? draft.value + ' ' : draft.value
  const grammar = Prism.languages.markup
  return grammar ? Prism.highlight(source, grammar, 'markup') : source
})

const lineCount = computed(() => Math.max(1, draft.value.split('\n').length))

function handleEditorScroll(event: Event) {
  const el = event.currentTarget as HTMLTextAreaElement
  if (highlightEl.value) {
    highlightEl.value.scrollTop = el.scrollTop
    highlightEl.value.scrollLeft = el.scrollLeft
  }
  if (gutterEl.value) {
    gutterEl.value.scrollTop = el.scrollTop
  }
}

function handleDraftInput() {
  if (!autoRun.value || (!isCdnMode.value && !trustedLocalShared.value)) return
  if (autoRunTimer) clearTimeout(autoRunTimer)
  autoRunTimer = setTimeout(() => {
    void compileAndRun(draft.value)
  }, 420)
}

function unmountLocalPreview() {
  localMountedApp?.unmount()
  localMountedApp = undefined
  localStyleEl?.remove()
  localStyleEl = undefined
}

function applyHostTheme() {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  root.dataset.theme = theme.value
  root.style.setProperty('color-scheme', theme.value)
  if (sandboxConfig.value.packageName.includes('cedar')) {
    root.setAttribute('cedar-theme', theme.value)
  } else if (sandboxConfig.value.packageName.includes('maple')) {
    root.setAttribute('maple-theme', theme.value)
  }
}

watch(theme, applyHostTheme, { immediate: true })

async function compileAndRun(sourceText = draft.value) {
  if (!sourceText || (!isCdnMode.value && !trustedLocalShared.value)) return
  const compileId = ++activeCompileId
  compiling.value = true
  error.value = ''

  try {
    const needsNetwork = isCdnMode.value || tsVersion.value !== 'auto'
    if (isCdnMode.value && uiVersion.value === 'local' && !localPackageBaseUrl.value) {
      localPackageBaseUrl.value = await probeLocalPackageServer()
    }
    const endpoints = needsNetwork
      ? networkReady.value
        ? networkEndpoints.value
        : await detectPlaygroundNetwork({
            mode: networkMode.value,
            custom: sandboxConfig.value.network,
          })
      : networkEndpoints.value
    if (compileId !== activeCompileId) return
    if (needsNetwork) {
      networkEndpoints.value = endpoints
      networkReady.value = true
    }

    const result = await compileVueSfc({
      source: sourceText,
      filename: demoName,
      vueVersion: frameworkVersion.value,
      fallbackVueVersion: sandboxConfig.value.frameworkVersion,
      tsVersion: tsVersion.value,
      moduleFormat: isCdnMode.value ? 'esm' : 'cjs',
      endpoints,
      loadLocalCompiler: props.loadLocalCompiler,
    })
    if (compileId !== activeCompileId) return

    if (isCdnMode.value) {
      unmountLocalPreview()
      sandboxHtml.value = buildVueSandboxHtml({
        config: sandboxConfig.value,
        state: {
          code: sourceText,
          uiVersion: uiVersion.value,
          frameworkVersion: frameworkVersion.value,
          tsVersion: tsVersion.value,
          theme: theme.value,
          dir: dir.value,
          locale: locale.value,
        },
        compiledCode: result.code,
        extraCss: result.css,
        endpoints,
        knownFrameworkVersions: vueVersions.value,
      })
      runSeq.value += 1
      if (result.diagnostics.length) error.value = result.diagnostics.join('\n')
      return
    }

    // Local fast-path: mount compiled SFC using live workspace modules
    sandboxHtml.value = ''
    const modules = (await props.loadLocalModules?.()) ?? {}
    if (compileId !== activeCompileId) return
    const exports: { default?: Record<string, unknown> } = {}
    const requireModule = (name: string) => {
      if (!Object.prototype.hasOwnProperty.call(modules, name)) {
        throw new Error(
          (en.value
            ? 'Unavailable local import (switch UI or Vue version to CDN mode to load external npm packages): '
            : '本地模式不支持该模块（如需引入外部包，请切换 UI 或 Vue 版本使用 CDN 沙箱）：') + name,
        )
      }
      const mod = modules[name] as Record<string, unknown>
      return { ...mod, __esModule: true }
    }
    const runner = new Function('require', 'exports', result.code)
    runner(requireModule, exports)
    if (!exports.default) throw new Error(en.value ? 'Missing default Vue component export.' : '缺少默认导出的 Vue 组件。')

    unmountLocalPreview()
    if (result.css) {
      localStyleEl = document.createElement('style')
      localStyleEl.textContent = result.css
      document.head.appendChild(localStyleEl)
    }

    if (previewHost.value) {
      const app = createApp(exports.default)
      app.config.errorHandler = (err) => {
        error.value = err instanceof Error ? (err.stack ?? err.message) : String(err)
      }
      const uiMod = modules[sandboxConfig.value.packageName] as
        | {
            default?: { install?: unknown }
            addI18nMessages?: (messages: Record<string, unknown>) => void
            cedarEnUS?: unknown
            useLocale?: (lang: string) => void
            Locale?: { add?: (lang: string, msg: unknown) => void; use?: (lang: string) => void; enUS?: unknown }
          }
        | undefined
      if (uiMod?.addI18nMessages && uiMod.cedarEnUS) {
        uiMod.addI18nMessages({ 'en-US': uiMod.cedarEnUS })
      }
      if (uiMod?.useLocale) {
        uiMod.useLocale(locale.value)
      }
      if (uiMod?.Locale?.add && uiMod.Locale.enUS) {
        uiMod.Locale.add('en-US', uiMod.Locale.enUS)
      }
      if (uiMod?.Locale?.use) {
        uiMod.Locale.use(locale.value)
      }
      if (uiMod?.default) app.use(uiMod.default as never)
      const iconsPkg = sandboxConfig.value.iconsPackage
      const iconsMod = iconsPkg ? (modules[iconsPkg] as Record<string, { install?: unknown }> | undefined) : undefined
      if (iconsMod) {
        for (const [key, icon] of Object.entries(iconsMod)) {
          if (key.startsWith('Icon') && icon && typeof icon.install === 'function') {
            app.use(icon as never)
          }
        }
      }
      app.mount(previewHost.value)
      localMountedApp = app
    }
    if (result.diagnostics.length) error.value = result.diagnostics.join('\n')
    compiling.value = false
  } catch (cause) {
    if (compileId !== activeCompileId) return
    unmountLocalPreview()
    sandboxHtml.value = ''
    error.value = cause instanceof Error ? (cause.stack ?? cause.message) : String(cause)
    compiling.value = false
  }
}

function triggerRun() {
  if (autoRunTimer) clearTimeout(autoRunTimer)
  trustedLocalShared.value = true
  void compileAndRun(draft.value)
}

async function loadVersionLists(endpoints: PlaygroundNetworkEndpoints, mode: PlaygroundNetworkMode) {
  const [uiList, vueList, tsList] = await Promise.all([
    fetchNpmPackageVersions(sandboxConfig.value.packageName, {
      limit: 30,
      includePrerelease: true,
      fallback: [sandboxConfig.value.currentVersion],
      networkMode: mode,
      endpoints,
    }),
    fetchNpmPackageVersions('vue', {
      minMajor: 3,
      minMinor: 3,
      limit: 35,
      fallback: [sandboxConfig.value.frameworkVersion, '3.5.13', '3.4.38', '3.3.13'],
      networkMode: mode,
      endpoints,
    }),
    fetchNpmPackageVersions('typescript', {
      minMajor: 5,
      limit: 30,
      fallback: ['5.8.3', '5.7.3', '5.6.3', '5.5.4', '5.4.5'],
      networkMode: mode,
      endpoints,
    }),
  ])
  uiVersions.value = filterPackageVersions(
    [sandboxConfig.value.currentVersion, ...(uiVersion.value !== 'local' ? [uiVersion.value] : []), ...uiList],
    { limit: 30, includePrerelease: true },
  )
  vueVersions.value = filterPackageVersions(
    [
      sandboxConfig.value.frameworkVersion,
      ...(frameworkVersion.value !== 'local' ? [frameworkVersion.value] : []),
      ...vueList,
    ],
    { minMajor: 3, minMinor: 3, limit: 35 },
  )
  tsVersions.value = tsList
}

let networkSeq = 0
async function refreshNetwork(mode: PlaygroundNetworkMode, force = false) {
  const seq = ++networkSeq
  networkReady.value = false
  const endpoints = await detectPlaygroundNetwork({
    mode,
    force,
    custom: sandboxConfig.value.network,
  })
  if (seq !== networkSeq) return
  networkEndpoints.value = endpoints
  networkReady.value = true
  if (force) clearPackageVersionCache()
  const versionsTask = loadVersionLists(endpoints, mode)
  if (endpoints.esmStrategy === 'cdn-esm') {
    await versionsTask
    if (seq !== networkSeq) return
  }
  if ((isCdnMode.value || tsVersion.value !== 'auto') && (isCdnMode.value || trustedLocalShared.value)) {
    void compileAndRun(draft.value)
  }
}

watch(networkMode, (nextMode) => {
  void refreshNetwork(nextMode, true)
})

watch([uiVersion, frameworkVersion, tsVersion, theme, dir], () => {
  if (isCdnMode.value || trustedLocalShared.value) {
    void compileAndRun(draft.value)
  }
})

function onSandboxMessage(event: MessageEvent) {
  const data = event.data as { type?: string; message?: string } | null
  if (!data || typeof data !== 'object') return
  if (data.type === 'ds-playground-error' && typeof data.message === 'string') {
    error.value = data.message
    compiling.value = false
  } else if (data.type === 'ds-playground-ready') {
    compiling.value = false
  }
}

onMounted(async () => {
  window.addEventListener('message', onSandboxMessage)
  void import('prismjs/components/prism-typescript.js')
    .then(() => {
      if (Prism.languages.markup?.tag?.addInlined) {
        Prism.languages.markup.tag.addInlined('script', 'typescript')
      }
      prismReady.value += 1
    })
    .catch(() => {})
  void probeLocalPackageServer().then((url) => {
    if (url) localPackageBaseUrl.value = url
  })
  void refreshNetwork(networkMode.value, false)

  if (sourceUrl) {
    try {
      const loaded = await loadSource(sourceUrl)
      originalSource.value = loaded.rawCode
      if (!hashState?.code) {
        draft.value = loaded.rawCode
      }
    } catch (cause) {
      error.value = String(cause)
    }
  }
  if (isCdnMode.value || trustedLocalShared.value) {
    void compileAndRun(draft.value)
  }
})

onBeforeUnmount(() => {
  if (autoRunTimer) clearTimeout(autoRunTimer)
  window.removeEventListener('message', onSandboxMessage)
  unmountLocalPreview()
})

function handleKeyDown(event: KeyboardEvent) {
  if ((event.metaKey || event.ctrlKey) && (event.key === 'Enter' || event.key.toLowerCase() === 's')) {
    event.preventDefault()
    triggerRun()
    return
  }
  if (event.key === 'Tab') {
    event.preventDefault()
    const el = event.currentTarget as HTMLTextAreaElement
    const start = el.selectionStart
    const end = el.selectionEnd
    draft.value = draft.value.slice(0, start) + '  ' + draft.value.slice(end)
    requestAnimationFrame(() => {
      el.selectionStart = el.selectionEnd = start + 2
    })
  }
}

async function handleShare() {
  const shareUrl = buildPlaygroundShareUrl(window.location.href, {
    code: draft.value,
    uiVersion: uiVersion.value,
    frameworkVersion: frameworkVersion.value,
    tsVersion: tsVersion.value,
    theme: theme.value,
    dir: dir.value,
    locale: locale.value,
  })
  window.history.replaceState({}, '', shareUrl)
  try {
    await navigator.clipboard.writeText(shareUrl)
    shareHint.value = en.value ? 'Repro URL copied' : '已复制复现链接'
  } catch {
    shareHint.value = en.value ? 'URL updated in address bar' : '复现链接已更新至地址栏'
  }
  setTimeout(() => {
    shareHint.value = ''
  }, 2200)
}

function handleReset() {
  draft.value = originalSource.value
  hasUntrustedSharedCode.value = false
  uiVersion.value = allowLocal.value ? 'local' : sandboxConfig.value.currentVersion
  frameworkVersion.value = allowLocal.value ? 'local' : sandboxConfig.value.frameworkVersion
  tsVersion.value = 'auto'
  error.value = ''
  const url = new URL(window.location.href)
  if (url.hash.slice(1).startsWith(PLAYGROUND_HASH_PREFIX)) {
    url.hash = ''
    window.history.replaceState({}, '', url.href)
  }
  triggerRun()
}

const brandTitle = computed(() =>
  sandboxConfig.value.packageName.includes('maple') ? 'Maple Vue Playground' : 'Cedar Vue Playground',
)

const networkSummary = computed(() => {
  if (!networkReady.value) return en.value ? 'probing…' : '探测中…'
  return networkEndpoints.value.region === 'global'
    ? en.value
      ? 'global'
      : '外网'
    : en.value
      ? 'cn mirror'
      : '国内镜像'
})

const envBadge = computed(
  () =>
    `${sandboxConfig.value.packageName}@${uiVersion.value === 'local' ? 'local' : uiVersion.value} · vue@${frameworkVersion.value === 'local' ? 'local' : frameworkVersion.value} · ts@${tsVersion.value} · ${networkEndpoints.value.region}`,
)

const uiSelectOptions = computed<PlaygroundSelectOption[]>(() => {
  const items: PlaygroundSelectOption[] = []
  if (allowLocal.value) {
    items.push({
      value: 'local',
      label: en.value ? `local · ${sandboxConfig.value.currentVersion}` : `本地 · ${sandboxConfig.value.currentVersion}`,
    })
  }
  for (const v of uiVersions.value) {
    items.push({ value: v, label: `v${v}` })
  }
  return items
})

const vueSelectOptions = computed<PlaygroundSelectOption[]>(() => {
  const items: PlaygroundSelectOption[] = []
  if (allowLocal.value) {
    items.push({
      value: 'local',
      label: en.value
        ? `local · ${sandboxConfig.value.frameworkVersion}`
        : `本地 · ${sandboxConfig.value.frameworkVersion}`,
    })
  }
  for (const v of vueVersions.value) {
    items.push({ value: v, label: `v${v}` })
  }
  return items
})

const tsSelectOptions = computed<PlaygroundSelectOption[]>(() => [
  { value: 'auto', label: en.value ? 'fast (sucrase)' : '极速 (sucrase)' },
  ...tsVersions.value.map((v) => ({ value: v, label: `v${v}` })),
])

const networkSelectOptions = computed<PlaygroundSelectOption[]>(() => [
  { value: 'auto', label: en.value ? `Auto (${networkSummary.value})` : `自动 (${networkSummary.value})` },
  { value: 'global', label: en.value ? 'Global (esm.sh)' : '外网 (esm.sh)' },
  { value: 'cn', label: en.value ? 'CN Mirror' : '国内镜像' },
])
</script>

<template>
  <div class="ds-pg" :lang="locale">
    <header class="ds-pg-header">
      <div class="ds-pg-group">
        <span class="ds-pg-brand">
          <span class="ds-pg-brand-dot" aria-hidden="true" />
          <span>{{ brandTitle }}</span>
        </span>
        <PlaygroundSelect
          v-model="uiVersion"
          label="UI"
          :aria-label="en ? 'UI library version' : '组件库版本'"
          :options="uiSelectOptions"
        />
        <PlaygroundSelect
          v-model="frameworkVersion"
          label="Vue"
          :aria-label="en ? 'Vue version' : 'Vue 版本'"
          :options="vueSelectOptions"
        />
        <PlaygroundSelect
          v-model="tsVersion"
          label="TS"
          :aria-label="en ? 'TypeScript version' : 'TypeScript 版本'"
          :options="tsSelectOptions"
        />
        <PlaygroundSelect
          v-model="networkMode"
          :label="en ? 'CDN' : '源'"
          :aria-label="en ? 'CDN source' : 'CDN 镜像源'"
          :title="`${networkEndpoints.registryBase} | ${networkEndpoints.cdnBase} | ${networkEndpoints.esmBase}`"
          :options="networkSelectOptions"
        />
      </div>
      <div class="ds-pg-group">
        <button
          type="button"
          class="ds-pg-btn"
          :class="{ 'ds-pg-btn--active': autoRun }"
          @click="autoRun = !autoRun"
        >
          {{ en ? (autoRun ? 'Auto' : 'Manual') : autoRun ? '自动运行' : '手动运行' }}
        </button>
        <button
          type="button"
          class="ds-pg-btn"
          @click="theme = theme === 'dark' ? 'light' : 'dark'"
        >
          {{ theme === 'dark' ? (en ? 'Light' : '亮色') : (en ? 'Dark' : '暗色') }}
        </button>
        <button
          type="button"
          class="ds-pg-btn"
          @click="dir = dir === 'rtl' ? 'ltr' : 'rtl'"
        >
          {{ dir.toUpperCase() }}
        </button>
        <button
          type="button"
          class="ds-pg-btn"
          :class="{ 'ds-pg-btn--active': mobileViewport }"
          @click="mobileViewport = !mobileViewport"
        >
          {{ mobileViewport ? (en ? 'Mobile 375px' : '手机 375px') : (en ? 'Desktop' : '桌面视口') }}
        </button>
        <button type="button" class="ds-pg-btn" @click="handleReset">
          {{ en ? 'Reset' : '重置' }}
        </button>
        <button type="button" class="ds-pg-btn" @click="handleShare">
          {{ en ? 'Share URL' : '复制复现链接' }}
        </button>
        <button type="button" class="ds-pg-btn ds-pg-btn--primary" @click="triggerRun">
          {{ en ? 'Run' : '运行' }}
        </button>
      </div>
    </header>
    <div v-if="shareHint" class="ds-pg-toast" role="status">
      <span class="ds-pg-toast-icon" aria-hidden="true">✓</span>
      <span>{{ shareHint }}</span>
    </div>

    <div v-if="!isCdnMode && !trustedLocalShared" class="ds-pg-banner">
      <span>
        {{
          en
            ? 'This shared code targets local host mode. Review the code before running, or switch UI/Vue version to run inside an isolated CDN sandbox.'
            : '该分享链接处于本地运行模式，请确认代码安全后再运行，或切换 UI / Vue 版本在隔离沙箱中运行。'
        }}
      </span>
      <button type="button" class="ds-pg-btn ds-pg-btn--primary" @click="triggerRun">
        {{ en ? 'Run code' : '确认运行' }}
      </button>
    </div>

    <div class="ds-pg-body">
      <section class="ds-pg-pane ds-pg-pane--editor">
        <div class="ds-pg-pane-bar">
          <span class="ds-pg-tab">{{ demoName }}</span>
          <span>{{ compiling ? (en ? 'Compiling…' : '编译中…') : (en ? 'Ctrl/Cmd + Enter' : 'Ctrl/Cmd + Enter 立即运行') }}</span>
        </div>
        <div class="ds-pg-code-wrap" dir="ltr">
          <div ref="gutterEl" class="ds-pg-gutter" aria-hidden="true">
            <span v-for="n in lineCount" :key="n" class="ds-pg-gutter-line">{{ n }}</span>
          </div>
          <div class="ds-pg-editor-surface">
            <pre ref="highlightEl" class="ds-pg-highlight" aria-hidden="true"><code v-html="highlightedHtml" /></pre>
            <textarea
              v-model="draft"
              class="ds-pg-textarea"
              :aria-label="demoName"
              dir="ltr"
              spellcheck="false"
              autocapitalize="off"
              autocomplete="off"
              autocorrect="off"
              @scroll="handleEditorScroll"
              @input="handleDraftInput"
              @keydown="handleKeyDown"
            />
          </div>
        </div>
        <pre v-if="error" class="ds-pg-error" role="alert">{{ error }}</pre>
      </section>

      <section class="ds-pg-pane">
        <div class="ds-pg-pane-bar">
          <span class="ds-pg-tab">{{ en ? 'Preview' : '实时预览' }}</span>
          <span class="ds-pg-env-pill" :title="envBadge">{{ envBadge }}</span>
        </div>
        <div class="ds-pg-preview-stage" :class="{ 'ds-pg-preview-stage--mobile': mobileViewport }">
          <iframe
            v-if="isCdnMode && sandboxHtml"
            :key="`${runSeq}-${uiVersion}-${frameworkVersion}-${tsVersion}-${theme}-${dir}-${networkEndpoints.region}-${networkEndpoints.cdnBase}`"
            class="ds-pg-frame"
            :title="en ? 'Playground preview' : '在线预览沙箱'"
            sandbox="allow-scripts allow-modals allow-forms allow-popups"
            :srcdoc="sandboxHtml"
          />
          <div v-show="!isCdnMode" ref="previewHost" class="ds-pg-preview-host" :dir="dir" />
        </div>
      </section>
    </div>
  </div>
</template>
