import type { ReactElement } from 'react'
import { Icon } from '../components/Icon'

export function HelpPage(): ReactElement {
  return (
    <div className="placeholder-wrap">
      <p className="placeholder-lead">
        当前版本聚焦 Claude Code 的检测、启动与 Provider 配置闭环。下面是三步快速上手。
      </p>

      <section className="section">
        <div className="section-head">
          <h2>快速开始</h2>
        </div>
        <div className="card">
          <ol className="help-steps">
            <li>
              <span>
                在 <strong>CLI 配置</strong> 页确认 Claude Code 已检测到。若未安装，先安装 CLI
                再点击「重新检测」。
              </span>
            </li>
            <li>
              <span>
                选择项目目录，点击「在 Terminal 中启动」。AgentDeck 会调用系统 Terminal
                并在该目录运行真实的 claude 命令。
              </span>
            </li>
            <li>
              <span>
                需要切换模型服务时，在 Provider 区添加 Base URL / Key，点击「切换到此」。写入前会备份
                ~/.claude/settings.json，备份位于 ~/.agentdeck/backups/claude。
              </span>
            </li>
          </ol>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>常见问题</h2>
        </div>
        <div className="help-grid">
          <div className="card help-tile">
            <h3>为什么检测不到 Claude Code？</h3>
            <p>
              AgentDeck 会扫描 PATH 与常见安装目录（~/.claude/local、~/.local/bin、Homebrew）。
              如果 CLI 安装在自定义位置，请确认启动 AgentDeck 的 shell 能找到它。
            </p>
          </div>
          <div className="card help-tile">
            <h3>切换 Provider 会影响已有配置吗？</h3>
            <p>
              只会修改 AgentDeck 托管的三个环境变量（ANTHROPIC_BASE_URL / ANTHROPIC_AUTH_TOKEN /
              ANTHROPIC_MODEL），其它字段原样保留；每次写入前生成完整备份。
            </p>
          </div>
          <div className="card help-tile">
            <h3>API Key 存在哪里？</h3>
            <p>
              Key 使用 Electron safeStorage 加密后写入 ~/.agentdeck/providers.json（权限 0600），
              明文只会在切换 Provider 时进入 Claude 配置，不会出现在日志或诊断包中。
            </p>
          </div>
          <div className="card help-tile">
            <h3>哪些功能还没接入？</h3>
            <p>
              MCP / 技能 / 插件 / Rules / 会话 / 个人看板 / Code 工作区目前为入口占位；
              任务看板已完成设计（docs/07），将按 docs/06 路线图分阶段实现。
            </p>
          </div>
        </div>
      </section>

      <div className="info-strip">
        <Icon name="alert" size={14} />
        <span>
          不要在 AgentDeck 之外手动修改托管中的环境变量后再切换 Provider：AgentDeck
          只会清理自己写入的键，手动改动可能被下一次切换覆盖。
        </span>
      </div>
    </div>
  )
}
