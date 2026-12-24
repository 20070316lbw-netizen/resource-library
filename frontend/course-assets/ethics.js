const seriesIntroductions = {
  management: "从以人为本的组织治理出发，讨论战略创新、劳动权益和合规经营。用中国企业的全球化与治理案例，理解卓越管理如何服务产业升级。",
  finance: "聚焦经济金融安全与财经秩序。以会计、审计、投资和税收场景，练习据实记录、独立判断、守信践诺与依法履职。",
  engineering: "围绕重大工程决策、招标履约与全生命周期管理，讨论公平竞争、廉洁从业、质量安全和生态责任。",
  digital: "以「信息+」为主线，从数据隐私、算法公平与技术自立等议题出发，练习用可复核的证据推动数字技术向善。"
};
const planElements = {
  "管理学原理": ["科学决策与系统思维", "组织行为与人文关怀", "领导力与社会责任"],
  "公司战略与风险管理": ["家国情怀与产业报国", "底线思维与风险意识", "自主创新与破局思维"],
  "高级财务会计": ["准则敬畏与职业判断", "信息透明与公众责任", "复杂交易中的伦理坚守"],
  "税法": ["税收法定与依法纳税", "税收公平与社会责任", "纳税服务与征纳共治"],
  "智能审计实训": ["技术向善与审计独立性", "数据伦理与隐私保护", "职业怀疑与廉洁自律"],
  "工程招投标与合同管理": ["程序正义与公平竞争", "契约精神与诚信守约", "廉洁自律与底线思维"],
  "工程经济学": ["可持续发展与生态文明", "全生命周期成本与社会效益", "宏观视野与国情认知"],
  "信息+课程（各专业）": ["算法公平与歧视治理", "自主可控与供应链安全", "创新驱动与创业精神"],
  "成本管理会计": ["职业诚信", "精益管理", "创新驱动", "绿色发展", "责任担当", "科学决策"]
};
const alignedElements = {
  "管理数据分析": ["数据诚信与可复核分析", "隐私保护与数据向善", "决策责任与透明沟通"],
  "企业纳税筹划": ["税收法定与依法筹划", "交易实质与诚信执业", "风险底线与征纳共治"],
  "财务会计综合实习": ["不做假账与诚信制证", "循证记账与岗位责任", "协同复核与职业操守"],
  "证券投资学": ["理性投资与风险意识", "信息披露与投资者保护", "金融向实与守信履约"],
  "税法与税务会计": ["依法申报与税收法定", "账税一致与留痕复核", "合规服务与职业责任"]
};

function courseElements(course) {
  return planElements[course.title] || alignedElements[course.title] || course.material.topics;
}

function renderCourseElements(course, location) {
  const id = `course-elements-${location}-${course.id}`;
  return `<span class="course-elements"><button type="button" class="elements-toggle"
      data-elements-toggle aria-expanded="false" aria-controls="${id}">思政元素</button>
    <span class="elements-window" id="${id}"><strong>${escapeHtml(course.title)} · 思政元素</strong>
    ${courseElements(course).map(element => `<span class="elements-item">${escapeHtml(element)}</span>`).join("")}
    <small>${course.material.slug === "cost-accounting" ? "课程思政图谱中的主题" : planElements[course.title] ? "建设方案中的课程核心元素" : "按建设方案的系列方向与本课程内容归纳"}</small></span></span>`;
}

const hubElements = {
  "家国情怀": /家国|爱国|报国|国家主权|国之重器|民族|中国式现代化/,
  "文化自信": /文化自信|传统文化|历史文化|红色文化|古诗|票据历史/,
  "法治与合规": /法治|法定|合规|依法|合法|违法|法规|法律|遵纪|规则/,
  "诚信与职业操守": /诚信|诚实|守信|操守|职业道德|职业伦理|舞弊|造假|虚假/,
  "社会责任与民生": /社会责任|民生|人民为中心|社会效益|公共服务|志愿|公共利益|公共健康|人文关怀/,
  "公平正义": /公平|公正|正义|共同富裕|歧视|量能负担/,
  "创新与自主可控": /创新|自主|供应链|专精特新|科技报国|制造强国|技术进步/,
  "生态文明与绿色发展": /绿色|节约|环境|生态|可持续|碳排放|耕地保护/,
  "风险意识与底线思维": /风险|底线|危机|预警|应急|安全|理性投资/,
  "数据伦理与隐私保护": /隐私|数据伦理|信息伦理|个人信息|数据安全|算法/,
  "信息透明与循证判断": /透明|证据|披露|函证|复核|可复核|实事求是|数据诚信|职业判断|职业怀疑/,
  "审计独立与廉洁自律": /独立性|审计独立|廉洁|职业怀疑|函证/,
  "契约精神与公平竞争": /契约|合同|公平竞争|招标|投标|评标|履约/,
  "协作与岗位责任": /协作|协同|团队|联合|岗位|分工|交接|沟通|组织行为/,
  "开放发展与国际视野": /国际|开放|全球|海外|关税|跨境/,
  "征纳共治与纳税服务": /纳税服务|征纳|税务服务|诚信纳税|纳税信用|政策温度/
};

const hubBranches = {
  "家国与文化": ["家国情怀", "文化自信", "开放发展与国际视野"],
  "法治与诚信": ["法治与合规", "诚信与职业操守", "公平正义", "契约精神与公平竞争", "审计独立与廉洁自律"],
  "责任与治理": ["社会责任与民生", "风险意识与底线思维", "协作与岗位责任", "征纳共治与纳税服务"],
  "创新与可持续发展": ["创新与自主可控", "生态文明与绿色发展", "数据伦理与隐私保护", "信息透明与循证判断"]
};

function startCaseHub(courses) {
  if (typeof supplementalCases === "undefined") return;
  const entries = courses.flatMap(course => {
    const additions = supplementalCases[course.title] || [];
    const legacy = course.casebook?.chapters.flatMap(chapter => chapter.cases.map(entry => ({
      title: entry.title,
      topic: "",
      context: chapter.title,
      path: course.casebook.path.split("#")[0] + `#case-${entry.number}`
    }))) || [];
    const caseResources = course.resources.filter(resource => resource.kind === "case");
    const samples = course.resources.flatMap((resource, index) => resource.kind === "sample"
      ? [{title: resource.title, topic: resource.type, context: [resource.scenario, resource.question, resource.task].join(" "), resourceIndex: index}] : []);
    const seen = new Set();
    return [...caseResources, ...legacy, ...additions, ...samples].flatMap(entry => {
      if (entry.path && seen.has(entry.path)) return [];
      if (entry.path) seen.add(entry.path);
      const evidence = [entry.title, entry.topic, entry.context, entry.description, entry.type].join(" ");
      const elements = Object.entries(hubElements).filter(([,pattern]) => pattern.test(evidence)).map(([label]) => label);
      return {...entry, course, elements};
    });
  });
  const select = $("#hub-course");
  const element = $("#hub-element");
  const result = $("#hub-results");
  const previous = $("#hub-prev");
  const next = $("#hub-next");
  const map = $("#hub-map");
  const pageSize = 12;
  let page = 0;

  map.innerHTML = Object.entries(hubBranches).map(([name, labels]) => `<section><h4>${escapeHtml(name)}</h4>
    <ul>${labels.map(label => `<li><button type="button" data-hub-element="${escapeHtml(label)}" aria-controls="hub-results" aria-pressed="false">${escapeHtml(label)}</button></li>`).join("")}</ul>
  </section>`).join("");

  select.innerHTML += courses.filter(course => entries.some(item => item.course === course)).map(course =>
    `<option value="${course.id}">${escapeHtml(course.title)}</option>`).join("");

  function inSelectedCourse(entry) {
    return !select.value || String(entry.course.id) === select.value;
  }

  function updateElements() {
    const available = new Set(entries.filter(inSelectedCourse).flatMap(entry => entry.elements));
    const current = element.value;
    element.innerHTML = '<option value="">全部思政元素</option>' + Object.keys(hubElements)
      .filter(label => available.has(label)).map(label => `<option>${label}</option>`).join("");
    element.value = available.has(current) ? current : "";
  }

  function update() {
    const matches = entries.map((entry, index) => ({entry, index})).filter(({entry}) =>
      inSelectedCourse(entry) && (!element.value || entry.elements.includes(element.value)));
    const pages = Math.ceil(matches.length / pageSize);
    page = Math.max(0, Math.min(page, pages - 1));
    $("#hub-count").textContent = matches.length
      ? `共 ${matches.length} 个案例 · 第 ${page + 1} / ${pages} 页`
      : "共 0 个匹配案例";
    for (const button of map.querySelectorAll("button")) {
      button.setAttribute("aria-pressed", String(element.value === button.dataset.hubElement));
    }
    result.innerHTML = matches.slice(page * pageSize, (page + 1) * pageSize).map(({entry, index}) => {
      const elementTag = element.value || entry.elements[0] || entry.topic || "";
      return `<li><button type="button" data-hub-case="${index}">
          <span class="hub-case-main">
            <span class="hub-case-tags">
              <span class="hub-tag hub-tag-course">${escapeHtml(entry.course.title)}</span>
              ${elementTag ? `<span class="hub-tag hub-tag-element">${escapeHtml(elementTag)}</span>` : ""}
            </span>
            <strong class="hub-case-name">${escapeHtml(entry.title)}</strong>
          </span>
          <span class="hub-case-arrow" aria-hidden="true">→</span>
      </button></li>`;
    }).join("");
    previous.disabled = page === 0;
    next.disabled = page + 1 >= pages;
  }
  select.addEventListener("change", () => { page = 0; updateElements(); update(); });
  element.addEventListener("change", () => { page = 0; update(); });
  function focusCases() {
    const heading = $("#hub-case-title");
    heading.focus({preventScroll: true});
    heading.scrollIntoView({block: "start"});
  }
  previous.addEventListener("click", () => { page--; update(); focusCases(); });
  next.addEventListener("click", () => { page++; update(); focusCases(); });
  map.addEventListener("click", event => {
    const button = event.target.closest("[data-hub-element]");
    if (!button) return;
    const label = button.dataset.hubElement;
    if (![...element.options].some(option => option.value === label)) select.value = "";
    updateElements();
    element.value = label;
    page = 0;
    update();
    focusCases();
  });
  result.addEventListener("click", event => {
    const button = event.target.closest("[data-hub-case]");
    if (!button) return;
    const entry = entries[Number(button.dataset.hubCase)];
    if (entry.path) showDocument(entry, '<button class="link-button" type="button" data-close-detail>返回思政专题</button>');
    else showResource(entry.course, entry.resourceIndex);
  });
  updateElements();
  update();
  return label => {
    page = 0;
    select.value = "";
    updateElements();
    element.value = [...element.options].some(option => option.value === label) ? label : "";
    update();
  };
}
