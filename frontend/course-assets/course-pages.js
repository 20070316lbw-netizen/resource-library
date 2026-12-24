const courseMaterials = {
  工程经济学: {
    slug: "engineering-economics",
    summary: "用三峡工程、港珠澳大桥和青藏铁路等案例，练习从投资、成本、风险和公共效益出发评价工程方案。",
    topics: ["资金时间价值", "工程方案评价", "全寿命周期成本"],
    documents: [
      ["教学大纲", "工程经济学课程思政教学大纲", "课程目标、10 个教学项目及各项目的思政融入设计。", "engineering-syllabus"],
      ["教案", "工程经济学课程思政教案", "16 次授课的教学目标、课堂活动、例题和板书设计。", "engineering-lessons"],
      ["典型案例", "工程经济学典型案例与教学佐证", "三峡工程、名义利率、绿色转型、京沪高铁等课程案例。", "engineering-cases#case-index"]
    ],
    videos: [
      ["工程经济学课程简介", "课程介绍", "4:23"],
      ["鸟巢工程：认识价值工程", "刘芳", "3:18"],
      ["袁隆平：一粒种子的背后", "廖亚莎", "3:45"],
      ["杭州湾跨海大桥：跨越海湾，连接未来", "汤博文", "3:32"],
      ["京沪高铁：中国速度背后的坚守", "程花", "3:54"],
      ["三峡工程：大国重器背后的科学决策", "章雯", "2:45"],
      ["港珠澳大桥：读懂超级工程的投资构成", "章雯", "3:02"],
      ["诺贝尔奖金：认识资金时间价值", "罗桢", "3:26"],
      ["青藏铁路：认识全寿命周期成本", "罗桢", "3:13"],
      ["海底捞：认识不确定性与风险分析", "范雪婷", "2:56"]
    ]
  },
  高级财务会计: {
    slug: "advanced-accounting",
    summary: "从外币业务、租赁和企业合并出发，练习依据业务实质作出会计判断，并讨论诚信执业与透明披露。",
    topics: ["外币业务", "合并财务报表", "会计职业判断"],
    documents: [
      ["教学大纲", "《高级财务会计A》教学大纲", "64 学时的课程安排、教学目标和各章节思政案例。", "accounting-syllabus"],
      ["教学案例", "高级财务会计教学案例库", "12 个案例，涵盖外币业务、租赁、收入确认、合并报表和清算会计。", "accounting-cases#case-index"]
    ],
    videos: [
      ["高级财务会计思政示范课程汇报", "课程介绍", "8:39"],
      ["筑财会思政之魂，育数智财经栋梁", "思政微课", "3:08"],
      ["清算会计：传承革命精神", "团队教师", "3:00"],
      ["外币业务：汇率折算中的职业坚守", "团队教师", "4:11"],
      ["或有事项：美丽中国，制度先行", "思政微课", "3:05"],
      ["合并财务报表：推动产业绿色转型", "思政微课", "2:54"],
      ["非货币资产交换：实践笃行", "团队教师", "2:49"],
      ["企业合并：人类命运共同体", "思政微课", "3:11"],
      ["清算会计：家国大义", "思政微课", "9:27"],
      ["外币业务会计：大国开放", "思政微课", "4:03"],
      ["清算会计：坚守底线，依规履职", "思政微课", "4:23"]
    ]
  },
  税法: {
    slug: "tax-law",
    summary: "从税收总论到国际税收，结合知识星图、专业题库和课程案例，练习依法纳税与征纳共治。",
    topics: ["依法纳税", "税收与国家治理", "国际税收"],
    documents: [
      ["配套学习", "《税法》配套学习", "基础闯关、应用场景答题和经典文学阅读。", "tax-question-bank", true],
      ["政策法规", "税法政策查询与原文阅读器", "收录现行 18 个税种核心法律、行政法规与高频财税公告官方原文，支持跨法检索、条文跳转、引用复制与离线精读。", "tax-policy-reader", true]
    ],
    videos: [],
    cases: taxCases
  },
  智能审计实训: {
    slug: "audit",
    summary: "用 24 课时实训教案串联审计认知、四类业务循环与报告编制，练习用证据复核智能工具给出的异常线索。",
    topics: ["识别异常线索", "执行人工复核", "形成审计底稿"],
    documents: [
      ["实训教案", "智能审计实训教案（24课时）", "按 6 个实训项目查看教学安排，支持跳转到 PDF 原件相应页码。", "audit-lessons", true]
    ],
    videos: []
  },
  企业纳税筹划: {
    slug: "tax-planning",
    summary: "以法为界、以信立业。依据真实业务完成财务核算与税务申报，在方案比选中辨清筹划的合规边界。",
    topics: ["依法筹划", "业财税一体", "风险审查", "诚信执业"],
    documents: [
      ["教案", "《企业纳税筹划》课程思政教案（32次课·案例导图嵌入版）", "含 33 幅嵌入式课程知识图谱与筹划决策链导图、完整五步教学实施流程及 320 道知识迁移思辨题。", "tax-planning-lessons-mapped", true],
      ["警示案例", "税法违规案例集（18例·官方公开曝光）", "精选 2024—2025 年国家税务总局及最高人民法院公开曝光的 18 起真实税务违法案件，逐案拆解违法手法、行政刑事后果、法条依据与企业合规筹划边界。", "tax-violation-cases", true],
      ["理实结合", "业财税一体化", "基于国家税务总局《企业兼并重组》《乡村振兴 2.0》《制造业发展》三项政策指引、32 次课教案知识迁移与 121 例经典筹划案例，按业务实质、财务核算与税务申报一体化逐题练习（共 439 题）。", "tax-planning-integration", true]
    ],
    videos: []
  },
  证券投资学: {
    slug: "securities-investment",
    summary: "32 学时，16 次授课。从认识证券市场、股票与债券估值，到基本面、技术面、投资心理和金融衍生工具，练习用可复核的证据分析风险、价值与合规责任。",
    topics: ["证券估值", "基本面与技术面", "理性投资", "金融风险与合规"],
    documents: [
      ["警示案例", "券商官方文件实务案例集（12例·持牌券商公开文件）", "依据 8 家持牌证券公司官网公开的 11 份《风险揭示书》《客户须知》与投教原件，逐案拆解风险触发链条、官方条文与理性合规决策。", "securities-broker-cases", true],
      ["理实结合", "券商官方文件实务题库（24题·规则与测算训练）", "紧扣证券公司官方业务规则、风险阈值与定量测算，按六大教学模块逐题演练规则核验、定量分析与合规投资决策。", "securities-broker-practice", true]
    ],
    videos: []
  },
  工程招投标与合同管理: {
    slug: "tendering",
    summary: "沿招标、评标、合同签订与履约的业务流程，结合陈悦老师的说课、微课及公开课，讨论公平竞争、廉洁自律与契约责任。",
    topics: ["公平竞争", "廉洁自律", "契约精神"],
    documents: [],
    videos: []
  }
};

const resourceKinds = [
  ["all", "全部"],
  ["case", "分案例阅读"],
  ["document", "课程文档"],
  ["video", "课程视频"],
  ["sample", "教学样例"]
];

const taxCaseCollections = [
  ["textbook", "教材章节", 50],
  ["recent", "近年政策与案件", 70],
  ["global", "国际税收与全球治理", 73],
  ["new", "热点案例", 80],
  ["data", "大数据税务检查", 84],
  ["classroom", "课堂原生情境", 88]
];

function materialResources(material) {
  const documents = material.documents.map(([type, title, description, filename, standalone = false]) => ({
    kind: "document", type, title, description, standalone,
    path: `course-assets/documents/${filename.replace(/(?=#|$)/, ".html")}`
  }));
  const videos = material.videos.map(([title, type, duration], index) => ({
    kind: "video", type, title, duration,
    path: `course-assets/videos/${material.slug}/${String(index + 1).padStart(2, "0")}.mp4`
  }));
  const cases = material.cases ? supplementalCases["税法"].filter(entry =>
    /\/tax-cases-expanded\.html#case-\d+$/.test(entry.path)).map(entry => {
    const {number, title, topic, path} = entry;
    const {chapters, duration} = material.cases.find(item => item.number === number) || entry;
    const type = chapters.map(chapter => taxChapters[chapter - 1]).join(" · ");
    const collection = taxCaseCollections.find(([, , last]) => number <= last)?.[0];
    return {kind: "case", number, type, title: `案例 ${number}｜${title}`, chapters, description: topic, duration, collection, path};
  }) : [];
  return [...documents, ...videos, ...cases];
}

function courseHref(course) {
  return `#course-${course.material.slug}`;
}

function courseStyle(course) {
  const {color, surface, dark} = course.themeDesign;
  return `--series-color:${color};--series-bg:${surface};--course-dark:${dark}`;
}

function matchesTerms(values, query) {
  const haystack = values.join(" ").toLowerCase();
  return query.toLowerCase().trim().split(/\s+/).every(term => haystack.includes(term));
}

function renderCaseMindMap({id, title, chapters, catalog = false}) {
  const nodes = chapters.map(({label, title}, index) => `
    <button class="case-map-node" type="button" data-map-chapter="${index + 1}" aria-pressed="false" aria-controls="${id}-cases">
      <small>${escapeHtml(label)}</small><strong>${escapeHtml(title)}</strong>
    </button>`);
  const columns = [0, 1, 2].map(column => {
    const start = Math.ceil(nodes.length * column / 3);
    const end = Math.ceil(nodes.length * (column + 1) / 3);
    return `<div class="case-map-branch">${nodes.slice(start, end).join("")}</div>`;
  });
  return `<div class="case-map" id="${id}">
    <div class="case-map-tree" role="group" aria-label="案例章节与专题">
      <div class="case-map-root"><strong>${escapeHtml(title)}</strong></div>
      <div class="case-map-branches">${columns.join("")}</div>
    </div>
    <section class="case-map-selection" aria-labelledby="${id}-chapter-title">
      <div class="case-map-heading">
        <h3 id="${id}-chapter-title"></h3>
        <span id="${id}-count" role="status"></span>
      </div>
      <ul id="${id}-cases" class="case-map-cases"></ul>
      ${catalog ? '<button class="link-button" type="button" data-map-catalog>在课程资源中查看本章 <span aria-hidden="true">→</span></button>' : ""}
    </section>
  </div>`;
}

function bindCaseMindMap(map, chapters, showCase, showChapter) {
  const nodes = map.querySelectorAll("[data-map-chapter]");
  const title = map.querySelector(".case-map-heading h3");
  const count = map.querySelector('[role="status"]');
  const list = map.querySelector(".case-map-cases");
  let chapter = 1;

  function updateMap() {
    for (const node of nodes) node.setAttribute("aria-pressed", String(Number(node.dataset.mapChapter) === chapter));
    const {title: chapterTitle, cases: entries} = chapters[chapter - 1];
    title.textContent = chapterTitle;
    count.textContent = entries.length ? "" : "本章暂无案例";
    list.innerHTML = entries.map((entry, index) => `<li>
      <button type="button" data-map-case="${index}">${escapeHtml(entry.title)}<span aria-hidden="true"> →</span></button>
    </li>`).join("");
    list.scrollTop = 0;
  }
  for (const node of nodes) {
    node.addEventListener("click", () => {
      chapter = Number(node.dataset.mapChapter);
      updateMap();
    });
  }
  list.addEventListener("click", event => {
    const button = event.target.closest("[data-map-case]");
    if (button) showCase(chapters[chapter - 1].cases[Number(button.dataset.mapCase)], chapter);
  });
  map.querySelector("[data-map-catalog]")?.addEventListener("click", () => showChapter(chapter));
  updateMap();
}

function taxMindMapChapters(course) {
  const cases = course.resources.filter(resource => resource.kind === "case");
  return taxChapters.map((title, index) => ({
    label: `第${"一二三四五六七八九"[index]}章`,
    title,
    cases: cases.filter(entry => entry.chapters.includes(index + 1))
  }));
}

function renderTaxModules() {
  const base = "course-assets/documents/";
  const bank = `${base}tax-question-bank.html`;
  const stats = typeof taxProgress !== "undefined" && taxProgress.moduleStats ? taxProgress.moduleStats() : {
    foundation: {total: 2667, done: 0},
    application: {total: 809, done: 0},
    extension: {total: 144, done: 0},
    practice: {total: 751, done: 0}
  };
  const progressBox = (key, label) => {
    const {total, done} = stats[key];
    return `<div class="tax-module-progress" data-tax-module-progress="${key}">
      <span class="tax-module-count">本模块一共 ${total} 题，已完成 ${done} 题</span>
      <progress max="${total}" value="${done}" aria-label="${label}完成进度"></progress>
    </div>`;
  };
  return `<section class="wrap tax-modules tax-law-modules" aria-labelledby="tax-modules-title">
    <h2 id="tax-modules-title" tabindex="-1">税法学习</h2>
    <div class="tax-module-grid">
      <article><h3>基础知识</h3><p>沿知识星图梳理税法章节，对照知识点练习。</p>
        ${progressBox("foundation", "基础知识")}
        <ul><li><a href="${base}tax-knowledge.html">税法知识星图 <span aria-hidden="true">→</span></a></li>
          <li><a href="${base}tax-policy-reader.html">税法政策查询与原文阅读 <span aria-hidden="true">→</span></a></li>
          <li><a href="${bank}#layer=foundation">知识点题库 <span aria-hidden="true">→</span></a></li>
          <li><a href="${base}tax-challenge.html">基础知识闯关 <span aria-hidden="true">→</span></a></li></ul></article>
      <article><h3>综合应用题</h3><p>从实务情境提取事实，说明判断依据，比较不同立场。</p>
        ${progressBox("application", "综合应用题")}
        <ul><li><a href="${bank}#layer=application">综合应用练习与案例解析 <span aria-hidden="true">→</span></a></li>
          <li><a href="${bank}#layer=discussion">课堂辩论赛 <span aria-hidden="true">→</span></a></li>
          <li><button type="button" data-jump="course-mind-map">案例索引 <span aria-hidden="true">↓</span></button></li></ul></article>
      <article><h3>知识迁移</h3><p>用诗词和故事理解税法，把判断方法迁移到新情境。</p>
        ${progressBox("extension", "知识迁移")}
        <ul><li><a href="${base}tax-shijing.html">跟着诗经去旅行 <span aria-hidden="true">→</span></a></li>
          <li><a href="${base}tax-four-classics.html">四大名著中的税法故事 <span aria-hidden="true">→</span></a></li>
          <li><a href="${base}tax-classical-poetry.html">古诗词与税法的邂逅 <span aria-hidden="true">→</span></a></li>
          <li><a href="${bank}#layer=metacognition">元认知与迁移练习 <span aria-hidden="true">→</span></a></li></ul></article>
      <article><h3>理实结合</h3><p>从凭证审核到申报与汇算，逐题判断、作答并核对实操步骤。</p>
        ${progressBox("practice", "理实结合")}
        <ul><li><a href="${base}tax-practice.html">开始实操问答 <span aria-hidden="true">→</span></a></li>
          <li><a href="${base}tax-practice.html#invoice-verify">发票处理 <span aria-hidden="true">→</span></a></li>
          <li><a href="${base}tax-practice.html#vat-reconcile">申报与缴款 <span aria-hidden="true">→</span></a></li></ul></article>
    </div></section>`;
}

function renderTaxDebateCard() {
  return `<section class="wrap tax-debate-section" aria-labelledby="tax-debate-title">
    <div class="debate-card" id="tax-debate">
      <header class="debate-card-head">
        <div>
          <p class="debate-kicker"><span aria-hidden="true">⚖︎</span>课堂思辨 · 思政辩论赛题库</p>
          <h3 id="tax-debate-title" tabindex="-1">课堂辩论赛随机抽取</h3>
          <p class="debate-desc">汇集《税法》及关联课程全部思政辩题，转动思辨转盘即可随机抽取并呈现正方、反方观点与破题提示。</p>
        </div>
        <div class="debate-controls">
          <label class="debate-filter-label">
            <span class="visually-hidden">按课程筛选辩题</span>
            <select id="debate-course-filter" aria-label="按课程筛选辩题"></select>
          </label>
          <button type="button" id="debate-draw" class="debate-draw-btn">转动转盘抽题 <span aria-hidden="true">↻</span></button>
          <button type="button" id="debate-browse-all" class="debate-all-btn">查看全部辩题</button>
        </div>
      </header>
      <div class="debate-wheel-layout">
        <div class="debate-wheel-box">
          <span class="debate-wheel-pointer" aria-hidden="true"></span>
          <div class="debate-wheel-rim">
            <div class="debate-wheel-rotor" id="debate-wheel-rotor">
              <svg id="debate-wheel-svg" viewBox="0 0 320 320" aria-hidden="true"></svg>
            </div>
            <button type="button" id="debate-wheel-spin" class="debate-wheel-hub" aria-label="点击转动转盘随机抽取辩论题目">
              <span>开始<br>抽取</span>
            </button>
          </div>
        </div>
        <div class="debate-stage" id="debate-result" role="status" aria-live="polite">
          <p class="debate-placeholder">点击左侧转盘中心「开始抽取」或右上方「转动转盘抽题」，随机抽出一道课程思政辩论赛题目，查看正方、反方观点与课堂破题提示。</p>
        </div>
      </div>
    </div>
  </section>`;
}

const taxCaseElementRules = [
  ["法治与合规", /法治|法定|合规|依法|合法|违法|法规|法律|遵纪|规则|过罚相当|主动补缴|纳税人权利/],
  ["风险意识与底线思维", /风险|底线|危机|预警|应急|安全|理性投资/],
  ["诚信与职业操守", /诚信|诚实|守信|操守|职业道德|职业伦理|舞弊|造假|虚假/],
  ["社会责任与民生", /社会责任|民生|人民为中心|社会效益|公共服务|志愿|公共利益|公共健康|人文关怀|老龄化|住有所居|市场调节|乡村振兴|区域协调/],
  ["生态文明与绿色发展", /绿色|节约|环境|生态|可持续|碳排放|耕地保护|资源税|水资源/],
  ["公平正义", /公平|公正|正义|共同富裕|歧视|量能负担|精准调节/],
  ["创新与自主可控", /创新|自主|供应链|专精特新|科技报国|制造强国|技术进步|改革思维|减税降费|人工智能|要素集聚/],
  ["开放发展与国际视野", /国际|开放|全球|海外|关税|跨境|大国担当|一带一路/],
  ["家国情怀", /家国|爱国|报国|国家主权|国之重器|民族|中国式现代化|国家治理|海洋强国|蓝色国土/],
  ["文化自信", /文化自信|传统文化|历史文化|红色文化|古诗|票据历史|非遗|制度自信/],
  ["征纳共治与纳税服务", /纳税服务|征纳|税务服务|诚信纳税|纳税信用|政策温度|以数治税|数字治理/],
  ["契约精神与公平竞争", /契约|合同|公平竞争|招标|投标|评标|履约/],
  ["数据伦理与信息透明", /隐私|数据伦理|信息伦理|个人信息|数据安全|算法|科技伦理|透明|证据|披露|复核|实事求是|数据治国/]
];

function taxCaseElements(resource) {
  const evidence = [resource.title, resource.description, resource.type].filter(Boolean).join(" ");
  return taxCaseElementRules
    .filter(([, pattern]) => pattern.test(evidence))
    .map(([label]) => label);
}

function renderTaxPolicyShowcase() {
  const categories = [
    ["admin", "税收征管与发票", 5, "《税收征收管理法》及实施细则、《发票管理办法》（2023修订）、数电发票公告与电子凭证归档"],
    ["vat", "增值税", 8, "2026年施行的《增值税法》及《实施条例》、优惠衔接2026年第10号、留抵退税2025新政与小规模减免"],
    ["consumption", "消费税", 4, "《消费税暂行条例》及实施细则、电子烟征税公告（2022年第33号）与成品油政策口径"],
    ["cit", "企业所得税", 6, "《企业所得税法》及2024修订《实施条例》、税前扣除凭证、小微六税两费与研发100%加计扣除"],
    ["iit", "个人所得税", 7, "《个人所得税法》及实施条例、专项附加扣除办法与提标、年终奖、扣缴与汇算清缴57号令"],
    ["customs", "关税与船舶吨税", 2, "2024年施行的《中华人民共和国关税法》（主席令第23号）与《船舶吨税法》及税率表"],
    ["property", "财产税", 6, "房产税暂行条例、《契税法》、城镇土地使用税、土地增值税、《车船税法》与住房租赁税收政策"],
    ["behavior-env", "行为税与资源环保税", 9, "《印花税法》及执行口径、城建税法、车购税法、资源税法、2025修正环保税法、耕地占用税法与烟叶税法"]
  ];
  const totalCount = categories.reduce((sum, [, , count]) => sum + count, 0);
  return `<section class="wrap tax-violation-showcase tax-policy-showcase" aria-labelledby="tax-policy-title">
    <header class="tax-violation-head">
      <div>
        <p class="tax-violation-kicker">⚖ 税收法定 · 官方原文离线检索与精读</p>
        <h2 id="tax-policy-title" tabindex="-1">税法政策查询与原文阅读器</h2>
        <p>直接抓取国家法律法规数据库、中国政府网、财政部及国家税务总局公开原文，覆盖现行全部 18 个税种核心法律、行政法规与高频财税公告，支持条文直达、跨法检索与引用复制。</p>
      </div>
      <a class="btn solid" href="course-assets/documents/tax-policy-reader.html">进入税法政策查询（${totalCount}部原文） →</a>
    </header>
    <div class="tax-violation-grid">
      ${categories.map(([key, title, count, summary]) => `
        <a class="tax-violation-card" href="course-assets/documents/tax-policy-reader.html#cat=${escapeHtml(key)}">
          <div class="tax-violation-card-top">
            <strong>${escapeHtml(title)}</strong>
            <span>${count} 部</span>
          </div>
          <p>${escapeHtml(summary)}</p>
          <span class="tax-violation-card-cta">查阅原文件与法条 <span aria-hidden="true">→</span></span>
        </a>`).join("")}
    </div>
  </section>`;
}

function renderCostModules() {
  const lessons = teachingIndexData["cost-accounting"][1];
  const modules = [
    ["洞察市场", "辨析成本性态，用盈亏临界点和敏感性分析检验经营假设。", 21, "本量利分析教案"],
    ["精准核算", "从要素费用归集到产品成本计算，说明分配口径和凭证依据。", 3, "要素费用归集与分配教案"],
    ["成本控制", "比较成本控制方法，在制定预算和分析差异时关注精益管理。", 26, "成本控制教案"],
    ["战略决策", "用增量成本、投资现金流和绩效指标讨论决策风险与经营责任。", 28, "短期经营决策教案"]
  ];
  return `<section class="wrap tax-modules cost-modules" aria-labelledby="cost-modules-title">
    <header class="cost-module-heading"><h2 id="cost-modules-title">课程知识模块</h2><div class="actions">
      <a class="btn light" href="course-assets/documents/pdf-reader.html?doc=cost-maps&amp;page=2">知识图谱 ↗</a>
      <a class="btn light" href="course-assets/documents/pdf-reader.html?doc=cost-maps&amp;page=1">思政图谱 ↗</a>
    </div></header>
    <div class="tax-module-grid">${modules.map(([title, task, lesson, label]) => `<article>
      <h3>${title}</h3><p>${task}</p><a href="course-assets/documents/${escapeHtml(lessons[lesson - 1][1])}">${label}<span aria-hidden="true">→</span></a>
    </article>`).join("")}</div>
  </section>`;
}

function renderSecuritiesModules() {
  const lessons = teachingIndexData["securities-investment"][1];
  const modules = [
    ["证券投资概述", "认识证券工具、市场参与者和多层次资本市场，讨论资本市场如何服务实体经济。", 1],
    ["证券价值评估", "从股票与债券的现金流出发练习估值，区分市场价格、信用风险和价值判断。", 3],
    ["证券投资基本面分析", "从宏观周期、行业结构读到公司三大报表，核对影响判断的证据。", 7],
    ["证券投资技术面分析", "用道氏理论、K 线与技术指标识别趋势，写明判断可能失效的条件。", 11],
    ["证券投资心理面分析", "识别羊群效应等行为偏差，用决策记录复核自己的投资判断。", 13],
    ["金融衍生工具", "比较远期、期权和期货，结合案例辨析套期保值、投机与适当性管理。", 14]
  ];
  return `<section class="wrap tax-modules" aria-labelledby="securities-modules-title">
    <h2 id="securities-modules-title">课程知识模块</h2>
    <div class="tax-module-grid">${modules.map(([title, task, lesson]) => `<article>
      <h3>${title}</h3><p>${task}</p><a href="course-assets/documents/${escapeHtml(lessons[lesson - 1][1])}">阅读本模块教案 <span aria-hidden="true">→</span></a>
    </article>`).join("")}</div>
  </section>`;
}

function renderSecuritiesBrokerShowcase() {
  const categories = [
    ["account-suitability", "开户契约与适当性管理", 2, "中信证券《客户须知》实名制、严禁全权委托、C1–C5 测评与 R1–R5 匹配边界"],
    ["equity-markets", "多层次权益市场与估值", 2, "中信建投 2026 版科创板前 5 日临停/同股不同权、湘财可转债 180 天弃购与强赎"],
    ["fixed-income-hybrid", "固收、可转债与 REITs", 2, "方正公募 REITs 80% ABS 穿透/90% 分红、华泰证券报价回购非担保交收与撤单限制"],
    ["disclosure-delisting", "信息披露、*ST 与退市", 2, "中信建投 2026 版 ST/*ST 50 万股合并限购、15 日整理期、50 万门槛与欺诈禁重上"],
    ["trading-antifraud", "交易机制与心理防非", 2, "方正港股通绿涨红跌/T+2 交收、国泰海通 90 日 3 次预警及严禁代客保底防非"],
    ["margin-derivatives", "两融杠杆与期权风控", 2, "财信两融 150%/140%/130%/300% 阈值强平、中山期权买卖方风险与沪深备兑差异"]
  ];
  return `<section class="wrap tax-violation-showcase" aria-labelledby="securities-broker-title">
    <header class="tax-violation-head">
      <div>
        <p class="tax-violation-kicker">⚖ 券商官方文件进课堂 · 案例与题库联动</p>
        <h2 id="securities-broker-title" tabindex="-1">券商官方文件实务案例与题库</h2>
        <p>收录中信证券、中信建投、华泰证券、国泰海通、方正证券、财信证券、湘财证券、中山证券 8 家持牌券商官网 11 份公开 PDF 原件，打造 12 个实务案例、24 道情景问答与 32 道知识闯关题。</p>
      </div>
      <div class="actions" style="margin-top:0">
        <a class="btn solid" href="course-assets/documents/securities-broker-cases.html">进入券商实务案例集（12例） →</a>
        <a class="btn light" href="course-assets/documents/securities-broker-practice.html">进入券商实务题库（24题） →</a>
      </div>
    </header>
    <div class="tax-violation-grid">
      ${categories.map(([key, title, count, summary]) => `
        <a class="tax-violation-card" href="course-assets/documents/securities-broker-cases.html#cat=${escapeHtml(key)}">
          <div class="tax-violation-card-top">
            <strong>${escapeHtml(title)}</strong>
            <span>${count} 例</span>
          </div>
          <p>${escapeHtml(summary)}</p>
          <span class="tax-violation-card-cta">查阅对照剖析 <span aria-hidden="true">→</span></span>
        </a>`).join("")}
    </div>
  </section>`;
}

function renderTaxPlanningViolations() {
  const categories = [
    ["invoice-fraud", "虚开发票与骗税", 3, "“新三样”骗取出口退税 1.49 亿元主犯获刑十二年半、法释〔2024〕4号罪名界分等"],
    ["rd-incentive", "骗享研发与产业优惠", 5, "焦煤公司虚报研发费追罚 1354 万元、南氏锂电违规归集薪酬追罚 571.9 万元等"],
    ["income-splitting", "拆分收入与空壳主体", 3, "注册 9 家空壳个体户拆分个税追罚 518.88 万元、商务秘书公司拆分开票等"],
    ["income-conversion", "转换性质与个税偷逃", 3, "主播许静婉、乐传曲空壳转性质案及上海某公司原总裁伪装薪酬追罚 1250.58 万元"],
    ["hidden-income", "阴阳合同与隐匿收入", 2, "厂房转让阴阳合同追罚 1296 万元、加油站篡改税控数据及私户分流追罚 1682 万元"],
    ["rogue-intermediary", "黑中介与违规办税", 2, "梅州会计公司伪造清税证明被拘留、重庆税务干部与中介勾连案获刑五年等"]
  ];
  return `<section class="wrap tax-violation-showcase" aria-labelledby="tax-violation-title">
    <header class="tax-violation-head">
      <div>
        <p class="tax-violation-kicker">⚖ 以案为鉴 · 筹划合规边界警示库</p>
        <h2 id="tax-violation-title" tabindex="-1">税法违规案例集</h2>
        <p>精选 2024—2025 年国家税务总局及最高人民法院公开曝光的 18 起真实税务违法案件，对照剖析违规红线与合规筹划替代路径。</p>
      </div>
      <a class="btn solid" href="course-assets/documents/tax-violation-cases.html">进入税法违规案例集（18例） →</a>
    </header>
    <div class="tax-violation-grid">
      ${categories.map(([key, title, count, summary]) => `
        <a class="tax-violation-card" href="course-assets/documents/tax-violation-cases.html#cat=${escapeHtml(key)}">
          <div class="tax-violation-card-top">
            <strong>${escapeHtml(title)}</strong>
            <span>${count} 例</span>
          </div>
          <p>${escapeHtml(summary)}</p>
          <span class="tax-violation-card-cta">查阅对照剖析 <span aria-hidden="true">→</span></span>
        </a>`).join("")}
    </div>
  </section>`;
}

function renderCoursePage(course, page) {
  const material = course.material;
  const group = palette(course.seriesId);
  const lesson = courseSidebars[material.slug];
  const pathway = coursePathways[course.title];
  const design = course.themeDesign;
  const taxMap = material.cases ? taxMindMapChapters(course) : null;
  const standalone = course.resources.find(resource => resource.standalone);
  const steps = design.steps.map(step => `<li>${escapeHtml(step)}</li>`).join("");
  const featuredTask = pathway?.target && !pathway.target.startsWith("#")
    ? `<a class="btn solid" href="course-assets/documents/${pathway.target}">${pathway.link}</a>` : "";
  const primary = taxMap
    ? '<button class="btn solid" type="button" data-jump="tax-modules-title">进入税法学习 ↓</button>'
    : featuredTask || (lesson ? '<button class="btn solid" type="button" data-jump="course-lab">开始互动练习</button>'
      : standalone ? `<a class="btn solid" href="${escapeHtml(standalone.path)}">查看实训教案</a>`
      : `<button class="btn solid" type="button" data-guide="student" data-guide-course="${course.id}">进入学生练习</button>`);

  page.style.cssText = courseStyle(course);
  const taxCasesList = taxMap ? course.resources.filter(resource => resource.kind === "case") : [];
  const taxElementCounts = taxMap
    ? taxCaseElementRules
        .map(([label]) => [label, taxCasesList.filter(item => taxCaseElements(item).includes(label)).length])
        .filter(([, count]) => count > 0)
    : [];
  page.innerHTML = `<section class="course-masthead layout-${design.layout}${!taxMap && design.cover ? " with-cover" : ""}${taxMap ? " tax-masthead" : ""}">
    <div class="wrap masthead-grid">
      <div class="masthead-copy">
        <a class="course-back" href="#resources">← 课程资源</a>
        <p class="course-series">${group.name} · ${escapeHtml(course.theme)}</p>
        <h1 tabindex="-1">${course.title}</h1>
        <p class="course-theme">${escapeHtml(design.title)}</p>
        <p class="course-summary">${escapeHtml(material.summary)}</p>
        ${renderCourseElements(course, "page")}
        <div class="actions">${primary}
          ${taxMap ? "" : `<a class="btn light" href="${learningHref(course)}">进入互动练习 →</a>`}
          ${material.slug === "tax-planning" ? '<a class="btn light" href="course-assets/documents/tax-violation-cases.html">税法违规案例集 →</a>' : ""}
          ${material.slug === "tax-planning" ? '<a class="btn light" href="course-assets/documents/tax-planning-broker-reports.html">券商研报教学素材（20篇） →</a>' : ""}
          ${material.slug === "securities-investment" ? '<a class="btn light" href="course-assets/documents/securities-broker-cases.html">券商实务案例集 →</a><a class="btn light" href="course-assets/documents/securities-broker-practice.html">券商文件实务题库 →</a>' : ""}
          ${taxMap ? "" : `<a class="btn light" href="#guides?course=${material.slug}">查看教学地图 →</a>`}
          ${taxMap ? '<a class="btn light" href="course-assets/documents/tax-policy-reader.html">税法政策查询 →</a><button class="btn light" type="button" data-jump="tax-portrait-title">查看学习画像</button><button class="btn light" type="button" data-jump="course-mind-map">查看案例索引</button>' : ""}
          <button class="btn light" type="button" data-jump="course-catalog">${taxMap ? "浏览全部案例" : "浏览课程资源"}</button>
          ${taxMap ? '<a class="btn light" href="course-assets/tax-history-metaverse/index.html">漫游税史</a><button class="btn light" type="button" data-jump="tax-debate-title">课堂辩论抽题 <span aria-hidden="true">⚖︎</span></button>' : ""}
        </div>
      </div>
      ${taxMap ? taxPortrait.lead(design.cover) : `<aside class="masthead-visual" aria-label="课程学习主线">
        ${design.cover ? `<img src="course-assets/covers/${design.cover}" alt="" fetchpriority="high">` : ""}
        <ol>${steps}</ol>
      </aside>`}
    </div>
  </section>
  ${taxMap && withVideos ? `<section class="wrap intro-film intro-film-tax-scroll" aria-labelledby="tax-intro-film-title" data-ka-ignore>
    <div class="intro-film-copy">
      <h2 id="tax-intro-film-title">漫游税史视频介绍</h2>
      <p>展开青绿长卷，走进州县官衙，体验里甲轮役推演。</p>
      <a class="tax-scroll-portal" href="course-assets/tax-history-metaverse/index.html">
        <span class="tax-scroll-portal-kicker">✦ 沉浸式互动长卷 · 七座历史画境</span>
        <strong class="tax-scroll-portal-title">进入漫游税史画卷</strong>
        <span class="tax-scroll-portal-tags"><span>青绿长卷</span><span>州县官衙</span><span>里甲推演</span></span>
        <span class="tax-scroll-portal-cta">立即展开长卷体验 <span aria-hidden="true">→</span></span>
      </a>
    </div>
    <video aria-labelledby="tax-intro-film-title" controls playsinline preload="none"
      width="1920" height="1080" poster="course-assets/videos/introductions/tax-history.jpg">
      <source src="course-assets/videos/introductions/tax-history.mp4" type="video/mp4">
      当前浏览器不支持播放此视频。
    </video>
  </section>` : ""}
  ${pathway ? `<section class="wrap course-pathway" aria-labelledby="course-pathway-title">
    <div><h2 id="course-pathway-title">${pathway.title}</h2><p>${pathway.task}</p></div>
    ${pathway.target === "#course-lab" ? `<button class="btn solid" data-jump="course-lab" type="button">${pathway.link}</button>`
    : featuredTask}
  </section>` : ""}
  ${taxMap ? taxPortrait.markup() + renderTaxModules() + renderTaxPolicyShowcase() + renderTaxDebateCard() : ""}
  ${material.slug === "cost-accounting" ? renderCostModules() : ""}
  ${material.slug === "tax-planning" ? renderTaxPlanningViolations() : ""}
  ${material.slug === "securities-investment" ? renderSecuritiesModules() + renderSecuritiesBrokerShowcase() : ""}
  ${taxMap ? `<section class="wrap case-map-section" aria-labelledby="course-mind-map">
    <h2 id="course-mind-map" tabindex="-1">案例索引</h2>
    ${renderCaseMindMap({id: "course-map", title: "税法案例库", chapters: taxMap, catalog: true})}
  </section>` : ""}
  <div class="wrap course-content${taxMap ? " tax-case-content" : ""}">
    <section class="course-catalog" aria-labelledby="course-catalog">
      <h2 id="course-catalog" tabindex="-1">课程资源</h2>
      <div class="catalog-search">
        ${taxMap ? `<label class="course-element-picker">
          <span>思政元素</span>
          <select id="course-element" aria-label="按思政元素筛选案例">
            <option value="">全部思政元素（${taxCasesList.length}例）</option>
            ${taxElementCounts.map(([label, count]) => `<option value="${escapeHtml(label)}">${escapeHtml(label)}（${count}例）</option>`).join("")}
          </select>
        </label>` : `<label class="search"><span aria-hidden="true">⌕</span><input id="course-query" type="search" placeholder="搜索本课程资源" aria-label="搜索本课程资源"></label>`}
        ${material.cases ? `<select id="course-chapter" aria-label="按税法章节筛选"><option value="0">全部章节</option>
          ${taxChapters.map((chapter, index) => `<option value="${index + 1}">${chapter}</option>`).join("")}
        </select>` : ""}
      </div>
      ${taxMap ? `<div class="filters" id="course-filters" role="group" aria-label="按专题筛选案例">
        <button type="button" data-collection="" aria-pressed="true">全部案例</button>
        ${taxCaseCollections.map(([key, label]) => `<button type="button" data-collection="${key}" aria-pressed="false">${label}</button>`).join("")}
      </div>` : `<div class="filters" id="course-filters" role="group" aria-label="筛选资源类型">
        ${resourceKinds.map(([kind, label]) => {
          const count = course.resources.filter(resource => kind === "all" || resource.kind === kind).length;
          return count ? `<button type="button" data-kind="${kind}" aria-pressed="${kind === "all"}">${label}</button>` : "";
        }).join("")}
      </div>`}
      <p class="catalog-count" id="course-count" role="status"></p>
      <div class="catalog-entries" id="course-entries"></div>
    </section>
    ${taxMap ? "" : `<aside class="course-sidebar">
      ${lesson ? `<section class="course-lab" aria-labelledby="course-lab">
        <h2 id="course-lab" tabindex="-1">${lesson.title}</h2>${lesson.body}
      </section>` : ""}
      <section class="course-lab course-guide" aria-labelledby="course-guide">
        <h2 id="course-guide">课程建设思路</h2>
        <p>${escapeHtml(courseConstruction[material.slug])}</p>
        <div class="actions"><button type="button" class="btn solid" data-guide="student" data-guide-course="${course.id}">学生学习指南</button></div>
      </section>
      ${renderPublicCourseResources(course)}
    </aside>`}
  </div>`;

  if (taxMap) {
    taxPortrait.refresh();
    if (typeof startDebateDrawer === "function") startDebateDrawer("税法");
  }
  const query = $("#course-query");
  const elementFilter = $("#course-element");
  const buttons = page.querySelectorAll("[data-kind]");
  const chapterFilter = $("#course-chapter");
  const collections = page.querySelectorAll("[data-collection]");
  let resourceKind = taxMap ? "case" : "all";
  let collection = "";
  function updateCatalog() {
    const chapter = Number(chapterFilter?.value || 0);
    const selectedElement = elementFilter?.value || "";
    const search = (query?.value || "").trim();
    const caseNumber = taxMap && search.match(/^(?:案例\s*)?(\d+)$/);
    const entries = course.resources.map((resource, index) => ({resource, index})).filter(({resource}) =>
      (resourceKind === "all" || resource.kind === resourceKind) &&
      (!chapter || resource.chapters?.includes(chapter)) &&
      (!collection || resource.collection === collection) &&
      (!selectedElement || taxCaseElements(resource).includes(selectedElement)) &&
      (caseNumber ? resource.number === Number(caseNumber[1]) :
        matchesTerms([resource.title, resource.type, resource.description, resource.scenario, resource.kind === "video" ? "视频" : ""], search))
    );
    for (const button of buttons) button.setAttribute("aria-pressed", String(button.dataset.kind === resourceKind));
    for (const button of collections) button.setAttribute("aria-pressed", String(!chapter && button.dataset.collection === collection));
    $("#course-count").textContent = (taxMap && (chapter || selectedElement || collection))
      ? `当前筛选共 ${entries.length} 例案例`
      : "";
    $("#course-entries").innerHTML = entries.length ? entries.map(({resource, index}) => {
      const description = resource.description || resource.scenario || "";
      const tag = resource.standalone ? "a" : "button";
      const action = resource.standalone ? `href="${escapeHtml(resource.path)}"` : `type="button" data-resource="${course.id}:${index}"`;
      return `<${tag} class="catalog-entry" ${action}>
        <span class="entry-icon ${resource.kind}" aria-hidden="true">${{video: "▶", document: "文", case: "案", sample: "研"}[resource.kind]}</span>
        <span class="entry-copy">
          <small>${escapeHtml(resource.type)}${resource.duration ? ` · ${resource.duration}` : ""}</small>
          <strong>${escapeHtml(resource.title)}</strong>
          ${description ? `<span>${escapeHtml(description)}</span>` : ""}
        </span>
        <span class="entry-action">${resource.kind === "video" ? "播放" : "阅读"} <span aria-hidden="true">→</span></span>
      </${tag}>`;
    }).join("") : '<p class="catalog-empty">没有找到匹配的资源。</p>';
  }
  for (const button of buttons) {
    button.addEventListener("click", () => {
      resourceKind = button.dataset.kind;
      collection = "";
      if (chapterFilter) chapterFilter.value = "0";
      updateCatalog();
    });
  }
  if (chapterFilter) {
    function filterByChapter() {
      resourceKind = "case";
      collection = "";
      updateCatalog();
    }
    chapterFilter.addEventListener("change", filterByChapter);
    bindCaseMindMap(page.querySelector("#course-map"), taxMap, entry => openIndexedCase(course, entry), chapter => {
      chapterFilter.value = String(chapter);
      if (query) query.value = "";
      if (elementFilter) elementFilter.value = "";
      filterByChapter();
      const heading = page.querySelector("#course-catalog");
      heading.focus({preventScroll: true});
      heading.scrollIntoView({block: "start"});
    });
  }
  elementFilter?.addEventListener("change", () => {
    resourceKind = "case";
    updateCatalog();
  });
  for (const button of collections) {
    button.addEventListener("click", () => {
      resourceKind = "case";
      collection = collection === button.dataset.collection ? "" : button.dataset.collection;
      chapterFilter.value = "0";
      updateCatalog();
      $("#course-catalog").scrollIntoView({block: "start"});
    });
  }
  for (const button of page.querySelectorAll("[data-jump]")) {
    button.addEventListener("click", () => {
      const heading = document.getElementById(button.dataset.jump);
      heading.focus({preventScroll: true});
      heading.scrollIntoView({block: "start"});
    });
  }
  query?.addEventListener("input", updateCatalog);
  updateCatalog();
  lesson?.start?.(page);
  if (typeof window.loadUploadedCourseResources === "function") {
    window.loadUploadedCourseResources(course, page);
  }
}

const engineeringLab = {
  title: "工程方案净现值比较",
  body: `<p class="lab-intro">两种节能改造方案均运营 5 年。调整折现率和方案 A 的现金流，看看净现值和方案排序如何变化。</p>
    <table class="lab-assumptions">
      <caption>示例数据（万元）</caption>
      <thead><tr><th scope="col">方案</th><th scope="col">初始投资</th><th scope="col">每年末净现金流</th></tr></thead>
      <tbody><tr><th scope="row">A 基础改造</th><td>800</td><td id="npv-flow-cell">220</td></tr>
      <tr><th scope="row">B 全面升级</th><td>1,050</td><td>280</td></tr></tbody>
    </table>
    <form id="npv-form" class="lab-form">
      <label class="lab-control"><span>折现率 <output id="npv-rate-value" for="npv-rate"></output></span>
        <input type="range" id="npv-rate" min="2" max="18" step="1" value="8"></label>
      <label class="lab-control"><span>方案 A 年净现金流 <output id="npv-flow-value" for="npv-flow"></output></span>
        <input type="range" id="npv-flow" min="120" max="380" step="10" value="220"></label>
    </form>
    <div class="npv-plot"><p>净现值（万元）</p>
      <div class="npv-row"><span>A</span><div class="npv-track" aria-hidden="true"><i id="npv-a-bar"></i></div><strong id="npv-a-value"></strong></div>
      <div class="npv-row"><span>B</span><div class="npv-track" aria-hidden="true"><i id="npv-b-bar"></i></div><strong id="npv-b-value"></strong></div>
    </div>
    <p class="lab-feedback" id="npv-feedback" role="status"></p>
    <details class="lab-note"><summary>计算方法与讨论</summary>
      <p>净现值等于 5 年净现金流的现值合计减去初始投资。每年末的现金流除以（1＋折现率）的当年年数次方。本例未设残值。</p>
      <p>如果全面升级带来的减排和安全收益还未计入现金流，决策前应补充哪些数据？</p>
    </details>`,
  start(page) {
    const rate = page.querySelector("#npv-rate");
    const flow = page.querySelector("#npv-flow");
    const format = new Intl.NumberFormat("zh-CN", {minimumFractionDigits: 1, maximumFractionDigits: 1});
    function update() {
      const annual = flow.valueAsNumber;
      const discount = rate.valueAsNumber;
      const presentValueFactor = (1 - (1 + discount / 100) ** -5) / (discount / 100);
      const a = annual * presentValueFactor - 800;
      const b = 280 * presentValueFactor - 1050;
      const scale = Math.max(Math.abs(a), Math.abs(b), 1);
      for (const [key, amount] of [["a", a], ["b", b]]) {
        page.querySelector(`#npv-${key}-value`).textContent = format.format(amount);
        const bar = page.querySelector(`#npv-${key}-bar`);
        const size = Math.abs(amount) / scale * 50;
        bar.style.width = `${size}%`;
        bar.style.left = `${amount >= 0 ? 50 : 50 - size}%`;
        bar.classList.toggle("negative", amount < 0);
      }
      page.querySelector("#npv-rate-value").value = `${discount}%`;
      page.querySelector("#npv-flow-value").value = `${annual} 万元`;
      page.querySelector("#npv-flow-cell").textContent = annual;
      const best = a >= b ? "A" : "B";
      page.querySelector("#npv-feedback").textContent = Math.max(a, b) < 0
        ? "两种方案的净现值都低于零。按当前现金流和折现率，两者均未达到财务可行。"
        : Math.abs(a - b) < 0.05
          ? "两种方案的净现值相同，可结合风险和公共效益进一步比较。"
          : `方案 ${best} 的净现值更高。按当前财务假设，应优先考虑方案 ${best}。`;
    }
    page.querySelector("#npv-form").addEventListener("input", update);
    update();
  }
};

const accountingLab = {
  title: "谁应纳入合并报表",
  cases: [
    {
      facts: "甲持股 45%。有效协议允许甲单独任免多数董事，并主导乙的预算和核心经营活动。甲享有随乙经营成果变化的回报。",
      answer: "include",
      reason: "已知事实支持甲拥有对相关活动的权力、享有可变回报，并能运用权力影响回报。持股不足一半仍可能构成控制。"
    },
    {
      facts: "甲持股 45%。其他股东依有效协议共同指定管理层并主导乙的相关活动。甲可在乙处置重大资产时行使保护性否决权，并享有股东分红。",
      answer: "exclude",
      reason: "分红体现可变回报，但保护性否决权本身不能让甲主导相关活动。题设缺少甲对乙拥有权力的事实。"
    },
    {
      facts: "甲持股 45% 且享有股东分红。过去几个季度甲都出席了乙的董事会，会议记录只写了与会人，尚未取得公司章程和表决协议。",
      answer: "investigate",
      reason: "目前无法判断谁拥有主导相关活动的实质性权利。应进一步查验章程、表决协议以及董事的任免和决策记录。"
    }
  ],
  body: `<p class="lab-intro">甲公司持有乙公司 45% 的股份。切换已取得的证据，判断乙是否应纳入甲的合并财务报表。</p>
    <form id="control-form" class="lab-form">
      <label class="lab-control">选择证据
        <select id="control-scenario">
          <option value="0">董事任免与预算决策</option>
          <option value="1">共同治理与资产处置</option>
          <option value="2">持股情况与会议记录</option>
        </select>
      </label>
      <p class="lab-facts" id="control-facts"></p>
      <fieldset class="lab-choices"><legend>你的判断</legend>
        <label><input type="radio" name="judgment" value="include" required> 纳入合并范围</label>
        <label><input type="radio" name="judgment" value="exclude"> 不纳入合并范围</label>
        <label><input type="radio" name="judgment" value="investigate"> 补充证据再判断</label>
      </fieldset>
      <button class="btn solid" type="submit">查看判断依据</button>
    </form>
    <p class="lab-feedback" id="control-feedback" role="status" hidden></p>`,
  start(page) {
    const form = page.querySelector("#control-form");
    const scenario = page.querySelector("#control-scenario");
    const facts = page.querySelector("#control-facts");
    const feedback = page.querySelector("#control-feedback");
    const selectedCase = () => accountingLab.cases[Number(scenario.value)];
    function update() {
      facts.textContent = selectedCase().facts;
      for (const choice of form.elements.judgment) choice.checked = false;
      feedback.hidden = true;
    }
    scenario.addEventListener("change", update);
    form.addEventListener("submit", event => {
      event.preventDefault();
      const {answer, reason} = selectedCase();
      const correct = form.elements.judgment.value === answer;
      const labels = {include: "纳入合并范围", exclude: "不纳入合并范围", investigate: "补充证据再判断"};
      feedback.textContent = `${correct ? "判断正确。" : ""}参考判断为“${labels[answer]}”。${reason}`;
      feedback.hidden = false;
    });
    update();
  }
};

const courseSidebars = {
  "engineering-economics": engineeringLab,
  "advanced-accounting": accountingLab
};
