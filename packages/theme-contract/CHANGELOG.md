# @sparknest/theme-contract-vue

## 1.19.2

No changes in this release.

## 1.19.1

No changes in this release.

## 1.19.0

No changes in this release.

## 1.18.0

### Minor Changes

- [#113](https://github.com/sparknest-team/design-ui/pull/113) [`b3e5bfe`](https://github.com/sparknest-team/design-ui/commit/b3e5bfe809b05b20a5a8843d9c88ca27efb2c68c) Thanks [@sparknest-team](https://github.com/sparknest-team)! - Remove legacy pseudo-semantic `--{p}-color-*` aliases (`color-bg-*`, `color-text-*`, `color-fill-*`, `color-border-*`, `color-body`, `color-disabled`, `color-primary/info/success/warning/danger`) in favor of canonical `--{p}-sys-color-*` semantic tokens, enforce property-before-state suffix ordering and zero-abbreviation rules across all DTCG tiers, add W3C DTCG `$description` metadata (emitted as CSS comments in `system.less`), and tighten `validator.mjs` / `spec-check.mjs` governance gates.

## 1.17.3

### Patch Changes

- [#111](https://github.com/sparknest-team/design-ui/pull/111) [`d1435a0`](https://github.com/sparknest-team/design-ui/commit/d1435a00e093351ccd477c2857bd33ec4a7ca57c) Thanks [@sparknest-team](https://github.com/sparknest-team)! - Align cell, checkbox, collapse, list, and badge DTCG component tokens, enforce private `_components` and helper theme override checks with synchronized contract manifests, and add sticky demo source action bars with collapse scroll anchoring and relative markdown asset resolution in `ui-doc-preview`.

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

### Minor Changes

- [#93](https://github.com/sparknest-team/design-ui/pull/93) [`e878672`](https://github.com/sparknest-team/design-ui/commit/e8786720a4003ea909b7db20580ee8c725e78bd7) Thanks [@sparknest-team](https://github.com/sparknest-team)! - Align theme token contracts, legacy denylist, and design standards with orthogonal `shape` and `variant` semantics across Switch, Tag, Search, Button, and form controls.

## 1.15.0

No changes in this release.

## 1.14.1

No changes in this release.

## 1.14.0

### Minor Changes

- [#87](https://github.com/sparknest-team/design-ui/pull/87) [`87befdf`](https://github.com/sparknest-team/design-ui/commit/87befdf34a34df6d603b64edff6f4a54fcc88bee) Thanks [@sparknest-team](https://github.com/sparknest-team)! - Add unified lightweight in-browser Vue playground (`DemoWorkspace`) with UI/Vue/TypeScript version matrix, Prism syntax-highlighted editor, native `importmap` + isolated `srcdoc` iframe sandbox, and shareable URL hash state; update theme contract and docs TOC/appearance tooling.

## 1.13.0

No changes in this release.

## 1.12.0

No changes in this release.

## 1.11.0

No changes in this release.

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

No changes in this release.

## 1.7.1

### Patch Changes

- 组件 CSS 文档在存在待评审 token 消费者时跳过同步并给出告警，不再阻断消费方仓库的 PR 门禁；真实清单错误仍然中断。

- [#54](https://github.com/sparknest-team/design-ui/pull/54) [`82c7407`](https://github.com/sparknest-team/design-ui/commit/82c7407dcb8676d5413bfb3e72d1debded9f8cd9) Thanks [@sparknest-team](https://github.com/sparknest-team)! - 拆除逐组件 theme-check 门禁，并把 token 人工评审从阻断降为提示。不改变任何发布产物的运行时行为与 CSS 值，仅调整校验入口。

## 1.7.0

### Minor Changes

- [#51](https://github.com/sparknest-team/design-ui/pull/51) [`b823751`](https://github.com/sparknest-team/design-ui/commit/b82375111060e999f09813996aae76af8cf0f6f3) Thanks [@sparknest-team](https://github.com/sparknest-team)! - 移除主题契约的值级校验，只保留名称级契约。

  `theme-contract.json` 删除 `systemTokenValues`、`componentTokenValues`、`platformSystemTokenValues`、`platformComponentTokenValues` 四个值键；`index.mjs` 相应删除同名导出；`checker.mjs` 删除 `customPropertyValues`、`logicalSystemTokenValues`、`logicalComponentTokenValues` 与全部值相等断言；删除 `normalize-value.mjs` 及其测试、`platform-values.test.mjs`。

  保留的校验：两端 system token 名称必须一致、组件 token 名称必须落在契约内（含 `missing` 与 `platformExtensions` 边界）、主题覆盖只能引用已定义 token、legacy denylist、文档 token 名称、system 引用可解析。

  设计口径改为：两端的 token 默认值由各自源码维护、允许各自演进，契约只约束名称与平台扩展边界。Cedar 的 `button`（`focus-ring-*`）与 `field-decorator`（`variant-filled-line-*`）登记为平台扩展。

  > **版本级别说明**：本次删除了四个公开导出，对**直接具名导入**它们的代码是破坏性变更。仓内与 Cedar / Maple 均为零引用（两端只 `import { checkThemeContract } from '@sparknest/theme-contract-vue/checker'`）。由于 5 个包处于 changesets `fixed` 组，major 会连带整套跳到 2.0.0，因此按 minor 发布。若确认需要 major 语义，请用 Release 工作流的 “Confirm major release”。

## 1.6.1

No changes in this release.

## 1.6.0

No changes in this release.

## 1.5.0

No changes in this release.

## 1.4.4

No changes in this release.

## 1.4.3

### Patch Changes

- [#29](https://github.com/sparknest-team/design-ui/pull/29) [`8154d07`](https://github.com/sparknest-team/design-ui/commit/8154d07d1cdceb52dc731be57a98f4041a14d82a) Thanks [@sparknest-team](https://github.com/sparknest-team)! - 登记 Maple Tag 的移动端平台尺寸，与 maple 源码实际值对齐，修复跨仓契约校验失败。

## 1.4.2

## 1.4.1

### Patch Changes

- chore(release): 全仓版本号统一（fixed 组），未变更包同步升版

## 1.2.0

- Use the same 23 Section theme variables in Cedar and Maple. In Maple, replace the `--mp-form-section-*` prefix with `--mp-section-*`.

- Align the shared field hover border and unchecked checkbox and radio colors with Cedar and Maple.

### Minor Changes

- [#1](https://github.com/sparknest-team/design-ui/pull/1) [`1a343a8`](https://github.com/sparknest-team/design-ui/commit/1a343a867512a4be3c31983080a2c56596f5813f) Thanks [@sparknest-team](https://github.com/sparknest-team)! - Move Cedar section tokens from form to section. Register Maple's existing form section defaults separately.

- [`074b6f7`](https://github.com/sparknest-team/design-ui/commit/074b6f7f4147d478da334a9e185e81a7f24f4092) - Register the shared FormSection styling contract and defaults already implemented and documented by Cedar and Maple. Validate token consumers, semantic color roles, and the specified section spacing on both platforms.
