<script setup lang="ts">
defineProps<{
  title?: string
  desc?: string
  link?: string
}>()
</script>

<template>
  <component :is="link ? 'a' : 'div'" class="ds-card" :href="link">
    <div v-if="title" class="ds-card__title">{{ title }}</div>
    <div v-if="desc" class="ds-card__desc">{{ desc }}</div>
    <slot />
  </component>
</template>

<style scoped>
.ds-card {
  display: block;
  padding: 16px 20px;
  border: 1px solid var(--site-line, #e5e7eb);
  border-radius: 8px;
  background: var(--site-bg, #ffffff);
  color: inherit;
  text-decoration: none;
  transition: border-color 0.2s ease;
}
a.ds-card:hover { border-color: var(--site-accent, #165dff); }
.ds-card__title { font-weight: 600; font-size: 15px; margin-bottom: 4px; }
.ds-card__desc { font-size: 13px; color: var(--site-muted, #6b7280); }
</style>
