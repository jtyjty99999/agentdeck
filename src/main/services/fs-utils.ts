import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import { chmod, copyFile, mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { randomUUID } from 'node:crypto'

export const DATA_DIR = join(homedir(), '.agentdeck')
export const CLAUDE_DIR = join(homedir(), '.claude')
export const CLAUDE_SETTINGS = join(CLAUDE_DIR, 'settings.json')
export const BACKUP_DIR = join(DATA_DIR, 'backups')
export const LOG_DIR = join(DATA_DIR, 'logs')
export const SETTINGS_FILE = join(DATA_DIR, 'settings.json')
export const PROVIDERS_FILE = join(DATA_DIR, 'providers.json')
export const CLAUDE_MANAGED_FILE = join(DATA_DIR, 'claude-managed.json')

export async function ensureDir(dir: string): Promise<void> {
  await mkdir(dir, { recursive: true, mode: 0o700 })
}

export async function readJson<T>(path: string): Promise<T | null> {
  try {
    const raw = await readFile(path, 'utf8')
    return JSON.parse(raw) as T
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code
    if (code === 'ENOENT') return null
    throw error
  }
}

export async function writeJsonAtomic(path: string, value: unknown, mode = 0o600): Promise<void> {
  await ensureDir(dirname(path))
  const tmp = `${path}.${randomUUID()}.tmp`
  await writeFile(tmp, `${JSON.stringify(value, null, 2)}\n`, { encoding: 'utf8', mode })
  await chmod(tmp, mode)
  await rename(tmp, path)
}

export function backupStamp(date = new Date()): string {
  return date.toISOString().replace(/[:.]/g, '-')
}

export async function backupFile(source: string, group: string, now = new Date()): Promise<string> {
  const dir = join(BACKUP_DIR, group, backupStamp(now))
  await ensureDir(dir)
  const target = join(dir, 'settings.json')
  await copyFile(source, target)
  return dir
}

export function assertInsideDataDir(path: string): void {
  const normalized = path.replace(/\/+$/, '')
  if (normalized !== DATA_DIR && !normalized.startsWith(`${DATA_DIR}/`)) {
    throw new Error('拒绝访问数据目录之外的路径')
  }
}
