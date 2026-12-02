# AgentDeck 交互原型

纯 HTML / CSS / JS，无依赖、无需构建，直接双击 `index.html` 即可打开（也可 `python3 -m http.server` 后访问）。

## 覆盖范围

- **Hub**：CLI 配置（Claude Code）、Agent 管理、MCP / 技能 / 插件、Rules、会话、个人看板、设置、关于、帮助
- **Code**：三栏静态工作区，可发送消息并得到演示回复
- **交互**：Provider 切换（含确认弹窗）、增删改、接管开关、目录缓存与安装、MCP 已安装管理、Rules 检测/转换、会话详情、设置保存、主题切换、侧栏折叠
- **持久化**：主题与侧栏状态写入 `localStorage`；其余数据为内存 mock，刷新还原

## 明确未接入

- 真实 CLI / 终端 / 文件系统 / 代理：所有操作只弹 toast 或改内存状态
- 登录、分享、配额、SDD、远程 Agent：显示「未接入」
- 原型中不包含任何真实 API Key 或凭据

## 文件

| 文件 | 说明 |
|------|------|
| `index.html` | 应用外壳 |
| `styles.css` | 设计 token 与全部组件样式（深色 / 浅色） |
| `data.js` | 图标与 mock 数据 |
| `pages.js` | 各页面渲染函数 |
| `app.js` | 状态、弹窗、事件与交互 |
