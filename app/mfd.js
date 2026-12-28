"use strict";
// Supplementary MAP-ONLY nav dataset (synthetic): real public-knowledge
// identifiers with APPROXIMATE coords/freq/runways for the NYC/NJ/Hudson/
// Long Island region, hand-compiled for training. NOT a Garmin database,
// NOT for navigation. Lives here (not navdata.js) because index.html's
// script list is owned by another agent. state.js WPTS stays the source
// for NRST/WPT/DTO/FPL (nearest()/wpt() unchanged), so supplementary
// points appear on NAV MAP / FPL / PROC map previews only and are NOT
// selectable via NRST/DTO until state.js adopts them — documented gap.
const _apt=(id,name,lat,lon,freq,towered,elev,rwy)=>({id,name,lat,lon,kind:"APT",freq:String(freq),towered,elev,rwy,extra:1});
const _vor=(id,name,lat,lon,freq)=>({id,name,lat,lon,kind:"VOR",freq,extra:1});
const _ndb=(id,name,lat,lon,freq)=>({id,name,lat,lon,kind:"NDB",freq,extra:1});
const _fix=(id,lat,lon)=>({id,name:id+" intersection (approx)",lat,lon,kind:"FIX",freq:null,extra:1});
const MAP_EXTRA=[
 // NJ / Hudson Valley / Catskills airports
 _apt("KSMQ","Somerset",40.626,-74.670,"123.0",false,106,"12/30 2739FT"),
 _apt("N51","Solberg-Hunterdon",40.578,-74.737,"122.8",false,194,"04/22 3735FT"),
 _apt("47N","Central Jersey Regional",40.527,-74.600,"122.7",false,85,"07/25 3495FT"),
 _apt("K39N","Princeton",40.399,-74.659,"122.8",false,128,"10/28 3500FT"),
 _apt("N40","Sky Manor",40.506,-74.868,"122.8",false,560,"07/25 2904FT"),
 _apt("KFWN","Sussex",41.200,-74.623,"122.8",false,421,"03/21 3506FT"),
 _apt("12N","Aeroflex-Andover",41.011,-74.736,"122.8",false,583,"03/21 1981FT"),
 _apt("KMGJ","Orange County",41.510,-74.265,"122.8",false,368,"03/21 4700FT"),
 _apt("KMSV","Sullivan County Intl",41.701,-74.795,"122.8",false,1404,"15/33 6298FT"),
 _apt("KPOU","Hudson Valley Regional",41.626,-73.884,"124.85",true,165,"06/24 5001FT"),
 _apt("KBLM","Monmouth Executive",40.190,-74.125,"118.375",true,153,"14/32 7371FT"),
 _apt("KMJX","Ocean County",39.927,-74.292,"122.8",false,86,"06/24 5950FT"),
 _apt("KVAY","South Jersey Regional",39.943,-74.845,"122.8",false,53,"08/26 3911FT"),
 _apt("KACY","Atlantic City Intl",39.458,-74.577,"120.3",true,75,"13/31 10000FT"),
 _apt("KTTN","Trenton-Mercer",40.276,-74.813,"120.7",true,213,"06/24 6006FT"),
 // PA east
 _apt("KABE","Lehigh Valley Intl",40.652,-75.440,"120.5",true,393,"06/24 7599FT"),
 _apt("KXLL","Allentown Queen City",40.571,-75.490,"122.8",false,342,"07/25 3951FT"),
 _apt("KUKT","Quakertown",40.435,-75.382,"122.8",false,526,"11/29 3201FT"),
 _apt("KLOM","Wings Field",40.138,-75.265,"123.05",false,302,"06/24 3700FT"),
 _apt("KPNE","Northeast Philadelphia",40.082,-75.011,"125.35",true,120,"06/24 7000FT"),
 _apt("KPHL","Philadelphia Intl",39.874,-75.242,"118.5",true,36,"09L/27R 12000FT"),
 _apt("KRDG","Reading Regional",40.378,-75.965,"119.9",true,344,"13/31 6350FT"),
 _apt("KN53","Stroudsburg-Pocono",41.035,-75.378,"122.8",false,480,"08/26 3087FT"),
 _apt("KMPO","Pocono Mountains Regional",41.137,-75.379,"122.8",false,1915,"13/31 5001FT"),
 _apt("KHZL","Hazleton Regional",40.990,-75.989,"122.8",false,1603,"10/28 4901FT"),
 _apt("KAVP","Wilkes-Barre/Scranton Intl",41.338,-75.723,"120.1",true,962,"04/22 7502FT"),
 // Long Island / CT coast
 _apt("KISP","Long Island MacArthur",40.795,-73.100,"119.3",true,99,"06/24 7006FT"),
 _apt("KHWV","Brookhaven",40.822,-72.864,"122.8",false,84,"06/24 4200FT"),
 _apt("KFOK","Francis S Gabreski",40.844,-72.632,"118.65",true,67,"06/24 9000FT"),
 _apt("KHTO","East Hampton",40.960,-71.920,"122.8",false,55,"10/28 4242FT"),
 _apt("KMTP","Montauk",41.076,-71.920,"122.8",false,7,"06/24 3246FT"),
 _apt("KBID","Block Island State",41.168,-71.578,"122.8",false,108,"10/28 2502FT"),
 _apt("KBDR","Sikorsky Memorial",41.163,-73.126,"120.9",true,9,"06/24 4677FT"),
 _apt("KHVN","Tweed-New Haven",41.264,-72.887,"124.8",true,12,"02/20 5600FT"),
 _apt("KMMK","Meriden Markham",41.509,-72.829,"122.8",false,104,"18/36 3100FT"),
 _apt("KSNC","Chester",41.384,-72.507,"122.8",false,416,"17/35 2726FT"),
 _apt("KGON","Groton-New London",41.330,-72.045,"125.6",true,9,"05/23 5000FT"),
 _apt("KWST","Westerly State",41.349,-71.803,"123.0",false,81,"07/25 4010FT"),
 _apt("KHFD","Hartford-Brainard",41.737,-72.650,"119.6",true,18,"02/20 4417FT"),
 _apt("KBDL","Bradley Intl",41.939,-72.683,"120.3",true,173,"06/24 9510FT"),
 _apt("KDXR","Danbury Municipal",41.371,-73.482,"119.4",true,458,"08/26 4422FT"),
 _apt("KOXC","Waterbury-Oxford",41.478,-73.135,"118.0",true,726,"18/36 5800FT"),
 // Hudson / Berkshires / Capital district
 _apt("KALB","Albany Intl",42.748,-73.802,"119.5",true,285,"01/19 8500FT"),
 _apt("KSCH","Schenectady County",42.852,-73.928,"121.3",true,378,"04/22 7004FT"),
 _apt("KPSF","Pittsfield Municipal",42.427,-73.293,"122.8",false,1194,"08/26 5690FT"),
 _apt("KGBR","Great Barrington",42.184,-73.403,"122.8",false,739,"11/29 2575FT"),
 // VOR/VORTAC (approx positions; freqs public knowledge)
 _vor("ETX","East Texas VOR/DME",40.612,-75.681,110.2),
 _vor("FJC","Allentown VORTAC",40.731,-75.387,117.5),
 _vor("HUO","Huguenot VOR/DME",41.383,-74.677,116.1), // state.js also has a synthetic HUO FIX; both draw (dedupe is id+kind)
 _vor("PWL","Pawling VOR/DME",41.566,-73.653,114.3),
 _vor("JFK","Kennedy VOR/DME",40.633,-73.783,115.9),
 _vor("LGA","LaGuardia VOR/DME",40.783,-73.867,113.1),
 _vor("DPK","Deer Park VOR/DME",40.822,-73.303,117.7),
 _vor("CCC","Calverton VOR/DME",40.917,-72.803,117.2),
 _vor("ARD","Yardley VOR/DME",40.220,-74.867,108.2),
 _vor("RBV","Robbinsville VORTAC",40.203,-74.497,113.8),
 _vor("CYN","Coyle VORTAC",39.838,-74.303,113.4),
 _vor("PTW","Pottstown VORTAC",40.308,-75.573,116.5),
 _vor("GXU","McGuire VORTAC",40.033,-74.600,110.6),
 _vor("STW","Stillwater VOR/DME",41.037,-74.872,109.6),
 _vor("BDR","Bridgeport VOR/DME",41.158,-73.142,108.8),
 _vor("MAD","Madison VOR/DME",41.325,-72.482,110.4),
 _vor("HFD","Hartford VOR/DME",41.712,-72.658,114.9),
 _vor("ORW","Norwich VOR/DME",41.550,-72.038,110.0),
 _vor("ALB","Albany VORTAC",42.743,-73.807,115.3),
 _vor("PNE","North Philadelphia VOR",40.100,-75.028,112.0),
 // NDBs (approx; many decommissioned in reality — synthetic set)
 _ndb("LQX","Carbon NDB",40.838,-75.595,339),
 _ndb("FJC","Allentown NDB (synthetic)",40.640,-75.450,391),
 // Fixes (approx public-knowledge positions, synthetic dataset)
 _fix("ELIOT",41.10,-73.90),_fix("HAARP",40.95,-73.75),_fix("JUTES",40.85,-74.45),
 _fix("LENDY",40.68,-74.55),_fix("ROBER",40.55,-74.35),_fix("WAVEY",40.48,-73.85),
 _fix("CAMRN",40.35,-73.85),_fix("KORRY",40.30,-74.05),_fix("BIGGY",40.45,-74.65),
 _fix("DIXIE",40.90,-74.75),_fix("PENNS",40.15,-74.75),_fix("TRESA",41.35,-74.05),
 _fix("JERES",41.45,-73.65),_fix("BAYYS",40.75,-73.55),_fix("BETTE",41.20,-73.55)];
if(typeof FAA_WPTS!=="undefined"&&FAA_WPTS.length>50)MAP_EXTRA.length=0; // FAA data replaces synthetic extras
// Map-only supplementary points (id also in WPTS under another kind,
 // e.g. HUO VOR/FIX). The live map list is WPTS + these, computed per
 // draw so host/FPL coordinate waypoints added after load (package
 // addWaypoints/setFlightPlan) get a symbol and label on the map.
const MAP_ONLY=(()=>{const seen=new Set(WPTS.map(w=>w.id+"|"+w.kind));
 return MAP_EXTRA.filter(w=>!seen.has(w.id+"|"+w.kind));})();
function mapWpts(){return MAP_ONLY.length?[...WPTS,...MAP_ONLY]:WPTS;}
// Basemap/airspace label boxes from the current frame, consumed by
// drawMapSymbols so waypoint labels never stack on city/shelf labels.
let mapLabelObstacles=[];
// Adopt supplementary points into the shared DB (unique ids only, so the
// HUO VOR/FIX pair stays map-only) — NRST/WPT/DTO/FPL/PFD-inset then see
// the same dataset as the NAV MAP.
for(const p of MAP_EXTRA)if(!WPTS.some(w=>w.id===p.id))WPTS.push(p);
// MFD pages live — Phase 2 (consolidated from mfd.js.new). Canvas x151 873x686 at y56; EIS strip x0-151.
// MFD softkeys per page [E softkeys.json positions + guide]. ENGINE pos1,
// MAP pos3, CHKLIST pos12 on main pages; EIS subpages replace strip keys.
// MFD softkey states (S.mfdSoft): 0 page top level, 1 MAP layer submenu,
// 2 EIS level (ENGINE/LEAN/SYSTEM via S.mfd.eis), 3 EIS GAL REM submenu,
// 4 FPL VIEW, 5 XM CHNL, 6 XM CATGRY, 7 XM VOL, 8 XM PRESETS, 10 XM DIR CH
// digit entry, 11 STRMSCP MODE, 12 STRMSCP VIEW, 13 WX MORE WX, 14 WX SFC
// forecast, 15 WX WIND altitudes, 20 chart selection, 21 chart options.
// Positions 1-12 [E softkeys.json trees 2-25 fragments merged over
// ENGINE1/MAP3/CHKLIST12 base; fragment wins on conflict, e.g. XM RADIO3
// and WX NEXRAD3 replace MAP3] + Pilot Guide MFD softkeys (Fig 1-6/6-3/8-20).
function mfdSoftInit(){ const m=S.mfd; // lazy state (state.js untouched)
 m.xm.mode??="RADIO"; m.xmMute??=false; m.xmPresets??={}; m.xmPresetPage??=0;
 m.xmPresetSel??=null; m.xmDir??="";
 m.wxProd??={}; m.wxSfc??="OFF"; m.wxWind??="OFF"; m.wxWindPage??=0;
 m.strmView??="360"; m.strmCleared??=false; m.airwy??=0;
 m.chartTab??="APR"; m.chartOpt??="ALL"; m.chartFit??="FIT WDTH";
 m.chartApt??=null; m.chartIdx??=0; m.chartPdf??=null; m.chartZoom??=1;
 m.chartPanX??=0; m.chartPanY??=0; m.wxInfo??=null;
 if(!m.wxInit){m.wxInit=true;m.wxProd.NEXRAD=true;m.wxProd.METAR=true;} // guide Fig 6-2 default demo state
 m.trafficTis??=true; m.trafficMute??=false; m.chkEmerg??=false;
 m.wptView??="INFO"; m.wptInfo??=0; m.wptField??=0;
 m.wptProc??={DP:0,STAR:0,APR:0}; m.wptTrans??={DP:0,STAR:0,APR:0};
 m.nrstField??="APT"; m.nrstApr??=0;
 m.tripMode??="AUTO"; m.tripSel??="FPL"; m.tripManual??=null; m.tripCursor??=0;
 m.utilCursor??=0; m.gpsRx??=1; m.gpsView??="RAIM"; m.sbasOn??=true; m.raimState??="COMPUTE RAIM?"; m.raim??={}; m.raimCur??=0; m.sbas??=[0,false,false]; m.sbasCur??=0;
 m.sysWindow??="LRU"; m.sysDb??="MFD1 DB"; m.sysCursor??=0; m.annTestAt??=-9;
 m.chartOptAt??=0; return m; }
function mfdSoftLabels(){ const p=S.mfd.page,m=mfdSoftInit();
 const L=o=>{const a=Array(12).fill("");for(const k in o)a[k-1]=o[k];return a;};
 if(m.eis&&acft().eisFull&&(m.eis==="ENGINE"||m.eis==="LEAN"))
  // DA40 EIS-ENGINE page [Cockpit Reference p.6]: ENGINE returns to
  // default operation, LEAN centre, fuel totalizer keys at right.
  return L({1:"ENGINE",6:"LEAN",10:"DEC FUEL",11:"INC FUEL",12:"RST FUEL"});
 if(m.eis){ // EIS level replaces page keys; CHKLIST12 retained
  if(S.mfdSoft===3){const{tabs,full}=acft().fuel;
   if(tabs===undefined) // DA40 guide: DEC/INC FUEL +-1, RST FUEL to capacity
    return L({1:"ENGINE",2:"LEAN",3:"SYSTEM",4:"DEC FUEL",5:"INC FUEL",7:"RST FUEL",11:"BACK",12:"CHKLIST"});
   return L({1:"ENGINE",2:"LEAN",3:"SYSTEM",4:"-10 GAL",5:"-1 GAL",6:"+1 GAL",
    7:"+10 GAL",8:tabs+" GAL",9:full+" GAL",11:"BACK",12:"CHKLIST"});}
  if(m.eis==="LEAN")return L({1:"ENGINE",2:"LEAN",3:"SYSTEM",5:"CYL SLCT",6:"ASSIST",11:"BACK",12:"CHKLIST"});
  if(m.eis==="SYSTEM")return acft().fuel.tabs===undefined?L({1:"ENGINE",2:"LEAN",3:"SYSTEM",4:"DEC FUEL",5:"INC FUEL",7:"RST FUEL",11:"BACK",12:"CHKLIST"}):L({1:"ENGINE",2:"LEAN",3:"SYSTEM",7:"RST FUEL",8:"GAL REM",11:"BACK",12:"CHKLIST"});
  return L({1:"ENGINE",2:"LEAN",3:"SYSTEM",11:"BACK",12:"CHKLIST"}); }
 if(m.chart){ // FliteCharts levels [guide Fig 8-50]: embedded FAA plates,
  // not ChartView -- no HEADER/PLAN/PROFILE/MINIMUMS, INFO-1/INFO-2,
  // NOTAM label subdued/disabled. CHRT OPT reverts after 45 s [p.529].
  if(S.mfdSoft===21&&S.time-m.chartOptAt>45)S.mfdSoft=20;
  if(S.mfdSoft===21)return L({3:"ALL",8:"FIT WDTH",9:"FULL SCN",11:"BACK",12:"CHKLIST"});
  return L({1:"ENGINE",3:"CHRT OPT",4:"CHRT",5:"INFO-1",6:"DP",7:"STAR",8:"APR",
   9:"WX",10:"NOTAM",11:"GO BACK",12:"CHKLIST"}); }
 if(S.mfdSoft===1) // MAP layer submenu [tree2], any page with a MAP key
  return L({1:"TRAFFIC",3:"TOPO",4:"TERRAIN",
   5:["AIRWAYS","AIRWY ON","AIRWY LO","AIRWY HI"][m.airwy],
   6:"STRMSCP",7:"NEXRAD",8:"XM LTNG",11:"BACK",12:"CHKLIST"});
 if(p==="FPL"&&S.mfdSoft===4) // VIEW [tree14]
  return L({5:"WIDE",6:"NARROW",8:"LEG-LEG",9:"CUM",11:"BACK",12:"CHKLIST"});
 if(p==="XM"&&S.mfdSoft===5)return L({5:"CH -",6:"CH +",7:"DIR CH",11:"BACK",12:"CHKLIST"});
 if(p==="XM"&&S.mfdSoft===10) // DIR CH digit entry [guide]; BACK->CHNL [tree8]
  return L({1:"1",2:"2",3:"3",4:"4",5:"5",6:"6",7:"7",8:"8",9:"9",10:"0",11:"BACK",12:"CHKLIST"});
 if(p==="XM"&&S.mfdSoft===6)return L({6:"CAT -",7:"CAT +",11:"BACK",12:"CHKLIST"});
 if(p==="XM"&&S.mfdSoft===7)return L({7:"MUTE",8:"VOL -",9:"VOL +",11:"BACK",12:"CHKLIST"});
 if(p==="XM"&&S.mfdSoft===8){const b=m.xmPresetPage*5; // PRESETS [tree8]
  return L({2:"SET",4:"PS"+(b+1),5:"PS"+(b+2),6:"PS"+(b+3),7:"PS"+(b+4),8:"PS"+(b+5),
   9:"MORE",11:"BACK",12:"CHKLIST"});}
 if(p==="STRMSCP"&&S.mfdSoft===11)return L({5:"CELL",6:"STRIKE",11:"BACK",12:"CHKLIST"});
 if(p==="STRMSCP"&&S.mfdSoft===12)return L({5:"360",6:"ARC",11:"BACK",12:"CHKLIST"}); // pos inferred, cf MODE
 if(p==="WX"&&S.mfdSoft===13) // MORE WX [tree19]; SFC/WIND labels reflect selection [guide]
  return L({4:"SFC "+m.wxSfc,5:"FRZ LVL",6:"WIND "+m.wxWind,7:"COUNTY",8:"CYCLONE",
   10:"LEGEND",11:"BACK",12:"CHKLIST"});
 if(p==="WX"&&S.mfdSoft===14) // SFC forecast [tree19]
  return L({3:"OFF",4:"CURRENT",5:"12 HR",6:"24 HR",7:"36 HR",8:"48 HR",
   10:"LEGEND",11:"BACK",12:"CHKLIST"});
 if(p==="WX"&&S.mfdSoft===15){ // WIND altitudes [trees19-21 + guide Fig 6-3]
  const alts=[["SFC","3000","6000","9000","12000","15000"],
   ["18000","21000","24000","27000","30000","33000"],["36000","39000","42000"]][m.wxWindPage];
  const o={1:"PREV",2:"OFF",9:"NEXT",10:"LEGEND",11:"BACK",12:"CHKLIST"};
  alts.forEach((a,i)=>o[3+i]=a); return L(o); }
 // Page top levels: base ENGINE1/MAP3/CHKLIST12 + page fragment
 if(p==="NAVMAP")return L({1:"ENGINE",3:"MAP",10:S.declutterLevel===0?"DCLTR":"DCLTR-"+S.declutterLevel,11:"SHW CHRT",12:"CHKLIST"});
 if(p==="TRAFFIC"&&S.mfdSoft===16)return L({1:"ENGINE",3:"MAP",5:"BELOW",6:"NORMAL",7:"ABOVE",8:"UNREST",11:"BACK",12:"CHKLIST"});
 if(p==="TRAFFIC")return L({1:"ENGINE",3:"MAP",5:"STANDBY",6:"OPERATE",7:"TEST",8:"ALT MODE",12:"CHKLIST"}); // oracle TAS
 if(p==="STRMSCP")return L({1:"ENGINE",3:"MAP",5:"MODE",6:"VIEW",8:"CLEAR",12:"CHKLIST"});
 if(p==="WX")return L({1:"ENGINE",3:"NEXRAD",4:"ECHO TOP",5:"CLD TOP",6:"LTNG",
  7:"CELL MOV",8:"SIG/AIR",9:"METAR",10:"LEGEND",11:"MORE WX",12:"CHKLIST"}); // guide Fig 6-3
 if(p==="FPL"&&S.wpe&&S.wpe.unit==="MFD"&&S.wpe.use==="FPL")return L({1:"ENGINE",3:"MAP",5:"LD AIRWY",12:"CHKLIST"}); // with the Waypoint Information window [guide p. 259]; which key [U]
 if(p==="FPL")return L({1:"ENGINE",3:"MAP",4:"LD WPT",5:"VIEW",6:"VNV PROF",
  7:S.vnv.active?"CNCL VNV":"ENBL VNV", // same slot, by state [guide Fig 5-85]
  8:"VNV \u2192",9:"ATK OFST",10:"ACT LEG",11:"SHW CHRT",12:"CHKLIST"}); // oracle FPL
 if(p==="FPLCAT"&&S.mfd.catEdit)return S.wpe?L({1:"ENGINE",3:"MAP",5:"LD AIRWY",12:"CHKLIST"}):L({1:"ENGINE",3:"MAP",6:"LD DP",7:"LD STAR",8:"LD APR",10:"ACTIVE",12:"CHKLIST"}); // [guide Fig 5-61]
 if(p==="FPLCAT")return L({1:"ENGINE",3:"MAP",4:"NEW",5:"ACTIVE",6:"INVERT",7:"EDIT",
  8:"COPY",9:"DELETE",10:"IMPORT",11:"EXPORT",12:"CHKLIST"}); // [guide Fig 5-58, 5-77]
 if(p==="WPTAPT")return L({1:"ENGINE",3:"MAP",4:"CHRT",5:"INFO",6:"DP",7:"STAR",8:"APR",
  9:"WX",10:"NOTAM",12:"CHKLIST"}); // oracle WPT APT; INFO cycles INFO/INFO-1/INFO-2
 if(p==="NRSTAPT")return L({1:"ENGINE",3:"MAP",5:"APT",6:"RNWY",7:"FREQ",
  8:"APR",10:"LD APR",11:"SHW CHRT",12:"CHKLIST"}); // oracle NRST APT
 if(p==="WPTUSR")return L({1:"ENGINE",3:"MAP",5:"NEW",8:"DELETE",9:"RENAME",11:"GO BACK",12:"CHKLIST"}); // tree25
 if(p==="NRSTVOR")return L({1:"ENGINE",3:"MAP",5:"VOR",6:"FREQ",11:"SHW CHRT",12:"CHKLIST"}); // [guide Fig 4-25]
 if(p.startsWith("WPT")||p.startsWith("NRST"))
  return L({1:"ENGINE",3:"MAP",11:"SHW CHRT",12:"CHKLIST"});
 if(p==="XM")return L({1:"ENGINE",3:"RADIO",4:"INFO",5:"LOCK",6:"CHNL",7:"CATGRY",8:"VOL",
  10:"PRESETS",12:"CHKLIST"}); // tree7: RADIO3 replaces MAP3
 if(p==="TRIP") // AUTO/MANUAL + FPL/WPTS [guide p.252]; positions inferred
  return L({1:"ENGINE",3:"MAP",5:"AUTO",6:"MANUAL",7:"FPL",8:"WPTS",12:"CHKLIST"});
 if(p==="GPS") // GPS1/GPS2 receiver + RAIM/SBAS [guide p.25-28]; pos. inferred
  return L({1:"ENGINE",3:"MAP",5:"GPS1",6:"GPS2",7:"RAIM",8:"SBAS",12:"CHKLIST"});
 if(p==="SETUP") // DFLTS restores defaults [guide p.34ff]; position inferred
  return L({1:"ENGINE",3:"MAP",11:"DFLTS",12:"CHKLIST"});
 if(p==="SYSTEM") // LRU/ARFRM windows, display DB, ANN TEST [guide p.40]
  return L({1:"ENGINE",3:"MAP",5:"LRU",6:"ARFRM",7:m.sysDb,8:"ANN TEST",12:"CHKLIST"});
 if(p==="CHKLIST"){ // SYSTEM/CHECK/EXIT/EMERGCY [guide Fig 8-103];
  // CHECK<->UNCHECK dynamic; RETURN from emergency [p.578]
  const o={1:"SYSTEM",6:S.mfd.chkDone[S.mfd.chkCat+":"+S.mfd.chkItem]?"UNCHECK":"CHECK",
   11:"EXIT",12:"EMERGCY"};
  if(m.chkEmerg)o[10]="RETURN"; return L(o); }
 if(p==="PROC"){ if(S.proc.view==="load")return L({1:"ENGINE",6:"DP",7:"STAR",8:"APR",11:"GO BACK",12:"CHKLIST"});
  return L({}); } // oracle: PROC window softkeys blank
 return L({1:"ENGINE",3:"MAP",12:"CHKLIST"}); }
const mfdSoftState=lb=>onUnit("MFD",()=>mfdSoftStateOf(lb)); // of the MFD's cursor
function mfdSoftStateOf(lb){ const p=S.mfd.page,m=mfdSoftInit();
 if(S.mfdSoft===1&&["TRAFFIC","TOPO","TERRAIN","STRMSCP","NEXRAD","XM LTNG","RADAR"].includes(lb))
  return m.layers[lb]?"sel":"";
 if(S.mfdSoft===1&&(lb==="AIRWAYS"||lb.startsWith("AIRWY")))return m.airwy?"sel":"";
 if(lb==="ENGINE"||lb==="LEAN"||lb==="SYSTEM")return m.eis===lb?"sel":"";
 if(m.chart&&["CHRT","INFO-1","INFO-2","DP","STAR","APR","WX","NOTAM"].includes(lb))
  return m.chartTab===lb?"sel":chartList(lb).length?"":"dim"; // no such chart: not available
 if(m.chart&&lb==="ALL")
  return m.chartOpt===lb?"sel":"";
 if(m.chart&&["FIT WDTH","FULL SCN"].includes(lb))return m.chartFit===lb?"sel":"";
 if(lb==="WIDE"||lb==="NARROW")return m.fplView===lb?"sel":"";
 if(lb==="LEG-LEG"||lb==="CUM")return m.fplCols===lb?"sel":"";
 if(lb==="VNV PROF")return S.vnv.edit?"sel":""; // opens profile window, never dim
 if(lb==="VNV \u2192")return vnvConstraint()?"":"dim"; // VNV direct-to needs one too
 if(lb==="LD WPT")return ptrOn()?"":"dim";
 if(lb==="ATK OFST")return S.mfd.cursorOn&&S.fplHead==null&&(atkRoom(S.fplCursor,true)||atkRoom(S.fplCursor,false))?"":"dim";
 if(lb==="ACT LEG")return S.mfd.cursorOn&&S.fplHead==null&&S.fplCursor>0&&S.fplCursor<S.fpl.length?"":"dim";
 if(lb==="LD AIRWY"){if(p!=="FPLCAT")return airwayEntry()?"":"dim";const r=catRowAt();return r&&r.idx>0&&airwaysAt(catPlan().legs[r.idx-1]).length?"":"dim";}
 if(p==="FPLCAT"&&["ACTIVE","INVERT","EDIT","COPY","DELETE","EXPORT"].includes(lb))return catPlan()?"":"dim";
 if(lb==="NOTAM")return "dim";
 if(p==="WPTAPT"&&!m.chart&&["INFO","DP","STAR","APR","WX"].includes(lb)){
  if(lb===m.wptView)return "sel";
  if(["DP","STAR","APR"].includes(lb)){const r=wptRows(p),t=r[clamp(S.wptCursor,0,Math.max(r.length-1,0))];
   return t&&procList(t.id,{DP:"DEP",STAR:"ARR",APR:"APR"}[lb]).length?"":"dim";}
  return "";}
 if((lb==="APR"||lb==="LD APR")&&p==="NRSTAPT"){const r=wptRows(p),t=r[S.wptCursor%Math.max(r.length,1)];return t&&procList(t.id,"APR").length?"":"dim";}
 if(["BELOW","NORMAL","ABOVE","UNREST"].includes(lb))return (m.trafficAlt||"UNREST")===lb?"sel":"";
 if(lb==="CHECK"||lb==="UNCHECK")
  return CHECKLIST[S.mfd.chkCat][1][S.mfd.chkItem]?"":"dim"; // the CHECKLIST field, GO TO NEXT row
 if(p==="TRIP"&&["AUTO","MANUAL"].includes(lb))return m.tripMode===lb?"sel":"";
 if(p==="TRIP"&&["FPL","WPTS"].includes(lb))return m.tripSel===lb?"sel":"";
 if(p==="GPS"&&["GPS1","GPS2"].includes(lb))return m.gpsRx===+lb[3]?"sel":"";
 if(p==="GPS"&&["RAIM","SBAS"].includes(lb))return m.gpsView===lb?"sel":"";
 if(p==="SYSTEM"&&["LRU","ARFRM"].includes(lb))return m.sysWindow===lb?"sel":"";
 if(p==="SYSTEM"&&/DB$/.test(lb))return m.sysWindow==="DB"?"sel":"";
 if(lb==="ANN TEST")return S.time-m.annTestAt<0.4?"sel":""; // momentary (silent trainer)
 if(lb==="CNCL VNV")return ""; // oracle not grey
 if(lb==="ATK OFST")return m.atkEdit?"sel":m.atkOfst?"":"dim";
 if(lb==="SHW CHRT")return m.chart?"sel":"";
 if(["APT","RNWY","FREQ","APR","VOR"].includes(lb))return m.wptTab===lb?"sel":"";
 if(lb==="TIS")return m.trafficTis?"sel":"";
 if(lb==="MUTE"&&p==="TRAFFIC")return m.trafficMute?"sel":"";
 if(["STANDBY","OPERATE","TEST"].includes(lb))return m.trafficMode===lb?"sel":"";
 if(lb==="CELL"||lb==="STRIKE")return m.strmMode===lb?"sel":"";
 if(lb==="360"||lb==="ARC")return m.strmView===lb?"sel":"";
 if(p==="WX"&&["NEXRAD","ECHO TOP","CLD TOP","LTNG","CELL MOV","SIG/AIR","METAR",
   "LEGEND","FRZ LVL","COUNTY","CYCLONE"].includes(lb))return m.wxProd[lb]?"sel":
   lb==="LEGEND"&&!Object.keys(m.wxProd).some(k=>m.wxProd[k])?"dim":""; // LEGEND needs a product [guide p. 332]
 if(p==="WX"&&S.mfdSoft===14&&["OFF","CURRENT","12 HR","24 HR","36 HR","48 HR"].includes(lb))
  return m.wxSfc===lb?"sel":"";
 if(p==="WX"&&S.mfdSoft===15&&lb!=="PREV"&&lb!=="NEXT"&&lb!=="LEGEND"&&lb!=="BACK"&&lb!=="CHKLIST")
  return m.wxWind===lb?"sel":"";
 if(lb==="RADIO"||lb==="INFO"||lb==="LOCK")return m.xm.mode===lb?"sel":"";
 if(lb==="MUTE"&&p==="XM")return m.xmMute?"sel":"";
 if(/^PS\d+$/.test(lb))return m.xmPresetSel===+lb.slice(2)?"sel":"";
 return ""; }
const MFD_TITLES={NAVMAP:"MAP - NAVIGATION MAP",TRAFFIC:"MAP - TRAFFIC MAP",STRMSCP:"MAP - STORMSCOPE",
 WX:"MAP - WEATHER DATA LINK",TERRAIN:"MAP - TERRAIN",WPTAPT:"WPT - AIRPORT INFORMATION",WPTINT:"WPT - INTERSECTION INFORMATION",
 WPTNDB:"WPT - NDB INFORMATION",WPTVOR:"WPT - VOR INFORMATION",WPTUSR:"WPT - USER WAYPOINT INFORMATION",
 TRIP:"AUX - TRIP PLANNING",UTILITY:"AUX - UTILITY",GPS:"AUX - GPS STATUS",XM:"AUX - XM INFORMATION",
 SETUP:"AUX - SYSTEM SETUP",SYSTEM:"AUX - SYSTEM STATUS",NRSTAPT:"NRST - NEAREST AIRPORTS",
 NRSTINT:"NRST - NEAREST INT",NRSTNDB:"NRST - NEAREST NDB",NRSTVOR:"NRST - NEAREST VOR",
 NRSTUSR:"NRST - NEAREST USR",NRSTFREQ:"NRST - NEAREST FREQ",NRSTAIRSPACE:"NRST - NEAREST AIRSPACE",
 FPL:"FPL - ACTIVE FLIGHT PLAN",FPLCAT:"FPL - FLIGHT PLAN CATALOG",PROC:"PROCEDURES",CHKLIST:"\u2713LST - CHECKLIST"};
// EIS strip: gauges are drawn by app/eis.js, what each page shows is in
// app/aircraft.js.
// panel 151x686 field coords, type41 arcs 127x127 centres (73,69)/(73,192)
// r63 sweep225 stroke3, needle to r-16 + diamond head, label (73,ay+78),
// digital (73,ay+99) pix25, end labels; type44 bars x10 w127 h13 at
// y273/328/374/420/466, bands bottom half, marker triangle w23 black outline;
// fuel double bar y510 h28 markers w25 L/R. Club electrical six-line block
// below fuel (club wins over trainer v8 two-line volts/amps).
// What the engine pages read. LEAN: per-cyl offsets synthetic state.
function eisReadings(){ const e=S.engine,n=acft().cylinders;
 const cyls=(base,step)=>[...Array(n)].map((_,i)=>base+(i-(n-1)/2)*step+((i*37)%5-2)*step*0.4);
 // Invalid sensor: readout removed, pointer gone, red X [guide sec.3:
 // "red X across the gauge and the readout is removed"]. Null readings
 // draw no pointer and "___"; per-cylinder probes fail individually.
 const dead=k=>failOn("gea")||failOn(k);
 const per=(vals,k)=>vals.map((v,i)=>dead(k)||failOn(k+(i+1))?null:v);
 const egts=per(cyls(e.egt,22),"egt"),chts=per(cyls(e.cht,9),"cht");
 const leanPeak=e.assist&&egts[e.cyl]!=null?e.leanPeak:null;
 const galRem=failOn("gea")?null:(e.galRem??e.fuelL+e.fuelR); // totalizer, not qty sensors
 const hrs=!dead("ff")&&e.ff>0.1&&galRem!=null?galRem/e.ff:null;
 const r={...e,egts,chts,leanPeak,belowPeak:leanPeak==null||egts[e.cyl]==null?null:egts[e.cyl]-leanPeak,
  galRem,alt:S.alt,fuelUnit:S.setup.fuelU==="L"?"L":"GAL",
  endur:hrs==null?"___":Math.floor(hrs)+":"+String(Math.floor(hrs%1*60)).padStart(2,"0"),
  rangeNm:hrs==null?null:Math.round(hrs*(S.gs||0))};
 for(const k of["rpm","man","ff","oilP","oilT","vac","fuelL","fuelR"])if(dead(k))r[k]=null;
 r.rpm100=r.rpm==null?null:r.rpm/100;
 if(failOn("gea"))r.fuelPres=r.co=null;
 if(dead("volts"))r.volts=r.essVolts=null;
 if(dead("amps"))r.amps=r.sbyAmps=null;
 if(failOn("gea"))r.engHrs=r.fuelUsed=null;
 if(dead("ff"))r.fuelUsed=null;
 return r; }
function drawEIS(c){
 c.save();c.translate(0,56);
 rect(c,0,0,151,686,"#202020");rect(c,0,0,151,3,C.blk);
 const{gauges,eis}=acft(),r=eisReadings();
 for(const[name,...at]of eis[S.mfd.eis]||eis.ENGINE){const g=gauges[name];
  EIS_KINDS[g.kind](c,g,r,...at);
  // Sensor invalid: red X across the gauge; GEA = all [App A]
  const vname={chts:"cht",egts:"egt"}[g.value]||g.value;
  const vals=g.values||(vname?[vname]:[]);
  const bad=g.kind!=="title"&&(failOn("gea")||vals.some(v=>failOn(v)));
  if(bad){const y=at[0],h=g.kind==="arc"?120:g.kind==="columns"?at[1]-at[0]:
    g.kind==="tank"?64:g.kind==="bar"?52:28;
   // Fuel QTY fails per wing: X covers only that tank's half (L above
   // the line, R below); both/GEA = full X. Other pointer remains.
   if(g.kind==="tank"&&!failOn("gea")&&failOn("fuelL")!==failOn("fuelR"))
    redX(c,4,failOn("fuelL")?y-22:y-2,143,failOn("fuelL")?24:30);
   else redX(c,4,(g.kind==="arc"?y-58:g.kind==="bar"||g.kind==="tank"?y-34:y-14),143,h);}}
 c.restore();
}
// Full-page EIS-ENGINE display [DA40 Cockpit Reference p.6-9]: six dials
// 2x3 at left, EGT over CHT columns centre, electrical / CO (lean) /
// fuel calculator / total time at right. LEAN adds peak markers and
// delta-peak for the first/last cylinder to peak.
function eisFullActive(){return !!acft().eisFull&&(S.mfd.eis==="ENGINE"||S.mfd.eis==="LEAN");}
const LEAN_DY=408; // delta-peak row: below cyl numbers (381), above CHT label (426)
function drawEisFull(c){
 const{gauges}=acft(),r=eisReadings(),lean=S.mfd.eis==="LEAN";
 rect(c,0,56,1024,686,C.blk);
 const dial=(name,cx,cy,fails)=>{const g=gauges[name],rad=98;
  EIS_KINDS[g.kind](c,g,r,cx,cy,rad);
  if(failOn("gea"))redX(c,cx-rad,cy-rad,2*rad,2*rad);
  else if(g.kind==="dual")fails.forEach((f,i)=>{if(failOn(f))
   redX(c,i?cx+8:cx-rad+8,cy-rad+14,rad-16,2*rad-28);}); // failed needle's half
  else if(fails.some(f=>failOn(f)))redX(c,cx-rad,cy-rad,2*rad,2*rad);};
 dial("manDial",135,178,["man"]);dial("rpmDial",365,178,["rpm"]);
 dial("oilDial",135,402,["oilT","oilP"]);dial("fuelDial",365,402,["ff","gea"]);
 dial("fuelLDial",135,626,["fuelL"]);dial("fuelRDial",365,626,["fuelR"]);
 // Centre temperature box: EGT columns over CHT columns.
 rect(c,478,66,222,664,null,C.w);
 txt(c,"TEMPERATURE",589,84,13,C.w,"c");
 const temp=(label,graph,vals,top,bottom,scale)=>{const g=gauges[graph];
  txt(c,label,486,top-26,13,C.w);
  for(const t of scale){const y=bottom-(bottom-top)*(t-g.scale[0])/(g.scale[1]-g.scale[0]);
   txt(c,String(t),548,y+4,12,C.w,"r");LN(c,552,y,560,y,C.w,1);}
  EIS_KINDS.columns(c,g,r,top,bottom,564,128);
  vals.forEach((v,i)=>txt(c,v==null?"___":String(Math.round(v)),564+128*(i+.5)/vals.length,top-8,12,C.w,"c"));};
 temp("EGT °F","egtGraph",r.egts,128,372,[1300,1400,1500,1600,1700]);
 if(lean){const pk=r.leanPeak!=null?r.cyl:-1; // peaked cylinder, even once below peak
  // Marker at the peaked column's base [Ref p.8]; delta row clear below
  // the cylinder numbers, value beside its label (no indicia overlap).
  if(pk>=0){const mx=564+128*(pk+.5)/r.egts.length;
   rect(c,Math.round(mx)-14,372-17,28,15,C.cyn);
   txt(c,pk===r.egts.length-1?"Last":"1st",mx,372-5,12,C.blk,"c");}
  txt(c,"Δ PEAK",520,LEAN_DY,14,C.w);
  txt(c,r.belowPeak==null?"___":String(Math.round(r.belowPeak)),592,LEAN_DY,16,C.cyn);}
 temp("CHT °F","chtGraph",r.chts,452,688,[100,200,300,400,500]);
 // Right column boxes.
 const box=(y,h,title)=>{rect(c,714,y,296,h,null,C.w);
  if(title)txt(c,title,862,y+18,13,C.w,"c");};
 box(66,196,"ELECTRICAL");
 EIS_KINDS.bar(c,gauges.ampsBar,r,140,744,210);
 txt(c,r.amps==null?"___":(r.amps>=0?"+":"")+r.amps.toFixed(0),862,166,15,C.w,"c");
 EIS_KINDS.bar(c,gauges.voltsBar,r,222,744,210);
 txt(c,r.volts==null?"___":r.volts.toFixed(1),862,248,15,C.w,"c");
 if(failOn("gea")||failOn("amps"))redX(c,730,86,264,66);
 if(failOn("gea")||failOn("volts"))redX(c,730,168,264,66);
 if(lean){box(276,64,"CARBON MONOXIDE");
  txt(c,r.co==null?"___ PPM":Math.round(r.co)+" PPM",862,326,17,C.w,"c");}
 box(452,176,"FUEL CALCULATOR");
 const rows=[["GALLONS REMAIN",r.galRem==null?"___":r.galRem.toFixed(1)],
  ["GALLONS USED",r.fuelUsed==null?"___":r.fuelUsed.toFixed(1)],
  ["ENDURANCE",r.endur],["RANGE NM",r.rangeNm==null?"___":String(r.rangeNm)]];
 rows.forEach(([k,v],i)=>{txt(c,k,730,506+i*32,14,C.w);
  txt(c,v,994,506+i*32,16,C.cyn,"r");});
 box(642,88,null);
 txt(c,"TOTAL TIME IN SERVICE",862,670,13,C.w,"c");
 txt(c,r.engHrs==null?"___ HRS":r.engHrs.toFixed(1)+" HRS",862,706,18,C.w,"c");
}
let mapPan=null; // the PFD inset pans apart from the MFD: set while it draws
function proj(p,cx,cy,scale,rotDeg){
 const dx=(p.lon-S.lon)*54.6,dy=(p.lat-S.lat)*60;
 let x=dx,y=-dy;if(rotDeg){const a=-rotDeg*Math.PI/180,rx=x*Math.cos(a)-y*Math.sin(a),ry=x*Math.sin(a)+y*Math.cos(a);x=rx;y=ry;}
 const pan=mapPan||S.mfd;return[cx+x*scale+pan.panX,cy+y*scale+pan.panY];}
// The map's angle over true north
function rotForOrient(){return S.mfd.orient==="N-UP"?0:(S.mfd.orient==="TRK-UP"?S.trk:S.mfd.orient==="DTK-UP"?dtkLeg():S.hdg)+S.magvar;} // NORTH/TRACK/DTK/HDG UP
// Real geography + airspace (app/data-map.js, tools/fetch_map_data.py):
// Natural Earth 10m land/lakes/rivers/urban/roads/states/cities and FAA
// CIFP UC/UR airspace polygons. Depiction per Pilot's Guide 190-00498-04
// Tables 5-1/5-2 (default range gates), Table 5-3 (declutter levels) and
// Appendix F line symbols: Class B solid blue, Class C solid magenta,
// Class D dashed blue, MOA dotted magenta, Restricted/Prohibited/Warning/
// Alert/other dotted blue, state border dashed white. Shelf labels are
// ceiling over floor in hundreds (B/C); Class D is the ceiling only, a
// plain bold number with no brackets [oracle]; exact label placement is
// not in the guide [U] — centroid of each shelf area, declutter-gated,
// offset above-left when that centroid sits on an airport marker [oracle].
// Basemap land/water fills are runtime style records in the trainer [U]
// (spec/audit-mfd s1-2); dark land/water follows guide Fig 5-46.
const _ringBox=new WeakMap();
function ringBox(r){ let b=_ringBox.get(r); if(b)return b;
 b=[1e9,1e9,-1e9,-1e9];
 for(let i=0;i<r.length;i+=2){b[0]=Math.min(b[0],r[i]);b[2]=Math.max(b[2],r[i]);
  b[1]=Math.min(b[1],r[i+1]);b[3]=Math.max(b[3],r[i+1]);}
 _ringBox.set(r,b); return b; }
function projLL(lon,lat,cx,cy,scale,rot,panX,panY){
 let x=(lon-S.lon)*54.6,y=-(lat-S.lat)*60;
 if(rot){const a=-rot*Math.PI/180,rx=x*Math.cos(a)-y*Math.sin(a),ry=x*Math.sin(a)+y*Math.cos(a);x=rx;y=ry;}
 return[cx+x*scale+(panX||0),cy+y*scale+(panY||0)]; }
// Visible lat/lon window (generous, rotation-safe) for spatial culling.
function viewBox(cx,cy,scale,mx,my,mw,mh,panX,panY){
 const rNm=Math.hypot(mw,mh)/2/Math.max(scale,0.001)+5;
 const cLat=S.lat-(panY||0)/scale/60,cLon=S.lon-(panX||0)/scale/54.6;
 return[cLon-rNm/54.6,cLat-rNm/60,cLon+rNm/54.6,cLat+rNm/60]; }
function traceRing(c,r,cx,cy,scale,rot,panX,panY,close){
 let started=false,lx=0,ly=0;
 for(let i=0;i<r.length;i+=2){
  const[x,y]=projLL(r[i],r[i+1],cx,cy,scale,rot,panX,panY);
  if(started&&Math.abs(x-lx)<1.2&&Math.abs(y-ly)<1.2&&i<r.length-2)continue;
  started?c.lineTo(x,y):c.moveTo(x,y);started=true;lx=x;ly=y;}
 if(close)c.closePath(); }
// Road shields by route class [guide App F basemap symbols; MUTCD M1-1]:
// Interstate = red crown / blue body / white border+number shield;
// US (Federal) = white oval, black number; State/other = white circle,
// black number. Class from Natural Earth level in data (rd.c).
function drawRoadShield(c,x,y,n,cls){
 const w=Math.max(19,txtW(c,n,10)+(cls==="I"?9:6)),h=cls==="I"?20:cls==="S"?Math.min(w,20):16,hw=w/2,hh=h/2;
 if(cls==="I"){
  const path=()=>{c.beginPath();
   c.moveTo(x-hw,y-hh+2);c.quadraticCurveTo(x-hw,y-hh,x-hw+3,y-hh);
   c.quadraticCurveTo(x,y-hh+3,x+hw-3,y-hh);
   c.quadraticCurveTo(x+hw,y-hh,x+hw,y-hh+2);
   c.quadraticCurveTo(x+hw,y+hh-3,x,y+hh);
   c.quadraticCurveTo(x-hw,y+hh-3,x-hw,y-hh+2);c.closePath();};
  path();c.fillStyle="#003DA5";c.fill();
  c.save();path();c.clip();rect(c,x-hw,y-hh,w,6,"#BF0A30");c.restore();
  path();c.strokeStyle=C.w;c.lineWidth=1.2;c.stroke();
  txt(c,n,x,y+3,10,C.w,"c",true);
 }else{ // U oval / S circle (wider ellipse for 3-digit/text names)
  c.beginPath();c.ellipse(x,y,hw,hh-1,0,0,7);
  c.fillStyle=C.w;c.fill();c.strokeStyle=C.blk;c.lineWidth=1;c.stroke();
  txt(c,n,x,y,10,C.blk,"c",true); }
 return[w,h]; }
function drawBasemap(c,mx,my,mw,mh,cx,cy,scale,rot,opts){
 mapLabelObstacles=[];
 opts=opts||{};
 const rangeNm=opts.rangeNm||mh/Math.max(scale,0.01),decl=S.declutterLevel;
 const cfg=mapCfg(),land=cfg.land;
 const topo=opts.topo!==false&&rangeNm<=cfg.topoRng,terrain=!!opts.terrain; // TOPO DATA + range [guide]
 const panX=opts.panX??S.mfd.panX,panY=opts.panY??S.mfd.panY;
 rect(c,mx,my,mw,mh,topo||terrain?"#0B2440":"#000000"); // water / topo-off black [guide]
 if(typeof MAP_DATA==="undefined")return;
 if(!topo&&!terrain)return; // TOPO off removes all cartographic data [guide]
 const G=MAP_DATA.geo,vb=viewBox(cx,cy,scale,mx,my,mw,mh,panX,panY);
 const vis=r=>{const b=ringBox(r);return b[2]>=vb[0]&&b[0]<=vb[2]&&b[3]>=vb[1]&&b[1]<=vb[3];};
 // land (TOPO/TERRAIN shading; black when topo removed [guide p.148])
 // TERRAIN: red <=100ft below, yellow 100-1000, black >1000 [guide].
 // No DEM in bundle: land treated as ~sea level [U], so colour keys
 // off aircraft height above sea level.
 c.fillStyle=terrain?(S.altTrue<=100?"#C00000":S.altTrue<=1000?"#C0A000":"#000000"):topo?"#1E4028":"#101010";c.beginPath();
 for(const r of G.land)if(vis(r))traceRing(c,r,cx,cy,scale,rot,panX,panY,true);
 c.fill();
 if(cfg.landData&&decl===0&&rangeNm<=300){ // urban areas: land data, declutter-1 removes [Table 5-3 roads/cities]
  c.fillStyle="rgba(150,140,110,0.35)";c.beginPath();
  for(const r of G.urban)if(vis(r))traceRing(c,r,cx,cy,scale,rot,panX,panY,true);
  c.fill(); }
 // lakes + rivers: shown at every declutter level, RIVER/LAKE range [Table 5-1/5-3]
 if(cfg.landData&&mapItemVisible(land.riverLake,rangeNm)){
  c.fillStyle=topo||terrain?"#14507E":"#0B2440";c.beginPath();
  for(const r of G.lakes)if(vis(r))traceRing(c,r,cx,cy,scale,rot,panX,panY,true);
  c.fill();
  c.strokeStyle="#2E7FC2";c.lineWidth=rangeNm<=50?2:1;c.beginPath();
  for(const rv of G.rivers)if(vis(rv.p))traceRing(c,rv.p,cx,cy,scale,rot,panX,panY,false);
  c.stroke(); }
 if(cfg.landData&&mapItemVisible(land.latLon,rangeNm)&&opts.grid!==false&&decl<=1){ // LAT/LON grid, default Off [Table 5-1]
  const llPx=mapTextPx(land.latLon.text,11);
  const step=rangeNm>200?5:rangeNm>80?2:rangeNm>30?1:rangeNm>12?0.5:0.25;
  c.strokeStyle="rgba(180,200,220,0.55)";c.lineWidth=1.2;c.beginPath();
  for(let lon=Math.ceil(vb[0]/step)*step;lon<=vb[2];lon+=step){
   const[x1,y1]=projLL(lon,vb[1],cx,cy,scale,rot,panX,panY);
   const[x2,y2]=projLL(lon,vb[3],cx,cy,scale,rot,panX,panY);
   c.moveTo(x1,y1);c.lineTo(x2,y2);}
  for(let lat=Math.ceil(vb[1]/step)*step;lat<=vb[3];lat+=step){
   const[x1,y1]=projLL(vb[0],lat,cx,cy,scale,rot,panX,panY);
   const[x2,y2]=projLL(vb[2],lat,cx,cy,scale,rot,panX,panY);
   c.moveTo(x1,y1);c.lineTo(x2,y2);}
  c.stroke();
  if(opts.labels!==false)for(let lon=Math.ceil(vb[0]/step)*step;lon<=vb[2];lon+=step){
   const[x]=projLL(lon,S.lat,cx,cy,scale,rot,panX,panY);
   if(llPx&&x>mx+24&&x<mx+mw-24)txt(c,Math.abs(lon).toFixed(step<1?2:0)+"W",x,my+mh-8,llPx,"rgba(200,215,230,0.8)","c");}
  if(opts.labels!==false)for(let lat=Math.ceil(vb[1]/step)*step;lat<=vb[3];lat+=step){
   const[,y]=projLL(S.lon,lat,cx,cy,scale,rot,panX,panY);
   if(llPx&&y>my+14&&y<my+mh-14)txt(c,lat.toFixed(step<1?2:0)+"N",mx+26,y,llPx,"rgba(200,215,230,0.8)","c");}}
 if(cfg.landData&&decl===0){ // roads/cities/state borders: No Declutter only [Table 5-3]
  { // FREEWAY (major) / LOCAL HWY (secondary) ranges [Table 5-1]
   for(const t of[2,1]){ if(!mapItemVisible(t===1?land.freeway:land.localHwy,rangeNm))continue;
    c.strokeStyle=t===1?"rgba(230,225,205,0.85)":"rgba(170,170,170,0.6)";
    c.lineWidth=t===1?1.6:1;c.beginPath();
    for(const rd of G.roads)if(rd.t===t&&vis(rd.p))traceRing(c,rd.p,cx,cy,scale,rot,panX,panY,false);
    c.stroke(); } }
  if(opts.labels!==false&&rangeNm<=50&&land.freeway.text!=="NONE"){ // highway shields [App F]
   const seen=new Set();
   for(const rd of G.roads){ const key=(rd.c||"S")+rd.n;
    if(!rd.n||seen.has(key)||!vis(rd.p))continue;
    const mid=rd.p.length>>2<<1;
    const[x,y]=projLL(rd.p[mid],rd.p[mid+1],cx,cy,scale,rot,panX,panY);
    if(x<mx+20||x>mx+mw-20||y<my+14||y>my+mh-14)continue;
    seen.add(key);
    const[w,h]=drawRoadShield(c,x,y,rd.n,rd.c||"S");
    mapLabelObstacles.push([x-w/2,y-h/2,x+w/2,y+h/2]); } }
  // state/province border dashed white [Appendix F], STATE/PROV range
  if(mapItemVisible(land.stateProv,rangeNm)){
   c.strokeStyle="rgba(255,255,255,0.55)";c.lineWidth=1;c.setLineDash([6,5]);c.beginPath();
   for(const r of G.states)if(vis(r))traceRing(c,r,cx,cy,scale,rot,panX,panY,false);
   c.stroke();c.setLineDash([]); }
  if(opts.labels!==false){ // cities by class range/text [Table 5-1]
   for(const city of G.cities){
    const item=city.pop>200000?land.largeCity:city.pop>50000?land.mediumCity:land.smallCity;
    if(!mapItemVisible(item,rangeNm))continue;
    const[x,y]=projLL(city.lon,city.lat,cx,cy,scale,rot,panX,panY);
    if(x<mx+4||x>mx+mw-4||y<my+4||y>my+mh-4)continue;
    c.fillStyle="#B0B0B0";c.beginPath();
    c.arc(x,y,city.pop>200000?4:city.pop>50000?3:2,0,7);c.fill();
    const px=mapTextPx(item.text,11);
    if(px&&rangeNm<=100){txt(c,city.n,x+7,y+1,px,C.blk);txt(c,city.n,x+6,y,px,"#D8D8D8");
     mapLabelObstacles.push([x+6,y-6,x+6+txtW(c,city.n,px),y+6]);} } }
  if(opts.labels!==false&&rangeNm<=75&&land.riverLake.text!=="NONE"){ // river/lake names: No Declutter only [Table 5-3]
   const rlPx=mapTextPx(land.riverLake.text,11);
   const seen=new Set();
   for(const rv of G.rivers){ if(!rv.n||seen.has(rv.n)||!vis(rv.p))continue;
    const mid=rv.p.length>>2<<1;
    const[x,y]=projLL(rv.p[mid],rv.p[mid+1],cx,cy,scale,rot,panX,panY);
    if(x<mx+30||x>mx+mw-30||y<my+10||y>my+mh-10)continue;
    seen.add(rv.n);
    txt(c,rv.n.toUpperCase(),x+1,y+1,rlPx,C.blk,"c");
    txt(c,rv.n.toUpperCase(),x,y,rlPx,"#7FC4EE","c");
    const rw=txtW(c,rv.n.toUpperCase(),rlPx);
    mapLabelObstacles.push([x-rw/2,y-6,x+rw/2,y+6]); } } }
}
function drawTerrain(c,mx,my,mw,mh,cx,cy,scale,rot){ // compat wrapper
 // Terrain Proximity page always shows terrain shading [guide]; other
 // maps only with the TERRAIN layer on. Shading itself is sea-level
 // approximate: no DEM is bundled [U] (see drawBasemap).
 drawBasemap(c,mx,my,mw,mh,cx,cy,scale,rot,
  {rangeNm:mh/Math.max(scale,0.01),topo:S.mfd.layers.TOPO,
   terrain:S.mfd.layers.TERRAIN||S.mfd.page==="TERRAIN"}); }
const AIRSPACE_STYLE={ // Appendix F line symbols
 B:{col:"#3080FF",w:2,dash:[]},C:{col:"#C000C0",w:2,dash:[]},
 D:{col:"#3080FF",w:1.6,dash:[7,5]},M:{col:"#C000C0",w:1.6,dash:[],sua:true},
 R:{col:"#3080FF",w:1.6,dash:[],sua:true},P:{col:"#3080FF",w:1.6,dash:[],sua:true},
 W:{col:"#3080FF",w:1.6,dash:[],sua:true},A:{col:"#3080FF",w:1.6,dash:[],sua:true},
 U:{col:"#3080FF",w:1.6,dash:[],sua:true}}; // SUA: consecutive parallel lines [App F]
function airspaceVisible(cls,rangeNm){ // Aviation-group range [Table 5-2] + declutter [Table 5-3]
 const decl=S.declutterLevel,av=mapCfg().aviation;
 const item={B:av.classB,C:av.classC,D:av.classD,M:av.moa,R:av.restricted}[cls]||av.otherAirspace;
 const declMax=(cls==="M"||cls==="R")?2:1;
 return decl<=declMax&&mapItemVisible(item,rangeNm); }
function airspaceTextPx(cls){ const av=mapCfg().aviation;
 const item={B:av.classB,C:av.classC,D:av.classD,M:av.moa,R:av.restricted}[cls]||av.otherAirspace;
 return mapTextPx(item.text,12); }
let pendingAirspaceLabels=[];
function drawAirspace(c,cx,cy,scale,rot,clip,rangeNm,panX,panY){
 if(typeof MAP_DATA==="undefined")return;
 rangeNm=rangeNm||clip[3]/Math.max(scale,0.01); // range = top-to-bottom [guide Table 5-1/5-2]
 panX=panX??S.mfd.panX;panY=panY??S.mfd.panY;
 const vb=viewBox(cx,cy,scale,clip[0],clip[1],clip[2],clip[3],panX,panY);
 const labels=[];
 for(const a of MAP_DATA.airspace){
  if(!airspaceVisible(a.cls,rangeNm))continue;
  const st=AIRSPACE_STYLE[a.cls]||AIRSPACE_STYLE.U;
  for(const ar of a.areas){
   const b=ringBox(ar.r);
   if(b[2]<vb[0]||b[0]>vb[2]||b[3]<vb[1]||b[1]>vb[3])continue;
   c.strokeStyle=st.col;c.lineWidth=st.w;c.setLineDash(st.dash);c.beginPath();
   traceRing(c,ar.r,cx,cy,scale,rot,panX,panY,true);c.stroke();c.setLineDash([]);
   if(st.sua){ // second parallel line offset inward ~3px
    const pts=[];for(let i=0;i<ar.r.length;i+=2)pts.push(projLL(ar.r[i],ar.r[i+1],cx,cy,scale,rot,panX,panY));
    const gx=pts.reduce((a,q)=>a+q[0],0)/pts.length,gy=pts.reduce((a,q)=>a+q[1],0)/pts.length;
    c.beginPath();pts.forEach(([x,y],i)=>{const d=Math.hypot(gx-x,gy-y)||1;
     const ox=x+(gx-x)/d*3,oy=y+(gy-y)/d*3;i?c.lineTo(ox,oy):c.moveTo(ox,oy);});
    c.closePath();c.stroke();}
   if(rangeNm<=100&&S.declutterLevel<=1&&airspaceTextPx(a.cls))labels.push({a,ar,b}); } }
 // shelf labels: ceiling/floor hundreds (B/C), ceiling (D), name (SUA)
 const placed=[];
 for(const{a,ar,b}of labels){
  let lon=0,lat=0;for(let i=0;i<ar.r.length;i+=2){lon+=ar.r[i];lat+=ar.r[i+1];}
  lon/=ar.r.length/2;lat/=ar.r.length/2;
  if(typeof ringContains==="function"&&!ringContains(ar.r,lat,lon)){lon=(b[0]+b[2])/2;lat=(b[1]+b[3])/2;}
  let[x,y]=projLL(lon,lat,cx,cy,scale,rot,panX,panY);
  // Offset shelf label clear of any airport marker it would sit on
  // (Class D centroid is the airport itself), preferring above-left
  // of the marker [oracle].
  const aptXY=mapWpts().filter(p=>p.kind==="APT").map(p=>proj(p,cx,cy,scale,rot));
  if(aptXY.some(([ax,ay])=>Math.hypot(ax-x,ay-y)<24)){
   for(const[dx,dy]of[[-22,-18],[22,-18],[-22,18],[34,0],[-34,0],[0,-26],[0,26],[34,-20],[-34,20]]){
    const nx=x+dx,ny=y+dy;
    if(!aptXY.some(([ax,ay])=>Math.hypot(ax-nx,ay-ny)<24)){x=nx;y=ny;break;} } }
  if(x<clip[0]+26||x>clip[0]+clip[2]-26||y<clip[1]+14||y>clip[1]+clip[3]-14)continue;
  if(placed.some(p=>Math.abs(p[0]-x)<54&&Math.abs(p[1]-y)<26))continue;
  // Defer shelf labels: drawn after map symbols (drawAirspaceLabels)
  // so airport markers never cover the limits. Obstacle registered
  // now so waypoint labels still declutter around them.
  pendingAirspaceLabels.push({x,y,cls:a.cls,id:a.id,c:ar.c,f:ar.f,px:airspaceTextPx(a.cls)});
  placed.push([x,y]);
  mapLabelObstacles.push([x-26,y-14,x+26,y+14]); }
}
function drawAirspaceLabels(c){
 const hund=v=>v==null?"":v===0?"SFC":String(Math.round(v/100));
 for(const{x,y,cls,id,c:ceil,f:floor,px}of pendingAirspaceLabels){
  const col=(AIRSPACE_STYLE[cls]||AIRSPACE_STYLE.U).col;
  if(cls==="B"||cls==="C"){
   txt(c,hund(ceil),x+1,y-6,px,C.blk,"c");txt(c,hund(ceil),x,y-7,px,col,"c");
   LN(c,x-11,y+1,x+11,y+1,col,1);
   txt(c,hund(floor),x+1,y+10,px,C.blk,"c");txt(c,hund(floor),x,y+9,px,col,"c");
  }else if(cls==="D"){ // plain bold ceiling, no brackets [oracle]
   const s=hund(ceil);
   txt(c,s,x+1,y+1,px,C.blk,"c",true);txt(c,s,x,y,px,col,"c",true);
  }else{
   const s=id.toUpperCase();
   txt(c,s,x+1,y+1,px,C.blk,"c");txt(c,s,x,y,px,col,"c"); } }
 pendingAirspaceLabels=[]; }
// Obstacles (app/data-obstacles.js, FAA DOF public domain, >=200 ft
// AGL [guide App. B]): caret symbol, larger at >=1000 ft AGL, rays when
// lighted [guide App. F Table F-1; px sizes redrawn [U]]. Colour by
// obstacle top (MSL) vs aircraft altitude: red within 100 ft or above,
// yellow 100-1000 ft below, gray more than 1000 ft below [App. F].
// Display conditions [guide, Navigation Map Display Conditions]:
// TERRAIN on + OBSTACLE map-setup feature off shows caution+warning
// only; the Terrain Proximity Page always shows only caution+warning.
// The OBSTACLE setup toggle (which adds gray/safe) is not among the
// modelled Map Setup items, so gray obstacles never draw.
// Range gates: Navigation Map 50, Inset 10, FPL 15 [guide Table 6-7
// obstacle zoom ranges]; the Terrain page shares the nav-map range
// here [U], so it uses the 50 gate. Declutter: No/-1 only [Table 5-3].
function obstacleColor(amslFt){ const d=S.altTrue-amslFt;
 return d<=100?"#FF2020":d<=1000?"#FFD020":"#A0A0A0"; }
function obstacleVisible(rangeNm,itemNm){
 if(typeof OBSTACLES==="undefined"||!OBSTACLES.length)return false;
 if(S.declutterLevel>1)return false;
 if(itemNm)return !!S.pfd.insetLayers.TERRAIN&&rangeNm<=10;
 if(S.mfd.page==="TERRAIN")return rangeNm<=50;
 if(S.mfd.page==="FPL")return !!S.mfd.layers.TERRAIN&&rangeNm<=15;
 return !!S.mfd.layers.TERRAIN&&rangeNm<=50; }
function drawObstacles(c,cx,cy,scale,rot,clip,rangeNm,itemNm){
 if(!obstacleVisible(rangeNm,itemNm))return 0;
 const[mx,my,mw,mh]=clip,pan=mapPan||S.mfd;
 const vb=viewBox(cx,cy,scale,mx,my,mw,mh,pan.panX,pan.panY);
 let n=0;
 for(let i=0;i<OBSTACLES.length;i+=5){
  const lat=OBSTACLES[i]/10000,lon=OBSTACLES[i+1]/10000;
  if(lon<vb[0]||lon>vb[2]||lat<vb[1]||lat>vb[3])continue;
  const agl=OBSTACLES[i+2],amsl=OBSTACLES[i+3],lit=OBSTACLES[i+4];
  const col=obstacleColor(amsl);
  if(col==="#A0A0A0")continue; // safe tier needs OBSTACLE feature [above]
  const[x,y]=projLL(lon,lat,cx,cy,scale,rot,pan.panX,pan.panY);
  if(x<mx-14||x>mx+mw+14||y<my-14||y>my+mh+14)continue;
  const h=agl>=1000?13:9,w=h*0.65;
  for(const[cc,lw]of[[C.blk,3.5],[col,2]]){
   c.strokeStyle=cc;c.lineWidth=lw;c.beginPath();
   c.moveTo(x-w,y+h/2);c.lineTo(x,y-h/2);c.lineTo(x+w,y+h/2);c.stroke();
   if(lit)for(const dx of[-0.7,0,0.7]){c.beginPath();
    c.moveTo(x+dx*4,y-h/2-1.5);c.lineTo(x+dx*6,y-h/2-4.5);c.stroke();}}
  n++; }
 return n; }
function drawHoldTrack(c,h,x,y,scale,rot){
 // Racetrack: two straights + two 180deg std-rate turns. Inbound
 // leg ends at fix; outbound offset to holding side (right of
 // inbound course for right turns). Turn radius from groundspeed
 // at 3deg/s: R(nm)=GS/(20*pi)... GS kt -> nm/s / omega.
 const inb=(holdInbound(h)+S.magvar-rot-90)*Math.PI/180;
 const gs=Math.max(S.gs||110,60);
 const rNm=gs/3600/(3*Math.PI/180);
 const legNm=h.mode==="DIST"?h.len:h.len*gs/60;
 const L=Math.max(10,legNm*scale),R=Math.max(6,rNm*scale);
 const sgn=h.turn==="RIGHT"?1:-1;
 const ux=Math.cos(inb),uy=Math.sin(inb);
 const px=-uy*sgn,py=ux*sgn; // holding-side normal (screen)
 // inbound straight: A -> fix; outbound: B -> C offset 2R
 const Ax=x-ux*L,Ay=y-uy*L;
 const Bx=x+px*2*R,By=y+py*2*R;
 const Cx=Ax+px*2*R,Cy=Ay+py*2*R;
 c.save();c.strokeStyle=h.active?C.mag:C.w;c.lineWidth=2;c.beginPath();
 c.moveTo(Ax,Ay);c.lineTo(x,y);
 // 180 turn at fix end: centre fix+px*R, from fix around to B
 for(let i=1;i<=24;i++){const a=i/24*Math.PI;
  const vx=-px*Math.cos(a)+ux*Math.sin(a),vy=-py*Math.cos(a)+uy*Math.sin(a);
  c.lineTo(x+px*R+vx*R,y+py*R+vy*R);}
 c.lineTo(Cx,Cy);
 for(let i=1;i<=24;i++){const a=i/24*Math.PI;
  const vx=px*Math.cos(a)-ux*Math.sin(a),vy=py*Math.cos(a)-uy*Math.sin(a);
  c.lineTo(Ax+px*R+vx*R,Ay+py*R+vy*R);}
 c.closePath();c.stroke();
 c.restore();}
// itemNm: the PFD inset, where an item goes above its default maximum range
// [guide Fig 5-20], two range levels sooner than on the MFD [guide p. 155].
// Aviation/Land symbol item for a map point [Tables 5-1/5-2].
// Airport class from aptSizeClass() [Table 5-2]; its RNG defaults
// (250/150/50) are the class range gates, user-editable in Map Setup.
function mapSymbolItem(p){ const cfg=mapCfg(),av=cfg.aviation;
 if(p.kind==="APT")return {LARGE:av.largeApt,MEDIUM:av.mediumApt,SMALL:av.smallApt}[aptSizeClass(p)];
 return {FIX:av.intWpt,NDB:av.ndbWpt,VOR:av.vorWpt,USER:cfg.land.userWpt}[p.kind]||av.intWpt; }
function drawMapSymbols(c,cx,cy,scale,clip,extraObstacles,itemNm){
 const rot=rotForOrient(),mx=clip?clip[0]:151,my=clip?clip[1]:56,mw=clip?clip[2]:873,mh=clip?clip[3]:686;
 const cfg=mapCfg(),effNm=itemNm||mh/Math.max(scale,0.01); // inset: two levels sooner [guide]
 // FPL polyline magenta w3 + cyan arrowhead barbs at active dest (proto)
 // inactive legs white, active leg magenta [guide]
 // Vectors to final: one line, the final approach course extended to the FAF
 const route=mapRoute,mine=p=>route?route.pts.some(q=>q.id===p.id):S.fpl.includes(p.id)||p.id===S.directTo;
 if(route){let was=null;for(const q of route.pts){const at=proj(q,cx,cy,scale,rot);if(was)LN(c,...was,...at,C.w,3);was=at;}} // white: it is not being flown [guide Fig 5-58, 5-65]
 const vtf=S.proc.vtf&&aprLoaded(),active=[],seg=fplSeg(Math.max(legTo(),1)),LA=aprLoaded(); // the active leg goes on top of any leg it lies along
 const way=(l,col,w)=>{let was=null;for(const q of l){const at=proj(q,cx,cy,scale,rot);if(was)LN(c,...was,...at,col,w);was=at;}};
 // The turn at a waypoint, its first half with the leg into it: none where it is flown over
 const arcAt=i=>{const w=planPt(i),b=planPt(i+1),a=S.directTo&&S.dtoIndex===i?legFrom():i>0&&planPt(i-1);if(!w||!a||!b||w.kind==="ALT"||b.kind==="ALT"||a.kind==="ALT"||LA&&i===LA.mapIdx||holdFor(i))return null;const t=turnArc(a,w,b);return t&&t.lead*scale>2?t.pts:null;};
 const half=(i,second)=>{const t=arcAt(i),m=t&&(t.length-1)/2;return t?second?t.slice(m):t.slice(0,m+1):[planPt(i)];};
 if(!route){ if(vtf&&mapItemVisible(cfg.aviation.activeFpl,effNm))active.push([legFrom(),activeDest()]);
 if(ptkOn())for(let i=S.fplActive;i<ptkEnd();i++)way([wpt(S.fpl[i]),wpt(S.fpl[i+1])],C.w,1.5); // the original track [guide Fig 5-81]
 for(let i=0;i<S.fpl.length-1;i++){if(!planPt(i)||!planPt(i+1)||vtf&&i>=vtf.start-1&&i<vtf.mapIdx-1)continue;
  const l=[...i>0?half(i,true):[planPt(i)],...S.directTo&&S.dtoIndex===i+1?[planPt(i+1)]:half(i+1,false)];
  if(i===S.fplActive&&!S.directTo){if(mapItemVisible(cfg.aviation.activeFpl,effNm))active.push(l);}else if(mapItemVisible(cfg.aviation.nonActiveFpl,effNm))way(l,C.w,fplSeg(i+1)===seg?3:1.5);} // thin outside the part being flown [guide Table 5-7]
 for(const l of active)way(l,C.mag,3);
 if(ptkOn())for(let i=S.fplActive+1;i<=ptkEnd();i++){const[x,y]=proj(planPt(i),cx,cy,scale,rot);c.beginPath();c.arc(x,y,3,0,7);c.lineWidth=2;c.strokeStyle="#FF9000";c.stroke();} }
 const dest=route?null:activeDest();
 if(dest){const[x2,y2]=proj(dest,cx,cy,scale,rot);
  // Arrowhead barbs 10px cyan [E], along leg direction (prev FPL point ->
  // dest; ownship if dest is first leg), not ownship->dest bearing.
  const prev=S.directTo?null:legFrom();
  const[x1,y1]=prev?proj(prev,cx,cy,scale,rot):[cx,cy],ang=Math.atan2(y2-y1,x2-x1);
  LN(c,x2,y2,x2-Math.cos(ang-0.42)*10,y2-Math.sin(ang-0.42)*10,C.cyn,2);
  LN(c,x2,y2,x2-Math.cos(ang+0.42)*10,y2-Math.sin(ang+0.42)*10,C.cyn,2);}
 if(S.directTo&&dest&&mapItemVisible(cfg.aviation.activeFpl,effNm))
  way([legFrom()||S,...S.dtoIndex!=null?half(S.dtoIndex,false):[dest]],C.mag,3); // DTO leg solid magenta, along selected course
 // Top of descent: a gray circle on the course [guide p. 272]
 {const v=!route&&S.vnv.active&&vnvCalc(),p=v&&v.altDiff>100&&v.distToTod>0&&alongPlan(v.distToTod);
  if(p){const[x,y]=proj(p,cx,cy,scale,rot);c.beginPath();c.arc(x,y,4.5,0,7);c.lineWidth=2;c.strokeStyle="#B0B0B0";c.stroke();txt(c,"TOD",x+8,y,14,C.w);}}
 if(!route){const own=S.hold&&!S.hold.once?S.hold.idx:-1,at=(h,id)=>{const q=wpt(id);if(q){const[x,y]=proj(q,cx,cy,scale,rot);drawHoldTrack(c,h,x,y,scale,rot);}};
  for(const r of fplRows())if(r.type==="hold"&&r.of!==own)at({...r,dir:"INBOUND"},S.fpl[r.of]);
  if(S.hold)at(S.hold,S.hold.fix);}
 const syms=[],labs=[],pts=mapWpts().filter(p=>p.kind!=="ATK");
 if(!route&&ptkOn())for(let i=S.fplActive+1;i<=ptkEnd();i++){const p=planPt(i),[x,y]=proj(p,cx,cy,scale,rot);if(x>mx&&x<mx+mw&&y>my&&y<my+mh)labs.push({p,x,y});}
 if(route)for(const q of route.pts)if(q.kind!=="ATK"&&!pts.some(p=>p.id===q.id))pts.push(q);
 for(const id of route?[]:S.fpl){const w=atkAt(id);if(w){const[x,y]=proj(w,cx,cy,scale,rot);rect(c,x-5,y-5,10,10,null,"#FF9000",2);txt(c,String(w.nm),x,y+14,14,C.w,"c");}} // along track offset: an orange box [guide Fig 5-78]
 // Coincident-point suppression: a non-FPL intersection sitting on an
 // airport (or FPL waypoint) symbol is not drawn — guide declutter
 // removes intersections within the airport plan view, and stacked
 // symbol+label pairs are unreadable. FPL/active points always draw.
 const aptPts=pts.filter(p=>p.kind==="APT"||mine(p))
  .map(p=>proj(p,cx,cy,scale,rot));
 // Symbols are declutter + Map Setup RNG gated so wide ranges stay
 // readable: Table 5-1/5-2 defaults (airport classes 250/150/50,
 // INT/NDB 15, VOR 150), full top-to-bottom range basis.
 const rangeNm=mh/Math.max(scale,0.01);
 drawObstacles(c,cx,cy,scale,rot,[mx,my,mw,mh],rangeNm,itemNm);
 pts.forEach(p=>{const inFpl=mine(p);
  if(!declutterVisible(p)&&!inFpl)return;
  // Symbol range [Tables 5-1/5-2]: FPL waypoints use ACTIVE FPL WPT,
  // everything else its Aviation/Land item. Inset basis is itemNm.
  if(!mapItemVisible(inFpl?cfg.aviation.activeFplWpt:mapSymbolItem(p),effNm))return;
  const[x,y]=proj(p,cx,cy,scale,rot);
  if(!itemNm&&p.kind==="VOR"&&p.sub!=="DME"&&rangeNm>=2&&rangeNm<=80&&
     x>mx-160&&x<mx+mw+160&&y>my-160&&y<my+mh+160){
   // VOR compass rose [extracted: range idx>=10, ids 158/159/161;
   // 36 ticks, numeric labels every 30, magnetic orientation].
   // Radius from feature record [U]: 150px screen approx.
   const rr=150;
   c.save();c.strokeStyle="rgba(255,255,255,0.75)";c.lineWidth=1;
   c.beginPath();c.arc(x,y,rr,0,7);c.stroke();
   for(let d=0;d<360;d+=10){const a=(d+S.magvar-rot-90)*Math.PI/180;
    LN(c,x+Math.cos(a)*0.95*rr,y+Math.sin(a)*0.95*rr,
       x+Math.cos(a)*rr,y+Math.sin(a)*rr,"rgba(255,255,255,0.75)",1);}
   for(let d=0;d<360;d+=30){const a=(d+S.magvar-rot-90)*Math.PI/180;
    txt(c,String(d/10),x+Math.cos(a)*0.90*rr,y+Math.sin(a)*0.90*rr,11,C.w,"c");}
   {const a=(S.magvar-rot-90)*Math.PI/180,ux=Math.cos(a),uy=Math.sin(a);
    // Magnetic-north arrow at radial 0, pointing outward.
    poly(c,[[x+ux*(rr+11),y+uy*(rr+11)],
            [x+ux*(rr-1)-uy*5,y+uy*(rr-1)+ux*5],
            [x+ux*(rr-1)+uy*5,y+uy*(rr-1)-ux*5]],C.w);}
   c.restore();}
  if(x<mx-14||x>mx+mw+14||y<my-14||y>my+mh+14)return;
  if(p.kind==="FIX"&&!mine(p)&&
     aptPts.some(([ax,ay])=>Math.hypot(ax-x,ay-y)<14))return;
  if(!itemNm&&mapItemVisible(cfg.aviation.rwyExt,rangeNm)&&p.kind==="APT"&&p.rwyTrue!=null&&mine(p)){ // RWY EXTENSION, default Off [Table 5-2]
   // Runway extension, FPL airports only: centreline dashes
   // beyond both thresholds of longest runway, 1.5 NM each end.
   const a=(p.rwyTrue-rot-90)*Math.PI/180,ux=Math.cos(a),uy=Math.sin(a);
   c.save();c.strokeStyle="rgba(255,255,255,0.55)";c.lineWidth=1.4;
   c.setLineDash([7,6]);c.beginPath();
   c.moveTo(x+ux*11,y+uy*11);c.lineTo(x+ux*(11+1.5*scale),y+uy*(11+1.5*scale));
   c.moveTo(x-ux*11,y-uy*11);c.lineTo(x-ux*(11+1.5*scale),y-uy*(11+1.5*scale));
   c.stroke();c.restore();}
  drawMapSymbol(c,p,x,y,1,rot);
  syms.push({x,y,r:p.kind==="APT"?{LARGE:11.5,MEDIUM:9.5,SMALL:7.5}[aptSizeClass(p)]+(p.svc?4:0):
   p.kind==="NDB"?11:10,p});
  const labPx=mapTextPx((inFpl?cfg.aviation.activeFplWpt:mapSymbolItem(p)).text,14);
  if(labPx&&(route||!S.fpl.some((id,i)=>id===p.id&&i>S.fplActive&&ptkAt(i))))labs.push({p,x,y,size:labPx});}); // TEXT None: symbol only [guide]
 // Labels decluttered around the map centre (ownship obstacle) and any
 // caller obstacles (compass-rose labels, range/heading boxes): alternate
 // sides first, skip the label if boxed in. Default right offset by
 // symbol info[2] [E]: airport plain 12, VOR/NDB 10, FIX 13.
 const baseObstacles=mapLabelObstacles;mapLabelObstacles=[];
 const[ox,oy]=proj(S,cx,cy,scale,rot);
 placeMapLabels(c,labs,syms,
  [[ox-12,oy-16,ox+12,oy+16],...baseObstacles,...(extraObstacles||[])],
  [mx,my,mx+mw,my+mh],14,{APT:13,VOR:10,NDB:13,FIX:13,USER:8}); // NDB 13: redrawn ellipse half-width 10.5 would touch label at 10; APT 13 clears the Large disc
 // The name of an airway that is part of the plan, on its longest leg [guide Fig 5-61, 5-65]
 for(const a of route?route.airways||[]:S.airways.map(a=>({id:a.id,pts:S.fpl.slice(Math.max(a.start-1,0),a.start+a.len).map(wpt).filter(Boolean)}))){
  let best=null;for(let k=1;k<a.pts.length;k++){const p=proj(a.pts[k-1],cx,cy,scale,rot),q=proj(a.pts[k],cx,cy,scale,rot),d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(!best||d>best[2])best=[(p[0]+q[0])/2,(p[1]+q[1])/2,d];}
  const w=txtW(c,a.id,14)+6;if(best&&best[2]>w+34&&best[0]>mx+w&&best[0]<mx+mw-w&&best[1]>my+12&&best[1]<my+mh-12){rect(c,best[0]-w/2,best[1]-9,w,18,C.w,C.blk);txt(c,a.id,best[0],best[1],14,C.blk,"c");}}
}
// Highest Grid MORA within 10 NM of these places, ft; null where there is no data
function moraFt(pts){let top=null;if(typeof FAA_MORA==="undefined")return null;
 const near=(v,lo)=>clamp(v,lo,lo+1);
 for(const p of pts)for(let i=Math.floor(p.lat)-1;i<=p.lat+1;i++)for(let j=Math.floor(p.lon)-1;j<=p.lon+1;j++){
  if(distNm(p,{lat:near(p.lat,i),lon:near(p.lon,j)})>10)continue;
  const h=(FAA_MORA.rows[i-FAA_MORA.lat]||[])[j-FAA_MORA.lon];if(h==null)return null;top=Math.max(top??0,h*100);}
 return top;}
// From here to the end of the flight plan, or to the direct-to
function wayAhead(){const at=[{lat:S.lat,lon:S.lon}],d=activeDest();if(!d)return at;at.push(d);
 if(!S.directTo||S.dtoIndex>=0)for(let i=Math.max(legTo(),0)+1;i<S.fpl.length;i++){const w=planPt(i);if(w)at.push(w);}
 return at;}
const wayNm=w=>w.slice(1).reduce((s,p,i)=>s+distNm(w[i],p),0);
// The course sampled every 5 NM
const alongWay=w=>w.slice(1).flatMap((p,i)=>{const q=w[i],n=Math.ceil(distNm(q,p)/5)||1;
 return Array.from({length:n+1},(_,k)=>({lat:q.lat+(p.lat-q.lat)*k/n,lon:q.lon+(p.lon-q.lon)*k/n}));});
// Navigation Status Box fields [guide p. 38, 139; Trip Planning p. 250-251]. Dashes without
// a waypoint, a fuel flow or an altitude to go down to. MSA is the Grid MORA around here,
// ESA the highest along the rest of the plan [glossary; MORA for ESA is inferred, I].
function dataBarValue(k){const d=activeDest(),dis=d?distNm({lat:S.lat,lon:S.lon},d):0,m=S.setup.disSpd==="KM/KPH"?1.852:1,nm=m>1?"KM":"NM";
 const ete=d&&S.gs>5?dis/S.gs:null,gea=failOn("gea"),ff=gea||failOn("ff")||!(S.engine.ff>.1)?null:S.engine.ff,fob=gea?null:S.engine.galRem??S.engine.fuelL+S.engine.fuelR;
 const two=n=>String(n).padStart(2,"0"),alt=f=>f==null?U.alt(0).replace("0","_____"):U.alt(f),gal=g=>(g==null?U.fuel(0).replace("0","___"):U.fuel(Math.max(0,g))).replace("GAL","GL");
 switch(k){
  case"GS":return U.spd(S.gs);
  case"TAS":return failOn("adc")?U.spd(0).replace("0","___"):U.spd(S.tas);
  case"DTK":return d?ang3(dispAngle(dtkLeg())):"___°"; // the leg's course
  case"BRG":return d?ang3(dispAngle(brgTo({lat:S.lat,lon:S.lon},d))):"___°";
  case"TRK":return ang3(dispAngle(S.trk));
  case"TKE":return d?Math.round(angDiff(S.trk,dtkLeg()))+"°":"___°";
  case"DIS":return d?(dis*m<99.95?(dis*m).toFixed(1):Math.round(dis*m))+nm:"__._"+nm; // tenths up to 99.9
  case"XTK":return d?Math.abs(xtkNm()*m).toFixed(2)+nm:"_.__"+nm;
  case"ETE":{if(ete==null)return "__:__";const s=Math.round(ete*3600);return s>=3600?Math.floor(s/3600)+":"+two(Math.floor(s%3600/60)):two(Math.floor(s/60))+":"+two(s%60);}
  case"ETA":return ete==null?"__:__":clockStrings(new Date(Date.now()+ete*3600e3)).time.replace(/UTC$/,"");
  case"END":return ff==null?"_:__":(t=>Math.floor(t/60)+":"+two(t%60))(Math.floor(fob/ff*60));
  case"FOB":return gal(fob);
  case"FOD":return gal(ff!=null&&ete!=null?fob-ff*wayNm(wayAhead())/S.gs:null);
  case"MSA":return alt(moraFt([{lat:S.lat,lon:S.lon}]));
  case"ESA":return alt(d?moraFt(alongWay(wayAhead())):null);
  case"VSR":{const v=S.vnv.active?vnvCalc():null,on=v&&v.on&&!v.far;return on?U.vs(v.vsReq):U.vs(0).replace("0","____");}}
 return "___";}
// Ownship on the maps, x,y at its nose: right halves, nose up, at the
// unit's own size [Nav III guide p. 384; DA42 NG guide Fig 6-173].
const OWNSHIP={
 high:[[0,1],[2,1],[2,5],[9,5],[9,6],[16,6],[16,10],[15,11],[8,11],[8,12],[1.5,12],[1.5,20],[5,20],[5,22],[4,23],[1.5,23],[0,24]],
 low:[[0,1.5],[1.5,5],[2.5,8.5],[4.5,10.8],[11,13.3],[16,15.5],[16.5,16.8],[16.5,17.6],[16,18.2],[4,18.2],[3.2,23],[2,27],[6.5,27.6],[7.7,29],[6.5,30.2],[1.2,30.5],[0.8,33],[0,33]]};
function drawOwnshipMap(c,x,y,deg){const low=acft().symbol==="low",half=OWNSHIP[low?"low":"high"];
 const pts=[...half,...half.slice(1,-1).reverse().map(([a,b])=>[-a,b])];
 c.save();c.translate(x,y);c.rotate(deg*Math.PI/180);
 if(!low)LN(c,-4.5,0.5,4.5,0.5,C.blk,2); // propeller
 poly(c,pts,null,C.blk,2);poly(c,pts,low?"#D5DCEB":C.w);
 if(low){LN(c,-2.5,11.5,-1.5,9.5,C.blk,1);LN(c,-1.5,9.5,1.5,9.5,C.blk,1);LN(c,1.5,9.5,2.5,11.5,C.blk,1);} // canopy
 c.restore();}
/* ---- Traffic [guide p. 410-420, Table 6-28]: TA yellow, PA solid white,
   other traffic hollow. An arrowhead with a line along the track when it
   sends one (ADS-B), else a circle or a diamond. Hundreds of feet above or
   below, and an arrow past 500 fpm. ---- */
function drawTarget(c,x,y,t,rot,onMap,half){
 const ta=t.kind==="TA",col=ta?C.yel:C.w,s=(t.dh<0?"-":"+")+String(Math.min(99,Math.round(Math.abs(t.dh)/100))).padStart(2,"0");
 if(t.adsb!==false&&half==null){const tip=(q,k)=>[[0,-15+k],[10-k*0.8,11-k*0.5],[0,5-k*0.3],[-10+k*0.8,11-k*0.5]].map(([u,v])=>[u*q,v*q]);
  c.save();c.translate(x,y);c.rotate((t.trk-rot)*Math.PI/180);LN(c,0,-10,0,-62,col,2);
  if(onMap)poly(c,tip(1.2,0),C.blk);poly(c,tip(1,0),col);if(t.kind==="OTHER")poly(c,tip(1,4.5),C.blk);c.restore();}
 else if(ta){c.beginPath();c.arc(x,y,12,0,7);c.fillStyle=col;c.fill();if(onMap){c.strokeStyle=C.blk;c.lineWidth=1.5;c.stroke();}
  if(half!=null){c.beginPath();c.arc(x,y,12.5,half-Math.PI/2,half+Math.PI/2);c.fillStyle=C.blk;c.fill();}} // off scale: the outer half is cut
 else{const d=r=>[[x,y-r],[x+r,y],[x,y+r],[x-r,y]];
  if(onMap)poly(c,d(15),C.blk);poly(c,d(12),col);if(t.kind!=="PA")poly(c,d(8),C.blk);}
 const ly=t.dh<0?y+22:y-22,w=txtW(c,s,17);
 rect(c,x-w/2-1,ly-8,w+2,16,C.blk);txt(c,s,x,ly,17,col,"c");
 if(Math.abs(t.vs)>500){const u=t.vs>0?-1:1,ax=x+20;
  if(onMap)rect(c,ax-3,y-8,6,16,C.blk);
  LN(c,ax,y-7*u,ax,y+6*u,col,2);LN(c,ax-4,y+3*u,ax,y+7*u,col,2);LN(c,ax+4,y+3*u,ax,y+7*u,col,2);} }
function drawTraffic(c,cx,cy,scale,rot,clip){ // on a map
 const[x,y,w,h]=clip;let off=false;
 for(const t of trafficTargets().reverse()){const[px,py]=proj(t,cx,cy,scale,rot);
  if(px>x-12&&px<x+w+12&&py>y-12&&py<y+h+12)drawTarget(c,px,py,t,rot,true);else if(t.kind==="TA")off=true;}
 if(off){mapBox(c,x+1,y+h-25,116,24);txt(c,"TA OFF SCALE",x+58,y+h-12,14,C.yel,"c");} }
function drawTrafficIcon(c,x,y){mapBox(c,x,y,32,27); // traffic is on; crossed out in standby [guide Table 6-26]
 c.beginPath();c.arc(x+13,y+13,7,0,7);c.fillStyle=C.yel;c.fill();LN(c,x+25,y+8,x+25,y+18,C.yel,1);poly(c,[[x+22,y+11],[x+25,y+7],[x+28,y+11]],C.yel);
 if(S.mfd.trafficMode!=="OPERATE"){LN(c,x+5,y+5,x+27,y+22,C.w,2);LN(c,x+27,y+5,x+5,y+22,C.w,2);} }
function drawTrafficMap(c,x,y,w,h,r,ringIdx){ // heading up, r px to the outer ring [guide Fig 6-158, 6-165]
 const rings=TRAFFIC_RINGS[ringIdx],far=rings[rings.length-1],cx=x+w/2,cy=y+h-r-(w>400?0:3);
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip();rect(c,x,y,w,h,"#282C2C");
 for(const nm of rings){const q=r*nm/far;
  c.strokeStyle="#A0A0A0";c.lineWidth=1;c.setLineDash([4,3]);c.beginPath();c.arc(cx,cy,q,0,7);c.stroke();c.setLineDash([]);
  for(let i=0;i<12;i++){const a=i*Math.PI/6,s=i%3?4:7;rect(c,cx+Math.sin(a)*q-s/2,cy-Math.cos(a)*q-s/2,s,s,C.w);}
  const s=nm+"NM",bw=txtW(c,s,14)+6,bx=cx+q*0.707-bw/2,by=cy-q*0.707-9;mapBox(c,bx,by,bw,18);txt(c,s,bx+bw/2,by+9,14,C.w,"c");}
 drawOwnshipMap(c,cx,cy,0);
 for(const t of trafficTargets().reverse()){const b=(brgTo(S,t)-S.hdg-90)*Math.PI/180,q=Math.min(t.nm/far,1)*r;
  if(t.nm<=far||t.kind==="TA")drawTarget(c,cx+Math.cos(b)*q,cy+Math.sin(b)*q,t,S.hdg,false,t.nm>far?b:null);}
 const mode={OPERATE:"OPERATING"}[S.mfd.trafficMode]||S.mfd.trafficMode,m=S.mfd.trafficAlt||"UNREST";
 const bw=w>400?138:112,bh=w>400?30:19;
 [mode,m==="UNREST"?"UNRESTRICTED":m].forEach((s,i)=>{mapBox(c,x+1,y+1+i*bh,bw,bh);txt(c,s,x+1+bw/2,y+1+(i+.5)*bh,w>400?14:12,C.cyn,"c");});
 mapBox(c,x+w-88,y+1,87,25);txt(c,"HDG UP",x+w-44,y+14,14,C.w,"c");
 if(S.mfd.trafficMode!=="OPERATE")txt(c,mode,cx,cy+34,17,C.w,"c");
 const ny=y+2*bh+(w>400?36:22);c.save();c.translate(x+22,ny);c.rotate(-S.hdg*Math.PI/180);poly(c,[[0,-16],[12,14],[0,7],[-12,14]],"#A0A0A0",C.w,1);c.restore();
 txt(c,"N",x+22,ny+1,12,C.blk,"c");
 c.restore();}
function drawNavMap(c){
 const mx=151,my=56,mw=873,mh=686,cx=mx+mw/2;
 const cy=S.mfd.orient==="N-UP"?my+mh/2:my+mh*2/3; // ownship anchor by orientation
 const rangeNm=RANGE_STEPS[S.mfd.rangeIdx]||20;S.mfd.range=rangeNm;
 const scale=mh/Math.max(rangeNm,0.1),rot=rotForOrient(); // scale fix: mh/range (was mh/4/range, 4x bug)
 c.save();c.beginPath();c.rect(mx,my,mw,mh);c.clip();
 drawTerrain(c,mx,my,mw,mh,cx,cy,scale,rot);
 drawAirspace(c,cx,cy,scale,rot,[mx,my,mw,mh]);
 // Compass rose r171: black w3 under, white w1; major ticks 0.95r every
 // 10deg, minor 0.98r offset 5deg, labels 0.90r every 30deg halo.
 // Rose/range/heading label boxes are declutter obstacles so waypoint
 // labels near the ring (HUO, KLDJ, ...) move aside instead of stacking.
 const px0=cx+S.mfd.panX,py0=cy+S.mfd.panY; // pan translates map+ownship together
 const r=171,mapObstacles=[[845,56,926,84],[838,98,928,114]];
 for(let d=0;d<360;d+=30){const a=(d+S.magvar-rot-90)*Math.PI/180,
  lx=px0+Math.cos(a)*0.90*r,ly=py0+Math.sin(a)*0.90*r;
  const s=d===0?"N":d===90?"E":d===180?"S":d===270?"W":String(d/10),lw=txtW(c,s,14);
  mapObstacles.push([lx-lw/2-2,ly-9,lx+lw/2+2,ly+9]);}
 {const qx0=px0+0.7071*r,qy0=py0-0.7071*r,qw0=txtW(c,RANGE_LABELS[S.mfd.rangeIdx]||"",14)+6;
  mapObstacles.push([qx0-qw0/2-2,qy0-13,qx0+qw0/2+2,qy0+13]);}
 drawMapSymbols(c,cx,cy,scale,null,mapObstacles);
 drawAirspaceLabels(c); // shelf labels above airport markers
 for(const[col,w]of[[C.blk,3],[C.w,1]]){
  c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(px0,py0,r,0,7);c.stroke();
  for(let d=0;d<360;d+=5){const major=d%10===0,ri=major?0.95*r:0.98*r,a=(d+S.magvar-rot-90)*Math.PI/180;
   LN(c,px0+Math.cos(a)*ri,py0+Math.sin(a)*ri,px0+Math.cos(a)*r,py0+Math.sin(a)*r,col,w);}}
 for(let d=0;d<360;d+=30){const a=(d+S.magvar-rot-90)*Math.PI/180,
  lx=px0+Math.cos(a)*0.90*r,ly=py0+Math.sin(a)*0.90*r;
  const s=d===0?"N":d===90?"E":d===180?"S":d===270?"W":String(d/10);
  txt(c,s,lx+1,ly+1,14,C.blk,"c");txt(c,s,lx,ly,14,C.w,"c");}
 // Quarter-range label at NE 45deg ring point: box w=text+6 h22, inner
 // (x+1,y+1,w-3,h-3), corner lines [E frame 0x1000fe60, as prototype]
 const qx=px0+0.7071*r,qy=py0-0.7071*r,qs=RANGE_LABELS[S.mfd.rangeIdx]||"",qw=txtW(c,qs,14)+6;
 rect(c,qx-qw/2,qy-11,qw,22,"#808080");rect(c,qx-qw/2+1,qy-10,qw-3,19,"#404040");
 for(const[sx,sy]of[[-1,-1],[1,-1],[-1,1],[1,1]])
  LN(c,qx+sx*qw/2,qy+sy*11,qx+sx*(qw/2-3),qy+sy*8,"#404040",1);
 txt(c,qs,qx,qy,14,C.w,"c");
 drawOwnshipMap(c,px0,py0,S.hdg+S.magvar-rot);
 // Heading box 81x28 field x845 (abs y56), same frame + corner lines,
 // arrow 24x24 quad at (846,58) redrawn, text centred x898 pix17
 rect(c,845,56,81,28,"#808080");rect(c,846,57,78,25,"#404040");
 for(const[sx,sy]of[[845,56],[926,56],[845,84],[926,84]])
  LN(c,sx,sy,sx+(sx===845?3:-3),sy+(sy===56?3:-3),"#404040",1);
 c.save();c.translate(858,70);c.rotate((S.hdg+S.magvar-rot)*Math.PI/180);
 poly(c,[[0,-9],[5,7],[0,3],[-5,7]],C.w);c.restore();
 txt(c,String(Math.round(wrap360(S.hdg))||360).padStart(3,"0")+"°",898,70,17,C.w,"c");
 // Orientation label strings [E enum]: NORTH UP/TRACK UP/DTK UP/HDG UP
 txt(c,{"N-UP":"NORTH UP","TRK-UP":"TRACK UP","DTK-UP":"DTK UP","HDG-UP":"HDG UP"}[S.mfd.orient]||S.mfd.orient,926,106,14,C.w,"r");
 // Cursor crosshair: segments centre +-10 to +-25 both axes [E 0x1001d960];
 // colour pair [U], white assumed. No CURSOR text in extracted overlays.
 if(ptrOn()&&!S.dtoWin&&!S.wpe){const px=cx+S.mfd.ptr[0],py=cy+S.mfd.ptr[1];
  for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]])
   LN(c,px+dx*10,py+dy*10,px+dx*25,py+dy*25,C.w,1);
  const{on}=ptrSpot();if(on){const w=txtW(c,on.id,17);rect(c,px+14,py-34,w+8,22,C.cyn);txt(c,on.id,px+18,py-23,17,C.blk);}} // the name of what it is on is highlighted [guide p. 191]
 // synthetic layer overlays (values labelled synthetic in PROGRESS)
 if(S.mfd.layers.TRAFFIC){drawTraffic(c,cx,cy,scale,rot,[mx,my,mw,mh]);drawTrafficIcon(c,mx+mw-34,my+mh-52);}
 if(S.mfd.layers.STRMSCP)drawStrikes(c,cx,cy,scale,rot,[mx,my,mw,mh],rangeNm);
 {const prods=[]; // NEXRAD/XM LTNG: No/1/2 declutter only [Table 5-3]
  if(S.declutterLevel<3&&S.mfd.layers.NEXRAD)prods.push("NEXRAD");
  if(S.declutterLevel<3&&S.mfd.layers["XM LTNG"])prods.push("LTNG");
  if(S.mfd.page==="WX"){for(const k in mfdSoftInit().wxProd)
    if(mfdSoftInit().wxProd[k]&&k!=="LEGEND"&&!prods.includes(k))prods.push(k);
   if(mfdSoftInit().wxWind!=="OFF")prods.push("WIND");
   if(mfdSoftInit().wxSfc!=="OFF")prods.push("SFC");}
  if(prods.length)drawWxOverlay(c,cx,cy,scale,rot,[mx,my,mw,mh],prods);}
 if(S.mfd.layers.AIRWAYS&&typeof FAA_AIRWAYS!=="undefined"){
  // Real airways from FAA CIFP ER records [public domain]; softkey
  // cycle ON(all)/LO(V,T)/HI(J,Q).
  const mode=mfdSoftInit().airwy||1;
  // Guide: low airways gray, high green, high drawn on top; no labels.
  for(const cls of["L","H"])for(const aw of FAA_AIRWAYS){
   if(aw.cls!==cls)continue;
   if(mode===2&&cls!=="L")continue; if(mode===3&&cls!=="H")continue;
   c.strokeStyle=cls==="H"?"rgba(0,200,80,0.75)":"rgba(170,170,170,0.65)";
   c.lineWidth=1.2;c.beginPath();
   for(let i=0;i<aw.p.length;i+=2){
    const[x,y]=projLL(aw.p[i],aw.p[i+1],cx,cy,scale,rot,S.mfd.panX,S.mfd.panY);
    i?c.lineTo(x,y):c.moveTo(x,y);}
   c.stroke();}}
 if(S.mfd.layers.RADAR)txt(c,"RADAR (synthetic)",mx+10,my+mh-12,12,C.cyn);
 c.restore();
 {const prods=wxActiveProducts();
  if(prods.length&&(S.mfd.page==="WX"||S.mfd.page==="NAVMAP"))
   drawWxAges(c,prods,926,92);
  if(S.mfd.page==="WX"){if(!mfdSoftInit().wxProd.LEGEND)
    txt(c,wxSourceShort(),mx+8,my+mh-10,11,"#A0A0A0");
   if(mfdSoftInit().wxProd.LEGEND)drawWxLegend(c,prods);}}
}

/* ---- Stormscope strikes, by age [guide Table 6-13]: bolt, small bolt, cross,
   small cross, gone after 3 minutes. Not below a 25 NM range, nor past 200 NM
   [p. 370]. Sample strikes, at the sample lightning's places. ---- */
function drawStrikes(c,cx,cy,scale,rot,clip,rangeNm){
 if(rangeNm<25||S.mfd.strmCleared||S.declutterLevel===3)return;
 WX.ltng.forEach((p,i)=>{if(distNm(S,p)>200)return;const[x,y]=proj(p,cx,cy,scale,rot),age=(S.time+i*37)%180;
  if(x<clip[0]||x>clip[0]+clip[2]||y<clip[1]||y>clip[1]+clip[3])return;
  if(age<60){const k=age<6?1.3:0.9;poly(c,[[2,-9],[-6,2],[-1,2],[-3,9],[6,-2],[1,-2],[5,-9]].map(([u,v])=>[x+u*k,y+v*k]),C.yel,C.blk,1);}
  else{const r=age<120?6:3;rect(c,x-r-1,y-2,2*r+2,4,C.blk);rect(c,x-2,y-r-1,4,2*r+2,C.blk);rect(c,x-r,y-1,2*r,2,C.yel);rect(c,x-1,y-r,2,2*r,C.yel);}});}
/* ---- Weather data link presentation (guide ch.6) ---- */
function wxActiveProducts(){const m=mfdSoftInit(),out=[];
 if(S.mfd.page==="WX"){for(const k in m.wxProd)if(m.wxProd[k]&&k!=="LEGEND")out.push(k);
  if(m.wxWind!=="OFF")out.push("WIND"); if(m.wxSfc!=="OFF")out.push("SFC");}
 else{if(S.mfd.layers.NEXRAD)out.push("NEXRAD");
  if(S.mfd.layers["XM LTNG"])out.push("LTNG");}
 return out.filter(k=>!wxExpired(k));}
function drawWxAges(c,prods,x,y){ // age box upper right [guide Fig 6-2]:
 // PRODUCT-MM rows, yellow past half expiry, removed at expiry (Table 6-1)
 const rows=prods.slice(0,6); if(!rows.length)return;
 const w=118,h=rows.length*20+8;
 rect(c,x-w,y,w,h,C.blk,C.w);
 rows.forEach((k,i)=>{const half=wxAgeMin(k)>(WX_EXPIRY[k]||60)/2;
  txt(c,wxAgeLabel(k),x-8,y+14+i*20,14,half?C.yel:C.w,"r");});}
const _radarImgs={};
function drawRadarTiles(c,cx,cy,scale,rot,clip){
 if(!WX.radar||typeof Image==="undefined")return false;
 const z=clamp(Math.round(Math.log2(360*54.6*scale/256)),3,7),n=2**z;
 const lon2x=lo=>(lo+180)/360*n, lat2y=la=>{const r=la*Math.PI/180;
  return(1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*n;};
 const x2lon=x=>x/n*360-180, y2lat=y=>Math.atan(Math.sinh(Math.PI*(1-2*y/n)))*180/Math.PI;
 const halfLon=(clip[2]/2)/(54.6*scale),halfLat=(clip[3]/2)/(60*scale);
 const x0=Math.floor(lon2x(S.lon-halfLon*1.5)),x1=Math.floor(lon2x(S.lon+halfLon*1.5));
 const y0=Math.floor(lat2y(S.lat+halfLat*1.5)),y1=Math.floor(lat2y(S.lat-halfLat*1.5));
 c.save();c.translate(cx,cy);c.rotate(-rot*Math.PI/180);c.translate(-cx,-cy);
 c.globalAlpha=0.82;
 for(let tx=x0;tx<=x1;tx++)for(let ty=y0;ty<=y1;ty++){
  if(ty<0||ty>=n)continue;
  const key=WX.radar.path+"/"+z+"/"+tx+"/"+ty;
  let im=_radarImgs[key];
  if(!im){im=new Image();im.crossOrigin="anonymous";
   im.src=WX.radar.host+WX.radar.path+"/256/"+z+"/"+tx+"/"+ty+"/6/1_1.png";
   _radarImgs[key]=im;}
  if(!im.complete||!im.naturalWidth)continue;
  const lo0=x2lon(tx),lo1=x2lon(tx+1),la0=y2lat(ty),la1=y2lat(ty+1);
  const pan=mapPan||S.mfd,sx=cx+(lo0-S.lon)*54.6*scale+pan.panX, sy=cy-(la0-S.lat)*60*scale+pan.panY;
  c.drawImage(im,sx,sy,(lo1-lo0)*54.6*scale,(la0-la1)*60*scale);}
 c.globalAlpha=1;c.restore();return true;}
function drawWxCells(c,cx,cy,scale,rot,clip,mode){ // sample NEXRAD blocks /
 // ECHO TOP / CLD TOP tinted cells [guide: blocky, colour = severity/alt]
 const bs=Math.max(6,2.2*scale); // ~4km2 blocks at 30nm [guide]
 for(const p of WX.nexradCells){const[x,y]=proj(p,cx,cy,scale,rot);
  if(x<clip[0]-bs||x>clip[0]+clip[2]+bs||y<clip[1]-bs||y>clip[1]+clip[3]+bs)continue;
  let col;
  if(mode==="NEXRAD")col=wxDbzCol(p.dbz);
  else{const top=18000+(p.dbz-18)*700; // synthetic echo/cloud top ft
   col=top>38000?"#F800FD":top>32000?"#FD0000":top>26000?"#FDF802":
       top>20000?"#02FD02":"#019FF4";}
  c.globalAlpha=0.78;rect(c,x-bs/2,y-bs/2,bs,bs,col);c.globalAlpha=1;}}
function drawMetarFlag(c,x,y,cat){ // coloured flag at airport [guide Fig 6-25/27]
 const col=WX_CAT_COL[cat]||WX_CAT_COL.UNKNOWN;
 LN(c,x,y,x,y-13,C.w,1);
 poly(c,[[x,y-13],[x+11,y-9.5],[x,y-6]],col,C.blk,1);}
function drawWindBarb(c,x,y,dir,kt){ // shaft toward FROM direction, feathers
 const a=(dir-90)*Math.PI/180,ux=Math.cos(a),uy=Math.sin(a),L=26;
 LN(c,x,y,x+ux*L,y+uy*L,C.w,2);
 let rem=Math.round(kt/5)*5,px=x+ux*L,py=y+uy*L;
 const feather=(len)=>{LN(c,px,py,px-ux*4-uy*len,py-uy*4+ux*len,C.w,2);
  px-=ux*5;py-=uy*5;};
 if(rem>=50){poly(c,[[px,py],[px-ux*9-uy*9,py-uy*9+ux*9],[px-ux*9,py-uy*9]],C.w);
  px-=ux*11;py-=uy*11;rem-=50;}
 while(rem>=10){feather(10);rem-=10;}
 if(rem>=5)feather(6);
 if(kt<3){c.strokeStyle=C.w;c.lineWidth=3;c.beginPath();c.arc(x,y,5,0,7);c.stroke();}}
function drawWxOverlay(c,cx,cy,scale,rot,clip,prods){
 const has=k=>prods.includes(k)&&!wxExpired(k);
 const P=(la,lo)=>proj({lat:la,lon:lo},cx,cy,scale,rot);
 const polyLL=(pts,fill,stroke,lw,dash)=>{c.beginPath();
  pts.forEach((q,i)=>{const[x,y]=P(q[0],q[1]);i?c.lineTo(x,y):c.moveTo(x,y);});
  c.closePath();if(fill){c.fillStyle=fill;c.fill();}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=lw||2;c.setLineDash(dash||[]);
   c.stroke();c.setLineDash([]);}};
 if(has("NEXRAD")){ // live tiles if fetched, else sample blocks
  if(!(WX.live.NEXRAD&&drawRadarTiles(c,cx,cy,scale,rot,clip)))
   drawWxCells(c,cx,cy,scale,rot,clip,"NEXRAD");}
 if(has("ECHO TOP")){if(WX.live["ECHO TOP"]){ // storm-attr tops (kft)
   for(const p of WX.echoTops){const[x,y]=P(p.lat,p.lon);
    if(x<clip[0]||x>clip[0]+clip[2]||y<clip[1]||y>clip[1]+clip[3])continue;
    const col=p.topFt>38000?"#F800FD":p.topFt>32000?"#FD0000":
      p.topFt>26000?"#FDF802":p.topFt>20000?"#02FD02":"#019FF4";
    c.globalAlpha=0.78;rect(c,x-11,y-11,22,22,col);c.globalAlpha=1;
    txt(c,String(Math.round(p.topFt/1000)),x,y,12,C.blk,"c");}}
  else drawWxCells(c,cx,cy,scale,rot,clip,"ECHO");}
 if(has("CLD TOP"))drawWxCells(c,cx,cy,scale,rot,clip,"CLD");
 if(has("SIG/AIR"))for(const s of WX.sigair){ // SIGMET red, AIRMET yellow
  const col=s.kind==="SIGMET"?"#FF2020":"#FFFF00";
  polyLL(s.poly,null,col,2.5,s.kind==="AIRMET"?[9,6]:[]);
  const[x,y]=P(s.poly[0][0],s.poly[0][1]);
  txt(c,s.kind,x+4,y+14,12,col);}
 if(has("COUNTY"))for(const s of WX.county){
  polyLL(s.poly,"rgba(255,128,0,0.13)","#FF8000",2);
  const[x,y]=P(s.poly[0][0],s.poly[0][1]);txt(c,(s.event||"COUNTY").toUpperCase().slice(0,22),x+4,y+14,11,"#FF8000");}
 if(has("FRZ LVL"))for(const f of WX.frz){c.strokeStyle="#00FFFF";c.lineWidth=2;
  c.beginPath();f.pts.forEach((q,i)=>{const[x,y]=P(q[0],q[1]);i?c.lineTo(x,y):c.moveTo(x,y);});c.stroke();
  const q=f.pts[Math.floor(f.pts.length/2)];const[x,y]=P(q[0],q[1]);
  txt(c,(f.ft/1000)+"K",x+3,y-6,12,C.cyn);}
 if(has("SFC")){const sel=mfdSoftInit().wxSfc;
  const fronts=sel==="CURRENT"||!WX.sfcFcst[sel]?WX.sfc:WX.sfcFcst[sel];
  for(const f of fronts||[]){
   if(f.kind==="H"||f.kind==="L"){const[x,y]=P(f.pts[0][0],f.pts[0][1]);
    txt(c,f.kind,x,y,20,f.kind==="H"?"#3060FF":"#FF2020","c");
    if(f.mb)txt(c,String(f.mb),x,y+18,11,C.w,"c");continue;}
   const col={COLD:"#3060FF",WARM:"#FF2020",STNRY:"#FF00FF",
     OCFNT:"#B060FF",TROF:"#C08040"}[f.kind]||C.w;
   c.strokeStyle=col;c.lineWidth=f.kind==="TROF"?2:3;
   c.setLineDash(f.kind==="TROF"?[8,6]:[]);c.beginPath();
   f.pts.forEach((q,i)=>{const[x,y]=P(q[0],q[1]);i?c.lineTo(x,y):c.moveTo(x,y);});
   c.stroke();c.setLineDash([]);
   f.pts.slice(1,-1).forEach((q,i)=>{const[x,y]=P(q[0],q[1]);
    const kind=f.kind==="STNRY"?(i%2?"WARM":"COLD"):f.kind;
    if(kind==="COLD"||kind==="OCFNT")poly(c,[[x,y],[x-12,y-7],[x-12,y+7]],col);
    else if(kind==="WARM"){c.beginPath();c.arc(x,y,8,Math.PI/2,Math.PI*1.5);
     c.fillStyle=col;c.fill();}});}}
 if(has("CYCLONE"))for(const cy2 of WX.cyclones||[]){
  if(cy2.track&&cy2.track.length>1){c.strokeStyle="#FF00FF";c.lineWidth=2;
   c.setLineDash([6,5]);c.beginPath();
   cy2.track.forEach((q,i)=>{const[x,y]=P(q[0],q[1]);i?c.lineTo(x,y):c.moveTo(x,y);});
   c.stroke();c.setLineDash([]);}
  if(cy2.lat!=null){const[x,y]=P(cy2.lat,cy2.lon);
   txt(c,"@ "+cy2.name+(cy2.maxwind?" "+cy2.maxwind+"KT":"")+
     (cy2.mslp?" "+cy2.mslp+"MB":""),x,y,14,C.mag,"c");}}
 if(has("WIND")){const alt=mfdSoftInit().wxWind==="SFC"?0:parseInt(mfdSoftInit().wxWind)||3000;
  for(const p of WX.windGrid){const[x,y]=P(p.lat,p.lon);
   if(x<clip[0]+16||x>clip[0]+clip[2]-16||y<clip[1]+16||y>clip[1]+clip[3]-16)continue;
   const w=windAloft(p.lat,p.lon,alt);if(w)drawWindBarb(c,x,y,w.dir-rot,w.kt);}}
 if(has("LTNG"))for(const p of WX.ltng){const[x,y]=P(p.lat,p.lon);
  poly(c,[[x+2,y-9],[x-4,y+1],[x,y+1],[x-2,y+9],[x+5,y-2],[x+1,y-2]],C.yel,C.blk,1);}
 if(has("CELL MOV"))for(const s of WX.cells){const[x,y]=P(s.lat,s.lon);
  rect(c,x-7,y-7,14,14,null,C.yel); // yellow square + orange arrow [guide]
  const a=(s.dir-rot-90)*Math.PI/180;
  LN(c,x,y,x+Math.cos(a)*30,y+Math.sin(a)*30,"#FF8000",3);
  poly(c,[[x+Math.cos(a)*38,y+Math.sin(a)*38],
   [x+Math.cos(a+2.6)*10,y+Math.sin(a+2.6)*10],
   [x+Math.cos(a-2.6)*10,y+Math.sin(a-2.6)*10]],"#FF8000");}
 if(has("METAR"))for(const id in WX.metars){const w=wpt(id);if(!w)continue;
  const[x,y]=P(w.lat,w.lon);
  if(x<clip[0]+8||x>clip[0]+clip[2]-16||y<clip[1]+16||y>clip[1]+clip[3]-8)continue;
  drawMetarFlag(c,x+9,y-6,WX.metars[id].cat);}}
function drawWxLegend(c,prods){ // LEGEND window [guide Fig 6-11/27]: right panel
 c.save();c.translate(151+577,56);
 rect(c,0,0,296,686,"#404040",C.w);
 txt(c,"WEATHER LEGENDS",148,28,17,C.w,"c");
 let y=60;const head=t=>{txt(c,t,19,y,14,C.cyn);y+=20;};
 if(prods.includes("NEXRAD")||!prods.length){head("NEXRAD REFLECTIVITY (dBZ)");
  for(let i=WX_DBZ.length-1;i>=0;i--){rect(c,26,y-10,34,13,WX_DBZ[i][1]);
   txt(c,">"+WX_DBZ[i][0],70,y,12,C.w);y+=15;}
  txt(c,"NO COVERAGE: GREY-PURPLE",19,y,12,"#C0A0C0");y+=24;}
 if(prods.includes("METAR")){head("METAR FLAGS");
  for(const k of["VFR","MVFR","IFR","LIFR","UNKNOWN"]){
   drawMetarFlag(c,30,y+4,k);txt(c,k,52,y,13,C.w);y+=17;} y+=2;}
 if(prods.includes("SIG/AIR")){head("SIGMET / AIRMET");
  LN(c,19,y-5,55,y-5,"#FF2020",3);txt(c,"SIGMET",64,y,13,C.w);y+=20;
  c.strokeStyle=C.yel;c.setLineDash([7,5]);c.beginPath();c.moveTo(19,y-5);
  c.lineTo(55,y-5);c.stroke();c.setLineDash([]);
  txt(c,"AIRMET",64,y,13,C.w);y+=24;}
 if(prods.includes("WIND")){head("WINDS ALOFT "+mfdSoftInit().wxWind);
  drawWindBarb(c,44,y+4,270,25);txt(c,"25KT (BARB)",84,y,13,C.w);y+=26;}
 if(prods.includes("SIG/AIR")&&WX.pireps.length){head("PIREPS (NEAREST)");
  for(const pr of WX.pireps.slice(0,3)){
   txt(c,(pr.urgent?"UUA ":"UA ")+(pr.aircraft||"")+" FL"+
     String(Math.round((pr.fl||0)/100)).padStart(3,"0")+
     (pr.turb?" TB "+pr.turb:"")+(pr.icing?" IC "+pr.icing:""),
     19,y,12,pr.urgent?"#FF2020":C.w);y+=20;} y+=6;}
 txt(c,wxSourceShort(),148,640,11,"#C0C0C0","c");
 txt(c,"LEGEND / CLR TO CLOSE",148,664,12,"#C0C0C0","c");
 c.restore();}
function drawWxInfo(c,id){ // Weather Information page panel: AIRPORT / METAR
 // decoded then raw / TAF raw [guide Fig 6-26; stream 0xfee50 boxes]
 const m=WX.metars[id],w=wpt(id); if(!w)return;
 c.save();c.translate(151+577,56);
 rect(c,0,0,296,686,"#404040",C.w);
 txt(c,"WEATHER INFORMATION",148,28,15,C.w,"c");
 gbox(c,19,47,256,64,"AIRPORT");val(c,id+"  "+w.name.slice(0,18),26,84);
 if(m){txt(c,m.cat,268,84,17,WX_CAT_COL[m.cat]||C.w,"r");
  gbox(c,19,127,256,250,"METAR");
  const dec=[["WIND",m.wspd==null?"---":(m.wdir==null?"VRB":String(m.wdir).padStart(3,"0")+"°")+
     " AT "+m.wspd+"KT"+(m.wgust?" G"+m.wgust:"")],
    ["VISIBILITY",m.vis==null?"---":m.vis+"SM"],
    ["WEATHER",m.wx.length?m.wx.join(" "):"NONE"],
    ["SKY",m.clouds.length?m.clouds.map(x=>x.cover+(x.base<99999?" "+x.base:"")).join(" "):"---"],
    ["TEMP/DEWPT",(m.temp??"--")+"°C / "+(m.dewp??"--")+"°C"],
    ["ALTIMETER",m.altim?m.altim.toFixed(2)+" IN":"---"]];
  dec.forEach((r,i)=>{lab(c,r[0],26,161+i*30);val(c,r[1],268,161+i*30,"r");});
  // raw wrapped
  let line="",ly=161+dec.length*30+6;
  for(const word of m.raw.split(/\s+/)){if((line+" "+word).length>30){
    txt(c,line,26,ly,12,C.w);ly+=20;line=word;}else line=line?line+" "+word:word;}
  if(line)txt(c,line,26,ly,12,C.w);
 } else {gbox(c,19,127,256,80,"METAR");lab(c,"NO METAR AVAILABLE",26,170);}
 gbox(c,19,397,256,190,"TAF");
 const taf=WX.tafs[id];
 if(taf){let line="",ly=433;
  for(const word of taf.split(/\s+/)){if((line+" "+word).length>30){
    txt(c,line,26,ly,12,C.w);ly+=20;line=word;}else line=line?line+" "+word:word;}
  if(line)txt(c,line,26,ly,12,C.w);}
 else lab(c,WX.live.TAF?"NO TAF FOR THIS AIRPORT":"NO TAF AVAILABLE (SAMPLE)",26,440);
 txt(c,((WX.live.METAR?"LIVE METAR - IEM":"SAMPLE METAR")+
   (WX.live.TAF?" / LIVE TAF - IEM":""))+"  CLR: CLOSE",148,640,11,"#C0C0C0","c");
 c.restore();}

// Group box type88: black fill, white border, title straddling top edge
function gbox(c,x,y,w,h,title){rect(c,x,y,w,h,C.blk,C.w);
 if(title){const tw=txtW(c,title,14);rect(c,x+6,y-9,tw+10,18,C.blk);txt(c,title,x+10,y,14,C.w);}}
// Prototype lab/val anchors are baselines: cap-ink centres y-6 (cap12) /
// y-7.5 (cap15) — measured ink rows proto vs app (+8px app error before).
function lab(c,s,x,y){txt(c,s,x,y-6,14,C.w);}
function val(c,s,x,y,align){txt(c,s,x,y-8,17,C.cyn,align);}
// A published altitude, small: a line above "at or below", below "at or above", both "at"; slanted when compensated [guide Fig 5-102]
function altRef(c,a,x,y,col){ const s=altShown(a.v),m=/^(.*?)(FT|M)?$/.exec(s),w1=txtW(c,m[1],14),w=w1+(m[2]?txtW(c,m[2],12)+1:0),x0=x-w;
 if(a.comp)slant(c,m[1],x0,y,14,col);else txt(c,m[1],x0,y,14,col); if(m[2])txt(c,m[2],x0+w1+1,y+1,12,col);
 if(a.how&&a.how!=="+")rect(c,x0-2,y-10,w+4,1.2,col); if(a.how&&a.how!=="-")rect(c,x0-2,y+9,w+4,1.2,col); }
function drawFPL(c){ if(S.awy&&S.awy.unit==="MFD")return drawAirwayPage(c);
 // VIEW stateful: WIDE = full-width table (wide view stream f9de0 approx),
 // NARROW = map + table; columns LEG-LEG or CUM [E softkey positions]
 c.save();c.translate(151,56);rect(c,0,0,873,686,"#202020");
 const wide=S.mfd.fplView==="WIDE",bx=wide?9:447,bw=wide?855:420,mb=wide?[0,315,440,371]:[0,0,440,686];
 {c.save();c.beginPath();c.rect(...mb);c.clip(); // the map goes under the list in the wide view [guide Fig 5-87]
  const cx=wide?220:180,cy=wide?505:470,scale=686/Math.max(RANGE_STEPS[S.mfd.rangeIdx]||20,0.1);
  drawTerrain(c,...mb,cx,cy,scale,rotForOrient());
  drawMapSymbols(c,cx,cy,scale,mb,[[mb[2]-98,mb[1],mb[2],mb[1]+28],[mb[2]-80,658,mb[2],686]]);
  if(S.mfd.layers.NEXRAD)drawWxOverlay(c,cx,cy,scale,rotForOrient(),mb,["NEXRAD"]);
  drawOwnshipMap(c,cx+S.mfd.panX,cy+S.mfd.panY,S.hdg+S.magvar-rotForOrient());
  if(ptrOn()){const x=cx+S.mfd.ptr[0],y=cy+S.mfd.ptr[1],{on}=ptrSpot();for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])LN(c,x+a*10,y+b*10,x+a*25,y+b*25,C.w,1);if(on){rect(c,x+14,y-34,txtW(c,on.id,17)+8,22,C.cyn);txt(c,on.id,x+18,y-23,17,C.blk);}}
  mapTags(c,...mb,S.mfd.rangeIdx);c.restore();rect(c,...mb,null,C.w);
  if(S.mfd.layers.NEXRAD)drawWxAges(c,["NEXRAD"],432,mb[1]+32);}
 const bh=wide?276:401,vis=wide?6:10;gbox(c,bx,24,bw,bh,"ACTIVE FLIGHT PLAN");
 {const L=aprLoaded();const s=fplTitle(),on=S.mfd.cursorOn&&S.fplHead==="NAME"&&!S.vnv.edit;if(!numDraw(c,"name",bx+39,48)){if(on)rect(c,bx+36,38,txtW(c,s,17)+6,20,C.cyn);txt(c,s,bx+39,48,17,on?C.blk:C.cyn);}}
 const cxD=wide?250:bx+bw*0.54,cxDis=wide?330:bx+bw*0.72,
       cxAlt=wide?450:bx+bw-12,cxFuel=602,cxEte=682,cxEta=785,cxBrg=852;
 txt(c,"DTK",cxD,97,14,C.w,"c");
 const cum=S.mfd.fplCols==="CUM";if(cum)txt(c,"CUM",cxDis,82,14,C.w,"c");txt(c,"DIS",cxDis,97,14,C.w,"c"); // [guide Fig 5-86]
 txt(c,"ALT",wide?419:cxAlt-14,97,14,C.w,"c");
 if(wide){txt(c,"FUEL",560,82,14,C.w,"c");txt(c,"REM",560,97,14,C.w,"c");txt(c,"ETE",661,97,14,C.w,"c");txt(c,"ETA",755,97,14,C.w,"c");txt(c,"BRG",835,97,14,C.w,"c");} // [guide Fig 5-87]
 LN(c,bx,106,bx+bw,106,C.w,1);
 {const rows=fplRows(),to=legTo(); // scroll window keeps cursor/active visible
  const cur=S.mfd.cursorOn&&S.fplHead!=="NAME"?fplAt():Math.max(0,rows.findIndex(r=>r.idx===to)),off=clamp(cur-vis+3,0,Math.max(rows.length-vis,0)),path=S.vnv.active?vnvPath():[],at=ri=>120+30*ri;
  c.save();c.beginPath();c.rect(bx,107,bw,bh-85);c.clip();
  // One field of a row: cyan, or black on cyan under the cursor
  const cell=(s,x,y,o)=>{o=o||{};const pix=o.pix||17,tw=txtW(c,s,pix),x0=o.align==="r"?x-tw:o.align==="c"?x-tw/2:x;
   if(o.on)rect(c,x0-3,y-10,Math.max(o.w||0,tw+6),20,C.cyn);txt(c,s,x0,y,pix,o.on?C.blk:o.col||C.cyn);return tw;};
  const row=(r,ri)=>{const y=at(ri),on=S.mfd.cursorOn&&!S.vnv.edit&&S.fplHead!=="NAME"&&off+ri===cur;
   if(r.type==="header"){{let x=bx+30;titleParts(r.label).forEach((s,k)=>{x+=cell(s,x,y+(k===1?1.5:0),{on,col:C.w,pix:k===1?14:17})+(k?8:0);});}return;}
   if(r.type==="hold"){const now=S.hold&&S.hold.active&&S.hold.idx===r.of;cell("HOLD",bx+48,y,{on});cell(ang3(dispAngle(r.course)),cxD,y,{align:"c"});cell(now?U.dis(distNm(S,wpt(S.hold.fix)||S)):r.mode==="DIST"?U.dis(r.len):holdTime(r.len),cxDis,y,{align:"c"});return;}
   const x=bx+38+9*(r.ind||0);
   if(r.type==="blank"){cell("_____",x,y,{on,w:100});return;}
   const i=r.idx,st=legShown(r),[id0,ofs]=idParts(r.id);let tw=cell(id0+(ptkAt(i)?"-p":""),x,y,{on:on&&!S.fplAlt,w:100});if(ofs)tw+=5+cell(ofs,x+tw+5,y+1.5,{pix:14,on:on&&!S.fplAlt});
   if(on&&numDraw(c,"atk",x+tw+12,y));
   if(legRole(i))txt(c,legRole(i),x+7+tw,y+1.5,14,on&&!S.fplAlt?C.blk:C.w);
   if(i>0){cell(st&&st.dtk!=null?ang3(dispAngle(st.dtk)):"___°",cxD,y,{align:"c"});
    cell(st?U.dis(S.mfd.fplCols==="CUM"?st.cum:st.dis):"____NM",cxDis,y,{align:"c"});}
   if(wide&&i>0){const ete=st?st.eteAll:0,ff=S.engine.ff,gal=st?Math.max(0,(S.engine.galRem??60)-ete*ff):0,go=st&&S.gs>5,mm=h=>{const s=Math.round(h*3600),p=n=>String(n).padStart(2,"0");return s>=3600?Math.floor(s/3600)+":"+p(Math.floor(s%3600/60)):p(Math.floor(s/60))+":"+p(s%60);}; // fuel and arrival are at the waypoint, the time is the leg's
    cell((go?U.fuel(gal)+"/"+(ff>.5?Math.floor(gal/ff)+":"+String(Math.floor(gal/ff%1*60)).padStart(2,"0"):"__:__"):"____GAL/__:__").replace("GAL","GL"),cxFuel,y,{align:"r"}); // gallons and hours left [guide Fig 5-87]
    cell(go?mm(cum?ete:st.ete):"__:__",cxEte,y,{align:"r"});
    const k=clockStrings(new Date(Date.now()+ete*3600000));cell(go?k.time:"__:__"+k.time.replace(/^[\d:]+/,""),cxEta,y,{align:"r"});
    cell(st?ang3(dispAngle(brgTo({lat:S.lat,lon:S.lon},wpt(r.id)))):"___°",cxBrg,y,{align:"r"});}
   // Altitudes: cyan gives vertical guidance, small as published, white is for reference [guide Table 5-8]
   const la=vnvShown(i,path),al="r";if(i===0&&!la&&!(on&&S.fplAlt))return; // none where it starts [guide Fig 5-56]
   if(on&&S.fplAlt&&numDraw(c,"alt",cxAlt,y,al));else if(la&&la.small&&!(on&&S.fplAlt))altRef(c,la,cxAlt,y,la.dim?"#008080":la.used?C.cyn:C.w);else if(la||on&&S.fplAlt||legRole(i)!=="map")cell(la?altShown(la.v):"_____FT",cxAlt,y,{align:al,on:on&&S.fplAlt,pix:la&&la.small?14:17,col:la&&la.dim?"#008080":la&&!la.used?C.w:C.cyn});};
  rows.slice(off,off+vis+1).forEach(row);
  // Active leg: an arrow from the last waypoint to the next; direct-to and vectors to final have no start
  const inHold=S.hold&&S.hold.active,y=i=>{const k=rows.findIndex(r=>inHold&&i===to?r.type==="hold"&&r.of===i:r.idx===i);return k<0?null:at(k-off);},b=y(to),lone=S.directTo||S.proc.vtf||S.hold&&S.hold.active,a=lone?null:y(to-1),ax=bx+10;
  if(to>=0&&b!=null){if(a!=null){rect(c,ax,a-2,14,4,C.mag);rect(c,ax,a-2,4,b-a+4,C.mag);}
   rect(c,ax,b-2,9,4,C.mag);poly(c,[[ax+16,b],[ax+8,b-6],[ax+8,b+6]],C.mag);}
  c.restore();
  if(rows.length>vis){const h=bh-103,t=Math.max(20,h*vis/rows.length);rect(c,bx+bw-7,114,4,h,"#606060");rect(c,bx+bw-7,114+(h-t)*off/Math.max(rows.length-vis,1),4,t,"#C0C0C0");}}
 // [guide Fig 5-92, 5-136]: dashes until there is an altitude to go down to
 const vy=wide?324:449;
 {const bx=447,bw=420;gbox(c,bx,vy,bw,104,"CURRENT VNV PROFILE");const v=S.vnv,vc=v.active?vnvCalc():null,on=vc&&vc.on&&!vc.far,mm=h=>{const s=Math.round(h*3600),p=n=>String(n).padStart(2,"0");return s>=3600?Math.floor(s/3600)+":"+p(Math.floor(s%3600/60)):p(Math.floor(s/60))+":"+p(s%60);};
  const y1=vy+28,y2=vy+56,y3=vy+84,put=(s,x,y,o)=>{const m=/^(.*?)(FPM|FT|NM)$/.exec(s),a=m?m[1]:s,u=m?m[2]:"",wa=txtW(c,a,17);if(o)rect(c,x-3,y-10,wa+txtW(c,u,14)+6,20,C.cyn);txt(c,a,x,y,17,o?C.blk:C.cyn);if(u)txt(c,u,x+wa+1,y+1.5,14,o?C.blk:C.cyn);return x+wa+txtW(c,u,14);};
  const lab=(s,x,y)=>txt(c,s,x,y,17,C.w),x2=bx+150,x3=bx+292;
  lab("ACT VNV WPT",bx+10,y1);let x=put(vc?altShown(vc.alt):"_____FT",bx+130,y1);txt(c,"at",x+9,y1+1.5,14,C.w);x=put(vc?vc.wpt:"__________",x+32,y1);if(vc&&v.wpt===vc.wpt&&v.offset)put("-"+v.offset+"NM",x+5,y1);
  lab("VS TGT",bx+10,y2);if(!numDraw(c,"vs",bx+82,y2))put(vc?U.vs(vc.vsTgt):"_____FPM",bx+82,y2,v.edit&&v.field===0);
  lab("FPA",x2+40,y2);if(!numDraw(c,"fpa",x2+80,y2))put(vc?"-"+vc.fpa.toFixed(1)+"°":"____°",x2+80,y2,v.edit&&v.field===1);
  lab("VS REQ",bx+10,y3);put(on?U.vs(vc.vsReq):"_____FPM",bx+82,y3);
  lab("V DEV",x2+22,y3);put(on?U.alt(vc.vdev):"_____FT",x2+80,y3);
  const down=vc&&vc.on&&vc.down;lab(down?"BOD":"TOD",x3+18,y3);put(vc&&vc.altDiff>50?mm(down?vc.timeToBod:Math.max(0,vc.timeToTod)):"__:__",x3+60,y3);
  // Its METAR, for the airport the cursor is on [guide Fig 5-62]
  gbox(c,bx,vy+118,bw,91,"SELECTED WAYPOINT WEATHER");const sel=S.mfd.cursorOn&&S.fplHead==null&&WX.metars[S.fpl[S.fplCursor]];
  if(sel&&sel.raw){let l="",yy=vy+144;for(const t of (sel.raw.replace(/^(METAR|SPECI) /,"")+" ").split(" ")){if(!t||txtW(c,l+" "+t,14)>bw-22){if(yy<vy+205)txt(c,l,bx+10,yy,14,C.cyn);l=t;yy+=18;}else l=l?l+" "+t:t;}}
  fplFoot(c);}
 c.restore();
}
const fplFoot=c=>txt(c,'Press the "FPL" key to view the previous page',657,675,14,C.w,"c");
// Flight Plan Catalog and Stored Flight Plan pages [guide Fig 5-58, 5-61, 5-77]
function drawFPLCat(c){ const m=S.mfd,p=catPlan(),V=planView(p);
 c.save();c.translate(151,56);rect(c,0,0,873,686,"#202020");
 procMapPreview(c,0,0,440,686,V.pts,null,{airways:V.airways});
 if(m.catEdit&&p){ const rows=V.rows,vis=10,off=clamp(m.catRow-vis+2,0,Math.max(rows.length-vis,0)),bx=447;gbox(c,bx,24,420,401,"STORED FLIGHT PLAN");
  txt(c,String(m.catCursor+1).padStart(2,"0"),bx+12,48,17,C.cyn);{const s=planName(p),on=m.cursorOn&&m.catRow<0;if(!numDraw(c,"name",bx+53,48)){if(on)rect(c,bx+50,38,txtW(c,s,17)+6,20,C.cyn);txt(c,s,bx+53,48,17,on?C.blk:C.cyn);}}
  txt(c,"DTK",674,97,14,C.w,"c");txt(c,"DIS",749,97,14,C.w,"c");txt(c,"ALT",841,97,14,C.w,"c");LN(c,bx,106,867,106,C.w,1);
  rows.slice(off,off+vis).forEach((r,k)=>{const y=122+30*k,on=m.cursorOn&&off+k===m.catRow,x=bx+(r.type==="header"?30:r.type==="hold"?48:38+9*(r.ind||0));
   if(r.type==="header"){let w=0;const parts=titleParts(r.label);for(const[i,t]of parts.entries())w+=txtW(c,t,i===1?14:17)+(i===1?8:0);if(on)rect(c,x-3,y-10,w+4,20,C.w);let px=x;parts.forEach((t,i)=>{txt(c,t,px,y+(i===1?1.5:0),i===1?14:17,on?C.blk:C.w);px+=txtW(c,t,i===1?14:17)+(i===1?8:0);});return;}
   const id=r.type==="hold"?"HOLD":r.type==="blank"?"_____":r.id;if(on)rect(c,x-3,y-10,100,20,C.cyn);txt(c,id,x,y,17,on?C.blk:C.cyn);
   if(r.role)txt(c,r.role,x+7+txtW(c,id,17),y+1.5,14,on?C.blk:C.w);if(r.type!=="wpt")return;
   if(r.idx){txt(c,r.dtk!=null?ang3(dispAngle(r.dtk)):"___°",674,y,17,C.cyn,"c");txt(c,U.dis(r.dis),783,y,17,C.cyn,"r");}
   if(r.alt!=null&&!r.own)altRef(c,{v:r.alt,how:r.how},855,y,C.w);else if(r.alt!=null)txt(c,altShown(r.alt),855,y,17,C.cyn,"r");else if(r.idx)txt(c,"_____FT",855,y,17,C.cyn,"r");});
  winScroll(c,118,412,off,vis,rows.length,860); }
 else{ gbox(c,447,24,420,44,"FLIGHT PLAN CATALOG");lab(c,"USED",459,54);txt(c,String(catUsed()),524,48,17,C.cyn);lab(c,"EMPTY",656,54);txt(c,String(99-catUsed()),728,48,17,C.cyn);
  gbox(c,447,92,420,376,"FLIGHT PLAN LIST");
  const n=12,off=clamp(m.catCursor-n+2,0,99-n);
  for(let k=0;k<n;k++){const i=off+k,x=m.catalog[i],y=116+30*k,on=m.cursorOn&&i===m.catCursor;
   if(on)rect(c,497,y-10,200,20,C.cyn);txt(c,String(i+1),460,y,17,C.cyn);txt(c,x?planName(x):"_____ / _____",500,y,17,on?C.blk:C.cyn);}
  winScroll(c,106,454,off,n,99,859);
  gbox(c,447,492,420,136,"FLIGHT PLAN INFO");
  [["DEPARTURE",p&&p.legs[0]||"_____"],["DESTINATION",p&&(p.APR?p.APR.apt:p.legs.length>1&&p.legs[p.legs.length-1])||"_____"],["TOTAL DISTANCE",V.pts.length>1?U.dis(V.dis):"____NM"],["ENROUTE SAFE ALT","_____FT"]] // no terrain in the data to work the last one out [U]
   .forEach(([l,v],i)=>{lab(c,l,460,520+30*i);txt(c,v,648,514+30*i,17,C.cyn);}); }
 fplFoot(c);c.restore();}
// Select Airway Page [guide Fig 5-64, 5-65, 5-115]
// A framed prompt: LOAD?, ACTIVATE?, HOLD? [guide Fig 5-51, 5-89]
function fmsBtn(c,s,x,y,on,align="c"){ const tw=txtW(c,s,17),x0=align==="l"?x:align==="r"?x-tw:x-tw/2;rect(c,x0-9,y-16,tw+18,32,C.blk,"#A0A0A0");if(on)rect(c,x0-2,y-10,tw+4,20,C.cyn);txt(c,s,x0,y,17,on?C.blk:C.cyn); }
const titleParts=s=>s.split(/(?<=RNAV .*\w)(GPS)(?: |$)/).filter(Boolean); // "RNAV 35R", "GPS", "LPV" [guide Fig 5-98]
function drawAirwayPage(c){ const w=S.awy,seq=airwayFixes(w.list[w.ai],w.entry,w.exits[w.ei])||[],pts=seq.map(id=>wpt(id));
 c.save();c.translate(151,56);rect(c,0,0,873,686,"#202020");procMapPreview(c,0,0,588,686,pts,null,{airways:[{id:w.list[w.ai],pts}]});
 const box=(t,y,s,f)=>{gbox(c,597,y,270,44,t);if(w.field===f)rect(c,601,y+13,262,20,C.cyn);txt(c,s,604,y+23,17,w.field===f?C.blk:C.cyn);};
 box("ENTRY",24,w.entry,-1);box("AIRWAY",92,w.list[w.ai],0);box("EXIT",160,w.exits[w.ei],1);
 gbox(c,597,228,270,380,"SEQUENCE");
 const n=12,s=Math.max(0,seq.length-1-n);
 seq.slice(1).slice(s).forEach((id,k)=>{const i=s+k+1,y=258+29*k;val(c,id,604,y+8);
  val(c,ang3(dispAngle(brgTo(pts[i-1],pts[i]))),775,y+8,"r");val(c,U.dis(distNm(pts[i-1],pts[i])),860,y+8,"r");});
 fmsBtn(c,"LOAD?",732,643,w.field===2);
 if(w.field<2){const l=w.field?w.exits:w.list,i=w.field?w.ei:w.ai,vis=Math.min(l.length,12),o=clamp(i-6,0,l.length-vis),y=w.field?204:136,h=22*vis+22;
  raised(c,606,y,112,h);rect(c,614,y+7,96,h-14,C.blk,C.w);
  l.slice(o,o+vis).forEach((id,k)=>{const on=o+k===i,yy=y+22+22*k;if(on)rect(c,618,yy-10,88,20,C.cyn);
   txt(c,id,621,yy,17,on?C.blk:id===w.entry&&w.field?"#808080":C.cyn);});}
 c.restore();}
// Waypoint Information window [guide Fig 5-113] and its lists [Fig 5-53]
function drawWptEntry(c){ const e=S.wpe,q=wpeMatch();
 if(e.use==="DTO"){drawDtoWindow(c,q||{id:"",name:"",none:true});if(e.tab!=null){c.save();c.translate(151+577,56);wpeList(c,e,26,86);c.restore();}return;} // its identifier is entered in the window itself [guide p. 190]
 c.save();c.translate(151+577,56);rect(c,0,0,296,686,"#404040",C.w);txt(c,"WAYPOINT INFORMATION",148,18,14,C.w,"c");
 gbox(c,19,47,256,100,"IDENT, FACILITY, CITY");wpeText(c,e,q,26,69,17);if(q)drawMapSymbol(c,q,112,69,.85);facText(c,e,q,26,100,22);if(!q&&!e.text&&!e.fac)txt(c,"_".repeat(21),26,130,17,C.cyn); // city: blank only, not in the data [U]
 gbox(c,19,172,256,300,"MAP");procMapPreview(c,24,184,246,282,q?[{...q},{...q}]:[],q); // blank: around the airplane [guide Fig 5-31]
 gbox(c,19,497,256,84,"LOCATION");
 {const own={lat:S.lat,lon:S.lon};lab(c,"BRG",26,528);val(c,q?ang3(dispAngle(brgTo(own,q))):"___\u00b0",70,528);lab(c,"DIS",26,562);val(c,q?U.dis(distNm(own,q)):NO_DIS(),70,562);
  val(c,q?dm(q.lat,"N","S",2):"_ __\u00b0__.__'",268,528,"r");val(c,q?dm(q.lon,"E","W",3):"____\u00b0__.__'",268,562,"r");}
 txt(c,'Press "ENT" to accept',148,612,14,C.w,"c");
 if(e.tab!=null)wpeList(c,e,26,86);
 c.restore();}
const dm=(v,p,n,w)=>{const m=Math.round(Math.abs(v)*6000);return (v<0?n:p)+String(Math.floor(m/6000)).padStart(w,"0")+"°"+(m%6000/100).toFixed(2).padStart(5,"0")+"'";};
const holdSide=h=>["NORTH","NORTHEAST","EAST","SOUTHEAST","SOUTH","SOUTHWEST","WEST","NORTHWEST"][Math.round(wrap360(holdInbound(h)+180)/45)%8];
// Parallel Track and Temperature Compensation windows [guide Fig 5-80 to 5-83, 5-100, 5-101]; Closest Point of FPL has no picture [U]
function drawFplWin(c){ const w=S.fplWin,ptk=w.kind==="PTK",h=ptk?300:266,L=aprLoaded(); c.save();c.translate(151+577,56);raised(c,0,0,296,h);
 const mid=(s,y,pix=17,col=C.w)=>txt(c,s,148,y,pix,col,"c"),val=(f,s,x,y,col=C.cyn)=>{const m=/^(.*?\d)(NM|KM|FT|M)$/.exec(s)||[s,s],a=txtW(c,m[1],17),t=a+(m[2]?txtW(c,m[2],14):0),on=w.field===f;if(on)rect(c,x-t-2,y-10,t+4,20,C.cyn);txt(c,m[1],x-t,y,17,on?C.blk:col);if(m[2])txt(c,m[2],x-t+a,y+1.5,14,on?C.blk:col);return t;};
 const act=(s,y,on,off)=>{rect(c,24,y-16,248,32,C.blk,"#A0A0A0");LN(c,24,y-16,272,y-16,C.w,2);const tw=txtW(c,s,17);if(on)rect(c,148-tw/2-3,y-10,tw+6,20,off?"#008080":C.cyn);txt(c,s,148,y,17,on?C.blk:off?"#008080":C.cyn,"c");};
 if(ptk){ const on=ptkOn(),why=on?"":ptkWhy(ptkNm(w)),dim="#008080",y=68,s=w.right?"RIGHT":"LEFT";mid("PARALLEL TRACK",20);gbox(c,20,44,256,106,"OFFSET");
  txt(c,"DIRECTION",26,y,17,C.w);const t=val(0,s,256,y,on?dim:C.cyn),tri=(px,d,lit)=>poly(c,[[px,y-5],[px+7*d,y],[px,y+5]],lit?C.grn:"#505050");tri(256-t-7,-1,w.right);tri(262,1,!w.right&&!on);
  txt(c,"DISTANCE",26,98,17,C.w);val(1,U.dis(w.nm).replace(/\.0/,""),260,98,on?dim:C.cyn);act(on?"CANCEL PARALLEL TRACK?":"ACTIVATE PARALLEL TRACK?",128,w.field===2,!!why);
  gbox(c,20,174,256,76,"STATUS");if(on)mid("Parallel Track Active",198);else if(why){mid("Parallel Track Unavailable",198);mid(why,220);} }
 else if(w.kind==="COMP"&&L&&L.p){ const alt=altTarget(L.p.alt[L.faf]);mid("TEMPERATURE COMPENSATION",20);gbox(c,20,44,256,166,"TEMPERATURE");txt(c,"TEMP AT "+L.apt,26,68,17,C.w);val(0,w.temp+"\u00b0C",266,68);
  txt(c,L.faf,26,99,17,C.cyn);txt(c,"faf",33+txtW(c,L.faf,17),100.5,14,C.w);val(-1,U.alt(alt),266,99);txt(c,"COMPENSATED ALT",26,130,17,C.w);
  {const s=U.alt(Math.round(tempAlt(alt,(wpt(L.apt)||{}).elev||0,w.temp)/10)*10),m=/^(.*?)(FT|M)$/.exec(s),u=txtW(c,m[2],14);txt(c,m[2],266-u,131.5,14,C.cyn);slant(c,m[1],266-u-txtW(c,m[1],17),130,17,C.cyn);}
  act(compOn()?"CANCEL COMPENSATION?":"ACTIVATE COMPENSATION?",174,w.field===1); }
 else if(w.kind==="CPF"){ mid("CLOSEST POINT OF FPL",20);gbox(c,20,44,256,44,"REFERENCE WAYPOINT");const s=w.id||"______";if(!w.to)rect(c,24,58,txtW(c,s,17)+4,20,C.cyn);txt(c,s,26,68,17,w.to?C.cyn:C.blk);
  gbox(c,20,112,256,98,"CLOSEST POINT");const p=w.to;txt(c,p?p.id:"______",26,136,17,C.cyn);txt(c,"BRG",26,164,17,C.w);txt(c,p?ang3(dispAngle(p.brg)):"___\u00b0",80,164,17,C.cyn);txt(c,"DIS",150,164,17,C.w);txt(c,p?U.dis(p.dis):"____NM",266,164,17,C.cyn,"r"); }
 mid('Press "CLR" to cancel',h-28);c.restore(); }
function drawHoldAt(c){ // HOLD AT window [guide Fig 5-89, 5-90]
 const h=S.holdEdit,fix=h.here?{lat:S.lat,lon:S.lon}:wpt(h.fix);c.save();c.translate(151+577,56);rect(c,0,0,296,686,"#404040",C.w);txt(c,"HOLD AT",148,18,14,C.w,"c");
 const field=(f,s,x,y,align)=>{const tw=txtW(c,s,17),x0=align==="r"?x-tw:x,on=h.field===f;if(on)rect(c,x0-2,y-10,tw+4,20,C.cyn);txt(c,s,x0,y,17,on?C.blk:C.cyn);};
 // One of two: the small arrow points to the other [guide Fig 5-89]
 const pick=(f,s,first,x,y)=>{field(f,s,x,y,"r");const w=txtW(c,s,17),tri=(px,d,on)=>poly(c,[[px,y-5],[px+7*d,y],[px,y+5]],on?C.grn:"#606060");tri(x-w-6,-1,!first);tri(x+6,1,first);};
 gbox(c,19,47,256,72,"DIRECTION, COURSE");txt(c,"HOLD "+holdSide(h)+" OF",26,70,14,C.w);txt(c,h.fix,264,70,17,C.w,"r");
 txt(c,"COURSE",26,101,14,C.w);if(!numDraw(c,"hcrs",96,101))field(0,String(h.course).padStart(3,"0")+"\u00b0",96,101);pick(1,h.dir,h.dir==="INBOUND",256,101);
 gbox(c,19,143,256,40,"LEG TIME, DISTANCE");txt(c,"LEG",26,166,14,C.w);pick(2,h.mode,h.mode==="TIME",150,166);if(!numDraw(c,"hlen",264,166,"r"))field(3,h.mode==="TIME"?holdTime(h.len).replace(/^0/,""):U.dis(h.len),264,166,"r");
 gbox(c,19,207,256,40,"TURNS");txt(c,"TURN DIRECTION",26,230,14,C.w);pick(4,h.turn,h.turn==="RIGHT",256,230);
 gbox(c,19,271,256,246,"MAP");
 if(fix){const gs=Math.max(S.gs||110,60),r=gs/3600/(3*Math.PI/180),len=h.mode==="DIST"?h.len:h.len*gs/60,inb=holdInbound(h),mid=destPt(destPt(fix,inb+180,len/2),inb+(h.turn==="RIGHT"?90:-90),r);let k=RANGE_STEPS.findIndex(R=>R>=686*(len+2*r)/170); // the whole hold, in the middle of its map
  procMapPreview(c,24,283,246,228,[fix],mid,{k:clamp(k,14,RANGE_STEPS.length-1),over:(cx,cy,sc)=>drawHoldTrack(c,h,...proj(fix,cx,cy,sc,rotForOrient()),sc,rotForOrient())});}
 gbox(c,19,541,256,40,"EXPECT FURTHER CLEARANCE");txt(c,"EFC TIME",26,564,14,C.w);if(!numDraw(c,"hefc",264,564,"r"))field(5,(h.efc?h.efc.slice(0,2)+":"+h.efc.slice(2):"__:__")+"UTC",264,564,"r");
 fmsBtn(c,h.here?"ACTIVATE?":"LOAD?",260,620,h.field===6,"r");
 c.restore();}
// The identifier as entered so far: the place being changed highlighted, the rest filled in by the unit
function wpeText(c,e,q,x,y,pix){ const s=((q&&q.id)||e.text).padEnd(6,"_").slice(0,6);let px=x;
 [...s].forEach((ch,i)=>{const cw=txtW(c,"0",pix),on=e.tab==null&&e.fac==null&&i===e.pos;if(on)rect(c,px-1,y-10,cw+1,20,C.cyn);txt(c,ch,px,y,pix,on?C.blk:C.cyn);px+=cw;});}
const NO_DIS=()=>"____"+U.dis(0).replace(/[\d.]/g,"");
// The facility's name, or what is entered of it so far; blank, a line of dashes [guide Fig 5-31]
function facText(c,e,q,x,y,n){ const typed=e&&e.fac!=null,s=((q&&q.name||"").toUpperCase()||(typed?e.fac:"")||(q&&q.id?"":"_".repeat(21))).slice(0,n); if(typed)rect(c,x+txtW(c,s.slice(0,e.fpos),17)-1,y-10,txtW(c,"0",17)+1,20,C.cyn);
 txt(c,s,x,y,17,C.cyn); if(typed)txt(c,s[e.fpos]||"_",x+txtW(c,s.slice(0,e.fpos),17),y,17,C.blk); }
function wpeList(c,e,x,y){ const tabs=wpeTabs(),[name,l]=tabs[e.tab],vis=4,off=clamp(e.row-vis+1,0,Math.max(l.length-vis,0)),wd=133,h=167,m=x+wd/2;
 raised(c,x,y,wd,h);rect(c,x+8,y+8,wd-16,h-16,C.blk);rect(c,x+11,y+11,wd-22,h-22,null,C.w);
 for(const d of [-1,1])poly(c,[[m+d*46,y+31],[m+d*38,y+23],[m+d*38,y+39]],tabs[e.tab+d]?C.grn:"#505050");
 if(e.row<0)rect(c,m-34,y+21,68,20,C.cyn);txt(c,name,m,y+31,17,e.row<0?C.blk:C.cyn,"c");rect(c,x+16,y+49,wd-32,1.5,C.w);
 l.slice(off,off+vis).forEach((id,k)=>{const on=off+k===e.row,yy=y+70+22*k;if(on)rect(c,x+15,yy-10,txtW(c,id,17)+4,20,C.cyn);txt(c,id,x+17,yy,17,on?C.blk:C.cyn);});
 winScroll(c,y+66,y+140,off,vis,l.length,x+wd-24);}
// A question or a notice over the page [guide p. 214-216, 222]
function drawFmsAsk(c,x,y,w){ const q=S.fmsAsk,lines=[];let l="";
 for(const t of q.text.split(" ")){if(l&&txtW(c,l+" "+t,17)>w-36){lines.push(l);l="";}l=l?l+" "+t:t;} lines.push(l);
 const h=70+22*lines.length;y-=h/2;raised(c,x,y,w,h);rect(c,x+8,y+8,w-16,h-16,C.blk,C.w);
 lines.forEach((s,i)=>{const[a,b]=s.split("\u2192");if(b==null)return txt(c,s,x+w/2,y+30+22*i,17,C.w,"c"); // the leg to be flown, its arrow magenta [guide Fig 5-85]
  const ar=txtW(c,"\u2192",17);let px=x+w/2-txtW(c,s,17)/2;for(const[t,col]of[[a,C.w],["\u2192",C.mag],[b,C.w]]){txt(c,t,px,y+30+22*i,17,col);px+=txtW(c,t,17);}});
 const by=y+h-28;LN(c,x+16,by-17,x+w-16,by-17,"#808080",1);
 if(q.note){const tw=txtW(c,"OK",17);rect(c,x+w/2-tw/2-3,by-10,tw+6,20,C.cyn);return txt(c,"OK",x+w/2,by,17,C.blk,"c");} // [guide Fig 5-62]
 [[q.ok,.27,!q.no],[q.other?q.other[0]:"CANCEL",.75,q.no]].forEach(([s,f,on])=>{const cx=x+w*f,tw=txtW(c,s,17);if(on)rect(c,cx-tw/2-3,by-10,tw+6,20,C.cyn);txt(c,s,cx,by,17,on?C.blk:C.w,"c");});
 txt(c,"or",x+w*.51,by,14,C.w,"c");}
function drawDtoWindow(c,q){ const w=q||wpt(S.dtoWin.id)||{id:"_____",name:"",none:true},D=S.dtoWin;
 // Right-side panel canvas abs x728 w296 [E navmap-geometry s6 panel
 // canvas 0x100a6e70(page,728,0,296,686); guide Fig 5-49 DTO window
 // right, full height]. Stream coords are window-local, NOT left panel.
 c.save();c.translate(151+577,56);
 rect(c,0,0,296,686,"#404040",C.w);
 txt(c,"DIRECT TO",148,19,14,C.w,"c");
 const own={lat:S.lat,lon:S.lon},dis=w.none?0:distNm(own,w),brg=w.none?0:brgTo(own,w);
 const field=(s,x,y,on,align)=>{const tw=txtW(c,s,17),x0=align==="r"?x-tw:x;if(on)rect(c,x0-3,y-18,tw+6,20,C.cyn);txt(c,s,x0,y-8,17,on?C.blk:C.cyn);};
 // The fields of guide Fig 5-51, top to bottom
 gbox(c,19,47,256,100,"IDENT, FACILITY, CITY");if(S.wpe&&S.wpe.use==="DTO"&&S.wpe.unit==="MFD")wpeText(c,S.wpe,q&&!q.none?q:null,26,69,17);else field(w.id,26,77,D.stage==="edit");if(!w.none)drawMapSymbol(c,w,112,69,.85);facText(c,S.wpe&&S.wpe.use==="DTO"&&S.wpe.unit==="MFD"?S.wpe:null,w,26,100,22);
 gbox(c,19,172,256,44,"VNV");if(!numDraw(c,"dalt",26,196))field(D.alt!=null?U.alt(D.alt):"_____FT",26,204,D.stage==="alt");if(!numDraw(c,"dofs",268,196,"r"))field((D.ofs||"+0")+"NM",268,204,D.stage==="ofs","r");
 gbox(c,19,241,256,232,"MAP");if(!w.none)procMapPreview(c,24,253,246,214,[w,w],w);
 gbox(c,19,498,256,44,"LOCATION");if(!w.none){lab(c,"BRG",26,530);val(c,ang3(dispAngle(brg)),62,530);lab(c,"DIS",132,530);val(c,U.dis(dis),169,530);}
 gbox(c,19,567,128,44,"COURSE");if(!numDraw(c,"dcrs",62,589))field(w.none?"___°":ang3(dispAngle(D.crs??brg)),62,597,D.stage==="crs");
 fmsBtn(c,"ACTIVATE?",164,589,D.stage==="activate","l");
 c.restore();}
// PROC — trainer layout, not invented:
// Window: stream 0xfd088 panel 296 wide placed RIGHT (field x577,
// abs x728; panel canvas 728,0,296,686 [E navmap s6]; guide Fig 5-88
// Procedures Window overlays right of FPL page). Stream x148/19 are
// window-local. Title PROCEDURES centred
// (148,28), OPTIONS box (19,47), LOADED box (19,265) w256, labels
// APPROACH:(26,295) ARRIVAL:(26,355) DEPARTURE:(26,415), footer
// 'Press the "PROC" key to view the previous page' (148,629/652).
// Options per Pilot's Guide Procedures Window. Map preview right.
// Loading: template 2 map 588x686 + panel x597 w270 boxes AIRPORT
// (597,24,270x104) / proc (597,152,270x44) / TRANSITION (597,220) /
// RUNWAY|MINIMUMS (597,288) / SEQUENCE (597,356,270x194), bottom strip
// (599,555,261x126) LOAD?/ACTIVATE [streams fe118/fe660/ff2e8, guide].
// Which way is up and the range, in boxes in the map's corners [guide Fig 5-51, 5-58, 5-61]
function mapTags(c,x,y,w,h,k){ const up={"N-UP":"NORTH UP","TRK-UP":"TRACK UP","DTK-UP":"DTK UP","HDG-UP":"HDG UP"}[S.mfd.orient]||"",m=/^([\d.]*)(.*)$/.exec(RANGE_LABELS[k]||""),a=txtW(c,m[1],17),b=txtW(c,m[2].toUpperCase(),14);
 const box=(x0,y0,bw,bh)=>{rect(c,x0,y0,bw,bh,"#202020","#A0A0A0");};
 box(x+w-94,y+1,93,25);txt(c,up,x+w-47,y+14,17,C.w,"c");
 if(!m[2])return;box(x+w-Math.max(a+b+14,68),y+h-25,Math.max(a+b+14,68)-1,24);txt(c,m[1],x+w-6-b,y+h-12.5,17,C.cyn,"r");txt(c,m[2].toUpperCase(),x+w-6,y+h-11,14,C.cyn,"r"); }
function procMapPreview(c,x,y,w,h,legs,at,o={}){
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
 // The route in the middle, in the first range that holds all of it [I]; a single waypoint in 12.5 NM [guide Fig 5-51]
 const q0=(legs||[]).map(id=>typeof id==="string"?wpt(id):id).filter(Boolean),own={lat:S.lat,lon:S.lon},mid=at||(q0.length?{lat:(Math.min(...q0.map(q=>q.lat))+Math.max(...q0.map(q=>q.lat)))/2,lon:(Math.min(...q0.map(q=>q.lon))+Math.max(...q0.map(q=>q.lon)))/2}:own);
 const far=Math.max(3,...q0.map(q=>distNm(mid,q))),fit=RANGE_STEPS.findIndex(r=>r>=686*2.3*far/Math.min(w,h)),k=o.k??(at||q0.length<2?18:fit<0?RANGE_STEPS.length-1:fit),scale=686/RANGE_STEPS[k];
 const[ox,oy]=proj(mid,0,0,scale,rotForOrient()),cx=x+w/2-ox,cy=y+h/2-oy;
 drawTerrain(c,x,y,w,h,cx,cy,scale,rotForOrient());
 mapRoute=at||q0.length<2?null:{pts:q0,airways:o.airways};
 drawMapSymbols(c,cx,cy,scale,[x,y,w,h],[[x+w-98,y,x+w,y+28],[x+w-80,y+h-26,x+w,y+h]]);mapRoute=null;
 drawOwnshipMap(c,cx,cy,S.hdg+S.magvar-rotForOrient());
 if(o.over)o.over(cx,cy,scale);
 mapTags(c,x,y,w,h,k);
 c.restore();rect(c,x,y,w,h,null,C.w); }
function drawPROC(c){
 c.save();c.translate(151,56);rect(c,0,0,873,686,"#202020");
 const P=S.proc,L=P.loaded;
 if(P.view==="window"){
  // right panel 296 over previous page (guide Fig 5-88)
  c.restore();
  const prev=(S.mfd.prevPage&&S.mfd.prevPage!=="PROC")?S.mfd.prevPage:"NAVMAP";
  drawMfdContent(c,prev);
  c.save();c.translate(151+577,56);
  rect(c,0,0,296,686,"#404040",C.w);
  txt(c,"PROCEDURES",148,28,17,C.w,"c");
  gbox(c,19,47,256,194,"OPTIONS");
  PROC_OPTIONS.forEach((o,i)=>{const y=77+30*i,dis=procOptionDisabled(i);
   if(i===P.option)rect(c,24,y-17,txtW(c,o,14)+5,18,C.cyn);
   txt(c,o,26,y-8,14,dis?"#606060":i===P.option?C.blk:C.cyn);});
  gbox(c,19,265,256,194,"LOADED");
  // The name under its label, the airport first; nothing else is in this window [guide Fig 5-98]
  [["APPROACH:","APR"],["ARRIVAL:","ARR"],["DEPARTURE:","DEP"]].forEach(([s,k],i)=>{txt(c,s,26,289+60*i,14,C.w);if(L[k])textGps(c,procTitle(k,L[k]),26,317+60*i,C.cyn);else txt(c,"____-",26,317+60*i,17,C.cyn);});
  txt(c,'Press the "PROC" key to',148,629,14,C.w,"c");
  txt(c,"view the previous page",148,652,14,C.w,"c");
 } else {
  const kindName={APR:"APPROACH",ARR:"ARRIVAL",DEP:"DEPARTURE"}[P.kind];
  const p=procSel(),trans=procTrans(),rwy=procRwy();
  const legs=p?P.kind==="APR"?procLegs(p,trans,P.kind):routeLegs(P.kind,p,trans,rwy):[];
  const at=id=>p&&p.rw&&id===p.map?{id,lat:p.rw[0],lon:p.rw[1],kind:"RWY"}:wpt(id); // its runway may not be a waypoint yet
  procMapPreview(c,0,0,588,686,legs.map(at));
  // The boxes of guide Fig 5-95 and 5-131, top to bottom; the field the cursor is on is a cyan bar
  const apr=P.kind==="APR",a0=wpt(S.procAirport)||{},on=st=>P.stage===st,X=604;
  const field=(st,title,y,s,small)=>{gbox(c,597,y,270,44,title);if(on(st)&&!P.chan)rect(c,601,y+14,250,20,C.cyn);
   const lit=on(st)&&!P.chan,e=textGps(c,s,X,y+24,lit?C.blk:C.cyn);if(small)txt(c,small,e+6,y+25.5,14,lit?C.blk:C.w);};
  gbox(c,597,25,270,101,"AIRPORT");{const a=on(0)&&!P.chan;if(a)rect(c,601,39,60,20,C.cyn);txt(c,S.procAirport,X,49,17,a?C.blk:C.cyn);}
  if(a0.id){drawMapSymbol(c,a0,730,49,.85);txt(c,a0.rstr?"PRIVATE":"PUBLIC",761,49,17,C.cyn);txt(c,(a0.name||"").toUpperCase().slice(0,25),X,78,17,C.cyn);}
  const name=p?procShort(p):"____",iaf=apr&&trans&&iafOf(p,trans)===trans?"iaf":"";let list=210,seqY=336;
  if(apr){const ch=p&&p.ch||[],f=p&&p.freq&&!/^[HPR]/.test(p.cifp||"")?(+p.freq).toFixed(2):"___.__";
   gbox(c,597,147,270,44,"APPROACH CHANNEL");txt(c,"CHANNEL",X,172.5,14,C.w);if(P.chan)[...P.chan.text.padEnd(5,"_")].forEach((t,i)=>{const w=txtW(c,"0",17),lit=i===P.chan.pos;if(lit)rect(c,675+w*i,161,w+1,20,C.cyn);txt(c,t,676+w*i,171,17,lit?C.blk:C.cyn);});else txt(c,ch[0]||"_____",676,171,17,C.cyn);txt(c,"ID",778,172.5,14,C.w);txt(c,P.chan?"____":ch[1]||"____",860,171,17,C.cyn,"r");
   field(1,"APPROACH",210,name);field(2,"TRANSITION",273,trans||"____",iaf);
   const comp=S.refs.minsMode==="TEMP COMP",mode=S.refs.minsMode;gbox(c,597,336,270,comp?66:44,"MINIMUMS"); // [guide p. 242]
   {const mw=txtW(c,mode,17),at=on(3)?P.mf:-1,R=S.refs,cell=(k,s,x,y,al)=>{if(numDraw(c,k,x,y,al))return;const tw=txtW(c,s,17),x0=al==="r"?x-tw:x;if(at===(k==="mins"?1:2))rect(c,x0-2,y-10,tw+4,20,C.cyn);txt(c,s,x0,y,17,at===(k==="mins"?1:2)?C.blk:C.cyn);};
    poly(c,[[X,360],[X+7,353.5],[X+7,366.5]],mode==="OFF"?"#505050":C.grn);if(at===0)rect(c,X+9,350,mw+6,20,C.cyn);txt(c,mode,X+12,360,17,at===0?C.blk:C.cyn);
    poly(c,[[X+25+mw,360],[X+18+mw,353.5],[X+18+mw,366.5]],comp?"#505050":C.grn);if(mode!=="OFF")cell("mins",R.mins+"FT",860,360,"r");
    if(comp){const l="TEMP AT "+S.procAirport;txt(c,l,X,384,14,C.w);cell("minsTemp",(R.minsTemp??"__")+"\u00b0C",X+txtW(c,l,14)+10,383);if(R.minsTemp!=null)slant(c,minsAlt(S.procAirport)+"FT",860,383,14,C.w,"r");}}
   const fy=comp?421:399;gbox(c,597,fy,270,44,"PRIMARY FREQUENCY");txt(c,p&&p.freq&&f!=="___.__"?name.split(" ")[0]:"____",X,fy+24,17,C.cyn);txt(c,f,860,fy+24,17,C.cyn,"r");seqY=fy+63;}
  else{field(1,kindName,147,name);const rw=p?rwy:"____",tr=trans||"____";list=147;
   field(2,P.kind==="DEP"?"RUNWAY":"TRANSITION",210,P.kind==="DEP"?rw:tr);field(3,P.kind==="DEP"?"TRANSITION":"RUNWAY",273,P.kind==="DEP"?tr:rw);}
  const seqH=apr?592-seqY:196;gbox(c,597,seqY,270,seqH,"SEQUENCE");
  const seq=apr&&p?[...legs,...(p.climb?[p.climb[0]+"FT"]:[]),...p.missed||[]]:legs,sh=30,vis=apr?Math.floor((seqH-10)/sh):6;
  seq.slice(0,vis).forEach((id,i)=>{const y=seqY+23+sh*i,a=i&&at(seq[i-1]),q=at(id); // course and distance [guide Fig 5-102]
   txt(c,id,X,y,17,C.cyn);const role=!apr?"":p.faf===id?"faf":p.map===id?"map":i<legs.indexOf(p.faf)&&id===iafOf(p,trans)?"iaf":"";if(role)txt(c,role,X+6+txtW(c,id,17),y+1.5,14,C.w);
   if(a&&q&&a.lat!=null&&q.lat!=null){txt(c,ang3(dispAngle(brgTo(a,q))),775,y,17,C.cyn,"r");const d=U.dis(distNm(a,q)),n=d.replace(/[A-Z]+$/,""),u=d.slice(n.length);txt(c,u,853,y+1.5,14,C.cyn,"r");txt(c,n,853-txtW(c,u,14),y,17,C.cyn,"r");}});
  winScroll(c,seqY+20,seqY+seqH-18,0,vis,seq.length,858);
  const choice=(t,i,x)=>{const sel=P.stage===4&&S.procCursor===i;if(sel)rect(c,x-3,603,txtW(c,t,17)+6,20,C.cyn);txt(c,t,x,613,17,sel?C.blk:C.cyn);};
  if(apr&&P.into==null){choice("LOAD?",0,653);txt(c,"OR",714,614.5,14,C.w);choice("ACTIVATE?",1,746);}
  else{const x=732-txtW(c,"LOAD?",17)/2;rect(c,x-8,597,txtW(c,"LOAD?",17)+16,32,C.blk,"#A0A0A0");choice("LOAD?",0,x);}
  const L=procChoices();if(L)pickList(c,603,list+38+63*(P.stage-1),L,12,600);
 }
 c.restore();
}
// --- WPT Airport Information Page [guide 190-00498-08 sec.5.3, p.167
// Fig 5-33; DP/STAR/APR viewing pp.237-244; WX p.514 Fig 8-32].
// Dataset fields only: id/name/lat/lon/freq/towered/elev/longest runway/
// fuel-service/restricted/soft-surface flags. City, region, time zone,
// runway width/lighting, extra runways and directory data
// are not in the dataset and are dashed, never invented [U].
function fmtLatLon(w){const la=Math.abs(w.lat),lo=Math.abs(w.lon);
 const dm=(v,d)=>String(Math.floor(v)).padStart(d,"0")+"°"+
  ((v%1)*60).toFixed(2).padStart(5,"0")+"'";
 return (w.lat<0?"S":"N")+dm(la,2)+"  "+(w.lon<0?"W":"E")+dm(lo,3);}
function aptUsage(w){return (w.rstr?"Private":"Public")+" - "+
 (w.towered?"Towered":"Non-towered");}
function aptFreqRows(w){const rows=(w.freqs||[]).map(f=>[f[0],String(f[1])]);
 if(!rows.length&&w.freq)rows.push([w.towered?"Tower":"CTAF",String(w.freq)]);
 const seen=new Set(rows.map(r=>r[1]));
 for(const a of procList(w.id,"APR")){ // ILS/LOC/VOR approach freqs
  if(a.freq&&!seen.has(String(a.freq))){seen.add(String(a.freq));
   rows.push([a.name.replace(/ RWY .*$/,""),String(a.freq)]);}}
 return rows.slice(0,8);}
function wptProcSel(apt,view){const m=mfdSoftInit();
 const kind={DP:"DEP",STAR:"ARR",APR:"APR"}[view];
 const list=kind?procList(apt,kind):[];
 const idx=list.length?clamp(m.wptProc[view]||0,0,list.length-1):0;
 const p=list[idx]||null;
 const trans=p&&p.trans?p.trans[clamp(m.wptTrans[view]||0,0,p.trans.length-1)]:null;
 return {kind,list,idx,p,trans,legs:p?procLegs(p,trans,kind):[]};}
function wrapLines(text,max){const out=[];let line="";
 for(const word of String(text||"").split(/\s+/).filter(Boolean)){
  if(line&&(line+" "+word).length>max){out.push(line);line=word;}
  else line=line?line+" "+word:word;}
 if(line)out.push(line);return out;}
function selArrow(c,x,y){c.fillStyle=C.w;c.beginPath(); // white arrow
 c.moveTo(x,y-13);c.lineTo(x+11,y-6);c.lineTo(x,y+1);c.closePath();c.fill();}
function fieldHi(c,field,x,y,w){const m=mfdSoftInit();
 if(S.mfd.cursorOn&&m.wptField===field)
  rect(c,x+4,y-20,w-8,26,"rgba(0,255,255,0.18)");}
function drawWptApt(c,sel){
 const m=mfdSoftInit(),view=m.wptView||"INFO";
 const proc=["DP","STAR","APR"].includes(view)?wptProcSel(sel.id,view):null;
 procMapPreview(c,0,0,588,686,proc&&proc.legs.length>1?proc.legs:[sel.id]);
 const X=597,W=270;
 if(view==="INFO"&&m.wptInfo===2){ // INFO-2 Airport Directory [p.168]
  gbox(c,X,24,W,638,"AIRPORT DIRECTORY");
  const rows=[[sel.id+"  "+sel.name.slice(0,18),null],
   ["Usage",aptUsage(sel)],["City / region","----"],
   ["Position",fmtLatLon(sel)],["Elevation",(sel.elev??"----")+" FT"],
   ["Fuel available",sel.svc?"Yes":"----"],["Time zone","----"],
   ["Tower hours","----"],["Pattern altitude","----"],
   ["Services","----"],["Phones","----"],["Notes","----"]];
  rows.forEach(([k,v],i)=>{const y=62+i*44;
   if(v==null)val(c,k,X+7,y);else{lab(c,k,X+7,y);val(c,v,X+W-14,y+24,"r");}});
  lab(c,"Directory data not in dataset",X+7,640);return;}
 if(view==="INFO"){
  gbox(c,X,24,W,210,m.wptInfo===1?"AIRPORT - INFO-1":"AIRPORT");
  val(c,sel.id+"  "+sel.name.slice(0,20),X+7,56);
  lab(c,aptUsage(sel),X+7,86);
  lab(c,fmtLatLon(sel),X+7,116);
  lab(c,"Elevation "+(sel.elev??"----")+" FT",X+7,146);
  lab(c,"Fuel available: "+(sel.svc?"Yes":"----"),X+7,176);
  lab(c,"Bearing "+ang3(dispAngle(brgTo({lat:S.lat,lon:S.lon},sel)))+"  "+
   U.dis(distNm({lat:S.lat,lon:S.lon},sel)),X+7,206);
  if(WX.metars[sel.id])drawMetarFlag(c,X+7,214,WX.metars[sel.id].cat); // flag only, no METAR text [guide]
  const rw=(sel.rwy||"").match(/^(\S+)\s+(\d+)FT/);
  gbox(c,X,250,W,m.wptInfo===1?220:170,"RUNWAYS");
  if(rw){val(c,"Runway "+rw[1],X+7,284);
   lab(c,"Length "+rw[2]+" FT",X+7,314);
   lab(c,"Surface "+(sel.soft?"Soft":"Hard"),X+7,344);
   lab(c,"Width ----  Lighting ----",X+7,374);
   if(m.wptInfo===1){lab(c,"Longest runway shown;",X+7,414);
    lab(c,"other runways ----",X+7,444);}}
  else lab(c,"NO RUNWAY DATA",X+7,284);
  const fy=m.wptInfo===1?486:436;
  gbox(c,X,fy,W,662-fy,"FREQUENCIES");
  const fr=aptFreqRows(sel);
  if(fr.length)fr.forEach(([k,v],i)=>{const y=fy+30+i*Math.min(30,(662-fy-36)/Math.max(1,fr.length));
   lab(c,k.slice(0,18),X+7,y);val(c,v,X+W-7,y,"r");});
  else lab(c,"NO FREQUENCY DATA",X+7,fy+34);
  return;}
 if(view==="WX"){ // Weather Information [p.514]: wx freq + METAR/TAF
  gbox(c,X,24,W,104,"AIRPORT");
  val(c,sel.id+"  "+sel.name.slice(0,20),X+7,56);
  lab(c,aptUsage(sel),X+7,86);lab(c,fmtLatLon(sel),X+7,112);
  gbox(c,X,144,W,74,"WEATHER FREQUENCY");
  lab(c,"Frequency ----",X+7,178);
  lab(c,WX.metars[sel.id]?"METAR station "+sel.id:"No METAR station",
   X+7,204);
  gbox(c,X,234,W,210,"METAR");
  const mm=WX.metars[sel.id];
  if(mm){txt(c,mm.cat,X+W-7,266,17,WX_CAT_COL[mm.cat]||C.w,"r");
   lab(c,"Wind "+(mm.wdir==null?"VRB":String(mm.wdir).padStart(3,"0"))+
    "°/"+mm.wspd+" KT"+(mm.wgust?" G"+mm.wgust:""),X+7,266);
   lab(c,"Visibility "+mm.vis+" SM",X+7,294);
   lab(c,"Temp/dewpoint "+(mm.temp??"--")+"°C / "+(mm.dewp??"--")+"°C",
    X+7,322);
   lab(c,"Altimeter "+(mm.altim?mm.altim.toFixed(2)+" IN":"----"),X+7,350);
   wrapLines(mm.raw,30).slice(0,2).forEach((l,i)=>
    txt(c,l,X+7,384+i*22,12,"#C0C0C0"));}
  else lab(c,"NO METAR AVAILABLE",X+7,268);
  gbox(c,X,460,W,202,"TAF");
  const taf=WX.tafs[sel.id];
  if(taf)wrapLines(taf,30).slice(0,6).forEach((l,i)=>
   txt(c,l,X+7,496+i*24,12,C.w));
  else lab(c,"NO TAF AVAILABLE",X+7,494);
  return;}
 // DP / STAR / APR information: preview + procedure boxes [pp.237-244]
 const title={DP:"DEPARTURE",STAR:"ARRIVAL",APR:"APPROACH"}[view];
 gbox(c,X,24,W,88,"AIRPORT");fieldHi(c,0,X,56,W);
 val(c,sel.id,X+7,56);lab(c,sel.name.slice(0,26),X+7,86);
 gbox(c,X,128,W,88,title);fieldHi(c,1,X,160,W);
 if(proc.p){val(c,proc.p.name.slice(0,24),X+7,160);
  lab(c,(proc.idx+1)+" OF "+proc.list.length,X+7,190);}
 else lab(c,"NO "+title+" DATA",X+7,160);
 // Field order: DP runway then transition; STAR transition then
 // runway; APR transition then minimums [guide viewing steps].
 const rwyTxt=proc.p?(proc.p.rwy?"RWY "+proc.p.rwy:
   proc.trans&&proc.trans.startsWith("RW")?proc.trans:"----"):"—";
 const boxes=view==="DP"?[["RUNWAY",rwyTxt],["TRANSITION",proc.trans||"—"]]
  :view==="STAR"?[["TRANSITION",proc.trans||"—"],["RUNWAY",rwyTxt]]
  :[["TRANSITION",proc.trans||"—"],
    ["MINIMUMS",S.proc.mins==null?"BARO ____":"BARO "+S.proc.mins+"FT"]];
 boxes.forEach(([t,v],i)=>{const y=232+i*88;
  gbox(c,X,y,W,72,t);fieldHi(c,2+i,X,y+32,W);val(c,v,X+7,y+32);});
 gbox(c,X,408,W,254,"SEQUENCE");fieldHi(c,4,X,440,W);
 if(proc.legs.length)proc.legs.slice(0,6).forEach((id,i)=>{
  const y=440+i*28,q=wpt(id);val(c,id,X+7,y);
  if(q)lab(c,q.kind==="APT"?"Airport":q.kind,X+120,y);});
 else lab(c,"NO SEQUENCE DATA",X+7,440);
 if(view==="APR"&&proc.p&&proc.p.missed&&proc.p.missed.length)
  lab(c,"Missed: "+proc.p.missed.join(" "),X+7,640);
 if(view==="APR"&&proc.p&&proc.p.freq)
  lab(c,"Primary frequency "+proc.p.freq,X+7,614);
}
// WPT Intersection/NDB/VOR/User Information Pages [guide pp.174-180,
// Figs 5-39/41/43/45]. Region, VOR class/magnetic variation, city and
// user-waypoint comment/reference definition are not in the dataset
// and are dashed or derived from position only [U].
function nearestOfKind(from,kind){let best=null;
 for(const w of WPTS){if(w.kind!==kind||w.id===from.id)continue;
  const d=distNm(from,w);if(!best||d<best.dist)best={...w,dist:d,
   brg:brgTo(from,w)};}
 return best;}
function drawWptInfo(c,page,sel){
 procMapPreview(c,0,0,588,686,[sel.id]);
 const X=597,W=270;
 const kindName={WPTINT:"INTERSECTION",WPTNDB:"NDB",WPTVOR:"VOR",
  WPTUSR:"USER WAYPOINT"}[page];
 gbox(c,X,24,W,104,kindName);
 val(c,sel.id,X+7,56);
 lab(c,sel.name.slice(0,26),X+7,86);
 lab(c,"Bearing "+ang3(dispAngle(brgTo({lat:S.lat,lon:S.lon},sel)))+"  "+
  U.dis(distNm({lat:S.lat,lon:S.lon},sel)),X+7,112);
 gbox(c,X,144,W,150,"INFORMATION");
 lab(c,"Type "+(page==="WPTINT"?"Intersection":
   page==="WPTUSR"?"User waypoint":sel.kind),X+7,178);
 lab(c,"Region ----",X+7,208);
 lab(c,fmtLatLon(sel),X+7,238);
 if(page==="WPTVOR")lab(c,"Class ----  Mag var ----",X+7,268);
 if(page==="WPTUSR")lab(c,"Comment ----",X+7,268);
 if(page==="WPTINT"){ // NEAREST VOR [Fig 5-39]: nearest, not defining
  const v=nearestOfKind(sel,"VOR");
  gbox(c,X,310,W,170,"NEAREST VOR");
  if(v){val(c,v.id+"  "+v.name.slice(0,18),X+7,344);
   lab(c,"Frequency "+v.freq,X+7,374);
   lab(c,"Radial "+ang3(dispAngle(brgTo(v,sel)))+"  "+U.dis(v.dist),X+7,404);
   lab(c,"Bearing to VOR "+ang3(dispAngle(v.brg)),X+7,434);}
  else lab(c,"NO VOR DATA",X+7,344);
  return;}
 if(page==="WPTUSR"){ // reference + list + count [Fig 5-45]
  const r=nearestOfKind(sel,"APT");
  gbox(c,X,310,W,140,"REFERENCE WAYPOINT");
  if(r){val(c,r.id,X+7,344);
   lab(c,"Radial "+ang3(dispAngle(brgTo(r,sel)))+"  "+U.dis(r.dist),X+7,374);
   lab(c,"Nearest airport (derived)",X+7,404);}
  const users=wptRows("WPTUSR");
  gbox(c,X,466,W,196,"USER WAYPOINTS");
  users.slice(0,4).forEach((w,i)=>{const y=500+i*28;
   if(w.id===sel.id)selArrow(c,X+7,y);
   val(c,w.id,X+28,y);lab(c,w.name.slice(0,16),X+110,y);});
  lab(c,users.length+" OF 1000 USED",X+7,640);
  return;}
 // NDB / VOR: FREQUENCY + NEAREST AIRPORT [Figs 5-41/43]
 gbox(c,X,310,W,88,"FREQUENCY");
 val(c,sel.freq!=null?String(sel.freq):"----",X+7,344);
 lab(c,page==="WPTNDB"?"kHz":"MHz",X+150,344);
 const a=nearestOfKind(sel,"APT");
 gbox(c,X,414,W,170,"NEAREST AIRPORT");
 if(a){val(c,a.id+"  "+a.name.slice(0,18),X+7,448);
  lab(c,"Bearing "+ang3(dispAngle(a.brg))+"  "+U.dis(a.dist),X+7,478);
  lab(c,aptUsage(a),X+7,508);
  if(a.freq)lab(c,(a.towered?"Tower ":"CTAF ")+a.freq,X+7,538);}
 else lab(c,"NO AIRPORT DATA",X+7,448);
}
// WPT/NRST template 2: map 588 + panel x597 w270, ML box titles [E geometry]
function listWindow(rows,idx,vis){const start=clamp(idx-vis+1,0,
  Math.max(rows.length-vis,0));return rows.slice(start,start+vis)
  .map((w,i)=>[w,start+i]);}
function airspaceRows(){return airspaceNear(S.lat,S.lon,S.alt,1e9)
 .filter((a,i,arr)=>arr.findIndex(x=>x.cls+x.id===a.cls+a.id)===i);}
function drawNrstDashed(c,sel){ // dashed line ownship -> selected [p.171]
 if(!sel)return;const cx=294,cy=686*2/3,scale=(686/4)/20,rot=rotForOrient();
 const[ax,ay]=proj({lat:S.lat,lon:S.lon},cx,cy,scale,rot);
 const[bx,by]=proj(sel,cx,cy,scale,rot);
 c.save();c.beginPath();c.rect(0,0,588,686);c.clip();
 c.strokeStyle=C.w;c.lineWidth=2;c.setLineDash([8,6]);
 c.beginPath();c.moveTo(ax,ay);c.lineTo(bx,by);c.stroke();
 c.setLineDash([]);c.restore();}
const NRST_FREQS=[["NEAREST ARTCC",24,"New York Center","125.7"],["NEAREST FSS",236,"New York Radio","122.2"],["NEAREST WX",448,"KCDW ASOS","132.85"]];
const boxHi=(c,box,y)=>{if(S.mfd.cursorOn&&mfdSoftInit().nrstField===box)rect(c,601,y-20,262,26,"rgba(0,255,255,0.18)");}; // the cursor in one of the boxes
function drawWPTNRST(c,page){
 c.save();c.translate(151,56);rect(c,0,0,873,686,"#202020");
 const rows=wptRows(page),selIdx=clamp(S.wptCursor,0,Math.max(rows.length-1,0));
 const sel=rows[selIdx],m=mfdSoftInit(),X=597,W=270;
 if(page==="WPTAPT"&&sel){drawWptApt(c,sel);c.restore();return;}
 if(page.startsWith("WPT")&&sel){drawWptInfo(c,page,sel);c.restore();return;}
 if(page==="NRSTAPT"){ // five boxes [guide p.171 Fig 5-37; stream boxes]
  procMapPreview(c,0,0,588,686,sel?[sel.id]:null);drawNrstDashed(c,sel);
  gbox(c,X,24,W,164,"NEAREST AIRPORTS");
  if(!rows.length)lab(c,"NONE WITHIN 200 NM",X+7,64);
  listWindow(rows,selIdx,5).forEach(([w,ri],i)=>{const y=56+i*28;
   if(ri===selIdx){selArrow(c,X+7,y); // white arrow [guide]
    if(S.mfd.cursorOn&&m.nrstField==="APT")
     rect(c,X+24,y-19,W-28,26,"rgba(0,255,255,0.18)");}
   val(c,w.id,X+28,y);
   if(WX.metars[w.id])drawMetarFlag(c,X+104,y+2,WX.metars[w.id].cat);
   val(c,ang3(dispAngle(w.brg)),X+185,y,"r");
   val(c,U.dis(w.dist),X+W-7,y,"r");});
  if(sel){
   gbox(c,X,212,W,88,"INFORMATION");
   val(c,sel.id+"  "+sel.name.slice(0,20),X+7,244);
   lab(c,aptUsage(sel),X+7,268);
   lab(c,"Elev "+(sel.elev??"----")+" FT",X+7,292);
   // No METAR text on NRST page [guide]: coloured flag by ident only.
   const rw=(sel.rwy||"").match(/^(\S+)\s+(\d+)FT/);
   gbox(c,X,316,W,88,"RUNWAYS");
   if(rw){boxHi(c,"RNWY",348);val(c,"Runway "+rw[1],X+7,348);
    lab(c,rw[2]+" FT  "+(sel.soft?"Soft":"Hard")+" surface",X+7,376);}
   else lab(c,"NO RUNWAY DATA",X+7,348);
   gbox(c,X,420,W,104,"FREQUENCIES"); // up to three [guide]
   const fr=aptFreqRows(sel),fi=clamp(m.nrstFreq||0,0,Math.max(fr.length-1,0));
   if(fr.length)listWindow(fr,fi,3).forEach(([[k,v],ri],i)=>{const y=452+i*28;
    if(ri===fi)boxHi(c,"FREQ",y);lab(c,k.slice(0,16),X+7,y);val(c,v,X+W-7,y,"r");});
   else lab(c,"NO FREQUENCY DATA",X+7,452);
   gbox(c,X,540,W,122,"APPROACHES"); // up to three, scrollable [guide]
   const aprs=procList(sel.id,"APR");
   const ai=clamp(m.nrstApr||0,0,Math.max(aprs.length-1,0));
   if(aprs.length)listWindow(aprs,ai,3).forEach(([a,ri],i)=>{
    const y=572+i*28;
    if(ri===ai&&m.nrstField==="APR"){
     selArrow(c,X+7,y);
     if(S.mfd.cursorOn)rect(c,X+24,y-19,W-28,26,"rgba(0,255,255,0.18)");}
    lab(c,a.name.slice(0,28),X+28,y);});
   else lab(c,"NO APPROACH DATA",X+7,572);}
  c.restore();return;}
 if(page==="NRSTFREQ"){ // NEAREST ARTCC/FSS/WX boxes [stream; guide
  // Fig 4-12]. No ARTCC/FSS/WX frequency dataset in the repo: the
  // trainer-stream values for the default area are kept as-is [U].
  procMapPreview(c,0,0,588,686,sel?[sel.id]:null);
  NRST_FREQS.forEach(([t,y,name,f],i)=>{
   gbox(c,X,y,W,196,t);val(c,name,X+7,y+44);if(i===Math.max(NRST_BOXES[page].indexOf(m.nrstField),0))boxHi(c,m.nrstField,y+84);
   lab(c,"Frequency",X+7,y+84);val(c,f,X+W-7,y+84,"r");});
  c.restore();return;}
 if(page==="NRSTAIRSPACE"){ // four boxes [guide p.187 Fig 5-50];
  // controlling agency and its frequencies are not in the dataset [U]
  procMapPreview(c,0,0,588,686,sel?[sel.id]:null);
  const alerts=airspaceRows();
  const ai=clamp(S.wptCursor,0,Math.max(alerts.length-1,0)),a=alerts[ai];
  gbox(c,X,24,W,240,"AIRSPACE ALERTS");
  if(!alerts.length)lab(c,"NO AIRSPACE ALERTS",X+7,64);
  listWindow(alerts,ai,6).forEach(([al,ri],i)=>{const y=60+i*32;
   if(ri===ai){selArrow(c,X+7,y);
    if(S.mfd.cursorOn)rect(c,X+24,y-19,W-28,26,"rgba(0,255,255,0.18)");}
   lab(c,((al.cls.length===1&&"BCD".includes(al.cls)?
     "Class "+al.cls+" ":"")+al.id).slice(0,20),X+28,y);
   val(c,al.inside?"Inside":"Within 2 NM",X+W-7,y,"r");});
  gbox(c,X,280,W,104,"AIRSPACE, AGENCY");
  if(a){val(c,(a.name||a.id).slice(0,24),X+7,314);
   lab(c,"Type "+(a.cls.length===1?"Class "+a.cls:a.cls),X+7,344);
   lab(c,"Controlling agency ----",X+7,368);}
  else lab(c,"----",X+7,314);
  gbox(c,X,400,W,104,"VERTICAL LIMITS");
  if(a){lab(c,"Ceiling",X+7,434);
   val(c,a.ceil==null?"----":a.ceil+" FT",X+W-7,434,"r");
   lab(c,"Floor",X+7,466);
   val(c,(a.floor??0)===0?"Surface":a.floor+" FT",X+W-7,466,"r");}
  else lab(c,"----",X+7,434);
  gbox(c,X,520,W,142,"FREQUENCIES");
  lab(c,"NO FREQUENCY DATA",X+7,554);
  c.restore();return;}
 // NRST INT/NDB/VOR/USR: list (11 visible) + INFORMATION + reference/
 // frequency box [guide pp.175-181, Figs 5-40/42/44/46]; 25 nearest
 // within 200 NM (wptRows), white arrow on the selected row.
 procMapPreview(c,0,0,588,686,sel?[sel.id]:null);drawNrstDashed(c,sel);
 const listTitle={NRSTINT:"NEAREST INT",NRSTNDB:"NEAREST NDB",
  NRSTVOR:"NEAREST VOR",NRSTUSR:"NEAREST USR"}[page]||"NEAREST";
 gbox(c,X,24,W,340,listTitle);
 if(!rows.length)lab(c,"NONE WITHIN 200 NM",X+7,64);
 listWindow(rows,selIdx,11).forEach(([w,ri],i)=>{const y=56+i*28;
  if(ri===selIdx){selArrow(c,X+7,y);
   if(S.mfd.cursorOn&&!(page==="NRSTVOR"&&m.nrstField==="FREQ"))rect(c,X+24,y-19,W-28,26,"rgba(0,255,255,0.18)");}
  val(c,w.id,X+28,y);
  val(c,ang3(dispAngle(w.brg)),X+185,y,"r");
  val(c,U.dis(w.dist),X+W-7,y,"r");});
 gbox(c,X,380,W,140,"INFORMATION");
 if(sel){val(c,sel.id+"  "+sel.name.slice(0,18),X+7,414);
  lab(c,"Type "+(sel.kind==="FIX"?"Intersection":
    sel.kind==="USER"?"User waypoint":sel.kind),X+7,444);
  lab(c,fmtLatLon(sel),X+7,474);
  if(page==="NRSTVOR")lab(c,"Class ----  Mag var ----",X+7,500);}
 else lab(c,"----",X+7,414);
 if(page==="NRSTINT"){
  gbox(c,X,536,W,126,"REFERENCE VOR");
  const v=sel?nearestOfKind(sel,"VOR"):null;
  if(v){val(c,v.id+"  "+v.name.slice(0,16),X+7,570);
   lab(c,"Frequency "+v.freq,X+7,600);
   lab(c,"Radial "+ang3(dispAngle(brgTo(v,sel)))+"  "+U.dis(v.dist),X+7,630);}
  else lab(c,"NO VOR DATA",X+7,570);}
 else if(page==="NRSTUSR"){
  gbox(c,X,536,W,126,"REFERENCE WAYPOINT");
  const r=sel?nearestOfKind(sel,"APT"):null;
  if(r){val(c,r.id,X+7,570);
   lab(c,"Radial "+ang3(dispAngle(brgTo(r,sel)))+"  "+U.dis(r.dist),X+7,600);
   lab(c,"Nearest airport (derived)",X+7,630);}
  else lab(c,"----",X+7,570);}
 else{
  gbox(c,X,536,W,126,"FREQUENCY");
  if(sel&&sel.freq!=null){if(page==="NRSTVOR")boxHi(c,"FREQ",574);val(c,String(sel.freq),X+7,574);
   lab(c,page==="NRSTNDB"?"kHz":"MHz",X+150,574);}
  else lab(c,"----",X+7,574);}
 c.restore();
}
function drawSETUP(c){
 c.save();c.translate(151,56);rect(c,0,0,873,686,"#202020");
 gbox(c,26,24,820,104,"PILOT PROFILE");
 lab(c,"ACTIVE",34,54);lab(c,"USED",34,84);lab(c,"AVAILABLE",34,114);
 val(c,S.profile.active,428,54,"r");
 txt(c,String(S.profile.used),641,46,17,C.cyn,"c");txt(c,String(10-S.profile.used),641,76,17,C.cyn,"c");
 LN(c,436,36,436,116,C.w,1);LN(c,26,152,846,152,C.w,1);
 const boxes=[["DATE / TIME",26,176,256],["DISPLAY UNITS",26,334,256],
  ["PAGE NAVIGATION",26,602,256],
  ["AIRSPACE ALERTS",308,176,256],["MFD DATA BAR FIELDS",590,176,256],
  ["GPS CDI",590,324,256],["FLIGHT DIRECTOR",590,412,256],
  ["COM CONFIG",590,470,256],["NEAREST APT",590,528,256],
  ["BARO TRANSITION ALERT",590,616,256]]; // [guide p.34-39]
 const row=(f,x,y,w,label)=>{const gi=SETUP_FIELDS.indexOf(f);
  if(S.mfd.cursorOn&&gi===S.setupCursor)rect(c,x+4,y-20,w-8,26,S.mfd.editing?"rgba(255,255,0,0.25)":"rgba(0,255,255,0.18)");
  if(label)lab(c,label,x+8,y);const ck=clockStrings();
  if(!numDraw(c,f.key,x+w-8,y-8,"r"))val(c,f.key==="date"?ck.date:f.key==="time"?ck.time:S.mfd.editing&&S.mfd.editing.key===f.key?S.mfd.editing.value:S.setup[f.key],x+w-8,y,"r");};
 for(const[bn,x,y,w]of boxes){
  const rows=SETUP_FIELDS.filter(f=>f.box===bn);
  gbox(c,x,y,w,bn==="GPS CDI"?74:14+rows.length*30,bn);
  rows.forEach((f,i)=>row(f,x,y+30+30*i,w,f.label));}
 const arvRows=SETUP_FIELDS.filter(f=>f.box==="ARRIVAL / AUDIO"&&f.key!=="voice");
 gbox(c,308,500,256,14+arvRows.length*30,"ARRIVAL ALERT");
 arvRows.forEach((f,i)=>row(f,308,530+30*i,256,f.key==="arvAlert"?null:f.label));
 const voi=SETUP_FIELDS.find(f=>f.key==="voice");
 gbox(c,308,588,256,44,"AUDIO ALERT");if(voi)row(voi,308,618,256,"VOICE");
 lab(c,"SYSTEM CDI",598,384);val(c,cdiFullScale().toFixed(2)+"NM",838,384,"r"); // readout [guide p.38]
 // The choices for a data bar field, while it is being changed [guide p. 38]
 const ed=S.mfd.editing&&SETUP_FIELDS[S.setupCursor],bar=ed?SETUP_FIELDS.filter(f=>f.opts===DATABAR_OPTS).indexOf(ed):-1;
 if(bar>=0)pickList(c,764,216+30*bar,{items:ed.opts.map(o=>[o]),at:ed.opts.indexOf(S.mfd.editing.value??S.setup[ed.key])},8,640);
 c.restore();
}
// AUX pages [Pilot's Guide 190-00498-08: Trip p.249-252, Utility
// p.41-43, GPS Status p.25-28, System Status p.40]. Synthetic sensor
// values; dashed where the guide needs a database we do not have [U].
function auxPage(c,boxes){c.save();c.translate(151,56);rect(c,0,0,873,686,"#202020");
 boxes.forEach(([title,x,y,w,rows])=>{gbox(c,x,y,w,14+rows.length*30,title);
  rows.forEach((r,i)=>{lab(c,r[0],x+8,y+30+i*30);val(c,String(r[1]),x+w-8,y+30+i*30,"r");});});
 c.restore();}
const fmtHM=h=>{if(!isFinite(h)||h<0)return"---";const m=Math.round(h*60);
 return Math.floor(m/60)+":"+String(m%60).padStart(2,"0");};
const fmtETE=fmtHM; // ETE is H:MM at any duration [guide p.250]
function tripInputs(){const m=mfdSoftInit();
 const auto={dep:clockStrings().time,gs:S.gs,ff:S.engine.ff,
  fob:S.engine.galRem??(S.engine.fuelL+S.engine.fuelR),cas:S.ias,alt:S.alt,
  baro:S.baro,tat:S.oat};
 return m.tripMode==="MANUAL"&&m.tripManual?{...auto,...m.tripManual}:auto;}

// Sunrise/sunset: NOAA solar algorithm (public-domain formulas),
// zenith 90.833 deg. Returns local HH:MM at lat/lon for date.
function sunTimes(lat,lon,date,tzOffH){const start=Date.UTC(date.getUTCFullYear(),0,0);
 const doy=Math.floor((Date.UTC(date.getUTCFullYear(),date.getUTCMonth(),date.getUTCDate())-start)/864e5);
 const g=2*Math.PI/365*(doy-1+0.5);
 const eq=229.18*(0.000075+0.001868*Math.cos(g)-0.032077*Math.sin(g)-0.014615*Math.cos(2*g)-0.040849*Math.sin(2*g));
 const decl=0.006918-0.399912*Math.cos(g)+0.070257*Math.sin(g)-0.006758*Math.cos(2*g)+0.000907*Math.sin(2*g)-0.002697*Math.cos(3*g)+0.00148*Math.sin(3*g);
 const latR=lat*Math.PI/180;
 const cosHa=Math.cos(90.833*Math.PI/180)/(Math.cos(latR)*Math.cos(decl))-Math.tan(latR)*Math.tan(decl);
 if(cosHa>1)return{sunrise:"---",sunset:"---"}; // polar night
 if(cosHa<-1)return{sunrise:"24H",sunset:"24H"}; // polar day
 const ha=Math.acos(cosHa)*180/Math.PI;
 const fmt=min=>{min=((min+tzOffH*60)%1440+1440)%1440;
  return String(Math.floor(min/60)).padStart(2,"0")+":"+String(Math.round(min%60)).padStart(2,"0");};
 return{sunrise:fmt(720-4*(lon+ha)-eq),sunset:fmt(720-4*(lon-ha)-eq)};}
function tripCalc(){const m=mfdSoftInit(),inp=tripInputs(),pos={lat:S.lat,lon:S.lon};
 let pts,legs,from,to;
 if(m.tripSel==="WPTS"){to=activeDest()||wpt(S.fpl[S.fpl.length-1]);
  pts=to?[pos,to]:[pos];legs=1;from="P.POS";}
 else{const rest=S.fpl.slice(S.fplActive+1).map(wpt).filter(Boolean);
  pts=[pos,...rest];legs=Math.max(rest.length,1);from="P.POS";
  to=rest[rest.length-1]||null;}
 let dis=0;for(let i=1;i<pts.length;i++)dis+=distNm(pts[i-1],pts[i]);
 const dtk=legs===1&&to?ang3(dispAngle(brgTo(pos,to))):"---"; // dashed unless single leg [p.250]
 const ete=inp.gs>5?dis/inp.gs:NaN,eta=new Date(Date.now()+(isFinite(ete)?ete:0)*3600e3+
  (parseInt(S.setup.timeOff)||0)*3600e3);
 const endur=inp.ff>0.1?inp.fob/inp.ff:NaN,fuelReq=isFinite(ete)?ete*inp.ff:NaN;
 const isa=15-1.98*inp.alt/1000;
 return{inp,dis,dtk,ete,to,from,legs,
  eta:isFinite(ete)?String(eta.getUTCHours()).padStart(2,"0")+":"+
   String(eta.getUTCMinutes()).padStart(2,"0"):"---",
  eff:inp.ff>0.1?inp.gs/inp.ff:NaN,endur,fuelReq,
  remFuel:isFinite(fuelReq)?inp.fob-fuelReq:NaN,
  remEndur:isFinite(endur)&&isFinite(ete)?endur-ete:NaN,
  range:isFinite(endur)?endur*inp.gs:NaN,
  densAlt:inp.alt+120*(S.oat-isa)};}
function drawTrip(c){const m=mfdSoftInit(),t=tripCalc(),inp=t.inp;
 c.save();c.translate(151,56);rect(c,0,0,873,686,"#202020");
 gbox(c,26,24,820,74,"TRIP PLANNING");
 lab(c,"PAGE MODE",34,54);val(c,m.tripMode==="AUTO"?"AUTOMATIC":"MANUAL",300,54,"r");
 lab(c,m.tripSel==="FPL"?"FPL 00  LEG REM":"WAYPOINTS",449,54);
 val(c,t.from+" -> "+(t.to?t.to.id:"---"),838,54,"r");
 lab(c,"PREVIEW",34,84);
 val(c,m.tripSel==="FPL"?S.fpl.join(" - "):t.from+" - "+(t.to?t.to.id:"---"),838,84,"r");
 const dash="---"; // ESA needs terrain DB [U]
 const sunAt=t.to||{lat:S.lat,lon:S.lon};
 const sun=sunTimes(sunAt.lat,sunAt.lon,new Date(),parseInt(S.setup.timeOff)||0);
 auxBoxes(c,[
  ["TRIP STATISTICS",26,118,397,[["DESIRED TRACK",t.dtk],["DISTANCE",U.dis(t.dis)],
   ["EST TIME ENROUTE",fmtETE(t.ete)],["EST TIME OF ARRIVAL",t.eta],
   ["ENROUTE SAFE ALT",dash],["SUNRISE (LOCAL)",sun.sunrise],["SUNSET (LOCAL)",sun.sunset]]],
  ["FUEL STATISTICS",26,362,397,[["EFFICIENCY",isFinite(t.eff)?t.eff.toFixed(1)+"NM/GAL":dash],
   ["TOTAL ENDURANCE",fmtHM(t.endur)],["REMAINING FUEL",isFinite(t.remFuel)?U.fuel(t.remFuel):dash],
   ["REMAINING ENDURANCE",fmtHM(t.remEndur)],["FUEL REQUIRED",isFinite(t.fuelReq)?U.fuel(t.fuelReq):dash],
   ["TOTAL RANGE",isFinite(t.range)?U.dis(t.range):dash]]],
  ["OTHER STATISTICS",26,576,397,[["DENSITY ALTITUDE",U.alt(t.densAlt)],
   ["TRUE AIRSPEED",U.spd(S.tas)]]]]);
 // Input data (sensor in AUTO, pilot-entered in MANUAL [p.249])
 const rows=[["DEP TIME",inp.dep],["GROUND SPEED",U.spd(inp.gs)],
  ["FUEL FLOW",inp.ff.toFixed(1)+"GPH"],["FUEL ON BOARD",U.fuel(inp.fob)],
  ["CALIBRATED AS",U.spd(inp.cas)],["IND ALTITUDE",U.alt(inp.alt)],
  ["BARO PRESSURE",U.press(inp.baro)],["TOTAL AIR TEMP",U.temp(inp.tat)]];
 gbox(c,449,118,397,14+rows.length*30,"TRIP INPUT DATA");
 rows.forEach((r,i)=>{const y=148+i*30;
  if(S.mfd.cursorOn&&m.tripMode==="MANUAL"&&m.tripCursor===i)
   rect(c,453,y-20,389,26,"rgba(0,255,255,0.18)");
  lab(c,r[0],457,y);val(c,r[1],838,y,"r");});
 gbox(c,449,392,397,258,"SELECTED FLIGHT PLAN");
 const rest=m.tripSel==="FPL"?S.fpl.slice(S.fplActive+1):[t.to?t.to.id:"---"];
 rest.slice(0,7).forEach((id,i)=>{lab(c,(i===0?"FROM P.POS TO ":"VIA ")+id,457,422+i*30);});
 c.restore();}
function auxBoxes(c,boxes){boxes.forEach(([title,x,y,w,rows])=>{
 gbox(c,x,y,w,14+rows.length*30,title);
 rows.forEach((r,i)=>{lab(c,r[0],x+8,y+30+i*30);val(c,String(r[1]),x+w-8,y+30+i*30,"r");});});}
const fmtHMS=sec=>{sec=Math.max(0,Math.floor(sec));
 return String(Math.floor(sec/3600)).padStart(2,"0")+":"+
  String(Math.floor(sec/60)%60).padStart(2,"0")+":"+
  String(sec%60).padStart(2,"0");};
function drawUtility(c){const m=mfdSoftInit(),u=S.mfd.util,t=S.mfd.trip;
 c.save();c.translate(151,56);rect(c,0,0,873,686,"#202020");
 const gen=S.timer,genState=timerPrompt();
 const dep=u.depTime?clockStrings(new Date(u.depTime)).time:"---";
 const e=m.editing||{},dir=e.key==="timer"?e.value:gen.mode;
 const timers=[["GENERIC",fmtHMS(gen.elapsed),genState],
  ["FLIGHT",fmtHMS(u.timer),e.key==="flightCrit"?e.value:u.flightCrit],["DEPARTURE TIME",dep,e.key==="depCrit"?e.value:u.depCrit]];
 gbox(c,26,24,397,14+timers.length*30,"TIMERS");
 timers.forEach((r,i)=>{const y=54+i*30;
  // cursor fields: 0 generic direction, 1 its time, 2 start/stop/reset, 3 flight criterion, 4 departure criterion
  const field=(k,s,x)=>{if(S.mfd.cursorOn&&k===m.utilCursor)rect(c,x-txtW(c,s,17)-4,y-20,txtW(c,s,17)+8,26,e.key?"rgba(255,255,0,0.25)":"rgba(0,255,255,0.18)");val(c,s,x,y,"r");};
  lab(c,r[0],34,y);if(!i)field(0,dir==="DOWN"?"DN":dir,160);if(i||!numDraw(c,"timer",300,y-8,"r"))field(i?-1:1,r[1],300);field(i+2,r[2],415);});
 auxBoxes(c,[["TRIP STATISTICS",449,24,397,[
   ["ODOMETER",U.dis(t.odo)],["TRIP ODOMETER",U.dis(t.tripOdo)],
   ["TRIP AVG GS",U.spd(t.tripTime>1?t.tripOdo/(t.tripTime/3600):0)],
   ["MAX GS",U.spd(t.maxGs)]]],
  ["FLIGHT DATA LOGGER",26,178,397,[["STATUS","NO CARD"]]]]); // [guide p.579]
 gbox(c,26,262,820,254,"SCHEDULER");
 ["NAME","TYPE","DATE","TIME","REM"].forEach((h,i)=>
  lab(c,h,[34,340,500,650,760][i],292));
 for(let i=0;i<5;i++){const y=322+i*36;
  LN(c,34,y+10,838,y+10,"#404040",1);lab(c,"---",34,y);
  lab(c,"ONE-TIME",340,y);lab(c,"---",760,y);}
 c.restore();}
const GPS_SATS=[[7,40,62,5],[11,95,38,4],[14,150,70,5],[18,205,30,3],
 [22,250,55,4],[26,300,42,5],[29,335,75,4],[138,180,34,3]]; // synthetic PRN/az/el/SNR
function fmtLatLonVal(v,lat){const h=lat?(v>=0?"N":"S"):(v>=0?"E":"W"),a=Math.abs(v);
 const d=Math.floor(a),mn=(a-d)*60;
 return h+d+"°"+mn.toFixed(2).padStart(5,"0")+"'";}
function drawGPS(c){const m=mfdSoftInit(),rx=m.gpsRx,failed=failOn("gps"+rx);
 const sbas=m.sbasOn&&!failed;
 c.save();c.translate(151,56);rect(c,0,0,873,686,"#202020");
 gbox(c,26,24,300,300,"SATELLITE CONSTELLATION");
 const cx=176,cy=174;
 for(const r of[128,64]){c.beginPath();c.arc(cx,cy,r,0,7);
  c.strokeStyle=C.w;c.lineWidth=1;c.stroke();}
 txt(c,"N",cx,38,14,C.w,"c");
 GPS_SATS.forEach(([prn,az,el])=>{const r=128*(90-el)/90,
  x=cx+r*Math.sin(az*Math.PI/180),y=cy-r*Math.cos(az*Math.PI/180);
  c.beginPath();c.ellipse(x,y,17,11,0,0,7);
  if(!failed){c.fillStyle=prn===138?"#00C000":C.cyn;c.fill();}
  c.strokeStyle=C.w;c.stroke();
  txt(c,String(prn),x,y+5,12,failed?C.w:C.blk,"c");});
 const dash="---";
 auxBoxes(c,[["SATELLITE SIGNAL INFO",346,24,240,[
   ["EPU",failed?dash:"12FT"],["DOP",failed?dash:"0.8"],
   ["HFOM",failed?dash:"15FT"],["VFOM",failed?dash:"22FT"],
   ["LAT",fmtLatLonVal(S.lat,true)],["LON",fmtLatLonVal(S.lon,false)],
   ["TIME",clockStrings().time],["ALTITUDE",U.alt(S.alt)],
   ["GROUND SPEED",U.spd(S.gs)],["TRACK",ang3(dispAngle(S.trk))]]],
  ["GPS STATUS",606,24,240,[["RECEIVER","GPS"+rx],
   ["SOLUTION",failed?"ACQUIRING":sbas?"3D DIFF NAV":"3D NAV"],
   ["SBAS",!m.sbasOn?"DISABLED":failed?"INACTIVE":"ACTIVE"]]]]);
 gbox(c,606,148,240,176,m.gpsView==="RAIM"?"RAIM PREDICTION":"SBAS SELECTION");
 if(m.gpsView==="RAIM"){const d=activeDest();
  if(S.mfd.cursorOn)rect(c,610,158+m.raimCur*30,232,26,m.editing?"rgba(255,255,0,0.25)":"rgba(0,255,255,0.18)");
  [["WAYPOINT",m.raim.wpt||(d?d.id:dash)],["ARRIVAL TIME",raimTime()],
   ["ARRIVAL DATE",raimDate(m.editing?m.editing.value:m.raim.date)]].forEach((r,i)=>{
   lab(c,r[0],614,178+i*30);if(i!==1||!numDraw(c,"raim",838,170+i*30,"r"))val(c,r[1],838,178+i*30,"r");});
  val(c,failed?"RAIM NOT AVAILABLE":m.raimState,614,268);}
 else{[["WAAS",m.sbasOn],["EGNOS",m.sbas[1]],["MSAS",m.sbas[2]]].forEach((r,i)=>{
   const y=178+i*30;
   if(S.mfd.cursorOn&&i===m.sbasCur)rect(c,610,y-20,232,26,"rgba(0,255,255,0.18)");
   lab(c,(r[1]?"[✓] ":"[ ] ")+r[0],614,y);});}
 gbox(c,26,344,820,220,"GPS SIGNAL STRENGTH");
 GPS_SATS.forEach(([prn,,,snr],i)=>{const x=70+i*96,bh=failed?0:snr*26;
  if(bh){rect(c,x,524-bh,44,bh,prn===138?"#00C000":"#00C000",C.w);
   txt(c,"D",x+22,514-bh,14,C.w,"c");}
  else rect(c,x,498,44,26,null,"#808080");
  txt(c,String(prn),x+22,548,14,C.w,"c");});
 c.restore();}
function lruRows(){const f=n=>failOn(n);
 return[["GDU 1040 PFD",f("pfdDisplay")],["GDU 1040 MFD",f("mfdDisplay")],
  ["GIA 63W 1",f("gia1")],["GIA 63W 2",f("gia2")],
  ["GRS 77 AHRS",f("ahrs")],["GDC 74A ADC",f("adc")],
  ["GMU 44 MAGNETOMETER",f("magnetometer")],["GEA 71 ENGINE/AIRFRAME",f("gea")],
  ["GTX 33 TRANSPONDER",f("xpdr")],["GMA 1347 AUDIO PANEL",false]];}
function drawSystem(c){const m=mfdSoftInit();
 c.save();c.translate(151,56);rect(c,0,0,873,686,"#202020");
 const rows=lruRows();
 gbox(c,26,24,500,14+rows.length*30,"LRU INFO");
 rows.forEach((r,i)=>{const y=54+i*30;
  if(S.mfd.cursorOn&&m.sysWindow==="LRU"&&m.sysCursor===i)
   rect(c,30,y-20,492,26,"rgba(0,255,255,0.18)");
  txt(c,r[1]?"X":"✓",44,y-6,17,r[1]?"#FF2020":"#00C000","c"); // [guide p.40]
  lab(c,r[0],66,y);val(c,"---",518,y,"r");}); // SW version [U]
 auxBoxes(c,[["AIRFRAME",546,24,300,[["AIRCRAFT",S.aircraft],
   ["SYSTEM ID","---"],["ANN TEST",S.time-m.annTestAt<0.4?"TESTING":"READY"]]]]);
 const dbs=[["NAVIGATION","---"],["TERRAIN","---"],["OBSTACLE","---"],
  ["AIRPORT DIRECTORY","---"],
  ["CHART (FLITECHARTS)",typeof CHART_META!=="undefined"?"CYCLE "+CHART_META.cycle:"---"]];
 gbox(c,26,464,820,14+dbs.length*30,"DATABASE - "+m.sysDb);
 dbs.forEach((r,i)=>{const y=494+i*30;
  if(S.mfd.cursorOn&&m.sysWindow==="DB"&&m.sysCursor===i)
   rect(c,30,y-20,812,26,"rgba(0,255,255,0.18)");
  lab(c,r[0],34,y);val(c,r[1],620,y,"r");
  lab(c,"EXPIRES ---",660,y);}); // database dates [U]
 c.restore();}
function drawAux(c,page){
 if(page==="TRIP")drawTrip(c);
 else if(page==="UTILITY")drawUtility(c);
 else if(page==="GPS")drawGPS(c);
 else if(page==="SYSTEM")drawSystem(c);
 else if(page==="XM"){const e=S.mfd.editing,of=k=>e&&e.key===k?e.value:S.mfd.xm[k];
  auxPage(c,[["XM INFORMATION",26,24,397,[
   ["CHANNEL",of("ch")],["CATEGORY",of("cat")],["VOLUME",S.mfd.xm.vol],["MODE",S.mfd.xm.mode||"RADIO"]]],
  ["WEATHER PRODUCTS",449,24,397,
   ["NEXRAD","METAR","TAF","SIG/AIR","PIREP","WIND","FRZ LVL","LTNG",
    "CELL MOV","ECHO TOP","COUNTY"].map(k=>
     [k,(WX.live[k]?"LIVE ":"SAMPLE ")+
       (wxExpired(k)?"EXPIRED":wxAgeLabel(k).slice(k.length+1)+" MIN")])]]);
  if(e||S.mfd.cursorOn)rect(c,181,90+(e&&e.key==="cat"?30:0),389,26,e?"rgba(255,255,0,0.25)":"rgba(0,255,255,0.18)");}
 else if(page==="WX"){drawNavMap(c);} // Weather Data Link page [guide ch.6]
 else if(page==="TRAFFIC")drawTrafficMap(c,151,56,873,686,343,S.mfd.rings??1);
 else if(page==="STRMSCP"||page==="TERRAIN"){
  drawNavMap(c);c.save();c.translate(151,56);
  const label={STRMSCP:"STORMSCOPE "+S.mfd.strmMode+" (SYNTHETIC)",
   TERRAIN:"TERRAIN (SYNTHETIC)"}[page];
  rect(c,10,10,340,30,C.blk,C.w);txt(c,label,18,25,14,C.cyn);c.restore();}
}
function drawChecklist(c){ // [guide p.576-578] GROUP/CHECKLIST fields,
 // green checkmark in box + green line when checked, white box on the
 // selected item, finished banner, GO TO NEXT CHECKLIST? row.
 c.save();c.translate(151,56);rect(c,0,0,873,686,"#202020");
 const cat=CHECKLIST[S.mfd.chkCat],items=cat[1];
 gbox(c,72,35,730,600,"CHECKLIST - "+S.aircraft);
 lab(c,"GROUP",100,72);val(c,S.mfd.chkEmerg?"EMERGENCY PROCEDURES":cat[0],782,72,"r");
 if(S.mfd.cursorOn&&S.mfd.chkItem<0)rect(c,96,82,690,26,S.mfd.editing?"rgba(255,255,0,0.25)":"rgba(0,255,255,0.18)");
 lab(c,"CHECKLIST",100,102);val(c,S.mfd.editing?S.mfd.editing.value:cat[0],782,102,"r");
 LN(c,90,116,784,116,C.w,1);
 const rows=[];CHECKLIST.forEach(([name,its],ci)=>{rows.push({cat:name,ci});
  its.forEach((it,ii)=>rows.push({it,ci,ii}));
  rows.push({next:true,ci,ii:its.length});});
 const cur=rows.findIndex(r=>r.ci===S.mfd.chkCat&&r.ii===Math.max(S.mfd.chkItem,0));
 const vis=16,off=Math.max(0,Math.min(cur-vis+3,rows.length-vis));
 c.save();c.beginPath();c.rect(74,122,726,470);c.clip();
 let y=146;
 rows.slice(off,off+vis).forEach(r=>{
  if(r.cat!==undefined)txt(c,r.cat,100,y,17,C.cyn);
  else if(r.next){const sel=S.mfd.cursorOn&&r.ci===S.mfd.chkCat&&r.ii===S.mfd.chkItem;
   if(sel)rect(c,96,y-20,680,28,null,C.w);
   txt(c,"GO TO NEXT CHECKLIST?",110,y,17,sel?C.w:C.cyn);}
  else{const done=S.mfd.chkDone[r.ci+":"+r.ii],
    sel=S.mfd.cursorOn&&r.ci===S.mfd.chkCat&&r.ii===S.mfd.chkItem;
   if(sel)rect(c,96,y-20,680,28,null,C.w); // white box [p.576]
   rect(c,110,y-17,18,18,null,done?"#00C000":C.w);
   if(done)txt(c,"✓",119,y-2,17,"#00C000","c");
   const warn=/WARNING/.test(r.it);
   txt(c,checklistText(r.it),140,y,17,
    done?"#00C000":warn?C.yel:sel?C.w:"#7FB2FF");}
  y+=28;});
 c.restore();
 if(off>0)txt(c,"^",790,146,17,C.cyn,"c");
 if(off+vis<rows.length)txt(c,"v",790,146+(vis-1)*28,17,C.cyn,"c");
 const allDone=items.every((_,ii)=>S.mfd.chkDone[S.mfd.chkCat+":"+ii]);
 txt(c,allDone?"*Checklist Finished*":"*CHECKLIST NOT FINISHED*",
  100,622,17,allDone?"#00C000":C.yel); // [guide p.577]
 c.restore();}
const _chartImgs={};
function chartList(tab=mfdSoftInit().chartTab){const m=mfdSoftInit();
 if(typeof CHARTS==="undefined"||!m.chartApt||!CHARTS[m.chartApt])return[];
 if(tab==="WX"||tab==="NOTAM")return[]; // NOTAMs not in FliteCharts [p.529]
 const want=tab.startsWith("INFO")?"INFO":tab; // INFO-1/INFO-2 [Fig 8-50]
 return CHARTS[m.chartApt].filter(ch=>tab==="CHRT"||ch.tab===want);}
function chartNormApt(id){ // CDW -> KCDW, case/space tolerant
 if(!id)return null; id=String(id).trim().toUpperCase();
 if(typeof CHARTS!=="undefined"&&CHARTS[id])return id;
 if(id.length===3&&typeof CHARTS!=="undefined"&&CHARTS["K"+id])return "K"+id;
 const w=wpt(id)||wpt("K"+id); return w?w.id:id;}
function chartHas(id){return typeof CHARTS!=="undefined"&&!!CHARTS[chartNormApt(id)];}
function chartAptIds(){return typeof CHARTS!=="undefined"?Object.keys(CHARTS):[];}
function chartDefaultApt(){ // generic SHW CHRT: an AIRPORT, never the
 // active leg fix (default plan KCDW-DOWDY-KTEB made DOWDY the
 // "destination" -> permanent CHART NOT AVAILABLE)
 const fplApts=S.fpl.filter(id=>{const w=wpt(id);return w&&w.kind==="APT";});
 const cand=[S.mfd.info, // selected/info airport if it has plates
   aprLoaded()&&aprLoaded().apt, // loaded approach airport
   S.mfd.page==="PROC"?S.procAirport:null,
   fplApts[fplApts.length-1], // FPL destination airport
   activeDest()&&activeDest().kind==="APT"?activeDest().id:null,
   fplApts[0],S.procAirport]; // origin, then PROC airport
 for(const c of cand)if(c&&chartHas(c))return chartNormApt(c);
 const near=nearest("APT").find(w=>chartHas(w.id));
 return near?near.id:(chartAptIds()[0]||"KCDW");}
function chartOpen(apt){const m=mfdSoftInit();fmsDrop("MFD");
 // Explicit airport (WPT/NRST selected row, chooser): honour it even
 // if no plates -> CHART NOT AVAILABLE + embedded-airport chooser.
 // Generic SHW CHRT (no arg): destination/FPL airport with plates.
 m.chartApt=apt?chartNormApt(apt):chartDefaultApt();
 m.chart=true;S.mfdSoft=20;m.chartIdx=0;m.chartZoom=1;m.chartPanX=0;m.chartPanY=0;
 m.chartCur=m.chartPick=false;m.chartBox="APT"; // the push turns the cursor on [guide p. 510, 531]
 if(!chartList().length&&chartHas(m.chartApt)){
  // stale tab with no plates here (WX/NOTAM/DP at KCDW): land on APR
  for(const t of["APR","INFO-1","STAR","DP","CHRT"]){m.chartTab=t;
   if(chartList().length)break;}}
 const list=chartList();
 const info=list[0];
 m.chartPdf=info?info.pdf:null; return m.chartApt;}
function drawChart(c){const m=mfdSoftInit();
 c.save();c.translate(151,56);rect(c,0,0,873,686,"#202020");
 const list=chartList();
 const sel=list.find(ch=>ch.pdf===m.chartPdf)||list[0];
 // Airport Identifier Box + Approach Box [guide Fig 8-50/8-52];
 // no cycle strip on the real page (database cycle is on AUX
 // System Status DATABASE window)
 rect(c,0,0,873,52,"#202020");
 const box=(b,x,w)=>{rect(c,x,6,w,40,C.blk,C.w);if(m.chartCur&&m.chartBox===b)rect(c,x+3,9,w-6,34,"rgba(0,255,255,0.25)");};
 box("APT",8,120);
 txt(c,m.chartApt||"----",68,32,20,C.cyn,"c");
 box("APR",140,520);
 txt(c,sel?sel.name:(m.chartTab==="WX"?"WEATHER":m.chartTab==="NOTAM"?"NOTAM":""),152,32,17,C.w);
 if(!sel){ // CHART NOT AVAILABLE banner [guide Fig 8-22] + chooser
  rect(c,186,240,500,54,C.blk,C.yel);
  txt(c,"CHART NOT AVAILABLE",436,267,22,C.yel,"c");
  txt(c,m.chartTab==="NOTAM"?"NOTAMs are not available with FliteCharts":
   "No plates embedded for "+(m.chartApt||"----")+" "+m.chartTab,
    436,322,14,"#C0C0C0","c");
  const ids=chartAptIds();
  txt(c,"SELECT AIRPORT (FMS + ENT):",436,362,14,C.cyn,"c");
  ids.forEach((id,i)=>{const y=398+i*34;
   if(i===m.chartIdx)rect(c,336,y-20,200,28,"rgba(0,255,255,0.20)");
   txt(c,id,436,y-6,17,i===m.chartIdx?C.cyn:C.w,"c");});
  c.restore();return;}
 let im=_chartImgs[sel.pdf];
 if(!im&&typeof Image!=="undefined"&&typeof CHART_IMGS!=="undefined"){
  im=new Image();im.src=CHART_IMGS[sel.pdf];_chartImgs[sel.pdf]=im;}
 // view crops [CHRT OPT]: ALL/HEADER/PLAN/PROFILE/MINIMUMS fractions
 const crop=[0,1]; // FliteCharts: ALL view only [guide Fig 8-50]
 const viewH=686-52,fullW=m.chartFit==="FULL SCN"?873:560;
 if(im&&im.complete&&im.naturalWidth){
  const iw=im.naturalWidth,ih=im.naturalHeight;
  const srcY=crop[0]*ih,srcH=(crop[1]-crop[0])*ih;
  let dw=fullW*m.chartZoom,dh=dw*srcH/iw;
  if(dh>viewH*m.chartZoom&&m.chartOpt==="ALL"){dh=viewH*m.chartZoom;dw=dh*iw/srcH;}
  const dx=clamp((873-dw)/2+m.chartPanX,Math.min(0,873-dw),Math.max(0,873-dw));
  const dy=52+clamp((viewH-dh)/2+m.chartPanY,Math.min(0,viewH-dh),Math.max(0,viewH-dh));
  c.save();c.beginPath();c.rect(0,52,873,viewH);c.clip();
  rect(c,0,52,873,viewH,"#FFFFFF");
  c.drawImage(im,0,srcY,iw,srcH,dx,dy,dw,dh);c.restore();
 } else txt(c,"LOADING CHART...",436,360,17,C.cyn,"c");
 // scale box: FAA plates embedded un-georeferenced -> NOT TO SCALE,
 // aircraft-not-shown [guide Fig 8-28]
 rect(c,8,646,190,32,C.blk,C.w);
 txt(c,"NOT TO SCALE",16,662,14,C.yel);
 drawOwnshipMap(c,168,662,0);
 LN(c,156,650,180,674,"#FF2020",3);
 // the charts to choose from, once the small knob turns on the Approach Box [guide Fig 8-25]
 if(m.chartPick&&list.length){
  const lw=330,lh=Math.min(560,44+list.length*30);
  rect(c,873-lw-8,48,lw,lh,"rgba(32,32,32,0.95)",C.w);
  txt(c,m.chartApt+" "+m.chartTab,873-lw+6,68,14,C.cyn);
  list.forEach((ch,i)=>{const y=98+i*30;if(y>48+lh-16)return;
   if(i===m.chartIdx)rect(c,873-lw-2,y-19,lw-12,26,"rgba(0,255,255,0.20)");
   txt(c,ch.name.slice(0,34),873-lw+6,y-6,14,ch.pdf===m.chartPdf?C.cyn:C.w);});}
 c.restore();}
function drawOverlays(c){
 if(S.mfd.chart)drawChart(c);
 if(mfdSoftInit().wxInfo)drawWxInfo(c,mfdSoftInit().wxInfo);
 if(S.mfd.info){const w=wpt(S.mfd.info);if(w){c.save();c.translate(151+577,56);
  rect(c,0,0,296,686,"#404040",C.w);txt(c,"INFORMATION",148,28,17,C.w,"c");
  gbox(c,19,47,256,194,w.id+" - "+w.kind);
  lab(c,w.name.slice(0,24),26,77);lab(c,"LAT "+w.lat.toFixed(4),26,107);
  lab(c,"LON "+w.lon.toFixed(4),26,137);
  if(w.freq)val(c,"FREQ "+w.freq,26,167);if(w.rwy)lab(c,w.rwy,26,197);
  c.restore();}}
 if(S.mfd.mapSetup){ // right panel canvas x728 w296 [E navmap s6], guide Figs 5-5/5-19/5-20
  const cfg=mapCfg(),F=mapSetupFields(),cur=clamp(cfg.cursor,0,F.length-1);
  c.save();c.translate(151+577,56);
  rect(c,0,0,296,686,"#404040",C.w);txt(c,"MAP SETUP",148,28,17,C.w,"c");
  // GROUP selector row: small FMS knob selects Map/Aviation/Land [guide]
  if(cur===0)rect(c,23,47,249,26,C.cyn);
  txt(c,"GROUP",26,60,14,cur===0?C.blk:C.w);
  txt(c,cfg.group,268,60,14,cur===0?C.blk:C.cyn,"r");
  const avLand=cfg.group!=="MAP";
  // Rows: one per field (Map) or per item with TEXT+RNG cells
  // (Aviation/Land). Scroll so the highlighted field is visible.
  const rows=[];
  if(!avLand)F.slice(1).forEach((f,i)=>rows.push({label:f.label,cells:[{fi:i+1,x:268,align:"r"}]}));
  else for(let i=1;i<F.length;i+=2)rows.push({label:F[i].label,
   cells:[{fi:i,x:192,align:"c"},{fi:i+1,x:268,align:"r"}]});
  const pitch=avLand?28:30;
  gbox(c,19,84,256,(avLand?44:32)+Math.min(rows.length,16)*pitch,cfg.group);
  if(avLand){txt(c,"TEXT",192,104,12,"#A0A0A0","c");txt(c,"RNG",268,104,12,"#A0A0A0","r");}
  const vis=16,curRow=rows.findIndex(r=>r.cells.some(cl=>cl.fi===cur));
  let off=0; if(curRow>=vis)off=Math.min(curRow-vis+1,rows.length-vis);
  rows.slice(off,off+vis).forEach((r,ri)=>{
   const y=(avLand?126:114)+ri*pitch;
   txt(c,r.label,26,y,14,C.w);
   for(const cl of r.cells){ const sel=cl.fi===cur,v=F[cl.fi].value();
    if(sel){const w=txtW(c,v,14)+10;
     rect(c,cl.align==="c"?cl.x-w/2:cl.x-w+4,y-13,w,26,C.cyn);}
    txt(c,v,cl.x,y,14,sel?C.blk:C.cyn,cl.align); }});
  if(off>0)txt(c,"▲",268,100,12,C.w,"r");
  if(off+vis<rows.length)txt(c,"▼",268,596,12,C.w,"r");
  txt(c,"Large FMS: field  Small FMS: value",148,602,12,C.w,"c");
  txt(c,"Press the FMS CRSR knob to",148,624,14,C.w,"c");
  txt(c,"return to base page",148,644,14,C.w,"c");
  c.restore();}
 if(S.mfd.menu){ // Page Menu: right panel, guide Fig 1-20/5-4 (upper
  // right, OPTIONS box, footer); panel canvas x728 w296 [E navmap s6]
  c.save();c.translate(151+577,56);
  const items=S.mfd.menu.items,vis=Math.min(items.length,14),bh=14+30*vis,h=47+bh+84;
  rect(c,0,0,296,h,"#404040",C.w);txt(c,"PAGE MENU",148,28,17,C.w,"c");
  gbox(c,19,47,257,bh,"OPTIONS"); // renderer x747 w257 rows30 [repo audit]
  let off=0; if(S.mfd.menu.idx>=vis)off=Math.min(S.mfd.menu.idx-vis+1,items.length-vis);
  items.slice(off,off+vis).forEach((it0,ri)=>{const i=off+ri,y=77+ri*30,sel=i===S.mfd.menu.idx;
   const dis=S.mfd.menu.disabled&&S.mfd.menu.disabled.includes(it0);
   if(sel)rect(c,23,y-20,249,26,C.cyn);
   txt(c,it0.slice(0,30),26,y-8,14,sel?C.blk:dis?"#808080":C.w);
   if(it0==="Declutter")txt(c,S.declutterLevel===0?"NONE":String(S.declutterLevel),268,y-8,14,sel?C.blk:C.cyn,"r");});
  if(off>0)txt(c,"▲",268,66,12,C.w,"r");
  if(off+vis<items.length)poly(c,[[258,47+bh-14],[268,47+bh-14],[263,47+bh-7]],C.w);
  txt(c,"Press the FMS CRSR knob to",148,47+bh+36,14,C.w,"c");
  txt(c,S.dtoWin?"return to base page":"return to the previous page.",148,47+bh+59,14,C.w,"c");
  c.restore();}
 if(S.holdEdit&&S.holdEdit.unit!=="PFD")drawHoldAt(c);
 if(S.fplWin&&S.fplWin.unit!=="PFD")drawFplWin(c);
 if(S.dtoWin&&S.dtoWin.unit!=="PFD"&&!S.mfd.menu&&fmsWin("MFD")!=="WPE")drawDtoWindow(c);
 if(S.wpe&&S.wpe.unit==="MFD")drawWptEntry(c);
 if(S.fmsAsk&&S.fmsAsk.unit!=="PFD")drawFmsAsk(c,630,330,330);
}
function drawMfdContent(c,page){
 if(page==="NAVMAP")drawNavMap(c);
 else if(page==="FPL")onUnit("MFD",()=>drawFPL(c));
 else if(page==="FPLCAT")drawFPLCat(c);
 else if(page==="PROC")drawPROC(c);
 else if(page.startsWith("WPT")||page.startsWith("NRST"))drawWPTNRST(c,page);
 else if(page==="SETUP")drawSETUP(c);
 else if(page==="CHKLIST")drawChecklist(c);
 else drawAux(c,page);
}
// The page selection window, up for a few seconds once the FMS knob turns: the pages of the group over the page group tabs [guide Fig 1-22, p. 38]
const mfdCur=()=>S.mfd.chart?S.mfd.chartCur:S.mfd.cursorOn; // a chart has a cursor of its own
const pageTabs=()=>S.mfd.tabsUntil>Date.now()&&!mfdCur()&&!S.mfd.menu&&!fmsWin("MFD")&&!(S.dtoWin&&S.dtoWin.unit!=="PFD");
// The page list over the page group tabs, as large as the guide's picture of it [guide Fig 1-22]
const tabName=n=>n==="LST"?"\u2713LST":n;
function pageTabsBox(n){ const w=Math.max(256,FMS_GROUPS.reduce((a,[g])=>a+txtW(null,tabName(g),14)+7,25)),h=35+20*n; return{x:1024-w,y:742-h,w,h,tabs:742-28}; }
if(typeof globalThis!=="undefined")globalThis.pageTabsBox=pageTabsBox;
function drawPageTabs(c,page){ const g=FMS_GROUPS.find(([,l])=>l.includes(page)),l=g?g[1]:[],{x,y,w,h,tabs}=pageTabsBox(l.length);
 rect(c,x,y,w,h,"#202020",C.w); l.forEach((p,i)=>txt(c,MFD_TITLES[p].split(" - ")[1],x+10,y+15+i*20,14,p===page?C.cyn:"#808080"));
 let px=x+16; const at=[x]; for(const[n]of FMS_GROUPS){const on=g&&n===g[0],tw=txtW(c,tabName(n),14);txt(c,tabName(n),px,tabs+14,14,on?C.cyn:"#808080");
  if(on){LN(c,px-7,tabs,px-1,741,C.w,1);LN(c,px+tw,741,px+tw+6,tabs,C.w,1);at.push(px-7,px+tw+6);} px+=tw+7;}
 at.push(x+w); for(let i=0;i<at.length;i+=2)LN(c,at[i],tabs,at[i+1],tabs,C.w,1); }
function drawMFD(c){
 if((failOn("pfdDisplay")||S.displayBackup)&&!failOn("mfdDisplay")){ // reversionary composite: PFD + EIS on MFD [App A; DISPLAY BACKUP manual reversionary]
  S._reversion=true;drawPFD(c);S._reversion=false;drawEIS(c);return;}
 if(failOn("mfdDisplay")){c.clearRect(0,0,1024,768);rect(c,0,0,1024,768,C.blk);
  txt(c,"MFD FAILURE",512,368,25,C.yel,"c");redX(c,312,184,400,400);return;}
 c.clearRect(0,0,1024,768);rect(c,0,0,1024,768,C.blk);
 const page=S.mfd.page;
 if(eisFullActive()){drawEisFull(c);drawOverlays(c);}
 else{drawMfdContent(c,page);drawOverlays(c);drawEIS(c);}
 // Page title box upper centre below nav status box [guide Fig 1-21;
 // E STS stream title centred x512 y48]. PROC window overlays the
 // previous page, whose title stays (Fig 5-88 FPL title); loading
 // page title PROC - <kind> LOADING (Fig 5-88/5-89).
 let title=eisFullActive()?"EIS - ENGINE":MFD_TITLES[page]||"MAP - NAVIGATION MAP";
 if(page==="PROC")title=S.proc.view==="window"?
  (MFD_TITLES[S.mfd.prevPage]||"MAP - NAVIGATION MAP"):
  "PROC - "+{APR:"APPROACH",ARR:"ARRIVAL",DEP:"DEPARTURE"}[S.proc.kind]+" LOADING";
 if(page==="FPL"&&S.awy&&S.awy.unit==="MFD")title="FPL - SELECT AIRWAY";
 if(page==="FPLCAT"&&S.mfd.catEdit)title="FPL - STORED FLIGHT PLAN";
 drawTopBar(c,"MFD",title);
 if(pageTabs())drawPageTabs(c,page);
 drawSoftkeys(c,mfdSoftLabels(),"MFD");
 dimScreen(c,S.backlight["MFD DSPL"]);
}
