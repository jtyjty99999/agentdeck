# 06 复刻路线图

## 1. 复刻目标（已确认）

做一个**真实可用的本地桌面工具**，按「本地模式」运行：

- 选 CLI → 检测/安装 → 配置 Provider → 选目录 → 启动终端
- 浏览/安装 MCP 与 Skills（内置静态目录）→ 管理启用状态
- Rules 转换（`.mdc` → `CLAUDE.md` / `AGENTS.md`）
- 开启本地代理 → 录制会话 → 查看历史 → 本地用量看板
- 高保真 UI：深色主题、全部页面、关键弹窗、空态/错误态

不做（首期）：登录/SSO、联网 MCP Hub、真实配额/SDD、用户助手、POPO 机器人、Agent Farm/Team、Code 真实终端会话。

## 2. 已确认决策

| # | 决策 | 结论 |
|---|------|------|
| 1 | 产品目标 | 真实可用的本地工具 |
| 2 | 登录 | 首期不做登录：本地模式，用户名取系统账户，预留认证接口 |
| 3 | 技术栈 | Electron + React + TypeScript + Vite |
| 4 | 配置范围 | 真机真实配置（首期 `~/.claude`；Codex 后置 `~/.codex`），写前强制备份 |
| 5 | CLI 范围 | 首期只做 Claude Code 完整闭环；Codex 第二适配器 |
| 6 | 编辑器 | 识别 Cursor / VS Code / Kiro / Trae CN，支持「在编辑器中打开项目」（P1） |
| 7 | 品牌 | AgentDeck，独立命名与视觉 |
| 8 | 市场 | 不实现 MCP Hub，改为打包内置静态目录（JSON + 包体） |
| 9 | Code 模块 | 首期静态原型（布局 + 假会话），不接 PTY |
| 10 | 个人看板 | 只做本地统计；配额/SDD 标「未接入」，不造数据 |
| 11 | 代理范围 | 首期只录制 Claude Code（Anthropic 协议） |

## 3. 分期计划

### Phase 0 — 工程底座（2–3 天）

- [ ] Electron + React + TS + Vite + Tailwind 脚手架，`contextIsolation` / `sandbox` 安全配置
- [ ] 设计 tokens 落地（CSS Variables + 主题切换，深浅两套）
- [ ] App Shell：自定义标题栏 / TopBar / Sidebar / StatusBar
- [ ] 路由与 404；Sidebar 折叠持久化；图标体系
- [ ] 基础 UI 组件：Button / Input / Toggle / Tabs / Card / Modal / Toast / EmptyState / Skeleton
- [ ] typed IPC 契约骨架（preload + main handler 注册），先返回本地占位数据

**验收**：应用可启动，侧栏全导航可点，深浅主题切换正常，组件展示页通过。

### Phase 1 — CLI 配置闭环（1 周）

- [ ] `CliManager`：探测 Claude Code 版本/路径（真实本机探测）；Codex 仅探测展示
- [ ] 安装/重装：首期实现 Claude Code；Codex 页签置灰「待支持」
- [ ] Provider 管理（新增/编辑/删除，API Key 存 Keychain）+ 切换确认 + 配置备份/恢复 + 接管开关
- [ ] 模型设置（四个 Anthropic 环境变量，含 `[1m]` 校验）
- [ ] 启动参数（命令行参数 / 环境变量 / 默认目录）
- [ ] 工作目录选择（系统对话框 + 最近目录）+ 启动终端（macOS Terminal/iTerm2，Windows 回退）
- [ ] 设置页（通用/通知/终端/本地代理/模型/数据/反馈日志）+ 保存条
- [ ] 关于页（版本、配置目录、诊断包导出；检测更新返回本地开发版）

**验收**：本机 Claude Code 可被识别；切换 Provider 后配置文件正确写入且原配置有备份、可恢复；点击启动终端能在指定目录运行 claude。

### Phase 2 — 内置目录与 Rules（1–1.5 周）

- [ ] 定义目录 schema：`resources/catalog/{mcp,skills,plugins}.json` + `packages/<kind>/<id>/<version>/`
- [ ] `CatalogPage` 通用化：推荐 / 搜索（本地过滤）/ 已安装 / 配置
- [ ] MCP：卡片、详情弹窗（README + 工具探测占位）、复制到缓存、安装到 Claude Code、管理开关、删除、覆盖确认
- [ ] Skills：复用 Catalog + 内容预览 + Claude Code Skills 目录配置
- [ ] 插件：复用 Catalog，先只读列表
- [ ] 编辑器：探测 VS Code / Cursor / Kiro / Trae CN，CLI 配置页展示「打开项目」
- [ ] Rules：检测 / 目标文件 / 转换 / 幂等 / 备份（受管标记 `agentdeck`）

**验收**：MCP 安装后目标 CLI 配置文件出现对应条目，「管理」Tab 开关可读可写；Rules 转换后 `CLAUDE.md` / `AGENTS.md` 受管区块正确且重复执行不重复累积。

### Phase 3 — 代理、会话与本地看板（1 周）

- [ ] `ProxyServer`：Anthropic `/v1/messages` 转发 + SSE tee（先只支持 Claude Code）
- [ ] 会话切分 + messages 落库 + token 统计 + 成本计算
- [ ] 会话列表（CLI 筛选、搜索、时间）、会话详情（对话流 + Token 分项）
- [ ] 分享按钮置灰（「本地模式未接入」）
- [ ] 个人看板：本地用量聚合（本月 Token/成本/进度条、近 24h、按 CLI 汇总）；配额/SDD 卡片标「未接入」
- [ ] StatusBar：代理开关与状态、日志查看器、模型状态弹窗（静态）
- [ ] 日志系统（滚动文件 + 脱敏）

**验收**：开启代理后从 AgentDeck 启动的 Claude Code 请求被记录；会话列表与用量在 1s 内可见；关闭代理后列表给出引导。

### Phase 4 — Code 静态原型与打磨（1 周）

- [ ] Code 工作区静态原型：三栏布局、会话列表、假对话、Agent 面板
- [ ] 帮助中心占位（页面结构 + 未接入提示）
- [ ] Agent 管理列表（本地静态数据）
- [ ] 托盘、开机自启、关闭最小化、桌面悬浮窗
- [ ] 反馈日志打包（zip 系统信息 + 日志，本地保存）
- [ ] 全量走查：空态、错误态、键盘、对比度、窗口最小尺寸
- [ ] 打包：macOS dmg / Windows nsis（Linux AppImage 可选）

**验收**：设计文档中的页面 100% 可达；关键流程无阻断性缺陷；打包产物可安装运行。

### Phase 5 — 可选延伸（不承诺）

- [ ] Code 接入 node-pty，运行真实 CLI 会话
- [ ] 远端目录 / SSO / 配额 / SDD 服务接入
- [ ] electron-updater 真实更新通道
- [ ] Agent Farm / Team

## 4. 任务依赖

```
Phase 0 ──► Phase 1 ──► Phase 2 ──► Phase 3 ──► Phase 4 ──► Phase 5
   │            │            │            │
   └─ tokens/UI └─ 适配层 └─ 目录+Rules └─ 代理录制
                 └──────────┘
              Phase 2 的安装依赖 Phase 1 的配置写入能力
              Phase 3 依赖 Phase 1 的 Provider/代理注入
```

- 目录 schema 可在 Phase 0 先定稿，Phase 2 直接填充数据
- Phase 2 与 Phase 3 无强依赖，人手足够可并行

## 5. 验收清单（整体）

- [ ] 冷启动 < 2s
- [ ] 首次使用 5 分钟内跑通「装 CLI → 启动终端」
- [ ] Provider 切换可备份/恢复，失败自动回滚
- [ ] MCP 安装到 Claude Code 状态一致、可开关
- [ ] Rules 重复转换幂等
- [ ] 代理开启时 CLI 正常对话，会话/用量可查；关闭时不影响 CLI
- [ ] 深浅主题所有页面可用；最小窗口 1080×720 下无横向滚动
- [ ] 无密钥落盘/入日志；渲染进程无 Node 权限
- [ ] macOS/Windows 打包产物可安装启动（Linux 可选）

## 6. 下一步

1. Phase 0 脚手架 + 设计 tokens + Shell 落地
2. 先做 CLI 配置页（P0 核心），用真实本机环境验证
3. 再做 Catalog 页，把内置目录与安装链路打通
4. 最后做代理录制，让会话与看板有真实数据

> 可选：正式写代码前，先用 1–2 天产出一个可点击的 HTML 原型（覆盖主要页面与主题），确认视觉与交互后再进入 Phase 0。
