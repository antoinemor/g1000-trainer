/* ---- The Navigation Map Page [guide p. 140-168; Fig 5-14, 6-34, 6-107, 6-123, 6-154]:
   its boxes, the pointer and what it is on, bearing and distance measured, vectors, rings,
   airways, the Map Setup window and Profile View. Sizes are read off the figures. ---- */
const PTR_BOX_H=58,PROF_H=171; // the pointer's box along the top; Profile View along the bottom
const profOn=()=>!!S.mfd.profile&&S.mfd.page==="NAVMAP";
const navMapBox=()=>[151,56,873,686-(profOn()?PROF_H:0)];
const ORIENT_TEXT={"N-UP":"NORTH UP","TRK-UP":"TRK UP","DTK-UP":"DTK UP","HDG-UP":"HDG UP"};
// An angle on the map, clockwise from up, for a magnetic one
const mapAng=mag=>(mag+S.magvar-rotForOrient()-90)*Math.PI/180;
const inkLine=(c,col,w,path)=>{for(const[k,l]of[[C.blk,w+2],[col,w]]){c.strokeStyle=k;c.lineWidth=l;c.beginPath();path();c.stroke();}};

/* --- Boxes --- */
// The range, top to bottom [guide p. 142], with a magnifying glass where the map is drawn closer than
// its data is exact: the figure shows it at 3 NM, from which range on isn't said [I]
function mapRangeBox(c,right,bottom,nm){ const[num,unit]=mapRangeText(nm),glass=nm<=3?22:0,w=Math.max(txtW(c,String(num),17)+txtW(c,unit,14)+12,58)+glass,x=right-w-1,y=bottom-25;
 mapBox(c,x,y,w,24); if(glass){const gx=x+12,gy=y+10;LN(c,gx+3,gy+3,gx+8,gy+8,"#C08040",3);c.beginPath();c.arc(gx,gy,5,0,7);c.fillStyle="#80C0FF";c.fill();c.strokeStyle=C.w;c.lineWidth=1.5;c.stroke();}
 txt(c,unit,right-6,y+14,14,C.cyn,"r");txt(c,String(num),right-6-txtW(c,unit,14),y+12.5,17,C.cyn,"r"); return x; }
function drawTerrainIcon(c,x,y){ mapBox(c,x,y,32,24);poly(c,[[x+12,y+19],[x+19,y+5],[x+28,y+19]],"#EF461B",C.blk,1);poly(c,[[x+4,y+19],[x+10,y+10],[x+17,y+19]],"#FFE428",C.blk,1);if(gpsLost())drawLostX(c,x,y); } // terrain is on [guide Fig 6-107]
const TER_LEGEND=[110,66];
function drawTerrainLegend(c,x,y){ const[w,h]=TER_LEGEND; mapBox(c,x,y,w,h); txt(c,"TERRAIN",x+w/2,y+12,14,C.w,"c");
 // One stack, a height on each border [guide p. 391, Fig 6-138]
 rect(c,x+5,y+21,w-10,14,"#EF461B");rect(c,x+5,y+35,w-10,15,"#FFE428");rect(c,x+5,y+50,w-10,12,C.blk);LN(c,x+22,y+19.5,x+w-22,y+19.5,"#A0A4A6",1);
 [["-100",35],["-1000",50]].forEach(([n,Y])=>{const u=txtW(c,"FT",12),X=x+w-22;halo(c,"FT",X-u,y+Y+1,12);halo(c,n,X-u-1,y+Y,14,"r");}); }

/* --- Vectors and rings --- */
// Where the airplane will be [guide p. 160]: along the turn, up to 90 degrees, when it looks 30 or 60 seconds ahead
function trackVector(sec){ const pts=[[0,0]],v=S.gs/3600,rate=sec<=60&&S.tas>10?Math.tan(S.roll*Math.PI/180)*9.81/(S.tas*0.51444):0; let a=0,x=0,y=0;
 if(!rate)return[[0,0],[0,v*sec]];
 for(let t=0;t<sec;t++){ x+=Math.sin(a)*v;y+=Math.cos(a)*v; if(Math.abs(a)<Math.PI/2)a=clamp(a+rate,-Math.PI/2,Math.PI/2); pts.push([x,y]); }
 return pts; } // NM right and ahead
function drawTrackVector(c,x,y,scale){ if(!(S.gs>5))return; const a=mapAng(S.trk)+Math.PI/2,pts=trackVector(mapCfg().trkVector.sec);
 inkLine(c,C.cyn,2,()=>pts.forEach(([r,f],i)=>{const u=x+(r*Math.cos(a)+f*Math.sin(a))*scale,v=y+(r*Math.sin(a)-f*Math.cos(a))*scale;i?c.lineTo(u,v):c.moveTo(u,v);})); }
const windShown=()=>!noPos()&&mapCfg().windVector&&S.gs>30&&S.windSpd>=1&&!failOn("adc"); // when moving [guide p. 161]; from which speed [I]
function drawWindVector(c,right,y){ const w=74,x=right-w; mapBox(c,x,y,w,25); c.save();c.translate(x+14,y+12);c.rotate(mapAng(S.windDir+180)+Math.PI/2);
 LN(c,0,9,0,-3,C.w,2.5);poly(c,[[0,-10],[5,-2],[-5,-2]],C.w);c.restore(); const s=String(Math.round(S.windSpd)),u=txtW(c,"KT",12);txt(c,"KT",x+w-5,y+14,12,C.w,"r");txt(c,s,x+w-5-u,y+12.5,17,C.w,"r"); }
// A quarter of the range around the airplane, magnetic or true as the bearings are [guide p. 162]
function drawRangeRing(c,x,y,r,k=S.mfd.rangeIdx){ const mag=S.setup.navAngle!=="TRUE",at=d=>(d+(mag?S.magvar:0)-rotForOrient()-90)*Math.PI/180;
 inkLine(c,C.w,1.2,()=>{c.arc(x,y,r,0,7);for(let d=0;d<360;d+=5){const a=at(d),q=r*(d%10?.98:.95);c.moveTo(x+Math.cos(a)*q,y+Math.sin(a)*q);c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);}});
 for(let d=0;d<360;d+=30){const a=at(d),s={0:"N",90:"E",180:"S",270:"W"}[d]||String(d/10);halo(c,s,x+Math.cos(a)*.88*r,y+Math.sin(a)*.88*r,14,"c");}
 const m=/^([\d.]+)(\D+)$/.exec(RANGE_LABELS[k]||"");if(!m)return;const a=txtW(c,m[1],14),b=txtW(c,m[2].toUpperCase(),12),w=a+b+8,qx=x+r*Math.SQRT1_2-w/2,qy=y-r*Math.SQRT1_2-10;
 mapBox(c,qx,qy,w,20);txt(c,m[1],qx+4,qy+10,14,C.w);txt(c,m[2].toUpperCase(),qx+4+a,qy+11,12,C.w); }
// How far the fuel goes [guide p. 163]: dashed green to the reserve, with the time to it; solid green to
// the last of it; yellow when only the reserve is left
function fuelRings(){ const e=S.engine,ff=failOn("gea")||failOn("ff")?0:e.ff,fob=e.galRem??e.fuelL+e.fuelR; if(!(ff>.1)||failOn("gea")||!(S.gs>30))return null;
 const h=Math.max(fob,0)/ff,rsv=mapCfg().fuelRng.rsv/60; return{total:h*S.gs,rsv:h>rsv?(h-rsv)*S.gs:null,min:Math.floor(Math.max(h-rsv,0)*60)}; }
function drawFuelRings(c,x,y,scale){ const f=fuelRings(); if(!f)return; const ring=(nm,col,dash)=>{c.setLineDash(dash||[]);inkLine(c,col,2.5,()=>circlePath(c,x,y,nm*scale));c.setLineDash([]);};
 ring(f.total,f.rsv==null?C.yel:C.grn); if(f.rsv==null)return; ring(f.rsv,C.grn,[10,7]);
 const s=two(Math.floor(f.min/60))+"h "+two(f.min%60)+"m",w=txtW(c,s,14)+8,ty=y-f.rsv*scale;rect(c,x-w/2,ty-10,w,20,C.blk);txt(c,s,x,ty,14,C.grn,"c"); }
// Where the selected altitude will be reached, when climbing or descending to it [guide p. 165]
function altArcNm(){ const d=S.altBug-S.alt; return Math.abs(S.vs)<100||Math.abs(d)<50||d*S.vs<0||!(S.gs>30)?null:d/S.vs/60*S.gs; } // the smallest rate is [I]
// Some 70 pixels from end to end in Fig 5-30; that it stays so at any distance is [I]
const altArcHalf=r=>Math.min(Math.PI/6,36/r);
function drawAltArc(c,x,y,scale){ const nm=altArcNm(); if(!(nm*scale>1))return; const a=mapAng(S.trk),r=nm*scale,h=altArcHalf(r); inkLine(c,C.cyn,3,()=>circlePath(c,x,y,r,a-h,a+h)); }

// On the other maps too [guide p. 140]: no wind on the waypoint pages [p. 161], no Nav Range Ring there, on the nearest
// pages or in the Direct-to window [p. 162]. at: the airplane; ring: its radius, k: the range's number
function drawOwnMarks(c,x,y,scale,{ring,k,arc}={}){ const cfg=mapCfg(); if(noPos())return; if(cfg.navRing&&ring)drawRangeRing(c,x,y,ring,k); if(cfg.fuelRng.on)drawFuelRings(c,x,y,scale); if(arc&&cfg.altArc)drawAltArc(c,x,y,scale); if(cfg.trkVector.on)drawTrackVector(c,x,y,scale); }

/* --- Airways [guide p. 158-160, Fig 5-26] --- */
// Low ones gray, high ones green on top of them. Their fixes and navaids show whatever the detail level
let _awyEnds=null;
function awyBox(aw){ _awyEnds??=new WeakMap(); let b=_awyEnds.get(aw); if(!b)_awyEnds.set(aw,b=ringBox(aw.p)); return b; }
const airwaysShown=nm=>{const m=mfdSoftInit(),r=mapCfg().airways;return m.layers.AIRWAYS?["L","H"].filter(k=>(m.airwy===3?k==="H":m.airwy===2?k==="L":true)&&nm<=(k==="L"?r.low:r.high)):[];};
function drawAirways(c,cx,cy,scale,rot,[mx,my,mw,mh],nm){ const kinds=airwaysShown(nm),m=S.mfd; if(!kinds.length)return[];
 const pan=mapPan||m,vb=viewBox(cx,cy,scale,mx,my,mw,mh,pan.panX,pan.panY),P=(o,a)=>projLL(o,a,cx,cy,scale,rot,pan.panX,pan.panY),names=[],marks=new Map();
 for(const k of kinds){ c.strokeStyle=k==="H"?"#00B000":"#8E9496";c.lineWidth=1.5;c.beginPath();
  for(const aw of navAirways()){ if(aw.cls!==k)continue; const b=awyBox(aw); if(b[2]<vb[0]||b[0]>vb[2]||b[3]<vb[1]||b[1]>vb[3])continue;
   let was=null,best=null; for(let i=0;i<aw.p.length;i+=2){ const q=P(aw.p[i],aw.p[i+1]); was?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]);
    if(was){const x=(q[0]+was[0])/2,y=(q[1]+was[1])/2,d=Math.hypot(q[0]-was[0],q[1]-was[1]);if(x>mx+24&&x<mx+mw-24&&y>my+40&&y<my+mh-34&&(!best||d>best[2]))best=[x,y,d];} was=q;
    if(q[0]>mx&&q[0]<mx+mw&&q[1]>my&&q[1]<my+mh)marks.set(aw.f[i/2],[q[0],q[1],aw.p[i+1],aw.p[i]]); }
   if(best&&best[2]>txtW(c,aw.id,14)+30)names.push([aw.id,...best]); }
  c.stroke(); }
 const seen=[]; for(const[id,[x,y,lat,lon]]of marks){ if(seen.some(([a,b])=>Math.abs(a-x)<11&&Math.abs(b-y)<9))continue; seen.push([x,y]); const w=wpt(id); drawMapSymbol(c,w&&["VOR","NDB"].includes(w.kind)?w:{id,kind:"FIX",lat,lon},x,y,1,rot); }
 const boxes=[]; for(const[id,x,y]of names.sort((a,b)=>b[3]-a[3])){ const w=txtW(c,id,14)+6; if(boxes.some(b=>Math.abs(b[0]-x)<(b[2]+w)/2+4&&Math.abs(b[1]-y)<20))continue; boxes.push([x,y,w]);
  rect(c,x-w/2,y-9,w,18,"#B4B7BB",C.blk);txt(c,id,x,y,14,"#1D2020","c"); }
 return boxes.map(([x,y,w])=>[x-w/2,y-9,x+w/2,y+9]); }

/* --- The pointer [guide p. 144-148, Fig 5-10 to 5-13] --- */
// The airspace under it: TFRs, then the smallest first
function ptrAirspaces(at){ if(!navMap())return[]; const nm=RANGE_STEPS[S.mfd.rangeIdx],out=[];
 for(const t of wxTfrs(nm)){const b=ringBox(t.r);if(ringContains(t.r,at.lat,at.lon))out.push({a:{name:"TFR: "+t.id,cls:"TFR",tfr:t},ar:t,size:(b[2]-b[0])*(b[3]-b[1])});}
 for(const a of navMap().airspace)if(airspaceVisible(a.cls,nm))for(const ar of a.areas){const b=ringBox(ar.r);if(at.lon>=b[0]&&at.lon<=b[2]&&at.lat>=b[1]&&at.lat<=b[3]&&ringContains(ar.r,at.lat,at.lon)){out.push({a,ar,size:(b[2]-b[0])*(b[3]-b[1])});break;}}
 return out.sort((p,q)=>!!q.a.tfr-!!p.a.tfr||p.size-q.size); }
const arspcTitle=a=>a.tfr?a.name:arspcName(a).replace(/ MOA$/,""),arspcKind=a=>a.cls==="M"?"(MIL)":"("+(ARSPC_KIND[a.cls]||"OTHER")+")"; // the agency isn't in the data
const ptrAlt=(ft,agl)=>ft==null?"_____":ft>=99999?"Unlimited":ft<=0?"Surface":U.alt(ft)+(agl?" agl":" msl");
function smallUnits(c,s,x,y,col,al){ const m=/^([\d.]+)((?:FT|M) (?:msl|agl)|FT|NM|KM|M)$/.exec(s); if(!m)return txt(c,s,x,y,17,col,al); if(al==="r")x-=txtW(c,m[1],17)+txtW(c,m[2],14); txt(c,m[1],x,y,17,col);txt(c,m[2],x+txtW(c,m[1],17),y+1.5,14,col); }
function ptrElev(at,on){ const g=topoReady()&&svtIn(at)?svtGround(at):on&&on.elev; return g==null?"_____FT":U.alt(Math.round(g)); }
const ptrDist=nm=>{const km=S.setup.disSpd==="KM/KPH",v=nm*(km?1.852:1);return(v<100?v.toFixed(1):Math.round(v))+(km?"KM":"NM");};
const ptrFrom=()=>S.mfd.measure||{lat:S.lat,lon:S.lon};
function drawPtrBox(c,x,y,w){ const{at,on}=ptrSpot(),from=ptrFrom(),h=PTR_BOX_H,pk=wxPicked(),as=!pk&&ptrAirspaces(at)[0]; rect(c,x,y,w,h,"#343939",C.w); for(const d of[300,w-152])LN(c,x+d+.5,y,x+d+.5,y+h,C.w,1);
 const nm=distNm(from,at),brg=nm>.05?navAng((brgTo(from,at))):"___°";
 if(S.mfd.measure)txt(c,"MEASURE POINTER",x+8,y+17,17,C.w); else if(on){txt(c,on.id,x+8,y+17,17,C.cyn);if(on.kind!=="CITY")drawMapSymbol(c,on,x+24+txtW(c,on.id,17),y+17,.9);} else txt(c,"MAP POINTER",x+8,y+17,17,C.w);
 smallUnits(c,ptrDist(nm),x+8,y+42,C.cyn);txt(c,brg,x+92,y+42,17,C.cyn);txt(c,"ELEV",x+150,y+42,17,C.w);smallUnits(c,ptrElev(at,on),x+290,y+42,C.cyn,"r");
 if(pk)pk.lines.forEach((s,i)=>txt(c,s,x+308,y+17+25*i,17,C.cyn));
 if(as&&w<700){txt(c,fitText(c,as.a.tfr?"TFR: "+as.a.tfr.type:arspcTitle(as.a),w-464),x+308,y+17,17,C.cyn);if(!as.a.tfr)txt(c,arspcKind(as.a),x+308,y+42,17,C.cyn);} // no room for its altitudes beside the lists: ENT has them [I]
 else if(as){const r=x+w-160;txt(c,fitText(c,as.a.tfr?"TFR: "+as.a.tfr.type:arspcTitle(as.a),265),x+308,y+17,17,C.cyn);if(!as.a.tfr)txt(c,arspcKind(as.a),x+308,y+42,17,C.cyn);smallUnits(c,ptrAlt(as.ar.c,as.ar.cAgl),r,y+17,C.cyn,"r");LN(c,r-104,y+29.5,r,y+29.5,C.cyn,1);smallUnits(c,ptrAlt(as.ar.f,as.ar.fAgl),r,y+42,C.cyn,"r");}
 posText(at).forEach((s,i)=>txt(c,s,x+w-144,y+17+25*i,17,C.cyn)); }
const fitText=(c,s,w)=>{while(s.length>1&&txtW(c,s,17)>w)s=s.slice(0,-1);return s;};
function drawPtrAirspace(c,cx,cy,scale,rot){ const as=ptrAirspaces(ptrSpot().at)[0]; if(!as)return; const col=as.a.tfr?WX_TFR:(AIRSPACE_STYLE[as.a.cls]||AIRSPACE_STYLE.U).col===AIR_MAG?"#CD00CD":"#87CEFF";
 for(const[k,w]of[[C.blk,7],[col,5]]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();traceRing(c,as.ar.r,cx,cy,scale,rot,S.mfd.panX,S.mfd.panY,true);c.stroke();} }
// The report of the airport under it, where its flag is shown [guide p. 308]
function ptrMetar(){ const{on}=ptrSpot(); return on&&on.kind==="APT"&&(S.mfd.page==="WX"?wxProducts("WX").includes("METAR"):!!mfdSoftInit().layers.METAR)?wxMetar(on.id):null; }
function drawPtrMetar(c,x,y,[l,t,r,b]){ const m=ptrMetar(); if(!m||!m.raw)return; const L=wrapLines(m.raw.replace(/^(METAR|SPECI) /,""),30),w=Math.max(...L.map(s=>txtW(c,s,14)))+14,h=18*L.length+8,X=clamp(x+24,l+4,r-w-4),Y=y+34+h>b?y-h-40:y+30; rect(c,X,Y,w,h,"#1D2020",C.w); L.forEach((s,i)=>txt(c,s,X+7,Y+13+18*i,14,C.w)); }
function drawPointer(c,cx,cy,scale,rot){ const m=S.mfd,x=cx+m.ptr[0],y=cy+m.ptr[1],{on}=ptrSpot();
 if(on){const[u,v]=proj(on,cx,cy,scale,rot),w=txtW(c,on.id,17)+8;inkLine(c,C.w,2,()=>c.arc(u,v,14,0,7));rect(c,u+17,v-31,w,21,"#1D2020",C.w);txt(c,on.id,u+21,v-20,17,C.w);}
 if(m.measure){const[u,v]=proj(m.measure,cx,cy,scale,rot);c.setLineDash([5,4]);LN(c,u,v,x,y,C.w,1.5);c.setLineDash([]);
  c.fillStyle=C.blk;c.strokeStyle=C.w;c.lineWidth=1;c.beginPath();const r=5,l=x+4,t=y+26,w=40,h=36;c.moveTo(l+r,t);c.arcTo(l+w,t,l+w,t+h,r);c.arcTo(l+w,t+h,l,t+h,r);c.arcTo(l,t+h,l,t,r);c.arcTo(l,t,l+w,t,r);c.closePath();c.fill();c.stroke();txt(c,"ENT",l+w/2,t+11,14,C.w,"c");txt(c,"REF",l+w/2,t+26,14,C.w,"c");}
 if(S.paused||S.time%1<.7)poly(c,[[0,0],[0,20],[4.5,15.5],[8,23],[11.5,21.5],[8.2,14],[14.5,14]].map(([a,b])=>[x+a,y+b]),C.w,C.blk,1.5); } // it flashes [guide p. 144]
// Measuring: from the airplane at first, then from where ENT is pressed [guide p. 148]
function measureStart(){ const m=S.mfd; if(!ptrOn())ptrToggle(); m.ptr=[0,0];m.panX=m.panY=0;m.measure={lat:S.lat,lon:S.lon}; }
// ENT inside an airspace: what to do there [guide p. 146]
function ptrAsk(){ const l=ptrAirspaces(ptrSpot().at); if(!l.length||ptrSpot().on)return false; S.mfd.menu={items:["Review Airspaces","Create User Waypoint"],idx:0,disabled:[]}; S.mfd.arspcAt=l; return true; }
function drawAirspaceInfo(c){ const l=S.mfd.arspc.list,at=S.mfd.arspc.at,{a,ar}=l[at]; c.save();c.translate(728,56);raised(c,0,0,296,686);txt(c,"INFORMATION",148,24,14,C.w,"c");
 const n=l.length;setupBox(c,18,48,258,34+27*n+118,"AIRSPACE"); l.forEach((q,i)=>{const y=70+27*i,on=i===at;if(on)rect(c,23,y-10,248,20,C.cyn);txt(c,(i+1)+" "+fitText(c,arspcTitle(q.a),220),25,y,17,on?C.blk:C.cyn);});
 const y=84+27*n;LN(c,19,y-14,275,y-14,C.w,1);
 if(a.tfr)[["TYPE: ",a.tfr.type],["MAXIMUM: ",ptrAlt(ar.c,ar.cAgl)],["MINIMUM: ",ptrAlt(ar.f,ar.fAgl)]].forEach(([k,v],i)=>{const w=txtW(c,k,17);txt(c,k,25,y+4+25*i,17,C.cyn);smallUnits(c,fitText(c,v,245-w),25+w,y+4+25*i,C.cyn);}); // [Fig 6-50 there]
 else{txt(c,fitText(c,arspcTitle(a),245),25,y+4,17,C.cyn);txt(c,"CLASSIFICATION:",25,y+31,14,C.w);txt(c,arspcKind(a),268,y+31,17,C.cyn,"r");
 txt(c,"MAXIMUM:",25,y+56,14,C.w);smallUnits(c,ptrAlt(ar.c),268,y+56,C.cyn,"r");txt(c,"MINIMUM:",25,y+81,14,C.w);smallUnits(c,ptrAlt(ar.f),268,y+81,C.cyn,"r");}
 txt(c,'Press the "ENT" key to return',148,626,14,C.w,"c");txt(c,"to the base page",148,652,14,C.w,"c");c.restore(); }

/* --- Map Setup window [guide Fig 5-5, 5-19, 5-20, 5-26, 6-34, 6-107, 6-123, 6-154] --- */
function setupBox(c,x,y,w,h,title){ rect(c,x,y,w,h,"#15191A",C.w); if(title){const t=txtW(c,title,14)+8;rect(c,x+18,y-9,t,17,"#404040");rect(c,x+18,y+1,t,7,"#15191A");LN(c,x+18,y-1,x+18,y+8,C.w,1);LN(c,x+18+t,y-1,x+18+t,y+8,C.w,1);LN(c,x+18,y+8,x+18+t,y+8,C.w,1);rect(c,x+19,y-8,t-2,15,"#404040");txt(c,title,x+18+t/2,y,14,C.w,"c");} }
function drawMapSetup(c){ const cfg=mapCfg(),F=mapSetupFields(),cur=clamp(cfg.cursor,0,F.length-1),R=mapSetupRows(),map=cfg.group==="MAP",y0=map?117:126,dy=map?28:29,X=728,Y=56;
 raised(c,X,Y,296,686);txt(c,WX_GROUPS.includes(cfg.group)?"WEATHER SETUP":"MAP SETUP",X+148,Y+20,14,C.w,"c");setupBox(c,X+18,Y+45,258,44,"GROUP");
 if(cur===0)rect(c,X+22,Y+59,240,19,C.cyn);txt(c,F[0].value(),X+24,Y+68.5,17,cur===0?C.blk:C.cyn);
 const top=Y+y0-13,L=X+(map?143:149),W=X+275-L;rect(c,L,top,W,dy*(R.length-1)+26,"#15191A",C.w);
 if(R.head){txt(c,"TEXT",L,top-9,14,C.w);txt(c,"RNG",L+W-1,top-9,14,C.w,"r");}
 let fi=0,list=null; R.forEach((r,ri)=>{ const y=Y+y0+dy*ri;setupLabel(c,r.label.trim(),X+(r.label[0]===" "?24:16),y,L);
  r.cells.forEach((f,k)=>{ const on=++fi===cur,right=k>0||f.sub==="RNG"||f.kind==="num"||r.cells.length<2&&/NM$/.test(f.value()),v=f.value();
   if(f.kind==="onoff"){const yes=v==="On";poly(c,[[L+4,y],[L+11,y-6.5],[L+11,y+6.5]],yes?C.grn:"#505050");poly(c,[[L+53,y],[L+46,y-6.5],[L+46,y+6.5]],yes?"#505050":C.grn);if(on)rect(c,L+13,y-9.5,31,19,C.cyn);txt(c,v,L+14,y,17,on?C.blk:C.cyn);}
   else if(!(on&&numDraw(c,"mapsetup",L+W-4,y,"r")))setupVal(c,v,right?L+W-4:L+5,y,on,right);
   if(on&&cfg.pick!=null)list=[right?L+W-90:L-6,y+12,f]; }); });
 txt(c,"Press the FMS CRSR knob to",X+148,Y+632,14,C.w,"c");txt(c,"return to base page",X+148,Y+655,14,C.w,"c");
 if(cur===0&&cfg.pick!=null)list=[X+18,Y+80,F[0]];
 if(list){const[x,y,f]=list,it=f.opts.map(o=>{const m=/^([\d.]+)(FT|NM)$/.exec(f.text(o));return m?[m[1],m[2],C.cyn]:[f.text(o)];});pickList(c,x,y,{items:it,at:cfg.pick},9,Y+680);} }
// A label ends before the box of values: a wide font is drawn narrower [I]
const setupFit=(s,room)=>Math.min(1,room/txtW(null,s,14));
function setupLabel(c,s,x,y,L){ const k=setupFit(s,L-3-x); if(k===1)return txt(c,s,x,y,14,C.w); c.save();c.translate(x,0);c.scale(k,1);txt(c,s,0,y,14,C.w);c.restore(); }
// A value with its unit small, black on cyan under the cursor
function setupVal(c,s,x,y,on,right){ const m=/^([\d.]+)(FT|NM|min)$/.exec(s)||[0,s,""],a=txtW(c,m[1],17),b=m[2]?txtW(c,m[2],14):0; if(right)x-=a+b; if(on)rect(c,x-2,y-9.5,a+b+4,19,C.cyn);
 txt(c,m[1],x,y,17,on?C.blk:C.cyn);if(b)txt(c,m[2],x+a,y+1.5,14,on?C.blk:C.cyn); }

/* --- Profile View [guide p. 166-168, 303, 380-384; Fig 5-14, 6-34, 6-123] --- */
// The ground ahead across a width that goes with the phase of flight [Table 6-24]: half the map's range long
const profLen=()=>RANGE_STEPS[S.mfd.rangeIdx]/2;
const profWidth=()=>{const p=flightPhase(aprLoaded());return p==="ENR"?4:p==="TERM"?2:.6;};
const profDir=()=>S.gs>5?S.trk:S.hdg; // by heading without a track
const profMark=nm=>[500,200,100,50,20,10,5,2,1].find(k=>k<=nm/2)||.5;
let _prof=null;
function profGround(){ const len=profLen(),w=profWidth(),dir=profDir(),k=[S.lat.toFixed(3),S.lon.toFixed(3),Math.round(dir),len,w,topoReady()].join(); if(_prof&&_prof.k===k)return _prof;
 const n=Math.min(196,Math.max(40,Math.ceil(len/.08))),m=Math.max(2,Math.ceil(w/.25)),ft=[],own={lat:S.lat,lon:S.lon};
 for(let i=0;i<=n;i++){ const p=destPt(own,dir,len*i/n);let top=null;for(let j=0;j<=m;j++){const q=destPt(p,dir+90,w*(j/m-.5));if(topoReady()&&svtIn(q)){const g=svtGround(q);if(g!=null&&(top==null||g>top))top=g;}} ft.push(top); }
 return _prof={k,ft,len,w}; }
function profObstacles(){ const own={lat:S.lat,lon:S.lon},len=profLen(),w=profWidth(),dir=profDir(); svtApts(); // fills svt.obs; the profile can be up before SVT ever drew (fuzz seed 7)
 return svt.obs.filter(o=>Math.abs(o.lat-S.lat)*60<=len+1).map(o=>{const d=distNm(own,o),a=angDiff(brgTo(own,o),dir)*Math.PI/180;return{o,x:d*Math.cos(a),y:d*Math.sin(a)};}).filter(q=>q.x>0&&q.x<=len&&Math.abs(q.y)<=w/2); }
// Head or tail wind along the track, knots: tail positive
function profWind(at,ft){ const v=windAloft(at.lat,at.lon,ft); return v?-v.kt*Math.cos((v.dir-profDir()-S.magvar)*Math.PI/180):null; }
function drawProfWind(c,x,y,kt){ const n=Math.round(Math.abs(kt)/5)*5; if(!n)return; const s=kt>0?1:-1,L=33,t=s>0?x:x+L,h=s>0?x+L:x,ink=(f)=>{for(const[k,w]of[[C.blk,4],[C.w,2]])f(k,w);}; // the arrow points where it blows to
 ink((k,w)=>{LN(c,t,y,h,y,k,w);LN(c,h-s*7,y-5,h,y,k,w);LN(c,h-s*7,y+5,h,y,k,w);let q=t,r=n;while(r>=50){poly(c,[[q,y],[q,y-9],[q+s*7,y]],C.w);q+=s*8;r-=50;}while(r>=10){LN(c,q,y,q-s*3,y-9,k,w);q+=s*4.5;r-=10;}if(r>=5)LN(c,q,y,q-s*1.5,y-5,k,w);}); }
function drawProfile(c){ const x0=151,y0=742-PROF_H,X=242,R=1024,B=717,T=577,cfg=mapCfg(),L=S.mfd.layers,len=profLen(),alt=S.alt,base=Math.max(0,Math.floor((alt-3500)/100)*100),Y=ft=>B-(ft-base)/50,PX=nm=>X+(R-X)*nm/len;
 c.save();c.beginPath();c.rect(x0,y0,R-x0,PROF_H);c.clip();rect(c,x0,y0,R-x0,PROF_H,"#343939");LN(c,x0,y0+.5,R,y0+.5,C.w,1);
 if(len<1){txt(c,"PROFILE NOT AVAILABLE",(x0+R)/2,y0+PROF_H/2,17,C.w,"c");c.restore();return;} // too short a length [guide p. 381]
 const g=profGround(),n=g.ft.length-1,at=i=>PX(len*i/n),ter=L.TERRAIN&&RANGE_STEPS[S.mfd.rangeIdx]<=cfg.terrainRng,ramp=C.blk; // without its colors, an outline in black [guide p. 377]
 rect(c,X,T-4,R-X,B-T+4,"#1D2020");
 c.save();c.beginPath();c.rect(X,T-4,R-X,B-T+4);c.clip();
 for(let i=0;i<n;i++){const ft=g.ft[i];if(ft==null)continue;const x=at(i),w=at(i+1)-x+.6,top=Y(ft);
  if(ter){const hi=S.altTrue-100,lo=S.altTrue-1000;rect(c,x,top,w,B-top+1,C.blk);if(ft>lo)rect(c,x,top,w,Math.max(Y(Math.max(lo,base))-top,0),"#FFE428");if(ft>hi)rect(c,x,top,w,Math.max(Y(hi)-top,0),"#EF461B");}
  else rect(c,x,top,w,B-top+1,ramp);}
 c.strokeStyle="#8A9090";c.lineWidth=1;c.beginPath();let up=false;g.ft.forEach((ft,i)=>{if(ft==null){up=false;return;}up?c.lineTo(at(i),Y(ft)):c.moveTo(at(i),Y(ft));up=true;});c.stroke();
 if((L.TERRAIN||cfg.obstacle.on)&&S.declutterLevel<2)for(const{o,x}of profObstacles()){const col=obstacleColor(o.top);if(col==="#A0A0A0"&&!cfg.obstacle.on)continue;const px=PX(x),y=Y(o.top),b=Math.min(B,Y(o.top-(o.agl||200)));for(const[k,w]of[[C.blk,4],[col,2]]){LN(c,px-5,b,px,y,k,w);LN(c,px+5,b,px,y,k,w);}}
 c.restore();
 // Altitude: a label every 2,000 ft, a mark every 1,000
 LN(c,206.5,T,206.5,B,C.w,1);
 for(let f=Math.ceil(base/1000)*1000;Y(f)>=T-1;f+=1000){const y=Y(f),big=f%2000===0;LN(c,big?201:203,y,big?212:210,y,C.w,1);if(!big)continue;txt(c,String(f),199,clamp(y,T+6,B-6),14,C.w,"r");
  c.setLineDash([1,5]);LN(c,X,y,R,y,"#A0A0A0",1);c.setLineDash([]);
  if(cfg.profWinds&&!wxExpired("WIND")&&y>T+8&&y<B-6)for(let x=X+6;x<R-60;x+=160)drawProfWind2(c,x,y,(x-X)/(R-X)*len,f);}
 txt(c,"FT",182,B+6,12,C.w,"r");
 {const y=clamp(Y(alt),T,B-4);poly(c,[[209,y-1],[212,y-9],[216,y-9],[218,y-3],[236,y-3],[242,y],[236,y+3],[214,y+3]],C.w,C.blk,1);} // the airplane, at its altitude
 const k=profMark(len),m=PX(k);LN(c,X,B+.5,m,B+.5,C.w,2);for(const[a,b]of[[T,T+15],[B-19,B]])LN(c,m,a,m,b,C.w,2);LN(c,PX(k/2),B-8,PX(k/2),B,C.w,1);
 txt(c,"0",X,B+15,14,C.w,"c");txt(c,"NM",X+6,B+16,12,C.w);txt(c,k<1?k.toFixed(1):String(k),m,B+15,14,C.w,"c");
 const rx=mapRangeBox(c,R,742,len);if(ter)drawTerrainIcon(c,rx-33,717);
 if(cfg.profWinds){const s=wxExpired("WIND")?"N/A":"US "+Math.round(wxAgeMin("WIND"))+"m",w=txtW(c,s,14)+42;mapBox(c,R-w-1,y0+2,w,22);LN(c,R-w+4,y0+13,R-w+26,y0+13,C.w,2);LN(c,R-w+4,y0+13,R-w+1.5,y0+6,C.w,2);LN(c,R-w+8.5,y0+13,R-w+6,y0+6,C.w,2);txt(c,s,R-7,y0+13,14,C.w,"r");}
 c.restore(); }
function drawProfWind2(c,x,y,nm,ft){ const v=profWind(destPt({lat:S.lat,lon:S.lon},profDir(),nm),ft); if(v!=null)drawProfWind(c,x,y,v); }
// What the profile covers, on the map [guide p. 168]
function drawProfPath(c,x,y,scale){ const cfg=mapCfg(),len=profLen(); if(!cfg.profPath.on||RANGE_STEPS[S.mfd.rangeIdx]>cfg.profPath.rng||len<1)return; const w=Math.max(profWidth()*scale/2,2),l=len*scale,k=profMark(len)*scale;
 c.save();c.translate(x,y);c.rotate(mapAng(profDir())+Math.PI/2);inkLine(c,C.w,1.5,()=>{c.rect(-w,-l,2*w,l);if(len>=4){if(w<14){c.moveTo(-w,-k);c.lineTo(w,-k);}else for(const s of[-1,1]){c.moveTo(s*w,-k);c.lineTo(s*(w-8),-k);}}});c.restore(); }

/* --- Past the detailed map: North America at 50m --- */
// The Navigation Map and the inset have a declutter level, the weather page has none [guide p. 156]
const mapDecl=()=>!mapPan&&S.mfd.page==="WX"?0:S.declutterLevel;
const wideOutlines=vb=>{const b=navMap().meta.bbox;return navMap().wide&&(vb[0]<b[0]||vb[1]<b[1]||vb[2]>b[2]||vb[3]>b[3])?navMap().wide:null;};
// Draws outside the detailed map, a pixel under its edge
function beyondMap(c,m,v,draw){ const[a,b,e,d]=navMap().meta.bbox,k=1/60/v[2]; c.save();c.beginPath();c.rect(...m);traceRing(c,[a+k,d-k,e-k,d-k,e-k,b+k,a+k,b+k],...v,true);c.clip("evenodd");draw();c.restore(); }
// A lake that is still big on the map stays past the River/Lake range: the Great Lakes on 800 NM [guide p. 292; I]
const _lakeNm2=new WeakMap();
function wideLake(r,nm){ return mapItemVisible(mapCfg().land.riverLake,nm)||lakeNm2(r)*(686/nm)**2>=400; }
const greatLake=r=>lakeNm2(r)>5000;
function lakeNm2(r){ let a=_lakeNm2.get(r); if(a==null){a=0;for(let i=0,j=r.length-2;i<r.length;j=i,i+=2)a+=r[j]*r[i+1]-r[i]*r[j+1];_lakeNm2.set(r,a=Math.abs(a)*1800*Math.cos(r[1]*Math.PI/180));} return a; }
// Names of states and provinces, each about the middle of its land [guide Fig 6-8, 6-17]
const STATE_NAMES="TEXAS -99.3 31.4|CALIFORNIA -119.6 36.9|MONTANA -109.5 47|NEW MEXICO -106.1 34.5|ARIZONA -111.7 34.4|NEVADA -116.7 39.4|COLORADO -105.6 39|OREGON -120.6 43.9|WYOMING -107.5 43|UTAH -111.7 39.4|KANSAS -98.4 38.5|NEBRASKA -99.8 41.5|MINNESOTA -94.5 46.2|SOUTH DAKOTA -100.3 44.4|NORTH DAKOTA -100.4 47.4|IDAHO -114.6 44|WASHINGTON -120.4 47.4|OKLAHOMA -97.4 35.6|MISSOURI -92.5 38.4|IOWA -93.5 42|WISCONSIN -89.9 44.6|ILLINOIS -89.2 40|MICHIGAN -84.7 43.4|ARKANSAS -92.4 34.8|LOUISIANA -92.4 31|MISSISSIPPI -89.7 32.7|ALABAMA -86.8 32.8|GEORGIA -83.4 32.7|FLORIDA -81.6 28.3|NEW YORK -75.4 42.9|PENNSYLVANIA -77.8 40.9|OHIO -82.8 40.3|INDIANA -86.2 39.9|KENTUCKY -85.2 37.5|TENNESSEE -86.4 35.8|VIRGINIA -78.6 37.5|WEST VIRGINIA -80.7 38.6|NORTH CAROLINA -79.2 35.5|SOUTH CAROLINA -80.9 33.9|MAINE -69.2 45.3|VERMONT -72.7 44.1|NEW HAMPSHIRE -71.6 43.6|MASSACHUSETTS -72.1 42.3|CONNECTICUT -72.7 41.6|RHODE ISLAND -71.6 41.7|NEW JERSEY -74.5 40|DELAWARE -75.5 38.9|MARYLAND -76.8 39.4|ALASKA -152.5 64.5|ONTARIO -85.5 50|QUEBEC -72 51|NEW BRUNSWICK -66.4 46.6|NOVA SCOTIA -63.5 45.2|MANITOBA -97.5 54.5|SASKATCHEWAN -106 54.5|ALBERTA -114.8 54.8|BRITISH COLUMBIA -124.5 54.5"
 .split("|").map(s=>/^(.*) (\S+) (\S+)$/.exec(s)).map(q=>[q[1],+q[2],+q[3]]);
// The biggest first; one that would lie on another is left out
function drawStateNames(c,[x,y,w,h],v,px){ for(const[n,lon,lat]of STATE_NAMES){ const p=projLL(lon,lat,...v),l=txtW(c,n,px)/2,b=[p[0]-l-3,p[1]-9,p[0]+l+3,p[1]+9];
  if(p[0]<x-l||p[0]>x+w+l||p[1]<y||p[1]>y+h||mapLabelObstacles.some(o=>o[0]<b[2]&&o[2]>b[0]&&o[1]<b[3]&&o[3]>b[1]))continue; halo(c,n,p[0],p[1],px,"c","#B4B7BB");mapLabelObstacles.push(b); } }

/* --- The page itself --- */
function drawNavMap(c){
 const[mx,my,mw,mh]=navMapBox(),{cx,cy}=mapFrame(),box=[mx,my,mw,mh],R=mx+mw,B=my+mh,cfg=mapCfg(),m=mfdSoftInit(),page=m.page;
 const rangeNm=RANGE_STEPS[m.rangeIdx]||20;m.range=rangeNm;
 const scale=mapScale(),rot=rotForOrient(),ptr=ptrOn()&&!S.dtoWin&&!S.wpe,px0=cx+m.panX,py0=cy+m.panY; // a pan moves the map and the airplane together
 const ter=m.layers.TERRAIN&&rangeNm<=cfg.terrainRng,topoS=topoScaleOn(),panned=!!(m.panX||m.panY);
 const side=topoS?TOPO_SCALE_W:ter?TER_LEGEND[0]+1:0,up=my+(ptr?PTR_BOX_H:0),oriented=m.orient==="N-UP"||!panned; // no orientation nor wind while panned off north up [guide p. 142, 161]
 c.save();c.beginPath();c.rect(...box);c.clip();
 drawTerrain(c,...box,cx,cy,scale,rot);
 drawAirspace(c,cx,cy,scale,rot,box);
 const names=drawAirways(c,cx,cy,scale,rot,box,rangeNm);
 if(ptr)drawPtrAirspace(c,cx,cy,scale,rot);
 const ring=mh/4,keep=[...names,[R-99,up,R,up+29],[mx,up,mx+75,up+26],[R-side-94,B-27,R,B]];
 if(side)keep.push([R-side,B-(topoS?TOPO_SCALE_H:TER_LEGEND[1]+TER_ANN_H),R,B]); if(ptr)keep.push([mx,my,R,up]);
 if(!noPos()&&cfg.navRing)for(let d=0;d<360;d+=30){const a=mapAng(d),x=px0+Math.cos(a)*.88*ring,y=py0+Math.sin(a)*.88*ring;keep.push([x-10,y-9,x+10,y+9]);}
 if(!noPos()&&profOn())drawProfPath(c,px0,py0,scale);
 drawMapSymbols(c,cx,cy,scale,box,keep);
 drawAirspaceLabels(c); // shelf labels above airport markers
 const here=!noPos(); // nothing around an airplane whose place is not known
 if(here&&cfg.navRing)drawRangeRing(c,px0,py0,ring);
 if(here&&cfg.fuelRng.on)drawFuelRings(c,px0,py0,scale);
 if(here&&cfg.altArc)drawAltArc(c,px0,py0,scale);
 drawImpact(c,cx,cy,scale,rot);
 if(here&&cfg.fov&&svt.state==="ready")drawFov(c,px0,py0,S.hdg+S.magvar-rot);
 if(here&&cfg.trkVector.on)drawTrackVector(c,px0,py0,scale);
 drawOwnshipMap(c,px0,py0,S.hdg+S.magvar-rot);
 // Weather and traffic, each up to its own range
 if(m.layers.STRMSCP&&rangeNm<=cfg.strmRng)drawStrikes(c,cx,cy,scale,rot,box,rangeNm);
 const wx=wxProducts();if(wx.length)drawWxOverlay(c,cx,cy,scale,rot,box,wx,ptr&&wxPicked());
 if(m.layers.TRAFFIC&&rangeNm<=cfg.trafficRng)drawTraffic(c,cx,cy,scale,rot,box);
 if(ptr)drawPointer(c,cx,cy,scale,rot);
 if(m.layers.RADAR)txt(c,"RADAR (synthetic)",mx+10,B-12,12,C.cyn);
 if(topoS){const at=ptr&&ptrSpot().at;drawTopoScale(c,R-side,B-TOPO_SCALE_H,box,[cx,cy,scale,rot,m.panX,m.panY],at&&{ft:topoReady()&&svtIn(at)?svtGround(at):null});}
 else if(ter){const A=terStatus()?TER_ANN_H:0;drawTerrainLegend(c,R-side,B-TER_LEGEND[1]-1-A);if(A)drawTerAnn(c,R-side,B-A-1,TER_LEGEND[0],A);} // its annunciation under it [guide Fig 6-134]
 {let x=mapRangeBox(c,R-side,B,rangeNm)-33;if(ter){drawTerrainIcon(c,x,B-25);x-=33;}if(m.layers.TRAFFIC)drawTrafficIcon(c,x,B-28);}
 if(oriented){mapBox(c,R-98,up+1,97,27);txt(c,ORIENT_TEXT[m.orient]||m.orient,R-50,up+15,14,C.w,"c");if(windShown())drawWindVector(c,R-100,up+1);}
 drawWxAges(c,wx,R-1,up+(oriented?28:0));if(wx.length&&wxSourceShort())txt(c,wxSourceShort(),mx+8,B-10,12,"#A0A4A6");drawTfrBox(c,mx,up);
 if(ptr){drawPtrMetar(c,cx+S.mfd.ptr[0],cy+S.mfd.ptr[1],[mx,up,R,B]);drawPtrBox(c,mx,my,mw);} drawNoGps(c,mx+mw/2,my+mh/2,20);
 c.restore();
 if(profOn())drawProfile(c);
}
if(typeof globalThis!=="undefined")globalThis.navTest={setupFit,mapDecl,wideLake,greatLake,STATE_NAMES,navMapBox,mapFrame,mapScale,trackVector,drawTrackVector,fuelRings,altArcNm,altArcHalf,drawAltArc,ptrAirspaces,profGround,profLen,profMark,profWind,profOn,airwaysShown,arspcName,mapSetupRows,windShown};

// ---- The airport's own map at close range: SafeTaxi [guide p. 501-503, Fig 8-14] ----
// Taxiways, ramps and hot spots where the FAA has mapped them (data-airports.js); runways to scale from
// their ends and widths, at any airport. A host's own maps can have buildings, holding lines and taxiways
// given by their centre line too (docs/embedding.md). Colours read off Fig 8-14.
const aptMaps=()=>NAVD.airportMaps||(typeof AIRPORT_MAPS==="undefined"?{}:AIRPORT_MAPS);
const _aptShape=new WeakMap(),TAXI={twy:"#94999E",apron:"#E0E2E4",bldg:"#404848"};
// Outlines in metres [east, north, ...] from the airport's origin, each with a place for its name
function aptShape(a){ let g=_aptShape.get(a); if(g)return g; g={}; const abs=r=>{const p=[];let x=0,y=0;for(let i=0;i<r.length;i+=2)p.push(x+=r[i],y+=r[i+1]);return p;};
 for(const k of["twy","apron","hot","bldg"])g[k]=(a[k]||[]).map(([name,...rings])=>{ const out=rings.map(abs); return{name,rings:out,mid:name?ringMid(out[0]):null}; });
 g.way=(a.way||[]).map(([name,wide,...lines])=>({name,wide,rings:lines.map(abs)})); g.hold=(a.hold||[]).map(abs); g.lab=a.lab||[];
 _aptShape.set(a,g); return g; }
// The middle of the widest part at half its height: inside it, as the centre of a bent one isn't
function ringMid(r){ let lo=1e9,hi=-1e9,best=[r[0],r[1],0]; for(let i=1;i<r.length;i+=2){lo=Math.min(lo,r[i]);hi=Math.max(hi,r[i]);}
 for(const f of[.5,.3,.7]){ const y=lo+(hi-lo)*f+.01,xs=[]; for(let i=0,j=r.length-2;i<r.length;j=i,i+=2)if(r[i+1]>y!==r[j+1]>y)xs.push(r[i]+(y-r[i+1])/(r[j+1]-r[i+1])*(r[j]-r[i]));
  xs.sort((a,b)=>a-b); for(let i=0;i+1<xs.length;i+=2)if(xs[i+1]-xs[i]>best[2]*1.5)best=[(xs[i]+xs[i+1])/2,y,xs[i+1]-xs[i]]; }
 return best; }
// Gives back the boxes of its names, for the labels of the map to keep clear of
function drawAirportMaps(c,cx,cy,scale,rot,[mx,my,mw,mh]){ const lvl=mapDecl(),m2=scale/1852,far=Math.hypot(mw,mh)/2/scale+3,mid=[mx+mw/2,my+mh/2],taken=[];
 const free=(x,y,w,h)=>{const b=[x-w/2,y-h/2,x+w/2,y+h/2];if(b[0]<mx||b[1]<my||b[2]>mx+mw||b[3]>my+mh||taken.some(t=>b[0]<t[2]+1&&b[2]>t[0]-1&&b[1]<t[3]+1&&b[3]>t[1]-1))return false;taken.push(b);return true;};
 for(const p of mapWpts()){ if(p.kind!=="APT")continue; const s=proj(p,cx,cy,scale,rot); if(Math.hypot(s[0]-mid[0],s[1]-mid[1])>far*scale)continue;
  if(lvl>2&&!S.fpl.includes(p.id)&&S.directTo!==p.id)continue; // gone at DCLTR-3, but for an airport of the route [guide p. 502]
  const L=rwyEnds(p).map(r=>{const[a,b]=rwyLine(r,cx,cy,scale,rot);return{a,b,ids:r[0].split("/"),...rwyLay(r,Math.hypot(b[0]-a[0],b[1]-a[1]),m2)};}),a=aptMaps()[p.id]; if(!a){aptRunways(c,L);rwyNumbers(c,L,free);continue;}
  const g=aptShape(a),o=proj({lat:a.at[0],lon:a.at[1]},cx,cy,scale,rot),t=rot*Math.PI/180,C1=Math.cos(t)*m2,S1=Math.sin(t)*m2,at=(e,n)=>[o[0]+e*C1-n*S1,o[1]-e*S1-n*C1];
  const path=(r,open)=>{for(let i=0;i<r.length;i+=2){const q=at(r[i],r[i+1]);i?c.lineTo(...q):c.moveTo(...q);}if(!open)c.closePath();};
  const area=k=>{if(!g[k].length)return;c.fillStyle=c.strokeStyle=TAXI[k];c.lineWidth=.8;c.beginPath();for(const f of g[k])f.rings.forEach(r=>path(r));c.fill("nonzero");c.stroke();}; // the stroke closes the seams between neighbours
  c.save();c.lineJoin=c.lineCap="round"; area("apron");area("twy");
  c.strokeStyle=TAXI.twy;for(const f of g.way){c.lineWidth=Math.max(f.wide*m2,1);c.beginPath();f.rings.forEach(r=>path(r,true));c.stroke();}
  area("bldg"); if(m2*23>=4&&g.hold.length){c.lineCap="butt";c.strokeStyle=TAXI.bldg;c.lineWidth=Math.max(4*m2,2);c.beginPath();g.hold.forEach(r=>path(r,true));c.stroke();} c.restore();
  aptRunways(c,L); if(g.hot.length){c.strokeStyle=C.mag;c.lineWidth=1;c.beginPath();for(const f of g.hot)f.rings.forEach(r=>path(r));c.stroke();} // hot spots
  rwyNumbers(c,L,free); if(lvl||m2*23<4)continue;
  // Taxiway letters and the names of ramps: without declutter [guide p. 502], and where a taxiway of 23 m is wide enough to carry one [I]
  const last={},put=(n,x,y,sign)=>{ const z=sign?14:12,w=txtW(c,n,z)+(sign?2:4); if((last[n]||[]).some(q=>Math.hypot(q[0]-x,q[1]-y)<(sign?150:400))||!free(x,y,w,sign?14:13))return; (last[n]??=[]).push([x,y]);
   if(sign){rect(c,x-w/2,y-7,w,14,C.blk);txt(c,n,x,y+.5,z,C.w,"c");}else{for(const[dx,dy]of[[-1,0],[1,0],[0,-1],[0,1]])txt(c,n,x+dx,y+dy,12,"#202424","c");txt(c,n,x,y,12,"#D0D4D6","c");} };
  for(const f of g.twy.filter(f=>f.mid).sort((x,y)=>y.mid[2]-x.mid[2]))if(f.mid[2]*m2>=5)put(f.name,...at(...f.mid),true);
  for(const[n,...q]of g.lab)put(n,...at(...q),true); // where the diagram has them
 for(const f of g.way)if(f.name)for(const r of f.rings)for(const q of wayMarks(r,170/m2))put(f.name,...at(...q),true);
  for(const k of["bldg","apron"])for(const f of g[k])if(f.mid&&f.mid[2]*m2>=txtW(c,f.name,12)*.6)put(f.name,...at(...f.mid),false); }
 return taken; }
// Places along a line for its letter: the middle, or one every so many metres
function wayMarks(r,every){ let L=0;const d=[0]; for(let i=2;i<r.length;i+=2)d.push(L+=Math.hypot(r[i]-r[i-2],r[i+1]-r[i-1])); const n=Math.max(1,Math.round(L/every)),out=[];
 for(let k=0;k<n;k++){ const w=L*(k+.5)/n,i=Math.max(1,d.findIndex(x=>x>=w)),f=(w-d[i-1])/(d[i]-d[i-1]||1); out.push([r[2*i-2]+(r[2*i]-r[2*i-2])*f,r[2*i-1]+(r[2*i+1]-r[2*i-1])*f]); }
 return out; }
const rwyEnds=p=>(p.rwys||[]).filter(r=>r[5]&&r[6]&&r[3]!=="WATER");
function rwyLine(r,...v){ const pt=q=>proj({lat:q[0],lon:q[1]},...v); return[pt(r[5]),pt(r[6])]; }
// What is where on a runway of len pixels, from each of its ends: the displaced threshold, the middle of the
// number past it, and the centre line between the numbers; z the numbers' size
function rwyLay(r,len,m2){ const w=Math.max((r[2]||60)*.3048*m2,1.5),z=clamp(w*.6,9,17),thr=(r[7]||[0,0]).map(ft=>r[1]?ft/r[1]*len:0),num=thr.map(d=>d+z*.8+(d>4?2:0)),show=w>=6&&len>=70&&num[0]+num[1]+2*z<len;
 return{name:r[0],len,w,z,thr,num,show,dash:show?[num[0]+z*.6,len-num[1]-z*.6]:[thr[0],len-thr[1]]}; }
const rwySpots=(p,scale)=>rwyEnds(p).map(r=>rwyLay(r,distNm({lat:r[5][0],lon:r[5][1]},{lat:r[6][0],lon:r[6][1]})*scale,scale/1852)); // for the harness
const RWY_INK="#303434";
// White, the centre line dashed when it is wide enough, and before a displaced threshold arrows up to a row of
// their heads and a bar across [guide Fig 8-14, runway 01L]
function aptRunways(c,L){ for(const{a,b,w}of L)LN(c,...a,...b,C.w,w); // all of them first: they cross
 for(const l of L){ const{a,w,dash,thr,len}=l; c.save();c.translate(...a);c.rotate(Math.atan2(l.b[1]-a[1],l.b[0]-a[0])); // along x from the first end
  if(w>=4&&dash[1]>dash[0]){c.setLineDash([5,4]);LN(c,dash[0],0,dash[1],0,RWY_INK,1);c.setLineDash([]);}
  thr.forEach((d,k)=>{ if(d<4)return; c.save(); if(k){c.translate(len,0);c.rotate(Math.PI);} // on the way in from this end
   const h=clamp(w*.16,1.6,4),head=(x,y)=>{c.beginPath();c.moveTo(x-h*1.3,y-h);c.lineTo(x,y);c.lineTo(x-h*1.3,y+h);c.stroke();}; c.strokeStyle=RWY_INK;c.lineWidth=1;
   LN(c,d,-w/2,d,w/2,RWY_INK,1.5); const row=w>=11&&d>h*4; if(row)for(let n=Math.floor(w/(h*2.4)),i=0;i<n;i++)head(d-2.5,(i-(n-1)/2)*h*2.2);
   if(w>=4){const end=d-(row?h*1.3+7:4),step=Math.max(18,h*7);for(let x=end;x>h*3;x-=step){LN(c,Math.max(x-step*.6,1),0,x,0,RWY_INK,1);head(x,0);}} c.restore(); }); c.restore(); } }
// Its numbers twice, as in guide Fig 8-14: upright in a white box off the end of the pavement, and painted on it
// past the threshold, to be read on the way in; the painted ones only where the runway is wide enough to read them [I]
function rwyNumbers(c,L,free){ for(const{a,b,w,z,num,show,len,ids}of L){ if(len<50)continue; [[a,b],[b,a]].forEach(([e,o],k)=>{ const s=ids[k]; if(!s)return; const ux=(o[0]-e[0])/len,uy=(o[1]-e[1])/len;
  { const W=txtW(c,s,14)+5,H=15,d=Math.abs(ux)*W/2+Math.abs(uy)*H/2+1,x=e[0]-ux*d,y=e[1]-uy*d; if(free(x,y,W,H)){rect(c,x-W/2,y-H/2,W,H,C.w,C.blk);txt(c,s,x,y+.5,14,C.blk,"c");} }
  if(!show)return; const x=e[0]+ux*num[k],y=e[1]+uy*num[k],t=txtW(c,s,z),r=(t+z)/2; free(x,y,r,r); // nothing else goes over it
  c.save();c.translate(x,y);c.rotate(Math.atan2(ux,-uy)); if(t>w-1)for(const[dx,dy]of[[-1,0],[1,0],[0,-1],[0,1]])txt(c,s,dx,dy,z,C.w,"c");
  txt(c,s,0,0,z,RWY_INK,"c");c.restore(); }); } }
if(typeof globalThis!=="undefined")Object.assign(globalThis,{aptMaps,aptShape,rwySpots});
