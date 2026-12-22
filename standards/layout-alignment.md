# 容器与表单对齐契约（Layout & Form Alignment）

本文件是 Cedar（桌面端）与 Maple（移动端）在**表面容器内边距、纯流式布局包装器、表单 Cell 模式 / 延迟编辑态、以及容器显式 `flush` 零耦合贴边**上的唯一共享设计契约。后续所有新增组件、样式重构、Demo 编写与主题调整均必须遵守本契约。

---

## 1. 三级边距职责分离

禁止在「流式布局层」与「表面容器层」同时叠加水平内边距：

| 层级                                   | 组件范围                                                                  | 默认水平内边距（`md`）            | 契约约束                                                                                                                                                                                                                                 |
| -------------------------------------- | ------------------------------------------------------------------------- | --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1. 表面容器层（Surface Container）** | `Card`、`Section(outline \| tonal)`、`List`、`Collapse`、Maple `Cell`     | **`16px`**（`--{p}-sys-space-6`） | 承载描边、填充背景或整行交互热区。水平内边距必须严格对齐五档刻度：`xs: 8px`（`space-4`）、`sm: 12px`（`space-5`）、`md: 16px`（`space-6`）、`lg: 20px`（`space-7`）、`xl: 24px`（`space-8`）。禁止出现 `12px`/`13px`/`20px` 默认档混用。 |
| **2. 纯流式布局层（Flow Wrapper）**    | `Form`、`Section(plain \| heading-line)`、`PageHeader`                    | **`0px`**                         | 无描边、无卡片底色，左右 `padding-inline: 0` 对称贴合父容器内容边界。严禁单侧私自缩进（例如在 `plain` 分区右侧私加 `padding-inline-end`）。                                                                                              |
| **3. 字段内控件层（Field Control）**   | `Input(standard)`、`readPretty`、`edit-mode="popup \| click \| dblclick"` | 文本起点 **`0px`**                | 无边框输入控件、只读态和原位/弹窗延迟编辑态的值文本起点必须锁定在 `0px`，与标签和相邻静态行共享同一垂直基准线。                                                                                                                          |

---

## 2. 表单 Cell 模式与原位延迟编辑对齐

1. **移动端 Maple `Form`（`layout="horizontal"` + `item-divider`）与 `edit-mode="popup"`**：
   - `Form` 作为纯流式布局层不内置水平外边距；整页平铺时由外层页面容器提供 `16px` 留白（或直接放入 `Card` / `Section(outline)`），从而与 `Cell` 共享 `16px` 基准线。
   - `.mp-field-presentation__reference` 水平内边距固定为 `0`（仅在垂直方向根据多行撑高），确保与 `Input(variant="standard")` 和 `readPretty` 的文本起点完全一致。
2. **桌面端 Cedar `edit-mode="click" | "dblclick"` 组件内胶囊外扩**：
   - 外层 `.c-field-presentation__reference-group` 必须保持 `width: 100%; margin: 0`，以保证浮层编辑器（`FieldEditor` / `bindAnchor`）测量到的锚点坐标零偏移。
   - 内层 `.c-field-presentation__reference` 在组件自身锚点内使用 **`margin-inline: calc(-1 * var(--c-field-presentation-padding)); padding: 0 var(--c-field-presentation-padding)`**（默认 `-8px` / `8px`）承载悬停胶囊背景，编辑铅笔图标定位在 `inset-inline-end: 0`。这样悬停胶囊向文字外侧扩展，而文字左边缘始终锁定在 `0px`，与 `readPretty` 行混排和激活编辑态时零跳动。
   - 严禁在 `form.less` 等表单上下文样式中覆盖 `.c-field-presentation` 的 `width` 或正向 `padding` 劫持上述对齐几何。

---

## 3. 容器嵌套整行组件的显式 `flush` 契约（零跨组件耦合）

当自带 `16px` 内边距与整行交互反馈的 `Cell`、无边框 `List(bordered=false)` 或通栏 `Table` 放入外层带内边距的容器内部时：

- **严禁直接将子组件设为 `padding-inline: 0`**：那会导致水波纹（Ripple）、整行 hover/active 背景与分割线被父容器 `padding` 截断在半空中。
- **严禁编写跨组件负外边距 CSS 选择器抵消父容器内边距**（如 `.mp-card__content > .mp-cell { margin-inline: -16px }`）：跨组件选择器无法穿越任意业务包裹节点（如 `v-for` 分组、权限包装器、表单容器），还会造成 `M × K × N` 组合爆炸与组件私有 DOM 结构紧耦合。
- **唯一标准机制——外层容器统一 `flush?: boolean` 属性**：
  1. 全库所有带默认正文内边距的容器组件在四套 UI 库（Maple Vue/React、Cedar Vue/React）统一提供 `flush?: boolean`（默认 `false`），**仅清零容器正文区（Body）内边距，保留标题栏（Header）与页脚（Footer）原有的 `16px` 内边距**：
     - `Card`：清零正文区水平内边距，并在无页头/无页脚或紧邻 `topDivider`/`bottomDivider` 时消除上下空隙；
     - `Section`：清零正文区内边距，保留标题区内边距（`plain` / `heading-line` 本身为 `0`，开启 `flush` 同样保持为 `0`）；
     - `Collapse` + `CollapseItem`：`Collapse` 提供组级 `flush`（默认 `false`），`CollapseItem` 提供单项 `flush`（默认 `undefined`，按 `item.flush ?? group.flush ?? false` 继承并允许布尔值双向覆盖）；
     - `Tabs` + `TabPane` / `TabItem`：`Tabs` 提供组级 `flush`（默认 `false`），`TabPane` / `TabItem` 提供单项 `flush`（默认 `undefined`，按 `pane.flush ?? tabs.flush ?? false` 继承并允许单独覆盖），清零面板默认上下内边距及纵向标签页的内容起始间距；
     - `Dialog`：常规模式（非 `simple`）下清零正文内容区内边距，保留标题栏与底部操作区内边距（同时支持组件属性与 `Dialog.open` 配置）；
     - Cedar `Drawer`：清零抽屉正文区内边距，保留页头与页脚内边距（同时支持组件属性与 `Drawer.open` 配置）。
     - *(注：`Popup`、`FloatingPanel`、`Paper`、`Form`、`PageHeader`、`Layout`、`Split`、`ResizeBox`、`Scrollbar` 默认即为 `0` 内边距，无需冗余 `flush`。)*
  2. 内部 `Cell` 或无边框 `List` 保持自身 `16px` 内边距不变，从而天然获得 100% 贴边水波纹/悬停底色与 `16px` 文字基准线对齐。
  3. 描边表面容器（`.mp-card--variant-outline`、`.mp-section--outline`）内最后一个 `.mp-cell:last-child::after` 隐藏底部分割线，避免与外框底边重叠成双线。

---

## 4. PR 与改动自检门禁

每次新增或修改容器、列表、折叠面板、标签页、弹层、表单装饰器或延迟编辑组件时，必须逐项核对：

1. 默认 `md` 水平基准线是否为 `16px`（`--{p}-sys-space-6`），五档 `size` 是否符合 `8 / 12 / 16 / 20 / 24px`？
2. 若组件是带正文内边距的容器，是否提供了零耦合的 `flush?: boolean`（复合面板是否支持父子继承与单项布尔覆盖），且未引入任何跨组件负外边距选择器？
3. 若组件是无边框流式容器，是否做到了左右对称 `padding-inline: 0`？
4. 若修改了 `.less` 样式，是否在 Vue 上游修改并执行 React 端 `pnpm sync:styles` + `pnpm check:styles`，且四端 API 文档、Token 参考表与单测同步通过？
