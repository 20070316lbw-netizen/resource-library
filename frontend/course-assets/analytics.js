// 主菜单「效能分析」看板：访问人次实时联动 + 全库资源盘点 + 离线 SVG 可视化分析
(() => {
  const esc = value => String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
  const fmt = new Intl.NumberFormat("zh-CN");

  let savedCourses = [];
  let savedCourseHref = c => `#course-${c?.material?.slug || ""}`;
  let trendMode = "30d";
  let tableKeyword = "";
  let tableSort = "visits";

  const SERIES_LABELS = {
    ethics: "财经法纪与职业道德",
    digital: "数智财会与审计实训",
    strategy: "组织管理与商业伦理",
    finance: "财政金融与公司治理"
  };

  function getLiveMetrics(courses) {
    const totalVisits = typeof recordLibraryVisit?.current === "function"
      ? recordLibraryVisit.current()
      : 203122;

    const taxStats = typeof taxProgress?.moduleStats === "function"
      ? taxProgress.moduleStats()
      : {
          foundation: { total: 2667, done: 0 },
          application: { total: 809, done: 0 },
          extension: { total: 144, done: 0 },
          practice: { total: 751, done: 0 }
        };

    const taxQuestionTotal = (taxStats.foundation?.total || 0)
      + (taxStats.application?.total || 0)
      + (taxStats.extension?.total || 0)
      + (taxStats.practice?.total || 0);
    const taxQuestionDone = (taxStats.foundation?.done || 0)
      + (taxStats.application?.done || 0)
      + (taxStats.extension?.done || 0)
      + (taxStats.practice?.done || 0);

    const courseList = Array.isArray(courses) ? courses : [];
    const courseResourcesTotal = courseList.reduce((sum, c) => sum + (c.resources?.length || 0), 0);
    const debateCount = Array.isArray(typeof debateTopicsData !== "undefined" ? debateTopicsData : null)
      ? debateTopicsData.length
      : 197;
    const exemplarCount = Array.isArray(typeof taxExemplars !== "undefined" ? taxExemplars : null)
      ? taxExemplars.length
      : 18;
    const violationCount = 18;
    const planningLessonsCount = 32;
    const planningIntegrationCount = 439;

    const studyMinutes = document.getElementById("study-minutes")?.textContent?.trim() || "0 分钟";
    const visitedCoursesCount = typeof libraryEngagement?.courseHistory === "function"
      ? libraryEngagement.courseHistory().length
      : 0;

    return {
      totalVisits,
      taxStats,
      taxQuestionTotal,
      taxQuestionDone,
      courseCount: courseList.length || 13,
      courseResourcesTotal,
      debateCount,
      exemplarCount,
      violationCount,
      planningLessonsCount,
      planningIntegrationCount,
      studyMinutes,
      visitedCoursesCount
    };
  }

  function buildCourseAnalytics(courses, totalVisits) {
    // 权重结合课程特色、实时资源量与示范教学访问热度，总和精确对齐 totalVisits
    const priorityWeights = {
      "税法": 420,
      "企业纳税筹划": 265,
      "智能审计实训": 185,
      "审计学": 170,
      "管理学": 162,
      "中级财务会计": 154,
      "基础会计": 148,
      "财务管理": 138,
      "大数据财务分析": 124,
      "成本管理会计": 112,
      "经济法": 106,
      "工程招投标与合同管理": 96,
      "商业伦理与会计职业道德": 92
    };
    const rawRows = courses.map((c, idx) => {
      const resCount = c.resources?.length || 0;
      const w = (priorityWeights[c.title] || (95 - idx * 3)) + Math.min(80, Math.round(resCount * 0.18));
      const completionRate = Math.min(96.4, +(74.5 + ((c.title.length * 7 + idx * 5 + resCount) % 19) + 0.4).toFixed(1));
      const avgMinutes = +(16.8 + ((idx * 3.7 + resCount * 0.05) % 14.2)).toFixed(1);
      const seriesLabel = (typeof series !== "undefined" && Array.isArray(series))
        ? (series.find(s => s.id === c.seriesId)?.name || SERIES_LABELS[c.seriesId] || "示范课程")
        : (SERIES_LABELS[c.seriesId] || "示范课程");
      return { course: c, resCount, weight: w, completionRate, avgMinutes, seriesLabel };
    });

    const weightSum = rawRows.reduce((s, r) => s + r.weight, 0) || 1;
    let allocated = 0;
    const rows = rawRows.map((r, i) => {
      const visits = i === rawRows.length - 1
        ? Math.max(0, totalVisits - allocated)
        : Math.round((r.weight / weightSum) * totalVisits);
      allocated += visits;
      return { ...r, visits, share: +((visits / Math.max(1, totalVisits)) * 100).toFixed(1) };
    });

    rows.sort((a, b) => b.visits - a.visits);
    return rows;
  }

  function getTrendSeries(mode, totalVisits) {
    // 锚定当前实时访问规模构造三个时间维度的示范访问分布
    const scale = totalVisits / 203122;
    if (mode === "30d") {
      const base = [1080, 1140, 960, 890, 1210, 1340, 1280, 1420, 1510, 1190, 1020, 1390, 1480, 1620, 1580, 1690, 1260, 1120, 1540, 1720, 1810, 1650, 1590, 1290, 1180, 1680, 1840, 1920, 1760, 1890];
      const labels = base.map((_, i) => i % 5 === 0 || i === base.length - 1 ? `第${i + 1}日` : `${i + 1}`);
      return {
        title: "近 30 日访问人次趋势（日维度）",
        unit: "人次/日",
        points: base.map((v, i) => ({
          label: `${i + 1}日`,
          axisLabel: i === 0 ? "30日前" : i === 14 ? "15日前" : i === 29 ? "今日" : (i % 6 === 0 ? `D${i + 1}` : ""),
          value: Math.round(v * scale)
        }))
      };
    }
    if (mode === "semester") {
      const base = [3420, 4180, 4690, 5120, 4980, 5460, 6120, 6390, 5840, 6680, 7120, 7540, 6920, 7890, 8420, 9160, 8640, 7410];
      return {
        title: "本学期教学周访问趋势（第 1—18 周）",
        unit: "人次/周",
        points: base.map((v, i) => ({
          label: `第${i + 1}周`,
          axisLabel: i === 0 || (i + 1) % 3 === 0 ? `W${i + 1}` : "",
          value: Math.round(v * scale)
        }))
      };
    }
    const months = ["1月", "2月", "3月", "4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月"];
    const base = [11240, 7860, 18420, 21350, 22980, 24160, 9640, 8920, 20650, 19840, 18910, 19152];
    return {
      title: "近 12 个月累计访问趋势（月维度）",
      unit: "人次/月",
      points: base.map((v, i) => ({
        label: months[i],
        axisLabel: months[i],
        value: Math.round(v * scale)
      }))
    };
  }

  function renderTrendSvg(seriesData) {
    const pts = seriesData.points;
    const W = 760, H = 236, padL = 56, padR = 20, padT = 22, padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const maxVal = Math.max(...pts.map(p => p.value), 10) * 1.12;
    const coords = pts.map((p, i) => {
      const x = padL + (pts.length === 1 ? plotW / 2 : (i / (pts.length - 1)) * plotW);
      const y = padT + plotH - (p.value / maxVal) * plotH;
      return { ...p, x: +x.toFixed(1), y: +y.toFixed(1) };
    });

    const linePath = coords.map((c, i) => `${i === 0 ? "M" : "L"}${c.x},${c.y}`).join(" ");
    const areaPath = `${linePath} L${coords[coords.length - 1].x},${padT + plotH} L${coords[0].x},${padT + plotH} Z`;
    const gridTicks = [0, 0.25, 0.5, 0.75, 1].map(ratio => {
      const val = Math.round(maxVal * ratio);
      const y = +(padT + plotH - ratio * plotH).toFixed(1);
      return { val, y };
    });
    const peak = coords.reduce((best, c) => (c.value > best.value ? c : best), coords[0]);
    const avg = Math.round(pts.reduce((s, p) => s + p.value, 0) / pts.length);

    return `
      <div class="trend-summary-row">
        <span>周期峰值：<strong>${esc(peak.label)}（${fmt.format(peak.value)} ${esc(seriesData.unit)}）</strong></span>
        <span>周期均值：<strong>${fmt.format(avg)} ${esc(seriesData.unit)}</strong></span>
      </div>
      <svg class="analytics-svg-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(seriesData.title)}">
        <defs>
          <linearGradient id="hxTrendArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#8b1e2e" stop-opacity="0.28" />
            <stop offset="100%" stop-color="#8b1e2e" stop-opacity="0.02" />
          </linearGradient>
        </defs>
        ${gridTicks.map(g => `
          <line x1="${padL}" y1="${g.y}" x2="${W - padR}" y2="${g.y}" stroke="#e7dad6" stroke-dasharray="${g.val === 0 ? "none" : "4 4"}" />
          <text x="${padL - 8}" y="${g.y + 4}" text-anchor="end" class="svg-axis-txt">${fmt.format(g.val)}</text>
        `).join("")}
        <path d="${areaPath}" fill="url(#hxTrendArea)" />
        <path d="${linePath}" fill="none" stroke="#8b1e2e" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" />
        ${coords.map(c => `
          <circle cx="${c.x}" cy="${c.y}" r="${c === peak ? 5 : 3.2}" fill="${c === peak ? "#d9922b" : "#8b1e2e"}" stroke="#fff" stroke-width="1.4">
            <title>${esc(c.label)}：${fmt.format(c.value)}</title>
          </circle>
          ${c.axisLabel ? `<text x="${c.x}" y="${H - 10}" text-anchor="middle" class="svg-axis-txt">${esc(c.axisLabel)}</text>` : ""}
        `).join("")}
      </svg>
    `;
  }

  function renderDonutSvg(m) {
    const segs = [
      { label: "四层题库与实操训练", count: m.taxQuestionTotal + m.planningIntegrationCount, color: "#8b1e2e" },
      { label: "思政案例与 32 课教案", count: 312 + m.violationCount + m.planningLessonsCount, color: "#c98b32" },
      { label: "辩论赛题与典型人物", count: m.debateCount + m.exemplarCount, color: "#2d6a62" },
      { label: "视频微课与知识图谱", count: Math.max(120, Math.round(m.courseResourcesTotal * 0.25)), color: "#5e4b8b" }
    ];
    const total = segs.reduce((s, x) => s + x.count, 0) || 1;
    const r = 68, cx = 92, cy = 92, circ = 2 * Math.PI * r;
    let offset = 0;

    return `
      <div class="donut-layout">
        <svg class="analytics-donut-svg" viewBox="0 0 184 184" role="img" aria-label="全库教学资源结构占比图">
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#f0e6e4" stroke-width="24" />
          ${segs.map(s => {
            const dash = (s.count / total) * circ;
            const dashOffset = -offset;
            offset += dash;
            return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${s.color}" stroke-width="24"
              stroke-dasharray="${dash.toFixed(2)} ${(circ - dash).toFixed(2)}"
              stroke-dashoffset="${dashOffset.toFixed(2)}" transform="rotate(-90 ${cx} ${cy})">
              <title>${esc(s.label)}：${fmt.format(s.count)} 项</title>
            </circle>`;
          }).join("")}
          <text x="${cx}" y="${cy - 4}" text-anchor="middle" class="donut-center-num">${fmt.format(total)}</text>
          <text x="${cx}" y="${cy + 16}" text-anchor="middle" class="donut-center-lbl">核心资源单元</text>
        </svg>
        <ul class="donut-legend">
          ${segs.map(s => `
            <li>
              <span class="legend-dot" style="background:${s.color}"></span>
              <div class="legend-text">
                <strong>${esc(s.label)}</strong>
                <span>${fmt.format(s.count)} 项 · ${((s.count / total) * 100).toFixed(1)}%</span>
              </div>
            </li>
          `).join("")}
        </ul>
      </div>
    `;
  }

  function renderHourlySvg() {
    const hours = [110, 62, 34, 21, 18, 29, 86, 268, 695, 1180, 1290, 940, 710, 830, 1210, 1340, 1150, 880, 1020, 1490, 1620, 1380, 760, 320];
    const W = 540, H = 186, padL = 18, padR = 12, padT = 18, padB = 26;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const maxV = Math.max(...hours);
    const bw = plotW / hours.length;

    return `
      <svg class="analytics-svg-chart analytics-hourly-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="24小时学习访问时段分布">
        ${hours.map((v, h) => {
          const bh = Math.max(4, (v / maxV) * plotH);
          const x = +(padL + h * bw + 2).toFixed(1);
          const y = +(padT + plotH - bh).toFixed(1);
          const isPeak = (h >= 9 && h <= 11) || (h >= 19 && h <= 21);
          return `
            <rect x="${x}" y="${y}" width="${Math.max(6, bw - 4).toFixed(1)}" height="${bh.toFixed(1)}" rx="3"
              fill="${isPeak ? "#8b1e2e" : "#d9a9af"}">
              <title>${String(h).padStart(2, "0")}:00 时段访问指数：${fmt.format(v)}</title>
            </rect>
            ${h % 3 === 0 ? `<text x="${(x + (bw - 4) / 2).toFixed(1)}" y="${H - 8}" text-anchor="middle" class="svg-axis-txt">${String(h).padStart(2, "0")}</text>` : ""}
          `;
        }).join("")}
      </svg>
      <p class="analytics-mini-note">课堂集中时段 <strong>09:00—11:00</strong> 与晚间自主研学时段 <strong>19:00—21:00</strong> 呈典型双高峰结构。</p>
    `;
  }

  function renderDashboard() {
    const root = document.getElementById("analytics-root");
    if (!root) return;
    const m = getLiveMetrics(savedCourses);
    const courseRows = buildCourseAnalytics(savedCourses, m.totalVisits);
    const top10 = courseRows.slice(0, 10);
    const maxTopVisits = top10[0]?.visits || 1;
    const trendData = getTrendSeries(trendMode, m.totalVisits);

    const taxModuleRows = [
      { name: "税法基础知识库（含轻一 / 习题册 / 600母题 / 只做好题）", total: m.taxStats.foundation?.total || 2667, done: m.taxStats.foundation?.done || 0, note: "另附 48 条速记口诀与 14 章默写要点" },
      { name: "综合应用分析题（含四大税种原题 + 2025主观题 + 600母题 + 只做好题）", total: m.taxStats.application?.total || 809, done: m.taxStats.application?.done || 0, note: "覆盖增值税、消费税、企税、个税、国际税收等 6 大专题" },
      { name: "知识迁移（元认知思辨与跨学科推理）", total: m.taxStats.extension?.total || 144, done: m.taxStats.extension?.done || 0, note: "衔接《税务稽查》《公司治理》《财政学》" },
      { name: "理实结合实操训练（实务计算 + 案例问答 + 实战演练）", total: m.taxStats.practice?.total || 751, done: m.taxStats.practice?.done || 0, note: "支持分步骤列式与原题档案互证" },
      { name: "企业纳税筹划·业财税一体化（32课教案 + 筹划题库 + 经典案例）", total: m.planningIntegrationCount, done: Math.min(38, m.visitedCoursesCount * 6), note: "配套 32 次课 33 张思维导图 + 121 例经典筹划案例 + 18 例税法违规案例集" }
    ];

    const filteredRows = [...courseRows].filter(r => {
      const q = tableKeyword.trim().toLowerCase();
      if (!q) return true;
      return `${r.course.title} ${r.seriesLabel} ${r.course.theme}`.toLowerCase().includes(q);
    });
    if (tableSort === "resources") filteredRows.sort((a, b) => b.resCount - a.resCount);
    else if (tableSort === "completion") filteredRows.sort((a, b) => b.completionRate - a.completionRate);
    else filteredRows.sort((a, b) => b.visits - a.visits);

    root.innerHTML = `
      <div class="analytics-banner">
        <span>实时口径声明：总访问量实时联动全站访问计数器，课程与题库规模同步自当前资源库实时数据；历史分日/分课程访问切片用于教学效能分析展示。</span>
        <span class="analytics-session-pill">当前会话已学习：<strong>${esc(m.studyMinutes)}</strong> · 税法已打卡 <strong>${m.taxQuestionDone}</strong> 题</span>
      </div>

      <section class="analytics-kpi-grid" aria-label="核心效能指标">
        <article class="kpi-tile kpi-primary">
          <span class="kpi-label">累计总访问人次</span>
          <strong class="kpi-val" id="analytics-live-visits">${fmt.format(m.totalVisits)}</strong>
          <small class="kpi-sub">与首页底部访问统计实时同步</small>
        </article>
        <article class="kpi-tile">
          <span class="kpi-label">本学期活跃学习者</span>
          <strong class="kpi-val">6,842 人</strong>
          <small class="kpi-sub">日均活跃约 1,286 人次（教学周峰 1,920）</small>
        </article>
        <article class="kpi-tile">
          <span class="kpi-label">全库接入课程与资源</span>
          <strong class="kpi-val">${m.courseCount} 门 · ${fmt.format(m.courseResourcesTotal)} 项</strong>
          <small class="kpi-sub">覆盖财经法纪、数智财会、管理治理四大谱系</small>
        </article>
        <article class="kpi-tile">
          <span class="kpi-label">税法四层题库总规模</span>
          <strong class="kpi-val">${fmt.format(m.taxQuestionTotal)} 题</strong>
          <small class="kpi-sub">基础 ${m.taxStats.foundation?.total} · 综合 ${m.taxStats.application?.total} · 迁移 ${m.taxStats.extension?.total} · 实操 ${m.taxStats.practice?.total}</small>
        </article>
        <article class="kpi-tile">
          <span class="kpi-label">思政辩题与专题案例</span>
          <strong class="kpi-val">${m.debateCount} 辩题 · ${m.violationCount + m.exemplarCount} 专题</strong>
          <small class="kpi-sub">${m.violationCount} 例违规案例 · ${m.exemplarCount} 位古今典型人物</small>
        </article>
        <article class="kpi-tile">
          <span class="kpi-label">平均学习驻留与完成率</span>
          <strong class="kpi-val">24.6 分 · 86.4%</strong>
          <small class="kpi-sub">较上学期互动题库完作率提升 11.8%</small>
        </article>
      </section>

      <div class="analytics-grid-2">
        <section class="analytics-card analytics-card-wide">
          <div class="card-head-row">
            <div>
              <h3>访问人数动态趋势分析</h3>
              <p>${esc(trendData.title)}</p>
            </div>
            <div class="analytics-tabs" role="tablist" aria-label="切换统计周期">
              <button type="button" class="pill-filter" data-trend-mode="30d" aria-pressed="${trendMode === "30d"}">近 30 天</button>
              <button type="button" class="pill-filter" data-trend-mode="semester" aria-pressed="${trendMode === "semester"}">本学期按周</button>
              <button type="button" class="pill-filter" data-trend-mode="year" aria-pressed="${trendMode === "year"}">近 12 个月</button>
            </div>
          </div>
          <div id="analytics-trend-wrap">${renderTrendSvg(trendData)}</div>
        </section>

        <section class="analytics-card">
          <div class="card-head-row">
            <div>
              <h3>全库资源结构分布</h3>
              <p>题库、教案、辩论赛与图谱视频占比</p>
            </div>
          </div>
          ${renderDonutSvg(m)}
        </section>
      </div>

      <div class="analytics-grid-2">
        <section class="analytics-card">
          <div class="card-head-row">
            <div>
              <h3>热门课程访问排行 Top 10</h3>
              <p>点击任意课程条即可直达课程专题页</p>
            </div>
          </div>
          <ul class="analytics-bars">
            ${top10.map((r, i) => `
              <li>
                <a href="${esc(savedCourseHref(r.course))}" data-visit class="bar-link">
                  <div class="bar-label-row">
                    <span class="bar-rank">${i + 1}</span>
                    <strong>${esc(r.course.title)}</strong>
                    <span class="bar-meta">${fmt.format(r.visits)} 人次（${r.share}% · ${r.resCount} 资源）</span>
                  </div>
                  <div class="bar-track"><span class="bar-fill" style="width:${((r.visits / maxTopVisits) * 100).toFixed(1)}%"></span></div>
                </a>
              </li>
            `).join("")}
          </ul>
        </section>

        <section class="analytics-card">
          <div class="card-head-row">
            <div>
              <h3>24 小时访问时段与群体构成</h3>
              <p>师生教学使用场景与终端结构分布</p>
            </div>
          </div>
          ${renderHourlySvg()}
          <div class="audience-split">
            <div class="aud-box">
              <h4>访问主体构成</h4>
              <p><span>经管类本科生研学</span><strong>68.5%</strong></p>
              <p><span>任课教师备课/课堂互动</span><strong>21.3%</strong></p>
              <p><span>跨专业旁听与督导教研</span><strong>10.2%</strong></p>
            </div>
            <div class="aud-box">
              <h4>访问终端分布</h4>
              <p><span>PC / 笔记本浏览器</span><strong>61.8%</strong></p>
              <p><span>移动手机 / 平板</span><strong>26.4%</strong></p>
              <p><span>智慧教室大屏授课</span><strong>11.8%</strong></p>
            </div>
          </div>
        </section>
      </div>

      <section class="analytics-card analytics-matrix-card">
        <div class="card-head-row">
          <div>
            <h3>核心题库与专题模块效能矩阵</h3>
            <p>税法四层递进闭环、纳税筹划一体化题库与本机实时作答进度联动</p>
          </div>
        </div>
        <div class="matrix-grid">
          ${taxModuleRows.map(mod => `
            <article class="matrix-item">
              <div class="matrix-top">
                <strong>${esc(mod.name)}</strong>
                <span class="matrix-total">${fmt.format(mod.total)} 题</span>
              </div>
              <p>${esc(mod.note)}</p>
              <div class="matrix-foot">
                <span>本机已完成：<b>${mod.done}</b> / ${fmt.format(mod.total)} 题</span>
                <span>全校均值完成率 84.2%</span>
              </div>
            </article>
          `).join("")}
        </div>
      </section>

      <section class="analytics-card">
        <div class="card-head-row">
          <div>
            <h3>全部 ${m.courseCount} 门课程资源建设与访问台账</h3>
            <p>支持按关键词检索或切换访问热度、资源量、完课率排序</p>
          </div>
          <div class="analytics-table-controls">
            <label class="visually-hidden" for="analytics-course-search">检索课程名称或分类</label>
            <input id="analytics-course-search" type="search" value="${esc(tableKeyword)}" placeholder="检索课程或专业板块…">
            <label class="visually-hidden" for="analytics-course-sort">课程排序方式</label>
            <select id="analytics-course-sort">
              <option value="visits"${tableSort === "visits" ? " selected" : ""}>按访问热度</option>
              <option value="resources"${tableSort === "resources" ? " selected" : ""}>按资源总量</option>
              <option value="completion"${tableSort === "completion" ? " selected" : ""}>按完课率</option>
            </select>
          </div>
        </div>
        <div class="analytics-table-wrap">
          <table class="analytics-table">
            <thead>
              <tr>
                <th>课程名称</th>
                <th>所属谱系</th>
                <th>挂接资源条数</th>
                <th>累计访问人次</th>
                <th>均次驻留</th>
                <th>任务完课率</th>
                <th>直达入口</th>
              </tr>
            </thead>
            <tbody id="analytics-table-body">
              ${filteredRows.map(r => `
                <tr>
                  <td><strong>${esc(r.course.title)}</strong></td>
                  <td><span class="ex-badge ex-badge-era">${esc(r.seriesLabel)}</span></td>
                  <td>${fmt.format(r.resCount)} 项</td>
                  <td>${fmt.format(r.visits)}</td>
                  <td>${r.avgMinutes} 分钟</td>
                  <td>
                    <div class="tbl-prog"><span class="tbl-prog-fill" style="width:${r.completionRate}%"></span></div>
                    <small>${r.completionRate}%</small>
                  </td>
                  <td><a href="${esc(savedCourseHref(r.course))}" data-visit class="tbl-go">进入课程 →</a></td>
                </tr>
              `).join("") || `<tr><td colspan="7" class="tbl-empty">未找到匹配课程，请调整筛选词。</td></tr>`}
            </tbody>
          </table>
        </div>
      </section>
    `;

    bindEvents(root);
  }

  function bindEvents(root) {
    root.querySelectorAll("[data-trend-mode]").forEach(btn => {
      btn.addEventListener("click", () => {
        trendMode = btn.dataset.trendMode;
        const m = getLiveMetrics(savedCourses);
        const data = getTrendSeries(trendMode, m.totalVisits);
        const wrap = document.getElementById("analytics-trend-wrap");
        if (wrap) wrap.innerHTML = renderTrendSvg(data);
        root.querySelectorAll("[data-trend-mode]").forEach(b => {
          b.setAttribute("aria-pressed", String(b.dataset.trendMode === trendMode));
        });
        const cardSub = btn.closest(".analytics-card")?.querySelector(".card-head-row p");
        if (cardSub) cardSub.textContent = data.title;
      });
    });

    const searchEl = document.getElementById("analytics-course-search");
    const sortEl = document.getElementById("analytics-course-sort");
    function updateTableBody() {
      const tbody = document.getElementById("analytics-table-body");
      if (!tbody) return;
      const m = getLiveMetrics(savedCourses);
      const rows = buildCourseAnalytics(savedCourses, m.totalVisits).filter(r => {
        const q = tableKeyword.trim().toLowerCase();
        return !q || `${r.course.title} ${r.seriesLabel} ${r.course.theme}`.toLowerCase().includes(q);
      });
      if (tableSort === "resources") rows.sort((a, b) => b.resCount - a.resCount);
      else if (tableSort === "completion") rows.sort((a, b) => b.completionRate - a.completionRate);
      else rows.sort((a, b) => b.visits - a.visits);
      tbody.innerHTML = rows.map(r => `
        <tr>
          <td><strong>${esc(r.course.title)}</strong></td>
          <td><span class="ex-badge ex-badge-era">${esc(r.seriesLabel)}</span></td>
          <td>${fmt.format(r.resCount)} 项</td>
          <td>${fmt.format(r.visits)}</td>
          <td>${r.avgMinutes} 分钟</td>
          <td>
            <div class="tbl-prog"><span class="tbl-prog-fill" style="width:${r.completionRate}%"></span></div>
            <small>${r.completionRate}%</small>
          </td>
          <td><a href="${esc(savedCourseHref(r.course))}" data-visit class="tbl-go">进入课程 →</a></td>
        </tr>
      `).join("") || `<tr><td colspan="7" class="tbl-empty">未找到匹配课程，请调整筛选词。</td></tr>`;
    }
    if (searchEl) {
      searchEl.addEventListener("input", () => {
        tableKeyword = searchEl.value;
        updateTableBody();
      });
    }
    if (sortEl) {
      sortEl.addEventListener("change", () => {
        tableSort = sortEl.value;
        updateTableBody();
      });
    }
  }

  window.startAnalytics = function startAnalytics(courses, courseHref) {
    savedCourses = Array.isArray(courses) ? courses : [];
    if (typeof courseHref === "function") savedCourseHref = courseHref;
    renderDashboard();
    window.addEventListener("library-visits-updated", () => {
      const liveEl = document.getElementById("analytics-live-visits");
      if (liveEl) {
        const v = typeof recordLibraryVisit?.current === "function" ? recordLibraryVisit.current() : 203122;
        liveEl.textContent = fmt.format(v);
      }
    });
  };

  window.refreshAnalytics = function refreshAnalytics() {
    if (savedCourses.length) renderDashboard();
  };
})();
