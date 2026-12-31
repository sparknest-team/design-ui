# @sparknest/ui-build-vue

## 1.19.2

No changes in this release.

## 1.19.1

### Patch Changes

- [#117](https://github.com/sparknest-team/design-ui/pull/117) [`57c2a86`](https://github.com/sparknest-team/design-ui/commit/57c2a861d829df7e76901bf49331123b95cdd368) Thanks [@sparknest-team](https://github.com/sparknest-team)! - fix(ui-build): support ESM-first `es/**/*.js` + `lib/**/*.cjs` entries in `published-environment-check`

## 1.19.0

### Minor Changes

- [#115](https://github.com/sparknest-team/design-ui/pull/115) [`39648c1`](https://github.com/sparknest-team/design-ui/commit/39648c13230586c7e4a7aeeadb0b53211b720ed2) Thanks [@sparknest-team](https://github.com/sparknest-team)! - Upgrade `@sparknest/ui-build-vue` to emit modern ESM-first `"type": "module"` dual outputs (`es/**/*.js` + `lib/**/*.cjs`) with dual TypeScript declarations (`types/**/*.d.ts` + `types/**/*.d.cts`), and update `writeDualDeclarations` to resolve file-over-directory specifiers and ignore non-code stylesheet imports.

## 1.18.0

No changes in this release.

## 1.17.3

No changes in this release.

## 1.17.2

No changes in this release.

## 1.17.1

No changes in this release.

## 1.17.0

### Minor Changes

- [#104](https://github.com/sparknest-team/design-ui/pull/104) [`4b74c16`](https://github.com/sparknest-team/design-ui/commit/4b74c16c854b5ec1fc0553bcc0a1141de9b71067) Thanks [@sparknest-team](https://github.com/sparknest-team)! - Add W3C DTCG 2025.10 design token source of truth, OKLCH `Themes.fromSeed()` auto-contrast engine, 104-component anatomical archetypes, Theme Studio, and `spec-check` orthogonal BEM register governance gates.

- [#106](https://github.com/sparknest-team/design-ui/pull/106) [`dd1e0e3`](https://github.com/sparknest-team/design-ui/commit/dd1e0e36a3a7ec97775155568cb65aab8cb8ceb2) Thanks [@sparknest-team](https://github.com/sparknest-team)! - Enforce strict zero-abbreviation CSS variable naming across DTCG component tokens and internal registers (`-background-color`, `-border-radius`, `-padding-horizontal`/`-padding-vertical`, property-suffix ordering, full-word internal registers), merge duplicate cross-platform `menu`/`image` tokens, and add automated naming governance gates to `validator.mjs` and `spec-check.mjs`.

## 1.16.4

No changes in this release.

## 1.16.3

No changes in this release.

## 1.16.2

No changes in this release.

## 1.16.1

No changes in this release.

## 1.16.0

No changes in this release.

## 1.15.0

No changes in this release.

## 1.14.1

No changes in this release.

## 1.14.0

No changes in this release.

## 1.13.0

No changes in this release.

## 1.12.0

### Minor Changes

- [#83](https://github.com/sparknest-team/design-ui/pull/83) [`c1a5f36`](https://github.com/sparknest-team/design-ui/commit/c1a5f3680badc80ed47d2de63e4ad94795430765) Thanks [@sparknest-team](https://github.com/sparknest-team)! - Align Vue tooling architecture across design-ui:
  - Support `jsTarget` and `minifyUmd` natively in `@sparknest/ui-build-vue` (`bundler.mjs`), removing consumer pnpm patches.
  - Extract docs search index text out of `virtual:docs-site` into lazy `/__docs-search.json` asset and add `searchIndexUrl` + accessible `#main-content` skip link to `DocsShell.vue`.
  - Remove legacy `--vp-c-*` VuePress CSS variable fallbacks in favor of unified `--site-*` tokens.

## 1.11.0

No changes in this release.

## 1.10.0

### Minor Changes

- [#79](https://github.com/sparknest-team/design-ui/pull/79) [`0cd3504`](https://github.com/sparknest-team/design-ui/commit/0cd3504fbb9b187ac76ace8225d4fe72f7fd9b83) Thanks [@sparknest-team](https://github.com/sparknest-team)! - 新增 `ui-build-check eval` 子命令，将 AI 编码评测 harness 打包发布为可跨仓调用的命令行入口，并支持通过 `--tasks`、`--executors`、`--reports`、`--repos` 与 `HARNESS_PROXY` 自定义路径和代理。

## 1.9.2

No changes in this release.

## 1.9.1

No changes in this release.

## 1.9.0

No changes in this release.

## 1.8.4

No changes in this release.

## 1.8.3

### Patch Changes

- [`0a0f265`](https://github.com/sparknest-team/design-ui/commit/0a0f26509e5dd003bc105b68a6815cad5fc8b295) Thanks [@sparknest-team](https://github.com/sparknest-team)! - Use the Vue content mapper's default worker pool during declaration builds and preserve explicit worker-count overrides.

## 1.8.2

No changes in this release.

## 1.8.1

### Patch Changes

- [#61](https://github.com/sparknest-team/design-ui/pull/61) [`311d71b`](https://github.com/sparknest-team/design-ui/commit/311d71bd313d9b35851a835bb3e3c8d2bdef9419) Thanks [@sparknest-team](https://github.com/sparknest-team)! - Resolve the TS7 adapter from the installed build package in the runtime dependency checker.

## 1.8.0

### Minor Changes

- [#59](https://github.com/sparknest-team/design-ui/pull/59) [`bcca9c5`](https://github.com/sparknest-team/design-ui/commit/bcca9c5b2796ae0ecb23a5ba296c389cfd6e010f) Thanks [@sparknest-team](https://github.com/sparknest-team)! - Ship repository checks, browser regression helpers and documentation catalogs for independent Cedar and Maple installations.

## 1.7.2

No changes in this release.

## 1.7.1

No changes in this release.

## 1.7.0

No changes in this release.

## 1.6.1

No changes in this release.

## 1.6.0

### Minor Changes

- [#45](https://github.com/sparknest-team/design-ui/pull/45) [`31c1446`](https://github.com/sparknest-team/design-ui/commit/31c1446011a00ed07b10db3d818e0d0f65d20b63) Thanks [@sparknest-team](https://github.com/sparknest-team)! - 构建链改用 TypeScript 7 原生 API。

  - `@vue/compiler-sfc` 通过内置适配层（`src/ts7-bridge.mjs`）接入 `typescript/sync`：`sys`、`findConfigFile`、`readConfigFile`、`parseJsonConfigFileContent`、`createModuleResolutionCache`、`resolveModuleName` 共 6 项能力映射到 `API` 实例方法，`versionMajorMinor` 直接取包根。修复了此前泛型 `defineProps` 里跨文件 `import type` 的 prop 运行时类型退化为 `null` 的问题（修为后与 TypeScript 6 的产物逐字节一致）。
  - Vue 3.2 声明降级不再使用 `ts.transform` / `ts.factory` / `createPrinter`，改为按语法节点 `pos`/`end` 做文本级替换。声明产物与旧实现逐字节一致，已由 `packages/ui-build/test/vue-declarations.test.mjs` 锁定。
  - `typescript` 仍声明为 peer（`>=7.1.0-beta`），但改为 **optional**：未安装 TypeScript 7 时自动回退到旧行为，不再导致 import 失败。

## 1.5.0

### Minor Changes

- [#40](https://github.com/sparknest-team/design-ui/pull/40) [`60013c3`](https://github.com/sparknest-team/design-ui/commit/60013c3f8e86f5b5ae1f3c12671e2c9bc1f8ae45) Thanks [@sparknest-team](https://github.com/sparknest-team)! - 新增 `bundleFormats` 配置项，可按格式关闭整包 JS bundle（如仅保留 `umd`）。默认值仍为 `['es', 'cjs', 'umd']`，不传时行为与之前完全一致；`es/<bundleName>.css` 聚合不受影响。

## 1.4.4

### Patch Changes

- [#36](https://github.com/sparknest-team/design-ui/pull/36) [`256e935`](https://github.com/sparknest-team/design-ui/commit/256e93571db93bbb6f9eeea79a4be850334de972) Thanks [@sparknest-team](https://github.com/sparknest-team)! - Expose shared VuePress demos, iframe previews, scroll anchors and documentation generation. Export the declaration helpers used by library and icon builds and the shared documentation navbar.

## 1.4.3

## 1.4.2

### Patch Changes

- [#23](https://github.com/sparknest-team/design-ui/pull/23) [`ca535e1`](https://github.com/sparknest-team/design-ui/commit/ca535e1c81a11f5261081e5e12e7be6a1a61b304) Thanks [@sparknest-team](https://github.com/sparknest-team)! - 验证 npm Trusted Publishing（OIDC）配置：通过 GitHub Actions 真实发布一次以完成 trusted publisher 绑定验证，无功能性变更。
  （注意：该仓库 .changeset/config.json 的 fixed 分组会把 @sparknest/theme-contract-vue / ui-build-vue / ui-doc-preview-vue / ui-icons-vue 一起抬到同一 patch 版本，这是预期行为。）

## 1.4.1

### Patch Changes

- chore(release): 全仓版本号统一（fixed 组），未变更包同步升版

## 1.4.0

### Minor Changes

- [#12](https://github.com/sparknest-team/design-ui/pull/12) [`eac5c2c`](https://github.com/sparknest-team/design-ui/commit/eac5c2c911fb99ea9ccaefb07f289cea8c93db1b) Thanks [@sparknest-team](https://github.com/sparknest-team)! - 构建工具链升到 vite 8（rolldown），与下游消费方使用同一个打包器。

  - `vite` ^5.4.21 → ^8.3.8，`@vitejs/plugin-vue` ^6.0.11，`@vitejs/plugin-vue-jsx` ^5.1.6，`less` ^4.4.0
  - `minify: 'esbuild'` → `minify: true`：vite 8 不再自带 esbuild，显式点名会在 renderChunk 阶段报
    `Failed to load transformWithEsbuild`，`true` 使用 bundler 默认压缩器（oxc）
  - 生产物断言 `assertNoBundlerHelpers`：es/lib 里出现 `_virtual/preload-helper` 或 `__vitePreload`
    直接构建失败，避免下游 rolldown 报 `Identifier __vitePreload has already been declared`

## 1.2.0

### Minor Changes

- [#7](https://github.com/sparknest-team/design-ui/pull/7) [`e94be5f`](https://github.com/sparknest-team/design-ui/commit/e94be5fb367fa40e841c622a6bd70a0948bdff11) Thanks [@sparknest-team](https://github.com/sparknest-team)! - Release the public packages together at 1.2.0 so applications can install matching versions.

## 1.1.13

### Patch Changes

- [`074b6f7`](https://github.com/sparknest-team/design-ui/commit/074b6f7f4147d478da334a9e185e81a7f24f4092) - Preserve Vue 3.2.47-compatible public component declarations while building with the current stable Vue toolchain.
