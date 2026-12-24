(() => {
  "use strict";

  const {chapters} = taxKnowledge;
  const el = id => document.getElementById(id);
  const escape = value => String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
  const compact = value => value.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  const positions = [[17, 23], [50, 13], [83, 23], [84, 49], [79, 72], [50, 80], [20, 72], [16, 49]];
  const nodes = [];

  function register([title, , children], parent, chapter) {
    const id = nodes.length;
    const node = {id, title, parent, chapter, key: compact(title), children: []};
    nodes.push(node);
    node.children = children.map(child => register(child, node, chapter));
    return node;
  }

  const roots = chapters.map((chapter, index) => register(chapter, null, index));
  const nodesByChapter = roots.map(root => nodes.filter(node => node.chapter === root.chapter));
  const topicsByChapter = roots.map(({chapter}) => [
    ...taxStudyPoints[chapter].map(([title, tags, , body, note], index) => ({
      id: `s${chapter}-${index}`, title, terms: [title, ...tags.split("|")].map(compact), body, note, chapter
    })),
    ...taxPdfTopics[chapter].map(([title, , , subject, body], index) => ({
      id: `p${chapter}-${index}`, title, terms: [compact(title)], subject, body, chapter
    }))
  ]);
  const topics = new Map(topicsByChapter.flat().map(topic => [topic.id, topic]));
  const searchEntries = [
    ...topics.values(), ...nodes
  ].map(item => ({
    item, title: compact(item.title),
    text: compact([item.title, ...(item.terms || []), item.subject, item.body, roots[item.chapter].title].join(" "))
  }));

  const pageSize = positions.length;
  const topicStep = 12;
  let selected = roots[0];
  let activeTopic = null;
  let graphPage = 0;
  let topicsShown = topicStep;
  let visibleStars = [];
  const dialog = el("point-dialog");
  let opener = null;

  function ancestry(node) {
    const path = [];
    for (let item = node; item; item = item.parent) path.unshift(item);
    return path;
  }

  function similarity(first, second) {
    if (first === second) return first.length >= 3 ? 100 : 50;
    const shared = Math.min(first.length, second.length);
    return shared >= 3 && (first.includes(second) || second.includes(first)) ? Math.min(76, 23 + 5 * shared) : 0;
  }

  function topicRank(topic, path) {
    const trail = path.slice(1).reverse();
    const score = trail.reduce((best, node, distance) => {
      const direct = Math.max(...topic.terms.map(term => similarity(term, node.key)));
      return Math.max(best, direct / (1 + .8 * distance));
    }, 0);
    if (!score) return 0;
    const onSubject = topic.subject && trail.some(item => item.key.includes(compact(topic.subject)));
    return score + (onSubject ? 12 : 0) + (topic.note ? 10 : 0);
  }

  function relevantTopics(node) {
    const items = topicsByChapter[node.chapter];
    if (!node.parent) return items.slice(0, 6);
    const path = ancestry(node);
    return items.map(topic => ({topic, score: topicRank(topic, path)}))
      .filter(item => item.score > 0).sort((a, b) => b.score - a.score)
      .slice(0, 6).map(item => item.topic);
  }

  function nodeForTopic(topic) {
    let best = roots[topic.chapter];
    let bestScore = 0;
    for (const node of nodesByChapter[topic.chapter]) {
      if (!node.parent) continue;
      const score = topicRank(topic, ancestry(node));
      if (score > bestScore) {
        best = node;
        bestScore = score;
      }
    }
    return best;
  }

  function topicButton(topic) {
    const meta = topic.subject || (topic.note ? "复习要点" : "教材知识点");
    return `<button type="button" data-topic="${topic.id}" aria-haspopup="dialog"${topic === activeTopic ? ' aria-current="true"' : ""}><span>${escape(topic.title)}</span><small>${escape(meta)}</small></button>`;
  }

  function renderChapters() {
    el("chapters").innerHTML = roots.map(node => `<button type="button" class="chapter-button" data-node="${node.id}" aria-pressed="${node.chapter === selected.chapter}"><span aria-hidden="true">✦</span>${escape(node.title)}</button>`).join("");
    el("topic-exercises").href = practiceLink(activeTopic || (selected.parent ? relevantTopics(selected)[0] : null));
  }

  function practiceLink(topic) {
    const query = new URLSearchParams({layer: "foundation", chapter: selected.chapter});
    if (topic) query.set("point", topic.id);
    return `tax-question-bank.html#${query}`;
  }

  function shortTitle(title) {
    return title.length > 43 ? `${title.slice(0, 41)}…` : title;
  }

  function star(node, x, y, center = false) {
    const readsPoint = center || !node.children.length;
    return `<button type="button" class="star-node${center ? " is-center" : ""}" data-node="${node.id}"
      ${readsPoint ? 'data-read="true" aria-haspopup="dialog"' : ""} style="left:${x}%;top:${y}%"
      aria-label="${escape(node.title)}${center ? "，查看当前知识点" : ""}" title="${escape(node.title)}"><span>${escape(shortTitle(node.title))}</span></button>`;
  }

  function topicStar(topic, x, y) {
    return `<button type="button" class="star-node has-point" data-topic="${topic.id}" data-attached="true" aria-haspopup="dialog"
      style="left:${x}%;top:${y}%"${topic === activeTopic ? ' aria-current="true"' : ""}
      aria-label="${escape(topic.title)}，知识点" title="${escape(topic.title)}"><span>${escape(shortTitle(topic.title))}</span></button>`;
  }

  function renderGraph() {
    const crumbs = ancestry(selected);
    el("node-path").innerHTML = crumbs.map(node => `<button type="button" data-node="${node.id}"${node === selected ? ' aria-current="location"' : ""} title="${escape(node.title)}">${escape(node.title)}</button>`).join('<span aria-hidden="true">›</span>');
    const neighbors = selected.children.length ? selected.children : (selected.parent?.children || []).filter(node => node !== selected);
    const related = relevantTopics(selected).slice(0, selected.children.length ? 2 : 4);
    const nearby = [...neighbors.slice(0, 4), ...related, ...neighbors.slice(4)];
    const pages = Math.ceil(nearby.length / pageSize) || 1;
    const nextStars = nearby.slice(graphPage * pageSize, (graphPage + 1) * pageSize);
    const slotIndexes = nextStars.length < 4 ? [0, 2, 6] : nextStars.length < 6 ? [0, 2, 4, 6, 1] : [0, 1, 2, 4, 5, 6, 3, 7];
    visibleStars = nextStars.map((item, index) => ({item, position: positions[slotIndexes[index]]}));
    el("star-nodes").innerHTML = star(selected, 50, 50, true) + visibleStars.map(({item, position}) =>
      typeof item.id === "number" ? star(item, ...position) : topicStar(item, ...position)).join("");
    const relationship = selected.children.length ? "下级节点" : "同级节点";
    el("graph-status").textContent = [neighbors.length && `${neighbors.length} 个${relationship}`,
      related.length && `${related.length} 个关联知识点`].filter(Boolean).join(" · ") || "已选定知识点";
    el("graph-pager").hidden = pages === 1;
    el("graph-page").textContent = `${graphPage + 1} / ${pages}`;
    el("graph-prev").disabled = graphPage === 0;
    el("graph-next").disabled = graphPage + 1 >= pages;
    drawSky();
  }

  function drawSky() {
    const canvas = el("star-lines");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const {width, height} = canvas.getBoundingClientRect();
    if (!width || !height) return;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.scale(scale, scale);
    const centerX = width / 2;
    const centerY = height / 2;
    ctx.setLineDash([3, 6]);
    ctx.strokeStyle = "#627fbd77";
    ctx.beginPath();
    ctx.ellipse(centerX, centerY, width * .34, height * .34, 0, 0, 2 * Math.PI);
    ctx.stroke();
    ctx.setLineDash([]);
    for (const {item, position: [x, y]} of visibleStars) {
      const endX = x * width / 100;
      const endY = y * height / 100;
      const line = ctx.createLinearGradient(centerX, centerY, endX, endY);
      line.addColorStop(0, "#c0abffb5");
      line.addColorStop(1, typeof item.id === "number" ? "#a0dbff79" : "#a1e6dbb5");
      ctx.strokeStyle = line;
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.quadraticCurveTo(centerX + (endX - centerX) * .48, endY + (centerY - endY) * .37 - 17, endX, endY);
      ctx.stroke();
    }
  }

  function pointText(topic) {
    const body = escape(topic.body);
    return topic.note
      ? `<p class="detail-body">${body}</p><h3>易错点</h3><p class="detail-note">${escape(topic.note)}</p>`
      : `<p class="detail-body excerpt">${body}</p>`;
  }

  function renderDetails() {
    const matched = relevantTopics(selected);
    const inThisChapter = topicsByChapter[selected.chapter];
    const related = matched.length ? matched : inThisChapter.slice(0, 5);
    const point = activeTopic || (selected.parent ? matched[0] : null);
    const title = activeTopic?.title || selected.title;
    const label = activeTopic ? (activeTopic.note ? "复习要点" : "教材知识点") : "导图知识点";
    const other = related.filter(item => item !== point).slice(0, 4);
    el("point-details").innerHTML = `
      <p class="detail-kind">${label}</p><h2 id="detail-title" tabindex="-1">${escape(title)}</h2>
      ${point ? `${activeTopic ? "" : `<h3>关联知识点 · ${escape(point.title)}</h3>`}${pointText(point)}` : ""}
      <p class="detail-practice"><a href="${practiceLink(point)}">${point ? "练这个知识点" : "练习本章题目"} →</a></p>
      ${other.length ? `<h3>${matched.length && selected.parent ? "相关知识点" : "本章知识点"}</h3><ul class="related-list">${other.map(item => `<li>${topicButton(item)}</li>`).join("")}</ul>` : ""}`;
  }

  function showDetails(trigger) {
    renderDetails();
    if (!dialog.open) {
      opener = trigger;
      dialog.showModal();
    }
    dialog.scrollTop = 0;
    el("detail-title").focus({preventScroll: true});
  }

  function renderTopics() {
    const chapterTopics = topicsByChapter[selected.chapter];
    el("topics-count").textContent = chapterTopics.length ? "" : "本章暂无可选知识点";
    el("chapter-topics").innerHTML = chapterTopics.slice(0, topicsShown).map(topic => topicButton(topic)).join("");
    el("more-topics").hidden = topicsShown >= chapterTopics.length;
  }

  function render() {
    renderChapters();
    renderGraph();
    renderTopics();
  }

  function saveLocation() {
    const hash = activeTopic ? `#topic=${activeTopic.id}` : `#node=${selected.id}`;
    if (location.hash !== hash) history.replaceState(null, "", hash);
  }

  function clearSearch() {
    el("graph-search").hidden = true;
    el("node-query").value = "";
  }

  function visit(node, {topic = null, trigger = null, read = false} = {}) {
    if (selected.chapter !== node.chapter) topicsShown = topicStep;
    if (selected !== node) graphPage = 0;
    selected = node;
    activeTopic = topic;
    clearSearch();
    render();
    saveLocation();
    if (read) {
      showDetails(trigger);
    } else {
      if (dialog.open) dialog.close();
      if (!trigger) return;
      const heading = el("graph-title");
      heading.focus({preventScroll: true});
      if (window.matchMedia("(max-width: 1060px)").matches) heading.scrollIntoView({block: "nearest"});
    }
  }

  function search() {
    const terms = el("node-query").value.trim().split(/\s+/).map(compact).filter(Boolean);
    const results = el("graph-search");
    results.hidden = !terms.length;
    if (!terms.length) return;
    const matches = searchEntries.filter(entry => terms.every(term => entry.text.includes(term)))
      .map(entry => ({...entry, rank: terms.reduce((score, term) => score + (entry.title === term ? 8 : entry.title.includes(term) ? 4 : 1), 0)}))
      .sort((a, b) => b.rank - a.rank).slice(0, 16);
    results.innerHTML = matches.length ? matches.map(({item}) => {
      const detail = typeof item.id === "number" ? roots[item.chapter].title : `${item.note ? "复习要点" : "教材知识点"} · ${roots[item.chapter].title}`;
      const attribute = typeof item.id === "number" ? "data-node" : "data-topic";
      return `<button type="button" ${attribute}="${item.id}" data-read="true" aria-haspopup="dialog"><strong>${escape(item.title)}</strong><small>${escape(detail)}</small></button>`;
    }).join("") : '<p role="status">未找到知识点，试试缩短关键词。</p>';
  }

  function loadLocation() {
    const params = new URLSearchParams(location.hash.slice(1));
    const topic = topics.get(params.get("topic"));
    if (topic) {
      visit(nodeForTopic(topic), {topic, read: true});
      return;
    }
    const chapter = params.has("chapter") ? roots[Number(params.get("chapter"))] : null;
    visit(chapter || nodes[Number(params.get("node"))] || roots[0]);
  }

  const wide = el("ocean-wide");
  function setWide(expanded) {
    document.body.classList.toggle("ocean-focus", expanded);
    wide.setAttribute("aria-pressed", String(expanded));
    wide.textContent = expanded ? "收起海图" : "展开海图";
    requestAnimationFrame(drawSky);
  }
  wide.addEventListener("click", () => setWide(wide.getAttribute("aria-pressed") !== "true"));
  window.addEventListener("keydown", event => {
    if (event.key === "Escape" && !dialog.open && wide.getAttribute("aria-pressed") === "true") {
      setWide(false);
      wide.focus();
    }
  });

  el("node-query").addEventListener("input", search);
  el("node-query").addEventListener("focus", search);
  el("node-query").addEventListener("keydown", event => {
    if (event.key === "Escape") clearSearch();
    if (event.key === "ArrowDown" && !el("graph-search").hidden) {
      const result = el("graph-search").querySelector("button");
      if (result) {
        event.preventDefault();
        result.focus();
      }
    }
  });
  document.addEventListener("click", event => {
    if (!event.target.closest(".search-box")) el("graph-search").hidden = true;
    const topic = event.target.closest("[data-topic]");
    if (topic) {
      const item = topics.get(topic.dataset.topic);
      visit(topic.dataset.attached ? selected : nodeForTopic(item), {topic: item, read: true, trigger: topic});
      return;
    }
    const entry = event.target.closest("[data-node]");
    if (entry) visit(nodes[Number(entry.dataset.node)], {trigger: entry, read: entry.dataset.read === "true"});
  });
  el("show-details").addEventListener("click", event => showDetails(event.currentTarget));
  dialog.addEventListener("close", () => {
    if (activeTopic) {
      activeTopic = null;
      renderGraph();
      renderTopics();
      saveLocation();
    }
    (opener?.isConnected ? opener : el("show-details")).focus({preventScroll: true});
    opener = null;
  });
  el("graph-prev").addEventListener("click", () => { graphPage--; renderGraph(); });
  el("graph-next").addEventListener("click", () => { graphPage++; renderGraph(); });
  el("more-topics").addEventListener("click", () => {
    const firstNew = topicsByChapter[selected.chapter][topicsShown];
    if (!firstNew) return;
    topicsShown += topicStep;
    renderTopics();
    el("chapter-topics").querySelector(`[data-topic="${firstNew.id}"]`).focus();
  });
  window.addEventListener("hashchange", loadLocation);
  new ResizeObserver(drawSky).observe(el("graph-stage"));
  loadLocation();
})();
