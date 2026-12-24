/* 统一「听知识点」新闻联播男声播报引擎
 * 优先使用真人质感神经语音（云扬·新闻联播男声 / 云健·浑厚播音男声 / 云希·清晰讲解男声），
 * 支持本地离线预生成 MP3 + 本地语音服务实时合成与缓存 + 浏览器兜底朗读。
 */
(function () {
  "use strict";

  if (window.__knowledgeAudioInitialized) return;
  window.__knowledgeAudioInitialized = true;

  var STORAGE_VOICE_KEY = "ka_neural_voice_v2";
  var STORAGE_RATE_KEY = "ka_preferred_rate_v2";
  var DEFAULT_NEURAL_VOICE = "zh-CN-YunyangNeural";
  var DEFAULT_RATE = 1.0;
  var RATES = [0.85, 1.0, 1.15, 1.3];
  var LOCAL_ORIGIN =
    window.location && (window.location.protocol === "http:" || window.location.protocol === "https:")
      ? window.location.origin
      : ["http:", "", "127.0.0.1:8765"].join("/");
  var LOCAL_TTS_API = LOCAL_ORIGIN + "/api/tts";

  var NEURAL_VOICES = [
    { id: "zh-CN-YunyangNeural", label: "【新闻联播男声】云扬（清晰洪亮稳重）" },
    { id: "zh-CN-YunjianNeural", label: "【浑厚播音男声】云健（大气沉稳）" },
    { id: "zh-CN-YunxiNeural", label: "【清晰讲解男声】云希（自然流畅）" }
  ];

  var state = {
    selectedVoice: safeGetStorage(STORAGE_VOICE_KEY) || DEFAULT_NEURAL_VOICE,
    rate: parseFloat(safeGetStorage(STORAGE_RATE_KEY)) || DEFAULT_RATE,
    isSpeaking: false,
    isLoading: false,
    usingCache: false,
    isPaused: false,
    mode: "none",
    currentTitle: "",
    currentButton: null,
    currentText: "",
    currentOfflineSrc: "",
    audioEl: null,
    objectUrl: "",
    abortController: null,
    chunks: [],
    chunkIndex: 0,
    playSessionId: 0,
    keepAliveTimer: null,
    playerEl: null,
    voiceSelectEl: null,
    titleEl: null,
    statusEl: null,
    pauseBtnEl: null,
    rateBtnEl: null,
    tipEl: null
  };

  if (!isFinite(state.rate) || state.rate < 0.7 || state.rate > 1.8) {
    state.rate = DEFAULT_RATE;
  }

  function safeGetStorage(key) {
    try {
      return window.localStorage ? window.localStorage.getItem(key) : "";
    } catch (e) {
      return "";
    }
  }

  function safeSetStorage(key, value) {
    try {
      if (window.localStorage) window.localStorage.setItem(key, String(value));
    } catch (e) {
      // ignore
    }
  }

  function isNeuralVoiceId(id) {
    return NEURAL_VOICES.some(function (v) {
      return v.id === id;
    });
  }

  function getNeuralVoiceLabel(id) {
    for (var i = 0; i < NEURAL_VOICES.length; i++) {
      if (NEURAL_VOICES[i].id === id) return NEURAL_VOICES[i].label;
    }
    return NEURAL_VOICES[0].label;
  }

  function cleanSpeechText(raw) {
    if (!raw) return "";
    return String(raw)
      .replace(/🔊\s*听知识点|🔊\s*听本页知识点|🔊\s*听当前知识点|🔊\s*听本节知识点|⏹\s*停止朗读|⏳\s*合成中…|⏸\s*暂停|▶\s*继续/g, " ")
      .replace(/展开阅读\s*\+?|收起\s*-?|报告\s*PDF\s*↗?|查看原文\s*↗?|进入专题\s*→?|打开\s*→?/g, " ")
      .replace(/\bhttps?:\/\/\S+/g, " ")
      .replace(/【\d+】/g, "")
      .replace(/[↗→←↓↑•·★☆◆◇■□●○▶▷▼▽🔊⏹⏸⏳]/gu, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function splitIntoChunks(text, maxLen) {
    maxLen = maxLen || 135;
    var cleaned = cleanSpeechText(text);
    if (!cleaned) return [];
    if (cleaned.length <= maxLen) return [cleaned];

    var rawParts = cleaned.split(/(?<=[。！？；\n!?])/);
    var chunks = [];
    var buffer = "";
    for (var i = 0; i < rawParts.length; i++) {
      var part = rawParts[i].trim();
      if (!part) continue;
      if ((buffer + " " + part).length > maxLen && buffer) {
        chunks.push(buffer);
        buffer = "";
      }
      while (part.length > maxLen) {
        var boundary = part.lastIndexOf(" ", maxLen);
        if (boundary < maxLen / 2) boundary = maxLen;
        if (/[\uD800-\uDBFF]/.test(part.charAt(boundary - 1))) boundary -= 1;
        chunks.push(part.slice(0, boundary));
        part = part.slice(boundary).trimStart();
      }
      buffer = buffer ? buffer + " " + part : part;
    }
    if (buffer) chunks.push(buffer);
    return chunks;
  }

  function extractTextFromElement(el) {
    if (!el) return "";
    var clone = el.cloneNode(true);
    var ignore = clone.querySelectorAll(
      "[data-ka-ignore], .ka-listen-btn, .ka-listen-bar, script, style, noscript, iframe, video, audio, svg, canvas, button, form, .pdf-link, .source-link, nav, .blindbox-result-links"
    );
    for (var i = 0; i < ignore.length; i++) {
      ignore[i].remove();
    }
    return cleanSpeechText(clone.innerText || clone.textContent || "");
  }

  function releaseAudio() {
    if (state.abortController) {
      try {
        state.abortController.abort();
      } catch (e) {
        // ignore
      }
      state.abortController = null;
    }
    if (state.audioEl) {
      try {
        state.audioEl.pause();
        state.audioEl.removeAttribute("src");
        state.audioEl.load();
      } catch (e) {
        // ignore
      }
    }
    if (state.objectUrl) {
      try {
        URL.revokeObjectURL(state.objectUrl);
      } catch (e) {
        // ignore
      }
      state.objectUrl = "";
    }
  }

  function stopSpeaking() {
    state.playSessionId += 1;
    state.isSpeaking = false;
    state.isLoading = false;
    state.isPaused = false;
    state.mode = "none";
    state.chunks = [];
    state.chunkIndex = 0;
    if (state.keepAliveTimer) {
      clearInterval(state.keepAliveTimer);
      state.keepAliveTimer = null;
    }
    releaseAudio();
    if ("speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {
        // ignore
      }
    }
    updateActiveButtonUI(null, false);
    updatePlayerUI();
  }

  function updateActiveButtonUI(activeBtn, isLoading) {
    if (state.currentButton && state.currentButton !== activeBtn) {
      state.currentButton.classList.remove("is-playing", "is-loading");
      state.currentButton.setAttribute("aria-pressed", "false");
      state.currentButton.textContent = state.currentButton.getAttribute("data-ka-label") || "🔊 听知识点";
    }
    state.currentButton = activeBtn || null;
    if (state.currentButton) {
      state.currentButton.classList.toggle("is-loading", !!isLoading);
      state.currentButton.classList.toggle("is-playing", !isLoading);
      state.currentButton.setAttribute("aria-pressed", "true");
      state.currentButton.textContent = isLoading
        ? (state.usingCache ? "⏳ 载入音频…" : "⏳ 合成中…")
        : "⏹ 停止朗读";
    }
  }

  function ensureAudioElement() {
    if (!state.audioEl) {
      state.audioEl = new Audio();
      state.audioEl.preload = "auto";
    }
    return state.audioEl;
  }

  function playAudioSrc(src, sessionId, onFail, onEnd) {
    if (sessionId !== state.playSessionId) return;
    var audio = ensureAudioElement();
    var failed = false;
    function handleFailure() {
      if (sessionId !== state.playSessionId || failed) return;
      failed = true;
      if (onFail) onFail();
    }
    audio.onended = function () {
      if (sessionId !== state.playSessionId) return;
      if (onEnd) onEnd();
      else stopSpeaking();
    };
    audio.onerror = handleFailure;
    audio.onplaying = function () {
      if (sessionId !== state.playSessionId) return;
      state.isLoading = false;
      state.isSpeaking = true;
      state.isPaused = false;
      state.mode = "audio";
      audio.playbackRate = state.rate;
      updateActiveButtonUI(state.currentButton, false);
      updatePlayerUI();
    };
    audio.src = src;
    audio.playbackRate = state.rate;
    var p = audio.play();
    if (p && typeof p.catch === "function") {
      p.catch(handleFailure);
    }
  }

  function requestLocalNeuralTts(text, voiceId, sessionId, onFail, onEnd) {
    if (sessionId !== state.playSessionId) return;
    var controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    state.abortController = controller;

    var fetchOpts = {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: text,
        voice: isNeuralVoiceId(voiceId) ? voiceId : DEFAULT_NEURAL_VOICE,
        rate: "+2%"
      })
    };
    if (controller) fetchOpts.signal = controller.signal;

    fetch(LOCAL_TTS_API, fetchOpts)
      .then(function (resp) {
        if (!resp.ok) throw new Error("HTTP " + resp.status);
        return resp.blob();
      })
      .then(function (blob) {
        if (sessionId !== state.playSessionId) return;
        if (!blob || blob.size < 512) throw new Error("empty audio");
        state.objectUrl = URL.createObjectURL(blob);
        playAudioSrc(state.objectUrl, sessionId, onFail, onEnd);
      })
      .catch(function () {
        if (sessionId !== state.playSessionId) return;
        if (onFail) onFail();
      });
  }

  function pickBestBrowserVoice() {
    if (!("speechSynthesis" in window)) return null;
    var voices = window.speechSynthesis.getVoices() || [];
    var zh = voices.filter(function (v) {
      var l = (v.lang || "").toLowerCase();
      return l.indexOf("zh") === 0 || l.indexOf("cmn") === 0;
    });
    if (!zh.length) return null;
    zh.sort(function (a, b) {
      var sa = /yunyang|yunjian|li-?mu|yu-?shu|binbin|male/i.test(a.name) ? 100 : (/zh[-_]cn/i.test(a.lang) ? 50 : 10);
      var sb = /yunyang|yunjian|li-?mu|yu-?shu|binbin|male/i.test(b.name) ? 100 : (/zh[-_]cn/i.test(b.lang) ? 50 : 10);
      if (/enhanced|premium|natural|online/i.test(a.name)) sa += 30;
      if (/enhanced|premium|natural|online/i.test(b.name)) sb += 30;
      return sb - sa;
    });
    return zh[0];
  }

  function fallbackBrowserSpeech(text, sessionId) {
    if (sessionId !== state.playSessionId) return;
    if (!("speechSynthesis" in window)) {
      stopSpeaking();
      return;
    }
    state.isLoading = false;
    state.isSpeaking = true;
    state.isPaused = false;
    state.mode = "speech";
    state.chunks = splitIntoChunks(text, 135);
    state.chunkIndex = 0;
    updateActiveButtonUI(state.currentButton, false);
    updatePlayerUI();

    if (state.tipEl) {
      state.tipEl.textContent = "提示：当前未连接本机“新闻男声语音服务”，已回退至浏览器语音。双击资源库目录中的「启动新闻男声语音服务.command」即可开启云扬新闻联播男声。";
    }

    state.keepAliveTimer = setInterval(function () {
      if (!state.isSpeaking || state.isPaused) return;
      try {
        if (window.speechSynthesis.paused) window.speechSynthesis.resume();
      } catch (e) {
        // ignore
      }
    }, 9000);

    function nextChunk() {
      if (sessionId !== state.playSessionId) return;
      if (state.chunkIndex >= state.chunks.length) {
        stopSpeaking();
        return;
      }
      var utter = new SpeechSynthesisUtterance(state.chunks[state.chunkIndex]);
      var voice = pickBestBrowserVoice();
      utter.lang = (voice && voice.lang) || "zh-CN";
      if (voice) utter.voice = voice;
      utter.rate = state.rate;
      utter.pitch = 1.0;
      utter.volume = 1.0;
      utter.onend = function () {
        if (sessionId !== state.playSessionId) return;
        state.chunkIndex += 1;
        nextChunk();
      };
      utter.onerror = function (ev) {
        if (sessionId !== state.playSessionId) return;
        if (ev && (ev.error === "canceled" || ev.error === "interrupted")) return;
        state.chunkIndex += 1;
        nextChunk();
      };
      try {
        window.speechSynthesis.speak(utter);
      } catch (e) {
        stopSpeaking();
      }
    }

    nextChunk();
  }

  var AUDIO_CACHE_BASE = (function () {
    var scripts = document.getElementsByTagName("script");
    for (var i = scripts.length - 1; i >= 0; i--) {
      var s = scripts[i].getAttribute("src") || "";
      if (s.indexOf("knowledge-audio.js") !== -1) {
        return s.replace(/knowledge-audio\.js.*$/, "audio-cache/");
      }
    }
    return "course-assets/audio-cache/";
  })();

  function normOfflineKey(title) {
    return cleanSpeechText(title || "").replace(/\s+/g, "").toLowerCase().slice(0, 60);
  }

  function resolveOfflineSrc(title, explicitSrc) {
    if (explicitSrc) return explicitSrc;
    var map = window.__kaOfflineMap;
    if (!map || !title) return "";
    var k = normOfflineKey(title);
    if (map[k]) return AUDIO_CACHE_BASE + map[k];
    // Try stripping common prefixes like "案例 01｜" or "第X章"
    var keys = Object.keys(map);
    for (var i = 0; i < keys.length; i++) {
      if (keys[i].length >= 4 && (k.indexOf(keys[i]) !== -1 || keys[i].indexOf(k) !== -1)) {
        return AUDIO_CACHE_BASE + map[keys[i]];
      }
    }
    return "";
  }

  function ensureManifestLoaded() {
    if (window.__kaOfflineMap || document.getElementById("ka-manifest-script")) return;
    var sc = document.createElement("script");
    sc.id = "ka-manifest-script";
    sc.src = AUDIO_CACHE_BASE + "manifest.js";
    sc.defer = true;
    document.head.appendChild(sc);
  }

  function cachedSegment(text) {
    var hash = 2166136261;
    for (var i = 0; i < text.length; i++) {
      hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
    }
    var files = window.knowledgeAudioSegments;
    var key = text.length + "-" + (hash >>> 0).toString(16);
    return files && files[key] ? AUDIO_CACHE_BASE + files[key] : "";
  }

  function speak(text, options) {
    options = options || {};
    var triggerBtn = options.button || null;
    if (triggerBtn && triggerBtn === state.currentButton && (state.isSpeaking || state.isLoading)) {
      stopSpeaking();
      return;
    }

    var cleaned = cleanSpeechText(text);
    if (!cleaned) return;

    stopSpeaking();
    ensurePlayer();

    state.playSessionId += 1;
    var sessionId = state.playSessionId;
    state.isLoading = true;
    state.isSpeaking = false;
    state.isPaused = false;
    state.currentText = cleaned;
    state.currentOfflineSrc = resolveOfflineSrc(options.title || "", options.offlineSrc || "");
    state.currentTitle = cleanSpeechText(options.title || "知识点播报").slice(0, 34) || "知识点播报";

    var useDefaultOffline =
      state.currentOfflineSrc && state.selectedVoice === DEFAULT_NEURAL_VOICE;

    function showLoading(usingCache) {
      state.usingCache = Boolean(usingCache);
      updateActiveButtonUI(triggerBtn, true);
      updatePlayerUI();
    }

    function tryLocalServerOrFallback() {
      var parts = splitIntoChunks(cleaned, 5600);
      function playPart(index) {
        if (index === parts.length) {
          stopSpeaking();
          return;
        }
        if (state.objectUrl) {
          URL.revokeObjectURL(state.objectUrl);
          state.objectUrl = "";
        }
        state.isLoading = true;
        state.isSpeaking = false;
        function nextPart() {
          playPart(index + 1);
        }
        function synthesizePart() {
          showLoading(false);
          requestLocalNeuralTts(parts[index], state.selectedVoice, sessionId, function () {
            fallbackBrowserSpeech(parts.slice(index).join(" "), sessionId);
          }, nextPart);
        }
        var cached = state.selectedVoice === DEFAULT_NEURAL_VOICE && cachedSegment(parts[index]);
        if (cached) {
          showLoading(true);
          playAudioSrc(cached, sessionId, synthesizePart, nextPart);
        } else synthesizePart();
      }
      playPart(0);
    }

    if (useDefaultOffline) {
      showLoading(true);
      playAudioSrc(state.currentOfflineSrc, sessionId, tryLocalServerOrFallback);
    } else {
      tryLocalServerOrFallback();
    }
  }

  function togglePause() {
    if (!state.isSpeaking) return;
    if (state.mode === "audio" && state.audioEl) {
      if (state.isPaused) {
        state.audioEl.play().catch(function () {});
        state.isPaused = false;
      } else {
        state.audioEl.pause();
        state.isPaused = true;
      }
      updatePlayerUI();
      return;
    }
    if (state.mode === "speech" && "speechSynthesis" in window) {
      try {
        if (state.isPaused) {
          window.speechSynthesis.resume();
          state.isPaused = false;
        } else {
          window.speechSynthesis.pause();
          state.isPaused = true;
        }
        updatePlayerUI();
      } catch (e) {
        // ignore
      }
    }
  }

  function cycleRate() {
    var idx = 0;
    for (var i = 0; i < RATES.length; i++) {
      if (Math.abs(RATES[i] - state.rate) < 0.05) {
        idx = i;
        break;
      }
    }
    state.rate = RATES[(idx + 1) % RATES.length];
    safeSetStorage(STORAGE_RATE_KEY, state.rate);
    if (state.mode === "audio" && state.audioEl) {
      state.audioEl.playbackRate = state.rate;
    }
    updatePlayerUI();
  }

  function injectStyles() {
    if (document.getElementById("ka-audio-styles")) return;
    var style = document.createElement("style");
    style.id = "ka-audio-styles";
    style.textContent = [
      ".ka-listen-btn {",
      "  display: inline-flex; align-items: center; gap: 6px;",
      "  padding: 6px 13px; border-radius: 999px;",
      "  border: 1px solid rgba(139, 30, 45, 0.28);",
      "  background: #f7ecd7;",
      "  color: #671b28; font-size: 13px; font-weight: 600;",
      "  line-height: 1.25; cursor: pointer; text-decoration: none;",
      "  box-shadow: 0 4px 12px rgba(122, 20, 35, 0.18);",
      "  transition: transform 0.16s ease, box-shadow 0.16s ease, filter 0.16s ease;",
      "  vertical-align: middle; font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;",
      "}",
      ".ka-listen-btn:hover { transform: translateY(-1px); filter: brightness(1.08); box-shadow: 0 6px 16px rgba(122, 20, 35, 0.26); }",
      ".ka-listen-btn:active { transform: translateY(0); }",
      ".ka-listen-btn.is-loading { background: #edd7a9; border-color: #bc9450; }",
      ".ka-listen-btn.is-playing { background: #731c2a; color: #fffaf5; border-color: #bc9450; }",
      ".ka-listen-btn--compact { padding: 4px 10px; font-size: 12px; }",
      ".ka-listen-btn--dark { background: linear-gradient(135deg, #c89b3c 0%, #9c7221 100%); border-color: rgba(240, 204, 122, 0.45); color: #16120a !important; }",
      ".ka-listen-btn--dark.is-playing { background: #731c2a; color: #fffaf5 !important; }",
      ".ka-listen-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin: 10px 0 14px; }",
      ".ka-listen-inline { margin-left: 10px; }",
      "#ka-player {",
      "  position: fixed; right: 18px; bottom: 18px; z-index: 99999;",
      "  width: min(360px, calc(100vw - 24px));",
      "  background: rgba(18, 22, 33, 0.96); color: #f8fafc;",
      "  border: 1px solid rgba(212, 165, 92, 0.4); border-radius: 14px;",
      "  padding: 12px 14px; box-shadow: 0 16px 40px rgba(0, 0, 0, 0.35);",
      "  backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);",
      "  font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;",
      "  display: none;",
      "}",
      "#ka-player.is-visible { display: block; }",
      ".ka-player-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 8px; }",
      ".ka-player-meta { min-width: 0; flex: 1; }",
      ".ka-player-badge { font-size: 11px; color: #e2b86b; font-weight: 700; letter-spacing: 0.04em; }",
      ".ka-player-title { font-size: 13.5px; font-weight: 600; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-top: 2px; }",
      ".ka-player-controls { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }",
      ".ka-ctrl-btn { border: 1px solid rgba(255, 255, 255, 0.18); background: rgba(255, 255, 255, 0.09); color: #f8fafc; border-radius: 8px; padding: 5px 9px; font-size: 12px; cursor: pointer; }",
      ".ka-ctrl-btn:hover { background: rgba(255, 255, 255, 0.18); }",
      ".ka-ctrl-btn--stop { border-color: rgba(248, 113, 113, 0.45); color: #fecaca; }",
      ".ka-player-voice-row { display: flex; align-items: center; gap: 6px; margin-top: 8px; }",
      ".ka-player-voice-row label { font-size: 11.5px; color: #cbd5e1; white-space: nowrap; }",
      ".ka-voice-select { flex: 1; min-width: 0; background: rgba(255, 255, 255, 0.1); color: #f8fafc; border: 1px solid rgba(255, 255, 255, 0.18); border-radius: 7px; padding: 4px 6px; font-size: 12px; }",
      ".ka-voice-select option { color: #0f172a; background: #ffffff; }",
      ".ka-player-tip { margin-top: 7px; font-size: 11px; line-height: 1.45; color: #cbd5e1; opacity: 0.92; }"
    ].join("\n");
    document.head.appendChild(style);
  }

  function ensurePlayer() {
    if (state.playerEl) return state.playerEl;
    injectStyles();

    var wrap = document.createElement("aside");
    wrap.id = "ka-player";
    wrap.setAttribute("aria-label", "知识点语音播报器");
    wrap.innerHTML = [
      '<div class="ka-player-top">',
      '  <div class="ka-player-meta">',
      '    <div class="ka-player-badge" id="ka-player-status">● 新闻联播男声播报</div>',
      '    <div class="ka-player-title" id="ka-player-title">知识点播报</div>',
      "  </div>",
      '  <div class="ka-player-controls">',
      '    <button type="button" class="ka-ctrl-btn" id="ka-pause-btn">暂停</button>',
      '    <button type="button" class="ka-ctrl-btn" id="ka-rate-btn">1.0×</button>',
      '    <button type="button" class="ka-ctrl-btn ka-ctrl-btn--stop" id="ka-stop-btn">停止</button>',
      "  </div>",
      "</div>",
      '<div class="ka-player-voice-row">',
      '  <label for="ka-voice-select">播音员</label>',
      '  <select id="ka-voice-select" class="ka-voice-select"></select>',
      "</div>",
      '<div class="ka-player-tip" id="ka-player-tip"></div>'
    ].join("");

    document.body.appendChild(wrap);
    state.playerEl = wrap;
    state.titleEl = wrap.querySelector("#ka-player-title");
    state.statusEl = wrap.querySelector("#ka-player-status");
    state.pauseBtnEl = wrap.querySelector("#ka-pause-btn");
    state.rateBtnEl = wrap.querySelector("#ka-rate-btn");
    state.voiceSelectEl = wrap.querySelector("#ka-voice-select");
    state.tipEl = wrap.querySelector("#ka-player-tip");

    for (var i = 0; i < NEURAL_VOICES.length; i++) {
      var opt = document.createElement("option");
      opt.value = NEURAL_VOICES[i].id;
      opt.textContent = NEURAL_VOICES[i].label;
      if (NEURAL_VOICES[i].id === state.selectedVoice) opt.selected = true;
      state.voiceSelectEl.appendChild(opt);
    }

    state.pauseBtnEl.addEventListener("click", togglePause);
    state.rateBtnEl.addEventListener("click", cycleRate);
    wrap.querySelector("#ka-stop-btn").addEventListener("click", stopSpeaking);
    state.voiceSelectEl.addEventListener("change", function () {
      state.selectedVoice = state.voiceSelectEl.value || DEFAULT_NEURAL_VOICE;
      safeSetStorage(STORAGE_VOICE_KEY, state.selectedVoice);
      if ((state.isSpeaking || state.isLoading) && state.currentText) {
        var t = state.currentText;
        var title = state.currentTitle;
        var btn = state.currentButton;
        var offline = state.currentOfflineSrc;
        speak(t, { title: title, button: btn, offlineSrc: offline });
      }
    });

    return wrap;
  }

  function updatePlayerUI() {
    if (!state.playerEl) return;
    if (!state.isSpeaking && !state.isLoading) {
      state.playerEl.classList.remove("is-visible");
      return;
    }
    state.playerEl.classList.add("is-visible");
    if (state.titleEl) state.titleEl.textContent = state.currentTitle;
    if (state.pauseBtnEl) state.pauseBtnEl.textContent = state.isPaused ? "继续" : "暂停";
    if (state.rateBtnEl) {
      state.rateBtnEl.textContent = state.rate.toFixed(2).replace(/\.00$/, ".0").replace(/0$/, "") + "×";
    }
    if (state.statusEl) {
      if (state.isLoading) {
        state.statusEl.textContent = state.usingCache ? "⏳ 正在载入离线音频…" : "⏳ 正在生成真人播报音频…";
      } else if (state.mode === "audio") {
        state.statusEl.textContent = state.isPaused ? "⏸ 已暂停 · 新闻联播男声" : "● 正在播报 · 真人质感神经语音";
      } else {
        state.statusEl.textContent = state.isPaused ? "⏸ 已暂停 · 浏览器朗读" : "● 正在播报 · 浏览器兜底语音";
      }
    }
    if (state.tipEl && state.mode === "audio") {
      state.tipEl.textContent = "已启用 " + getNeuralVoiceLabel(state.selectedVoice) + "，音频自动缓存，下次秒播。";
    }
  }

  function createListenButton(label, onClick, extraClass) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "ka-listen-btn" + (extraClass ? " " + extraClass : "");
    btn.textContent = label || "🔊 听知识点";
    btn.setAttribute("data-ka-label", label || "🔊 听知识点");
    btn.setAttribute("aria-pressed", "false");
    btn.addEventListener("click", function (ev) {
      ev.stopPropagation();
      onClick(btn);
    });
    return btn;
  }

  function isDarkPage() {
    return !!document.querySelector(".constellation-stage, #star-canvas, #point-dialog");
  }

  function bindTaxKnowledgeMap() {
    var darkCls = isDarkPage() ? "ka-listen-btn--dark" : "";
    var mapTools = document.querySelector(".map-tools");
    if (mapTools && !mapTools.querySelector("[data-ka-role='map-tool']")) {
      var mapBtn = createListenButton(
        "🔊 听当前知识点",
        function (btn) {
          var detail = document.getElementById("point-details");
          var titleEl = document.getElementById("detail-title");
          var text = detail ? extractTextFromElement(detail) : "";
          if (!text) {
            var showBtn = document.getElementById("show-details");
            if (showBtn) showBtn.click();
            detail = document.getElementById("point-details");
            titleEl = document.getElementById("detail-title");
            text = detail ? extractTextFromElement(detail) : "";
          }
          if (text) {
            speak(text, {
              title: (titleEl && titleEl.textContent) || "税法知识星图",
              button: btn
            });
          }
        },
        darkCls
      );
      mapBtn.setAttribute("data-ka-role", "map-tool");
      mapTools.appendChild(mapBtn);
    }

    var pointDetails = document.getElementById("point-details");
    if (pointDetails) {
      var detailTitle = pointDetails.querySelector("#detail-title, h2");
      if (detailTitle && !pointDetails.querySelector("[data-ka-role='point-detail']")) {
        var bar = document.createElement("div");
        bar.className = "ka-listen-bar";
        var dBtn = createListenButton(
          "🔊 听知识点",
          function (btn) {
            speak(extractTextFromElement(pointDetails), {
              title: detailTitle.textContent || "知识点详情",
              button: btn
            });
          },
          darkCls
        );
        dBtn.setAttribute("data-ka-role", "point-detail");
        bar.appendChild(dBtn);
        detailTitle.insertAdjacentElement("afterend", bar);
      }
    }

    var pointDialog = document.getElementById("point-dialog");
    if (pointDialog && !pointDialog.getAttribute("data-ka-close-bound")) {
      pointDialog.setAttribute("data-ka-close-bound", "1");
      pointDialog.addEventListener("close", stopSpeaking);
    }
  }

  function bindDetailCards() {
    var cards = document.querySelectorAll("details.card");
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      if (card.getAttribute("data-ka-bound")) continue;
      var body = card.querySelector(".body");
      var summary = card.querySelector("summary");
      if (!body || !summary) continue;

      card.setAttribute("data-ka-bound", "1");
      var bar = document.createElement("div");
      bar.className = "ka-listen-bar";

      var offlineSrc = "";
      var match = (card.id || "").match(/^report-(\d+)$/);
      if (match) {
        var num = String(match[1]).padStart(2, "0");
        offlineSrc = "../audio-cache/broker-report-" + num + ".mp3";
      }

      (function (s, b, offSrc) {
        var btn = createListenButton("🔊 听知识点", function (clickedBtn) {
          var titleText = cleanSpeechText(s.textContent || "");
          var bodyText = extractTextFromElement(b);
          speak(titleText + "。" + bodyText, {
            title: titleText,
            button: clickedBtn,
            offlineSrc: offSrc
          });
        });
        bar.appendChild(btn);
        b.insertBefore(bar, b.firstChild);
      })(summary, body, offlineSrc);
    }
  }

  function bindCaseContainers() {
    var containers = document.querySelectorAll(".standalone-case, .isolated-case");
    for (var i = 0; i < containers.length; i++) {
      var box = containers[i];
      if (box.querySelector(":scope > .ka-listen-bar")) continue;
      var heading = box.querySelector("h2, h3");
      if (!heading) continue;
      var bar = document.createElement("div");
      bar.className = "ka-listen-bar";
      (function (container, h) {
        var btn = createListenButton("🔊 听知识点", function (clickedBtn) {
          speak(extractTextFromElement(container), {
            title: h.textContent || "案例知识点",
            button: clickedBtn
          });
        });
        bar.appendChild(btn);
        h.insertAdjacentElement("afterend", bar);
      })(box, heading);
    }
  }

  function bindArticles() {
    var articles = document.querySelectorAll("article");
    for (var i = 0; i < articles.length; i++) {
      var art = articles[i];
      if (art.closest("[data-ka-ignore], .tax-module-grid, .resource-grid, .home-metrics, #ticket-result, #debate-result")) continue;
      if (art.classList.contains("standalone-case")) continue;
      if (art.querySelector(".ka-listen-btn")) continue;
      if (art.closest("details.card, .isolated-case, .standalone-case, #point-details")) continue;

      var heading = art.querySelector("h2, h3, h4");
      var textLen = extractTextFromElement(art).length;
      if (!heading || textLen < 28) continue;

      var compact = art.closest(".tax-module-grid, .resource-grid, .cards-grid") ? "ka-listen-btn--compact" : "";
      var bar = document.createElement("div");
      bar.className = "ka-listen-bar";
      (function (a, h) {
        var btn = createListenButton(
          "🔊 听知识点",
          function (clickedBtn) {
            speak(extractTextFromElement(a), {
              title: h.textContent || "知识点",
              button: clickedBtn
            });
          },
          compact
        );
        bar.appendChild(btn);
        h.insertAdjacentElement("afterend", bar);
      })(art, heading);
    }
  }

  function collectSectionSiblings(heading) {
    var nodes = [];
    var cur = heading.nextElementSibling;
    while (cur) {
      var tag = cur.tagName;
      if (tag === "H2" || tag === "H1" || tag === "FOOTER" || tag === "NAV") break;
      if (!cur.classList.contains("ka-listen-bar")) nodes.push(cur);
      cur = cur.nextElementSibling;
    }
    return nodes;
  }

  function bindMainHeadings() {
    var main = document.querySelector("main");
    if (!main || document.getElementById("star-canvas")) return;

    var h2s = main.querySelectorAll("h2");
    for (var i = 0; i < h2s.length; i++) {
      var h2 = h2s[i];
      if (h2.getAttribute("data-ka-bound")) continue;
      if (h2.closest("[data-ka-ignore], article, details, .isolated-case, .standalone-case, #point-details, dialog, nav, header")) continue;
      if (h2.querySelector(".ka-listen-btn")) continue;

      var sectionNodes = collectSectionSiblings(h2);
      var combinedText = cleanSpeechText(
        h2.textContent +
          "。" +
          sectionNodes
            .map(function (n) {
              return extractTextFromElement(n);
            })
            .join(" ")
      );
      if (combinedText.length < 30) continue;

      h2.setAttribute("data-ka-bound", "1");
      (function (heading, nodes) {
        var btn = createListenButton(
          "🔊 听知识点",
          function (clickedBtn) {
            var text =
              cleanSpeechText(heading.textContent) +
              "。" +
              nodes
                .map(function (n) {
                  return extractTextFromElement(n);
                })
                .join(" ");
            speak(text, {
              title: heading.textContent || "本节知识点",
              button: clickedBtn
            });
          },
          "ka-listen-btn--compact ka-listen-inline"
        );
        heading.appendChild(btn);
      })(h2, sectionNodes);
    }
  }

  function bindHomeSpaWidgets() {
    var modalDialog = document.getElementById("detail");
    if (modalDialog && !modalDialog.getAttribute("data-ka-close-bound")) {
      modalDialog.setAttribute("data-ka-close-bound", "1");
      modalDialog.addEventListener("close", stopSpeaking);
    }

    var modalBody = document.getElementById("modal-body");
    if (modalBody && !modalBody.querySelector(".ka-listen-btn")) {
      var hasMediaFrame = !!modalBody.querySelector("iframe, video");
      var modalText = extractTextFromElement(modalBody);
      if (!hasMediaFrame && modalText.length >= 35) {
        var bar = document.createElement("div");
        bar.className = "ka-listen-bar";
        var btn = createListenButton("🔊 听本节知识点", function (clickedBtn) {
          var titleEl = document.getElementById("modal-title");
          var title = (titleEl && titleEl.textContent) || "知识点详情";
          speak(title + "。" + extractTextFromElement(modalBody), {
            title: title,
            button: clickedBtn
          });
        });
        bar.appendChild(btn);
        modalBody.insertBefore(bar, modalBody.firstChild);
      }
    }

    var dynamicBoxes = ["debate-result", "ticket-result"];
    for (var i = 0; i < dynamicBoxes.length; i++) {
      var box = document.getElementById(dynamicBoxes[i]);
      if (!box || box.querySelector(".ka-listen-btn")) continue;
      if (box.querySelector(".blindbox-placeholder, .debate-placeholder")) continue;
      if (extractTextFromElement(box).length < 25) continue;
      var dBar = document.createElement("div");
      dBar.className = "ka-listen-bar";
      (function (el) {
        var b = createListenButton(
          "🔊 听知识点",
          function (clickedBtn) {
            var selectors = el.id === "ticket-result"
              ? ".blindbox-course-tag, .blindbox-case-title, .blindbox-question"
              : ".debate-course-tag, .debate-unit, .debate-stance, .debate-hint";
            var text = Array.from(el.querySelectorAll(selectors), extractTextFromElement)
              .filter(Boolean).join("。");
            speak(text, {
              title: "思政知识速听",
              button: clickedBtn
            });
          },
          "ka-listen-btn--compact"
        );
        dBar.appendChild(b);
        el.appendChild(dBar);
      })(box);
    }
  }

  function bindPageLevelButton() {
    if (document.getElementById("star-canvas")) return;
    if (document.getElementById("ka-page-listen-bar")) return;
    var main = document.querySelector("main");
    var h1 = document.querySelector("main h1, header h1, .hero h1, h1");
    if (!main || !h1) return;
    if (document.getElementById("course-view") || document.getElementById("detail")) return;
    if (main.querySelector(".ka-listen-btn")) return;

    var fullText = extractTextFromElement(main);
    if (fullText.length < 40) return;

    var bar = document.createElement("div");
    bar.id = "ka-page-listen-bar";
    bar.className = "ka-listen-bar";
    var btn = createListenButton("🔊 听本页知识点", function (clickedBtn) {
      speak(extractTextFromElement(main), {
        title: h1.textContent || document.title || "本页知识点",
        button: clickedBtn
      });
    });
    bar.appendChild(btn);
    h1.insertAdjacentElement("afterend", bar);
  }

  function scanAndBindAll() {
    if (state.currentButton && !state.currentButton.isConnected) stopSpeaking();
    injectStyles();
    bindTaxKnowledgeMap();
    bindDetailCards();
    bindCaseContainers();
    bindArticles();
    bindMainHeadings();
    bindHomeSpaWidgets();
    bindPageLevelButton();
  }

  var scanTimer = null;
  function scheduleScan() {
    if (scanTimer) clearTimeout(scanTimer);
    scanTimer = setTimeout(scanAndBindAll, 120);
  }

  function init() {
    ensureManifestLoaded();
    var index = document.createElement("script");
    index.src = AUDIO_CACHE_BASE + "segments.js";
    document.head.appendChild(index);
    scanAndBindAll();
    if (window.MutationObserver && document.body) {
      var observer = new MutationObserver(function (mutations) {
        for (var i = 0; i < mutations.length; i++) {
          var m = mutations[i];
          if (m.addedNodes && m.addedNodes.length) {
            var target = m.target;
            if (target && (target.id === "ka-player" || (target.closest && target.closest("#ka-player")))) {
              continue;
            }
            scheduleScan();
            break;
          }
        }
      });
      observer.observe(document.body, { childList: true, subtree: true });
    }
    window.addEventListener("pagehide", stopSpeaking);
    window.addEventListener("beforeunload", stopSpeaking);
  }

  window.knowledgeAudio = {
    speak: speak,
    stop: stopSpeaking,
    togglePause: togglePause,
    scan: scanAndBindAll
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
