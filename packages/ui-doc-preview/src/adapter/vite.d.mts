import type { PluginOption } from 'vite'

export interface VueMarkdownDocsPageSpec {
  filePath?: string
  path: string
  lang?: 'zh-CN' | 'en-US' | string
  content?: string
  frontmatter?: Record<string, any>
}

export interface VueMarkdownDocsOptions {
  docsDir?: string
  pagePatterns?: string[]
  ignorePatterns?: string[]
  base?: string
  demoTag?: string
  demoConfig?: Record<string, any>
  resolvePage?: (
    filePath: string,
    rawContent: string,
    parsed: { frontmatter: Record<string, any>; body: string },
  ) => Partial<VueMarkdownDocsPageSpec> | null | undefined
  extraPages?: (existingPages: VueMarkdownDocsPageSpec[]) => VueMarkdownDocsPageSpec[]
  normalizeLink?: (href: string) => string
  transformRawCode?: (rawCode: string, filePath: string) => string
  components?: Record<string, string>
  previewPackage?: string
  emitIframeHtml?: boolean
  emitStaticHtml?: boolean
  prerender?: boolean | ((page: { path: string; title: string; lang: string; frontmatter: Record<string, any>; html: string; searchText: string }) => string | { title?: string; description?: string; body?: string })
  siteTitle?: string
  preprocessMarkdown?: (source: string, filePath: string, page: VueMarkdownDocsPageSpec) => string
  showSourceFilePath?: boolean
}

export function expandGroupedDemoMarkdown(source: string, filePath: string): string
export function renderStaticPageHtml(
  page: { title?: string; frontmatter?: Record<string, any>; html?: string; searchText?: string },
  options?: { siteTitle?: string },
): { title: string; description: string; body: string }

export function renderMarkdownDocument(options: {
  source: string
  filePath: string
  root?: string
  base?: string
  isBuild?: boolean
  isDev?: boolean
}): {
  frontmatter: Record<string, any>
  title: string
  headers: Array<{ level: number; title: string; slug: string }>
  deps: unknown[]
  html: string
  searchText: string
}
export function vueMarkdownDocs(options?: VueMarkdownDocsOptions): PluginOption[]
export function createStandaloneDemoSource(autoImportPlugin: unknown): (source: string, filename: string) => Promise<string>
export function standaloneDemoSources(
  readStandaloneSource: (source: string, filename: string) => string | Promise<string>,
  options?: { extensions?: string[]; query?: string; allowedDirs?: string[] },
): PluginOption
export function demoSourceModules(
  resolveComponent?: (identifier: string) => { from: string; name: string; sideEffects?: string[] } | undefined,
  options?: { identifiers?: string[]; runtimeImports?: string[]; globPattern?: string },
): PluginOption
