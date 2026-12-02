import { execFile } from 'node:child_process'
import { access } from 'node:fs/promises'
import { constants } from 'node:fs'
import { homedir } from 'node:os'
import { delimiter, join } from 'node:path'
import { promisify } from 'node:util'
import type { CliId, CliInfo } from '../../shared/types'

const execFileAsync = promisify(execFile)

const CLI_NAMES: Record<CliId, string> = { claude: 'Claude Code', codex: 'Codex' }

const CANDIDATES: Record<CliId, string[]> = {
  claude: [
    join(homedir(), '.claude', 'local', 'claude'),
    join(homedir(), '.local', 'bin', 'claude'),
    '/opt/homebrew/bin/claude',
    '/usr/local/bin/claude',
  ],
  codex: [
    join(homedir(), '.local', 'bin', 'codex'),
    '/opt/homebrew/bin/codex',
    '/usr/local/bin/codex',
  ],
}

async function isExecutable(path: string): Promise<boolean> {
  try {
    await access(path, constants.X_OK)
    return true
  } catch {
    return false
  }
}

async function resolveOnPath(bin: string): Promise<string | null> {
  const pathValue = process.env.PATH ?? ''
  const dirs = pathValue.split(delimiter).filter(Boolean)
  for (const dir of dirs) {
    const candidate = join(dir, bin)
    if (await isExecutable(candidate)) return candidate
  }
  return null
}

async function resolveCliPath(id: CliId): Promise<string | null> {
  const pathHit = await resolveOnPath(id)
  if (pathHit) return pathHit
  for (const candidate of CANDIDATES[id]) {
    if (await isExecutable(candidate)) return candidate
  }
  return null
}

function parseVersion(output: string): string | undefined {
  const match = /(\d+\.\d+\.\d+(?:[-+][\w.]+)?)/.exec(output)
  return match?.[1]
}

const cache = new Map<CliId, { at: number; info: CliInfo }>()
const CACHE_MS = 30_000

export async function detectCli(id: CliId): Promise<CliInfo> {
  const cached = cache.get(id)
  if (cached && Date.now() - cached.at < CACHE_MS) return cached.info

  const path = await resolveCliPath(id)
  if (!path) {
    const info: CliInfo = { id, name: CLI_NAMES[id], installed: false }
    cache.set(id, { at: Date.now(), info })
    return info
  }

  try {
    const { stdout, stderr } = await execFileAsync(path, ['--version'], { timeout: 5000, maxBuffer: 1024 * 1024 })
    const info: CliInfo = {
      id,
      name: CLI_NAMES[id],
      installed: true,
      path,
      version: parseVersion(`${stdout}\n${stderr}`) ?? 'unknown',
    }
    cache.set(id, { at: Date.now(), info })
    return info
  } catch (error) {
    const info: CliInfo = {
      id,
      name: CLI_NAMES[id],
      installed: true,
      path,
      error: error instanceof Error ? error.message : '版本检测失败',
    }
    cache.set(id, { at: Date.now(), info })
    return info
  }
}
