export interface DocPreviewSource {
  name: string
  projectPath?: string
  rawCode?: string
  highlightCode?: string
  sourceUrl?: string
}

export interface DocsHeaderItem {
  level: number
  title: string
  slug: string
}

export interface DocsSidebarItem {
  text: string
  link?: string
  icon?: string
  activeMatch?: string
  children?: DocsSidebarItem[]
}

export interface DocsNavbarItem {
  text: string
  link: string
  activeMatch?: string
}

export interface DocsPageMeta {
  path: string
  title: string
  lang: 'zh-CN' | 'en-US' | string
  frontmatter: Record<string, any>
  headers: DocsHeaderItem[]
  searchText?: string
}
