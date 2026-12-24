(() => {
  const byId = id => document.getElementById(id);
  const kpiWrap = byId("violation-kpis");
  const categoriesWrap = byId("violation-categories");
  const list = byId("violation-list");
  const pane = byId("violation-detail");
  const searchInput = byId("violation-search");
  const severitySelect = byId("violation-severity");
  const filterHint = byId("violation-filter-hint");
  const prevBtn = byId("violation-prev");
  const nextBtn = byId("violation-next");
  const positionEl = byId("violation-position");

  const escape = value => String(value ?? "").replace(/[&<>"']/g, ch =>
    ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"})[ch]);

  const categoryMap = new Map(taxViolationCategories.map(cat => [cat.key, cat]));
  let activeCategory = "all";
  let activeCase = taxViolationCases[0];

  function searchBlob(item) {
    return [
      item.code,
      item.title,
      item.subject,
      item.period,
      item.issuer,
      item.penaltyHeadline,
      categoryMap.get(item.category)?.label || "",
      ...(item.taxTypes || []),
      item.facts,
      ...(item.methods || []),
      item.outcome,
      ...(item.legalBasis || []),
      item.redLine,
      item.compliantPath,
      item.discussionPrompt
    ].join(" ").toLowerCase();
  }

  const enriched = taxViolationCases.map(item => ({...item, _blob: searchBlob(item)}));

  function filteredCases() {
    const severity = severitySelect?.value || "all";
    const terms = (searchInput?.value || "").trim().toLowerCase().split(/\s+/).filter(Boolean);
    return enriched.filter(item => {
      if (activeCategory !== "all" && item.category !== activeCategory) return false;
      if (severity !== "all" && item.severity !== severity) return false;
      return terms.every(term => item._blob.includes(term));
    });
  }

  function renderKpis() {
    const criminalCount = enriched.filter(c => c.severity === "criminal").length;
    const majorCount = enriched.filter(c => c.severity === "major").length;
    const adminCount = enriched.filter(c => c.severity === "admin").length;
    kpiWrap.innerHTML = `
      <span class="violation-kpi"><strong>${enriched.length}</strong><span>公开曝光典型案例</span></span>
      <span class="violation-kpi"><strong>${criminalCount}</strong><span>涉刑事追责</span></span>
      <span class="violation-kpi"><strong>${majorCount}</strong><span>500 万元以上大额追缴</span></span>
      <span class="violation-kpi"><strong>${adminCount}</strong><span>行政处罚与失信惩戒</span></span>
      <span class="violation-kpi"><strong>${taxViolationCategories.length}</strong><span>高频违规专题类别</span></span>`;
  }

  function renderCategories() {
    const allCount = enriched.length;
    const pills = [
      {key: "all", label: "全部案例", count: allCount},
      ...taxViolationCategories.map(cat => ({
        key: cat.key,
        label: cat.label,
        count: enriched.filter(item => item.category === cat.key).length
      }))
    ];
    categoriesWrap.innerHTML = pills.map(pill => `
      <button type="button" data-cat="${escape(pill.key)}" aria-pressed="${String(activeCategory === pill.key)}">
        ${escape(pill.label)}<span class="practice-topic-count">（${pill.count}）</span>
      </button>`).join("");
  }

  function renderList(items) {
    if (filterHint) {
      const catLabel = activeCategory === "all" ? "全部类别" : (categoryMap.get(activeCategory)?.label || "");
      filterHint.textContent = `${catLabel} · 匹配 ${items.length} / ${enriched.length} 例`;
    }
    list.innerHTML = items.length ? items.map(item => `
      <li>
        <button type="button" data-case-id="${escape(item.id)}"${item.id === activeCase?.id ? ' aria-current="true"' : ""}>
          <span class="violation-item-meta">
            <span>${escape(item.code)} · ${escape(categoryMap.get(item.category)?.label || "")}</span>
            <span class="violation-badge severity-${escape(item.severity)}">${escape(item.severityLabel)}</span>
          </span>
          <strong>${escape(item.title)}</strong>
        </button>
      </li>`).join("")
      : '<li class="practice-empty">当前筛选条件下暂无案例，请清空关键词或切换类别与处罚级别。</li>';
  }

  function renderDetail(items, moveFocus = false) {
    if (!activeCase || !items.some(item => item.id === activeCase.id)) {
      activeCase = items[0] || null;
    }
    renderList(items);

    if (!activeCase) {
      positionEl.textContent = "0 / 0 案";
      prevBtn.disabled = true;
      nextBtn.disabled = true;
      pane.innerHTML = '<h3>没有匹配的案例</h3><p>请重置搜索关键词或切换“全部案例”查看完整 18 起官方通报案件。</p>';
      return;
    }

    const idx = items.indexOf(activeCase);
    positionEl.textContent = `当前列表第 ${idx + 1} / ${items.length} 案`;
    prevBtn.disabled = idx <= 0;
    nextBtn.disabled = idx < 0 || idx >= items.length - 1;
    prevBtn.dataset.jumpId = idx > 0 ? items[idx - 1].id : "";
    nextBtn.dataset.jumpId = idx >= 0 && idx < items.length - 1 ? items[idx + 1].id : "";

    const cat = categoryMap.get(activeCase.category);
    pane.innerHTML = `
      <div class="violation-detail-head">
        <span class="violation-badge severity-${escape(activeCase.severity)}">${escape(activeCase.severityLabel)}</span>
        <span class="violation-cat-pill">${escape(cat?.label || "")}</span>
        <span class="violation-period">${escape(activeCase.code)} · ${escape(activeCase.period)} · ${escape(activeCase.issuer)}</span>
      </div>
      <h3 id="violation-current" tabindex="-1">${escape(activeCase.title)}</h3>
      <p><strong>涉案主体：</strong>${escape(activeCase.subject)}</p>
      <div class="violation-penalty-banner">
        <strong>查处后果摘要</strong>
        <span>${escape(activeCase.penaltyHeadline)}</span>
      </div>
      <div class="violation-tax-chips" aria-label="涉及税种与监管重点">
        ${(activeCase.taxTypes || []).map(t => `<span class="violation-tax-chip">${escape(t)}</span>`).join("")}
      </div>
      <p class="violation-course-link">
        <strong>关联课程单元：</strong>${escape(activeCase.relatedCourseModule)}
        · <a href="tax-planning-lessons-mapped.html" target="_blank" rel="noopener">打开配套 32 次课教案 ↗</a>
      </p>

      <section class="violation-section" aria-label="案情与违法手法">
        <h4>一、案情与违法手法</h4>
        <p>${escape(activeCase.facts)}</p>
        <ul>${(activeCase.methods || []).map(m => `<li>${escape(m)}</li>`).join("")}</ul>
      </section>

      <section class="violation-section" aria-label="查处结果与法律依据">
        <h4>二、查处结果与法律依据</h4>
        <p>${escape(activeCase.outcome)}</p>
        <div class="violation-legal-tags">
          ${(activeCase.legalBasis || []).map(law => `<span class="violation-legal-tag">${escape(law)}</span>`).join("")}
        </div>
      </section>

      <section class="violation-section" aria-label="筹划红线与合规替代边界">
        <h4>三、筹划红线与合规替代边界</h4>
        <div class="violation-compare">
          <div class="violation-box violation-box-red">
            <h5>✕ 涉税违规红线</h5>
            <p>${escape(activeCase.redLine)}</p>
          </div>
          <div class="violation-box violation-box-green">
            <h5>✓ 合规筹划路径</h5>
            <p>${escape(activeCase.compliantPath)}</p>
          </div>
        </div>
      </section>

      <section class="violation-section" aria-label="课堂思辨与企业自查清单">
        <h4>四、课堂思辨与企业自查清单</h4>
        <div class="violation-discussion">
          <strong>课堂研讨提示</strong>
          <span>${escape(activeCase.discussionPrompt)}</span>
        </div>
        <ul>${(activeCase.checklist || []).map(item => `<li>自查要点：${escape(item)}</li>`).join("")}</ul>
      </section>

      <section class="violation-section" aria-label="公开通报出处">
        <h4>五、公开通报出处</h4>
        <p class="practice-source">${escape(activeCase.sourceNote)}</p>
      </section>`;

    if (moveFocus) byId("violation-current")?.focus({preventScroll: true});
  }

  function applyHash(moveFocus = false) {
    const hash = location.hash.replace(/^#/, "");
    if (hash.startsWith("cat=")) {
      const catKey = decodeURIComponent(hash.slice(4));
      activeCategory = categoryMap.has(catKey) ? catKey : "all";
      const items = filteredCases();
      activeCase = items[0] || enriched[0];
    } else if (hash) {
      const target = enriched.find(item => item.id === hash);
      if (target) {
        activeCategory = "all";
        activeCase = target;
      }
    }
    renderCategories();
    renderDetail(filteredCases(), moveFocus);
  }

  categoriesWrap.addEventListener("click", event => {
    const btn = event.target.closest("[data-cat]");
    if (!btn) return;
    activeCategory = btn.dataset.cat;
    renderCategories();
    const items = filteredCases();
    activeCase = items[0] || null;
    history.replaceState(null, "", activeCategory === "all" ? "#all" : `#cat=${encodeURIComponent(activeCategory)}`);
    renderDetail(items, true);
  });

  list.addEventListener("click", event => {
    const btn = event.target.closest("[data-case-id]");
    if (!btn) return;
    activeCase = enriched.find(item => item.id === btn.dataset.caseId) || null;
    if (activeCase) history.replaceState(null, "", `#${activeCase.id}`);
    renderDetail(filteredCases(), true);
  });

  for (const btn of [prevBtn, nextBtn]) {
    btn.addEventListener("click", () => {
      const jumpId = btn.dataset.jumpId;
      if (!jumpId) return;
      activeCase = enriched.find(item => item.id === jumpId) || null;
      if (activeCase) history.replaceState(null, "", `#${activeCase.id}`);
      renderDetail(filteredCases(), true);
    });
  }

  searchInput?.addEventListener("input", () => renderDetail(filteredCases(), false));
  severitySelect?.addEventListener("change", () => renderDetail(filteredCases(), false));
  window.addEventListener("hashchange", () => applyHash(true));

  renderKpis();
  applyHash(false);
})();
