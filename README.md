# ide-hub — AgentDeck

**AgentDeck** —— AI Coding CLI 统一接入桌面客户端。

- 定位：真实可用的本地桌面工具，统一管理 CLI、Provider、MCP/Skills 与本机配置
- 品牌：AgentDeck

## 设计文档

| 文档 | 内容 |
|------|------|
| [01 产品功能梳理](docs/01-product-analysis.md) | 定位、用户、功能全景、模块清单、场景、复刻边界 |
| [02 信息架构与页面设计](docs/02-ia-and-pages.md) | IA 树、路由、全局框架、逐页线框图 |
| [03 交互流程与状态设计](docs/03-interaction-flows.md) | 核心流程、状态机、空态/异常态、文案 |
| [04 视觉设计规范](docs/04-design-system.md) | 设计 tokens、布局、组件规范、动效 |
| [05 技术架构设计](docs/05-tech-architecture.md) | 技术选型、进程模型、代理、适配层、数据模型、安全 |
| [06 复刻路线图](docs/06-replication-roadmap.md) | 分期计划、任务清单、验收标准、已确认决策 |
| [07 任务看板设计](docs/07-task-board-design.md) | Mexus 参考、Markdown 看板、运行状态机、Claude Code 无头执行、IPC 与安全 |
| [08 使用指南](docs/08-usage-guide.md) | 安装启动、CLI 检测、Provider 切换、编辑器、设置与常见问题（含界面截图） |
| [prototype/](prototype/index.html) | 可点击交互原型（纯 HTML/CSS/JS，双击 `index.html` 打开） |

## 已确认决策

| 决策 | 结论 |
|------|------|
| 产品目标 | 真实可用的本地工具（非纯演示） |
| 登录 | 首期不做登录，本地模式，使用系统用户名；预留认证接口 |
| 技术栈 | Electron + React + TypeScript + Vite |
| CLI 范围 | 首期只做 Claude Code（完整闭环）；Codex 作为第二个适配器后置 |
| 配置范围 | 直接操作真机 `~/.claude`、`~/.codex`，写前强制备份 |
| 编辑器 | 识别本机 Cursor / VS Code / Kiro / Trae CN，支持「在编辑器中打开项目」；不做编辑器内 AI 配置接管 |
| 品牌 | AgentDeck，独立命名与视觉 |
| 市场 | MCP Hub 不实现，改为应用内置静态目录（打包 JSON），首期安装到 Claude Code |
| Code 模块 | 首期占位页（静态预览），不接真实终端 |
| 任务看板 | Markdown 看板为事实源，AgentDeck 管理状态并调用 Claude Code 无头执行；设计见 docs/07，待实现 |
| 个人看板 | 只做本地统计（代理录制的 Token/成本），配额与 SDD 显示「未接入」 |

## 当前实现（v0.1）

已在 Electron 桌面端跑通第一版，直接操作本机配置：

| 模块 | 状态 | 说明 |
|------|------|------|
| CLI 配置 | ✅ 可用 | 检测 Claude Code（PATH + 常见安装位置、版本、刷新）；Codex 显示规划中 |
| Provider 管理 | ✅ 可用 | 新增 / 编辑 / 删除；API Key 经系统钥匙串加密后存 `~/.agentdeck/providers.json`（0600） |
| Provider 切换 | ✅ 可用 | 写前备份到 `~/.agentdeck/backups/claude/<时间戳>/`，只增删托管的 `ANTHROPIC_*` 键，保留其它配置 |
| 启动终端 | ✅ 可用 | macOS Terminal，经 `osascript` 以 argv 传参；目录与参数校验 |
| 编辑器 | ✅ 可用 | 检测 VS Code / Cursor / Kiro / Trae CN，在编辑器中打开项目 |
| 设置 / 诊断 | ✅ 可用 | 主题、关闭到托盘、打开日志、导出脱敏诊断信息 |
| MCP / 技能 / 插件 / Rules | ⏳ 占位 | 页面已就位，静态目录与转换规则待实现 |
| 任务看板 | 📐 设计完成 | [docs/07](docs/07-task-board-design.md)，待实现 |
| Code / 会话 / 个人看板 | ⏳ 占位 | 后续阶段 |

安全基线：`contextIsolation` + `sandbox` + 无 Node 集成、预加载桥接、IPC 入参 Zod 校验与发送方校验、CSP、拒绝新窗口与外部导航；渲染进程始终拿不到 API Key。

## 运行

要求：Node.js 22+、pnpm。

```bash
pnpm install
pnpm dev        # 开发模式（Vite + Electron 热更新）
pnpm typecheck  # 主进程 + 渲染进程类型检查
pnpm build      # 构建到 out/
pnpm start      # 运行构建产物
```

测试不会修改真实 `~/.claude/settings.json`：Provider 切换 E2E 使用临时 `HOME` 运行；真实机器上只在用户点击「切换」并确认后写入，且写前备份。

## 一句话结论

AgentDeck 本质是一个 **本地桌面控制台**：把「装 CLI、配 Provider、装 MCP/Skill、录会话、看用量、转 Rules」收敛到一个 GUI 里，背后靠 **本地 HTTP 代理** 和 **各家 CLI 配置文件适配层** 工作。复刻的难点不在 UI，而在代理录制与配置托管；建议 UI 与本地静态目录先行，适配层按 CLI 逐个接入。
