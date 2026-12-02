# 05 技术架构设计

## 1. 总体架构

```
┌──────────────────────────────────────────────────────────────────────┐
│                       AgentDeck (桌面应用 · 本地模式)                 │
│                                                                      │
│  ┌────────────────────────────┐   IPC (contextBridge, typed)          │
│  │ Renderer (React SPA)       │◄──────────────┐                      │
│  │  - 页面 / 状态 / 主题       │               │                      │
│  └────────────────────────────┘               ▼                      │
│                                    ┌──────────────────────────────┐   │
│                                    │ Main Process (Node)           │   │
│                                    │  - CLI Manager               │   │
│                                    │  - Config Adapters           │   │
│                                    │  - Catalog Client (内置目录) │   │
│                                    │  - Rules Service             │   │
│                                    │  - Session/Usage Service     │   │
│                                    │  - Tray / Updater(预留)      │   │
│                                    │  - Local Proxy Server        │   │
│                                    └───────┬──────────┬───────────┘   │
│                                            │          │               │
│              ┌─────────────────────────────┘          └────────────┐  │
│              ▼                                                     ▼  │
│   ┌────────────────────┐                                  ┌──────────┴──┐
│   │ SQLite (data.db)    │                                  │ 子进程/系统  │
│   │ 会话 / 用量 / 配置   │                                  │ claude/codex │
│   └────────────────────┘                                  │ 终端 App      │
│                                                           └─────────────┘
└───────────────────────┬──────────────────────────────────────────────┘
                        │ 本机通信 / 代理转发上游
        ┌───────────────┼─────────────────┬──────────────────┐
        ▼               ▼                 ▼                  ▼
   本机 CLI 配置    内置 JSON 目录     本地 SQLite      Provider 上游 API
~/.claude / ~/.codex  catalog/*.json   会话 / 用量      （HTTPS，仅代理转发）
```

## 2. 技术选型（已确认）

> 结论已确认：Electron + React + TypeScript + Vite。下表为具体依赖选择。

| 层 | 选择 | 理由 | 备选 |
|----|------|------|------|
| 桌面壳 | **Electron 30+** | Node 生态直接可用：HTTP 代理、子进程、文件配置、终端拉起；跨平台打包成熟 | Tauri 2（包体小，但 Rust 侧要重写代理/适配） |
| UI | React 18 + TypeScript + Vite | 生态成熟、组件丰富、迭代快 | Vue 3 |
| 样式 | Tailwind CSS + CSS Variables | token 化主题切换容易 | CSS Modules |
| 组件 | Radix UI / shadcn 风格自研 | 可访问性 + 可完全定制视觉 | Arco/AntD |
| 状态 | Zustand + TanStack Query | 轻量；服务端状态缓存/重试 | Redux Toolkit |
| 路由 | React Router（Hash） | 桌面端无服务端，Hash 更稳 | — |
| 本地库 | better-sqlite3（WAL） | 同步 API 简单、性能好 | lowdb（数据量小可用） |
| 配置格式 | JSON / TOML 读写 | 对应各 CLI | — |
| 日志 | winston + 滚动文件 | 分级、文件落盘 | pino |
| 打包 | electron-builder | dmg / nsis / AppImage | electron-forge |
| 密钥 | keytar / safeStorage | 系统钥匙串保存 Provider API Key | — |

## 3. 进程模型

### 3.1 Main Process 职责

| 模块 | 职责 |
|------|------|
| `CliManager` | 探测/安装/升级 CLI，查询版本，拉起终端并注入环境变量 |
| `ConfigAdapter` | 各 CLI 配置的读/写/备份/恢复，MCP/Skill 安装与状态读取 |
| `ProxyServer` | 本地 HTTP 代理，转发上游、流式回传、录制会话、统计 Token |
| `CatalogClient` | 读取随包发布的静态目录 JSON，本地过滤/搜索，不做联网请求 |
| `RulesService` | 扫描 `.mdc`，渲染并合并到受管区块 |
| `UsageService` | 聚合本地代理录制的用量（配额/SDD 接口预留，不实现） |
| `AssistantService` | 诊断/问答会话，读取本地状态与日志（P2，可后置） |
| `Updater` | 预留接口；首期仅返回「当前为本地开发版」 |
| `Tray/Window` | 托盘、最小化、开机自启、悬浮窗 |

### 3.2 Preload 暴露的 API（示例）

```ts
// preload/index.ts
contextBridge.exposeInMainWorld('deck', {
  // 首期仅本地模式；getSession 返回 { mode:'local', username }，后续接 SSO 只替换实现
  auth: {
    getSession: () => ipcRenderer.invoke('auth:session'),
  },
  cli: {
    list: () => ipcRenderer.invoke('cli:list'),
    detect: (cli) => ipcRenderer.invoke('cli:detect', cli),
    install: (cli) => ipcRenderer.invoke('cli:install', cli),
    launch: (payload) => ipcRenderer.invoke('cli:launch', payload),
    setProvider: (payload) => ipcRenderer.invoke('cli:set-provider', payload),
    setTakeover: (payload) => ipcRenderer.invoke('cli:set-takeover', payload),
  },
  editors: {
    list: () => ipcRenderer.invoke('editors:list'),
    openProject: (id, dir) => ipcRenderer.invoke('editors:open-project', id, dir),
  },
  catalog: {
    list: (kind, params) => ipcRenderer.invoke('catalog:list', kind, params),
    detail: (kind, id) => ipcRenderer.invoke('catalog:detail', kind, id),
    cache: (kind, id) => ipcRenderer.invoke('catalog:cache', kind, id),
    install: (kind, id, cli) => ipcRenderer.invoke('catalog:install', kind, id, cli),
    uninstall: (kind, id, cli) => ipcRenderer.invoke('catalog:uninstall', kind, id, cli),
    setEnabled: (kind, id, cli, enabled) => ipcRenderer.invoke('catalog:enable', kind, id, cli, enabled),
  },
  proxy: {
    status: () => ipcRenderer.invoke('proxy:status'),
    start: () => ipcRenderer.invoke('proxy:start'),
    stop: () => ipcRenderer.invoke('proxy:stop'),
    onStatus: (cb) => ipcRenderer.on('proxy:status', cb),
  },
  sessions: {
    list: (params) => ipcRenderer.invoke('sessions:list', params),
    detail: (id) => ipcRenderer.invoke('sessions:detail', id),
    share: (id) => ipcRenderer.invoke('sessions:share', id), // 预留：首期返回未接入
  },
  rules: {
    detect: (dir) => ipcRenderer.invoke('rules:detect', dir),
    convert: (payload) => ipcRenderer.invoke('rules:convert', payload),
  },
  settings: {
    get: () => ipcRenderer.invoke('settings:get'),
    save: (settings) => ipcRenderer.invoke('settings:save', settings),
    export: () => ipcRenderer.invoke('settings:export'),
    import: () => ipcRenderer.invoke('settings:import'),
  },
  app: {
    getAbout: () => ipcRenderer.invoke('app:about'),
    checkUpdate: () => ipcRenderer.invoke('app:check-update'),
    openLogs: () => ipcRenderer.invoke('app:open-logs'),
    submitFeedback: () => ipcRenderer.invoke('app:submit-feedback'),
  },
})
```

安全约束：`contextIsolation: true`、`nodeIntegration: false`、`sandbox: true`；IPC 参数全部 Zod 校验；渲染进程不允许直接拼 shell 命令。

## 4. 本地代理设计（核心难点）

### 4.1 拓扑

```
claude / codex CLI
      │  ANTHROPIC_BASE_URL=http://127.0.0.1:15721
      │  Authorization: Bearer <deck-proxy-token>
      ▼
AgentDeck Proxy (Node http)
      ├─ 鉴权（仅本机 + 随机 token）
      ├─ 路由匹配：/v1/messages、/v1/chat/completions、/v1/models
      ├─ 注入上游凭据（从 keychain 取 Provider token）
      ├─ 转发（流式 SSE tee）
      ├─ 解析用量：input / output / cache_read / cache_creation
      └─ 异步写 SQLite（sessions / messages / usage_daily）
```

### 4.2 关键设计

| 问题 | 方案 |
|------|------|
| 识别请求属于哪家 CLI | 启动时通过环境变量注入 `X-AgentDeck-Cli`；缺失时按路径 + UA 启发式判断 |
| 会话切分 | 优先使用请求体里的会话/对话标识；否则按「首条 system 相似度 + 30min 空闲窗口」聚合 |
| 流式响应 | 不缓冲整包；`pipe` 回传同时 tap 数据解析 SSE `message_delta` 里的 usage |
| Token 统计 | Anthropic `usage` 字段；OpenAI `usage.prompt_tokens/completion_tokens`；缓存读写在 Anthropic 字段中单独计 |
| 成本计算 | 内置模型价目表（可配置），按 token × 单价，落库快照 |
| 鉴权 | Proxy 只监听 127.0.0.1；每次启动生成随机 token 写入 CLI 环境变量；拒绝非本机来源 |
| 故障隔离 | 上游失败原样透传错误码；代理自身异常记录日志并返回 502 + 诊断文案；不影响 CLI 重试 |
| 端口占用 | 启动失败返回明确错误；设置页可改端口与监听 IP |
| 隐私 | 不记录 Authorization；请求/响应原文可选开关；分享前脱敏 |

### 4.3 伪代码

```ts
server.on('request', async (req, res) => {
  if (!isLoopback(req) || req.headers['x-deck-token'] !== proxyToken) return deny(res)
  const cli = req.headers['x-agentdeck-cli'] ?? detectCli(req)
  const upstream = resolveProvider(req.url)

  const chunks: Buffer[] = []
  const upstreamRes = await forward(req, upstream) // 注入真实凭据
  res.writeHead(upstreamRes.statusCode, upstreamRes.headers)

  upstreamRes.on('data', (chunk) => {
    res.write(chunk)
    chunks.push(chunk)          // tee 录制
  })
  upstreamRes.on('end', () => {
    res.end()
    recorder.enqueue({ cli, url: req.url, body: reqBody, response: chunks })
  })
})
```

## 5. CLI 配置适配层

### 5.1 接口

```ts
export interface CliAdapter {
  readonly id: 'claude' | 'codex'
  detect(): Promise<{ installed: boolean; version?: string; path?: string }>
  install(onProgress: (p: number, msg: string) => void): Promise<void>

  // 配置托管
  backup(): Promise<string>                      // 返回备份目录
  restore(backupId: string): Promise<void>
  setProvider(p: ProviderConfig): Promise<void>
  getProviderState(): Promise<{ providerId: string; takenOver: boolean }>
  setTakeover(enabled: boolean): Promise<void>

  // MCP / Skills
  listMcps(): Promise<InstalledMcp[]>
  installMcp(mcp: McpPackage): Promise<void>
  setMcpEnabled(id: string, enabled: boolean): Promise<void>
  removeMcp(id: string): Promise<void>
  getSkillsDir(): Promise<string>
  setSkillsDir(dir: string): Promise<void>
  installSkill(skill: SkillPackage): Promise<void>
  listSkills(): Promise<InstalledSkill[]>
}
```

### 5.2 实现范围

| CLI | 优先级 | 配置位置 | Provider 注入 | MCP 位置 | Skills 目录 |
|-----|--------|----------|---------------|----------|-------------|
| Claude Code | P0（首期完整） | `~/.claude/settings.json`（env） | `ANTHROPIC_BASE_URL` / `ANTHROPIC_AUTH_TOKEN` / `ANTHROPIC_MODEL` 等 | `~/.claude.json` 或项目 `.mcp.json` | `~/.claude/skills` |
| Codex | P1（第二适配器） | `~/.codex/config.toml` + `~/.codex/auth.json` | `model_providers.*.base_url` / `wire_api` / `env_key` | `~/.codex/config.toml` 的 `mcp_servers` | `~/.agents/skills` |

> 参考产品的第三家 CLI 首期不接：其配置目录保持不动，界面上不出现其页签与安装目标。

实现要点：

- **写前备份**：每次修改前复制到 `~/.agentdeck/backups/<cli>/<ISO时间>/`，保留最近 N 份
- **原子写**：写临时文件 → `rename`，避免半写坏配置
- **INV：配置文件是事实来源**：管理页的状态每次从文件重新解析，不做内存缓存
- **接管开关关闭**：恢复备份并停止写入
- **外部修改**：文件 mtime 变化时重读；冲突以文件为准

### 5.3 编辑器适配（P1）

```ts
export interface EditorAdapter {
  readonly id: 'vscode' | 'cursor' | 'kiro' | 'trae'
  readonly name: string
  detect(): Promise<{ installed: boolean; version?: string; cliPath?: string }>
  openProject(dir: string): Promise<void>
}
```

| 编辑器 | CLI 路径（本机实测 2026-12-02） | 能力 |
|--------|--------------------------------|------|
| VS Code | `/usr/local/bin/code`（1.143.1） | 探测 + 打开项目 |
| Cursor | `/Applications/Cursor.app/Contents/Resources/app/bin/cursor`（3.14.7） | 探测 + 打开项目 |
| Kiro | `/Applications/Kiro.app/Contents/Resources/app/bin/code`（0.2.13） | 探测 + 打开项目 |
| Trae CN | `/Applications/Trae CN.app/Contents/Resources/app/bin/code`（1.107.1） | 探测 + 打开项目 |

- 路径按平台探测，不硬编码；`openProject` 只执行 `<cli> <dir>`，不注入环境变量
- 不读写编辑器配置；CodeWave（无 CLI）与 Xcode 不纳入
- 探测结果缓存，失败降级为「未检测到编辑器」，不阻断 CLI 流程

## 6. 内置目录（MCP / Skills / Plugins）

> 已确认：不实现联网 MCP Hub。目录以打包 JSON + 包体随应用发布，安装管线保持完整。

```
resources/catalog/                    # 只读，随应用版本发布
├── mcp.json / skills.json / plugins.json
└── packages/<kind>/<id>/<version>/   # README、SKILL.md、manifest（含 sha256）

list/search ──► CatalogClient（主进程读取 + 内存过滤，无网络）
                     │
 点击安装 ▼
install ──► 读取打包包体 → 复制到 ~/.agentdeck/cache/<kind>/<id>/<version>/
                     │  校验 manifest + sha256
                     ▼
convert ──► 转成目标 CLI 的 canonical 配置（command/args/env 或 url/headers）
                     │
write ──► 写目标 CLI 配置（同名确认 → 覆盖；写前备份）
                     │
verify ──► 重新读取配置，刷新「管理」状态
```

- 目录随应用升级而更新；推荐、搜索、详情、安装全部离线可用
- 搜索 = 本地关键词 + 标签过滤；空结果文案与在线版一致
- 已安装状态：`enabled` 读配置解析；删除即移除对应配置项
- 包安全：只允许声明式配置，不在主进程执行下载/包内代码；MCP 子进程由 CLI 自己拉起
- 预留：未来接远端目录时只替换 `CatalogClient` 数据源，安装管线不变

## 7. Rules 转换引擎

```
scan(dir) = glob(".agentdeck/rules/*.mdc")
  → parse frontmatter（description / globs / alwaysApply）
  → 按文件名排序渲染为 Markdown 段落

render(target, sections):
  block = `<!-- agentdeck:begin rules (managed) -->\n${...}\n<!-- agentdeck:end rules -->`
  if target 存在 managed 区块 → 原位替换
  else → 追加到文件末尾（前置空行）
  → 原子写；写前备份
```

保证：原始 `.mdc` 只读；受管区块外内容逐字节保留；重复执行幂等。

## 8. 数据层

### 8.1 目录

```
~/.agentdeck/
├── data.db                 # SQLite（WAL）
├── settings.json           # 用户设置
├── backups/<cli>/<ts>/     # 配置备份
├── cache/mcp|skills/<id>/<ver>/
├── logs/agentdeck-gui.log
└── runtime/proxy.json      # 端口、临时 token（0600）
```

### 8.2 表结构

```sql
CREATE TABLE providers (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, kind TEXT NOT NULL, -- anthropic | openai-compat | custom
  base_url TEXT, model_map_json TEXT, created_at TEXT NOT NULL
);

CREATE TABLE cli_installs (
  cli TEXT PRIMARY KEY, version TEXT, path TEXT, installed_at TEXT
);

CREATE TABLE sessions (
  id TEXT PRIMARY KEY, cli TEXT NOT NULL, provider TEXT, title TEXT,
  cwd TEXT, started_at TEXT NOT NULL, last_active_at TEXT NOT NULL,
  token_input INTEGER DEFAULT 0, token_output INTEGER DEFAULT 0,
  token_cache_read INTEGER DEFAULT 0, token_cache_write INTEGER DEFAULT 0,
  cost REAL DEFAULT 0, share_url TEXT
);
CREATE INDEX idx_sessions_cli_time ON sessions(cli, last_active_at DESC);

CREATE TABLE messages (
  id TEXT PRIMARY KEY, session_id TEXT NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  role TEXT NOT NULL, model TEXT, content TEXT, raw_json TEXT, ts TEXT NOT NULL
);
CREATE INDEX idx_messages_session ON messages(session_id, ts);

CREATE TABLE usage_daily (
  day TEXT NOT NULL, cli TEXT NOT NULL, provider TEXT NOT NULL,
  token_input INTEGER DEFAULT 0, token_output INTEGER DEFAULT 0,
  token_cache_read INTEGER DEFAULT 0, token_cache_write INTEGER DEFAULT 0,
  cost REAL DEFAULT 0,
  PRIMARY KEY (day, cli, provider)
);

CREATE TABLE installed_assets (
  id TEXT PRIMARY KEY, kind TEXT NOT NULL,        -- mcp | skill | plugin
  asset_id TEXT NOT NULL, cli TEXT NOT NULL, version TEXT,
  enabled INTEGER DEFAULT 1, config_json TEXT,
  installed_at TEXT NOT NULL, UNIQUE(kind, asset_id, cli)
);

CREATE TABLE rules_runs (
  id TEXT PRIMARY KEY, project_dir TEXT NOT NULL,
  source_count INTEGER, targets_json TEXT, created_at TEXT NOT NULL
);

CREATE TABLE cron_tasks (
  id TEXT PRIMARY KEY, name TEXT, cron TEXT, prompt TEXT,
  enabled INTEGER DEFAULT 1, last_run_at TEXT
);

CREATE TABLE agents (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, kind TEXT, -- local | remote
  status TEXT, workspace TEXT, last_active_at TEXT
);

CREATE TABLE settings (key TEXT PRIMARY KEY, value_json TEXT);
```

## 9. 预留服务端接口（首期不实现）

> 已确认首期纯本地：代码中不发起任何远端请求；以下能力保留接口形状，UI 显示「未接入」。将来接入时以 Adapter 注入，不改变本地链路。

| 能力 | 预留接口 | 首期替代 |
|------|----------|----------|
| 账户 | `GET /auth/session` | 本地模式：`{ mode:'local', username }` |
| 会话分享 | `POST /api/sessions/:id/share` | 按钮禁用，提示「本地模式未接入」 |
| 配额 | `GET /api/quota` | 看板卡片标「未接入」 |
| 远端用量 | `GET /api/usage?from=&to=` | 本地 SQLite 聚合 |
| SDD | `GET /api/sdd/specs?month=` | 卡片标「未接入」 |
| 更新 | `GET /api/updates/latest` | 返回「当前为本地开发版」 |
| 反馈上传 | `POST /api/feedback` | 本地导出诊断包（脱敏） |
| 远端目录 | `GET /api/market/*` | 内置静态目录（见第 6 节） |

## 10. 安全设计

- 密钥只存系统钥匙串（keytar / electron safeStorage），不落 `settings.json`，也不写入任何 CLI 配置文件之外的明文位置
- 代理仅绑定 127.0.0.1，请求必须带随机 token；校验 `Origin`/来源进程
- 日志全量脱敏：Authorization、API Key、token、cookie、用户路径中的用户名可选打码
- 渲染进程无 Node 能力；所有文件/命令操作走白名单 IPC
- 导出配置默认剔除密钥；导入需确认
- 内置包校验 sha256；不执行包内脚本
- CSP：`default-src 'self'`；不允许远程脚本

## 11. 非功能需求

| 项 | 目标 |
|----|------|
| 冷启动 | < 2s（不含网络检查） |
| 页面切换 | < 100ms |
| 代理吞吐 | 单流不额外增加 > 5ms 缓冲；大响应内存占用可控（流式 tee，必要时落临时文件） |
| 数据量 | 10 万条消息下列表分页/虚拟滚动流畅 |
| 离线 | 全部首期功能离线可用（目录、安装、Rules、代理、看板均为本地） |
| 平台 | macOS（ARM/Intel）、Windows x64、Linux AppImage |
| 日志 | 默认 Info，`AGENTDECK_DEBUG=1` 提升 Debug；滚动保留 7 天 |

## 12. 建议目录结构

```
ide-hub/
├── electron/
│   ├── main/
│   │   ├── index.ts
│   │   ├── ipc/                 # 按域注册 handler
│   │   ├── proxy/               # ProxyServer + recorder
│   │   ├── adapters/            # claude.ts / codex.ts / editors.ts
│   │   ├── services/            # catalog / rules / usage / assistant
│   │   ├── store/               # sqlite + migrations
│   │   └── utils/               # paths, backup, atomic-write, logger
│   └── preload/index.ts
├── resources/
│   └── catalog/                 # 内置目录 JSON + 包体（只读）
├── src/
│   ├── app/                     # providers, router, theme
│   ├── components/              # ui/ + domain/
│   ├── pages/
│   │   ├── cli/ mcp/ skills/ plugins/ rules/
│   │   ├── sessions/ dashboard/ settings/ about/ help/
│   │   └── code/ agents/
│   ├── hooks/  stores/  lib/  styles/
│   └── types/                   # 共享类型 + IPC 契约
├── docs/
└── package.json
```

## 13. 关键风险与对策

| 风险 | 影响 | 对策 |
|------|------|------|
| 各家 CLI 配置格式频繁变化 | 适配层失效 | 适配层独立包 + 版本探测 + 解析失败降级（只读展示 + 手动编辑入口） |
| 代理录制难以准确切分会话 | 历史列表混乱 | 优先用请求内会话标识；启发式兜底；允许手动合并/重命名（P2） |
| SSE 流式 tee 增加延迟/内存 | CLI 卡顿 | 背压控制；仅保留必要字段；大包落临时文件 |
| 上游 Provider 不可达 | 代理转发失败 | 原样透传错误码 + 诊断文案；连接检查入口；不重试写坏会话 |
| 品牌/合规 | 法务风险 | 已确认使用独立品牌：AgentDeck，独立命名与视觉 |
| 多平台终端拉起差异大 | 启动失败 | 平台适配矩阵 + 回退默认终端 + 明确错误 |
