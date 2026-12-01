# 提交、PR 与版本日志

## 日常开发

三个仓库都使用功能分支，提交推送后创建 PR，目标分支为 `main`。

```sh
git switch -c feat/my-change
pnpm hooks:install
# 编辑代码；仅暂存本次任务的文件
git add <files>
git commit -m "feat(component): describe the user-visible change"
git push -u origin HEAD
gh pr create --base main
```

安装依赖时自动安装 `.githooks`；已有工作区运行一次 `pnpm hooks:install`。本地 pre-commit 仅检查暂存内容的空白、冲突标记与 JSON 语法，commit-msg 验证 Conventional Commits。它不运行 ESLint、Prettier、类型检查、测试或构建，也不改写暂存/未暂存文件。针对性开发验证可按需要执行；单纯提交推送不重复跑完整 quality。pre-push 拒绝直接推送 main/master。

design-ui 的 PR Quality 在独立检出中运行 `pnpm quality`，校验本仓库的共享包、构建工具和发布元数据。

颜色对比度不足按用户约定仅输出 advisory，不自动改配色，也不阻断合并；CSS 解析、变量映射及其他质量检查仍为硬门禁。策略见 `standards/contrast-policy.md`。

## Changesets

用户可感知的变更运行 `pnpm changeset`，选择受影响包及 patch/minor/major，描述使用方看到的行为变化。仅文档/基础设施且不需要发包时运行 `pnpm changeset --empty`。PR CI 执行 `changeset status --since=origin/main`；Changesets 生成的版本 PR 不再要求新增 changeset。

合并 main 后，Release workflow 自动创建或更新 `changeset-release/main` 版本 PR，更新包版本、`CHANGELOG.md` 和锁文件；不修改 main 的版本，不自动合并，也不自动发布 npm。版本 PR 同样需要 Quality 通过；工作流通过 workflow_dispatch 显式触发机器人 PR 的校验，避免默认 GITHUB_TOKEN 不能触发 pull_request 工作流的问题。

版本 PR 使用 Changesets 的最终计划检查主版本，包括因包依赖联动产生的升级。只有 patch 和 minor 时按现有流程处理。计划包含跨主版本升级时，自动流程会列出相关包并停止。维护者核对计划后，在 GitHub Actions 的 Release 页面选择 main，勾选 “Confirm major release for this main commit” 再运行。确认仅对本次手动运行的提交生效。

Publish 在目标 main 提交上重新运行本仓库的质量闸门，通过后执行发布。

## 合并 PR

合并统一使用：

```sh
pnpm pr:merge <PR编号>
```

命令核对最新 Quality 的成功状态和实际测试的 merge SHA，再使用当前 head SHA 执行 Squash merge。

## GitHub 配置

- Actions → General → Workflow permissions 的 “Allow GitHub Actions to create and approve pull requests” 开关是自动版本 PR 的前置条件。工作流只创建 PR，不提交 approve review。GitHub 将创建和审批能力合并在同一个设置项里；启用前需仓库所有者确认。所有 workflow 显式声明各自所需的最小权限，完整 Quality 只读。
- 建议 main 的分支保护要求 PR 与成功的 `quality` 检查、最新基线，关闭直接推送与 force push；仓库合并方式使用 Squash。
- 当前 GitHub 套餐对这些私有仓库的分支保护 API 返回 403，要求升级 Pro 或公开仓库。在套餐支持并配置好保护前，本地 pre-push 和 `pr:merge` 只是团队约定，不能阻止网页端或其他客户端直接合并/推送。不得声称服务端保护已经生效。无需为此公开源码。
- 启用服务端保护后仍保留相同 Quality gate；无需修改完整检查入口。

本次迁移只修改交付流程，不触发 npm 发布；已有业务改动保持独立。
