import { BrowserWindow, dialog, ipcMain } from 'electron'
import { z } from 'zod'
import type { AppSettings, EditorId } from '../shared/types'
import { detectCli } from './services/cli'
import { exportDiagnostics, getAboutInfo, getLocalSession, openLogs } from './services/diagnostics'
import { listEditors, openProjectInEditor } from './services/editors'
import {
  listProviders,
  removeProvider,
  saveProvider,
  setProviderTakeover,
  switchProvider,
} from './services/providers'
import { loadSettings, saveSettings } from './services/settings'
import { launchClaude } from './services/terminal'

const cliIdSchema = z.enum(['claude', 'codex'])
const editorIdSchema = z.enum(['vscode', 'cursor', 'kiro', 'trae'])
const dirSchema = z.string().min(1).max(4096)

const launchInputSchema = z.object({
  dir: dirSchema,
  extraArgs: z.array(z.string().min(1).max(200)).max(20).optional(),
})

const idSchema = z.string().min(1).max(64)

const providerInputSchema = z.object({
  id: idSchema.optional(),
  name: z.string().min(1).max(60),
  kind: z.enum(['anthropic', 'gateway', 'custom']),
  baseUrl: z.string().max(300),
  model: z.string().max(100),
  apiKey: z.string().max(500).optional(),
  takeover: z.boolean().optional(),
})

type Handler = (...args: unknown[]) => unknown

function getErrorMessage(error: unknown): string {
  if (error instanceof z.ZodError) return '输入参数校验失败'
  if (error instanceof Error) return error.message
  return '未知错误'
}

export function registerIpc(getWindow: () => BrowserWindow | null): void {
  const handle = (channel: string, handler: Handler): void => {
    ipcMain.handle(channel, async (event, ...args: unknown[]) => {
      const window = getWindow()
      if (!window || event.sender !== window.webContents) {
        throw new Error('拒绝来自未知窗口的请求')
      }
      try {
        return await handler(...args)
      } catch (error) {
        // Never log argument values: they may carry API keys.
        console.error(`[ipc] ${channel} failed: ${getErrorMessage(error)}`)
        throw new Error(getErrorMessage(error))
      }
    })
  }

  handle('app:getSession', () => getLocalSession())
  handle('app:getAbout', () => getAboutInfo())
  handle('app:openLogs', () => openLogs())
  handle('app:exportDiagnostics', () => exportDiagnostics())

  handle('dialog:selectDirectory', async (defaultPath) => {
    const window = getWindow()
    if (!window) throw new Error('窗口不可用')
    const options: Electron.OpenDialogOptions = {
      title: '选择工作目录',
      properties: ['openDirectory', 'createDirectory'],
    }
    if (typeof defaultPath === 'string' && defaultPath) options.defaultPath = defaultPath
    const result = await dialog.showOpenDialog(window, options)
    return result.canceled ? null : (result.filePaths[0] ?? null)
  })

  handle('cli:detect', (id) => detectCli(cliIdSchema.parse(id)))
  handle('cli:launch', (input) => launchClaude(launchInputSchema.parse(input)))

  handle('editors:list', () => listEditors())
  handle('editors:openProject', (id, dir) =>
    openProjectInEditor(editorIdSchema.parse(id) as EditorId, dirSchema.parse(dir)),
  )

  handle('settings:get', () => loadSettings())
  handle('settings:save', (settings) => saveSettings(settings as AppSettings))

  handle('providers:list', () => listProviders())
  handle('providers:save', (input) => saveProvider(providerInputSchema.parse(input)))
  handle('providers:remove', (id) => removeProvider(idSchema.parse(id)))
  handle('providers:switch', (id) => switchProvider(idSchema.parse(id)))
  handle('providers:setTakeover', (id, enabled) =>
    setProviderTakeover(idSchema.parse(id), z.boolean().parse(enabled)),
  )
}
