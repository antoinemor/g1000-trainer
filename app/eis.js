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
// Round dials (full-page EIS): angle in degrees, math convention.
const eisPt=(cx,cy,rad,deg)=>{const t=deg*Math.PI/180;return[cx+rad*Math.cos(t),cy-rad*Math.sin(t)];};
const eisRing=(c,cx,cy,rad,a0,a1,col,w)=>{c.lineWidth=w;c.strokeStyle=col;c.beginPath();
 const n=Math.max(2,Math.ceil(Math.abs(a1-a0)/3));
 for(let i=0;i<=n;i++){const p=eisPt(cx,cy,rad,a0+(a1-a0)*i/n);i?c.lineTo(...p):c.moveTo(...p);}c.stroke();};
const eisNeedle=(c,cx,cy,rad,deg)=>{const[mx,my]=eisPt(cx,cy,rad-18,deg),[tx,ty]=eisPt(cx,cy,rad-6,deg);
 const ux=(tx-mx)/12,uy=(ty-my)/12;
 LN(c,...eisPt(cx,cy,10,deg),...eisPt(cx,cy,rad-24,deg),C.w,3);
 poly(c,[[tx,ty],[mx-uy*6,my+ux*6],eisPt(cx,cy,rad-30,deg),[mx+uy*6,my-ux*6]],C.w);
 c.fillStyle=C.w;c.beginPath();c.arc(cx,cy,6,0,7);c.fill();};
const eisShown=(g,v)=>g.deadZone&&v>g.deadZone[0]&&v<g.deadZone[1]?g.deadZone[0]:v;
const eisAt=(g,v)=>(v-g.scale[0])/(g.scale[1]-g.scale[0]);
const eisHas=v=>v!=null&&Number.isFinite(v);
// To a number of decimals, or to the nearest step.
const eisNum=(g,v)=>!eisHas(v)?"___":(g.signed&&v>=0?"+":"")+
 (g.digits?v.toFixed(g.digits):String(Math.round(v/(g.step||1))*(g.step||1)));

// Centered or right aligned letters, on whole pixels.
const eisTxt=(c,s,x,y,size,col,al)=>{const w=txtW(c,s,size);txt(c,s,Math.round(al==="c"?x-w/2:al==="r"?x-w:x),y,size,col);};

// Dual-dial digital placement [Cockpit Ref p.6 figure]: inset from the
// rim bands, clear of the circle at that height (harness-asserted).
const EIS_DUAL={off:.36,unitY:.24,digY:.58,digSize:19};
// A round gauge's measures: center, radius, the angle of its low end, and from
// the center down: its name (size, line), its number, the numbers of its two
// ends. Of the Nav III guide's figures; an airplane's own go in the gauge's dial.
const EIS_ARC={cx:75,rad:64.5,start:202.5,name:[10,7],num:31,ends:[32,32]};
const eisArc=g=>({...EIS_ARC,...g.dial});
if(typeof globalThis!=="undefined")globalThis.eisArc=eisArc;
const EIS_KINDS={
 // A round one, its number under the name. It goes 225 degrees round.
 arc(c,g,r,y){
  const{cx,rad:R,start,name,num,ends}=eisArc(g),v=r[g.value];
  const at=(f,rad)=>{const t=(start-225*f)*Math.PI/180;return[cx+rad*Math.cos(t),y-rad*Math.sin(t)];};
  const ring=(f0,f1,rad,col,w)=>{c.lineWidth=w;c.strokeStyle=col;c.beginPath();
   const n=Math.max(1,Math.ceil(60*(f1-f0)));
   for(let i=0;i<=n;i++){const p=at(f0+(f1-f0)*i/n,rad);i?c.lineTo(...p):c.moveTo(...p);}
   c.stroke();};
  ring(0,1,R,C.w,1);
  let bands=g.bands;
  if(g.greenTopAlt){let top=2500;for(const[alt,t]of g.greenTopAlt)if((S.alt||0)>=alt)top=t;
   bands=bands.map(([lo,hi,col])=>col==="green"?[lo,top,col]:lo>=2500&&lo<2700?[top,2700,col]:[lo,hi,col]);}
  for(const[lo,hi,col]of bands)ring(eisAt(g,lo),eisAt(g,hi),R-4.5,EIS_COLOR[col],5);
  for(const f of[0,1])LN(c,...at(f,R+.5),...at(f,R-11.5),C.w,1.5);
  if(eisHas(v)){const f=clamp(eisAt(g,v),0,1),[mx,my]=at(f,R-17.5),[tx,ty]=at(f,R-7.5);
   const ux=(tx-mx)/10,uy=(ty-my)/10; // along the needle
   LN(c,...at(f,8),...at(f,R-20.5),C.w,2);
   poly(c,[[tx,ty],[mx-uy*5,my+ux*5],at(f,R-23.5),[mx+uy*5,my-ux*5]],C.w);}
  eisTxt(c,g.label,cx,y+name[1],name[0],C.w,"c");
  eisTxt(c,eisNum(g,v),cx,y+num,25,C.w,"c");
  eisTxt(c,String(g.scale[0]),9,y+ends[0],10,C.w);eisTxt(c,String(g.scale[1]),149,y+ends[1],10,C.w,"r");},
 // One lying down. ends: the scale's two ends under it. A reading for each
 // cylinder: the hottest one, its number in the pointer.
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
  eisTxt(c,g.label,cx,y-28,14,C.w,"c");
  if(eisHas(v)){const x=eisX(g,v,bx,bw);
   poly(c,[[x,y-1],[x-7,y-8],[x-7,y-18],[x+7,y-18],[x+7,y-8]],C.w,C.blk,1);
   if(cyl!=null)eisTxt(c,String(cyl+1),x+.5,y-11,10,C.blk,"c");}},
 // Fuel: one line for both tanks, L above and R below. values: [left, right].
 // every: gallons between two marks; the scale ends at F.
 tank(c,g,r,y){
  const max=g.scale[1],dz=g.deadZone,step=g.every||10;
  // Full, a tank reads where the color ends: 35 of a 182T's 43 gal [guide].
  const shown=v=>dz&&v>dz[0]&&v<dz[1]?dz[0]:Math.min(v,g.bands.length?g.bands[g.bands.length-1][1]:max);
  LN(c,EIS_X,y+.5,EIS_X+EIS_W,y+.5,C.w,1);
  eisBands(c,g,y-3,7);
  eisTxt(c,g.label+" "+r.fuelUnit,73,y-27,14,C.w,"c");
  const mark=(v,text)=>{const x=eisX(g,v)+.5;LN(c,x,y-7,x,y+8,C.w,1);eisTxt(c,text,Math.max(12,x),y+27,10,C.w,"c");};
  for(let v=0;v<max;v+=step)mark(v,String(v));
  mark(max,g.endLabel||"F");
  g.values.forEach((name,i)=>{ if(!eisHas(r[name]))return; const x=eisX(g,shown(r[name])),up=i?1:-1;
   poly(c,[[x,y+.5],[x-12,y+17*up],[x+12,y+17*up]],C.w,C.blk,1);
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
  if(g.peak&&eisHas(r[g.peak]))rect(c,x(r.cyl),bottom-at(r[g.peak])-3,bw,3,C.cyn);},
 // A name and its number; of the selected cylinder when there is one each.
 // optional: not there without a reading.
 row(c,g,r,y){ const v=r[g.value],n=Array.isArray(v)?v[r.cyl]:v;
  if(g.optional&&!eisHas(n))return;
  eisTxt(c,g.label,EIS_X,y,14,C.w);eisTxt(c,eisNum(g,n)+(g.unit||""),141,y,17,C.w,"r");},
 // Two readings around their unit, under a heading. The line turns yellow
 // when the first is under g.caution.
 numbers(c,g,r,y){ const[a,b]=g.values.map(k=>r[k]),low=eisHas(a)&&a<g.caution,col=low?C.blk:C.w;
  g.heading.forEach((t,i)=>eisTxt(c,t,[22,73,125][i],y-23,14,C.w,"c"));
  if(low)rect(c,0,y-13,151,26,C.yel);
  eisTxt(c,eisNum(g,a),24,y,17,col,"c");eisTxt(c,g.label,74,y,14,col,"c");eisTxt(c,eisNum(g,b),124,y,17,col,"c");},
 // A name between two lines.
 title(c,g,r,y){ const half=Math.ceil(txtW(c,g.label,14)/2)+3;
  eisTxt(c,g.label,73,y,14,C.w,"c");
  LN(c,EIS_X,y+.5,73-half,y+.5,C.w,1);LN(c,73+half,y+.5,EIS_X+EIS_W,y+.5,C.w,1); },
 // Full round dial [DA40 guide EIS-ENGINE page]: 270-degree sweep, low at
 // lower left, high at lower right. ticks: numbers round the rim;
 // digital: reading shown under the label (defaults to value).
 dial(c,g,r,cx,cy,rad){
  const v=r[g.value],at=f=>225-270*f;
  c.strokeStyle=C.w;c.lineWidth=2;c.beginPath();c.arc(cx,cy,rad,0,7);c.stroke();
  for(const[lo,hi,col]of g.bands)eisRing(c,cx,cy,rad-7,at(eisAt(g,lo)),at(eisAt(g,hi)),EIS_COLOR[col],7);
  for(const t of g.ticks||[]){const f=eisAt(g,t);
   LN(c,...eisPt(cx,cy,rad-2,at(f)),...eisPt(cx,cy,rad-12,at(f)),C.w,2);
   const[lx,ly]=eisPt(cx,cy,rad-26,at(f));eisTxt(c,String(t),lx,ly+5,15,C.w,"c");}
  if(eisHas(v))eisNeedle(c,cx,cy,rad,at(clamp(eisAt(g,eisShown(g,v)),0,1)));
  g.label.split("\n").forEach((ln,i)=>eisTxt(c,ln,cx,cy+rad*(.40+i*.16),14,C.w,"c"));
  if(g.digital!==false)eisTxt(c,eisNum(g,r[g.digital||g.value]),cx,cy+rad*.74,26,C.w,"c");},
 // Dual-needle dial [DA40 OIL and FUEL]: left needle sweeps the left half
 // (low at bottom, high at top), right needle the right half. Each side
 // has its own scale, bands, unit and digital; a failed side loses its
 // needle and digital (red X drawn by the page).
 dual(c,g,r,cx,cy,rad){
  c.strokeStyle=C.w;c.lineWidth=2;c.beginPath();c.arc(cx,cy,rad,0,7);c.stroke();
  g.needles.forEach((n,i)=>{const dir=i?1:-1,at=f=>270+dir*180*f,v=r[n.value];
   for(const[lo,hi,col]of n.bands)eisRing(c,cx,cy,rad-7,at(eisAt(n,lo)),at(eisAt(n,hi)),EIS_COLOR[col],7);
   if(eisHas(v))eisNeedle(c,cx,cy,rad,at(clamp(eisAt(n,v),0,1)));
   eisTxt(c,n.unit,cx+dir*rad*EIS_DUAL.off,cy+rad*EIS_DUAL.unitY,14,C.w,"c");
   eisTxt(c,eisNum(n,v),cx+dir*rad*EIS_DUAL.off,cy+rad*EIS_DUAL.digY,EIS_DUAL.digSize,C.w,"c");});
  eisTxt(c,g.label,cx,cy-rad*.62,14,C.w,"c");},
};
