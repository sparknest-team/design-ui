---
"@sparknest/ui-doc-preview-vue": patch
---

Scope Markdown typography styles to explicit `ds-md-*` classes (`ds-md-heading`, `ds-md-h1`..`ds-md-h4`, `ds-md-table`, `ds-md-code`, `ds-md-pre`, `ds-md-link`) instead of bare descendant HTML tag selectors so docs styles cannot leak into live component demos, and refine playground toast/version labels.
