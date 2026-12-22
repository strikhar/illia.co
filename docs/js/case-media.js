/* case-media.js — plays .cs-vid videos only while they are on screen, with a pause button.
   People who prefer reduced motion get the still poster and can press play. */
(function () {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const PLAY = '<svg viewBox="0 0 16 16"><path d="M4 2l10 6-10 6z"/></svg>', PAUSE = '<svg viewBox="0 0 16 16"><path d="M3 2h4v12H3zM9 2h4v12H9z"/></svg>';
  document.querySelectorAll(".cs-vid").forEach((box) => {
    const v = box.querySelector("video"), b = document.createElement("button");
    let stopped = still;
    b.type = "button"; b.className = "cs-vid__btn"; box.append(b);
    const show = () => { b.innerHTML = v.paused ? PLAY : PAUSE; b.setAttribute("aria-label", v.paused ? "Play video" : "Pause video"); };
    v.addEventListener("play", show); v.addEventListener("pause", show); show();
    b.addEventListener("click", () => { stopped = !v.paused; stopped ? v.pause() : v.play().catch(() => {}); });
    new IntersectionObserver(([e]) => { if (!e.isIntersecting) v.pause(); else if (!stopped) v.play().catch(() => {}); }, { threshold: 0.25 }).observe(v);
  });
})();

/* .site-embed: the button swaps the video for the live website, in the same spot, so nothing loads (or catches your scroll) until you ask.
   Without JavaScript, or with cmd/ctrl-click, the button is a normal link to the site. */
document.querySelectorAll(".site-embed").forEach((box) => {
  const go = box.querySelector(".site-embed__go");
  go.addEventListener("click", (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    const f = document.createElement("iframe");
    f.title = box.dataset.title; f.allow = "camera; clipboard-write; fullscreen"; f.src = go.href;
    box.querySelector("video").pause();
    box.classList.add("is-live");
    box.replaceChildren(f);
    f.focus();
  });
});
