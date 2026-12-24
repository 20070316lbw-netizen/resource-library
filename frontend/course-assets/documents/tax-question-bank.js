(() => {
  "use strict";

  const {groups, guide} = taxQuestionBank;
  const {escape, parseChoice, recommendations} = taxReview;
  const expandedLessons = new Map(taxQuestionExpanded.lessons.map(lesson => [lesson.number, lesson]));
  const layers = {foundation: "基础知识", application: "综合应用题", extension: "知识迁移", discussion: "课堂辩论赛", metacognition: "元认知"};
  const lessons = taxQuestionBank.lessons.map(base => {
    const lesson = mergeLesson(base, expandedLessons.get(base.number));
    const practice = lesson.questions.flatMap((items, kind) => items.filter(item => kind !== 2 || parseChoice(item)));
    const foundation = [];
    const application = [];
    for (const question of practice) {
      const choice = parseChoice(question);
      const item = {...question, choice};
      (choice ? foundation : application).push(item);
    }
    return {...lesson, foundation, discussion: application, metacognition: lesson.questions[3] || []};
  });
  const byId = id => document.getElementById(id);
  const search = byId("keywords");
  const index = byId("lesson-index");
  const heading = byId("lesson-heading");
  const cards = byId("questions");
  const status = byId("question-status");
  const projection = byId("projection");
  const drawButton = byId("draw-question");
  const previous = byId("previous-lesson");
  const next = byId("next-lesson");
  const storageKey = "hongxin:tax-application:v1";
  let drafts = {};
  try { drafts = JSON.parse(localStorage.getItem(storageKey)) || {}; } catch {}
  let current = lessons[0];
  let layer = "foundation";
  let projected = -1;
  let pointMode = false;
  const points = taxFoundation(lessons);
  const draftKey = position => `${layer === "metacognition" ? "meta:" : ""}${current.number}:${position}`;

  function separateAnswer(question) {
    const start = question.prompt?.search(/^[ \t]*(?:·[ \t]*)?答案与学科迁移[：:]/m) ?? -1;
    if (start < 0) return {...question};
    return {
      ...question,
      prompt: question.prompt.slice(0, start).trimEnd(),
      reference: [question.prompt.slice(start).trim(), question.reference].filter(Boolean).join("\n\n")
    };
  }

  function questionContent(question) {
    return (question.prompt || question.negative || "")
      .replace(/(?:元认知提问|题干|提问|场景|情景|现象|情境)[：:]/g, "")
      .replace(/[\s·]/g, "");
  }

  function mergeLesson(original, expanded) {
    if (!expanded) return original;
    const seen = new Set();
    const questions = expanded.questions.map(items => items.flatMap(item => {
      const question = separateAnswer(item);
      const key = JSON.stringify([question.title, question.prompt, question.negative, question.reference]);
      if (seen.has(key)) return [];
      seen.add(key);
      return [question];
    }));
    const published = questions.flat();
    original.questions.forEach((items, kind) => {
      for (const question of items) {
        const content = questionContent(question);
        const matches = item => {
          if (item.title !== question.title) return false;
          const candidate = questionContent(item);
          return candidate === content || (candidate && content && (candidate.includes(content) || content.includes(candidate)));
        };
        const updated = questions[kind].find(matches) || published.find(matches);
        if (!updated) {
          const added = {...question};
          questions[kind].push(added);
          published.push(added);
          continue;
        }
        if (question.reference && (!updated.reference || updated.reference.startsWith("政策出处："))) {
          updated.reference = question.reference;
        }
        if (question.extra && !updated.extra?.includes(question.extra)) {
          updated.extra = [updated.extra, question.extra].filter(Boolean).join("\n\n");
        }
      }
    });
    return {...expanded, questions};
  }

  function showLocation() {
    const values = new URLSearchParams(location.hash.slice(1));
    current = lessons[Number(values.get("lesson")) - 1] || lessons[0];
    const oldType = values.get("type");
    const legacyDiscussion = values.get("layer") === "application" && (values.has("question") || values.get("practice") === "1");
    const requested = legacyDiscussion ? "discussion" : values.get("layer") ||
      (oldType === "3" ? "extension" : oldType === "4" ? "metacognition" : oldType === "2" ? "discussion" : "foundation");
    layer = Object.hasOwn(layers, requested) ? requested : "foundation";
    pointMode = layer === "foundation" && !values.has("lesson");
    search.value = "";
    render();
    if (pointMode) points.load(values);
    if (layer === "application") {
      taxApplicationIndex.select(values.get("analysis") || "all", values.get("problem"));
      if (values.has("analysis")) byId("analysis-title").focus({preventScroll: true});
    }
    const question = values.get("question");
    if (!pointMode && question && current[layer]) {
      const position = current[layer].findIndex(item => item.title === question);
      if (position >= 0) focusQuestion(position);
    }
  }

  function saveLocation() {
    history.replaceState(null, "", `#${new URLSearchParams({layer, lesson: current.number})}`);
  }

  function renderIndex() {
    index.innerHTML = groups.map((group, groupIndex) => `
      <details class="unit" data-unit="${groupIndex}">
        <summary><strong>${escape(group.name)}</strong><span>${group.first}–${group.last} 课</span></summary>
        <div class="lesson-buttons">${lessons.slice(group.first - 1, group.last).map(lesson => `
          <button type="button" data-lesson="${lesson.number}"
            aria-label="第 ${lesson.number} 次课 ${escape(lesson.title)}" title="${escape(lesson.title)}">${lesson.number}</button>
        `).join("")}</div>
      </details>`).join("");
  }

  function updateIndex(openCurrent) {
    for (const button of index.querySelectorAll("[data-lesson]")) {
      if (Number(button.dataset.lesson) === current.number) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
    }
    if (openCurrent) index.querySelector(`[data-unit="${current.group}"]`).open = true;
  }

  function feedback(item, position) {
    const saved = drafts[draftKey(position)];
    if (item.choice) {
      return `<form class="answer-form" data-position="${position}">
        <fieldset><legend>选择答案</legend>${item.choice.choices.map((choice, index) => `<label class="bank-option">
          <input type="radio" name="answer" value="${"ABCD"[index]}" required>
          <strong>${"ABCD"[index]}</strong> <span>${escape(choice)}</span></label>`).join("")}</fieldset>
        <button type="submit" class="draw-button">提交答案</button>
      </form><div class="bank-feedback" aria-live="polite"></div>`;
    }
    return `<form class="answer-form" data-position="${position}">
      <label>你的作答<textarea name="answer" rows="4" maxlength="3000" placeholder="写下你的结论、依据和判断步骤。" required>${escape(saved?.value || "")}</textarea></label>
      <button type="submit" class="draw-button">提交并查看解析</button>
    </form><div class="bank-feedback" aria-live="polite">${saved?.submitted ? applicationResult(item, position) : ""}</div>`;
  }

  const progressSeries = () => layer === "metacognition" ? "extension" : "application";
  const progressId = position => `bank:${draftKey(position)}`;

  function applicationResult(item, position) {
    return `<div class="answer-result"><strong>参考解析</strong><p>${escape(item.reference || "结合本课教案核对你的判断依据。")}</p>
      ${taxProgress.reviewMarkup(position, drafts[draftKey(position)]?.assessment, "draw-button")}</div>`;
  }

  function renderQuestion(item, position, projection = false) {
    return `<article class="question-card"${projection ? "" : ` id="question-${position + 1}"`}>
      <div class="question-card-heading"><span class="question-number">${String(position + 1).padStart(2, "0")}</span>
        <div><h3 tabindex="-1">${escape(item.title)}</h3>${item.negative ? `<p>反方观点 · ${escape(item.negative)}</p>` : ""}</div>
      </div>
      <div class="question-prompt">${(item.choice?.prompt || item.prompt || "").split("\n").filter(Boolean).map(line => `<p>${escape(line)}</p>`).join("")}</div>
      ${projection ? `${item.choice ? `<ol class="projection-choices" type="A">${item.choice.choices.map(choice => `<li>${escape(choice)}</li>`).join("")}</ol>` : ""}
        <details class="reveal"><summary>查看参考答案与解析</summary><div>${escape(item.reference || "")}</div></details>`
      : feedback(item, position)}
    </article>`;
  }

  function render() {
    for (const link of document.querySelectorAll("[data-layer]")) {
      const name = link.dataset.layer;
      link.href = name === "foundation" ? "#layer=foundation" : `#layer=${name}&lesson=${current.number}`;
      if (name === layer || (layer === "discussion" && name === "application") || (layer === "metacognition" && name === "extension")) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    }
    byId("foundation-tools").hidden = layer !== "foundation";
    byId("foundation-bank").hidden = !pointMode;
    byId("foundation-by-lesson").href = `#layer=foundation&lesson=${current.number}`;
    byId("foundation-by-point").setAttribute("aria-current", String(pointMode));
    byId("foundation-by-lesson").setAttribute("aria-current", String(layer === "foundation" && !pointMode));
    byId("application-tools").hidden = layer !== "application";
    byId("extension-library").hidden = layer !== "extension";
    byId("discussion-heading").hidden = layer !== "discussion";
    byId("metacognition-heading").hidden = layer !== "metacognition";
    byId("bank-workspace").hidden = pointMode || !current[layer];
    if (pointMode || !current[layer]) return;
    updateIndex(true);
    updateQuestions();
  }

  function updateQuestions() {
    const terms = search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    const searching = terms.length > 0;
    byId("clear-search").hidden = !search.value;
    byId("lesson-pages").hidden = searching;
    heading.hidden = searching;
    drawButton.hidden = searching || !current[layer].length;
    if (searching) {
      const results = lessons.flatMap(lesson => lesson[layer].flatMap((item, position) => {
        const text = [lesson.title, lesson.topic, item.title, item.prompt, item.negative].join(" ").toLowerCase();
        return terms.every(term => text.includes(term)) ? [{lesson, item, position}] : [];
      }));
      status.textContent = results.length ? `${layers[layer]} · 搜索结果` : "没有匹配的题目";
      cards.innerHTML = results.length ? `<ul class="search-results">${results.map(({lesson, item, position}) => `
        <li><button type="button" data-result-lesson="${lesson.number}" data-result-position="${position}">
          <span><small>第 ${lesson.number} 次课 · ${escape(groups[lesson.group].name)}</small><strong>${escape(item.title)}</strong></span>
          <span aria-hidden="true">→</span>
        </button></li>`).join("")}</ul>` : '<p class="no-results">当前层没有匹配题目。可切换层级或缩短关键词。</p>';
      return;
    }
    const questions = current[layer];
    byId("current-unit").textContent = `${groups[current.group].name} · 第 ${current.number} 次课`;
    byId("current-title").textContent = current.title;
    byId("lesson-reading").href = `tax-lessons-expanded.html#lesson-${current.number}`;
    status.textContent = layers[layer];
    cards.innerHTML = questions.map((item, position) => renderQuestion(item, position)).join("") ||
      '<p class="no-results">本课没有独立选择题。可以进入应用层练习，或挑战本单元的基础闯关。</p>';
    previous.disabled = current.number === 1;
    next.disabled = current.number === lessons.length;
  }

  function focusQuestion(position) {
    const card = byId(`question-${position + 1}`);
    card.querySelector("h3").focus({preventScroll: true});
    card.scrollIntoView({block: "start"});
  }

  function selectLesson(number, position = null) {
    current = lessons[number - 1];
    search.value = "";
    saveLocation();
    render();
    if (position === null) byId("current-title").focus();
    else focusQuestion(position);
  }

  function projectQuestion() {
    const questions = current[layer];
    const candidates = questions.map((_, index) => index).filter(index => questions.length === 1 || index !== projected);
    projected = candidates[Math.floor(Math.random() * candidates.length)];
    byId("projection-topic").textContent = `第 ${current.number} 次课 · ${layers[layer]} · ${current.title}`;
    byId("projected-question").innerHTML = renderQuestion(questions[projected], projected, true);
    projection.scrollTop = 0;
  }

  index.addEventListener("click", event => {
    const button = event.target.closest("[data-lesson]");
    if (button) selectLesson(Number(button.dataset.lesson));
  });
  cards.addEventListener("click", event => {
    const result = event.target.closest("[data-result-lesson]");
    if (result) selectLesson(Number(result.dataset.resultLesson), Number(result.dataset.resultPosition));
    const review = event.target.closest("[data-tax-review]");
    if (!review || review.getAttribute("aria-pressed") === "true") return;
    const position = Number(review.dataset.position);
    const correct = review.dataset.taxReview === "true";
    drafts[draftKey(position)].assessment = correct;
    try { localStorage.setItem(storageKey, JSON.stringify(drafts)); } catch {}
    for (const button of review.parentElement.querySelectorAll("[data-tax-review]")) {
      button.setAttribute("aria-pressed", String(button === review));
    }
    const previous = review.parentElement.nextElementSibling;
    if (previous) previous.remove();
    if (!correct) review.parentElement.insertAdjacentHTML("afterend", recommendations(current[layer][position], current));
    taxProgress.answer(progressSeries(), progressId(position), correct);
  });
  cards.addEventListener("input", event => {
    const field = event.target;
    if (!field.matches("textarea")) return;
    field.setCustomValidity("");
    const key = draftKey(field.form.dataset.position);
    drafts[key] = {...drafts[key], value: field.value};
    try { localStorage.setItem(storageKey, JSON.stringify(drafts)); } catch {}
  });
  cards.addEventListener("submit", event => {
    event.preventDefault();
    const form = event.target;
    const position = Number(form.dataset.position);
    const item = current[layer][position];
    const answer = form.elements.answer.value.trim();
    const output = form.nextElementSibling;
    if (item.choice) {
      const correct = answer === item.choice.correct;
      taxProgress.answer("foundation", `question:${item.choice.prompt.trim()}`, correct);
      output.innerHTML = `<div class="answer-result" data-correct="${correct}">
        <strong>${correct ? "回答正确" : `答错了，参考答案 ${item.choice.correct}`}</strong><p>${escape(item.reference)}</p>
        ${correct ? "" : recommendations(item, current)}</div>`;
    } else if (answer) {
      drafts[draftKey(position)] = {value: answer, submitted: true};
      try { localStorage.setItem(storageKey, JSON.stringify(drafts)); } catch {}
      output.innerHTML = applicationResult(item, position);
      taxProgress.answer(progressSeries(), progressId(position), null);
    } else {
      form.elements.answer.setCustomValidity("请写下你的作答。");
      form.elements.answer.reportValidity();
    }
  });
  byId("bank-search").addEventListener("submit", event => event.preventDefault());
  byId("bank-search").addEventListener("reset", event => {
    event.preventDefault();
    search.value = "";
    updateQuestions();
    search.focus();
  });
  search.addEventListener("input", updateQuestions);
  previous.addEventListener("click", () => selectLesson(current.number - 1));
  next.addEventListener("click", () => selectLesson(current.number + 1));
  drawButton.addEventListener("click", () => {
    projected = -1;
    projectQuestion();
    projection.showModal();
  });
  byId("draw-again").addEventListener("click", projectQuestion);
  projection.addEventListener("close", () => drawButton.focus());
  window.addEventListener("hashchange", showLocation);

  byId("source-guide").innerHTML = guide.map(text => `<p>${escape(text)}</p>`).join("");
  renderIndex();
  showLocation();
})();
