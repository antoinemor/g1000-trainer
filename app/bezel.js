"use strict";
const AFCS158=[["AP","FD"],["HDG","ALT"],["NAV","VNV"],["APR","BC"],["VS","NOSE UP"],["FLC","NOSE DN"]]; // GFC700 labels [guide]
const RKEYS=[["D→","MENU"],["FPL","PROC"],["CLR","ENT"]];
// Concentric dual knobs (bezel-inventory §3): outer ring ⌀40 (CRS/BARO 39),
// inner knob ⌀28-29. Hit-test by radius from knob centre: r<=inner/2 is the
// inner disc, inner/2<r<=d/2 the outer annulus, beyond d/2 (square corners)
// is not the knob at all. Single knobs report "inner" (their only ring).
function knobRing(dx,dy,d,innerD){ const r=Math.hypot(dx,dy);
 if(r>d/2)return null;
 if(innerD&&r>innerD/2)return "outer";
 return "inner"; }
// FMS page groups [guide 1.6]: cursor off, outer cycles group and inner
// cycles page within group. Cursor/menu/window active: LARGE (outer)
// knob moves cursor/highlights field, SMALL (inner) enters characters
// and values. FMS push toggles cursor.
const FMS_GROUPS=[["MAP",["NAVMAP","TRAFFIC","STRMSCP","WX","TERRAIN"]],
 ["WPT",["WPTAPT","WPTINT","WPTNDB","WPTVOR","WPTUSR"]],
 ["AUX",["TRIP","UTILITY","GPS","XM","SETUP","SYSTEM"]],
 ["NRST",["NRSTAPT","NRSTINT","NRSTNDB","NRSTVOR","NRSTUSR","NRSTFREQ","NRSTAIRSPACE"]]];
function fmsPageGroup(page){ const g=FMS_GROUPS.find(([,pages])=>pages.includes(page)); return g?g[0]:null; }
function catDo(action,fn){const m=S.mfd; // OK/CANCEL confirmation [guide catalog]
 if(m.catConfirm===action){m.catConfirm=null;fn();}
 else m.catConfirm=action;}
function setMfdPage(page){ // per-page WPT/NRST cursor: switching pages
 // must not carry a list index into a different list
 const m0=mfdSoftInit();m0.wptCursors??={};
 if(S.mfd.page.startsWith("WPT")||S.mfd.page.startsWith("NRST"))
  m0.wptCursors[S.mfd.page]=S.wptCursor;
 if(page.startsWith("WPT")||page.startsWith("NRST"))
  S.wptCursor=m0.wptCursors[page]||0;
 // leaving stored-plan EDIT: write back, restore active [guide catalog]
 if(S.mfd.editCat!=null&&S.mfd.page==="FPL"&&page!=="FPL"){const c=S.mfd.catalog[S.mfd.editCat];
  if(c)c.legs=[...S.fpl]; if(S.mfd.savedActive)S.fpl=S.mfd.savedActive;
  S.mfd.editCat=null;S.mfd.savedActive=null;}
 if(S.mfd.page!==page)S.mfd.prevPage=S.mfd.page;
 S.mfd.page=page; S.mfdSoft=0; S.mfd.cursorOn=false; S.mfd.menu=null; S.mfd.info=null; S.mfd.chart=false; }
// Circular knob drag helpers (harness-asserted): wrapped angular delta
// in radians; clockwise on screen (atan2 y-down) is positive = turn +1.
function knobAngleDelta(a0,a1){ let d=a1-a0;
 while(d>Math.PI)d-=2*Math.PI; while(d<-Math.PI)d+=2*Math.PI; return d; }
const KNOB_DETENT_RAD=Math.PI/5; // 36deg of finger travel = 1 detent
const KNOBS=[]; // registry for mobile scrub sheet (label/unit/dual/turn/push)
if(typeof globalThis!=="undefined"){ globalThis.KNOBS=KNOBS; globalThis.knobRing=knobRing; globalThis.knobAngleDelta=knobAngleDelta; globalThis.KNOB_DETENT_RAD=KNOB_DETENT_RAD; globalThis.fmsPageGroup=fmsPageGroup; globalThis.FMS_GROUPS=FMS_GROUPS; }
function el(tag,cls,txtv){const e=document.createElement(tag);if(cls)e.className=cls;if(txtv!=null)e.textContent=txtv;return e;}
function knobArrows(host,x,y,d,dual){ // white rotation arrows baked around knobs in bezel art
 if(!document.createElementNS)return;
 const R=d/2+7,svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
 svg.setAttribute("viewBox",`0 0 ${2*R+8} ${2*R+8}`);
 svg.style.cssText=`position:absolute;left:${x-R-4}px;top:${y-R-4}px;width:${2*R+8}px;height:${2*R+8}px;pointer-events:none`;
 const arc=(r,a0,a1)=>{const p0=[R+4+r*Math.cos(a0),R+4+r*Math.sin(a0)],p1=[R+4+r*Math.cos(a1),R+4+r*Math.sin(a1)];
  return `M${p0[0].toFixed(1)},${p0[1].toFixed(1)} A${r},${r} 0 0 1 ${p1[0].toFixed(1)},${p1[1].toFixed(1)}`;};
 const head=(r,a,dir)=>{const px=R+4+r*Math.cos(a),py=R+4+r*Math.sin(a);
  const tx=-Math.sin(a)*dir,ty=Math.cos(a)*dir,nx=Math.cos(a),ny=Math.sin(a);
  return `M${(px+tx*6).toFixed(1)},${(py+ty*6).toFixed(1)} L${(px-tx*2+nx*3.4).toFixed(1)},${(py-ty*2+ny*3.4).toFixed(1)} L${(px-tx*2-nx*3.4).toFixed(1)},${(py-ty*2-ny*3.4).toFixed(1)} Z`;};
 let paths="";
 for(const sgn of[-1,1]){const a0=-Math.PI/2+sgn*0.55,a1=-Math.PI/2+sgn*1.25;
  paths+=`<path d="${arc(R,Math.min(a0,a1),Math.max(a0,a1))}" fill="none" stroke="#eee" stroke-width="2"/>`;
  paths+=`<path d="${head(R,a1,sgn)}" fill="#eee"/>`;
  if(dual){const r2=d*0.34+5,b0=-Math.PI/2+sgn*0.7,b1=-Math.PI/2+sgn*1.45;
   paths+=`<path d="${arc(r2,Math.min(b0,b1),Math.max(b0,b1))}" fill="none" stroke="#ddd" stroke-width="1.6"/>`;
   paths+=`<path d="${head(r2,b1,sgn)}" fill="#ddd"/>`;}}
 svg.innerHTML=paths;host.appendChild(svg);}
// dual = inner-knob diameter in px (28/29 per inventory §3) or falsy for a
// single knob. fn(dir,outer,shift): outer=true for the outer ring.
// Wheel/drag/right-click act on the ring under the pointer (radius from
// centre); Shift flips to the other ring as an override. Clicking the
// centre disc pushes (the physical inner knob pushes); clicking the outer
// annulus steps the outer ring +1. Vertical drag rotates the ring grabbed
// at pointerdown, one detent per 20 screen px, and suppresses the
// trailing click. Wheel: deltas accumulate, 100px = 1 detent, so one
// mouse notch (deltaY 100, or 3 lines) = one detent and trackpad
// micro-deltas no longer step per event (Guy Dec 20: way too sensitive).
// Two knobs are told apart by touch [guide Fig 1-3]: HDG has three finger
// notches in its face, and the CRS one is a triangle inside the BARO ring.
// The shape turns with the knob, so it needs no pointer.
const KNOB_FACE={
 notches:[90,210,330].map(a=>`<circle cx="${(50*Math.cos(a*Math.PI/180)).toFixed(1)}" cy="${(50*Math.sin(a*Math.PI/180)).toFixed(1)}" r="21"/>`).join(""),
 triangle:'<path d="M0,-31 L26.8,15.5 L-26.8,15.5 Z"/>'};
function makeKnob(unit,x,y,d,label,fn,pushFn,dual,opts){ const host=document.getElementById(unit); const k=el("div","knob");k.style.cssText=`left:${x-d/2}px;top:${y-d/2}px;width:${d}px;height:${d}px`;k.innerHTML="<span class=\"inner\"></span><span class=\"ptr\"></span>";
 k.title=label+(dual?" — wheel/drag outer ring vs inner disc by radius, Shift flips ring, click centre pushes, click ring steps +1, right-click steps −1":" — wheel/drag rotates, click pushes, right-click steps −1");
 if(d>=24&&!(opts&&opts.arrows===false))knobArrows(host,x,y,d,dual);
 const innerEl=k.children&&k.children[0],ptr=k.children&&k.children[1];
 if(dual&&innerEl&&innerEl.style){ const p=dual/d*100,o=(100-p)/2;
  innerEl.style.cssText=`left:${o}%;top:${o}%;width:${p}%;height:${p}%`; }
 const shape=opts&&opts.shape;let face=null;
 if(shape&&innerEl){ k.className+=" "+shape;
  innerEl.innerHTML=`<svg viewBox="-50 -50 100 100">${KNOB_FACE[shape]}</svg>`;
  face=innerEl.firstElementChild; }
 const ang={outer:0,inner:0};
 const turn=(dir,ring,sh)=>{ if(drag)drag.turned=(drag.turned||0)+1;
  ang[ring]=(ang[ring]+dir*(ring==="outer"?7.5:15))%360;
  if(face&&ring==="inner")face.style.transform=`rotate(${ang.inner}deg)`;
  else if(ptr&&ptr.style){ // pointer tick sits in the ring that turned
   if(dual&&ring==="outer"){ptr.style.top="1%";ptr.style.height="13%";ptr.style.transformOrigin="50% 377%";}
   else if(dual){ptr.style.top="17%";ptr.style.height="20%";ptr.style.transformOrigin="50% 165%";}
   ptr.style.transform=`rotate(${ang[ring]}deg)`; }
  fn(dir,ring==="outer",!!sh); };
 // Ring under the pointer; null outside the knob disc. Coordinate-less
 // synthetic events default to outer for wheel/right-click (coarse ring)
 // and inner for click (push), matching the pre-radius behaviour.
 const ringAt=(e,fallback)=>{ let dx,dy;
  if(e&&typeof e.offsetX==="number"&&typeof e.offsetY==="number"){dx=e.offsetX-d/2;dy=e.offsetY-d/2;}
  else if(e&&typeof e.clientX==="number"&&k.getBoundingClientRect){const r=k.getBoundingClientRect();dx=e.clientX-r.left-d/2;dy=e.clientY-r.top-d/2;}
  else return fallback;
  return knobRing(dx,dy,d,dual||0); };
 const effRing=(e,fallback)=>{ const r=ringAt(e,fallback);
  if(!r)return null;
  return (dual&&e&&e.shiftKey)?(r==="outer"?"inner":"outer"):r; };
 let wheelAcc=0,wheelAt=0;
 k.addEventListener("wheel",e=>{e.preventDefault();const r=effRing(e,dual?"outer":"inner");if(!r)return;
  const now=Date.now(); if(now-wheelAt>300)wheelAcc=0; wheelAt=now;
  const px=e.deltaMode===1?e.deltaY*40:e.deltaMode===2?e.deltaY*400:e.deltaY;
  if(Math.sign(px)!==Math.sign(wheelAcc))wheelAcc=0;
  wheelAcc+=px;
  const steps=Math.trunc(wheelAcc/100);
  if(steps){wheelAcc-=steps*100;
   const dir=steps<0?1:-1;
   for(let i=0;i<Math.min(3,Math.abs(steps));i++)turn(dir,r,e.shiftKey);} },{passive:false});
 let drag=null,suppressClick=false;
 // Mobile/touch (pointerType touch/pen only; desktop mouse unchanged):
 // vertical scrub detents are 20 SCREEN px (clientY, scale-independent),
 // tap left/right third = -/+, tap centre = push, double-tap centre =
 // dblFn (BARO STD), hold 380ms = knob scrub sheet (mobile.js).
 const reg={el:k,unit,label,dual:!!dual,turn,pushFn:pushFn||null,
  dblFn:(opts&&opts.dblFn)||null,lastRing:dual?"inner":"inner"};
 KNOBS.push(reg);
 let downInfo=null,holdTimer=null,lastCentreTap=0;
 const fracX=e=>{ if(e&&typeof e.clientX==="number"&&k.getBoundingClientRect){
    const r=k.getBoundingClientRect(); if(r.width)return (e.clientX-r.left)/r.width; }
   if(e&&typeof e.offsetX==="number")return e.offsetX/d; return 0.5; };
 // Touch tap = push/step, decided on pointerUP, not the trailing click:
 // real finger taps jitter, and cumulative |dy| movement used to trip
 // click-suppression so the push never fired (Guy Dec 21 touchscreen).
 // A tap is short (<380ms, before hold-sheet), stays within 14 screen
 // px displacement from touchdown, and turned no detents. Dual inner
 // disc anywhere pushes (physical inner knob); single-knob centre
 // half pushes, outer quarters step -/+; dual outer annulus steps.
 const handleTouchTap=info=>{ const f=info.frac,r=info.ring; reg.lastRing=r;
  const rad=Math.hypot(f-0.5,(info.fracY??0.5)-0.5);
  const push=()=>{ const now=Date.now();
   if(reg.dblFn&&now-lastCentreTap<400){lastCentreTap=0;reg.dblFn();return;}
   lastCentreTap=now;
   if(pushFn)pushFn(); else turn(1,r,false); };
  if(dual&&r==="inner"){push();return;}
  if(!dual&&rad<=0.38){push();return;} // generous centre push disc (HDG SYNC)
  if(f<0.18){turn(-1,r,false);return;}
  if(f>0.82){turn(1,r,false);return;}
  if(dual){turn(1,r,false);return;} // outer annulus top/bottom
  push(); };
 k.addEventListener("pointerdown",e=>{ let r=effRing(e,"inner");
  const touch=e.pointerType==="touch"||e.pointerType==="pen";
  if(!r&&touch)r=dual?"outer":"inner"; // enlarged mobile hit corners
  if(!r)return;
  const sx=typeof e.clientX==="number"?e.clientX:e.offsetX,
        sy=typeof e.clientY==="number"?e.clientY:e.offsetY;
  drag={touch,ring:r,shift:!!e.shiftKey,y:sy||0,acc:0,moved:0,ang:null,angAcc:0,
        sx,sy,maxDist:0,turned:0};
  downInfo={touch,frac:fracX(e),fracY:(()=>{ if(typeof e.clientY==="number"&&k.getBoundingClientRect){const rr=k.getBoundingClientRect(); if(rr.height)return (e.clientY-rr.top)/rr.height;} return typeof e.offsetY==="number"?e.offsetY/d:0.5; })(),ring:r,at:Date.now()};
  if(touch&&typeof globalThis!=="undefined"&&globalThis.openKnobSheet){
   if(holdTimer)clearTimeout(holdTimer);
   holdTimer=setTimeout(()=>{ if(drag&&drag.maxDist<=14&&!drag.turned){
     suppressClick=true; drag=null; downInfo=null;
     globalThis.openKnobSheet(reg,r); } },380); }
  if(k.setPointerCapture&&e.pointerId!=null){try{k.setPointerCapture(e.pointerId);}catch(_){}} });
 k.addEventListener("pointermove",e=>{ if(!drag){ // hover: show which ring the wheel would turn
    const r=effRing(e,null); if(k.dataset){if(r)k.dataset.ring=r;else delete k.dataset.ring;} return; }
  const y=(typeof e.clientY==="number"?e.clientY:e.offsetY)||0,dy=y-drag.y; drag.y=y;
  drag.moved+=Math.abs(dy);
  {const mx=typeof e.clientX==="number"?e.clientX:e.offsetX;
   if(typeof mx==="number"&&typeof drag.sx==="number")
    drag.maxDist=Math.max(drag.maxDist,Math.hypot(mx-drag.sx,y-drag.sy));
   else if(typeof drag.sy==="number")
    drag.maxDist=Math.max(drag.maxDist,Math.abs(y-drag.sy));}
  if(drag.maxDist>14&&holdTimer){clearTimeout(holdTimer);holdTimer=null;}
  // Circular drag (dogfood Dec 21): finger circling the dial turns it.
  // Angle about knob centre (screen coords, scale-proof); centre
  // deadzone avoids angle noise near the hub. Tangential travel must
  // dominate vertical travel for the angular path, else the legacy
  // vertical scrub below handles it -- never both for one event.
  let circled=false;
  if(typeof e.clientX==="number"&&typeof e.clientY==="number"&&k.getBoundingClientRect){
   const r=k.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
   const dx=e.clientX-cx,dyy=e.clientY-cy,rad=Math.hypot(dx,dyy);
   const dead=Math.max(18,r.width*0.30); // hub angle noise -> erratic HDG
   if(rad>dead){ const ang=Math.atan2(dyy,dx);
    if(drag.ang!=null){ const da=knobAngleDelta(drag.ang,ang);
     if(Math.abs(da)*rad>0.6*Math.abs(dy)&&Math.abs(da)<1.2){ circled=true;
      drag.angAcc+=da; drag.moved+=Math.abs(da)*rad;
      let n=0; while(drag.angAcc>=KNOB_DETENT_RAD&&n<2){turn(1,drag.ring,drag.shift);drag.angAcc-=KNOB_DETENT_RAD;n++;}
      n=0; while(drag.angAcc<=-KNOB_DETENT_RAD&&n<2){turn(-1,drag.ring,drag.shift);drag.angAcc+=KNOB_DETENT_RAD;n++;}
      if(Math.abs(drag.angAcc)>KNOB_DETENT_RAD)drag.angAcc=Math.sign(drag.angAcc)*KNOB_DETENT_RAD; } }
    drag.ang=ang; }
   else drag.ang=null; } // re-entering from hub: no angle jump
  if(!circled){ drag.acc+=dy;
   const px=drag.touch?26:20; let n=0;
   while(drag.acc<=-px&&n<2){turn(1,drag.ring,drag.shift);drag.acc+=px;n++;}
   n=0; while(drag.acc>=px&&n<2){turn(-1,drag.ring,drag.shift);drag.acc-=px;n++;}
   drag.acc=Math.max(-px,Math.min(px,drag.acc)); } });
 const endDrag=(e,cancelled)=>{ if(holdTimer){clearTimeout(holdTimer);holdTimer=null;}
  const info=downInfo,wasDrag=drag; drag=null;
  if(!cancelled&&info&&info.touch&&wasDrag&&
     Date.now()-info.at<380&&wasDrag.maxDist<=14&&!wasDrag.turned){
   suppressClick=true; downInfo=null; handleTouchTap(info); return; }
  if(wasDrag&&(wasDrag.turned||wasDrag.maxDist>4||wasDrag.moved>4))
   suppressClick=true; };
 k.addEventListener("pointerup",e=>endDrag(e,false));
 k.addEventListener("pointercancel",e=>endDrag(e,true));
 k.addEventListener("pointerleave",()=>{ if(k.dataset)delete k.dataset.ring; });
 k.addEventListener("click",e=>{ if(suppressClick){suppressClick=false;return;}
  if(downInfo&&downInfo.touch){ // click-only touch (no pointerup seen)
   const info=downInfo; downInfo=null; handleTouchTap(info); return; }
  const raw=ringAt(e,"inner"); if(!raw)return;
  if(pushFn&&raw==="inner"&&!(dual&&e&&e.shiftKey))pushFn();
  else { const r=effRing(e,"inner"); if(r)turn(1,r,e&&e.shiftKey); } });
 if(opts&&opts.dblFn)k.addEventListener("dblclick",e=>{
  if(downInfo&&downInfo.touch)return; // touch double-tap handled in click
  if(ringAt(e,"inner")==="inner")opts.dblFn(); });
 k.addEventListener("contextmenu",e=>{e.preventDefault();
  if(downInfo&&downInfo.touch)return; // iOS long-press callout, not -1
  const r=effRing(e,dual?"outer":"inner");if(r)turn(-1,r,e.shiftKey);});
 host.appendChild(k); return k; }
function makeKey(unit,x,y,label,fn,w=66,h=35,cls){ const host=document.getElementById(unit); const b=el("button","key"+(cls?" "+cls:""),label);
 if(label==="D\u2192"){ // Direct-To key: arrow shaft crosses THROUGH the D
  b.innerHTML='<svg width="38" height="18" viewBox="0 0 38 18" aria-label="Direct-To">'+
   '<path d="M12 2.8V15.2H15.5A6.2 6.2 0 0 0 15.5 2.8Z" fill="none" stroke="#f0f0f0" stroke-width="2"/>'+
   '<path d="M5.5 9H26" stroke="#f0f0f0" stroke-width="1.1"/><path d="M25 4.4L33.5 9L25 13.6Z" fill="#f0f0f0"/></svg>';
  b.style.lineHeight="0"; }
 b.style.cssText=`left:${x}px;top:${y}px;width:${w}px;height:${h}px`;b.onclick=fn;host.appendChild(b);return b; }
// A canvas of the display's 1024 by 768 is stretched on a high-density
// screen, and everything on it is blurred. This gives it 1 to 3 times the
// pixels, as many as it takes up on the screen; drawing stays in display px.
function fitCanvas(ctx){ const cv=ctx.canvas;
 const r=cv&&cv.getBoundingClientRect?cv.getBoundingClientRect():null;
 if(!r||!r.width)return;
 const k=clamp(Math.ceil(r.width*((typeof window!=="undefined"&&window.devicePixelRatio)||1)/1024-0.05),1,3);
 if(cv.width!==1024*k){cv.width=1024*k;cv.height=768*k;} }
function buildUnit(unit,isPFD){
 const host=document.getElementById(unit); host.className="unit";
 const cv=el("canvas"); cv.width=1024;cv.height=768; cv.id=unit+"cv"; host.appendChild(cv);
 // Label boxes stay inside the 121px columns (104px control field):
 // centred labels 104 wide, so right-column boxes end at x1265 not 1273.
 const lbl=(t,x,y)=>{const s=el("div","lbl",t);s.style.cssText=`left:${x-80}px;top:${y}px;width:160px`;host.appendChild(s);return s;};
 // left column centres x55, right x1213 (frame coords, inventory §3)
 makeKnob(unit,102,86,59,"NAV VOL — push toggles NAV ID audio",
  d=>{const i=(S.tuneNav||"NAV1")==="NAV2"?1:0; S.vol.nav[i]=clamp(S.vol.nav[i]+d,0,10);},
  ()=>{const i=(S.tuneNav||"NAV1")==="NAV2"?1:0; S.navId[i]=!S.navId[i];});
 // swap keys: NAV rect x63-95, COM x1169-1203, both y206-228
 makeKey(unit,128,136,"⇄",()=>swapFreq(S.tuneNav||"NAV1"),47,27,"swap");
 // dual tuning knobs: outer ring MHz, inner disc kHz; push cycles 1-2
 makeKnob(unit,102,214,74,"NAV tuning — outer ring MHz, inner disc kHz", (d,outer)=>stepFreq(S.tuneNav||"NAV1",outer,d),()=>{S.tune=(S.tuneNav||"NAV1")==="NAV1"?"NAV2":"NAV1"; S.tuneNav=S.tune;},50);
 makeKnob(unit,1338,214,74,"COM tuning — outer ring MHz, inner disc kHz",(d,outer)=>stepFreq(S.tuneCom||"COM1",outer,d),()=>{S.tune=(S.tuneCom||"COM1")==="COM1"?"COM2":"COM1"; S.tuneCom=S.tune;},50);
 makeKnob(unit,1332,86,59,"COM VOL — push toggles squelch",
  d=>{const i=(S.tuneCom||"COM1")==="COM2"?1:0; S.vol.com[i]=clamp(S.vol.com[i]+d,0,10);},
  ()=>{const i=(S.tuneCom||"COM1")==="COM2"?1:0; S.comSq[i]=!S.comSq[i];});
 {const ck=makeKey(unit,1271,136,"⇄",()=>swapFreq(S.tuneCom||"COM1"),47,27,"swap");
  if(ck.addEventListener){let t=null,held=false; // hold ~2s = EMERG 121.500 [guide]
   ck.addEventListener("pointerdown",()=>{held=false;
    t=setTimeout(()=>{held=true;const i=(S.tuneCom||"COM1")==="COM2"?1:0;
     S.com[i].a=121.5;},2000);});
   ck.addEventListener("pointerup",()=>{if(t)clearTimeout(t);});
   ck.onclick=()=>{if(!held)swapFreq(S.tuneCom||"COM1");};}}
 // Left knob is HDG on BOTH units (identical GDU bezels, guide Fig 1-3;
 // CRS is the right CRS/BARO inner disc). Guy Dec 20: MFD was mislabelled CRS.
 makeKnob(unit,102,366,86,"HDG — click pushes HDG SYNC",d=>{S.hdgBug=wrap360(S.hdgBug+d);},()=>{S.hdgBug=Math.round(S.hdg);},0,{shape:"notches"});
 // ALT knob (55,678) is in the shared frame artwork on both units
 makeKnob(unit,102,848,86,"ALT — outer ring thousands, inner disc hundreds [guide]",
  (d,outer)=>setAltBug(S.altBug+d*(outer?1000:100)),()=>{},58);
 // AFCS grid 158: cols centres 34/78 -> x19/63, rows centres 449+34k
 AFCS158.forEach((row,r)=>row.forEach((lab,ci)=>{ const b=makeKey(unit,ci?106:32,452+r*53,lab,()=>afcsPress(lab==="NOSE UP"?"UP":lab==="NOSE DN"?"DN":lab)); if(lab.startsWith("NOSE")&&b.style)b.style.fontSize="11px";b.style.lineHeight="1.05"; }));
 // right CRS/BARO + RANGE + keys + FMS (both units, per bezel inventory)
 // CRS/BARO: outer ring BARO, inner disc CRS [guide p. 8]; push = CRS CTR (baked label),
 // double-click centre = BARO STD.
 makeKnob(unit,1338,366,78,"CRS/BARO — outer ring BARO, inner disc CRS, double-click centre BARO STD",
  (d,outer)=>{ if(outer)setBaro(S.baro+d*0.01); else turnCrs(d); },
  ()=>centerCrs(),53,
  {dblFn:stdBaro,shape:"triangle"});
 // RANGE/PAN: pan-arrow ring (r≈32) is the artwork around this knob, so no
 // extra rotation arrows on top of it.
 makeKnob(unit,1338,516,66,"RANGE — push toggles PAN cursor; pan wheel=X, Shift+wheel=Y, I/J/K/L also pan",
  (d,outer,shift)=>{ if(isPFD){ if(S.pfd.insetPan){ if(shift)S.pfd.insetPanY+=d*10; else S.pfd.insetPanX+=d*10; }
   else turnRange(true,d);} // PFD RANGE = inset range; push PAN cursor pans inset
   else if(S.mfd.chart){const m=mfdSoftInit();
    m.chartZoom=clamp(m.chartZoom*(d>0?1.25:0.8),0.6,4);}
   else if(S.mfd.cursorOn&&(S.mfd.page==="NAVMAP"||S.mfd.page==="WX")){ if(shift)S.mfd.panY+=d*14; else S.mfd.panX+=d*14; }
   else turnRange(false,d); },
  ()=>{ if(isPFD){S.pfd.insetPan=!S.pfd.insetPan; // PUSH PAN on PFD inset [guide]
    if(!S.pfd.insetPan){S.pfd.insetPanX=0;S.pfd.insetPanY=0;} return;}
   if(S.mfd.page!=="NAVMAP"&&S.mfd.page!=="WX")return;
   S.mfd.cursorOn=!S.mfd.cursorOn;
   if(!S.mfd.cursorOn){S.mfd.panX=0;S.mfd.panY=0;} },0,{arrows:false}); // push = pan cursor on/off [guide]; centre on exit [I]
 {const pan=el("div");pan.style.cssText="position:absolute;left:1283px;top:461px;width:110px;height:110px;pointer-events:none;color:#eee;font-size:18px";
  pan.innerHTML='<span style="position:absolute;left:46px;top:2px">▲</span><span style="position:absolute;left:46px;bottom:-6px">▼</span><span style="position:absolute;left:-4px;top:44px">◀</span><span style="position:absolute;right:-4px;top:44px">▶</span>';
  host.appendChild(pan);}
 RKEYS.forEach((row,r)=>row.forEach((lab,ci)=>{ const b=makeKey(unit,ci?1342:1268,616+r*53,lab,()=>rightKey(lab,isPFD));
  if(lab==="CLR"&&b.addEventListener){let t=null,held=false;
   b.addEventListener("pointerdown",()=>{held=false;t=setTimeout(()=>{held=true;clrPress(true,isPFD);},700);});
   b.addEventListener("pointerup",()=>{if(t)clearTimeout(t);});
   b.onclick=()=>{if(!held)rightKey("CLR",isPFD);};} })); // CLR tap back-out, hold NAV MAP [guide]
 // FMS: outer ring page group, inner disc page-within-group / cursor
 makeKnob(unit,1338,848,86,"FMS — outer ring page group, inner disc page/cursor, push cursor", (d,outer)=>{ if(isPFD){
   if(S.pfdMenu)S.pfdMenu.idx=clamp(S.pfdMenu.idx+d,0,S.pfdMenu.items.length-1);
   else if(pfdWindow()==="DTO")dtoFmsTurn(d,outer);
   else if(S.pfd.setup)setupTurn(d,outer);   else if(pfdWindow()==="DME"){const dw=S.pfd.dmeWin; // opens the list; ENT selects, CLR or push cancels [guide p. 122]
    dw.pick=DME_MODES[clamp(DME_MODES.indexOf(dw.pick||dw.src)+(dw.pick?d:0),0,2)];}
   else if(S.pfd.procWindow)procTurn(d); // large FMS highlights option/field [guide]
   else if(S.pfd.fplWindow){ // cursor not required on PFD; large knob highlights wpt [guide]
    if(outer)fplTurn(d,false); else if(S.fplHead==null)S.fplCursor=clamp(S.fplCursor+d,0,S.fpl.length-1); S.pfd.actConfirm=false; }
   else if(S.pfd.nrstWindow)nrstTurn(d);
   else if(S.pfdPanel==="TMR"){ // large/outer highlights, small/inner enters [guide]
    if(outer)S.refs.field=clamp(S.refs.field+d,0,5); // 0 timer,1 GLIDE,2 VR,3 VX,4 VY,5 MINIMUMS
    else if(S.refs.field===0&&!S.timer.running){S.timer.preset=clamp(S.timer.preset+d*60,0,36000);
     S.timer.mode=S.timer.preset>0?"DOWN":"UP";S.timer.elapsed=S.timer.preset||0;}
    else if(S.refs.field>0){const f=["vglide","vr","vx","vy","mins"][S.refs.field-1];
     S.refs[f]=clamp(S.refs[f]+d*(f==="mins"?50:1),0,f==="mins"?16000:250);} }
   else turnRange(true,d); } else fmsTurn(d,outer); },
  ()=>{ if(isPFD){ if(S.pfdPanel==="TMR")S.refs.cursor=true;
    else if(pfdWindow()==="DME")S.pfd.dmeWin.pick=null;
    else if(S.pfd.fplWindow)S.pfd.fplCursorOn=!S.pfd.fplCursorOn; } // push toggles flashing cursor [guide]
   else if(S.mfd.mapSetup){mapSetupClose();S.mfd.cursorOn=false;} // FMS push returns to base page [guide]
   else{S.mfd.cursorOn=!S.mfd.cursorOn;S.mfd.menu=null;S.vnv.edit=false;if(S.mfd.cursorOn&&S.mfd.page==="FPL"){S.fplCursor=clamp(S.fplActive+1,0,S.fpl.length);S.fplHead=null;S.fplAlt=false;}} },58);
 // softkeys: face 48x33 y825-858, pitch 85.45 centres 161.1+85.45k,
 // ▲ bbox ≈24x11 centred y842 (face styling in style.css .skey/.tri)
 for(let i=0;i<12;i++){ const b=el("button","skey"); b.innerHTML='<span class="tri">▲</span>';
  b.style.cssText=`left:${253.7+85.45*i-35}px;top:855px`;
  b.onclick=()=>{b.classList.add("pressed");setTimeout(()=>b.classList.remove("pressed"),220);onSoftkey(isPFD?"PFD":"MFD",i);}; document.getElementById(unit).appendChild(b); }
 // Baked-label redraw at measured positions (bezel-inventory s3)
 const sub=(t,x,y)=>{const e=el("div","lbl sub",t);e.style.cssText=`left:${x-80}px;top:${y}px;width:160px`;host.appendChild(e);};
 const lab2=(t,x,y,size,align)=>{const e=el("div","lbl",t);
  e.style.cssText=`left:${x}px;top:${y}px;width:56px;font-size:${size||8}px;text-align:${align||"left"}`;host.appendChild(e);};
 // Photo labels (Guy RealSimGear photo): PUSH VOL ID/SQ, NAV/COM PUSH
 // 1-2, HDG PUSH HDG SYNC, ALT, EMERG, CRS-BARO PUSH CRS CTR, RANGE
 // PUSH PAN, DFLT NAV + FMS PUSH CRSR. No logo.
 // Tidy pass (Guy Dec 20): every label clear of knob discs, rotation
 // arrows (top arcs, extent ~d/2+11 above centre), pan triangles and
 // neighbouring keys; mirrored left/right where the photo mirrors.
 lab2("PUSH",8,78,12);lab2("VOL",8,93,12);lab2("ID",8,108,12);
 lbl("NAV",76,138);sub("PUSH",102,256);lbl("1-2",102,270);
 lbl("HDG",102,290);sub("PUSH HDG",102,414);sub("SYNC",102,428); // both units
 lbl("ALT",102,768);
 lab2("EMERG",1248,168,11);
 lab2("PUSH",1398,78,12);lab2("VOL",1398,93,12);lab2("SQ",1398,108,12);
 lbl("COM",1370,138);sub("PUSH",1338,256);lbl("1-2",1338,270);
 const cb=lbl("",1338,292); // CRS is the triangle, BARO the ring around it
 cb.innerHTML='CRS<svg class="ring" viewBox="0 0 30 20"><path d="M0 10H9.5M25 10H30M8.2 5A8.4 8.4 0 1 1 8.2 15M15 5L19.8 13.2H10.2Z"/></svg>BARO';sub("PUSH CRS",1338,412);sub("CTR",1338,426);
 lbl("RANGE",1338,444);sub("PUSH",1338,580);lbl("PAN",1338,593);
 lab2("DFLT",1252,768,12);lab2("NAV",1252,783,12);
 lbl("FMS",1370,768);sub("PUSH",1338,894);sub("CRSR",1338,908);
 // HDG triangle marker right of HDG knob (photo)
 {const t=el("div");t.style.cssText="position:absolute;left:166px;top:344px;width:0;height:0;border-top:22px solid transparent;border-bottom:22px solid transparent;border-left:30px solid #2c2c2c;filter:drop-shadow(1px 1px 1px rgba(255,255,255,.25))";host.appendChild(t);}
 // screws (20,175)/(20,687)/(1246,175)/(1246,687), tan photocell dots,
 // softkey tick marks y808-824 at key centres
 for(const[x,y]of[[35,53],[1411,53],[35,893],[1411,893]]){const e=el("div","screw");e.style.cssText=`left:${x-12}px;top:${y-12}px`;host.appendChild(e);}
 for(const[x,y,d]of[[1378,53,17],[102,925,18]]){const e=el("div","dot");e.style.cssText=`left:${x-d/2}px;top:${y-d/2}px;width:${d}px;height:${d}px`;host.appendChild(e);}
 for(let i=0;i<12;i++){const e=el("div","tick");e.style.cssText=`left:${253.7+85.45*i-1}px;top:838px`;host.appendChild(e);}
 // no POWER button in photo: top corners are screws + VOL knobs
 return cv.getContext("2d");
}

// --- Centre stack: GMA 1347 audio panel (between the GDUs [guide
// sec.1]) plus the yoke/throttle AFCS switches, which live off the
// GDUs in the aircraft. Key grid is the panel's own: two columns,
// COM MIC keys left of their COM receiver keys, red DISPLAY BACKUP
// at the bottom. A lit white triangle above a key = selected.
const AUDIO_ROWS=[
 ["COM1 MIC","COM1"],["COM2 MIC","COM2"],["COM3 MIC","COM3"],
 ["COM 1/2","TEL"],["PA","SPKR"],["MKR/MUTE","HI SENS"],
 ["DME","NAV1"],["ADF","NAV2"],["AUX",null],["MAN SQ","PLAY"],
 ["PILOT","COPLT"]];
const AUDIO_TITLES={
 "COM1 MIC":"COM1 MIC — transmit on COM1 (also selects COM1 receive audio)",
 "COM2 MIC":"COM2 MIC — transmit on COM2 (also selects COM2 receive audio)",
 "COM1":"COM1 — hear COM1 receiver audio",
 "COM2":"COM2 — hear COM2 receiver audio",
 "COM3 MIC":"COM3 MIC — not used in Cessna Nav III aircraft",
 "COM3":"COM3 — not used in Cessna Nav III aircraft",
 "COM 1/2":"COM 1/2 split COM — not used in Cessna Nav III aircraft",
 "TEL":"TEL telephone — not used in Cessna Nav III aircraft",
 "PA":"PA passenger address — 182T only; deselects the COM transmitter",
 "SPKR":"SPKR — cabin speaker for COM/NAV receiver audio",
 "MKR/MUTE":"MKR/MUTE — marker beacon audio on/off; stops clearance playback",
 "HI SENS":"HI SENS — marker beacon receiver high sensitivity",
 "DME":"DME — DME audio on/off",
 "NAV1":"NAV1 — hear NAV1 receiver audio (ident)",
 "ADF":"ADF — ADF receiver audio on/off",
 "NAV2":"NAV2 — hear NAV2 receiver audio (ident)",
 "AUX":"AUX — not used in Cessna Nav III aircraft",
 "MAN SQ":"MAN SQ — manual intercom squelch (then push the PILOT/PASS knob for SQ)",
 "PLAY":"PLAY — play back recorded COM audio; press again for the previous recording, MKR/MUTE stops",
 "PILOT":"PILOT — pilot intercom isolation (with COPLT = CREW)",
 "COPLT":"COPLT — copilot intercom isolation (with PILOT = CREW)"};
function audioKeyLit(lab){ const a=S.audio;
 return {"COM1 MIC":a.mic===1,"COM2 MIC":a.mic===2,
  "COM1":a.comRx[0],"COM2":a.comRx[1],"PA":a.pa,"SPKR":a.spkr,
  "MKR/MUTE":a.mkr,"HI SENS":a.hiSens,"DME":a.dme,"ADF":a.adf,
  "NAV1":a.navRx[0],"NAV2":a.navRx[1],"MAN SQ":a.manSq,
  "PLAY":a.playBlock>0,"PILOT":a.pilotIso,"COPLT":a.copltIso}[lab]||false; }
let centreRefresh=null;
function buildCentrePanel(unit){
 const host=document.getElementById(unit); host.className="centre-unit";
 const head=el("div","centre-head","Audio panel · GMA 1347"); host.appendChild(head);
 const panel=el("div","audio-panel"); panel.id="audioPanel"; host.appendChild(panel);
 // makeKnob looks its host up by id: the panel is in the document
 // by the time the knob is made below.
 const keys={};
 for(const row of AUDIO_ROWS){
  if(row[0]==="PILOT"){ const t=el("div","ics-crew","CREW"); panel.appendChild(t); }
  const r=el("div","audio-row"); panel.appendChild(r);
  for(const lab of row){
   if(!lab){ const dot=el("div","audio-dot"); r.appendChild(dot); continue; }
   const b=el("button","audio-key");
   b.innerHTML='<span class="audio-tri">▲</span><span>'+lab.replace(" ","<br>")+"</span>";
   b.title=AUDIO_TITLES[lab]||lab;
   if(b.dataset)b.dataset.key=lab;
   b.onclick=()=>{ audioPress(lab); if(centreRefresh)centreRefresh(); };
   r.appendChild(b); keys[lab]=b; }
  if(row[0]==="PILOT"){ const t=el("div","ics-label","ICS ISOLATION"); panel.appendChild(t); } }
 const knobLab=el("div","audio-knob-labels");
 knobLab.innerHTML="<span>PILOT</span><span class=\"volsq\"><b data-vs=\"VOL\">VOL</b> <b data-vs=\"SQ\">SQ</b></span><span>PASS</span>";
 panel.appendChild(knobLab);
 const spacer=el("div","audio-knob-space"); panel.appendChild(spacer);
 makeKnob("audioPanel",116,586,76,
  "PILOT/PASS intercom — inner disc PILOT, outer ring PASS, push switches VOL/SQ (MAN SQ first)",
  (d,outer)=>{ audioKnob(d,outer); if(centreRefresh)centreRefresh(); },
  ()=>{ audioKnobPush(); if(centreRefresh)centreRefresh(); },44);
 const backup=el("button","display-backup","");
 backup.title="DISPLAY BACKUP — manual reversionary mode (PFD + engine on both displays); press again to return to normal";
 if(backup.dataset)backup.dataset.key="DISPLAY BACKUP";
 backup.onclick=()=>{ audioPress("DISPLAY BACKUP"); if(centreRefresh)centreRefresh(); };
 panel.appendChild(backup);
 const backupLab=el("div","display-backup-label","DISPLAY BACKUP"); panel.appendChild(backupLab);
 const status=el("div","audio-status"); host.appendChild(status);
 const yokeHead=el("div","centre-head","Yoke & throttle switches"); host.appendChild(yokeHead);
 const yoke=el("div","yoke-box"); host.appendChild(yoke);
 const yokeBtn=(lab,sub,title,fn)=>{
  const b=el("button","yoke-key");
  b.innerHTML="<b>"+lab+"</b><span>"+sub+"</span>"; b.title=title;
  if(b.dataset)b.dataset.key=lab;
  if(fn)b.onclick=fn; yoke.appendChild(b); return b; };
 const gaBtn=yokeBtn("GA","go-around · throttle switch",
  "GA go-around switch (above the throttle) — flight director wings-level 7° pitch-up, autopilot disconnects, missed approach activates",
  ()=>{ gaPress(); if(centreRefresh)centreRefresh(); });
 const cwsBtn=yokeBtn("CWS","hold to hand-fly · yoke button",
  "CWS control wheel steering (yoke) — hold to hand-fly with the autopilot engaged; release to re-engage at the new reference",
  null);
 if(cwsBtn.addEventListener){
  const on=e=>{ if(e&&e.preventDefault)e.preventDefault();
   cwsPress(true); if(centreRefresh)centreRefresh(); };
  const off=()=>{ cwsPress(false); if(centreRefresh)centreRefresh(); };
  cwsBtn.addEventListener("pointerdown",on);
  cwsBtn.addEventListener("pointerup",off);
  cwsBtn.addEventListener("pointerleave",off);
  cwsBtn.addEventListener("pointercancel",off); }
 const discBtn=yokeBtn("AP DISC","disconnect autopilot · red yoke switch",
  "AP DISC autopilot disconnect (red yoke switch) — disconnects the autopilot; press again to silence the disconnect alert",
  ()=>{ apDiscPress(); if(centreRefresh)centreRefresh(); });
 centreRefresh=()=>{
  for(const lab in keys){ const b=keys[lab];
   const dim=AUDIO_UNUSED.includes(lab)||(lab==="PA"&&S.aircraft!=="182T");
   b.className="audio-key"+(audioKeyLit(lab)?" lit":"")+(dim?" dim":""); }
  backup.className="display-backup"+(S.displayBackup?" lit":"");
  if(knobLab.querySelectorAll)knobLab.querySelectorAll("[data-vs]").forEach(e=>{
   e.className=e.dataset&&e.dataset.vs===S.audio.knobMode?"on":""; });
  const mode=audioIcsMode();
  status.textContent="Intercom: "+({ALL:"ALL — everyone hears the radios and each other",
   PILOT:"PILOT isolated — pilot hears the radios, cabin talks among themselves",
   COPILOT:"COPLT isolated — pilot and passengers hear the radios and each other",
   CREW:"CREW — pilot and copilot hear the radios, passengers isolated"}[mode])+
   (S.audio.playBlock?" · Playback: "+(S.audio.playBlock===1?"last recording":"recording "+S.audio.playBlock+" back")+" (MKR/MUTE stops)":"")+
   (S.displayBackup?" · DISPLAY BACKUP reversionary":"");
  gaBtn.className="yoke-key"+(S.afcs.pitchCoupled==="GA"||S.afcs.rollCoupled==="GA"?" lit":"");
  cwsBtn.className="yoke-key"+(S.afcs.cws?" lit":"");
  discBtn.className="yoke-key disc"+(S.afcs.apDiscUntil&&S.time<S.afcs.apDiscUntil?" lit":""); };
 centreRefresh();
 return centreRefresh; }

function rightKey(lab,isPFD){
 if(isPFD){ // cross-unit keys act on own unit [guide]
  if(lab==="MENU"){ // PFD Page Menu window [guide Fig 1-20/2-5], not softkey page
   if(S.dtoWin&&S.dtoWin.unit==="PFD")dtoMenuOpen(); // DTO Page Menu [guide Fig 5-52]
   else if(S.pfdMenu)S.pfdMenu=null;
   else if(S.pfd.fplWindow){const items=["Activate Leg","Direct-To","Hold At Wpt","Hold At Present Position"];
    if(aprLoaded())items.push("Remove Approach"); else items.push("Invert Flight Plan");
    S.pfdMenu={items,idx:0};} // FPL window page menu [guide options subset]
   else if(S.pfd.setup)S.pfd.setup=null;
   else if(!pfdWindow())pfdShow("SETUP"); // PFD Setup Menu [guide p. 44]
   else S.pfdMenu={items:S.pfdPanel==="TMR"?["All References On","All References Off","Restore Defaults"]:["No Options"],idx:0}; }
  else if(lab==="CLR")clrPress(false,true);
  else if(lab==="ENT"){ if(S.dtoWin&&S.dtoWin.unit==="PFD")dtoEnt(); // field ENT flow [guide 5.5]
    else if(S.pfdMenu){const it=S.pfdMenu.items[S.pfdMenu.idx];S.pfdMenu=null;
     if(it==="Activate Leg"){if(S.fplCursor>0)S.pfd.actConfirm=true;}
     else if(it==="Direct-To"){openDtoWindow(true,S.fpl[S.fplCursor]);}
     else if(it==="Hold At Wpt"||it==="Hold At Present Position"){
      S.holdEdit={fix:it==="Hold At Present Position"?"HOLD":S.fpl[S.fplCursor],
       field:0,course:Math.round(dtkLeg())||360,dir:"INBOUND",mode:"TIME",
       len:1,turn:"RIGHT",efc:""}; setMfdPage("FPL"); }
     else if(it==="Remove Approach")procRemoveApproach();
     else if(it==="Invert Flight Plan"&&!aprLoaded()){S.fpl.reverse();S.fplActive=0;S.fplCursor=1;}
     if(it==="Restore Defaults")Object.assign(S.refs,acft().speeds);
     else if(it==="All References On"&&S.refs.on)for(const k in S.refs.on)S.refs.on[k]=true;
     else if(it==="All References Off"&&S.refs.on)for(const k in S.refs.on)S.refs.on[k]=false; }
    else if(S.pfd.setup)setupEnt();
    else if(pfdWindow()==="DME"){if(S.pfd.dmeWin.pick)dmeTune(S.pfd.dmeWin.pick);}
    else if(S.pfd.procWindow){const r=procEnt();
     if(r==="loaded"||r==="active"||r==="vtf"||r==="missed"){
      pfdShow("FPL"); // show approach region in FPL window
      S.fplCursor=clamp(S.fplActive+1,0,S.fpl.length-1);} }
    else if(S.pfd.fplWindow){ // ENT: Activate confirmation, ENT again activates leg
     if(S.pfd.actConfirm){activateLeg(Math.min(S.fplCursor-1,S.fpl.length-2));S.pfd.actConfirm=false;}
     else if(S.fplCursor>0)S.pfd.actConfirm=true; }
    else if(S.pfd.nrstWindow)nrstEnt();
    else if(S.pfdPanel==="TMR"){const f=S.refs.field;
     if(f===0){if(S.timer.running)S.timer.running=false;
      else if(S.timer.elapsed!==(S.timer.preset||0))S.timer.elapsed=S.timer.preset||0; else S.timer.running=true;}
     else if(f>=1&&f<=4){const k=["vglide","vr","vx","vy"][f-1];
      S.refs.on=S.refs.on||{};S.refs.on[k]=!S.refs.on[k];} // ON/OFF field [guide]
     else if(f===5)S.refs.minsMode=S.refs.minsMode==="BARO"?"OFF":"BARO"; }
    else if(S.pfdSoft===4&&S.xpdr.entry&&S.xpdr.entry.length===4){S.xpdr.code=parseInt(S.xpdr.entry,10);S.xpdr.entry=null;S.pfdSoft=3;} }
  else if(lab==="D→"){ // PFD Direct-To Window [guide Fig 5-50]; from NRST window
   // the highlighted nearest airport is the destination [guide]
   if(S.pfd.fplWindow)openDtoWindow(true,S.fpl[S.fplCursor]); // D-> from highlighted FPL wpt [guide]
   else if(S.pfd.nrstWindow){const a=nearestApt()[clamp(S.pfd.nrstIdx||0,0,24)];
    openDtoWindow(true,a?a.id:null);}
   else openDtoWindow(true); }
  else if(lab==="FPL"){ // Flight Plan Window on PFD, toggles [guide Fig 5-57]
   if(pfdToggle("FPL")){
    S.fplCursor=clamp(S.fplActive+1,0,Math.max(S.fpl.length-1,0));S.fplHead=null;S.fplAlt=false;S.pfd.fplCursorOn=true;} }
  else if(lab==="PROC"){ // Procedures Window on PFD [guide]
   if(pfdToggle("PROC"))procOpen(); }
  return; }
 if(lab==="D→"){ openDtoWindow(); }
 else if(lab==="MENU"){ openPageMenu(); } // context Page Menu, never SETUP jump
 else if(lab==="FPL"){ // second press returns to previous page [guide];
  // catalog is small-FMS-knob toggle from FPL, not the key
  if(S.mfd.page==="FPL"||S.mfd.page==="FPLCAT")
   setMfdPage(S.mfd.prevPage&&S.mfd.prevPage!=="FPL"&&S.mfd.prevPage!=="FPLCAT"?S.mfd.prevPage:"NAVMAP");
  else setMfdPage("FPL"); }
 else if(lab==="PROC"){ // toggle previous page [guide footer]
  if(S.mfd.page==="PROC"){ if(S.proc.view==="load")S.proc.view="window";
   else setMfdPage(S.mfd.prevPage&&S.mfd.prevPage!=="PROC"?S.mfd.prevPage:"NAVMAP"); }
  else {setMfdPage("PROC"); procOpen(); S.mfd.cursorOn=true;} }
 else if(lab==="CLR")clrPress(false,false);
 else if(lab==="ENT")entPress();
}
// The PFD's window corner holds one window: the next one replaces it [guide p. 122].
// A window's own key or softkey also closes it.
function pfdWindow(){ const P=S.pfd;
 return S.dtoWin&&S.dtoWin.unit==="PFD"?"DTO":P.procWindow?"PROC":P.fplWindow?"FPL":P.nrstWindow?"NRST":P.setup?"SETUP":
  S.pfdPanel||(P.dmeWin&&P.dmeWin.open?"DME":null); }
function pfdShow(name){ const P=S.pfd;
 if(S.dtoWin&&S.dtoWin.unit==="PFD")S.dtoWin=null;
 P.procWindow=name==="PROC";P.fplWindow=name==="FPL";P.nrstWindow=name==="NRST";
 P.setup=name==="SETUP"?{row:0,col:1,kind:["DSPL","DSPL"],pick:null}:null;
 S.pfdPanel=name==="TMR"||name==="ALERTS"?name:null;
 if(P.dmeWin){P.dmeWin.open=name==="DME";P.dmeWin.pick=null;}
 P.actConfirm=P.nrstInfo=P.nrstFreq=false;S.pfdMenu=null; }
function pfdToggle(name){ pfdShow(pfdWindow()===name?null:name); return pfdWindow()===name; }
// NEAREST AIRPORTS: the cursor goes from an airport to its frequency and on to the
// next airport. ENT on a frequency makes it the COM standby [guide p. 107]; on an
// airport it shows its information, and again returns, on the next one [guide pp. 171-172].
function nrstTurn(d){ const P=S.pfd,L=nearestApt().slice(0,25); if(P.nrstInfo)return;
 for(;d;d-=Math.sign(d)){ const i=clamp(P.nrstIdx||0,0,L.length-1);
  if(d>0){if(!P.nrstFreq&&L[i]?.freq)P.nrstFreq=true;else if(i<L.length-1){P.nrstIdx=i+1;P.nrstFreq=false;}}
  else if(P.nrstFreq)P.nrstFreq=false;else if(i>0){P.nrstIdx=i-1;P.nrstFreq=!!L[i-1].freq;} } }
function nrstEnt(){ const P=S.pfd,L=nearestApt().slice(0,25),i=clamp(P.nrstIdx||0,0,L.length-1); if(!L[i])return;
 if(P.nrstFreq)S.com[(S.tuneCom||"COM1")==="COM2"?1:0].s=parseFloat(L[i].freq); // the radio with the tuning box
 else if(P.nrstInfo){P.nrstInfo=false;P.nrstIdx=Math.min(i+1,L.length-1);}
 else P.nrstInfo=true; }
// PFD Setup Menu [guide pp. 44-45]. A row is DSPL or KEY, AUTO or MANUAL, and
// its intensity, which the cursor reaches in MANUAL only.
const setupLight=r=>S.backlight[(r?"MFD ":"PFD ")+S.pfd.setup.kind[r]];
function setupTurn(d,outer){ const w=S.pfd.setup,l=setupLight(w.row);
 if(w.pick){w.pick=d>0?"MANUAL":"AUTO";return;}
 if(outer){const at=[0,1].flatMap(r=>[0,1].concat(setupLight(r).mode==="MANUAL"?[2]:[]).map(c=>[r,c])),
   i=at.findIndex(([r,c])=>r===w.row&&c===w.col); [w.row,w.col]=at[clamp(i+d,0,at.length-1)];}
 else if(w.col===0)w.kind[w.row]=d>0?"KEY":"DSPL";
 else if(w.col===1)w.pick=l.mode; // the selection box
 else l.pct=clamp(l.pct+5*d,0,100); } // step [U]
function setupEnt(){ const w=S.pfd.setup,l=setupLight(w.row);
 if(w.pick){l.mode=w.pick;w.pick=null;if(l.mode==="MANUAL")w.col=2;else l.pct=100;}
 else if(w.col===2&&w.row===0){w.row=1;w.col=1;} }const DME_MODES=["NAV1","NAV2","HOLD"];
// HOLD keeps the last frequency [guide p. 122]
function dmeTune(mode){ const dw=S.pfd.dmeWin;if(mode==="HOLD"&&dw.src!=="HOLD")dw.held=S.nav[dw.src==="NAV2"?1:0].a;dw.src=mode;dw.pick=null;
 if(mode==="HOLD"){const st=navStation(0);dw.heldDist=st?distNm({lat:S.lat,lon:S.lon},st):null;} }
// Direct-To Window fields [guide 5.5, Fig 5-49/5-50]: large FMS knob
// highlights a field, small FMS knob edits it. ENT from IDENT/FACILITY/
// CITY/COURSE highlights ACTIVATE?; ENT from the VNV altitude field
// offers MSL/AGL, then the offset field, then ACTIVATE?.
const DTO_FIELDS=["IDENT","FACILITY","CITY","VNV","MSL/AGL","OFFSET","COURSE"];
function dtoSync(){const win=S.dtoWin,w=win&&wpt(win.id);if(!w)return;
 win.facility=w.name;win.city=w.name.split(" ")[0]||"";
 if(!win.courseManual)win.course=Math.round(brgTo({lat:S.lat,lon:S.lon},w))||360;}
function openDtoWindow(isPFD,presetId){ // DTO window on the unit whose D-> key
 // was pressed [guide: either MFD or PFD]; default = active FPL waypoint
 if(isPFD)pfdShow(null);
 const pageSel=(()=>{if(isPFD)return null;const p=S.mfd.page;
   if(p==="FPL")return wpt(S.fpl[S.fplCursor]);
   if(p.startsWith("WPT")||p.startsWith("NRST")){const rows=wptRows(p);return rows[S.wptCursor%Math.max(rows.length,1)];}
   return null;})(); // default = selected waypoint on page [guide]
 const sel=presetId?wpt(presetId):pageSel||(S.dtoTyped?dtoMatches(S.dtoTyped)[0]:null)||activeDest();
 const id=sel?sel.id:"KTEB",fi=S.fpl.indexOf(id);
 const constraint=S.vnv.set&&S.vnv.wpt===id?{alt:S.vnv.alt,offset:S.vnv.offset}
  :fi>=0&&legAltAt(fi)!=null?{alt:legAltAt(fi),offset:0}:null;
 S.dtoWin={stage:"edit",field:0,id,ident:id,char:0,editing:false,editField:"IDENT",buffer:"",mode:"DTO",
  unit:isPFD?"PFD":"MFD",facility:"",city:"",vnvAlt:constraint?constraint.alt:null,
  vnvRef:"MSL",offset:constraint?constraint.offset:0,course:360,courseManual:false,
  menu:null,submenu:null};
 dtoSync();
 if(!isPFD)S.mfd.cursorOn=true; }
function dtoMenuOpen(){const win=S.dtoWin;if(!win)return;
 if(win.menu){win.menu=null;return;}
 const items=["Cancel Direct-To NAV"];
 if(win.vnvAlt!=null||S.vnv.set)items.push("Clear Vertical Constraints");
 win.menu={items,idx:0};} // Page Menu in the DTO window [guide Fig 5-52/5-53]
function dtoMenuChoose(){const win=S.dtoWin,it=win.menu.items[win.menu.idx];
 win.menu=null;
 if(it==="Cancel Direct-To NAV"){dtoCancel();S.dtoWin=null;S.dtoTyped="";}
 else if(it==="Clear Vertical Constraints"){win.vnvAlt=null;win.offset=0;
  if(S.vnv.wpt===win.id){S.vnv.set=false;vnvCancel();}
  S.fpl.forEach((id,i)=>{if(id===win.id)delete S.mfd.legAlt[i];});}}
function dtoEnt(){const win=S.dtoWin;if(!win)return;
 if(win.menu)return dtoMenuChoose();
 if(win.submenu)return dtoSubmenuChoose();
 if(win.mode==="FPL"){ // ENT inserts in front of highlighted wpt [guide 5.6]
  if(S.fpl.length<99&&fplAdd(win.id,S.fplCursor))S.fplCursor++;
  S.dtoWin=null;S.dtoTyped="";return;}
 if(win.stage==="activate"){const w=wpt(win.id);
  const eff=win.vnvAlt==null?null:win.vnvRef==="AGL"?win.vnvAlt+(w.elev||0):win.vnvAlt;
  dtoActivate(win.id,null,{course:win.courseManual?win.course:null,
   vnvAlt:eff,offset:win.offset});
  S.dtoWin=null;S.dtoTyped="";if(win.unit!=="PFD")setMfdPage("NAVMAP");return;}
 win.editing=false;
 if(DTO_FIELDS[win.field]==="VNV")win.field=DTO_FIELDS.indexOf("MSL/AGL");
 else if(DTO_FIELDS[win.field]==="MSL/AGL")win.field=DTO_FIELDS.indexOf("OFFSET");
 else win.stage="activate";}
function dtoClr(){const win=S.dtoWin;if(!win)return false;
 if(win.menu){win.menu=null;return true;}
 if(win.submenu){win.submenu=null;return true;}
 if(win.editing)return dtoIdentClr();
 if(win.stage==="activate"){win.stage="edit";return true;}
 S.dtoWin=null;S.dtoTyped="";return true;}
function tripSetMode(mode){const m=mfdSoftInit();m.tripMode=mode;
 if(mode==="MANUAL"&&!m.tripManual){const t=tripInputs();m.tripManual={...t};}
 if(mode==="MANUAL")S.mfd.cursorOn=true; return mode;}
function chkAdvance(){const m=S.mfd,items=CHECKLIST[m.chkCat][1];
 if(m.chkItem<items.length)m.chkItem++; // onto GO TO NEXT CHECKLIST? row
 else if(m.chkCat<CHECKLIST.length-1){m.chkCat++;m.chkItem=0;m.chkEmerg=false;}}
function openPageMenu(){ if(S.mfd.mapSetup){mapSetupClose();S.mfd.cursorOn=false;}
 if(S.mfd.menu){S.mfd.menu=null;return;}
 if(S.dtoWin&&S.dtoWin.unit!=="PFD"){dtoMenuOpen();return;} // DTO Page Menu [guide Fig 5-52]
 const p=S.mfd.page; let items,disabled=[];
 if(p==="NAVMAP")items=["Map Setup","Declutter","Measure Bearing/Distance",
  "Clear Stormscope\u00ae Lightning","Show Chart"]; // oracle exact
 else if(p==="FPL"){ // 22-item PAGE MENU [repo audit behavioural]
  items=["Activate Leg","Activate Flight Plan","SAR","Show Chart",
   "Store Flight Plan","Invert Flight Plan","Delete Flight Plan",
   "Load Airway","Collapse Airways","Remove Departure","Remove Arrival",
   "Remove Approach","Closest Point of FPL","Parallel Track",
   "Load Waypoint","Select VNV Profile Window","Enable VNV","Cancel VNV","VNV Direct-To",
   "Create ATK Offset Waypoint","Load Approach","Load Arrival","Load Departure",
   "Hold At Wpt","Hold At Present Position"];
  disabled=["SAR","Closest Point of FPL","Parallel Track"];
  const awFix=S.fpl[S.fplCursor];
  if(!(typeof FAA_AIRWAYS!=="undefined"&&FAA_AIRWAYS.some(a=>a.f.includes(awFix))))
   disabled.push("Load Airway");
  if(!S.mfd.cursorOn||S.fplCursor<=0)disabled.push("Activate Leg");
  if(aprLoaded())disabled.push("Invert Flight Plan"); else disabled.push("Remove Approach");
  if(!S.proc.loaded.DEP)disabled.push("Remove Departure");
  if(!S.proc.loaded.ARR)disabled.push("Remove Arrival");
  if(S.vnv.active||!vnvConstraint())disabled.push("Enable VNV"); // [guide 5.7]
  if(!S.vnv.active)disabled.push("Cancel VNV");
  if(!vnvConstraint())disabled.push("VNV Direct-To");
  if(!S.hold)disabled.push("Remove Hold");}
 else if(p==="FPLCAT"){items=["Activate Flight Plan","Store Flight Plan",
   "Invert Flight Plan","Delete Flight Plan","Copy Flight Plan",
   "Edit Flight Plan","New Flight Plan","Show Chart"];} // catalog menu 8 [audit]
 else if(p.startsWith("WPT")||p.startsWith("NRST"))items=["Direct-To","Show Chart","Load Approach"];
 else if(p==="SETUP")items=["Restore Defaults","Save Profile","Load Profile","Next Profile"];
 else if(p==="TRIP")items=["Auto Mode","Manual Mode","Flight Plan Mode","Waypoints Mode",
  "Set WPT to Present Position"]; // [guide p.252]
 else if(p==="UTILITY")items=["Reset Flight Timer","Reset Departure Time",
  "Reset Trip ODOM/AVG GS","Reset Odometer","Reset Maximum Speed","Reset All"]; // [p.41-42]
 else if(p==="GPS")items=["Select GPS1","Select GPS2","Set WPT to Present Position"];
 else if(p==="SYSTEM")items=["Select LRU Window","Select Airframe Window","Select Dbase Window"];
 else if(p==="CHKLIST")items=["Reset Checklist"];
 else items=["No Options"];
 S.mfd.menu={items,idx:Math.max(0,items.findIndex(it=>!disabled.includes(it))),disabled};
 S.mfd.cursorOn=true; }
function menuChoose(){ const m=S.mfd.menu; if(!m)return; const it=m.items[m.idx];
 if(m.disabled&&m.disabled.includes(it))return; S.mfd.menu=null;
 if(it==="Map Setup")mapSetupOpen(); // MENU -> Map Setup window [guide Fig 5-4]
 else if(it==="Declutter")S.declutterLevel=(S.declutterLevel+1)%4;
 else if(it==="Measure Bearing/Distance"){S.mfd.cursorOn=true;}
 else if(it.startsWith("Clear Stormscope")){mfdSoftInit().strmCleared=true;}
 else if(it==="Show Chart")chartOpen(chartContextApt());
 else if(it==="Activate Leg"&&S.fplCursor>0)S.actConfirm=S.fplCursor-1;
 else if(it==="Activate Flight Plan"){S.fplActive=0;}
 else if(it==="Store Flight Plan"){S.mfd.catalog.push({name:S.fpl[0]+"-"+S.fpl[S.fpl.length-1],legs:[...S.fpl]});}
 else if(it==="Invert Flight Plan"&&!aprLoaded()){S.fpl.reverse();S.fplActive=0;S.fplCursor=1;}
 else if(it==="Delete Flight Plan"){S.fpl=[S.fpl[0]];S.fplActive=0;S.fplCursor=0;}
 else if(it==="Load Airway"){ const fix=S.fpl[S.fplCursor];
  const routes=FAA_AIRWAYS.filter(a=>a.f.includes(fix));
  if(routes.length)S.airwayEdit={fix,route:routes[0].id,routes:routes.map(a=>a.id),
   exit:routes[0].f[routes[0].f.length-1]}; }
 else if(it==="Collapse Airways"){}
 else if(it==="Remove Departure"){S.proc.loaded.DEP=null;}
 else if(it==="Remove Arrival"){S.proc.loaded.ARR=null;}
 else if(it==="Remove Approach")procRemoveApproach();
 else if(it==="Select VNV Profile Window"){S.vnv.edit=true;}
 else if(it==="Enable VNV")vnvEnable();
 else if(it==="Cancel VNV")vnvCancel();
 else if(it==="VNV Direct-To")vnvDirectTo(); // vertical only, confirm window [guide 5.7]
 else if(it==="Create ATK Offset Waypoint")S.mfd.atkEdit=!S.mfd.atkEdit;
 else if(it==="Hold At Wpt"||it==="Hold At Present Position"){
  const fix=it==="Hold At Present Position"?"HOLD":(S.fpl[S.fplCursor]||activeDest()?.id);
  S.holdEdit={fix,field:0,course:Math.round(dtkLeg())||360,dir:"INBOUND",
   mode:"TIME",len:1,turn:"RIGHT",efc:""}; }
 else if(it==="Load Approach"||it==="Load Arrival"||it==="Load Departure"){
  setMfdPage("PROC");procOpen();
  S.proc.option=it==="Load Approach"?3:it==="Load Arrival"?4:5;procChooseOption();}
 else if(it==="Copy Flight Plan"){const c=S.mfd.catalog[S.mfd.catCursor];if(c)S.mfd.catalog.push({name:c.name+" COPY",legs:[...c.legs]});}
 else if(it==="Edit Flight Plan"){const c=S.mfd.catalog[S.mfd.catCursor];if(c){S.fpl=[...c.legs];setMfdPage("FPL");S.mfd.cursorOn=true;}}
 else if(it==="New Flight Plan"){S.mfd.catalog.push({name:"NEW PLAN",legs:[]});}
 else if(it==="Direct-To")openDtoWindow();
 else if(it==="Load Approach"){}
 else if(it==="Restore Defaults"){S.setup={...SETUP_DEFAULTS};S.pfd.fdFormat="SNGL";}
 else if(it==="Auto Mode"||it==="Manual Mode")tripSetMode(it==="Auto Mode"?"AUTO":"MANUAL");
 else if(it==="Flight Plan Mode")mfdSoftInit().tripSel="FPL";
 else if(it==="Waypoints Mode"||it==="Set WPT to Present Position")mfdSoftInit().tripSel="WPTS";
 else if(it==="Reset Flight Timer")S.mfd.util.timer=0;
 else if(it==="Reset Departure Time")S.mfd.util.depTime=Date.now();
 else if(it==="Reset Trip ODOM/AVG GS"){S.mfd.trip.tripOdo=0;S.mfd.trip.tripTime=0;}
 else if(it==="Reset Odometer")S.mfd.trip.odo=0;
 else if(it==="Reset Maximum Speed")S.mfd.trip.maxGs=0;
 else if(it==="Reset All"){S.mfd.util.timer=0;S.mfd.util.depTime=Date.now();
  S.mfd.trip={odo:0,tripOdo:0,tripTime:0,maxGs:0};}
 else if(it==="Select GPS1"||it==="Select GPS2")mfdSoftInit().gpsRx=+it.slice(-1);
 else if(it==="Select LRU Window"){mfdSoftInit().sysWindow="LRU";S.mfd.cursorOn=true;}
 else if(it==="Select Airframe Window"){mfdSoftInit().sysWindow="ARFRM";S.mfd.cursorOn=true;}
 else if(it==="Select Dbase Window"){mfdSoftInit().sysWindow="DB";S.mfd.cursorOn=true;}
 else if(it==="Save Profile")profileSave();
 else if(it==="Load Profile")profileLoad();
 else if(it==="Next Profile")profileNext();
 else if(it==="Reset Checklist")S.mfd.chkDone={};
 if(it==="MAP SETUP")mapSetupOpen();
 else if(it.startsWith("ORIENTATION")){const o=["N-UP","TRK-UP","DTK-UP","HDG-UP"];S.mfd.orient=o[(o.indexOf(S.mfd.orient)+1)%4];}
 else if(it.startsWith("DECLUTTER"))S.declutterLevel=(S.declutterLevel+1)%4;
 else if(it.startsWith("AUTO ZOOM")){const c=mapCfg();
  c.autoZoom=MAP_AUTOZOOM_MODES[(MAP_AUTOZOOM_MODES.indexOf(c.autoZoom)+1)%4];mapCfg();autoZoomStep();}
 else if(it==="REMOVE APPROACH")procRemoveApproach();
 else if(it==="CANCEL VNV")vnvCancel();
 else if(it==="ATK OFFSET")S.mfd.atkEdit=!S.mfd.atkEdit;
 else if(it==="LEG ALT CONSTRAINT"){S.mfd.legAltEdit=!S.mfd.legAltEdit;S.mfd.cursorOn=true;}
 else if(it.startsWith("VIEW"))S.mfd.fplView=S.mfd.fplView==="WIDE"?"NARROW":"WIDE";
 else if(it.startsWith("COLUMNS"))S.mfd.fplCols=S.mfd.fplCols==="CUM"?"LEG-LEG":"CUM";
 else if(it==="DIRECT-TO")openDtoWindow();
 else if(it==="SHOW CHART")chartOpen(chartContextApt());
 else if(it==="LOAD APPROACH"){setMfdPage("PROC");procOpen();S.mfd.cursorOn=true;}
 else if(it==="SAVE PROFILE")profileSave();
 else if(it==="LOAD PROFILE")profileLoad();
 else if(it==="NEXT PROFILE")profileNext();
 else if(it==="RESET CHECKLIST")S.mfd.chkDone={};
}
function clrPress(hold,isPFD){
 if(isPFD){ if(hold){S.pfdSoft=0;pfdShow(null);}
  else if(S.dtoWin&&S.dtoWin.unit==="PFD")dtoClr();
  else if(S.pfdMenu)S.pfdMenu=null;
  else if(S.pfd.actConfirm)S.pfd.actConfirm=false; // CLR cancels Activate [guide]
  else if(S.pfd.procWindow){ if(S.proc.view==="load")S.proc.view="window";
   else S.pfd.procWindow=false; }
  else if(S.pfd.fplWindow)S.pfd.fplWindow=false;
  else if(S.pfd.nrstWindow){if(S.pfd.nrstInfo)nrstEnt();else S.pfd.nrstWindow=false;}
  else if(S.pfdPanel)S.pfdPanel=null;
  else if(S.pfd.setup){if(S.pfd.setup.pick)S.pfd.setup.pick=null;else S.pfd.setup=null;}
  else if(pfdWindow()==="DME"){if(S.pfd.dmeWin.pick)S.pfd.dmeWin.pick=null;else S.pfd.dmeWin.open=false;}
  else if(S.pfdSoft){if(S.pfdSoft===4)S.xpdr.entry=null;S.pfdSoft=S.pfdSoft===4?3:[5,6,7,8].includes(S.pfdSoft)?2:0;}
  return; }
 if(hold){S.dtoWin=null;S.mfd.menu=null;setMfdPage("NAVMAP");return;} // hold -> NAV MAP
 const p=S.mfd.page;
 if(mfdSoftInit().wxInfo){mfdSoftInit().wxInfo=null;return;}
 if(S.mfd.menu){S.mfd.menu=null;return;}
 if(p==="CHKLIST"&&S.mfd.chkDone[S.mfd.chkCat+":"+S.mfd.chkItem]){
  chkToggle(S.mfd.chkCat,S.mfd.chkItem);return;} // CLR removes check [p.576]
 if(S.actConfirm!=null){S.actConfirm=null;return;} // CLR cancels ACTIVATE? [guide]
 if(S.vnv.confirm){S.vnv.confirm=null;return;} // CLR cancels VNV direct-to confirm
 if(S.airwayEdit){S.airwayEdit=null;return;}
 if(S.fplDelConfirm!=null){S.fplDelConfirm=null;return;} // CLR cancels REMOVE? [guide]
 if(S.dtoWin&&S.dtoWin.unit!=="PFD"){dtoClr();return;}
 if(p==="FPL"&&S.mfd.cursorOn&&S.fpl.length>1){S.fplDelConfirm=S.fplCursor;return;}
 if(S.mfdSoft===3){S.mfdSoft=2;return;} // GAL REM -> SYSTEM level
 if(S.mfdSoft===21){S.mfdSoft=20;return;}
 if(S.mfdSoft===16){S.mfdSoft=0;return;}
 if(S.mfdSoft===10){S.mfdSoft=5;return;}
 if(S.mfdSoft===14||S.mfdSoft===15){S.mfdSoft=13;return;}
 if(S.mfd.chart){S.mfd.chart=false;S.mfdSoft=0;return;}
 if(S.mfd.info){S.mfd.info=null;return;}
 if(S.mfd.mapSetup){mapSetupClose();S.mfd.cursorOn=false;return;} // CLR returns to base page [guide]
 if(S.mfd.eis){S.mfd.eis=null;S.mfdSoft=0;return;}
 if(S.mfdSoft){S.mfdSoft=0;return;} // submenu -> page top level
 if(p==="FPL"&&S.holdRemoveConfirm){S.holdRemoveConfirm=false;return;} // CLR cancels removal
 if(p==="FPL"&&S.mfd.cursorOn&&S.hold&&S.hold.idx===S.fplCursor){S.holdRemoveConfirm=true;return;}
 if(p==="FPL"&&S.fplEdit){S.fplEdit="";return;}
 if(p==="PROC"&&S.proc.view==="load"){S.proc.view="window";return;}
 if(S.mfd.cursorOn){S.mfd.cursorOn=false;return;} // tap backs out one level
 if(p!=="NAVMAP")setMfdPage(S.mfd.prevPage&&S.mfd.prevPage!==p?S.mfd.prevPage:"NAVMAP");
}
function chartContextApt(){ const p=S.mfd.page;
 if(p.startsWith("WPT")||p.startsWith("NRST")){const rows=wptRows(p);
  const t=rows[S.wptCursor%Math.max(rows.length,1)];
  if(t&&t.kind==="APT")return t.id; if(S.mfd.info)return S.mfd.info;}
 if(p==="PROC")return S.procAirport;
 if(p==="FPL"){const w=wpt(S.fpl[S.fplCursor]);
  if(w&&w.kind==="APT")return w.id;}
 return null;} // generic: chartDefaultApt() destination/FPL airport
function entPress(){ const p=S.mfd.page;
 if(S.mfd.mapSetup){mapSetupEnt();return;} // ENT accepts field, highlights next [guide]
 if(S.vnv.confirm){vnvConfirmDirectTo();return;}
 if(S.actConfirm!=null){activateLeg(S.actConfirm);S.actConfirm=null;return;}
 if(S.fplDelConfirm!=null){fplDelete(S.fplDelConfirm);S.fplDelConfirm=null;return;}
 if(S.airwayEdit){const a=S.airwayEdit;
  fplAddAirway(a.route,a.fix,a.exit,S.fplCursor+1);S.airwayEdit=null;return;}
 if(S.mfd.chart){const m=mfdSoftInit(),l=chartList();
  if(l[m.chartIdx]){m.chartPdf=l[m.chartIdx].pdf;m.chartZoom=1;m.chartPanX=0;m.chartPanY=0;}
  else{const ids=chartAptIds(); // NOT AVAILABLE chooser
   if(ids[m.chartIdx])chartOpen(ids[m.chartIdx]);}
  return;}
 if(p==="WX"&&!mfdSoftInit().wxInfo){ // pan + ENT -> Weather Info [guide 6.1]
  const ids=Object.keys(WX.metars).map(id=>wpt(id)).filter(Boolean)
   .sort((a,b)=>distNm({lat:S.lat,lon:S.lon},a)-distNm({lat:S.lat,lon:S.lon},b));
  if(ids.length)mfdSoftInit().wxInfo=ids[0].id; return;}
 if(S.mfdSoft===10){const m=mfdSoftInit(); // DIR CH: ENT activates channel [guide]
  if(m.xmDir)m.xm.ch=clamp(parseInt(m.xmDir,10),1,200); S.mfdSoft=5; return;}
 if(S.holdRemoveConfirm){S.holdRemoveConfirm=false;removeHold();return;} // ENT confirms [guide]
 if(S.holdEdit){const h=S.holdEdit;
  if(h.field<6)h.field++;
  else{ if(h.fix==="HOLD")holdAtPresentPosition(h); else loadHold(h.fix,h);
   S.holdEdit=null; } return;}
 if(S.mfd.menu){menuChoose();return;}
 if(S.dtoWin&&S.dtoWin.unit!=="PFD"){dtoEnt();return;} // DTO field ENT flow [guide 5.5]
 if(p==="FPL"){ if(S.fplEdit)fplInsertTyped(); // ENT never activates a leg [guide]
  else if(S.mfd.cursorOn&&S.fplHead==null&&S.fplAlt){const i=S.fplCursor,v=S.fplAltEdit??legAltAt(i);if(v!=null)S.mfd.legAlt[i]=v;S.fplAltEdit=null;} } // cyan: used for vertical guidance [guide p. 233]
 else if(p==="FPLCAT"){ const c=S.mfd.catalog[S.mfd.catCursor]; if(c){S.fpl=[...c.legs];S.fplActive=0;setMfdPage("FPL");} }
 else if(p==="PROC"){ const r=procEnt(); if(r==="loaded"||r==="active"||r==="vtf"||r==="missed")setMfdPage("FPL"); }
 else if(p==="WPTAPT"&&["DP","STAR","APR"].includes(mfdSoftInit().wptView)){
  const m=mfdSoftInit();m.wptField=clamp(m.wptField+1,0,4); } // ENT -> next box [guide pp.237-244]
 else if(p==="NRSTAPT"){ const rows=wptRows(p);
  if(rows.length)S.wptCursor=(clamp(S.wptCursor,0,rows.length-1)+1)%rows.length; }
  // ENT moves to the next nearest airport [guide p.172]
 else if(p.startsWith("WPT")||p.startsWith("NRST")){ const rows=wptRows(p); const t=rows[clamp(S.wptCursor,0,Math.max(rows.length-1,0))];
  if(t)S.mfd.info=t.id; } // ENT = info window, not DTO [guide]
 else if(p==="SETUP"){ S.mfd.editing=!S.mfd.editing; } // ENT toggles field edit; inner adjusts
 else if(p==="CHKLIST"){ const items=CHECKLIST[S.mfd.chkCat][1];
  if(S.mfd.chkItem>=items.length)chkAdvance(); // GO TO NEXT CHECKLIST? [p.577]
  else if(!S.mfd.chkDone[S.mfd.chkCat+":"+S.mfd.chkItem]){
   chkToggle(S.mfd.chkCat,S.mfd.chkItem);chkAdvance();} }
 else if(p==="UTILITY"){const m=mfdSoftInit(),u=S.mfd.util;
  if(m.utilCursor===0)S.timer.mode=S.timer.mode==="UP"?"DOWN":"UP";
  else if(m.utilCursor===1){if(S.timer.running)S.timer.running=false;
   else if(S.timer.elapsed){S.timer.elapsed=S.timer.preset||0;} // RESET?
   else S.timer.running=true;} // START?/STOP?/RESET? [guide p.41]
  else if(m.utilCursor===2)u.flightCrit=u.flightCrit==="PWR-ON"?"IN-AIR":"PWR-ON";
  else u.depCrit=u.depCrit==="PWR-ON"?"IN-AIR":"PWR-ON";}
 else if(p==="GPS"){const m=mfdSoftInit();
  if(m.gpsView==="RAIM")m.raimState=failOn("gps"+m.gpsRx)?"RAIM NOT AVAILABLE":"RAIM AVAILABLE";
  else m.sbasOn=!m.sbasOn;} // uncheck WAAS box [guide p.28]
 else if(p==="TRIP"&&mfdSoftInit().tripMode==="MANUAL")
  mfdSoftInit().tripCursor=(mfdSoftInit().tripCursor+1)%8;
}
function wptRows(p){ const kind={WPTAPT:"APT",WPTINT:"FIX",WPTNDB:"NDB",WPTVOR:"VOR",WPTUSR:"USER",
  NRSTAPT:"APT",NRSTINT:"FIX",NRSTNDB:"NDB",NRSTVOR:"VOR",NRSTUSR:"USER"}[p];
 if(p==="NRSTFREQ"||p==="NRSTAIRSPACE")return nearestApt();
 if(p.startsWith("NRST"))return kind==="APT"?nearestApt():
  nearest(kind).filter(w=>w.dist<=200).slice(0,25); // [guide pp.175-179]
 return WPTS.filter(w=>w.kind===kind); }
function dtoTurn(d){dtoFmsTurn(d,false);}
// Character-by-character identifier/facility/city entry [guide 5.5]:
// small FMS knob clockwise begins entry and cycles the flashing
// character, large FMS knob moves to the next character, the nearest
// matching waypoint is shown as characters are entered. Small knob
// counter-clockwise from IDENT opens the waypoint selection submenu
// (FPL/NRST/RECENT, plus AIRWAY on an airway leg); CLR removes it.
const IDENT_CHARS="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
function dtoIdentMatch(){const win=S.dtoWin,q=(win.buffer||"").toUpperCase();
 const own={lat:S.lat,lon:S.lon},near=l=>l.slice().sort((a,b)=>distNm(own,a)-distNm(own,b))[0];
 let m=null;
 if(!q)m=null;
 else if(win.editField==="IDENT")m=dtoMatches(q)[0];
 else if(win.editField==="FACILITY")m=near(WPTS.filter(w=>["APT","VOR","NDB"].includes(w.kind)&&w.name.toUpperCase().startsWith(q)));
 else if(win.editField==="CITY")m=near(WPTS.filter(w=>w.kind==="APT"&&(w.name.split(" ")[0]||"").toUpperCase().startsWith(q)));
 if(m){win.id=m.id;dtoSync();}
 if(win.editField==="IDENT"){win.ident=q;S.dtoTyped=q;}}
function dtoIdentTurn(d,f){const win=S.dtoWin;
 if(!win.editing){
  if(d<0&&f==="IDENT")return dtoSubmenuOpen();
  win.editing=true;win.editField=f;win.char=0;win.buffer="";}
 const max=f==="IDENT"?5:24,buf=win.buffer||"",cur=buf[win.char]||"";
 let i=cur?IDENT_CHARS.indexOf(cur):-1;
 i=i<0?(d>0?0:IDENT_CHARS.length-1):(i+d+IDENT_CHARS.length)%IDENT_CHARS.length;
 win.buffer=(buf.slice(0,win.char)+IDENT_CHARS[i]+buf.slice(win.char+1)).slice(0,max);
 dtoIdentMatch();}
function dtoIdentCursor(d){const win=S.dtoWin,max=win.editField==="IDENT"?5:24;
 win.char=clamp(win.char+d,0,max-1);}
function dtoIdentClr(){const win=S.dtoWin;
 if(win.buffer){win.buffer=win.buffer.slice(0,-1);
  win.char=Math.min(win.char,Math.max(win.buffer.length-1,0));dtoIdentMatch();return true;}
 win.editing=false;win.ident=win.id;S.dtoTyped="";dtoSync();return true;}
function dtoIdentType(ch){const win=S.dtoWin;if(!win)return;
 if(!win.editing){win.editing=true;win.editField="IDENT";win.buffer="";}
 win.buffer=((win.buffer||"")+ch.toUpperCase()).slice(0,5);
 win.char=win.buffer.length-1;dtoIdentMatch();}
function airwayLegFixes(){if(typeof FAA_AIRWAYS==="undefined")return null;
 const a=S.fpl[S.fplActive],b=S.fpl[S.fplActive+1];if(!a||!b)return null;
 const aw=FAA_AIRWAYS.find(x=>x.f.includes(a)&&x.f.includes(b));return aw?aw.f:null;}
function dtoSubmenuOpen(){const win=S.dtoWin,tabs=["FPL","NRST","RECENT"];
 if(airwayLegFixes())tabs.push("AIRWAY");
 win.submenu={tab:"FPL",tabs,idx:0};}
function dtoSubmenuRows(tab){
 if(tab==="FPL")return S.fpl.map(id=>wpt(id)).filter(Boolean);
 if(tab==="NRST")return nearest().slice(0,8);
 if(tab==="RECENT")return (S.recent||[]).map(id=>wpt(id)).filter(Boolean);
 if(tab==="AIRWAY")return (airwayLegFixes()||[]).map(id=>wpt(id)).filter(Boolean);
 return[];}
function dtoSubmenuTurn(d,outer){const sm=S.dtoWin.submenu;
 if(outer){const i=sm.tabs.indexOf(sm.tab);
  sm.tab=sm.tabs[(i+d+sm.tabs.length)%sm.tabs.length];sm.idx=0;}
 else{const rows=dtoSubmenuRows(sm.tab);
  sm.idx=clamp(sm.idx+d,0,Math.max(rows.length-1,0));}}
function dtoSubmenuChoose(){const win=S.dtoWin,rows=dtoSubmenuRows(win.submenu.tab),
 w=rows[win.submenu.idx];win.submenu=null;if(!w)return;
 win.id=w.id;win.ident=w.id;win.editing=false;win.buffer="";dtoSync();
 if(win.mode==="FPL")return dtoEnt(); // ENT inserts [guide 5.6]
 win.stage="activate";}
// Waypoint Information Window [guide 5.6]: small FMS knob on the FPL
// page, clockwise for a blank window, counter-clockwise for the
// selection submenu. ENT inserts in front of the highlighted waypoint.
function openWptWindow(submenu){
 const sel=activeDest();
 S.dtoWin={stage:"edit",field:0,id:sel?sel.id:"KTEB",ident:"",char:0,
  editing:true,editField:"IDENT",buffer:"",mode:"FPL",unit:"MFD",
  facility:"",city:"",vnvAlt:null,vnvRef:"MSL",offset:0,course:360,
  courseManual:false,menu:null,submenu:null};
 dtoSync();S.mfd.cursorOn=true;
 if(submenu)dtoSubmenuOpen();}
function dtoFmsTurn(d,outer){const win=S.dtoWin;if(!win)return;
 if(win.menu){win.menu.idx=clamp(win.menu.idx+d,0,win.menu.items.length-1);return;}
 if(win.submenu)return dtoSubmenuTurn(d,outer);
 if(outer){ // large knob highlights the next field [guide 5.5]
  if(win.stage==="activate"){if(d<0){win.stage="edit";win.field=DTO_FIELDS.length-1;}return;}
  if(win.editing)return dtoIdentCursor(d);
  win.field=clamp(win.field+d,0,DTO_FIELDS.length-1);return;}
 if(win.stage==="activate")return;
 const f=DTO_FIELDS[win.field];
 if(f==="IDENT"||f==="FACILITY"||f==="CITY")return dtoIdentTurn(d,f);
 else if(f==="VNV")win.vnvAlt=clamp((win.vnvAlt??Math.round(S.alt/100)*100)+d*100,0,20000);
 else if(f==="MSL/AGL"){const w=wpt(win.id);
  if(w&&w.kind==="APT")win.vnvRef=win.vnvRef==="MSL"?"AGL":"MSL";} // AGL for airports [guide]
 else if(f==="OFFSET")win.offset=clamp(+(win.offset+d*0.5).toFixed(1),0,10);
 else if(f==="COURSE"){win.course=wrap360(win.course+d)||360;win.courseManual=true;}}
function fmsTurn(d,outer){ const p=S.mfd.page;
 if(S.mfd.chart){ // ChartView: outer cycles embedded airports,
  // inner scrolls plate list / NOT AVAILABLE chooser
  if(outer)chartCycleApt(d);
  else{const m=mfdSoftInit(),l=chartList();
   const n=l.length||chartAptIds().length;
   m.chartIdx=clamp(m.chartIdx+d,0,Math.max(n-1,0));}
  return;}
 if(S.holdEdit){const h=S.holdEdit;
  if(outer)h.field=clamp(h.field+d,0,6);
  else if(h.field===0)h.course=wrap360(h.course+d)||360;
  else if(h.field===1)h.dir=h.dir==="INBOUND"?"OUTBOUND":"INBOUND";
  else if(h.field===2){h.mode=h.mode==="TIME"?"DIST":"TIME";h.len=h.mode==="TIME"?1:4;}
  else if(h.field===3)h.len=clamp(+(h.len+d*(h.mode==="TIME"?0.25:0.5)).toFixed(2),0.25,20);
  else if(h.field===4)h.turn=h.turn==="RIGHT"?"LEFT":"RIGHT";
  else if(h.field===5){const m=(parseInt(h.efc||"0",10)+d*5+1440)%1440;
   h.efc=String(Math.floor(m/60)).padStart(2,"0")+String(m%60).padStart(2,"0");}
  return;}
 if(S.mfd.mapSetup){mapSetupTurn(d,outer);return;} // large=field, small=value [guide]
 const cursorActive=S.mfd.cursorOn||S.mfd.menu||S.dtoWin;
 if(!cursorActive){
  if(outer){ const gi=FMS_GROUPS.findIndex(([,pages])=>pages.includes(p));
   if(gi>=0){const next=FMS_GROUPS[(gi+d+FMS_GROUPS.length)%FMS_GROUPS.length];setMfdPage(next[1][0]);}
   else setMfdPage(d>0?"NAVMAP":"NRSTAPT");
   return; }
  const g=FMS_GROUPS.find(([,pages])=>pages.includes(p));
  if(g){const i=g[1].indexOf(p);setMfdPage(g[1][(i+d+g[1].length)%g[1].length]);}
  else if(p==="FPL"||p==="FPLCAT")setMfdPage(p==="FPL"?"FPLCAT":"FPL");
  return; }
 // Cursor/menu/window active [guide 1.6]: large knob highlights, small edits.
 if(S.mfd.menu){ if(!outer)return; // scrolling skips greyed-out options
  const m=S.mfd.menu,dis=m.disabled||[];let i=m.idx;
  do{i=clamp(i+d,0,m.items.length-1);}while(dis.includes(m.items[i])&&i>0&&i<m.items.length-1);
  if(!dis.includes(m.items[i]))m.idx=i; return;}
 if(S.dtoWin&&S.dtoWin.unit!=="PFD"){dtoFmsTurn(d,outer);return;}
 if(S.airwayEdit){const a=S.airwayEdit,aw=FAA_AIRWAYS.find(x=>x.id===a.route);
  if(outer){const i=a.routes.indexOf(a.route);
   a.route=a.routes[(i+d+a.routes.length)%a.routes.length];
   const n=FAA_AIRWAYS.find(x=>x.id===a.route);a.exit=n.f[n.f.length-1];}
  else if(aw){const i=aw.f.indexOf(a.exit);
   a.exit=aw.f[clamp(i+d,0,aw.f.length-1)];}
  return;}
 if(outer){ // large knob: move cursor / highlight field
  if(p==="NAVMAP"||p==="WX")S.mfd.panX+=d*14;
  else if(p==="FPL")fplTurn(d,true);
  else if(p==="FPLCAT")S.mfd.catCursor=clamp(S.mfd.catCursor+d,0,Math.max(S.mfd.catalog.length-1,0));
  else if(p==="PROC"){ if(S.proc.view==="window")procTurn(d);
   else S.proc.stage=clamp(S.proc.stage+d,0,4); }
  else if(p==="SETUP")S.setupCursor=clamp(S.setupCursor+d,0,SETUP_FIELDS.length-1);
  else if(p==="WPTAPT"&&["DP","STAR","APR"].includes(mfdSoftInit().wptView)){
   const m=mfdSoftInit();m.wptField=clamp(m.wptField+d,0,4); } // large knob highlights box [guide]
  else if(p==="NRSTAPT"&&mfdSoftInit().nrstField==="APR"){
   const m=mfdSoftInit(),rows=wptRows(p);
   const t=rows[clamp(S.wptCursor,0,Math.max(rows.length-1,0))];
   const n=t?procList(t.id,"APR").length:0;
   m.nrstApr=clamp((m.nrstApr||0)+d,0,Math.max(n-1,0)); }
  else if(p==="NRSTAIRSPACE"){
   S.wptCursor=clamp(S.wptCursor+d,0,Math.max(airspaceRows().length-1,0)); }
  else if(p.startsWith("WPT")||p.startsWith("NRST")){
   const rows=wptRows(p);S.wptCursor=clamp(S.wptCursor+d,0,Math.max(rows.length-1,0));
   if(p==="NRSTAPT")mfdSoftInit().nrstApr=0; }
  else if(p==="CHKLIST"){ const items=CHECKLIST[S.mfd.chkCat][1];
   S.mfd.chkItem+=d; // ii==length is the GO TO NEXT CHECKLIST? row
   if(S.mfd.chkItem>items.length){S.mfd.chkCat=Math.min(S.mfd.chkCat+1,CHECKLIST.length-1);S.mfd.chkItem=0;}
   if(S.mfd.chkItem<0){S.mfd.chkCat=Math.max(S.mfd.chkCat-1,0);S.mfd.chkItem=CHECKLIST[S.mfd.chkCat][1].length;} }
  else if(p==="TRIP")mfdSoftInit().tripCursor=clamp(mfdSoftInit().tripCursor+d,0,7);
  else if(p==="UTILITY")mfdSoftInit().utilCursor=clamp(mfdSoftInit().utilCursor+d,0,3);
  else if(p==="SYSTEM"){const m=mfdSoftInit();
   m.sysCursor=clamp(m.sysCursor+d,0,(m.sysWindow==="DB"?5:10)-1);}
  return; }
 // small knob: enter value in highlighted field
 if(p==="FPL"){ if(S.vnv.edit)vnvAdjust(d);
  else if(S.mfd.atkEdit)S.mfd.atkOfst=clamp(+(S.mfd.atkOfst+d*0.5).toFixed(1),-10,10);
  else if(S.fplHead==null&&S.fplAlt)S.fplAltEdit=clamp((S.fplAltEdit??legAltAt(S.fplCursor)??Math.round(S.alt/100)*100)+d*100,0,30000);
  else if(S.mfd.cursorOn&&S.fplHead==null){openWptWindow(d<0); // Waypoint Information Window [guide 5.6]
   if(d>0)dtoIdentTurn(d,"IDENT");} }
 else if(p==="PROC"&&S.proc.view!=="window")procTurn(d);
 else if(p==="SETUP"&&S.mfd.editing)setupCycle(S.setupCursor,d);
 else if(p==="WPTAPT"&&["DP","STAR","APR"].includes(mfdSoftInit().wptView)){
  const m=mfdSoftInit(),view=m.wptView,rows=wptRows(p);
  const apt=rows[clamp(S.wptCursor,0,Math.max(rows.length-1,0))];
  if(m.wptField===0)S.wptCursor=clamp(S.wptCursor+d,0,Math.max(rows.length-1,0));
  else if(apt){const sel=wptProcSel(apt.id,view);
   if(m.wptField===1&&sel.list.length){
    m.wptProc[view]=(sel.idx+d+sel.list.length)%sel.list.length;m.wptTrans[view]=0;}
   else if(m.wptField>=2&&sel.p&&sel.p.trans&&sel.p.trans.length){
    // runway is fixed by the procedure in this dataset; the
    // transition box is the editable one (DP field 3, STAR/APR 2)
    const tf=view==="DP"?3:2;
    if(m.wptField===tf)m.wptTrans[view]=
     (clamp(m.wptTrans[view]||0,0,sel.p.trans.length-1)+d+sel.p.trans.length)%sel.p.trans.length;}} }
 else if(p==="TRIP"&&mfdSoftInit().tripMode==="MANUAL"){const m=mfdSoftInit();
  if(!m.tripManual)tripSetMode("MANUAL");const v=m.tripManual;
  const adj=[null,["gs",1],["ff",0.1],["fob",1],["cas",1],["alt",100],["baro",0.01],null][m.tripCursor];
  if(adj)v[adj[0]]=Math.max(0,+(v[adj[0]]+d*adj[1]).toFixed(2));}
 else if(p==="XM")S.mfd.xm.ch=clamp(S.mfd.xm.ch+d,1,200);
 else if(p==="NAVMAP"||p==="WX")S.mfd.panY+=d*14;
}
// One lightning source at a time [guide p. 367].
function lightningKey(L,lb){L[lb]=!L[lb];
 const other={STRMSCP:"XM LTNG","XM LTNG":"STRMSCP"}[lb];if(other&&L[lb])L[other]=false;}
function onSoftkey(unit,i){
 if(unit==="PFD"){
  if((S.pfdSoft===3||S.pfdSoft===4)&&S.xpdrSoftAt!=null&&S.time-S.xpdrSoftAt>45){
   S.pfdSoft=0;S.xpdr.entry=null;S.xpdrSoftAt=null;} // 45s inactivity -> top [guide]
  let labels=pfdSoftLabels();
  const lb=labels[i]; if(!lb||softState("PFD",lb)==="dim")return; // dim = not available [guide]
  if(S.pfdSoft===3||S.pfdSoft===4||lb==="XPDR")S.xpdrSoftAt=S.time;
  if(["CDI","IDENT","TMR/REF","NRST","ALERTS","ADVISORY"].includes(lb))
   S.pfdFlash={lb,until:S.time+0.4}; // momentary black-on-grey [guide]
  if(lb==="ALERTS"||lb==="ADVISORY"){pfdToggle("ALERTS");return;} // pos12 every page, stays
  else if(lb==="DME"&&S.pfdSoft===2)S.pfd.dme=!S.pfd.dme; // information window [guide p. 61]
  else if(lb==="DME"){S.pfd.dmeWin=S.pfd.dmeWin||{open:false,src:"NAV1",held:null};
   if(S.pfd.dmeWin.open){const dw=S.pfd.dmeWin;
    if(dw.src==="HOLD"){dw.open=false;dw.src="NAV1";}
    else dmeTune(DME_MODES[(DME_MODES.indexOf(dw.src)+1)%3]);}
   else pfdShow("DME");}
  else if(lb==="INSET"){S.pfd.inset=true;S.pfdSoft=1;}
  else if(lb==="PFD")S.pfdSoft=2;
  else if(lb==="XPDR")S.pfdSoft=3;
  else if(lb==="BACK"){if(S.pfdSoft===4)S.xpdr.entry=null;
   S.pfdSoft=S.pfdSoft===4?3:[5,6,7,8].includes(S.pfdSoft)?2:0; if(S.pfdSoft===0)S.pfdPanel=null;}
  else if(lb==="OFF"&&S.pfdSoft===1){S.pfd.inset=false;S.pfdSoft=0;}
  else if(lb.startsWith("DCLTR")&&S.pfdSoft===1){S.declutterLevel=(S.declutterLevel+1)%4;} // 3 levels
  else if(/^TR(AF)?FI?C/.test(lb)&&S.pfdSoft===1) // cycles off -> TRFC-1 -> TRFC-2 -> off [guide]
   S.pfd.insetLayers.TRAFFIC=S.pfd.insetLayers.TRAFFIC===2?false:S.pfd.insetLayers.TRAFFIC?2:1;
  else if(S.pfdSoft===1&&(lb==="STRMSCP"||lb==="XM LTNG"))lightningKey(S.pfd.insetLayers,lb);
  else if(["TOPO","TERRAIN","NEXRAD"].includes(lb)&&S.pfdSoft===1)
   S.pfd.insetLayers[lb]=!S.pfd.insetLayers[lb];
  else if(lb==="CDI"){ cdiCycle(); // GPS->VOR1->VOR2 (LOC1/LOC2 annunciate on ILS freq)
   if(S.cdiSource!=="GPS")S.tuneNav=S.tune="NAV"+(navIdx(S.cdiSource)+1); } // tuning box follows [guide p63]
  else if(lb==="SUSP"){ suspPress(); } // resume sequencing into missed [guide]
  else if(lb==="OBS")obsPress();
    else if(lb==="IDENT"&&S.xpdr.mode==="STBY"){} // inoperative in standby [guide p. 125]
    else if(lb==="IDENT"){S.xpdr.ident=18;S.xpdr.reply=2;S.xpdr.entry=null;S.pfdSoft=0;} // IDENT -> top [E next_page 0]
    else if(["STBY","ON","ALT","GND"].includes(lb))S.xpdr.mode=lb;
  else if(lb==="VFR"){if(S.xpdr.code!==1200){S.xpdr.prev=S.xpdr.code;S.xpdr.code=1200;}else S.xpdr.code=S.xpdr.prev??1200; // again: the previous code [guide p. 128]
   S.xpdr.entry=null;S.pfdSoft=0;} // VFR -> top [E next_page 0]
  else if(lb==="CODE"){S.xpdr.entry="";S.pfdSoft=4;}
  else if(/^[0-7]$/.test(lb)&&S.pfdSoft===4){ S.xpdr.entry=(S.xpdr.entry||"")+lb;
   if(S.xpdr.entry.length===4){S.xpdr.code=parseInt(S.xpdr.entry,10);S.xpdr.entry=null;S.pfdSoft=0;} } // oracle auto-return top
  else if(lb==="BKSP")S.xpdr.entry=(S.xpdr.entry||"").slice(0,-1);
  else if(lb==="NRST")pfdToggle("NRST"); // PFD window, no MFD jump
  else if(lb==="TMR/REF")pfdToggle("TMR"); // stay on page [E 255]; FMS+ENT operate window [guide]
  else if(lb==="FD FRMT")S.pfdSoft=5;
  else if(lb==="SNGL CUE")S.pfd.fdFormat="SNGL";
  else if(lb==="X POINTR")S.pfd.fdFormat="XPOINTR";
  else if(lb==="WIND")S.pfdSoft=6;
  else if(lb.startsWith("OPTN"))S.pfd.windMode=+lb.slice(5);
  else if(lb==="OFF"&&S.pfdSoft===6)S.pfd.windMode=0; // OFF stays on WIND page [E 255]
  else if(lb==="ALT UNIT")S.pfdSoft=7;
  else if(lb==="METERS"){S.pfd.meters=!(S.pfd.meters??S.pfd.altUnit==="METERS"); // metric altimeter toggle, independent of baro unit [guide]
   S.pfd.altUnit=S.pfd.meters?"METERS":(S.pfd.baroUnit||"IN");}
  else if(lb==="IN"||lb==="HPA"){S.pfd.baroUnit=lb;if(!S.pfd.meters)S.pfd.altUnit=lb;}
  else if(lb==="HSI FRMT")S.pfdSoft=8;
  else if(lb==="360 HSI")S.pfd.hsiFormat="360";
  else if(lb==="ARC HSI")S.pfd.hsiFormat="ARC";
  else if(lb==="BRG1"||lb==="BRG2"){const j=lb==="BRG1"?0:1, // NAV -> GPS -> ADF -> OFF [guide]
   o=[j?"NAV2":"NAV1","GPS","ADF","OFF"];
   S.brgSrc[j]=o[(o.indexOf(S.brgSrc[j])+1)%o.length];}
    else if(lb==="DFLTS"){S.pfd.fdFormat="SNGL";S.pfd.windMode=0;S.pfd.inset=false;S.pfd.dme=false; // DFLTS: wind+inset+metric OFF [guide]
   S.pfd.hsiFormat="360";S.pfd.meters=false;S.pfd.baroUnit="IN";S.pfd.altUnit="IN";}
  else if(lb==="STD BARO")stdBaro();
 } else { const labels=mfdSoftLabels(); const lb=labels[i]; if(!lb||mfdSoftState(lb)==="dim")return; // dim = not available [guide]
  const page=S.mfd.page,m=mfdSoftInit();
  // --- level navigation (BACK returns one level [guide]) ---
  if(lb==="ENGINE"&&acft().eisFull&&(m.eis==="ENGINE"||m.eis==="LEAN")){m.eis=null;S.mfdSoft=0;} // DA40: ENGINE returns to default [Cockpit Ref p.9]
  else if(lb==="ENGINE"||lb==="LEAN"||lb==="SYSTEM"){m.eis=lb;S.mfdSoft=2;}
  else if(lb==="MAP"){ if(m.eis){m.eis=null;S.mfdSoft=0;} else S.mfdSoft=1; }
  else if(lb==="BACK"){
   if(S.mfdSoft===3)S.mfdSoft=2; // GAL REM -> SYSTEM level
   else if(m.eis){m.eis=null;S.mfdSoft=0;}
   else if(S.mfdSoft===21)S.mfdSoft=20; // chart options -> selection
   else if(S.mfdSoft===10)S.mfdSoft=5; // DIR CH -> CHNL
   else if(S.mfdSoft===14||S.mfdSoft===15)S.mfdSoft=13; // SFC/WIND -> MORE WX
   else S.mfdSoft=0; }
  else if(lb==="CHKLIST"){setMfdPage("CHKLIST");S.mfd.cursorOn=true;}
  else if(lb.startsWith("DCLTR"))S.declutterLevel=(S.declutterLevel+1)%4; // label shows level [guide]
  else if(lb==="SHW CHRT")chartOpen(chartContextApt());
  else if(lb==="GO BACK"){
   if(m.chart){m.chart=false;S.mfdSoft=0;}
   else setMfdPage(m.prevPage&&m.prevPage!==page?m.prevPage:"NAVMAP"); }
  // --- MAP layer submenu ---
  else if(S.mfdSoft===1&&(lb==="STRMSCP"||lb==="XM LTNG"))lightningKey(m.layers,lb);
  else if(S.mfdSoft===1&&(lb==="AIRWAYS"||lb.startsWith("AIRWY"))){
   m.airwy=(m.airwy+1)%4; m.layers.AIRWAYS=m.airwy>0; }
  else if(S.mfdSoft===1&&["TRAFFIC","TOPO","TERRAIN","STRMSCP","NEXRAD","XM LTNG","RADAR"].includes(lb)){
   m.layers[lb]=!m.layers[lb];
   if(lb==="TOPO")mapCfg().topoData=m.layers.TOPO; } // same setting as Map Setup TOPO DATA [guide]
  // --- EIS level ---
  else if(lb==="CYL SLCT"){if(!S.engine.assist)S.engine.cyl=(S.engine.cyl+1)%acft().cylinders;}
  else if(lb==="ASSIST"){S.engine.assist=!S.engine.assist;if(S.engine.assist)S.engine.leanPeak=S.engine.egt;}
  else if(lb==="RST FUEL"){S.engine.fuelUsed=0; // Cessna: USED+REM zero; DA40: REM to capacity [guides]
   S.engine.galRem=acft().fuel.tabs===undefined?acft().fuel.full:0;}
  else if(lb==="DEC FUEL"||lb==="INC FUEL")
   S.engine.galRem=clamp((S.engine.galRem??0)+(lb==="INC FUEL"?1:-1),0,acft().fuel.full);
  else if(lb==="GAL REM")S.mfdSoft=3;
  else if(/^[+-]?\d+ GAL$/.test(lb)){ const full=acft().fuel.full,v=parseInt(lb,10);
   S.engine.galRem=clamp(lb[0]==="+"||lb[0]==="-"?(S.engine.galRem??0)+v:v,0,full); }
  // --- FPL ---
  else if(lb==="VIEW"&&page==="FPL")S.mfdSoft=4;
  else if(lb==="WIDE"||lb==="NARROW")m.fplView=lb;
  else if(lb==="LEG-LEG"||lb==="CUM")m.fplCols=lb;
  else if(lb==="VNV PROF"){ if(S.vnv.edit)vnvCycleField(1);
   else {S.vnv.edit=true;m.cursorOn=true;} }
  else if(lb==="ENBL VNV")vnvEnable();
  else if(lb==="CNCL VNV")vnvCancel();
  else if(lb==="VNV \u2192")vnvDirectTo();
  else if(lb==="ATK OFST")m.atkEdit=!m.atkEdit;
  else if(lb==="ACT LEG"&&S.fplCursor>0)S.actConfirm=S.fplCursor-1; // ACTIVATE? confirmation [guide p.221]
  else if(lb==="LD WPT"){ // creates USRxxx at map pointer, loads in front of highlighted [guide p.201]
   let n=1;while(wpt("USR"+String(n).padStart(3,"0")))n++;
   const id="USR"+String(n).padStart(3,"0");
   const lat=S.lat-(S.mfd.panY||0)/4200,lon=S.lon+(S.mfd.panX||0)/4200;
   WPTS.push({id,name:"User waypoint",lat,lon,kind:"USER",freq:null});
   S.fpl.splice(S.fplCursor,0,id); }
  // --- FPL catalog ---
  else if(lb==="NEW"&&page==="FPLCAT"){m.catalog.push({name:"NEW PLAN",legs:[]});m.catCursor=m.catalog.length-1;} // blank stored plan [guide]
  else if(lb==="ACTIVE"){const c=m.catalog[m.catCursor];if(c)catDo("ACTIVE",()=>{S.fpl=[...c.legs];S.fplActive=0;setMfdPage("FPL");});}
  else if(lb==="INVERT"){const c=m.catalog[m.catCursor];if(c)catDo("INVERT",()=>{S.fpl=[...c.legs].reverse();S.fplActive=0;setMfdPage("FPL");});} // invert copy + activate, stored unchanged
  else if(lb==="EDIT"){const c=m.catalog[m.catCursor];if(c){m.editCat=m.catCursor;m.savedActive=[...S.fpl];S.fpl=[...c.legs];setMfdPage("FPL");m.cursorOn=true;}} // stored page, active untouched
  else if(lb==="COPY"){const c=m.catalog[m.catCursor];if(c)catDo("COPY",()=>m.catalog.push({name:c.name+" COPY",legs:[...c.legs]}));}
  else if(lb==="DELETE"&&page==="FPLCAT"){catDo("DELETE",()=>{m.catalog.splice(m.catCursor,1);m.catCursor=0;});}
  // --- WPT/NRST ---
  else if(page==="WPTAPT"&&["INFO","DP","STAR","APR","WX"].includes(lb)){
   if(lb==="INFO"&&m.wptView==="INFO")m.wptInfo=(m.wptInfo+1)%3; // INFO/INFO-1/INFO-2 [p.167-168]
   else{m.wptView=lb;if(lb==="INFO")m.wptInfo=0;}
   m.wptField=1;m.chartTab=lb; }
  else if(lb==="APT"||lb==="RNWY"||lb==="FREQ"||(lb==="APR"&&!m.chart)){
   m.wptTab=lb;m.nrstField=lb;m.cursorOn=true; } // cursor into box [p.172]
  else if(lb==="LD APR"){ // Approach Loading Page, transition
   // highlighted [guide p.244], for the selected airport/approach
   const rows=wptRows(page);
   const t=rows[clamp(S.wptCursor,0,Math.max(rows.length-1,0))];
   if(t&&procList(t.id,"APR").length){S.procAirport=t.id;
    setMfdPage("PROC");S.proc.view="load";S.proc.kind="APR";
    S.proc.stage=2;S.proc.idx=clamp(m.nrstApr||0,0,
     procList(t.id,"APR").length-1);S.proc.trans=0;m.cursorOn=true;}}
  else if(lb==="NEW"&&page==="WPTUSR"){ let n=1; while(wpt("USR"+n))n++;
   WPTS.push({id:"USR"+n,name:"USER WAYPOINT "+n,kind:"USER",lat:S.lat,lon:S.lon}); }
  else if(lb==="DELETE"&&page==="WPTUSR"){const rows=wptRows(page);
   const t=rows[S.wptCursor%Math.max(rows.length,1)];
   if(t&&t.kind==="USER"){const j=WPTS.indexOf(t);if(j>=0)WPTS.splice(j,1);} }
  else if(lb==="RENAME"&&page==="WPTUSR"){const rows=wptRows(page);
   const t=rows[S.wptCursor%Math.max(rows.length,1)];
   if(t&&!t.name.endsWith("(RENAMED)"))t.name+=" (RENAMED)"; } // synthetic rename mark
  // --- chart levels ---
  else if(lb==="CHRT OPT"){S.mfdSoft=21;m.chartOptAt=S.time;}
  else if(m.chart&&lb==="CHRT"){m.chart=false;S.mfdSoft=0;
   setMfdPage("WPTAPT");} // CHRT alternates chart <-> WPT map [guide p.532]
  else if(m.chart&&["INFO-1","INFO-2","DP","STAR","APR","WX"].includes(lb)){
   m.chartTab=lb;m.chartIdx=0;m.chartZoom=1;m.chartPanX=0;m.chartPanY=0;
   const l=chartList(); // INFO-2 = second info plate, INFO-1 = diagram [p.533]
   const pick=lb==="INFO-2"?(l[1]||l[0]):l[0];
   m.chartPdf=pick?pick.pdf:null;}
  else if(m.chart&&lb==="ALL"){m.chartOpt=lb;m.chartOptAt=S.time;}
  else if(m.chart&&["FIT WDTH","FULL SCN"].includes(lb)){m.chartFit=lb;m.chartOptAt=S.time;}
  // --- TRAFFIC page ---
  else if(lb==="TIS")m.trafficTis=!m.trafficTis;
  else if(lb==="MUTE"&&page==="TRAFFIC")m.trafficMute=!m.trafficMute;
  else if(["STANDBY","OPERATE","TEST"].includes(lb))m.trafficMode=lb;
  else if(lb==="ALT MODE")S.mfdSoft=16;
  else if(["BELOW","NORMAL","ABOVE","UNREST"].includes(lb)){m.trafficAlt=lb;S.mfdSoft=0;}
  else if(lb==="EXIT"&&page==="CHKLIST")setMfdPage("NAVMAP"); // oracle EXIT->MAP
  else if(page==="WPTAPT"&&["CHRT","INFO-1","DP","STAR","APR","WX"].includes(lb)){
   m.chartTab=lb;m.wptTab=lb; if(lb==="CHRT")chartOpen(chartContextApt());}
  // --- STRMSCP page ---
  else if(lb==="MODE")S.mfdSoft=11;
  else if(lb==="VIEW"&&page==="STRMSCP")S.mfdSoft=12;
  else if(lb==="CELL"||lb==="STRIKE"){m.strmMode=lb;m.strmCleared=false;}
  else if(lb==="360"||lb==="ARC")m.strmView=lb;
  else if(lb==="CLEAR")m.strmCleared=true; // clears strikes, mode kept [guide]
  // --- WX page ---
  else if(lb==="MORE WX"){S.mfdSoft=13;m.wxMode=lb;}
  else if(page==="WX"&&lb.startsWith("SFC "))S.mfdSoft=14;
  else if(page==="WX"&&lb.startsWith("WIND "))S.mfdSoft=15;
  else if(page==="WX"&&S.mfdSoft===14&&["OFF","CURRENT","12 HR","24 HR","36 HR","48 HR"].includes(lb)){
   m.wxSfc=lb;if(lb!=="OFF")m.wxProd.SFC=true;else delete m.wxProd.SFC;}
  else if(page==="WX"&&S.mfdSoft===15&&(lb==="PREV"||lb==="NEXT"))
   m.wxWindPage=(m.wxWindPage+(lb==="NEXT"?1:2))%3;
  else if(page==="WX"&&S.mfdSoft===15&&lb!=="LEGEND"){m.wxWind=lb;
   if(lb!=="OFF")m.wxProd.WIND=true;else delete m.wxProd.WIND;}
  else if(page==="WX"&&["NEXRAD","ECHO TOP","CLD TOP","LTNG","CELL MOV","SIG/AIR",
    "METAR","LEGEND","FRZ LVL","COUNTY","CYCLONE"].includes(lb)){
   m.wxProd[lb]=!m.wxProd[lb]; m.wxMode=lb;
   // mutual exclusivity [guide]: NEXRAD vs ECHO TOP vs CLD TOP
   if(m.wxProd[lb]&&["NEXRAD","ECHO TOP","CLD TOP"].includes(lb))
    for(const k of["NEXRAD","ECHO TOP","CLD TOP"])if(k!==lb)m.wxProd[k]=false; }
  // --- XM page ---
  else if(lb==="RADIO"||lb==="INFO"||lb==="LOCK")m.xm.mode=lb;
  else if(lb==="CHNL")S.mfdSoft=5;
  else if(lb==="CATGRY")S.mfdSoft=6;
  else if(lb==="VOL")S.mfdSoft=7;
  else if(lb==="PRESETS"){S.mfdSoft=8;m.xmPresetPage=0;}
  else if(lb==="CH -"||lb==="CH +")m.xm.ch=clamp(m.xm.ch+(lb==="CH +"?1:-1),1,200);
  else if(lb==="DIR CH"){S.mfdSoft=10;m.xmDir="";}
  else if(S.mfdSoft===10&&/^[0-9]$/.test(lb)){if(m.xmDir.length<3)m.xmDir+=lb;}
  else if(lb==="CAT -"||lb==="CAT +"){const cats=["ALL","MUSIC","NEWS","SPORTS","TALK","PRESETS"];
   let j=cats.indexOf(m.xm.cat); if(j<0)j=1;
   m.xm.cat=cats[(j+(lb==="CAT +"?1:cats.length-1))%cats.length]; }
  else if(lb==="MUTE"&&page==="XM")m.xmMute=!m.xmMute;
  else if(lb==="VOL -"||lb==="VOL +")m.xm.vol=clamp(m.xm.vol+(lb==="VOL +"?(m.xmMute?0:1):-1),0,10);
  else if(lb==="MORE"&&S.mfdSoft===8)m.xmPresetPage=(m.xmPresetPage+1)%3;
  else if(/^PS\d+$/.test(lb)){m.xmPresetSel=+lb.slice(2);
   if(m.xmPresets[m.xmPresetSel]!=null)m.xm.ch=m.xmPresets[m.xmPresetSel]; }
  else if(lb==="SET"&&S.mfdSoft===8){if(m.xmPresetSel!=null)m.xmPresets[m.xmPresetSel]=m.xm.ch;}
  // --- AUX pages ---
  else if(page==="TRIP"&&(lb==="AUTO"||lb==="MANUAL"))tripSetMode(lb);
  else if(page==="TRIP"&&(lb==="FPL"||lb==="WPTS"))m.tripSel=lb;
  else if(page==="GPS"&&(lb==="GPS1"||lb==="GPS2"))m.gpsRx=+lb[3];
  else if(page==="GPS"&&(lb==="RAIM"||lb==="SBAS")){m.gpsView=lb;m.cursorOn=true;}
  else if(page==="SETUP"&&lb==="DFLTS"){S.setup={...SETUP_DEFAULTS};S.pfd.fdFormat="SNGL";}
  else if(page==="SYSTEM"&&(lb==="LRU"||lb==="ARFRM")){m.sysWindow=lb;m.sysCursor=0;m.cursorOn=true;}
  else if(page==="SYSTEM"&&/DB$/.test(lb)){ // first press selects the
   // DATABASE window; repeated presses cycle the display [guide p.40]
   if(m.sysWindow==="DB"&&m.cursorOn)
    m.sysDb=m.sysDb==="MFD1 DB"?"PFD1 DB":"MFD1 DB";
   m.sysWindow="DB";m.cursorOn=true;}
  else if(lb==="ANN TEST")m.annTestAt=S.time; // tone: silent trainer, flash only
  // --- checklist page [guide Fig 8-103] ---
  else if(lb==="CHECK"){if(!m.chkDone[m.chkCat+":"+m.chkItem])
    chkToggle(m.chkCat,m.chkItem);chkAdvance();}
  else if(lb==="UNCHECK")chkToggle(m.chkCat,m.chkItem);
  else if(lb==="RETURN"){m.chkEmerg=false;const pv=m.chkPrev||[0,0];
   m.chkCat=pv[0];m.chkItem=pv[1];} // back to prior checklist [p.578]
  else if(lb==="EXIT"){m.chkEmerg=false;
   setMfdPage(m.prevPage&&m.prevPage!=="CHKLIST"?m.prevPage:"NAVMAP"); }
  else if(lb==="EMERGCY"){if(!m.chkEmerg)m.chkPrev=[m.chkCat,m.chkItem];
   m.chkEmerg=true;m.chkCat=CHECKLIST.length-1;m.chkItem=0;m.cursorOn=true;}
 }
}
