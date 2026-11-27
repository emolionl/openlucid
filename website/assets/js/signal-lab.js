// Lab 8a, "From electrode to bytes": interactive figures for content/labs/from-electrode-to-bytes.md
// (markup from the signal-lab shortcode). All numbers are real: EEG Pz-Oz of SC4001E0-PSG.edf
// (Sleep-EDF Expanded, PhysioNet, ODC-By 1.0), read straight from the file's bytes.
"use strict";
(function () {
const D = {"gainPzOz":[-197,196,-2048,2047],"pages":{"W":{"t":52470,"ints":[-28,-31,-2,-5,-20,-45,-57,-54,-67,-74,-80,-99,-42,-20,-2,0,-24,-15,-23,-11,-37,-65,-80,-94,-52,-54,-33,-29,-26,-26,-8,-32,-35,-48,-40,-38,-28,-36,-26,-46,-43,-34,-47,-33,-44,-37,-49,-74,-70,-63,-31,-21,-26,-18,-20,-24,-52,-73,-78,-71,-47,-64,-57,-31,-20,-20,-38,-31,-8,-37,-50,-57,-66,-35,-48,-53,-21,-31,-13,-2,-6,-4,-17,0,1,-25,-5,-2,11,15,20,7,8,5,12,-11,-19,4,34,49,50,67,61,23,18,10,21,33,27,56,31,37,41,36,43,38,28,14,12,-1,0,14,20,11,42,6,21,-17,-35,-10,-17,43,34,27,10,25,32,35,21,58,61,53,46,28,20,-4,-15,11,16,19,17,-5,9,11,13,23,-14,-23,-1,-1,4,3,-7,-2,-29,4,6,-1,18,15,25,26,5,13,3,-6,-4,-43,-34,-9,-12,-16,5,8,6,-11,-46,-56,-25,20,47,69,81,82,48,21,-16,-42,-40,-81,-74,-26,28,73,56,32,14,-15,-14,-30,-51,-31,-10,12,25,36,48,48,60,70,59,41,-4,-16,-33,-14,37,57,54,58,40,32,-2,-28,-5,-28,-3,-10,-36,-33,-32,-58,-53,-82,-84,-90,-101,-58,-40,-46,-51,-78,-76,-58,-71,-86,-89,-119,-87,-40,-1,34,38,13,-20,-64,-120,-122,-125,-92,-75,-42,12,8,0,-9,-60,-98,-134,-159,-93,-34,25,61,51,15,-31,-103,-150,-168,-129,-80,-4,53,90,115,84,54,-6,-42],"first":[[31909808,228,255,-28],[31909810,225,255,-31],[31909812,254,255,-2]],"f":[0,0.25,0.5,0.75,1,1.25,1.5,1.75,2,2.25,2.5,2.75,3,3.25,3.5,3.75,4,4.25,4.5,4.75,5,5.25,5.5,5.75,6,6.25,6.5,6.75,7,7.25,7.5,7.75,8,8.25,8.5,8.75,9,9.25,9.5,9.75,10,10.25,10.5,10.75,11,11.25,11.5,11.75,12,12.25,12.5,12.75,13,13.25,13.5,13.75,14,14.25,14.5,14.75,15,15.25,15.5,15.75,16,16.25,16.5,16.75,17,17.25,17.5,17.75,18,18.25,18.5,18.75,19,19.25,19.5,19.75,20,20.25,20.5,20.75,21,21.25,21.5,21.75,22,22.25,22.5,22.75,23,23.25,23.5,23.75,24,24.25,24.5,24.75,25,25.25,25.5,25.75,26,26.25,26.5,26.75,27,27.25,27.5,27.75,28,28.25,28.5,28.75,29,29.25,29.5,29.75,30],"p":[2.20917,15.31343,11.6733,5.65371,8.06756,5.44534,2.83214,4.77482,4.50989,4.07325,3.67466,1.95807,0.82235,0.89158,1.39888,1.77924,1.81651,1.71687,1.21245,0.94945,1.28326,1.25735,1.57285,1.47042,1.5002,1.16545,0.82821,0.79987,2.39598,2.71028,2.53489,3.60629,13.11983,21.88966,15.77543,9.76645,12.72742,16.67256,11.47072,3.27702,2.52681,1.37088,0.49259,0.32792,0.34797,0.45327,0.59931,0.52876,0.3331,0.25865,0.2473,0.2439,0.2026,0.18973,0.157,0.15777,0.1574,0.16377,0.12983,0.09733,0.12969,0.18623,0.31193,0.34948,0.3675,0.53075,0.4817,0.29135,0.29976,0.19199,0.13596,0.1445,0.09505,0.09691,0.12,0.16794,0.14658,0.11687,0.13768,0.1048,0.06705,0.04335,0.07397,0.13765,0.16619,0.11919,0.0939,0.08192,0.07354,0.07414,0.09305,0.07997,0.06795,0.09216,0.08309,0.05615,0.05797,0.06819,0.07322,0.05892,0.04168,0.02304,0.08214,0.12313,0.15598,0.13276,0.14877,0.11645,0.07641,0.07745,0.04736,0.03629,0.03378,0.03903,0.03051,0.02987,0.03356,0.04187,0.07111,0.08013,0.06329]},"N3":{"t":35040,"ints":[460,392,367,318,249,204,141,49,6,-87,-178,-242,-320,-406,-453,-517,-544,-563,-582,-577,-571,-582,-590,-601,-595,-627,-628,-638,-645,-655,-651,-647,-645,-632,-616,-592,-572,-535,-492,-451,-435,-413,-413,-382,-364,-352,-337,-338,-339,-348,-324,-345,-341,-354,-350,-353,-322,-281,-253,-220,-161,-136,-85,-59,-46,-27,-31,-2,11,15,-7,-1,13,0,7,22,29,35,64,27,20,11,15,15,22,21,34,24,43,12,37,58,94,125,126,135,160,181,213,212,182,184,169,159,155,146,149,146,140,119,142,181,194,209,222,219,217,182,154,138,140,137,139,130,149,188,223,231,225,241,220,230,207,175,164,178,174,158,144,103,79,57,114,117,109,123,136,118,102,91,75,72,58,41,52,45,55,47,31,1,-13,-25,-29,-4,42,75,100,124,177,221,227,142,81,22,-15,-47,-103,-178,-183,-204,-215,-230,-211,-193,-191,-192,-171,-171,-204,-164,-165,-161,-150,-137,-144,-142,-138,-122,-98,-54,0,23,76,89,81,96,103,87,99,117,136,163,194,246,311,389,407,443,493,521,547,561,579,579,546,494,446,412,364,362,335,281,258,236,222,184,154,117,79,33,-60,-152,-230,-280,-361,-373,-426,-454,-472,-467,-506,-532,-542,-541,-547,-574,-568,-586,-577,-538,-494,-477,-474,-515,-520,-526,-512,-494,-457,-419,-377,-363,-326,-269,-256,-253,-225,-200,-184,-192,-177,-188,-153,-147,-124,-75,-60,-23,43,103,149,203,247,294,299,316,289,261,245,245],"first":[[21312368,204,1,460],[21312370,136,1,392],[21312372,111,1,367]],"f":[0,0.25,0.5,0.75,1,1.25,1.5,1.75,2,2.25,2.5,2.75,3,3.25,3.5,3.75,4,4.25,4.5,4.75,5,5.25,5.5,5.75,6,6.25,6.5,6.75,7,7.25,7.5,7.75,8,8.25,8.5,8.75,9,9.25,9.5,9.75,10,10.25,10.5,10.75,11,11.25,11.5,11.75,12,12.25,12.5,12.75,13,13.25,13.5,13.75,14,14.25,14.5,14.75,15,15.25,15.5,15.75,16,16.25,16.5,16.75,17,17.25,17.5,17.75,18,18.25,18.5,18.75,19,19.25,19.5,19.75,20,20.25,20.5,20.75,21,21.25,21.5,21.75,22,22.25,22.5,22.75,23,23.25,23.5,23.75,24,24.25,24.5,24.75,25,25.25,25.5,25.75,26,26.25,26.5,26.75,27,27.25,27.5,27.75,28,28.25,28.5,28.75,29,29.25,29.5,29.75,30],"p":[35.4599,272.80002,892.98773,660.88935,778.24195,894.67368,310.48386,110.63981,79.7204,42.59829,21.88529,17.58864,19.37975,11.09487,9.24015,11.28191,9.90144,4.49447,4.78625,7.55185,8.41387,9.03767,6.22151,5.519,3.42012,3.96327,4.84107,4.18618,1.9246,1.58846,3.1122,1.79042,1.12215,1.42301,1.74182,1.55341,0.98459,0.42082,0.66353,0.91383,0.75393,0.69749,0.57707,0.42349,0.32583,0.36737,0.22525,0.34487,0.39484,0.34899,0.40498,0.30898,0.2323,0.24232,0.19259,0.18112,0.12231,0.09462,0.09381,0.0616,0.07293,0.0979,0.06908,0.0432,0.06155,0.05756,0.04223,0.06231,0.08634,0.06526,0.04838,0.05406,0.04074,0.05009,0.06163,0.05834,0.04335,0.04616,0.06462,0.05913,0.04282,0.05435,0.03608,0.05593,0.05052,0.04276,0.03371,0.04253,0.03868,0.03554,0.04097,0.02876,0.02325,0.03014,0.03778,0.02506,0.02159,0.0302,0.03099,0.02908,0.04046,0.03581,0.02287,0.01848,0.0199,0.0183,0.01834,0.01993,0.02053,0.01477,0.01335,0.02093,0.02508,0.01869,0.01322,0.01575,0.01754,0.01334,0.01287,0.01365,0.01636]}}};
const FS = 100;
const [PMIN, PMAX, DMIN, DMAX] = D.gainPzOz;            // from the signal header of Pz-Oz
const STEP = (PMAX - PMIN) / (DMAX - DMIN);              // µV per stored step
const uv = (d) => (d - DMIN) * STEP + PMIN;
const W = D.pages.W, N3 = D.pages.N3;
const BANDS = [["delta", 0.5, 4], ["theta", 4, 8], ["alpha", 8, 12], ["sigma", 12, 16], ["beta", 16, 30]]; // YASA defaults
const REC_BYTES = 18240, HDR = 2048, SIG_BEFORE = 3000;   // Pz-Oz comes after the 3000 Fpz-Cz samples in each record

const root = document.querySelector(".edflab");
const css = (v) => getComputedStyle(root || document.documentElement).getPropertyValue(v).trim();
const $ = (s) => document.querySelector(s);

function sizeCanvas(c, h) {
  const dpr = window.devicePixelRatio || 1, w = c.clientWidth;
  c.style.height = h + "px"; c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
  const g = c.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0); return { g, w, h };
}
function axes(g, w, h, pad, ymin, ymax, ylab, xlab, x0, x1, xticks) {
  g.strokeStyle = css("--line"); g.fillStyle = css("--dim"); g.font = "11px " + css("--mono"); g.lineWidth = 1;
  const Y = (v) => pad.t + (ymax - v) / (ymax - ymin) * (h - pad.t - pad.b);
  const X = (v) => pad.l + (v - x0) / (x1 - x0) * (w - pad.l - pad.r);
  for (const v of [ymin, 0, ymax]) { if (v < ymin || v > ymax) continue; g.beginPath(); g.moveTo(pad.l, Y(v)); g.lineTo(w - pad.r, Y(v)); g.stroke(); g.fillText((v > 0 ? "+" : "") + Math.round(v), 4, Y(v) + 4); }
  for (const v of xticks) { g.fillText(v + "", X(v) - 8, h - 6); }
  if (ylab) g.fillText(ylab, 4, 12);
  if (xlab) g.fillText(xlab, w - pad.r - g.measureText(xlab).width, h - 20);
  return { X, Y };
}
const sec = (page) => page.ints.map(uv);

// ---------- 1. the trace: what one electrode pair gives ----------
function drawTrace() {
  const c = $("#sl-trace"); if (!c) return;
  const { g, w, h } = sizeCanvas(c, 220), y = sec(W), n = 300;
  g.clearRect(0, 0, w, h);
  const { X, Y } = axes(g, w, h, { l: 40, r: 10, t: 16, b: 34 }, -15, 15, "µV", "seconds", 0, 3, [0, 1, 2, 3]);
  g.strokeStyle = css("--W"); g.lineWidth = 1.6; g.beginPath();
  for (let i = 0; i < n; i++) { const x = X(i / FS), v = Y(y[i]); i ? g.lineTo(x, v) : g.moveTo(x, v); }
  g.stroke();
}

// ---------- 2. sampling: how often the recorder looks ----------
function drawSampling() {
  const c = $("#sl-sampling"); if (!c) return;
  const rate = +$("#sl-rate").value, every = FS / rate;
  const { g, w, h } = sizeCanvas(c, 240), y = sec(W), n = 200;
  g.clearRect(0, 0, w, h);
  const { X, Y } = axes(g, w, h, { l: 40, r: 10, t: 16, b: 34 }, -15, 15, "µV", "seconds", 0, 2, [0, 0.5, 1, 1.5, 2]);
  // the full 100 Hz recording, faint
  g.strokeStyle = css("--dim"); g.globalAlpha = .45; g.lineWidth = 1; g.beginPath();
  for (let i = 0; i < n; i++) { const x = X(i / FS), v = Y(y[i]); i ? g.lineTo(x, v) : g.moveTo(x, v); } g.stroke(); g.globalAlpha = 1;
  // what a recorder at this rate would keep
  const kept = []; for (let i = 0; i < n; i += every) kept.push(i);
  g.strokeStyle = css("--accent"); g.lineWidth = 2; g.beginPath();
  kept.forEach((i, k) => { const x = X(i / FS), v = Y(y[i]); k ? g.lineTo(x, v) : g.moveTo(x, v); }); g.stroke();
  g.fillStyle = css("--ink"); kept.forEach((i) => { g.beginPath(); g.arc(X(i / FS), Y(y[i]), 3, 0, 7); g.fill(); });
  $("#sl-rate-out").textContent = `${rate} Hz: ${rate} numbers per second, one every ${(1000 / rate).toFixed(0)} ms · ${kept.length} dots in these 2 s · about ${(rate / 10).toFixed(1).replace(".0", "")} dots per alpha wave`;
}

// ---------- 3. rounding: how finely it measures ----------
function drawSteps() {
  const c = $("#sl-steps"); if (!c) return;
  const levels = +$("#sl-levels").value, step = (PMAX - PMIN) / (levels - 1);
  const { g, w, h } = sizeCanvas(c, 240), y = sec(W), n = 100;
  g.clearRect(0, 0, w, h);
  const { X, Y } = axes(g, w, h, { l: 40, r: 10, t: 16, b: 34 }, -15, 15, "µV", "seconds", 0, 1, [0, 0.25, 0.5, 0.75, 1]);
  g.strokeStyle = css("--dim"); g.globalAlpha = .45; g.beginPath();
  for (let i = 0; i < n; i++) { const x = X(i / FS), v = Y(y[i]); i ? g.lineTo(x, v) : g.moveTo(x, v); } g.stroke(); g.globalAlpha = 1;
  g.strokeStyle = css("--accent"); g.lineWidth = 2; g.beginPath();
  for (let i = 0; i < n; i++) {
    const q = PMIN + Math.round((y[i] - PMIN) / step) * step;
    const xa = X(i / FS), xb = X((i + 1) / FS), v = Y(q);
    i ? g.lineTo(xa, v) : g.moveTo(xa, v); g.lineTo(xb, v);
  }
  g.stroke();
  $("#sl-levels-out").textContent = `${levels.toLocaleString("en")} possible whole numbers across −197…+196 µV → one step = ${step < 1 ? step.toFixed(3) : step.toFixed(1)} µV` + (levels === 4096 ? " (what this file really uses)" : "");
}

// ---------- 4. into bytes ----------
function hex(b) { return b.toString(16).toUpperCase().padStart(2, "0"); }
function renderBytes() {
  const t = $("#sl-bytes"); if (!t) return;
  const rec = W.t / 30;
  const rows = W.ints.slice(0, 6).map((d, k) => {
    const pos = HDR + rec * REC_BYTES + (SIG_BEFORE + k) * 2;    // 0-based offset of the first of the two bytes
    const u16 = d & 0xffff, lo = u16 & 0xff, hi = u16 >> 8;
    return `<tr><td class="v">${(k / FS).toFixed(2)} s</td><td class="v">${uv(d).toFixed(2)} µV</td><td class="v">${d}</td><td class="v">${d < 0 ? `65536 − ${-d} = ${u16}` : u16} = hex ${hex(hi)}${hex(lo)}</td><td class="v"><b>${hex(lo)} ${hex(hi)}</b></td><td class="v">${(pos + 1).toLocaleString("en")}–${(pos + 2).toLocaleString("en")}</td></tr>`;
  }).join("");
  t.innerHTML = `<tr><th>Time in the page</th><th>Voltage</th><th>Stored whole number</th><th>As a 2-byte value</th><th>Bytes in the file (low first)</th><th>Byte position in the file</th></tr>` + rows;
  const first = HDR + rec * REC_BYTES + SIG_BEFORE * 2;
  $("#sl-bytes-calc").textContent = `Position of the first one: 2,048 header bytes + record ${rec.toLocaleString("en")} × 18,240 bytes + 3,000 Fpz-Cz numbers × 2 bytes = byte ${first.toLocaleString("en")} counted from 0, so bytes ${(first + 1).toLocaleString("en")} and ${(first + 2).toLocaleString("en")} counted from 1. (This page starts ${W.t.toLocaleString("en")} s into the recording = record ${rec.toLocaleString("en")}, counting from 0.)`;
  // the check we did: the first bytes as read from the file
  $("#sl-bytes-check").textContent = "Read from the file itself: " + W.first.map(([o, a, b, d]) => `byte ${(o + 1).toLocaleString("en")}–${(o + 2).toLocaleString("en")}: ${hex(a)} ${hex(b)} → ${d}`).join(" · ");
}

// ---------- 5. rhythm: speed and size ----------
function upCrossings(y, from, to) { const seg = y.slice(from, to), m = seg.reduce((a, b) => a + b, 0) / seg.length, out = []; for (let i = 1; i < seg.length; i++) if (seg[i - 1] - m < 0 && seg[i] - m >= 0) out.push(from + i); return { out, m }; }
function drawRhythm() {
  const c = $("#sl-rhythm"); if (!c) return;
  const { g, w, h } = sizeCanvas(c, 300);
  g.clearRect(0, 0, w, h);
  const half = (h - 10) / 2;
  [[W, "Awake (W)", "--W"], [N3, "Deep sleep (N3)", "--N3"]].forEach(([p, name, col], r) => {
    const y = sec(p), top = r * (half + 10), n = 200, lim = Math.ceil(Math.max(...y.slice(0, n).map(Math.abs)) / 10) * 10;
    const X = (i) => 44 + i / n * (w - 54), Y = (v) => top + 18 + (lim - v) / (2 * lim) * (half - 36);
    g.fillStyle = css("--ink"); g.font = "600 12px " + css("--body"); g.fillText(name + " · Pz-Oz · ±" + lim + " µV", 44, top + 12);
    g.strokeStyle = css("--line"); g.beginPath(); g.moveTo(44, Y(0)); g.lineTo(w - 10, Y(0)); g.stroke();
    g.fillStyle = "rgba(255,255,255,.04)"; g.fillRect(X(0), top + 18, X(100) - X(0), half - 36);
    g.strokeStyle = css(col); g.lineWidth = 1.5; g.beginPath();
    for (let i = 0; i < n; i++) { i ? g.lineTo(X(i), Y(y[i])) : g.moveTo(X(i), Y(y[i])); } g.stroke();
    const cnt = [];
    for (let s = 0; s < 2; s++) { const { out } = upCrossings(y, s * 100, (s + 1) * 100); cnt.push(out.length); g.fillStyle = "#ff6b6b"; out.forEach((i) => { g.beginPath(); g.moveTo(X(i), Y(y[i]) - 7); g.lineTo(X(i) - 5, Y(y[i]) + 2); g.lineTo(X(i) + 5, Y(y[i]) + 2); g.fill(); }); }
    g.fillStyle = css("--dim"); g.font = "11px " + css("--mono");
    g.fillText(`second 1: ${cnt[0]} waves · second 2: ${cnt[1]} waves`, 44, top + half - 6);
  });
}
function bandShares(p) {
  const f = p.f, tot = f.reduce((a, x, i) => a + (x >= 0.5 && x < 30 ? p.p[i] : 0), 0);
  return BANDS.map(([n, lo, hi]) => [n, f.reduce((a, x, i) => a + (x >= lo && x < hi ? p.p[i] : 0), 0) / tot]);
}
function drawSpectrum() {
  const c = $("#sl-spectrum"); if (!c) return;
  const { g, w, h } = sizeCanvas(c, 280);
  g.clearRect(0, 0, w, h);
  const pad = { l: 50, r: 12, t: 22, b: 36 }, lmin = -2, lmax = 3;
  const X = (f) => pad.l + f / 30 * (w - pad.l - pad.r), Y = (v) => pad.t + (lmax - Math.log10(Math.max(v, 1e-3))) / (lmax - lmin) * (h - pad.t - pad.b);
  g.font = "11px " + css("--mono");
  BANDS.forEach(([n, lo, hi], k) => { g.fillStyle = k % 2 ? "rgba(255,255,255,.03)" : "rgba(255,255,255,.06)"; g.fillRect(X(lo), pad.t, X(hi) - X(lo), h - pad.t - pad.b); g.fillStyle = css("--dim"); g.fillText(n, X((lo + hi) / 2) - g.measureText(n).width / 2, 14); });
  g.strokeStyle = css("--line"); for (let e = lmin; e <= lmax; e++) { g.beginPath(); g.moveTo(pad.l, Y(10 ** e)); g.lineTo(w - pad.r, Y(10 ** e)); g.stroke(); g.fillStyle = css("--dim"); g.fillText("10" + (e < 0 ? "⁻" : "") + "⁰¹²³"[Math.abs(e)], 8, Y(10 ** e) + 4); }
  for (const f of [0, 5, 10, 15, 20, 25, 30]) g.fillText(f + "", X(f) - 6, h - 18);
  g.fillText("waves per second (Hz)", w - pad.r - 150, h - 4); g.fillText("power (µV²/Hz)", 8, h - 4);
  [[W, "--W", "awake"], [N3, "--N3", "deep sleep"]].forEach(([p, col, name], r) => {
    g.strokeStyle = css(col); g.lineWidth = 2; g.beginPath();
    p.f.forEach((f, i) => { const x = X(f), y = Y(p.p[i]); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke();
    let best = 0; p.f.forEach((f, i) => { if (f > 0.4 && p.p[i] > p.p[best]) best = i; });
    g.fillStyle = css(col); g.font = "600 12px " + css("--body"); g.fillText(`${name}: strongest at ${p.f[best]} Hz`, X(16.5), pad.t + 18 + r * 18);
  });
  const sw = bandShares(W), sn = bandShares(N3);
  $("#sl-shares").innerHTML = "<tr><th></th>" + BANDS.map(([n, lo, hi]) => `<th>${n}<br>${lo}–${hi} Hz</th>`).join("") + "</tr>" +
    `<tr><td>awake (W)</td>${sw.map(([, v]) => `<td class="v">${(100 * v).toFixed(0)}%</td>`).join("")}</tr>` +
    `<tr><td>deep sleep (N3)</td>${sn.map(([, v]) => `<td class="v">${(100 * v).toFixed(0)}%</td>`).join("")}</tr>`;
}

// ---------- 1b. why two: a simulation of the subtraction ----------
// The file only holds Pz minus Oz, so what each electrode saw on its own is unknown. We invent it:
// Pz = +½ × the real Pz-Oz signal + shared noise, Oz = −½ × the real signal + shared noise × contact.
// Pz − Oz then gives back the real signal, plus whatever part of the noise was NOT equal at both.
// The noise (a 50 Hz mains hum and a slow drift) and its size are made up for the demonstration.
const SIM_FS = 500;                                        // drawn finer than 100 Hz so the 50 Hz hum is visible
function realAt(t) { const y = sec(W), x = t * FS, i = Math.min(Math.floor(x), y.length - 2), f = x - i; return y[i] * (1 - f) + y[i + 1] * f; }
function noiseAt(t, size) { return size * (Math.sin(2 * Math.PI * 50 * t) + 0.6 * Math.sin(2 * Math.PI * 0.35 * t + 1)); }
function drawDiff() {
  const c = $("#sl-diff"); if (!c) return;
  const size = +$("#sl-noise").value, contact = +$("#sl-contact").value / 100;
  $("#sl-noise-out").textContent = size + " µV"; $("#sl-contact-out").textContent = Math.round(contact * 100) + "%";
  const n = 2 * SIM_FS, T = (k) => k / SIM_FS;
  const pz = [], oz = [], d = [];
  for (let k = 0; k < n; k++) { const t = T(k), r = realAt(t), z = noiseAt(t, size); pz.push(0.5 * r + z); oz.push(-0.5 * r + contact * z); d.push(pz[k] - oz[k]); }
  const { g, w, h } = sizeCanvas(c, 360);
  g.clearRect(0, 0, w, h);
  const rows = [["Pz alone (against nothing: not possible in reality)", pz, "--N2"], ["Oz alone", oz, "--REM"], ["Pz − Oz (what the amplifier gives, and the file stores)", d, "--accent"]];
  const rh = (h - 18) / 3, lim1 = Math.max(20, ...pz.map(Math.abs), ...oz.map(Math.abs)) * 1.1, lim3 = Math.max(20, ...d.map(Math.abs)) * 1.1;
  rows.forEach(([name, y, col], r) => {
    const top = r * rh, lim = r < 2 ? lim1 : lim3, X = (k) => 48 + k / n * (w - 58), Y = (v) => top + 20 + (lim - v) / (2 * lim) * (rh - 30);
    g.fillStyle = css("--ink"); g.font = "600 12px " + css("--body"); g.fillText(name, 48, top + 13);
    g.fillStyle = css("--dim"); g.font = "11px " + css("--mono"); g.fillText("±" + Math.round(lim) + " µV", 2, Y(0) + 4);
    g.strokeStyle = css("--line"); g.beginPath(); g.moveTo(48, Y(0)); g.lineTo(w - 10, Y(0)); g.stroke();
    g.strokeStyle = css(col); g.lineWidth = 1.3; g.beginPath(); y.forEach((v, k) => (k ? g.lineTo(X(k), Y(v)) : g.moveTo(X(k), Y(v)))); g.stroke();
  });
  g.fillStyle = css("--dim"); g.font = "11px " + css("--mono"); g.fillText("2 seconds", w - 70, h - 2);
  const left = size * (1 - contact);
  $("#sl-diff-out").textContent = left < 0.5
    ? "The noise is the same at both electrodes, so it drops out completely: what is left is the real Pz-Oz signal from the file, with its alpha waves."
    : `Oz picks up only ${Math.round(contact * 100)}% of the noise Pz picks up, so ${Math.round(left)} µV of it is left after the subtraction (${size} × ${(1 - contact).toFixed(2)}). The 50 Hz hum now sits on top of the brain signal.`;
}

function drawAll() { drawTrace(); drawSampling(); drawSteps(); drawRhythm(); drawSpectrum(); drawDiff(); }
function init() {
  $("#sl-rate")?.addEventListener("change", drawSampling);
  $("#sl-levels")?.addEventListener("change", drawSteps);
  $("#sl-noise")?.addEventListener("input", drawDiff);
  $("#sl-contact")?.addEventListener("input", drawDiff);
  renderBytes(); drawAll();
  let rz; window.addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(drawAll, 120); });
}
document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", init) : init();
})();
