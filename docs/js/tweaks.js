/* tweaks.js — a small panel to try different directions live. Settings persist in localStorage and can be set with ?tweak=key:value,key:value.
   Toggle with the "Tweaks" chip (bottom left) or the T key. Each option just flips an html[data-*] attribute that css/v4.css reads. */
(function () {
  const html = document.documentElement;
  const DEFS = [
    { key: "headerstyle", label: "Header", opts: [["classic", "Classic"], ["centered", "Centered mark, bottom menu"]], def: "centered" },
    { key: "herotext", label: "Hero text", opts: [["tagline", "Tagline first"], ["identity", "Name first"]], def: "tagline" },
    { key: "featured", label: "Featured projects", opts: [["tag", "Tag"], ["big", "Big first"], ["slider", "Slider"], ["off", "None"]], def: "tag" },
    { key: "filterstyle", label: "Work filters", opts: [["text", "Text"], ["pills", "Pills"], ["merged", "One row"], ["menus", "Menus"]], def: "menus" },
    { key: "firstn", label: "Show first (then See more)", opts: [["6", "6"], ["8", "8"], ["10", "10"], ["all", "All"]], def: "8" },
    { key: "casehero", label: "Case study top", opts: [["top", "Cover on top"], ["thumb", "Small thumbnail"], ["logo", "Logo by title"], ["none", "Title only"]], def: "top" },
    { key: "dockstyle", label: "Menu layout", opts: [["tiered", "Links + ask box"], ["row", "One row"], ["slim", "Row + Contact pill"]], def: "slim" },
    { key: "journey", label: "About · journey", opts: [["swim", "Swimlane"], ["list", "Plain list"], ["rows", "Bars per row"]], def: "swim" },
    { key: "layout", label: "Home layout", opts: [["list", "List (current)"], ["statement", "Statement (Dia-style)"]], def: "statement" },
    { key: "canvas", label: "Top image smear (Statement)", opts: [["off", "Off"], ["on", "On"]], def: "off" },
    { key: "h1size", label: "Title size", opts: [["auto", "Auto"], ["m", "M"], ["l", "L"], ["xl", "XL"]], def: "m" },
    { key: "menu", label: "Menu", opts: [["top", "Top"], ["bottom", "Floating bottom"]], def: "top" },
    { key: "hero", label: "Hero peek strip", opts: [["peek", "Swipe strip"], ["none", "Off"]], def: "none" },
    { key: "work", label: "Selected work", opts: [["below", "Mono caps below"], ["hover", "Hover names"], ["cards", "Titles (Yuan Jie)"]], def: "below" },
    { key: "title", label: "Title font", opts: [["exposure", "Exposure"], ["diatype", "Diatype"], ["serif", "Fraunces"]], def: "exposure" },
    { key: "accent", label: "Accent", opts: [["green", "Green"], ["clay", "Clay"], ["ink", "Ink"]], def: "clay" },
    { key: "density", label: "Whitespace", opts: [["compact", "Compact"], ["normal", "Normal"], ["roomy", "Roomy"]], def: "compact" },
  ];
  const SAVED_CIRCLE = { markShape: "blocks", markSize: 10, markSolid: 100, markAngle: 230, markRough: 10, markSeed: 11 };
  const MARK = [
    { key: "markSize", label: "Mark · grain size", type: "range", min: 1, max: 10, step: 1, def: 10 },
    { key: "markSolid", label: "Mark · solid / weight", type: "range", min: 0, max: 100, step: 5, def: 35 },
    { key: "markAngle", label: "Mark · angle", type: "range", min: 0, max: 355, step: 5, def: 180 },
    { key: "markRough", label: "Mark · roughness", type: "range", min: 0, max: 100, step: 5, def: 100 },
  ];
  let state = {};
  try { state = JSON.parse(localStorage.getItem("illia-tweaks") || "{}"); } catch (e) {}
  const q = new URLSearchParams(location.search).get("tweak");
  if (q) q.split(",").forEach((p) => { const [k, v] = p.split(":"); if (k && v) state[k] = v; });
  const apply = () => DEFS.forEach((d) => html.setAttribute("data-" + d.key, state[d.key] || d.def));
  const MSHAPES = [["panes", "Windows"], ["lines", "Lines"], ["wobble", "Lines (wobbly)"], ["stripes", "Stripes"], ["halftone", "Halftone"], ["blocks", "Blocks (original)"]];
  const redrawMark = () => window.ILLIA && window.ILLIA.markSet && window.ILLIA.markSet();
  const mv = (m) => (state[m.key] === undefined ? m.def : state[m.key]);
  const save = () => { try { localStorage.setItem("illia-tweaks", JSON.stringify(state)); } catch (e) {} };
  apply();

  /* The panel is for the owner only. Visit the site once with ?tweaks to switch it on in this browser (?tweaks=off switches it off).
     Visitors still get everything you chose as defaults; they just never see the chip. */
  try { const t = new URLSearchParams(location.search).get("tweaks"); if (t !== null) { if (t === "off") localStorage.removeItem("illia-owner"); else localStorage.setItem("illia-owner", "1"); } } catch (e) {}
  /* Set this to true to show the panel to everyone. */
  const SHOW_TO_VISITORS = false;
  let owner = SHOW_TO_VISITORS; try { owner = owner || localStorage.getItem("illia-owner") === "1"; } catch (e) {}
  if (!owner) return;

  const toggle = document.createElement("button");
  toggle.className = "tweaks-toggle"; toggle.type = "button"; toggle.textContent = "Tweaks";
  const panel = document.createElement("div");
  panel.className = "tweaks"; panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", "Design tweaks");
  function render() {
    panel.innerHTML = `<h4>Tweaks · try a direction</h4>` + DEFS.map((d) => `<div class="tweaks__row"><span>${d.label}</span><div class="tweaks__seg">${d.opts.map(([v, l]) => `<button type="button" data-k="${d.key}" data-v="${v}" aria-pressed="${(state[d.key] || d.def) === v}">${l}</button>`).join("")}</div></div>`).join("") + `<div class="tweaks__row"><span>Mark · shape</span><div class="tweaks__seg">${MSHAPES.map(([v, l]) => `<button type="button" data-shape="${v}" aria-pressed="${(state.markShape === "circle" ? "blocks" : state.markShape || "wobble") === v}">${l}</button>`).join("")}</div></div>` + MARK.map((m) => `<div class="tweaks__row"><span>${m.label}<b data-val="${m.key}">${mv(m)}</b></span><input type="range" data-range="${m.key}" min="${m.min}" max="${m.max}" step="${m.step}" value="${mv(m)}"></div>`).join("") + `<div class="tweaks__row"><button type="button" class="tweaks__pill" data-shuffle>Reshuffle mark</button> <button type="button" class="tweaks__pill" data-saved>Load my saved circle</button></div><div class="tweaks__foot"><button type="button" data-reset>Reset</button><button type="button" data-copy>Copy settings</button></div>`;
  }
  panel.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.k) { state[b.dataset.k] = b.dataset.v; apply(); save(); render(); }
    else if (b.dataset.shape) { state.markShape = b.dataset.shape; save(); render(); redrawMark(); }
    else if (b.hasAttribute("data-saved")) { Object.assign(state, SAVED_CIRCLE); save(); render(); redrawMark(); }
    else if (b.hasAttribute("data-shuffle")) { state.markSeed = Math.floor(Math.random() * 9999); save(); redrawMark(); }
    else if (b.hasAttribute("data-reset")) { state = {}; apply(); save(); render(); redrawMark(); }
    else if (b.hasAttribute("data-copy")) { const s = DEFS.map((d) => `${d.key}:${state[d.key] || d.def}`).join(", ") + "\n" + `node tools/make-mark.js --size ${mv(MARK[0])} --solid ${mv(MARK[1])} --angle ${mv(MARK[2])} --rough ${mv(MARK[3])} --seed ${state.markSeed === undefined ? 11 : state.markSeed} --shape ${state.markShape || "wobble"}`; navigator.clipboard?.writeText(s); b.textContent = "Copied"; setTimeout(() => (b.textContent = "Copy settings"), 1200); }
  });
  let tmr = 0;
  panel.addEventListener("input", (e) => {
    const r = e.target.closest("[data-range]"); if (!r) return;
    state[r.dataset.range] = +r.value; const out = panel.querySelector(`[data-val="${r.dataset.range}"]`); if (out) out.textContent = r.value;
    save(); clearTimeout(tmr); tmr = setTimeout(redrawMark, 120);
  });
  toggle.addEventListener("click", () => panel.classList.toggle("is-open"));
  addEventListener("keydown", (e) => { if ((e.key === "t" || e.key === "T") && !/input|textarea/i.test(e.target.tagName) && !e.metaKey && !e.ctrlKey) panel.classList.toggle("is-open"); });
  render();
  document.body.append(panel, toggle);
})();
