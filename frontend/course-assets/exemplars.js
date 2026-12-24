// 主菜单「典型人物」交互模块：筛选、搜索、卡片与生平事迹详情弹窗
(() => {
  const esc = value => String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

  window.startExemplars = function startExemplars(openModal) {
    const root = document.getElementById("exemplars-root");
    if (!root || typeof taxExemplars === "undefined") return;

    const categories = [
      { key: "全部", label: `全部（${taxExemplars.length}）` },
      { key: "管理类", label: `管理类（${taxExemplars.filter(x => x.category === "管理类").length}）` },
      { key: "财务类", label: `财务类（${taxExemplars.filter(x => x.category === "财务类").length}）` },
      { key: "会计类", label: `会计类（${taxExemplars.filter(x => x.category === "会计类").length}）` }
    ];
    const eras = ["全部时期", "古代先贤", "近现代先驱", "当代楷模"];

    const state = { category: "全部", era: "全部时期", keyword: "" };

    root.innerHTML = `
      <div class="exemplars-summary-strip" role="region" aria-label="典型人物总览">
        <div class="ex-kpi"><strong>${taxExemplars.length} 位</strong><span>古今经管财会楷模</span></div>
        <div class="ex-kpi"><strong>管理 · 财务 · 会计</strong><span>三大专业学科谱系（各 6 位）</span></div>
        <div class="ex-kpi"><strong>先秦 → 当代</strong><span>从范蠡、桑弘羊到钱学森、葛家澍</span></div>
        <div class="ex-kpi"><strong>36 条</strong><span>直达外部权威百科与机构链接</span></div>
      </div>

      <div class="exemplars-toolbar">
        <div class="exemplars-filters" id="ex-cat-filters" role="group" aria-label="按学科类别筛选">
          ${categories.map(c => `<button type="button" class="pill-filter" data-ex-cat="${esc(c.key)}" aria-pressed="${c.key === state.category}">${esc(c.label)}</button>`).join("")}
        </div>
        <div class="exemplars-filters" id="ex-era-filters" role="group" aria-label="按历史时期筛选">
          ${eras.map(e => `<button type="button" class="pill-filter pill-filter-soft" data-ex-era="${esc(e)}" aria-pressed="${e === state.era}">${esc(e)}</button>`).join("")}
        </div>
        <div class="exemplars-search-row">
          <label class="visually-hidden" for="ex-search-input">搜索典型人物姓名、朝代、思想或关联课程</label>
          <input id="ex-search-input" type="search" placeholder="搜索人物、朝代、生平事迹或课程（如：范蠡、两条腿、立信、审计）">
          <span class="ex-match-hint" id="ex-match-hint" role="status"></span>
        </div>
      </div>

      <div class="exemplars-grid" id="ex-grid"></div>
    `;

    const grid = document.getElementById("ex-grid");
    const hint = document.getElementById("ex-match-hint");
    const searchInput = document.getElementById("ex-search-input");

    function filterItems() {
      const q = state.keyword.trim().toLowerCase();
      return taxExemplars.filter(item => {
        if (state.category !== "全部" && item.category !== state.category) return false;
        if (state.era !== "全部时期" && item.era !== state.era) return false;
        if (!q) return true;
        const hay = [
          item.name, item.title, item.category, item.era, item.dynasty,
          item.motto, item.summary, item.values, item.quote,
          ...(item.deeds || []), ...(item.courses || [])
        ].join(" ").toLowerCase();
        return hay.includes(q);
      });
    }

    function openDetail(item) {
      const html = `
        <article class="exemplar-detail-modal">
          <div class="ex-modal-hero">
            <span class="ex-seal ex-seal-lg" aria-hidden="true">${esc(item.seal)}</span>
            <div>
              <div class="ex-modal-tags">
                <span class="ex-badge ex-badge-cat">${esc(item.category)}</span>
                <span class="ex-badge ex-badge-era">${esc(item.era)} · ${esc(item.dynasty)}</span>
              </div>
              <p class="ex-modal-role">${esc(item.title)}</p>
              <p class="ex-modal-summary">${esc(item.summary)}</p>
            </div>
          </div>

          <blockquote class="ex-modal-quote">
            <span>典范名言 / 精神训条</span>
            <p>“${esc(item.quote)}”</p>
          </blockquote>

          <section class="ex-modal-sec">
            <h3>生平事迹与重要贡献</h3>
            <ul class="ex-deeds-list">
              ${(item.deeds || []).map(d => `<li>${esc(d)}</li>`).join("")}
            </ul>
          </section>

          <section class="ex-modal-sec ex-modal-values">
            <h3>课程思政映射与育人启示</h3>
            <p>${esc(item.values)}</p>
            <div class="ex-course-chips">
              ${(item.courses || []).map(c => `<span class="ex-course-chip">关联课程 · ${esc(c)}</span>`).join("")}
            </div>
          </section>

          <section class="ex-modal-sec">
            <h3>权威外部人物志与延伸阅读</h3>
            <div class="ex-external-links">
              ${(item.links || []).map(l => `<a class="ex-ext-btn" href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">${esc(l.label)} ↗</a>`).join("")}
            </div>
          </section>
        </article>
      `;
      if (typeof openModal === "function") {
        openModal(`${item.name} · ${item.category}典型人物`, html, true);
      }
    }

    function renderGrid() {
      const items = filterItems();
      hint.textContent = `当前匹配 ${items.length} / ${taxExemplars.length} 位人物`;
      if (!items.length) {
        grid.innerHTML = `<div class="exemplars-empty">
          <p>未找到符合当前筛选条件的典型人物。</p>
          <button type="button" class="pill-filter" id="ex-reset-btn">重置全部筛选</button>
        </div>`;
        document.getElementById("ex-reset-btn")?.addEventListener("click", () => {
          state.category = "全部";
          state.era = "全部时期";
          state.keyword = "";
          searchInput.value = "";
          syncButtons();
          renderGrid();
        });
        return;
      }

      grid.innerHTML = items.map(item => {
        const primaryLink = item.links?.[0];
        return `
          <article class="exemplar-card" data-exemplar="${esc(item.id)}">
            <div class="ex-card-top">
              <span class="ex-seal" aria-hidden="true">${esc(item.seal)}</span>
              <div class="ex-meta">
                <div class="ex-badges">
                  <span class="ex-badge ex-badge-cat">${esc(item.category)}</span>
                  <span class="ex-badge ex-badge-era">${esc(item.era)}</span>
                </div>
                <h3>${esc(item.name)} <small>${esc(item.dynasty)}</small></h3>
                <p class="ex-role">${esc(item.title)}</p>
              </div>
            </div>
            <p class="ex-motto">“${esc(item.motto)}”</p>
            <p class="ex-summary">${esc(item.summary)}</p>
            <div class="ex-course-chips">
              ${(item.courses || []).slice(0, 3).map(c => `<span class="ex-course-chip">${esc(c)}</span>`).join("")}
            </div>
            <div class="ex-card-actions">
              <button type="button" class="ex-btn-detail" data-ex-open="${esc(item.id)}">生平事迹与思政解读</button>
              ${primaryLink ? `<a class="ex-btn-link" href="${esc(primaryLink.url)}" target="_blank" rel="noopener noreferrer">人物百科 ↗</a>` : ""}
            </div>
          </article>
        `;
      }).join("");
    }

    function syncButtons() {
      root.querySelectorAll("[data-ex-cat]").forEach(btn => {
        btn.setAttribute("aria-pressed", String(btn.dataset.exCat === state.category));
      });
      root.querySelectorAll("[data-ex-era]").forEach(btn => {
        btn.setAttribute("aria-pressed", String(btn.dataset.exEra === state.era));
      });
    }

    root.addEventListener("click", event => {
      const catBtn = event.target.closest("[data-ex-cat]");
      if (catBtn) {
        state.category = catBtn.dataset.exCat;
        syncButtons();
        renderGrid();
        return;
      }
      const eraBtn = event.target.closest("[data-ex-era]");
      if (eraBtn) {
        state.era = eraBtn.dataset.exEra;
        syncButtons();
        renderGrid();
        return;
      }
      const openBtn = event.target.closest("[data-ex-open]");
      if (openBtn) {
        const found = taxExemplars.find(x => x.id === openBtn.dataset.exOpen);
        if (found) openDetail(found);
      }
    });

    searchInput.addEventListener("input", () => {
      state.keyword = searchInput.value;
      renderGrid();
    });

    renderGrid();
  };
})();
