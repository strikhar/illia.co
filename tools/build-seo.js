#!/usr/bin/env node
/* Makes the work readable without JavaScript: search engines, LLM-based screeners and screen readers.
   Reads docs/js/data.js (the single source of truth for projects) and writes
     - a plain list of every case study into docs/index.html  (between <!-- seo:start --> and <!-- seo:end -->, visually hidden)
     - structured data (schema.org ItemList) into docs/index.html (between <!-- seo-ld:start --> and <!-- seo-ld:end -->)
     - docs/llms.txt  (a short markdown summary for LLM crawlers)
   Run it again whenever you add or change a project:  node tools/build-seo.js */
const fs = require("fs"), path = require("path"), vm = require("vm");
const docs = path.join(__dirname, "../docs"), SITE = "https://illia.co/";
const ctx = { window: {}, document: { documentElement: { dataset: { root: "./" } } } };
vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(docs, "js/data.js"), "utf8"), ctx);
const D = ctx.window.ILLIA, all = [...D.projects, ...D.locked.map((p) => ({ ...p, locked: true }))];
const abs = (h) => SITE + String(h).replace(/^\.?\//, "");
const esc = (s) => String(s || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const one = (p) => `${p.name}${p.role ? ` (${p.role}` : ""}${p.years ? `${p.role ? ", " : " ("}${p.years})` : p.role ? ")" : ""}`;

const list = `<!-- seo:start -->
    <nav class="sr-only" aria-label="All case studies" data-seo>
      <h2>Case studies by Illia Strikhar, Senior Product Designer and Design Engineer</h2>
      <ul>
${all.map((p) => `        <li><a href="${p.href}">${esc(p.name)}</a>${p.role ? `, ${esc(p.role)}` : ""}${p.years ? `, ${esc(p.years)}` : ""}${p.locked ? " (passcode-protected, ask for access)" : ""}. ${esc(p.summary || "")}${p.tags && p.tags.length ? ` Tags: ${esc(p.tags.join(", "))}.` : ""}</li>`).join("\n")}
      </ul>
    </nav>
    <!-- seo:end -->`;

const ld = `<!-- seo-ld:start -->
  <script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "ItemList", name: "Case studies by Illia Strikhar", itemListElement: all.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.name, url: abs(p.href), description: p.summary || undefined })) })}</script>
  <!-- seo-ld:end -->`;

let html = fs.readFileSync(path.join(docs, "index.html"), "utf8");
const put = (a, b, block, anchor) => { const re = new RegExp(`${a}[\\s\\S]*?${b}`); html = re.test(html) ? html.replace(re, block) : html.replace(anchor, block + "\n" + anchor); };
put("<!-- seo:start -->", "<!-- seo:end -->", list, "    <!-- Selected work");
put("<!-- seo-ld:start -->", "<!-- seo-ld:end -->", ld, "</head>");
fs.writeFileSync(path.join(docs, "index.html"), html);

const txt = `# Illia Strikhar

> Senior Product Designer and Design Engineer based in New York. Designs and builds with AI. Currently at Giftly; previously Head of Product Design at Variant3D (LOOP, a CAD platform for 3D-knitted products) and Nifty. Designs products that feel personal, magical and deeply human.

Site: ${SITE}
Email: ${D.contact.email}
LinkedIn: ${D.contact.linkedin}
Résumé: ${abs("assets/Illia-Strikhar-CV.pdf")}

## Case studies
${all.map((p) => `- [${p.name}](${abs(p.href)}): ${[p.role, p.years].filter(Boolean).join(", ")}. ${p.summary || ""}${p.locked ? " (passcode-protected)" : ""}`).join("\n")}

## Other pages
- [About](${abs("about.html")}): experience, process, values, toolkit
- [Contact](${abs("contact.html")}): email and links
- [Experiments](${abs("vibe-coded.html")}): things built with AI
`;
fs.writeFileSync(path.join(docs, "llms.txt"), txt);
console.log(`wrote ${all.length} projects into index.html (list + JSON-LD) and docs/llms.txt`);
