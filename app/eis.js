"use strict";
// Engine gauges. Each kind draws any reading on any scale, and none knows an
// airplane: what a gauge shows is in its entry in app/aircraft.js.
//   c  canvas, the strip's top left corner at 0,0
//   g  the gauge: label, value (the reading's name), scale, bands...
//   r  readings by name; one that is not there gets no pointer, and "___"
//   y  where it stands
// Unified EIS_TRI (stream full-px rows, SP70 rel strip) [E]: arcs c(73,68)
// r=63 top half, 225deg start 210 CCW -> ends lower-right; digital in arc;
// bars outline x9-138 h13, bands bottom half, marker triangle w23 black
// outline; fuel double bar h28 markers w25 L/R.
const EIS_COLOR={white:C.w,green:"#008000",yellow:C.yel,red:C.red};
const eisAt=(g,v)=>(v-g.scale[0])/(g.scale[1]-g.scale[0]);
const eisHas=v=>v!=null&&Number.isFinite(v);
// To a number of decimals, or to the nearest step.
const eisNum=(g,v)=>!eisHas(v)?"___":(g.signed&&v>=0?"+":"")+
 (g.digits?v.toFixed(g.digits):String(Math.round(v/(g.step||1))*(g.step||1)));

const EIS_KINDS={
 // A round one, its number inside.
 arc(c,g,r,y){
  const cx=73,cy=y+63,rad=63,v=r[g.value],n=g.ticks;
  const at=f=>{const t=(210-225*f)*Math.PI/180;return[Math.cos(t),-Math.sin(t)];};
  const tick=(f,col)=>{const[ux,uy]=at(f);LN(c,cx+rad*ux,cy+rad*uy,cx+(rad-7)*ux,cy+(rad-7)*uy,col,3);};
  const sweep=(f0,f1,col,steps)=>{c.lineWidth=3;c.strokeStyle=col;c.beginPath();
   for(let i=0;i<=steps;i++){const[ux,uy]=at(f0+(f1-f0)*i/steps);i?c.lineTo(cx+rad*ux,cy+rad*uy):c.moveTo(cx+rad*ux,cy+rad*uy);}
   c.stroke();};
  sweep(0,1,C.w,60);
  for(let i=0;i<n;i++)tick(i/(n-1),C.w);
  for(const[lo,hi,col]of g.bands){const f0=eisAt(g,lo),f1=eisAt(g,hi);
   sweep(f0,f1,EIS_COLOR[col],40);
   for(let i=0;i<n;i++){const f=i/(n-1);if(f>=f0&&f<=f1)tick(f,EIS_COLOR[col]);}}
  if(eisHas(v)){const[ux,uy]=at(clamp(eisAt(g,v),0,1));
   LN(c,cx,cy,cx+ux*(rad-16),cy+uy*(rad-16),C.w,3);
   poly(c,[[cx+ux*rad,cy+uy*rad],[cx+ux*(rad-8)-uy*4,cy+uy*(rad-8)+ux*4],
           [cx+ux*(rad-16),cy+uy*(rad-16)],[cx+ux*(rad-8)+uy*4,cy+uy*(rad-8)-ux*4]],C.w);}
  txt(c,g.label,cx,y+78,14,C.w,"c");
  txt(c,eisNum(g,v),cx,y+99,25,C.w,"c");
  txt(c,String(g.scale[0]),3,y+99,10,C.w);txt(c,String(g.scale[1]),148,y+99,10,C.w,"r");},
 // One lying down. number: "label" puts its number after the name, "right"
 // at the other end of the line. ends: the scale's two ends under it.
 bar(c,g,r,y){
  const x=10,w=127,h=13,v=r[g.value],n=g.ticks||0;
  LN(c,x,y+h,x+w,y+h,C.w,1);LN(c,x,y,x,y+h,C.w,1);LN(c,x+w,y,x+w,y+h,C.w,1);
  for(let i=1;i<=n;i++){const tx=x+w*i/(n+1);LN(c,tx,y+h,tx,y+h-12,C.w,1);}
  for(const[lo,hi,col]of g.bands){const bx=Math.round(x+w*eisAt(g,lo));
   rect(c,bx,y+6,Math.round(x+w*eisAt(g,hi))-bx,7,EIS_COLOR[col]);}
  if(g.ends){txt(c,String(g.scale[0]),x,y+h+14,10,C.w);txt(c,String(g.scale[1]),138,y+h+14,10,C.w);} // anchor (138,y+h+14) [E]; align [U], prototype left
  if(g.number!=="right")txt(c,g.label+(g.number?" "+eisNum(g,v):""),73,y-16,14,C.w,"c");
  if(eisHas(v)){const mx=Math.round(x+w*clamp(eisAt(g,v),0,1));
   poly(c,[[mx,y+h],[mx-11,y-4],[mx+11,y-4]],C.w,C.blk,1);}
  if(g.number==="right"){txt(c,g.label,10,y-9,14,C.w);txt(c,eisNum(g,v),141,y-9,17,C.w,"r");}},
 // Fuel: one bar for both tanks, L above and R below. values: [left, right].
 tank(c,g,r,y){
  const x=10,w=127,h=28,max=g.scale[1],px=v=>x+w*eisAt(g,v);
  LN(c,x,y+h,x+w,y+h,C.w,1);LN(c,x,y,x,y+h,C.w,1);LN(c,x+w,y,x+w,y+h,C.w,1);
  for(const f of[0.25,0.5,0.75])LN(c,x+w*f,y+h,x+w*f,y+h-25,C.w,1);
  for(const[lo,hi,col]of g.bands)rect(c,Math.round(px(lo)),y+14,Math.round(px(hi))-Math.round(px(lo)),14,EIS_COLOR[col]);
  txt(c,g.label+" "+r.fuelUnit,73,y-16,14,C.w,"c");
  const dz=g.deadZone,shown=v=>Math.min(dz&&v>dz[0]&&v<dz[1]?dz[0]:v,max);
  g.values.forEach((name,i)=>{ if(!eisHas(r[name]))return; const cx=Math.round(px(shown(r[name])));
   poly(c,i?[[cx,y+14],[cx-12,y+32],[cx+12,y+32]]:[[cx,y+14],[cx-12,y-4],[cx+12,y-4]],C.w,C.blk,1);
   txt(c,"LR"[i],cx+1,i?y+26:y+2,10,C.blk,"c");});
  for(let v=0;v<max;v+=10)txt(c,String(v),px(v),y+45,10,C.w,"c");
  txt(c,"F",px(max),y+45,10,C.w,"c");},
 // One column for each cylinder, between two lines: selected cyan, others
 // white, red from g.warn [guide]. peak: the reading its hollow block marks.
 columns(c,g,r,top,bottom){
  const vals=r[g.value],n=vals.length,x0=10,pitch=127/n,bw=pitch*0.72,at=v=>(bottom-top)*clamp(eisAt(g,v),0,1);
  vals.forEach((v,i)=>{ const x=x0+i*pitch+(pitch-bw)/2,col=i===r.cyl?C.cyn:(v>=g.warn?C.red:C.w);
   for(let yy=bottom-4;yy>bottom-at(v);yy-=6)rect(c,x,yy-3,bw,3,col);
   txt(c,String(i+1),x0+i*pitch+pitch/2,bottom+16,12,i===r.cyl?C.cyn:C.w,"c");});
  if(g.peak&&eisHas(r[g.peak])){ // hollow peak block [guide]
   c.strokeStyle=C.w;c.lineWidth=3;c.strokeRect(x0+r.cyl*pitch+(pitch-bw)/2,bottom-at(r[g.peak])-5,bw,6);}},
 // A name and its number; of the selected cylinder when there is one each.
 row(c,g,r,y){ const[x0,x1]=g.x||[10,141],v=r[g.value];
  txt(c,g.label,x0,y,14,C.w);txt(c,eisNum(g,Array.isArray(v)?v[r.cyl]:v),x1,y,17,C.w,"r");},
 // Two readings around their unit, under a heading. The line turns yellow
 // when the first is under g.caution.
 numbers(c,g,r,y){ const[a,b]=g.values.map(k=>r[k]),low=a<g.caution,col=low?C.blk:C.w;
  g.heading.forEach((t,i)=>txt(c,t,[14,73,137][i],y-27,14,C.w,"c"));
  if(low)rect(c,0,y-13,151,26,C.yel);
  txt(c,eisNum(g,a),24,y,17,col,"c");txt(c,g.label,74,y,14,col,"c");txt(c,eisNum(g,b),124,y,17,col,"c");},
 // A line of text.
 title(c,g,r,y){ txt(c,g.label,73,y,14,C.w,"c"); },
};
