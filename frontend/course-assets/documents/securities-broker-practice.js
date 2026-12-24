(() => {
  const byId = id => document.getElementById(id);
  const topbar = byId("sec-practice-topbar");
  if (topbar && window.self !== window.top) topbar.hidden = true;

  const topics = byId("sec-practice-topics");
  const list = byId("sec-practice-questions");
  const pane = byId("sec-practice-question");
  const progress = byId("sec-practice-progress");
  const position = byId("sec-practice-position");
  const previous = byId("sec-practice-prev");
  const next = byId("sec-practice-next");
  const sourceList = byId("sec-practice-source-list");
  const searchInput = byId("sec-practice-search");
  const statusSelect = byId("sec-practice-status");
  const filterHint = byId("sec-practice-filter-hint");
  const storageKey = "hongxin:securities-broker-practice:v1";

  const escape = value => String(value ?? "").replace(/[&<>"']/g, character =>
    ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"})[character]);

  const questions = securitiesBrokerPracticeTopics.flatMap(topic =>
    topic.questions.map(question => {
      const src = securitiesBrokerSources[question.source];
      return {
        ...question,
        topic,
        searchText: [
          topic.title,
          question.title,
          question.scenario || "",
          question.prompt || "",
          question.theory || "",
          ...(question.steps || []),
          question.provision || "",
          question.policyExcerpt || "",
          src ? `${src.broker} ${src.title}` : ""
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
    sourceList.innerHTML = Object.values(securitiesBrokerSources).map(source => `
      <li>
        <a href="${escape(source.readerUrl)}" target="_blank" rel="noopener">【${escape(source.broker)}】${escape(source.title)}（站内阅读） ↗</a>
        <span>${escape(source.broker)} · ${escape(source.date)} ·
          <a href="${escape(source.pdfUrl)}" target="_blank" rel="noopener">PDF 原件 ↗</a> ·
          <a href="${escape(source.url)}" target="_blank" rel="noopener">官网链接 ↗</a>
        </span>
        <p>${escape(source.scope)}</p>
      </li>`).join("");
  }

  function answerMarkup(question) {
    const src = securitiesBrokerSources[question.source];
    const hasSteps = Array.isArray(question.steps) && question.steps.length > 0;
    return `<section class="analysis-unlocked" aria-labelledby="sec-practice-answer-title">
      <h4 tabindex="-1" id="sec-practice-answer-title">参考答案与规则核验</h4>
      <p class="practice-theory"><strong>核心原理与规则</strong> ${escape(question.theory)}</p>
      ${hasSteps ? `<h4>分步解析与理性决策</h4><ol>${question.steps.map(step => `<li>${escape(step)}</li>`).join("")}</ol>` : ""}
      ${question.check ? `<p><strong>易错点与风控提示</strong> ${escape(question.check)}</p>` : ""}
      ${question.provision ? `<p class="practice-source"><strong>核对条款</strong> ${escape(question.provision)}</p>` : ""}
      ${question.policyExcerpt ? `<details class="practice-policy"><summary>查阅对应券商官方文件核心条文要点</summary><div class="practice-policy-body">${escape(question.policyExcerpt)}</div></details>` : ""}
      ${question.lessonNumber ? `<p class="practice-source"><strong>对应教案</strong> <a href="pdf-reader.html?doc=securities-lessons&amp;page=${question.lessonPage || 1}" target="_blank" rel="noopener">查看《证券投资学》第 ${question.lessonNumber} 次课配套教案 ↗</a></p>` : ""}
      ${src ? `<div class="practice-source"><strong>官方文件原件出处</strong>
        <ul>
          <li><a href="${escape(src.readerUrl)}" target="_blank" rel="noopener">站内逐页阅读：【${escape(src.broker)}】${escape(src.title)} ↗</a></li>
          <li><a href="${escape(src.pdfUrl)}" target="_blank" rel="noopener">打开官方 PDF 原件 ↗</a> · <a href="${escape(src.url)}" target="_blank" rel="noopener">访问${escape(src.broker)}官网原文（${escape(src.date)}） ↗</a></li>
        </ul></div>` : ""}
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
    topics.innerHTML = securitiesBrokerPracticeTopics.map(topic =>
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
    const src = securitiesBrokerSources[active.source];
    pane.innerHTML = `
      <p class="analysis-kicker">${escape(active.topic.title)}${src ? ` · ${escape(src.broker)}` : ""}</p>
      <h3 id="sec-practice-current" tabindex="-1">${escape(active.title)}</h3>
      <p class="business-facts">${escape(active.scenario)}</p>
      <p class="practice-prompt"><strong>问题</strong> ${escape(active.prompt)}</p>
      <form id="sec-practice-form" class="analysis-answer">
        <label for="sec-practice-response">你的作答</label>
        <textarea id="sec-practice-response" name="response" rows="5" maxlength="3000" required
          placeholder="分别写明涉及的券商规则/数值阈值、定量测算或风险识别过程与合规投资决策。">${escape(draft?.value)}</textarea>
        <button type="submit" class="analysis-primary">${draft?.submitted ? "更新作答" : "提交并查看参考答案"}</button>
      </form>
      ${draft?.submitted ? answerMarkup(active) : '<p class="analysis-locked">提交后可查看核心原理、分步解析、对应券商官方文件条文要点与 PDF 原件直达链接。</p>'}`;
    if (moveFocus) byId("sec-practice-current").focus();
  }

  pane.addEventListener("input", event => {
    if (event.target.id !== "sec-practice-response") return;
    event.target.setCustomValidity("");
    save({value: event.target.value});
  });
  pane.addEventListener("submit", event => {
    event.preventDefault();
    const field = event.target.elements.response;
    const value = field.value.trim();
    if (!value) {
      field.setCustomValidity("请先写下你的判断与测算要点。");
      field.reportValidity();
      return;
    }
    save({value, submitted: true});
    render();
    byId("sec-practice-answer-title").focus();
  });
  searchInput?.addEventListener("input", renderDirectory);
  statusSelect?.addEventListener("change", renderDirectory);
  window.addEventListener("hashchange", () => render(true));
  renderSources();
  render();
})();
