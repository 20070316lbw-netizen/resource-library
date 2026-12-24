(function () {
  window.TAX_META = window.TAX_META || {};

  /**
   * 全局宏观世界数据：
   * 1) 五大历史漫游化身 (personas)
   * 2) 张敬群《中国税史品读》“三条脉络·四个节点·五个阶段”规律框架 (macroFramework)
   * 3) 全景长卷七大实景画境入口 (realms)
   */
  window.TAX_META.world = {
    title: "经纬税脉 · 国家与社会之间",
    subtitle: "融合《在国家与社会之间》与《中国税史品读》 · 四千年税史与明清岭南社会青绿长卷元宇宙",

    personas: [
      {
        id: "scholar",
        name: "税史观澜客",
        tag: "通史学者",
        seal: "观澜",
        avatarChar: "儒",
        color: "#1B4D5C",
        desc: "纵览四千年三条脉络与明清州县乡族结构，擅以“双书互证”窥见制度与社会之张力。"
      },
      {
        id: "magistrate",
        name: "明清州县知县",
        tag: "基层正印官",
        seal: "牧守",
        avatarChar: "令",
        color: "#8C5828",
        desc: "头顶朝廷考成与虚粮赔累，脚踏里甲积弊与士绅博弈，在均平定额与自封投柜间寻求良治。"
      },
      {
        id: "lizhang",
        name: "值年见年里长",
        tag: "明代正管大户",
        seal: "见年",
        avatarChar: "甲",
        color: "#2E7D6B",
        desc: "洪武黄册百十户中十里排之一，十年一轮到官听差，亲历过折银均平与清初“硬当”苦累。"
      },
      {
        id: "elder",
        name: "沙湾宗族族长",
        tag: "“埋面”大族",
        seal: "留耕",
        avatarChar: "宗",
        color: "#7A2E26",
        desc: "居老三角洲大村镇，掌何留耕堂总户户头与六百顷沙田契约，在北帝神诞与图甲汇纳间维系礼制正统。"
      },
      {
        id: "danmin",
        name: "珠江沙田疍民",
        tag: "“开面”耕者",
        seal: "江海",
        avatarChar: "疍",
        color: "#2B6A7E",
        desc: "摇橹水上、承租围垦大沙田，却无宗族祠堂与图甲正户之名，以鱼课米、基围乡庙探寻合法身份。"
      }
    ],

    macroFramework: {
      veins: [
        {
          id: "object",
          name: "主脉 · 税收对象",
          fromTo: "人丁税 → 资产税",
          color: "#1B6B7C",
          dash: "none",
          note: "张敬群界定：凡以“人力”等人等征或户均摊者为广义人丁税；以“财力”资产多少差别征收者为广义资产税。此脉呈阶梯式上升、几无反复，是划分节点与阶段之首要依据（魏晋傅玄已提出“量民力以制赋”，早于亚当·斯密1500年）。"
        },
        {
          id: "form",
          name: "金脉 · 税收形态",
          fromTo: "实物税 → 货币税",
          color: "#C69B4B",
          dash: "8 4",
          note: "并非单向直线，中间曾出现明显反复与复古（如东汉末至唐初以布帛粟米为主的实物税大复古），至唐两税法“货币计税”与明广东银钱折色后终步入货币税轨道。"
        },
        {
          id: "structure",
          name: "青脉 · 税收结构",
          fromTo: "农业税 → 工商税",
          color: "#2E7D6B",
          dash: "3 4",
          note: "战国确立“重农抑商”，长期处于农主商仆格局；宋代工商税细密且首超农业税；明清家训渐现“农商兼重”；2006年新中国废止农业税，至此工商税彻底独大。"
        }
      ],

      timeline: [
        {
          id: "stage-1",
          kind: "stage",
          label: "第一阶段",
          title: "夏 · 商 · 西周",
          span: "约前2070 — 前771年",
          realmId: "origins",
          landSystem: "天下土地皆属王（公有）",
          summary: "处于三条脉络初端：基本全部为广义人丁税（公田王田上的人力劳役/实物贡助）、全部实物税、全部农业税；税收强制性由“贡”隐匿、“助”模糊到“彻”端倪渐露。",
          scores: { object: 5, form: 4, structure: 2 },
          bookLink: "《中国税史品读》上篇“蝴蝶蜕变” & 中篇第一阶段 (p.43, p.45)"
        },
        {
          id: "node-1",
          kind: "node",
          label: "第一节点",
          title: "春秋齐“相地而衰征”至商鞅变法",
          span: "前7世纪 — 前3世纪",
          realmId: "reforms",
          landSystem: "“王有”蜕变为基本“私有”",
          summary: "鲁“初税亩”赋予私田合法性，商鞅“废井田、开阡陌”。三条脉络从单一走向并存：人丁税与资产税并存、实物与货币并存、农业税与工商税并存，确立“重农抑商”。",
          scores: { object: 28, form: 25, structure: 18 },
          bookLink: "《中国税史品读》中篇第一节点 (p.42, p.56)"
        },
        {
          id: "stage-2",
          kind: "stage",
          label: "第二阶段",
          title: "秦汉时期",
          span: "前221 — 220年",
          realmId: "reforms",
          landSystem: "土地私有制为主",
          summary: "人丁税大（口赋、算赋、卒/践/过更三品役）、资产税小；实物与货币难分伯仲；农业税为“主”且汉初行十五/三十税一，工商税为“仆”反遭关市算缗等重征。",
          scores: { object: 32, form: 42, structure: 24 },
          bookLink: "《中国税史品读》中篇第二阶段 (p.43, p.64)"
        },
        {
          id: "node-2",
          kind: "node",
          label: "第二节点",
          title: "东汉末曹操屯田制与租调制",
          span: "196 — 220年",
          realmId: "reforms",
          landSystem: "转为“公私并存”二元结构",
          summary: "大量屯田改变土地一元私有结构；创行“租调制”与九等户赀税，形成人丁税与资产税难分轩轾新局；战乱货币萎缩，实物税强势复古占大头；抑商政策有所松动。",
          scores: { object: 45, form: 18, structure: 28 },
          bookLink: "《中国税史品读》中篇第二节点 (p.42, p.79)"
        },
        {
          id: "stage-3",
          kind: "stage",
          label: "第三阶段",
          title: "魏晋南北朝至唐前期",
          span: "220 — 780年",
          realmId: "reforms",
          landSystem: "公私兼有（占田、均田）",
          summary: "西晋占田、北魏太和均田、隋大索貌阅、唐初租庸调。实物税复古占绝对大头（谷粟绵绢）；人丁与资产税难分轩轾；农业税明显占上风，关市常免征。",
          scores: { object: 48, form: 15, structure: 26 },
          bookLink: "《中国税史品读》中篇第三阶段 (p.43, p.84)"
        },
        {
          id: "node-3",
          kind: "node",
          label: "第三节点",
          title: "唐中期杨炎“两税法”改革",
          span: "780年（建中元年）",
          realmId: "reforms",
          landSystem: "彻底承认土地“私有”回归一元",
          summary: "建立在均田崩坏、私有确立基础上，确立“唯以资产为宗，不以丁身为本”与“货币计税”“均征农商”原则，标志着中国渐次抛弃人丁税、冷落实物税、正视工商税。",
          scores: { object: 66, form: 55, structure: 42 },
          bookLink: "《中国税史品读》中篇第三节点 (p.42, p.108)"
        },
        {
          id: "stage-4",
          kind: "stage",
          label: "第四阶段（双书核心深描区）",
          title: "唐后期至鸦片战争前（宋·元·明·清前期）",
          span: "780 — 1840年",
          realmId: "yamen",
          landSystem: "基本私有，不立田制不抑兼并",
          summary: "资产税加速取代人丁税，货币税快速超越实物税，宋代工商税首超农业税；明清时期经广东均平、一条鞭法、摊丁入地两阶段完成“求田问赋”转型，底层却孕育出宗族“图甲户头”与沙田博弈的岭南立体图景。",
          scores: { object: 84, form: 82, structure: 62 },
          bookLink: "《中国税史品读》第四阶段(p.144-163) × 《在国家与社会之间》全书"
        },
        {
          id: "node-4",
          kind: "node",
          label: "第四节点",
          title: "1840 — 1949 半殖民地半封建社会",
          span: "1840 — 1949年",
          realmId: "modern",
          landSystem: "私有走向战时崩溃与公有转型前夜",
          summary: "海关税与盐税主权旁落、厘金税横行、军阀苛捐；同时民国时期裁厘改统税、开办直接税并确立分税制雏形，税制在主权受辱与剧烈阵痛中从古代农业税蜕变为近现代工商税。",
          scores: { object: 90, form: 92, structure: 82 },
          bookLink: "《中国税史品读》中篇第四节点 (p.42, p.164)"
        },
        {
          id: "stage-5",
          kind: "stage",
          label: "第五阶段",
          title: "中华人民共和国（1949 — 今）",
          span: "1949年 — 当代法治新纪元",
          realmId: "modern",
          landSystem: "国家所有与集体所有并立",
          summary: "“人民税，人民管”根本变革：历经利改税、1994分税制，2006年永蠲两千六百年农业税（工商税独大、资产所得为主、纯货币税）；截至2024–2026年，现行18税种已有14个完成立法（2026年1月1日《增值税法》正式施行），步入智慧税务新时代。",
          scores: { object: 100, form: 100, structure: 100 },
          bookLink: "《中国税史品读》第五阶段 (p.188-215) & 现行税制前沿"
        }
      ]
    },

    realms: [
      {
        id: "origins",
        indexLabel: "境一",
        title: "税始云梦与井田青铜台",
        subtitle: "国家与税收“蝴蝶蜕变” · 夏贡商助周彻",
        eraLabel: "远古 — 西周",
        books: "税史品读",
        x: 11,
        y: 75.5,
        art: "assets/art/scene-origins.jpg",
        sealName: "税始云梦",
        workshopId: "butterfly",
        summary: "溯源文明曙光中的税收雏形：从母系“卵”“幼虫”走向父系部落“蛹”与夏商周“蝴蝶展翅”，辨析“贡献”与“摊派”如何汇为国家财政基石。"
      },
      {
        id: "reforms",
        indexLabel: "境二",
        title: "变法长河：秦阙与唐宋商埠",
        subtitle: "三大历史节点 · 三十税一 · 两税法 · 宋代商税超越",
        eraLabel: "前770 — 1368年",
        books: "税史品读",
        x: 24.5,
        y: 54,
        art: "assets/art/scene-reforms.jpg",
        sealName: "千载变法",
        workshopId: "veins",
        summary: "贯穿春秋商鞅、汉盐铁、曹操屯田租调、北魏隋唐均田，直至唐杨炎“唯以资产为宗”两税法与宋元工商税崛起，见证三条脉络二千年律动。"
      },
      {
        id: "yamen",
        indexLabel: "境三",
        title: "州县官衙：黄册卯房与投柜厅",
        subtitle: "里甲十年轮役 · 广东均平 · 一条鞭法 · 摊丁入地两阶段",
        eraLabel: "明洪武 — 清雍正",
        books: "双书融合",
        x: 38.5,
        y: 50.5,
        art: "assets/art/scene-yamen.jpg",
        sealName: "黄册条鞭",
        workshopId: "gaoyao",
        summary: "推开岭南州县仪门：看洪武黄册与申明亭如何悬浮于乡土，看高要县万历一条鞭账本、张居正清丈、革除“硬当”与自封投柜怎样改写“求田问赋”。"
      },
      {
        id: "shawan",
        indexLabel: "境四",
        title: "沙湾大宗祠：“埋面”宗族与北帝神诞",
        subtitle: "图甲“户头”银行 · 何留耕堂 · 北帝轮值 · 岭南理学",
        eraLabel: "明中叶 — 晚清",
        books: "在国家与社会之间",
        x: 52.5,
        y: 62.5,
        art: "assets/art/scene-shawan.jpg",
        sealName: "留耕图甲",
        workshopId: "tujia",
        summary: "步入番禺沙湾百座祠堂深处：“户”在此褪去家庭外衣变为可买卖继承的纳税账户，何氏凭宗族礼制、珠玑巷谱牒与北帝神诞统摄六百顷沙田。"
      },
      {
        id: "shatian",
        indexLabel: "境五",
        title: "沙田铁牛与珠江银帆",
        subtitle: "“埋面/开面”格局 · 疍民河泊 · 粤北垦殖 · 赤湾天后",
        eraLabel: "明正统 — 清乾隆",
        books: "双书融合",
        x: 66.5,
        y: 55.5,
        art: "assets/art/scene-shatian.jpg",
        sealName: "铁牛承饷",
        workshopId: "tujia",
        summary: "纵览珠江口生态与社会张力：堤上镇沙铁牛宣示大族报税产权，艇家疍民在正统边缘沉浮，粤北“盗乱”实为垦殖入籍，海上吕宋白银驱动税制货币化。"
      },
      {
        id: "modern",
        indexLabel: "境六",
        title: "百年沧桑与现代税治新天地",
        subtitle: "税权沦丧之痛 · 2006免农业税 · 2026《增值税法》施行",
        eraLabel: "1840 — 2026年",
        books: "税史品读 · 当代",
        x: 80.5,
        y: 44.5,
        art: "assets/art/scene-modern.jpg",
        sealName: "税收法定",
        workshopId: "veins",
        summary: "跨过近代海关厘金的阴霾，迎来1949“取之于民、用之于民”的曙光；见证两千六百年农业税永蠲，驶入税收法定与智慧税务的时代大桥。"
      },
      {
        id: "pavilion",
        indexLabel: "境七",
        title: "观澜思辨阁：税史三考与竹简书院",
        subtitle: "非税本末 · 税收负担 · 税收遵从 · 154句《税史三字经》",
        eraLabel: "古今资政",
        books: "双书合参",
        x: 91,
        y: 21,
        art: "assets/art/scene-pavilion.jpg",
        sealName: "税史三考",
        workshopId: "sanzijing",
        summary: "登顶青绿云海之巅的讲学轩与藏书竹简阁，沉思“非税论、税负均衡、自觉遵从”三考恒题，吟诵一百五十四句全本《中国税史三字经》。"
      }
    ]
  };
})();
