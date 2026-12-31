# @sparknest/design-tokens-vue

## 1.19.2

### Patch Changes

- [#120](https://github.com/sparknest-team/design-ui/pull/120) [`6b676f7`](https://github.com/sparknest-team/design-ui/commit/6b676f795dbfba2c789a6a88604918d5b8b918b6) Thanks [@sparknest-team](https://github.com/sparknest-team)! - fix(design-tokens): align `fromSeed` token emission with canonical DTCG variables and sync full 16-option MCP seed schema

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
