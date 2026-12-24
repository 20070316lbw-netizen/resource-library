function startHomeSlides() {
  const hero = $(".sky-hero");
  const frames = [...hero.querySelectorAll(".home-hero-frame")];
  const controls = $("#home-hero-controls");
  const buttons = [...controls.querySelectorAll(".home-slide")];
  const toggle = $("#home-hero-toggle");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let index = 0;
  let timer;
  let inView = false;
  let playing = !reducedMotion.matches;

  function selectSlide(next) {
    frames[index].classList.remove("is-current");
    buttons[index].removeAttribute("aria-current");
    index = next;
    frames[index].classList.add("is-current");
    buttons[index].setAttribute("aria-current", "true");
  }

  function schedule() {
    clearTimeout(timer);
    if (!playing || !inView || document.hidden) return;
    timer = setTimeout(() => {
      selectSlide((index + 1) % frames.length);
      schedule();
    }, 6500);
  }

  function setPlaying(active) {
    playing = active;
    toggle.textContent = active ? "暂停" : "播放";
    toggle.setAttribute("aria-label", active ? "暂停图片轮播" : "播放图片轮播");
    schedule();
  }

  buttons.forEach((button, next) => button.addEventListener("click", () => {
    selectSlide(next);
    setPlaying(false);
  }));
  toggle.addEventListener("click", () => setPlaying(!playing));
  reducedMotion.addEventListener("change", event => { if (event.matches) setPlaying(false); });
  document.addEventListener("visibilitychange", schedule);
  new IntersectionObserver(([entry]) => {
    inView = entry.intersectionRatio >= .12;
    schedule();
  }, {threshold: .12}).observe(hero);
  setPlaying(playing);
  controls.hidden = false;
}

const homeSeriesThemes = {
  management: {
    theme: "战略创新、以人为本与合规经营",
    note: "从组织治理、劳动权益与企业社会责任出发，讨论中国企业如何以卓越管理助力产业升级。",
    tags: ["组织治理", "以人为本", "合规经营"]
  },
  finance: {
    theme: "诚信执业、金融向实与税收法治",
    note: "立足国家经济金融安全与财经秩序，讨论会计信息真实、投资者保护、审计独立和依法纳税。",
    tags: ["诚信执业", "税收法治", "风险防控"]
  },
  engineering: {
    theme: "工匠精神、廉洁从业与质量至上",
    note: "围绕重大工程决策、合规招投标和可持续建设，讨论如何建设百年工程、廉洁工程、绿色工程。",
    tags: ["工匠精神", "阳光招采", "绿色工程"]
  },
  digital: {
    theme: "数据向善、自主可控与创新担当",
    note: "结合隐私保护、算法公平和供应链安全，讨论技术创新中的管理责任。",
    tags: ["数据向善", "算法公平", "自主可控"]
  }
};

function renderHomeCourses() {
  const courseList = typeof courses !== "undefined" ? courses : [];
  $("#home-course-groups").innerHTML = series.map((group, index) => {
    const {theme, note, tags} = homeSeriesThemes[group.id];
    const courseCount = courseList.filter(course => course.seriesId === group.id).length;
    const watermark = String(index + 1).padStart(2, "0");
    return `<article class="home-series-card" data-series="${group.id}">
      <span class="series-watermark" aria-hidden="true">${watermark}</span>
      <div class="series-card-head">
        <span class="series-mark" aria-hidden="true">${group.mark}</span>
        <div class="series-card-titles">
          <h3>${group.name}</h3>
          <p class="series-sub">${group.subtitle}${courseCount ? ` · ${courseCount} 门课程` : ""}</p>
        </div>
      </div>
      <p class="home-series-theme">${theme}</p>
      <p class="home-series-note">${note}</p>
      <div class="home-series-footer">
        <ul class="series-tags" aria-label="${group.name}关键词">
          ${tags.map(tag => `<li>${escapeHtml(tag)}</li>`).join("")}
        </ul>
        <a class="series-enter-link" href="#resources" data-series="${group.id}" data-visit>进入专题 <span aria-hidden="true">→</span></a>
      </div>
    </article>`;
  }).join("");
}

function renderCoursePreview(course) {
  const title = escapeHtml(course.title);
  const cover = `course-assets/covers/${course.themeDesign.cover}`;
  if (course.preview < 0) {
    return `<div class="course-cover-frame"><img class="course-card-cover" src="${cover}" alt="" loading="lazy"></div>`;
  }
  const preview = `course-assets/video-previews/${course.material.slug}`;
  const item = course.resources[course.preview];
  return `<button class="catalog-video-preview" type="button" data-resource="${course.id}:${course.preview}" data-visit aria-label="播放《${title}》示范视频">
    <video class="course-card-cover" poster="${cover}" data-preview-src="${preview}.mp4" muted playsinline loop preload="none" controlslist="nodownload" aria-hidden="true"></video>
    <span class="home-video-play" aria-hidden="true">▶</span><span class="home-video-duration" aria-hidden="true">${escapeHtml(item.duration)}</span>
  </button>`;
}

function bindCoursePreviews(grid) {
  const allowMotion = matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)");
  for (const button of grid.querySelectorAll(".catalog-video-preview")) {
    const video = button.querySelector("video");
    button.addEventListener("pointerenter", event => {
      if (event.pointerType !== "mouse" || !allowMotion.matches || $("#detail").open) return;
      if (!video.hasAttribute("src")) video.src = video.dataset.previewSrc;
      video.muted = true;
      video.play().catch(() => {});
    });
    button.addEventListener("pointerleave", () => video.pause());
    button.addEventListener("click", () => video.pause());
  }
}

function startStudyTicket(courses) {
  const drawButton = $("#ticket-draw");
  const result = $("#ticket-result");
  if (!drawButton || !result || !courses.length) return;
  const deck = [...courses];
  let lastCourseId = null;

  drawButton.addEventListener("click", () => {
    if (!deck.length) deck.push(...courses);
    let pickIndex = Math.floor(Math.random() * deck.length);
    if (deck.length > 1 && deck[pickIndex].id === lastCourseId) {
      pickIndex = (pickIndex + 1) % deck.length;
    }
    const [course] = deck.splice(pickIndex, 1);
    lastCourseId = course.id;

    const entries = typeof practiceEntries === "function" ? practiceEntries(course) : [];
    const entry = entries.length ? entries[Math.floor(Math.random() * entries.length)] : null;
    const entryTitle = entry?.title || course.themeDesign?.title || "课程思政思考练习";
    const entryPrompt = entry?.prompt || entry?.facts || course.theme || "点击进入该课程的思政案例思考题与互动练习。";

    result.classList.remove("is-revealed");
    void result.offsetWidth;
    result.innerHTML = `
      <div class="blindbox-result-meta">
        <span class="blindbox-course-tag">${escapeHtml(course.title)}</span>
        <strong class="blindbox-case-title">${escapeHtml(entryTitle)}</strong>
      </div>
      <p class="blindbox-question">${escapeHtml(entryPrompt)}</p>
      <div class="blindbox-result-links">
        <a class="blindbox-link" href="${learningHref(course)}" data-visit>进入课程练习 <span aria-hidden="true">→</span></a>
        ${entry?.number ? `<button type="button" class="blindbox-practice-btn" data-practice="${course.id}:${entry.number}">立即作答</button>` : ""}
      </div>`;
    result.classList.add("is-revealed");
    drawButton.innerHTML = '再抽一个盲盒 <span aria-hidden="true">↻</span>';
  });
}

function startDebateDrawer(defaultCourse = "all") {
  const topics = typeof debateTopicsData !== "undefined" ? debateTopicsData : [];
  const drawButton = $("#debate-draw");
  const hubButton = $("#debate-wheel-spin");
  const rotor = $("#debate-wheel-rotor");
  const wheelSvg = $("#debate-wheel-svg");
  const allButton = $("#debate-browse-all");
  const filterSelect = $("#debate-course-filter");
  const stage = $("#debate-result");
  if (!drawButton || !stage || !topics.length) return;

  const counts = new Map();
  for (const item of topics) counts.set(item.course, (counts.get(item.course) || 0) + 1);
  const courseList = [...counts.entries()].sort((a, b) => b[1] - a[1]);

  if (filterSelect) {
    filterSelect.innerHTML = [
      `<option value="all">全部课程（${topics.length} 题）</option>`,
      ...courseList.map(([name, count]) => `<option value="${escapeHtml(name)}">${escapeHtml(name)}（${count} 题）</option>`)
    ].join("");
    if (defaultCourse && defaultCourse !== "all" && counts.has(defaultCourse)) {
      filterSelect.value = defaultCourse;
    }
  }

  let deck = [];
  let lastId = null;
  let rotation = 0;
  let isSpinning = false;
  let spinTimer = null;
  let activeSlices = [];
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

  const sliceColors = [
    ["#8e2334", "#fff6e9"],
    ["#fbf1e1", "#5a1a22"],
    ["#6e1825", "#f8e2be"],
    ["#f4e0c2", "#4d1920"],
    ["#842131", "#fff6e9"],
    ["#faf0df", "#5a1a22"],
    ["#5d1520", "#f8e2be"],
    ["#eed6b1", "#4d1920"]
  ];

  function wheelConfigFor(pool, chosen) {
    if (chosen === "税法") {
      const labels = [
        ["税法", "认知"], ["增值", "税法"], ["消费", "税法"], ["企业", "所得税"],
        ["个人", "所得税"], ["小税种", "税法"], ["税收", "征管"], ["综合", "案例"]
      ];
      const mapItem = item => {
        const u = item.unit || "";
        if (u.includes("税法认知")) return 0;
        if (u.includes("增值税法")) return 1;
        if (u.includes("消费税法")) return 2;
        if (u.includes("企业所得税法")) return 3;
        if (u.includes("个人所得税法")) return 4;
        if (u.includes("小税种税法")) return 5;
        if (u.includes("征管") || u.includes("金税") || u.includes("人工智能")) return 6;
        return 7;
      };
      return {labels, mapItem};
    }
    if (chosen === "all") {
      const labels = [
        ["税法", "总论"], ["流转", "税法"], ["所得", "税法"], ["纳税", "筹划"],
        ["智能", "审计"], ["公司", "战略"], ["工程", "管理"], ["证券", "投资"]
      ];
      const mapItem = item => {
        const c = item.course;
        const u = item.unit || "";
        if (c === "税法") {
          if (u.includes("增值税") || u.includes("消费税") || u.includes("关税")) return 1;
          if (u.includes("企业所得税") || u.includes("个人所得税")) return 2;
          return 0;
        }
        if (c === "企业纳税筹划") return 3;
        if (c === "智能审计实训") return 4;
        if (c === "公司战略与风险管理") return 5;
        if (c === "工程经济学" || c === "管理学原理") return 6;
        return 7;
      };
      return {labels, mapItem};
    }
    const labels = Array.from({length: 8}, (_, i) => [`第${"一二三四五六七八"[i]}`, "组题"]);
    const mapItem = (item, idx) => idx % 8;
    return {labels, mapItem};
  }

  function renderWheel(chosen) {
    if (!wheelSvg) return;
    const pool = activePool();
    activeSlices = wheelConfigFor(pool, chosen);
    const cx = 160;
    const cy = 160;
    const r = 152;
    const step = 45;
    const polar = (deg, radius) => {
      const rad = (deg - 90) * Math.PI / 180;
      return [cx + radius * Math.cos(rad), cy + radius * Math.sin(rad)];
    };

    const wedges = activeSlices.labels.map((lines, i) => {
      const startDeg = i * step;
      const endDeg = startDeg + step;
      const midDeg = startDeg + step / 2;
      const [x1, y1] = polar(startDeg, r);
      const [x2, y2] = polar(endDeg, r);
      const [fill, textColor] = sliceColors[i % sliceColors.length];
      const path = `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
      const [line1, line2] = lines;
      return `<g class="debate-wheel-slice" data-slice="${i}">
        <path d="${path}" fill="${fill}" stroke="#e7c38a" stroke-width="1.6"/>
        <text x="${cx}" y="${line2 ? 56 : 64}" fill="${textColor}" font-size="13" font-weight="750" text-anchor="middle"
          transform="rotate(${midDeg} ${cx} ${cy})">${escapeHtml(line1)}${line2 ? `<tspan x="${cx}" dy="16">${escapeHtml(line2)}</tspan>` : ""}</text>
      </g>`;
    }).join("");

    const studs = Array.from({length: 16}, (_, i) => {
      const [sx, sy] = polar(i * 22.5, r - 6);
      return `<circle cx="${sx.toFixed(2)}" cy="${sy.toFixed(2)}" r="2.2" fill="#f7deb0" opacity="0.85"/>`;
    }).join("");

    wheelSvg.innerHTML = `<circle cx="${cx}" cy="${cy}" r="${r + 4}" fill="#4d141c"/>
      ${wedges}
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#e5bd7e" stroke-width="3"/>
      ${studs}`;
  }

  function activePool() {
    const chosen = filterSelect?.value || "all";
    return chosen === "all" ? topics : topics.filter(item => item.course === chosen);
  }

  function highlightSlice(index) {
    if (!wheelSvg) return;
    for (const el of wheelSvg.querySelectorAll(".debate-wheel-slice")) {
      el.classList.toggle("is-landed", Number(el.dataset.slice) === index);
    }
  }

  function renderTopic(item, position, total) {
    const linkAttrs = item.link.startsWith("#") ? 'data-visit' : 'target="_blank" rel="noopener"';
    const linkText = item.link.startsWith("#") ? "进入所属课程" : "查看原课程辩论";
    stage.classList.remove("is-revealed");
    void stage.offsetWidth;
    stage.innerHTML = `
      <div class="debate-result-meta">
        <span class="debate-course-tag">${escapeHtml(item.course)}</span>
        <span class="debate-unit">${escapeHtml(item.unit)}</span>
        <span class="debate-counter">随机抽取 · ${position} / ${total}</span>
        <a class="debate-source-link" href="${escapeHtml(item.link)}" ${linkAttrs}>${linkText} <span aria-hidden="true">↗</span></a>
      </div>
      <div class="debate-sides-grid">
        <article class="debate-side debate-side-pro">
          <div class="debate-side-head"><span class="debate-badge debate-badge-pro">正方观点</span></div>
          <p class="debate-stance">${escapeHtml(item.pro)}</p>
        </article>
        <div class="debate-vs" aria-hidden="true">VS</div>
        <article class="debate-side debate-side-con">
          <div class="debate-side-head"><span class="debate-badge debate-badge-con">反方观点</span></div>
          <p class="debate-stance">${escapeHtml(item.con)}</p>
        </article>
      </div>
      ${item.hint ? `<p class="debate-hint"><strong>破题提示</strong>${escapeHtml(item.hint)}</p>` : ""}`;
    stage.classList.add("is-revealed");
  }

  function setBusy(busy) {
    isSpinning = busy;
    drawButton.disabled = busy;
    if (hubButton) {
      hubButton.disabled = busy;
      hubButton.classList.toggle("is-spinning", busy);
      hubButton.innerHTML = busy ? "<span>抽取<br>中…</span>" : "<span>再转<br>一次</span>";
    }
  }

  function spinAndDraw() {
    if (isSpinning) return;
    const pool = activePool();
    if (!pool.length) return;
    if (!deck.length) deck = [...pool];
    let pickIndex = Math.floor(Math.random() * deck.length);
    if (deck.length > 1 && deck[pickIndex].id === lastId) {
      pickIndex = (pickIndex + 1) % deck.length;
    }
    const [picked] = deck.splice(pickIndex, 1);
    lastId = picked.id;
    const poolIndex = pool.indexOf(picked) + 1;
    const targetSlice = activeSlices.mapItem ? activeSlices.mapItem(picked, poolIndex - 1) : ((poolIndex - 1) % 8);

    highlightSlice(-1);
    const sliceCenter = targetSlice * 45 + 22.5;
    const jitter = (Math.random() - 0.5) * 20;
    const desiredMod = ((360 - (sliceCenter + jitter)) % 360 + 360) % 360;
    const currentMod = ((rotation % 360) + 360) % 360;
    const deltaMod = ((desiredMod - currentMod) + 360) % 360;
    const extraTurns = (5 + Math.floor(Math.random() * 2)) * 360;
    rotation += extraTurns + deltaMod;

    if (!rotor || reducedMotion.matches) {
      if (rotor) {
        rotor.style.transition = "none";
        rotor.style.transform = `rotate(${rotation}deg)`;
      }
      highlightSlice(targetSlice);
      renderTopic(picked, poolIndex, pool.length);
      drawButton.innerHTML = '再转一次 <span aria-hidden="true">↻</span>';
      if (hubButton) hubButton.innerHTML = '<span>再转<br>一次</span>';
      return;
    }

    setBusy(true);
    stage.innerHTML = `<p class="debate-placeholder debate-spinning-msg">正在转动思辨转盘，抽取「${escapeHtml(filterSelect?.value === "all" ? "全库" : filterSelect?.value)}」课堂辩题…</p>`;
    rotor.style.transition = "";
    rotor.style.transform = `rotate(${rotation}deg)`;

    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      clearTimeout(spinTimer);
      rotor.removeEventListener("transitionend", onEnd);
      if (!stage.isConnected) return;
      setBusy(false);
      highlightSlice(targetSlice);
      renderTopic(picked, poolIndex, pool.length);
      drawButton.innerHTML = '再转一次 <span aria-hidden="true">↻</span>';
    };
    const onEnd = event => {
      if (event.target === rotor && event.propertyName === "transform") finish();
    };
    rotor.addEventListener("transitionend", onEnd);
    spinTimer = setTimeout(finish, 3800);
  }

  filterSelect?.addEventListener("change", () => {
    clearTimeout(spinTimer);
    isSpinning = false;
    drawButton.disabled = false;
    if (hubButton) {
      hubButton.disabled = false;
      hubButton.classList.remove("is-spinning");
    }
    deck = [];
    renderWheel(filterSelect.value);
    spinAndDraw();
  });
  drawButton.addEventListener("click", spinAndDraw);
  hubButton?.addEventListener("click", spinAndDraw);
  renderWheel(filterSelect?.value || "all");

  allButton?.addEventListener("click", () => {
    if (typeof showDialog !== "function") return;
    const initialCourse = filterSelect?.value || "all";
    showDialog("全库课堂辩论赛题库", `
      <div class="debate-modal-tools">
        <label class="debate-modal-search">
          <span class="visually-hidden">搜索辩题、正反方或课程</span>
          <input id="debate-modal-query" type="search" placeholder="搜索课程、正方、反方或关键词…" autocomplete="off">
        </label>
        <select id="debate-modal-course" aria-label="筛选辩题所属课程">
          <option value="all">全部课程（${topics.length} 题）</option>
          ${courseList.map(([name, count]) =>
            `<option value="${escapeHtml(name)}"${name === initialCourse ? " selected" : ""}>${escapeHtml(name)}（${count} 题）</option>`
          ).join("")}
        </select>
      </div>
      <p id="debate-modal-count" class="debate-modal-count" role="status"></p>
      <ul id="debate-modal-list" class="debate-modal-list"></ul>`, true);

    const queryInput = $("#debate-modal-query");
    const courseSelect = $("#debate-modal-course");
    const countLabel = $("#debate-modal-count");
    const listEl = $("#debate-modal-list");

    function renderModalList() {
      const chosen = courseSelect.value;
      const terms = (queryInput.value || "").trim().toLowerCase().split(/\s+/).filter(Boolean);
      const matched = topics.filter(item => {
        if (chosen !== "all" && item.course !== chosen) return false;
        if (!terms.length) return true;
        const hay = `${item.course} ${item.unit} ${item.pro} ${item.con} ${item.hint}`.toLowerCase();
        return terms.every(term => hay.includes(term));
      });
      countLabel.textContent = `共匹配 ${matched.length} 道辩题`;
      listEl.innerHTML = matched.length ? matched.map(item => {
        const linkAttrs = item.link.startsWith("#") ? 'data-visit' : 'target="_blank" rel="noopener"';
        return `<li class="debate-modal-item">
          <div class="debate-modal-item-head">
            <span class="debate-course-tag">${escapeHtml(item.course)}</span>
            <small>${escapeHtml(item.unit)}</small>
            <a class="debate-source-link" href="${escapeHtml(item.link)}" ${linkAttrs}>查看出处 ↗</a>
          </div>
          <p><strong>正方：</strong>${escapeHtml(item.pro)}</p>
          <p><strong>反方：</strong>${escapeHtml(item.con)}</p>
          ${item.hint ? `<p class="debate-modal-hint"><strong>破题：</strong>${escapeHtml(item.hint)}</p>` : ""}
        </li>`;
      }).join("") : '<li class="debate-modal-empty">未找到匹配的辩论题目，请调整筛选关键词。</li>';
    }

    queryInput.addEventListener("input", renderModalList);
    courseSelect.addEventListener("change", renderModalList);
    renderModalList();
  });
}
