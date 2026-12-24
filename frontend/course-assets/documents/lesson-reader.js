(() => {
  const main = document.querySelector("main");
  const index = main.querySelector("[data-lesson-index]");

  function showSelectedLesson() {
    const target = document.getElementById(location.hash.slice(1));
    const lesson = target?.closest("[data-lesson]");
    const visible = lesson || index;
    for (const section of main.children) section.hidden = section !== visible;

    if (lesson) {
      const heading = lesson.querySelector("h2");
      heading.tabIndex = -1;
      window.scrollTo(0, 0);
      heading.focus({preventScroll: true});
    } else if (target && index.contains(target)) {
      target.scrollIntoView({block: "nearest"});
      if (target.matches("a[href]")) target.focus({preventScroll: true});
    }
  }

  window.addEventListener("hashchange", showSelectedLesson);
  showSelectedLesson();
})();
