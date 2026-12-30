/* Weather data link: how it looks on the maps [guide p. 290-321, ch. 6]. The data is in wx.js.
   Shapes and sizes are measured from the guide's figures. Its print is faded, so the colors are screen
   colors: those the unit's other symbols have, and Garmin's own for the same seven steps of radar and the
   AIRMETs (AXIS Pilot's Guide 190-03123-21, p. 6-9 and 6-29). Drawn here, no Garmin artwork. */
const WX_NOCOV="#5A4862",WX_DARK="#343939";
const WX_TOPS=["#123339","#1F393D","#263537","#272F30","#2B3436","#44636B","#5E7F8B","#6C8B96","#849CA6","#95A7AF","#ABB6BC","#B8BFC4","#BEC4C7","#C9CCCE","#D2D3D5"]; // every 5,000 ft from the ground; grays, as printed [guide Fig 6-14, 6-16]
const WX_ICE=["#00D0FF","#0090FF","#0050D0","#003090"],WX_TURB=["#D8F000","#FFD000","#FF7000","#FF1A1A"];
const WX_AIRMET={ICE:"#00C5CD",TURB:"#FFA54F",IFR:"#CD00CD",MTN:"#EE1289",WIND:"#00FF00"};
const WX_FRZ={2000:"#6080FF",4000:"#00B0FF",6000:"#98F5FF",8000:"#00D060",10000:"#C8E000",12000:"#FFFF00",14000:"#FFD700",16000:"#FFA030",18000:"#FF60A0",20000:"#B090E0"};
const WX_COLD="#0060FF",WX_WARM="#E0B040",WX_ORANGE="#FF8000";
// [product, softkey, name in Weather Setup, name in the legends]
const WX_PRODS=[["NEXRAD","NEXRAD","NEXRAD DATA","NEXRAD"],["ECHO TOP","ECHO TOP","ECHO TOP DATA","ECHO TOPS"],["CLD TOP","CLD TOP","CLOUD TOP DATA","CLOUD TOPS"],["LTNG","XM LTNG","LTNG DATA","LIGHTNING"],["CELL MOV","CELL MOV","CELL MOV DATA","CELL MOVEMENT"],
 ["SIG/AIR","SIG/AIR","SIG/AIR","SIGMET / AIRMET"],["METAR","METAR","METAR DATA","METAR"],["SFC","SFC","SFC DATA","FRONTS"],["FRZ LVL","FRZ LVL","FRZ LVL DATA","FREEZING LEVELS (FT)"],["WIND","WIND","WND ALF DATA","WINDS ALOFT"],
 ["COUNTY","COUNTY","COUNTY DATA","COUNTY WARNINGS"],["CYCLONE","CYCLONE","CYCLONE DATA","CYCLONE"],["ICNG","ICNG","ICNG DATA","ICING POTENTIAL"],["TURB","TURB","TURB DATA","TURBULENCE"],["AIREP","AIREPS","AIREP DATA","AIREPS"],["PIREP","PIREPS","PIREP DATA","PIREPS"]];
const WX_ALTS={WIND:["SFC",...[3,6,9,12,15,18,21,24,27,30,33,36,39,42].map(k=>k+"000")],ICNG:[1,3,6,9,12,15,18,21,24,27,30].map(k=>k+"000"),TURB:[21,24,27,30,33,36,39,42,45].map(k=>k+"000")},WX_TIMES=["CURRENT","12 HR","24 HR","36 HR","48 HR"];
const WX_ALT_KEYS={15:"WIND",17:"ICNG",18:"TURB"}; // the softkey levels that choose an altitude
const WX_SEL={SFC:"wxSfc",WIND:"wxWind",ICNG:"wxIcng",TURB:"wxTurb"}; // these are on by what is chosen, the others by a flag
const WX_FIRST={SFC:"CURRENT",WIND:"SFC",ICNG:"1000",TURB:"21000"};
const wxOn=k=>{const m=mfdSoftInit();return WX_SEL[k]?m[WX_SEL[k]]!=="OFF":!!m.wxProd[k];};
// What can't be shown together goes off [guide p. 299, 302, 304, 317, 318]
const WX_AGAINST={NEXRAD:["ECHO TOP","ICNG","TURB"],"ECHO TOP":["NEXRAD","CLD TOP","ICNG","TURB"],"CLD TOP":["ECHO TOP","ICNG","TURB"],ICNG:["NEXRAD","ECHO TOP","CLD TOP","TURB"],TURB:["NEXRAD","ECHO TOP","CLD TOP","ICNG"]};
function wxSet(k,on,val){ const m=mfdSoftInit(),s=WX_SEL[k]; if(s){if(val&&val!=="OFF")m.wxLast[k]=val;m[s]=on?m.wxLast[k]:"OFF";if(on)wxAskLevel(k);}else m.wxProd[k]=on; if(on)for(const o of WX_AGAINST[k]||[])wxSet(o,false); }
const wxKeyProd=lb=>{const p=WX_PRODS.find(p=>p[1]===lb);return p&&!WX_SEL[p[0]]?p[0]:null;};
// The products selected for a map, whether there is anything to show or not
function wxProducts(page=S.mfd.page){ const m=mfdSoftInit(),L=m.layers,c=mapCfg(),nm=RANGE_STEPS[m.rangeIdx]||20; if(page==="WX")return WX_PRODS.map(p=>p[0]).filter(k=>wxOn(k)&&nm<=(m.wxRng[k]??2000));
 if(page!=="NAVMAP"&&page!=="FPL")return[]; const out=[],see=S.declutterLevel<3; // NEXRAD, lightning and graphical METARs go at DCLTR-3 [guide Table 5-3]
 if(see&&L.NEXRAD&&nm<=c.nexradRng)out.push("NEXRAD",...L["CELL MOV"]?["CELL MOV"]:[]); if(see&&L["XM LTNG"]&&nm<=c.xmRng)out.push("LTNG"); if(see&&L.METAR)out.push("METAR"); return out; }
function wxInsetProducts(){ const L=S.pfd.insetLayers; if(L.TRAFFIC===2||S.declutterLevel>=3)return[]; return[...L.NEXRAD?["NEXRAD"]:[],...L["XM LTNG"]?["LTNG"]:[],...L.METAR?["METAR"]:[]]; }
const wxLive=prods=>prods.filter(k=>!wxExpired(k)),wxActiveProducts=()=>wxLive(wxProducts());
const wxLegendOn=()=>mfdSoftInit().wxLegend&&(S.mfd.page==="WX"||S.mfd.page==="NAVMAP");
const wxLegendOf=()=>{const P=wxProducts();return P.length||!mfdSoftInit().profile||S.mfd.page!=="NAVMAP"?P:["WIND"];}; // with PROFILE alone, its winds [guide p. 23, I]
function wxLegendKey(){ const m=mfdSoftInit(); m.wxLegend=!m.wxLegend;m.wxLegAt=0;m.wxInfo=null; }
// The knob goes through the text or the legends
function wxTurn(d){ const m=S.mfd; if(m.wxInfo)m.wxInfo.at=clamp(m.wxInfo.at+Math.sign(d),0,wxInfoMax()); else m.wxLegAt=clamp(m.wxLegAt+30*Math.sign(d),0,wxLegendMax()); }

// Nothing is known of the land past the map data: no sea is made up there
function wxNoData(c,x,y,w,h,v){ const g=(navMap().wide||navMap().meta).bbox,at=(lo,la)=>projLL(lo,la,...v),q=[at(g[0],g[3]),at(g[2],g[3]),at(g[2],g[1]),at(g[0],g[1])]; c.beginPath();c.rect(x,y,w,h);q.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fillStyle=c.strokeStyle=C.blk;c.fill("evenodd");c.lineWidth=2;c.stroke(); }

/* --- Coverage: under roads, borders and names --- */
const _wxPic=new Map(),wxRgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
let _wxLut=null;
function wxLut(prod){ _wxLut??={}; return _wxLut[prod]??=(()=>{const t=new Uint32Array(256),set=(i,h)=>{const[r,g,b]=wxRgb(h);t[i]=(255<<24|b<<16|g<<8|r)>>>0;}; if(prod==="NEXRAD")WX_RADAR.forEach((h,i)=>set(i+1,h)); else if(WX_LEVEL[prod])(prod==="ICNG"?WX_ICE:WX_TURB).forEach((h,i)=>{set(i+1,h);if(prod==="ICNG")set(i+9,h);}); else for(let k=1;k<100;k++)set(k,WX_TOPS[Math.min(14,Math.floor(k/5))]); set(WX_NC,WX_NOCOV);return t;})(); }
function wxPicture(prod,g){ let p=_wxPic.get(g); if(p)return p; if(typeof ImageData==="undefined")return null; const t=wxLut(prod),px=new Uint32Array(g.v.length); for(let i=0;i<px.length;i++)px[i]=t[g.v[i]];
 p=document.createElement("canvas");p.width=g.w;p.height=g.h;p.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(px.buffer),g.w,g.h),0,0); if(_wxPic.size>7)_wxPic.delete(_wxPic.keys().next().value); _wxPic.set(g,p);return p; }
// Large droplets, 8 and more in a cell of icing: magenta dots over its color [guide Fig 6-42 of the DA40's, 6-43]
const _wxDots=new WeakMap();
function wxDots(c){ let p=_wxDots.get(c); if(p===undefined){ p=null; if(c.createPattern&&typeof DOMMatrix!=="undefined"){const t=document.createElement("canvas");t.width=16;t.height=28;const x=t.getContext("2d");x.fillStyle=C.mag;x.fillRect(0,0,8,6);x.fillRect(8,14,8,6);p=c.createPattern(t,"repeat");p&&p.setTransform(new DOMMatrix([.25,0,0,.25,0,0]));} _wxDots.set(c,p); } return p; }
function wxSld(c,g,vb,k){ const x0=clamp(Math.floor((vb[0]-g.west)/g.dx),0,g.w),x1=clamp(Math.ceil((vb[2]-g.west)/g.dx),0,g.w),y0=clamp(Math.floor((g.north-vb[3])/g.dy),0,g.h),y1=clamp(Math.ceil((g.north-vb[1])/g.dy),0,g.h),fill=wxDots(c); if(!fill)return;
 c.save();c.transform(...k);c.beginPath(); for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){if(g.v[y*g.w+x]<8)continue;const a=x;while(x<x1&&g.v[y*g.w+x]>=8)x++;c.rect(a,y,x-a,1);} c.restore();c.fillStyle=fill;c.fill(); }
// The fine cells where they cover the map, else those of the whole country
const wxGridFor=(prod,vb)=>{const G=wxCells(prod);return G.find(g=>vb[0]>=g.west&&vb[2]<=g.west+g.w*g.dx&&vb[3]<=g.north&&vb[1]>=g.north-g.h*g.dy)||G[G.length-1];};
function drawWxCoverage(c,[mx,my,mw,mh],[cx,cy,scale,rot,px,py],prods){ const vb=viewBox(cx,cy,scale,mx,my,mw,mh,px,py);
 for(const prod of["CLD TOP","ECHO TOP","NEXRAD","ICNG","TURB"]){ if(!prods.includes(prod)||wxExpired(prod))continue; const g=WX_LEVEL[prod]?wxLiveRec(prod).g:wxGridFor(prod,vb),im=wxPicture(prod,g); if(!im)continue;
  const at=(x,y)=>projLL(g.west+x*g.dx,g.north-y*g.dy,cx,cy,scale,rot,px,py),o=at(0,0),r=at(g.w,0),d=at(0,g.h); // the map is linear in both, so three corners do
  if(prod==="NEXRAD"||prod==="ECHO TOP"){c.fillStyle=WX_NOCOV;c.beginPath();c.rect(mx-2,my-2,mw+4,mh+4);const e=at(g.w,g.h);c.moveTo(...o);c.lineTo(...d);c.lineTo(...e);c.lineTo(...r);c.closePath();c.fill("evenodd");c.strokeStyle=WX_NOCOV;c.lineWidth=2;c.stroke();} // beyond the cells: no coverage
  const k=[(r[0]-o[0])/g.w,(r[1]-o[1])/g.w,(d[0]-o[0])/g.h,(d[1]-o[1])/g.h,o[0],o[1]]; c.save();c.beginPath();c.rect(mx,my,mw,mh);c.clip();c.save();c.imageSmoothingEnabled=false;c.transform(...k);c.drawImage(im,0,0);c.restore();if(prod==="ICNG")wxSld(c,g,vb,k);c.restore(); } }

/* --- Symbols --- */
const wxPath=(c,pts)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));};
function wxPlus(c,x,y,r=4){ rect(c,x-r-1,y-1.5,2*r+2,3,C.blk);rect(c,x-1.5,y-r-1,3,2*r+2,C.blk);rect(c,x-r,y-.5,2*r,1.5,C.yel);rect(c,x-.5,y-r,1.5,2*r,C.yel); }
function wxCellSym(c,x,y,dir,kt,min=60,scale=0){ const a=dir*Math.PI/180,L=clamp(kt*scale*min/240,15,40),u=Math.sin(a),v=-Math.cos(a),X=x+u*L,Y=y+v*L; for(const[k,w]of[[C.blk,4],[WX_ORANGE,2]])LN(c,x,y,X,Y,k,w);
 poly(c,[[X+u*5,Y+v*5],[X-v*4.5-u*3,Y+u*4.5-v*3],[X+v*4.5-u*3,Y-u*4.5-v*3]],WX_ORANGE,C.blk,1);rect(c,x-4.5,y-4.5,9,9,"#FFF0D8",WX_ORANGE,2); }
// The point at the airport's side, its line towards it [guide Fig 6-25, 6-80]
function drawWptFlag(c,x,y,cat){ LN(c,x-34,y-1,x-10,y-1,C.blk,3);LN(c,x-34,y-2,x-10,y-2,"#A0A4A6",1);poly(c,[[x-34,y-2],[x-23,y-2],[x-28.5,y+15]],WX_CAT_COL[cat]||WX_CAT_COL.UNKNOWN,C.blk,1); }
function wxSquare(c,x,y,col){ rect(c,x-4.5,y-4.5,9,9,C.blk);rect(c,x-4,y-4,8,8,col,"#D0D4D8",1.5); }
// The staff points to where the wind is from; 5 a half feather, 10 a feather, 50 a flag [guide Fig 6-33]
function drawWindBarb(c,x,y,dir,kt,L=24){ const a=dir*Math.PI/180,u=Math.sin(a),v=-Math.cos(a); let n=Math.round(kt/5)*5; const ink=(col,w)=>{ c.fillStyle=col;c.beginPath();c.arc(x,y,w>2?4:3,0,7);c.fill(); if(!n)return;
  LN(c,x,y,x+u*L,y+v*L,col,w); let r=n,d=L; const f=(l,flag)=>{const p=[x+u*d,y+v*d],q=[p[0]-v*l+u*l*.35,p[1]+u*l+v*l*.35]; if(flag){poly(c,[p,q,[x+u*(d-6),y+v*(d-6)]],col);d-=7.5;}else{LN(c,...p,...q,col,w);d-=4.5;}};
  while(r>=50){f(10,true);r-=50;} while(r>=10){f(10);r-=10;} if(r>=5){if(n===5)d-=4;f(5.5);} };
 ink(C.blk,4);ink(C.w,2); }
function wxCloudSym(c,x,y,k=1){ const b=(col,dx,dy,r)=>{c.fillStyle=col;c.beginPath();for(const[u,v,q]of[[-8,1,4.5],[-2,-3,6],[5,-1,5],[10,2,3.5],[1,2,5]]){c.moveTo(x+(u+dx)*k+q*k*r,y+(v+dy)*k);c.arc(x+(u+dx)*k,y+(v+dy)*k,q*k*r,0,7);}c.fill();}; b("#8090D0",0,1.5,1.05);b("#FFFFFF",0,0,.95); }
const wxBolt=(c,x,y,k,col=C.yel)=>poly(c,[[2,-5],[-4,1],[-1,1],[-3,6],[4,-1],[1,-1]].map(([a,b])=>[x+a*k,y+b*k]),col);
const WX_SKY={
 SUNNY(c,x,y){ for(let i=0;i<8;i++){const a=i*Math.PI/4,s=Math.sin(a),o=-Math.cos(a);poly(c,[[x+s*16,y+o*16],[x+s*11-o*3,y+o*11+s*3],[x+s*11+o*3,y+o*11-s*3]],"#FFA500");} c.fillStyle="#FFD000";c.beginPath();c.arc(x,y,11,0,7);c.fill();c.strokeStyle="#FF9000";c.lineWidth=1;c.stroke(); },
 PART(c,x,y){ WX_SKY.SUNNY(c,x,y-3);wxCloudSym(c,x,y+6); }, CLOUDY(c,x,y){ wxCloudSym(c,x,y,1.15); },
 TSTORM(c,x,y){ wxCloudSym(c,x,y-5,1.1);for(const[d,k]of[[-10,1],[0,1.4],[10,1]])wxBolt(c,x+d,y+9,k); },
 RAIN(c,x,y){ for(const[d,e]of[[-8,8],[0,-9],[9,3]]){c.fillStyle="#3090FF";c.beginPath();c.moveTo(x+d+4,y+e-7);c.lineTo(x+d+3.5,y+e+1);c.arc(x+d,y+e+1,3.5,0,Math.PI);c.closePath();c.fill();} for(const[d,e]of[[-14,-6],[8,-10],[-14,5],[4,15]])LN(c,x+d,y+e,x+d+6,y+e-7,"#98F5FF",1); },
 SNOW(c,x,y){ for(let i=0;i<3;i++){const a=i*Math.PI/3,s=Math.sin(a)*14,o=Math.cos(a)*14;LN(c,x-s,y-o,x+s,y+o,C.w,2.5);for(const q of[-1,1])for(const e of[-.6,.6])LN(c,x+q*s*.6,y+q*o*.6,x+q*Math.sin(a+e)*13,y+q*Math.cos(a+e)*13,C.w,2);} },
 WINDY(c,x,y){ for(const[e,l]of[[-12,27],[-4,20],[4,27],[12,20]]){c.strokeStyle="#D8FFFF";c.lineWidth=1.3;c.beginPath();c.moveTo(x-15,y+e+3);c.lineTo(x-15+l,y+e+3);c.arc(x-15+l,y+e,3,Math.PI/2,-Math.PI*.9,true);c.stroke();} },
 FOG(c,x,y){ for(const e of[-14,-11,11,14])LN(c,x-15,y+e,x+15,y+e,"#A0B0F0",1);txt(c,"FOG",x,y,17,"#A0B0F0","c"); },
 HAZE(c,x,y){ for(let k=-2;k<3;k++){c.strokeStyle=k%2?"#60C0FF":"#7090FF";c.lineWidth=1.2;c.beginPath();for(let i=0;i<=32;i+=2){const q=[x-16+i,y+k*5-Math.max(0,Math.sin(i/32*4*Math.PI))*2.5];i?c.lineTo(...q):c.moveTo(...q);}c.stroke();} } };
const wxDisc=(c,x,y,col)=>{c.beginPath();c.arc(x,y,16,0,7);c.fillStyle=col;c.fill();c.strokeStyle=C.w;c.lineWidth=2.5;c.stroke();};
const WX_COUNTY={
 TSTORM(c,x,y){ wxDisc(c,x,y,"#FFE000");c.fillStyle=C.blk;c.beginPath();for(const[u,v,r]of[[-6,-4,4],[0,-6,5],[6,-4,4],[0,-3,4]]){c.moveTo(x+u+r,y+v);c.arc(x+u,y+v,r,0,7);}c.fill();wxBolt(c,x,y+7,1.2,C.blk); },
 TORNADO(c,x,y){ wxDisc(c,x,y,"#FFA030");poly(c,[[-9,-9],[9,-10],[7,-3],[3,1],[3,5],[0,11],[-2,5],[0,3],[-5,-1]].map(([a,b])=>[x+a,y+b]),C.blk,C.w,1);LN(c,x-6,y-5,x+4,y-6,C.w,1);LN(c,x-3,y-1,x+3,y-2,C.w,1); },
 FLOOD(c,x,y){ wxDisc(c,x,y,"#00B0FF");for(const e of[-6,0,6])for(const[col,w]of[[C.w,5],[C.blk,2.5]]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();for(let i=0;i<=20;i++){const q=[x-10+i,y+e-Math.sin(i/20*6*Math.PI)*1.5];i?c.lineTo(...q):c.moveTo(...q);}c.stroke();} } };
function wxCycloneSym(c,x,y,k=1){ c.save();c.translate(x,y);c.scale(k,k); for(const s of[1,-1]){c.save();c.scale(s,s);c.beginPath();c.moveTo(5,-15);c.quadraticCurveTo(-9,-13,-8,0);c.lineTo(0,-6);c.quadraticCurveTo(-1,-11,5,-15);c.fillStyle="#FFA050";c.fill();c.strokeStyle=C.blk;c.lineWidth=1;c.stroke();c.restore();} c.beginPath();c.arc(0,0,8,0,7);c.fillStyle="#FF7800";c.fill();c.strokeStyle="#B04000";c.stroke();c.restore(); }
const wxDiamond=(c,x,y,col)=>{const d=[[x,y-7],[x+7,y],[x,y+7],[x-7,y]];poly(c,d,C.blk,C.blk,4);poly(c,d,null,col,1.6);LN(c,x-3,y-3,x+3,y+3,col,1.2);LN(c,x-3,y+3,x+3,y-3,col,1.2);};
// H and L with a light and a dark side [guide Fig 6-30]
function wxPressure(c,k,x,y,mb){ const F=k==="H"?[["#A0E8FF",-1.5],["#3090E0",1.5],["#60C0FF",0]]:[["#FFD0A0",-1.5],["#D06000",1.5],["#FFA030",0]],B=k==="H"?[[-10,-15,6,30],[4,-15,6,30],[-5,-3,10,6]]:[[-9,-15,6,30],[-9,9,18,6]]; for(const[u,v,w,h]of B)rect(c,x+u-2.5,y+v-1,w+5,h+2,C.blk); for(const[col,d]of F)for(const[u,v,w,h]of B)rect(c,x+u+d,y+v,w,h,col); if(mb)halo(c,String(mb),x,y+25,14,"c"); }
// A front: its marks along it, 40 px apart, on the side it moves to [guide Fig 6-31; warm fronts red, as on weather charts: the guide prints them gold]
function wxFront(c,kind,pts){ if(kind==="TROF"){c.setLineDash([31,9]);wxPath(c,pts);c.strokeStyle=C.blk;c.lineWidth=4;c.stroke();wxPath(c,pts);c.strokeStyle=C.yel;c.lineWidth=2;c.stroke();c.setLineDash([]);return;}
 const len=[0];for(let i=1;i<pts.length;i++)len.push(len[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1])); const all=len[len.length-1]; if(!(all>4))return; let j=1; const at=d=>{while(j<len.length-1&&d>len[j])j++;while(j>1&&d<len[j-1])j--;const f=(d-len[j-1])/(len[j]-len[j-1]||1);return[pts[j-1][0]+(pts[j][0]-pts[j-1][0])*f,pts[j-1][1]+(pts[j][1]-pts[j-1][1])*f];};
 const N=Math.max(1,Math.round(all/41)),st=all/N; for(let n=0;n<N&&n<400;n++){ const warm=kind==="WARM"||kind!=="COLD"&&n%2,col=warm?WX_WARM:WX_COLD,L=[at(n*st)];for(let i=1;i<len.length-1;i++)if(len[i]>n*st&&len[i]<(n+1)*st)L.push(pts[i]);L.push(at((n+1)*st));wxPath(c,L);c.strokeStyle=col;c.lineWidth=2.5;c.stroke();
  const a=at((n+.5)*st-10),b=at((n+.5)*st+10),x=(a[0]+b[0])/2,y=(a[1]+b[1])/2,h=Math.atan2(b[1]-a[1],b[0]-a[0])+(kind==="STNRY"&&warm?Math.PI:0); c.save();c.translate(x,y);c.rotate(h);c.fillStyle=col;c.beginPath();if(warm)c.arc(0,0,10,Math.PI,0);else{c.moveTo(-10,0);c.lineTo(0,-10);c.lineTo(10,0);}c.closePath();c.fill();c.restore(); } }

/* --- Everything over the map, under the airplane --- */
const wxAlt=k=>{const v=mfdSoftInit()[WX_SEL[k]];return v==="SFC"?0:+v||0;};
// The two kinds of line of SIGMETs and AIRMETs [guide Fig 6-24]
function wxAreaLine(c,s,pts){ const sig=s.kind==="SIGMET"; wxPath(c,pts);c.closePath();c.setLineDash(sig?[5,4]:[4,4,4,4,2,6,2,6]);c.strokeStyle=sig?C.yel:WX_AIRMET[s.hz]||C.yel;c.lineWidth=sig?2:4;c.stroke();c.setLineDash([]); }
const wxLocal=s=>s.kind==="SIGMET"&&s.poly.every(p=>distNm({lat:p[0],lon:p[1]},{lat:s.poly[0][0],lon:s.poly[0][1]})<30); // how small is "localized" is [I]
function drawWxOverlay(c,cx,cy,scale,rot,clip,prods,picked){ const on=wxLive(prods),has=k=>on.includes(k),P=(la,lo)=>proj({lat:la,lon:lo},cx,cy,scale,rot),IN=(q,k=20)=>q[0]>clip[0]-k&&q[0]<clip[0]+clip[2]+k&&q[1]>clip[1]-k&&q[1]<clip[1]+clip[3]+k,line=l=>l.map(q=>P(q[0],q[1])),m=mfdSoftInit(),nm=clip[3]/scale;
 const seen=l=>l.some(q=>q[0]>clip[0])&&l.some(q=>q[0]<clip[0]+clip[2])&&l.some(q=>q[1]>clip[1])&&l.some(q=>q[1]<clip[1]+clip[3]),taken=[],room=(q,r)=>{if(taken.some(t=>Math.abs(t[0]-q[0])<r&&Math.abs(t[1]-q[1])<r))return false;taken.push(q);return true;};
 if(has("SIG/AIR"))for(const s of [...WX.sigair].sort((a,b)=>(a.kind==="SIGMET")-(b.kind==="SIGMET"))){ const l=line(s.poly);if(!seen(l))continue;if(wxLocal(s))wxDiamond(c,l.reduce((t,q)=>t+q[0],0)/l.length,l.reduce((t,q)=>t+q[1],0)/l.length,C.yel);else wxAreaLine(c,s,l); }
 if(has("FRZ LVL")){ const G=WX.frz,k=G.length>1&&nm>300?1:0; for(const f of G[k]||[]){ const l=line(f.pts);if(!seen(l))continue;inkLine(c,WX_FRZ[f.ft]||C.w,2,()=>l.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q))); } for(const f of G[k]||[]){const l=line(f.pts);let d=90;for(let i=1;i<l.length;i++){d+=Math.hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]);if(d>230&&IN(l[i],-20)&&room(l[i],46)){smallHalo(c,f.ft+"FT",l[i][0],l[i][1]);d=0;}}} }
 if(has("SFC")){ const cur=m.wxSfc==="CURRENT"; for(const f of(cur?WX.sfc:WX.sfcFcst[m.wxSfc])||[]){ const l=line(f.pts); if(f.kind==="H"||f.kind==="L"){if(IN(l[0]))wxPressure(c,f.kind,...l[0],nm<=1000&&f.mb);}else if(seen(l))wxFront(c,f.kind,l); }
  if(!wxExpired("CITY"))for(const q of WX.city){ const a=P(q.lat,q.lon),day=wxCityDay(q,cur?0:parseInt(m.wxSfc));if(!day||!IN(a,-10)||!room(a,56))continue;WX_SKY[day[0]](c,a[0],a[1]+18);halo(c,day[1]+"/"+day[2]+"F",a[0]+20,a[1]+20,14,"l"); } }
 if(has("CYCLONE"))for(const s of WX.cyclones){ const l=line(s.track),box=(lines,x,y)=>{const w=Math.max(...lines.map(t=>txtW(c,t,14)))+6;rect(c,x,y,w,15*lines.length+3,WX_ORANGE);lines.forEach((t,i)=>txt(c,t,x+3,y+9+15*i,14,C.blk));};
  c.setLineDash([5,6]);wxPath(c,l);c.strokeStyle="#FFB0A0";c.lineWidth=1.5;c.stroke();c.setLineDash([]); l.slice(1).forEach((q,i)=>{if(!IN(q))return;rect(c,q[0]-2,q[1]-2,4,4,WX_ORANGE);if(s.times[i+1]&&room(q,24))box([s.times[i+1]],q[0]+3,q[1]+3);}); if(IN(l[0])){wxCycloneSym(c,...l[0]);box([s.name,...s.when?[s.when]:[]],l[0][0]+14,l[0][1]-12);} }
 if(has("WIND")){ const n=Math.ceil(56/scale/60*4)/4,vb=viewBox(cx,cy,scale,...clip,m.panX,m.panY),dl=Math.max(n,.25),W=WX.wind[1],ft=wxAlt("WIND"); if(!W)for(const p of WX.windGrid)barb(p.lat,p.lon); else for(let la=Math.ceil(vb[1]/dl)*dl;la<vb[3];la+=dl)for(let lo=Math.ceil(vb[0]/(dl*1.3))*dl*1.3;lo<vb[2];lo+=dl*1.3)barb(la,lo);
  function barb(la,lo){ const q=P(la,lo),w=IN(q,10)&&windAloft(la,lo,ft);if(w)drawWindBarb(c,...q,w.dir-rot,w.kt); } }
 if(has("LTNG"))for(const p of WX.ltng){const q=P(p.lat,p.lon);if(IN(q))wxPlus(c,...q);}
 if(has("CELL MOV"))for(const s of WX.cells){const q=P(s.lat,s.lon);if(IN(q))wxCellSym(c,...q,s.dir-rot,s.kt,15,scale);}
 if(has("COUNTY"))for(const s of WX.county){const q=P(s.lat,s.lon);if(IN(q))WX_COUNTY[s.kind](c,...q);}
 if(has("AIREP"))for(const s of WX.aireps){const q=P(s.lat,s.lon);if(IN(q))wxSquare(c,...q,"#00D000");}
 if(has("PIREP"))for(const s of WX.pireps){const q=P(s.lat,s.lon);if(IN(q))wxSquare(c,...q,s.urgent?"#FFE000":"#0060FF");}
 if(has("METAR"))for(const w of WPTS){const id=w.id,m=wxMetar(id);if(w.kind!=="APT"||!m||!mapItemVisible(mapSymbolItem(w),nm)&&!S.fpl.includes(id))continue;const q=P(w.lat,w.lon);if(IN(q,0))drawWptFlag(c,...q,m.cat);}
 if(picked&&picked.lat!=null){const q=P(picked.lat,picked.lon);inkLine(c,C.w,2,()=>c.arc(...q,11,0,7));} }
function smallHalo(c,s,x,y){ const n=s.slice(0,-2),w=txtW(c,n,14),u=txtW(c,"FT",12),l=x-(w+u)/2;halo(c,n,l,y,14,"l");halo(c,"FT",l+w,y+1,12,"l"); }

/* --- What the pointer is on [guide p. 303, 305, 308, 315, 319] --- */
function wxPick(at,prods,nm){ const on=wxLive(prods),R=11*nm/686,near=(l,r=R)=>{let b=null,d=r;for(const s of l){const e=distNm(at,s);if(e<d){d=e;b=s;}}return b;},has=k=>on.includes(k);
 for(const[k,l]of[["PIREP",WX.pireps],["AIREP",WX.aireps]])if(has(k)){const s=near(l);if(s){const a=Math.floor((Date.now()-s.at)/6e4);return{kind:k,item:s,lat:s.lat,lon:s.lon,lines:[k+" - Alt: "+(s.fl==null?"_____":s.fl)+"FT - Age: "+two(Math.floor(a/60))+":"+two(a%60),'(Press "ENT" for more information)']};}}
 if(has("COUNTY")){const s=near(WX.county,R*1.5);if(s)return{lat:s.lat,lon:s.lon,lines:["COUNTY WARNING",{TSTORM:"SEVERE T-STORM",TORNADO:"TORNADO",FLOOD:"FLOOD"}[s.kind]+" IN "+s.where]};}
 if(has("SIG/AIR")){const l=WX.sigair.filter(s=>ringContains(s.poly.flatMap(p=>[p[1],p[0]]),at.lat,at.lon));if(l.length){const s=l[0];return{kind:"SIG",item:l,lines:[s.kind==="SIGMET"?"SIGMET":"AIRMET - "+{ICE:"ICING",TURB:"TURBULENCE",IFR:"IFR",MTN:"MTN OBSCR",WIND:"SURFACE WINDS"}[s.hz],'(Press "ENT" for more information)']};}}
 for(const[k,n]of[["ECHO TOP","ECHO TOP"],["CLD TOP","CLOUD TOP"]])if(has(k)){const v=wxCellAt(k,at);if(v&&v!==WX_NC)return{lines:[n+": "+(v>=70?"70000":Math.floor(v/5)*5000)+" FT"]};}
 return null; }
const wxPicked=()=>S.mfd.page==="WX"&&ptrOn()?wxPick(ptrSpot().at,wxProducts("WX"),RANGE_STEPS[S.mfd.rangeIdx])||(ptrMetar()?{lines:['Press "ENT" to view METAR',"and TAF textual information"]}:null):null;
// ENT on one opens it in the INFORMATION window [guide Fig 6-22, 6-46]
function wxInfoOpen(){ const p=wxPicked(); if(!p||!p.kind)return false; S.mfd.wxInfo={kind:p.kind,item:p.item,at:0};return true; }
// A report's turbulence and icing in words [guide Fig 6-89]
const WX_SAY={NEG:"NONE",SMTH:"SMOOTH",TRC:"TRACE",TRACE:"TRACE",LGT:"LIGHT",LT:"LIGHT",MOD:"MODERATE",SEV:"SEVERE",SVR:"SEVERE",HVY:"HEAVY",EXTRM:"EXTREME",EXTM:"EXTREME",CHOP:"CHOP",CAT:"CLEAR AIR",RIME:"RIME",CLR:"CLEAR",CLEAR:"CLEAR",MXD:"MIXED",MX:"MIXED",INTMT:"INTERMITTENT",OCNL:"OCCASIONAL",CONT:"CONTINUOUS"};
const wxSay=s=>s.toUpperCase().split(/[\s-]+/).filter(Boolean).map(w=>WX_SAY[w]||w).join(" ");
function wxInfoLines(){ const{kind,item}=S.mfd.wxInfo; if(kind==="SIG")return item.flatMap((s,i)=>[...i?[""]:[],...s.kind==="SIGMET"?["SIGMET"]:["AIRMET"],...wrapLines((s.text||s.id||"").replace(/\s+/g," ").toUpperCase(),25)]);
 if(kind==="AIREP"){const t=new Date(item.at).toISOString();return["TIME: "+t.slice(11,16)+"UTC","ALTITUDE: "+(item.fl==null?"_____":item.fl)+"FT","AIRCRAFT: "+(item.aircraft||"UNKNOWN"),"","ORIGINAL AIREP TEXT:",...wrapLines(item.report||"",25)];}
 const raw=item.report||"",f=k=>(new RegExp("/"+k+"\\s*([^/]*)").exec(raw)||[])[1]?.trim(),tm=f("TM"),ta=/^(M|-)?(\d+)/.exec(f("TA")||""); return[...tm?["TIME: "+tm.slice(0,2)+":"+tm.slice(2,4)+"UTC"]:[],"ALTITUDE: "+(item.fl==null?"_____":item.fl)+"FT",...ta?["TEMPERATURE: "+(ta[1]?"-":"")+ +ta[2]+"°C"]:[],"AIRCRAFT: "+(item.aircraft||"UNKNOWN"),...f("TB")?wrapLines("TURB: "+wxSay(f("TB")),25):[],...f("IC")?wrapLines("ICING: "+wxSay(f("IC")),25):[],...f("SK")?wrapLines("SKY: "+f("SK"),25):[],...f("RM")?wrapLines("REMARKS: "+f("RM"),25):[],"","ORIGINAL PIREP TEXT:",...raw.split(/\s*(?=\/[A-Z]{2}\b)/).flatMap(l=>wrapLines(l.trim(),25))]; }
const wxInfoMax=()=>Math.max(0,wxInfoLines().length-(S.mfd.wxInfo.kind==="SIG"?29:21));
function drawWxInfo(c){ const I=S.mfd.wxInfo,L=wxInfoLines(),sig=I.kind==="SIG"; c.save();c.translate(728,56);raised(c,0,0,296,686);txt(c,"INFORMATION",148,20,14,C.w,"c"); let y=48;
 if(!sig){setupBox(c,18,45,262,62,"LOCATION");posText(I.item).forEach((s,i)=>txt(c,s,25,66+19*i,17,C.cyn));setupBox(c,18,129,262,45,"AGE");const a=Math.floor((Date.now()-I.item.at)/6e4);txt(c,two(Math.floor(a/60))+":"+two(a%60),25,152,17,C.cyn);y=193;}
 const n=sig?29:21,h=19*n+16;setupBox(c,18,y,262,h,sig?"SIGMET / AIRMET":I.kind+"S");I.at=clamp(I.at,0,wxInfoMax()); L.slice(I.at,I.at+n).forEach((s,i)=>{const Y=y+22+19*i,lit=sig&&!i;if(lit)rect(c,22,Y-9.5,244,19,C.cyn);const m=/^((?:TIME|ALTITUDE|TEMPERATURE): .*?)(UTC|FT|C)$/.exec(s);txt(c,m?m[1]:s,25,Y,17,lit?C.blk:C.cyn);if(m)txt(c,m[2],25+txtW(c,m[1],17),Y+1.5,14,C.cyn);});
 winScroll(c,y+14,y+h-10,I.at,n,L.length,274);txt(c,'Press the "ENT" key to return',148,632,14,C.w,"c");txt(c,"to the base page",148,657,14,C.w,"c");c.restore(); }

/* --- The boxes at the upper right: each product's icon and age [guide Fig 6-2] --- */
const WX_ICONS={
 NEXRAD(c,x,y){ const b=(k,col)=>poly(c,[[1,4],[5,0],[13,0],[16,4],[19,11],[17,18],[12,17],[7,14],[3,12]].map(([a,o])=>[x+10+(a-10)*k,y+9+(o-9)*k]),col);b(1,"#00DB00");b(.76,C.yel);b(.38,"#FF1A1A"); },
 "ECHO TOP"(c,x,y){ wxCloudSym(c,x+9,y+9,.75);LN(c,x+1,y+1,x+19,y+1,C.w,1.5); }, "CLD TOP"(c,x,y){ wxCloudSym(c,x+9,y+9,.8); },
 LTNG(c,x,y){ for(const[a,b]of[[4,4],[15,7],[8,14]])wxPlus(c,x+a,y+b,4); }, "CELL MOV"(c,x,y){ wxCellSym(c,x+5,y+14,45,0); },
 METAR(c,x,y){ LN(c,x,y+1,x+20,y+1,"#C0D8D8",2);poly(c,[[x,y+2],[x+9,y+2],[x+4.5,y+16]],C.w,"#60A0A0",1); },
 SFC(c,x,y){ LN(c,x+1,y,x+19,y+18,WX_WARM,2);poly(c,[[x+3,y],[x+12,y],[x+12,y+9]],WX_COLD);c.fillStyle="#FFF0C0";c.beginPath();c.arc(x+13,y+13.5,4.5,Math.PI/4,Math.PI*1.25);c.fill(); },
 CITY(c,x,y){ c.fillStyle="#FFC800";c.beginPath();c.arc(x+9,y+7,6.5,0,7);c.fill();for(const[a,b,w,h]of[[5,10,4,8],[10,5,5,13],[16,9,4,9]])rect(c,x+a,y+b,w,h,C.w,C.blk,.7); },
 "FRZ LVL"(c,x,y){ for(let i=0;i<3;i++){const a=i*Math.PI/3,s=Math.sin(a)*9,o=Math.cos(a)*9;LN(c,x+9-s,y+9-o,x+9+s,y+9+o,"#D080FF",2.5);for(const q of[-1,1])for(const e of[-.5,.5])LN(c,x+9+q*s*.55,y+9+q*o*.55,x+9+q*Math.sin(a+e)*9,y+9+q*Math.cos(a+e)*9,"#D080FF",1.8);} },
 WIND(c,x,y){ drawWindBarb(c,x+4,y+16,45,20,19); },
 COUNTY(c,x,y){ for(const[a,b,col]of[[5,5,C.yel],[15,5,"#FFA500"],[10,13,"#00B0FF"]]){c.fillStyle=col;c.beginPath();c.arc(x+a,y+b,4,0,7);c.fill();} },
 CYCLONE(c,x,y){ wxCycloneSym(c,x+9,y+9,.6); }, ICNG(c,x,y){ for(let r=0;r<5;r++)for(let k=0;k<5;k++)rect(c,x+k*4+(r%2)*2,y+r*3.5,2,1.5,C.mag); },
 TURB(c,x,y){ for(const d of[0,5]){c.strokeStyle=C.yel;c.lineWidth=1.5;wxPath(c,[[x,y+12+d],[x+4,y+12+d],[x+9,y+2+d],[x+14,y+12+d],[x+18,y+12+d]]);c.stroke();} },
 AIREP(c,x,y){ wxSquare(c,x+9,y+8,"#00D000"); }, PIREP(c,x,y){ wxSquare(c,x+6,y+6,"#0060FF");wxSquare(c,x+12,y+12,"#FFE000"); } };
// "8m", yellow past half of its life; dashes once expired, N/A when it isn't received [guide p. 291-292]
function wxAgeText(k,cn){ if(wxNA(k)||cn&&WX.live[k]&&!WX.live[k].cn)return["N/A",C.w]; const a=wxAgeMin(k,cn),x=WX_EXPIRY[k]; return a>=x?["--m",C.w]:[Math.floor(a)+"m",a>x/2?C.yel:C.w]; }
const WX_BOX_W=97;
function wxAgeRows(k){ const one=(l,p=k,cn)=>[l,...wxAgeText(p,cn)]; return ["NEXRAD","METAR","WIND"].includes(k)?[one("US"),one("CN",k,true)]:k==="SIG/AIR"?[one("SIGMET"),one("AIRMET")]:k==="SFC"?[one(""),one("","CITY")]:[one("")]; }
function drawWxAges(c,prods,x,y){ if(!prods.length)return; const m=mfdSoftInit(),l=x-WX_BOX_W; {const g=[["#606666",10],["#A8B0B0",8],["#D8DEDE",4],["#FFFFFF",2]];for(const[col,h]of g)rect(c,l,y+5-h/2,WX_BOX_W,h,col);} y+=11;
 for(const k of prods){ const R=wxAgeRows(k),cap=k==="SFC"?m.wxSfc:WX_SEL[k]&&(m[WX_SEL[k]]==="SFC"?"SURFACE":m[WX_SEL[k]]+"FT"),h=9+15*R.length+(cap?17:0); mapBox(c,l,y,WX_BOX_W-1,h);
  if(k==="SFC"){WX_ICONS.SFC(c,l+4,y+2);c.save();c.translate(l+5,y+19);c.scale(.85,.85);WX_ICONS.CITY(c,0,0);c.restore();}else if(WX_ICONS[k])WX_ICONS[k](c,l+5,y+3);
  R.forEach(([s,a,col],i)=>{const Y=y+12.5+15*i;if(s)txt(c,s,l+(k==="SIG/AIR"?4:25),Y+(k==="SIG/AIR"?0:.5),14,C.w);const u=/^(.*)(m)$/.exec(a);if(u){txt(c,"m",x-6,Y+1,14,col,"r");txt(c,u[1],x-6-txtW(c,"m",14),Y,17,col,"r");}else txt(c,a,x-6,Y,17,col,"r");});
  if(cap){const u=/^(\d+)FT$/.exec(cap),Y=y+h-10;if(u){const w=txtW(c,u[1],17)+txtW(c,"FT",14),X=l+(WX_BOX_W-w)/2;txt(c,u[1],X,Y,17,C.cyn);txt(c,"FT",X+txtW(c,u[1],17),Y+1.5,14,C.cyn);}else txt(c,cap,l+WX_BOX_W/2,Y,17,C.cyn,"c");}
  y+=h+1; } return y; }

/* --- Weather Legends window [guide Fig 6-6]: of the products shown --- */
const WX_LEGENDS={
 NEXRAD:[243,(c,y)=>{ [["DBZ",22,"l"],["RAIN",117,"c"],["MIXED",179,"c"],["SNOW",241,"c"]].forEach(([s,x,a])=>txt(c,s,x,y+10,14,C.w,a));for(let i=0;i<7;i++){const Y=y+24+24*i;txt(c,">"+WX_DBZ_LVL[6-i],22,Y+12,14,C.w);for(let k=0;k<3;k++)rect(c,88+62*k,Y,59,24,WX_RADAR[k*7+6-i]);}txt(c,"NO COVERAGE",22,y+216,14,C.w);rect(c,212,y+204,59,24,WX_NOCOV); }],
 "ECHO TOP":[180,(c,y)=>{ wxTopLegend(c,y,"5000 FT");txt(c,"GROUND",22,y+122,14,C.w);txt(c,"NO COVERAGE",22,y+158,14,C.w);rect(c,197,y+146,74,24,WX_NOCOV); }],
 "CLD TOP":[138,(c,y)=>wxTopLegend(c,y,"0 FT",true)],
 LTNG:[32,(c,y)=>{ txt(c,"STRIKE",22,y+13,14,C.w);wxPlus(c,241,y+13); }],
 "CELL MOV":[34,(c,y)=>{ txt(c,"DIRECTION",22,y+15,14,C.w);wxCellSym(c,236,y+18,45,0); }],
 "SIG/AIR":[220,(c,y)=>{ const ln=(s,o,Y)=>{txt(c,s,22,Y,14,C.w);const sig=o==="SIGMET";c.setLineDash(sig?[4,4]:[4,4,4,4,2,6,2,6]);LN(c,190,Y,268,Y,sig?C.yel:WX_AIRMET[o],sig?2:4);c.setLineDash([]);}; ln("SIGMET","SIGMET",y+12);txt(c,"LOCALIZED SIGMET",22,y+38,14,C.w);wxDiamond(c,232,y+38,C.yel); [["ICING","ICE"],["TURBULENCE","TURB"],["IFR","IFR"],["MTN OBSCR","MTN"],["SURFACE WINDS","WIND"]].forEach(([s,o],i)=>ln(s,o,y+90+26*i)); }],
 METAR:[122,(c,y)=>["VFR","MVFR","IFR","LIFR","UNKNOWN"].forEach((k,i)=>{txt(c,k,22,y+13+22*i,14,C.w);LN(c,222,y+5+22*i,243,y+5+22*i,"#A0A4A6",1);poly(c,[[222,y+5+22*i],[233,y+5+22*i],[227.5,y+22+22*i]],WX_CAT_COL[k]);})],
 SFC:[405,(c,y)=>{ ["COLD","WARM","STNRY","OCFNT","TROF"].forEach((k,i)=>{const Y=y+20+27*i;txt(c,["COLD","WARM","STATIONARY","OCCLUDED","TROUGH"][i],22,Y-4,14,C.w);wxFront(c,k,[[125,Y],[272,Y]]);}); txt(c,"HIGH",32,y+160,14,C.w);wxPressure(c,"H",100,y+160);txt(c,"LOW",176,y+160,14,C.w);wxPressure(c,"L",234,y+160); txt(c,"CITY FORECAST",148,y+196,14,C.w,"c");
  [["SUNNY","SUNNY"],["PART","PART SUN"],["CLOUDY","CLOUDY"],["RAIN","RAINY"],["TSTORM","T-STORM"],["SNOW","SNOW"],["WINDY","WINDY"],["FOG","FOGGY"],["HAZE","HAZE"]].forEach(([k,s],i)=>{const X=22+i%2*127,Y=y+224+35*Math.floor(i/2);txt(c,s,X,Y,14,C.w);WX_SKY[k](c,X+(i%2?106:88),Y);});txt(c,"HIGH/LOW TEMP",22,y+396,14,C.w);txt(c,"__/__F",268,y+396,14,C.w,"r"); }],
 "FRZ LVL":[134,(c,y)=>Object.entries(WX_FRZ).forEach(([ft,col],i)=>{const X=i<5?22:158,Y=y+16+24*(i%5);txt(c,ft,X+45,Y,14,C.w,"r");LN(c,X+56,Y-5,X+107,Y+5,col,2);})],
 WIND:[104,(c,y)=>{ ["0 KNOTS","5 KNOTS OR LESS","10 KNOTS OR LESS","50 KNOTS OR LESS"].forEach((s,i)=>{txt(c,s,22,y+15+22*i,14,C.w);const Y=y+12+22*i,X=228;poly(c,[[X,Y-3],[X+3,Y],[X,Y+3],[X-3,Y]],C.w);if(i){LN(c,X,Y,X+18,Y,C.w,1.5);if(i<3)LN(c,X+18,Y-1,X+18,Y+(i>1?14:7),C.w,2);else poly(c,[[X+10,Y],[X+18.5,Y],[X+18.5,Y+15]],C.w);}}); }],
 COUNTY:[132,(c,y)=>[["TSTORM","SEVERE THUNDERSTORM"],["TORNADO","TORNADO"],["FLOOD","FLOOD"]].forEach(([k,s],i)=>{txt(c,s,22,y+22+40*i,14,C.w);WX_COUNTY[k](c,222,y+22+40*i);})],
 CYCLONE:[46,(c,y)=>{ txt(c,"WARNING",22,y+20,14,C.w);wxCycloneSym(c,222,y+20,1.05); }],
 ICNG:[124,(c,y)=>{ wxLevels(c,y,WX_ICE);txt(c,"SLD THREAT",22,y+108,14,C.w);for(let r=0;r<6;r++)for(let k=0;k<5;k++)rect(c,216+k*4+(r%2)*2,y+98+r*3.5,2,1.5,C.mag); }],
 TURB:[96,(c,y)=>wxLevels(c,y,WX_TURB)],
 AIREP:[34,(c,y)=>{ txt(c,"ALL AIREPS",22,y+13,14,C.w);wxSquare(c,222,y+13,"#00D000"); }],
 PIREP:[56,(c,y)=>{ txt(c,"URGENT",22,y+13,14,C.w);wxSquare(c,222,y+13,"#FFE000");txt(c,"ROUTINE",22,y+35,14,C.w);wxSquare(c,222,y+35,"#0060FF"); }] };
function wxTopLegend(c,y,low,ground){ txt(c,"70000 FT",22,y+16,14,C.w);txt(c,low,22,y+(ground?120:102),14,C.w);for(let i=0;i<15;i++)rect(c,197,y+6+8*i,74,8.5,WX_TOPS[14-i]); }
function wxLevels(c,y,col){ ["LIGHT","MODERATE","SEVERE","EXTREME"].forEach((s,i)=>{txt(c,s,22,y+15+20*i,14,C.w);rect(c,197,y+5+20*i,74,19,col[i],"#808686",1);}); }
const wxLegendTall=()=>{let h=0;for(const k of wxLegendOf())h+=26+(WX_LEGENDS[k]?WX_LEGENDS[k][0]:0);return h;},wxLegendMax=()=>Math.max(0,wxLegendTall()-590);
function drawWxLegend(c){ const m=mfdSoftInit(),P=wxLegendOf(); m.wxLegAt=clamp(m.wxLegAt,0,wxLegendMax()); c.save();c.translate(728,56);raised(c,0,0,296,686);txt(c,"WEATHER LEGENDS",148,20,14,C.w,"c");rect(c,14,34,268,600,"#15191A",C.w);c.beginPath();c.rect(15,35,266,598);c.clip(); let y=40-m.wxLegAt;
 P.forEach((k,i)=>{ if(!WX_LEGENDS[k])return; if(i)LN(c,15,y,281,y,"#808686",1); if(y>-460&&y<640){txt(c,WX_PRODS.find(p=>p[0]===k)[3],148,y+13,14,C.w,"c");WX_LEGENDS[k][1](c,y+24);} y+=26+WX_LEGENDS[k][0]; });
 if(!P.length)txt(c,"NONE",148,60,14,C.w,"c"); c.restore(); c.save();c.translate(728,56);if(wxLegendMax())winScroll(c,48,620,m.wxLegAt,590,wxLegendTall(),277);txt(c,"Press the FMS CRSR knob to",148,650,14,C.w,"c");txt(c,"return to base page",148,670,14,C.w,"c");c.restore(); }

/* --- Weather Setup window [guide p. 296-298, Fig 6-8, 6-9]: its rows for mapSetupRows. Group 2 isn't pictured [I] --- */
const WX_GROUPS=["PRODUCT GROUP 1","PRODUCT GROUP 2"];
function wxSetupRows(row,list,rng,group){ const m=mfdSoftInit(),one=k=>({...list([false,true],v=>v?"On":"Off",()=>wxOn(k),v=>wxSet(k,v)),def:false}),range=k=>({...rng(m.wxRng,k,2000),def:2000});
 for(const[k,,name]of WX_PRODS.slice(...group===WX_GROUPS[1]?[11]:[0,11])){ m.wxRng[k]??=2000; row(name,one(k),range(k)); if(k==="SFC")row("SFC TIME",wxPickOf(list,k,WX_TIMES,"time")); else if(WX_ALTS[k])row({WIND:"WND ALF ALT",ICNG:"ICNG ALT",TURB:"TURB ALT"}[k],wxPickOf(list,k,WX_ALTS[k])); } }
function wxPickOf(list,k,opts){ const m=mfdSoftInit(); return{...list(opts,v=>v==="SFC"?"SURFACE":/^\d+$/.test(v)?v+"FT":v,()=>m.wxLast[k],v=>{m.wxLast[k]=v;if(wxOn(k)){m[WX_SEL[k]]=v;wxAskLevel(k);}}),sub:"RNG",def:WX_FIRST[k]}; }
// MENU in the window: the field the cursor is on, or the whole group, as it was [guide p. 295]
function wxRestore(all){ const F=mapSetupFields(); for(const f of all?F.slice(1):[F[mapCfg().cursor]])if(f&&"def"in f)f.set(f.def); }

/* --- Page parts --- */
/* --- TFRs [guide p. 320; the DA40's p. 308-310, 190-00592-07]: on every map, up to their own range and to DCLTR-1.
   Their color is from Fig 6-49 there, brighter than its print --- */
const WX_TFR="#FFC000",wxTfrs=nm=>mapDecl()<=1&&mapItemVisible(mapCfg().aviation.tfr,nm)&&!wxExpired("TFR")?WX.tfrs:[];
function drawTfrs(c,cx,cy,scale,rot,nm,panX=S.mfd.panX,panY=S.mfd.panY){ for(const t of wxTfrs(nm))inkLine(c,WX_TFR,2.4,()=>traceRing(c,t.r,cx,cy,scale,rot,panX,panY,true)); }
// "TFR N/A" at the upper left wherever they can be shown, when there are none to go by [guide p. 320, Fig 5-56]
function drawTfrBox(c,x,y){ if(!wxExpired("TFR"))return; mapBox(c,x+1,y+1,72,23);txt(c,"TFR N/A",x+37,y+13,14,C.w,"c"); }
if(typeof globalThis!=="undefined")globalThis.wxTest={wxFrom,wxTfrs,wxFetchLevel,wxLut,wxInfoOpen,wxIsLive,WX_DBZ_COL,WX_TOP_COL,wxLegendOn,wxInsetProducts,wxPicture,drawWxCoverage,drawWxInfo,wxNoData,wxProducts,wxSet,wxOn,wxPick,wxAgeText,wxAgeRows,wxLegendTall,wxInfoLines,wxCells,wxCellAt,wxRadarFill,wxTopFill,wxCloudKft,wxCovered,wxGrid,wxGridFor,wxDbzOf,wxTopOf,wxRadarCell,wxHazard,wxSky,wxFiner,wxFrzContours,WX_RADAR,WX_LEGENDS,WX_PRODS,WX_ICONS,drawWxOverlay,drawWxAges,drawWxLegend,wxNA,wxExpired,wxCityDay,wxMetar};
