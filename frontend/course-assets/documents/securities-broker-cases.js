(() => {
  const byId = id => document.getElementById(id);
  const topbar = byId("sec-cases-topbar");
  if (topbar && window.self !== window.top) topbar.hidden = true;

  const kpiWrap = byId("sec-case-kpis");
  const categoriesWrap = byId("sec-case-categories");
  const list = byId("sec-case-list");
  const pane = byId("sec-case-detail");
  const searchInput = byId("sec-case-search");
  const riskSelect = byId("sec-case-risk");
  const filterHint = byId("sec-case-filter-hint");
  const prevBtn = byId("sec-case-prev");
  const nextBtn = byId("sec-case-next");
  const positionEl = byId("sec-case-position");
  const footerLinks = byId("sec-case-footer-links");

  const escape = value => String(value ?? "").replace(/[&<>"']/g, ch =>
    ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"})[ch]);

  const categoryMap = new Map(securitiesCaseCategories.map(cat => [cat.key, cat]));
  const docMap = new Map(Object.entries(securitiesBrokerDocs));
  let activeCategory = "all";

  function searchBlob(item) {
    const doc = docMap.get(item.docId);
    return [
      item.code,
      item.title,
      item.scenarioSubject,
      item.relatedCourseModule,
      item.riskHeadline,
      categoryMap.get(item.category)?.label || "",
      doc?.broker || "",
      doc?.title || "",
      ...(item.tags || []),
      item.facts,
      ...(item.triggers || []),
      item.clauseSummary,
      ...(item.officialClauses || []),
      item.redLine,
      item.compliantPath,
      item.discussionPrompt,
      item.sourceNote
    ].join(" ").toLowerCase();
  }

  const enriched = securitiesBrokerCases.map(item => ({...item, _blob: searchBlob(item)}));
  let activeCase = enriched[0];

  function filteredCases() {
    const risk = riskSelect?.value || "all";
    const terms = (searchInput?.value || "").trim().toLowerCase().split(/\s+/).filter(Boolean);
    return enriched.filter(item => {
      if (activeCategory !== "all" && item.category !== activeCategory) return false;
      if (risk !== "all" && item.riskLevel !== risk) return false;
      return terms.every(term => item._blob.includes(term));
    });
  }

  function renderKpis() {
    const brokersCount = new Set(Object.values(securitiesBrokerDocs).map(d => d.broker)).size;
    const docsCount = Object.keys(securitiesBrokerDocs).length;
    const highCount = enriched.filter(c => c.riskLevel === "high").length;
    kpiWrap.innerHTML = `
      <span class="violation-kpi"><strong>${enriched.length}</strong><span>券商文件实务案例</span></span>
      <span class="violation-kpi"><strong>${brokersCount}</strong><span>家持牌证券公司</span></span>
      <span class="violation-kpi"><strong>${docsCount}</strong><span>份官方网站 PDF 原件</span></span>
      <span class="violation-kpi"><strong>${highCount}</strong><span>高杠杆/退市极端警示</span></span>
      <span class="violation-kpi"><strong>${securitiesCaseCategories.length}</strong><span>全课程专题全覆盖</span></span>`;
  }

  function renderFooterLinks() {
    if (!footerLinks) return;
    const seen = new Set();
    const links = [];
    for (const doc of Object.values(securitiesBrokerDocs)) {
      if (seen.has(doc.broker)) continue;
      seen.add(doc.broker);
      links.push(`<a href="${escape(doc.officialUrl)}" target="_blank" rel="noopener">${escape(doc.broker)}官方文件 ↗</a>`);
    }
    footerLinks.innerHTML = links.join("");
  }

  function renderCategories() {
    const pills = [
      {key: "all", label: "全部案例", count: enriched.length},
      ...securitiesCaseCategories.map(cat => ({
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

  function badgeClass(level) {
    if (level === "high") return "severity-criminal";
    if (level === "medium") return "severity-major";
    return "severity-admin";
  }

  function renderList(items) {
    if (filterHint) {
      const catLabel = activeCategory === "all" ? "全部专题" : (categoryMap.get(activeCategory)?.label || "");
      filterHint.textContent = `${catLabel} · 匹配 ${items.length} / ${enriched.length} 例`;
    }
    list.innerHTML = items.length ? items.map(item => {
      const doc = docMap.get(item.docId);
      return `
      <li>
        <button type="button" data-case-id="${escape(item.id)}"${item.id === activeCase?.id ? ' aria-current="true"' : ""}>
          <span class="violation-item-meta">
            <span>${escape(item.code)} · ${escape(doc?.broker || "")}</span>
            <span class="violation-badge ${badgeClass(item.riskLevel)}">${escape(item.riskLabel)}</span>
          </span>
          <strong>${escape(item.title)}</strong>
        </button>
      </li>`;
    }).join("")
      : '<li class="practice-empty">当前筛选条件下暂无案例，请清空关键词或切换专题与风险属性。</li>';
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
      pane.innerHTML = '<h3>没有匹配的案例</h3><p>请重置搜索关键词或切换“全部案例”查看完整 12 例券商实务案例。</p>';
      return;
    }

    const idx = items.indexOf(activeCase);
    positionEl.textContent = `当前列表第 ${idx + 1} / ${items.length} 案`;
    prevBtn.disabled = idx <= 0;
    nextBtn.disabled = idx < 0 || idx >= items.length - 1;
    prevBtn.dataset.jumpId = idx > 0 ? items[idx - 1].id : "";
    nextBtn.dataset.jumpId = idx >= 0 && idx < items.length - 1 ? items[idx + 1].id : "";

    const cat = categoryMap.get(activeCase.category);
    const doc = docMap.get(activeCase.docId);
    pane.innerHTML = `
      <div class="violation-detail-head">
        <span class="violation-badge ${badgeClass(activeCase.riskLevel)}">${escape(activeCase.riskLabel)}</span>
        <span class="violation-cat-pill">${escape(cat?.label || "")}</span>
        <span class="violation-period">${escape(activeCase.code)} · ${escape(doc?.broker || "")} · ${escape(doc?.releaseNote || "")}</span>
      </div>
      <h3 id="sec-case-current" tabindex="-1">${escape(activeCase.title)}</h3>
      <p><strong>情境主体与标的：</strong>${escape(activeCase.scenarioSubject)}</p>
      <div class="violation-penalty-banner">
        <strong>核心风险与量化红线</strong>
        <span>${escape(activeCase.riskHeadline)}</span>
      </div>
      <div class="violation-tax-chips" aria-label="课程知识点与思政要素">
        ${(activeCase.tags || []).map(t => `<span class="violation-tax-chip">${escape(t)}</span>`).join("")}
      </div>
      <p class="violation-course-link">
        <strong>关联课程单元：</strong>${escape(activeCase.relatedCourseModule)}
        · <a href="pdf-reader.html?doc=securities-lessons&amp;page=${activeCase.lessonPage || 1}" target="_blank" rel="noopener">打开配套教案对应页 ↗</a>
        · <a href="securities-broker-practice.html" target="_blank" rel="noopener">前往对应实务题库演练 ↗</a>
      </p>

      <section class="violation-section" aria-label="情境事实与风险触发点">
        <h4>一、情境事实与风险触发链条</h4>
        <p>${escape(activeCase.facts)}</p>
        <ul>${(activeCase.triggers || []).map(t => `<li>${escape(t)}</li>`).join("")}</ul>
      </section>

      <section class="violation-section" aria-label="券商官方文件核心条款">
        <h4>二、对应券商官方文件核心条款（${escape(doc?.shortTitle || "")}）</h4>
        <p>${escape(activeCase.clauseSummary)}</p>
        <ul>${(activeCase.officialClauses || []).map(c => `<li>${escape(c)}</li>`).join("")}</ul>
        ${doc ? `<div class="violation-legal-tags" style="margin-top:12px">
          <a class="violation-legal-tag" href="${escape(doc.readerUrl)}" target="_blank" rel="noopener" style="font-weight:750;color:#861f2d">站内逐页阅读官方文件 ↗</a>
          <a class="violation-legal-tag" href="${escape(doc.pdfUrl)}" target="_blank" rel="noopener" style="font-weight:750;color:#861f2d">打开官方 PDF 原件 ↗</a>
          <a class="violation-legal-tag" href="${escape(doc.officialUrl)}" target="_blank" rel="noopener" style="font-weight:750;color:#195942">访问${escape(doc.broker)}官网原文 ↗</a>
        </div>` : ""}
      </section>

      <section class="violation-section" aria-label="投资误区红线与理性合规路径">
        <h4>三、投资误区红线与理性合规路径</h4>
        <div class="violation-compare">
          <div class="violation-box violation-box-red">
            <h5>✕ 投资误区与失控红线</h5>
            <p>${escape(activeCase.redLine)}</p>
          </div>
          <div class="violation-box violation-box-green">
            <h5>✓ 理性分析与合规路径</h5>
            <p>${escape(activeCase.compliantPath)}</p>
          </div>
        </div>
      </section>

      <section class="violation-section" aria-label="课堂思辨与决策前自查清单">
        <h4>四、课堂思辨与投资前自查清单</h4>
        <div class="violation-discussion">
          <strong>课堂研讨提示</strong>
          <span>${escape(activeCase.discussionPrompt)}</span>
        </div>
        <ul>${(activeCase.checklist || []).map(item => `<li>自查要点：${escape(item)}</li>`).join("")}</ul>
      </section>

      <section class="violation-section" aria-label="官方文件核验出处">
        <h4>五、官方文件原件核验出处</h4>
        <p class="practice-source">${escape(activeCase.sourceNote)}</p>
      </section>`;

    if (moveFocus) byId("sec-case-current")?.focus({preventScroll: true});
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
    const btn = event.target.closest("button[data-cat]");
    if (!btn) return;
    activeCategory = btn.dataset.cat;
    renderCategories();
    const items = filteredCases();
    activeCase = items[0] || null;
    renderDetail(items, true);
  });

  list.addEventListener("click", event => {
    const btn = event.target.closest("button[data-case-id]");
    if (!btn) return;
    const found = enriched.find(item => item.id === btn.dataset.caseId);
    if (!found) return;
    activeCase = found;
    history.replaceState(null, "", `#${found.id}`);
    renderDetail(filteredCases(), true);
  });

  searchInput?.addEventListener("input", () => renderDetail(filteredCases(), false));
  riskSelect?.addEventListener("change", () => renderDetail(filteredCases(), false));

  for (const navBtn of [prevBtn, nextBtn]) {
    navBtn?.addEventListener("click", () => {
      const jumpId = navBtn.dataset.jumpId;
      if (!jumpId) return;
      const found = enriched.find(item => item.id === jumpId);
      if (!found) return;
      activeCase = found;
      history.replaceState(null, "", `#${found.id}`);
      renderDetail(filteredCases(), true);
    });
  }

  window.addEventListener("hashchange", () => applyHash(true));
  renderKpis();
  renderFooterLinks();
  applyHash(false);
})();
