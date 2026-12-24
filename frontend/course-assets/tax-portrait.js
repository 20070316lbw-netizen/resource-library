const taxPortrait = (() => {
  const labels = ["基础知识", "综合应用", "拓展迁移", "资料阅读"];
  const domainColors = ["#9e2538", "#c27c1c", "#216b63", "#5f4394"];
  const base = "course-assets/documents/";
  const links = [
    "tax-challenge.html",
    "tax-question-bank.html#layer=application",
    "tax-question-bank.html#layer=metacognition",
    "tax-knowledge.html"
  ];
  const domainHints = [
    "完成基础闯关或累计作答即可依次点亮华北、东北、华中及湖南等 12 个省级拼图",
    "完成综合应用自评达标题即可依次点亮长三角、川渝、闽赣及台湾等 9 个省级拼图",
    "完成拓展迁移自评达标题即可依次点亮粤港澳大湾区（含香港、澳门）及西南 7 个省级拼图",
    "前台沉浸阅读课程资料即可依次点亮内蒙古、甘青宁新藏等 6 个省级拼图"
  ];

  const uiState = {
    view3D: true,
    demoMap: false,
    activeDomain: "all",
    pinnedAdcode: "430000",
    hoveredAdcode: null,
    tempRange: "14d",
    tempDemo: false,
    hoverTempIdx: null,
    lastLitSet: new Set()
  };

  function activeAdcode() {
    return uiState.hoveredAdcode || uiState.pinnedAdcode;
  }

  function safeHtml(value) {
    if (typeof escapeHtml === "function") return escapeHtml(value);
    return String(value ?? "").replace(/[&<>"']/g, ch => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[ch]));
  }

  function ring(items) {
    return `<div class="tax-cycle">
      <div class="tax-cycle-track" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
      <span class="tax-cycle-scale" aria-hidden="true">⚖︎</span>
      <ol>${items.map(item => `<li>${item}</li>`).join("")}</ol>
    </div>`;
  }

  function lead(cover) {
    const routes = [
      ["研实案", "实操", "tax-question-bank.html#layer=application"],
      ["究法理", "基础知识", "tax-question-bank.html#layer=foundation"],
      ["去疑云", "理实结合", "tax-practice.html"],
      ["存真义", "知识迁移", "tax-question-bank.html#layer=extension"]
    ];
    return `<aside class="tax-cycle-panel${cover ? " tax-cycle-with-cover" : ""}" aria-label="课程学习主线">
      ${cover ? `<img class="tax-cycle-cover" src="course-assets/covers/${safeHtml(cover)}" alt="" fetchpriority="high">` : ""}
      ${ring(routes.map(([title, label, href]) =>
        `<a href="${base + href}"><strong>${title}</strong><span>${label}</span></a>`))}
    </aside>`;
  }

  function mapDefsMarkup() {
    return `<defs>
      <linearGradient id="china-sea-bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#fcf8f2"/>
        <stop offset="58%" stop-color="#f7efe5"/>
        <stop offset="100%" stop-color="#efe6de"/>
      </linearGradient>
      <linearGradient id="china-top-unlit" x1="15%" y1="0%" x2="85%" y2="100%">
        <stop offset="0%" stop-color="#fffdf9"/>
        <stop offset="55%" stop-color="#f5ece3"/>
        <stop offset="100%" stop-color="#e5d7cd"/>
      </linearGradient>
      <linearGradient id="china-top-d0" x1="12%" y1="0%" x2="88%" y2="100%">
        <stop offset="0%" stop-color="#dc6370"/>
        <stop offset="55%" stop-color="#ab2b3f"/>
        <stop offset="100%" stop-color="#7c1929"/>
      </linearGradient>
      <linearGradient id="china-top-d1" x1="12%" y1="0%" x2="88%" y2="100%">
        <stop offset="0%" stop-color="#f0bd65"/>
        <stop offset="55%" stop-color="#cc8722"/>
        <stop offset="100%" stop-color="#9b5c0c"/>
      </linearGradient>
      <linearGradient id="china-top-d2" x1="12%" y1="0%" x2="88%" y2="100%">
        <stop offset="0%" stop-color="#53aa9f"/>
        <stop offset="55%" stop-color="#27766c"/>
        <stop offset="100%" stop-color="#174d46"/>
      </linearGradient>
      <linearGradient id="china-top-d3" x1="12%" y1="0%" x2="88%" y2="100%">
        <stop offset="0%" stop-color="#9a82cc"/>
        <stop offset="55%" stop-color="#694ca1"/>
        <stop offset="100%" stop-color="#452d74"/>
      </linearGradient>
      <pattern id="china-topo-grid" width="44" height="44" patternUnits="userSpaceOnUse">
        <path d="M44 0H0V44" fill="none" stroke="#cdb6aa" stroke-opacity="0.22" stroke-width="0.7"/>
      </pattern>
      <filter id="china-board-shadow" x="-6%" y="-6%" width="114%" height="118%">
        <feDropShadow dx="2" dy="6" stdDeviation="4" flood-color="#4a222b" flood-opacity="0.16"/>
      </filter>
      ${typeof chinaProvinceMapData !== "undefined" && chinaProvinceMapData?.scsInset ? `
        <clipPath id="scs-inset-clip">
          <rect x="${chinaProvinceMapData.scsInset.box.x}" y="${chinaProvinceMapData.scsInset.box.y}"
            width="${chinaProvinceMapData.scsInset.box.w}" height="${chinaProvinceMapData.scsInset.box.h}" rx="7"/>
        </clipPath>` : ""}
    </defs>`;
  }

  function renderChinaMapMarkup() {
    if (typeof chinaProvinceMapData === "undefined" || !chinaProvinceMapData?.regions) {
      return `<div class="tax-map-fallback">地图数据加载中…</div>`;
    }
    const {viewBox, regions, scsInset} = chinaProvinceMapData;
    const byCode = Object.fromEntries(regions.map(r => [r.adcode, r]));
    const hk = byCode["810000"];
    const mo = byCode["820000"];
    const scsBox = scsInset.box;

    const trayLayer = `<g class="china-tray" aria-hidden="true" filter="url(#china-board-shadow)">
      ${regions.map(r => `<path class="china-tray-slot" d="${r.path}" fill-rule="evenodd"/>`).join("")}
    </g>`;

    const piecesLayer = `<g class="china-pieces-layer">
      ${regions.map((r, idx) => `
        <g class="china-piece" data-adcode="${r.adcode}" data-domain="${r.domain}" data-order="${r.order}"
          style="--demo-delay:${(idx * 24)}ms" role="button" tabindex="0"
          aria-label="${safeHtml(r.name)}（${safeHtml(r.type)}）· ${labels[r.domain]}板块">
          <path class="piece-shadow" d="${r.path}" fill-rule="evenodd"/>
          <path class="piece-wall piece-wall-4" d="${r.path}" fill-rule="evenodd"/>
          <path class="piece-wall piece-wall-3" d="${r.path}" fill-rule="evenodd"/>
          <path class="piece-wall piece-wall-2" d="${r.path}" fill-rule="evenodd"/>
          <path class="piece-wall piece-wall-1" d="${r.path}" fill-rule="evenodd"/>
          <path class="piece-top" d="${r.path}" fill-rule="evenodd"/>
          <path class="piece-rim" d="${r.path}" fill-rule="evenodd"/>
        </g>`).join("")}
    </g>`;

    const labelsLayer = `<g class="china-labels-layer" aria-hidden="true">
      ${regions.filter(r => r.adcode !== "810000" && r.adcode !== "820000").map(r => `
        <g class="china-label-group" data-label-adcode="${r.adcode}" data-domain="${r.domain}">
          ${r.hasLeader ? `<line class="china-leader" x1="${r.cx}" y1="${r.cy}" x2="${r.lx}" y2="${r.ly}"/>
            <circle class="china-leader-dot" cx="${r.cx}" cy="${r.cy}" r="2.2"/>` : ""}
          <text class="china-label${r.isHome ? " is-home" : ""}" x="${r.lx}" y="${r.ly}">${r.isHome ? "★ " : ""}${safeHtml(r.shortName)}</text>
        </g>`).join("")}
    </g>`;

    const medallions = [mo, hk].filter(Boolean).map(r => {
      const mx = r.medallionX ?? (r.cx + 26);
      const my = r.medallionY ?? (r.cy + 26);
      const w = 44, h = 21, x = mx - w / 2, y = my - h / 2;
      return `<g class="china-medallion" data-medallion-adcode="${r.adcode}" data-domain="${r.domain}"
        role="button" tabindex="0" aria-label="${safeHtml(r.name)}（${safeHtml(r.type)}）· ${labels[r.domain]}板块">
        <line class="medallion-leader" x1="${r.cx}" y1="${r.cy}" x2="${mx}" y2="${my - h / 2 + 2}"/>
        <circle class="medallion-anchor" cx="${r.cx}" cy="${r.cy}" r="2.8"/>
        <rect class="medallion-shadow" x="${x + 1.5}" y="${y + 5}" width="${w}" height="${h}" rx="10.5"/>
        <rect class="medallion-wall" x="${x}" y="${y + 3.5}" width="${w}" height="${h}" rx="10.5"/>
        <rect class="medallion-top" x="${x}" y="${y}" width="${w}" height="${h}" rx="10.5"/>
        <text class="medallion-text" x="${mx}" y="${my + 3.6}">${safeHtml(r.shortName)}</text>
      </g>`;
    }).join("");

    const scsLayer = scsInset ? `<g class="china-scs-inset" aria-label="南海诸岛附图">
      <rect class="scs-frame-shadow" x="${scsBox.x + 2}" y="${scsBox.y + 4}" width="${scsBox.w}" height="${scsBox.h}" rx="8"/>
      <rect class="scs-frame-bg" x="${scsBox.x}" y="${scsBox.y}" width="${scsBox.w}" height="${scsBox.h}" rx="8"/>
      <g clip-path="url(#scs-inset-clip)">
        ${scsInset.regions.map(sr => `<path class="scs-land" data-scs-adcode="${sr.adcode}" data-domain="${sr.domain}" d="${sr.path}"/>`).join("")}
        ${scsInset.tenDashLines.map(dp => `<path class="scs-ten-dash" d="${dp}"/>`).join("")}
        ${scsInset.labels.map(lb => `
          <circle class="scs-island-dot" cx="${lb.x}" cy="${lb.y - 6}" r="1.5"/>
          <text class="scs-island-label" x="${lb.x}" y="${lb.y + 4}">${safeHtml(lb.name)}</text>
        `).join("")}
      </g>
      <rect class="scs-frame-border" x="${scsBox.x}" y="${scsBox.y}" width="${scsBox.w}" height="${scsBox.h}" rx="8"/>
      <rect class="scs-title-pill" x="${scsBox.x + scsBox.w - 64}" y="${scsBox.y + scsBox.h - 20}" width="58" height="15" rx="4"/>
      <text class="scs-title-text" x="${scsBox.x + scsBox.w - 35}" y="${scsBox.y + scsBox.h - 9.5}">南海诸岛</text>
    </g>` : "";

    return `<figure class="tax-learning-map">
      <div class="tax-map-controls-bar">
        <div class="tax-map-domains" role="group" aria-label="按拼图板块高亮省区">
          <button type="button" class="map-pill" data-map-domain="all" aria-pressed="true">全部 34</button>
          ${labels.map((name, i) => `<button type="button" class="map-pill" data-map-domain="${i}" aria-pressed="false">
            <i class="dot" style="background:${domainColors[i]}" aria-hidden="true"></i>${name.slice(0, 2)} ${chinaProvinceMapData.domains[i].count}
          </button>`).join("")}
        </div>
        <div class="tax-map-actions">
          <button type="button" class="map-action-btn" data-map-view aria-pressed="true">立体视角</button>
          <button type="button" class="map-action-btn map-action-demo" data-map-demo aria-pressed="false">拼装演示</button>
        </div>
      </div>
      <div class="tax-map-stage is-3d" data-tax-map-stage>
        <div class="tax-map-plinth">
          <svg class="china-map-svg" viewBox="${viewBox.join(" ")}" role="img"
            aria-label="中国 34 个省级行政区三维立体拼图，包含香港、澳门特别行政区、台湾省及南海诸岛附图">
            ${mapDefsMarkup()}
            <rect class="china-ocean-bg" x="0" y="0" width="${viewBox[2]}" height="${viewBox[3]}" rx="12" fill="url(#china-sea-bg)"/>
            <rect x="0" y="0" width="${viewBox[2]}" height="${viewBox[3]}" rx="12" fill="url(#china-topo-grid)"/>
            <g class="china-compass" transform="translate(52, 54)" aria-hidden="true">
              <circle cx="0" cy="0" r="18" fill="#fffaf3cc" stroke="#d9c2b8" stroke-width="1"/>
              <path d="M0,-12 L4,2 L0,-1 L-4,2 Z" fill="#9a2538"/>
              <path d="M0,12 L4,2 L0,-1 L-4,2 Z" fill="#cab4aa"/>
              <text x="0" y="-14" text-anchor="middle" font-size="8" font-weight="700" fill="#70353f">N</text>
            </g>
            ${trayLayer}
            ${piecesLayer}
            ${labelsLayer}
            ${medallions}
            ${scsLayer}
          </svg>
        </div>
      </div>
      <div class="tax-map-inspector" data-tax-inspector aria-live="polite"></div>
      <figcaption>中国 34 个省级行政区学习拼图（含 23 省、5 自治区、4 直辖市、2 特别行政区及南海诸岛示意） · 边界数据参考自然资源部标准版图</figcaption>
    </figure>`;
  }

  function markup() {
    return `<section class="wrap tax-portrait" aria-labelledby="tax-portrait-title">
      <header>
        <div>
          <h2 id="tax-portrait-title" tabindex="-1">我的税法学习画像</h2>
          <p data-tax-summary></p>
        </div>
        <label>拼图目标 <select data-tax-mode><option value="demo">演示模式</option><option value="formal">正式目标</option></select></label>
      </header>
      <div class="tax-portrait-grid">
        <article class="tax-card-puzzle">
          <div class="tax-card-head">
            <h3>税法学习拼图 <span data-tax-piece-count>0 / 34 块</span></h3>
          </div>
          <div class="tax-puzzle">
            ${renderChinaMapMarkup()}
            <ul class="tax-puzzle-list">
              ${labels.map((label, i) => `<li><a href="${base + links[i]}">${label} →</a><span data-tax-goal></span></li>`).join("")}
            </ul>
          </div>
          <p class="tax-card-foot" data-tax-rules></p>
        </article>
        <article class="tax-card-eval">
          <h3>个人学习能力评价</h3>
          <div class="tax-radar">
            <svg viewBox="0 0 200 200" aria-hidden="true">
              ${[25, 50, 75, 100].map(scale => `<polygon class="tax-radar-grid" points="${points([scale, scale, scale, scale])}"/>`).join("")}
              <path d="M100 16V184M16 100H184" class="tax-radar-grid"/>
              <polygon class="tax-radar-score" data-tax-radar=""></polygon>
            </svg>
            <ul class="tax-puzzle-list" data-tax-scores></ul>
          </div>
          <p>理论掌握按基础题最近作答计算。综合与拓展以对照解析后的自评为依据，阅读按正式目标计算。</p>
          <div class="tax-learning-progress">
            <div class="tax-learning-progress-heading">
              <h4 id="tax-learning-progress-title">学习进度条</h4>
              <strong data-tax-progress-percent>0%</strong>
            </div>
            <progress max="100" value="0" aria-labelledby="tax-learning-progress-title"
              aria-describedby="tax-learning-progress-count" data-tax-progress-bar></progress>
            <p id="tax-learning-progress-count"></p>
          </div>
          <section class="tax-temp-card" aria-labelledby="tax-temp-title">
            <div class="tax-temp-head">
              <div class="tax-temp-title-wrap">
                <h4 id="tax-temp-title">学习频率温度图</h4>
                <span class="tax-temp-badge" data-tax-temp-badge></span>
              </div>
              <div class="tax-temp-controls" role="group" aria-label="切换统计时间轴">
                <button type="button" class="temp-pill" data-temp-range="14d" aria-pressed="true">近14天</button>
                <button type="button" class="temp-pill" data-temp-range="30d" aria-pressed="false">近30天</button>
                <button type="button" class="temp-pill" data-temp-range="24h" aria-pressed="false">今日24时</button>
                <button type="button" class="temp-pill temp-pill-demo" data-temp-demo aria-pressed="false">示例波形</button>
              </div>
            </div>
            <div class="tax-temp-readout" data-tax-temp-readout></div>
            <div class="tax-temp-chart-wrap" data-tax-temp-chart></div>
            <div class="tax-temp-foot">
              <div class="tax-temp-legend" aria-hidden="true">
                <span>低频微凉</span>
                <i class="tax-temp-spectrum"></i>
                <span>高频火热</span>
              </div>
              <div class="tax-temp-kpis" data-tax-temp-kpis></div>
            </div>
          </section>
        </article>
      </div>
    </section>`;
  }

  function points([top, right, bottom, left]) {
    const offset = score => score * 0.84;
    return `100,${100 - offset(top)} ${100 + offset(right)},100 100,${100 + offset(bottom)} ${100 - offset(left)},100`;
  }

  // Compute which provinces are lit given domainLit = [n0, n1, n2, n3]
  function computeLitSet(domainLit) {
    const lit = new Set();
    if (typeof chinaProvinceMapData === "undefined" || !chinaProvinceMapData?.regions) return lit;
    for (const r of chinaProvinceMapData.regions) {
      if (r.order <= (domainLit[r.domain] || 0)) lit.add(r.adcode);
    }
    return lit;
  }

  function orderedRegions() {
    if (typeof chinaProvinceMapData === "undefined" || !chinaProvinceMapData?.regions) return [];
    return [...chinaProvinceMapData.regions].sort((a, b) => (a.domain - b.domain) || (a.order - b.order));
  }

  function computePathViewBox(svgPath) {
    const nums = String(svgPath || "").match(/-?\d+(?:\.\d+)?/g)?.map(Number) || [];
    if (nums.length < 4) return {viewBox: "0 0 100 100", extrudeDy: 3};
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (let i = 0; i < nums.length - 1; i += 2) {
      const x = nums[i], y = nums[i + 1];
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    const w = Math.max(1, maxX - minX);
    const h = Math.max(1, maxY - minY);
    const span = Math.max(w, h);
    const pad = Math.max(2, span * 0.18);
    const size = span + pad * 2;
    const vx = minX + w * 0.5 - size * 0.5;
    const vy = minY + h * 0.5 - size * 0.5;
    return {
      viewBox: `${vx.toFixed(1)} ${vy.toFixed(1)} ${size.toFixed(1)} ${size.toFixed(1)}`,
      extrudeDy: +(size * 0.045).toFixed(2)
    };
  }

  const domainThemes = [
    {gradTop: "#dc6370", gradMid: "#ab2b3f", gradBot: "#7c1929", wall: "#5e1320", accent: "#8e2938", soft: "#fbe9e8"},
    {gradTop: "#f0bd65", gradMid: "#cc8722", gradBot: "#9b5c0c", wall: "#7c4909", accent: "#a8640f", soft: "#fdf3de"},
    {gradTop: "#53aa9f", gradMid: "#27766c", gradBot: "#174d46", wall: "#123c37", accent: "#1e655d", soft: "#e4f4f1"},
    {gradTop: "#9a82cc", gradMid: "#694ca1", gradBot: "#452d74", wall: "#332159", accent: "#563a8b", soft: "#eee9fa"}
  ];

  let regionDialogEl = null;
  const modalState = {adcodes: [], activeIndex: 0, isNewUnlock: false};

  function ensureRegionDialog() {
    if (regionDialogEl && document.body.contains(regionDialogEl)) return regionDialogEl;
    const dialog = document.createElement("dialog");
    dialog.className = "tax-region-modal";
    dialog.setAttribute("aria-labelledby", "region-modal-title");
    dialog.addEventListener("click", event => {
      if (event.target === dialog || event.target.closest("[data-modal-close]")) {
        dialog.close();
        return;
      }
      const nav = event.target.closest("[data-modal-nav]");
      if (nav) {
        const delta = Number(nav.dataset.modalNav);
        const len = modalState.adcodes.length;
        if (len > 1) {
          modalState.activeIndex = (modalState.activeIndex + delta + len) % len;
          renderRegionModalBody();
        }
        return;
      }
      const pick = event.target.closest("[data-modal-pick]");
      if (pick) {
        const idx = Number(pick.dataset.modalPick);
        if (Number.isFinite(idx) && idx >= 0 && idx < modalState.adcodes.length) {
          modalState.activeIndex = idx;
          renderRegionModalBody();
        }
      }
    });
    document.body.append(dialog);
    regionDialogEl = dialog;
    return dialog;
  }

  function renderRegionModalBody() {
    const dialog = ensureRegionDialog();
    if (typeof chinaProvinceMapData === "undefined" || typeof chinaRegionStories === "undefined") return;
    const adcode = modalState.adcodes[modalState.activeIndex];
    const region = chinaProvinceMapData.regions.find(r => r.adcode === adcode);
    const story = chinaRegionStories[adcode];
    if (!region || !story) return;

    const theme = domainThemes[region.domain] || domainThemes[0];
    const dName = labels[region.domain];
    const {viewBox, extrudeDy} = computePathViewBox(region.path);
    const globalIdx = Math.max(1, orderedRegions().findIndex(r => r.adcode === adcode) + 1);
    const multiCount = modalState.adcodes.length;

    const switcherMarkup = multiCount > 1 ? `<div class="region-modal-switcher" role="tablist" aria-label="切换已解锁地区">
      ${modalState.adcodes.map((code, i) => {
        const item = chinaProvinceMapData.regions.find(r => r.adcode === code);
        if (!item) return "";
        return `<button type="button" class="region-switch-pill" role="tab" data-modal-pick="${i}"
          aria-selected="${i === modalState.activeIndex}">${safeHtml(item.shortName)}</button>`;
      }).join("")}
    </div>` : "";

    dialog.innerHTML = `<article class="region-modal-card" style="--r-accent:${theme.accent};--r-soft:${theme.soft}">
      <header class="region-modal-hero">
        <div class="region-hero-copy">
          <div class="region-kicker-row">
            <span class="region-kicker">${modalState.isNewUnlock ? `✦ 点亮新拼图 · 第 ${globalIdx} / 34 块` : `✦ 地区风物志 · 第 ${globalIdx} / 34 块`}</span>
            ${modalState.isNewUnlock && multiCount > 1 ? `<span class="region-multi-badge">本次新解锁 ${multiCount} 个地区</span>` : ""}
          </div>
          <div class="region-title-row">
            <span class="region-seal" aria-hidden="true">${safeHtml(story.seal)}</span>
            <div>
              <h3 id="region-modal-title">${safeHtml(region.name)}</h3>
              <p class="region-tagline"><span class="region-type-tag">${safeHtml(region.type)}</span>${safeHtml(story.tagline)} · ${safeHtml(dName)}板块</p>
            </div>
          </div>
        </div>
        <div class="region-hero-preview" aria-hidden="true">
          <svg class="region-mini-svg" viewBox="${viewBox}">
            <defs>
              <linearGradient id="region-mini-top" x1="12%" y1="0%" x2="88%" y2="100%">
                <stop offset="0%" stop-color="${theme.gradTop}"/>
                <stop offset="55%" stop-color="${theme.gradMid}"/>
                <stop offset="100%" stop-color="${theme.gradBot}"/>
              </linearGradient>
            </defs>
            <path d="${region.path}" fill="${theme.wall}" opacity="0.28" transform="translate(${(extrudeDy * 0.45).toFixed(2)}, ${(extrudeDy * 1.45).toFixed(2)})" fill-rule="evenodd"/>
            <path d="${region.path}" fill="${theme.wall}" transform="translate(0, ${extrudeDy})" fill-rule="evenodd"/>
            <path d="${region.path}" fill="url(#region-mini-top)" stroke="#fffaf2" stroke-width="0.8" vector-effect="non-scaling-stroke" fill-rule="evenodd"/>
          </svg>
        </div>
        <button type="button" class="region-modal-close" data-modal-close aria-label="关闭地区介绍">×</button>
      </header>
      ${switcherMarkup}
      <div class="region-modal-body">
        <section class="region-story-box">
          <h4><span aria-hidden="true">🍜</span> 当地美食</h4>
          <ul class="region-food-tags">
            ${story.foods.map(food => `<li>${safeHtml(food)}</li>`).join("")}
          </ul>
          <p>${safeHtml(story.foodStory)}</p>
        </section>
        <section class="region-story-box">
          <h4><span aria-hidden="true">🏮</span> 风土人情</h4>
          <p>${safeHtml(story.customsStory)}</p>
          <p class="region-landmarks"><strong>名胜地标</strong> ${safeHtml(story.landmarks)}</p>
        </section>
      </div>
      <div class="region-tax-note">
        <span class="tax-note-badge">⚖︎ 税韵风华</span>
        <p>${safeHtml(story.taxLink)}</p>
      </div>
      <footer class="region-modal-foot">
        <div class="region-modal-nav">
          <button type="button" class="region-nav-btn" data-modal-nav="-1" ${multiCount <= 1 ? "disabled" : ""}>← 上一个</button>
          <span class="region-nav-count">${modalState.activeIndex + 1} / ${multiCount}</span>
          <button type="button" class="region-nav-btn" data-modal-nav="1" ${multiCount <= 1 ? "disabled" : ""}>下一个 →</button>
        </div>
        <div class="region-modal-actions">
          <a class="region-go-link" href="${base + links[region.domain]}">前往${dName} →</a>
          <button type="button" class="region-confirm-btn" data-modal-close autofocus>${modalState.isNewUnlock ? "收下这份风物志" : "关闭"}</button>
        </div>
      </footer>
    </article>`;
  }

  function openRegionModal({adcodes, activeIndex = 0, isNewUnlock = false}) {
    if (!Array.isArray(adcodes) || !adcodes.length) return;
    if (typeof chinaProvinceMapData === "undefined" || typeof chinaRegionStories === "undefined") return;
    modalState.adcodes = adcodes;
    modalState.activeIndex = Math.max(0, Math.min(activeIndex, adcodes.length - 1));
    modalState.isNewUnlock = Boolean(isNewUnlock);
    const dialog = ensureRegionDialog();
    renderRegionModalBody();
    if (!dialog.open) dialog.showModal();
  }

  function updateInspector(section, litSet) {
    const box = section.querySelector("[data-tax-inspector]");
    if (!box || typeof chinaProvinceMapData === "undefined" || !chinaProvinceMapData?.regions) return;
    const currentCode = activeAdcode();
    const region = chinaProvinceMapData.regions.find(r => r.adcode === currentCode)
      || chinaProvinceMapData.regions.find(r => r.adcode === "430000")
      || chinaProvinceMapData.regions[0];
    if (!region) return;
    const isLit = uiState.demoMap || litSet.has(region.adcode);
    const dName = labels[region.domain];
    const dTotal = chinaProvinceMapData.domains[region.domain].count;
    const statusText = uiState.demoMap
      ? `演示预览已点亮 ✓（点击拼图块可查看美食与风土人情）`
      : isLit
        ? `已点亮 ✓（点击拼图块或右侧按钮查看美食风物志）`
        : `🔒 点亮后解锁当地美食与风土人情 · ${domainHints[region.domain]}（第 ${region.order} / ${dTotal} 块）`;

    box.innerHTML = `
      <div class="inspector-main">
        <span class="inspector-type">${safeHtml(region.type)}</span>
        <strong class="inspector-name">${safeHtml(region.name)}${region.isHome ? " · 本校驻地" : ""}</strong>
        <span class="inspector-domain" style="--d-color:${domainColors[region.domain]}">${dName}</span>
        <span class="inspector-status${isLit ? " is-lit" : ""}">${safeHtml(statusText)}</span>
      </div>
      <div class="inspector-actions">
        ${isLit ? `<button type="button" class="inspector-story-btn" data-open-story="${region.adcode}">风物志 ✦</button>` : ""}
        <a class="inspector-link" href="${base + links[region.domain]}">前往${dName} →</a>
      </div>
    `;
  }

  function refreshMap(section, puzzle) {
    const stage = section.querySelector("[data-tax-map-stage]");
    if (!stage || typeof chinaProvinceMapData === "undefined") return;

    const domainLit = uiState.demoMap
      ? chinaProvinceMapData.domains.map(d => d.count)
      : puzzle.domainLit;
    const litSet = computeLitSet(domainLit);
    const totalLit = uiState.demoMap ? 34 : puzzle.litCount;

    const countEl = section.querySelector("[data-tax-piece-count]");
    if (countEl) {
      countEl.textContent = uiState.demoMap ? `34 / 34 块（演示中）` : `${totalLit} / 34 块`;
    }

    stage.classList.toggle("is-3d", uiState.view3D);
    stage.classList.toggle("is-flat", !uiState.view3D);
    stage.classList.toggle("is-demo-active", uiState.demoMap);

    const viewBtn = section.querySelector("[data-map-view]");
    if (viewBtn) {
      viewBtn.setAttribute("aria-pressed", String(uiState.view3D));
      viewBtn.textContent = uiState.view3D ? "立体视角" : "平面俯视";
    }
    const demoBtn = section.querySelector("[data-map-demo]");
    if (demoBtn) {
      demoBtn.setAttribute("aria-pressed", String(uiState.demoMap));
      demoBtn.textContent = uiState.demoMap ? "退出演示" : "拼装演示";
    }

    section.querySelectorAll("[data-map-domain]").forEach(btn => {
      btn.setAttribute("aria-pressed", String(btn.dataset.mapDomain === uiState.activeDomain));
    });

    const filterDomain = uiState.activeDomain;
    const hasFilter = filterDomain !== "all";
    const currentCode = activeAdcode();

    section.querySelectorAll(".china-piece").forEach(el => {
      const code = el.dataset.adcode;
      const dom = el.dataset.domain;
      const isLit = litSet.has(code);
      const isSelected = code === currentCode;
      const isDimmed = hasFilter && dom !== filterDomain;
      el.classList.toggle("is-lit", isLit);
      el.classList.toggle("is-selected", isSelected);
      el.classList.toggle("is-dimmed", isDimmed);
    });

    section.querySelectorAll(".china-label-group").forEach(el => {
      const code = el.dataset.labelAdcode;
      const dom = el.dataset.domain;
      el.classList.toggle("is-lit", litSet.has(code));
      el.classList.toggle("is-selected", code === currentCode);
      el.classList.toggle("is-dimmed", hasFilter && dom !== filterDomain);
    });

    section.querySelectorAll(".china-medallion").forEach(el => {
      const code = el.dataset.medallionAdcode;
      const dom = el.dataset.domain;
      el.classList.toggle("is-lit", litSet.has(code));
      el.classList.toggle("is-selected", code === currentCode);
      el.classList.toggle("is-dimmed", hasFilter && dom !== filterDomain);
    });

    section.querySelectorAll(".scs-land").forEach(el => {
      const code = el.dataset.scsAdcode;
      el.classList.toggle("is-lit", litSet.has(code));
    });

    // If user hasn't manually clicked a lit piece yet and default 430000 was just lit, keep or highlight cleanly
    updateInspector(section, litSet);
    uiState.lastLitSet = litSet;
  }

  // ---- Temperature / Thermal Learning Frequency Chart ----
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function hexToRgb(hex) {
    const clean = hex.replace("#", "");
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16)
    ];
  }

  function tempColor(ratio) {
    const stops = [
      [0.0, "#8eb8d9"],
      [0.32, "#f3c76b"],
      [0.65, "#e46a42"],
      [1.0, "#9b1c34"]
    ];
    const r = Math.max(0, Math.min(1, ratio));
    for (let i = 0; i < stops.length - 1; i++) {
      const [t0, c0] = stops[i];
      const [t1, c1] = stops[i + 1];
      if (r <= t1) {
        const local = (r - t0) / Math.max(1e-6, t1 - t0);
        const rgb0 = hexToRgb(c0);
        const rgb1 = hexToRgb(c1);
        const cr = Math.round(lerp(rgb0[0], rgb1[0], local));
        const cg = Math.round(lerp(rgb0[1], rgb1[1], local));
        const cb = Math.round(lerp(rgb0[2], rgb1[2], local));
        return `rgb(${cr},${cg},${cb})`;
      }
    }
    return stops[stops.length - 1][1];
  }

  function tempTierLabel(count, maxRef) {
    if (count <= 0) return "静息";
    const ratio = count / Math.max(1, maxRef);
    if (ratio < 0.25) return "微凉起步";
    if (ratio < 0.55) return "温热推进";
    if (ratio < 0.82) return "活跃升温";
    return "高频火热";
  }

  // Fritsch-Carlson Monotone Cubic Hermite Spline (zero overshoot/undershoot below y=0)
  function monotonePath(coords, minY, maxY) {
    const n = coords.length;
    if (n === 0) return "";
    if (n === 1) return `M${coords[0].x.toFixed(1)},${coords[0].y.toFixed(1)}`;
    const d = new Array(n - 1);
    const m = new Array(n);
    for (let i = 0; i < n - 1; i++) {
      const dx = Math.max(1e-6, coords[i + 1].x - coords[i].x);
      d[i] = (coords[i + 1].y - coords[i].y) / dx;
    }
    m[0] = d[0];
    m[n - 1] = d[n - 2];
    for (let i = 1; i < n - 1; i++) {
      if (d[i - 1] * d[i] <= 0) m[i] = 0;
      else m[i] = (d[i - 1] + d[i]) * 0.5;
    }
    for (let i = 0; i < n - 1; i++) {
      if (Math.abs(d[i]) < 1e-9) {
        m[i] = 0;
        m[i + 1] = 0;
      } else {
        const a = m[i] / d[i];
        const b = m[i + 1] / d[i];
        const sq = a * a + b * b;
        if (sq > 9) {
          const tau = 3 / Math.sqrt(sq);
          m[i] = tau * a * d[i];
          m[i + 1] = tau * b * d[i];
        }
      }
    }
    const clampY = y => Math.max(minY, Math.min(maxY, y));
    let path = `M${coords[0].x.toFixed(1)},${coords[0].y.toFixed(1)}`;
    for (let i = 0; i < n - 1; i++) {
      const dx = (coords[i + 1].x - coords[i].x) / 3;
      const c1x = coords[i].x + dx;
      const c1y = clampY(coords[i].y + m[i] * dx);
      const c2x = coords[i + 1].x - dx;
      const c2y = clampY(coords[i + 1].y - m[i + 1] * dx);
      path += ` C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${coords[i + 1].x.toFixed(1)},${coords[i + 1].y.toFixed(1)}`;
    }
    return path;
  }

  function buildDemoTempSeries(range) {
    if (range === "24h") {
      const vals = [1, 0, 0, 0, 0, 0, 1, 3, 6, 11, 14, 9, 4, 7, 13, 16, 12, 8, 10, 18, 22, 17, 9, 3];
      const points = vals.map((v, h) => {
        const hh = String(h).padStart(2, "0");
        return {
          key: `demo:${hh}`,
          label: `${hh}:00—${hh}:59（示例）`,
          shortLabel: h % 4 === 0 || h === 23 ? `${hh}时` : "",
          total: v,
          breakdown: {
            foundation: Math.round(v * 0.42),
            application: Math.round(v * 0.28),
            extension: Math.round(v * 0.12),
            practice: Math.round(v * 0.1),
            reading: Math.max(0, v - Math.round(v * 0.42) - Math.round(v * 0.28) - Math.round(v * 0.12) - Math.round(v * 0.1))
          }
        };
      });
      return {
        range,
        points,
        totalCount: vals.reduce((s, x) => s + x, 0),
        peak: 22,
        peakLabel: "20:00—20:59（示例）",
        activeDays: 1,
        streak: 1,
        hasRealData: true,
        isDemo: true
      };
    }

    const raw30 = [3, 6, 4, 9, 14, 11, 5, 2, 8, 15, 19, 13, 7, 4, 10, 16, 21, 18, 9, 6, 12, 24, 19, 14, 8, 11, 17, 26, 21, 15];
    const span = range === "30d" ? 30 : 14;
    const slice = raw30.slice(-span);
    const today = new Date();
    today.setHours(12, 0, 0, 0);
    const points = slice.map((v, i) => {
      const d = new Date(today);
      d.setDate(today.getDate() - (span - 1 - i));
      const mm = d.getMonth() + 1;
      const dd = d.getDate();
      const showTick = span === 14
        ? (i === span - 1 || (i % 3 === 0 && i <= span - 4))
        : (i === span - 1 || (i % 6 === 0 && i <= span - 5));
      return {
        key: `demo:${i}`,
        label: i === span - 1 ? `${mm}月${dd}日（今日示例）` : `${mm}月${dd}日（示例）`,
        shortLabel: i === span - 1 ? "今日" : (showTick ? `${mm}/${dd}` : ""),
        total: v,
        breakdown: {
          foundation: Math.round(v * 0.4),
          application: Math.round(v * 0.25),
          extension: Math.round(v * 0.12),
          practice: Math.round(v * 0.13),
          reading: Math.max(0, v - Math.round(v * 0.4) - Math.round(v * 0.25) - Math.round(v * 0.12) - Math.round(v * 0.13))
        }
      };
    });
    const peakPt = points.reduce((best, p) => (p.total > best.total ? p : best), points[0]);
    return {
      range,
      points,
      totalCount: points.reduce((s, p) => s + p.total, 0),
      peak: peakPt.total,
      peakLabel: peakPt.label,
      activeDays: points.filter(p => p.total > 0).length,
      streak: span,
      hasRealData: true,
      isDemo: true
    };
  }

  function updateTempReadout(section, series, idx, maxY) {
    const readout = section.querySelector("[data-tax-temp-readout]");
    if (!readout || !series.points.length) return;
    const targetIdx = idx !== null && idx >= 0 && idx < series.points.length
      ? idx
      : series.points.reduce((bestIdx, p, i, arr) => (p.total >= arr[bestIdx].total ? i : bestIdx), series.points.length - 1);
    const pt = series.points[targetIdx];
    const b = pt.breakdown || {};
    const parts = [];
    if (b.foundation) parts.push(`基础 ${b.foundation}`);
    if (b.application) parts.push(`综合 ${b.application}`);
    if (b.extension) parts.push(`拓展 ${b.extension}`);
    if (b.practice) parts.push(`实操 ${b.practice}`);
    if (b.reading) parts.push(`阅读 ${b.reading}`);
    const detailText = parts.length ? `（${parts.join(" · ")}）` : "";
    const tier = tempTierLabel(pt.total, maxY);
    const ratio = pt.total / Math.max(1, maxY);
    const dotColor = pt.total > 0 ? tempColor(ratio) : "#8eb8d9";

    readout.innerHTML = `
      <span class="readout-dot" style="background:${dotColor}" aria-hidden="true"></span>
      <strong>${safeHtml(pt.label)}</strong>
      <span class="readout-val">${pt.total} 次学习${safeHtml(detailText)}</span>
      <span class="readout-tier">${tier}</span>
    `;
  }

  function refreshTempChart(section) {
    const wrap = section.querySelector("[data-tax-temp-chart]");
    if (!wrap) return;
    const isDemo = uiState.tempDemo || uiState.demoMap;
    const series = isDemo
      ? buildDemoTempSeries(uiState.tempRange)
      : (typeof taxProgress.activitySeries === "function"
          ? taxProgress.activitySeries(uiState.tempRange)
          : buildDemoTempSeries(uiState.tempRange));

    section.querySelectorAll("[data-temp-range]").forEach(btn => {
      btn.setAttribute("aria-pressed", String(btn.dataset.tempRange === uiState.tempRange));
    });
    const demoBtn = section.querySelector("[data-temp-demo]");
    if (demoBtn) {
      demoBtn.setAttribute("aria-pressed", String(isDemo));
      demoBtn.textContent = isDemo ? "关闭示例" : "示例波形";
    }

    const badgeEl = section.querySelector("[data-tax-temp-badge]");
    if (badgeEl) {
      badgeEl.textContent = isDemo ? "演示波形（不影响真实数据）" : (series.hasRealData ? "实时学习日志" : "待记录 · 参考节律");
      badgeEl.classList.toggle("is-demo", isDemo);
      badgeEl.classList.toggle("is-live", !isDemo && series.hasRealData);
    }

    const kpisEl = section.querySelector("[data-tax-temp-kpis]");
    if (kpisEl) {
      kpisEl.innerHTML = `
        <span>周期总计 <strong>${series.totalCount}</strong> 次</span>
        <span>单${uiState.tempRange === "24h" ? "时" : "日"}峰值 <strong>${series.peak}</strong> 次</span>
        <span>活跃 <strong>${series.activeDays}</strong> 天 · 连续 <strong>${series.streak}</strong> 天</span>
      `;
    }

    const pts = series.points;
    const W = 540, H = 226, padL = 42, padR = 16, padT = 24, padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const plotBottom = padT + plotH;
    const rawMax = Math.max(...pts.map(p => p.total), 0);
    const maxY = Math.max(4, Math.ceil(rawMax * 1.2 / 2) * 2);

    const coords = pts.map((p, i) => {
      const x = padL + (pts.length <= 1 ? plotW / 2 : (i / (pts.length - 1)) * plotW);
      const y = plotBottom - (p.total / maxY) * plotH;
      return {...p, x, y};
    });

    const linePath = monotonePath(coords, padT, plotBottom);
    const areaPath = coords.length
      ? `${linePath} L${coords[coords.length - 1].x.toFixed(1)},${plotBottom.toFixed(1)} L${coords[0].x.toFixed(1)},${plotBottom.toFixed(1)} Z`
      : "";

    // Faint reference rhythm when user hasn't accumulated real activity yet
    const ghostVals = pts.map((_, i) => Math.round((Math.sin(i * 0.72) * 0.45 + 0.55) * maxY * 0.65));
    const ghostCoords = pts.map((p, i) => ({
      x: coords[i].x,
      y: plotBottom - (ghostVals[i] / maxY) * plotH
    }));
    const ghostLine = !isDemo && !series.hasRealData ? monotonePath(ghostCoords, padT, plotBottom) : "";
    const ghostArea = ghostLine
      ? `${ghostLine} L${ghostCoords[ghostCoords.length - 1].x.toFixed(1)},${plotBottom.toFixed(1)} L${ghostCoords[0].x.toFixed(1)},${plotBottom.toFixed(1)} Z`
      : "";

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map(r => ({
      val: Math.round(maxY * r),
      y: +(plotBottom - r * plotH).toFixed(1)
    }));

    const bandW = pts.length > 1 ? plotW / (pts.length - 1) : plotW;
    const heatBands = coords.map((c, i) => {
      const bx = Math.max(padL, c.x - bandW * 0.55);
      const bw = Math.min(padL + plotW - bx, bandW * 1.1);
      const color = tempColor(c.total / maxY);
      return `<rect x="${bx.toFixed(1)}" y="${padT}" width="${Math.max(4, bw).toFixed(1)}" height="${plotH}" fill="${color}" opacity="${c.total > 0 ? 0.76 : 0.16}"/>`;
    }).join("");

    const defaultActive = pts.reduce((bestIdx, p, i, arr) => (p.total >= arr[bestIdx].total ? i : bestIdx), pts.length - 1);
    const activeIdx = uiState.hoverTempIdx !== null && uiState.hoverTempIdx < coords.length
      ? uiState.hoverTempIdx
      : defaultActive;
    const activeCoord = coords[activeIdx];

    wrap.innerHTML = `<svg class="tax-temp-svg" viewBox="0 0 ${W} ${H}" role="img"
      aria-label="学习频率温度图，横轴为时间，纵轴为学习次数">
      <defs>
        <clipPath id="tax-temp-area-clip">
          <path d="${areaPath}"/>
        </clipPath>
        ${ghostArea ? `<clipPath id="tax-temp-ghost-clip"><path d="${ghostArea}"/></clipPath>` : ""}
        <filter id="tax-temp-heat-blur" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="9"/>
        </filter>
        <linearGradient id="tax-temp-vertical-fade" x1="0" y1="${padT}" x2="0" y2="${plotBottom}" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0"/>
          <stop offset="100%" stop-color="#fffaf5" stop-opacity="0.72"/>
        </linearGradient>
        <linearGradient id="tax-temp-stroke-grad" x1="0" y1="${padT}" x2="0" y2="${plotBottom}" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#9b1c34"/>
          <stop offset="35%" stop-color="#e46840"/>
          <stop offset="68%" stop-color="#ebb44c"/>
          <stop offset="100%" stop-color="#6597bd"/>
        </linearGradient>
        <linearGradient id="tax-temp-ghost-grad" x1="0" y1="${padT}" x2="0" y2="${plotBottom}" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#d66c55" stop-opacity="0.22"/>
          <stop offset="100%" stop-color="#8eb8d9" stop-opacity="0.05"/>
        </linearGradient>
      </defs>

      <text x="6" y="13" class="temp-axis-title">学习次数</text>
      <text x="${W - padR}" y="${H - 6}" text-anchor="end" class="temp-axis-title">时间轴</text>

      ${yTicks.map(t => `
        <line x1="${padL}" y1="${t.y}" x2="${W - padR}" y2="${t.y}" stroke="${t.val === 0 ? "#cfbab4" : "#ece0db"}"
          stroke-dasharray="${t.val === 0 ? "none" : "3 4"}"/>
        <text x="${padL - 7}" y="${t.y + 3.5}" text-anchor="end" class="temp-axis-tick">${t.val}</text>
      `).join("")}

      ${ghostArea ? `
        <path d="${ghostArea}" fill="url(#tax-temp-ghost-grad)"/>
        <path d="${ghostLine}" fill="none" stroke="#c9857d" stroke-opacity="0.38" stroke-width="1.6" stroke-dasharray="4 4"/>
      ` : ""}

      <g clip-path="url(#tax-temp-area-clip)">
        <g filter="url(#tax-temp-heat-blur)">${heatBands}</g>
        <rect x="${padL}" y="${padT}" width="${plotW}" height="${plotH}" fill="url(#tax-temp-vertical-fade)"/>
      </g>

      <path d="${linePath}" fill="none" stroke="url(#tax-temp-stroke-grad)" stroke-opacity="0.22" stroke-width="6.5" stroke-linecap="round"/>
      <path d="${linePath}" fill="none" stroke="url(#tax-temp-stroke-grad)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>

      ${activeCoord ? `
        <line class="temp-crosshair" x1="${activeCoord.x.toFixed(1)}" y1="${padT}" x2="${activeCoord.x.toFixed(1)}" y2="${plotBottom}"
          stroke="#8e2938" stroke-opacity="0.45" stroke-dasharray="3 3"/>
      ` : ""}

      ${coords.map((c, i) => {
        const isCurrent = i === activeIdx;
        const fill = c.total > 0 ? tempColor(c.total / maxY) : "#a3c0d8";
        return `
          <circle class="temp-dot${isCurrent ? " is-active" : ""}" cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}"
            r="${isCurrent ? 4.8 : (c.total > 0 ? 3 : 2)}" fill="${fill}" stroke="#fffdfa" stroke-width="${isCurrent ? 2 : 1.2}"/>
          ${c.shortLabel ? `<text x="${c.x.toFixed(1)}" y="${plotBottom + 16}" text-anchor="middle" class="temp-axis-tick">${safeHtml(c.shortLabel)}</text>` : ""}
        `;
      }).join("")}

      ${coords.map((c, i) => {
        const sliceW = pts.length > 1 ? plotW / pts.length : plotW;
        const sx = Math.max(padL, c.x - sliceW * 0.5);
        return `<rect class="temp-hit" data-temp-idx="${i}" x="${sx.toFixed(1)}" y="${padT}" width="${sliceW.toFixed(1)}" height="${plotH}"
          fill="transparent" tabindex="0" aria-label="${safeHtml(c.label)}：${c.total} 次学习"/>`;
      }).join("")}
    </svg>`;

    updateTempReadout(section, series, activeIdx, maxY);

    wrap._tempMeta = {series, maxY};
  }

  function refresh() {
    const section = document.querySelector(".tax-portrait");
    if (!section) return;
    const {results, completed, reading, formal, targets, demoReading} = taxProgress.snapshot();
    const puzzle = typeof taxProgress.puzzleStats === "function"
      ? taxProgress.puzzleStats()
      : {totalPieces: 34, domainTotals: [12, 9, 7, 6], domainLit: completed.map((c, i) => c ? [12, 9, 7, 6][i] : 0), litCount: 0};

    const sum = name => results.reduce((total, result) => total + result[name], 0);
    section.querySelector("[data-tax-mode]").value = formal ? "formal" : "demo";
    section.querySelector("[data-tax-summary]").textContent =
      `累计练习 ${sum("count")} 题 · 累计答错或自评待复习 ${sum("wrong")} 次 · 阅读 ${duration(reading)}`;

    const progressByArea = results.map((result, i) =>
      formal ? Math.min(1, result.count / targets[i]) : Number(completed[i]));
    progressByArea.push(Math.min(1, reading / (formal ? targets[3] : demoReading)));
    const average = progressByArea.reduce((total, progress) => total + progress, 0) / completed.length;
    const percent = completed.every(Boolean) ? 100 : Math.min(99, Math.floor(average * 100));

    section.querySelector("[data-tax-progress-bar]").value = percent;
    section.querySelector("[data-tax-progress-percent]").textContent = `${percent}%`;
    section.querySelector("#tax-learning-progress-count").textContent =
      `${formal ? "正式目标" : "演示模式"} · ${puzzle.litCount} / 34 块拼图（${completed.filter(Boolean).length} / 4 个板块已达标）`;
    section.querySelector("[data-tax-rules]").textContent = formal
      ? "正式目标：按题库与阅读进度逐步点亮全部 34 块省级拼图（阅读须超过 3 小时）。"
      : "演示模式：完成一次基础闯关，综合与拓展各完成一道自评达标题，再前台阅读 30 秒即可集齐 34 块。";

    const domainCaps = puzzle.domainTotals;
    const effectiveDomainLit = uiState.demoMap ? domainCaps : puzzle.domainLit;
    section.querySelectorAll("[data-tax-goal]").forEach((element, i) => {
      const progress = i < 3 ? (formal ? `${results[i].count} / ${targets[i]} 题` : `${results[i].count} 题已做`)
        : `${duration(reading)} / ${formal ? "3 小时" : duration(demoReading)}`;
      const litNum = effectiveDomainLit[i] || 0;
      element.textContent = `${progress} · ${litNum} / ${domainCaps[i]} 块`;
    });

    const scores = results.map(({correct, graded}) => graded ? Math.round(correct / graded * 100) : 0);
    scores.push(Math.min(100, Math.round(reading / targets[3] * 100)));
    section.querySelector("[data-tax-radar]").setAttribute("points", points(scores));
    const axes = ["理论掌握", "综合应用", "拓展迁移", "阅读投入"];
    section.querySelector("[data-tax-scores]").innerHTML = axes.map((label, i) =>
      `<li><span>${label}</span><strong>${i < 3 && !results[i].graded ? "待作答" : scores[i] + "%"}</strong></li>`).join("");

    refreshMap(section, puzzle);
    refreshTempChart(section);

    if (!uiState.demoMap && !document.hidden && typeof chinaProvinceMapData !== "undefined"
      && typeof chinaRegionStories !== "undefined" && typeof taxProgress.getSeenUnlocks === "function") {
      const litSet = computeLitSet(puzzle.domainLit);
      const litOrdered = orderedRegions().map(r => r.adcode).filter(code => litSet.has(code));
      const seen = new Set(taxProgress.getSeenUnlocks(formal));
      const newlyUnlocked = litOrdered.filter(code => !seen.has(code));
      if (newlyUnlocked.length > 0) {
        taxProgress.markUnlocksSeen(newlyUnlocked, formal);
        uiState.pinnedAdcode = newlyUnlocked[0];
        uiState.hoveredAdcode = null;
        refreshMap(section, puzzle);
        pulseUnlockedPieces(section, newlyUnlocked);
        const launch = () => openRegionModal({adcodes: newlyUnlocked, activeIndex: 0, isNewUnlock: true});
        const congrats = document.querySelector("dialog.tax-congratulations[open]");
        if (congrats) congrats.addEventListener("close", launch, {once: true});
        else requestAnimationFrame(launch);
      }
    }

    if (taxProgress.moduleStats) {
      const modStats = taxProgress.moduleStats();
      for (const box of document.querySelectorAll(".tax-law-modules [data-tax-module-progress]")) {
        const entry = modStats[box.dataset.taxModuleProgress];
        if (!entry) continue;
        const label = box.querySelector(".tax-module-count");
        const bar = box.querySelector("progress");
        if (label) label.textContent = `本模块一共 ${entry.total} 题，已完成 ${entry.done} 题`;
        if (bar) {
          bar.max = entry.total;
          bar.value = entry.done;
        }
      }
    }
  }

  function duration(seconds) {
    const whole = Math.floor(seconds);
    const hours = Math.floor(whole / 3600);
    const minutes = Math.floor(whole / 60) % 60;
    return hours ? `${hours} 小时 ${minutes} 分` : minutes ? `${minutes} 分 ${whole % 60} 秒` : `${whole} 秒`;
  }

  function pulseUnlockedPieces(section, adcodes) {
    const set = new Set(adcodes);
    const targets = [];
    section.querySelectorAll(".china-piece, .china-medallion").forEach(el => {
      const code = el.dataset.adcode || el.dataset.medallionAdcode;
      if (set.has(code)) {
        el.classList.add("is-just-unlocked");
        targets.push(el);
      }
    });
    if (targets.length) {
      setTimeout(() => {
        targets.forEach(el => el.classList.remove("is-just-unlocked"));
      }, 1900);
    }
  }

  function openStoryForProvince(adcode) {
    if (!adcode || typeof chinaRegionStories === "undefined") return;
    const isLit = uiState.demoMap || uiState.lastLitSet.has(adcode);
    if (!isLit) return;
    const allLit = orderedRegions()
      .map(r => r.adcode)
      .filter(code => uiState.demoMap || uiState.lastLitSet.has(code));
    if (!allLit.length) return;
    const idx = Math.max(0, allLit.indexOf(adcode));
    openRegionModal({adcodes: allLit, activeIndex: idx, isNewUnlock: false});
  }

  function updateMapStateOnly(section) {
    const puzzle = typeof taxProgress.puzzleStats === "function"
      ? taxProgress.puzzleStats()
      : {domainTotals: [12, 9, 7, 6], domainLit: [0, 0, 0, 0], litCount: 0};
    refreshMap(section, puzzle);
  }

  function pinProvince(adcode, section) {
    if (!adcode) return;
    uiState.pinnedAdcode = adcode;
    uiState.hoveredAdcode = null;
    updateMapStateOnly(section);
  }

  function hoverProvince(adcode, section) {
    if (uiState.hoveredAdcode === adcode) return;
    uiState.hoveredAdcode = adcode;
    updateMapStateOnly(section);
  }

  function handleTempInspect(target, section) {
    const idx = Number(target.dataset.tempIdx);
    if (!Number.isFinite(idx)) return;
    if (uiState.hoverTempIdx === idx) return;
    uiState.hoverTempIdx = idx;
    const wrap = section.querySelector("[data-tax-temp-chart]");
    const svg = wrap?.querySelector(".tax-temp-svg");
    if (!svg || !wrap?._tempMeta) return;
    const {series, maxY} = wrap._tempMeta;
    const dots = svg.querySelectorAll(".temp-dot");
    dots.forEach((dot, i) => {
      dot.classList.toggle("is-active", i === idx);
      dot.setAttribute("r", i === idx ? "4.8" : (series.points[i]?.total > 0 ? "3" : "2"));
      dot.setAttribute("stroke-width", i === idx ? "2" : "1.2");
    });
    const activeDot = dots[idx];
    const line = svg.querySelector(".temp-crosshair");
    if (activeDot && line) {
      const cx = activeDot.getAttribute("cx");
      line.setAttribute("x1", cx);
      line.setAttribute("x2", cx);
    }
    updateTempReadout(section, series, idx, maxY);
  }

  const watchedKeys = new Set([
    taxProgress.key,
    "hongxin:tax-application:v1",
    "hongxin:tax-application-practice:v1",
    "hongxin:tax-practice:v1"
  ]);

  document.addEventListener("change", event => {
    if (event.target.matches("[data-tax-mode]")) taxProgress.setFormal(event.target.value === "formal");
  });

  document.addEventListener("click", event => {
    const section = event.target.closest(".tax-portrait");
    if (!section) return;

    const domainBtn = event.target.closest("[data-map-domain]");
    if (domainBtn) {
      uiState.activeDomain = domainBtn.dataset.mapDomain;
      if (uiState.activeDomain !== "all" && typeof chinaProvinceMapData !== "undefined") {
        const firstInDomain = chinaProvinceMapData.regions.find(r => String(r.domain) === uiState.activeDomain && r.order === 1);
        if (firstInDomain) {
          uiState.pinnedAdcode = firstInDomain.adcode;
          uiState.hoveredAdcode = null;
        }
      }
      refresh();
      return;
    }

    if (event.target.closest("[data-map-view]")) {
      uiState.view3D = !uiState.view3D;
      refresh();
      return;
    }

    if (event.target.closest("[data-map-demo]")) {
      uiState.demoMap = !uiState.demoMap;
      uiState.hoverTempIdx = null;
      refresh();
      return;
    }

    const storyBtn = event.target.closest("[data-open-story]");
    if (storyBtn) {
      openStoryForProvince(storyBtn.dataset.openStory);
      return;
    }

    const piece = event.target.closest("[data-adcode], [data-medallion-adcode]");
    if (piece) {
      const code = piece.dataset.adcode || piece.dataset.medallionAdcode;
      pinProvince(code, section);
      openStoryForProvince(code);
      return;
    }

    const rangeBtn = event.target.closest("[data-temp-range]");
    if (rangeBtn) {
      uiState.tempRange = rangeBtn.dataset.tempRange;
      uiState.hoverTempIdx = null;
      refreshTempChart(section);
      return;
    }

    if (event.target.closest("[data-temp-demo]")) {
      if (uiState.demoMap) {
        uiState.demoMap = false;
        uiState.tempDemo = false;
      } else {
        uiState.tempDemo = !uiState.tempDemo;
      }
      uiState.hoverTempIdx = null;
      refresh();
    }
  });

  document.addEventListener("keydown", event => {
    if (event.key !== "Enter" && event.key !== " ") return;
    const piece = event.target.closest?.(".tax-portrait [data-adcode], .tax-portrait [data-medallion-adcode]");
    if (!piece) return;
    event.preventDefault();
    const section = piece.closest(".tax-portrait");
    const code = piece.dataset.adcode || piece.dataset.medallionAdcode;
    pinProvince(code, section);
    openStoryForProvince(code);
  });

  document.addEventListener("pointerover", event => {
    const section = event.target.closest?.(".tax-portrait");
    if (!section) return;
    const piece = event.target.closest("[data-adcode], [data-medallion-adcode]");
    if (piece) {
      hoverProvince(piece.dataset.adcode || piece.dataset.medallionAdcode, section);
      return;
    }
    const tempHit = event.target.closest("[data-temp-idx]");
    if (tempHit) handleTempInspect(tempHit, section);
  });

  document.addEventListener("focusin", event => {
    const section = event.target.closest?.(".tax-portrait");
    if (!section) return;
    const piece = event.target.closest("[data-adcode], [data-medallion-adcode]");
    if (piece) {
      pinProvince(piece.dataset.adcode || piece.dataset.medallionAdcode, section);
      return;
    }
    const tempHit = event.target.closest("[data-temp-idx]");
    if (tempHit) handleTempInspect(tempHit, section);
  });

  const reduceMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  document.addEventListener("pointermove", event => {
    if (reduceMotion()) return;
    const stage = event.target.closest?.("[data-tax-map-stage].is-3d");
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    stage.style.setProperty("--tilt-y", `${(nx * 2.8).toFixed(2)}deg`);
    stage.style.setProperty("--tilt-x", `${(13 - ny * 2.4).toFixed(2)}deg`);
  });

  document.addEventListener("pointerout", event => {
    const stage = event.target.closest?.("[data-tax-map-stage]");
    if (stage && !stage.contains(event.relatedTarget)) {
      stage.style.removeProperty("--tilt-x");
      stage.style.removeProperty("--tilt-y");
      const section = stage.closest(".tax-portrait");
      if (section && uiState.hoveredAdcode !== null) hoverProvince(null, section);
    }
  });

  window.addEventListener("tax-progress", refresh);
  window.addEventListener("pageshow", refresh);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) refresh(); });
  window.addEventListener("storage", event => { if (!event.key || watchedKeys.has(event.key)) refresh(); });

  return {lead, markup, refresh};
})();
