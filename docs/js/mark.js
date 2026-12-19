/* mark.js — generator for the illia.co circle marks. Used live in the header (tweakable from the Tweaks panel) and by
   tools/make-mark.js to bake the favicon. build(opts, {clip}) -> { body, count, shape }.

   shapes:
     panes     a circle split into windows (a T of gutters): some rows, some columns, some cards, one or two solid. Reads like a few different interfaces.
     lines     a sphere made of horizontal lines: long at the equator, short toward the poles, fattest just above the middle.
     wobble    the lines sphere, letterpress-printed: lines drift, swell and thin, with ragged edges and slight misregistration.
     stripes   a circle of horizontal bars that bend and thin toward one side.
     halftone  a disc of dots that swell from sparse to dense along a direction.
     blocks    the original: uneven rounded print blocks, solid on one side, dissolving on the other.
   options (all shapes):
     seed   which set of imperfections (any integer)
     n      detail (3..18; bigger = finer: more rows / bars / dots / blocks)
     angle  degrees. blocks/halftone: direction of the solid/dense side. stripes/panes: rotation of the whole mark
     solid  0..1. blocks: how much is solid. stripes: bar thickness. halftone: how strong the gradient is. panes: how many panes are solid and how fat the lines are
     rough  0..1 how uneven the pieces are */
(function (root) {
  const DEFAULTS = { seed: 11, n: 4, angle: 180, solid: 0.35, rough: 1, shape: "wobble" };
  const SHAPES = ["panes", "lines", "wobble", "stripes", "halftone", "blocks"];
  const R = 46;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const sstep = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const f2 = (v) => v.toFixed(2);
  function rng(seed) { let t = (seed >>> 0) + 0x6d2b79f5; return () => { t += 0x6d2b79f5; let r = Math.imul(t ^ (t >>> 15), 1 | t); r ^= r + Math.imul(r ^ (r >>> 7), 61 | r); return ((r ^ (r >>> 14)) >>> 0) / 4294967296; }; }
  const rect = (x, y, w, h, rx, rot) => `<rect class="m" x="${f2(x)}" y="${f2(y)}" width="${f2(w)}" height="${f2(h)}" rx="${f2(rx)}"${rot ? ` transform="rotate(${rot.toFixed(1)} ${f2(x + w / 2)} ${f2(y + h / 2)})"` : ""}/>`;

  /* ---- blocks (the original) ---- */
  function blocks(o, rand, U) {
    const N = clamp(Math.round(o.n), 3, 18), sp = (2 * R) / N, a = (o.angle * Math.PI) / 180, solid = clamp(o.solid, 0, 1), rk = clamp(o.rough, 0, 1) * 2, cells = [];
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const cx = 50 - R + (i + 0.5) * sp, cy = 50 - R + (j + 0.5) * sp;
      if (Math.hypot(cx - 50, cy - 50) > R + sp * 0.45) continue;
      const proj = ((cx - 50) * Math.cos(a) + (cy - 50) * Math.sin(a)) / R;
      const t0 = clamp((proj + 0.3) / 1.1, 0, 1), t = 0.45 + (t0 - 0.45) * solid, keep = clamp((t - 0.04) / 0.5, 0, 1), roll = rand();
      const s = sp * (0.3 + 0.92 * Math.pow(t, 1.15)) * U(0.86, 1.12), w = s * U(0.9, 1.14), h = s * U(0.9, 1.14);
      const jx = U(-0.16, 0.16) * sp * (1 - t * 0.7) * rk, jy = U(-0.16, 0.16) * sp * (1 - t * 0.7) * rk;
      const rot = U(-16, 16) * (1 - t * 0.6) * rk, rx = Math.min(w, h) * U(0.16, 0.46), order = rand() * 0.08 - 0.04;
      if (t < 0.62 && roll > Math.pow(keep, 0.8)) continue;
      cells.push({ k: -t + order, svg: rect(cx + jx - w / 2, cy + jy - h / 2, w, h, rx, rot) });
    }
    return { items: cells, rotate: 0 };
  }

  /* ---- stripes: bars that bend upward and thin toward the right ---- */
  function stripes(o, rand, U) {
    const S = clamp(Math.round(o.n * 0.7) + 3, 5, 15), pitch = (2 * R) / S, solid = clamp(o.solid, 0, 1), rough = clamp(o.rough, 0, 1);
    const th = pitch * (0.38 + 0.5 * solid), bend = 6 + rough * 16, xs = []; for (let s = 0; s <= 18; s++) xs.push(50 - R - 4 + (s / 18) * (2 * R + 8));
    const items = [];
    for (let i = 0; i < S; i++) {
      const yc = 50 - R + (i + 0.5) * pitch, row = i / (S - 1), amp = U(0.75, 1.25), ph = U(-0.08, 0.08);
      const top = [], bot = [];
      xs.forEach((x) => {
        const u = (x - 50) / R, flow = sstep((u + 0.15 + ph) / 0.95), dy = -bend * amp * flow * (0.25 + 0.95 * row);
        const tt = th * (1 - 0.5 * rough * sstep((u + 1) / 2) * (0.35 + 0.65 * row)) * (1 + U(-0.03, 0.03) * rough * 2);
        top.push([x, yc - tt / 2 + dy]); bot.push([x, yc + tt / 2 + dy]);
      });
      const d = "M" + top.map((p) => `${f2(p[0])} ${f2(p[1])}`).join("L") + "L" + bot.reverse().map((p) => `${f2(p[0])} ${f2(p[1])}`).join("L") + "Z";
      items.push({ k: i + U(-0.3, 0.3), svg: `<path class="m" d="${d}"/>` });
    }
    return { items, rotate: o.angle };
  }


  /* ---- lines: a sphere made of horizontal lines. Line length follows the sphere's outline; thickness peaks above the middle and thins toward the poles ---- */
  function lines(o, rand, U) {
    const S = clamp(Math.round(o.n * 1.4) + 5, 8, 30), pitch = (2 * R) / S, solid = clamp(o.solid, 0, 1), rough = clamp(o.rough, 0, 1), rk = rough * 2, gapAt = Math.round(S * 0.58), items = [];
    for (let i = 0; i < S; i++) {
      const y = 50 - R + (i + 0.5) * pitch, u = (y - 50) / R, chord = R * Math.sqrt(Math.max(0, 1 - u * u));
      const prof = Math.pow(Math.max(0, 1 - Math.abs(u + 0.12) * 0.95), 0.9);                // fattest a little above the middle
      let th = pitch * clamp(0.14 + (0.5 + 0.38 * solid) * prof, 0.1, 0.95) * (1 + U(-0.08, 0.08) * rk);
      if (rough > 0.15 && i === gapAt) th = Math.min(th, pitch * 0.14);                      // a thin white band through the middle
      const w = (chord + 14) * (1 + U(-0.02, 0.02) * rk), cx = 50 + U(-0.8, 0.8) * rk, rot = U(-0.6, 0.6) * rk;   // a little longer than the circle, so the line can drift without showing a gap
      items.push({ k: Math.abs(i - S * 0.45) + U(-0.35, 0.35), row: i, svg: rect(cx - w, y - th / 2, 2 * w, th, th / 2, rot) });
    }
    return { items, rotate: o.angle };
  }


  /* ---- wobble: the lines sphere as if it were letterpress-printed. Each line drifts off its row, swells and thins along its length like squashed ink,
     has a ragged edge, and sits a little out of register. rough drives how much. ---- */
  function wobble(o, rand, U) {
    const S = clamp(Math.round(o.n * 1.2) + 5, 8, 26), pitch = (2 * R) / S, solid = clamp(o.solid, 0, 1), rough = clamp(o.rough, 0, 1), wob = 0.3 + 1.0 * rough, items = [];
    const gapAt = Math.round(S * 0.58), STEPS = 36;
    for (let i = 0; i < S; i++) {
      const y0 = 50 - R + (i + 0.5) * pitch, u = (y0 - 50) / R, chord = R * Math.sqrt(Math.max(0, 1 - u * u));
      const prof = Math.pow(Math.max(0, 1 - Math.abs(u + 0.12) * 0.95), 0.9);
      let th = pitch * clamp(0.16 + (0.5 + 0.38 * solid) * prof, 0.1, 0.95);
      if (i === gapAt) th = Math.min(th, pitch * 0.16);
      // three slow waves per line: drift (where the line sits), swell (how fat it is), and a slow tilt
      const dA = U(0.07, 0.2) * pitch * wob, dF = U(0.8, 2.2), dP = U(0, 6.28), sA = U(0.2, 0.42) * wob, sF = U(1.2, 3.4), sP = U(0, 6.28), tilt = U(-0.03, 0.03) * pitch * wob;
      const reg = U(-1.6, 1.6) * wob, top = [], bot = [];
      for (let k = 0; k <= STEPS; k++) {
        const v = k / STEPS * 2 - 1, x = 50 + reg + v * (chord + 14);
        const cap = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(v), 6)), 0.5);                // taper to a round end
        const yc = y0 + dA * Math.sin(dF * (v + 1) * 3.14 + dP) + tilt * v;
        const t = Math.max(0.35, th * (1 + sA * Math.sin(sF * (v + 1) * 3.14 + sP)) * cap + U(-0.1, 0.1) * wob * pitch * 0.35);
        top.push([x, yc - t / 2 + U(-0.12, 0.12) * wob]); bot.push([x, yc + t / 2 + U(-0.12, 0.12) * wob]);
      }
      const pts = top.concat(bot.reverse()), d = "M" + pts.map((p) => `${f2(p[0])} ${f2(p[1])}`).join("L") + "Z";
      items.push({ k: Math.abs(i - S * 0.45) + U(-0.35, 0.35), row: i, svg: `<path class="m" d="${d}"/>` });
    }
    return { items, rotate: o.angle };
  }

  /* ---- halftone: dots swell along a direction ---- */
  function halftone(o, rand, U) {
    const C = clamp(Math.round(o.n * 1.3) + 3, 6, 24), sp = (2 * R) / C, a = (o.angle * Math.PI) / 180, gs = 0.5 + 0.5 * clamp(o.solid, 0, 1), rk = clamp(o.rough, 0, 1) * 2, items = [];
    for (let j = 0; j < C; j++) for (let i = 0; i < C; i++) {
      const cx = 50 - R + (i + 0.5) * sp, cy = 50 - R + (j + 0.5) * sp;
      if (Math.hypot(cx - 50, cy - 50) > R + sp * 0.3) continue;
      const proj = ((cx - 50) * Math.cos(a) + (cy - 50) * Math.sin(a)) / R, dens = clamp(0.5 + proj * 0.5 * gs * 1.6, 0, 1);
      const r = sp * 0.5 * (0.07 + 0.72 * Math.pow(dens, 1.1)) * (1 + U(-0.14, 0.14) * rk);
      const x = cx + U(-0.12, 0.12) * sp * rk, y = cy + U(-0.12, 0.12) * sp * rk;
      items.push({ k: -dens + U(-0.04, 0.04), svg: `<circle class="m" cx="${f2(x)}" cy="${f2(y)}" r="${f2(r)}"/>` });
    }
    return { items, rotate: 0 };
  }

  /* ---- panes: a T of gutters makes three windows; each shows rows, columns, cards or a solid fill ---- */
  function panes(o, rand, U) {
    const rows = clamp(Math.round(o.n * 0.8) + 2, 4, 14), solid = clamp(o.solid, 0, 1), rough = clamp(o.rough, 0, 1), rk = rough * 2;
    const sy = 50 - R + 2 * R * (0.4 + U(-0.06, 0.06)), sx = 50 + R * U(-0.2, 0.2), g = 2.4 + 3 * rough, lo = 50 - R - 4, hi = 50 + R + 4;
    const P = [{ x0: lo, y0: lo, x1: hi, y1: sy - g / 2 }, { x0: lo, y0: sy + g / 2, x1: sx - g / 2, y1: hi }, { x0: sx + g / 2, y0: sy + g / 2, x1: hi, y1: hi }];
    const nSolid = solid < 0.05 ? 0 : solid > 0.75 ? 2 : 1, order = [2, 1, 0].sort(() => rand() - 0.5), solidSet = new Set(order.slice(0, nSolid));
    const fr = 0.38 + 0.4 * solid, kinds = ["rows", "cols", "cards"], items = [];
    P.forEach((p, idx) => {
      const w = p.x1 - p.x0, h = p.y1 - p.y0, rects = [], tilt = () => U(-0.9, 0.9) * rk * 0.6;
      if (solidSet.has(idx)) rects.push(rect(p.x0 + U(0, 1.2) * rk, p.y0 + U(0, 1.2) * rk, w, h, 0.8, tilt()));
      else {
        const kind = kinds[Math.floor(rand() * 3)];
        if (kind === "rows") { const c = Math.max(3, Math.round(rows * (h / (2 * R)) * 1.6)), pt = h / c; for (let i = 0; i < c; i++) { const hh = pt * fr; rects.push(rect(p.x0, p.y0 + i * pt + (pt - hh) / 2, w - U(0, 7) * rk, hh, 0.5, tilt())); } }
        else if (kind === "cols") { const c = Math.max(3, Math.round(rows * (w / (2 * R)) * 1.7)), pt = w / c; for (let i = 0; i < c; i++) { const ww = pt * fr, hh = h * U(0.55, 1); rects.push(rect(p.x0 + i * pt + (pt - ww) / 2, p.y1 - hh, ww, hh, 0.5, tilt())); } }
        else { const cc = w > 40 ? 3 : 2, rr = 2, pw = w / cc, ph = h / rr, sz = Math.min(pw, ph) * (0.5 + 0.35 * solid); for (let r = 0; r < rr; r++) for (let c = 0; c < cc; c++) rects.push(rect(p.x0 + c * pw + (pw - sz) / 2, p.y0 + r * ph + (ph - sz) / 2, sz, sz, sz * 0.2, tilt())); }
      }
      items.push({ k: idx + U(-0.3, 0.3), svg: rects.join("") });
    });
    return { items, rotate: o.angle };
  }

  function build(opts, flags) {
    const o = Object.assign({}, DEFAULTS, opts);
    if (SHAPES.indexOf(o.shape) < 0) o.shape = "wobble";
    const rand = rng(Math.round(o.seed)), U = (lo, hi) => lo + (hi - lo) * rand();
    const r = { panes, lines, wobble, stripes, halftone, blocks }[o.shape](o, rand, U);
    r.items.sort((p, q) => p.k - q.k);
    const inner = r.items.map((c, idx) => `<g class="b" style="--r:${c.row !== undefined ? c.row : idx}">${c.svg}</g>`).join("");
    const wrapped = r.rotate ? `<g transform="rotate(${(+r.rotate).toFixed(1)} 50 50)">${inner}</g>` : inner;
    const body = flags && flags.clip ? `<defs><clipPath id="mk"><circle cx="50" cy="50" r="${R}"/></clipPath></defs><g clip-path="url(#mk)">${wrapped}</g>` : wrapped;
    return { body, count: r.items.length, shape: o.shape };
  }
  /* detail slider (1 fine-grained .. 10 coarse) <-> n */
  const nFromSize = (s) => clamp(Math.round(19 - s * 1.5), 3, 18);
  const api = { build, DEFAULTS, SHAPES, nFromSize };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.ILLIA_MARK = api;
})(typeof window !== "undefined" ? window : globalThis);
