---
"@sparknest/ui-build-vue": minor
"@sparknest/ui-doc-preview-vue": patch
---

Upgrade `@sparknest/ui-build-vue` to emit modern ESM-first `"type": "module"` dual outputs (`es/**/*.js` + `lib/**/*.cjs`) with dual TypeScript declarations (`types/**/*.d.ts` + `types/**/*.d.cts`), and update `writeDualDeclarations` to resolve file-over-directory specifiers and ignore non-code stylesheet imports.
