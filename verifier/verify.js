#!/usr/bin/env node
// Parity verifier for apps/pingpong.ax against prototype/pingpong-sim.html.
// 1. Runs the Berry app on a host Berry interpreter built with single-precision
//    floats (the same numeric config as the TC001 firmware).
// 2. Runs the JS prototype in a Node vm with a minimal DOM stub and the same
//    xorshift32 PRNG / 24-bit random values the Berry app uses.
// 3. Compares full 32x8 framebuffers for every deterministic rendering scenario
//    and frame-by-frame hashes for seeded multi-minute simulation runs.
//
// Usage: node verifier/verify.js

"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { spawnSync } = require("child_process");

const ROOT = path.resolve(__dirname, "..");
const BUILD = path.join(__dirname, ".build");
const APP = path.join(ROOT, "apps/pingpong.ax");
const PROTO = path.join(ROOT, "prototype/pingpong-sim.html");
const CASES = path.join(BUILD, "cases.json");

function fail(msg) {
  console.error("FAIL: " + msg);
  process.exit(1);
}

// ── 1. Berry host binary ──
const berryBin = path.join(BUILD, "berry");
if (!fs.existsSync(berryBin)) {
  const r = spawnSync("sh", [path.join(__dirname, "build_berry.sh")], { stdio: "inherit" });
  if (r.status !== 0) fail("could not build host Berry interpreter");
}
if (!fs.existsSync(berryBin)) fail("host Berry binary missing after build");

// ── 2. Load the JS prototype in a vm with DOM stubs ──
const html = fs.readFileSync(PROTO, "utf8");
const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
if (!scriptMatch) fail("could not find <script> in prototype/pingpong-sim.html");
const protoCode = scriptMatch[1];

function makeCtx2d() {
  return {
    createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
    putImageData() {}, fillRect() {}, beginPath() {}, roundRect() {}, fill() {}, drawImage() {},
    fillStyle: "", filter: "", globalAlpha: 1,
  };
}
function makeElem() {
  return {
    innerHTML: "", textContent: "", value: "", style: {}, width: 512, height: 128,
    getContext: () => makeCtx2d(),
    querySelectorAll: () => [],
    onclick: null, onchange: null, scrollTop: 0, scrollHeight: 0,
  };
}
const elements = {};
const documentStub = {
  getElementById(id) {
    if (!elements[id]) elements[id] = makeElem();
    return elements[id];
  },
  createElement() { return makeElem(); },
};
const sandbox = {
  document: documentStub,
  performance: { now: () => 0 },
  requestAnimationFrame: () => 0,
  console,
};
const ctx = vm.createContext(sandbox);

// same PRNG as Berry: xorshift32, 24-bit output (exact in both float32 and float64)
vm.runInContext(`
  globalThis.__rngState = 1;
  Math.random = function () {
    var x = globalThis.__rngState >>> 0;
    x = (x ^ (x << 13)) >>> 0;
    x = (x ^ (x >>> 17)) >>> 0;
    x = (x ^ (x << 5)) >>> 0;
    globalThis.__rngState = x;
    return (x >>> 8) / 16777216;
  };
`, ctx);

try {
  vm.runInContext(protoCode, ctx, { filename: "prototype/pingpong-sim.html" });
} catch (e) {
  fail("prototype script threw on load: " + (e && e.stack ? e.stack : e));
}

const selfTestsText = documentStub.getElementById("tests").textContent || "";
const selfTestSummary = selfTestsText.split("\n").filter(l => /passed/.test(l)).pop() || "";
if (!/all good/.test(selfTestSummary)) fail("prototype self-tests failed: " + selfTestSummary);

vm.runInContext(`
  globalThis.__setSeed = function (s) { __rngState = (s >>> 0); };
  globalThis.__fbHex = function () {
    let s = "";
    for (let i = 0; i < 256; i++) s += fb[i].toString(16).padStart(6, "0");
    return s;
  };
  globalThis.__hashPair = function () {
    let h1 = 0, h2 = 0;
    for (let i = 0; i < 256; i++) {
      const p = fb[i];
      h1 = (h1 * 131 + p + 1) % 2147483648;
      h2 = (h2 * 65599 + p + 1) % 2147483648;
    }
    return [h1, h2];
  };
  globalThis.__stateStr = function () {
    const lad = L.ladder.join("");
    const last = L.last ? L.last.winner + "/" + L.last.loser + "/" + String(L.last.climbed) : "-";
    const block = L.block ? L.block.a + "/" + L.block.b : "-";
    return lad + "|" + last + "|" + block + "|" + iceLoser + "|" + L.rec.map(r => r.w + ":" + r.l).join(",");
  };
  globalThis.__protoInfo = function () {
    return JSON.stringify({ shot: SHOT_MS, pre: PRE_MS, callouts: CALLOUTS });
  };
  globalThis.__marqueeMs = function (pieces) { return marqueePiecesMs(pieces); };
  globalThis.__renderCase = function (c) {
    iceLoser = c.loser || "";
    scene = Object.assign({}, c.scene);
    sceneT = c.k;
    draw(c.t);
    return __fbHex();
  };
  globalThis.__advance = function (t, lastT) {
    const dt = (t - lastT) * speed;
    if (!scene) startMatch();
    sceneT += dt;
    while (scene && sceneT >= scene.dur) {
      sceneT -= scene.dur;
      const n = scene.next;
      scene = null;
      n();
      sceneT = 0;
    }
    draw(t);
    return t;
  };
  globalThis.__runEngine = function (cfg) {
    __setSeed(cfg.seed);
    newTerm();
    scene = null; sceneT = 0; speed = 1; iceLoser = "";
    let lastT = cfg.t0;
    const frames = [];
    for (let i = 0; i < cfg.frames; i++) {
      const t = cfg.t0 + i * cfg.step;
      lastT = __advance(t, lastT);
      const h = __hashPair();
      frames.push([i, h[0], h[1], scene ? scene.kind : "-", __fbHex()]);
    }
    const statfmt = L.rec.map(r => {
      const tt = r.w + r.l, wp = tt > 0 ? Math.floor(r.w * 100 / tt) + "%" : "--";
      const [a, b] = statRecStrs(r.w, r.l);
      return wp + "/" + a + "/" + b;
    }).join(",");
    return { frames, state: __stateStr(), rec: L.rec.map(r => r.w + ":" + r.l).join(","), statfmt };
  };
  globalThis.__runIce = function (cfg) {
    __setSeed(cfg.seed);
    newTerm();
    scene = null; sceneT = 0; speed = 1; iceLoser = "";
    L.ladder = [5, 0, 2, 3, 4, 1];
    L.block = { a: 0, b: 5 };
    L.last = { winner: 5, loser: 0, climbed: true };
    iceLoser = "CAMERON";
    const m = { p: [5, 0], s: [11, 0], first: 0, cons: [0.95, 0.95], practice: false };
    const rp = [["CAMERON", 0xffd000], [" WINS 11-0 ~ ", 0xffffff], ["NOW #1", 0xffd000]];
    scene = { kind: "result", m, pieces: rp, dur: 1200 + marqueePiecesMs(rp), next: () => {
      scene = { kind: "icebath", dur: iceBathLen(), next: startMatch };
    } };
    let lastT = cfg.t0;
    const frames = [];
    for (let i = 0; i < cfg.frames; i++) {
      const t = cfg.t0 + i * cfg.step;
      lastT = __advance(t, lastT);
      const h = __hashPair();
      frames.push([i, h[0], h[1], scene ? scene.kind : "-", __fbHex()]);
    }
    return { frames, state: __stateStr() };
  };
`, ctx);

const info = JSON.parse(vm.runInContext("__protoInfo()", ctx));
const jsShotMs = (s) => {
  const d = s.roll ? info.shot.smash : ((info.shot[s.move] != null ? info.shot[s.move] : 700) + (info.pre[s.move] || 0));
  return d * (s.made ? 1 : 1.1);
};

// ── 3. Build the deterministic case list ──
const render = [];
const orderA = [0, 2, 1, 3, 4, 5];   // non-default ladder order to test lineup/stats follow the ladder
const mkM = (a, b, s0, s1, first) => ({
  p: [a, b], s: [s0 || 0, s1 || 0], first: first || 0, cons: [0.95, 0.95], practice: false,
});
const addScene = (name, kind, extra, k, t, loser) => {
  const c = {
    name,
    scene: Object.assign({ kind, dur: 1e12, next: 0 }, extra),
    k, t,
  };
  if (loser !== undefined) c.loser = loser;
  render.push(c);
};
const mkShot = (by, move, opt) => Object.assign({
  by, move, made: true, miss: null, clip: false, edge: false, roll: false, over: null,
}, opt || {});
const rallyCase = (name, m, shots, k, t) => addScene(name, "rally", {
  m, r: { winner: shots[shots.length - 1].by, shots },
}, k, t);

// match rallies: all moves, both sides, progress samples
const MOVES = ["normal", "chop", "curve", "snake", "wall", "wallserve", "serve", "fastserve", "chopserve", "curveserve", "smash", "delay"];
const PS = [0.05, 0.15, 0.28, 0.35, 0.42, 0.52, 0.68, 0.82, 0.94];
const pairMain = mkM(2, 3);
for (const move of MOVES) {
  for (const by of [0, 1]) {
    for (let pi = 0; pi < PS.length; pi++) {
      const sh = mkShot(by, move);
      const k = Math.round(jsShotMs(sh) * PS[pi]);
      rallyCase(`mv_${move}_${by}_${pi}`, pairMain, [sh], k, 1000 + pi * 37);
    }
  }
}
// variants: clip, edge, roll, net miss, long miss 1-3, smash long miss, fastserve fault
const addVar = (label, m, shot, ps, t) => {
  const d = jsShotMs(shot);
  for (let i = 0; i < ps.length; i++) {
    rallyCase(`${label}_${i}`, m, [shot], Math.round(d * ps[i]), t + i * 41);
  }
};
for (const by of [0, 1]) {
  const m = mkM(2, 3);
  addVar(`clip_${by}`, m, mkShot(by, "normal", { clip: true }), [0.44, 0.5, 0.56], 1000);
  addVar(`edge_${by}`, m, mkShot(by, "normal", { edge: true }), [0.84, 0.87, 0.91, 0.96], 1000);
  addVar(`roll_${by}`, m, mkShot(by, "wall", { roll: true }), [0.1, 0.3, 0.6, 0.8, 0.88, 0.97], 1000);
  addVar(`net_${by}`, m, mkShot(by, "normal", { made: false, miss: "net" }), [0.15, 0.4, 0.55, 0.7, 0.95], 1000);
  addVar(`smash_long_${by}`, m, mkShot(by, "smash", { made: false, miss: "long", over: 2 }), [0.2, 0.5, 0.8, 0.95], 1000);
  addVar(`fault_${by}`, m, mkShot(by, "fastserve", { made: false, miss: "net" }), [0.3, 0.55, 0.8], 1000);
  for (const ov of [1, 2, 3]) {
    addVar(`long_${by}_${ov}`, m, mkShot(by, "normal", { made: false, miss: "long", over: ov }), [0.2, 0.5, 0.85, 0.97], 1000);
  }
  addVar(`crater_wall_${by}`, m, mkShot(by, "wall"), [0.28, 0.31, 0.42, 0.5, 0.65, 0.9, 0.96], 1234);
  addVar(`crater_wserve_${by}`, m, mkShot(by, "wallserve"), [0.28, 0.31, 0.42, 0.5, 0.65, 0.9, 0.96], 4321);
  addVar(`delay_wait_${by}`, m, mkShot(by, "delay"), [0.1, 0.24, 0.48, 0.52, 0.8], 1000);
  addVar(`snake_wait_${by}`, m, mkShot(by, "snake"), [0.1, 0.16, 0.31, 0.35, 0.48], 1000);
}
// paddle/head coverage across every player pair and both sides
for (const pr of [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]]) {
  const m = mkM(pr[0], pr[1]);
  for (const by of [0, 1]) {
    const sh = mkShot(by, "normal");
    for (let pi = 0; pi < 7; pi++) {
      const p = [0.02, 0.12, 0.25, 0.4, 0.56, 0.7, 0.9][pi];
      rallyCase(`paddle_${pr[0]}_${pr[1]}_${by}_${pi}`, m, [sh], Math.round(jsShotMs(sh) * p), 1000 + pi * 23);
    }
  }
}
// multi-shot rallies (accumulated shot offsets)
for (const byFirst of [0, 1]) {
  const feed = mkShot(byFirst, "normal");
  const ret = mkShot(1 - byFirst, "wall");
  const d1 = jsShotMs(feed), d2 = jsShotMs(ret);
  const ks = [Math.round(d1 * 0.5), d1, Math.round(d1 + d2 * 0.3), Math.round(d1 + d2 * 0.42), Math.round(d1 + d2 * 0.8)];
  for (let i = 0; i < ks.length; i++) {
    rallyCase(`multi_${byFirst}_${i}`, mkM(2, 3), [feed, ret], ks[i], 1000 + i * 55);
  }
}
// scores, deuce / advantage, server marker, heads blink
{
  const pairs = [[0, 1], [2, 3], [4, 5]];
  const defs = [[0, 0, 0], [0, 0, 1], [7, 4, 0], [10, 10, 0], [10, 10, 1], [11, 10, 0], [10, 11, 1], [11, 11, 0], [12, 10, 0], [20, 18, 0]];
  for (const pr of pairs) {
    for (let di = 0; di < defs.length; di++) {
      const d = defs[di];
      addScene(`score_${pr[0]}_${pr[1]}_${di}`, "score", { m: mkM(pr[0], pr[1], d[0], d[1], d[2]) }, 0, 1000 + di * 13);
    }
  }
  for (const t of [0, 100, 977, 1000, 4123]) {
    addScene(`blink_${t}`, "score", { m: mkM(0, 2, 3, 5, 0) }, 0, t);
  }
}
// banners / marquee, all text glyphs, result scene
{
  const bannerSets = [
    ["all", [["ABCDEFGHIJKLM", 0xffffff], ["NOPQRSTUVWXYZ", 0xff8800], ["0123456789", 0x00ff00], [" .:!-#?~+'", 0x888888], ["HITS", 0x00ffff]]],
    ["practice", [["PRACTICE ~ ", 0x888888], ["ALEX", 0xffffff], [" VS ", 0x888888], ["ALLEN", 0xffd000]]],
    ["ladder", [["LADDER ", 0x888888], ["1 ", 0x666666], ["ALEX  ", 0xffffff], ["2 ", 0x666666], ["MAX  ", 0xff9040]]],
    ["short", [["HI", 0xffffff]]],
  ];
  for (const [tag, pieces] of bannerSets) {
    ctx.__pieces = pieces;
    const ms = vm.runInContext("__marqueeMs(__pieces)", ctx);
    delete ctx.__pieces;
    const fracs = [0.02, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1.0];
    for (let i = 0; i < fracs.length; i++) {
      addScene(`banner_${tag}_${i}`, "banner", { pieces }, Math.round(ms * fracs[i]), 1000);
    }
  }
  const rp = [["ALEX", 0xffffff], [" WINS 11-9 ~ ", 0xffffff], ["NOW #1", 0xffd000]];
  for (const k of [0, 600, 1199, 1200, 1600, 2600, 3600]) {
    addScene(`result_${k}`, "result", { m: mkM(0, 1, 11, 9, 0), pieces: rp }, k, 1000);
  }
  let ci = 0;
  for (const key of Object.keys(info.callouts)) {
    for (const s of info.callouts[key]) {
      addScene(`call_${ci}`, "call", { s, c: 0x00ff88 }, 0, 1000);
      ci++;
    }
  }
}
// ice bath: lead pages, splash, cold phase, scrolling line
{
  const iceCases = [
    [0, 1000, "MAX"], [600, 1000, "MAX"], [1200, 1000, "MAX"], [3599, 1000, "MAX"],
    [3600, 1000, "MAX"], [3650, 1000, "MAX"], [3950, 1000, "MAX"], [4299, 1000, "MAX"],
    [4300, 0, "MAX"], [4300, 73, "MAX"], [5600, 1444, "MAX"], [7400, 4321, "MAX"], [9000, 999, "MAX"], [10500, 300, "MAX"], [11299, 100, "MAX"],
    [11301, 1000, "MAX"], [11500, 1000, "MAX"], [12000, 1000, "MAX"], [14000, 1000, "MAX"],
    [16000, 1000, "MAX"], [18000, 1000, "MAX"], [20000, 1000, "MAX"], [23000, 1000, "MAX"],
    [13000, 1000, "ADAM"], [13000, 1000, ""],
  ];
  for (let i = 0; i < iceCases.length; i++) {
    const [k, t, loser] = iceCases[i];
    addScene(`ice_${i}`, "icebath", {}, k, t, loser);
  }
  for (const t of [0, 400, 800, 1200, 1600, 2400, 3200, 5000, 10000]) {
    addScene(`lineup_${t}`, "lineup", { lad: orderA }, 0, t);
  }
  const pbase = {
    lad: [0, 1, 2, 3, 4, 5], wins: [62, 45, 10, 30, 5, 1], loss: [18, 20, 4, 22, 8, 25],
    wps: ["77%", "69%", "71%", "57%", "38%", "3%"],
    wss: ["62W", "45W", "10W", "30W", "5W", "1W"], lss: ["18L", "20L", "4L", "22L", "8L", "25L"],
  };
  const peopleVals = [
    { b: 0, bs: "0%", t: "--" },
    { b: 15, bs: "15%", t: "-1.0^C" },
    { b: 50, bs: "50%", t: "27.8^C" },
    { b: 71, bs: "71%", t: "27.8^C" },
    { b: 100, bs: "100%", t: "0.0^C" },
  ];
  for (const k of [0, 1000, 4000, 7000, 25000]) {
    addScene(`people_${k}`, "people", { lad: orderA }, k, 1000 + k);
  }
  const sensorKs = [0, 1000, 1499, 1500, 2200, 2999, 3000, 3200];
  for (let pi = 0; pi < peopleVals.length; pi++) {
    for (let ki = 0; ki < sensorKs.length; ki++) {
      const v = peopleVals[pi], k = sensorKs[ki];
      addScene(`sensors_${pi}_${ki}`, "sensors", { b: v.b, bs: v.bs, t: v.t }, k, 1000 + ki * 733);
    }
  }
  // stats carousel: rank order, win% + bar, record, 10k scrolling, zero-game fallback, cycle wrap
  const statsKs = [0, 700, 1499, 1500, 2200, 2999, 3000, 4500, 6000, 7500, 9000, 10500, 12000, 13500, 15000, 16500, 17999];
  for (let i = 0; i < statsKs.length; i++) {
    addScene(`stats_${i}`, "ladder", Object.assign({ bd: 0 }, pbase), statsKs[i], 1000 + i * 37);
  }
  const pwide = {
    lad: [0, 1, 2, 3, 4, 5], wins: [999, 1000, 1234, 10000, 123456, 1000000], loss: [999, 0, 9999, 9999, 999999, 1000000],
    wps: ["50%", "100%", "10%", "50%", "10%", "50%"],
    wss: ["999W", "1.0K", "1.2K", "10K", "123K", "1M"], lss: ["999L", "0", "9.9K", "9.9K", "999K", "1M"],
  };
  for (const k of [0, 1500, 3000, 4500, 6000, 7500, 9000, 10500, 12000, 13500, 15000, 16500, 17999]) {
    addScene(`stats_wide_${k}`, "ladder", Object.assign({ bd: 0 }, pwide), k, 1000 + k);
  }
  const pzero = {
    lad: [0, 1, 2, 3, 4, 5], wins: [0, 0, 0, 0, 0, 0], loss: [0, 0, 0, 0, 0, 0],
    wps: ["--", "--", "--", "--", "--", "--"],
    wss: ["0W", "0W", "0W", "0W", "0W", "0W"], lss: ["0L", "0L", "0L", "0L", "0L", "0L"],
  };
  for (const k of [0, 700, 1500, 2200]) {
    addScene(`stats_zero_${k}`, "ladder", Object.assign({ bd: 0 }, pzero), k, 1000 + k);
  }
  const ladderPieces = [["LADDER ", 0x888888], ["1 ", 0x666666], ["ALEX  ", 0xffffff], ["2 ", 0x666666], ["ADM  ", 0x5a8cff]];
  for (const k of [0, 2500, 4999, 5000, 6500]) {
    addScene(`ladder_banner_${k}`, "ladder", Object.assign({ bd: 5000, pieces: ladderPieces }, pbase), k, 1000 + k);
  }
  // one-year uptime: same pixels at t = 31,536,000,000 ms without float-precision drift
  const YEAR_MS = 31536000000;
  for (const t of [YEAR_MS, YEAR_MS + 1234]) {
    addScene(`long_lineup_${t}`, "lineup", { lad: orderA }, 0, t);
    addScene(`long_people_${t}`, "people", { lad: orderA }, 1000, t);
    addScene(`long_sensors_${t}`, "sensors", { b: 71, bs: "71%", t: "27.8^C" }, 2000, t);
    addScene(`long_score_${t}`, "score", { m: mkM(0, 2, 3, 5, 0) }, 0, t);
  }
  addScene("long_wall_hue", "rally", { m: pairMain, r: { winner: 0, shots: [mkShot(0, "wall")] } }, Math.round(jsShotMs(mkShot(0, "wall")) * 4 / 12), YEAR_MS + 777);
  addScene("long_ice", "icebath", {}, 6000, YEAR_MS + 555, "MAX");
  addScene("long_stats", "ladder", Object.assign({ bd: 0 }, pwide), 1500, YEAR_MS);
}

const engineCfg = [
  { seed: 12345, t0: 1000, step: 25, frames: 1200 },
  { seed: 987654, t0: 500, step: 25, frames: 900 },
  { seed: 24680, t0: 31536000000, step: 25, frames: 300 },
];
const iceCfg = { seed: 77777, t0: 1000, step: 25, frames: 1100 };

const cases = { render, engine: engineCfg, ice: iceCfg };
fs.mkdirSync(BUILD, { recursive: true });
fs.writeFileSync(CASES, JSON.stringify(cases));

// ── 4. Run Berry host driver ──
const berryRun = spawnSync(berryBin, [path.join(__dirname, "berry_host.be")], {
  cwd: ROOT, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, timeout: 180000,
});
if (berryRun.status !== 0) {
  if (berryRun.error) fail("running Berry host: " + berryRun.error.message);
  console.error((berryRun.stderr || "").slice(-4000));
  console.error((berryRun.stdout || "").slice(-2000));
  fail("Berry host exited with status " + berryRun.status);
}
const berryRender = new Map();
const berryFrames = new Map();
const berryState = new Map();
const berryPersist = new Map();
const berryStatfmt = new Map();
let berrySnum = "";
let berryButtons = "";
let berrySched = "";
for (const line of berryRun.stdout.split("\n")) {
  const p = line.trim().split(/\s+/);
  if (p[0] === "R") {
    berryRender.set(p[1], p[2]);
  } else if (p[0] === "F") {
    const tag = p[1];
    if (!berryFrames.has(tag)) berryFrames.set(tag, []);
    berryFrames.get(tag).push({ idx: +p[2], h1: +p[3], h2: +p[4], kind: p[5], hex: p[6] });
  } else if (p[0] === "L") {
    berryState.set(p[1], p[2]);
  } else if (p[0] === "P") {
    berryPersist.set(p[1], p[2]);
  } else if (p[0] === "Q") {
    berryStatfmt.set(p[1], p[2]);
  } else if (p[0] === "S") {
    berrySnum = p[1] || "";
  } else if (p[0] === "B") {
    berryButtons = line.trim();
  } else if (p[0] === "D") {
    berrySched = line.trim();
  }
}
if (berryRender.size !== render.length) fail(`Berry produced ${berryRender.size} render cases, expected ${render.length}`);

// ── 5. Run the same cases in the JS prototype and compare ──
let failures = 0;
let renderOk = 0;
for (const c of render) {
  ctx.__case = c;
  const jsHex = vm.runInContext("__renderCase(__case)", ctx);
  const bHex = berryRender.get(c.name);
  if (jsHex === bHex) { renderOk++; continue; }
  failures++;
  if (failures <= 8) {
    let first = -1, diffs = 0;
    for (let i = 0; i < 256; i++) {
      if (jsHex.slice(i * 6, i * 6 + 6) !== bHex.slice(i * 6, i * 6 + 6)) {
        if (first < 0) first = i;
        diffs++;
      }
    }
    const row = Math.floor(first / 32), col = first % 32;
    const jsPx = first >= 0 ? jsHex.slice(first * 6, first * 6 + 6) : "?";
    const bPx = first >= 0 ? bHex.slice(first * 6, first * 6 + 6) : "?";
    console.error(`MISMATCH render ${c.name}: ${diffs} px differ; first at (${col},${row}) js=${jsPx} berry=${bPx} kind=${c.scene.kind} k=${c.k} t=${c.t}`);
  }
}

function compareFrames(tag, cfg, jsRes) {
  const bFrames = berryFrames.get(tag) || [];
  const jFrames = jsRes.frames;
  if (bFrames.length !== cfg.frames || jFrames.length !== cfg.frames) {
    failures++;
    console.error(`MISMATCH frames ${tag}: berry=${bFrames.length} js=${jFrames.length} expected=${cfg.frames}`);
    return;
  }
  let bad = 0;
  for (let i = 0; i < cfg.frames; i++) {
    const b = bFrames[i], j = jFrames[i];
    if (b.h1 !== j[1] || b.h2 !== j[2] || b.kind !== j[3]) {
      bad++;
      if (bad <= 3) {
        console.error(`MISMATCH frame ${tag} #${i}: berry=${b.h1}/${b.h2} kind=${b.kind} js=${j[1]}/${j[2]} kind=${j[3]}`);
        if (b.hex && j[4]) {
          let first = -1, diffs = 0;
          for (let q = 0; q < 256; q++) {
            if (b.hex.slice(q * 6, q * 6 + 6) !== j[4].slice(q * 6, q * 6 + 6)) {
              if (first < 0) first = q;
              diffs++;
            }
          }
          const cs = b.hex.slice(first * 6, first * 6 + 6), js = j[4].slice(first * 6, first * 6 + 6);
          console.error(`  ${diffs} px differ; first (${first % 32},${Math.floor(first / 32)}) berry=${cs} js=${js}`);
        }
      }
    }
  }
  if (bad) { failures++; console.error(`  total mismatched frames: ${bad}/${cfg.frames}`); return; }
  const bState = berryState.get(tag);
  if (bState !== jsRes.state) {
    failures++;
    console.error(`MISMATCH state ${tag}: berry=${bState} js=${jsRes.state}`);
    return;
  }
  console.log(`ok  engine ${tag}: ${cfg.frames} frames + final state match`);
}

for (const cfg of engineCfg) {
  ctx.__cfg = cfg;
  const jsRes = vm.runInContext("__runEngine(__cfg)", ctx);
  compareFrames(String(cfg.seed), cfg, jsRes);
  if (berryPersist.get(String(cfg.seed)) !== jsRes.rec) {
    failures++;
    console.error(`MISMATCH reloaded stats ${cfg.seed}: berry=${berryPersist.get(String(cfg.seed))} js=${jsRes.rec}`);
  } else if (berryStatfmt.get(String(cfg.seed)) !== jsRes.statfmt) {
    failures++;
    console.error(`MISMATCH reloaded stat strings ${cfg.seed}: berry=${berryStatfmt.get(String(cfg.seed))} js=${jsRes.statfmt}`);
  } else {
    console.log(`ok  persistent store reload ${cfg.seed}: wins/losses + stat strings match`);
  }
}
const jsSnum = vm.runInContext(`[0,999,1000,1234,9999,10000,123456,1000000].map(compactCount).join(",")`, ctx);
if (berrySnum !== jsSnum) { failures++; console.error(`MISMATCH compact count formatting: berry=${berrySnum} js=${jsSnum}`); }
else console.log("ok  compact count formatting: exact <1000, K from 1000, M from 1,000,000");
{
  ctx.__cfg = iceCfg;
  const jsRes = vm.runInContext("__runIce(__cfg)", ctx);
  compareFrames("ice", iceCfg, jsRes);
}

if (berryButtons === "B banner true ladder true true true true true - true true people true true true true - true true sensors 71% 27.8^C true true true true - true true banner") {
  console.log("ok  button overlays: left=ladder+breakdown (wrap), right=people only (wrap), select=opens sensors(battery/temp, wrap) or closes, match paused");
} else {
  failures++;
  console.error("MISMATCH buttons: " + berryButtons);
}

// each char is the screen state after loop() at one wall-clock minute (1 = on, 0 = off); see berry_host.be
if (berrySched === "D 1001101 11 0 1 1001 11 nil true true true") {
  console.log("ok  screen schedule: off/on across midnight and same-day, manual wake sticks, no time = no change, off pauses the match clock, any button wakes");
} else {
  failures++;
  console.error("MISMATCH screen schedule: " + berrySched);
}

console.log(`ok  prototype self-tests: ${selfTestSummary}`);
if (renderOk === render.length) {
  console.log(`ok  render parity: ${renderOk}/${render.length} full 32x8 framebuffers match`);
} else {
  console.error(`MISMATCH render: ${renderOk}/${render.length} match, ${failures} failure group(s)`);
}

if (failures > 0) {
  console.error(`FAILED (${failures} mismatch group(s))`);
  process.exit(1);
}
console.log("PASS");
