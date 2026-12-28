// Perspective+ Phase C geometry audit harness.
//
// Formalises the legacy overlay-diff loop for the Cirrus Perspective+
// (G1000 NXi) app without copying any Garmin/private asset into this
// public repo:
//
//   1. Anchor registry — clean-room measured proportions only,
//      transcribed from docs/perspective-plus.md (native 840x592
//      capture measurements, Dec 22 2026) and cited to Pilot's Guide
//      190-02183-03 figures where the layout is manual-proven.
//      The guide PDF/figures are NOT in this repo or workspace
//      (checked Phase C); to diff against a figure you hold locally,
//      measure its proportions into a local JSON and pass
//      --anchors-json <file> (never commit it), or pixel-diff a
//      local reference crop against our screenshot with
//      --ref <ref.png> --shot <shot.png> [--blend out.png]
//      [--diff out.png]. Reference images stay local; only the
//      numeric deltas belong in a PR.
//   2. Text-box fit asserts across every PFD row/popup/airframe and
//      every MFD page, via the __PERSP_TEXT_BOXES__ recorder in
//      gtxt(): boxes inside the display, maxW squeeze ratio above a
//      floor, no same-baseline text collisions (exact allowlist for
//      known map-label overlaps), every softkey label's cap-15
//      advance sum inside the 85.33 guest-px pitch.
//   3. Pixel-snap audit: every axis-aligned hairline stroke
//      (lineWidth <= 1.5) recorded from the stub canvas must have
//      stroke edges on pixel boundaries (snapStroke rule in
//      app/perspective.js). Diagonal/curved/map strokes exempt.
//
// Usage: node tools/perspective-geometry-audit.mjs [--json]
//        [--anchors-json local.json] [--ref a.png --shot b.png
//         [--blend out.png] [--diff out.png]]
// Exit 1 on any failed assert. Wired into CI.
import fs from "fs"; import vm from "vm"; import zlib from "zlib";

const args = process.argv.slice(2);
const opt = name => { const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : null; };
const JSON_OUT = args.includes("--json");

// ---- load perspective.js exactly as tools/test-perspective.mjs ----
const readApp = f => fs.readFileSync(
  new URL("../app/" + f, import.meta.url), "utf8");
let faaJs = readApp("data-faa.js");
faaJs = faaJs.slice(0, faaJs.indexOf("// Replace synthetic DB"));
let chartJs = readApp("charts-data.js");
chartJs = chartJs.slice(0, chartJs.indexOf("const CHART_IMGS"));
const ctx = { console }; vm.createContext(ctx);
vm.runInContext([faaJs, readApp("data-map.js"), readApp("wx.js"),
  chartJs, readApp("perspective.js")].join("\n"), ctx);
const P = ctx.__PERSP, { PERSP, S } = P;

const failures = [], notes = [];
const check = (ok, msg) => { if (!ok) failures.push(msg); return ok; };

// ---- stub canvas recording strokes -------------------------------
function stubCtx(rec) {
  const grad = { addColorStop() {} }; let path = [];
  const c = { canvas: { width: 1280, height: 902 },
    measureText: s => ({ width: String(s).length * 10 }),
    createLinearGradient: () => grad,
    createRadialGradient: () => grad, lineWidth: 1 };
  for (const m of ["save","restore","translate","rotate","scale",
    "setTransform","transform","arc","arcTo","ellipse","rect","clip","fill",
    "clearRect","fillText","strokeText","drawImage",
    "setLineDash","quadraticCurveTo","bezierCurveTo","closePath"])
    c[m] = () => {};
  // Opaque fills, sequenced against text boxes (gtxt recorder
  // increments the same counter) for occlusion-aware collisions:
  // text later covered by an opaque panel is not a visible clash.
  c.fillRect = (x, y, w, h) => { rec.fills.push({ x, y, w, h,
    style: c.fillStyle, seq: (ctx.__PERSP_SEQ__ =
      (ctx.__PERSP_SEQ__ || 0) + 1) }); };
  c.beginPath = () => { path = []; };
  c.moveTo = (x, y) => path.push([x, y]);
  c.lineTo = (x, y) => path.push([x, y]);
  c.stroke = () => rec.strokes.push(
    { kind: "path", pts: [...path], w: c.lineWidth });
  c.strokeRect = (x, y, w, h) => rec.strokes.push(
    { kind: "rect", pts: [[x, y], [x + w, y + h]], w: c.lineWidth });
  return c;
}

// ---- 1. anchor registry ------------------------------------------
// expected: measured proportion transcribed from
// docs/perspective-plus.md; actual: live PERSP constant or a rect
// recorded while rendering. tol in the same units as the values.
// u: true = candidate/[U], reported but never asserted as proven.
const G = PERSP.guest, g = PERSP.geom;
let ANCHORS = [
  // PFD, guest 1024x768 frame. Guide Fig 2-1 p46 layout; values
  // native-capture measured (docs slices 6/10).
  { id: "pfd.topBarH", cite: "Fig 2-1 p46; native top bar 43/592",
    exp: [43 / 592], act: () => [g.topBarH], tol: 0.002 },
  { id: "pfd.horizon", cite: "Fig 2-1 p46; native horizon y219",
    exp: [460, 285], act: () => [G.horizon.cx, G.horizon.cy], tol: 2 },
  { id: "pfd.field.asi", cite: "native ASI x127-197 -> guest field",
    exp: [154, 115, 87, 340], act: () => G.fields.asi, tol: 1 },
  { id: "pfd.field.alt", cite: "native ALT x578-663 -> guest field",
    exp: [703, 114, 106, 342], act: () => G.fields.alt, tol: 1 },
  { id: "pfd.field.vsi", cite: "native VSI x664-708 -> guest field",
    exp: [808, 131, 55, 307], act: () => G.fields.vsi, tol: 1 },
  { id: "pfd.hsi", cite: "native HSI centre (377,454) r131",
    exp: [460, 582, 146, 160.3],
    act: () => [G.hsi.cx, G.hsi.cy, G.hsi.r, G.hsi.tickOuter], tol: 1.5 },
  { id: "pfd.inset", cite: "native inset x0-196 y389-548 (norm)",
    exp: [0, 0.233, 0.657, 0.926],
    act: () => [g.inset.x[0], g.inset.x[1], g.inset.y[0], g.inset.y[1]],
    tol: 0.005 },
  { id: "pfd.softkey", cite: "12 cells, native pitch 70, y569/592",
    exp: [1024 / 12, 569 / 592], act: () => [G.softPitch, g.softY],
    tol: 0.002 },
  { id: "pfd.tickScales", cite: "ALT 57/100ft ASI 56.4/10kt pitch 6.92",
    exp: [57.0, 56.4, 67.6, 6.92],
    act: () => [G.tick.alt100, G.tick.asi10, G.tick.vsi1000,
                G.tick.pitchDeg], tol: 0.05 },
  // Bezel, artwork 1352x976. Guide Fig 1-2 p4; softkey row derived
  // from display rect by construction (slice 23, deliberate
  // departure from native button pitch for marker alignment).
  { id: "bezel.display", cite: "Fig 1-2 p4; native unit measured",
    exp: [164, 76, 1024, 768], act: () => PERSP.bezel.display, tol: 1 },
  { id: "bezel.softkeyAlign", cite: "slice 23 marker alignment",
    exp: [164 + 1024 / 24, 1024 / 12, 898],
    act: () => [PERSP.bezel.softkeyX0, PERSP.bezel.softkeyPitch,
                PERSP.bezel.softkeyY], tol: 0.01 },
  // Candidates: anchor exemplar measured, generalisation [U].
  { id: "pfd.popupRect", cite: "Demo POS/VEL exemplar only [U]",
    exp: [716, 491, 302, 220], act: () => PERSP.popupRect, tol: 1,
    u: true },
  { id: "pfd.afcsBox", cite: "Fig 7-2 p391 layout, rect candidate [U]",
    exp: [256, 30, 512, 29], act: () => PERSP.afcsBox, tol: 1,
    u: true },
  // MFD, native 840x592 frame (docs slice 8).
  { id: "mfd.eisStripW", cite: "Fig 3-3/3-6 EIS strip x0-122",
    exp: [122], act: () => [g.eisW * 840], tol: 1 },
  { id: "mfd.softkey", cite: "native pitch 70, y569 h23 (rendered)",
    exp: [70, 569, 23], act: () => mfdSoftkey, tol: 0.6 },
  { id: "mfd.panel.wbGraph", cite: "slice 8 W&B panels (rendered)",
    exp: [142, 62, 542, 292], act: () => panelRect("wb", 0), tol: 0.6 },
  { id: "mfd.panel.wbLoad", cite: "slice 8 W&B panels (rendered)",
    exp: [554, 62, 818, 562], act: () => panelRect("wb", 3), tol: 0.6 },
  { id: "mfd.panel.fpl", cite: "slice 8 FPL panel x482-833 (rendered)",
    exp: [482, 52, 833, 372], act: () => panelRect("fpl", 0), tol: 0.6 },
  { id: "mfd.panel.chk", cite: "slice 8 CHKLST x130-832 (rendered)",
    exp: [130, 140, 832, 563], act: () => panelRect("chk", 1), tol: 0.6 },
  { id: "mfd.panel.eisTemps", cite: "Fig 3-3 temps panel (rendered)",
    exp: [14, 217, 566, 385], act: () => panelRect("eis", 0), tol: 0.6 },
  { id: "mfd.panel.wptRight", cite: "slice 8 right panels x613-833",
    exp: [613, 62, 833, 243], act: () => panelRect("wpt", 0), tol: 0.6 },
];
// Local guide-figure measurements may override expected values.
// Format: { "anchor.id": [numbers...], ... } — kept out of repo.
const anchorsJson = opt("--anchors-json");
if (anchorsJson) {
  const local = JSON.parse(fs.readFileSync(anchorsJson, "utf8"));
  for (const a of ANCHORS) if (local[a.id]) {
    a.exp = local[a.id]; a.cite += " (local figure measurement)";
  }
  notes.push("anchors overridden from local file " + anchorsJson +
             " (not committed)");
}

// Rendered-rect capture for panel/softkey anchors. hairRect snaps
// edges to pixel boundaries, so recorded rects sit <=0.5px off the
// nominal integer rect; tol 0.6 covers exactly that.
const panelCache = {};
let mfdSoftkey = [0, 0, 0];
function renderMFD(group, page) {
  const rec = { strokes: [], fills: [] };
  P.perspSetMFD(group, page); S.mfdRow = null;
  ctx.__PERSP_TEXT_BOXES__ = [];
  P.drawMFD(stubCtx(rec));
  return rec;
}
function panelRect(which, idx) {
  if (!panelCache[which]) {
    const pages = { wb: ["Aux", "Weight and Balance"],
      fpl: ["FPL", "Active Flight Plan"],
      chk: ["CHKLST", "Checklist"], eis: ["EIS", "Engine"],
      wpt: ["WPT", "Airport Info"] };
    const rec = renderMFD(...pages[which]);
    // Panel borders are the 1px rects wider than a softkey cell.
    panelCache[which] = rec.strokes
      .filter(s => s.kind === "rect" && s.w === 1 &&
                   s.pts[1][0] - s.pts[0][0] > 100 &&
                   s.pts[0][1] < 560)
      .map(s => [s.pts[0][0], s.pts[0][1], s.pts[1][0], s.pts[1][1]]);
    const soft = rec.strokes.filter(s => s.kind === "rect" &&
      s.w === 1 && Math.abs(s.pts[0][1] - 569) < 1);
    if (soft.length === 12)
      mfdSoftkey = [soft[1].pts[0][0] - soft[0].pts[0][0],
        soft[0].pts[0][1], soft[0].pts[1][1] - soft[0].pts[0][1]];
  }
  return panelCache[which][idx] || [NaN, NaN, NaN, NaN];
}

panelRect("wb", 0); // prime rendered-rect cache (softkey anchor)
const anchorReport = [];
for (const a of ANCHORS) {
  const act = a.act();
  const deltas = a.exp.map((e, i) => Math.abs(act[i] - e));
  const maxDelta = Math.max(...deltas);
  const ok = maxDelta <= a.tol;
  anchorReport.push({ id: a.id, cite: a.cite, u: !!a.u,
    expected: a.exp, actual: act, maxDelta, tol: a.tol, ok });
  if (!a.u) check(ok, `anchor ${a.id} delta ${maxDelta.toFixed(3)}` +
    ` > tol ${a.tol} (${a.cite})`);
  else if (!ok) notes.push(`[U] anchor ${a.id} drifted ` +
    `${maxDelta.toFixed(3)} (candidate, not asserted)`);
}

// ---- 2 + 3. text fit + pixel snap across all pages ---------------
// Known same-baseline map-label collisions, exact pairs only.
// Inset/Nav map symbology density is placeholder territory (map
// symbology port owns declutter); a NEW pair fails the audit.
const OVERLAP_ALLOW = [
  ["-26", "ORAVE"],   // PFD inset map: range label vs waypoint id
  ["SKINI", "+50↑"],  // Nav Map: waypoint id vs wind label (1px)
  ["DIBUE", "3"],     // PFD inset map: waypoint id vs range label
];
const SQUEEZE_FLOOR = 0.80; // worst observed default-state: 0.941
const states = [];
for (const af of ["SR20", "SR22", "SR22T"])
  states.push([`PFD ${af}`, () => { P.perspSetAirframe(af);
    S.pfdRow = "top"; S.popup = null; }, c => P.drawPFD(c), 1280, 902]);
P.perspSetAirframe("SR20");
for (const row of Object.keys(PERSP.pfdRows))
  states.push([`PFD row ${row}`, () => { S.pfdRow = row;
    S.popup = null; }, c => P.drawPFD(c), 1280, 902]);
for (const pop of ["tmr", "dme", "nearest", "alerts", "setup",
                   "demo", "xpdr"])
  states.push([`PFD popup ${pop}`, () => { S.pfdRow = "top";
    S.popup = pop; }, c => P.drawPFD(c), 1280, 902]);
for (const layout of PERSP.pfdRows.layout.slice(0, 5))
  states.push([`PFD layout ${layout}`, () => { S.pfdRow = "top";
    S.popup = null; S.layout = layout; }, c => P.drawPFD(c), 1280, 902]);
states.push(["PFD engine window", () => { S.pfdRow = "top";
  S.popup = null; S.layout = "Inset Map"; S.engineWindow = true; },
  c => P.drawPFD(c), 1280, 902]);
for (const [grp, pages] of Object.entries(PERSP.mfdPages))
  for (const pg of pages)
    states.push([`MFD ${grp}/${pg}`, () => { S.engineWindow = false;
      P.perspSetMFD(grp, pg); S.mfdRow = null; },
      c => P.drawMFD(c), 840, 592]);
for (const af of ["SR22", "SR22T"])
  states.push([`MFD EIS/Engine ${af}`, () => {
    P.perspSetAirframe(af); P.perspSetMFD("EIS", "Engine");
    S.mfdRow = null; }, c => P.drawMFD(c), 840, 592]);

let textBoxes = 0, worstSqueeze = { fit: 1 }, thinStrokes = 0;
const snapped = (v, w) => Math.abs((v - w / 2) -
  Math.round(v - w / 2)) < 0.01;
for (const [label, setup, draw, W, H] of states) {
  setup();
  const rec = { strokes: [], fills: [] };
  ctx.__PERSP_TEXT_BOXES__ = [];
  draw(stubCtx(rec));
  const boxes = ctx.__PERSP_TEXT_BOXES__;
  textBoxes += boxes.length;
  for (const b of boxes) {
    check(b.x0 >= -0.5 && b.x1 <= W + 0.5 &&
          b.y0 >= -0.5 && b.y1 <= H + 0.5,
      `${label}: text "${b.s}" box [${b.x0.toFixed(0)},` +
      `${b.y0.toFixed(0)}-${b.x1.toFixed(0)},${b.y1.toFixed(0)}] ` +
      `outside ${W}x${H}`);
    if (b.fit < worstSqueeze.fit)
      worstSqueeze = { fit: b.fit, label, s: b.s };
    check(b.fit >= SQUEEZE_FLOOR,
      `${label}: text "${b.s}" squeezed to ${b.fit.toFixed(3)} ` +
      `(natural ${b.naturalW.toFixed(0)} > maxW ${b.maxW})`);
  }
  for (let i = 0; i < boxes.length; i++)
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i], b = boxes[j];
      if (!a.s || !b.s || Math.abs(a.y - b.y) >= 3) continue;
      const overlap = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0);
      if (overlap <= 2) continue;
      const occluded = [a, b].some(t => rec.fills.some(f =>
        f.seq > t.seq && typeof f.style === "string" &&
        !/rgba\([^)]*,\s*0?\.\d+\)/.test(f.style) &&
        f.x <= t.x0 + 2 && f.y <= t.y0 + 2 &&
        f.x + f.w >= t.x1 - 2 && f.y + f.h >= t.y1 - 2));
      const allowed = occluded || OVERLAP_ALLOW.some(([x, y]) =>
        (a.s === x && b.s === y) || (a.s === y && b.s === x));
      check(allowed, `${label}: text collision "${a.s}" x "${b.s}" ` +
        `overlap ${overlap.toFixed(0)}px @y${a.y.toFixed(0)}`);
    }
  for (const s of rec.strokes) {
    if (s.w > 1.5) continue;
    const axis = s.kind === "rect" || (s.pts.length === 2 &&
      (s.pts[0][0] === s.pts[1][0] || s.pts[0][1] === s.pts[1][1]));
    if (!axis) continue; // diagonal/curved/map: AA intended
    thinStrokes++;
    for (const [x, y] of s.pts)
      check(snapped(x, s.w) && snapped(y, s.w),
        `${label}: unsnapped ${s.w}px hairline at ` +
        `(${x.toFixed(2)},${y.toFixed(2)})`);
  }
}
// Every softkey label fits its cell at the cap-15 advance row.
let worstSoftkey = { w: 0 };
for (const rows of [PERSP.pfdRows, PERSP.mfdRows])
  for (const [row, labels] of Object.entries(rows))
    for (const s of labels) if (s) {
      const w = P.advWidth(s, 15, false);
      if (w > worstSoftkey.w) worstSoftkey = { w, row, s };
      check(w <= PERSP.guest.softPitch - 4,
        `softkey "${s}" (${row}) advance ${w.toFixed(0)} guest px ` +
        `vs pitch ${PERSP.guest.softPitch.toFixed(1)}`);
    }
for (const [s, w] of Object.entries(PERSP.advanceFit.widths))
  check(Math.abs(P.advWidth(s, 15, false) - w) < 0.01,
    `advanceFit "${s}" declared ${w} != advWidth ` +
    P.advWidth(s, 15, false).toFixed(1));

// ---- optional local overlay pixel-diff ---------------------------
// Minimal PNG codec (8-bit gray/RGB/RGBA, non-interlaced) so a
// locally held guide-figure crop / oracle capture can be diffed
// against our screenshot with no dependencies and no asset ever
// entering the repo.
function decodePNG(buf) {
  if (buf.readUInt32BE(0) !== 0x89504e47) throw new Error("not PNG");
  let pos = 8, w, h, depth, color, interlace;
  const idat = [];
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos), type = buf.toString("ascii",
      pos + 4, pos + 8), data = buf.subarray(pos + 8, pos + 8 + len);
    if (type === "IHDR") { w = data.readUInt32BE(0);
      h = data.readUInt32BE(4); depth = data[8]; color = data[9];
      interlace = data[12]; }
    else if (type === "IDAT") idat.push(data);
    pos += 12 + len;
  }
  if (depth !== 8 || interlace !== 0 || ![0, 2, 6].includes(color))
    throw new Error(`unsupported PNG depth=${depth} color=${color} ` +
      `interlace=${interlace} (need 8-bit gray/RGB/RGBA)`);
  const ch = color === 0 ? 1 : color === 2 ? 3 : 4;
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const stride = w * ch, out = Buffer.alloc(h * stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], row = raw.subarray(
      y * (stride + 1) + 1, (y + 1) * (stride + 1));
    const prev = y ? out.subarray((y - 1) * stride, y * stride) : null;
    const cur = out.subarray(y * stride, (y + 1) * stride);
    for (let i = 0; i < stride; i++) {
      const a = i >= ch ? cur[i - ch] : 0, b = prev ? prev[i] : 0,
        cc = prev && i >= ch ? prev[i - ch] : 0;
      let v = row[i];
      if (f === 1) v += a; else if (f === 2) v += b;
      else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const p = a + b - cc, pa = Math.abs(p - a),
        pb = Math.abs(p - b), pc = Math.abs(p - cc);
        v += pa <= pb && pa <= pc ? a : pb <= pc ? b : cc; }
      cur[i] = v & 0xff;
    }
  }
  return { w, h, ch, data: out };
}
const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n; for (let k = 0; k < 8; k++)
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
function encodePNG(w, h, rgb) {
  const chunk = (type, data) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type), data]);
    let crc = 0xffffffff;
    for (const byte of body)
      crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
    const crcBuf = Buffer.alloc(4);
    crcBuf.writeUInt32BE((crc ^ 0xffffffff) >>> 0);
    return Buffer.concat([len, body, crcBuf]); };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 2;
  const raw = Buffer.alloc(h * (w * 3 + 1));
  for (let y = 0; y < h; y++)
    rgb.copy(raw, y * (w * 3 + 1) + 1, y * w * 3, (y + 1) * w * 3);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}
let pixelDiff = null;
if (opt("--ref") || opt("--shot")) {
  if (!opt("--ref") || !opt("--shot"))
    throw new Error("--ref and --shot must be given together");
  const ref = decodePNG(fs.readFileSync(opt("--ref")));
  const shot = decodePNG(fs.readFileSync(opt("--shot")));
  const w = Math.min(ref.w, shot.w), h = Math.min(ref.h, shot.h);
  const px = (img, x, y) => { const i = (y * img.w + x) * img.ch;
    return img.ch === 1 ? [img.data[i], img.data[i], img.data[i]]
      : [img.data[i], img.data[i + 1], img.data[i + 2]]; };
  let sum = 0, hot = 0;
  const blend = Buffer.alloc(w * h * 3), diff = Buffer.alloc(w * h * 3);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const a = px(ref, x, y), b = px(shot, x, y), o = (y * w + x) * 3;
    let d = 0;
    for (let k = 0; k < 3; k++) { const dd = Math.abs(a[k] - b[k]);
      d += dd; blend[o + k] = (a[k] + b[k]) >> 1;
      diff[o + k] = Math.min(255, dd * 3); }
    sum += d / 3; if (d / 3 > 24) hot++;
  }
  pixelDiff = { ref: opt("--ref"), shot: opt("--shot"), w, h,
    meanAbs: +(sum / (w * h)).toFixed(2),
    pctHot: +(100 * hot / (w * h)).toFixed(2) };
  if (opt("--blend")) fs.writeFileSync(opt("--blend"),
    encodePNG(w, h, blend));
  if (opt("--diff")) fs.writeFileSync(opt("--diff"),
    encodePNG(w, h, diff));
  notes.push("pixel diff vs local reference (reference not " +
    "committed): meanAbs " + pixelDiff.meanAbs + ", " +
    pixelDiff.pctHot + "% pixels >24 delta");
}

// ---- report -------------------------------------------------------
const summary = { anchors: anchorReport, states: states.length,
  textBoxes, worstSqueeze, worstSoftkey, thinStrokes,
  squeezeFloor: SQUEEZE_FLOOR, pixelDiff, notes, failures };
if (JSON_OUT) console.log(JSON.stringify(summary, null, 1));
else {
  console.log("Perspective+ geometry audit (Phase C)");
  for (const a of anchorReport)
    console.log(`  ${a.ok ? "ok " : "BAD"} ${a.id}` +
      `${a.u ? " [U]" : ""} delta ${a.maxDelta.toFixed(3)}` +
      `/${a.tol} — ${a.cite}`);
  console.log(`  states ${states.length}, text boxes ${textBoxes}, ` +
    `worst squeeze ${worstSqueeze.fit.toFixed(3)} ` +
    `("${worstSqueeze.s}" ${worstSqueeze.label}, floor ` +
    `${SQUEEZE_FLOOR})`);
  console.log(`  worst softkey "${worstSoftkey.s}" ` +
    `${worstSoftkey.w.toFixed(0)}/${PERSP.guest.softPitch.toFixed(1)}` +
    ` guest px; thin axis strokes snapped: ${thinStrokes}`);
  for (const n of notes) console.log("  note: " + n);
  for (const f of failures) console.log("  FAIL: " + f);
  console.log(failures.length ? `FAIL (${failures.length})`
                              : "ALL PASS (perspective geometry)");
}
process.exit(failures.length ? 1 : 0);
