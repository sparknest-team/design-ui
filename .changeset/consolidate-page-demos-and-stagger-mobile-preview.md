---
"@sparknest/ui-doc-preview-vue": patch
---

Consolidate inline page demos into their owning route chunk via `__demos` page exports (eliminating ~1,300 tiny `<2 KB` demo JS chunks while keeping `-iframe.html` loaders working) and stagger `MobilePreview` iframe mounting until after parent load/idle to halve cold-start concurrent request bursts.
