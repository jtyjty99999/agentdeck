# 07 · 任务看板设计（Task Board）

> 状态：设计完成，待实现
> 日期：2026-12-02
> 关联：[06 复刻路线图](06-replication-roadmap.md)、[05 技术架构](05-tech-architecture.md)

## 1. 目标与边界

任务看板让用户在 AgentDeck 里把一项可验收的工作交给本机 Agent 执行，并管理任务状态、运行记录与验收结果。它与「CLI 配置」页的区别是：

- CLI 配置页启动**交互式** Claude Code，用户和 Agent 在终端里对话；
- 任务看板启动**无头执行**会话，AgentDeck 负责把任务转成 Prompt、记录运行、回收结果、推进状态。

设计参考 [Mexus](https://github.com/yofine/Mexus) 的 Mission / Kanban 模型：Markdown 是事实源，任务块由 `To / From / Scope` 头部与固定字段组成，任务发布者负责验收。AgentDeck 只借用这套**可读、可手改、可由 Agent 读取**的协作模型，不复用其代码、品牌或 Mission 运行时。

第一版范围：

- 单机、无登录、单用户；项目级看板；
- Agent 只支持 Claude Code（P0），Codex 作为适配器后置；
- 任务由人创建并指定 Agent，AgentDeck 负责启动、取消、重试与状态推进；
- 不做调度器、不做多人协作、不做云端同步、不自动 commit / push。

明确不做：

- 不自动改写 Agent 的执行结果；
- 不在看板里直接运行任意命令；
- 不提供 `--dangerously-skip-permissions`；
- 不把运行日志或任务内容上传到任何远端。

## 2. 与 Mexus 的关系

| 维度 | Mexus | AgentDeck 任务看板 |
|------|-------|--------------------|
| 定位 | 多 Agent Mission 协作协议 + 工作台 | 本地桌面任务执行与验收 |
| 事实源 | Markdown（mission 五件套 + kanban.md） | 项目内单个 `taskboard.md` |
| 任务字段 | `To/From/Scope` + Ref/Request/Reason/Acceptance/Result/Files/Verification/Review/Updated | 兼容上述字段，增加 `Title/Blocked/Feedback/Runs` |
| 状态列 | To Claim / In Progress / Done | To Claim / In Progress / Review / Done |
| 验收 | 发布者 Review | 人在 UI 中验收，写回 Review |
| 执行 | Agent pane / Skill 驱动 | AgentDeck 启动 Claude Code 无头会话 |
| 多 Agent | Mission + Squad Lead + Roundtable | 单任务单 Agent，多 Agent 后续阶段 |

兼容策略：

- 解析器兼容 Mexus 的三列与任务字段，`Done` 中 `Review` 为空视为「待验收」；
- Phase 2 提供「导入 Mexus Mission」只读视图（读取 `agent-team/missions/<name>/kanban.md`）；
- 第一版不反向写 Mexus 的 Mission 文件，避免两套状态机互相覆盖。

## 3. 数据模型

### 3.1 看板文件

每个项目一份看板，放在项目内，便于人和 Agent 读取、也便于纳入版本管理：

```text
<project>/.agentdeck/taskboard.md
```

```md
# AgentDeck Taskboard

Project: ide-hub
Updated: 2026-12-02T17:20:00+08:00
Concurrency: 1

## To Claim

To: claude-code | From: local-user | Scope: src/main/services
- Ref: T-20261202-0001
- Title: Provider 切换失败时回滚配置
- Request: 切换 Provider 写入 settings.json 失败时，恢复切换前的状态。
- Reason: 当前失败后可能留下半写入配置。
- Acceptance:
  1. 写入失败时恢复原文件。
  2. 有对应测试覆盖。
- Result:
- Files:
- Verification:
- Review:
- Feedback:
- Runs:
- Updated: 2026-12-02T17:20:00+08:00, local-user

## In Progress

No tasks.

## Review

No tasks.

## Done

No tasks.
```

约定：

- 列标题固定为英文；UI 显示中文：`To Claim → 待执行`、`In Progress → 执行中`、`Review → 待验收`、`Done → 已完成`。
- 任务块以 `To:` 头部开始，到下一个 `To:` 或下一个 `## ` 结束；块内允许自然语言多行。
- `- Acceptance:` 支持缩进子列表；解析器保留多行内容。
- 状态由**任务块所在列**决定，不在块内重复存状态。
- `Blocked: <原因>`（可选字段）表示任务需要人工处理，UI 显示阻塞标记。
- `Runs:` 记录关联的 run id，逗号分隔；以 AgentDeck 写入为准。
- `Review` 写入验收结论：`accepted by <user>, 2026-12-02 — <备注>`；打回时写拒绝原因。
- AgentDeck 允许用户直接编辑 Markdown；外部改动通过文件监听回到 UI。

### 3.2 项目注册表

```text
~/.agentdeck/projects.json
```

```json
{
  "version": 1,
  "projects": [
    {
      "id": "9f3a1c2b7d4e",
      "path": "/Users/me/work/ide-hub",
      "name": "ide-hub",
      "createdAt": "2026-12-02T09:00:00.000Z",
      "lastOpenedAt": "2026-12-02T09:20:00.000Z"
    }
  ]
}
```

- `id = sha256(realpath).slice(0, 12)`，用于目录隔离，不把绝对路径当 id。
- 渲染进程只能传 `projectId`；主进程查注册表得到路径，并校验看板文件位于项目根目录内。
- 项目被删除或移动时标记 `missing`，不自动重建。

### 3.3 运行记录

运行记录不放进项目仓库，避免日志污染与误提交：

```text
~/.agentdeck/runs/<projectId>/<runId>/
  meta.json       # 状态、时间、退出码、sessionId、模型、权限预设
  prompt.txt      # 实际注入的 Prompt（0600）
  events.jsonl    # stream-json 事件（脱敏后逐行）
  stdout.log      # 原始 stdout（0600）
  stderr.log      # 原始 stderr（0600）
  result.json     # 按 json-schema 校验后的结构化结果
  diff.patch      # 运行前基线 → 运行后的 git diff
```

`meta.json`：

```json
{
  "version": 1,
  "runId": "0b7c...uuid",
  "projectId": "9f3a1c2b7d4e",
  "taskRef": "T-20261202-0001",
  "agent": "claude-code",
  "status": "succeeded",
  "permissionPreset": "standard",
  "model": "sonnet",
  "startedAt": "2026-12-02T09:21:00.000Z",
  "finishedAt": "2026-12-02T09:24:31.000Z",
  "exitCode": 0,
  "signal": null,
  "sessionId": "0b7c...uuid",
  "gitHeadBefore": "abc1234",
  "gitDirtyBefore": false,
  "filesChanged": ["src/main/services/providers.ts"],
  "error": null
}
```

## 4. 状态机

### 4.1 任务状态

```text
              run start                success
To Claim ───────────────► In Progress ──────────► Review
   ▲                          │                      │
   │   failure / cancel /     │                      │ accept
   │   timeout（标 Blocked）   │                      ▼
   └──────────────────────────┘                    Done
   ▲                          │                      │
   │       reject（新建关联任务）│                     │
   └──────────────────────────┘◄─────────────────────┘
```

| 事件 | 任务列 | 写入字段 |
|------|--------|----------|
| 创建任务 | To Claim | Ref/Title/Request/Acceptance/Updated |
| 开始执行 | In Progress | Runs += runId, Updated |
| 运行成功 | Review | Result/Files/Verification/Updated |
| 运行失败（未超重试） | To Claim | Blocked = 失败原因, Runs, Updated |
| 人工打回 | To Claim（新建关联任务） | 原任务 Review=rejected，新任务 Feedback |
| 人工验收 | Done | Review=accepted by…, Updated |
| 取消 / 超时 | To Claim | Blocked = 已取消 / 超时 |
| 应用崩溃后恢复 | 保持 In Progress | meta=interrupted，显示「运行中断」 |

任务状态**只由 AgentDeck 的受控操作推进**；外部手改 Markdown 会被识别为「外部变更」，以文件内容为准刷新 UI，不自动覆盖。

### 4.2 运行状态

`queued → running → succeeded | failed | canceled | timed_out | interrupted`

- 并发：同一项目默认 1 个运行，全局最多 2 个；排队状态显示在任务卡上。
- 运行成功判定：进程退出码为 0 且 `result.json` 通过 schema 校验；仅退出 0 但结果不可解析时标记 `failed`，保留原始输出供人工查看。
- 崩溃恢复：应用启动时把遗留 `running` 运行标记为 `interrupted`，任务保持执行中，提供「重试 / 标记失败」。

## 5. Agent 执行

### 5.1 适配器接口

```ts
interface AgentAdapter {
  id: 'claude-code' | 'codex'
  detect(): Promise<{ installed: boolean; version?: string; path?: string }>
  buildRun(input: TaskRunInput): SpawnSpec
  parseEvent(line: string): RunEvent | null
  extractSessionId(events: RunEvent[]): string | null
}
```

P0 只实现 `claude-code`。适配器不负责任务状态与文件写入，只负责「任务 → 命令 → 事件」。

### 5.2 Claude Code 无头命令

基于本机 Claude Code 2.1.278 的实际 `--help` 能力：

```bash
claude -p "<rendered prompt>" \
  --output-format stream-json --verbose \
  --permission-mode acceptEdits \
  --permission-prompts none \
  --allowedTools "Bash(git status:*)" "Bash(pnpm test:*)" "Bash(pnpm typecheck)" \
  --json-schema '<run-summary-schema>' \
  --session-id <run-uuid> \
  --name "AgentDeck T-20261202-0001" \
  --max-budget-usd 5
```

设计要点：

- `--permission-mode acceptEdits` 自动接受文件编辑；其它需要确认的操作在 `--permission-prompts none` 下直接拒绝，不会挂起等待。
- `--allowedTools` 只放行任务需要的命令，按权限预设生成；不允许 `--dangerously-skip-permissions`。
- `--json-schema` 要求 Agent 最终输出结构化摘要：`summary / filesChanged / verification / risks / followUps`。
- `--session-id` 使用本次 run 的 UUID，失败或打回后可用 `claude --resume <sessionId>` 继续。
- 长任务可切换为后台模式（`claude --bg`，配合 `claude agents --json` / `claude logs` / `claude stop`）作为后续增强；第一版由 AgentDeck 直接托管子进程，便于流式事件与取消。

### 5.3 权限预设

| 预设 | 参数 | 适用 |
|------|------|------|
| 只读分析 | `--tools Read,Grep,Glob` | 调研、方案、评审任务 |
| 标准（默认） | `acceptEdits` + 允许 `git status/diff`、项目测试命令 | 大多数实现任务 |
| 自定义 | 用户选择允许的工具 / 命令模式 | 明确知道风险时 |
| 危险模式 | 第一版不提供 | — |

允许命令的默认模板来自项目检测：`pnpm/npm/yarn` 的 `test`、`typecheck`、`lint`；不默认放行 `git commit`、`git push`、`rm`、网络命令。

### 5.4 Prompt 结构

```text
你是 AgentDeck 的任务执行器，在本地项目中完成一个可验收任务。

项目：<name> (<path>)
任务：<ref> <title>
范围：<scope>
请求：<request>
验收标准：
<acceptance>
上一次反馈（如有）：<feedback>

约束：
- 只修改 Scope 内文件；需要越界时停止并说明原因。
- 不执行 git commit / git push，不修改 ~/.claude、~/.codex 或 AgentDeck 配置。
- 不读取或输出任何 API Key；不把凭据写入仓库。
- 完成后运行与验收标准对应的检查，并说明命令与结果。

最终输出必须符合以下 JSON Schema：
<schema>
```

Prompt 由主进程生成并落盘（0600）。任务文本按原样注入，不拼接 shell；命令通过 `spawn` 的 argv 传递，不经过 shell。

### 5.5 结构化结果

```json
{
  "summary": "写入失败时恢复备份并补充测试",
  "filesChanged": ["src/main/services/providers.ts", "test/providers.test.ts"],
  "verification": [
    { "command": "pnpm typecheck", "status": "passed" },
    { "command": "pnpm test providers", "status": "passed" }
  ],
  "risks": ["未覆盖 Windows 路径"],
  "followUps": []
}
```

AgentDeck 以 git 为准计算实际改动文件，不盲信 `filesChanged`；两者不一致时在 UI 标黄提示。

### 5.6 失败与取消

- 取消：kill 进程组（`SIGTERM`），5 秒后 `SIGKILL`；记录 `canceled`。
- 超时：默认 30 分钟，可配置；超时按取消处理，标记 `timed_out`。
- 预算：可设置 `--max-budget-usd`，超预算由 CLI 结束，按失败处理。
- 失败后任务回到 To Claim，写入 `Blocked: <可读原因>`；保留完整 run 记录，可重试。
- 不在第一版做自动重试；打回后的重做需要用户确认。

## 6. 看板读写与冲突

1. 读取：主进程解析 `taskboard.md`，返回结构化快照 + 原文 hash。
2. 修改：携带 `baseHash`；写前重新读取并比较 hash。
   - hash 未变：备份 → 原子写 → 广播 `taskboard:changed`。
   - hash 变化：拒绝写入，返回 `CONFLICT`，UI 提示刷新或查看差异。
3. 备份：`~/.agentdeck/backups/taskboard/<projectId>/<timestamp>.md`，保留最近 20 份。
4. 文件监听：`fs.watch` 项目看板（防抖 300ms）；外部修改时刷新 UI；若任务抽屉有未保存改动，显示冲突提示而不是静默覆盖。
5. 写入只重排受影响的任务块与列，保留其它原文内容；无法安全解析时拒绝自动写入，回退到「打开 Markdown」。

## 7. 界面设计

### 7.1 入口与布局

侧栏「工作区 → 任务看板」：

```text
┌ 项目选择器 / 当前看板路径 / 刷新 / 新建任务 ─────────────┐
│ 待执行(3) │ 执行中(1) │ 待验收(1) │ 已完成(12)          │
│ ┌───────┐ │ ┌───────┐ │ ┌──────┐ │ ┌──────┐            │
│ │T-0001 │ │ │T-0004 │ │ │T-0003│ │ │T-0002│            │
│ │标题    │ │ │标题    │ │ │标题   │ │ │标题   │            │
│ │agent  │ │ │运行中… │ │ │待验收 │ │ │已验收 │            │
│ └───────┘ │ └───────┘ │ └──────┘ │ └──────┘            │
└──────────────────────────────────────────────────────────┘
```

- 卡片显示：Ref、标题、Agent、Scope、运行状态、更新时间、阻塞标记。
- 过滤：按 Agent、状态、文本；搜索只在当前项目内。
- 点击卡片打开任务抽屉（右侧），不跳页；抽屉内含字段编辑、验收标准、运行历史、原始 Markdown。
- 运行详情：实时事件流（折叠）、最后 200 行 stdout、git diff、取消 / 重试 / 继续会话。
- 空态：无项目 → 选择目录；无看板 → 「创建看板」；无任务 → 「新建任务」。

### 7.2 交互原则

- 启动执行前展示：Agent、模型、权限预设、工作目录、git 是否干净、预计最大预算；用户确认后开始。
- 运行中禁止编辑任务字段，避免 Prompt 与记录不一致；可编辑备注。
- 验收前必须展示 diff 与验证结果；验收 / 打回都写回 Markdown。
- 所有危险操作（取消、打回、删除任务）需要确认。
- 状态变化后保持卡片位置稳定，不做复杂动画。

### 7.3 与现有页面的关系

| 页面 | 关系 |
|------|------|
| CLI 配置 | Provider / 模型影响任务运行；任务看板不直接改 Provider |
| 会话历史（Phase 3） | 运行事件可作为会话记录的数据源之一 |
| 个人看板（Phase 3） | 聚合 run 的耗时、token、成功率 |
| Code（后续） | 可从运行记录打开对应会话继续对话 |

## 8. 主进程与 IPC

### 8.1 模块

```text
src/main/services/taskboard/
  projects.ts       # 项目注册表、路径校验
  board-parser.ts   # Markdown → 快照；写入与冲突检测
  board-writer.ts   # 任务块移动、字段更新、备份
  runs.ts           # 队列、生命周期、崩溃恢复
  runner-claude.ts  # Claude Code 适配器
  run-store.ts      # meta / events / logs / diff
  redact.ts         # 日志脱敏
src/renderer/src/pages/taskboard/...
```

### 8.2 IPC

| 通道 | 输入 | 输出 |
|------|------|------|
| `taskboard:projects` | — | `ProjectInfo[]` |
| `taskboard:addProject` | `{ path }` | `ProjectInfo` |
| `taskboard:removeProject` | `{ projectId }` | `ProjectInfo[]` |
| `taskboard:load` | `{ projectId }` | `BoardSnapshot` |
| `taskboard:createBoard` | `{ projectId }` | `BoardSnapshot` |
| `taskboard:createTask` | `{ projectId, input, baseHash }` | `BoardSnapshot` |
| `taskboard:updateTask` | `{ projectId, ref, patch, baseHash }` | `BoardSnapshot` |
| `taskboard:moveTask` | `{ projectId, ref, to, baseHash }` | `BoardSnapshot` |
| `taskboard:deleteTask` | `{ projectId, ref, baseHash }` | `BoardSnapshot` |
| `taskboard:startRun` | `{ projectId, ref, options }` | `{ runId }` |
| `taskboard:cancelRun` | `{ runId }` | `RunMeta` |
| `taskboard:runs` | `{ projectId, ref? }` | `RunMeta[]` |
| `taskboard:runDetail` | `{ runId }` | `RunDetail` |

事件（主进程 → 渲染进程）：

- `taskboard:changed`：`{ projectId, hash }`，外部文件变化或写入完成；
- `taskboard:run`：`{ runId, status, taskRef }`，运行状态变化；
- `taskboard:runEvent`：`{ runId, event }`，流式事件（渲染端只保留最近 N 条）。

约束：

- 所有入参 Zod 校验；`projectId`、`ref` 不允许包含路径分隔符；
- 看板路径由主进程派生并校验在项目根目录内；
- 渲染进程不能传绝对路径给运行接口；
- 事件推送前检查发送方窗口。

### 8.3 类型草案

```ts
type TaskColumn = 'toClaim' | 'inProgress' | 'review' | 'done'
type RunStatus = 'queued' | 'running' | 'succeeded' | 'failed' | 'canceled' | 'timed_out' | 'interrupted'

interface TaskItem {
  ref: string
  title: string
  to: string
  from: string
  scope: string
  request: string
  reason?: string
  acceptance: string
  result?: string
  files?: string
  verification?: string
  review?: string
  feedback?: string
  runs: string[]
  blocked?: string
  updated?: string
  column: TaskColumn
  line: number
}

interface RunMeta {
  runId: string
  projectId: string
  taskRef: string
  status: RunStatus
  startedAt: string
  finishedAt?: string
  exitCode?: number | null
  sessionId?: string
  error?: string
}
```

## 9. 安全设计

- **凭据**：任务运行不把 API Key 放进 argv；沿用 Claude Code 的配置 / 环境变量。渲染进程永远拿不到 Key。
- **权限**：只使用白名单工具与 `acceptEdits`；不提供 bypass；需要人工确认的操作直接拒绝而不是等待。
- **路径**：项目路径来自注册表；看板写入前校验 `realpath` 位于项目根；拒绝符号链接逃逸。
- **命令**：`spawn(cliPath, argv, { cwd })`，不经过 shell；Prompt 作为 argv 参数传递，不拼 shell 字符串。
- **日志**：run 目录 0700 / 文件 0600；对已知环境变量值、`sk-` 形态 token 做脱敏；UI 复制与诊断导出只给脱敏内容。
- **仓库**：不自动 commit / push；默认提示 git 工作区状态；不执行用户未授权的 git 操作。
- **任务内容**：任务文本可能包含敏感信息，只保存在本机项目文件与 run 目录；不上传。
- **注入**：系统提示明确限制 Scope 与禁止操作；权限白名单是第二道防线；Agent 读取的仓库内容仍可能包含恶意指令，因此不允许高风险工具。

## 10. 实施计划

### Phase 1 · MVP（优先）

1. 项目注册表、选择目录、创建 `taskboard.md`。
2. Markdown 解析 / 写入 / 备份 / 冲突检测。
3. 看板 UI：四列、任务卡、创建 / 编辑 / 删除、外部变更刷新。
4. Claude Code 无头执行：队列（每项目 1）、流式事件、取消、30 分钟超时。
5. 运行记录：meta、stdout/stderr、events、结构化结果、git diff。
6. 状态推进：开始 → 执行中；成功 → 待验收；失败 → 待执行 + Blocked；人验收 → 已完成。
7. 测试：解析器往返、冲突、状态机、取消、超时、临时项目 E2E（用假适配器，不消耗真实模型额度）。

### Phase 2

- 打回后新建关联任务、继续会话（`--resume`）；
- 崩溃恢复、运行重试、预算设置、日志脱敏增强；
- 导入 Mexus Mission 只读视图；
- 多项目队列与全局并发设置。

### Phase 3

- Codex 适配器、多 Agent 分工；
- worktree 隔离与合并；
- 与代理录制 / 会话历史 / 个人看板聚合；
- 可选后台模式（`claude --bg`）与 `claude attach`。

## 11. 验收标准（Phase 1）

- [ ] 在一个真实项目里创建看板与任务，任务出现在 To Claim。
- [ ] 点击执行后启动真实 Claude Code 无头会话；UI 收到流式事件；取消能在 5 秒内终止进程组。
- [ ] 运行成功且 schema 校验通过后任务进入 Review，Result/Files/Verification 写回 Markdown。
- [ ] 验收后任务进入 Done，Review 写入 accepted 标记；打回不会静默覆盖原结果。
- [ ] 手工编辑 Markdown 后 UI 刷新；带旧 hash 的写入被拒绝并提示冲突。
- [ ] 每次写入前生成备份；原子写不产生半截文件。
- [ ] 运行日志不包含 API Key；诊断导出不包含任务原文与日志。
- [ ] 应用重启后遗留 running 运行标记为 interrupted，可重试。
- [ ] 所有 IPC 入参经过 Zod 校验；渲染进程无法指定任意项目路径。
- [ ] typecheck、单元测试、临时项目 E2E 通过。

## 12. 风险与开放问题

| 风险 | 应对 |
|------|------|
| 同一仓库并发运行互相覆盖 | 默认每项目并发 1；后续用 worktree |
| Agent 越界修改 | 提示词 Scope + 权限白名单 + diff 验收；不承诺技术上完全隔离 |
| 长任务占用应用 | 独立子进程、流式日志、可取消；不阻塞主进程 |
| Markdown 被外部改坏 | 解析失败只读展示 + 打开原文；写入前备份与 hash 校验 |
| Claude Code 参数随版本变化 | 启动前读取 `claude --version` 并做能力检测；适配器隔离 |
| 日志含敏感内容 | 本地 0600 + 脱敏 + 不导出原文 |

开放问题：

1. 看板默认放项目内还是用户目录？当前选择项目内（透明、可提交），需要实际使用反馈。
2. 失败后是否自动重试一次？当前不做，避免无人值守消耗额度。
3. 验收是否要求 git 仓库？当前非 git 项目可运行但没有 diff，建议提示。
4. 是否允许同一任务多个并发 run？当前不允许。

## 13. 参考资料

- Mexus：https://github.com/yofine/Mexus（Apache-2.0，含商标限制；本设计只参考协作概念与 Markdown 任务格式，不复用代码）
- 本机 Claude Code `--help`（2.1.278）：`--print`、`--output-format stream-json`、`--permission-mode`、`--permission-prompts`、`--allowedTools`、`--json-schema`、`--session-id`、`--max-budget-usd`、`--bg`
- 现有 AgentDeck 文档：[05 技术架构](05-tech-architecture.md)、[06 复刻路线图](06-replication-roadmap.md)
