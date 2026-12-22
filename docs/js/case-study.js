/* case-study.js — section edge-tabs ("on this page"), "more case studies" row, and the locked-page passcode check.
   Used by every page under /work/. Depends on data.js; must load after site.js. */

(function () {
  const D = window.ILLIA;

  /* ---------- sticky section bar: "← Work | 01 Context ⌄" with a numbered list. A page with one section gets Back and its name. case-extras.js wires the Back link ---------- */
  const sections = [...document.querySelectorAll(".cs-section[id]")];
  if (sections.length) {
    const pad = (n) => String(n + 1).padStart(2, "0");
    const name = (s) => s.dataset.toc || s.querySelector("h2")?.textContent || s.id;
    const bar = document.createElement("div");
    bar.className = "secbar";
    const slug = document.documentElement.dataset.slug, exp = D.experiments.some((p) => p.slug === slug);
    const self = [...D.projects, ...D.experiments, ...D.locked].find((p) => p.slug === slug);
    const back = `<a class="secbar__back" href="${D.R(exp ? "vibe-coded.html" : "index.html#work")}" aria-label="Back to ${exp ? "Experiments" : "Work"}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg><span>${exp ? "Experiments" : "Work"}</span></a>`;
    const many = sections.length > 1;
    bar.innerHTML = !many ? `<div class="secbar__row">${back}<span class="secbar__name">${self ? self.name : ""}</span></div>` : `<div class="secbar__row">${back}<button type="button" class="secbar__btn" aria-expanded="false"><span class="secbar__num">01</span><span class="secbar__name">${name(sections[0])}</span><svg class="secbar__chev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="m6 9 6 6 6-6"/></svg></button></div>
      <div class="secbar__list">${sections.map((s, i) => `<a href="#${s.id}" data-i="${i}"><span class="secbar__num">${pad(i)}</span>${name(s)}</a>`).join("")}</div>`;
    const hero = document.querySelector(".cs-hero");
    (hero || document.querySelector("main")).after(bar);
    if (many) {
    const btn = bar.querySelector(".secbar__btn"), num = bar.querySelector(".secbar__btn .secbar__num"), label = bar.querySelector(".secbar__name");
    const links = [...bar.querySelectorAll(".secbar__list a")];
    btn.addEventListener("click", () => { const o = bar.classList.toggle("is-open"); btn.setAttribute("aria-expanded", o); });
    links.forEach((l) => l.addEventListener("click", () => { bar.classList.remove("is-open"); btn.setAttribute("aria-expanded", "false"); }));
    const spy = () => {
      const y = window.scrollY + window.innerHeight * 0.35;
      let idx = 0;
      sections.forEach((s, i) => { if (s.offsetTop <= y) idx = i; });
      num.textContent = pad(idx); label.textContent = name(sections[idx]);
      links.forEach((l, i) => l.classList.toggle("is-active", i === idx));
    };
    window.addEventListener("scroll", spy, { passive: true });
    spy();
    }
  }

  /* ---------- testimonials, before "keep reading" ---------- */
  const moreMount = document.querySelector("[data-more-work]");
  if (moreMount && D.renderQuotes && !document.querySelector("[data-locked-content].hidden")) {
    const q = document.createElement("section");
    q.className = "cs-quotes container--narrow";
    q.innerHTML = `<div class="section-head"><span class="eyebrow">Kind words</span><h2>What people said</h2></div><div data-quotes></div>`;
    moreMount.before(q);
    D.renderQuotes(q.querySelector("[data-quotes]"));
  }

  /* ---------- the cover flies into the case study (view transitions) ---------- */
  /* the cover frame (.media) carries the transition name in the HTML; the image inside must not, or two elements share a name and the browser skips the animation */

  /* ---------- Live link in the overview card ---------- */
  const me = [...D.projects, ...D.experiments, ...D.locked].find((p) => p.slug === document.documentElement.dataset.slug);
  const overview = document.querySelector(".cs-hero .overview");
  if (me && me.url && overview) {
    const cell = document.createElement("div");
    cell.innerHTML = `<h4>Live</h4><a class="overview__live" href="${me.url}" target="_blank" rel="noopener">${me.url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")} ↗</a>`;
    overview.append(cell);
  }

  /* ---------- More case studies ---------- */
  const more = document.querySelector("[data-more-work]");
  if (more) {
    const current = document.documentElement.dataset.slug;
    const others = D.projects.filter((p) => p.slug !== current && p.slug !== "matter").slice(0, 3);
    more.innerHTML = `<div class="section-head"><span class="eyebrow">Keep reading</span><h2>More case studies</h2></div>
      <div class="grid grid--3">${others.map((p, i) => `
        <a class="card work-card reveal" href="${p.href}" style="--reveal-delay:${i * 80}ms">
          <div class="polaroid" style="--tilt:${i % 2 ? 2 : -2}deg; padding:8px 8px 10px"><div class="media" data-tone="${D.tone(p.slug)}"><img class="work-card__img" src="${p.cover}" alt="" loading="lazy"></div></div>
          <div class="row">${p.tags.slice(0, 2).map((t) => `<span class="pill pill--ghost">${t}</span>`).join("")}<span>${p.years}</span></div>
          <h3>${p.name}</h3>
          <p>${p.summary.split(".")[0]}.</p>
          <span class="btn btn--sm btn--ghost"><span class="btn__in">Read case study <svg class="arrow" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></span>
        </a>`).join("")}</div>`;
    more.querySelectorAll(".reveal").forEach((el) => requestAnimationFrame(() => el.classList.add("is-in")));
  }

  /* ---------- Locked case study (structure.md §5) ---------- */
  const lock = document.querySelector("[data-lock]");
  if (lock) {
    const form = lock.querySelector("form");
    const inp = lock.querySelector("input");
    const content = document.querySelector("[data-locked-content]");
    const key = "unlocked:" + document.documentElement.dataset.slug;
    async function sha256(s) {
      const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
      return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
    }
    function unlock() {
      lock.closest(".lock-wrap").classList.add("hidden");
      if (content) { content.classList.remove("hidden"); content.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-in")); }
      document.title = document.title.replace("Protected case study", lock.dataset.title || "Case study");
    }
    try { if (sessionStorage.getItem(key) === "1") unlock(); } catch (e) {}
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const hash = await sha256(inp.value.trim().toLowerCase());
      if (hash === lock.dataset.hash) {
        try { sessionStorage.setItem(key, "1"); } catch (err) {}
        D.toast && D.toast("✦ Unlocked. Thanks for asking.");
        unlock();
      } else {
        lock.classList.remove("is-wrong");
        void lock.offsetWidth;
        lock.classList.add("is-wrong");
        const hint = lock.querySelector(".lock__hint");
        if (hint) hint.innerHTML = `Not quite. No passcode? <a href="mailto:${D.contact.email}?subject=Passcode%20for%20${encodeURIComponent(lock.dataset.title || "case study")}">Reach out 👋</a>`;
        inp.select();
      }
    });
  }
})();
