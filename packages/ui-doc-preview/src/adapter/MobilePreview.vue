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

function readPreference() {
  try {
    return localStorage.getItem(props.preferenceKey) !== 'outline'
  } catch {
    return true
  }
}

function select(value: boolean) {
  preview.value = value
  if (value) loaded.value = true
  try {
    localStorage.setItem(props.preferenceKey, value ? 'preview' : 'outline')
  } catch {
    /* optional storage */
  }
}

function syncViewport() {
  available.value = window.parent === window && (media?.matches ?? false)
  if (available.value && preview.value) {
    loaded.value = true
    initialUrl.value = props.src
  }
}

watch(
  () => props.src,
  (next) => {
    frame.value?.contentWindow?.postMessage({ mapleDocsNavigate: next }, location.origin)
  },
)

onMounted(() => {
  if (window.parent !== window) return
  media = matchMedia(wideViewport)
  media.addEventListener('change', syncViewport)
  preview.value = readPreference()
  loaded.value = preview.value
  syncViewport()
})

onBeforeUnmount(() => {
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
