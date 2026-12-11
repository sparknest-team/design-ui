<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useDocsContext } from './docs-context'

const props = withDefaults(
  defineProps<{
    id?: string
    direction?: string
    iframe?: boolean | string | number
    iframeSrc?: string
    transform?: boolean
    debug?: boolean
    title?: string
    titleSlug?: string
    descHtml?: string
  }>(),
  {
    direction: 'vertical',
    iframe: false,
    iframeSrc: '',
    transform: false,
    debug: false,
  },
)

const { lang, frontmatter } = useDocsContext()
const container = ref<HTMLElement>()
const deferred = computed(() => frontmatter.value?.deferExamples === true && !props.iframe)
const activated = ref(false)
let observer: IntersectionObserver | undefined

onMounted(() => {
  if (!deferred.value || !container.value || typeof IntersectionObserver === 'undefined') {
    activated.value = true
    return
  }
  observer = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) {
        activated.value = true
        observer?.disconnect()
      }
    },
    { rootMargin: '240px' },
  )
  observer.observe(container.value)
})

onBeforeUnmount(() => observer?.disconnect())

const localizedIframeSrc = computed(() => {
  const src = props.iframeSrc
  if (!src.includes('-iframe.html')) return src
  return `${src}${src.includes('?') ? '&' : '?'}language=${lang.value}`
})

const height = computed(() => (typeof props.iframe === 'boolean' ? '150' : String(props.iframe)))
</script>

<template>
  <div class="vmi-previewer" :class="`vmi-previewer-${direction}`" :data-debug="debug ? '' : undefined">
    <div
      ref="container"
      class="vmi-previewer-example"
      :class="{ 'vmi-example-pending': deferred && !activated }"
      :style="transform ? 'transform: translate(0px, 0px);' : undefined"
    >
      <iframe v-if="iframe" width="100%" :height="height" :src="localizedIframeSrc" frameborder="0" />
      <slot v-else-if="!deferred || activated" name="demo" />
    </div>
    <div v-if="title || descHtml || $slots.default" class="vmi-previewer-content">
      <div v-if="title" :id="titleSlug" class="vmi-previewer-title">
        <a :href="`#${titleSlug}`" class="header-anchor">{{ title }}</a>
      </div>
      <div v-if="descHtml" class="vmi-previewer-desc" v-html="descHtml" />
      <slot />
    </div>
  </div>
</template>
