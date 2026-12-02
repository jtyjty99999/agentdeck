import { execFile, spawn } from 'node:child_process'
import { access, stat } from 'node:fs/promises'
import { constants } from 'node:fs'
import { homedir } from 'node:os'
import { delimiter, join } from 'node:path'
import { promisify } from 'node:util'
import type { EditorId, EditorInfo } from '../../shared/types'

const execFileAsync = promisify(execFile)

interface EditorDefinition {
  id: EditorId
  name: string
  candidates: string[]
  pathBins: string[]
}

const EDITORS: EditorDefinition[] = [
  {
    id: 'vscode',
    name: 'VS Code',
    candidates: [
      '/Applications/Visual Studio Code.app/Contents/Resources/app/bin/code',
      '/usr/local/bin/code',
    ],
    pathBins: ['code'],
  },
  {
    id: 'cursor',
    name: 'Cursor',
    candidates: [
      '/Applications/Cursor.app/Contents/Resources/app/bin/cursor',
      join(homedir(), 'Applications', 'Cursor.app', 'Contents', 'Resources', 'app', 'bin', 'cursor'),
    ],
    pathBins: ['cursor'],
  },
  {
    id: 'kiro',
    name: 'Kiro',
    candidates: ['/Applications/Kiro.app/Contents/Resources/app/bin/code'],
    pathBins: [],
  },
  {
    id: 'trae',
    name: 'Trae CN',
    candidates: ['/Applications/Trae CN.app/Contents/Resources/app/bin/code'],
    pathBins: [],
  },
]

async function isExecutable(path: string): Promise<boolean> {
  try {
    await access(path, constants.X_OK)
    return true
  } catch {
    return false
  }
}

async function resolveOnPath(bin: string): Promise<string | null> {
  const dirs = (process.env.PATH ?? '').split(delimiter).filter(Boolean)
  for (const dir of dirs) {
    const candidate = join(dir, bin)
    if (await isExecutable(candidate)) return candidate
  }
  return null
}

async function resolveEditorPath(def: EditorDefinition): Promise<string | null> {
  for (const candidate of def.candidates) {
    if (await isExecutable(candidate)) return candidate
  }
  for (const bin of def.pathBins) {
    const hit = await resolveOnPath(bin)
    if (hit) return hit
  }
  return null
}

const cache = new Map<EditorId, { at: number; info: EditorInfo }>()
const CACHE_MS = 60_000

export async function listEditors(): Promise<EditorInfo[]> {
  return Promise.all(
    EDITORS.map(async (def) => {
      const cached = cache.get(def.id)
      if (cached && Date.now() - cached.at < CACHE_MS) return cached.info

      const cliPath = await resolveEditorPath(def)
      if (!cliPath) {
        const info: EditorInfo = { id: def.id, name: def.name, installed: false }
        cache.set(def.id, { at: Date.now(), info })
        return info
      }

      let version: string | undefined
      try {
        const { stdout, stderr } = await execFileAsync(cliPath, ['--version'], {
          timeout: 4000,
          maxBuffer: 512 * 1024,
        })
        const lines = `${stdout}\n${stderr}`.split(/\r?\n/).map((line) => line.trim())
        version = lines.find((line) => /^\d+\.\d+\.\d+/.test(line))
      } catch {
        version = undefined
      }
      const info: EditorInfo = { id: def.id, name: def.name, installed: true, cliPath, version }
      cache.set(def.id, { at: Date.now(), info })
      return info
    }),
  )
}

export async function openProjectInEditor(id: EditorId, dir: string): Promise<{ ok: boolean; message: string }> {
  const info = await listEditors()
  const editor = info.find((item) => item.id === id)
  if (!editor?.installed || !editor.cliPath) throw new Error(`未检测到 ${id} 编辑器`)

  const infoStat = await stat(dir)
  if (!infoStat.isDirectory()) throw new Error('目标路径不是目录')

  const child = spawn(editor.cliPath, [dir], { detached: true, stdio: 'ignore' })
  child.unref()
  return { ok: true, message: `已在 ${editor.name} 中打开项目` }
}
