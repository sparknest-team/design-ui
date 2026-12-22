# Design Token 与 CSS 变量

Cedar（桌面端，`--c-`）与 Maple（移动端，`--mp-`）共用同一套四层 CSS 变量体系与语义命名。同名 Token 在两端表达一致的视觉职责，同时允许控件密度、触控目标、安全区域和桌面悬停等平台特性存在合理差异。

## 四层模型

| 层级                   | 命名格式                              | 职责                                     | 外部使用建议                         |
| ---------------------- | ------------------------------------- | ---------------------------------------- | ------------------------------------ |
| Foundation / Reference | `--{p}-color-*`、`--{p}-primary-*` 等 | 原始色板、灰阶与基础刻度，描述“值是什么” | 仅供主题底层映射，不建议业务直接依赖 |
| System                 | `--{p}-sys-{category}-{role}`         | 跨组件的稳定语义角色，描述“用于什么场景” | 全局或局部主题定制可覆盖             |
| Component              | `--{p}-{component}-...`               | 单个组件对外公开的样式定制入口           | 业务侧定向定制组件外观的首选层级     |
| Internal               | `--{p}-internal-{component}-...`      | 组件内部节点协作、运行时测量等实现细节   | 禁止外部主题、业务代码或公开文档依赖 |

> 注：文中 `{p}` 代表平台前缀，Cedar 为 `c`，Maple 为 `mp`。

除静态主题变量外，还存在两类特殊变量机制：

- **实例运行时通道**：由组件属性在实例节点按需写入（如 `--{p}-divider-opacity`），用于样式传参，不一定在 `:root` 声明全局默认值。
- **可选覆盖回退（`initial`）**：部分公开变量（如 `--{p}-sys-font-family`、`--{p}-verification-code-cell-height`）在 `:root` 默认声明为 `initial`，未覆盖时触发消费处 `var()` 的回退分支（如跟随当前 `size` 档位或宿主字体）；需要恢复默认回退时可在实例上显式设为 `initial`。

## 选用顺序

1. **已有公开 Component Token**：定向修改单个组件时直接复用或覆盖。
2. **跨组件通用语义**：使用或新增 System Token，保证多组件联动一致。
3. **单组件新增可定制能力**：新增公开 Component Token，默认值优先引用 System Token。
4. **纯内部实现细节**：使用 `--{p}-internal-*`，不作为公共 API 暴露。
5. **不制造空壳兼容别名**：禁止添加无实际消费路径的变量来凑齐表面对称。

## System Token 目录

完整名称清单受 `packages/theme-contract/contracts/theme-contract.json#tokens.system` 约束。

### 颜色角色

| System 变量后缀            | 默认映射（省略平台前缀）    | 应用场景与边界                                                                                                  |
| -------------------------- | --------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `color-surface-page`       | `color-bg-1`                | 应用页面底色，不用于弹窗面板。                                                                                  |
| `color-surface-default`    | `color-bg-2`                | 卡片、常规容器及展开后的内容承载表面。                                                                          |
| `color-surface-raised`     | `color-bg-3`                | 高于普通内容的浮层表面（如 Dialog、Drawer、Popup）。                                                            |
| `color-surface-overlay`    | `color-bg-5`                | 菜单、气泡等弹出层表面，不含半透明遮罩。                                                                        |
| `color-surface-muted`      | `color-fill-1`              | 弱化填充表面及 `filled` 表单控件默认底色。                                                                      |
| `color-surface-tooltip`    | `#373739`                   | 明暗主题均保持深色的紧凑提示表面，搭配 `content-on-dark`。                                                      |
| `color-scrim`              | `rgba(0, 0, 0, 0.6)`        | 模态与抽屉背后的半透明压暗遮罩，不作为正文承载表面。                                                            |
| `color-content-primary`    | `color-text-1`              | 标题、主要正文及常规表面上的主图标。                                                                            |
| `color-content-secondary`  | `color-text-2`              | 辅助说明、次要操作与分割线文字。                                                                                |
| `color-content-tertiary`   | `color-text-3`              | 占位符与低强调辅助文字；自定义背景时需核验对比度。                                                              |
| `color-content-decorative` | `color-text-4`              | 空状态插画等非阅读类装饰图形，不可用于正文。                                                                    |
| `color-content-disabled`   | `color-text-disabled`       | 禁用态文字与图标，不用于普通弱化文本。                                                                          |
| `color-content-on-dark`    | `color-white`               | 已确认深色背景上的浅色文字与图标，须与背景成对使用。                                                            |
| `color-content-on-bright`  | `color-black`               | 已确认亮色背景上的深色文字与图标，暗色模式下仍保持深色。                                                        |
| `color-content-brand`      | `sys-color-action-primary`  | 普通表面上的品牌色文字、图标及同色描边。                                                                        |
| `color-content-info`       | `sys-color-status-info`     | 普通表面上的信息态文字、图标及同色描边。                                                                        |
| `color-content-success`    | `sys-color-status-success`  | 普通表面上的成功态文字、图标及同色描边。                                                                        |
| `color-content-warning`    | `sys-color-status-warning`  | 普通表面上的警告态文字、图标及同色描边。                                                                        |
| `color-content-danger`     | `sys-color-status-danger`   | 普通表面上的危险态文字、图标及同色描边。                                                                        |
| `color-border-subtle`      | `color-border-1`            | 弱分隔线与低强调边界。                                                                                          |
| `color-border-default`     | `color-border-2`            | 常规控件描边与分割线。                                                                                          |
| `color-border-strong`      | `color-border-4`            | 悬停或强调状态下的清晰边界。                                                                                    |
| `color-action-primary`     | `color-primary`             | 主操作按钮实心填充与主行动表面。                                                                                |
| `color-accent`             | `sys-color-action-primary`  | 跨控件选中态、勾选框、滑块、焦点环与日期范围强调色（品牌皮肤可与主按钮主色解耦，如 Firefly 黄主色配紫交互色）。 |
| `color-content-accent`     | `sys-color-accent`          | 普通表面上的交互强调文字、激活态标签与同色描边。                                                                |
| `color-content-on-action`  | `sys-color-content-on-dark` | `color-action-primary` 实心主操作表面上的反差文字与图标。                                                       |
| `color-content-on-accent`  | `sys-color-content-on-dark` | `color-accent` 实心强调表面上的反差文字与图标。                                                                 |
| `color-status-info`        | `color-info`                | 信息态实心填充与状态强调。                                                                                      |
| `color-status-success`     | `color-success`             | 成功态实心填充与状态强调。                                                                                      |
| `color-status-warning`     | `color-warning`             | 警告态实心填充与状态强调。                                                                                      |
| `color-status-danger`      | `color-danger`              | 危险态实心填充与状态强调。                                                                                      |
| `color-state-hover`        | `color-fill-2`              | 中性控件在支持悬停设备上的 hover 表面。                                                                         |
| `color-state-selected`     | `color-primary-light-1`     | 选中项的浅品牌色填充表面。                                                                                      |

### 间距、圆角、排版、动效、层级与控件密度

| 类别       | System 变量后缀与默认值                                                                                                   | 用途说明                                                                                   |
| ---------- | ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| 间距       | `space-1…8`：`2 / 4 / 6 / 8 / 12 / 16 / 20 / 24px`                                                                        | 组件内边距与组合间距的基础节奏。                                                           |
| 圆角       | `radius-sm / md / lg / pill`：`2 / 4 / 8 / 999px`                                                                         | 控件、面板与胶囊圆角；纯圆形（`50%`）归属组件自身几何。                                    |
| 字体族     | `font-family`：`initial`                                                                                                  | 全局品牌字体入口；未配置时回退至宿主默认字体栈。                                           |
| 字号       | `font-size-xs / sm / md / lg / xl`：`12 / 13 / 14 / 16 / 18px`                                                            | 跨组件可复用的文本字号阶梯。                                                               |
| 字重       | `font-weight-regular / medium / semibold`：`400 / 500 / 600`                                                              | 常规、中等强调与强强调字重。                                                               |
| 动效       | `motion-duration-fast / standard / slow`：`120 / 180 / 240ms`<br>`motion-easing-standard`：`cubic-bezier(0.4, 0, 0.2, 1)` | 状态反馈与表面过渡基准；在 `prefers-reduced-motion: reduce` 下应关闭非必要过渡与循环动画。 |
| 层级       | `layer-behind / base / raised`：`-1 / 0 / 1`<br>`layer-popup / modal`：映射各端浮层与模态层级                             | 表达相对堆叠语义，不强求两端使用相同的绝对 `z-index` 数值。                                |
| 描边与阴影 | `border-width`：`1px`<br>`shadow-sm / md / lg`：三档标准投影<br>`backdrop-filter-popup`：`none`                           | 控件与浮层描边基准、卡片与弹出层高度投影及可选毛玻璃滤镜。                                 |
| 焦点环     | `focus-ring-width / offset`：`2px / 2px`<br>`focus-ring-color`：`color-mix(in srgb, sys-color-accent 45%, transparent)`   | 键盘 `:focus-visible` 焦点指示环宽度、偏移与强调色。                                       |
| 控件高度   | `control-height-xs / sm / md / lg / xl`<br>`control-touch-target`：`44px`                                                 | 按平台密度区分：Cedar 为 `28 / 32 / 36 / 40 / 44px`，Maple 为 `44 / 48 / 52 / 56 / 60px`。 |

### 共享组件原型（Archetype Tokens）

除基础颜色与刻度外，System 层还提供面向**跨组件解剖结构**的共享原型变量（定义于 `tokens/03-archetype.json`）。公开浮层／选择器组件以及 `src/_components/` 下的私有共享子组件（如 `field-presentation`、`selected-options`、`temporal-panel`）均默认消费这组原型变量。

当主题或业务需要全局统一所有弹出面板、下拉选项或表单控件的外观时，**只需在 `ThemeProvider` 中覆盖 1 个共享原型变量即可全局联动**，无需逐个组件重复配置，也严禁覆盖 `--{p}-internal-*` 内部寄存器：

| 原型分组                 | System 变量后缀              | 默认映射（省略平台前缀）   | 联动范围与用途                                                |
| ------------------------ | ---------------------------- | -------------------------- | ------------------------------------------------------------- |
| 表单控件外壳（Control）  | `control-radius`             | `sys-radius-md`            | 输入框、选择器触发器及已选项编辑标签等表单控件基础圆角。      |
| 表单控件外壳（Control）  | `control-border-width`       | `sys-border-width`         | 表单控件与选择触发器的统一描边宽度。                          |
| 弹出面板（Popup）        | `popup-radius`               | `sys-radius-md`            | 下拉弹层、Popover、级联／多选已选项面板及选择器浮层共享圆角。 |
| 弹出面板（Popup）        | `popup-border-color`         | `sys-color-border-subtle`  | 各类弹出面板与内部字段展开浮层的描边颜色。                    |
| 弹出面板（Popup）        | `popup-border-width`         | `sys-border-width`         | 各类弹出面板的描边宽度。                                      |
| 弹出面板（Popup）        | `popup-shadow`               | `sys-shadow-md`            | 下拉框、选择器浮层与内部展开编辑面板的统一阴影。              |
| 列表选项（Option）       | `option-radius`              | `sys-radius-sm`            | 下拉菜单项、已选项条目、日期／时间格等可选项圆角。            |
| 列表选项（Option）       | `option-background-hover`    | `sys-color-state-hover`    | 列表选项与内部编辑项的悬停反馈底色。                          |
| 列表选项（Option）       | `option-background-selected` | `sys-color-state-selected` | 列表已选项、激活条目与选中摘要的填充底色。                    |
| 卡片容器（Surface Card） | `surface-card-radius`        | `sys-radius-md`            | Card、折叠面板等承载型容器圆角。                              |
| 卡片容器（Surface Card） | `surface-card-border-color`  | `sys-color-border-default` | 承载型卡片容器默认边框色。                                    |
| 卡片容器（Surface Card） | `surface-card-border-width`  | `sys-border-width`         | 承载型卡片容器默认边框宽度。                                  |
| 卡片容器（Surface Card） | `surface-card-shadow`        | `none`                     | 承载型卡片容器默认阴影。                                      |

### 圆角、几何形状（`shape`）与皮肤正交分层

组件圆角采用**三层正交解耦**设计，确保多品牌皮肤切换与局部几何语义互不干扰：

1. **第一层：皮肤默认圆角（System / Component Token）**
   - 全局及组件默认圆角由 `--{p}-sys-radius-sm / md / lg / pill` 与组件公开圆角变量（如 `--{p}-button-border-radius`、`--{p}-tag-border-radius`、`--{p}-search-field-radius`）承载。
   - 桌面与移动端的平台默认圆角差异（例如桌面 `Search` 默认 `sys-radius-md`、移动 `Search` 默认 `sys-radius-pill`）以及品牌皮肤（如 Maple `Themes.firefly` 默认胶囊主按钮）统一写在 CSS Token 默认值中，组件 JS `shape` 默认值始终保持 `'default'`。
2. **第二层：局部几何语义覆写（`shape` 属性）**
   - 控件通过语义枚举 `shape`（`Button` 为 `'default' | 'rounded' | 'pill' | 'circle'`；`ButtonGroup`、`Tag`、`Search` 为 `'default' | 'rounded' | 'pill'`）表达单实例几何形态。
   - `'default'` 跟随当前皮肤 Token；显式传入 `'rounded'`、`'pill'` 或 `'circle'` 时支持**双向覆写**（即使在默认胶囊皮肤下，也可通过 `shape="rounded"` 局部切回常规圆角矩形）。
3. **第三层：视觉层级正交（`variant` 属性）**
   - `variant`（如 `default / standard / outline / tonal / text`）仅控制填充、描边与底色层级，绝不夹带外轮廓圆角，避免笛卡尔积爆炸。

## 组件 Token 命名与状态优先级

公开组件 Token 推荐顺序为：`--{p}-{component}-{part?}-{variant/status/size?}-{state?}-{property}`，省略无关维度，属性名对应实际 CSS 职责（如 `background`、`text-color`、`border-color`、`padding`）。

| 维度       | 适用条件                       | 示例                                                                           |
| ---------- | ------------------------------ | ------------------------------------------------------------------------------ |
| `part`     | 组件包含多个可独立定制的子部位 | `dialog-title-text-color`、`card-close-button-background`                      |
| `variant`  | 互斥的视觉变体                 | `field-variant-filled-background`                                              |
| `status`   | 语义状态分支                   | `dialog-status-danger-color`                                                   |
| `size`     | 尺寸档位覆盖                   | `card-size-sm-title-font-size`                                                 |
| `state`    | 交互或可用性状态               | `hover`、`focus-visible`、`active`、`disabled`、`loading`、`selected`、`error` |
| `property` | 终端生效的 CSS 属性职责        | `background`、`border-color`、`text-color`、`gap`                              |

状态叠加必须由明确的选择器优先级保证，不能依赖样式书写顺序：

- `disabled` / `readonly` 优先于交互反馈，禁用态不展示 `hover`、`active` 或错误强调。
- `filled` 输入外壳遵循默认 `fill-1` → 悬停 `fill-2` → 聚焦 `fill-3` 递进，同时悬停与聚焦时以聚焦态为准。
- `focus` 用于输入或容器聚焦反馈，`focus-visible` 专用于键盘可见焦点指示，不混用命名。

## 作用域、局部主题与 Teleport 边界

CSS 自定义属性中的 `var()` 在**声明所在节点**完成解析，随后再向后代继承。若组件变量在 `:root` 中定义为 `var(--{p}-sys-...)`，仅在某个业务子节点覆盖 `--{p}-sys-*`，不会让子节点自动重新计算从 `:root` 继承来的组件变量值。

| 定制场景                                                    | 正确做法                                                                                                                                                                                               |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 全局或局部切换亮／暗／品牌主题                              | 使用 `ThemeProvider` 并传入 `theme`（显式主题边界会重建 palette、system 与已加载组件的变量别名，支持嵌套）。                                                                                           |
| 定向修改单个或局部组件                                      | 通过 `ThemeProvider` 的 `style-vars` 或在组件真实 DOM 祖先上覆盖对应的**公开 Component Token**。                                                                                                       |
| 局部修改 System 色并联动组件                                | 使用显式 `ThemeProvider` 主题，或在同一局部宿主同时重新声明需要联动的 Component Token。                                                                                                                |
| Teleport 弹层（Dialog / Drawer / Popup / Tooltip / Select） | 库内声明式弹层会自动继承所属 `ThemeProvider` 上下文；若通过原生 CSS 选择器覆盖，样式必须挂在弹层**实际挂载的 DOM 祖先**（如 `popup-container` 目标）或使用组件提供的 `popup-style` / `overlay-style`。 |
| 面板与遮罩分别定制                                          | 模态面板与遮罩（backdrop）通常为兄弟节点，面板样式不会向遮罩传递；共同覆盖需置于共同宿主，或分别使用面板样式属性与 `overlay-style`。                                                                   |

覆盖任意背景色时，调用方需成对检查标题、正文、图标、描边与交互态的前景对比度；`content-on-dark` 与 `content-on-bright` 仅适用于明暗已确认的配对背景。

## 跨端契约与维护规范

1. **集中声明与真实消费**：组件公开默认值统一在所属 `style/token.less` 声明，主样式只消费变量。所有公开变量必须能够沿 `var()` 引用链到达真实 CSS 属性，或具备可执行运行时消费路径；无消费的变量应直接清理，不保留无效别名。
2. **名称契约对齐**：共享组件的公开变量后缀与 System 变量名由 `theme-contract.json` 统一约束；平台专属组件或确有结构差异的单端扩展须登记在 `platformExtensions` 中。
3. **同步组件变量表与契约审计目录**：新增、删除或重命名公开变量时，须同步更新源码、契约、双语组件文档底部的 `CSS Variables` 表（运行 `node bin/component-css-docs.mjs --write` 同步）以及内部契约审计目录（运行 `node bin/token-catalog.mjs --write` 更新 `audits/token-catalog/`，`--check` 校验一致性）。
