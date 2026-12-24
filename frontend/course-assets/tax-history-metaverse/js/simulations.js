(function () {
  window.TAX_META = window.TAX_META || {};

  const WORKSHOPS = [
    { id: "butterfly", title: "蝴蝶蜕变·税始推演", realmId: "origins", subtitle: "国家与税收动态起源" },
    { id: "veins", title: "三条脉络四千年", realmId: "reforms", subtitle: "对象·形态·结构演进图" },
    { id: "lijia", title: "里甲十年轮役盘", realmId: "yamen", subtitle: "110户明初户役模拟" },
    { id: "gaoyao", title: "高要条鞭与摊丁算账", realmId: "yamen", subtitle: "万历实数×雍正并税" },
    { id: "tujia", title: "里甲→图甲户籍图谱", realmId: "shawan", subtitle: "“户头”银行账户演变" },
    { id: "sanzijing", title: "三字经阁 & 三考思辨", realmId: "pavilion", subtitle: "154句经典 + 6大思辨" }
  ];

  // 通用语音朗读状态（优先云扬新闻联播真人质感神经男声，失败时平滑回退浏览器朗读）
  let activeUtterance = null;
  let activeAudio = null;
  let activeAudioUrl = "";
  let speechSessionId = 0;
  const sankaoAnswers = {};
  const LOCAL_TTS_API =
    (window.location && (window.location.protocol === "http:" || window.location.protocol === "https:")
      ? window.location.origin
      : ["http:", "", "127.0.0.1:8765"].join("/")) + "/api/tts";

  function stopSpeech() {
    speechSessionId += 1;
    if (activeAudio) {
      try {
        activeAudio.pause();
        activeAudio.removeAttribute("src");
        activeAudio.load();
      } catch (e) {}
      activeAudio = null;
    }
    if (activeAudioUrl) {
      try { URL.revokeObjectURL(activeAudioUrl); } catch (e) {}
      activeAudioUrl = "";
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
    activeUtterance = null;
  }

  function speakBrowserFallback(clean, btn, sessionId) {
    if (!("speechSynthesis" in window)) {
      if (btn) btn.textContent = "朗读本章";
      return;
    }
    const chunks = clean.match(/[^。！？；]+[。！？；]?/g) || [clean];
    let idx = 0;
    function nextChunk() {
      if (sessionId !== speechSessionId) return;
      if (idx >= chunks.length) {
        activeUtterance = null;
        if (btn) btn.textContent = "朗读本章";
        return;
      }
      const utter = new SpeechSynthesisUtterance(chunks[idx].trim());
      utter.lang = "zh-CN";
      utter.rate = 1.0;
      utter.pitch = 1.0;
      utter.onend = function () {
        if (sessionId !== speechSessionId) return;
        idx += 1;
        nextChunk();
      };
      utter.onerror = function () {
        activeUtterance = null;
        if (btn) btn.textContent = "朗读本章";
      };
      activeUtterance = utter;
      try { window.speechSynthesis.speak(utter); } catch (e) {
        if (btn) btn.textContent = "朗读本章";
      }
    }
    nextChunk();
  }

  function speakText(text, btn, offlineSrc) {
    if (activeAudio || ("speechSynthesis" in window && window.speechSynthesis.speaking)) {
      stopSpeech();
      if (btn) btn.textContent = "朗读本章";
      return;
    }
    stopSpeech();
    const sessionId = speechSessionId;
    const clean = text.replace(/【\d+】/g, "").replace(/\s+/g, " ").trim();
    if (!clean) return;
    if (btn) btn.textContent = "合成中…";

    function playFromServer() {
      fetch(LOCAL_TTS_API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: clean.slice(0, 5800), voice: "zh-CN-YunyangNeural", rate: "+2%" })
    })
      .then((res) => {
        if (!res.ok) throw new Error("tts unavailable");
        return res.blob();
      })
      .then((blob) => {
        if (sessionId !== speechSessionId) return;
        activeAudioUrl = URL.createObjectURL(blob);
        const audio = new Audio(activeAudioUrl);
        activeAudio = audio;
        audio.onended = function () {
          if (sessionId !== speechSessionId) return;
          stopSpeech();
          if (btn) btn.textContent = "朗读本章";
        };
        audio.onerror = function () {
          if (sessionId !== speechSessionId) return;
          if (btn) btn.textContent = "停止朗读";
          speakBrowserFallback(clean, btn, sessionId);
        };
        if (btn) btn.textContent = "停止朗读";
        audio.play().catch(() => {
          if (sessionId !== speechSessionId) return;
          speakBrowserFallback(clean, btn, sessionId);
        });
      })
      .catch(() => {
        if (sessionId !== speechSessionId) return;
        if (btn) btn.textContent = "停止朗读";
        speakBrowserFallback(clean, btn, sessionId);
      });
    }

    if (offlineSrc) {
      const offAudio = new Audio(offlineSrc);
      activeAudio = offAudio;
      offAudio.onended = function () {
        if (sessionId !== speechSessionId) return;
        stopSpeech();
        if (btn) btn.textContent = "朗读本章";
      };
      offAudio.onerror = function () {
        if (sessionId !== speechSessionId) return;
        activeAudio = null;
        playFromServer();
      };
      if (btn) btn.textContent = "停止朗读";
      offAudio.play().catch(() => {
        if (sessionId !== speechSessionId) return;
        activeAudio = null;
        playFromServer();
      });
    } else {
      playFromServer();
    }
  }

  /* =========================================================
   * 1. 蝴蝶蜕变 · 税始起源互动图
   * ========================================================= */
  function renderButterfly(container) {
    const stages = [
      {
        step: 1,
        badge: "第一阶 · 卵",
        title: "原始群居时代（无家无国）",
        era: "远古采猎时期",
        socialForm: "无固定婚姻家庭，集体觅食、自然均分",
        taxStatus: "无国家、无税收、甚至尚无“贡献”雏形",
        streamNote: "既不存在超越氏族的公共权力机器，亦无私人剩余产品，税收连胚胎尚未形成。",
        svgStage: `
          <g transform="translate(170,95)">
            <ellipse cx="0" cy="0" rx="52" ry="62" fill="#EDE2CA" stroke="#8C5828" stroke-width="3"/>
            <ellipse cx="0" cy="-6" rx="34" ry="42" fill="#C69B4B" fill-opacity="0.22" stroke="#C69B4B" stroke-dasharray="5 3"/>
            <circle cx="-12" cy="-12" r="7" fill="#2E7D6B" opacity="0.6"/>
            <circle cx="14" cy="10" r="9" fill="#1B4D5C" opacity="0.5"/>
          </g>
        `
      },
      {
        step: 2,
        badge: "第二阶 · 幼虫",
        title: "母系氏族社会（有家无国）",
        era: "如大汶口早期等考古文化期",
        socialForm: "母系大家庭形成，公共事务由威望首领协调",
        taxStatus: "出现早期自愿“贡献”雏形，仍无强制税法",
        streamNote: "张敬群辨析：距今六千年大汶口早期文化可称有自愿性“贡献”，如能爬行但尚无双翼之“幼虫”。",
        svgStage: `
          <g transform="translate(170,95)">
            <path d="M-85,18 Q-55,-22 -25,14 T35,10 T88,-4" fill="none" stroke="#2E7D6B" stroke-width="24" stroke-linecap="round"/>
            <circle cx="-68" cy="12" r="14" fill="#1B4D5C"/>
            <circle cx="-35" cy="4" r="15" fill="#2E7D6B"/>
            <circle cx="2" cy="12" r="15" fill="#2E7D6B"/>
            <circle cx="40" cy="7" r="14" fill="#C69B4B"/>
            <circle cx="76" cy="-4" r="16" fill="#B83B2A"/>
            <circle cx="82" cy="-8" r="3" fill="#FFF"/>
          </g>
        `
      },
      {
        step: 3,
        badge: "第三阶 · 蛹",
        title: "父系部落联盟（国家雏形现）",
        era: "约距今5000年（良渚、龙山、广东石峡文化）",
        socialForm: "剩余产品催生私有制与阶级分化，部落联盟战事频仍",
        taxStatus: "强制“摊派”涌现，与“贡献”合流演化",
        streamNote: "部落首领对内部与战败部落实施强制“摊派”，此时“国家”与“税收”已在茧蛹中剧烈酝酿成型！",
        svgStage: `
          <g transform="translate(170,95)">
            <path d="M0,-62 C46,-42 54,32 0,68 C-54,32 -46,-42 0,-62 Z" fill="#1B4D5C" fill-opacity="0.2" stroke="#1B4D5C" stroke-width="3"/>
            <path d="M-36,-15 L36,-15 M-42,10 L42,10 M-30,36 L30,36" stroke="#C69B4B" stroke-width="3" opacity="0.8"/>
            <path d="M0,-62 Q20,-75 34,-65" fill="none" stroke="#8C5828" stroke-width="3"/>
          </g>
        `
      },
      {
        step: 4,
        badge: "第四阶 · 蝶",
        title: "夏朝国家建立（税收破茧成形）",
        era: "约公元前2070年前后 · 夏商周三代",
        socialForm: "常备政权、地域行政与“天下为公(王有)”井田农耕体制",
        taxStatus: "“贡、助、彻”定型，鲁初税亩后日臻端庄规范",
        streamNote: "“贡献”（自愿→强制）与“摊派”（临时→固定）最终破茧化蝶——故“乃曰禹，主流也”，而税收诞生实为一历史时段！",
        svgStage: `
          <g transform="translate(170,95)">
            <path d="M-4,-8 C-48,-64 -115,-45 -98,4 C-82,42 -30,28 -4,10 Z" fill="#2E7D6B" fill-opacity="0.85" stroke="#C69B4B" stroke-width="2.5"/>
            <path d="M4,-8 C48,-64 115,-45 98,4 C82,42 30,28 4,10 Z" fill="#1B4D5C" fill-opacity="0.85" stroke="#C69B4B" stroke-width="2.5"/>
            <path d="M-4,12 C-42,20 -82,58 -50,70 C-24,78 -10,44 -4,20 Z" fill="#C69B4B" fill-opacity="0.72" stroke="#8C5828" stroke-width="2"/>
            <path d="M4,12 C42,20 82,58 50,70 C24,78 10,44 4,20 Z" fill="#C69B4B" fill-opacity="0.72" stroke="#8C5828" stroke-width="2"/>
            <ellipse cx="0" cy="10" rx="5" ry="30" fill="#1F2426"/>
            <path d="M-2,-18 Q-16,-40 -26,-36 M2,-18 Q16,-40 26,-36" fill="none" stroke="#1F2426" stroke-width="2"/>
          </g>
        `
      }
    ];

    let currentIdx = 0;

    function draw() {
      const s = stages[currentIdx];
      container.innerHTML = `
        <div class="sim-intro">
          <strong>推演依据：</strong>《中国税史品读》上篇《中国税始三思》——点击或滑动四阶蜕变进度，体察税收如何随国家破茧而生。
        </div>
        <div class="sim-tabs">
          ${stages.map((st, idx) => `
            <button class="sim-tab-btn ${idx === currentIdx ? "is-active" : ""}" data-bf-idx="${idx}">
              ${st.badge}
            </button>
          `).join("")}
        </div>
        <div class="sim-grid-2">
          <div class="sim-stage-visual">
            <svg viewBox="0 0 340 215" class="sim-svg">
              <defs>
                <radialGradient id="bfGlow" cx="50%" cy="46%" r="50%">
                  <stop offset="0%" stop-color="#C69B4B" stop-opacity="0.35"/>
                  <stop offset="100%" stop-color="#F6F0E2" stop-opacity="0"/>
                </radialGradient>
              </defs>
              <rect width="340" height="215" rx="10" fill="url(#bfGlow)" stroke="rgba(140,88,40,0.22)"/>
              ${s.svgStage}
              <text x="170" y="196" text-anchor="middle" fill="#132C33" font-size="13" font-weight="700">${s.title}</text>
            </svg>
            <div class="sim-stream-box">
              <div class="stream-pill"><strong>支流一（贡献）：</strong>自愿馈赠 ➔ ${currentIdx >= 2 ? "制度化强制" : "尚属礼俗互助"}</div>
              <div class="stream-pill"><strong>支流二（摊派）：</strong>临时征调 ➔ ${currentIdx === 3 ? "定期法定课税" : currentIdx === 2 ? "部落战争强制" : "尚未明显形成"}</div>
            </div>
          </div>
          <div class="sim-detail-panel">
            <div class="sim-kv-card"><span class="k">考古与时代坐标</span><span class="v">${s.era}</span></div>
            <div class="sim-kv-card"><span class="k">社会组织形态</span><span class="v">${s.socialForm}</span></div>
            <div class="sim-kv-card"><span class="k">赋税演进状态</span><span class="v accent">${s.taxStatus}</span></div>
            <div class="sim-quote-box">${s.streamNote}</div>
            <div class="sim-ideology-mini">
              <strong>课程思政：</strong>税收不是凌空强加的怪兽，而是人类走出散居、组织公共协作政权时必然产生的“文明的对价”。
            </div>
          </div>
        </div>
      `;

      container.querySelectorAll("[data-bf-idx]").forEach((btn) => {
        btn.addEventListener("click", function () {
          currentIdx = Number(this.getAttribute("data-bf-idx"));
          draw();
        });
      });
    }

    draw();
  }

  /* =========================================================
   * 2. 四千年三条脉络动态演进图
   * ========================================================= */
  function renderVeins(container, appActions) {
    const timeline = window.TAX_META.world.macroFramework.timeline;
    const veins = window.TAX_META.world.macroFramework.veins;
    let activeIdx = 6; // 默认高亮“第四阶段 · 唐后期至鸦片战争（双书核心）”
    const enabled = { object: true, form: true, structure: true };

    function draw() {
      const w = 680;
      const h = 250;
      const padL = 48;
      const padR = 26;
      const padT = 26;
      const padB = 46;
      const plotW = w - padL - padR;
      const plotH = h - padT - padB;

      function pt(idx, val) {
        const x = padL + (idx / (timeline.length - 1)) * plotW;
        const y = padT + plotH - (val / 100) * plotH;
        return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
      }

      const pathsSvg = veins.map((v) => {
        if (!enabled[v.id]) return "";
        const points = timeline.map((item, idx) => pt(idx, item.scores[v.id]));
        const d = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
        return `
          <path d="${d}" fill="none" stroke="${v.color}" stroke-width="3.2" stroke-dasharray="${v.dash}" stroke-linecap="round" stroke-linejoin="round"/>
          ${points.map((p, idx) => `
            <circle cx="${p.x}" cy="${p.y}" r="${idx === activeIdx ? 6.5 : 4.2}" fill="${idx === activeIdx ? "#B83B2A" : v.color}" stroke="#F6F0E2" stroke-width="1.8" class="vein-pt" data-v-idx="${idx}" style="cursor:pointer"/>
          `).join("")}
        `;
      }).join("");

      const activeItem = timeline[activeIdx];
      const activeX = pt(activeIdx, 50).x;

      container.innerHTML = `
        <div class="sim-intro">
          <strong>推演依据：</strong>《中国税史品读》中篇总论《四千多年税制路，内中规律三四五》——点击任意“阶段 / 节点”，察看三条脉络消长与对应土地制度。
        </div>
        <div class="sim-veins-toggles">
          ${veins.map((v) => `
            <label class="vein-toggle" style="--vcol:${v.color}">
              <input type="checkbox" data-vein-key="${v.id}" ${enabled[v.id] ? "checked" : ""}/>
              <span class="dot"></span>
              <span><strong>${v.name}</strong> (${v.fromTo})</span>
            </label>
          `).join("")}
        </div>
        <div class="sim-svg-wrap">
          <svg viewBox="0 0 ${w} ${h}" class="sim-svg">
            <rect x="0" y="0" width="${w}" height="${h}" rx="8" fill="#FAF5EA" stroke="rgba(140,88,40,0.2)"/>
            ${[20, 40, 60, 80, 100].map((tick) => {
              const ty = padT + plotH - (tick / 100) * plotH;
              return `<line x1="${padL}" y1="${ty}" x2="${w - padR}" y2="${ty}" stroke="rgba(27,77,92,0.1)" stroke-dasharray="3 3"/>
                      <text x="${padL - 8}" y="${ty + 4}" text-anchor="end" font-size="10" fill="#5E6E73">${tick}%</text>`;
            }).join("")}
            <line x1="${activeX}" y1="${padT}" x2="${activeX}" y2="${padT + plotH}" stroke="#B83B2A" stroke-width="1.5" stroke-dasharray="4 3"/>
            ${pathsSvg}
            ${timeline.map((item, idx) => {
              const p = pt(idx, 0);
              const isNode = item.kind === "node";
              return `
                <g data-v-idx="${idx}" style="cursor:pointer">
                  <rect x="${p.x - 28}" y="${h - 36}" width="56" height="24" rx="4" fill="${idx === activeIdx ? "#B83B2A" : isNode ? "#EDE2CA" : "#E3EDE9"}" stroke="${isNode ? "#C69B4B" : "transparent"}"/>
                  <text x="${p.x}" y="${h - 20}" text-anchor="middle" font-size="10.5" font-weight="${idx === activeIdx ? "700" : "500"}" fill="${idx === activeIdx ? "#FFF" : "#132C33"}">${item.label.replace(/（.*）/, "")}</text>
                </g>
              `;
            }).join("")}
          </svg>
        </div>
        <div class="sim-milestone-box">
          <div class="ms-head">
            <div>
              <span class="ms-badge ${activeItem.kind === "node" ? "is-node" : ""}">${activeItem.label}</span>
              <strong>${activeItem.title}</strong>
              <span class="ms-span">${activeItem.span}</span>
            </div>
            <button class="btn-seal-sm" data-jump-realm="${activeItem.realmId}">跃入对应画境 ➔</button>
          </div>
          <p class="ms-meta"><strong>土地所有制：</strong>${activeItem.landSystem} ｜ <strong>脉络读数：</strong>资产占比演进 ${activeItem.scores.object}% · 货币化 ${activeItem.scores.form}% · 工商结构 ${activeItem.scores.structure}%</p>
          <p class="ms-desc">${activeItem.summary}</p>
          <p class="ms-ref">出处：${activeItem.bookLink}</p>
        </div>
      `;

      container.querySelectorAll("[data-vein-key]").forEach((cb) => {
        cb.addEventListener("change", function () {
          enabled[this.getAttribute("data-vein-key")] = this.checked;
          draw();
        });
      });
      container.querySelectorAll("[data-v-idx]").forEach((el) => {
        el.addEventListener("click", function () {
          activeIdx = Number(this.getAttribute("data-v-idx"));
          draw();
        });
      });
      container.querySelectorAll("[data-jump-realm]").forEach((btn) => {
        btn.addEventListener("click", function () {
          const rid = this.getAttribute("data-jump-realm");
          if (appActions && appActions.goToRealm) {
            appActions.closeWorkshop();
            appActions.goToRealm(rid);
          }
        });
      });
    }

    draw();
  }

  /* =========================================================
   * 3. 明初里甲 110 户十年轮役转盘
   * ========================================================= */
  function renderLijia(container) {
    let year = 1; // 1..10
    let regime = "hongwu"; // hongwu | junping | tiaobian | qingcut
    const crises = { flee: false, xuliang: false, lichai: false, yingdang: false };

    function computeState() {
      let basePressure = 32;
      if (crises.flee) basePressure += 24;
      if (crises.xuliang) basePressure += 22;
      if (crises.lichai) basePressure += 28;
      if (crises.yingdang) basePressure += 20;

      if (regime === "junping") basePressure -= 24;
      if (regime === "tiaobian") basePressure -= 52;
      if (regime === "qingcut") basePressure = 8;

      const clamped = Math.max(8, Math.min(100, basePressure));
      return clamped;
    }

    function draw() {
      const pressure = computeState();
      const pressureLevel = pressure >= 75 ? "极危 · 破产逃亡频发" : pressure >= 45 ? "偏重 · 赔累不堪" : pressure >= 20 ? "可控 · 雇役减负" : "瓦解革除 · 官收官解";

      // 绘制10甲环形转盘
      const cx = 145;
      const cy = 145;
      const rOuter = 116;
      const rInner = 46;
      const jiaNames = ["一甲", "二甲", "三甲", "四甲", "五甲", "六甲", "七甲", "八甲", "九甲", "十甲"];

      const slices = jiaNames.map((name, idx) => {
        const startDeg = idx * 36 - 90;
        const endDeg = startDeg + 36;
        const a1 = (startDeg * Math.PI) / 180;
        const a2 = (endDeg * Math.PI) / 180;
        const x1 = cx + rOuter * Math.cos(a1);
        const y1 = cy + rOuter * Math.sin(a1);
        const x2 = cx + rOuter * Math.cos(a2);
        const y2 = cy + rOuter * Math.sin(a2);
        const x3 = cx + rInner * Math.cos(a2);
        const y3 = cy + rInner * Math.sin(a2);
        const x4 = cx + rInner * Math.cos(a1);
        const y4 = cy + rInner * Math.sin(a1);
        const isCurrent = (idx + 1) === year;

        let fill = "#E8EFEA";
        if (isCurrent) {
          fill = regime === "qingcut" ? "#A7C8BE" : pressure >= 70 ? "#B83B2A" : "#C69B4B";
        }
        const midA = ((startDeg + 18) * Math.PI) / 180;
        const lx = cx + 82 * Math.cos(midA);
        const ly = cy + 82 * Math.sin(midA);

        return `
          <g data-lj-year="${idx + 1}" style="cursor:pointer">
            <path d="M${x1},${y1} A${rOuter},${rOuter} 0 0,1 ${x2},${y2} L${x3},${y3} A${rInner},${rInner} 0 0,0 ${x4},${y4} Z"
                  fill="${fill}" stroke="#1B4D5C" stroke-width="1.2"/>
            <text x="${lx}" y="${ly - 3}" text-anchor="middle" font-size="11.5" font-weight="700" fill="${isCurrent ? "#FFF" : "#132C33"}">${name}</text>
            <text x="${lx}" y="${ly + 11}" text-anchor="middle" font-size="9.5" fill="${isCurrent ? "#FDF7E7" : "#55686D"}">${isCurrent ? (regime === "qingcut" ? "已革" : "见年") : "排年"}</text>
          </g>
        `;
      }).join("");

      const regimeDesc = {
        hongwu: "洪武十四年定例：每里110户（里长10 + 正管100），每年轮1甲（见年）应卯催办，其余9甲为排年，十年周而复始。另附畸零带管户（永安县例：总2031户中有带管982、绝户279）。",
        junping: "明成化至嘉靖改革（丁积均平钱 / 戴璟《广东均平录》 / 潘季驯《永平录》）：将法外里甲公费编定岁额，“甲首终年不到衙”，然均平之外仍时有“硬当”加征。",
        tiaobian: "万历五至七年(1577–1579)广东全面推行一条鞭法：罢去十年轮役，合并四差改由全县通年雇役，“以银代役”，解户赔累与见年奔命基本消除。",
        qingcut: "康熙四十一年(1702)广东巡抚彭鹏奏准彻底革除里长均当法！加之雍正四年全粤丁随粮办，百年里甲正役正式走入历史。"
      };

      container.innerHTML = `
        <div class="sim-intro">
          <strong>推演依据：</strong>《在国家与社会之间》第二至四章 —— 转动十年轮役转盘、注入中后期逃籍虚粮危机，亲历从“见年硬当”到一条鞭减负的制度破局。
        </div>
        <div class="sim-grid-2">
          <div class="sim-stage-visual">
            <svg viewBox="0 0 290 290" class="sim-svg">
              ${slices}
              <circle cx="${cx}" cy="${cy}" r="44" fill="#F6F0E2" stroke="#1B4D5C" stroke-width="2"/>
              <text x="${cx}" y="${cy - 8}" text-anchor="middle" font-size="12" font-weight="700" fill="#B83B2A">第 ${year} 年</text>
              <text x="${cx}" y="${cy + 10}" text-anchor="middle" font-size="10.5" fill="#132C33">${regime === "qingcut" ? "里甲已革" : `第${year}甲值见年`}</text>
              <text x="${cx}" y="${cy + 25}" text-anchor="middle" font-size="9" fill="#637074">1里长+10甲首</text>
            </svg>
            <div class="sim-range-row">
              <span>值年年份：第 <strong>${year}</strong> / 10 年</span>
              <input type="range" min="1" max="10" value="${year}" id="lj-year-slider"/>
            </div>
          </div>
          <div class="sim-detail-panel">
            <div class="sim-panel-subtitle">一、选择赋役历史制度时期</div>
            <div class="sim-btn-group">
              <button class="sim-pill-btn ${regime === "hongwu" ? "is-active" : ""}" data-lj-reg="hongwu">洪武黄册初制</button>
              <button class="sim-pill-btn ${regime === "junping" ? "is-active" : ""}" data-lj-reg="junping">明中叶均平定额</button>
              <button class="sim-pill-btn ${regime === "tiaobian" ? "is-active" : ""}" data-lj-reg="tiaobian">万历一条鞭法</button>
              <button class="sim-pill-btn ${regime === "qingcut" ? "is-active" : ""}" data-lj-reg="qingcut">康熙41年革里长</button>
            </div>

            <div class="sim-panel-subtitle">二、叠加现实财政冲击（《在国家与社会之间》史实）</div>
            <div class="sim-check-grid">
              <label><input type="checkbox" data-lj-cr="flee" ${crises.flee ? "checked" : ""}/> 户口逃绝（永安279绝户级逃散）</label>
              <label><input type="checkbox" data-lj-cr="xuliang" ${crises.xuliang ? "checked" : ""}/> 虚粮赔累（林希元奏粤虚粮4.97万石）</label>
              <label><input type="checkbox" data-lj-cr="lichai" ${crises.lichai ? "checked" : ""}/> 解户力差（“榜注数两，费百余两”）</label>
              <label><input type="checkbox" data-lj-cr="yingdang" ${crises.yingdang ? "checked" : ""}/> 官府重现“硬当”法外抓差</label>
            </div>

            <div class="sim-meter-box">
              <div class="meter-head">
                <span>值年里长破产风险指数</span>
                <strong style="color:${pressure >= 70 ? "#B83B2A" : pressure >= 45 ? "#B47A1F" : "#2E7D6B"}">${pressure} / 100（${pressureLevel}）</strong>
              </div>
              <div class="meter-bar"><div class="meter-fill" style="width:${pressure}%;background:${pressure >= 70 ? "#B83B2A" : pressure >= 45 ? "#C69B4B" : "#2E7D6B"}"></div></div>
            </div>
            <div class="sim-quote-box">${regimeDesc[regime]}</div>
          </div>
        </div>
      `;

      container.querySelector("#lj-year-slider").addEventListener("input", function () {
        year = Number(this.value);
        draw();
      });
      container.querySelectorAll("[data-lj-year]").forEach((g) => {
        g.addEventListener("click", function () {
          year = Number(this.getAttribute("data-lj-year"));
          draw();
        });
      });
      container.querySelectorAll("[data-lj-reg]").forEach((b) => {
        b.addEventListener("click", function () {
          regime = this.getAttribute("data-lj-reg");
          draw();
        });
      });
      container.querySelectorAll("[data-lj-cr]").forEach((cb) => {
        cb.addEventListener("change", function () {
          crises[this.getAttribute("data-lj-cr")] = this.checked;
          draw();
        });
      });
    }

    draw();
  }

  /* =========================================================
   * 4. 高要县一条鞭法 & 摊丁入地古今算账台
   * ========================================================= */
  function renderGaoyao(container) {
    // 来自刘志伟《在国家与社会之间》表4-1~4-3万历高要县精准税率：
    // 官米：0.2952两/石；民米：0.9913两/石；人丁：0.3088两/丁
    // 雍正四年全粤丁随粮办示意折算：假设高要平均将定额丁银微摊至官民米粮约+8.5%，完全免除单独人丁银
    const state = {
      guan: 2.0,
      min: 6.0,
      ding: 3,
      hasLichaiRisk: true
    };

    const presets = [
      { label: "自耕中农（民田为主·3丁）", guan: 0.5, min: 6.0, ding: 3 },
      { label: "官绅大地主（官田甚多·1丁）", guan: 24.0, min: 15.0, ding: 1 },
      { label: "无地贫雇农（无米粮·2丁）", guan: 0.0, min: 0.0, ding: 2 }
    ];

    function draw() {
      const rateGuan = 0.2952;
      const rateMin = 0.9913;
      const rateDing = 0.3088;

      const tiaoGrainSilver = state.guan * rateGuan + state.min * rateMin;
      const tiaoDingSilver = state.ding * rateDing;
      const tiaoTotal = tiaoGrainSilver + tiaoDingSilver;

      // 摊丁入地（雍正四年丁随粮办后）：单独丁银归零，丁额折算并入土地米粮（以高要县总赋构成 11965.63 四差/丁粮比例约1.095折增演示）
      const tanDingTotal = tiaoGrainSilver * 1.095;
      const extraLichaiMin = state.hasLichaiRisk && (state.guan + state.min > 2 || state.ding > 0) ? 1.8 : 0;
      const extraLichaiMax = state.hasLichaiRisk && (state.guan + state.min > 2 || state.ding > 0) ? 8.5 : 0;

      const maxBar = Math.max(20, tiaoTotal + extraLichaiMax, tanDingTotal, 1);
      const pctTiao = Math.min(100, (tiaoTotal / maxBar) * 100);
      const pctTan = Math.min(100, (tanDingTotal / maxBar) * 100);

      container.innerHTML = `
        <div class="sim-intro">
          <strong>实数依据：</strong>《在国家与社会之间》第四章 表4-1~4-3 万历高要县一条鞭全账（全县田赋折银 <code>15,303.85两</code> + 料价 <code>1,999.2两</code> + 四差 <code>11,965.63两</code> = <strong>29,268.68两</strong>）。
        </div>
        <div class="sim-btn-group">
          ${presets.map((p, idx) => `
            <button class="sim-pill-btn" data-gy-pre="${idx}">${p.label}</button>
          `).join("")}
        </div>
        <div class="sim-grid-2">
          <div class="sim-detail-panel">
            <div class="sim-slider-group">
              <div class="sl-label"><span>官米米额（顺德科则例昔重0.1–0.5石/亩，清丈后均一减负）</span><strong>${state.guan.toFixed(1)} 石</strong></div>
              <input type="range" min="0" max="30" step="0.5" value="${state.guan}" id="gy-guan"/>
              <div class="sl-hint">高要条鞭科则：<code>0.2952 两/石</code>（当年已含折轻调剂）</div>
            </div>
            <div class="sim-slider-group">
              <div class="sl-label"><span>民米米额</span><strong>${state.min.toFixed(1)} 石</strong></div>
              <input type="range" min="0" max="30" step="0.5" value="${state.min}" id="gy-min"/>
              <div class="sl-hint">高要条鞭科则：<code>0.9913 两/石</code></div>
            </div>
            <div class="sim-slider-group">
              <div class="sl-label"><span>家中成丁数量</span><strong>${state.ding} 丁</strong></div>
              <input type="range" min="0" max="8" step="1" value="${state.ding}" id="gy-ding"/>
              <div class="sl-hint">高要条鞭科则：<code>0.3088 两/丁</code>（雍正四年“摊丁入地”后丁银归零）</div>
            </div>
            <div class="sim-ideology-mini">
              <strong>数据洞察：</strong>切换到“无地贫雇农（0石田·2丁）”可见：一条鞭时仍须年缴 <strong>0.6176 两</strong>丁银；待雍正四年(1726)全粤“丁随粮办”后，无地贫民法定税负直接<strong>归零 (0.00两)</strong>！而至 <strong>2006年1月1日</strong>，无论大户自耕农，二千六百年田赋彻底永蠲为 <code>0 元</code>！
            </div>
          </div>

          <div class="sim-calc-cards">
            <div class="calc-card is-warn">
              <div class="cc-title">① 明中叶改革前 · 里甲杂派实况</div>
              <div class="cc-val">${(tiaoGrainSilver * 0.8 + extraLichaiMin).toFixed(2)} ~ ${(tiaoTotal + extraLichaiMax).toFixed(2)} <span>两</span></div>
              <p class="cc-note">除田粮正税外，最致命是未知力差风险（解户/库子“榜注数两，费百余两”）及见年赔绝户虚粮。</p>
            </div>
            <div class="calc-card is-tiao">
              <div class="cc-title">② 万历高要一条鞭法 · 应征定额</div>
              <div class="cc-val">${tiaoTotal.toFixed(4)} <span>两</span></div>
              <div class="meter-bar" style="margin:6px 0"><div class="meter-fill" style="width:${pctTiao}%;background:#1B4D5C"></div></div>
              <p class="cc-note">官米银 ${ (state.guan * rateGuan).toFixed(3) } + 民米银 ${ (state.min * rateMin).toFixed(3) } + 人丁银 ${ (state.ding * rateDing).toFixed(3) }。官自雇役，告别乱差。</p>
            </div>
            <div class="calc-card is-tan">
              <div class="cc-title">③ 雍正四年(1726) · 全粤丁随粮办</div>
              <div class="cc-val">${tanDingTotal.toFixed(4)} <span>两</span></div>
              <div class="meter-bar" style="margin:6px 0"><div class="meter-fill" style="width:${pctTan}%;background:#2E7D6B"></div></div>
              <p class="cc-note">单独丁银 = <strong>0.0000 两</strong>（全数按定额并入田米）。彻底实现“求田问赋”与资产税圆满。</p>
            </div>
            <div class="calc-card is-now">
              <div class="cc-title">④ 2006年至今 · 现代社会主义新农村</div>
              <div class="cc-val">0.00 <span>元农业税</span></div>
              <p class="cc-note">农业税条例正式废止，农耕反享国家财政直接补贴，“皇粮国税”成为博物馆纪念。</p>
            </div>
          </div>
        </div>
      `;

      container.querySelector("#gy-guan").addEventListener("input", function () {
        state.guan = Number(this.value);
        draw();
      });
      container.querySelector("#gy-min").addEventListener("input", function () {
        state.min = Number(this.value);
        draw();
      });
      container.querySelector("#gy-ding").addEventListener("input", function () {
        state.ding = Number(this.value);
        draw();
      });
      container.querySelectorAll("[data-gy-pre]").forEach((b) => {
        b.addEventListener("click", function () {
          const p = presets[Number(this.getAttribute("data-gy-pre"))];
          state.guan = p.guan;
          state.min = p.min;
          state.ding = p.ding;
          draw();
        });
      });
    }

    draw();
  }

  /* =========================================================
   * 5. 户籍蜕变图谱：从明初里甲“户”到清代图甲“总户—子户”
   * ========================================================= */
  function renderTujia(container) {
    const modes = [
      {
        id: "shunde-li",
        tab: "一 · 顺德李氏十代蜕变",
        title: "“户”由自然家庭名蜕变为虚拟“银行户头”（洪武十四年→顺治九年）",
        source: "《在国家与社会之间》第五章 表及宗谱档案",
        leftNode: { label: "州县赋役册", sub: "110户里甲 → 清代图甲" },
        midNode: { label: "老户头名“李天植”", sub: "已非真家长，成永久不动账名" },
        children: [
          { name: "长房某公房", role: "借老户名交税 + 考童生" },
          { name: "二房某支祠", role: "凭户头护卫沙田产权" },
          { name: "三房购田子户", role: "过户“推收”挂入同户号" }
        ],
        explain: "早期黄册填写真实家长人名；明清之际“人地关系倒置”——成百上千子孙反向挂名共占一个祖先虚拟总户名（如“李天植”“李同芳”），犹如多人共持同一公共银行户头！"
      },
      {
        id: "ganjiaopu",
        tab: "二 · 同宗总户（甘蕉蒲氏78子户）",
        title: "同宗总户统辖分支子户 + 祠堂“本立堂”统一汇纳",
        source: "《在国家与社会之间》第五章 南海甘蕉蒲氏个案",
        leftNode: { label: "南海县署粮柜", sub: "法定自封投柜发串票" },
        midNode: { label: "蒲氏一甲总户", sub: "宗祠“本立堂”汇总代纳" },
        children: [
          { name: "分支子户 #01–26", role: "按股交银入“本立堂”" },
          { name: "分支子户 #27–52", role: "免直接跑衙受胥吏刁难" },
          { name: "分支子户 #53–78", role: "共计78子户共维大宗" }
        ],
        explain: "清代官方律法本规定农户各自封银投柜；然而南海甘蕉蒲氏一甲竟然下统78家同宗子户，由祠堂“本立堂”先集中收取族人税银，再整笔投柜完粮——宗族祠堂成了国家与小农间高效的中介。"
      },
      {
        id: "luoxin",
        tab: "三 · 大族总户带异姓（云津堡罗信户）",
        title: "强宗总户包揽多乡异姓子户（或被迫代赔逃绝户）",
        source: "《在国家与社会之间》第五章 南海云津堡罗信户 / 三十四图关升户",
        leftNode: { label: "州县图甲编册", sub: "只认总户名下额定总银" },
        midNode: { label: "云津堡“罗信”总户", sub: "大族权威包揽跨村税额" },
        children: [
          { name: "本族田产户", role: "占大宗沙田红契正名" },
          { name: "邻村异姓小户甲", role: "寄名大族避索诈与兵差" },
          { name: "逃绝旧户残粮", role: "如关升户遭连带代赔虚粮" }
        ],
        explain: "并非只有同宗才共户头！云津堡大族罗信总户旗下吸附了多个周边异姓子户，依附大族庇护；而另面三十四图关升户则显露制度严酷面——当名下无血缘异姓逃绝，官府仍逼大户赔完税额。"
      },
      {
        id: "zhongdengliu",
        tab: "四 · 多姓联名总户（钟邓刘 / 卢麦关）",
        title: "弱小异姓抱团拼组“多姓联名股份总户”",
        source: "《在国家与社会之间》第五章 南海二十二图“钟邓刘” / 新会“卢麦关”",
        leftNode: { label: "图甲应纳税额", sub: "总户不可随意拆散零星" },
        midNode: { label: "联名总户“钟邓刘”", sub: "三姓凑成虚拟联合户头" },
        children: [
          { name: "钟姓股房", role: "按各自所占田米份摊银" },
          { name: "邓姓股房", role: "轮值或凑银赴县投柜" },
          { name: "刘姓股房", role: "共享正籍名额抗衡单一强族" }
        ],
        explain: "极富草根创造力的制度生态：既非强族亦无亲缘的多个小姓（钟、邓、刘；卢、麦、关），干脆把各自姓氏拼在一起在官册登记一个联合户名，既保住了编户正籍又不被单一姓氏吞并！"
      }
    ];

    let activeId = modes[0].id;

    function draw() {
      const m = modes.find((x) => x.id === activeId);
      container.innerHTML = `
        <div class="sim-intro">
          <strong>推演依据：</strong>《在国家与社会之间》第五章《清代的图甲制》——切换四种户头结构，看“户”怎样从束缚人口的牢笼变成宗族运作的税籍银行账号。
        </div>
        <div class="sim-tabs">
          ${modes.map((item) => `
            <button class="sim-tab-btn ${item.id === activeId ? "is-active" : ""}" data-tj-id="${item.id}">${item.tab}</button>
          `).join("")}
        </div>
        <div class="sim-svg-wrap">
          <svg viewBox="0 0 680 230" class="sim-svg">
            <rect width="680" height="230" rx="10" fill="#FAF5EA" stroke="rgba(140,88,40,0.2)"/>
            <!-- 连线 -->
            <path d="M175,115 L260,115" stroke="#1B4D5C" stroke-width="2.5" stroke-dasharray="6 3"/>
            <path d="M430,115 C465,115 470,48 500,48" fill="none" stroke="#C69B4B" stroke-width="2.2"/>
            <path d="M430,115 L500,115" fill="none" stroke="#C69B4B" stroke-width="2.2"/>
            <path d="M430,115 C465,115 470,182 500,182" fill="none" stroke="#C69B4B" stroke-width="2.2"/>

            <!-- 节点1: 官府 -->
            <rect x="22" y="75" width="152" height="80" rx="8" fill="#1B4D5C" stroke="#C69B4B" stroke-width="1.5"/>
            <text x="98" y="108" text-anchor="middle" fill="#FFF" font-size="13.5" font-weight="700">${m.leftNode.label}</text>
            <text x="98" y="130" text-anchor="middle" fill="#D4ECE4" font-size="10.5">${m.leftNode.sub}</text>

            <!-- 节点2: 中介总户 -->
            <rect x="262" y="65" width="168" height="100" rx="10" fill="#B83B2A" stroke="#EDE2CA" stroke-width="2"/>
            <text x="346" y="105" text-anchor="middle" fill="#FFF" font-size="13.5" font-weight="700">${m.midNode.label}</text>
            <text x="346" y="128" text-anchor="middle" fill="#FBE5DC" font-size="10.5">${m.midNode.sub}</text>
            <text x="346" y="148" text-anchor="middle" fill="#FCE9A7" font-size="9.5">【国家与社会核心枢纽】</text>

            <!-- 节点3: 子户群 -->
            ${m.children.map((c, idx) => {
              const y = 20 + idx * 67;
              return `
                <rect x="500" y="${y}" width="158" height="54" rx="7" fill="#EDE2CA" stroke="#2E7D6B" stroke-width="1.4"/>
                <text x="579" y="${y + 22}" text-anchor="middle" fill="#132C33" font-size="12" font-weight="700">${c.name}</text>
                <text x="579" y="${y + 40}" text-anchor="middle" fill="#465C56" font-size="10">${c.role}</text>
              `;
            }).join("")}
          </svg>
        </div>
        <div class="sim-milestone-box">
          <div class="ms-head"><strong>${m.title}</strong><span class="ms-span">${m.source}</span></div>
          <p class="ms-desc">${m.explain}</p>
        </div>
      `;

      container.querySelectorAll("[data-tj-id]").forEach((b) => {
        b.addEventListener("click", function () {
          activeId = this.getAttribute("data-tj-id");
          draw();
        });
      });
    }

    draw();
  }

  /* =========================================================
   * 6. 《中国税史三字经》竹简吟诵阁 & 税史三考思辨台
   * ========================================================= */
  function renderSanzijing(container, appActions, initialSubTab) {
    let subTab = initialSubTab === "sankao" ? "sankao" : "szj";
    let activeChapterId = "all";
    let searchTerm = "";

    function draw() {
      const szj = window.TAX_META.sanzijing;
      const cases = window.TAX_META.sankaoCases;

      const filteredChapters = szj.filter((ch) => {
        if (activeChapterId !== "all" && ch.id !== activeChapterId) return false;
        if (!searchTerm.trim()) return true;
        const q = searchTerm.trim();
        return (
          ch.chapter.includes(q) ||
          ch.note.includes(q) ||
          ch.verses.some((v) => v.text.includes(q))
        );
      });

      const answeredCount = Object.keys(sankaoAnswers).length;

      container.innerHTML = `
        <div class="szj-mode-switch">
          <button class="sim-tab-btn ${subTab === "szj" ? "is-active" : ""}" data-szj-tab="szj">📜 《中国税史三字经》全卷（154句竹简阁）</button>
          <button class="sim-tab-btn ${subTab === "sankao" ? "is-active" : ""}" data-szj-tab="sankao">⚖️ 税史三考思辨台（已研判 ${answeredCount}/${cases.length} 题）</button>
        </div>

        ${subTab === "szj" ? `
          <div class="szj-toolbar">
            <select id="szj-chap-select" class="szj-select">
              <option value="all" ${activeChapterId === "all" ? "selected" : ""}>全部十二篇章（共 154 句）</option>
              ${szj.map((c) => `<option value="${c.id}" ${activeChapterId === c.id ? "selected" : ""}>${c.chapter} (${c.era})</option>`).join("")}
            </select>
            <input type="text" id="szj-search" class="szj-input" placeholder="检索三字经关键词（如：一条鞭、两税法、摊丁、农业税）…" value="${searchTerm.replace(/"/g, "&quot;")}"/>
          </div>
          <div class="szj-slips-list">
            ${filteredChapters.length === 0 ? `<div class="empty-tip">未搜到含“${searchTerm}”的诗句。</div>` : filteredChapters.map((c) => `
              <article class="bamboo-chapter">
                <header class="bc-header">
                  <div>
                    <span class="bc-era">${c.era}</span>
                    <h4>${c.chapter}</h4>
                  </div>
                  <div class="bc-actions">
                    <button class="btn-ghost-xs" data-speak-chap="${c.id}">朗读本章</button>
                    <button class="btn-seal-xs" data-jump-realm="${c.realmId}">前往对应画境 ➔</button>
                  </div>
                </header>
                <div class="bamboo-grid">
                  ${c.verses.map((v) => `
                    <div class="bamboo-slip ${searchTerm.trim() && v.text.includes(searchTerm.trim()) ? "is-hit" : ""}">
                      ${v.text}
                    </div>
                  `).join("")}
                </div>
                <p class="bc-note"><strong>编者注译：</strong>${c.note}</p>
              </article>
            `).join("")}
          </div>
        ` : `
          <div class="sankao-list">
            ${cases.map((cs, idx) => {
              const picked = sankaoAnswers[cs.id];
              return `
                <article class="sankao-card">
                  <header class="sk-head">
                    <span class="sk-cat">${cs.category}</span>
                    <h4>第 ${idx + 1} 题 · ${cs.title}</h4>
                  </header>
                  <p class="sk-scenario">${cs.scenario}</p>
                  <div class="sk-options">
                    ${cs.options.map((opt, oi) => `
                      <button class="sk-opt-btn ${picked === oi ? "is-picked" : ""}" data-sk-case="${cs.id}" data-sk-opt="${oi}">
                        <span class="opt-letter">${String.fromCharCode(65 + oi)}</span>
                        <span>${opt.label}</span>
                      </button>
                    `).join("")}
                  </div>
                  ${picked !== undefined ? `
                    <div class="sk-feedback">
                      <div class="sk-verdict">${cs.options[picked].verdict}</div>
                      <p>${cs.options[picked].feedback}</p>
                      <div class="sim-ideology-mini"><strong>课程思政升华：</strong>${cs.ideology}</div>
                    </div>
                  ` : ""}
                </article>
              `;
            }).join("")}
          </div>
        `}
      `;

      container.querySelectorAll("[data-szj-tab]").forEach((b) => {
        b.addEventListener("click", function () {
          stopSpeech();
          subTab = this.getAttribute("data-szj-tab");
          draw();
        });
      });

      const sel = container.querySelector("#szj-chap-select");
      if (sel) {
        sel.addEventListener("change", function () {
          stopSpeech();
          activeChapterId = this.value;
          draw();
        });
      }

      const inp = container.querySelector("#szj-search");
      if (inp) {
        inp.addEventListener("input", function () {
          searchTerm = this.value;
          const pos = this.selectionStart;
          draw();
          const newInp = container.querySelector("#szj-search");
          if (newInp) {
            newInp.focus();
            newInp.setSelectionRange(pos, pos);
          }
        });
      }

      container.querySelectorAll("[data-speak-chap]").forEach((b) => {
        b.addEventListener("click", function () {
          const cid = this.getAttribute("data-speak-chap");
          const ch = szj.find((x) => x.id === cid);
          if (ch) {
            const idx = szj.findIndex((x) => x.id === cid);
            const offPath = idx >= 0 ? `../audio-cache/sanzijing-${String(idx + 1).padStart(2, "0")}.mp3` : "";
            const full = ch.chapter + "。" + ch.verses.map((v) => v.text).join(" ");
            speakText(full, this, offPath);
          }
        });
      });

      container.querySelectorAll("[data-jump-realm]").forEach((btn) => {
        btn.addEventListener("click", function () {
          stopSpeech();
          const rid = this.getAttribute("data-jump-realm");
          if (appActions && appActions.goToRealm) {
            appActions.closeWorkshop();
            appActions.goToRealm(rid);
          }
        });
      });

      container.querySelectorAll("[data-sk-case]").forEach((btn) => {
        btn.addEventListener("click", function () {
          const cid = this.getAttribute("data-sk-case");
          const oi = Number(this.getAttribute("data-sk-opt"));
          sankaoAnswers[cid] = oi;
          draw();
        });
      });
    }

    draw();
  }

  window.TAX_META.simulations = {
    list: WORKSHOPS,
    stopSpeech: stopSpeech,
    render: function (workshopId, container, appActions, options) {
      stopSpeech();
      switch (workshopId) {
        case "butterfly":
          renderButterfly(container);
          break;
        case "veins":
          renderVeins(container, appActions);
          break;
        case "lijia":
          renderLijia(container);
          break;
        case "gaoyao":
          renderGaoyao(container);
          break;
        case "tujia":
          renderTujia(container);
          break;
        case "sanzijing":
          renderSanzijing(container, appActions, options && options.subTab);
          break;
        default:
          renderButterfly(container);
      }
    }
  };
})();
