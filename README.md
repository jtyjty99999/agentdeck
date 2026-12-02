# AgentDeck

**AI Coding CLI 统一接入桌面客户端**

![Electron](https://img.shields.io/badge/Electron-45-47848F?logo=electron&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)
![Platform](https://img.shields.io/badge/platform-macOS-lightgrey)

AgentDeck 把分散在 CLI 和配置文件里的 AI 编程工作收敛到一个本地 GUI：检测并启动 Claude Code、管理并切换 Provider、识别编辑器打开项目，所有配置写入前自动备份。无登录、本地优先，API Key 只交给系统钥匙串保存。

![AgentDeck 主界面](docs/images/usage/01-overview.png)

## 功能

- **CLI 接入**：检测本机 Claude Code 的路径与版本，一键重新检测；Codex 适配已列入路线图。
- **启动项目**：选择目录，在真实 Terminal 中运行 `claude`；支持最近目录。
- **Provider 管理**：新增、编辑、删除 Provider，配置 Base URL、模型与 API Key。
- **安全切换**：切换前自动备份 `~/.claude/settings.json`，只增删托管的 `ANTHROPIC_*` 键，保留其它配置。
- **编辑器集成**：识别 VS Code / Cursor / Kiro / Trae CN，直接打开当前项目。
- **本地诊断**：主题、关闭到托盘、日志目录、脱敏诊断包导出。
- **任务看板**：Markdown 看板 + Claude Code 无头执行的设计已完成，待实现。

## 快速开始

要求：Node.js 22+、pnpm。

```bash
pnpm install
pnpm dev        # 开发模式（Vite + Electron 热更新）
pnpm typecheck  # 主进程 + 渲染进程类型检查
pnpm build      # 构建到 out/
pnpm start      # 运行构建产物
```

首次启动后，AgentDeck 会自动检测本机 Claude Code 与编辑器，并在 `~/.agentdeck` 下创建自己的数据目录。详细操作见 [使用指南](docs/08-usage-guide.md)。

## 当前状态（v0.1）

| 模块 | 状态 | 说明 |
|------|------|------|
| CLI 配置 | ✅ 可用 | 检测 Claude Code（PATH + 常见安装位置、版本、刷新） |
| Provider 管理 | ✅ 可用 | 新增 / 编辑 / 删除；Key 经系统钥匙串加密后存 `~/.agentdeck/providers.json`（0600） |
| Provider 切换 | ✅ 可用 | 写前备份，只增删托管的 `ANTHROPIC_*` 键，保留其它配置 |
| 启动终端 | ✅ 可用 | macOS Terminal，经 `osascript` 以 argv 传参 |
| 编辑器 | ✅ 可用 | VS Code / Cursor / Kiro / Trae CN，打开项目 |
| 设置 / 诊断 | ✅ 可用 | 主题、托盘、日志目录、脱敏诊断导出 |
| MCP / 技能 / 插件 / Rules | ⏳ 占位 | 静态目录与转换规则待实现 |
| 任务看板 | 📐 设计完成 | [设计文档](docs/07-task-board-design.md)，待实现 |
| Code / 会话 / 个人看板 | ⏳ 占位 | 后续阶段 |
| Codex 适配 | ⏳ 规划中 | 第二个 CLI 适配器 |

## 安全设计

- Electron `contextIsolation` + `sandbox`，渲染进程无 Node 集成，只通过 preload 桥接调用主进程。
- IPC 入参使用 Zod 校验，并校验发送方窗口；拒绝新窗口、外部导航与 webview。
- API Key 使用 Electron `safeStorage` 交系统钥匙串加密，不进入日志或诊断包。
- 切换 Provider 前强制备份；写入采用原子替换，保留非托管配置。
- 测试使用临时 `HOME`，不会修改真实 `~/.claude/settings.json`。

## 文档

| 文档 | 内容 |
|------|------|
| [使用指南](docs/08-usage-guide.md) | 安装启动、CLI 检测、Provider 切换、编辑器、设置与常见问题（含截图） |
| [01 产品功能梳理](docs/01-product-analysis.md) | 定位、用户、功能全景、模块清单、场景 |
| [02 信息架构与页面设计](docs/02-ia-and-pages.md) | IA 树、路由、全局框架、逐页线框图 |
| [03 交互流程与状态设计](docs/03-interaction-flows.md) | 核心流程、状态机、空态/异常态、文案 |
| [04 视觉设计规范](docs/04-design-system.md) | 设计 tokens、布局、组件规范、动效 |
| [05 技术架构设计](docs/05-tech-architecture.md) | 技术选型、进程模型、代理、适配层、数据模型、安全 |
| [06 阶段路线图](docs/06-replication-roadmap.md) | 分期计划、任务清单、验收标准、已确认决策 |
| [07 任务看板设计](docs/07-task-board-design.md) | Markdown 看板、运行状态机、Claude Code 无头执行、IPC 与安全 |
| [prototype/](prototype/index.html) | 可点击交互原型（纯 HTML/CSS/JS，双击 `index.html` 打开） |

## 技术栈

Electron 45 · React 19 · TypeScript 5.9 · Vite 7 · electron-vite 6 · Zod 4 · pnpm

## 路线图

- **P0 / 已完成**：Claude Code 检测与启动、Provider 管理、配置备份与切换、编辑器集成、设置与诊断。
- **P1**：任务看板 MVP（Markdown 事实源、无头执行、运行记录、人工验收）、Codex 适配。
- **P2**：MCP / Skills 内置静态目录、Rules 转换、会话录制与本地用量看板。
- **更远**：多 Agent 协作、worktree 隔离、Code 工作区。

完整计划见 [06 阶段路线图](docs/06-replication-roadmap.md)。
