---
'@sparknest/vuepress-plugins-vue': patch
---

放宽 vuepress 相关依赖与 peer 范围：`@vuepress/core`、`vuepress`、`vue-router`、`vue`、`prismjs` 由精确版本改为 `^` 范围，下限保持不变。避免使用方版本稍有差异就报 unmet peer，也便于后续跟进 vuepress 2.0.0-rc 系列小版本。

`@sparknest/ui-doc-preview-vue` 与 `@sparknest/ui-build-vue` 的 `vue` 开发依赖同步改为 `^3.5.46`（不进发布产物）。
