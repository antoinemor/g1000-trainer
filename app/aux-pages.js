//==AUX PAGES== [Nav III guide p. 25-28, 34-43, 249-255, 568-575]
// Where a box or a line stands is measured on the guide's figures. Values with a small unit are written "146|KT".
const auxCut=s=>String(s).replace(/(GL\/HR|L\/HR|NM|KM|KT|KPH|FT|LCL|UTC|GL|M|L|IN)$/,"|$1");
function auxVal(c,s,x,y,o={}){ if(o.num&&numDraw(c,o.num,x,y,o.r?"r":"l"))return x; const[a,u]=String(s).split("|"),wa=txtW(c,a,17),w=wa+(u?txtW(c,u,14):0),x0=o.r?x-w:x,col=o.on?C.blk:o.col||C.cyn;
 if(o.on)rect(c,x0-2,y-10,w+4,20,C.cyn); txt(c,a,x0,y,17,col); if(u)txt(c,u,x0+wa,y+1.5,14,col); return x0; }
const auxLab=(c,s,x,y)=>txt(c,s,x,y,14,C.w);
const auxRow=(c,l,s,x,w,y,o={})=>{auxLab(c,l,x+7,y);return auxVal(c,s,x+w-8,y,{r:1,...o});};
const auxTip=(c,x,y,d,on)=>poly(c,[[x,y],[x-7*d,y-6.5],[x-7*d,y+6.5]],on?C.grn:"#505050");
// Off or on, each arrow green where the knob can still go [guide Fig 1-29]
function auxSwitch(c,s,x,y,on,less,more){ const w=txtW(c,s,17); auxTip(c,x-w-17,y,-1,less); auxVal(c,s,x-6,y,{r:1,on}); auxTip(c,x+4,y,1,more); }
function auxArrow(c,x,y,col=C.w){ rect(c,x,y-1.5,7,3,col); poly(c,[[x+13,y],[x+6,y-5],[x+6,y+5]],col); }
const auxBlank=n=>"_".repeat(n),two=n=>String(n).padStart(2,"0");
const auxClock=min=>{min=((Math.round(min)%1440)+1440)%1440;const h=Math.floor(min/60),z=S.setup.timeFmt==="UTC"?"UTC":"LCL";return S.setup.timeFmt==="LOCAL 12H"?(h%12||12)+":"+two(min%60)+(h<12?"AM":"PM"):two(h)+":"+two(min%60)+"|"+z;};
const auxOffset=()=>S.setup.timeFmt==="UTC"?0:parseInt(S.setup.timeOff)||0;
const auxMinutes=(ms=Date.now())=>{const d=new Date(ms+auxOffset()*3600e3);return d.getUTCHours()*60+d.getUTCMinutes()+d.getUTCSeconds()/60;};

const auxHM=h=>{if(!isFinite(h)||h<0)return"__:__";const m=Math.round(h*60);return two(Math.floor(m/60))+":"+two(m%60);};
const auxFuel=(g,n)=>isFinite(g)?(g*(S.setup.fuelU==="L"?3.785:1)).toFixed(n)+"|"+(S.setup.fuelU==="L"?"L":"GL"):auxBlank(3)+"|GL";
const auxDis=nm=>{const km=S.setup.disSpd==="KM/KPH",v=nm*(km?1.852:1),u=km?"|KM":"|NM";return!isFinite(v)?"__._"+u:v<99.95?v.toFixed(1)+u:Math.round(v)+u;}; // tenths up to 99.9 [guide p. 250]

// The field the cursor is on, by name. Each page keeps where it was
const AUX_AT={TRIP:"tripCursor",UTILITY:"utilCursor"};
const auxFields=()=>S.mfd.page==="TRIP"?tripFields():S.mfd.page==="UTILITY"?utilFields():[];
const auxField=()=>{const F=auxFields();return F[clamp(mfdSoftInit()[AUX_AT[S.mfd.page]]||0,0,F.length-1)];};
const auxOn=f=>S.mfd.cursorOn&&!S.mfd.menu&&auxField()===f;
function auxNext(d=1){ const m=mfdSoftInit(),k=AUX_AT[S.mfd.page]; m[k]=clamp((m[k]||0)+d,0,auxFields().length-1); return true; }

// --- Trip Planning [guide Fig 5-104 to 5-106, p. 249-252] ---
const TRIP_IN=["dep","gs","ff","fob","cas","alt","baro","tat"];
const tripSt=()=>S.mfd.tp??={fpl:0,leg:0,w:[null,null]}; // plan 00 is the active one; leg 0 all of it; waypoints not chosen are the ends of the active leg
const tripFields=()=>{const m=mfdSoftInit();return[...m.tripSel==="WPTS"?["w0","w1"]:["fpl","leg"],...m.tripMode==="MANUAL"?TRIP_IN:[]];};
function tripInputs(){ const m=mfdSoftInit(),auto={dep:auxMinutes(),gs:S.gs,ff:S.engine.ff,fob:S.engine.galRem??(S.engine.fuelL+S.engine.fuelR),cas:S.ias,alt:S.alt,baro:S.baro,tat:S.oat};
 return m.tripMode==="MANUAL"&&m.tripManual?{...auto,...m.tripManual}:auto; }
// The waypoints of the plan chosen and which leg is being flown; those of the leg chosen; the way from start to end
function tripWay(){ const m=mfdSoftInit(),t=tripSt(),own={id:"P.POS",lat:S.lat,lon:S.lon},at=id=>id==="P.POS"?own:id?wpt(id):null,dest=activeDest(),none={pts:[],way:[],before:[]};
 if(m.tripSel==="WPTS"){ const k=legTo(),a=at(t.w[0])||(k>0&&!S.directTo?planPt(k-1):dest&&own),b=at(t.w[1])||dest; return a&&b?{...none,from:a,to:b,way:[a,b],ends:[a,b]}:{...none,from:a,to:b}; }
 const plan=t.fpl?planView(S.mfd.catalog[t.fpl-1]).pts:S.directTo&&legTo()<0?[own,dest]:S.fpl.map((_,i)=>planPt(i)),pts=plan.filter(w=>w&&w.lat!=null),n=pts.length,leg=clamp(t.leg,0,Math.max(n-1,0));
 if(n<2)return{...none,pts,leg};
 if(t.fpl)return{pts,leg,from:pts[leg?leg-1:0],to:pts[leg||n-1],way:leg?[pts[leg-1],pts[leg]]:pts,before:pts.slice(0,(leg||n-1)+1),ends:leg?[pts[leg-1],pts[leg]]:n===2&&pts};
 const act=Math.max(pts.findIndex(p=>dest&&p.id===dest.id&&p.lat===dest.lat),1),to=pts[leg||n-1]; // from here, along the legs still to fly [guide p. 250]
 if(leg&&leg<act)return{...none,pts,leg,from:own,to,flown:true};
 const way=[own,...pts.slice(act,(leg||n-1)+1)]; return{pts,leg,from:own,to,way,before:way,ends:leg?[pts[leg-1],pts[leg]]:way.length===2&&way}; }
const tripEte=h=>{if(!isFinite(h))return"__:__";const s=Math.round(h*3600);return s>=3600?two(Math.floor(s/3600))+":"+two(Math.floor(s%3600/60)):two(Math.floor(s/60))+":"+two(s%60);}; // [guide p. 250]
function tripCalc(){ const m=mfdSoftInit(),inp=tripInputs(),w=tripWay(),go=w.way.length>1,sum=l=>l.slice(1).reduce((s,p,i)=>s+distNm(l[i],p),0);
 const dis=go?sum(w.way):NaN,ete=inp.gs>5?dis/inp.gs:NaN,active=m.tripSel==="FPL"&&!tripSt().fpl;
 // A stored plan: from the departure through every leg up to the one chosen; the active one: from now [guide p. 250]
 const etaMin=(active&&m.tripMode==="AUTO"?auxMinutes():inp.dep)+(m.tripSel==="FPL"&&tripSt().fpl&&go?sum(w.before)/inp.gs:ete)*60;
 const endur=inp.ff>.1?inp.fob/inp.ff:NaN,fuelReq=ete*inp.ff,pa=inp.alt+(29.92-inp.baro)*1000,isa=15-1.98*inp.alt/1000;
 const tas=m.tripMode==="MANUAL"?inp.cas*Math.sqrt((inp.tat+273.15)/288.15/Math.pow(1-6.8756e-6*pa,5.2559)):S.tas; // of a slow airplane
 return{inp,way:w,dis,ete,to:w.to,from:w.from?w.from.id:null,etaMin,dtk:w.ends?navAng((brgTo(w.ends[0],w.ends[1]))):"___°",
  esa:go?moraFt(alongWay(w.way)):null,eff:inp.ff>.1?inp.gs/inp.ff:NaN,endur,fuelReq,remFuel:inp.fob-fuelReq,remEndur:endur-ete,range:endur*inp.gs,densAlt:pa+118.8*(inp.tat-isa),tas}; }
function tripSetMode(mode){ const m=mfdSoftInit(); if(mode==="MANUAL"&&!m.tripManual)m.tripManual={...tripInputs()}; m.tripMode=mode; S.num=null; if(mode==="MANUAL")S.mfd.cursorOn=true; auxNext(0); return mode; }
function tripSelect(sel){ const m=mfdSoftInit(); m.tripSel=sel; m.tripCursor=0; S.num=S.wpe=null; S.mfd.cursorOn=true; } // the cursor in the first field [guide p. 252]
// How each input is entered: what it is multiplied by to be shown, its digits before and after the point, its unit
function tripNum(k){ const km=S.setup.disSpd==="KM/KPH",l=S.setup.fuelU==="L",mt=S.setup.altVs==="M/M MIN",sp=[km?1.852:1,3,0,km?"KPH":"KT"];
 return{gs:sp,cas:sp,ff:[l?3.785:1,3,1,l?"L/HR":"GL/HR"],fob:[l?3.785:1,3,0,l?"L":"GL"],alt:[mt?.3048:1,5,0,mt?"M":"FT"],baro:[1,2,2,"IN"]}[k]; }
function tripShow(k,v){ if(k==="dep")return auxClock(v); if(k==="tat")return S.setup.temp==="°F"?Math.round(v*9/5+32)+"°F":Math.round(v)+"°C"; const[f,,d,u]=tripNum(k); return(v*f).toFixed(d)+"|"+u; }
function tripEdit(k,d){ const m=mfdSoftInit(),t=tripSt(),v=m.tripManual||(m.tripManual={...tripInputs()}),set=x=>{m.tripManual[k]=x;auxNext();},s=Math.sign(d);
 if(k==="fpl"){ let i=t.fpl; do i+=s;while(i>0&&i<=99&&!(S.mfd.catalog[i-1]&&S.mfd.catalog[i-1].legs.length)); if(i>=0&&i<=99)Object.assign(t,{fpl:i,leg:0}); } // the plans there are [I]
 else if(k==="leg")t.leg=clamp(tripWay().leg+s,0,Math.max(tripWay().pts.length-1,0));
 else if(k[0]==="w")wpeOpen("MFD",d,"TRIP");
 else if(k==="dep"){ const h=Math.floor(v.dep/60)%24; numOpen("MFD",k,"00.60",two(h)+":"+two(Math.floor(v.dep%60)),(n,x)=>{const[a,b]=x.split(":").map(Number);if(a<24)set(a*60+b);}); }
 else if(k==="tat"){ const F=S.setup.temp==="°F"; numOpen("MFD",k,"+00..",signed(F?v.tat*9/5+32:v.tat,2)+(F?"°F":"°C"),n=>set(F?(n-32)*5/9:n)); }
 else{ const[f,n,dp,u]=tripNum(k),x=(v[k]*f).toFixed(dp).padStart(n+(dp?dp+1:0),"0"); numOpen("MFD",k,x.replace(/\d/g,"0")+".".repeat(u.length),x+u,q=>set(q/f)); } }
function tripGot(id){ tripSt().w[+auxField().slice(1)]=id; recall(id); return auxNext(); } // on to the second waypoint [guide p. 252]
function tripHere(){ if(mfdSoftInit().tripSel!=="WPTS")tripSelect("WPTS"); const f=auxField(); tripSt().w[f==="w1"?1:0]="P.POS"; if(f==="w0")auxNext(); }
function drawTrip(c){ const m=mfdSoftInit(),st=tripSt(),t=tripCalc(),i=t.inp,wm=m.tripSel==="WPTS",dim=wm?"#606060":C.cyn;
 gbox(c,26,23,820,314,"INPUT DATA");
 const up=S.mfd.orient; S.mfd.orient="N-UP"; try{procMapPreview(c,34,40,255,282,t.way.way.length>1?t.way.way:[S],t.way.way.length>1?null:S,{full:true});}finally{S.mfd.orient=up;}
 {const mode=m.tripMode==="AUTO"?"AUTOMATIC":"MANUAL",w0=txtW(c,"PAGE MODE - ",14),x=577-(w0+txtW(c,mode,17))/2;auxLab(c,"PAGE MODE - ",x,47);txt(c,mode,x+w0,46,17,C.cyn);}
 LN(c,315,58,839,58,"#A0A0A0",1);LN(c,315,136,556,136,"#A0A0A0",1);LN(c,578,71,578,325,"#A0A0A0",1);
 auxLab(c,"FPL",315,77);auxVal(c,wm?"__":two(st.fpl),351,77,{on:auxOn("fpl"),col:dim}); // neither is there with waypoints [guide Fig 5-106]
 auxLab(c,"LEG",428,77);auxVal(c,wm?"___":t.way.leg?two(t.way.leg):st.fpl?"CUM":"REM",464,77,{on:auxOn("leg"),col:dim});
 {const e=S.wpe&&S.wpe.use==="TRIP"&&S.wpe.unit==="MFD"&&auxField(),id=w=>w?w.id:auxBlank(5);if(e!=="w0")auxVal(c,id(t.way.from),315,107,{on:auxOn("w0")});auxArrow(c,428,107);if(e!=="w1")auxVal(c,id(t.way.to),457,107,{on:auxOn("w1")});}
 const L=[["DEP TIME","dep"],["GS","gs"],["FUEL FLOW","ff"],["FUEL ONBOARD","fob"]],R=[["CALIBRATED AS","cas"],["IND ALTITUDE","alt"],["PRESSURE","baro"],["TOTAL AIR TEMP","tat"]];
 L.forEach(([l,k],j)=>auxRow(c,l,tripShow(k,i[k]),308,256,168+30*j,{on:auxOn(k),num:k}));R.forEach(([l,k],j)=>auxRow(c,l,tripShow(k,i[k]),590,257,77+30*j,{on:auxOn(k),num:k}));
 const sun=t.to?sunTimes(t.to.lat,t.to.lon,new Date(),auxOffset()):{},sunAt=s=>/^\d\d:/.test(s||"")?auxClock(s.slice(0,2)*60+ +s.slice(3)):"__:__|LCL",box=(x,title,l)=>{gbox(c,x,361,256,284,title);l.forEach(([a,b],j)=>auxRow(c,a,b,x,256,385+30*j));};
 box(26,"TRIP STATS",[["DTK",t.dtk],["DIS",auxDis(t.dis)],["ETE",tripEte(t.ete)],["ETA",isFinite(t.etaMin)?auxClock(t.etaMin):"__:__|LCL"],["ESA",t.esa==null?auxBlank(5)+"|FT":auxCut(U.alt(t.esa))],["SUNRISE",sunAt(sun.sunrise)],["SUNSET",sunAt(sun.sunset)]]);
 box(308,"FUEL STATS",[["EFFICIENCY",isFinite(t.eff)?t.eff.toFixed(1):"__._"],["TOTAL ENDUR",auxHM(t.endur)],["REM FUEL",auxFuel(t.remFuel,0)],["REM ENDUR",auxHM(t.remEndur)],["FUEL REQ",auxFuel(t.fuelReq,1)],["TOTAL RANGE",auxDis(t.range)]]);
 box(590,"OTHER STATS",[["DENSITY ALT",auxCut(U.alt(t.densAlt))],["TRUE AIRSPEED",auxCut(U.spd(t.tas))]]); }

// --- Utility [guide Fig 1-31, 8-101, p. 41-43, 574-575] ---
// Reminders: `set` seconds to count down from, `rem` what is left; an event has a day and a minute of it instead
const SCHED_N=4,SCHED_NONE=()=>({text:"",type:"One Time",set:null,rem:null,day:null,min:null,done:false}),SCHED_TYPES=["One Time","Periodic","Event"]; // four on the page; whether it holds more [U]
const sched=()=>S.sched??=Array.from({length:SCHED_N},SCHED_NONE);
function schedKeep(){ try{ if(typeof localStorage!=="undefined")localStorage.setItem("g1000sched",JSON.stringify(sched())); }catch(e){} } // kept through a power cycle [guide p. 574]
try{ if(typeof localStorage!=="undefined"){const v=JSON.parse(localStorage.getItem("g1000sched")||"null"); if(Array.isArray(v)&&v.length===SCHED_N)S.sched=v.map(q=>({...SCHED_NONE(),...q,text:String(q&&q.text||"")}));} }catch(e){}
S.schedDue??=[]; // the messages waiting in the Alerts Window
const utilFields=()=>["dir","time","start","flight","dep",...sched().flatMap((q,i)=>q.type==="Event"?["m","t","d","h"].map(k=>"s"+i+k):["m","t","v"].map(k=>"s"+i+k))];
const schedAt=f=>/^s\d/.test(f)?sched()[+f[1]]:null;
const schedDay=q=>q.day==null?"__-___-__":clockStrings(new Date(q.day*864e5+432e5-auxOffset()*3600e3)).date; // noon of that day
const schedHms=s=>s==null?"___:__:__":fmtHMS(s).padStart(9,"0");
let _schedT=0;
function schedStep(h){ let due=false; sched().forEach((q,i)=>{ if(!q.text)return; const say=()=>{due=true;if(!S.schedDue.includes("SCHEDULER "+(i+1)+" - "+q.text))S.schedDue.push("SCHEDULER "+(i+1)+" - "+q.text);};
  if(q.type==="Event"){ if(q.done||q.day==null||q.min==null)return; const now=Date.now()+auxOffset()*3600e3; if(now>=q.day*864e5+q.min*6e4){q.done=true;say();} }
  else if(q.rem>0){ q.rem-=h; if(q.rem<=0){say();q.rem=q.type==="Periodic"?q.set:0;} } }); // periodic: from the start again [guide p. 574]
 _schedT+=h; if(due||_schedT>10){_schedT=0;schedKeep();} if(due)setAlerts([...S.alerts.filter(a=>!S.schedDue.includes(a)),...S.schedDue]); }
function schedSeen(){ if(!S.schedDue.length)return; const was=S.schedDue; S.schedDue=[]; setAlerts(S.alerts.filter(a=>!was.includes(a)),true); } // read, and gone [guide p. 575]
// The generic timer's direction, starting time and START?, what starts the flight timer and sets the departure time, then the reminders
function utilTurn(d){ const u=S.mfd.util,T=S.timer,f=auxField(),q=schedAt(f),k=q&&f[2],e=S.mfd.editing,pick=(key,opts,now)=>{S.mfd.editing={key,value:opts[(opts.indexOf(e?e.value:now)+d+opts.length)%opts.length]};},on=["PWR-ON","IN-AIR"],hms=s=>{const[a,b,x]=s.split(":").map(Number);return a*3600+b*60+x;};
 if(f==="dir"){if(!T.running)pick("dir",["UP","DOWN"],T.mode);}
 else if(f==="time"){if(!T.running)numOpen("MFD","timer","00.60.60",fmtHMS(T.elapsed),(v,s)=>{T.elapsed=T.preset=hms(s);});}
 else if(f==="flight")pick(f,on,u.flightCrit); else if(f==="dep")pick(f,on,u.depCrit);
 else if(k==="m"){S.mfd.schedClr=null;numOpen("MFD",f,"A".repeat(20),q.text.padEnd(20).slice(0,20),(v,s)=>{q.text=s.trim();schedKeep();});}
 else if(k==="t")pick(f,SCHED_TYPES,q.type);
 else if(k==="v")numOpen("MFD",f,"000.60.60",q.set==null?"000:00:00":schedHms(q.set),(v,s)=>{q.set=q.rem=hms(s);schedKeep();});
 else if(k==="d")S.mfd.editing={key:f,value:(e?e.value:q.day??Math.floor((Date.now()+auxOffset()*3600e3)/864e5))+(e||q.day!=null?d:0)}; // a day at a time, from today [I]
 else if(k==="h")numOpen("MFD",f,"00.60",q.min==null?"00:00":two(Math.floor(q.min/60))+":"+two(q.min%60),(v,s)=>{const[a,b]=s.split(":").map(Number);if(a<24){Object.assign(q,{min:a*60+b,done:false});schedKeep();}}); }
function utilEnt(){ const u=S.mfd.util,f=auxField(),q=schedAt(f),e=S.mfd.editing; S.mfd.editing=false;
 if(f==="start")return timerEnt();
 if(!q){ if(e&&f==="dir")timerDir(e.value); else if(e&&f==="flight")u.flightCrit=e.value; else if(e)u.depCrit=e.value; return; }
 if(S.mfd.schedClr===f){S.mfd.schedClr=null;sched()[+f[1]]=SCHED_NONE();return schedKeep();} // cleared, then ENT: deleted [guide p. 575]
 if(!e)return auxNext(); // ENT again goes to the next field [guide p. 574]
 if(f[2]==="t"){if(e.value!==q.type)Object.assign(q,{type:e.value,rem:q.set,done:false});}else Object.assign(q,{day:e.value,done:false}); schedKeep(); }
function utilClr(){ const f=auxField(),q=schedAt(f); if(!S.mfd.cursorOn||!q||f[2]!=="m"||!q.text)return false; S.mfd.schedClr=S.mfd.schedClr===f?null:f; return true; } // cleared, and back again
function drawUtility(c){ const u=S.mfd.util,t=S.mfd.trip,T=S.timer,e=S.mfd.editing||{},of=(k,v)=>e.key===k?e.value:v;
 gbox(c,26,24,398,104,"TIMERS");const dir=of("dir",T.mode);
 auxLab(c,"GENERIC",33,48);auxVal(c,dir==="DOWN"?"DN":dir,205,48,{r:1,on:auxOn("dir")});
 rect(c,231,35,79,26,C.blk,"#A0A0A0");{const p=timerPrompt();auxVal(c,p,270-txtW(c,p,17)/2,48,{on:auxOn("start")});}
 auxVal(c,fmtHMS(T.elapsed),416,48,{r:1,on:auxOn("time"),num:"timer"});
 auxLab(c,"FLIGHT",33,78);auxVal(c,of("flight",u.flightCrit),200,78,{on:auxOn("flight")});auxVal(c,fmtHMS(u.timer),416,78,{r:1});
 auxLab(c,"DEPARTURE TIME",33,108);auxVal(c,of("dep",u.depCrit),200,108,{on:auxOn("dep")});auxVal(c,u.depTime?auxClock(auxMinutes(u.depTime)):"__:__|LCL",416,108,{r:1});
 gbox(c,26,152,398,134,"TRIP STATISTICS");const km=S.setup.disSpd==="KM/KPH",one=(v,a,b)=>(v*(km?1.852:1)).toFixed(1)+"|"+(km?b:a);
 [["ODOMETER",one(t.odo,"NM","KM")],["TRIP ODOMETER",one(t.tripOdo,"NM","KM")],["TRIP AVERAGE GS",one(t.tripTime>1?t.tripOdo/(t.tripTime/3600):0,"KT","KPH")],["MAXIMUM GS",one(t.maxGs,"KT","KPH")]].forEach(([l,v],i)=>auxRow(c,l,v,26,398,176+30*i));
 gbox(c,26,310,398,44,"FLIGHT DATA LOGGER");auxRow(c,"STATUS","CONFIGURED OFF",26,398,334); // nothing is logged here [guide Fig 1-31]
 gbox(c,450,24,397,554,"SCHEDULER");sched().forEach((q,i)=>{const y=48+134*i,f=k=>"s"+i+k,ev=q.type==="Event",row=(l,s,j,k)=>auxRow(c,l,s,450,397,y+30*j,k?{on:auxOn(f(k)),num:f(k)}:{});
  row("MESSAGE",q.text&&S.mfd.schedClr!==f("m")?q.text:auxBlank(20),0,"m");row("TYPE",of(f("t"),q.type),1,"t");
  if(ev){row("DATE",schedDay({day:of(f("d"),q.day)}),2,"d");row("TIME",q.min==null?"__:__|LCL":auxClock(q.min),3,"h");}else{row("TIME",schedHms(q.set),2,"v");row("REM",schedHms(q.rem==null?null:Math.ceil(q.rem)),3);}
  LN(c,457,y+108,833,y+108,"#A0A0A0",1);}); }

// --- GPS Status [guide Fig 1-20, 5-107 to 5-109, p. 25-28, 253-255] ---
// Synthetic: satellite, azimuth, elevation, strength 0-1, and u used, r ready, f found, x excluded [guide p. 26]. The last three are WAAS's
const GPS_SATS=[[1,350,8,.05,"f"],[2,32,14,.13,"f"],[4,58,41,.62,"u"],[5,96,30,.55,"u"],[7,121,22,.38,"u"],[9,150,55,.71,"u"],[11,171,17,.34,"x"],[14,204,48,.66,"u"],[16,232,12,.27,"f"],[20,251,33,.58,"u"],[22,287,66,.82,"u"],[27,318,25,.44,"r"],[131,222,37,.52,"r"],[133,245,58,.76,"u"],[135,262,20,.41,"u"]];
const sbasSt=()=>mfdSoftInit().sbas??=[true,true,true]; // EGNOS, MSAS, WAAS [guide Fig 5-108]
const sbasOk=()=>sbasSt()[2]&&gpsOk(mfdSoftInit().gpsRx); // over here only WAAS is received
const raimDate=d=>clockStrings(d).date,raimTime=()=>{const m=mfdSoftInit();return m.raim.time||auxClock(auxMinutes()).split("|")[0];};
function raimSet(k,v){ const m=mfdSoftInit(); m.raim[k]=v; m.raimState="COMPUTE RAIM?"; m.raimCur=["wpt","time","date"].indexOf(k)+1; return true; }
const raimText=()=>{const m=mfdSoftInit();return m.raimState!=="COMPUTE"?m.raimState:S.time-m.raimAt<3?"COMPUTING AVAILABILITY":!gpsOk(m.gpsRx)?"RAIM NOT AVAILABLE":"RAIM AVAILABLE";}; // how long it takes [I]
function gpsTurn(d,outer){ const m=mfdSoftInit(); if(outer){if(m.gpsView==="RAIM")m.raimCur=clamp(m.raimCur+d,0,3);else m.sbasCur=clamp(m.sbasCur+d,0,2);return;} if(m.gpsView!=="RAIM")return;
 if(m.raimCur===0)wpeOpen("MFD",d,"RAIM");
 else if(m.raimCur===1)numOpen("MFD","raim","00.60",m.raim.time||two(Math.floor(auxMinutes()/60))+":"+two(Math.floor(auxMinutes()%60)),(v,s)=>{if(+s.slice(0,2)<24)raimSet("time",s);});
 else if(m.raimCur===2)S.mfd.editing={key:"raim",value:new Date(+(m.editing?m.editing.value:m.raim.date||new Date())+d*864e5)}; } // a day at a time [I]
function gpsEnt(){ const m=mfdSoftInit(),e=S.mfd.editing; S.mfd.editing=false; if(m.gpsView!=="RAIM"){if(S.mfd.cursorOn)sbasSt()[m.sbasCur]=!sbasSt()[m.sbasCur];return;} // a box checked or not [guide p. 28]
 if(e)raimSet("date",e.value); else if(m.raimCur<3)m.raimCur++; else Object.assign(m,{raimState:"COMPUTE",raimAt:S.time}); }
function drawGPS(c){ const m=mfdSoftInit(),rx=m.gpsRx,bad=!gpsOk(rx),diff=sbasOk(),sb=sbasSt(),cx=153,cy=192,fill={u:C.grn,r:C.cyn};
 const sats=GPS_SATS.map(([n,az,el,s,k])=>[n,az,el,bad||n>100&&!sb[2]?0:s,bad||n>100&&!sb[2]?"f":k]);
 gbox(c,26,25,256,334,"CONSTELLATION");rect(c,191,26,90,24,"#202020","#A0A0A0");txt(c,"NORTH UP",236,38,17,C.w,"c");
 for(const r of[117,64,12]){c.beginPath();c.arc(cx,cy,r,0,7);c.strokeStyle="#A0A0A0";c.lineWidth=1;c.stroke();}
 for(const[n,az,el,,k]of sats){const r=117*(90-el)/90,a=az*Math.PI/180,x=cx+r*Math.sin(a),y=cy-r*Math.cos(a),col=fill[k];LN(c,x-23,y,x+23,y,col||C.cyn,1.5);c.beginPath();c.ellipse(x,y,17,9,0,0,7);c.fillStyle=col||C.blk;c.fill();c.strokeStyle=C.cyn;c.lineWidth=1;c.stroke();txt(c,String(n).padStart(3,"0"),x,y,14,col?C.blk:C.cyn,"c");}
 gbox(c,308,25,256,334,"SATELLITE STATUS");const nm=S.setup.disSpd==="KM/KPH"?"KM":"NM",ft=v=>bad?auxBlank(3)+"|FT":auxCut(U.alt(v)),row=(l,s,y,o)=>auxRow(c,l,s,308,256,y,o); // the figures' own numbers: nothing here measures them
 row("EPU",bad?"_.__|"+nm:((diff?.03:.05)*(nm==="KM"?1.852:1)).toFixed(2)+"|"+nm,53);row("HDOP",bad?"_._":diff?"0.7":"1.4",79);row("HFOM",ft(diff?16:33),104);row("VFOM",ft(diff?23:46),130);LN(c,315,154,556,154,"#A0A0A0",1);
 const P=bad?["_ __°__.__'","____°__.__'"]:posText(S);row("POSITION",P[0],180);auxVal(c,P[1],556,199,{r:1});
 {const k=clockStrings(),u=k.zone==="UTC"?"UTC":"LCL";row("TIME",/M$/.test(k.hms)?k.hms:k.hms+"|"+u,250);}row("ALT GSL",bad?auxBlank(5)+"|FT":auxCut(U.alt(S.altTrue)),277);
 row("GROUND SPEED",bad?auxBlank(3)+"|KT":(S.gs*(nm==="KM"?1.852:1)).toFixed(1)+(nm==="KM"?"|KPH":"|KT"),308);row("TRACK",bad?"___°":navAng((S.trk)),336);
 gbox(c,590,25,256,154,"GPS STATUS");auxRow(c,"ACTIVE GPS","GPS"+rx,590,256,53);auxRow(c,"GPS SOLUTION",bad?"ACQUIRING":diff?"3D DIFF NAV":"3D NAV",590,256,110);auxRow(c,"SBAS",!sb.some(Boolean)?"DISABLED":diff?"ACTIVE":"INACTIVE",590,256,140);
 if(m.gpsView==="RAIM"){gbox(c,590,203,256,156,"RAIM PREDICTION");const on=i=>S.mfd.cursorOn&&m.raimCur===i,s=raimText();
  auxRow(c,"WAYPOINT",m.raim.wpt||"P.POS",590,256,227,{on:on(0)});auxRow(c,"ARV TIME",m.raim.time?m.raim.time+"|"+(auxOffset()||S.setup.timeFmt!=="UTC"?"LCL":"UTC"):auxClock(auxMinutes()),590,256,257,{on:on(1),num:"raim"});auxRow(c,"ARV DATE",raimDate(m.editing?m.editing.value:m.raim.date),590,256,287,{on:on(2)});
  const w=txtW(c,s,17);if(s==="COMPUTE RAIM?")rect(c,718-w/2-9,316,w+18,28,C.blk,"#A0A0A0");auxVal(c,s,718-w/2,330,{on:on(3)});}
 else{gbox(c,590,203,256,156,"SBAS SELECTION");["EGNOS","MSAS","WAAS"].forEach((s,i)=>{const y=238+30*i;rect(c,612,y-6,12,12,C.blk,"#A0A0A0");if(sb[i]){LN(c,614,y-1,618,y+4,C.w,2);LN(c,618,y+4,627,y-9,C.w,2);}auxVal(c,s,641,y,{on:S.mfd.cursorOn&&m.sbasCur===i});});}
 gbox(c,26,383,820,257,"GPS SIGNAL STRENGTH");rect(c,33,395,805,208,null,C.w);for(let i=1;i<4;i++)LN(c,33,395+52*i,838,395+52*i,"#A0A0A0",1);
 sats.forEach(([n,,,s,k],i)=>{const x=48+52*i,h=Math.round(208*s),y=603-h;if(s){rect(c,x,y,38,h,fill[k]||C.blk,k==="f"||k==="x"?C.cyn:null);
   if(k==="x")for(let a=0;a<38;a+=4)for(let b=0;b<h-1;b+=4)if((a+b)/4%2)rect(c,x+a,y+b+1,2,2,C.cyn); // the airplane's receiver leaves it out [guide p. 26]
   if(diff&&(k==="u"||k==="r")&&n!==27)txt(c,"D",x+19,592,17,C.blk,"c");}
  txt(c,s||!(n>100)?String(n).padStart(3,"0"):"___",x+19,617,14,C.w,"c");}); }

// --- Positions, as System Setup says [guide p. 36] ---
function posText(w){ const f=S.setup.posFmt; if(f==="MGRS")return mgrs(w); if(f!=="DMS")return[wptLL(w.lat,"N","S",1),wptLL(w.lon,"E","W")];
 const one=(v,p,n,k)=>{let s=Math.round(Math.abs(v)*36000)/10;const d=Math.floor(s/3600),mi=Math.floor((s-d*3600)/60);s-=d*3600+mi*60;return(v<0?n:p)+(k===2?" ":"")+String(d).padStart(k,"0")+"°"+two(mi)+"'"+s.toFixed(1).padStart(4,"0")+'"';}; return[one(w.lat,"N","S",2),one(w.lon,"E","W",3)]; }
// The military grid: UTM on WGS 84 (NGA.STND.0037), its square and five digits each way
function mgrs({lat,lon}){ const z=Math.floor((lon+180)/6)+1,r=Math.PI/180,a=6378137,e2=.00669437999014,ep=e2/(1-e2),p=lat*r,s=Math.sin(p),cs=Math.cos(p),t=Math.tan(p)**2,cc=ep*cs*cs,A=cs*(lon-(z*6-183))*r,n=a/Math.sqrt(1-e2*s*s);
 const M=a*((1-e2/4-3*e2**2/64-5*e2**3/256)*p-(3*e2/8+3*e2**2/32+45*e2**3/1024)*Math.sin(2*p)+(15*e2**2/256+45*e2**3/1024)*Math.sin(4*p)-35*e2**3/3072*Math.sin(6*p));
 const E=.9996*n*(A+(1-t+cc)*A**3/6+(5-18*t+t*t+72*cc-58*ep)*A**5/120)+5e5,N0=.9996*(M+n*Math.tan(p)*(A*A/2+(5-t+9*cc+4*cc*cc)*A**4/24+(61-58*t+t*t+600*cc-330*ep)*A**6/720)),N=N0<0?N0+1e7:N0;
 const col="ABCDEFGHJKLMNPQRSTUVWXYZ"[(z-1)%3*8+Math.floor(E/1e5)-1],row="ABCDEFGHJKLMNPQRSTUV"[(Math.floor(N/1e5)+(z%2?0:5))%20],band="CDEFGHJKLMNPQRSTUVWX"[clamp(Math.floor((lat+80)/8),0,19)],five=v=>String(Math.floor(v%1e5)).padStart(5,"0");
 return[z+band+" "+col+row,five(E)+" "+five(N)]; }

// --- System Setup [guide Fig 1-29, p. 34-40] ---
const SETUP_SHOW={"LOCAL 12H":"LOCAL 12hr","LOCAL 24H":"LOCAL 24hr",MAGNETIC:"MAGNETIC|(°)",TRUE:"TRUE|(°)","NM/KT":"NAUTICAL|(NM,KT)","KM/KPH":"METRIC|(KM,KPH)","FT/FPM":"FEET|(FT,FPM)","M/M MIN":"METERS|(M,MPM)","°C":"CELSIUS|(°C)","°F":"FAHRENHEIT|(°F)",GAL:"GALLONS|(GL,GL/HR)",L:"LITERS|(L,L/HR)",LB:"POUNDS|(LB)",KG:"KILOGRAMS|(KG)",DM:"HDDD°MM.MM'",DMS:"HDDD°MM'SS.S\""};
const setupShow=(k,v)=>SETUP_SHOW[v]||(/^\d/.test(v)?auxCut(v):v);
const setupField=()=>SETUP_FIELDS[clamp(S.setupCursor,0,SETUP_FIELDS.length-1)];
function drawSETUP(c){ const k=clockStrings(),e=S.mfd.editing,on=f=>S.mfd.cursorOn&&setupField().key===f,v=f=>S.setup[f];let list=null;
 const val=(f,x,y)=>{auxVal(c,setupShow(f,v(f)),x,y,{r:1,on:on(f),num:f});if(e&&e.key===f)list=[f,x,y];},row=(l,f,x,y)=>{auxLab(c,l,x+7,y);val(f,x+248,y);},sw=(f,x,y)=>auxSwitch(c,v(f),x,y,on(f),v(f)==="ON",v(f)!=="ON");
 gbox(c,26,21,256,134,"DATE / TIME");auxRow(c,"DATE",k.date,26,256,45);auxRow(c,"TIME",/M$/.test(k.hms)?k.hms:k.hms+"|"+k.zone,26,256,75);row("TIME FORMAT","timeFmt",26,105);row("TIME OFFSET","timeOff",26,135);
 gbox(c,26,176,256,254,"DISPLAY UNITS");row("NAV ANGLE","navAngle",26,200);auxRow(c,"MAG VAR",Math.abs(Math.round(S.magvar))+"°"+(S.magvar<0?"W":"E"),26,256,230); // worked out, not chosen
 [["DIS, SPD","disSpd"],["ALT, VS","altVs"],["TEMP","temp"],["FUEL","fuelU"],["WEIGHT","weight"],["POSITION","posFmt"]].forEach(([l,f],i)=>row(l,f,26,260+30*i));
 gbox(c,26,451,256,44,"BARO TRANSITION ALERT");sw("baroTrans",81,475);auxLab(c,"ALTITUDE",113,475);val("baroAlt",274,475);
 gbox(c,308,21,256,224,"AIRSPACE ALERTS");row("ALTITUDE BUFFER","altBuf",308,45);
 [["CLASS B/TMA","clsB"],["CLASS C/TCA","clsC"],["CLASS D","clsD"],["RESTRICTED","restr"],["MOA (MILITARY)","moa"],["OTHER/ADIZ","other"]].forEach(([l,f],i)=>{auxLab(c,l,315,75+30*i);sw(f,547,75+30*i);});
 gbox(c,308,266,256,44,"ARRIVAL ALERT");sw("arvAlert",363,290);val("arvDist",556,290);
 gbox(c,308,331,256,44,"AUDIO ALERT");row("VOICE","voice",308,355);
 gbox(c,308,399,256,44,"FLIGHT DIRECTOR");auxRow(c,"FORMAT ACTIVE","SNGL CUE",308,256,423); // not the pilot's to select [guide p. 37]
 gbox(c,308,467,256,74,"PAGE NAVIGATION");auxLab(c,"CHANGE ON 1st CLICK",315,491);sw("pageNav",554,491);auxLab(c,"TIMEOUT SECONDS",315,521);{const n=v("pageNavTimeout");auxTip(c,517,521,-1,n>2);auxVal(c,n,548,521,{r:1,on:on("pageNavTimeout")});auxTip(c,558,521,1,n<10);}
 gbox(c,590,21,256,134,"MFD DATA BAR FIELDS");for(let i=1;i<5;i++)row("FIELD "+i,"db"+i,590,15+30*i);
 gbox(c,590,176,256,74,"GPS CDI");row("SELECTED","cdiSel",590,200);auxRow(c,"SYSTEM CDI",cdiFullScale().toFixed(2)+"|NM",590,256,230);
 gbox(c,590,271,256,44,"COM CONFIG");row("CHANNEL SPACING","comSpace",590,295);
 gbox(c,590,336,256,74,"NEAREST APT");row("RNWY SURFACE","rwySurf",590,360);row("MIN LENGTH","minLen",590,390);
 // The choices, while one is being changed [guide p. 35-38]
 if(list){const f=setupField(),items=f.opts.map(o=>setupShow(f.key,o).split("|")).map(([a,b])=>[a,b||""]),w=Math.max(...items.map(([a,b])=>txtW(c,a,17)+(b?txtW(c,b,14)+7:0)))+34+(items.length>8?12:0);pickList(c,list[1]-w+14,list[2]+12,{items,at:f.opts.indexOf(e.value)},8,640);} }

// The setting flashes from climbing through the transition altitude on a local one, or descending through it
// on STD, after having been 500 ft past it on the other side, until it is changed [guide p. 54-55, Fig 2-10]
function baroStep(){ const ta=parseInt(S.setup.baroAlt)||18000; if(S.setup.baroTrans!=="ON"){S.baroAlert=false;S.baroSide=null;return;}
 if(S.alt<=ta-500)S.baroSide="LOW"; else if(S.alt>=ta+500&&S.baroSide!=="LOW")S.baroSide="HIGH";
 if(S.baroSide==="LOW"&&S.alt>=ta){S.baroSide=null;if(!S.baroStd)S.baroAlert=true;} else if(S.baroSide==="HIGH"&&S.alt<ta){S.baroSide=null;if(S.baroStd)S.baroAlert=true;} }

// --- System Status [guide Fig 1-30, p. 40-41] ---
// The units there are and whether they answer; their numbers and versions are not known here
function lruRows(){ const f=failOn,rx=n=>f("gia"+n); return[["COM1",f("com1")||rx(1)],["COM2",f("com2")||rx(2)],["GCU",false],["GDC1",f("adc")],["GDL69",false],["GEA1",f("gea")],["GIA1",rx(1)],["GIA2",rx(2)],["GMA1",false],["GMU1",f("magnetometer")],["GPS1",f("gps1")||rx(1)],["GPS2",f("gps2")||rx(2)],["GRS1",f("ahrs")],["GS1",f("gs1")||rx(1)],["GS2",f("gs2")||rx(2)],["GTX1",f("xpdr")],["MFD1",f("mfdDisplay")],["NAV1",f("nav1")||rx(1)],["NAV2",f("nav2")||rx(2)],["PFD1",f("pfdDisplay")]]; }
const LRU_VIS=16,DB_VIS=13;
// A database's dates [guide Fig 8-17, B-8]: the FAA's cycles of 28 days are numbered in the year, obstacles are for 56; charts stop 180 days
// after they expire [p. 545]. Past its last day a date is yellow
const dbDay=t=>{const d=new Date(t);return String(d.getUTCDate()).padStart(2,"0")+"-"+["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"][d.getUTCMonth()]+"-"+String(d.getUTCFullYear()).slice(2);};
function dbDates(cycle,kind,now=Date.now()){ const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(cycle||"")||(kind==="FLITECHARTS"&&(q=>q&&[0,"20"+q[3],q[1],q[2]])(/(\d\d)\/(\d\d)\/(\d\d)/.exec((globalThis.CHART_META||{}).effective||""))); if(!m)return null;
 const day=864e5,at=Date.UTC(+m[1],m[2]-1,+m[3]),end=at+(kind==="OBSTACLE"?56:28)*day,n=Math.floor((at-Date.UTC(+m[1],0,1))/day/28)+1;
 return[["CYCLE",kind==="OBSTACLE"?dbDay(at).slice(7)+"B"+Math.ceil(n/2):m[1].slice(2)+String(n).padStart(2,"0")],["EFFECTIVE",dbDay(at),now<at],["EXPIRES",dbDay(end),now>=end],...kind==="FLITECHARTS"?[["DISABLES",dbDay(end+180*day),now>=end+180*day]]:[]]; }
if(typeof globalThis!=="undefined")globalThis.dbDates=dbDates; // for the harness
function dbRows(){ const cyc=v=>typeof v!=="undefined"&&v?v.cycle:null,D=[["NAVIGATION",...NAVD.points?[NAVD.region,NAVD.cycle]:["NORTHEAST USA",cyc(globalThis.FAA_META)]],["OBSTACLE",...NAVD.obstacles?[NAVD.region,NAVD.cycle]:["NORTHEAST USA",cyc(globalThis.OBSTACLE_META)]],["TERRAIN",svt.region,null],["FLITECHARTS",globalThis.CHART_META?"NORTHEAST USA":null,cyc(globalThis.CHART_META)]]; // the FAA's and USGS's files loaded here
 return D.flatMap(([t,r,y])=>[["#",t],["REGION",r||auxBlank(9)],...dbDates(y,t)||(t==="TERRAIN"?[["VERSION",auxBlank(4)]]:[["CYCLE",y||auxBlank(4)]])]); }
function sysTurn(d){ const m=mfdSoftInit(),n={LRU:lruRows().length-LRU_VIS,DB:dbRows().length-DB_VIS}[m.sysWindow]||0; m.sysCursor=clamp((m.sysCursor||0)+d,0,Math.max(n,0)); }
function sysPick(w){ const m=mfdSoftInit(); if(w!==m.sysWindow)m.sysCursor=0; m.sysWindow=w; m.cursorOn=true; }
function drawSystem(c){ const m=mfdSoftInit(),top=w=>m.sysWindow===w?m.sysCursor||0:0,L=lruRows(),D=dbRows(),a=top("LRU"),b=top("DB");
 gbox(c,12,25,436,626,"LRU INFO");txt(c,"STATUS",182,50,14,C.w,"c");txt(c,"SERIAL NUMBER",282,50,14,C.w,"c");txt(c,"VERSION",429,50,14,C.w,"r");
 L.slice(a,a+LRU_VIS).forEach(([n,bad],i)=>{const y=79+36*i;auxLab(c,n,21,y);if(bad){LN(c,188,y-10,208,y+10,"#FF2020",4);LN(c,208,y-10,188,y+10,"#FF2020",4);}else{LN(c,189,y+3,196,y+12,C.grn,4);LN(c,196,y+12,207,y-11,C.grn,3);}auxVal(c,auxBlank(8),343,y,{r:1});auxVal(c,auxBlank(4),429,y,{r:1});}); // [guide p. 40]
 winScroll(c,72,632,a,LRU_VIS,L.length,438);
 gbox(c,474,23,372,194,"AIRFRAME");[["AIRFRAME",acft().name||S.aircraft],["SYS SOFTWARE VERSION",auxBlank(7)],["CONFIGURATION ID",auxBlank(8)],["CRG PART NUMBER",auxBlank(16)],["SYSTEM ID",auxBlank(9)],["CHECKLIST",auxBlank(13)]].forEach(([l,v],i)=>auxRow(c,l,v,474,365,47+30*i));
 gbox(c,474,247,372,404,m.sysDb.replace(" DB"," DATABASE"));D.slice(b,b+DB_VIS).forEach(([l,v,old],i)=>{const y=272+30*i;if(l==="#"){if(i)LN(c,481,y-15,836,y-15,"#A0A0A0",1);auxLab(c,v,481,y);}else{auxLab(c,l,511,y);if(old)txt(c,v,831,y,17,C.yel,"r");else auxVal(c,v,831,y,{r:1});}});
 winScroll(c,264,638,b,DB_VIS,D.length,838); }

// --- XM Radio and XM Information [guide Fig 8-94 to 8-100, p. 568-573] ---
// There is no receiver: the channels are made up, five to a category of the guide's Fig 8-96
const XM_KINDS=["Decades","Country","Hits","Christian","Rock","Urban","Jazz&Blues","Lifestyle","Dance"],XM_CATS=["All Categories",...XM_KINDS,"Presets"];
const XM_CHANNELS=[{n:1,name:"Preview",kind:""},...XM_KINDS.flatMap((kind,k)=>[1,2,3,4,5].map(i=>({n:3+5*k+i,name:kind+" "+i,kind})))].map(q=>({...q,artist:"Artist "+q.n,title:"Title "+q.n}));
const xmNow=()=>XM_CHANNELS.find(q=>q.n===S.mfd.xm.ch)||XM_CHANNELS[0];
function xmList(cat=S.mfd.xm.cat){ const m=mfdSoftInit(),P=Object.values(m.xmPresets); return XM_CHANNELS.filter(q=>cat==="Presets"?P.includes(q.n):XM_KINDS.includes(cat)?q.kind===cat:true); }
function xmTune(n){ if(XM_CHANNELS.some(q=>q.n===n))S.mfd.xm.ch=n; } // a number with no channel changes nothing [I]
function xmStep(d,from=S.mfd.xm.ch){ const L=xmList(),i=L.findIndex(q=>q.n===from); return L.length?L[i<0?0:clamp(i+d,0,L.length-1)].n:from; }
const xmHeld=()=>S.gs>30&&S.ias<80; // muted through the takeoff, so that the stall warning is heard [guide p. 573]
function xmMuteKey(on){ if(!xmHeld())mfdSoftInit().xmMute=on; }
function xmVol(d){ const m=mfdSoftInit(); if(!xmHeld()&&!m.xmMute)m.xm.vol=clamp(m.xm.vol+5*d,0,100); } // steps of 5% [I]
// The large knob goes through the channels, the small one through the categories, or the volume once VOL is pressed [guide p. 570-572].
// With no cursor and no softkey pressed the knobs still turn the pages [I]
function xmTurn(d,outer){ const m=mfdSoftInit(),e=m.editing,soft=S.mfdSoft>=5&&S.mfdSoft<=8; m.xmSoftAt=S.time; if(m.xm.mode==="INFO")return m.cursorOn;
 if(!outer&&S.mfdSoft===7){xmVol(d);return true;} if(!m.cursorOn&&(outer||!soft))return false;
 if(outer)m.editing={key:"ch",value:xmStep(d,e&&e.key==="ch"?e.value:undefined)}; else m.editing={key:"cat",value:XM_CATS[clamp(XM_CATS.indexOf(e&&e.key==="cat"?e.value:m.xm.cat)+d,0,XM_CATS.length-1)]}; return true; }
function xmEnt(){ const m=mfdSoftInit(),e=m.editing; m.editing=false; if(!e)return; if(e.key==="ch")xmTune(e.value); else m.xm.cat=e.value; }
const XM_WX=[["AIRMET","CANADA","CITY","CLD TOP","COUNTY","CYCLONE"],["ECHO TOP","FRZ LVL","LTNG","METAR","NEXRAD","RADAR CVRG"],["SCIT","SIGMET","SFC","TAF","TFR","WIND"],["ICING/SLD","TURBULENCE","AIREPS","PIREPS"]]; // [guide Fig 6-1]
function drawXM(c){ const m=mfdSoftInit(),x=m.xm,e=m.editing;
 if(x.mode==="INFO"){ const box=(X,y,w,t,s)=>{gbox(c,X,y,w,50,t);txt(c,s,X+23,y+28,17,C.cyn);};
  box(6,48,270,"DATA RADIO ID",auxBlank(8));box(597,48,270,"AUDIO RADIO ID",auxBlank(8));box(6,122,270,"DATA SIGNAL STRENGTH",auxBlank(8));box(597,122,270,"AUDIO SIGNAL STRENGTH",auxBlank(8));box(6,196,861,"SERVICE CLASS",auxBlank(11)); // no receiver, no numbers
  gbox(c,6,270,861,250,"WEATHER PRODUCTS");XM_WX.forEach((l,i)=>l.forEach((s,j)=>{const X=27+212*i,y=307+35*j;rect(c,X,y-5,11,11,C.grn,"#A0A0A0");txt(c,s,X+20,y,17,C.cyn);}));
  return box(6,544,861,"INSTRUCTION","When activation has been completed, press the LOCK softkey to lock the activation."); }
 const now=xmNow(); gbox(c,6,24,861,56,"ACTIVE CHANNEL");
 [[29,44,now.artist],[29,67,now.title],[340,44,"XM"+String(now.n).padStart(3)],[340,67,now.name],[700,44,now.kind]].forEach(([X,y,s])=>txt(c,s,X,y,17,C.cyn));
 gbox(c,6,104,861,494,"CHANNELS");[["CHANNEL",47],["NAME",274],["TITLE",465],["CATEGORY",656]].forEach(([s,X])=>txt(c,s,X,129,17,C.w));LN(c,47,150,817,150,"#A0A0A0",1);
 const L=xmList(),at=e&&e.key==="ch"?e.value:x.ch,k=Math.max(L.findIndex(q=>q.n===at),0),top=clamp(k-6,0,Math.max(L.length-14,0));
 L.slice(top,top+14).forEach((q,i)=>{const y=171+30*i,on=q.n===at&&m.cursorOn;if(on)rect(c,45,y-10,772,20,C.cyn);if(q.n===x.ch)auxArrow(c,9,y);[[q.n,47],[q.name,83],[q.artist,274],[q.title,465],[q.kind,656]].forEach(([s,X])=>txt(c,String(s),X,y,17,on?C.blk:C.cyn));});
 winScroll(c,168,564,top,14,L.length,854);
 gbox(c,6,622,230,50,"CATEGORY");txt(c,x.cat.toUpperCase(),13,651,17,C.cyn);
 gbox(c,256,622,318,50,"VOLUME");if(m.xmMute)txt(c,"MUTE",276,651,17,C.cyn);else{for(let i=0;i<20;i++){const f=clamp(x.vol/5-i,0,1);if(f)rect(c,267+12.5*i,635,10*f,32,C.cyn);rect(c,267+12.5*i,635,10,32,null,C.w);}txt(c,x.vol+"%",528,651,17,C.cyn);}
 if(e&&e.key==="cat")pickList(c,13,380,{items:XM_CATS.map(s=>[s]),at:XM_CATS.indexOf(e.value)},11,622); }

// --- All of them ---
function drawAuxPage(c,page){ const f={TRIP:drawTrip,UTILITY:drawUtility,GPS:drawGPS,SETUP:drawSETUP,SYSTEM:drawSystem,XM:drawXM}[page]; if(!f)return false;
 c.save();c.translate(151,56);rect(c,0,0,873,686,"#202020");f(c);c.restore();return true; }
const auxTitle=()=>S.mfd.page==="XM"&&S.mfd.xm.mode==="INFO"?"AUX - XM INFORMATION":null;
function auxSoft(p){ const m=mfdSoftInit(); // [guide Fig 5-104, 8-101, 1-20, 1-29, 1-30, 8-94, 8-95]
 if(p==="TRIP")return{1:"ENGINE",3:"MAP",5:"AUTO",6:"MANUAL",8:"FPL",9:"WPTS",12:"CHKLIST"};
 if(p==="UTILITY")return{1:"ENGINE",12:"CHKLIST"};
 if(p==="GPS")return{1:"ENGINE",4:"GPS1",5:"GPS2",7:"RAIM",8:"SBAS",12:"CHKLIST"};
 if(p==="SETUP")return m.cursorOn&&setupField().key==="comSpace"?{}:{1:"ENGINE",10:"DFLTS",12:"CHKLIST"}; // blank with COM CONFIG selected [guide p. 111]
 if(p==="SYSTEM")return{1:"ENGINE",4:"LRU",5:"ARFRM",6:m.sysDb,9:"ANN TEST",12:"CHKLIST"};
 if(p==="XM")return m.xm.mode==="INFO"?{1:"ENGINE",3:"RADIO",4:"INFO",9:"MUTE",10:"LOCK",12:"CHKLIST"}:{1:"ENGINE",3:"RADIO",4:"INFO",6:"CHNL",7:"CATGRY",8:"VOL",9:"MUTE",10:"PRESETS",12:"CHKLIST"};
 return null; }
function auxTurn(p,d,outer){ const m=mfdSoftInit(); m.schedClr=null;
 if(p==="SETUP"){if(outer)S.setupCursor=clamp(S.setupCursor+d,0,SETUP_FIELDS.length-1);else setupPick(d);}
 else if(p==="GPS")gpsTurn(d,outer); else if(p==="SYSTEM")sysTurn(d); // either knob [guide p. 40-41]
 else if(AUX_AT[p]){if(outer)auxNext(d);else if(p==="TRIP")tripEdit(auxField(),d);else utilTurn(d);}
 else return false; return true; }
function auxEnt(p){ if(p==="SETUP"){const e=S.mfd.editing;if(e)setupSet(SETUP_FIELDS.find(f=>f.key===e.key),e.value);S.mfd.editing=false;}
 else if(p==="UTILITY"){if(S.mfd.cursorOn)utilEnt();} else if(p==="GPS")gpsEnt(); else if(p==="XM")xmEnt(); else if(p==="TRIP"){if(S.mfd.cursorOn)auxNext();} else return false; return true; }
const auxMenu=p=>{const m=mfdSoftInit(); if(p==="SETUP")return[["Restore Defaults"]]; // [guide p. 27, 40-43, 249-254, Fig 8-100]
 if(p==="TRIP")return[["Auto Mode","Manual Mode","Flight Plan Mode","Waypoints Mode","Set WPT to Present Position"],[m.tripMode==="AUTO"?"Auto Mode":"Manual Mode",m.tripSel==="FPL"?"Flight Plan Mode":"Waypoints Mode"]];
 if(p==="UTILITY")return[["Reset Flight Timer","Reset Departure Time","Reset Trip ODOM/AVG GS","Reset Odometer","Reset Maximum Speed","Reset All"]];
 if(p==="GPS")return[["Select GPS1","Select GPS2","Set WPT to Present Position"],["Select GPS"+m.gpsRx]];
 if(p==="SYSTEM")return[["Select LRU Window","Select Airframe Window","Select Dbase Window"]];
 if(p==="XM")return[["View XM "+(m.xm.mode==="INFO"?"Radio":"Information"),m.xmMute?"Un-mute":"Mute"],xmHeld()?[m.xmMute?"Un-mute":"Mute"]:[]]; return null;};
function auxMenuDo(p,it){ const m=mfdSoftInit(),u=S.mfd.util;
 if(p==="SETUP")setupDefaults();
 else if(p==="TRIP"){if(/^(Auto|Manual)/.test(it))tripSetMode(it[0]==="A"?"AUTO":"MANUAL");else if(it[0]==="S")tripHere();else tripSelect(it[0]==="F"?"FPL":"WPTS");}
 else if(p==="UTILITY"){const all=it==="Reset All"; if(all||/Flight/.test(it))u.timer=0; if(all||/Dep/.test(it))u.depTime=Date.now(); if(all||/Trip/.test(it))Object.assign(S.mfd.trip,{tripOdo:0,tripTime:0}); if(all||/Odometer/.test(it))S.mfd.trip.odo=0; if(all||/Max/.test(it))S.mfd.trip.maxGs=0;}
 else if(p==="GPS"){if(it[0]==="S"&&/\d$/.test(it))m.gpsRx=+it.slice(-1);else{raimSet("wpt","P.POS");m.raimCur=0;}} // then ENT accepts it [guide p. 254]
 else if(p==="SYSTEM")sysPick({L:"LRU",A:"ARFRM",D:"DB"}[it[7]]);
 else if(p==="XM"){if(it[0]==="V")m.xm.mode=m.xm.mode==="INFO"?"RADIO":"INFO";else xmMuteKey(it==="Mute");}
 else return false; return true; }
function setupDefaults(){ fmsDrop("MFD"); S.setup={...SETUP_DEFAULTS}; }
function auxSoftkey(p,lb){ const m=mfdSoftInit();
 if(p==="TRIP"&&/^(AUTO|MANUAL)$/.test(lb))tripSetMode(lb); else if(p==="TRIP"&&/^(FPL|WPTS)$/.test(lb))tripSelect(lb);
 else if(p==="GPS"&&/^GPS\d$/.test(lb))m.gpsRx=+lb[3]; else if(p==="GPS"&&/^(RAIM|SBAS)$/.test(lb))Object.assign(m,{gpsView:lb,cursorOn:true,raimCur:0,sbasCur:0});
 else if(p==="SETUP"&&lb==="DFLTS")setupDefaults();
 else if(p==="SYSTEM"&&/^(LRU|ARFRM)$/.test(lb))sysPick(lb);
 else if(p==="SYSTEM"&&/DB$/.test(lb)){if(m.sysWindow==="DB"&&m.cursorOn)m.sysDb=m.sysDb==="MFD1 DB"?"PFD1 DB":"MFD1 DB";sysPick("DB");} // the first press selects the window, the next ones the display [guide p. 41]
 else if(p==="XM"&&/^(RADIO|INFO)$/.test(lb))Object.assign(m,{editing:false,cursorOn:false}).xm.mode=lb;
 else if(p==="XM"&&lb==="LOCK")fmsConfirm("Lock the activation?",()=>{},"YES",["NO",()=>{}]); // [guide p. 569; its words U]
 else if(p==="XM"&&lb==="MUTE")xmMuteKey(!m.xmMute); else if(p==="XM"&&/^VOL [-+]$/.test(lb))xmVol(lb[4]==="+"?1:-1);
 else if(p==="XM"&&/^CH [-+]$/.test(lb))m.xm.ch=xmStep(lb[3]==="+"?1:-1); else if(p==="XM"&&/^CAT [-+]$/.test(lb)){const n=XM_CATS.length;m.xm.cat=XM_CATS[(Math.max(XM_CATS.indexOf(m.xm.cat),0)+(lb[4]==="+"?1:n-1))%n];}
 else return false; return true; }
// Every step of the simulation
function auxStep(h){ schedStep(h); baroStep(); const m=mfdSoftInit(),held=xmHeld(); if(held&&!m.xmHeld)m.xmMute=true; m.xmHeld=held; } // it isn't turned on again by itself [guide p. 573]
