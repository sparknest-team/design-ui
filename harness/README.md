# Eval Harness（AI 编码评测脚手架）

这是一个**评测 AI 执行器的脚手架**（用于在固定真实工程任务上量化换执行器、换模型或改 `AGENTS.md` 前后的工程质量变化），**不是给产品代码或 CI 发布用的门禁**。

评测运行器源码位于 `bin/eval-harness.mjs`（零第三方依赖，仅使用 `node:` 内置模块），并通过 `@sparknest/ui-build-vue` 的 `ui-build-check eval` 子命令随 npm 包发布，方便其他仓库无需 clone `design-ui` 即可直接调用。

## 与仓库门禁的区别

| 维度       | 仓库门禁（`check:*` / CI）                         | Eval Harness（`ui-build-check eval`）                                               |
| ---------- | -------------------------------------------------- | ----------------------------------------------------------------------------------- |
| 评测对象   | **门禁评代码**：判断当前提交是否满足合入与发布标准 | **harness 评模型/执行器**：量化不同 AI 执行器、模型或提示词在固定题集上的表现       |
| 输入基线   | 当前分支最新工作区 / PR diff                       | 每个任务锁定的历史 `base` commit（通过独立 `git worktree` 隔离）                    |
| 判定输出   | 二元通过 / 阻断合并（exit 0 / non-zero）           | 按权重汇总的连续得分（`0% ~ 100%`）、分项耗时、diff 统计与 JSON 评测报告            |
| 副作用策略 | 在工作区或 CI 容器直接检查                         | 只读目标仓库主工作区，在临时 worktree 中执行并在结束后自动清理，不自动 commit/merge |

## 使用方式

### 1. 本地（未发布，在 `design-ui` 根目录运行）

```bash
# 1. 列出所有评测题目
node bin/eval-harness.mjs --list

# 2. 跑单道题（可传 --executor none 仅验证基线判分链路，或 --dry-run 预览命令，或 --keep 保留 worktree）
node bin/eval-harness.mjs --task cedar-T01 --executor agy --model gemini-4-carbon-medium

# 3. 跑全量题集并生成汇总报告
node bin/eval-harness.mjs --all --executor codex
```

### 2. 已安装 `@sparknest/ui-build-vue` 依赖的其他仓

> 若使用的是本地 link / 未发布的 `design-ui`，需先在 `design-ui` 根目录运行 `node scripts/pack-quality.mjs ui-build` 生成 `packages/ui-build/quality/`；若已安装 npm 发布的包则可直接使用。

```bash
# 1. 指定题目目录列出评测题目
pnpm exec ui-build-check eval --tasks <path> --list

# 2. 自定义题目、执行器配置、报告输出与目标仓父目录运行评测
HARNESS_PROXY=http://127.0.0.1:7897 pnpm exec ui-build-check eval \
  --tasks ./eval/tasks \
  --executors ./eval/executors.json \
  --reports ./eval/reports \
  --repos .. \
  --task cedar-T01 \
  --executor agy
```

## 路径与环境变量参数说明

| 参数 / 环境变量      | 默认值                         | 说明                                                                                                                                                                                                                                                |
| -------------------- | ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--tasks <dir>`      | `<cwd>/harness/tasks`          | 评测题目 JSON 所在目录（夹具 `fixtures/` 默认相对该目录的父目录解析）                                                                                                                                                                               |
| `--executors <file>` | `<cwd>/harness/executors.json` | 执行器配置文件路径                                                                                                                                                                                                                                  |
| `--reports <dir>`    | `<cwd>/harness/reports`        | 评测 JSON 报告与执行器日志输出目录                                                                                                                                                                                                                  |
| `--repos <dir>`      | `<cwd>/..`                     | 目标仓库（如 `cedar-design-web` / `maple-design-mobile`）所在的父目录，临时 worktree 也会优先建在该目录下                                                                                                                                           |
| `HARNESS_PROXY`      | 未设置                         | 执行器代理地址环境变量：优先读取 `HARNESS_PROXY` 并覆盖 `HTTPS_PROXY` / `HTTP_PROXY`；未设时回退读取 `executors.json` 中已配置的 `env.HTTPS_PROXY` / `env.HTTP_PROXY`；两者都没有则不设代理（传空字符串 `HARNESS_PROXY=""` 可显式禁用配置中的代理） |

其余运行参数：`--list`（列出题目）、`--task <id>`（运行单题）、`--all`（运行全部题目）、`--executor <name>`（指定执行器）、`--model <name>`（覆盖默认模型）、`--dry-run`（仅打印执行步骤不实际调用 AI 与判分）、`--keep`（结束后保留临时 worktree）、`-h` / `--help`（查看帮助）。

## 如何新增一个执行器

执行器全部由 `executors.json`（默认 `<cwd>/harness/executors.json`，可通过 `--executors` 指定）配置驱动，新增执行器**只需修改 `executors.json`，无需修改 `bin/eval-harness.mjs` 代码**：

```json
{
  "my-agent": {
    "bin": "$HOME/.local/bin/my-agent",
    "args": ["run", "--model", "{model}", "--prompt", "{prompt}"],
    "env": { "HOME_REAL": "$HOME" },
    "pathPrepend": ["$HOME/.local/bin"],
    "defaultModel": "my-default-model"
  },
  "none": { "bin": null }
}
```

- `bin`（string | null）：可执行文件路径或命令名；为 `null`（如 `none`）时跳过 AI 执行，仅做夹具注入与基线判分。
- `args`（string[]）：进程参数数组。运行器以数组形式 `spawn`（不使用 `shell: true`），避免提示词中的引号与换行被 shell 拆解；支持 `{prompt}` 与 `{model}` 占位符替换。
- `env`（object）：附加到 `process.env` 上的环境变量（其中的 `HTTPS_PROXY` / `HTTP_PROXY` 可被运行时环境变量 `HARNESS_PROXY` 覆盖；若均未配置则不设代理）。
- `pathPrepend`（string[]）：前置拼入 `PATH` 的目录列表。
- `defaultModel`（string）：未传 `--model` 时使用的默认模型名（当 `executor=none` 或 `bin=null` 时，报告中的模型名固定为 `baseline`）。
- `$HOME` / `${HOME}` 展开：`bin`、`pathPrepend`、`env` 值及 `HARNESS_PROXY` 中的 `$HOME` / `${HOME}` 会在运行时自动展开为 `os.homedir()`，跨机器无需改配置。

## 如何新增一道题

在 `--tasks` 目录（默认 `harness/tasks/`）下新增一个 `<repo>-T<编号>-<slug>.json` 文件，无需修改 `bin/eval-harness.mjs` 即可被 `--list` / `--task` / `--all` 自动发现。

### Task JSON 字段说明

```json
{
  "id": "cedar-T01",
  "title": "日期范围面板视图切换按钮应显示已选日期与时间",
  "repo": "cedar-design-web",
  "base": "ed1672a1",
  "weight": 3,
  "prompt": "任务描述，替换执行器 args 中的 {prompt}",
  "fixtures": [
    {
      "from": "fixtures/cedar-T01/range-grouping.spec.js",
      "to": "packages/ui/src/date-range/__tests__/range-grouping.spec.js"
    }
  ],
  "judges": [
    {
      "name": "fixture-unit",
      "type": "cmd",
      "cmd": "pnpm --filter @cedar-design/ui-vue exec vitest run src/date-range --reporter=dot",
      "weight": 5,
      "timeout": 240
    },
    { "name": "build", "type": "cmd", "cmd": "pnpm build:lib", "weight": 1, "timeout": 300 }
  ]
}
```

- `id`（string）：题目唯一标识，供 `--task <id>` 指定。
- `title`（string）：题目简短标题，展示在终端汇总表与 JSON 报告中。
- `repo`（string）：目标仓库目录名（位于 `--repos` 指定父目录下，如 `cedar-design-web`、`maple-design-mobile`）。
- `base`（string）：建立隔离 worktree 时检出的固定基线 commit hash。
- `weight`（number）：该题在多题汇总总分中的题目权重。
- `prompt`（string）：传给 AI 执行器 `{prompt}` 占位符的完整任务指令。
- `fixtures`（array，可选）：回归测试夹具列表（详见下节「`fixtures` 字段语义」）。
- `judges`（array）：判分项列表，单题得分 = `通过项 weight 之和 / 全部项 weight 之和`。支持三种 `type`：
  - `cmd`：在 worktree 根目录执行仓库已有命令（`cmd`），进程退出码为 `0` 记 pass；支持 `timeout`（秒，超时记 fail 并记录原因，不中断后续判分）。
  - `file`：检查相对 worktree 根的路径（`path`）是否存在，存在记 pass。
  - `diff`：统计 AI 改动文件数（含已跟踪修改与新增未跟踪文件），条数 `>= min_files` 记 pass。

### `fixtures` 字段语义

真实历史故障的回归测试往往随修复 commit 一并提交，在故障基线 `base` commit 上尚不存在这些断言。`fixtures` 用于将修复后的回归测试注入到待判分的 worktree 中，从而保证「基线必失败、修对才通过」：

- **执行时机**：在**执行器退出了之后、开始执行 `judges` 判分之前**（且在采集 AI `git diff` 统计之后，因此注入夹具不会污染 AI 改动文件数统计）。
- **路径规则**：每项 `{ "from": "...", "to": "..." }` 中，`from` 默认相对 `--tasks` 的父目录（如 `harness/`）解析（复制 `<tasksParent>/<from>`），`to` 相对临时 worktree 根目录解析（写入 `<worktree>/<to>`，若同名文件已存在则直接覆盖）。

## 报告字段说明

每次非 `--dry-run` 执行后，会在 `<reports>/<ts>-<executor>-<model>.json`（默认 `harness/reports/`）生成脱敏后的评测报告（当 `executor=none` 时 `<model>` 为 `baseline`）：

- **顶层汇总字段**：
  - `generatedAt`（string）：报告生成 ISO 时间戳。
  - `executor`（string）：本次运行的执行器名称（对应 `executors.json` 中的键）。
  - `executorVersion`（string）：执行器退出后运行 `<bin> --version` 取到的首行版本号；命令失败记为 `unknown`，`bin` 为 `null`（如 `none`）时记为 `none`。
  - `model`（string）：实际使用的模型标识（基线模式为 `baseline`）。
  - `score`（number）：按每道题 `task.weight` 加权归一化后的总得分，范围 `0 ~ 1`。
  - `maxScore`（number）：归一化满分基准，固定为 `1`。
  - `weightedScore`（number）：未归一化的加权得分和（`sum(task.score * task.weight)`）。
  - `totalTaskWeight`（number）：本次所跑题目的 `task.weight` 总和。
  - `totalDurationMs`（number）：本次运行的总墙钟耗时（毫秒）。
  - `tasks`（array）：逐题明细数组。
- **单题明细字段（`tasks[]`）**：
  - `id` / `title` / `repo` / `base` / `weight`：题目元数据。
  - `score` / `passedWeight` / `totalWeight`：单题归一化得分（`0 ~ 1`）及判分项通过权重分子/分母。
  - `durationMs` / `judgeDurationMs`：单题总耗时与纯判分阶段耗时（毫秒）。
  - `executorRun`：执行器子进程的退出码、是否超时、耗时与日志路径（`none` 模式下为 `null`）。
  - `fixtures`：本题实际注入到 worktree 的夹具文件列表（`[{ from, to }]`）。
  - `diff`：执行器改动统计（`stat`、`summary`、`filesChanged`、`insertions`、`deletions`、`files`）。
  - `judges`：每条 judge 的 `name`、`type`、`weight`、`pass`、`durationMs` 与失败 `reason`。

## 注意事项

1. **`base` commit 必须固定**：每道题必须锁定具体的历史 commit SHA，切勿填写 `HEAD` 或分支名，否则仓库演进后基线漂移会导致不同批次的评测分数不可横向对比。
2. **judge 尽量选单项快命令**：优先限定到目标组件或单项检查（例如单组件 `vitest run src/date-range` 仅数秒，而跑全量单测约 `2min`），缩短评测反馈周期并减少无关噪音。
3. **报告不提交密钥与敏感信息**：生成的报告与日志位于 `--reports` 目录（默认 `harness/reports/` 已被 git 忽略），运行器会自动脱敏常见令牌、密钥与 IP；任何情况下严禁将包含真实密钥、Token 或内网 IP 的报告提交入库。
