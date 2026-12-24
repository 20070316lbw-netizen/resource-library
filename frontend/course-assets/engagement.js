const libraryEngagement = (() => {
  const timeKey = "hongxin:study-seconds:v1";
  const coursesKey = "hongxin:recent-courses:v1";
  const minutes = document.getElementById("study-minutes");
  const taxReading = document.head.hasAttribute("data-tax-reading");
  let seconds = 0;
  let lastCheck = Date.now();
  let lastActivity = lastCheck;
  const idleDelay = 2 * 60 * 1000;
  const quotes = [
    "今天弄懂一个问题，就比昨天前进了一步。", "把依据讲清楚，结论才站得住。",
    "学过一遍是开始，能用出来才算掌握。", "遇到难题，先拆成一个能回答的小问题。",
    "查到一条证据，就少做一个猜测。", "先独立想一遍，再核对参考答案。",
    "把刚学到的知识，试着讲给别人听。", "给自己的判断写下一条可以检验的依据。",
    "慢一点理清逻辑，下一次就能走得更快。", "把今天的错题留下一条提醒。",
    "认真读完案例，再决定站在哪一边。", "每一次复核，都在练习对结果负责。",
    "把一个好问题追下去，往往比多读一页更有收获。", "遇到不同答案，去看它们各自的理由。",
    "不懂的地方圈出来，下一次学习就有了起点。", "每一次修正，都是对问题多了一分理解。",
    "把小任务做完整，复杂问题就有了抓手。", "多问一句为什么，常能看见被忽略的条件。",
    "理解规则之后，再试着把它用到一个新场景。", "从一个真实案例出发，让今天的学习落地。"
  ];

  function read(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
  }

  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
  }

  function showMinutes() {
    const total = Math.max(seconds, Number(read(timeKey, 0)) || 0);
    if (minutes) minutes.textContent = new Intl.NumberFormat("zh-CN").format(Math.floor(total / 60));
  }

  function checkpoint(event) {
    const now = Date.now();
    if (now <= lastActivity + idleDelay && active && now >= lastCheck) {
      const elapsed = Math.min((now - lastCheck) / 1000, 16);
      seconds = Math.max(seconds, Number(read(timeKey, 0)) || 0) + elapsed;
      write(timeKey, seconds);
      if (taxReading && elapsed > 0) taxProgress.addReading(elapsed, event?.type !== "pagehide");
    }
    lastCheck = now;
    showMinutes();
  }

  let active = !document.hidden && document.hasFocus();
  for (const event of ["pointerdown", "keydown", "wheel", "touchstart"]) {
    window.addEventListener(event, () => { lastActivity = Date.now(); }, {passive: true});
  }
  function updateActivity() {
    checkpoint();
    active = !document.hidden && document.hasFocus();
    if (active) lastActivity = lastCheck;
  }
  document.addEventListener("visibilitychange", updateActivity);
  window.addEventListener("focus", updateActivity);
  window.addEventListener("blur", updateActivity);
  window.addEventListener("pagehide", checkpoint);
  window.addEventListener("storage", showMinutes);
  setInterval(checkpoint, 10000);
  showMinutes();

  const motto = document.getElementById("daily-motto");
  if (motto) {
    motto.textContent = quotes[Math.floor(Math.random() * quotes.length)];
    const form = document.getElementById("wish-form");
    const field = document.getElementById("wish-message");
    const status = document.getElementById("wish-status");
    const submit = form.querySelector("button");

    if (location.protocol === "file:") {
      field.disabled = submit.disabled = true;
      status.textContent = "用资源库服务打开首页，即可接收和送出祝福。";
    } else {
      fetch("/api/wishes")
        .then(response => response.ok ? response.json() : null)
        .then(wish => {
          if (wish?.message) motto.textContent = wish.message;
        })
        .catch(() => {});

      field.addEventListener("input", () => field.setCustomValidity(""));
      form.addEventListener("submit", async event => {
        event.preventDefault();
        if (submit.disabled) return;
        const message = field.value.trim();
        if (!message) {
          field.setCustomValidity("请先写一句祝福。");
          field.reportValidity();
          return;
        }
        field.readOnly = submit.disabled = true;
        status.textContent = "正在送出…";
        try {
          const response = await fetch("/api/wishes", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({message})
          });
          const result = await response.json();
          if (!response.ok || !result.saved) throw new Error(result.error);
          form.reset();
          status.textContent = "祝福已送出，接下来的访客有机会看到。";
        } catch {
          status.textContent = "暂时无法送出祝福，内容已保留，请稍后重试。";
        } finally {
          field.readOnly = submit.disabled = false;
        }
      });
    }
  }

  function courseHistory() {
    const history = read(coursesKey, []);
    return Array.isArray(history) ? history : [];
  }

  return {
    courseHistory,
    openCourse(slug) {
      write(coursesKey, [slug, ...courseHistory().filter(course => course !== slug)].slice(0, 8));
    }
  };
})();
