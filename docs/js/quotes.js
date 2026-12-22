/* quotes.js — tabbed testimonial panel (tinted card, heavy top rule, mono labels). Used on Home and in case studies.
   window.ILLIA.renderQuotes(el, items?) */
(function () {
  const D = window.ILLIA;
  const TINTS = ["var(--oat)", "var(--heather)", "var(--coral)", "var(--sky)", "var(--olive)"];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  D.renderQuotes = function (el, items) {
    const list = items || D.testimonials;
    if (!el || !list.length) return;
    el.innerHTML = `<div class="quotes__tabs" role="tablist">${list.map((t, i) => `<button type="button" class="quotes__tab" role="tab" aria-selected="${i === 0}" data-i="${i}">${esc(t.name)}</button>`).join("")}</div><div class="quote-card" role="tabpanel"></div>`;
    const card = el.querySelector(".quote-card");
    const tabs = [...el.querySelectorAll(".quotes__tab")];
    function show(i, animate) {
      const t = list[i];
      card.style.setProperty("--qbg", TINTS[i % TINTS.length]);
      card.innerHTML = `<div class="quote-card__body"><div class="quote-card__label">Quote</div><p class="quote-card__text">“${esc(t.quote)}”</p></div>
        <div class="quote-card__meta"><div><span class="mono">Company</span><b>${esc((t.role.split("@")[1] || t.role).trim())}</b></div><div><span class="mono">Author</span><b><a href="${t.href}" target="_blank" rel="noopener">${esc(t.name)}</a>, ${esc((t.role.split("@")[0] || "").trim())}</b></div></div>`;
      tabs.forEach((b, k) => b.setAttribute("aria-selected", k === i));
      if (animate) { card.classList.remove("is-swap"); void card.offsetWidth; card.classList.add("is-swap"); }
    }
    tabs.forEach((b) => b.addEventListener("click", () => show(+b.dataset.i, true)));
    show(0, false);
  };
})();
