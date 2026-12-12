<script setup lang="ts">
withDefaults(
  defineProps<{
    text?: string
    type?: 'tip' | 'warning' | 'danger' | 'info' | 'note'
  }>(),
  { type: 'info' },
)
</script>

<template>
  <span class="ds-badge" :class="`ds-badge--${type}`">
    <slot>{{ text }}</slot>
  </span>
</template>

<style scoped>
.ds-badge {
  display: inline-block;
  padding: 2px 7px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 500;
  line-height: 1.4;
  vertical-align: middle;
  background: var(--site-panel, #f2f3f5);
  color: var(--site-accent, #00bebe);
}
.ds-badge--warning { color: #b45309; background: #fef3c7; }
.ds-badge--danger { color: #b91c1c; background: #fee2e2; }
.ds-badge--tip { color: #047857; background: #d1fae5; }
</style>
