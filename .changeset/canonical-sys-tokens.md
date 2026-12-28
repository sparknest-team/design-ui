---
'@sparknest/design-tokens-vue': minor
'@sparknest/theme-contract-vue': minor
'@sparknest/ui-doc-preview-vue': patch
---

Remove legacy pseudo-semantic `--{p}-color-*` aliases (`color-bg-*`, `color-text-*`, `color-fill-*`, `color-border-*`, `color-body`, `color-disabled`, `color-primary/info/success/warning/danger`) in favor of canonical `--{p}-sys-color-*` semantic tokens, enforce property-before-state suffix ordering and zero-abbreviation rules across all DTCG tiers, add W3C DTCG `$description` metadata (emitted as CSS comments in `system.less`), and tighten `validator.mjs` / `spec-check.mjs` governance gates.
