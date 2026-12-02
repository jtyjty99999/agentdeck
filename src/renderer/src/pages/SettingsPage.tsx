import { useState, type ReactElement } from 'react'
import type { AboutInfo, AppSettings, ThemeMode } from '../../../shared/types'
import { Icon } from '../components/Icon'
import { getApi, getErrorMessage } from '../lib/api'
import type { ToastFn } from '../lib/toast'

interface SettingsPageProps {
  settings: AppSettings
  about: AboutInfo
  onSave: (settings: AppSettings) => Promise<void>
  onOpenLogs: () => Promise<void>
  onToast: ToastFn
}

const THEME_OPTIONS: { value: ThemeMode; label: string }[] = [
  { value: 'dark', label: '深色' },
  { value: 'light', label: '浅色' },
  { value: 'system', label: '跟随系统' },
]

export function SettingsPage({
  settings,
  about,
  onSave,
  onOpenLogs,
  onToast,
}: SettingsPageProps): ReactElement {
  const [exporting, setExporting] = useState(false)

  const update = (patch: Partial<AppSettings>): void => {
    void onSave({ ...settings, ...patch })
  }

  const exportDiagnostics = async (): Promise<void> => {
    setExporting(true)
    try {
      await getApi().app.exportDiagnostics()
      onToast('诊断包已导出，已在访达中显示')
    } catch (error) {
      onToast(getErrorMessage(error), 'warn')
    } finally {
      setExporting(false)
    }
  }

  const copyConfigDir = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(about.configDir)
      onToast('配置目录已复制', 'info')
    } catch {
      onToast('复制失败，请手动选择路径', 'warn')
    }
  }

  return (
    <>
      <p className="page-lead">设置保存在 ~/.agentdeck/settings.json，仅影响 AgentDeck 自身。</p>

      <section className="section">
        <div className="section-head">
          <h2>外观</h2>
        </div>
        <div className="card">
          <div className="label" style={{ marginBottom: 8 }}>
            主题
          </div>
          <div className="chip-tabs">
            {THEME_OPTIONS.map((option) => (
              <button
                key={option.value}
                className={`chip-tab ${settings.theme === option.value ? 'active' : ''}`}
                onClick={() => update({ theme: option.value })}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>通用</h2>
        </div>
        <div className="card settings-list">
          <div className="switch-row">
            <div className="text">
              <strong>关闭窗口时保留在菜单栏</strong>
              <span>点击关闭按钮隐藏窗口，可从菜单栏图标重新打开</span>
            </div>
            <button
              className={`switch ${settings.closeToTray ? 'on' : ''}`}
              onClick={() => update({ closeToTray: !settings.closeToTray })}
              role="switch"
              aria-checked={settings.closeToTray}
              aria-label="关闭窗口时保留在菜单栏"
            />
          </div>
          <div className="switch-row">
            <div className="text">
              <strong>任务完成时通知</strong>
              <span>任务看板接入后生效，当前版本无可运行任务</span>
            </div>
            <button
              className={`switch ${settings.notifyOnComplete ? 'on' : ''}`}
              disabled
              role="switch"
              aria-checked={settings.notifyOnComplete}
              aria-label="任务完成时通知"
            />
          </div>
          <div className="switch-row">
            <div className="text">
              <strong>本地代理</strong>
              <span>Phase 3 接入后用于会话录制与用量统计</span>
            </div>
            <button
              className={`switch ${settings.proxyEnabled ? 'on' : ''}`}
              disabled
              role="switch"
              aria-checked={settings.proxyEnabled}
              aria-label="本地代理"
            />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>数据与诊断</h2>
        </div>
        <div className="card settings-list">
          <div className="data-row">
            <div className="grow">
              <div>配置目录</div>
              <div className="path mono">{about.configDir}</div>
            </div>
            <button className="btn sm" onClick={() => void copyConfigDir()}>
              <Icon name="copy" size={13} /> 复制
            </button>
          </div>
          <div className="data-row">
            <div className="grow">
              <div>运行日志</div>
              <div className="dim" style={{ fontSize: 11 }}>
                启动失败、IPC 错误等会记录在 logs 目录
              </div>
            </div>
            <button className="btn sm" onClick={() => void onOpenLogs()}>
              <Icon name="folder" size={13} /> 打开
            </button>
          </div>
          <div className="data-row">
            <div className="grow">
              <div>导出诊断包</div>
              <div className="dim" style={{ fontSize: 11 }}>
                仅包含版本、检测状态与设置摘要，不包含 API Key
              </div>
            </div>
            <button className="btn sm" onClick={() => void exportDiagnostics()} disabled={exporting}>
              {exporting ? <span className="spinner secondary" /> : <Icon name="download" size={13} />}
              {exporting ? '导出中…' : '导出'}
            </button>
          </div>
        </div>
        <div className="settings-note">
          安全说明：API Key 通过 Electron safeStorage 交由系统钥匙串加密保存；切换 Provider 时才会写入
          Claude 配置，并在写入前备份原文件。
        </div>
      </section>
    </>
  )
}
