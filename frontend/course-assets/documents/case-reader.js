(() => {
  const main = document.querySelector("main");
  const compactAnalysis = new URLSearchParams(location.search).get("view") === "analysis";
  if (compactAnalysis) document.body.classList.add("compact-analysis");
  const isolated = new Map();
  const legacyPaths = new Map();
  const caseHeadings = "h3[id^='case-'], h2[data-case-number]";

  for (const heading of main.querySelectorAll(caseHeadings)) {
    const section = document.createElement("section");
    section.id = heading.dataset.caseNumber ? `case-${heading.dataset.caseNumber}` : heading.id;
    section.className = "isolated-case";
    if (heading.dataset.caseNumber) legacyPaths.set(heading.id, section.id);
    else heading.removeAttribute("id");
    heading.before(section);
    let element = heading;
    while (element) {
      const next = element.nextElementSibling;
      section.append(element);
      if (!next || next.matches(`h2, ${caseHeadings}, section.isolated-case`)) break;
      element = next;
    }
  }

  for (const section of main.querySelectorAll(".isolated-case")) isolated.set(section.id, section);
  const standalone = document.createElement("article");
  standalone.className = "standalone-case";
  standalone.hidden = true;
  const fullContent = Array.from(main.children);
  main.append(standalone);

  function showSelection() {
    const anchor = location.hash.slice(1);
    const selected = isolated.get(legacyPaths.get(anchor) || anchor);
    for (const node of fullContent) node.hidden = Boolean(selected);
    standalone.hidden = !selected;
    standalone.replaceChildren();
    if (selected) {
      const copy = selected.cloneNode(true);
      copy.hidden = false;
      copy.removeAttribute("id");
      if (compactAnalysis) copy.querySelector("h2, h3")?.remove();
      standalone.append(copy);
      window.scrollTo({top: 0, behavior: "instant"});
      if (!compactAnalysis) copy.querySelector("h2, h3")?.focus({preventScroll: true});
    } else if (location.hash) {
      document.getElementById(location.hash.slice(1))?.scrollIntoView();
    }
  }

  for (const section of isolated.values()) {
    const heading = section.querySelector("h2, h3");
    if (heading) heading.tabIndex = -1;
  }
  window.addEventListener("hashchange", showSelection);
  showSelection();
})();
