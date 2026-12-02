import { z } from 'zod'
import type { AppSettings } from '../../shared/types'
import { SETTINGS_FILE, ensureDir, DATA_DIR, readJson, writeJsonAtomic } from './fs-utils'

const settingsSchema = z.object({
  theme: z.enum(['dark', 'light', 'system']),
  closeToTray: z.boolean(),
  notifyOnComplete: z.boolean(),
  proxyEnabled: z.boolean(),
  proxyPort: z.number().int().min(1024).max(65535),
  recentDirs: z.array(z.string().min(1).max(4096)).max(12),
})

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  closeToTray: true,
  notifyOnComplete: true,
  proxyEnabled: false,
  proxyPort: 15721,
  recentDirs: [],
}

let writeQueue: Promise<unknown> = Promise.resolve()

function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const next = writeQueue.then(task, task)
  writeQueue = next.catch(() => undefined)
  return next
}

export async function loadSettings(): Promise<AppSettings> {
  const stored = await readJson<unknown>(SETTINGS_FILE)
  const parsed = settingsSchema.safeParse(stored)
  if (!parsed.success) return { ...DEFAULT_SETTINGS, recentDirs: [] }
  return parsed.data
}

export async function saveSettings(input: AppSettings): Promise<AppSettings> {
  return enqueue(async () => {
    const parsed = settingsSchema.parse(input)
    await ensureDir(DATA_DIR)
    await writeJsonAtomic(SETTINGS_FILE, parsed)
    return parsed
  })
}

export async function rememberDir(dir: string): Promise<AppSettings> {
  return enqueue(async () => {
    const current = await loadSettings()
    const recentDirs = [dir, ...current.recentDirs.filter((item) => item !== dir)].slice(0, 8)
    const next = { ...current, recentDirs }
    await ensureDir(DATA_DIR)
    await writeJsonAtomic(SETTINGS_FILE, next)
    return next
  })
}
