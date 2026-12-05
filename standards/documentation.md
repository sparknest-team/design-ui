# 文档

公开组件文档至少包含：用途、何时不使用、示例、Props、Emits、Slots、Expose、Token、键盘操作和可访问性说明。公共类型和默认值应从源码生成，避免手工表格漂移。

API 变更必须同步中英文文档；暂未提供英文时应在组件元数据中显式登记，而不是静默缺失。

生成的长 Token/API 表格应在自身容器内横向滚动，不能撑宽整个文档页面；至少在常规桌面和窄桌面窗口验收。源码一致性、Markdown 编译与生产页面布局是不同检查，不能互相替代。

文档站断点属于站点布局，不作为组件公开 Token。Maple 在 1200px 以下将预览排到正文下方，768px 以下使用非模态的可展开目录；语言切换始终可用。目录按钮需提供 aria-expanded / aria-controls，Escape 返回按钮，选页后焦点进入正文；长表横向滚动不能依赖整页裁剪。桌面浏览器的小窗口测试不能记为触屏真机验收。

## 站点与示例多语言

- 统一语言标识为 `zh-CN`、`en-US`。URL 是当前语言的依据；切换保留当前组件，刷新和浏览器前进后退应保持 URL 对应语言。
- Cedar 使用 VuePress 原生 `locales`：中文 `/`、英文 `/en/`；英文组件文档放在同目录 `README.en-US.md`，显式声明英文 permalink 和 lang。每份文档的预览与源码展示引用同一份 SFC。示例文案相同时两页共用文件，有翻译时英文页引用对应英文 SFC。
- Maple 的组件文档使用 `/zh-CN/<component>/` 与 `/en-US/<component>/` 路由。站点入口根据路由统一更新全局 Locale。手机入口通过 `@maple-design/cli-vue/demo-language` 的只读 `demoEnglish` 选择与文档相同的示例文件。公开示例直接写对应语言的文案，参考 Section。组件的英文/中文正文仍分别放在 `docs/en-US.md`、`docs/zh-CN.md`。
- 公开示例 SFC 可独立复制使用，直接写当前语言的界面文案和无障碍名称。站点私有词典、语言助手和路由状态仅用于文档站或手机预览入口。
- 平铺双语示例允许 `name.vue` 搭配 `name.en-US.vue`（或显式 `name.zh-CN.vue`）。文档检查按当前语言优先选择对应后缀，再回退无后缀文件；不能要求同一语言正文同时引用两份翻译。既有 `zh-CN/`、`en-US/` 目录形式保持原有优先级。
- 组件内置语言包与站点文案分离，由站点入口根据路由统一切换；iframe 使用显式 language 参数，单独打开也保持语言。
- 无译文时必须明确说明回退语言。Cedar 构建时为缺失英文正文提供同路径回退页；已有英文页面优先。回退页不能宣称正文已翻译。
- 运行 `node design-ui/bin/site-i18n-check.mjs` 与 `node design-ui/bin/same-source-demos-check.mjs` 验证语言回退、标题目录、原生英文页面和示例一致性。

## Demo 单一来源

- 中间预览、移动端预览和“查看源码”必须引用同一份组件目录内 `.vue` 文件，不允许把可执行示例再复制进 Markdown。
- Cedar、Maple 的站点适配器应共同使用 `@sparknest/ui-doc-preview-vue` 的展示外壳，但分别解析本端的 VuePress/Markdown 语法。Maple 已接入；Cedar 现有展示行为保持不变，后续只替换展示外壳，不迁移 Demo 文件。
- Maple 使用 `demo` 文件引用块作为正式格式。尚未拆分的历史页面由适配器读取 `example/index.vue` 生成页面级预览；这是迁移兼容状态，不能等同于逐案例已经单一来源。
- Maple 右侧集合页按 `section[data-demo]` 排列场景，并导入 `example/demos/*.vue`；中间文档按同一顺序渲染一个场景一张卡片。集合页、消息目录和子 Demo 文件都必须加入 Vite watch graph。
- 修改 Demo 文件后，开发服务器必须同时刷新运行预览和源码面板；生产构建必须把引用文件纳入依赖图。

依据：[VuePress I18n](https://vuepress.vuejs.org/guide/i18n.html)、[Hope 主题语言配置](https://theme-hope.vuejs.press/config/theme/i18n.html)。

## 完整的组件英文 API

两种语言均按读者查找功能的位置编排。属性的取值和行为写入对应 Props 行，操作步骤和组合用法放在相关示例旁。事件参数、实例方法、插槽作用域各归所属组件的 API 小节。`## Types` 与 `## CSS Variables` 同级，包含导入示例及供业务使用的类型定义。

组件英文页必须直接包含与中文对应的属性、事件、插槽、方法、类型和配置边界，不用中文 API 链接代替译文。中英文成员名、类型、真实默认值、示例集合及配置对照项必须一致；真实的平台差异保留，不给 Maple 补空的 Cedar-only API。示例中的业务数据及真实默认字符串可以保留原值。

组件的中文和英文 Markdown 分别维护。修改公共 API 时，同时更新两种语言的说明和示例引用。英文示例使用当前页面的文案与可访问名称；两种语言所需代码一致时可以共用同一个 Vue 文件。

在 Cedar 或 Maple 根目录运行 `pnpm check:doc-pipeline`，检查文档配对、API 成员及示例文件。在共享工作区运行 `node --test design-ui/bin/api-documentation-locales.test.mjs`，对照两种语言实际文档的类型和默认值。两项检查均只读取组件文档。

## 组件 CSS Variables 参考

公共组件与功能文档均保留一个 CSS Variables 章节。公共变量表从编译后的声明生成，包含完整名称、默认表达式、选择器条件及消费属性；原有状态职责说明继续维护。无独立外观变量时说明配置入口与组合组件的定制边界，不创建无消费者变量。

在工作区运行 `node design-ui/bin/component-css-docs.mjs --write` 更新中英文组件表，运行同一命令的 `--check` 检查漂移。生成过程拒绝编译错误和未审消费；私有目录与 internal 变量不列入公共契约。两库的 check:style-vars 以及共享 check:token-reference 均执行该门禁。总目录继续由 `node design-ui/bin/token-catalog.mjs --patch` 生成。

覆盖示例应交代实际 DOM 作用域、浮层挂载位置、状态、行内属性优先级及根别名的局部继承边界。新增或删除公共变量时同步消费、双语文档和共享契约。

## 面向组件使用者的内容与层级

组件页面向接入和使用组件的开发者，描述当前配置、交互、API、类型及样式定制。版本变更、旧 API 迁移表、源码治理过程、测试验收记录和内部桥接机制保存在维护文档或 audits 中，不出现在组件页。取消过期异步请求等会影响调用方的行为仍应说明，不因包含“旧请求”“删除数据”等词而删掉有效用法。

CSS Variables 仅包含变量表、覆盖方式及相关颜色、尺寸、动效说明；定位配置、值身份、守卫、事件、插槽和类型定义必须属于相应的用法、API 或 Types 章节。示例分组与主题层级按语义组织，不把文档尾部的新增说明默认归入最后一个章节。

运行 `node design-ui/bin/public-docs-check.mjs --write` 整理文档，移出的内容保存在 audits/evidence。`--check`（默认只读）检查完整文档层级和历史内容残留；组件变量生成与 API 标题规范化均复用相同规则，两库 check:doc-pipeline 在文档编译前执行此门禁。
