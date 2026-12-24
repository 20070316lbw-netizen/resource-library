function taxFoundation(lessons) {
  const {escape} = taxReview;
  const byId = id => document.getElementById(id);
  const chapterNames = taxKnowledge.chapters.map(([title]) => title);
  chapterNames.push("专题补充（非税收入与跨章综合）");
  const chapterSelect = byId("foundation-chapter");
  const pointSelect = byId("foundation-point");
  const sourceSelect = byId("foundation-source");
  const search = byId("foundation-search");
  const results = byId("foundation-results");
  const dialog = byId("foundation-detail");
  const questionPanel = byId("foundation-question");
  const pageSize = 24;
  let page = 0;
  let selected;
  let opener;
  let entries;

  const termsOf = value => String(value ?? "").normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  const referenceTerms = {
    "税法的概念与特点": ["税法的特点", "税法法律性质", "税法的调整对象", "税收的特征"],
    "税法的效力与解释": ["税法的时间效力", "税法的空间效力", "对人的效力"],
    "增值税的类型(三种)": ["增值税的类型", "生产型增值税", "收入型增值税", "消费型增值税", "对外购固定资产"],
    "增值税纳税人与扣缴义务人的基本规定": ["增值税纳税人和扣缴义务人", "增值税的扣缴义务人"],
    "增值税征税范围的规定": ["计征增值税", "收增值税的服务", "租赁服务", "交通运输服务", "金融服务", "建筑服务"],
    "消费税的纳税人和纳税环节": ["消费税的征收环节", "征收消费税的环节"],
    "消费税税目": ["征收增值税和消费税", "销售行为应缴纳消费税", "属于消费税征税范围"],
    "消费税计税依据": ["消费税计税销售额", "计算消费税销售额"],
    "所得来源地的确定": ["企业所得税来源", "所得的来源地"],
    "一般收入的确认": ["完工进度", "完成工作量", "确认企业所得税应税", "工期进度", "确认企业所得税收入"],
    "居民身份与所得分类": ["特许权使用费所得", "偶然所得", "薪金所得", "劳务报酬所得", "稿酬所得"],
    "减免税优惠": ["不缴纳个人所得税", "免征个人所得税"],
    "营业成本的扣除": ["销售成本的扣除"],
    "关税纳税人与征税对象": ["关税纳税人", "关税的纳税义务人"],
    "征收关税的特殊情形": ["暂不缴纳关税", "暂时进境", "暂时出境"],
    "关税退还": ["关税退税", "退还关税", "多缴关税"],
    "扣除项目及其金额": ["房地产开发成本", "房地产开发费用"],
    "国际税收概述及原则": ["国际税收产生的基础", "国际税收的产生"],
    "税收管辖权": ["居民身份", "法人居民", "自然人居民", "来源地管辖"],
    "税收协定与待遇": ["加比规则", "缔约国双方", "中新协定", "常设机构", "受益所有人"]
  };
  const topicMap = new Map();
  const topics = chapterNames.map((title, chapter) => {
    const study = (taxStudyPoints[chapter] || []).map(([name, tags, , description], index) => ({
      name, description, id: `s${chapter}-${index}`, terms: [name, ...tags.split("|"), ...(referenceTerms[name] || [])].map(termsOf)
    }));
    const references = (taxPdfTopics[chapter] || []).map(([name, , , subject, description], index) => ({
      name, subject, description, id: `p${chapter}-${index}`, terms: [name, ...(referenceTerms[name] || [])].map(termsOf)
    }));
    const root = {name: title, id: `c${chapter}`, terms: []};
    const list = [root, ...study, ...references].map(point => ({...point, chapter}));
    for (const point of list) topicMap.set(point.id, point);
    return list;
  });

  const subjectChapters = new Map(taxFoundationSource.banks.filter(bank => bank.chapter < 14)
    .map(({subject, chapter}) => [subject, chapter]));
  const lessonChapters = [0, 0, 12, 12, 12, 0, ...Array(12).fill(1), 2, 2, 2,
    ...Array(9).fill(3), ...Array(10).fill(4), 9, 8, 10, 10, 7, 5, 12, 14];

  function matchPoint(item, chapter, subject) {
    const parts = item.parts || [item];
    const prompt = termsOf([item.title, item.prompt, ...parts.map(part => part.prompt)].join(" "));
    const context = termsOf(parts.map(part => [part.reference, ...Object.values(part.options || {})].join(" ")).join(" "));
    if (chapter === 14 && subject !== "非税收入") {
      const candidates = [...subjectChapters.entries()].filter(([name]) =>
        name !== "税法基本原理" && prompt.includes(name.replace("城市维护建设税", "城建税")));
      const mention = candidates.sort(([a], [b]) => b.length - a.length)[0];
      if (mention) [subject, chapter] = mention;
    }
    const candidates = topics[chapter];
    let best = candidates[0];
    let highest = 0;
    for (const candidate of candidates.slice(1)) {
      if (subject && candidate.subject && candidate.subject !== subject) continue;
      const matches = candidate.terms.filter(term => term.length >= 2);
      const score = Math.max(0, ...matches.map(term =>
        (prompt.includes(term) ? 5 : context.includes(term) && term.length >= 3 ? 2 : 0) * Math.min(12, term.length)));
      const finalScore = score + (score && candidate.id.startsWith("s") ? 1 : 0);
      if (finalScore > highest) {
        highest = finalScore;
        best = candidate;
      }
    }
    return best;
  }

  function makeEntry(item, source, label, chapter, subject) {
    const point = matchPoint(item, chapter, subject);
    const stem = item.title || item.prompt.split("\n")[0];
    let associated = point;
    if (point.id === "c14" && subject === "非税收入") {
      associated = {id:"non-tax", chapter:14, name:"政府非税收入", description:"先区分收入项目，再核对缴费主体、计征依据和适用期间。"};
      topicMap.set(associated.id, associated);
    }
    const parts = item.parts?.map(part => {
      const specific = matchPoint(part, associated.chapter, subject);
      return {...part, point: specific.id.startsWith("c") ? associated : specific};
    });
    const points = [associated, ...(parts || []).map(part => part.point)];
    const searchable = termsOf([stem, item.prompt, label, subject, chapterNames[associated.chapter], ...points.map(point => point.name)].join(" "));
    return {...item, parts, source, label, title: stem, point: associated, points, searchable};
  }

  function getEntries() {
    if (entries) return entries;
    const imported = taxFoundationSource.banks.flatMap(bank => bank.questions.map(item =>
      makeEntry(item, bank.book, `${bank.title} · ${item.group} · 第 ${item.number} 题`, bank.chapter, bank.subject)));
    const fromLessons = lessons.flatMap(lesson => lesson.foundation.map((item, index) => makeEntry({
      title: item.title,
      prompt: item.choice.prompt,
      options: Object.fromEntries(item.choice.choices.map((choice, i) => ["ABCD"[i], choice])),
      answer: item.choice.correct, reference: item.reference, kind: "单选题"
    }, "课次配套", `第 ${lesson.number} 课 · 第 ${index + 1} 题`, lessonChapters[lesson.number - 1])));
    entries = [...imported, ...fromLessons].map((entry, id) => ({...entry, id}));
    byId("foundation-summary").textContent = "按知识星图章节查找分章题与课次配套题，打开题目即可查看对应知识点。";
    return entries;
  }

  function chapterLink(chapter, point = "") {
    const hash = new URLSearchParams();
    if (point && /^[sp]/.test(point)) hash.set("topic", point);
    else if (chapter !== "" && +chapter < 14) hash.set("chapter", chapter);
    return `tax-knowledge.html${hash.size ? "#" + hash : ""}`;
  }

  function options(select, empty, pairs) {
    select.innerHTML = `<option value="">${empty}</option>` + pairs.map(([id, name]) =>
      `<option value="${escape(id)}">${escape(name)}</option>`).join("");
  }

  function syncPointOptions() {
    const current = pointSelect.value;
    const chapter = chapterSelect.value;
    const points = [...new Map(getEntries().filter(entry =>
      (chapter === "" || entry.point.chapter === +chapter) && (!sourceSelect.value || entry.source === sourceSelect.value))
      .flatMap(entry => entry.points.map(point => [point.id, point]))).values()]
      .sort((a,b) => a.chapter - b.chapter || a.name.localeCompare(b.name, "zh-CN"));
    options(pointSelect, "全部知识点", points.map(point => [point.id, point.id.startsWith("c") ? `${point.name} · 章内综合` : point.name]));
    if (points.some(point => point.id === current)) pointSelect.value = current;
  }

  function save() {
    const query = new URLSearchParams({layer:"foundation"});
    for (const [name, value] of [["chapter", chapterSelect.value], ["point", pointSelect.value], ["source", sourceSelect.value], ["q", search.value.trim()]]) {
      if (value !== "") query.set(name, value);
    }
    history.replaceState(null, "", "#" + query);
  }

  function render() {
    const chapter = chapterSelect.value;
    const point = pointSelect.value;
    const source = sourceSelect.value;
    const terms = search.value.trim().split(/\s+/).map(termsOf).filter(Boolean);
    const matches = getEntries().filter(item => (chapter === "" || item.point.chapter === +chapter)
      && (!point || item.points.some(topic => topic.id === point)) && (!source || item.source === source)
      && terms.every(term => item.searchable.includes(term)));
    const pages = Math.max(1, Math.ceil(matches.length / pageSize));
    page = Math.min(page, pages - 1);
    byId("foundation-count").textContent = matches.length ? "" : "没有找到匹配的题目。";
    byId("foundation-page").textContent = `${page + 1} / ${pages}`;
    byId("foundation-pages").hidden = pages === 1;
    byId("foundation-prev").disabled = page === 0;
    byId("foundation-next").disabled = page === pages - 1;
    byId("foundation-map-link").href = chapterLink(chapter, point);
    results.innerHTML = matches.length ? matches.slice(page * pageSize, (page + 1) * pageSize).map(item => `
      <li><button type="button" data-foundation-question="${item.id}" aria-haspopup="dialog">
        <small>${escape(item.label)} · ${escape(item.kind)}</small>
        <strong>${escape(item.title)}</strong><span>${escape(item.point.name)}</span>
      </button></li>`).join("") : '<li class="no-results">当前筛选下没有题目。可切换到本章全部知识点。</li>';
  }

  function selectedEntry() {
    return getEntries()[selected];
  }

  function responseFields(item, index, forceMultiple) {
    const entries = Object.entries(item.options || {});
    const multiple = forceMultiple || item.answer?.length > 1;
    const prompt = `<p class="foundation-prompt">${escape(item.prompt)}</p>`;
    const controls = entries.length ? `<fieldset><legend>${multiple ? "可选多项" : "请选择一项"}</legend>${entries.map(([letter, label]) => `
      <label class="bank-option"><input type="${multiple ? "checkbox" : "radio"}" name="choice" value="${letter}"><strong>${letter}</strong><span>${escape(label)}</span></label>`).join("")}</fieldset>`
      : '<label>你的作答<textarea name="answer" rows="3" required></textarea></label>';
    return `<form class="answer-form" data-foundation-part="${index}">${prompt}${controls}
      <button type="submit" class="draw-button">提交并查看解析</button></form><div class="bank-feedback" aria-live="polite"></div>`;
  }

  function open(id, trigger) {
    selected = id;
    const item = selectedEntry();
    const point = item.point;
    const pointLink = point.chapter < 14
      ? `<a href="${chapterLink(point.chapter, point.id)}" target="_blank" rel="noopener">在思维导图中查看${point.id.startsWith("c") ? "本章" : "知识点"} ↗</a>` : "";
    opener = trigger;
    questionPanel.innerHTML = `<p class="foundation-meta">${escape(item.label)}</p><h2 id="foundation-question-title" tabindex="-1">${escape(item.kind)} · ${escape(point.name)}</h2>
      <details class="foundation-knowledge"><summary>查看关联知识点</summary>
        <h3>${escape(point.name)}</h3>${point.description ? `<p>${escape(point.description.split("\n").slice(0,4).join("\n"))}</p>` : ""}
        ${pointLink}</details>
      ${item.parts ? `<p class="foundation-prompt">${escape(item.prompt)}</p>` : ""}
      ${(item.parts || [item]).map((part,index) => `
        <section class="foundation-part">${item.parts ? `<h3>第 ${part.number} 小题</h3>
          <p class="foundation-meta">关联知识点 ${part.point.chapter < 14 && !part.point.id.startsWith("c") ?
            `<a href="${chapterLink(part.point.chapter, part.point.id)}" target="_blank" rel="noopener">${escape(part.point.name)} ↗</a>` :
            escape(part.point.name)}</p>` : ""}${responseFields(part, index, item.kind === "多选题")}</section>`).join("")}`;
    dialog.showModal();
    dialog.scrollTop = 0;
    byId("foundation-question-title").focus({preventScroll: true});
  }

  results.addEventListener("click", event => {
    const button = event.target.closest("[data-foundation-question]");
    if (button) open(+button.dataset.foundationQuestion, button);
  });
  questionPanel.addEventListener("submit", event => {
    event.preventDefault();
    const form = event.target;
    const item = selectedEntry();
    const part = item.parts?.[+form.dataset.foundationPart] || item;
    const data = new FormData(form);
    const choice = data.getAll("choice").sort().join("");
    const response = String(data.get("answer") || "").trim();
    const feedback = form.nextElementSibling;
    if (!choice && !response) {
      feedback.textContent = "请选择答案后提交。";
      return;
    }
    const available = part.answer && [...part.answer].every(letter => Object.hasOwn(part.options || {}, letter));
    const correct = available && choice === part.answer;
    const id = `question:${part.prompt.trim()}`;
    taxProgress.answer("foundation", id, available ? correct : null);
    const heading = available ? (correct ? "回答正确" : `原书参考答案 ${part.answer}`)
      : "当前资料未提供可核对的选项答案";
    feedback.innerHTML = `<div class="answer-result"${available ? ` data-correct="${correct}"` : ""}>
      <strong>${escape(heading)}</strong>${part.reference ? `<p class="foundation-prompt">${escape(part.reference)}</p>` : ""}</div>`;
  });
  dialog.addEventListener("close", () => opener?.focus());
  for (const field of [chapterSelect, sourceSelect, pointSelect]) {
    field.addEventListener("change", () => {
      if (field === chapterSelect) pointSelect.value = "";
      if (field !== pointSelect) syncPointOptions();
      page = 0;
      render();
      save();
    });
  }
  search.addEventListener("input", () => { page = 0; render(); save(); });
  for (const [id, amount] of [["foundation-prev", -1], ["foundation-next", 1]]) {
    byId(id).addEventListener("click", () => {
      page += amount;
      render();
      byId("foundation-count").scrollIntoView({block: "center"});
      results.querySelector("button")?.focus({preventScroll: true});
    });
  }

  return {
    load(query) {
      const all = getEntries();
      options(chapterSelect, "全部章节", chapterNames.map((title, i) => [i,title]));
      options(sourceSelect, "全部来源", [...new Set(all.map(item => item.source))].map(source =>
        [source, ["课次配套", "税法习题册", "2026注会600母题", "2026只做好题"].includes(source) ? source : `轻一整理 · ${source}`]));
      const renderNotesPanel = () => {
        const host = document.getElementById("foundation-notes-container");
        if (!host || typeof taxFoundationNotes === "undefined") return;
        const chVal = chapterSelect.value;
        const hasCh = chVal !== "" && chapterNames[+chVal];
        const chIdx = hasCh ? +chVal : -1;
        const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
        const mnems = (taxFoundationNotes.mnemonics || []).filter(m => !hasCh || m.chapter === chIdx);
        const fills = taxFoundationNotes.fillNotes || [];
        const activeFillCh = hasCh ? chIdx : (Number(host.dataset.fillCh) || 0);
        const activeFill = fills.find(c => c.chapter === activeFillCh) || fills[0];
        const wasOpen = host.querySelector("details")?.open ?? false;
        host.innerHTML = `<details class="foundation-notes-panel"${wasOpen ? " open" : ""}>
          <summary><span>核心速记口诀与高频考点精要</span><span class="notes-meta">速记口诀 ${mnems.length} 条 · 默写高频考点 ${activeFill ? activeFill.count : 0} 项（点击展开背诵）</span></summary>
          <div class="notes-tabs" role="tablist">
            <button type="button" class="notes-tab" data-notes-tab="mnemonics" aria-selected="${host.dataset.tab !== "fill"}">速记口诀（${mnems.length}）</button>
            <button type="button" class="notes-tab" data-notes-tab="fill" aria-selected="${host.dataset.tab === "fill"}">默写本高频考点（${hasCh ? chapterNames[chIdx] : "14章全览"}）</button>
          </div>
          <div class="notes-pane" data-notes-pane="mnemonics"${host.dataset.tab === "fill" ? " hidden" : ""}>
            <div class="mnemonics-grid">${mnems.map(m => `<article class="mnemonic-card">
              <div class="mnemonic-head"><span class="mnemonic-ch">${esc(m.chapterName)}</span><strong>#${m.number} ${esc(m.title)}</strong></div>
              <p>${esc(m.content)}</p>
            </article>`).join("") || `<p class="notes-empty">当前章节暂无速记口诀条目。</p>`}</div>
          </div>
          <div class="notes-pane" data-notes-pane="fill"${host.dataset.tab !== "fill" ? " hidden" : ""}>
            ${!hasCh ? `<div class="fill-chapter-pills">${fills.map(f => `<button type="button" class="fill-ch-btn" data-fill-ch="${f.chapter}" aria-pressed="${f.chapter === activeFillCh}">${esc(f.chapterName.replace(/ .*$/, ""))}</button>`).join("")}</div>` : ""}
            ${activeFill ? `<h4 class="fill-ch-heading">${esc(activeFill.chapterName)}（核心默写 ${activeFill.count} 项）</h4>
            <ol class="fill-points-list">${activeFill.points.map(p => `<li><strong>${esc(p.label)}：</strong><span>${esc(p.text)}</span></li>`).join("")}</ol>` : ""}
          </div>
        </details>`;
        host.querySelectorAll(".notes-tab").forEach(btn => {
          btn.onclick = () => {
            host.dataset.tab = btn.dataset.notesTab;
            host.querySelectorAll(".notes-tab").forEach(b => b.setAttribute("aria-selected", String(b === btn)));
            host.querySelectorAll(".notes-pane").forEach(p => { p.hidden = p.dataset.notesPane !== host.dataset.tab; });
          };
        });
        host.querySelectorAll(".fill-ch-btn").forEach(btn => {
          btn.onclick = () => {
            host.dataset.fillCh = btn.dataset.fillCh;
            host.dataset.tab = "fill";
            renderNotesPanel();
            const det = host.querySelector("details");
            if (det) det.open = true;
          };
        });
      };
      if (!chapterSelect.dataset.notesBound) {
        chapterSelect.dataset.notesBound = "1";
        chapterSelect.addEventListener("change", renderNotesPanel);
      }
      queueMicrotask(renderNotesPanel);
      const defaultChapter = topicMap.get(query.get("point"))?.chapter;
      const chapter = query.get("chapter") ?? defaultChapter ?? "";
      chapterSelect.value = chapter === "" || chapterNames[+chapter] ? chapter : "";
      sourceSelect.value = [...sourceSelect.options].some(option => option.value === query.get("source")) ? query.get("source") : "";
      syncPointOptions();
      const point = query.get("point");
      if (point && chapterSelect.value && /^[sp]/.test(point) && topicMap.has(point) &&
          ![...pointSelect.options].some(option => option.value === point)) {
        pointSelect.add(new Option(topicMap.get(point).name, point));
      }
      pointSelect.value = [...pointSelect.options].some(option => option.value === point) ? point : "";
      search.value = query.get("q") || "";
      page = 0;
      render();
    }
  };
}
