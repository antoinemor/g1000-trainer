"use strict";
// Engine gauges. Each kind draws any reading on any scale, and none knows an
// airplane: what a gauge shows is in its entry in app/aircraft.js.
//   c  canvas, the strip's top left corner at 0,0
//   g  the gauge: label, value (the reading's name), scale, bands...
//   r  readings by name; one that is not there gets no pointer, and "___"
//   y  the line it stands on; a round one's center
// The look is that of the pilot's guide's figures 3-5, 3-8 and 3-10, whose
// pictures are 150 px wide like the strip: every measure is in its pixels.
const EIS_COLOR={white:C.w,green:"#008000",yellow:C.yel,red:C.red};
const EIS_X=10,EIS_W=127; // scales and rules: from the left edge, and how long
const eisX=(g,v,x,w)=>Math.round((x??EIS_X)+(w??EIS_W)*clamp(eisAt(g,v),0,1));
// The bands of a scale lying down.
const eisBands=(c,g,y,h,x,w)=>{for(const[lo,hi,col]of g.bands)rect(c,eisX(g,lo,x,w),y,eisX(g,hi,x,w)-eisX(g,lo,x,w),h,EIS_COLOR[col]);};
// Round dials of the full page [DA40 guide Fig 3-4]: angle in degrees, math
// convention. rad is that of the white line a scale stands on, 96 px on the
// four large ones; everything else is in the figure's pixels at that size.
const eisPt=(cx,cy,rad,deg)=>{const t=deg*Math.PI/180;return[cx+rad*Math.cos(t),cy-rad*Math.sin(t)];};
const eisRing=(c,cx,cy,rad,a0,a1,col,w)=>{c.lineWidth=w;c.strokeStyle=col;c.beginPath();
 const n=Math.max(2,Math.ceil(Math.abs(a1-a0)/3));
 for(let i=0;i<=n;i++){const p=eisPt(cx,cy,rad,a0+(a1-a0)*i/n);i?c.lineTo(...p):c.moveTo(...p);}c.stroke();};
const eisDisc=(c,cx,cy,rad,fill)=>{c.fillStyle=fill;c.beginPath();c.arc(cx,cy,rad,0,7);c.fill();};
// The face and its rim, which fades into the page. The guide prints black as
// #151919 and the softkeys' #202020 as #2E3235: these grays are its less that.
const eisFace=(c,cx,cy,rad)=>{const k=rad/96,rim=c.createRadialGradient(cx,cy,99*k,cx,cy,114*k);
 for(const[at,col]of[[0,"#333333"],[.2,"#323232"],[.35,"#292929"],[.6,"#252525"],[.75,"#1D1D1D"],[1,C.blk]])rim.addColorStop(at,col);
 eisDisc(c,cx,cy,114*k,rim);eisDisc(c,cx,cy,99*k,"#141414");eisDisc(c,cx,cy,11*k,"#0C0C0C");};
// A scale on a dial: its bands, ticks across them and the numbers inside.
// at: the angle of a fraction of the scale.
const eisScale=(c,g,cx,cy,rad,at)=>{const k=rad/96,ticks=g.ticks||[],a=v=>at(eisAt(g,v));
 const tick=(v,r)=>LN(c,...eisPt(cx,cy,rad,a(v)),...eisPt(cx,cy,r*k,a(v)),C.w,1.5);
 for(const[lo,hi,col]of g.bands)eisRing(c,cx,cy,89*k,a(lo),a(hi),EIS_COLOR[col],9*k);
 eisRing(c,cx,cy,rad,at(0),at(1),C.w,1.5);
 if(g.minor)for(let v=g.scale[0]+g.minor;v<=g.scale[1];v+=g.minor)if(!ticks.includes(v))tick(v,84);
 for(const v of ticks)tick(v,78);
 for(const v of g.numbers||ticks){const s=String(v),t=a(v)*Math.PI/180; // as far from its tick at any angle
  const[x,y]=eisPt(cx,cy,74*k-Math.abs(Math.cos(t))*txtW(c,s,14)/2-Math.abs(Math.sin(t))*6,a(v));eisTxt(c,s,x,y-1,14,C.w,"c");}};
// It starts at the hub's edge and ends in the band.
const eisNeedle=(c,cx,cy,rad,deg)=>{const k=rad/96,p=(r,side)=>{const[x,y]=eisPt(cx,cy,r*k,deg),t=deg*Math.PI/180;
  return[x+Math.sin(t)*side*k,y+Math.cos(t)*side*k];};
 LN(c,...p(12,0),...p(66,0),"#D8D8D8",2.5);
 poly(c,[p(89,0),p(73,9),p(63,0),p(73,-9)],C.w,C.blk,1);};
// What a tank shows: not what it can't measure, nor more than g.max.
const eisShown=(g,v)=>g.deadZone&&v>g.deadZone[0]&&v<g.deadZone[1]?g.deadZone[0]:Math.min(v,g.max??v);
const eisAt=(g,v)=>(v-g.scale[0])/(g.scale[1]-g.scale[0]);
const eisHas=v=>v!=null&&Number.isFinite(v);
// To a number of decimals, or to the nearest step.
const eisNum=(g,v)=>!eisHas(v)?"___":(g.signed&&v>=0?"+":"")+
 (g.digits?v.toFixed(g.digits):String(Math.round(v/(g.step||1))*(g.step||1)));

// Centered or right aligned letters, on whole pixels.
const eisTxt=(c,s,x,y,size,col,al)=>{const w=txtW(c,s,size);txt(c,s,Math.round(al==="c"?x-w/2:al==="r"?x-w:x),y,size,col);};

// The color a reading has on its scale [SR2x guide 190-00820-11 p. 91: pointers and labels
// change color]. On the line between two colors the milder one holds, past an end the last one.
const eisTint=(g,v)=>{if(!eisHas(v))return"white";const at=clamp(v,...g.scale),on=g.bands.filter(([lo,hi])=>at>=lo&&at<=hi).map(b=>b[2]);
 return["green","white","yellow","red"].find(t=>on.includes(t))||"white";};
const eisInk=(g,...vals)=>{const on=vals.map(v=>eisTint(g,v));return on.includes("red")?C.red:on.includes("yellow")?C.yel:C.w;};
// On the Nav III strips: yellow in the caution range, red and flashing in the warning one [guide p. 81], from the
// scale's bands and what the airplane annunciates. A reading that wanders on its red line is not over it: 2.5 steps [I]
const eisLevel=(g,key,v)=>{ if(!eisHas(v))return 0; const own=g.bands&&g.bands.length?g:Object.values(acft().gauges).find(x=>x.value===key&&x.bands&&x.bands.length),rank=x=>({yellow:1,red:2})[eisTint(own,x)]||0,slack=g.step?2.5*g.step:0;
 const cas=(acft().cas||[]).filter(c=>[].concat(c.value).includes(key)&&!c.for&&(c.below!=null&&v<c.below||c.above!=null&&v>c.above)).map(c=>c.level==="WARNING"?2:1);
 return Math.max(0,own?Math.min(rank(v),rank(v-slack),rank(v+slack)):0,...cas); };
const eisLit=(...levels)=>{const l=Math.max(...levels);return l===2?Math.floor(S.time*2)%2?C.w:C.red:l?C.yel:C.w;};
// From LEAN or SYSTEM back to ENGINE when a limit is passed [guide p. 84]. Which ones it does not say: here what the
// ENGINE page shows, going into its red range [I]. Once for each: the pilot can go back to look at the other page [I]
function eisOver(){ const a=acft(),r=eisReadings(); return a.eis.ENGINE.flatMap(([n])=>{const g=a.gauges[n];return g?(g.values||[g.value]).filter(k=>k&&[].concat(r[k]).some(v=>eisLevel(g,k,v)===2)):[];}); }
function eisGuard(){ const m=S.mfd,e=S.engine; if(m.eis!=="LEAN"&&m.eis!=="SYSTEM"||acft().eisFull){e.overWas=null;return;} const now=eisOver(),was=e.overWas; e.overWas=now;
 if(was&&now.some(k=>!was.includes(k))){m.eis="ENGINE";S.mfdSoft=2;e.overWas=null;if(e.assist)leanReset(false);} }
if(typeof globalThis!=="undefined")globalThis.eisColors={white:C.w,yellow:C.yel,red:C.red};
// What a standing scale is drawn with: y of a value, h over the line it stands on.
const eisUp=(g,y,h)=>v=>Math.round(y-h*clamp(eisAt(g,v),0,1));
const eisStand=(c,g,x,w,at)=>{for(const[lo,hi,col]of g.bands)rect(c,x,at(hi),w,at(lo)-at(hi),EIS_COLOR[col]);};

// Where a dual dial has its units and numbers, over rad [DA40 guide Fig 3-4].
const EIS_DUAL={off:.345,unitY:.18,digY:.68,digSize:19};
// A round gauge's measures: center, radius, the angle of its low end, and from
// the center down: its name (size, line), its number, the numbers of its two
// ends. Of the Nav III guide's figures; an airplane's own go in the gauge's dial.
// sweep: how far round it goes. beside [name, number]: where these end on the right
// of a short one, which then has no needle, only its point, and no numbers at its ends.
const EIS_ARC={cx:75,rad:64.5,start:202.5,name:[10,7],num:31,ends:[32,32],sweep:225};
const eisArc=g=>({...EIS_ARC,...g.dial});
if(typeof globalThis!=="undefined")globalThis.eisArc=eisArc;
// The top of the green arc by altitude: one step up at the first figure, down again at the second [guide p. 84]
function eisGreenTop(g){ const L=g.greenTopAlt,e=S.engine,alt=S.alt||0; let k=clamp(e.greenStep||0,0,L.length); while(k<L.length&&alt>=L[k][0])k++; while(k&&alt<L[k-1][1])k--; e.greenStep=k; return k?L[k-1][2]:2500; }
if(typeof globalThis!=="undefined")Object.assign(globalThis,{eisGreenTop,eisGuard});
const EIS_KINDS={
 // A round one, its number under the name.
 arc(c,g,r,y){
  const{cx,rad:R,start,name,num,ends,sweep,beside}=eisArc(g),v=r[g.value];
  const at=(f,rad)=>{const t=(start-sweep*f)*Math.PI/180;return[cx+rad*Math.cos(t),y-rad*Math.sin(t)];};
  const ring=(f0,f1,rad,col,w)=>{c.lineWidth=w;c.strokeStyle=col;c.beginPath();
   const n=Math.max(1,Math.ceil(60*(f1-f0)));
   for(let i=0;i<=n;i++){const p=at(f0+(f1-f0)*i/n,rad);i?c.lineTo(...p):c.moveTo(...p);}
   c.stroke();};
  ring(0,1,R,C.w,1);
  let bands=g.bands;
  if(g.greenTopAlt){const top=eisGreenTop(g);
   bands=bands.map(([lo,hi,col])=>col==="green"?[lo,top,col]:lo>=2500&&lo<2700?[top,2700,col]:[lo,hi,col]);}
  for(const[lo,hi,col]of bands)ring(eisAt(g,lo),eisAt(g,hi),R-4.5,EIS_COLOR[col],5);
  for(const f of[0,1])LN(c,...at(f,R+.5),...at(f,R-11.5),C.w,1.5);
  const lit=beside?C.w:eisLit(eisLevel(g,g.value,v));
  if(eisHas(v)){const f=clamp(eisAt(g,v),0,1),[mx,my]=at(f,R-17.5),[tx,ty]=at(f,R-7.5);
   const ux=(tx-mx)/10,uy=(ty-my)/10; // along the needle
   if(beside)poly(c,[[tx,ty],[tx-ux*20-uy*6,ty-uy*20+ux*6],[tx-ux*20+uy*6,ty-uy*20-ux*6]],eisInk(g,v));
   else{LN(c,...at(f,8),...at(f,R-20.5),lit,2);
    poly(c,[[tx,ty],[mx-uy*5,my+ux*5],at(f,R-23.5),[mx+uy*5,my-ux*5]],lit);}}
  if(beside){const ink=eisInk(g,v);eisTxt(c,g.label,beside[0],y+name[1],name[0],ink,"r");return eisTxt(c,eisNum(g,v),beside[1],y+num,25,ink,"r");}
  eisTxt(c,g.label,cx,y+name[1],name[0],lit,"c");
  eisTxt(c,eisNum(g,v),cx,y+num,25,lit,"c");
  eisTxt(c,String(g.scale[0]),9,y+ends[0],10,C.w);eisTxt(c,String(g.scale[1]),149,y+ends[1],10,C.w,"r");},
 // One lying down. ends: the scale's two ends under it. A reading for each
 // cylinder: the hottest one, its number in the pointer. aside: the name on the
 // left and the number on the right, over it [SR2x guide 190-00820-11 Fig 3-3].
 bar(c,g,r,y,bx,bw){
  bx??=EIS_X;bw??=EIS_W;const cx=bx+bw/2;
  let v=r[g.value],cyl=null;
  if(Array.isArray(v)){const ok=v.map((x,i)=>[x,i]).filter(([x])=>eisHas(x));
   if(ok.length){[v,cyl]=ok.reduce((a,b)=>b[0]>a[0]?b:a);}else v=null;} // hottest valid cylinder
  eisBands(c,g,y-8,7,bx,bw);
  LN(c,bx,y-.5,bx+bw,y-.5,C.w,1);
  for(const x of[bx,bx+bw])LN(c,x+.5,y-14,x+.5,y,C.w,1);
  for(let i=1;i<=(g.ticks||0);i++){const x=Math.round(bx+bw*i/(g.ticks+1))+.5;LN(c,x,y-11,x,y,C.w,1);}
  if(g.ends){eisTxt(c,String(g.scale[0]),bx-1,y+8,10,C.w);eisTxt(c,String(g.scale[1]),bx+bw+7,y+8,10,C.w,"r");}
  if(g.aside){const ink=eisInk(g,v);eisTxt(c,g.label,EIS_X,y-26,14,ink);eisTxt(c,eisNum(g,v),141,y-28,17,ink,"r");
   if(eisHas(v)){const x=eisX(g,v,bx,bw);poly(c,[[x,y-1],[x-7,y-17],[x+7,y-17]],ink,C.blk,1);}
   return;}
  const lit=eisLit(eisLevel(g,g.value,v));eisTxt(c,g.label,cx,y-28,14,lit,"c");
  if(eisHas(v)){const x=eisX(g,v,bx,bw);
   poly(c,[[x,y-1],[x-7,y-8],[x-7,y-18],[x+7,y-18],[x+7,y-8]],lit,C.blk,1);
   if(cyl!=null)eisTxt(c,String(cyl+1),x+.5,y-11,10,C.blk,"c");}},
 // Fuel: one line for both tanks, L above and R below. values: [left, right].
 // every: gallons between two marks; the scale ends at F.
 tank(c,g,r,y){
  const max=g.scale[1],dz=g.deadZone,step=g.every||10;
  // Full, a tank reads where the color ends: 35 of a 182T's 43 gal [guide].
  const shown=v=>dz&&v>dz[0]&&v<dz[1]?dz[0]:Math.min(v,g.bands.length?g.bands[g.bands.length-1][1]:max);
  LN(c,EIS_X,y+.5,EIS_X+EIS_W,y+.5,C.w,1);
  eisBands(c,g,y-3,7);
  const lit=(...ks)=>eisLit(...ks.map(k=>eisLevel(g,k,r[k])));eisTxt(c,g.label+" "+r.fuelUnit,73,y-27,14,lit(...g.values),"c");
  const mark=(v,text)=>{const x=eisX(g,v)+.5;LN(c,x,y-7,x,y+8,C.w,1);eisTxt(c,text,Math.max(12,x),y+27,10,C.w,"c");};
  for(let v=0;v<max;v+=step)mark(v,String(v));
  mark(max,g.endLabel||"F");
  g.values.forEach((name,i)=>{ if(!eisHas(r[name]))return; const x=eisX(g,shown(r[name])),up=i?1:-1;
   poly(c,[[x,y+.5],[x-12,y+17*up],[x+12,y+17*up]],lit(name),C.blk,1);
   eisTxt(c,"LR"[i],x+.5,y+11*up,10,C.blk,"c");});},
 // One column for each cylinder, between two lines: white, red from g.warn
 // [guide], with the selected one's number on light blue. peak: the reading
 // its light blue block marks. limit: a red line there, across all of them.
 columns(c,g,r,top,bottom,bx,bwid){
  bx??=EIS_X;bwid??=EIS_W;
  const vals=r[g.value],pitch=bwid/vals.length,bw=Math.round(pitch*.8),at=v=>Math.round((bottom-top)*clamp(eisAt(g,v),0,1));
  const x=i=>Math.round(bx+(i+1)*pitch)-bw;
  vals.forEach((v,i)=>{ const sel=i===r.cyl,mid=x(i)+bw/2;
   if(!eisHas(v)){ // failed probe: bar removed, red X on that cylinder
    LN(c,x(i),top,x(i)+bw,bottom,C.red,2);LN(c,x(i)+bw,top,x(i),bottom,C.red,2);}
   else{const h=at(v);
   for(let d=0;d<h;d+=7)rect(c,x(i),bottom-Math.min(d+6,h),bw,Math.min(6,h-d),v>=g.warn?C.red:C.w);}
   if(sel)rect(c,Math.round(mid)-6,bottom+3,12,13,C.cyn);
   eisTxt(c,String(i+1),mid+.5,bottom+9,12,sel?C.blk:C.w,"c");});
  if(g.limit!=null)rect(c,bx,bottom-at(g.limit)-1,bwid,1,C.red);
  if(g.peak){const pks=r.peaks||(eisHas(r[g.peak])?vals.map((_,i)=>i===r.cyl?r[g.peak]:null):[]);
   pks.forEach((p,i)=>{if(eisHas(p))rect(c,x(i),bottom-at(p)-3,bw,3,C.cyn);});}},
 // A name and its number; of the selected cylinder when there is one each.
 // optional: not there without a reading.
 row(c,g,r,y){ const v=r[g.value],n=Array.isArray(v)?v[r.cyl]:v;
  if(g.optional&&!eisHas(n))return;
  const lit=eisLit(eisLevel(g,g.value,n));eisTxt(c,g.label,EIS_X,y,14,lit);eisTxt(c,eisNum(g,n)+(g.unit||""),141,y,17,lit,"r");},
 // Two readings around their unit, under a heading. The line turns yellow
 // when the first is under g.caution.
 numbers(c,g,r,y){ const[a,b]=g.values.map(k=>r[k]),low=eisHas(a)&&a<g.caution;
  g.heading.forEach((t,i)=>eisTxt(c,t,[22,73,125][i],y-23,14,C.w,"c"));
  if(low)rect(c,0,y-13,151,26,C.yel);
  const at=[a,b].map((v,i)=>eisLevel(g,g.values[i],v)),lit=(...l)=>low?C.blk:eisLit(...l);
  eisTxt(c,eisNum(g,a),24,y,17,lit(at[0]),"c");eisTxt(c,g.label,74,y,14,lit(...at),"c");eisTxt(c,eisNum(g,b),124,y,17,lit(at[1]),"c");},
 // A name between two lines.
 title(c,g,r,y){ const half=Math.ceil(txtW(c,g.label,14)/2)+3;
  eisTxt(c,g.label,73,y,14,C.w,"c");
  LN(c,EIS_X,y+.5,73-half,y+.5,C.w,1);LN(c,73+half,y+.5,EIS_X+EIS_W,y+.5,C.w,1); },
 // A line across the strip.
 line(c,g,r,y){LN(c,5,y+.5,146,y+.5,C.w,1);},
 // Two engines on one bar lying down, L above it and R under it [DA42 NG guide
 // 190-00962-04 Fig 3-4, 3-5]. values: [left, right].
 pair(c,g,r,y){ const v=g.values.map(k=>r[k]),x=n=>eisX(g,n);
  eisBands(c,g,y-4,8);
  for(const e of[EIS_X,EIS_X+EIS_W])LN(c,e+.5,y-7,e+.5,y+8,C.w,1);
  if(g.ends)g.scale.forEach((s,i)=>eisTxt(c,String(s),[EIS_X-1,EIS_X+EIS_W+7][i],y+26,10,C.w,i?"r":""));
  eisTxt(c,g.label,73,y-26,14,eisInk(g,...v),"c");
  v.forEach((n,i)=>{ if(!eisHas(n))return; const up=i?1:-1;
   poly(c,[[x(n),y],[x(n)-11,y+17*up],[x(n)+11,y+17*up]],eisInk(g,n),C.blk,1);
   eisTxt(c,"LR"[i],x(n)+.5,y+11*up,10,C.blk,"c");});},
 // Two engines on scales standing side by side, a slider at each and their
 // numbers under them [DA42 NG guide Fig 3-4]. every: between two marks.
 slide(c,g,r,y){ const at=eisUp(g,y,81),side=(i,off)=>i?150-off:off;
  for(const x of[37,107])eisStand(c,g,x,6,at);
  for(let v=g.scale[0];v<=g.scale[1];v+=g.every){ const l=at(v)+.5;LN(c,43,l,52,l,C.w,1);LN(c,98,l,107,l,C.w,1);
   if(v>g.scale[0])eisTxt(c,String(v),75,l,12,C.w,"c");}
  g.values.forEach((k,i)=>{ const v=r[k],x=off=>side(i,off);
   if(eisHas(v)){const t=at(v),foot=Math.max(t+10,y+1);poly(c,[[x(21),t],[x(34),t],[x(25),t+10],[x(25),foot],[x(21),foot]],eisInk(g,v));}
   eisTxt(c,eisNum(g,v),i?125:24,y+15,17,eisInk(g,v),"c");});
  eisTxt(c,g.label,75,y+15,14,C.w,"c");},
 // Standing [SR2x guide 190-00820-11 Fig 3-3]. values: the two tanks, on the left
 // half, with the gallons between them every so many. value: one reading, on
 // the right half, its number under it.
 upright(c,g,r,y){ const at=eisUp(g,y,85),[lo,hi]=g.scale;
  if(!g.values){ const v=r[g.value],ink=eisInk(g,v);
   eisStand(c,g,112,8,at);LN(c,120.5,at(hi),120.5,y,C.w,1);for(const e of[lo,hi])LN(c,105,at(e)+.5,121,at(e)+.5,C.w,1);
   if(eisHas(v))poly(c,[[118,at(v)],[101,at(v)-6],[101,at(v)+6]],ink,C.blk,1);
   eisTxt(c,eisNum(g,v),112,y+16,17,ink,"c");return eisTxt(c,g.label,147,y+35,14,ink,"r"); }
  for(const x of[18,54])eisStand(c,g,x,7,at);
  for(const x of[25.5,53.5])LN(c,x,at(hi),x,y,C.w,1);
  for(let v=lo;v<hi;v+=g.every){ if(v>lo)for(const x of[11,53])LN(c,x,at(v)+.5,x+15,at(v)+.5,C.w,1);eisTxt(c,String(v),39.5,at(v),12,C.w,"c"); }
  eisTxt(c,g.endLabel||String(hi),39.5,at(hi)-3,12,C.w,"c");
  for(const x of[11,53])LN(c,x,y+.5,x+15,y+.5,C.red,2);
  g.values.forEach((k,i)=>{ const v=r[k]; if(eisHas(v))poly(c,i?[[55,at(v)],[70,at(v)-6],[70,at(v)+6]]:[[24,at(v)],[9,at(v)-6],[9,at(v)+6]],eisInk(g,v),C.blk,1);
   eisTxt(c,"LR"[i],i?60:20,y+15,14,C.w,"c");});
  eisTxt(c,g.label,39,y+34,14,eisInk(g,...g.values.map(k=>r[k])),"c");},
 // A column for each cylinder in the color of its reading, their scale on the
 // right, the hottest one marked and its number under them [SR2x guide Fig 3-3].
 cylinders(c,g,r,y){ const vals=r[g.value],at=eisUp(g,y,60),pitch=117/vals.length,x=i=>Math.floor(13.5+i*pitch);
  const top=vals.reduce((m,v,i)=>eisHas(v)&&(m<0||v>vals[m])?i:m,-1),ink=eisInk(g,vals[top]);
  for(const[lo,hi,col]of g.bands)if(col!=="green")rect(c,136,at(hi),6,at(lo)-at(hi),EIS_COLOR[col]);
  LN(c,141.5,at(g.scale[1]),141.5,y,C.w,1);
  for(let v=g.scale[0];v<=g.scale[1];v+=g.every)LN(c,133,at(v)+.5,142,at(v)+.5,C.w,1);
  vals.forEach((v,i)=>{ if(eisHas(v))rect(c,x(i)-4,at(v),9,y-at(v),EIS_COLOR[eisTint(g,v)]);
   else{LN(c,x(i)-5,y-30,x(i)+5,y,C.red,2);LN(c,x(i)+5,y-30,x(i)-5,y,C.red,2);}
   if(i===top)rect(c,x(i)-6,y+2,12,14,C.cyn);
   eisTxt(c,String(i+1),x(i)+.5,y+9,12,i===top?C.blk:C.w,"c");});
  eisTxt(c,g.label,EIS_X,y+29,14,ink);eisTxt(c,eisNum(g,vals[top]),141,y+28,17,ink,"r");},
 // Round dial of the full page [DA40 guide Fig 3-4]: 225 degrees from lower
 // left, like arc. ticks: the long ones, numbered unless numbers says which;
 // minor: a short one every so many; note: over the hub; digital: the reading
 // shown under the label (value's own by default, false for none).
 dial(c,g,r,cx,cy,rad){
  const v=r[g.value],k=rad/96,at=f=>210-225*f;
  eisFace(c,cx,cy,rad);eisScale(c,g,cx,cy,rad,at);
  if(g.note)eisTxt(c,g.note,cx-3,cy-25*k,14,C.w,"c");
  g.label.split("\n").forEach((ln,i)=>eisTxt(c,ln,cx,cy+55*k+i*15,14,C.w,"c"));
  if(g.digital!==false)eisTxt(c,eisNum(g,r[g.digital||g.value]),cx,cy+79*k,25,C.w,"c");
  if(eisHas(v))eisNeedle(c,cx,cy,rad,at(clamp(eisAt(g,eisShown(g,v)),0,1)));},
 // Two on one dial [DA40 guide Fig 3-4, OIL and FUEL]: 100 degrees on each
 // side, both low at the bottom. Each has its own scale, bands, unit and
 // number; a failed side loses its needle and number (red X drawn by the page).
 dual(c,g,r,cx,cy,rad){
  eisFace(c,cx,cy,rad);eisTxt(c,g.label,cx,cy-rad*.875,14,C.w,"c");
  g.needles.forEach((n,i)=>{const dir=i?1:-1,at=f=>i?100*f-40:220-100*f,v=r[n.value],x=cx+dir*rad*EIS_DUAL.off;
   eisScale(c,n,cx,cy,rad,at);
   eisTxt(c,n.unit,x,cy+rad*EIS_DUAL.unitY,14,C.w,"c");
   eisTxt(c,eisNum(n,v),x,cy+rad*EIS_DUAL.digY,EIS_DUAL.digSize,C.w,"c");
   if(eisHas(v))eisNeedle(c,cx,cy,rad,at(clamp(eisAt(n,v),0,1)));});},
 // One lying down on the full page [DA40 guide Fig 3-4, AMPS and VOLTS], its
 // number between the name and the pointer.
 meter(c,g,r,y,x,w){ const v=r[g.value],cx=x+w/2;
  eisBands(c,g,y-10,9,x,w);
  LN(c,x,y-.5,x+w+1,y-.5,C.w,1);for(const e of[x,x+w])LN(c,e+.5,y-20,e+.5,y,C.w,1);
  if(g.ends)g.scale.forEach((s,i)=>eisTxt(c,String(s),x+i*w,y+9.5,14,C.w,"c"));
  eisTxt(c,g.label,cx,y-53,14,C.w,"c");eisTxt(c,eisNum(g,v),cx,y-34,17,C.w,"c");
  if(eisHas(v)){const p=eisX(g,v,x,w)+.5;poly(c,[[p,y-1],[p-9.5,y-22],[p+9.5,y-22]],C.w,C.blk,1);}},
 // The full page's columns [DA40 guide Fig 3-4, 3-7]: the scale and its bands
 // at x, a long tick every g.every and a short one halfway, each reading over
 // its column on two heights. A line crosses them where yellow and red start,
 // and a column there takes the color [guide p. 86]. peaks/order: each
 // peaked cylinder's peak in light blue, first/last tagged [DA40 guide
 // Fig 3-7]; sel: the one whose reading is boxed.
 graph(c,g,r,top,bottom,x,sel,peaks,order){
  const vals=r[g.value],pitch=153/vals.length,bw=Math.round(pitch*.81),at=v=>Math.round(bottom-(bottom-top)*eisAt(g,v));
  const caution=g.bands.filter(b=>b[2]!=="green"),half=g.every/2;
  eisTxt(c,g.label,x-47,top-27,14,C.w);
  for(const[lo,hi,col]of g.bands)rect(c,x+1,at(hi),10,at(lo)-at(hi),EIS_COLOR[col]);
  rect(c,x,top,1,bottom-top+1,C.w);
  for(let i=0,v;(v=g.scale[0]+i*half)<=g.scale[1];i++){rect(c,x,at(v),i%2?11:19,1,C.w);
   if(i%2===0)eisTxt(c,String(v),x-3,at(v)-1,14,C.w,"r");}
  for(const[lo,,col]of caution)rect(c,x+22,at(lo),154,1,EIS_COLOR[col]);
  vals.forEach((v,i)=>{const bx=Math.round(x+29.5+i*pitch),mx=bx+bw/2,ry=top-(i%2?38:12);
   if(eisHas(v)){const y=at(clamp(v,...g.scale)),lit=caution.filter(b=>v>=b[0]).pop();
    c.save();c.setLineDash([2.5,3.5]);LN(c,mx,ry+13,mx,y,"#787878",2);c.restore();
    rect(c,bx,y,bw,bottom+1-y,lit?EIS_COLOR[lit[2]]:C.w);
    const shade=c.createLinearGradient(bx,0,bx+bw,0); // round, by its edges
    for(const[f,a]of[[0,.55],[.27,0],[.73,0],[1,.55]])shade.addColorStop(f,`rgba(0,0,0,${a})`);
    rect(c,bx,y,bw,bottom+1-y,shade);}
   else{LN(c,bx,top,bx+bw,bottom,C.red,2);LN(c,bx+bw,top,bx,bottom,C.red,2);} // failed probe
   if(i===sel)rect(c,Math.round(mx)-23,ry-11,46,23,C.blk,C.cyn);
   eisTxt(c,eisHas(v)?String(Math.round(v)):"___",mx,ry,17,C.w,"c");
   if(peaks&&eisHas(peaks[i]))rect(c,bx,at(peaks[i])-1,bw,3,C.cyn);
   if(order&&order.length){ // no cylinder numbers then [Fig 3-7]
     const tag=i===order[0]?"1st":order.length===vals.length&&i===order[order.length-1]?"Last":null;
     if(tag){const w=txtW(c,tag,14);rect(c,Math.round(mx-w/2)-2,bottom+3,w+4,16,C.cyn);
      eisTxt(c,tag,mx,bottom+11,14,C.blk,"c");}}
   else{if(i===sel)rect(c,Math.round(mx)-6,bottom+3,12,13,C.cyn);
    eisTxt(c,String(i+1),mx+.5,bottom+9,10,i===sel?C.blk:C.w,"c");}});},
};
// What a red X covers on the newer kinds, [x, y, width, height]; the tanks only on the side that failed.
const eisCross=(g,y,bad)=>({slide:[4,y-84,143,106],pair:[4,y-34,143,g.ends?64:54],cylinders:[4,y-62,143,98],
 upright:g.values?bad.length>1?[4,y-88,70,128]:bad[0]?[44,y-88,30,106]:[4,y-88,30,106]:[98,y-88,48,128]})[g.kind];
