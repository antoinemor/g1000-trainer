#!/usr/bin/env python3
"""Fetch FAA public data and generate app/data-faa.js (KCDW-region subset).

Sources (US Government works, public domain; no login):
  CIFP  https://aeronav.faa.gov/Upload_313-d/cifp/CIFP_<YYMMDD>.zip
        ARINC 424-18: airports/runways/terminal+enroute fixes/navaids,
        SID (PD) / STAR (PE) / approach (PF) legs, transitions, missed,
        localizers with their glide slopes (PI).
  NASR  https://nfdc.faa.gov/webContent/28DaySub/extra/<DD_Mon_YYYY>_<APT|NAV|FIX|FRQ|ILS>_CSV.zip
        Airport names/elev/towered, tower/CTAF freq, navaid freq, ILS
        localizer freq. City, fuel, FSS, sectional, variation, pattern
        altitude and lights; every runway's size, surface, lights and
        ends; navaid class; ASOS/AWOS freq.
  d-TPP https://nfdc.faa.gov/webContent/dtpp/current.xml
        Terminal procedure chart index: real procedure names + chart PDFs.
        (aeronav mirror: https://aeronav.faa.gov/d-tpp/<YYMM>/d-TPP_Metafile.xml)

Usage: python3 tools/fetch_faa_data.py --cycle YYYY-MM-DD [--dtpp-cycle NNNN] [--cache /tmp/faa]
(--cycle is the AIRAC effective date; tools/data_cycle.py check prints the current one.
--dtpp-cycle pins the d-TPP metafile to that cycle instead of current.xml.)
Downloads are cached; generated subset is committed as app/data-faa.js.
--localizers writes FAA_LOCS alone into the file there is, from the CIFP of
the cycle that file has, and leaves the rest of it as it was.
Training only, NOT for navigation. Data expires at cycle end.
"""
import argparse, csv, io, json, math, os, re, sys, urllib.request, zipfile
import xml.etree.ElementTree as ET
from collections import defaultdict

CENTRE = (40.87522472, -74.28135027)  # KCDW
APT_NM, PROC_NM, FIX_NM = 100, 80, 150

def dist_nm(lat, lon):
    la1, lo1 = map(math.radians, CENTRE); la2, lo2 = map(math.radians, (lat, lon))
    h = math.sin((la2-la1)/2)**2 + math.cos(la1)*math.cos(la2)*math.sin((lo2-lo1)/2)**2
    return 2*3440*math.asin(math.sqrt(h))

def fetch(url, path):
    if os.path.exists(path) and os.path.getsize(path) > 1000:
        print("cache", path); return path
    print("fetch", url)
    req = urllib.request.Request(url, headers={"User-Agent": "g1000-trainer-data/1.0"})
    with urllib.request.urlopen(req, timeout=180) as r, open(path, "wb") as f:
        f.write(r.read())
    print(" ", os.path.getsize(path), "bytes"); return path

def latlon(s):
    m = re.match(r"([NS])(\d\d)(\d\d)(\d\d)(\d\d)([EW])(\d\d\d)(\d\d)(\d\d)(\d\d)", s or "")
    if not m: return None
    g = m.groups()
    lat = int(g[1]) + int(g[2])/60 + (int(g[3]) + int(g[4])/100)/3600
    lon = int(g[6]) + int(g[7])/60 + (int(g[8]) + int(g[9])/100)/3600
    return (lat if g[0] == "N" else -lat, -lon if g[5] == "W" else lon)

def final_navaid(rows):
    """The navaid the final approach is flown on: that of the leg to the missed approach
    point, or of the last leg before it with one [ARINC 424 5.23]."""
    at = next((i for i, x in enumerate(rows) if x[42] == "M"), len(rows) - 1)
    return next((x[50:54].strip() for x in reversed(rows[:at + 1]) if x[50:54].strip()), None)

def localizer_freqs(cifp):
    """{localizer identifier: frequency} from their records (PI) [ARINC 424 4.1.11]."""
    return {l[13:17].strip(): f"{int(l[22:27]) / 100:.2f}" for l in cifp
            if l[0:1] == "S" and l[4:5] == "P" and l[12:13] == "I" and l[13:17].strip() and l[22:27].isdigit()}

def approach_freq(pid, nav, ils, navaids, locs={}):
    """Its primary frequency: the localizer's, or its VOR's; an NDB's is for the ADF. By the localizer's
    identifier: a back course has that of the runway's other end, a circling approach any, and
    a runway may have two (the ILS and the LDA RWY 20R at KSNA)."""
    if pid[0] in "BILXU": return locs.get(nav, ils)
    if pid[0] not in "VDSTNQ": return ils
    n = navaids.get(nav)
    return f"{n['freq']:.2f}" if n and n["kind"] == "VOR" and pid[0] in "VDST" else None

def leg_alt(l):
    """ARINC 424 altitude restriction: description col 83, Altitude 1
    cols 85-89, Altitude 2 cols 90-94 (1-based). '+' at-or-above,
    '-' at-or-below, 'B' between (alt1 upper, alt2 lower), 'V'/'G'
    glideslope-intercept variants, blank = at. FLnnn = flight level."""
    def ft(v):
        v=v.strip()
        if not v: return None
        return int(v[2:])*100 if v.startswith("FL") else int(v)
    a1,a2=ft(l[84:89]),ft(l[89:94])
    if a1 is None: return None
    return [l[82].strip(),a1]+([a2] if a2 is not None else [])

def leg_alts(rows):
    """{fix: its altitude restriction}, the first one at each."""
    out = {}
    for x in rows:
        f, a = x[29:34].strip(), leg_alt(x)
        if f and a: out.setdefault(f, a)
    return out

def climb_from_map(rows):
    """A missed approach that begins with a track from its own missed approach point to an altitude
    (FA) begins with a climb, as one with a CA does."""
    at = next((i for i, x in enumerate(rows) if x[42] == "M"), None)
    if at is None or at + 1 >= len(rows): return rows
    x = rows[at + 1]
    if x[47:49] != "FA" or x[29:34] != rows[at][29:34]: return rows
    return [*rows[:at + 1], x[:29] + "     " + x[34:47] + "CA" + x[49:], *rows[at + 2:]]
def fly_overs(groups):
    """The fly-over waypoints of a procedure's routes [ARINC 424 5.17, column 41 Y] that something comes
    after. A missed approach point is flown over anyway, and so is the fix of a hold."""
    out = []
    for rows in groups:
        for x, after in zip(rows, rows[1:]):
            f = x[29:34].strip()
            if x[40] == "Y" and f and not f.startswith("RW") and x[42] != "M" and after[47:49] not in ("HM", "HA", "HF", "PI") and f not in out: out.append(f)
    return out

def approach_legs(rows):
    """The final approach and missed approach of one CIFP approach (ARINC 424 PF
    records, in order): legs to the missed approach point, which fix is the FAF
    and which the MAP (waypoint description, column 43), the published altitude
    at each fix, the final course, and the altitude to climb to before the
    first missed approach fix (path CA or VA)."""
    legs, missed, alt, out = [], [], {}, {}
    for x in climb_from_map(rows):
        fid, path, crs, a = x[29:34].strip(), x[47:49], x[70:74].strip(), leg_alt(x)
        if "map" in out:  # after the missed approach point
            if fid and (not missed or missed[-1] != fid): missed.append(fid)
            elif not fid and path in ("CA", "VA") and a and crs.isdigit() and not missed and "climb" not in out:
                out["climb"] = [a[1], int(crs) / 10]
            if fid and a: out.setdefault("missedAlt", {}).setdefault(fid, a)
            continue
        if fid and (not legs or legs[-1] != fid): legs.append(fid)
        if fid and a and fid not in alt and x[42] != "M": alt[fid] = a
        if x[42] == "F": out["faf"] = fid
        if x[42] == "M":
            out["map"] = fid
            if a and x[102:106].strip().startswith("-"): out["gp"] = [a[1], -int(x[102:106]) / 100]  # altitude there, angle
            if path == "CF" and crs.isdigit(): out["crs"] = int(crs) / 10
    return {"legs": legs, "missed": missed, "alt": alt, **out}

def hold_record(l):
    """One published hold from a CIFP HF/HM leg [ARINC 424]: fix cols
    30-34, turn direction col 44, inbound course cols 71-74 (tenths),
    leg length/time cols 75-78 ('T010' = 1.0 min, '0040' = 4.0 NM)."""
    raw = l[74:78].strip()
    return {"fix": l[29:34].strip(), "course": int(l[70:74]) / 10,
            "turn": "LEFT" if l[43] == "L" else "RIGHT",
            "mode": "TIME" if raw.startswith("T") else "DIST",
            "len": int(raw[1:] if raw.startswith("T") else raw) / 10,
            "type": l[47:49]}

def procedure_turn(l):
    """A procedure turn, from its PI leg: the heading of the 45 degree leg and the way of the 180 degree turn after it
    [ARINC 424 5.21, 5.26], so the course back to the fix; no farther than so many miles from it."""
    out45, right = int(l[70:74]) / 10, l[43] != "L"
    return {"fix": l[29:34].strip(), "course": round((out45 + (225 if right else 135)) % 360, 1) or 360,
            "turn": "RIGHT" if right else "LEFT", "mode": "TIME", "len": 1, "pt": out45, "max": int(l[74:78]) / 10, "type": "PI"}

def service_level(row):
    """The best GPS service level an approach's 2W continuation record allows."""
    ok = [row[i+1:i+11].strip() for i in (40, 51, 62) if row[i] == "A"]
    return next(({"LNAV/VNAV": "L/VNAV"}.get(x, x) for x in ("LPV", "LP", "LNAV/VNAV", "LNAV") if x in ok), None)

def initial_fixes(name, rows):
    """The IAF of an approach transition, when it isn't the fix it is named after:
    {transition: fix}, or None when no fix of it is one [ARINC 424 5.17, code A]."""
    f = next((x[29:34].strip() for x in rows if x[42] == "A"), None)
    return {} if f == name else {name: f}

def sbas_channel(first, more):
    """An approach's channel number and ID, from its path point records."""
    return [more[56:61].strip(), first[32:36].strip()]

def read_thresholds(cifp):
    """{(airport, "RW22"): [lat, lon, elevation]} from the runway records (PG)."""
    out = {}
    for l in cifp:
        if l[0:1] != "S" or l[4:5] != "P" or l[12:13] != "G": continue
        ll = latlon(l[32:51].strip())
        if ll: out[(l[6:10].strip(), l[13:18].strip())] = [round(ll[0], 6), round(ll[1], 6), int(l[66:71])]
    return out

def localizers(cifp, airports, thresholds):
    """The localizers of `airports`, from their own records (PI) [ARINC 424-18 4.1.11]:
    where the antenna is, its true course (the record's is magnetic, by the station's own
    declination), the width of the course in degrees, the threshold, and the glide slope's
    angle and height over the threshold."""
    out = []
    for l in cifp:
        if l[0:1] != "S" or l[4:5] != "P" or l[12:13] != "I" or l[21] not in "01" or l[6:10].strip() not in airports: continue
        apt, rw, ll, freq, crs, var = l[6:10].strip(), l[27:32].strip(), latlon(l[32:51].strip()), l[22:27], l[51:55], l[90:95]
        if not ll or not freq.isdigit() or not crs.isdigit() or not re.match(r"[EW]\d{4}$", var): continue
        thr, angle, over, width = thresholds.get((apt, rw)), l[87:90], l[95:97], l[83:87]
        out.append({"apt": apt, "rwy": rw[2:].lstrip("0"), "freq": int(freq) / 100, "lat": round(ll[0], 6), "lon": round(ll[1], 6),
                    "t": round((int(crs) + int(var[1:]) * (1 if var[0] == "E" else -1)) / 10 % 360, 1),
                    "w": int(width) / 100 if width.isdigit() and int(width) else 5, "thr": thr,
                    "gs": [int(angle) / 100, int(over) if over.isdigit() else 50] if thr and angle.isdigit() and int(angle) else None})
    return sorted(out, key=lambda x: (x["apt"], x["rwy"]))

def markers(ils_mkr, airports):
    """The marker beacons in use: [O, M or I, lat, lon, ft MSL of the ground there, runway end's airport]."""
    by_lid = {v["lid"]: v for v in airports.values() if v.get("lid")}
    out = []
    for r in ils_mkr:
        kind, apt = r["ILS_COMP_TYPE_CODE"].strip(), by_lid.get(r["ARPT_ID"].strip())
        if kind not in ("OM", "MM", "IM") or not apt or not r["COMPONENT_STATUS"].startswith("OPERATIONAL"): continue
        if not r["LAT_DECIMAL"].strip(): continue
        out.append([kind[0], round(float(r["LAT_DECIMAL"]), 6), round(float(r["LONG_DECIMAL"]), 6),
                    round(float(r["SITE_ELEVATION"] or apt["elev"])), apt["id"] + " " + r["RWY_END_ID"].strip()])
    return sorted(out, key=lambda x: (x[4], x[0]))

def locs_line(locs):
    return "const FAA_LOCS=" + json.dumps(locs, separators=(",", ":")) + ";\n"

def add_localizers(path, cache):
    """FAA_LOCS in the data file there is, for its airports and from its own cycle."""
    os.makedirs(cache, exist_ok=True)
    with open(path, encoding="utf-8") as f: src = f.read()
    line = lambda name: json.loads(re.search(rf"^const {name}=(?:globalThis\.{name}=)?(.*);$", src, re.M)[1])
    y, m, d = line("FAA_META")["cycle"].split("-")
    cifp = read_cifp(fetch_cifp(y, m, d, cache))
    locs = localizers(cifp, {w["id"] for w in line("FAA_WPTS") if w["kind"] == "APT"}, read_thresholds(cifp))
    src = re.sub(r"^const FAA_LOCS=.*\n", "", src, flags=re.M)
    src = re.sub(r"^const FAA_MORA=.*\n", lambda x: x[0] + locs_line(locs), src, flags=re.M)
    with open(path, "w", encoding="utf-8") as f: f.write(src)
    print(len(locs), "localizers, cycle", "-".join((y, m, d)))

def fetch_cifp(y, m, d, cache):
    return fetch(f"https://aeronav.faa.gov/Upload_313-d/cifp/CIFP_{y[2:]}{m}{d}.zip", f"{cache}/CIFP_{y[2:]}{m}{d}.zip")

def read_cifp(path):
    with zipfile.ZipFile(path) as z:
        return z.read("FAACIFP18").decode("ascii", "replace").splitlines()

def fixes_of(rows):
    out = []
    for x in rows:
        f = x[29:34].strip()
        if f and not f.startswith("RW") and out[-1:] != [f]: out.append(f)
    return out

def route_parts(kind, groups):
    """One SID ("D") or STAR ("E") from its CIFP records, keyed (route type,
    transition): the part each runway has of its own, the part all share, and
    the enroute transitions [ARINC 424 5.7: SID 1/4/T runway, 2/5 common, 3/6
    enroute; STAR 1/4 enroute, 2/5 common, 3/6 runway]."""
    runway, enroute = ("14T", "36") if kind == "D" else ("36", "14")
    rwys, common, trans = {}, [], {}
    for (rt, name), rows in sorted(groups.items()):
        f = fixes_of(rows)
        if rt in runway: rwys[name] = f
        elif rt in enroute: trans[name] = f
        elif len(f) > len(common): common = f
    if not any(rwys.values()): rwys = {}  # vectors only
    alt = leg_alts([x for _, rows in sorted(groups.items()) for x in rows])
    return {"legs": common, "rwys": rwys, "trans": sorted(trans), "transLegs": trans, **({"alt": alt} if alt else {})}

def leg_tokens(rows):
    """The legs of a route in order, those without a fix included: a fix is its identifier,
    any other "~" and its path terminator [ARINC 424 5.21], the course or heading, and what
    ends it: the altitude for CA and VA, the course to intercept for CI and VI; "L" or "R"
    after the terminator is the way to turn. FM and VM go on until the pilot says so. FA, a
    track from a fix to an altitude, is a CA with that fix after it; a heading that ends at it too. HA and HM are a hold at the fix before
    them, with its inbound course, its length ("T1" minute or "D7" NM) and for HA the altitude it
    ends at."""
    out = []
    for i, x in enumerate(rows):
        fix, path, crs, turn = x[29:34].strip(), x[47:49], x[70:74].strip(), x[43].strip()
        on = path == "FA" and (i == 0 or rows[i - 1][29:34].strip() != fix)  # a course from the fix, joined where it is met
        if fix and not fix.startswith("RW") and out[-1:] != [fix] and not on: out.append(fix)
        if path not in ("CA", "VA", "FA", "CI", "VI", "FM", "VM", "HA", "HM") or not crs.isdigit(): continue
        end = ""
        if path in ("HA", "HM"):
            h, a = hold_record(x), leg_alt(x)
            if not fix or path == "HA" and not a: continue
            out.append(f"~{path}{h['turn'][0]} {h['course']:g} {h['mode'][0]}{h['len']:g}" + (f" {a[1]}" if path == "HA" else ""))
            continue
        if path == "FA": path = "CA"
        if path in ("CA", "VA"):
            a = leg_alt(x)
            if not a: continue
            end = f" {a[1]}" + (f" {fix}" if x[47:49] == "FA" else "")
        elif path in ("CI", "VI"):
            nx = rows[i + 1] if i + 1 < len(rows) else None
            if not nx or nx[47:49] not in ("CF", "FA") or not nx[70:74].strip().isdigit(): continue
            end = f" {int(nx[70:74]) / 10:g}" + (f" {nx[29:34].strip()}" if nx[47:49] == "FA" else "")
        out.append(f"~{path}{turn if turn in ('L', 'R') else ''} {int(crs) / 10:g}{end}")
    return out

def missed_tokens(rows):
    """The missed approach after its first climb, which approach_legs() has, or None when every
    leg has a fix. Its hold is with the approach's others."""
    rows = [x for x in climb_from_map(rows) if x[47:49] not in ("HA", "HM")]
    at = next((i for i, x in enumerate(rows) if x[42] == "M"), None)
    if at is None: return None
    t = leg_tokens(rows[at + 1:])
    first = next((i for i, q in enumerate(t) if q[:3] in ("~CA", "~VA")), None)
    if first == 0: t = t[1:]
    return t if any(q.startswith("~") for q in t) else None

def route_tokens(kind, groups):
    """route_parts() with the legs that have no fix, or None when all have one."""
    runway, enroute = ("14T", "36") if kind == "D" else ("36", "14")
    rwys, common, trans = {}, [], {}
    for (rt, name), rows in sorted(groups.items()):
        t = leg_tokens(rows)
        if rt in runway: rwys[name] = t
        elif rt in enroute: trans[name] = t
        elif len(t) > len(common): common = t
    every = [common, *rwys.values(), *trans.values()]
    if not any(q.startswith("~") for t in every for q in t): return None
    return {"legs": common, "rwys": rwys, "transLegs": trans}

def runway_lights(code, sked, remark, rwy, ctaf):
    """A runway's edge lights as guide p. 168 names them. `code` is their intensity, blank
    without any; `sked` and `remark` are the airport's, such as "ACTVT REIL RWY 04; MIRL
    RWY 04/22 - CTAF": pilot controlled if that is said of this runway, or of none in
    particular. A remark that says anything else (by phone, on request) is part time."""
    if code in ("", "NONE"): return "NO LIGHTS"
    edge = [re.findall(r"\d\d?[LRC]?/\d\d?[LRC]?", x) for x in re.findall(r"[HML]IRLS?\b[^;.]*", remark)]
    named = [r for x in edge for r in x]
    f = re.search(r"(?:-|\bOPERATE)\s*(?:CTAF|(\d{3}\.\d+))", remark)
    if re.search(r"\b(ACTVT|ACTIVATE|PCL)\b", remark) and f and (not named or rwy in named):
        f = f.group(1) or ctaf
        if f: return f"PCL FREQ - {float(f):.3f}"
    if sked == "SS-SR" or "24/7" in remark: return "FULL TIME"
    return "PART TIME" if remark and (rwy in named or not re.search(r"\bRW?YS?\b", remark)) else "UNKNOWN"

def city(r):
    """"CALDWELL NJ" [guide Fig 5-33]"""
    c, st = r["CITY"].strip(), r["STATE_CODE"].strip()
    return f"{c.removesuffix(', ' + st)} {st}".strip()

MARK = "\u2060"  # word joiner: duplicate identifiers, docs/embedding.md

def in_us(lat, lon):
    """US states + PR/VI for the tile dataset. Guam/Marianas (east
    longitude, low latitude) are out of scope; the Aleutians east of
    170E are in, and tile longitudes wrap (docs/us-data.md)."""
    return 13 <= lat <= 72 and (lon <= -60 or lon >= 170)

def add_legs(procdb, legs):
    """The legs without a fix, into the procedures themselves as `more`: what addLegs() of the app does
    with FAA_LEGS, for the tiles."""
    for apt, entry in legs.items():
        for kind, of in entry.items():
            procs = procdb.setdefault(apt, {"APR": [], "ARR": [], "DEP": []}).setdefault(kind, [])
            for cifp, x in of.items():
                p = next((q for q in procs if q["cifp"] == cifp), None)
                if kind != "APR":
                    if not p: p = {"name": cifp, "cifp": cifp, "legs": [], "trans": []}; procs.append(p)
                    for k in ("rwys", "transLegs"): p[k] = {**{n: [] for n in x[k]}, **p.get(k, {})}
                    p["trans"] = [*p["trans"], *(n for n in x["transLegs"] if n not in p["trans"])]
                if p: p["more"] = x

def arc_centers(cifp):
    """Where arcs are flown around: {(identifier, region, section, airport or None): (lat, lon)}. A
    navaid's DME where it has one [ARINC 424 4.1.2, 4.1.4]."""
    out = {}
    for l in cifp:
        if len(l) < 51 or l[0] != "S": continue
        if l[4:6] == "D ": key, at = (l[13:17].strip(), l[19:21], "D", None), l[55:74]
        elif l[4:6] == "EA": key, at = (l[13:18].strip(), l[19:21], "EA", None), ""
        elif l[4] == "P" and l[12] == "C": key, at = (l[13:18].strip(), l[19:21], "PC", l[6:10].strip()), ""
        else: continue
        ll = latlon(at.strip()) or latlon(l[32:51].strip())
        if ll: out.setdefault(key, ll)
    return out

def leg_arcs(rows, place):
    """The arcs among the legs of a route: [from, to, lat and lon of the center, radius in NM, "L" or "R"],
    and those that could not be placed. AF is a DME arc around the recommended navaid, RF a turn of a
    set radius around a fix [ARINC 424 5.21, 5.24, 5.26, 5.144, 5.204]. place(identifier, region, section, airport)."""
    out, bad, was = [], [], None
    for x in rows:
        fix, path = x[29:34].strip(), x[47:49]
        if path in ("AF", "RF") and fix and was:
            nm = x[66:70] if path == "AF" else x[56:62]
            key = (x[50:54].strip(), x[54:56], x[78:80].strip()) if path == "AF" else (x[106:111].strip(), x[112:114], x[114:116].strip())
            at = place(*key, x[6:10].strip()) if nm.strip().isdigit() and x[43] in "LR" else None
            if at: out.append([was, fix, round(at[0], 6), round(at[1], 6), int(nm) / (10 if path == "AF" else 1000), x[43]])
            else: bad.append(f"{was} {fix}")
        was = fix or None
    return out, bad

def mark_duplicates(points, procdb, airways):
    """US-wide, identifiers repeat (NDBs especially). Keep every point:
    the first of a name (airport, then VOR, fix, NDB; then south-west)
    keeps it plain, the rest gain U+2060 marks. Procedure and airway
    references are rewritten to the marked id of the nearest point of
    that name to the airport / airway vertex they belong to."""
    prio = {"APT": 0, "VOR": 1, "FIX": 2, "NDB": 3}
    by_plain = defaultdict(list)
    for p in points: by_plain[p["id"]].append(p)
    for plain, group in by_plain.items():
        group.sort(key=lambda p: (prio[p["kind"]], p["lat"], p["lon"]))
        for i, p in enumerate(group): p["id"] = plain + MARK * i
    apt_at = {p["id"]: p for p in points if p["kind"] == "APT"}
    def resolve(fid, lat, lon):
        group = by_plain.get(fid)
        if not group or fid.startswith("RW"): return fid
        if len(group) == 1: return group[0]["id"]
        def d2(p):
            dlon = (p["lon"] - lon + 540) % 360 - 180
            return (p["lat"] - lat) ** 2 + (dlon * math.cos(math.radians(lat))) ** 2
        return min(group, key=d2)["id"]
    def fix_list(ids, at):
        def one(f):  # a leg without a fix may name one, last: "~CA 321 4000 PXR"
            head, _, last = f.rpartition(" ") if f[0] == "~" else ("", "", f)
            return f if f[0] == "~" and not re.match(r"[A-Z]{2}", last) else f"{head} {resolve(last, at['lat'], at['lon'])}".strip()
        return [one(f) if at else f for f in ids]
    def fix_dict(d, at):
        return {resolve(k, at["lat"], at["lon"]) if at else k: v for k, v in d.items()}
    for apt, entry in procdb.items():
        at = apt_at.get(apt)
        for kind in entry.values():
            for p in kind:
                for k in ("legs", "missed", "over"):
                    if k in p: p[k] = fix_list(p[k], at)
                for k in ("transLegs", "rwys"):
                    if k in p: p[k] = {t: fix_list(v, at) for t, v in p[k].items()}
                m = p.get("more")
                if isinstance(m, dict): p["more"] = {"legs": fix_list(m["legs"], at), **{k: {t: fix_list(v, at) for t, v in m[k].items()} for k in ("rwys", "transLegs")}}
                elif m: p["more"] = fix_list(m, at)

                for a in p.get("arcs", []): a[:2] = fix_list(a[:2], at)
                for k in ("alt", "missedAlt"):
                    if k in p: p[k] = fix_dict(p[k], at)
                if "transAlt" in p:
                    p["transAlt"] = {t: fix_dict(v, at) for t, v in p["transAlt"].items()}
                if "iaf" in p:
                    p["iaf"] = {t: resolve(v, at["lat"], at["lon"]) if at and v else v
                                for t, v in p["iaf"].items()}
                for k in ("faf", "map"):
                    if p.get(k): p[k] = resolve(p[k], at["lat"], at["lon"]) if at else p[k]
                for h in ([p["hold"]] if "hold" in p else []) + p.get("holds", []):
                    if at: h["fix"] = resolve(h["fix"], at["lat"], at["lon"])
    for awy in airways:
        awy["f"] = [resolve(f, awy["p"][2 * i + 1], awy["p"][2 * i])
                    for i, f in enumerate(awy["f"])]
    return points

def finish_us(points, procdb, legs, airways):
    """The US dataset's last step: the app adds the legs without a fix to the bundled region itself
    (FAA_LEGS), a tile has to come with them. Then identifiers that repeat are told apart."""
    add_legs(procdb, legs)
    return mark_duplicates(points, procdb, airways)

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--cycle", required="--localizers" not in sys.argv,
        help="AIRAC effective date YYYY-MM-DD (see tools/data_cycle.py check)")
    ap.add_argument("--dtpp-cycle", default=None, help="d-TPP cycle code e.g. 2613")
    ap.add_argument("--cache", default="/tmp/faa"); ap.add_argument("--localizers", action="store_true")
    ap.add_argument("--us", action="store_true", help="whole US, for tiles (docs/us-data.md)")
    ap.add_argument("--out-json", help="write US dataset JSON here instead of app/data-faa.js")
    a = ap.parse_args()
    keep = (lambda lat, lon, nm: in_us(lat, lon)) if a.us else (lambda lat, lon, nm: dist_nm(lat, lon) <= nm)
    out = os.path.join(os.path.dirname(__file__), "..", "app", "data-faa.js")
    if a.localizers: return add_localizers(out, a.cache)
    y, m, d = a.cycle.split("-"); mon = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][int(m)-1]
    os.makedirs(a.cache, exist_ok=True)
    cifp_zip = fetch_cifp(y, m, d, a.cache)
    nasr = {}
    for k in ("APT", "NAV", "FIX", "FRQ", "ILS"):
        nasr[k] = fetch(f"https://nfdc.faa.gov/webContent/28DaySub/extra/{d}_{mon}_{y}_{k}_CSV.zip",
                        f"{a.cache}/{d}_{mon}_{y}_{k}_CSV.zip")
    tpp_url = (f"https://nfdc.faa.gov/webContent/dtpp/{a.dtpp_cycle}.xml" if a.dtpp_cycle
               else "https://nfdc.faa.gov/webContent/dtpp/current.xml")
    tpp = fetch(tpp_url, f"{a.cache}/dtpp_{a.dtpp_cycle or 'current'}.xml")

    def rows(zpath, member):
        with zipfile.ZipFile(zpath) as z:
            with z.open(member) as f:
                yield from csv.DictReader(io.TextIOWrapper(f, encoding="utf-8-sig", errors="replace"))

    # --- NASR airports / runways / freq ---
    airports = {}
    for r in rows(nasr["APT"], "APT_BASE.csv"):
        if r["SITE_TYPE_CODE"] != "A" or r["ARPT_STATUS"] != "O": continue
        try: lat, lon = float(r["LAT_DECIMAL"]), float(r["LONG_DECIMAL"])
        except ValueError: continue
        if not keep(lat, lon, APT_NM): continue
        aid = r["ICAO_ID"].strip() or r["ARPT_ID"].strip()
        airports[aid] = {"id": aid, "lid": r["ARPT_ID"].strip(), "name": r["ARPT_NAME"].title(),
                         "lat": round(lat, 6), "lon": round(lon, 6), "kind": "APT",
                         "freq": None, "towered": r["TWR_TYPE_CODE"].strip().startswith("ATCT"),  # ATCT-TRACON, ATCT-RAPCON... are towers too
                         "elev": round(float(r["ELEV"] or 0)), "rwy": None, "_site": r["SITE_NO"], "_pu": r["FACILITY_USE_CODE"].strip()=="PU",
                         "city": city(r),
                         **({"svc": 1, "fuel": r["FUEL_TYPES"].strip()} if r["FUEL_TYPES"].strip() else {}),
                         "site": r["SITE_NO"].strip(), "sect": r["CHART_NAME"].strip(), "var": r["MAG_VARN"].strip() + r["MAG_HEMIS"].strip(),
                         "fss": [r["FSS_NAME"].strip(), r["TOLL_FREE_NO"].strip()], "bcn": r["BCN_LGT_SKED"].strip(),
                         **({"tpa": int(r["TPA"])} if r["TPA"].strip() else {}), "_sked": r["LGT_SKED"].strip(),
                         **({"rstr": 1} if r["FACILITY_USE_CODE"].strip() != "PU" else {})}
    by_site = {v["_site"]: v for v in airports.values()}
    for r in rows(nasr["APT"], "APT_RMK.csv"):  # what the schedule and the pattern altitude refer to
        v = by_site.get(r["SITE_NO"]); k = {"LGT_SKED": "lgts", "TPA": "tpa"}.get(r["REF_COL_NAME"])
        if v and k and r["TAB_NAME"] == "AIRPORT" and isinstance(v.get(k, ""), str):
            v[k] = " ".join([v.get(k, ""), *r["REMARK"].split()]).strip()
    best_rwy = {}
    aid_by_site = {v["_site"]: k for k, v in airports.items()}
    for r in rows(nasr["APT"], "APT_RWY.csv"):
        aid = aid_by_site.get(r["SITE_NO"])
        if not aid: continue
        ln = int(float(r["RWY_LEN"] or 0))
        if "/" in r["RWY_ID"]:  # not a helipad
            airports[aid].setdefault("_rwys", {})[r["RWY_ID"].strip()] = [r["RWY_ID"].strip(), ln, int(float(r["RWY_WIDTH"] or 0)),
                r["SURFACE_TYPE_CODE"].strip(), r["RWY_LGT_CODE"].strip(), None, None]
        if ln > best_rwy.get(aid, (0,))[0]:
            best_rwy[aid] = (ln, r["RWY_ID"].strip(), r["SURFACE_TYPE_CODE"].strip())
    # true alignment of longest runway (for symbol orientation)
    rwy_true = {}
    for r in rows(nasr["APT"], "APT_RWY_END.csv"):
        aid = aid_by_site.get(r["SITE_NO"])
        rw = airports[aid].get("_rwys", {}).get(r["RWY_ID"].strip()) if aid else None
        if rw and r["LAT_DECIMAL"].strip():  # its ends, in the order of its name
            k = int(r["RWY_END_ID"].strip() != rw[0].split("/")[0])
            rw[5 + k] = [round(float(r["LAT_DECIMAL"]), 6), round(float(r["LONG_DECIMAL"]), 6)]
            if float(r["DISPLACED_THR_LEN"] or 0):  # feet from each end, only where there is one
                if len(rw) == 7: rw.append([0, 0])
                rw[7][k] = int(float(r["DISPLACED_THR_LEN"]))
        if not aid or not r["TRUE_ALIGNMENT"].strip(): continue
        if aid in best_rwy and r["RWY_ID"].strip() == best_rwy[aid][1] and aid not in rwy_true:
            rwy_true[aid] = int(float(r["TRUE_ALIGNMENT"]))
    HARD = ("ASPH", "CONC")
    for aid, (ln, rid, surf) in best_rwy.items():
        airports[aid]["rwy"] = f"{rid} {ln}FT"
        if not surf.startswith(HARD): airports[aid]["soft"] = 1
        if aid in rwy_true: airports[aid]["rwyTrue"] = rwy_true[aid]
    USE = [("ATIS","ATIS"),("D-ATIS","D-ATIS"),("ASOS","ASOS"),("AWOS","AWOS"),("CD/P","CLNC DEL"),("CD/S","CLNC DEL"),
           ("GND/P","Ground"),("GND/S","Ground"),("LCL/P","Tower"),("LCL/S","Tower"),
           ("APCH/P","Approach"),("DEP/P","Departure"),("APCH/P DEP/P","Apch/Dep"),
           ("CTAF","CTAF"),("UNICOM","UNICOM"),("EMERG","Emergency")]
    labels = dict(USE)
    by_lid = defaultdict(list)
    for v in airports.values(): by_lid[v["lid"]].append(v)
    for r in rows(nasr["FRQ"], "FRQ.csv"):
        use, f = r["FREQ_USE"].strip(), r["FREQ"].strip()
        use = next((x for x in ("ASOS", "AWOS") if x in use), use)  # "12N ASOS", "22N AWOS-3PT"
        if use not in labels: continue
        try:
            if float(f) >= 137: continue  # VHF only; UHF military not shown
        except ValueError: continue
        for v in by_lid.get(r["SERVICED_FACILITY"].strip(), []):
            item = [labels[use], f]
            v.setdefault("freqs", [])
            if item not in v["freqs"]: v["freqs"].append(item)
            if use in ("LCL/P", "CTAF") and not v["freq"]: v["freq"] = f
    for v in airports.values():
        if v.get("freqs"):
            v["freqs"].sort(key=lambda x: [l for _, l in USE].index(x[0]))
        ctaf = next((f for l, f in v.get("freqs", []) if l == "CTAF"), None); sked = v.pop("_sked")
        v["rwys"] = [[*x[:4], runway_lights(x[4], sked, v.get("lgts", ""), x[0], ctaf), *x[5:]]
                     for x in sorted(v.pop("_rwys", {}).values(), key=lambda x: -x[1])]  # longest first
    marks = markers(rows(nasr["ILS"], "ILS_MKR.csv"), airports)
    ils_freq = {}
    for r in rows(nasr["ILS"], "ILS_BASE.csv"):
        aid = "K" + r["ARPT_ID"].strip() if len(r["ARPT_ID"].strip()) == 3 else r["ARPT_ID"].strip()
        if aid in airports and r["LOC_FREQ"]:
            ils_freq[(aid, r["RWY_END_ID"].strip().lstrip("0"))] = f"{float(r['LOC_FREQ']):.2f}"

    # --- NASR navaids / fixes ---
    points, nav_all, nav_list = {}, {}, []
    for r in rows(nasr["NAV"], "NAV_BASE.csv"):
        try: lat, lon = float(r["LAT_DECIMAL"]), float(r["LONG_DECIMAL"])
        except ValueError: continue
        if not r["NAV_STATUS"].strip().startswith("OPERATIONAL"): continue
        typ = r["NAV_TYPE"].strip()
        kind = "NDB" if "NDB" in typ else "VOR" if any(x in typ for x in ("VOR", "TACAN", "DME")) else None
        if not kind or not r["FREQ"]: continue
        nid = r["NAV_ID"].strip()
        sub = ("VORTAC" if "VORTAC" in typ else "VOR/DME" if "VOR/DME" in typ
               else "TACAN" if "TACAN" in typ else "DME" if typ == "DME"
               else "VOR" if "VOR" in typ else None)
        nav = {"id": nid, "name": (r["NAME"].title() + " " + typ.title()).strip(),
                       "lat": round(lat, 6), "lon": round(lon, 6), "kind": kind,
                       "freq": float(r["FREQ"]), "extra": 1, "city": city(r),
                       **({"cls": r["NDB_CLASS_CODE"].strip()} if kind == "NDB" else
                          {"cls": r["ALT_CODE"].strip(), "var": r["MAG_VARN"].strip() + r["MAG_VARN_HEMIS"].strip()}),
                       **({"sub": sub} if sub else {})}
        nav_all.setdefault(nid, nav); nav_list.append(nav)
        if not keep(lat, lon, FIX_NM): continue
        points[nid] = dict(nav)
    fix_names = {}
    for r in rows(nasr["FIX"], "FIX_BASE.csv"):
        try: lat, lon = float(r["LAT_DECIMAL"]), float(r["LONG_DECIMAL"])
        except ValueError: continue
        if not keep(lat, lon, 60): continue
        fid = r["FIX_ID"].strip()
        if len(fid) == 5 and fid.isalpha():
            fix_names.setdefault(fid, [])
            if (round(lat, 6), round(lon, 6)) not in fix_names[fid]:
                fix_names[fid].append((round(lat, 6), round(lon, 6)))

    # --- CIFP: terminal fixes, procedures ---
    cifp = read_cifp(cifp_zip)
    proc_airports = {k for k, v in airports.items() if keep(v["lat"], v["lon"], PROC_NM)}
    term_fix, enr_fix, thresholds, proc_legs = {}, {}, read_thresholds(cifp), defaultdict(list)
    path_points, sbas = {}, {}
    for l in cifp:
        if len(l) < 40 or l[0] != "S": continue
        if l[4] == "P" and l[12] == "C":  # terminal waypoint
            apt, fid = l[6:10].strip(), l[13:18].strip()
            ll = latlon(l[32:51].strip())
            if ll and len(fid) == 5:
                term_fix.setdefault(fid, [])
                if (round(ll[0], 6), round(ll[1], 6)) not in term_fix[fid]:
                    term_fix[fid].append((round(ll[0], 6), round(ll[1], 6)))
        elif l[4:6] == "EA":
            fid = l[13:18].strip(); ll = latlon(l[32:51].strip())
            if ll and len(fid) == 5:
                enr_fix.setdefault(fid, [])
                if (round(ll[0], 6), round(ll[1], 6)) not in enr_fix[fid]:
                    enr_fix[fid].append((round(ll[0], 6), round(ll[1], 6)))
        elif l[4] == "P" and l[12] in "DEF":
            apt = l[6:10].strip()
            if apt not in proc_airports: continue
            proc_legs[(apt, l[12], l[13:19].strip(), l[19], l[20:25].strip())].append(l)
        elif l[4] == "P" and l[12] == "P":  # path point of an LPV or LP approach, two records
            key = (l[6:10].strip(), l[13:19].strip())
            if l[26] == "1": path_points[key] = l
            elif key in path_points: sbas[key] = sbas_channel(path_points[key], l)

    # --- d-TPP real names ---
    tpp_names = defaultdict(list)
    root = ET.parse(tpp).getroot()
    for ap_el in root.iter("airport_name"):
        icao = ap_el.attrib.get("icao_ident", "")
        if icao not in proc_airports: continue
        for rec in ap_el.iter("record"):
            d = {c.tag: (c.text or "").strip() for c in rec}
            if d.get("chart_code") in ("IAP", "STR", "DP") and "CONT" not in d.get("chart_name", ""):
                tpp_names[icao].append(d)

    TYPE = {"I": "ILS", "L": "LOC", "R": "RNAV (GPS)", "H": "RNAV (RNP)", "V": "VOR", "N": "NDB",
            "D": "VOR/DME", "B": "LOC BC", "X": "LDA", "Q": "NDB/DME", "P": "GPS", "S": "VOR", "U": "SDF"}  # ARINC 424 5.10
    def apr_name(apt, pid):
        # match d-TPP chart by runway + type letter
        m = re.match(r"([A-Z])(\d\d)([LRC]?)-?([A-Z])?$", pid)
        if not m: return pid.replace("RNV-", "RNAV (GPS)-")  # circling only, or not to a runway
        typ, rwy, suf, var = m.groups(); rwy = rwy.lstrip("0") or "0"
        for d in tpp_names.get(apt, []):
            cn = d["chart_name"]
            if d["chart_code"] != "IAP": continue
            if re.search(rf"RWY 0?{rwy}{suf}\b", cn) and (
                (typ == "R" and "RNAV (GPS)" in cn) or (typ == "H" and "RNP" in cn) or
                (typ == "I" and cn.startswith("ILS")) or (typ == "L" and "LOC" in cn and "ILS" not in cn) or
                (typ == "V" and cn.startswith("VOR")) or (typ == "N" and cn.startswith("NDB"))):
                if var and f" {var} " not in cn and not cn.rstrip().endswith(" " + var): continue
                return cn
        return TYPE.get(typ, typ) + (f" {var}" if var else "") + f" RWY {rwy.zfill(2)}{suf}"

    def leg_fix(l):
        fid = l[29:34].strip(); sec = l[35:37]
        if fid.startswith("RW"): return None  # runway threshold -> airport
        return fid or None

    loc_freqs = localizer_freqs(cifp)

    centers, lost = arc_centers(cifp), []  # of DME arcs
    def place(ident, region, section, apt):
        return next((centers[k] for k in ((ident, region, section, None), (ident, region, section, apt)) if k in centers), None)
    def arcs_of(apt, pid, groups):
        out = []
        for rows in groups:
            got, bad = leg_arcs(rows, place); lost.extend(f"{apt} {pid} {b}" for b in bad)
            out += [a for a in got if a not in out]
        over = fly_overs(groups)
        return {**({"arcs": out} if out else {}), **({"over": over} if over else {})}
    procdb, referenced = {}, set()
    legs_out = {}  # legs without a fix, by airport, kind and procedure
    proc_by_apt = defaultdict(dict)
    for key, legs in proc_legs.items(): proc_by_apt[key[0]][key] = legs
    for apt in sorted(proc_airports):
        entry = {"APR": [], "ARR": [], "DEP": []}
        # approaches: route type R/L/etc = final, A = transition, M = missed (in final seq)
        by_pid = defaultdict(lambda: {"trans": {}, "apr": None, "reversal": [], "iaf": {}, "hf": [], "hm": None, "rows": []})
        for (a2, sub, pid, rt, trans), legs in proc_by_apt.get(apt, {}).items():
            if a2 != apt or sub != "F": continue
            level = next((service_level(x) for x in legs if x[38:40] == "2W"), None)
            legs = sorted([x for x in legs if x[38] in '01 '], key=lambda x: x[26:29])  # drop continuation records
            fixes = [leg_fix(x) for x in legs]
            by_pid[pid]["rows"].append(legs)
            if rt == "A":
                by_pid[pid]["trans"][trans] = [f for i,f in enumerate(fixes) if f and (i==0 or f!=fixes[i-1])]
                ta={f:leg_alt(x) for x,f in zip(legs,fixes) if f and leg_alt(x)}
                if ta: by_pid[pid].setdefault("transAlt",{})[trans]=ta
                by_pid[pid]["iaf"].update(initial_fixes(trans, legs))
                if any(x[47:49] in ("HF", "PI") for x in legs): by_pid[pid]["reversal"].append(trans)  # its hold or procedure turn is flown once
                for x in legs:
                    if x[47:49] == "HF" and hold_record(x) not in by_pid[pid]["hf"]:
                        by_pid[pid]["hf"].append(hold_record(x))
                    if x[47:49] == "PI": by_pid[pid]["hf"].append(procedure_turn(x))
            else:
                by_pid[pid]["apr"] = approach_legs(legs)
                if missed_tokens(legs): legs_out.setdefault(apt, {}).setdefault("APR", {})[pid] = missed_tokens(legs)
                if level: by_pid[pid]["apr"]["level"] = level
                by_pid[pid]["nav"] = final_navaid(legs)
                hm = next((x for x in legs if x[47:49] == "HM"), None)
                if hm: by_pid[pid]["hm"] = hold_record(hm)
        for pid, p in sorted(by_pid.items()):
            if not p["apr"]: continue
            m = re.match(r"[A-Z](\d\d)([A-Z]?)", pid); rwy = (m.group(1).lstrip("0") + m.group(2)) if m else ""
            apr = p["apr"]; end = apr.get("map", "")
            if end.startswith("RW"): apr["rw"] = thresholds[(apt, end)]  # MAP at the runway: threshold position and elevation
            elif not end: apr["legs"].append(apt)
            legs = [f for f in apr["legs"] if not f.startswith("RW")]
            trans = sorted(p["trans"].keys())
            # transition legs prepended by app only if trans fix not in legs;
            # store full transition sequence in transLegs for fidelity
            entry["APR"].append({"name": apr_name(apt, pid), **apr,
                "trans": trans + ["VECTORS"], "transLegs": p["trans"], "reversal": p["reversal"], "rwy": rwy,
                **({"iaf": p["iaf"]} if p["iaf"] else {}), **({"ch": sbas[(apt, pid)]} if (apt, pid) in sbas else {}),
                "freq": approach_freq(pid, p.get("nav"), ils_freq.get((apt, rwy)), nav_all, loc_freqs), "cifp": pid,
                **({"hold": p["hm"]} if p["hm"] else {}),
                **({"holds": [*p["hf"], *([p["hm"]] if p["hm"] else [])]} if p["hf"] else {}),
                **({"transAlt": p["transAlt"]} if p.get("transAlt") else {}), **arcs_of(apt, pid, p["rows"])})
            referenced.update(legs); referenced.update(apr["missed"])
            for v in p["trans"].values(): referenced.update(v)
        for sub, kind in (("D", "DEP"), ("E", "ARR")):
            by_pid = defaultdict(dict)
            for (a2, s2, pid, rt, trans), legs in proc_by_apt.get(apt, {}).items():
                if a2 != apt or s2 != sub: continue
                by_pid[pid][(rt, trans)] = sorted([x for x in legs if x[38] in '01 '], key=lambda x: x[26:29])
            for pid, groups in sorted(by_pid.items()):
                p, more = route_parts(sub, groups), route_tokens(sub, groups)
                if more: legs_out.setdefault(apt, {}).setdefault(kind, {})[pid] = more
                parts = [p["legs"], *p["rwys"].values(), *p["transLegs"].values()]
                if not any(parts) and not (more and more["rwys"]): continue  # no fix, and no heading either
                name = pid
                for d in tpp_names.get(apt, []):
                    if d.get("faanfd18", "").endswith("." + pid) or d.get("faanfd18", "").startswith(pid + "."):
                        name = d["chart_name"]; break
                entry[kind].append({"name": name, **p, "cifp": pid, **arcs_of(apt, pid, groups.values())})
                for v in parts: referenced.update(v)
        if any(entry.values()): procdb[apt] = entry

    # --- assemble points: core first (KCDW area), then rest by distance ---
    for fid in referenced:
        if fid in nav_all and fid not in points and fid not in airports:
            points[fid] = nav_all[fid]
    for fid in referenced | set(fix_names) | {k for k,v in enr_fix.items() if keep(v[0][0], v[0][1], 60)}:
        if fid in points or fid in airports: continue
        cands = term_fix.get(fid) or enr_fix.get(fid) or fix_names.get(fid) or []
        ll = min(cands, key=lambda c: dist_nm(*c)) if cands else None
        if ll:
            points[fid] = {"id": fid, "name": fid + " fix", "lat": ll[0], "lon": ll[1],
                           "kind": "FIX", "freq": None, "extra": 1}
    airports = {k: v for k, v in airports.items() if v.pop("_pu", True) or v["towered"]
                or k in procdb or (v.get("rwy") and int(re.search(r"(\d+)FT", v["rwy"]).group(1)) >= 2500)}
    core = ["KCDW", "KTEB", "KHPN", "KMMU", "KEWR", "KJFK", "KLGA"]
    if a.us:
        # every navaid, and every coordinate of every fix name that is
        # referenced, enroute, or in NASR; duplicates are marked below
        fix_pts, seen_fix = [], set()
        for src in (term_fix, enr_fix, fix_names):
            for fid, coords in src.items():
                if src is term_fix and fid not in referenced: continue
                for lat, lon in coords:
                    if not in_us(lat, lon) or (fid, lat, lon) in seen_fix: continue
                    seen_fix.add((fid, lat, lon))
                    fix_pts.append({"id": fid, "name": fid + " fix", "lat": lat,
                                    "lon": lon, "kind": "FIX", "freq": None, "extra": 1})
        allpts = list(airports.values()) + [dict(n) for n in nav_list
                                            if in_us(n["lat"], n["lon"])] + fix_pts
    else:
        allpts = list(airports.values()) + list(points.values())
    for v in allpts:
        v.pop("_site", None); v.pop("lid", None)
        if v["id"] not in core: v.setdefault("extra", 1)
        if v["kind"] == "APT" and not v.get("freq"): v["freq"] = "122.8"
        if v["kind"] == "APT" and not v.get("rwy"): v["rwy"] = "01/19 2000FT"
    allpts.sort(key=lambda v: (core.index(v["id"]) if v["id"] in core else 99,
                               dist_nm(v["lat"], v["lon"])))
    if a.us:
        wpts = allpts  # duplicates kept and marked after airways exist
    else:
        # dedupe by id alone, APT > VOR > FIX > NDB
        prio = {"APT": 0, "VOR": 1, "FIX": 2, "NDB": 3}; seen, wpts = {}, []
        for v in sorted(allpts, key=lambda v: prio[v["kind"]]):
            if v["id"] not in seen: seen[v["id"]] = v
        wpts = [seen[v["id"]] for v in allpts if seen[v["id"]] is v]
    # order procdb: KCDW, KTEB first (app defaults), then by distance
    procdb = {k: procdb[k] for k in sorted(procdb, key=lambda k: (
        core.index(k) if k in core else 99,
        0 if a.us else dist_nm(airports[k]["lat"], airports[k]["lon"])))}
    # --- CIFP ER airway records (public domain) ---
    # Fix coords keyed (ident, region): EA enroute wpt, D VOR, DB NDB.
    _coords = {}
    for l in cifp:
        if len(l) < 51 or l[0] != "S": continue
        if l[4:6] == "EA": key = (l[13:18].strip(), l[19:21].strip())
        elif l[4:6] == "D ": key = (l[13:17].strip(), l[19:21].strip())
        elif l[4:6] == "DB": key = (l[13:18].strip(), l[19:21].strip())
        else: continue
        ll = latlon(l[32:51].strip())
        if ll and key[0]: _coords.setdefault(key, ll)
    _routes = {}
    for l in cifp:
        if l[4:6] != "ER": continue
        _routes.setdefault(l[13:18].strip(), []).append(
            (int(l[25:29]), l[29:34].strip(), l[34:36].strip()))
    airways = []
    _bbox = (-180.0, 13.0, 180.0, 72.0) if a.us else (-80.0, 37.7, -68.6, 44.4)
    for rid, pts in _routes.items():
        seg = [(fid, _coords[(fid, reg)]) for _, fid, reg in sorted(pts)
               if (fid, reg) in _coords]
        run = []
        for fid, (lat, lon) in seg:
            if _bbox[0] <= lon <= _bbox[2] and _bbox[1] <= lat <= _bbox[3]:
                run.append((fid, [round(lon, 4), round(lat, 4)]))
            elif run:
                if (_bbox[0]-3 <= lon <= _bbox[2]+3
                        and _bbox[1]-3 <= lat <= _bbox[3]+3):
                    run.append((fid, [round(lon, 4), round(lat, 4)]))
                if len(run) > 1:
                    airways.append({"id": rid,
                                    "cls": "H" if rid[0] in "JQ" else "L",
                                    "f": [f for f, _ in run],
                                    "p": [c for _, pt in run for c in pt]})
                run = []
        if len(run) > 1:
            airways.append({"id": rid, "cls": "H" if rid[0] in "JQ" else "L",
                            "f": [f for f, _ in run],
                            "p": [c for _, pt in run for c in pt]})

    # Grid MORA (CIFP AS): highest terrain and obstacles plus clearance in each
    # one degree square, hundreds of feet, west to east, rows from the south.
    s0, n0, w0, e0 = (13, 72, -180, 180) if a.us else (37, 44, -80, -69)
    rows = {}
    for l in cifp:
        m = re.match(r"S   AS       ([NS])(\d\d)([EW])(\d{3})", l)
        if not m: continue
        lat = int(m[2]) * (1 if m[1] == "N" else -1); lon = int(m[4]) * (1 if m[3] == "E" else -1)
        for i in range(30):
            if s0 <= lat <= n0 and w0 <= lon + i < e0:
                v = l[30 + 3 * i:33 + 3 * i]
                rows.setdefault(lat, {})[lon + i] = int(v) if v.isdigit() else None
    mora = {"lat": s0, "lon": w0, "rows": [[rows.get(a, {}).get(o) for o in range(w0, e0)] for a in range(s0, n0 + 1)]}

    # validate legs resolve
    ids = {v["id"] for v in wpts}; bad = []
    for apt, e in procdb.items():
        for kind in e.values():
            for p in kind:
                for f in p["legs"] + p.get("missed", []) + [x for k in ("transLegs", "rwys") for v in p.get(k, {}).values() for x in v]:
                    if f not in ids and f != apt and not f.startswith("RW"): bad.append((apt, p["name"], f))
    meta = {"cycle": a.cycle, "source": "FAA CIFP ARINC424 + NASR + d-TPP (public domain)",
            "centre": "KCDW", "aptNm": APT_NM, "procNm": PROC_NM, "fixNm": FIX_NM,
            "counts": {"points": len(wpts), "airports": sum(v["kind"]=="APT" for v in wpts),
                       "vor": sum(v["kind"]=="VOR" for v in wpts), "ndb": sum(v["kind"]=="NDB" for v in wpts),
                       "fix": sum(v["kind"]=="FIX" for v in wpts), "procAirports": len(procdb),
                       "approaches": sum(len(e["APR"]) for e in procdb.values()),
                       "stars": sum(len(e["ARR"]) for e in procdb.values()),
                       "sids": sum(len(e["DEP"]) for e in procdb.values())},
            "unresolvedLegs": bad[:20]}
    if lost: print(len(lost), "arcs without a center, straight:", "; ".join(lost[:10]))
    if a.us:
        finish_us(wpts, procdb, legs_out, airways)
        meta["centre"] = None; meta["counts"]["points"] = len(wpts)
        meta["unresolvedLegs"] = bad[:20]
        dest = a.out_json or "us-nav.json"
        with open(dest, "w") as f:
            json.dump({"meta": meta, "points": wpts, "procedures": procdb,
                       "airways": airways, "mora": mora,
                       "localizers": localizers(cifp, airports, thresholds)},
                      f, separators=(",", ":"))
        print(json.dumps(meta, indent=1)); print("wrote", dest, os.path.getsize(dest)); return
    with open(out, "w") as f:
        f.write("// GENERATED by tools/fetch_faa_data.py — FAA CIFP/NASR/d-TPP public-domain data,\n")
        f.write(f"// cycle {a.cycle}, KCDW-region subset. Training only, NOT for navigation.\n")
        f.write("const FAA_META=globalThis.FAA_META=" + json.dumps(meta) + ";\n")
        f.write("const FAA_WPTS=" + json.dumps(wpts, separators=(",", ":")) + ";\n")
        f.write("const FAA_PROCDB=" + json.dumps(procdb, separators=(",", ":")) + ";\n")
        f.write("const FAA_AIRWAYS=" + json.dumps(airways, separators=(",", ":")) + ";\n")
        f.write("const FAA_MORA=" + json.dumps(mora, separators=(",", ":")) + ";\n")
        f.write("const FAA_MARKERS=" + json.dumps(marks, separators=(",", ":")) + ";\n")
        f.write(locs_line(localizers(cifp, airports, thresholds)))
        f.write("const FAA_LEGS=" + json.dumps(legs_out, separators=(",", ":")) + ";\n")
        f.write("""// Replace synthetic DB in place (same const bindings; synthetic = fallback).
if(FAA_WPTS.length>50&&Object.keys(FAA_PROCDB).length>5){
  const _usr=WPTS.filter(w=>w.kind==="USER");
  WPTS.splice(0,WPTS.length,...FAA_WPTS,..._usr);
  for(const k of Object.keys(PROCDB))delete PROCDB[k];
  Object.assign(PROCDB,FAA_PROCDB);
  addLegs(FAA_LEGS);
}
""")
    print(json.dumps(meta, indent=1)); print("wrote", out, os.path.getsize(out))

if __name__ == "__main__":
    main()
