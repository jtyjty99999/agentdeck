import { useState, type ReactElement } from 'react'
import type { CliInfo } from '../../../../shared/types'
import { Icon } from '../../components/Icon'

interface CliStatusSectionProps {
  cli: CliInfo
  onRefresh: () => Promise<void>
}

export function CliStatusSection({ cli, onRefresh }: CliStatusSectionProps): ReactElement {
  const [refreshing, setRefreshing] = useState(false)

  const refresh = async (): Promise<void> => {
    setRefreshing(true)
    try {
      await onRefresh()
    } finally {
      setRefreshing(false)
    }
  }

  return (
    <section className="section">
      <div className="section-head">
        <h2>CLI 接入</h2>
        <span className="hint">读取本机 PATH 与安装目录</span>
      </div>
      <div className="cli-grid">
        <div className="card">
          <div className="row-between">
            <div className="cli-identity">
              <div className="logo-tile">
                <Icon name="terminal" size={20} />
              </div>
              <div>
                <h3>Claude Code</h3>
                <div className="path">{cli.path ?? '未找到可执行文件'}</div>
              </div>
            </div>
            <button className="btn sm" onClick={() => void refresh()} disabled={refreshing}>
              {refreshing ? <span className="spinner" /> : <Icon name="refresh" size={13} />}
              {refreshing ? '检测中' : '重新检测'}
            </button>
          </div>
          <div className="status-line">
            <i className={`dot ${cli.installed ? 'on' : 'off'}`} />
            {cli.installed ? (
              <>
                <span>已安装</span>
                <span className="sep">·</span>
                <span className="mono">v{cli.version ?? 'unknown'}</span>
              </>
            ) : (
              <span>未检测到 Claude Code，请先安装 CLI 后重新检测</span>
            )}
          </div>
          {cli.error ? <div className="provider-warn">版本检测失败：{cli.error}</div> : null}
        </div>

        <div className="card">
          <div className="row-between">
            <div className="cli-identity">
              <div className="logo-tile orange">
                <Icon name="bot" size={20} />
              </div>
              <div>
                <h3>Codex</h3>
                <div className="path">P1 规划，本期未接入</div>
              </div>
            </div>
            <span className="badge soft">规划中</span>
          </div>
          <div className="status-line">
            <i className="dot off" />
            接入完成后可在这里完成检测、Provider 与启动管理
          </div>
        </div>
      </div>
    </section>
  )
}
