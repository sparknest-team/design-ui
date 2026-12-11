---
"@sparknest/ui-build-vue": minor
"@sparknest/ui-doc-preview-vue": minor
---

Align Vue tooling architecture across design-ui:
- Support `jsTarget` and `minifyUmd` natively in `@sparknest/ui-build-vue` (`bundler.mjs`), removing consumer pnpm patches.
- Extract docs search index text out of `virtual:docs-site` into lazy `/__docs-search.json` asset and add `searchIndexUrl` + accessible `#main-content` skip link to `DocsShell.vue`.
- Remove legacy `--vp-c-*` VuePress CSS variable fallbacks in favor of unified `--site-*` tokens.
