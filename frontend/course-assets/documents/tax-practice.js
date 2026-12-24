(() => {
  const byId = id => document.getElementById(id);
  const topics = byId("practice-topics");
  const list = byId("practice-questions");
  const pane = byId("practice-question");
  const progress = byId("practice-progress");
  const position = byId("practice-position");
  const previous = byId("practice-prev");
  const next = byId("practice-next");
  const searchInput = byId("practice-search");
  const statusSelect = byId("practice-status");
  const filterHint = byId("practice-filter-hint");
  const storageKey = "hongxin:tax-practice:v1";
  const escape = value => String(value ?? "").replace(/[&<>"']/g, character =>
    ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"})[character]);
  const questions = taxPracticeTopics.flatMap(topic => topic.questions.map(question => ({
    ...question,
    topic,
    searchText: [
      topic.title,
      question.title,
      question.scenario,
      question.prompt,
      question.theory,
      ...(question.steps || []),
      question.sourceTitle || taxPracticeSources[question.source] || "",
      question.citation || "",
      question.provision || "",
      question.policyText || ""
    ].join(" ").toLowerCase()
  })));
  let drafts = {};
  let active;
  try { drafts = JSON.parse(localStorage.getItem(storageKey)) || {}; } catch {}

  function save(change) {
    const draft = {...drafts[active.id], ...change};
    try {
      drafts = {...drafts, ...JSON.parse(localStorage.getItem(storageKey)), [active.id]: draft};
      localStorage.setItem(storageKey, JSON.stringify(drafts));
    } catch { drafts[active.id] = draft; }
  }

  function answerMarkup(question) {
    const references = [question.reference, question.relatedReference]
      .filter(Boolean).map(key => taxPracticeReferences[key]).filter(Boolean);
    const sourceTitle = question.sourceTitle || taxPracticeSources[question.source];
    const hasSteps = Array.isArray(question.steps) && question.steps.length > 0;
    const formattedSource = sourceTitle
      ? (sourceTitle.includes("《") ? escape(sourceTitle) : `《${escape(sourceTitle)}》`)
      : "";
    const theoryLabel = question.theoryLabel || (hasSteps ? "理论依据" : "税务解析");
    const provisionLabel = question.provisionLabel || "核对条款";
    const policyLabel = question.policyLabel || "查看政策依据原文";
    return `<section class="analysis-unlocked" aria-labelledby="practice-answer-title">
      <h4 tabindex="-1" id="practice-answer-title">参考答案</h4>
      <p class="practice-theory"><strong>${escape(theoryLabel)}</strong> ${escape(question.theory)}</p>
      ${hasSteps ? `<h4>实操步骤</h4><ol>${question.steps.map(step => `<li>${escape(step)}</li>`).join("")}</ol>` : ""}
      ${question.check ? `<p><strong>复核要点</strong> ${escape(question.check)}</p>` : ""}
      ${formattedSource ? `<p class="practice-source"><strong>资料出处</strong> ${formattedSource}${question.pages ? ` 第 ${escape(question.pages)} 页` : ""}</p>` : ""}
      ${question.citation ? `<p class="practice-source"><strong>原稿所列来源</strong> ${escape(question.citation)}</p>` : ""}
      ${question.provision ? `<p class="practice-source"><strong>${escape(provisionLabel)}</strong> ${escape(question.provision)}</p>` : ""}
      ${question.policyText ? `<details class="practice-policy"><summary>${escape(policyLabel)}</summary><div class="practice-policy-body">${escape(question.policyText)}</div></details>` : ""}
      ${references.length ? `<div class="practice-source"><strong>官方出处</strong>
        <ul>${references.map(({title, url}) => `<li><a href="${escape(url)}" target="_blank" rel="noopener">${escape(title)} ↗</a></li>`).join("")}</ul></div>` : ""}
    </section>`;
  }

  function filteredQuestions() {
    const query = (searchInput?.value || "").trim().toLowerCase();
    const terms = query ? query.split(/\s+/).filter(Boolean) : [];
    const status = statusSelect?.value || "all";
    const pool = terms.length ? questions : active.topic.questions.map(item =>
      questions.find(q => q.id === item.id)
    ).filter(Boolean);
    return {
      searching: terms.length > 0,
      items: pool.filter(question => {
        const done = Boolean(drafts[question.id]?.submitted);
        if (status === "done" && !done) return false;
        if (status === "todo" && done) return false;
        return terms.every(term => question.searchText.includes(term));
      })
    };
  }

  function renderDirectory() {
    topics.innerHTML = taxPracticeTopics.map(topic =>
      `<a href="#${topic.questions[0].id}"${topic === active.topic ? ' aria-current="true"' : ""}>${escape(topic.title)}<span class="practice-topic-count">（${topic.questions.length}）</span></a>`
    ).join("");
    const {searching, items} = filteredQuestions();
    if (filterHint) {
      filterHint.textContent = searching
        ? `全库匹配 ${items.length} 题`
        : (statusSelect?.value !== "all" ? `${active.topic.title} · 筛选出 ${items.length} 题` : "");
    }
    list.innerHTML = items.length ? items.map(question => `<li><a href="#${question.id}"${question.id === active.id ? ' aria-current="step"' : ""}>
      <span>${searching ? `<small class="practice-hit-topic">${escape(question.topic.title)}</small>` : ""}${escape(question.title)}</span>
      <span>${drafts[question.id]?.submitted ? "已作答" : "待作答"}</span></a></li>`).join("")
      : '<li class="practice-empty">当前筛选条件下暂无题目，可清空关键词或切换筛选状态。</li>';
    progress.textContent = `${questions.filter(question => drafts[question.id]?.submitted).length} / ${questions.length} 题已作答`;
  }

  function updateLink(link, question) {
    link.toggleAttribute("aria-disabled", !question);
    if (question) link.href = `#${question.id}`;
    else link.removeAttribute("href");
  }

  function render(moveFocus = false) {
    active = questions.find(question => `#${question.id}` === location.hash) || questions[0];
    const index = questions.indexOf(active);
    const draft = drafts[active.id];
    renderDirectory();
    position.textContent = `第 ${index + 1} / ${questions.length} 题`;
    updateLink(previous, questions[index - 1]);
    updateLink(next, questions[index + 1]);
    const hasSteps = Array.isArray(active.steps) && active.steps.length > 0;
    pane.innerHTML = `
      <p class="analysis-kicker">${escape(active.topic.title)}</p>
      <h3 id="practice-current" tabindex="-1">${escape(active.title)}</h3>
      ${active.scenario ? `<p class="business-facts">${escape(active.scenario)}</p>` : ""}
      <p class="practice-prompt"><strong>问题</strong> ${escape(active.prompt)}</p>
      <form id="practice-form" class="analysis-answer">
        <label for="practice-response">你的作答</label>
        <textarea id="practice-response" name="response" rows="4" maxlength="3000" required
          placeholder="写下你的判断、依据和操作顺序。">${escape(draft?.value)}</textarea>
        <button type="submit" class="analysis-primary">${draft?.submitted ? "更新作答" : "提交并查看参考答案"}</button>
      </form>
      ${draft?.submitted ? answerMarkup(active) : `<p class="analysis-locked">${hasSteps ? "提交后可查看理论依据、实操步骤、复核要点和资料出处。" : "提交后可查看税务解析、政策依据与资料出处。"}</p>`}`;
    if (moveFocus) byId("practice-current").focus();
  }

  pane.addEventListener("input", event => {
    if (event.target.id !== "practice-response") return;
    event.target.setCustomValidity("");
    save({value: event.target.value});
  });
  pane.addEventListener("submit", event => {
    event.preventDefault();
    const field = event.target.elements.response;
    const value = field.value.trim();
    if (!value) {
      field.setCustomValidity("请先写下你的判断。");
      field.reportValidity();
      return;
    }
    save({value, submitted: true});
    if (typeof taxProgress !== "undefined" && taxProgress.recordActivity) taxProgress.recordActivity("practice");
    render();
    byId("practice-answer-title").focus();
  });
  searchInput?.addEventListener("input", renderDirectory);
  statusSelect?.addEventListener("change", renderDirectory);
  window.addEventListener("hashchange", () => render(true));
  render();
})();
