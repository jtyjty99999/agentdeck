/* AgentDeck prototype — page renderers (no dependencies) */
window.AgentDeckPages = (ctx) => {
  'use strict';
  const { state, icon, esc, CATALOGS, KIND_LABEL, SESSIONS, RULES, EDITORS } = ctx;

  function catalogItem(kind, item) {
    const key = `${kind}:${item.id}`;
    const isInstalled = state.installed.has(key);
    return `
      <article class="card clickable catalog-card" data-action="open-asset" data-kind="${kind}" data-id="${item.id}">
        <div class="title-row">
          <h3>${esc(item.name)}</h3>
          <span class="pill">${esc(item.version)}</span>
        </div>
        <div class="author">${esc(item.author)}</div>
        <p class="desc">${esc(item.desc)}</p>
        <div class="meta-row">
          <span class="tag transport-${item.transport}">${item.transport}</span>
          ${item.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}
          ${isInstalled ? '<span class="badge ok" style="margin-left:auto">已安装</span>' : ''}
        </div>
      </article>`;
  }

  function emptyState(iconName, title, desc, action = '') {
    return `<div class="empty"><div class="empty-icon">${icon(iconName, 44)}</div><h3>${title}</h3><p>${desc}</p>${action}</div>`;
  }


  /* ---------- pages ---------- */
  function pageCli() {
    const p = state.providers;
    const cur = p.find((x) => x.id === state.currentProvider) || p[0];
    const providerCards = p.map((pr) => `
      <div class="card provider-card ${pr.id === state.currentProvider ? 'current' : ''}">
        <div class="provider-top">
          <div class="logo-tile ${pr.kind === 'Anthropic' ? 'orange' : 'green'}">${icon(pr.kind === 'Anthropic' ? 'zap' : 'shield', 18)}</div>
          <div class="grow">
            <div class="provider-meta">
              <strong style="font-size:14px">${esc(pr.name)}</strong>
              <span class="tag">${esc(pr.kind)}</span>
              ${pr.id === state.currentProvider ? '<span class="badge ok">当前</span>' : ''}
              ${pr.keySet ? '<span class="dim" style="font-size:11px">API Key 已保存（Keychain）</span>' : '<span class="status-warn" style="font-size:11px">API Key 未配置</span>'}
            </div>
            <div class="path" style="margin-top:6px">${esc(pr.base)}${pr.model !== '—' ? ` · 默认模型 ${esc(pr.model)}` : ''}</div>
          </div>
          <div class="provider-actions">
            ${pr.id !== state.currentProvider ? `<button class="btn sm" data-action="switch-provider" data-id="${pr.id}">切换</button>` : ''}
            <button class="btn sm ghost" data-action="edit-provider" data-id="${pr.id}">编辑</button>
            ${p.length > 1 ? `<button class="btn sm ghost" data-action="delete-provider" data-id="${pr.id}" aria-label="删除供应商" title="删除供应商">${icon('trash', 14)}</button>` : ''}
          </div>
        </div>
        <div class="provider-foot">
          <div style="font-size:12px;color:var(--text-3)">切换时会备份原配置并注入；已运行的 CLI 需要重启才生效。</div>
          <div class="row" style="gap:8px">
            <span style="font-size:12px;color:var(--text-2)">接管本地配置</span>
            <button class="switch ${pr.takeover ? 'on' : ''}" data-action="toggle-takeover" data-id="${pr.id}" role="switch" aria-checked="${pr.takeover}" aria-label="接管本地配置"></button>
          </div>
        </div>
      </div>`).join('');

    return `<div class="content-inner">
      <div class="chip-tabs" style="margin-bottom:22px">
        <button class="chip-tab active">${icon('terminal', 14)} Claude Code</button>
        <button class="chip-tab" disabled title="Codex 适配器将在后续版本支持">${icon('code', 14)} Codex · 待支持</button>
      </div>

      <section class="section">
        <div class="section-head">${icon('terminal', 16)}<h2>启动 CLI</h2></div>
        <div class="card">
          <div class="row-between">
            <div class="cli-identity">
              <div class="logo-tile">${icon('terminal', 19)}</div>
              <div><h3>Claude Code</h3><div class="path">/opt/homebrew/bin/claude</div></div>
            </div>
            <div class="row" style="gap:10px">
              <span class="status-ok">${icon('check', 14)} 已安装</span>
              <span class="pill">2.1.278</span>
              <button class="btn sm" data-action="reinstall-cli">${icon('refresh', 13)} 重新安装</button>
            </div>
          </div>
          <div style="margin-top:18px">
            <div class="label" style="margin-bottom:6px">选择工作目录</div>
            <div class="dir-row">
              <input class="input mono" id="workdir" value="/Users/jiangtianyi/Documents/necode/ide-hub" aria-label="工作目录" />
              <button class="btn" data-action="browse-dir">${icon('folder', 14)} 浏览</button>
              <button class="btn" data-action="recent-dir" title="最近使用的目录">${icon('clock', 14)}</button>
              <button class="btn primary" data-action="launch-cli">${icon('play', 14)} 启动终端</button>
            </div>
            <div class="recent-dirs">${icon('clock', 13)} 最近使用的目录 (2) · <button data-action="recent-dir">ide-hub</button> · <button data-action="recent-dir">zodiac</button></div>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="section-head">${icon('cpu', 16)}<h2>模型设置</h2></div>
        <p class="section-desc">为当前供应商配置模型映射，留空使用默认值；支持 <span class="mono">[1m]</span> 后缀。</p>
        <div class="card">
          <div class="card-title" style="margin-bottom:14px">Claude Code</div>
          <div class="field-row">
            <div class="field"><label>主模型（ANTHROPIC_MODEL）</label><input class="input" value="claude-sonnet-4-6" /></div>
            <div class="field"><label>Haiku 模型（ANTHROPIC_DEFAULT_HAIKU_MODEL）</label><input class="input" placeholder="留空使用默认值" /></div>
            <div class="field"><label>Sonnet 模型（ANTHROPIC_DEFAULT_SONNET_MODEL）</label><input class="input" placeholder="留空使用默认值" /></div>
            <div class="field"><label>Opus 模型（ANTHROPIC_DEFAULT_OPUS_MODEL）</label><input class="input" placeholder="留空使用默认值" /></div>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="section-head">${icon('zap', 16)}<h2>启动参数</h2>
          <span class="hint">追加命令行参数、环境变量与默认目录</span>
        </div>
        <details class="card">
          <summary style="cursor:pointer;color:var(--text-2);font-size:13px">展开配置</summary>
          <div class="field-row" style="margin-top:16px">
            <div class="field"><label>命令行参数（每行一个）</label><textarea class="input mono" placeholder="--verbose"></textarea></div>
            <div class="field"><label>环境变量（KEY=VALUE 每行一个）</label><textarea class="input mono" placeholder="HTTP_PROXY=http://127.0.0.1:7890"></textarea></div>
          </div>
          <div class="field" style="margin-top:14px"><label>默认工作目录</label><input class="input mono" placeholder="/Users/jiangtianyi/Documents/necode" /></div>
        </details>
      </section>

      <section class="section">
        <div class="row-between" style="margin-bottom:10px">
          <div class="section-head" style="margin:0">${icon('shield', 16)}<h2>供应商</h2><span class="hint">${p.length} 个供应商</span></div>
          <button class="btn sm" data-action="add-provider">${icon('plus', 13)} 添加 Provider</button>
        </div>
        <p class="section-desc">API Key 只存系统钥匙串；切换时写前强制备份，可一键恢复。</p>
        ${providerCards}
      </section>

      <section class="section">
        <div class="section-head">${icon('columns', 16)}<h2>编辑器</h2><span class="hint">已检测到 ${EDITORS.length} 个</span></div>
        <p class="section-desc">只做识别与打开项目，不接管编辑器内的 AI 配置。</p>
        <div class="card" style="padding:8px 16px">
          <div class="list-rows">
            ${EDITORS.map((ed) => `<div class="list-row">
              <div class="logo-tile" style="width:32px;height:32px;border-radius:8px">${icon('monitor', 15)}</div>
              <div><div class="row-title">${ed.name}</div><div class="row-sub mono">${ed.path}</div></div>
              <span class="pill" style="margin-left:auto">${ed.version}</span>
              <button class="btn sm" data-action="open-editor" data-name="${ed.name}">在编辑器中打开</button>
            </div>`).join('')}
          </div>
        </div>
      </section>
    </div>`;
  }

  function pageCatalog(kind) {
    const items = CATALOGS[kind] || [];
    const tab = state.catalogTab[kind] || 'recommend';
    const installedItems = items.filter((it) => state.installed.has(`${kind}:${it.id}`));
    const q = state.query.trim().toLowerCase();
    const searched = q ? items.filter((it) => [it.name, it.author, it.desc, ...it.tags].join(' ').toLowerCase().includes(q)) : items;

    let body = '';
    if (tab === 'recommend') {
      body = `<div class="catalog-head"><div><h2>推荐 ${KIND_LABEL[kind]}</h2><p>${kind === 'mcp' ? '固定推荐、适合直接安装到 Claude Code 的 MCP 服务。' : '经过整理、可直接安装到 Claude Code 的技能包。'}</p></div><span class="badge soft">${items.length}</span></div>
        <div class="catalog-grid">${items.map((it) => catalogItem(kind, it)).join('')}</div>`;
    } else if (tab === 'search') {
      body = `<div class="search-bar">${icon('search', 15)}<input class="input" data-search="1" placeholder="搜索名称、作者、标签…" value="${esc(state.query)}" /></div>
        <div class="catalog-head"><div><h2>${q ? `搜索结果 · ${searched.length}` : `全部 ${KIND_LABEL[kind]}`}</h2><p>${q ? `“${esc(state.query)}”` : '本地目录检索，不联网。'}</p></div></div>
        ${searched.length ? `<div class="catalog-grid">${searched.map((it) => catalogItem(kind, it)).join('')}</div>` : emptyState('search', '没有找到相关结果', `没有与“${esc(state.query)}”匹配的 ${KIND_LABEL[kind]}，换个关键词试试。`)}`;
    } else if (tab === 'installed') {
      body = installedItems.length ? `<div class="catalog-head"><div><h2>已安装 ${KIND_LABEL[kind]}</h2><p>状态以 Claude Code 配置文件为准，安装/卸载后重启 CLI 生效。</p></div><span class="badge soft">${installedItems.length}</span></div>
        <div class="card" style="padding:6px 16px"><div class="list-rows">
          ${installedItems.map((it) => `<div class="list-row">
            <div class="logo-tile" style="width:32px;height:32px;border-radius:8px">${icon(kind === 'mcp' ? 'plug' : 'package', 15)}</div>
            <div><div class="row-title">${esc(it.name)}</div><div class="row-sub">Claude Code · ${esc(it.version)}</div></div>
            <div class="push row" style="gap:10px">
              <button class="switch on" data-action="toggle-asset" data-kind="${kind}" data-id="${it.id}" role="switch" aria-checked="true"></button>
              <button class="btn sm ghost" data-action="uninstall-asset" data-kind="${kind}" data-id="${it.id}" title="删除">${icon('trash', 14)}</button>
            </div>
          </div>`).join('')}
        </div></div>` : emptyState(kind === 'mcp' ? 'plug' : 'package', `还没有安装任何 ${KIND_LABEL[kind]}`, '去推荐目录看看，安装后可以在这里启停或删除。',
          `<button class="btn primary sm" data-action="catalog-tab" data-kind="${kind}" data-tab="recommend">去推荐看看</button>`);
    } else {
      body = `<div class="card">
        <div class="card-title" style="margin-bottom:4px">${KIND_LABEL[kind]} 配置</div>
        <div class="card-sub" style="margin-bottom:16px">选择目标 CLI 查看配置结构。原型只读展示，真实版本会写入前备份。</div>
        <div class="field-row">
          <div class="field"><label>目标 CLI</label><select class="input"><option>Claude Code</option><option disabled>Codex（待支持）</option></select></div>
          <div class="field"><label>配置位置</label><input class="input mono" value="~/.claude.json" readonly /></div>
        </div>
        <div class="field" style="margin-top:14px"><label>当前配置片段</label>
          <textarea class="input mono" style="min-height:150px" readonly>${kind === 'mcp' ? `{\n  "mcpServers": {\n    "chrome-devtools": {\n      "command": "npx",\n      "args": ["-y", "chrome-devtools-mcp@0.2.7"]\n    }\n  }\n}` : `{\n  "skillsDir": "~/.claude/skills",\n  "installed": ["代码评审助手"]\n}`}</textarea>
        </div>
      </div>`;
    }

    return `<div class="content-inner">
      <div class="tabs" role="tablist">
        <button class="tab ${tab === 'recommend' ? 'active' : ''}" data-action="catalog-tab" data-kind="${kind}" data-tab="recommend">推荐 <span class="count">${items.length}</span></button>
        <button class="tab ${tab === 'search' ? 'active' : ''}" data-action="catalog-tab" data-kind="${kind}" data-tab="search">搜索</button>
        <button class="tab ${tab === 'installed' ? 'active' : ''}" data-action="catalog-tab" data-kind="${kind}" data-tab="installed">已安装 <span class="count">${installedItems.length}</span></button>
        <button class="tab ${tab === 'config' ? 'active' : ''}" data-action="catalog-tab" data-kind="${kind}" data-tab="config">配置</button>
      </div>
      ${body}
    </div>`;
  }

  function pagePlugins() {
    return `<div class="content-inner">
      <div class="tabs"><button class="tab active">推荐 <span class="count">0</span></button><button class="tab" disabled>搜索</button><button class="tab" disabled>已安装</button><button class="tab" disabled>配置</button></div>
      ${emptyState('grid', '插件目录敬请期待', '首期先完成 MCP 与 Skills 的目录和安装链路，插件复用同一套 Catalog 组件，后续版本填充内容。')}
    </div>`;
  }

  function pageRules() {
    const detected = state.rulesDetected;
    return `<div class="content-inner" style="max-width:980px">
      <section class="section">
        <div class="card">
          <div class="row-between">
            <div><div class="card-title">Rules 转换</div><div class="card-sub">扫描项目中的 <span class="mono">.agentdeck/rules/*.mdc</span>，转换成 Claude Code 与 Codex 可读取的项目指令文件。</div></div>
            ${icon('compare', 20)}
          </div>
          <div class="dir-row" style="margin-top:18px">
            <input class="input mono" value="/Users/jiangtianyi/Documents/necode/ide-hub" aria-label="项目目录" />
            <button class="btn" data-action="browse-dir">${icon('folder', 14)} 选择</button>
            <button class="btn" data-action="rules-detect">${icon('search', 14)} 检测 Rules</button>
            <button class="btn primary" data-action="rules-convert" ${detected && !state.rulesConverting ? '' : 'disabled'}>
              ${state.rulesConverting ? '<span class="spinner"></span> 转换中…' : `${icon('compare', 14)} 转换 Rules`}
            </button>
          </div>
          <div class="info-strip">${icon('info', 14)} 先检测规则，再选择目标文件。原始 <span class="mono">.mdc</span> 只读，受管区块外的内容逐字节保留。</div>

          ${detected ? `<div class="rules-summary"><span class="status-ok">${icon('check', 14)} 检测到 ${RULES.length} 条规则</span><span class="dim" style="font-size:12px">重复转换幂等，不会重复累积</span></div>
            <div class="rule-list">${RULES.map((r) => `<div class="rule-item">
              <div style="color:var(--text-3);margin-top:2px">${icon('file', 15)}</div>
              <div class="grow"><div class="file">${r.file}</div><div class="desc">${r.desc} · ${r.applies}</div></div>
            </div>`).join('')}</div>` : ''}
        </div>
      </section>

      <section class="section">
        <div class="card">
          <div class="card-title" style="margin-bottom:4px">目标文件</div>
          <div class="card-sub" style="margin-bottom:14px">选择要生成哪些目标指令文件。</div>
          <div class="target-grid">
            <div class="target-card"><div><div class="name">CLAUDE.md</div><div class="sub">用于 Claude Code 的项目指令</div></div>
              <button class="switch ${state.ruleTargets.claude ? 'on' : ''}" data-action="toggle-rule-target" data-target="claude" role="switch" aria-checked="${state.ruleTargets.claude}"></button></div>
            <div class="target-card"><div><div class="name">AGENTS.md</div><div class="sub">用于 Codex 的项目指令（后置）</div></div>
              <button class="switch ${state.ruleTargets.codex ? 'on' : ''}" data-action="toggle-rule-target" data-target="codex" role="switch" aria-checked="${state.ruleTargets.codex}"></button></div>
          </div>
          ${state.rulesConverted ? `<div class="info-strip" style="background:var(--success-soft);color:var(--success)">${icon('check', 14)} 已转换 3 条规则到 2 个文件 · 受管区块标记 <span class="mono">agentdeck</span></div>` : ''}
        </div>
      </section>
    </div>`;
  }

  function pageSessions() {
    if (state.sessionId) {
      const s = SESSIONS.find((x) => x.id === state.sessionId);
      if (!s) { state.sessionId = null; return pageSessions(); }
      return `<div class="content-inner" style="max-width:900px">
        <button class="btn ghost sm" data-action="back-sessions" style="margin-bottom:14px">${icon('chevronRight', 13)} 返回会话列表</button>
        <div class="session-detail-head">
          <div class="grow"><h2>${esc(s.title)}</h2>
            <div class="row" style="gap:14px;flex-wrap:wrap;font-size:12px;color:var(--text-2)">
              <span class="row" style="gap:5px">${icon('terminal', 13)} Claude Code</span>
              <span class="row" style="gap:5px">${icon('folder', 13)} ${esc(s.cwd)}</span>
              <span class="row" style="gap:5px">${icon('clock', 13)} ${esc(s.time)}</span>
              <span class="row" style="gap:5px">${icon('zap', 13)} ${esc(s.provider)}</span>
            </div>
          </div>
          <button class="btn sm share-disabled" disabled title="本地模式未接入分享服务">${icon('copy', 13)} 分享（未接入）</button>
        </div>
        <div class="token-strip">
          <div class="token-cell"><div class="k">总 Token</div><div class="v">${s.tokens.toLocaleString()}</div></div>
          <div class="token-cell"><div class="k">输入 / 输出</div><div class="v">72.4K / 18.2K</div></div>
          <div class="token-cell"><div class="k">缓存读 / 写</div><div class="v">31.6K / 6.2K</div></div>
          <div class="token-cell"><div class="k">估算成本</div><div class="v">¥9.86</div></div>
        </div>
        <div class="chat">
          ${s.messages.map((m) => `<div class="msg ${m.role}">
            <div class="who">${m.role === 'user' ? '你' : 'C'}</div>
            <div class="bubble">${esc(m.text)}${m.tool ? `<div class="tool-line">${icon('terminal', 11)} ${esc(m.tool)}</div>` : ''}</div>
          </div>`).join('')}
        </div>
      </div>`;
    }
    const q = state.sessionQuery.trim().toLowerCase();
    const list = SESSIONS.filter((s) => !q || (s.title + s.cwd).toLowerCase().includes(q));
    return `<div class="content-inner" style="max-width:980px">
      <div class="row-between" style="gap:16px;margin-bottom:18px;flex-wrap:wrap">
        <div class="chip-tabs"><button class="chip-tab active">${icon('terminal', 14)} Claude Code</button><button class="chip-tab" disabled>${icon('code', 14)} Codex · 待支持</button></div>
        <div class="search-bar" style="margin:0;flex:1;min-width:260px;max-width:380px">${icon('search', 15)}<input class="input" data-session-search="1" placeholder="搜索会话（标题 / 项目目录）" value="${esc(state.sessionQuery)}" /></div>
      </div>
      ${!state.proxy ? `<div class="banner">${icon('alert', 16)}<span class="grow">本地代理未开启，无法录制新会话。</span><button class="btn sm" data-action="toggle-proxy">去开启</button></div>` : ''}
      ${list.length ? `<div class="session-list">${list.map((s) => `<article class="card clickable session-card" data-action="open-session" data-id="${s.id}">
        <div class="grow"><h3>${esc(s.title)}</h3><div class="meta">
          <span>${icon('terminal', 13)} Claude Code</span><span>${icon('folder', 13)} ${esc(s.cwd)}</span><span>${icon('zap', 13)} ${s.tokens.toLocaleString()} tokens</span>
        </div></div>
        <div class="session-time">${icon('clock', 13)} ${esc(s.time)}</div>
      </article>`).join('')}</div>` : emptyState('history', '没有匹配的会话', '换个关键词，或开启代理后产生新会话。')}
    </div>`;
  }

  function pageDashboard() {
    const bars = [18, 26, 14, 30, 24, 38, 45, 32, 50, 42, 61, 55, 48, 58, 64, 52, 70, 66, 58, 74, 62, 56, 68, 60];
    return `<div class="content-inner" style="max-width:1000px">
      <div class="dash-head">
        <div><div class="dash-title"><h2>本地使用统计</h2><button class="icon-btn" data-action="refresh-dashboard" title="刷新">${icon('refresh', 15)}</button></div>
          <div class="dash-sub">jiangtianyi · 本地模式 <span class="local-tag" style="margin-left:8px">${icon('shield', 11)} 仅本机</span></div></div>
        <select class="input" style="width:auto"><option>2026 年 12 月（本月）</option><option>2026 年 11 月</option></select>
      </div>

      <section class="section">
        <div class="section-head">${icon('zap', 16)}<h2>消耗统计</h2></div>
        <div class="card">
          <div class="stat-main">
            <div><div class="muted" style="font-size:12px;margin-bottom:6px">本月累计</div>
              <div class="big-number">4,382,190<span class="unit">tokens</span></div></div>
            <div style="text-align:right"><div class="cost">估算成本 <strong style="color:var(--text-1);font-size:18px">¥328.41</strong></div><div class="dim" style="font-size:11px;margin-top:4px">按模型价目表快照计算</div></div>
          </div>
          <div class="stacked-bar"><span style="width:27%;background:var(--primary)"></span><span style="width:60%;background:rgba(47,107,255,.55)"></span><span style="width:9%;background:var(--success)"></span><span style="width:4%;background:var(--warning)"></span></div>
          <div class="legend">
            <span><i style="background:var(--primary)"></i>输入 1.20M</span>
            <span><i style="background:rgba(47,107,255,.55)"></i>缓存读 2.50M</span>
            <span><i style="background:var(--success)"></i>输出 0.40M</span>
            <span><i style="background:var(--warning)"></i>缓存写 0.28M</span>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="section-head">${icon('activity', 16)}<h2>近 24 小时消耗</h2><span class="hint">按小时，数据来自本地代理</span></div>
        <div class="card">
          <div class="chart">
            ${bars.map((h, i) => `<div class="bar-wrap" title="${i}:00 · ${(h * 3120).toLocaleString()} tokens"><div class="bar ${h > 60 ? 'hot' : ''}" style="height:${h}%"></div><span class="bar-label">${i % 3 === 0 ? i : ''}</span></div>`).join('')}
          </div>
          <div class="row-between" style="margin-top:10px;font-size:11px;color:var(--text-3)"><span>00:00</span><span>12:00</span><span>23:00</span></div>
        </div>
      </section>

      <section class="section">
        <div class="section-head">${icon('shield', 16)}<h2>配额与 SDD 健康度</h2><span class="badge warn">未接入</span></div>
        <div class="card not-connected">
          <div><div class="nc-title">${icon('info', 15)} 需要企业账号后才能使用</div>
            <div class="card-sub" style="margin-top:6px">本地模式仅统计本机代理录制的用量；配额、积分与 SDD 数据不会伪造，也不会发起远端请求。</div></div>
          <button class="btn sm" data-action="help-not-connected">了解差异</button>
        </div>
      </section>
    </div>`;
  }

  function settingRow(title, desc, control) {
    return `<div class="setting-row"><div><div class="title">${title}</div>${desc ? `<div class="desc">${desc}</div>` : ''}</div><div class="control">${control}</div></div>`;
  }
  function sw(key) {
    return `<button class="switch ${state.settings[key] ? 'on' : ''}" data-action="settings-toggle" data-key="${key}" role="switch" aria-checked="${!!state.settings[key]}"></button>`;
  }

  function pageSettings() {
    const s = state.settings;
    return `<div class="content-inner" style="max-width:1000px">
      <div class="settings-layout">
        <div class="settings-nav">
          ${['通用', '通知', '终端', '本地代理', '数据', '反馈日志'].map((x, i) => `<button data-action="anchor" data-target="set-${i}">${x}</button>`).join('')}
        </div>
        <div>
          <div class="card settings-card" id="set-0">
            <div class="card-title" style="margin-bottom:8px">通用设置</div>
            ${settingRow('显示系统托盘图标', '在菜单栏保留 AgentDeck 入口', sw('tray'))}
            ${settingRow('关闭时最小化到托盘', '', sw('closeToTray'))}
            ${settingRow('启动时最小化', '启动后不显示主窗口', sw('startMinimized'))}
            ${settingRow('开机自启动', '登录系统后自动启动', sw('autoLaunch'))}
            ${settingRow('桌面悬浮窗', '常驻桌面，快速切换代理与 Provider', sw('floating'))}
            ${settingRow('主题', '原型中切换即时生效', `<div class="chip-tabs">
              <button class="chip-tab ${state.theme === 'light' ? 'active' : ''}" data-action="settings-theme" data-theme="light">浅色</button>
              <button class="chip-tab ${state.theme === 'dark' ? 'active' : ''}" data-action="settings-theme" data-theme="dark">深色</button>
              <button class="chip-tab" data-action="settings-theme" data-theme="system">跟随系统</button>
            </div>`)}
          </div>
          <div class="card settings-card" id="set-1">
            <div class="card-title" style="margin-bottom:8px">通知设置</div>
            ${settingRow('聊天完成通知', '当工作区中的聊天会话完成回复时发送系统通知', sw('notify'))}
          </div>
          <div class="card settings-card" id="set-2">
            <div class="card-title" style="margin-bottom:8px">终端设置</div>
            ${settingRow('启动 CLI 使用的终端', '终端不存在时会回退系统默认终端', `<select class="input" style="width:180px"><option>Terminal.app</option><option>iTerm2</option><option>Warp</option></select>`)}
          </div>
          <div class="card settings-card" id="set-3">
            <div class="card-title" style="margin-bottom:8px">本地代理</div>
            ${settingRow('启用本地代理', '监听 127.0.0.1，仅记录经过代理的请求', sw('proxy'))}
            ${settingRow('端口', '默认 15721，端口占用时修改后重启代理', `<input class="input mono" style="width:120px" value="${esc(s.port)}" data-setting-input="port" />`)}
          </div>
          <div class="card settings-card" id="set-4">
            <div class="card-title" style="margin-bottom:8px">数据</div>
            ${settingRow('导出 / 导入配置', '导出不包含密钥；导入前会校验结构', `<div class="row" style="gap:6px"><button class="btn sm" data-action="export-config">导出</button><button class="btn sm" data-action="import-config">导入</button></div>`)}
          </div>
          <div class="card settings-card" id="set-5">
            <div class="card-title" style="margin-bottom:8px">反馈日志</div>
            ${settingRow('诊断包', '系统信息 + 近 3 天日志，自动脱敏，不含密钥', `<button class="btn sm" data-action="export-diagnostics">导出诊断包</button>`)}
          </div>
          ${state.settingsDirty ? `<div class="savebar"><span class="dirty"><i></i>有未保存的更改</span><div class="row"><button class="btn ghost sm" data-action="discard-settings">放弃</button><button class="btn primary sm" data-action="save-settings">保存设置</button></div></div>` : ''}
        </div>
      </div>
    </div>`;
  }

  function pageAbout() {
    return `<div class="content-inner"><div class="about-wrap">
      <div class="about-hero">
        <div class="brand-mark"><span></span></div>
        <h2>AgentDeck</h2><p>AI 智能体控制台 · 本地模式</p>
        <div class="version-line"><span class="pill">v0.1.0</span><span class="badge soft">本地开发版</span></div>
      </div>
      <div class="card">
        <div class="card-title" style="margin-bottom:8px">系统信息</div>
        <div class="info-table">
          <div class="info-row"><span class="k">版本</span><span class="row" style="gap:8px"><span class="mono">0.1.0</span><button class="btn sm ghost" data-action="check-update">检测更新</button></span></div>
          <div class="info-row"><span class="k">平台</span><span class="mono">macOS · darwin 27.0.0 (arm64)</span></div>
          <div class="info-row"><span class="k">配置目录</span><span class="mono">/Users/jiangtianyi/.agentdeck</span></div>
          <div class="info-row"><span class="k">CLI 适配</span><span>Claude Code 2.1.278 · Codex 待支持</span></div>
        </div>
      </div>
      <div class="card">
        <div class="card-title" style="margin-bottom:8px">反馈与诊断</div>
        <div class="row-between"><div class="card-sub">诊断包 = 系统信息 + 近 3 天日志（自动脱敏，不含密钥）</div>
          <div class="row" style="gap:6px"><button class="btn sm" data-action="open-logs">打开日志目录</button><button class="btn sm" data-action="export-diagnostics">导出诊断包</button></div></div>
      </div>
    </div></div>`;
  }

  function pageHelp() {
    return `<div class="content-inner" style="max-width:1000px">
      <div class="help-columns">
        <div>
          <div class="card" style="margin-bottom:14px">
            <div class="card-title">帮助中心</div>
            <div class="card-sub" style="margin:4px 0 16px">后续版本会结合本地状态、配置与日志给出排查建议；首期只保留入口与结构。</div>
            <div class="help-grid">
              <div class="card card-sub help-tile" data-action="help-tile" style="background:var(--bg-input)"><h3>快速上手</h3><p>从 Provider、代理、MCP 三个入口开始排查环境问题。</p></div>
              <div class="card card-sub help-tile" data-action="help-tile" style="background:var(--bg-input)"><h3>常见问题</h3><p>Provider 连接失败、MCP 不生效、会话没有记录等。</p></div>
              <div class="card card-sub help-tile" data-action="help-tile" style="background:var(--bg-input)"><h3>一键诊断</h3><p>读取本地状态与近 3 天日志，输出脱敏诊断信息。</p></div>
              <div class="card card-sub help-tile" data-action="help-tile" style="background:var(--bg-input)"><h3>联系支持</h3><p>首期为本地工具，反馈通过导出诊断包完成。</p></div>
            </div>
            <div class="help-ask"><input class="input" id="helpInput" placeholder="描述你遇到的问题…" /><button class="btn primary" data-action="help-send">${icon('arrowUp', 14)} 发送</button></div>
            <div class="field-note" style="margin-top:8px">帮助对话未接入，发送只会得到提示。</div>
          </div>
        </div>
        <div class="help-side">
          <div class="card"><h3>推荐阅读</h3>
            <div class="link-row"><span>AgentDeck 使用说明</span>${icon('chevronRight', 13)}</div>
            <div class="link-row"><span>CLI 安装与更新</span>${icon('chevronRight', 13)}</div>
            <div class="link-row"><span>Provider 与代理</span>${icon('chevronRight', 13)}</div>
            <div class="link-row"><span>MCP 安装与排障</span>${icon('chevronRight', 13)}</div>
          </div>
          <div class="card" style="margin-top:12px"><h3>最近帮助</h3>
            <div class="link-row"><span>打招呼</span><span class="dim">已对话</span></div>
          </div>
        </div>
      </div>
    </div>`;
  }

  function pageAgents() {
    return `<div class="content-inner" style="max-width:900px">
      <p class="page-lead">安装 CLI 后自动发现本地 Agent；远程 Agent 与编排能力首期不接入。</p>
      <div class="card" style="padding:6px 16px">
        <div class="list-rows">
          <div class="list-row"><div class="logo-tile" style="width:34px;height:34px;border-radius:9px">${icon('bot', 16)}</div>
            <div><div class="row-title">Claude Code</div><div class="row-sub">本地 Agent · ide-hub</div></div>
            <div class="push row" style="gap:10px"><span class="status-ok"><i class="dot on"></i> 空闲</span><span class="dim" style="font-size:11px">2 分钟前活跃</span><button class="btn sm" data-action="open-agent">打开会话</button></div>
          </div>
        </div>
      </div>
      <div class="section" style="margin-top:24px">
        <div class="section-head">${icon('columns', 16)}<h2>远程 Agent</h2><span class="badge warn">未接入</span></div>
        <div class="card card-sub">远程 Agent、Agent Farm 与 Agent Team 不在首期范围。</div>
      </div>
    </div>`;
  }

  function codeChatHtml() {
    return state.codeMessages.map((m) => `<div class="msg ${m.role}">
      <div class="who">${m.role === 'user' ? '你' : '✦'}</div>
      <div class="bubble">${esc(m.text)}</div>
    </div>`).join('');
  }

  function pageCode() {
    return `<div class="code-layout">
      <div class="code-col left">
        <div class="code-col-head"><span>会话</span><button class="icon-btn" data-action="new-code-session" aria-label="新建会话">${icon('plus', 15)}</button></div>
        <div class="code-session-list">
          <div class="code-session active"><div class="t">闲聊</div><div class="s"><span>Claude Code</span><span>5m</span></div></div>
          <div class="code-session" data-action="code-session"><div class="t">问候开场</div><div class="s"><span>Claude Code</span><span>17m</span></div></div>
          <div class="code-session" data-action="code-session"><div class="t">Provider 适配层</div><div class="s"><span>Claude Code</span><span>2h</span></div></div>
          <div class="code-session" data-action="code-session"><div class="t">MCP 安装链路</div><div class="s"><span>Claude Code</span><span>昨天</span></div></div>
        </div>
      </div>
      <div class="code-col mid">
        <div class="code-col-head"><span class="row" style="gap:6px">${icon('sparkles', 14)} 闲聊</span><button class="icon-btn" data-action="new-code-session" aria-label="关闭">${icon('x', 14)}</button></div>
        <div class="code-chat" id="codeChat">${codeChatHtml()}</div>
        <div class="composer-wrap"><div class="composer">
          <textarea id="codeInput" placeholder="输入消息…（Enter 发送，Shift+Enter 换行）"></textarea>
          <div class="composer-foot">
            <select><option>claude-sonnet-4-6 [1m]</option><option>claude-opus-4-6</option></select>
            <select><option>Standard</option><option>Fast</option></select>
            <button class="send-btn" data-action="code-send" aria-label="发送">${icon('arrowUp', 15)}</button>
          </div>
        </div></div>
      </div>
      <div class="code-col right">
        <div class="code-col-head"><span>Agent</span><span class="badge soft">3 空闲 · 1 忙碌</span></div>
        <div class="agent-group"><h4>LOCAL AGENTS</h4>
          <div class="agent-row"><div class="agent-avatar">策</div><span>策划助手</span><span class="push status-ok"><i class="dot on"></i> 空闲</span></div>
          <div class="agent-row"><div class="agent-avatar">前</div><span>前端开发</span><span class="push status-warn"><i class="dot" style="background:var(--warning)"></i> 忙碌</span></div>
          <div class="agent-row"><div class="agent-avatar">后</div><span>后端开发</span><span class="push status-ok"><i class="dot on"></i> 空闲</span></div>
        </div>
        <div class="agent-group"><h4>REMOTE AGENTS</h4>
          <div class="agent-row"><span class="dim" style="font-size:12px">远程 Agent 未接入</span></div>
        </div>
      </div>
    </div>`;
  }


  return {
    cli: pageCli,
    mcp: () => pageCatalog('mcp'),
    skills: () => pageCatalog('skill'),
    plugins: pagePlugins,
    rules: pageRules,
    sessions: pageSessions,
    dashboard: pageDashboard,
    settings: pageSettings,
    about: pageAbout,
    help: pageHelp,
    agents: pageAgents,
    code: pageCode,
  };
};
