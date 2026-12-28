"use strict";
// The WPT page group [guide 190-00498-08 p. 166-185]: a map with the waypoint
// in the middle, what is known of it on the right, and the cursor that goes
// through that. What the repo's data lacks (city, region) is dashed, as the
// unit dashes what it doesn't know [guide Fig 5-31]; nothing is made up.
const WPT_KIND={WPTAPT:"APT",WPTINT:"FIX",WPTNDB:"NDB",WPTVOR:"VOR"};
const WPT_RANGE={WPTAPT:8,WX:9,WPTINT:15,WPTNDB:15,WPTVOR:17}; // 1, 1.5, 15 and 30 NM [guide Fig 5-33 to 5-43, 6-80]
const WX0=597,WXT=604,wptNone=n=>"_".repeat(n); // the boxes' left edge, and their text's
const WPT_PROC={DP:"DEP",STAR:"ARR",APR:"APR"}; // three of the Airport page's views
const wptSt=()=>S.mfd.wpt??={f:"id",k:{},id:{},v:"INFO-1",info:"INFO-1",rw:0,top:0,at:0}; // the field the cursor is on, each page's range and waypoint, the airport's view, runway, first frequency and first line
function wptSel(p=S.mfd.page){ const r=wptRows(p); return r[clamp(S.wptCursor,0,Math.max(r.length-1,0))]||null; }
const wptEntry=()=>S.wpe&&S.wpe.use==="WPT"?S.wpe:null;
const wptShown=()=>wptEntry()?wpeMatch():wptSel(); // while one is entered, the first that begins that way [guide p. 166]
function wptGo(id){ const i=wptRows(S.mfd.page).findIndex(w=>w.id===id); if(i>=0)S.wptCursor=i; Object.assign(wptSt(),{rw:0,top:0,at:0}); return i>=0; }
// The active waypoint if it is an airport, else the destination, else, without a plan, where the airplane is [guide p. 167]
const wptDest=()=>[aprLoaded()&&wpt(aprLoaded().apt),...[...S.fpl].reverse().map(wpt)].find(w=>w&&w.kind==="APT");
function wptHome(){ const d=activeDest(); return d&&d.kind==="APT"?d:wptDest()||nearest("APT")[0]; }
// The page opens on the waypoint last looked at there, else on the one flown to, else on the nearest [I]
function wptOpen(p){ const w=wptSt(),r=wptRows(p),d=activeDest(),of=id=>r.findIndex(x=>x.id===id); w.f="id";
 let i=of(w.id[p]); if(p==="WPTAPT"){const h=(wptHome()||{}).id;Object.assign(w,{v:"INFO-1",info:"INFO-1",rw:0,top:0,at:0});if(h!==w.home)i=of(w.home=h);} // the one chosen stays until the airplane goes elsewhere [I]
 if(i<0&&d)i=of(d.id); if(i<0)i=of((nearest(WPT_KIND[p])[0]||{}).id); S.wptCursor=Math.max(i,0); }
function wptLeave(){ const s=wptSel(); wptSt().id[S.mfd.page]=s&&s.id; if(wptEntry())S.wpe=null; }
// The fields the large knob goes through, top to bottom; "p" is all of a procedure's, "s" a text to scroll
function wptFields(){ const p=S.mfd.page,w=wptSt(),n=(k,l)=>l.map((_,i)=>k+i); if(p==="WPTINT")return["id"]; if(p!=="WPTAPT")return["id","fac",...p==="WPTVOR"?["f0"]:[]];
 const a=wptSel(); return["id","fac",...!a?[]:w.v==="INFO-1"?["rwy",...n("f",wptFreqs(a))]:WPT_PROC[w.v]?procList(a.id,WPT_PROC[w.v]).length?["p"]:[]:["s"]]; }
const wptF=()=>{const F=wptFields(),f=wptSt().f;return F.includes(f)?f:F[0];};
const wptAt=f=>S.mfd.cursorOn&&!S.wpe&&!S.num&&wptF()===f;
function wptEdit(d,fac){ const s=wptSel(); wpeOpen("MFD",d,"WPT"); S.wpe.only=S.mfd.page==="WPTINT"; // no facility name to enter
 if(fac)Object.assign(S.wpe,{tab:null,fac:"",fpos:0,was:s&&s.id}); }
function wptKey(){ const f=wptF(); if(WPT_KIND[S.mfd.page]&&S.mfd.cursorOn&&!S.mfd.menu&&(f==="id"||f==="fac"))wptEdit(1,f==="fac"); } // typed on the keyboard
function wptTurn(d,outer){ const w=wptSt(),F=wptFields(),f=wptF(),s=Math.sign(d);
 if(f==="p"&&wptProc(P=>wptPTurn(P,s,outer)))return;
 if(f==="s"&&wptScroll(s))return; // the text: either knob
 if(outer){ w.f=F[clamp(F.indexOf(f)+s,0,F.length-1)]; if(w.f==="p"&&f!=="p")wptProc(P=>{P.stage=1;P.shut=true;}); }
 else if(f==="id"||f==="fac")wptEdit(d,f==="fac");
 else if(f==="rwy")w.rw=clamp(w.rw+s,0,Math.max(wptRwys(wptSel()).length-1,0)); }
// ENT on the identifier entered; it stays under the cursor [guide p. 169]
function wptGot(w){ if(!w)return false; S.wpe=null; wptGo(w.id); recall(w.id); wptSt().f="id"; return true; }
// A frequency goes to standby, of the radio with the tuning box [guide p. 108-109]
function wptTune(f){ f=+f; if(!f)return; const nav=f<118; (nav?S.nav:S.com)[(nav?S.tuneNav||"NAV1":S.tuneCom||"COM1").endsWith("2")?1:0].s=f; }
function wptEnt(){ if(!S.mfd.cursorOn)return; const s=wptSel(),f=wptF(),w=wptSt(); if(!s)return;
 if(f[0]==="f"&&f!=="fac"){ wptTune(S.mfd.page==="WPTAPT"?wptFreqs(s)[+f.slice(1)][1]:s.freq); const F=wptFields(); w.f=F[Math.min(F.indexOf(f)+1,F.length-1)]; } // and the cursor goes to the next one [guide p. 108]
 else if(f==="s")wptScroll(1); else if(f==="p")wptProc(P=>{if(P.stage<4)procEnt();P.shut=true;}); } // the next field, last the sequence [guide p. 237-243]
function wptPush(){ const m=S.mfd; m.menu=null; S.num=S.wpe=null; m.cursorOn=!m.cursorOn; wptSt().f="id"; } // an unfinished entry is dropped [guide p. 169]
const wptZoomKey=()=>S.mfd.page==="WPTAPT"&&!/INFO/.test(wptSt().v)?wptSt().v:S.mfd.page;
const wptK=()=>wptSt().k[wptZoomKey()]??WPT_RANGE[wptZoomKey()]; // none for a procedure: all of it is shown
function wptZoom(d){ wptSt().k[wptZoomKey()]=clamp((wptK()??wptSt().fit??18)+d,0,RANGE_STEPS.length-1); }

// A procedure is looked at with the fields and lists of the loading page, but with a choice of
// its own: what the pilot is loading there, or has loaded, stays as it is [guide p. 237-243]
function wptProc(fn,a=wptSel()){ const w=wptSt(),P=S.proc,kind=WPT_PROC[w.v],was={},apt=S.procAirport,cur=S.procCursor,num=S.num;
 if(!w.p||w.p.kind!==kind||w.p.apt!==a.id){w.p={apt:a.id,kind,view:"load",stage:1,idx:0,trans:0,rwy:0,mf:0,shut:true,into:null,chan:null};w.at=0;}
 const keys=Object.keys(w.p).filter(k=>k!=="apt"),mine=w.p; for(const k of keys){was[k]=P[k];P[k]=mine[k];} S.procAirport=a.id; S.fmsUnit="MFD";
 try{return fn(P);}finally{ for(const k of keys){mine[k]=P[k];P[k]=was[k];} S.procAirport=apt;S.procCursor=cur;
  if(S.num&&S.num!==num){const set=S.num.set;S.num.set=v=>wptProc(()=>set(v));} } } // the minimums, entered digit by digit
function wptClr(){ const p=wptSt().p; if(!S.mfd.cursorOn||wptF()!=="p"||p.shut)return false; p.shut=true; return true; } // closes the open list
function wptPTurn(P,d,outer){ const w=wptSt();
 if(procChoices()){procTurn(d);w.at=0;return true;} // either knob in an open list
 if(outer){ if(P.stage===4&&d>0)return true; procNextField(d); if(P.stage)return true; P.stage=1; return false; } // above the procedure: the airport
 if(P.stage===4)w.at=clamp(w.at+d,0,Math.max((w.seq||0)-1,0)); else{P.shut=false;if(!procChoices())procTurn(d);} return true; }

// One value, its unit small: cyan, or black on cyan under the cursor
function wptVal(c,s,x,y,o={}){ const m=/^(.*[\d_])(NM|KM|FT|M)$/.exec(s),a=m?m[1]:s,wa=txtW(c,a,17),w=wa+(m?txtW(c,m[2],14):0),x0=o.r?x-w:x,col=o.on?C.blk:o.col||C.cyn;
 if(o.on)rect(c,x0-2,y-10,w+4,20,C.cyn); txt(c,a,x0,y,17,col); if(m)txt(c,m[2],x0+wa,y+1.5,14,col); return x0+w; }
const wptLL=(v,p,n,sp)=>{const s=dm(v,p,n,sp?2:3);return sp?s[0]+" "+s.slice(1):s;}; // "N 38°41.05'" [guide Fig 5-39]
function wptPos(c,s,y){ txt(c,s?wptLL(s.lat,"N","S",1):"_ __°__.__'",WXT,y,17,C.cyn);txt(c,s?wptLL(s.lon,"E","W"):"____°__.__'",WXT,y+19,17,C.cyn); }
function wptIdent(c,s,y,sx,x=WXT){ const e=wptEntry(); if(e)wpeText(c,e,s,x,y,17); else wptVal(c,s?s.id:wptNone(6),x,y,{on:wptAt("id")}); if(s&&s.lat!=null)drawMapSymbol(c,s,sx,y,.85); }
function wptFac(c,s,y,x=WXT){ const e=wptEntry(); if(e&&e.fac!=null)facText(c,e,s&&{...s,name:wptName(s)},x,y,25); else wptVal(c,s&&s.name?wptName(s).toUpperCase().slice(0,25):wptNone(20),x,y,{on:wptAt("fac")}); }
// The map never turns with the navigation map [guide p. 167]; its range is top to bottom, 1NM is the whole height [guide p. 142]
function wptMap(c,s,o={}){ const up=S.mfd.orient; S.mfd.orient="N-UP"; mapFocus=s||{};
 try{wptSt().fit=procMapPreview(c,o.x||0,o.y||0,o.w||588,o.h||686,o.legs||[s||S],o.legs?null:s||S,{k:wptK(),full:true,...o});}finally{S.mfd.orient=up;mapFocus=null;} }
const wptName=s=>["VOR","NDB"].includes(s.kind)?s.name.replace(/ (vortac|vor\/dme|vor|ndb|ndb\/dme|dme|tacan)$/i,""):s.name; // the FAA's names end in the type
function wptNear(c,title,y,n,s){ gbox(c,WX0,y,270,title==="NEAREST VOR"?104:74,title); wptVal(c,n?n.id:wptNone(4),WXT,y+23); if(n)drawMapSymbol(c,n,title==="NEAREST VOR"?671:702,y+23,.85);
 if(title==="NEAREST VOR"){txt(c,"RAD",WXT,y+54,14,C.w);wptVal(c,n?ang3(dispAngle(brgTo(n,s))):"___°",704,y+53,{r:1});txt(c,"DIS",WXT,y+84,14,C.w);wptVal(c,n?U.dis(n.dist):"___._NM",704,y+83,{r:1});} // the VOR's radial the intersection is on
 else{wptVal(c,n?ang3(dispAngle(n.brg)):"___°",654,y+53,{r:1});wptVal(c,n?U.dis(n.dist):"___._NM",744,y+53,{r:1});} }
// Runways: the longest is the FAA's [tools/fetch_faa_data.py]; of the others only those an
// approach leads to are known, without their size. An end is where an approach's threshold is.
const rwPad=r=>/^\d(\D|$)/.test(r)?"0"+r:r,rwBack=r=>String((parseInt(r,10)+17)%36+1).padStart(2,"0")+({L:"R",R:"L",C:"C"}[r.slice(-1)]||"");
function wptRwys(a){ const m=/^(\S+)\s+(\d+)FT/.exec(a.rwy||""),l=m?[{n:m[1].split("/"),len:+m[2],top:a.soft?"SOFT":"HARD"}]:[],end={};
 for(const p of procList(a.id,"APR"))if(p.rwy){const r=rwPad(p.rwy);if(p.rw)end[r]=p.rw;if(!l.some(x=>x.n.includes(r)))l.push({n:[r,rwBack(r)].sort()});}
 for(const x of l){ x.e=x.n.map(r=>end[r]||null); const i=x.e.findIndex(Boolean),j=1-i; // the other end, from the length and the true direction
  if(i>=0&&!x.e[j]&&x.len&&a.rwyTrue!=null){const t=(a.rwyTrue+180*i)*Math.PI/180,d=x.len/6076/60,[la,lo]=x.e[i];x.e[j]=[la+d*Math.cos(t),lo+d*Math.sin(t)/Math.cos(la*Math.PI/180)];} }
 return l; }
// Named as in guide Table 5-5, which has no CTAF: a UNICOM frequency, MULTICOM, or OTHER [AIM Table 4-1-1, 4-1-2]
const FREQ_NAMES={"D-ATIS":"ATIS","CLNC DEL":"CLEARANCE","Apch/Dep":"APPROACH",Emergency:"OTHER"},UNICOMS=[122.7,122.725,122.8,122.95,122.975,123,123.05,123.075];
function wptFreqs(a){ const out=[],put=(n,f)=>{f=+f;if(f&&!out.some(x=>x[1]===f&&(x[0]===n||n==="OTHER")))out.push([n,f]);},l=a.freqs||(a.freq?[[a.towered?"Tower":"CTAF",a.freq]]:[]);
 for(const[n,f]of l)if(n!=="CTAF")put(FREQ_NAMES[n]||n.toUpperCase(),f);
 for(const[n,f]of l)if(n==="CTAF"&&!out.some(x=>x[1]===+f))put(+f===122.9?"MULTICOM":UNICOMS.includes(+f)?"UNICOM":"OTHER",f);
 for(const p of procList(a.id,"APR"))if(p.freq&&/^[IL]/.test(p.cifp||""))put(p.cifp[0]==="I"?"ILS":"LOC",p.freq);
 return out; }
const wptFreq=f=>f.toFixed(f<118?2:3);
// Runways under the symbols: white, a dashed line in the middle, their names at the ends [guide Fig 5-33]
function wptRunways(a){ const l=a?wptRwys(a).filter(x=>x.e.every(Boolean)):[]; return l.length?{under:(cx,cy,sc)=>l.forEach(x=>{const[p,q]=x.e.map(e=>proj({lat:e[0],lon:e[1]},cx,cy,sc,rotForOrient())),w=clamp(150/6076*sc,2,18);LN(c0,...p,...q,C.w,w);
   if(w>4){c0.setLineDash([6,4]);LN(c0,...p,...q,C.blk,1);c0.setLineDash([]);}}),
  over:(cx,cy,sc)=>{if(sc>170)l.forEach(x=>{const P=x.e.map(e=>proj({lat:e[0],lon:e[1]},cx,cy,sc,rotForOrient()));P.forEach((p,i)=>{const q=P[1-i],d=Math.hypot(p[0]-q[0],p[1]-q[1])||1,X=p[0]+(p[0]-q[0])/d*14,Y=p[1]+(p[1]-q[1])/d*12,w=txtW(c0,x.n[i],14)+6;rect(c0,X-w/2,Y-7,w,14,C.w,C.blk);txt(c0,x.n[i],X,Y,14,C.blk,"c");});});}}:{}; }
// The Airport Directory's text: what there is of it here, a white label and cyan values [guide Fig 5-34]
function wptDirText(a){ const F={},out=[],add=(l,t)=>{if(t)out.push([l,t]);};
 for(const[n,f]of wptFreqs(a))(F[n]||=[]).push(wptFreq(f));
 add("Airport: ",a.id+", "+a.name);
 add("Runways: ",wptRwys(a).map(x=>x.n.join("-")+(x.len?" "+x.len+", "+x.top.toLowerCase():"")).join("; "));
 add("Frequencies: ",Object.entries(F).map(([n,l])=>n+" "+l.join(" ")).join("; "));
 add("Approaches: ",procList(a.id,"APR").map(p=>aprShort(p,procService(p)).replace("GPS"," GPS")).join("; "));
 add("NAVAIDS: ",WPTS.filter(v=>v.kind==="VOR"&&distNm(v,a)<40).map(v=>[distNm(v,a),v]).sort((x,y)=>x[0]-y[0]).slice(0,4).map(([d,v])=>wptVorType(v)+" "+v.id+" "+(+v.freq).toFixed(2)+" "+ang3(dispAngle(brgTo(v,a)))+" "+U.dis(d)).join("; ")); // the nearest four [I]
 return out; }
function wptDirLines(a){ const L=[]; for(const[l,t]of a?wptDirText(a):[]){ if(L.length)L.push(null); let line=[l,""],n=l.length; // 43 letters to a line
  for(const w of t.split(" ")){ if(n+w.length>43){L.push(line);line=["",""];n=0;} line[1]+=w+" ";n+=w.length+1; } L.push(line); } return L; }
function drawWptDir(c,s,o){ wptAptBox(c,s,8,27,425,104); wptMap(c,s,{y:142,w:433,h:544,...o});
 const L=wptDirLines(s),top=wptSt().at; gbox(c,445,27,422,628,"AIRPORT DIRECTORY"); // [guide p. 168-169]
 L.slice(top,top+31).forEach((l,i)=>{if(l){txt(c,l[0],454,51+19.2*i,14,C.w);txt(c,l[1],454+txtW(c,l[0],14),51+19.2*i,14,C.cyn);}}); winScroll(c,47,635,top,31,L.length,856); }
// Down or up a line of the text; false at its top, where the cursor goes back up. On the weather page the METAR first, then the TAF [guide p. 344]
function wptScroll(d){ const w=wptSt(),a=wptSel(),wx=w.v==="WX",[n,m]=wx?wptWxLines(a).map(l=>Math.max(l.length-10,0)):[Math.max(wptDirLines(a).length-31,0),0],at=w.at; if(d<0&&!at)return false; w.at=clamp(at+d,0,n+m); return true; }
// METAR: in words, then as it was sent; TAF: only as sent [guide p. 343, Fig 6-80]. The words after the clouds are [I]
const WX_WORDS={MI:"SHALLOW",PR:"PARTIAL",BC:"PATCHES",DR:"LOW DRIFTING",BL:"BLOWING",SH:"SHOWERS",TS:"THUNDERSTORM",FZ:"FREEZING",DZ:"DRIZZLE",RA:"RAIN",SN:"SNOW",SG:"SNOW GRAINS",IC:"ICE CRYSTALS",PL:"ICE PELLETS",GR:"HAIL",GS:"SMALL HAIL",UP:"UNKNOWN PRECIPITATION",BR:"MIST",FG:"FOG",FU:"SMOKE",VA:"VOLCANIC ASH",DU:"DUST",SA:"SAND",HZ:"HAZE",PY:"SPRAY",PO:"DUST WHIRLS",SQ:"SQUALLS",FC:"FUNNEL CLOUD",SS:"SANDSTORM",DS:"DUSTSTORM",VC:"IN VICINITY"};
const WX_COVER={FEW:"FEW",SCT:"SCATTERED",BKN:"BROKEN",OVC:"OVERCAST",VV:"VERTICAL VISIBILITY",SKC:"CLEAR",CLR:"CLEAR",NSC:"CLEAR"};
function wptWxLines(a){ const m=a&&WX.metars[a.id],taf=a&&WX.tafs[a.id],L=[],T=[]; if(m){ const age=Math.floor(wxAgeMin("METAR")),two=n=>String(n).padStart(2,"0"),vis=(/ ((?:\d+ )?[MP]?\d+(?:\/\d+)?)SM\b/.exec(m.raw)||[])[1],codes=m.wx.filter(x=>/^[+-]?([A-Z]{2})+$/.test(x)&&x.replace(/^[+-]/,"").match(/../g).every(t=>WX_WORDS[t]));
  L.push("TIME: "+(m.time?m.time.slice(2):"____Z")+"     AGE: "+two(Math.floor(age/60))+":"+two(age%60));
  if(m.wspd!=null){L.push("WIND DIRECTION: "+(m.wspd?m.wdir==null?"VARIABLE":ang3(m.wdir).replace("°",""):"CALM"),"WIND SPEED: "+m.wspd+"KT");if(m.wgust)L.push("WIND GUST: "+m.wgust+"KT");}
  if(vis)L.push("VISIBILITY: "+vis+"SM");
  if(codes.length)L.push("WEATHER:",...codes.flatMap(x=>[...(x[0]==="-"?["  LIGHT"]:x[0]==="+"?["  HEAVY"]:[]),...x.replace(/^[+-]/,"").match(/../g).map(t=>"  "+WX_WORDS[t])]));
  if(m.clouds.length)L.push("CLOUDS:",...m.clouds.map(q=>"  "+(q.base<99999?q.base+"FT ":"")+WX_COVER[q.cover]));
  if(m.temp!=null)L.push("TEMPERATURE: "+m.temp+"°C","DEWPOINT: "+m.dewp+"°C"); if(m.altim)L.push("ALTIMETER: "+m.altim.toFixed(2)+"IN");
  L.push("",...wrapLines(m.raw,24)); }
 if(taf)taf.replace(/\s+(?=(FM\d{4}|TEMPO|BECMG|PROB\d))/g,"\n").split("\n").forEach((g,i)=>T.push(...i?[""]:[],...wrapLines(g,24)));
 return [m?L:["NONE"],taf?T:["NONE"]]; }
function drawWptWx(c,s){ const w=wptSt(),[M,T]=wptWxLines(s),n=Math.max(M.length-10,0),on=wptAt("s");
 wptAptBox(c,s,WX0,24,270,104);
 [["METAR",M,152,Math.min(w.at,n)],["TAF",T,400,Math.max(w.at-n,0)]].forEach(([t,l,y,top],i)=>{ gbox(c,WX0,y,270,224,t); if(!s)return;
  const sent=i?0:l.indexOf(""); // in the words, units are small
  l.slice(top,top+10).forEach((x,k)=>{const lit=on&&!k&&!i===w.at<=n,yy=y+26+19*k,s=x.trimStart(),col=lit?C.blk:C.cyn,parts=top+k<sent?s.split(/(?<=\d)(FT|KT|IN)(?= |$)/):[s];let px=WXT+(x.startsWith("  ")?16:0);
   if(lit)rect(c,px-2,yy-10,parts.reduce((t,p,j)=>t+txtW(c,p,j%2?14:17),4),20,C.cyn);parts.forEach((p,j)=>{const z=j%2?14:17;txt(c,p,px,yy+(j%2?1.5:0),z,col);px+=txtW(c,p,z);});}); winScroll(c,y+22,y+206,top,10,l.length,861); }); }
let c0=null; // the canvas the runways are drawn on
function wptAptBox(c,s,x,y,w,h){ gbox(c,x,y,w,h,"AIRPORT"); if(s)txt(c,s.rstr?"PRIVATE":"PUBLIC",x+164,y+24,17,C.cyn); wptIdent(c,s,y+24,x+132,x+7); wptFac(c,s,y+54,x+7); txt(c,wptNone(20),x+7,y+84,17,C.cyn); }
function drawWptApt(c){ const w=wptSt(),s=wptShown(); c0=c;
 if(WPT_PROC[w.v]&&s)return wptProc(()=>drawPROC(c,{s,on:wptAt("p")}),s);
 const metar=s&&WX.metars[s.id],ru=wptRunways(s),flag=metar?{over:(cx,cy,sc)=>{if(ru.over)ru.over(cx,cy,sc);const[x,y]=proj(s,cx,cy,sc,rotForOrient());drawWptFlag(c,x,y,metar.cat);}}:{};
 if(w.v==="INFO-2")return drawWptDir(c,s,{...ru,...flag});
 wptMap(c,s,{...ru,...flag});
 if(w.v==="WX")return drawWptWx(c,s,metar);
 wptAptBox(c,s,WX0,24,270,216); txt(c,wptNone(9),WXT,138,17,C.cyn); wptVal(c,(s&&s.elev!=null?s.elev:"____")+"FT",837,138,{r:1}); wptPos(c,s,168);
 if(s&&s.svc)txt(c,wptNone(5),816,168,17,C.cyn,"c"); // fuel is sold, the data doesn't say which
 txt(c,"UTC"+wptNone(2),WXT,220,17,C.cyn);
 const R=s?wptRwys(s):[],i=clamp(w.rw,0,Math.max(R.length-1,0)),r=R[i]; gbox(c,WX0,264,270,135,"RUNWAYS"); // [guide p. 168]
 { const n=r?r.n.join("-"):"___-___",x=619,e=wptVal(c,n,x,289,{on:wptAt("rwy")}); poly(c,[[604,289],[611,282.5],[611,295.5]],i>0?C.grn:"#505050"); poly(c,[[e+11,289],[e+4,282.5],[e+4,295.5]],i<R.length-1?C.grn:"#505050");
  wptVal(c,(r&&r.len||"____")+"FT",x,320);txt(c,"x",702,320,17,C.cyn,"c");wptVal(c,"___FT",730,320);txt(c,r&&r.top?r.top+" SURFACE":"UNKNOWN",x,351,17,C.cyn);txt(c,"UNKNOWN",x,382,17,C.cyn); }
 const F=s?wptFreqs(s):[],f=wptF(),at=f[0]==="f"&&f!=="fac"?+f.slice(1):0,top=w.top=clamp(w.top,Math.max(at-6,0),at); gbox(c,WX0,422,270,225,"FREQUENCIES"); // [guide p. 170]
 F.slice(top,top+7).forEach(([n,q],j)=>{const y=446+30*j;txt(c,n,WXT,y,17,C.cyn);wptVal(c,wptFreq(q),852,y,{r:1,on:wptAt("f"+(top+j))});}); if(s&&!F.length)txt(c,"NONE",WXT,446,17,C.cyn);
 winScroll(c,443,628,top,7,F.length,858); }
function drawWptFlag(c,x,y,cat){ LN(c,x-34,y-2,x-10,y-2,"#808080",1); poly(c,[[x-34,y-2],[x-22,y-2],[x-28,y+17]],WX_CAT_COL[cat]||WX_CAT_COL.UNKNOWN,C.blk,1); } // [guide Fig 5-34, 6-80]
function drawWpt(c){ if(S.mfd.page==="WPTAPT")drawWptApt(c); else drawWptNav(c); if(wptEntry()&&S.wpe.tab!=null)wpeList(c,S.wpe,S.mfd.page==="WPTAPT"&&wptSt().v==="INFO-2"?16:WXT,60); }
function drawWptNav(c){ const p=S.mfd.page,s=wptShown(),near=k=>s&&nearestOfKind(s,k);
 wptMap(c,s);
 if(p==="WPTINT"){ // [guide Fig 5-39]
  gbox(c,WX0,24,270,46,"INTERSECTION");wptIdent(c,s,48,729);
  gbox(c,WX0,94,270,105,"INFORMATION");txt(c,wptNone(9),WXT,117,17,C.cyn);wptPos(c,s,148);
  wptNear(c,"NEAREST VOR",222,near("VOR"),s); }
 else{ const vor=p==="WPTVOR"; // [guide Fig 5-41, 5-43]
  gbox(c,WX0,24,270,104,vor?"VOR":"NDB");wptIdent(c,s,48,729);if(vor&&s)txt(c,wptVorType(s),761,48,17,C.cyn);wptFac(c,s,78);txt(c,wptNone(20),WXT,108,17,C.cyn);
  gbox(c,WX0,152,270,123,"INFORMATION");txt(c,wptNone(vor?12:20),WXT,175,17,C.cyn);if(vor)txt(c,"___°_",762,175,17,C.cyn);txt(c,wptNone(9),WXT,205,17,C.cyn);wptPos(c,s,236);
  gbox(c,WX0,299,270,44,"FREQUENCY");wptVal(c,s&&s.freq?(+s.freq).toFixed(vor?2:1):vor?"___.__":"____._",WXT,322,{on:wptAt("f0")});
  wptNear(c,"NEAREST AIRPORT",367,near("APT")); } }
const wptVorType=s=>({"VOR/DME":"VOR-DME"})[s.sub]||s.sub||"VOR"; // [guide Fig 5-43]
// INFO turns between the airport and its directory, or comes back to the one shown last; the others are views of their own [guide p. 168-169]
function wptView(lb){ const w=wptSt(); if(/INFO/.test(lb))w.v=w.info=/INFO/.test(w.v)?w.v==="INFO-1"?"INFO-2":"INFO-1":w.info; else w.v=lb; Object.assign(w,{f:"id",at:0}); S.wpe=S.num=null; }
// [guide Fig 8-22]; charts have no setup and no NOTAMs here
const WPT_MENU=["View Destination Airport","Show Departure Page","Show Arrival Page","Show Approach Page","Show Weather Page","View NOTAMs","Chart Mode On","Chart Setup"];
function wptMenuDo(it){ const i=WPT_MENU.indexOf(it); if(i<0)return false; S.mfd.cursorOn=false;
 if(!i)wptGo((wptDest()||{}).id); else if(i<5){const v=["DP","STAR","APR","WX"][i-1];if(wptSt().v!==v)onSoftkey("MFD",mfdSoftLabels().indexOf(v));} else if(i===6)chartOpen(chartContextApt()); return true; }
const wptMenuDim=()=>{const a=wptSel(),no=k=>!a||!procList(a.id,k).length;return WPT_MENU.filter((_,i)=>[!wptDest(),no("DEP"),no("ARR"),no("APR"),false,true,false,true][i]);};
const wptMine=()=>!!WPT_KIND[S.mfd.page];
