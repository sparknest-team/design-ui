<script setup lang="ts">
import { computed, nextTick, reactive, ref, useSlots } from 'vue'
import { useDocsContext } from './docs-context'
import { encodePlaygroundState, PLAYGROUND_HASH_PREFIX } from '../core/sandbox'
import { loadSource } from '../core/source-data'
import type { PlaygroundLibrary } from './playground-vue'
import DemoSourceItem from './DemoSourceItem.vue'
import type { DocPreviewSource } from './types'

declare const __DEMO_PLAYGROUND__: PlaygroundLibrary | undefined

const props = withDefaults(
  defineProps<{
    id?: string
    iframe?: boolean | string | number
    iframeSrc?: string
    defaultShowCode?: boolean
    hideActions?: string | string[]
    filePath?: string
    hideAllActions?: boolean
    sources?: DocPreviewSource[]
    library?: PlaygroundLibrary
  }>(),
  {
    iframe: false,
    iframeSrc: '',
    defaultShowCode: false,
    hideActions: '',
    filePath: '',
    hideAllActions: false,
    sources: () => [],
  },
)

const slots = useSlots()
const { lang } = useDocsContext()
const english = computed(() => lang.value === 'en-US')
const label = (zh: string, en: string) => (english.value ? en : zh)
const playgroundLibrary = computed(
  () =>
    props.library ??
    (typeof __DEMO_PLAYGROUND__ !== 'undefined'
      ? __DEMO_PLAYGROUND__
      : typeof globalThis !== 'undefined'
        ? (globalThis as { __DEMO_PLAYGROUND__?: PlaygroundLibrary }).__DEMO_PLAYGROUND__
        : undefined),
)

const normalizedSources = computed<DocPreviewSource[]>(() => {
  if (props.sources?.length) return props.sources
  return (slots.default?.() ?? [])
    .map((vnode) => vnode.props as DocPreviewSource | null)
    .filter((item): item is DocPreviewSource => Boolean(item && item.name))
})

const hiddenActions = computed<string[]>(() => {
  if (Array.isArray(props.hideActions)) return props.hideActions
  if (!props.hideActions) return []
  try {
    const parsed = JSON.parse(props.hideActions)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
})

const localizedIframeSrc = computed(() => {
  if (!props.iframeSrc.includes('-iframe.html')) return props.iframeSrc
  return `${props.iframeSrc}${props.iframeSrc.includes('?') ? '&' : '?'}language=${lang.value}`
})

const state = reactive({
  active: 0,
  isCopy: false,
  isExpand: props.defaultShowCode,
})

const root = ref<HTMLElement>()
const actionsRef = ref<HTMLElement>()
const editError = ref(false)
const copyError = ref(false)
const manualSource = ref('')

function findScrollableAncestor(el: HTMLElement | undefined): HTMLElement | null {
  let node = el?.parentElement ?? null
  while (node && node !== document.body && node !== document.documentElement) {
    const { overflowY } = window.getComputedStyle(node)
    if ((overflowY === 'auto' || overflowY === 'scroll') && node.scrollHeight > node.clientHeight) {
      return node
    }
    node = node.parentElement
  }
  return null
}

function instantScrollBy(scroller: HTMLElement | null, delta: number) {
  if (scroller) {
    try {
      scroller.scrollBy({ top: delta, behavior: 'instant' })
    } catch {
      scroller.scrollTop += delta
    }
    return
  }
  try {
    window.scrollBy({ top: delta, behavior: 'instant' })
  } catch {
    window.scrollBy(0, delta)
  }
}

async function toggleExpand() {
  if (!state.isExpand) {
    state.isExpand = true
    return
  }
  const panelTopBefore = root.value?.getBoundingClientRect().top
  const actionsTopBefore = actionsRef.value?.getBoundingClientRect().top
  const shouldRestoreScroll =
    typeof window !== 'undefined' &&
    panelTopBefore !== undefined &&
    actionsTopBefore !== undefined &&
    panelTopBefore < actionsTopBefore - 1

  state.isExpand = false

  if (!shouldRestoreScroll) return
  await nextTick()
  const currentActionsTop = (actionsRef.value ?? root.value)?.getBoundingClientRect().top
  if (currentActionsTop === undefined) return
  const delta = currentActionsTop - actionsTopBefore
  if (Math.abs(delta) <= 0.5) return
  instantScrollBy(findScrollableAncestor(root.value), delta)
}

function buildLocalPlaygroundHref(): string | undefined {
  if (typeof window === 'undefined') return undefined
  const current = normalizedSources.value[state.active] ?? normalizedSources.value[0]
  if (!current) return undefined
  const url = new URL(window.location.href)
  url.searchParams.set('mode', 'edit')
  url.searchParams.set('lang', lang.value)
  url.searchParams.set('dir', document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr')
  if (current.name) url.searchParams.set('name', current.name)
  if (current.sourceUrl) {
    url.searchParams.set('source', current.sourceUrl)
    url.hash = ''
  } else if (current.rawCode) {
    url.searchParams.delete('source')
    url.hash =
      PLAYGROUND_HASH_PREFIX +
      encodePlaygroundState({
        code: current.rawCode,
        uiVersion: 'local',
        frameworkVersion: 'local',
        tsVersion: 'auto',
        locale: lang.value === 'en-US' ? 'en-US' : 'zh-CN',
        dir: document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr',
      })
  }
  return url.href
}

function editDemo() {
  editError.value = false
  try {
    const href = buildLocalPlaygroundHref()
    if (!href) throw new Error('Missing demo')
    const tab = window.open(href, '_blank', 'noopener')
    if (!tab) throw new Error('Popup blocked')
  } catch {
    editError.value = true
  }
}

async function handleCopy() {
  copyError.value = false
  manualSource.value = ''
  try {
    const current = normalizedSources.value[state.active]
    if (!current) return
    const text = current.rawCode
      ? current.rawCode
      : current.sourceUrl
        ? (await loadSource(current.sourceUrl)).rawCode
        : ''
    if (!text) throw new Error('Missing source')
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
    } else {
      manualSource.value = text
      return
    }
    state.isCopy = true
    setTimeout(() => {
      state.isCopy = false
    }, 1000)
  } catch {
    copyError.value = true
  }
}

function refreshIframe() {
  const iframe = root.value?.closest('.vmi-previewer')?.querySelector('iframe')
  if (iframe) iframe.src = iframe.getAttribute('src') ?? ''
}

function openEditor() {
  if (props.filePath) void fetch(`http://localhost:9080/?file=${encodeURIComponent(props.filePath)}`)
}
</script>

<template>
  <div ref="root">
    <div
      v-if="!hideAllActions"
      ref="actionsRef"
      class="vmi-previewer-actions"
      :class="{ 'vmi-previewer-actions--sticky': state.isExpand }"
    >
      <div class="vmi-previewer-actions-left">
        <button
          v-if="playgroundLibrary"
          type="button"
          class="vmi-previewer-actions-button vmi-previewer-edit-online"
          :title="label('在 Playground 中编辑', 'Edit in Playground')"
          @click="editDemo"
        >
          {{ label('在线编辑', 'Edit online') }}
        </button>
        <a
          v-if="localizedIframeSrc && !hiddenActions.includes('EXTERNAL')"
          :title="label('在新标签页打开示例', 'Open demo in new tab')"
          class="vmi-previewer-actions-button no-external-link-icon"
          :href="localizedIframeSrc"
          target="_blank"
          rel="noopener"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M14 4h6v6 M20 4l-9 9 M10 5H5v14h14v-5" />
          </svg>
        </a>
        <button
          v-if="iframe"
          type="button"
          :title="label('重新加载示例', 'Reload demo iframe page')"
          class="vmi-previewer-actions-button"
          @click="refreshIframe"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M21 12a9 9 0 1 1-2.64-6.36 M21 3v6h-6" />
          </svg>
        </button>
        <button
          v-if="filePath"
          type="button"
          :title="label('在编辑器中打开示例', 'Open demo file in editor')"
          class="vmi-previewer-actions-button"
          @click="openEditor"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m14 5 5 5 M4 20l5-1L21 7l-5-5L4 14z" />
          </svg>
        </button>
      </div>
      <div class="vmi-previewer-actions-right">
        <button
          type="button"
          class="vmi-previewer-actions-button"
          :aria-label="label('复制源码', 'Copy source code')"
          :title="label('复制源码', 'Copy source code')"
          @click="handleCopy"
        >
          <svg v-if="!state.isCopy" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M8 8h11v12H8z M15 8V4H4v12h4" />
          </svg>
          <svg v-else viewBox="0 0 24 24" aria-hidden="true">
            <path d="m4 12 5 5L20 6" />
          </svg>
        </button>
        <button
          type="button"
          class="vmi-previewer-actions-button"
          :aria-expanded="state.isExpand"
          :aria-label="label('展开或收起源码', 'Toggle source code panel')"
          :title="label('展开或收起源码', 'Toggle source code panel')"
          @click="toggleExpand"
        >
          <svg v-if="!state.isExpand" viewBox="0 0 24 24" aria-hidden="true">
            <path d="m7 8 5-5 5 5 M7 16l5 5 5-5" />
          </svg>
          <svg v-else viewBox="0 0 24 24" aria-hidden="true">
            <path d="m7 3 5 5 5-5 M7 21l5-5 5 5" />
          </svg>
        </button>
      </div>
    </div>
    <p v-if="editError" class="dsr-copy-help" role="alert">
      {{ label('无法打开在线编辑器，请允许新标签页后重试', 'Could not open the playground. Allow popups and retry.') }}
    </p>
    <p v-if="copyError" class="dsr-copy-help" role="alert">
      {{ label('源码加载或复制失败，请重试', 'Could not load or copy source. Please retry.') }}
    </p>
    <div v-if="manualSource" class="dsr-source-body">
      <textarea readonly :value="manualSource" />
    </div>
    <div v-if="state.isExpand" class="vmi-previewer-sources">
      <div v-if="normalizedSources.length > 1" class="vmi-previewer-tabs">
        <div
          v-for="(item, index) in normalizedSources"
          :key="item.projectPath ?? item.name ?? index"
          :class="{ active: state.active === index }"
          class="vmi-previewer-tabs-tab"
          @click="state.active = index"
        >
          <span>{{ item.name }}</span>
        </div>
      </div>
      <DemoSourceItem v-if="normalizedSources[state.active]" v-bind="normalizedSources[state.active]" />
    </div>
  </div>
</template>
