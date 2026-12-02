# 04 视觉设计规范

> 依据官方文档截图提取：默认深色主题，蓝色主色，卡片化布局，细线图标，胶囊 Tab，绿色开关。新版浅色/帮助中心使用紫色强调色，复刻以深色 + 蓝色为主，浅色主题做等价适配。

## 1. 设计原则

1. **工具感优先**：信息密度高、层级清晰，不做营销式大留白
2. **状态可见**：安装、启用、运行、缓存状态一眼可辨（颜色 + 文案双编码）
3. **一屏可操作**：核心流程（装 CLI、开终端、装 MCP）不跨页
4. **克制的动效**：120–200ms，只用于反馈，不炫技
5. **深浅一致**：所有页面双主题可用，语义 token 不写死颜色

## 2. 设计 Tokens

### 2.1 色彩（深色，默认）

```css
:root[data-theme="dark"] {
  /* 背景 */
  --bg-window:      #0E0F11;  /* 窗口最外层 / 标题栏底 */
  --bg-app:         #101114;  /* 内容区背景 */
  --bg-sidebar:     #131418;
  --bg-elevated:    #17181C;  /* 卡片 */
  --bg-hover:       #1E1F24;
  --bg-active:      #1A2233;  /* 导航选中（深蓝底） */
  --bg-input:       #0E0F12;
  --bg-modal:       #16171B;

  /* 描边 */
  --border:         #2A2B31;
  --border-strong:  #3A3B42;
  --border-focus:   #4C8DFF;

  /* 文字 */
  --text-1:         #ECEDEF;  /* 主文本 */
  --text-2:         #A6A8AF;  /* 次要文本 */
  --text-3:         #6E7078;  /* 占位/弱文本 */
  --text-inverse:   #0B0C0E;

  /* 品牌与语义 */
  --primary:        #2F6BFF;
  --primary-hover:  #4C8DFF;
  --primary-soft:   rgba(47, 107, 255, 0.14);
  --primary-text:   #7FB0FF;  /* 选中导航文字 */
  --success:        #16C784;
  --success-soft:   rgba(22, 199, 132, 0.14);
  --warning:        #F5A623;
  --warning-soft:   rgba(245, 166, 35, 0.14);
  --danger:         #FF5A5F;
  --danger-soft:    rgba(255, 90, 95, 0.14);
  --info:           #4C8DFF;

  /* 组件 */
  --toggle-on:      #16C784;
  --toggle-off:     #3A3B42;
  --tag-bg:         #1C1D22;
  --tag-border:     #34353C;
  --status-dot-on:  #16C784;
  --status-dot-off: #5B5C63;
  --shadow-modal:   0 24px 64px rgba(0,0,0,0.55);
  --shadow-card:    0 1px 0 rgba(255,255,255,0.03);
}
```

### 2.2 色彩（浅色）

```css
:root[data-theme="light"] {
  --bg-window:      #ECEDF0;
  --bg-app:         #F6F7F9;
  --bg-sidebar:     #F0F1F4;
  --bg-elevated:    #FFFFFF;
  --bg-hover:       #F1F2F5;
  --bg-active:      #EDE9FE;   /* 浅紫选中 */
  --bg-input:       #FFFFFF;
  --bg-modal:       #FFFFFF;

  --border:         #E6E7EC;
  --border-strong:  #D3D5DC;

  --text-1:         #1A1B1F;
  --text-2:         #5B5D66;
  --text-3:         #8E9099;

  --primary:        #6D4AFF;   /* 新版浅色主题偏紫 */
  --primary-hover:  #7F60FF;
  --primary-soft:   rgba(109, 74, 255, 0.10);
  --primary-text:   #6D4AFF;
  --success:        #0FA968;
  --danger:         #E5484D;
  --toggle-on:      #16C784;
  --toggle-off:     #D5D7DE;
  --shadow-modal:   0 24px 64px rgba(20,20,40,0.18);
}
```

> 复刻取值建议：**深色主色用蓝色 `#2F6BFF`**；浅色主题可直接采用紫色 `#6D4AFF`（与官方新版帮助中心一致），也可以统一为蓝色，只要两套主题 token 语义一致。

### 2.3 字体

```css
--font-sans: -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC",
             "Microsoft YaHei", "Segoe UI", sans-serif;
--font-mono: "SF Mono", "JetBrains Mono", Menlo, Consolas, monospace;

--fs-caption: 12px;  /* 分组标签、辅助说明 */
--fs-body:    13px;  /* 次要正文 */
--fs-body-lg: 14px;  /* 主正文、表单 */
--fs-title:   16px;  /* 卡片标题、页面标题 */
--fs-h2:      20px;  /* 区块大标题 */
--fs-h1:      28px;  /* 看板数字、品牌区 */

--lh-tight: 1.3;
--lh-body:  1.6;
```

字重：400 正文 / 500 强调 / 600 标题与按钮 / 700 数字看板。

### 2.4 间距 / 圆角 / 层级

```css
--space-1: 4px;  --space-2: 8px;  --space-3: 12px;
--space-4: 16px; --space-5: 20px; --space-6: 24px;
--space-8: 32px; --space-10: 40px;

--radius-sm: 6px;   /* tags、小按钮 */
--radius-md: 8px;   /* 按钮、输入框、导航项 */
--radius-lg: 12px;  /* 卡片 */
--radius-xl: 16px;  /* 弹窗 */
--radius-pill: 999px;

--z-dropdown: 100; --z-statusbar: 50; --z-modal: 1000; --z-toast: 1100;
```

阴影：卡片默认无阴影，靠 1px 描边分层；弹窗用大阴影 + 遮罩 `rgba(0,0,0,0.55)` + `backdrop-filter: blur(6px)`。

## 3. 布局规范

| 项 | 值 |
|----|----|
| 默认窗口 | 1280 × 820 |
| 最小窗口 | 1080 × 720 |
| 标题栏 | 38px（macOS 原生红绿灯，Windows 自绘） |
| TopBar | 56px |
| Sidebar | 220px，折叠 56px |
| 页面头 | 48px |
| StatusBar | 44px |
| 内容内边距 | 24px 32px |
| 内容最大宽 | 1200px（看板/设置居中） |
| 卡片间距 | 20px（纵向）/ 16px（网格） |
| 详情弹窗 | `min(1120px, 92vw) × 88vh` |

## 4. 组件规范

### 4.1 TopBar

- 左：折叠按钮（32×32，ghost，hover 背景）
- 中：分段胶囊 `Hub | Code | Remote`，容器 `--bg-elevated` + 1px 描边，激活项 `--primary-soft` + `--primary-text`，高 32px
- 右：图标按钮（主题 ☀/🌙，用户助手 💬），用户区「👤 用户名」，hover 出现「退出应用」

### 4.2 Sidebar

- 顶部品牌区：Logo 32px + 名称 14px/600 + 副标题 11px/`--text-3`
- 分组：12px `--text-3`，上间距 20px
- 导航项：高 36px，圆角 8px，图标 16px，文字 13px；hover `--bg-hover`，选中 `--bg-active` + `--primary-text` + 左侧 2px 主色条（可选）
- 折叠态：只留图标，tooltip 显示名称

### 4.3 卡片

- 背景 `--bg-elevated`，1px `--border`，圆角 12px，内边距 20px
- 区块标题：16px/600 + 可选描述 12px `--text-2`
- 卡片 hover（可点击时）：边框 `--border-strong`，`translateY(-1px)`，120ms

### 4.4 目录卡（CatalogCard）

- 高度自适应，最小 240px；2 列网格，`repeat(auto-fill, minmax(380px, 1fr))`
- 结构：标题行（名称 16/600 + 版本 pill）→ 作者 12/`--text-3` → 描述 13/`--text-2` 2 行截断 → 底部标签行
- transport 标签：`local` 灰绿、`remote` 蓝紫；tag chips：透明底 + 描边胶囊 12px

### 4.5 按钮

| 类型 | 样式 | 用途 |
|------|------|------|
| Primary | 背景 `--primary`，白字，高 36，圆角 8 | 主操作（启动终端、转换、保存） |
| Secondary | `--bg-elevated` + 描边，文字 `--text-1` | 次操作（浏览、重新安装） |
| Ghost | 透明，hover `--bg-hover` | 图标按钮、取消 |
| Danger | `--danger-soft` 底 + `--danger` 字 | 删除配置、删除资产 |

禁用：opacity 0.45，cursor not-allowed；loading：左侧 14px spinner，文字变「安装中…」。

### 4.6 输入框 / 下拉 / 开关

- 输入：高 36，背景 `--bg-input`，1px `--border`，圆角 8，focus 边框 `--border-focus` + 2px 环形 `--primary-soft`
- 下拉：同输入框，右侧 chevron；菜单 `--bg-elevated` + 阴影 + 圆角 10
- 开关：36×20，开 `--toggle-on`，关 `--toggle-off`，滑块 16px，过渡 160ms

### 4.7 Tabs（胶囊）

- 容器：整行 `--bg-elevated`，内边距 4，圆角 10
- 项：高 40，圆角 8，选中背景 `--primary`（强）或 `--primary-soft`（弱）+ 文字主色；带数量徽标（`推荐 9`）
- 推荐用强选中（截图即蓝色填充）

### 4.8 标签 / 状态

- 版本 pill：描边胶囊，12px mono
- 状态点：6px 圆点，绿=运行/在线，灰=停止，黄=忙碌，红=异常
- 状态文案与颜色成对出现，不单靠颜色

### 4.9 弹窗

- 遮罩 `rgba(0,0,0,0.55)` + blur
- 容器 `--bg-modal`，圆角 16，最大 88vh，内容区滚动
- 顶部：标题 20/600 + 关闭 ✕（右上，32×32 ghost）；`Esc` 关闭提示
- 详情弹窗：左右两栏，右栏 320px 固定

### 4.10 反馈组件

- Toast：顶部居中或右下，`--bg-elevated` + 描边 + 阴影，图标 + 文案，2.5s
- 行内错误：12px `--danger`，输入框下 4px
- Banner：卡片内浅色语义底（如代理未开启），左侧图标 + 文案 + 右侧操作

### 4.11 数据展示

- 进度条：高 6，圆角 3，轨道 `--bg-hover`，填充主色
- 大数字：28–36px/700，单位 13px `--text-2`
- 表格：表头 12px `--text-3`，行高 44，斑马纹不用，hover `--bg-hover`
- 空态：居中图标（48px，`--text-3`）+ 标题 + 一行说明 + 操作按钮

## 5. 图标

- 风格：线性，1.5px stroke，圆角端点（Lucide / TDesign 线性图标）
- 尺寸：导航 16，按钮 14，空态 48
- 品牌 Logo：彩色渐变「◉」，仅用于品牌区/登录页

## 6. 动效

| 场景 | 参数 |
|------|------|
| hover | 120ms ease-out（背景/边框/位移 1px） |
| 弹窗 | 160ms，opacity 0→1 + scale 0.97→1 |
| 页面切换 | 120ms fade |
| Toast | 180ms 滑入，2.5s 后 180ms 滑出 |
| 进度条 | 数值变化 240ms ease-out |
| 骨架屏 | 1.2s 循环 shimmer，低对比 |

减少动效：尊重系统 `prefers-reduced-motion`。

## 7. 可访问性

- 正文对比度 ≥ 4.5:1；`--text-3` 仅用于辅助信息
- 全部交互可键盘到达，focus 环 2px 主色
- 弹窗焦点陷阱 + `Esc` 关闭 + 关闭后焦点归还触发元素
- 图标按钮必须有 `aria-label`
- 状态不只靠颜色：安装/运行状态都配文字
