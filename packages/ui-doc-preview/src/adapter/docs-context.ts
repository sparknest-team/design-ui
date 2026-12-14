import { computed, inject, provide, ref, type ComputedRef, type InjectionKey, type Ref } from 'vue'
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

export interface DocsShellToolsContextValue {
  repository: Ref<string>
  setRepository: (url: string) => void
}

const DOCS_CONTEXT_KEY: InjectionKey<DocsContextValue> = Symbol.for('ds-docs-context') as InjectionKey<DocsContextValue>
const DOCS_SHELL_TOOLS_KEY: InjectionKey<DocsShellToolsContextValue> = Symbol.for(
  'ds-docs-shell-tools',
) as InjectionKey<DocsShellToolsContextValue>

export function provideDocsContext(value: DocsContextValue) {
  provide(DOCS_CONTEXT_KEY, value)
}

export function provideDocsShellTools(): DocsShellToolsContextValue {
  const repository = ref('')
  const ctx: DocsShellToolsContextValue = {
    repository,
    setRepository(url: string) {
      repository.value = url
    },
  }
  provide(DOCS_SHELL_TOOLS_KEY, ctx)
  return ctx
}

export function useDocsShellTools(): DocsShellToolsContextValue | null {
  return inject(DOCS_SHELL_TOOLS_KEY, null)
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
