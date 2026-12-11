<script setup lang="ts">
import { computed, defineAsyncComponent, shallowRef, watch } from 'vue'

const props = defineProps<{
  loaders: Record<string, () => Promise<any>>
  id?: string
}>()

const activeId = computed(() => {
  if (props.id) return props.id
  if (typeof window === 'undefined') return ''
  const fromHash = window.location.hash.replace(/^#\/?/, '').split('?')[0]
  return fromHash
})

const activeComponent = shallowRef<any>(null)

watch(
  activeId,
  (id) => {
    const loader = id ? props.loaders[id] : undefined
    activeComponent.value = loader ? defineAsyncComponent(loader) : null
  },
  { immediate: true },
)
</script>

<template>
  <div class="ds-iframe-root">
    <component :is="activeComponent" v-if="activeComponent" />
  </div>
</template>

<style scoped>
.ds-iframe-root {
  min-height: 100vh;
  padding: 16px;
  box-sizing: border-box;
}
</style>
