// Cirrus Perspective+ (G1000 NXi) — additive second app, slice 10.
// Clean-room original drawing code. Softkey rows, EIS values, page groups
// and panel labels are verbatim from the Dec 22, 2026 oracle capture
// (docs/perspective-plus.md provenance). Slice 5: overlay-diff fixes (ALT left ticks/no spine, VSI left arrow, inverted fixed roll triangle); SVT locked out (Guy, Dec 22, 2026 — synthetic-vision runway
// punted); close-detail redraw to SVT-off oracle capture same day.
// SR22 not captured: manual-proven structure, unknowns marked "?" (slice 11).
// Phase D: HSI arrows/bugs, ownship and map symbols are clean-room
// 2x pre-rendered textures tinted at draw (legacy mkTex port).
// No proprietary assets.
"use strict";
const B = "";
const PERSP = {
  raster: { w: 1280, h: 902, provenance: "native Screen Capture PNG display 840x592 aspect 1.419, Dec 22 2026" },
  // Slice 10 guest-coordinate model (corrects slice 9 crop model).
  // Logical display 1024x768 guest px. The native 840x592 trainer
  // presentation is ANISOTROPIC FULL-FRAME, no crop: sx=840/1024=
  // 0.8203125, sy=592/768=0.7708333, y0=0 exactly. Nine measured
  // anchors fit to <=1.3 display px; the slice-9 uniform-scale-plus-
  // crop model implied a different crop top per anchor (spread 40
  // guest px) and is rejected. Guest circles therefore render as
  // ellipses in the 840x592 raster (ry/rx=sy/sx=0.9396) — a property
  // of the presentation raster, reproduced here, not "fixed".
  // Raster 1280x902 = guest x1.25 horizontally, x(902/768)=1.17448
  // vertically. Field rects / centres / tick scales below are the
  // decoded canvas-table constants, PNG-verified (docs slice 10).
  guest: { w: 1024, h: 768, s: 0.8203125, sx: 0.8203125, sy: 592 / 768, y0: 0,
    display: { w: 840, h: 592 },
    softPitch: 1024 / 12,
    horizon: { cx: 460, cy: 285 },
    hsi: { cx: 460, cy: 582, r: 146, tickOuter: 160.3 },
    // Slice 29 field-registry HSI variants (phase-B mining):
    // standard rose (460,582) r146; arc and overlay variants share
    // centre (460,641) r175, arc carrying an extra 75 parameter.
    // Which display mode selects arc vs standard is capture-only;
    // HSI Map/Trfc layouts use the arc geometry as a labelled
    // candidate, all other layouts the proven standard rose.
    hsiVariants: { std: { cx: 460, cy: 582, r: 146 },
                   arc: { cx: 460, cy: 641, r: 175, inner: 75 },
                   ovrly: { cx: 460, cy: 641, r: 175 } },
    fields: { asi: [154, 115, 87, 340], alt: [703, 114, 106, 342],
              vsi: [808, 131, 55, 307] },
    // Tick/pitch scales, guest px: ALT 57.0/100ft (=342/600ft range),
    // ASI ~56.4/10kt (candidate exact 340/60kt visible), VSI
    // ~67.6/1000fpm (candidate 270 usable/4), pitch ~6.92px/deg
    // (3D-projected; candidate exact 7.0).
    tick: { alt100: 57.0, asi10: 56.4, vsi1000: 67.6, pitchDeg: 6.92 },
    // Arc-gauge model: centre=rect centre, r=w/2, default sweep
    // 150->375 deg (225), needle 0.4778w x 0.1194h, arc 49 segments,
    // ticks outer r inner r(1+lenFrac) lenFrac=-0.2, tick-label
    // radius 0.8r-10 guest px, tick line width 2 guest px.
    gauge: { sweep: [150, 375], needle: [0.4778, 0.1194], arcSeg: 49,
             tickLenFrac: -0.2, labelR: [0.8, -10], tickW: 2, arcW: 1.5 },
    // HSI instanced-part radii as fractions of rose radius R;
    // tick pair short/long ratio 0.57, course arrow full diameter.
    hsiR: [1.0, 0.8, 0.44, 0.25, 0.055], hsiTickRatio: 0.57,
    // Tapes: column centre x34 field-local, width 70-71 guest px;
    // ALT scale = fieldH/range, range table ft; drum digits thirds.
    tape: { colCx: 34, w: [71, 70], altRanges: [200, 400, 600, 800, 1000, 1100],
            altRange: 600, altFieldH: 342 } },
  // Normalized geometry measured Dec 22, 2026 oracle capture (fraction of
  // display w/h). Colours median-sampled from capture (JPEG, approx).
  // SVT-off re-measure Dec 22, 2026 (PFD capture display x436-1483,
  // y155-865): horizon 430, HSI centre (905,690) r~145, softkey 838.
  // Native PNG display crop 840x592: top bar 43, horizon y219,
  // info y525, softkeys y569, ASI x127-197, ALT x578-663, VSI x664-708,
  // inset x0-196 y389-548, HSI centre (377,454) r131.
  geom: { aspect: 1.419, topBarH: 0.0726, horizonY: 285 / 768,
    softY: 0.961, infoY: 0.887, asiX: [154 / 1024, 241 / 1024],
    altX: [703 / 1024, 809 / 1024], vsiX: [808 / 1024, 863 / 1024],
    tapeY: [115 / 768, 455 / 768],
    hsi: { x: 460 / 1024, y: 582 / 768, rW: 160.3 / 1024 },
    inset: { x: [0, 0.233], y: [0.657, 0.926] }, eisW: 0.146,
    sky: ["#191166", "#2c2886", "#423daf", "#6a69f7"],
    ground: ["#a93a0e", "#92320d", "#542511", "#26120b", "#190a0a"],
    land: "#6b8021", hsiDisc: "#1c1314",
    // Font measured native PNG @840x592: HSI/tape cap 13px, digit w ~9.5px
    // (condensed bold); softkey cap ~9px. OFL stack + 0.84 horiz scale.
    font: { stack: "'Arial Narrow','Noto Sans Condensed',Arial,sans-serif", xScale: 0.84, weight: 700 }, softBg: "#191919", bezel: "#343434", svtLocked: false },
  airframes: {
    SR20: { cyl: 4, fuelGal: 56, eng:{hp:200,cht:[245,185],ffMax:16,mixPeak:0.68,mixRough:0.42,mixCutoff:0.22,mixLag:[1.2,2],rpmMax:2700,lapseK:0.20}, // IO-360
      fuelScaleMax: 25, tit: false, captured: true,
      ffBand: "cyan-lop",
      eis: { pwr: 67, rpm: 2300, man: 25.1, ff: 10.0, used: 7.6, oilF: 169,
             oilPsi: 58, batt: "+45", ess: 27.0, cht: 348, egt: 1350,
             alt1: "+110", alt2: "+110", m1: 32.0, m2: 32.0, tks: 2.6, o2: 1750 },
      v: { vx: 81, vy: 96, vglide: 100, vrotate: 75 } },
    // SR22: structure proven (Pilot's Guide Fig 3-3/3-6): 6-bar CHT
    // and plain EGT (no TIT — TIT L/R is SR22T-only), fuel scale
    // F/40 per side, black ROP/LOP target-FF band (SR20/SR22T: cyan
    // LOP marker), strip Batt1 A + Ess Bus V, TKS/O2 optional.
    // V-speeds and demo numerics are UNKNOWN (runtime config, not
    // in manual/DLL tables): null here, rendered as explicit "?"
    // markers, never borrowed from SR20/SR22T. Fuel total 92 gal
    // and Alt1/Alt2+Batt1 / Ess+M1+M2 presence are INFERRED from
    // the shared SR22/SR22T strip figure. Engine softkey sublevel
    // is an inferred candidate (= SR22T row).
    SR22: { cyl: 6, fuelGal: 92, eng:{hp:310,cht:[250,190],ffMax:28,mixPeak:0.68,mixRough:0.40,mixCutoff:0.20,mixLag:[1.6,2.5],rpmMax:2500,lapseK:0.17}, // IO-550, internal only: display stays "?"
      fuelGalInferred: true, fuelScaleMax: 40,
      tit: false, captured: false, ffBand: "black-rop-lop",
      eis: { pwr: null, rpm: null, man: null, ff: null, used: null,
             oilF: null, oilPsi: null, batt: null, ess: null, cht: null,
             egt: null, alt1: null, alt2: null, m1: null, m2: null,
             tks: null, o2: null },
      v: null },
    SR22T: { cyl: 6, fuelGal: 92, eng:{hp:315,cht:[255,195],ffMax:32,mixPeak:0.68,mixRough:0.40,mixCutoff:0.20,mixLag:[1.6,2.5],rpmMax:2500,turbo:true}, // TSIO-550 turbo
      fuelScaleMax: 40, tit: true, captured: true,
      ffBand: "cyan-lop",
      eis: { pwr: 44, rpm: null, man: null, ff: null, used: null, oilF: null,
             oilPsi: null, batt: null, ess: 27.0, cht: null, egt: 1550,
             titLR: true, alt1: null, alt2: null, m1: 32.0, m2: 32.0,
             tks: 2.6, o2: 1750 },
      v: { vx: 88, vy: 103, vglide: 92, vrotate: 77 } },
  },
  // PFD softkey rows verbatim, oracle capture Dec 22, 2026 (12 positions).
  pfdRows: {
    // Slot 1 blank (screenshots + manual Fig 1-9; an earlier text
    // note saying Engine is rejected). Reversionary/EIS-on-PFD
    // slot-1 behaviour is capture-only. Slot 7 is DME (not the
    // generic-table ADF/DME label).
    top: [B,"Map/HSI","TFC Map","PFD Opt","OBS","CDI","DME","XPDR",
          "Ident","TMR/REF","Nearest","Alerts"],
    engineT: ["Engine","System",B,B,B,B,B,B,B,B,"Back","Alerts"],
    mapHsi: ["Layout","Detail","All","Traffic","TER","WX LGND","NEXRAD",
             "METAR","Lightning",B,"Back","Message"],
    layout: ["Map Off","Inset Map","HSI Map","Inset Trfc","HSI Trfc",
             B,B,B,B,B,"Back","Message"],
    pfdOpt: ["SVT","AOA","Off","Wind","DME","Bearing1","Sensors","Bearing2",
             "ALT Units","STD Baro","Back","Message"],
    wind: ["Off","Option1","Option2",B,B,B,B,B,B,B,"Back","Message"],
    sensors: [B,"ADC",B,B,"AHRS",B,B,B,B,B,"Back","Message"],
    svt: ["Pathways","Terrain","HDG LBL","APT Sign",B,B,"Wire",B,B,B,
          "Back","Message"],
    altUnits: [B,B,B,B,B,B,"Meters","IN","HPA",B,"Back","Message"],
    xpdr: [B,B,"Standby","On","ALT",B,"VFR","Code","Ident",B,"Back","Message"],
    xpdrCode: ["0","1","2","3","4","5","6","7","Ident","BKSP","Back","Message"],
  },
  // MFD page groups via GCU FMS knob, oracle capture Dec 22, 2026.
  mfdGroups: ["Map","WPT","Aux","FPL","CHKLST","NRST","EIS"],
  mfdPages: {
    Map: ["Navigation Map","IFR/VFR Charts","Traffic Map","Stormscope",
          "Weather Data Link","TAWS-B"],
    // Descriptor-table order (slice 29), Cirrus/manual subset:
    // WPT/NRST gain VRP (manual hierarchy), Aux gains Maintenance
    // WiFi Setup + Connext and follows descriptor order; generic
    // pages with no Cirrus/manual evidence (Weather Radar, Weight
    // Planning, Satellite Phone, diagnostics, AOA) are NOT listed.
    WPT: ["Airport Info","Intersection Info","NDB Info","VOR Info",
          "VRP Info","User Waypoint"],
    Aux: ["Weight and Balance","Trip Planning","Utility","GPS Status",
          "System Setup","XM Radio","Maintenance WiFi Setup","Connext",
          "System Status","Video","ADS-B Status","Connext Setup",
          "Databases"],
    FPL: ["Active Flight Plan","Standby Flight Plan","Flight Plan Catalog",
          "SurfaceWatch Setup"],
    CHKLST: ["Checklist"],
    NRST: ["Nearest Airports","Nearest Intersections","Nearest NDB",
           "Nearest VOR","Nearest VRP","Nearest User WPTS",
           "Nearest Frequencies","Nearest Airspaces"],
    EIS: ["Engine"],
  },
  // MFD softkey rows verbatim per captured page; uncaptured pages get a
  // labelled placeholder row, never invented labels.
  mfdRows: {
    "Navigation Map": ["Engine",B,"Map Opt",B,B,B,B,B,"Detail","All","Charts","Checklist"],
    "Engine": ["Engine","Anti-Ice",B,"DCLTR",B,"Assist",B,B,B,B,"Fuel-W&B",B],
    "Anti-Ice": ["Left","Auto","Right",B,B,B,B,B,B,B,B,"Back"],
    "Initial Usable Fuel": [B,"Full","Tabs",B,B,B,B,B,B,B,"Undo","W&B"],
    "Checklist": ["Engine",B,"Group","Checklist",B,B,B,B,B,B,B,"EMER"],
    "Weight and Balance": ["Engine",B,"Graph",B,B,B,"Fuel",B,B,B,"Confirm","Checklist"],
    "Active Flight Plan": ["Engine",B,"Map Opt","New WPT","View","VNV Prof",
                           "Cncl VNV","VNV D->","ATK OFS","ACT Leg","Charts","Checklist"],
    "Airport Info": ["Engine",B,"Map Opt","Chart","Info","1","DP","STAR","APR","WX",B,"Checklist"],
    "Nearest Airports": ["Engine",B,"Map Opt",B,"APT","RNWY","FREQ","APR",B,"LD APR","Charts","Checklist"],
    // Slice 25: Nav Map Map Opt sublevel labels manual Table 1-4
    // (Traffic/Inset/TER/AWY/STRMSCP/NEXRAD/METAR/Legend); slot
    // positions are candidate, Back returns to the Nav Map row.
    "Map Opt": ["Engine",B,"Traffic","Inset","TER","AWY","STRMSCP",
                "NEXRAD","METAR","Legend","Back","Checklist"],
    // Slice 29 proven-vocabulary sublevels, candidate slots:
    // FPL View (Wide/Narrow/Leg-Leg/CUM/Back), W&B Graph
    // (Zoom/Back, manual tree), Checklist Check/Return/Exit.
    "FPL View": [B,B,B,B,B,"Narrow","Leg-Leg",B,"CUM","Back",B,"Wide"],
    "W&B Graph": ["Engine",B,"Zoom",B,B,B,B,B,B,B,"Back","Checklist"],
    "Checklist Ops": ["Engine",B,"Group","Checklist","Check","Return",
                      "Exit",B,B,B,B,"EMER"],
  },
  // GMC 707 / GCU 479 labels verbatim, oracle capture Dec 22, 2026.
  gmcKeys: ["APR","HDG","NAV","AP","FD","LVL","FLC","VNV","VS","ALT"],
  gmcKnobs: ["HDG PUSH SYNC","DN/UP","ALT SEL PUSH SYNC"],
  gcuKeys: ["Direct-to","MENU","FPL","PROC","CLR","ENT","HOME","EMERG","IDENT",
            "COM","CRS","NAV","XPDR","VFR"],
  gcuKnobs: ["RANGE PUSH PAN","FMS PUSH CRSR","COM/NAV/CRS/XPDR PUSH 1/2",
             "CRS CTR","VOL PUSH SQ/ID"],
  gcuAlpha: "QWERTYUIOPASDFGHJKLZXCVBNM".split("").concat(["BKSP","CLR","SPC",".","ENT"]),
  gcuNumeric: "0123456789".split(""),
  // Slice 17 geometry (supersedes slice 12 layout guesses). Bezel
  // artwork 1352x976, display rect (164,76,1024,768), knob columns
  // x76 (MFD) / x1276 (PFD). Native 1110x751 unit measured pixel-
  // exact (display x134-973 y59-650, strips 134/137/59/101) and
  // mapped anisotropically x*1352/1110, y*976/751; face 44x22 native.
  // Slice 23 softkey alignment (Guy: bezel buttons did not line up
  // with the onscreen softkey markers). Re-measured on the native
  // unit PNGs: onscreen cells pitch 70 native (840/12), centres
  // 169+70i; hardware button triangle centroids pitch ~66.7 native,
  // centres ~188.8+66.7i — native offset +19.8px at softkey 1
  // falling to -16.4px at softkey 12 (rows centred as a group,
  // pitches differ). Our artwork row was 230+85.33i vs cell centres
  // 206.67+85.33i: a constant +23.33 artwork px (+19.2 native-equiv)
  // at every position. Fix: derive the button row from the display
  // rect itself — centre i = display.x + (i+0.5)*display.w/12, i.e.
  // softkeyX0 = 164+1024/24, pitch = 1024/12 exactly (not 85.33) —
  // so hardware button centre x equals onscreen cell centre x by
  // construction at any scale (%-positioned, both units). This
  // deliberately departs from the native button-row position/pitch
  // in favour of marker alignment. softkeyY 898 unchanged.
  // Knob tuples: [label,x,y,hitR,visualR,topLabel,bottomLabel];
  // hit radii are the shell wheel zones, visual radii measured.
  bezel: { w: 1352, h: 976, display: [164, 76, 1024, 768],
    softkeyY: 898, softkeyX0: 164 + 1024 / 24, softkeyPitch: 1024 / 12,
    softkeyRect: [54, 29],
    garmin: [676, 34], // header text centre, artwork
    screws: [[27,61],[1325,61],[27,488],[1325,488],[27,914],[1325,914]],
    pfdKnobs: [["COM VOL/SQ",1276,61,43,24,"","VOL PUSH SQ"],
               ["COM",1276,211,67,38,"COM","PUSH 1-2"],
               ["BARO",1276,362,50,38,"BARO","PUSH STD"],
               ["RANGE/PAN",1276,557,74,32,"RANGE","PUSH PAN"],
               ["FMS",1276,893,67,34,"FMS","PUSH CRSR"]],
    mfdKnobs: [["NAV VOL/ID",76,61,43,27,"","VOL PUSH ID"],
               ["NAV",76,211,67,40,"NAV","PUSH 1-2"]],
    // PFD right-strip keys, native cols x1006-1042/1054-1090,
    // rows y510-536/546-572/582-608 -> artwork rects [x1,y1,x2,y2].
    pfdKeys: [["D→","PFD Direct-to",[1225,663,1269,697]],
              ["MENU","PFD MENU",[1284,663,1328,697]],
              ["FPL","PFD FPL",[1225,710,1269,744]],
              ["PROC","PFD PROC",[1284,710,1328,744]],
              ["CLR","PFD CLR",[1225,757,1269,790]],
              ["ENT","PFD ENT",[1284,757,1328,790]]],
    pfdFlip: [1225, 90, 1269, 124], mfdFlip: [107, 90, 151, 124] },
  // GMC/GCU key rects are the deployed panel control rects
  // (geometry facts, 800x270 / 748x664 panel-native px); visual
  // faces coincide with the hit rects. Labels as printed.
  gmc: { native: [800, 270], composite: [7, 33, 799, 267],
    hdgKnob: [106, 97, 72], altKnob: [693, 97, 72],
    knobVisualR: 40, pitchWheel: [478, 62, 546, 208],
    lamp: [402, 66, 11], dividers: [255, 462],
    screws: [[28,135],[772,135]],
    keys: [["APR",[174,43,237,89]],["HDG",[76,199,139,245]],
           ["NAV",[174,199,237,245]],["AP",[273,83,336,129]],
           ["LVL",[371,83,434,129]],["FD",[273,161,336,207]],
           ["FLC",[563,43,626,89]],["VNV",[563,122,626,168]],
           ["VS",[563,199,626,245]],["ALT",[662,199,725,245]]] },
  gcu: { native: [748, 664], composite: [821, 33, 518, 469],
    wheels: [[99,102,58],[385,102,53],[674,102,54],[674,253,37]],
    wheelVisualR: [42, 42, 42, 26],
    // [printed label, press label, rect, style]
    keys: [["DRCT TO","Direct-to",[167,47,231,94],"fn"],
           ["MENU","MENU",[261,47,325,94],"fn"],
           ["COM","COM",[460,47,524,94],"fn"],
           ["CRS","CRS",[553,47,617,94],"fn"],
           ["FPL","FPL",[167,131,231,178],"fn"],
           ["PROC","PROC",[261,131,325,178],"fn"],
           ["NAV","NAV",[460,131,524,178],"fn"],
           ["XPDR","XPDR",[553,131,617,178],"fn"],
           ["CLR","CLR",[167,214,231,261],"fn"],
           ["ENT","ENT",[261,214,325,261],"boxed"],
           ["HOME","HOME",[354,214,418,261],"home"],
           ["⇄","FLIP FLOP",[460,214,524,261],"fn"],
           ["IDENT","IDENT",[553,214,617,261],"fn"],
           ["1","1",[34,334,77,377],"num"],["2","2",[94,334,137,377],"num"],
           ["3","3",[153,334,196,377],"num"],["4","4",[213,334,256,377],"num"],
           ["5","5",[273,334,316,377],"num"],["6","6",[333,334,376,377],"num"],
           ["7","7",[393,334,436,377],"num"],["8","8",[453,334,496,377],"num"],
           ["9","9",[513,334,556,377],"num"],["0","0",[573,334,616,377],"num"],
           ["+/-","+/-",[651,334,696,379],"fn"],
           ["Q","Q",[32,412,79,459],"alpha"],["W","W",[92,412,139,459],"alpha"],
           ["E","E",[152,412,199,459],"alpha"],["R","R",[212,412,259,459],"alpha"],
           ["T","T",[272,412,319,459],"alpha"],["Y","Y",[332,412,379,459],"alpha"],
           ["U","U",[392,412,439,459],"alpha"],["I","I",[452,412,499,459],"alpha"],
           ["O","O",[512,412,559,459],"alpha"],["P","P",[572,412,619,459],"alpha"],
           ["BKSP","BKSP",[642,412,706,459],"fn"],
           ["A","A",[62,490,109,537],"alpha"],["S","S",[122,490,169,537],"alpha"],
           ["D","D",[182,490,229,537],"alpha"],["F","F",[242,490,289,537],"alpha"],
           ["G","G",[302,490,349,537],"alpha"],["H","H",[362,490,409,537],"alpha"],
           ["J","J",[422,490,469,537],"alpha"],["K","K",[482,490,529,537],"alpha"],
           ["L","L",[542,490,589,537],"alpha"],
           ["CLR","CLR",[642,490,706,537],"fn"],
           ["Z","Z",[92,568,139,615],"alpha"],["X","X",[152,568,199,615],"alpha"],
           ["C","C",[212,568,259,615],"alpha"],["V","V",[272,568,319,615],"alpha"],
           ["B","B",[332,568,379,615],"alpha"],["N","N",[392,568,439,615],"alpha"],
           ["M","M",[452,568,499,615],"alpha"],["SPC","SPC",[512,568,559,615],"alpha"],
           [".",".",[572,568,619,615],"alpha"],
           ["ENT","ENT",[642,568,706,615],"boxed"]] },
  // Popup rect: only the Demo POS/VEL exemplar is measured
  // guest (716,491,302,220); other popups share the anchor as a
  // CANDIDATE (no capture), height by row count.
  popupRect: [716, 491, 302, 220], popupRectCandidate: true,
  // AFCS status box candidate guest rect (top-bar centre, 2nd line);
  // subdivision/engaged annunciations uncaptured.
  afcsBox: [256, 30, 512, 29], afcsCandidate: true,
  // Slice 25 manual-proven AFCS limits (Pilot's Guide Tables
  // 7-1/7-2/7-3, pp390-397): PIT -15..+20 deg, roll modes 25 deg,
  // VS -3000..+1500 fpm in 100s, FLC 80-185 kt, armed->active
  // flash 10 s. Annunciation strings/positions beyond the manual
  // mode names + Fig 7-2 layout remain candidate (no capture).
  afcsLimits: { pit: [-15, 20], pitStep: 0.5, rollDeg: 25,
                vs: [-3000, 1500], vsStep: 100, flc: [80, 185],
                flcStep: 1, flashMs: 10000,
                // Manual: ESP active >200 ft AGL, sustained
                // engagement auto-engages AP in LVL; hypoxia
                // descent >14,900 ft to 14,000 then 12,500 ft.
                // Thresholds proven, annunciation form candidate.
                espMinAgl: 200, hypoxia: [14900, 14000, 12500] },
  // Slice 29 atlas advance fit (proven advance sums, guest px;
  // chunk assignment itself candidate): label widths at the
  // softkey-size chunk used for fit checks. Centring/fit must
  // use advance sums, never bitmap width. Softkey pitch 85.33.
  advanceFit: { pitch: 1024 / 12,
    widths: { "TMR/REF": 65, "References": 83,
              "DME Tuning Mode": 134, "Nearest Airports": 123,
              "Procedures": 81, "MINSPD": 54, "MAXSPD": 64,
              "CHRT Opt": 77, "Fuel-W&B": 74, "Anti-Ice": 62,
              "Weight and Balance": 147,
              "Nearest Frequencies": 150 } },
  // Popup anchor constants from the measured Demo POS/VEL
  // exemplar: right edge 716+302=1018, bottom 491+220=711 guest;
  // other popups share right/bottom as candidate, width/height
  // derived from content (popupLayout).
  popupAnchor: { right: 1018, bottom: 711, minW: 302, minH: 220,
                 maxW: 470, pad: 18, titleH: 54, rowH: 32 },
};
let perspAirframe = "SR20";
const S = { // interaction state
  pfdRow: "top", pfdStack: [], popup: null, menuPresses: 0,
  engineWindow: false, tfcInset: false, cdi: "GPS", xpdrMode: "STBY",
  xpdrCode: "1234", codeEntry: "", bearing1: "NAV1", bearing2: "NAV2",
  layout: "Inset Map", wind: "Off", toggles: { Wire: true }, svtLocked: false,
  svt: { terrain: true, pathways: false, hdgLbl: true, aptSign: true, wire: true },
  mfdGroup: "Map", mfdPage: "Navigation Map", mfdRow: null, // row override
  assist: false, antiIce: "Auto", status: "",
  // Slice 12 state completeness
  alertsAck: false, aoa: "Off", detail: "All", dmeInfo: true,
  altUnits: "IN", baro: "29.92IN", identUntil: 0, lastPressMs: 0,
  afcs: { ap: false, fd: false, lat: null, vert: null, armed: null,
          vertArmed: null, flashUntil: 0 },
  // Slice 25 candidate-page navigation: selected sublevel per
  // candidate page, Airport Info subpage, Nav Map Map Opt overlay
  // toggles (manual labels, candidate positions), FPL view.
  pageSub: {}, airportSub: "Info", fplView: "Wide",
  mapOpts: { Traffic: true, Inset: false, TER: false, AWY: false,
             STRMSCP: false, NEXRAD: false, METAR: false,
             Legend: false },
  // Slice 26 real-data selection state (FAA CIFP/NASR subset).
  wptSel: null, nrstSel: 0, nrstTab: "APT", chartSel: 0,
  chartTab: "APR", wxProd: "NEXRAD", userWpts: [],
  // Phase 1C checklist state (G1000 SYSTEM/CHECK/UNCHECK/EMERGCY
  // pattern ported; captured Perspective spellings Group/EMER win).
  chk: { g: 0, list: 0, item: 0, done: {}, emerg: false, prev: null },
  nav: { active: [], standby: [], catalog: [], activeLeg: 0,
         cursor: 0, proc: { APR: null, ARR: null, DEP: null },
         vnv: { wpt: null, alt: null, offset: 0, fpa: 3.0,
                active: false }, atkOfs: 0, legAlt: {}, legAltDesc: {},
         editTarget: "active", cursorOn: false, preview: null,
         susp: false, missed: false, dtoFrom: null, vtf: false,
         hold: null },
  procWin: null,
  // Slice 28 radio/nav state.
  radio: { comSel: 1, navSel: 1, comVol: [0.6, 0.6],
           navVol: [0.6, 0.6], squelch: false, navId: [false, false],
           dmeSrc: "NAV1", obs: false, freqEntry: "" },
};

// ---- Slice 27: FPL / PROC editing (real CIFP legs) ----
// Active/standby/catalog flight plans over real FAA waypoints;
// GCU QWERTY direct-to and waypoint entry with match list; PROC
// approach/arrival/departure loading from CIFP (transitions,
// missed legs); VNV profile; ATK OFS. Layouts candidate-labelled
// (uncaptured); leg DTK/DIS/ETE and guidance are computed.
// Three-digit angle, north = 360 (legacy ang3): heading/course/
// bearing readouts never show 000 or an unpadded value.
const ang3 = a => String(Math.round(((a % 360) + 360) % 360) || 360)
  .padStart(3, "0") + "°";
// Published altitude restriction [desc,alt1,alt2?] -> VNV target
// (legacy #77): 'B' between targets the lower bound (alt2); '+'
// at-or-above, '-' at-or-below, blank at, 'V'/'G' GS-intercept
// target alt1.
const altTarget = r => r ? (r[0] === "B" && r[2] != null ? r[2] : r[1]) : null;
function fplIds(target) {
  return target === "standby" ? S.nav.standby : S.nav.active;
}
function fplLegStats(ids) {
  const legs = []; let cum = 0;
  for (let i = 0; i < ids.length; i++) {
    const w = perspWpt(ids[i]);
    const prev = i > 0 ? perspWpt(ids[i - 1]) : null;
    let dtk = null, dis = null;
    if (w && prev) { dtk = Math.round(brgTo(prev, w));
      dis = distNm(prev, w); cum += dis; }
    else if (w && i === 0) {
      dtk = Math.round(brgTo(S.sim, w)); dis = distNm(S.sim, w); }
    legs.push({ id: ids[i], wpt: w, dtk, dis, cum,
      alt: S.nav.legAlt[ids[i]] || null,
      altDesc: (S.nav.legAltDesc || {})[ids[i]] ?? null,
      eteMin: dis !== null && S.sim.gs > 20 ? dis / S.sim.gs * 60 : null });
  }
  return legs;
}
function perspFplAdd(id, target, at) {
  id = (id || "").toUpperCase().trim();
  if (!id) return false;
  const ids = fplIds(target || S.nav.editTarget);
  const idx = at === undefined ? ids.length : clamp(at, 0, ids.length);
  ids.splice(idx, 0, id);
  S.nav.cursor = idx;
  setStatus("FPL " + (target || S.nav.editTarget) + ": added " + id +
    (perspWpt(id) ? "" : " (not in FAA subset — candidate leg)") + ".");
  perspRender(); return true;
}
function perspFplDelete(target, at) {
  const ids = fplIds(target || S.nav.editTarget);
  const idx = at === undefined ? S.nav.cursor : at;
  if (idx < 0 || idx >= ids.length) return false;
  const [gone] = ids.splice(idx, 1);
  S.nav.cursor = clamp(S.nav.cursor, 0, Math.max(0, ids.length - 1));
  if ((target || S.nav.editTarget) === "active")
    S.nav.activeLeg = clamp(S.nav.activeLeg, 0,
      Math.max(0, ids.length - 1));
  setStatus("FPL: deleted " + gone + ".");
  perspRender(); return true;
}
function perspFplMove(dir, target) {
  const ids = fplIds(target || S.nav.editTarget);
  const i = S.nav.cursor, j = i + dir;
  if (i < 0 || j < 0 || i >= ids.length || j >= ids.length) return false;
  [ids[i], ids[j]] = [ids[j], ids[i]];
  S.nav.cursor = j;
  setStatus("FPL: moved " + ids[j] + " to position " + (j + 1) + ".");
  perspRender(); return true;
}
function perspActivateLeg(i) {
  const ids = S.nav.active;
  if (!ids.length) return false;
  S.nav.activeLeg = clamp(i === undefined ? S.nav.cursor : i,
    0, ids.length - 1);
  S.sim.dto = null; S.nav.susp = false;
  navGuidance(true);
  setStatus("Active leg -> " + ids[S.nav.activeLeg] + ".");
  perspRender(); return true;
}
function perspActivateStandby() {
  if (!S.nav.standby.length) { setStatus("Standby FPL empty."); return false; }
  [S.nav.active, S.nav.standby] = [S.nav.standby, S.nav.active];
  S.nav.activeLeg = 0; S.nav.editTarget = "active";
  navGuidance(true);
  setStatus("Standby flight plan activated.");
  perspRender(); return true;
}
function perspCatalogStore(name) {
  const ids = S.nav.active.length ? S.nav.active : S.nav.standby;
  if (!ids.length) { setStatus("No flight plan to store."); return false; }
  name = (name || "").toUpperCase().trim() ||
    (ids[0] + "-" + ids[ids.length - 1]);
  const ex = S.nav.catalog.findIndex(e => e.name === name);
  const entry = { name, legs: ids.slice() };
  if (ex >= 0) S.nav.catalog[ex] = entry; else S.nav.catalog.push(entry);
  setStatus("Catalog stored " + name + " (" + ids.length + " legs).");
  perspRender(); return true;
}
function perspCatalogActivate(i) {
  const e = S.nav.catalog[i === undefined ? S.nav.cursor : i];
  if (!e) return false;
  S.nav.active = e.legs.slice(); S.nav.activeLeg = 0;
  S.nav.preview = null; navGuidance(true);
  setStatus("Catalog " + e.name + " activated.");
  perspRender(); return true;
}
function perspCatalogDelete(i) {
  const idx = i === undefined ? S.nav.cursor : i;
  if (!S.nav.catalog[idx]) return false;
  const [gone] = S.nav.catalog.splice(idx, 1);
  S.nav.cursor = clamp(S.nav.cursor, 0,
    Math.max(0, S.nav.catalog.length - 1));
  setStatus("Catalog deleted " + gone.name + ".");
  perspRender(); return true;
}
function perspDto(id) {
  id = (id || "").toUpperCase().trim();
  if (!id) return false;
  const m = S.sim;
  m.dto = id; m.entryKind = null; S.popup = null;
  S.nav.dtoFrom = { lat: m.lat, lon: m.lon };
  S.nav.susp = false;
  const w = perspWpt(id);
  if (w) { m.crs = Math.round(brgTo(m, w)); navGuidance(true); }
  else { m.crs = Math.round(m.hdg); m.navXtk = 0; }
  S.afcs.lat = S.afcs.lat || "NAV"; S.afcs.fd = true;
  setStatus("Direct-to " + id + " active" +
    (w ? " " + distNm(m, w).toFixed(1) + "NM" :
     " (not in FAA subset — demo leg)") + ".");
  perspRender(); return true;
}
function perspDtoCancel() {
  S.sim.dto = null; S.nav.dtoFrom = null;
  setStatus("Direct-to cancelled.");
  perspRender(); return true;
}
// Guidance: desired course + cross-track from real leg geometry.
// Returns {dest, dtk, dis, xtk, eteMin} or null.
function navGuidance(force) {
  const m = S.sim;
  const hold = S.nav.hold;
  if (hold && hold.active && perspWpt(hold.fix)) {
    // Racetrack guidance (candidate): inbound leg on the published
    // course line to the fix, outbound leg parallel offset by the
    // turn direction; part flips in perspSimStep.
    const fix = perspWpt(hold.fix), inb = hold.course;
    const side = hold.turn === "LEFT" ? -1 : 1;
    const off = (hold.mode === "DIST" ? Math.min(hold.len, 4) : 2) * 0.55;
    const pt = (brg, nm) => ({ lat: fix.lat + nm * Math.cos(brg * Math.PI / 180) / 60,
      lon: fix.lon + nm * Math.sin(brg * Math.PI / 180) /
        (60 * Math.cos(fix.lat * Math.PI / 180)) });
    const from = hold.part === "IN" ? pt(inb + 180, 10)
      : pt(inb + 180 + side * 90, off);
    const to = hold.part === "IN" ? fix : pt(inb + side * 90, off);
    const dtk = brgTo(from, to), dis = distNm(m, to);
    const d13 = distNm(from, m) / 3440;
    const xtk = Math.asin(clamp(Math.sin(d13) *
      Math.sin((brgTo(from, m) - dtk) * Math.PI / 180), -1, 1)) * 3440;
    m.crs = Math.round(dtk); m.navXtk = xtk;
    return { dest: hold.fix, dtk: Math.round(dtk), dis, xtk,
      eteMin: m.gs > 20 ? dis / m.gs * 60 : null, hold: hold.part };
  }
  let from = null, to = null;
  if (m.dto && perspWpt(m.dto)) {
    from = S.nav.dtoFrom || { lat: m.lat, lon: m.lon };
    to = perspWpt(m.dto);
  } else if (S.nav.active.length && !S.nav.susp) {
    const i = clamp(S.nav.activeLeg, 0, S.nav.active.length - 1);
    to = perspWpt(S.nav.active[i]);
    from = i > 0 ? perspWpt(S.nav.active[i - 1])
      : { lat: m.lat, lon: m.lon };
    if (!from) from = { lat: m.lat, lon: m.lon };
    // Vectors-to-final: guidance is the extended final course
    // line through the FAF, not the preceding approach leg. Past
    // the FAF the final leg guides to the runway threshold on
    // the final course, not to the airport reference point.
    const apr = aprInfo();
    if (apr && !S.nav.missed && i === apr.mapIdx && apr.rw &&
        perspWpt(apr.faf)) {
      from = perspWpt(apr.faf);
      to = { id: apr.apt, lat: apr.rw[0], lon: apr.rw[1] };
    }
    if (S.nav.vtf && apr && i === apr.fafIdx && to &&
        apr.finalTrue !== null)
      from = { lat: to.lat - 15 * Math.cos(apr.finalTrue * D2R) / 60,
        lon: to.lon - 15 * Math.sin(apr.finalTrue * D2R) /
          (60 * Math.cos(to.lat * D2R)) };
  }
  if (!to) return null;
  const dtk = brgTo(from, to);
  const dis = distNm(m, to);
  // Cross-track: perpendicular distance from leg line (NM, +right).
  const d13 = distNm(from, m) / 3440;
  const th13 = brgTo(from, m) * Math.PI / 180;
  const th12 = dtk * Math.PI / 180;
  let xtk = Math.asin(clamp(Math.sin(d13) *
    Math.sin(th13 - th12), -1, 1)) * 3440;
  if (S.nav.atkOfs) xtk -= S.nav.atkOfs;
  m.crs = Math.round(dtk);
  m.navXtk = xtk;
  return { dest: to.id, dtk: Math.round(dtk), dis, xtk,
    eteMin: m.gs > 20 ? dis / m.gs * 60 : null };
}
function navSequence() {
  // Sequence active leg when close to / abeam the destination. At
  // the missed approach point sequencing suspends (SUSP) until the
  // pilot activates the missed approach [guide: missed waits];
  // at the missed holding fix the published hold becomes active.
  const m = S.sim;
  if (m.dto || S.nav.susp || !S.nav.active.length) return false;
  const i = S.nav.activeLeg;
  const to = perspWpt(S.nav.active[i]);
  if (!to) return false;
  const dis = distNm(m, to);
  const brg = brgTo(m, to);
  const abeam = Math.abs(angDiff(brg, m.crs)) > 100;
  const reached = dis < 0.6 || (dis < 2 && abeam);
  const apr = S.nav.proc.APR;
  if (reached && apr && !S.nav.missed && S.nav.active[i] === apr.apt &&
      i >= S.nav.active.indexOf(apr.faf)) {
    S.nav.susp = true;
    setStatus("SUSP at missed approach point — GA / activate missed.");
    return true;
  }
  if (reached && S.nav.missed && S.nav.hold && !S.nav.hold.active &&
      S.nav.active[i] === S.nav.hold.fix) {
    S.nav.hold.active = true; S.nav.hold.part = "OUT";
    S.nav.susp = true;
    setStatus("Holding at " + S.nav.hold.fix + " (published missed hold, candidate steering).");
    return true;
  }
  if (i >= S.nav.active.length - 1) return false;
  if (reached) {
    S.nav.activeLeg = i + 1;
    setStatus("Sequenced -> " + S.nav.active[S.nav.activeLeg] + ".");
    return true;
  }
  return false;
}
// The loaded approach, classified for AFCS/CDI purposes. RNAV rows
// of a runway with an ILS carry that ILS frequency in CIFP; it is
// not this approach's frequency (legacy procApply rule).
function aprInfo() {
  const apr = S.nav.proc.APR;
  if (!apr) return null;
  const cifp = apr.cifp || "";
  const isLoc = /^[IL]/.test(cifp), isIls = /^I/.test(cifp);
  const vert = isIls ? "GS"
    : ["LPV", "L/VNAV"].includes(apr.level) ? "GP" : null;
  const faf = perspWpt(apr.faf), apt = perspWpt(apr.apt);
  const finalCrs = apr.crs != null ? apr.crs
    : faf && apt ? brgTo(faf, apt) : null;
  // CIFP crs is magnetic; sim geometry/headings are true, so
  // steering/capture/deviation use the FAF->threshold bearing.
  const finalTrue = faf && apr.rw
    ? brgTo(faf, { lat: apr.rw[0], lon: apr.rw[1] })
    : faf && apt ? brgTo(faf, apt) : finalCrs;
  return { ...apr, isLoc, isIls, vert, finalCrs, finalTrue,
    fafIdx: S.nav.active.indexOf(apr.faf),
    mapIdx: S.nav.active.lastIndexOf(apr.apt) };
}
// Glidepath/glideslope profile altitude here: TCH altitude plus
// the published angle over distance to the threshold [CIFP gp].
function aprProfileAlt() {
  const apr = aprInfo();
  if (!apr || !apr.rw) return null;
  const [tchAlt, ang] = apr.gp || [apr.rw[2] + 50, 3.0];
  const dis = distNm(S.sim, { lat: apr.rw[0], lon: apr.rw[1] });
  return tchAlt + Math.tan(ang * Math.PI / 180) * dis * 6076;
}
// First upcoming FPL ALT constraint at/after the active leg
// (legacy vnvConstraint): published restrictions pre-populated
// from CIFP designate the VNV target when none was set manually.
function perspVnvConstraint() {
  const ids = S.nav.active;
  for (let i = clamp(S.nav.activeLeg, 0, ids.length); i < ids.length; i++)
    if (S.nav.legAlt[ids[i]] != null && perspWpt(ids[i]))
      return { id: ids[i], alt: S.nav.legAlt[ids[i]],
               desc: (S.nav.legAltDesc || {})[ids[i]] ?? null, idx: i };
  return null;
}
// VNV profile: TOD distance / VS required / vertical deviation.
function vnvCalc() {
  const v = S.nav.vnv;
  const con = (!v.wpt || v.alt === null) ? perspVnvConstraint() : null;
  const wptId = con ? con.id : v.wpt, alt = con ? con.alt : v.alt;
  if (!wptId || alt === null || !perspWpt(wptId)) return null;
  const w = perspWpt(wptId);
  const dis = Math.max(0, distNm(S.sim, w) - (con ? 0 : v.offset || 0));
  const drop = S.sim.alt - alt;
  const gradFtNm = Math.tan(v.fpa * Math.PI / 180) * 6076;
  const todDis = gradFtNm > 0 ? drop / gradFtNm : null;
  const vsReq = S.sim.gs > 20 ? -gradFtNm * S.sim.gs / 60 : null;
  const profileAlt = alt + dis * gradFtNm;
  const vdev = S.sim.alt - profileAlt;
  const todMin = todDis !== null && S.sim.gs > 20
    ? Math.max(0, (dis - todDis)) / S.sim.gs * 60 : null;
  return { wpt: wptId, alt, dis, todDis, vsReq, vdev,
           todMin, fpa: v.fpa, active: v.active || !!con,
           constraint: !!con };
}
function perspVnvSet(wptId, alt, offset, fpa) {
  const v = S.nav.vnv;
  if (wptId) v.wpt = wptId.toUpperCase();
  if (alt !== undefined && alt !== null) v.alt = alt;
  if (offset !== undefined && offset !== null) v.offset = offset;
  if (fpa) v.fpa = clamp(fpa, 0.5, 6);
  v.active = true;
  setStatus("VNV profile " + v.wpt + " " + v.alt + "FT FPA " +
    v.fpa.toFixed(1) + "° (candidate layout).");
  perspRender(); return vnvCalc();
}
// PROC window over CIFP procedures.
function perspProcOpen(kind, apt) {
  kind = kind || "APR";
  apt = (apt || S.wptSel ||
    S.nav.active[S.nav.active.length - 1] ||
    (perspNearest("APT", 1)[0] || {}).id || "KCDW").toUpperCase();
  S.procWin = { kind, apt, idx: 0, transIdx: 0, stage: "proc" };
  S.popup = "proc";
  const list = perspProcs(apt, kind);
  setStatus("PROC " + kind + " " + apt + ": " + list.length +
    " CIFP procedures — FMS scroll, ENT select (candidate window).");
  perspRender(); return S.procWin;
}
function perspProcCycleKind() {
  if (!S.procWin) return perspProcOpen("APR");
  const kinds = ["APR", "ARR", "DEP"];
  return perspProcOpen(
    kinds[(kinds.indexOf(S.procWin.kind) + 1) % 3], S.procWin.apt);
}
function perspProcLoad(transName) {
  const pw = S.procWin; if (!pw) return false;
  const list = perspProcs(pw.apt, pw.kind);
  const pr = list[pw.idx]; if (!pr) return false;
  const trans = transName ||
    (pr.trans && pr.trans[pw.transIdx]) || null;
  let legs = pr.legs.slice();
  // An approach ends at its runway in the data: the airport here
  if (pw.kind === "APR") legs = legs.filter(id =>
    !/^RW\d/.test(id) && id !== pw.apt).concat(pw.apt);
  if (trans && trans !== "VECTORS" && pr.transLegs &&
      pr.transLegs[trans]) {
    const tl = pr.transLegs[trans];
    // Transition legs lead into the procedure legs; drop overlap.
    legs = tl.concat(legs.filter(id => !tl.includes(id)));
  }
  if (pw.kind === "DEP") {
    S.nav.active = legs.concat(
      S.nav.active.filter(id => !legs.includes(id)));
    S.nav.activeLeg = 0;
  } else {
    const base = S.nav.active.filter(id => !legs.includes(id) &&
      id !== pw.apt);
    S.nav.active = base.concat(legs);
    if (pw.kind === "APR")
      S.nav.activeLeg = Math.max(0, S.nav.active.length - legs.length);
  }
  // Published altitude restrictions pre-populated from CIFP
  // (legacy #77): transition under final under missed (later
  // wins a fix); keyed by fix id like legAlt, so missed fixes
  // carry theirs when perspMissed appends them. A replaced
  // procedure's restrictions are cleared first.
  const prev = S.nav.proc[pw.kind];
  if (prev) [...prev.legs, ...prev.missed].forEach(id => {
    delete S.nav.legAlt[id]; delete S.nav.legAltDesc[id]; });
  const restr = { ...(pr.transAlt && trans ? pr.transAlt[trans] : null),
                  ...(pr.alt || {}), ...(pr.missedAlt || {}) };
  for (const id in restr) {
    if (!legs.includes(id) && !(pr.missed || []).includes(id)) continue;
    S.nav.legAlt[id] = altTarget(restr[id]);
    if (restr[id][0]) S.nav.legAltDesc[id] = restr[id][0];
    else delete S.nav.legAltDesc[id];
  }
  S.nav.proc[pw.kind] = { apt: pw.apt, name: pr.name, trans,
    rwy: pr.rwy, cifp: pr.cifp || null, faf: pr.faf || null,
    level: pr.level || null, gp: pr.gp || null, crs: pr.crs ?? null,
    rw: pr.rw || null, hold: pr.hold || null,
    freq: /^[HPR]/.test(pr.cifp || "") ? null : pr.freq || null,
    missed: (pr.missed || []).slice(), legs };
  if (pw.kind === "APR") {
    S.nav.vtf = false; S.nav.missed = false; S.nav.hold = null;
    const apr = aprInfo();
    if (apr && apr.freq) { // loading a LOC/ILS tunes it [legacy guide p.120]
      const f = +apr.freq, m = S.sim;
      if (Math.abs(m.nav1 - f) >= 0.005) [m.nav1Stby, m.nav1] = [m.nav1, f];
      if (apr.finalTrue != null) m.crs = Math.round(apr.finalTrue);
    }
  }
  S.popup = null; S.procWin = null;
  navGuidance(true);
  setStatus("Loaded " + pw.kind + " " + pr.name +
    (trans ? " via " + trans : "") + " (" + legs.length +
    " legs, CIFP).");
  perspRender(); return true;
}
function perspProcActivate(vtf) {
  const apr = aprInfo();
  if (!apr) { setStatus("No approach loaded."); return false; }
  if (vtf || apr.trans === "VECTORS") return perspVectorToFinal();
  // Activating sequences the approach legs; it does not capture
  // APR -- the pilot arms APR on the GMC when cleared [NXi AFCS].
  S.nav.activeLeg = Math.max(0, S.nav.active.indexOf(apr.legs[0]));
  S.nav.missed = false; S.nav.susp = false; S.nav.vtf = false;
  S.nav.hold = null; S.cdi = "GPS";
  navGuidance(true);
  setStatus("Approach active: " + apr.name + " (candidate).");
  perspRender(); return true;
}
function perspVectorToFinal() {
  const apr = aprInfo();
  if (!apr || apr.fafIdx < 0) { setStatus("No approach loaded."); return false; }
  // Final approach course leg becomes active (guidance on the
  // extended final, not direct-to the FAF). Activating VTF with
  // APR active reverts the FD to roll hold [NXi guide AFCS].
  if (S.afcs.lat === "APR") {
    S.afcs.lat = null; S.afcs.armed = null; S.afcs.vertArmed = null;
    if (["GS", "GP"].includes(S.afcs.vert)) S.afcs.vert = null;
  }
  S.nav.activeLeg = apr.fafIdx;
  S.nav.missed = false; S.nav.susp = false; S.nav.vtf = true;
  S.nav.hold = null; S.sim.dto = null;
  if (apr.isLoc && apr.freq) { // VTF puts LOC on the CDI [legacy guide p.63]
    const f = +apr.freq, m = S.sim;
    if (Math.abs(m.nav1 - f) >= 0.005) [m.nav1Stby, m.nav1] = [m.nav1, f];
    S.cdi = "VOR1";
    if (apr.finalTrue != null) m.crs = Math.round(apr.finalTrue);
  } else S.cdi = "GPS";
  navGuidance(true);
  setStatus("Vectors-to-final: " + apr.name + " (candidate).");
  perspRender(); return true;
}
function perspProcRemove(kind) {
  kind = kind || "APR";
  const pr = S.nav.proc[kind];
  if (!pr) return false;
  S.nav.active = S.nav.active.filter(id => !pr.legs.includes(id));
  [...pr.legs, ...pr.missed].forEach(id => {
    delete S.nav.legAlt[id]; delete S.nav.legAltDesc[id]; });
  S.nav.proc[kind] = null;
  if (kind === "APR") { S.nav.vtf = false; S.nav.hold = null;
    S.afcs.armed = null; S.afcs.vertArmed = null; }
  S.nav.activeLeg = clamp(S.nav.activeLeg, 0,
    Math.max(0, S.nav.active.length - 1));
  setStatus("Removed " + kind + " " + pr.name + ".");
  perspRender(); return true;
}
function perspMissed() {
  // GA button: AP disconnects, FD gives TO/GA guidance, missed
  // approach activates [NXi AFCS; annunciation candidate].
  const apr = aprInfo();
  if (!apr || !apr.missed.length) {
    setStatus("No missed-approach legs loaded."); return false; }
  S.nav.missed = true; S.nav.susp = false; S.nav.vtf = false;
  apr.missed.forEach(id => {
    if (!S.nav.active.includes(id)) S.nav.active.push(id); });
  S.nav.activeLeg = S.nav.active.indexOf(apr.missed[0]);
  S.nav.hold = apr.hold ? { ...apr.hold, active: false, part: "OUT" } : null;
  S.cdi = "GPS";
  Object.assign(S.afcs, { ap: false, fd: true, lat: "NAV",
    vert: "TOGA", armed: null, vertArmed: null });
  navGuidance(true);
  setStatus("Missed approach -> " + apr.missed.join(" ") +
    " (GA: AP off, FD TO/GA candidate).");
  perspRender(); return true;
}
const perspGoAround = perspMissed;
function perspNewUserWpt(id) {
  id = (id || "").toUpperCase().trim() ||
    ("USR" + String(S.userWpts.length + 1).padStart(2, "0"));
  const w = { id, name: "User waypoint", lat: S.sim.lat,
    lon: S.sim.lon, kind: "USER", freq: null };
  const ex = S.userWpts.findIndex(x => x.id === id);
  if (ex >= 0) S.userWpts[ex] = w; else S.userWpts.push(w);
  setStatus("User waypoint " + id + " stored at present position.");
  perspRender(); return w;
}

// ---- Slice 28: radio / nav tuning ----
// COM/NAV 1+2 active/standby via bezel knobs (push 1-2 selects),
// GCU COM/NAV/CRS/XPDR + MULTI knob, GCU numeric frequency/code
// entry, flip-flop; CDI GPS/VOR1/VOR2 (+LOC on loaded approach
// freq) driving HSI deviation/TO-FROM; OBS suspends sequencing;
// DME window (NAV1/NAV2/GPS); bearing pointers NAV1/NAV2/GPS/OFF;
// XPDR mode/code/ident/VFR/EMERG (VFR 1200 / EMERG 7700 are
// candidate values — not in capture/manual excerpts, labelled).
const radioFreqKey = (kind, sel, stby) =>
  kind.toLowerCase() + sel + (stby ? "Stby" : "");
function perspTune(kind, dir, coarse) {
  const m = S.sim;
  const sel = kind === "COM" ? S.radio.comSel : S.radio.navSel;
  const key = radioFreqKey(kind, sel, true);
  const bands = { COM: [118, 136.975], NAV: [108, 117.95] };
  const step = coarse ? 1 : 0.025;
  const [lo, hi] = bands[kind];
  m[key] = clamp(Math.round((m[key] + dir * step) * 1000) / 1000, lo, hi);
  setStatus(kind + sel + " standby " + fmtFreq(m[key]) +
    " (flip-flop to swap).");
  perspRender(); return m[key];
}
function perspFlipFlop(kind) {
  const m = S.sim;
  kind = kind || (m.tuneTarget === "NAV" ? "NAV" : "COM");
  const sel = kind === "COM" ? S.radio.comSel : S.radio.navSel;
  const a = radioFreqKey(kind, sel, false);
  const b = radioFreqKey(kind, sel, true);
  [m[a], m[b]] = [m[b], m[a]];
  setStatus(kind + sel + " flip-flop: active " + fmtFreq(m[a]) + ".");
  perspRender(); return m[a];
}
function perspSelectRadio(kind) {
  // GCU COM/NAV: select for MULTI knob; repeat press toggles 1/2.
  const m = S.sim;
  if (m.tuneTarget === kind) {
    if (kind === "COM") S.radio.comSel = S.radio.comSel === 1 ? 2 : 1;
    else S.radio.navSel = S.radio.navSel === 1 ? 2 : 1;
  }
  m.tuneTarget = kind;
  const sel = kind === "COM" ? S.radio.comSel : S.radio.navSel;
  setStatus(kind + sel + " selected on GCU MULTI knob — turn to " +
    "tune standby, type digits for direct entry, push flip-flop.");
  perspRender(); return sel;
}
function perspFreqEntry(digit) {
  // GCU numeric entry for COM/NAV standby or XPDR code.
  const m = S.sim;
  if (m.tuneTarget === "XPDR") {
    if (!/^[0-7]$/.test(digit)) return false;
    S.radio.freqEntry = (S.radio.freqEntry + digit).slice(-4);
    if (S.radio.freqEntry.length === 4) {
      S.xpdrCode = S.radio.freqEntry; S.radio.freqEntry = "";
      setStatus("XPDR code " + S.xpdrCode + ".");
    } else setStatus("XPDR code entry " +
      (S.radio.freqEntry + "____").slice(0, 4));
    perspRender(); return true;
  }
  if (m.tuneTarget !== "COM" && m.tuneTarget !== "NAV") return false;
  if (!/^[0-9.]$/.test(digit)) return false;
  S.radio.freqEntry = (S.radio.freqEntry + digit).slice(0, 7);
  setStatus(m.tuneTarget + " freq entry " + S.radio.freqEntry +
    " — ENT loads standby.");
  perspRender(); return true;
}
function perspFreqEntryCommit() {
  const m = S.sim, raw = S.radio.freqEntry;
  if (!raw) return false;
  let f = parseFloat(raw);
  if (isNaN(f)) return false;
  if (!raw.includes(".") && f > 1000)
    f = f / Math.pow(10, raw.length - 3); // 11570->115.70, 118175->118.175
  const kind = m.tuneTarget;
  const bands = { COM: [118, 136.975], NAV: [108, 117.95] };
  if (!bands[kind]) return false;
  const [lo, hi] = bands[kind];
  if (f < lo || f > hi) {
    setStatus(kind + " freq " + f + " out of band " + lo + "-" + hi + ".");
    return false;
  }
  const sel = kind === "COM" ? S.radio.comSel : S.radio.navSel;
  m[radioFreqKey(kind, sel, true)] = Math.round(f * 1000) / 1000;
  S.radio.freqEntry = "";
  setStatus(kind + sel + " standby " + fmtFreq(f) + " loaded.");
  perspRender(); return true;
}
function perspAutoTune(freq, kind) {
  // NRST/WPT FREQ softkey: load into selected standby.
  const m = S.sim;
  kind = kind || (freq >= 118 ? "COM" : "NAV");
  const sel = kind === "COM" ? S.radio.comSel : S.radio.navSel;
  m[radioFreqKey(kind, sel, true)] = Math.round(freq * 1000) / 1000;
  m.tuneTarget = kind;
  setStatus(kind + sel + " standby auto-tuned " + fmtFreq(freq) +
    " (candidate auto-tune).");
  perspRender(); return true;
}
function navStation(sel) {
  const f = S.sim[radioFreqKey("NAV", sel, false)];
  return perspData().wpts.find(w =>
    (w.kind === "VOR" || w.kind === "NDB") &&
    Math.abs((+w.freq) - f) < 0.005) || null;
}
function cdiInfo() {
  // {source, label, devDeg or xtkNm, toFrom, station, dis}
  const m = S.sim;
  if (S.cdi === "GPS") {
    const g = navGuidance();
    return { source: "GPS", label: "GPS",
      xtk: g ? g.xtk : m.navXtk, dis: g ? g.dis : null,
      dest: g ? g.dest : m.dto, obs: S.radio.obs };
  }
  const sel = S.cdi === "VOR2" ? 2 : 1;
  const f = m[radioFreqKey("NAV", sel, false)];
  const apr = aprInfo();
  const isLoc = apr && apr.isLoc && apr.freq &&
    Math.abs(+apr.freq - f) < 0.005;
  if (isLoc && apr.rw) {
    // Localizer deviation: cross-track from the final course line
    // as an angle at the threshold (full scale ~2.5 deg).
    const thr = { lat: apr.rw[0], lon: apr.rw[1] };
    const dis = Math.max(distNm(m, thr), 0.5);
    const xtk = Math.sin(angDiff(brgTo(thr, m),
      apr.finalTrue + 180) * Math.PI / 180) * dis;
    const dev = Math.atan2(xtk, dis) * 180 / Math.PI;
    return { source: S.cdi, label: "LOC",
      devDeg: clamp(dev, -2.5, 2.5), rawDev: dev, toFrom: "TO",
      station: null, dis, xtk, freq: f };
  }
  const stn = navStation(sel);
  if (!stn) return { source: S.cdi, label: isLoc ? "LOC" : S.cdi,
    devDeg: null, station: null, dis: null, freq: f };
  const brg = brgTo(m, stn);
  const radial = wrap360(brg + 180);
  let dev = angDiff(radial, m.crs);
  let toFrom = "FROM";
  if (Math.abs(dev) > 90) { dev = angDiff(radial + 180, m.crs);
    toFrom = "TO"; }
  return { source: S.cdi, label: isLoc ? "LOC" : S.cdi,
    devDeg: clamp(dev, -10, 10), rawDev: dev, toFrom,
    station: stn, dis: distNm(m, stn), brg, freq: f };
}
function perspCycleCdi() {
  const order = ["GPS", "VOR1", "VOR2"];
  S.cdi = order[(order.indexOf(S.cdi) + 1) % 3];
  const info = cdiInfo();
  setStatus("CDI source " + S.cdi +
    (info.station ? " (" + info.station.id + " " +
      fmtFreq(info.freq) + ")" : S.cdi === "GPS" ? "" :
      " — no station tuned in FAA subset") + ".");
  perspRender(); return S.cdi;
}
function perspToggleObs() {
  if (S.cdi !== "GPS" || (!S.nav.active.length && !S.sim.dto)) {
    setStatus("OBS greyed — needs GPS CDI with active leg/direct-to.");
    return false;
  }
  S.radio.obs = !S.radio.obs;
  S.nav.susp = S.radio.obs;
  if (S.radio.obs) S.sim.crs = Math.round(S.sim.hdg);
  setStatus(S.radio.obs
    ? "OBS on — sequencing suspended, CRS knob sets OBS course (candidate)."
    : "OBS off — sequencing resumed.");
  perspRender(); return S.radio.obs;
}
function dmeInfo() {
  const src = S.radio.dmeSrc;
  if (src === "GPS") {
    const g = navGuidance();
    return { src, id: g ? g.dest : "----",
      dis: g ? g.dis : null,
      gs: S.sim.gs, ttsMin: g && g.eteMin !== null ? g.eteMin : null };
  }
  const sel = src === "NAV2" ? 2 : 1;
  const stn = navStation(sel);
  const f = S.sim[radioFreqKey("NAV", sel, false)];
  if (!stn) return { src, id: "----", dis: null, freq: f,
    gs: S.sim.gs, ttsMin: null };
  const dis = distNm(S.sim, stn);
  // Closing speed along bearing to station.
  const closing = S.sim.gs *
    Math.cos(angDiff(brgTo(S.sim, stn), S.sim.trk) * Math.PI / 180);
  return { src, id: stn.id, dis, freq: f, gs: Math.round(closing),
    ttsMin: closing > 20 ? dis / closing * 60 : null };
}
function bearingInfo(src) {
  if (src === "OFF") return null;
  if (src === "GPS") {
    const g = navGuidance();
    if (!g) return { src, id: "----", brg: null, dis: null };
    const w = perspWpt(g.dest);
    return { src, id: g.dest, brg: w ? Math.round(brgTo(S.sim, w)) : null,
      dis: g.dis };
  }
  const sel = src === "NAV2" ? 2 : 1;
  const stn = navStation(sel);
  const f = S.sim[radioFreqKey("NAV", sel, false)];
  if (!stn) return { src, id: "----", brg: null, dis: null, freq: f };
  return { src, id: stn.id, brg: Math.round(brgTo(S.sim, stn)),
    dis: distNm(S.sim, stn), freq: f };
}
function perspCycleBearing(which) {
  const order = ["NAV1", "NAV2", "GPS", "OFF"];
  const key = which === 2 ? "bearing2" : "bearing1";
  S[key] = order[(order.indexOf(S[key]) + 1) % order.length];
  setStatus("Bearing" + which + " source " + S[key] +
    " (GPS/OFF candidate — manual-only).");
  perspRender(); return S[key];
}
function perspXpdr(code, mode) {
  if (code) S.xpdrCode = code;
  if (mode) S.xpdrMode = mode;
  setStatus("XPDR " + S.xpdrCode + " " + S.xpdrMode + ".");
  perspRender(); return S.xpdrCode;
}
// ---- Slice 18 demo flight dynamics + control coupling ----
// Slice 24 dynamics depth: plausible trainer demo model (not
// flight-model fidelity, no captured thresholds): state starts at
// the captured ground state; perspSimStart()/perspScenario() put
// the demo airborne. Yoke/rudder/trim axes, engine spool lag,
// energy (thrust-drag-gravity), coordinated turn + slip, wind
// vector (TAS->GS/track), standard-rate AP bank limits, FD vs AP
// coupling (FD alone never flies the aircraft), ESP roll/pitch
// protection, AOA/stall, fuel burn/quantity, live traffic and
// map pan/range. ESP/AOA/stall thresholds and annunciation
// layout are CANDIDATE (uncaptured) and labelled as such.
const SIM_CAND = { // candidate demo thresholds, not captured
  espRoll: 40, espPitchHi: 25, espPitchLo: -20,
  aoaWarnPct: 78, aoaStallPct: 100, vStall: 60, fieldElev: 1087 };
const SIM0 = () => ({
  running: false, t: 0, scenario: null, onGround: true,
  hdg: 355, pitch: 0, roll: 0, pitchRate: 0, rollRate: 0, yawRate: 0,
  ias: 0, tas: 0, gs: 0, trk: 355, alt: 1100, vs: 0, gamma: 0,
  throttle: 0.67, mixture: 1, mixEff: 1, egtMix: 1, power: 0.67, ff: 10.0, // levers vs spooled power; Cirrus: black throttle + red mixture, prop governed with throttle (no blue lever)
  engOilF: 169, engOilPsi: 58, engCht: 348, engEgt: 1350,
  fuelUsed: 7.6, fuelL: 24.8, fuelR: 23.6,
  hdgBug: 355, altSel: 4500, vsSel: 0, flcIas: 110, navXtk: 0,
  crs: 355, baroIn: 29.92, oatC: 13, rangeNm: 7.5, vol: 0.6, // OAT as displayed (13C)
  lat: 38.8308, lon: -94.8915, // KIXD demo position (capture)
  posE: 0, posN: 0, mapPan: false, panE: 0, panN: 0,
  windDir: 270, windKt: 0,
  fdPitch: 0, fdRoll: 0, manPitch: 0, manRoll: 0, apPitchHold: 0,
  yokePitch: 0, yokeRoll: 0, rudder: 0, trimPitch: 0, trimRoll: 0,
  turnRate: 0, slip: 0, beta: 0, loadFactor: 1,
  aoaPct: 0, stallWarn: false, stall: false,
  espRoll: false, espPitch: false, espActive: false,
  com1: 136.975, com1Stby: 118.175, com2: 136.975, com2Stby: 118.0,
  nav1: 117.95, nav1Stby: 108.10, nav2: 117.95, nav2Stby: 108.0,
  tuneTarget: "COM", entry: "", entryKind: null, dto: null,
  traffic: [{ dx: 2.1, dy: 3.4, dh: 120, spd: 110, vs: 0, alt: 5200 },
            { dx: -3.8, dy: 1.2, dh: 250, spd: 95, vs: -300, alt: 3800 },
            { dx: 0.6, dy: -4.5, dh: 20, spd: 140, vs: 400, alt: 6100 }],
});
S.sim = SIM0();

// ---- Slice 26: real FAA data wiring (shared legacy modules) ----
// app/data-faa.js (FAA CIFP/NASR, cycle in FAA_META), data-map.js
// (Natural Earth + CIFP airspace), charts-data.js (FAA d-TPP) and
// wx.js (IEM/NOAA/Open-Meteo live + labelled SAMPLE) are the
// SAME modules the legacy app loads; build-perspective inlines them
// ahead of this file. All are public-domain / attributed sources
// (see perspective.html footer). Static cycle may be stale (Guy OK).
// Absent data (unit tests / stripped build) = captured placeholder
// symbology, never invented data. The captured demo position KIXD
// is outside the KCDW-region subset: real symbology appears when
// ownship is inside coverage (perspGoDataArea / DTO / FPL), and
// pages label the outside-coverage state instead of faking it.
const perspData = () => ({
  meta: typeof FAA_META !== "undefined" ? FAA_META : null,
  wpts: typeof FAA_WPTS !== "undefined" ? FAA_WPTS : [],
  procs: typeof FAA_PROCDB !== "undefined" ? FAA_PROCDB : {},
  map: typeof MAP_DATA !== "undefined" ? MAP_DATA : null,
  charts: typeof CHARTS !== "undefined" ? CHARTS : {},
  chartMeta: typeof CHART_META !== "undefined" ? CHART_META : null,
  chartImgs: typeof CHART_IMGS !== "undefined" ? CHART_IMGS : {},
  wx: typeof WX !== "undefined" ? WX : null,
});
const perspHasData = () => perspData().wpts.length > 50;
function perspInCoverage(lat, lon) {
  const d = perspData(); if (!d.map || !perspHasData()) return false;
  const b = d.map.meta.bbox;
  lat = lat === undefined ? S.sim.lat : lat;
  lon = lon === undefined ? S.sim.lon : lon;
  return lon >= b[0] && lat >= b[1] && lon <= b[2] && lat <= b[3];
}
const perspWpt = id => {
  if (!id) return null;
  const u = S.userWpts.find(w => w.id === id);
  return u || perspData().wpts.find(w => w.id === id) || null;
};
// Names wx.js expects from the legacy state module (same maths).
const distNm = (a, b) => { const R = 3440,
  dLa = (b.lat - a.lat) * Math.PI / 180,
  dLo = (b.lon - a.lon) * Math.PI / 180,
  h = Math.sin(dLa / 2) ** 2 + Math.cos(a.lat * Math.PI / 180) *
      Math.cos(b.lat * Math.PI / 180) * Math.sin(dLo / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h)); };
const brgTo = (a, b) => { const dLo = (b.lon - a.lon) * Math.PI / 180,
  l1 = a.lat * Math.PI / 180, l2 = b.lat * Math.PI / 180;
  return ((Math.atan2(Math.sin(dLo) * Math.cos(l2),
    Math.cos(l1) * Math.sin(l2) - Math.sin(l1) * Math.cos(l2) *
    Math.cos(dLo)) * 180 / Math.PI) + 360) % 360; };
const wpt = id => perspWpt(id);
// wx.js reads legacy S.lat/lon/tas/fpl/mfd/altBug at call time;
// delegate those onto Perspective state so wx.js runs unmodified.
Object.defineProperties(S, {
  lat: { get: () => S.sim.lat }, lon: { get: () => S.sim.lon },
  tas: { get: () => S.sim.tas }, altBug: { get: () => S.sim.altSel },
  fpl: { get: () => S.nav.active },
  mfd: { get: () => ({ legAlt: S.nav.legAlt || {} }) },
  // wx.js legWind reads S.magvar; without this it returned NaN
  // head/crosswind from Perspective (unification audit Dec 28).
  magvar: { get: () => PERSP_MAGVAR },
});
function perspNearest(kind, limit) {
  const o = { lat: S.sim.lat, lon: S.sim.lon };
  return perspData().wpts.concat(S.userWpts)
    .filter(w => !kind || w.kind === kind)
    .map(w => ({ ...w, dist: distNm(o, w), brg: Math.round(brgTo(o, w)) }))
    .sort((a, b) => a.dist - b.dist).slice(0, limit || 8);
}
function perspSearch(q, limit) {
  q = (q || "").toUpperCase().trim(); if (!q) return [];
  const all = perspData().wpts.concat(S.userWpts);
  const exact = all.filter(w => w.id === q);
  const pre = all.filter(w => w.id !== q && w.id.startsWith(q));
  const name = all.filter(w => !w.id.startsWith(q) &&
    (w.name || "").toUpperCase().includes(q));
  return exact.concat(pre, name).slice(0, limit || 8);
}
function perspProcs(apt, kind) {
  const d = perspData().procs[apt];
  return d ? (d[kind || "APR"] || []) : [];
}
// Full published frequency list (NASR FRQ freqs[]): ATIS/CLNC
// DEL/Ground/Tower/Approach/Departure/CTAF/UNICOM in data order,
// fallback to the single tower/CTAF freq, plus ILS/LOC approach
// freqs not already listed (legacy aptFreqRows). Cap 8.
function perspFreqRows(w) {
  if (!w) return [];
  const rows = (w.freqs || []).map(f => [f[0], String(f[1])]);
  if (!rows.length && w.freq)
    rows.push([w.towered ? "Tower" : "CTAF", String(w.freq)]);
  const seen = new Set(rows.map(r => r[1]));
  for (const a of perspProcs(w.id, "APR"))
    if (a.freq && !seen.has(String(a.freq))) {
      seen.add(String(a.freq));
      rows.push([a.name.replace(/ RWY .*$/, ""), String(a.freq)]);
    }
  return rows.slice(0, 8);
}
function perspCharts(apt, tab) {
  const list = perspData().charts[apt] || [];
  return tab ? list.filter(ch => ch.tab === tab) : list;
}
function perspSetPosition(lat, lon, label) {
  const m = S.sim;
  m.lat = lat; m.lon = lon; m.posE = 0; m.posN = 0;
  m.panE = 0; m.panN = 0; m.mapPan = false; m.navXtk = 0;
  setStatus(label || ("Position " + lat.toFixed(4) + ", " + lon.toFixed(4)));
  perspRender(); return true;
}
// Reposition the demo into the FAA data region (KCDW) airborne.
function perspGoDataArea() {
  const apt = perspWpt("KCDW");
  if (!apt) { setStatus("FAA data module not loaded."); return false; }
  const m = S.sim;
  perspSetPosition(apt.lat - 0.06, apt.lon - 0.08, null);
  Object.assign(m, { running: true, onGround: false, alt: 3500,
    ias: 118, pitch: 0, roll: 0, vs: 0, hdg: 45, hdgBug: 45,
    crs: 45, altSel: 4500, scenario: m.scenario || "data" });
  if (!m.windKt) { m.windDir = 270; m.windKt = 12; }
  simAirData(m); perspWxStart();
  setStatus("FAA data area: airborne SW of KCDW (cycle " +
    (perspData().meta ? perspData().meta.cycle : "?") +
    ", static/stale OK, training only).");
  perspRender(); return true;
}
function perspWxStart() {
  if (typeof wxStartLive === "function") wxStartLive();
}
// Local tangent-plane offsets (NM east/north of ownship).
const perspOffsetNm = (lat, lon) => [
  (lon - S.sim.lon) * 60 * Math.cos(S.sim.lat * Math.PI / 180),
  (lat - S.sim.lat) * 60];
const wrap360 = d => ((d % 360) + 360) % 360;
const angDiff = (a, b) => ((a - b + 540) % 360) - 180;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const D2R = Math.PI / 180;
function seedFuel(remGal) {
  const af = PERSP.airframes[perspAirframe], m = S.sim;
  const cap = af.fuelGal || 56;
  const rem = clamp(remGal === undefined
    ? cap - (af.eis.used === null ? cap * 0.25 : af.eis.used) : remGal,
    0, cap);
  m.fuelUsed = +(cap - rem).toFixed(2);
  m.fuelL = +(rem * 0.51).toFixed(2); m.fuelR = +(rem - m.fuelL).toFixed(2);
}
function simAirData(m) {
  // TAS from IAS + density ratio; GS/track = air vector
  // (heading x TAS) + wind vector (FROM windDir).
  m.tas = m.onGround ? m.ias : m.ias / Math.sqrt(Math.max(perspDensityRatio(m), 0.2)); // TAS = IAS / sqrt(sigma)
  if (m.onGround) { m.gs = m.ias; m.trk = m.hdg; return m; }
  const hr = m.hdg * D2R, wr = (m.windDir + 180) * D2R;
  const ve = Math.sin(hr) * m.tas + Math.sin(wr) * m.windKt;
  const vn = Math.cos(hr) * m.tas + Math.cos(wr) * m.windKt;
  m.gs = Math.hypot(ve, vn);
  m.trk = m.gs > 1 ? wrap360(Math.atan2(ve, vn) / D2R) : m.hdg;
  return m;
}
const stdBank = tas => Math.atan(3 * Math.max(tas, 60) / 1091) / D2R;
// Slice 25 AFCS annunciation model. Manual-proven (Fig 7-2 p391,
// Tables 7-1..7-5): lateral left / AP centre / vertical right,
// armed white, active green, mode reference beside the active
// annunciation, armed->active flashes 10 s, defaults ROL/PIT,
// ALTS auto-armed capture, NAV annunciates GPS/VOR/LOC, APR
// annunciates GPS/VAPP/LOC with GP (SBAS) or GS (ILS) armed,
// VNV = VPTH + ALTV. Exact strings for APR/VNV/LVL, cell
// boundaries and ESP/MINSPD/MAXSPD form are candidate (no
// engaged capture) and labelled as such.
// Slice 29: HSI variant geometry proven (std 460,582/r146;
 // arc/ovrly 460,641/r175, arc inner 75); mode selection is
// capture-only, so HSI Map/Trfc -> arc is a labelled candidate.
function hsiVariant() {
  const v = PERSP.guest.hsiVariants;
  return (S.layout === "HSI Map" || S.layout === "HSI Trfc")
    ? { ...v.arc, name: "arc", candidate: true }
    : { ...v.std, name: "std", candidate: false };
}
// Manual AFCS reference clamps/steps (proven ranges; annunciation
// text/layout remain candidate until engaged capture).
function afcsClamp(kind, v) {
  const L = PERSP.afcsLimits;
  if (kind === "pit") return clamp(Math.round(v / L.pitStep) * L.pitStep, L.pit[0], L.pit[1]);
  if (kind === "vs") return clamp(Math.round(v / L.vsStep) * L.vsStep, L.vs[0], L.vs[1]);
  if (kind === "flc") return clamp(Math.round(v / L.flcStep) * L.flcStep, L.flc[0], L.flc[1]);
  if (kind === "roll") return clamp(v, -L.rollDeg, L.rollDeg);
  return v;
}
// Atlas advance fit: proven advance-sum widths vs softkey pitch.
function advanceFit(label) {
  const w = PERSP.advanceFit.widths[label];
  return w === undefined ? null
    : { label, width: w, pitch: PERSP.advanceFit.pitch,
        fits: w <= PERSP.advanceFit.pitch };
}
// PFD slot 1 is blank (proven); Engine/System row access path is
// capture-only (reversionary candidate). This opener keeps the
// proven SR22T row reachable in the demo without inventing a key.
function perspOpenEngine() {
  if (perspAirframe === "SR22T") goRow("engineT");
  else if (perspAirframe === "SR20") S.engineWindow = !S.engineWindow;
  else { goRow("engineT");
    setStatus("SR22 Engine/System row is an inferred candidate (= SR22T), not captured."); }
  perspRender(); return true;
}
function afcsAnnunciations(nowMs) {
  const a = S.afcs, m = S.sim, armed = [];
  const navSrc = S.cdi === "GPS" ? "GPS" : "VOR";
  let lat = null, vert = null;
  if (a.lat === "LVL") lat = { text: "LVL", state: "active" };
  else if (a.lat === "HDG")
    lat = { text: "HDG", ref: ang3(m.hdgBug), state: "active" };
  else if (a.lat === "NAV") lat = { text: navSrc, state: "active" };
  else if (a.lat === "APR")
    lat = { text: S.cdi === "GPS" ? "GPS" : "LOC", state: "active" };
  else if (a.fd || a.ap) lat = { text: "ROL", state: "active" };
  // APR armed (not captured): GPS/LOC + the approach's GS/GP (none
  // on LNAV/LP/LOC-only) annunciate white armed; the coupled
  // lateral mode stays active green (legacy APR arming, p.465).
  if (a.armed && a.lat !== "APR") armed.push(a.armed);
  if (a.vertArmed && !["GS", "GP"].includes(a.vert))
    armed.push(a.vertArmed);
  const towardSel = Math.sign(m.altSel - m.alt) === Math.sign(m.vs) && m.vs !== 0;
  if (a.vert === "LVL") vert = { text: "LVL", state: "active" };
  else if (a.vert === "ALT")
    vert = { text: "ALT", ref: String(m.altSel), state: "active" };
  else if (a.vert === "VS") {
    vert = { text: "VS", ref: (m.vsSel > 0 ? "+" : "") + m.vsSel, state: "active" };
    if (towardSel) armed.push("ALTS");
  } else if (a.vert === "FLC") {
    vert = { text: "FLC", ref: String(m.flcIas), state: "active" };
    if (towardSel) armed.push("ALTS");
  } else if (a.vert === "VNV") {
    vert = { text: "VPTH", state: "active" }; armed.push("ALTV");
  } else if (["GS", "GP", "TOGA"].includes(a.vert))
    vert = { text: a.vert === "TOGA" ? "TO/GA" : a.vert, state: "active" };
  else if (a.vertArmed)
    vert = { text: a.vertArmed, state: "armed" };
  else if (a.fd || a.ap) vert = { text: "PIT", state: "active" };
  const now = nowMs === undefined ? Date.now() : nowMs;
  return { lat, vert, centre: a.ap ? "AP" : a.fd ? "FD" : null,
           armed, flash: now < (a.flashUntil || 0),
           // State model (manual): armed white / active green,
           // reference beside active, 10 s armed->active flash,
           // data-loss reversion flashes yellow (form candidate).
           armedColor: "#fff", activeColor: GRN,
           reversion: a.reversion ? { color: "#ff0", flashing: true,
                                      candidate: true } : null,
           esp: { minAgl: PERSP.afcsLimits.espMinAgl,
                  active: !!m.espActive, candidate: true },
           hypoxia: PERSP.afcsLimits.hypoxia,
           candidate: true, limits: PERSP.afcsLimits };
}
function simAnnunciations() {
  const m = S.sim, ann = afcsAnnunciations();
  return { lat: ann.lat && ann.lat.text, vert: ann.vert && ann.vert.text,
           ap: S.afcs.ap, fd: S.afcs.fd, armed: ann.armed,
           esp: m.espActive, stall: m.stall, stallWarn: m.stallWarn,
           candidate: true }; // layout/thresholds uncaptured
}
function perspYokeInput(inp) {
  const m = S.sim;
  if (inp.roll !== undefined) m.yokeRoll = clamp(inp.roll, -1, 1);
  if (inp.pitch !== undefined) m.yokePitch = clamp(inp.pitch, -1, 1);
  if (inp.rudder !== undefined) m.rudder = clamp(inp.rudder, -1, 1);
  m.manRoll = m.trimRoll + m.yokeRoll * 40;
  m.manPitch = m.trimPitch + m.yokePitch * 14;
  perspRender(); return true;
}
function perspSetThrottle(v) {
  S.sim.throttle = clamp(v, 0, 1); perspRender(); return S.sim.throttle;
}
function perspSetMixture(v) {
  S.sim.mixture = clamp(v, 0, 1); perspRender(); return S.sim.mixture;
}
// Red lever, same shape as legacy (state.js mixModel): best power
// rich of peak EGT, roughness lean of peak, idle cutoff stops the
// engine well before the lever reaches 0 (mixCutoff). Lever
// fractions synthetic [U]; altitude makes the same position richer.
const perspEng = () => PERSP.airframes[perspAirframe].eng;
const perspCurve = (pts, x) => { if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) {
    const [a, av] = pts[i - 1], [b, bv] = pts[i];
    return av + (bv - av) * (x - a) / (b - a); }
  return pts[pts.length - 1][1]; };
function perspMixModel() { const c = perspEng(), m = S.sim;
  const r = clamp(m.mixEff ?? m.mixture ?? 1, 0, 1) * (1 + Math.max(0, m.alt) / 25000);
  const pk = c.mixPeak;
  return { r, stopped: r <= c.mixCutoff,
    rough: r > c.mixCutoff && r < c.mixRough && m.throttle > 0.15,
    power: perspCurve([[c.mixCutoff,0],[c.mixRough,0.55],[pk-0.08,0.88],
      [pk,0.96],[pk+0.07,1],[1.15,1],[1.45,0.88]], r),
    ff: perspCurve([[c.mixCutoff,0],[c.mixRough,0.52],[pk,0.80],
      [pk+0.07,0.88],[1,1],[1.4,1.04]], r),
    chtDelta: 28 * Math.exp(-(((r - pk - 0.03) / 0.16) ** 2)) - 14 }; }
const perspMixFf = () => perspMixModel().ff;
const perspMixPower = () => perspMixModel().power;
// Density ratio and wide-open-throttle power available, same
// model as the legacy shell: sigma from ambient pressure and
// OAT, avail = (sigma-k)/(1-k) (Gagg-Ferrar form, k synthetic
// [U] calibrated to the SR20 POH cruise table: 72% at 8000 ft,
// 21.6 inHg, 2700 RPM, 152 KTAS, 11.9 GPH). The turbo SR22T
// holds rated power through the demo altitude band [U]; SR22
// lapses internally only -- its displayed numerics stay "?".
function perspAmbient(m = S.sim) {
  const L = 0.0019812, T = clamp(m.oatC ?? 15 - L * m.alt, -60, 50) + 273.15;
  return clamp(m.baroIn ?? 29.92, 28, 31) *
    Math.pow(T / (T + L * clamp(m.alt, -1000, 20000)), 5.25588);
}
function perspDensityRatio(m = S.sim) {
  const L = 0.0019812, oat = clamp(m.oatC ?? 15 - L * m.alt, -60, 50);
  return perspAmbient(m) / 29.92 * 288.15 / (oat + 273.15);
}
function perspPowerAvail(m = S.sim) {
  const c = perspEng();
  if (c.turbo) return 1;
  const k = c.lapseK ?? 0.117;
  return clamp((perspDensityRatio(m) - k) / (1 - k), 0, 1);
}
// Achieved power for a lever position: part-throttle power
// scales with density ratio, so opening the lever holds power
// until the WOT cap; past that, no lever position helps.
const perspPowerTarget = (m = S.sim) => perspEng().turbo
  ? clamp(m.throttle, 0, 1) // turbo holds MP, so lever means power
  : Math.min(clamp(m.throttle, 0, 1) * clamp(perspDensityRatio(m), 0, 1),
      perspPowerAvail(m));
function perspSetTrim(deg) {
  S.sim.trimPitch = clamp(deg, -6, 8); perspRender();
  return S.sim.trimPitch;
}
function perspSetWind(dir, kt) {
  S.sim.windDir = wrap360(dir); S.sim.windKt = clamp(kt, 0, 60);
  simAirData(S.sim); perspRender(); return true;
}
function perspMapPan(dE, dN) {
  const m = S.sim;
  m.panE = clamp(m.panE + dE, -50, 50);
  m.panN = clamp(m.panN + dN, -50, 50);
  perspRender(); return true;
}
// Map ground-feature offset (px) for a scale: features move
// opposite ownship travel + pan, so the map pans/ranges live.
// Zero at the captured ground state (pos/pan all zero).
function mapOffsetPx(pxPerNm) {
  const m = S.sim;
  return [-(m.posE + m.panE) * pxPerNm, (m.posN + m.panN) * pxPerNm];
}
function perspSimStart() {
  const m = S.sim;
  m.running = true;
  if (m.ias < 60 && !m.scenario) {
    m.ias = 118; m.alt = 4500; m.pitch = 0; m.vs = 0; m.onGround = false;
    if (!m.windKt) { m.windDir = 270; m.windKt = 12; }
  }
  simAirData(m); perspWxStart();
  setStatus("Demo flight running — yoke/throttle/trim, AP/FD, knobs, GCU drive it (candidate annunciations).");
  perspRender(); return true;
}
function perspSimStop() { S.sim.running = false; perspRender(); }
const SCENARIOS = {
  takeoff: { label: "Takeoff", onGround: true, alt: SIM_CAND.fieldElev,
    ias: 0, pitch: 0, roll: 0, throttle: 1, trimPitch: 1,
    yokePitch: 0.38, windDir: 350, windKt: 8, fuelRem: null, afcs: {} },
  cruise: { label: "Cruise", onGround: false, alt: 4500, ias: 118,
    pitch: 0, roll: 0, throttle: 0.76, trimPitch: 0, // lever opened past the sea-level position to hold cruise power at 4500 ft
    windDir: 270, windKt: 15, fuelRem: null,
    afcs: { ap: true, fd: true, lat: "HDG", vert: "ALT" } },
  approach: { label: "Approach", onGround: false, alt: 2500, ias: 85,
    pitch: -3, roll: 0, throttle: 0.28, trimPitch: -1,
    windDir: 350, windKt: 10, fuelRem: 18, vsSel: -500, altSel: 1100,
    afcs: { ap: true, fd: true, lat: "APR", vert: "GP" } },
  steep: { label: "Steep turn", onGround: false, alt: 4500, ias: 110,
    pitch: 2, roll: 35, throttle: 0.75, trimPitch: -1,
    yokeRoll: 0.55, yokePitch: 0.14, rudder: 0.3,
    windDir: 270, windKt: 10, fuelRem: 30, afcs: {} },
  stall: { label: "Stall demo", onGround: false, alt: 4500, ias: 67,
    pitch: 11, roll: 0, throttle: 0.15, trimPitch: 2,
    yokePitch: 0.8, windDir: 270, windKt: 0, fuelRem: 30, afcs: {} },
};
function perspScenario(name) {
  const sc = SCENARIOS[name];
  if (!sc) return false;
  const keep = { com1: S.sim.com1, com1Stby: S.sim.com1Stby,
    nav1: S.sim.nav1, nav1Stby: S.sim.nav1Stby, rangeNm: S.sim.rangeNm };
  S.sim = Object.assign(SIM0(), keep);
  const m = S.sim;
  Object.assign(m, { scenario: name, running: true, hdg: 355,
    hdgBug: 355, crs: 355, altSel: sc.altSel || 4500,
    vsSel: sc.vsSel || 0, onGround: sc.onGround, alt: sc.alt,
    ias: sc.ias, pitch: sc.pitch, roll: sc.roll, vs: 0,
    throttle: sc.throttle, power: 0,
    trimPitch: sc.trimPitch || 0, yokeRoll: sc.yokeRoll || 0,
    yokePitch: sc.yokePitch || 0, rudder: sc.rudder || 0,
    windDir: sc.windDir, windKt: sc.windKt });
  m.power = perspPowerTarget(m) * perspMixPower();
  m.ff = perspEng().ffMax * m.power * perspMixFf();
  seedFuel(sc.fuelRem === null ? undefined : sc.fuelRem);
  S.afcs = Object.assign({ ap: false, fd: false, lat: null, vert: null,
    armed: null, vertArmed: null }, sc.afcs);
  if (name === "stall") S.aoa = "On";
  m.loadFactor = clamp(1 / Math.max(Math.cos(m.roll * D2R), 0.35), 0.2, 3.5);
  m.aoaPct = m.onGround ? 0 : clamp(m.loadFactor *
    Math.pow(SIM_CAND.vStall / Math.max(m.ias, 25), 2) * 100, 0, 160);
  m.stallWarn = !m.onGround && m.aoaPct >= SIM_CAND.aoaWarnPct;
  simAirData(m);
  m.turnRate = m.onGround ? 0
    : 1091 * Math.tan(m.roll * D2R) / Math.max(m.tas, 60);
  setStatus("Scenario: " + sc.label + " — demo dynamics, candidate ESP/AOA/annunciation thresholds.");
  perspRender(); return true;
}
// Instructor sim rate (web chrome): scales wall-clock dt in the rAF
// loop only; perspSimStep(dt) itself is unchanged for direct callers.
// Chunked at 1/40 s so fast-forward integrates at the same fixed
// substep as real time (physics/AP stable, trajectory replayed).
const PERSP_SIM_RATES = [1, 2, 4, 8];
let perspSimRate = 1;
function perspSetSimRate(r) {
  if (!PERSP_SIM_RATES.includes(r)) return false;
  perspSimRate = r; return true;
}
function perspStepSimRate(dt) {
  let rem = dt * perspSimRate;
  while (rem > 1e-9) {
    const chunk = Math.min(rem, 1 / 40);
    perspSimStep(chunk); rem -= chunk;
  }
}
function perspSimStep(dt) {
  const m = S.sim, a = S.afcs;
  if (!m.running || dt <= 0) return m;
  dt = Math.min(dt, 0.25); m.t += dt;
  const af = PERSP.airframes[perspAirframe];
  const fuelRem = Math.max(0, m.fuelL + m.fuelR);
  // Mixture lag, as legacy: fuel metering first-order behind the
  // lever, EGT indication behind that (mixLag s, synthetic [U]).
  // A quick pull therefore moves FF/power/EGT slowly, on an
  // exponential curve, not in a step.
  { const [tf, te] = perspEng().mixLag || [1.2, 2], lever = clamp(m.mixture ?? 1, 0, 1);
    if (m.mixEff == null) m.mixEff = lever;
    if (m.egtMix == null) m.egtMix = m.mixEff;
    m.mixEff += (lever - m.mixEff) * (1 - Math.exp(-dt / tf));
    m.egtMix += (m.mixEff - m.egtMix) * (1 - Math.exp(-dt / te)); }
  // Engine spool lag: power chases the lever (tau ~1.4s up,
  // 0.9s down); fuel flow/temps lag behind power.
  const pTgt = fuelRem > 0 ? perspPowerTarget(m) * perspMixPower() : 0;
  const tau = pTgt > m.power ? 1.4 : 0.9;
  m.power += (pTgt - m.power) * (1 - Math.exp(-dt / tau));
  const mixM = perspMixModel();
  const ffTgt = fuelRem > 0 && !mixM.stopped ? perspEng().ffMax * m.power * mixM.ff : 0; // FF lapses with achieved power
  m.ff += (ffTgt - m.ff) * (1 - Math.exp(-dt / 0.6));
  const burn = Math.min(fuelRem, m.ff * dt / 3600);
  if (burn > 0) { // drain the fuller tank first (demo selector)
    const fromL = m.fuelL >= m.fuelR
      ? Math.min(m.fuelL, burn * 0.7) : burn * 0.3;
    m.fuelL = Math.max(0, m.fuelL - fromL);
    m.fuelR = Math.max(0, m.fuelR - (burn - fromL));
    m.fuelUsed += burn;
  }
  const lag = (cur, tgt, t) => cur + (tgt - cur) * (1 - Math.exp(-dt / t));
  m.engRough = mixM.rough; m.engStopped = mixM.stopped;
  m.engOilF = lag(m.engOilF, mixM.stopped ? 110 : 140 + 55 * m.power, 60);
  m.engOilPsi = lag(m.engOilPsi, mixM.stopped ? 8 : 35 + 35 * m.power, 5);
  { const c = perspEng();
    // CHT rises with power, cooled by airflow, hottest near peak
    // mixture; stopped engine cools toward ambient.
    m.engCht = lag(m.engCht, mixM.stopped ? 110 :
      c.cht[0] + c.cht[1] * m.power - 0.25 * Math.max(0, m.ias - 90)
      + mixM.chtDelta, 40);
    // EGT peaks lean of full rich, falls toward cutoff [U curve]
    m.engEgt = lag(m.engEgt, mixM.stopped ? 250 :
      1000 + 450 * m.power +
      180 * (1 - Math.pow(((m.egtMix ?? mixM.r) * (1 + Math.max(0, m.alt) / 25000) - 0.65) / 0.35, 2)) - 180, 8); }
  simAirData(m);
  // ALT capture: VS/FLC/VNV moving toward the selected altitude
  // captures to ALT inside a VS-scaled band (candidate logic).
  if (["VS", "FLC", "VNV"].includes(a.vert)) {
    const err = m.altSel - m.alt;
    if (Math.sign(err) === Math.sign(m.vs) && m.vs !== 0 &&
        Math.abs(err) < 60 + Math.abs(m.vs) / 8) {
      a.vert = "ALT";
      a.flashUntil = Date.now() + PERSP.afcsLimits.flashMs;
      setStatus("AFCS ALT capture (candidate annunciation).");
    }
  }
  // FD targets. Lateral: desired turn rate capped at standard
  // rate (3 deg/s), bank from rate/TAS. Vertical: pitch for the
  // mode's VS/speed target. No mode = trim attitude.
  const bankFor = rate => Math.atan(rate * Math.max(m.tas, 60) / 1091) / D2R;
  const latRoll = (desiredHdg, maxRate) =>
    bankFor(clamp(angDiff(desiredHdg, m.hdg) * 0.18, -maxRate, maxRate));
  let rollT = a.ap && !a.lat ? 0 : m.trimRoll;
  let pitchT = a.ap && !a.vert ? m.apPitchHold : m.trimPitch;
  if (a.lat === "HDG") rollT = latRoll(m.hdgBug, 3);
  else if (a.lat === "NAV" || a.lat === "APR") {
    // Track modes crab into wind: desired heading = desired
    // track (course - cross-track correction) - drift angle.
    const drift = angDiff(m.trk, m.hdg);
    const gain = a.lat === "APR" ? 18 : 12;
    const cap = a.lat === "APR" ? 45 : 35;
    rollT = latRoll(m.crs - clamp(m.navXtk * gain, -cap, cap) - drift,
                    a.lat === "APR" ? 2.2 : 3);
  }
  else if (a.lat === "LVL") rollT = clamp(-m.roll * 0.9, -25, 25);
  const pitchForVs = vs => clamp(
    Math.asin(clamp(vs / Math.max(m.tas * 101.27, 1), -0.3, 0.3)) / D2R +
    (6 * m.aoaPct / 100 - 1.5), -12, 14);
  if (a.vert === "ALT" || a.vert === "LVL")
    pitchT = pitchForVs(clamp((m.altSel - m.alt) * 1.4, -800, 800));
  else if (a.vert === "VS") pitchT = pitchForVs(m.vsSel);
  else if (a.vert === "FLC")
    pitchT = clamp((m.ias - m.flcIas) * 0.4, -8, 12);
  else if (a.vert === "VNV") {
    const vc = vnvCalc();
    pitchT = pitchForVs(vc && vc.dis <= (vc.todDis || 0) + 0.1 &&
      vc.vsReq !== null ? clamp(vc.vsReq, -1500, 0)
      : clamp((m.altSel - m.alt) * 0.8, -900, 500));
  }
  else if (a.vert === "GS" || a.vert === "GP") {
    // Captured path: fly the published profile (candidate gains).
    const prof = aprProfileAlt();
    pitchT = pitchForVs(prof === null ? -m.gs * 5.3
      : clamp(-m.gs * 5.3 + (prof - m.alt) * 2, -1400, 200));
  }
  else if (a.vert === "TOGA") pitchT = 7; // GA pitch-up (candidate)
  m.fdRoll = rollT; m.fdPitch = pitchT;
  // Attitude: AP servos drive to FD targets; FD alone only
  // displays them. Manual: yoke axes vs stability/trim, with
  // ESP soft protection beyond candidate limits (pilot force
  // overrides most of the nudge).
  m.espRoll = m.espPitch = false;
  if (a.ap && !m.onGround) {
    m.rollRate = clamp((rollT - m.roll) * 1.2, -14, 14);
    m.pitchRate = clamp((pitchT - m.pitch) * 0.9, -3.5, 3.5);
    m.roll += m.rollRate * dt; m.pitch += m.pitchRate * dt;
    m.yokeRoll = clamp((rollT - m.roll) / 30, -1, 1);
    m.yokePitch = clamp((pitchT - m.pitch) / 10, -1, 1);
    m.trimPitch = clamp(m.trimPitch +
      clamp(pitchT - m.trimPitch, -0.15 * dt, 0.15 * dt), -6, 8);
  } else if (m.onGround) {
    const vRot = af.v ? af.v.vrotate : 75;
    const pulling = m.yokePitch > 0.15 ||
      (m.scenario === "takeoff" && m.ias >= vRot);
    m.roll = 0; m.rollRate = 0;
    m.pitchRate = m.ias >= vRot && pulling ? 3 : -m.pitch * 2;
    m.pitch = clamp(m.pitch + m.pitchRate * dt, 0, 12);
    if (m.ias >= vRot + 4 && m.pitch > 4) {
      m.onGround = false; m.vs = Math.max(m.vs, 300);
      setStatus("Airborne — climb at Vy, trim for the climb (demo).");
    }
  } else {
    let rollAcc = m.yokeRoll * 60 - (m.roll - m.trimRoll) * 0.85 -
      m.rollRate * 1.9;
    let pitchAcc = m.yokePitch * 15 - (m.pitch - m.trimPitch) * 0.85 -
      m.pitchRate * 1.7;
    if (m.ias > 50) { // ESP, candidate limits
      if (Math.abs(m.roll) > SIM_CAND.espRoll) {
        m.espRoll = true;
        const over = Math.sign(m.roll) === Math.sign(m.yokeRoll)
          ? Math.abs(m.yokeRoll) : 0;
        rollAcc -= Math.sign(m.roll) *
          (Math.abs(m.roll) - SIM_CAND.espRoll) * 6.0 * (1 - 0.65 * over);
      }
      if (m.pitch > SIM_CAND.espPitchHi || m.pitch < SIM_CAND.espPitchLo) {
        m.espPitch = true;
        const lim = m.pitch > 0 ? SIM_CAND.espPitchHi : SIM_CAND.espPitchLo;
        const over = Math.sign(m.pitch - lim) === Math.sign(m.yokePitch)
          ? Math.abs(m.yokePitch) : 0;
        pitchAcc -= (m.pitch - lim) * 5.0 * (1 - 0.65 * over);
      }
    }
    if (m.stall) { // nose drop + wing drop toward the skid
      pitchAcc -= 14;
      rollAcc += Math.sign(m.slip || 1) * 10;
    }
    m.rollRate += rollAcc * dt; m.pitchRate += pitchAcc * dt;
    m.roll = clamp(m.roll + m.rollRate * dt, -75, 75);
    m.pitch = clamp(m.pitch + m.pitchRate * dt, -30, 35);
  }
  m.espActive = m.espRoll || m.espPitch;
  m.manRoll = m.trimRoll + m.yokeRoll * 40;
  m.manPitch = m.trimPitch + m.yokePitch * 14;
  // Load factor, AOA (normalised %), stall state.
  m.loadFactor = clamp(1 / Math.max(Math.cos(m.roll * D2R), 0.35) +
    m.pitchRate * m.ias / 12000, 0.2, 3.5);
  m.aoaPct = m.onGround ? 0 : clamp(
    m.loadFactor * Math.pow(SIM_CAND.vStall / Math.max(m.ias, 25), 2) * 100,
    0, 160);
  m.stallWarn = !m.onGround && m.aoaPct >= SIM_CAND.aoaWarnPct;
  m.stall = !m.onGround && m.aoaPct >= SIM_CAND.aoaStallPct;
  // Coordinated turn + yaw/slip: heading rate from bank/TAS,
  // ball from rudder vs the coordinated requirement + adverse yaw.
  simAirData(m);
  if (m.onGround) {
    m.turnRate = (m.rudder * 7 + m.yokeRoll * 2) *
      clamp(m.ias / 30, 0, 1);
  } else {
    m.turnRate = m.ias > 35
      ? 1091 * Math.tan(m.roll * D2R) / Math.max(m.tas, 60) : 0;
  }
  m.yawRate += (m.turnRate - m.yawRate) * Math.min(1, dt * 2.5);
  m.hdg = wrap360(m.hdg + m.turnRate * dt);
  const rudderReq = clamp(Math.tan(m.roll * D2R) * 0.55, -0.6, 0.6);
  m.slip = m.onGround ? 0 : clamp(
    (rudderReq - m.rudder) * 16 + m.rollRate * 0.05, -14, 14);
  m.beta = m.slip * 0.35;
  // Energy: thrust - drag - gravity along the flight path.
  const gammaRad = Math.asin(clamp(
    m.vs / Math.max(m.tas * 101.27, 1), -0.5, 0.5));
  let accel;
  if (m.onGround) {
    accel = m.power * 7.4 - 0.00012 * m.ias * m.ias -
      (m.ias > 1 ? 0.35 : 0);
    if (m.throttle < 0.1 && m.ias > 0) accel -= 2.2; // braking
  } else {
    const thrust = m.power * 4.2; // m.power already lapses with density; drag is on IAS, so WOT TAS stays roughly flat as in the POH
    const drag = 0.00015 * m.ias * m.ias +
      6500 * m.loadFactor * m.loadFactor / Math.max(m.ias * m.ias, 900);
    accel = thrust - drag - 19.06 * Math.sin(gammaRad);
    if (m.stall) accel -= 1.2;
  }
  m.ias = clamp(m.ias + clamp(accel, -7, 7) * dt, 0, 230);
  // Vertical: flight-path angle = pitch - lift pitch offset,
  // minus stall sink; VS lags the target.
  simAirData(m);
  const liftPitch = 6 * m.aoaPct / 100 - 1.5;
  m.gamma = m.onGround ? 0 : m.pitch - liftPitch;
  let vsTgt = m.onGround ? 0
    : m.tas * Math.sin(m.gamma * D2R) * 101.27;
  if (m.stall) vsTgt -= 500 + (m.aoaPct - 100) * 18;
  else if (m.stallWarn) vsTgt -= (m.aoaPct - SIM_CAND.aoaWarnPct) * 6;
  m.vs += (vsTgt - m.vs) * Math.min(1, dt * 1.5);
  if (!m.onGround) {
    m.alt += m.vs * dt / 60;
    if (m.alt <= SIM_CAND.fieldElev && m.vs < 0) {
      if (m.ias < 115) { // touchdown
        m.alt = SIM_CAND.fieldElev; m.onGround = true;
        m.pitch = Math.min(m.pitch, 2); m.roll = 0; m.vs = 0;
        S.afcs.ap = false;
        setStatus("Touchdown — roll out, throttle idle brakes (demo).");
      } else { m.alt = SIM_CAND.fieldElev; m.vs = 0; }
    }
    m.alt = clamp(m.alt, 700, 18000);
  }
  // Position from GS/track; cross-track error for NAV/APR.
  simAirData(m);
  const tr = m.trk * D2R;
  m.posE += Math.sin(tr) * m.gs * dt / 3600;
  m.posN += Math.cos(tr) * m.gs * dt / 3600;
  m.lat += Math.cos(tr) * m.gs * dt / 216000;
  m.lon += Math.sin(tr) * m.gs * dt /
    (216000 * Math.cos(m.lat * D2R));
  if (a.lat === "NAV" || a.lat === "APR" || m.dto ||
      S.nav.active.length) {
    if (!navGuidance()) // demo leg without real waypoint
      m.navXtk += Math.sin(angDiff(m.trk, m.crs) * D2R) *
        m.gs * dt / 3600;
    navSequence();
  }
  // Approach capture logic [NXi AFCS; gates candidate]. Auto
  // GPS->LOC switch: LOC approach loaded, LOC tuned, FAF is the
  // to-fix within 15 NM and closing (legacy guide criteria).
  const apr = aprInfo();
  if (apr && apr.isLoc && S.cdi === "GPS" && apr.fafIdx >= 0 &&
      S.nav.activeLeg === apr.fafIdx && apr.freq &&
      Math.abs(m.nav1 - +apr.freq) < 0.005 && perspWpt(apr.faf)) {
    const faf = perspWpt(apr.faf), disF = distNm(m, faf);
    if (disF < 15 && Math.abs(angDiff(brgTo(m, faf), m.hdg)) < 90) {
      S.cdi = "VOR1";
      if (apr.finalTrue != null) m.crs = Math.round(apr.finalTrue);
      setStatus("CDI auto-switched GPS -> LOC (candidate).");
    }
  }
  // APR lateral capture: only on the final-course leg (inbound to
  // or past the FAF), established, and not intercepting from
  // behind -- LOC capture is inhibited >105 deg off course [NXi].
  if (a.armed && apr && apr.fafIdx >= 0 && !S.nav.missed &&
      S.nav.activeLeg >= apr.fafIdx &&
      Math.abs(m.navXtk || 0) < 0.5 && apr.finalTrue !== null &&
      Math.abs(angDiff(m.hdg, apr.finalTrue)) <= 105 &&
      (S.nav.activeLeg > apr.fafIdx || !perspWpt(apr.faf) ||
       distNm(m, perspWpt(apr.faf)) < 15)) {
    a.lat = "APR"; a.armed = null;
    a.flashUntil = Date.now() + PERSP.afcsLimits.flashMs;
    setStatus("AFCS APR capture (candidate annunciation).");
  }
  // GS/GP capture: lateral APR active, on final, profile
  // intersecting from below. Joining well above the path does
  // not capture (no dive to the profile).
  if (a.vertArmed && a.lat === "APR" && apr && apr.fafIdx >= 0 &&
      S.nav.activeLeg >= apr.fafIdx && Math.abs(m.navXtk || 0) < 0.5) {
    const prof = aprProfileAlt();
    if (prof !== null && m.alt <= prof + 75 && m.alt >= prof - 400 &&
        (S.nav.activeLeg > apr.fafIdx || !perspWpt(apr.faf) ||
         distNm(m, perspWpt(apr.faf)) < 1.5)) {
      a.vert = a.vertArmed; a.vertArmed = null;
      a.flashUntil = Date.now() + PERSP.afcsLimits.flashMs;
      setStatus("AFCS " + a.vert + " capture (candidate annunciation).");
    }
  }
  // Missed hold racetrack part flips (candidate steering).
  const hold = S.nav.hold;
  if (hold && hold.active && perspWpt(hold.fix)) {
    const disH = distNm(m, perspWpt(hold.fix));
    const outLen = hold.mode === "DIST" ? hold.len : 3;
    if (hold.part === "OUT" && disH > outLen) hold.part = "IN";
    else if (hold.part === "IN" && disH < 0.6) hold.part = "OUT";
  }
  // Traffic: own velocity (GS/track) vs traffic velocity/alt.
  const ownE = Math.sin(tr) * m.gs, ownN = Math.cos(tr) * m.gs;
  m.traffic.forEach((t, i) => {
    const tE = Math.sin(t.dh * D2R) * t.spd;
    const tN = Math.cos(t.dh * D2R) * t.spd;
    t.dx += (tE - ownE) * dt / 3600;
    t.dy += (tN - ownN) * dt / 3600;
    t.alt += t.vs * dt / 60;
    if (t.alt > 9000 || t.alt < 1500) t.vs = -t.vs;
    t.alt = clamp(t.alt, 1200, 9500);
    if (Math.hypot(t.dx, t.dy) > 12) { // respawn opposite side
      t.dx = -t.dx * 0.65 + (i - 1); t.dy = -t.dy * 0.65;
      t.alt = clamp(m.alt + (i - 1) * 900, 1500, 9000);
    }
  });
  return m;
}
function simEngine() {
  // Live EIS values from spooled power/altitude/fuel state;
  // SR22 unknowns stay unknown (null) — the demo model never
  // fills captured gaps.
  const af = PERSP.airframes[perspAirframe], e = af.eis, m = S.sim;
  if (!m.running || e.pwr === null) return e;
  // Ambient pressure: baro setting lapsed to altitude at the ISA
  // rate, OAT setting the scale height (warm lapses slower, cold
  // faster) -- same hydrostatic model as the legacy shell.
  const amb = perspAmbient(m);
  const rem = Math.max(0, m.fuelL + m.fuelR);
  return { ...e,
    pwr: Math.round(clamp(m.power * 100, 0, 100)),
    // RPM is governed with the throttle lever (Cirrus single
    // lever), so WOT still turns max RPM at altitude even though
    // the power it makes has lapsed.
    rpm: Math.round(m.engStopped ? (m.ias > 35 ? Math.min(900, m.ias * 6) : 0)
      : 1000 + clamp(m.throttle, 0, 1) * (perspEng().rpmMax - 1000)),
    // MP scales with ambient (idle ~9 inHg at sea level), capped at
    // ambient minus induction loss [U] plus a trace of ram rise:
    // wide-open throttle at altitude never makes sea-level MP.
    // MP follows the lever, not the lapsed power: opening the
    // throttle to hold power at altitude raises MP toward the
    // ambient cap, which is the whole point of the lever.
    man: +(m.engStopped ? amb : Math.min(amb - 0.7 + Math.min(0.3, m.ias / 500),
      9 * amb / 29.92 + clamp(m.throttle, 0, 1) *
        (amb - 0.7 - 9 * amb / 29.92))).toFixed(1),
    ff: +m.ff.toFixed(1),
    used: +m.fuelUsed.toFixed(1), rem: +rem.toFixed(1),
    fuelL: +m.fuelL.toFixed(1), fuelR: +m.fuelR.toFixed(1),
    timeRemH: m.ff > 0.5 ? rem / m.ff : null,
    rangeNm: m.ff > 0.5 ? Math.round(rem / m.ff * m.gs) : null,
    econ: m.ff > 0.5 ? +(m.gs / m.ff).toFixed(1) : null,
    oilF: Math.round(m.engOilF), oilPsi: Math.round(m.engOilPsi),
    cht: Math.round(m.engCht), egt: Math.round(m.engEgt) };
}
const fmtFreq = f => f.toFixed(3);
function tuneFreq(target, dir, coarse) { return perspTune(target, dir, coarse); }
// Knob turn/push coupling. dir = detents (+CW). opts.coarse =
// outer-ring (MHz / 100ft / 10deg class steps).
function perspKnob(name, dir, opts) {
  const m = S.sim, coarse = !!(opts && opts.coarse);
  if (name === "HDG") m.hdgBug = wrap360(m.hdgBug + dir * (coarse ? 10 : 1));
  else if (name === "ALT SEL") m.altSel = clamp(m.altSel + dir * (coarse ? 500 : 100), 0, 18000);
  else if (name === "BARO") { m.baroIn = clamp(m.baroIn + dir * 0.01, 28, 31);
    S.baro = m.baroIn.toFixed(2) + "IN"; }
  else if (name === "COM") tuneFreq("COM", dir, coarse);
  else if (name === "NAV") tuneFreq("NAV", dir, coarse);
  else if (name === "CRS") m.crs = wrap360(m.crs + dir * (coarse ? 10 : 1));
  else if (name === "RANGE" || name === "GCU RANGE") {
    const ranges = [1, 2, 3.5, 5, 7.5, 10, 15, 25, 50, 100];
    let i = ranges.indexOf(m.rangeNm); if (i < 0) i = 4;
    m.rangeNm = ranges[clamp(i + dir, 0, ranges.length - 1)];
  }
  else if (name === "FMS" || name === "GCU FMS") {
    if (S.popup === "proc" && S.procWin) {
      const pw = S.procWin;
      if (pw.stage === "trans") {
        const pr = perspProcs(pw.apt, pw.kind)[pw.idx];
        const n = pr && pr.trans ? pr.trans.length : 1;
        pw.transIdx = clamp(pw.transIdx + dir, 0, n - 1);
      } else {
        const n = perspProcs(pw.apt, pw.kind).length;
        pw.idx = clamp(pw.idx + dir, 0, Math.max(0, n - 1));
      }
      perspRender(); return true;
    }
    if (S.mfdPage === "Checklist" && !coarse) {
      chkScroll(dir); perspRender(); return true;
    }
    if (S.nav.cursorOn && !coarse) {
      const max = S.mfdPage === "Flight Plan Catalog"
        ? S.nav.catalog.length
        : S.mfdGroup === "NRST" ? 8
        : S.mfdPage === "IFR/VFR Charts" ? 14
        : fplIds(S.nav.editTarget).length;
      S.nav.cursor = clamp(S.nav.cursor + dir, 0,
        Math.max(0, max - 1));
      if (S.mfdGroup === "NRST") S.nrstSel = S.nav.cursor;
      if (S.mfdPage === "IFR/VFR Charts") S.chartSel = S.nav.cursor;
      perspRender(); return true;
    }
    if (coarse) { const g = PERSP.mfdGroups;
      perspSetMFD(g[(g.indexOf(S.mfdGroup) + dir + g.length) % g.length]); }
    else { const pages = PERSP.mfdPages[S.mfdGroup];
      perspSetMFD(S.mfdGroup,
        pages[(pages.indexOf(S.mfdPage) + dir + pages.length) % pages.length]); }
  }
  else if (name === "MULTI") {
    if (m.tuneTarget === "COM" || m.tuneTarget === "NAV")
      tuneFreq(m.tuneTarget, dir, coarse);
    else if (m.tuneTarget === "CRS") perspKnob("CRS", dir, opts);
    else if (m.tuneTarget === "XPDR") {
      const code = (parseInt(S.xpdrCode, 8) + dir + 4096) % 4096;
      S.xpdrCode = code.toString(8).padStart(4, "0");
      setStatus("XPDR code " + S.xpdrCode + ".");
    }
  }
  else if (name === "VOL" || name === "COMVOL" || name === "NAVVOL") {
    const arr = name === "NAVVOL" ? S.radio.navVol : S.radio.comVol;
    const sel = name === "NAVVOL" ? S.radio.navSel : S.radio.comSel;
    arr[sel - 1] = clamp(arr[sel - 1] + dir * 0.05, 0, 1);
    m.vol = arr[sel - 1];
    setStatus((name === "NAVVOL" ? "NAV" : "COM") + sel +
      " volume " + Math.round(m.vol * 100) + "% (candidate).");
  }
  else if (name === "DN/UP") { m.vsSel = clamp(m.vsSel - dir * PERSP.afcsLimits.vsStep,
      PERSP.afcsLimits.vs[0], PERSP.afcsLimits.vs[1]);
    S.afcs.vert = "VS"; S.afcs.fd = true; }
  else setStatus(name + " knob — behaviour not modelled.");
  perspRender(); return true;
}
function perspKnobPush(name) {
  const m = S.sim;
  if (name === "HDG") { m.hdgBug = Math.round(m.hdg); setStatus("HDG sync " + ang3(m.hdgBug) + "."); }
  else if (name === "ALT SEL") { m.altSel = Math.round(m.alt / 100) * 100;
    setStatus("ALT sync " + m.altSel + " ft."); }
  else if (name === "BARO") { m.baroIn = 29.92; S.baro = "29.92IN";
    setStatus("STD Baro 29.92 / 1013."); }
  else if (name === "FLIP FLOP") perspFlipFlop();
  else if (name === "COM" || name === "NAV") {
    // Bezel PUSH 1-2 selects the radio the knob tunes.
    if (name === "COM") S.radio.comSel = S.radio.comSel === 1 ? 2 : 1;
    else S.radio.navSel = S.radio.navSel === 1 ? 2 : 1;
    m.tuneTarget = name;
    setStatus(name + (name === "COM" ? S.radio.comSel : S.radio.navSel) +
      " selected (PUSH 1-2).");
  }
  else if (name === "COMVOL") {
    S.radio.squelch = !S.radio.squelch;
    setStatus("COM squelch " + (S.radio.squelch ? "open (SQ)" : "auto") +
      " (candidate).");
  }
  else if (name === "NAVVOL") {
    const i = S.radio.navSel - 1;
    S.radio.navId[i] = !S.radio.navId[i];
    setStatus("NAV" + S.radio.navSel + " ident audio " +
      (S.radio.navId[i] ? "on (ID)" : "off") + " (candidate).");
  }
  else if (name === "MULTI") {
    // GCU MULTI push 1/2 / CRS centre by selected target.
    if (m.tuneTarget === "COM" || m.tuneTarget === "NAV")
      perspFlipFlop(m.tuneTarget);
    else if (m.tuneTarget === "CRS") perspKnobPush("CRS");
    else if (m.tuneTarget === "XPDR") {
      S.identUntil = Date.now() + 18000;
      setStatus("XPDR Ident (SPI 18 s).");
    }
  }
  else if (name === "CRS") { m.crs = Math.round(m.hdg); setStatus("CRS centre " + ang3(m.crs) + "."); }
  else if (name === "RANGE" || name === "GCU RANGE") {
    m.mapPan = !m.mapPan;
    setStatus(m.mapPan
      ? "Map PAN on — arrow keys / drag MFD map to pan, RANGE push to exit (candidate)."
      : "Map PAN off — map centred on ownship.");
  }
  else if (name === "FMS" || name === "GCU FMS") {
    if (["FPL", "NRST", "WPT"].includes(S.mfdGroup) ||
        S.mfdPage === "IFR/VFR Charts") {
      S.nav.cursorOn = !S.nav.cursorOn;
      setStatus("FMS cursor " + (S.nav.cursorOn ? "on — turn to " +
        "select, ENT activates (candidate)" : "off") + ".");
    } else {
      m.panE = 0; m.panN = 0; m.mapPan = false;
      setStatus("Map recentred on ownship.");
    }
  }
  else setStatus(name + " push — behaviour not modelled.");
  perspRender(); return true;
}
function pfdRowLabels() {
  const row = PERSP.pfdRows[S.pfdRow].slice();
  // Slot 12: Message (inverted) unacknowledged -> Alerts after ack.
  row[11] = S.alertsAck ? "Alerts" : "Message";
  if (S.pfdRow === "pfdOpt") row[2] = S.aoa; // AOA value cell
  if (S.pfdRow === "mapHsi") row[2] = S.detail; // Detail value cell
  return row;
}
// Sublevels revert after 45 s inactivity (manual p21).
function perspExpireSublevel(nowMs) {
  if (S.pfdRow !== "top" && S.lastPressMs && nowMs - S.lastPressMs > 45000) {
    S.pfdRow = "top"; S.pfdStack = []; perspRender(); return true;
  }
  return false;
}
function mfdRowLabels() {
  if (S.mfdRow === "Checklist Ops") {
    const row = PERSP.mfdRows[S.mfdRow].slice();
    // CHECK<->UNCHECK dynamic label (G1000 pattern); slot candidate.
    row[4] = chkDoneHere() ? "Uncheck" : "Check";
    return row;
  }
  if (S.mfdRow) return PERSP.mfdRows[S.mfdRow];
  if (typeof PAGE_DEFS !== "undefined" && PAGE_DEFS[S.mfdPage])
    return PAGE_DEFS[S.mfdPage].row.slice();
  const row = (PERSP.mfdRows[S.mfdPage] || Array(12).fill(B)).slice();
  if (S.mfdPage === "Navigation Map") row[9] = S.detail;
  return row;
}
function setStatus(t) {
  S.status = t;
  if (typeof document !== "undefined") {
    const el = document.getElementById("persp-status");
    if (el) el.textContent = t;
  }
}
function goRow(row) { S.pfdStack.push(S.pfdRow); S.pfdRow = row; }
function openPopup(name) {
  S.popup = S.popup === name ? null : name;
  if (S.popup && name !== "demo" && name !== "setup")
    setStatus(name + " popup rect is a candidate anchor (716,491,302,220 guest exemplar), not captured.");
}
function perspPressPFD(i) {
  const label = pfdRowLabels()[i];
  if (!label) return;
  S.lastPressMs = Date.now();
  const row = S.pfdRow;
  if (label === "Back") { S.pfdRow = S.pfdStack.pop() || "top";
    if (S.popup === "xpdr") S.popup = null; }
  else if (label === "Message" || label === "Alerts") {
    if (S.popup === "alerts") { S.alertsAck = true; S.popup = null; }
    else openPopup("alerts");
  }
  else if (row === "top") {
    if (label === "Engine") {
      if (perspAirframe === "SR22T") goRow("engineT");
      else if (perspAirframe === "SR20") S.engineWindow = !S.engineWindow;
      else { goRow("engineT");
        setStatus("SR22 Engine/System row is an inferred candidate (= SR22T), not captured."); }
    }
    else if (label === "Map/HSI") goRow("mapHsi");
    else if (label === "TFC Map") S.tfcInset = !S.tfcInset;
    else if (label === "PFD Opt") goRow("pfdOpt");
    else if (label === "OBS") perspToggleObs();
    else if (label === "CDI") perspCycleCdi();
    else if (label === "DME") {
      if (S.popup === "dme") {
        const order = ["NAV1", "NAV2", "GPS"];
        S.radio.dmeSrc =
          order[(order.indexOf(S.radio.dmeSrc) + 1) % 3];
        setStatus("DME source " + S.radio.dmeSrc + " (candidate).");
      } else openPopup("dme");
    }
    else if (label === "XPDR") goRow("xpdr");
    else if (label === "Ident") { S.identUntil = Date.now() + 18000; setStatus("XPDR Ident (SPI 18 s)."); }
    else if (label === "TMR/REF") openPopup("tmr");
    else if (label === "Nearest") openPopup("nearest");
  }
  else if (row === "mapHsi") {
    if (label === "Layout") goRow("layout");
    else if (label === "Detail" || i === 2) {
      const cyc = ["All", "3", "2", "1"];
      S.detail = cyc[(cyc.indexOf(S.detail) + 1) % cyc.length];
    }
    else if (label === "Lightning") {
      S.toggles[label] = !S.toggles[label];
      setStatus("Lightning sublevel (LTNG Off/Datalink/STRMSCP) slots not captured — toggle only.");
    }
    else S.toggles[label] = !S.toggles[label];
  }
  else if (row === "layout") S.layout = label;
  else if (row === "pfdOpt") {
    if (label === "Wind") goRow("wind");
    else if (label === "Sensors") goRow("sensors");
    else if (label === "SVT") goRow("svt");
    else if (label === "ALT Units") goRow("altUnits");
    else if (label === "AOA" || i === 2) {
      const cyc = ["Off", "Auto", "On"];
      S.aoa = cyc[(cyc.indexOf(S.aoa) + 1) % cyc.length];
      if (S.aoa !== "Off") setStatus("AOA indicator rect/scale not captured — state only.");
    }
    else if (label === "DME") S.dmeInfo = !S.dmeInfo;
    else if (label === "Bearing1") perspCycleBearing(1);
    else if (label === "Bearing2") perspCycleBearing(2);
    else if (label === "STD Baro") { S.baro = "29.92IN"; setStatus("STD Baro 29.92 / 1013."); }
    else S.toggles[label] = !S.toggles[label];
  }
  else if (row === "wind") S.wind = label;
  else if (row === "sensors")
    setStatus(label + " subrow (ADC1/2, AHRS1/2 slots) not captured — not invented.");
  else if (row === "altUnits") {
    S.altUnits = label;
    if (label === "Meters") setStatus("Metric overlay form not captured — unit state only.");
  }
  else if (row === "xpdr") {
    if (label === "Code") { S.codeEntry = ""; S.popup = "xpdr"; goRow("xpdrCode"); }
    else if (label === "VFR") { S.xpdrCode = "1200";
      if (S.xpdrMode === "STBY") S.xpdrMode = "ALT";
      setStatus("XPDR VFR code 1200 (candidate value — not in " +
        "capture/manual excerpts)."); }
    else if (label === "Ident") { S.identUntil = Date.now() + 18000; setStatus("XPDR Ident (SPI 18 s)."); }
    else S.xpdrMode = label === "Standby" ? "STBY" : label.toUpperCase();
  }
  else if (row === "xpdrCode") {
    if (/^[0-7]$/.test(label) && S.codeEntry.length < 4) S.codeEntry += label;
    else if (label === "BKSP") S.codeEntry = S.codeEntry.slice(0, -1);
    else if (label === "Ident") { S.identUntil = Date.now() + 18000; setStatus("XPDR Ident (SPI 18 s)."); }
    if (S.codeEntry.length === 4) { S.xpdrCode = S.codeEntry; S.popup = null;
      S.pfdRow = S.pfdStack.pop() || "top"; }
  }
  else if (row === "svt") {
    // SVT-lite backport (legacy DA40 pattern): flat ground plane,
    // no DEM/terrain relief or threat shading; depiction candidate
    // until oracle SVT capture. Pathways not built (dimmed).
    if (label === "Terrain") S.svt.terrain = !S.svt.terrain;
    else if (label === "HDG LBL") S.svt.hdgLbl = !S.svt.hdgLbl;
    else if (label === "APT Sign") S.svt.aptSign = !S.svt.aptSign;
    else if (label === "Wire") { S.svt.wire = !S.svt.wire; S.toggles.Wire = S.svt.wire; }
    else if (label === "Pathways") setStatus("Pathways not built in SVT-lite (candidate).");
    if (label !== "Pathways") setStatus("SVT " + label + " " +
      (perspSvtOn() ? "on" : "off") + " — flat-earth lite, candidate depiction.");
  }
  else S.toggles[row + ":" + label] = !S.toggles[row + ":" + label];
  perspRender();
}
// GMC 707 AFCS keys. Annunciation layout is a CANDIDATE (manual
// Fig 7-2: lateral left, AP centre, vertical right, armed white /
// active green); no engaged-mode capture exists.
function perspPressGMC(k) {
  // Mode coupling (candidate logic/annunciations, no engaged
  // capture): selecting a mode brings the FD up; AP couples the
  // servos to the FD targets; AP with no modes captures HDG/ALT
  // hold (wings level + pitch hold); FLC captures IAS; VS captures
  // current VS; LVL engages AP wings-level + altitude hold.
  const a = S.afcs, m = S.sim;
  if (k === "AP") {
    a.ap = !a.ap;
    if (a.ap) { a.fd = true; m.apPitchHold = m.pitch; }
  }
  else if (k === "FD") { a.fd = !a.fd;
    if (!a.fd) { a.ap = false; a.armed = null; a.vertArmed = null; } }
  else if (k === "LVL") {
    const on = a.lat !== "LVL";
    a.lat = on ? "LVL" : null; a.vert = on ? "LVL" : null;
    a.armed = null; a.vertArmed = null;
    a.ap = on; a.fd = on || a.fd;
    if (on) m.altSel = Math.round(m.alt / 100) * 100;
  }
  else if (k === "APR") {
    // APR arms the loaded approach (LOC+GS for ILS, GPS+GP for
    // LPV, lateral only for LNAV/LP/LOC) without disturbing the
    // coupled lateral mode; second press disarms [NXi AFCS].
    // Capture is in perspSimStep, gated on final-course geometry.
    if (a.armed || a.lat === "APR") {
      a.armed = null; a.vertArmed = null;
      if (a.lat === "APR") a.lat = null;
      if (["GS", "GP"].includes(a.vert)) a.vert = null;
    } else {
      const apr = aprInfo();
      a.armed = apr ? (apr.isLoc ? "LOC" : "GPS")
        : S.cdi === "GPS" ? "GPS" : "LOC";
      a.vertArmed = apr ? apr.vert : a.armed === "LOC" ? "GS" : "GP";
      a.fd = true; m.navXtk = m.navXtk || 0;
    }
  }
  else if (["HDG", "NAV"].includes(k)) {
    // Selecting HDG for vectors (or NAV) does not disarm APR.
    a.lat = a.lat === k ? null : k;
    if (a.lat) { a.fd = true; if (k !== "HDG") m.navXtk = m.navXtk || 0; }
    if (["GS", "GP"].includes(a.vert)) a.vert = null;
  }
  else if (["ALT", "VS", "FLC", "VNV"].includes(k)) {
    a.vert = a.vert === k ? null : k;
    if (a.vert) { a.fd = true;
      if (k === "VS") m.vsSel = clamp(Math.round(m.vs / 100) * 100,
        PERSP.afcsLimits.vs[0], PERSP.afcsLimits.vs[1]);
      if (k === "FLC") m.flcIas = Math.round(clamp(m.ias,
        PERSP.afcsLimits.flc[0], PERSP.afcsLimits.flc[1]));
    }
  }
  else { setStatus("GMC " + k + " — behaviour not modelled."); perspRender(); return; }
  if (a.ap || a.fd || a.lat || a.vert)
    a.flashUntil = Date.now() + PERSP.afcsLimits.flashMs;
  setStatus("AFCS " + k + " — annunciation layout candidate, no engaged capture.");
  perspRender();
}
function perspPressGCU(k) {
  const m = S.sim;
  if (k === "HOME") { m.entryKind = null; perspSetMFD("Map", "Navigation Map"); }
  else if (k === "Direct-to") { m.entryKind = "dto"; m.entry = "";
    S.popup = "dto"; setStatus("Direct-to: type waypoint on GCU keyboard, ENT accepts."); }
  else if (k === "MENU") perspBezelKey("PFD MENU");
  else if (k === "FPL") perspBezelKey("PFD FPL");
  else if (k === "PROC") {
    if (S.popup === "proc" && S.procWin) perspProcCycleKind();
    else perspProcOpen("APR");
  }
  else if (k === "CLR") {
    if (S.radio.freqEntry) { S.radio.freqEntry =
      S.radio.freqEntry.slice(0, -1);
      setStatus("Freq entry " + (S.radio.freqEntry || "(cleared)")); }
    else if (m.entry) m.entry = m.entry.slice(0, -1);
    else if (S.popup === "proc" && S.procWin &&
             S.procWin.stage === "trans") S.procWin.stage = "proc";
    else if (S.popup === "proc") { S.popup = null; S.procWin = null;
      setStatus("PROC window closed."); }
    else if (S.mfdPage === "Checklist" && !m.entryKind && !S.popup)
      chkUncheck();
    else if (m.dto && !m.entryKind) perspDtoCancel();
    else { m.entryKind = null; perspBezelKey("PFD CLR"); } }
  else if (k === "ENT") {
    if (S.radio.freqEntry && !m.entryKind) perspFreqEntryCommit();
    else if (S.popup === "proc" && S.procWin) {
      const pw = S.procWin;
      const pr = perspProcs(pw.apt, pw.kind)[pw.idx];
      if (pr && pw.stage === "proc" && pr.trans && pr.trans.length > 1) {
        pw.stage = "trans"; pw.transIdx = 0;
        setStatus("PROC transition for " + pr.name +
          " — FMS scroll, ENT loads.");
      } else perspProcLoad();
    }
    else if (m.entryKind === "dto" && m.entry) {
      const match = perspSearch(m.entry, 1)[0];
      perspDto(match && match.id.startsWith(m.entry.toUpperCase())
        ? match.id : m.entry);
      m.entry = "";
    }
    else if (m.entryKind === "fpl-add" && m.entry) {
      const match = perspSearch(m.entry, 1)[0];
      perspFplAdd(match && match.id.startsWith(m.entry.toUpperCase())
        ? match.id : m.entry);
      m.entry = ""; m.entryKind = null; S.popup = null;
    }
    else if (m.entryKind === "proc-apt" && m.entry) {
      const apt = m.entry.toUpperCase(); m.entry = "";
      m.entryKind = null; perspProcOpen("APR", apt);
    }
    else if (m.entryKind === "catalog-name") {
      perspCatalogStore(m.entry); m.entry = "";
      m.entryKind = null; S.popup = null;
    }
    else if (m.entryKind === "user-wpt") {
      perspNewUserWpt(m.entry); m.entry = "";
      m.entryKind = null; S.popup = null;
    }
    else if (m.entryKind === "vnv-alt" && m.entry) {
      const alt = parseInt(m.entry, 10);
      if (!isNaN(alt)) perspVnvSet(null, alt);
      m.entry = ""; m.entryKind = null; S.popup = null;
    }
    else if (m.entryKind === "atk-ofs" && m.entry) {
      S.nav.atkOfs = clamp(parseFloat(m.entry) || 0, -20, 20);
      setStatus("ATK OFS " + S.nav.atkOfs + "NM (candidate).");
      m.entry = ""; m.entryKind = null; S.popup = null;
    }
    else if (S.mfdPage === "Checklist" && !m.entryKind) chkEnt();
    else if (S.nav.cursorOn && S.mfdGroup === "FPL") {
      if (S.mfdPage === "Flight Plan Catalog")
        perspCatalogActivate();
      else if (S.mfdPage === "Standby Flight Plan")
        perspActivateStandby();
      else perspActivateLeg();
    }
    else if (m.entryKind) { setStatus("Entry " + (m.entry || "(empty)") + " accepted."); m.entryKind = null; S.popup = null; }
    else setStatus("ENT — no active entry."); }
  else if (["COM", "NAV"].includes(k)) perspSelectRadio(k);
  else if (k === "CRS" || k === "XPDR") {
    m.tuneTarget = k;
    if (k === "XPDR") { S.pfdRow = "top"; S.pfdStack = []; goRow("xpdr"); }
    setStatus(k + " selected on GCU MULTI knob — turn to tune" +
      (k === "XPDR" ? ", type 0-7 for code." : ", push centres.")); }
  else if (k === "FLIP FLOP") perspKnobPush("FLIP FLOP");
  else if (k === "IDENT") { S.identUntil = Date.now() + 18000; setStatus("XPDR Ident (SPI 18 s)."); }
  else if (k === "EMERG") { S.xpdrCode = "7700"; S.xpdrMode = "ALT";
    setStatus("XPDR EMERG code 7700 (candidate value — not in " +
      "capture/manual excerpts)."); }
  else if (/^[0-9.]$/.test(k) && !m.entryKind &&
           ["COM", "NAV", "XPDR"].includes(m.tuneTarget) &&
           S.pfdRow !== "xpdrCode") perspFreqEntry(k);
  else if (/^[0-7]$/.test(k) && S.pfdRow === "xpdrCode" && !m.entryKind) perspPressPFD(Number(k));
  else if (/^[A-Z0-9 .+/-]$/.test(k) || k === "SPC" || k === "BKSP") {
    if (k === "BKSP") m.entry = m.entry.slice(0, -1);
    else m.entry = (m.entry + (k === "SPC" ? " " : k)).slice(0, 12);
    if (!m.entryKind) { m.entryKind = "scratch"; S.popup = "entry"; }
    setStatus("GCU entry: " + m.entry); }
  else setStatus("GCU " + k + " — label verbatim; behaviour not captured/modelled.");
  perspRender();
}
function perspSetMFD(group, page) {
  if (!PERSP.mfdGroups.includes(group)) return false;
  S.mfdGroup = group;
  S.mfdPage = page && PERSP.mfdPages[group].includes(page) ? page : PERSP.mfdPages[group][0];
  S.mfdRow = null; perspRender(); return true;
}
function perspPressMFD(i) {
  const label = mfdRowLabels()[i];
  if (!label) return;
  if (S.mfdRow === "Anti-Ice") {
    if (label === "Back") S.mfdRow = null; else S.antiIce = label;
  } else if (S.mfdRow === "Initial Usable Fuel") {
    const af = PERSP.airframes[perspAirframe];
    if (label === "W&B") perspSetMFD("Aux", "Weight and Balance");
    else if (label === "Full") { S.fuelInit = af.fuelGal;
      setStatus("Initial usable fuel FULL " + af.fuelGal + " GAL (candidate)."); }
    else if (label === "Tabs") { S.fuelInit = null;
      setStatus("Initial usable fuel TABS value unknown (?) — not captured, not derived."); }
    else if (label === "Undo") { S.fuelInit = null; setStatus("Initial fuel undo."); }
    else if (label === "Back") S.mfdRow = null;
  } else if (label === "Detail" || (label === "All" && S.mfdPage === "Navigation Map")) {
    const cyc = ["All", "3", "2", "1"];
    S.detail = cyc[(cyc.indexOf(S.detail) + 1) % cyc.length];
    setStatus("Map Detail " + S.detail + " (declutter density).");
  } else if (S.mfdRow === "FPL View") {
    if (label === "Back") S.mfdRow = null;
    else if (label === "Wide" || label === "Narrow") {
      S.fplView = label; S.mfdRow = null;
      setStatus("FPL View " + label + " — candidate layout/slot.");
    } else setStatus(label + " — proven vocabulary, candidate slot/behaviour.");
  } else if (S.mfdRow === "W&B Graph") {
    if (label === "Back") S.mfdRow = null;
    else if (label === "Engine") perspSetMFD("EIS", "Engine");
    else if (label === "Checklist") perspSetMFD("CHKLST", "Checklist");
    else setStatus("W&B Graph " + label + " — manual tree, candidate slot.");
  } else if (S.mfdRow === "Checklist Ops") {
    // G1000 SYSTEM/CHECK/UNCHECK/EMERGCY pattern, Perspective
    // captured vocabulary: Group=SYSTEM selector, EMER=EMERGCY.
    // Slots remain candidate (Check/Return/Exit proven vocabulary).
    if (label === "Exit") chkExit();
    else if (label === "Engine") perspSetMFD("EIS", "Engine");
    else if (label === "Group") chkCycleGroup();
    else if (label === "Checklist") chkCycleList();
    else if (label === "Check") chkCheck();
    else if (label === "Uncheck") chkUncheck();
    else if (label === "Return") chkReturn();
    else if (label === "EMER") chkEmerg();
    else setStatus("Checklist " + label + " — proven vocabulary, candidate slot.");
  } else if (S.mfdPage === "Checklist" && label === "EMER" && !S.mfdRow) {
    chkEmerg();
  } else if (S.mfdRow === "Map Opt") {
    if (label === "Back") S.mfdRow = null;
    else if (label === "Engine") perspSetMFD("EIS", "Engine");
    else if (label === "Checklist") perspSetMFD("CHKLST", "Checklist");
    else { S.mapOpts[label] = !S.mapOpts[label];
      setStatus("Map Opt " + label + " " + (S.mapOpts[label] ? "on" : "off") +
        " — manual label, candidate slot/overlay."); }
  } else if (label === "Map Opt" && S.mfdPage === "Navigation Map" && !S.mfdRow) {
    S.mfdRow = "Map Opt";
    setStatus("Map Opt sublevel — manual labels, candidate slots, not captured.");
  } else if (S.mfdPage === "Weight and Balance" && label === "Graph" && !S.mfdRow) {
    S.mfdRow = "W&B Graph";
    setStatus("W&B Graph — manual Zoom/Back tree, candidate slots.");
  } else if (S.mfdPage === "Checklist" &&
             (label === "Group" || label === "Checklist") && !S.mfdRow) {
    S.mfdRow = "Checklist Ops";
    setStatus("Checklist ops — Check/Return/Exit vocabulary proven, slots candidate.");
  } else if (label === "Engine") perspSetMFD("EIS", "Engine");
  else if (label === "Checklist") perspSetMFD("CHKLST", "Checklist");
  else if (label === "Charts") perspSetMFD("Map", "IFR/VFR Charts");
  else if (S.mfdPage === "Airport Info" &&
           ["Chart","Info","1","DP","STAR","APR","WX"].includes(label)) {
    S.airportSub = label;
    setStatus("Airport " + label + " subpage — candidate, not captured (manual pp173-192).");
  }
  else if (S.mfdPage === "IFR/VFR Charts" &&
           ["DP", "STAR", "APR", "Info"].includes(label)) {
    S.chartTab = label; S.chartSel = 0;
    setStatus("Charts " + label + " — FAA d-TPP list (candidate layout).");
  } else if (S.mfdPage === "Weather Data Link" &&
             ["NEXRAD", "Echo Top", "CLD Top", "XM LTNG", "CELL MOV",
              "SIG/AIR", "METAR"].includes(label)) {
    S.wxProd = label;
    if (label === "NEXRAD") S.mapOpts.NEXRAD = true;
    if (label === "METAR") S.mapOpts.METAR = true;
    if (label === "XM LTNG") S.mapOpts.STRMSCP = true;
    setStatus("WX " + label + " — " + dataAttribution() + ".");
  } else if (S.mfdGroup === "NRST" && perspInCoverage() &&
             ["APT", "RNWY", "FREQ", "APR", "LD APR"].includes(label)) {
    const rows = nrstRows(S.mfdPage === "Nearest Airports" ? "APT" :
      (NRST_KINDS[S.mfdPage] || "APT"));
    const sel = rows[clamp(S.nrstSel, 0, Math.max(0, rows.length - 1))];
    if (label === "APT" && sel) { S.wptSel = sel.id;
      perspSetMFD("WPT", "Airport Info"); }
    else if (label === "FREQ" && sel && sel.freq)
      perspAutoTune(+sel.freq, sel.kind === "VOR" ? "NAV" : "COM");
    else if (label === "APR" && sel) { S.wptSel = sel.id;
      S.airportSub = "APR"; perspSetMFD("WPT", "Airport Info"); }
    else if (label === "LD APR" && sel) perspProcOpen("APR", sel.id);
    else setStatus(label + " — candidate.");
  }
  else if (S.mfdGroup === "FPL" && !S.mfdRow) {
    const m2 = S.sim;
    S.nav.editTarget = S.mfdPage === "Standby Flight Plan"
      ? "standby" : "active";
    if (label === "New WPT") {
      m2.entryKind = "fpl-add"; m2.entry = ""; S.popup = "entry";
      setStatus("FPL add waypoint: type on GCU, ENT adds at cursor end.");
    } else if (label === "View") {
      S.mfdRow = "FPL View";
      setStatus("FPL View sublevel — Wide/Narrow/Leg-Leg/CUM vocabulary proven, slots candidate.");
    } else if (label === "VNV Prof") {
      const dest = S.nav.active[S.nav.active.length - 1];
      if (dest && !S.nav.vnv.wpt) S.nav.vnv.wpt = dest;
      m2.entryKind = "vnv-alt"; m2.entry = ""; S.popup = "entry";
      setStatus("VNV Prof: type target altitude FT for " +
        (S.nav.vnv.wpt || "----") + ", ENT sets (candidate).");
    } else if (label === "Cncl VNV") {
      S.nav.vnv.active = false; S.nav.vnv.wpt = null;
      S.nav.vnv.alt = null; setStatus("VNV profile cancelled.");
    } else if (label === "VNV D->") {
      if (S.nav.vnv.wpt) perspDto(S.nav.vnv.wpt);
      else setStatus("VNV D->: no VNV waypoint set.");
    } else if (label === "ATK OFS") {
      m2.entryKind = "atk-ofs"; m2.entry = ""; S.popup = "entry";
      setStatus("ATK OFS: type offset NM, ENT sets (candidate).");
    } else if (label === "ACT Leg") {
      if (S.mfdPage === "Standby Flight Plan") perspActivateStandby();
      else perspActivateLeg();
    } else if (label === "New") {
      S.nav.standby = []; S.nav.editTarget = "standby";
      perspSetMFD("FPL", "Standby Flight Plan");
      setStatus("New standby flight plan — New WPT / GCU entry to build.");
    } else if (label === "Store") {
      m2.entryKind = "catalog-name"; m2.entry = ""; S.popup = "entry";
      setStatus("Store FPL: type catalog name, ENT stores.");
    } else if (label === "Preview") {
      const e = S.nav.catalog[S.nav.cursor];
      S.nav.preview = e ? e.legs.slice() : null;
      setStatus(e ? "Preview " + e.name + ": " + e.legs.join(" ")
        : "Catalog empty — nothing to preview.");
      if (e) perspSetMFD("Map", "Navigation Map");
    } else if (["Invert","Edit","Copy","Import","Export"].includes(label))
      setStatus("Catalog " + label + " — proven vocabulary, candidate slot/behaviour.");
    else if (label === "Activate") perspCatalogActivate();
    else if (label === "Delete") {
      if (S.mfdPage === "Flight Plan Catalog") perspCatalogDelete();
      else perspFplDelete();
    } else if (label === "Charts") perspSetMFD("Map", "IFR/VFR Charts");
    else if (label === "Map Opt") {
      S.mfdRow = "Map Opt";
      setStatus("Map Opt sublevel — manual labels, candidate slots.");
    } else setStatus(label + " — candidate (FPL slice).");
  }
  else if (S.mfdGroup === "WPT" && label === "FREQ") {
    const w = perspWpt(S.wptSel) ||
      perspNearest(WPT_KINDS[S.mfdPage] || "APT", 1)[0];
    if (w && w.freq) perspAutoTune(+w.freq,
      w.kind === "VOR" ? "NAV" : "COM");
    else setStatus("FREQ: no frequency for selected waypoint.");
  } else if (S.mfdGroup === "WPT" && label === "LD APR") {
    const apt = S.wptSel ||
      (perspNearest("APT", 1)[0] || {}).id;
    perspProcOpen("APR", apt);
  } else if (S.mfdPage === "User Waypoint" &&
             ["New", "Edit", "Delete"].includes(label)) {
    if (label === "New") {
      S.sim.entryKind = "user-wpt"; S.sim.entry = "";
      S.popup = "entry";
      setStatus("New user waypoint at present position: type ID, ENT stores.");
    } else if (label === "Delete" && S.userWpts.length) {
      const gone = S.userWpts.splice(
        clamp(S.nav.cursor, 0, S.userWpts.length - 1), 1)[0];
      setStatus("Deleted user waypoint " + gone.id + ".");
    } else setStatus(label + " user waypoint — candidate.");
  }
  else if (S.mfdPage === "Engine" && label === "Anti-Ice") S.mfdRow = "Anti-Ice";
  else if (S.mfdPage === "Engine" && label === "Assist") S.assist = !S.assist;
  else if (S.mfdPage === "Engine" && label === "Fuel-W&B") S.mfdRow = "Initial Usable Fuel";
  else if (PAGE_DEFS[S.mfdPage]) {
    const def = PAGE_DEFS[S.mfdPage], key = S.mfdPage + ":" + label;
    if (label === "Back") { S.pageSub[S.mfdPage] = null; }
    else if (def.subs && def.subs[label]) {
      S.pageSub[S.mfdPage] =
        S.pageSub[S.mfdPage] === label ? null : label;
      setStatus(label + " sublevel — candidate page (" + def.src + "), not captured.");
    } else {
      S.pageOpts[key] = !S.pageOpts[key];
      setStatus(label + " " + (S.pageOpts[key] ? "selected" : "deselected") +
        " — candidate page (" + def.src + "), not captured.");
    }
  }
  else setStatus(label + " — sublevel/behaviour not captured; not invented.");
  perspRender();
}
function perspBezelKey(k) { // HTML bezel buttons: MENU / FPL captured on PFD
  if (k === "PFD MENU") {
    S.menuPresses++;
    S.popup = S.menuPresses % 2 === 1 ? "setup" : "demo";
  } else if (k === "PFD FPL") S.popup = S.popup === "fpl" ? null : "fpl";
  else if (k === "PFD CLR") { S.popup = null; S.menuPresses = 0; }
  else if (k === "PFD Direct-to") perspPressGCU("Direct-to");
  else if (k === "PFD PROC") perspPressGCU("PROC");
  else if (k === "PFD ENT") perspPressGCU("ENT");
  else setStatus(k + " — behaviour not captured; not invented.");
  perspRender();
}


// Slice 9 text metrics: per-glyph ADVANCE widths (guest px, ASCII
// 32-126) by cap height, regular + condensed families. Advance, not
// bitmap width: bitmap widths include padding (~+1px/glyph) and
// over-space strings into fixed fields. Digits are tabular (equal
// advance) in every row. Clean-room OFL font stack is horizontally
// scaled so each string's rendered width matches its advance sum at
// the requested cap height; no proprietary font is embedded.
const ADV = {
  reg: {
    9: "5,1,3,6,5,8,6,1,2,2,4,6,2,6,1,3,6,6,6,6,6,6,6,6,6,6,2,2,5,5,5,4,7,7,5,6,7,5,4,6,6,2,4,6,5,6,6,6,5,7,5,6,7,6,7,7,7,6,6,2,3,2,5,6,2,5,5,4,5,6,4,5,5,2,2,4,2,6,5,6,5,5,3,4,4,5,5,7,4,5,4,5,1,4,5",
    11: "6,2,4,8,7,10,9,1,3,3,5,7,3,7,2,4,7,7,7,7,7,7,7,7,7,7,2,2,7,7,7,5,10,8,7,7,8,6,6,8,7,2,5,7,6,8,7,8,6,8,7,6,8,7,8,8,7,8,7,3,4,3,7,7,3,6,7,6,7,7,5,7,6,2,4,6,2,9,6,7,7,7,5,5,5,6,7,8,6,7,6,5,1,5,7",
    12: "6,2,5,10,7,11,9,2,4,4,6,9,2,8,2,5,8,8,8,8,8,8,8,8,8,8,2,3,8,8,8,6,10,9,7,8,8,6,6,9,8,2,6,8,6,8,8,9,7,9,8,7,8,8,9,9,8,8,8,3,5,3,7,8,3,7,7,6,7,8,5,7,7,2,4,7,2,10,7,7,7,7,5,6,6,7,8,11,7,8,6,5,1,5,8",
    15: "7,3,5,11,9,15,12,2,4,4,7,11,4,11,2,6,11,11,11,11,11,11,11,11,11,11,2,3,10,10,10,7,14,12,9,10,11,8,8,11,11,3,8,10,8,12,10,12,9,12,10,9,11,11,12,13,11,11,10,4,6,4,9,11,4,9,9,8,9,9,7,9,9,3,5,9,3,12,9,9,9,9,6,7,7,9,9,12,9,10,8,8,2,8,10",
    17: "8,3,6,13,10,17,13,2,5,5,9,12,3,12,3,6,12,12,12,12,12,12,12,12,12,12,3,4,12,12,12,8,16,13,11,12,12,10,9,13,12,3,9,12,9,12,12,14,10,13,12,10,13,11,13,15,13,13,13,5,7,5,11,12,5,10,10,9,10,10,7,10,9,3,5,10,3,14,9,10,10,10,7,8,8,9,11,13,11,11,9,8,2,8,12",
    19: "9,3,7,15,11,20,15,2,5,5,10,14,4,13,3,7,13,13,13,13,13,13,13,13,13,13,3,4,13,13,13,9,18,15,12,13,14,11,10,14,13,3,10,14,11,14,13,15,12,16,13,12,15,13,15,17,15,15,13,6,8,6,14,13,5,11,12,10,12,12,9,12,11,3,6,12,3,16,11,12,12,12,8,9,9,11,13,17,13,13,10,9,2,9,13",
    22: "10,4,8,18,13,22,18,3,7,7,12,16,5,15,3,9,15,15,15,15,15,15,15,15,15,15,3,5,16,16,16,11,21,18,14,15,16,13,12,17,15,4,12,16,12,16,15,18,14,18,15,14,16,15,18,19,17,17,16,7,9,7,15,15,6,13,14,12,14,15,11,14,14,4,7,13,4,19,14,14,14,14,9,10,10,14,15,18,15,15,12,11,3,11,16",
    27: "12,5,10,22,16,28,22,3,8,8,14,20,7,19,5,11,19,19,19,19,19,19,19,19,19,19,5,5,20,20,20,13,27,23,18,19,20,16,15,21,20,5,14,20,15,20,20,22,17,22,19,18,20,19,23,24,21,21,19,8,11,8,20,19,8,16,17,15,17,18,13,17,16,5,8,17,5,23,16,17,17,17,12,13,13,16,19,24,18,18,15,14,3,14,20" },
  cond: {
    14: "7,2,4,10,7,13,11,2,4,4,7,10,2,4,2,5,9,9,9,9,9,9,9,9,9,9,2,2,9,9,9,6,14,10,8,9,9,7,7,10,9,2,4,9,7,10,9,10,7,10,9,8,10,9,10,11,9,9,9,3,5,3,9,9,3,7,8,7,8,8,6,8,7,2,3,7,2,10,8,8,8,8,5,7,5,7,8,11,8,8,7,6,2,6,9",
    15: "7,2,5,11,8,15,11,2,4,4,7,11,2,4,2,6,10,10,10,10,10,10,10,10,10,10,2,2,10,10,10,7,14,11,9,10,10,8,7,11,9,2,4,9,8,11,9,11,8,11,9,9,10,9,11,12,10,10,10,4,6,4,9,10,4,8,8,7,8,9,6,8,8,2,4,8,2,11,8,9,8,8,6,7,6,8,9,12,9,9,8,6,2,7,10",
    17: "8,2,5,13,9,16,13,2,4,4,9,12,3,5,2,7,11,11,11,11,11,11,11,11,11,11,2,3,12,12,12,8,16,13,10,11,12,9,8,12,11,2,5,11,9,12,11,13,9,13,11,10,12,11,13,13,12,12,11,4,6,4,11,11,4,9,9,8,9,10,7,9,9,2,4,9,2,12,9,9,9,9,6,8,7,9,10,12,10,10,8,7,2,7,12",
    18: "8,2,6,14,10,17,14,2,4,4,9,13,3,5,2,7,12,12,12,12,12,12,12,12,12,12,2,3,12,12,12,9,17,13,11,12,12,10,9,13,11,2,5,11,9,13,11,14,10,14,11,10,12,11,13,15,13,12,12,4,7,4,12,12,4,9,10,9,10,10,8,10,9,2,4,10,2,14,9,10,10,10,7,9,7,9,11,13,11,11,9,8,2,8,12",
    20: "9,2,6,16,11,19,15,2,5,5,10,14,4,6,3,7,13,13,13,13,13,13,13,13,13,13,3,4,14,14,14,9,19,15,12,13,14,11,10,14,14,3,6,13,10,14,13,15,11,15,13,12,14,14,15,16,14,14,14,5,8,5,14,13,5,11,12,10,12,13,8,12,11,2,5,11,2,16,11,13,12,12,8,10,9,11,13,16,13,12,10,9,2,9,14",
    22: "10,3,7,17,13,21,17,2,6,6,11,16,4,7,3,8,14,14,14,14,14,14,14,14,14,14,3,4,16,16,16,10,22,17,13,15,15,12,11,16,15,3,6,14,12,17,15,17,12,17,14,13,16,14,17,18,15,15,15,5,8,5,16,14,6,12,12,11,12,13,10,12,12,3,5,12,3,18,12,13,12,12,8,11,9,12,13,17,13,13,11,10,2,10,16" },
};
for (const fam of Object.values(ADV))
  for (const k of Object.keys(fam)) fam[k] = fam[k].split(",").map(Number);
// Advance-sum width of s in guest px at guest cap height capGuest.
// Nearest tabulated cap row, linearly rescaled; non-ASCII glyphs take
// the digit advance (tabular) as a neutral placeholder width.
function advWidth(s, capGuest, condensed) {
  const fam = condensed ? ADV.cond : ADV.reg;
  const caps = Object.keys(fam).map(Number);
  const cap = caps.reduce((a, b) => Math.abs(b - capGuest) < Math.abs(a - capGuest) ? b : a);
  const row = fam[cap], digit = row[48 - 32];
  let w = 0;
  for (const ch of String(s)) {
    const code = ch.codePointAt(0);
    w += (code >= 32 && code <= 126) ? row[code - 32] : digit;
  }
  return w * capGuest / cap;
}
// Draw text sized by cap height: fontPx is in drawing units, unit is
// drawing px per guest px (PFD raster 1.25, MFD native s). Horizontal
// scale matches the advance sum; advCap overrides the cap row used
// for width only (softkey labels: cap-15 advance row, so TMR/REF is
// 65 guest px inside the 85.33 guest softkey pitch).
const CAP_RATIO = 0.66; // OFL stack cap height / em, approx

// ---- Generic private-overlay asset seam (slice 14) ----
// Data-only overlay (injected at build time, absent in public build):
// globalThis.__PERSP_ASSETS__ = { font:{pages:[dataURI],families:
// {reg|cond:{cap:{cap,baseline,glyphs:{code:[page,x,y,w,h,advance,top,bearing]}}}}},
// parts:{name:{src,w,h,anchor:[x,y],tintable}} }. No asset names, stems
// or origins are known here; absent assets = current vector/OFL drawing.
const PERSP_ASSETS = (typeof globalThis !== "undefined" &&
  globalThis.__PERSP_ASSETS__) || null;
const _perspImg = {}, _perspTint = {};
function perspImage(src) {
  if (typeof Image === "undefined" || !src) return null;
  let im = _perspImg[src];
  if (!im) { im = new Image(); im.onload = () => {
    if (typeof perspRender === "function") perspRender(); };
    im.src = src; _perspImg[src] = im; }
  return (im.complete && im.naturalWidth) ? im : null;
}
function perspTinted(img, color, key) {
  if (!color || color === "#fff" || color === "#ffffff") return img;
  const k = key + "|" + color;
  let cv = _perspTint[k]; if (cv) return cv;
  if (typeof document === "undefined") return img;
  cv = document.createElement("canvas");
  cv.width = img.naturalWidth || img.width;
  cv.height = img.naturalHeight || img.height;
  const g = cv.getContext("2d");
  g.drawImage(img, 0, 0);
  g.globalCompositeOperation = "multiply";
  g.fillStyle = color; g.fillRect(0, 0, cv.width, cv.height);
  g.globalCompositeOperation = "destination-in";
  g.drawImage(img, 0, 0);
  _perspTint[k] = cv; return cv;
}
// Draw a named overlay part with its anchor at (x,y), dest size w x h.
// opts: {rotate (rad), tint, flipX, flipY, crop:[sx,sy,sw,sh],
// anchor:[x,y] in source px}. Returns false if absent /
// not yet decoded, so callers keep their vector fallback.
function drawPart(c, name, x, y, w, h, opts) {
  const part = PERSP_ASSETS && PERSP_ASSETS.parts &&
    PERSP_ASSETS.parts[name];
  if (!part) return false;
  const img = perspImage(part.src); if (!img) return false;
  const asp = (opts && opts.crop) ? opts.crop[2] / opts.crop[3]
                                  : part.w / part.h;
  if (w == null) w = h * asp;
  if (h == null) h = w / asp;
  const o = opts || {};
  const crop = o.crop || [0, 0, part.w, part.h];
  const ax = o.anchor ? o.anchor[0] :
        (part.anchor ? part.anchor[0] : part.w / 2);
  const ay = o.anchor ? o.anchor[1] :
        (part.anchor ? part.anchor[1] : part.h / 2);
  const src = (o.tint && part.tintable) ?
    perspTinted(img, o.tint, "part:" + name) : img;
  c.save(); c.translate(x, y);
  if (o.rotate) c.rotate(o.rotate);
  c.scale(o.flipX ? -1 : 1, o.flipY ? -1 : 1);
  c.imageSmoothingEnabled = true;
  c.drawImage(src, crop[0], crop[1], crop[2], crop[3],
    -(ax - crop[0]) * w / crop[2], -(ay - crop[1]) * h / crop[3], w, h);
  c.restore(); return true;
}

// ---- Phase D symbol textures (clean-room, legacy mkTex port) ----
// HSI arrows/bugs, ownship and map symbols are original vector
// drawings rendered once into offscreen canvases at PSYM_SCALE x
// their design size, then blitted (tinted at draw time via
// perspTinted) instead of re-stroking paths every frame. This is
// the public fallback: private-overlay parts (drawPart) still win
// where present. Geometry/colours preserve the previous inline
// drawing; stroke widths come from the PSYM_W tokens below (design
// px = dest px at each symbol's standard size) instead of ad-hoc
// per-call-site lineWidth values. No proprietary assets.
const PSYM_SCALE = 2;
const PSYM_W = { hair: 1.2, thin: 1.5, med: 2, bold: 2.5,
                 heavy: 4, cross: 5, courseShaft: 7 };
const _symDef = {}, _symTex = {};
function symDef(name, w, h, draw) { _symDef[name] = { w, h, draw }; }
// Design-space helpers: points are centred on (0,0).
function symPoly(c, pts, fill, stroke, lw) {
  c.beginPath();
  pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || PSYM_W.med;
    c.lineJoin = "miter"; c.stroke(); }
}
function symLine(c, x0, y0, x1, y1, stroke, lw) {
  c.strokeStyle = stroke; c.lineWidth = lw || PSYM_W.med;
  c.lineCap = "butt"; c.beginPath(); c.moveTo(x0, y0);
  c.lineTo(x1, y1); c.stroke();
}
function symCircle(c, x, y, r, fill, stroke, lw, dash) {
  c.beginPath(); c.arc(x, y, r, 0, 7);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || PSYM_W.med;
    c.setLineDash(dash || []); c.stroke(); c.setLineDash([]); }
}
// Lazily render (and cache) a symbol texture; null when there is
// no usable canvas (Node harness / stub document), in which case
// drawSym is a no-op like legacy texQuad.
function symTexture(name) {
  if (_symTex[name]) return _symTex[name];
  const def = _symDef[name];
  if (!def || typeof document === "undefined" ||
      !document.createElement) return null;
  try {
    const cv = document.createElement("canvas");
    cv.width = def.w * PSYM_SCALE; cv.height = def.h * PSYM_SCALE;
    cv.naturalWidth = cv.width; cv.naturalHeight = cv.height;
    cv.k = PSYM_SCALE;
    const c = cv.getContext("2d");
    c.scale(PSYM_SCALE, PSYM_SCALE);
    c.translate(def.w / 2, def.h / 2);
    def.draw(c, def.w, def.h);
    _symTex[name] = cv; return cv;
  } catch (e) { return null; }
}
// Centre-anchored blit. opts: {tint, rotate (rad), flipX, flipY}.
function drawSym(c, name, x, y, w, h, opts) {
  const tex = symTexture(name); if (!tex) return false;
  const o = opts || {};
  const src = o.tint ? perspTinted(tex, o.tint, "sym:" + name) : tex;
  c.save(); c.translate(x, y);
  if (o.rotate) c.rotate(o.rotate);
  if (o.flipX || o.flipY) c.scale(o.flipX ? -1 : 1, o.flipY ? -1 : 1);
  c.imageSmoothingEnabled = true;
  c.drawImage(src, -w / 2, -h / 2, w, h);
  c.restore(); return true;
}
// Shaft segment: solid white bar, stretched lengthwise at draw so
// the dest width is exactly the stroke token.
symDef("shaft", 8, 8, c => { c.fillStyle = "#fff";
  c.fillRect(-4, -4, 8, 8); });
// HSI course-arrow head (tip up) and bearing-pointer head/tail.
symDef("courseHead", 36, 46, c =>
  symPoly(c, [[0, -23], [-18, 23], [18, 23]], "#fff"));
symDef("bearingHead", 22, 34, c =>
  symPoly(c, [[0, -17], [-11, 17], [11, 17]], "#fff"));
// Heading bug: bowtie, two triangles point-to-point (native crop).
symDef("hdgBug", 40, 20, c => symPoly(c,
  [[-20, -8.5], [-20, 8.5], [0, -0.5], [20, 8.5], [20, -8.5],
   [0, -0.5]], "#fff"));
// Fixed heading index triangle under the HDG box (tip down).
symDef("hdgIndex", 24, 20, c =>
  symPoly(c, [[0, 10], [-12, -10], [12, -10]], "#fff"));
// HSI ownship cross at standard rose size (wing span r*0.5,
// fuselage -18..+20, tail bar +17); dest width scales with rose.
symDef("hsiCross", 106, 44, c => {
  symLine(c, -50, 0, 50, 0, "#fff", PSYM_W.cross);
  symLine(c, 0, -18, 0, 20, "#fff", PSYM_W.cross);
  symLine(c, -14, 17, 14, 17, "#fff", PSYM_W.heavy);
});
symDef("devDot", 20, 20, c =>
  symCircle(c, 0, 0, 8, null, "#fff", PSYM_W.bold));
// HSI tick ring at standard rose size (outer 160.3 guest px x1.25
// = 200.4 design px; long ticks to the 146 label radius, short =
// 0.57 x long; 30deg ticks heavier). Rotated by -heading at draw;
// labels stay upright and are drawn separately.
symDef("hsiTickRing", 408, 408, c => {
  for (let d = 0; d < 360; d += 5) {
    const a = (d - 90) * Math.PI / 180, long = d % 10 === 0;
    const rIn = long ? 182.5 : 190.2;
    symLine(c, rIn * Math.cos(a), rIn * Math.sin(a),
      200.4 * Math.cos(a), 200.4 * Math.sin(a), "#fff",
      d % 30 === 0 ? PSYM_W.heavy : 3);
  }
});
// Map ownship silhouette (design s=20) + separate dark edge layer
// so the fill can be tinted without tinting the outline.
const PLANE_PTS = [[0, -20], [4.4, -2], [20, 7], [20, 12],
  [4.4, 9], [4.4, 17], [10, 20], [-10, 20], [-4.4, 17],
  [-4.4, 9], [-20, 12], [-20, 7], [-4.4, -2]];
symDef("plane", 44, 44, c => symPoly(c, PLANE_PTS, "#fff"));
symDef("planeEdge", 44, 44, c =>
  symPoly(c, PLANE_PTS, null, "#225", PSYM_W.thin));
// Map waypoint symbols (drawRealMap geometry preserved).
symDef("fixTri", 16, 16, c =>
  symPoly(c, [[0, -6], [-6, 5], [6, 5]], "#fff"));
symDef("fixTriEdge", 16, 16, c => symPoly(c,
  [[0, -6], [-6, 5], [6, 5]], null, "#000", PSYM_W.hair));
symDef("disc", 18, 18, c => symCircle(c, 0, 0, 7, "#fff"));
symDef("discEdge", 18, 18, c =>
  symCircle(c, 0, 0, 7, null, "#fff", PSYM_W.thin));
symDef("metarDisc", 16, 16, c => symCircle(c, 0, 0, 6, "#fff"));
symDef("metarEdge", 16, 16, c =>
  symCircle(c, 0, 0, 6, null, "#000", 1));
symDef("vorHex", 20, 20, c => {
  const pts = [];
  for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3;
    pts.push([8 * Math.cos(a), 8 * Math.sin(a)]); }
  symPoly(c, pts, null, "#2470d8", PSYM_W.med);
  symCircle(c, 0, 0, 2, "#2470d8");
});
symDef("ndb", 20, 20, c => {
  symCircle(c, 0, 0, 8, null, "#c605c9", PSYM_W.thin, [2, 3]); // MAG
  symCircle(c, 0, 0, 3, "#c605c9");
});
symDef("diamond", 34, 34, c =>
  symPoly(c, [[0, -15], [15, 0], [0, 15], [-15, 0]], "#fff"));
symDef("diamondEdge", 34, 34, c => symPoly(c,
  [[0, -15], [15, 0], [0, 15], [-15, 0]], null, "#000", PSYM_W.med));
symDef("traffic", 20, 20, c => symPoly(c,
  [[0, -9], [8, 7], [-8, 7]], "#fff", "#000", PSYM_W.thin));
// Obstacle asterisk (tinted red at draw) and lightning bolt
// (replaces the font-dependent ✦ glyph).
symDef("obstacle", 20, 20, c => {
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 4 + 0.4;
    symLine(c, -8 * Math.cos(a), -8 * Math.sin(a),
      8 * Math.cos(a), 8 * Math.sin(a), "#fff", PSYM_W.med); }
});
symDef("bolt", 16, 20, c => symPoly(c,
  [[1, -10], [-6, 1], [-1, 1], [-3, 10], [6, -2], [1, -2]], "#fff"));
// North-up chevron (N letter drawn as text on top).
symDef("northArrow", 36, 48, c => symPoly(c,
  [[0, -22], [-14, 22], [0, 11], [14, 22]], "#fff", "#333", 1));
function perspFontRow(condensed, capGuest) {
  const fam = PERSP_ASSETS && PERSP_ASSETS.font &&
    PERSP_ASSETS.font.families &&
    PERSP_ASSETS.font.families[condensed ? "cond" : "reg"];
  if (!fam) return null;
  const caps = Object.keys(fam).map(Number);
  if (!caps.length) return null;
  const cap = caps.reduce((a, b) =>
    Math.abs(b - capGuest) < Math.abs(a - capGuest) ? b : a);
  return fam[cap];
}
// Atlas text path behind gtxt(): glyph-by-glyph blit, pen advance =
// overlay advance (proven equal to the ADV row), ink sized by cap
// height. Missing glyphs fall back per-glyph to fillText and are
// counted on globalThis.__PERSP_FALLBACKS__ for the private harness.
function perspAtlasText(c, s, x, y, fontPx, color, align, unit,
                        condensed, stack, weight, advCap, capGuest, target) {
  const row = perspFontRow(condensed, advCap || capGuest);
  if (!row || !row.glyphs) return false;
  const pages = PERSP_ASSETS.font.pages || [];
  const imgs = pages.map(perspImage);
  if (imgs.some(im => !im)) return false;
  const str = String(s);
  let pen = align === "center" ? x - target / 2 :
            align === "right" ? x - target : x;
  const capTop = y - capGuest * unit / 2;
  const inkScale = capGuest / row.cap * unit;
  // Slice 30 fit: target may be maxW-capped below the natural
  // advance sum; squeeze pen + ink horizontally by the same ratio
  // as the public path so the private variant cannot overrun.
  const natural = advWidth(s, advCap || capGuest, condensed) * unit;
  const fit = natural > 0 ? Math.min(1, target / natural) : 1;
  const penScale = (advCap || capGuest) / row.cap * unit * fit;
  c.save(); c.imageSmoothingEnabled = true;
  for (const ch of str) {
    const g = row.glyphs[ch.codePointAt(0)];
    if (!g) {
      globalThis.__PERSP_FALLBACKS__ =
        (globalThis.__PERSP_FALLBACKS__ || 0) + 1;
      const fc = globalThis.__PERSP_FALLBACK_CHARS__ =
        globalThis.__PERSP_FALLBACK_CHARS__ || {};
      fc[ch] = (fc[ch] || 0) + 1;
      c.fillStyle = color || "#fff";
      c.font = `${weight} ${fontPx}px ${stack}`;
      c.textAlign = "left"; c.textBaseline = "middle";
      c.save(); c.translate(pen, y); c.scale(fit, 1);
      c.fillText(ch, 0, 0); c.restore();
      pen += advWidth(ch, advCap || capGuest, condensed) * unit * fit;
      continue;
    }
    const [pg, gx, gy, gw, gh, adv, top] = g;
    if (gw > 0 && gh > 0) {
      const src = perspTinted(imgs[pg], color || "#fff", "font:" + pg);
      c.drawImage(src, gx, gy, gw, gh,
        pen + (g[7] || 0) * inkScale * fit, capTop + top * inkScale,
        gw * inkScale * fit, gh * inkScale);
    }
    pen += adv * penScale;
  }
  c.restore(); return true;
}

// ---- Public clean-room glyph atlas (Phase A font) ----
// PERSP_FONT (app/font-perspective.js, OFL Noto rasterization) is
// the public-build text path: glyph-by-glyph tinted blits at true
// proportions, pen advance from measured ADV rows. Replaces the
// squeezed system-font stack (Arial Narrow fallback distortion).
// Private overlay atlas above still wins when present.
const _perspGlyphCache = {};
function perspGlyphCanvas(fam, ch, color) {
  const key = fam + "|" + ch + "|" + color;
  let cv = _perspGlyphCache[key];
  if (cv !== undefined) return cv;
  cv = null;
  const g = typeof PERSP_FONT !== "undefined" &&
    PERSP_FONT[fam] && PERSP_FONT[fam][ch];
  if (g && g[0] > 0 && typeof document !== "undefined") {
    const [w, h, , , b64] = g;
    const bin = atob(b64);
    cv = document.createElement("canvas");
    cv.width = w; cv.height = h;
    const ctx = cv.getContext("2d");
    const img = ctx.createImageData(w, h);
    // Parse #rgb/#rrggbb; named colours fall back to white ink
    // multiplied by fill via globalCompositeOperation below.
    let r = 255, gg = 255, b = 255;
    const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color || "#fff");
    if (m) {
      const hex = m[1].length === 3
        ? m[1].split("").map(d => d + d).join("") : m[1];
      r = parseInt(hex.slice(0, 2), 16);
      gg = parseInt(hex.slice(2, 4), 16);
      b = parseInt(hex.slice(4, 6), 16);
    }
    for (let i = 0; i < w * h; i++) {
      const byte = bin.charCodeAt(i >> 1);
      const nib = (i & 1) ? byte & 15 : byte >> 4;
      img.data[i * 4] = r; img.data[i * 4 + 1] = gg;
      img.data[i * 4 + 2] = b; img.data[i * 4 + 3] = nib * 17;
    }
    ctx.putImageData(img, 0, 0);
    if (!m && color && color !== "#fff") {
      ctx.globalCompositeOperation = "source-in";
      ctx.fillStyle = color; ctx.fillRect(0, 0, w, h);
    }
  }
  _perspGlyphCache[key] = cv;
  return cv;
}
function perspPublicText(c, s, x, y, color, align, unit, condensed,
                         advCap, capGuest, target, opts) {
  if (typeof PERSP_FONT === "undefined" ||
      typeof document === "undefined") return false;
  const fam = condensed ? "cond" : "reg";
  if (!PERSP_FONT[fam]) return false;
  const str = String(s);
  // All glyphs must exist; else fall through to vector path.
  for (const ch of str)
    if (!PERSP_FONT[fam][ch]) return false;
  const natural = advWidth(s, advCap || capGuest, condensed) * unit;
  const fit = natural > 0 ? Math.min(1, target / natural) : 1;
  let pen = align === "center" ? x - target / 2 :
            align === "right" ? x - target : x;
  const capTop = y - capGuest * unit / 2;
  const inkScale = capGuest * unit / PERSP_FONT_CAP;
  const advScale = unit * fit;
  const draw = (col, dx, dy) => {
    let p = pen;
    for (const ch of str) {
      const g = PERSP_FONT[fam][ch];
      const cv = perspGlyphCanvas(fam, ch, col);
      if (cv) c.drawImage(cv, p + g[2] * inkScale * fit + dx,
        capTop + g[3] * inkScale + dy,
        g[0] * inkScale * fit, g[1] * inkScale);
      p += advWidth(ch, advCap || capGuest, condensed) * advScale;
    }
  };
  c.save(); c.imageSmoothingEnabled = true;
  if (opts && opts.halo) {
    const o = Math.max(1, capGuest * unit * 0.09);
    draw("#000", -o, 0); draw("#000", o, 0);
    draw("#000", 0, -o); draw("#000", 0, o);
  }
  draw(color || "#fff", 0, 0);
  c.restore();
  return true;
}
function gtxt(c, s, x, y, fontPx, color, align, unit, condensed, stack, weight, advCap, opts) {
  const capGuest = fontPx * CAP_RATIO / unit;
  let target0 = advWidth(s, advCap || capGuest, condensed) * unit;
  // Slice 30 text-fit: opts.maxW (drawing units) caps the rendered
  // advance by extra horizontal squeeze, so a field can guarantee
  // no overrun into its neighbour at any value length. opts.halo
  // strokes a dark outline first so text over gauge arcs / map
  // graphics stays legible instead of showing graphics through
  // glyph counters (Guy screenshot Dec 23: %Pwr arc strike).
  const fit = opts && opts.maxW && target0 > opts.maxW
    ? opts.maxW / target0 : 1;
  target0 *= fit;
  if (globalThis.__PERSP_TEXT_BOXES__) {
    // Phase C text-fit audit record (tools/perspective-geometry-
    // audit.mjs): rendered box plus natural (unsqueezed) width, the
    // maxW fit ratio actually applied, and the declared maxW, so
    // over-squeeze is assertable, not just final-box bounds.
    // opts.rotatedAt [cx,cy] = centre of a -90deg rotated label
    // (W&B axis title): record the true rotated bbox, not the
    // unrotated pen box at the origin.
    let x0 = align === "center" ? x - target0 / 2 :
               align === "right" ? x - target0 : x;
    let y0 = y - fontPx * 0.36, y1 = y + fontPx * 0.36, x1 = x0 + target0;
    if (opts && opts.rotatedAt) {
      const [cx, cy] = opts.rotatedAt, hh = fontPx * 0.36;
      x0 = cx - hh; x1 = cx + hh; y0 = cy - target0 / 2; y1 = cy + target0 / 2;
    }
    globalThis.__PERSP_TEXT_BOXES__.push({ s: String(s), x0, x1, y0, y1,
      seq: (globalThis.__PERSP_SEQ__ =
            (globalThis.__PERSP_SEQ__ || 0) + 1),
      y: opts && opts.rotatedAt ? opts.rotatedAt[1] : y, unit, fontPx,
      naturalW: fit > 0 ? target0 / fit : target0, fit,
      maxW: opts && opts.maxW ? opts.maxW : null });
  }
  if (PERSP_ASSETS && perspAtlasText(c, s, x, y, fontPx, color, align,
      unit, condensed, stack, weight, advCap, capGuest, target0))
    return target0;
  if (perspPublicText(c, s, x, y, color, align, unit, condensed,
      advCap, capGuest, target0, opts))
    return target0;
  c.save(); c.translate(x, y);
  c.fillStyle = color || "#fff";
  c.font = `${weight} ${fontPx}px ${stack}`;
  c.textAlign = align || "left"; c.textBaseline = "middle";
  const measured = c.measureText(String(s)).width;
  const target = target0;
  const xs = (measured > 0 ? Math.min(1.7, Math.max(0.5, target / measured)) : 1);
  c.scale(xs, 1);
  if (opts && opts.halo) {
    c.strokeStyle = "rgba(0,0,0,.88)"; c.lineWidth = fontPx * 0.22;
    c.lineJoin = "round"; c.strokeText(String(s), 0, 0);
  }
  c.fillText(String(s), 0, 0);
  c.restore();
  return target;
}
// ---- Rendering: guest fractions, anisotropic full-frame ----
// X(f): f of guest width, raster =1.25*guestX. Y(f): f of guest
// height, raster =(902/768)*guestY. Guest->display is sx x sy with
// y0=0 (slice 10); inner drawing units are raster px.
const RY = 902 / 768; // raster px per guest px, vertical
const X = f => 1.25 * (f * PERSP.guest.w);
const Y = f => RY * (f * PERSP.guest.h);
const gX = gx => 1.25 * gx, gY = gy => RY * gy;
const CYAN = "#00f0f1", MAG = "#c605c9", GRN = "#00e065", YEL = "#ffe600";
function ptxt(c, s, x, y, size, color, align, advCap, opts) {
  const f = PERSP.geom.font; // condensed OFL stack, PFD
  return gtxt(c, s, x, y, size, color, align, 1.25, true, f.stack, f.weight, advCap, opts);
}
// Phase C pixel-snap rule (legacy lesson, formalised): an axis-
// aligned hairline (lineWidth <= 1.5 inner units) must land its
// stroke edges on pixel boundaries of the frame it is drawn in
// (PFD raster px / MFD native 840x592 px), or it renders as a
// blurred 2px grey smear instead of a crisp 1px line. Centre is
// snapped onto the w/2 grid (centre - w/2 integer): w=1 ->
// half-integer centre (both edges on boundaries), w=1.5 -> .25/.75
// centre (one edge on a boundary; 1.5px cannot align both), w=2
// -> integer centre.
// Diagonal/curved/map geometry and thicker strokes are exempt
// (anti-aliasing intended there). Audit: tools/perspective-
// geometry-audit.mjs records every thin axis stroke and asserts
// snapped centres across all pages.
function snapStroke(v, w) { return Math.round(v - w / 2) + w / 2; }
function hairRect(c, x, y, w, h, color, lw) {
  lw = lw || 1;
  const x0 = snapStroke(x, lw), y0 = snapStroke(y, lw);
  c.strokeStyle = color; c.lineWidth = lw;
  c.strokeRect(x0, y0, snapStroke(x + w, lw) - x0,
               snapStroke(y + h, lw) - y0);
}
function prect(c, x, y, w, h, fill, stroke) {
  if (fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
  if (stroke) hairRect(c, x, y, w, h, stroke, 1.5);
}
function pline(c, pts, color, w, dash) {
  w = w || 2;
  if (w <= 1.5 && pts.length === 2 &&
      (pts[0][0] === pts[1][0] || pts[0][1] === pts[1][1]))
    pts = pts.map(([x, y]) => [snapStroke(x, w), snapStroke(y, w)]);
  c.strokeStyle = color; c.lineWidth = w; c.setLineDash(dash || []);
  c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
  c.stroke(); c.setLineDash([]);
}
// ---- Phase B design tokens + component kit (guide 190-02183-03
// figures: measured proportions/colours, original drawing) ----
const PT = { panelTop:"#26262f", panelBot:"#0a0a10", panelEdge:"#9a9aa2",
  titleTab:"#34343f", track:"#18181e", trackEdge:"#7a7a84",
  green:"#00e065", greenDim:"#00b34d", red:"#d81f26", yellow:"#e8d832",
  label:"#fff", value:"#fff", radius:7,
  txt:{ title:15, label:15, small:13, tick:15, value:26, valueSm:19 } };
function rrect(c,x,y,w,h,r){ r=Math.min(r,w/2,h/2); c.beginPath();
  c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r);
  c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
function panelFill(c,x,y,w,h,r){ const g=c.createLinearGradient(0,y,0,y+h);
  g.addColorStop(0,PT.panelTop); g.addColorStop(1,PT.panelBot);
  rrect(c,x,y,w,h,r===undefined?PT.radius:r); c.fillStyle=g; c.fill();
  c.strokeStyle=PT.panelEdge; c.lineWidth=1.5; c.stroke(); }
// Vertical bar with inset track + gradient fill. frac 0..1 from bottom.
function barV(c,x,y,w,h,frac,col){ rrect(c,x,y,w,h,2); c.fillStyle=PT.track; c.fill();
  c.strokeStyle=PT.trackEdge; c.lineWidth=1; c.stroke();
  if(frac!==null&&frac>0){ const fh=h*Math.min(1,frac);
    const g=c.createLinearGradient(0,y+h-fh,0,y+h);
    g.addColorStop(0,col||PT.green); g.addColorStop(1,PT.greenDim);
    c.save(); rrect(c,x+1,y+h-fh,w-2,fh,2); c.clip();
    c.fillStyle=col?col:g; c.fillRect(x+1,y+h-fh,w-2,fh); c.restore(); } }
// Horizontal band bar (green/red zones) with inset track.
function barBand(c,x,y,w,h,greenFrac){ rrect(c,x,y,w,h,2); c.fillStyle=PT.track; c.fill();
  c.strokeStyle=PT.trackEdge; c.lineWidth=1; c.stroke();
  c.save(); rrect(c,x+1,y+1,w-2,h-2,2); c.clip();
  c.fillStyle=PT.green; c.fillRect(x+1,y+1,(w-2)*greenFrac,h-2);
  c.fillStyle=PT.red; c.fillRect(x+1+(w-2)*greenFrac,y+1,(w-2)*(1-greenFrac),h-2);
  c.restore(); }
function ownship(c, x, y, s, tint) {
  // Phase D: pre-rendered plane texture (design s=20, 44px canvas)
  // + untinted dark edge layer; fill tinted at draw.
  const d = 44 * s / 20;
  drawSym(c, "plane", x, y, d, d, { tint: tint || "#ffffff" });
  drawSym(c, "planeEdge", x, y, d, d);
}
function softRow(c, labels, active) {
  const g = PERSP.geom, w = PERSP.raster.w / 12, y = Y(g.softY), h = Y(1 - g.softY);
  labels.forEach((s, i) => {
    const inv = s === "Message";
    const grey = (s === "OBS" && S.pfdRow === "top") ||
      (S.pfdRow === "svt" && s === "Pathways") ||
      ["VNV Prof","VNV D->","ATK OFS","ACT Leg","LD APR","Charts"].includes(s) && S.mfdPage !== "Navigation Map" && s !== "Charts" ||
      (s === "Chart" && S.mfdPage === "Airport Info");
    const grad = c.createLinearGradient(0, y, 0, y + h);
    grad.addColorStop(0, inv ? "#fff" : "#3a3a3a"); grad.addColorStop(0.5, inv ? "#eee" : "#1c1c1c");
    grad.addColorStop(1, inv ? "#ccc" : "#050505");
    c.fillStyle = grad; c.fillRect(i * w, y, w, h);
    hairRect(c, i * w, y, w, h, "#555", 1.5);
    if (s) ptxt(c, s, i * w + w / 2, y + h / 2 - 2, s.length > 8 ? 18 : 20,
      inv ? "#000" : grey ? "#666" : (s === "All" && S.mfdPage === "Navigation Map" ? CYAN : "#fff"), "center", 15, { maxW: w - 8 });
    const under = (active && active(i, s)) || (S.pfdRow === "svt" &&
      ((s === "Terrain" && S.svt.terrain) || (s === "HDG LBL" && S.svt.hdgLbl) ||
       (s === "APT Sign" && S.svt.aptSign) || (s === "Wire" && S.svt.wire))) ||
      (S.mfdPage === "Engine" && !S.mfdRow && s === "Engine") ||
      (S.mfdPage === "Airport Info" && (s === "Info" || s === "1"));
    if (under && s) { c.fillStyle = GRN; c.fillRect(i * w + 8, y + h - 6, w - 16, 4); }
  });
}
// Vertical tape, SVT-off oracle overlay-measured Dec 22, 2026 (slice 5):
// ASI: white spine + ticks on RIGHT edge, numbers left of spine, drum
// value box protruding left with right-pointing pointer at spine.
// ALT: ticks on LEFT edge, NO spine, numbers centred, value box
// protruding left with left-pointing tip + taller drum section right.
function tape(c, x0, x1, value, step, fmt, curFmt, span, side) {
  const g = PERSP.geom, x = X(x0), w = X(x1 - x0), y = Y(g.tapeY[0]), h = Y(g.tapeY[1] - g.tapeY[0]);
  // Guest tape model: field rects ASI (154,115,87,340) / ALT
  // (703,114,106,342); column centre x34 field-local, width 70-71.
  // ALT 57.0 guest px/100ft (=fieldH 342/600ft), ASI 56.4/10kt.
  const per = side === "alt"
    ? (PERSP.guest.tick.alt100 / 100) * RY
    : (PERSP.guest.tick.asi10 / 10) * RY;
  const hy = Y(g.horizonY);
  c.fillStyle = "rgba(24,20,92,.62)"; c.fillRect(x, y, w, Math.max(0, hy - y));
  c.fillStyle = "rgba(70,30,10,.66)"; c.fillRect(x, hy, w, y + h - hy);
  if (side !== "alt") { c.fillStyle = "#fff"; c.fillRect(x + w - 14, y, 12, h); }
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  for (let v = Math.ceil((value - span) / step) * step; v <= value + span; v += step) {
    const yy = hy - (v - value) * per;
    if (yy < y + 14 || yy > y + h - 14 || v < 0) continue;
    if (side === "alt") {
      pline(c, [[x, yy], [x + 18, yy]], "#fff", 3);
      for (let m = 1; m < 5; m++) { const my = yy - m * step * per / 5;
        if (my > y) pline(c, [[x, my], [x + 12, my]], "#ddd", 2); }
      // Native: ALT numbers right edge 5px inside tape right (x658/663),
      // cap height 13px @840 wide. Right-aligned, not centred (slice 6).
      ptxt(c, fmt(v), x + w - 8, yy, 29, "#fff", "right");
    } else {
      pline(c, [[x + w - 38, yy], [x + w - 14, yy]], "#fff", 3);
      for (let m = 1; m < 5; m++) { const my = yy - m * step * per / 5;
        if (my > y) pline(c, [[x + w - 30, my], [x + w - 14, my]], "#ddd", 1.5); }
      // Native: ASI numbers right edge x168, spine x188-195 (tape 127-197)
      if (v >= 30) ptxt(c, fmt(v), x + 63, yy, 29, "#fff", "right");
    }
  }
  c.restore();
  if (side === "alt") {
    // Drum box: main section left of tape + taller tens drum at tape edge,
    // small left-pointing tip on the left (oracle crop).
    prect(c, x + 9, hy - 25, 64, 50, "#000", "#fff");
    prect(c, x + 75, hy - 37, 49, 75, "#000", "#fff");
    c.fillStyle = "#000"; c.beginPath();
    c.moveTo(x - 2, hy); c.lineTo(x + 11, hy - 12); c.lineTo(x + 11, hy + 12);
    c.closePath(); c.fill(); c.strokeStyle = "#fff"; c.stroke();
    const cur = (curFmt || fmt)(value);
    // Drum digits at value-box thirds (x+w/3, x+2w/3 guest model).
    ptxt(c, cur.slice(0, -2), x + 71, hy, 34, "#fff", "right");
    ptxt(c, cur.slice(-2), x + 75 + 49 / 2, hy - 8, 32, "#fff", "center");
    ptxt(c, String((value - 20) % 100).padStart(2, "0"), x + 75 + 49 / 2, hy + 26, 28, "#bbb", "center");
  } else {
    prect(c, x - 29, hy - 25, 96, 50, "#000", "#fff");
    prect(c, x + 69, hy - 37, 29, 75, "#000", "#fff");
    c.fillStyle = "#000"; c.beginPath();
    c.moveTo(x + w + 2, hy); c.lineTo(x + w - 12, hy - 12); c.lineTo(x + w - 12, hy + 12);
    c.closePath(); c.fill(); c.strokeStyle = "#fff"; c.stroke();
    ptxt(c, (curFmt || fmt)(value), x + 63, hy, 30, "#fff", "right");
  }
}
// Slice 25 popup geometry from constants: only the Demo POS/VEL
// exemplar rect guest (716,491,302,220) is measured. Other popups
// keep its right edge (1018) and bottom (711) as a candidate
// anchor; width/height are derived from content advance widths
// (font-anchor audit: label column + value column + padding, so
// no line overflows) instead of a fixed box with a guessed value
// column. Pure + exported for tests.
function popupLayout(title, lines) {
  const A = PERSP.popupAnchor, cap = 24 * CAP_RATIO / 1.25;
  let labelW = 0, valueW = 0, singleW = advWidth(title, 25 * CAP_RATIO / 1.25, true);
  for (const ln of lines) {
    const parts = String(ln).split("|");
    if (parts.length === 2) {
      labelW = Math.max(labelW, advWidth(parts[0], cap, true));
      valueW = Math.max(valueW, advWidth(parts[1], cap, true));
    } else singleW = Math.max(singleW, advWidth(ln, cap, true));
  }
  const contentW = Math.max(singleW,
    labelW ? labelW + 14 + valueW : 0);
  const w = clamp(Math.max(A.minW, contentW + A.pad * 2), A.minW, A.maxW);
  const h = Math.max(A.minH, A.titleH + lines.length * A.rowH + 14);
  return { x: A.right - w, y: A.bottom - h, w, h,
           right: A.right, bottom: A.bottom,
           labelW, valueX: A.pad + (labelW ? labelW + 14 : 0),
           overflow: contentW + A.pad * 2 > w, candidate: true };
}
function popupBox(c, title, lines) {
  const L = popupLayout(title, lines);
  const x = gX(L.x), y = gY(L.y), w = L.w * 1.25, h = L.h * RY;
  const lh = PERSP.popupAnchor.rowH * RY;
  prect(c, x, y, w, h, "#000", "#888");
  ptxt(c, title, x + w / 2, y + 26, 25, CYAN, "center");
  lines.forEach((ln, i) => {
    const parts = String(ln).split("|"), yy = y + 68 + i * lh;
    if (parts.length === 2) {
      ptxt(c, parts[0], x + PERSP.popupAnchor.pad * 1.25, yy, 24, "#ddd");
      ptxt(c, parts[1], x + L.valueX * 1.25, yy, 24, CYAN);
    } else ptxt(c, ln, x + PERSP.popupAnchor.pad * 1.25, yy, 24, "#ddd");
  });
}
function topBarPFD(c, af) {
  const g = PERSP.geom, h = Y(g.topBarH);
  prect(c, 0, 0, X(1), h, "#000");
  prect(c, 0, 0, X(0.243), h - 2, "#0d0a06", "#444");
  const liveE = simEngine();
  ptxt(c, liveE.pwr !== null ? liveE.pwr + "% Power" : "?% Power", X(0.124), h / 2, 30, liveE.pwr !== null ? "#fff" : "#fa8", "center");
  prect(c, X(0.254), 0, X(0.492), h - 2, "#070714", "#444");
  // AFCS annunciation cells (blank at capture; engaged layout is a
  // candidate: lateral left, AP/FD centre, vertical right, active
  // green / armed white, manual Fig 7-2) + DIS/ETE right.
  [0.30, 0.40, 0.50].forEach(f => pline(c, [[X(f), h * 0.52], [X(f), h - 3]], "#333", 2));
  pline(c, [[X(0.248), h * 0.52], [X(0.575), h * 0.52]], "#333", 2);
  const ay = h * 0.76, annM = afcsAnnunciations();
  // Armed white / active green (manual Fig 7-2); armed->active
  // flash 10 s shown as a blink while the demo runs.
  const blinkOff = annM.flash && S.sim.running &&
    Math.floor(Date.now() / 500) % 2 === 1;
  const cell = (ann, fx) => {
    if (!ann || blinkOff) return;
    ptxt(c, ann.text + (ann.ref ? " " + ann.ref : ""), X(fx), ay, 21,
         ann.state === "armed" ? "#fff" : GRN, "center");
  };
  cell(annM.lat, 0.327);
  if (annM.centre && !blinkOff) ptxt(c, annM.centre, X(0.45), ay, 22, GRN, "center");
  cell(annM.vert, 0.545);
  const armedOnly = annM.armed.filter(t =>
    !annM.vert || t !== annM.vert.text);
  if (armedOnly.length)
    ptxt(c, armedOnly.join(" "), X(0.375), ay, 17, "#fff", "center");
  const ann = simAnnunciations();
  // ESP/STALL annunciations: candidate layout/thresholds.
  if (S.sim.running && (ann.esp || ann.stall || ann.stallWarn)) {
    const lab = ann.stall ? "STALL" : ann.stallWarn ? "STALL?" : "ESP";
    prect(c, X(0.585), h + 4, X(0.105), 30,
          ann.stall ? "#a00" : "#000", ann.stall ? "#fff" : "#fa8");
    ptxt(c, lab + " cand.", X(0.637), h + 19, 19,
         ann.stall ? "#fff" : "#fa8", "center");
  }
  if (S.sim.running) {
    ptxt(c, ang3(S.sim.hdgBug), X(0.335), h * 0.28, 19, CYAN, "center");
    ptxt(c, String(S.sim.altSel), X(0.455), h * 0.28, 19, CYAN, "center");
  }
  const guid = (S.sim.dto || S.nav.active.length) ? navGuidance() : null;
  ptxt(c, "DIS", X(0.529), h * 0.28, 20, "#ccc");
  ptxt(c, guid ? guid.dis.toFixed(1) + "NM" : "___NM",
    X(0.566), h * 0.28, 20, MAG);
  ptxt(c, "ETE", X(0.649), h * 0.28, 20, "#ccc");
  ptxt(c, guid && guid.eteMin !== null
    ? Math.floor(guid.eteMin / 60) + ":" +
      String(Math.round(guid.eteMin % 60)).padStart(2, "0")
    : "__:__", X(0.690), h * 0.28, 20, MAG);
  prect(c, X(0.756), 0, X(0.244), h - 2, "#070714", "#444");
  const comEntry = S.sim.tuneTarget === "COM" && S.radio.freqEntry;
  ptxt(c, fmtFreq(S.sim.com1), X(0.790), h * 0.28, 29,
    S.radio.comSel === 1 ? "#fff" : "#bbb");
  ptxt(c, "↔" + (comEntry && S.radio.comSel === 1
    ? S.radio.freqEntry : fmtFreq(S.sim.com1Stby)),
    X(0.875), h * 0.28, 22, S.radio.comSel === 1 ? CYAN : "#888");
  ptxt(c, "1C", X(0.995), h * 0.28, 20,
    S.radio.comSel === 1 ? CYAN : "#fff", "right");
  ptxt(c, fmtFreq(S.sim.com2), X(0.790), h * 0.74, 29,
    S.radio.comSel === 2 ? "#fff" : "#bbb");
  ptxt(c, fmtFreq(S.sim.com2Stby), X(0.898), h * 0.74, 25,
    S.radio.comSel === 2 ? CYAN : "#bbb");
  ptxt(c, "2M", X(0.995), h * 0.74, 20,
    S.radio.comSel === 2 ? CYAN : "#bbb", "right");
}
function fuelFracs(e, af) {
  // Live L/R quantity fractions when running; captured bar
  // fractions when stopped (capture state unchanged).
  if (e.fuelL === undefined || e.fuelL === null) return [0.62, 0.58];
  const side = (af.fuelGal || 56) / 2;
  return [clamp(e.fuelL / side, 0, 1), clamp(e.fuelR / side, 0, 1)];
}

// ---- SVT-lite backport (legacy DA40 #79 pattern; Cirrus Guide
// SVT: terrain, gridlines/Wire, horizon heading labels, flight
// path marker, runway highlighting, airport signs). Flat ground
// plane only: NO DEM relief, threat shading or Pathways; colours/
// geometry candidate [U] until oracle SVT capture.
const perspSvtOn = () => !!(S.svt && S.svt.terrain);
function perspSvtBasis() {
  const m = S.sim, h = m.hdg * Math.PI / 180,
    p = m.pitch * Math.PI / 180, r = m.roll * Math.PI / 180;
  const f0 = [Math.sin(h), Math.cos(h), 0], r0 = [Math.cos(h), -Math.sin(h), 0];
  const f = [f0[0] * Math.cos(p), f0[1] * Math.cos(p), Math.sin(p)];
  const u1 = [-f0[0] * Math.sin(p), -f0[1] * Math.sin(p), Math.cos(p)];
  const rt = [r0[0] * Math.cos(r) - u1[0] * Math.sin(r),
              r0[1] * Math.cos(r) - u1[1] * Math.sin(r), -u1[2] * Math.sin(r)];
  const up = [r0[0] * Math.sin(r) + u1[0] * Math.cos(r),
              r0[1] * Math.sin(r) + u1[1] * Math.cos(r), u1[2] * Math.cos(r)];
  return { f, rt, up };
}
const dot3p = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
// Focal from pitch ladder scale so SVT and ladder agree.
const PERSP_SVT_F = 6.92 * 180 / Math.PI;
function perspSvtProject(pt, cx, hy0, B) {
  B = B || perspSvtBasis();
  const z = dot3p(pt, B.f); if (z < 0.02) return null;
  return [cx + PERSP_SVT_F * dot3p(pt, B.rt) / z,
          hy0 - PERSP_SVT_F * dot3p(pt, B.up) / z];
}
function perspSvtGround(lat, lon, aglFt) {
  const m = S.sim, k = Math.cos(m.lat * Math.PI / 180);
  return [(lon - m.lon) * 60 * k, (lat - m.lat) * 60,
          -Math.max(aglFt, 30) / 6076];
}
function drawPerspSvt(c, cx, hy0) {
  const g = PERSP.geom, m = S.sim, B = perspSvtBasis();
  const destId = S.nav.active[S.nav.active.length - 1] || m.dto;
  let dest = destId ? perspWpt(destId) : null;
  if (!dest || dest.kind !== "APT") dest = perspNearest("APT", 1)[0] || null;
  const agl = Math.max(m.alt - ((dest && dest.elev) || 200), 30);
  c.save(); c.beginPath();
  c.rect(0, Y(g.topBarH), X(1), Y(g.infoY) - Y(g.topBarH)); c.clip();
  if (S.svt.wire) { // 1 arc-minute true-north gridlines
    c.strokeStyle = "rgba(255,255,255,0.35)"; c.lineWidth = 1;
    const R = 16, seg = (a, b) => {
      const p = perspSvtProject(a, cx, hy0, B),
            q = perspSvtProject(b, cx, hy0, B);
      if (p && q) { c.beginPath(); c.moveTo(p[0], p[1]);
        c.lineTo(q[0], q[1]); c.stroke(); } };
    for (let la = Math.ceil((m.lat - R / 60) * 60) / 60;
         la < m.lat + R / 60; la += 1 / 60)
      for (let lo = m.lon - R / 40; lo < m.lon + R / 40; lo += 2 / 60)
        seg(perspSvtGround(la, lo, agl), perspSvtGround(la, lo + 2 / 60, agl));
    for (let lo = Math.ceil((m.lon - R / 40) * 60) / 60;
         lo < m.lon + R / 40; lo += 1 / 60)
      for (let la = m.lat - R / 60; la < m.lat + R / 60; la += 2 / 60)
        seg(perspSvtGround(la, lo, agl), perspSvtGround(la + 2 / 60, lo, agl));
  }
  // Runway highlight: destination/nearest airport longest runway.
  if (dest && dest.rwy) {
    const mm = /(\d{2})[LCR]?\/\d{2}[LCR]?\s+(\d+)FT/.exec(dest.rwy);
    if (mm) {
      const hd = +mm[1] * 10 * Math.PI / 180, len = +mm[2] / 6076,
        wid = 100 / 6076,
        ctr = perspSvtGround(dest.lat, dest.lon, m.alt - (dest.elev || 0)),
        ax = [Math.sin(hd), Math.cos(hd)], px = [Math.cos(hd), -Math.sin(hd)],
        corner = (a, b) => [ctr[0] + ax[0] * a + px[0] * b,
                            ctr[1] + ax[1] * a + px[1] * b, ctr[2]],
        pts = [corner(-len/2,-wid/2), corner(len/2,-wid/2),
               corner(len/2,wid/2), corner(-len/2,wid/2)]
          .map(pt => perspSvtProject(pt, cx, hy0, B));
      if (pts.every(Boolean)) {
        c.beginPath(); pts.forEach((pt, i) =>
          i ? c.lineTo(pt[0], pt[1]) : c.moveTo(pt[0], pt[1]));
        c.closePath(); c.fillStyle = "rgba(200,200,200,0.85)"; c.fill();
        c.strokeStyle = "#fff"; c.lineWidth = 2; c.stroke();
        const mid = perspSvtProject(ctr, cx, hy0, B);
        if (mid && mid[0] > 40 && mid[0] < X(1) - 40 && mid[1] > Y(g.topBarH) + 24 && mid[1] < Y(g.infoY)) ptxt(c, dest.id + " " + mm[1], mid[0], mid[1] - 16,
                      20, "#fff", "center");
      }
    }
  }
  if (S.svt.aptSign) {
    perspNearest("APT", 12).filter(w => w.dist > 0.5 && w.dist < 12)
      .slice(0, 5).forEach(w => {
        const base = perspSvtProject(
          perspSvtGround(w.lat, w.lon, m.alt - (w.elev || 0)), cx, hy0, B);
        if (!base || base[0] < 0 || base[0] > X(1) ||
            base[1] < Y(g.topBarH) || base[1] > Y(g.infoY)) return;
        pline(c, [base, [base[0], base[1] - 30]], "#fff", 2);
        prect(c, base[0] - 34, base[1] - 58, 68, 28, "#00573f", "#fff");
        ptxt(c, w.id, base[0], base[1] - 44, 19, "#fff", "center");
      });
  }
  // Zero pitch line + horizon heading labels.
  const ppd = PERSP.guest.tick.pitchDeg * RY;
  c.save(); c.translate(cx, hy0); c.rotate(-m.roll * Math.PI / 180);
  pline(c, [[-900, m.pitch * ppd], [X(1) + 900, m.pitch * ppd]], "#fff", 3);
  c.restore();
  if (S.svt.hdgLbl) for (let a = 0; a < 360; a += 10) {
    const rel = ((a - m.hdg + 540) % 360) - 180;
    if (Math.abs(rel) > 55) continue;
    const dir = [Math.sin(a * Math.PI / 180), Math.cos(a * Math.PI / 180), 0];
    if (dot3p(dir, B.f) < 0.2) continue;
    const pt = perspSvtProject(dir, cx, hy0, B); if (!pt) continue;
    pline(c, [pt, [pt[0], pt[1] - 14]], "#fff", 2);
    if (a % 30 === 0) ptxt(c, String(a === 0 ? 36 : a / 10).padStart(2, "0"),
                           pt[0], pt[1] - 28, 19, "#fff", "center");
  }
  // Flight path marker: green circle + fins, velocity vector.
  if (m.gs > 20) {
    const gam = Math.atan2(m.vs, m.gs * 101.27),
      tr = (m.trk !== undefined ? m.trk : m.hdg) * Math.PI / 180,
      dir = [Math.sin(tr) * Math.cos(gam), Math.cos(tr) * Math.cos(gam),
             Math.sin(gam)];
    if (dot3p(dir, B.f) > 0.2) {
      const pt = perspSvtProject(dir, cx, hy0, B);
      if (pt) { const [x, y] = pt;
        c.strokeStyle = "#00e065"; c.lineWidth = 3;
        c.beginPath(); c.arc(x, y, 13, 0, 7); c.stroke();
        pline(c, [[x - 13, y], [x - 30, y]], "#00e065", 3);
        pline(c, [[x + 13, y], [x + 30, y]], "#00e065", 3);
        pline(c, [[x, y - 13], [x, y - 28]], "#00e065", 3);
      }
    }
  }
  c.restore();
}
function drawPFD(c) {
  // Guest-coordinate transform, anisotropic full-frame (slice 10):
  // raster = (1.25*guestX, (902/768)*guestY), y0=0, no crop. Inner
  // PFD units are raster px; inverse maps them into the guest frame.
  c.save();
  const kx = (c.canvas.width || 1280) / 1280, ky = (c.canvas.height || 902) / 902;
  c.setTransform(1.25 * kx, 0, 0, (902 / 768) * ky, 0, 0);
  c.transform(0.8, 0, 0, 768 / 902, 0, 0);
  drawPFDInner(c);
  c.restore();
}
function drawPFDInner(c) {
  const g = PERSP.geom, af = PERSP.airframes[perspAirframe], cx = X(g.hsi.x);
  const ppd0 = PERSP.guest.tick.pitchDeg * RY;
  const hy = Y(g.horizonY) + S.sim.pitch * ppd0, hy0 = Y(g.horizonY);
  c.save(); c.beginPath(); c.rect(0, Y(g.topBarH), X(1), Y(g.infoY) - Y(g.topBarH)); c.clip();
  c.translate(cx, hy0); c.rotate(-S.sim.roll * Math.PI / 180); c.translate(-cx, -hy0);
  // SVT OFF (locked out): flat royal-blue sky lightening to horizon,
  // rust ground darkening down — gradient stops sampled Dec 22, 2026.
  const sky = c.createLinearGradient(0, Y(g.topBarH), 0, hy);
  sky.addColorStop(0, g.sky[0]); sky.addColorStop(0.45, g.sky[1]);
  sky.addColorStop(0.8, g.sky[2]); sky.addColorStop(1, g.sky[3]);
  c.fillStyle = sky; c.fillRect(-300, Y(g.topBarH) - 300, X(1) + 600, hy - Y(g.topBarH) + 300);
  const gr = c.createLinearGradient(0, hy, 0, Y(g.infoY));
  if (perspSvtOn()) { // topo greens, candidate [U] (no DEM)
    gr.addColorStop(0, "#5a7038"); gr.addColorStop(0.45, "#3e5a2a");
    gr.addColorStop(1, "#22331a");
  } else {
    gr.addColorStop(0, g.ground[0]); gr.addColorStop(0.22, g.ground[1]);
    gr.addColorStop(0.45, g.ground[2]); gr.addColorStop(0.72, g.ground[3]);
    gr.addColorStop(1, g.ground[4]);
  }
  c.fillStyle = gr; c.fillRect(-300, hy, X(1) + 600, Y(g.infoY) - hy + 300);
  pline(c, [[-300, hy], [X(1) + 300, hy]], "#fff", 3);
  // Pitch ladder: measured ~0.0092h/deg; 10/20/30 labelled, 5 minor.
  const ppd = PERSP.guest.tick.pitchDeg * RY; // 6.92 guest px/deg
  [[20, 72], [10, 69], [-10, 69]].forEach(([d, half]) => {
    const y = hy - d * ppd;
    pline(c, [[cx - half, y], [cx + half, y]], "#fff", 3);
    ptxt(c, String(Math.abs(d)), cx - half - 24, y, 24, "#fff", "center");
    ptxt(c, String(Math.abs(d)), cx + half + 24, y, 24, "#fff", "center");
  });
  // Minor pitch lines every 2.5 deg (oracle: 12.5/17.5 short, 15/5/-5 medium)
  [[17.5,18],[15,34],[12.5,18],[7.5,18],[5,34],[2.5,18],[-2.5,18],[-5,34],[-7.5,18],[-15,34],[-17.5,18]]
    .forEach(([d, half]) => pline(c, [[cx - half, hy - d * ppd], [cx + half, hy - d * ppd]], "#fff", 2.5));
  // Roll arc + ticks + pointers
  const rr = X(0.181), rry = rr; // roll arc is 3D-projected: display
  // circle r~152 native px both axes (top y67, horizon y219.5),
  // not a guest circle, so no anisotropic squash here.
  c.strokeStyle = "#fff"; c.lineWidth = 3;
  c.beginPath(); c.arc(cx, hy, rr, Math.PI * 1.167, Math.PI * 1.833); c.stroke();
  // Roll ticks point OUTWARD from arc (oracle crop), long at 30/45/60
  [-60, -45, -30, -20, -10, 10, 20, 30, 45, 60].forEach(d => {
    const a = (-90 + d) * Math.PI / 180, r2 = rr + (Math.abs(d) >= 30 ? 26 : 17);
    pline(c, [[cx + rr * Math.cos(a), hy + rry * Math.sin(a)],
              [cx + r2 * Math.cos(a), hy + r2 * (rry / rr) * Math.sin(a)]], "#fff", 3);
  });
  // Fixed index: INVERTED triangle above arc, tip down against arc top.
  // Moving pointer: up triangle below arc + trapezoid base (oracle crop).
  c.fillStyle = "#fff";
  c.beginPath(); c.moveTo(cx, hy - rry - 1); c.lineTo(cx - 11, hy - rry - 22); c.lineTo(cx + 11, hy - rry - 22); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(cx, hy - rry + 9); c.lineTo(cx - 11, hy - rry + 29); c.lineTo(cx + 11, hy - rry + 29); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(cx - 19, hy - rry + 42); c.lineTo(cx + 19, hy - rry + 42);
  c.lineTo(cx + 13, hy - rry + 33); c.lineTo(cx - 13, hy - rry + 33); c.closePath(); c.fill();
  // Flight-director chevron (yellow wings) + fixed aircraft symbol bars
  if (S.afcs.fd || S.afcs.ap) {
    const fdy = hy0 + clamp(S.sim.pitch - S.sim.fdPitch, -12, 12) * ppd0 * 0.55;
    const fdx = cx + clamp(S.sim.fdRoll - S.sim.roll, -25, 25) * 2.2;
    c.fillStyle = YEL; c.strokeStyle = "#7a6a00"; c.lineWidth = 2;
    [[-1], [1]].forEach(([sgn]) => {
      c.beginPath(); c.moveTo(fdx, fdy + 2); c.lineTo(fdx + sgn * 136, fdy + 30);
      c.lineTo(fdx + sgn * 92, fdy + 33); c.lineTo(fdx + sgn * 10, fdy + 12); c.closePath(); c.fill(); c.stroke();
    });
  } else {
    c.fillStyle = YEL; c.strokeStyle = "#7a6a00"; c.lineWidth = 2;
    [[-1], [1]].forEach(([sgn]) => {
      c.beginPath(); c.moveTo(cx, hy + 2); c.lineTo(cx + sgn * 136, hy + 30);
      c.lineTo(cx + sgn * 92, hy + 33); c.lineTo(cx + sgn * 10, hy + 12); c.closePath(); c.fill(); c.stroke();
    });
  }
  c.restore();
  if (perspSvtOn()) drawPerspSvt(c, cx, hy0);
  // Fixed roll index stays with the airframe (redrawn unrotated).
  c.fillStyle = "#fff"; c.beginPath();
  c.moveTo(cx, hy0 - rry - 1); c.lineTo(cx - 11, hy0 - rry - 22);
  c.lineTo(cx + 11, hy0 - rry - 22); c.closePath(); c.fill();
  c.fillStyle = YEL;
  c.fillRect(cx - 262, hy0 - 3, 55, 6); c.fillRect(cx + 207, hy0 - 3, 55, 6);
  prect(c, X(0.906), Y(0.091), X(0.077), 25, "#000");
  ptxt(c, "ID N8568S", X(0.945), Y(0.091) + 13, 20, "#fff", "center");
  topBarPFD(c, af);
  tape(c, g.asiX[0], g.asiX[1], Math.max(0, Math.round(S.sim.ias)), 10, v => String(v), v => v < 30 ? "---" : String(v), 65, "asi");
  tape(c, g.altX[0], g.altX[1], Math.round(S.sim.alt / 10) * 10, 100, v => String(v), null, 640, "alt");
  // VSI (oracle crop): tape right of ALT with notched left edge at
  // horizon, ticks on left, 2/1/-1/-2 labels, black arrow pointing
  // LEFT into the notch with rectangular shaft extending right.
  const vx = X(g.vsiX[0]), vw = X(g.vsiX[1] - g.vsiX[0]);
  const vsiPath = () => { c.beginPath();
    c.moveTo(vx, Y(131 / 768)); c.lineTo(vx + vw, Y(131 / 768)); c.lineTo(vx + vw, Y(438 / 768));
    c.lineTo(vx, Y(438 / 768)); c.lineTo(vx, hy + 20); c.lineTo(vx + 18, hy); c.lineTo(vx, hy - 20);
    c.closePath(); };
  c.save(); vsiPath(); c.clip();
  c.fillStyle = "rgba(18,16,80,.65)"; c.fillRect(vx, Y(131 / 768), vw, hy - Y(131 / 768));
  c.fillStyle = "rgba(60,26,10,.7)"; c.fillRect(vx, hy, vw, Y(438 / 768) - hy);
  const vsiPer = PERSP.guest.tick.vsi1000 * RY; // 67.6 guest px/1000fpm
  [2, 1, -1, -2].forEach(v => {
    const y = hy - v * vsiPer;
    pline(c, [[vx + 2, y], [vx + 24, y]], "#fff", 3);
    ptxt(c, String(Math.abs(v)), vx + vw - 27, y, 26, "#fff", "center");
  });
  [1.5, 0.5, -0.5, -1.5].forEach(v => {
    const y = hy - v * vsiPer;
    pline(c, [[vx + 2, y], [vx + 18, y]], "#ddd", 2.5);
  });
  c.restore();
  const vsY = hy0 - clamp(S.sim.vs, -2200, 2200) / 1000 * vsiPer;
  c.fillStyle = "#000"; c.beginPath();
  c.moveTo(vx + 1, vsY); c.lineTo(vx + 30, vsY - 12); c.lineTo(vx + vw + 16, vsY - 12);
  c.lineTo(vx + vw + 16, vsY + 12); c.lineTo(vx + 30, vsY + 12); c.closePath(); c.fill();
  if (S.sim.running) ptxt(c, String(Math.round(S.sim.vs / 50) * 50), vx + vw + 8, vsY - 24, 19, "#fff", "center");
  // Selected-alt bug: black strip at ALT tape top, cyan bracket + dashes
  prect(c, X(g.altX[0]), Y(0.110), X(g.altX[1] - g.altX[0]), 37, "#000");
  ptxt(c, "⌐", X(g.altX[0]) + 14, Y(0.110) + 18, 26, CYAN, "center");
  ptxt(c, S.sim.running ? String(S.sim.altSel) : "-----", X(g.altX[0]) + 72, Y(0.110) + 18, 22, CYAN, "center");
  if (af.v) [[af.v.vglide, "G"], [af.v.vy, "Y"], [af.v.vx, "X"], [af.v.vrotate, "R"]]
    .forEach(([v, l], i) => {
      ptxt(c, String(v), X(g.asiX[1]) - 9, Y(0.488 + i * 0.0287), 26, CYAN, "right");
      c.fillStyle = "#000"; c.beginPath();
      const bx = X(g.asiX[1]) + 5, by = Y(0.488 + i * 0.0287);
      c.moveTo(bx, by); c.lineTo(bx + 10, by - 11); c.lineTo(bx + 27, by - 11);
      c.lineTo(bx + 27, by + 11); c.lineTo(bx + 10, by + 11); c.closePath(); c.fill();
      ptxt(c, l, bx + 19, by, 18, "#9f9", "center");
    });
  else [["G"], ["Y"], ["X"], ["R"]].forEach(([l], i) => {
      // SR22 V-speeds unknown: explicit ? markers in SR22T-family layout.
      ptxt(c, "?", X(g.asiX[1]) - 9, Y(0.488 + i * 0.0287), 26, "#fa8", "right");
      c.fillStyle = "#000"; c.beginPath();
      const bx = X(g.asiX[1]) + 5, by = Y(0.488 + i * 0.0287);
      c.moveTo(bx, by); c.lineTo(bx + 10, by - 11); c.lineTo(bx + 27, by - 11);
      c.lineTo(bx + 27, by + 11); c.lineTo(bx + 10, by + 11); c.closePath(); c.fill();
      ptxt(c, l, bx + 19, by, 18, "#fa8", "center");
    });
  prect(c, X(0.707), Y(0.600), X(0.082), Y(0.053), "#000");
  ptxt(c, "FEET", X(0.748), Y(0.614), 20, CYAN, "center");
  ptxt(c, S.baro, X(0.742), Y(0.641), 27, CYAN, "center", null, { maxW: 96 });
  // Bottom info strip background first: inset (bottom y548 display)
  // and HSI disc overlap it and draw on top, as in the native capture
  // (TA OFF SCALE / UNRES boxes sit inside the strip area).
  prect(c, 0, Y(g.infoY), X(1), Y(g.softY - g.infoY), "#000");
  // Inset map + GS/TAS + wind + DME (measured rects)
  if (S.layout === "Inset Map" || S.layout === "Inset Trfc") {
    const ix = 0, iw = X(g.inset.x[1]), iy = Y(g.inset.y[0]), ih = Y(g.inset.y[1] - g.inset.y[0]);
    prect(c, ix + 79, iy - 59, 107, 31, "#000");
    prect(c, ix + 194, iy - 59, 107, 31, "#000");
    ptxt(c, "GS", ix + 92, iy - 43, 19, "#ccc"); ptxt(c, Math.round(S.sim.gs) + "KT", ix + 158, iy - 43, 25, "#fff", "center");
    ptxt(c, "TAS", ix + 207, iy - 43, 19, "#ccc"); ptxt(c, Math.round(S.sim.tas) + "KT", ix + 273, iy - 43, 25, "#fff", "center");
    prect(c, iw + 3, iy - 58, 93, 44, "#000");
    if (S.sim.running && S.sim.windKt > 0 && S.wind !== "Off") {
      ptxt(c, ang3(S.sim.windDir),
           iw + 49, iy - 44, 22, "#fff", "center");
      ptxt(c, Math.round(S.sim.windKt) + "KT", iw + 49, iy - 20, 22,
           "#fff", "center");
    } else if (S.sim.running && S.sim.windKt > 0) {
      // Demo wind is acting on GS/track even with the wind
      // display option Off; show it (candidate form).
      ptxt(c, ang3(S.sim.windDir) + "/" +
           Math.round(S.sim.windKt), iw + 49, iy - 44, 20, CYAN, "center");
      ptxt(c, "WIND", iw + 49, iy - 20, 18, CYAN, "center");
    } else {
      ptxt(c, "NO WIND", iw + 49, iy - 44, 22, "#fff", "center");
      ptxt(c, "DATA", iw + 49, iy - 20, 22, "#fff", "center");
    }
    prect(c, ix, iy, iw, ih, S.tfcInset || S.layout.includes("Trfc") ? "#101820" : g.land, "#666");
    c.strokeStyle = "#2470d8"; c.lineWidth = 3; c.setLineDash([6, 6]);
    c.beginPath(); c.arc(ix + iw * 0.62, iy + ih * 0.58, iw * 0.40, 0, 7); c.stroke();
    c.beginPath(); c.arc(ix + iw * 0.25, iy + ih * 0.28, iw * 0.26, 0, 7); c.stroke();
    c.setLineDash([]);
    c.strokeStyle = "#fff"; c.lineWidth = 2.5;
    c.beginPath(); c.arc(ix + iw * 0.52, iy + ih * 0.66, iw * 0.34, Math.PI * 1.12, Math.PI * 1.88); c.stroke();
    ptxt(c, "330", ix + iw * 0.30, iy + ih * 0.36, 22, "#000", "center");
    ptxt(c, "360", ix + iw * 0.52, iy + ih * 0.30, 22, "#000", "center");
    ptxt(c, "030", ix + iw * 0.76, iy + ih * 0.38, 22, "#000", "center");
    ownship(c, ix + iw * 0.52, iy + ih * 0.70, 22);
    prect(c, ix + iw * 0.58, iy + ih * 0.60, 76, 32, "#fff", "#333");
    ptxt(c, "KIXD", ix + iw * 0.58 + 38, iy + ih * 0.60 + 16, 25, "#000", "center");
    // Slice 7 inset density (original symbology, measured colours):
    // obstacle asterisks, traffic tags, waypoint diamonds, cyan triangles
    const obst = (ox, oy, sc) =>
      drawSym(c, "obstacle", ox, oy, sc * 2.5, sc * 2.5, { tint: "#aa0000" });
    [[0.10,0.42],[0.30,0.18],[0.58,0.16],[0.70,0.30],[0.82,0.22],[0.66,0.44],
     [0.74,0.52],[0.60,0.56],[0.18,0.86],[0.88,0.66],[0.42,0.30],[0.95,0.40]]
      .filter((_, i) => i / 12 < detailDensity())
      .forEach(([fx, fy]) => obst(ix + iw * fx, iy + ih * fy, 8));
    const diamond = (ox, oy, sc) => { const d = 34 * sc / 15;
      drawSym(c, "diamond", ox, oy, d, d);
      drawSym(c, "diamondEdge", ox, oy, d, d); };
    diamond(ix + iw * 0.44, iy + ih * 0.30, 15); diamond(ix + iw * 0.80, iy + ih * 0.34, 14);
    diamond(ix + iw * 0.96, iy + ih * 0.62, 14);
    [[0.24,0.30],[0.14,0.58],[0.52,0.84]].forEach(([fx, fy]) =>
      drawSym(c, "fixTri", ix + iw * fx, iy + ih * fy - 1, 37, 26,
        { tint: CYAN }));
    const tag = (t, fx, fy) => { prect(c, ix + iw * fx, iy + ih * fy, 56, 24, "#000");
      ptxt(c, t, ix + iw * fx + 28, iy + ih * fy + 12, 24, "#fff", "center"); };
    if (S.sim.running) {
      // Live relative traffic in the inset (range-scaled).
      const sc = (iw * 0.42) / S.sim.rangeNm;
      S.sim.traffic.forEach(t => {
        const tx = ix + iw * 0.52 + t.dx * sc, ty = iy + ih * 0.70 - t.dy * sc;
        if (tx < ix + 8 || tx > ix + iw - 8 || ty < iy + 8 || ty > iy + ih - 8) return;
        drawSym(c, "traffic", tx, ty - 1, 20, 20,
          { rotate: angDiff(t.dh, S.sim.hdg) * Math.PI / 180 });
        const rel = Math.round((t.alt - S.sim.alt) / 100);
        tag((rel > 0 ? "+" : "") + String(rel).padStart(2, "0") +
            (t.vs > 200 ? "↑" : t.vs < -200 ? "↓" : ""),
            (tx - ix) / iw + 0.02, (ty - iy) / ih - 0.05);
      });
    } else {
      tag("+50", 0.36, 0.13); tag("+99", 0.20, 0.36);
      tag("+12", 0.24, 0.66); tag("-26", 0.20, 0.78);
    }
    ptxt(c, "OLATH", ix + iw * 0.74, iy + ih * 0.46, 20, "#000", "center", null, { halo: true });
    ptxt(c, "300", ix + iw * 0.20, iy + ih * 0.50, 22, "#fff", "center");
    ptxt(c, "DIBUE", ix + iw * 0.24, iy + ih * 0.57, 19, "#fff", "center", null, { halo: true });
    ptxt(c, "ORAVE", ix + iw * 0.26, iy + ih * 0.83, 19, "#fff", "center", null, { halo: true });
    c.strokeStyle = "rgba(60,60,40,.8)"; c.lineWidth = 2;
    pline(c, [[ix, iy + ih * 0.24], [ix + iw * 0.5, iy + ih * 0.18], [ix + iw, iy + ih * 0.30]], "rgba(60,60,40,.8)", 2);
    pline(c, [[ix + iw * 0.1, iy + ih], [ix + iw * 0.45, iy + ih * 0.55], [ix + iw * 0.9, iy]], "rgba(90,90,60,.7)", 2);
    prect(c, ix + 5, iy + 5, 64, 20, "#000");
    ptxt(c, "HDG UP", ix + 37, iy + 15, 19, CYAN, "center");
    prect(c, ix + 5, iy + 27, 62, 36, "#000", CYAN);
    ptxt(c, "AUTO", ix + 36, iy + 40, 17, CYAN, "center");
    ptxt(c, S.sim.rangeNm + "NM", ix + 36, iy + 57, 20, "#fff", "center");
    drawSym(c, "northArrow", ix + 30, iy + 118, 36, 48);
    ptxt(c, "N", ix + 30, iy + 120, 20, "#000", "center");
    prect(c, ix + 5, iy + ih - 26, 148, 24, "#000");
    ptxt(c, "TA OFF SCALE", ix + 79, iy + ih - 14, 19, YEL, "center");
    prect(c, ix + 195, iy + ih - 26, 100, 24, "#000");
    ptxt(c, "UNRES ◆", ix + 245, iy + ih - 14, 18, "#fff", "center");
    if (perspInCoverage()) {
      // Slice 26: real FAA/Natural Earth inset (heading-up).
      drawRealMap(c, ix + iw * 0.52, iy + ih * 0.70,
        (iw * 0.42) / S.sim.rangeNm, [ix, iy, ix + iw, iy + ih],
        { labels: S.detail === "All" });
      ownship(c, ix + iw * 0.52, iy + ih * 0.70, 22);
      prect(c, ix + 5, iy + 5, 64, 20, "#000");
      ptxt(c, "HDG UP", ix + 37, iy + 15, 19, CYAN, "center");
      prect(c, ix + 5, iy + 27, 62, 36, "#000", CYAN);
      ptxt(c, "AUTO", ix + 36, iy + 40, 17, CYAN, "center");
      ptxt(c, S.sim.rangeNm + "NM", ix + 36, iy + 57, 20, "#fff", "center");
      prect(c, ix + 5, iy + ih - 26, 148, 24, "#000");
      ptxt(c, "TA OFF SCALE", ix + 79, iy + ih - 14, 19, YEL, "center");
    }
    if (S.dmeInfo) { prect(c, iw + 3, Y(0.752), 92, Y(0.102), "rgba(0,0,0,.88)");
    const dm = dmeInfo();
    ptxt(c, "DME", iw + 10, Y(0.770), 20, "#fff");
    ptxt(c, dm.src + " " + dm.id, iw + 10, Y(0.796), 21, CYAN);
    ptxt(c, dm.freq ? fmtFreq(dm.freq) : "GPS", iw + 10, Y(0.822), 23, CYAN);
    ptxt(c, dm.dis === null ? "--.-NM" : dm.dis.toFixed(1) + "NM",
      iw + 10, Y(0.848), 20, "#fff"); }
  }
  // HSI: centre guest (460,582), ring/label radius 146 guest px,
  // long-tick outer ~160.3 guest px (decoded canvas table, PNG-
  // verified). Anisotropic presentation: guest circles are ellipses
  // in raster (ry/rx=sy/sx=0.9396). Disc = tick-outer ellipse.
  const hsiVar = hsiVariant();
  const hx = gX(hsiVar.cx), hyy = gY(hsiVar.cy);
  const sq = PERSP.guest.sy / PERSP.guest.sx;
  const rOutX = hsiVar.r * (PERSP.guest.hsi.tickOuter / PERSP.guest.hsi.r) * 1.25, rOutY = rOutX * sq;
  const rLabX = hsiVar.r * 1.25, rLabY = rLabX * sq;
  const r = rOutX;
  // Disc/ring is the 146 guest radius; long ticks extend beyond it
  // to 160.3 (horizontal tick extent), ring vertical extent 146.
  const hsiMap = S.layout === "HSI Map" || S.layout === "HSI Trfc";
  c.fillStyle = hsiMap ? (S.layout === "HSI Trfc" ? "#101820" : g.land) : g.hsiDisc;
  c.beginPath(); c.ellipse(hx, hyy, rLabX, rLabY, 0, 0, 7); c.fill();
  if (hsiMap) {
    if (perspInCoverage())
      drawRealMap(c, hx, hyy, rLabX / S.sim.rangeNm,
        [hx - rLabX, hyy - rLabY, hx + rLabX, hyy + rLabY],
        { ellipse: [hx, hyy, rLabX, rLabY], labels: false });
    // 210-degree map inside rose (manual p56); capture adds
    // GPS | NO DTK | ENR strip, HDG left of heading, TA OFF SCALE.
    c.strokeStyle = "#2470d8"; c.lineWidth = 3; c.setLineDash([6, 6]);
    c.beginPath(); c.ellipse(hx, hyy, rLabX * 0.72, rLabY * 0.72, 0, Math.PI * 0.85, Math.PI * 2.15); c.stroke();
    c.setLineDash([]);
    prect(c, hx - 150, hyy - rLabY - 58, 300, 30, "#000");
    const g2 = navGuidance();
    ptxt(c, g2 ? "GPS | DTK " + ang3(g2.dtk) + " | ENR" : "GPS | NO DTK | ENR",
      hx, hyy - rLabY - 43, 22, MAG, "center");
    ptxt(c, "HDG " + ang3(S.sim.hdg), hx - 150, hyy - rLabY - 1, 22, "#fff", "center");
    ptxt(c, "TA OFF SCALE", hx,
      Math.min(hyy + rLabY - 18, Y(g.softY) - 16), 20, YEL, "center");
  }
  // Overlay tick pairs (private build): one pair covers short(d-5) +
  // long(d); pair width spans 10deg at tick-outer radius, height =
  // long-tick length. Absent parts keep the Phase D tick-ring texture below.
  let ticksDrawn = false;
  if (PERSP_ASSETS && PERSP_ASSETS.parts && PERSP_ASSETS.parts.hsiTicks) {
    // Tick-pair part: left half = short tick, right half = long tick.
    // Instance each half at its own 5deg position at native tick
    // width (4 guest px); stretching the pair across 10deg of arc
    // would make ticks ~3x native thickness (overlay-diff checked).
    const tickW = 4 * 1.25;
    const longH = (PERSP.guest.hsi.tickOuter - PERSP.guest.hsi.r) * 1.25;
    for (let d = 0; d < 360; d += 5) {
      const a = (d - S.sim.hdg - 90) * Math.PI / 180;
      const long = d % 10 === 0;
      c.save(); c.translate(hx, hyy); c.scale(1, sq); c.rotate(a + Math.PI / 2);
      ticksDrawn = drawPart(c, "hsiTicks", 0, -rOutX, tickW,
        long ? longH : longH * PERSP.guest.hsiTickRatio,
        { crop: long ? [4, 2, 4, 14] : [0, 8, 4, 8],
          anchor: long ? [6, 16] : [2, 16] }) || ticksDrawn;
      c.restore();
    }
  }
  if (!ticksDrawn) {
    // Phase D: pre-rendered tick ring (long ticks span label
    // radius 146 -> outer 160.3 guest px; short = 0.57 x long),
    // rotated by -heading inside the anisotropic squash.
    c.save(); c.translate(hx, hyy); c.scale(1, sq);
    const ringD = 408 * rOutX / 200.4;
    drawSym(c, "hsiTickRing", 0, 0, ringD, ringD,
      { rotate: -S.sim.hdg * Math.PI / 180 });
    c.restore();
  }
  for (let d = 0; d < 360; d += 30) {
    const a = (d - S.sim.hdg - 90) * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
    const lab = d === 0 ? "N" : d === 90 ? "E" : d === 180 ? "S" : d === 270 ? "W" : String(d / 10);
    const cardinal = lab.length === 1 && isNaN(+lab);
    // Labels inside the 146 ring (PNG label centre ~0.87 x 146).
    // Arc variant: bottom labels fall below softkeys — skip.
    const labY = hyy + rLabY * 0.87 * sa;
    if (labY < Y(g.softY) - 12)
      ptxt(c, lab, hx + rLabX * 0.87 * ca, labY,
           cardinal ? 31 : 28, "#fff", "center");
  }
  drawSym(c, "shaft", hx - r - 17, hyy, 26, PSYM_W.heavy);
  drawSym(c, "shaft", hx + r + 17, hyy, 26, PSYM_W.heavy);
  const cc = S.cdi === "GPS" ? MAG : GRN;
  // Course arrow spans the rose diameter (shaft segments with centre
  // gap, head tip at the 146 label radius).
  const rShipY = hsiVar.r * 0.25 * 1.25 * sq;
  // Overlay course arrow: full-diameter part rotated as a whole,
  // tinted by CDI source; Phase D textures are the absent-assets fallback.
  c.save(); c.translate(hx, hyy); c.scale(1, sq);
  c.rotate(angDiff(S.sim.crs, S.sim.hdg) * Math.PI / 180);
  c.translate(-hx, -hyy);
  const cdi = cdiInfo();
  const devX = S.cdi === "GPS"
    ? clamp(-(cdi.xtk || 0) * 45, -72, 72)
    : clamp((cdi.devDeg || 0) / 10, -1, 1) * 72;
  const arrowDrawn = drawPart(c, "hsiArrow", hx + devX, hyy + rLabY * 0.04,
    null, 1.84 * rLabY, { tint: cc });
  if (!arrowDrawn) {
    // Phase D texture fallback: head + stretched shaft segments,
    // tinted by CDI source (geometry as before).
    drawSym(c, "shaft", hx + devX, hyy - (rShipY + rLabY * 0.78) / 2,
      PSYM_W.courseShaft, rLabY * 0.78 - rShipY, { tint: cc });
    drawSym(c, "courseHead", hx + devX, hyy - rLabY * 0.875,
      36, rLabY * 0.25, { tint: cc });
    drawSym(c, "shaft", hx + devX, hyy + (rShipY + rLabY) / 2,
      PSYM_W.courseShaft, rLabY - rShipY, { tint: cc });
  }
  c.restore();
  ptxt(c, cdi.label, hx - 62, hyy - 72, 27, cc, "center");
  ptxt(c, S.radio.obs ? "OBS" : S.cdi === "GPS" ? "ENR" :
    (cdi.toFrom || "---"), hx + 63, hyy - 72, 27, cc, "center");
  if (cdi.station)
    ptxt(c, cdi.station.id + " " + fmtFreq(cdi.freq),
      hx, Math.min(hyy + rLabY - 52, Y(g.softY) - 16), 20, cc, "center");
  // Bearing pointers (candidate form): single/double arrow to
  // bearing source, rotated relative to heading.
  [[S.bearing1, CYAN, false], [S.bearing2, "#fff", true]]
    .forEach(([src, col, dbl]) => {
      const bi = bearingInfo(src);
      if (!bi || bi.brg === null) return;
      c.save(); c.translate(hx, hyy); c.scale(1, sq);
      c.rotate(angDiff(bi.brg, S.sim.hdg) * Math.PI / 180);
      const tint = col === "#fff" ? "#ffffff" : col;
      drawSym(c, "shaft", 0, -rLabX * 0.25, PSYM_W.heavy,
        rLabX * 1.34, { tint });
      drawSym(c, "bearingHead", 0, -rLabX * 0.89, 22,
        rLabX * 0.18, { tint });
      if (dbl) drawSym(c, "bearingHead", 0, rLabX * 0.50, 22,
        rLabX * 0.16, { tint, flipY: true });
      c.restore();
    });
  // Ownship + deviation dots (native offsets +-37/+-71px @840w).
  // Overlay plane part replaces the cross texture when present.
  const planeDrawn = drawPart(c, "hsiPlane", hx, hyy,
    rLabX * 0.30, rLabY * 0.30);
  if (!planeDrawn)
    drawSym(c, "hsiCross", hx, hyy, r * 0.5 + 6, 44);
  [-0.54, -0.28, 0.28, 0.54].forEach(f => // deviation dots, PNG-measured
    drawSym(c, "devDot", hx + r * f, hyy, 20, 20, { tint: "#dddddd" }));
  prect(c, hx - 50, hyy - rLabY - 20, 101, 37, "#000", "#fff");
  ptxt(c, ang3(S.sim.hdg), hx, hyy - rLabY - 1, 34, "#fff", "center");
  drawSym(c, "hdgIndex", hx, hyy - rLabY + 7, 24, 20);
  // Cyan heading bug: bowtie (two triangles point-to-point, native
  // crop); overlay desired-bug part tinted cyan when present.
  c.save(); c.translate(hx, hyy); c.scale(1, sq);
  c.rotate(angDiff(S.sim.hdgBug, S.sim.hdg) * Math.PI / 180);
  c.translate(-hx, -hyy);
  if (!drawPart(c, "desiredBug", hx, hyy - rLabY + 26, 48, 18,
                { tint: CYAN }))
    drawSym(c, "hdgBug", hx, hyy - rLabY + 26.5, 40, 20,
      { tint: CYAN });
  c.restore();
  // Bearing source boxes (candidate layout).
  [[S.bearing1, hx - rLabX - 118], [S.bearing2, hx + rLabX + 26]]
    .forEach(([src, bx]) => {
      if (src === "OFF") return;
      const bi = bearingInfo(src);
      // Candidate layout; clamp above the softkey row in the arc
      // variant, where hyy+rLabY is off-display (Phase C audit).
      const by = Math.min(hyy + rLabY - 64, Y(g.softY) - 64);
      prect(c, bx, by, 92, 58, "rgba(0,0,0,.85)", "#444");
      ptxt(c, src, bx + 8, by + 16, 19, CYAN);
      ptxt(c, bi && bi.brg !== null
        ? ang3(bi.brg) : "---°",
        bx + 8, by + 40, 21, "#fff");
    });
  // AOA indicator (candidate rect/scale, uncaptured): shown
  // when AOA Auto/On or stall warning; normalised % bar.
  if (S.sim.running && (S.aoa !== "Off" || S.sim.stallWarn)) {
    const ax = X(g.asiX[0]) - 34, ay0 = Y(0.30), ah = Y(0.22);
    prect(c, ax - 4, ay0 - 26, 34, ah + 52, "rgba(0,0,0,.85)", "#666");
    ptxt(c, "AOA", ax + 13, ay0 - 13, 16, CYAN, "center");
    const frac = clamp(S.sim.aoaPct / 120, 0, 1);
    prect(c, ax + 4, ay0, 18, ah, "#151515", "#555");
    prect(c, ax + 4, ay0 + ah * (1 - frac), 18, ah * frac,
          S.sim.stall ? "#c00" : S.sim.stallWarn ? "#fa0" : GRN);
    pline(c, [[ax, ay0 + ah * (1 - SIM_CAND.aoaWarnPct / 120)],
              [ax + 26, ay0 + ah * (1 - SIM_CAND.aoaWarnPct / 120)]],
          "#fa0", 3);
    ptxt(c, Math.round(S.sim.aoaPct) + "%", ax + 13, ay0 + ah + 16, 16,
         "#fff", "center");
    ptxt(c, "cand.", ax + 13, ay0 + ah + 34, 13, "#fa8", "center");
  }
  // Slip ball (candidate form) under the horizon centre.
  if (S.sim.running && !S.sim.onGround) {
    const bx = cx, by = hy0 + 118;
    prect(c, bx - 52, by - 13, 104, 26, "rgba(0,0,0,.7)", "#666");
    pline(c, [[bx - 12, by - 11], [bx - 12, by + 11]], "#fff", 2.5);
    pline(c, [[bx + 12, by - 11], [bx + 12, by + 11]], "#fff", 2.5);
    c.fillStyle = "#fff"; c.beginPath();
    c.arc(bx + clamp(S.sim.slip, -12, 12) * 3.4, by, 9, 0, 7); c.fill();
  }
  // Bottom info strip text (background drawn before inset/HSI)
  // EIS window (width X(eisW)=187) covers the OAT pairs; the
  // second pair at X(0.135) straddled its edge and collided with
  // the EGT/TIT value (Phase C audit) — skip both while open.
  if (!S.engineWindow) {
    ptxt(c, "OAT", X(0.004), Y(0.944), 20, "#fff"); ptxt(c, "13°C", X(0.052), Y(0.944), 24, "#fff");
    ptxt(c, "OAT", X(0.135), Y(0.944), 20, "#fff"); ptxt(c, "55°F", X(0.168), Y(0.944), 24, "#fff");
  }
  ptxt(c, "XPDR", X(0.732), Y(0.944), 20, "#fff");
  ptxt(c, `${S.pfdRow === "xpdrCode" ? (S.codeEntry + "____").slice(0, 4) : S.xpdrCode}  ${S.xpdrMode}` +
       (Date.now() < S.identUntil ? "  IDENT" :
        S.xpdrMode !== "STBY" && S.sim.running &&
        Math.floor(Date.now() / 1000) % 2 === 0 ? "  R" : ""),
       X(0.769), Y(0.944), 24, "#fff", "left", undefined, { maxW: 92 });
  const flt = 2137 + S.sim.t, fh = Math.floor(flt / 3600),
    fm = String(Math.floor(flt / 60) % 60).padStart(2, "0"),
    fs = String(Math.floor(flt) % 60).padStart(2, "0");
  ptxt(c, "FLT", X(0.846), Y(0.910), 18, "#fff"); ptxt(c, fh + ":" + fm + ":" + fs, X(0.954), Y(0.910), 22, "#fff", "right");
  ptxt(c, "UTC", X(0.846), Y(0.944), 18, "#fff");
  ptxt(c, new Date().toISOString().slice(11, 19), X(0.954), Y(0.944), 22, "#fff", "right");
  if (S.engineWindow) drawEIS(c, 0, Y(g.topBarH), X(g.eisW), Y(g.softY - g.topBarH));
  if (S.popup === "dme") { const dm = dmeInfo();
    popupBox(c, "DME Tuning Mode " + dm.src,
      ["Source|" + dm.src + " " + dm.id +
        (dm.freq ? " " + fmtFreq(dm.freq) : ""),
       "Distance|" + (dm.dis === null ? "--.-NM" :
         dm.dis.toFixed(1) + "NM"),
       "GS|" + Math.round(dm.gs) + "KT",
       "TTS|" + (dm.ttsMin === null ? "--:--" :
         Math.floor(dm.ttsMin) + ":" +
         String(Math.round(dm.ttsMin % 1 * 60)).padStart(2, "0")),
       "DME softkey cycles NAV1/NAV2/GPS (candidate)"]); }
  if (S.popup === "xpdr") popupBox(c, "XPDR Code",
    ["Code|" + (S.codeEntry + "____").slice(0, 4), "Mode|" + S.xpdrMode,
     "Entry|0-7 keys, BKSP edits"]);
  if (S.popup === "tmr") popupBox(c, "References", af.v ?
    ["Timer|" + Math.floor(S.sim.t / 60) + ":" + String(Math.floor(S.sim.t) % 60).padStart(2, "0"), `Vx|${af.v.vx}`, `Vy|${af.v.vy}`, `Vglide|${af.v.vglide}`,
     `Vrotate|${af.v.vrotate}`, "MINS|Off", "Position|N 38°49.85' W094°53.49'"] :
    ["Timer|0:00", "Vx|? unknown", "Vy|? unknown", "Vglide|? unknown",
     "Vrotate|? unknown", "MINS|Off", "Position|N 38°49.85' W094°53.49'"]);
  if (S.popup === "nearest") popupBox(c, "Nearest Airports",
    perspInCoverage()
      ? perspNearest("APT", 4).flatMap((w, i) => {
          const fr = perspFreqRows(w);
          const twr = fr.find(([a]) => a === "Tower" || a === "CTAF");
          const rows = [w.id + "|" + ang3(w.brg) + "  " +
            w.dist.toFixed(1) + "NM" +
            (twr ? "  " + twr[0] + " " + (+twr[1]).toFixed(3) : "")];
          // Nearest airport: full list under its row (GND/CLNC…).
          if (i === 0) fr.filter(([a]) => a !== (twr || [])[0])
            .forEach(([a, b]) => rows.push("  " + a + "|" +
              (+b).toFixed(3)));
          return rows;
        }).concat([dataAttribution()])
      : ["KIXD|084°  0.1NM  TWR 133.000", "KOJC|080°  7.3NM",
         "K81|183°  17.4NM", "GCU FREQ auto-tune candidate"]);
  if (S.popup === "alerts") popupBox(c, "Alerts",
    ["FUEL QTY", "SIMULATOR", S.sim.running ? "Demo flight active" : "Demo flight paused"]);
  if (S.popup === "setup") popupBox(c, "PFD Setup Menu",
    ["PFD Display|Auto   41.07%", "MFD Display|Auto   41.07%",
     "Key Backlight|Auto (candidate)", "MENU again: Demo POS/VEL"]);
  if (S.popup === "demo") popupBox(c, "Demo Mode", ["Group|POS/VEL", "TRK Mode|TRK FPL+V", "Heading|" + ang3(S.sim.hdg) + "  Air Speed " + Math.round(S.sim.ias) + "KT",
    "Position|N 38°49.85'", "|W094°53.49'", "Waypoint|C", "Altitude|" + Math.round(S.sim.alt) + "FT  VS " + Math.round(S.sim.vs) + "FPM"]);
  if (S.popup === "fpl") popupBox(c, "Flight Plan",
    S.nav.active.length
      ? fplLegStats(S.nav.active).slice(0, 6).map((l, i) =>
          (i === S.nav.activeLeg ? "➔ " : "") + l.id + "|" +
          (l.dtk === null ? "---°" : ang3(l.dtk)) +
          " " + (l.dis === null ? "--.-" : l.dis.toFixed(1)) + "NM")
      : ["Active Flight Plan", "KIXD / " + (S.sim.dto || "------")]);
  if (S.popup === "dto") {
    const matches = S.sim.entry ? perspSearch(S.sim.entry, 4) : [];
    popupBox(c, "Direct To",
      ["Waypoint|" + (S.sim.entry || "____")]
        .concat(matches.map(w => w.id + "|" + (w.name || "").slice(0, 18) +
          " " + distNm(S.sim, w).toFixed(0) + "NM"))
        .concat(["GCU QWERTY, ENT accepts best match",
                 "Fields candidate — not captured"]));
  }
  if (S.popup === "proc" && S.procWin) {
    const pw = S.procWin;
    const list = perspProcs(pw.apt, pw.kind);
    const pr = list[pw.idx];
    popupBox(c, "Procedures " + pw.kind + " " + pw.apt,
      pw.stage === "trans" && pr
        ? ["Transition|" + pr.name.slice(0, 20)]
            .concat((pr.trans || []).map((t, i) =>
              (i === pw.transIdx ? "➔ " : "") + t + "|"))
            .concat(["ENT loads, CLR back"])
        : (list.length
            ? list.slice(Math.max(0, pw.idx - 2), pw.idx + 4)
                .map((x, i) => {
                  const gi = Math.max(0, pw.idx - 2) + i;
                  return (gi === pw.idx ? "➔ " : "") +
                    x.name.slice(0, 24) + "|RW" + (x.rwy || "__") +
                    (x.freq ? " " + x.freq : ""); })
            : ["No CIFP " + pw.kind + " for " + pw.apt + "|"])
          .concat(["PROC cycles APR/ARR/DEP, ENT select",
                   "Candidate window — not captured"]));
  }
  if (S.popup === "entry") popupBox(c, "GCU Entry",
    ["|" + S.sim.entry]
      .concat(S.sim.entryKind === "fpl-add" && S.sim.entry
        ? perspSearch(S.sim.entry, 4).map(w =>
            w.id + "|" + (w.name || "").slice(0, 18)) : []));
  softRow(c, pfdRowLabels(), (i, s) =>
    (s === "TFC Map" && S.tfcInset) || (s === "Engine" && S.engineWindow) ||
    (S.pfdRow === "layout" && s === S.layout) || (S.pfdRow === "wind" && s === S.wind) ||
    (S.pfdRow === "mapHsi" && !!S.toggles[s]) ||
    (S.pfdRow === "pfdOpt" && ((s === "DME" && S.dmeInfo) || (i === 2 && S.aoa !== "Off"))) ||
    (S.pfdRow === "altUnits" && s === S.altUnits) ||
    (S.pfdRow === "xpdr" && ((s === "Standby" && S.xpdrMode === "STBY") || s === S.xpdrMode)));
}
// EIS strip, measured layout: %Pwr arc, RPM/Man, fuel L/R + FFlow bars,
// GAL Used, Oil F/PSI bars, Batt/Ess (or TIT/Alt/TKS/O2), CHT/EGT bars.
function drawEIS(c, x, y, w, h) {
  const af = PERSP.airframes[perspAirframe], e = simEngine(), cx = x + w / 2;
  prect(c, x, y, w, h, "#000", "#444");
  const q = v => v === null || v === undefined ? (perspAirframe === "SR22" ? "?" : "—") : v;
  const row = (lab, val, yy, size) => {
    ptxt(c, lab, x + 8, yy, size || 24, "#ddd", null, null, { maxW: w * 0.58 });
    ptxt(c, String(val), x + w - 8, yy, (size || 24) + 6, "#fff", "right", null, { maxW: w * 0.40 });
  };
  const ga0 = 150 * Math.PI / 180, gsw = 225 * Math.PI / 180;
  const pwrF = e.pwr === null ? 0 : e.pwr / 100;
  c.strokeStyle = GRN; c.lineWidth = 9;
  c.beginPath(); c.arc(cx, y + 74, w * 0.33, ga0, ga0 + gsw * pwrF); c.stroke();
  c.strokeStyle = "#333"; c.beginPath();
  c.arc(cx, y + 74, w * 0.33, ga0 + gsw * pwrF, ga0 + gsw); c.stroke();
  c.fillStyle = "#fff"; c.beginPath();
  c.moveTo(cx, y + 22); c.lineTo(cx - 11, y + 46); c.lineTo(cx + 11, y + 46); c.closePath(); c.fill();
  ptxt(c, "% Pwr", cx - 30, y + 92, 24, "#fff", "center", null, { halo: true, maxW: 58 });
  ptxt(c, String(q(e.pwr)), cx + 44, y + 92, 44, e.pwr === null ? "#fa8" : "#fff", "center", null, { halo: true, maxW: 72 });
  row("RPM", q(e.rpm), y + 142, 23);
  row('Man "Hg', q(e.man), y + 182, 23);
  // Fuel L/R + FFlow vertical bars
  const by = y + 198, bh = 88;
  [["L", fuelFracs(e, af)[0]], ["R", fuelFracs(e, af)[1]]].forEach(([lab, f], i) => {
    const bx = x + 22 + i * 52;
    prect(c, bx, by, 26, bh, "#151515", "#666");
    if (e.used !== null) prect(c, bx, by + bh * (1 - f), 26, bh * f, PT.green);
    ptxt(c, lab, bx + 13, by + bh + 20, 24, "#fff", "center");
  });
  const fScale = af.fuelScaleMax === 40 ? [40, 30, 20, 10, 0] : [25, 20, 15, 10, 5, 0];
  fScale.forEach(v =>
    ptxt(c, String(v), x + 62, by + bh * (1 - v / (af.fuelScaleMax * 1.12)), 17, "#bbb", "center"));
  ptxt(c, "F", x + 70, by - 5, 18, "#bbb", "center");
  prect(c, x + w - 44, by, 18, bh, "#151515", "#666");
  if (e.ff !== null) prect(c, x + w - 44, by + bh * 0.55, 18, bh * 0.45, CYAN);
  if (af.ffBand === "black-rop-lop") {
    // SR22 proven: black ROP/LOP band (not cyan LOP marker). Band
    // height is demo state = unknown, drawn mid-scale with ? marker.
    prect(c, x + w - 48, by + bh * 0.42, 26, 14, "#000", "#fff");
    ptxt(c, "?", x + w - 58, by + bh * 0.42 + 7, 20, "#fa8", "center");
  }
  ptxt(c, q(e.ff), x + w - 44, by + bh + 20, 28, "#fff", "right", null, { maxW: 48 });
  ptxt(c, "GAL", x + 44, by + bh + 46, 20, "#bbb", "center");
  ptxt(c, "FFlow GPH", x + w - 8, by + bh + 46, 20, "#bbb", "right", null, { maxW: 92 });
  pline(c, [[x + 4, by + bh + 66], [x + w - 4, by + bh + 66]], "#555", 1.5);
  row("GAL Used", e.used===null?q(null):e.used.toFixed(1), by + bh + 92, 24);
  const oilBar = (lab, val, frac, yy) => {
    row(lab, q(val), yy, 24);
    barBand(c, x + 8, yy + 22, w - 16, 12, 0.72);
    if (val !== null) { c.fillStyle = "#fff"; c.beginPath();
    const tx = x + 8 + (w - 16) * frac;
    c.moveTo(tx, yy + 36); c.lineTo(tx - 9, yy + 20); c.lineTo(tx + 9, yy + 20);
    c.closePath(); c.fill(); }
  };
  oilBar("Oil °F", e.oilF, 0.55, by + bh + 128);
  oilBar("Oil PSI", e.oilPsi, 0.5, by + bh + 188);
  // Strip order proven (manual Fig 3-3): Batt1 A, Ess Bus V, then
  // CHT/EGT bars. TIT/TKS/O2 are Engine-page items, not strip rows.
  let yy = by + bh + 242;
  row("Batt1 A", q(e.batt), yy, 24); yy += 42;
  row("Ess Bus V", q(e.ess), yy, 24); yy += 36;
  const barPanel = (lab, val, top) => {
    const bw = (w - 44) / af.cyl, bhh = 38;
    for (let i = 0; i < af.cyl; i++) {
      const bx = x + 10 + i * bw;
      prect(c, bx, top, bw - 8, bhh, "#101010");
      if (val !== null) prect(c, bx, top + bhh * 0.32, bw - 8, bhh * 0.68, PT.green);
      ptxt(c, String(i + 1), bx + (bw - 8) / 2, top + bhh + 15, 19, i === 0 ? CYAN : "#ddd", "center");
      if (S.assist && lab === "EGT") { c.fillStyle = CYAN; c.fillRect(bx, top + bhh * 0.28, bw - 8, 4); }
    }
    ptxt(c, lab + " °F", x + 8, top + bhh + 42, 22, "#ddd");
    ptxt(c, String(q(val)), x + w - 8, top + bhh + 42, 28, "#fff", "right");
    return top + bhh + 56;
  };
  yy = barPanel("CHT", e.cht, yy + 6);
  barPanel(af.tit ? "EGT/TIT" : "EGT", e.egt, yy + 2);
}

function mtxt(c, s, x, y, size, color, align, advCap, opts) {
  // MFD drawing units are native px = guest*s; regular advance family.
  return gtxt(c, s, x, y, size, color, align, PERSP.guest.s, false,
              "Arial,sans-serif", 600, advCap, opts);
}
// ---- Slice 8: MFD native-PNG rebuild (840x592 display coords) ----
// Measured Dec 22, 2026 native Screen Captures: display 840x592,
// top bar y0-42, softkeys y569-591 pitch 70, EIS strip x0-122,
// right panels x613-833 (WPT/NRST), WB panels x142-542 / 554-818,
// FPL panel x482-833, CHKLST panels x130-832, EIS gauges centres
// x84+168i cy128 r72. drawMFD scales raster->native so all MFD
// drawing below is in native px. Original clean-room drawing.
function nPanel(c, x0, y0, x1, y1, title) {
  panelFill(c, x0, y0, x1 - x0, y1 - y0);
  hairRect(c, x0, y0, x1 - x0, y1 - y0, PT.panelEdge, 1);
  if (title) { const tw = advWidth(title, PT.txt.title * CAP_RATIO / PERSP.guest.s, false) * PERSP.guest.s + 16;
    rrect(c, x0 + 8, y0 - 9, tw, 18, 4); c.fillStyle = PT.titleTab; c.fill();
    c.strokeStyle = PT.panelEdge; c.lineWidth = 1; c.stroke();
    mtxt(c, title, x0 + 16, y0, PT.txt.title, PT.label); }
}
function topBarMFD(c, title) {
  prect(c, 0, 0, 840, 43, "#000");
  prect(c, 2, 2, 202, 39, "#070714", "#444");
  mtxt(c, "N1", 5, 12, 14, S.radio.navSel === 1 ? CYAN : "#fff");
  mtxt(c, fmtFreq(S.sim.nav1Stby) + "↔", 34, 12, 19,
    S.radio.navSel === 1 ? CYAN : "#888");
  mtxt(c, fmtFreq(S.sim.nav1), 133, 12, 20, "#fff");
  mtxt(c, "N2", 5, 32, 14, S.radio.navSel === 2 ? CYAN : "#bbb");
  mtxt(c, fmtFreq(S.sim.nav2Stby), 34, 32, 19,
    S.radio.navSel === 2 ? CYAN : "#bbb");
  mtxt(c, fmtFreq(S.sim.nav2), 133, 32, 20, "#bbb");
  prect(c, 208, 2, 418, 39, "#070714", "#444");
  mtxt(c, "GS", 215, 12, 14, "#ccc"); mtxt(c, Math.round(S.sim.gs) + "KT", 245, 12, 17, MAG);
  const guid2 = navGuidance();
  mtxt(c, "DTK " + (guid2 ? ang3(guid2.dtk)
    : "___°"), 325, 12, 14, "#ccc");
  mtxt(c, "TRK", 416, 12, 14, "#ccc");
  mtxt(c, ang3(S.sim.trk), 450, 12, 17, MAG);
  mtxt(c, "ETE " + (guid2 && guid2.eteMin !== null
    ? Math.floor(guid2.eteMin / 60) + ":" +
      String(Math.round(guid2.eteMin % 60)).padStart(2, "0")
    : "__:__"), 508, 12, 14, MAG);
  mtxt(c, title, 417, 32, 17, CYAN, "center");
  prect(c, 632, 2, 206, 39, "#070714", "#444");
  mtxt(c, "DEST " + (guid2 ? guid2.dest : "----"), 637, 12, 15, "#fff", null, null, { maxW: 52 });
  mtxt(c, "ETE " + (guid2 && guid2.eteMin !== null
    ? Math.floor(guid2.eteMin / 60) + ":" +
      String(Math.round(guid2.eteMin % 60)).padStart(2, "0")
    : "__:__"), 695, 12, 13, MAG, null, null, { maxW: 62 });
  mtxt(c, guid2 ? "DIS " + guid2.dis.toFixed(1) + "NM BRG " +
    ang3(guid2.dtk)
    : "___DIS ___NM BRG ___°", 637, 32, 13, MAG);
}
function softRowNative(c, labels, active) {
  const w = 70, y = 569, h = 23;
  labels.forEach((s, i) => {
    const grey = ["VNV Prof","VNV D->","ATK OFS","ACT Leg","LD APR","Charts"].includes(s) &&
      S.mfdPage !== "Navigation Map" && s !== "Charts" || (s === "Chart" && S.mfdPage === "Airport Info");
    const grad = c.createLinearGradient(0, y, 0, y + h);
    grad.addColorStop(0, "#3a3a3a"); grad.addColorStop(0.5, "#1c1c1c"); grad.addColorStop(1, "#050505");
    c.fillStyle = grad; c.fillRect(i * w, y, w, h);
    hairRect(c, i * w, y, w, h, "#555", 1);
    if (s) mtxt(c, s, i * w + w / 2, y + h / 2 - 1, s.length > 8 ? 12.5 : 14,
      grey ? "#666" : (s === "All" && S.mfdPage === "Navigation Map" ? CYAN : "#fff"), "center", 15, { maxW: w - 6 });
    const under = (active && active(i, s)) ||
      (S.mfdPage === "Engine" && !S.mfdRow && s === "Engine") ||
      (S.mfdPage === "Airport Info" && (s === "Info" || s === "1")) ||
      (S.mfdPage === "Checklist" && s === "Checklist");
    if (under && s) { c.fillStyle = GRN; c.fillRect(i * w + 5, y + h - 4, w - 10, 3); }
  });
}
// EIS strip x0-122 y43-569 native (MFD pages except Engine page)
function drawEISStrip(c) {
  const af = PERSP.airframes[perspAirframe], e = simEngine();
  panelFill(c, 0, 43, 122, 526, 0);
  const q = v => v === null || v === undefined ? (perspAirframe === "SR22" ? "?" : "—") : v;
  const ga0 = 150 * Math.PI / 180, gsw = 225 * Math.PI / 180;
  const pwrF = e.pwr === null ? 0 : e.pwr / 100;
  c.strokeStyle = GRN; c.lineWidth = 6;
  c.beginPath(); c.ellipse(61, 94, 40, 40 * PERSP.guest.sy / PERSP.guest.sx, 0, ga0, ga0 + gsw * pwrF); c.stroke();
  c.strokeStyle = "#333"; c.beginPath();
  c.ellipse(61, 94, 40, 40 * PERSP.guest.sy / PERSP.guest.sx, 0, ga0 + gsw * pwrF, ga0 + gsw); c.stroke();
  c.fillStyle = "#fff"; c.beginPath();
  c.moveTo(61, 58); c.lineTo(53, 76); c.lineTo(69, 76); c.closePath(); c.fill();
  mtxt(c, "% Pwr", 40, 104, 16, "#fff", "center", null, { halo: true, maxW: 40 });
  mtxt(c, String(q(e.pwr)), 92, 104, 27, e.pwr === null ? "#fa8" : "#fff", "center", null, { halo: true, maxW: 48 });
  const row = (lab, val, y, vs) => { mtxt(c, lab, 5, y, 15, "#ddd", null, null, { maxW: 68 });
    mtxt(c, String(val), 117, y, vs || 20, "#fff", "right", null, { maxW: 44 }); };
  row("RPM", q(e.rpm), 124); row('Man "Hg', q(e.man), 148);
  // Fuel L/R + FFlow bars y166-232 (native anchors, slice 16)
  [["L", fuelFracs(e, af)[0], 14], ["R", fuelFracs(e, af)[1], 52]].forEach(([lab, f, bx]) => {
    barV(c, bx + 3, 166, 11, 66, e.used !== null ? f : null);
    mtxt(c, lab, bx + 8, 246, 16, "#fff", "center");
  });
  (af.fuelScaleMax === 40 ? [40, 30, 20, 10, 0] : [25, 20, 15, 10, 5, 0])
    .forEach(v => mtxt(c, String(v), 41, 166 + 66 * (1 - v / (af.fuelScaleMax * 1.12)), 11, "#bbb", "center"));
  mtxt(c, "F", 41, 163, 12, "#bbb", "center");
  prect(c, 96, 166, 12, 66, "#151515", "#666");
  if (af.ffBand === "black-rop-lop") {
    // SR22: black ROP/LOP band; height unknown (?), mid-scale.
    prect(c, 93, 194, 18, 12, "#000", "#fff");
    mtxt(c, "?", 86, 200, 14, "#fa8", "center");
  } else {
    c.fillStyle = "#fff"; c.beginPath();
    c.moveTo(88, 201); c.lineTo(100, 193); c.lineTo(100, 209); c.closePath(); c.fill();
    pline(c, [[102, 201], [118, 201]], CYAN, 3);
  }
  mtxt(c, q(e.ff), 102, 246, 19, "#fff", "right", null, { maxW: 30 });
  mtxt(c, "GAL", 32, 262, 13, "#bbb", "center");
  mtxt(c, "FFlow GPH", 117, 262, 13, "#bbb", "right", null, { maxW: 62 });
  pline(c, [[3, 271], [119, 271]], "#555", 1);
  row("GAL Used", e.used === null ? q(null) : e.used.toFixed(1), 284, 19);
  const oilBar = (lab, val, frac, y) => {
    row(lab, q(val), y, 19);
    barBand(c, 5, y + 14, 112, 8, 0.72);
    if (val !== null) { c.fillStyle = "#fff"; c.beginPath(); const tx = 5 + 112 * frac;
    c.moveTo(tx, y + 25); c.lineTo(tx - 6, y + 13); c.lineTo(tx + 6, y + 13);
    c.closePath(); c.fill(); }
  };
  oilBar("Oil °F", e.oilF, 0.55, 308);
  oilBar("Oil PSI", e.oilPsi, 0.5, 344);
  let y = 382;
  row("Batt1 A", q(e.batt), y, 19); y += 22;
  row("Ess Bus V", q(e.ess), y, 19); y += 14;
  const barPanel = (lab, val, top) => {
    const bw = 104 / af.cyl;
    for (let i = 0; i < af.cyl; i++) { const bx = 8 + i * bw;
      barV(c, bx + 3, top, Math.max(6, bw - 10), 38, val !== null ? 32 / 38 : null);
      mtxt(c, String(i + 1), bx + bw / 2, top + 46, 13, i === 0 ? CYAN : "#ddd", "center");
      if (S.assist && lab.startsWith("EGT")) { c.fillStyle = CYAN; c.fillRect(bx, top + 5, bw - 6, 3); } }
    mtxt(c, lab + " °F", 5, top + 62, 15, "#ddd");
    mtxt(c, String(q(val)), 115, top + 62, 19, val === null && perspAirframe === "SR22" ? "#fa8" : "#fff", "right", null, { maxW: 46 });
    return top + 72;
  };
  y = barPanel("CHT", e.cht, y + 2);
  barPanel(af.tit ? "EGT/TIT" : "EGT", e.egt, y);
}
// Arc gauge, guest model (PERSP.guest.gauge): rect w=2r/s guest px,
// centre=rect centre, r=w/2, sweep 150->375 deg, ticks outer r inner
// r(1+tickLenFrac), label radius 0.8r-10 guest, needle quad
// 0.4778w x 0.1194h, arc drawn as 49-segment polyline. cx/cy/r here
// are native display px; geometry ratios are guest-exact, so
// the gauge is circular in guest coords, elliptical on display. SR20
// page gauges inverse-mapped from the native Engine capture (slice
// 16): green arc extent x18-142 -> cx80 r62 display, arc top y69 ->
// cy128 (ry 58); centres x80+170i. Guest: cx97.5, pitch 207,
// cy166, r75.6, diameter 151 guest px — not the 188px rect family,
// which contradicts the capture.
function nGauge(c, cx, cy, r, label, value, min, max, ticks, fmt) {
  const G = PERSP.guest.gauge, s = PERSP.guest.s, rg = r / s;
  const a0 = G.sweep[0] * Math.PI / 180, sweep = (G.sweep[1] - G.sweep[0]) * Math.PI / 180;
  const ang = v => a0 + sweep * Math.min(1, Math.max(0, (v - min) / (max - min)));
  const ry = r * (PERSP.guest.sy / PERSP.guest.sx); // guest circle, display ellipse
  const fg = c.createRadialGradient(cx, cy - ry * 0.3, r * 0.1, cx, cy, r);
  fg.addColorStop(0, "#2a2a34"); fg.addColorStop(1, "#000");
  c.fillStyle = fg; c.strokeStyle = PT.panelEdge; c.lineWidth = 2;
  c.beginPath(); c.ellipse(cx, cy, r, ry, 0, 0, 7); c.fill(); c.stroke();
  // Colour band arc: 49-segment polyline at 0.93r (measured band
  // radial extent), green to 92% of sweep then red.
  const band = (f0, f1, col) => {
    c.strokeStyle = col; c.lineWidth = 4; c.beginPath();
    const n = Math.max(2, Math.round(G.arcSeg * (f1 - f0)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + sweep * (f0 + (f1 - f0) * i / n);
      const px = cx + r * 0.95 * Math.cos(a), py = cy + ry * 0.95 * Math.sin(a);
      i ? c.lineTo(px, py) : c.moveTo(px, py);
    }
    c.stroke();
  };
  band(0, 0.92, PT.green); band(0.92, 1, PT.red);
  for (let i = 0; i <= 30; i++) { const a = a0 + sweep * i / 30;
    pline(c, [[cx + r * 0.88 * Math.cos(a), cy + ry * 0.88 * Math.sin(a)],
              [cx + r * Math.cos(a), cy + ry * Math.sin(a)]],
          i > 27 ? PT.red : PT.green, G.tickW * s); }
  const labelR = (G.labelR[0] * rg + G.labelR[1]) * s;
  ticks.forEach(v => { const a = ang(v);
    pline(c, [[cx + r * (1 + G.tickLenFrac) * Math.cos(a), cy + ry * (1 + G.tickLenFrac) * Math.sin(a)],
              [cx + r * Math.cos(a), cy + ry * Math.sin(a)]], "#fff", G.tickW * s);
    mtxt(c, String(v), cx + labelR * Math.cos(a),
         cy + labelR * (PERSP.guest.sy / PERSP.guest.sx) * Math.sin(a), r > 60 ? 15 : 12, "#fff", "center"); });
  if (value !== null && value !== undefined) {
    const a = ang(value), ca = Math.cos(a), sa = Math.sin(a);
    const len = G.needle[0] * 2 * r, wid = G.needle[1] * 2 * r * 0.38;
    const px = -sa, py = ca * (ry / r);
    c.fillStyle = "#fff"; c.beginPath();
    c.moveTo(cx + len * ca, cy + len * (ry / r) * sa);
    c.lineTo(cx + px * wid * 0.32 - r * 0.05 * ca, cy + py * wid * 0.32 - r * 0.05 * (ry / r) * sa);
    c.lineTo(cx - r * 0.20 * ca, cy - r * 0.20 * (ry / r) * sa);
    c.lineTo(cx - px * wid * 0.32 - r * 0.05 * ca, cy - py * wid * 0.32 - r * 0.05 * (ry / r) * sa);
    c.closePath(); c.fill(); }
  c.fillStyle = "#2c2c34"; c.strokeStyle = "#888"; c.lineWidth = 1.5;
  c.beginPath(); c.ellipse(cx, cy, 10, 10 * ry / r, 0, 0, 7); c.fill(); c.stroke();
  mtxt(c, label, cx, cy + r * 0.38, r > 60 ? PT.txt.label : PT.txt.small, PT.label, "center");
  const vs = value === null || value === undefined ? (perspAirframe === "SR22" ? "?" : "—") : fmt(value);
  if (vs !== "") mtxt(c, vs, cx, cy + r * 0.66, r > 60 ? PT.txt.value : PT.txt.valueSm, PT.value, "center");
}
function drawEnginePage(c) {
  const af = PERSP.airframes[perspAirframe], e = simEngine();
  prect(c, 0, 43, 840, 526, "#000");
  const q = v => v === null || v === undefined ? (perspAirframe === "SR22" ? "?" : "—") : v;
  if (perspAirframe === "SR22")
    mtxt(c, "SR22: structure manual-proven; ? = unknown demo value, not captured", 420, S.assist ? 558 : 56, 14, "#fa8", "center");
  const cy = 128, r = 62;
  nGauge(c, 80, cy, r, "% Power", e.pwr, 0, 100, [0, 20, 40, 60, 80, 100], v => v);
  nGauge(c, 250, cy, r, "RPM x100", e.rpm === null ? null : e.rpm / 100, 0, 30, [0, 5, 10, 15, 20, 25, 30], () => e.rpm);
  nGauge(c, 420, cy, r, 'Man "Hg', e.man, 0, 35, [10, 15, 20, 25, 30, 35], v => v);
  nGauge(c, 590, cy, r, "FFlow GPH", e.ff, 0, 25, [0, 5, 10, 15, 20, 25], v => Number(v).toFixed(1));
  const ox = 760;
  nGauge(c, ox, cy, r, "Oil  °F   PSI", 0, 0, 1, [], () => "");
  [["250",-40,-32],["200",-52,0],["150",-45,30],["115",30,-45],["90",49,-22],["60",53,4],["30",48,30]]
    .forEach(([t,dx,dy]) => mtxt(c, t, ox + dx, cy + dy, 15, "#fff", "center"));
  if (e.oilF !== null) pline(c, [[ox, cy], [ox - 45, cy - 4]], "#fff", 4);
  if (e.oilPsi !== null) pline(c, [[ox, cy], [ox + 48, cy + 2]], "#fff", 4);
  mtxt(c, q(e.oilF) + "  " + q(e.oilPsi), ox, cy + 42, 26, "#fff", "center");
  // Engine Temperatures panel x14-566 y217-385
  nPanel(c, 14, 217, 566, 385, "Engine Temperatures");
  const tempBars = (x0, lab, val, lo, hi, axis) => {
    mtxt(c, lab + " °F", x0, 238, 16, "#ddd");
    axis.forEach(v => mtxt(c, String(v), x0 + 6, 368 - (v - lo) / (hi - lo) * 112, 14, "#bbb", "right"));
    for (let i = 0; i < af.cyl; i++) {
      const bx = x0 + 34 + i * 40, frac = val === null ? 0 : (val - lo) / (hi - lo);
      barV(c, bx + 3, 368 - 112, 18, 112, val !== null ? frac : null);
      // Value label above its bar, floored below the section
      // label row (y238) so high values cannot collide with it.
      const vy = Math.max(254, 368 - 112 * frac - 30 - (i % 2) * 18);
      mtxt(c, String(q(val)), bx + 12, vy, 15,
           val === null && perspAirframe === "SR22" ? "#fa8" : "#fff", "center");
      pline(c, [[bx + 12, vy + 12], [bx + 12, 368 - 112 * frac]], "#888", 1, [3, 3]);
      mtxt(c, String(i + 1), bx + 12, 378, 14, "#ddd", "center");
      if (S.assist && lab !== "CHT") { c.fillStyle = CYAN; c.fillRect(bx, 368 - 112 * frac - 4, 24, 3); } }
  };
  tempBars(24, "CHT", e.cht, 100, 500, [100, 200, 300, 400, 500]);
  tempBars(300, af.tit ? "EGT/TIT" : "EGT", e.egt, 1000, 1600, [1000, 1100, 1200, 1300, 1400, 1500, 1600]);
  // Electrical x578-828 y217-332
  nPanel(c, 578, 217, 828, 332, "Electrical");
  mtxt(c, "Current (A)", 648, 238, 16, "#fff", "center");
  mtxt(c, "Bus Volts (V)", 762, 238, 16, "#fff", "center");
  [["Alt1",q(e.alt1)],["Alt2",q(e.alt2)],["Batt1",q(e.batt)],["Ess",q(e.ess)],
   ["M1",e.m1===null?q(null):e.m1.toFixed(1)],["M2",e.m2===null?q(null):e.m2.toFixed(1)]]
    .forEach(([lab, val], i) => { const bx = 592 + i * 40;
      mtxt(c, lab, bx + 11, 256, 14, "#ddd", "center");
      barV(c, bx + 3, 266, 16, 42, (val !== "?" && val !== "—") ? 0.82 : null, i < 3 ? null : PT.yellow);
      if (val !== "?" && val !== "—") {
        c.fillStyle = "#fff"; c.beginPath();
        c.moveTo(bx + 19, 274); c.lineTo(bx + 27, 269); c.lineTo(bx + 27, 279); c.closePath(); c.fill();
      }
      mtxt(c, String(val), bx + 11, 320, 15, "#fff", "center"); });
  // Fuel x578-828 y342-462
  nPanel(c, 578, 342, 828, 462, "Fuel Qty        Fuel Calculation");
  [["L", fuelFracs(e, af)[0]], ["R", fuelFracs(e, af)[1]]].forEach(([lab, f], i) => { const bx = 592 + i * 38;
    barV(c, bx, 362, 18, 62, e.used !== null ? f : null);
    mtxt(c, lab, bx + 9, 436, 15, "#fff", "center"); });
  (af.fuelScaleMax === 40 ? [40, 30, 20, 10, 0] : [25, 20, 15, 10, 5, 0])
    .forEach(v => mtxt(c, String(v), 621, 362 + 62 * (1 - v / (af.fuelScaleMax * 1.12)), 10, "#bbb", "center"));
  mtxt(c, "GAL", 612, 454, 13, "#bbb", "center");
  const used = e.used;
  [["Used", used === null ? q(null) : used.toFixed(1) + " GAL"],
   ["Rem", af.fuelGal === null || used === null ? q(null) : (af.fuelGal - used).toFixed(1) + " GAL"],
   ["Time Rem", perspAirframe === "SR22" ? "?"
     : e.timeRemH ? Math.floor(e.timeRemH) + "+" +
       String(Math.round(e.timeRemH % 1 * 60)).padStart(2, "0") + " (H+MM)"
     : "4+50 (H+MM)"],
   ["Range", perspAirframe === "SR22" ? "?"
     : e.rangeNm !== undefined && e.rangeNm !== null
       ? e.rangeNm + " NM" : "0 NM"],
   ["Econ", perspAirframe === "SR22" ? "?"
     : e.econ ? e.econ + " NMPG" : "0.0 NMPG"]]
    .forEach(([lab, val], i) => { const y = 362 + i * 22;
      mtxt(c, lab, 664, y, 16, "#ddd"); mtxt(c, val, 820, y, 16, "#fff", "right"); });
  // Anti-Ice x14-262 y398-545, Oxygen x274-430, Air Data x578-828 y472-545
  nPanel(c, 14, 398, 262, 545, "Anti Ice – TKS");
  [["L", 34], ["R", 92]].forEach(([lab, bx]) => {
    prect(c, bx, 418, 20, 20, "#000", "#aaa");
    mtxt(c, lab, bx + 10, 428, 15, "#fff", "center");
    barV(c, bx + 2, 448, 16, 54, e.tks !== null ? 0.65 : null);
    mtxt(c, String(q(e.tks)), bx + 10, 528, 17, e.tks === null && perspAirframe === "SR22" ? "#fa8" : "#fff", "center"); });
  mtxt(c, "GAL", 70, 528, 12, "#bbb", "center");
  [4, 3, 2, 1, 0].forEach(v => mtxt(c, String(v), 72, 448 + 54 * (1 - v / 4.5), 11, "#bbb", "center"));
  mtxt(c, "Time Rem (H+MM)", 140, 428, 13, "#bbb");
  (perspAirframe === "SR22" ? [["Max","?"],["High","?"],["Norm","?"],["Range","?"]]
    : [["Max","0+25"],["High","0+51"],["Norm","1+43"],["Range","0 NM"]])
    .forEach(([lab, val], i) => { const y = 452 + i * 22;
      if (lab === "Norm") prect(c, 138, y - 11, 116, 22, "#000", CYAN);
      mtxt(c, lab, 142, y, 15, "#ddd"); mtxt(c, val, 250, y, 15, "#fff", "right"); });
  nPanel(c, 274, 398, 430, 545, "Oxygen");
  nGauge(c, 352, 472, 52, "Oxy PSI x100",
         e.o2 === null || e.o2 === undefined ? null : e.o2 / 100, 0, 20,
         [0, 4, 8, 12, 16, 20], v => Math.round(v * 100));
  if (S.assist) { prect(c, 300, 44, 240, 24, "#000", CYAN);
    mtxt(c, "LEAN ASSIST (candidate)", 420, 56, 14, CYAN, "center"); }
  nPanel(c, 578, 472, 828, 545, "Air Data");
  mtxt(c, "Density Alt  _____ FT", 703, 500, 16, "#ddd", "center");
  mtxt(c, "OAT  55°F  13°C  (ISA +0°C)", 703, 530, 16, "#fff", "center");
}

// ---- Slice 26 real map renderer (shared by Nav Map / inset /
// HSI map / FPL mini-map / Traffic / WX pages) ----
// Projection: tangent plane about ownship+pan, heading-up unless
// northUp. Declutter by S.detail: All = fixes+labels+roads+urban,
// 3 = airports/VOR/NDB + fix symbols, 2 = airports/VOR labels,
// 1 = airports only, no labels. Airspace candidate colours by
// class (layout uncaptured); geography/airspace/waypoints are
// real Natural Earth + FAA CIFP data. Returns false outside
// coverage so callers keep captured placeholder symbology.
const _ringBounds = new WeakMap();
function ringBounds(r) {
  let b = _ringBounds.get(r);
  if (!b) { b = [1e9, 1e9, -1e9, -1e9];
    for (let i = 0; i < r.length; i += 2) {
      if (r[i] < b[0]) b[0] = r[i]; if (r[i] > b[2]) b[2] = r[i];
      if (r[i + 1] < b[1]) b[1] = r[i + 1];
      if (r[i + 1] > b[3]) b[3] = r[i + 1]; }
    _ringBounds.set(r, b); }
  return b;
}
// Radar cells of wx.js: NOAA MRMS when live, else the labelled SAMPLE.
// One picture per grid, placed by three of its corners, so it turns
// with the map. False when there is nothing to draw.
const _radarPics = new Map();
function radarPicture(g) {
  let p = _radarPics.get(g);
  if (p || typeof document === "undefined" || typeof ImageData === "undefined") return p || null;
  const px = new Uint8ClampedArray(g.v.length * 4);
  for (let i = 0; i < g.v.length; i++) {
    const col = WX_RADAR[g.v[i] - 1]; // 0 no rain, WX_NC no coverage
    if (col) { for (let k = 0; k < 3; k++) px[i * 4 + k] = parseInt(col.slice(1 + 2 * k, 3 + 2 * k), 16);
      px[i * 4 + 3] = 255; } }
  p = document.createElement("canvas"); p.width = g.w; p.height = g.h;
  p.getContext("2d").putImageData(new ImageData(px, g.w, g.h), 0, 0);
  if (_radarPics.size > 3) _radarPics.delete(_radarPics.keys().next().value);
  _radarPics.set(g, p); return p;
}
function drawRadar(c, P, clip, vb) {
  if (typeof wxCells !== "function" || wxExpired("NEXRAD")) return false;
  const grids = wxCells("NEXRAD");
  const g = grids.find(g => vb[0] >= g.west && vb[2] <= g.west + g.w * g.dx &&
    vb[3] <= g.north && vb[1] >= g.north - g.h * g.dy) || grids[grids.length - 1];
  const im = radarPicture(g); if (!im) return false;
  const o = P(g.north, g.west), r = P(g.north, g.west + g.w * g.dx);
  const d = P(g.north - g.h * g.dy, g.west);
  c.save(); c.beginPath();
  c.rect(clip[0], clip[1], clip[2] - clip[0], clip[3] - clip[1]); c.clip();
  c.globalAlpha = 0.75; c.imageSmoothingEnabled = false;
  c.transform((r[0] - o[0]) / g.w, (r[1] - o[1]) / g.w,
    (d[0] - o[0]) / g.h, (d[1] - o[1]) / g.h, o[0], o[1]);
  c.drawImage(im, 0, 0); c.restore(); return true;
}

// ---- Map symbology port (Phase 1 batch A) ----
// Legacy G1000 map fixes (app/pfd.js drawMapSymbol/placeMapLabels,
// app/mfd.js drawBasemap/drawAirspace/drawObstacles/drawMetarFlag,
// app/state.js aptSizeClass) ported to Perspective+ Detail levels.
// Provenance is the legacy guide citations in those files (Pilot's
// Guide App. F symbols, Tables 5-1/5-2/5-3 ranges/declutter, MUTCD
// M1-1 shields, FAA DOF); Perspective+-specific styling is
// candidate until an oracle map capture proves it. Already present
// before this port: towered-blue vs non-towered disc, cyan fix
// triangle, METAR category colour, VOR hexagon, DTO magenta line.
// Fixed here: non-towered purple (was magenta), runway-aligned
// airport symbol + serviced ticks / restricted R / soft hollow,
// airport size classes, DOF obstacle carets, MUTCD road shields
// (rd.c), plain airspace ceiling labels offset above markers,
// XM METAR flags (was a dot), VOR subtypes + compass roses,
// DTO destination barbs + boxed route labels, label declutter.
const PERSP_MAGVAR = -13; // NY variation, east positive (legacy state.js)
const perspTxtW = (s, size) =>
  advWidth(s, size * CAP_RATIO / PERSP.guest.s, false) * PERSP.guest.s;
function perspAptRunwayFt(w) {
  if (w.rwyLen) return w.rwyLen;
  const m = /(\d+)FT/.exec(w.rwy || "");
  return m ? +m[1] : null;
}
// Size class [legacy Table 5-2]: Large >=8100 ft, Medium >=5000 ft
// or towered, Small otherwise. Radii are the legacy symbol radii.
function perspAptSizeClass(w) {
  const ft = perspAptRunwayFt(w);
  if (ft != null && ft >= 8100) return "LARGE";
  if ((ft != null && ft >= 5000) || w.towered) return "MEDIUM";
  return "SMALL";
}
const PERSP_APT_R = { LARGE: 11.5, MEDIUM: 9.5, SMALL: 7.5 };
const PERSP_APT_RANGE = { LARGE: 250, MEDIUM: 150, SMALL: 50 };
// Obstacle colour by top (MSL) vs aircraft altitude [legacy App. F]:
// red within 100 ft or above, yellow 100-1000 ft below, gray beyond
// (gray tier needs the legacy OBSTACLE setup feature: never drawn).
function perspObstacleColor(amslFt) {
  const d = S.sim.alt - amslFt;
  return d <= 100 ? "#FF2020" : d <= 1000 ? "#FFD020" : "#A0A0A0";
}
// Road shields by route class [legacy App F; MUTCD M1-1]: Interstate
// red crown / blue body / white border+number, US white oval, state
// white circle. Class from Natural Earth level in data (rd.c).
function drawPerspRoadShield(c, x, y, n, cls) {
  const w = Math.max(19, perspTxtW(n, 10) + (cls === "I" ? 9 : 6));
  const h = cls === "I" ? 20 : cls === "S" ? Math.min(w, 20) : 16;
  const hw = w / 2, hh = h / 2;
  if (cls === "I") {
    const path = () => { c.beginPath();
      c.moveTo(x - hw, y - hh + 2);
      c.quadraticCurveTo(x - hw, y - hh, x - hw + 3, y - hh);
      c.quadraticCurveTo(x, y - hh + 3, x + hw - 3, y - hh);
      c.quadraticCurveTo(x + hw, y - hh, x + hw, y - hh + 2);
      c.quadraticCurveTo(x + hw, y + hh - 3, x, y + hh);
      c.quadraticCurveTo(x - hw, y + hh - 3, x - hw, y - hh + 2);
      c.closePath(); };
    path(); c.fillStyle = "#003DA5"; c.fill();
    c.save(); path(); c.clip(); prect(c, x - hw, y - hh, w, 6, "#BF0A30");
    c.restore();
    path(); c.strokeStyle = "#fff"; c.lineWidth = 1.2; c.stroke();
    mtxt(c, n, x, y + 3, 10, "#fff", "center");
  } else { // U oval / S circle (wider ellipse for 3-digit/text names)
    c.beginPath(); c.ellipse(x, y, hw, hh - 1, 0, 0, 7);
    c.fillStyle = "#fff"; c.fill();
    c.strokeStyle = "#000"; c.lineWidth = 1; c.stroke();
    mtxt(c, n, x, y, 10, "#000", "center");
  }
  return [w, h];
}
// XM METAR flag at airport [legacy guide Fig 6-25/27]: pole + pennant
// in flight-category colour, anchored right of the airport symbol.
function drawPerspMetarFlag(c, x, y, cat) {
  const col = (typeof WX_CAT_COL !== "undefined" && WX_CAT_COL[cat]) ||
    "#808080";
  pline(c, [[x, y], [x, y - 13]], "#fff", 1);
  c.beginPath(); c.moveTo(x, y - 13); c.lineTo(x + 11, y - 9.5);
  c.lineTo(x, y - 6); c.closePath();
  c.fillStyle = col; c.fill();
  c.strokeStyle = "#000"; c.lineWidth = 1; c.stroke();
}
// Map symbol [legacy drawMapSymbol]. mapUpDeg is the heading at the
// top of the map (0 north-up) so the runway bar stays aligned to
// the longest runway. Returns the symbol radius for label declutter.
function drawPerspMapSymbol(c, w, x, y, mapUpDeg) {
  c.save(); c.translate(x, y);
  let r = 10;
  if (w.kind === "APT") {
    const col = w.towered ? "#3080FF" : "#A03080"; // blue / purple
    r = PERSP_APT_R[perspAptSizeClass(w)];
    // Serviced: protruding ticks at screen top/bottom/left/right
    // [guide]. svc = fuel on field in NASR (proxy, as legacy).
    const tabs = (n, lw, color) => { c.strokeStyle = color;
      c.lineWidth = lw; c.beginPath();
      c.moveTo(0, -n); c.lineTo(0, n);
      c.moveTo(-n, 0); c.lineTo(n, 0); c.stroke(); };
    if (w.svc) tabs(r + 4.5, 7.5, "#000");
    c.beginPath(); c.arc(0, 0, r, 0, 7);
    c.fillStyle = col; c.fill();
    c.strokeStyle = "#000"; c.lineWidth = 1.5; c.stroke();
    if (w.svc) tabs(r + 3.5, 5, col);
    if (w.rstr) { // Restricted (private) [App F]: R centred, no runway
      // mtxt y is the centre of the cap ink, as legacy txt.
      mtxt(c, "R", 0, 0, r * 1.1, "#fff", "center");
    } else if (w.soft) { // soft-surface public: hollow circle centre
      c.beginPath(); c.arc(0, 0, r * 0.42, 0, 7);
      c.strokeStyle = "#fff"; c.lineWidth = 2; c.stroke();
    } else {
      c.save(); c.beginPath(); c.arc(0, 0, r, 0, 7); c.clip();
      // Runway bar aligned to longest-runway orientation [guide]:
      // NASR true alignment where known, else runway number
      // magnetic + variation, minus map-up heading.
      const rm = /^(\d{1,2})/.exec(w.rwy || "");
      const trueHdg = w.rwyTrue != null ? w.rwyTrue :
        rm ? +rm[1] * 10 + PERSP_MAGVAR : null;
      c.rotate(trueHdg != null ?
        (trueHdg - (mapUpDeg || 0) - 90) * Math.PI / 180 : -0.6);
      prect(c, -(r - 3), -0.5, 2 * (r - 3), 1, "#fff");
      c.restore();
    }
    if (w.svc) r += 4;
  } else if (w.kind === "VOR") { // subtypes, cyan/black [legacy]
    const hex = (rx, ry) => { c.beginPath();
      for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3;
        const px = Math.cos(a) * rx, py = Math.sin(a) * ry;
        if (k) c.lineTo(px, py); else c.moveTo(px, py); }
      c.closePath(); };
    c.strokeStyle = CYAN; c.lineWidth = 1.8;
    if (w.sub === "VOR/DME") {
      c.strokeRect(-6.5, -5.5, 13, 11); hex(5, 4.2); c.stroke();
    } else if (w.sub === "DME") {
      c.strokeRect(-6.5, -5.5, 13, 11);
      pline(c, [[-3, 0], [3, 0]], CYAN, 1.6);
      pline(c, [[0, -3], [0, 3]], CYAN, 1.6);
    } else if (w.sub === "VORTAC" || w.sub === "TACAN") {
      hex(6.5, 5.5); c.stroke();
      for (const a of [-Math.PI / 2, Math.PI / 6, 5 * Math.PI / 6]) {
        c.save(); c.translate(Math.cos(a) * 6.5, Math.sin(a) * 5.5);
        c.rotate(a + Math.PI / 2);
        prect(c, -2.4, -1.6, 4.8, 3.2, CYAN); c.restore(); }
    } else { hex(7.5, 6.5); c.stroke(); }
    if (w.sub !== "DME") { c.beginPath(); c.arc(0, 0, 1.7, 0, 7);
      c.fillStyle = CYAN; c.fill(); }
  } else if (w.kind === "NDB") {
    c.strokeStyle = MAG; c.lineWidth = 1.6;
    c.beginPath(); c.ellipse(0, 0, 10.5, 5.5, 0, 0, 7); c.stroke();
    c.beginPath(); c.ellipse(0, 0, 5.5, 2.8, 0, 0, 7); c.stroke();
    c.beginPath(); c.arc(0, 0, 1.6, 0, 7); c.fillStyle = MAG; c.fill();
    r = 11;
  } else if (w.kind === "USER") { // orange diamond [legacy]
    c.beginPath(); c.moveTo(0, -4.5); c.lineTo(4.5, 0);
    c.lineTo(0, 4.5); c.lineTo(-4.5, 0); c.closePath();
    c.fillStyle = "#FF8000"; c.fill();
    c.strokeStyle = "#000"; c.lineWidth = 1; c.stroke();
  } else { // Intersection: cyan triangle [legacy]
    c.beginPath(); c.moveTo(0, -5); c.lineTo(-6, 2.5);
    c.lineTo(6, 2.5); c.closePath();
    c.fillStyle = CYAN; c.fill();
    c.strokeStyle = "#000"; c.lineWidth = 1.2; c.stroke();
  }
  c.restore();
  return r;
}
// VOR compass rose [legacy: 36 ticks, numeric labels every 30,
// magnetic orientation, north arrow at radial 0]. Radius 150 px.
function drawPerspVorRose(c, x, y, mapUpDeg, rr) {
  rr = rr || 150; // legacy 150px on a 686px-high map; caller scales
  c.save(); c.strokeStyle = "rgba(255,255,255,0.75)"; c.lineWidth = 1;
  c.beginPath(); // the ring as chords, as circlePath in mfd.js: a lone arc() leaves the clip on an iPad
  for (let i = 0; i <= 180; i++) { const a = i * Math.PI / 90;
    c[i ? "lineTo" : "moveTo"](x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  c.stroke();
  for (let d = 0; d < 360; d += 10) {
    const a = (d + PERSP_MAGVAR - mapUpDeg - 90) * Math.PI / 180;
    pline(c, [[x + Math.cos(a) * 0.95 * rr, y + Math.sin(a) * 0.95 * rr],
              [x + Math.cos(a) * rr, y + Math.sin(a) * rr]],
          "rgba(255,255,255,0.75)", 1); }
  for (let d = 0; d < 360; d += 30) {
    const a = (d + PERSP_MAGVAR - mapUpDeg - 90) * Math.PI / 180;
    mtxt(c, String(d / 10), x + Math.cos(a) * 0.90 * rr,
         y + Math.sin(a) * 0.90 * rr, 11, "#fff", "center"); }
  const a = (PERSP_MAGVAR - mapUpDeg - 90) * Math.PI / 180;
  const ux = Math.cos(a), uy = Math.sin(a);
  c.beginPath();
  c.moveTo(x + ux * (rr + 11), y + uy * (rr + 11));
  c.lineTo(x + ux * (rr - 1) - uy * 5, y + uy * (rr - 1) + ux * 5);
  c.lineTo(x + ux * (rr - 1) + uy * 5, y + uy * (rr - 1) - ux * 5);
  c.closePath(); c.fillStyle = "#fff"; c.fill();
  c.restore();
}
// Label declutter [legacy placeMapLabels]: priority order (active
// dest, route, Large/Medium/Small APT, VOR, NDB, FIX; nearer map
// centre first within a rank), trying right/left/above/below/
// diagonal/stacked offsets, skipped if every side collides with a
// placed label, another symbol, an obstacle box (city/shield/
// airspace/METAR flag) or the clip edge. Dest/route labels are
// never dropped (least-overlapping candidate) and are boxed:
// route black on white, dest magenta in a black frame [legacy
// Fig 5-61]. Symbols always draw; only labels are dropped.
function perspPlaceLabels(c, items, syms, obstacles, clip, routeIds) {
  const destId = routeIds.length ? routeIds[routeIds.length - 1] : null;
  const rank = w => w.id === destId ? 0 :
    routeIds.includes(w.id) ? 1 :
    w.kind === "APT" ? { LARGE: 2, MEDIUM: 3, SMALL: 4 }[perspAptSizeClass(w)] :
    w.kind === "VOR" ? 5 : w.kind === "NDB" ? 6 : 7;
  const ccx = (clip[0] + clip[2]) / 2, ccy = (clip[1] + clip[3]) / 2;
  const sorted = [...items].sort((a, b) => rank(a.w) - rank(b.w) ||
    Math.hypot(a.x - ccx, a.y - ccy) - Math.hypot(b.x - ccx, b.y - ccy));
  const placed = [...(obstacles || [])], drawn = [];
  const overlap = (b, o) =>
    Math.max(0, Math.min(b[2], o[2]) - Math.max(b[0], o[0])) *
    Math.max(0, Math.min(b[3], o[3]) - Math.max(b[1], o[1]));
  const hit = (b, pad) => placed.some(o =>
    b[0] - pad < o[2] && b[2] + pad > o[0] &&
    b[1] - pad < o[3] && b[3] + pad > o[1]);
  const OFF = { APT: 13, VOR: 10, NDB: 13, FIX: 13, USER: 8 };
  for (const it of sorted) {
    const sz = it.size, off = OFF[it.w.kind] || 12;
    const wdt = perspTxtW(it.w.id, sz), h = sz;
    const dyV = h / 2 + 9, stack = h + 3;
    const cands = [[off, 0, "left"], [-off, 0, "right"],
      [0, -dyV, "center"], [0, dyV, "center"],
      [off, -dyV + 2, "left"], [off, dyV - 2, "left"],
      [-off, -dyV + 2, "right"], [-off, dyV - 2, "right"],
      [off, -stack, "left"], [off, stack, "left"],
      [-off, -stack, "right"], [-off, stack, "right"],
      [off, -2 * stack, "left"], [off, 2 * stack, "left"],
      [-off, -2 * stack, "right"], [-off, 2 * stack, "right"],
      [0, -dyV - stack, "center"], [0, dyV + stack, "center"]];
    let fallback = null;
    for (const [dx, dy, al] of cands) {
      const tx = it.x + dx, ty = it.y + dy;
      const x0 = al === "left" ? tx : al === "right" ? tx - wdt : tx - wdt / 2;
      const b = [x0, ty - h / 2, x0 + wdt, ty + h / 2];
      if (b[0] < clip[0] + 1 || b[2] > clip[2] - 1 ||
          b[1] < clip[1] + 1 || b[3] > clip[3] - 1) continue;
      const symHit = syms.some(s2 => s2.w !== it.w &&
        b[0] < s2.x + s2.r && b[2] > s2.x - s2.r &&
        b[1] < s2.y + s2.r && b[3] > s2.y - s2.r);
      if (hit(b, 2) || symHit) {
        if (rank(it.w) <= 1) {
          const area = placed.reduce((a2, o) => a2 + overlap(b, o), 0) +
            syms.reduce((a2, s2) => s2.w === it.w ? a2 :
              a2 + overlap(b, [s2.x - s2.r, s2.y - s2.r,
                               s2.x + s2.r, s2.y + s2.r]), 0);
          if (!fallback || area < fallback.area)
            fallback = { tx, ty, al, b, area };
        }
        continue;
      }
      fallback = { tx, ty, al, b, area: 0 }; break;
    }
    if (!fallback) continue;
    const { tx, ty, al, b } = fallback;
    const rk = rank(it.w);
    if (rk <= 1) {
      prect(c, b[0] - 3, b[1] - 2, b[2] - b[0] + 6, b[3] - b[1] + 4,
            rk ? "#fff" : "#000", rk ? "#000" : MAG);
      mtxt(c, it.w.id, tx, ty, sz, rk ? "#000" : MAG, al);
      placed.push([b[0] - 3, b[1] - 2, b[2] + 3, b[3] + 2]);
    } else {
      mtxt(c, it.w.id, tx, ty, sz, "#fff", al, undefined, { halo: true });
      placed.push(b);
    }
    drawn.push({ id: it.w.id, box: b });
  }
  return drawn;
}
function drawRealMap(c, cx, cy, scale, clip, opts) {
  opts = opts || {};
  if (!perspInCoverage()) return false;
  const d = perspData(), m = S.sim;
  const [x0, y0, x1, y1] = clip;
  const mapUp = opts.northUp ? 0 : m.hdg;
  const rot = -mapUp * Math.PI / 180;
  const cosR = Math.cos(rot), sinR = Math.sin(rot);
  const proj = { cx, cy, scale };
  const P = (lat, lon) => {
    let [e, n] = perspOffsetNm(lat, lon);
    e -= m.panE; n -= m.panN;
    const rx = e * cosR - n * sinR, ry = e * sinR + n * cosR;
    return [cx + rx * scale, cy - ry * scale]; };
  proj.P = P;
  const viewNm = Math.max(x1 - x0, y1 - y0) / scale;
  // Legacy range basis: full top-to-bottom height [Tables 5-1/5-2].
  const rangeNm = (y1 - y0) / Math.max(scale, 0.01);
  const latPad = viewNm / 60 + 0.2;
  const lonPad = latPad / Math.max(0.3, Math.cos(m.lat * Math.PI / 180));
  const vb = [m.lon - lonPad, m.lat - latPad, m.lon + lonPad, m.lat + latPad];
  const ringVisible = r => { const b = ringBounds(r);
    return b[2] >= vb[0] && b[0] <= vb[2] && b[3] >= vb[1] && b[1] <= vb[3]; };
  const pathRing = r => { c.beginPath();
    for (let i = 0; i < r.length; i += 2) {
      const [px, py] = P(r[i + 1], r[i]);
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py); } };
  // Label-declutter obstacle boxes (city/shield/airspace/flag) and
  // deferred airspace shelf labels, drawn above airport markers.
  const labelObstacles = [], pendingAirspace = [];
  c.save(); c.beginPath();
  if (opts.ellipse) c.ellipse(opts.ellipse[0], opts.ellipse[1],
    opts.ellipse[2], opts.ellipse[3], 0, 0, 7);
  else c.rect(x0, y0, x1 - x0, y1 - y0);
  c.clip();
  prect(c, x0, y0, x1 - x0, y1 - y0, opts.dark ? "#101820" : "#6b7e21");
  const detail = S.detail;
  const geo = d.map.geo;
  // Water: land polygons over blue base when lakes/land present.
  if (!opts.dark) {
    prect(c, x0, y0, x1 - x0, y1 - y0, "#2a5a8a");
    c.fillStyle = "#6b7e21";
    geo.land.filter(ringVisible).forEach(r => { pathRing(r); c.closePath(); c.fill(); });
    c.fillStyle = "#2a5a8a";
    geo.lakes.filter(ringVisible).forEach(r => { pathRing(r); c.closePath(); c.fill(); });
    if (detail === "All" || detail === "3") {
      c.fillStyle = "rgba(190,170,90,.35)";
      geo.urban.filter(ringVisible).forEach(r => { pathRing(r); c.closePath(); c.fill(); });
    }
    c.strokeStyle = "rgba(60,110,180,.8)"; c.lineWidth = 1.2;
    geo.rivers.filter(ringVisible).forEach(r => { pathRing(r); c.stroke(); });
    if (detail === "All") { // roads: Detail All only [legacy Table 5-3]
      c.strokeStyle = "rgba(80,70,50,.55)"; c.lineWidth = 1;
      geo.roads.filter(rd => ringVisible(rd.p))
        .forEach(rd => { pathRing(rd.p); c.stroke(); });
      // Highway shields by route class rd.c [App F / MUTCD M1-1],
      // one per route, range-gated as legacy (<=50 NM full height).
      if (opts.labels !== false && rangeNm <= 50) {
        const seen = new Set();
        for (const rd of geo.roads) {
          const key = (rd.c || "S") + rd.n;
          if (!rd.n || seen.has(key) || !ringVisible(rd.p)) continue;
          const mid = rd.p.length >> 2 << 1;
          const [px, py] = P(rd.p[mid + 1], rd.p[mid]);
          if (px < x0 + 20 || px > x1 - 20 ||
              py < y0 + 14 || py > y1 - 14) continue;
          seen.add(key);
          const [w, h] = drawPerspRoadShield(c, px, py, rd.n, rd.c || "S");
          labelObstacles.push([px - w / 2, py - h / 2, px + w / 2, py + h / 2]);
        }
      }
    }
    c.strokeStyle = "rgba(40,40,40,.5)"; c.lineWidth = 1;
    geo.states.filter(ringVisible).forEach(r => { pathRing(r); c.stroke(); });
    if (detail === "All" || detail === "3")
      geo.cities.forEach(ct => {
        if (ct.pop < (detail === "All" ? 50000 : 500000)) return;
        const [px, py] = P(ct.lat, ct.lon);
        if (px < x0 || px > x1 || py < y0 || py > y1) return;
        const nm = ct.n.toUpperCase();
        mtxt(c, nm, px, py, 11, "rgba(30,30,30,.75)", "center");
        const w = perspTxtW(nm, 11);
        labelObstacles.push([px - w / 2, py - 6, px + w / 2, py + 6]); });
  }
  // Airspace (FAA CIFP UC/UR) [legacy App. F]: Class B solid blue,
  // Class C solid magenta, Class D dashed blue, SUA (MOA/Restricted/
  // Prohibited/Warning/Alert/other) consecutive parallel lines.
  // Shelf labels: ceiling over floor in hundreds (B/C); Class D is
  // the ceiling only, a plain bold number with no brackets [legacy
  // oracle]; SUA by name. Centroid of each shelf area, offset clear
  // of any airport marker it would sit on (Class D centroid is the
  // airport itself), preferring above-left [legacy oracle]. Labels
  // are deferred until after the symbols so markers never cover
  // the limits; their boxes still declutter waypoint labels.
  if (opts.airspace !== false && detail !== "1") {
    const style = {
      B: { col: "#3080FF", w: 2, dash: [] },
      C: { col: "#C000C0", w: 2, dash: [] },
      D: { col: "#3080FF", w: 1.6, dash: [7, 5] },
      M: { col: "#C000C0", w: 1.6, dash: [], sua: true },
      R: { col: "#3080FF", w: 1.6, dash: [], sua: true },
      P: { col: "#3080FF", w: 1.6, dash: [], sua: true },
      W: { col: "#3080FF", w: 1.6, dash: [], sua: true },
      A: { col: "#3080FF", w: 1.6, dash: [], sua: true },
      U: { col: "#3080FF", w: 1.6, dash: [], sua: true } };
    const aptXY = d.wpts.filter(w => w.kind === "APT")
      .map(w => P(w.lat, w.lon));
    const placedShelf = [];
    d.map.airspace.forEach(a => {
      if (detail === "2" && !["B", "C", "D"].includes(a.cls)) return;
      const st = style[a.cls] || style.U;
      a.areas.forEach(ar => {
        if (!ringVisible(ar.r)) return;
        // Hide areas whose floor is far above ownship at detail 2/3.
        if (detail !== "All" && ar.f > m.alt + 4000) return;
        c.strokeStyle = st.col; c.lineWidth = st.w;
        c.setLineDash(st.dash);
        pathRing(ar.r); c.closePath(); c.stroke(); c.setLineDash([]);
        if (st.sua) { // second parallel line offset inward ~3px
          const pts = [];
          for (let i = 0; i < ar.r.length; i += 2)
            pts.push(P(ar.r[i + 1], ar.r[i]));
          const gx = pts.reduce((s2, q) => s2 + q[0], 0) / pts.length;
          const gy = pts.reduce((s2, q) => s2 + q[1], 0) / pts.length;
          c.beginPath();
          pts.forEach(([px, py], i) => {
            const dd = Math.hypot(gx - px, gy - py) || 1;
            const ox = px + (gx - px) / dd * 3;
            const oy = py + (gy - py) / dd * 3;
            if (i) c.lineTo(ox, oy); else c.moveTo(ox, oy); });
          c.closePath(); c.stroke();
        }
        if (opts.labels === false || rangeNm > 100) return;
        let lon = 0, lat = 0;
        for (let i = 0; i < ar.r.length; i += 2) {
          lon += ar.r[i]; lat += ar.r[i + 1]; }
        lon /= ar.r.length / 2; lat /= ar.r.length / 2;
        let [px, py] = P(lat, lon);
        if (aptXY.some(([ax, ay]) => Math.hypot(ax - px, ay - py) < 24)) {
          for (const [dx, dy] of [[-22, -18], [22, -18], [-22, 18],
               [34, 0], [-34, 0], [0, -26], [0, 26], [34, -20], [-34, 20]]) {
            const nx = px + dx, ny = py + dy;
            if (!aptXY.some(([ax, ay]) =>
                Math.hypot(ax - nx, ay - ny) < 24)) { px = nx; py = ny; break; }
          }
        }
        if (px < x0 + 26 || px > x1 - 26 ||
            py < y0 + 14 || py > y1 - 14) return;
        if (placedShelf.some(q =>
            Math.abs(q[0] - px) < 54 && Math.abs(q[1] - py) < 26)) return;
        placedShelf.push([px, py]);
        pendingAirspace.push({ x: px, y: py, cls: a.cls, id: a.id,
                               ceil: ar.c, floor: ar.f, col: st.col });
        labelObstacles.push([px - 26, py - 14, px + 26, py + 14]);
      });
    });
  }
  // Weather overlays from wx.js (live or labelled SAMPLE). METAR
  // flags are deferred until after the airport symbols (below).
  const wx = d.wx;
  if (wx && opts.wx !== false) {
    if (S.mapOpts.NEXRAD || opts.nexrad)
      drawRadar(c, P, clip, vb);
    if (S.mapOpts.STRMSCP || opts.ltng) {
      (wx.ltng || []).forEach(p => { const [px, py] = P(p.lat, p.lon);
        if (px < x0 || px > x1 || py < y0 || py > y1) return;
        drawSym(c, "bolt", px, py, 12, 15, { tint: "#00ffff" }); });
    }
  }
  // Route / DTO magenta line (real waypoint coordinates), with
  // cyan arrowhead barbs at the destination along the leg
  // direction [legacy DTO glyph].
  const routeIds = opts.route === false ? [] :
    (S.nav.active.length ? S.nav.active : (m.dto ? [m.dto] : []));
  if (routeIds.length) {
    const pts = [P(m.lat, m.lon)];
    routeIds.forEach(id => { const w = perspWpt(id);
      if (w) pts.push(P(w.lat, w.lon)); });
    if (pts.length > 1) {
      pline(c, pts, MAG, 3);
      const [x2, y2] = pts[pts.length - 1];
      const [x1b, y1b] = pts[pts.length - 2];
      const ang = Math.atan2(y2 - y1b, x2 - x1b);
      pline(c, [[x2, y2],
        [x2 - Math.cos(ang - 0.42) * 10, y2 - Math.sin(ang - 0.42) * 10]],
        CYAN, 2);
      pline(c, [[x2, y2],
        [x2 - Math.cos(ang + 0.42) * 10, y2 - Math.sin(ang + 0.42) * 10]],
        CYAN, 2);
    }
  }
  // DOF obstacles (app/data-obstacles.js, FAA Digital Obstacle File
  // public domain, >=200 ft AGL [legacy App. B]): caret symbol,
  // larger at >=1000 ft AGL, rays when lighted [App. F Table F-1].
  // Colour by top vs altitude; the gray/safe tier never draws
  // (legacy OBSTACLE setup feature unmodelled). Detail All/3 and
  // the legacy 50 NM nav-map range gate; the legacy TERRAIN-layer
  // gate has no proven Perspective+ equivalent, so Detail is the
  // declutter control here [candidate].
  if ((detail === "All" || detail === "3") && rangeNm <= 50 &&
      typeof OBSTACLES !== "undefined" && OBSTACLES.length) {
    for (let i = 0; i < OBSTACLES.length; i += 5) {
      const lat = OBSTACLES[i] / 10000, lon = OBSTACLES[i + 1] / 10000;
      if (lon < vb[0] || lon > vb[2] || lat < vb[1] || lat > vb[3]) continue;
      const agl = OBSTACLES[i + 2], amsl = OBSTACLES[i + 3];
      const lit = OBSTACLES[i + 4];
      const col = perspObstacleColor(amsl);
      if (col === "#A0A0A0") continue;
      const [px, py] = P(lat, lon);
      if (px < x0 - 14 || px > x1 + 14 || py < y0 - 14 || py > y1 + 14) continue;
      const h = agl >= 1000 ? 13 : 9, w = h * 0.65;
      for (const [cc, lw] of [["#000", 3.5], [col, 2]]) {
        c.strokeStyle = cc; c.lineWidth = lw; c.beginPath();
        c.moveTo(px - w, py + h / 2); c.lineTo(px, py - h / 2);
        c.lineTo(px + w, py + h / 2); c.stroke();
        if (lit) for (const dx of [-0.7, 0, 0.7]) { c.beginPath();
          c.moveTo(px + dx * 4, py - h / 2 - 1.5);
          c.lineTo(px + dx * 6, py - h / 2 - 4.5); c.stroke(); }
      }
    }
  }
  // Waypoint symbology by declutter level. Airport symbols are
  // size-class range-gated [legacy Table 5-2: 250/150/50]; route
  // waypoints always draw. A non-route intersection sitting on an
  // airport/route symbol is suppressed [legacy declutter].
  const kinds = detail === "All" ? ["APT", "VOR", "NDB", "FIX"] :
    detail === "3" ? ["APT", "VOR", "NDB", "FIX"] :
    detail === "2" ? ["APT", "VOR"] : ["APT"];
  const labelKinds = detail === "All" ? ["APT", "VOR", "NDB", "FIX"] :
    detail === "3" ? ["APT", "VOR", "NDB"] :
    detail === "2" ? ["APT", "VOR"] : [];
  const maxFix = detail === "All" ? 130 : 70;
  let fixCount = 0;
  const inView = [];
  d.wpts.concat(S.userWpts).forEach(w => {
    if (!kinds.includes(w.kind) && !routeIds.includes(w.id)) return;
    const [e, n] = perspOffsetNm(w.lat, w.lon);
    if (Math.abs(e - m.panE) > viewNm || Math.abs(n - m.panN) > viewNm) return;
    inView.push(w); });
  inView.sort((a, b) => distNm(m, a) - distNm(m, b));
  const aptPts = inView
    .filter(w => w.kind === "APT" || routeIds.includes(w.id))
    .map(w => P(w.lat, w.lon));
  const syms = [], labs = [];
  inView.forEach(w => {
    const inRoute = routeIds.includes(w.id);
    if (!inRoute && (w.kind === "FIX" || w.kind === "NDB") &&
        rangeNm > 15) return; // INT/NDB range [legacy Table 5-2]
    if (!inRoute && w.kind === "VOR" && rangeNm > 150) return;
    if (w.kind === "APT" && !inRoute &&
        rangeNm > PERSP_APT_RANGE[perspAptSizeClass(w)]) return;
    const [px, py] = P(w.lat, w.lon);
    // VOR compass rose [legacy: range 2-80 NM, not for DME-only].
    if (w.kind === "VOR" && w.sub !== "DME" &&
        (detail === "All" || detail === "3") &&
        rangeNm >= 2 && rangeNm <= 80 &&
        px > x0 - 160 && px < x1 + 160 && py > y0 - 160 && py < y1 + 160)
      drawPerspVorRose(c, px, py, mapUp, Math.round(0.22 * (y1 - y0)));
    if (px < x0 - 20 || px > x1 + 20 || py < y0 - 20 || py > y1 + 20) return;
    if (w.kind === "FIX" && !inRoute) {
      if (aptPts.some(([ax, ay]) => Math.hypot(ax - px, ay - py) < 14)) return;
      if (++fixCount > maxFix) return;
    }
    const r = drawPerspMapSymbol(c, w, px, py, mapUp);
    syms.push({ w, x: px, y: py, r });
    if (opts.labels !== false &&
        (labelKinds.includes(w.kind) || inRoute))
      labs.push({ w, x: px, y: py, size: w.kind === "FIX" ? 11 : 13 });
  });
  // XM METAR flags above the airport symbols [legacy Fig 6-25/27].
  if (wx && opts.wx !== false && (S.mapOpts.METAR || opts.metar) &&
      !wxExpired("METAR")) { // expired products are removed [legacy guide p. 291]
    for (const id in (wx.metars || {})) {
      if (!wxMetar(id)) continue; // nor a station whose own report has expired
      const w = perspWpt(id); if (!w) continue;
      const [px, py] = P(w.lat, w.lon);
      if (px < x0 + 8 || px > x1 - 16 || py < y0 + 16 || py > y1 - 8) continue;
      drawPerspMetarFlag(c, px + 9, py - 6, wx.metars[id].cat || "UNKNOWN");
      labelObstacles.push([px + 9, py - 19, px + 20, py - 6]);
    }
  }
  // Decluttered waypoint labels around the ownship obstacle.
  if (opts.labels !== false) {
    const [ox, oy] = P(m.lat, m.lon);
    perspPlaceLabels(c, labs, syms,
      [[ox - 12, oy - 16, ox + 12, oy + 16], ...labelObstacles],
      [x0, y0, x1, y1], routeIds);
  }
  // Airspace shelf labels last, above airport markers [legacy].
  const hund = v => v == null ? "" : v === 0 ? "SFC" :
    String(Math.round(v / 100));
  for (const { x, y, cls, id, ceil, floor, col } of pendingAirspace) {
    if (cls === "B" || cls === "C") {
      mtxt(c, hund(ceil), x + 1, y - 6, 12, "#000", "center");
      mtxt(c, hund(ceil), x, y - 7, 12, col, "center");
      pline(c, [[x - 11, y + 1], [x + 11, y + 1]], col, 1);
      mtxt(c, hund(floor), x + 1, y + 10, 12, "#000", "center");
      mtxt(c, hund(floor), x, y + 9, 12, col, "center");
    } else if (cls === "D") { // plain bold ceiling, no brackets
      mtxt(c, hund(ceil), x + 1, y + 1, 12, "#000", "center",
           undefined, { halo: true });
      mtxt(c, hund(ceil), x, y, 12, col, "center",
           undefined, { halo: true });
    } else {
      mtxt(c, id.toUpperCase(), x + 1, y + 1, 12, "#000", "center");
      mtxt(c, id.toUpperCase(), x, y, 12, col, "center");
    }
  }
  // Traffic (demo targets, relative) when enabled.
  if ((S.mapOpts.Traffic || opts.traffic) && opts.traffic !== false) {
    m.traffic.forEach(t => {
      let e = t.dx - m.panE, n = t.dy - m.panN;
      const rx = e * cosR - n * sinR, ry = e * sinR + n * cosR;
      const tx = cx + rx * scale, ty = cy - ry * scale;
      if (tx < x0 || tx > x1 || ty < y0 || ty > y1) return;
      drawSym(c, "traffic", tx, ty, 20, 20,
        { rotate: (t.dh - mapUp) * Math.PI / 180 });
      const rel = Math.round((t.alt - m.alt) / 100);
      mtxt(c, (rel > 0 ? "+" : "") + String(rel).padStart(2, "0") +
        (t.vs > 200 ? "↑" : t.vs < -200 ? "↓" : ""), tx + 12, ty, 12, "#fff");
    });
  }
  c.restore();
  return true;
}
// A product's source and age: live, SAMPLE offline, N/A when its
// source can't be read while others can.
function wxProdLines(prod) {
  const key = prod === "XM LTNG" ? "LTNG" : prod.toUpperCase();
  const wx = perspData().wx, live = wx && wx.live[key];
  if (!wx || wxNA(key)) return [["Source", "N/A"], ["Age", "--"]];
  return [["Source", live ? "LIVE " + live.src : "SAMPLE"],
    ["Age", wxExpired(key) ? "--" // dashes once expired [legacy guide p. 291]
      : key + "-" + String(Math.floor(wxAgeMin(key))).padStart(2, "0")]];
}
function dataAttribution() {
  const d = perspData();
  if (!perspHasData()) return "FAA data not loaded";
  const wx = d.wx;
  const wxLab = wx && wx.source === "LIVE" ? "WX LIVE" : "WX SAMPLE";
  return "FAA " + (d.meta ? d.meta.cycle : "?") + " · " + wxLab;
}
// Declutter density by Detail level (All/3/2/1): fraction of
// obstacle/label symbology drawn. Styling measured slice 13 vs
// native crops: land median #6b7e21, obstacle-red coverage was
// 2-4x native (stars too large), airspace blue under-drawn.
function detailDensity() {
  return { All: 1, "3": 0.7, "2": 0.45, "1": 0.25 }[S.detail] ?? 1;
}
function mapBase(c, x0, x1, labels) {
  const dens = detailDensity();
  prect(c, x0, 43, x1 - x0, 526, "#6b7e21");
  // Live pan/range: ground symbology shifts opposite ownship
  // travel + pan offset at the selected range scale (wrapped
  // modulo 360px so the placeholder symbology never empties;
  // zero at the captured ground state).
  const wrapOff = v => ((v + 180) % 360 + 360) % 360 - 180;
  const [ox, oy] = mapOffsetPx(150 / S.sim.rangeNm);
  c.save(); c.beginPath(); c.rect(x0, 43, x1 - x0, 526); c.clip();
  c.translate(wrapOff(ox), wrapOff(oy));
  // subtle land variation patches (original)
  c.fillStyle = "rgba(85,105,35,.25)";
  [[0.1,90,0.35,180],[0.55,60,0.3,150],[0.2,380,0.4,160],[0.65,400,0.3,140]].forEach(([fx,y,fw,h]) =>
    c.fillRect(x0 + (x1 - x0) * fx, y, (x1 - x0) * fw, h));
  c.strokeStyle = "#2470d8"; c.lineWidth = 3;
  c.beginPath(); c.moveTo(x0, 190); c.quadraticCurveTo((x0 + x1) / 2, 90, x1, 210); c.stroke();
  c.setLineDash([5, 5]); c.lineWidth = 3;
  c.beginPath(); c.arc(x0 + (x1 - x0) * 0.42, 390, (x1 - x0) * 0.30, 0, 7); c.stroke();
  c.beginPath(); c.arc(x0 + (x1 - x0) * 0.74, 370, (x1 - x0) * 0.27, 0, 7); c.stroke();
  c.setLineDash([]);
  [[0.15,500,0.5,270],[0.3,560,0.72,300],[0.05,330,0.45,180],[0.6,560,0.85,320]].forEach(([a,b,cc,d]) =>
    pline(c, [[x0 + (x1 - x0) * a, b], [x0 + (x1 - x0) * cc, d]], "rgba(60,60,40,.55)", 1.2));
  // obstacle stars + fix triangles at capture density (original symbology)
  const obst = (x, y, s) =>
    drawSym(c, "obstacle", x, y, s * 2.5, s * 2.5, { tint: "#aa0000" });
  [[0.16,110],[0.30,150],[0.44,105],[0.58,140],[0.70,115],[0.84,160],[0.24,230],[0.40,260],
   [0.56,220],[0.68,280],[0.80,240],[0.92,300],[0.18,360],[0.34,420],[0.52,350],[0.64,430],
   [0.78,380],[0.90,450],[0.28,500],[0.46,520],[0.72,510],[0.12,450]]
    .filter((_, i) => i / 22 < dens).forEach(([fx, y]) =>
    obst(x0 + (x1 - x0) * fx, y, 7));
  [[0.35,210],[0.62,235],[0.45,340],[0.78,480],[0.22,300],[0.88,200]].forEach(([fx, y]) =>
    drawSym(c, "fixTri", x0 + (x1 - x0) * fx, y, 21, 21,
      { tint: "#35b6c9" }));
  if (labels) labels.filter((_, i) => i / labels.length < dens || dens === 1)
    .forEach(([t, fx, y]) => mtxt(c, t, x0 + (x1 - x0) * fx, y, 14, "#222", "center"));
  // Native magenta coverage ~0.05% is the course/route line; its
  // path is data-dependent, not drawn as fixed symbology here.
  c.restore();
}
function mapChrome(c, x0, north) {
  prect(c, x0 + 3, 46, north ? 76 : 62, 18, "#000");
  mtxt(c, north ? "NORTH UP" : "HDG UP", x0 + (north ? 41 : 34), 55, 13, CYAN, "center");
  const nx = x0 + 28, ny = 68;
  drawSym(c, "northArrow", nx, ny + 20, 36, 44);
  mtxt(c, "N", nx, ny + 24, 14, "#000", "center");
}
function cellBox(c, x0, y0) {
  prect(c, x0, y0, 112, 82, "#000", "#666");
  mtxt(c, "⚡ CELL", x0 + 8, y0 + 13, 14, "#fff");
  mtxt(c, "Rate 0", x0 + 104, y0 + 30, 14, "#fff", "right");
  pline(c, [[x0, y0 + 40], [x0 + 112, y0 + 40]], "#555", 1);
  mtxt(c, "FIS-B", x0 + 8, y0 + 52, 13, "#fff");
  mtxt(c, "N/A", x0 + 104, y0 + 52, 13, "#fff", "right");
  mtxt(c, "TFR", x0 + 8, y0 + 72, 13, "#fff");
  mtxt(c, "N/A", x0 + 104, y0 + 72, 13, "#fff", "right");
}
function rangeArc(c, cx, cy, r) {
  c.strokeStyle = "#fff"; c.lineWidth = 2;
  c.beginPath(); c.arc(cx, cy, r, Math.PI * 1.14, Math.PI * 1.86); c.stroke();
  mtxt(c, "330", cx - r * 0.72, cy - r * 0.78, 15, "#000", "center");
  mtxt(c, "360", cx, cy - r - 8, 15, "#000", "center");
  mtxt(c, "030", cx + r * 0.72, cy - r * 0.78, 15, "#000", "center");
  mtxt(c, "300", cx - r * 0.98, cy - r * 0.42, 14, "#000", "center");
}
function drawNavMap(c) {
  if (perspInCoverage()) {
    const scale = 150 / S.sim.rangeNm;
    drawRealMap(c, 470, 400, scale, [122, 43, 840, 569], {});
    mapChrome(c, 122); cellBox(c, 720, 50);
    rangeArc(c, 470, 400, 150);
    prect(c, 286, 262, 52, 36, "#000", CYAN);
    mtxt(c, "AUTO", 312, 273, 13, CYAN, "center");
    mtxt(c, S.sim.rangeNm + "NM", 312, 289, 15, "#fff", "center");
    if (S.sim.mapPan) mtxt(c, "PAN", 470, 70, 16, CYAN, "center");
    c.save(); c.translate(470 - S.sim.panE * scale, 400 + S.sim.panN * scale);
    ownship(c, 0, 0, 19); c.restore();
    if (S.mapOpts.TER) mtxt(c, "REL TER (candidate — no terrain data)",
      620, 140, 13, "#fff", "center");
    if (S.mapOpts.AWY) mtxt(c, "AWY (candidate — no airway data in subset)",
      640, 260, 13, "#2470d8", "center");
    if (S.mapOpts.Inset) { prect(c, 610, 400, 220, 150, "#111", "#666");
      drawRealMap(c, 720, 475, 55 / S.sim.rangeNm, [610, 400, 830, 550],
        { labels: false, traffic: false });
      mtxt(c, "INSET (candidate)", 720, 420, 13, CYAN, "center"); }
    if (S.mapOpts.Legend) { prect(c, 140, 400, 250, 150, "#000", "#666");
      ["Legend (candidate layout)", "Airport blue/purple, runway bar",
       "VOR subtype + rose", "NDB ellipses", "Fix △ cyan, METAR flag", dataAttribution()]
        .forEach((t, i) => mtxt(c, t, 154, 424 + i * 26, 14, "#ddd")); }
    prect(c, 122, 546, 330, 22, "rgba(0,0,0,.75)");
    mtxt(c, dataAttribution() + " · Detail " + S.detail, 130, 557, 13, "#ddd");
    return;
  }
  mapBase(c, 122, 840, [["DESOT",0.36,62],["VPBSP",0.48,62],["AYOBU",0.66,66],
    ["OGUCO",0.30,118],["ZODPU",0.52,128],["MIFEV",0.70,122],["EUDORA",0.24,215],
    ["YETUK",0.42,228],["LENEXA",0.74,205],["CBLUM",0.68,252],["DIBDE",0.34,312],
    ["OLATH",0.60,292],["KOJC",0.72,322],["ORAVE",0.38,428],["ZIXAT",0.50,415],
    ["SPRNT",0.44,492],["SKINI",0.56,492],["RUGBB",0.18,108],["UTUS",0.08,165],
    ["VPDSO",0.38,175],["EXIBY",0.60,100],["CYPRE",0.72,108],["FALOV",0.84,150],
    ["ZADGU",0.86,268],["WETZL",0.80,340],["K34",0.44,378],["435",0.92,268],
    ["35",0.52,398],["169",0.58,388],["10",0.28,222],["7",0.56,300]]);
  mapChrome(c, 122); cellBox(c, 720, 50);
  rangeArc(c, 470, 400, 150);
  prect(c, 286, 262, 52, 36, "#000", CYAN);
  mtxt(c, "AUTO", 312, 273, 13, CYAN, "center");
  mtxt(c, S.sim.rangeNm + "NM", 312, 289, 15, "#fff", "center");
  const msc = 150 / S.sim.rangeNm;
  const panX = -S.sim.panE * msc, panY = S.sim.panN * msc;
  if (S.sim.mapPan) mtxt(c, "PAN", 470, 70, 16, CYAN, "center");
  if (S.sim.dto) {
    const ex = 470 + Math.sin(S.sim.crs * Math.PI / 180) * 5 * msc + panX;
    const ey = 400 - Math.cos(S.sim.crs * Math.PI / 180) * 5 * msc + panY;
    pline(c, [[470, 400], [ex, ey]], MAG, 3);
    mtxt(c, S.sim.dto, ex + 4, ey - 4, 15, MAG);
  }
  if (S.mapOpts.Traffic) S.sim.traffic.forEach(t => {
    const tx = 470 + t.dx * msc + panX, ty = 400 - t.dy * msc + panY;
    if (tx < 130 || tx > 832 || ty < 52 || ty > 560) return;
    drawSym(c, "traffic", tx, ty, 20, 20,
      { rotate: t.dh * Math.PI / 180 });
    const rel = Math.round((t.alt - S.sim.alt) / 100);
    mtxt(c, (rel > 0 ? "+" : "") + String(rel).padStart(2, "0") +
      (t.vs > 200 ? "↑" : t.vs < -200 ? "↓" : ""), tx + 12, ty, 12, "#fff");
  });
  c.save(); c.translate(470, 400); c.rotate(S.sim.hdg * Math.PI / 180);
  ownship(c, 0, 0, 19); c.restore();
  // Origin airport moves opposite ownship travel (+ pan).
  const kx = clamp(510 - S.sim.posE * msc + panX, 160, 800);
  const ky = clamp(379 + S.sim.posN * msc + panY, 70, 540);
  prect(c, kx - 28, ky - 11, 56, 22, "#fff", "#333");
  mtxt(c, "KIXD", kx, ky, 17, "#000", "center");
  mtxt(c, "⚡", 822, 552, 18, "#fff", "center");
  // Slice 25 Map Opt overlays (manual labels, candidate styling;
  // placeholder symbology, not chart/weather data).
  if (S.mapOpts.TER) { c.fillStyle = "rgba(200,60,30,.22)";
    c.beginPath(); c.ellipse(620, 210, 150, 80, 0.3, 0, 7); c.fill();
    mtxt(c, "REL TER (candidate)", 620, 140, 13, "#fff", "center"); }
  if (S.mapOpts.NEXRAD) { c.fillStyle = "rgba(30,160,60,.40)";
    c.beginPath(); c.ellipse(560, 260, 160, 75, 0.4, 0, 7); c.fill();
    mtxt(c, "NEXRAD (candidate)", 560, 190, 13, "#fff", "center"); }
  if (S.mapOpts.AWY) { pline(c, [[180, 520], [470, 400], [760, 180]], "#2470d8", 2.5);
    mtxt(c, "AWY (candidate)", 640, 260, 13, "#2470d8", "center"); }
  if (S.mapOpts.STRMSCP) { mtxt(c, "✦ ✦ STRMSCP (candidate)", 300, 150, 14, "#0ff", "center"); }
  if (S.mapOpts.METAR) { mtxt(c, "KIXD METAR ?", 700, 470, 14, "#fff", "center");
    mtxt(c, "KOJC METAR ?", 300, 470, 14, "#fff", "center"); }
  if (S.mapOpts.Inset) { prect(c, 610, 400, 220, 150, "#111", "#666");
    mtxt(c, "INSET (candidate)", 720, 420, 13, CYAN, "center"); }
  if (S.mapOpts.Legend) { prect(c, 140, 400, 210, 150, "#000", "#666");
    ["Legend (candidate)", "Airport ◆", "Fix △", "Obstacle ✦", "Airspace —"]
      .forEach((t, i) => mtxt(c, t, 154, 424 + i * 26, 14, "#ddd")); }
  if (perspHasData()) { prect(c, 122, 546, 430, 22, "rgba(0,0,0,.75)");
    mtxt(c, "Captured KIXD depiction — FAA data is KCDW-region; " +
      "use “FAA data area” control", 130, 557, 13, "#fa8"); }
}

// Slice 26 real WPT/NRST panels (candidate layout, real values).
const fmtLatLon = w => {
  const la = Math.abs(w.lat), lo = Math.abs(w.lon);
  const f = (v, d) => Math.floor(v) + "°" +
    ((v % 1) * 60).toFixed(2).padStart(5, "0") + "'";
  return [(w.lat >= 0 ? "N " : "S ") + f(la), (w.lon >= 0 ? "E" : "W") + f(lo)];
};
function drawWptReal(c, apt) {
  // Map pane centred on the selected airport (ownship may be off).
  const saveLat = S.sim.lat, saveLon = S.sim.lon;
  const keepPan = [S.sim.panE, S.sim.panN];
  S.sim.lat = apt.lat; S.sim.lon = apt.lon; S.sim.panE = 0; S.sim.panN = 0;
  drawRealMap(c, 367, 306, 150 / Math.min(S.sim.rangeNm, 15),
    [122, 43, 612, 569], { northUp: true });
  S.sim.lat = saveLat; S.sim.lon = saveLon;
  [S.sim.panE, S.sim.panN] = keepPan;
  mapChrome(c, 122, true); cellBox(c, 496, 50);
  ownship(c, 367 + (perspOffsetNm(saveLat, saveLon)[0]) *
    150 / Math.min(S.sim.rangeNm, 15),
    306 - perspOffsetNm(saveLat, saveLon)[1] *
    150 / Math.min(S.sim.rangeNm, 15), 15);
  nPanel(c, 613, 62, 833, 243, "Airport");
  mtxt(c, apt.id, 624, 86, 20, CYAN);
  mtxt(c, apt.towered ? "◆  Towered" : "◆  Non-towered", 740, 86, 16, "#fff");
  mtxt(c, (apt.name || "").slice(0, 26), 624, 112, 17, CYAN, "left", undefined, { maxW: 200 });
  const [la, lo] = fmtLatLon(apt);
  mtxt(c, la, 624, 140, 17, "#fff");
  mtxt(c, apt.elev !== undefined ? apt.elev + "FT" : "----FT", 822, 140, 17, "#fff", "right");
  mtxt(c, lo, 624, 166, 17, "#fff");
  const o = { lat: S.sim.lat, lon: S.sim.lon };
  mtxt(c, ang3(brgTo(o, apt)) + "  " +
    distNm(o, apt).toFixed(1) + "NM", 624, 192, 17, "#fff");
  mtxt(c, dataAttribution(), 624, 218, 13, "#fa8");
  mtxt(c, "layout candidate", 624, 236, 12, "#fa8");
  nPanel(c, 613, 252, 833, 347, "Runways");
  mtxt(c, apt.rwy || "----", 624, 282, 18, CYAN);
  mtxt(c, "surface/lights ?", 624, 308, 15, "#ddd");
  if (apt.freq) { prect(c, 748, 318, 74, 21, "#111", "#666");
    mtxt(c, (+apt.freq).toFixed(3), 785, 329, 15, "#fff", "center"); }
  nPanel(c, 613, 356, 833, 562, "Frequencies");
  const lines = perspFreqRows(apt)
    .map(([a, b]) => [a.slice(0, 22), (+b).toFixed(3)]);
  if (!lines.length) lines.push(["No frequency data", ""]);
  lines.slice(0, 8).forEach(([a, b], i) => {
    const y = 382 + i * 24;
    mtxt(c, a, 624, y, 15, "#fff");
    if (b) mtxt(c, b, 822, y, 15, CYAN, "right"); });
}
function nrstRows(kind) {
  if (kind === "FREQ") {
    return perspNearest("APT", 12).filter(w => w.freq).slice(0, 8)
      .map(w => ({ id: w.id, name: w.name, dist: w.dist, brg: w.brg,
                   freq: w.freq, freqs: w.freqs, kind: "APT" }));
  }
  if (kind === "AIRSPACE") {
    const d = perspData(); if (!d.map) return [];
    const o = { lat: S.sim.lat, lon: S.sim.lon };
    return d.map.airspace.map(a => {
      let best = 1e9, bp = null;
      a.areas.forEach(ar => {
        for (let i = 0; i < ar.r.length; i += 2) {
          const pt = { lat: ar.r[i + 1], lon: ar.r[i] };
          const dd = distNm(o, pt);
          if (dd < best) { best = dd; bp = pt; } } });
      return { id: a.id, name: a.name + " Class " + a.cls,
               dist: best, brg: bp ? Math.round(brgTo(o, bp)) : 0,
               kind: "AIRSPACE", cls: a.cls,
               floor: Math.min(...a.areas.map(x => x.f)),
               ceil: Math.max(...a.areas.map(x => x.c)) };
    }).sort((x, y) => x.dist - y.dist).slice(0, 8);
  }
  return perspNearest(kind, 8);
}
function drawNrstReal(c, kind, title) {
  drawRealMap(c, 367, 306, 150 / S.sim.rangeNm, [122, 43, 612, 569],
    { northUp: true });
  mapChrome(c, 122, true); cellBox(c, 496, 50);
  rangeArc(c, 367, 306, 150);
  ownship(c, 367, 306, 17);
  const rows = nrstRows(kind);
  S.nrstSel = clamp(S.nrstSel, 0, Math.max(0, rows.length - 1));
  nPanel(c, 613, 52, 833, 300, title);
  if (!rows.length) mtxt(c, "None in FAA subset", 624, 90, 16, "#fa8");
  rows.forEach((w, i) => {
    const y = 80 + i * 27;
    if (i === S.nrstSel) prect(c, 618, y - 12, 210, 24, "rgba(0,240,241,.18)");
    if (i === S.nrstSel) mtxt(c, "➔", 620, y, 15, "#fff");
    mtxt(c, w.id, 642, y, 17, CYAN);
    mtxt(c, ang3(w.brg), 748, y, 16, "#fff", "center");
    mtxt(c, w.dist.toFixed(1) + "NM", 826, y, 16, "#fff", "right"); });
  const sel = rows[S.nrstSel];
  nPanel(c, 613, 310, 833, 562, "Information");
  if (sel) {
    const w = perspWpt(sel.id) || sel;
    const lines = [[sel.id + "  " + (sel.name || ""), ""],
      ["BRG/DIS", ang3(sel.brg) + " " +
        sel.dist.toFixed(1) + "NM"]];
    if (w.elev !== undefined) lines.push(["Elevation", w.elev + "FT"]);
    if (w.rwy) lines.push(["Runway", w.rwy]);
    if (sel.kind === "NDB" && (sel.freq || w.freq))
      lines.push(["Freq", String(sel.freq || w.freq) + " kHz"]);
    else perspFreqRows(w).slice(0, 5)
      .forEach(([a, b]) => lines.push([a, (+b).toFixed(3)]));
    if (sel.kind === "AIRSPACE")
      lines.push(["Floor/Ceil", sel.floor + "/" + sel.ceil + "FT"]);
    if (w.lat !== undefined) { const [la, lo] = fmtLatLon(w);
      lines.push(["Lat", la], ["Lon", lo]); }
    const wx = perspData().wx;
    if (wx && wx.metars && wx.metars[sel.id])
      lines.push(["METAR", wx.metars[sel.id].cat + " " +
        (wx.live.METAR ? "LIVE" : "SAMPLE")]);
    perspProcs(sel.id, "APR").slice(0, 3)
      .forEach(pr => lines.push(["APR", pr.name.slice(0, 24)]));
    lines.slice(0, 9).forEach(([a, b], i) => {
      const y = 338 + i * 25;
      mtxt(c, a.slice(0, 28), 624, y, 15, "#ddd");
      if (b) mtxt(c, b, 826, y, 15, CYAN, "right"); });
  }
  mtxt(c, dataAttribution(), 624, 548, 12, "#fa8");
}
function drawWPT(c) {
  if (perspInCoverage() || S.wptSel) {
    const apt = perspWpt(S.wptSel) ||
      perspNearest("APT", 1)[0] || null;
    if (apt && apt.kind === "APT") { drawWptReal(c, apt); return; }
  }
  prect(c, 122, 43, 490, 526, "#738421");
  mapChrome(c, 122, true);
  // Airport diagram simplified original: 18-36 vertical, 04-22 diagonal
  const cx = 365, cy = 310;
  c.strokeStyle = "#fff"; c.lineWidth = 2;
  c.beginPath(); c.arc(cx, cy, 122, 0, 7); c.stroke();
  const rwy = (x0, y0, x1, y1, w) => { pline(c, [[x0, y0], [x1, y1]], "#c8c8c8", w);
    c.setLineDash([12, 10]); pline(c, [[x0, y0], [x1, y1]], "#888", 2.5); c.setLineDash([]); };
  // taxiway/building blocks (original)
  c.fillStyle = "#555";
  [[300,120,60,26],[395,120,70,30],[300,190,34,44],[420,200,40,24],[310,420,36,30]].forEach(([x,y,w,h]) => c.fillRect(x,y,w,h));
  rwy(365, 105, 365, 515, 20); rwy(285, 375, 470, 195, 17);
  [["18",365,118],["36",365,502],["04",292,368],["22",462,202]].forEach(([t,x,y]) => {
    prect(c, x - 17, y - 11, 34, 22, "#fff", "#36c");
    mtxt(c, t, x, y, 16, "#124", "center"); });
  [["A",330,150],["B",395,160],["L",390,118],["H",345,240],["A",345,300],["F",320,340],["AA",330,445]]
    .forEach(([t,x,y]) => { prect(c, x - 11, y - 10, 22, 20, "#345", "#fff");
      mtxt(c, t, x, y, 13, "#fff", "center"); });
  prect(c, 268, 232, 58, 21, "#000", CYAN);
  mtxt(c, "2500FT", 297, 243, 15, CYAN, "center");
  mtxt(c, "FIRE STATION", 262, 410, 12, "#fff", "center");
  prect(c, cx - 27, cy - 34, 54, 21, "#fff", "#333");
  mtxt(c, "KIXD", cx, cy - 23, 16, "#000", "center");
  ownship(c, cx + 12, cy - 2, 15);
  cellBox(c, 496, 50);
  nPanel(c, 613, 62, 833, 243, "Airport");
  mtxt(c, "KIXD", 624, 86, 20, CYAN);
  mtxt(c, "◆  Public", 740, 86, 18, "#fff");
  mtxt(c, "New Century Aircenter", 624, 112, 18, CYAN);
  mtxt(c, "Olathe KS", 624, 138, 18, CYAN);
  mtxt(c, "N CEN USA", 624, 168, 17, "#fff");
  mtxt(c, "1087FT", 822, 168, 17, "#fff", "right");
  mtxt(c, "N  38°49.85'", 624, 194, 17, "#fff");
  mtxt(c, "AVGAS", 822, 194, 15, "#fff", "right");
  mtxt(c, "W094°53.42'", 624, 218, 17, "#fff");
  mtxt(c, "JET", 822, 218, 15, "#fff", "right");
  mtxt(c, "UTC-6", 624, 238, 16, "#fff");
  nPanel(c, 613, 252, 833, 347, "Runways");
  mtxt(c, "◀ 04–22 ▶", 624, 276, 19, CYAN);
  mtxt(c, "5132FT  x  100FT", 640, 302, 17, "#fff");
  mtxt(c, "Hard Surface", 640, 326, 17, "#fff");
  mtxt(c, "Lights", 640, 346, 16, "#fff");
  prect(c, 748, 332, 74, 21, "#111", "#666");
  mtxt(c, "133.000", 785, 343, 15, "#fff", "center");
  nPanel(c, 613, 356, 833, 562, "Frequencies");
  [["ASOS","135.325",0],["GROUND","124.300",1],["TOWER","133.000",1],
   ["UNICOM","122.950",0],["DEPARTURE","118.900",0],["APPROACH","118.900",0],["ILS 36","110.900",0]]
   .forEach(([lab, f, cy2], i) => { const y = 382 + i * 26;
     mtxt(c, lab, 624, y, 17, cy2 ? CYAN : "#fff");
     if (i === 0) mtxt(c, "RX", 740, y, 13, "#ccc", "right");
     if (cy2) mtxt(c, "ⓘ", 742, y, 14, "#fff", "center");
     prect(c, 752, y - 11, 70, 22, "#111", "#666");
     mtxt(c, f, 787, y, 15, "#fff", "center"); });
}
function drawAirportSub(c) {
  // Slice 25 Airport Info subpages Chart/DP/STAR/APR/WX: manual
  // labels (pp173-192), candidate panel over the right columns,
  // values "?" until captured. Info/1 is the captured default.
  if (["Info", "1"].includes(S.airportSub)) return;
  const aptId = S.wptSel ||
    (perspInCoverage() ? (perspNearest("APT", 1)[0] || {}).id : null);
  let lines = null;
  if (aptId && perspHasData()) {
    const wx = perspData().wx;
    if (S.airportSub === "Chart")
      lines = perspCharts(aptId).slice(0, 9)
        .map(ch => [ch.tab + " " + ch.name.slice(0, 20), ch.pdf]);
    else if (S.airportSub === "DP")
      lines = perspProcs(aptId, "DEP")
        .map(pr => [pr.name.slice(0, 24), "RW" + (pr.rwy || "__")]);
    else if (S.airportSub === "STAR")
      lines = perspProcs(aptId, "ARR")
        .map(pr => [pr.name.slice(0, 24), "RW" + (pr.rwy || "__")]);
    else if (S.airportSub === "APR")
      lines = perspProcs(aptId, "APR")
        .map(pr => [pr.name.slice(0, 24), pr.freq || "GPS"]);
    else if (S.airportSub === "WX") {
      lines = [];
      const met = wx && wx.metars[aptId];
      lines.push(["METAR " + (wx && wx.live.METAR ? "LIVE" : "SAMPLE"),
        met ? met.cat : "none"]);
      if (met && met.raw) lines.push([met.raw.slice(0, 34), ""]);
      lines.push(["TAF", wx && wx.tafs[aptId] ? "available" : "none"]);
      if (wx && wx.tafs[aptId]) lines.push([wx.tafs[aptId].slice(0, 34), ""]);
      const wa = typeof windAloft === "function"
        ? windAloft(S.sim.lat, S.sim.lon, S.sim.alt) : null;
      lines.push(["Winds aloft", wa
        ? ang3(wa.dir) + "/" +
          Math.round(wa.kt) + "KT" : "----"]);
    }
    if (lines && !lines.length)
      lines = [["None in FAA subset for " + aptId, ""]];
  }
  if (!lines) lines = {
    Chart: ["Airport Diagram|?", "Chart Type|?", "Split Screen|?"],
    DP: ["Departure Procedures|?", "Transition|?"],
    STAR: ["Arrival Procedures|?", "Transition|?"],
    APR: ["Approach Procedures|?", "Minimums|?"],
    WX: ["METAR|?", "TAF|?", "Winds|?"],
  }[S.airportSub] || ["Subpage|?"];
  lines = lines.map(l => Array.isArray(l) ? l.join("|") : l);
  nPanel(c, 613, 62, 833, 562, "Airport " + S.airportSub + " (candidate)");
  lines.forEach((ln, i) => {
    const [a, b] = ln.split("|"), y = 100 + i * 30;
    mtxt(c, a, 627, y, 16, "#ddd", "left", undefined, { maxW: b ? 128 : 192 });
    if (b) mtxt(c, b, 819, y, 16, CYAN, "right");
  });
  mtxt(c, aptId && perspHasData() ? dataAttribution() +
    " · layout candidate" : "values ? — not captured", 723, 540, 13, "#fa8", "center");
}
function drawAuxWB(c) {
  prect(c, 122, 43, 718, 526, "#1f1f1f");
  nPanel(c, 142, 62, 542, 292, "Station vs Weight");
  const gx0 = 196, gx1 = 522, gy0 = 78, gy1 = 252;
  c.strokeStyle = "#2a2a2a"; c.lineWidth = 1;
  for (let i = 0; i <= 18; i++) { const x = gx0 + (gx1 - gx0) * i / 18; pline(c, [[x, gy0], [x, gy1]], "#2a2a2a", 1); }
  for (let i = 0; i <= 9; i++) { const y = gy0 + (gy1 - gy0) * i / 9; pline(c, [[gx0, y], [gx1, y]], "#2a2a2a", 1); }
  [3360,3200,3040,2880,2720,2560,2400,2240,2080,1920].forEach((v, i) =>
    mtxt(c, String(v), gx0 - 6, gy0 + (gy1 - gy0) * i / 9, 12, "#ccc", "right"));
  [134,136,138,140,142,144,146,148,150,152].forEach((v, i) =>
    mtxt(c, String(v), gx0 + (gx1 - gx0) * i / 9, gy1 + 12, 12, "#ccc", "center"));
  c.save(); c.translate(158, 165); c.rotate(-Math.PI / 2);
  mtxt(c, "Loaded Weight LB", 0, 0, 13, "#ccc", "center", null,
       { rotatedAt: [158, 165] }); c.restore();
  mtxt(c, "Loaded Station – Inches Aft of Datum", 360, 282, 13, "#ccc", "center");
  const env = [[0.14,0.94],[0.30,0.36],[0.44,0.14],[0.78,0.14],[0.78,0.94],[0.14,0.94]]
    .map(([fx, fy]) => [gx0 + (gx1 - gx0) * fx, gy0 + (gy1 - gy0) * fy]);
  pline(c, env, "#fff", 2);
  pline(c, [[gx0 + (gx1 - gx0) * 0.36, gy0 + (gy1 - gy0) * 0.92],
            [gx0 + (gx1 - gx0) * 0.48, gy0 + (gy1 - gy0) * 0.66]], GRN, 4);
  c.fillStyle = GRN; c.beginPath();
  const ax = gx0 + (gx1 - gx0) * 0.48, ay = gy0 + (gy1 - gy0) * 0.66;
  c.moveTo(ax + 12, ay - 6); c.lineTo(ax - 5, ay - 9); c.lineTo(ax - 2, ay + 9); c.closePath(); c.fill();
  mtxt(c, "Take Off ▶", 152, 308, 15, "#fff");
  mtxt(c, "Normal", 152, 326, 14, "#ccc"); mtxt(c, "Envelope □", 152, 342, 14, "#ccc");
  mtxt(c, "Landing ■", 322, 308, 15, "#fff");
  mtxt(c, "Fuel Burn", 322, 330, 14, "#fff");
  pline(c, [[322, 340], [368, 340]], YEL, 3);
  mtxt(c, "Current ◆", 462, 308, 15, "#fff");
  nPanel(c, 142, 356, 542, 482, "Aircraft Weight and Balance");
  [["Basic Empty Weight","2100LB","Takeoff Weight","2436LB"],
   ["Zero Fuel Weight","2100LB","Current Weight","2390LB"],
   ["Fuel on Board","290LB","Station","141.8IN"],
   ["Ramp Weight","2436LB","MAC","18.3%"],
   ["Taxi Fuel","0LB","",""]].forEach(([a,b,cc,d], i) => { const y = 378 + i * 24;
     mtxt(c, a, 152, y, 15, "#ddd"); mtxt(c, b, 322, y, 16, i === 4 ? CYAN : "#fff", "right");
     mtxt(c, cc, 338, y, 15, "#ddd"); mtxt(c, d, 532, y, 16, "#fff", "right"); });
  nPanel(c, 142, 492, 542, 562, "Estimated Weight");
  mtxt(c, "Est Landing Weight", 152, 516, 15, "#ddd");
  mtxt(c, "_____LB", 332, 516, 15, "#fff", "right");
  mtxt(c, "Fuel Reserves", 348, 516, 15, "#ddd");
  mtxt(c, "0LB", 532, 516, 17, CYAN, "right");
  mtxt(c, "Est Landing Fuel", 152, 542, 15, "#ddd");
  mtxt(c, "_____LB", 332, 542, 15, "#fff", "right");
  mtxt(c, "Excess Fuel", 348, 542, 15, "#ddd");
  mtxt(c, "_____LB", 532, 542, 15, "#fff", "right");
  nPanel(c, 554, 62, 818, 562, "Aircraft Load");
  // Fuselage/wing outline, original line drawing to measured extents
  c.strokeStyle = "#999"; c.lineWidth = 2; c.beginPath();
  c.moveTo(618, 92); c.quadraticCurveTo(686, 58, 754, 92);
  c.lineTo(760, 250); c.lineTo(818, 278); c.lineTo(818, 308); c.lineTo(748, 308);
  c.quadraticCurveTo(730, 450, 716, 556); c.lineTo(656, 556);
  c.quadraticCurveTo(642, 450, 624, 308); c.lineTo(554, 308); c.lineTo(554, 278);
  c.lineTo(612, 250); c.closePath(); c.stroke();
  c.beginPath(); c.ellipse(686, 130, 52, 62, 0, 0, 7); c.stroke();
  [["Pilot",588,168],["Copilot",692,168],["TKS Fluid",640,222],
   ["Pass M",640,268],["Pass L",588,312],["Pass R",692,312],
   ["Baggage",640,368]].forEach(([lab, x, y]) => {
     prect(c, x, y, 92, 42, "#000");
     mtxt(c, lab, x + 46, y + 13, 15, "#fff", "center");
     mtxt(c, "0LB", x + 46, y + 32, 17, CYAN, "center"); });
}
function drawFPL(c) {
  mapBase(c, 122, 482, [["DESOT",0.36,62],["VPBSP",0.55,62],["OGUCO",0.28,118],
    ["EXIBY",0.62,100],["EUDORA",0.20,215],["YETUK",0.42,228],["DIBDE",0.30,312],
    ["OLATH",0.72,292],["ORAVE",0.34,428],["ZIXAT",0.55,415],["SPRNT",0.44,492],["SKINI",0.62,492]]);
  if (perspInCoverage())
    drawRealMap(c, 302, 400, 128 / S.sim.rangeNm, [122, 43, 482, 569], {});
  mapChrome(c, 122); cellBox(c, 366, 50);
  rangeArc(c, 302, 400, 128);
  prect(c, 188, 262, 52, 36, "#000", CYAN);
  mtxt(c, "AUTO", 214, 273, 13, CYAN, "center");
  mtxt(c, S.sim.rangeNm + "NM", 214, 289, 15, "#fff", "center");
  ownship(c, 302, 400, 19);
  if (!perspInCoverage()) {
    prect(c, 314, 368, 56, 22, "#fff", "#333");
    mtxt(c, "KIXD", 342, 379, 17, "#000", "center"); }
  const fpx = S.fplView === "Narrow" ? 360 : 482;
  const isStandby = S.mfdPage === "Standby Flight Plan";
  const ids = isStandby ? S.nav.standby : S.nav.active;
  nPanel(c, fpx, 52, 833, 372,
    (isStandby ? "Standby Flight Plan" : "Active Flight Plan") +
    (S.fplView === "Narrow" ? " (Narrow candidate)" : ""));
  if (!ids.length && !perspInCoverage()) {
    mtxt(c, "KIXD / -------", 540, 76, 18, CYAN);
    ["DTK","DIS","ALT"].forEach((t, i) => mtxt(c, t, 680 + i * 62, 102, 15, "#ccc", "center"));
    pline(c, [[490, 118], [825, 118]], "#555", 1.5);
    mtxt(c, "Origin – KIXD – RW__", 500, 146, 19, CYAN);
    mtxt(c, "KIXD", 512, 182, 19, CYAN);
    mtxt(c, "Enroute", 500, 218, 19, CYAN);
    mtxt(c, "-------", 512, 254, 18, CYAN);
    mtxt(c, "Destination – ----- – RW__", 500, 290, 19, CYAN);
    c.strokeStyle = CYAN; c.lineWidth = 2; c.setLineDash([5, 4]);
    c.strokeRect(500, 306, 190, 24); c.setLineDash([]);
  } else {
    const legs = fplLegStats(ids);
    mtxt(c, (ids[0] || "-----") + " / " +
      (ids[ids.length - 1] || "-------"), fpx + 18, 76, 18, CYAN);
    ["DTK", "DIS", "ALT"].forEach((t, i) =>
      mtxt(c, t, 680 + i * 62, 102, 15, "#ccc", "center"));
    pline(c, [[fpx + 8, 118], [825, 118]], "#555", 1.5);
    if (!legs.length)
      mtxt(c, "No legs — New WPT / GCU entry", fpx + 18, 150, 16, "#fa8");
    legs.slice(0, 8).forEach((leg, i) => {
      const y = 146 + i * 27;
      if (S.nav.cursorOn && i === S.nav.cursor)
        prect(c, fpx + 8, y - 12, 825 - fpx - 8, 24, "rgba(0,240,241,.18)");
      if (!isStandby && i === S.nav.activeLeg)
        mtxt(c, "➔", fpx + 14, y, 16, MAG);
      mtxt(c, leg.id, fpx + 38, y, 18,
           !isStandby && i === S.nav.activeLeg ? MAG : CYAN);
      mtxt(c, leg.dtk === null ? "---°" :
        ang3(leg.dtk), 680, y, 16, "#fff", "center");
      mtxt(c, leg.dis === null ? "--.-" : leg.dis.toFixed(1),
        742, y, 16, "#fff", "center");
      mtxt(c, leg.alt ? leg.alt + "FT" : "-----", 804, y, 16, "#fff", "center");
      // Restriction depiction: underline at-or-above, overline
      // at-or-below, both between/at [chart convention, legacy].
      if (leg.alt && leg.altDesc !== null) {
        const tw = String(leg.alt + "FT").length * 9;
        if (["+", "B", ""].includes(leg.altDesc))
          pline(c, [[804 - tw / 2, y + 10], [804 + tw / 2, y + 10]], "#fff", 2);
        if (["-", "B", ""].includes(leg.altDesc))
          pline(c, [[804 - tw / 2, y - 10], [804 + tw / 2, y - 10]], "#fff", 2);
      }
    });
    const proc = S.nav.proc.APR;
    if (proc && !isStandby)
      mtxt(c, "APR " + proc.name.slice(0, 30) +
        (S.nav.missed ? " MISSED" : ""), fpx + 18, 362, 14, MAG);
    if (S.sim.dto)
      mtxt(c, "D→ " + S.sim.dto, 826, 76, 17, MAG, "right");
  }
  nPanel(c, 482, 382, 833, 462, "Active VNV Profile");
  const vc = vnvCalc();
  if (vc) {
    mtxt(c, "WPT  " + vc.wpt + "  " + vc.alt + "FT     TOD " +
      (vc.todMin === null ? "__:__" :
       Math.floor(vc.todMin) + ":" +
       String(Math.round(vc.todMin % 1 * 60)).padStart(2, "0")),
      492, 404, 16, "#ddd");
    mtxt(c, "VS TGT  " + (vc.vsReq === null ? "-----" :
      Math.round(vc.vsReq)) + "FPM    FPA  " + vc.fpa.toFixed(1) + "°",
      492, 428, 16, "#ddd");
    mtxt(c, "VS REQ  " + (vc.vsReq === null ? "-----" :
      Math.round(vc.vsReq)) + "FPM    V DEV  " +
      Math.round(vc.vdev) + "FT", 492, 452, 16, "#ddd");
  } else {
    mtxt(c, "WPT  -------  -----FT     TOD __:__", 492, 404, 16, "#ddd");
    mtxt(c, "VS TGT  -----FPM    FPA  -----°", 492, 428, 16, "#ddd");
    mtxt(c, "VS REQ  -----FPM    V DEV  -----FT", 492, 452, 16, "#ddd");
  }
  nPanel(c, 482, 472, 833, 562, "Selected Waypoint Weather");
  const selId = ids[clamp(S.nav.cursor, 0, Math.max(0, ids.length - 1))];
  const wx2 = perspData().wx;
  if (selId && wx2 && wx2.metars[selId]) {
    mtxt(c, selId + " " + wx2.metars[selId].cat + " " +
      (wx2.live.METAR ? "LIVE" : "SAMPLE"), 492, 500, 16, CYAN);
    mtxt(c, wx2.metars[selId].raw.slice(0, 44), 492, 526, 14, "#ddd");
  } else mtxt(c, selId ? selId + " METAR ----" : "----",
    492, 500, 16, "#ddd");
}

function drawCatalog(c) {
  if (perspInCoverage())
    drawRealMap(c, 302, 400, 128 / S.sim.rangeNm, [122, 43, 482, 569],
      { route: false });
  else mapBase(c, 122, 482, [["DESOT",0.36,62],["EUDORA",0.20,215],
    ["OLATH",0.72,292],["SPRNT",0.44,492]]);
  mapChrome(c, 122); cellBox(c, 366, 50);
  rangeArc(c, 302, 400, 128); ownship(c, 302, 400, 19);
  // Preview route dashed white (candidate).
  const prev = S.nav.preview ||
    (S.nav.catalog[S.nav.cursor] || {}).legs;
  if (prev && perspInCoverage()) {
    const pts = prev.map(id => perspWpt(id)).filter(Boolean)
      .map(w => { const [e, n] = perspOffsetNm(w.lat, w.lon);
        const rot = -S.sim.hdg * Math.PI / 180;
        const rx = e * Math.cos(rot) - n * Math.sin(rot);
        const ry = e * Math.sin(rot) + n * Math.cos(rot);
        const sc = 128 / S.sim.rangeNm;
        return [302 + rx * sc, 400 - ry * sc]; });
    if (pts.length > 1) { c.setLineDash([7, 6]);
      pline(c, pts, "#fff", 2.5); c.setLineDash([]); }
  }
  nPanel(c, 482, 52, 833, 562, "Flight Plan Catalog");
  if (!S.nav.catalog.length) {
    mtxt(c, "Catalog empty", 500, 92, 17, "#fa8");
    mtxt(c, "Store softkey saves active/standby FPL", 500, 120, 15, "#ddd");
  }
  S.nav.catalog.slice(0, 12).forEach((e, i) => {
    const y = 92 + i * 38;
    if (S.nav.cursorOn && i === S.nav.cursor)
      prect(c, 490, y - 14, 335, 34, "rgba(0,240,241,.18)");
    mtxt(c, e.name, 500, y, 17, CYAN);
    mtxt(c, e.legs.join(" ").slice(0, 38), 500, y + 18, 13, "#ddd");
  });
  mtxt(c, "layout candidate · FMS cursor + ENT activates",
    500, 545, 13, "#fa8");
}
// ---- Phase 1C: AUX / checklist / chart port from legacy G1000 ----
// Behaviour patterns ported from app/mfd.js + app/bezel.js (same
// repo): NOAA sunrise/sunset in Trip Planning, checklist scroll /
// checkmarks / SYSTEM-CHECK-UNCHECK-EMERGCY, FliteCharts Airport +
// Approach header boxes. Captured Perspective vocabulary wins over
// legacy spellings (Group for SYSTEM, EMER for EMERGCY, Check /
// Uncheck / Return / Exit candidate slots). Layouts are candidate
// (uncaptured) and labelled on-page; no invented cycle strip on the
// chart page (legacy lesson: database cycle lives on AUX System
// Status, not on FliteCharts).
function fitTextSize(s, availNative, baseSize, minSize) {
  // Shrink-to-fit by advance sums (native px = guest * s), the
  // slice-25 candidate-page rule generalised for boxes/rows.
  const capG = baseSize * CAP_RATIO / PERSP.guest.s;
  const need = advWidth(s, capG, false) * PERSP.guest.s;
  if (need <= availNative) return baseSize;
  return Math.max(minSize || 11, baseSize * availNative / need);
}
function textWNative(s, size) {
  return advWidth(s, size * CAP_RATIO / PERSP.guest.s, false) *
    PERSP.guest.s;
}
// Sunrise/sunset: NOAA solar algorithm (public-domain formulas),
// zenith 90.833 deg. Returns local HH:MM at lat/lon for date.
// Ported verbatim from legacy sunTimes (app/mfd.js).
function sunTimes(lat, lon, date, tzOffH) {
  const start = Date.UTC(date.getUTCFullYear(), 0, 0);
  const doy = Math.floor((Date.UTC(date.getUTCFullYear(),
    date.getUTCMonth(), date.getUTCDate()) - start) / 864e5);
  const g = 2 * Math.PI / 365 * (doy - 1 + 0.5);
  const eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) -
    0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) -
    0.040849 * Math.sin(2 * g));
  const decl = 0.006918 - 0.399912 * Math.cos(g) +
    0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) +
    0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) +
    0.00148 * Math.sin(3 * g);
  const latR = lat * Math.PI / 180;
  const cosHa = Math.cos(90.833 * Math.PI / 180) /
    (Math.cos(latR) * Math.cos(decl)) -
    Math.tan(latR) * Math.tan(decl);
  if (cosHa > 1) return { sunrise: "---", sunset: "---" }; // polar night
  if (cosHa < -1) return { sunrise: "24H", sunset: "24H" }; // polar day
  const ha = Math.acos(cosHa) * 180 / Math.PI;
  const fmt = min => { min = ((min + tzOffH * 60) % 1440 + 1440) % 1440;
    return String(Math.floor(min / 60)).padStart(2, "0") + ":" +
      String(Math.round(min % 60)).padStart(2, "0"); };
  return { sunrise: fmt(720 - 4 * (lon + ha) - eq),
           sunset: fmt(720 - 4 * (lon - ha) - eq) };
}
// Trip Planning sunrise/sunset at the destination (last FPL leg,
// else DTO, else present position — legacy sunAt rule), local time.
function tripSun(date, tzOffH) {
  const destId = S.nav.active[S.nav.active.length - 1] || S.sim.dto;
  const dest = destId ? perspWpt(destId) : null;
  const at = dest && dest.lat !== undefined
    ? { id: dest.id, lat: dest.lat, lon: dest.lon }
    : { id: "P.POS", lat: S.sim.lat, lon: S.sim.lon };
  const d = date || new Date();
  const tz = tzOffH === undefined
    ? -d.getTimezoneOffset() / 60 : tzOffH;
  const sun = sunTimes(at.lat, at.lon, d, tz);
  return { at: at.id, sunrise: sun.sunrise, sunset: sun.sunset,
    date: d.getFullYear() + "-" +
      String(d.getMonth() + 1).padStart(2, "0") + "-" +
      String(d.getDate()).padStart(2, "0") };
}
// Checklist content. "Before Starting Engine" is the existing
// on-page content (unchanged text). Every other list has no Cirrus
// source in this repo, so it is candidate-labelled on-page and in
// status text; item wording is generic trainer content, not a POH.
const CHK_GROUPS = [
  { group: "Normal Procedures", lists: [
    { name: "Before Starting Engine", entries: [
      { t: "Preflight Inspection", r: "COMPLETED" },
      { warn: ["WARNING: Ensure that the airplane is properly loaded and within the AFM's weight and",
               "balance limitations prior to takeoff."] },
      { t: "Weight and Balance", r: "VERIFY WITHIN LIMITS" },
      { t: "Emergency Equipment", r: "ON BOARD" },
      { t: "Passengers", r: "BRIEFED" },
      { note: ["NOTE: Ensure all the passengers have been fully briefed on smoking, the use of the",
               "seat belts, doors, emergency exits, egress hammer, and CAPS. Verify CAPS handle",
               "safety pin is removed."] },
      { t: "Seats, Seat Belts, and Harnesses", r: "ADJUST AND SECURE" },
      { caution: ["CAUTION: Crew seats must be locked in position and control handles fully down before",
                  "flight. Ensure seat belt harnesses are not twisted."] },
    ] },
    { name: "Before Takeoff", candidate: true, entries: [
      { t: "Flight Controls", r: "FREE AND CORRECT" },
      { t: "Trim", r: "SET" }, { t: "Flaps", r: "SET" },
      { t: "Mixture", r: "RICH" }, { t: "Fuel Quantity", r: "CHECK" },
      { t: "Doors", r: "SECURE" }, { t: "Seat Belts", r: "SECURE" },
      { t: "Transponder", r: "ALT" },
      { note: ["NOTE: Candidate trainer content only — verify against",
               "the aircraft checklist before flight."] },
      { t: "Altimeter", r: "SET" }, { t: "Heading Bug", r: "SET" },
      { t: "Cabin Heat", r: "AS REQUIRED" },
      { t: "Pitot Heat", r: "AS REQUIRED" },
    ] },
    { name: "Cruise", candidate: true, entries: [
      { t: "Power", r: "SET" }, { t: "Mixture", r: "LEAN" },
      { t: "Fuel", r: "MONITOR" }, { t: "Engine Instruments", r: "CHECK" },
    ] },
    { name: "Before Landing", candidate: true, entries: [
      { t: "Seat Belts", r: "SECURE" }, { t: "Mixture", r: "RICH" },
      { t: "Fuel Selector", r: "BOTH" }, { t: "Flaps", r: "AS REQUIRED" },
      { t: "Landing Light", r: "ON" },
    ] },
  ] },
  { group: "Emergency Procedures", candidate: true, lists: [
    { name: "Engine Failure", candidate: true, entries: [
      { t: "Airspeed", r: "BEST GLIDE" },
      { t: "Best Field", r: "SELECT" },
      { t: "Mixture", r: "IDLE CUT-OFF" },
      { t: "Fuel Selector", r: "OFF" },
      { t: "Magnetos", r: "OFF" },
      { t: "Mayday", r: "TRANSMIT" },
      { t: "CAPS", r: "CONSIDER" },
    ] },
    { name: "Forced Landing", candidate: true, entries: [
      { t: "Seat Belts", r: "SECURE" },
      { t: "Doors", r: "UNLATCH" },
      { t: "Electrical", r: "OFF" },
      { t: "Touchdown", r: "LOWEST SPEED" },
    ] },
  ] },
];
const CHK_EMERG_GROUP = CHK_GROUPS.length - 1;
try { if (typeof localStorage !== "undefined") {
  const v = localStorage.getItem("perspchk");
  if (v) S.chk.done = JSON.parse(v);
} } catch (e) {}
function chkList() {
  const g = CHK_GROUPS[clamp(S.chk.g, 0, CHK_GROUPS.length - 1)];
  return g.lists[clamp(S.chk.list, 0, g.lists.length - 1)];
}
function chkItems() { return chkList().entries.filter(e => e.t); }
function chkKey(item) {
  return S.chk.g + ":" + S.chk.list + ":" + item;
}
function chkDoneHere() {
  return S.chk.item < chkItems().length &&
    !!S.chk.done[chkKey(S.chk.item)];
}
function chkPersist() {
  try { if (typeof localStorage !== "undefined")
    localStorage.setItem("perspchk", JSON.stringify(S.chk.done));
  } catch (e) {}
}
function chkStatus(extra) {
  const lst = chkList();
  setStatus("Checklist " + CHK_GROUPS[S.chk.g].group + " / " +
    lst.name + (lst.candidate
      ? " — candidate content, no Cirrus source" : "") +
    (extra ? " " + extra : ""));
}
// Row geometry for the items panel (native px). Pure: reads state,
// returns rows in content coords + clamped scroll window, so tests
// can assert text-fit / selection visibility without a canvas.
const CHK_VIEW = { x0: 130, y0: 140, x1: 832, y1: 563 };
function chkLayout() {
  const lst = chkList(), rows = [];
  let y = 0, checkIdx = 0;
  lst.entries.forEach(e => {
    if (e.t) {
      const label = (checkIdx + 1) + ". " + e.t;
      const avail = 812 - 172 - 24; // text x172, response right 812
      const size = fitTextSize(label + " " + e.r, avail, 17, 11);
      rows.push({ kind: "item", checkIdx, label, resp: e.r,
        y, h: 34, size, avail,
        textW: textWNative(label, size),
        respW: textWNative(e.r, size),
        done: !!S.chk.done[chkKey(checkIdx)],
        sel: S.chk.item === checkIdx });
      checkIdx++; y += 34;
    } else {
      const kind = e.warn ? "warn" : e.caution ? "caution" : "note";
      const lines = e[kind];
      const size = Math.min(...lines.map(ln =>
        fitTextSize(ln, 812 - (kind === "note" ? 156 : 140), 16, 11)));
      rows.push({ kind, lines, y, h: lines.length * 28, size,
        textW: Math.max(...lines.map(ln => textWNative(ln, size))),
        avail: 812 - (kind === "note" ? 156 : 140), sel: false });
      y += lines.length * 28;
    }
  });
  rows.push({ kind: "next", label: "Go to Next Checklist?",
    y, h: 34, size: 17, textW: textWNative("Go to Next Checklist?", 17),
    avail: 812 - 172, sel: S.chk.item >= checkIdx });
  const totalH = y + 34, viewH = CHK_VIEW.y1 - CHK_VIEW.y0 - 16;
  const maxScroll = Math.max(0, totalH - viewH);
  const scroll = clamp(S.chk.scroll || 0, 0, maxScroll);
  return { rows, totalH, viewH, maxScroll, scroll,
    view: CHK_VIEW, candidate: !!lst.candidate,
    allDone: chkItems().every((_, i) => S.chk.done[chkKey(i)]) };
}
function chkEnsureVisible() {
  const L = chkLayout();
  const sel = L.rows.find(r => r.sel);
  if (!sel) return;
  let sc = L.scroll;
  if (sel.y < sc) sc = sel.y;
  if (sel.y + sel.h > sc + L.viewH) sc = sel.y + sel.h - L.viewH;
  S.chk.scroll = clamp(sc, 0, L.maxScroll);
}
function chkScroll(dir) {
  const n = chkItems().length;
  S.chk.item = clamp(S.chk.item + dir, 0, n); // n = Go-to-Next row
  chkEnsureVisible();
  return S.chk.item;
}
function chkAdvanceList() {
  // Go-to-Next: next list, then next group (legacy chkAdvance).
  const g = CHK_GROUPS[S.chk.g];
  if (S.chk.list < g.lists.length - 1) S.chk.list++;
  else if (S.chk.g < CHK_GROUPS.length - 1) {
    S.chk.g++; S.chk.list = 0;
  } else { chkStatus("— last checklist."); return false; }
  if (S.chk.g !== CHK_EMERG_GROUP) S.chk.emerg = false;
  S.chk.item = 0; S.chk.scroll = 0; chkStatus();
  return true;
}
function chkCheck() {
  const n = chkItems().length;
  if (S.chk.item >= n) return chkAdvanceList();
  S.chk.done[chkKey(S.chk.item)] = true; chkPersist();
  S.chk.item = Math.min(S.chk.item + 1, n); chkEnsureVisible();
  return true;
}
function chkEnt() {
  // ENT checks + advances; on a checked item just advances, on
  // Go-to-Next moves to the next checklist (legacy ENT rule).
  if (S.chk.item >= chkItems().length) return chkAdvanceList();
  if (!chkDoneHere()) return chkCheck();
  S.chk.item = Math.min(S.chk.item + 1, chkItems().length);
  chkEnsureVisible(); return true;
}
function chkUncheck() {
  if (S.chk.item >= chkItems().length) return false;
  delete S.chk.done[chkKey(S.chk.item)]; chkPersist();
  chkStatus("— item unchecked (candidate slot).");
  return true;
}
function chkCycleGroup() {
  S.chk.g = (S.chk.g + 1) % CHK_GROUPS.length;
  S.chk.list = 0; S.chk.item = 0; S.chk.scroll = 0;
  S.chk.emerg = false; S.chk.prev = null; chkStatus();
  return S.chk.g;
}
function chkCycleList() {
  const g = CHK_GROUPS[S.chk.g];
  S.chk.list = (S.chk.list + 1) % g.lists.length;
  S.chk.item = 0; S.chk.scroll = 0; chkStatus();
  return S.chk.list;
}
function chkEmerg() {
  if (!S.chk.emerg)
    S.chk.prev = [S.chk.g, S.chk.list, S.chk.item];
  S.chk.emerg = true; S.chk.g = CHK_EMERG_GROUP;
  S.chk.list = 0; S.chk.item = 0; S.chk.scroll = 0;
  S.mfdRow = "Checklist Ops"; // Check/Return visible (candidate)
  chkStatus("— EMER jump, Return goes back (candidate slots).");
  return true;
}
function chkReturn() {
  if (!S.chk.emerg || !S.chk.prev) {
    setStatus("Checklist Return — only from emergency (candidate).");
    return false;
  }
  [S.chk.g, S.chk.list, S.chk.item] = S.chk.prev;
  S.chk.emerg = false; S.chk.prev = null; S.chk.scroll = 0;
  chkEnsureVisible(); chkStatus("— returned from emergency.");
  return true;
}
function chkExit() {
  // Exit leaves the ops sublevel for the captured top row
  // (candidate behaviour; no prev-page capture exists).
  S.mfdRow = null; return true;
}
function drawChecklist(c) {
  const L = chkLayout(), lst = chkList();
  prect(c, 122, 43, 718, 526, "#000");
  nPanel(c, 130, 48, 832, 132, null);
  mtxt(c, CHK_GROUPS[S.chk.g].group, 140, 68, 19, CYAN,
    null, null, { maxW: 430 });
  mtxt(c, lst.name, 154, 96, 19, CYAN, null, null, { maxW: 416 });
  if (L.candidate)
    mtxt(c, "candidate content — no Cirrus source", 822, 68, 13,
      "#fa8", "right", null, { maxW: 300 });
  mtxt(c, L.allDone ? "*Checklist Finished*"
      : "*Checklist Not Finished*",
    822, 96, 15, L.allDone ? "#00c000" : YEL, "right",
    null, { maxW: 300 });
  nPanel(c, 130, 140, 832, 563, null); // CHK_VIEW rect
  c.save(); c.beginPath();
  c.rect(CHK_VIEW.x0 + 2, CHK_VIEW.y0 + 2,
    CHK_VIEW.x1 - CHK_VIEW.x0 - 4, CHK_VIEW.y1 - CHK_VIEW.y0 - 4);
  c.clip();
  const top = CHK_VIEW.y0 + 8 - L.scroll;
  for (const r of L.rows) {
    const y = top + r.y, base = y + 22;
    if (y + r.h < CHK_VIEW.y0 || y > CHK_VIEW.y1) continue;
    if (r.kind === "item") {
      if (r.sel) prect(c, 138, y + 2, 682, 30, null, "#fff");
      prect(c, 146, y + 6, 16, 16, "#000", r.done ? "#00c000" : "#aaa");
      if (r.done) mtxt(c, "✓", 154, base - 1, 16, "#00c000", "center");
      const col = r.done ? "#00c000" : "#fff";
      mtxt(c, r.label, 172, base, r.size, col);
      const tw = textWNative(r.label, r.size);
      const rw = textWNative(r.resp, r.size);
      let dots = "";
      for (let x = 172 + tw + 8; x < 812 - rw - 10; x += 11) dots += ". ";
      mtxt(c, dots, 172 + tw + 8, base, 16, "#ccc");
      mtxt(c, r.resp, 812, base, r.size, col, "right");
    } else if (r.kind === "next") {
      if (r.sel) prect(c, 138, y + 2, 682, 30, null, "#fff");
      mtxt(c, r.label, 812, base, 17, CYAN, "right");
    } else {
      const x = r.kind === "note" ? 156 : 140;
      const col = r.kind === "warn" ? YEL : "#eee";
      r.lines.forEach((ln, i) =>
        mtxt(c, ln, x, y + 20 + i * 28, r.size, col));
    }
  }
  c.restore();
  if (L.scroll > 0) mtxt(c, "^", 824, CHK_VIEW.y0 + 18, 14, CYAN, "center");
  if (L.scroll < L.maxScroll)
    mtxt(c, "v", 824, CHK_VIEW.y1 - 12, 14, CYAN, "center");
}
// FliteCharts header: Airport Identifier Box + Approach Box
// (legacy guide Fig 8-50/8-52 pattern). No cycle strip. Geometry
// is candidate for Perspective (uncaptured), boxes stay inside the
// chart area left of the selection list panel (x620).
const CHART_HDR = { apt: [130, 50, 112, 36], appr: [250, 50, 362, 36] };
function chartHeaderLayout(aptId, name) {
  const aptSize = fitTextSize(aptId || "----", CHART_HDR.apt[2] - 12, 20, 11);
  const apprSize = fitTextSize(name || "", CHART_HDR.appr[2] - 16, 17, 11);
  const aptTextW = textWNative(aptId || "----", aptSize);
  const apprTextW = textWNative(name || "", apprSize);
  return { aptBox: CHART_HDR.apt, apprBox: CHART_HDR.appr,
    aptSize, apprSize, aptTextW, apprTextW,
    fits: aptTextW <= CHART_HDR.apt[2] - 12 &&
          apprTextW <= CHART_HDR.appr[2] - 16 };
}
function drawChartHeader(c, aptId, name) {
  const L = chartHeaderLayout(aptId, name);
  prect(c, ...L.aptBox, "#000", "#fff");
  mtxt(c, aptId || "----", L.aptBox[0] + L.aptBox[2] / 2,
    L.aptBox[1] + L.aptBox[3] / 2, L.aptSize, CYAN, "center");
  prect(c, ...L.apprBox, "#000", "#fff");
  if (name) mtxt(c, name, L.apprBox[0] + 8,
    L.apprBox[1] + L.apprBox[3] / 2, L.apprSize, "#fff",
    null, null, { maxW: L.apprBox[2] - 16 });
  return L;
}
function drawNRST(c) {
  if (perspInCoverage()) { drawNrstReal(c, "APT", "Nearest Airports"); return; }
  // Airport diagram map, original: big 18-36 + 04-22 runways
  prect(c, 122, 43, 490, 526, "#738421");
  const rwy = (x0, y0, x1, y1, w) => { pline(c, [[x0, y0], [x1, y1]], "#a8a8a8", w);
    c.setLineDash([26, 22]); pline(c, [[x0, y0], [x1, y1]], "#fff", 5); c.setLineDash([]); };
  rwy(340, 43, 318, 569, 74); rwy(122, 520, 612, 210, 64);
  c.fillStyle = "rgba(190,120,160,.35)";
  c.beginPath(); c.arc(190, 520, 120, 0, 7); c.fill();
  mapChrome(c, 122); cellBox(c, 496, 50);
  rangeArc(c, 330, 372, 150);
  prect(c, 196, 268, 54, 22, "#000", CYAN);
  mtxt(c, "400FT", 223, 279, 15, CYAN, "center");
  ownship(c, 330, 372, 17);
  prect(c, 496, 330, 50, 20, "#fff", "#333");
  mtxt(c, "KIXD", 521, 340, 15, "#000", "center");
  c.fillStyle = "#2470d8"; c.beginPath(); c.arc(521, 366, 13, 0, 7); c.fill();
  mtxt(c, "✈", 521, 366, 15, "#fff", "center");
  [["A",150,240],["A",196,492]].forEach(([t,x,y]) => {
    prect(c, x - 11, y - 10, 22, 20, "#345", "#fff"); mtxt(c, t, x, y, 13, "#fff", "center"); });
  nPanel(c, 613, 52, 833, 188, "Nearest Airports");
  [["KIXD","084°","0.1NM",0],["KOJC","080°","7.3NM",0],["K81","183°","17.4NM",1],
   ["KLWC","304°","18.7NM",1],["KMKC","037°","22.4NM",0]].forEach(([id,brg,dis,mag], i) => {
     const y = 78 + i * 26;
     if (i === 0) mtxt(c, "➔", 620, y, 16, "#fff");
     mtxt(c, id, 642, y, 19, CYAN);
     mtxt(c, "◆", 716, y, 15, mag ? MAG : "#2470d8", "center");
     mtxt(c, brg, 756, y, 18, "#fff", "center");
     mtxt(c, dis, 826, y, 18, "#fff", "right"); });
  nPanel(c, 613, 198, 833, 264, "Information");
  mtxt(c, "New Century Aircenter", 624, 224, 18, "#fff");
  mtxt(c, "Olathe KS", 624, 250, 18, "#fff");
  mtxt(c, "1087FT", 826, 250, 17, "#fff", "right");
  nPanel(c, 613, 274, 833, 352, "Runways");
  mtxt(c, "◀ 04–22 ▶", 624, 300, 19, CYAN);
  mtxt(c, "HARD SURFACE", 826, 300, 17, "#fff", "right");
  mtxt(c, "5132FT  x  100FT", 640, 330, 18, "#fff");
  nPanel(c, 613, 362, 833, 438, "Frequencies");
  [["ASOS","135.325",0],["GROUND","124.300",1],["TOWER","133.000",1]].forEach(([lab,f,cy2], i) => {
    const y = 386 + i * 24; mtxt(c, lab, 624, y, 18, cy2 ? CYAN : "#fff");
    if (i === 0) mtxt(c, "RX", 740, y, 13, "#ccc", "right");
    if (cy2) mtxt(c, "ⓘ", 742, y, 14, "#fff", "center");
    prect(c, 752, y - 11, 70, 22, "#111", "#666");
    mtxt(c, f, 787, y, 15, "#fff", "center"); });
  nPanel(c, 613, 448, 833, 562, "Approaches");
  ["KIXD–ILS 36","KIXD–RNAVGPS 04 LPV","KIXD–RNAVGPS 18 LNAV+","KIXD–RNAVGPS 22 LPV"]
    .forEach((t, i) => mtxt(c, t, 624, 474 + i * 26, 18, CYAN));
}
// ---- Slice 19 candidate MFD pages (Aux) ----
// Page/field/softkey labels from Pilot's Guide 190-02183-03
// (manual inventory §§7,10); layout, values and softkey positions
// are CANDIDATE (uncaptured) and labelled as such on-page.
// Slice 25 candidate-page refinement: field/softkey/sublevel
// labels from the manual inventory; every uncaptured VALUE is
// "?" or "----" (slice 19/20 demo-looking values such as XM
// channels, LRU OK, SV bars, flight ID and video percentages
// were unproven and are removed). Sublevels (subs) are manual
// softkey trees; their layout/positions stay candidate.
const PAGE_DEFS = {
  "XM Radio": { src: "manual pp478-482", row: ["Engine","","Radio","Info","Channel","More","","Volume","","","","Checklist"],
    panels: [["SiriusXM Radio", ["Channel|?", "Artist|?", "Title|?", "Category|?"]],
             ["Presets", ["Preset 1|?", "Preset 2|?", "Preset 3|?", "Preset 4|?"]],
             ["Signal", ["XM Signal|?", "Subscription|?"]]],
    subs: { Radio: ["Radio", ["Channel|?", "Category|?", "Presets|?"]],
            Info: ["XM Information", ["Radio ID|?", "Subscription|?", "Signal|?"]],
            Channel: ["Channel", ["Channel list|?", "Category|?"]],
            More: ["More", ["Direct tune|?", "Preset store|?"]],
            Volume: ["Volume", ["XM Volume|?"]] } },
  "System Status": { src: "manual Table 1-5", row: ["Engine","","","","","","","","","","","Checklist"],
    panels: [["LRU Status", ["PFD GDU|?", "MFD GDU|?", "AHRS 1|?", "ADC 1|?", "GPS 1|?", "GPS 2|?"]],
             ["Software", ["Manual baseline|2647.N3+", "Installed|?"]],
             ["Electrical", ["Ess Bus|?", "Main Bus|?"]]] },
  "System Setup": { src: "manual pp31-39", row: ["Engine","","Setup 1","Setup 2","Units","CDI","Alerts","Audio","","Defaults","","Checklist"],
    panels: [["Display Units", ["Position|?", "Nav Angle|?", "Temperature|?", "Fuel|?"]],
             ["Settings", ["GPS CDI Scale|?", "FD Format|?", "Nearest Criteria|?", "VNV Default FPA|?"]],
             ["Crew Profile", ["Active Profile|?", "Import/Export|SD (manual)"]]],
    subs: { "Setup 1": ["System Setup 1", ["Crew Profiles|?", "Date/Time|?", "Display Units|?", "GPS CDI Scale|?", "Data Bar Fields|?"]],
            "Setup 2": ["System Setup 2", ["FD Format|?", "Alerts|?", "Audio Voice|?", "Charts Setup|?", "ESP/Stability|?", "COM Config|?"]],
            Units: ["Display Units", ["Position|?", "Nav Angle MAG/TRUE|?", "Temperature|?"]],
            CDI: ["GPS CDI Scale", ["Scale|?"]],
            Alerts: ["Alerts Setup", ["BARO Transition|?", "Airspace|?", "Arrival|?"]],
            Audio: ["Audio", ["Voice|?"]],
            Defaults: ["Restore Defaults", ["Confirm|? (candidate)"]] } },
  "GPS Status": { src: "manual Table 1-5", row: ["Engine","","","","","","","","","","","Checklist"],
    panels: [["GPS Position", ["Lat|N 38°49.85'", "Lon|W094°53.49'", "Alt|---- FT", "EPU|---- NM"]],
             ["Satellites", ["SV list|?", "Signal bars|?"]],
             ["Receiver", ["GPS 1|?", "GPS 2|?", "SBAS/WAAS|?"]]] },
  "Utility": { src: "manual p39", row: ["Engine","","Timer","Trip","Scheduler","","","","","","","Checklist"],
    panels: [["Timers", ["Flight Timer|----", "Count Up|----", "Count Down|----"]],
             ["Trip Statistics", ["Distance|---- NM", "Avg GS|---- KT", "Fuel Used|---- GAL"]],
             ["Scheduler", ["Events|?"]]],
    subs: { Timer: ["Timer", ["Count Up|----", "Count Down|----", "Reset|?"]],
            Trip: ["Trip Statistics", ["Distance|---- NM", "Avg GS|---- KT", "Fuel Used|---- GAL"]],
            Scheduler: ["Scheduler", ["Events|?", "Alert|?"]] } },
  "Trip Planning": { src: "manual pp268-271", row: ["Engine","","Manual","WPTs","CUM","REM","","","","","","Checklist"],
    panels: [["Trip Plan", ["From|?", "To|?", "Distance|---- NM", "ETE|--:--"]],
             ["Fuel", ["Fuel On Board|---- GAL", "Fuel Required|---- GAL", "Reserve|---- GAL"]],
             ["Winds", ["Cruise Alt|---- FT", "Wind|----° / -- KT"]]],
    subs: { Manual: ["Manual Trip", ["From/To|?", "Distance|---- NM", "Fuel|---- GAL"]],
            WPTs: ["Waypoint Trip", ["Legs|?", "CUM/REM|?"]],
            CUM: ["Cumulative", ["Distance|---- NM", "ETE|--:--", "Fuel|---- GAL"]],
            REM: ["Remaining", ["Distance|---- NM", "ETE|--:--", "Fuel|---- GAL"]] } },
  "Video": { src: "manual pp487-489", row: ["Engine","","Setup","Contrast","Bright","SAT","Reset","Hide Map","","","Back","Checklist"],
    panels: [["Video Input 1", ["Signal|?", "Contrast|?", "Brightness|?", "Saturation|?"]],
             ["Video Input 2", ["Signal|?"]]],
    subs: { Setup: ["Video Setup", ["Contrast +/-|?", "Bright +/-|?", "SAT +/-|?", "Reset|?", "Hide Map|?"]] } },
  "ADS-B Status": { src: "manual Table 1-5", row: ["Engine","","","","","","","","","","","Checklist"],
    panels: [["ADS-B In", ["Traffic|?", "FIS-B WX|?", "Targets|demo"]],
             ["ADS-B Out", ["Mode|?", "Flight ID|?", "Squawk|?"]]] },
  "Connext Setup": { src: "manual pp473-475", row: ["Engine","","Pair","FPL Import","WiFi DB","Auto-Con","","","","","","Checklist"],
    panels: [["Bluetooth", ["Device Name|?", "Paired Devices|?"]],
             ["Flight Stream", ["FPL Import|?", "Database WiFi|?", "Auto-Connect|?"]]],
    subs: { Pair: ["Pair Device", ["Discoverable|?", "Paired Devices|?", "Remove Device|?"]] } },
  "Databases": { src: "manual appendix pp519-532", row: ["Engine","","Update","Details","Restart","","","","","","","Checklist"],
    panels: [["Active Databases", ["Navigation|----", "Terrain|----", "Obstacles|----", "Charts|----", "SafeTaxi|----"]],
             ["Standby", ["Navigation|----", "Update Source|SD (manual)"]]],
    subs: { Details: ["Database Details", ["Cycle|----", "Effective|----", "Expires|----"]],
            Update: ["Database Update", ["Source|SD / WiFi (manual)", "Progress|?"]],
            Restart: ["Restart Required", ["Confirm|? (candidate)"]] } },
};
// Slice 20/25 candidate pages: Map/WPT/NRST/FPL (manual §§5-6,10).
Object.assign(PAGE_DEFS, {
  "IFR/VFR Charts": { src: "manual pp426-441", row: ["Engine","","CHRT Opt","SYNC","Info","DP","STAR","APR","NOTAM","","Full SCN","Checklist"],
    panels: [["Chart", ["Chart|?", "ChartView / FliteCharts", "Split-screen candidate"]],
             ["Chart Options", ["Day/Night|?", "Sync|?"]]],
    subs: { "CHRT Opt": ["Chart Options", ["Day/Night|?", "Chart Type|?"]],
            DP: ["Departure Charts", ["DP list|?"]],
            STAR: ["Arrival Charts", ["STAR list|?"]],
            APR: ["Approach Charts", ["APR list|?"]],
            NOTAM: ["NOTAMs", ["NOTAM list|?"]],
            Info: ["Chart Info", ["Info 1 / Info 2|?"]],
            "Full SCN": ["Full Screen", ["Split narrow/wide|? (candidate)"]] } },
  "Traffic Map": { src: "manual pp363-386", row: ["Engine","","TAS STBY","Test","ALT Mode","ADS-B","Motion","SURF","","","","Checklist"],
    panels: [["Traffic", ["TAS|?", "ADS-B|?", "Targets|demo"]],
             ["Display", ["ALT Mode|?", "Motion|?", "SURF|?"]]],
    subs: { "ALT Mode": ["Altitude Mode", ["Display Mode|?"]],
            Motion: ["Motion Vectors", ["Absolute/Relative|?"]],
            SURF: ["Surface Mode", ["SURF|?"]],
            Test: ["Traffic Test", ["Test|? (candidate)"]] } },
  "Stormscope": { src: "manual §6.2", row: ["Engine","","Clear","Strike","Cell","","","","","","","Checklist"],
    panels: [["Stormscope", ["Mode|?", "Range|---- NM", "Strikes|demo none"]]],
    subs: { Strike: ["Strike Mode", ["Mode|Strike (candidate)"]],
            Cell: ["Cell Mode", ["Mode|Cell (candidate)"]],
            Clear: ["Clear Strikes", ["Confirm|? (candidate)"]] } },
  "Weather Data Link": { src: "manual pp286-291", row: ["Engine","NEXRAD","Echo Top","CLD Top","XM LTNG","Cell MOV","SIG/AIR","METAR","Legend","More WX","","Checklist"],
    panels: [["Weather Products", ["NEXRAD|?", "METAR|?", "SIG/AIR|?", "FIS-B|?"]],
             ["Source", ["XM / CNXT / FIS-B", "by fit (candidate)"]]],
    subs: { "More WX": ["More Weather", ["Cyclone|?", "SFC Analysis|?", "FRZ LVL|?", "Winds Aloft|?", "ICNG|?", "TURB|?", "AIREPS/PIREPS|?"]],
            Legend: ["Weather Legend", ["Product legend|?"]] } },
  "TAWS-B": { src: "manual pp340-358", row: ["Engine","","Inhibit","","","","","","","","","Checklist"],
    panels: [["Terrain", ["TAWS-B fit|?", "FLTA|?", "Relative terrain legend", "green/yellow/red bands"]]],
    subs: { Inhibit: ["Terrain Inhibit", ["Inhibit|? (candidate)"]] } },
  "Intersection Info": { src: "manual Table 1-5", row: ["Engine","","Map Opt","","","","","","","","","Checklist"],
    panels: [["Intersection", ["ID|?", "Lat/Lon|----", "Nearest VOR|----"]]] },
  "VOR Info": { src: "manual Table 1-5", row: ["Engine","","Map Opt","FREQ","","","","","","LD APR","","Checklist"],
    panels: [["VOR", ["ID|?", "Freq|----", "Mag Var|----"]]],
    subs: { FREQ: ["Load Frequency", ["Auto-tune|? (candidate)"]] } },
  "NDB Info": { src: "manual Table 1-5", row: ["Engine","","Map Opt","FREQ","","","","","","","","Checklist"],
    panels: [["NDB", ["ID|?", "Freq|----"]]],
    subs: { FREQ: ["Load Frequency", ["Auto-tune|? (candidate)"]] } },
  "User Waypoint": { src: "manual Table 1-5", row: ["Engine","","Map Opt","New","Edit","Delete","","","","","","Checklist"],
    panels: [["User Waypoints", ["Stored|?", "GCU entry to create"]]],
    subs: { New: ["New User Waypoint", ["ID|?", "Lat/Lon|----"]],
            Edit: ["Edit User Waypoint", ["Select|?"]],
            Delete: ["Delete User Waypoint", ["Confirm|? (candidate)"]] } },
  "Nearest Intersections": { src: "manual Table 1-5", row: ["Engine","","Map Opt","","","","","","","","","Checklist"],
    panels: [["Nearest Intersections", ["List|?", "BRG/DIS|----"]]] },
  "Nearest NDB": { src: "manual Table 1-5", row: ["Engine","","Map Opt","FREQ","","","","","","","","Checklist"],
    panels: [["Nearest NDB", ["List|?", "BRG/DIS|----"]]],
    subs: { FREQ: ["Load Frequency", ["Auto-tune|? (candidate)"]] } },
  "Nearest VOR": { src: "manual Table 1-5", row: ["Engine","","Map Opt","FREQ","","","","","","LD APR","","Checklist"],
    panels: [["Nearest VOR", ["List|?", "BRG/DIS|----"]]],
    subs: { FREQ: ["Load Frequency", ["Auto-tune|? (candidate)"]] } },
  "Nearest User WPTS": { src: "manual Table 1-5", row: ["Engine","","Map Opt","","","","","","","","","Checklist"],
    panels: [["Nearest User WPTS", ["Stored|?"]]] },
  "Nearest Frequencies": { src: "manual Table 1-5", row: ["Engine","","Map Opt","FREQ","","","","","","","","Checklist"],
    panels: [["Nearest Frequencies", ["KIXD ASOS|135.325", "KIXD TOWER|133.000", "Auto-tune|? (candidate)"]]],
    subs: { FREQ: ["Load Frequency", ["KIXD TOWER|133.000", "Auto-tune|? (candidate)"]] } },
  "Nearest Airspaces": { src: "manual Table 1-5", row: ["Engine","","Map Opt","","","","","","","","","Checklist"],
    panels: [["Nearest Airspaces", ["List|?", "BRG/DIS|----"]]] },
  "Standby Flight Plan": { src: "manual pp198-225", row: ["Engine","","Map Opt","New WPT","View","","","","","ACT Leg","Charts","Checklist"],
    panels: [["Standby Flight Plan", ["Route|?", "Activate|? (candidate)"]]],
    subs: { View: ["Flight Plan View", ["Wide/Narrow|?"]] } },
  "Flight Plan Catalog": { src: "manual pp225-233", row: ["Engine","","New","Activate","Invert","Edit","Copy","Delete","Import","Export","Preview","Checklist"],
    panels: [["Stored Flight Plans", ["Catalog|?"]]],
    subs: { New: ["New Flight Plan", ["Route|?"]],
            Store: ["Store Flight Plan", ["Name|?"]],
            Preview: ["Preview Flight Plan", ["Map preview|?"]],
            Activate: ["Activate Flight Plan", ["Confirm|? (candidate)"]],
            Delete: ["Delete Flight Plan", ["Confirm|? (candidate)"]] } },
});
Object.assign(PAGE_DEFS, {
  // Slice 29 descriptor/manual pages; layout/rows candidate, ? values.
  "VRP Info": { src: "manual Table 1-5", row: ["Engine","","Map Opt","","","","","","","","","Checklist"],
    panels: [["VRP", ["ID|?", "Lat/Lon|----", "Nearest VOR|----"]]] },
  "Nearest VRP": { src: "manual Table 1-5", row: ["Engine","","Map Opt","","","","","","","","","Checklist"],
    panels: [["Nearest VRP", ["List|?", "BRG/DIS|----"]]] },
  "Maintenance WiFi Setup": { src: "manual Table 1-5", row: ["Engine","","","","","","","","","","","Checklist"],
    panels: [["Maintenance WiFi", ["SSID|?", "Status|?"]]] },
  "Connext": { src: "manual Table 1-5", row: ["Engine","","","","","","","","","","","Checklist"],
    panels: [["Connext", ["Device|?", "Status|?"]]] },
  "SurfaceWatch Setup": { src: "manual Table 1-5", row: ["Engine","","","","","","","","","","","Checklist"],
    panels: [["SurfaceWatch", ["Setup|? (candidate)"]]] },
});
S.pageOpts = {};

const NRST_KINDS = { "Nearest Intersections": "FIX",
  "Nearest NDB": "NDB", "Nearest VOR": "VOR",
  "Nearest User WPTS": "USER", "Nearest Frequencies": "FREQ",
  "Nearest Airspaces": "AIRSPACE" };
const WPT_KINDS = { "Intersection Info": "FIX", "VOR Info": "VOR",
  "NDB Info": "NDB", "User Waypoint": "USER" };
function drawWptKindReal(c, kind) {
  const sel = (S.wptSel && perspWpt(S.wptSel) &&
               perspWpt(S.wptSel).kind === kind)
    ? perspWpt(S.wptSel)
    : (kind === "USER" ? S.userWpts[0]
       : perspNearest(kind, 1)[0]);
  if (perspInCoverage())
    drawRealMap(c, 367, 306, 150 / S.sim.rangeNm, [122, 43, 612, 569],
      { northUp: true });
  else prect(c, 122, 43, 490, 526, "#738421");
  mapChrome(c, 122, true); cellBox(c, 496, 50);
  ownship(c, 367, 306, 17);
  nPanel(c, 613, 52, 833, 562, S.mfdPage);
  if (!sel) {
    mtxt(c, kind === "USER" ? "No user waypoints stored" :
      "None in FAA subset", 624, 92, 16, "#fa8");
    mtxt(c, "GCU entry / New creates (candidate)", 624, 120, 14, "#ddd");
    return;
  }
  const o = { lat: S.sim.lat, lon: S.sim.lon };
  const [la, lo] = fmtLatLon(sel);
  const lines = [[sel.id, sel.kind], [sel.name || "", ""],
    ["Lat", la], ["Lon", lo],
    ["BRG/DIS", ang3(brgTo(o, sel)) + " " + distNm(o, sel).toFixed(1) + "NM"]];
  if (kind === "NDB" && sel.freq)
    lines.push(["Freq", sel.freq + " kHz"]);
  else perspFreqRows(sel).slice(0, 5)
    .forEach(([a, b]) => lines.push([a, (+b).toFixed(3)]));
  if (kind === "VOR") lines.push(["Mag Var", "? not in subset"]);
  const nearVor = perspNearest("VOR", 1)[0];
  if (nearVor) lines.push(["Nearest VOR", nearVor.id + " " +
    nearVor.dist.toFixed(1) + "NM"]);
  lines.forEach(([a, b], i) => {
    const y = 86 + i * 30;
    mtxt(c, String(a).slice(0, 26), 624, y, 16, i === 0 ? CYAN : "#ddd");
    if (b) mtxt(c, String(b), 826, y, 16, CYAN, "right"); });
  mtxt(c, dataAttribution(), 624, 545, 12, "#fa8");
}
function drawCandidatePage(c, def) {
  prect(c, 122, 43, 718, 526, "#000");
  if (perspHasData() && S.mfdPage === "Databases") {
    const d = perspData();
    def = { ...def, panels: [
      ["Active Databases (real subset)", [
        "Navigation|FAA CIFP " + d.meta.cycle,
        "Charts|FAA d-TPP " + (d.chartMeta ? d.chartMeta.cycle : "?"),
        "Geography|Natural Earth 10m",
        "Terrain|---- not bundled", "Obstacles|---- not bundled",
        "SafeTaxi|---- not bundled"]],
      ["Coverage", ["Centre|" + d.meta.centre,
        "Airports|" + d.meta.counts.airports,
        "Procedures|" + (d.meta.counts.approaches +
          d.meta.counts.stars + d.meta.counts.sids),
        "Static cycle — may be stale"]]] };
  }
  if (S.mfdPage === "GPS Status") {
    const [la, lo] = fmtLatLon(S.sim);
    def = { ...def, panels: [
      ["GPS Position (demo)", ["Lat|" + la, "Lon|" + lo,
        "Alt|" + Math.round(S.sim.alt) + " FT", "EPU|---- NM"]],
      ["Satellites", ["SV list|?", "Signal bars|?"]],
      ["Receiver", ["GPS 1|?", "GPS 2|?", "SBAS/WAAS|?"]]] };
  }
  if (S.mfdPage === "Trip Planning") {
    // Phase 1C: computed From/To/Distance/ETE from the active FPL
    // + NOAA sunrise/sunset at destination (legacy Trip pattern).
    const legs = fplLegStats(S.nav.active);
    const dis = legs.reduce((a, l) => a + (l.dis || 0), 0);
    const sun = tripSun();
    def = { ...def, panels: [
      ["Trip Plan (computed)", [
        "From|" + (S.nav.active[0] || "P.POS"),
        "To|" + (S.nav.active[S.nav.active.length - 1] || "----"),
        "Distance|" + (S.nav.active.length
          ? dis.toFixed(1) + " NM" : "---- NM"),
        "ETE|" + (S.nav.active.length && S.sim.gs > 20
          ? Math.floor(dis / S.sim.gs) + ":" +
            String(Math.round(dis / S.sim.gs % 1 * 60)).padStart(2, "0")
          : "--:--")]],
      ["Sunrise / Sunset (NOAA)", [
        "At|" + sun.at, "Sunrise (local)|" + sun.sunrise,
        "Sunset (local)|" + sun.sunset, "Date|" + sun.date]],
      ...def.panels.slice(1)] };
  }
  const sub = S.pageSub[S.mfdPage];
  const panels = (sub && def.subs && def.subs[sub])
    ? [def.subs[sub], ...def.panels] : def.panels;
  const cols = panels.length > 2 ? 2 : 1;
  const rows = Math.ceil(panels.length / cols);
  const areaY = 52, areaH = 478, gap = 10;
  const ph = (areaH - gap * (rows - 1)) / rows;
  panels.forEach(([title, lines], i) => {
    const x0 = 130 + (i % cols) * 356, y0 = areaY + Math.floor(i / cols) * (ph + gap);
    const x1 = cols === 2 ? x0 + 348 : 832, y1 = y0 + ph;
    nPanel(c, x0, y0, x1, y1, title + (i === 0 && sub ? " (candidate)" : ""));
    lines.forEach((ln, j) => {
      const [a, b] = ln.split("|");
      const y = y0 + 34 + j * 27;
      if (y > y1 - 12) return;
      // Font-anchor audit: shrink to fit panel inner width using
      // advance sums (native px = guest * s), never overflow.
      const inner = x1 - x0 - 28;
      const size = fitTextSize(a + (b ? "   " + b : ""), inner, 16, 11);
      mtxt(c, a, x0 + 14, y, size, "#ddd");
      if (b) mtxt(c, b, x1 - 14, y, size, CYAN, "right");
    });
  });
  mtxt(c, "CANDIDATE layout/values (?) — " + def.src + "; not captured",
       481, 552, 13, "#fa8", "center");
}

function drawMapPageReal(c, kind) {
  const wx = perspData().wx;
  if (kind === "IFR/VFR Charts") {
    const aptId = S.wptSel ||
      (perspNearest("APT", 1)[0] || {}).id || "KCDW";
    const tabs = { DP: "STAR", STAR: "STAR", APR: "APR", Info: "INFO" };
    const tab = tabs[S.chartTab] || "APR";
    let list = perspCharts(aptId, tab);
    if (!list.length) list = perspCharts(aptId);
    S.chartSel = clamp(S.chartSel, 0, Math.max(0, list.length - 1));
    const sel = list[S.chartSel];
    prect(c, 122, 43, 718, 526, "#222");
    // Phase 1C FliteCharts header: Airport + Approach boxes, no
    // invented cycle strip (cycle is on AUX Databases/System).
    drawChartHeader(c, aptId, sel ? sel.name
      : tab === "INFO" ? "INFO" : "");
    // Plate image (FAA d-TPP public domain) when bundled.
    const imgSrc = sel && perspData().chartImgs[sel.pdf];
    let drew = false;
    if (imgSrc && typeof Image !== "undefined") {
      const im = perspImage(imgSrc);
      if (im) {
        const sc = Math.min(470 / im.naturalWidth, 452 / im.naturalHeight);
        c.drawImage(im, 140, 98, im.naturalWidth * sc,
          im.naturalHeight * sc);
        drew = true;
      }
    }
    if (!drew) {
      prect(c, 140, 98, 460, 452, "#e8e4d8", "#888");
      mtxt(c, aptId, 370, 142, 26, "#222", "center");
      mtxt(c, sel ? sel.name : "No chart in subset", 370, 174, 16, "#444", "center", null, { maxW: 430 });
      mtxt(c, sel ? sel.pdf : "", 370, 198, 14, "#666", "center");
      mtxt(c, "plate image loading / not bundled", 370, 520, 13, "#a60", "center");
    }
    nPanel(c, 620, 52, 833, 562, aptId + " Charts " + tab);
    list.slice(0, 14).forEach((ch, i) => {
      const y = 82 + i * 30;
      if (i === S.chartSel) prect(c, 626, y - 13, 200, 26, "rgba(0,240,241,.18)");
      mtxt(c, ch.name, 634, y, 14,
           i === S.chartSel ? CYAN : "#fff", null, null,
           { maxW: 188 }); });
    mtxt(c, "FAA d-TPP · layout candidate", 634, 545, 12, "#fa8");
    return;
  }
  const dark = kind === "Traffic Map" || kind === "Stormscope";
  drawRealMap(c, 470, 400, 150 / S.sim.rangeNm, [122, 43, 840, 569],
    { dark, northUp: kind === "Stormscope",
      nexrad: kind === "Weather Data Link" &&
        ["NEXRAD", "Echo Top", "CLD Top"].includes(S.wxProd),
      ltng: kind === "Stormscope" || S.wxProd === "XM LTNG",
      metar: kind === "Weather Data Link" && S.wxProd === "METAR",
      traffic: kind === "Traffic Map" ? true : undefined });
  mapChrome(c, 122, kind === "Stormscope");
  rangeArc(c, 470, 400, 150);
  c.save(); c.translate(470, 400);
  c.rotate(kind === "Stormscope" ? 0 : S.sim.hdg * Math.PI / 180);
  ownship(c, 0, 0, 19); c.restore();
  if (kind === "Weather Data Link") {
    cellBox(c, 720, 50);
    const prod = S.wxProd;
    nPanel(c, 140, 60, 430, 210, "Weather " + prod);
    const lines = [...wxProdLines(prod), ["Attribution", dataAttribution()]];
    if (prod === "METAR" && wx) {
      const near = perspNearest("APT", 6)
        .find(w => wx.metars[w.id]);
      if (near) { lines.push([near.id, wx.metars[near.id].cat]);
        lines.push([wx.metars[near.id].raw.slice(0, 36), ""]); }
    }
    if (prod === "SIG/AIR" && wx)
      (wx.sigair || []).slice(0, 3)
        .forEach(sg => lines.push([sg.kind, sg.id.slice(0, 22)]));
    if (prod === "CELL MOV" && wx)
      (wx.cells || []).slice(0, 3).forEach(cl =>
        lines.push(["Cell", ang3(cl.dir) + "/" + cl.kt + "KT"]));
    lines.slice(0, 5).forEach(([a, b], i) => {
      mtxt(c, a.slice(0, 36), 154, 92 + i * 26, 14, "#ddd");
      if (b) mtxt(c, String(b).slice(0, 20), 416, 92 + i * 26, 14, CYAN, "right"); });
  }
  if (kind === "Traffic Map")
    mtxt(c, "Demo targets (no live traffic feed) · " + S.sim.rangeNm + "NM",
      470, 175, 14, "#fff", "center");
  if (kind === "Stormscope")
    mtxt(c, "STRMSCP " + S.sim.rangeNm + "NM · " +
      (wx && wx.live && wx.live.LTNG ? "LIVE LTNG" : "SAMPLE LTNG"),
      470, 150, 15, "#0ff", "center");
  prect(c, 122, 546, 360, 22, "rgba(0,0,0,.75)");
  mtxt(c, dataAttribution() + " · layout candidate", 130, 557, 13, "#ddd");
}
function drawMapPage(c, kind) {
  if (perspInCoverage() && kind !== "TAWS-B") {
    drawMapPageReal(c, kind); return;
  }
  // Map-family candidate pages over the original map base.
  mapBase(c, 122, 840, [["DESOT",0.36,62],["AYOBU",0.66,66],["OGUCO",0.30,118],
    ["LENEXA",0.74,205],["OLATH",0.60,292],["KOJC",0.72,322],["KIXD",0.52,398]]);
  mapChrome(c, 122, kind === "TAWS-B");
  rangeArc(c, 470, 400, 150);
  if (kind === "Traffic Map") {
    c.strokeStyle = "#fff"; c.setLineDash([4, 4]);
    [60, 120, 180].forEach(r => { c.beginPath(); c.arc(470, 400, r, 0, 7); c.stroke(); });
    c.setLineDash([]);
    const tsc = 150 / S.sim.rangeNm;
    S.sim.traffic.forEach(t => {
      const tx = 470 + t.dx * tsc - S.sim.panE * tsc;
      const ty = 400 - t.dy * tsc + S.sim.panN * tsc;
      drawSym(c, "traffic", tx, ty, 22, 22,
        { rotate: t.dh * Math.PI / 180 });
      const rel = Math.round((t.alt - S.sim.alt) / 100);
      mtxt(c, (rel > 0 ? "+" : "") + rel +
        (t.vs > 200 ? "↑" : t.vs < -200 ? "↓" : ""), tx + 14, ty, 13, "#fff");
    });
    mtxt(c, S.sim.rangeNm + "NM", 470, 175, 15, "#fff", "center");
  } else if (kind === "Stormscope") {
    c.strokeStyle = "#0ff"; [50, 100, 150, 200].forEach(r => {
      c.beginPath(); c.arc(470, 400, r, Math.PI, 2 * Math.PI); c.stroke(); });
    mtxt(c, "STRMSCP 25NM (candidate)", 470, 150, 15, "#0ff", "center");
  } else if (kind === "Weather Data Link") {
    c.fillStyle = "rgba(30,160,60,.45)";
    c.beginPath(); c.ellipse(560, 240, 170, 80, 0.4, 0, 7); c.fill();
    c.fillStyle = "rgba(230,200,40,.45)";
    c.beginPath(); c.ellipse(610, 220, 90, 45, 0.4, 0, 7); c.fill();
    mtxt(c, "NEXRAD (candidate depiction)", 560, 150, 15, "#fff", "center");
    cellBox(c, 720, 50);
  } else if (kind === "TAWS-B") {
    c.fillStyle = "rgba(200,40,30,.35)";
    c.beginPath(); c.ellipse(640, 200, 130, 70, 0.3, 0, 7); c.fill();
    c.fillStyle = "rgba(230,200,40,.35)";
    c.beginPath(); c.ellipse(600, 260, 180, 90, 0.3, 0, 7); c.fill();
    mtxt(c, "REL TERRAIN (candidate)", 600, 130, 15, "#fff", "center");
  } else if (kind === "IFR/VFR Charts") {
    drawChartHeader(c, "KIXD", "AIRPORT DIAGRAM");
    prect(c, 300, 110, 380, 400, "#e8e4d8", "#888");
    pline(c, [[470, 150], [455, 470]], "#666", 26);
    pline(c, [[360, 430], [620, 250]], "#666", 22);
    mtxt(c, "18", 474, 165, 16, "#fff", "center");
    mtxt(c, "36", 452, 455, 16, "#fff", "center");
    mtxt(c, "candidate chart depiction — no chart data", 490, 492, 13, "#a60", "center");
  }
  c.save(); c.translate(470, 400); c.rotate(S.sim.hdg * Math.PI / 180);
  ownship(c, 0, 0, 19); c.restore();
  mtxt(c, "CANDIDATE — " + PAGE_DEFS[kind].src + "; not captured",
       481, 545, 13, "#fa8", "center");
}
function drawEISSub(c) {
  // EIS Anti-Ice / Initial Usable Fuel subpages (rows verbatim,
  // page layout candidate — manual §9, pp99-106).
  const e = simEngine();
  prect(c, 122, 43, 718, 526, "#000");
  if (S.mfdRow === "Anti-Ice") {
    nPanel(c, 140, 60, 560, 420, "Anti-Ice – TKS");
    mtxt(c, "Mode: " + S.antiIce, 160, 100, 20, CYAN);
    [["L", 220], ["R", 340]].forEach(([lab, bx]) => {
      prect(c, bx, 140, 44, 200, "#101010", "#555");
      if (e.tks !== null) prect(c, bx, 140 + 200 * 0.35, 44, 200 * 0.65, PT.green);
      mtxt(c, lab, bx + 22, 366, 18, "#fff", "center");
      mtxt(c, String(e.tks === null ? "?" : e.tks), bx + 22, 392, 18, "#fff", "center");
    });
    mtxt(c, "GAL", 300, 392, 14, "#bbb", "center");
    nPanel(c, 580, 60, 824, 420, "Time Remaining");
    [["Max", "?"], ["High", "?"], ["Norm", "?"]]
      .forEach(([lab, val], i) => {
        mtxt(c, lab, 600, 110 + i * 44, 18, "#ddd");
        mtxt(c, val, 804, 110 + i * 44, 18, CYAN, "right"); });
  } else if (S.mfdRow === "Initial Usable Fuel") {
    nPanel(c, 140, 60, 700, 420, "Initial Usable Fuel");
    const af = PERSP.airframes[perspAirframe];
    mtxt(c, "Fuel capacity: " + af.fuelGal + " GAL", 160, 110, 20, "#ddd");
    mtxt(c, "Initial usable: " + (S.fuelInit || "?") + " GAL", 160, 156, 20, CYAN);
    mtxt(c, "Full / Tabs / Undo softkeys (verbatim row);", 160, 210, 16, "#bbb");
    mtxt(c, "values candidate — not captured.", 160, 236, 16, "#bbb");
  }
  mtxt(c, "CANDIDATE layout — manual §9; softkey row verbatim",
       481, 545, 13, "#fa8", "center");
}
function drawMFD(c) {
  const title = (S.mfdRow && S.mfdRow !== "Map Opt" &&
                 S.mfdRow !== "Checklist Ops" ? S.mfdRow : null) || (S.mfdGroup === "Map" ? "Map – " + S.mfdPage :
                S.mfdGroup === "EIS" ? "EIS – " + S.mfdPage :
                S.mfdGroup + " – " + (S.mfdPage === "Airport Info" ? "Airport Information" : S.mfdPage));
  const engine = S.mfdPage === "Engine" && !S.mfdRow;
  // Guest transform anisotropic full-frame (slice 10): inner MFD
  // units are native display px, mapped display->guest by
  // (1/sx, 1/sy) then guest->raster (1.25, 902/768); y0=0.
  c.save();
  const kx = (c.canvas.width || 1280) / 1280, ky = (c.canvas.height || 902) / 902;
  c.setTransform(1.25 * kx, 0, 0, (902 / 768) * ky, 0, 0);
  c.transform(1 / PERSP.guest.sx, 0, 0, 1 / PERSP.guest.sy, 0, 0);
  if (engine) drawEnginePage(c);
  else {
    prect(c, 0, 43, 840, 526, "#000");
    if (S.mfdRow === "Anti-Ice" || S.mfdRow === "Initial Usable Fuel") drawEISSub(c);
    else if ((!S.mfdRow || S.mfdRow === "Map Opt") && S.mfdPage === "Navigation Map") drawNavMap(c);
    else if (!S.mfdRow && S.mfdPage === "Airport Info") { drawWPT(c); drawAirportSub(c); }
    else if (!S.mfdRow && S.mfdPage === "Weight and Balance") drawAuxWB(c);
    else if (!S.mfdRow && ["Active Flight Plan",
             "Standby Flight Plan"].includes(S.mfdPage)) drawFPL(c);
    else if (!S.mfdRow && S.mfdPage === "Flight Plan Catalog")
      drawCatalog(c);
    else if ((!S.mfdRow || S.mfdRow === "Checklist Ops") &&
             S.mfdPage === "Checklist") drawChecklist(c);
    else if (!S.mfdRow && S.mfdPage === "Nearest Airports") drawNRST(c);
    else if (!S.mfdRow && perspInCoverage() &&
             NRST_KINDS[S.mfdPage])
      drawNrstReal(c, NRST_KINDS[S.mfdPage], S.mfdPage);
    else if (!S.mfdRow && perspHasData() && WPT_KINDS[S.mfdPage])
      drawWptKindReal(c, WPT_KINDS[S.mfdPage]);
    else if (!S.mfdRow && ["Traffic Map","Stormscope","Weather Data Link","TAWS-B","IFR/VFR Charts"].includes(S.mfdPage))
      drawMapPage(c, S.mfdPage);
    else if (!S.mfdRow && PAGE_DEFS[S.mfdPage]) drawCandidatePage(c, PAGE_DEFS[S.mfdPage]);
    else {
      mtxt(c, title.toUpperCase(), 480, 240, 22, "#fff", "center");
      mtxt(c, PERSP.mfdRows[S.mfdRow || S.mfdPage] ?
        "page contents depiction placeholder; softkey row verbatim" :
        "page + softkey row not captured — placeholder, not invented",
        480, 275, 15, "#fa8", "center");
      if (S.mfdRow === "Anti-Ice") mtxt(c, "Anti-Ice: " + S.antiIce, 480, 320, 18, "#ddd", "center");
      if (S.mfdRow === "Initial Usable Fuel")
        mtxt(c, "Initial Usable Fuel (behaviour not captured)", 480, 320, 16, "#ddd", "center");
    }
    drawEISStrip(c);
  }
  topBarMFD(c, title);
  softRowNative(c, mfdRowLabels(), (i, s) =>
    (s === "Assist" && S.assist) || (S.mfdRow === "Anti-Ice" && s === S.antiIce) ||
    (engine && s === "Engine") ||
    (S.mfdRow === "Map Opt" && !!S.mapOpts[s]) ||
    (S.mfdPage === "Airport Info" && s === S.airportSub) ||
    (!!PAGE_DEFS[S.mfdPage] && S.pageSub[S.mfdPage] === s) ||
    !!S.pageOpts[S.mfdPage + ":" + s]);
  c.restore();
}

// Slice 22: canvas backing store follows displayed size x DPR
// (capped 3200 wide) so vector drawing stays crisp at any layout
// scale; draw transforms scale by backing/1280x902 above.
function perspFitCanvas(cv) {
  if (!cv || !cv.clientWidth) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  const w = Math.min(3200, Math.round(cv.clientWidth * dpr));
  const h = Math.round(w * 902 / 1280);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
}
function perspRender() {
  if (typeof document === "undefined") return;
  const p = document.getElementById("persp-pfd"), m = document.getElementById("persp-mfd");
  perspFitCanvas(p); perspFitCanvas(m);
  if (p) drawPFD(p.getContext("2d"));
  if (m) drawMFD(m.getContext("2d"));
  const pt = document.getElementById("persp-pages");
  if (pt && pt.dataset.group !== S.mfdGroup) {
    pt.dataset.group = S.mfdGroup; pt.innerHTML = "";
    PERSP.mfdPages[S.mfdGroup].forEach(pg => {
      const b = document.createElement("button");
      b.className = "key"; b.textContent = pg; b.dataset.page = pg;
      b.addEventListener("click", () => perspSetMFD(S.mfdGroup, pg));
      pt.appendChild(b);
    });
  }
  // DOM pressed-state only when selection changed: querySelectorAll +
  // classList writes every frame forced style work at 60 fps.
  const selKey = S.mfdGroup + "|" + S.mfdPage + "|" + (S.mfdRow || "");
  if (perspRender._sel !== selKey) { perspRender._sel = selKey;
    document.querySelectorAll("[data-group]").forEach(b =>
      b.classList.toggle("pressed", b.dataset.group === S.mfdGroup));
    document.querySelectorAll("[data-page]").forEach(b =>
      b.classList.toggle("pressed", b.dataset.page === S.mfdPage && !S.mfdRow)); }
}
function perspSetAirframe(a) {
  if (!PERSP.airframes[a]) return false;
  perspAirframe = a;
  if (!S.sim.running) seedFuel();
  S.pfdRow = "top"; S.pfdStack = []; S.popup = null; S.engineWindow = false;
  perspRender(); return true;
}
function canvasSoftIndex(canvas, ev) {
  const r = canvas.getBoundingClientRect();
  const x = (ev.clientX - r.left) * PERSP.raster.w / r.width;
  const y = (ev.clientY - r.top) * PERSP.raster.h / r.height;
  if (y < PERSP.geom.softY * PERSP.raster.h) return -1;
  return Math.min(11, Math.max(0, Math.floor(x / (PERSP.raster.w / 12))));
}
if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", () => {
    // MFD page-group tabs + page tabs (captured groups/pages)
    const gt = document.getElementById("persp-groups"), pt = document.getElementById("persp-pages");
    function buildPages() {
      if (!pt) return; pt.innerHTML = "";
      PERSP.mfdPages[S.mfdGroup].forEach(pg => {
        const b = document.createElement("button");
        b.className = "key"; b.textContent = pg; b.dataset.page = pg;
        b.addEventListener("click", () => perspSetMFD(S.mfdGroup, pg));
        pt.appendChild(b);
      });
    }
    if (gt) PERSP.mfdGroups.forEach(g => {
      const b = document.createElement("button");
      b.className = "key"; b.textContent = g; b.dataset.group = g;
      b.addEventListener("click", () => { perspSetMFD(g); buildPages(); perspRender(); });
      gt.appendChild(b);
    });
    buildPages();
    // Slice 17: original vector bezel/GMC/GCU artwork traced from
    // measured geometry (native unit + panel control rects). The
    // SVG layer carries panel shading, printed labels, arrows,
    // screws and dividers; HTML buttons are the visual keys/knobs
    // themselves, positioned on the exact rects/centres, so hit
    // areas coincide with the artwork. If the private overlay
    // supplies panel images (generic panels seam), they replace
    // the SVG art and the same buttons become transparent hit
    // areas over them; absent overlay = public vector art.
    const pct = (v, total) => (100 * v / total) + "%";
    const panelImg = name => (typeof PERSP_ASSETS !== "undefined" &&
      PERSP_ASSETS && PERSP_ASSETS.panels && PERSP_ASSETS.panels[name] &&
      PERSP_ASSETS.panels[name].src) || null;
    const mkBtn = (parent, cls, label, rect, W, H, onClick, title) => {
      const b = document.createElement("button");
      b.className = cls; if (title) b.title = title;
      b.setAttribute("aria-label", title || label);
      const span = document.createElement("span");
      span.textContent = label; b.appendChild(span);
      b.style.left = pct(rect[0], W); b.style.top = pct(rect[1], H);
      b.style.width = pct(rect[2] - rect[0], W);
      b.style.height = pct(rect[3] - rect[1], H);
      b.addEventListener("click", () => {
        if (b.dataset.dragged) { delete b.dataset.dragged; return; }
        b.classList.add("pressed"); setTimeout(() => b.classList.remove("pressed"), 220);
        onClick();
      });
      parent.appendChild(b); return b;
    };
    const knobName = label => label.replace("COM VOL/SQ", "COMVOL")
      .replace("NAV VOL/ID", "NAVVOL")
      .replace("/PAN", "").replace(" PUSH SYNC", "").replace(" PUSH PAN", "")
      .replace(" PUSH CRSR", "").replace("COM/NAV/CRS/XPDR PUSH 1/2 CRS CTR", "MULTI")
      .replace("VOL PUSH SQ/ID", "VOL");
    const attachTurn = (b, name) => {
      let lastY = null, acc = 0;
      b.addEventListener("pointerdown", e => { lastY = e.clientY; acc = 0;
        b.setPointerCapture && e.pointerId !== undefined &&
          b.setPointerCapture(e.pointerId); });
      b.addEventListener("pointermove", e => {
        if (lastY === null) return;
        acc += lastY - e.clientY; lastY = e.clientY;
        const steps = Math.trunc(acc / 14);
        if (steps) { acc -= steps * 14; b.dataset.dragged = "1";
          perspKnob(name, steps, { coarse: e.shiftKey }); }
      });
      b.addEventListener("pointerup", () => { lastY = null; });
      b.addEventListener("wheel", e => { e.preventDefault();
        perspKnob(name, e.deltaY < 0 ? 1 : -1, { coarse: e.shiftKey });
      }, { passive: false });
    };
    const mkKnob = (parent, cls, label, x, y, hitR, visR, W, H, onClick) => {
      const name = knobName(label);
      const b = mkBtn(parent, cls, "", [x - hitR, y - hitR, x + hitR, y + hitR],
                      W, H, onClick || (() => perspKnobPush(name)),
                      label + " — drag/wheel to turn, click to push");
      const face = document.createElement("span");
      face.className = "knobface";
      const d = 100 * visR / hitR;
      face.style.width = d + "%"; face.style.height = d + "%";
      b.appendChild(face); attachTurn(b, name); return b;
    };
    const artLayer = (parent, name, svg) => {
      const d = document.createElement("div");
      d.className = "art"; d.setAttribute("aria-hidden", "true");
      const src = panelImg(name);
      if (src) { d.classList.add("photo"); d.style.backgroundImage =
                   "url(" + src + ")"; parent.classList.add("ghost"); }
      else d.innerHTML = svg;
      parent.insertBefore(d, parent.firstChild); return d;
    };
    const screw = (x, y, r) =>
      `<circle cx="${x}" cy="${y}" r="${r}" class="screw"/><circle cx="${x}" cy="${y}" r="${r * 0.32}" class="screwhole"/>`;
    const txt = (x, y, s, size, cls, anchor) =>
      `<text x="${x}" y="${y}" font-size="${size}" class="${cls || "lab"}" text-anchor="${anchor || "middle"}">${s}</text>`;
    const tri = (x, y, s, dir) => dir === "up"
      ? `<path d="M${x} ${y - s} L${x + s} ${y + s * 0.7} L${x - s} ${y + s * 0.7} Z" class="tri"/>`
      : `<path d="M${x} ${y + s} L${x + s} ${y - s * 0.7} L${x - s} ${y - s * 0.7} Z" class="tri"/>`;
    const DEFS = `<defs>
      <linearGradient id="pg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#3d3d3d"/><stop offset=".5" stop-color="#343434"/>
        <stop offset="1" stop-color="#2b2b2b"/></linearGradient>
      <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#2a2a2a"/><stop offset="1" stop-color="#171717"/></linearGradient>
      <radialGradient id="kg" cx=".38" cy=".34" r=".85">
        <stop offset="0" stop-color="#5a5a5a"/><stop offset=".55" stop-color="#333"/>
        <stop offset="1" stop-color="#141414"/></radialGradient></defs>`;
    function bezelSVG(isPFD) {
      const B = PERSP.bezel, knobs = isPFD ? B.pfdKnobs : B.mfdKnobs;
      let s = `<svg viewBox="0 0 1352 976" preserveAspectRatio="none">${DEFS}
        <rect width="1352" height="976" fill="url(#pg)"/>
        <polygon points="164,0 1188,0 1188,76 164,76" fill="url(#bg)"/>
        <polygon points="164,844 1188,844 1188,976 164,976" fill="url(#bg)"/>
        <rect x="160" y="72" width="1032" height="776" fill="none" stroke="#101010" stroke-width="5"/>
        ${txt(B.garmin[0], B.garmin[1] + 6, "GARMIN", 18, "garminlab")}`;
      B.screws.forEach(([x, y]) => { s += screw(x, y, 17); });
      // Slice 22 label metrics measured on native 1110x751 unit
      // (white-pixel bands, artwork = native x*1.218, y*1.299):
      // top labels cap 7-8 native px, baseline 4-9 artwork px above
      // knob face (COM 169, BARO 320, RANGE 517, FMS 850, NAV 168);
      // PUSH cap ~4 native px, baselines +11/+23 below face;
      // PAN cap 8, VOL/EMERG/DEFAULT cap 4-6. Font sizes below are
      // artwork px matching those caps/widths; no label pair is
      // closer than 12 artwork px baseline-to-cap.
      knobs.forEach(([label, x, y, hitR, visR, top, bottom]) => {
        if (top) s += txt(x, y - visR - (label === "RANGE/PAN" ? 8 : 4),
                          top, 17, "lab strong");
        if (bottom) {
          const words = bottom.split(" ");
          if (label.includes("VOL") && x > 676) // PFD: right-below knob
            s += txt(x + 24, y + 36, "VOL PUSH", 10, "lab small") +
                 txt(x + 24, y + 49, "SQ", 10, "lab small");
          else if (label.includes("VOL")) // MFD: below knob, one line
            s += txt(x, y + visR + 13, bottom, 10, "lab small");
          else if (label === "FMS") // one line: PUSH CRSR
            s += txt(x, y + visR + 14, bottom, 11, "lab small");
          else if (words.length > 1)
            s += txt(x, y + visR + 11, words[0], 10, "lab small") +
                 txt(x, y + visR + (label === "RANGE/PAN" ? 27 : 23),
                     words.slice(1).join(" "),
                     label === "RANGE/PAN" ? 15 : 11, "lab");
          else s += txt(x, y + visR + 14, bottom, 11, "lab");
        }
      });
      if (isPFD) {
        // SD slot with card, left of COM/BARO column; flip-flop
        // EMERG sublabel; DEFAULT MAP under CLR; RANGE arrows.
        s += `<rect x="1210" y="180" width="15" height="128" rx="4" fill="#0d0d14" stroke="#555"/>
          <rect x="1213" y="196" width="9" height="96" fill="#2b3a9e"/>
          ${txt(1225, 140, "EMERG", 9, "lab small", "start")}
          ${txt(1222, 806, "DEFAULT", 9, "lab small", "start")}${txt(1222, 819, "MAP", 9, "lab small", "start")}
          ${tri(1276, 557 - 48, 11, "up")}${tri(1276, 557 + 48, 11, "down")}
          ${tri(1276 - 48, 557, 11, "down").replace("class=\"tri\"", "class=\"tri\" transform=\"rotate(90 1228 557)\"")}
          ${tri(1276 + 48, 557, 11, "down").replace("class=\"tri\"", "class=\"tri\" transform=\"rotate(-90 1324 557)\"")}
          ${txt(1222, 532, "−", 18, "lab")}${txt(1330, 532, "+", 16, "lab")}`;
      } else {
        // MFD: blue tuning arrows around NAV/VOL (native artwork),
        // SD cover below NAV, right strip blank.
        const arc = (x, y, r, a0, a1) => {
          const p = a => [x + r * Math.cos(a), y + r * Math.sin(a)];
          const [x0, y0] = p(a0), [x1, y1] = p(a1);
          return `<path d="M${x0} ${y0} A${r} ${r} 0 0 1 ${x1} ${y1}" class="bluearc"/>` +
            tri(x1, y1, 10, "down");
        };
        s += arc(76, 61, 42, -2.4, -0.7) + arc(76, 61, 42, 0.7, 2.4) +
             arc(76, 211, 58, -2.6, -0.5) + arc(76, 211, 58, 0.5, 2.6) +
             `<polygon points="96,268 142,292 96,316" fill="#2e2e2e" stroke="#222"/>`;
      }
      return s + "</svg>";
    }
    const buildUnit = (id, isPFD, press) => {
      const unit = document.getElementById(id); if (!unit) return;
      const B = PERSP.bezel;
      artLayer(unit, isPFD ? "bezelPfd" : "bezelMfd", bezelSVG(isPFD));
      (isPFD ? B.pfdKnobs : B.mfdKnobs).forEach(([label, x, y, hitR, visR]) =>
        mkKnob(unit, "knobbtn", label, x, y, hitR, visR, B.w, B.h));
      const flip = isPFD ? B.pfdFlip : B.mfdFlip;
      mkBtn(unit, "key bezelkey flip", "⇄", flip, B.w, B.h,
            () => perspFlipFlop(isPFD ? "COM" : "NAV"),
            (isPFD ? "COM" : "NAV") + " flip-flop");
      if (isPFD) B.pfdKeys.forEach(([label, soft, rect]) =>
        mkBtn(unit, "key bezelkey", label, rect, B.w, B.h,
              () => perspBezelKey(soft), soft));
      for (let i = 0; i < 12; i++) {
        // Slice 23: centre from the display rect, not a free
        // constant — identical expression to the onscreen cell
        // centre (display.x + (i+0.5)*display.w/12), so button and
        // cell centres coincide exactly at every scale. Equals
        // B.softkeyX0 + i*B.softkeyPitch (asserted in tests).
        const cx = B.display[0] + (i + 0.5) * B.display[2] / 12,
              cy = B.softkeyY;
        mkBtn(unit, "softkey", "▲",
          [cx - B.softkeyRect[0] / 2, cy - B.softkeyRect[1] / 2,
           cx + B.softkeyRect[0] / 2, cy + B.softkeyRect[1] / 2],
          B.w, B.h, () => press(i), "Softkey " + (i + 1));
      }
    };
    buildUnit("unit-pfd", true, perspPressPFD);
    buildUnit("unit-mfd", false, perspPressMFD);
    const gmcPanel = document.getElementById("persp-gmc-panel");
    if (gmcPanel) {
      const [gw, gh] = PERSP.gmc.native, G = PERSP.gmc;
      let s = `<svg viewBox="0 0 800 270" preserveAspectRatio="none">${DEFS}
        <rect width="800" height="270" rx="26" fill="#2e343b"/>
        <rect width="800" height="270" rx="26" fill="url(#pg)" opacity=".55"/>
        ${G.dividers.map(x => x === 462
          ? `<line x1="462" y1="34" x2="462" y2="76" class="divider"/><line x1="462" y1="108" x2="462" y2="180" class="divider"/><line x1="462" y1="212" x2="462" y2="252" class="divider"/>`
          : `<line x1="${x}" y1="34" x2="${x}" y2="252" class="divider"/>`).join("")}
        ${G.screws.map(([x, y]) => screw(x, y, 9)).join("")}
        <circle cx="${G.lamp[0]}" cy="${G.lamp[1]}" r="${G.lamp[2]}" fill="#c9a86a" stroke="#7a6238"/>
        ${txt(106, 34, "HDG", 27, "lab strong")}${txt(693, 34, "ALT SEL", 27, "lab strong")}
        ${txt(106, 168, "PUSH SYNC", 19, "lab")}${txt(693, 168, "PUSH SYNC", 19, "lab")}
        ${txt(462, 92, "DN", 20, "lab")}${txt(462, 196, "UP", 20, "lab")}
        <line x1="462" y1="104" x2="462" y2="178" class="divider"/>
        ${tri(462, 100, 8, "up")}${tri(462, 182, 8, "down")}`;
      // White marker triangles above keys (FD marker sits between
      // AP and FD, as printed).
      G.keys.forEach(([label, r]) => {
        if (label !== "ALT") s += tri((r[0] + r[2]) / 2, r[1] - 16, 11, "down");
      });
      // Pitch wheel: ribbed thumbwheel in a slot.
      const [wx1, wy1, wx2, wy2] = G.pitchWheel;
      s += `<rect x="${wx1}" y="${wy1}" width="${wx2 - wx1}" height="${wy2 - wy1}" rx="10" fill="#15181c" stroke="#4a5058"/>`;
      for (let y = wy1 + 8; y < wy2 - 4; y += 9)
        s += `<line x1="${wx1 + 7}" y1="${y}" x2="${wx2 - 7}" y2="${y}" stroke="#3c424a" stroke-width="3"/>`;
      artLayer(gmcPanel, "gmc", s + "</svg>");
      mkKnob(gmcPanel, "hwknob", "HDG PUSH SYNC", G.hdgKnob[0], G.hdgKnob[1],
             G.hdgKnob[2], G.knobVisualR, gw, gh);
      mkKnob(gmcPanel, "hwknob", "ALT SEL PUSH SYNC", G.altKnob[0], G.altKnob[1],
             G.altKnob[2], G.knobVisualR, gw, gh);
      const wheelBtn = mkBtn(gmcPanel, "wheelbtn", "", G.pitchWheel, gw, gh,
            () => setStatus("DN/UP pitch wheel — drag to set VS."),
            "DN/UP pitch wheel — drag/wheel");
      attachTurn(wheelBtn, "DN/UP");
      G.keys.forEach(([label, rect]) =>
        mkBtn(gmcPanel, "key hwkey" + (label === "LVL" ? " lvl" : "") +
              (label === "AP" ? " apkey" : ""), label, rect, gw, gh,
              () => perspPressGMC(label), "GMC " + label));
    }
    const gcuPanel = document.getElementById("persp-gcu-panel");
    if (gcuPanel) {
      const [gw, gh] = PERSP.gcu.native, C = PERSP.gcu;
      let s = `<svg viewBox="0 0 748 664" preserveAspectRatio="none">${DEFS}
        <rect width="748" height="664" rx="30" fill="url(#pg)"/>
        <rect x="14" y="14" width="448" height="306" rx="18" fill="none" stroke="#262626" stroke-width="3"/>
        ${screw(28, 300, 8)}${screw(720, 300, 8)}
        <circle cx="248" cy="26" r="9" fill="#777"/>
        ${txt(99, 36, "RANGE", 25, "lab strong")}
        ${txt(72, 168, "PUSH", 17, "lab")}${txt(126, 168, "PAN", 19, "lab strong")}
        ${tri(99, 152, 9, "down")}${txt(34, 84, "−", 24, "lab")}${txt(164, 84, "+", 22, "lab")}
        ${tri(99, 48, 10, "up")}${tri(45, 102, 10, "down").replace("class=\"tri\"", "class=\"tri\" transform=\"rotate(90 45 102)\"")}
        ${tri(153, 102, 10, "down").replace("class=\"tri\"", "class=\"tri\" transform=\"rotate(-90 153 102)\"")}
        ${txt(385, 36, "FMS", 25, "lab strong")}
        ${txt(385, 166, "PUSH", 17, "lab")}${txt(385, 188, "CRSR", 19, "lab")}
        ${txt(674, 30, "COM/NAV", 23, "lab strong")}${txt(674, 54, "CRS/XPDR", 23, "lab strong")}
        ${txt(674, 166, "PUSH 1/2", 17, "lab")}${txt(674, 188, "CRS CTR", 17, "lab")}
        ${txt(674, 214, "VOL", 23, "lab strong")}
        ${txt(674, 300, "PUSH", 16, "lab")}${txt(674, 320, "SQ/ID", 16, "lab")}
        ${txt(538, 122, "VFR", 17, "lab")}
        <path d="M538 130 L538 154 L552 154" fill="none" stroke="#ccc" stroke-width="2"/>
        ${txt(492, 292, "EMERG", 16, "lab")}${tri(492, 274, 7, "up")}`;
      artLayer(gcuPanel, "gcu", s + "</svg>");
      const wheelLabels = ["GCU RANGE", "GCU FMS",
                           "COM/NAV/CRS/XPDR PUSH 1/2 CRS CTR", "VOL PUSH SQ/ID"];
      C.wheels.forEach(([x, y, r], i) =>
        mkKnob(gcuPanel, "hwknob" + (i === 2 ? " bluenob" : ""), wheelLabels[i],
               x, y, r, C.wheelVisualR[i], gw, gh));
      C.keys.forEach(([label, press, rect, style]) =>
        mkBtn(gcuPanel, "key hwkey gcu-" + style,
              style === "home" ? "⌂" : label, rect, gw, gh,
              () => perspPressGCU(press), "GCU " + press));
    }
    // Slice 18 sim loop + flight controls; slice 24: scenario
    // presets, drag-yoke pad, trim/wind inputs, live telemetry.
    const simBar = document.getElementById("persp-sim-controls");
    // Instructor panel: floating window toggled from the header.
    let perspInstrOpen = false;
    const setPerspInstructor = open => { perspInstrOpen = !!open;
      const p = document.getElementById("persp-instr");
      if (p) p.hidden = !perspInstrOpen;
      const b = document.getElementById("persp-btn-instr");
      if (b) b.setAttribute("aria-expanded", perspInstrOpen ? "true" : "false");
      return perspInstrOpen; };
    const btnInstr = document.getElementById("persp-btn-instr");
    if (btnInstr) btnInstr.addEventListener("click",
      () => setPerspInstructor(!perspInstrOpen));
    const btnInstrClose = document.getElementById("persp-instr-close");
    if (btnInstrClose) btnInstrClose.addEventListener("click",
      () => setPerspInstructor(false));
    let leverEls = {}, trimEl = null, windDirEl = null, windKtEl = null,
        yokeKnob = null, telemEl = null, flyBtnEl = null;
    const rateBtns = [];
    const syncSimControls = () => {
      const m = S.sim;
      if (flyBtnEl) flyBtnEl.textContent =
        m.running ? "⏸ Pause demo" : "▶ Demo flight";
      for (const b of rateBtns) {
        const on = Number(b.dataset.simRate) === perspSimRate;
        b.classList.toggle("pressed", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      }
      for (const [l, e] of Object.entries(leverEls)) {
        const v = l === "throttle" ? m.throttle : (m.mixture ?? 1);
        e.knob.style.bottom = (8 + v * 92) + "px";
        e.knob.style.transform = "translate(-50%,50%) scale(" +
          (1.08 - 0.16 * v).toFixed(3) + ")"; // push/pull knob
        e.val.textContent = Math.round(v * 100) + "%";
        if (e.root.setAttribute) {
          e.root.setAttribute("aria-valuenow", String(Math.round(v * 100)));
          e.root.setAttribute("aria-valuetext", Math.round(v * 100) + "%"); } }
      if (trimEl && document.activeElement !== trimEl)
        trimEl.value = String(m.trimPitch);
      if (windDirEl && document.activeElement !== windDirEl)
        windDirEl.value = String(Math.round(m.windDir));
      if (windKtEl && document.activeElement !== windKtEl)
        windKtEl.value = String(Math.round(m.windKt));
      if (yokeKnob) {
        yokeKnob.style.left = (50 + m.yokeRoll * 42) + "%";
        yokeKnob.style.top = (50 + m.yokePitch * 42) + "%";
      }
      if (telemEl) {
        const ann = simAnnunciations();
        telemEl.textContent = !m.running
          ? "Demo paused — captured ground state. Pick a scenario or ▶ Demo flight."
          : `IAS ${Math.round(m.ias)} TAS ${Math.round(m.tas)} GS ${Math.round(m.gs)} ` +
            `HDG ${ang3(m.hdg)} TRK ${ang3(m.trk)} ` +
            `ALT ${Math.round(m.alt)} VS ${Math.round(m.vs)} pitch ${m.pitch.toFixed(1)}° roll ${m.roll.toFixed(1)}° ` +
            `turn ${m.turnRate.toFixed(1)}°/s slip ${m.slip.toFixed(1)}° ${m.loadFactor.toFixed(2)}g ` +
            `AOA ${Math.round(m.aoaPct)}%${m.stall ? " STALL" : m.stallWarn ? " stall-warn" : ""}` +
            `${m.espActive ? " ESP" : ""} (cand.) · thr ${Math.round(m.throttle * 100)}% ` +
            `mix ${Math.round((m.mixture ?? 1) * 100)}% pwr ${Math.round(m.power * 100)}% FF ${m.ff.toFixed(1)} fuel ${(m.fuelL + m.fuelR).toFixed(1)}gal ` +
            `(L ${m.fuelL.toFixed(1)}/R ${m.fuelR.toFixed(1)}) trim ${m.trimPitch.toFixed(1)}° ` +
            `wind ${ang3(m.windDir)}/${Math.round(m.windKt)}kt ` +
            `range ${m.rangeNm}NM${m.mapPan ? " PAN" : ""}` +
            `${perspSimRate > 1 ? " · RATE " + perspSimRate + "x" : ""}` +
            `${ann.lat || ann.vert ? " · AFCS " + [ann.lat, ann.ap ? "AP" : ann.fd ? "FD" : "", ann.vert,
              ann.armed.length ? "(" + ann.armed.join(" ") + " armed)" : ""].filter(Boolean).join(" ") : ""}`;
      }
    };
    if (simBar) {
      const mk = (label, fn, title) => { const b = document.createElement("button");
        b.className = "key"; b.textContent = label;
        if (title) b.title = title;
        b.addEventListener("click", () => { fn(); syncSimControls(); });
        simBar.appendChild(b); return b; };
      flyBtnEl = mk("▶ Demo flight", () => {
        if (S.sim.running) perspSimStop(); else perspSimStart(); });
      mk("Reset", () => { const was = S.sim.running; S.sim = SIM0();
        S.afcs = { ap: false, fd: false, lat: null, vert: null, armed: null };
        seedFuel(); if (was) perspSimStart(); perspRender(); });
      const rateLab = document.createElement("span");
      rateLab.textContent = "Sim rate:"; simBar.appendChild(rateLab);
      PERSP_SIM_RATES.forEach(r => {
        const b = mk(r + "x", () => perspSetSimRate(r),
                     "Instructor simulation speed " + r + "x");
        b.dataset.simRate = String(r); rateBtns.push(b);
      });
      const scLab = document.createElement("span");
      scLab.textContent = "Scenarios:"; simBar.appendChild(scLab);
      [["takeoff", "Takeoff"], ["cruise", "Cruise"],
       ["approach", "Approach"], ["steep", "Steep turn"],
       ["stall", "Stall demo"]].forEach(([name, label]) => {
        const b = mk(label, () => perspScenario(name),
                     "Scenario preset: " + label);
        b.dataset.scenario = name;
      });
      mk("FAA data area (KCDW)", () => perspGoDataArea(),
         "Reposition demo into FAA CIFP/NASR coverage (KCDW region)");
      // Drag-yoke pad: horizontal = roll, vertical = pitch
      // (pull down = nose up); springs back to centre on release.
      const yoke = document.createElement("div");
      yoke.id = "persp-yoke"; yoke.title = "Yoke — drag to fly (release centres)";
      yoke.setAttribute("aria-label", "Yoke pad, drag to fly");
      yokeKnob = document.createElement("span");
      yokeKnob.id = "persp-yoke-knob";
      const yokeLab = document.createElement("span");
      yokeLab.id = "persp-yoke-label"; yokeLab.textContent = "YOKE";
      yoke.append(yokeLab, yokeKnob); simBar.appendChild(yoke);
      let yokeDrag = false;
      const yokeFromEvent = e => {
        const r = yoke.getBoundingClientRect();
        perspYokeInput({
          roll: clamp(((e.clientX - r.left) / r.width - 0.5) * 2, -1, 1),
          pitch: clamp(((e.clientY - r.top) / r.height - 0.5) * 2, -1, 1) });
        if (!S.sim.running) perspSimStart();
        syncSimControls();
      };
      yoke.addEventListener("pointerdown", e => {
        yokeDrag = true; yoke.setPointerCapture &&
          e.pointerId !== undefined && yoke.setPointerCapture(e.pointerId);
        yokeFromEvent(e); e.preventDefault();
      });
      yoke.addEventListener("pointermove", e => {
        if (yokeDrag) yokeFromEvent(e); });
      const yokeRelease = () => { if (!yokeDrag) return; yokeDrag = false;
        perspYokeInput({ roll: 0, pitch: 0 }); syncSimControls(); };
      yoke.addEventListener("pointerup", yokeRelease);
      yoke.addEventListener("pointercancel", yokeRelease);
      const slider = (label, min, max, step, val, fn) => {
        const lab = document.createElement("span"); lab.textContent = label;
        const el = document.createElement("input");
        el.type = "range"; el.min = min; el.max = max; el.step = step;
        el.value = val; el.title = label; el.setAttribute("aria-label", label);
        el.addEventListener("input", () => { fn(Number(el.value));
          syncSimControls(); });
        simBar.append(lab, el); return el;
      };
      // Engine quadrant: black throttle, red mixture (Cirrus prop is
      // governed with the throttle — no blue lever). Drag/wheel/keys.
      const quad = document.createElement("div");
      quad.id = "persp-quadrant"; quad.setAttribute &&
        quad.setAttribute("aria-label", "Engine levers");
      [["throttle", "THROTTLE", () => S.sim.throttle, perspSetThrottle],
       ["mixture", "MIXTURE", () => S.sim.mixture ?? 1, perspSetMixture]
      ].forEach(([l, name, get, set]) => {
        const root = document.createElement("div");
        root.className = "persp-lever persp-lever-" + l; root.tabIndex = 0;
        root.title = name + " push/pull knob — drag, wheel, or arrow keys (full forward up / pushed in)";
        if (root.setAttribute) { root.setAttribute("role", "slider");
          root.setAttribute("aria-label", name + " lever");
          root.setAttribute("aria-valuemin", "0");
          root.setAttribute("aria-valuemax", "100"); }
        const track = document.createElement("div");
        track.className = "persp-lever-track";
        const knob = document.createElement("div");
        knob.className = "persp-lever-knob"; track.appendChild(knob);
        const lab = document.createElement("div");
        lab.className = "persp-lever-name"; lab.textContent = name;
        const val = document.createElement("div");
        val.className = "persp-lever-val";
        root.appendChild(track); root.appendChild(lab); root.appendChild(val);
        const fromEvent = e => { const r = track.getBoundingClientRect &&
            track.getBoundingClientRect();
          if (!r || !r.height) return;
          set(1 - (e.clientY - r.top - 8) / (r.height - 16));
          if (!S.sim.running) perspSimStart(); syncSimControls(); };
        let drag = false;
        root.addEventListener("pointerdown", e => { drag = true;
          if (root.setPointerCapture && e.pointerId !== undefined)
            root.setPointerCapture(e.pointerId);
          fromEvent(e); e.preventDefault(); });
        root.addEventListener("pointermove", e => { if (drag) fromEvent(e); });
        const end = () => drag = false;
        root.addEventListener("pointerup", end);
        root.addEventListener("pointercancel", end);
        root.addEventListener("wheel", e => {
          set(get() + (e.deltaY < 0 ? 0.02 : -0.02));
          if (!S.sim.running) perspSimStart();
          syncSimControls(); e.preventDefault(); });
        root.addEventListener("keydown", e => { const v = get(),
            step = e.shiftKey ? 0.1 : 0.02;
          const nv = { ArrowUp: v + step, ArrowRight: v + step,
            ArrowDown: v - step, ArrowLeft: v - step,
            PageUp: v + 0.1, PageDown: v - 0.1, Home: 1, End: 0 }[e.key];
          if (nv === undefined) return; set(nv);
          if (!S.sim.running) perspSimStart();
          syncSimControls(); e.preventDefault(); e.stopPropagation(); });
        quad.appendChild(root); leverEls[l] = { root, knob, val }; });
      simBar.appendChild(quad);
      trimEl = slider("Trim", "-6", "8", "0.5", "0",
        v => perspSetTrim(v));
      const windLab = document.createElement("span");
      windLab.textContent = "Wind °/kt"; simBar.appendChild(windLab);
      const numIn = (val, max, fn, label) => {
        const el = document.createElement("input");
        el.type = "number"; el.min = "0"; el.max = max; el.value = val;
        el.className = "sim-num"; el.setAttribute("aria-label", label);
        el.addEventListener("change", () => { fn(Number(el.value) || 0);
          syncSimControls(); });
        simBar.appendChild(el); return el;
      };
      windDirEl = numIn("270", "359",
        v => perspSetWind(v, S.sim.windKt), "Wind direction degrees");
      windKtEl = numIn("0", "60",
        v => perspSetWind(S.sim.windDir, v), "Wind speed knots");
      telemEl = document.createElement("div");
      telemEl.id = "persp-telemetry"; simBar.appendChild(telemEl);
      const hint = document.createElement("span");
      hint.className = "note";
      hint.textContent = "Hold arrow keys = yoke (AP off), Q/E rudder, " +
        "+/- throttle, [ ] mixture, ,/. trim, 0 centre; drag YOKE pad; RANGE knob " +
        "push = map pan (arrows/drag MFD), knobs drag/wheel (Shift = coarse).";
      simBar.appendChild(hint);
      syncSimControls();
    }
    // Held-key yoke/rudder: axes follow the keys currently down
    // and spring to centre on release, like the drag pad.
    const heldKeys = new Set();
    const applyHeldKeys = () => {
      perspYokeInput({
        roll: (heldKeys.has("ArrowRight") ? 0.65 : 0) -
              (heldKeys.has("ArrowLeft") ? 0.65 : 0),
        pitch: (heldKeys.has("ArrowDown") ? 0.65 : 0) -
               (heldKeys.has("ArrowUp") ? 0.65 : 0),
        rudder: (heldKeys.has("e") ? 0.7 : 0) -
                (heldKeys.has("q") ? 0.7 : 0) });
      syncSimControls();
    };
    document.addEventListener("keydown", e => {
      const m = S.sim, k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (m.mapPan && k.startsWith("Arrow")) {
        const d = e.shiftKey ? 2 : 0.5;
        if (k === "ArrowLeft") perspMapPan(-d, 0);
        else if (k === "ArrowRight") perspMapPan(d, 0);
        else if (k === "ArrowUp") perspMapPan(0, d);
        else if (k === "ArrowDown") perspMapPan(0, -d);
        e.preventDefault(); syncSimControls(); return;
      }
      if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "q", "e"]
          .includes(k)) {
        if (!heldKeys.has(k)) { heldKeys.add(k); applyHeldKeys(); }
        if (!m.running) perspSimStart();
        e.preventDefault(); return;
      }
      if (k === "+" || k === "=") perspSetThrottle(m.throttle + 0.05);
      else if (k === "-") perspSetThrottle(m.throttle - 0.05);
      else if (k === "[") perspSetMixture((m.mixture ?? 1) - 0.02);
      else if (k === "]") perspSetMixture((m.mixture ?? 1) + 0.02);
      else if (k === ",") perspSetTrim(m.trimPitch - 0.5);
      else if (k === ".") perspSetTrim(m.trimPitch + 0.5);
      else if (k === "0") { heldKeys.clear();
        perspYokeInput({ roll: 0, pitch: 0, rudder: 0 }); }
      else return;
      if (!m.running) perspSimStart();
      e.preventDefault(); syncSimControls(); perspRender();
    });
    document.addEventListener("keyup", e => {
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (heldKeys.delete(k)) applyHeldKeys();
    });
    let lastT = performance.now(), lastDrawT = 0;
    const loop = now => {
      const dt = (now - lastT) / 1000; lastT = now;
      if (S.sim.running) { perspStepSimRate(Math.min(dt, 0.1));
        // Cap redraws at ~30 fps like the legacy shell: full PFD+MFD
        // canvas redraw at 60 fps doubles CPU for no visible gain on
        // 30 Hz-class instrument motion. Sim still steps every frame.
        if (now - lastDrawT >= 33) { lastDrawT = now; perspRender(); syncSimControls(); } }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    let rszT = 0;
    window.addEventListener("resize", () => {
      clearTimeout(rszT); rszT = setTimeout(perspRender, 120); });
    setInterval(() => perspExpireSublevel(Date.now()), 1000);
    const pfd = document.getElementById("persp-pfd"), mfd = document.getElementById("persp-mfd");
    if (pfd) pfd.addEventListener("click", ev => {
      const i = canvasSoftIndex(pfd, ev); if (i >= 0) perspPressPFD(i);
    });
    if (mfd) {
      let panDrag = null;
      mfd.addEventListener("pointerdown", ev => {
        if (S.sim.mapPan || ev.shiftKey)
          panDrag = { x: ev.clientX, y: ev.clientY, moved: false };
      });
      mfd.addEventListener("pointermove", ev => {
        if (!panDrag) return;
        const r = mfd.getBoundingClientRect();
        const nmPerPx = S.sim.rangeNm / (150 * r.width / 1280);
        const dE = -(ev.clientX - panDrag.x) * nmPerPx;
        const dN = (ev.clientY - panDrag.y) * nmPerPx;
        if (Math.abs(ev.clientX - panDrag.x) +
            Math.abs(ev.clientY - panDrag.y) > 4) panDrag.moved = true;
        perspMapPan(dE, dN);
        panDrag.x = ev.clientX; panDrag.y = ev.clientY;
      });
      mfd.addEventListener("pointerup", () => {
        if (panDrag && panDrag.moved) mfd.dataset.panned = "1";
        panDrag = null;
      });
      mfd.addEventListener("click", ev => {
        if (mfd.dataset.panned) { delete mfd.dataset.panned; return; }
        const i = canvasSoftIndex(mfd, ev); if (i >= 0) perspPressMFD(i);
      });
    }
    document.querySelectorAll("[data-airframe]").forEach(b =>
      b.addEventListener("click", () => {
        perspSetAirframe(b.dataset.airframe);
        setStatus("Airframe " + perspAirframe + (PERSP.airframes[perspAirframe].captured ?
          " (EIS/softkeys from oracle capture)" :
          " (not captured — manual structure, ? = unknown values)"));
      }));
    document.querySelectorAll("[data-soft]").forEach(b =>
      b.addEventListener("click", () => {
        b.classList.add("pressed"); setTimeout(() => b.classList.remove("pressed"), 220);
        perspBezelKey(b.dataset.soft);
      }));
    const start = document.getElementById("persp-start");
    if (start) start.addEventListener("click", () => start.remove());
    // Shareable demo link: ?scenario=cruise|takeoff|approach|
    // steep|stall starts that preset (skips click-to-start).
    const qScenario = new URLSearchParams(location.search).get("scenario");
    if (qScenario && SCENARIOS[qScenario]) {
      if (start) start.remove();
      perspScenario(qScenario); syncSimControls();
    }
    perspRender();
  });
}
if (typeof globalThis !== "undefined") globalThis.__PERSP = {
  PERSP, S, advWidth, perspSetAirframe, perspPressPFD, perspSvtOn, perspSvtProject, perspSvtBasis, perspPressMFD, perspSetMFD,
  perspBezelKey, perspPressGMC, perspPressGCU, perspExpireSublevel,
  perspSimStart, perspSimStop, perspSimStep, PERSP_SIM_RATES, perspSetSimRate, perspStepSimRate, get perspSimRate() { return perspSimRate; }, perspKnob, perspKnobPush,
  perspScenario, perspYokeInput, perspSetThrottle, perspSetMixture, perspSetTrim,
  perspDensityRatio, perspPowerAvail, perspPowerTarget, perspAmbient,
  perspSetWind, perspMapPan, simAnnunciations, afcsAnnunciations, popupLayout, mapOffsetPx, stdBank,
  hsiVariant, afcsClamp, advanceFit, perspOpenEngine,
  SIM_CAND, SCENARIOS, SIM0, simEngine, PAGE_DEFS,
  pfdRowLabels, mfdRowLabels, drawPFD, drawMFD, detailDensity, drawPart,
  PSYM_SCALE, PSYM_W, drawSym, symTexture, ownship,
  perspFontRow, PERSP_ASSETS, gtxt, perspPublicText, snapStroke, hairRect,
  PERSP_FONT: typeof PERSP_FONT !== "undefined" ? PERSP_FONT : null,
  perspData, perspHasData, perspInCoverage, perspWpt, perspNearest,
  perspSearch, perspProcs, perspCharts, perspSetPosition,
  perspGoDataArea, drawRealMap, nrstRows, dataAttribution, drawRadar, wxProdLines,
  perspAptSizeClass, perspAptRunwayFt, perspObstacleColor,
  drawPerspMapSymbol, drawPerspRoadShield, drawPerspMetarFlag,
  drawPerspVorRose, perspPlaceLabels,
  distNm, brgTo, fplLegStats, perspFplAdd, perspFplDelete,
  perspFplMove, perspActivateLeg, perspActivateStandby,
  perspCatalogStore, perspCatalogActivate, perspCatalogDelete,
  perspDto, perspDtoCancel, navGuidance, navSequence, vnvCalc,
  perspVnvConstraint, perspFreqRows, ang3, altTarget,
  perspVnvSet, perspProcOpen, perspProcCycleKind, perspProcLoad,
  perspProcActivate, perspVectorToFinal, perspProcRemove, perspMissed,
  perspGoAround, aprInfo, aprProfileAlt, perspNewUserWpt,
  perspTune, perspFlipFlop, perspSelectRadio, perspFreqEntry,
  sunTimes, tripSun, fitTextSize, textWNative, CHK_GROUPS, CHK_VIEW,
  chkCheck, chkUncheck, chkEnt, chkScroll, chkCycleGroup,
  chkCycleList, chkEmerg, chkReturn, chkExit, chkLayout, chkDoneHere,
  CHART_HDR, chartHeaderLayout,
  perspFreqEntryCommit, perspAutoTune, navStation, cdiInfo,
  perspCycleCdi, perspToggleObs, dmeInfo, bearingInfo,
  perspCycleBearing, perspXpdr,
  get airframe() { return perspAirframe; },
};
