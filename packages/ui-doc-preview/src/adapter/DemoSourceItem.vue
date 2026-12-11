<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { loadSource, type SourceData } from '../core/source-data'

const props = withDefaults(
  defineProps<{
    name?: string
    projectPath?: string
    rawCode?: string
    highlightCode?: string
    sourceUrl?: string
  }>(),
  {
    rawCode: '',
    highlightCode: '',
  },
)

const fetched = ref<SourceData>()
const failed = ref(false)
const retrying = ref(0)

watch(
  () => [props.sourceUrl, retrying.value] as const,
  async ([url], _prev, onCleanup) => {
    if (!url || typeof window === 'undefined') return
    let active = true
    onCleanup(() => {
      active = false
    })
    failed.value = false
    try {
      const data = await loadSource(url)
      if (active) fetched.value = data
    } catch {
      if (active) failed.value = true
    }
  },
  { immediate: true },
)

const codeHtml = computed(() => {
  if (props.highlightCode) return props.highlightCode
  if (fetched.value?.highlightCode) return fetched.value.highlightCode
  if (props.rawCode) return `<pre class="cedar-demo-code" dir="ltr"><code>${props.rawCode}</code></pre>`
  return ''
})
</script>

<template>
  <div class="vmi-previewer-sources-item">
    <div v-if="failed" class="dsr-copy-help">
      <span>源码加载失败，请重试 / Unable to load source.</span>
      <button type="button" @click="retrying++">重试 / Retry</button>
    </div>
    <div v-else-if="codeHtml" v-html="codeHtml" />
    <div v-else class="dsr-copy-help">Loading…</div>
  </div>
</template>
