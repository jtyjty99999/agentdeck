import type { IconName } from '../components/Icon'

export type PageId =
  | 'cli'
  | 'agents'
  | 'taskboard'
  | 'code'
  | 'mcp'
  | 'skills'
  | 'plugins'
  | 'rules'
  | 'sessions'
  | 'dashboard'
  | 'settings'
  | 'about'
  | 'help'

interface NavItem {
  page: PageId
  label: string
  icon: IconName
  badge?: string
}

interface NavGroup {
  label: string
  items: NavItem[]
}

export const NAV_GROUPS: NavGroup[] = [
  {
    label: '安装与配置',
    items: [
      { page: 'cli', label: 'CLI 配置', icon: 'terminal' },
      { page: 'agents', label: 'Agent 管理', icon: 'bot' },
    ],
  },
  {
    label: '工作区',
    items: [
      { page: 'taskboard', label: '任务看板', icon: 'columns', badge: '规划' },
      { page: 'code', label: 'Code', icon: 'code', badge: '规划' },
    ],
  },
  {
    label: '工具箱',
    items: [
      { page: 'mcp', label: 'MCP', icon: 'plug' },
      { page: 'skills', label: '技能', icon: 'package' },
      { page: 'plugins', label: '插件', icon: 'grid' },
      { page: 'rules', label: 'Rules', icon: 'compare' },
    ],
  },
  {
    label: '数据',
    items: [
      { page: 'sessions', label: '会话', icon: 'history' },
      { page: 'dashboard', label: '个人看板', icon: 'dashboard' },
    ],
  },
  {
    label: '系统',
    items: [
      { page: 'settings', label: '设置', icon: 'settings' },
      { page: 'about', label: '关于', icon: 'info' },
      { page: 'help', label: '帮助', icon: 'help' },
    ],
  },
]

export const PAGE_TITLES: Record<PageId, string> = {
  cli: 'CLI 配置',
  agents: 'Agent 管理',
  taskboard: '任务看板',
  code: 'Code',
  mcp: 'MCP',
  skills: '技能',
  plugins: '插件',
  rules: 'Rules',
  sessions: '会话历史',
  dashboard: '个人看板',
  settings: '设置',
  about: '关于',
  help: '帮助',
}
