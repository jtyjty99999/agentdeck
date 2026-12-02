import { useEffect, useState, type FormEvent, type ReactElement } from 'react'
import type { ProviderInfo, ProviderInput } from '../../../../shared/types'
import { Icon } from '../../components/Icon'
import { getErrorMessage } from '../../lib/api'

interface ProviderModalProps {
  editing: ProviderInfo | null
  onClose: () => void
  onSubmit: (input: ProviderInput) => Promise<void>
}

const KIND_OPTIONS: { value: ProviderInput['kind']; label: string }[] = [
  { value: 'anthropic', label: 'Anthropic 官方' },
  { value: 'gateway', label: '中转网关' },
  { value: 'custom', label: '自定义' },
]

export function ProviderModal({ editing, onClose, onSubmit }: ProviderModalProps): ReactElement {
  const [name, setName] = useState(editing?.name ?? '')
  const [kind, setKind] = useState<ProviderInput['kind']>(editing?.kind ?? 'gateway')
  const [baseUrl, setBaseUrl] = useState(editing?.baseUrl ?? '')
  const [model, setModel] = useState(editing?.model ?? '')
  const [apiKey, setApiKey] = useState('')
  const [takeover, setTakeover] = useState(editing?.takeover ?? true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const submit = async (event: FormEvent): Promise<void> => {
    event.preventDefault()
    setError('')
    if (!name.trim()) {
      setError('请填写 Provider 名称')
      return
    }
    if (kind !== 'anthropic' && !baseUrl.trim()) {
      setError('自定义 Provider 需要填写 Base URL')
      return
    }
    const input: ProviderInput = {
      ...(editing ? { id: editing.id } : {}),
      name: name.trim(),
      kind,
      baseUrl: baseUrl.trim(),
      model: model.trim(),
      takeover,
    }
    if (apiKey.trim()) input.apiKey = apiKey.trim()

    setSaving(true)
    try {
      await onSubmit(input)
    } catch (submitError) {
      setError(getErrorMessage(submitError))
      setSaving(false)
    }
  }

  const keyPlaceholder = editing?.keySet ? '已保存，留空保持不变' : '输入 API Key（可留空）'

  return (
    <div
      className="modal-mask"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <form className="modal" onSubmit={(event) => void submit(event)} role="dialog" aria-modal="true">
        <div className="modal-head">
          <div className="grow">
            <h2>{editing ? '编辑 Provider' : '添加 Provider'}</h2>
            <div className="sub">切换时写入 ~/.claude/settings.json，写入前自动备份</div>
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="关闭">
            <Icon name="x" size={16} />
          </button>
        </div>
        <div className="modal-body">
          <div className="form-grid">
            <div className="field-row">
              <div className="field">
                <label htmlFor="provider-name">名称</label>
                <input
                  id="provider-name"
                  className="input"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="例如：自建中转"
                  maxLength={60}
                  autoFocus
                />
              </div>
              <div className="field">
                <label htmlFor="provider-kind">类型</label>
                <select
                  id="provider-kind"
                  className="input"
                  value={kind}
                  onChange={(event) => setKind(event.target.value as ProviderInput['kind'])}
                  disabled={editing?.id === 'native'}
                >
                  {KIND_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="field">
              <label htmlFor="provider-base">Base URL</label>
              <input
                id="provider-base"
                className="input mono"
                value={baseUrl}
                onChange={(event) => setBaseUrl(event.target.value)}
                placeholder="https://api.example.com（官方留空）"
                spellCheck={false}
                maxLength={300}
              />
              <div className="field-note">对应 ANTHROPIC_BASE_URL；留空表示使用官方地址</div>
            </div>
            <div className="field">
              <label htmlFor="provider-model">模型</label>
              <input
                id="provider-model"
                className="input mono"
                value={model}
                onChange={(event) => setModel(event.target.value)}
                placeholder="例如：claude-sonnet-5"
                spellCheck={false}
                maxLength={100}
              />
              <div className="field-note">对应 ANTHROPIC_MODEL；留空则不覆盖</div>
            </div>
            <div className="field">
              <label htmlFor="provider-key">API Key</label>
              <input
                id="provider-key"
                className="input mono"
                type="password"
                value={apiKey}
                onChange={(event) => setApiKey(event.target.value)}
                placeholder={keyPlaceholder}
                autoComplete="off"
                spellCheck={false}
                maxLength={500}
              />
              <div className="field-note">使用系统钥匙串加密保存；仅在切换时写入 Claude 配置</div>
            </div>
            <div className="switch-row">
              <div className="text">
                <strong>允许配置接管</strong>
                <span>关闭后切换到该 Provider 会被拒绝，不会写入任何配置文件</span>
              </div>
              <button
                type="button"
                className={`switch ${takeover ? 'on' : ''}`}
                onClick={() => setTakeover((value) => !value)}
                role="switch"
                aria-checked={takeover}
                aria-label="允许配置接管"
              />
            </div>
          </div>
          {error ? <div className="modal-error">{error}</div> : null}
          <div className="info-strip">
            <Icon name="shield" size={14} />
            <span>API Key 不会出现在日志或诊断包中。切换前原配置会备份到 ~/.agentdeck/backups/claude。</span>
          </div>
        </div>
        <div className="modal-foot">
          <button type="button" className="btn" onClick={onClose} disabled={saving}>
            取消
          </button>
          <button type="submit" className="btn primary" disabled={saving}>
            {saving ? <span className="spinner" /> : <Icon name="check" size={14} />}
            {saving ? '保存中…' : '保存'}
          </button>
        </div>
      </form>
    </div>
  )
}
