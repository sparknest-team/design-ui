# @sparknest/theme-contract-vue

Cedar 与 Maple 的主题公共契约。`tokens.components` 是两端必须同时实现的公共 Token；`platformExtensions` 只登记确有不同 DOM/交互职责的组件，未登记组件不得增加单端公开 Token。

`pnpm check` 验证两端 system 和公共组件 Token 的名称、平台扩展边界、system 引用和主题覆盖的合法性、旧 Token denylist 与文档中的 Token 名称。契约不比较 CSS 默认值，两端可以各自演进。新增主题变量时应先决定它属于公共语义还是平台结构，不得用未消费的兼容别名制造表面对齐。

Cedar 与 Maple 的中立主题契约事实来源。

- `contracts/theme-contract.json` 管理两端必须共同遵守的组件和规则。
- `tokens.system` 登记两端必须一致的 system Token 名称。
- `schema/theme-contract.schema.json` 约束契约文件结构。
- 两端检查器必须从本包读取契约，禁止各自维护组件白名单。
- 公共组件 token 使用相同逻辑名；`c` 与 `mp` 只作为平台前缀。
- Switch 的 `checked-text-color` 是公开选中态前景：Cedar 与 Maple 默认均跟随各自的 `switch-text-color`。主题通过公开 token 覆盖，不能直接覆盖 `internal` token；Maple 浅色主题迁移后仍使用原有 `content-on-dark`。
- 不允许兼容别名，品牌主题不得覆盖 `internal` token。

新增或修改公共 Token 名称时，先修改本包契约，再同时修改 Cedar 与 Maple。仅调整默认值不需要改动契约。

CSS 变量的分层、公开边界和选用规则见 [Design Token 规范](../../standards/design-tokens.md)。

`pnpm sync` 仅用于经过评审的契约变更；日常开发和 CI 使用 `pnpm check`，源码与已登记 token 不一致时直接失败。

检查同时覆盖主题覆盖合法性、`internal` 隔离、旧变量 denylist，以及受管组件文档中的变量引用。

`node ../../bin/token-inventory.mjs --check-consumers --summary` 审计全部组件声明消费；`node ../../bin/token-catalog.mjs --check` 校验两端菜单参考页。二者与名称级契约是独立门禁，不代替真实浏览器状态验收。

Maple Dialog 的标题／正文分隔线独立消费 `divider-color`、`divider-width`，与 Cedar 使用面板 `border-*` 的结构不同；Dialog 登记为 Maple 平台扩展。`max-height` 属于两端共享的公开布局 token。
