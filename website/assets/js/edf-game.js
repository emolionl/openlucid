// Lab 9a game, "Inside the file": walk through a real EDF file in 3D and see that it is bytes,
// not JSON. The bytes below are copied from SC4001E0-PSG.edf and SC4001EC-Hypnogram.edf
// (Sleep-EDF Expanded, PhysioNet, ODC-By 1.0). Text lives in content/labs/open-a-night.md;
// the markup comes from the edf-lab shortcode ("game").
import * as THREE from "https://unpkg.com/three@0.160.0/build/three.module.js";

const HEADER = "0       X F X Female_33yr                                                               Startdate 24-APR-1989 X X X                                                     24.04.8916.13.002048                                                2650    30      7   ";        // first 256 bytes of SC4001E0-PSG.edf
const SIGHDR = "EEG Fpz-Cz      EEG Pz-Oz       EOG horizontal  Resp oro-nasal  EMG submental   Temp rectal     Event marker    Ag-AgCl electrodes                                                              Ag-AgCl electrodes                                                              Ag-AgCl electrodes                                                              Oral-nasal thermistors                                                          Ag-AgCl electrodes                                                              Rectal thermistor                                                               Marker button                                                                   uV      uV      uV              uV      DegC            -192    -197    -1009   -2048   -5      34      -2047   192     196     1009    2047    5       40      2048    -2048   -2048   -2048   -2048   -2500   -2849   -2047   2047    2047    2047    2047    2500    2731    2048    HP:0.5Hz LP:100Hz [enhanced cassette BW]                                        HP:0.5Hz LP:100Hz [enhanced cassette BW]                                        HP:0.5Hz LP:100Hz [enhanced cassette BW]                                        HP:0.03Hz LP:0.9Hz                                                              HP:16Hz Rectification LP:0.7Hz                                                                                                                                  Hold during 2 seconds                                                           3000    3000    3000    30      30      30      30                                                                                                                                                                                                                                      ";        // the next 7 × 256 bytes
const TAL = "+0\u0014\u0014\u0000+0\u001530630\u0014Sleep stage W\u0014\u0000+30630\u0015120\u0014Sleep stage 1\u0014\u0000+30750\u0015390\u0014Sleep stage 2\u0014\u0000+31140\u001530\u0014Sleep stage 3\u0014\u0000+31170";              // bytes 512–623 of SC4001EC-Hypnogram.edf

const root = document.getElementById("edf-game");
if (root) {
  // canvas text needs the lab font loaded first
  const font = document.fonts ? Promise.race([document.fonts.load('500 24px "IBM Plex Mono"'), new Promise((r) => setTimeout(r, 1500))]) : Promise.resolve();
  font.then(() => start(root));
}

function start(root) {
  const canvas = root.querySelector("canvas");
  const ui = {
    step: root.querySelector(".eg-step"), title: root.querySelector(".eg-title"), text: root.querySelector(".eg-text"),
    options: root.querySelector(".eg-options"), feedback: root.querySelector(".eg-feedback"), inspect: root.querySelector(".eg-inspect"),
    prev: root.querySelector(".eg-prev"), next: root.querySelector(".eg-next"), dots: root.querySelector(".eg-dots")
  };
  const C = {
    bg: "#0a0d13", panel: "#161c28", ink: "#e7ebf2", dim: "#94a0b4", accent: "#7dd3a8", warn: "#ffb454",
    fields: ["#f2c14e", "#e05d9a", "#7fd1c7", "#5b9bd5", "#9b8cff", "#ff9f6b", "#6b7280", "#7dd3a8", "#4c6ef5", "#c3a6ff"]
  };
  const mono = '"IBM Plex Mono", ui-monospace, monospace', sans = '"IBM Plex Sans", system-ui, sans-serif';

  // ---------- the file's layout (EDF spec, edfplus.info) ----------
  const HF = [["version", 8], ["patient", 80], ["recording", 80], ["startdate", 8], ["starttime", 8], ["headerBytes", 8], ["reserved", 44], ["nRecords", 8], ["recDur", 8], ["ns", 4]];
  const HF_MEAN = {
    version: "Format version. Always 0.", patient: "Who was recorded: code, sex, birth date, name. X = unknown.",
    recording: "Start date with a four-digit year, then codes. X = unknown.", startdate: "Start date, dd.mm.yy.",
    starttime: "Start time, hh.mm.ss.", headerBytes: "Length of all the text before the numbers: 256 + 256 × signals.",
    reserved: "Empty here. EDF+ files write EDF+C or EDF+D.", nRecords: "How many data records follow.",
    recDur: "Seconds in one data record.", ns: "How many signals are in the file."
  };
  const NS = 7;
  const SF = [["label", 16], ["transducer", 80], ["unit", 8], ["physical min", 8], ["physical max", 8], ["digital min", 8], ["digital max", 8], ["prefilter", 80], ["samples per record", 8], ["reserved", 32]];
  const SF_MEAN = {
    label: "The channel's name.", transducer: "What did the measuring.", unit: "Unit after conversion (uV = microvolts).",
    "physical min": "The lowest value in that unit…", "physical max": "…and the highest.", "digital min": "The lowest stored whole number…",
    "digital max": "…and the highest. Together these four turn stored numbers into µV.", prefilter: "Filters the recorder applied.",
    "samples per record": "How many numbers per data record. Divided by the record length, this is the sampling rate.", reserved: "Empty."
  };
  const fieldAt = (defs, i, repeat) => { let o = 0; for (let f = 0; f < defs.length; f++) { const n = defs[f][1] * repeat; if (i < o + n) return { f, start: o, len: n, inner: i - o }; o += n; } return null; };
  const NSAMP = [3000, 3000, 3000, 30, 30, 30, 30];
  const LABELS = ["EEG Fpz-Cz", "EEG Pz-Oz", "EOG horizontal", "Resp oro-nasal", "EMG submental", "Temp rectal", "Event marker"];

  // ---------- three.js basics ----------
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(C.bg);
  scene.fog = new THREE.Fog(C.bg, 40, 120);
  const camera = new THREE.PerspectiveCamera(45, 2, 0.1, 400);
  scene.add(new THREE.HemisphereLight(0xcfd8ff, 0x0a0d13, 1.1));
  const sun = new THREE.DirectionalLight(0xffffff, 1.2); sun.position.set(10, 20, 15); scene.add(sun);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(400, 60), new THREE.MeshStandardMaterial({ color: 0x0e121b, roughness: 1 }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(60, -5.2, 0); scene.add(floor);
  const pickables = [];

  // A flat grid of byte tiles: each byte drawn as its character, coloured by the field it belongs to.
  // fieldOf(i) gives the field index of byte i (or -1 for a plain colour); mesh.userData.highlight(f) lights up one field.
  function byteGrid(bytes, cols, fieldOf, colorOf, cell) {
    const rows = Math.ceil(bytes.length / cols), px = 48;
    const cv = document.createElement("canvas"); cv.width = cols * px; cv.height = rows * px;
    const g = cv.getContext("2d");
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    function draw(hl) {
      g.fillStyle = C.bg; g.fillRect(0, 0, cv.width, cv.height);
      g.textAlign = "center"; g.textBaseline = "middle";
      for (let i = 0; i < bytes.length; i++) {
        const x = (i % cols) * px, y = Math.floor(i / cols) * px, code = bytes.charCodeAt(i), col = colorOf(i);
        const on = hl == null ? null : fieldOf(i) === hl;
        g.fillStyle = col; g.globalAlpha = on === null ? 0.2 : on ? 0.6 : 0.07; g.fillRect(x + 2, y + 2, px - 4, px - 4);
        g.strokeStyle = col; g.lineWidth = on ? 4 : 1; g.globalAlpha = on === null ? 0.55 : on ? 1 : 0.2; g.strokeRect(x + 2.5, y + 2.5, px - 5, px - 5); g.globalAlpha = 1;
        let ch = bytes[i], color = C.ink, small = false;
        if (code === 32) { ch = "·"; color = C.dim; }
        else if (code === 0x14 || code === 0x15 || code === 0) { ch = String(code); color = C.warn; small = true; } // EDF+ separators, named by number as in the spec
        else if (code < 32 || code > 126) { ch = "?"; color = C.warn; }
        g.globalAlpha = on === false ? 0.35 : 1;
        g.fillStyle = on ? "#ffffff" : color; g.font = `600 ${px * (small ? 0.42 : 0.6)}px ${mono}`; g.fillText(ch, x + px / 2, y + px / 2 + 1);
        g.globalAlpha = 1;
      }
      tex.needsUpdate = true;
    }
    draw(null);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(cols * cell, rows * cell), new THREE.MeshBasicMaterial({ map: tex }));
    let curHl = null;
    mesh.userData = { cols, rows, n: bytes.length, highlight: (f) => { if (f !== curHl) { curHl = f; draw(f); } } };
    return mesh;
  }
  function sprite(text, color, h = 0.9, sub) {
    const cv = document.createElement("canvas"), g = cv.getContext("2d");
    const f1 = `600 64px ${sans}`, f2 = `400 40px ${mono}`;
    g.font = f1; let w = g.measureText(text).width; if (sub) { g.font = f2; w = Math.max(w, g.measureText(sub).width); }
    cv.width = Math.ceil(w + 48); cv.height = sub ? 140 : 90;
    g.font = f1; g.fillStyle = color; g.textBaseline = "top"; g.fillText(text, 24, 10);
    if (sub) { g.font = f2; g.fillStyle = C.dim; g.fillText(sub, 24, 88); }
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
    const hh = sub ? h * 140 / 90 : h; s.scale.set(hh * cv.width / cv.height, hh, 1);
    return s;
  }

  // 1. The 256-byte header: 16 × 16 tiles
  const hCell = 0.5;
  const hdr = byteGrid(HEADER, 16, (i) => fieldAt(HF, i, 1).f, (i) => C.fields[fieldAt(HF, i, 1).f], hCell);
  hdr.position.set(4, 0, 0); hdr.userData.kind = "header"; scene.add(hdr); pickables.push(hdr);
  const sHdr = sprite("Header", C.ink, 0.8, "the first 256 bytes · plain text"); sHdr.position.set(4, 5, 0); scene.add(sHdr);

  // 2. The 7 signal headers: 1792 tiles, field by field
  const sCell = 0.25;
  const sig = byteGrid(SIGHDR, 64, (i) => fieldAt(SF, i, NS).f, (i) => C.fields[fieldAt(SF, i, NS).f], sCell);
  sig.position.set(18, 0, 0); sig.userData.kind = "signals"; scene.add(sig); pickables.push(sig);
  const sSig = sprite("Signal headers", C.ink, 0.8, "7 signals × 256 bytes · still text"); sSig.position.set(18, 5, 0); scene.add(sSig);

  // 3. The data records: a train of identical cars. Compartment widths follow the byte counts (smallest ones widened so you can see them).
  const carW = 9, carGap = 0.8, carX0 = 30.5, chColors = ["#5b9bd5", "#4c6ef5", "#e05d9a", "#7fd1c7", "#f2c14e", "#ff9f6b", "#94a0b4"];
  const minW = 0.35, rest = carW - 4 * minW, big = rest / 3;
  const compW = NSAMP.map((n) => (n >= 3000 ? big : minW));
  const cars = new THREE.Group(); scene.add(cars);
  const nCars = 6;
  for (let r = 0; r < nCars; r++) {
    let x = carX0 + r * (carW + carGap);
    const fade = r < 4 ? 1 : r === 4 ? 0.45 : 0.18;
    for (let s = 0; s < NS; s++) {
      const w = compW[s];
      const m = new THREE.Mesh(new THREE.BoxGeometry(w - 0.06, 3, 2), new THREE.MeshStandardMaterial({ color: chColors[s], roughness: 0.55, metalness: 0.1, transparent: fade < 1, opacity: fade }));
      m.position.set(x + w / 2, -1.5 + 0.0, 0); m.userData = { kind: "record", record: r, signal: s };
      cars.add(m); pickables.push(m);
      x += w;
    }
    const lbl = sprite(r < 4 ? "record " + (r + 1) : r === 4 ? "…" : "record 2650", r < 4 ? C.ink : C.dim, 0.55, r < 4 ? "30 s · 18,240 bytes" : "");
    lbl.position.set(carX0 + r * (carW + carGap) + carW / 2, 1.0, 1.2); cars.add(lbl);
  }
  const sRec = sprite("Data records", C.ink, 0.8, "2650 × 30 s · only numbers, 2 bytes each"); sRec.position.set(carX0 + 2 * (carW + carGap), 5, 0); scene.add(sRec);
  // compartment labels on the first car
  { let x = carX0; for (let s = 0; s < NS; s++) { if (NSAMP[s] >= 3000) { const l = sprite(LABELS[s], chColors[s], 0.36, "3000 numbers"); l.position.set(x + compW[s] / 2, 0.45, 1.3); scene.add(l); } x += compW[s]; }
    const l = sprite("Resp, EMG, Temp, Marker", C.dim, 0.3, "30 numbers each"); l.position.set(carX0 + carW - 0.7, -3.6, 1.3); scene.add(l); }

  // 4. Two bytes: the first EEG number
  const byteTiles = new THREE.Group(); scene.add(byteTiles);
  [["35", "low byte"], ["00", "high byte"]].forEach(([hex, sub], k) => {
    const cv = document.createElement("canvas"); cv.width = 256; cv.height = 256; const g = cv.getContext("2d");
    g.fillStyle = C.panel; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#5b9bd5"; g.lineWidth = 8; g.strokeRect(4, 4, 248, 248);
    g.fillStyle = C.ink; g.font = `500 120px ${mono}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(hex, 128, 112);
    g.fillStyle = C.dim; g.font = `400 30px ${mono}`; g.fillText(sub, 128, 210);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const mats = Array(6).fill(0).map(() => new THREE.MeshStandardMaterial({ color: 0x1b2232 })); mats[4] = new THREE.MeshBasicMaterial({ map: tex });
    const b = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.6, 0.4), mats); b.position.set(carX0 + 0.9 + k * 1.9, 3.2, 2.2); byteTiles.add(b);
  });
  const sBytes = sprite("byte 2049 and 2050 of the file", C.dim, 0.32); sBytes.position.set(carX0 + 1.85, 4.45, 2.2); byteTiles.add(sBytes);

  // 5. The hypnogram file: a different, tiny file of text notes
  const tal = byteGrid(TAL, 28, () => -1, (i) => { const c = TAL.charCodeAt(i); return c === 0x14 || c === 0x15 || c === 0 ? C.warn : "#7dd3a8"; }, 0.42);
  tal.position.set(98, 0, 0); scene.add(tal);
  const sTal = sprite("SC4001EC-Hypnogram.edf", C.ink, 0.7, "a second file: after its header, only text notes"); sTal.position.set(98, 3.4, 0); scene.add(sTal);

  // ---------- the legend under the canvas: every field, its bytes, its value and what it means ----------
  // Readings are for this file (SC4001E0-PSG.edf); the values themselves are cut from HEADER / SIGHDR.
  const HF_READ = {
    version: "EDF, version 0",
    patient: "code X (unknown) · sex F · birth date X (unknown) · in the name slot: Female_33yr",
    recording: "the word Startdate · 24-APR-1989 · then X X X: investigation, technician, equipment unknown",
    startdate: "24 April 1989 (two-digit year; the full year is in the recording field)",
    starttime: "16:13:00, in the afternoon. Every time in the file counts in seconds from here",
    headerBytes: "2,048 bytes of text before the first number: 256 + 7 × 256",
    reserved: "only spaces: a plain EDF file (EDF+ would write EDF+C or EDF+D here)",
    nRecords: "2,650 data records follow",
    recDur: "each record is 30 seconds, so 2,650 × 30 s = 22.1 hours of recording",
    ns: "7 signals, so 7 signal headers follow"
  };
  const legend = document.createElement("div"); legend.className = "eg-legend"; legend.hidden = true; root.appendChild(legend);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const shown = (v) => v === "" ? '<span class="eg-empty">(spaces only)</span>' : esc(v);
  function headerLegend() {
    let o = 0;
    const rows = HF.map(([name, n], f) => {
      const val = HEADER.substr(o, n).trimEnd(), from = o + 1; o += n;
      return `<tr data-f="${f}"><td><span class="eg-sw" style="background:${C.fields[f]}"></span><b>${name}</b></td><td class="eg-mono">${from}–${from + n - 1}<br><span class="eg-dimtxt">${n} bytes</span></td><td class="eg-mono">"${shown(val)}"</td><td>${esc(HF_READ[name])}</td></tr>`;
    }).join("");
    return `<p class="eg-legend-title">The 256 header bytes, field by field. A program reads them by position: bytes 1–8 are always the version, 9–88 always the patient, and so on.</p>
      <div class="eg-tablewrap"><table><tr><th>Field</th><th>Bytes</th><th>What the file says</th><th>What it means here</th></tr>${rows}</table></div>`;
  }
  function signalLegend() {
    let o = 0;
    const rows = SF.map(([name, n], f) => {
      const from = o + 1, vals = []; for (let k = 0; k < NS; k++) vals.push(SIGHDR.substr(o + k * n, n).trim()); o += n * NS;
      return `<tr data-f="${f}"><td><span class="eg-sw" style="background:${C.fields[f]}"></span><b>${name}</b><br><span class="eg-dimtxt">${n} bytes × 7, from byte ${256 + from}</span></td>${vals.map((v) => `<td class="eg-mono">${shown(v)}</td>`).join("")}</tr>`;
    }).join("");
    return `<p class="eg-legend-title">The 7 signal headers as a table: each row is one field, each column one signal. In the file a row is stored left to right, then the next row.</p>
      <div class="eg-tablewrap"><table><tr><th>Field</th>${LABELS.map((l) => `<th>${l}</th>`).join("")}</tr>${rows}</table></div>`;
  }
  function setLegend(kind) {
    legend.hidden = !kind; legend.dataset.kind = kind || "";
    legend.innerHTML = kind === "header" ? headerLegend() : kind === "signals" ? signalLegend() : "";
  }
  function lightField(kind, f) {
    (kind === "header" ? hdr : sig).userData.highlight(f);
    legend.querySelectorAll("tr[data-f]").forEach((tr) => tr.classList.toggle("on", f != null && +tr.dataset.f === f));
  }
  legend.addEventListener("pointerover", (e) => { const tr = e.target.closest("tr[data-f]"); if (tr && legend.dataset.kind) lightField(legend.dataset.kind, +tr.dataset.f); });
  legend.addEventListener("pointerleave", () => { if (legend.dataset.kind) lightField(legend.dataset.kind, null); });

  // ---------- the steps ----------
  const view = (px, py, pz, tx, ty, tz) => ({ p: new THREE.Vector3(px, py, pz), t: new THREE.Vector3(tx, ty, tz) });
  const STEPS = [
    { title: "Is a sleep recording JSON?", view: view(42, 12, 36, 48, -1, 0),
      text: "Below is SC4001E0-PSG.edf, one real night, laid out from its first byte (left) to its last (right). If you opened it in a text editor, what would you see?",
      q: { options: ['{"EEG Fpz-Cz": [5.02, -2.58, …]} — JSON', "EEG Fpz-Cz,EEG Pz-Oz,…  then rows of numbers — CSV", "Readable text for the first 2048 characters, then gibberish"], answer: 2,
        right: "Right. EDF is a binary file: a short text label first, then numbers stored as raw bytes, not as text. A text editor tries to show those bytes as letters, so you see gibberish.",
        wrong: "Not quite. Nothing in the file is JSON or CSV. Look at the shape below: a text label first, then a long train of blocks with only numbers." } },
    { title: "The header: 256 bytes of plain text", view: view(4, 0.3, 10.5, 4, 0, 0), pick: "header",
      text: "These are the real first 256 bytes, one tile per byte, coloured by field. Dots are spaces: every field has a fixed length and is padded with spaces. Hover or tap the tiles to read each field.",
      q: { options: ["version", "patient", "ns", "recDur"], answer: 2, ask: "Which field says how many signals are in the file? (Tap it in 3D or choose here.)", pickAnswer: "ns",
        right: "Yes: the last 4 bytes, \"7   \". Seven signals. A program reads exactly the 4 bytes starting at byte 253 and knows. No names, no brackets: the position is the meaning.",
        wrong: "Look at the very end of the grid, the last 4 tiles." } },
    { title: "Seven signal headers, field by field", view: view(18, 0.2, 11, 18, 0, 0), pick: "signals",
      text: "Next come 256 more bytes for each of the 7 signals. They are stored field by field: first all 7 labels, then all 7 transducers, then all 7 units, and so on. Hover to read them.",
      q: { options: ["256 bytes", "1,792 bytes", "2,048 bytes"], answer: 2, ask: "So how long is all the text before the first number?",
        right: "2,048 = 256 + 7 × 256. The file says so itself: the headerBytes field holds \"2048\". Everything after byte 2,048 is numbers.",
        wrong: "Add the main header (256) to the 7 signal headers (7 × 256)." } },
    { title: "The data: a train of identical cars", view: view(carX0 + 9, 4, 17, carX0 + 9, -1, 0), pick: "record",
      text: "After the header the file is a row of data records, each covering 30 seconds. Inside a record: 3000 numbers of EEG Fpz-Cz, then 3000 of Pz-Oz, 3000 of EOG, then 30 each of the four slow channels.",
      q: { options: ["30 Hz", "100 Hz", "3000 Hz"], answer: 1, ask: "A record is 30 s long and holds 3000 EEG numbers. What is the EEG's sampling rate?",
        right: "100 Hz: 3000 numbers / 30 s. The file never writes \"100 Hz\" anywhere; you work it out. The slow channels: 30 / 30 s = 1 Hz.",
        wrong: "Divide the numbers per record by the seconds per record." } },
    { title: "Every byte accounted for", view: view(carX0 + 16, 7, 30, carX0 + 16, -1, 0),
      text: "Every record has the same size: (3 × 3000 + 4 × 30) numbers × 2 bytes = 18,240 bytes. The file has 2,650 records.",
      q: { options: ["24,168,000 bytes", "48,336,000 bytes", "48,338,048 bytes"], answer: 2, ask: "Header plus all records: how big must the file be?",
        right: "2,048 + 2,650 × 18,240 = 48,338,048 bytes, exactly the size of the file you download. There is nothing else in it: no commas, no channel names next to the numbers.",
        wrong: "Don't forget the 2,048 header bytes in front of the records." } },
    { title: "Two bytes make one number", view: view(carX0 + 1.9, 3.3, 7.5, carX0 + 1.9, 3, 2),
      text: "The very first EEG number is stored in bytes 2049 and 2050 as 35 00 (hexadecimal). EDF writes the low byte first (little-endian), so you read it backwards: 00 35.",
      q: { options: ["53", "3,500", "13,568"], answer: 0, ask: "What whole number is 00 35 in hexadecimal?",
        right: "53. Then the header turns it into microvolts: (53 + 2048) × 384 / 4095 − 192 = 5.02 µV. That is the first point of the EEG line you see in the viewer below.",
        wrong: "Hex 35 is 3 × 16 + 5. And 13,568 is what you'd get reading the bytes in the wrong order." } },
    { title: "The hypnogram is a different file: text notes", view: view(98, 0.2, 9.5, 98, 0, 0),
      text: "SC4001EC-Hypnogram.edf has a header too, but after it there are no measurements, only notes. Three special bytes, drawn here as numbers: byte 21 separates the start from the length, byte 20 ends a note, byte 0 ends a group. The first group (+0, 20, 20, 0) only marks the time.",
      q: { options: ["30 s", "30,630 s (about 8.5 hours)", "0 s"], answer: 1, ask: "\"+0 [21] 30630 [20] Sleep stage W\": how long was the first stretch of wake?",
        right: "30,630 s, about 8.5 hours, because the recording starts in the afternoon. The next note, +30630 [21] 120 [20] Sleep stage 1, is two minutes of stage 1. The page below cuts these notes into 30-second pages.",
        wrong: "The number after byte 21 is the length in seconds." } },
    { title: "Why not just use JSON?", view: view(42, 12, 36, 48, -1, 0),
      text: "We wrote the same night out as text, every value rounded to 0.01 and separated by commas: about 144 MB, three times the 48 MB file. Because every record has the same size, a program can also jump straight to any moment of the night: record n starts at byte 2,048 + n × 18,240. In a text file the numbers have different lengths, so you would have to read everything before it. EDF was published in 1992 as \"a simple format for exchange\" of such recordings; this is what simple means here.",
      q: null, done: "You can now read an EDF file by hand. Drop the real files below and the page does exactly these steps for you." }
  ];
  const solved = new Array(STEPS.length).fill(false);
  let cur = 0;
  const camTo = { p: STEPS[0].view.p.clone(), t: STEPS[0].view.t.clone() }, camT = STEPS[0].view.t.clone();
  camera.position.copy(STEPS[0].view.p);

  function show(i) {
    cur = i; const s = STEPS[i];
    camTo.p.copy(s.view.p); camTo.t.copy(s.view.t);
    ui.step.textContent = "Step " + (i + 1) + " of " + STEPS.length;
    ui.title.textContent = s.title; ui.text.textContent = s.text;
    ui.options.innerHTML = ""; ui.feedback.textContent = ""; ui.feedback.className = "eg-feedback"; ui.inspect.textContent = s.pick ? "Hover or tap the tiles, or the rows of the table below." : "";
    hdr.userData.highlight(null); sig.userData.highlight(null);
    setLegend(s.pick === "header" || s.pick === "signals" ? s.pick : null);
    if (s.q) {
      if (s.q.ask) { const p = document.createElement("p"); p.className = "eg-ask"; p.textContent = s.q.ask; ui.options.appendChild(p); }
      s.q.options.forEach((o, k) => { const b = document.createElement("button"); b.type = "button"; b.textContent = o; b.onclick = () => answer(k); ui.options.appendChild(b); });
      if (solved[i]) answer(s.q.answer, true);
    } else { ui.feedback.textContent = s.done; ui.feedback.className = "eg-feedback ok"; solved[i] = true; }
    ui.prev.disabled = i === 0;
    ui.next.textContent = i === STEPS.length - 1 ? "Open the real file ↓" : "Next →";
    ui.next.disabled = !solved[i];
    ui.dots.innerHTML = STEPS.map((_, k) => `<span class="${k === i ? "on" : solved[k] ? "done" : ""}"></span>`).join("");
  }
  function answer(k, quiet) {
    const s = STEPS[cur]; const ok = k === s.q.answer;
    [...ui.options.querySelectorAll("button")].forEach((b, j) => { b.classList.toggle("right", ok && j === k); b.classList.toggle("wrong", !ok && j === k); });
    ui.feedback.textContent = ok ? s.q.right : s.q.wrong; ui.feedback.className = "eg-feedback " + (ok ? "ok" : "no");
    if (ok) { solved[cur] = true; ui.next.disabled = false; ui.dots.children[cur]?.classList.add("done"); }
  }
  ui.prev.onclick = () => cur > 0 && show(cur - 1);
  ui.next.onclick = () => {
    if (cur < STEPS.length - 1) show(cur + 1);
    else document.getElementById("drop")?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  // ---------- hover / tap: read a byte's field ----------
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
  function inspect(ev, click) {
    const r = canvas.getBoundingClientRect();
    mouse.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(mouse, camera);
    const hit = ray.intersectObjects(pickables, false)[0];
    if (!hit) return;
    const o = hit.object, d = o.userData;
    let msg = "", picked = null;
    if (d.kind === "header" || d.kind === "signals") {
      const col = Math.min(d.cols - 1, Math.floor(hit.uv.x * d.cols)), row = Math.min(d.rows - 1, Math.floor((1 - hit.uv.y) * d.rows)), i = row * d.cols + col;
      if (i >= d.n) return;
      if (d.kind === "header") {
        const f = fieldAt(HF, i, 1), name = HF[f.f][0];
        msg = `byte ${i + 1} · ${name} (${f.len} bytes, from byte ${f.start + 1}): "${HEADER.substr(f.start, f.len).trimEnd()}" — ${HF_MEAN[name]}`; picked = name;
        if (legend.dataset.kind === "header") lightField("header", f.f);
      } else {
        const f = fieldAt(SF, i, NS), name = SF[f.f][0], w = SF[f.f][1], k = Math.floor(f.inner / w);
        const val = SIGHDR.substr(f.start + k * w, w).trim();
        msg = `byte ${257 + i} · ${name} of signal ${k + 1} (${LABELS[k]}): "${val || "(empty)"}" — ${SF_MEAN[name]}`; picked = name;
        if (legend.dataset.kind === "signals") lightField("signals", f.f);
      }
    } else if (d.kind === "record") {
      msg = `record ${d.record < 4 ? d.record + 1 : "…"} · ${LABELS[d.signal]}: ${NSAMP[d.signal]} numbers × 2 bytes = ${NSAMP[d.signal] * 2} bytes · ${NSAMP[d.signal] / 30} Hz`; picked = "record";
    }
    ui.inspect.textContent = msg;
    const s = STEPS[cur];
    if (click && s.pick && s.q && s.q.pickAnswer && d.kind === s.pick) answer(picked === s.q.pickAnswer ? s.q.answer : -1);
  }
  canvas.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") inspect(e, false); });
  canvas.addEventListener("click", (e) => inspect(e, true));

  // ---------- loop: only while visible ----------
  let visible = false, last = 0;
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible) requestAnimationFrame(loop); }).observe(root);
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    // On wide screens the step panel floats over the left of the canvas: shift the picture's centre
    // to the middle of the free area on the right, so what the step talks about isn't hidden.
    const panel = root.querySelector(".eg-panel");
    const pw = getComputedStyle(panel).position === "absolute" ? panel.offsetWidth + 14 : 0;
    const key = w + "x" + h + "x" + pw;
    if (camera.userData.key !== key) {
      camera.userData.key = key;
      renderer.setSize(w, h, false);
      camera.aspect = (w - pw) / h;
      if (pw) camera.setViewOffset(w - pw, h, -pw, 0, w, h); else camera.clearViewOffset();
      camera.updateProjectionMatrix();
    }
    // narrow screens: step back so the tiles still fit
    camera.userData.back = w - pw < 600 ? 1.6 : w - pw < 900 ? 1.2 : 1;
  }
  function loop(t) {
    if (!visible) return;
    const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t;
    resize();
    const back = camera.userData.back || 1;
    const goal = camTo.t.clone().add(camTo.p.clone().sub(camTo.t).multiplyScalar(back));
    const sway = Math.sin(t / 2600) * 0.15;
    goal.x += sway;
    camera.position.lerp(goal, 1 - Math.pow(0.02, dt));
    camT.lerp(camTo.t, 1 - Math.pow(0.02, dt));
    camera.lookAt(camT);
    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  }
  show(0);
}
