export type CliId = 'claude' | 'codex'

export interface CliInfo {
  id: CliId
  name: string
  installed: boolean
  version?: string
  path?: string
  error?: string
}

export type EditorId = 'vscode' | 'cursor' | 'kiro' | 'trae'

export interface EditorInfo {
  id: EditorId
  name: string
  installed: boolean
  version?: string
  cliPath?: string
}

export interface LaunchCliInput {
  dir: string
  extraArgs?: string[]
}

export interface LaunchCliResult {
  ok: boolean
  terminal: string
  message: string
}

export type ThemeMode = 'dark' | 'light' | 'system'

export interface AppSettings {
  theme: ThemeMode
  closeToTray: boolean
  notifyOnComplete: boolean
  proxyEnabled: boolean
  proxyPort: number
  recentDirs: string[]
}

export type ProviderKind = 'anthropic' | 'gateway' | 'custom'

export interface ProviderInfo {
  id: string
  name: string
  kind: ProviderKind
  baseUrl: string
  model: string
  keySet: boolean
  takeover: boolean
  current: boolean
}

export interface ProviderInput {
  id?: string
  name: string
  kind: ProviderKind
  baseUrl: string
  model: string
  apiKey?: string
  takeover?: boolean
}

export interface ProviderSwitchResult {
  providerId: string
  backupDir: string
}

export interface LocalSession {
  mode: 'local'
  username: string
  hostname: string
}

export interface AboutInfo {
  version: string
  platform: string
  arch: string
  configDir: string
  electron: string
  chrome: string
  node: string
}

export interface SaveSettingsInput extends AppSettings {}

export interface DeckApi {
  app: {
    getSession: () => Promise<LocalSession>
    getAbout: () => Promise<AboutInfo>
    openLogs: () => Promise<{ ok: boolean; path: string }>
    exportDiagnostics: () => Promise<{ ok: boolean; path: string }>
  }
  dialog: {
    selectDirectory: (defaultPath?: string) => Promise<string | null>
  }
  cli: {
    detect: (id: CliId) => Promise<CliInfo>
    launch: (input: LaunchCliInput) => Promise<LaunchCliResult>
  }
  editors: {
    list: () => Promise<EditorInfo[]>
    openProject: (id: EditorId, dir: string) => Promise<{ ok: boolean; message: string }>
  }
  settings: {
    get: () => Promise<AppSettings>
    save: (settings: SaveSettingsInput) => Promise<AppSettings>
  }
  providers: {
    list: () => Promise<ProviderInfo[]>
    save: (input: ProviderInput) => Promise<ProviderInfo[]>
    remove: (id: string) => Promise<ProviderInfo[]>
    switch: (id: string) => Promise<ProviderSwitchResult>
    setTakeover: (id: string, enabled: boolean) => Promise<ProviderInfo[]>
  }
}
