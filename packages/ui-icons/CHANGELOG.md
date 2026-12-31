# @sparknest/ui-icons-vue

## 1.19.2

No changes in this release.

## 1.19.1

No changes in this release.

## 1.19.0

No changes in this release.

## 1.18.0

No changes in this release.

## 1.17.3

No changes in this release.

## 1.17.2

No changes in this release.

## 1.17.1

No changes in this release.

## 1.17.0

No changes in this release.

## 1.16.4

No changes in this release.

## 1.16.3

No changes in this release.

## 1.16.2

No changes in this release.

## 1.16.1

No changes in this release.

## 1.16.0

No changes in this release.

## 1.15.0

No changes in this release.

## 1.14.1

No changes in this release.

## 1.14.0

No changes in this release.

## 1.13.0

No changes in this release.

## 1.12.0

No changes in this release.

## 1.11.0

No changes in this release.

## 1.10.0

No changes in this release.

## 1.9.2

No changes in this release.

## 1.9.1

No changes in this release.

## 1.9.0

No changes in this release.

## 1.8.4

No changes in this release.

## 1.8.3

No changes in this release.

## 1.8.2

No changes in this release.

## 1.8.1

No changes in this release.

## 1.8.0

No changes in this release.

## 1.7.2

No changes in this release.

## 1.7.1

No changes in this release.

## 1.7.0

No changes in this release.

## 1.6.1

No changes in this release.

## 1.6.0

No changes in this release.

## 1.5.0

No changes in this release.

## 1.4.4

No changes in this release.

## 1.4.3

## 1.4.2

## 1.4.1

### Patch Changes

- chore(release): 全仓版本号统一（fixed 组），未变更包同步升版

## 1.3.1

### Patch Changes

- [#13](https://github.com/sparknest-team/design-ui/pull/13) [`730b5cf`](https://github.com/sparknest-team/design-ui/commit/730b5cf93ffe6bf1e6ff3a4e6602470aa6c34d9a) Thanks [@sparknest-team](https://github.com/sparknest-team)! - 生成的图标 `index.ts` 改用非空断言注册组件名：`app.component(_Icon.name!, _Icon)`。

  - 模板里 `defineOptions({ name })` 已经保证运行时有名字，但 `DefineComponent.name` 的类型是
    `string | undefined`。TypeScript 5.9 收紧了这个推理，下游（maple）用 TS 5.9 重新生成 377 个图标后，
    `packages/icons` 的 `vue-tsc` 编译直接报 377 处 `TS2345: Argument of type 'string | undefined' is not
assignable to parameter of type 'string'`，`build:lib` 整体失败
  - cedar 的独立生成器早就是这个写法（`_${exportName}.name!`），本次把 design-ui 的共享模板与它对齐
  - 只是类型断言，运行时行为不变，产物 JS 不变

## 1.2.0

### Minor Changes

- [#7](https://github.com/sparknest-team/design-ui/pull/7) [`e94be5f`](https://github.com/sparknest-team/design-ui/commit/e94be5fb367fa40e841c622a6bd70a0948bdff11) Thanks [@sparknest-team](https://github.com/sparknest-team)! - Release the public packages together at 1.2.0 so applications can install matching versions.
