# @sparknest/vuepress-plugins-vue

## 1.10.0

No changes in this release.

## 1.9.2

### Patch Changes

- [#77](https://github.com/sparknest-team/design-ui/pull/77) [`8f76d58`](https://github.com/sparknest-team/design-ui/commit/8f76d583466c01c9d40b88694299b483828f6aa1) Thanks [@sparknest-team](https://github.com/sparknest-team)! - 修复生产文档并发客户端与 SSR 构建共用插件实例时的竞态条件，避免跳过输出 `__demo-sources/*.json` 示例源码资源。

## 1.9.1

### Patch Changes

- [#75](https://github.com/sparknest-team/design-ui/pull/75) [`9a6954d`](https://github.com/sparknest-team/design-ui/commit/9a6954d8329390ef0e7c8e2127f5688a0fb1c557) Thanks [@sparknest-team](https://github.com/sparknest-team)! - Serve browser regression snapshots with the built documentation base path and keep the component matrix focused on rendering and source coverage. The navigation gate retains its targeted interaction checks.

## 1.9.0

### Minor Changes

- [#73](https://github.com/sparknest-team/design-ui/pull/73) [`a6ff31a`](https://github.com/sparknest-team/design-ui/commit/a6ff31a58dc61063dd003fe8cfb15e4004b71db8) Thanks [@sparknest-team](https://github.com/sparknest-team)! - 为 Cedar 和 Maple 的示例源码工具栏增加在线编辑入口，保留当前语言的源码和多文件示例的相对目录。

## 1.8.4

### Patch Changes

- [#70](https://github.com/sparknest-team/design-ui/pull/70) [`5fa88d5`](https://github.com/sparknest-team/design-ui/commit/5fa88d5abc6f3e56de18ec0bfb52f74b556cd04c) Thanks [@sparknest-team](https://github.com/sparknest-team)! - 检查独立维护的中英文组件文档和对应示例。

## 1.8.3

### Patch Changes

- [`0a0f265`](https://github.com/sparknest-team/design-ui/commit/0a0f26509e5dd003bc105b68a6815cad5fc8b295) Thanks [@sparknest-team](https://github.com/sparknest-team)! - Validate authored component documentation and local examples without requiring a shared demo manifest or translation dictionary in consumer quality checks.

## 1.8.2

### Patch Changes

- [#63](https://github.com/sparknest-team/design-ui/pull/63) [`86c00ee`](https://github.com/sparknest-team/design-ui/commit/86c00ee137a0770568687c406bba8609a2acc087) Thanks [@sparknest-team](https://github.com/sparknest-team)! - Run component checks with a saved theme preference and validate demo source text independently of syntax highlighting.

## 1.8.1

No changes in this release.

## 1.8.0

### Minor Changes

- [#59](https://github.com/sparknest-team/design-ui/pull/59) [`bcca9c5`](https://github.com/sparknest-team/design-ui/commit/bcca9c5b2796ae0ecb23a5ba296c389cfd6e010f) Thanks [@sparknest-team](https://github.com/sparknest-team)! - Ship repository checks, browser regression helpers and documentation catalogs for independent Cedar and Maple installations.

## 1.7.2

No changes in this release.

## 1.7.1

No changes in this release.

## 1.7.0

No changes in this release.

## 1.6.1

### Patch Changes

- [#48](https://github.com/sparknest-team/design-ui/pull/48) [`0608500`](https://github.com/sparknest-team/design-ui/commit/0608500928979c915b4d36c3efae905ad9963f6a) Thanks [@sparknest-team](https://github.com/sparknest-team)! - 放宽 vuepress 相关依赖与 peer 范围：`@vuepress/core`、`vuepress`、`vue-router`、`vue`、`prismjs` 由精确版本改为 `^` 范围，下限保持不变。避免使用方版本稍有差异就报 unmet peer，也便于后续跟进 vuepress 2.0.0-rc 系列小版本。

  `@sparknest/ui-doc-preview-vue` 与 `@sparknest/ui-build-vue` 的 `vue` 开发依赖同步改为 `^3.5.46`（不进发布产物）。

## 1.6.0

No changes in this release.

## 1.5.0

No changes in this release.

## 1.0.1

### Patch Changes

- [#36](https://github.com/sparknest-team/design-ui/pull/36) [`256e935`](https://github.com/sparknest-team/design-ui/commit/256e93571db93bbb6f9eeea79a4be850334de972) Thanks [@sparknest-team](https://github.com/sparknest-team)! - Expose shared VuePress demos, iframe previews, scroll anchors and documentation generation. Export the declaration helpers used by library and icon builds and the shared documentation navbar.
