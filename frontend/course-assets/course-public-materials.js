const publicCourseMaterials = {
  management: [
    ["管理学原理 · 暨南大学", "用决策、组织和控制章节补充课堂的利益相关者分析。", "https://www.icourse163.org/course/JNU-1002534011"],
    ["中华人民共和国公司法 · 国家市场监督管理总局", "用案例绘制公司治理角色图，并对照董事会决策与经营责任。", "https://www.samr.gov.cn/zw/zfxxgk/fdzdgknr/fgs/art/2023/art_067c072db6ef4679a2e0180996be4cf8.html"]
  ],
  strategy: [
    ["公司战略与风险管理 · 上海立信会计金融学院", "对照战略分析和风险管理模块，补充案例的风险应对方案。", "https://www.icourse163.org/course/LIXIN-1207407801"],
    ["中央企业合规管理办法 · 国务院国资委", "为案例中的央企绘制风险识别、报告和处置流程，说明各岗位责任。", "https://wap.sasac.gov.cn/n2588035/n2588320/n2588335/c26018430/content.html"]
  ],
  "advanced-accounting": [
    ["高级财务会计 · 中国大学 MOOC", "按外币、租赁、企业合并和合并报表选对应内容。", "https://www.icourse163.org/course/detail.htm?cid=1206688835"],
    ["中华人民共和国会计法 · 财政部会计司", "阅读会计监督与信息真实性要求，作为财务舞弊案例的依据。", "https://kjs.mof.gov.cn/zt/kjfxcgc/kjfqw/202408/t20240814_3941788.htm"]
  ],
  "tax-law": [
    ["国家税务总局政策法规库", "按税种、年度或发文字号核对案例的适用依据。", "https://fgk.chinatax.gov.cn/"],
    ["企业所得税年度纳税申报主表 · 12366 纳税服务平台", "把企业所得税案例的账面数据与申报项目逐项核对。", "https://12366.chinatax.gov.cn/bzds/056/056.html"]
  ],
  "tax-planning": [
    ["税收筹划 · 中央财经大学", "对照筹划原理和业务安排，讨论节税目标与业务实质。", "https://online.cufe.edu.cn/17/17zcMOOC/zgdxMOOC/2509.shtml"],
    ["企业纳税合规管理工作指引 · 辽宁省税务局、辽宁省司法厅", "用指引梳理业务、财务、税务岗位在合同审核、申报复核和风险处理中的分工。", "https://liaoning.chinatax.gov.cn/art/2024/9/10/art_5869_7594.html"],
    ["纳税人合规开具发票正负面清单 · 国家税务总局", "从课内案例抽取一笔交易，对照合同、实际交付和发票，写出复核意见。", "https://www.chinatax.gov.cn/chinatax/n810219/n810724/c5249172/content.html"],
    ["研发费用加计扣除政策执行指引 · 国家税务总局、科技部", "设计研发项目的费用归集和备查清单，并列出两种筹划方案的适用条件。", "https://www.chinatax.gov.cn/chinatax/n810219/n810724/c5208707/content.html"],
    ["国家税务总局政策法规库", "用生效日期、适用主体、资格条件和申报资料核查筹划方案。", "https://fgk.chinatax.gov.cn/"]
  ],
  audit: [
    ["审计信息化 · 南京审计大学", "配合实训核查数据取证、异常筛查和底稿复核。", "https://www.icourse163.org/course/netease-1206975801"],
    ["中国注册会计师审计准则第 1301 号 · 审计证据", "用充分性和适当性评价异常筛查结果，列出仍需获取的资料。", "https://www.cicpa.org.cn/ztzl1/Professional_standards/xxzztx/zyzz/sjzz/202105/P020240412542695263912.pdf"]
  ],
  tendering: [
    ["工程招投标与合同管理 · 国家高等教育智慧教育平台", "对照招标、投标、评标和履约环节安排角色模拟。", "https://higher.smartedu.cn/course/69c5a65095df98bb272a94d3"],
    ["工程合同管理 · 江苏科技大学", "选取合同履约与争议场景，讨论证据、责任与程序。", "https://www.icourse163.org/course/JUST-1461331181"],
    ["招标投标领域公平竞争审查规则 · 国家发展改革委", "以规则中的审查标准复核课堂中的地方招标政策，标出可能限制竞争的条款。", "https://zfxxgk.ndrc.gov.cn/wap/iteminfo.jsp?id=20360"]
  ],
  "engineering-economics": [
    ["工程经济学 · 西安电子科技大学", "补充资金时间价值、经济评价指标和方案比选。", "https://www.icourse163.org/course/XDU-1471470161"],
    ["投资项目可行性研究报告编写大纲 · 国家发展改革委", "对照项目可行性大纲，补写课堂方案的财务、公共效益及风险评价。", "https://zfxxgk.ndrc.gov.cn/web/iteminfo.jsp?id=20220"]
  ],
  "information-plus": [
    ["计算机应用与信创专题 · 国家高等教育智慧教育平台", "从计算基础、信息安全与信创产业切入跨专业研讨。", "https://higher.smartedu.cn/course/69ab4e3895df98bb279df84b"],
    ["中华人民共和国个人信息保护法 · 工业和信息化部", "核对个人信息处理与自动化决策要求，开展算法公平讨论。", "https://www.miit.gov.cn/jgsj/zfs/fl/art/2022/art_515a4b20c12f430eab54bb4f56d89f56.html"]
  ],
  "management-data": [
    ["商务数量解析与数据分析 · 国家高等教育智慧教育平台", "对照 Excel 案例练习清洗、建模、验证和解释结果。", "https://www.chinaooc.com.cn/course/690524e35345b68214574c27"],
    ["中国统计年鉴与统计数据 · 国家统计局", "从公开数据选可比指标建立地区对照表，记录年份、单位和指标口径。", "https://www.stats.gov.cn/sj/ndsj/"]
  ],
  "accounting-practice": [
    ["会计信息化工作规范 · 财政部", "结合原始凭证接收、会计处理和电子归档开展岗位复核。", "https://www.mof.gov.cn/jrttts/202408/t20240809_3941452.htm"],
    ["会计档案管理办法 · 财政部", "为实训补充凭证与账簿归档环节的材料要求。", "https://jdjc.mof.gov.cn/fgzd/202204/t20220408_3801693.htm"]
  ],
  "securities-investment": [
    ["证券投资学 · 北京信息科技大学", "配合市场认知、证券估值与投资决策研讨。", "https://www.icourse163.org/course/0203BISTU006-1206451837"],
    ["投资者教育 · 上海证券交易所", "补充风险识别、信息披露与投资者保护案例。", "https://edu.sse.com.cn/"],
    ["方正证券 · 投资者教育与风险揭示专栏", "查阅方正证券官网公开的港股通、公募 REITs、可转债、退市整理及防非等正式协议与风险揭示书。", "https://www.foundersc.com/invEduRiskProclaim/index.jhtml"],
    ["财信证券 · 投资者保护与适当性管理专栏", "结合湖南本土持牌券商投教材料，核对适当性匹配流程与融资融券风险阈值。", "https://stock.hnchasing.com/main/tzzbh/sdx/index.html"],
    ["川财证券 · 业务合同与风险揭示专栏", "对照查看证券交易委托代理协议、主板/两创/衍生品业务公开风险揭示条款。", "https://www.cczq.com/home/prodcenter/riskreveals/index.html"],
    ["中信证券 · 客户开户须知与适当性分级公示（PDF）", "对照阅读完整个人/机构风险承受能力评估问卷、C1–C5 与 R1–R5 匹配表及防非实名制规范。", "https://www.cs.ecitic.com/newsite/xxgs/jyyw_21851/202410/P020250718579882437413.pdf"]
  ],
  "cost-accounting": [
    ["成本与管理会计 · 河南财政金融学院", "结合 Excel 与 ERP 案例核对成本归集、分配与经营评价。", "https://www.icourse163.org/course/HACZ-1462110172"],
    ["企业产品成本核算制度 · 财政部", "复核案例的成本对象和分配依据，并说明差异如何影响经营判断。", "https://www.mof.gov.cn/gkml/caizhengwengao/wg2013/wg201309/201403/t20140319_1056828.htm"]
  ],
  "tax-accounting": [
    ["纳税计算与申报 · 无锡科技职业学院", "按纳税岗位流程核对计税、账务处理、申报及复核。", "https://www.icourse163.org/course/WXSTC-1469628193"],
    ["企业所得税年度纳税申报主表 · 12366 纳税服务平台", "从财务凭证编制纳税调整底稿，再逐项核对申报口径。", "https://12366.chinatax.gov.cn/bzds/056/056.html"]
  ]
};

function renderPublicCourseResources(course) {
  const sources = publicCourseMaterials[course.material.slug];
  return `<section class="course-lab course-public" aria-labelledby="course-public-title">
    <h2 id="course-public-title" tabindex="-1">公开学习资源</h2>
    <ul>${sources.map(([title, task, url]) => `<li><a href="${escapeHtml(url)}" target="_blank" rel="noopener">${escapeHtml(title)} ↗</a><p>${escapeHtml(task)}</p></li>`).join("")}</ul>
  </section>`;
}
