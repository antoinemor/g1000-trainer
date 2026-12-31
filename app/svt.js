//==SYNTHETIC VISION== [Nav III guide sec. 8.1, p. 488-500; Terrain-SVS alerts p. 385-388]
// Terrain is drawn with WebGL on its own canvas and copied behind the PFD; everything else
// is drawn over it in 2D through the same camera. Without WebGL, the terrain data, attitude,
// heading or a GPS position there is no SVT, and the PFD keeps its blue over brown.
// One camera explains the guide's pictures (Fig 8-3, 8-7 to 8-11, measured): 817 px to a
// radian, looking where the airplane symbol points. The screen's edges are then 29 degrees
// left and 35 right, and 5 degrees of the pitch ladder 71 px.
const SVT_F=817,SVT_CX=460,SVT_CY=228,SVT_H=686,FT=0.3048,NM_M=1852,EARTH_M=6371000;
const svt={db:null,state:"none",gl:undefined,region:null,host:false}; // state: none, loading, ready; host: terrain from setTerrain
// The last selection is kept over a power cycle [guide p. 489]
try{ if(typeof localStorage!=="undefined"){const v=JSON.parse(localStorage.getItem("g1000svt")||"null");if(v)for(const k in S.pfd.svt)S.pfd.svt[k]=!!v[k];} }catch(_){}
function svtKeep(){ try{ if(typeof localStorage!=="undefined")localStorage.setItem("g1000svt",JSON.stringify(S.pfd.svt)); }catch(_){} }

// --- Terrain data (tools/fetch_terrain.py) ---
function svtUnpack(d,b){ const n=d.cols*d.rows,h=new Int16Array(n),wet=new Uint8Array(n),W=d.cols,z=new Int8Array(b.buffer,b.byteOffset,n);
 for(let y=0,i=0;y<d.rows;y++)for(let x=0;x<W;x++,i++)h[i]=z[i]+(x&&y?h[i-1]+h[i-W]-h[i-W-1]:x?h[i-1]:y?h[i-W]:0);
 for(let i=0;i<n;i++){h[i]*=d.unit;wet[i]=b[n+(i>>3)]>>(i&7)&1?255:0;}
 return{...d,data:null,h,wet}; }
// The outlines of the water, tile by tile: rings of the sea, and of lakes and rivers
function svtShores(d,b){ let at=0; const num=()=>{let n=0,k=1,q;do{q=b[at++];n+=(q&127)*k;k*=128;}while(q>127);return n;},by=()=>{const n=num();return n&1?-(n+1)/2:n/2;};
 const u=d.shores.unit,T=d.shores.tile; return Array.from({length:num()},()=>{ const ty=num(),tx=num();
  const rings=()=>Array.from({length:num()},()=>{let x=tx*T,y=ty*T;return Array.from({length:num()},()=>{x+=by();y+=by();return[d.west+x*u,d.north-y*u];}).flat();});
  return{b:[d.west+(tx*T-3)*u,d.north-((ty+1)*T+3)*u,d.west+((tx+1)*T+3)*u,d.north-(ty*T-3)*u],sea:rings(),lakes:rings()}; }); }
const svtLoad=d=>svt.load||=(async()=>{ if(svt.host)return; svt.state="loading"; svt.region="NORTHEAST USA";
 const bytes=async s=>new Uint8Array(await new Response(new Blob([Uint8Array.from(atob(s),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream("deflate"))).arrayBuffer());
 try{ const wide=d.wide&&svtUnpack(d.wide,await bytes(d.wide.data)),shores=d.shores&&svtShores(d,await bytes(d.shores.data)),db=svtUnpack(d,await bytes(d.data)); if(!svt.host)Object.assign(svt,{wide,shores,db,state:"ready",region:"NORTHEAST USA"}); }
 catch(_){ if(!svt.host)svt.state="failed"; } })();
// A host's own terrain, decoded, in place of the last and of what was drawn or worked out from it. null: it is on its way,
// and what there is stays while the airplane is over it
function svtSet(d){ if(!d){ if(!svtIn(S)){Object.assign(svt,{db:null,state:"loading",region:null});S.terAlert=null;S.mfd.terPop=false;} return; }
 Object.assign(svt,{host:true,db:{...d,levels:null},wide:d.wide&&{...d.wide,levels:null},shores:d.shores||[],region:d.region||null,state:"ready",aptKey:null,stepAt:null});S.terAlert=null;S.mfd.terPop=false;
 topoKept.length=0;topoSpan={key:""};_prof=null; }
const svtIn=p=>{const d=svt.db;return !!d&&p.lat<d.north-.02&&p.lat>d.north-d.rows*d.step+.02&&p.lon>d.west+.02&&p.lon<d.west+d.cols*d.step-.02;};
// Ground elevation, feet, between the cells' middles
function svtGround(p){ const d=svt.db,x=clamp((p.lon-d.west)/d.step-.5,0,d.cols-1.001),y=clamp((d.north-p.lat)/d.step-.5,0,d.rows-1.001),
 i=Math.floor(y)*d.cols+Math.floor(x),u=x%1,v=y%1,h=d.h;
 return (h[i]*(1-u)+h[i+1]*u)*(1-v)+(h[i+d.cols]*(1-u)+h[i+d.cols+1]*u)*v; }
// Why SVT can't be shown; "" when it can [guide troubleshooting: attitude, heading, position, databases]
function svtWhy(){ return svt.state!=="ready"?"DATA":failOn("ahrs")?"ATTITUDE":hdgFail()?"HEADING":gpsLost()?"GPS":!svtIn(S)?"REGION":svtGl()&&Math.max(svt.db.cols,svt.db.rows)<=svt.gl.max?"":"DISPLAY"; }
const svtFull=()=>svtFitted()&&S.pfd.svt.terr&&!svtWhy();
// The DA40's flat ground (SVT-lite, pfd.js) where terrain can't be drawn; an airplane has SVT
// if its config says so (aircraft.js), or, where it says nothing, once the terrain data is there
const svtLite=()=>!!acft().svt&&S.pfd.svt.terr&&svt.state!=="loading"&&["DATA","DISPLAY"].includes(svtWhy())&&!failOn("ahrs");
const svtOn=()=>svtFull()||svtLite(),svtFitted=()=>acft().svt??svt.state!=="none"; // svt:false, none whatever the terrain

// --- Camera ---
const RAD=Math.PI/180,trueHdg=()=>S.hdg+S.magvar,trueTrk=()=>S.trk+S.magvar;
function svtCam(){ const g=svtGround(S),alt=Math.max(S.altTrue,g+8)*FT,[h,p,r]=[trueHdg()*RAD,S.pitch*RAD,S.roll*RAD],
 sh=Math.sin(h),ch=Math.cos(h),sp=Math.sin(p),cp=Math.cos(p),sr=Math.sin(r),cr=Math.cos(r),
 R=[ch,-sh,0],U=[-sh*sp,-ch*sp,cp];
 return{lat:S.lat,lon:S.lon,alt,fwd:[sh*cp,ch*cp,sp],right:R.map((v,i)=>v*cr-U[i]*sr),up:R.map((v,i)=>v*sr+U[i]*cr)}; }
// East, north and up of a place, meters; the earth curves away
function svtEnu(cam,p,ft){ const n=(p.lat-cam.lat)*RAD*EARTH_M,e=(p.lon-cam.lon)*RAD*EARTH_M*Math.cos((p.lat+cam.lat)/2*RAD);
 return[e,n,ft*FT-cam.alt-(e*e+n*n)/(2*EARTH_M)]; }
const dot3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const svtSee=(cam,v)=>[dot3(v,cam.right),dot3(v,cam.up),dot3(v,cam.fwd)]; // right, up, ahead
const svtXY=([r,u,d])=>[SVT_CX+SVT_F*r/d,SVT_CY-SVT_F*u/d,d];
const svtAt=(cam,p,ft)=>svtSee(cam,svtEnu(cam,p,ft));
// A shape cut at the plane 15 m ahead of the eye, on the screen; null when all of it is behind
function svtShape(pts){ const near=15,out=[];
 pts.forEach((a,i)=>{const b=pts[(i+1)%pts.length];if(a[2]>=near)out.push(a);
  if(a[2]>=near!==b[2]>=near){const t=(near-a[2])/(b[2]-a[2]);out.push(a.map((v,k)=>v+(b[k]-v)*t));}});
 return out.length>1?out.map(svtXY):null; }
// Is terrain in the way of a place?
function svtHidden(cam,p,ft){ const nm=distNm(cam,p),n=Math.min(40,Math.ceil(nm*6)),end=svtEnu(cam,p,ft)[2];
 for(let i=1;i<n;i++){const t=i/n,q={lat:cam.lat+(p.lat-cam.lat)*t,lon:cam.lon+(p.lon-cam.lon)*t};if(svtEnu(cam,q,svtGround(q))[2]>end*t+3)return true;}
 return false; }

// --- Terrain, WebGL 2 ---
// Five square grids around the airplane, each twice as coarse as the one inside it. Where a grid
// meets the next one, its heights move to those of the coarser one, so there are no cracks.
const SVT_N=64,SVT_LEVELS=5;
const SVT_VS=`#version 300 es
precision highp float;precision highp int;precision highp isampler2D;
in vec2 a;uniform isampler2D H;uniform vec2 oc,eye,cell;uniform float s,alt,lat,dlat;uniform mat4 M;
out vec2 g;out float e;out vec3 n,q;
float h(vec2 p){return float(texelFetch(H,clamp(ivec2(p),ivec2(0),textureSize(H,0)-1),0).r);}
void main(){vec2 p=oc+a*s,o=mod(a,2.),l=oc+(a-o)*s,r=oc+(a+o)*s;
 float t=clamp((max(abs(a.x),abs(a.y))-50.)/12.,0.,1.);
 e=mix(h(p),(h(l)+h(r)+h(vec2(l.x,r.y))+h(vec2(r.x,l.y)))/4.,t);
 n=vec3((h(p-vec2(s,0))-h(p+vec2(s,0)))*.3048/(2.*s*cell.x),(h(p+vec2(0,s))-h(p-vec2(0,s)))*.3048/(2.*s*cell.y),1.);
 float dn=(eye.y-p.y)*dlat;q=vec3((p.x-eye.x)*cell.x*cos(lat+dn/2.)/cos(lat),(eye.y-p.y)*cell.y,0.);
 q.z=e*.3048-alt-dot(q.xy,q.xy)/12742000.;g=p;gl_Position=M*vec4(q,1);}`;
// Colors by elevation as on the topographic map, water, a fine texture, and thin lines for
// each minute of latitude and longitude [guide p. 489]; yellow or red where an alert is on.
const SVT_FS=`#version 300 es
precision highp float;precision highp int;
in vec2 g;in float e;in vec3 n,q;out vec4 c;
uniform sampler2D W;uniform vec4 hole;uniform vec2 minutes;uniform float s;
uniform vec4 al;uniform vec4 al2;
float hash(vec2 p){p=fract(p*vec2(.1031,.103));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
vec3 topo(float z){const float A[8]=float[8](0.,700.,1600.,3000.,6000.,9000.,12000.,14500.);
 const vec3 C[8]=vec3[8](vec3(.235,.322,.173),vec3(.255,.325,.170),vec3(.330,.330,.160),vec3(.388,.300,.155),vec3(.400,.270,.147),vec3(.400,.215,.110),vec3(.300,.180,.130),vec3(.52,.48,.46));
 for(int i=1;i<8;i++)if(z<A[i])return mix(C[i-1],C[i],clamp((z-A[i-1])/(A[i]-A[i-1]),0.,1.));return C[7];}
void main(){if(g.x>hole.x&&g.x<hole.z&&g.y>hole.y&&g.y<hole.w)discard;
 float far=length(q);vec3 N=normalize(vec3(n.xy*2.2,1.));
 float light=.80+.42*(dot(N,normalize(vec3(-.55,.45,.70)))-.70);light=clamp(light*1.25,.45,1.25);
 vec2 m=g*vec2(210.,278.);float L=log2(max(far,60.)/60.),k=floor(L),z=exp2(k)*1.3;
 float tx=mix(vn(m/z)*.6+vn(m/z/3.1)*.4,vn(m/z/2.)*.6+vn(m/z/6.2)*.4,L-k);
 float speck=1.-.24*smoothstep(.55,.85,tx)+.06*(tx-.5);
 vec3 land=topo(e)*light*speck;
 float wet=smoothstep(.42,.58,texture(W,(g+.5)/vec2(textureSize(W,0))).r);
 vec3 col=mix(land,vec3(.145,.173,.322)*(.97+.06*tx),wet);
 vec2 v=(g+.5)*minutes,f=fwidth(v),d=abs(fract(v-.5)-.5)/f;
 vec2 on=(1.-clamp(d-.25,0.,1.))*(1.-smoothstep(.015,.12,f));col*=1.-.45*max(on.x,on.y);
 if(al.w>0.){float x=dot(q.xy,al.xy),y=abs(dot(q.xy,vec2(al.y,-al.x)));
  float under=al2.x-(al2.y+al2.z*x-e*.3048);
  float a=smoothstep(-25.,35.,under)*smoothstep(0.,250.,x)*(1.-smoothstep(al2.w*.9,al2.w,x))*(1.-smoothstep(.8,1.,y/(700.+.35*x)))*(1.-wet);
  vec3 w=al.w>1.5?vec3(.93,.27,.15):vec3(.93,.86,.12);col=mix(col,w*mix(1.,.62,smoothstep(.5,.75,tx)),a);}
 c=vec4(col,1);}`;
function svtGl(){ if(svt.gl!==undefined)return svt.gl; svt.gl=null;
 if(typeof document==="undefined"||!svt.db)return null;
 const cv=document.createElement("canvas"),gl=cv.getContext("webgl2",{antialias:true,depth:true,alpha:true});
 if(!gl||typeof gl.texImage2D!=="function"||!(gl.MAX_TEXTURE_SIZE>0))return null;
 cv.addEventListener("webglcontextlost",ev=>{ev.preventDefault();svt.gl=null;});
 cv.addEventListener("webglcontextrestored",()=>{svt.gl=undefined;});
 const pr=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,SVT_VS],[gl.FRAGMENT_SHADER,SVT_FS]]){const sh=gl.createShader(t);gl.shaderSource(sh,s);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)){console.warn("SVT: "+gl.getShaderInfoLog(sh));return null;}gl.attachShader(pr,sh);}
 gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return null;
 const w=2*SVT_N+1,v=new Float32Array(w*w*2),ix=new Uint32Array(4*SVT_N*SVT_N*6);let k=0;
 for(let y=0;y<w;y++)for(let x=0;x<w;x++){v[k++]=x-SVT_N;v[k++]=y-SVT_N;} k=0;
 for(let y=0;y<w-1;y++)for(let x=0;x<w-1;x++){const i=y*w+x;ix.set([i,i+1,i+w,i+1,i+w+1,i+w],k);k+=6;}
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);
 const at=gl.getAttribLocation(pr,"a");gl.enableVertexAttribArray(at);gl.vertexAttribPointer(at,2,gl.FLOAT,false,0,0);
 const tex=(unit,filter)=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);for(const p of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,filter);
  for(const p of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);};
 tex(0,gl.NEAREST);tex(1,gl.LINEAR);
 gl.useProgram(pr);gl.enable(gl.DEPTH_TEST);
 const u=n=>gl.getUniformLocation(pr,n);gl.uniform1i(u("H"),0);gl.uniform1i(u("W"),1);
 return svt.gl={cv,gl,db:null,max:gl.getParameter(gl.MAX_TEXTURE_SIZE),n:ix.length,u:Object.fromEntries(["oc","eye","cell","s","alt","lat","dlat","M","hole","minutes","al","al2"].map(n=>[n,u(n)]))}; }
// The heights and the water into the two textures, again when the terrain is another
function svtFill(G){ const{gl}=G,d=G.db=svt.db; [[gl.R16I,gl.RED_INTEGER,gl.SHORT,d.h],[gl.R8,gl.RED,gl.UNSIGNED_BYTE,d.wet]].forEach(([inner,form,type,data],i)=>{
 gl.activeTexture(gl.TEXTURE0+i);gl.texImage2D(gl.TEXTURE_2D,0,inner,d.cols,d.rows,0,form,type,data);}); }
// The terrain at density k, sky left clear
function svtRender(cam,k,alert){ const G=svtGl(),{gl,cv,u}=G,d=svt.db,w=Math.round(1024*k),h=Math.round(SVT_H*k); if(G.db!==d)svtFill(G);
 if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;} gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 const zn=12,zf=5e5,A=(zf+zn)/(zf-zn),B=-2*zf*zn/(zf-zn),M=new Float32Array(16);
 for(let i=0;i<3;i++){const r=cam.right[i],q=cam.up[i],f=cam.fwd[i];
  M[4*i]=(SVT_CX*f+SVT_F*r)/512-f;M[4*i+1]=f-(SVT_CY*f-SVT_F*q)/(SVT_H/2);M[4*i+2]=A*f;M[4*i+3]=f;}
 M[14]=B;gl.uniformMatrix4fv(u.M,false,M);
 const eye=[(cam.lon-d.west)/d.step-.5,(d.north-cam.lat)/d.step-.5],my=d.step*RAD*EARTH_M;
 gl.uniform2f(u.eye,...eye);gl.uniform2f(u.cell,my*Math.cos(cam.lat*RAD),my);gl.uniform1f(u.alt,cam.alt);gl.uniform1f(u.lat,cam.lat*RAD);gl.uniform1f(u.dlat,d.step*RAD);gl.uniform2f(u.minutes,d.step*60,d.step*60);
 if(alert){const t=trueTrk()*RAD,gs=Math.max(S.gs,30)*NM_M/3600;gl.uniform4f(u.al,Math.sin(t),Math.cos(t),0,alert.level==="WARNING"?2:1);
  gl.uniform4f(u.al2,alert.need*FT,S.altTrue*FT,S.vs/60*FT/gs,Math.max(alert.nm+1,2)*NM_M);}else gl.uniform4f(u.al,0,0,0,0);
 let hole=[1,1,0,0];
 for(let l=0;l<SVT_LEVELS;l++){const s=2**l,oc=eye.map(v=>Math.round(v/(2*s))*2*s);
  gl.uniform1f(u.s,s);gl.uniform2f(u.oc,...oc);gl.uniform4f(u.hole,...hole);gl.drawElements(gl.TRIANGLES,G.n,gl.UNSIGNED_INT,0);
  hole=[oc[0]-SVT_N*s,oc[1]-SVT_N*s,oc[0]+SVT_N*s,oc[1]+SVT_N*s];}
 return cv; }

// --- Pathways [guide p. 491-494] ---
// The route ahead as legs {a,b,col,alt(nm to b)}, from the airplane on. The active GPS leg is
// magenta, a localizer green, the legs after it white. Nothing for a VOR or a heading leg, nor
// past the active leg while sequencing is suspended, nor past the missed approach point.
const svtGlide=(p,at)=>{const[alt,deg]=p.gp||[(at.elev||(p.rw||[])[2]||0)+50,3];return nm=>alt+nm*6076*Math.tan(deg*RAD);}; // as pathDev
function svtRoute(){ const lab=cdiLabel(),sel=S.altBug;
 if(!navSignal(lab))return[];
 if(lab.startsWith("LOC")){const l=locOf(lab);if(!l)return[];
  if(l.back)return[{a:destPt(l.at,l.crs,18),b:l.at,col:C.grn,final:true,alt:()=>sel}]; // the back course, from its own side
  const on=l.thr?distNm(l.at,l.thr):0,end=on?destPt(l.at,l.crs+180,on):l.at, // abeam the threshold: the antenna is at the far end
   slope=l.ils&&!failOn("gs"+(navIdx(lab)+1))?svtGlide(l.p,l.thr||l.at):null; // level at the selected altitude, then down the glideslope
  return[{a:destPt(l.at,l.crs+180,18+on),b:end,col:C.grn,final:true,alt:nm=>slope?Math.min(sel,slope(nm)):sel}];}
 if(lab!=="GPS")return[];
 const b0=activeDest(),L=aprLoaded(),to=legTo(),out=[]; if(!b0)return out;
 const rows=S.vnv.active?vnvPath().filter(r=>r.ok):[],tan=Math.tan(vnvFpa()*RAD)*6076,down=rows.length&&sel<S.alt-100&&rows[0].set<S.alt-100,top=down?S.alt:sel;
 // Down only on a programmed descent, with a lower altitude selected; otherwise level at the higher of the two
 const plan=x=>{let from=top;for(const r of rows){if(x<=r.at)return Math.min(from,r.set+(r.at-x)*tan);from=r.set;}return rows.length?from:0;};
 const own={lat:S.lat,lon:S.lon},slope=L&&vertGuided(L)&&["LPV","L/VNAV","LNAV+V"].includes(aprService(L))&&wpt(S.fpl[L.mapIdx])?svtGlide(L.p||{},wpt(S.fpl[L.mapIdx])):null;
 let gone=legLeft(),a=legFrom()||(S.directTo?S.dtoFrom:null)||own;
 const last=to<0||obsLabel()||S.hold&&S.hold.active?to:L&&!S.proc.missedActive?L.mapIdx:S.fpl.length-1;
 for(let i=to,b=b0;b;){ if(b.hdg||b.kind==="ALT"&&!(L&&i>L.mapIdx))break; // a heading to an altitude isn't shown
  const end=gone,left=slope&&i>=fafIdx()&&i<=L.mapIdx?S.fpl.slice(i,L.mapIdx).reduce((n,id,k)=>n+legNm(i+k),0):null,
   set=i>=0?L&&i>L.mapIdx?legAltAt(S.fpl.length-1)??legAltAt(i):vnvAlt(i)??(slope&&i===fafIdx()?legAltAt(i):null):null;
  // An arc in short straight pieces, from the one the airplane is in
  const A=i===to?arcNow():legArc(i),way=A?arcPts(A,planPt(i-1),b):[a,b],past=q=>i===to&&arcAngle(A,own,q)>180,col=out.length?C.w:C.mag;
  for(let k=1;k<way.length;k++){const q=way[k];if(A&&k<way.length-1&&past(q))continue;const e=A?(way.length-1-k)*legNm(i-1)/(way.length-1):0;
   out.push({a:way[k-1],b:q,col,final:!!L&&i>=fafIdx()&&i<=L.mapIdx,left:left==null?null:left+e,
    alt:nm=>{const lev=Math.max(down?plan(end-e-nm):sel,down?0:set||0);return left!=null?Math.min(lev,slope(nm+left+e)):lev;}});}
  if(i<0||i>=last)break; const n=planPt(++i);if(!n)break;gone+=legNm(i-1);a=b;b=n; if(gone>14)break; }
 return out; }
// Boxes every quarter mile back from each waypoint, so that they stand still. 700 by 200 ft; on an
// approach half of the full scale of the CDI and of the vertical deviation when that is less.
// Four of them near the center of the course, more farther off [the most, and how far apart: I].
function svtBoxes(){ const legs=svtRoute(),out=[]; if(!legs.length)return out;
 const own={lat:S.lat,lon:S.lon},first=legs[0],crs=brgTo(first.a,first.b),turn=angDiff(brgTo(own,first.b),brgTo(first.b,first.a)+180)*RAD,
  dist=distNm(own,first.b),ahead=dist*Math.cos(turn),off=dist*Math.sin(turn); // abeam
 let want=4,near=true;
 for(const[i,l]of legs.entries()){ const len=distNm(l.a,l.b),from=i?len:Math.min(ahead,len); if(from<=0){if(!i)continue;}
  if(!i){const dv=Math.abs(l.alt(from)-S.altTrue)/100,dh=Math.abs(off)*6076/350,o=Math.max(dv,dh);near=o<=1;want=near?4:Math.min(12,4+Math.ceil(2*Math.log2(o))+1);}
  const step=.25,back=brgTo(l.b,l.a);
  for(let k=Math.floor((from-.06)/step);k>=(i<legs.length-1||l.left===0||l.final?1:0)&&out.length<want;k--){const nm=k*step,p=destPt(l.b,back,nm);
   let w=700,h=200;
   if(l.final){const d=(l.left||0)+nm;w=Math.min(w,clamp((d+3048.037/1852)*Math.tan(2*RAD),.0576,.3)*6076/2);h=Math.min(h,clamp(d*6076*Math.tan(.7*RAD),60,500)/2);}
   out.push({p,alt:l.alt(nm),crs:back+180,w,h,col:l.col}); }
  if(out.length>=want)break; }
 out.near=near; return out; }
function svtDrawBoxes(c,cam){ const boxes=svtBoxes();
 const line=(pts,close,col)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(close)c.closePath();c.lineJoin="round";
  c.strokeStyle="rgba(20,0,30,.75)";c.lineWidth=3.6;c.stroke();c.strokeStyle=col;c.lineWidth=1.8;c.stroke();};
 for(const b of boxes.reverse()){ const t=(b.crs+S.magvar)*RAD,m=svtEnu(cam,b.p,b.alt),w=b.w/2*FT,h=b.h/2*FT,cor=(sx,sz,on)=>svtSee(cam,[m[0]+Math.cos(t)*w*sx+Math.sin(t)*on,m[1]-Math.sin(t)*w*sx+Math.cos(t)*on,m[2]+h*sz]);
  const box=[[-1,1],[1,1],[1,-1],[-1,-1]],pts=box.map(([x,z])=>cor(x,z,0)); if(pts.some(p=>p[2]<25))continue;
  line(pts.map(svtXY),true,b.col);
  if(b.col!==C.w)for(const[x,z]of box){const p=cor(x,z,0),q=cor(x,z,20);line([svtXY(p),svtXY(q)],false,b.col);} } } // pointers toward the waypoint

// --- Runways, airport signs, obstacles, traffic [guide p. 496-499] ---
const svtApts=()=>{const o={lat:S.lat,lon:S.lon},key=Math.round(S.lat*20)+","+Math.round(S.lon*20); // looked up again every 3 NM or so
 if(svt.aptKey!==key){svt.aptKey=key;svt.apts=WPTS.filter(w=>w.kind==="APT"&&distNm(o,w)<20);
  svt.obs=[];for(let O=navObstacles(),i=0;i<O.length;i+=5){const p={lat:O[i]/1e4,lon:O[i+1]/1e4,agl:O[i+2],top:O[i+3],lit:!!O[i+4]};if(Math.abs(p.lat-S.lat)<.25&&Math.abs(p.lon-S.lon)<.33)svt.obs.push(p);}}
 return svt.apts;};
// Only runways with both ends in the data are drawn [guide p. 497]
function svtRunway(c,cam,r,apr){ const[a,la1,lo1,e1,b,la2,lo2,e2,wd]=r,p1={lat:la1,lon:lo1},p2={lat:la2,lon:lo2},mid={lat:(la1+la2)/2,lon:(lo1+lo2)/2},nm=distNm(cam,mid);
 if(nm>12||svtHidden(cam,mid,(e1+e2)/2+15))return; const len=distNm(p1,p2)*6076,t=(brgTo(p1,p2)+S.magvar)*RAD;
 const v1=svtEnu(cam,p1,e1+1),v2=svtEnu(cam,p2,e2+1),at=(along,side)=>{const k=along/len;return svtSee(cam,[v1[0]+(v2[0]-v1[0])*k+Math.cos(t)*side*FT,v1[1]+(v2[1]-v1[1])*k-Math.sin(t)*side*FT,v1[2]+(v2[2]-v1[2])*k]);};
 const quad=(x1,x2,y1,y2)=>svtShape([at(x1,y1),at(x2,y1),at(x2,y2),at(x1,y2)]),fill=(q,f,s,w)=>{if(q)poly(c,q,f,s,w);};
 const turn=Math.abs(angDiff(brgTo(p1,p2),S.hdg)),col=apr?"#FFFFFF":Math.min(turn,180-turn)<=45?"#E8E8E8":"#8C8C8C",near=nm<3;
 fill(quad(0,len,-wd/2,wd/2),apr?"#5A5A5A":"#3C3C3C",col,near?2:1.4);
 if(apr)fill(quad(-400,len+400,-wd/2-300,wd/2+300),null,"#FFFFFF",2);
 if(!near)return; // closer, its numbers and centerline
 for(let x=500;x<len-500;x+=200)fill(quad(x,x+120,-1.5,1.5),col);
 for(const[id,x0,up]of[[a,120,1],[b,len-120,-1]])svtNumber(c,id,(along,side)=>at(x0+up*along,up*side),col); }
// Painted runway numbers: 60 ft tall strokes on the ground
const RWY_SEG={0:"abcdef",1:"bc",2:"abged",3:"abgcd",4:"fgbc",5:"afgcd",6:"afgedc",7:"abc",8:"abcdefg",9:"abcdfg",L:"fed",C:"afed",R:"abefgh"};
function svtNumber(c,id,at,col){ const W=20,H=60,g=10,seg={a:[0,H,W,H],b:[W,H,W,H/2],c:[W,H/2,W,0],d:[W,0,0,0],e:[0,0,0,H/2],f:[0,H/2,0,H],g:[0,H/2,W,H/2],h:[W/2,H/2,W,0]};
 const rows=/[LRC]$/.test(id)?[[id.slice(-1),0],[id.slice(0,-1),H+20]]:[[id,0]];
 c.save();c.lineCap="butt";for(const[s,y]of rows)[...String(s).replace(/^0/,"")].forEach((ch,i,all)=>{const x=i*(W+g)-(all.length*(W+g)-g)/2;
  for(const k of RWY_SEG[ch]||""){const[x1,y1,x2,y2]=seg[k],p=at(y+y1,x+x1),q=at(y+y2,x+x2);if(p[2]<20||q[2]<20)continue;
   const[a,b]=[svtXY(p),svtXY(q)];LN(c,a[0],a[1],b[0],b[1],col,clamp(SVT_F*6*FT/p[2],.6,8));}});c.restore(); }
const svtText=(c,s,x,y,px,col,gap)=>{c.save();c.font=`${px}px Verdana,Arial,sans-serif`;c.textAlign="center";c.textBaseline="middle";c.fillStyle=col;if("letterSpacing"in c)c.letterSpacing=(gap||0)+"px";c.fillText(s,x+(gap||0)/2,y);c.restore();};
// From about 15 NM to 4.5, with the identifier inside 8
function svtSign(c,cam,w){ const nm=distNm(cam,w); if(nm>15||nm<4.5)return; const p=svtAt(cam,w,svtGround(w)); if(p[2]<100)return;
 const[x,y]=svtXY(p),id=nm<=8,k=clamp((15-nm)/10.5,0,1),pole=26+44*k*k,bw=id?72:26,bh=id?22:9; if(x<-60||x>1084)return;
 LN(c,x,y,x,y-pole,id?C.w:"#C8C8C8",id?2:1);rect(c,x-bw/2,y-pole-bh,bw,bh,"rgba(24,32,40,.45)");c.strokeStyle=id?C.w:"#C8C8C8";c.lineWidth=id?2:1;c.strokeRect(x-bw/2,y-pole-bh,bw,bh);
 if(id)svtText(c,identOf(w.id),x,y-pole-bh/2+1,16,C.w,1.5); }
// The maps' tower, at its height; it takes a color only with an alert of its own
function svtTower(c,cam,o,hit){ const top=svtAt(cam,o,o.top),foot=svtAt(cam,o,o.top-o.agl); if(top[2]<60||foot[2]<60)return;
 const[x,y]=svtXY(foot),[x2,y2]=svtXY(top),h=Math.hypot(x2-x,y2-y); if(h<8||x<-h||x>1024+h)return;
 const col=hit?hit==="WARNING"?"#FF3010":C.yel:"#D8D8D8",lw=clamp(h*.11,1.2,46),W=h*(o.agl>=1000?.26:.36);
 c.save();c.translate(x,y);c.rotate(Math.atan2(x2-x,y-y2));c.lineJoin="miter";c.lineCap="butt";
 const path=(col,w)=>{c.strokeStyle=c.fillStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(-W,0);c.lineTo(0,-h);c.lineTo(W,0);c.stroke();
  if(o.lit){c.lineCap="round";c.beginPath();for(const a of[-90,-45,0,45,90]){const s=Math.sin(a*RAD),q=-Math.cos(a*RAD);c.moveTo(s*h*.15,-h*1.03+q*h*.15);c.lineTo(s*h*.30,-h*1.03+q*h*.30);}c.stroke();c.lineCap="butt";}
  c.beginPath();c.arc(0,-lw*.6,w*.75,0,7);c.fill();};
 path("rgba(0,0,0,.8)",lw+Math.min(12,2+lw*.35));path(col,lw);c.restore(); }
function svtTraffic(c,cam){ for(const t of trafficTargets()){ if(t.alt==null||t.nm*6076<250)continue; const p=svtAt(cam,t,t.alt); if(p[2]<100||svtHidden(cam,t,t.alt))continue;
  const[x,y]=svtXY(p),k=clamp(SVT_F*120*FT/p[2]/12,.45,4); c.save();c.translate(x,y);c.scale(k,k); // the symbol 240 ft wide [I]
  if(t.kind==="TA"){c.beginPath();c.arc(0,0,11,0,7);c.fillStyle=C.yel;c.fill();}
  else poly(c,[[0,-12],[10,0],[0,12],[-10,0]],t.kind==="PA"?C.w:null,C.w,1.5); c.restore(); } }

// --- Terrain-SVS, or TAWS-B where it is installed, which takes its place [guide p. 380-401]; without terrain data only
// the colors of Terrain Proximity [p. 372] ---
const terSys=()=>svt.state==="none"?{name:"Terrain Proximity",page:"TERRAIN PROXIMITY",key:null}:S.tawsB?{name:"TAWS",page:"TAWS-B",ann:"TAWS",long:"TAWS"}:{name:"Terrain-SVS",page:"TERRAIN-SVS",ann:"TER",long:"TERRAIN"};
// Clearance needed by distance from the nearest runway: level, or descending [Fig 6-135, 6-148]
const FLTA=[[[.5,0],[2,175],[23,700]],[[.5,0],[2,120],[17.3,500]]];
function fltaNeed(nm,down){ return nm<=.5?0:lineAt(FLTA[down?1:0],nm); }
// A limit drawn as straight lines, y at x; past its ends that of the end
function lineAt(t,x){ let a=t[0]; if(x<=a[0])return a[1]; for(const b of t.slice(1)){if(x<=b[0])return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);a=b;} return a[1]; }
const svtRwys=()=>svtApts().flatMap(w=>((svt.db.runways||{})[w.id]||[]).map(r=>({w,r})));
function fltaInhibited(rwys=svtRwys()){ if(S.terInh)return true; const L=aprLoaded(),own={lat:S.lat,lon:S.lon};
 return rwys.some(({w,r})=>{const p={lat:r[1],lon:r[2]},q={lat:r[5],lon:r[6]},len=distNm(p,q),x=Math.cos(angDiff(brgTo(p,own),brgTo(p,q))*RAD)*distNm(p,own);
  if(S.altTrue-Math.max(r[3],r[7])>=200)return false;
  if(x>=0&&x<=len&&Math.abs(Math.sin(angDiff(brgTo(p,own),brgTo(p,q))*RAD)*distNm(p,own))<.1)return true; // between the runway's ends
  return !!L&&L.apt===w.id&&[[p,r[0]],[q,r[4]]].some(([e,id])=>id.replace(/^0/,"")===String((L.p||{}).rwy||"").replace(/^0/,"")&&distNm(own,e)<.5);}); }
// What the airplane's path meets in the next minute; a warning inside 30 s [times: I, the guide gives none]
function fltaCheck(){ if(S.gs<30||!svtIn(S)||svt.state!=="ready"||gpsLost())return null; const rwys=svtRwys(); if(fltaInhibited(rwys))return null;
 const own={lat:S.lat,lon:S.lon},down=S.vs<-300,ends=rwys.flatMap(({r})=>[{lat:r[1],lon:r[2]},{lat:r[5],lon:r[6]}]),towers=svt.obs.filter(o=>Math.abs(angDiff(brgTo(own,o),S.trk))<60);
 for(let t=2;t<=60;t+=2){ const nm=S.gs*t/3600,p=destPt(own,S.trk,nm),z=S.altTrue+S.vs*t/60,near=ends.reduce((m,e)=>Math.min(m,distNm(p,e)),25),need=fltaNeed(near,down),wide=.05+.04*nm;
  if(near<=.5&&z-svtGround(p)<100)return null; // onto a runway: no clearance is needed there [Fig 6-135]
  let kind=null,at=p,over=0; for(const s of[0,-1,1]){const q=s?destPt(p,S.trk+90*s,wide):p,g=svtGround(q);if(z-g<need&&(need>0||z<g)&&g>over){kind="TERRAIN";at=q;over=g;}}
  const o=towers.find(o=>distNm(p,o)<wide+S.gs/3600&&z-o.top<need); if(o){kind="OBSTACLE";at=o;over=o.top;}
  if(kind)return{level:t<=30?"WARNING":"CAUTION",kind,at,nm:distNm(own,at),need:Math.max(need,50),impact:z<over,below:S.altTrue<over}; }
 return null; }
// The words of an alert: on the PFD and the maps, and in the pop-up [Table 6-18; for TAWS-B Table 6-22, the default ones
// of an installation]. "Below": the airplane is under what is ahead, an imminent impact [p. 386, 396]
const TAWS_SAYS={EDR:{WARNING:"PULL-UP",CAUTION:"SINK RATE"},PDA:{CAUTION:"TOO LOW - TERRAIN"},NCR:{CAUTION:"DON'T SINK"}};
function terSays(a){ if(!S.tawsB)return a.level+" - "+a.kind; if(TAWS_SAYS[a.kind])return TAWS_SAYS[a.kind][a.level]; const T=a.kind;
 if(a.level==="WARNING")return T+(a.below?" AHEAD":"")+" - PULL-UP"; return !!a.below===(T==="TERRAIN")?T+" AHEAD":"CAUTION - "+T; }
const terWord=a=>S.tawsB&&a.level==="WARNING"?"PULL UP":"TERRAIN";
// TAWS-B's own alerts. Limits read off its figures, which are TSO-C151b's: height above the ground by descent rate, height
// above the destination by distance, height by altitude lost or sink rate after takeoff [Fig 6-147, 6-149, 6-151, 6-152]
const EDR={WARNING:[[1360,50],[2380,1180],[4900,2440],[12000,4400]],CAUTION:[[1330,50],[2380,1480],[4900,3060],[12000,5500]]},
 PDA=[[.5,0],[1,115],[2,205],[3,262],[4,308],[5,350],[7,375],[9,405],[11,443],[13,497],[14,540],[14.8,610],[15,700]],NCR_LOSS=[[50,10],[700,70]],NCR_SINK=[[50,75],[700,500]];
function edrCheck(h,sink){ if(h<=50)return null; for(const level of["WARNING","CAUTION"])if(sink>=EDR[level][0][0]&&h<lineAt(EDR[level],sink))return level; return null; }
const terDest=()=>{const L=aprLoaded(),id=S.directTo||L&&L.apt||S.fpl[S.fpl.length-1],w=id&&wpt(id);return w&&w.kind==="APT"?w:null;};
const svtEnds=w=>((svt.db&&svt.db.runways||{})[w.id]||[]).flatMap(r=>[{lat:r[1],lon:r[2],ft:r[3]},{lat:r[5],lon:r[6],ft:r[7]}]);
function tawsCheck(){ if(S.gs<30||!svtIn(S)||svt.state!=="ready"||gpsLost())return null; const own={lat:S.lat,lon:S.lon},h=S.altTrue-svtGround(own),sink=-S.vs,at=own,edr=edrCheck(h,sink),
  flta=fltaCheck(),D=svt.dep; if(edr==="WARNING")return{level:edr,kind:"EDR",at,nm:0}; if(flta&&flta.level==="WARNING")return flta;
 // After takeoff: within 2 NM, under 700 feet, not turned 110 degrees [p. 398]
 const near=D&&distNm(own,D.at)<=2&&Math.abs(angDiff(S.hdg,D.hdg))<110; if(D&&!near)svt.dep=null; if(near)D.top=Math.max(D.top,S.altTrue);
 if(flta)return flta;
 const w=!near&&!S.terInh&&terDest(),E=w?svtEnds(w):[]; if(E.length&&h<700){const e=E.reduce((a,b)=>distNm(own,a)<distNm(own,b)?a:b),d=distNm(own,e);if(d>.5&&d<=15&&S.altTrue-e.ft<lineAt(PDA,d))return{level:"CAUTION",kind:"PDA",at,nm:0};}
 if(edr)return{level:edr,kind:"EDR",at,nm:0};
 return near&&h>50&&h<700&&sink>0&&(D.top-S.altTrue>=lineAt(NCR_LOSS,h)||sink>=lineAt(NCR_SINK,h))?{level:"CAUTION",kind:"NCR",at,nm:0}:null; } // which one goes first is [I]
// Off a runway: low over one and climbing. The trainer has no ground to take off from [I]
function tawsDep(){ if(svt.state!=="ready"||svt.dep||S.vs<100||S.gs<40)return; const own={lat:S.lat,lon:S.lon}; if(!svtIn(own)||S.altTrue-svtGround(own)>150)return;
 for(const{w,r}of svtRwys()){const p={lat:r[1],lon:r[2]},q={lat:r[5],lon:r[6]},len=distNm(p,q),d=distNm(p,own);if(d<=len+.3&&Math.abs(Math.sin(angDiff(brgTo(p,own),brgTo(p,q))*RAD)*d)<.1){svt.dep={at:own,hdg:S.hdg,top:S.altTrue,apt:w.id};return;}} }
// Its test, from the page menu and not above 30 knots [p. 400]; how long it takes is [I]
const terTesting=()=>S.terTest!=null&&S.time-S.terTest>=0&&S.time-S.terTest<5;
function svtStep(){ if(svt.state!=="ready"||svt.stepAt!=null&&Math.abs(S.time-svt.stepAt)<.5)return; svt.stepAt=S.time;
 if(S.tawsB)tawsDep(); const a=S.tawsB?tawsCheck():fltaCheck(),was=S.terAlert,k=x=>x?terSays(x):""; S.terAlert=a;
 if(k(a)!==k(was))S.mfd.terPop=!!a&&S.mfd.page!=="TERRAIN"; }
// The pop-up on the MFD: CLR back to the page, ENT to the terrain page [guide p. 385, 394, Fig 6-133, 6-145]
function terPopKey(lab){ if(!S.mfd.terPop||lab!=="CLR"&&lab!=="ENT")return false; S.mfd.terPop=false; if(lab==="ENT")setMfdPage("TERRAIN"); return true; }
const terCol=a=>a.level==="WARNING"?["#FF2000",C.w]:[C.yel,C.blk];
function drawTerPop(c){ const a=S.terAlert; if(!S.mfd.terPop||!a)return; const x=608,y=560,w=410,h=176,m=x+w/2,[bg,fg]=terCol(a),p=terSys().page;
 raised(c,x,y,w,h);rect(c,x+6,y+6,w-12,h-12,"#202020");txt(c,"TERRAIN ALERT",m,y+22,17,C.w,"c");
 rect(c,m-130,y+36,260,24,bg);txt(c,terSays(a),m,y+48,17,fg,"c");
 [`Press "ENT" for ${p} page`,'Press "CLR" for previous page',`The ${p} page provides a means`,`to inhibit ${p} functionality.`].forEach((s,i)=>txt(c,s,m,y+76+22*i+(i>1?6:0),14,C.w,"c")); }
// What it has to say of itself: the annunciation, its colors, and the words in the middle of its page [Table 6-19, 6-23]
function terStatus(){ const n=terSys(); if(!n.ann||svt.state==="loading")return null; const yel=[C.blk,C.yel],a=S.terAlert;
 if(terTesting())return[n.ann+" TEST",C.blk,C.w,n.long+" TEST"]; if(svt.state==="failed")return[n.ann+" FAIL",...yel,n.long+" FAIL"];
 if(gpsLost())return[n.ann+" N/A",...yel,"NO GPS POSITION"]; if(!svtIn(S))return[n.ann+" N/A",...yel];
 if(a)return[terWord(a),...terCol(a).reverse()]; return S.terInh||S.gs>=30&&fltaInhibited()?[n.ann+" INH",C.blk,C.w]:null; }
// Upper left of the altimeter, and under the legend on the MFD [Fig 6-133, 6-134, 8-10]
const TER_ANN_H=25;
function drawTerAnn(c,x=604,y=39,w=92,h=21){ const t=terStatus(); if(!t)return false; rect(c,x,y,w,h,t[2],C.blk);rect(c,x+1,y+1,w-2,h-2,null,C.w);txt(c,t[0],x+w/2,y+h/2,17,t[1],"c"); return true; }

// ---- The terrain page: heading up, without the basemap [guide p. 383-384, 392-393, Fig 6-131, 6-132, measured] ----
const TER_RINGS=RANGE_STEPS.map((r,i)=>r>=1&&r<=200?i:-1).filter(i=>i>=0); // 1 to 200 NM
const terRange=()=>S.mfd.terRange??=RANGE_STEPS.indexOf(10);
// The range shown: that set, or closer in to a potential impact point [p. 383]
function terShown(){ const k=terRange(),a=S.terAlert; if(!a||!a.nm)return k; return Math.min(k,TER_RINGS.find(i=>RANGE_STEPS[i]>=a.nm*1.1)??k); }
function terZoom(d){ S.mfd.terRange=clamp(terRange()+d,TER_RINGS[0],TER_RINGS[TER_RINGS.length-1]); }
function drawTerrainPage(c){ const m=S.mfd,arc=m.terView==="ARC",box=[151,56,873,686],cx=587.5,cy=arc?647:399,r=arc?484:335,far=RANGE_STEPS[terShown()],scale=r/far,noHdg=hdgFail(),up=noHdg?S.trk:S.hdg,rot=up+S.magvar,valid=!noPos()&&!gpsLost();
 const orient=m.orient,pan=[mapPan,m.panX,m.panY]; m.orient=noHdg?"TRK-UP":"HDG-UP"; mapPan={panX:0,panY:0};
 c.save();c.beginPath();c.rect(...box);c.clip();rect(c,...box,C.blk);
 try{ const v=[cx,cy,scale,rot,0,0];
  if(valid){ if(topoReady()){const how={alt:Math.round(S.altTrue/20)*20};if(svt.wide&&!topoCovers(box,v))drawTopo(c,box,v,how,svt.wide);drawTopo(c,box,v,how);}
   else if(svt.state==="none")rect(c,...box,`rgb(${terrainColor(0,S.altTrue)})`); // land taken to be at sea level [U]
   if(m.terAv)drawMapSymbols(c,cx,cy,scale,box,[[box[0]+763,56,1024,160],[box[0]+763,640,1024,742]]); // airports and navaids for reference
   drawObstacles(c,cx,cy,scale,rot,box,far); }
  // Its rings, or the arc of 120 degrees
  const say=(nm,x,y)=>{const t=String(nm),w=txtW(c,t,17)+txtW(c,"NM",14)+8;mapBox(c,x-w/2,y-11,w,22);txt(c,t,x-w/2+4,y,17,C.w);txt(c,"NM",x+w/2-3,y+1.5,14,C.w,"r");};
  if(arc){c.beginPath();const a=60*RAD;c.moveTo(cx,cy);c.arc(cx,cy,r,-Math.PI/2-a,-Math.PI/2+a);c.closePath();for(const[k,w]of[["#303434",4],["#B8BCBE",1.5]]){c.strokeStyle=k;c.lineWidth=w;c.stroke();}say(far,cx,cy-r);}
  else for(const f of[.5,1]){const q=r*f;c.beginPath();c.arc(cx,cy,q,0,7);for(const[k,w,d]of[["#303434",4,[]],["#B8BCBE",1.5,[5,3]]]){c.strokeStyle=k;c.lineWidth=w;c.setLineDash(d);c.stroke();}c.setLineDash([]);
   for(let i=0;i<12;i++){const a=i*Math.PI/6,z=i%3?5:8;rect(c,cx+Math.sin(a)*q-z/2,cy-Math.cos(a)*q-z/2,z,z,C.w);}say(+(far*f).toPrecision(3),cx+q*.707,cy-q*.707);}
  if(valid)drawImpact(c,cx,cy,scale,rot); drawOwnshipMap(c,cx,cy,0,true);
 } finally{ m.orient=orient;mapPan=pan[0]; }
 // North, which way is up, and the altitude of the GPS
 c.save();c.translate(203,110);c.rotate(-up*RAD);poly(c,[[0,-19],[14,16],[0,8],[-14,16]],"#A0A0A0",C.w,1);c.restore();txt(c,"N",203,111,14,C.blk,"c");
 mapBox(c,929,57,94,27);txt(c,noHdg?"TRK UP":"HDG UP",976,71,14,C.w,"c");
 mapBox(c,929,86,94,62);txt(c,"GPS ALT",976,99,14,C.w,"c");txt(c,"GSL",976,115,14,C.w,"c");{const t=valid?U.alt(Math.round(S.altTrue/10)*10):"_____FT";txt(c,t,976,135,17,C.cyn,"c");}
 const t=terStatus(),A=t?TER_ANN_H:0;drawTerrainLegend(c,1023-TER_LEGEND[0],741-TER_LEGEND[1]-A);if(t)drawTerAnn(c,1023-TER_LEGEND[0],741-A,TER_LEGEND[0],A);
 if(t&&t[3]){const w=txtW(c,t[3],20)+16;rect(c,cx-w/2,cy+46,w,28,C.blk);txt(c,t[3],cx,cy+60,20,C.yel,"c");} else if(!valid)drawNoGps(c,cx,cy+60,20);
 c.restore(); }
// The potential impact point on a map [Table 6-17]
function drawImpact(c,cx,cy,scale,rot){ const a=S.terAlert; if(!a||!a.nm)return; const[x,y]=proj(a.at,cx,cy,scale,rot);
 for(const[col,w]of[[C.blk,7],[a.level==="WARNING"?"#FF2000":C.yel,3.5]]){LN(c,x-9,y-9,x+9,y+9,col,w);LN(c,x-9,y+9,x+9,y-9,col,w);} }

// What the PFD shows, as two dashed lines on the Navigation Map [guide p. 499-500]
function drawFov(c,x,y,deg){ c.save();c.setLineDash([8,6]);for(const px of[-SVT_CX,1024-SVT_CX]){const a=(deg-90)*RAD+Math.atan(px/SVT_F);LN(c,x,y,x+1400*Math.cos(a),y+1400*Math.sin(a),C.w,1.5);}c.restore(); }
const SVT_KEYS={PATHWAY:"path","SYN TERR":"terr","HRZN HDG":"hrzn",APTSIGNS:"signs"};

// --- The picture behind the PFD ---
function svtDraw(c){ const cam=svtCam(),k=Math.min(2,Math.max(1,(c.canvas&&c.canvas.width||1024)/1024)),alert=S.terAlert&&S.terAlert.kind==="TERRAIN"?S.terAlert:null;
 const im=svtRender(cam,k,alert); if(im)c.drawImage(im,0,0,1024,SVT_H);
 const L=aprLoaded(),on=!!L&&S.proc.active,apts=svtApts();
 const rwys=svtRwys().map(x=>({...x,apr:on&&L.apt===x.w.id&&[x.r[0],x.r[4]].some(id=>id.replace(/^0/,"")===String((L.p||{}).rwy||"").replace(/^0/,""))}));
 for(const x of rwys.sort((a,b)=>a.apr-b.apr||distNm(cam,b.w)-distNm(cam,a.w)))svtRunway(c,cam,x.r,x.apr);
 const hit=S.terAlert&&S.terAlert.kind==="OBSTACLE"?S.terAlert.at:null;
 for(const o of svt.obs.filter(o=>o===hit||o.top>S.altTrue-1000&&distNm(cam,o)<10).sort((a,b)=>(a===hit)-(b===hit)||distNm(cam,b)-distNm(cam,a)))if(o===hit||!svtHidden(cam,o,o.top))svtTower(c,cam,o,o===hit?S.terAlert.level:null);
 svtTraffic(c,cam);
 // Not behind the airspeed or altitude display: signs and heading marks
 const clear=draw=>{c.save();c.beginPath();c.rect(0,0,1024,SVT_H);c.rect(153,57,87,366);c.rect(703,28,104,395);c.clip("evenodd");draw();c.restore();};
 if(S.pfd.svt.signs)clear(()=>{for(const w of apts.slice().sort((a,b)=>distNm(cam,b)-distNm(cam,a)))svtSign(c,cam,w);});
 if(S.pfd.svt.path)svtDrawBoxes(c,cam);
 c.save();c.translate(SVT_CX,SVT_CY);c.rotate(-S.roll*RAD);c.translate(0,SVT_F*Math.tan(S.pitch*RAD));LN(c,-1400,0,1400,0,C.w,2);c.restore(); // Zero Pitch Line, all across
 if(S.pfd.svt.hrzn)clear(()=>{for(let h=30;h<=360;h+=30){const v=svtSee(cam,[Math.sin((h+S.magvar)*RAD),Math.cos((h+S.magvar)*RAD),0]);if(v[2]<.3)continue;const[x,y]=svtXY(v);if(x<-20||x>1044)continue;
  c.save();c.translate(x,y);c.rotate(-S.roll*RAD);LN(c,0,-6,0,0,"#DCE6FF",1.5);svtText(c,String(h),0,-14,14,"#DCE6FF",2);c.restore();}}); }
// Flight path marker, above 30 knots: where the airplane is going, wind and all [guide p. 495]
function svtFpm(c){ if(!(S.gs>30)||!trkAvail())return; const cam=svtCam(),t=trueTrk()*RAD,g=Math.atan2(S.vs,S.gs*101.27),v=svtSee(cam,[Math.sin(t)*Math.cos(g),Math.cos(t)*Math.cos(g),Math.sin(g)]);
 if(v[2]<.3)return; const[x,y]=svtXY(v);
 for(const[col,w]of[["rgba(0,40,0,.85)",5],["#30E030",2.6]]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(x,y,11.5,0,7);c.stroke();LN(c,x-25,y,x-11.5,y,col,w);LN(c,x+11.5,y,x+25,y,col,w);LN(c,x,y-23,x,y-11.5,col,w);} }
if(typeof TERRAIN!=="undefined")svtLoad(TERRAIN);
