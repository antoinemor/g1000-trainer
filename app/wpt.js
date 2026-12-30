"use strict";
// The WPT page group [guide 190-00498-08 p. 166-185]: a map with the waypoint
// in the middle, what is known of it on the right, and the cursor that goes
// through that. What the FAA's files don't say is dashed, as the unit dashes
// what it doesn't know [guide Fig 5-31]; nothing is made up.
const WPT_KIND={WPTAPT:"APT",WPTINT:"FIX",WPTNDB:"NDB",WPTVOR:"VOR",WPTUSR:"USER"};
const WPT_RANGE={WPTINT:15,WPTNDB:15,WPTVOR:17,WPTUSR:15}; // 15 and 30 NM [guide Fig 5-37 to 5-45]; an airport's depends on its runways: wptFit
const WX0=597,WXT=604,wptNone=n=>"_".repeat(n); // the boxes' left edge, and their text's
const WPT_PROC={DP:"DEP",STAR:"ARR",APR:"APR"}; // three of the Airport page's views
const wptSt=()=>S.mfd.wpt??={f:"id",k:{},id:{},v:"INFO-1",info:"INFO-1",rw:0,top:0,at:0}; // the field the cursor is on, each page's range and waypoint, the airport's view, runway, first frequency and first line
function wptSel(p=S.mfd.page){ const r=wptRows(p); return r[clamp(S.wptCursor,0,Math.max(r.length-1,0))]||null; }
const wptEntry=(use="WPT")=>S.wpe&&S.wpe.use===use?S.wpe:null;
const wptShown=()=>wptEntry("WPTNEW")?{id:S.wpe.text,name:"",kind:"USER",...S.wpe.at}:wptEntry()?wpeMatch():wptSel(); // while one is entered, the first that begins that way [guide p. 166]
function wptGo(id){ const i=wptRows(S.mfd.page).findIndex(w=>w.id===id); if(i>=0)S.wptCursor=i; Object.assign(wptSt(),{rw:0,top:0,at:0,ch:null}); return i>=0; }
// The active waypoint if it is an airport, else the destination, else, without a plan, where the airplane is [guide p. 167]
const wptDest=()=>[aprLoaded()&&wpt(aprLoaded().apt),...[...S.fpl].reverse().map(wpt)].find(w=>w&&w.kind==="APT");
function wptHome(){ const d=activeDest(); return d&&d.kind==="APT"?d:wptDest()||nearest("APT")[0]; }
// The page opens on the waypoint last looked at there, else on the one flown to, else on the nearest [I]
function wptOpen(p){ const w=wptSt(); w.back=null; const r=wptRows(p),d=activeDest(),of=id=>r.findIndex(x=>x.id===id); w.f="id";
 let i=of(w.id[p]); if(p==="WPTAPT"){const h=(wptHome()||{}).id;Object.assign(w,{v:"INFO-1",info:"INFO-1",rw:0,top:0,at:0,ch:null});if(h!==w.home)i=of(w.home=h);} // the one chosen stays until the airplane goes elsewhere [I]
 if(i<0&&d)i=of(d.id); if(i<0)i=of((nearest(WPT_KIND[p])[0]||{}).id); S.wptCursor=Math.max(i,0); }
function wptLeave(){ const s=wptSel(); wptSt().pick=wptSt().setup=null; wptSt().id[S.mfd.page]=s&&s.id; if(S.wpe&&/^WPT/.test(S.wpe.use))S.wpe=null; }
// The fields the large knob goes through, top to bottom; "p" is all of a procedure's, "s" a text to scroll
function wptFields(){ const p=S.mfd.page,w=wptSt(),n=(k,l)=>l.map((_,i)=>k+i); if(p==="WPTINT")return["id"]; if(p==="WPTUSR")return usrFields(); if(p!=="WPTAPT")return["id","fac","city",...p==="WPTVOR"?["f0"]:[]];
 const a=wptSel(),ch=S.mfd.chart; if(ch&&chartStrip())return["id","ch"]; return["id","fac","city",...ch?["ch"]:[],...!a?[]:w.v==="INFO-1"?["rwy",...n("f",wptFreqs(a))]:WPT_PROC[w.v]?procList(a.id,WPT_PROC[w.v]).length?["p"]:[]:["s"]]; }
const wptF=()=>{const F=wptFields(),f=wptSt().f;return F.includes(f)?f:F[0];};
const wptAt=f=>S.mfd.cursorOn&&!wptSt().setup&&!S.wpe&&!S.num&&wptF()===f;
const wptText=f=>f==="fac"||f==="city"; // entered as text, not as an identifier
function wptEdit(d,f){ const fac=wptText(f); const s=wptSel(); wpeOpen("MFD",d,"WPT"); S.wpe.only=["WPTINT","WPTUSR"].includes(S.mfd.page); // no facility name to enter
 if(fac)Object.assign(S.wpe,{tab:null,fac:"",fpos:0,was:s&&s.id,city:f==="city"}); }
function wptKey(){ const f=wptF(); if(!WPT_KIND[S.mfd.page]||!S.mfd.cursorOn||S.mfd.menu||S.fmsAsk||S.num)return; if(f==="id"||wptText(f))wptEdit(1,f); else if(/^r\d$/.test(f))usrEdit(f,1); } // typed on the keyboard
function wptTurn(d,outer){ const w=wptSt(),F=wptFields(),f=wptF(),s=Math.sign(d); if(w.setup)return chartSetupTurn(d,outer);
 if(w.pick){w.pick.at=clamp(w.pick.at+s,0,w.pick.items.length-1);return;}
 if(f==="p"&&wptProc(P=>wptPTurn(P,s,outer)))return;
 if(f==="s"&&wptScroll(s))return; // the text: either knob
 if(outer){ w.f=F[clamp(F.indexOf(f)+s,0,F.length-1)]; if(w.f==="p"&&f!=="p")wptProc(P=>{P.stage=1;P.shut=true;}); }
 else if(f==="id"||wptText(f))wptEdit(d,f);
 else if(f==="ch"){const l=chartList();if(l.length)w.pick={field:"ch",items:l.map(x=>[x.name,""]),at:l.indexOf(chartSel()),set:chartPut};} // the charts there are [guide p. 531]
 else if(f==="rwy")w.rw=clamp(w.rw+s,0,Math.max(wptRwys(wptSel()).length-1,0));
 else if(S.mfd.page==="WPTUSR")usrEdit(f,d); }
// ENT on the identifier entered; it stays under the cursor [guide p. 169]
function wptGot(w,e){ if(e.use!=="WPT"||!w&&S.mfd.page==="WPTUSR")return usrGot(w,e); if(!w)return false; S.wpe=null; wptGo(w.id); S.wptCursor=Math.max(wptRows(S.mfd.page).indexOf(w),0); recall(w.id); wptSt().f="id"; return true; }
// A frequency goes to standby, of the radio with the tuning box [guide p. 108-109]
function wptTune(f){ f=+f; if(!f)return; const nav=f<118; (nav?S.nav:S.com)[(nav?S.tuneNav||"NAV1":S.tuneCom||"COM1").endsWith("2")?1:0].s=f; }
// Opened from the weather map: ENT and the knob go through the text, the push goes back [guide p. 307-308]
const wptWxRead=()=>S.mfd.page==="WPTAPT"&&!S.mfd.cursorOn&&!S.mfd.chart&&wptSt().v==="WX"&&!!wptSt().back;
function wptEnt(){ if(wptWxRead())return wptScroll(1); const pk=wptSt().pick; if(pk){wptSt().pick=null;return pk.set(pk.items[pk.at][0]);} if(wptSt().setup)return chartSetupTurn(1,true); if(!S.mfd.cursorOn)return S.mfd.chart?false:wptBack(); const s=wptSel(),f=wptF(),w=wptSt(); if(!s)return; if(S.mfd.page==="WPTUSR")return usrEnt(s,f);
 if(f[0]==="f"&&f!=="fac"){ wptTune(S.mfd.page==="WPTAPT"?wptFreqs(s)[+f.slice(1)][1]:s.freq); const F=wptFields(); w.f=F[Math.min(F.indexOf(f)+1,F.length-1)]; } // and the cursor goes to the next one [guide p. 108]
 else if(f==="s")wptScroll(1); else if(f==="p")wptProc(P=>{if(P.stage<4)procEnt();P.shut=true;}); } // the next field, last the sequence [guide p. 237-243]
function wptPush(){ if(wptWxRead()&&!S.num&&!S.wpe)return wptBack(); const m=S.mfd,w=wptSt(); m.menu=null; m.tabsUntil=0; if(w.setup){w.setup=null;m.cursorOn=false;} else if(S.num||S.wpe||w.pick)S.num=S.wpe=w.pick=null; else{m.cursorOn=!m.cursorOn;w.f="id";} } // what is being entered is dropped, and nothing else [guide p. 122, I here]
const wptZoomKey=()=>S.mfd.page==="WPTAPT"&&!/INFO/.test(wptSt().v)?wptSt().v:S.mfd.page;
const wptK=()=>wptSt().k[wptZoomKey()]??WPT_RANGE[wptZoomKey()]; // none for a procedure, all of it is shown, nor for an airport until it is turned
function wptZoom(d){ wptSt().k[wptZoomKey()]=clamp((wptK()??wptSt().fit??18)+d,0,RANGE_STEPS.length-1); }

// A procedure is looked at with the fields and lists of the loading page, but with a choice of
// its own: what the pilot is loading there, or has loaded, stays as it is [guide p. 237-243]
function wptProc(fn,a=wptSel()){ const w=wptSt(),P=S.proc,kind=WPT_PROC[w.v],was={},apt=S.procAirport,cur=S.procCursor,num=S.num;
 if(!w.p||w.p.kind!==kind||w.p.apt!==a.id){w.p={apt:a.id,kind,view:"load",stage:1,idx:0,trans:0,rwy:0,mf:0,shut:true,into:null,chan:null};w.at=0;}
 const keys=Object.keys(w.p).filter(k=>k!=="apt"),mine=w.p; for(const k of keys){was[k]=P[k];P[k]=mine[k];} S.procAirport=a.id; S.fmsUnit="MFD";
 try{return fn(P);}finally{ for(const k of keys){mine[k]=P[k];P[k]=was[k];} S.procAirport=apt;S.procCursor=cur;
  if(S.num&&S.num!==num){const set=S.num.set;S.num.set=v=>wptProc(()=>set(v));} } } // the minimums, entered digit by digit
function wptClr(){ const w=wptSt(),p=w.p; if(w.setup){w.setup=null;S.mfd.cursorOn=false;return true;} if(w.pick){w.pick=null;return true;} if(S.mfd.page==="WPTUSR"&&S.mfd.cursorOn&&/^(id|u\d+)$/.test(wptF())&&wptSel()){usrDo("DELETE");return true;} if(!S.mfd.cursorOn)return wptBack(); if(wptF()!=="p"||!p||p.shut)return false; p.shut=true; return true; } // closes the open list; on a user waypoint it is DELETE [guide p. 185]
function wptPTurn(P,d,outer){ const w=wptSt();
 if(procChoices()){procTurn(d);w.at=0;return true;} // either knob in an open list
 if(outer){ if(P.stage===4&&d>0)return true; procNextField(d); if(P.stage)return true; P.stage=1; return false; } // above the procedure: the airport
 if(P.stage===4)w.at=clamp(w.at+d,0,Math.max((w.seq||0)-1,0)); else{P.shut=false;if(!procChoices())procTurn(d);} return true; }

// One value, its unit small: cyan, or black on cyan under the cursor
function wptVal(c,s,x,y,o={}){ const m=/^(.*[\d_])(NM|KM|FT|M)$/.exec(s),a=m?m[1]:s,wa=txtW(c,a,17),w=wa+(m?txtW(c,m[2],14):0),x0=o.r?x-w:x,col=o.on?C.blk:o.col||C.cyn;
 if(o.on)rect(c,x0-2,y-10,w+4,20,C.cyn); txt(c,a,x0,y,17,col); if(m)txt(c,m[2],x0+wa,y+1.5,14,col); return x0+w; }
const wptLL=(v,p,n,sp)=>{const s=dm(v,p,n,sp?2:3);return sp?s[0]+" "+s.slice(1):s;}; // "N 38°41.05'" [guide Fig 5-39]
function wptPos(c,s,y){ txt(c,s?wptLL(s.lat,"N","S",1):"_ __°__.__'",WXT,y,17,C.cyn);txt(c,s?wptLL(s.lon,"E","W"):"____°__.__'",WXT,y+19,17,C.cyn); }
function wptIdent(c,s,y,sx,x=WXT){ const e=wptEntry(),n=wptEntry("WPTNEW")||wptEntry("WPTREN"); if(e||n)wpeText(c,e||n,e&&s,x,y,17); else wptVal(c,s?s.id:wptNone(6),x,y,{on:wptAt("id")}); if(sx!=null&&s&&s.lat!=null)drawMapSymbol(c,s,sx,y,.85); }
function wptFac(c,s,y,x=WXT){ const e=wptEntry(); if(e&&e.fac!=null&&!e.city)facText(c,e,s&&{...s,name:wptName(s)},x,y,25); else wptVal(c,s&&s.name?wptName(s).toUpperCase().slice(0,25):wptNone(20),x,y,{on:wptAt("fac")}); }
function wptCity(c,s,y,x=WXT){ const e=wptEntry(); if(e&&e.city)cityText(c,e,s,x,y,25); else wptVal(c,s&&s.city||wptNone(20),x,y,{on:wptAt("city")}); }
// The region, and the hours from UTC: all that is loaded here is in the northeast and on Eastern Time, standard as in Fig 5-33 [Fig 5-32 has a NE USA; its limits are I]
const wptNE=s=>s&&s.lat>37.7&&s.lat<45&&s.lon>-81&&s.lon<-69,wptRegion=s=>wptNE(s)?"NE USA":wptNone(9),wptUtc=s=>"UTC"+(wptNE(s)?"-5":wptNone(2));
const wptFuel=s=>[["AVGAS",/100/],["JET",/(^|,)(A|J)/],["MOGAS",/MOGAS/]].filter(([,r])=>r.test(s.fuel||"")).map(x=>x[0]).join(", "); // "AVGAS" [Fig 5-33], the others [I]
// An airport's map never turns with the Navigation Map [guide p. 167], the others do [p. 141]; its range is top to bottom, 1NM is the whole height [guide p. 142]
// The range of a map in a window is what its height covers [guide Fig 5-31]
function wptMap(c,s,o={}){ const up=S.mfd.orient,f=o.fit; if(S.mfd.page==="WPTAPT")S.mfd.orient="N-UP"; mapFocus=s||{};
 try{wptSt().fit=procMapPreview(c,o.x||0,o.y||0,o.w||588,o.h||686,o.legs||[s||S],o.legs?null:f?f.at:s||S,{k:wptK()??(f?f.k:o.legs?undefined:8),...o});}finally{S.mfd.orient=up;mapFocus=null;} }
const wptName=s=>["VOR","NDB"].includes(s.kind)?s.name.replace(/ (vortac|vor\/dme|vor|ndb|ndb\/dme|dme|tacan)$/i,""):s.name; // the FAA's names end in the type
function wptNear(c,title,y,n,s){ gbox(c,WX0,y,270,title==="NEAREST VOR"?104:74,title); wptVal(c,n?n.id:wptNone(4),WXT,y+23); if(n)drawMapSymbol(c,n,title==="NEAREST VOR"?671:702,y+23,.85);
 if(title==="NEAREST VOR"){txt(c,"RAD",WXT,y+54,14,C.w);wptVal(c,n?navAng((brgTo(n,s))):"___°",704,y+53,{r:1});txt(c,"DIS",WXT,y+84,14,C.w);wptVal(c,n?U.dis(n.dist):"___._NM",704,y+83,{r:1});} // the VOR's radial the intersection is on
 else{wptVal(c,n?navAng((n.brg)):"___°",654,y+53,{r:1});wptVal(c,n?U.dis(n.dist):"___._NM",744,y+53,{r:1});} }
// Runways, the longest first: the numbers, size, surface, lights and ends [tools/fetch_faa_data.py]. Surfaces
// as in guide p. 168; of two, the first. The other words are the directory's [Fig 5-34]
const RW_TOP={ASPH:["HARD","asphalt"],CONC:["HARD","concrete"],PEM:["HARD","asphalt"],TURF:["TURF","turf"],GRVL:["GRAVEL","gravel"],GRAVEL:["GRAVEL","gravel"],DIRT:["DIRT","dirt"],TRTD:["SEALED","treated"],SAND:["SOFT","sand"],WATER:["WATER","water"]};
function wptRwys(a){ const m=/^(\S+)\s+(\d+)FT/.exec(a.rwy||""),L=a.rwys||(m?[[m[1],+m[2]]]:[]);
 return L.map(([id,len,wid,top,light,p,q])=>({n:id.split("/"),len,wid,top:RW_TOP[(top||"").split("-")[0]]||["UNKNOWN",""],light:light||"UNKNOWN",e:[p,q]})); }
// Named as in guide Table 5-5, which has no CTAF: a UNICOM frequency, MULTICOM, or OTHER [AIM Table 4-1-1, 4-1-2]
const FREQ_NAMES={"D-ATIS":"ATIS","CLNC DEL":"CLEARANCE","Apch/Dep":"APPROACH",Emergency:"OTHER"},UNICOMS=[122.7,122.725,122.8,122.95,122.975,123,123.05,123.075];
function wptFreqs(a){ const out=[],put=(n,f)=>{f=+f;if(f&&!out.some(x=>x[1]===f&&(x[0]===n||n==="OTHER")))out.push([n,f]);},l=a.freqs||(a.freq?[[a.towered?"Tower":"CTAF",a.freq]]:[]);
 for(const[n,f]of l)if(n!=="CTAF")put(FREQ_NAMES[n]||n.toUpperCase(),f);
 for(const[n,f]of l)if(n==="CTAF"&&!out.some(x=>x[1]===+f))put(+f===122.9?"MULTICOM":UNICOMS.includes(+f)?"UNICOM":"OTHER",f);
 for(const p of procList(a.id,"APR"))if(p.freq&&/^[IL]/.test(p.cifp||""))put(p.cifp[0]==="I"?"ILS":"LOC",p.freq);
 return out; }
const wptFreq=f=>f.toFixed(f<118?2:3);
// An airport's map holds all of its runways, in the middle, in the first range that leaves a margin. The guide has no words
// for it; Fig 4-11, 5-33 and 5-34 (1 NM) and 6-80 (1.5 NM) all do so, and none is closer than 1 NM [I]
function wptFit(a,w=588,h=686){ const e=a?wptRwys(a).flatMap(r=>r.e).filter(Boolean):[]; if(e.length<2)return null;
 const[lat,lat2,lon,lon2]=[0,1].flatMap(i=>[Math.min(...e.map(p=>p[i])),Math.max(...e.map(p=>p[i]))]),at={lat:(lat+lat2)/2,lon:(lon+lon2)/2},H=(lat2-lat)*60,W=(lon2-lon)*60*Math.cos(at.lat*Math.PI/180),k=RANGE_STEPS.findIndex((r,i)=>i>=8&&H/r<=.9&&W*h/r<=.9*w);
 return{at,k:k<0?RANGE_STEPS.length-1:k}; }
if(typeof globalThis!=="undefined")globalThis.wptFitTest={wptFit,wptRwys,wptGo};
// Runways under the symbols: white, a dashed line in the middle, their names at the ends [guide Fig 5-33]
// Not where the airport's own map has them (drawAirportMaps)
function wptRunways(a){ const l=a?wptRwys(a).filter(x=>x.e[0]&&x.e[1]):[],own=sc=>mapDecl()>2||!mapItemVisible(mapCfg().aviation.safeTaxi,686/sc); return l.length?{under:(cx,cy,sc)=>own(sc)&&l.forEach(x=>{const[p,q]=x.e.map(e=>proj({lat:e[0],lon:e[1]},cx,cy,sc,rotForOrient())),w=Math.max((x.wid||75)/6076*sc,2);LN(c0,...p,...q,C.w,w);
   if(w>4){c0.setLineDash([6,4]);LN(c0,...p,...q,C.blk,1);c0.setLineDash([]);}}),
  over:(cx,cy,sc)=>{if(sc>130&&own(sc))l.forEach(x=>{const P=x.e.map(e=>proj({lat:e[0],lon:e[1]},cx,cy,sc,rotForOrient()));P.forEach((p,i)=>{const q=P[1-i],d=Math.hypot(p[0]-q[0],p[1]-q[1])||1,X=p[0]+(p[0]-q[0])/d*14,Y=p[1]+(p[1]-q[1])/d*12,w=txtW(c0,x.n[i],14)+6;rect(c0,X-w/2,Y-7,w,14,C.w,C.blk);txt(c0,x.n[i],X,Y,14,C.blk,"c");});});}}:{}; }
// The Airport Directory's text: what there is of it here, a white label and cyan values [guide Fig 5-34]
function wptDirText(a){ const F={},out=[],add=(l,t)=>{if(t)out.push([l,t]);};
 for(const[n,f]of wptFreqs(a))(F[n]||=[]).push(wptFreq(f));
 add("Airport: ",[a.id,(a.site||"").replace(/\.$/,""),a.name,a.city].filter(Boolean).join(", "));
 add("Location: ",a.sect&&a.sect+" sectional, variation "+a.var); add("Hours: ",a.bcn&&a.bcn!=="SEE RMK"&&"beacon "+a.bcn);
 add("Pattern Altitudes: ",typeof a.tpa==="number"?a.tpa+" FT AGL":(a.tpa||"").replace(/^TPA:? /,""));
 add("Runways: ",wptRwys(a).map(x=>x.n.join("-")+" "+x.len+(x.wid?" x "+x.wid:"")+(x.top[1]?", "+x.top[1]:"")).join("; "));
 add("Lights: ",a.lgts); add("Fuel: ",a.fuel&&a.fuel.replace(/,/g,", "));
 add("Frequencies: ",Object.entries(F).map(([n,l])=>n+" "+l.join(" ")).join("; "));
 add("FSS: ",a.fss&&a.fss[0]&&a.fss[0]+" "+a.fss[1]);
 add("Approaches: ",procList(a.id,"APR").map(p=>aprShort(p,procService(p)).replace("GPS"," GPS")).join("; "));
 add("NAVAIDS: ",WPTS.filter(v=>v.kind==="VOR"&&distNm(v,a)<40).map(v=>[distNm(v,a),v]).sort((x,y)=>x[0]-y[0]).slice(0,4).map(([d,v])=>wptVorType(v)+" "+v.id+" "+(+v.freq).toFixed(2)+" "+navAng((brgTo(v,a)))+" "+U.dis(d)).join("; ")); // the nearest four [I]
 return out; }
function wptDirLines(a){ const L=[]; for(const[l,t]of a?wptDirText(a):[]){ if(L.length)L.push(null); let line=[l,""],n=l.length; // 43 letters to a line
  for(const w of t.split(" ")){ if(n+w.length>43){L.push(line);line=["",""];n=0;} line[1]+=w+" ";n+=w.length+1; } L.push(line); } return L; }
function drawWptDir(c,s,o){ wptAptBox(c,s,8,27,425,104); wptMap(c,s,{y:142,w:433,h:544,...o});
 const L=wptDirLines(s),top=wptSt().at; gbox(c,445,27,422,628,"AIRPORT DIRECTORY"); // [guide p. 168-169]
 L.slice(top,top+31).forEach((l,i)=>{if(l){txt(c,l[0],454,51+19.2*i,14,C.w);txt(c,l[1],454+txtW(c,l[0],14),51+19.2*i,14,C.cyn);}}); winScroll(c,47,635,top,31,L.length,856); }
// Down or up a line of the text; false at its top, where the cursor goes back up. On the weather page the METAR first, then the TAF [guide p. 344]
function wptScroll(d){ const w=wptSt(),a=wptSel(),wx=w.v==="WX",[n,m]=wx?wptWxLines(a).map(l=>Math.max(l.length-wptWxVis(),0)):[Math.max(wptDirLines(a).length-31,0),0],at=w.at; if(d<0&&!at)return false; w.at=clamp(at+d,0,n+m); return true; }
// METAR: in words, then as it was sent; TAF: only as sent [guide p. 343, Fig 6-80]. The words after the clouds are [I]
const WX_WORDS={MI:"SHALLOW",PR:"PARTIAL",BC:"PATCHES",DR:"LOW DRIFTING",BL:"BLOWING",SH:"SHOWERS",TS:"THUNDERSTORM",FZ:"FREEZING",DZ:"DRIZZLE",RA:"RAIN",SN:"SNOW",SG:"SNOW GRAINS",IC:"ICE CRYSTALS",PL:"ICE PELLETS",GR:"HAIL",GS:"SMALL HAIL",UP:"UNKNOWN PRECIPITATION",BR:"MIST",FG:"FOG",FU:"SMOKE",VA:"VOLCANIC ASH",DU:"DUST",SA:"SAND",HZ:"HAZE",PY:"SPRAY",PO:"DUST WHIRLS",SQ:"SQUALLS",FC:"FUNNEL CLOUD",SS:"SANDSTORM",DS:"DUSTSTORM",VC:"IN VICINITY"};
const WX_COVER={FEW:"FEW",SCT:"SCATTERED",BKN:"BROKEN",OVC:"OVERCAST",VV:"VERTICAL VISIBILITY",SKC:"CLEAR",CLR:"CLEAR",NSC:"CLEAR"};
// Expired products are removed [guide p. 291]
function wptWxLines(a){ const m=a&&wxMetar(a.id),taf=a&&!wxExpired("TAF")&&WX.tafs[a.id],L=[],T=[]; if(a&&!taf)wxTafAsk(a.id); if(m){ const age=Math.floor(m.at!=null?(Date.now()-m.at)/60000:wxAgeMin("METAR")),two=n=>String(n).padStart(2,"0"),vis=(/ ((?:\d+ )?[MP]?\d+(?:\/\d+)?)SM\b/.exec(m.raw)||[])[1],codes=m.wx.filter(x=>/^[+-]?([A-Z]{2})+$/.test(x)&&x.replace(/^[+-]/,"").match(/../g).every(t=>WX_WORDS[t]));
  L.push("TIME: "+(m.time?m.time.slice(2):"____Z")+"     AGE: "+two(Math.floor(age/60))+":"+two(age%60));
  if(m.wspd!=null){L.push("WIND DIRECTION: "+(m.wspd?m.wdir==null?"VARIABLE":ang3(m.wdir).replace("°",""):"CALM"),"WIND SPEED: "+m.wspd+"KT");if(m.wgust)L.push("WIND GUST: "+m.wgust+"KT");}
  if(vis)L.push("VISIBILITY: "+vis+"SM");
  if(codes.length)L.push("WEATHER:",...codes.flatMap(x=>[...(x[0]==="-"?["  LIGHT"]:x[0]==="+"?["  HEAVY"]:[]),...x.replace(/^[+-]/,"").match(/../g).map(t=>"  "+WX_WORDS[t])]));
  if(m.clouds.length)L.push("CLOUDS:",...m.clouds.map(q=>"  "+(q.base<99999?q.base+"FT ":"")+WX_COVER[q.cover]));
  if(m.temp!=null)L.push("TEMPERATURE: "+m.temp+"°C","DEWPOINT: "+m.dewp+"°C"); if(m.altim)L.push("ALTIMETER: "+m.altim.toFixed(2)+"IN");
  L.push("",...wrapLines(m.raw,24)); }
 if(taf)taf.replace(/\s+(?=(FM\d{4}|TEMPO|BECMG|PROB\d))/g,"\n").split("\n").forEach((g,i)=>T.push(...i?[""]:[],...wrapLines(g,24)));
 return [m?L:["NONE"],taf?T:["NONE"]]; }
const wptWxVis=()=>S.mfd.chart?5:10; // lines to a window, beside a chart they are smaller [guide Fig 8-61]
function drawWptWx(c,s){ const w=wptSt(),V=wptWxVis(),ch=S.mfd.chart,[M,T]=wptWxLines(s),n=Math.max(M.length-V,0),on=wptAt("s");
 if(!ch)wptAptBox(c,s,WX0,24,270,104);
 [["METAR",M,ch?221:152,Math.min(w.at,n)],["TAF",T,ch?379:400,Math.max(w.at-n,0)]].forEach(([t,l,y,top],i)=>{ gbox(c,WX0,y,270,ch?134:224,t); if(!s)return;
  const sent=i?0:l.indexOf(""); // in the words, units are small
  l.slice(top,top+V).forEach((x,k)=>{const lit=on&&!k&&!i===w.at<=n,yy=y+26+19*k,s=x.trimStart(),col=lit?C.blk:C.cyn,parts=top+k<sent?s.split(/(?<=\d)(FT|KT|IN)(?= |$)/):[s];let px=WXT+(x.startsWith("  ")?16:0);
   if(lit)rect(c,px-2,yy-10,parts.reduce((t,p,j)=>t+txtW(c,p,j%2?14:17),4),20,C.cyn);parts.forEach((p,j)=>{const z=j%2?14:17;txt(c,p,px,yy+(j%2?1.5:0),z,col);px+=txtW(c,p,z);});}); winScroll(c,y+22,y+(ch?116:206),top,V,l.length,861); }); }
let c0=null; // the canvas the runways are drawn on
function wptAptBox(c,s,x,y,w,h){ gbox(c,x,y,w,h,"AIRPORT"); if(s)txt(c,s.rstr?"PRIVATE":"PUBLIC",x+164,y+24,17,C.cyn); wptIdent(c,s,y+24,x+132,x+7); wptFac(c,s,y+54,x+7); wptCity(c,s,y+84,x+7); }
function drawWptApt(c){ const w=wptSt(),s=wptShown(); c0=c; if(S.mfd.chart)return drawChart(c,s);
 if(WPT_PROC[w.v]&&s)return wptProc(()=>drawPROC(c,{s,on:wptAt("p")}),s);
 const metar=s&&wxMetar(s.id),ru=wptRunways(s),flag=metar?{over:(cx,cy,sc)=>{if(ru.over)ru.over(cx,cy,sc);const[x,y]=proj(s,cx,cy,sc,rotForOrient());drawWptFlag(c,x,y,metar.cat);}}:{},id=s&&s.id;
 if(w.kFor!==id){delete w.k.WPTAPT;w.kFor=id;} // the range turned was the other airport's [I]
 if(w.v==="INFO-2")return drawWptDir(c,s,{...ru,...flag,fit:wptFit(s,433,544)});
 wptMap(c,s,{...ru,...flag,fit:wptFit(s)});
 if(w.v==="WX"){drawWxAges(c,["METAR"],587,28);return drawWptWx(c,s,metar);} // [guide Fig 5-34]
 wptAptBox(c,s,WX0,24,270,216); txt(c,wptRegion(s),WXT,138,17,C.cyn); wptVal(c,(s&&s.elev!=null?s.elev:"____")+"FT",837,138,{r:1}); wptPos(c,s,168);
 if(s)txt(c,wptFuel(s),840,168,17,C.cyn,"r");
 txt(c,wptUtc(s),WXT,220,17,C.cyn);
 drawWptRwy(c,s,264); drawWptFreqs(c,s,422,225); }
function drawWptRwy(c,s,y){ const w=wptSt(),R=s?wptRwys(s):[],i=clamp(w.rw,0,Math.max(R.length-1,0)),r=R[i]; gbox(c,WX0,y,270,135,"RUNWAYS"); // [guide p. 168]
 const n=r?r.n.join("-"):"___-___",x=619,e=wptVal(c,n,x,y+25,{on:wptAt("rwy")}),tip=(a,b,more)=>poly(c,[[a,y+25],[b,y+18.5],[b,y+31.5]],more?C.grn:"#505050"); tip(604,611,i>0); tip(e+11,e+4,i<R.length-1);
 wptVal(c,(r&&r.len||"____")+"FT",x,y+56);txt(c,"x",702,y+56,17,C.cyn,"c");wptVal(c,(r&&r.wid||"___")+"FT",730,y+56);txt(c,r&&r.top[1]?r.top[0]+" SURFACE":"UNKNOWN",x,y+87,17,C.cyn);txt(c,r?r.light:"UNKNOWN",x,y+118,17,C.cyn); }
function drawWptFreqs(c,s,y0,h){ const w=wptSt(),n=Math.floor((h-14)/30),F=s?wptFreqs(s):[],f=wptF(),at=f[0]==="f"&&f!=="fac"?+f.slice(1):0,top=w.top=clamp(w.top,Math.max(at-n+1,0),at); gbox(c,WX0,y0,270,h,"FREQUENCIES"); // [guide p. 170]
 F.slice(top,top+n).forEach(([k,q],j)=>{const y=y0+24+30*j;txt(c,k,WXT,y,17,C.cyn);wptVal(c,wptFreq(q),852,y,{r:1,on:wptAt("f"+(top+j))});if(/^A(TIS|SOS|WOS)$/.test(k))txt(c,"RX",844-txtW(c,wptFreq(q),17),y+1.5,14,C.cyn,"r");}); if(s&&!F.length)txt(c,"NONE",WXT,y0+24,17,C.cyn);
 winScroll(c,y0+21,y0+h-19,top,n,F.length,858); }
function drawWpt(c){ if(S.mfd.page==="WPTAPT"){drawWptApt(c);if(wptSt().setup)drawChartSetup(c);} else if(S.mfd.page==="WPTUSR")drawWptUsr(c); else drawWptNav(c); if(S.wpe&&/^WPT/.test(S.wpe.use)&&S.wpe.tab!=null)wpeList(c,S.wpe,S.mfd.chart&&chartStrip()?72:S.mfd.page==="WPTAPT"&&wptSt().v==="INFO-2"?16:WXT,S.mfd.chart&&chartStrip()?34:wptEntry("WPTREF")?275:60); }
function drawWptNav(c){ const p=S.mfd.page,s=wptShown(),near=k=>s&&nearestOfKind(s,k);
 wptMap(c,s);
 if(p==="WPTINT"){ // [guide Fig 5-39]
  gbox(c,WX0,24,270,46,"INTERSECTION");wptIdent(c,s,48,729);
  gbox(c,WX0,94,270,105,"INFORMATION");txt(c,wptRegion(s),WXT,117,17,C.cyn);wptPos(c,s,148);
  wptNear(c,"NEAREST VOR",222,near("VOR"),s); }
 else{ const vor=p==="WPTVOR"; // [guide Fig 5-41, 5-43]
  gbox(c,WX0,24,270,104,vor?"VOR":"NDB");wptIdent(c,s,48,729);if(vor&&s)txt(c,wptVorType(s),761,48,17,C.cyn);wptFac(c,s,78);wptCity(c,s,108);
  gbox(c,WX0,152,270,123,"INFORMATION");txt(c,wptClass(s,vor),WXT,175,17,C.cyn);if(vor)txt(c,s&&s.var?s.var.slice(0,-1)+"°"+s.var.slice(-1):"___°_",762,175,17,C.cyn);txt(c,wptRegion(s),WXT,205,17,C.cyn);wptPos(c,s,236);
  gbox(c,WX0,299,270,44,"FREQUENCY");wptVal(c,s&&s.freq?(+s.freq).toFixed(vor?2:1):vor?"___.__":"____._",WXT,322,{on:wptAt("f0")});
  wptNear(c,"NEAREST AIRPORT",367,near("APT")); } }
// "LOW ALTITUDE", "COMPASS LOCATOR (LOM)" [guide Fig 5-41, 5-43]; HIGH ALTITUDE and TERMINAL are [I], what it calls another NDB isn't known [U]
const wptClass=(s,vor)=>vor?{L:"LOW ALTITUDE",H:"HIGH ALTITUDE",T:"TERMINAL"}[(s&&s.cls||"").slice(-1)]||wptNone(12):s&&/LOM/.test(s.cls)?"COMPASS LOCATOR (LOM)":wptNone(20);
const wptVorType=s=>({"VOR/DME":"VOR-DME"})[s.sub]||s.sub||"VOR"; // [guide Fig 5-43]
// INFO turns between the airport and its directory, or comes back to the one shown last; the others are views of their own [guide p. 168-169]
function wptView(lb){ const w=wptSt(); if(/INFO/.test(lb))w.v=w.info=/INFO/.test(w.v)?w.v==="INFO-1"?"INFO-2":"INFO-1":w.info; else w.v=lb; Object.assign(w,{f:"id",at:0}); S.wpe=S.num=null; }
// The page's menu: the views but the one shown, and the chart [guide Fig 8-22, 8-65, 8-66]; there are no NOTAMs here
const WPT_MENU=["View Destination Airport","Show Info Page","Show Departure Page","Show Arrival Page","Show Approach Page","Show Weather Page","View NOTAMs","Chart Mode","Chart Setup","Go Back To Previous Page"],WPT_VIEWS=["","INFO-1","DP","STAR","APR","WX"];
const wptMenu=()=>WPT_MENU.filter((_,i)=>WPT_VIEWS[i]!==(/INFO/.test(wptSt().v)?"INFO-1":wptSt().v)).map(t=>t==="Chart Mode"?t+(S.mfd.chart?" Off":" On"):t);
function wptMenuDo(it){ const i=WPT_MENU.indexOf(it.replace(/ O(n|ff)$/,"")); if(i<0)return false; S.mfd.cursorOn=false;
 if(!i)wptGo((wptDest()||{}).id); else if(WPT_VIEWS[i])onSoftkey("MFD",mfdSoftLabels().indexOf(i===1?wptSt().info:WPT_VIEWS[i])); else if(i===7)chartShow(!S.mfd.chart); else if(i===8){wptSt().setup={f:0};S.mfd.cursorOn=true;} else if(i===9&&!wptBack())setMfdPage(S.mfd.prevPage!=="WPTAPT"&&S.mfd.prevPage||"NAVMAP"); return true; }
const wptMenuDim=()=>{const a=wptSel(),no=v=>!a||!procList(a.id,WPT_PROC[v]).length&&!chartList(v).length;return WPT_MENU.filter((t,i)=>!i?!wptDest():WPT_PROC[WPT_VIEWS[i]]?no(WPT_VIEWS[i]):t==="View NOTAMs");};
const wptMine=()=>!!WPT_KIND[S.mfd.page];

// ENT with the map pointer out: the page of what it is on, on the weather map an airport's weather, or a new user
// waypoint there. GO BACK, CLR or ENT returns to the map as it was [guide Fig 5-11, p. 146, 180-183, 6-80]
function wptFromMap(open){ const m=S.mfd; if(!ptrOn()||m.menu||S.dtoWin)return false; const{at,on:o}=ptrSpot(),on=open||o&&o.kind==="CITY"?null:o,wx=m.page==="WX",back={page:m.page,set:{ptr:[...m.ptr],panX:m.panX,panY:m.panY,cursorOn:m.cursorOn,fplPtr:m.fplPtr,pagePtr:m.pagePtr}};
 const p=on?Object.keys(WPT_KIND).find(k=>WPT_KIND[k]===on.kind):"WPTUSR"; if(!p)return false; setMfdPage(p); wptSt().back=back;
 if(on){wptGo(on.id);if(wx&&p==="WPTAPT")wptSt().v="WX";} else usrName("WPTNEW",usrFree(),at); return true; }
function wptBack(){ const b=wptSt().back; if(!b)return false; setMfdPage(b.page); Object.assign(S.mfd,b.set); return true; }

// --- User waypoints [guide p. 180-185]. `name` is the comment, as on the other pages that list them;
// `ut` how it is defined, `refs` by what: a radial and a distance from one waypoint, or radials
// of two. One made elsewhere has none, and is shown from the nearest VOR [I].
const USR_MAX=1000,USR_TYPES=["RAD/RAD","RAD/DIS","LAT/LON"];
const usrVors=w=>WPTS.filter(v=>v.kind==="VOR"&&v.sub!=="DME").map(v=>[distNm(v,w),v.id]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const usrFrom=(w,id)=>{const v=wpt(id);return{id,rad:v?+brgTo(v,w).toFixed(1)%360:0,dis:v?+distNm(v,w).toFixed(1):0};};
const usrDef=w=>w.ut?w:{...w,ut:"RAD/DIS",refs:usrVors(w).slice(0,1).map(id=>usrFrom(w,id))};
const usrOwn=()=>{const w=wptSel();if(w&&!w.ut)Object.assign(w,usrDef(w));return w;}; // about to be changed
// "RBA211 / 152" [guide Fig 5-45]; of two radials, and of a position [I]
function usrAuto(w){ const[a,b]=w.refs||[],n=r=>r.id+ang3(r.rad).replace("°",""),two=(v,k)=>String(Math.floor(Math.abs(v))).padStart(k,"0")+String(Math.floor(Math.abs(v)%1*60)).padStart(2,"0");
 return w.ut==="LAT/LON"||!a?(w.lat<0?"S":"N")+two(w.lat,2)+" / "+(w.lon<0?"W":"E")+two(w.lon,3):w.ut==="RAD/RAD"&&b?n(a)+" / "+n(b):n(a)+" / "+Math.round(a.dis); }
// Those made here are kept for the next time, but for the temporary ones [guide p. 184]
function usrKeep(){ try{ if(typeof localStorage!=="undefined")localStorage.setItem("g1000usr",JSON.stringify(WPTS.filter(w=>w.kind==="USER"&&w.ut&&!w.temp))); }catch(e){} }
try{ if(typeof localStorage!=="undefined")for(const w of JSON.parse(localStorage.getItem("g1000usr")||"[]"))if(w&&w.id&&w.kind==="USER"&&isFinite(w.lat)&&isFinite(w.lon)){const was=wpt(w.id);if(!was)WPTS.push(w);else if(was.kind==="USER")Object.assign(was,w);} }catch(e){}
function usrMoved(w){ if(!w.own)w.name=usrAuto(w); usrKeep(); }
function usrAdd(id,at){ const w={id,name:"",kind:"USER",freq:null,lat:at.lat,lon:at.lon,temp:!!S.mfd.usrTemp}; Object.assign(w,usrDef(w)); WPTS.push(w); usrMoved(w); wptGo(id); recall(id); return w; }
const usrFree=()=>{let n=0;const id=()=>"USR"+String(n).padStart(3,"0");while(wpt(id()))n++;return id();};
const usrRows=()=>wptRows("WPTUSR"),usrTarget=()=>{const f=wptF();return/^u\d/.test(f)&&S.mfd.cursorOn?usrRows()[+f.slice(1)]:wptSel();}; // the one highlighted in the list, else the one shown
const usrBusy=w=>S.fpl.includes(w.id)||S.directTo===w.id||S.mfd.catalog.some(p=>p&&p.legs.includes(w.id));
function usrFields(){ const w=wptSel(); if(!w)return["id"]; const t=usrDef(w).ut; return["id","temp","type","cmt",...t==="LAT/LON"?["lat","lon"]:t==="RAD/RAD"?["r0","a0","r1","a1"]:["r0","a0","d0"],...wptSt().hide?[]:usrRows().map((_,i)=>"u"+i)]; }
const usrNext=()=>{const F=usrFields(),i=F.indexOf(wptSt().f),n=F[i+1];if(n&&n[0]!=="u")wptSt().f=n;}; // ENT goes on, but not into the list
// The name is entered over a default one, the first place turned or typed clears it [I]
function usrName(use,text,at){ if(use==="WPTNEW"&&usrRows().length>=USR_MAX)return fmsNote("The user waypoint list is full."); // words [U]
 S.wpe=S.num=null; S.mfd.cursorOn=true; S.wpe={unit:"MFD",use,text,pos:0,tab:null,row:-1,only:true,fresh:true,at}; }
function usrEdit(f,d){ const w=usrOwn(),i=+f[1],R=w&&w.refs&&w.refs[i],open=(key,tpl,text,set)=>numOpen("MFD",key,tpl,text,set); if(!w)return;
 const three=v=>v.toFixed(1).padStart(5,"0"),turned=(v,k)=>{R[k]=v;return usrPlace(w);};
 if(f==="type")wptSt().pick={field:"type",items:USR_TYPES.map(t=>[t,""]),at:USR_TYPES.indexOf(w.ut),set:t=>{usrType(w,t);usrNext();usrNext();}};
 else if(f==="cmt")open("name","A".repeat(25),w.name.toUpperCase().padEnd(25).slice(0,25),(v,t)=>{t=t.trim();w.own=!!t&&t!==usrAuto(w);w.name=t;usrMoved(w);usrNext();});
 else if(f[0]==="r"){S.fmsUnit="MFD";wpeOpen("MFD",d,"WPTREF");Object.assign(S.wpe,{only:true,i});}
 else if(f[0]==="a")open("urad"+i,"000.0.",three(R.rad)+"°",v=>v<=360?turned(v%360,"rad"):fmsNote("Invalid radial."));
 else if(f[0]==="d")open("udis","000.0..",three(Math.min(R.dis,999.9))+"NM",v=>turned(v,"dis"));
 else if(f==="lat"||f==="lon"){ const la=f==="lat"; open("u"+f,la?"H.00.60.00.":"H000.60.00.",la?wptLL(w.lat,"N","S",1):wptLL(w.lon,"E","W"),(_,t)=>{const[g,m]=t.slice(1).split("°").map(x=>parseFloat(x)),v=(g+m/60)*(/^[SW]/.test(t)?-1:1);if(Math.abs(v)>(la?90:180))return fmsNote("Invalid position.");w[f]=v;usrMoved(w);usrNext();}); } }
// Another type keeps the place, and describes it that way
function usrType(w,t){ if(t===w.ut)return; const ids=[...(w.refs||[]).map(x=>x.id),...usrVors(w)].filter((id,i,l)=>l.indexOf(id)===i); w.ut=t; w.refs=t==="LAT/LON"?[]:ids.slice(0,t==="RAD/RAD"?2:1).map(id=>usrFrom(w,id)); usrMoved(w); }
// Where its references put it. Two radials that don't cross are refused [U]
function usrPlace(w){ const[a,b]=w.refs,A=wpt(a.id),B=b&&wpt(b.id); let at=null;
 if(w.ut==="RAD/DIS")at=destPt(A,a.rad,a.dis);
 else{ const dir=(p,q)=>{const e=destPt(p,q.rad,1);return[(e.lon-p.lon)*k,e.lat-p.lat];},k=Math.cos((A.lat+B.lat)/2*Math.PI/180),u=dir(A,a),v=dir(B,b),x=(B.lon-A.lon)*k,y=B.lat-A.lat,det=u[1]*v[0]-u[0]*v[1],s1=(y*v[0]-x*v[1])/det,s2=(y*u[0]-x*u[1])/det;
  if(Math.abs(det)>1e-6&&s1>0&&s2>0&&s1<2000)at=destPt(A,a.rad,s1); }
 if(!at||!isFinite(at.lat)){a.rad=usrFrom(w,a.id).rad;if(b)b.rad=usrFrom(w,b.id).rad;return fmsNote("The radials do not cross.");}
 w.lat=at.lat;w.lon=at.lon;usrMoved(w);usrNext(); }
function usrGot(m,e){ const id=e.text; S.fmsUnit="MFD";
 if(e.use==="WPTREF"){ const w=wptSel(); if(!m||m===w||m.lat==null)return false; S.wpe=null; w.refs[e.i]=usrFrom(w,m.id); usrMoved(w); usrNext(); return true; } // its radial and distance to here, to be changed next [I]
 if(!id)return false; if(e.use==="WPTREN"&&id===wptSel().id){S.wpe=null;return true;}
 if(wpt(id)){fmsNote(id+" already exists.");return true;} // words [U]
 S.wpe=null; const made=(at,f)=>{usrAdd(id,at);S.mfd.cursorOn=true;wptSt().f=f;};
 if(e.use==="WPTNEW")made(e.at,wptSt().back?"r0":"type"); // [guide p. 181, 183]
 else if(e.use==="WPTREN"){const w=wptSel();fmsConfirm("Do you want to rename the user waypoint "+w.id+" to "+id+"?",()=>usrRename(w,id),"YES",["NO",()=>{}]);} // [guide p. 183]
 else if(usrRows().length>=USR_MAX)usrName("WPTNEW");
 else fmsConfirm("Are you sure you want to create the new User Waypoint "+id+"?",()=>made({lat:S.lat,lon:S.lon},"type"),"YES",["NO",()=>{}]); // [guide p. 182]
 return true; }
function usrRename(w,to){ const from=w.id,sw=id=>id===from?to:id; w.id=to; S.fpl=S.fpl.map(sw); S.recent=S.recent.map(sw); if(S.directTo===from)S.directTo=to; // wherever it is used
 for(const h of [...S.holds,S.hold])if(h&&h.fix===from)h.fix=to; for(const p of S.mfd.catalog)if(p)p.legs=p.legs.map(sw); catKeep();
 for(const x of WPTS)for(const q of x.refs||[])if(q.id===from){q.id=to;if(!x.own)x.name=usrAuto(x);} usrKeep(); wptGo(to); }
function usrDrop(l){ const sel=wptSel(); for(const w of l){const i=WPTS.indexOf(w);if(i>=0)WPTS.splice(i,1);} usrKeep(); S.wptCursor=Math.max(sel?usrRows().indexOf(sel):0,0); wptSt().f="id"; }
// The keys and the page menu [guide Fig 5-45, 5-47]; a question the guide doesn't word is [U]
const USR_MENU=["Waypoint Setup","Delete All User Waypoints","Use Present Position","Auto Comment","Create New User Waypoint","Delete User Waypoint","Rename User Waypoint"];
const usrMenuDim=()=>USR_MENU.filter((_,i)=>i===1?S.gs>30||!usrRows().length:[2,3,5,6].includes(i)&&!usrTarget()); // not all of them in flight [guide p. 185]
function usrDo(k){ const w=usrTarget(),st=wptSt(),yes=(q,act)=>fmsConfirm(q,act,"YES",["NO",()=>{}]),own={lat:S.lat,lon:S.lon}; S.fmsUnit="MFD"; S.num=S.wpe=st.pick=null;
 if(k==="NEW")return usrName("WPTNEW",usrFree(),own);
 if(k==="HIDE"){st.hide=!st.hide;return;}
 if(k==="SETUP"){S.mfd.cursorOn=true;st.pick={field:"setup",items:[["NORMAL",""],["TEMPORARY",""]],at:S.mfd.usrTemp?1:0,set:t=>{S.mfd.usrTemp=t==="TEMPORARY";}};return;}
 if(!w)return; if(k!=="ALL")wptGo(w.id);
 if(k==="DELETE")usrBusy(w)?fmsNote(w.id+" is used in a flight plan."):yes("Do you want to delete the user waypoint "+w.id+"?",()=>usrDrop([w]));
 else if(k==="RENAME"){st.f="id";usrName("WPTREN",w.id);}
 else if(k==="ALL")yes("Do you want to delete all user waypoints?",()=>usrDrop(usrRows().filter(w=>!usrBusy(w)))); // but for those in a flight plan [I]
 else if(k==="HERE")yes("Do you want to move "+w.id+" to the present position?",()=>{const u=usrOwn();Object.assign(u,own);u.refs=(u.refs||[]).map(q=>usrFrom(u,q.id));usrMoved(u);});
 else if(k==="AUTO"){const u=usrOwn();u.own=false;usrMoved(u);} }
function usrMenuDo(it){ const i=USR_MENU.indexOf(it); if(i<0)return false; usrDo(["SETUP","ALL","HERE","AUTO","NEW","DELETE","RENAME"][i]); return true; }
function usrEnt(w,f){ if(f==="temp"){usrOwn().temp=!w.temp;usrKeep();} else if(/^u\d/.test(f)){const u=usrRows()[+f.slice(1)];if(u){wptGo(u.id);recall(u.id);}} }
function drawWptUsr(c){ const sel=wptShown(),w=sel&&usrDef(sel),st=wptSt(),X=WXT,dash="_____",making=wptEntry("WPTNEW"); wptMap(c,sel);
 gbox(c,WX0,24,270,71,"USER WAYPOINT");wptIdent(c,sel,48,718); // [guide Fig 5-45]
 wptVal(c,"TEMPORARY",732,48,{on:wptAt("temp")});rect(c,838,42,12,12,null,C.cyn);if(making?S.mfd.usrTemp:w&&w.temp){LN(c,840,48,843,52,C.cyn,2);LN(c,843,52,849,43,C.cyn,2);}
 txt(c,"WAYPOINT TYPE",X,79,14,C.w);wptVal(c,w?w.ut:dash,739,78,{on:wptAt("type")});
 gbox(c,WX0,118,270,41,"COMMENT");if(!numDraw(c,"name",X,142))wptVal(c,w?(making?usrAuto(w):w.name.toUpperCase().slice(0,25)):dash,X,142,{on:wptAt("cmt")});
 const ll=w&&w.ut==="LAT/LON"; gbox(c,WX0,183,270,101,ll?"INFORMATION":"REFERENCE WAYPOINTS");
 if(ll){txt(c,wptNone(9),X,208,17,C.cyn);if(!numDraw(c,"ulat",X,237))wptVal(c,wptLL(w.lat,"N","S",1),X,237,{on:wptAt("lat")});if(!numDraw(c,"ulon",X,262))wptVal(c,wptLL(w.lon,"E","W"),X,262,{on:wptAt("lon")});}
 else{ txt(c,"RAD",731,208,14,C.w,"c");if(!w||w.ut==="RAD/DIS")txt(c,"DIS",812,208,14,C.w,"c");
  (w?w.refs:[{}]).forEach((q,i)=>{const y=237+25*i,e=wptEntry("WPTREF");txt(c,String(i+1),X,y+1,14,C.w);if(e&&e.i===i)wpeText(c,e,wpeMatch(),623,y,17);else wptVal(c,q.id||dash,623,y,{on:wptAt("r"+i)});
   if(!numDraw(c,"urad"+i,759,y,"r"))wptVal(c,q.id?q.rad.toFixed(1).padStart(5,"0")+"°":"___._°",759,y,{r:1,on:wptAt("a"+i)});
   if((!w||w.ut==="RAD/DIS")&&!numDraw(c,"udis",840,y,"r"))wptVal(c,q.id?U.dis(q.dis):"___._NM",840,y,{r:1,on:wptAt("d0")});}); }
 const pk=st.pick; if(!st.hide){ const l=usrRows(),f=wptF(),at=/^u\d/.test(f)?+f.slice(1):0,n=12,top=st.ut=clamp(st.ut||0,Math.max(at-n+1,0),at); gbox(c,WX0,308,270,316,"USER WAYPOINT LIST");
  l.slice(top,top+n).forEach((u,i)=>{const y=331+21*i;wptVal(c,u.id,X,y,{on:wptAt("u"+(top+i))});drawMapSymbol(c,u,691,y,.85);txt(c,u.name.toUpperCase().slice(0,15),703,y,17,C.w);});winScroll(c,331,573,top,n,l.length,858);
  txt(c,"USED WPTS",X,602,14,C.w);txt(c,String(l.length),759,601,17,C.cyn,"r");txt(c,"/",781,602,14,C.w,"c");txt(c,String(USR_MAX),840,602,17,C.w,"r"); }
 if(pk&&pk.field==="type")pickList(c,737,88,pk,3,640);
 if(pk&&pk.field==="setup"){raised(c,560,180,300,150);txt(c,"WAYPOINT SETUP",710,204,17,C.w,"c");txt(c,"DEFAULT TYPE",582,240,14,C.w);wptVal(c,pk.items[pk.at][0],838,239,{r:1,on:true});txt(c,'Press "ENT" to accept',710,298,14,C.w,"c");} } // no picture in the guide [U]
