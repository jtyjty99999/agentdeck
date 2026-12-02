/* AgentDeck prototype — icons and mock data (no dependencies) */
(() => {
  'use strict';

  /* ---------- icons (Lucide-style, 1.7 stroke) ---------- */
  const ICONS = {
    terminal: '<path d="M4 17l6-6-6-6"/><path d="M12 19h8"/>',
    bot: '<rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="2"/><path d="M12 7v4"/><path d="M8 16h.01"/><path d="M16 16h.01"/>',
    plug: '<path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v3a6 6 0 0 1-12 0V8Z"/>',
    package: '<path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    compare: '<circle cx="18" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M13 6h3a2 2 0 0 1 2 2v7"/><path d="M11 18H8a2 2 0 0 1-2-2V9"/>',
    history: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',
    dashboard: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1.1-1.55 1.7 1.7 0 0 0-1.88.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0 .34-1.87 1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.09a1.7 1.7 0 0 0 1.55-1.1 1.7 1.7 0 0 0-.34-1.88l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34H9a1.7 1.7 0 0 0 1-1.55V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1 1.55 1.7 1.7 0 0 0 1.88-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87V9a1.7 1.7 0 0 0 1.55 1H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.51 1Z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-5"/><path d="M12 8h.01"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 2-3 4"/><path d="M12 17h.01"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    chevronRight: '<path d="m9 18 6-6-6-6"/>',
    folder: '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
    play: '<path d="m7 4 13 8-13 8Z"/>',
    refresh: '<path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    x: '<path d="M18 6 6 18"/><path d="M6 6l12 12"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    trash: '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    edit: '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4Z"/>',
    activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/><path d="M16 13H8"/><path d="M16 17H8"/><path d="M10 9H8"/>',
    sparkles: '<path d="m12 3-1.9 5.1L5 10l5.1 1.9L12 17l1.9-5.1L19 10l-5.1-1.9Z"/><path d="M19 15l-.9 2.1L16 18l2.1.9L19 21l.9-2.1L22 18l-2.1-.9Z"/>',
    arrowUp: '<path d="M12 19V5"/><path d="m5 12 7-7 7 7"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',
    cpu: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/><rect x="9" y="9" width="6" height="6" rx="1"/>',
    code: '<path d="m16 18 6-6-6-6"/><path d="m8 6-6 6 6 6"/>',
    columns: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/><path d="M15 3v18"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
    zap: '<path d="M13 2 3 14h7l-1 8 10-12h-7Z"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/>',
    monitor: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',
    message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z"/>'
  };
  const icon = (name, size = 16) =>
    `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;


  /* ---------- data ---------- */
  const MCP = [
    { id: 'popo', name: 'POPO MCP', version: '1.0.0', author: 'renzhong01', transport: 'remote', tags: ['企业 IM', '消息'], desc: '基于 Model Context Protocol 构建的 POPO 能力扩展，把消息、群组与文档操作以标准工具暴露给 Coding Agent。', tools: ['send_message', 'search_group', 'read_doc'], readme: ['POPO MCP 把企业 IM 的常用操作封装成 MCP 工具，Agent 可以在获得授权后发送消息、检索群组和读取文档。', '## 能力', '支持消息发送、群组搜索、文档读取三类工具。所有操作复用 POPO 既有权限模型，不会绕过管理员配置。'] },
    { id: 'yixiezuo', name: '【官方】易协作 MCP', version: '1.0.0', author: 'ruanyawen', transport: 'remote', tags: ['项目管理', '工单'], desc: '官方推出的易协作 MCP Server 正式版，覆盖任务全生命周期管理与协作配置，支持任务单、工时、依赖关系与查询统计。', tools: ['create_issue', 'update_issue', 'query_sprint'], readme: ['易协作 MCP 是官方维护的远程 MCP Server，覆盖任务全生命周期管理。', '## 能力', '新建任务单、更新状态、登记工时、查询迭代与统计。适合把需求整理和进度同步交给 Agent。'] },
    { id: 'chrome', name: 'Chrome DevTools MCP', version: '0.2.7', author: 'gzhuangxiong', transport: 'local', tags: ['浏览器', '调试'], desc: '让 Coding Agent 控制并检查 Chrome 浏览器，读取页面结构、网络请求与控制台输出，用于前端调试与自动化验证。', tools: ['open_page', 'get_console', 'screenshot'], readme: ['Chrome DevTools MCP 让 Agent 通过 DevTools 协议操作浏览器。', '## 能力', '打开页面、读取 DOM 与控制台、抓取网络请求、截图。适合复现前端问题并验证修复结果。'] },
    { id: 'excel', name: 'Excel MCP Server', version: '1.0.0', author: 'gzzhangkai2014', transport: 'local', tags: ['文件', '表格'], desc: '在本地 Excel 环境中提供 MCP 能力，支持读取工作簿、搜索数据、计算已用区域以及安全写入等常用操作。', tools: ['read_sheet', 'write_cell', 'used_range'], readme: ['Excel MCP Server 面向本地 Excel 文件，提供读写与查询工具。', '## 能力', '读取工作表、搜索单元格、计算已用区域、批量写入。写入前建议先备份工作簿。'] },
    { id: 'km', name: 'KM MCP', version: '1.1.0', author: 'gzguoguinan', transport: 'local', tags: ['知识库'], desc: '读取 KM 知识库中的文章内容，支持通过 KM 文章链接获取正文与元信息，适合把团队知识接入 Agent 上下文。', tools: ['get_article', 'search_km'], readme: ['KM MCP 提供知识库文章读取能力。', '## 能力', '按链接读取正文、按关键词搜索文章。仅读取当前账号有权限的内容。'] },
    { id: 'tdata', name: 'Tdata-MCP 公共集群服务', version: '1.0.0', author: '_dayu_sys', transport: 'remote', tags: ['数据', '分析'], desc: '面向数据查询场景的公共集群 MCP 服务，提供受控的数据集访问与查询能力。', tools: ['list_datasets', 'query'], readme: ['Tdata MCP 连接公共数据集群，提供数据集查询工具。', '## 能力', '列出可用数据集、执行受限查询。查询结果按账号权限过滤。'] },
    { id: 'gitlab', name: 'GitLab MCP', version: '0.9.0', author: 'devtools-labs', transport: 'local', tags: ['Git', 'CI'], desc: '把 GitLab 项目、Issue、合并请求与流水线状态接入 Agent，方便在编码过程中直接查上下文。', tools: ['list_mrs', 'get_pipeline', 'create_issue'], readme: ['GitLab MCP 提供仓库协作相关的只读与写入工具。', '## 能力', '查询合并请求、读取流水线状态、创建 Issue。建议使用只读 token 起步。'] },
    { id: 'brainmaker', name: 'BrainMaker MCP', version: '1.2.0', author: 'brainmaker', transport: 'remote', tags: ['记忆', '知识'], desc: '为 Agent 提供长期记忆与知识检索能力，将项目背景、决策记录沉淀为可检索的上下文。', tools: ['remember', 'recall'], readme: ['BrainMaker MCP 提供记忆写入与检索。', '## 能力', '按项目写入决策与背景，后续会话中按语义检索召回。'] },
    { id: 'filesystem', name: 'Filesystem MCP', version: '2.0.0', author: 'modelcontextprotocol', transport: 'local', tags: ['文件系统'], desc: '受控地读写指定目录内的文件，提供列目录、读取、写入与搜索等基础工具，适合本地项目操作。', tools: ['read_file', 'write_file', 'search_files'], readme: ['Filesystem MCP 只允许访问显式授权的目录。', '## 能力', '列目录、读取/写入文件、按名称搜索。路径越界会被拒绝。'] }
  ];
  const SKILLS = [
    { id: 'review', name: '代码评审助手', version: '1.0.0', author: 'agentdeck', transport: 'local', tags: ['评审', '质量'], desc: '按团队规范检查改动，输出按严重级别分组的评审意见，并给出可执行的修复建议。', tools: [], readme: ['# 代码评审助手', '你是一名严格的代码评审员。先读 diff，再按 CRITICAL / HIGH / MEDIUM / LOW 分组输出问题。', '## 输出要求', '每条问题包含文件与行号、失败场景、修复建议。'] },
    { id: 'spec', name: '需求拆解', version: '0.8.0', author: 'agentdeck', transport: 'local', tags: ['规划', 'SDD'], desc: '把一段需求拆成可验收的任务清单，标注依赖、风险与建议实现顺序。', tools: [], readme: ['# 需求拆解', '输入需求描述，输出任务清单与验收标准。', '## 规则', '每个任务不超过一天；显式列出依赖和风险。'] },
    { id: 'frontend', name: '前端组件生成', version: '1.1.0', author: 'agentdeck', transport: 'local', tags: ['前端', '组件'], desc: '按现有设计 token 与组件风格生成 React + TypeScript 组件，包含状态、空态与可访问性处理。', tools: [], readme: ['# 前端组件生成', '先读取项目中的设计 token 与相邻组件，再生成同风格的 React 组件。', '## 检查项', '键盘可达、focus 环、空态与错误态齐全。'] }
  ];
  const CATALOGS = { mcp: MCP, skill: SKILLS };
  const KIND_LABEL = { mcp: 'MCP', skill: '技能', plugin: '插件' };

  const SESSIONS = [
    { id: 's1', title: '重构 Provider 配置适配层', cwd: 'ide-hub', time: '12 分钟前', tokens: 128430, provider: 'Anthropic 官方', messages: [
      { role: 'user', text: '把 ClaudeProvider 的配置写入抽成独立 adapter，保持现有备份逻辑不变。' },
      { role: 'assistant', text: '我会先读 `electron/adapters/claude.ts` 和现有备份工具，再把 setProvider 拆成“生成配置 → 备份 → 原子写”三步。', tool: 'Read electron/adapters/claude.ts' },
      { role: 'user', text: '注意接管开关关闭时不能写任何文件。' },
      { role: 'assistant', text: '已处理：setTakeover(false) 会先恢复最近备份，再 return 早退；所有写入路径都在 takeover 为真时才执行。' }
    ] },
    { id: 's2', title: '排查 Claude Code 启动超时', cwd: 'zodiac', time: '2 小时前', tokens: 64210, provider: '自建中转', messages: [
      { role: 'user', text: '启动终端后 claude 一直卡在 connecting，帮我看下代理日志。' },
      { role: 'assistant', text: '日志里 `127.0.0.1:15721` 连接被拒绝，代理进程没有起来。先检查端口占用，再重启代理。' }
    ] },
    { id: 's3', title: '生成 AgentDeck 信息架构', cwd: 'ide-hub', time: '昨天', tokens: 312880, provider: 'Anthropic 官方', messages: [
      { role: 'user', text: '按新版设计梳理导航分组和路由。' },
      { role: 'assistant', text: '已输出安装与配置 / 工具箱 / 数据 / 系统四组导航，并保留 Hub、Code、Remote 三个顶层工作区。' }
    ] },
    { id: 's4', title: '会话代理录制调试', cwd: 'agentdeck', time: '2 天前', tokens: 98700, provider: 'Anthropic 官方', messages: [
      { role: 'user', text: 'SSE 流式响应怎么边转发边统计 usage？' },
      { role: 'assistant', text: '在 pipe 回传的同时 tap chunk，增量解析 `message_delta` 里的 usage，结束时统一落库。' }
    ] }
  ];

  const RULES = [
    { file: 'code-style.mdc', desc: '不可变数据、函数规模与命名约定', applies: 'alwaysApply: true' },
    { file: 'api-conventions.mdc', desc: 'HTTP 接口响应信封与错误码规范', applies: 'globs: src/api/**' },
    { file: 'review-checklist.mdc', desc: '提交前自检清单与安全红线', applies: 'alwaysApply: false' }
  ];

  const EDITORS = [
    { id: 'vscode', name: 'VS Code', version: '1.143.1', path: '/usr/local/bin/code' },
    { id: 'cursor', name: 'Cursor', version: '3.14.7', path: 'App 内 bin/cursor' },
    { id: 'kiro', name: 'Kiro', version: '0.2.13', path: 'App 内 bin/code' },
    { id: 'trae', name: 'Trae CN', version: '1.107.1', path: 'App 内 bin/code' }
  ];

  const NAV_GROUPS = [
    { label: '安装与配置', items: [
      { page: 'cli', label: 'CLI 配置', icon: 'terminal' },
      { page: 'agents', label: 'Agent 管理', icon: 'bot', badge: '1/1' }
    ] },
    { label: '工具箱', items: [
      { page: 'mcp', label: 'MCP', icon: 'plug' },
      { page: 'skills', label: '技能', icon: 'package' },
      { page: 'plugins', label: '插件', icon: 'grid' },
      { page: 'rules', label: 'Rules', icon: 'compare' }
    ] },
    { label: '数据', items: [
      { page: 'sessions', label: '会话', icon: 'history' },
      { page: 'dashboard', label: '个人看板', icon: 'dashboard' }
    ] },
    { label: '系统', items: [
      { page: 'settings', label: '设置', icon: 'settings' },
      { page: 'about', label: '关于', icon: 'info' },
      { page: 'help', label: '帮助', icon: 'help' }
    ] }
  ];

  const PAGE_TITLES = { cli: 'CLI 配置', agents: 'Agent 管理', mcp: 'MCP', skills: '技能', plugins: '插件', rules: 'Rules', sessions: '会话历史', dashboard: '个人看板', settings: '设置', about: '关于', help: '帮助', code: 'Code' };


  window.AgentDeckData = {
    icon, CATALOGS, KIND_LABEL, SESSIONS, RULES, EDITORS, NAV_GROUPS, PAGE_TITLES,
  };
})();
