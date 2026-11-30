---
'@sparknest/ui-build-vue': minor
---

构建链改用 TypeScript 7 原生 API。

- `@vue/compiler-sfc` 通过内置适配层（`src/ts7-bridge.mjs`）接入 `typescript/sync`：`sys`、`findConfigFile`、`readConfigFile`、`parseJsonConfigFileContent`、`createModuleResolutionCache`、`resolveModuleName` 共 6 项能力映射到 `API` 实例方法，`versionMajorMinor` 直接取包根。修复了此前泛型 `defineProps` 里跨文件 `import type` 的 prop 运行时类型退化为 `null` 的问题（修为后与 TypeScript 6 的产物逐字节一致）。
- Vue 3.2 声明降级不再使用 `ts.transform` / `ts.factory` / `createPrinter`，改为按语法节点 `pos`/`end` 做文本级替换。声明产物与旧实现逐字节一致，已由 `packages/ui-build/test/vue-declarations.test.mjs` 锁定。
- `typescript` 仍声明为 peer（`>=7.1.0-beta`），但改为 **optional**：未安装 TypeScript 7 时自动回退到旧行为，不再导致 import 失败。
