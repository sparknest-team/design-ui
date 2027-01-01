# 事件与 v-model

两端统一采用 Vue 事件模型：

- 状态通知使用 `emits`：`click`、`change`、`open`、`close`、`after-close`、`update:modelValue`。
- 需要返回值决定组件后续行为的前置守卫使用 `beforeXxx` Props（如 `beforeChoose`、`beforeClose`、`beforeChange`、`beforeCommit`、`beforeAdd`、`beforeRead`、`beforeUpload`、`beforeRemove`、`beforePreview`、`beforeDownload`，不使用 `onBeforeXxx` 或 `requestChoose`）；托管异步数据传输执行器统一使用 Promise + `AbortSignal` 契约的 `request` Prop（不加 `custom` 前缀，`Upload` 移除裸 XHR `action` / `headers` / `method` / `data` / `name` / `withCredentials` / `isSuccessResponse` 及回调式 `customRequest`，由 `request(file, { signal, onProgress })` 返回的 Promise 自动驱动 `success` / `error` 状态流转与返回 `{ url, thumbnailUrl }` 合并）。
- 同一通知不得同时通过 `onXxx` Prop 和 `emit` 分发。
- 主值使用 `modelValue`/`update:modelValue`（与 React 端 `value` / `onChange` 唯一映射）；具名副受控属性（`open`、`pageSize`、`inputValue`、`pickerValue`、`collapsed`、`size`、`selectedKeys`、`expandedKeys` 等）与 React 端属性名 100% 同名，受控模式严格以 `prop !== undefined` 判定。
- `change` 表示值已提交或完成变化，`input` 仅用于确有逐字符语义的组件。

Button/SplitButton 的 click 使用普通 Emits 通知，支持 async 监听器，但不使用监听器返回值驱动加载。业务通过 loading（SplitButton 通过 buttonProps.loading）控制等待，并在 finally 中恢复；错误处理使用正常的 Vue 事件错误链。基础 Button 不提供 action 或 autoLoading 任务入口。

主值与默认值统一采用 `modelValue` / `defaultValue`，支持普通 `v-model`。Tabs 主值为标签 name，Collapse 为展开项 name 数组，Pagination 为当前页码（从 1 开始），Steps 为当前步骤索引（从 0 开始）。`defaultValue` 仅在创建时初始化非受控状态，不监听后续变化、不在初始化时发更新事件、不回写父级；显式受控值优先。Pagination 的 `pageSize/defaultPageSize`、选择器的 `inputValue/defaultInputValue` 与 `open/defaultOpen` 仍为独立状态。选项对象的 `value/label` 表示身份/展示内容，与组件主值无冲突。

动作菜单、弹层或可打开面板优先使用 open/update:open/defaultOpen，不为统一主值而改成 modelValue。FAB 的 open 表示动作菜单，visible 表示整体显示，openIcon/closedIcon 表示展开/收起图标。Tabs 的 TabPane/TabNav/TabItem 使用必填且同组唯一的 name；Vue key 只用于节点复用，不作为业务标识的后备来源。

主值审查补充：除 Pagination 页码从 1 开始外，Carousel、ImagePreviewGroup、Steps 等位置型组件的模型统一为从 0 开始的 `index`，TabBar 使用子项 name 或从 0 开始的位置索引，FloatingPanel 使用 modelValue/defaultValue 表示 px 停靠高度；这些数值不改成 open。Image 的单一内嵌预览面板也使用 open/defaultOpen。Switch.defaultValue 是实际选项值，不能继续把它当成 boolean 的 defaultChecked。声明式子项业务标识使用 name；数据选项 value/label、行键和文件 uid 保持各自语义。完整范围及具名状态保留理由见 audits/primary-model-naming.md。

### 数据字段、序号与尺寸状态

Tree / TreeSelect 业务节点使用 value/label/children，状态集合使用 selectedValues/checkedValues/halfCheckedValues/expandedValues；声明式子项使用 name，Vue key 与 Table rowKey 保持原有含义。Carousel / ImagePreviewGroup / Steps 对外索引统一从 0 开始，包括模型、方法与事件；渲染与事件参数统一使用 `index`（及 `previousIndex`），默认视觉展示（如步骤圆圈数字与预览页码 `1 / N`）在渲染层做 `index + 1`。FloatingPanel 使用 modelValue/defaultValue/update:modelValue 表示 px 高度，FAB.visible/open 分别控制整体显示和动作菜单展开。

## Explicit loading, before-hook feedback, and dynamic URL resolution

普通通知事件（如 `close`、`change`、`remove`、`preview`、`download`）不读取返回值、不推断 async loading，专供状态同步与无损埋点。需要异步校验或自定义接管默认动作时，统一提供 `beforeXxx` Prop（如 `beforeClose`、`beforeChange`、`beforeRemove`、`beforePreview`、`beforeDownload`，支持 `boolean | void | Promise<boolean | void>`）：业务 loading 与守卫 pending 是两个独立来源，展示取 OR；守卫等待期间禁用对应触发按钮或标记 `aria-busy` 并给出可见反馈；返回 `false` 或 Promise reject 后恢复且不触发后续默认动作与事后通知事件；重置或失活后的旧结果不能写回或清除新等待。

带有效期的私有存储资源（`Image`、`ImagePreview` / `ImagePreviewGroup`、`Upload`、`Avatar`）统一通过 `resolveUrl` Prop 按需返回 `string | undefined | Promise<string | undefined>`（多场景组件通过上下文传入 `action: 'thumbnail' | 'preview' | 'download'`），保持 `src`、`imageUrl` 与 `UploadFileItem.url` / `thumbnailUrl` 为纯字符串：有初始地址时首屏直出，组件在存活及预览弹窗开关期间复用已解析地址，仅在 `<img>` 加载失败（如 403 过期）时自动单次重调 `resolveUrl` 刷新，并在点击下载时实时获取下载地址；无初始地址时媒体展示按需解析、普通附件点击预览/下载时按需解析，并将解析出的真实 `{ url }` 传入 `beforePreview` / `beforeDownload` 及 `preview` / `download` 事件。

组件保留具名职责：字段复用 FieldDecorator 或共享 PendingFeedback；Dialog/Drawer/Popconfirm 的确认/取消使用原有按钮加载属性；没有默认按钮的关闭操作和自定义 footer 使用公共反馈。Upload 的 beforeAdd/beforeRead/beforeUpload/beforeRemove/beforePreview 汇总并发等待，不串行化不同文件。Tabs / TabBar 的 beforeChange 保留不同目标的最后请求优先，同一目标不重复提交。SwipeCell 关闭守卫异常改为 guard-error 通知并恢复；新手势取消旧关闭请求。

保留现有 before 签名和 done 协议，不把普通事件改成函数 Prop。纯布局组件不因统一规则而新增 loading。

## 复合组件内部单向数据流与草稿下沉（跨 Vue / React 同构准则）

组件**对外**暴露给业务调用方的公共 Props 保持 Vue `v-model`（`modelValue` + `update:modelValue`）与 React `value` + `onChange` 双模契约；但**复合组件内部拼装子组件时**，必须以 React 单向数据流（Props down, Events up）为基准同构设计：

1. **禁止内部草稿父子双向受控回环**：凡子组件在弹窗、气泡或局部输入框内高频交互产生未提交草稿（如 `MapSelect` 内的 `Map`、`Map` 内的地址编辑框、`Pagination` 内的 `PageJumper`、`Transfer` 内的重命名弹窗等），且父组件在编辑会话期间不会主动改写草稿、仅在确认/回车/失焦时消费最终值，**严禁**将草稿 state 提升到外层父组件再用 `v-model` / 受控 `value` 倒灌回子组件（避免 React 侧产生外层大组件整树重渲染、`state + useRef` 双轨同步防旧闭包以及受控回环比对）。
2. **统一草稿下沉或非受控单向收集**：草稿状态一律下沉至子组件局部自治，或在挂载时通过 `defaultValue` 单向传入初值、交互期单向回调写入非响应式引用（`useRef` / 普通缓存对象）、确认时通过 `onConfirm` / `onCommit` / `onChange` 一次性上抛。
3. **显式单向受控写法**：父组件确需接管生命周期的状态（如带 `beforeClose` / `beforeCommit` 守卫的弹层 `open`），唯一真源保留在父组件，Vue 侧同样显式写 `:open` + `@update:open` 单向绑定，避免依赖 `v-model:open` + 可写 `computed({ get, set })` 隐式双向代理。
