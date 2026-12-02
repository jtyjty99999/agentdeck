import { execFile } from 'node:child_process'
import { stat } from 'node:fs/promises'
import { promisify } from 'node:util'
import type { LaunchCliInput, LaunchCliResult } from '../../shared/types'
import { detectCli } from './cli'
import { rememberDir } from './settings'

const execFileAsync = promisify(execFile)

const MAX_ARGS = 20
const MAX_ARG_LENGTH = 200

const TERMINAL_SCRIPT = `
on run argv
  set targetDir to item 1 of argv
  set cliPath to item 2 of argv
  set cmd to "cd " & quoted form of targetDir & " && " & quoted form of cliPath
  if (count of argv) > 2 then
    repeat with i from 3 to (count of argv)
      set cmd to cmd & " " & quoted form of (item i of argv)
    end repeat
  end if
  tell application "Terminal"
    activate
    do script cmd
  end tell
end run
`

function validateArgs(args: string[] | undefined): string[] {
  if (!args) return []
  if (!Array.isArray(args) || args.length > MAX_ARGS) throw new Error('启动参数数量超限')
  return args.map((arg) => {
    if (typeof arg !== 'string' || arg.length === 0 || arg.length > MAX_ARG_LENGTH) {
      throw new Error('启动参数格式不合法')
    }
    if (/[\0\r\n]/.test(arg)) throw new Error('启动参数包含非法字符')
    return arg
  })
}

export async function launchClaude(input: LaunchCliInput): Promise<LaunchCliResult> {
  if (process.platform !== 'darwin') throw new Error('当前版本仅支持 macOS 终端启动')
  if (typeof input?.dir !== 'string' || !input.dir.trim()) throw new Error('请先选择工作目录')

  const dirStat = await stat(input.dir)
  if (!dirStat.isDirectory()) throw new Error('工作目录不存在或不是目录')

  const info = await detectCli('claude')
  if (!info.installed || !info.path) throw new Error('未检测到 Claude Code，请先安装 CLI')

  const extraArgs = validateArgs(input.extraArgs)
  await execFileAsync('osascript', ['-e', TERMINAL_SCRIPT, input.dir, info.path, ...extraArgs], {
    timeout: 10_000,
  })
  await rememberDir(input.dir)

  return { ok: true, terminal: 'Terminal', message: '已在 Terminal 中启动 Claude Code' }
}
