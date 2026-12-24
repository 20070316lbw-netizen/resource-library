const studioQuestions = {
  management: [
    ["选择新排班制度前，最能回答员工权益和效率能否兼顾的是？", "同时比较出勤、休息、投诉与排班可预测性", "只比较到岗率", "只做一次匿名投票", "把结果指标和受影响人群放在同一张比较表里。"],
    ["结单更快但重复投诉增多，先做什么？", "追踪同一问题的重复工单并修订考核口径", "只提高结单目标", "直接删除投诉数据", "指标会改变行为，要考察服务质量和结单速度。"]
  ],
  strategy: [
    ["关键部件依赖单一供应商，应该怎样比较应对方案？", "列出短期保供与长期自研的成本、风险和切换条件", "只比较本月价格", "用一家竞争对手的方案代替分析", "短期和长期的目标不同，需要写清调整条件。"],
    ["进一个新市场前，哪项最适合放入风险清单？", "发生概率、影响、负责人与应对措施", "只有市场规模", "只列最乐观的预测", "风险排序需要可执行的应对和责任人。"]
  ],
  "advanced-accounting": [
    ["公司持股不到一半，却主导被投资方的经营决策，首先核查什么？", "合同安排、相关活动及实际决策权", "只核查持股比例", "只核查企业名称相似程度", "判断业务实质，需要把决策权的证据与形式比例一起核对。"],
    ["一笔销售附有回购协议，哪项工作能提高判断质量？", "核查主合同、附加协议和实际履约记录", "只看发票日期", "只看对方付款", "合同约束和执行记录共同支持职业判断。"]
  ],
  audit: [
    ["系统标记一笔交易异常后，最合适的做法是？", "核查原始凭证与业务记录，验证异常线索", "直接根据评分认定舞弊", "删除记录重新运行模型", "模型分数用于定位线索，复核程序提供审计证据。"],
    ["抽样只需金额、日期和编号，客户联系方式应怎样处理？", "限制取用和权限，并按约定处置副本", "复制到共享目录方便找人", "只换一个文件名", "数据最小化要覆盖采集字段、访问授权以及使用完毕后的处置。"]
  ],
  tendering: [
    ["拟把某家供应商独有参数写成硬性条件，首先怎么做？", "论证业务必要性，评估竞争影响并记录审查过程", "直接按该供应商样品写", "只在最后公布结果", "公平竞争要求可以解释并复核的业务理由。"],
    ["中标以后拟改合同计价条件，首先对照什么？", "中标文件、原条款与批准依据", "只参考项目口头约定", "只核对承包商名称", "履约变更需要完整的条款对照和批准记录。"]
  ],
  "engineering-economics": [
    ["两种设备价格和使用年限均不同，怎么比较？", "用统一口径比较全寿命成本和效益", "只按购入价排序", "把不同使用时点的支出直接当成同一金额", "先建立可比口径，再做敏感性分析。"],
    ["决定是否继续实施项目时，应优先比较什么？", "各方案未来追加成本和可获得的增量效益", "已经花掉的成本", "只看工程完成比例", "历史支出已发生，选择取决于后续方案的增量结果。"]
  ],
  "information-plus": [
    ["分析会员价格是否受账号身份影响，应怎样设计测试？", "控制商品、时间、地域等变量后比较不同账号", "选不同商品直接对比", "只记录收到投诉的账号", "可复核的对照测试需要控制其他影响价格的条件。"],
    ["打算用课堂作业训练模型时，应先检查什么？", "收集目的、授权范围和可能间接识别个人的字段", "只删姓名列", "只统计文件数量", "自由填写内容和多字段组合也可能暴露个人身份。"]
  ],
  "management-data": [
    ["新看板续费率上升，但统计样本变了，怎样复核？", "固定统计口径，重算两个时期并说明差异", "沿用图表上的数字", "把历史和当期样本合并成一个值", "业务变化需要与统计口径变化分开判断。"],
    ["发现很大的交易值时，首先怎样处理？", "查原始来源并记录异常值保留或调整的理由", "先删除再写报告", "随机换成相邻记录的数值", "真实的极端值可能影响决策，应保留可追溯的判断过程。"]
  ],
  "tax-planning": typeof taxPlanningStudioQuestions !== "undefined" ? taxPlanningStudioQuestions : [
    ["比较两种筹划方案，最先核对什么？", "交易实质、实际交付和凭证之间的对应关系", "营销用语是否新颖", "只看方案所列节税金额", "业务事实决定后续核算、申报和方案比较的边界。"],
    ["提交筹划方案时，需要写清哪些判断？", "适用条件、测算依据、风险和复核责任", "只列最低估算结果", "先给统一答案，省略证据", "方案要让复核人能还原测算并重新判断。"]
  ],
  "accounting-practice": [
    ["相同发票编号出现在两笔凭证中，先核对什么？", "发票、付款、交付记录及原入账凭证", "只按金额删除一笔", "只核对记账日期", "同号是复核线索，要以多项记录确认是否重复入账。"],
    ["出纳和记账岗位交接最适合留下什么记录？", "已核对项目、未决差异、经手与复核信息", "只有口头交代", "只写人员姓名", "清楚的留痕支持岗位分工、追溯和复核。"]
  ],
  "securities-investment": typeof securitiesStudioQuestions !== "undefined" ? securitiesStudioQuestions : [
    ["匿名帖子说企业将获重大订单，应先做什么？", "核对正式披露、发布时间及可验证证据", "按点赞数量判断", "把转发次数计入收益预测", "把事实和推测分开，再评估收益及风险。"],
    ["哪项最适合写进投资判断记录？", "信息来源、关键假设和会改变判断的证据", "只写乐观目标", "只复制营销话术", "可复盘的分析需要写清判断条件与下行风险。"]
  ],
  "cost-accounting": [
    ["共用设备费用怎样分配更有解释力？", "核对机器工时等与资源使用相关的成本动因", "全部分给产量最多的产品", "固定由销售部门承担", "成本分配应随可追溯的资源消耗变化。"],
    ["发现实际成本高于预算，应该先做什么？", "核对口径并区分业务量、价格和耗用造成的差异", "直接认定岗位失职", "只比较差异的绝对值", "先拆出差异来源，再确定需要解释和改进的环节。"]
  ],
  "tax-accounting": [
    ["账务费用与申报表项目金额不一致，先核对什么？", "凭证事实、业务期间和两个口径的调整依据", "直接把两处金额改成一致", "只看报表标题", "把业务、会计和申报逐项勾稽，记录差异来源。"],
    ["一份能被复核的申报底稿应保留什么？", "调整明细、政策依据和凭证索引", "只保留最终应交数字", "只留一段口头说明", "凭证与调整依据共同形成可追溯记录。"]
  ]
};

function learningHref(course) {
  return course.material.slug === "tax-law" ? courseHref(course) : `#learn-${course.material.slug}`;
}

function renderLearningSubjects(courses) {
  $("#learning-subjects").innerHTML = series.map(group => `
    <section class="subject-row" style="${styleFor(group)}"><header><h3>${group.name}</h3><p>${group.subtitle}</p></header>
      <div class="subject-cards">${courses.filter(course => course.seriesId === group.id).map(course => {
        const image = course.themeDesign.cover;
        return `<a href="${learningHref(course)}" class="subject-card"${image ? ` style="--subject-image:url('course-assets/covers/${image}')"` : ""}>
          <strong>${escapeHtml(course.title)}</strong><span>${escapeHtml(coursePathways[course.title]?.title || "星图、案例与知识闯关")}</span><b aria-hidden="true">↗</b>
        </a>`;
      }).join("")}</div>
    </section>`).join("");
}

function renderLearningView(course) {
  const studio = $("#learning-studio");
  const chooser = $("#learning-subjects");
  $("#learning-title").hidden = Boolean(course);
  chooser.hidden = Boolean(course);
  studio.hidden = !course;
  if (!course) { studio.replaceChildren(); return; }
  studio.style.cssText = courseStyle(course);
  const chapters = course.casebook?.chapters;
  const exercises = practiceEntries(course);
  const materials = course.resources.map((resource, index) => ({resource, index}))
    .filter(({resource}) => resource.kind === "document" && resource.path &&
      !/案例解析|扩展知识|理实结合/.test(resource.type)).slice(0, 3);
  const map = course.themeDesign.steps;
  studio.innerHTML = `
    <header class="learning-banner">
      <div><a href="#showcase" class="course-back">← 学以致用 / 选择科目</a>
        <h2 id="learning-course-title">${escapeHtml(course.title)}</h2>
        <p>${escapeHtml(coursePathways[course.title]?.title || course.themeDesign.title)}</p></div>
      <img class="learning-banner-cover" src="course-assets/covers/${course.themeDesign.cover}" alt="">
      <a class="btn light" href="${courseHref(course)}">课程资料 →</a>
    </header>
    <div class="learning-layout">
      <aside class="mini-map" aria-labelledby="mini-map-title">
        <h3 id="mini-map-title">知识小导图</h3>
        <div class="mini-map-root">${escapeHtml(course.title)}</div>
        <ol>${map.map((step, index) => `<li><button type="button" data-mini-step="${index}" aria-pressed="${index === 0}">${escapeHtml(step)}</button></li>`).join("")}</ol>
        <p id="mini-map-guide" aria-live="polite">${escapeHtml(courseConstruction[course.material.slug])}</p>
      </aside>
      <section class="course-learning-route" aria-labelledby="layer-title">
        <h3 id="layer-title">${escapeHtml(course.themeDesign.title)}</h3>
        <p>${escapeHtml(coursePathways[course.title]?.task || course.material.summary)}</p>
        <div class="actions"><button type="button" class="btn solid" data-studio-quiz>开始知识闯关 →</button>
          ${exercises.length ? `<button type="button" class="btn light" data-practice="${course.id}:${exercises[0].number}">试做情境题 →</button>` : ""}
          ${materials.length ? '<button type="button" class="btn light" data-studio-reading>打开配套资料 →</button>' : ""}
          ${course.material.slug === "tax-planning" ? '<a class="btn light" href="course-assets/documents/tax-planning-integration.html">业财税一体化 →</a>' : ""}
          ${course.material.slug === "securities-investment" ? '<a class="btn light" href="course-assets/documents/securities-broker-practice.html">券商文件实务题库 →</a><a class="btn light" href="course-assets/documents/securities-broker-cases.html">券商实务案例集 →</a>' : ""}</div>
      </section>
    </div>
    <section class="studio-index" aria-labelledby="studio-index-title">
      <header class="sky-heading"><div><h3 id="studio-index-title">案例索引</h3><p>选择专题，打开案例或练习。</p></div>
      </header>
      ${chapters ? renderCaseMindMap({id: "studio-map", title: `${course.title}案例库`, chapters,
      }) :
        `<ul class="studio-case-list">${exercises.map(item => `<li><button type="button" data-practice="${course.id}:${item.number}">${escapeHtml(item.title)} <span aria-hidden="true">→</span></button></li>`).join("")}</ul>`}
    </section>`;
  if (chapters) bindCaseMindMap($("#studio-map"), chapters, entry => openIndexedCase(course, entry));
  for (const button of studio.querySelectorAll("[data-mini-step]")) {
    button.addEventListener("click", () => {
      for (const node of studio.querySelectorAll("[data-mini-step]")) node.setAttribute("aria-pressed", String(node === button));
      $("#mini-map-guide").textContent = `${button.textContent} · ${courseConstruction[course.material.slug]}`;
    });
  }
  studio.querySelector("[data-studio-quiz]")?.addEventListener("click", () => startStudioQuiz(course));
  studio.querySelector("[data-studio-reading]")?.addEventListener("click", () => showDialog(`${course.title} · 配套资料`,
    `<p>${escapeHtml(coursePathways[course.title]?.task || "换一个场景，比较你原先的判断条件是否仍然成立。")}</p>
    <div class="resource-list">${materials.map(({resource, index}) =>
      `<button type="button" class="resource-row" data-resource="${course.id}:${index}"><span>${escapeHtml(resource.type)}</span>${escapeHtml(resource.title)}</button>`).join("")}
      <a class="link-button" href="${courseHref(course)}">查看课程资料 →</a>
    </div>`));
}

function startStudioQuiz(course, initialMode = "random10") {
  const pool = studioQuestions[course.material.slug];
  const hasTopics = pool.length > 6;
  const topics = [...new Set(pool.map(item => item[5]).filter(Boolean))];
  const modes = hasTopics
    ? [["random10", "随机 10 题"], ["all", `全部（${pool.length} 题）`], ...topics.map(topic => [topic, topic])]
    : [];
  let mode = modes.some(([key]) => key === initialMode) ? initialMode : "random10";
  let questions = selectQuestions(mode);
  let index = 0;
  let score = 0;

  function selectQuestions(targetMode) {
    if (!hasTopics || targetMode === "all") return [...pool];
    if (targetMode === "random10") {
      const shuffled = [...pool];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      return shuffled.slice(0, 10);
    }
    const filtered = pool.filter(item => item[5] === targetMode);
    return filtered.length ? filtered : [...pool];
  }

  function modeBar() {
    if (!hasTopics) return "";
    return `<div class="studio-quiz-modes" role="group" aria-label="选择闯关专题">${modes.map(([key, label]) =>
      `<button type="button" data-quiz-mode="${escapeHtml(key)}" aria-pressed="${key === mode}">${escapeHtml(label)}</button>`
    ).join("")}</div>`;
  }

  function bindModeBar() {
    for (const button of modalBody.querySelectorAll("[data-quiz-mode]")) {
      button.addEventListener("click", () => {
        const chosen = button.dataset.quizMode;
        if (chosen === mode && index === 0 && !modalBody.querySelector("#studio-quiz-feedback")?.innerHTML) return;
        mode = chosen;
        questions = selectQuestions(mode);
        index = 0;
        score = 0;
        next();
      });
    }
  }

  function next() {
    if (index === questions.length) {
      showDialog(`${course.title} · 本轮完成`, `${modeBar()}<h3>答对 ${score} / ${questions.length} 题</h3>
        <div class="actions"><button type="button" class="btn solid" data-repeat-studio>再挑战</button>
        ${exercisesButton()}</div>`);
      bindModeBar();
      modalBody.querySelector("[data-repeat-studio]").addEventListener("click", () => startStudioQuiz(course, mode));
      return;
    }
    const [prompt, correct, second, third, explanation, topic] = questions[index];
    const choices = [correct, second, third];
    const rotation = Math.floor(Math.random() * 3);
    showDialog(`${course.title} · 知识闯关`, `${modeBar()}<form class="studio-quiz">
      <progress value="${index}" max="${questions.length}" aria-label="答题进度"></progress>
      ${topic ? `<p class="studio-quiz-tag">${escapeHtml(topic)}</p>` : ""}
      <fieldset><legend>${index + 1} / ${questions.length}　${escapeHtml(prompt)}</legend>
        ${choices.map((_, number) => choices[(number + rotation) % 3]).map(value =>
          `<label><input type="radio" name="choice" value="${escapeHtml(value)}" required> ${escapeHtml(value)}</label>`).join("")}
      </fieldset><button type="submit" class="btn solid">确认答案</button>
      </form><div id="studio-quiz-feedback" aria-live="polite"></div>`);
    bindModeBar();
    const form = modalBody.querySelector(".studio-quiz");
    form.addEventListener("submit", event => {
      event.preventDefault();
      const passed = form.elements.choice.value === correct;
      if (passed) score++;
      for (const control of form.elements) control.disabled = true;
      const feedback = $("#studio-quiz-feedback");
      feedback.innerHTML = `<h3>${passed ? "答对了" : "再想一想"}</h3>${passed ? "" :
        `<p><strong>参考答案</strong> ${escapeHtml(correct)}</p>`}<p>${escapeHtml(explanation)}</p>
        <button class="btn solid" type="button">${index + 1 === questions.length ? "看挑战结果" : "下一题 →"}</button>`;
      const advance = feedback.querySelector("button");
      advance.addEventListener("click", () => { index++; next(); });
      advance.focus();
    }, {once: true});
  }

  function exercisesButton() {
    const practiceBtn = `<button type="button" class="btn light" data-practice="${course.id}:1">试做应用题</button>`;
    if (course.material.slug === "tax-planning") {
      return `${practiceBtn}<a class="btn light" href="course-assets/documents/tax-planning-integration.html">进入业财税一体化 →</a>`;
    }
    if (course.material.slug === "securities-investment") {
      return `${practiceBtn}<a class="btn light" href="course-assets/documents/securities-broker-practice.html">进入券商文件实务题库 →</a>`;
    }
    return practiceBtn;
  }

  next();
}
