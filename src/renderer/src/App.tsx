import { useCallback, useEffect, useRef, useState, type ReactElement } from 'react'
import type {
  AboutInfo,
  AppSettings,
  CliInfo,
  EditorInfo,
  LocalSession,
  ProviderInfo,
} from '../../shared/types'
import { Icon } from './components/Icon'
import { PAGE_TITLES, NAV_GROUPS, type PageId } from './lib/nav'
import { getApi, getErrorMessage } from './lib/api'
import { CliPage } from './pages/cli/CliPage'
import { SettingsPage } from './pages/SettingsPage'
import { AboutPage } from './pages/AboutPage'
import { HelpPage } from './pages/HelpPage'
import { PlaceholderPage } from './pages/PlaceholderPage'
import { TaskBoardPreview } from './pages/TaskBoardPreview'

type ToastType = 'success' | 'info' | 'warn'

interface Toast {
  id: number
  text: string
  type: ToastType
}

function App(): ReactElement {
  const [page, setPage] = useState<PageId>('cli')
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem('agentdeck.collapsed') === '1'
    } catch {
      return false
    }
  })
  const [settings, setSettings] = useState<AppSettings | null>(null)
  const [providers, setProviders] = useState<ProviderInfo[]>([])
  const [cli, setCli] = useState<CliInfo | null>(null)
  const [editors, setEditors] = useState<EditorInfo[]>([])
  const [session, setSession] = useState<LocalSession | null>(null)
  const [about, setAbout] = useState<AboutInfo | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [toasts, setToasts] = useState<Toast[]>([])
  const toastId = useRef(0)
  const toastTimers = useRef<number[]>([])

  const showToast = useCallback((text: string, type: ToastType = 'success') => {
    const id = ++toastId.current
    setToasts((current) => [...current, { id, text, type }])
    const timer = window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id))
    }, 3800)
    toastTimers.current.push(timer)
  }, [])

  useEffect(() => {
    return () => {
      toastTimers.current.forEach((timer) => window.clearTimeout(timer))
    }
  }, [])

  useEffect(() => {
    let alive = true
    const load = async (): Promise<void> => {
      setLoading(true)
      setLoadError('')
      try {
        const api = getApi()
        const [nextSession, nextAbout, nextSettings, nextProviders, nextCli, nextEditors] =
          await Promise.all([
            api.app.getSession(),
            api.app.getAbout(),
            api.settings.get(),
            api.providers.list(),
            api.cli.detect('claude'),
            api.editors.list(),
          ])
        if (!alive) return
        setSession(nextSession)
        setAbout(nextAbout)
        setSettings(nextSettings)
        setProviders(nextProviders)
        setCli(nextCli)
        setEditors(nextEditors)
        setLoading(false)
      } catch (error) {
        if (!alive) return
        setLoadError(getErrorMessage(error))
        setLoading(false)
      }
    }
    void load()
    return () => {
      alive = false
    }
  }, [reloadKey])

  useEffect(() => {
    if (!settings) return
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = (): void => {
      const isDark = settings.theme === 'dark' || (settings.theme === 'system' && media.matches)
      document.documentElement.dataset.theme = isDark ? 'dark' : 'light'
    }
    apply()
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [settings])

  useEffect(() => {
    try {
      localStorage.setItem('agentdeck.collapsed', collapsed ? '1' : '0')
    } catch {
      // Local persistence is optional.
    }
  }, [collapsed])

  const refreshCli = useCallback(async (): Promise<void> => {
    try {
      const info = await getApi().cli.detect('claude')
      setCli(info)
      showToast(info.installed ? `Claude Code ${info.version ?? ''} 已就绪` : '未检测到 Claude Code', info.installed ? 'success' : 'warn')
    } catch (error) {
      showToast(getErrorMessage(error), 'warn')
    }
  }, [showToast])

  const handleLaunch = useCallback(
    async (dir: string): Promise<void> => {
      try {
        const result = await getApi().cli.launch({ dir })
        showToast(result.message)
        setSettings(await getApi().settings.get())
      } catch (error) {
        showToast(getErrorMessage(error), 'warn')
      }
    },
    [showToast],
  )

  const handleOpenEditor = useCallback(
    async (editorId: EditorInfo['id'], dir: string): Promise<void> => {
      try {
        const result = await getApi().editors.openProject(editorId, dir)
        showToast(result.message)
      } catch (error) {
        showToast(getErrorMessage(error), 'warn')
      }
    },
    [showToast],
  )

  const chooseDirectory = useCallback(
    async (current?: string): Promise<string | null> => {
      try {
        return await getApi().dialog.selectDirectory(current)
      } catch (error) {
        showToast(getErrorMessage(error), 'warn')
        return null
      }
    },
    [showToast],
  )

  const persistSettings = useCallback(
    async (next: AppSettings): Promise<void> => {
      setSettings(next)
      try {
        const saved = await getApi().settings.save(next)
        setSettings(saved)
        showToast('设置已保存', 'info')
      } catch (error) {
        showToast(getErrorMessage(error), 'warn')
        try {
          setSettings(await getApi().settings.get())
        } catch {
          // Keep optimistic state if re-reading also fails.
        }
      }
    },
    [showToast],
  )

  const openLogs = useCallback(async (): Promise<void> => {
    try {
      await getApi().app.openLogs()
    } catch (error) {
      showToast(getErrorMessage(error), 'warn')
    }
  }, [showToast])

  const toggleTheme = useCallback((): void => {
    if (!settings) return
    const isDark = document.documentElement.dataset.theme === 'dark'
    void persistSettings({ ...settings, theme: isDark ? 'light' : 'dark' })
  }, [settings, persistSettings])

  const currentProvider = providers.find((provider) => provider.current)
  const isDark = document.documentElement.dataset.theme === 'dark'

  if (loading) {
    return (
      <div className="app-loading">
        <div className="app-loading-inner">
          <div className="brand-mark" aria-hidden="true">
            <span />
          </div>
          <div className="spinner-lg" aria-hidden="true" />
          <div>正在读取本机环境…</div>
        </div>
      </div>
    )
  }

  if (loadError || !settings || !about || !cli) {
    return (
      <div className="app-loading">
        <div className="app-error">
          <div className="brand-mark" aria-hidden="true" style={{ margin: '0 auto 16px' }}>
            <span />
          </div>
          <h2>无法加载本机环境</h2>
          <p>{loadError || '初始化数据不完整，请重试。'}</p>
          <button className="btn primary" onClick={() => setReloadKey((key) => key + 1)}>
            重新加载
          </button>
        </div>
      </div>
    )
  }

  const pageActions =
    page === 'cli' ? (
      <div className="page-head-actions">
        <button className="btn sm" onClick={() => void refreshCli()}>
          <Icon name="refresh" size={13} /> 重新检测
        </button>
        <button className="btn sm ghost" onClick={() => void openLogs()}>
          <Icon name="file" size={13} /> 打开日志
        </button>
      </div>
    ) : null

  return (
    <div className="window">
      <header className="titlebar">
        <div className="titlebar-title">AgentDeck</div>
        <div className="titlebar-spacer" />
        <span className="titlebar-provider">
          <i className={`dot ${cli.installed ? 'on' : 'off'}`} />
          {currentProvider ? currentProvider.name : '未选择 Provider'}
        </span>
      </header>

      <div className="topbar">
        <button
          className="icon-btn"
          onClick={() => setCollapsed((value) => !value)}
          aria-label={collapsed ? '展开侧栏' : '折叠侧栏'}
          title={collapsed ? '展开侧栏' : '折叠侧栏'}
        >
          <Icon name={collapsed ? 'chevronRight' : 'columns'} size={16} />
        </button>
        <div className="top-center">
          <div className="top-segment" role="tablist" aria-label="工作区切换">
            <button
              className={`top-seg ${page !== 'code' ? 'active' : ''}`}
              role="tab"
              aria-selected={page !== 'code'}
              onClick={() => setPage('cli')}
            >
              Hub
            </button>
            <button
              className={`top-seg ${page === 'code' ? 'active' : ''}`}
              role="tab"
              aria-selected={page === 'code'}
              onClick={() => setPage('code')}
            >
              Code
            </button>
            <button className="top-seg" disabled title="远程工作区尚未接入">
              Remote
            </button>
          </div>
        </div>
        <div className="top-right">
          <button className="icon-btn" onClick={toggleTheme} aria-label="切换主题" title="切换主题">
            <Icon name={isDark ? 'sun' : 'moon'} size={16} />
          </button>
          <button className="user-chip" onClick={() => showToast('本地模式，无需登录', 'info')}>
            <span className="avatar">{(session?.username ?? 'L').slice(0, 1).toUpperCase()}</span>
            <span className="user-name">{session?.username ?? 'local'}</span>
          </button>
        </div>
      </div>

      <div className="shell">
        <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
          <div className="brand">
            <div className="brand-mark" aria-hidden="true">
              <span />
            </div>
            <div className="brand-text">
              <div className="brand-name">AgentDeck</div>
              <div className="brand-sub">AI 智能体控制台</div>
            </div>
          </div>
          <nav className="nav">
            {NAV_GROUPS.map((group) => (
              <div className="nav-group" key={group.label}>
                <div className="nav-label">{group.label}</div>
                {group.items.map((item) => (
                  <button
                    key={item.page}
                    className={`nav-item ${page === item.page ? 'active' : ''}`}
                    onClick={() => setPage(item.page)}
                    title={item.label}
                  >
                    <Icon name={item.icon} />
                    <span>{item.label}</span>
                    {item.badge ? <span className="nav-badge">{item.badge}</span> : null}
                  </button>
                ))}
              </div>
            ))}
          </nav>
        </aside>

        <main className="main">
          <div className="page-head">
            <h1>{PAGE_TITLES[page]}</h1>
            {pageActions}
          </div>
          <div className="content">
            <div className="content-inner">
              {page === 'cli' && (
                <CliPage
                  cli={cli}
                  editors={editors}
                  settings={settings}
                  providers={providers}
                  onProvidersChange={setProviders}
                  onLaunch={handleLaunch}
                  onOpenEditor={handleOpenEditor}
                  onChooseDirectory={chooseDirectory}
                  onRefreshCli={refreshCli}
                  toast={showToast}
                />
              )}
              {page === 'settings' && (
                <SettingsPage
                  settings={settings}
                  about={about}
                  onSave={persistSettings}
                  onOpenLogs={openLogs}
                  onToast={showToast}
                />
              )}
              {page === 'about' && <AboutPage about={about} />}
              {page === 'help' && <HelpPage />}
              {page === 'taskboard' && <TaskBoardPreview />}
              {page !== 'cli' &&
                page !== 'settings' &&
                page !== 'about' &&
                page !== 'help' &&
                page !== 'taskboard' && <PlaceholderPage page={page} />}
            </div>
          </div>
        </main>
      </div>

      <footer className="statusbar">
        <div className="status-left">
          <span className="status-item">
            <i className={`dot ${cli.installed ? 'on' : 'off'}`} />
            {cli.installed ? `Claude Code ${cli.version ?? ''}` : 'Claude Code 未安装'}
          </span>
          <span className="status-sep" />
          <span className="status-item">
            Provider：{currentProvider ? currentProvider.name : '—'}
          </span>
        </div>
        <div className="status-right">
          <span className="status-item muted">本地模式</span>
          <span className="status-sep" />
          <span className="status-item muted">
            {session ? `${session.username}@${session.hostname}` : 'local'}
          </span>
          <span className="status-sep" />
          <button className="status-btn" onClick={toggleTheme} title="切换主题">
            <Icon name={isDark ? 'sun' : 'moon'} size={14} /> {isDark ? '深色' : '浅色'}
          </button>
          <span className="status-sep" />
          <span className="status-item muted">v{about.version}</span>
        </div>
      </footer>

      <div id="toastRoot" aria-live="polite">
        {toasts.map((toast) => (
          <div className={`toast ${toast.type}`} key={toast.id}>
            <Icon
              name={toast.type === 'success' ? 'check' : toast.type === 'warn' ? 'alert' : 'info'}
              size={14}
            />
            <span>{toast.text}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default App
