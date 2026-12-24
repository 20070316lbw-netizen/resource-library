(() => {
  const {groups, lessons} = taxQuestionBank;
  const el = id => document.getElementById(id);
  const escape = text => String(text).replace(/[&<>"']/g, character =>
    ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[character]);
  const modes = {
    beacon: {title: "海岛灯塔", guide: "答对一题就搭好一层灯塔。三题全对，海上的灯才会点亮。用左右按钮转动模型。", requiredCorrect: 3, requiredReflections: 0},
    memory: {title: "星卡翻翻乐", guide: "翻开两张卡，把同一个概念与解释配成一对。配错可以继续尝试。", requiredCorrect: 3, requiredReflections: 0},
    classic: {title: "综合挑战", guide: "每轮三道选择题、两道思辨题。答对至少两道选择题，再完成两次对照复盘。", requiredCorrect: 2, requiredReflections: 2},
    judge: {title: "判断快答", guide: "判断三条说法的正误。答对至少两道即可过关，每题提交后可看解析。", requiredCorrect: 2, requiredReflections: 0},
    match: {title: "概念配对", guide: "为每条情境挑选对应的概念或规则。全部配对正确即可过关。", requiredCorrect: 1, requiredReflections: 0},
    order: {title: "流程排序", guide: "按先后顺序点选步骤，提交前可以撤回。全部排对即可过关。", requiredCorrect: 1, requiredReflections: 0}
  };
  const modeButtons = [...document.querySelectorAll("[data-mode]")];
  const recordsByMode = Object.fromEntries(Object.keys(modes).map(key => [key, readRecords(key)]));
  const requestedMode = new URLSearchParams(location.hash.slice(1)).get("mode");
  let mode = Object.hasOwn(modes, requestedMode) ? requestedMode : "classic";
  let towerAngle = -28;
  let stage = 0;
  let session = null;

  const pools = groups.map((_, group) => {
    const stages = lessons.filter(lesson => lesson.group === group);
    const quiz = stages.flatMap(lesson => lesson.questions.slice(0, 3).flat().flatMap(question => {
      const choice = taxReview.parseChoice(question);
      return choice ? [{...question, ...choice, lesson}] : [];
    }));
    const open = taxQuestionExpanded.lessons.filter(lesson => lesson.group === group)
      .flatMap(lesson => lesson.questions.slice(0,2).flat()).filter(item => item.prompt && item.reference);
    return {quiz, open};
  });

  function recordKey(key) {
    const legacy = "hongxin:tax-challenge:v1";
    return key === "classic" ? legacy : `${legacy}:${key}`;
  }

  function readRecords(key) {
    try {
      const saved = JSON.parse(localStorage.getItem(recordKey(key)));
      if (saved && typeof saved === "object" && !Array.isArray(saved)) return saved;
    } catch {}
    return {};
  }

  function pick(pool, amount) {
    const remaining = [...pool];
    return Array.from({length: Math.min(amount, pool.length)}, () =>
      remaining.splice(Math.floor(Math.random() * remaining.length), 1)[0]);
  }

  function shuffledIndexes(items) {
    const indexes = pick(items.map((_, index) => index), items.length);
    if (indexes.every((index, position) => index === position)) indexes.push(indexes.shift());
    return indexes;
  }

  function questionsForRound() {
    if (mode === "classic") {
      const {quiz, open} = pools[stage];
      const choices = pick(quiz, 3);
      const reflections = pick(open.filter(item => !choices.some(choice => choice.title === item.title)), 2);
      return [...choices, ...reflections];
    }
    const games = taxChallengeGames[groups[stage].name];
    if (mode === "judge" || mode === "beacon") {
      return pick(games.judge, 3).map(([prompt, correct, reference]) => ({
        title: "判断这条说法", prompt, choices: ["正确", "错误"], correct: correct ? "A" : "B", reference
      }));
    }
    if (mode === "match") {
      const [title, pairs, reference] = games.match;
      return [{title, pairs, optionIndexes: shuffledIndexes(pairs), reference}];
    }
    const [title, prompt, steps, reference] = games.order;
    return [{title, prompt, steps, optionIndexes: shuffledIndexes(steps), reference}];
  }

  function renderStages() {
    const records = recordsByMode[mode];
    const cleared = groups.filter((_, index) => records[index]?.passed).length;
    el("challenge-score").innerHTML = `<strong>${cleared} / ${groups.length}</strong><span>${modes[mode].title}已通关</span>`;
    el("stages").innerHTML = groups.map((group, index) => {
      const stars = Math.max(0, Math.min(3, Number(records[index]?.stars) || 0));
      return `<button type="button" data-stage="${index}" aria-pressed="${index === stage}">
      <span class="stage-number">${index + 1}</span><span><strong>${escape(group.name)}</strong>
      <small>${records[index]?.passed ? "已通关 · " + "★".repeat(stars) : "等待挑战"}</small></span></button>`;
    }).join("");
  }

  function renderLobby() {
    session = null;
    el("game-meta").textContent = `第 ${stage + 1} 关 · ${groups[stage].name}`;
    el("game-card").innerHTML = `${mode === "beacon" ? lighthouse(0) : ""}<div class="game-lobby"><h2>${escape(groups[stage].name)}</h2>
      <p>${modes[mode].guide}</p>
      <button type="button" class="learn-button" data-game="begin">开始${modes[mode].title} →</button>
    </div>`;
  }

  function currentQuestion() { return session.questions[session.at]; }

  function answerFields(item) {
    if (item.choices) {
      return `<fieldset><legend>选择一个答案</legend>${item.choices.map((choice, index) => `<label class="game-option"><input type="radio" name="choice" value="${"ABCD"[index]}" required><b>${"ABCD"[index]}</b><span>${escape(choice)}</span></label>`).join("")}</fieldset>`;
    }
    if (item.pairs) {
      const options = item.optionIndexes.map(index => `<option value="${index}">${escape(item.pairs[index][1])}</option>`).join("");
      return `<fieldset><legend>为每一项选择对应的答案</legend>${item.pairs.map(([label], index) =>
        `<label class="game-pair"><span>${escape(label)}</span><select name="pair-${index}" required><option value="">请选择</option>${options}</select></label>`).join("")}</fieldset>`;
    }
    if (item.steps) {
      return `<fieldset><legend>按先后顺序点选步骤</legend><div class="game-order-options">${item.optionIndexes.map(index =>
        `<button type="button" class="learn-button secondary" data-game="order-add" value="${index}">${escape(item.steps[index])}</button>`).join("")}</div>
        <div class="game-order-answer" id="order-answer" aria-live="polite"><p>待选择步骤</p></div>
        <button type="button" class="learn-button secondary" data-game="order-undo" disabled>撤回上一步</button></fieldset>`;
    }
    return '<label class="game-written">你的判断与依据<textarea name="reason" rows="4" maxlength="1800" required></textarea></label>';
  }

  function renderQuestion() {
    const item = currentQuestion();
    session.submitted = false;
    const reflection = mode === "classic" && !item.choices;
    const activity = mode === "classic" ? (reflection ? "思辨复盘" : "知识检验") : modes[mode].title;
    const count = session.questions.length;
    el("game-meta").innerHTML = `<div><span>${escape(groups[stage].name)} · ${activity}</span>
      <strong>${session.at + 1} / ${count}</strong></div><progress max="${count}" value="${session.at}" aria-label="闯关进度"></progress>`;
    el("game-card").innerHTML = `${mode === "beacon" ? lighthouse(session.correct) : ""}<h2 tabindex="-1">${escape(item.title)}</h2>
      ${item.prompt ? `<div class="game-prompt">${escape(item.prompt)}</div>` : ""}
      <form id="game-answer">${answerFields(item)}
        <button type="submit" class="learn-button"${item.steps ? " disabled" : ""}>${reflection ? "对照解析" : "提交答案"}</button>
      </form>`;
    el("game-card").querySelector("h2").focus({preventScroll:true});
  }

  function lighthouse(built) {
    const segments = ["地基", "塔身", "灯室"].map((label, index) => `
      <div class="tower-piece ${index < built ? "piece-built" : ""}" data-part="${index}">
        <i></i><i></i><i></i><i></i><i></i>
      </div>`).join("");
    return `<section class="lighthouse-station" id="lighthouse-station" data-built="${built}" aria-label="海岛灯塔模型">
      <div class="tower-sea"><div class="tower-island">
        <div id="lighthouse-model" class="lighthouse-model" style="--bearing:${towerAngle}deg" aria-hidden="true">${segments}<span class="tower-beam"></span></div>
      </div></div>
      <div class="tower-control">
        <button type="button" data-game="tower-spin" value="-45" aria-label="向左转动灯塔">↶</button>
        <strong aria-live="polite">${built === 3 ? "灯塔已点亮" : `已搭建 ${built} / 3 层`}</strong>
        <button type="button" data-game="tower-spin" value="45" aria-label="向右转动灯塔">↷</button>
      </div>
    </section>`;
  }

  function startMemory() {
    const [, pairs, reference] = taxChallengeGames[groups[stage].name].match;
    session.questions = pairs.slice(0, 3);
    session.reference = reference;
    const cards = session.questions.flatMap(([left, right], pair) => [
      {pair, type: "概念", content: left}, {pair, type: "解释", content: right}
    ]);
    session.cards = pick(cards, cards.length);
    session.faceUp = [];
    session.paired = new Set();
    session.message = "翻开一张卡开始配对。";
    session.review = "";
    renderMemory();
    el("game-card").querySelector("h2").focus({preventScroll: true});
  }

  function renderMemory(focusCard) {
    el("game-meta").innerHTML = `<div><span>${escape(groups[stage].name)} · 星卡翻翻乐</span>
      <strong>${session.correct} / ${session.questions.length} 对</strong></div>`;
    el("game-card").innerHTML = `<h2 tabindex="-1">给概念找到对应解释</h2>
      <div class="memory-board">${session.cards.map(({pair, type, content}, index) => {
        const matched = session.paired.has(pair);
        const open = matched || session.faceUp.includes(index);
        return `<button type="button" class="memory-card" data-game="memory-flip" value="${index}" aria-pressed="${open}" ${matched ? "disabled" : ""}
          aria-label="${open ? escape(`${type}：${content}`) : `第 ${index + 1} 张星卡，翻开`}">
          <span aria-hidden="true">${open ? escape(type) : "✧"}</span>${open ? `<strong>${escape(content)}</strong>` : ""}
        </button>`;
      }).join("")}</div><p class="game-feedback" role="status">${session.message}</p>${session.review}
      ${session.correct === session.questions.length ? '<button class="learn-button" type="button" data-game="memory-finish">查看通关结果 →</button>' : ""}`;
    if (focusCard !== undefined) {
      const available = [...el("game-card").querySelectorAll(".memory-card")];
      (available[focusCard]?.disabled ? available.find(card => !card.disabled) || el("game-card").querySelector('[data-game="memory-finish"]')
        : available[focusCard])?.focus({preventScroll: true});
    }
  }

  function flipMemory(index) {
    const card = session.cards[index];
    if (session.paired.has(card.pair)) return;
    if (session.faceUp.length === 2) session.faceUp = [];
    else if (session.faceUp.includes(index)) return;
    session.faceUp.push(index);
    session.review = "";
    if (session.faceUp.length === 1) {
      session.message = "再翻一张，找它对应的另一半。";
    } else if (session.cards[session.faceUp[0]].pair === card.pair) {
      taxProgress.answer("foundation", `memory:${session.questions[card.pair][0]}`, true);
      session.paired.add(card.pair);
      session.faceUp = [];
      session.correct++;
      session.message = session.correct === session.questions.length ? "所有星卡已配对。" : "配对成功，继续找下一对。";
    } else {
      const [title, reference] = session.questions[card.pair];
      taxProgress.answer("foundation", `memory:${title}`, false);
      session.message = "这两张卡不匹配。看一眼内容，再点一张卡继续。";
      session.review = `<details class="memory-review"><summary>复习这张卡的相关知识点</summary>${taxReview.recommendations({title, reference}, undefined, stage)}</details>`;
    }
    renderMemory(index);
  }

  function stepList(steps) {
    return `<ol>${steps.map(step => `<li>${escape(step)}</li>`).join("")}</ol>`;
  }

  function updateOrder(button, action) {
    const item = currentQuestion();
    const selected = session.order;
    const index = Number(button.value);
    if (action === "order-add") {
      if (selected.includes(index)) return;
      selected.push(index);
    } else {
      selected.pop();
    }
    const form = el("game-answer");
    const items = [...form.querySelectorAll('[data-game="order-add"]')];
    for (const option of items) option.disabled = selected.includes(Number(option.value));
    form.querySelector('[data-game="order-undo"]').disabled = !selected.length;
    const submit = form.querySelector('[type="submit"]');
    submit.disabled = selected.length < item.steps.length;
    el("order-answer").innerHTML = selected.length ? stepList(selected.map(index => item.steps[index])) : "<p>待选择步骤</p>";
    if (button.disabled) (items.find(option => !option.disabled) || submit).focus({preventScroll:true});
  }

  function finish() {
    const {requiredCorrect, requiredReflections, title} = modes[mode];
    const passed = session.correct >= requiredCorrect && session.reflections === requiredReflections;
    const stars = passed ? (mode === "match" || mode === "order" ? 3 : session.correct) : 0;
    const records = recordsByMode[mode];
    const previous = records[stage] || {};
    records[stage] = {passed: passed || Boolean(previous.passed), stars: Math.max(stars, Number(previous.stars) || 0)};
    try {localStorage.setItem(recordKey(mode), JSON.stringify(records));} catch {}
    renderStages();
    el("game-meta").textContent = "本轮完成";
    const points = `答对 ${session.correct} / ${session.questions.length - requiredReflections} 题`;
    const summary = mode === "classic" ? `${points}，完成复盘 ${session.reflections} / ${requiredReflections} 次。`
      : ["judge", "beacon", "memory"].includes(mode) ? `${points}。` : `${title}${passed ? "全部正确。" : "还有错误，回顾解析后可重试。"}`;
    el("game-card").innerHTML = `${mode === "beacon" ? lighthouse(session.correct) : ""}<div class="game-lobby"><p class="game-medal" aria-hidden="true">${passed ? "★".repeat(stars) : "◇"}</p><h2 tabindex="-1">${passed ? "通关成功" : "再挑战一次"}</h2>
      <p>${summary}</p>
      <div class="study-actions"><button type="button" class="learn-button" data-game="begin">${mode === "classic" ? "再抽一轮" : "再玩一次"}</button>
      ${passed && stage + 1 < groups.length ? '<button type="button" class="learn-button secondary" data-game="next-stage">下一关 →</button>' : ''}</div></div>`;
    el("game-card").querySelector("h2").focus({preventScroll:true});
    if (passed) taxProgress.passFoundation();
  }

  document.addEventListener("click",event => {
    const selectedMode = event.target.closest("[data-mode]")?.dataset.mode;
    if (selectedMode && selectedMode !== mode) {
      mode = selectedMode;
      history.replaceState(null, "", `#mode=${mode}`);
      for (const button of modeButtons) button.setAttribute("aria-pressed", String(button.dataset.mode === mode));
      renderStages();
      renderLobby();
      return;
    }
    const level = event.target.closest("[data-stage]");
    if (level) {
      stage = Number(level.dataset.stage);
      renderStages();
      renderLobby();
      el("stages").querySelector('[aria-pressed="true"]').focus({preventScroll:true});
      return;
    }
    const button = event.target.closest("[data-game]");
    const action = button?.dataset.game;
    if (action === "begin") {
      session = {at: 0, correct: 0, reflections: 0, order: [], questions: []};
      if (mode === "memory") startMemory();
      else {
        session.questions = questionsForRound();
        renderQuestion();
      }
    } else if (action === "tower-spin") {
      towerAngle += Number(button.value);
      el("lighthouse-model").style.setProperty("--bearing", `${towerAngle}deg`);
    } else if (action === "memory-flip" && mode === "memory" && session?.cards) {
      flipMemory(Number(button.value));
    } else if (action === "memory-finish" && session?.correct === session?.questions.length) {
      finish();
    } else if (action === "next" && session?.submitted) {
      if (mode === "classic" && !currentQuestion().choices) session.reflections++;
      session.at++;
      if (session.at === session.questions.length) finish(); else renderQuestion();
    } else if (action === "next-stage") {
      stage++;
      renderStages();
      renderLobby();
      el("game-card").querySelector('[data-game="begin"]').focus({preventScroll:true});
    } else if ((action === "order-add" || action === "order-undo") && session && !session.submitted) {
      updateOrder(button, action);
    }
  });

  function grade(item, form) {
    if (item.choices) {
      const correct = form.elements.choice.value === item.correct;
      const answer = ["judge", "beacon"].includes(mode) ? item.choices["ABCD".indexOf(item.correct)] : item.correct;
      return {correct, feedback: correct ? "判断正确" : `参考答案 ${answer}`};
    }
    if (item.pairs) {
      const right = item.pairs.filter((_, index) => form.elements.namedItem(`pair-${index}`).value === String(index)).length;
      return {
        correct: right === item.pairs.length, feedback: `配对正确 ${right} / ${item.pairs.length}`,
        solution: stepList(item.pairs.map(([label, answer]) => `${label} → ${answer}`))
      };
    }
    if (item.steps) {
      const correct = item.steps.every((_, index) => session.order[index] === index);
      return {correct, feedback: correct ? "顺序正确" : "请对照参考顺序", solution: stepList(item.steps)};
    }
    return {correct: false, feedback: "请对照你的推理与原题解析"};
  }

  el("game-card").addEventListener("submit", event => {
    if (!event.target.matches("#game-answer")) return;
    event.preventDefault();
    if (!session || session.submitted) return;
    const form = event.target;
    const item = currentQuestion();
    const reason = form.elements.reason;
    if (reason && !reason.value.trim()) {
      reason.setCustomValidity("请写下你的判断。");
      reason.reportValidity();
      reason.addEventListener("input",()=>reason.setCustomValidity(""),{once:true});
      return;
    }
    if (item.steps && session.order.length !== item.steps.length) return;
    const {correct, feedback, solution = ""} = grade(item, form);
    session.submitted = true;
    if (correct) session.correct++;
    if (mode === "beacon") {
      const previous = el("lighthouse-station");
      previous.insertAdjacentHTML("beforebegin", lighthouse(session.correct));
      previous.remove();
    }
    form.querySelectorAll("input, textarea, select, button").forEach(control => {control.disabled = true;});
    const last = session.at + 1 === session.questions.length;
    const reflection = mode === "classic" && !item.choices;
    if (!reflection) {
      const id = item.prompt?.trim() || `${mode}:${stage}:${item.title}`;
      taxProgress.answer("foundation", `question:${id}`, correct);
    }
    const next = last ? (reflection ? "已复盘，查看结果 →" : "查看结果 →") : (reflection ? "已复盘，继续 →" : "继续 →");
    form.insertAdjacentHTML("afterend", `<div class="game-feedback" role="status"><strong>${escape(feedback)}</strong>
      ${solution}<p>${escape(item.reference)}</p>
      ${!correct && !reflection ? taxReview.recommendations(item, item.lesson, stage) : ""}
      <button type="button" class="learn-button" data-game="next">${next}</button></div>`);
    el("game-card").querySelector("[data-game='next']").focus({preventScroll:true});
  });
  for (const button of modeButtons) button.setAttribute("aria-pressed", String(button.dataset.mode === mode));
  renderStages();
  renderLobby();
})();
