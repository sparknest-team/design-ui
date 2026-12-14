<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = withDefaults(
  defineProps<{
    src: string
    locale?: 'zh-CN' | 'en-US'
    preferenceKey?: string
  }>(),
  {
    locale: 'zh-CN',
    preferenceKey: 'MAPLE_UI_DOC_PANEL_MODE',
  },
)

const wideViewport = '(min-width: 1151px)'
const available = ref(false)
const preview = ref(true)
const loaded = ref(false)
const frame = ref<HTMLIFrameElement>()
const initialUrl = ref(props.src)

let media: MediaQueryList | undefined
let deferTimer: ReturnType<typeof setTimeout> | undefined
let cancelIdle: (() => void) | undefined

function clearDeferredMount() {
  if (deferTimer !== undefined) {
    clearTimeout(deferTimer)
    deferTimer = undefined
  }
  if (cancelIdle) {
    cancelIdle()
    cancelIdle = undefined
  }
  if (typeof window !== 'undefined') {
    window.removeEventListener('load', scheduleAfterParentLoad)
  }
}

function scheduleAfterParentLoad() {
  clearDeferredMount()
  if (loaded.value) return
  const ric =
    typeof window !== 'undefined'
      ? (window as Window & { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number })
          .requestIdleCallback
      : undefined
  const cic =
    typeof window !== 'undefined'
      ? (window as Window & { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback
      : undefined
  if (typeof ric === 'function') {
    const id = ric(
      () => {
        cancelIdle = undefined
        loaded.value = true
      },
      { timeout: 240 },
    )
    cancelIdle = () => cic?.(id)
  } else {
    deferTimer = setTimeout(() => {
      deferTimer = undefined
      loaded.value = true
    }, 80)
  }
}

function ensurePreviewMountedDeferred() {
  if (loaded.value || typeof window === 'undefined') return
  if (typeof document !== 'undefined' && document.readyState !== 'complete') {
    window.addEventListener('load', scheduleAfterParentLoad, { once: true })
    deferTimer = setTimeout(scheduleAfterParentLoad, 350)
    return
  }
  scheduleAfterParentLoad()
}

function readPreference() {
  try {
    return localStorage.getItem(props.preferenceKey) !== 'outline'
  } catch {
    return true
  }
}

function select(value: boolean) {
  preview.value = value
  if (value) {
    clearDeferredMount()
    initialUrl.value = props.src
    loaded.value = true
  }
  try {
    localStorage.setItem(props.preferenceKey, value ? 'preview' : 'outline')
  } catch {
    /* optional storage */
  }
}

function syncViewport() {
  available.value = window.parent === window && (media?.matches ?? false)
  if (available.value && preview.value) {
    initialUrl.value = props.src
    ensurePreviewMountedDeferred()
  }
}

watch(
  () => props.src,
  (next) => {
    if (!loaded.value) {
      initialUrl.value = next
      return
    }
    frame.value?.contentWindow?.postMessage({ mapleDocsNavigate: next }, location.origin)
  },
)

onMounted(() => {
  if (window.parent !== window) return
  media = matchMedia(wideViewport)
  media.addEventListener('change', syncViewport)
  preview.value = readPreference()
  syncViewport()
})

onBeforeUnmount(() => {
  clearDeferredMount()
  media?.removeEventListener('change', syncViewport)
})
</script>

<template>
  <aside v-if="available" class="doc-mobile-preview">
    <div class="doc-mobile-preview-controls" role="group" :aria-label="locale === 'en-US' ? 'Mobile preview' : '手机预览'">
      <button type="button" :aria-pressed="preview" @click="select(true)">
        {{ locale === 'en-US' ? 'Mobile preview' : '手机预览' }}
      </button>
      <button type="button" :aria-pressed="!preview" @click="select(false)">
        {{ locale === 'en-US' ? 'On this page' : '本页目录' }}
      </button>
    </div>
    <iframe v-if="loaded" v-show="preview" id="mobile" ref="frame" :src="initialUrl" :title="locale === 'en-US' ? 'Mobile preview' : '手机预览'" />
    <div v-show="!preview">
      <slot />
    </div>
  </aside>
</template>
