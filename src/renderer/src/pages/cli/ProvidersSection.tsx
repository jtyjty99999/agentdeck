import { useState, type ReactElement } from 'react'
import type { ProviderInfo, ProviderInput } from '../../../../shared/types'
import { Icon } from '../../components/Icon'
import { getApi, getErrorMessage } from '../../lib/api'
import type { ToastFn } from '../../lib/toast'
import { ProviderModal } from './ProviderModal'

interface ProvidersSectionProps {
  providers: ProviderInfo[]
  onChange: (providers: ProviderInfo[]) => void
  onToast: ToastFn
}

const KIND_LABEL: Record<ProviderInfo['kind'], string> = {
  anthropic: 'Anthropic 官方',
  gateway: '中转网关',
  custom: '自定义',
}

export function ProvidersSection({ providers, onChange, onToast }: ProvidersSectionProps): ReactElement {
  const [modal, setModal] = useState<{ editing: ProviderInfo | null } | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  const save = async (input: ProviderInput): Promise<void> => {
    const list = await getApi().providers.save(input)
    onChange(list)
    setModal(null)
    onToast(input.id ? 'Provider 已更新' : 'Provider 已添加')
  }

  const switchTo = async (provider: ProviderInfo): Promise<void> => {
    const confirmed = window.confirm(
      `切换到「${provider.name}」会备份并改写 ~/.claude/settings.json，继续？`,
    )
    if (!confirmed) return
    setBusyId(provider.id)
    try {
      const result = await getApi().providers.switch(provider.id)
      onChange(await getApi().providers.list())
      onToast(
        result.backupDir
          ? `${provider.name} 已生效，原配置已备份`
          : `${provider.name} 已生效（首次写入配置）`,
      )
    } catch (error) {
      onToast(getErrorMessage(error), 'warn')
    } finally {
      setBusyId(null)
    }
  }

  const remove = async (provider: ProviderInfo): Promise<void> => {
    const confirmed = window.confirm(`删除 Provider「${provider.name}」？不会改动 Claude 现有配置。`)
    if (!confirmed) return
    setBusyId(provider.id)
    try {
      const list = await getApi().providers.remove(provider.id)
      onChange(list)
      onToast('Provider 已删除')
    } catch (error) {
      onToast(getErrorMessage(error), 'warn')
    } finally {
      setBusyId(null)
    }
  }

  const toggleTakeover = async (provider: ProviderInfo): Promise<void> => {
    setBusyId(provider.id)
    try {
      const list = await getApi().providers.setTakeover(provider.id, !provider.takeover)
      onChange(list)
      onToast(provider.takeover ? '已关闭配置接管' : '已开启配置接管', 'info')
    } catch (error) {
      onToast(getErrorMessage(error), 'warn')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <section className="section">
      <div className="section-head">
        <h2>Provider</h2>
        <span className="hint">切换会写入 Claude 全局配置，写前自动备份</span>
        <div className="grow" />
        <button className="btn sm" onClick={() => setModal({ editing: null })}>
          <Icon name="plus" size={13} /> 添加
        </button>
      </div>

      <div className="provider-grid">
        {providers.map((provider) => {
          const busy = busyId === provider.id
          return (
            <div key={provider.id} className={`card provider-card ${provider.current ? 'current' : ''}`}>
              <div className="provider-top">
                <div className={`logo-tile ${provider.current ? 'green' : ''}`}>
                  <Icon name="sparkles" size={18} />
                </div>
                <div className="grow">
                  <div className="row" style={{ gap: 8 }}>
                    <h3 className="card-title">{provider.name}</h3>
                    {provider.current ? <span className="badge ok">使用中</span> : null}
                  </div>
                  <div className="provider-meta" style={{ marginTop: 6 }}>
                    <span className="tag">{KIND_LABEL[provider.kind]}</span>
                    {provider.keySet ? (
                      <span className="tag transport-local">Key 已保存</span>
                    ) : (
                      <span className="pill">未设置 Key</span>
                    )}
                    {provider.model ? <span className="pill solid mono">{provider.model}</span> : null}
                  </div>
                  <div className="path">{provider.baseUrl || 'https://api.anthropic.com（官方）'}</div>
                </div>
                <div className="provider-actions">
                  <button
                    className="btn sm ghost icon-only"
                    onClick={() => setModal({ editing: provider })}
                    title="编辑"
                    aria-label="编辑 Provider"
                    disabled={busy}
                  >
                    <Icon name="edit" size={13} />
                  </button>
                  <button
                    className="btn sm ghost icon-only"
                    onClick={() => void remove(provider)}
                    title={provider.id === 'native' ? '内置 Provider 不能删除' : '删除'}
                    aria-label="删除 Provider"
                    disabled={provider.id === 'native' || provider.current || busy}
                  >
                    <Icon name="trash" size={13} />
                  </button>
                </div>
              </div>

              {!provider.takeover ? (
                <div className="provider-warn">未开启配置接管：切换到此 Provider 会被拒绝。</div>
              ) : null}

              <div className="provider-foot">
                <div className="takeover-row">
                  <button
                    className={`switch ${provider.takeover ? 'on' : ''}`}
                    onClick={() => void toggleTakeover(provider)}
                    disabled={provider.current || busy}
                    role="switch"
                    aria-checked={provider.takeover}
                    aria-label="配置接管"
                    title={provider.current ? '当前生效的 Provider 必须保持接管开启' : undefined}
                  />
                  配置接管
                </div>
                {provider.current ? (
                  <span className="status-ok">
                    <Icon name="check" size={13} /> 当前生效
                  </span>
                ) : (
                  <button
                    className="btn sm primary"
                    onClick={() => void switchTo(provider)}
                    disabled={!provider.takeover || busy}
                  >
                    {busy ? <span className="spinner" /> : <Icon name="zap" size={13} />}
                    {busy ? '切换中…' : '切换到此'}
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {modal ? (
        <ProviderModal editing={modal.editing} onClose={() => setModal(null)} onSubmit={save} />
      ) : null}
    </section>
  )
}
