// Lab 9a, open a real night: reads EDF/EDF+ files in the browser and draws every channel. Text lives in content/labs/open-a-night.md.
"use strict";
// ---------- EDF / EDF+ reader (spec: edfplus.info) ----------
const ascii = (u8, o, n) => { let s = ""; for (let i = o; i < o + n; i++) s += String.fromCharCode(u8[i]); return s; };
function parseEDF(buf, name) {
  const u8 = new Uint8Array(buf);
  if (u8.length < 256) throw new Error(name + ": too small to be an EDF file");
  const t = (o, n) => ascii(u8, o, n);
  const h = {
    version: t(0, 8), patient: t(8, 80), recording: t(88, 80), startdate: t(168, 8), starttime: t(176, 8),
    headerBytes: t(184, 8), reserved: t(192, 44), nRecords: t(236, 8), recDur: t(244, 8), ns: t(252, 4)
  };
  const ns = parseInt(h.ns, 10);
  if (!(ns > 0) || h.version.trim() !== "0") throw new Error(name + ": this does not look like an EDF file (version field is '" + h.version.trim() + "')");
  let o = 256; const field = (n) => { const a = []; for (let i = 0; i < ns; i++) { a.push(t(o, n).trim()); o += n; } return a; };
  const sig = { label: field(16), transducer: field(80), unit: field(8), pmin: field(8), pmax: field(8), dmin: field(8), dmax: field(8), prefilter: field(80), nsamp: field(8), reserved: field(32) };
  const hdrBytes = 256 + ns * 256;
  const nsamp = sig.nsamp.map(Number);
  const recSamples = nsamp.reduce((a, b) => a + b, 0);
  const recBytes = recSamples * 2;
  const recDur = parseFloat(h.recDur);
  let nRec = parseInt(h.nRecords, 10);
  const fit = Math.floor((u8.length - hdrBytes) / recBytes);
  if (!(nRec >= 0) || nRec > fit) nRec = fit;
  const dv = new DataView(buf);
  const signals = [], annotations = [];
  const offs = []; { let a = 0; for (const n of nsamp) { offs.push(a); a += n; } }
  for (let s = 0; s < ns; s++) {
    if (sig.label[s] === "EDF Annotations") {
      for (let r = 0; r < nRec; r++) {
        const start = hdrBytes + r * recBytes + offs[s] * 2;
        parseTALs(u8.subarray(start, start + nsamp[s] * 2), annotations);
      }
      continue;
    }
    const n = nsamp[s], data = new Int16Array(n * nRec);
    for (let r = 0; r < nRec; r++) {
      let p = hdrBytes + r * recBytes + offs[s] * 2, q = r * n;
      for (let i = 0; i < n; i++, p += 2) data[q + i] = dv.getInt16(p, true); // 2-byte two's complement, little-endian
    }
    const pmin = +sig.pmin[s], pmax = +sig.pmax[s], dmin = +sig.dmin[s], dmax = +sig.dmax[s];
    const gain = (pmax - pmin) / (dmax - dmin || 1);
    signals.push({ index: s, label: sig.label[s], unit: sig.unit[s], transducer: sig.transducer[s], prefilter: sig.prefilter[s],
      pmin, pmax, dmin, dmax, nsamp: n, fs: n / recDur, gain, offset: pmin - gain * dmin, data });
  }
  return { name, size: u8.length, h, sig, ns, hdrBytes, recDur, nRec, signals, annotations, start: edfStart(h) };
}
// TAL: +onset [21 duration] 20 annotation 20 ... 0
function parseTALs(bytes, out) {
  let i = 0;
  while (i < bytes.length) {
    let j = i; while (j < bytes.length && bytes[j] !== 0) j++;
    if (j > i) {
      const tal = new TextDecoder("utf-8").decode(bytes.subarray(i, j));
      const parts = tal.split("\x14");
      const [on, du] = parts[0].split("\x15");
      const onset = parseFloat(on), duration = du ? parseFloat(du) : 0;
      for (let k = 1; k < parts.length; k++) if (parts[k]) out.push({ onset, duration, text: parts[k] });
    }
    i = j + 1;
  }
}
function edfStart(h) {
  const d = h.startdate.trim().split("."), tm = h.starttime.trim().split(".");
  if (d.length < 3 || tm.length < 3) return null;
  let yy = +d[2]; yy += yy >= 85 ? 1900 : 2000; // only used to line up two files
  return new Date(yy, +d[1] - 1, +d[0], +tm[0], +tm[1], +tm[2]);
}

// ---------- what each part means ----------
const HEADER_FIELDS = [
  ["version", 8, "Format version. Always \"0\" for EDF and EDF+."],
  ["patient", 80, "Who was recorded. EDF+ splits it into: patient code, sex (F/M), birth date, name. Anything unknown or anonymised becomes \"X\". In Sleep-EDF the name slot holds only sex and age instead of a name."],
  ["recording", 80, "About the recording. EDF+: the word \"Startdate\", the date with a four-digit year, then codes for the investigation, the technician and the equipment (\"X\" when unknown)."],
  ["startdate", 8, "Start date as dd.mm.yy. Only two digits for the year; the recording field above carries the full year."],
  ["starttime", 8, "Clock time when the recording started, hh.mm.ss. Everything else is counted in seconds from here."],
  ["headerBytes", 8, "How long this text block is. It is always 256 + 256 × the number of signals."],
  ["reserved", 44, "Empty in plain EDF. In EDF+ it says EDF+C (one continuous recording) or EDF+D (with gaps)."],
  ["nRecords", 8, "How many data records (blocks of samples) follow."],
  ["recDur", 8, "Length of one data record, in seconds."],
  ["ns", 4, "How many signals are in the file."]
];
function explainChannel(label, fs) {
  const L = label.toLowerCase();
  if (/eeg/.test(L)) {
    let where = "";
    if (/fpz.?cz/.test(L)) where = " Fpz is on the forehead midline, Cz on the top of the head.";
    else if (/pz.?oz/.test(L)) where = " Pz and Oz are on the midline at the back of the head.";
    return "Brain (EEG). The voltage difference between two electrodes on the scalp: the summed activity of very many nerve cells under them. The main signal for sleep stages: its rhythm and size change from wake to N1, N2, N3 and REM." + where;
  }
  if (/eog|eye/.test(L)) return "Eyes (EOG). The eye carries a small electric charge, so when it moves, electrodes beside the eyes see the voltage change. Sharp jumps in REM, slow rolling when falling asleep.";
  if (/emg|chin|submental/.test(L)) return "Muscle (EMG), here from under the chin. Muscle tone drops as sleep deepens and is lowest in REM, which helps tell REM from wake." + (fs <= 2 ? " In this file it is stored at " + fs + " Hz as an envelope (the strength of the muscle signal, not the raw wave), so it moves in steps." : "");
  if (/resp|airflow|nasal|thor|abdo/.test(L)) return "Breathing. Airflow at the nose and mouth. Not used for sleep stages; it is there for breathing problems such as apnea.";
  if (/temp/.test(L)) return "Body temperature (here rectal). Not used for sleep stages; a slow signal that follows the body clock.";
  if (/event|marker/.test(L)) return "Event marker: a channel that records events during the recording rather than the body. The database page does not say more about what was marked.";
  if (/ecg|ekg/.test(L)) return "Heart (ECG).";
  return "Not recognised by this page. The transducer and prefiltering fields in the table may tell you what it is.";
}
// stage text -> AASM label
function toStage(txt) {
  const s = txt.toLowerCase();
  if (/movement/.test(s)) return "MT";
  if (/\?|unknown|unscored/.test(s)) return "?";
  if (/stage w|wake|^w$/.test(s)) return "W";
  if (/stage (r|rem)|^r(em)?$/.test(s)) return "REM";
  if (/stage (1|n1)|^n1$/.test(s)) return "N1";
  if (/stage (2|n2)|^n2$/.test(s)) return "N2";
  if (/stage (3|4|n3|n4)|^n[34]$/.test(s)) return "N3";
  return null;
}
const STAGE_COLOR = { W: "--W", N1: "--N1", N2: "--N2", N3: "--N3", REM: "--REM", MT: "--UNK", "?": "--UNK" };
const STAGE_Y = { W: 0, REM: 1, N1: 2, N2: 3, N3: 4 };
const css = (v) => getComputedStyle(document.querySelector(".edflab") || document.documentElement).getPropertyValue(v).trim();

// ---------- state ----------
const S = { psg: null, hyp: null, epochs: [], stageSource: "", t0: 0, win: 30, amp: 1, scales: [] };
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const fmtDur = (sec) => { const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = Math.round(sec % 60); return (h ? h + " h " : "") + (h || m ? m + " min " : "") + (h ? "" : s + " s"); };
function setStatus(msg, err) { const el = $("status"); el.textContent = msg; el.classList.toggle("err", !!err); }

async function loadFiles(files) {
  const list = [...files].filter((f) => /\.edf$/i.test(f.name));
  if (!list.length) { setStatus("Those don't look like .edf files.", true); return; }
  for (const f of list) {
    setStatus("Reading " + f.name + " (" + (f.size / 1e6).toFixed(1) + " MB)…");
    try {
      const e = parseEDF(await f.arrayBuffer(), f.name);
      if (e.signals.length) S.psg = e;
      if (e.annotations.some((a) => toStage(a.text))) S.hyp = e;
      if (!e.signals.length && !e.annotations.length) throw new Error(f.name + ": no signals and no annotations inside");
    } catch (err) { setStatus(err.message, true); return; }
  }
  buildEpochs();
  const have = [S.psg && "signal (" + S.psg.name + ")", S.hyp && "hypnogram (" + S.hyp.name + ")"].filter(Boolean).join(" and ");
  const missing = !S.psg ? " Add the -PSG.edf file to see the channels." : !S.hyp ? " Add the -Hypnogram.edf file to see the stages." : "";
  setStatus("Loaded " + have + "." + missing);
  $("edf-viewer").classList.remove("hidden");
  computeScales(); renderInfo(); makeJumps();
  if (S.t0 === 0) jumpToNight(); else draw();
}
function totalSec() {
  if (S.psg) return S.psg.nRec * S.psg.recDur;
  return S.epochs.length * 30;
}
function buildEpochs() {
  S.epochs = []; S.shift = 0;
  if (!S.hyp) return;
  // annotation onsets count from the hypnogram file's own start; line it up with the signal file
  if (S.psg && S.psg !== S.hyp && S.psg.start && S.hyp.start) S.shift = (S.hyp.start - S.psg.start) / 1000;
  const total = Math.ceil((S.psg ? totalSec() : Math.max(...S.hyp.annotations.map((a) => a.onset + a.duration))) / 30);
  S.epochs = new Array(total).fill(null);
  for (const a of S.hyp.annotations) {
    const st = toStage(a.text); if (!st) continue;
    const first = Math.round((a.onset + S.shift) / 30), n = Math.round(a.duration / 30);
    for (let k = first; k < first + n && k < total; k++) if (k >= 0) S.epochs[k] = st;
  }
}
function computeScales() {
  S.scales = [];
  if (!S.psg) return;
  for (const s of S.psg.signals) {
    const d = s.data, step = Math.max(1, Math.floor(d.length / 200000)), smp = [];
    for (let i = 0; i < d.length; i += step) smp.push(d[i]);
    smp.sort((a, b) => a - b);
    const lo = smp[Math.floor(smp.length * 0.01)] ?? 0, hi = smp[Math.floor(smp.length * 0.99)] ?? 0;
    // 1st–99th percentile of the whole night, with headroom so big N3 waves still fit
    S.scales.push({ mid: (lo + hi) / 2, half: Math.max((hi - lo) / 2, 1) * 2 });
  }
}

// ---------- info tables ----------
function renderInfo() {
  let html = "";
  for (const e of [S.psg, S.hyp]) {
    if (!e || (e === S.hyp && e === S.psg && html)) continue;
    const checkHdr = 256 + e.ns * 256;
    const rows = HEADER_FIELDS.map(([k, n, what]) => {
      let extra = "";
      if (k === "headerBytes") extra = " Check: 256 + 256 × " + e.ns + " = " + checkHdr + (String(checkHdr) === e.h[k].trim() ? " ✓" : " (the file says otherwise)");
      if (k === "recDur" && e.recDur > 0) extra = " Together: " + e.nRec + " records × " + e.recDur + " s = " + fmtDur(e.nRec * e.recDur) + " of recording.";
      if (k === "recDur" && !(e.recDur > 0)) extra = " Zero here: this file holds no signal, only text (the annotations).";
      return "<tr><td><b>" + k + "</b><br><span class='mono' style='color:var(--dim)'>" + n + " bytes</span></td><td class='v'>" + esc(e.h[k].trimEnd() || "(empty)") + "</td><td>" + esc(what + extra) + "</td></tr>";
    }).join("");
    html += "<p><b class='mono'>" + esc(e.name) + "</b>, " + (e.size > 1e6 ? (e.size / 1e6).toFixed(1) + " MB" : (e.size / 1e3).toFixed(1) + " kB") + ": the first " + e.hdrBytes + " bytes are this text, the rest is " + (e.signals.length ? "numbers" : "the annotations") + ".</p><div class='tablewrap'><table><tr><th>Field</th><th>What the file says</th><th>What it means</th></tr>" + rows + "</table></div>";
  }
  $("headers").innerHTML = html;

  const sigs = [];
  for (const e of [S.psg, S.hyp]) {
    if (!e) continue;
    for (let s = 0; s < e.ns; s++) {
      if (e === S.hyp && e !== S.psg && e.sig.label[s] !== "EDF Annotations") continue;
      if (e === S.psg && sigs.some((x) => x.e === e && x.s === s)) continue;
      sigs.push({ e, s });
    }
  }
  $("sigtable").innerHTML = "<tr><th>Label</th><th>Rate</th><th>Unit and range</th><th>Prefilter</th><th>What it is, and why it's recorded</th></tr>" + sigs.map(({ e, s }) => {
    const label = e.sig.label[s], n = +e.sig.nsamp[s];
    if (label === "EDF Annotations") return "<tr><td class='v'>EDF Annotations</td><td class='v'>text</td><td class='v'>—</td><td class='v'>—</td><td>Not a body signal. In EDF+ this slot holds text notes with a start time and duration. In a hypnogram file, those notes are the sleep stages. " + (e.annotations.length ? "This file has " + e.annotations.length + " of them." : "") + "</td></tr>";
    const fs = e.recDur > 0 ? n / e.recDur : 0;
    return "<tr><td class='v'>" + esc(label) + "</td><td class='v'>" + n + " / " + e.recDur + " s<br>= " + +fs.toFixed(3) + " Hz</td><td class='v'>" + esc(e.sig.unit[s] || "?") + "<br>" + esc(e.sig.pmin[s]) + " … " + esc(e.sig.pmax[s]) + "<br><span style='color:var(--dim)'>stored " + esc(e.sig.dmin[s]) + " … " + esc(e.sig.dmax[s]) + "</span></td><td class='v'>" + esc(e.sig.prefilter[s] || "(empty)") + "</td><td>" + esc(explainChannel(label, fs)) + "</td></tr>";
  }).join("");

  if (!S.hyp) { $("hypinfo").innerHTML = "<p class='note'>No hypnogram loaded yet. Add the -Hypnogram.edf file to see the technician's stages.</p>"; return; }
  const raw = {}; for (const a of S.hyp.annotations) { const k = a.text; raw[k] = (raw[k] || 0) + a.duration; }
  const cnt = {}; for (const st of S.epochs) if (st) cnt[st] = (cnt[st] || 0) + 1;
  const ex = S.hyp.annotations.filter((a) => toStage(a.text)).slice(0, 4).map((a) => "+" + a.onset + " s, lasts " + a.duration + " s: " + a.text).join("\n");
  $("hypinfo").innerHTML =
    "<p>The hypnogram file has no signal at all, only a list of notes. Each note says: <i>from this second, for this long, it was this stage</i>. The first ones in your file:</p>" +
    "<p class='mono' style='white-space:pre-wrap;background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:10px 12px'>" + esc(ex) + "</p>" +
    "<p>One note can cover many pages, so the page cuts every note into 30-second epochs. The old stage names become today's AASM names on the way: 1 → N1, 2 → N2, 3 and 4 → N3, R → REM.</p>" +
    "<div class='tablewrap'><table><tr><th>Label in the file</th><th>Becomes</th><th>Time</th></tr>" + Object.entries(raw).map(([k, sec]) => "<tr><td class='v'>" + esc(k) + "</td><td class='v'>" + (toStage(k) || "(ignored)") + "</td><td class='v'>" + fmtDur(sec) + "</td></tr>").join("") + "</table></div>" +
    "<p>Counted in 30-second epochs: " + Object.entries(cnt).sort((a, b) => b[1] - a[1]).map(([k, n]) => "<b>" + k + "</b> " + n + " (" + (n * 30 / 3600).toFixed(1) + " h)").join(" · ") + ". " +
    (S.psg ? "The signal file lasts " + fmtDur(totalSec()) + "; anything the notes cover beyond that is dropped." : "") + "</p>";
}

// ---------- navigation ----------
function stageAt(sec) { return S.epochs[Math.floor(sec / 30)] || null; }
function go(t) { const max = Math.max(0, totalSec() - S.win); S.t0 = Math.min(Math.max(0, Math.round(t / 30) * 30), max); draw(); }
function findFirst(st) { const i = S.epochs.findIndex((x) => x === st); return i < 0 ? null : i * 30; }
function jumpToNight() {
  const i = S.epochs.findIndex((x) => x && x !== "W" && x !== "?" && x !== "MT");
  go(i > 0 ? Math.max(0, i * 30 - 300) : 0);
}
function makeJumps() {
  const b = $("jumps"); b.innerHTML = "";
  const add = (txt, fn) => { const x = document.createElement("button"); x.textContent = txt; x.onclick = fn; b.appendChild(x); };
  add("start of file", () => go(0));
  if (S.epochs.length) {
    add("falling asleep", jumpToNight);
    for (const st of ["N1", "N2", "N3", "REM"]) { const t = findFirst(st); if (t !== null) add("first " + st, () => go(t)); }
  }
}
function clock(sec) {
  const st = S.psg?.start || S.hyp?.start;
  if (!st) return fmtDur(sec);
  const d = new Date(st.getTime() + sec * 1000);
  return d.toTimeString().slice(0, 8);
}

// ---------- drawing ----------
function sizeCanvas(c, cssH) {
  const dpr = window.devicePixelRatio || 1, w = c.clientWidth;
  c.style.height = cssH + "px"; c.width = Math.round(w * dpr); c.height = Math.round(cssH * dpr);
  const g = c.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0); return { g, w, h: cssH };
}
function drawHypno() {
  const { g, w, h } = sizeCanvas($("hypno"), 96), T = totalSec() || 1;
  g.clearRect(0, 0, w, h);
  const top = 8, rowH = (h - 26) / 5;
  g.font = "10px " + css("--mono"); g.fillStyle = css("--dim");
  ["W", "REM", "N1", "N2", "N3"].forEach((s, i) => g.fillText(s, 4, top + i * rowH + rowH * 0.7));
  const x0 = 34, W = w - x0 - 6;
  if (S.epochs.length) {
    for (let k = 0; k < S.epochs.length; k++) {
      const st = S.epochs[k], x = x0 + (k * 30 / T) * W, bw = Math.max(1, (30 / T) * W + 0.5);
      if (!st || !(st in STAGE_Y)) { g.fillStyle = css("--UNK"); g.globalAlpha = .35; g.fillRect(x, top, bw, rowH * 5); g.globalAlpha = 1; continue; }
      g.fillStyle = css(STAGE_COLOR[st]); g.fillRect(x, top + STAGE_Y[st] * rowH + 1, bw, rowH - 2);
    }
  } else { g.fillStyle = css("--dim"); g.fillText("no hypnogram loaded", x0 + 6, h / 2); }
  // hour ticks
  g.fillStyle = css("--dim"); g.strokeStyle = css("--line");
  const st = S.psg?.start || S.hyp?.start; const off = st ? (st.getMinutes() * 60 + st.getSeconds()) : 0;
  for (let s = 3600 - off; s < T; s += 3600) { const x = x0 + s / T * W; g.beginPath(); g.moveTo(x, top); g.lineTo(x, h - 16); g.stroke(); const lbl = clock(s).slice(0, 2); if (W / (T / 3600) > 18 || (Math.round(s / 3600) % 3 === 0)) g.fillText(lbl, x - 6, h - 4); }
  // current window
  g.strokeStyle = css("--accent"); g.lineWidth = 2;
  const wx = x0 + S.t0 / T * W, ww = Math.max(3, S.win / T * W);
  g.strokeRect(wx, top - 4, ww, rowH * 5 + 8); g.lineWidth = 1;
  S.hx = { x0, W, T };
}
function draw() {
  drawHypno();
  const st = stageAt(S.t0);
  $("where").textContent = clock(S.t0) + "  (" + fmtDur(S.t0) + " in) · page " + (Math.floor(S.t0 / 30) + 1);
  $("stagebox").innerHTML = S.win === 30 && S.epochs.length ? "technician says <span class='stagepill' style='background:" + css(STAGE_COLOR[st] || "--UNK") + "'>" + (st || "none") + "</span>" : "";
  const c = $("traces");
  if (!S.psg) { const { g, w, h } = sizeCanvas(c, 60); g.clearRect(0, 0, w, h); g.fillStyle = css("--dim"); g.font = "13px " + css("--body"); g.fillText("Add the -PSG.edf file to see the channels.", 12, 34); $("drawinfo").textContent = ""; return; }
  const sigs = S.psg.signals;
  const rows = sigs.map((s) => /eeg|eog/i.test(s.label) ? 110 : 56);
  const head = 20, H = head + rows.reduce((a, b) => a + b, 0) + 18;
  const { g, w } = sizeCanvas(c, H);
  g.clearRect(0, 0, w, H);
  const lx = Math.min(150, w * 0.28), W = w - lx - 8, t0 = S.t0, t1 = t0 + S.win;
  // epoch boundaries and stage strip
  g.font = "10px " + css("--mono");
  for (let e = Math.ceil(t0 / 30) * 30; e <= t1; e += 30) {
    const x = lx + (e - t0) / S.win * W;
    const es = stageAt(e);
    if (e < t1 && S.epochs.length) { g.fillStyle = css(STAGE_COLOR[es] || "--UNK"); g.globalAlpha = .85; g.fillRect(x, 4, Math.max(1, 30 / S.win * W - 1), 8); g.globalAlpha = 1; }
    if (S.win <= 600) { g.strokeStyle = css("--line"); g.beginPath(); g.moveTo(x, head); g.lineTo(x, H - 18); g.stroke(); }
  }
  let y = head, info = [];
  sigs.forEach((s, i) => {
    const rh = rows[i], mid = y + rh / 2, sc = S.scales[i];
    g.fillStyle = css("--ink"); g.font = "500 12px " + css("--body"); g.fillText(s.label, 8, mid - 4);
    g.fillStyle = css("--dim"); g.font = "10px " + css("--mono");
    const physHalf = sc.half * Math.abs(s.gain) / S.amp;
    g.fillText(+s.fs.toFixed(2) + " Hz · ±" + (+physHalf.toPrecision(3)) + " " + (s.unit || "(no unit)"), 8, mid + 10);
    g.strokeStyle = css("--line"); g.beginPath(); g.moveTo(lx, y + rh); g.lineTo(w - 8, y + rh); g.stroke();
    const i0 = Math.max(0, Math.floor(t0 * s.fs)), i1 = Math.min(s.data.length, Math.ceil(t1 * s.fs));
    const n = i1 - i0; if (n <= 0) { y += rh; return; }
    const k = (rh / 2 - 4) / sc.half * S.amp, d = s.data;
    const Y = (v) => { const yy = mid - (v - sc.mid) * k; return Math.max(y + 1, Math.min(y + rh - 1, yy)); };
    g.strokeStyle = css("--trace"); g.lineWidth = 1; g.beginPath();
    const spp = n / W;
    if (spp > 1.5) {
      for (let px = 0; px < W; px++) {
        const a = i0 + Math.floor(px * spp), b = Math.min(i1, i0 + Math.floor((px + 1) * spp));
        let lo = Infinity, hi = -Infinity; for (let j = a; j < Math.max(b, a + 1); j++) { const v = d[j]; if (v < lo) lo = v; if (v > hi) hi = v; }
        g.moveTo(lx + px + .5, Y(hi)); g.lineTo(lx + px + .5, Y(lo) + .5);
      }
    } else if (s.fs <= 2) { // slow channels: one flat step per sample, as stored
      for (let j = i0; j < i1; j++) { const xa = lx + (j / s.fs - t0) / S.win * W, xb = lx + ((j + 1) / s.fs - t0) / S.win * W; if (j === i0) g.moveTo(xa, Y(d[j])); else g.lineTo(xa, Y(d[j])); g.lineTo(xb, Y(d[j])); }
    } else {
      for (let j = i0; j < i1; j++) { const x = lx + (j / s.fs - t0) / S.win * W; if (j === i0) g.moveTo(x, Y(d[j])); else g.lineTo(x, Y(d[j])); }
    }
    g.stroke();
    if (i === 0 || (s.fs !== sigs[i - 1].fs)) info.push(s.label + ": " + n.toLocaleString("en") + " samples on " + Math.round(W) + " px" + (spp > 1.5 ? " → each pixel column shows the lowest and highest of ~" + (+spp.toFixed(1)) + " samples" : " → every sample drawn"));
    y += rh;
  });
  // time axis
  g.fillStyle = css("--dim"); g.font = "10px " + css("--mono");
  const step = S.win <= 30 ? 5 : S.win <= 120 ? 30 : S.win <= 600 ? 60 : 600;
  for (let s = Math.ceil(t0 / step) * step; s <= t1; s += step) { const x = lx + (s - t0) / S.win * W; g.fillText(S.win <= 120 ? "+" + (s - t0) + "s" : clock(s).slice(0, 5), x - 10, H - 5); }
  $("drawinfo").textContent = info.join(" · ");
  drawSpectrum();
}

// ---------- live spectrum of the EEG channels in the window (as in Lab 8a) ----------
// Welch's method: 4-second Hann-windowed pieces, half overlapping, power per frequency averaged.
// Bands: YASA's defaults (yasa.bandpower, v0.8.1).
const BANDS = [["delta", 0.5, 4], ["theta", 4, 8], ["alpha", 8, 12], ["sigma", 12, 16], ["beta", 16, 30]];
function welch(s, i0, i1) {
  const fs = s.fs, n = Math.round(4 * fs); if (i1 - i0 < n) return null;
  const kmax = Math.floor(30 * n / fs), hann = new Float64Array(n);
  let wsum = 0; for (let j = 0; j < n; j++) { hann[j] = 0.5 - 0.5 * Math.cos(2 * Math.PI * j / (n - 1)); wsum += hann[j] * hann[j]; }
  const starts = []; for (let a = i0; a + n <= i1; a += n / 2) starts.push(a);
  const use = starts.length > 40 ? starts.filter((_, k) => k % Math.ceil(starts.length / 40) === 0) : starts; // long windows: an even sample of pieces
  const P = new Float64Array(kmax + 1), seg = new Float64Array(n), cosT = [], sinT = [];
  for (let k = 0; k <= kmax; k++) { const c = new Float64Array(n), sn = new Float64Array(n); for (let j = 0; j < n; j++) { c[j] = Math.cos(2 * Math.PI * k * j / n); sn[j] = Math.sin(2 * Math.PI * k * j / n); } cosT.push(c); sinT.push(sn); }
  for (const a of use) {
    let m = 0; for (let j = 0; j < n; j++) { seg[j] = s.data[a + j] * s.gain + s.offset; m += seg[j]; } m /= n;
    for (let j = 0; j < n; j++) seg[j] = (seg[j] - m) * hann[j];
    for (let k = 0; k <= kmax; k++) { let re = 0, im = 0; const c = cosT[k], sn = sinT[k]; for (let j = 0; j < n; j++) { re += seg[j] * c[j]; im -= seg[j] * sn[j]; } P[k] += (re * re + im * im) * (k === 0 ? 1 : 2) / (fs * wsum); }
  }
  for (let k = 0; k <= kmax; k++) P[k] /= use.length;
  return { f: Array.from({ length: kmax + 1 }, (_, k) => k * fs / n), p: P, pieces: use.length };
}
function drawSpectrum() {
  const c = $("spec"); if (!c || !S.psg) return;
  const eegs = S.psg.signals.filter((s) => /eeg/i.test(s.label) && s.fs >= 60).slice(0, 2);
  const cols = ["--accent", "--REM"];
  const specs = eegs.map((s) => welch(s, Math.floor(S.t0 * s.fs), Math.min(s.data.length, Math.floor((S.t0 + S.win) * s.fs))));
  const { g, w, h } = sizeCanvas(c, 200);
  g.clearRect(0, 0, w, h);
  const pad = { l: 46, r: 10, t: 20, b: 30 }, lmin = -2, lmax = 3;
  const X = (f) => pad.l + f / 30 * (w - pad.l - pad.r), Y = (v) => pad.t + (lmax - Math.log10(Math.max(v, 1e-3))) / (lmax - lmin) * (h - pad.t - pad.b);
  g.font = "10px " + css("--mono");
  BANDS.forEach(([n, lo, hi], k) => { g.fillStyle = k % 2 ? "rgba(255,255,255,.025)" : "rgba(255,255,255,.055)"; g.fillRect(X(lo), pad.t, X(hi) - X(lo), h - pad.t - pad.b); g.fillStyle = css("--dim"); g.fillText(n, X((lo + hi) / 2) - g.measureText(n).width / 2, 13); });
  g.strokeStyle = css("--line"); for (let e = lmin; e <= lmax; e++) { const y = Y(10 ** e); g.beginPath(); g.moveTo(pad.l, y); g.lineTo(w - pad.r, y); g.stroke(); g.fillStyle = css("--dim"); g.fillText("1e" + e, 6, y + 4); }
  for (const f of [0, 5, 10, 15, 20, 25, 30]) g.fillText(f + "", X(f) - 5, h - 16);
  g.fillText("Hz", w - pad.r - 14, h - 4); g.fillText("µV²/Hz", 6, h - 4);
  specs.forEach((sp, i) => { if (!sp) return; g.strokeStyle = css(cols[i]); g.lineWidth = 1.8; g.beginPath(); sp.f.forEach((f, k) => { if (f < 0.25) return; const x = X(f), y = Y(sp.p[k]); k > 1 ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); });
  const share = (sp) => { let tot = 0; sp.f.forEach((f, k) => { if (f >= 0.5 && f < 30) tot += sp.p[k]; }); return BANDS.map(([, lo, hi]) => { let a = 0; sp.f.forEach((f, k) => { if (f >= lo && f < hi) a += sp.p[k]; }); return a / tot; }); };
  $("spectable").innerHTML = "<tr><th>Share of power</th>" + eegs.map((s, i) => `<th style="color:${css(cols[i])}">${esc(s.label)}</th>`).join("") + "</tr>" +
    BANDS.map(([n, lo, hi], b) => `<tr><td>${n} <span style="color:var(--dim)">${lo}–${hi} Hz</span></td>` + specs.map((sp) => `<td class="v">${sp ? (100 * share(sp)[b]).toFixed(0) + "%" : "–"}</td>`).join("") + "</tr>").join("");
  const st = S.win === 30 ? stageAt(S.t0) : null;
  $("specinfo").textContent = (specs[0] ? `Spectrum of this window (${specs[0].pieces} pieces of 4 s, Welch's method)` : "Window too short") + (st ? ` · technician: ${st}` : "") + ". How this works: Lab 8a.";
}

// ---------- wiring ----------
const pick = $("pick"), drop = $("drop");
pick.addEventListener("change", () => loadFiles(pick.files));
drop.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick.click(); } });
["dragenter", "dragover"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add("over"); }));
["dragleave", "drop"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove("over"); }));
drop.addEventListener("drop", (e) => loadFiles(e.dataTransfer.files));
$("prev").onclick = () => go(S.t0 - S.win);
$("next").onclick = () => go(S.t0 + S.win);
$("win").onchange = (e) => { S.win = +e.target.value; go(S.t0); };
$("ampup").onclick = () => { S.amp *= 1.5; draw(); };
$("ampdown").onclick = () => { S.amp /= 1.5; draw(); };
$("hypno").addEventListener("click", (e) => { if (!S.hx) return; const r = e.currentTarget.getBoundingClientRect(); go((e.clientX - r.left - S.hx.x0) / S.hx.W * S.hx.T - S.win / 2); });
document.addEventListener("keydown", (e) => {
  if ($("edf-viewer").classList.contains("hidden") || /input|select|textarea/i.test(e.target.tagName)) return;
  if (e.key === "ArrowRight") { e.preventDefault(); go(S.t0 + S.win); }
  if (e.key === "ArrowLeft") { e.preventDefault(); go(S.t0 - S.win); }
});
let rz; window.addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { if (!$("edf-viewer").classList.contains("hidden")) draw(); }, 120); });
