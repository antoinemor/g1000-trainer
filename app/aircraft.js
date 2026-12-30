"use strict";
// Airplanes. Everything that differs between types is here, and nothing in
// the drawing code or the simulator asks which airplane it is. To add one,
// add an entry with numbers from its own handbook and pilot's guide.
//
// speeds  KIAS at maximum weight, for the flags on the airspeed tape.
// asi     colored ranges of the airspeed tape. Where white and green
//         overlap they share its width; above yellow is the barber pole.
// fuel    usable gallons in both tanks: filled to the tabs, and full.
// cas     what the Annunciation Window can say, most important first: msg, level
//         "WARNING" (red) or "CAUTION" (yellow), the reading or readings it goes by
//         (value), and when: below, above or from a number, for so many seconds.
//         switch: true if it doesn't depend on the gauge. Without a list, nothing.
// gauges  by name: the kind (app/eis.js), its label, the reading it shows
//         (value, a field of S.engine), scale [min,max] and the colors on
//         it, bands [from,to,color]. values: two of them. ticks, ends, digits,
//         step, every: as drawn.
//         deadZone [from,to]: fuel the tank can't measure, shown as from.
//         max: the most a dial shows.
// eis     what each EIS page shows and where: [name, y] or, for the
//         cylinder graphs, [name, top, bottom]. y is the line it stands on,
//         a round one's center.
// symbol  the airplane on the maps: "low" for a low wing. Without it, high.
// levers  engine controls fitted, left to right: "throttle" (black),
//          "prop" (blue, constant-speed only), "mixture" (red).
//          propRpm [min,max] selected RPM range, propDefault lever 0-1.
// flaps   wing-flap selector as the panel has it: kind "cessna" is the
//          slotted switch lever with mechanical stops and a scale-and-
//          pointer indicator (POH sec. 7); kind "diamond" is the
//          3-position switch with green/white/white position lights,
//          two lit while travelling (AFM sec. 7). positions are the
//          detents in degrees, each with its label, its Vfe (KIAS,
//          null up) and the stall speed there (KIAS, max weight).
//          transit is degrees per second the surfaces travel [U]: no
//          handbook here gives a time. drag is the flight-path-angle
//          penalty (sin) of full flap at 100 KTAS [U], scaled by
//          deflection and speed squared in flapState() (app/state.js).
//          liftFpm is the steady full-flap pitch-attitude offset
//          (as fpm at 65 KIAS)
//          [U]. The detents, Vfe and endpoint stall speeds are the
//          handbooks'; the coefficients between them are synthetic.
// performance
//   power  level flight: [power 0-1, KTAS, RPM, GPH, manifold inHg]. The
//          throttle picks the power and the rest is interpolated.
//   climb  best rate of climb at sea level with full power, FPM at Vy.
//          With the top speed it gives what a climb costs in speed.
//   stall  KIAS, flaps up.
// engineModel  POH-anchored engine response: rated hp, CHT target
//   [base F, rise F at full power] before airflow/mixture/cowl
//   corrections, mixture lever positions of peak EGT / roughness /
//   cutoff (engine stops there, well before the lever reaches 0),
//   mixLag [fuel s, EGT s] first-order time constants between the
//   lever and the engine / EGT indication. mpRefAlt is the altitude
//   the performance table's manifold pressures were taken at;
//   mpLoss is the wide-open-throttle induction loss below ambient
//   (inHg, synthetic [U]). perfRefAlt is the altitude the table's
//   TAS values belong to, and lapseK is the density-ratio offset in
//   the wide-open-throttle power lapse (avail = (sigma-lapseK) /
//   (1-lapseK), Gagg-Ferrar form), calibrated per type to the
//   handbook's high-altitude cruise rows [U]. Thresholds and time
//   constants are synthetic [U]: handbooks describe roughness,
//   idle cutoff and leaning qualitatively, not as lever fractions
//   or seconds.

// The same on both airplanes.
const EIS_COMMON={
 oilP:{kind:"bar",label:"OIL PRES",value:"oilP",scale:[0,120],bands:[[0,20,"red"],[50,90,"green"],[115,120,"red"]]},
 oilT:{kind:"bar",label:"OIL TEMP",value:"oilT",scale:[75,250],bands:[[100,245,"green"],[245,250,"red"]]},
 cht:{kind:"bar",label:"CHT",value:"chts",scale:[100,505],bands:[[200,500,"green"],[500,505,"red"]]},
 chtGraph:{kind:"columns",value:"chts",scale:[200,500],warn:500,limit:500},
 egtRow:{kind:"row",label:"EGT °F",value:"egts"},
 chtRow:{kind:"row",label:"CHT °F",value:"chts"},
 peakRow:{kind:"row",label:"ΔPEAK",value:"belowPeak",unit:"°F",optional:true},
 oilPRow:{kind:"row",label:"OIL PSI",value:"oilP"},
 oilTRow:{kind:"row",label:"OIL °F",value:"oilT"},
 ffRow:{kind:"row",label:"FFLOW GPH",value:"ff",digits:1},
 usedRow:{kind:"row",label:"GAL USED",value:"fuelUsed",digits:1},
 remRow:{kind:"row",label:"GAL REM",value:"galRem",digits:1},
 // Guide: M and E BUS, M and S BATT.
 fuelCalc:{kind:"title",label:"FUEL CALC"},
 electrical:{kind:"title",label:"ELECTRICAL"},
 volts:{kind:"numbers",label:"VOLTS",heading:["M","BUS","E"],values:["volts","essVolts"],digits:1},
 amps:{kind:"numbers",label:"AMPS",heading:["M","BATT","S"],values:["amps","sbyAmps"],digits:1,signed:true,caution:0},
};
// The DA40 strip's round gauges: larger, turned 10 degrees, their numbers lower [DA40 guide 190-00592-07 Fig 3-1]
const DA40_ARC={cx:73,rad:67.5,start:213,name:[14,15],num:35.5,ends:[43,26]};
const AIRCRAFT={
 "DA40":{ // Diamond DA 40 AFM Doc. 6.01.01-E Rev. 8/9 (IO-360 XLS, as N949KC)
  levers:["throttle","prop","mixture"],propRpm:[1800,2700],propDefault:0.44, // IO-360 + constant-speed prop: three levers (AFM sec.7); cruise ~2200 selected
  flaps:{kind:"diamond",transit:7,drag:0.045,liftFpm:85,positions:[ // AFM sec.2/5/7 at 1150 kg: UP/T/O/LDG, T/O 20 deg, LDG 42 deg
   {deg:0,label:"UP",vfe:null,stall:52},{deg:20,label:"T/O",vfe:108,stall:51},{deg:42,label:"LDG",vfe:91,stall:49}]},
  speeds:{vr:59,vx:64,vy:66,vglide:73}, // lift-off/climb-out/glide at 1150kg; vx [U]
  symbol:"low", // DA40 and DA42 guides' maps
  windParts:true, // wind OPTN 3: arrow, head or tailwind, crosswind [DA40 guide p. 67]
  asi:{red:[20,53],low:[53,58],white:[58,91],green:[58,129],yellow:[129,178]}, // AFMS 2.3
  cylinders:4,
  cas:[ // AFMS 190-00492-10 p. 2-8. Doors, pitot heat, fans and temperatures are not simulated
   {msg:"OIL PRES LO",level:"WARNING",value:"oilP",below:25},{msg:"L FUEL LOW",level:"CAUTION",value:"fuelL",below:3},
   {msg:"R FUEL LOW",level:"CAUTION",value:"fuelR",below:3},{msg:"LOW VOLTS",level:"CAUTION",value:"volts",below:24}],
  fuel:{full:50}, // long-range usable; no tabs concept (AFM 2.12)
  gauges:{...EIS_COMMON,
   // Strip scales/order: Cockpit Reference 190-00324-10 p.5 (DA40 column,
   // extended-range tanks; FUEL PRES bar is EASA-only, omitted for N949KC).
   man:{kind:"arc",dial:DA40_ARC,label:"MAN IN",value:"man",digits:1,scale:[10,31],bands:[[10,31,"green"]]},
   rpm:{kind:"arc",dial:DA40_ARC,label:"RPM",value:"rpm",step:10,scale:[0,3000],bands:[[500,2700,"green"],[2700,3000,"red"]]},
   ff:{kind:"bar",label:"FUEL FLOW GPH",value:"ff",ends:true,ticks:10,scale:[0,25],bands:[[0,2,"red"],[2,20,"green"],[20,25,"yellow"]]},
   oilP:{...EIS_COMMON.oilP,bands:[[0,25,"red"],[25,55,"yellow"],[56,95,"green"],[96,97,"yellow"]]},
   oilT:{...EIS_COMMON.oilT,bands:[[149,230,"green"],[231,245,"yellow"]]},
   cht:{...EIS_COMMON.cht,scale:[100,500],bands:[[150,475,"green"],[476,500,"yellow"]]},
   ampsBar:{kind:"bar",label:"AMPS",value:"amps",ends:true,scale:[0,80],bands:[[0,5,"red"],[5,15,"yellow"],[15,80,"green"]]},
   voltsBar:{kind:"bar",label:"VOLTS",value:"volts",scale:[20,34],bands:[[20,24,"red"],[24,26,"yellow"],[26,30,"green"],[30,32,"yellow"],[32,34,"red"]]}, // scale [U]: no end numbers in guide figure
   egt:{kind:"bar",label:"EGT",value:"egts",ticks:7,scale:[1000,1600],bands:[]},
   egtGraph:{kind:"columns",value:"egts",peak:"leanPeak",scale:[1300,1700]},
   chtGraph:{kind:"columns",value:"chts",scale:[100,500],warn:475,limit:475},
   // No TTL TIME strip row: the strip figure (p.5) has none, and total
   // time is on the full-page EIS-ENGINE display (p.6) only.
   endurRow:{kind:"row",label:"ENDUR",value:"endur"},
   rangeRow:{kind:"row",label:"RANGE NM",value:"rangeNm"},
   voltsRow:{kind:"row",label:"VOLTS",value:"volts",digits:1},
   ampsRow:{kind:"row",label:"AMPS",value:"amps",digits:1,signed:true},
   fuel:{kind:"tank",label:"FUEL QTY",values:["fuelL","fuelR"],scale:[0,25],endLabel:"25",bands:[[0,3,"yellow"],[3,16,"green"],[19,25,"green"]],every:5,deadZone:[16,19]}, // AFMS: yellow 0-3, break 16-19, max indicated 24 on a 0-25 scale
   // Full-page EIS-ENGINE display: scales and colors as in guide Fig 3-4, whose
   // unmarked ends are the ones that put its bands on the limits and its
   // needles on its readings [I]. The strip's come from the Cockpit Reference.
   manDial:{kind:"dial",label:"MAN IN HG",value:"man",digits:1,scale:[10,31],ticks:[10,15,20,25,30],minor:1,bands:[[13,30,"green"]]},
   rpmDial:{kind:"dial",label:"RPM",note:"x100",value:"rpm100",digital:"rpm",step:10,scale:[0,30],ticks:[0,5,10,15,20,25,30],minor:1,bands:[[5,27,"green"],[27,30,"red"]]},
   oilDial:{kind:"dual",label:"OIL",needles:[
    {value:"oilT",unit:"°F",scale:[140,250],ticks:[140,250],numbers:[],bands:[[149,230,"green"],[230,245,"yellow"],[245,250,"red"]]},
    {value:"oilP",unit:"PSI",digits:1,scale:[20,100],ticks:[20,100],numbers:[],bands:[[20,25,"red"],[25,55,"yellow"],[55,95,"green"],[95,97,"yellow"],[97,100,"red"]]}]},
   // Fuel pressure: only on an EASA certified DA40 [guide p. 81].
   fuelDial:{kind:"dual",label:"FUEL",needles:[
    {value:"ff",unit:"GPH",digits:1,scale:[0,25],ticks:[0,5,10,15,20,25],numbers:[0,25],minor:2.5,bands:[[1,20,"green"],[20,25,"red"]]},
    {value:"fuelPres",unit:"PSI",digits:1,scale:[0,40],ticks:[0,40],numbers:[],bands:[[0,14,"red"],[14,35,"green"],[35,40,"red"]]}]},
   // At most 24 [guide p. 80]; the break is the AFMS's, the figure's about 15 to 18.
   fuelLDial:{kind:"dial",label:"L FUEL QTY\nGAL",value:"fuelL",digital:false,scale:[0,25],ticks:[0,5,10,15,20,25],bands:[[0,1,"red"],[1,3,"yellow"],[3,16,"green"],[19,24,"green"]],deadZone:[16,19],max:24},
   fuelRDial:{kind:"dial",label:"R FUEL QTY\nGAL",value:"fuelR",digital:false,scale:[0,25],ticks:[0,5,10,15,20,25],bands:[[0,1,"red"],[1,3,"yellow"],[3,16,"green"],[19,24,"green"]],deadZone:[16,19],max:24},
   egtPage:{kind:"graph",label:"EGT °F",value:"egts",peak:"leanPeak",scale:[1300,1700],every:100,bands:[]},
   chtPage:{kind:"graph",label:"CHT °F",value:"chts",scale:[100,520],every:100,bands:[[150,475,"green"],[475,500,"yellow"],[500,520,"red"]]},
   ampsPage:{kind:"meter",label:"AMPS",value:"amps",signed:true,ends:true,scale:[0,80],bands:[[2,75,"green"]]},
   voltsPage:{kind:"meter",label:"VOLTS",value:"volts",digits:1,scale:[23,33],bands:[[23,24,"red"],[24,25,"yellow"],[25,30,"green"],[30,32,"yellow"],[32,33,"red"]]}},
  eisFull:true, // ENGINE softkey opens the full-page EIS-ENGINE display
  svt:true, // SVS option [Cockpit Ref p.51]: SYN VIS softkeys, DA40 only in this trainer
  eis:{ // DA40 guide 190-00592-02 sec.3: single VOLTS/AMPS, no EGT bar.
   // ENGINE as in guide 190-00592-07 Fig 3-1; the bars under FUEL FLOW evenly spaced,
   // as only an EASA airplane has its FUEL PRES [I]
   ENGINE:[["man",75],["rpm",205],["ff",304],["cht",363],["oilT",422],["oilP",480],["ampsBar",539],["voltsBar",598],["fuel",647]],
   LEAN:[["man",75],["rpm",205],["ffRow",275],["egtGraph",300,405],["egtRow",436],["peakRow",459],["chtGraph",486,575],["chtRow",605]],
   SYSTEM:[["man",75],["rpm",205],["oilPRow",275],["oilTRow",305],["remRow",365],["usedRow",395],["endurRow",425],["rangeRow",455],["fuel",525],["voltsRow",600],["ampsRow",630]]},
  engineModel:{hp:180,cht:[235,205],chtLimit:500,mixPeak:0.68,mixRough:0.42,mixCutoff:0.22,mixLag:[1.2,2],mpRefAlt:0,mpLoss:0.9,perfRefAlt:6000,lapseK:0.14}, // IO-360; CHT cont. 150-400, fast cruise <=435, max 500 [AFM 4A.3.10]
  performance:{ // AFM 5.3.2 best-economy FF/MP at MSL; TAS from 5.3.9 example + Diamond specs [U]
   power:[[0,10,1000,1.5,10],
    [0.45,105,2200,6.3,20.2],[0.55,118,2200,7.2,22.4],
    [0.65,128,2200,8.2,24.9],[0.75,137,2400,9.5,25.8],
    [1,142,2700,14,29]],
   climb:780,stall:52}},
 "182T":{ // handbook 182TPHBUS-03
  isa:true, // ISA box beside the OAT [Nav III guide Fig 2-1]; the DA40 has none [DA40 guide p. 44, 65]
  levers:["throttle","prop","mixture"],propRpm:[1800,2400],propDefault:1,cowlFlaps:true, // constant-speed prop 2400 max; cowl flaps (182 only here)
  flaps:{kind:"cessna",transit:6,drag:0.05,liftFpm:90,positions:[ // POH sec.2/5/7: stops at 10/20, FULL is 30 deg; stall 51 up / 41 full, intermediate [U] from the lift between
   {deg:0,label:"UP",vfe:null,stall:51},{deg:10,label:"10°",vfe:140,stall:46},{deg:20,label:"20°",vfe:120,stall:43},{deg:30,label:"FULL",vfe:100,stall:41}]},
  speeds:{vr:59,vx:65,vy:80,vglide:76}, // sec. 3 and 4; vr within its 50-60
  asi:{red:[20,41],white:[41,100],green:[51,140],yellow:[140,175]}, // POH Fig 2-2
  cylinders:6,
  cas:[ // Nav III guide p. 590-591; when: 182TPHBUS sec. 7. In the order they matter [I]
   {msg:"OIL PRESSURE",level:"WARNING",value:"oilP",below:20,switch:true},
   {msg:"LOW VOLTS",level:"WARNING",value:["volts","essVolts"],below:24.5},{msg:"HIGH VOLTS",level:"WARNING",value:["volts","essVolts"],above:32},
   {msg:"CO LVL HIGH",level:"WARNING",value:"co",from:50},{msg:"LOW VACUUM",level:"CAUTION",value:"vac",below:3.5},
   {msg:"LOW FUEL L",level:"CAUTION",value:"fuelL",below:8,for:60},{msg:"LOW FUEL R",level:"CAUTION",value:"fuelR",below:8,for:60},
   {msg:"STBY BATT",level:"CAUTION",value:"sbyAmps",below:-.5,for:10}],
  fuel:{tabs:64,full:87},
  gauges:{...EIS_COMMON,
   man:{kind:"arc",label:"MAN IN",value:"man",digits:1,scale:[10,35],bands:[[10,15,"white"],[15,23,"green"],[23,35,"white"]]},
   rpm:{kind:"arc",label:"RPM",value:"rpm",step:10,scale:[0,2700],bands:[[0,2000,"white"],[2000,2400,"green"],[2400,2700,"red"]]},
   ff:{kind:"bar",label:"FFLOW GPH",value:"ff",ends:true,ticks:10,scale:[0,22],bands:[[0,15,"green"]]},
   egt:{kind:"bar",label:"EGT",value:"egts",ticks:7,scale:[1100,1500],bands:[]},
   egtGraph:{kind:"columns",value:"egts",peak:"leanPeak",scale:[1100,1500]},
   hoursRow:{kind:"row",label:"ENG HRS",value:"engHrs",digits:1},
   vac:{kind:"bar",label:"VAC",value:"vac",digits:1,number:"right",scale:[3,7],bands:[[4.5,5.5,"green"]]},
   fuel:{kind:"tank",label:"FUEL QTY",values:["fuelL","fuelR"],scale:[0,40],bands:[[0,1,"red"],[1,8,"yellow"],[8,35,"green"]]}}, // full 35/side, short of F [guide p. 85, Fig 3-5, measured]
  eis:{ // lines as in guide 190-00498-08 Fig 3-5, 3-8, 3-10
   ENGINE:[["man",68],["rpm",180],["ff",270],["oilP",318],["oilT",366],["cht",414],["egt",462],["fuel",509],["electrical",564],["volts",610],["amps",665]],
   LEAN:[["man",68],["rpm",180],["ffRow",242],["egtGraph",270,375],["egtRow",405],["peakRow",427],["chtGraph",457,545],["chtRow",575],["fuel",641]],
   SYSTEM:[["man",68],["rpm",180],["oilPRow",243],["oilTRow",273],["hoursRow",303],["vac",360],["fuelCalc",373],["ffRow",396],["usedRow",426],["remRow",456],["fuel",509],["electrical",564],["volts",610],["amps",665]]},
  engineModel:{hp:235,cht:[245,225],chtLimit:500,mixPeak:0.68,mixRough:0.40,mixCutoff:0.20,cowlCool:45,mixLag:[1.5,2.5],mpRefAlt:2000,mpLoss:1.0,perfRefAlt:2000,lapseK:0.17}, // IO-540; cowl flaps cool ~45F open [U]
  performance:{ // fig. 5-9 sheet 3: 2000 ft, 2400 RPM, standard temperature
   power:[[0,9,1000,2,10], // idle [U]: comes down about 9:1 at best glide
    [0.60,122,2400,10.7,20],[0.65,126,2400,11.4,21],[0.69,131,2400,12.1,22],
    [0.74,134,2400,12.8,23],[0.79,138,2400,13.6,24],[0.83,140,2400,14.4,25],
    [1,150,2400,20.5,28]], // top speed: specifications; GPH: placard, sec. 4; inHg [U]
   climb:924,stall:51}},
 "172S":{ // handbook 172SPHBUS-00
  isa:true, // as the 182T
  levers:["throttle","mixture"], // fixed-pitch prop: no blue lever
  flaps:{kind:"cessna",transit:6,drag:0.055,liftFpm:85,positions:[ // POH sec.2/5/7: stops at 10/20, FULL is 30 deg; Vfe 110 to 10 deg, 85 beyond; stall 48 up / 40 full, intermediate [U]
   {deg:0,label:"UP",vfe:null,stall:48},{deg:10,label:"10°",vfe:110,stall:44},{deg:20,label:"20°",vfe:85,stall:42},{deg:30,label:"FULL",vfe:85,stall:40}]},
  speeds:{vr:55,vx:62,vy:74,vglide:68}, // sec. 3 and 4
  asi:{red:[20,40],white:[40,85],green:[48,129],yellow:[129,163]}, // POH markings
  cylinders:4,
  cas:[ // Nav III guide p. 590-591; when: 172SPHBUS sec. 7. In the order they matter [I]
   {msg:"OIL PRESSURE",level:"WARNING",value:"oilP",below:20,switch:true},
   {msg:"LOW VOLTS",level:"WARNING",value:["volts","essVolts"],below:24.5},{msg:"HIGH VOLTS",level:"WARNING",value:["volts","essVolts"],above:32},
   {msg:"CO LVL HIGH",level:"WARNING",value:"co",from:50},{msg:"LOW VACUUM",level:"CAUTION",value:"vac",below:3.5},
   {msg:"LOW FUEL L",level:"CAUTION",value:"fuelL",below:5,for:60},{msg:"LOW FUEL R",level:"CAUTION",value:"fuelR",below:5,for:60},
   {msg:"STBY BATT",level:"CAUTION",value:"sbyAmps",below:-.5,for:10}],
  fuel:{tabs:35,full:53},
  gauges:{...EIS_COMMON,
   rpm:{kind:"arc",label:"RPM",value:"rpm",step:10,scale:[0,3000],bands:[[0,2100,"white"],[2100,2500,"green"],[2500,2700,"white"],[2700,3000,"red"]],greenTopAlt:[[5300,4700,2600],[10300,9700,2700]]},
   ff:{kind:"bar",label:"FFLOW GPH",value:"ff",ends:true,ticks:10,scale:[0,20],bands:[[0,12,"green"]]},
   egt:{kind:"bar",label:"EGT",value:"egts",ticks:7,scale:[1000,1600],bands:[]},
   egtGraph:{kind:"columns",value:"egts",peak:"leanPeak",scale:[1000,1600]},
   vac:{kind:"bar",label:"VAC",value:"vac",digits:1,number:"right",scale:[3,7],bands:[[4.5,5.5,"green"]]},
   hours:{kind:"row",label:"ENG HRS",value:"engHrs",digits:1,x:[8,148]},
   fuel:{kind:"tank",label:"FUEL QTY",values:["fuelL","fuelR"],scale:[0,30],bands:[[0,1,"red"],[1,5,"yellow"],[5,24,"green"]]}}, // full 24/side, short of F [guide p. 85, Fig 3-5, measured]
  eis:{ // lines as in guide 190-00498-08 Fig 3-5, 3-8, 3-10
   ENGINE:[["rpm",68],["ff",173],["oilP",231],["oilT",291],["egt",351],["vac",411],["fuel",473],["hours",529],["electrical",566],["volts",612],["amps",667]],
   LEAN:[["rpm",68],["egtGraph",172,252],["egtRow",282],["peakRow",312],["chtGraph",377,465],["chtRow",495],["ffRow",555],["fuel",636]],
   SYSTEM:[["rpm",68],["oilPRow",193],["oilTRow",233],["fuelCalc",285],["ffRow",322],["usedRow",368],["remRow",413],["fuel",484],["electrical",565],["volts",611],["amps",666]]},
  engineModel:{hp:180,cht:[240,200],chtLimit:500,mixPeak:0.68,mixRough:0.42,mixCutoff:0.22,mixLag:[1.2,2],mpRefAlt:2000,perfRefAlt:2000,lapseK:0.05}, // IO-360-L2A
  performance:{ // fig. 5-8 sheet 1: 2000 ft, standard temperature
   power:[[0,9,1000,1.5], // idle [U]: comes down about 9:1 at best glide
    [0.44,90,2100,6.6],[0.50,97,2200,7.3],[0.57,104,2300,8.1],[0.64,110,2400,9.0],
    [0.73,115,2500,9.9],[0.77,118,2550,10.5],
    [1,126,2700,14]], // top speed: specifications; RPM: red line; GPH [U]
   climb:730,stall:48}},
};
const acft=()=>AIRCRAFT[S.aircraft];
// Engine levers fitted: explicit config, else a manifold-pressure
// gauge implies a constant-speed prop [I for host configs].
const leverList=()=>acft().levers||(acft().gauges.man?["throttle","prop","mixture"]:["throttle","mixture"]);
const hasLever=l=>leverList().includes(l);

// Adds an airplane, or says what is missing from it.
function addAircraft(a){
 const need=(ok,what)=>{if(!ok)throw new TypeError(`aircraft ${a?.id||"config"}: ${what}`);};
 const num=Number.isFinite,range=r=>Array.isArray(r)&&num(r[0])&&num(r[1])&&r[0]<r[1];
 need(typeof a?.id==="string"&&a.id,"id must be a name");
 for(const k of["vr","vx","vy"])need(num(a.speeds?.[k]),"speeds."+k+" must be a number");
 need(a.speeds.vglide===null||num(a.speeds.vglide),"speeds.vglide must be a number, or null for a twin");
 for(const k of["red","white","green","yellow"])need(range(a.asi?.[k]),"asi."+k+" must be [from, to]");
 need(a.cylinders>0,"cylinders must be a number");
 if(a.levers!==undefined){need(Array.isArray(a.levers)&&a.levers.length&&a.levers.every(l=>["throttle","prop","mixture"].includes(l))&&new Set(a.levers).size===a.levers.length,"levers must list throttle/prop/mixture once each");
  if(a.levers.includes("prop"))need(range(a.propRpm),"propRpm must be [min, max] selected RPM"); }
 if(a.flaps!==undefined){const f=a.flaps;
  need(["cessna","diamond"].includes(f.kind),"flaps.kind must be cessna or diamond");
  need(Array.isArray(f.positions)&&f.positions.length>1&&f.positions[0].deg===0&&
   f.positions.every((q,i)=>num(q.deg)&&typeof q.label==="string"&&(q.vfe===null||num(q.vfe))&&num(q.stall)&&(!i||q.deg>f.positions[i-1].deg)),
   "flaps.positions must run from 0 degrees up, each {deg, label, vfe, stall}");
  need(num(f.transit)&&f.transit>0&&num(f.drag)&&num(f.liftFpm),"flaps needs transit, drag and liftFpm"); }
 need(num(a.fuel?.full)&&(a.fuel.tabs===undefined||num(a.fuel.tabs)),"fuel.full must be a number, fuel.tabs if present");
 need(range(a.gauges?.fuel?.scale),"gauges.fuel.scale must be [min, max]");
 need(Array.isArray(a.eis?.ENGINE),"eis.ENGINE must list what the page shows");
 if(a.cas!==undefined)need(Array.isArray(a.cas)&&a.cas.every(d=>d&&typeof d.msg==="string"&&["WARNING","CAUTION"].includes(d.level)&&d.value&&["below","above","from"].some(k=>num(d[k]))),"cas must list {msg, level: WARNING or CAUTION, value, below/above/from}");
 for(const page of Object.values(a.eis))for(const[name]of page){
  const g=Object.hasOwn(a.gauges,name)?a.gauges[name]:null;
  need(g,"eis: no gauge is called "+name);
  need(Object.hasOwn(EIS_KINDS,g.kind),`gauges.${name}: no kind is called ${g.kind}`);
  if(["arc","bar","tank","columns","dial","pair","slide","upright","cylinders"].includes(g.kind))need(range(g.scale)&&(g.kind==="columns"||Array.isArray(g.bands)),`gauges.${name} needs a scale and bands`);
  if(["pair","slide"].includes(g.kind)||g.kind==="upright"&&g.values)need(Array.isArray(g.values)&&g.values.length===2,`gauges.${name} needs two values`);
  if(["slide","cylinders"].includes(g.kind)||g.kind==="upright"&&g.values)need(g.every>0,`gauges.${name} needs every: how far apart its marks are`);
  if(g.kind==="dual")need(Array.isArray(g.needles)&&g.needles.length===2&&g.needles.every(n=>range(n.scale)&&Array.isArray(n.bands)),`gauges.${name} needs two needles with scale and bands`); }
 const p=a.performance?.power;
 need(Array.isArray(p)&&p.length>1&&p[0][0]===0&&p[p.length-1][0]===1&&p.every((r,i)=>r.slice(0,4).every(num)&&r.length>3&&(!i||r[0]>p[i-1][0])),
  "performance.power must run from 0 to 1, each row [power, KTAS, RPM, GPH]");
 need(num(a.performance.climb)&&num(a.performance.stall),"performance.climb and performance.stall must be numbers");
 AIRCRAFT[a.id]=a; }

// Level flight at a throttle setting: the airplane's own table, interpolated.
function levelFlight(throttle){ const t=acft().performance.power,p=clamp(throttle,0,1);
 const i=Math.max(1,t.findIndex(r=>r[0]>=p)),a=t[i-1],b=t[i],f=(p-a[0])/(b[0]-a[0]);
 const[,tas,rpm,ff,man]=a.map((v,k)=>v+(b[k]-v)*f);
 return{tas,rpm,ff,man}; }
// Knots of level speed a climb costs per unit of sin(pitch): full power
// gives the top speed level, and the handbook's rate of climb at Vy.
function climbCost(){ const{speeds:{vy},performance:{power,climb}}=acft();
 return(power[power.length-1][1]-vy)/(climb/101.27/vy); }
