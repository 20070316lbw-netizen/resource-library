const courseThemes = {
  "管理学原理": {
    slug: "management", color: "#8e2938", surface: "#fbefed", dark: "#4c1924", layout: "people",
    title: "以人为本，科学决策",
    summary: "在组织决策、人员激励与运营管理中，衡量效率、权益和社会责任。",
    steps: ["识别利益相关方", "比较管理方案", "记录决策责任"],
    cover: "management.jpg"
  },
  "公司战略与风险管理": {
    slug: "strategy", color: "#8e2938", surface: "#fbefed", dark: "#4c1924", layout: "path",
    title: "战略有远见，治理有底线",
    summary: "以供应链、市场进入与合规风险为情境，练习在不确定性中比较战略选项。",
    steps: ["识别关键风险", "比较战略路径", "制定应对预案"],
    cover: "strategy.jpg"
  },
  "高级财务会计": {
    slug: "advanced-accounting", color: "#8e2938", surface: "#fbefed", dark: "#4c1924", layout: "ledger",
    title: "以实入账，以信立业",
    steps: ["辨认业务实质", "核查控制证据", "据实披露"], cover: "advanced-accounting.jpg"
  },
  "税法": {
    slug: "tax-law", color: "#8e2938", surface: "#fbefed", dark: "#4c1924", layout: "law",
    title: "以税明理，以法立信",
    steps: ["识别涉税事实", "核对法条依据", "说明征纳责任"], cover: "tax-balance-centered.jpg"
  },
  "企业纳税筹划": {
    slug: "tax-planning", color: "#8e2938", surface: "#fbefed", dark: "#4c1924", layout: "path",
    title: "筹划有道，合规为界",
    steps: ["业务实质", "财务核算", "税务申报", "合规决策"],
    cover: "tax-planning.jpg"
  },
  "智能审计实训": {
    slug: "audit", color: "#8e2938", surface: "#fbefed", dark: "#4c1924", layout: "ledger",
    title: "数据作证，独立判断",
    summary: "从数据采集到审计底稿，练习用证据复核智能工具给出的异常线索。",
    steps: ["识别异常线索", "执行人工复核", "形成审计底稿"],
    cover: "audit-lessons.jpg"
  },
  "工程招投标与合同管理": {
    slug: "tendering", color: "#8e2938", surface: "#fbefed", dark: "#4c1924", layout: "path",
    title: "阳光招采，诚信履约",
    steps: ["公平竞争", "程序正义", "契约履行"], cover: "tendering.jpg"
  },
  "工程经济学": {
    slug: "engineering-economics", color: "#8e2938", surface: "#fbefed", dark: "#4c1924", layout: "people",
    title: "以全周期视角评价工程",
    steps: ["测算全周期成本", "比较投资方案", "评估公共与生态效益"], cover: "engineering-economics.jpg"
  },
  "信息+课程（各专业）": {
    slug: "information-plus", color: "#8e2938", surface: "#fbefed", dark: "#4c1924", layout: "law",
    title: "自主创新，技术向善",
    summary: "结合国产软硬件、算法公平和隐私保护，判断数字技术如何服务产业与社会。",
    steps: ["认识自主可控", "检验算法公平", "保护个人信息"],
    cover: "information-plus.jpg"
  },
  "管理数据分析": {
    slug: "management-data", color: "#8e2938", surface: "#fbefed", dark: "#4c1924", layout: "ledger",
    title: "让数据经得起复核",
    summary: "从采集、清洗到分析报告，练习检查口径、记录偏差并如实呈现证据。",
    steps: ["统一指标口径", "追踪分析过程", "披露数据限制"],
    cover: "management-data.jpg"
  },
  "财务会计综合实习": {
    slug: "accounting-practice", color: "#8e2938", surface: "#fbefed", dark: "#4c1924", layout: "ledger",
    title: "守信制证，循证记账",
    summary: "从原始凭证到期末报表，关注业务证据、岗位分工、交接与复核。",
    steps: ["审核业务凭证", "编制账簿报表", "完成岗位复核"],
    activity: ["实习交接时发现两笔相同发票金额与编号都一致。你会怎样判断有无重复入账？", "核对发票、凭证、付款及货物交付记录，标记待确认项目，在复核后按程序纠正并留痕。"],
    cover: "accounting-practice.jpg"
  },
  "证券投资学": {
    slug: "securities-investment", color: "#8e2938", surface: "#fbefed", dark: "#4c1924", layout: "people",
    title: "理性投资，风险自知",
    summary: "围绕证券市场、信息披露与投资者保护，练习以证据判断风险和收益。",
    steps: ["查验披露资料", "判断风险收益", "保护投资者权益"],
    activity: ["网络帖子称某证券即将大涨，但只引用匿名消息。你会如何判断该消息能否作为投资依据？", "查询正式披露与发布主体，对照财务及经营证据，区分可验证事实和推测，评估风险后再判断。"],
    cover: "securities-investment.jpg"
  },
  "成本管理会计": {
    slug: "cost-accounting", color: "#8e2938", surface: "#fbefed", dark: "#4c1924", layout: "path",
    title: "精于算、诚于信、忠于责",
    summary: "从市场与成本性态识别出发，练习规范核算、成本控制和经营决策，把信息真实与岗位责任落实到每一项管理任务。",
    steps: ["洞察市场", "精准核算", "成本控制", "战略决策"],
    activity: ["共用设备的成本全部计入产量最大的产品线。复核这一分配方法需要哪些信息？", "核实不同产品的设备工时或其他可解释的成本动因，对比不同口径对单位成本的影响，并说明分配依据。"],
    cover: "cost-accounting.jpg"
  },
  "税法与税务会计": {
    slug: "tax-accounting", color: "#8e2938", surface: "#fbefed", dark: "#4c1924", layout: "law",
    title: "账税有据，申报有责",
    summary: "从会计处理与税务申报的衔接入手，练习账税差异核对和申报资料留存。",
    steps: ["还原会计处理", "核对账税差异", "形成申报底稿"],
    activity: ["账上费用与申报表扣除金额不同。请列出核对顺序和需留存的资料。", "以业务凭证还原会计记录，核对税务口径及期间，区分暂时性或其他差异，制作调整底稿并保留复核记录。"],
    cover: "tax-accounting.jpg"
  }
};
