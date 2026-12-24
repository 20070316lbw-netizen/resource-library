const taxProgress = (() => {
  const key = "hongxin:tax-portrait:v1";
  const series = ["foundation", "application", "extension"];
  const targets = [200, 60, 40, 10800];
  const demoReading = 30;
  const moduleTotals = {
    foundation: 2667,
    application: 809,
    extension: 144,
    practice: 751
  };
  const empty = () => ({
    answers: {foundation: {}, application: {}, extension: {}},
    passed: {},
    reading: 0,
    formal: false,
    celebrated: {},
    seenUnlocks: {demo: [], formal: []},
    activity: {days: {}, hours: {}, readingCarry: 0}
  });
  let state = empty();

  function localDateKey(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function shiftDateKey(offsetDays) {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + offsetDays);
    return localDateKey(d);
  }

  function normalizeState(raw) {
    const base = empty();
    const s = raw && typeof raw === "object" ? raw : {};
    const answers = s.answers && typeof s.answers === "object" ? s.answers : {};
    base.answers = {
      foundation: answers.foundation && typeof answers.foundation === "object" ? answers.foundation : {},
      application: answers.application && typeof answers.application === "object" ? answers.application : {},
      extension: answers.extension && typeof answers.extension === "object" ? answers.extension : {}
    };
    base.passed = s.passed && typeof s.passed === "object" ? s.passed : {};
    base.reading = Number(s.reading) || 0;
    base.formal = Boolean(s.formal);
    base.celebrated = s.celebrated && typeof s.celebrated === "object" ? s.celebrated : {};
    const seen = s.seenUnlocks && typeof s.seenUnlocks === "object" ? s.seenUnlocks : {};
    base.seenUnlocks = {
      demo: Array.isArray(seen.demo) ? seen.demo.filter(x => typeof x === "string") : [],
      formal: Array.isArray(seen.formal) ? seen.formal.filter(x => typeof x === "string") : []
    };
    const act = s.activity && typeof s.activity === "object" ? s.activity : {};
    base.activity = {
      days: act.days && typeof act.days === "object" ? act.days : {},
      hours: act.hours && typeof act.hours === "object" ? act.hours : {},
      readingCarry: Number(act.readingCarry) || 0
    };
    return base;
  }

  function readStorage(storageKey) {
    try {
      const value = JSON.parse(localStorage.getItem(storageKey));
      return value && typeof value === "object" ? value : {};
    } catch { return {}; }
  }

  function moduleStats() {
    const {answers} = read();
    const bankDrafts = readStorage("hongxin:tax-application:v1");
    const analysisNotes = readStorage("hongxin:tax-application-practice:v1");
    const practiceDrafts = readStorage("hongxin:tax-practice:v1");

    const foundationDone = new Set(Object.keys(answers.foundation || {})).size;

    const applicationDone = new Set(Object.keys(answers.application || {}));
    for (const [entryKey, draft] of Object.entries(bankDrafts)) {
      if (!entryKey.startsWith("meta:") && draft?.submitted) applicationDone.add(`bank:${entryKey}`);
    }
    for (const [entryKey, note] of Object.entries(analysisNotes)) {
      if (typeof note === "string" ? note.trim() : note?.submitted) applicationDone.add(`analysis:${entryKey}`);
    }

    const extensionDone = new Set(Object.keys(answers.extension || {}));
    for (const [entryKey, draft] of Object.entries(bankDrafts)) {
      if (entryKey.startsWith("meta:") && draft?.submitted) extensionDone.add(`bank:${entryKey}`);
    }

    const practiceDone = Object.values(practiceDrafts).filter(item => item?.submitted).length;

    return {
      foundation: {total: moduleTotals.foundation, done: Math.min(moduleTotals.foundation, foundationDone)},
      application: {total: moduleTotals.application, done: Math.min(moduleTotals.application, applicationDone.size)},
      extension: {total: moduleTotals.extension, done: Math.min(moduleTotals.extension, extensionDone.size)},
      practice: {total: moduleTotals.practice, done: Math.min(moduleTotals.practice, practiceDone)}
    };
  }

  function migrate() {
    const legacy = "hongxin:tax-challenge:v1";
    state.passed.foundation = ["", ":beacon", ":memory", ":judge", ":match", ":order"].some(mode =>
      Object.values(JSON.parse(localStorage.getItem(legacy + mode)) || {}).some(record => record?.passed));
    const drafts = JSON.parse(localStorage.getItem("hongxin:tax-application:v1")) || {};
    for (const [id, draft] of Object.entries(drafts)) {
      if (!draft?.submitted) continue;
      const seriesName = id.startsWith("meta:") ? "extension" : "application";
      state.answers[seriesName][`bank:${id}`] = {result: null, wrong: 0};
    }
    const notes = JSON.parse(localStorage.getItem("hongxin:tax-application-practice:v1")) || {};
    for (const id of Object.keys(notes)) state.answers.application[`analysis:${id}`] = {result: null, wrong: 0};
  }

  try {
    if (!localStorage.getItem(key)) migrate();
  } catch {}

  function read() {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (saved) state = normalizeState(saved);
    } catch {}
    state = normalizeState(state);
    return state;
  }

  function write(change, notify = true) {
    read();
    change(state);
    try { localStorage.setItem(key, JSON.stringify(state)); } catch {}
    if (notify) window.dispatchEvent(new Event("tax-progress"));
  }

  function logActivity(data, kind, count = 1) {
    const n = Math.max(0, Math.floor(Number(count) || 0));
    if (!n) return;
    const now = new Date();
    const dayKey = localDateKey(now);
    const hourKey = String(now.getHours());
    const validKind = ["foundation", "application", "extension", "reading", "practice"].includes(kind) ? kind : "foundation";
    if (!data.activity) data.activity = {days: {}, hours: {}, readingCarry: 0};
    const dayBucket = data.activity.days[dayKey] || {total: 0, foundation: 0, application: 0, extension: 0, reading: 0, practice: 0};
    dayBucket.total = (Number(dayBucket.total) || 0) + n;
    dayBucket[validKind] = (Number(dayBucket[validKind]) || 0) + n;
    data.activity.days[dayKey] = dayBucket;

    const hourBucket = data.activity.hours[dayKey] || {};
    hourBucket[hourKey] = (Number(hourBucket[hourKey]) || 0) + n;
    data.activity.hours[dayKey] = hourBucket;

    const dayKeys = Object.keys(data.activity.days).sort();
    if (dayKeys.length > 90) {
      for (const oldKey of dayKeys.slice(0, dayKeys.length - 90)) delete data.activity.days[oldKey];
    }
    const hourDayKeys = Object.keys(data.activity.hours).sort();
    if (hourDayKeys.length > 7) {
      for (const oldKey of hourDayKeys.slice(0, hourDayKeys.length - 7)) delete data.activity.hours[oldKey];
    }
  }

  function snapshot() {
    const {answers, passed, reading, formal} = read();
    const results = series.map(name => {
      const questions = Object.values(answers[name]);
      return {
        count: questions.length,
        correct: questions.filter(item => item.result === true).length,
        graded: questions.filter(item => typeof item.result === "boolean").length,
        wrong: questions.reduce((sum, item) => sum + item.wrong, 0)
      };
    });
    const completed = results.map((result, index) => formal ? result.count >= targets[index] : Boolean(passed[series[index]]));
    completed.push(formal ? reading > targets[3] : reading >= demoReading);
    return {results, completed, reading, formal, targets, demoReading};
  }

  function celebrate() {
    const {completed, formal} = snapshot();
    const mode = formal ? "formal" : "demo";
    if (!completed.every(Boolean) || state.celebrated[mode] || document.hidden) return;
    const dialog = document.createElement("dialog");
    dialog.className = "tax-congratulations";
    dialog.setAttribute("aria-label", "恭喜你，通关成功");
    dialog.innerHTML = `<form method="dialog"><p aria-hidden="true">✦</p>
      <h2>恭喜你，通关成功</h2><p>34 块中国省级行政区税法学习拼图已经集齐！</p>
      <button type="submit" autofocus>完成</button></form>`;
    document.body.append(dialog);
    dialog.addEventListener("close", () => dialog.remove(), {once: true});
    dialog.showModal();
    write(data => { data.celebrated[mode] = true; });
  }

  window.addEventListener("tax-progress", celebrate);
  window.addEventListener("pageshow", celebrate);
  document.addEventListener("visibilitychange", celebrate);

  function answer(name, id, result) {
    write(data => {
      const previous = data.answers[name][id];
      data.answers[name][id] = {
        result: result ?? previous?.result ?? null,
        wrong: (previous?.wrong || 0) + Number(result === false)
      };
      if (name !== "foundation" && result === true) data.passed[name] = true;
      logActivity(data, name, 1);
    });
  }

  function puzzleStats() {
    const domainTotals = [12, 9, 7, 6];
    const {results, completed, reading, formal} = snapshot();
    const domainLit = domainTotals.map((cap, i) => {
      if (completed[i]) return cap;
      if (formal) {
        const value = i < 3 ? results[i].count : reading;
        if (value <= 0 || (i === 3 && reading < 10)) return 0;
        return Math.min(cap - 1, Math.max(1, Math.floor((value / targets[i]) * cap)));
      }
      if (i === 0) return Math.min(cap - 1, results[0].count);
      if (i === 1) return Math.min(cap - 1, results[1].count * 3);
      if (i === 2) return Math.min(cap - 1, results[2].count * 2);
      return reading < 5 ? 0 : Math.min(cap - 1, Math.max(1, Math.floor((reading / demoReading) * cap)));
    });
    const litCount = domainLit.reduce((sum, n) => sum + n, 0);
    return {totalPieces: 34, domainTotals, domainLit, litCount};
  }

  function activitySeries(range = "14d") {
    const data = read();
    const days = data.activity.days || {};
    const hours = data.activity.hours || {};
    const todayKey = localDateKey();
    const recordedDayCount = Object.values(days).reduce((sum, item) => sum + (Number(item?.total) || 0), 0);
    const legacyCounts = {
      foundation: Object.keys(data.answers.foundation || {}).length,
      application: Object.keys(data.answers.application || {}).length,
      extension: Object.keys(data.answers.extension || {}).length
    };
    const legacyTotal = legacyCounts.foundation + legacyCounts.application + legacyCounts.extension;
    const useLegacyFallback = recordedDayCount === 0 && legacyTotal > 0;

    let points = [];
    if (range === "24h") {
      const todayHours = hours[todayKey] || {};
      const currentHour = new Date().getHours();
      for (let h = 0; h < 24; h++) {
        const hh = String(h).padStart(2, "0");
        let count = Number(todayHours[String(h)]) || 0;
        if (useLegacyFallback && h === currentHour) count = legacyTotal;
        points.push({
          key: `${todayKey}:${hh}`,
          label: `${hh}:00—${hh}:59`,
          shortLabel: h % 4 === 0 || h === 23 ? `${hh}时` : "",
          total: count,
          breakdown: {total: count}
        });
      }
    } else {
      const span = range === "30d" ? 30 : 14;
      for (let offset = -(span - 1); offset <= 0; offset++) {
        const dateKey = shiftDateKey(offset);
        const [, mm, dd] = dateKey.split("-");
        const raw = days[dateKey] || {};
        const fallback = useLegacyFallback && offset === 0;
        const total = fallback ? legacyTotal : (Number(raw.total) || 0);
        const breakdown = fallback
          ? {total, foundation: legacyCounts.foundation, application: legacyCounts.application, extension: legacyCounts.extension, reading: 0, practice: 0}
          : {
              total,
              foundation: Number(raw.foundation) || 0,
              application: Number(raw.application) || 0,
              extension: Number(raw.extension) || 0,
              reading: Number(raw.reading) || 0,
              practice: Number(raw.practice) || 0
            };
        const idxFromStart = offset + span - 1;
        const showTick = span === 14
          ? (offset === 0 || (idxFromStart % 3 === 0 && offset <= -3))
          : (offset === 0 || (idxFromStart % 6 === 0 && offset <= -4));
        points.push({
          key: dateKey,
          label: offset === 0 ? `${Number(mm)}月${Number(dd)}日（今日）` : `${Number(mm)}月${Number(dd)}日`,
          shortLabel: offset === 0 ? "今日" : (showTick ? `${Number(mm)}/${Number(dd)}` : ""),
          total,
          breakdown
        });
      }
    }

    const totalCount = points.reduce((sum, p) => sum + p.total, 0);
    const peakPoint = points.reduce((best, p) => (p.total > best.total ? p : best), points[0] || {total: 0, label: "-"});
    const activeDays = Object.entries(days).filter(([, v]) => (Number(v?.total) || 0) > 0).length || (useLegacyFallback ? 1 : 0);

    let streak = 0;
    const todayTotal = (Number(days[todayKey]?.total) || 0) + (useLegacyFallback ? legacyTotal : 0);
    let cursor = todayTotal > 0 ? 0 : -1;
    while (cursor >= -89) {
      const k = shiftDateKey(cursor);
      const val = (Number(days[k]?.total) || 0) + (cursor === 0 && useLegacyFallback ? legacyTotal : 0);
      if (val > 0) {
        streak++;
        cursor--;
      } else {
        break;
      }
    }

    return {
      range,
      points,
      totalCount,
      peak: peakPoint.total,
      peakLabel: peakPoint.label,
      activeDays,
      streak,
      hasRealData: totalCount > 0 || recordedDayCount > 0 || legacyTotal > 0
    };
  }

  function reviewMarkup(position, assessment, buttonClass) {
    return `<div class="tax-self-review" role="group" aria-label="对照解析后自评">
      <span>对照解析后自评</span>
      ${[[true, "已掌握"], [false, "待复习"]].map(([result, label]) =>
        `<button type="button" class="${buttonClass}" data-tax-review="${result}" data-position="${position}"
          aria-pressed="${assessment === result}">${label}</button>`).join("")}
    </div>`;
  }

  return {
    key, snapshot, moduleStats, puzzleStats, activitySeries, answer, reviewMarkup,
    getSeenUnlocks(formalFlag) {
      const mode = formalFlag ? "formal" : "demo";
      return [...(read().seenUnlocks?.[mode] || [])];
    },
    markUnlocksSeen(adcodes, formalFlag) {
      const mode = formalFlag ? "formal" : "demo";
      const list = Array.isArray(adcodes) ? adcodes.filter(x => typeof x === "string") : [];
      if (!list.length) return;
      write(data => {
        if (!data.seenUnlocks) data.seenUnlocks = {demo: [], formal: []};
        const merged = new Set([...(data.seenUnlocks[mode] || []), ...list]);
        data.seenUnlocks[mode] = [...merged];
      }, false);
    },
    recordActivity(kind, count = 1, notify = true) {
      write(data => { logActivity(data, kind, count); }, notify);
    },
    result(name, id) { return read().answers[name][id]?.result; },
    setFormal(formal) { write(data => { data.formal = formal; }); },
    passFoundation() { write(data => { data.passed.foundation = true; logActivity(data, "foundation", 1); }); },
    addReading(seconds, notify) {
      write(data => {
        data.reading += seconds;
        if (!data.activity) data.activity = {days: {}, hours: {}, readingCarry: 0};
        data.activity.readingCarry = (Number(data.activity.readingCarry) || 0) + seconds;
        if (data.activity.readingCarry >= 15) {
          const ticks = Math.floor(data.activity.readingCarry / 15);
          data.activity.readingCarry %= 15;
          logActivity(data, "reading", ticks);
        }
      }, notify);
    }
  };
})();
