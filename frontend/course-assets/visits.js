const recordLibraryVisit = (() => {
  const display = document.getElementById("visit-count");
  const storageKey = "hongxin:library-visits:v1";
  const baseline = 203122;
  const format = new Intl.NumberFormat("zh-CN");
  let count = baseline;
  let pending = 0;
  let requests = Promise.resolve();
  let useService = location.protocol === "http:" || location.protocol === "https:";

  function storedCount() {
    try {
      const saved = Number(localStorage.getItem(storageKey));
      return Number.isSafeInteger(saved) && saved >= baseline ? saved : baseline;
    } catch {
      return baseline;
    }
  }

  function show() {
    if (display) display.textContent = format.format(count + pending);
    window.dispatchEvent(new Event("library-visits-updated"));
  }

  function storeVisit() {
    count = Math.max(count, storedCount()) + 1;
    try { localStorage.setItem(storageKey, String(count)); } catch {}
  }

  const update = () => {
    if (!useService) {
      storeVisit();
      show();
      return;
    }
    pending += 1;
    show();
    requests = requests.then(async () => {
      try {
        if (!useService) {
          storeVisit();
          return;
        }
        const response = await fetch("/api/visits", {method: "POST", keepalive: true});
        if (!response.ok) throw new Error("Visit service unavailable");
        const result = await response.json();
        if (!Number.isSafeInteger(result.count) || result.count < baseline) throw new Error("Invalid visit count");
        count = result.count;
      } catch {
        useService = false;
        storeVisit();
      } finally {
        pending -= 1;
        show();
      }
    });
  };
  update.current = () => count + pending;
  return update;
})();
