/* gift.js — a small gift for every visitor: a mark made just for them (same generator as the logo, a different seed per person),
   which they can keep as a wallpaper or a profile picture. Nothing leaves their browser: the seed and the optional name live in localStorage,
   and the images are drawn on a canvas on their own machine.
   - It is offered once (after ~30s on the home page, or when they reach the footer), and always available from the footer link.
   - "Make another" shuffles. A name is optional and is printed small on the wallpaper. */
(function () {
  const M = window.ILLIA_MARK;
  if (!M) return;
  const KEY = "illia-gift";
  const INK = "#141413";
  const PIGMENTS = ["#e3dacc", "#cbcadb", "#ebcece", "#bcd3e4", "#b9c4a0", "#d9a3b6", "#f0eee6", "#e8d9a8"];
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { return {}; } };
  const write = (o) => { try { localStorage.setItem(KEY, JSON.stringify(Object.assign(read(), o))); } catch (e) {} };

  const make = (seed) => {
    const r = (() => { let t = seed * 2654435761 >>> 0; return () => { t = (Math.imul(t ^ (t >>> 15), 1 | t) + 0x6d2b79f5) >>> 0; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })();
    return { seed, opts: { shape: "wobble", seed, n: M.nFromSize(8 + Math.floor(r() * 3)), angle: Math.floor(r() * 72) * 5, solid: 0.25 + r() * 0.35, rough: 0.75 + r() * 0.25 }, bg: PIGMENTS[Math.floor(r() * PIGMENTS.length)] };
  };
  let state = read();
  if (!state.seed) { state.seed = 1000 + Math.floor(Math.random() * 8999); write({ seed: state.seed }); }
  let gift = make(state.seed);

  const circle = () => M.build(gift.opts, { clip: true }).body.replace(/id="mk"/g, 'id="gmk"').replace(/url\(#mk\)/g, "url(#gmk)");
  const svgString = (px) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${px}" height="${px}"><style>.m{fill:${INK}}</style>${circle()}</svg>`;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* ---------- drawing the downloads ---------- */
  async function draw(kind) {
    const W = kind === "wallpaper" ? 2560 : 1024, H = kind === "wallpaper" ? 1440 : 1024, size = kind === "wallpaper" ? 820 : 760;
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const g = c.getContext("2d");
    g.fillStyle = gift.bg; g.fillRect(0, 0, W, H);
    // a soft light from the top left, like paper under a lamp
    const lg = g.createRadialGradient(W * 0.2, H * 0.1, 0, W * 0.2, H * 0.1, Math.max(W, H) * 0.9); lg.addColorStop(0, "rgba(255,255,255,.5)"); lg.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = lg; g.fillRect(0, 0, W, H);
    const img = new Image();
    await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgString(size)); });
    g.drawImage(img, (W - size) / 2, (H - size) / 2 - (kind === "wallpaper" ? 30 : 0), size, size);
    if (kind === "wallpaper") {
      try { await document.fonts.load('500 30px "Geist Mono"'); } catch (e) {}
      g.fillStyle = "rgba(20,20,19,.55)"; g.font = '500 28px "Geist Mono", ui-monospace, Menlo, monospace'; g.textAlign = "center";
      const who = "";
      g.fillText((who ? `MADE FOR ${who.toUpperCase()}  ·  ` : "") + `MARK № ${gift.seed}  ·  ILLIA.CO`, W / 2, H - 70);
    }
    // grain, so it feels printed
    const id = g.getImageData(0, 0, W, H), d = id.data;
    for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - 0.5) * 14; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
    g.putImageData(id, 0, 0);
    return c;
  }
  async function download(kind) {
    const c = await draw(kind);
    c.toBlob((b) => { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = `illia-your-mark-${gift.seed}-${kind}.png`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }, "image/png");
  }

  /* ---------- the card ---------- */
  let card = null;
  function paint() {
    const art = card.querySelector(".gift__art");
    art.style.background = gift.bg;
    art.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">${circle()}</svg>`;
    card.querySelector("[data-no]").textContent = "Mark № " + gift.seed;
    // print the mark in, like the logo does
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const bs = [...art.querySelectorAll(".b")];
      bs.forEach((b, i) => b.animate([{ opacity: 0, scale: "0.2" }, { opacity: 1, scale: "1.12", offset: 0.6 }, { opacity: 1, scale: "1" }], { duration: 600, delay: i * 40, easing: "cubic-bezier(.2,.7,.2,1)", fill: "backwards" }));
    }
  }
  function open() {
    if (card) { card.classList.add("is-open"); return; }
    card = document.createElement("aside");
    card.className = "gift"; card.setAttribute("role", "dialog"); card.setAttribute("aria-label", "A small gift for you");
    card.innerHTML = `<button class="gift__x" type="button" aria-label="Close">×</button>
      <button class="gift__x gift__again" type="button" data-again aria-label="Make another mark" title="Make another"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/></svg></button>
      <div class="gift__art"></div>
      <div class="gift__body">
        <span class="label">A small gift</span>
        <h3>A mark made just for you.</h3>
        <p class="gift__sub">It&rsquo;s a blend of AI and imperfection, so no two are the same. Yours is <b data-no></b>.</p>
        <div class="gift__row"><button type="button" class="gift__btn" data-dl="wallpaper"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg> Wallpaper</button><button type="button" class="gift__btn" data-dl="avatar"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg> Profile picture</button></div>
        <p class="gift__fine" data-fine></p>
      </div>`;
    document.body.append(card);
    paint();
    requestAnimationFrame(() => card.classList.add("is-open"));
    card.querySelector(".gift__x").addEventListener("click", close);
    card.querySelector("[data-again]").addEventListener("click", () => { state.seed = 1000 + Math.floor(Math.random() * 8999); write({ seed: state.seed }); gift = make(state.seed); paint(); });
    card.addEventListener("click", async (e) => {
      const b = e.target.closest("[data-dl]"); if (!b) return;
      const fine = card.querySelector("[data-fine]"); b.disabled = true; fine.textContent = "Printing…";
      try { await download(b.dataset.dl); fine.textContent = "Saved. It's yours. Enjoy."; } catch (err) { fine.textContent = "That didn't work in this browser. Try another, or a screenshot."; }
      b.disabled = false;
    });
    addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  }
  function close() { if (!card) return; card.classList.remove("is-open"); write({ seen: true }); }

  document.addEventListener("click", (e) => { if (e.target.closest("[data-gift-open]")) { e.preventDefault(); open(); } });

  /* offer it once: after a while on the home page, or when the footer comes into view */
  if (!read().seen && document.querySelector("[data-page='home']")) {
    let done = false; const offer = () => { if (done || read().seen) return; done = true; open(); };
    setTimeout(offer, 30000);
    const f = document.querySelector("[data-footer]");
    if (f && "IntersectionObserver" in window) new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { io.disconnect(); setTimeout(offer, 600); } }, { threshold: 0.3 }).observe(f);
  }
  window.ILLIA.gift = { open, close, draw, get current() { return gift; } };
})();
