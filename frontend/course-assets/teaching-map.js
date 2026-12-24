const suggestedTeachingUnits = {
  management: [
    ["科学决策与系统思维", "用决策矩阵比较备选方案，分别记录效率、成本和相关方权益。"],
    ["组织行为与人文关怀", "以排班案例做角色模拟，追问组织指标怎样影响员工权益。"],
    ["领导力与社会责任", "拟订危机沟通方案，写明决策人、证据、行动和责任归属。"]
  ],
  "information-plus": [
    ["自主可控与供应链安全", "沿软硬件依赖链标出关键环节，讨论兼容性验证与回退条件。"],
    ["算法公平与数据保护", "为定价案例设计对照组，核对数据使用范围和申诉机制。"],
    ["技术创新与应用验证", "从一项专业场景出发，列出性能指标、伦理风险和复核办法。"]
  ],
  "management-data": [
    ["定义指标与采集口径", "为同一管理问题拟订数据字典，说明缺失值和异常值如何处理。"],
    ["分析过程与复核", "交叉复核一张图表，核对数据筛选条件、计算口径和原始记录。"],
    ["决策汇报与责任说明", "将结论、适用边界和不确定性写进同一份分析报告。"]
  ],
  "tax-accounting": [
    ["业务辨识与凭证核验", "整理合同、发票与收付款记录，建立账税判断的证据链。"],
    ["账税差异与复核", "制作会计口径与税务口径对照表，逐项写清属期和调整理由。"],
    ["申报与税务体验", "模拟申报和岗位互审，形成复核记录与资料留存清单。"]
  ]
};

const courseConstruction = {
  management: "依据建设方案，以管理决策情境和组织责任为主线，结合角色扮演与决策报告。",
  strategy: "依据申报书和课程教案，从环境分析、战略选择走向实施与风险管理，以企业案例作诊断。",
  "advanced-accounting": "依据申报书的翻转课堂思路，按外币、租赁、合并等复杂交易组织教学，用正反案例研判职业判断与披露责任。",
  "tax-law": "以知识星图和配套题库为基础，接入实务案例、辩论与经典阅读。",
  "tax-planning": "沿业财税一体化教案，从识别交易实质、设计筹划方案到会计与申报复核。",
  audit: "依据申报书的项目式与 PBL 教学设计，沿业务循环取证、复核数据并形成审计报告。",
  tendering: "依据申报书的项目式思路，以招标文件、投标报价、评标与履约串联专业训练和廉洁教育。",
  "engineering-economics": "依据教案与申报书，以工程项目为载体，完成资金测算、项目比选、风险分析和公共效益评价。",
  "information-plus": "依据建设方案，按算法公平、数据隐私和自主可控组织跨专业任务。",
  "management-data": "按数据采集、清洗、分析和复核的工作流程推进，重视证据留痕和透明沟通。",
  "accounting-practice": "依据申报书和实习教案，用票据流转组织岗位训练，在制单、交接和复核中落实诚信。",
  "securities-investment": "按原教学大纲的六章和 32 学时组织教学。沿课前探究、课中研讨、课后践行推进，结合案例、仿真与调研观察证据判断、合规诚信和风险意识。",
  "cost-accounting": "依据课程思政中期材料，以「业务—财务—职业」三维融合组织教学，沿洞察市场、精准核算、成本控制与战略决策开展理论教学、案例分析和岗位实训。",
  "tax-accounting": "依据申报书的「一理二树三导四穿」教学模式，围绕税收法治组织任务，从账务处理练到真实业务申报。"
};

function startTeachingMap(courses) {
  const selector = $("#teaching-course");
  const display = $("#teaching-lessons");
  selector.innerHTML = courses.map(course => `<option value="${course.material.slug}">${escapeHtml(course.title)}</option>`).join("");
  function choose(slug) {
    const found = courses.find(item => item.material.slug === slug);
    if (found) selector.value = slug;
    const course = found || courses.find(item => item.material.slug === selector.value);
    const key = course.material.slug;
    const indexed = teachingIndexData[key];
    for (const button of document.querySelectorAll("#guides [data-guide]")) button.dataset.guideCourse = course.id;
    display.innerHTML = `<div class="teaching-map-summary">
      <img src="course-assets/covers/${course.themeDesign.cover}" alt="">
      <div><h4>${escapeHtml(course.title)}</h4><p>${escapeHtml(courseConstruction[key])}</p>
      <a href="${courseHref(course)}">进入课程资源 →</a>
      ${key === "tax-law" ? `<details class="teaching-public"><summary>查看公开学习资源</summary>${publicReadingLinks(course)}</details>` : ""}</div></div>
      ${indexed ? `<h4>${escapeHtml(indexed[0])}</h4><ol class="teaching-lesson-grid">${indexed[1].map(([label, target]) =>
        `<li><a href="course-assets/documents/${escapeHtml(target)}">${escapeHtml(label)} <span aria-hidden="true">↗</span></a></li>`).join("")}</ol>`
      : `<h4>建议教学单元</h4><p class="teaching-note">依据现有案例和课程建设资料编排，可用于备课。</p>
        <ol class="teaching-lesson-grid">${suggestedTeachingUnits[key].map(([label, task]) =>
          `<li><details><summary>${escapeHtml(label)}</summary><p>${escapeHtml(task)}</p>${publicReadingLinks(course)}</details></li>`).join("")}</ol>`}`;
  }
  selector.addEventListener("change", () => {
    choose(selector.value);
    history.replaceState(null, "", `#guides?course=${selector.value}`);
  });
  choose("tax-law");
  return choose;
}

function publicReadingLinks(course) {
  return publicCourseMaterials[course.material.slug].map(([title, , url]) =>
    `<a href="${escapeHtml(url)}" target="_blank" rel="noopener">${escapeHtml(title)} ↗</a>`).join("");
}
