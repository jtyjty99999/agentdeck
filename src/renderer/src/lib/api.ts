import type { DeckApi } from '../../../shared/types'

export function getApi(): DeckApi {
  if (!window.agentdeck) throw new Error('桌面端桥接未加载，请重启 AgentDeck')
  return window.agentdeck
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message.replace(/^Error invoking remote method '[^']+': (Error: )?/, '')
  }
  return '操作失败，请查看日志'
}
