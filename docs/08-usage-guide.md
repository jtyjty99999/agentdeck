# AgentDeck 使用指南

> 适用版本：v0.1（2026-12-02）
> 当前平台：macOS。Windows / Linux 的终端启动与部分路径适配尚未验证。

AgentDeck 是一个本地优先的 AI 编程 CLI 桌面控制台。当前版本聚焦 Claude Code 的检测、启动与 Provider 配置闭环：直接操作真机 `~/.claude`，写前备份，API Key 交给系统钥匙串加密保存。

## 1. 安装与启动

要求：Node.js 22+、pnpm。

```bash
pnpm install
pnpm dev        # 开发模式
pnpm build      # 构建
pnpm start      # 运行构建产物
```

首次启动后，AgentDeck 会在 `~/.agentdeck` 下创建自己的配置目录，并自动检测本机 Claude Code 与常见编辑器。应用无登录页，使用当前系统账户的本地模式。

## 2. 界面总览

![AgentDeck 主界面](images/usage/01-overview.png)

- **顶部栏**：窗口标题、当前 Provider、主题切换、本地用户入口。
- **侧栏**：安装与配置、工作区、工具箱、数据、系统五组入口。灰色「设计 / 规划」标记表示尚未实现的模块。
- **主区域**：当前页面的内容。CLI 配置页自上而下为「CLI 接入 → 启动项目 → Provider」。
- **状态栏**：Claude Code 版本、当前 Provider、本地模式、主题与版本号。

## 3. 检测 Claude Code

![CLI 接入状态](images/usage/02-cli-status.png)

AgentDeck 会读取 PATH 与常见安装目录，显示可执行文件路径和版本。

- 已安装：显示「已安装」与版本号，例如 `v2.1.278`。
- 未安装：页面顶部出现提示，安装 CLI 后点击「重新检测」。
- 如果 CLI 安装在自定义位置，请从能找到它的 shell 启动 AgentDeck。
- Codex 目前显示为规划中，尚不可用。

## 4. 选择项目并启动

![启动项目与编辑器](images/usage/03-launch.png)

1. 在「工作目录」中粘贴路径，或点击「选择目录」。
2. 也可以点击「最近使用」中的目录快速切换。
3. 点击「在 Terminal 中启动」。

AgentDeck 会打开系统 Terminal，在所选目录中运行真实的 `claude` 命令。启动本身不会改写 Claude 配置；只有切换 Provider 才会写入。

编辑器区域会列出本机检测到的 VS Code、Cursor、Kiro、Trae CN。选择目录后点击对应「打开」，即可在该编辑器中打开当前项目。编辑器只用于打开项目，不接管其内部 AI 配置。

## 5. 管理 Provider

Provider 用来切换 Claude Code 使用的 API 地址、模型与密钥。

![Provider 列表](images/usage/04-providers.png)

- **添加**：打开表单，填写名称、类型、Base URL、模型与 API Key。
- **使用中**：蓝色边框 + 「使用中」标记表示当前生效的 Provider。
- **配置接管**：关闭后，切换到该 Provider 会被拒绝，避免误写配置。
- **删除**：内置 Provider 和当前生效的 Provider 不能删除。

### 5.1 添加 Provider

![添加 Provider](images/usage/05-provider-modal.png)

字段说明：

| 字段 | 写入的 Claude 环境变量 | 说明 |
|------|------------------------|------|
| Base URL | `ANTHROPIC_BASE_URL` | 留空表示使用 Anthropic 官方地址 |
| 模型 | `ANTHROPIC_MODEL` | 留空则不覆盖当前模型 |
| API Key | `ANTHROPIC_AUTH_TOKEN` | 使用系统钥匙串加密；表单中不会再显示明文 |

API Key 保存后，`~/.agentdeck/providers.json` 中只有密文（文件权限 0600）。编辑 Provider 时留空 Key 表示保持原值。

### 5.2 切换与备份

点击「切换到此」并确认后，AgentDeck 会：

1. 备份现有 `~/.claude/settings.json` 到  
   `~/.agentdeck/backups/claude/<时间戳>/settings.json`；
2. 只增删 AgentDeck 托管的三个 `ANTHROPIC_*` 键，保留其它配置；
3. 以原子写入方式更新 `~/.claude/settings.json`；
4. 记录本次托管的键，供下次切换清理。

切换完成后需要重启正在运行的 Claude Code 会话才会生效。切回「Anthropic 官方」会移除 AgentDeck 托管的环境变量；它不会恢复被其它工具手工覆盖过的值，需要时请从备份目录手动恢复。

## 6. 设置与数据

![设置](images/usage/06-settings.png)

- **主题**：深色 / 浅色 / 跟随系统。
- **关闭窗口时保留在菜单栏**：开启后关闭窗口只隐藏，点击菜单栏的 `AD` 图标可重新打开。
- **任务完成通知 / 本地代理**：当前版本置灰，待对应模块接入后启用。

![数据与诊断](images/usage/07-settings-data.png)

「数据与诊断」提供配置目录复制、日志目录、诊断包导出。诊断包只包含版本、检测状态与设置摘要，不包含 API Key。

### 6.1 数据位置

| 路径 | 内容 |
|------|------|
| `~/.agentdeck/settings.json` | 主题、托盘、最近目录等应用设置 |
| `~/.agentdeck/providers.json` | Provider 配置与加密后的 Key（0600） |
| `~/.agentdeck/claude-managed.json` | AgentDeck 最近一次写入 Claude 配置的托管键 |
| `~/.agentdeck/backups/claude/` | 每次切换前的 Claude 配置备份 |
| `~/.agentdeck/logs/` | 日志目录入口 |
| `~/.agentdeck/diagnostics/` | 导出的诊断包 |

## 7. 任务看板（设计完成，待实现）

![任务看板预览](images/usage/08-taskboard.png)

任务看板用于把可验收任务交给 Agent 执行，并跟踪「待认领 → 进行中 → 待验收 → 完成」。计划中的模型：

- 项目内 `.agentdeck/taskboard.md` 是任务事实源，人和 Agent 都可读取；
- AgentDeck 负责启动 Claude Code 无头会话、记录运行日志与改动；
- 运行成功后进入待验收，由人确认后进入完成；失败或打回回到待认领并保留原因。

当前页面是静态预览，不能创建或执行任务。详细设计见 [07 任务看板设计](07-task-board-design.md)。

## 8. 帮助与常见问题

![帮助页](images/usage/09-help.png)

应用内「帮助」页提供三步快速上手和常见问题。以下是几个高频问题：

**检测不到 Claude Code？**  
确认 `claude` 在 PATH 中，或安装在 `~/.claude/local`、`~/.local/bin`、Homebrew 等常见位置；安装后点击「重新检测」。

**切换 Provider 失败？**  
检查 Base URL 是否为 http(s) 地址、Provider 是否开启「配置接管」。如果系统钥匙串不可用或拒绝访问，AgentDeck 会中止操作并给出提示，不会写入半套配置。

**API Key 保存在哪里？**  
加密后保存在 `~/.agentdeck/providers.json`。明文只会在切换 Provider 时写入 Claude 配置，不会进入日志或诊断包。

**如何恢复旧配置？**  
进入 `~/.agentdeck/backups/claude/<时间戳>/settings.json`，将需要的字段复制回 `~/.claude/settings.json`。恢复前建议先关闭正在运行的 Claude Code。

**如何彻底卸载？**  
删除应用后，按需删除 `~/.agentdeck`。如果曾切换过 Provider，请先把 `~/.claude/settings.json` 切回官方或手动清理 `ANTHROPIC_*` 环境变量。

## 9. 当前范围

| 模块 | 状态 |
|------|------|
| Claude Code 检测与 Terminal 启动 | ✅ 可用（macOS） |
| Provider 新增 / 编辑 / 删除 / 切换 | ✅ 可用 |
| API Key 系统钥匙串加密 | ✅ 可用 |
| VS Code / Cursor / Kiro / Trae CN 打开项目 | ✅ 可用 |
| 主题、托盘、诊断导出 | ✅ 可用 |
| MCP / 技能 / 插件 / Rules | ⏳ 占位 |
| 任务看板 | 📐 设计完成，待实现 |
| 会话历史 / 个人看板 / Code 工作区 | ⏳ 占位 |
| Codex 适配 | ⏳ 规划中 |

更完整的路线图见 [06 复刻路线图](06-replication-roadmap.md)。
