// Perspective+ asserts: oracle-capture fidelity (Dec 22, 2026) + guards.
// Rows/EIS verbatim from capture; SR22 uncaptured placeholder.
import fs from "fs"; import vm from "vm";
const A = (c, m) => { if (!c) throw new Error("ASSERT " + m); console.log("ok -", m); };
const js = fs.readFileSync(new URL("../app/perspective.js", import.meta.url), "utf8");
// Slice 26: load shared legacy data modules ahead of perspective.js,
// exactly as build-perspective inlines them (data-faa legacy tail
// stripped; charts plate images omitted in harness for speed).
const readApp = f => fs.readFileSync(new URL("../app/" + f, import.meta.url), "utf8");
let faaJs = readApp("data-faa.js");
faaJs = faaJs.slice(0, faaJs.indexOf("// Replace synthetic DB"));
let chartJs = readApp("charts-data.js");
chartJs = chartJs.slice(0, chartJs.indexOf("const CHART_IMGS"));
const ctx = { console }; vm.createContext(ctx);
vm.runInContext([faaJs, readApp("data-map.js"), readApp("data-obstacles.js"), readApp("wx.js"),
  chartJs, readApp("font-perspective.js"), js].join(String.fromCharCode(10)), ctx);
const P = ctx.__PERSP, { PERSP, S } = P;
A(Number.isFinite(S.magvar), "wx shim exposes S.magvar (legWind not NaN)");
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
// Phase A public glyph atlas: both families cover ASCII + symbols,
// ink present for letters/digits (no squeezed system-font path).
for (const fam of ["cond", "reg"]) {
  const g = P.PERSP_FONT[fam];
  A(Object.keys(g).length >= 110 && g["A"][0] > 0 && g["0"][0] > 0 &&
    g["°"][0] > 0 && g[" "][0] === 0,
    "public glyph atlas " + fam + " coverage");
}
A(js.includes("perspPublicText(c, s, x, y, color, align, unit, condensed,"),
  "gtxt routes public text through glyph atlas");
A(eq(PERSP.pfdRows.top, ["","Map/HSI","TFC Map","PFD Opt","OBS","CDI","DME","XPDR","Ident","TMR/REF","Nearest","Alerts"]),
  "PFD top row verbatim (slot1 blank proven, DME not ADF/DME)");
A(eq(PERSP.pfdRows.mapHsi.slice(0,3), ["Layout","Detail","All"]) &&
  PERSP.pfdRows.mapHsi[10] === "Back" && PERSP.pfdRows.mapHsi[11] === "Message", "Map/HSI sublevel verbatim");
A(PERSP.pfdRows.pfdOpt[5] === "Bearing1" && PERSP.pfdRows.pfdOpt[7] === "Bearing2", "PFD Opt bearings pos6/8");
A(eq(PERSP.pfdRows.xpdrCode, ["0","1","2","3","4","5","6","7","Ident","BKSP","Back","Message"]), "XPDR Code row verbatim");
A(eq(PERSP.mfdGroups, ["Map","WPT","Aux","FPL","CHKLST","NRST","EIS"]), "MFD groups incl CHKLST");
A(eq(PERSP.mfdRows["Navigation Map"], ["Engine","","Map Opt","","","","","","Detail","All","Charts","Checklist"]),
  "MFD Nav Map row verbatim");
A(PERSP.mfdRows["Engine"][1] === "Anti-Ice" && PERSP.mfdRows["Engine"][5] === "Assist" &&
  !JSON.stringify(PERSP.mfdRows).includes("Lean"), "EIS Engine row, no Lean/System invented");
A(PERSP.airframes.SR20.eis.pwr === 67 && PERSP.airframes.SR20.fuelGal === 56 &&
  PERSP.airframes.SR22T.fuelGal === 92 && PERSP.airframes.SR22T.eis.egt === 1550, "EIS captured values");
A(PERSP.airframes.SR22.captured === false && PERSP.airframes.SR22.cyl === 6 &&
  PERSP.airframes.SR22.tit === false && PERSP.airframes.SR22.fuelScaleMax === 40 &&
  PERSP.airframes.SR22.ffBand === "black-rop-lop" && PERSP.airframes.SR22.v === null &&
  PERSP.airframes.SR22.eis.pwr === null && PERSP.airframes.SR22.eis.egt === null,
  "SR22 manual config 6bar/noTIT/F40/black band, V+demo unknown");
A(PERSP.airframes.SR22T.tit === true && PERSP.airframes.SR22T.fuelScaleMax === 40 &&
  PERSP.airframes.SR22T.ffBand === "cyan-lop" && PERSP.airframes.SR22T.eis.ess === 27.0 &&
  PERSP.airframes.SR22T.eis.m1 === 32.0 && PERSP.airframes.SR22T.eis.tks === 2.6 &&
  PERSP.airframes.SR22T.eis.o2 === 1750 && PERSP.airframes.SR20.fuelScaleMax === 25,
  "SR22T complete (TIT/F40/cyan/Ess27/M32/TKS2.6/O2 1750), SR20 F/25");
A(PERSP.gmcKeys.includes("LVL") && PERSP.gmcKeys.includes("VNV") && !PERSP.gmcKeys.includes("VNAV"), "GMC LVL+VNV");
A(PERSP.gcuAlpha.includes("Q") && PERSP.gcuAlpha.includes("BKSP") && PERSP.gcuKeys.includes("EMERG"), "GCU QWERTY+EMERG");
// State machine
P.perspPressPFD(1); A(S.pfdRow === "mapHsi", "Map/HSI opens sublevel");
P.perspPressPFD(0); A(S.pfdRow === "layout", "Layout sub-sublevel");
P.perspPressPFD(1); A(S.layout === "Inset Map", "Layout select");
P.perspPressPFD(10); P.perspPressPFD(10); A(S.pfdRow === "top", "Back x2 to top");
P.perspPressPFD(4); A(S.pfdRow === "top", "OBS greyed no-op");
P.perspPressPFD(5); A(S.cdi === "VOR1", "CDI GPS->VOR1");
P.perspOpenEngine(); A(S.engineWindow === true && S.pfdRow === "top", "SR20 Engine toggle, no sublevel (access capture-only)");
P.perspPressPFD(7); P.perspPressPFD(7); A(S.pfdRow === "xpdrCode", "XPDR Code entry");
[1,2,3,4].forEach(d => P.perspPressPFD(d));
A(S.xpdrCode === "1234" && S.pfdRow === "xpdr", "code entry 1234 returns to XPDR row");
P.perspBezelKey("PFD MENU"); A(S.popup === "setup", "MENU PFD Setup");
P.perspBezelKey("PFD MENU"); A(S.popup === "demo", "MENU again Demo POS/VEL");
P.perspSetAirframe("SR22T"); P.perspOpenEngine();
A(S.pfdRow === "engineT" && P.pfdRowLabels()[1] === "System", "SR22T Engine/System sublevel");
P.perspSetAirframe("SR22"); P.perspOpenEngine();
A(S.pfdRow === "engineT" && /inferred candidate/.test(S.status), "SR22 Engine row inferred candidate, labelled");
P.perspSetAirframe("SR20");
P.perspPressMFD(0); A(S.mfdGroup === "EIS" && S.mfdPage === "Engine", "MFD Engine softkey -> EIS page");
P.perspPressMFD(1); A(S.mfdRow === "Anti-Ice", "Anti-Ice sublevel");
P.perspPressMFD(11); A(S.mfdRow === null, "Anti-Ice Back");
P.perspPressMFD(10); A(S.mfdRow === "Initial Usable Fuel", "Fuel-W&B -> Initial Usable Fuel");
P.perspPressMFD(11); A(S.mfdGroup === "Aux", "W&B key -> Aux W&B");
A(P.perspSetMFD("FPL") && P.mfdRowLabels()[5] === "VNV Prof", "FPL page row");
A(!P.perspSetMFD("BOGUS") && !P.perspSetAirframe("C172"), "rejects non-Cirrus");
const html = fs.readFileSync(new URL("../app/perspective.html", import.meta.url), "utf8");
A(html.includes("Not affiliated with or endorsed by Garmin"), "disclaimer present");
A(!html.includes("perspective/full"), "no private gated path literal");
A(html.includes('id="persp-start"') && html.includes('id="persp-groups"'), "click-to-start + page tabs");
A(html.includes("MFD right bezel blank"), "MFD right bezel blank per capture");
// Slice 3 measured geometry (Dec 22, 2026 capture; aspect 1.402)
const g = PERSP.geom;
A(PERSP.raster.w === 1280 && PERSP.raster.h === 902 &&
  Math.abs(PERSP.raster.w / PERSP.raster.h - g.aspect) < 0.003, "raster 1280x902, native PNG aspect 1.419");
A(g.topBarH === 0.0726 && g.horizonY === 285 / 768 && g.softY === 0.961 && g.infoY === 0.887,
  "top bar/horizon(guest285)/info/softkey y slice10");
A(JSON.stringify(g.asiX) === JSON.stringify([154 / 1024, 241 / 1024]) &&
  JSON.stringify(g.altX) === JSON.stringify([703 / 1024, 809 / 1024]) &&
  JSON.stringify(g.vsiX) === JSON.stringify([808 / 1024, 863 / 1024]),
  "ASI/ALT/VSI x spans from guest field rects slice10");
A(g.hsi.x === 460 / 1024 && g.hsi.y === 582 / 768 && g.hsi.rW === 160.3 / 1024,
  "HSI centre guest(460,582) tick-outer 160.3 slice10");
A(g.eisW === 0.146 && g.inset.y[0] === 0.657 && g.inset.y[1] === 0.926, "EIS strip + inset native PNG");
A(g.sky[0] === "#191166" && g.ground[0] === "#a93a0e" && g.land === "#6b8021" && g.hsiDisc === "#1c1314" && g.font.xScale === 0.84 && g.softBg === "#191919",
  "SVT-off measured colours sky/ground/land/softkey");
A(g.svtLocked === false && S.svtLocked === false && S.svt.terrain === true, "SVT-lite unlocked, terrain default on");
P.perspPressPFD(3); P.perspPressPFD(0); A(S.pfdRow === "svt", "PFD Opt > SVT sublevel");
P.perspPressPFD(1); A(S.pfdRow === "svt" && S.svt.terrain === false && !P.perspSvtOn(), "Terrain toggles SVT off");
P.perspPressPFD(1); A(S.svt.terrain === true && P.perspSvtOn(), "Terrain toggles SVT on");
P.perspPressPFD(2); A(S.svt.hdgLbl === false, "HDG LBL toggles"); P.perspPressPFD(2);
P.perspPressPFD(3); A(S.svt.aptSign === false, "APT Sign toggles"); P.perspPressPFD(3);
P.perspPressPFD(6); A(S.svt.wire === false, "Wire grid toggles"); P.perspPressPFD(6);
P.perspPressPFD(0); A(S.svt.pathways === false, "Pathways not built, dimmed no-op");
{ const B = P.perspSvtBasis();
  const ahead = P.perspSvtProject([0, 5, -0.5], 460, 285, B);
  A(!ahead || Array.isArray(ahead), "SVT projection returns point/null");
  A(P.perspSvtProject([0, -5, 0], 460, 285, B) === null || S.sim.hdg > 90,
    "SVT projection behind-camera guard"); }
P.perspPressPFD(10); P.perspPressPFD(10); A(S.pfdRow === "top", "SVT Back x2 to top");
A((html.match(/width="1280" height="902"/g) || []).length === 2, "both canvases 1280x902");
A(html.includes("#343434"), "bezel colour in HTML");
A(g.land === "#6b8021", "land colour geom (slice7)");
const js8 = fs.readFileSync(new URL("../app/perspective.js", import.meta.url), "utf8");
A(js8.includes("Slice 8: MFD native-PNG rebuild (840x592"), "slice8 native MFD");
A(js8.includes("nPanel(c, 613, 62, 833, 243") && js8.includes("nPanel(c, 142, 62, 542, 292") &&
  js8.includes("S.fplView === \"Narrow\" ? 360 : 482") && js8.includes("nPanel(c, fpx, 52, 833, 372") && js8.includes("nPanel(c, 130, 140, 832, 563"),
  "MFD panel rects native PNG");
A(js8.includes('"141.8IN"') && js8.includes('"18.3%"') && PERSP.airframes.SR20.eis.used === 7.6,
  "W&B/GAL Used capture values");

// Slice 10 anisotropic full-frame transform (reverts slice 9 crop)
const gst = PERSP.guest;
A(gst.w === 1024 && gst.h === 768 && gst.sx === 0.8203125 &&
  Math.abs(gst.sy - 592 / 768) < 1e-12 && gst.y0 === 0 &&
  gst.display.w === 840 && gst.display.h === 592,
  "guest 1024x768 -> display 840x592 sx0.8203125 sy0.7708333 y0=0");
A(Math.abs(gst.sy / gst.sx - 0.9396) < 0.0001, "guest circles ellipse ry/rx 0.9396");
A(JSON.stringify(gst.fields.asi) === "[154,115,87,340]" &&
  JSON.stringify(gst.fields.alt) === "[703,114,106,342]" &&
  JSON.stringify(gst.fields.vsi) === "[808,131,55,307]",
  "PFD field rects ASI/ALT/VSI guest");
A(gst.horizon.cx === 460 && gst.horizon.cy === 285 &&
  gst.hsi.cx === 460 && gst.hsi.cy === 582 && gst.hsi.r === 146 &&
  gst.hsi.tickOuter === 160.3, "horizon (460,285), HSI (460,582) r146 tickOuter 160.3");
A(gst.tick.alt100 === 57.0 && gst.tick.asi10 === 56.4 &&
  gst.tick.vsi1000 === 67.6 && gst.tick.pitchDeg === 6.92,
  "tick/pitch guest scales ALT57 ASI56.4 VSI67.6 pitch6.92");
A(Math.abs(gst.softPitch - 85.333) < 0.001 &&
  P.advWidth("TMR/REF", 15, false) === 65 &&
  P.advWidth("TMR/REF", 15, false) < gst.softPitch,
  "TMR/REF advance 65 guest px fits 85.33 softkey pitch");
A(P.advWidth("0123456789", 15, false) === 110 &&
  P.advWidth("111", 17, true) === P.advWidth("888", 17, true),
  "tabular digit advances (regular + condensed)");
A(P.advWidth("Checklist", 15, false) === 65, "Checklist cap-15 advance 65");
A(JSON.stringify(gst.gauge.sweep) === "[150,375]" &&
  JSON.stringify(gst.gauge.needle) === "[0.4778,0.1194]" &&
  gst.gauge.arcSeg === 49 && gst.gauge.tickLenFrac === -0.2,
  "gauge arc model sweep/needle/49-seg/tick frac");
A(JSON.stringify(gst.hsiR) === "[1,0.8,0.44,0.25,0.055]" &&
  gst.hsiTickRatio === 0.57, "HSI radii fractions + tick ratio");
A(gst.tape.colCx === 34 && JSON.stringify(gst.tape.w) === "[71,70]" &&
  JSON.stringify(gst.tape.altRanges) === "[200,400,600,800,1000,1100]" &&
  gst.tape.altFieldH === 342 && Math.abs(gst.tape.altFieldH / gst.tape.altRange * 100 - 57) < 1e-9,
  "tape column/width + ALT range table, fieldH342/600=57px per100ft");
const js9 = fs.readFileSync(new URL("../app/perspective.js", import.meta.url), "utf8");
A(js9.includes("c.setTransform(1.25 * kx, 0, 0, (902 / 768) * ky, 0, 0)") &&
  !js9.includes("cropH") && !js9.includes("y0: 23.16"),
  "anisotropic guest transform, slice9 crop reverted");
A(js9.includes("function nGauge") && js9.includes("G.labelR[0] * rg + G.labelR[1]"),
  "gauge label radius 0.8r-10 guest");
A(!/garmin.*(font|texture|asset)|atlas_|\.rgba/.test(js9),
  "no proprietary asset/private references in perspective.js");
// Slice 12 popups/state/AFCS/bezel geometry
A(JSON.stringify(PERSP.bezel.display) === "[164,76,1024,768]" &&
  PERSP.bezel.w === 1352 && PERSP.bezel.h === 976 &&
  PERSP.bezel.softkeyY === 898 &&
  PERSP.bezel.softkeyX0 === 164 + 1024 / 24 &&
  PERSP.gmc.native[0] === 800 &&
  PERSP.gcu.native[0] === 748 && PERSP.gcu.wheels.length === 4,
  "bezel/GMC/GCU geometry constants (slice23 softkeyX0 display-derived, y898)");
A(JSON.stringify(PERSP.popupRect) === "[716,491,302,220]" &&
  PERSP.popupRectCandidate === true && PERSP.afcsCandidate === true,
  "popup/AFCS candidate-labelled");
P.perspSetAirframe("SR20");
A(P.pfdRowLabels()[11] === "Message", "slot12 Message unacknowledged");
P.perspPressPFD(11); A(S.popup === "alerts", "Alerts popup opens");
P.perspPressPFD(11); A(S.alertsAck === true && P.pfdRowLabels()[11] === "Alerts",
  "ack -> Alerts label");
P.perspPressPFD(9); A(S.popup === "tmr", "TMR/REF popup");
P.perspPressPFD(9); A(S.popup === null, "TMR/REF toggles off");
P.perspPressPFD(6); A(S.popup === "dme", "DME tuning popup");
P.perspPressPFD(6);
P.perspPressPFD(10); A(S.popup === "nearest", "Nearest popup");
P.perspPressPFD(10);
P.perspPressPFD(3); P.perspPressPFD(2);
A(S.aoa === "Auto" && P.pfdRowLabels()[2] === "Auto", "AOA value cycle Off->Auto");
P.perspPressPFD(4); A(S.dmeInfo === false, "PFD Opt DME info toggle off");
P.perspPressPFD(4); A(S.dmeInfo === true, "DME info toggle on");
P.perspPressPFD(9); A(S.baro === "29.92IN", "STD Baro");
P.perspPressPFD(8); P.perspPressPFD(7);
A(S.altUnits === "IN", "ALT Units select IN");
P.perspPressPFD(10); P.perspPressPFD(10);
P.perspPressPFD(1); P.perspPressPFD(1);
A(S.detail === "3" && P.pfdRowLabels()[2] === "3", "Detail cycle All->3");
P.perspPressPFD(3); A(S.toggles.Traffic === true, "Map overlay toggle");
P.perspPressPFD(10);
P.perspPressPFD(7); P.perspPressPFD(6);
A(S.xpdrCode === "1200" && /candidate value/.test(S.status),
  "slice28 VFR code 1200 candidate-labelled");
P.perspPressPFD(7); A(S.popup === "xpdr" && S.pfdRow === "xpdrCode", "XPDR code popup");
P.perspPressPFD(10); A(S.popup === null, "Back closes XPDR popup");
P.perspPressPFD(10);
S.lastPressMs = 1000;
A(P.perspExpireSublevel(1000 + 46000) === false, "top level no expiry");
P.perspPressPFD(1); S.lastPressMs = 1000;
A(P.perspExpireSublevel(1000 + 46000) === true && S.pfdRow === "top", "45s sublevel revert");
P.perspPressGMC("AP"); P.perspPressGMC("HDG"); P.perspPressGMC("ALT");
A(S.afcs.ap && S.afcs.lat === "HDG" && S.afcs.vert === "ALT", "AFCS AP/HDG/ALT state");
P.perspPressGMC("LVL");
A(S.afcs.lat === "LVL" && S.afcs.vert === "LVL", "LVL both axes");
P.perspPressGCU("HOME"); A(S.mfdPage === "Navigation Map", "GCU HOME");
const html12 = fs.readFileSync(new URL("../app/perspective.html", import.meta.url), "utf8");
A(html12.includes('id="persp-gmc-panel"') && html12.includes('id="persp-gcu-panel"') &&
  html12.includes("1352/976") && html12.includes("MFD right bezel blank"),
  "bezel/GMC/GCU panels in HTML");
// Slice 13 declutter + geometry/interaction/mobile
S.detail = "All"; A(P.detailDensity() === 1, "Detail All density 1");
S.detail = "1"; A(P.detailDensity() === 0.25, "Detail 1 density 0.25");
S.detail = "All";
P.perspSetMFD("Map", "Navigation Map"); P.perspPressMFD(8);
A(S.detail === "3" && P.mfdRowLabels()[9] === "3", "MFD Detail cycle + value cell");
S.detail = "All";
A(Math.abs(164 / 1352 - 0.1213) < 0.001 && Math.abs(1024 / 1352 - 0.7574) < 0.001 &&
  Math.abs(768 / 976 - 0.7869) < 0.001, "bezel display rect percentages");
const html13 = fs.readFileSync(new URL("../app/perspective.html", import.meta.url), "utf8");
A(html13.includes('name="viewport"') && html13.includes("@media (max-width:600px)") &&
  html13.includes("flex:1 1 340px") && html13.includes("aspect-ratio:1352/976") &&
  html13.includes("left:12.130178%") && html13.includes("width:75.739645%"),
  "mobile viewport + responsive bezel geometry (slice23 6dp canvas %)");
A(html13.includes('id="persp-start"'), "click-to-start retained (mobile)");

// Slice 14 private/full seam: markers, placeholder, synthetic fixture
const html14 = fs.readFileSync(new URL("../app/perspective.html", import.meta.url), "utf8");
A(html14.includes("<!--@persp-overlay-->") && html14.includes("__VARIANT__") &&
  html14.includes("<!--@full-only-->") && html14.includes("<!--@public-only-->"),
  "variant markers + overlay placeholder in HTML");
A(!js9.includes("std_hsi_") && !js9.includes("font-persp-full") &&
  !js9.includes("textures-persp"), "no private stems in perspective.js");
A(P.PERSP_ASSETS === null && P.drawPart({}, "hsiTicks", 0, 0, 10, 10) === false,
  "absent assets: drawPart no-op fallback");
// Synthetic data-only fixture atlas/part (generated in-test, no assets)
const fixture = {
  font: { pages: ["data:,fixture"], families: { cond: { 15: { cap: 15,
    baseline: 15, glyphs: { 65: [0, 0, 0, 10, 15, 12, 0],
                            66: [0, 10, 0, 9, 15, 9, 0] } } },
    reg: { 15: { cap: 15, baseline: 15, glyphs: { 65: [0, 0, 0, 10, 15, 14, 0] } } } } },
  parts: { hsiTicks: { src: "data:,part", w: 8, h: 16, anchor: [4, 16],
                       tintable: true } } };
const ctx2 = { console, Image: class { constructor() {
    this.complete = true; this.naturalWidth = 64; this.naturalHeight = 64; } },
  document: { addEventListener() {}, createElement: () => ({ width: 0, height: 0,
    getContext: () => ({ drawImage() {}, fillRect() {} }) }) },
  __PERSP_ASSETS__: fixture };
vm.createContext(ctx2); vm.runInContext(js, ctx2);
const P2 = ctx2.__PERSP;
A(P2.PERSP_ASSETS === fixture && P2.perspFontRow(true, 14).cap === 15,
  "fixture assets visible, nearest cap row");
const calls = [];
const stub = { save() {}, restore() {}, translate() {}, rotate() {},
  scale() {}, fillText(t) { calls.push(["fillText", t]); },
  drawImage(...a) { calls.push(["drawImage", a.length]); },
  measureText: () => ({ width: 10 }) };
A(P2.drawPart(stub, "hsiTicks", 100, 100, 28, 14) === true &&
  calls.some(c => c[0] === "drawImage"), "drawPart draws fixture part");
calls.length = 0;
// capGuest = fontPx*0.66/1.25 = 15 -> fontPx = 15*1.25/0.66
const wAB = P2.gtxt(stub, "AB", 0, 0, 15 * 1.25 / 0.66, "#fff",
                    "left", 1.25, true, "Arial", 700, 15);
A(wAB === P.advWidth("AB", 15, true) * 1.25 &&
  calls.filter(c => c[0] === "drawImage").length === 2 &&
  !calls.some(c => c[0] === "fillText"),
  "atlas text: 2 glyph blits, advance-sum width unchanged");
calls.length = 0;
P2.gtxt(stub, "A◆", 0, 0, 15 * 1.25 / 0.66, "#fff", "left", 1.25,
        true, "Arial", 700, 15);
A(calls.some(c => c[0] === "fillText") && ctx2.__PERSP_FALLBACKS__ === 1,
  "missing glyph per-glyph fallback counted");
// Slice 16: inset/info draw order, EIS gauge inverse-map, strip anchors
A(js8.indexOf("Bottom info strip background first") <
  js8.indexOf("Inset map + GS/TAS") &&
  js8.indexOf('ptxt(c, "TA OFF SCALE", ix + 79') > js8.indexOf("Inset map + GS/TAS"),
  "info background before inset (TA/UNRES not overpainted)");
A(js8.includes("const cy = 128, r = 62;") &&
  js8.includes("diameter 151 guest px"),
  "EIS gauge cy128 r62 inverse-mapped (guest d151, not 188)");
A(js8.includes('row("GAL Used"') && js8.includes(", 284, 19)") &&
  js8.includes('oilBar("Oil °F", e.oilF, 0.55, 308)'),
  "EIS strip anchors GAL Used284 OilF308 native");
A(html.includes("flex:1 1 340px") && !html.includes("97vw"),
  "mobile unit width no horizontal overflow");
// Slice 17 bezel/keyboard fidelity: exact panel rects + seam
A(PERSP.bezel.softkeyPitch === 1024 / 12 &&
  Math.abs(PERSP.bezel.softkeyX0 + 11 * PERSP.bezel.softkeyPitch -
           (164 + 23 * 1024 / 24)) < 1e-9 &&
  JSON.stringify(PERSP.bezel.softkeyRect) === "[54,29]" &&
  PERSP.bezel.pfdKnobs[3][1] === 1276 && PERSP.bezel.mfdKnobs[1][1] === 76 &&
  PERSP.bezel.screws.length === 6 && PERSP.bezel.garmin[0] === 676,
  "bezel softkey row/knob columns/screws/GARMIN header");
A(JSON.stringify(PERSP.bezel.pfdKeys.map(k => k[0])) ===
    JSON.stringify(["D\u2192","MENU","FPL","PROC","CLR","ENT"]) &&
  JSON.stringify(PERSP.bezel.pfdKeys[1][2]) === "[1284,663,1328,697]",
  "PFD bezel key grid exact rects");
A(PERSP.gmc.keys.length === 10 &&
  JSON.stringify(PERSP.gmc.keys.find(k => k[0] === "LVL")[1]) === "[371,83,434,129]" &&
  JSON.stringify(PERSP.gmc.keys.find(k => k[0] === "ALT")[1]) === "[662,199,725,245]" &&
  JSON.stringify(PERSP.gmc.pitchWheel) === "[478,62,546,208]" &&
  PERSP.gmc.hdgKnob[0] === 106 && PERSP.gmc.altKnob[0] === 693,
  "GMC exact key rects/knobs/pitch wheel");
A(PERSP.gcu.keys.length === 55 &&
  JSON.stringify(PERSP.gcu.keys.find(k => k[0] === "Q")[2]) === "[32,412,79,459]" &&
  JSON.stringify(PERSP.gcu.keys.find(k => k[0] === "BKSP")[2]) === "[642,412,706,459]" &&
  JSON.stringify(PERSP.gcu.keys.find(k => k[0] === "+/-")[2]) === "[651,334,696,379]" &&
  PERSP.gcu.keys.filter(k => k[3] === "num").length === 10 &&
  PERSP.gcu.keys.filter(k => k[3] === "alpha").length === 28,
  "GCU exact key rects (55 visual keys, numeric+QWERTY grids)");
const html17 = fs.readFileSync(new URL("../app/perspective.html", import.meta.url), "utf8");
const js17 = fs.readFileSync(new URL("../app/perspective.js", import.meta.url), "utf8");
A(html17.includes("container-type:inline-size") && html17.includes(".ghost button") &&
  js17.includes("bezelSVG") && js17.includes("panelImg") &&
  js17.includes('"GARMIN"') && !js17.includes("softkeyX0: 230"),
  "vector bezel/panel art + generic panel-image seam, slice17 softkey x230 gone (slice23)");
// Slice 18 motion/sim + control coupling
S.afcs = { ap: false, fd: false, lat: null, vert: null, armed: null };
P.perspSimStart(); S.sim.altSel = 4500; S.sim.hdgBug = 355;
A(S.sim.running && S.sim.ias > 100 && S.sim.alt === 4500, "demo flight airborne start");
const h0 = S.sim.hdg;
P.perspKnob("HDG", 30); A(S.sim.hdgBug === 25, "HDG knob bug 355+30=025");
P.perspPressGMC("AP"); P.perspPressGMC("HDG"); P.perspPressGMC("ALT");
for (let i = 0; i < 240; i++) P.perspSimStep(0.25);
A(Math.abs(((S.sim.hdg - 25 + 540) % 360) - 180) < 12,
  "AP HDG mode turns toward bug (hdg " + S.sim.hdg.toFixed(0) + ")");
A(Math.abs(S.sim.alt - S.sim.altSel) < 350, "AP ALT holds sel (alt " + Math.round(S.sim.alt) + ")");
P.perspKnob("ALT SEL", 5); A(S.sim.altSel === 5000, "ALT SEL knob +500");
P.perspKnob("BARO", -3); A(Math.abs(S.sim.baroIn - 29.89) < 0.001, "BARO knob");
P.perspKnobPush("BARO"); A(S.sim.baroIn === 29.92, "BARO push STD");
P.perspKnob("COM", 4); A(Math.abs(S.sim.com1Stby - 118.275) < 0.001, "COM tune standby");
P.perspFlipFlop("COM"); A(Math.abs(S.sim.com1 - 118.275) < 0.001,
  "COM flip-flop (bezel flip key; knob push is PUSH 1-2)");
P.perspPressGCU("NAV"); P.perspKnob("MULTI", -4);
A(Math.abs(S.sim.nav1Stby - 108.0) < 0.001, "GCU NAV + MULTI tune (clamped band)");
P.perspPressGCU("Direct-to");
"K81".split("").forEach(k => P.perspPressGCU(k));
A(S.sim.entry === "K81" && S.popup === "dto", "GCU QWERTY DTO entry");
P.perspPressGCU("ENT"); A(S.sim.dto === "K81" && S.popup === null, "DTO ENT accepts");
P.perspKnob("RANGE", 1); A(S.sim.rangeNm === 10, "RANGE knob 7.5->10NM");
const g0 = S.mfdGroup; P.perspKnob("FMS", 1, { coarse: true });
A(S.mfdGroup !== g0, "FMS outer knob page group");
P.perspPressGMC("LVL");
for (let i = 0; i < 120; i++) P.perspSimStep(0.25);
A(Math.abs(S.sim.roll) < 3, "LVL wings level (roll " + S.sim.roll.toFixed(1) + ")");
const eng = P.simEngine();
A(eng.pwr >= 55 && eng.pwr <= 60 && eng.rpm > 2000 && eng.ff > 8, "live engine values: lever 67% at 4500 ft lapses to ~57% power pwr="+eng.pwr+" rpm="+eng.rpm+" ff="+eng.ff);
A(html17.includes('id="persp-sim-controls"'), "sim controls in HTML");
A(html17.includes('id="persp-instr"')&&html17.includes('id="persp-btn-instr"'), "instructor panel + toggle in HTML");
P.perspSimStop();
// Slice 19 Aux candidate pages
for (const pg of ["XM Radio","System Status","System Setup","GPS Status",
                  "Utility","Trip Planning","Video","ADS-B Status",
                  "Connext Setup","Databases"]) {
  A(!!P.PAGE_DEFS[pg] && P.PAGE_DEFS[pg].row.length === 12 &&
    /manual/.test(P.PAGE_DEFS[pg].src), "Aux candidate page " + pg);
  A(P.perspSetMFD("Aux", pg) && P.mfdRowLabels().length === 12,
    "Aux page reachable " + pg);
}
P.perspSetMFD("Aux", "XM Radio"); P.perspPressMFD(4);
A(S.pageSub["XM Radio"] === "Channel" && /candidate/.test(S.status),
  "XM Channel candidate sublevel, labelled (slice25)");
P.perspSetMFD("Map", "Navigation Map");
// Slice 20 Map/WPT/NRST/FPL candidate pages
for (const [grp, pg] of [["Map","Traffic Map"],["Map","Stormscope"],
    ["Map","Weather Data Link"],["Map","TAWS-B"],["Map","IFR/VFR Charts"],
    ["WPT","VOR Info"],["WPT","User Waypoint"],["NRST","Nearest VOR"],
    ["NRST","Nearest Frequencies"],["FPL","Standby Flight Plan"],
    ["FPL","Flight Plan Catalog"]]) {
  A(PERSP.mfdPages[grp].includes(pg) && !!P.PAGE_DEFS[pg] &&
    P.perspSetMFD(grp, pg) && P.mfdRowLabels().length === 12,
    "candidate page " + grp + "/" + pg);
}
P.perspSetMFD("WPT", "Airport Info"); P.perspPressMFD(6);
A(/candidate/.test(S.status), "Airport DP subpage candidate-labelled");
P.perspSetMFD("Map", "Navigation Map");
// Slice 21 EIS subpages + PFD popups
P.perspSetMFD("EIS", "Engine"); P.perspPressMFD(10);
A(S.mfdRow === "Initial Usable Fuel", "Fuel-W&B subpage");
P.perspPressMFD(1); A(S.fuelInit === 56, "Full fuel SR20 56 GAL");
P.perspPressMFD(2); A(S.fuelInit === null && /unknown/.test(S.status), "Tabs value unknown ? (slice25, was invented 40)");
P.perspPressMFD(10); A(S.fuelInit === null, "Undo clears initial fuel");
P.perspPressMFD(11); A(S.mfdGroup === "Aux", "W&B key to Aux");
P.perspSetMFD("EIS", "Engine"); P.perspPressMFD(1);
A(S.mfdRow === "Anti-Ice", "Anti-Ice subpage");
P.perspPressMFD(0); A(S.antiIce === "Left", "Anti-Ice Left");
P.perspPressMFD(5); A(S.assist === false || S.mfdRow === "Anti-Ice", "Anti-Ice row stable");

// Slice 22 bezel label metrics + scalable layout
A(js9.includes('"VOL PUSH", 10') && js9.includes('top, 17, "lab strong"') &&
  js9.includes('"EMERG", 9') && js9.includes('"DEFAULT", 9') &&
  !js9.includes('top, 27') && !js9.includes('words[0], 18'),
  "slice22 bezel labels native-measured sizes, no collisions");
A(js9.includes("function perspFitCanvas") && js9.includes("devicePixelRatio"),
  "slice22 canvas backing follows display x DPR");
const html22 = fs.readFileSync(new URL("../app/perspective.html", import.meta.url), "utf8");
A(html22.includes("max-width:2400px") && html22.includes("flex:1 1 340px") &&
  html22.includes("max-width:1180px") && !html22.includes("min(680px"),
  "slice22 scalable stage/units to 2400px");
// Slice 23 softkey alignment: hardware button centre x == onscreen
// cell centre x for all 12 positions, both units (shared geometry).
// Cell centre artwork = display.x + (i+0.5)*display.w/12; button
// centre = softkeyX0 + i*softkeyPitch, %-positioned over the same
// unit box as the canvas, so equality here is equality at any scale.
{
  const Bz = PERSP.bezel;
  let maxOff = 0;
  for (let i = 0; i < 12; i++) {
    const cell = Bz.display[0] + (i + 0.5) * Bz.display[2] / 12;
    const btn = Bz.softkeyX0 + i * Bz.softkeyPitch;
    maxOff = Math.max(maxOff, Math.abs(btn - cell));
  }
  A(maxOff < 1e-9,
    "slice23 button centre == cell centre all 12 (max offset " +
    maxOff.toExponential(1) + " artwork px; was +23.33)");
  A(js9.includes("B.display[0] + (i + 0.5) * B.display[2] / 12"),
    "slice23 buildUnit derives button centre from display rect");
  const html23 = fs.readFileSync(
    new URL("../app/perspective.html", import.meta.url), "utf8");
  A(html23.includes("left:12.130178%") &&
    html23.includes("width:75.739645%") &&
    html23.includes("top:7.786885%") &&
    html23.includes("height:78.688525%"),
    "slice23 canvas display-rect % at 6dp (164/1352 etc.)");
}
// Slice 24 demo dynamics depth: invariants, not captured values.
// ESP/AOA/stall thresholds + annunciations are candidate-labelled.
{
  const step = sec => { for (let i = 0; i < sec * 4; i++) P.perspSimStep(0.25); };
  const near = (v, t, tol) => Math.abs(v - t) <= tol;
  P.perspSetAirframe("SR20");
  // Captured ground state untouched until the demo starts.
  S.sim = P.SIM0();
  S.afcs = { ap: false, fd: false, lat: null, vert: null, armed: null };
  A(!S.sim.running && S.sim.ias === 0 && S.sim.alt === 1100 &&
    S.sim.windKt === 0 && P.mapOffsetPx(20)[0] === 0 &&
    P.mapOffsetPx(20)[1] === 0, "slice24 ground capture state, map offset zero");
  A(Object.keys(P.SCENARIOS).join(",") ===
    "takeoff,cruise,approach,steep,stall" && !P.perspScenario("bogus"),
    "slice24 scenario presets takeoff/cruise/approach/steep/stall");
  // Engine spool lag + RPM/manifold/FF coupling.
  P.perspScenario("cruise"); P.perspSetThrottle(1);
  P.perspSimStep(0.25);
  A(S.sim.power > 0.67 && S.sim.power < 0.82,
    "slice24 spool lag: power chases lever (0.25s " +
    S.sim.power.toFixed(2) + ")");
  step(5);
  const engFull = P.simEngine();
  A(S.sim.power > 0.80 && S.sim.power < 0.88 && engFull.rpm > 2600 &&
    engFull.ff > 12 && engFull.man < 29.92,
    "slice24 full power at 4500 ft: RPM/manifold(capped at ambient)/FF, power lapsed to " +
    Math.round(S.sim.power * 100) + "%");
  // MP lapses with altitude/baro/temperature (ambient-capped).
  { const manAt = (alt, baroIn, oatC) => { Object.assign(S.sim, { alt, baroIn, oatC }); return P.simEngine().man; };
    const sl = manAt(0, 29.92, 15), hi = manAt(10000, 29.92, -5);
    A(sl > 28.5 && sl < 29.92 && hi > 19 && hi < 20.58,
      "MP lapse: WOT " + sl + " SL -> " + hi + " at 10000 ft");
    A(manAt(10000, 29.02, -5) < hi - 0.4 && manAt(10000, 29.92, -25) < hi &&
      manAt(10000, 29.92, 15) > hi, "MP follows baro/temperature at altitude"); }
  // Power/TAS/FF lapse with density (SR20 POH cruise table: 72%
  // at 8000 ft, 21.6 inHg, 2700 RPM, 152 KTAS, 11.9 GPH; TAS
  // stays up while power and FF fall). ISA day, full rich.
  { const flown = (alt, thr, baroIn = 29.92, oatC = null) => {
      P.perspScenario("cruise");
      Object.assign(S.sim, { alt, altSel: alt, baroIn,
        oatC: oatC ?? 15 - 1.9812 * alt / 1000, pitch: 0, roll: 0,
        vs: 0, ias: 130 });
      P.perspSetThrottle(thr); P.perspSetMixture(1);
      for (let i = 0; i < 240; i++) { P.perspSimStep(0.25);
        S.sim.alt = alt; S.sim.pitch = 0; S.sim.vs = 0; }
      const e = P.simEngine();
      return { p: S.sim.power, tas: S.sim.tas, ias: S.sim.ias,
        ff: S.sim.ff, man: e.man, rpm: e.rpm }; };
    const sl = flown(0, 1), hi8 = flown(8000, 1), hi10 = flown(10000, 1);
    A(sl.p > 0.97 && hi8.p > 0.68 && hi8.p < 0.76 && hi10.p < hi8.p - 0.03,
      "SR20 WOT power lapses SL/8000/10000 ft: " + [sl, hi8, hi10].map(r =>
        Math.round(r.p * 100) + "%").join("/"));
    A(hi8.ff < sl.ff - 3 && hi10.ff < hi8.ff &&
      Math.abs(hi8.ff - 11.9) < 1.2,
      "SR20 WOT FF lapses: " + [sl, hi8, hi10].map(r =>
        r.ff.toFixed(1)).join("/") + " GPH (POH 11.9 at 8000 ft)");
    A(hi8.tas > sl.tas * 0.85 && hi8.ias < hi8.tas - 15 && hi8.rpm > 2600, // demo drag is not POH-calibrated absolute [U]; TAS falls far less than power
      "SR20 WOT TAS holds up at 8000 ft: TAS " + Math.round(hi8.tas) +
      " IAS " + Math.round(hi8.ias) + " RPM " + hi8.rpm +
      " (POH 152 KTAS, 2700 RPM)");
    // Part-throttle compensation until the WOT cap.
    const part = flown(8000, 0.66), open = flown(8000, 0.90); // full rich at altitude is over-rich, so a touch more lever
    A(part.p < 0.58 && Math.abs(open.p - 0.66) < 0.04 && open.man > part.man,
      "SR20 at 8000 ft: lever 66% lapses to " + Math.round(part.p * 100) +
      "%, opening to 90% holds " + Math.round(open.p * 100) +
      "% and MP rises " + part.man + "->" + open.man);
    // Baro/temperature direction: thin air, less power.
    const low = flown(10000, 1, 29.02), warm = flown(10000, 1, 29.92, 15),
      cold = flown(10000, 1, 29.92, -25);
    A(low.p < hi10.p - 0.01 && warm.p < hi10.p - 0.01 && cold.p > hi10.p + 0.01,
      "SR20 10000 ft power follows density: low baro " +
      Math.round(low.p * 100) + "% warm " + Math.round(warm.p * 100) +
      "% ISA " + Math.round(hi10.p * 100) + "% cold " +
      Math.round(cold.p * 100) + "%");
    // SR22 numerics stay unknown; SR22T turbo holds power.
    P.perspSetAirframe("SR22"); P.perspScenario("cruise");
    Object.assign(S.sim, { alt: 10000, oatC: -4.8 });
    P.perspSetThrottle(1);
    for (let i = 0; i < 40; i++) P.perspSimStep(0.25);
    A(P.simEngine().pwr === null && S.sim.power < 0.75,
      "SR22 power lapses internally, display stays unknown");
    P.perspSetAirframe("SR22T"); P.perspScenario("cruise");
    Object.assign(S.sim, { alt: 10000, oatC: -4.8 });
    P.perspSetThrottle(1);
    for (let i = 0; i < 40; i++) P.perspSimStep(0.25);
    A(S.sim.power > 0.85, "SR22T turbo holds power (full rich, over-rich at altitude) at 10000 ft: " +
      Math.round(S.sim.power * 100) + "%");
    P.perspSetAirframe("SR20"); }
  P.perspScenario("cruise"); P.perspSetThrottle(1); step(5);
  P.perspSetThrottle(0.2); P.perspSimStep(0.25);
  A(S.sim.power > 0.65, "slice24 spool-down lag from lapsed full power");
  // Energy trade: pull = climb + decel, push = descend + accel.
  P.perspScenario("cruise"); P.perspPressGMC("AP");
  P.perspYokeInput({ pitch: 0.6, roll: 0 }); step(10);
  const pull = { ias: S.sim.ias, alt: S.sim.alt };
  P.perspScenario("cruise"); P.perspPressGMC("AP");
  P.perspYokeInput({ pitch: -0.6, roll: 0 }); step(10);
  A(pull.alt > 4600 && pull.ias < 112 && S.sim.alt < 4400 &&
    S.sim.ias > 124, "slice24 energy: pull climbs/decels, push descends/accels");
  // Trim flies the aircraft hands-off; yoke axes clamp.
  P.perspScenario("cruise"); P.perspPressGMC("AP");
  P.perspYokeInput({ pitch: 0, roll: 0 }); P.perspSetTrim(4); step(10);
  A(S.sim.pitch > 2, "slice24 nose-up trim raises pitch hands-off");
  P.perspSetTrim(-3); step(10);
  A(S.sim.pitch < -1, "slice24 nose-down trim lowers pitch");
  P.perspYokeInput({ roll: 5, pitch: -5, rudder: 5 });
  A(S.sim.yokeRoll === 1 && S.sim.yokePitch === -1 && S.sim.rudder === 1,
    "slice24 yoke/rudder axes clamp to +/-1");
  // FD alone displays, never flies; AP couples at standard rate.
  P.perspScenario("cruise"); P.perspPressGMC("AP");
  S.sim.hdgBug = 85; step(10);
  A(Math.abs(((S.sim.hdg - 355 + 540) % 360) - 180) < 2 &&
    S.sim.fdRoll > 10, "slice24 FD-only: chevron target, heading unchanged");
  P.perspScenario("cruise"); S.sim.hdgBug = 85;
  let maxRate = 0, maxBank = 0;
  for (let i = 0; i < 120; i++) { P.perspSimStep(0.25);
    maxRate = Math.max(maxRate, Math.abs(S.sim.turnRate));
    maxBank = Math.max(maxBank, Math.abs(S.sim.roll)); }
  A(maxRate <= 3.25 && maxBank <= P.stdBank(S.sim.tas) + 2.5 &&
    Math.abs(((S.sim.hdg - 85 + 540) % 360) - 180) < 25,
    "slice24 AP HDG standard-rate turn (max " + maxRate.toFixed(2) +
    "deg/s, bank " + maxBank.toFixed(1) + ")");
  // NAV cross-track capture + APR glidepath descent.
  P.perspScenario("cruise"); P.perspPressGMC("NAV");
  S.sim.navXtk = 1.2; const xtk0 = S.sim.navXtk; step(30);
  A(S.afcs.lat === "NAV" && S.sim.navXtk < xtk0 - 0.15,
    "slice24 AP NAV closes cross-track error");
  P.perspScenario("approach"); step(20);
  A(S.afcs.lat === "APR" && S.sim.vs < -250 && S.sim.alt < 2400,
    "slice24 APR lateral + glidepath descent");
  // VS -> ALT capture, FLC speed, VNV climb, LVL recovery.
  P.perspScenario("cruise"); P.perspPressGMC("VS");
  S.sim.vsSel = 600; S.sim.altSel = 5000;
  step(5);
  A(P.simAnnunciations().armed.includes("ALTS"),
    "slice24 ALTS armed (manual name, slice25) annunciation during VS climb");
  step(65);
  A(S.afcs.vert === "ALT" && Math.abs(S.sim.alt - 5000) < 160,
    "slice24 VS captures ALT at selected altitude");
  P.perspScenario("cruise"); P.perspPressGMC("FLC");
  S.sim.flcIas = 100; step(25);
  A(S.sim.ias < 112 && S.sim.alt > 4500,
    "slice24 FLC pitches for target IAS (climb at cruise power)");
  P.perspScenario("cruise"); P.perspPressGMC("VNV");
  S.sim.altSel = 5500; step(40);
  A(S.sim.alt > 4780, "slice24 VNV climbs toward selected altitude");
  P.perspScenario("steep"); P.perspPressGMC("LVL"); step(15);
  A(Math.abs(S.sim.roll) < 4 && S.afcs.ap,
    "slice24 LVL recovers wings level with AP engaged");
  // ESP roll/pitch protection (candidate limits), overrideable.
  P.perspScenario("cruise"); P.perspPressGMC("AP");
  S.sim.roll = 55; P.perspYokeInput({ roll: 0, pitch: 0 });
  P.perspSimStep(0.25);
  const espSeen = S.sim.espActive && S.sim.espRoll;
  step(10);
  A(espSeen && S.sim.roll < 46,
    "slice24 ESP roll protection nudges back toward candidate limit");
  P.perspScenario("cruise"); P.perspPressGMC("AP");
  S.sim.pitch = 32; P.perspYokeInput({ pitch: 0, roll: 0 });
  P.perspSimStep(0.25);
  A(S.sim.espPitch && P.simAnnunciations().candidate === true,
    "slice24 ESP pitch protection, candidate-labelled annunciation");
  // Stall/AOA + recovery.
  P.perspScenario("stall");
  A(S.aoa === "On" && S.sim.aoaPct >= P.SIM_CAND.aoaWarnPct,
    "slice24 stall preset: AOA indication on, warning band");
  step(6);
  A(S.sim.stall && S.sim.vs < -600,
    "slice24 stall break: AOA over candidate limit, sink develops");
  P.perspYokeInput({ pitch: -0.6, roll: 0, rudder: 0 });
  P.perspSetThrottle(0.85); step(12);
  A(!S.sim.stall && S.sim.aoaPct < P.SIM_CAND.aoaWarnPct && S.sim.ias > 85,
    "slice24 stall recovery: push + power restores AOA/speed");
  // Wind vector: head/tail/cross effects on GS and track.
  P.perspScenario("cruise"); P.perspSetWind(355, 30); step(1);
  const gsHead = S.sim.gs, tasC = S.sim.tas;
  P.perspSetWind(175, 30); step(1);
  A(gsHead < tasC - 20 && S.sim.gs > tasC + 20,
    "slice24 wind vector head/tail GS (" + Math.round(gsHead) +
    "/" + Math.round(S.sim.gs) + " vs TAS " + Math.round(tasC) + ")");
  P.perspScenario("cruise"); P.perspSetWind(270, 30); step(1);
  A(((S.sim.trk - S.sim.hdg + 540) % 360) - 180 > 8,
    "slice24 crosswind drifts track east of heading");
  // Coordinated turn: slip without rudder, less with rudder.
  P.perspScenario("steep"); P.perspYokeInput({ rudder: 0 }); step(3);
  const slipNoRudder = Math.abs(S.sim.slip);
  A(S.sim.roll > 30 && S.sim.turnRate > 5.5 && S.sim.loadFactor > 1.2,
    "slice24 steep turn bank/rate/load factor");
  P.perspYokeInput({ rudder: 0.42 }); step(1);
  A(Math.abs(S.sim.slip) < slipNoRudder,
    "slice24 rudder coordinates the turn (slip " +
    slipNoRudder.toFixed(1) + " -> " + S.sim.slip.toFixed(1) + ")");
  // Traffic relative motion + altitude trend.
  P.perspScenario("cruise");
  S.sim.traffic[0] = { dx: 0, dy: 5, dh: 175, spd: 100, vs: 500, alt: 4500 };
  step(10);
  A(S.sim.traffic[0].dy < 4.5 && S.sim.traffic[0].alt > 4550,
    "slice24 traffic closes head-on and climbs (relative motion)");
  // Map pan/range live.
  P.perspScenario("cruise"); step(20);
  const off1 = P.mapOffsetPx(150 / S.sim.rangeNm);
  A(Math.abs(off1[1]) > 5, "slice24 map ground offset moves with ownship");
  P.perspKnobPush("RANGE");
  A(S.sim.mapPan === true, "slice24 RANGE push enters map pan");
  P.perspMapPan(2, 1);
  const off2 = P.mapOffsetPx(150 / S.sim.rangeNm);
  A(off2[0] < off1[0] && off2[1] > off1[1],
    "slice24 map pan shifts ground symbology");
  P.perspKnob("RANGE", 1);
  A(S.sim.rangeNm === 10 &&
    Math.abs(P.mapOffsetPx(150 / S.sim.rangeNm)[1]) <
    Math.abs(off2[1]), "slice24 RANGE knob rescales map offset");
  P.perspKnobPush("GCU RANGE");
  A(S.sim.mapPan === false, "slice24 RANGE push exits map pan");
  // Fuel burn/quantity integration + EIS fuel calculation.
  P.perspScenario("cruise");
  const rem0 = S.sim.fuelL + S.sim.fuelR, used0 = S.sim.fuelUsed;
  step(60);
  const rem1 = S.sim.fuelL + S.sim.fuelR, eFuel = P.simEngine();
  A(rem1 < rem0 - 0.08 && near(S.sim.fuelUsed - used0, rem0 - rem1, 0.02) &&
    near(S.sim.fuelUsed + rem1, 56, 0.05),
    "slice24 fuel burn integrates (used+rem=capacity)");
  A(eFuel.rem !== undefined && eFuel.timeRemH > 3 &&
    eFuel.rangeNm > 400 && eFuel.econ > 8,
    "slice24 EIS fuel rem/time/range/econ live");
  // Scenario outcomes.
  P.perspScenario("takeoff"); step(30);
  A(!S.sim.onGround && S.sim.alt > 1300 && S.sim.ias > 70 &&
    S.sim.vs > 400, "slice24 takeoff preset rotates and climbs");
  P.perspScenario("cruise"); step(30);
  A(near(S.sim.alt, 4500, 60) && near(S.sim.ias, 118, 6),
    "slice24 cruise preset holds altitude/speed on AP");
  P.perspScenario("approach"); step(30);
  A(S.sim.vs < -250 && S.sim.ias > 72 && S.sim.ias < 98,
    "slice24 approach preset stable descent");
  // Input wiring present in the DOM layer.
  const js24 = fs.readFileSync(
    new URL("../app/perspective.js", import.meta.url), "utf8");
  A(js24.includes("persp-yoke") && js24.includes("dataset.scenario") &&
    js24.includes("heldKeys") && js24.includes("persp-telemetry") &&
    js24.includes("candidate") && js24.includes("ESP"),
    "slice24 drag-yoke/scenarios/held-keys/telemetry wired");
  const html24 = fs.readFileSync(
    new URL("../app/perspective.html", import.meta.url), "utf8");
  A(html24.includes("#persp-yoke") && html24.includes("slice 24"),
    "slice24 yoke styling + page note");
  P.perspSimStop();
}

// Slice 25 candidate refine / AFCS / popup geometry / font audit
{
  const js25 = fs.readFileSync(new URL("../app/perspective.js", import.meta.url), "utf8");
  // Unproven candidate values purged to ?/----
  for (const bad of ["184  Chill", "Flight ID|N8568S", "Kansas City Class B",
                     "Contrast|50%", "0+25", "SV 12"])
    A(!JSON.stringify(P.PAGE_DEFS).includes(bad), "slice25 invented candidate value removed: " + bad);
  A(js25.includes("CANDIDATE layout/values (?)"), "slice25 candidate ? labelling");
  // AFCS annunciation model (manual Fig 7-2 / Tables 7-1..7-5)
  P.perspSetAirframe("SR20");
  S.afcs = { ap: false, fd: false, lat: null, vert: null, flashUntil: 0 };
  P.perspPressGMC("FD");
  let ann = P.afcsAnnunciations();
  A(ann.lat.text === "ROL" && ann.vert.text === "PIT" && ann.centre === "FD" &&
    ann.candidate === true, "slice25 FD-only ROL/PIT defaults, candidate-labelled");
  P.perspPressGMC("HDG"); P.perspPressGMC("VS");
  S.sim.vs = 500; S.sim.alt = 3000; S.sim.altSel = 4500;
  ann = P.afcsAnnunciations();
  A(ann.lat.text === "HDG" && ann.lat.ref === "355°" &&
    ann.vert.text === "VS" && ann.armed.includes("ALTS"),
    "slice25 HDG ref + VS with ALTS armed");
  S.cdi = "GPS"; P.perspPressGMC("APR"); P.perspPressGMC("VNV");
  ann = P.afcsAnnunciations();
  A(ann.lat.text === "HDG" && ann.lat.state === "active" &&
    ann.vert.text === "VPTH" && ann.armed.includes("GPS") &&
    ann.armed.includes("GP") && ann.armed.includes("ALTV"),
    "APR arms GPS+GP white, HDG stays coupled, VNV VPTH+ALTV");
  P.perspPressGMC("APR");
  A(!S.afcs.armed && S.afcs.lat === "HDG",
    "second APR press disarms, coupled HDG undisturbed");
  A(PERSP.afcsLimits.vs[0] === -3000 && PERSP.afcsLimits.vs[1] === 1500 &&
    PERSP.afcsLimits.flc[0] === 80 && PERSP.afcsLimits.flc[1] === 185 &&
    PERSP.afcsLimits.flashMs === 10000, "slice25 manual AFCS limits/flash");
  S.sim.vsSel = 0; for (let i = 0; i < 40; i++) P.perspKnob("DN/UP", -1);
  A(S.sim.vsSel === 1500, "slice25 VS wheel clamps +1500 (manual)");
  for (let i = 0; i < 80; i++) P.perspKnob("DN/UP", 1);
  A(S.sim.vsSel === -3000, "slice25 VS wheel clamps -3000 (manual)");
  S.afcs = { ap: false, fd: false, lat: null, vert: null, flashUntil: 0 };
  // Popup geometry from exemplar constants
  const L0 = P.popupLayout("Demo Mode", ["Group|POS/VEL"]);
  A(L0.right === 1018 && L0.bottom === 711 && L0.w === 302 && L0.h === 220 &&
    L0.x === 716 && L0.y === 491, "slice25 popup exemplar anchor exact");
  const L1 = P.popupLayout("Nearest Airports",
    ["KIXD|084°  0.1NM  TWR 133.000", "GCU FREQ auto-tune candidate"]);
  A(!L1.overflow && L1.right === 1018 && L1.bottom === 711 && L1.y > 56,
    "slice25 popup widens from content, no overflow, below top bar");
  const L2 = P.popupLayout("References", Array(7).fill("Vx|? unknown"));
  A(L2.h > 220 && L2.bottom === 711 && L2.y > 56,
    "slice25 popup height by row count from bottom anchor");
  // Font-anchor audit: every softkey label fits the 85.33 guest pitch
  const rows25 = [...Object.values(PERSP.pfdRows),
    ...Object.values(PERSP.mfdRows),
    ...Object.values(P.PAGE_DEFS).map(d => d.row)];
  let worst25 = 0, worstLab = "";
  for (const r of rows25) { A(r.length === 12, "slice25 softkey row 12 cells");
    for (const lab of r) if (lab) {
      const w = P.advWidth(lab, 15, true);
      if (w > worst25) { worst25 = w; worstLab = lab; } } }
  A(worst25 <= 1024 / 12 - 6,
    "slice25 softkey labels fit pitch (worst " + worstLab + " " +
    worst25.toFixed(1) + " guest px)");
  // Candidate sublevels navigate (Aux/Map/WPT/NRST/FPL)
  for (const [grp, pg, idx, sub] of [
      ["Aux", "System Setup", 3, "Setup 2"], ["Aux", "Utility", 4, "Scheduler"],
      ["Aux", "Trip Planning", 2, "Manual"], ["Aux", "Video", 2, "Setup"],
      ["Aux", "Connext Setup", 2, "Pair"], ["Aux", "Databases", 3, "Details"],
      ["Map", "Weather Data Link", 9, "More WX"], ["Map", "Traffic Map", 4, "ALT Mode"],
      ["Map", "Stormscope", 4, "Cell"], ["Map", "TAWS-B", 2, "Inhibit"],
      ["NRST", "Nearest Frequencies", 3, "FREQ"]]) {
    P.perspSetMFD(grp, pg); P.perspPressMFD(idx);
    A(S.pageSub[pg] === sub && /candidate/.test(S.status),
      "slice25 sublevel " + pg + ">" + sub);
  }
  // Nav Map Map Opt sublevel + overlays
  P.perspSetMFD("Map", "Navigation Map"); P.perspPressMFD(2);
  A(S.mfdRow === "Map Opt" && P.mfdRowLabels()[2] === "Traffic" &&
    P.mfdRowLabels()[10] === "Back", "slice25 Map Opt candidate row");
  P.perspPressMFD(9); A(S.mapOpts.Legend === true, "slice25 Map Opt Legend on");
  P.perspPressMFD(2); A(S.mapOpts.Traffic === false, "slice25 Map Opt Traffic off");
  P.perspPressMFD(10); A(S.mfdRow === null, "slice25 Map Opt Back");
  S.mapOpts.Traffic = true; S.mapOpts.Legend = false;
  // Airport Info subpages + FPL View
  P.perspSetMFD("WPT", "Airport Info"); P.perspPressMFD(8);
  A(S.airportSub === "APR" && /candidate/.test(S.status),
    "slice25 Airport APR subpage candidate");
  P.perspPressMFD(4); A(S.airportSub === "Info", "slice25 Airport Info default");
  P.perspSetMFD("FPL", "Active Flight Plan"); P.perspPressMFD(4);
  P.perspPressMFD(5);
  A(S.fplView === "Narrow", "slice25/29 FPL View Narrow candidate");
  P.perspPressMFD(4); P.perspPressMFD(11);
  A(S.fplView === "Wide", "slice25/29 FPL View Wide");
  // SR22 unknowns stay ? in candidate pages (no borrowed values)
  P.perspSetAirframe("SR22");
  A(PERSP.airframes.SR22.v === null && PERSP.airframes.SR22.eis.ess === null,
    "slice25 SR22 V/demo still unknown ?");
  P.perspSetAirframe("SR20"); P.perspSetMFD("Map", "Navigation Map");
  const html25 = fs.readFileSync(new URL("../app/perspective.html", import.meta.url), "utf8");
  A(html25.includes("Slice 25"), "slice25 page note");
}
// ---- Slice 26 real FAA data wiring ----
{
  A(P.perspHasData() && /^\d{4}-\d{2}-\d{2}$/.test(P.perspData().meta.cycle) &&
    P.perspData().wpts.length > 1500,
    "slice26 FAA CIFP/NASR module loaded (cycle " + P.perspData().meta.cycle + ")");
  A(P.perspWpt("KCDW").name === "Essex County" &&
    P.perspWpt("SAX").kind === "VOR" && P.perspWpt("SAX").freq === 115.7,
    "slice26 real waypoint lookup KCDW/SAX");
  A(P.perspSearch("KCD")[0].id === "KCDW" &&
    P.perspProcs("KCDW", "APR").some(pr => pr.name.includes("RNAV")),
    "slice26 search + CIFP approaches for KCDW");
  A(P.perspCharts("KCDW", "APR").length >= 3 &&
    /^\d{4}$/.test(P.perspData().chartMeta.cycle),
    "slice26 FAA d-TPP chart list KCDW");
  A(!P.perspInCoverage(),
    "slice26 captured KIXD position outside KCDW coverage (honest)");
  A(P.perspGoDataArea() && P.perspInCoverage() && S.sim.running,
    "slice26 FAA data area repositions into coverage");
  const near = P.perspNearest("APT", 5);
  A(near[0].dist < 15 && near.some(w => w.id === "KCDW"),
    "slice26 nearest airports real (" + near[0].id + " " +
    near[0].dist.toFixed(1) + "NM)");
  A(P.perspNearest("VOR", 3)[0].kind === "VOR" &&
    P.nrstRows("FREQ").every(w => w.freq) &&
    P.nrstRows("AIRSPACE").length > 0,
    "slice26 NRST VOR/FREQ/AIRSPACE rows real");
  A(P.dataAttribution().includes("FAA " + P.perspData().meta.cycle),
    "slice26 attribution label " + P.dataAttribution());
  // Declutter levels change symbology kinds (functional Detail).
  S.detail = "1"; const d1 = P.detailDensity();
  S.detail = "All"; const dAll = P.detailDensity();
  A(d1 < dAll, "slice26 Detail declutter density 1 < All");
  // Weather module adapter: wx.js sample METAR + winds via S getters.
  const wx = P.perspData().wx;
  A(wx && wx.metars.KCDW && wx.metars.KCDW.cat === "VFR" &&
    S.lat === S.sim.lat && S.fpl === S.nav.active,
    "slice26 wx.js SAMPLE METAR + legacy S adapter");
  // Radar from wx.js: SAMPLE cells offline, NOAA cells once live, turned
  // with the map; nothing where the source fails while others are live.
  const run = s => vm.runInContext(s, ctx);
  let pic = null, at = null;
  ctx.ImageData = class { constructor(d, w, h) { this.data = d; this.w = w; } };
  ctx.document = { createElement: () => ({ getContext: () => ({
    putImageData: im => { pic = im; } }) }) };
  const pen = { save() {}, restore() {}, beginPath() {}, rect() {}, clip() {},
    transform: (...m) => { at = m; }, drawImage: () => {} };
  const flat = (lat, lon) => [(lon - S.sim.lon) * 45, (S.sim.lat - lat) * 60];
  const tilt = (lat, lon) => { const [x, y] = flat(lat, lon); return [-y, x]; };
  const view = [S.sim.lon - 0.5, S.sim.lat - 0.5, S.sim.lon + 0.5, S.sim.lat + 0.5];
  const inked = () => pic.data.filter((v, i) => i % 4 === 3 && v).length;
  A(P.drawRadar(pen, flat, [0, 0, 9, 9], view) && inked() > 500 && at[1] === 0,
    "radar: SAMPLE cells drawn " + inked());
  P.drawRadar(pen, tilt, [0, 0, 9, 9], view);
  A(Math.abs(at[0]) < 1e-9 && at[1] > 0, "radar turns with the map");
  A(P.wxProdLines("Echo Top")[0][1] === "SAMPLE" &&
    /^ECHO TOP-\d\d$/.test(P.wxProdLines("Echo Top")[1][1]), "offline: SAMPLE and its age");
  run('wxMarkLive("ECHO TOP","NOAA MRMS",Date.now()-6*60e3)');
  A(P.dataAttribution().endsWith("WX LIVE") && eq(P.wxProdLines("Echo Top"),
    [["Source", "LIVE NOAA MRMS"], ["Age", "ECHO TOP-06"]]), "live: source and age");
  A(P.wxProdLines("NEXRAD")[0][1] === "N/A" && !P.drawRadar(pen, flat, [0, 0, 9, 9], view),
    "no radar while others are live: N/A, not the SAMPLE");
  run('WX.live={};WX.source="SAMPLE"'); delete ctx.document; delete ctx.ImageData;
  // Charts/WX softkeys select real lists/products.
  P.perspSetMFD("Map", "IFR/VFR Charts"); P.perspPressMFD(7);
  A(S.chartTab === "APR", "slice26 Charts APR tab");
  P.perspSetMFD("Map", "Weather Data Link"); P.perspPressMFD(7);
  A(S.wxProd === "METAR" && S.mapOpts.METAR === true,
    "slice26 WX METAR product select");
  P.perspSetMFD("NRST", "Nearest Airports"); P.perspPressMFD(4);
  A(S.mfdPage === "Airport Info" && S.wptSel,
    "slice26 NRST APT softkey -> Airport Info " + S.wptSel);
  const html26 = fs.readFileSync(new URL("../app/perspective.html", import.meta.url), "utf8");
  A(html26.includes("Slice 26") && html26.includes("Open-Meteo") &&
    html26.includes("NOAA MRMS") && html26.includes('src="data-faa.js"'),
    "slice26 page note + attribution + data script tags");
  // Restore captured ground state for any later harness use.
  S.sim = P.SIM0(); S.wptSel = null; S.detail = "All";
  P.perspSetMFD("Map", "Navigation Map");
}
// ---- Slice 27 FPL/PROC editing ----
{
  P.perspGoDataArea();
  S.nav.active = []; S.nav.standby = []; S.nav.catalog = [];
  A(P.perspFplAdd("KCDW") && P.perspFplAdd("SAX") &&
    P.perspFplAdd("KMMU") && S.nav.active.join() === "KCDW,SAX,KMMU",
    "slice27 FPL add legs");
  const legs = P.fplLegStats(S.nav.active);
  A(legs[1].dtk !== null && legs[1].dis > 5 && legs[2].cum > legs[1].cum,
    "slice27 leg DTK/DIS/cumulative real");
  S.nav.cursor = 1; A(P.perspFplMove(1) &&
    S.nav.active.join() === "KCDW,KMMU,SAX", "slice27 FPL move leg");
  P.perspFplMove(-1);
  A(P.perspFplDelete("active", 2) && S.nav.active.length === 2,
    "slice27 FPL delete leg");
  // GCU QWERTY add + DTO with match completion
  P.perspSetMFD("FPL", "Active Flight Plan"); P.perspPressMFD(3);
  A(S.sim.entryKind === "fpl-add", "slice27 New WPT GCU entry");
  "KTE".split("").forEach(k => P.perspPressGCU(k));
  P.perspPressGCU("ENT");
  A(S.nav.active.includes("KTEB"), "slice27 GCU entry match-completes KTEB");
  P.perspPressGCU("Direct-to");
  "KHP".split("").forEach(k => P.perspPressGCU(k));
  P.perspPressGCU("ENT");
  A(S.sim.dto === "KHPN" && P.navGuidance().dest === "KHPN",
    "slice27 DTO real guidance to KHPN");
  P.perspDtoCancel(); A(S.sim.dto === null, "slice27 DTO cancel");
  // Standby + catalog
  P.perspFplAdd("KEWR", "standby"); P.perspFplAdd("KJFK", "standby");
  A(P.perspActivateStandby() && S.nav.active[0] === "KEWR",
    "slice27 standby activate swaps");
  A(P.perspCatalogStore("NYC") && S.nav.catalog[0].legs[1] === "KJFK",
    "slice27 catalog store");
  S.nav.active = ["KCDW"];
  A(P.perspCatalogActivate(0) && S.nav.active.join() === "KEWR,KJFK",
    "slice27 catalog activate");
  A(P.perspCatalogDelete(0) && !S.nav.catalog.length,
    "slice27 catalog delete");
  // VNV profile maths
  S.nav.active = ["KCDW", "KTEB"]; S.nav.activeLeg = 1;
  const vc = P.perspVnvSet("KTEB", 2000, 0, 3.0);
  A(vc && vc.todDis > 0 && vc.vsReq < 0 && vc.dis > 0,
    "slice27 VNV TOD/VS-req computed");
  // PROC approach load with transition + missed + activate/remove
  const pw = P.perspProcOpen("APR", "KCDW");
  A(pw && P.perspProcs("KCDW", "APR").length >= 3 && S.popup === "proc",
    "slice27 PROC window CIFP approaches");
  P.perspPressGCU("ENT"); // -> transition stage
  A(S.procWin && S.procWin.stage === "trans",
    "slice27 PROC transition stage");
  P.perspPressGCU("ENT"); // load
  A(S.nav.proc.APR && S.nav.active.includes("KCDW") &&
    S.nav.proc.APR.missed.length > 0,
    "slice27 approach loaded with missed legs: " +
    S.nav.proc.APR.name);
  A(P.perspProcActivate() && S.afcs.lat !== "APR",
    "slice27 approach activate sequences legs, does not capture APR");
  A(P.perspMissed() && S.nav.missed, "slice27 missed approach");
  A(P.perspProcRemove("APR") && !S.nav.proc.APR,
    "slice27 procedure remove");
  // ARR + DEP loading (CIFP STAR/SID where available)
  const starApt = Object.keys(P.perspData().procs)
    .find(a => P.perspProcs(a, "ARR").length);
  P.perspProcOpen("ARR", starApt); P.perspProcLoad("VECTORS");
  A(!!S.nav.proc.ARR, "slice27 STAR loaded " + starApt);
  const sidApt = Object.keys(P.perspData().procs)
    .find(a => P.perspProcs(a, "DEP").length);
  P.perspProcOpen("DEP", sidApt); P.perspProcLoad("VECTORS");
  A(!!S.nav.proc.DEP, "slice27 SID loaded " + sidApt);
  // User waypoint + guidance sequencing helpers
  const uw = P.perspNewUserWpt("USR99");
  A(P.perspWpt("USR99") === uw, "slice27 user waypoint stored");
  const g = P.navGuidance();
  A(g && g.dtk >= 0 && g.dis > 0, "slice27 guidance DTK/DIS");
  const html27 = fs.readFileSync(new URL("../app/perspective.html", import.meta.url), "utf8");
  A(html27.includes("Slice 27"), "slice27 page note");
  S.sim = P.SIM0(); S.nav.active = []; S.nav.standby = [];
  S.nav.catalog = []; S.nav.proc = { APR: null, ARR: null, DEP: null };
  S.nav.vnv = { wpt: null, alt: null, offset: 0, fpa: 3.0, active: false };
  S.userWpts = []; P.perspSetMFD("Map", "Navigation Map");
}
// ---- Slice 28 radio/nav tuning ----
{
  P.perspGoDataArea();
  // Bezel COM knob tunes selected standby; push 1-2 selects COM2.
  S.radio.comSel = 1; S.sim.com1Stby = 118.0;
  P.perspKnob("COM", 1); A(S.sim.com1Stby === 118.025,
    "slice28 COM knob fine tune standby");
  P.perspKnob("COM", 1, { coarse: true });
  A(S.sim.com1Stby === 119.025, "slice28 COM knob coarse MHz");
  P.perspKnobPush("COM"); A(S.radio.comSel === 2,
    "slice28 COM PUSH 1-2 selects COM2");
  P.perspFlipFlop("COM");
  A(S.sim.com2 === 118.0 || S.sim.com2Stby === 136.975,
    "slice28 COM2 flip-flop swaps");
  // GCU select + numeric entry + ENT load + flip-flop
  P.perspPressGCU("NAV"); P.perspPressGCU("NAV");
  A(S.radio.navSel === 2, "slice28 GCU NAV repeat toggles NAV2");
  "11570".split("").forEach(k => P.perspPressGCU(k));
  P.perspPressGCU("ENT");
  A(S.sim.nav2Stby === 115.7, "slice28 GCU numeric NAV entry 115.70");
  P.perspFlipFlop("NAV");
  A(S.sim.nav2 === 115.7 && P.navStation(2).id === "SAX",
    "slice28 NAV2 active SAX station identified");
  // CDI cycle + VOR deviation/TO-FROM
  S.cdi = "GPS"; P.perspCycleCdi(); A(S.cdi === "VOR1", "slice28 CDI VOR1");
  P.perspCycleCdi(); A(S.cdi === "VOR2", "slice28 CDI VOR2");
  const ci = P.cdiInfo();
  A(ci.station && ci.station.id === "SAX" && ci.devDeg !== null &&
    ["TO", "FROM"].includes(ci.toFrom),
    "slice28 VOR CDI deviation/TO-FROM real");
  P.perspCycleCdi(); A(S.cdi === "GPS", "slice28 CDI back to GPS");
  // OBS with active leg
  S.nav.active = ["KCDW", "KTEB"]; S.nav.activeLeg = 1;
  A(P.perspToggleObs() && S.radio.obs && S.nav.susp,
    "slice28 OBS suspends sequencing");
  A(P.perspToggleObs() === false && !S.radio.obs, "slice28 OBS off");
  // DME + bearings
  S.radio.dmeSrc = "NAV2";
  const dm = P.dmeInfo();
  A(dm.id === "SAX" && dm.dis > 0, "slice28 DME NAV2 SAX distance");
  S.bearing1 = "NAV2";
  const bi = P.bearingInfo("NAV2");
  A(bi.id === "SAX" && bi.brg !== null, "slice28 bearing pointer NAV2");
  A(P.perspCycleBearing(1) === "GPS", "slice28 bearing cycle to GPS");
  // XPDR GCU code entry + ident + EMERG candidate
  P.perspPressGCU("XPDR");
  "4521".split("").forEach(k => P.perspPressGCU(k));
  A(S.xpdrCode === "4521", "slice28 GCU XPDR code entry");
  P.perspPressGCU("IDENT");
  A(S.identUntil > Date.now(), "slice28 XPDR ident");
  P.perspPressGCU("EMERG");
  A(S.xpdrCode === "7700" && /candidate/.test(S.status),
    "slice28 EMERG 7700 candidate-labelled");
  // Auto-tune from NRST FREQ
  P.perspSetMFD("NRST", "Nearest Airports");
  S.nrstSel = 0; P.perspPressMFD(6);
  A(/auto-tuned/.test(S.status), "slice28 NRST FREQ auto-tune: " + S.status);
  const html28 = fs.readFileSync(new URL("../app/perspective.html", import.meta.url), "utf8");
  A(html28.includes("Slice 28"), "slice28 page note");
  S.sim = P.SIM0(); S.cdi = "GPS"; S.bearing1 = "NAV1";
  S.bearing2 = "NAV2"; S.nav.active = []; S.xpdrCode = "1234";
  S.xpdrMode = "STBY"; P.perspSetMFD("Map", "Navigation Map");
}

// Slice 29 phase-B de-candidating
{
  const js29 = fs.readFileSync(new URL("../app/perspective.js", import.meta.url), "utf8");
  A(PERSP.airframes.SR22T.v.vy === 103 && PERSP.airframes.SR22T.v.vglide === 92 &&
    PERSP.airframes.SR22T.v.vx === 88 && PERSP.airframes.SR22T.v.vrotate === 77,
    "slice29 SR22T V-speeds Vy103 Vglide92 Vx88 Vrotate77");
  A(PERSP.airframes.SR22.v === null && PERSP.airframes.SR22.fuelGalInferred === true &&
    Object.values(PERSP.airframes.SR22.eis).every(v => v === null),
    "slice29 SR22 structure only, numerics ?/null, fuel inferred");
  A(eq(PERSP.mfdPages.WPT, ["Airport Info","Intersection Info","NDB Info","VOR Info","VRP Info","User Waypoint"]) &&
    PERSP.mfdPages.NRST.includes("Nearest VRP") &&
    PERSP.mfdPages.Aux.includes("Maintenance WiFi Setup") &&
    PERSP.mfdPages.Aux.includes("Connext") &&
    PERSP.mfdPages.FPL.includes("SurfaceWatch Setup") &&
    !JSON.stringify(PERSP.mfdPages).includes("Weather Radar") &&
    PERSP.mfdPages.Map.includes("TAWS-B"),
    "slice29 descriptor titles/groups, VRP, no Weather Radar page");
  A(P.perspSetMFD("WPT", "VRP Info") && P.PAGE_DEFS["VRP Info"] &&
    P.perspSetMFD("Aux", "Connext") && P.perspSetMFD("FPL", "SurfaceWatch Setup"),
    "slice29 new descriptor pages navigable candidate");
  const hv = PERSP.guest.hsiVariants;
  A(hv.std.cx === 460 && hv.std.cy === 582 && hv.std.r === 146 &&
    hv.arc.cy === 641 && hv.arc.r === 175 && hv.arc.inner === 75 &&
    hv.ovrly.cy === 641 && hv.ovrly.r === 175, "slice29 HSI std/arc/ovrly geometry");
  S.layout = "Inset Map";
  A(P.hsiVariant().name === "std" && P.hsiVariant().candidate === false,
    "slice29 HSI std default proven");
  S.layout = "HSI Map";
  A(P.hsiVariant().name === "arc" && P.hsiVariant().candidate === true,
    "slice29 HSI arc mode candidate-labelled");
  S.layout = "Inset Map";
  A(!js29.includes('"ADF/DME"') && !js29.includes('"Option3"') &&
    !js29.includes('"XPDR1"') && !PERSP.mfdRows["Initial Usable Fuel"].includes("Enter") &&
    PERSP.mfdRows["Initial Usable Fuel"][11] === "W&B" &&
    PERSP.mfdRows.Engine[10] === "Fuel-W&B",
    "slice29 softkey label reconciliations oracle wins");
  A(eq(PERSP.mfdRows["FPL View"].filter(Boolean),
       ["Narrow","Leg-Leg","CUM","Back","Wide"]) &&
    PERSP.mfdRows["FPL View"][11] === "Wide" &&
    PERSP.mfdRows["W&B Graph"].includes("Zoom") &&
    PERSP.mfdRows["Checklist Ops"].includes("Check"),
    "slice29 FPL View/W&B Graph/Checklist proven vocabulary candidate slots");
  P.perspSetMFD("FPL", "Active Flight Plan"); P.perspPressMFD(4);
  A(S.mfdRow === "FPL View", "slice29 View opens sublevel");
  P.perspPressMFD(5);
  A(S.fplView === "Narrow" && S.mfdRow === null, "slice29 FPL View Narrow select");
  P.perspSetMFD("FPL", "Flight Plan Catalog");
  A(["New","Activate","Invert","Edit","Copy","Delete","Import","Export"]
      .every(l => P.mfdRowLabels().includes(l)),
    "slice29 Catalog proven vocabulary");
  P.perspSetMFD("Aux", "Weight and Balance"); P.perspPressMFD(2);
  A(S.mfdRow === "W&B Graph", "slice29 W&B Graph sublevel");
  P.perspPressMFD(10); A(S.mfdRow === null, "slice29 W&B Graph Back");
  A(js29.includes('popupBox(c, "Direct To"') &&
    js29.includes('"DME Tuning Mode "') &&
    js29.includes('popupBox(c, "References"') &&
    js29.includes('popupBox(c, "Nearest Airports"') &&
    js29.includes('"FUEL QTY"') && js29.includes('"SIMULATOR"'),
    "slice29 popup titles/fields proven");
  A(P.afcsClamp("pit", 25) === 20 && P.afcsClamp("pit", 3.26) === 3.5 &&
    P.afcsClamp("vs", 9999) === 1500 && P.afcsClamp("vs", -9999) === -3000 &&
    P.afcsClamp("flc", 50) === 80 && P.afcsClamp("flc", 200) === 185 &&
    P.afcsClamp("roll", 40) === 25,
    "slice29 AFCS manual ranges/steps PIT/VS/FLC/roll");
  const ann29 = P.afcsAnnunciations();
  A(ann29.armedColor === "#fff" && ann29.esp.minAgl === 200 &&
    eq(ann29.hypoxia, [14900, 14000, 12500]) && ann29.candidate === true,
    "slice29 AFCS state model armed white, ESP/hypoxia, candidate form");
  A(P.advanceFit("TMR/REF").width === 65 && P.advanceFit("TMR/REF").fits &&
    P.advanceFit("CHRT Opt").fits && P.advanceFit("Fuel-W&B").fits &&
    !P.advanceFit("Weight and Balance").fits &&
    P.advanceFit("bogus") === null,
    "slice29 atlas advance fit vs 85.33 pitch");
  const html29 = fs.readFileSync(new URL("../app/perspective.html", import.meta.url), "utf8");
  A(html29.includes("Slice 29"), "slice29 page note");
  P.perspSetMFD("Map", "Navigation Map"); S.fplView = "Wide";
}
// Slice 30: text overrun root-cause fix (Guy screenshot Dec 23).
// gtxt maxW fit caps rendered advance; halo for arc/map text;
// EIS R/FFlow, DEST/ETE, 1C/2M, tape-edge, AUTO-box anchors fixed.
{
  const stub30 = { save() {}, restore() {}, translate() {}, scale() {},
    fillText() {}, strokeText() {}, measureText: () => ({ width: 100 }) };
  const wFit = P.gtxt(stub30, "FFlow GPH", 0, 0, 13, "#fff", "right",
    PERSP.guest.s, false, "Arial", 600, null, { maxW: 30 });
  A(wFit === 30, "slice30 gtxt maxW fit caps advance at field width");
  const wNat = P.gtxt(stub30, "FFlow GPH", 0, 0, 13, "#fff", "right",
    PERSP.guest.s, false, "Arial", 600, null, { maxW: 999 });
  A(wNat > 30 && wNat < 60, "slice30 gtxt natural advance under wide maxW");
  const js30 = fs.readFileSync(new URL("../app/perspective.js", import.meta.url), "utf8");
  A(js30.includes('mtxt(c, q(e.ff), 102, 246') &&
    js30.includes("{ halo: true, maxW: 40 }") &&
    js30.includes('ptxt(c, "2M", X(0.995)') &&
    js30.includes("yy < y + 14 || yy > y + h - 14") &&
    js30.includes("prect(c, 286, 262, 52, 36"),
    "slice30 EIS/top-bar/tape/AUTO anchors fixed");
  A(js30.includes("{ maxW: 92 }") && js30.includes("cell(annM.lat, 0.327)") &&
    js30.includes("S.assist ? 558 : 56") && js30.includes("maxW: b ? 128 : 192") &&
    js30.includes("{ maxW: 200 }") && js30.includes('y2="76"'),
    "slice30 audit-B risks fixed (XPDR/AFCS/SR22-banner/WX/WPT/GMC)");
  const html30 = fs.readFileSync(new URL("../app/perspective.html", import.meta.url), "utf8");
  A(html30.includes("Slice 30"), "slice30 page note");
}

// Phase1 batch B: CIFP altitude restrictions -> FPL ALT/VNV,
// full freqs[] lists, three-digit angles, APR arming.
{
  const jsB = fs.readFileSync(new URL("../app/perspective.js", import.meta.url), "utf8");
  // Angles: north 360, padded, single ang3 helper for readouts.
  A(P.ang3(0) === "360\u00b0" && P.ang3(5) === "005\u00b0" &&
    P.ang3(45) === "045\u00b0" && P.ang3(359.6) === "360\u00b0" &&
    P.ang3(-10) === "350\u00b0", "batchB ang3 three-digit, north 360");
  A((jsB.match(/padStart\(3/g) || []).length === 1 &&
    !jsB.includes('"HDG 357'), "batchB all angle readouts via ang3");
  A(P.altTarget(["B", 5000, 3000]) === 3000 &&
    P.altTarget(["-", 4000]) === 4000 && P.altTarget(["+", 2400]) === 2400,
    "batchB altTarget between=lower bound (legacy #77)");
  // Approach restrictions from CIFP: KCDW LOC RWY 22 via APART.
  P.perspGoDataArea();
  S.nav.active = ["KCDW", "KTEB"]; S.nav.activeLeg = 1;
  S.nav.legAlt = {}; S.nav.legAltDesc = {};
  S.nav.vnv = { wpt: null, alt: null, offset: 0, fpa: 3.0, active: false };
  const pwB = P.perspProcOpen("APR", "KCDW");
  pwB.idx = P.perspProcs("KCDW", "APR")
    .findIndex(pr => pr.name === "LOC RWY 22");
  A(pwB.idx >= 0 && P.perspProcLoad("APART"), "batchB LOC RWY 22 loaded via APART");
  A(S.nav.legAlt.DOWDY === 2400 && S.nav.legAlt.FAAIR === 2000 &&
    S.nav.legAlt.KOLLI === 1000 && S.nav.legAlt.SBJ === 2200,
    "batchB CIFP restrictions in FPL ALT " + JSON.stringify(S.nav.legAlt));
  A(S.nav.legAltDesc.DOWDY === "+" && S.nav.legAlt.KCDW == null,
    "batchB restriction descriptors, none invented at MAP");
  const legsB = P.fplLegStats(S.nav.active);
  A(legsB.find(l => l.id === "DOWDY").alt === 2400 &&
    legsB.find(l => l.id === "DOWDY").altDesc === "+",
    "batchB FPL rows carry ALT + descriptor");
  const conB = P.perspVnvConstraint();
  A(conB && conB.alt === 2400 && P.vnvCalc() &&
    P.vnvCalc().wpt === conB.id && P.vnvCalc().constraint === true,
    "batchB VNV constraint designated from published restriction");
  A(P.perspProcRemove("APR") && S.nav.legAlt.DOWDY == null,
    "batchB removing approach clears its restrictions");
  // Full frequency lists.
  const frB = P.perspFreqRows(P.perspWpt("KCDW"));
  A(frB.some(([a, b]) => a === "CLNC DEL" && b === "121.1") &&
    frB.some(([a, b]) => a === "Ground" && b === "121.9") &&
    frB.some(([a, b]) => a === "Tower" && b === "119.8") &&
    frB.some(([a]) => a === "ATIS"),
    "batchB freqs[] full list ATIS/CLNC/GND/TWR " + JSON.stringify(frB));
  A(jsB.includes("perspFreqRows(apt)") && jsB.includes("perspFreqRows(w)") &&
    jsB.includes("perspFreqRows(sel)") && !jsB.includes("CTAF/TWR ?"),
    "batchB WPT/NRST/Nearest render freqs[], no CTAF/TWR ? guess");
  P.perspGoDataArea();
  A(P.nrstRows("FREQ").every(w => w.freq) &&
    P.nrstRows("FREQ").some(w => (w.freqs || []).length > 2),
    "batchB NRST FREQ rows carry freqs[]");
  // APR capture from armed when established on the final leg of a
  // loaded approach (KCDW RNAV 22 LPV, inbound to FAF FAAIR).
  P.perspProcOpen("APR", "KCDW");
  S.procWin.idx = P.perspProcs("KCDW", "APR")
    .findIndex(p => p.cifp === "R22");
  P.perspProcLoad("VECTORS"); P.perspProcActivate();
  { const f = P.perspWpt("FAAIR"), fc = P.aprInfo().finalCrs;
    S.sim.lat = f.lat - 4 * Math.cos(fc * Math.PI / 180) / 60;
    S.sim.lon = f.lon - 4 * Math.sin(fc * Math.PI / 180) /
      (60 * Math.cos(f.lat * Math.PI / 180));
    S.sim.hdg = Math.round(fc); }
  S.afcs = { ap: true, fd: true, lat: "HDG", vert: "ALT", armed: null };
  S.cdi = "GPS"; S.sim.dto = null; S.sim.navXtk = 2.5;
  P.perspPressGMC("APR");
  let annB = P.afcsAnnunciations();
  A(S.afcs.lat === "HDG" && S.afcs.armed === "GPS" &&
    annB.armed.includes("GP") && annB.vert.text === "ALT",
    "batchB APR armed white beside coupled HDG/ALT");
  S.sim.running = true; S.sim.navXtk = 0.1;
  P.perspSimStep(0.1);
  annB = P.afcsAnnunciations();
  A(S.afcs.lat === "APR" && !S.afcs.armed && annB.lat.text === "GPS" &&
    annB.lat.state === "active" && annB.armed.includes("GP"),
    "batchB APR captures on leg, GPS active green + GP armed");
  S.afcs = { ap: false, fd: false, lat: null, vert: null, armed: null };
  S.nav.active = []; S.nav.legAlt = {}; S.nav.legAltDesc = {};
  S.nav.proc = { APR: null, ARR: null, DEP: null };
}

// Slice 31: map symbology port (Phase 1 batch A) — legacy fixes in
// drawRealMap: towered blue / non-towered purple, runway-aligned
// symbol + serviced ticks / restricted R / soft hollow, size
// classes, DOF obstacles, MUTCD shields (rd.c), plain airspace
// ceiling labels above markers offset, XM METAR flags, VOR
// subtypes/roses, intersection triangle, DTO barbs + boxed route
// labels, label declutter.
{
  const stub31 = () => {
    const rec = { texts: [], fills: [], strokes: [] };
    const c = { rec, save() {}, restore() {}, beginPath() {},
      ellipse() {}, rect() {}, clip() {}, moveTo() {}, lineTo() {},
      closePath() {}, fill() { rec.fills.push(c.fillStyle); },
      stroke() { rec.strokes.push(c.strokeStyle); },
      setLineDash() {}, arc() {}, translate() {}, rotate() {},
      scale() {}, fillRect() { rec.fills.push(c.fillStyle); },
      strokeRect() {}, quadraticCurveTo() {},
      fillText(t) { rec.texts.push(String(t)); }, strokeText() {},
      measureText: t => ({ width: String(t).length * 7 }) };
    return c;
  };
  // Size classes [legacy Table 5-2 thresholds]
  A(P.perspAptSizeClass(P.perspWpt("KEWR")) === "LARGE" &&
    P.perspAptSizeClass(P.perspWpt("KCDW")) === "MEDIUM" &&
    P.perspAptSizeClass({ rwy: "04/22 3000FT", towered: false }) === "SMALL" &&
    P.perspAptSizeClass({ rwy: "04/22 3000FT", towered: true }) === "MEDIUM" &&
    P.perspAptSizeClass({ rwy: "04/22 8100FT", towered: false }) === "LARGE",
    "slice31 airport size classes LARGE/MEDIUM/SMALL");
  // Towered blue / non-towered purple; restricted R; soft hollow
  let c31 = stub31();
  P.drawPerspMapSymbol(c31, P.perspWpt("KCDW"), 100, 100, 0);
  A(c31.rec.fills.includes("#3080FF"), "slice31 towered airport blue");
  c31 = stub31();
  const nonT = P.perspData().wpts.find(w =>
    w.kind === "APT" && !w.towered && !w.rstr && !w.soft);
  P.drawPerspMapSymbol(c31, nonT, 100, 100, 0);
  A(c31.rec.fills.includes("#A03080") && !c31.rec.fills.includes("#c605c9"),
    "slice31 non-towered airport purple (not magenta)");
  c31 = stub31();
  const rstr = P.perspData().wpts.find(w => w.rstr);
  ctx.__PERSP_TEXT_BOXES__ = [];
  P.drawPerspMapSymbol(c31, rstr, 100, 100, 0);
  const rBox = ctx.__PERSP_TEXT_BOXES__.find(b => b.s === "R");
  ctx.__PERSP_TEXT_BOXES__ = null;
  A(c31.rec.texts.includes("R") && rBox &&
    Math.abs((rBox.x0 + rBox.x1) / 2) < 1e-9 &&
    Math.abs((rBox.y0 + rBox.y1) / 2) < 1e-9 &&
    (rBox.y1 - rBox.y0) / 0.72 <= 11.5 * 1.1 + 1e-9,
    "slice31 restricted airport R centred in the disc, sized to fit " +
    JSON.stringify(rBox));
  const js31 = fs.readFileSync(new URL("../app/perspective.js", import.meta.url), "utf8");
  A(js31.includes("w.svc") && js31.includes("tabs(r + 4.5") &&
    js31.includes("w.soft") && js31.includes("rwyTrue") &&
    js31.includes("trueHdg - (mapUpDeg || 0) - 90"),
    "slice31 serviced ticks + soft hollow + runway-aligned bar");
  // DOF obstacle colour tiers
  S.sim.alt = 3500;
  A(P.perspObstacleColor(3450) === "#FF2020" &&
    P.perspObstacleColor(3000) === "#FFD020" &&
    P.perspObstacleColor(2000) === "#A0A0A0",
    "slice31 DOF obstacle red/yellow/gray tiers");
  A(js31.includes("OBSTACLES") && js31.includes("agl >= 1000 ? 13 : 9"),
    "slice31 DOF caret + >=1000ft AGL larger symbol");
  // MUTCD shields by rd.c class
  c31 = stub31(); P.drawPerspRoadShield(c31, 50, 50, "95", "I");
  A(c31.rec.fills.includes("#003DA5") && c31.rec.fills.includes("#BF0A30") &&
    c31.rec.texts.includes("95"), "slice31 interstate shield red crown/blue body");
  c31 = stub31(); P.drawPerspRoadShield(c31, 50, 50, "46", "U");
  A(c31.rec.fills.includes("#fff") && c31.rec.texts.includes("46"),
    "slice31 US route white oval shield");
  c31 = stub31(); P.drawPerspRoadShield(c31, 50, 50, "287", "S");
  A(c31.rec.fills.includes("#fff") && c31.rec.texts.includes("287"),
    "slice31 state route white circle shield");
  // XM METAR flag (pennant, category colour)
  c31 = stub31(); P.drawPerspMetarFlag(c31, 50, 50, "IFR");
  A(c31.rec.fills.includes("#FFFF00"), "slice31 METAR flag IFR yellow pennant");
  // VOR subtypes + rose
  c31 = stub31();
  P.drawPerspMapSymbol(c31, { kind: "VOR", sub: "VORTAC" }, 50, 50, 0);
  A(c31.rec.fills.includes("#00f0f1"), "slice31 VORTAC tabs + centre dot cyan");
  c31 = stub31(); P.drawPerspVorRose(c31, 200, 200, 0);
  A(c31.rec.texts.includes("0") && c31.rec.texts.includes("18") &&
    c31.rec.texts.includes("33"), "slice31 VOR compass rose numeric labels");
  // Intersection triangle cyan
  c31 = stub31(); P.drawPerspMapSymbol(c31, { kind: "FIX" }, 50, 50, 0);
  A(c31.rec.fills.includes("#00f0f1"), "slice31 intersection cyan triangle");
  // Label declutter: boxed-in non-route label dropped, dest never
  c31 = stub31();
  const boxed = P.perspPlaceLabels(c31,
    [{ w: { id: "KXXX", kind: "APT", towered: true, rwy: "04/22 6000FT" },
       x: 400, y: 300, size: 13 }],
    [], [[0, 0, 840, 592]], [0, 0, 840, 592], []);
  A(boxed.length === 0, "slice31 declutter drops boxed-in label");
  c31 = stub31();
  const destBoxed = P.perspPlaceLabels(c31,
    [{ w: { id: "KCDW", kind: "APT", towered: true, rwy: "04/22 4552FT" },
       x: 400, y: 300, size: 13 }],
    [], [[0, 0, 840, 592]], [0, 0, 840, 592], ["KCDW"]);
  A(destBoxed.length === 1 && c31.rec.texts.includes("KCDW"),
    "slice31 DTO dest label boxed, never dropped");
  // Integration: real map in coverage draws shields, ceiling
  // labels (plain, no brackets), METAR flag, decluttered labels.
  P.perspGoDataArea();
  S.detail = "All"; S.mapOpts.METAR = true;
  S.nav.active = []; S.sim.dto = "KCDW"; S.sim.alt = 1500;
  c31 = stub31();
  A(P.drawRealMap(c31, 470, 400, 150 / S.sim.rangeNm, [122, 43, 840, 569], {}),
    "slice31 drawRealMap in coverage");
  A(c31.rec.texts.includes("95") && c31.rec.fills.includes("#003DA5"),
    "slice31 map draws interstate shield from rd.c data");
  A(c31.rec.texts.includes("27") &&
    !c31.rec.texts.some(t => /^\[\d+\]$/.test(t)),
    "slice31 plain Class D ceiling label 27, no brackets");
  A(c31.rec.texts.includes("KCDW") && c31.rec.fills.includes("#3080FF") &&
    c31.rec.fills.includes("#A03080"),
    "slice31 map towered blue + non-towered purple + KCDW label");
  A(c31.rec.strokes.includes("#FF2020") || c31.rec.strokes.includes("#FFD020"),
    "slice31 DOF obstacle carets drawn at low altitude");
  const html31 = fs.readFileSync(new URL("../app/perspective.html", import.meta.url), "utf8");
  A(html31.includes("Slice 31") && html31.includes('src="data-obstacles.js"'),
    "slice31 page note + DOF data script tag");
  S.sim = P.SIM0(); S.detail = "All"; S.mapOpts.METAR = false;
  P.perspSetMFD("Map", "Navigation Map");
}

// Phase 1C: AUX/checklist/chart port from legacy G1000
{
  const js1c = fs.readFileSync(new URL("../app/perspective.js", import.meta.url), "utf8");
  // NOAA sunrise/sunset (same known values as legacy harness)
  const london = P.sunTimes(51.5, -0.12, new Date(Date.UTC(2026, 11, 21)), 0);
  A(london.sunrise === "08:04" && london.sunset === "15:53",
    "phase1c NOAA London solstice " + london.sunrise + "/" + london.sunset);
  const nyc = P.sunTimes(40.71, -74, new Date(Date.UTC(2026, 5, 21)), -4);
  A(nyc.sunrise === "05:25", "phase1c NOAA NYC Jun21 sunrise " + nyc.sunrise);
  A(P.sunTimes(80, 0, new Date(Date.UTC(2026, 11, 21)), 0).sunrise === "---" &&
    P.sunTimes(80, 0, new Date(Date.UTC(2026, 5, 21)), 0).sunrise === "24H",
    "phase1c NOAA polar night/day");
  // Trip Planning sun at destination, else present position
  S.nav.active = ["KCDW", "KTEB"]; S.sim.dto = null;
  const sun = P.tripSun(new Date(2026, 5, 21, 12), -4);
  A(sun.at === "KTEB" && /^\d\d:\d\d$/.test(sun.sunrise) &&
    /^\d\d:\d\d$/.test(sun.sunset) && sun.sunrise < sun.sunset,
    "phase1c tripSun destination KTEB " + sun.sunrise + "/" + sun.sunset);
  S.nav.active = [];
  A(P.tripSun(new Date(2026, 5, 21, 12), -4).at === "P.POS",
    "phase1c tripSun present position fallback");
  A(js1c.includes("Sunrise / Sunset (NOAA)") &&
    js1c.includes("Trip Plan (computed)"),
    "phase1c Trip Planning computed + NOAA panels");
  // Checklist pattern: captured top row, ops sublevel, dynamic label
  S.chk = { g: 0, list: 0, item: 0, done: {}, emerg: false, prev: null, scroll: 0 };
  S.popup = null; S.sim.entryKind = null; S.radio.freqEntry = "";
  P.perspSetMFD("CHKLST", "Checklist");
  A(P.mfdRowLabels()[2] === "Group" && P.mfdRowLabels()[3] === "Checklist" &&
    P.mfdRowLabels()[11] === "EMER",
    "phase1c checklist captured row Group/Checklist/EMER");
  P.perspPressMFD(2);
  A(S.mfdRow === "Checklist Ops" && P.mfdRowLabels()[4] === "Check",
    "phase1c Group opens ops, CHECK label");
  P.perspPressMFD(4); // Check item 0
  A(S.chk.done["0:0:0"] === true && S.chk.item === 1,
    "phase1c CHECK marks + advances");
  P.perspKnob("FMS", -1); // scroll back to checked item
  A(S.chk.item === 0 && P.mfdRowLabels()[4] === "Uncheck",
    "phase1c FMS scroll + UNCHECK dynamic label");
  P.perspPressMFD(4); // Uncheck
  A(!S.chk.done["0:0:0"], "phase1c UNCHECK clears");
  P.perspPressGCU("ENT"); // ENT checks + advances
  A(S.chk.done["0:0:0"] === true && S.chk.item === 1,
    "phase1c ENT check+advance");
  P.perspKnob("FMS", -1); P.perspPressGCU("CLR");
  A(!S.chk.done["0:0:0"], "phase1c CLR unchecks");
  // Scroll window keeps selection visible; candidate Before
  // Takeoff overflows the panel (Before Starting Engine fits).
  S.chk.list = 1; S.chk.item = 0; S.chk.scroll = 0;
  let L = P.chkLayout();
  A(L.maxScroll > 0 && L.totalH > L.viewH,
    "phase1c checklist scrolls (total " + L.totalH + " > view " + L.viewH + ")");
  P.chkScroll(99);
  L = P.chkLayout();
  const sel = L.rows.find(r => r.sel);
  A(sel.kind === "next" && sel.y >= L.scroll &&
    sel.y + sel.h <= L.scroll + L.viewH,
    "phase1c Go-to-Next row scrolled into view");
  P.perspPressGCU("ENT"); // go to next checklist
  A(S.chk.list === 2 && S.chk.item === 0 && /candidate/.test(S.status),
    "phase1c Go-to-Next -> Cruise, candidate-labelled");
  A(P.chkLayout().candidate === true &&
    P.CHK_GROUPS[0].lists[0].candidate === undefined,
    "phase1c candidate content flag (existing list unflagged)");
  // EMER jump + Return restores prior place
  S.chk.list = 2; S.chk.item = 1;
  P.perspSetMFD("CHKLST", "Checklist");
  P.perspPressMFD(11); // EMER top row
  A(S.chk.emerg === true && S.chk.g === P.CHK_GROUPS.length - 1 &&
    S.mfdRow === "Checklist Ops",
    "phase1c EMER jumps emergency group + ops row");
  P.perspPressMFD(5); // Return
  A(S.chk.emerg === false && S.chk.g === 0 && S.chk.list === 2 &&
    S.chk.item === 1, "phase1c Return restores prior checklist/item");
  // Group cycle (SYSTEM selector equivalent) + finished banner state
  P.perspPressMFD(2); // ops Group -> Emergency Procedures
  A(S.chk.g === P.CHK_GROUPS.length - 1, "phase1c Group cycles system/group");
  S.chk.g = 0; S.chk.list = 2; S.chk.item = 0; S.chk.done = {};
  for (let i = 0; i < 4; i++) P.chkCheck();
  A(P.chkLayout().allDone === true && S.chk.item === 4,
    "phase1c all checked -> finished, selection on Go-to-Next");
  P.perspPressMFD(6); // Exit ops row
  A(S.mfdRow === null, "phase1c Exit leaves ops sublevel");
  // Text-fit geometry: every checklist row in every list fits
  let worstChk = 0;
  P.CHK_GROUPS.forEach((g, gi) => g.lists.forEach((lst, li) => {
    S.chk.g = gi; S.chk.list = li; S.chk.item = 0; S.chk.scroll = 0;
    for (const r of P.chkLayout().rows) {
      const w = r.kind === "item" ? r.textW + r.respW : r.textW;
      worstChk = Math.max(worstChk, w / r.avail);
      A(w <= r.avail + 0.01,
        "phase1c chk text fits " + lst.name + " " + r.kind +
        " " + w.toFixed(1) + "<=" + r.avail);
      A(r.size >= 11, "phase1c chk fitted size floor " + lst.name);
    }
  }));
  A(worstChk <= 1, "phase1c chk worst fit ratio " + worstChk.toFixed(3));
  // fitTextSize helper contract
  const long = "Seats, Seat Belts, and Harnesses ADJUST AND SECURE";
  const fitted = P.fitTextSize(long, 300, 17, 11);
  A(fitted < 17 && P.textWNative(long, fitted) <= 300.01 &&
    P.fitTextSize("Check", 300, 17, 11) === 17,
    "phase1c fitTextSize shrinks long, keeps short");
  // FliteCharts header boxes: geometry + every bundled chart name fits
  const hdr = P.chartHeaderLayout("KCDW", "RNAV (GPS) RWY 4");
  A(hdr.aptBox[0] >= 122 && hdr.apprBox[0] + hdr.apprBox[2] <= 612 &&
    hdr.aptBox[0] + hdr.aptBox[2] < hdr.apprBox[0] && hdr.fits,
    "phase1c chart header boxes inside chart area, no overlap");
  let chartNames = 0, worstChart = 0;
  for (const [apt, list] of Object.entries(P.perspData().charts))
    for (const ch of list) {
      chartNames++;
      const hl = P.chartHeaderLayout(apt, ch.name);
      worstChart = Math.max(worstChart,
        hl.apprTextW / (hl.apprBox[2] - 16));
      A(hl.fits && hl.apprSize >= 11,
        "phase1c chart name fits approach box " + apt + " " + ch.name);
    }
  A(chartNames > 20 && worstChart <= 1,
    "phase1c all " + chartNames + " chart names fit header (worst " +
    worstChart.toFixed(3) + ")");
  A(js1c.includes("drawChartHeader(c, aptId") &&
    !js1c.includes('"FAA d-TPP " + (perspData().chartMeta'),
    "phase1c FliteCharts header drawn, no invented cycle strip");
  const html1c = fs.readFileSync(new URL("../app/perspective.html", import.meta.url), "utf8");
  A(js1c.includes('S.mfdRow === "Checklist Ops") &&') &&
    js1c.includes('S.mfdPage === "Checklist") drawChecklist(c)'),
    "phase1c checklist draws under ops row (no placeholder)");
  A(html1c.includes("Phase 1C"), "phase1c page note");
  S.chk = { g: 0, list: 0, item: 0, done: {}, emerg: false, prev: null, scroll: 0 };
  S.nav.active = []; P.perspSetMFD("Map", "Navigation Map");
}

// Phase D symbol textures: 2x offscreen, tinted at draw, tokens.
{
  const jsD = fs.readFileSync(new URL("../app/perspective.js", import.meta.url), "utf8");
  A(P.PSYM_SCALE === 2 && P.PSYM_W.courseShaft === 7 &&
    P.PSYM_W.cross === 5 && P.PSYM_W.heavy === 4 &&
    P.PSYM_W.bold === 2.5 && P.PSYM_W.med === 2 &&
    P.PSYM_W.thin === 1.5 && P.PSYM_W.hair === 1.2,
    "phaseD PSYM_SCALE 2 + stroke tokens");
  A(P.drawSym({}, "hdgBug", 0, 0, 40, 20) === false &&
    P.symTexture("hdgBug") === null,
    "phaseD no-document drawSym graceful no-op (harness)");
  for (const name of ["shaft", "courseHead", "bearingHead", "hdgBug",
      "hdgIndex", "hsiCross", "devDot", "hsiTickRing", "plane",
      "planeEdge", "fixTri", "disc", "vorHex", "ndb", "diamond",
      "traffic", "obstacle", "bolt", "northArrow"])
    A(jsD.includes(`symDef("${name}"`), "phaseD texture def " + name);
  A(!jsD.includes('mtxt(c, "✈", px') && !jsD.includes('mtxt(c, "✦", px'),
    "phaseD airport/lightning glyphs replaced by textures");
  // Fake-canvas context: textures render at 2x design size, tint
  // creates a cached tinted copy, ownship blits fill+edge.
  const mkCtx = () => new Proxy({}, {
    get: (t, p) => p in t ? t[p] : () => {},
    set: (t, p, v) => { t[p] = v; return true; } });
  const ctxD = { console,
    document: { addEventListener() {},
      createElement: () => ({ width: 0, height: 0,
        getContext: () => mkCtx() }) } };
  vm.createContext(ctxD); vm.runInContext(js, ctxD);
  const PD = ctxD.__PERSP;
  const bug = PD.symTexture("hdgBug");
  A(bug && bug.width === 80 && bug.height === 40 && bug.k === 2,
    "phaseD hdgBug texture 2x design (80x40)");
  const ring = PD.symTexture("hsiTickRing");
  A(ring && ring.width === 816 && ring.height === 816,
    "phaseD tick ring texture 2x design (816x816)");
  const blits = [];
  const stubD = { save() {}, restore() {}, translate() {},
    rotate() {}, scale() {},
    drawImage(src, x, y, w, h) { blits.push([src, w, h]); } };
  A(PD.drawSym(stubD, "courseHead", 0, 0, 36, 43,
      { tint: "#c605c9" }) === true && blits.length === 1 &&
    blits[0][0] !== PD.symTexture("courseHead"),
    "phaseD tinted blit uses tinted copy, not base texture");
  const tinted1 = blits[0][0]; blits.length = 0;
  PD.drawSym(stubD, "courseHead", 0, 0, 36, 43, { tint: "#c605c9" });
  A(blits[0][0] === tinted1, "phaseD tint cache reused");
  blits.length = 0;
  PD.ownship(stubD, 100, 100, 20);
  A(blits.length === 2 && blits.every(([, w, h]) => w === 44 && h === 44),
    "phaseD ownship fill+edge blits at design size s=20");
  blits.length = 0;
  A(PD.drawSym(stubD, "noSuchSymbol", 0, 0, 10, 10) === false &&
    blits.length === 0, "phaseD unknown symbol no-op");
}

// Phase C geometry audit loop: pixel-snap rule + text-fit recorder
// (full harness: tools/perspective-geometry-audit.mjs, CI-wired).
{
  A(P.snapStroke(569, 1) === 569.5 && P.snapStroke(70, 1) === 70.5 &&
    P.snapStroke(0, 1.5) === -0.25 && P.snapStroke(311.04, 1.5) === 310.75 &&
    P.snapStroke(100, 2) === 100,
    "phaseC snapStroke edges on pixel boundaries (1/1.5/2px)");
  const rects = [];
  const stub = { strokeRect: (x, y, w, h) => rects.push([x, y, w, h]) };
  P.hairRect(stub, 142, 62, 400, 230, "#555", 1);
  A(JSON.stringify(rects[0]) === "[142.5,62.5,400,230]",
    "phaseC hairRect 1px panel border half-integer centre");
  const jsC = fs.readFileSync(new URL("../app/perspective.js", import.meta.url), "utf8");
  A(jsC.includes("Phase C pixel-snap rule") &&
    jsC.includes("hairRect(c, x0, y0, x1 - x0, y1 - y0") &&
    jsC.includes("hairRect(c, i * w, y, w, h") &&
    !jsC.includes('c.lineWidth = 1; c.strokeRect'),
    "phaseC nPanel/softkey borders via hairRect, no raw 1px strokeRect");
  A(jsC.includes("opts.rotatedAt") && jsC.includes("naturalW") &&
    jsC.includes("Math.min(hyy + rLabY - 64, Y(g.softY) - 64)") &&
    jsC.includes("Math.max(254, 368 - 112 * frac"),
    "phaseC text-fit recorder + HSI-arc/EIS label clamps");
}
// Approach matrix (Dec 28, 2026): ILS / RNAV LPV / RNAV LP / VTF /
// HDG vectors / missed / hold, flown headless through perspSimStep
// against real CIFP procedures. Guide: G1000 NXi AFCS (APR arming,
// LOC capture inhibit >105 deg, GS/GP capture on profile, VTF
// reversion, GA). Annunciation form + capture gates candidate.
{
  const D2R = Math.PI / 180;
  const off = (w, brg, nm) => ({ lat: w.lat + nm * Math.cos(brg * D2R) / 60,
    lon: w.lon + nm * Math.sin(brg * D2R) / (60 * Math.cos(w.lat * D2R)) });
  const load = (apt, cifp, trans) => {
    S.sim = P.SIM0(); S.cdi = "GPS";
    S.nav.active = []; S.nav.standby = []; S.nav.legAlt = {};
    S.nav.legAltDesc = {}; S.nav.susp = false; S.nav.missed = false;
    S.nav.vtf = false; S.nav.hold = null; S.nav.dtoFrom = null;
    S.nav.proc = { APR: null, ARR: null, DEP: null };
    S.afcs = { ap: false, fd: false, lat: null, vert: null,
      armed: null, vertArmed: null, flashUntil: 0 };
    P.perspProcOpen("APR", apt);
    S.procWin.idx = P.perspProcs(apt, "APR")
      .findIndex(p => p.cifp === cifp);
    A(S.procWin.idx >= 0, "matrix " + apt + " " + cifp + " in CIFP");
    P.perspProcLoad(trans); P.perspProcActivate();
    return P.aprInfo();
  };
  const place = (pos, alt, hdg) => {
    Object.assign(S.sim, { lat: pos.lat, lon: pos.lon, alt,
      altSel: alt, hdg, hdgBug: hdg, trk: hdg, pitch: 0, roll: 0,
      vs: 0, ias: 90, tas: 90, gs: 90, throttle: 0.55, power: 0.55,
      windKt: 0, onGround: false, running: true, dto: null });
  };
  const fly = (sec, until) => {
    for (let t = 0; t < sec; t += 0.25) {
      P.perspSimStep(0.25);
      if (until && until()) return t;
    }
    return -1;
  };
  const onFinal = (apr, nmBeforeFaf, rightNm) => {
    const faf = P.perspWpt(apr.faf);
    let pos = off(faf, apr.finalTrue + 180, nmBeforeFaf);
    if (rightNm) pos = off(pos, apr.finalTrue + 90, rightNm);
    return pos;
  };

  // --- ILS: KTEB ILS OR LOC RWY 19 via VECTORS, HDG intercept ---
  let apr = load("KTEB", "I19", "VECTORS");
  A(apr.isIls && apr.vert === "GS" && S.nav.vtf &&
    S.nav.active[S.nav.activeLeg] === "TUGGZ" && S.cdi === "VOR1" &&
    Math.abs(S.sim.nav1 - 110.15) < 0.005,
    "matrix ILS VTF: FAF leg active, LOC on CDI, 110.15 tuned");
  place(onFinal(apr, 6, 1.2), 2000, 150); S.sim.hdgBug = 150;
  S.afcs = { ap: true, fd: true, lat: "HDG", vert: "ALT",
    armed: null, vertArmed: null, flashUntil: 0 };
  P.perspPressGMC("APR");
  let ann = P.afcsAnnunciations();
  A(S.afcs.lat === "HDG" && S.afcs.armed === "LOC" &&
    S.afcs.vertArmed === "GS" && ann.armed.includes("LOC") &&
    ann.armed.includes("GS"),
    "matrix ILS APR arms LOC+GS white, HDG stays coupled");
  fly(20);
  A(S.afcs.lat === "HDG" && S.afcs.armed === "LOC",
    "matrix ILS no capture while still intercepting (xtk " +
    S.sim.navXtk.toFixed(2) + ")");
  A(fly(240, () => S.afcs.lat === "APR") >= 0 && !S.afcs.armed,
    "matrix ILS LOC captures on intercept, hdg " +
    Math.round(S.sim.hdg) + " xtk " + S.sim.navXtk.toFixed(2));
  fly(300, () => Math.abs(S.sim.navXtk) < 0.08);
  const ci = P.cdiInfo();
  A(ci.label === "LOC" && Math.abs(ci.devDeg) < 1,
    "matrix ILS LOC deviation live (" + ci.devDeg.toFixed(2) + " deg)");
  A(fly(300, () => S.afcs.vert === "GS") >= 0 && !S.afcs.vertArmed,
    "matrix ILS GS captures on profile at " + Math.round(S.sim.alt));
  const altGs = S.sim.alt; S.sim.throttle = 0.3;
  let minVs = 0; fly(60, () => (minVs = Math.min(minVs, S.sim.vs), false));
  A(S.sim.alt < altGs - 100 && minVs < -200,
    "matrix ILS GS descent " + Math.round(altGs) + " -> " +
    Math.round(S.sim.alt) + " minVs " + Math.round(minVs));
  A(fly(600, () => S.nav.susp) >= 0 &&
    S.nav.active[S.nav.activeLeg] === "KTEB",
    "matrix ILS SUSP at MAP, sequencing stopped");
  // GA / missed
  A(P.perspGoAround() && !S.afcs.ap && S.afcs.fd &&
    S.afcs.vert === "TOGA" && S.afcs.lat === "NAV" && S.nav.missed &&
    !S.nav.susp && S.nav.active[S.nav.activeLeg] === "BUBGE" &&
    S.nav.hold && S.nav.hold.fix === "EXAMM",
    "matrix GA: AP off, FD TO/GA, missed BUBGE EXAMM, hold armed");
  ann = P.afcsAnnunciations();
  A(ann.vert.text === "TO/GA" && ann.centre === "FD",
    "matrix GA annunciation TO/GA + FD (candidate)");
  S.sim.throttle = 0.9; P.perspYokeInput({ pitch: 0.5 });
  const altGa = S.sim.alt; fly(60);
  A(S.sim.alt > altGa + 50,
    "matrix GA climb " + Math.round(altGa) + " -> " +
    Math.round(S.sim.alt));
  P.perspYokeInput({ pitch: 0 });
  // Missed hold at EXAMM
  { const fix = P.perspWpt("EXAMM");
    place(fix, 3000, 132); S.sim.altSel = 3000;
    S.nav.activeLeg = S.nav.active.indexOf("EXAMM");
    S.afcs = { ap: true, fd: true, lat: "NAV", vert: "ALT",
      armed: null, vertArmed: null, flashUntil: 0 };
    fly(10);
    A(S.nav.hold.active && S.nav.susp,
      "matrix missed hold activates at EXAMM, SUSP");
    let sawIn = false, maxDis = 0;
    for (let t = 0; t < 360; t += 0.25) {
      P.perspSimStep(0.25);
      if (S.nav.hold.part === "IN") sawIn = true;
      maxDis = Math.max(maxDis, P.distNm(S.sim, fix));
    }
    A(sawIn && maxDis < 7,
      "matrix hold racetrack steers OUT->IN, max " +
      maxDis.toFixed(1) + " NM from fix (candidate steering)");
  }
  // Auto GPS->LOC switch (non-VTF ILS, FAF to-fix)
  apr = load("KTEB", "I19", "STRAD");
  A(S.cdi === "GPS" && !S.nav.vtf && S.afcs.lat !== "APR" &&
    S.nav.activeLeg < apr.fafIdx,
    "matrix ILS transition activate: GPS CDI, pre-FAF leg " +
    S.nav.active[S.nav.activeLeg] + ", no APR capture");
  S.nav.activeLeg = apr.fafIdx;
  place(onFinal(apr, 10, 0), 2500, Math.round(apr.finalTrue));
  fly(5);
  A(S.cdi === "VOR1", "matrix ILS CDI auto-switch GPS -> LOC inside 15 NM of FAF");
  // VTF while APR active reverts to roll hold [NXi]
  S.afcs = { ap: true, fd: true, lat: "APR", vert: "GS",
    armed: null, vertArmed: null, flashUntil: 0 };
  P.perspVectorToFinal();
  A(S.afcs.lat === null && S.afcs.vert === null && S.nav.vtf &&
    S.nav.active[S.nav.activeLeg] === "TUGGZ",
    "matrix VTF with APR active reverts FD to roll hold");
  // LOC capture inhibited >105 deg off final course [NXi]
  place(onFinal(apr, 4, 0), 2000, 345); S.sim.hdgBug = 345;
  S.afcs = { ap: true, fd: true, lat: "HDG", vert: "ALT",
    armed: null, vertArmed: null, flashUntil: 0 };
  P.perspPressGMC("APR"); fly(20);
  A(S.afcs.lat === "HDG" && S.afcs.armed === "LOC",
    "matrix LOC capture inhibited 150 deg off course");
  P.perspPressGMC("APR");
  A(!S.afcs.armed && !S.afcs.vertArmed && S.afcs.lat === "HDG",
    "matrix second APR press disarms LOC+GS, HDG undisturbed");

  // --- RNAV LPV: KCDW RNAV (GPS) RWY 22 via VECTORS ---
  apr = load("KCDW", "R22", "VECTORS");
  A(!apr.isLoc && apr.vert === "GP" && apr.freq === null &&
    S.cdi === "GPS" && S.nav.active[S.nav.activeLeg] === "FAAIR",
    "matrix RNAV LPV VTF: GPS CDI, CIFP LOC freq not adopted");
  place(onFinal(apr, 5, 0), 2000, Math.round(apr.finalTrue));
  S.afcs = { ap: true, fd: true, lat: "HDG", vert: "ALT",
    armed: null, vertArmed: null, flashUntil: 0 };
  P.perspPressGMC("APR");
  ann = P.afcsAnnunciations();
  A(S.afcs.armed === "GPS" && S.afcs.vertArmed === "GP" &&
    ann.armed.includes("GP"),
    "matrix RNAV LPV APR arms GPS+GP");
  A(fly(120, () => S.afcs.lat === "APR") >= 0,
    "matrix RNAV GPS lateral captures on final");
  A(fly(300, () => S.afcs.vert === "GP") >= 0,
    "matrix RNAV GP captures on profile at " + Math.round(S.sim.alt));
  const altGp = S.sim.alt; S.sim.throttle = 0.3; fly(90); // lapsed power flies the profile a touch slower
  A(S.sim.alt < altGp - 100,
    "matrix RNAV GP descent " + Math.round(altGp) + " -> " +
    Math.round(S.sim.alt));
  A(fly(600, () => S.nav.susp) >= 0,
    "matrix RNAV SUSP at MAP");
  A(P.perspGoAround() && S.nav.active[S.nav.activeLeg] === "YOVUN" &&
    S.nav.hold.fix === "YOVUN",
    "matrix RNAV missed to YOVUN hold fix");
  S.sim.throttle = 0.7; S.afcs.ap = true; S.afcs.vert = "ALT";
  S.sim.altSel = 2000;
  A(fly(900, () => S.nav.hold.active) >= 0,
    "matrix RNAV missed hold activates at YOVUN");

  // --- RNAV LP (no vertical): KCDW RNAV (GPS) RWY 04 ---
  apr = load("KCDW", "R04", "VECTORS");
  A(apr.level === "LP" && apr.vert === null,
    "matrix RNAV LP has no vertical guidance");
  place(onFinal(apr, 5, 0), 2000, Math.round(apr.finalTrue));
  S.afcs = { ap: true, fd: true, lat: "HDG", vert: "ALT",
    armed: null, vertArmed: null, flashUntil: 0 };
  P.perspPressGMC("APR");
  ann = P.afcsAnnunciations();
  A(S.afcs.armed === "GPS" && !S.afcs.vertArmed &&
    !ann.armed.includes("GP") && !ann.armed.includes("GS"),
    "matrix RNAV LP arms GPS only, no GP/GS");
  A(fly(120, () => S.afcs.lat === "APR") >= 0,
    "matrix RNAV LP lateral captures");
  fly(240);
  A(S.afcs.vert === "ALT" && Math.abs(S.sim.alt - 2000) < 150,
    "matrix RNAV LP no profile descent, ALT holds " +
    Math.round(S.sim.alt));

  // --- HDG vectors: APR armed survives HDG, no far capture ---
  apr = load("KTEB", "I19", "VECTORS");
  place(onFinal(apr, 10, 3), 3000, Math.round(apr.finalTrue));
  S.sim.hdgBug = Math.round(apr.finalTrue);
  S.afcs = { ap: true, fd: true, lat: null, vert: "ALT",
    armed: null, vertArmed: null, flashUntil: 0 };
  P.perspPressGMC("APR"); P.perspPressGMC("HDG");
  A(S.afcs.lat === "HDG" && S.afcs.armed === "LOC" &&
    S.afcs.vertArmed === "GS",
    "matrix HDG press for vectors keeps APR armed");
  fly(60);
  A(S.afcs.lat === "HDG" && S.afcs.armed === "LOC",
    "matrix HDG vector parallel 3 NM off final: no capture");

  // Restore a neutral state for anything after this block.
  S.sim = P.SIM0(); S.nav.active = []; S.nav.standby = [];
  S.nav.proc = { APR: null, ARR: null, DEP: null };
  S.nav.susp = false; S.nav.missed = false; S.nav.vtf = false;
  S.nav.hold = null; S.cdi = "GPS";
  S.afcs = { ap: false, fd: false, lat: null, vert: null,
    armed: null, vertArmed: null, flashUntil: 0 };
}
{
  A(JSON.stringify(P.PERSP_SIM_RATES) === "[1,2,4,8]" && P.perspSimRate === 1,
    "persp sim rates 1/2/4/8, default 1x");
  A(P.perspSetSimRate(3) === false && P.perspSimRate === 1,
    "persp sim rate rejects non-listed rate");
  P.perspScenario("cruise");
  const t0 = S.sim.t;
  A(P.perspSetSimRate(8) === true, "persp sim rate 8x set");
  P.perspStepSimRate(0.1);
  A(Math.abs(S.sim.t - t0 - 0.8) < 0.001 &&
    Number.isFinite(S.sim.alt) && Number.isFinite(S.sim.ias),
    "persp 8x: 0.1s wall = 0.8s sim in 1/40s substeps");
  const t1 = S.sim.t; P.perspSimStep(0.1);
  A(Math.abs(S.sim.t - t1 - 0.1) < 0.001,
    "persp direct perspSimStep unaffected by web rate");
  P.perspSetSimRate(1);
}
{
  // Engine levers: black throttle + red mixture, no blue prop (Cirrus)
  P.perspScenario("cruise"); P.perspSetThrottle(0.8); P.perspSetMixture(1);
  for (let i = 0; i < 200; i++) P.perspSimStep(0.1);
  const ffRich = S.sim.ff, pwrRich = S.sim.power;
  P.perspSetMixture(0.65);
  for (let i = 0; i < 200; i++) P.perspSimStep(0.1);
  A(S.sim.ff < ffRich * 0.9 && S.sim.power > pwrRich * 0.9,
    "persp leaning cuts fuel flow, power held ff " + ffRich.toFixed(1) +
    "->" + S.sim.ff.toFixed(1));
  P.perspSetMixture(0.35);
  for (let i = 0; i < 200; i++) P.perspSimStep(0.1);
  A(S.sim.engRough === true && S.sim.power < pwrRich * 0.7,
    "persp mixture 0.35 rough, power well down");
  P.perspSetMixture(0.15);
  for (let i = 0; i < 200; i++) P.perspSimStep(0.1);
  A(S.sim.ff < 0.5 && S.sim.power < 0.05 && S.sim.engStopped === true,
    "persp engine stopped at mixture 0.15, well before 0");
  P.perspSetMixture(1);
  for (let i = 0; i < 200; i++) P.perspSimStep(0.1);
  A(S.sim.power > 0.5, "persp enriching restarts");
  // Mixture lag: quick pull, slow exponential EGT/FF response.
  const egt0 = S.sim.engEgt, ff0 = S.sim.ff;
  P.perspSetMixture(0.55);
  for (let i = 0; i < 3; i++) P.perspSimStep(0.1); // 0.3 s
  A(Math.abs(S.sim.engEgt - egt0) < 20 && S.sim.ff > ff0 * 0.9,
    "persp quick mixture pull: EGT/FF barely moved after 0.3s egt " +
    Math.round(egt0) + "->" + Math.round(S.sim.engEgt));
  for (let i = 0; i < 200; i++) P.perspSimStep(0.1);
  A(Math.abs(S.sim.mixEff - 0.55) < 0.01 && Math.abs(S.sim.egtMix - 0.55) < 0.02 &&
    S.sim.ff < ff0 * 0.9,
    "persp lagged mixture converges on the lever " +
    S.sim.mixEff.toFixed(2) + "/" + S.sim.egtMix.toFixed(2));
  P.perspSetMixture(1);
}
// VOR roses on the clipped map are chords: iPadOS Safari draws a lone arc's
// outline outside the clip.
{
  let path = [], big = 0, chords = 0;
  const c = new Proxy({ measureText: () => ({ width: 10 }) }, { set: (t, k, v) => { t[k] = v; return true; },
    get: (t, k) => k in t ? t[k] : (...v) => {
      if (k === "beginPath") path = [];
      else if (/^(arc|moveTo|lineTo)$/.test(k)) path.push([k, ...v]);
      else if (k === "stroke") {
        if (path.length === 1 && path[0][0] === "arc" && path[0][4] === 0 && path[0][3] > 25) big++;
        if (path.length > 180 && path.slice(1).every(p => p[0] === "lineTo")) chords++; } } });
  P.drawPerspVorRose(c, 300, 300, 0, 120);
  A(chords === 1 && !big, "persp VOR rose drawn as chords " + [chords, big]);
}
console.log("ALL PASS (perspective)");
