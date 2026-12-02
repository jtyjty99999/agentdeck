import { randomUUID } from 'node:crypto'
import { stat } from 'node:fs/promises'
import { safeStorage } from 'electron'
import { z } from 'zod'
import type {
  ProviderInfo,
  ProviderInput,
  ProviderKind,
  ProviderSwitchResult,
} from '../../shared/types'
import {
  CLAUDE_MANAGED_FILE,
  CLAUDE_SETTINGS,
  PROVIDERS_FILE,
  backupFile,
  ensureDir,
  readJson,
  writeJsonAtomic,
} from './fs-utils'

interface StoredProvider {
  id: string
  name: string
  kind: ProviderKind
  baseUrl: string
  model: string
  encryptedKey?: string
  takeover: boolean
}

interface ProviderStore {
  version: 1
  currentId: string
  providers: StoredProvider[]
}

interface ManagedState {
  version: 1
  keys: string[]
}

const NATIVE_ID = 'native'

const DEFAULT_STORE: ProviderStore = {
  version: 1,
  currentId: NATIVE_ID,
  providers: [
    {
      id: NATIVE_ID,
      name: 'Anthropic 官方',
      kind: 'anthropic',
      baseUrl: '',
      model: '',
      takeover: true,
    },
  ],
}

const providerInputSchema = z.object({
  id: z.string().min(1).max(64).optional(),
  name: z.string().trim().min(1).max(60),
  kind: z.enum(['anthropic', 'gateway', 'custom']),
  baseUrl: z.string().trim().max(300),
  model: z.string().trim().max(100),
  apiKey: z.string().max(500).optional(),
  takeover: z.boolean().optional(),
})

const storeSchema = z.object({
  version: z.literal(1),
  currentId: z.string(),
  providers: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      kind: z.enum(['anthropic', 'gateway', 'custom']),
      baseUrl: z.string(),
      model: z.string(),
      encryptedKey: z.string().optional(),
      takeover: z.boolean(),
    }),
  ),
})

const managedSchema = z.object({ version: z.literal(1), keys: z.array(z.string()) })

function assertNoControlChars(value: string, label: string): void {
  if (/[\0\r\n]/.test(value)) throw new Error(`${label}包含非法字符`)
}

async function loadStore(): Promise<ProviderStore> {
  const raw = await readJson<unknown>(PROVIDERS_FILE)
  if (raw === null) return structuredClone(DEFAULT_STORE)
  const parsed = storeSchema.safeParse(raw)
  if (!parsed.success) throw new Error('Provider 数据损坏，已中止操作')
  const store = parsed.data
  if (!store.providers.some((item) => item.id === NATIVE_ID)) {
    store.providers.unshift(structuredClone(DEFAULT_STORE.providers[0]))
  }
  return store
}

async function saveStore(store: ProviderStore): Promise<void> {
  await writeJsonAtomic(PROVIDERS_FILE, store)
}

function toInfo(store: ProviderStore, provider: StoredProvider): ProviderInfo {
  return {
    id: provider.id,
    name: provider.name,
    kind: provider.kind,
    baseUrl: provider.baseUrl,
    model: provider.model,
    keySet: Boolean(provider.encryptedKey),
    takeover: provider.takeover,
    current: provider.id === store.currentId,
  }
}

export async function listProviders(): Promise<ProviderInfo[]> {
  const store = await loadStore()
  return store.providers.map((provider) => toInfo(store, provider))
}

export async function saveProvider(input: ProviderInput): Promise<ProviderInfo[]> {
  const parsed = providerInputSchema.parse(input)
  assertNoControlChars(parsed.name, '名称')
  assertNoControlChars(parsed.baseUrl, 'Base URL')
  assertNoControlChars(parsed.model, '模型名')
  if (parsed.apiKey) assertNoControlChars(parsed.apiKey, 'API Key')
  if (parsed.baseUrl) {
    let url: URL
    try {
      url = new URL(parsed.baseUrl)
    } catch {
      throw new Error('Base URL 格式不正确')
    }
    if (url.protocol !== 'https:' && url.protocol !== 'http:') throw new Error('Base URL 必须使用 http(s)')
  }
  if (parsed.kind !== 'anthropic' && !parsed.baseUrl) throw new Error('自定义 Provider 需要填写 Base URL')

  const store = await loadStore()
  const existing = parsed.id ? store.providers.find((item) => item.id === parsed.id) : undefined
  if (parsed.id && !existing) throw new Error('Provider 不存在')

  let encryptedKey = existing?.encryptedKey
  if (parsed.apiKey) {
    if (!(await safeStorage.isAsyncEncryptionAvailable())) {
      throw new Error('系统钥匙串不可用，无法保存 API Key')
    }
    try {
      encryptedKey = (await safeStorage.encryptStringAsync(parsed.apiKey)).toString('base64')
    } catch {
      throw new Error('系统钥匙串拒绝访问，无法加密保存 API Key')
    }
  }

  const provider: StoredProvider = {
    id: existing?.id ?? randomUUID(),
    name: parsed.name,
    kind: parsed.kind,
    baseUrl: parsed.baseUrl,
    model: parsed.model,
    encryptedKey,
    takeover: parsed.takeover ?? existing?.takeover ?? true,
  }

  store.providers = existing
    ? store.providers.map((item) => (item.id === existing.id ? provider : item))
    : [...store.providers, provider]
  await saveStore(store)
  return store.providers.map((item) => toInfo(store, item))
}

export async function removeProvider(id: string): Promise<ProviderInfo[]> {
  const store = await loadStore()
  if (id === NATIVE_ID) throw new Error('内置 Provider 不能删除')
  if (id === store.currentId) throw new Error('当前正在使用的 Provider 不能删除')
  store.providers = store.providers.filter((item) => item.id !== id)
  await saveStore(store)
  return store.providers.map((item) => toInfo(store, item))
}

export async function setProviderTakeover(id: string, enabled: boolean): Promise<ProviderInfo[]> {
  const store = await loadStore()
  const provider = store.providers.find((item) => item.id === id)
  if (!provider) throw new Error('Provider 不存在')
  provider.takeover = enabled
  await saveStore(store)
  return store.providers.map((item) => toInfo(store, item))
}

async function decryptKey(provider: StoredProvider): Promise<string | undefined> {
  if (!provider.encryptedKey) return undefined
  if (!(await safeStorage.isAsyncEncryptionAvailable())) {
    throw new Error('系统钥匙串不可用，无法读取 API Key')
  }
  const buffer = Buffer.from(provider.encryptedKey, 'base64')
  try {
    let decrypted = await safeStorage.decryptStringAsync(buffer)
    if (decrypted.shouldReEncrypt) decrypted = await safeStorage.decryptStringAsync(buffer)
    return decrypted.result
  } catch {
    throw new Error('系统钥匙串拒绝访问，无法读取 API Key')
  }
}

async function loadManagedState(): Promise<ManagedState> {
  const raw = await readJson<unknown>(CLAUDE_MANAGED_FILE)
  if (raw === null) return { version: 1, keys: [] }
  const parsed = managedSchema.safeParse(raw)
  if (!parsed.success) throw new Error('AgentDeck 托管状态损坏，已中止操作')
  return parsed.data
}

export async function switchProvider(id: string): Promise<ProviderSwitchResult> {
  const store = await loadStore()
  const provider = store.providers.find((item) => item.id === id)
  if (!provider) throw new Error('Provider 不存在')
  if (!provider.takeover) throw new Error('该 Provider 未开启配置接管')

  let claudeSettings: Record<string, unknown> = {}
  let settingsExists = false
  try {
    const fileStat = await stat(CLAUDE_SETTINGS)
    settingsExists = fileStat.isFile()
  } catch {
    settingsExists = false
  }

  if (settingsExists) {
    const raw = await readJson<unknown>(CLAUDE_SETTINGS)
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      throw new Error('Claude 配置文件格式异常，已中止切换')
    }
    claudeSettings = { ...(raw as Record<string, unknown>) }
  }

  const envRaw = claudeSettings.env
  if (envRaw !== undefined && (typeof envRaw !== 'object' || envRaw === null || Array.isArray(envRaw))) {
    throw new Error('Claude 配置中的 env 字段格式异常，已中止切换')
  }
  const env: Record<string, string> = { ...((envRaw as Record<string, string> | undefined) ?? {}) }

  const managed = await loadManagedState()
  for (const key of managed.keys) delete env[key]

  const nextKeys: string[] = []
  const additions: Record<string, string> = {}
  if (provider.baseUrl) additions.ANTHROPIC_BASE_URL = provider.baseUrl
  const key = await decryptKey(provider)
  if (key) additions.ANTHROPIC_AUTH_TOKEN = key
  if (provider.model) additions.ANTHROPIC_MODEL = provider.model

  for (const [name, value] of Object.entries(additions)) {
    env[name] = value
    nextKeys.push(name)
  }

  if (Object.keys(env).length > 0) claudeSettings.env = env
  else delete claudeSettings.env

  const backupDir = settingsExists ? await backupFile(CLAUDE_SETTINGS, 'claude') : ''
  await ensureDir(CLAUDE_SETTINGS.slice(0, CLAUDE_SETTINGS.lastIndexOf('/')))
  await writeJsonAtomic(CLAUDE_SETTINGS, claudeSettings, 0o600)

  await writeJsonAtomic(CLAUDE_MANAGED_FILE, { version: 1, keys: nextKeys } satisfies ManagedState)
  store.currentId = provider.id
  await saveStore(store)

  return { providerId: provider.id, backupDir }
}
