import { contextBridge, ipcRenderer } from 'electron'
import type { CliId, DeckApi, EditorId, LaunchCliInput, ProviderInput } from '../shared/types'

const api: DeckApi = {
  app: {
    getSession: () => ipcRenderer.invoke('app:getSession'),
    getAbout: () => ipcRenderer.invoke('app:getAbout'),
    openLogs: () => ipcRenderer.invoke('app:openLogs'),
    exportDiagnostics: () => ipcRenderer.invoke('app:exportDiagnostics'),
  },
  dialog: {
    selectDirectory: (defaultPath?: string) => ipcRenderer.invoke('dialog:selectDirectory', defaultPath),
  },
  cli: {
    detect: (id: CliId) => ipcRenderer.invoke('cli:detect', id),
    launch: (input: LaunchCliInput) => ipcRenderer.invoke('cli:launch', input),
  },
  editors: {
    list: () => ipcRenderer.invoke('editors:list'),
    openProject: (id: EditorId, dir: string) => ipcRenderer.invoke('editors:openProject', id, dir),
  },
  settings: {
    get: () => ipcRenderer.invoke('settings:get'),
    save: (settings) => ipcRenderer.invoke('settings:save', settings),
  },
  providers: {
    list: () => ipcRenderer.invoke('providers:list'),
    save: (input: ProviderInput) => ipcRenderer.invoke('providers:save', input),
    remove: (id: string) => ipcRenderer.invoke('providers:remove', id),
    switch: (id: string) => ipcRenderer.invoke('providers:switch', id),
    setTakeover: (id: string, enabled: boolean) =>
      ipcRenderer.invoke('providers:setTakeover', id, enabled),
  },
}

contextBridge.exposeInMainWorld('agentdeck', api)
