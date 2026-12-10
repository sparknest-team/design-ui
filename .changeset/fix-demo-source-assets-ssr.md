---
'@sparknest/vuepress-plugins-vue': patch
---

修复生产文档并发客户端与 SSR 构建共用插件实例时的竞态条件，避免跳过输出 `__demo-sources/*.json` 示例源码资源。
