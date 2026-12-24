const learningStorage = {
  read(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(`hongxin:${key}`)) ?? fallback;
    } catch {
      return fallback;
    }
  },
  write(key, value) {
    try {
      localStorage.setItem(`hongxin:${key}`, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }
};

function practiceEntries(course) {
  if (course.title === "税法") return taxCases;
  return course.resources.filter(resource => resource.kind === "sample").map((resource, index) => ({
    number: index + 1, title: resource.title, prompt: resource.question,
    facts: resource.scenario, reference: resource.task
  }));
}

function showPractice(course, number) {
  const entries = practiceEntries(course);
  const progressKey = `practice:${course.themeDesign.slug}`;
  const progress = learningStorage.read(progressKey, {});
  const index = Math.max(0, entries.findIndex(item => item.number === number));
  const entry = entries[index];
  if (!entry) return;

  const isTax = course.title === "税法";
  const previous = entries[index - 1];
  const next = entries[index + 1];
  const button = (item, label) => `<button class="btn light" type="button"
    ${item ? `data-practice="${course.id}:${item.number}"` : "disabled"}>${label}</button>`;
  const started = Object.values(progress).filter(item => item.submitted).length;
  showDialog(`${course.title}｜${isTax ? "逐案答题" : "互动练习"}`, `
    <div class="practice-toolbar">
      <label>选择案例<select id="practice-case">
        ${entries.map(item => `<option value="${item.number}" ${item === entry ? "selected" : ""}>${item.number} · ${escapeHtml(item.title)}</option>`).join("")}
      </select></label>
      <p id="practice-count">${started} / ${entries.length} 题已作答</p>
    </div>
    <article class="task-card">
      <p class="task-context">${escapeHtml(entry.chapter || course.title)}${entry.topics ? ` · ${escapeHtml(entry.topics)}` : ""}</p>
      <h3 tabindex="-1" id="practice-heading">案例 ${entry.number}｜${escapeHtml(entry.title)}</h3>
      <p class="task-facts">${escapeHtml(entry.facts || "")}</p>
      <p class="task-question">${escapeHtml(entry.prompt)}</p>
      <form class="learning-form" id="practice-form">
        <label>你的作答<textarea name="answer" maxlength="3000" required rows="4"
          placeholder="写下判断、依据和需要补充核实的信息。"></textarea></label>
        <div class="actions"><button type="submit" class="btn solid">提交并查看要点</button>
        ${isTax ? `<button type="button" class="link-button" data-tax-reading="${entry.number}">阅读案例教学设计</button>` : ""}</div>
      </form>
      <div id="practice-feedback" class="learning-result" aria-live="polite" hidden>
        <h4>${isTax ? "参考要点" : "任务对照"}</h4>
        <p>${escapeHtml(entry.reference)}</p>
        <p class="learning-note">请对照检查自己的结论、证据和推理过程。</p>
      </div>
      <p class="learning-note" id="practice-save" role="status"></p>
    </article>
    <div class="practice-footer">${button(previous, "上一题")}${button(next, "下一题")}
      <button type="button" class="link-button" data-guide="student" data-guide-course="${course.id}">返回学生学习指南</button>
    </div>`, true);

  const form = $("#practice-form");
  const feedback = $("#practice-feedback");
  const saveNote = $("#practice-save");
  const answer = form.elements.answer;
  const saved = progress[entry.number];
  answer.value = saved?.answer ?? "";
  feedback.hidden = !saved?.submitted;
  $("#practice-heading").focus({preventScroll: true});
  $("#practice-case").addEventListener("change", event => showPractice(course, Number(event.target.value)));
  answer.addEventListener("input", () => {
    answer.setCustomValidity("");
    saveNote.textContent = learningStorage.write(progressKey, {
      ...learningStorage.read(progressKey, {}), [entry.number]: {answer: answer.value, submitted: Boolean(saved?.submitted || !feedback.hidden)}
    }) ? "答题草稿已存于当前浏览器。" : "当前浏览器无法保存草稿。";
  });
  form.addEventListener("submit", event => {
    event.preventDefault();
    if (!answer.value.trim()) {
      answer.setCustomValidity("请填写你的作答。");
      answer.reportValidity();
      return;
    }
    const latest = learningStorage.read(progressKey, {});
    latest[entry.number] = {answer: answer.value.trim(), submitted: true};
    const stored = learningStorage.write(progressKey, latest);
    feedback.hidden = false;
    $("#practice-count").textContent = `${Object.values(latest).filter(item => item.submitted).length} / ${entries.length} 题已作答`;
    saveNote.textContent = stored ? "作答与进度已存于当前浏览器。" : "当前浏览器无法保存进度。";
  });
}
