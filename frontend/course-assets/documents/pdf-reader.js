(() => {
  const byId = id => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const name = params.get("doc");
  const doc = Object.hasOwn(pdfReadingDocuments, name) ? pdfReadingDocuments[name] : null;
  if (!doc) {
    byId("pdf-unavailable").hidden = false;
    return;
  }
  byId("pdf-content").hidden = false;
  byId("pdf-back").hidden = params.get("embed") === "1";
  if (doc.course) {
    byId("pdf-back").href = `../../hongxin-resource-library.html#course-${doc.course}`;
    byId("pdf-back").textContent = "← 返回课程资源";
  }
  byId("pdf-title").textContent = doc.title;
  document.title = `${doc.title}｜站内阅读`;
  const number = byId("pdf-page-number");
  const previous = byId("pdf-prev");
  const next = byId("pdf-next");
  const image = byId("pdf-image");
  const transcription = byId("pdf-text");
  let page = 1;
  number.max = doc.count;
  byId("pdf-page-total").textContent = `/ ${doc.count}`;

  function display(target, scroll = false) {
    page = Math.max(1, Math.min(doc.count, Number.isInteger(target) ? target : 1));
    number.value = page;
    previous.disabled = page === 1;
    next.disabled = page === doc.count;
    image.alt = `${doc.title}第 ${page} 页`;
    image.src = `pdf-pages/${name}/page-${String(page).padStart(doc.digits, "0")}.jpg`;
    byId("pdf-current").textContent = `第 ${page} 页，共 ${doc.count} 页`;
    transcription.hidden = !doc.text[page - 1];
    byId("pdf-extract").textContent = doc.text[page - 1] || "";
    if (scroll) {
      params.set("page", page);
      history.replaceState(null, "", `?${params}`);
      window.scrollTo({top: 0, behavior: "instant"});
    }
  }
  previous.addEventListener("click", () => display(page - 1, true));
  next.addEventListener("click", () => display(page + 1, true));
  byId("pdf-page-form").addEventListener("submit", event => {
    event.preventDefault();
    display(number.valueAsNumber, true);
  });
  display(Number(params.get("page") || 1));
})();
