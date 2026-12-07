# TypeScript

- Cedar 和 Maple 的组件以组件本身和 Props 为主要命名导出。有供模板 ref 使用的公开实例时，提供对应的 Instance 类型。事件、插槽和实例方法的签名应支持调用方推断。
- 可由单个 prop 直接取到的类型优先使用属性索引，例如 `SwitchProps['size']`。业务侧需要独立构造的配置或数据模型可提供命名类型，例如 `TableColumnData`。收回已发布的命名导出时须考虑现有导入的兼容性。
- 中英文组件文档使用与 `## CSS Variables` 同级的 `## Types`。首个 TypeScript 示例从包根导入实际公开的组件、Props 和适用的 Instance。独立数据模型及其字段在相应 API 中说明。
- Cedar 和 Maple 主组件库使用 `golar tsc --noEmit` 检查 TypeScript 与 Vue 模板。图标包使用 `tsc --runExternalCode` 和 Vue 官方 `@vue/content-mapper` 生成声明并检查组件类型。
- 开启 `strict`、`noImplicitOverride`、`noUncheckedIndexedAccess` 应分阶段推进并用基线记录遗留问题。
- 纯类型导入使用 `import type`；与组件一起导入时使用内联 `type` 修饰符。
- Provide/inject 使用 `InjectionKey<T>` 或具有等价类型安全的封装。
- 公共联合类型只在公共 contracts 中定义一次，组件不得复制同名枚举。
