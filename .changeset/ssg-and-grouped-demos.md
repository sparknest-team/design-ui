---
"@sparknest/ui-doc-preview-vue": minor
---

Add built-in SSG route pre-rendering and native grouped-demo Markdown expansion:
- Enhance `emitStaticRouteHtml` and `vueMarkdownDocs` with `prerender` (enabled by default) and `siteTitle` so every static route HTML contains real `<title>`, `<meta name="description">`, and semantic pre-rendered Markdown HTML inside `<div id="app">`.
- Export `renderStaticPageHtml` and `expandGroupedDemoMarkdown` from `@sparknest/ui-doc-preview-vue/vite` and add a `preprocessMarkdown` hook to `vueMarkdownDocs`, eliminating consumer-side Markdown bridge wrappers.
