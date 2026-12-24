function startShowcase() {
  const header = document.querySelector(".top");
  const progress = header.querySelector(".reading-progress");
  const main = document.getElementById("home");
  let frame = 0;

  function updateHeader() {
    frame = 0;
    const maximum = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = maximum > 0 ? Math.min(1, Math.max(0, window.scrollY / maximum)) : 0;
    progress.style.transform = `scaleX(${ratio})`;

  }

  function scheduleHeader() {
    if (!frame) frame = requestAnimationFrame(updateHeader);
  }
  window.addEventListener("scroll", scheduleHeader, {passive: true});
  window.addEventListener("resize", scheduleHeader);
  window.addEventListener("hashchange", scheduleHeader);
  updateHeader();

  const fullscreen = document.getElementById("presentation-toggle");
  if (document.fullscreenEnabled) {
    fullscreen.hidden = false;
    fullscreen.addEventListener("click", async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
        fullscreen.removeAttribute("title");
      } catch {
        fullscreen.title = "当前浏览器未允许全屏，可用浏览器菜单开启全屏。";
      }
    });
    document.addEventListener("fullscreenchange", () => {
      const active = Boolean(document.fullscreenElement);
      fullscreen.textContent = active ? "退出全屏" : "全屏展示";
      fullscreen.setAttribute("aria-pressed", String(active));
      scheduleHeader();
    });
  }

  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
  if (motion.matches && "IntersectionObserver" in window) {
    document.documentElement.classList.add("can-reveal");
    const reveal = new IntersectionObserver(entries => {
      for (const {target, isIntersecting} of entries) {
        if (!isIntersecting) continue;
        target.classList.remove("has-not-revealed");
        reveal.unobserve(target);
      }
    }, {rootMargin: "0px 0px 20px", threshold: .05});
    for (const block of main.querySelectorAll("[data-reveal]")) {
      block.classList.add("has-not-revealed");
      reveal.observe(block);
    }
  }

}
