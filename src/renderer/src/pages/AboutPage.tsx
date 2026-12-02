import type { ReactElement } from 'react'
import type { AboutInfo } from '../../../shared/types'
import { Icon } from '../components/Icon'

interface AboutPageProps {
  about: AboutInfo
}

export function AboutPage({ about }: AboutPageProps): ReactElement {
  return (
    <div className="about-wrap">
      <div className="about-hero">
        <div className="brand-mark" aria-hidden="true">
          <span />
        </div>
        <h2>AgentDeck</h2>
        <p>AI 智能体控制台 · 本地优先 · v{about.version}</p>
      </div>

      <div className="card">
        <div className="list-rows">
          <div className="list-row">
            <Icon name="monitor" size={15} />
            <span className="row-title">运行模式</span>
            <span className="push badge ok">本机模式</span>
          </div>
          <div className="list-row">
            <Icon name="folder" size={15} />
            <span className="row-title">配置目录</span>
            <span className="push mono dim">{about.configDir}</span>
          </div>
          <div className="list-row">
            <Icon name="cpu" size={15} />
            <span className="row-title">平台</span>
            <span className="push mono dim">
              {about.platform} / {about.arch}
            </span>
          </div>
          <div className="list-row">
            <Icon name="code" size={15} />
            <span className="row-title">运行时</span>
            <span className="push mono dim">
              Electron {about.electron} · Chromium {about.chrome} · Node {about.node}
            </span>
          </div>
        </div>
      </div>

      <div className="settings-note">
        AgentDeck 不提供登录与云端同步。所有配置、备份和诊断文件都保存在本机用户目录下；
        无登录、无遥测、无远程请求。
      </div>
    </div>
  )
}
