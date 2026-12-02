import type { ReactElement } from 'react'
import { Icon } from '../components/Icon'

interface PreviewTask {
  title: string
  agent: string
  scope: string
  done?: boolean
}

const COLUMNS: { key: string; title: string; tasks: PreviewTask[] }[] = [
  {
    key: 'claim',
    title: '待认领',
    tasks: [
      { title: '补齐 Provider 切换失败回滚', agent: 'Claude Code', scope: 'src/main/services' },
      { title: '为启动终端补充参数白名单', agent: 'Claude Code', scope: 'src/main/services/terminal.ts' },
    ],
  },
  {
    key: 'progress',
    title: '进行中',
    tasks: [
      { title: '梳理会话录制数据模型', agent: 'Claude Code', scope: 'docs/' },
    ],
  },
  {
    key: 'done',
    title: '已完成',
    tasks: [
      { title: 'Provider 配置写入与备份', agent: 'Claude Code', scope: 'src/main/services', done: true },
    ],
  },
]

export function TaskBoardPreview(): ReactElement {
  return (
    <div className="placeholder-wrap">
      <div className="row" style={{ marginBottom: 12 }}>
        <span className="phase-badge">设计完成 · 待实现</span>
      </div>
      <p className="placeholder-lead">
        任务看板用于把可验收任务交给 Agent 执行，并跟踪「待认领 → 进行中 → 待验收 → 完成」的状态。
        设计参考 Mexus 的 Markdown 看板模型：看板文件是事实源，AgentDeck 负责启动运行、留存日志与状态流转。
        下方为静态预览，未接入真实任务。
      </p>

      <section className="section">
        <div className="section-head">
          <h2>看板预览</h2>
          <span className="hint">Markdown 驱动，可由人和 Agent 共同编辑</span>
        </div>
        <div className="kanban-preview">
          {COLUMNS.map((column) => (
            <div className="kanban-col" key={column.key}>
              <h4>
                {column.title}
                <span className="dim">{column.tasks.length}</span>
              </h4>
              {column.tasks.map((task) => (
                <div className={`kanban-task ${task.done ? 'done' : ''}`} key={task.title}>
                  <div>{task.title}</div>
                  <div className="meta">
                    <span>{task.agent}</span>
                    <span className="mono">{task.scope}</span>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>计划中的运行链路</h2>
        </div>
        <div className="card">
          <ul className="feature-list">
            <li>任务与验收标准写在 Markdown 看板中，人和 Agent 都能读取、认领与更新。</li>
            <li>AgentDeck 启动本机 Claude Code 无头会话执行任务，注入任务上下文与验收标准。</li>
            <li>每次运行记录状态、日志、改动文件与耗时，失败可重试或人工接管。</li>
            <li>任务进入「待验收」后由人确认，看板状态与运行记录保持一致。</li>
          </ul>
        </div>
        <div className="info-strip">
          <Icon name="file" size={14} />
          <span>详细设计见 docs/07-task-board-design.md（设计完成，待实现）。</span>
        </div>
      </section>
    </div>
  )
}
