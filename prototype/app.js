import { prepare, layout, setLocale } from "./vendor/pretext.js";

setLocale("zh-CN");

const icons = {
  grid: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>',
  file: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
  edit: '<path d="M4 20h4l11-11-4-4L4 16zM13.5 6.5l4 4"/>',
  send: '<path d="m3 11 18-8-8 18-2-8zM11 13l4-4"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
  account: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.8 1.8 0 0 0 .36 2l.05.05-2.83 2.83-.05-.05a1.8 1.8 0 0 0-2-.36 1.8 1.8 0 0 0-1.1 1.65V21h-4v-.08A1.8 1.8 0 0 0 8.7 19.3a1.8 1.8 0 0 0-2 .36l-.05.05-2.83-2.83.05-.05a1.8 1.8 0 0 0 .36-2A1.8 1.8 0 0 0 2.6 13.7H2v-4h.08A1.8 1.8 0 0 0 3.7 8.6a1.8 1.8 0 0 0-.36-2l-.05-.05 2.83-2.83.05.05a1.8 1.8 0 0 0 2 .36A1.8 1.8 0 0 0 9.3 2.5V2h4v.08a1.8 1.8 0 0 0 1.1 1.65 1.8 1.8 0 0 0 2-.36l.05-.05 2.83 2.83-.05.05a1.8 1.8 0 0 0-.36 2 1.8 1.8 0 0 0 1.65 1.1H21v4h-.08A1.8 1.8 0 0 0 19.4 15z"/>',
  monitor: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  back: '<path d="m15 18-6-6 6-6"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  alert: '<path d="M12 3 2.5 20h19z"/><path d="M12 9v4M12 17h.01"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l2-2a5 5 0 0 0-7-7l-1 1M14 11a5 5 0 0 0-7.5-.5l-2 2a5 5 0 0 0 7 7l1-1"/>',
  shield: '<path d="M12 3 4 6v5c0 5 3.5 8.5 8 10 4.5-1.5 8-5 8-10V6z"/><path d="m9 12 2 2 4-4"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',
  dots: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  refresh: '<path d="M20 7v5h-5M4 17v-5h5"/><path d="M7.5 7A7 7 0 0 1 19 10M5 14a7 7 0 0 0 11.5 3"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M7 7l1 14h8l1-14M10 11v6M14 11v6"/>'
};

const icon = (name, cls = "") =>
  `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || icons.grid}</svg>`;

const navItems = [
  ["dashboard", "grid", "工作台"],
  ["articles", "file", "文章中心"],
  ["editor", "edit", "图文编辑"],
  ["distribution", "send", "分发中心", "4"],
  ["tasks", "layers", "任务进度", "2"],
  ["accounts", "account", "平台账号"],
  ["discovery", "chart", "发现性看板"],
  ["assistant", "monitor", "本地发布助手"],
  ["settings", "settings", "系统设置"]
];

const screenMeta = {
  dashboard: ["工作台", "今日运营"],
  articles: ["文章中心", "内容管理"],
  editor: ["图文编辑", "内容管理"],
  accounts: ["平台账号", "连接管理"],
  distribution: ["创建分发任务", "分发中心"],
  preflight: ["平台预检", "分发中心"],
  tasks: ["任务进度", "分发中心"],
  discovery: ["发现性看板", "数据观察"],
  assistant: ["本地发布助手", "执行端"],
  settings: ["系统设置", "企业配置"]
};

const platform = (kind, short, name, account) => `
  <div class="account-platform">
    <div class="platform-logo ${kind}">${short}</div>
    <div><strong>${name}</strong><span>${account}</span></div>
  </div>`;

function sidebar(screen) {
  return `
    <aside class="sidebar" aria-label="主导航">
      <div class="brand">
        <div class="brand-mark">${icon("layers")}</div>
        <div class="brand-copy"><strong>筑文矩阵</strong><span>家装内容分发中心</span></div>
      </div>
      <nav class="nav">
        <div class="nav-label">内容运营</div>
        ${navItems.slice(0, 7).map(([id, ico, label, badge]) => `
          <button class="nav-item ${screen === id || (screen === "preflight" && id === "distribution") ? "active" : ""}" data-screen="${id}">
            ${icon(ico)}<span>${label}</span>${badge ? `<b class="nav-badge">${badge}</b>` : ""}
          </button>`).join("")}
        <div class="nav-label">系统</div>
        ${navItems.slice(7).map(([id, ico, label]) => `
          <button class="nav-item ${screen === id ? "active" : ""}" data-screen="${id}">
            ${icon(ico)}<span>${label}</span>
          </button>`).join("")}
      </nav>
      <div class="sidebar-foot">
        <div class="agent-mini">
          <div class="agent-line"><i class="online-dot"></i><span>本地发布助手在线</span></div>
          <div class="agent-meta">Windows-运营01 · v0.8.2</div>
        </div>
      </div>
    </aside>`;
}

function topbar(screen) {
  const [title, group] = screenMeta[screen] || screenMeta.dashboard;
  return `
    <header class="topbar">
      <div class="breadcrumb"><span>${group}</span><span>/</span><strong>${title}</strong></div>
      <div class="top-actions">
        <label class="search-box">${icon("search")}<input aria-label="全局搜索" placeholder="搜索文章、任务或账号" /></label>
        <button class="icon-btn" aria-label="通知" data-toast="暂无新的系统通知">${icon("bell")}</button>
        <div class="avatar" aria-label="当前用户">韩</div>
      </div>
    </header>`;
}

function shell(screen, content) {
  return `<div class="app-shell">${sidebar(screen)}<main class="app-main">${topbar(screen)}${content}</main></div>`;
}

function metric(label, value, delta, ico) {
  return `<article class="card metric"><div class="metric-label"><span>${label}</span><i class="metric-icon">${icon(ico)}</i></div><div class="metric-value">${value}</div><div class="metric-delta">${delta}</div></article>`;
}

function platformStack(list = ["头", "百", "搜", "知", "微"]) {
  const kinds = ["toutiao", "baidu", "sohu", "zhihu", "wechat", "zxb"];
  return `<div class="platform-stack">${list.map((v, i) => `<span class="platform-dot ${kinds[i] || "zxb"}">${v}</span>`).join("")}</div>`;
}

function dashboardPage() {
  const rows = [
    ["老房翻新最容易忽略的 7 个施工细节", "今天 10:24", "等待人工发布", "warning", ["头", "百", "搜", "知", "微"]],
    ["长春 120㎡现代原木风：从采光到收纳的完整改造", "今天 09:18", "已准备", "success", ["头", "百", "搜", "知"]],
    ["装修报价里“低开高走”的五个常见位置", "昨天 16:42", "平台填写中", "info", ["头", "百", "搜"]],
    ["设计师复盘：小户型如何多做出 8㎡收纳", "昨天 14:06", "部分失败", "danger", ["头", "百", "搜", "知"]]
  ];
  return shell("dashboard", `
    <section class="page">
      <div class="page-head">
        <div><h1 class="page-title" data-pretext contenteditable="true">下午好，韩经理</h1><p class="page-subtitle">今天有 4 篇文章待处理，6 个平台账号状态正常。</p></div>
        <div class="actions"><button class="btn" data-screen="accounts">${icon("account")}检查账号</button><button class="btn primary" data-screen="editor">${icon("plus")}新建文章</button></div>
      </div>
      <div class="metric-grid">
        ${metric("本月已发布", "86", "<b>+18%</b> 比上月同期", "send")}
        ${metric("待人工确认", "4", "其中 1 个账号需重新登录", "clock")}
        ${metric("平台填写成功率", "97.2%", "<b>+1.6%</b> 最近 30 天", "check")}
        ${metric("豆包引用页面", "23", "<b>+6</b> 本月新增来源", "link")}
      </div>
      <div class="dashboard-grid">
        <article class="card">
          <div class="card-head"><div><h2 class="card-title">正在处理</h2><span class="card-sub">最近 24 小时的分发任务</span></div><button class="text-btn" data-screen="tasks">查看全部</button></div>
          <table class="table"><thead><tr><th>文章</th><th>目标平台</th><th>状态</th><th>操作</th></tr></thead><tbody>
            ${rows.map(r => `<tr><td class="article-cell"><div class="article-name">${r[0]}</div><div class="article-meta">${r[1]}</div></td><td>${platformStack(r[4])}</td><td><span class="status ${r[3]}">${r[2]}</span></td><td><button class="text-btn" data-screen="${r[3] === "danger" ? "tasks" : "preflight"}">${r[3] === "danger" ? "查看错误" : "继续"}</button></td></tr>`).join("")}
          </tbody></table>
        </article>
        <article class="card">
          <div class="card-head"><div><h2 class="card-title">待处理事项</h2><span class="card-sub">优先处理会影响今天发布的事项</span></div><span class="status warning">3 项</span></div>
          <div class="todo-list">
            <div class="todo"><i class="todo-icon">${icon("alert")}</i><div><strong>微信公众号登录已过期</strong><span>“筑家设计”账号需要管理员扫码</span></div><button class="text-btn" data-screen="accounts">处理</button></div>
            <div class="todo"><i class="todo-icon">${icon("edit")}</i><div><strong>住小帮缺少整屋面积</strong><span>文章《长春 120㎡现代原木风》</span></div><button class="text-btn" data-screen="preflight">补充</button></div>
            <div class="todo"><i class="todo-icon">${icon("eye")}</i><div><strong>4 个平台等待人工发布</strong><span>内容已填好，需检查排版</span></div><button class="text-btn" data-screen="tasks">打开</button></div>
            <div class="todo"><i class="todo-icon" style="background:var(--primary-soft);color:var(--primary)">${icon("chart")}</i><div><strong>本周发现性测试已完成</strong><span>3 个新页面被豆包引用</span></div><button class="text-btn" data-screen="discovery">查看</button></div>
          </div>
        </article>
      </div>
      <article class="card">
        <div class="card-head"><div><h2 class="card-title">近 7 天渠道覆盖</h2><span class="card-sub">成功发布与被公开访问的文章数量</span></div><div class="segmented"><button class="segment active">发布量</button><button class="segment">公开页面</button></div></div>
        <div class="coverage-grid">
          <div class="bar-chart">
            ${[["周一", 58], ["周二", 78], ["周三", 46], ["周四", 90], ["周五", 70], ["周六", 42], ["今天", 84]].map((b, i) => `<div class="bar-col"><div class="bar ${i === 2 || i === 5 ? "secondary" : ""}" style="--h:${b[1]}%"></div><div class="bar-label">${b[0]}</div></div>`).join("")}
          </div>
          <div class="legend-list">
            <div class="legend-row"><i class="legend-swatch"></i><span>头条号</span><strong>18 篇</strong></div>
            <div class="legend-row"><i class="legend-swatch" style="background:#6d8cab"></i><span>百家号</span><strong>17 篇</strong></div>
            <div class="legend-row"><i class="legend-swatch" style="background:#c76843"></i><span>住小帮</span><strong>13 篇</strong></div>
            <div class="legend-row"><i class="legend-swatch" style="background:#b8c3bd"></i><span>其他平台</span><strong>38 篇</strong></div>
          </div>
        </div>
      </article>
    </section>`);
}

function articlesPage() {
  const articles = [
    ["老房翻新最容易忽略的 7 个施工细节", "装修攻略 · 2,684 字 · 8 张图片", "分发中", "info", "6/7", "今天 10:18", "room1"],
    ["长春 120㎡现代原木风：从采光到收纳的完整改造", "案例复盘 · 3,126 字 · 12 张图片", "待发布", "warning", "5/6", "今天 09:04", "room2"],
    ["装修报价里“低开高走”的五个常见位置", "避坑指南 · 2,118 字 · 6 张图片", "已发布", "success", "7/7", "昨天 16:30", "room3"],
    ["设计师复盘：小户型如何多做出 8㎡收纳", "设计方法 · 1,946 字 · 9 张图片", "部分失败", "danger", "4/6", "昨天 14:02", "room2"],
    ["第一次装修，主材进场顺序怎么安排？", "施工管理 · 2,340 字 · 7 张图片", "草稿", "", "0/0", "7 月 22 日", "room1"],
    ["卫生间防水验收：装修公司内部检查清单", "施工标准 · 3,410 字 · 10 张图片", "已发布", "success", "6/6", "7 月 21 日", "room3"]
  ];
  return shell("articles", `
    <section class="page">
      <div class="page-head">
        <div><h1 class="page-title">文章中心</h1><p class="page-subtitle">统一管理原始文章、各平台版本和发布记录。</p></div>
        <div class="actions"><button class="btn">${icon("upload")}导入 Word</button><button class="btn primary" data-screen="editor">${icon("plus")}新建文章</button></div>
      </div>
      <article class="card">
        <div class="filterbar">
          <div class="segmented"><button class="segment active">全部 42</button><button class="segment">草稿 6</button><button class="segment">待发布 4</button><button class="segment">已发布 28</button><button class="segment">有异常 4</button></div>
          <div class="filter-spacer"></div>
          <select class="select-box"><option>全部分类</option><option>装修攻略</option><option>设计案例</option></select>
          <select class="select-box"><option>最近更新</option><option>创建时间</option></select>
        </div>
        <table class="table article-list-table"><thead><tr><th>文章</th><th>状态</th><th>平台进度</th><th>最后更新</th><th>操作</th></tr></thead><tbody>
          ${articles.map(a => `<tr>
            <td><div class="article-title-wrap"><div class="article-thumb ${a[6]}"></div><div class="article-cell"><div class="article-name">${a[0]}</div><div class="article-meta">${a[1]}</div></div></div></td>
            <td><span class="status ${a[3]}">${a[2]}</span></td>
            <td><strong style="font-size:11px">${a[4]}</strong><div class="progress-mini" style="--p:${a[4] === "0/0" ? 0 : parseInt(a[4]) / parseInt(a[4].split("/")[1]) * 100}%"><span></span></div></td>
            <td style="color:var(--muted);font-size:11px">${a[5]}</td>
            <td><button class="text-btn" data-screen="${a[2] === "草稿" ? "editor" : "tasks"}">${a[2] === "草稿" ? "继续编辑" : "查看"}</button></td>
          </tr>`).join("")}
        </tbody></table>
      </article>
    </section>`);
}

function editorPage() {
  return shell("editor", `
    <section class="editor-page">
      <div class="editor-top">
        <button class="back-btn" data-screen="articles" aria-label="返回文章中心">${icon("back")}</button>
        <div class="editor-name"><strong>编辑文章</strong><span>已自动保存 · 今天 10:32</span></div>
        <button class="btn">${icon("eye")}预览</button>
        <button class="btn">保存草稿</button>
        <button class="btn primary" data-screen="distribution">${icon("send")}准备分发</button>
      </div>
      <div class="editor-layout">
        <div class="editor-main">
          <div class="editor-toolbar" aria-label="富文本工具栏">
            <button class="tool-btn"><b>H1</b></button><button class="tool-btn"><b>H2</b></button><span class="tool-divider"></span>
            <button class="tool-btn"><b>B</b></button><button class="tool-btn"><i>I</i></button><button class="tool-btn">引用</button><span class="tool-divider"></span>
            <button class="tool-btn">列表</button><button class="tool-btn">序号</button><button class="tool-btn">${icon("link")}</button><button class="tool-btn">${icon("upload")}</button><span class="tool-divider"></span>
            <button class="tool-btn">居左</button><button class="tool-btn">分割线</button>
          </div>
          <article class="article-canvas">
            <div class="article-kicker" contenteditable="true">装修攻略 · 老房翻新</div>
            <h1 class="article-editor-title" data-pretext contenteditable="true">老房翻新最容易忽略的 7 个施工细节</h1>
            <p class="article-editor-lead" data-pretext contenteditable="true">很多老房改造的问题，不是在效果图上能看出来，而是在拆除、找平、水电和收口阶段悄悄埋下。下面用我们最近完成的一套 96㎡旧房案例，把最容易漏掉的细节逐一讲清。</p>
            <h2 contenteditable="true">01. 拆除前先确认原墙体和管线</h2>
            <p contenteditable="true">老房的原始图纸经常与现场不一致。正式拆除前，应先核实承重结构、上下水主管、燃气管线和弱电入户位置。尤其是厨卫移位，不能只看平面布局是否顺手。</p>
            <div class="article-photo"><strong>改造前后的客餐厅采光对比</strong></div>
            <p class="photo-note">项目地点：长春 · 建筑面积 96㎡ · 完工时间 2026 年 6 月</p>
            <h2 contenteditable="true">02. 新旧墙交接处必须做防裂处理</h2>
            <p contenteditable="true">新砌墙与原墙之间材质、含水率不同，直接批刮腻子很容易产生竖向裂缝。施工时应植筋、挂网，并为交接位置预留完整的基层处理周期。</p>
            <p contenteditable="true">这类节点完工后几乎看不见，却会直接决定入住一两年后的墙面质量，也是验收时最值得拍照留档的位置。</p>
          </article>
        </div>
        <aside class="editor-side">
          <article class="card side-card">
            <h3>文章信息</h3>
            <div class="field"><label><span>摘要</span><span>76/120</span></label><div class="input-like">老房翻新中最容易遗漏的施工节点，以及每个节点的验收方法。</div></div>
            <div class="field"><label><span>内容分类</span></label><div class="input-like">装修攻略 / 老房翻新</div></div>
            <div class="field"><label><span>标签</span></label><div class="input-like">老房改造　施工验收　长春装修</div></div>
          </article>
          <article class="card side-card">
            <h3>文章封面</h3>
            <div class="cover-picker"><span>更换封面</span></div>
            <div class="field" style="margin-top:12px"><label><span>建议尺寸</span><span>1200 × 630</span></label></div>
          </article>
          <article class="card side-card">
            <h3>发布前检查</h3>
            <div class="check-list">
              <div class="check-row"><i class="check-mark">${icon("check")}</i><span>标题长度符合 7 个平台要求</span></div>
              <div class="check-row"><i class="check-mark">${icon("check")}</i><span>8 张图片均可正常访问</span></div>
              <div class="check-row"><i class="check-mark">${icon("check")}</i><span>未发现不支持的富文本格式</span></div>
              <div class="check-row"><i class="check-mark">${icon("check")}</i><span>正文已自动保存</span></div>
            </div>
          </article>
        </aside>
      </div>
    </section>`);
}

function accountsPage() {
  const accounts = [
    ["toutiao", "头", "头条号", "筑家空间设计", "企业认证", "正常", "success", "3 分钟前", "重新检测"],
    ["baidu", "百", "企业百家号", "筑家空间设计", "蓝 V 企业", "正常", "success", "5 分钟前", "重新检测"],
    ["sohu", "搜", "搜狐号", "筑家装修设计", "企业主体", "正常", "success", "8 分钟前", "重新检测"],
    ["zhihu", "知", "知乎机构号", "筑家空间设计", "机构认证", "正常", "success", "10 分钟前", "重新检测"],
    ["wechat", "微", "微信公众号", "筑家设计", "服务号", "登录过期", "danger", "2 小时前", "重新登录"],
    ["zxb", "住", "住小帮", "筑家设计事务所", "设计机构", "正常", "success", "12 分钟前", "重新检测"],
    ["web", "站", "公司官网", "zhujiasheji.cn", "CMS 接口", "正常", "success", "15 分钟前", "重新检测"]
  ];
  return shell("accounts", `
    <section class="page">
      <div class="page-head">
        <div><h1 class="page-title">平台账号</h1><p class="page-subtitle">账号密码和登录会话保存在本机，网站只显示连接状态。</p></div>
        <div class="actions"><button class="btn">${icon("refresh")}检测全部</button><button class="btn primary" data-toast="打开平台连接向导">${icon("plus")}连接新账号</button></div>
      </div>
      <div class="account-summary">
        <article class="card summary-chip"><i class="summary-icon">${icon("layers")}</i><div><strong>7</strong><span>已接入平台</span></div></article>
        <article class="card summary-chip"><i class="summary-icon">${icon("account")}</i><div><strong>8</strong><span>已登记账号</span></div></article>
        <article class="card summary-chip"><i class="summary-icon" style="background:var(--primary-soft);color:var(--primary)">${icon("check")}</i><div><strong>7</strong><span>账号状态正常</span></div></article>
        <article class="card summary-chip"><i class="summary-icon" style="background:var(--danger-soft);color:var(--danger)">${icon("alert")}</i><div><strong>1</strong><span>需要重新登录</span></div></article>
      </div>
      <article class="card">
        <div class="filterbar"><div class="segmented"><button class="segment active">全部账号</button><button class="segment">状态正常</button><button class="segment">需要处理</button></div><div class="filter-spacer"></div><span class="card-sub">本地设备：Windows-运营01 在线</span></div>
        <table class="table article-list-table"><thead><tr><th>平台与账号</th><th>认证/权限</th><th>连接状态</th><th>最后检测</th><th>操作</th></tr></thead><tbody>
          ${accounts.map(a => `<tr><td>${platform(a[0], a[1], a[2], a[3])}</td><td style="font-size:11px">${a[4]}</td><td><span class="status ${a[6]}">${a[5]}</span></td><td style="color:var(--muted);font-size:11px">${a[7]}</td><td><button class="btn small ${a[6] === "danger" ? "danger" : ""}" data-toast="${a[8] === "重新登录" ? "已通知本地助手打开登录窗口" : "账号检测任务已开始"}">${a[8]}</button></td></tr>`).join("")}
        </tbody></table>
      </article>
    </section>`);
}

function stepper(active) {
  const steps = ["确认内容", "选择账号", "平台预检", "开始填充"];
  return `<div class="card stepper">${steps.map((s, i) => `<div class="step ${i + 1 < active ? "done" : i + 1 === active ? "active" : ""}"><span class="step-num">${i + 1 < active ? icon("check") : i + 1}</span><span>${s}</span></div>`).join("")}</div>`;
}

function distributionPage() {
  const opts = [
    ["toutiao", "头", "头条号", "筑家空间设计", true],
    ["baidu", "百", "企业百家号", "筑家空间设计", true],
    ["sohu", "搜", "搜狐号", "筑家装修设计", true],
    ["zhihu", "知", "知乎机构号", "筑家空间设计", true],
    ["wechat", "微", "微信公众号", "筑家设计", false],
    ["zxb", "住", "住小帮", "筑家设计事务所", true],
    ["web", "站", "公司官网", "zhujiasheji.cn", true]
  ];
  return shell("distribution", `
    <section class="page">
      <div class="page-head"><div><h1 class="page-title">创建分发任务</h1><p class="page-subtitle">选择要填充的账号，系统不会自动点击最终发布。</p></div><div class="actions"><button class="btn" data-screen="editor">返回编辑</button></div></div>
      ${stepper(2)}
      <div class="distribution-layout">
        <div>
          <div class="card selected-article"><div class="article-thumb room1"></div><div class="selected-copy"><strong>老房翻新最容易忽略的 7 个施工细节</strong><span>2,684 字 · 8 张图片 · 封面已设置 · 内容检查通过</span></div><span class="status success">内容已确认</span></div>
          <article class="card">
            <div class="card-head"><div><h2 class="card-title">选择发布账号</h2><span class="card-sub">已选择 6 个账号</span></div><button class="text-btn" data-toast="已选择全部可用账号">选择全部可用</button></div>
            <div class="account-select-grid">
              ${opts.map(o => `<div class="account-option ${o[4] ? "selected" : ""}">${platform(o[0], o[1], o[2], o[3])}<i class="option-check">${o[4] ? icon("check") : ""}</i></div>`).join("")}
            </div>
          </article>
        </div>
        <aside class="card summary-panel">
          <h3>本次分发</h3>
          <div class="summary-line"><span>原始文章</span><strong>1 篇</strong></div>
          <div class="summary-line"><span>目标账号</span><strong>6 个</strong></div>
          <div class="summary-line"><span>预计填写时间</span><strong>约 6 分钟</strong></div>
          <div class="summary-rule"></div>
          <div class="summary-platforms"><span class="platform-pill">头条号</span><span class="platform-pill">百家号</span><span class="platform-pill">搜狐号</span><span class="platform-pill">知乎</span><span class="platform-pill">住小帮</span><span class="platform-pill">公司官网</span></div>
          <button class="btn primary full-btn" data-screen="preflight">下一步：平台预检 ${icon("arrow")}</button>
          <div class="hint">${icon("shield")}<span>微信公众号登录已过期，本次暂未选择。登录后可以单独补发。</span></div>
        </aside>
      </div>
    </section>`);
}

function preflightPage() {
  const rows = [
    ["toutiao", "头", "头条号", "筑家空间设计", "标题、摘要、正文和 8 张图片均符合要求", "检查通过", "success", "无需处理"],
    ["baidu", "百", "企业百家号", "筑家空间设计", "建议补充文章来源；系统将使用公司官网原文链接", "自动补全", "info", "查看设置"],
    ["sohu", "搜", "搜狐号", "筑家装修设计", "正文与封面均符合平台要求", "检查通过", "success", "无需处理"],
    ["zhihu", "知", "知乎机构号", "筑家空间设计", "正文中的二级标题将保持，图片说明文字将转为普通段落", "格式适配", "info", "查看差异"],
    ["zxb", "住", "住小帮", "筑家设计事务所", "缺少案例面积和户型；文章类型可直接发布，不影响本次任务", "1 项提醒", "warning", "补充信息"],
    ["web", "站", "公司官网", "zhujiasheji.cn", "将作为原始版本发布，并生成结构化文章页面", "检查通过", "success", "无需处理"]
  ];
  return shell("preflight", `
    <section class="page">
      <div class="page-head"><div><h1 class="page-title">平台预检</h1><p class="page-subtitle">开始填充前，确认每个平台的字段、格式和登录状态。</p></div><div class="actions"><button class="btn" data-screen="distribution">上一步</button><button class="btn primary" data-screen="tasks">${icon("send")}开始填充 6 个平台</button></div></div>
      ${stepper(3)}
      <article class="card">
        <div class="card-head"><div><h2 class="card-title">检查结果</h2><span class="card-sub">3 项自动适配，1 项需要注意，不会阻止任务</span></div><span class="status warning">1 项提醒</span></div>
        <div class="preflight-list">
          ${rows.map(r => `<div class="preflight-row"><div>${platform(r[0], r[1], r[2], r[3])}</div><div class="preflight-message">${r[4]}</div><div><span class="status ${r[6]}">${r[5]}</span><button class="text-btn" style="display:block;margin-top:7px" data-toast="${r[7]}">${r[7]}</button></div></div>`).join("")}
        </div>
      </article>
      <div class="warning-box">${icon("alert")}<div><strong>住小帮内容类型说明：</strong>当前按“文章”填写，不要求面积和户型。如果以后改为“整屋案例”，系统会要求补充项目城市、面积、户型、风格和预算。</div></div>
    </section>`);
}

function tasksPage() {
  const rows = [
    ["toutiao", "头", "头条号", "筑家空间设计", "草稿已保存", "success", "42 秒", "打开草稿"],
    ["baidu", "百", "企业百家号", "筑家空间设计", "等待人工发布", "warning", "58 秒", "打开编辑页"],
    ["sohu", "搜", "搜狐号", "筑家装修设计", "草稿已保存", "success", "37 秒", "打开草稿"],
    ["zhihu", "知", "知乎机构号", "筑家空间设计", "草稿已保存", "success", "51 秒", "打开草稿"],
    ["zxb", "住", "住小帮", "筑家设计事务所", "正在上传图片 6/8", "info", "进行中", "查看现场"],
    ["web", "站", "公司官网", "zhujiasheji.cn", "发布页已准备", "success", "31 秒", "打开预览"]
  ];
  return shell("tasks", `
    <section class="page">
      <div class="page-head"><div><h1 class="page-title">任务进度</h1><p class="page-subtitle">系统只准备草稿，最终发布由运营人员逐个平台确认。</p></div><div class="actions"><button class="btn">${icon("refresh")}刷新状态</button><button class="btn primary" data-toast="已打开 4 个等待人工确认的平台页面">${icon("eye")}打开全部待发布</button></div></div>
      <article class="card task-head-card">
        <div><div class="task-title-row"><h2>老房翻新最容易忽略的 7 个施工细节</h2><span>任务 #ZF-20260724-018</span></div><div class="big-progress" style="--p:83%"><span></span></div><div class="progress-labels"><span>5/6 个平台已准备</span><span>预计还需 1 分钟</span></div></div>
        <div class="score-ring"><strong>83%</strong></div>
      </article>
      <div class="task-grid">
        <article class="card">
          <div class="card-head"><div><h2 class="card-title">平台执行状态</h2><span class="card-sub">本地助手 Windows-运营01 正在执行</span></div><span class="status info">执行中</span></div>
          <div class="task-platforms">
            ${rows.map(r => `<div class="task-row"><div>${platform(r[0], r[1], r[2], r[3])}</div><div><span class="status ${r[5]}">${r[4]}</span><div class="task-time">${r[6]}</div></div><button class="text-btn" data-toast="${r[7]}">${r[7]}</button></div>`).join("")}
          </div>
        </article>
        <aside class="card">
          <div class="card-head"><div><h2 class="card-title">人工操作队列</h2><span class="card-sub">按顺序检查并发布</span></div><span class="status warning">4 项</span></div>
          <div class="manual-list">
            <div class="manual-item"><i class="manual-num">1</i><div><strong>企业百家号</strong><span>检查文章来源和封面裁切，确认后点击发布。</span></div></div>
            <div class="manual-item"><i class="manual-num">2</i><div><strong>头条号</strong><span>草稿已保存，检查分类后发布。</span></div></div>
            <div class="manual-item"><i class="manual-num">3</i><div><strong>搜狐号</strong><span>检查正文图片间距和原创声明。</span></div></div>
            <div class="manual-item"><i class="manual-num">4</i><div><strong>知乎机构号</strong><span>确认评论设置和文章所属专栏。</span></div></div>
          </div>
        </aside>
      </div>
    </section>`);
}

function discoveryPage() {
  const queries = [
    ["长春老房翻新公司怎么选", "已发现", "success", "公司官网、头条号", "今天 09:30"],
    ["长春 120 平装修设计案例", "已引用", "success", "住小帮、公司官网", "今天 09:31"],
    ["长春装修公司施工标准", "有提及未引用", "warning", "百家号", "今天 09:33"],
    ["筑家空间设计靠谱吗", "已引用", "success", "知乎机构号、官网", "今天 09:35"],
    ["卫生间防水验收注意什么", "未发现", "danger", "—", "今天 09:36"]
  ];
  return shell("discovery", `
    <section class="page">
      <div class="page-head"><div><h1 class="page-title">发现性看板</h1><p class="page-subtitle">跟踪公开页面是否被搜索发现，以及豆包固定问题中的引用情况。</p></div><div class="actions"><button class="btn">问题集管理</button><button class="btn primary" data-toast="已创建新一轮 20 个问题的检查任务">${icon("refresh")}开始本轮检查</button></div></div>
      <div class="discovery-metrics">
        <article class="card discovery-metric"><div class="metric-label">已公开页面<span>最近 30 天</span></div><div class="metric-value">126</div><div class="metric-delta"><b>119 个</b> 无需登录可访问</div></article>
        <article class="card discovery-metric"><div class="metric-label">豆包已引用页面<span>引用率</span></div><div class="metric-value">23 <small style="font-size:13px;color:var(--muted)">/ 126</small></div><div class="metric-delta"><b>18.3%</b> 当前观测结果</div></article>
        <article class="card discovery-metric"><div class="metric-label">固定问题覆盖<span>本轮</span></div><div class="metric-value">68%</div><div class="metric-delta"><b>17 / 25</b> 个问题出现公司信息</div></article>
      </div>
      <div class="discovery-grid">
        <article class="card">
          <div class="card-head"><div><h2 class="card-title">近 30 天引用变化</h2><span class="card-sub">豆包固定问题测试中出现来源链接的页面数</span></div><div class="segmented"><button class="segment active">豆包</button><button class="segment">百度</button><button class="segment">360</button></div></div>
          <div class="line-chart-wrap">
            <svg class="line-chart" viewBox="0 0 700 230" preserveAspectRatio="none" aria-label="引用变化折线图">
              <path class="chart-grid-line" d="M40 30H680M40 85H680M40 140H680M40 195H680"/>
              <path class="chart-area" d="M40 181 C90 180 105 168 145 165 S205 147 250 151 S310 122 355 126 S430 95 470 101 S535 72 575 78 S635 47 680 52 L680 195 L40 195Z"/>
              <path class="chart-line" d="M40 181 C90 180 105 168 145 165 S205 147 250 151 S310 122 355 126 S430 95 470 101 S535 72 575 78 S635 47 680 52"/>
              <circle class="chart-dot" cx="40" cy="181" r="5"/><circle class="chart-dot" cx="145" cy="165" r="5"/><circle class="chart-dot" cx="250" cy="151" r="5"/><circle class="chart-dot" cx="355" cy="126" r="5"/><circle class="chart-dot" cx="470" cy="101" r="5"/><circle class="chart-dot" cx="575" cy="78" r="5"/><circle class="chart-dot" cx="680" cy="52" r="5"/>
            </svg>
            <div style="display:flex;justify-content:space-between;color:var(--muted);font-size:10px;padding:0 5px 0 34px"><span>6/24</span><span>6/29</span><span>7/4</span><span>7/9</span><span>7/14</span><span>7/19</span><span>今天</span></div>
          </div>
        </article>
        <article class="card">
          <div class="card-head"><div><h2 class="card-title">被引用来源</h2><span class="card-sub">近 30 天</span></div></div>
          <div class="source-list">
            <div class="source-row"><i class="source-rank">1</i><div><strong>公司官网</strong><span>zhujiasheji.cn</span></div><b class="cite-count">12 次</b></div>
            <div class="source-row"><i class="source-rank">2</i><div><strong>头条号</strong><span>公开文章页</span></div><b class="cite-count">8 次</b></div>
            <div class="source-row"><i class="source-rank">3</i><div><strong>住小帮</strong><span>文章与整屋案例</span></div><b class="cite-count">7 次</b></div>
            <div class="source-row"><i class="source-rank">4</i><div><strong>百家号</strong><span>百度公开页面</span></div><b class="cite-count">5 次</b></div>
            <div class="source-row"><i class="source-rank">5</i><div><strong>知乎机构号</strong><span>机构文章</span></div><b class="cite-count">3 次</b></div>
          </div>
        </article>
      </div>
      <article class="card">
        <div class="card-head"><div><h2 class="card-title">本轮固定问题</h2><span class="card-sub">2026-07-24 · 第 7 天检查</span></div><button class="text-btn">导出记录</button></div>
        <table class="table"><thead><tr><th>问题</th><th>结果</th><th>主要来源</th><th>检查时间</th></tr></thead><tbody>
          ${queries.map(q => `<tr><td class="query-cell"><strong>${q[0]}</strong><span>问题组：本地装修服务</span></td><td><span class="status ${q[2]}">${q[1]}</span></td><td style="font-size:11px">${q[3]}</td><td style="color:var(--muted);font-size:11px">${q[4]}</td></tr>`).join("")}
        </tbody></table>
      </article>
    </section>`);
}

function assistantPage() {
  return shell("assistant", `
    <section class="page">
      <div class="page-head"><div><h1 class="page-title">本地发布助手</h1><p class="page-subtitle">运行在运营电脑上，使用本机登录会话填写平台编辑器。</p></div><div class="actions"><button class="btn">${icon("settings")}助手设置</button><button class="btn primary" data-toast="发布助手已是最新版本">${icon("refresh")}检查更新</button></div></div>
      <div class="assistant-window">
        <aside class="assistant-side">
          <div class="assistant-brand"><div class="brand-mark">${icon("layers")}</div><strong>筑文发布助手</strong></div>
          <div class="device-card"><strong>Windows-运营01</strong><span>状态：在线<br/>版本：0.8.2<br/>最近心跳：刚刚</span><div class="assistant-stat"><div><strong>6</strong><span>账号会话</span></div><div><strong>1</strong><span>执行中</span></div></div></div>
          <div class="assistant-side-note">账号登录态使用 Windows 系统密钥加密，只保存在这台电脑。服务器无法读取平台密码和完整 Cookie。</div>
        </aside>
        <main class="assistant-main">
          <div class="assistant-top"><div><h2>执行队列</h2><p>助手正在填写住小帮，其余任务会按账号间隔依次执行。</p></div><span class="status success">助手在线</span></div>
          <article class="card live-task">
            <div><h3>住小帮 · 筑家设计事务所</h3><p>老房翻新最容易忽略的 7 个施工细节</p>
              <div class="live-browser"><div class="browser-chrome"><i class="browser-dot"></i><i class="browser-dot"></i><i class="browser-dot"></i><div class="browser-url">vip.zhuxiaobang.com/published/article/create</div></div><div class="browser-content"><div class="browser-nav"></div><div class="browser-editor"><div class="fake-title"></div><div class="fake-line"></div><div class="fake-line short"></div><div class="fake-image"></div></div></div></div>
            </div>
            <div class="assistant-steps">
              <div class="assistant-step done"><i class="check-mark">${icon("check")}</i><span>登录状态正常</span></div>
              <div class="assistant-step done"><i class="check-mark">${icon("check")}</i><span>标题与摘要已填写</span></div>
              <div class="assistant-step current"><i class="check-mark">${icon("upload")}</i><span>上传图片 6 / 8</span></div>
              <div class="assistant-step"><i class="check-mark"></i><span>设置封面与分类</span></div>
              <div class="assistant-step"><i class="check-mark"></i><span>保存草稿并校验</span></div>
              <button class="btn small" data-toast="已暂停当前平台，页面现场会保留">暂停任务</button>
            </div>
          </article>
          <article class="card">
            <div class="card-head"><div><h2 class="card-title">后续队列</h2><span class="card-sub">预计 4 分钟内完成</span></div></div>
            <div class="queue-row"><div>${platform("baidu","百","企业百家号","筑家空间设计")}</div><span class="status warning">等待执行</span><button class="text-btn">置顶</button></div>
            <div class="queue-row"><div>${platform("sohu","搜","搜狐号","筑家装修设计")}</div><span class="status">等待执行</span><button class="text-btn">置顶</button></div>
            <div class="queue-row"><div>${platform("zhihu","知","知乎机构号","筑家空间设计")}</div><span class="status">等待执行</span><button class="text-btn">置顶</button></div>
          </article>
        </main>
      </div>
    </section>`);
}

function settingsPage() {
  return shell("settings", `
    <section class="page">
      <div class="page-head"><div><h1 class="page-title">系统设置</h1><p class="page-subtitle">管理公司信息、团队权限、本地助手和安全策略。</p></div><div class="actions"><button class="btn primary" data-toast="设置已保存">${icon("check")}保存更改</button></div></div>
      <div class="settings-layout">
        <aside class="card settings-nav">
          <button class="active">${icon("layers")}公司与品牌</button><button>${icon("users")}团队成员</button><button>${icon("shield")}安全设置</button><button>${icon("monitor")}本地发布助手</button><button>${icon("bell")}通知规则</button><button>${icon("link")}官网与数据</button>
        </aside>
        <div>
          <article class="card settings-section">
            <div class="card-head"><div><h2 class="card-title">公司与品牌</h2><span class="card-sub">用于文章落款、账号匹配和公开页面信息</span></div><button class="text-btn">编辑资料</button></div>
            <div class="settings-body">
              <div class="settings-row"><div><strong>企业主体</strong><span>吉林省筑家空间设计有限公司 · 统一社会信用代码已验证</span></div><span class="status success">已认证</span></div>
              <div class="settings-row"><div><strong>品牌名称</strong><span>筑家空间设计</span></div><button class="btn small">修改</button></div>
              <div class="settings-row"><div><strong>公司官网</strong><span>https://www.zhujiasheji.cn · 已连接文章 CMS</span></div><span class="status success">连接正常</span></div>
              <div class="settings-row"><div><strong>默认文章落款</strong><span>筑家空间设计，专注长春住宅装修、旧房改造与全案设计。</span></div><button class="btn small">编辑</button></div>
            </div>
          </article>
          <article class="card settings-section">
            <div class="card-head"><div><h2 class="card-title">发布安全</h2><span class="card-sub">所有平台默认启用人工最终确认</span></div></div>
            <div class="settings-body">
              <div class="settings-row"><div><strong>禁止助手点击最终发布</strong><span>任务只能保存草稿或停留在平台编辑页，避免误发布。</span></div><i class="switch on"></i></div>
              <div class="settings-row"><div><strong>账号登录态只保存在本机</strong><span>服务器不会保存平台密码和完整 Cookie。</span></div><i class="switch on"></i></div>
              <div class="settings-row"><div><strong>平台执行截图留档</strong><span>保存关键步骤截图 30 天，用于失败排查和操作审计。</span></div><i class="switch on"></i></div>
              <div class="settings-row"><div><strong>异常时自动重试</strong><span>网络错误最多重试 2 次；验证码和登录过期必须人工处理。</span></div><i class="switch on"></i></div>
            </div>
          </article>
        </div>
      </div>
    </section>`);
}

const pages = {
  dashboard: dashboardPage,
  articles: articlesPage,
  editor: editorPage,
  accounts: accountsPage,
  distribution: distributionPage,
  preflight: preflightPage,
  tasks: tasksPage,
  discovery: discoveryPage,
  assistant: assistantPage,
  settings: settingsPage
};

let prepared = new Map();

async function wirePretext() {
  await document.fonts.ready;
  prepared = new Map();
  const nodes = document.querySelectorAll("[data-pretext]");
  nodes.forEach((el) => {
    const font = getComputedStyle(el).font;
    prepared.set(el, prepare(el.textContent, font));
    if (el.contentEditable === "true") {
      new MutationObserver(() => {
        prepared.set(el, prepare(el.textContent, getComputedStyle(el).font));
        relayout();
      }).observe(el, { characterData: true, childList: true, subtree: true });
    }
  });
  relayout();
}

function relayout() {
  prepared.forEach((handle, el) => {
    const style = getComputedStyle(el);
    const lineHeight = parseFloat(style.lineHeight);
    if (!Number.isFinite(lineHeight) || !el.clientWidth) return;
    const result = layout(handle, el.clientWidth, lineHeight);
    el.style.minHeight = `${Math.ceil(result.height)}px`;
  });
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

function navigate(screen) {
  const target = pages[screen] ? screen : "dashboard";
  history.replaceState({}, "", `?screen=${target}`);
  render(target);
}

function render(screen) {
  const app = document.querySelector("#app");
  app.innerHTML = pages[screen]();
  app.querySelectorAll("[data-screen]").forEach((el) => el.addEventListener("click", () => navigate(el.dataset.screen)));
  app.querySelectorAll("[data-toast]").forEach((el) => el.addEventListener("click", () => showToast(el.dataset.toast)));
  app.querySelectorAll(".segment").forEach((el) => el.addEventListener("click", () => {
    el.parentElement.querySelectorAll(".segment").forEach((s) => s.classList.remove("active"));
    el.classList.add("active");
  }));
  app.querySelectorAll(".account-option").forEach((el) => el.addEventListener("click", () => {
    el.classList.toggle("selected");
    const box = el.querySelector(".option-check");
    box.innerHTML = el.classList.contains("selected") ? icon("check") : "";
  }));
  wirePretext();
  window.scrollTo(0, 0);
}

new ResizeObserver(relayout).observe(document.body);

const initial = new URLSearchParams(location.search).get("screen") || "dashboard";
render(pages[initial] ? initial : "dashboard");

