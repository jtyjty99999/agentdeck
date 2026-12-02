import type { ReactElement } from 'react'
import type {
  AppSettings,
  CliInfo,
  EditorInfo,
  ProviderInfo,
} from '../../../../shared/types'
import type { ToastFn } from '../../lib/toast'
import { CliStatusSection } from './CliStatusSection'
import { LaunchSection } from './LaunchSection'
import { ProvidersSection } from './ProvidersSection'

interface CliPageProps {
  cli: CliInfo
  editors: EditorInfo[]
  settings: AppSettings
  providers: ProviderInfo[]
  onProvidersChange: (providers: ProviderInfo[]) => void
  onLaunch: (dir: string) => Promise<void>
  onOpenEditor: (id: EditorInfo['id'], dir: string) => Promise<void>
  onChooseDirectory: (current?: string) => Promise<string | null>
  onRefreshCli: () => Promise<void>
  toast: ToastFn
}

export function CliPage({
  cli,
  editors,
  settings,
  providers,
  onProvidersChange,
  onLaunch,
  onOpenEditor,
  onChooseDirectory,
  onRefreshCli,
  toast,
}: CliPageProps): ReactElement {
  return (
    <>
      <p className="page-lead">
        本机模式：直接检测本机 CLI、启动真实终端，并把 Provider 写入用户级 Claude 配置。
      </p>

      {!cli.installed ? (
        <div className="banner">
          <span className="dot off" />
          <div className="grow">
            未检测到 Claude Code。请先在本机安装 CLI，安装完成后点击「重新检测」。
          </div>
          <button className="btn sm" onClick={() => void onRefreshCli()}>
            重新检测
          </button>
        </div>
      ) : null}

      <CliStatusSection cli={cli} onRefresh={onRefreshCli} />

      <LaunchSection
        recentDirs={settings.recentDirs}
        editors={editors}
        onLaunch={onLaunch}
        onOpenEditor={onOpenEditor}
        onChooseDirectory={onChooseDirectory}
        onToast={toast}
      />

      <ProvidersSection providers={providers} onChange={onProvidersChange} onToast={toast} />
    </>
  )
}
