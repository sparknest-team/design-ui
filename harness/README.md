# Eval Harness（AI 编码评测脚手架）

这是一个**评测 AI 执行器的脚手架**（用于在固定真实工程任务上量化换执行器、换模型或改 `AGENTS.md` 前后的工程质量变化），**不是给产品代码或 CI 发布用的门禁**。

## 与仓库门禁的区别

| 维度 | 仓库门禁（`check:*` / CI） | Eval Harness（`harness/`） |
| --- | --- | --- |
| 评测对象 | **门禁评代码**：判断当前提交是否满足合入与发布标准 | **harness 评模型/执行器**：量化不同 AI 执行器、模型或提示词在固定题集上的表现 |
| 输入基线 | 当前分支最新工作区 / PR diff | 每个任务锁定的历史 `base` commit（通过独立 `git worktree` 隔离） |
| 判定输出 | 二元通过 / 阻断合并（exit 0 / non-zero） | 按权重汇总的连续得分（`0% ~ 100%`）、分项耗时、diff 统计与 JSON 评测报告 |
| 副作用策略 | 在工作区或 CI 容器直接检查 | 只读兄弟仓库主工作区，在临时 worktree 中执行并在结束后自动清理，不自动 commit/merge |

## 使用命令

```bash
# 1. 列出所有评测题目
node harness/run.mjs --list

# 2. 跑单道题（可传 --executor none 仅验证基线判分链路，或 --dry-run 预览命令，或 --keep 保留 worktree）
node harness/run.mjs --task cedar-T02 --executor agy --model gemini-4-carbon-medium

# 3. 跑全量题集并生成汇总报告
node harness/run.mjs --all --executor agy
```

## 如何新增一道题

在 `harness/tasks/` 目录下新增一个 `<repo>-T<编号>-<slug>.json` 文件，无需修改 `run.mjs` 即可被 `--list` / `--task` / `--all` 自动发现。

### Task JSON 字段说明

```json
{
  "id": "cedar-T02",
  "title": "给 Slider 增加 showTooltip 属性",
  "repo": "cedar-design-web",
  "base": "3e39233d",
  "weight": 2,
  "prompt": "任务描述，直接作为 agy 的 -p 参数",
  "judges": [
    { "name": "build", "type": "cmd", "cmd": "pnpm build:lib", "weight": 1, "timeout": 300 },
    { "name": "files-touched", "type": "diff", "min_files": 3, "weight": 1 },
    { "name": "props-file", "type": "file", "path": "packages/ui/src/slider/props.ts", "weight": 1 }
  ]
}
```

- `id`（string）：题目唯一标识，供 `--task <id>` 指定。
- `title`（string）：题目简短标题，展示在终端汇总表与 JSON 报告中。
- `repo`（string）：目标兄弟仓库目录名（与 `design-ui` 同级，如 `cedar-design-web`、`maple-design-mobile`）。
- `base`（string）：建立隔离 worktree 时检出的固定基线 commit hash。
- `weight`（number）：该题在多题汇总总分中的题目权重。
- `prompt`（string）：直接传给 AI 执行器 `-p` 的完整任务指令。
- `judges`（array）：判分项列表，单题得分 = `通过项 weight 之和 / 全部项 weight 之和`。支持三种 `type`：
  - `cmd`：在 worktree 根目录执行仓库已有命令（`cmd`），进程退出码为 `0` 记 pass；支持 `timeout`（秒，超时记 fail 并记录原因，不中断后续判分）。
  - `file`：检查相对 worktree 根的路径（`path`）是否存在，存在记 pass。
  - `diff`：统计 AI 改动文件数（含已跟踪修改与新增未跟踪文件），条数 `>= min_files` 记 pass。

## 注意事项

1. **`base` commit 必须固定**：每道题必须锁定具体的历史 commit SHA，切勿填写 `HEAD` 或分支名，否则仓库演进后基线漂移会导致不同批次的评测分数不可横向对比。
2. **judge 尽量选单项快命令**：优先限定到目标组件或单项检查（例如单组件 `vitest run src/slider` 约 `1.7s`，而跑全量单测约 `2min`），缩短评测反馈周期并减少无关噪音。
3. **报告不提交密钥与敏感信息**：生成的报告与日志位于 `harness/reports/`（默认已被 git 忽略），运行器会自动脱敏常见令牌、密钥与 IP；任何情况下严禁将包含真实密钥、Token 或内网 IP 的报告提交入库。
