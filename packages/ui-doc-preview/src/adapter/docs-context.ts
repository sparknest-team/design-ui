import { computed, inject, provide, type ComputedRef, type InjectionKey } from 'vue'
import type { DocsHeaderItem, DocsPageMeta } from './types'

export interface DocsContextValue {
  lang: ComputedRef<'zh-CN' | 'en-US'>
  page: ComputedRef<DocsPageMeta | undefined>
  frontmatter: ComputedRef<Record<string, any>>
  headers: ComputedRef<DocsHeaderItem[]>
  pages: ComputedRef<DocsPageMeta[]>
  dark: ComputedRef<boolean>
  setDark: (value: boolean) => void
  base: string
}

const DOCS_CONTEXT_KEY: InjectionKey<DocsContextValue> = Symbol.for('ds-docs-context') as InjectionKey<DocsContextValue>

export function provideDocsContext(value: DocsContextValue) {
  provide(DOCS_CONTEXT_KEY, value)
}

export function useDocsContext(): DocsContextValue {
  const ctx = inject(DOCS_CONTEXT_KEY, null)
  if (ctx) return ctx
  const fallbackLang = computed<'zh-CN' | 'en-US'>(() => {
    if (typeof window !== 'undefined' && /^\/en(?:-US)?\//.test(window.location.pathname)) return 'en-US'
    return 'zh-CN'
  })
  return {
    lang: fallbackLang,
    page: computed(() => undefined),
    frontmatter: computed(() => ({})),
    headers: computed(() => []),
    pages: computed(() => []),
    dark: computed(() => false),
    setDark: () => {},
    base: '/',
  }
}

export function usePageLang() {
  return useDocsContext().lang
}

export function usePageFrontmatter() {
  return useDocsContext().frontmatter
}
