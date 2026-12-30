// Procedures flown on autopilot by tools/test-flights.mjs, each for something that others don't have.
// [airport, CIFP identifier, runway or transition, what is particular about it, the plan it has to give, more].
// The plan is as the FAA codes it (CIFP): waypoints, and legs without one as the simulator names them:
// 3600FT a climb on a heading or a course, INTRCPT a heading to a course, MANSEQ vectors.
// Checked against the records by a program of its own. Not in the plans yet, for the importer leaves them out: a course from a
// fix for a distance (FC: KSBA FLOUT5, KCRQ I24, KVNY LDA-C), headings and courses that end at a radial or a DME distance
// (VR: KLAX SLI8; CD: KVNY I16RZ). A plan here gets them when the importer does.
export const DEPARTURES = [
  ["KBOI", "GOWEN4", "RW10B", "back the way it came at FIMGU, which the chart doesn't draw", "KBOI 3600FT INTRCPT FIMGU BOI"],
  ["KBOI", "GOWEN4", "RW28B", "from the other end", "KBOI 3271FT INTRCPT FIMGU BOI"],
  ["KLGD", "LGD1", "RW12", "over the NDB, on a bearing from it to 7,000 ft, and back to it", "KLGD 3118FT LGD 7000FT LGD", { on: ["7000FT", "LGD", 342, .2] }],
  ["KLGD", "LGD1", "RW30", "a heading to that bearing, not by way of the NDB first", "KLGD 3118FT INTRCPT 7000FT LGD", { on: ["7000FT", "LGD", 342, .2] }],
  ["KEKS", "ENNIS2", "RW16", "back over the airport to a fly-over waypoint", "KEKS 5933FT SPHNX MDISN HIA", { over: "SPHNX" }],
  ["KEKS", "ENNIS2", "RW34", "the same, straight ahead", "KEKS 5933FT SPHNX MDISN HIA", { over: "SPHNX" }],
  ["KLAS", "LOHLA3", "RW08L", "83 degrees to turn at a fly-over waypoint", "KLAS INTRCPT FLAAR HNIBL KNGPN LOHLA", { over: "KNGPN" }],
  ["KVNY", "CANOG3", "ALL", "only its enroute part is coded", "KVNY IPIHO CASTA GMN COREZ AVE", { trans: "AVE" }],
  ["KTRK", "TRUCK5", "RW02", "a climb in a hold, left", "KTRK 6304FT INTRCPT TRUCK", { hold: ["TRUCK", "LEFT", 11500] }],
  ["KTRK", "TRUCK5", "RW29", "the same from the other side", "KTRK 6304FT INTRCPT TRUCK", { hold: ["TRUCK", "LEFT", 11500] }],
  ["7S0", "HANIM2", "RW16", "a climb in a hold with legs of 7 NM, right", "7S0 KANAF CHARL HANIM", { hold: ["HANIM", "RIGHT", 13000] }],
  ["KSDL", "MRRIC1", "RW21", "a heading to a course from a VOR it doesn't go to first", "KSDL 1910FT INTRCPT 4000FT PXR", { on: ["INTRCPT", "PXR", 321, 1.6] }],
  ["KSDL", "MRRIC1", "RW03", "a left turn on a heading to the course to it", "KSDL 1910FT INTRCPT PXR"],
  ["E38", "ODKAE1", "RW05", "a heading that leads away from its course; no climb in the hold, high enough on arriving", "E38 INTRCPT ODKAE", { higher: 1500 }],
  ["KDVT", "DVT3", "RW07B", "a course from a VOR to an altitude, joined after a turn", "KDVT 2200FT 4000FT PXR", { on: ["4000FT", "PXR", 336, .2] }],
  ["KGCN", "GRAND4", "ALL", "a heading back across the course", "KGCN 7000FT INTRCPT BISOP"],
  ["KBUR", "VNY4", "RW08", "a climb, vectors, then the route", "KBUR 1178FT MANSEQ VNY IPIHO TWINE LANGE SLAPP BOGET PMD ETHER DAG", { trans: "DAG" }],
  ["KSBA", "FLOUT5", "RW07", "a course to intercept with a turn", "KSBA 413FT INTRCPT FLOUT RZS", { trans: "RZS" }],
  ["KLAX", "SLI8", "RW24B", "vectors, then a VOR", "KLAX MANSEQ SLI"],
  ["KRNO", "SPRKS1", "RW17B", "a left turn on a heading to a VOR", "KRNO 6600FT INTRCPT FMG"],
  ["KHPN", "HPN8", "RW16", "a right turn for vectors, nothing after it", "KHPN 800FT MANSEQ"],
];
export const ARRIVALS = [
  ["KHPN", "NOBBI1", "", "", "ALB WIGAN TRESA CASSH NOBBI BIZEX RYMES HAARP CRALY MANSEQ KHPN"],
  ["KSMO", "FERN7", "", "", "AVE DERBB REYES PIRUE FIM VNY DARTS KSMO"],
  ["KPAO", "PYE3", "", "", "ENI PYE STINS HADLY OSI KPAO"],
  ["KGEG", "ZOOMR2", "", "", "EPH ZOOMR GANGS KGEG"],
  ["KMGE", "BUKHD3", "", "", "RIZZZ MDTWN HLNDS BUKHD DRINC MANSEQ KMGE"],
  ["KLAS", "CRESO5", "", "", "DAG DANBY SARAS WHIGG CRESO BLD KLAS"],
];
// nav: what flies the final approach: LOC1, GPS or BC. glide: GS or GP. missed: the plan of the missed approach. hold: its turn
export const APPROACHES = [
  ["KBUR", "I08-Z", "LAX", "a hold in place of a procedure turn; the missed approach's heading 210 to a course", "LAX SILEX BUDDE RW08 1300FT INTRCPT VTU", { nav: "LOC1", glide: "GS" }],
  ["KSNA", "I20R", "SLI", "a hold in place of a procedure turn, with no vectors", "SLI SAGER SNAKE HUKEM LEMON RW20R MINOE", { nav: "LOC1", glide: "GS" }],
  ["KSNA", "X20R", "", "an LDA beside the ILS to the same runway, on its own localizer", "TUSTI EFFIE TUSTI GAUER HAGEB 1000FT SLI", { nav: "LOC1", freq: 108.3 }],
  ["KSNA", "B02L", "", "a back course", "NEWPO WUNAD ZUSED 800FT SLI", { nav: "BC", freq: 111.75 }],
  ["KCRQ", "I24", "OCN", "", "OCN HOMLY ESCON WUNUB CIDRU RW24 INTRCPT OCN", { nav: "LOC1", glide: "GS" }],
  ["KCRQ", "R24-Y", "TRM", "step by step down from 11,000 ft", "TRM ZASOG URIJI GICEP KANEC JABAL GUGEC ZUXAX RW24 538FT IBUGE", { nav: "GPS", glide: "GP" }],
  ["KSAN", "L27", "", "four step-downs on a localizer, the missed approach's heading along the course", "LYNDI VYDDA OKAIN CIJHI REEBO RW27 INTRCPT CCADE", { nav: "LOC1" }],
  ["KAVX", "VDM-B", "SXC", "a procedure turn, circling only", "SXC RIGLI MAFPI SXC", { nav: "GPS" }],
  ["KAVX", "VOR-A", "", "", "SXC MAJUZ 2002FT SXC", { nav: "GPS" }],
  ["KAJO", "VOR-A", "PDZ", "a hold at the final approach fix", "PDZ MAHEB 933FT PDZ AZARR", { nav: "GPS" }],
  ["KVNY", "LDA-C", "", "another airport's localizer", "FIM TOAKS SILEX BUDDE 1900FT INTRCPT VTU", { nav: "LOC1", freq: 109.5 }],
  ["KVNY", "I16RY", "", "", "FIM ZIDOM UMBER JINAT FURRY RW16R 1700FT INTRCPT VTU", { nav: "LOC1", glide: "GS" }],
  ["KVNY", "I16RZ", "", "", "FIM ZIDOM UMBER JINAT FURRY RW16R HIRVI SMO VTU", { nav: "LOC1", glide: "GS" }],
  ["KYKM", "LBC-B", "DATVE", "two DME arcs, one after the other, to a back course", "DATVE CADED BABRE WUDNO ADXAC GULSY HABVA 1499FT YKM", { nav: "BC" }],
  ["KYKM", "LBC-B", "YABLU", "a DME arc of 78 degrees the other way", "YABLU BABRE WUDNO ADXAC GULSY HABVA 1499FT YKM", { nav: "BC" }],
  ["KPRB", "S19", "JEBNO", "a DME arc of 12.5 NM", "JEBNO MYGEL IVUNE AJSAJ KEVDE ZIVOL 1300FT INTRCPT JEBNO", { nav: "GPS" }],
  ["KACY", "S31", "AVALO", "a DME arc to the left", "AVALO BAZES BERGR ZUKER 475FT INTRCPT SMITS", { nav: "GPS" }],
  ["KTRM", "S30", "TRM", "a DME arc; the missed approach's course to 1,300 ft before it turns back", "TRM WANED RUGNE MECCA TEDSE 1300FT TRM", { nav: "GPS" }],
  ["KRNO", "I17RZ", "HOBOA", "RF legs to an ILS, no RNP AR", "HOBOA JUDPU ZONBI AMIES WALAR ZOMPO DISCS RW17R 4615FT ZAKBI USINE YARKU", { nav: "LOC1", glide: "GS" }],
  ["KRNO", "I17RZ", "KLOCK", "an RF leg from the other side", "KLOCK BELBE SLABS ZOMPO DISCS RW17R 4615FT ZAKBI USINE YARKU", { nav: "LOC1", glide: "GS" }],
  ["KRNO", "I35L", "", "a missed approach heading that the wind keeps from its course", "FMG APIME WAGGE ZONVI EPOSE RW35L INTRCPT PYRAM", { nav: "LOC1", glide: "GS", missedWind: [57, 30] }],
  ["KGUC", "R25", "POWES", "RF legs one after another", "POWES ARGOW METVY HELUP ROMLY FEGUL JAMSS GADVY CULKI RW25 WITET ISIDE COMAM OSDUE KEEZR KETNE HIVOT FESPA HBU", { nav: "GPS" }],
  ["KCOD", "R04-Y", "SEZJI", "three RF legs in a row", "SEZJI KEVHI HEXIS FLIRR SPIEN SCRUG JUMOL WODIM JEXOS ZATEN RW04 5700FT SEZJI", { nav: "GPS", glide: "GP" }],
  ["KSLE", "L31-Y", "CVO", "a procedure turn, and a missed approach on the back course", "CVO LOTKE ZEGNA RW31 ARTTY", { nav: "LOC1" }],
  ["KTEB", "I19", "", "", "STRAD SKUBY NIPIE UNVIL TUGGZ RW19 500FT BUBGE EXAMM", { nav: "LOC1", glide: "GS" }],
  ["KDCA", "X19", "", "an LDA well off the runway", "BESSE WEVPU ZAXEB 414FT BADDN", { nav: "LOC1" }],
  ["KJFK", "S13L", "", "a VOR approach that ends far from the runway", "CRI DMYHL 414FT INTRCPT DPK", { nav: "GPS" }],
  ["KCCR", "X19R", "", "", "KTLIN RW19R 426FT INTRCPT REJOY", { nav: "LOC1" }],
  ["KMJX", "I06", "", "", "CYN SOITE ZOMEV RW06 600FT CYN SOITE", { nav: "LOC1", glide: "GS" }],
  ["KRMN", "I33", "", "", "BRV WALOX CODAC RW33 700FT BRV", { nav: "LOC1", glide: "GS" }],
  ["KDDC", "I14", "", "a course to intercept another", "EARPP WEROM RAVEN RW14 3200FT DDC", { nav: "LOC1", glide: "GS" }],
  ["KIWA", "I30C", "IWA", "", "IWA SNOWL RW30C 2800FT INTRCPT IWA", { nav: "LOC1", glide: "GS" }],
  ["KGCC", "I34", "", "", "GCC DERYK RW34 5700FT INTRCPT GCC", { nav: "LOC1", glide: "GS" }],
  ["KSEE", "LOC-D", "", "a steep one, circling only", "MZB BARET WOPOS BARET ZIRLU SAMOS DEBEY RW27R 788FT MZB", { nav: "LOC1" }],
  ["KADS", "I16", "VECTORS", "vectors only, no initial approach fix", "JERIT RW16 1500FT INTRCPT TRISS", { nav: "LOC1", glide: "GS" }],
  ["KGZS", "S34", "", "", "ARDER PASHN COLAP 2000FT ARDER", { nav: "GPS" }],
  ["KSBS", "RNV-E", "", "", "HABRO MABKY BUSTE PEXSA WAKOR RW32 7282FT HABRO", { nav: "GPS" }],
  ["PAKT", "R29", "", "", "ANN ZIKMU YADUR RW29 492FT CLOYD DOOZI", { nav: "GPS", glide: "GP" }],
  ["KTUS", "R22", "", "102 degrees to turn at a fly-over waypoint of the missed approach", "ALMON SASME ARERE GALKE OPRAE HEVIN RW22 WADSO LIKLE RYN", { nav: "GPS", glide: "GP", over: "LIKLE" }],
  ["KTMK", "R13", "", "", "EYCEH FETUJ INSAJ QUCYO 439FT ULKAW", { nav: "GPS" }],
];
// Everything the flights by hand need: [airport, kind, identifier], and waypoints
export const MORE = { airports: ["KPWT", "3U3", "KPRC", "KAST", "KYKM", "KLAS"], arrivals: [["KLAS", "RNDRZ4"]], points: ["CARRO", "OLM", "CPN", "DRK", "AST", "YKM", "PDZ", "SLI", "SMO", "OCN", "LAX"] };
