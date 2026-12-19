/* case-extras.js — extras for case-study pages: breadcrumb, team tooltips, a full-screen image viewer (lightbox) and a friendly right-click menu.
   Loads after case-study.js. */
(function () {
  const D = window.ILLIA;
  const R = D.R;
  const slug = document.documentElement.dataset.slug;
  const me = [...D.projects, ...D.experiments, ...D.locked].find((p) => p.slug === slug);
  const home = D.experiments.some((p) => p.slug === slug) ? [R("vibe-coded.html"), "Experiments"] : [R("index.html#work"), "Work"];   // where Back leads
  const toast = (t) => (D.toast ? D.toast(t) : null);

  /* ---------- going back: if you came from the page Back leads to, use real history so it comes back exactly where you left it ---------- */
  const clean = (p) => p.replace(/(index)?\.html$/, "");
  const cameFromHome = () => { try { const r = new URL(document.referrer), h = new URL(home[0], location.href); return r.origin === location.origin && clean(r.pathname) === clean(h.pathname); } catch (e) { return false; } };
  let moved = false;   // a jump to a section adds a history step, so after one Back uses the plain link
  addEventListener("hashchange", () => { moved = true; });
  const goBack = (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; if (!moved && cameFromHome() && history.length > 1) { e.preventDefault(); history.back(); } };
  const barBack = document.querySelector(".secbar__back"); if (barBack) barBack.addEventListener("click", goBack);

  /* ---------- breadcrumb with the Back link: "← Work / This project" ---------- */
  const hero = document.querySelector(".cs-hero");
  if (hero && me) {
    const nav = document.createElement("nav");
    nav.className = "crumbs"; nav.setAttribute("aria-label", "Breadcrumb");
    nav.innerHTML = `<a class="crumbs__back" href="${home[0]}"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>${home[1]}</a><i>/</i><span aria-current="page">${me.name}</span>`;
    hero.prepend(nav);
    nav.querySelector(".crumbs__back").addEventListener("click", goBack);
  }

  /* ---------- the floating menu hides while you scroll down and comes back when you scroll up (like iOS) ---------- */
  (function autoHideDock() {
    const dock = document.querySelector(".dock"); if (!dock) return;
    let last = scrollY, ticking = false;
    const update = () => {
      const y = Math.max(0, scrollY), d = y - last;
      if (y < 80 || d < -6 || dock.contains(document.activeElement)) dock.classList.remove("is-hidden");
      else if (d > 6) dock.classList.add("is-hidden");
      if (Math.abs(d) > 6 || y < 80) last = y;
      ticking = false;
    };
    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    addEventListener("keydown", (e) => { if (e.key === "Tab") dock.classList.remove("is-hidden"); });
  })();

  /* ---------- before/after wipe: drag, touch or arrow keys. Takes two pictures, or two videos that play in step ---------- */
  document.querySelectorAll("[data-ba]").forEach((box) => {
    const pics = [...box.querySelectorAll("img, video")], film = pics[0]?.tagName === "VIDEO"; if (pics.length !== 2) return;
    const ba = document.createElement("div"), names = document.createElement("div");
    ba.className = "ba"; names.className = "ba__names";
    pics.forEach((p) => { const i = p.cloneNode(true); i.className = ""; if (film) { i.muted = true; i.preload = "auto"; i.removeAttribute("loop"); ba.append(i); return; } i.decoding = "sync"; i.loading = "eager"; i.draggable = false; ba.append(i); });
    ba.insertAdjacentHTML("beforeend", `<span class="ba__line"></span><input type="range" min="0" max="100" value="50" aria-label="Compare before and now">`);
    names.innerHTML = "<span>Before</span><span>Now</span>";
    box.querySelector(".figure-grid").replaceWith(ba, names);
    const cap = box.querySelector("figcaption"); if (cap) cap.hidden = false;
    const r = ba.querySelector("input"); let on = false;
    const set = (v) => { v = Math.max(0, Math.min(100, v)); ba.style.setProperty("--at", v + "%"); r.value = v; r.setAttribute("aria-valuetext", Math.round(v) + "% before"); };
    const at = (e) => { const q = ba.getBoundingClientRect(); set(((e.clientX - q.left) / q.width) * 100); };
    ba.addEventListener("pointerdown", (e) => { if (e.button) return; on = true; ba.setPointerCapture(e.pointerId); at(e); });
    ba.addEventListener("pointermove", (e) => { if (on) at(e); });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach((n) => ba.addEventListener(n, () => { on = false; }));
    r.addEventListener("input", () => set(+r.value)); set(50);
    if (film) playTogether(ba);
  });

  /* two videos as one: the first leads, the second is nudged back whenever it drifts; both wait if either is still loading */
  function playTogether(ba) {
    const [a, b] = ba.querySelectorAll("video"), btn = document.createElement("button");
    const PLAY = '<svg viewBox="0 0 16 16"><path d="M4 2l10 6-10 6z"/></svg>', PAUSE = '<svg viewBox="0 0 16 16"><path d="M3 2h4v12H3zM9 2h4v12H9z"/></svg>';
    let want = !matchMedia("(prefers-reduced-motion: reduce)").matches, seen = false, raf = 0;
    const ready = () => a.readyState > 2 && b.readyState > 2;
    const show = () => { const on = want && seen; btn.innerHTML = on ? PAUSE : PLAY; btn.setAttribute("aria-label", on ? "Pause both videos" : "Play both videos"); };
    const tick = () => {
      if (!want || !seen) return;
      if (a.seeking || b.seeking) { raf = requestAnimationFrame(tick); return; }   // let a jump finish before judging the drift
      const end = Math.min(a.duration || 1e9, b.duration || 1e9);
      if (a.ended || b.ended || a.currentTime >= end - 0.03) { a.currentTime = b.currentTime = 0; }
      if (!ready()) { a.pause(); b.pause(); }
      else {
        if (Math.abs(a.currentTime - b.currentTime) > 0.06) b.currentTime = a.currentTime;
        if (a.paused) a.play().catch(() => {}); if (b.paused) b.play().catch(() => {});
      }
      raf = requestAnimationFrame(tick);
    };
    const run = () => { cancelAnimationFrame(raf); show(); if (want && seen) tick(); else { a.pause(); b.pause(); b.currentTime = a.currentTime; } };
    btn.type = "button"; btn.className = "cs-vid__btn"; ba.append(btn);
    btn.addEventListener("pointerdown", (e) => e.stopPropagation());
    btn.addEventListener("click", () => { want = !want; run(); });
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }, { threshold: 0.25 }).observe(ba);
  }

  /* ---------- section bar: options come up one by one ---------- */
  document.querySelectorAll(".secbar__list a").forEach((a, i) => a.style.setProperty("--i", i));

  /* ---------- team: overlapping avatars with a tooltip each ---------- */
  const ROLES = {
    Me: ["Illia Strikhar", "Senior Product Designer"],
    PM: ["Product manager", "Prioritized the roadmap."],
    CEO: ["CEO", "Set the direction."],
    FE: ["Frontend engineer", "Built the interface."],
    BE: ["Backend engineer", "Built the APIs and data behind the screens."],
    iOS: ["iOS engineer", "Shipped the native app."],
    Android: ["Android engineer", "Shipped the Android app."],
    Marketing: ["Marketing", "Looked after the brand and campaigns."],
    Product: ["Product", "Owned the problem and the roadmap."],
    Founder: ["Founder", "I worked with them directly."],
    Engineering: ["Engineering", "Built and shipped what we designed."],
    PO: ["Product owner", "Set the priorities and decided the trade-offs with me."],
    CP: ["Client partners", "Set the direction and chose the look with me."],
    PL: ["Product lead", "Part of the team on this project."],
    E: ["Engineer", "Builds it, working with coding agents."],
    Dev: ["Developer", "Built and shipped the app."],
    PD: ["Product designer", "Designed the editor with me."],
    Eng: ["Engineering", "Geometry and full-stack engineers."],
  };
  const myRole = [...document.querySelectorAll(".overview h4")].find((h) => /role/i.test(h.textContent));
  document.querySelectorAll(".team-chips span").forEach((chip) => {
    const key = chip.textContent.trim();
    let [title, desc] = ROLES[key] || [key, "Part of the team on this project."];
    if (key === "Me" && myRole && myRole.nextElementSibling) desc = myRole.nextElementSibling.textContent.trim();
    chip.tabIndex = 0; chip.setAttribute("role", "img"); chip.setAttribute("aria-label", `${title}: ${desc}`);
    const tip = document.createElement("i"); tip.className = "tip"; tip.innerHTML = `<b>${title}</b>${desc}`;
    chip.append(tip);
  });

  /* ---------- the images ---------- */
  const imgs = [...document.querySelectorAll(".cs-hero > .media img, .cs-body .media img")];
  const captionOf = (img) => { const f = img.closest("figure"); const c = f && f.querySelector("figcaption"); return c ? c.textContent.trim() : img.alt || ""; };
  imgs.forEach((im, i) => {
    im.draggable = false;
    im.addEventListener("click", () => openLB(i, im));
    im.addEventListener("contextmenu", (e) => showMenu(e, im));
  });

  /* ---------- lightbox ---------- */
  let lb = null, cur = 0;
  function openLB(i, from) {
    cur = i;
    lb = document.createElement("div");
    lb.className = "lb"; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true"); lb.setAttribute("aria-label", "Image viewer");
    lb.innerHTML = `<img class="lb__img" alt=""><button class="lb__x" type="button" aria-label="Close">×</button>` +
      (imgs.length > 1 ? `<button class="lb__nav lb__nav--prev" type="button" aria-label="Previous">‹</button><button class="lb__nav lb__nav--next" type="button" aria-label="Next">›</button>` : "") +
      `<div class="lb__cap"><b data-n></b><span data-c></span></div>`;
    document.body.append(lb); document.documentElement.style.overflow = "hidden";
    const img = lb.querySelector(".lb__img");
    img.addEventListener("contextmenu", (e) => showMenu(e, img));
    const set = (n) => { cur = (n + imgs.length) % imgs.length; img.src = imgs[cur].currentSrc || imgs[cur].src; img.dataset.src = imgs[cur].currentSrc || imgs[cur].src; lb.querySelector("[data-n]").textContent = String(cur + 1).padStart(2, "0") + " / " + String(imgs.length).padStart(2, "0"); lb.querySelector("[data-c]").textContent = captionOf(imgs[cur]); };
    set(i);
    requestAnimationFrame(() => {
      lb.classList.add("is-open");
      /* grow from where the thumbnail was (FLIP) */
      if (from && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const a = from.getBoundingClientRect();
        const go = () => { const b = img.getBoundingClientRect(); if (!b.width) return; img.animate([{ transform: `translate(${a.left + a.width / 2 - (b.left + b.width / 2)}px, ${a.top + a.height / 2 - (b.top + b.height / 2)}px) scale(${a.width / b.width})` }, { transform: "none" }], { duration: 420, easing: "cubic-bezier(.2,.8,.2,1)" }); };
        img.complete ? go() : (img.onload = go);
      }
    });
    lb.addEventListener("click", (e) => { if (e.target === lb || e.target.closest(".lb__x")) closeLB(); });
    lb.querySelector(".lb__nav--prev")?.addEventListener("click", (e) => { e.stopPropagation(); set(cur - 1); });
    lb.querySelector(".lb__nav--next")?.addEventListener("click", (e) => { e.stopPropagation(); set(cur + 1); });
    lb._set = set;
  }
  function closeLB() { if (!lb) return; const el = lb; lb = null; el.classList.remove("is-open"); document.documentElement.style.overflow = ""; setTimeout(() => el.remove(), 260); hideMenu(); }
  addEventListener("keydown", (e) => {
    if (e.key === "Escape") { if (menu && menu.classList.contains("is-open")) hideMenu(); else closeLB(); }
    if (lb && e.key === "ArrowRight") lb._set(cur + 1);
    if (lb && e.key === "ArrowLeft") lb._set(cur - 1);
  });

  /* ---------- the right-click menu ---------- */
  let menu = null;
  const abs = (u) => new URL(u, location.href).href;
  const fileName = (u) => decodeURIComponent((u.split("?")[0].split("/").pop() || "image.png"));
  async function blobOf(u) { const r = await fetch(u); return r.blob(); }
  async function toPng(b) { if (b.type === "image/png") return b; const bm = await createImageBitmap(b); const c = document.createElement("canvas"); c.width = bm.width; c.height = bm.height; c.getContext("2d").drawImage(bm, 0, 0); return new Promise((res) => c.toBlob(res, "image/png")); }
  const actions = {
    open: (u) => window.open(abs(u), "_blank", "noopener"),
    save: async (u) => { const b = await blobOf(u); const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = fileName(u); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 3000); toast("Saved. Thank you."); },
    copy: async (u) => { try { const png = await toPng(await blobOf(u)); await navigator.clipboard.write([new ClipboardItem({ "image/png": png })]); toast("Image copied."); } catch (e) { toast("Couldn't copy the image in this browser."); } },
    link: async (u) => { try { await navigator.clipboard.writeText(abs(u)); toast("Image address copied."); } catch (e) { toast("Couldn't copy the address."); } },
  };
  function buildMenu() {
    menu = document.createElement("div"); menu.className = "cmenu"; menu.setAttribute("role", "menu");
    menu.innerHTML = `<div class="cmenu__hello">I'm glad you like my work.<small>Take a closer look, keep a copy, or say hi.</small></div>
      <button type="button" role="menuitem" data-a="open">Open image in new tab</button>
      <button type="button" role="menuitem" data-a="save">Save image as…</button>
      <button type="button" role="menuitem" data-a="copy">Copy image</button>
      <button type="button" role="menuitem" data-a="link">Copy image address</button>
      <hr><a class="cmenu__say" role="menuitem" href="${R("contact.html")}"><span>Contact me</span><span aria-hidden="true">→</span></a>`;
    document.body.append(menu);
    menu.addEventListener("click", async (e) => { const b = e.target.closest("[data-a]"); if (!b) return; const u = menu.dataset.src; hideMenu(); await actions[b.dataset.a](u); });
    addEventListener("click", (e) => { if (!e.target.closest(".cmenu")) hideMenu(); });
    addEventListener("scroll", hideMenu, { passive: true });
    addEventListener("resize", hideMenu);
  }
  function showMenu(e, img) {
    e.preventDefault(); e.stopPropagation();
    if (!menu) buildMenu();
    menu.dataset.src = img.dataset.src || img.currentSrc || img.src;
    menu.classList.add("is-open");
    const w = 262, h = menu.offsetHeight || 260;
    menu.style.left = Math.min(e.clientX, innerWidth - w - 10) + "px";
    menu.style.top = Math.min(e.clientY, innerHeight - h - 10) + "px";
    menu.querySelector("button")?.focus({ preventScroll: true });
  }
  function hideMenu() { if (menu) menu.classList.remove("is-open"); }
})();

/* ---------- the logo beside the title is the project's thumbnail: click it to go back; small files are not blown up ---------- */
(function logoThumb() {
  const D = window.ILLIA, R = D.R;
  const logo = document.querySelector(".cs-logo"); if (!logo) return;
  const link = document.createElement("a"); link.className = "cs-logo-link"; link.href = document.querySelector(".crumbs__back")?.href || R("index.html#work"); link.setAttribute("aria-label", "Back"); link.title = "Back";
  logo.replaceWith(link); link.append(logo);
  link.addEventListener("click", (e) => { try { const r = new URL(document.referrer); if (r.origin === location.origin && /(^|\/)(index\.html)?$/.test(r.pathname) && history.length > 1) { e.preventDefault(); history.back(); } } catch (x) {} });
  const fit = () => { if (logo.naturalWidth && logo.naturalWidth < 120) { const px = Math.round(logo.naturalWidth * 1.25); logo.style.width = logo.style.height = px + "px"; logo.style.marginTop = ".5em"; } };
  logo.complete ? fit() : logo.addEventListener("load", fit);
  /* the rest of the page arrives after the title, one piece at a time */
  document.querySelectorAll(".cs-hero > .reveal, .cs-hero > .cs-titlerow .reveal").forEach((el, i) => el.style.setProperty("--reveal-delay", 60 + i * 70 + "ms"));
})();

/* ---------- the table of contents waits until you scroll ---------- */
(function tocOnScroll() {
  const bar = document.querySelector(".secbar"); if (!bar) return;
  const update = () => { bar.classList.toggle("is-visible", scrollY > 60); if (scrollY <= 60) { bar.classList.remove("is-open"); const b = bar.querySelector(".secbar__btn"); if (b) b.setAttribute("aria-expanded", "false"); } };
  addEventListener("scroll", update, { passive: true }); update();
})();

/* ---------- small cover thumbnail beside the title (shown by the "Small thumbnail" look); click it to go back ---------- */
(function coverThumb() {
  const D = window.ILLIA, R = D.R, slug = document.documentElement.dataset.slug;
  const big = document.querySelector(".cs-hero > .media img, .cs-hero > .media video"), row = document.querySelector(".cs-titlerow"); if (!big || !row) return;
  const a = document.createElement("a"); a.className = "cs-thumb"; a.href = document.querySelector(".crumbs__back")?.href || R("index.html#work"); a.title = "Back"; a.setAttribute("aria-label", "Back");
  const img = document.createElement("img"); img.alt = ""; img.src = big.poster || big.currentSrc || big.src;
  const frame = big.closest(".media"); if (frame && frame.dataset.tone) a.dataset.tone = frame.dataset.tone;
  a.style.viewTransitionName = "cover-" + slug;
  a.append(img); row.prepend(a);
  a.addEventListener("click", (e) => { try { const r = new URL(document.referrer); if (r.origin === location.origin && /(^|\/)(index\.html)?$/.test(r.pathname) && history.length > 1) { e.preventDefault(); history.back(); } } catch (x) {} });
})();
