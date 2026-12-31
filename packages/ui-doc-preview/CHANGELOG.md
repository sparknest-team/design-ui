# @sparknest/ui-doc-preview-vue

## 1.19.2

No changes in this release.

## 1.19.1

No changes in this release.

## 1.19.0

### Patch Changes

- [#115](https://github.com/sparknest-team/design-ui/pull/115) [`39648c1`](https://github.com/sparknest-team/design-ui/commit/39648c13230586c7e4a7aeeadb0b53211b720ed2) Thanks [@sparknest-team](https://github.com/sparknest-team)! - Upgrade `@sparknest/ui-build-vue` to emit modern ESM-first `"type": "module"` dual outputs (`es/**/*.js` + `lib/**/*.cjs`) with dual TypeScript declarations (`types/**/*.d.ts` + `types/**/*.d.cts`), and update `writeDualDeclarations` to resolve file-over-directory specifiers and ignore non-code stylesheet imports.

## 1.18.0

### Patch Changes

- [#113](https://github.com/sparknest-team/design-ui/pull/113) [`b3e5bfe`](https://github.com/sparknest-team/design-ui/commit/b3e5bfe809b05b20a5a8843d9c88ca27efb2c68c) Thanks [@sparknest-team](https://github.com/sparknest-team)! - Remove legacy pseudo-semantic `--{p}-color-*` aliases (`color-bg-*`, `color-text-*`, `color-fill-*`, `color-border-*`, `color-body`, `color-disabled`, `color-primary/info/success/warning/danger`) in favor of canonical `--{p}-sys-color-*` semantic tokens, enforce property-before-state suffix ordering and zero-abbreviation rules across all DTCG tiers, add W3C DTCG `$description` metadata (emitted as CSS comments in `system.less`), and tighten `validator.mjs` / `spec-check.mjs` governance gates.

## 1.17.3

### Patch Changes

- [#111](https://github.com/sparknest-team/design-ui/pull/111) [`d1435a0`](https://github.com/sparknest-team/design-ui/commit/d1435a00e093351ccd477c2857bd33ec4a7ca57c) Thanks [@sparknest-team](https://github.com/sparknest-team)! - Align cell, checkbox, collapse, list, and badge DTCG component tokens, enforce private `_components` and helper theme override checks with synchronized contract manifests, and add sticky demo source action bars with collapse scroll anchoring and relative markdown asset resolution in `ui-doc-preview`.

## 1.17.2

### Patch Changes

- [#109](https://github.com/sparknest-team/design-ui/pull/109) [`b0653b8`](https://github.com/sparknest-team/design-ui/commit/b0653b896af01a5fb0d3f43f188b80c2971de418) Thanks [@sparknest-team](https://github.com/sparknest-team)! - Refine Markdown and token reference table column proportions, horizontal borders, and narrow-screen overflow styling in `ui-doc-preview`, and align date demo control policy and reading-direction harness with `interactiveMode`.

## 1.17.1

### Patch Changes

- [#107](https://github.com/sparknest-team/design-ui/pull/107) [`67176b4`](https://github.com/sparknest-team/design-ui/commit/67176b46a43f6820d0cd082d76eea0d70fb4a96c) Thanks [@sparknest-team](https://github.com/sparknest-team)! - Align menu option state color CSS variable names in public documentation policy with zero-abbreviation naming.

## 1.17.0

No changes in this release.

## 1.16.4

### Patch Changes

- [#101](https://github.com/sparknest-team/design-ui/pull/101) [`2b06ff9`](https://github.com/sparknest-team/design-ui/commit/2b06ff955efc60a5bdd33a62127c47db357975d8) Thanks [@sparknest-team](https://github.com/sparknest-team)! - Preserve rewritten frontmatter from `resolvePage`, apply `base` prefix to root-relative markdown links, and avoid duplicate sidebar group keys.

## 1.16.3

### Patch Changes

- [#99](https://github.com/sparknest-team/design-ui/pull/99) [`b527d55`](https://github.com/sparknest-team/design-ui/commit/b527d55de41b595d867585b0f0540a8ba8c78f17) Thanks [@sparknest-team](https://github.com/sparknest-team)! - Consolidate inline page demos into their owning route chunk via `__demos` page exports (eliminating ~1,300 tiny `<2 KB` demo JS chunks while keeping `-iframe.html` loaders working) and stagger `MobilePreview` iframe mounting until after parent load/idle to halve cold-start concurrent request bursts.

## 1.16.2

### Patch Changes

- [#97](https://github.com/sparknest-team/design-ui/pull/97) [`66d24c7`](https://github.com/sparknest-team/design-ui/commit/66d24c73d59e4c2b865ef60f1c665e16190ff4d3) Thanks [@sparknest-team](https://github.com/sparknest-team)! - Shim `decimal.js` named `Decimal` export for jsDelivr `/+esm` in CN Mirror mode and use the bundled first-party runtime when running the site's current UI & Vue version without external third-party imports.

## 1.16.1

### Patch Changes

- [#95](https://github.com/sparknest-team/design-ui/pull/95) [`e53c5ce`](https://github.com/sparknest-team/design-ui/commit/e53c5ce6ce65f1b83390ad6e31f278c4e5d653f3) Thanks [@sparknest-team](https://github.com/sparknest-team)! - Fix TypeScript Vue SFC online compilation in Playground (`rewriteDefault` parserPlugins), hide the local version option on deployed production sites, avoid CORS probe failure on `registry.npmjs.org/-/ping`, deduplicate CN mirror Vue `/+esm` imports, and replace native `<select>` controls with a custom Naive-UI-style dropdown selector.

## 1.16.0

No changes in this release.

## 1.15.0

### Minor Changes

- [#91](https://github.com/sparknest-team/design-ui/pull/91) [`1e4ae81`](https://github.com/sparknest-team/design-ui/commit/1e4ae81fe230aa992a633843669474ceafa4411e) Thanks [@sparknest-team](https://github.com/sparknest-team)! - Precompile `@sparknest/ui-doc-preview-vue` into ESM JS, combined CSS, and TypeScript declarations (`dist/`), add automatic global-first network probing with CN mirror fallback and manual CDN source switching in `DemoWorkspace`, support local `es/` package serving in Vite dev sandboxes, fix WHATWG Import Map prefix/subpath/style mappings and stuck compiling states, and remove obsolete `ui-playground` boundary rules.

## 1.14.1

### Patch Changes

- [#89](https://github.com/sparknest-team/design-ui/pull/89) [`aca6e43`](https://github.com/sparknest-team/design-ui/commit/aca6e43fa947f44944e5e0dece8965dfc78d5fdd) Thanks [@sparknest-team](https://github.com/sparknest-team)! - Scope Markdown typography styles to explicit `ds-md-*` classes (`ds-md-heading`, `ds-md-h1`..`ds-md-h4`, `ds-md-table`, `ds-md-code`, `ds-md-pre`, `ds-md-link`) instead of bare descendant HTML tag selectors so docs styles cannot leak into live component demos, and refine playground toast/version labels.

## 1.14.0

### Minor Changes

- [#87](https://github.com/sparknest-team/design-ui/pull/87) [`87befdf`](https://github.com/sparknest-team/design-ui/commit/87befdf34a34df6d603b64edff6f4a54fcc88bee) Thanks [@sparknest-team](https://github.com/sparknest-team)! - Add unified lightweight in-browser Vue playground (`DemoWorkspace`) with UI/Vue/TypeScript version matrix, Prism syntax-highlighted editor, native `importmap` + isolated `srcdoc` iframe sandbox, and shareable URL hash state; update theme contract and docs TOC/appearance tooling.

## 1.13.0

### Minor Changes

- [#85](https://github.com/sparknest-team/design-ui/pull/85) [`6329a40`](https://github.com/sparknest-team/design-ui/commit/6329a40fcb0e153db33f2d38a1f65f7419d78496) Thanks [@sparknest-team](https://github.com/sparknest-team)! - Add built-in SSG route pre-rendering and native grouped-demo Markdown expansion:
  - Enhance `emitStaticRouteHtml` and `vueMarkdownDocs` with `prerender` (enabled by default) and `siteTitle` so every static route HTML contains real `<title>`, `<meta name="description">`, and semantic pre-rendered Markdown HTML inside `<div id="app">`.
  - Export `renderStaticPageHtml` and `expandGroupedDemoMarkdown` from `@sparknest/ui-doc-preview-vue/vite` and add a `preprocessMarkdown` hook to `vueMarkdownDocs`, eliminating consumer-side Markdown bridge wrappers.

## 1.12.0

### Minor Changes

- [#83](https://github.com/sparknest-team/design-ui/pull/83) [`c1a5f36`](https://github.com/sparknest-team/design-ui/commit/c1a5f3680badc80ed47d2de63e4ad94795430765) Thanks [@sparknest-team](https://github.com/sparknest-team)! - Align Vue tooling architecture across design-ui:
  - Support `jsTarget` and `minifyUmd` natively in `@sparknest/ui-build-vue` (`bundler.mjs`), removing consumer pnpm patches.
  - Extract docs search index text out of `virtual:docs-site` into lazy `/__docs-search.json` asset and add `searchIndexUrl` + accessible `#main-content` skip link to `DocsShell.vue`.
  - Remove legacy `--vp-c-*` VuePress CSS variable fallbacks in favor of unified `--site-*` tokens.

## 1.11.0

### Minor Changes

- [#81](https://github.com/sparknest-team/design-ui/pull/81) [`226ab4b`](https://github.com/sparknest-team/design-ui/commit/226ab4baa778132f6a59448512c791ab080dac10) Thanks [@sparknest-team](https://github.com/sparknest-team)! - Refactor Vue design system packages into symmetric `src/core/` + `src/adapter/` layers, absorb the native Vite Markdown documentation engine (`@sparknest/ui-doc-preview-vue/vite`), docs CLI (`ui-docs-llms` / `ui-docs-check`), and DocsShell/MobilePreview into `@sparknest/ui-doc-preview-vue`, add `@sparknest/docs-mcp-vue`, and retire `@sparknest/vuepress-plugins-vue`.

## 1.10.0

No changes in this release.

## 1.9.2

No changes in this release.

## 1.9.1

No changes in this release.

## 1.9.0

No changes in this release.

## 1.8.4

No changes in this release.

## 1.8.3

No changes in this release.

## 1.8.2

No changes in this release.

## 1.8.1

No changes in this release.

## 1.8.0

No changes in this release.

## 1.7.2

### Patch Changes

- [#57](https://github.com/sparknest-team/design-ui/pull/57) [`00601cf`](https://github.com/sparknest-team/design-ui/commit/00601cff581428b8a14a4082a2232f1ce68e3b74) Thanks [@sparknest-team](https://github.com/sparknest-team)! - 验证共享文档预览的方向切换，并在独立工作区中测试和发布共享包。

## 1.7.1

No changes in this release.

## 1.7.0

No changes in this release.

## 1.6.1

No changes in this release.

## 1.6.0

No changes in this release.

## 1.5.0

No changes in this release.

## 1.4.4

### Patch Changes

- [#36](https://github.com/sparknest-team/design-ui/pull/36) [`256e935`](https://github.com/sparknest-team/design-ui/commit/256e93571db93bbb6f9eeea79a4be850334de972) Thanks [@sparknest-team](https://github.com/sparknest-team)! - Expose shared VuePress demos, iframe previews, scroll anchors and documentation generation. Export the declaration helpers used by library and icon builds and the shared documentation navbar.

## 1.4.3

## 1.4.2

## 1.4.1

### Patch Changes

- chore(release): 全仓版本号统一（fixed 组），未变更包同步升版

## 1.2.0

### Minor Changes

- [#7](https://github.com/sparknest-team/design-ui/pull/7) [`e94be5f`](https://github.com/sparknest-team/design-ui/commit/e94be5fb367fa40e841c622a6bd70a0948bdff11) Thanks [@sparknest-team](https://github.com/sparknest-team)! - Release the public packages together at 1.2.0 so applications can install matching versions.
