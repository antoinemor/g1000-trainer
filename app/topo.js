//==TOPOGRAPHY AND TERRAIN COLORS== [Nav III guide p. 149-151, Fig 5-14 to 5-17; p. 372-374, Fig 6-115, 6-120]
// Elevations are the terrain data of synthetic vision (data-terrain.js). The scale has a color
// between every two of its steps; on the map a step has the color above it, and the colors run
// straight from one step to the next: Fig 5-14's ground, some 1,300 ft, is a third of the way
// from the color over 1,000 ft to the one over 2,000. No shadows: the color is the elevation.
const TOPO_FT=[-1000,0,1000,2000,3000,5000,7000,9000,12000,20000,28000];
const TOPO_COL=[[34,112,139],[64,151,161],[98,167,120],[141,155,62],[250,212,93],[252,185,90],[216,141,71],[192,112,53],[186,94,42],[162,78,39],[121,66,35],[184,186,193]];
const WATER="#253F89",WATER_RGB=[37,63,137];
function topoColor(ft){ let i=0;while(i<TOPO_FT.length&&ft>=TOPO_FT[i])i++; const a=TOPO_COL[i],b=TOPO_COL[i+1];
 if(!i||!b)return a; const t=(ft-TOPO_FT[i-1])/(TOPO_FT[i]-TOPO_FT[i-1]); return a.map((v,k)=>Math.round(v+(b[k]-v)*t)); }
// Red above or within 100 ft below the airplane, yellow to 1,000 ft below, else black
const terrainColor=(ft,alt)=>ft>=alt-100?[239,70,27]:ft>=alt-1000?[255,228,40]:[0,0,0];
const topoReady=()=>typeof svt!=="undefined"&&svt.state==="ready";
// The data in cells twice, four times... as large, averaged. The water goes with
// it, as a fraction of the cell: wet is all of it, sea the part at sea level
// (a lake above 5 ft is a lake, as in the shore outlines, fetch_terrain.py).
// Terrain from a host (the US tiles) has the wet mask; with no shore
// outlines the picture itself must paint the water or the coast is the
// colour of sea-level ground, and with outlines (the water tiles) it
// still paints the sea under them, which no waterbody polygon covers.
// The bundled outlines' sea is complete, so there they do it alone.
function topoLevel(n,d=svt.db){ const L=d.levels??=[{h:d.h,wet:d.wet||null,sea:d.wet?d.wet.map((w,i)=>w&&d.h[i]<=5?255:0):null,cols:d.cols,rows:d.rows,step:d.step}];
 while(L.length<=n){ const a=L[L.length-1],W=a.cols>>1,H=a.rows>>1,h=new Int16Array(W*H),wet=a.wet&&new Uint8Array(W*H),sea=a.sea&&new Uint8Array(W*H);
  for(let y=0,i=0;y<H;y++)for(let x=0,j=2*y*a.cols;x<W;x++,i++,j+=2){const k=j+a.cols;h[i]=(a.h[j]+a.h[j+1]+a.h[k]+a.h[k+1])/4;
   if(wet){wet[i]=(a.wet[j]+a.wet[j+1]+a.wet[k]+a.wet[k+1])/4;sea[i]=(a.sea[j]+a.sea[j+1]+a.sea[k]+a.sea[k+1])/4;}}
  L.push({h,wet,sea,cols:W,rows:H,step:a.step*2}); }
 return L[n]; }
// Where a point of the screen is: projLL the other way round
function unprojLL(px,py,...v){ const o=projLL(S.lon,S.lat,...v),a=projLL(S.lon+1,S.lat,...v),b=projLL(S.lon,S.lat+1,...v),
 ax=a[0]-o[0],ay=a[1]-o[1],bx=b[0]-o[0],by=b[1]-o[1],x=px-o[0],y=py-o[1],q=ax*by-ay*bx;
 return[S.lon+(x*by-y*bx)/q,S.lat+(y*ax-x*ay)/q]; }
function topoBounds(m,...v){ const p=[[m[0],m[1]],[m[0]+m[2],m[1]],[m[0],m[1]+m[3]],[m[0]+m[2],m[1]+m[3]]].map(q=>unprojLL(...q,...v)),x=p.map(q=>q[0]),y=p.map(q=>q[1]);
 return[Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)]; }
// The ground under a map as a picture, north up, a dot to a cell. The cells show, as on the unit: the
// data's own 9 arc-seconds close in, four times that from 30 NM on [I: photos of a unit at 10 and 30 NM,
// Fig 5-14 at 80]. It reaches past the map in steps, so it is only made again once the map has moved on.
function topoGrid(m,v,o,d=svt.db){ let n=d===svt.wide||m[3]/v[2]<28?0:2; while(d.step*60*2**n*v[2]<1.6&&n<7)n++;
 // The water alone (o.waterOnly) is not held to the ground's coarse cells:
 // it is painted from the finest level that still puts about a pixel to a
 // cell, so at 50 NM the coast is the data's own 9 arc-seconds (some 2 px)
 // under 36-arc-second ground blocks, not blocks of its own.
 if(o.waterOnly){n=0;while(d.step*60*2**n*v[2]<1&&n<7)n++;}
 const g=topoLevel(n,d),st=g.step,vb=topoBounds(m,...v),snap=(a,max,up)=>clamp((up?Math.ceil(a/32+.5):Math.floor(a/32-.5))*32,0,max);
 const x0=snap((vb[0]-d.west)/st,g.cols),x1=snap((vb[2]-d.west)/st,g.cols,1),y0=snap((d.north-vb[3])/st,g.rows),y1=snap((d.north-vb[1])/st,g.rows,1);
 return{d,g,st,x0,y0,w:x1-x0,h:y1-y0,o,key:[d===svt.wide,n,x0,y0,x1,y1,o.alt,!!o.water,!!o.waterOnly,!!o.lakes,!!o.bare].join()}; }
// o.water: paint the wet cells blue — the sea always, lakes and rivers only
// where RIVER/LAKE shows them [Table 5-1]. A cell half water is water.
// o.waterOnly: the water alone, transparent elsewhere, its alpha the wet
// fraction of the cell, to be smoothed over the ground picture.
// o.bare: no topography, so the dry cells are black [guide p. 148] and only
// the water shows. Without o.water (the Terrain page) nothing changes.
function topoPaint(t){ const{g,x0,y0,w,h,o}=t,px=new Uint8ClampedArray(w*h*4),lut=new Map(),mask=o.water&&(o.lakes?g.wet:g.sea),
 col=e=>{let c=lut.get(e);if(!c)lut.set(e,c=o.bare?[0,0,0]:o.alt==null?topoColor(e):terrainColor(e,o.alt));return c;};
 for(let y=0,i=0;y<h;y++)for(let x=0,j=(y0+y)*g.cols+x0;x<w;x++,i+=4,j++){
  if(o.waterOnly){px[i]=WATER_RGB[0];px[i+1]=WATER_RGB[1];px[i+2]=WATER_RGB[2];px[i+3]=mask?mask[j]:0;continue;}
  const c=mask&&mask[j]>=127?WATER_RGB:col(g.h[j]);px[i]=c[0];px[i+1]=c[1];px[i+2]=c[2];px[i+3]=255;}
 return px; }
const topoKept=[]; // the last few pictures: both screens' maps, at one range or another
function drawTopoPic(c,m,v,t,smooth){ if(t.w<1||t.h<1||typeof document==="undefined")return;
 let i=topoKept.findIndex(p=>p.key===t.key),p=topoKept[i];
 if(!p){ const cv=document.createElement("canvas");cv.width=t.w;cv.height=t.h;const x=cv.getContext&&cv.getContext("2d");if(!x||!x.createImageData)return;
  const im=x.createImageData(t.w,t.h);if(!im||!im.data)return;im.data.set(topoPaint(t));x.putImageData(im,0,0);p={key:t.key,cv}; }
 else topoKept.splice(i,1);
 topoKept.unshift(p);topoKept.length=Math.min(topoKept.length,8);
 const d=t.d,at=(x,y)=>projLL(d.west+x*t.st,d.north-y*t.st,...v),a=at(t.x0,t.y0),b=at(t.x0+t.w,t.y0),e=at(t.x0,t.y0+t.h);
 c.save();c.beginPath();c.rect(...m);c.clip();c.transform((b[0]-a[0])/t.w,(b[1]-a[1])/t.w,(e[0]-a[0])/t.h,(e[1]-a[1])/t.h,a[0],a[1]);
 c.imageSmoothingEnabled=!!smooth;if(smooth)c.imageSmoothingQuality="high";c.drawImage(p.cv,0,0);c.restore(); }
// What the picture paints, given shore outlines or none: with outlines
// from a host (the water tiles) the sea alone under them; with none, all
// the water; the bundled outlines do it alone (water false)
const topoWater=(shores,host,lakes)=>({water:!shores||host,lakes:shores?false:lakes});
function drawTopo(c,m,v,o,db=svt.db){
 if(!o.water){drawTopoPic(c,m,v,topoGrid(m,v,o,db));return;}
 // Ground in its coarse blocks, then the water over it at the wet mask's
 // own resolution, smoothed: the coast need not share the blocks.
 drawTopoPic(c,m,v,topoGrid(m,v,{...o,water:false},db));
 drawTopoPic(c,m,v,topoGrid(m,v,{water:true,waterOnly:true,lakes:o.lakes},db),true); }

// The water, with sharp shores over the cells. The sea and tidal water stay when lakes are off
function drawShores(c,m,v,lakes){ const vb=topoBounds(m,...v); c.fillStyle=WATER;
 for(const t of svt.shores||[]){ if(t.b[0]>vb[2]||t.b[2]<vb[0]||t.b[1]>vb[3]||t.b[3]<vb[1])continue;
  c.beginPath();for(const r of lakes?[...t.sea,...t.lakes]:t.sea)traceRing(c,r,...v,true);c.fill("evenodd"); if(v[2]<5){c.fill("evenodd");c.fill("evenodd");} } } // far out the squares overlap by less than a pixel, and their soft edges let the land through

// Is all of a map inside the fine data? Beyond it there are cells of 1.2 NM
function topoCovers(m,v){ const d=svt.db,b=topoBounds(m,...v); return b[0]>=d.west&&b[2]<=d.west+d.cols*d.step&&b[3]<=d.north&&b[1]>=d.north-d.rows*d.step; }

// --- TOPO SCALE [guide p. 151, Fig 5-16, measured] ---
// The highest and lowest ground on the map, as far as the data goes; null where there is none
let topoSpan={key:""};
function topoExtent(m,v){ if(!topoReady())return null; const key=[S.lat.toFixed(2),S.lon.toFixed(2),...m,...v.map(q=>Math.round((q||0)*100))].join(); if(key===topoSpan.key)return topoSpan.r;
 const vb=topoBounds(m,...v); let lo=1e9,hi=-1e9;
 for(const d of topoCovers(m,v)||!svt.wide?[svt.db]:[svt.wide,svt.db]){ const x0=Math.max(0,Math.ceil((vb[0]-d.west)/d.step-.5)),x1=Math.min(d.cols-1,(vb[2]-d.west)/d.step-.5),y0=Math.max(0,Math.ceil((d.north-vb[3])/d.step-.5)),y1=Math.min(d.rows-1,(d.north-vb[1])/d.step-.5);
  const o=projLL(d.west+.5*d.step,d.north-.5*d.step,...v),a=projLL(d.west+1.5*d.step,d.north-.5*d.step,...v),b=projLL(d.west+.5*d.step,d.north-1.5*d.step,...v),ax=a[0]-o[0],ay=a[1]-o[1],bx=b[0]-o[0],by=b[1]-o[1];
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const px=o[0]+x*ax+y*bx,py=o[1]+x*ay+y*by;if(px<m[0]||px>m[0]+m[2]||py<m[1]||py>m[1]+m[3])continue;const h=d.h[y*d.cols+x];if(h<lo)lo=h;if(h>hi)hi=h;} }
 topoSpan={key,r:hi<lo?null:[lo,hi]};return topoSpan.r; }
// How far down its scale an elevation is: 17 px a step
function topoScaleY(ft){ const n=TOPO_FT.length; let i=0;while(i<n&&ft>=TOPO_FT[i])i++; // steps at or under it
 const f=i===0?1+Math.max((ft+1000)/1000,-1):i===n?Math.min((ft-28000)/8000,1):(ft-TOPO_FT[i-1])/(TOPO_FT[i]-TOPO_FT[i-1]); return (n-i+1-f)*17; }
const TOPO_SCALE_W=98,TOPO_SCALE_H=260,topoScaleOn=()=>{const k=mapCfg();return k.topoScale&&S.mfd.page==="NAVMAP"&&S.mfd.layers.TOPO&&(RANGE_STEPS[S.mfd.rangeIdx]||20)<=k.topoRng;};
function drawTopoScale(c,x,y,m,v,ptr){ const r=topoExtent(m,v),g="#7F8287",k="#343838",num=(s,yy)=>txt(c,s,x+95,yy,17,C.cyn,"r");
 rect(c,x,y,98,TOPO_SCALE_H,k,g);txt(c,"ELEV",x+15,y+11,17,C.w);txt(c,"(FT)",x+57,y+12,14,C.w);LN(c,x+13,y+19.5,x+88,y+19.5,g,1);
 txt(c,"MAX",x+5,y+30,17,C.w);num(r?String(r[1]):"_____",y+30);txt(c,"MIN",x+5,y+46,17,C.w);num(r?String(r[0]):"_____",y+46);
 const X=x+4,Y=y+56,B=x+78;LN(c,x,y+54.5,x+98,y+54.5,C.w,1);
 TOPO_COL.forEach((q,i)=>rect(c,X,Y+(11-i)*17,69,17,`rgb(${q})`)); for(let i=1;i<12;i++)LN(c,X,Y+i*17-.5,X+69,Y+i*17-.5,"#26292B",1);
 LN(c,x+75.5,Y,x+75.5,Y+204,g,2);
 const own=topoReady()&&svtIn(S)&&!gpsLost()?svtGround(S):null,gnd=ptr?ptr.ft:own,sky=gnd==null?204:clamp(topoScaleY(gnd),0,204);
 rect(c,B,Y,19,sky,"#0050A3");rect(c,B,Y+sky,19,204-sky,"#6D4629"); // earth up to the ground at the pointer; without one, to the ground below the airplane [I]
 if(!failOn("adc"))rect(c,B,Y+clamp(topoScaleY(S.alt),1,203)-1.5,19,3,C.w);
 if(ptr&&ptr.ft!=null)poly(c,[[B,Y+sky],[B+9,Y+sky-6],[B+9,Y+sky-2.5],[B+18,Y+sky-2.5],[B+18,Y+sky+2.5],[B+9,Y+sky+2.5],[B+9,Y+sky+6]],C.w,C.blk,1);
 if(r){const a=Y+topoScaleY(r[1]),b=Y+topoScaleY(r[0]);LN(c,X+4.5,a,X+4.5,b,"#26292B",3);for(const q of[a,b])LN(c,X+3,q,X+14,q,"#26292B",3);}
 TOPO_FT.forEach((ft,i)=>{const yy=Y+(11-i)*17,s=ft/1000+"",w=ft?txtW(c,s,17):0,w2=txtW(c,"0",12),a=X+36-(w+w2)/2; // hundreds of feet, the last figure small
  if(!ft)halo(c,"Sea",X+36,yy,17,"c");else{halo(c,s,a,yy,17);halo(c,"0",a+w+1,yy-3,12);}}); }
function halo(c,s,x,y,px,al,col=C.w){ for(const[a,b]of[[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,1],[-1,1],[1,-1]])txt(c,s,x+a,y+b,px,"#1D2020",al);txt(c,s,x,y,px,col,al); }
globalThis.topoTest={topoColor,terrainColor,topoGrid,topoPaint,topoExtent,topoScaleY,unprojLL,projLL,topoScaleOn,mapSetupFields,svtShores,topoWater}; // for the harness
