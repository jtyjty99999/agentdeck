import type { ReactElement } from 'react'
import type { PageId } from '../lib/nav'
import { Icon } from '../components/Icon'

interface PlaceholderContent {
  phase: string
  title: string
  description: string
  points: string[]
}

const CONTENT: Partial<Record<PageId, PlaceholderContent>> = {
  agents: {
    phase: 'P1 规划',
    title: '更多 Agent 接入',
    description:
      '当前版本支持 Claude Code（P0）。Codex 与其它 Agent 的检测、Provider 与启动入口将在 P1 接入。',
    points: [
      'Codex CLI 检测与版本管理',
      '按 Agent 拆分 Provider 与配置写入策略',
      '统一启动器：终端、编辑器与任务看板共用一套执行层',
    ],
  },
  code: {
    phase: '后续阶段',
    title: 'Code 工作区',
    description:
      'Code 工作区将提供会话列表、对话与运行状态三栏视图，复用会话录制数据；当前版本保留入口，未接入真实会话。',
    points: [
      '读取 ~/.claude 项目会话记录（Phase 3 代理录制后）',
      '在应用内继续会话并展示工具调用',
      '与任务看板的运行记录打通',
    ],
  },
  mcp: {
    phase: 'Phase 2 规划',
    title: 'MCP 市场',
    description:
      '内置静态 MCP 目录与安装向导将在 Phase 2 接入；安装会改写 Claude 的 MCP 配置，同样遵循备份优先。',
    points: [
      '目录内置，无需联网即可浏览',
      '安装前展示将要写入的配置与目标文件',
      '支持移除已安装 MCP 并恢复原始配置',
    ],
  },
  skills: {
    phase: 'Phase 2 规划',
    title: 'Skills 目录',
    description:
      '浏览内置技能、查看 SKILL.md 预览，并安装到 Claude Code 的技能目录；当前版本未接入。',
    points: ['技能详情与启用范围', '安装 / 卸载与本地版本记录', '与 Rules 转换共享文件备份机制'],
  },
  plugins: {
    phase: 'Phase 2 规划',
    title: '插件管理',
    description: '插件目录与安装状态管理将在后续版本提供，当前仅保留入口。',
    points: ['本地插件清单', '启用 / 停用', '插件与 MCP / 技能的依赖关系'],
  },
  rules: {
    phase: 'Phase 2 规划',
    title: 'Rules 转换',
    description:
      '把 Cursor Rules（.mdc）转换为 Claude Code 可用的规则文件，并提供目标预览；当前版本未接入。',
    points: ['扫描项目中的 .cursor/rules', '转换结果预览与差异对比', '写入前自动备份'],
  },
  sessions: {
    phase: 'Phase 3 规划',
    title: '会话历史',
    description:
      '会话列表、消息详情与 token 用量需要本地代理或会话文件解析，将在 Phase 3 接入。',
    points: ['会话元数据与消息记录', '按项目 / Provider 过滤', '原始日志本地保存，不上传'],
  },
  dashboard: {
    phase: 'Phase 3 规划',
    title: '个人看板',
    description: '用量统计依赖会话录制数据；当前版本不展示任何虚构指标。',
    points: ['token 与请求量趋势', '按 Provider / 项目拆分', '数据只存在本机 SQLite'],
  },
}

interface PlaceholderPageProps {
  page: PageId
}

export function PlaceholderPage({ page }: PlaceholderPageProps): ReactElement {
  const content = CONTENT[page]

  if (!content) {
    return (
      <div className="empty">
        <Icon name="info" size={22} />
        <h3>页面占位</h3>
        <p>该页面尚未实现。</p>
      </div>
    )
  }

  return (
    <div className="placeholder-wrap">
      <div className="row" style={{ marginBottom: 12 }}>
        <span className="phase-badge">{content.phase}</span>
      </div>
      <p className="placeholder-lead">{content.description}</p>

      <div className="card">
        <div className="section-head">
          <h2>{content.title}</h2>
        </div>
        <ul className="feature-list">
          {content.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      </div>

      <div className="info-strip">
        <Icon name="shield" size={14} />
        <span>
          当前版本只实现 CLI 配置闭环。这里不会展示示例数据或模拟成功，避免把未接入的能力误认为可用。
        </span>
      </div>
    </div>
  )
}
