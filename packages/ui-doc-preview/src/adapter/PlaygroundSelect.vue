<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'

export interface PlaygroundSelectOption {
  value: string
  label: string
}

const props = defineProps<{
  modelValue: string
  label: string
  ariaLabel: string
  title?: string
  options: PlaygroundSelectOption[]
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const open = ref(false)
const focusedIndex = ref(-1)
const rootEl = ref<HTMLElement>()
const triggerEl = ref<HTMLButtonElement>()
const menuEl = ref<HTMLElement>()

const selectedIndex = computed(() => props.options.findIndex((item) => item.value === props.modelValue))
const selectedLabel = computed(() => {
  const hit = props.options[selectedIndex.value]
  return hit ? hit.label : props.modelValue
})

function closeMenu() {
  open.value = false
}

function scrollSelectedIntoView() {
  const menu = menuEl.value
  if (!menu) return
  const target = menu.querySelector<HTMLElement>('.ds-pg-dropdown-option--selected')
  target?.scrollIntoView?.({ block: 'nearest' })
}

function openMenu() {
  if (!props.options.length) return
  open.value = true
  focusedIndex.value = selectedIndex.value >= 0 ? selectedIndex.value : 0
  void nextTick(scrollSelectedIntoView)
}

function toggleMenu() {
  if (open.value) {
    closeMenu()
  } else {
    openMenu()
  }
}

function selectValue(value: string) {
  if (value !== props.modelValue) {
    emit('update:modelValue', value)
  }
  closeMenu()
  triggerEl.value?.focus()
}

function moveFocus(delta: number) {
  const len = props.options.length
  if (!len) return
  if (!open.value) {
    openMenu()
    return
  }
  const base = focusedIndex.value >= 0 ? focusedIndex.value : Math.max(0, selectedIndex.value)
  const next = (base + delta + len) % len
  focusedIndex.value = next
  void nextTick(() => {
    const items = menuEl.value?.querySelectorAll<HTMLElement>('.ds-pg-dropdown-option')
    items?.[next]?.scrollIntoView?.({ block: 'nearest' })
  })
}

function handleKeyDown(event: KeyboardEvent) {
  switch (event.key) {
    case 'ArrowDown':
      event.preventDefault()
      moveFocus(1)
      break
    case 'ArrowUp':
      event.preventDefault()
      moveFocus(-1)
      break
    case 'Home':
      if (open.value && props.options.length) {
        event.preventDefault()
        focusedIndex.value = 0
      }
      break
    case 'End':
      if (open.value && props.options.length) {
        event.preventDefault()
        focusedIndex.value = props.options.length - 1
      }
      break
    case 'Enter':
    case ' ':
      event.preventDefault()
      if (!open.value) {
        openMenu()
      } else if (focusedIndex.value >= 0 && props.options[focusedIndex.value]) {
        selectValue(props.options[focusedIndex.value].value)
      }
      break
    case 'Escape':
      if (open.value) {
        event.preventDefault()
        event.stopPropagation()
        closeMenu()
        triggerEl.value?.focus()
      }
      break
    case 'Tab':
      if (open.value) {
        closeMenu()
      }
      break
  }
}

function onDocumentPointerDown(event: Event) {
  const target = event.target as Node | null
  if (target && rootEl.value?.contains(target)) return
  closeMenu()
}

function onWindowBlur() {
  closeMenu()
}

function detachGlobalListeners() {
  if (typeof document !== 'undefined') {
    document.removeEventListener('pointerdown', onDocumentPointerDown, true)
  }
  if (typeof window !== 'undefined') {
    window.removeEventListener('blur', onWindowBlur)
  }
}

watch(open, (isOpen) => {
  if (typeof document === 'undefined' || typeof window === 'undefined') return
  if (isOpen) {
    document.addEventListener('pointerdown', onDocumentPointerDown, true)
    window.addEventListener('blur', onWindowBlur)
  } else {
    detachGlobalListeners()
  }
})

onBeforeUnmount(() => {
  detachGlobalListeners()
})
</script>

<template>
  <div
    ref="rootEl"
    class="ds-pg-dropdown"
    :class="{ 'ds-pg-dropdown--open': open }"
    @keydown="handleKeyDown"
  >
    <button
      ref="triggerEl"
      type="button"
      class="ds-pg-dropdown-trigger"
      :aria-label="ariaLabel"
      :aria-expanded="open"
      aria-haspopup="listbox"
      :title="title"
      @click="toggleMenu"
    >
      <span class="ds-pg-dropdown-label">{{ label }}</span>
      <span class="ds-pg-dropdown-value">{{ selectedLabel }}</span>
      <svg class="ds-pg-dropdown-caret" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
        <path d="M2.1 3.4h5.8L5 7z" fill="currentColor" />
      </svg>
    </button>
    <Transition name="ds-pg-pop">
      <div
        v-if="open"
        ref="menuEl"
        class="ds-pg-dropdown-menu"
        role="listbox"
        :aria-label="ariaLabel"
      >
        <button
          v-for="(opt, idx) in options"
          :key="opt.value"
          type="button"
          role="option"
          class="ds-pg-dropdown-option"
          :class="{
            'ds-pg-dropdown-option--selected': opt.value === modelValue,
            'ds-pg-dropdown-option--focused': idx === focusedIndex,
          }"
          :aria-selected="opt.value === modelValue"
          @mouseenter="focusedIndex = idx"
          @click="selectValue(opt.value)"
        >
          <span class="ds-pg-dropdown-option-text">{{ opt.label }}</span>
        </button>
      </div>
    </Transition>
  </div>
</template>
