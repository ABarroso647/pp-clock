#!/usr/bin/env node
// Build the code page (site/index.html with apps/pingpong.ax embedded behind a Copy button)
// plus the browser simulator and stats card designs it links to.
// usage: node scripts/build_site.js [outdir]   (default _site/; CI publishes it to GitHub Pages)
"use strict";
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const root = path.join(__dirname, "..");
const out = path.resolve(root, process.argv[2] || "_site");
const app = path.join(root, "apps/pingpong.ax");
const code = fs.readFileSync(app, "utf8");
// Date and commit of the last change to the app itself, so the page says which version it holds.
const [commit, date] = execFileSync("git", ["log", "-1", "--format=%h %cs", "--", "apps/pingpong.ax"], { cwd: root })
  .toString().trim().split(" ");
const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const values = {
  CODE: escape(code),
  COMMIT: commit,
  DATE: date,
  KB: (Buffer.byteLength(code) / 1000).toFixed(1),
};
const html = fs.readFileSync(path.join(root, "site/index.html"), "utf8")
  .replace(/\{\{(CODE|COMMIT|DATE|KB)\}\}/g, (_, key) => values[key]);

fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, "index.html"), html);
fs.copyFileSync(app, path.join(out, "pingpong.ax"));
const pages = {
  "simulator.html": "prototype/pingpong-sim.html",
  "stats-cards.html": "prototype/stats-samples.html",
  "stats-mock.svg": "prototype/stats-mock.svg",
};
for (const [name, src] of Object.entries(pages)) fs.copyFileSync(path.join(root, src), path.join(out, name));
console.log(`built ${path.relative(root, out)}/ from ${commit} (${date}, ${values.KB} KB)`);
