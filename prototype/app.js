/* AgentDeck interactive prototype — shell, modals, actions (no dependencies) */
(() => {
  'use strict';

  const { icon, CATALOGS, SESSIONS, RULES, EDITORS, KIND_LABEL, NAV_GROUPS, PAGE_TITLES } = window.AgentDeckData;

  /* ---------- state ---------- */
  const loadTheme = () => {
    try { return localStorage.getItem('agentdeck.theme') || 'dark'; } catch { return 'dark'; }
  };
  const state = {
    theme: loadTheme(),
    page: 'cli',
    cliTab: 'claude',
    catalogTab: { mcp: 'recommend', skill: 'recommend' },
    query: '',
    sessionQuery: '',
    cached: new Set(),
    installed: new Set(),
    currentProvider: 'anthropic',
    providers: [
      { id: 'anthropic', name: 'Anthropic 官方', kind: 'Anthropic', base: 'https://api.anthropic.com', model: 'claude-sonnet-4-6', keySet: true, takeover: true },
      { id: 'relay', name: '自建中转', kind: 'OpenAI 兼容', base: 'https://api.example.com/v1', model: '—', keySet: false, takeover: false }
    ],
    proxy: true,
    rulesDetected: false,
    rulesConverting: false,
    rulesConverted: false,
    ruleTargets: { claude: true, codex: true },
    settings: {
      tray: true, closeToTray: true, startMinimized: false, autoLaunch: false, floating: false,
      notify: true, terminal: 'Terminal.app', port: '15721', themeMode: 'system'
    },
    settingsDirty: false,
    sessionId: null,
    codeMessages: [
      { role: 'assistant', text: 'Hi! How can I help you today?' },
      { role: 'user', text: '帮我梳理一下 AgentDeck 的 MCP 安装链路，哪些环节需要写配置？' },
      { role: 'assistant', text: '安装链路分四步：复制包体到本地缓存 → 转换成目标 CLI 的配置结构 → 写配置（写前备份）→ 重新读取配置刷新状态。真正落盘只在“写配置”这一步，Claude Code 对应 `~/.claude.json` 或项目 `.mcp.json`。' }
    ],
    codeInput: ''
  };
  try { state.sidebarCollapsed = localStorage.getItem('agentdeck.collapsed') === '1'; } catch { state.sidebarCollapsed = false; }

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));


  /* ---------- shared renderers ---------- */

  function navHtml() {
    return NAV_GROUPS.map((g) => `
      <div class="nav-group">
        <div class="nav-label">${g.label}</div>
        ${g.items.map((it) => `
          <button class="nav-item ${state.page === it.page ? 'active' : ''}" data-action="nav" data-page="${it.page}" title="${it.label}">
            ${icon(it.icon, 16)}<span>${it.label}</span>${it.badge ? `<span class="nav-badge">${it.badge}</span>` : ''}
          </button>`).join('')}
      </div>`).join('');
  }

  function statusbarHtml() {
    const tokens = state.proxy ? '4.38M' : '—';
    return `
      <div class="status-left">
        <span class="status-item"><i class="dot on"></i>Agent 1/1</span>
        <span class="status-sep"></span>
        <span class="status-item">代理
          <button class="switch ${state.proxy ? 'on' : ''}" data-action="toggle-proxy" role="switch" aria-checked="${state.proxy}" aria-label="本地代理开关"></button>
        </span>
        <span class="status-item muted">${state.proxy ? '运行中 · 127.0.0.1:15721' : '已停止'}</span>
      </div>
      <div class="status-right">
        <span class="status-item">${icon('zap', 14)} 本月 ${tokens} tokens</span>
        <span class="status-sep"></span>
        <button class="status-btn" data-action="refresh-status" title="模型状态">${icon('activity', 15)}</button>
        <button class="status-btn" data-action="open-logs" title="日志">${icon('file', 15)}</button>
      </div>`;
  }

  function topbarState() {
    document.querySelectorAll('.top-seg').forEach((el) => {
      const top = el.dataset.top;
      const active = (top === 'code' && state.page === 'code') || (top === 'hub' && state.page !== 'code');
      el.classList.toggle('active', active);
    });
  }

  function themeBtnHtml() {
    document.getElementById('themeBtn').innerHTML = icon(state.theme === 'dark' ? 'sun' : 'moon', 16);
  }


  const PAGES = window.AgentDeckPages({ state, icon, esc, CATALOGS, KIND_LABEL, SESSIONS, RULES, EDITORS });

  /* ---------- modal ---------- */
  function closeModal() { document.getElementById('modalRoot').innerHTML = ''; }
  function openModal(html) {
    document.getElementById('modalRoot').innerHTML = `<div class="modal-mask" data-mask="1"><div class="modal ${html.wide ? 'wide' : ''}" role="dialog" aria-modal="true">${html.body}</div></div>`;
  }
  function modalHead(title, sub = '') {
    return `<div class="modal-head"><div class="grow"><h2>${title}</h2>${sub ? `<div class="sub">${sub}</div>` : ''}</div><button class="modal-close" data-action="close-modal" aria-label="关闭">${icon('x', 16)}</button></div>`;
  }

  function openAsset(kind, id) {
    const item = (CATALOGS[kind] || []).find((x) => x.id === id);
    if (!item) return;
    const key = `${kind}:${item.id}`;
    const cached = state.cached.has(key);
    const installed = state.installed.has(key);
    const content = item.readme.map((p) => p.startsWith('## ') ? `<h3>${esc(p.slice(3))}</h3>` : `<p>${esc(p)}</p>`).join('');
    openModal({ wide: true, body: `
      ${modalHead(`${esc(item.name)} <span class="pill" style="vertical-align:middle;margin-left:6px">${esc(item.version)}</span>`, esc(item.desc))}
      <div class="modal-body two-col">
        <div class="readme">
          <div class="meta-row" style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px">
            <span class="tag transport-${item.transport}">${item.transport}</span>
            ${item.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}
            <span class="tag">${esc(item.author)}</span>
          </div>
          ${kind === 'skill' ? `<div class="card" style="background:var(--bg-input);padding:14px"><div class="label" style="margin-bottom:6px">SKILL.md 内容预览</div>${content}</div>` : content}
          ${item.tools.length ? `<h3>工具</h3><div class="tool-list">${item.tools.map((t) => `<span class="tag mono">${esc(t)}</span>`).join('')}</div>` : ''}
        </div>
        <div class="install-panel">
          <h3>安装到全局</h3>
          <div class="sub">目标目录以 Claude Code 配置为准</div>
          <div class="field"><label>安装名称</label><input class="input" value="${esc(item.name)}" /></div>
          <button class="btn" data-action="cache-asset" data-kind="${kind}" data-id="${item.id}" ${cached ? 'disabled' : ''}>${cached ? `${icon('check', 14)} 已缓存` : `${icon('download', 14)} 复制到本地缓存`}</button>
          <button class="btn primary" data-action="install-asset" data-kind="${kind}" data-id="${item.id}" ${installed ? 'disabled' : ''}>${installed ? `${icon('check', 14)} 已安装` : `${icon('plus', 14)} 安装到 Claude Code`}</button>
          <button class="btn" disabled title="Codex 适配器待支持">安装到 Codex（后置）</button>
          <div class="install-note">先复制包体到缓存，再写入配置；写前备份，失败自动回滚。安装后需重启 CLI 生效。</div>
          ${installed ? `<button class="btn ghost" data-action="go-installed" data-kind="${kind}" style="margin-top:6px">打开管理</button>` : ''}
        </div>
      </div>` });
  }

  function openProviderModal(id = '') {
    const pr = state.providers.find((x) => x.id === id);
    openModal({ body: `
      ${modalHead(pr ? '编辑 Provider' : '添加 Provider', 'API Key 只保存在系统钥匙串，不会写入配置文件。')}
      <div class="modal-body">
        <div class="form-grid" id="providerForm">
          <div class="field"><label>名称</label><input class="input" id="pf-name" value="${pr ? esc(pr.name) : ''}" placeholder="例如：公司中转" /></div>
          <div class="field-row">
            <div class="field"><label>类型</label><select class="input" id="pf-kind"><option ${pr && pr.kind === 'Anthropic' ? 'selected' : ''}>Anthropic</option><option ${pr && pr.kind === 'OpenAI 兼容' ? 'selected' : ''}>OpenAI 兼容</option><option>自定义</option></select></div>
            <div class="field"><label>Base URL</label><input class="input mono" id="pf-base" value="${pr ? esc(pr.base) : ''}" placeholder="https://api.example.com/v1" /></div>
          </div>
          <div class="field"><label>API Key</label><input class="input mono" id="pf-key" type="password" placeholder="${pr && pr.keySet ? '已保存，留空保持不变' : 'sk-ant-…'}" /></div>
          <div class="field"><label>默认模型</label><input class="input" id="pf-model" value="${pr ? esc(pr.model === '—' ? '' : pr.model) : ''}" placeholder="claude-sonnet-4-6" /></div>
        </div>
      </div>
      <div class="modal-foot"><button class="btn ghost" data-action="close-modal">取消</button><button class="btn primary" data-action="save-provider" data-id="${pr ? pr.id : ''}">${pr ? '保存' : '添加'}</button></div>` });
  }

  /* ---------- toast ---------- */
  function showToast(message, kind = 'success') {
    const root = document.getElementById('toastRoot');
    const t = document.createElement('div');
    t.className = `toast ${kind}`;
    t.innerHTML = `${icon(kind === 'warn' ? 'alert' : kind === 'info' ? 'info' : 'check', 15)}<span>${esc(message)}</span>`;
    root.appendChild(t);
    setTimeout(() => t.remove(), 2600);
  }

  /* ---------- render ---------- */
  function render() {
    document.documentElement.dataset.theme = state.theme;
    document.body.classList.toggle('code-mode', state.page === 'code');
    document.getElementById('sidebar').classList.toggle('collapsed', state.sidebarCollapsed);
    document.getElementById('pageTitle').textContent = PAGE_TITLES[state.page] || '';
    document.getElementById('pageActions').innerHTML = '';
    document.getElementById('nav').innerHTML = navHtml();
    document.getElementById('statusbar').innerHTML = statusbarHtml();
    document.getElementById('content').innerHTML = (PAGES[state.page] || pageCli)();
    topbarState();
    themeBtnHtml();
    if (state.page === 'code') {
      const chat = document.getElementById('codeChat');
      if (chat) chat.scrollTop = chat.scrollHeight;
    }
    try { localStorage.setItem('agentdeck.theme', state.theme); localStorage.setItem('agentdeck.collapsed', state.sidebarCollapsed ? '1' : '0'); } catch { /* private mode */ }
  }

  function focusSearch(selector) {
    const input = document.querySelector(selector);
    if (input) { input.focus(); input.setSelectionRange(input.value.length, input.value.length); }
  }

  /* ---------- actions ---------- */
  function handleAction(el) {
    const a = el.dataset.action;
    switch (a) {
      case 'nav':
        state.page = el.dataset.page; state.sessionId = null; render(); break;
      case 'top-tab': {
        const top = el.dataset.top;
        if (top === 'hub') { state.page = 'cli'; render(); }
        else if (top === 'code') { state.page = 'code'; render(); }
        else showToast('Remote 工作区尚未开放', 'info');
        break;
      }
      case 'toggle-sidebar':
        state.sidebarCollapsed = !state.sidebarCollapsed; render(); break;
      case 'toggle-theme':
        state.theme = state.theme === 'dark' ? 'light' : 'dark'; render(); showToast(`已切换为${state.theme === 'dark' ? '深色' : '浅色'}主题`, 'info'); break;
      case 'user-menu':
        showToast('本地模式：用户名取自系统账户', 'info'); break;
      case 'launch-cli': {
        if (el.dataset.busy) break;
        el.dataset.busy = '1'; el.innerHTML = `<span class="spinner"></span> 正在启动…`;
        setTimeout(() => { el.dataset.busy = ''; render(); showToast('已在 Terminal 中启动 claude（原型演示）'); }, 850);
        break;
      }
      case 'reinstall-cli':
        showToast('已是最新版本 2.1.278', 'info'); break;
      case 'browse-dir':
        showToast('原型演示：这里会打开系统目录选择器', 'info'); break;
      case 'recent-dir':
        showToast('已切换到最近目录（演示）', 'info'); break;
      case 'open-editor':
        showToast(`已在 ${el.dataset.name} 中打开项目`, 'info'); break;
      case 'switch-provider': {
        const pr = state.providers.find((x) => x.id === el.dataset.id);
        openModal({ body: `
          ${modalHead(`切换到「${esc(pr.name)}」？`, '将备份当前 CLI 配置并写入新 Provider 配置；已运行的 CLI 需要重启才生效。')}
          <div class="modal-body"><div class="info-strip" style="margin:0">${icon('shield', 14)} 写前备份到 <span class="mono">~/.agentdeck/backups/claude/&lt;timestamp&gt;/</span>，失败自动回滚。</div></div>
          <div class="modal-foot"><button class="btn ghost" data-action="close-modal">取消</button><button class="btn primary" data-action="confirm-provider" data-id="${pr.id}">确认切换</button></div>` });
        break;
      }
      case 'confirm-provider':
        state.currentProvider = el.dataset.id; closeModal(); render();
        showToast('已切换 Provider，请重启终端中的 CLI'); break;
      case 'toggle-takeover': {
        const pr = state.providers.find((x) => x.id === el.dataset.id);
        pr.takeover = !pr.takeover; render();
        showToast(pr.takeover ? '已开启接管，写前会自动备份' : '已关闭接管，保留原配置', 'info'); break;
      }
      case 'add-provider': openProviderModal(); break;
      case 'edit-provider': openProviderModal(el.dataset.id); break;
      case 'save-provider': {
        const name = document.getElementById('pf-name').value.trim();
        const base = document.getElementById('pf-base').value.trim();
        const kind = document.getElementById('pf-kind').value;
        const model = document.getElementById('pf-model').value.trim() || '—';
        const key = document.getElementById('pf-key').value.trim();
        if (!name || !base) { showToast('请填写名称与 Base URL', 'warn'); break; }
        const id = el.dataset.id;
        if (id) {
          state.providers = state.providers.map((p) => p.id === id ? { ...p, name, base, kind, model, keySet: key ? true : p.keySet } : p);
        } else {
          state.providers = [...state.providers, { id: `custom-${Date.now()}`, name, base, kind, model, keySet: !!key, takeover: false }];
        }
        closeModal(); render(); showToast(id ? 'Provider 已更新' : 'Provider 已添加');
        break;
      }
      case 'delete-provider': {
        const id = el.dataset.id;
        if (id === state.currentProvider) { showToast('当前正在使用的 Provider 不能删除', 'warn'); break; }
        state.providers = state.providers.filter((p) => p.id !== id); render(); showToast('Provider 已删除', 'info'); break;
      }
      case 'catalog-tab':
        state.catalogTab[el.dataset.kind] = el.dataset.tab; state.query = ''; render(); break;
      case 'open-asset': openAsset(el.dataset.kind, el.dataset.id); break;
      case 'close-modal': closeModal(); break;
      case 'cache-asset': {
        const key = `${el.dataset.kind}:${el.dataset.id}`;
        state.cached.add(key);
        openAsset(el.dataset.kind, el.dataset.id);
        showToast('已复制到本地缓存', 'info');
        break;
      }
      case 'install-asset': {
        const kind = el.dataset.kind, id = el.dataset.id;
        const key = `${kind}:${id}`;
        state.cached.add(key); state.installed.add(key);
        openAsset(kind, id); render();
        showToast('安装完成，重启 Claude Code 后生效');
        break;
      }
      case 'uninstall-asset': {
        state.installed.delete(`${el.dataset.kind}:${el.dataset.id}`); render();
        showToast('已从 Claude Code 配置中移除', 'info'); break;
      }
      case 'toggle-asset':
        el.classList.toggle('on');
        el.setAttribute('aria-checked', el.classList.contains('on'));
        showToast(el.classList.contains('on') ? '已启用，重启 CLI 后生效' : '已禁用，重启 CLI 后生效', 'info'); break;
      case 'go-installed':
        closeModal(); state.catalogTab[el.dataset.kind] = 'installed'; render(); break;
      case 'rules-detect':
        el.innerHTML = `<span class="spinner" style="border-color:var(--border-strong);border-top-color:var(--text-2)"></span> 检测中…`;
        setTimeout(() => { state.rulesDetected = true; render(); showToast('检测到 3 条 Rules', 'info'); }, 600);
        break;
      case 'rules-convert':
        if (!state.rulesDetected) break;
        state.rulesConverting = true; render();
        setTimeout(() => { state.rulesConverting = false; state.rulesConverted = true; render(); showToast('Rules 转换完成，受管区块已更新'); }, 900);
        break;
      case 'toggle-rule-target':
        state.ruleTargets[el.dataset.target] = !state.ruleTargets[el.dataset.target]; render(); break;
      case 'open-session':
        state.sessionId = el.dataset.id; render(); break;
      case 'back-sessions':
        state.sessionId = null; render(); break;
      case 'toggle-proxy':
        state.proxy = !state.proxy; render();
        showToast(state.proxy ? '本地代理已启动（127.0.0.1:15721）' : '本地代理已停止', state.proxy ? 'success' : 'info');
        break;
      case 'refresh-status':
        showToast('模型状态：claude-sonnet-4-6 · 空闲', 'info'); break;
      case 'open-logs':
        openModal({ wide: true, body: `${modalHead('运行日志', '最近 200 行 · 自动脱敏')}
          <div class="modal-body"><pre class="mono" style="margin:0;line-height:1.8;color:var(--text-2);white-space:pre-wrap">[15:51:02] INFO  proxy listening on 127.0.0.1:15721
[15:51:02] INFO  cli detect claude 2.1.278 /opt/homebrew/bin/claude
[15:51:08] INFO  session s1 created provider=anthropic
[15:51:12] INFO  usage input=1240 output=380 cache_read=9600
[15:52:01] WARN  config mtime changed, reloading ~/.claude/settings.json
[15:52:01] INFO  config reloaded takeover=true
[15:52:40] INFO  editor detect vscode 1.143.1</pre></div>
          <div class="modal-foot"><button class="btn ghost" data-action="close-modal">关闭</button><button class="btn" data-action="export-diagnostics">导出诊断包</button></div>` });
        break;
      case 'refresh-dashboard':
        showToast('已刷新本地统计', 'info'); break;
      case 'help-not-connected':
        showToast('配额与 SDD 需要企业账号；本地模式不会伪造数据', 'info'); break;
      case 'settings-toggle': {
        const key = el.dataset.key;
        state.settings = { ...state.settings, [key]: !state.settings[key] };
        state.settingsDirty = true; render(); break;
      }
      case 'settings-theme':
        if (el.dataset.theme === 'system') { state.theme = 'dark'; showToast('原型暂以深色模拟跟随系统', 'info'); }
        else { state.theme = el.dataset.theme; }
        state.settingsDirty = true; render(); break;
      case 'save-settings':
        state.settingsDirty = false; render(); showToast('设置已保存'); break;
      case 'discard-settings':
        state.settingsDirty = false; render(); showToast('已放弃未保存的更改', 'info'); break;
      case 'anchor': {
        const t = document.getElementById(el.dataset.target);
        if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
        break;
      }
      case 'export-config': showToast('已导出配置（不含密钥）', 'info'); break;
      case 'import-config': showToast('原型演示：导入前会校验配置结构', 'info'); break;
      case 'export-diagnostics': showToast('诊断包已生成（脱敏，不含密钥）', 'info'); break;
      case 'check-update': showToast('当前为本地开发版，无更新服务', 'info'); break;
      case 'help-send':
        showToast('帮助对话尚未接入本地模式', 'warn'); break;
      case 'help-tile':
        showToast('帮助内容将在后续版本接入', 'info'); break;
      case 'open-agent':
        state.page = 'sessions'; state.sessionId = 's1'; render(); break;
      case 'code-send': sendCode(); break;
      case 'code-session': showToast('原型：已切换到示例会话', 'info'); break;
      case 'new-code-session': showToast('原型：新建会话未接入 PTY', 'info'); break;
      default: break;
    }
  }

  function sendCode() {
    const input = document.getElementById('codeInput');
    if (!input || !input.value.trim()) return;
    const text = input.value.trim();
    state.codeMessages = [...state.codeMessages, { role: 'user', text }];
    input.value = '';
    render();
    setTimeout(() => {
      state.codeMessages = [...state.codeMessages, { role: 'assistant', text: '收到。这是 Code 工作区的静态原型，真实版本会在这里接入本地 CLI 的 PTY 会话；当前交互只演示消息流。' }];
      render();
    }, 700);
  }

  /* ---------- events ---------- */
  document.addEventListener('click', (e) => {
    if (e.target.matches('[data-mask="1"]')) { closeModal(); return; }
    const el = e.target.closest('[data-action]');
    if (el) { e.preventDefault(); handleAction(el); }
  });

  document.addEventListener('input', (e) => {
    if (e.target.matches('[data-search]')) {
      state.query = e.target.value;
      render(); focusSearch('[data-search]');
    } else if (e.target.matches('[data-session-search]')) {
      state.sessionQuery = e.target.value;
      render(); focusSearch('[data-session-search]');
    }
  });

  document.addEventListener('change', (e) => {
    if (e.target.matches('[data-setting-input]')) {
      state.settings = { ...state.settings, [e.target.dataset.settingInput]: e.target.value };
      state.settingsDirty = true;
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
    if (e.key === 'Enter' && !e.shiftKey && e.target.id === 'codeInput') { e.preventDefault(); sendCode(); }
  });


  render();
})();
