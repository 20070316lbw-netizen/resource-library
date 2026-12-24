(() => {
  const byId = id => document.getElementById(id);
  const topics = byId("integration-topics");
  const list = byId("integration-questions");
  const pane = byId("integration-question");
  const progress = byId("integration-progress");
  const position = byId("integration-position");
  const previous = byId("integration-prev");
  const next = byId("integration-next");
  const sourceList = byId("integration-source-list");
  const searchInput = byId("integration-search");
  const statusSelect = byId("integration-status");
  const filterHint = byId("integration-filter-hint");
  const storageKey = "hongxin:tax-planning-integration:v1";
  const escape = value => String(value ?? "").replace(/[&<>"']/g, character =>
    ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"})[character]);
  const questions = taxPlanningIntegrationTopics.flatMap(topic =>
    topic.questions.map(question => {
      const src = taxPlanningIntegrationSources[question.source];
      return {
        ...question,
        topic,
        searchText: [
          topic.title,
          question.title,
          question.lessonTitle || "",
          question.scenario || "",
          question.prompt || "",
          question.theory || "",
          ...(question.steps || []),
          question.provision || "",
          src ? src.title : ""
        ].join(" ").toLowerCase()
      };
    })
  );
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

  function renderSources() {
    if (!sourceList) return;
    sourceList.innerHTML = Object.values(taxPlanningIntegrationSources).map(source => `
      <li>
        <a href="${escape(source.url)}" target="_blank" rel="noopener">${escape(source.title)} ↗</a>
        <span>${escape(source.issuer)} · ${escape(source.date)}</span>
        <p>${escape(source.scope)}</p>
      </li>`).join("");
  }

  function answerMarkup(question) {
    const src = taxPlanningIntegrationSources[question.source];
    const hasSteps = Array.isArray(question.steps) && question.steps.length > 0;
    const theoryLabel = question.theoryLabel || "理论依据";
    return `<section class="analysis-unlocked" aria-labelledby="integration-answer-title">
      <h4 tabindex="-1" id="integration-answer-title">参考答案</h4>
      <p class="practice-theory"><strong>${escape(theoryLabel)}</strong> ${escape(question.theory)}</p>
      ${hasSteps ? `<h4>业财税一体化操作步骤</h4><ol>${question.steps.map(step => `<li>${escape(step)}</li>`).join("")}</ol>` : ""}
      ${question.check ? `<p><strong>风险与复核要点</strong> ${escape(question.check)}</p>` : ""}
      ${question.provision ? `<p class="practice-source"><strong>核对条款</strong> ${escape(question.provision)}</p>` : ""}
      ${question.lessonNumber ? `<p class="practice-source"><strong>对应教案</strong> <a href="tax-planning-lessons-mapped.html#lesson-${question.lessonNumber}" target="_blank" rel="noopener">查看第 ${question.lessonNumber} 次课完整教案与案例导图 ↗</a></p>` : ""}
      ${src ? `<div class="practice-source"><strong>资料与指引出处</strong>
        <ul><li><a href="${escape(src.url)}" target="_blank" rel="noopener">${escape(src.title)}（${escape(src.issuer)}，${escape(src.date)}） ↗</a></li></ul></div>` : ""}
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
    topics.innerHTML = taxPlanningIntegrationTopics.map(topic =>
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
      <h3 id="integration-current" tabindex="-1">${escape(active.title)}</h3>
      <p class="business-facts">${escape(active.scenario)}</p>
      <p class="practice-prompt"><strong>问题</strong> ${escape(active.prompt)}</p>
      <form id="integration-form" class="analysis-answer">
        <label for="integration-response">你的作答</label>
        <textarea id="integration-response" name="response" rows="5" maxlength="3000" required
          placeholder="分别写明业务实质判断、财务核算处理与税务申报/政策依据要点。">${escape(draft?.value)}</textarea>
        <button type="submit" class="analysis-primary">${draft?.submitted ? "更新作答" : "提交并查看参考答案"}</button>
      </form>
      ${draft?.submitted ? answerMarkup(active) : `<p class="analysis-locked">${hasSteps ? "提交后可查看理论依据、业财税一体化操作步骤与官方政策指引出处。" : "提交后可查看答案与学科迁移、政策出处与对应教案导图链接。"}</p>`}`;
    if (moveFocus) byId("integration-current").focus();
  }

  pane.addEventListener("input", event => {
    if (event.target.id !== "integration-response") return;
    event.target.setCustomValidity("");
    save({value: event.target.value});
  });
  pane.addEventListener("submit", event => {
    event.preventDefault();
    const field = event.target.elements.response;
    const value = field.value.trim();
    if (!value) {
      field.setCustomValidity("请先写下你的分析与判断。");
      field.reportValidity();
      return;
    }
    save({value, submitted: true});
    render();
    byId("integration-answer-title").focus();
  });
  searchInput?.addEventListener("input", renderDirectory);
  statusSelect?.addEventListener("change", renderDirectory);
  window.addEventListener("hashchange", () => render(true));
  renderSources();
  render();
})();
