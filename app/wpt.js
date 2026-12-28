"use strict";
// The WPT page group [guide 190-00498-08 p. 166-185]: a map with the waypoint
// in the middle, what is known of it on the right, and the cursor that goes
// through that. What the repo's data lacks (city, region) is dashed, as the
// unit dashes what it doesn't know [guide Fig 5-31]; nothing is made up.
const WPT_KIND={WPTINT:"FIX",WPTNDB:"NDB",WPTVOR:"VOR"};
const WPT_RANGE={WPTINT:15,WPTNDB:15,WPTVOR:17}; // 15 and 30 NM [guide Fig 5-39 to 5-43]
const WX0=597,WXT=604,wptNone=n=>"_".repeat(n); // the boxes' left edge, and their text's
const wptSt=()=>S.mfd.wpt??={f:"id",k:{},id:{}}; // the field the cursor is on, each page's range and waypoint
function wptSel(p=S.mfd.page){ const r=wptRows(p); return r[clamp(S.wptCursor,0,Math.max(r.length-1,0))]||null; }
const wptEntry=()=>S.wpe&&S.wpe.use==="WPT"?S.wpe:null;
const wptShown=()=>wptEntry()?wpeMatch():wptSel(); // while one is entered, the first that begins that way [guide p. 166]
function wptGo(id){ const i=wptRows(S.mfd.page).findIndex(w=>w.id===id); if(i>=0)S.wptCursor=i; return i>=0; }
// The page opens on the waypoint last looked at there, else on the one flown to, else on the nearest [I]
function wptOpen(p){ const w=wptSt(),r=wptRows(p),d=activeDest(),of=id=>r.findIndex(x=>x.id===id); w.f="id";
 let i=of(w.id[p]); if(i<0&&d)i=of(d.id); if(i<0)i=of((nearest(WPT_KIND[p])[0]||{}).id); S.wptCursor=Math.max(i,0); }
function wptLeave(){ const s=wptSel(); wptSt().id[S.mfd.page]=s&&s.id; if(wptEntry())S.wpe=null; }
// The fields the large knob goes through, top to bottom
function wptFields(){ const p=S.mfd.page; return["id",...p==="WPTINT"?[]:["fac"],...p==="WPTVOR"?["f0"]:[]]; }
const wptF=()=>{const F=wptFields(),f=wptSt().f;return F.includes(f)?f:F[0];};
const wptAt=f=>S.mfd.cursorOn&&!S.wpe&&!S.num&&wptF()===f;
function wptEdit(d,fac){ const s=wptSel(); wpeOpen("MFD",d,"WPT"); S.wpe.only=S.mfd.page==="WPTINT"; // no facility name to enter
 if(fac)Object.assign(S.wpe,{tab:null,fac:"",fpos:0,was:s&&s.id}); }
function wptKey(){ const f=wptF(); if(WPT_KIND[S.mfd.page]&&S.mfd.cursorOn&&!S.mfd.menu&&(f==="id"||f==="fac"))wptEdit(1,f==="fac"); } // typed on the keyboard
function wptTurn(d,outer){ const w=wptSt(),F=wptFields(),f=wptF();
 if(outer)w.f=F[clamp(F.indexOf(f)+Math.sign(d),0,F.length-1)];
 else if(f==="id"||f==="fac")wptEdit(d,f==="fac"); }
// ENT on the identifier entered; it stays under the cursor [guide p. 169]
function wptGot(w){ if(!w)return false; S.wpe=null; wptGo(w.id); recall(w.id); wptSt().f="id"; return true; }
// A frequency goes to standby, of the radio with the tuning box [guide p. 108-109]
function wptTune(f){ f=+f; if(!f)return; const nav=f<118; (nav?S.nav:S.com)[(nav?S.tuneNav||"NAV1":S.tuneCom||"COM1").endsWith("2")?1:0].s=f; }
function wptEnt(){ if(!S.mfd.cursorOn)return; const s=wptSel(); if(wptF()==="f0"&&s)wptTune(s.freq); }
function wptPush(){ const m=S.mfd; m.menu=null; S.num=S.wpe=null; m.cursorOn=!m.cursorOn; wptSt().f="id"; } // an unfinished entry is dropped [guide p. 169]
const wptK=()=>wptSt().k[S.mfd.page]??WPT_RANGE[S.mfd.page];
function wptZoom(d){ wptSt().k[S.mfd.page]=clamp(wptK()+d,0,RANGE_STEPS.length-1); }

// One value, its unit small: cyan, or black on cyan under the cursor
function wptVal(c,s,x,y,o={}){ const m=/^(.*[\d_])(NM|KM|FT|M)$/.exec(s),a=m?m[1]:s,wa=txtW(c,a,17),w=wa+(m?txtW(c,m[2],14):0),x0=o.r?x-w:x,col=o.on?C.blk:o.col||C.cyn;
 if(o.on)rect(c,x0-2,y-10,w+4,20,C.cyn); txt(c,a,x0,y,17,col); if(m)txt(c,m[2],x0+wa,y+1.5,14,col); return x0+w; }
const wptLL=(v,p,n,sp)=>{const s=dm(v,p,n,sp?2:3);return sp?s[0]+" "+s.slice(1):s;}; // "N 38°41.05'" [guide Fig 5-39]
function wptPos(c,s,y){ txt(c,s?wptLL(s.lat,"N","S",1):"_ __°__.__'",WXT,y,17,C.cyn);txt(c,s?wptLL(s.lon,"E","W"):"____°__.__'",WXT,y+19,17,C.cyn); }
function wptIdent(c,s,y,sx){ const e=wptEntry(); if(e)wpeText(c,e,s,WXT,y,17); else wptVal(c,s?s.id:wptNone(6),WXT,y,{on:wptAt("id")}); if(s&&s.lat!=null)drawMapSymbol(c,s,sx,y,.85); }
function wptFac(c,s,y){ const e=wptEntry(); if(e&&e.fac!=null)facText(c,e,s&&{...s,name:wptName(s)},WXT,y,25); else wptVal(c,s&&s.name?wptName(s).toUpperCase().slice(0,25):wptNone(20),WXT,y,{on:wptAt("fac")}); }
// The map never turns with the navigation map [guide p. 167]; its range is top to bottom, 1NM is the whole height [guide p. 142]
function wptMap(c,s,o={}){ const up=S.mfd.orient; S.mfd.orient="N-UP"; mapFocus=s||{};
 try{procMapPreview(c,o.x||0,o.y||0,o.w||588,o.h||686,o.legs||[s||S],o.legs?null:s||S,{k:wptK(),full:true,...o});}finally{S.mfd.orient=up;mapFocus=null;} }
const wptName=s=>["VOR","NDB"].includes(s.kind)?s.name.replace(/ (vortac|vor\/dme|vor|ndb|ndb\/dme|dme|tacan)$/i,""):s.name; // the FAA's names end in the type
function wptNear(c,title,y,n,s){ gbox(c,WX0,y,270,title==="NEAREST VOR"?104:74,title); wptVal(c,n?n.id:wptNone(4),WXT,y+23); if(n)drawMapSymbol(c,n,title==="NEAREST VOR"?671:702,y+23,.85);
 if(title==="NEAREST VOR"){txt(c,"RAD",WXT,y+54,14,C.w);wptVal(c,n?ang3(dispAngle(brgTo(n,s))):"___°",704,y+53,{r:1});txt(c,"DIS",WXT,y+84,14,C.w);wptVal(c,n?U.dis(n.dist):"___._NM",704,y+83,{r:1});} // the VOR's radial the intersection is on
 else{wptVal(c,n?ang3(dispAngle(n.brg)):"___°",654,y+53,{r:1});wptVal(c,n?U.dis(n.dist):"___._NM",744,y+53,{r:1});} }
function drawWpt(c){ const p=S.mfd.page,s=wptShown(),near=k=>s&&nearestOfKind(s,k);
 wptMap(c,s);
 if(p==="WPTINT"){ // [guide Fig 5-39]
  gbox(c,WX0,24,270,46,"INTERSECTION");wptIdent(c,s,48,729);
  gbox(c,WX0,94,270,105,"INFORMATION");txt(c,wptNone(9),WXT,117,17,C.cyn);wptPos(c,s,148);
  wptNear(c,"NEAREST VOR",222,near("VOR"),s); }
 else{ const vor=p==="WPTVOR"; // [guide Fig 5-41, 5-43]
  gbox(c,WX0,24,270,104,vor?"VOR":"NDB");wptIdent(c,s,48,729);if(vor&&s)txt(c,wptVorType(s),761,48,17,C.cyn);wptFac(c,s,78);txt(c,wptNone(20),WXT,108,17,C.cyn);
  gbox(c,WX0,152,270,123,"INFORMATION");txt(c,wptNone(vor?12:20),WXT,175,17,C.cyn);if(vor)txt(c,"___°_",762,175,17,C.cyn);txt(c,wptNone(9),WXT,205,17,C.cyn);wptPos(c,s,236);
  gbox(c,WX0,299,270,44,"FREQUENCY");wptVal(c,s&&s.freq?(+s.freq).toFixed(vor?2:1):vor?"___.__":"____._",WXT,322,{on:wptAt("f0")});
  wptNear(c,"NEAREST AIRPORT",367,near("APT")); }
 if(wptEntry()&&S.wpe.tab!=null)wpeList(c,S.wpe,WXT,60); }
const wptVorType=s=>({"VOR/DME":"VOR-DME"})[s.sub]||s.sub||"VOR"; // [guide Fig 5-43]
