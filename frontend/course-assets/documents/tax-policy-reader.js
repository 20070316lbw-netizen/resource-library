(() => {
  const byId = id => document.getElementById(id);
  const kpiWrap = byId("policy-kpis");
  const categoriesWrap = byId("policy-categories");
  const listWrap = byId("policy-list");
  const detailPane = byId("policy-detail");
  const searchInput = byId("policy-search");
  const clearBtn = byId("policy-clear-search");
  const levelSelect = byId("policy-level");
  const bookmarksOnlyBtn = byId("policy-bookmarks-only");
  const bookmarkCountEl = byId("policy-bookmark-count");
  const hotTagsWrap = byId("policy-hot-tags");
  const filterHint = byId("policy-filter-hint");
  const prevDocBtn = byId("policy-prev");
  const nextDocBtn = byId("policy-next");
  const positionEl = byId("policy-position");
  const artJumpForm = byId("policy-art-jump-form");
  const artJumpInput = byId("policy-art-jump");
  const hitNav = byId("policy-hit-nav");
  const hitPrevBtn = byId("policy-hit-prev");
  const hitNextBtn = byId("policy-hit-next");
  const hitStatusEl = byId("policy-hit-status");
  const tocToggleBtn = byId("policy-toc-toggle");
  const bookmarkBtn = byId("policy-bookmark-btn");
  const printBtn = byId("policy-print-btn");
  const toastEl = byId("policy-toast");

  const BOOKMARKS_KEY = "hongxin:tax-policy-bookmarks:v1";
  const PREFS_KEY = "hongxin:tax-policy-prefs:v1";

  const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, ch =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
  const escapeRegex = str => String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  const CN_DIGITS = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九"];
  const CN_MAP = { 零: 0, 〇: 0, 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };

  function arabicToChinese(num) {
    const n = Number(num);
    if (!Number.isInteger(n) || n <= 0 || n >= 1000) return String(num);
    const hundreds = Math.floor(n / 100);
    const tens = Math.floor((n % 100) / 10);
    const ones = n % 10;
    let out = "";
    if (hundreds > 0) {
      out += CN_DIGITS[hundreds] + "百";
      if (tens === 0 && ones > 0) out += "零";
    }
    if (tens > 0) {
      if (!(tens === 1 && hundreds === 0)) out += CN_DIGITS[tens];
      out += "十";
    }
    if (ones > 0) out += CN_DIGITS[ones];
    return out;
  }

  function chineseToArabic(text) {
    const clean = String(text || "").trim();
    if (/^\d+$/.test(clean)) return Number(clean);
    let total = 0;
    let current = 0;
    for (const ch of clean) {
      if (ch in CN_MAP) {
        current = CN_MAP[ch];
      } else if (ch === "百") {
        total += (current || 1) * 100;
        current = 0;
      } else if (ch === "十") {
        total += (current || 1) * 10;
        current = 0;
      } else {
        return null;
      }
    }
    const result = total + current;
    return result > 0 ? result : null;
  }

  function expandTermVariants(term) {
    const trimmed = term.trim();
    if (!trimmed) return [];
    const variants = new Set([trimmed]);
    const arMatch = trimmed.match(/^第(\d{1,3})条$/);
    if (arMatch) {
      const cn = arabicToChinese(Number(arMatch[1]));
      variants.add(`第${cn}条`);
    }
    const cnMatch = trimmed.match(/^第([一二三四五六七八九十百零〇两]+)条$/);
    if (cnMatch) {
      const num = chineseToArabic(cnMatch[1]);
      if (num) variants.add(`第${num}条`);
    }
    return [...variants];
  }

  function readStorage(key, fallback) {
    try {
      const raw = JSON.parse(localStorage.getItem(key));
      return raw ?? fallback;
    } catch {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }

  let bookmarks = new Set(Array.isArray(readStorage(BOOKMARKS_KEY, [])) ? readStorage(BOOKMARKS_KEY, []) : []);
  let prefs = { font: "md", theme: "paper", tocOpen: false, ...(readStorage(PREFS_KEY, {}) || {}) };
  if (!["sm", "md", "lg"].includes(prefs.font)) prefs.font = "md";
  if (!["paper", "warm"].includes(prefs.theme)) prefs.theme = "paper";

  const categories = Array.isArray(typeof taxPolicyCategories !== "undefined" ? taxPolicyCategories : null)
    ? taxPolicyCategories
    : [];
  const rawDocs = Array.isArray(typeof taxPolicyDocuments !== "undefined" ? taxPolicyDocuments : null)
    ? taxPolicyDocuments
    : [];

  const categoryMap = new Map(categories.map(c => [c.key, c]));

  function flattenDocText(doc) {
    const parts = [
      doc.title,
      doc.docNumber,
      doc.issuer,
      doc.courseNote,
      categoryMap.get(doc.category)?.label || "",
      categoryMap.get(doc.category)?.chapter || "",
      doc.preamble || "",
    ];
    const searchAliases = [];
    for (const blk of doc.blocks || []) {
      if (blk.type === "article") {
        parts.push(blk.num || "");
        if (blk.numArabic) searchAliases.push(`第${blk.numArabic}条`);
        for (const p of blk.paragraphs || []) parts.push(p);
      } else if (blk.type === "table") {
        if (blk.caption) parts.push(blk.caption);
        for (const h of blk.headers || []) parts.push(h);
        for (const row of blk.rows || []) {
          for (const cell of row) parts.push(cell);
        }
      } else if (blk.text) {
        parts.push(blk.text);
      }
    }
    const displayText = parts.join("\n");
    const searchText = searchAliases.length ? `${displayText}\n${searchAliases.join(" ")}` : displayText;
    return { displayText, searchText };
  }

  const docs = rawDocs.map(doc => {
    const { displayText, searchText } = flattenDocText(doc);
    return { ...doc, _fullText: displayText, _blob: searchText.toLowerCase() };
  });

  let activeCategory = "all";
  let bookmarksOnly = false;
  let activeDoc = docs[0] || null;
  let hitElements = [];
  let activeHitIndex = -1;
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2200);
  }

  function levelClass(level) {
    if (level === "法律") return "level-law";
    if (level === "行政法规") return "level-reg";
    return "level-rule";
  }

  function currentQueryTerms() {
    const raw = (searchInput?.value || "").trim();
    if (!raw) return [];
    return raw.split(/\s+/).filter(Boolean);
  }

  function allHighlightPatterns() {
    const terms = currentQueryTerms();
    const patterns = [];
    for (const t of terms) {
      for (const v of expandTermVariants(t)) patterns.push(v);
    }
    patterns.sort((a, b) => b.length - a.length);
    return patterns;
  }

  function highlightEscapedText(rawText, patterns) {
    const raw = String(rawText ?? "");
    if (!patterns.length) return escapeHtml(raw);
    const regex = new RegExp(`(${patterns.map(escapeRegex).join("|")})`, "gi");
    let out = "";
    let last = 0;
    for (const m of raw.matchAll(regex)) {
      if (m.index > last) out += escapeHtml(raw.slice(last, m.index));
      out += `<mark class="policy-hit">${escapeHtml(m[0])}</mark>`;
      last = m.index + m[0].length;
    }
    if (last < raw.length) out += escapeHtml(raw.slice(last));
    return out;
  }

  function countMatchesAndSnippet(doc, terms) {
    if (!terms.length) return { count: 0, snippet: "" };
    const patterns = [];
    for (const t of terms) {
      for (const v of expandTermVariants(t)) patterns.push(v);
    }
    const regex = new RegExp(patterns.map(escapeRegex).join("|"), "gi");
    const matches = [...doc._fullText.matchAll(regex)];
    if (!matches.length) return { count: 0, snippet: "" };
    const first = matches[0];
    const start = Math.max(0, first.index - 22);
    const end = Math.min(doc._fullText.length, first.index + first[0].length + 46);
    const rawSlice = doc._fullText.slice(start, end).replace(/\s+/g, " ").trim();
    const prefix = start > 0 ? "…" : "";
    const suffix = end < doc._fullText.length ? "…" : "";
    return {
      count: matches.length,
      snippet: `${prefix}${highlightEscapedText(rawSlice, patterns)}${suffix}`
    };
  }

  function filteredDocs() {
    const level = levelSelect?.value || "all";
    const terms = currentQueryTerms();
    return docs.filter(doc => {
      if (activeCategory !== "all" && doc.category !== activeCategory) return false;
      if (level !== "all" && doc.level !== level) return false;
      if (bookmarksOnly && !bookmarks.has(doc.id)) return false;
      return terms.every(term => {
        const variants = expandTermVariants(term);
        return variants.some(v => doc._blob.includes(v.toLowerCase()));
      });
    });
  }

  function renderKpis() {
    const lawCount = docs.filter(d => d.level === "法律").length;
    const regCount = docs.filter(d => d.level === "行政法规").length;
    const ruleCount = docs.filter(d => d.level !== "法律" && d.level !== "行政法规").length;
    const totalArticles = docs.reduce((sum, d) =>
      sum + (d.blocks || []).filter(b => b.type === "article").length, 0);
    kpiWrap.innerHTML = `
      <span class="policy-kpi"><strong>${docs.length}</strong><span>部官方税法与政策原文</span></span>
      <span class="policy-kpi"><strong>${lawCount}</strong><span>部国家法律</span></span>
      <span class="policy-kpi"><strong>${regCount}</strong><span>部行政法规</span></span>
      <span class="policy-kpi"><strong>${ruleCount}</strong><span>项部门规章与公告</span></span>
      <span class="policy-kpi"><strong>${totalArticles}</strong><span>条法条原文</span></span>
      <span class="policy-kpi"><strong>18</strong><span>现行全部税种全覆盖</span></span>`;
  }

  function renderCategories() {
    const pills = [
      { key: "all", label: "全部税种与征管", count: docs.length },
      ...categories.map(cat => ({
        key: cat.key,
        label: cat.label,
        count: docs.filter(d => d.category === cat.key).length
      }))
    ];
    categoriesWrap.innerHTML = pills.map(pill => `
      <button type="button" data-cat="${escapeHtml(pill.key)}" aria-pressed="${String(activeCategory === pill.key)}">
        ${escapeHtml(pill.label)} <span class="policy-cat-count">（${pill.count}）</span>
      </button>`).join("");
  }

  function syncBookmarkUI() {
    if (bookmarkCountEl) bookmarkCountEl.textContent = String(bookmarks.size);
    if (bookmarksOnlyBtn) bookmarksOnlyBtn.setAttribute("aria-pressed", String(bookmarksOnly));
    if (bookmarkBtn && activeDoc) {
      const saved = bookmarks.has(activeDoc.id);
      bookmarkBtn.setAttribute("aria-pressed", String(saved));
      bookmarkBtn.textContent = saved ? "★ 已收藏" : "☆ 收藏";
    }
  }

  function syncPrefsUI() {
    detailPane.dataset.font = prefs.font;
    detailPane.dataset.theme = prefs.theme;
    for (const btn of document.querySelectorAll("[data-font]")) {
      btn.setAttribute("aria-pressed", String(btn.dataset.font === prefs.font));
    }
    for (const btn of document.querySelectorAll("[data-theme]")) {
      btn.setAttribute("aria-pressed", String(btn.dataset.theme === prefs.theme));
    }
    if (tocToggleBtn) tocToggleBtn.setAttribute("aria-expanded", String(Boolean(prefs.tocOpen)));
    const tocEl = detailPane.querySelector(".policy-toc");
    if (tocEl) tocEl.hidden = !prefs.tocOpen;
  }

  function syncHotTags() {
    const q = (searchInput?.value || "").trim();
    if (clearBtn) clearBtn.hidden = !q;
    for (const btn of hotTagsWrap?.querySelectorAll("[data-hot-query]") || []) {
      btn.setAttribute("aria-pressed", String(btn.dataset.hotQuery === q));
    }
  }

  function renderList(items) {
    const terms = currentQueryTerms();
    if (filterHint) {
      const catLabel = activeCategory === "all" ? "全部类别" : (categoryMap.get(activeCategory)?.label || "");
      const suffix = terms.length ? ` · 关键词命中 ${items.length} 部` : ` · ${items.length} / ${docs.length} 部`;
      filterHint.textContent = `${catLabel}${suffix}`;
    }
    listWrap.innerHTML = items.length ? items.map(doc => {
      const cat = categoryMap.get(doc.category);
      const star = bookmarks.has(doc.id) ? "★ " : "";
      const matchInfo = terms.length ? countMatchesAndSnippet(doc, terms) : { count: 0, snippet: "" };
      return `<li>
        <button type="button" data-doc-id="${escapeHtml(doc.id)}"${doc.id === activeDoc?.id ? ' aria-current="true"' : ""}>
          <span class="policy-item-top">
            <span class="policy-level-badge ${levelClass(doc.level)}">${escapeHtml(doc.level)}</span>
            <span class="policy-item-cat">${escapeHtml(cat?.label || "")}</span>
          </span>
          <strong>${star}${highlightEscapedText(doc.title, terms.length ? allHighlightPatterns() : [])}</strong>
          <span class="policy-item-meta">
            ${escapeHtml(doc.docNumber || doc.issuer || "")}
            ${doc.effectiveDate ? ` · ${escapeHtml(doc.effectiveDate)}施行` : ""}
            ${matchInfo.count ? ` · <span class="policy-hit-count">命中 ${matchInfo.count} 处</span>` : ""}
          </span>
          ${matchInfo.snippet ? `<span class="policy-item-snippet">${matchInfo.snippet}</span>` : ""}
        </button>
      </li>`;
    }).join("")
      : '<li class="practice-empty">当前筛选条件下暂无法规匹配，请清空关键词、切换效力层级或查看全部类别。</li>';
  }

  function buildToc(doc) {
    const items = [];
    for (const blk of doc.blocks || []) {
      if (blk.type === "chapter") {
        items.push({ id: blk.id, label: blk.text, sub: false });
      } else if (blk.type === "section") {
        items.push({ id: blk.id, label: blk.text, sub: true });
      } else if (blk.type === "heading") {
        items.push({ id: blk.id, label: blk.text, sub: false });
      } else if (blk.type === "table" && blk.caption) {
        items.push({ id: blk.id, label: blk.caption, sub: false });
      }
    }
    if (!items.length) return "";
    return `<nav class="policy-toc" data-ka-ignore aria-label="篇内目录"${prefs.tocOpen ? "" : " hidden"}>
      <p class="policy-toc-title">篇内目录（点击章节快速定位）</p>
      <ul class="policy-toc-list">
        ${items.map(item => `<li${item.sub ? ' class="is-sub"' : ""}>
          <button type="button" data-toc-target="${escapeHtml(item.id)}">${escapeHtml(item.label)}</button>
        </li>`).join("")}
      </ul>
    </nav>`;
  }

  function renderBlocks(doc, patterns) {
    const parts = [];
    if (doc.preamble) {
      parts.push(`<p class="policy-preamble">${highlightEscapedText(doc.preamble, patterns)}</p>`);
    }
    for (const blk of doc.blocks || []) {
      if (blk.type === "chapter") {
        parts.push(`<h3 class="policy-chapter" id="${escapeHtml(blk.id)}">${highlightEscapedText(blk.text, patterns)}</h3>`);
      } else if (blk.type === "section") {
        parts.push(`<h4 class="policy-section" id="${escapeHtml(blk.id)}">${highlightEscapedText(blk.text, patterns)}</h4>`);
      } else if (blk.type === "heading") {
        parts.push(`<h3 class="policy-heading" id="${escapeHtml(blk.id)}">${highlightEscapedText(blk.text, patterns)}</h3>`);
      } else if (blk.type === "paragraph") {
        parts.push(`<p class="policy-paragraph">${highlightEscapedText(blk.text, patterns)}</p>`);
      } else if (blk.type === "article") {
        const paras = blk.paragraphs || [];
        const bodyHtml = paras.map((p, idx) => idx === 0
          ? `<p><span class="policy-art-num">${highlightEscapedText(blk.num, patterns)}</span> ${highlightEscapedText(p, patterns)}</p>`
          : `<p>${highlightEscapedText(p, patterns)}</p>`).join("");
        parts.push(`<section class="policy-clause" id="${escapeHtml(blk.id)}" data-art-num="${escapeHtml(blk.num)}">
          <div class="policy-clause-head" data-ka-ignore>
            <span></span>
            <button type="button" class="policy-copy-btn" data-copy-art="${escapeHtml(blk.id)}">复制引用</button>
          </div>
          ${bodyHtml}
        </section>`);
      } else if (blk.type === "table") {
        const headers = blk.headers || [];
        const rows = blk.rows || [];
        parts.push(`<div class="policy-table-block" id="${escapeHtml(blk.id)}">
          ${blk.caption ? `<p class="policy-table-caption">${highlightEscapedText(blk.caption, patterns)}</p>` : ""}
          <div class="policy-table-wrap">
            <table class="policy-table">
              ${headers.length ? `<thead><tr>${headers.map(h => `<th>${highlightEscapedText(h, patterns)}</th>`).join("")}</tr></thead>` : ""}
              <tbody>
                ${rows.map(row => `<tr>${row.map(cell => `<td>${highlightEscapedText(cell, patterns)}</td>`).join("")}</tr>`).join("")}
              </tbody>
            </table>
          </div>
        </div>`);
      }
    }
    return parts.join("");
  }

  function updateHitNav() {
    const body = detailPane.querySelector(".policy-body");
    hitElements = body ? [...body.querySelectorAll("mark.policy-hit")] : [];
    if (!hitElements.length) {
      activeHitIndex = -1;
      if (hitNav) hitNav.hidden = true;
      return;
    }
    activeHitIndex = 0;
    if (hitNav) hitNav.hidden = false;
    activateHit(0, false);
  }

  function activateHit(index, scroll = true) {
    if (!hitElements.length) return;
    activeHitIndex = (index + hitElements.length) % hitElements.length;
    hitElements.forEach((el, idx) => el.classList.toggle("is-active", idx === activeHitIndex));
    if (hitStatusEl) hitStatusEl.textContent = `${activeHitIndex + 1} / ${hitElements.length}`;
    if (scroll) {
      hitElements[activeHitIndex].scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  function jumpToTarget(targetId) {
    if (!targetId) return false;
    const el = detailPane.querySelector(`#${CSS.escape(targetId)}`);
    if (!el) return false;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    el.classList.add("is-flash");
    setTimeout(() => el.classList.remove("is-flash"), 1600);
    return true;
  }

  function renderDetail(items, moveFocus = false, targetId = "") {
    if (!activeDoc || !items.some(d => d.id === activeDoc.id)) {
      activeDoc = items[0] || null;
    }
    renderList(items);

    if (!activeDoc) {
      positionEl.textContent = "0 / 0 部";
      prevDocBtn.disabled = true;
      nextDocBtn.disabled = true;
      if (hitNav) hitNav.hidden = true;
      detailPane.innerHTML = '<h3>没有匹配的法规或政策</h3><p>请清空搜索关键词、取消“仅看收藏”或切换“全部税种与征管”。</p>';
      syncBookmarkUI();
      return;
    }

    const idx = items.indexOf(activeDoc);
    positionEl.textContent = `当前列表第 ${idx + 1} / ${items.length} 部`;
    prevDocBtn.disabled = idx <= 0;
    nextDocBtn.disabled = idx < 0 || idx >= items.length - 1;
    prevDocBtn.dataset.jumpDoc = idx > 0 ? items[idx - 1].id : "";
    nextDocBtn.dataset.jumpDoc = idx >= 0 && idx < items.length - 1 ? items[idx + 1].id : "";

    const cat = categoryMap.get(activeDoc.category);
    const patterns = allHighlightPatterns();

    detailPane.innerHTML = `
      <div class="policy-doc-badges" data-ka-ignore>
        <span class="policy-level-badge ${levelClass(activeDoc.level)}">${escapeHtml(activeDoc.level)}</span>
        <span class="policy-status-pill">${escapeHtml(activeDoc.status || "现行有效")}</span>
        ${cat ? `<span class="policy-cat-pill">${escapeHtml(cat.chapter)} · ${escapeHtml(cat.label)}</span>` : ""}
      </div>
      <h2 id="policy-current" tabindex="-1">${highlightEscapedText(activeDoc.title, patterns)}</h2>
      <div class="policy-meta-grid" data-ka-ignore>
        <div><strong>制定机关：</strong>${escapeHtml(activeDoc.issuer || "官方发布")}</div>
        <div><strong>发文字号：</strong>${escapeHtml(activeDoc.docNumber || "国家立法/行政法规")}</div>
        <div><strong>公布日期：</strong>${escapeHtml(activeDoc.publishDate || "—")}</div>
        <div><strong>施行日期：</strong>${escapeHtml(activeDoc.effectiveDate || "—")}</div>
        <div><strong>官方来源：</strong><a href="${escapeHtml(activeDoc.sourceUrl)}" target="_blank" rel="noopener">${escapeHtml(activeDoc.sourceName || "官方原文")} ↗</a></div>
      </div>
      ${activeDoc.courseNote ? `<p class="policy-course-note" data-ka-ignore><strong>教学定位：</strong>${escapeHtml(activeDoc.courseNote)}</p>` : ""}
      ${buildToc(activeDoc)}
      <div class="policy-body">${renderBlocks(activeDoc, patterns)}</div>`;

    syncBookmarkUI();
    syncPrefsUI();
    updateHitNav();

    if (targetId) {
      requestAnimationFrame(() => jumpToTarget(targetId));
    } else if (moveFocus) {
      byId("policy-current")?.focus({ preventScroll: true });
    }
  }

  function applyHash(moveFocus = false) {
    const hash = location.hash.replace(/^#/, "");
    let targetBlockId = "";
    if (hash.startsWith("cat=")) {
      const key = decodeURIComponent(hash.slice(4));
      activeCategory = categoryMap.has(key) ? key : "all";
      const items = filteredDocs();
      activeDoc = items[0] || docs[0] || null;
    } else if (hash.startsWith("q=")) {
      const query = decodeURIComponent(hash.slice(2));
      if (searchInput) searchInput.value = query;
      activeCategory = "all";
      const items = filteredDocs();
      activeDoc = items[0] || docs[0] || null;
    } else if (hash) {
      const [docId, blockId] = hash.split(":", 2);
      const found = docs.find(d => d.id === decodeURIComponent(docId));
      if (found) {
        activeCategory = "all";
        activeDoc = found;
        targetBlockId = blockId || "";
      }
    }
    syncHotTags();
    renderCategories();
    renderDetail(filteredDocs(), moveFocus, targetBlockId);
  }

  function copyArticleCitation(artId) {
    if (!activeDoc) return;
    const block = (activeDoc.blocks || []).find(b => b.id === artId);
    if (!block) return;
    const text = `《${activeDoc.title}》${block.num}：${(block.paragraphs || []).join("\n")}`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast(`已复制《${activeDoc.title}》${block.num}引用`),
        () => fallbackCopy(text, block.num)
      );
    } else {
      fallbackCopy(text, block.num);
    }
  }

  function fallbackCopy(text, num) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast(`已复制${num}引用`);
    } catch {
      showToast("当前浏览器不支持自动复制，请手动选择文本");
    }
    ta.remove();
  }

  categoriesWrap?.addEventListener("click", event => {
    const btn = event.target.closest("[data-cat]");
    if (!btn) return;
    activeCategory = btn.dataset.cat;
    renderCategories();
    const items = filteredDocs();
    activeDoc = items[0] || null;
    history.replaceState(null, "", activeCategory === "all" ? "#all" : `#cat=${encodeURIComponent(activeCategory)}`);
    renderDetail(items, true);
  });

  listWrap?.addEventListener("click", event => {
    const btn = event.target.closest("[data-doc-id]");
    if (!btn) return;
    activeDoc = docs.find(d => d.id === btn.dataset.docId) || null;
    if (activeDoc) history.replaceState(null, "", `#${encodeURIComponent(activeDoc.id)}`);
    renderDetail(filteredDocs(), true);
  });

  for (const btn of [prevDocBtn, nextDocBtn]) {
    btn?.addEventListener("click", () => {
      const jumpId = btn.dataset.jumpDoc;
      if (!jumpId) return;
      activeDoc = docs.find(d => d.id === jumpId) || null;
      if (activeDoc) history.replaceState(null, "", `#${encodeURIComponent(activeDoc.id)}`);
      renderDetail(filteredDocs(), true);
    });
  }

  searchInput?.addEventListener("input", () => {
    syncHotTags();
    renderDetail(filteredDocs(), false);
  });

  clearBtn?.addEventListener("click", () => {
    if (searchInput) searchInput.value = "";
    syncHotTags();
    renderDetail(filteredDocs(), false);
    searchInput?.focus();
  });

  hotTagsWrap?.addEventListener("click", event => {
    const btn = event.target.closest("[data-hot-query]");
    if (!btn || !searchInput) return;
    const kw = btn.dataset.hotQuery;
    searchInput.value = searchInput.value.trim() === kw ? "" : kw;
    syncHotTags();
    renderDetail(filteredDocs(), false);
  });

  levelSelect?.addEventListener("change", () => renderDetail(filteredDocs(), false));

  bookmarksOnlyBtn?.addEventListener("click", () => {
    bookmarksOnly = !bookmarksOnly;
    syncBookmarkUI();
    renderDetail(filteredDocs(), false);
  });

  bookmarkBtn?.addEventListener("click", () => {
    if (!activeDoc) return;
    if (bookmarks.has(activeDoc.id)) {
      bookmarks.delete(activeDoc.id);
      showToast("已取消收藏");
    } else {
      bookmarks.add(activeDoc.id);
      showToast(`已收藏《${activeDoc.title}》`);
    }
    writeStorage(BOOKMARKS_KEY, [...bookmarks]);
    syncBookmarkUI();
    renderList(filteredDocs());
  });

  tocToggleBtn?.addEventListener("click", () => {
    prefs.tocOpen = !prefs.tocOpen;
    writeStorage(PREFS_KEY, prefs);
    syncPrefsUI();
  });

  for (const btn of document.querySelectorAll("[data-font]")) {
    btn.addEventListener("click", () => {
      prefs.font = btn.dataset.font;
      writeStorage(PREFS_KEY, prefs);
      syncPrefsUI();
    });
  }

  for (const btn of document.querySelectorAll("[data-theme]")) {
    btn.addEventListener("click", () => {
      prefs.theme = btn.dataset.theme;
      writeStorage(PREFS_KEY, prefs);
      syncPrefsUI();
    });
  }

  printBtn?.addEventListener("click", () => window.print());

  hitPrevBtn?.addEventListener("click", () => activateHit(activeHitIndex - 1, true));
  hitNextBtn?.addEventListener("click", () => activateHit(activeHitIndex + 1, true));

  artJumpForm?.addEventListener("submit", event => {
    event.preventDefault();
    const raw = (artJumpInput?.value || "").trim().replace(/^第|条$/g, "");
    const num = chineseToArabic(raw);
    if (!num) {
      showToast("请输入有效的条文序号，例如 22 或 二十二");
      return;
    }
    if (!jumpToTarget(`art-${num}`)) {
      showToast(`当前法规未找到第 ${num} 条`);
    }
  });

  detailPane?.addEventListener("click", event => {
    const tocBtn = event.target.closest("[data-toc-target]");
    if (tocBtn) {
      jumpToTarget(tocBtn.dataset.tocTarget);
      return;
    }
    const copyBtn = event.target.closest("[data-copy-art]");
    if (copyBtn) {
      copyArticleCitation(copyBtn.dataset.copyArt);
    }
  });

  window.addEventListener("hashchange", () => applyHash(true));

  renderKpis();
  syncBookmarkUI();
  applyHash(false);
})();
