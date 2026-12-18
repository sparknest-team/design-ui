<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import DirectionToggle from './DirectionToggle.vue'
import { provideDocsShellTools, useDocsContext } from './docs-context'
import DocsSourceIcon from './DocsSourceIcon.vue'
import type { DocsNavbarItem, DocsSidebarItem } from './types'

const props = withDefaults(
  defineProps<{
    title: string
    logo?: string
    homePath?: string
    repository?: string
    navbar?: DocsNavbarItem[]
    sidebar?: DocsSidebarItem[]
    searchDocs?: Array<{ path: string; title: string; lang: string; excerpt: string }>
    searchIndexUrl?: string
    hideSidebar?: boolean
    hideToc?: boolean
  }>(),
  {
    homePath: '/',
    repository: undefined,
    navbar: () => [],
    sidebar: () => [],
    searchDocs: () => [],
    searchIndexUrl: undefined,
    hideSidebar: false,
    hideToc: false,
  },
)

const route = useRoute()
const { lang, headers, frontmatter } = useDocsContext()
const shellTools = provideDocsShellTools()
const resolvedRepository = computed(() => props.repository || shellTools.repository.value)
const sidebarOpen = ref(false)
const searchOpen = ref(false)
const query = ref('')
const fetchedSearchDocs = ref<Array<{ path: string; title: string; lang: string; excerpt: string }>>([])
const searchLoadedUrl = ref('')
const searchLoading = ref(false)
const activeSlug = ref('')

const typesHeadingPattern = /^(?:types?|类型|类型定义|type\s+definitions?)$/i
const tocHeaders = computed(() => {
  let inTypesSection = false
  return headers.value.filter((header) => {
    if (header.level <= 2) {
      inTypesSection = header.level === 2 && typesHeadingPattern.test(header.title.trim())
      return true
    }
    return !(header.level === 3 && inTypesSection)
  })
})
const showSidebar = computed(() => !props.hideSidebar && frontmatter.value?.sidebar !== false && props.sidebar.length > 0)
const hasMobileDrawer = computed(() => showSidebar.value || props.navbar.length > 0 || Boolean(resolvedRepository.value))
const showToc = computed(() => !props.hideToc && frontmatter.value?.toc !== false)
const canSearch = computed(() => props.searchDocs.length > 0 || Boolean(props.searchIndexUrl))
const activeSearchDocs = computed(() => (props.searchDocs.length > 0 ? props.searchDocs : fetchedSearchDocs.value))

async function ensureSearchIndexLoaded() {
  const url = props.searchIndexUrl
  if (!url || props.searchDocs.length > 0 || searchLoadedUrl.value === url || searchLoading.value) return
  searchLoading.value = true
  try {
    const response = await fetch(url)
    if (!response.ok) return
    const data = await response.json()
    if (Array.isArray(data)) {
      fetchedSearchDocs.value = data
      searchLoadedUrl.value = url
    }
  } catch {
    /* ignore transient fetch failure so next open can retry */
  } finally {
    searchLoading.value = false
  }
}

watch(searchOpen, (open) => {
  if (open) void ensureSearchIndexLoaded()
})

function matchesNavbar(item: DocsNavbarItem) {
  if (item.activeMatch) {
    try {
      return new RegExp(item.activeMatch).test(route.path)
    } catch {
      /* ignore invalid regex */
    }
  }
  return route.path === item.link || route.path.startsWith(item.link)
}

const searchResults = computed(() => {
  const term = query.value.trim().toLowerCase()
  const scoped = activeSearchDocs.value.filter((doc) => doc.lang === lang.value)
  if (!term) return scoped.slice(0, 12)
  return scoped
    .filter(
      (doc) =>
        doc.title.toLowerCase().includes(term) ||
        doc.path.toLowerCase().includes(term) ||
        (doc.excerpt || '').toLowerCase().includes(term),
    )
    .slice(0, 20)
})

function onKeydown(event: KeyboardEvent) {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    searchOpen.value = !searchOpen.value
  } else if (event.key === 'Escape') {
    if (searchOpen.value) {
      searchOpen.value = false
    } else if (sidebarOpen.value) {
      sidebarOpen.value = false
    }
  }
}

function syncActiveHeading() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return
  const list = tocHeaders.value
  if (!list.length) {
    activeSlug.value = ''
    return
  }
  const offset = 120
  let current = list[0]?.slug ?? ''
  for (const header of list) {
    const el = document.getElementById(header.slug)
    if (!el) continue
    if (el.getBoundingClientRect().top <= offset) {
      current = header.slug
    } else {
      break
    }
  }
  activeSlug.value = current
}

let scrollRaf = 0
function onScroll() {
  if (scrollRaf) return
  scrollRaf = window.requestAnimationFrame(() => {
    scrollRaf = 0
    syncActiveHeading()
  })
}

function onHashChange() {
  if (typeof window === 'undefined') {
    activeSlug.value = tocHeaders.value[0]?.slug ?? ''
    return
  }
  const raw = window.location.hash.replace(/^#/, '')
  let hash = raw
  try {
    hash = decodeURIComponent(raw)
  } catch {
    /* keep raw hash */
  }
  if (hash && tocHeaders.value.some((header) => header.slug === hash)) {
    activeSlug.value = hash
  } else {
    syncActiveHeading()
  }
}

watch(
  () => route.fullPath,
  () => {
    sidebarOpen.value = false
    searchOpen.value = false
    onHashChange()
  },
)

watch(
  headers,
  () => {
    onHashChange()
  },
  { immediate: true },
)

watch(sidebarOpen, (open) => {
  if (typeof document === 'undefined') return
  document.body.style.overflow = open ? 'hidden' : ''
})

let mobileMedia: MediaQueryList | null = null
function onMobileMediaChange(event: MediaQueryListEvent) {
  if (!event.matches && sidebarOpen.value) {
    sidebarOpen.value = false
  }
}

onMounted(() => {
  document.addEventListener('keydown', onKeydown)
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('hashchange', onHashChange)
  if (typeof window.matchMedia === 'function') {
    mobileMedia = window.matchMedia('(max-width: 960px)')
    mobileMedia.addEventListener('change', onMobileMediaChange)
  }
  onHashChange()
})
onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKeydown)
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('hashchange', onHashChange)
  mobileMedia?.removeEventListener('change', onMobileMediaChange)
  if (typeof document !== 'undefined') {
    document.body.style.overflow = ''
  }
  if (scrollRaf) window.cancelAnimationFrame(scrollRaf)
})
</script>

<template>
  <div class="ds-shell">
    <a href="#main-content" class="ds-skip-link">
      {{ lang === 'en-US' ? 'Skip to main content' : '跳至主要内容' }}
    </a>
    <header class="ds-navbar">
      <div class="ds-navbar-left">
        <button
          v-if="hasMobileDrawer"
          type="button"
          class="ds-menu-toggle"
          :aria-expanded="sidebarOpen"
          :aria-label="lang === 'en-US' ? 'Toggle navigation' : '展开导航'"
          @click="sidebarOpen = !sidebarOpen"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <path :d="sidebarOpen ? 'M4 4l12 12M16 4L4 16' : 'M2.5 5h15M2.5 10h15M2.5 15h15'" />
          </svg>
        </button>
        <router-link :to="homePath" class="ds-brand">
          <img v-if="logo" :src="logo" :alt="title" />
          <span>{{ title }}</span>
        </router-link>
      </div>

      <nav v-if="navbar.length" class="ds-navbar-center ds-nav-links" aria-label="Primary">
        <router-link
          v-for="item in navbar"
          :key="item.link"
          :to="item.link"
          class="ds-nav-link"
          :class="{ 'ds-nav-link--active': matchesNavbar(item) }"
        >
          {{ item.text }}
        </router-link>
      </nav>

      <div class="ds-navbar-right">
        <button
          v-if="canSearch"
          type="button"
          class="ds-search-trigger"
          :aria-label="lang === 'en-US' ? 'Search' : '搜索'"
          :title="lang === 'en-US' ? 'Search' : '搜索'"
          @click="searchOpen = true"
        >
          <svg
            class="ds-search-trigger__icon"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <span class="ds-search-trigger__label">{{ lang === 'en-US' ? 'Search' : '搜索' }}</span>
          <kbd class="ds-search-trigger__kbd">⌘K</kbd>
        </button>
        <slot name="navbar-end" />
      </div>
    </header>

    <div
      v-if="sidebarOpen"
      class="ds-sidebar-backdrop"
      aria-hidden="true"
      @click="sidebarOpen = false"
    />

    <div
      class="ds-body"
      :class="{
        'ds-body--no-sidebar': !showSidebar,
        'ds-body--no-toc': showSidebar && !showToc && !$slots.aside,
      }"
    >
      <aside
        v-if="hasMobileDrawer"
        class="ds-sidebar"
        :class="{
          'ds-sidebar--open': sidebarOpen,
          'ds-sidebar--drawer-only': !showSidebar,
        }"
      >
        <nav
          v-if="sidebarOpen && navbar.length"
          class="ds-drawer-nav"
          :aria-label="lang === 'en-US' ? 'Primary navigation' : '主导航'"
        >
          <router-link
            v-for="item in navbar"
            :key="item.link"
            :to="item.link"
            class="ds-drawer-nav__link"
            :class="{ 'ds-drawer-nav__link--active': matchesNavbar(item) }"
            @click="sidebarOpen = false"
          >
            {{ item.text }}
          </router-link>
        </nav>

        <div v-if="showSidebar" class="ds-sidebar-groups">
          <div v-for="(group, groupIndex) in sidebar" :key="`${group.text}-${groupIndex}`" class="ds-sidebar-group">
            <router-link
              v-if="group.link && !group.children?.length"
              :to="group.link"
              class="ds-sidebar-link"
              :class="{ 'ds-sidebar-link--active': route.path === group.link }"
              @click="sidebarOpen = false"
            >
              {{ group.text }}
            </router-link>
            <template v-else>
              <p class="ds-sidebar-heading">{{ group.text }}</p>
              <router-link
                v-for="child in group.children ?? []"
                :key="child.link ?? child.text"
                :to="child.link ?? '#'"
                class="ds-sidebar-link"
                :class="{ 'ds-sidebar-link--active': route.path === child.link }"
                @click="sidebarOpen = false"
              >
                {{ child.text }}
              </router-link>
            </template>
          </div>
        </div>

        <div v-if="sidebarOpen" class="ds-drawer-tools">
          <div class="ds-drawer-tools__direction">
            <span class="ds-drawer-tools__label">{{ lang === 'en-US' ? 'Direction' : '阅读方向' }}</span>
            <DirectionToggle />
          </div>
          <a
            v-if="resolvedRepository"
            :href="resolvedRepository"
            target="_blank"
            rel="noopener noreferrer"
            :aria-label="lang === 'en-US' ? 'Source on GitHub' : 'GitHub 源码'"
            class="ds-drawer-tools__github"
          >
            <DocsSourceIcon />
            <span>GitHub</span>
          </a>
        </div>
      </aside>

      <main id="main-content" tabindex="-1" class="ds-main">
        <section v-if="frontmatter?.home" class="ds-hero">
          <img v-if="frontmatter.heroImage" :src="frontmatter.heroImage" :alt="frontmatter.heroText ?? title" class="ds-hero-image" />
          <h1 class="ds-hero-title">{{ frontmatter.heroText ?? title }}</h1>
          <p v-if="frontmatter.tagline" class="ds-hero-tagline">{{ frontmatter.tagline }}</p>
          <div v-if="Array.isArray(frontmatter.actions)" class="ds-hero-actions">
            <template v-for="action in frontmatter.actions" :key="action.link">
              <a
                v-if="/^https?:\/\//.test(action.link)"
                :href="action.link"
                target="_blank"
                rel="noopener"
                class="ds-hero-action"
                :class="action.type === 'primary' ? 'ds-hero-action--primary' : ''"
              >{{ action.text }}</a>
              <router-link
                v-else
                :to="action.link"
                class="ds-hero-action"
                :class="action.type === 'primary' ? 'ds-hero-action--primary' : ''"
              >{{ action.text }}</router-link>
            </template>
          </div>
          <div v-if="Array.isArray(frontmatter.features)" class="ds-hero-features">
            <div v-for="feat in frontmatter.features" :key="feat.title" class="ds-hero-feature">
              <h3>{{ feat.title }}</h3>
              <p>{{ feat.details }}</p>
            </div>
          </div>
        </section>
        <slot />
      </main>

      <slot v-if="showToc || $slots.aside" name="aside" :headers="tocHeaders" :active-slug="activeSlug">
        <aside v-if="tocHeaders.length" class="ds-toc">
          <p class="ds-toc-title">{{ lang === 'en-US' ? 'On this page' : '本页目录' }}</p>
          <a
            v-for="header in tocHeaders"
            :key="header.slug"
            :href="`#${header.slug}`"
            class="ds-toc-link"
            :class="{
              'ds-toc-link--h3': header.level === 3,
              'ds-toc-link--active': activeSlug === header.slug,
            }"
            @click="activeSlug = header.slug"
          >
            {{ header.title }}
          </a>
        </aside>
      </slot>
    </div>

    <div v-if="searchOpen" class="ds-search-backdrop" @click.self="searchOpen = false">
      <div class="ds-search-modal" role="dialog" aria-modal="true">
        <input
          v-model="query"
          type="search"
          autofocus
          class="ds-search-input"
          :placeholder="lang === 'en-US' ? 'Search documentation…' : '搜索文档…'"
        />
        <div class="ds-search-results">
          <router-link
            v-for="hit in searchResults"
            :key="hit.path"
            :to="hit.path"
            class="ds-search-hit"
            @click="searchOpen = false"
          >
            <div class="ds-search-hit__title">{{ hit.title }}</div>
            <div class="ds-search-hit__excerpt">{{ hit.path }}</div>
          </router-link>
          <p v-if="searchLoading && !searchResults.length" class="dsr-copy-help">
            {{ lang === 'en-US' ? 'Loading search index…' : '正在加载搜索索引…' }}
          </p>
          <p v-else-if="!searchResults.length" class="dsr-copy-help">
            {{ lang === 'en-US' ? 'No results found.' : '未找到匹配结果。' }}
          </p>
        </div>
      </div>
    </div>
  </div>
</template>
