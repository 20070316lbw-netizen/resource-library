const taxApplicationIndex = (() => {
  const byId = id => document.getElementById(id);
  const {escape} = taxReview;
  const pdfByTopic = new Map();
  if (typeof taxApplicationPdfCases !== "undefined" && Array.isArray(taxApplicationPdfCases)) {
    for (const item of taxApplicationPdfCases) {
      if (!pdfByTopic.has(item.topicKey)) pdfByTopic.set(item.topicKey, []);
      pdfByTopic.get(item.topicKey).push({
        id: item.id,
        label: item.topicLabel,
        title: item.title,
        sourceBook: item.sourceBook,
        facts: item.facts,
        answerText: item.answerText,
        guidance: item.guidance
      });
    }
  }
  const topics = [
    ["vat", "增值税"],
    ["consumption", "消费税"],
    ["corporate", "企业所得税"],
    ["personal", "个人所得税"],
    ["other", "其他税种"],
    ["international", "国际税收"]
  ].map(([key, label]) => {
    const htmlItems = (key === "vat" || key === "consumption" || key === "corporate" || key === "other")
      ? supplementalCases["税法"].filter(entry => isTaxProblemAnalysis(entry) && entry.path.includes(`/tax-${key}.html#case-`))
          .map(entry => {
            const [filename, anchor] = entry.path.split("/").pop().split("#");
            const id = `${key}-${anchor.slice("case-".length)}`;
            return {id, filename, anchor, label, title: entry.title.replace(/^\d+\s*[.、．]\s*/, ""),
              facts: taxApplicationScenarios[id], guidance: taxApplicationGuidance(id)};
          })
      : [];
    return {key, label, items: [...htmlItems, ...(pdfByTopic.get(key) || [])]};
  });
  const all = topics.flatMap(topic => topic.items);
  const options = [{key: "all", label: "全部问题", items: all}, ...topics];
  const controls = byId("analysis-filter");
  const query = byId("analysis-query");
  const results = byId("analysis-results");
  const detail = byId("analysis-question");
  const storageKey = "hongxin:tax-application-practice:v1";
  let current = options[0];
  let active = null;
  let round = null;
  let revealed = false;
  let notes = {};
  try { notes = JSON.parse(localStorage.getItem(storageKey)) || {}; } catch {}

  byId("analysis-total").textContent = `全库共 ${all.length} 道综合应用分析题，先写判断与依据，再对照参考解析。`;
  controls.innerHTML = options.map(({key, label, items}) => `
    <button type="button" data-analysis="${key}" aria-pressed="false">${label}（${items.length}）</button>`).join("");

  function matches() {
    const terms = query.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return current.items.filter(entry => terms.every(term => `${entry.title} ${entry.guidance?.label || entry.label} ${entry.facts || ""}`.toLowerCase().includes(term)));
  }

  function renderList() {
    const entries = matches();
    byId("analysis-count").textContent = entries.length ? "" : "没有找到匹配的实务问题。";
    results.innerHTML = entries.map(entry => `<li><button type="button" data-problem="${entry.id}"
      ${active?.id === entry.id ? 'aria-current="true"' : ""}>
      <strong>${escape(entry.title)}</strong><span>${escape(entry.label)}${notes[entry.id] ? " · 已作答" : ""}</span></button></li>`).join("") ||
      "<li>没有匹配问题，试试其他关键词。</li>";
    byId("start-analysis-round").disabled = !entries.length;
  }

  function renderProblem() {
    if (!active) {
      detail.innerHTML = '<h3>请选择一道问题</h3><p>可以按税种筛选，也可以搜索后开始一轮挑战。</p>';
      return;
    }
    const note = notes[active.id] || "";
    const label = round ? `本轮第 ${round.index + 1} / ${round.items.length} 题 · ${active.label}` : `单题练习 · ${active.label}`;
    detail.innerHTML = `
      <p class="analysis-kicker">${label}</p>
      ${round ? `<progress max="${round.items.length}" value="${round.index + Number(revealed)}" aria-label="本轮作答进度"></progress>` : ""}
      <h3 id="active-analysis" tabindex="-1">${escape(active.title)}</h3>
      ${active.facts ? (active.facts.length > 450 ?
        `<details class="analysis-case-facts"><summary>阅读题目资料</summary><p class="business-facts">${escape(active.facts)}</p></details>` :
        `<p class="business-facts">${escape(active.facts)}</p>`) : ""}
      <div class="analysis-response-layout">
        ${guidanceMarkup(active.guidance)}
        <form class="analysis-answer" id="analysis-answer">
          <label for="analysis-response">你的判断与依据</label>
          <textarea id="analysis-response" name="response" rows="4" maxlength="3000" required placeholder="先写处理结论，再说明依据和需要核对的条件。">${escape(note)}</textarea>
          <button type="submit" class="analysis-primary">${revealed ? "更新作答" : "提交并解锁解析"}</button>
        </form>
      </div>
      ${revealed ? answerMarkup() : `<p class="analysis-locked">提交作答后可查看对应问题的参考答案。</p>`}`;
  }

  function guidanceMarkup(guide) {
    if (!guide) return "";
    const {chapter, point, label, steps} = guide;
    const studyIndex = taxStudyPoints[chapter]?.findIndex(([title]) => title === point) ?? -1;
    const referenceIndex = taxPdfTopics[chapter]?.findIndex(([title]) => title === point) ?? -1;
    const location = studyIndex >= 0 ? `topic=s${chapter}-${studyIndex}` :
      referenceIndex >= 0 ? `topic=p${chapter}-${referenceIndex}` : `chapter=${chapter}`;
    return `<aside class="analysis-guidance" aria-label="答题提示">
      <div><h4>知识点提示</h4><p>${escape(label)}</p>
        <a href="tax-knowledge.html#${location}" target="_blank" rel="noopener">在知识星图中查看${escape(point)} ↗</a></div>
      <div><h4>思考逻辑</h4><ol>${steps.map(step => `<li>${escape(step)}</li>`).join("")}</ol></div>
    </aside>`;
  }

  function answerMarkup() {
    if (active.answerText) {
      const assessment = taxProgress.result("application", `analysis:${active.id}`);
      const esc = value => String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
      const blocks = active.answerText.split(/\n+/).filter(Boolean).map(line => {
        if (line.includes(" | ")) {
          return `<div class="analysis-table-row">${line.split(" | ").map(cell => `<span>${esc(cell.trim())}</span>`).join("")}</div>`;
        }
        return `<p>${esc(line)}</p>`;
      }).join("");
      return `<section class="analysis-unlocked">
        <div class="analysis-answer-heading"><h4 tabindex="-1">参考答案与详细解析</h4>
          ${active.sourceBook ? `<span class="analysis-source-badge">${esc(active.sourceBook)}</span>` : ""}</div>
        <div class="analysis-inline-answer">${blocks}</div>
        ${taxProgress.reviewMarkup(active.id, assessment, "analysis-primary")}
        ${round ? `<button type="button" class="analysis-primary" data-analysis-next>
          ${round.index + 1 === round.items.length ? "看本轮结果" : "下一题 →"}</button>` : ""}
      </section>`;
    }
    const original = `${active.filename}#${active.anchor}`;
    const assessment = taxProgress.result("application", `analysis:${active.id}`);
    const embed = `${active.filename}?view=analysis#${active.anchor}`;
    return `<section class="analysis-unlocked">
      <div class="analysis-answer-heading"><h4 tabindex="-1">参考答案与原文解析</h4>
        <a href="${original}" target="_blank" rel="noopener">在新标签页阅读 ↗</a></div>
      <iframe title="${escape(active.title)}的原文解析" src="${embed}"></iframe>
      ${taxProgress.reviewMarkup(active.id, assessment, "analysis-primary")}
      ${round ? `<button type="button" class="analysis-primary" data-analysis-next>
        ${round.index + 1 === round.items.length ? "看本轮结果" : "下一题 →"}</button>` : ""}
    </section>`;
  }

  function pickProblem(entry) {
    active = entry;
    revealed = false;
    renderList();
    renderProblem();
  }

  function select(key, id = null) {
    current = options.find(option => option.key === key) || options[0];
    round = null;
    for (const button of controls.querySelectorAll("button")) {
      button.setAttribute("aria-pressed", String(button.dataset.analysis === current.key));
    }
    const entries = matches();
    pickProblem(entries.find(entry => entry.id === id) || entries[0] || null);
  }

  function saveLocation() {
    const params = new URLSearchParams({layer: "application", analysis: current.key});
    if (active) params.set("problem", active.id);
    history.replaceState(null, "", `#${params}`);
  }

  controls.addEventListener("click", event => {
    const name = event.target.closest("[data-analysis]")?.dataset.analysis;
    if (!name) return;
    select(name);
    saveLocation();
  });

  query.addEventListener("input", () => {
    const entries = matches();
    if (!round && !entries.includes(active)) pickProblem(entries[0] || null);
    else renderList();
  });

  results.addEventListener("click", event => {
    const id = event.target.closest("[data-problem]")?.dataset.problem;
    if (!id) return;
    round = null;
    pickProblem(matches().find(entry => entry.id === id));
    saveLocation();
    byId("active-analysis").focus({preventScroll: true});
  });

  byId("start-analysis-round").addEventListener("click", () => {
    const items = [...matches()];
    if (!items.length) return;
    const length = Math.min(3, items.length);
    const chosen = Array.from({length}, () => items.splice(Math.floor(Math.random() * items.length), 1)[0]);
    round = {items: chosen, index: 0};
    pickProblem(chosen[0]);
    byId("active-analysis").focus({preventScroll: true});
  });

  detail.addEventListener("submit", event => {
    if (event.target.id !== "analysis-answer" || !active) return;
    event.preventDefault();
    const field = event.target.elements.response;
    const answer = field.value.trim();
    if (!answer) {
      field.setCustomValidity("请先写下你的判断与依据。");
      field.reportValidity();
      field.addEventListener("input", () => field.setCustomValidity(""), {once: true});
      return;
    }
    notes[active.id] = answer;
    taxProgress.answer("application", `analysis:${active.id}`, null);
    try { localStorage.setItem(storageKey, JSON.stringify(notes)); } catch {}
    renderList();
    if (revealed) return;
    revealed = true;
    detail.querySelector(".analysis-locked").outerHTML = answerMarkup();
    if (round) detail.querySelector("progress").value = round.index + 1;
    detail.querySelector(".analysis-unlocked h4").focus();
  });

  detail.addEventListener("click", event => {
    const review = event.target.closest("[data-tax-review]");
    if (review && active && review.getAttribute("aria-pressed") !== "true") {
      for (const button of review.parentElement.querySelectorAll("[data-tax-review]")) {
        button.setAttribute("aria-pressed", String(button === review));
      }
      taxProgress.answer("application", `analysis:${active.id}`, review.dataset.taxReview === "true");
      return;
    }
    if (!event.target.closest("[data-analysis-next]") || !round || !revealed) return;
    round.index++;
    if (round.index < round.items.length) {
      pickProblem(round.items[round.index]);
      byId("active-analysis").focus({preventScroll: true});
      return;
    }
    detail.innerHTML = `<h3 tabindex="-1">本轮完成</h3><p>已作答 ${round.items.length} 道实务问题。可以再闯一轮，或从目录选题复盘。</p>`;
    detail.querySelector("h3").focus();
    round = null;
  });

  return {select};
})();
