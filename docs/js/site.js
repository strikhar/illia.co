/* site.js — shared chrome (top bar, notebook edge-tabs, footer, assistant bubble), scroll reveal,
   toast, and the easter eggs described in design-superr.md §9. Depends on data.js. */

(function () {
  const D = window.ILLIA;
  const R = D.R;
  const html = document.documentElement;
  const body = document.body;
  const isHome = !!document.querySelector("[data-page='home']");
  const path = location.pathname;

  /* ---------- theme (superr is the theme; ?theme=david still works for comparison) ---------- */
  const params = new URLSearchParams(location.search);
  const t = params.get("theme");
  if (t === "david" || t === "superr") html.dataset.theme = t;

  /* ---------- helpers ---------- */
  const h = (tag, attrs = {}, ...kids) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "class") el.className = v;
      else if (k === "html") el.innerHTML = v;
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else if (v !== null && v !== undefined) el.setAttribute(k, v);
    }
    for (const k of kids.flat()) if (k != null) el.append(k.nodeType ? k : document.createTextNode(k));
    return el;
  };
  const ICON = {
    scribble: '<svg class="scribble" viewBox="0 0 100 14" preserveAspectRatio="none" aria-hidden="true"><path d="M2 9c18-6 38-7 60-5 12 1 24 2 36 1-20 3-45 4-66 2 8-3 20-4 32-3"/></svg>',
    spark: '<span class="spark" aria-hidden="true">✦</span>',
    arrow: '<svg class="arrow" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  };
  const isActive = (n) => (n.label === "Home" ? isHome : n.match.test(path));

  /* ---------- circle mark: live from the Tweaks settings (grain size, solid mass, direction, roughness, reshuffle) ---------- */
  function readMark() {
    let st = {}; try { st = JSON.parse(localStorage.getItem("illia-tweaks") || "{}"); } catch (e) {}
    const M = window.ILLIA_MARK, d = M.DEFAULTS;
    const num = (v, def) => (v === undefined || v === "" || isNaN(+v) ? def : +v);
    window.ILLIA._cycle = window.ILLIA._cycle || 0;
    return { shape: (M.SHAPES.indexOf(st.markShape === "circle" ? "blocks" : st.markShape) > -1 ? (st.markShape === "circle" ? "blocks" : st.markShape) : "wobble"), seed: num(st.markSeed, d.seed) + (window.ILLIA._cycleOn ? window.ILLIA._cycle : 0), n: M.nFromSize(num(st.markSize, 10)), angle: num(st.markAngle, d.angle), solid: num(st.markSolid, d.solid * 100) / 100, rough: num(st.markRough, d.rough * 100) / 100 };
  }
  const markSvg = (o) => `<svg viewBox="0 0 100 100" focusable="false">${window.ILLIA_MARK.build(o).body}</svg>`;

  /* ---------- top bar (small pills) + optional floating bottom menu (tweakable) ---------- */
  function renderHeader() {
    const mount = document.querySelector("[data-header]");
    if (!mount) return;
    const isExperiment = D.experiments.some((p) => p.slug === document.documentElement.dataset.slug);
    const items = [
      ["Work", R("index.html#work"), /\/work\//.test(path) && !isExperiment, "work"],
      ["Experiments", R("vibe-coded.html"), /vibe-coded\.html$/.test(path) || isExperiment, "experiments"],
      ["About", R("about.html"), /about\.html$/.test(path), "about"],
      ["Contact", R("contact.html"), /contact\.html$/.test(path), "contact"],
    ];
    const link = (it) => h("a", { href: it[1], class: it[2] ? "is-active" : "", "data-key": it[3] }, it[0]);
    const ask = () => h("button", { type: "button", "data-llm-open": "" }, "Ask Illia");
    mount.className = "site-header";
    mount.append(h("div", { class: "site-header__in" },
      h("a", { class: "brand", href: R("index.html"), "aria-label": "Illia Strikhar, home" }, h("span", { class: "brand__mark", "aria-hidden": "true", html: markSvg(readMark()), "data-shape": readMark().shape }), h("span", { class: "brand__name" }, "Illia Strikhar")),
      h("nav", { class: "pills", "aria-label": "Primary" }, ...items.map(link), ask())));
    /* the mark rebuilds itself every 30 seconds: blocks "unprint", then print back in from the solid side outward. Hover the mark to replay. */
    const markEl = mount.querySelector(".brand__mark");
    const getBlocks = () => (markEl ? [...markEl.querySelectorAll(".b")] : []);
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let busy = false;
    const play = (el, i, out) => {
      const n = getBlocks().length, k = out ? n - 1 - i : i;
      return el.animate(out
        ? [{ opacity: 1, scale: "1" }, { opacity: 0, scale: "0.2" }]
        : [{ opacity: 0, scale: "0.15", offset: 0 }, { opacity: 1, scale: "1.18", offset: 0.62 }, { opacity: 1, scale: "1", offset: 1 }],
        { duration: out ? 260 : 620, delay: k * (out ? 8 : 26), easing: out ? "ease-in" : "cubic-bezier(.2,.7,.2,1)", fill: "both" });
    };
    function rebuild(first, shuffle) {
      let blocks = getBlocks();
      if (!blocks.length || calm || busy) return;
      busy = true;
      const finish = () => { getBlocks().forEach((b) => b.getAnimations().forEach((a) => { if (!(typeof CSSAnimation !== "undefined" && a instanceof CSSAnimation)) a.cancel(); })); busy = false; };
      const run = () => { const anims = getBlocks().map((b, i) => play(b, i, false)); Promise.all(anims.map((a) => a.finished)).then(finish).catch(() => { busy = false; }); };
      if (first) run();
      else {
        const outs = blocks.map((b, i) => play(b, i, true));
        Promise.all(outs.map((a) => a.finished)).then(() => {
          /* the "windows" mark shows a different arrangement each time it rebuilds, like flipping through interfaces */
          if (shuffle && markEl.dataset.shape === "panes") { window.ILLIA._cycle++; window.ILLIA._cycleOn = true; markEl.innerHTML = markSvg(readMark()); }
          run();
        }).catch(() => { busy = false; });
      }
    }
    /* the Tweaks panel calls this: redraw the mark with new settings and print it back in */
    window.ILLIA.markSet = () => { if (!markEl) return; window.ILLIA._cycleOn = false; getBlocks().forEach((b) => b.getAnimations().forEach((a) => { if (!(typeof CSSAnimation !== "undefined" && a instanceof CSSAnimation)) a.cancel(); })); busy = false; const o = readMark(); markEl.dataset.shape = o.shape; markEl.innerHTML = markSvg(o); const dm = document.querySelector(".dock__mark"); if (dm) { dm.dataset.shape = o.shape; dm.innerHTML = markSvg(o); } rebuild(true); };
    rebuild(true);
    setInterval(() => { if (!document.hidden && markEl.dataset.shape === "panes") rebuild(false, true); }, 30000);
    /* The menu: links on the top row (Work, Experiments, About) with "Say hi" as the one filled pill; under them an ask box that
       takes a typed question or one of the suggested prompts and hands it to the Illia LLM panel. The header stays minimal: just the mark.
       The "One row" Tweak brings back a single row of equal pills (with Contact and Ask Illia). */
    const contactItem = items.find((it) => it[3] === "contact");
    const cLink = link(contactItem); cLink.classList.add("dock__row-only");
    const askBtn = ask(); askBtn.classList.add("dock__row-only");
    const logoLink = isHome ? null : h("a", { href: R("index.html"), class: "dock__logo", "data-key": "home", "aria-label": "Home", title: "Home", html: `<span class="dock__mark" data-shape="${readMark().shape}" aria-hidden="true">${markSvg(readMark())}</span>` });
    const sayHi = h("a", { href: R("contact.html"), class: "dock__say dock__tier-only" }, "Say hi");
    const links = h("div", { class: "dock__links" }, logoLink, ...items.filter((it) => it[3] !== "contact").map(link), sayHi, cLink, askBtn);

    /* the ask box: a sparkle, a field that shows a suggested prompt you can use (click it, press Enter or Tab), and a send button */
    const PROMPTS = ["Which project should I read first?", "What did you do at Variant3D?", "How do you use AI?", "Are you available to hire?", "Where are you based?"];
    const SPARK = '<svg class="spark-ai" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path class="spark-ai__big" d="M10 1.6C10.9 7.4 13.4 10.2 18.6 12C13.4 13.8 10.9 16.6 10 22.4C9.1 16.6 6.6 13.8 1.4 12C6.6 10.2 9.1 7.4 10 1.6Z"/><path class="spark-ai__small" d="M19.2 1.2C19.5 3.3 20.3 4.2 22.4 4.6C20.3 5 19.5 5.9 19.2 8C18.9 5.9 18.1 5 16 4.6C18.1 4.2 18.9 3.3 19.2 1.2Z"/></svg>';
    askBtn.insertAdjacentHTML("afterbegin", `<img class="dock__me" src="${R("assets/about/portfolio-photo-sm.jpg")}" alt="" width="26" height="26" draggable="false">`);   // my photo, shown only in the slim menu
    let pi = 0;
    const askInput = h("input", { type: "text", name: "q", autocomplete: "off", "aria-label": "Ask Illia anything", enterkeyhint: "send", placeholder: "" });
    const suggest = h("button", { type: "button", class: "dock__suggest", "aria-label": "Ask this: " + PROMPTS[0] }, PROMPTS[0]);
    const askForm = h("form", { class: "dock__ask dock__tier-only", "aria-label": "Ask Illia" },
      h("span", { class: "dock__spark", html: SPARK }),
      h("div", { class: "dock__field" }, askInput, suggest),
      h("button", { type: "submit", class: "dock__send", "aria-label": "Ask", html: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg>' }));
    const send = (q) => {
      askInput.value = ""; syncSuggest();
      if (window.ILLIA.llmOpen) window.ILLIA.llmOpen();
      if (q) setTimeout(() => { const f = document.querySelector("[data-llm-form] input"); if (f) { f.value = q; f.form.requestSubmit(); } }, 280);
    };
    const syncSuggest = () => { askForm.classList.toggle("has-text", !!askInput.value); };
    askInput.addEventListener("input", syncSuggest);
    askInput.addEventListener("keydown", (e) => { if (e.key === "Tab" && !askInput.value && !e.shiftKey) { e.preventDefault(); askInput.value = PROMPTS[pi]; syncSuggest(); } });   // Tab accepts the suggestion into the field, ready to edit
    suggest.addEventListener("click", () => send(PROMPTS[pi]));                                                                                                      // clicking it asks it
    askForm.addEventListener("submit", (e) => { e.preventDefault(); const q = askInput.value.trim(); send(q || PROMPTS[pi]); });                                   // Enter on an empty field asks the suggestion
    setInterval(() => { if (!askInput.value && document.activeElement !== askInput) { suggest.classList.add("is-out"); setTimeout(() => { pi = (pi + 1) % PROMPTS.length; suggest.textContent = PROMPTS[pi]; suggest.setAttribute("aria-label", "Ask this: " + PROMPTS[pi]); suggest.classList.remove("is-out"); }, 260); } }, 5200);
    const solo = h("a", { href: R("contact.html"), class: "dock__solo" }, "Contact");   // used by the two-pill menu
    const dock = h("nav", { class: "dock", "aria-label": "Menu" }, links, askForm, solo);
    body.append(dock);
    if (isHome) {
      /* Home is active at the top of the page, Work once the work section is on screen. Hidden sections are ignored. */
      const workEl = document.getElementById("work");
      const spy = () => {
        const onWork = !!workEl && workEl.offsetParent !== null && workEl.getBoundingClientRect().top < window.innerHeight * 0.45;
        dock.querySelectorAll("a[data-key]").forEach((a) => a.classList.toggle("is-active", a.dataset.key === (onWork ? "work" : "home")));
      };
      addEventListener("scroll", spy, { passive: true }); spy();
    }
  }

  /* ---------- notebook edge-tabs (site nav once the top bar is gone; case-study.js replaces them with section tabs) ---------- */
  function renderEdgeTabs() {
    if (document.querySelector("[data-edge-tabs]")) return; // a page may render its own
    if (body.dataset.page === "case-study") return; // case studies get an "On this page" card instead (case-study.js)
    const tabs = h("nav", { class: "edge-tabs", "data-edge-tabs": "", "aria-label": "Site" });
    D.nav.forEach((n) => tabs.append(h("a", { class: "edge-tab" + (isActive(n) ? " is-active" : ""), href: n.href }, h("span", {}, n.label), h("i", { "aria-hidden": "true" }))));
    tabs.append(h("button", { class: "edge-tab edge-tab--llm", type: "button", "data-llm-open": "" }, h("span", { html: ICON.spark + " Illia LLM" }), h("i", { "aria-hidden": "true" })));
    body.append(tabs);
    const header = document.querySelector(".site-header");
    const update = () => tabs.classList.toggle("is-visible", !header || window.scrollY > header.offsetTop + header.offsetHeight + 80);
    window.addEventListener("scroll", update, { passive: true });
    update();
  }
  window.ILLIA.edgeTabsUpdate = null;

  /* ---------- weight wave: letters get thinner near the pointer and thicker in a ring around it (Exposure's EXPO axis), eased with a spring.
     Used by the footer wordmark and the homepage headline. letters = array of elements whose font-variation-settings read var(--e). ---------- */
  function weightWave(letters, o) {
    const opt = Object.assign({ rest: -25, radius: 170, amp: 95, squash: 0.55, scope: document.body }, o);
    const cur = letters.map(() => opt.rest);
    let mx = -1e4, my = -1e4, raf = 0, visible = false;
    const profile = (t) => (1 - 2.2 * t * t) * Math.exp(-1.2 * t * t);
    function frame() {
      let busy = false;
      letters.forEach((l, i) => {
        const r = l.getBoundingClientRect();
        const d = Math.hypot(mx - (r.left + r.width / 2), (my - (r.top + r.height / 2)) * opt.squash);
        const tgt = Math.max(-85, Math.min(100, opt.rest + opt.amp * profile(Math.min(d / opt.radius, 2.4))));
        const dv = tgt - cur[i];
        if (Math.abs(dv) > 0.15) { cur[i] += dv * 0.16; busy = true; l.style.setProperty("--e", cur[i].toFixed(1)); }
      });
      raf = busy && visible ? requestAnimationFrame(frame) : 0;
    }
    const kick = () => { if (!raf && visible) raf = requestAnimationFrame(frame); };
    new IntersectionObserver((es) => { visible = es[0].isIntersecting; kick(); }).observe(opt.scope);
    opt.scope.addEventListener("pointermove", (e) => { if (e.pointerType === "touch") return; mx = e.clientX; my = e.clientY; kick(); });
    opt.scope.addEventListener("pointerleave", () => { mx = my = -1e4; kick(); });
  }
  window.ILLIA.weightWave = weightWave;

  const FOOT_ICON = {
    cv: '<span class="cvtxt">CV</span>',
    li: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>',
    ig: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6" fill="currentColor"/></svg>',
    gh: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>'
  };

  /* "Talk to your LLM about Illia": open the visitor's own assistant with a ready question. Gemini has no prefill link, so we copy the question and open it. */
  const ASK = "Tell me about Illia Strikhar, a product designer from New York. https://illia.co";
  const LLMS = [["Grok", "https://grok.com/?q=", "grok"], ["Claude", "https://claude.ai/new?q=", "claude"], ["ChatGPT", "https://chatgpt.com/?q=", "chatgpt"], ["Gemini", "https://gemini.google.com/app", "gemini"]];
  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".llmpick__btn"); const open = document.querySelector(".llmpick.is-open");
    if (btn) { const box = btn.parentElement; const on = !box.classList.contains("is-open"); box.classList.toggle("is-open", on); btn.setAttribute("aria-expanded", on); return; }
    const a = e.target.closest("[data-llm]");
    if (a) {
      e.preventDefault(); const name = a.dataset.llm; const url = LLMS.find((l) => l[0] === name)[1];
      if (name === "Gemini") { try { navigator.clipboard.writeText(ASK); toast("Question copied. Paste it into Gemini."); } catch (err) {} window.open(url, "_blank", "noopener"); }
      else window.open(url + encodeURIComponent(ASK), "_blank", "noopener");
    }
    if (open) { open.classList.remove("is-open"); open.querySelector(".llmpick__btn").setAttribute("aria-expanded", "false"); }
  });

  /* ---------- footer: quiet, with a wordmark whose letters sharpen toward the cursor (Exposure's EXPO axis) ---------- */
  function renderFooter() {
    const mount = document.querySelector("[data-footer]");
    if (!mount) return;
    mount.className = "site-footer";
    const year = new Date().getFullYear();
    const ghost = h("div", { class: "ghost", "aria-hidden": "true" }, ..."Illia Strikhar".split("").map((c) => h("span", {}, c === " " ? "\u00a0" : c)));
    mount.append(
      h("div", { class: "container fcta" },
        h("div", {},
          h("h3", {}, "Like what you see?", h("br"), "Get in touch."),
          h("a", { class: "email-chip", href: D.contact.mailto, "aria-label": "Write an email to " + D.contact.email, html: `<span>${D.contact.email}</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/></svg>` })),
        h("div", { class: "connect" },
          h("ul", { class: "connect__icons", "aria-label": "Links" },
            ...[["Résumé", D.contact.resume, FOOT_ICON.cv], ["LinkedIn", D.contact.linkedin, FOOT_ICON.li], ["Instagram", D.contact.instagram, FOOT_ICON.ig], ["GitHub", D.contact.github, FOOT_ICON.gh]].map(([l, u, svg]) => h("li", {}, h("a", { href: u, target: "_blank", rel: "noopener", "aria-label": l, title: l, html: svg })))),
          h("p", { class: "connect__ask" }, h("span", { class: "llmpick", html: `<button type="button" class="llmpick__btn" aria-haspopup="true" aria-expanded="false">Talk to your LLM about Illia <svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m2.5 4.5 3.5 3.5 3.5-3.5"/></svg></button><ul class="llmpick__menu" role="menu">${LLMS.map(([n, , s]) => `<li role="none"><a role="menuitem" href="#" data-llm="${n}"><img src="${R("assets/tools/" + s + ".png")}" alt="" width="22" height="22">${n}</a></li>`).join("")}</ul>` }), " · ", h("button", { type: "button", "data-gift-open": "" }, "A small gift for you"))),
        h("div", { class: "legal" }, `© ${year} Illia Strikhar · Set in Fraunces and Inter · Printed in New York`)),
      ghost);
    const letters = [...ghost.children];
    letters.forEach((l, i) => l.style.setProperty("--k", i));
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { ghost.classList.add("is-in"); return; }
    /* 1) the wordmark develops like a print the first time you reach it */
    new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { ghost.classList.add("is-in"); io.disconnect(); } }, { threshold: 0.25 }).observe(ghost);
    /* 2) hover: thinner at the pointer, a thicker ring around it */
    weightWave(letters, { scope: mount });
  }

  /* ---------- assistant bubble ---------- */
  function renderBubble() {
    body.append(h("button", { class: "llm-bubble", type: "button", "data-llm-open": "", "aria-label": "Open Illia LLM" },
      h("img", { src: R("assets/about/portfolio-photo-sm.jpg"), alt: "" }),
      h("span", { class: "llm-bubble__dot", "aria-hidden": "true" }),
      h("span", { class: "llm-bubble__hint", "aria-hidden": "true" }, "ask me anything ✦")
    ));
  }

  /* ---------- toast ---------- */
  let toastTimer;
  function toast(msg, ms = 2200) {
    let el = document.querySelector(".toast");
    if (!el) { el = h("div", { class: "toast", role: "status" }); body.append(el); }
    el.innerHTML = msg;
    requestAnimationFrame(() => el.classList.add("is-visible"));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-visible"), ms);
  }
  window.ILLIA.toast = toast;

  /* ---------- reveal on scroll ---------- */
  function reveal() {
    /* elements are looked up fresh each time (and new ones are observed as they are added), so content rendered after load, like the work tiles, still fades in */
    const pending = () => [...document.querySelectorAll(".reveal:not(.is-in)")];
    const inView = (e, k) => { const r = e.getBoundingClientRect(); return r.top < window.innerHeight * k && r.bottom > 0; };
    let io = null;
    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver((entries) => {
        entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    }
    const seen = new WeakSet();
    const scan = () => pending().forEach((e) => {
      if (inView(e, 1)) e.classList.add("is-in");
      else if (io && !seen.has(e)) { seen.add(e); io.observe(e); }
    });
    const check = () => pending().forEach((e) => { if (inView(e, 0.96)) e.classList.add("is-in"); });
    scan();
    new MutationObserver(() => { scan(); }).observe(document.body, { childList: true, subtree: true });
    let ticking = false;
    window.addEventListener("scroll", () => { if (ticking) return; ticking = true; requestAnimationFrame(() => { check(); ticking = false; }); }, { passive: true });
    window.addEventListener("load", () => { scan(); check(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(check);
    setTimeout(() => { scan(); check(); }, 1000);
    setTimeout(() => { scan(); check(); }, 2500);
  }

  /* ---------- copy-to-clipboard chips ---------- */
  function copyChips() {
    document.querySelectorAll("[data-copy]").forEach((el) => {
      el.addEventListener("click", async (ev) => {
        ev.preventDefault();
        try {
          await navigator.clipboard.writeText(el.dataset.copy);
          const old = el.innerHTML;
          el.classList.add("is-copied");
          el.innerHTML = "copied ✓";
          toast("Email copied. Say hi.");
          setTimeout(() => { el.classList.remove("is-copied"); el.innerHTML = old; }, 1800);
        } catch (e) { location.href = `mailto:${el.dataset.copy}`; }
      });
    });
  }

  /* ---------- easter egg: spotlight reveals the hidden grid + notes (design-superr.md §9.4) ---------- */
  function spotlight() {
    if (matchMedia("(pointer: coarse)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const layer = h("div", { class: "spotlight-layer", "aria-hidden": "true" });
    // One hidden note at a time, placed near the pointer when the grid lights up; a new random one each time.
    const PHRASES = [
      "pixels are people too", "you found the grid ✦", "hi@illia.co, if you're reading this", "nobody asked for this detail. I did it anyway",
      "design is an attitude", "ship it, then make it kind", "this margin is 24px on purpose", "say hi, I reply",
      "research first. always.", "a founder, a hypothesis, a lot of interviews", "made with Claude, directed by a human", "0→1 is my favorite number",
      "hover harder", "there is no dark mode. there is a flashlight", "I fuss over this stuff",
      "I audit the CSS so you don't have to", "NYC, via Ukraine", "there is a lock asleep on the 404 page", "try typing my name",
      "select any sentence and ask me about it", "humans, not users", "nice cursor, right?",
    ];
    const note = h("span", { class: "secret" });
    layer.append(note);
    body.prepend(layer);
    let idle, moved = 0, armed = true;
    function placeNote(x, y) {
      note.textContent = PHRASES[Math.floor(Math.random() * PHRASES.length)];
      const ang = Math.random() * Math.PI * 2, dist = 90 + Math.random() * 90;
      const nx = Math.min(Math.max(16, x + Math.cos(ang) * dist), window.innerWidth - 260);
      const ny = Math.min(Math.max(16, y + Math.sin(ang) * dist), window.innerHeight - 40);
      note.style.left = nx + "px"; note.style.top = ny + "px";
      note.style.transform = `rotate(${(Math.random() * 10 - 5).toFixed(1)}deg)`;
    }
    window.addEventListener("pointermove", (e) => {
      layer.style.setProperty("--mx", e.clientX + "px");
      layer.style.setProperty("--my", e.clientY + "px");
      const over = e.target.closest(".card, .btn, .media, .polaroid, .letter, .hero__card, .llm-sidebar, .nav-links, .edge-tabs, .toc, .llm-bubble, img, a, button, input, .sheet, .stat, .note, .figure, .overview");
      moved++;
      const on = !over && moved > 12;
      if (on && armed) { placeNote(e.clientX, e.clientY); armed = false; }
      layer.classList.toggle("is-on", on);
      const r = note.getBoundingClientRect();
      note.classList.toggle("is-lit", on && Math.hypot(r.left + r.width / 2 - e.clientX, r.top + r.height / 2 - e.clientY) < 190);
      clearTimeout(idle);
      idle = setTimeout(() => { layer.classList.remove("is-on"); armed = true; }, 1600);
    }, { passive: true });
  }

  /* ---------- easter egg: type "illia" anywhere → theme roulette (design-superr.md §9.7) ---------- */
  function roulette() {
    let buf = "", busy = false;
    window.addEventListener("keydown", (e) => {
      if (e.target.matches("input, textarea") || busy) return;
      buf = (buf + e.key.toLowerCase()).slice(-5);
      if (buf === "illia") {
        busy = true;
        const colours = ["#ff66cf", "#22c55e", "#3b82f6", "#ff6f1e"];
        let i = 0;
        toast("🎰 theme roulette");
        const iv = setInterval(() => { html.style.setProperty("--accent", colours[i++ % colours.length]); html.style.setProperty("--accent-text", colours[i % colours.length]); }, 420);
        setTimeout(() => { clearInterval(iv); html.style.removeProperty("--accent"); html.style.removeProperty("--accent-text"); busy = false; buf = ""; }, 3400);
      }
    });
  }

  /* ---------- easter egg: year stamps are draggable with a spring-back (design-superr.md §9.5) ---------- */
  function draggableStamps() {
    document.querySelectorAll(".stamp").forEach((el) => {
      el.classList.add("cursor-grab");
      let sx = 0, sy = 0, dragging = false;
      el.addEventListener("pointerdown", (e) => { dragging = true; sx = e.clientX; sy = e.clientY; el.setPointerCapture(e.pointerId); el.classList.add("is-grabbing"); el.style.transition = "none"; });
      el.addEventListener("pointermove", (e) => { if (!dragging) return; const dx = (e.clientX - sx) * 0.4, dy = (e.clientY - sy) * 0.4; el.style.transform = `translate(${dx}px, ${dy}px) rotate(${-6 + dx * 0.1}deg)`; });
      const end = () => { if (!dragging) return; dragging = false; el.classList.remove("is-grabbing"); el.style.transition = ""; el.style.transform = ""; };
      el.addEventListener("pointerup", end); el.addEventListener("pointercancel", end);
    });
  }

  /* ---------- wave counter: third wave says "ok, ok" (design-superr.md §9.2) ---------- */
  function wave() {
    const w = document.querySelector(".logo");
    if (!w) return;
    let n = 0;
    w.addEventListener("mouseenter", () => { n++; if (n === 3) toast("ok, ok 👋🏻"); if (n === 7) toast("you really like waving"); });
  }

  /* ---------- boot ---------- */
  renderHeader();
  renderFooter();
  reveal();
  copyChips();
})();
