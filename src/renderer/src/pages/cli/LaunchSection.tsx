import { useState, type ReactElement } from 'react'
import type { EditorInfo } from '../../../../shared/types'
import { Icon } from '../../components/Icon'
import type { ToastFn } from '../../lib/toast'

interface LaunchSectionProps {
  recentDirs: string[]
  editors: EditorInfo[]
  onLaunch: (dir: string) => Promise<void>
  onOpenEditor: (id: EditorInfo['id'], dir: string) => Promise<void>
  onChooseDirectory: (current?: string) => Promise<string | null>
  onToast: ToastFn
}

export function LaunchSection({
  recentDirs,
  editors,
  onLaunch,
  onOpenEditor,
  onChooseDirectory,
  onToast,
}: LaunchSectionProps): ReactElement {
  const [dir, setDir] = useState(() => recentDirs[0] ?? '')
  const [launching, setLaunching] = useState(false)
  const [openingId, setOpeningId] = useState<string | null>(null)

  const choose = async (): Promise<void> => {
    const picked = await onChooseDirectory(dir || undefined)
    if (picked) setDir(picked)
  }

  const launch = async (): Promise<void> => {
    if (!dir.trim()) {
      onToast('请先选择工作目录', 'warn')
      return
    }
    setLaunching(true)
    try {
      await onLaunch(dir.trim())
    } finally {
      setLaunching(false)
    }
  }

  const openEditor = async (editor: EditorInfo): Promise<void> => {
    if (!dir.trim()) {
      onToast('请先选择工作目录', 'warn')
      return
    }
    setOpeningId(editor.id)
    try {
      await onOpenEditor(editor.id, dir.trim())
    } finally {
      setOpeningId(null)
    }
  }

  return (
    <section className="section">
      <div className="section-head">
        <h2>启动项目</h2>
        <span className="hint">在真实终端中运行本机 Claude Code</span>
      </div>

      <div className="card launch-card">
        <label className="label" htmlFor="workdir">
          工作目录
        </label>
        <div className="dir-row">
          <input
            id="workdir"
            className="input mono"
            value={dir}
            placeholder="/path/to/your/project"
            onChange={(event) => setDir(event.target.value)}
            spellCheck={false}
          />
          <button className="btn" onClick={() => void choose()}>
            <Icon name="folder" size={14} /> 选择目录
          </button>
        </div>
        {recentDirs.length > 0 ? (
          <div className="recent-dirs">
            <span>最近使用：</span>
            {recentDirs.slice(0, 4).map((recent) => (
              <button key={recent} onClick={() => setDir(recent)} title={recent}>
                {recent.split('/').filter(Boolean).pop() ?? recent}
              </button>
            ))}
          </div>
        ) : null}
        <div className="launch-actions">
          <button
            className="btn primary"
            onClick={() => void launch()}
            disabled={launching || !dir.trim()}
          >
            {launching ? <span className="spinner" /> : <Icon name="play" size={13} />}
            {launching ? '正在打开终端…' : '在 Terminal 中启动'}
          </button>
          <span className="launch-hint">启动前不会改写 Claude 配置；Provider 切换才会写入。</span>
        </div>

        <div className="divider" />

        <div className="row-between">
          <div>
            <div className="label">编辑器</div>
            <div className="field-note">在本机已安装的编辑器中打开当前工作目录</div>
          </div>
          <span className="badge soft">{editors.filter((editor) => editor.installed).length} 个可用</span>
        </div>
        <div className="editor-grid">
          {editors.map((editor) => (
            <div key={editor.id} className={`editor-card ${editor.installed ? '' : 'missing'}`}>
              <div className="logo-tile" style={{ width: 32, height: 32 }}>
                <Icon name="monitor" size={16} />
              </div>
              <div className="meta">
                <div className="name">{editor.name}</div>
                <div className="sub">
                  {editor.installed ? `v${editor.version ?? 'unknown'}` : '未安装'}
                </div>
              </div>
              <button
                className="btn sm"
                disabled={!editor.installed || !dir.trim() || openingId === editor.id}
                onClick={() => void openEditor(editor)}
              >
                {openingId === editor.id ? '打开中' : '打开'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
