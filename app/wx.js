"use strict";
/* Weather data link: the data [guide p. 290-321]; how it looks is in wxmap.js. Every source is public
   and lets a web page read it (CORS), most of them U.S. government works:
   - NEXRAD, echo tops: NOAA/NWS MRMS mosaic (opengeo.ncep.noaa.gov), rain or snow from its precipitation type
   - Cloud tops: GOES infrared (NOAA nowCOAST), its temperature looked up in Open-Meteo's profile [I]
   - Lightning: NOAA/NWS strike density, 5 mile cells (nowCOAST). It has the places, not each strike
   - METAR, TAF, PIREP, storm cells, G-AIRMET, convective SIGMET, fronts: Iowa State's IEM
   - SIGMET, warnings: api.weather.gov. Cyclones: NHC. Winds, freezing levels, city forecast: Open-Meteo
   No source a page can read has icing, turbulence, AIREPs or TFRs: those are N/A, unless the host of the page
   serves them itself (fetchWeather({server}), docs/embedding.md).
   Each product has its own state in WX.live. Once one is live, one that isn't is N/A. Without a network
   all of it is a made-up day, labelled SAMPLE DATA. Training only, not for navigation. */
const WX_EXPIRY={NEXRAD:30,"ECHO TOP":30,"CLD TOP":60,LTNG:30,"CELL MOV":30,"SIG/AIR":60,METAR:90,CITY:90,SFC:60,"FRZ LVL":120,
 WIND:90,COUNTY:60,CYCLONE:60,ICNG:90,PIREP:90,AIREP:90,TURB:180,TFR:60,TAF:60}; // minutes [guide Table 6-1]
const WX_NONE=["ICNG","TURB","AIREP","TFR"]; // only a host's own server has them
const WX_LEVEL={ICNG:"icing",TURB:"turbulence"}; // these are read for an altitude, when it is chosen
let wxServer=null;
const wxFrom=url=>{wxServer=url||null;};
const WX_CAT_COL={VFR:"#00FFFF",MVFR:"#00FF00",IFR:"#FFFF00",LIFR:"#FF00FF",UNKNOWN:"#A0A4A6"}; // METAR flags [guide Fig 6-27]
const WX_DBZ_COL="8e837a908670928968938c5e9590569995599f9c63a5a26daba976b0b080b6b78abcbd93c3c49dc9cba7d0d2b1cdcfb4c6cab4bfc3b4b9beb4b2b7b4acb2b4a6acb4a1a7b49ba2b4969cb58d95b3838eb07987ae707fab6578a85e72a7586da55269a34b64a1455f9f4669a54c79af5188b85798c25ca8cc5cb3c959babf57c3b755cbad53d3a548d68e3bd6722dd65520d63912d61c0dcb130dbb120cac110b9c100b8c0f0a820e0a7a0d09710b09690a0960092b70085c8a058ea504bfbf02f0da00fcdb06f8d20ff3c818efbf22ebb52bedb327f1b21ef5b215f9b10bfeb103f20202df0506cc0809ba0c0ca70f10a40e0ea70a0baa0708ad0404b00101fbebfef5d0feefb4fdea98fde47cfce774fcec74fdf274fdf774fefd75ffa000f69000ee7f00e56e00dd5e00d4"; // from -25 dBZ, one by one
const WX_TOP_COL="8084847e89897c8d8e7b9293799697799c9d79a2a379a9aa79afb179b5b77abbbd7bc1c37dc7c97fcdcf81d3d684dadd87e0e38be7ea8eedf191f4f811007e14007f17007f1900801c00811e008e2000a52200bc2500d62700ee4a871851921b579e1e5faa2165b5236dc22774ce2a7bda2d83e63089f13386862e90912d9c9c2ca6a72bb0b12abcbd2cc9ca2fd7d833e4e536f3f43a7208097c090a870b0c910d0e9b0f10a51011b11213bc1516c61617d11819c2c2c2c7c7c7cdcdcdd3d3d3d8d8d8dededee3e3e3eaeaeaf0f0f0f5f5f5a300bda500bfa700c2aa00c5ab00c6ad00c9b000cbb200ceb400d1b600d3"; // from the ground, every 1,000 ft
const WX_SITES=[46,67.8,43.9,70.3,42,71.1,40.9,72.9,44.5,73.2,42.6,74.1,39.9,74.4,38.8,75.4,43.8,75.7,42.2,76,34.8,76.9,37,77,39,77.5,40.9,78,34,78.4,35.7,78.5,42.9,78.7,40.5,80.2,37,80.3,25.6,80.4,28.1,80.7,32.7,81,33.9,81.1,24.6,81.7,30.5,81.7,38.3,81.7,41.4,81.9,34.9,82.2,27.7,82.4,30.9,83,37.6,83.3,32.7,83.4,36.2,83.4,42.7,83.5,39.4,83.8,30.4,84.3,33.4,84.6,44.9,84.7,31.5,85.5,42.9,85.5,41.4,85.7,32.5,85.8,30.6,85.9,38,85.9,34.9,86.1,39.7,86.3,36.2,86.6,33.2,86.8,36.7,87.3,46.5,87.5,38.3,87.7,44.5,88.1,41.6,88.1,30.7,88.2,33.9,88.3,43,88.6,37.1,88.8,40.1,89.3,30.3,89.8,35.3,89.9,32.3,90,30.5,90.4,41.6,90.6,38.7,90.7,43.8,91.2,46.8,92.2,34.8,92.3,31.2,93,30.1,93.2,37.2,93.4,44.8,93.6,41.7,93.7,32.5,93.8,38.8,94.3,35.3,94.4,29.5,95.1,36.2,95.6,39,96.2,41.3,96.4,43.6,96.7,32.6,97.3,47.5,97.3,35.3,97.3,25.9,97.4,30.7,97.4,37.7,97.4,27.8,97.5,29.7,98,36.7,98.1,45.5,98.4,40.3,98.4,34.4,99,32.5,99.3,37.8,100,29.3,100.3,31.4,100.5,42,100.6,46.8,100.8,48.4,100.9,35.2,101.7,39.4,101.7,33.7,101.8,31.9,102.2,44.1,102.8,34.6,103.6,38.5,104.2,39.8,104.5,41.2,104.8,33.1,106.1,48.2,106.6,31.9,106.7,35.1,106.8,39.1,108.2,43.1,108.5,45.9,108.6,31.9,110.6,34.6,111.2,47.5,111.4,33.3,111.7,41.3,112.4,43.1,112.7,37.6,112.9,47,114,32.5,114.7,35.7,114.9,43.5,116.2,40.7,116.8,32.9,117,35.1,117.6,47.7,117.6,33.8,117.6,45.7,118.9,34.4,119.2,39.8,119.5,36.3,119.6,34.8,120.4,39.5,121.6,38.5,121.7,37.2,121.9,48.2,122.5,42.1,122.7,45.7,123,47.1,124.1,40.5,124.3];
function metarCat(m){ if(!m||m.vis==null&&!m.clouds.length)return "UNKNOWN"; // not enough in it [guide p. 309]
 const ceil=Math.min(99999,...m.clouds.filter(x=>["BKN","OVC","VV"].includes(x.cover)).map(x=>x.base)),vis=m.vis==null?99:m.vis;
 if(ceil<500||vis<1)return "LIFR"; if(ceil<1000||vis<3)return "IFR";
 if(ceil<=3000||vis<=5)return "MVFR"; return "VFR"; }
function parseMetar(raw,id){ // raw METAR -> decoded fields (presentation decode)
 const m={id,raw,clouds:[],wx:[]}; if(!raw)return m;
 const t=raw.split(/\s+/); let i=t[0]==="METAR"||t[0]==="SPECI"?1:0;
 m.id=t[i++]||id; const tm=t[i++]; if(tm&&/^\d{6}Z$/.test(tm))m.time=tm;
 if(t[i]==="AUTO"||t[i]==="COR")i++;
 let w=/^(VRB|\d{3})(\d{2,3})(?:G(\d{2,3}))?KT$/.exec(t[i]||"");
 if(w){m.wdir=w[1]==="VRB"?null:+w[1];m.wspd=+w[2];m.wgust=w[3]?+w[3]:null;i++;}
 if(/^\d{3}V\d{3}$/.test(t[i]||""))i++;
 const whole=/^\d$/.test(t[i]||"")&&/^\d\/\d+SM$/.test(t[i+1]||"")?+t[i++]:0,v=/^[MP]?(\d+)(?:\/(\d+))?SM$/.exec(t[i]||""); // "1 1/2SM", "M1/4SM"
 if(v){m.vis=whole+v[1]/(v[2]||1);i++;}
 for(;i<t.length;i++){const s=t[i];
  const cl=/^(FEW|SCT|BKN|OVC|VV)(\d{3})/.exec(s);
  if(cl){m.clouds.push({cover:cl[1],base:+cl[2]*100});continue;}
  if(s==="SKC"||s==="CLR"||s==="NSC"){m.clouds.push({cover:s,base:99999});continue;}
  const td=/^(M?\d{2})\/(M?\d{2})$/.exec(s);
  if(td){m.temp=+td[1].replace("M","-");m.dewp=+td[2].replace("M","-");continue;}
  const a=/^A(\d{4})$/.exec(s); if(a){m.altim=+a[1]/100;continue;}
  if(s==="RMK")break;
  if(/^[+-]?[A-Z]{2,}$/.test(s)&&s!=="NOSIG")m.wx.push(s); }
 m.cat=metarCat(m); return m; }
/* Sample fixture: a plausible frontal day so every product demonstrates.
   Ages are minutes-before-load so the age box behaves like the real thing. */
const _wxNow=Date.now();
const WX={
 source:"SAMPLE",fetchedAt:null,error:null,
 ages:{NEXRAD:7,"ECHO TOP":12,"CLD TOP":22,LTNG:4,"CELL MOV":9,"SIG/AIR":18,PIREP:12,TAF:20,
       METAR:24,CITY:28,SFC:11,"FRZ LVL":26,WIND:15,COUNTY:11,CYCLONE:20},
 metars:{},tafs:{},tafHref:{},windGrid:[],wind:[],grids:{},ltng:[],cells:[],
 sigair:[],county:[],frz:[[]],sfc:[],sfcFcst:{},city:[],pireps:[],cyclones:[],aireps:[],tfrs:[],levels:{},live:{}, // live[PROD]={src,at,fetchedAt,cn?}
};
// The sample's showers: where, how wide in NM, and how strong in the middle
const WX_BLOBS=[[41.25,-74.75,16,51],[41.05,-74.55,11,44],[40.85,-75.05,13,40],[41.45,-74.35,9,35],[40.55,-74.85,8,30]];
function wxSampleDbz(lat,lon){ let z=0; for(const[a,o,r,top]of WX_BLOBS){ const y=(lat-a)*60,x=(lon-o)*45.4,d=Math.hypot(x,y*1.4); if(d<=r)z=Math.max(z,top-d/r*30+((Math.floor(x*1.3)*7+Math.floor(y*1.3)*13)%5+5)%5-2); } return z; }
function wxSample(){
 const raw={
  KCDW:"METAR KCDW 201853Z 27012G20KT 10SM SCT045 BKN090 08/M02 A2987 RMK AO2",
  KTEB:"METAR KTEB 201851Z 26010KT 10SM FEW050 SCT110 09/M01 A2988 RMK AO2",
  KMMU:"METAR KMMU 201853Z 28008KT 10SM SCT050 07/M03 A2987 RMK AO2",
  KEWR:"METAR KEWR 201851Z 25014G22KT 10SM SCT060 BKN120 10/00 A2986 RMK AO2",
  KJFK:"METAR KJFK 201851Z 24016KT 10SM FEW055 11/01 A2985 RMK AO2",
  KLGA:"METAR KLGA 201851Z 25013KT 10SM SCT055 10/00 A2986 RMK AO2",
  KHPN:"METAR KHPN 201853Z 27009KT 10SM SCT048 BKN100 07/M02 A2988 RMK AO2",
  KSWF:"METAR KSWF 201853Z 29010KT 10SM BKN045 OVC080 05/M03 A2990 RMK AO2",
  KFRG:"METAR KFRG 201853Z 24011KT 10SM FEW060 10/00 A2985 RMK AO2",
  KISP:"METAR KISP 201853Z 25012KT 9SM SCT050 BKN090 09/00 A2985 RMK AO2",
  KBDR:"METAR KBDR 201852Z 26010KT 10SM SCT055 08/-01 A2987 RMK AO2",
  KHVN:"METAR KHVN 201853Z 27008KT 10SM FEW050 08/-02 A2988 RMK AO2",
  KDXR:"METAR KDXR 201853Z 28007KT 10SM SCT060 06/M03 A2989 RMK AO2",
  KPOU:"METAR KPOU 201853Z 29009KT 10SM BKN050 06/M03 A2990 RMK AO2",
  KBLM:"METAR KBLM 201853Z 26013KT 10SM SCT060 10/01 A2985 RMK AO2",
  KTTN:"METAR KTTN 201853Z 27011KT 10SM FEW055 10/-01 A2986 RMK AO2",
  KABE:"METAR KABE 201851Z 28012G18KT 8SM -RA BKN035 OVC060 07/02 A2984 RMK AO2",
  KAVP:"METAR KAVP 201853Z 29010KT 6SM BR BKN025 OVC045 04/01 A2988 RMK AO2",
  KALB:"METAR KALB 201851Z 30012KT 10SM SCT050 BKN090 04/M04 A2992 RMK AO2",
  KPHL:"METAR KPHL 201854Z 26012KT 10SM SCT065 11/00 A2984 RMK AO2",
  KMGJ:"METAR KMGJ 201853Z 29008KT 10SM BKN055 05/M03 A2990 RMK AO2",
  KLDJ:"METAR KLDJ 201853Z 25010KT 10SM FEW060 10/00 A2986 RMK AO2",
  // a couple of worse ones so flag colours demonstrate
  KMSV:"METAR KMSV 201853Z 30008KT 2SM -SN BR OVC008 M01/M03 A2991 RMK AO2",
  KFWN:"METAR KFWN 201853Z 29006KT 4SM BR BKN018 03/01 A2990 RMK AO2",
 };
 for(const id in raw)WX.metars[id]=parseMetar(raw[id],id);
 WX.tafs={KCDW:"TAF KCDW 201730Z 2018/2124 27012G22KT P6SM SCT050 BKN100 FM210200 30008KT P6SM SKC",
  KTEB:"TAF KTEB 201730Z 2018/2124 26012KT P6SM SCT060 FM210300 31009KT P6SM FEW120",
  KEWR:"TAF KEWR 201730Z 2018/2124 25014G24KT P6SM SCT060 BKN120 FM210200 30010KT P6SM SCT100"};
 // Winds aloft sample stations (FB-style): levels ft -> [dir,kt,tempC]
 const LV=[0,3000,6000,9000,12000];
 const stn=(id,lat,lon,base)=>({id,lat,lon,levels:LV.map((ft,i)=>({ft,
   dir:(base[0]+i*8)%360,kt:base[1]+i*7,temp:base[2]-i*6}))});
 WX.windGrid=[stn("JFK",40.64,-73.78,[260,14,9]),stn("ALB",42.75,-73.80,[290,12,3]),
  stn("BDL",41.94,-72.68,[275,11,5]),stn("ABE",40.65,-75.44,[280,13,7]),
  stn("AVP",41.34,-75.72,[295,12,3]),stn("ACY",39.46,-74.58,[255,13,10]),
  stn("SWF",41.50,-74.10,[285,11,4]),stn("BDR",41.16,-73.13,[265,11,7])];
 for(let y=-14;y<=14;y++)for(let x=-14;x<=14;x++){const lat=41.1+y*.05+(x*7%5)*.008,lon=-74.75+x*.06+(y*11%7)*.007;if(wxSampleDbz(lat,lon)>=38)WX.ltng.push({lat,lon});}
 WX.cells=[{lat:41.25,lon:-74.75,dir:65,kt:28},{lat:40.85,lon:-75.05,dir:60,kt:22}];
 WX.sigair=[
  {kind:"SIGMET",id:"CONVECTIVE SIGMET 12E",poly:[[41.45,-75.05],[41.45,-74.35],[40.95,-74.35],[40.95,-75.15]],
   text:"CONVECTIVE SIGMET 12E VALID UNTIL 2155Z NJ NY FROM 30WNW SAX-20NNE SAX-10SE SAX-20SW SAX-30WNW SAX AREA TS MOV FROM 24025KT. TOPS TO FL380. HAIL TO 1 IN...WIND GUSTS TO 50KT POSS."},
  {kind:"AIRMET",hz:"IFR",id:"AIRMET SIERRA UPDT 3",poly:[[42.1,-74.9],[42.1,-73.4],[41.2,-73.4],[41.2,-74.9]],
   text:"AIRMET SIERRA FOR IFR AND MTN OBSCN VALID UNTIL 2200Z. CEILINGS BELOW 010/VIS BELOW 3SM BR. CONDS CONTG BYD 2200Z THRU 0400Z."},
  {kind:"AIRMET",hz:"TURB",id:"AIRMET TANGO UPDT 2",poly:[[41.0,-75.3],[41.0,-73.9],[40.2,-73.9],[40.2,-75.3]],
   text:"AIRMET TANGO FOR TURB VALID UNTIL 2200Z. MOD TURB BLW 120. CONDS CONTG BYD 2200Z."}];
  WX.county=[{kind:"TSTORM",where:"WARREN COUNTY",lat:40.86,lon:-75.0}];
 WX.pireps=[{lat:41.0,lon:-73.9,at:_wxNow-12*60e3,urgent:false,aircraft:"C172",fl:5500,report:"HPN UA /OV HPN270010/TM 1841/FL055/TP C172/SK SCT045/TA 04/TB LGT"},
  {lat:41.3,lon:-74.5,at:_wxNow-25*60e3,urgent:true,aircraft:"B738",fl:14000,report:"SAX UUA /OV SAX330020/TM 1828/FL140/TP B738/TA M08/IC MOD RIME/TB MOD CHOP/RM DURC"}];
 WX.city=[["ALBANY",42.65,-73.75,[["RAIN",44,31],["SNOW",35,24],["CLOUDY",38,26]]],["NEW YORK",40.71,-74.01,[["PART",52,38],["RAIN",49,37],["SUNNY",45,33]]],
  ["PHILADELPHIA",39.95,-75.17,[["PART",54,37],["RAIN",51,36],["SUNNY",47,32]]],["SCRANTON",41.41,-75.66,[["TSTORM",47,33],["CLOUDY",40,28],["PART",41,27]]],["HARTFORD",41.77,-72.67,[["WINDY",50,34],["RAIN",46,33],["SUNNY",43,29]]]].map(([n,lat,lon,days])=>({n,lat,lon,days}));
 WX.frz=[[{ft:6000,pts:[[42.3,-75.2],[41.8,-74.6],[41.3,-74.1],[40.9,-73.7],[40.5,-73.4]]},
         {ft:8000,pts:[[42.3,-74.4],[41.8,-73.9],[41.3,-73.5],[40.9,-73.1]]},
         {ft:4000,pts:[[42.3,-75.9],[41.8,-75.3],[41.3,-74.9],[40.9,-74.5],[40.5,-74.2]]}]];
 WX.sfc=[{kind:"COLD",pts:[[42.4,-74.2],[41.9,-74.45],[41.4,-74.6],[40.9,-74.85],[40.4,-75.1],[39.9,-75.3]]},
         {kind:"WARM",pts:[[40.4,-75.1],[40.25,-74.5],[40.15,-73.9],[40.1,-73.3]]}];
 WX.cyclones=[{name:"SAMPLE",lat:38.6,lon:-71.8,when:"20/18:00",track:[[38.6,-71.8],[39.4,-71.2],[40.3,-70.4],[41.2,-69.5]],times:[null,"21/06:00","21/18:00","22/06:00"]}];
}
wxSample();
function wxMarkLive(prod,src,at,more){WX.live[prod]={src,at:at||Date.now(),fetchedAt:Date.now(),...more};WX.source="LIVE";WX.fetchedAt=Date.now();}
// What is known of a product: for icing and turbulence, at the altitude chosen
const wxLiveRec=prod=>WX_LEVEL[prod]?WX.levels[prod+wxAlt(prod)]:WX.live[prod];
function wxIsLive(prod){return !!wxLiveRec(prod);}
// Not available: no source, or it can't be reached while others can
const wxNA=prod=>!wxLiveRec(prod)&&(WX_NONE.includes(prod)||WX.source==="LIVE");
const wxSourceShort=()=>WX.source==="LIVE"?"":"SAMPLE DATA";
// The age is from when a product was put together: yellow past half of its expiry, gone at it [guide p. 291]
function wxAgeMin(prod,cn){ const lv=wxLiveRec(prod); return lv?Math.max(0,(Date.now()-(cn?lv.cn:lv.at))/60000):(WX.ages[prod]??0)+(Date.now()-_wxNow)/60000; }
function wxExpired(prod){return wxNA(prod)||wxAgeMin(prod)>=(WX_EXPIRY[prod]||60);}
// One station's METAR, or nothing: the product expiring removes it [guide p. 291],
// and so does its own observation reaching the METAR expiry, however fresh the
// product is from other stations. The sample has no observation time; its age
// is the product's.
function wxMetar(id){ const m=WX.metars[id]; if(!m||wxExpired("METAR"))return null;
 return m.at!=null&&(Date.now()-m.at)>=WX_EXPIRY.METAR*60e3?null:m; }
/* Winds aloft at a point and altitude, linear between the levels: between the four points around it, or
   by distance from the sample's stations. {dir (true), kt, temp, src} */
function wxLevelAt(p,ft){ const L=p.levels; let i=0;while(i<L.length-2&&ft>L[i+1].ft)i++; const a=L[i],b=L[Math.min(i+1,L.length-1)],f=b.ft>a.ft?clamp((ft-a.ft)/(b.ft-a.ft),0,1):0,u=(l,q)=>-l.kt*Math[q](l.dir*Math.PI/180);
 return[u(a,"sin")+(u(b,"sin")-u(a,"sin"))*f,u(a,"cos")+(u(b,"cos")-u(a,"cos"))*f,a.temp+(b.temp-a.temp)*f]; }
function windAloft(lat,lon,ft){ const sum=[0,0,0];let sw=0;const add=(p,w)=>{if(!w)return;const v=wxLevelAt(p,ft);sum.forEach((_,k)=>sum[k]+=v[k]*w);sw+=w;};
 const g=WX.wind.find(q=>lat>=q.lat&&lat<=q.lat+q.dla*(q.ny-1)&&lon>=q.lon&&lon<=q.lon+q.dlo*(q.nx-1));
 if(g){const y=(lat-g.lat)/g.dla,x=(lon-g.lon)/g.dlo,j=Math.min(Math.floor(y),g.ny-2),i=Math.min(Math.floor(x),g.nx-2),fy=y-j,fx=x-i,P=(b,a)=>g.p[(j+b)*g.nx+i+a];
  add(P(0,0),(1-fy)*(1-fx));add(P(0,1),(1-fy)*fx);add(P(1,0),fy*(1-fx));add(P(1,1),fy*fx);}
 else for(const p of WX.windGrid)add(p,1/Math.max(4,distNm({lat,lon},p))**2);
 if(!sw)return null; const[x,y,t]=sum.map(v=>v/sw),dir=wrap360(Math.atan2(x,y)*180/Math.PI+180);
 return{dir:Math.round(dir)||360,kt:Math.round(Math.hypot(x,y)),temp:Math.round(t),src:WX.live.WIND?"OPEN-METEO":"SAMPLE"}; }
/* Per-leg wind: component along DTK, GS from TAS, ETE. Planned altitude =
   leg ALT constraint else ALT bug. */
function legWind(i){const a=wpt(S.fpl[i]),b=wpt(S.fpl[i+1]);if(!a||!b)return null;
 const alt=S.mfd.legAlt&&S.mfd.legAlt[i+1]||S.altBug;
 const w=windAloft((a.lat+b.lat)/2,(a.lon+b.lon)/2,alt);if(!w)return null;
 const dtk=brgTo(a,b),dis=distNm(a,b); // winds aloft are from true north
 const head=w.kt*Math.cos((w.dir-dtk-S.magvar)*Math.PI/180); // + headwind
 const cross=w.kt*Math.sin((w.dir-dtk-S.magvar)*Math.PI/180);
 const gs=Math.max(30,S.tas-head);
 return{...w,alt,dtk:Math.round(dtk),dis,head:Math.round(head),cross:Math.round(cross),
        gs:Math.round(gs),ete:dis/gs}; }
/* ---- Cells: radar, echo tops and cloud tops as values. NOAA sends pictures; a color is looked up in the
   layer's own scale, and drawn again in the unit's. 2 km close to the airplane [guide p. 300], larger over
   the whole country: MRMS goes to 55 N, where the unit's coverage ends too [guide p. 301] ---- */
const WX_NC=255; // no radar coverage
const WX_RADAR=["#00DB00","#009500","#FFFF00","#FFD700","#FFA500","#EE7600","#FF1A1A","#FFBBFF","#F860F8","#FF00FF","#EE00EE","#FF1493","#F80060","#C71585","#98F5FF","#87CEFF","#1C86EE","#0000EE","#0000CD","#00008B","#000080"]; // rain, mixed, snow, from 10 dBZ up [guide Fig 6-11]
const wxGrid=(west,north,dx,dy,w,h,fill=WX_NC)=>({west,north,dx,dy,w,h,v:new Uint8Array(w*h).fill(fill)});
const wxGrids=f=>[wxGrid(+(S.lon-6.6).toFixed(1),+(S.lat+5).toFixed(1),.0236,.018,560,556,f),wxGrid(-130,55,.05,.04,1400,875,f)];
// A radar sees 250 NM [guide p. 298]
function wxCovered(g){ for(let k=0;k<WX_SITES.length;k+=2){ const la=WX_SITES[k],lo=-WX_SITES[k+1],R=250/60,y1=Math.min(g.h-1,Math.floor((g.north-la+R)/g.dy));
  for(let y=Math.max(0,Math.ceil((g.north-la-R)/g.dy));y<=y1;y++){ const d=g.north-(y+.5)*g.dy-la,hw=Math.sqrt(Math.max(R*R-d*d,0))/Math.cos((la+d/2)*Math.PI/180),x0=clamp(Math.floor((lo-hw-g.west)/g.dx),0,g.w),x1=clamp(Math.ceil((lo+hw-g.west)/g.dx),0,g.w);
   if(x1>x0)g.v.fill(0,y*g.w+x0,y*g.w+x1); } } return g; }
// The nearest color of a scale, given as one string of hex; each color is only looked up once
function wxScale(hex,first){ const P=hex.match(/../g).map(h=>parseInt(h,16)),known=new Map();
 return(r,g,b)=>{ const k=r<<16|g<<8|b;let v=known.get(k);if(v!==undefined)return v; let e=1e9; for(let i=0;i<P.length;i+=3){const d=(P[i]-r)**2+(P[i+1]-g)**2+(P[i+2]-b)**2;if(d<e){e=d;v=i/3+first;}} known.set(k,v);return v; }; }
const wxDbzOf=wxScale(WX_DBZ_COL,-25),wxTopOf=wxScale(WX_TOP_COL,0),WX_DBZ_LVL=[10,20,30,40,45,50,55];
// A radar cell is 1 to 7 for rain, 8 to 14 mixed, 15 to 21 snow: the seven steps of the legend [guide Fig 6-11]
const wxRadarCell=(dbz,kind)=>{let n=0;while(n<7&&dbz>=WX_DBZ_LVL[n])n++;return n&&n+7*kind;};
// Between 52 and 55 N all of it is shown as mixed [guide p. 301]; MRMS has no mixed of its own
function wxRadarFill(g,z,type){ wxCovered(g); const d=z.data,t=type&&type.data;
 for(let y=0,i=0;y<g.h;y++){ const north=g.north-(y+.5)*g.dy>52; for(let x=0;x<g.w;x++,i++){ const j=i*4; if(d[j+3]<128)continue;
  const snow=t&&t[j+3]>127&&Math.abs(t[j]-200)<14&&Math.abs(t[j+1]-200)<14&&Math.abs(t[j+2]-200)<14; g.v[i]=wxRadarCell(wxDbzOf(d[j],d[j+1],d[j+2]),north?1:snow?2:0); } } return g; }
function wxTopFill(g,z){ wxCovered(g); const d=z.data; for(let i=0,j=0;i<g.v.length;i++,j+=4)if(d[j+3]>127)g.v[i]=wxTopOf(d[j],d[j+1],d[j+2]); return g; }
// How high a cloud top is, in thousands of feet: where the air is as cold as the satellite sees it. Not much colder than
// the ground is no cloud: 12 C is [I]. Colder than all of the profile: its coldest level
function wxCloudKft(cold,sfc,ft,temp){ if(!(cold<=sfc-12))return 0; let low=0; for(let i=1;i<ft.length;i++){ if(temp(i)<=cold){const a=temp(i-1),b=temp(i);return Math.max(1,Math.round((ft[i-1]+(ft[i]-ft[i-1])*(a>b?clamp((a-cold)/(a-b),0,1):1))/1000));} if(temp(i)<temp(low))low=i; } return Math.round(ft[low]/1000); }
// Infrared gray to degrees C: the satellites' usual count scale (McIDAS), checked against eight clear and cloudy places
const wxIrC=n=>(n>176?418-n:330-n/2)-273.15;
function wxCloudFill(g,z,w){ const d=z.data,ft=w.p[0].levels.map(l=>l.ft),nl=ft.length,T=new Float32Array(w.p.length*nl); w.p.forEach((p,i)=>p.levels.forEach((l,k)=>T[i*nl+k]=l.temp));
 for(let y=0,i=0;y<g.h;y++){ const v=clamp((g.north-(y+.5)*g.dy-w.lat)/w.dla,0,w.ny-1.001),j=Math.floor(v),fy=v-j;
  for(let x=0;x<g.w;x++,i++){ if(d[i*4+3]<128)continue; const u=clamp((g.west+(x+.5)*g.dx-w.lon)/w.dlo,0,w.nx-1.001),k=Math.floor(u),fx=u-k,a=(j*w.nx+k)*nl,b=a+w.nx*nl,c=wxIrC(d[i*4]);
   const t=l=>(T[a+l]*(1-fx)+T[a+nl+l]*fx)*(1-fy)+(T[b+l]*(1-fx)+T[b+nl+l]*fx)*fy; g.v[i]=wxCloudKft(c,t(0),ft,t); } } return g; }
// The sample's cells, made when they are first needed
function wxCells(prod){ return WX.grids[prod]??=wxGrids(prod==="CLD TOP"?0:WX_NC).map(g=>{ if(prod!=="CLD TOP")wxCovered(g);
 for(let y=clamp(Math.floor((g.north-41.8)/g.dy),0,g.h),y1=clamp(Math.floor((g.north-40.3)/g.dy),0,g.h);y<y1;y++)for(let x=clamp(Math.floor((g.west+75.6)/-g.dx),0,g.w),x1=clamp(Math.floor((-73.9-g.west)/g.dx),0,g.w);x<x1;x++){
  const z=wxSampleDbz(g.north-(y+.5)*g.dy,g.west+(x+.5)*g.dx);if(z>=10)g.v[y*g.w+x]=prod==="NEXRAD"?wxRadarCell(z,0):Math.round(10+z*.55+(prod==="CLD TOP"?4:0));} return g; }); }
// The value at a point: null outside
function wxCellAt(prod,at){ for(const g of wxCells(prod)){const x=Math.floor((at.lon-g.west)/g.dx),y=Math.floor((g.north-at.lat)/g.dy);if(x>=0&&x<g.w&&y>=0&&y<g.h)return g.v[y*g.w+x];} return null; }
/* ---- live fetch (browser only; the harness gives fixtures instead) ----
   Each product by itself: one that fails doesn't affect the others. */
const WX_MRMS=l=>`https://opengeo.ncep.noaa.gov/geoserver/conus/${l}/ows`,WX_NOW=w=>`https://nowcoast.noaa.gov/geoserver/${w}/ows`;
async function wxPixels(url){ const r=await wxGet(url,30000),b=await createImageBitmap(await r.blob(),{colorSpaceConversion:"none"}),cv=document.createElement("canvas");cv.width=b.width;cv.height=b.height;
 const x=cv.getContext("2d",{willReadFrequently:true});x.drawImage(b,0,0);return x.getImageData(0,0,b.width,b.height); }
const wxShot=(at,layer,g)=>(WX.pixels||wxPixels)(at+`?service=WMS&version=1.1.1&request=GetMap&srs=EPSG:4326&format=image/png&transparent=true&layers=${layer}&bbox=${[g.west,g.north-g.h*g.dy,g.west+g.w*g.dx,g.north].map(v=>+v.toFixed(4))}&width=${g.w}&height=${g.h}`);
// When the layer's latest picture is from
async function wxShotTime(at,layer){ try{const s=await(await wxGet(at+"?service=WMS&version=1.1.1&request=GetCapabilities")).text(),i=s.indexOf(layer+"</Name>"),t=Date.parse((/<Extent name="time" default="([^"]+)"/.exec(s.slice(Math.max(i,0)))||[])[1]);return t||Date.now();}catch(e){return Date.now();} }
async function wxFetchNexrad(){ const z="conus_cref_qcd",p="conus_pcpn_typ",gs=wxGrids(),[at]=await Promise.all([wxShotTime(WX_MRMS(z),z),...gs.map(async g=>{const[a,b]=await Promise.all([wxShot(WX_MRMS(z),z,g),wxShot(WX_MRMS(p),p,g).catch(()=>null)]);wxRadarFill(g,a,b);})]);
 WX.grids.NEXRAD=gs;wxMarkLive("NEXRAD","NOAA MRMS",at,{cn:at}); }
async function wxFetchTops(){ const l="conus_neet_v18",gs=wxGrids(),[at]=await Promise.all([wxShotTime(WX_MRMS(l),l),...gs.map(async g=>wxTopFill(g,await wxShot(WX_MRMS(l),l,g)))]);
 WX.grids["ECHO TOP"]=gs;wxMarkLive("ECHO TOP","NOAA MRMS",at); }
async function wxFetchCloud(){ const l="goes_longwave_imagery",g=wxGrid(-130,55,.1,.08,700,437,0),w=WX.wind[1]; if(!w)throw new Error("no temperatures");
 const[at,z]=await Promise.all([wxShotTime(WX_NOW("satellite"),l),wxShot(WX_NOW("satellite"),l,g)]);wxCloudFill(g,z,w);WX.grids["CLD TOP"]=[g];wxMarkLive("CLD TOP","GOES",at); }
async function wxFetchLtng(){ const l="ldn_lightning_strike_density",g=wxGrid(-130,55,.08,.08,875,437,0),[at,z]=await Promise.all([wxShotTime(WX_NOW("lightning_detection"),l),wxShot(WX_NOW("lightning_detection"),l,g)]),out=[];
 for(let i=0;i<g.v.length;i++)if(z.data[i*4+3]>0)out.push({lat:g.north-(Math.floor(i/g.w)+.5)*g.dy,lon:g.west+(i%g.w+.5)*g.dx}); WX.ltng=out;wxMarkLive("LTNG","NOAA",at); }
async function wxGet(url,ms){ // fetch with timeout; throws on !ok
 const ctl=typeof AbortController!=="undefined"?new AbortController():null;
 const to=ctl?setTimeout(()=>ctl.abort(),ms||12000):null;
 try{const r=await fetch(url,ctl?{signal:ctl.signal}:undefined);
  if(!r.ok)throw new Error("HTTP "+r.status); return r;}
 finally{if(to)clearTimeout(to);} }
function wxCsv(text){ // minimal RFC4180 parser (quoted fields, commas)
 const rows=[];let row=[],f="",q=false;
 for(let i=0;i<text.length;i++){const ch=text[i];
  if(q){if(ch==='"'){if(text[i+1]==='"'){f+='"';i++;}else q=false;}else f+=ch;}
  else if(ch==='"')q=true;
  else if(ch===","){row.push(f);f="";}
  else if(ch==="\n"||ch==="\r"){if(ch==="\r"&&text[i+1]==="\n")i++;
   row.push(f);f="";if(row.length>1||row[0])rows.push(row);row=[];}
  else f+=ch;}
 if(f||row.length){row.push(f);rows.push(row);}
 if(!rows.length)return[];
 const head=rows[0].map(h=>h.trim());
 return rows.slice(1).map(r=>{const o={};head.forEach((h,i)=>o[h]=r[i]);return o;}); }
const wxNear=(lat,lon,dLat,dLon)=>Math.abs(lat-S.lat)<(dLat||2.4)&&Math.abs(lon-S.lon)<(dLon||3.0);
// The states around New York first, then the United States and Canada, which take longer and change by the hour
async function wxFetchMetar(){ const out={},add=async q=>{let last=0;const d=await(await wxGet("https://mesonet.agron.iastate.edu/api/1/currents.json?"+q,45000)).json();
  for(const row of d.data||[]){if(!row.raw||row.lat==null)continue;const id=row.raw.split(/\s+/)[0],t=Date.parse(row.utc_valid);
   if(!(t<=Date.now())||Date.now()-t>=WX_EXPIRY.METAR*60e3)continue; // its own observation has expired
   out[id]={...parseMetar("METAR "+row.raw,id),at:t};last=Math.max(last,t);} return last;};
 const old=WX.live.METAR,all=async l=>{const r=await Promise.allSettled(l.map(add));return r.map(x=>x.status==="fulfilled"?x.value:0);};
 // Merging the last fetch must not keep a station that has stopped reporting
 const kept=()=>Object.fromEntries(Object.entries(old?WX.metars:{}).filter(([,m])=>m.at!=null&&Date.now()-m.at<WX_EXPIRY.METAR*60e3));
 const near=await all(["NJ","NY","CT","PA"].map(s=>`network=${s}_ASOS`)); if(near.some(Boolean)){WX.metars={...kept(),...out};wxMarkLive("METAR","IEM",Math.max(...near),{cn:old&&old.cn,far:old&&old.far});}
 if(old&&old.far>Date.now()-28*60e3)return; const[us,ca]=await all(["US","CA"].map(c=>`networkclass=ASOS&country=${c}&minutes=90`));
 if(!near.some(Boolean)&&!us)throw new Error("no METARs"); WX.metars=us?out:{...kept(),...out};wxMarkLive("METAR","IEM",Math.max(...near,us),{cn:ca||old&&old.cn,far:us?Date.now():0}); }
const wxTafText=(text,stn)=>{ const L=text.split(/\n/).map(x=>x.trim()).filter(Boolean),i=L.findIndex(x=>/^TAF( AMD| COR)?$/.test(x)||x.startsWith("TAF "+stn)||x===stn),t=L.slice(Math.max(0,i)).join(" ").replace(/=$/,"").trim();return t.startsWith("TAF")?t:"TAF "+t; };
// One further away, when it is asked for
function wxTafAsk(id){ const h=WX.tafHref[id]; if(!h||WX.tafs[id]||typeof fetch==="undefined")return; delete WX.tafHref[id];wxGet("https://mesonet.agron.iastate.edu"+h).then(r=>r.text()).then(t=>{const x=wxTafText(t,id);if(x.length>20)WX.tafs[id]=x;}).catch(()=>{}); }
async function wxFetchTaf(){ // IEM taf_overview GeoJSON + nwstext (CORS *)
 const at=new Date().toISOString().replace(/\.\d+Z$/,"Z");
 const r=await wxGet(`https://mesonet.agron.iastate.edu/api/1/nws/taf_overview.geojson?at=${at}`,20000);
 const d=await r.json();
 WX.tafHref=Object.fromEntries((d.features||[]).map(f=>f.properties).filter(p=>p&&p.text_href).map(p=>[p.station,p.text_href]));
 const near=(d.features||[]).filter(f=>{const p=f.properties;
   return p&&p.lat!=null&&wxNear(p.lat,p.lon,1.9,2.4)&&p.text_href;})
  .sort((a,b)=>distNm({lat:S.lat,lon:S.lon},a.properties)-
                distNm({lat:S.lat,lon:S.lon},b.properties)).slice(0,14);
 const out={};let latest=0;
 await Promise.allSettled(near.map(async f=>{const p=f.properties;
  const rr=await wxGet("https://mesonet.agron.iastate.edu"+p.text_href);
  const taf=wxTafText(await rr.text(),p.station);
  if(taf.length>20){out[p.station]=taf;
   const t=Date.parse(p.utc_issued); if(t>latest)latest=t;} }));
 if(!Object.keys(out).length)throw new Error("no TAFs");
 WX.tafs=out; wxMarkLive("TAF","IEM",latest||Date.now()); }
/* SIG/AIR composite: IEM convective SIGMET + NWS aviation SIGMETs
   (non-convective; coords are [lat,lon] swapped vs GeoJSON) + IEM
   G-AIRMET KML (CONUS text AIRMETs discontinued Jan 2025; G-AIRMET is
   the successor). All CORS *, no key. AWC direct sends no ACAO. */
// The five kinds of the legend [guide Fig 6-24]. Wind shear was in AIRMET Tango with turbulence; freezing levels aren't one
const wxHazard=h=>/^IFR/i.test(h)?"IFR":/^M(oun)?t.*obsc/i.test(h)?"MTN":/turb|shear|llws/i.test(h)?"TURB":/^s(ur)?f(a)?c/i.test(h)?"WIND":/^ic/i.test(h)?"ICE":null;
const wxDayZ=t=>{const d=new Date(t).toISOString();return d.slice(8,10)+d.slice(11,13)+d.slice(14,16)+"Z";},WX_HAZARDS={ICE:"ICING",TURB:"TURBULENCE",IFR:"IFR",MTN:"MTN OBSCURATION",WIND:"SURFACE WINDS"};
function wxParseGairmet(kml,nowMs){
 const marks=[...kml.matchAll(/<Placemark[\s\S]*?<\/Placemark>/g)].map(m=>m[0]);
 const field=(blk,name)=>{const m=new RegExp(
  `<SimpleData name="${name}">([^<]*)</SimpleData>`).exec(blk);return m?m[1]:null;};
 let items=marks.map(blk=>{const cm=/<coordinates>([^<]+)<\/coordinates>/.exec(blk);
  if(!cm)return null;
  const poly=cm[1].trim().split(/\s+/).map(pair=>{const[lo,la]=pair.split(",").map(Number);
   return[la,lo];}).filter(([la,lo])=>isFinite(la)&&isFinite(lo));
  return{kind:"AIRMET",hz:field(blk,"HZTYPE"),label:field(blk,"LABEL"),
   gml:field(blk,"GML_ID"),validAt:Date.parse(field(blk,"VALID_AT")),
   issued:Date.parse(field(blk,"ISSUTIME")),wx:field(blk,"WXCOND"),poly};})
  .filter(x=>x&&x.poly.length>2);
 if(!items.length)return[];
 const snaps=[...new Set(items.map(x=>x.validAt))].sort((a,b)=>a-b);
 const past=snaps.filter(t=>t<=nowMs);
 const snap=past.length?past[past.length-1]:snaps[0];
 items=items.filter(x=>x.validAt===snap);
 const byGml={};
 for(const x of items)if(!byGml[x.gml]||x.issued>byGml[x.gml].issued)byGml[x.gml]=x;
 return Object.values(byGml).filter(x=>wxHazard(x.hz))
  .map(x=>({kind:"AIRMET",hz:wxHazard(x.hz),id:"G-AIRMET "+(x.hz||"")+" "+(x.label||""),
   poly:x.poly,text:(/shear|llws/i.test(x.hz)?"":WX_HAZARDS[wxHazard(x.hz)]+" ")+(x.wx||"").replace(/^icing /i,"").replace(/,(?=\S)/g,", ").replace(/FROM -- TO/i,"BELOW")+" VALID AT "+wxDayZ(x.validAt)})); }
async function wxFetchSigmet(){
 const now=Date.now(),iso=d=>new Date(d).toISOString().replace(/\.\d+Z$/,"Z");
 const jobs=[
  (async()=>{const r=await wxGet(
    "https://mesonet.agron.iastate.edu/geojson/convective_sigmet.py");
   const d=await r.json();const out=[];
   for(const f of d.features||[]){const p=f.properties||{},g=f.geometry;
    if(!g||g.type!=="Polygon"||!g.coordinates||!g.coordinates[0])continue;
    const poly=g.coordinates[0].map(([lo,la])=>[la,lo]);
    out.push({kind:"SIGMET",id:"CONVECTIVE SIGMET "+(p.label||""),
     seq:(p.label||"").trim(),poly,
     text:(p.narrative||"").replace(/\s+/g," ").trim()});}
   return out;})(),
  (async()=>{const r=await wxGet(
    `https://api.weather.gov/aviation/sigmets?start=${iso(now-12*3600e3)}`,20000);
   const d=await r.json();const out=[];
   for(const f of d.features||[]){const p=f.properties||{},g=f.geometry;
    if(!g||g.type!=="Polygon"||!g.coordinates||!g.coordinates[0])continue;
    if(Date.parse(p.start)>now||Date.parse(p.end)<now)continue;
    const poly=g.coordinates[0].map(([la,lo])=>[la,lo]); // NWS swaps lat/lon
    const phen=(p.phenomenon||"").split("/").pop()||"SIGMET";
    out.push({kind:"SIGMET",id:"SIGMET "+(p.sequence||"")+" "+phen,
     seq:(p.sequence||"").trim(),poly,
     text:"SIGMET "+(p.sequence||"")+" "+phen+" "+(p.fir||"")+
      " VALID UNTIL "+wxDayZ(Date.parse(p.end))});}
   return out;})(),
  (async()=>{const r=await wxGet(
    "https://mesonet.agron.iastate.edu/cgi-bin/request/gis/awc_gairmets.py"+
    `?sts=${iso(now-3*3600e3)}&ets=${iso(now+3*3600e3)}&format=kml`,20000);
   return wxParseGairmet(await r.text(),now);})()];
 const res=await Promise.allSettled(jobs);
 const ok=res.filter(r=>r.status==="fulfilled");
 if(!ok.length)throw new Error("SIG/AIR all sources failed");
 let out=ok.flatMap(r=>r.value);
 // dedupe convective duplicates (IEM narrative wins over NWS)
 const seen=new Set();out=out.filter(x=>{if(!x.seq)return true;
  if(seen.has(x.seq))return false;seen.add(x.seq);return true;});
 WX.sigair=out;
 wxMarkLive("SIG/AIR","IEM+NWS+G-AIRMET"); }
/* SFC: WPC coded frontal positions via IEM nwstext mirror (CORS *).
   Current ASUS02 tenths of degrees; forecast CODSRP whole degrees,
   12/24 HR in latest issuance, 36/48 HR in previous. */
function wxParseSfc(text,tenths){
 const coord=tok=>{if(!/^\d+$/.test(tok))return null;
  if(tenths){if(tok.length!==7)return null;
   return[+tok.slice(0,3)/10,-(+tok.slice(3))/10];}
  if(tok.length<4||tok.length>5)return null;
  return[+tok.slice(0,2),-(+tok.slice(2))];};
 const out=[];let cur=null;
 for(const rawLine of text.split(/\n/)){
  const line=rawLine.trim();if(!line)continue;
  const m=/^(HIGHS|LOWS|COLD|WARM|STNRY|OCFNT|TROF)\b\s*(.*)$/.exec(line);
  if(m){cur=m[1];}
  else if(!cur||!/^[\d\s]+$/.test(line))continue;
  const toks=(m?m[2]:line).split(/\s+/).filter(Boolean);
  if(cur==="HIGHS"||cur==="LOWS"){
   for(let i=0;i+1<toks.length;i+=2){const p=coord(toks[i+1]);
    if(p)out.push({kind:cur==="HIGHS"?"H":"L",mb:+toks[i],pts:[p]});}}
  else{const pts=toks.map(coord).filter(Boolean);
   if(pts.length>1)out.push({kind:cur,pts});} }
 return out; }
async function wxFetchSfc(){
 const base="https://mesonet.agron.iastate.edu/cgi-bin/afos/retrieve.py?fmt=text";
 const jobs=[
  (async()=>{const r=await wxGet(base+"&pil=CODSUS&ttaaii=ASUS02&limit=1");
   return wxParseSfc(await r.text(),true);})(),
  (async()=>{const r=await wxGet(base+"&pil=CODSRP&limit=2");
   const text=await r.text();const fcst={};
   // sections labelled e.g. "12HR PROG VALID ..." across two issuances;
   // first occurrence of each prog hour wins (latest issuance first)
   const parts=text.split(/(?=\b(?:12|24|36|48)HR PROG\b)/);
   for(const part of parts){const m=/^(12|24|36|48)HR PROG/.exec(part.trim());
    if(!m)continue;const key=m[1]+" HR";
    if(!fcst[key])fcst[key]=wxParseSfc(part,false);}
   return fcst;})()];
 const res=await Promise.allSettled(jobs);
 if(res.every(r=>r.status!=="fulfilled"))throw new Error("SFC failed");
 if(res[0].status==="fulfilled")WX.sfc=res[0].value;
 if(res[1].status==="fulfilled")WX.sfcFcst=res[1].value;
 wxMarkLive("SFC","WPC VIA IEM",Date.now()); }
/* CYCLONE: NHC tropical summary MapServer forecast points (5) + track
   (6). Cone (7) is not a legacy product, omitted. Empty = blank. */
async function wxFetchCyclone(){
 const base="https://mapservices.weather.noaa.gov/tropical/rest/services/"+
  "tropical/NHC_tropical_weather_summary/MapServer/";
 const q="/query?where=1%3D1&outFields=*&f=geojson";
 const[pts,trk]=await Promise.all([
  wxGet(base+"5"+q).then(r=>r.json()),
  wxGet(base+"6"+q).then(r=>r.json())]);
 const name=p=>p.stormname||p.STORMNAME||"CYCLONE",storms={},time=t=>(/(\d\d)\/(\d\d)(\d\d)/.exec(t||"")||[]).slice(1),hhmm=t=>t.length?`${t[0]}/${t[1]}:${t[2]}`:null; // DD/HH:MM [guide p. 315]
 for(const f of pts.features||[]){const p=f.properties||{},g=f.geometry;if(g&&g.coordinates)(storms[name(p)]??=[]).push({tau:+(p.tau??0),lat:g.coordinates[1],lon:g.coordinates[0],when:hhmm(time(p.validtime))});}
 for(const f of trk.features||[]){const p=f.properties||{},g=f.geometry;if(!g||!g.coordinates)continue;const l=g.type==="MultiLineString"?g.coordinates[0]:g.coordinates,s=storms[name(p)]??=[];if(s.length<2)l.slice(s.length).forEach(([lo,la],i)=>s.push({tau:i+1,lat:la,lon:lo,when:null}));}
 WX.cyclones=Object.entries(storms).filter(([,l])=>l.length).map(([n,l])=>{l.sort((a,b)=>a.tau-b.tau);return{name:n.toUpperCase(),lat:l[0].lat,lon:l[0].lon,when:l[0].when,track:l.map(q=>[q.lat,q.lon]),times:l.map(q=>q.when)};});
 wxMarkLive("CYCLONE","NHC",Date.now()); }
async function wxFetchPirep(){ // IEM pireps CSV, spatial filter (CORS *)
 const now=new Date(),sts=new Date(now-90*60e3);
 const iso=d=>d.toISOString().replace(/\.\d+Z$/,"Z");
 const url=`https://mesonet.agron.iastate.edu/cgi-bin/request/gis/pireps.py?fmt=csv&sts=${iso(sts)}&ets=${iso(now)}`;
 const r=await wxGet(url,20000);const rows=wxCsv(await r.text());
 const out=[];let latest=0;
 for(const row of rows){const lat=parseFloat(row.LAT),lon=parseFloat(row.LON);
  if(!isFinite(lat)||!isFinite(lon))continue;
  const v=row.VALID||""; // YYYYMMDDHHMM UTC
  const t=Date.UTC(+v.slice(0,4),+v.slice(4,6)-1,+v.slice(6,8),+v.slice(8,10),+v.slice(10,12));
  out.push({lat,lon,at:t,urgent:row.URGENT==="T"||row.URGENT==="TRUE",
   aircraft:row.AIRCRAFT||"",fl:parseInt(row.FL)||null,
   icing:row.ICING&&row.ICING!=="None"?row.ICING:null,
   turb:row.TURBULENCE&&row.TURBULENCE!=="None"?row.TURBULENCE:null,
   report:(row.REPORT||"").trim()});
  if(t>latest)latest=t; }
 out.sort((a,b)=>b.at-a.at); WX.pireps=out;
 wxMarkLive("PIREP","IEM"); }
async function wxFetchCells(){ // the storms NEXRAD follows, by the IEM
 const now=new Date(),sts=new Date(now-20*60e3);
 const iso=d=>d.toISOString().replace(/\.\d+Z$/,"Z");
 const url="https://mesonet.agron.iastate.edu/cgi-bin/request/gis/nexrad_storm_attrs.py"+
  `?sts=${iso(sts)}&ets=${iso(now)}&fmt=csv`;
 const r=await wxGet(url,20000);const text=await r.text();
 let rows=[];
 if(!/ERROR: no results/.test(text))rows=wxCsv(text);
 // latest scan per radar+storm, region filter, dedupe across radars
 const byKey={};
 for(const row of rows){const lat=parseFloat(row.LAT),lon=parseFloat(row.LON);
  if(!isFinite(lat))continue;
  const k=row.NEXRAD+":"+row.STORM_ID;
  if(!byKey[k]||row.VALID>byKey[k].VALID)byKey[k]={...row,lat,lon}; }
 let cells=Object.values(byKey).map(row=>({lat:row.lat,lon:row.lon,
   dir:((parseFloat(row.DRCT)||0)+180)%360,kt:parseFloat(row.SKNT)||0,
   topFt:(parseFloat(row.TOP)||0)*1000,dbz:parseFloat(row.MAX_DBZ)||0,
   valid:row.VALID}));
 cells.sort((a,b)=>b.dbz-a.dbz);
 const kept=[];
 for(const c of cells)if(!kept.some(k=>distNm(k,c)<5))kept.push(c);
 WX.cells=kept.filter(c=>c.kt>0).map(({lat,lon,dir,kt})=>({lat,lon,dir,kt}));
 let latest=0;
 for(const c of kept){const v=c.valid||"";
  const t=Date.UTC(+v.slice(0,4),+v.slice(4,6)-1,+v.slice(6,8),+v.slice(8,10),+v.slice(10,12));
  if(t>latest)latest=t;}
 wxMarkLive("CELL MOV","IEM STORM ATTRS",latest||Date.now()); }
function wxFrzContours(grid){ // marching-squares segments -> polylines per level
 // grid: [{lat,lon,ft}] on a regular lat/lon lattice (row-major)
 const lats=[...new Set(grid.map(p=>p.lat))].sort((a,b)=>a-b);
 const lons=[...new Set(grid.map(p=>p.lon))].sort((a,b)=>a-b);
 const by=new Map(grid.map(p=>[p.lat+"|"+p.lon,p.ft])),at=(la,lo)=>by.get(la+"|"+lo)??null;
 const out=[];
 for(let level=2000;level<=20000;level+=2000){ // [guide Fig 6-31]
  const segs=[];
  for(let i=0;i<lats.length-1;i++)for(let j=0;j<lons.length-1;j++){
   const c=[[lats[i],lons[j]],[lats[i],lons[j+1]],[lats[i+1],lons[j+1]],[lats[i+1],lons[j]]];
   const v=c.map(([la,lo])=>at(la,lo)); if(v.some(x=>x==null))continue;
   const cross=[];
   for(let e=0;e<4;e++){const a=c[e],b=c[(e+1)%4],va=v[e],vb=v[(e+1)%4];
    if((va<level)!==(vb<level)){const f=(level-va)/(vb-va);
     cross.push([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]);}}
   if(cross.length>=2)segs.push([cross[0],cross[1]]);
   if(cross.length===4)segs.push([cross[2],cross[3]]); }
  // stitch segments sharing endpoints into polylines (approx, coarse grid)
  const lines=[];
  for(const seg of segs){let placed=false;
   for(const line of lines){
    const near=(a,b)=>Math.abs(a[0]-b[0])<1e-6&&Math.abs(a[1]-b[1])<1e-6;
    if(near(line[line.length-1],seg[0])){line.push(seg[1]);placed=true;break;}
    if(near(line[line.length-1],seg[1])){line.push(seg[0]);placed=true;break;}
    if(near(line[0],seg[1])){line.unshift(seg[0]);placed=true;break;}
    if(near(line[0],seg[0])){line.unshift(seg[1]);placed=true;break;} }
   if(!placed)lines.push([...seg]); }
  for(const pts of lines)if(pts.length>1)out.push({ft:level,pts}); }
 return out; }
// Winds to 42,000 ft, temperatures and the freezing level, on two lattices: 240 NM around the airplane, and the country.
// The model is by the hour, and so is this. The source counts places times values against 600 a minute: this is some 360. A pressure level is taken at its standard altitude
const WX_LV=[[1000,360],[925,2500],[850,5000],[700,10000],[600,14000],[500,18000],[400,23500],[300,30000],[250,34000],[200,38500],[150,44500]];
async function wxFetchWindFrz(){ const h=Math.floor(Date.now()/3600e3),o=WX.wind[0]; if(o&&o.h===h&&Math.abs(S.lat-o.lat-4)<2&&Math.abs(S.lon-o.lon-6)<3)return;
 const vars=lv=>lv.flatMap(([p])=>["wind_speed_","wind_direction_","temperature_"].map(k=>k+p+"hPa")).concat("wind_speed_10m","wind_direction_10m","temperature_2m","freezing_level_height").join();
 const G=[{lat:Math.round(S.lat)-4,lon:Math.round(S.lon)-6,dla:2,dlo:2,ny:5,nx:7,lv:WX_LV},{lat:23,lon:-128,dla:4,dlo:8,ny:9,nx:9,lv:WX_LV.filter(([p])=>![1000,600,250].includes(p))}];
 await Promise.all(G.map(async(g,n)=>{ const at=Array.from({length:g.ny*g.nx},(_,i)=>[g.lat+Math.floor(i/g.nx)*g.dla,g.lon+i%g.nx*g.dlo]);
  const{d}=await wxHourly("wind"+n,`https://api.open-meteo.com/v1/forecast?latitude=${at.map(a=>a[0])}&longitude=${at.map(a=>a[1])}&hourly=${vars(g.lv)}&wind_speed_unit=kn&forecast_hours=1&timeformat=unixtime`); if(d.length!==at.length)throw new Error("winds");
  g.h=h;g.p=d.map((q,i)=>{ const H=q.hourly,k=Math.max(0,H.time.findLastIndex(t=>t*1000<=Date.now())),v=n=>H[n]&&H[n][k],lv=(ft,s,r,t)=>({ft,kt:v(s),dir:v(r),temp:v(t)}); g.time=H.time[k]*1000;
   const L=g.lv.map(([p,ft])=>lv(ft,`wind_speed_${p}hPa`,`wind_direction_${p}hPa`,`temperature_${p}hPa`)),s=lv(0,"wind_speed_10m","wind_direction_10m","temperature_2m"); return{lat:at[i][0],lon:at[i][1],frz:(v("freezing_level_height")||0)*3.28084,levels:[s,...L].filter(l=>l.kt!=null)}; }); }));
 WX.wind=G;WX.windGrid=G[0].p;WX.frz=G.map(g=>wxFrzContours(wxFiner(g)));
 wxMarkLive("WIND","OPEN-METEO",G[0].time,{cn:G[0].time});wxMarkLive("FRZ LVL","OPEN-METEO",G[0].time); }
// The freezing level on a lattice four times as fine, along smooth curves (Catmull-Rom)
function wxFiner(g,k=4){ const cr=(a,b,c,d,t)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a))),q=(j,i)=>g.p[clamp(j,0,g.ny-1)*g.nx+clamp(i,0,g.nx-1)].frz,out=[];
 for(let y=0;y<=(g.ny-1)*k;y++)for(let x=0;x<=(g.nx-1)*k;x++){const j=Math.floor(y/k),i=Math.floor(x/k),r=[-1,0,1,2].map(b=>cr(q(j+b,i-1),q(j+b,i),q(j+b,i+1),q(j+b,i+2),x%k/k));out.push({lat:g.lat+y/k*g.dla,lon:g.lon+x/k*g.dlo,ft:Math.max(0,cr(...r,y%k/k))});} return out; }
// City Forecast [guide p. 309, Fig 6-28, 6-29]: the day's weather and high and low
const WX_CITY="ALBANY 42.65 -73.75|ALBUQUERQUE 35.08 -106.65|AMARILLO 35.2 -101.83|ATLANTA 33.75 -84.39|BANGOR 44.8 -68.77|BILLINGS 45.78 -108.5|BIRMINGHAM 33.52 -86.8|BISMARCK 46.81 -100.78|BOISE 43.62 -116.2|BOSTON 42.36 -71.06|BUFFALO 42.89 -78.88|BURLINGTON 44.48 -73.21|CHARLESTON 32.78 -79.93|CHARLOTTE 35.23 -80.84|CHEYENNE 41.14 -104.82|CHICAGO 41.88 -87.63|CINCINNATI 39.1 -84.51|CLEVELAND 41.5 -81.69|COLUMBUS 39.96 -83|DALLAS 32.78 -96.8|DENVER 39.74 -104.99|DES MOINES 41.59 -93.62|DETROIT 42.33 -83.05|DULUTH 46.79 -92.1|EL PASO 31.76 -106.49|FARGO 46.88 -96.79|FLAGSTAFF 35.2 -111.65|GRAND RAPIDS 42.96 -85.67|HARRISBURG 40.27 -76.88|HARTFORD 41.77 -72.67|HOUSTON 29.76 -95.37|INDIANAPOLIS 39.77 -86.16|JACKSONVILLE 30.33 -81.66|KANSAS CITY 39.1 -94.58|KNOXVILLE 35.96 -83.92|LAS VEGAS 36.17 -115.14|LITTLE ROCK 34.75 -92.29|LOS ANGELES 34.05 -118.24|LOUISVILLE 38.25 -85.76|MEMPHIS 35.15 -90.05|MIAMI 25.76 -80.19|MINNEAPOLIS 44.98 -93.27|MOBILE 30.69 -88.04|NASHVILLE 36.16 -86.78|NEW ORLEANS 29.95 -90.07|NEW YORK 40.71 -74.01|NORFOLK 36.85 -76.29|OKLAHOMA CITY 35.47 -97.52|OMAHA 41.26 -95.93|ORLANDO 28.54 -81.38|PHILADELPHIA 39.95 -75.17|PHOENIX 33.45 -112.07|PITTSBURGH 40.44 -80|PORTLAND 43.66 -70.26|PORTLAND 45.52 -122.68|RALEIGH 35.78 -78.64|RAPID CITY 44.08 -103.23|RENO 39.53 -119.81|RICHMOND 37.54 -77.44|ROANOKE 37.27 -79.94|SACRAMENTO 38.58 -121.49|SALT LAKE CITY 40.76 -111.89|SAN ANTONIO 29.42 -98.49|SAN DIEGO 32.72 -117.16|SAN FRANCISCO 37.77 -122.42|SCRANTON 41.41 -75.66|SEATTLE 47.61 -122.33|SHREVEPORT 32.53 -93.75|SPOKANE 47.66 -117.43|ST. LOUIS 38.63 -90.2|SYRACUSE 43.05 -76.15|TAMPA 27.95 -82.46|TULSA 36.15 -95.99|WASHINGTON 38.91 -77.04|WICHITA 37.69 -97.34";
// The model's codes in the legend's words (WMO table 4677); they have none for haze. Windy is a clear day with 25 KT or more [I]
const wxSky=(code,kt)=>code>=95?"TSTORM":[71,73,75,77,85,86].includes(code)?"SNOW":code>=51?"RAIN":code>=45?"FOG":kt>=25&&code<3?"WINDY":code===3?"CLOUDY":code===2?"PART":"SUNNY";
async function wxFetchCity(){ const o=WX.live.CITY; if(o&&Date.now()-o.fetchedAt<43*60e3)return; const L=WX_CITY.split("|").map(s=>/^(.*) (\S+) (\S+)$/.exec(s)).map(m=>({n:m[1],lat:+m[2],lon:+m[3]}));
 const{d,t}=await wxHourly("city",`https://api.open-meteo.com/v1/forecast?latitude=${L.map(c=>c.lat)}&longitude=${L.map(c=>c.lon)}&daily=weather_code,temperature_2m_max,temperature_2m_min,wind_speed_10m_max&temperature_unit=fahrenheit&wind_speed_unit=kn&forecast_days=3&timezone=auto`); if(d.length!==L.length)throw new Error("cities");
 WX.city=L.map((c,i)=>{const D=d[i].daily;return{...c,off:d[i].utc_offset_seconds||0,days:D.weather_code.map((w,k)=>[wxSky(w,D.wind_speed_10m_max[k]),Math.round(D.temperature_2m_max[k]),Math.round(D.temperature_2m_min[k])])};});wxMarkLive("CITY","OPEN-METEO",t); }
// Open-Meteo allows some 600 values a minute, and its models change by the hour: an answer is kept that long, over reloads too
async function wxHourly(key,url){ const h=Math.floor(Date.now()/3600e3),k="g1000om-"+key; try{const o=JSON.parse(localStorage.getItem(k));if(o&&o.h===h&&o.url===url)return o;}catch(e){}
 const o={h,url,t:Date.now(),d:await(await wxGet(url,30000)).json()}; if(Array.isArray(o.d))try{localStorage.setItem(k,JSON.stringify(o));}catch(e){} return o; }
// The day that is so many hours from now, there
const wxCityDay=(c,hrs)=>{const o=(c.off??-18e3)*1000,day=t=>Math.floor((t+o)/864e5);return c.days[Math.min(day(Date.now()+hrs*36e5)-day(Date.now()),c.days.length-1)];};
// Warnings for thunderstorms, tornadoes and floods [guide p. 314], each in the middle of its area
async function wxFetchCounty(){ const kinds={"Severe Thunderstorm Warning":"TSTORM","Tornado Warning":"TORNADO","Flash Flood Warning":"FLOOD","Flood Warning":"FLOOD"},d=await(await wxGet("https://api.weather.gov/alerts/active?event="+encodeURIComponent(Object.keys(kinds).join()),20000)).json();
 WX.county=(d.features||[]).filter(f=>f.geometry&&f.geometry.type==="Polygon"&&kinds[f.properties.event]).map(f=>{const r=f.geometry.coordinates[0],x=r.map(q=>q[0]),y=r.map(q=>q[1]),w=(f.properties.areaDesc||"").split(";").map(a=>a.split(",")[0].trim().toUpperCase()).filter(Boolean);
  return{kind:kinds[f.properties.event],where:w.join(", ")+(w.length>1?" COUNTIES":" COUNTY"),lat:(Math.min(...y)+Math.max(...y))/2,lon:(Math.min(...x)+Math.max(...x))/2};});
 wxMarkLive("COUNTY","NWS"); }
/* ---- What the host's server has ---- */
const wxHost=async q=>(await wxGet(wxServer+(wxServer.includes("?")?"&":"?")+q,30000)).json();
async function wxFetchTfr(){ const d=await wxHost("product=tfr"); WX.tfrs=d.areas.map(t=>({id:t.id,type:t.type,c:t.ceiling.ft,cAgl:t.ceiling.agl,f:t.floor.ft,fAgl:t.floor.agl,r:t.poly.flatMap(([la,lo])=>[lo,la])}));wxMarkLive("TFR","FAA",d.at); }
async function wxFetchAirep(){ const d=await wxHost("product=airep"); WX.aireps=d.reports;wxMarkLive("AIREP","AWC",d.at); }
// Cells of an altitude, sent as [value, how many, ...]. The last few altitudes are kept
async function wxFetchLevel(prod){ const ft=wxAlt(prod),k=prod+ft,o=WX.levels[k]; if(!wxServer||!ft||o&&Date.now()-o.fetchedAt<9*60e3)return;
 const d=await wxHost(`product=${WX_LEVEL[prod]}&alt=${ft}`),q=d.grid,g=wxGrid(q.west,q.north,q.dx,q.dy,q.w,q.h,0); let i=0; for(let n=0;n<d.runs.length;n+=2){g.v.fill(d.runs[n],i,i+d.runs[n+1]);i+=d.runs[n+1];} if(i!==g.v.length)throw new Error("cells");
 delete WX.levels[k];WX.levels[k]={src:"NOAA",at:d.at,fetchedAt:Date.now(),g};WX.source="LIVE"; const all=Object.keys(WX.levels);if(all.length>6)delete WX.levels[all[0]]; }
const wxAskLevel=prod=>{if(WX_LEVEL[prod]&&wxServer)wxFetchLevel(prod).catch(e=>{WX.error=prod+" "+e.message;});};
async function wxFetchLive(only){
 if(typeof fetch==="undefined")return false;
 const jobs=[["METAR",wxFetchMetar],["TAF",wxFetchTaf],["SIG/AIR",wxFetchSigmet],
  ["PIREP",wxFetchPirep],["CELL MOV",wxFetchCells],["WIND",()=>wxFetchWindFrz().then(()=>wxFetchCloud().catch(e=>{WX.error="CLD TOP "+e.message;}))],
  ["NEXRAD",wxFetchNexrad],["ECHO TOP",wxFetchTops],["LTNG",wxFetchLtng],["COUNTY",wxFetchCounty],["SFC",wxFetchSfc],["CITY",wxFetchCity],
  ["CYCLONE",wxFetchCyclone],
  ...wxServer?[["TFR",wxFetchTfr],["AIREP",wxFetchAirep],...Object.keys(WX_LEVEL).filter(wxOn).map(k=>[k,()=>wxFetchLevel(k)])]:[]];
 const now=jobs.filter(j=>!only||only.includes(j[0])),res=await Promise.allSettled(now.map(([,fn])=>fn())); WX.failed=[];
 let ok=0;
 res.forEach((r,i)=>{if(r.status==="fulfilled")ok++;
  else{WX.failed.push(now[i][0]);WX.error=now[i][0]+" "+(r.reason&&r.reason.message||r.reason);}});
 return ok>0;
}

/*@overlay-ltng*/
// Live WX starts only when the sim is explicitly started (click-to-start):
// a demo panel sitting in chat must not fetch on load. Idempotent.
let wxLiveStarted=false;
function wxStartLive(){ if(wxLiveStarted)return; wxLiveStarted=true;
 if(typeof window==="undefined"||typeof location==="undefined"||
    typeof fetch==="undefined"||typeof navigator==="undefined"||
    navigator.onLine===false)return; // browser only; harness has no location
 const go=(only,n)=>wxFetchLive(only).then(()=>{if(WX.failed.length&&n)setTimeout(()=>go(WX.failed,n-1),30e3);}).catch(()=>{}); // what fails is asked for again, twice
 setTimeout(()=>{go(null,2);if(typeof wxOverlayLtngStart==="function")wxOverlayLtngStart();},600);
 setInterval(()=>{if(typeof document!=="undefined"&&document.hidden)return;
  wxFetchLive().catch(()=>{}); if(typeof wxOverlayLtngTick==="function")wxOverlayLtngTick();
  },10*60*1000); // 10-min cache/refresh
  }
