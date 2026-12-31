# TypeScript

- Cedar 和 Maple 的组件以组件本身和 `<Component>Props` 为主要命名导出。有供模板/ref 使用的公开实例时，提供对应的 `<Component>Instance`（及 `*Expose` / `*Emits` / `*Slots` / `*SlotProps`）。事件、插槽和实例方法的签名应支持调用方推断。
- **单属性类型一律使用 TypeScript 标准属性索引（`XxxProps['propName']`）**：凡仅服务于单个组件单个 Prop 的字面量联合类型、回调函数、异步守卫（`before*`）、谓词（`is*` / `filter*`）、地址解析器（`resolveUrl`）或格式化函数（`formatter` / `parser`），**直接内联在 `<Component>Props` 中，不单独导出顶层命名类型**；调用方与文档统一通过 `UploadProps['isImage']`、`SwitchProps['size']`、`NonNullable<ImageProps['resolveUrl']>` 取型。仅业务侧需要独立构造的数据模型/列表项（如 `TableColumnData`、`UploadFileItem`、`TreeNodeData`）、无对应组件 `Props` 的命令式调用配置（如 `DialogConfig`、`ImagePreviewOptions`）以及跨多组件共享的设计原语/契约（如 `ComponentSize`、`SemanticStatus`、`Orientation`、`FormBeforeFieldCommit`）提供独立命名导出。
- 中英文组件文档使用与 `## CSS Variables` 同级的 `## Types`。首个 TypeScript 示例从包根导入实际公开的组件、Props 和适用的 Instance。独立数据模型及其字段在相应 API 中说明。
- Cedar 和 Maple 主组件库使用 `golar tsc --noEmit` 检查 TypeScript 与 Vue 模板。图标包使用 `tsc --runExternalCode` 和 Vue 官方 `@vue/content-mapper` 生成声明并检查组件类型。
- 开启 `strict`、`noImplicitOverride`、`noUncheckedIndexedAccess` 应分阶段推进并用基线记录遗留问题。
- 纯类型导入使用 `import type`；与组件一起导入时使用内联 `type` 修饰符。
- Provide/inject 使用 `InjectionKey<T>` 或具有等价类型安全的封装。
- 公共联合类型只在公共 contracts 中定义一次，组件不得复制同名枚举。
