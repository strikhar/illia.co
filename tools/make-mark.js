#!/usr/bin/env node
/* Bakes the favicon and a standalone mark.svg from chosen settings (the same generator the site uses live).
   Usage: node tools/make-mark.js --size 7 --solid 50 --angle 38 --rough 50 --seed 11
   (these are the numbers the Tweaks panel's "Copy settings" gives you) */
const fs = require("fs"), path = require("path"), M = require("../docs/js/mark.js");
const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > -1 ? Number(process.argv[i + 1]) : d; };
const sarg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > -1 ? process.argv[i + 1] : d; };
const size = arg("size", 10), shape = sarg("shape", "wobble"), opts = { shape, seed: arg("seed", M.DEFAULTS.seed), n: M.nFromSize(size), angle: arg("angle", M.DEFAULTS.angle), solid: arg("solid", M.DEFAULTS.solid * 100) / 100, rough: arg("rough", M.DEFAULTS.rough * 100) / 100 };
const { body, count } = M.build(opts, { clip: true });
const out = path.join(__dirname, "../docs/assets");
fs.writeFileSync(path.join(out, "mark.svg"), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" role="img" aria-label="Illia Strikhar"><style>.m{fill:#141413}</style>${body}</svg>`);
fs.writeFileSync(path.join(out, "favicon.svg"), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><style>.m{fill:#141413}@media (prefers-color-scheme:dark){.m{fill:#faf9f5}}</style>${body}</svg>`);
console.log(`wrote mark.svg + favicon.svg (${count} blocks)`, opts);
