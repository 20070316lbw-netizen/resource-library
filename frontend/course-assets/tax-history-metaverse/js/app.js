(function () {
  const WORLD = window.TAX_META.world;
  const SCENES = window.TAX_META.scenes;
  const SIMS = window.TAX_META.simulations;
  const SZJ = window.TAX_META.sanzijing;

  const STORAGE_KEY = "tax_history_metaverse_v1";

  const state = {
    personaId: "scholar",
    currentRealmId: null, // null = 全景长卷模式
    currentHotspotId: null,
    activeMilestoneId: "stage-4",
    veinsVisible: true,
    dockCollapsed: false,
    defaultIdeologyOpen: false,
    collectedSeals: new Set(),
    workshopId: "butterfly",
    worldTransform: { x: 0, y: 0, scale: 0.72, fitScale: 0.72 },
    avatarPos: { x: 52.5, y: 62.5 }
  };

  /* ---------------- 持久化存储 (兼容 file:// 严格限制) ---------------- */
  function loadProgress() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.collectedSeals)) {
        state.collectedSeals = new Set(parsed.collectedSeals);
      }
      if (typeof parsed.personaId === "string") {
        state.personaId = parsed.personaId;
      }
      if (typeof parsed.defaultIdeologyOpen === "boolean") {
        state.defaultIdeologyOpen = parsed.defaultIdeologyOpen;
      }
    } catch (e) {
      // 忽略本地隐私沙箱禁止 localStorage 读写
    }
  }

  function saveProgress() {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          collectedSeals: Array.from(state.collectedSeals),
          personaId: state.personaId,
          defaultIdeologyOpen: state.defaultIdeologyOpen
        })
      );
    } catch (e) {
      // ignore
    }
  }

  function getTotalHotspotCount() {
    return Object.values(SCENES).reduce((acc, list) => acc + list.length, 0);
  }

  /* ----------------  DOM 引用 ---------------- */
  const els = {};

  function cacheElements() {
    [
      "intro-overlay",
      "btn-start-world",
      "brand-home",
      "hud-crumb",
      "btn-back-world",
      "persona-bar",
      "btn-open-workshops",
      "btn-open-szj",
      "btn-toggle-ideology",
      "btn-open-search",
      "btn-open-seals",
      "seal-counter",
      "world-stage",
      "ambient-canvas",
      "scroll-viewport",
      "scroll-canvas",
      "veins-overlay",
      "world-avatar",
      "avatar-bubble",
      "avatar-token",
      "world-pins-layer",
      "minimap-box",
      "minimap-rect",
      "btn-zoom-in",
      "btn-zoom-out",
      "btn-zoom-reset",
      "timeline-dock",
      "btn-toggle-dock",
      "toggle-veins-cb",
      "dock-active-info",
      "milestones-track",
      "vein-meters",
      "scene-stage",
      "scene-prev",
      "scene-next",
      "scene-idx-badge",
      "scene-h1",
      "scene-meta-tag",
      "scene-progress-pill",
      "scene-open-ws",
      "scene-image",
      "scene-hotspots-layer",
      "scene-bottom-summary",
      "knowledge-drawer",
      "drawer-source",
      "drawer-title",
      "drawer-seal-stamp",
      "drawer-close",
      "drawer-body",
      "drawer-footer",
      "workshop-modal",
      "workshop-close",
      "workshop-switcher",
      "workshop-body",
      "seals-modal",
      "seals-close",
      "seals-summary-head",
      "seals-body",
      "btn-reset-seals",
      "search-modal",
      "search-close",
      "search-input",
      "search-results"
    ].forEach((id) => {
      els[id] = document.getElementById(id);
    });
  }

  /* ---------------- 漫游化身切换 ---------------- */
  function renderPersonaBar() {
    els["persona-bar"].innerHTML = WORLD.personas
      .map(
        (p) => `
      <button class="persona-pill ${p.id === state.personaId ? "is-active" : ""}" data-persona-id="${p.id}" title="${p.desc}">
        <span class="persona-char" style="background:${p.color}">${p.avatarChar}</span>
        <span>${p.name}</span>
      </button>
    `
      )
      .join("");

    els["persona-bar"].querySelectorAll("[data-persona-id]").forEach((btn) => {
      btn.addEventListener("click", function () {
        setPersona(this.getAttribute("data-persona-id"));
      });
    });

    updateAvatarVisual();
  }

  function setPersona(pid) {
    state.personaId = pid;
    saveProgress();
    renderPersonaBar();
    // 若知识抽屉正开启，实时刷新其中化身所见段落
    if (state.currentRealmId && state.currentHotspotId) {
      const hs = (SCENES[state.currentRealmId] || []).find((x) => x.id === state.currentHotspotId);
      if (hs) renderDrawer(hs, false);
    }
  }

  function updateAvatarVisual() {
    const p = WORLD.personas.find((x) => x.id === state.personaId) || WORLD.personas[0];
    els["avatar-token"].textContent = p.avatarChar;
    els["avatar-token"].style.background = p.color;
    els["avatar-bubble"].textContent = `${p.name} · 漫游长卷中`;
    els["world-avatar"].style.left = state.avatarPos.x + "%";
    els["world-avatar"].style.top = state.avatarPos.y + "%";
  }

  /* ---------------- 全景长卷缩放、拖拽、小地图 ---------------- */
  function computeFitScale() {
    const rect = els["scroll-viewport"].getBoundingClientRect();
    const dockReserve = state.dockCollapsed ? 54 : 138;
    const availH = Math.max(260, rect.height - dockReserve);
    const availW = Math.max(320, rect.width - 16);
    return Math.min(availW / 1600, availH / 900);
  }

  function applyWorldTransform(centerIfFit) {
    const t = state.worldTransform;
    const rect = els["scroll-viewport"].getBoundingClientRect();
    const scaledW = 1600 * t.scale;
    const scaledH = 900 * t.scale;

    if (centerIfFit) {
      const dockReserve = state.dockCollapsed ? 48 : 126;
      t.x = (rect.width - scaledW) / 2;
      t.y = Math.max(8, (rect.height - dockReserve - scaledH) / 2);
    } else {
      const minX = Math.min(rect.width - scaledW - 24, 0);
      const maxX = Math.max(24, rect.width - scaledW);
      const minY = Math.min(rect.height - scaledH - 80, 0);
      const maxY = Math.max(12, (rect.height - scaledH) / 2 + 60);
      if (scaledW <= rect.width) {
        t.x = (rect.width - scaledW) / 2;
      } else {
        t.x = Math.max(rect.width - scaledW - 12, Math.min(12, t.x));
      }
      if (scaledH <= rect.height - 80) {
        t.y = Math.max(8, (rect.height - (state.dockCollapsed ? 48 : 126) - scaledH) / 2);
      } else {
        t.y = Math.max(rect.height - scaledH - 40, Math.min(16, t.y));
      }
      void minX; void maxX; void minY; void maxY;
    }

    els["scroll-canvas"].style.transform = `translate3d(${t.x.toFixed(1)}px, ${t.y.toFixed(1)}px, 0) scale(${t.scale})`;
    updateMinimap();
  }

  function fitWorldToViewport() {
    const fit = computeFitScale();
    state.worldTransform.fitScale = fit;
    state.worldTransform.scale = fit;
    applyWorldTransform(true);
  }

  function zoomAroundCenter(factor) {
    const rect = els["scroll-viewport"].getBoundingClientRect();
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    zoomAtPoint(cx, cy, factor);
  }

  function zoomAtPoint(vx, vy, factor) {
    const t = state.worldTransform;
    const oldScale = t.scale;
    const minS = Math.max(0.35, t.fitScale * 0.9);
    const maxS = 2.6;
    const newScale = Math.max(minS, Math.min(maxS, oldScale * factor));
    const ratio = newScale / oldScale;
    t.x = vx - (vx - t.x) * ratio;
    t.y = vy - (vy - t.y) * ratio;
    t.scale = newScale;
    applyWorldTransform(false);
  }

  function updateMinimap() {
    const vp = els["scroll-viewport"].getBoundingClientRect();
    const mm = els["minimap-box"].getBoundingClientRect();
    if (!vp.width || !mm.width) return;

    const t = state.worldTransform;
    const worldX = -t.x / t.scale;
    const worldY = -t.y / t.scale;
    const viewW = vp.width / t.scale;
    const viewH = vp.height / t.scale;

    const rx = Math.max(0, (worldX / 1600) * mm.width);
    const ry = Math.max(0, (worldY / 900) * mm.height);
    const rw = Math.min(mm.width, (viewW / 1600) * mm.width);
    const rh = Math.min(mm.height, (viewH / 900) * mm.height);

    els["minimap-rect"].style.left = rx.toFixed(1) + "px";
    els["minimap-rect"].style.top = ry.toFixed(1) + "px";
    els["minimap-rect"].style.width = rw.toFixed(1) + "px";
    els["minimap-rect"].style.height = rh.toFixed(1) + "px";
  }

  function bindWorldPanZoom() {
    let isDragging = false;
    let startX = 0;
    let startY = 0;
    let origX = 0;
    let origY = 0;
    let dragDistance = 0;

    els["scroll-viewport"].addEventListener("pointerdown", function (e) {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      isDragging = true;
      dragDistance = 0;
      startX = e.clientX;
      startY = e.clientY;
      origX = state.worldTransform.x;
      origY = state.worldTransform.y;
    });

    window.addEventListener("pointermove", function (e) {
      if (!isDragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      dragDistance = Math.hypot(dx, dy);
      state.worldTransform.x = origX + dx;
      state.worldTransform.y = origY + dy;
      applyWorldTransform(false);
    });

    window.addEventListener("pointerup", function () {
      isDragging = false;
    });

    els["scroll-viewport"].addEventListener(
      "wheel",
      function (e) {
        e.preventDefault();
        const rect = els["scroll-viewport"].getBoundingClientRect();
        const vx = e.clientX - rect.left;
        const vy = e.clientY - rect.top;
        const factor = e.deltaY < 0 ? 1.12 : 0.89;
        zoomAtPoint(vx, vy, factor);
      },
      { passive: false }
    );

    els["minimap-box"].addEventListener("click", function (e) {
      const mm = this.getBoundingClientRect();
      const vp = els["scroll-viewport"].getBoundingClientRect();
      const px = (e.clientX - mm.left) / mm.width;
      const py = (e.clientY - mm.top) / mm.height;
      state.worldTransform.x = vp.width / 2 - px * 1600 * state.worldTransform.scale;
      state.worldTransform.y = vp.height / 2 - py * 900 * state.worldTransform.scale;
      applyWorldTransform(false);
    });

    els["btn-zoom-in"].addEventListener("click", () => zoomAroundCenter(1.22));
    els["btn-zoom-out"].addEventListener("click", () => zoomAroundCenter(0.82));
    els["btn-zoom-reset"].addEventListener("click", () => fitWorldToViewport());

    // 返回判定供锚点点击防误触
    return () => dragDistance < 8;
  }

  /* ---------------- 渲染三条脉络 SVG 流光与七大画境标牌 ---------------- */
  function renderVeinsOverlay() {
    const pts = WORLD.realms.map((r) => ({ x: r.x * 10, y: r.y * 5.625 }));
    function buildCurve(offsetY) {
      let d = `M${pts[0].x},${(pts[0].y + offsetY).toFixed(1)}`;
      for (let i = 1; i < pts.length; i++) {
        const p0 = pts[i - 1];
        const p1 = pts[i];
        const cx = ((p0.x + p1.x) / 2).toFixed(1);
        d += ` C${cx},${(p0.y + offsetY).toFixed(1)} ${cx},${(p1.y + offsetY).toFixed(1)} ${p1.x},${(p1.y + offsetY).toFixed(1)}`;
      }
      return d;
    }

    const veins = WORLD.macroFramework.veins;
    const offsets = [-12, 0, 12];
    els["veins-overlay"].innerHTML = veins
      .map(
        (v, idx) => `
      <path class="vein-path is-animated"
            d="${buildCurve(offsets[idx])}"
            stroke="${v.color}"
            stroke-width="${idx === 0 ? 4.2 : 3.2}"
            stroke-dasharray="${idx === 0 ? "18 8" : idx === 1 ? "12 10" : "6 8"}"
            opacity="0.88"/>
    `
      )
      .join("");
    els["veins-overlay"].classList.toggle("is-hidden", !state.veinsVisible);
  }

  function renderWorldRealms(isClickClean) {
    const ms = WORLD.macroFramework.timeline.find((m) => m.id === state.activeMilestoneId);
    const hlRealm = ms ? ms.realmId : null;

    els["world-pins-layer"].innerHTML = WORLD.realms
      .map((r) => {
        const hsList = SCENES[r.id] || [];
        const doneCount = hsList.filter((h) => state.collectedSeals.has(h.id)).length;
        const flipDown = r.y < 32 ? "flip-down" : "";
        const isHl = r.id === hlRealm ? "is-highlighted" : "";
        return `
        <button class="realm-pin ${flipDown} ${isHl}" style="left:${r.x}%;top:${r.y}%;" data-realm-enter="${r.id}">
          <span class="pin-ring"></span>
          <span class="pin-plaque">
            <span class="idx">${r.indexLabel}</span>
            <span>${r.title.split("：")[0]}</span>
            <span class="prog">${doneCount}/${hsList.length}</span>
          </span>
          <div class="pin-tooltip">
            <div class="tt-top"><span>${r.books}</span><span>${r.eraLabel}</span></div>
            <div class="tt-title">${r.indexLabel} · ${r.title}</div>
            <div class="tt-desc">${r.summary}</div>
          </div>
        </button>
      `;
      })
      .join("");

    els["world-pins-layer"].querySelectorAll("[data-realm-enter]").forEach((btn) => {
      btn.addEventListener("click", function () {
        if (isClickClean && !isClickClean()) return;
        const rid = this.getAttribute("data-realm-enter");
        const realm = WORLD.realms.find((x) => x.id === rid);
        if (realm) {
          state.avatarPos = { x: realm.x, y: realm.y };
          updateAvatarVisual();
          setTimeout(() => openScene(rid), 260);
        }
      });
    });
  }

  /* ---------------- 底部五阶段四节点时空长河 Dock ---------------- */
  function renderTimelineDock() {
    const timeline = WORLD.macroFramework.timeline;
    const veins = WORLD.macroFramework.veins;
    const active = timeline.find((m) => m.id === state.activeMilestoneId) || timeline[6];

    els["dock-active-info"].textContent = `${active.label}：${active.title}（${active.span}） · ${active.landSystem}`;

    els["milestones-track"].innerHTML = timeline
      .map(
        (m) => `
      <button class="ms-chip ${m.kind === "node" ? "is-node" : ""} ${m.id === active.id ? "is-active" : ""}" data-ms-id="${m.id}" title="${m.summary}">
        <small>${m.label}</small>
        <span>${m.title}</span>
      </button>
    `
      )
      .join("");

    els["vein-meters"].innerHTML = veins
      .map((v) => {
        const val = active.scores[v.id];
        return `
        <div class="vm-row">
          <span>${v.fromTo}</span>
          <div class="vm-bar"><div class="vm-fill" style="width:${val}%;background:${v.color}"></div></div>
          <strong>${val}%</strong>
        </div>
      `;
      })
      .join("");

    els["milestones-track"].querySelectorAll("[data-ms-id]").forEach((btn) => {
      btn.addEventListener("click", function () {
        state.activeMilestoneId = this.getAttribute("data-ms-id");
        const item = timeline.find((x) => x.id === state.activeMilestoneId);
        if (item) {
          const realm = WORLD.realms.find((r) => r.id === item.realmId);
          if (realm) {
            state.avatarPos = { x: realm.x, y: realm.y };
            updateAvatarVisual();
          }
        }
        renderTimelineDock();
        renderWorldRealms(null);
      });
    });
  }

  /* ---------------- Layer 2 实景画境视图 ---------------- */
  function openScene(realmId, targetHotspotId) {
    const realm = WORLD.realms.find((r) => r.id === realmId);
    if (!realm) return;
    state.currentRealmId = realmId;
    state.currentHotspotId = null;

    els["scene-idx-badge"].textContent = realm.indexLabel;
    els["scene-h1"].textContent = realm.title;
    els["scene-meta-tag"].textContent = `${realm.books} · ${realm.eraLabel} · ${realm.subtitle}`;
    els["scene-bottom-summary"].textContent = realm.summary;
    els["scene-image"].src = realm.art;
    els["scene-image"].alt = realm.title;

    els["hud-crumb"].textContent = `${realm.indexLabel} · ${realm.title.split("：")[0]}`;
    els["btn-back-world"].classList.remove("hidden");
    els["world-stage"].classList.add("hidden");
    els["scene-stage"].classList.add("is-open");

    renderSceneHotspots();

    if (targetHotspotId) {
      const hs = (SCENES[realmId] || []).find((h) => h.id === targetHotspotId);
      if (hs) openHotspot(hs.id);
    } else {
      closeDrawer();
    }
  }

  function returnToWorld() {
    state.currentRealmId = null;
    closeDrawer();
    els["scene-stage"].classList.remove("is-open");
    els["world-stage"].classList.remove("hidden");
    els["btn-back-world"].classList.add("hidden");
    els["hud-crumb"].textContent = "万里税脉全景";
    fitWorldToViewport();
    renderWorldRealms(null);
  }

  function renderSceneHotspots() {
    const list = SCENES[state.currentRealmId] || [];
    const done = list.filter((h) => state.collectedSeals.has(h.id)).length;
    els["scene-progress-pill"].textContent = `本境已采 ${done}/${list.length} 印`;

    els["scene-hotspots-layer"].innerHTML = list
      .map((hs) => {
        const typeCls = hs.type === "workshop" ? "type-workshop" : hs.badge === "双书对话" ? "type-dialogue" : "type-lore";
        const chipTxt = hs.type === "workshop" ? "推演" : hs.badge === "双书对话" ? "双书" : "史实";
        const iconTxt = hs.type === "workshop" ? "⚙" : hs.badge === "双书对话" ? "双" : "碑";
        const isVisited = state.collectedSeals.has(hs.id);
        const isActive = state.currentHotspotId === hs.id;

        const labelTxt = hs.pinLabel || hs.title.replace(/^【.*?】/, "").split("：")[0];

        return `
        <button class="hotspot-pin ${typeCls} ${isActive ? "is-active" : ""}" style="left:${hs.x}%;top:${hs.y}%;" data-hs-id="${hs.id}">
          <span class="hs-orb">${iconTxt}</span>
          <span class="hs-tag">
            <span class="kind-chip">${chipTxt}</span>
            <span>${labelTxt}</span>
            ${isVisited ? `<span class="hs-visited-dot" title="已收此印">✓</span>` : ""}
          </span>
        </button>
      `;
      })
      .join("");

    els["scene-hotspots-layer"].querySelectorAll("[data-hs-id]").forEach((btn) => {
      btn.addEventListener("click", function () {
        openHotspot(this.getAttribute("data-hs-id"));
      });
    });
  }

  function stepRealm(delta) {
    if (!state.currentRealmId) return;
    const idx = WORLD.realms.findIndex((r) => r.id === state.currentRealmId);
    const nextIdx = (idx + delta + WORLD.realms.length) % WORLD.realms.length;
    openScene(WORLD.realms[nextIdx].id);
  }

  /* ---------------- Layer 3 宣纸古籍知识抽屉 ---------------- */
  function openHotspot(hotspotId) {
    const list = SCENES[state.currentRealmId] || [];
    const hs = list.find((x) => x.id === hotspotId);
    if (!hs) return;

    const isNewlyCollected = !state.collectedSeals.has(hs.id);
    state.currentHotspotId = hs.id;
    state.collectedSeals.add(hs.id);
    saveProgress();
    updateSealBadge();
    renderSceneHotspots();
    renderDrawer(hs, isNewlyCollected);
    els["knowledge-drawer"].classList.add("is-open");
  }

  function closeDrawer() {
    state.currentHotspotId = null;
    els["knowledge-drawer"].classList.remove("is-open");
    if (state.currentRealmId) renderSceneHotspots();
  }

  function renderDrawer(hs, playStampAnim) {
    const p = WORLD.personas.find((x) => x.id === state.personaId) || WORLD.personas[0];

    els["drawer-source"].textContent = `${hs.badge} ｜ ${hs.source}`;
    els["drawer-title"].textContent = hs.title;

    // 4字朱砂印文分两竖行排印
    const chars = hs.seal.split("");
    els["drawer-seal-stamp"].innerHTML = chars.map((c) => `<span>${c}</span>`).join("");
    els["drawer-seal-stamp"].classList.remove("is-stamping");
    if (playStampAnim) {
      void els["drawer-seal-stamp"].offsetWidth;
      els["drawer-seal-stamp"].classList.add("is-stamping");
    }

    const dialogueHtml = hs.dialogue
      ? `
      <div class="dialogue-card">
        <div class="dialogue-head">双书对话 · 宏观通史（《中国税史品读》） × 区域实态（《在国家与社会之间》）</div>
        <div class="dialogue-cols">
          <div class="dlg-col"><strong>《中国税史品读》宏观通史</strong>${hs.dialogue.book2Macro}</div>
          <div class="dlg-col"><strong>《在国家与社会之间》区域实态</strong>${hs.dialogue.book1Micro}</div>
        </div>
      </div>
    `
      : "";

    const ideology = hs.modernIdeology;
    const isIdOpen = state.defaultIdeologyOpen;
    const ideologyHtml = `
      <div class="ideology-accordion ${isIdOpen ? "is-open" : ""}" id="drawer-ideology-box">
        <button type="button" class="ideology-summary" id="drawer-ideology-trigger" aria-expanded="${isIdOpen ? "true" : "false"}">
          <span class="badge-red">古今税制 / 课程思政对照</span>
          <span class="id-link-title">${ideology.modernLinkTitle}</span>
          <span class="chev">▼</span>
        </button>
        <div class="ideology-body ${isIdOpen ? "" : "hidden"}" id="drawer-ideology-body">
          <div class="ideology-block"><strong>现行税法与财政对照：</strong>${ideology.taxLawParallel}</div>
          <div class="ideology-block"><strong>课程思政育人落点：</strong>${ideology.ideologyTheme}</div>
        </div>
      </div>
    `;

    els["drawer-body"].innerHTML = `
      <p class="drawer-lead">${hs.summary}</p>
      ${hs.sections
        .map(
          (s) => `
        <div class="lore-section">
          <h4>${s.heading}</h4>
          <p>${s.body}</p>
        </div>
      `
        )
        .join("")}
      <blockquote class="quote-scroll-card">
        <p>${hs.primaryQuote.text}</p>
        <footer>—— ${hs.primaryQuote.ref}</footer>
      </blockquote>
      ${dialogueHtml}
      <div class="persona-note-card">
        <div class="pn-head">
          <span class="pn-title">【化身所见 · ${p.name}（${p.tag}）】</span>
          <div class="pn-mini-switch">
            ${WORLD.personas
              .map(
                (item) => `
              <button class="pn-mini-btn ${item.id === state.personaId ? "is-active" : ""}" data-pn-switch="${item.id}" title="${item.name}">${item.avatarChar}</button>
            `
              )
              .join("")}
          </div>
        </div>
        <p>${hs.personaNotes[state.personaId] || ""}</p>
      </div>
      ${ideologyHtml}
    `;

    els["drawer-body"].querySelectorAll("[data-pn-switch]").forEach((b) => {
      b.addEventListener("click", function () {
        setPersona(this.getAttribute("data-pn-switch"));
      });
    });

    const idTrigger = document.getElementById("drawer-ideology-trigger");
    const idBox = document.getElementById("drawer-ideology-box");
    const idBody = document.getElementById("drawer-ideology-body");
    if (idTrigger && idBox && idBody) {
      idTrigger.addEventListener("click", function () {
        const nextOpen = !idBox.classList.contains("is-open");
        idBox.classList.toggle("is-open", nextOpen);
        idBody.classList.toggle("hidden", !nextOpen);
        idTrigger.setAttribute("aria-expanded", nextOpen ? "true" : "false");
      });
    }

    // 底部按钮：工坊入口 + 下一知识点
    const list = SCENES[state.currentRealmId] || [];
    const curIdx = list.findIndex((x) => x.id === hs.id);
    const nextHs = list[(curIdx + 1) % list.length];
    const wsInfo = hs.workshopId ? SIMS.list.find((w) => w.id === hs.workshopId) : null;

    els["drawer-footer"].innerHTML = `
      <div>
        ${wsInfo ? `<button class="btn-seal-sm" id="drawer-open-ws-btn">开启「${wsInfo.title}」</button>` : `<span style="font-size:12px;color:#5D6769;">已自动收入「${hs.seal}」印章</span>`}
      </div>
      <button class="btn-azurite" id="drawer-next-hs-btn">下一处（${curIdx + 1}/${list.length}）➔</button>
    `;

    const wsBtn = document.getElementById("drawer-open-ws-btn");
    if (wsBtn && wsInfo) {
      wsBtn.addEventListener("click", () => openWorkshop(wsInfo.id));
    }
    document.getElementById("drawer-next-hs-btn").addEventListener("click", () => {
      if (nextHs) openHotspot(nextHs.id);
    });
  }

  /* ---------------- 推演工坊弹窗 ---------------- */
  function openWorkshop(workshopId, options) {
    state.workshopId = workshopId || SIMS.list[0].id;
    els["workshop-switcher"].innerHTML = SIMS.list
      .map(
        (w) => `
      <button class="ws-switch-btn ${w.id === state.workshopId ? "is-active" : ""}" data-ws-id="${w.id}">
        ${w.title}
      </button>
    `
      )
      .join("");

    els["workshop-switcher"].querySelectorAll("[data-ws-id]").forEach((btn) => {
      btn.addEventListener("click", function () {
        openWorkshop(this.getAttribute("data-ws-id"));
      });
    });

    SIMS.render(
      state.workshopId,
      els["workshop-body"],
      {
        goToRealm: function (rid) {
          openScene(rid);
        },
        closeWorkshop: closeWorkshop
      },
      options
    );

    els["workshop-modal"].classList.remove("hidden");
  }

  function closeWorkshop() {
    SIMS.stopSpeech();
    els["workshop-modal"].classList.add("hidden");
  }

  /* ---------------- 游历印谱弹窗 ---------------- */
  function updateSealBadge() {
    const total = getTotalHotspotCount();
    els["seal-counter"].textContent = `${state.collectedSeals.size}/${total}`;
  }

  function openSealsModal() {
    const total = getTotalHotspotCount();
    const collected = state.collectedSeals.size;
    const pct = total ? Math.round((collected / total) * 100) : 0;

    els["seals-summary-head"].innerHTML = `已收集 <strong>${collected} / ${total}</strong> 枚朱砂知识印章（完成度 <strong>${pct}%</strong>）— 点击任意印章可飞跃对应实景画境`;

    els["seals-body"].innerHTML = WORLD.realms
      .map((r) => {
        const list = SCENES[r.id] || [];
        const rDone = list.filter((h) => state.collectedSeals.has(h.id)).length;
        return `
        <div class="seal-realm-group">
          <h4>${r.indexLabel} · ${r.title}（${rDone}/${list.length}）</h4>
          <div class="seal-album-grid">
            ${list
              .map((hs) => {
                const ok = state.collectedSeals.has(hs.id);
                const chars = hs.seal.split("").map((c) => `<span>${c}</span>`).join("");
                return `
                <button class="seal-album-item ${ok ? "is-collected" : ""}" data-jump-r="${r.id}" data-jump-h="${hs.id}">
                  <div class="seal-mini-chop">${chars}</div>
                  <div class="seal-item-info">
                    <strong>${hs.title.replace(/^【.*?】/, "")}</strong>
                    <span>${ok ? "已采印 ✓" : "待探访"} · ${hs.badge}</span>
                  </div>
                </button>
              `;
              })
              .join("")}
          </div>
        </div>
      `;
      })
      .join("");

    els["seals-body"].querySelectorAll("[data-jump-r]").forEach((btn) => {
      btn.addEventListener("click", function () {
        const rid = this.getAttribute("data-jump-r");
        const hid = this.getAttribute("data-jump-h");
        els["seals-modal"].classList.add("hidden");
        openScene(rid, hid);
      });
    });

    els["seals-modal"].classList.remove("hidden");
  }

  /* ---------------- 全文检索弹窗 ---------------- */
  function openSearchModal() {
    els["search-modal"].classList.remove("hidden");
    els["search-input"].focus();
    runSearch(els["search-input"].value);
  }

  function runSearch(query) {
    const q = (query || "").trim();
    if (!q) {
      els["search-results"].innerHTML = `<div class="empty-tip">输入关键词即可检索全部 7 大画境、31 处知识点、双书引文、古今税制对照及 154 句《中国税史三字经》（如：<code>一条鞭</code>、<code>图甲</code>、<code>沙湾</code>、<code>火耗</code>、<code>增值税法</code>、<code>非税论</code>）。</div>`;
      return;
    }

    const hits = [];

    // 1. 检索 31 知识点
    WORLD.realms.forEach((r) => {
      (SCENES[r.id] || []).forEach((hs) => {
        const hay = [
          hs.title,
          hs.summary,
          hs.source,
          hs.primaryQuote.text,
          hs.modernIdeology.modernLinkTitle,
          hs.modernIdeology.taxLawParallel,
          hs.modernIdeology.ideologyTheme,
          ...hs.sections.map((s) => s.heading + s.body)
        ].join(" ");
        if (hay.includes(q)) {
          hits.push({
            kind: "hotspot",
            realmId: r.id,
            hotspotId: hs.id,
            top: `${r.indexLabel} · ${r.title} ｜ ${hs.badge}`,
            title: hs.title,
            snippet: hs.summary
          });
        }
      });
    });

    // 2. 检索 154 句《中国税史三字经》
    SZJ.forEach((ch) => {
      const matchedVerses = ch.verses.filter((v) => v.text.includes(q));
      if (matchedVerses.length > 0 || ch.chapter.includes(q) || ch.note.includes(q)) {
        hits.push({
          kind: "szj",
          top: `《中国税史三字经》 ｜ ${ch.chapter} (${ch.era})`,
          title: matchedVerses.length ? matchedVerses[0].text : ch.chapter,
          snippet: ch.note
        });
      }
    });

    if (hits.length === 0) {
      els["search-results"].innerHTML = `<div class="empty-tip">未找到与“<strong>${q}</strong>”相关史料。请尝试“一条鞭”“摊丁”“里甲”“两税法”“农业税”等关键词。</div>`;
      return;
    }

    els["search-results"].innerHTML = hits
      .slice(0, 24)
      .map(
        (h, i) => `
      <button class="search-hit" data-hit-idx="${i}">
        <div class="sh-top">${h.top}</div>
        <div class="sh-title">${h.title}</div>
        <div class="sh-snippet">${h.snippet}</div>
      </button>
    `
      )
      .join("");

    els["search-results"].querySelectorAll("[data-hit-idx]").forEach((btn) => {
      btn.addEventListener("click", function () {
        const hit = hits[Number(this.getAttribute("data-hit-idx"))];
        els["search-modal"].classList.add("hidden");
        if (hit.kind === "hotspot") {
          openScene(hit.realmId, hit.hotspotId);
        } else {
          openWorkshop("sanzijing", { subTab: "szj" });
        }
      });
    });
  }

  /* ---------------- 环境青绿流云粒子动效 Canvas ---------------- */
  function startAmbientCanvas() {
    const canvas = els["ambient-canvas"];
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const particles = Array.from({ length: 28 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      r: 1.5 + (i % 4) * 1.1,
      vx: 0.00018 + Math.random() * 0.00028,
      vy: (Math.random() - 0.5) * 0.00012,
      gold: i % 3 === 0,
      alpha: 0.16 + Math.random() * 0.25
    }));

    function resize() {
      canvas.width = canvas.clientWidth || window.innerWidth;
      canvas.height = canvas.clientHeight || window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    function tick() {
      if (!document.hidden && !state.currentRealmId) {
        const w = canvas.width;
        const h = canvas.height;
        ctx.clearRect(0, 0, w, h);
        particles.forEach((p) => {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x > 1.03) p.x = -0.03;
          if (p.y > 1.03) p.y = -0.03;
          if (p.y < -0.03) p.y = 1.03;

          ctx.beginPath();
          ctx.arc(p.x * w, p.y * h, p.r, 0, Math.PI * 2);
          ctx.fillStyle = p.gold
            ? `rgba(198, 155, 75, ${p.alpha})`
            : `rgba(46, 125, 107, ${p.alpha * 0.7})`;
          ctx.fill();
        });
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* ---------------- 初始化入口 ---------------- */
  function init() {
    cacheElements();
    loadProgress();
    updateSealBadge();

    // 思政默认展开按钮同步
    els["btn-toggle-ideology"].classList.toggle("is-toggled", state.defaultIdeologyOpen);
    els["btn-toggle-ideology"].textContent = state.defaultIdeologyOpen ? "思政对照：已设默认展开" : "思政对照：默认折叠";

    renderPersonaBar();
    renderVeinsOverlay();
    const isClickClean = bindWorldPanZoom();
    renderWorldRealms(isClickClean);
    renderTimelineDock();
    fitWorldToViewport();
    startAmbientCanvas();

    window.addEventListener("resize", fitWorldToViewport);

    // 启幕卷轴按钮
    els["btn-start-world"].addEventListener("click", () => {
      els["intro-overlay"].classList.add("is-opening");
    });

    // 顶部栏事件
    els["brand-home"].addEventListener("click", returnToWorld);
    els["btn-back-world"].addEventListener("click", returnToWorld);
    els["btn-open-workshops"].addEventListener("click", () => {
      const currentRealm = WORLD.realms.find((r) => r.id === state.currentRealmId);
      openWorkshop(currentRealm ? currentRealm.workshopId : "butterfly");
    });
    els["btn-open-szj"].addEventListener("click", () => openWorkshop("sanzijing", { subTab: "szj" }));
    els["btn-toggle-ideology"].addEventListener("click", function () {
      state.defaultIdeologyOpen = !state.defaultIdeologyOpen;
      saveProgress();
      this.classList.toggle("is-toggled", state.defaultIdeologyOpen);
      this.textContent = state.defaultIdeologyOpen ? "思政对照：已设默认展开" : "思政对照：默认折叠";
      const box = document.getElementById("drawer-ideology-box");
      const trig = document.getElementById("drawer-ideology-trigger");
      const body = document.getElementById("drawer-ideology-body");
      if (box && trig && body) {
        box.classList.toggle("is-open", state.defaultIdeologyOpen);
        body.classList.toggle("hidden", !state.defaultIdeologyOpen);
        trig.setAttribute("aria-expanded", state.defaultIdeologyOpen ? "true" : "false");
      }
    });
    els["btn-open-seals"].addEventListener("click", openSealsModal);
    els["btn-open-search"].addEventListener("click", openSearchModal);

    // 底部时间轴折叠与脉络过滤开关
    els["btn-toggle-dock"].addEventListener("click", function () {
      state.dockCollapsed = !state.dockCollapsed;
      els["timeline-dock"].classList.toggle("is-collapsed", state.dockCollapsed);
      els["minimap-box"].classList.toggle("is-dock-collapsed", state.dockCollapsed);
      this.textContent = state.dockCollapsed ? "展开长河 ▲" : "收起长河 ▼";
      fitWorldToViewport();
    });

    els["toggle-veins-cb"].addEventListener("change", function () {
      state.veinsVisible = this.checked;
      els["veins-overlay"].classList.toggle("is-hidden", !state.veinsVisible);
    });

    // 实景导航事件
    els["scene-prev"].addEventListener("click", () => stepRealm(-1));
    els["scene-next"].addEventListener("click", () => stepRealm(1));
    els["scene-open-ws"].addEventListener("click", () => {
      const r = WORLD.realms.find((x) => x.id === state.currentRealmId);
      openWorkshop(r ? r.workshopId : "butterfly");
    });

    // 抽屉 & 弹窗关闭
    els["drawer-close"].addEventListener("click", closeDrawer);
    els["workshop-close"].addEventListener("click", closeWorkshop);
    els["workshop-modal"].addEventListener("click", (e) => {
      if (e.target === els["workshop-modal"]) closeWorkshop();
    });
    els["seals-close"].addEventListener("click", () => els["seals-modal"].classList.add("hidden"));
    els["seals-modal"].addEventListener("click", (e) => {
      if (e.target === els["seals-modal"]) els["seals-modal"].classList.add("hidden");
    });
    els["btn-reset-seals"].addEventListener("click", () => {
      if (window.confirm("确定清空已收集的全部朱砂印章并重新漫游吗？")) {
        state.collectedSeals.clear();
        saveProgress();
        updateSealBadge();
        openSealsModal();
        renderWorldRealms(null);
        if (state.currentRealmId) renderSceneHotspots();
      }
    });

    els["search-close"].addEventListener("click", () => els["search-modal"].classList.add("hidden"));
    els["search-modal"].addEventListener("click", (e) => {
      if (e.target === els["search-modal"]) els["search-modal"].classList.add("hidden");
    });
    els["search-input"].addEventListener("input", function () {
      runSearch(this.value);
    });

    // Esc & 左右键导航
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (!els["search-modal"].classList.contains("hidden")) {
          els["search-modal"].classList.add("hidden");
        } else if (!els["seals-modal"].classList.contains("hidden")) {
          els["seals-modal"].classList.add("hidden");
        } else if (!els["workshop-modal"].classList.contains("hidden")) {
          closeWorkshop();
        } else if (els["knowledge-drawer"].classList.contains("is-open")) {
          closeDrawer();
        } else if (state.currentRealmId) {
          returnToWorld();
        }
      } else if (state.currentRealmId && document.activeElement.tagName !== "INPUT") {
        if (e.key === "ArrowLeft") stepRealm(-1);
        if (e.key === "ArrowRight") stepRealm(1);
      }
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
