// The NRST pages of the MFD: seven pages of nearest waypoints, frequencies and airspaces, the
// boxes beside a map on the airplane [guide p. 107-108, 116-118, 170-181, 186-188]. What the
// FAA's files here lack (the centers, who controls an airspace) stays blank.
const NRST_BOXES={NRSTAPT:["APT","RNWY","FREQ","APR"],NRSTINT:["LIST"],NRSTNDB:["LIST"],NRSTVOR:["VOR","FREQ"],NRSTUSR:["LIST"],NRSTFREQ:["ARTCC","FSS","WX"],NRSTAIRSPACE:["ALERTS","FREQ"]};
const NRST_SOFT={NRSTAPT:{5:"APT",6:"RNWY",7:"FREQ",8:"APR",10:"LD APR",11:"SHW CHRT"},NRSTVOR:{5:"VOR",6:"FREQ"},NRSTFREQ:{5:"ARTCC",6:"FSS",7:"WX"},NRSTAIRSPACE:{7:"ALERTS",8:"FREQ"}}; // [guide Fig 5-37, 5-44, 4-12, 5-50]
const NRST_WORDS={Airport:"APT",Runway:"RNWY",Frequency:"FREQ",Approach:"APR",VOR:"VOR",ARTCC:"ARTCC",FSS:"FSS",WX:"WX",Alerts:"ALERTS"}; // "Select Runway Window" [guide Fig 4-10, 4-24]
const nrstMine=(p=S.mfd.page)=>!!NRST_BOXES[p];
const nrstF=()=>{const B=NRST_BOXES[S.mfd.page]||[],f=mfdSoftInit().nrstField;return B.includes(f)?f:B[0];}; // the box the cursor is in
const nrstAt=f=>S.mfd.cursorOn&&nrstF()===f;
function nrstBox(box){ mfdSoftInit().nrstField=box; S.mfd.cursorOn=true; }
const nrstTop=()=>Object.assign(S.mfd,{nrstRw:0,nrstFreq:0,nrstApr:0}); // another waypoint: its lists from the top
// The one selected stays selected as the airplane moves, and in the list when it is no longer
// among the 25 [guide p. 171]. One nobody has selected is simply the nearest.
function nrstKeep(p,rows,key,gone){ const m=S.mfd,k=m.nrstKept,cur=S.wptCursor; if(p!==m.page)return rows;
 if(!k||k.p!==p||k.cur!==cur){m.nrstKept={p,cur,id:cur||m.cursorOn?rows[cur]&&key(rows[cur]):null};return rows;}
 if(k.id==null){if(m.cursorOn&&rows[cur])k.id=key(rows[cur]);return rows;}
 let i=rows.findIndex(w=>key(w)===k.id); if(i<0){const w=gone&&gone(k.id);if(w)i=rows.push(w)-1;}
 if(i<0)k.id=null; else k.cur=S.wptCursor=i; return rows; }
const nrstWpts=(p,kind)=>{const all=nearest(kind).filter(w=>kind!=="APT"||nrstOk(w));return nrstKeep(p,all.filter(w=>w.dist<=200).slice(0,25),w=>w.id,id=>all.find(w=>w.id===id));}; // 25 within 200 NM [guide p. 170]
const nrstRows=(p=S.mfd.page)=>p==="NRSTAIRSPACE"?nrstKeep(p,airspaceAlerts().slice(),a=>a.key):wptRows(p);
const nrstSel=()=>{const r=nrstRows();return r[clamp(S.wptCursor,0,Math.max(r.length-1,0))];};
const nrstAprs=(a=nrstSel())=>a&&a.kind==="APT"?procList(a.id,"APR"):[];
// The runway surfaces and shortest length set on the System Setup Page [guide p. 173]
function nrstOk(a){ const min=parseInt(S.setup.minLen)*(/\dM$/.test(S.setup.minLen)?3.2808:1)||0,want=S.setup.rwySurf;
 return wptRwys(a).some(r=>(r.len||0)>=min&&(want==="ANY"||(want==="WATER"?r.top[0]==="WATER":want==="HARD ONLY"?r.top[0]==="HARD":r.top[0]!=="WATER"))); }
const nrstFits=a=>a.dist<=200&&nrstOk(a);
// Named as on the Airport Information Page; an ILS says its runway [guide p. 108]
function nrstFreqs(a){ if(!a||a.kind!=="APT")return[]; const L=procList(a.id,"APR");
 return wptFreqs(a).map(([k,f])=>{const p=/^(ILS|LOC)$/.test(k)&&L.find(p=>p.freq&&+p.freq===f&&/^[IL]/.test(p.cifp||""));return[p?k+" "+aprParts(p)[1].split(" ")[0]:k,f];}); }
const arspcApt=a=>{const w=a&&"BCD".includes(a.cls)?wpt(a.id):null;return w&&w.kind==="APT"?w:null;}; // whose frequencies an airspace has
// The nearest airports' weather frequencies [guide Fig 4-12]
const nrstWx=()=>nearest("APT").filter(a=>a.dist<=200).flatMap(a=>wptFreqs(a).filter(([k])=>/^A(TIS|SOS|WOS)$/.test(k)).map(([k,f])=>[a.id,k,f])).slice(0,25);
// Each airport names its Flight Service Station; all of them listen on 122.2 [AIM 4-2-14]. Where their antennas are isn't in the data.
const nrstFss=()=>{const a=nearest("APT").find(w=>w.fss&&w.fss[0]);return a&&a.dist<=200?a.fss[0]:"";};

function nrstTurnMfd(d){ const m=S.mfd,p=m.page,f=nrstF(),to=(k,n)=>{m[k]=clamp((m[k]||0)+d,0,Math.max(n-1,0));}; if(!m.cursorOn)return; // either knob [guide p. 172-178]
 if(p==="NRSTFREQ"){ const n=nrstWx().length; if(f!=="WX"){const B=NRST_BOXES[p],i=B.indexOf(f)+Math.sign(d);if(B[i]){m.nrstField=B[i];m.nrstWx=0;}} else if(d<0&&!(m.nrstWx||0))m.nrstField="FSS"; else to("nrstWx",n); }
 else if(f==="RNWY")to("nrstRw",wptRwys(nrstSel()||{}).length);
 else if(f==="APR")to("nrstApr",nrstAprs().length);
 else if(f==="FREQ"){if(p!=="NRSTVOR")to("nrstFreq",(p==="NRSTAIRSPACE"?wptFreqsOf(nrstSel()):nrstFreqs(nrstSel())).length);}
 else{const n=nrstRows().length,i=clamp(S.wptCursor+d,0,Math.max(n-1,0));if(i!==S.wptCursor){S.wptCursor=i;nrstTop();}} }
const wptFreqsOf=a=>{const w=arspcApt(a);return w?wptFreqs(w):[];};
// ENT: the next one of the list, or the frequency to the standby of the radio with the box [guide p. 107-108, 172]
function nrstEntMfd(){ const m=S.mfd,p=m.page,f=m.cursorOn?nrstF():NRST_BOXES[p][0],a=nrstSel();
 if(p==="NRSTFREQ"){if(m.cursorOn)f==="WX"?tuneStby((nrstWx()[m.nrstWx||0]||[])[2]):f==="FSS"&&nrstFss()&&tuneStby(122.2);}
 else if(f==="FREQ")a&&tuneStby(p==="NRSTVOR"?a.freq:((p==="NRSTAIRSPACE"?wptFreqsOf(a):nrstFreqs(a))[m.nrstFreq||0]||[])[1]);
 else if(f!=="RNWY"&&f!=="APR"){const n=nrstRows().length;if(n){S.wptCursor=(clamp(S.wptCursor,0,n-1)+1)%n;nrstTop();}} }
// The softkeys: LD APR once an approach is highlighted, FREQ when an airspace has some [guide p. 172, 188]
function nrstSoft(lb){ const p=S.mfd.page,a=nrstSel();
 if(lb==="LD APR")return nrstAt("APR")&&nrstAprs(a).length?"":"dim";
 if(lb==="SHW CHRT")return a&&chartHas(a.id)?"":"dim";
 if(lb==="APR"&&!nrstAprs(a).length||lb==="FREQ"&&p==="NRSTAIRSPACE"&&!wptFreqsOf(a).length)return"dim";
 return NRST_BOXES[p].includes(lb)?nrstAt(lb)?"sel":"":null; }
function nrstMenu(p){ const a=nrstSel(); // [guide Fig 4-10, 4-24, p. 244]; the others show none [U]
 if(p==="NRSTAPT")return[["Select Airport Window","Select Runway Window","Select Frequency Window","Select Approach Window","Load Approach","Show Chart"],[!nrstAprs(a).length&&"Select Approach Window",nrstSoft("LD APR")&&"Load Approach",nrstSoft("SHW CHRT")&&"Show Chart"].filter(Boolean)];
 if(p==="NRSTVOR")return[["Select VOR Window","Select Frequency Window"],[]];
 if(p==="NRSTFREQ")return[["Select ARTCC Window","Select FSS Window","Select WX Window"],[]];
 if(p==="NRSTAIRSPACE")return[["Select Alerts Window","Select Frequency Window"],nrstSoft("FREQ")==="dim"?["Select Frequency Window"]:[]];
 return[["No Options"],[]]; }
function nrstMenuDo(it){ const w=/^Select (\w+) Window$/.exec(it); if(!w||!nrstMine())return false; nrstBox(NRST_WORDS[w[1]]); return true; }

// The map: north up, on the airplane, in the first range from 8 NM that shows the one selected
// [as in guide Fig 5-37 to 5-46, I], with a dashed line to it [guide p. 171]. The range knob changes it.
function nrstFit(w){ if(!w||w.dist==null)return 15; const a=(w.brg+S.magvar-rotForOrient())*Math.PI/180,i=RANGE_STEPS.findIndex((r,k)=>k>=13&&Math.abs(Math.sin(a))*w.dist*686/r<=274&&Math.abs(Math.cos(a))*w.dist*686/r<=315);return i<0?RANGE_STEPS.length-1:i; }
function nrstZoom(d){ const f=nrstFit(S.mfd.page==="NRSTAIRSPACE"?null:nrstSel()); S.mfd.nrstK=clamp(f+(S.mfd.nrstK||0)+d,0,RANGE_STEPS.length-1)-f; }
function nrstMap(c,w){ const own={lat:S.lat,lon:S.lon},k=clamp(nrstFit(w)+(S.mfd.nrstK||0),0,RANGE_STEPS.length-1); mapFocus=w||{}; // turned as the Navigation Map is [guide p. 141]
 const under=(cx,cy,sc)=>{ const rot=rotForOrient(); drawAirspace(c,cx,cy,sc,rot,[0,0,588,686],RANGE_STEPS[k],0,0); if(w){c.setLineDash([12,4,3,4]);LN(c,...proj(own,cx,cy,sc,rot),...proj(w,cx,cy,sc,rot),C.w,2);c.setLineDash([]);} };
 try{procMapPreview(c,0,0,588,686,[own],own,{k,full:true,under,over:()=>drawAirspaceLabels(c)});}finally{mapFocus=null;} }

const NRX=597,NRT=604,NRR=850; // the boxes' left edge, their text's, and the values' right
function nrstList(c,title,vis,rows,h,none="NONE WITHIN 200NM"){ gbox(c,NRX,25,270,h,title); const at=clamp(S.wptCursor,0,Math.max(rows.length-1,0)),on=nrstAt(NRST_BOXES[S.mfd.page][0]),L=listWindow(rows,at,vis);
 if(!rows.length)txt(c,none,NRT,49,17,C.cyn);
 L.forEach(([w,i],j)=>{const y=49+30*j; if(i===at)auxArrow(c,600,y); auxVal(c,w.id,625,y,{on:on&&i===at}); drawMapSymbol(c,w,692,y,.85);
  auxVal(c,navAng((w.brg)),755,y,{r:1}); auxVal(c,auxDis(w.dist),NRR,y,{r:1});});
 winScroll(c,46,25+h-18,L.length?L[0][1]:0,vis,rows.length,857); }
function nrstPos(c,w,y){ const[a,b]=w?posText(w):["_ __°__.__'","____°__.__'"]; txt(c,a,NRT,y,17,C.cyn); txt(c,b,NRT,y+19,17,C.cyn); }
const nrstRx=(c,k,f,y)=>{if(/^A(TIS|SOS|WOS)$/.test(k))txt(c,"RX",NRR-8-txtW(c,wptFreq(f),17),y+1.5,14,C.cyn,"r");}; // to listen to only
function nrstFreqList(c,F,x,y,n,h){ const at=clamp(S.mfd.nrstFreq||0,0,Math.max(F.length-1,0)),on=nrstAt("FREQ"),L=listWindow(F,at,n);
 L.forEach(([[k,f],i],j)=>{const yy=y+30*j;txt(c,k,x,yy,17,C.cyn);nrstRx(c,k,f,yy);auxVal(c,wptFreq(f),NRR,yy,{r:1,on:on&&i===at});});
 winScroll(c,y-3,y+30*n-20,L.length?L[0][1]:0,n,F.length,857); }
function drawNrst(c){ const p=S.mfd.page,w=nrstSel(),own=p==="NRSTFREQ"||p==="NRSTAIRSPACE"; nrstMap(c,own?null:w);
 if(p==="NRSTAPT")drawNrstApt(c,w); else if(p==="NRSTFREQ")drawNrstFreq(c); else if(p==="NRSTAIRSPACE")drawNrstArspc(c,w); else drawNrstNav(c,p,w); }
function drawNrstApt(c,a){ const m=S.mfd; // [guide Fig 5-37]
 nrstList(c,"NEAREST AIRPORTS",5,wptRows("NRSTAPT"),165);
 gbox(c,NRX,213,270,75,"INFORMATION"); if(a){txt(c,wptName(a).toUpperCase().slice(0,25),NRT,239,17,C.cyn);txt(c,a.city||auxBlank(20),NRT,268,17,C.cyn);} auxVal(c,a&&a.elev!=null?auxCut(U.alt(a.elev)):"____|FT",NRR,268,{r:1});
 gbox(c,NRX,312,270,75,"RUNWAYS"); const R=a?wptRwys(a):[],i=clamp(m.nrstRw||0,0,Math.max(R.length-1,0)),r=R[i];
 auxTip(c,600,338,-1,i>0);auxTip(c,693,338,1,i<R.length-1);auxVal(c,r?r.n.join("-"):"___-___",611,338,{on:nrstAt("RNWY")});
 txt(c,r&&r.top[1]?r.top[0]+" SURFACE":"UNKNOWN",NRR,338,17,C.cyn,"r");auxVal(c,auxCut(r&&r.len?U.alt(r.len):"____FT"),NRT,368);txt(c,"x",696,368,17,C.cyn,"c");auxVal(c,auxCut(r&&r.wid?U.alt(r.wid):"___FT"),730,368);
 gbox(c,NRX,411,270,105,"FREQUENCIES"); const F=nrstFreqs(a); F.length?nrstFreqList(c,F,NRT,436,3):txt(c,"NONE",NRT,436,17,C.cyn); // the word [U]
 gbox(c,NRX,540,270,105,"APPROACHES"); const L=nrstAprs(a),at=clamp(m.nrstApr||0,0,Math.max(L.length-1,0)),on=nrstAt("APR"),V=listWindow(L,at,3); if(!L.length)txt(c,"NONE",NRT,565,17,C.cyn);
 V.forEach(([q,k],j)=>{const y=565+30*j,s=nrstAprText(a.id,q),o=on&&k===at;let x=NRT;if(o)rect(c,x-2,y-10,s.reduce((n,t,i)=>n+txtW(c,t,i===1?14:17),4),20,C.cyn);s.forEach((t,i)=>{txt(c,t,x,y+(i===1?1.5:0),i===1?14:17,o?C.blk:C.cyn);x+=txtW(c,t,i===1?14:17);});});
 winScroll(c,562,635,V.length?V[0][1]:0,3,L.length,857); }
// "KFLV-RNAV", "GPS" in small letters, " 15 LNAV+V"; "KFLV-VOR-A" [guide Fig 5-37]
function nrstAprText(id,q){ const[k,r]=aprParts(q),[rw,v]=r.split(" "),sv=procService(q),end=/^[A-Z]$/.test(r)?"-"+r:" "+(v?v+" ":"")+rw+(sv?" "+sv:""); return k==="RNAV"?[id+"-"+k,"GPS",end]:[id+"-"+k+end]; }
function drawNrstNav(c,p,w){ // [guide Fig 5-40, 5-42, 5-44, 5-46]
 nrstList(c,{NRSTINT:"NEAREST INT",NRSTNDB:"NEAREST NDB",NRSTVOR:"NEAREST VOR",NRSTUSR:"NEAREST USR"}[p],11,wptRows(p),347);
 if(p==="NRSTINT"){ gbox(c,NRX,396,270,65,"INFORMATION");nrstPos(c,w,420);
  gbox(c,NRX,484,270,75,"REFERENCE VOR"); const v=w&&nearestOfKind(w,"VOR");txt(c,v?v.id:auxBlank(4),NRT,508,17,C.cyn);if(v)drawMapSymbol(c,v,675,508,.85);txt(c,v?(+v.freq).toFixed(2):"___.__",722,508,17,C.cyn);
  auxVal(c,v?navAng((brgTo(v,w))):"___°",668,539,{r:1});auxVal(c,v?auxDis(v.dist):"___._|NM",743,539,{r:1});return; }
 if(p==="NRSTUSR"){ gbox(c,NRX,396,270,93,"INFORMATION");txt(c,w?(w.name||"").toUpperCase():auxBlank(25),NRT,420,17,C.cyn);nrstPos(c,w,451);
  gbox(c,NRX,515,270,133,"REFERENCE WAYPOINTS"); const R=w?usrDef(w).refs||[]:[]; // what it is defined by [guide p. 180]
  [0,1].forEach(i=>{const r=R[i],y=538+66*i;txt(c,r?r.id:auxBlank(6),NRT,y,17,C.cyn);auxVal(c,r?(+r.rad).toFixed(1).padStart(5,"0")+"°":"___._°",668,y+30,{r:1});if(r)auxVal(c,auxDis(r.dis),750,y+30,{r:1});});return; }
 const vor=p==="NRSTVOR"; gbox(c,NRX,396,270,154,"INFORMATION");txt(c,w?wptName(w).toUpperCase():auxBlank(25),NRT,421,17,C.cyn);txt(c,w&&w.city||auxBlank(20),NRT,451,17,C.cyn);txt(c,wptClass(w,vor).replace(" (LOM)",""),NRT,482,17,C.cyn);
 if(vor)txt(c,w&&w.var?w.var.slice(0,-1)+"°"+w.var.slice(-1):"___°_",759,482,17,C.cyn);nrstPos(c,w,512);
 gbox(c,NRX,574,270,46,"FREQUENCY");auxVal(c,w&&w.freq?(+w.freq).toFixed(vor?2:1):vor?"___.__":"____._",NRT,599,{on:vor&&nrstAt("FREQ")}); }
function drawNrstFreq(c){ const m=S.mfd,brg=y=>{txt(c,"BRG",635,y,14,C.w);txt(c,"___°",674,y-1,17,C.cyn);txt(c,"DIS",757,y,14,C.w);auxVal(c,"___|NM",842,y-1,{r:1});}; // [guide Fig 4-12]
 gbox(c,NRX,24,270,156,"NEAREST ARTCC");txt(c,"1",NRT,54,17,C.cyn);txt(c,auxBlank(20),635,54,17,C.cyn);brg(99);auxVal(c,"___.___",635,122,{on:nrstAt("ARTCC")}); // no center in the data [U]
 const s=nrstFss();gbox(c,NRX,204,270,156,"NEAREST FSS");txt(c,"1",NRT,234,17,C.cyn);txt(c,s||auxBlank(20),635,234,17,C.cyn);brg(279);auxVal(c,s?"122.200":"___.___",635,302,{on:nrstAt("FSS")});
 const W=nrstWx(),at=clamp(m.nrstWx||0,0,Math.max(W.length-1,0)),L=listWindow(W,at,8);gbox(c,NRX,383,270,256,"NEAREST WX");if(!W.length)txt(c,"NONE WITHIN 200NM",NRT,408,17,C.cyn);
 L.forEach(([[id,k,f],i],j)=>{const y=408+30*j*.93;txt(c,id,NRT,y,17,C.cyn);txt(c,k,698,y,17,C.cyn);auxVal(c,wptFreq(f),757,y,{on:nrstAt("WX")&&i===at});});
 winScroll(c,404,620,L.length?L[0][1]:0,8,W.length,857); }
const ARSPC_KIND={B:"CL B",C:"CL C",D:"CL D",M:"MOA",R:"RESTRICTED",P:"PROHIBITED",W:"WARNING",A:"ALERT"},ARSPC_NEAR=["INSIDE","AHEAD","AHEAD < 2nm","WITHIN 2nm"]; // "CL C" [guide Fig 5-50], the other kinds' words [I]
const arspcName=a=>a.name.toUpperCase().replace(/ AREA \w+$| (INTL )?(AIRPORT|ARPT)$/,"").slice(0,23);
const arspcAlt=v=>v>=99999?["UNLTD",""]:!v?["SFC",""]:[auxCut(U.alt(v))," msl"]; // the words for no limit and for the surface [I]
function drawNrstArspc(c,a){ const m=S.mfd,L=nrstRows(),at=clamp(S.wptCursor,0,Math.max(L.length-1,0)),V=listWindow(L,at,3),on=nrstAt("ALERTS"); // [guide Fig 5-50]
 gbox(c,NRX,25,270,254,"AIRSPACE ALERTS");
 for(let j=0;j<3;j++){ const y=49+76*j,[q,i]=V[j]||[null,j],t=q&&q.hrs!=null?Math.round(q.hrs*3600):null; txt(c,String(i+1),602,y,17,C.cyn);auxVal(c,q?arspcName(q):auxBlank(20),622,y,{on:on&&q&&i===at});
  txt(c,q?ARSPC_NEAR[q.st]:"___",622,y+44,17,C.cyn);txt(c,t==null?"__:__:__":[t/3600,t/60%60,t%60].map(n=>two(Math.floor(n))).join(":"),NRR,y+44,17,C.cyn,"r"); }
 winScroll(c,46,262,V.length?V[0][1]:0,3,L.length,857);
 gbox(c,NRX,304,270,76,"AIRSPACE, AGENCY");txt(c,a?ARSPC_KIND[a.cls]||"OTHER":"____",NRT,329,17,C.cyn);txt(c,auxBlank(20),NRT,359,17,C.cyn); // who controls it isn't in the FAA's file [U]
 gbox(c,NRX,403,270,76,"VERTICAL LIMITS");[[a&&arspcAlt(a.ceil),427],[a&&arspcAlt(a.floor),455]].forEach(([v,y])=>{const[s,u]=v||["_____|FT"," msl"];auxVal(c,s,NRT,y);const[n,k]=s.split("|");if(u)txt(c,"msl",NRT+txtW(c,n,17)+txtW(c,k||"",14)+7,y+1.5,14,C.cyn);});rect(c,NRT,440,103,1,"#A0A0A0");
 gbox(c,NRX,502,270,136,"FREQUENCIES");const w=arspcApt(a);txt(c,w?w.id:auxBlank(4),NRT,527,17,C.cyn);if(w)nrstFreqList(c,wptFreqs(w),613,557,3); }
if(typeof globalThis!=="undefined")Object.assign(globalThis,{nrstWx,nrstFreqs,nrstRows});
