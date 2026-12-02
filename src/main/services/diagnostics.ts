import { app, shell } from 'electron'
import { arch, hostname, platform, userInfo } from 'node:os'
import { join } from 'node:path'
import { writeFile } from 'node:fs/promises'
import type { AboutInfo, LocalSession } from '../../shared/types'
import { DATA_DIR, LOG_DIR, ensureDir } from './fs-utils'
import { detectCli } from './cli'
import { listEditors } from './editors'
import { loadSettings } from './settings'
import { listProviders } from './providers'

export function getLocalSession(): LocalSession {
  return { mode: 'local', username: userInfo().username, hostname: hostname() }
}

export function getAboutInfo(): AboutInfo {
  return {
    version: app.getVersion(),
    platform: platform(),
    arch: arch(),
    configDir: DATA_DIR,
    electron: process.versions.electron,
    chrome: process.versions.chrome,
    node: process.versions.node,
  }
}

export async function openLogs(): Promise<{ ok: boolean; path: string }> {
  await ensureDir(LOG_DIR)
  const error = await shell.openPath(LOG_DIR)
  if (error) throw new Error(`无法打开日志目录：${error}`)
  return { ok: true, path: LOG_DIR }
}

export async function exportDiagnostics(): Promise<{ ok: boolean; path: string }> {
  const [claude, settings, providers, editors] = await Promise.all([
    detectCli('claude'),
    loadSettings(),
    listProviders(),
    listEditors(),
  ])

  const payload = {
    generatedAt: new Date().toISOString(),
    about: getAboutInfo(),
    cli: { claude: { installed: claude.installed, version: claude.version, path: claude.path } },
    editors: editors.map((editor) => ({
      id: editor.id,
      installed: editor.installed,
      version: editor.version,
    })),
    settings: { ...settings, recentDirs: settings.recentDirs.length },
    providers: providers.map((provider) => ({
      name: provider.name,
      kind: provider.kind,
      current: provider.current,
      keySet: provider.keySet,
      takeover: provider.takeover,
    })),
  }

  const dir = join(DATA_DIR, 'diagnostics')
  await ensureDir(dir)
  const path = join(dir, `agentdeck-diagnostics-${Date.now()}.json`)
  await writeFile(path, `${JSON.stringify(payload, null, 2)}\n`, { encoding: 'utf8', mode: 0o600 })
  shell.showItemInFolder(path)
  return { ok: true, path }
}
