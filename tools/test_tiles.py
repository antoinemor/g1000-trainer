#!/usr/bin/env python3
"""Tile builder checks on made-up data: python3 tools/test_tiles.py"""
import gzip, hashlib, json, os, struct, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_tiles as bt

M = "\u2060"  # word joiner, the duplicate-id mark
nav = {
    "points": [
        {"id": "KAAA", "lat": 39.5, "lon": -104.8, "kind": "APT", "name": "A", "city": "TOWN CO", "freq": "118.3", "elev": 5000, "var": "8E"},
        {"id": "AB", "lat": 39.6, "lon": -104.7, "kind": "NDB", "freq": 350},
        {"id": "AB" + M, "lat": 30.0, "lon": -90.0, "kind": "NDB", "freq": 350},
        {"id": "FIXAA", "lat": 39.7, "lon": -104.8, "kind": "FIX", "freq": None},
        {"id": "ALEUT", "lat": 52.0, "lon": 179.5, "kind": "FIX"},  # wraps to -180.5
    ],
    "procedures": {"KAAA": {"APR": [{"name": "RNAV RWY 18", "legs": ["FIXAA", "KAAA"], "missed": [], "cifp": "R18"}],
                            "ARR": [], "DEP": []}},
    "airways": [{"id": "V1", "cls": "L", "f": ["FIXAA", "AB"], "p": [-104.8, 39.7, -90.0, 30.0]}],
    "mora": {"lat": 38, "lon": -106, "rows": [[100, 110], [120, None]]},
    "localizers": [{"apt": "KAAA", "rwy": "18", "freq": 110.3, "lat": 39.49, "lon": -104.8, "t": 180, "w": 5, "thr": [39.51, -104.8, 5000], "gs": [3, 50]}],
}
map_data = {"geo": {"land": [[-105, 39, -104, 39, -104, 40, -105, 40, -105, 39]],
                    "cities": [{"n": "Town", "pop": 50000, "lat": 39.6, "lon": -104.9}]},
            "airspace": [{"id": "KAAA", "name": "A", "cls": "D",
                          "areas": [{"f": 0, "c": 8000, "r": [-105, 39.4, -104.6, 39.4, -104.6, 39.6, -105, 39.6]}]}]}
obstacles = [395100, -1048000, 300, 5300, 1, 396000, -1047000, 200, 5200, 0]
# fetch_airport_maps.py --us --out-json shape: {meta, airports}; KZZZ is
# mapped but not among the nav points and must still get a tile.
airport_maps = {"meta": {"source": "FAA ADDS Airport Mapping (public use)", "airports": 2},
                "airports": {
                    "KZZZ": {"at": [41.0, -103.0], "twy": [], "apron": [], "hot": [["1", [0, 0, 10, 0, 10, 10, 0, 10]]]},
                    "KAAA": {"at": [39.5, -104.8],
                             "twy": [["A", [0, 0, 100, 0, 100, 20, 0, 20]]],
                             "apron": [["", [-50, -50, 50, -50, 50, 50, -50, 50]]],
                             "hot": []}}}

def read_gz(path):
    return json.loads(gzip.decompress(open(path, "rb").read()))

with tempfile.TemporaryDirectory() as td:
    tdir = os.path.join(td, "terrain"); os.makedirs(tdir)
    meta = {"north": 40, "west": -106, "step": 0.0025, "cols": 4, "rows": 3,
            "runways": {"KAAA": [["18", 39.51, -104.8, 5000, "36", 39.49, -104.8, 5000, 100]]},
            "region": "UNITED STATES"}
    json.dump(meta, open(os.path.join(tdir, "-106_38.json"), "w"))
    open(os.path.join(tdir, "-106_38.bin"), "wb").write(
        struct.pack("<12h", *range(5000, 5012)) + bytes([0, 255] * 6))
    wdir = os.path.join(td, "water"); os.makedirs(wdir)
    water = {"west": -106, "south": 38, "pad": 0.05, "unit": 0.0001,
             "source": "USGS 3D Hydrography Program (public domain)",
             "sea": [], "lakes": [[1000, 1000, 500, 0, 0, 500, -500, 0]]}
    json.dump(water, open(os.path.join(wdir, "-106_38.json"), "w"))
    # water for every nav tile (the coverage gate refuses holes), plus
    # a stale tile from a previous cycle's set, which is not published
    for w, s_ in ((-90, 30), (178, 52), (0, 0)):
        json.dump({**water, "west": w, "south": s_, "lakes": []},
                  open(os.path.join(wdir, f"{w}_{s_}.json"), "w"))
    out = os.path.join(td, "out")
    manifest = bt.build(nav, map_data, obstacles, tdir, None, out, "2026-12-24",
                        airport_maps=airport_maps, water_dir=wdir)
    assert manifest["cycle"] == "2026-12-24" and manifest["counts"]["points"] == 5
    assert manifest["tree"] == "2026-12-24", "tree defaults to cycle"
    assert manifest["counts"]["airportMaps"] == 2
    # every manifest hash is the file's
    for rel, info in manifest["files"].items():
        data = open(os.path.join(out, rel), "rb").read()
        assert hashlib.sha256(data).hexdigest() == info["sha256"], rel
        assert len(data) == info["bytes"], rel
    tile = read_gz(os.path.join(out, "nav/-106_38.json.gz"))
    assert [p["id"] for p in tile["points"]] == ["KAAA", "AB", "FIXAA"], tile["points"]
    assert tile["localizers"][0]["apt"] == "KAAA"
    assert tile["obstacles"][3] == 5200, "lowest top first"
    assert tile["mora"] == {"lat": 38, "lon": -106, "rows": [[100, 110], [120, None]]}
    assert tile["map"]["geo"]["cities"][0]["n"] == "Town"
    assert tile["map"]["airspace"][0]["id"] == "KAAA"
    assert tile["airways"][0]["id"] == "V1"
    far = read_gz(os.path.join(out, "nav/-90_30.json.gz"))
    assert far["points"][0]["id"] == "AB" + M and far["airways"], "duplicate id + airway reach"
    aleut = read_gz(os.path.join(out, "nav/178_52.json.gz"))
    assert aleut["points"][0]["id"] == "ALEUT", "antimeridian wrap tile"
    proc = read_gz(os.path.join(out, "proc/KAAA.json.gz"))
    assert proc["procedures"]["APR"][0]["legs"] == ["FIXAA", "KAAA"]
    apt = read_gz(os.path.join(out, "apt/KAAA.json.gz"))
    assert apt == {"apt": "KAAA", "cycle": "2026-12-24",
                   "map": airport_maps["airports"]["KAAA"]}, apt
    assert "apt/KZZZ.json.gz" in manifest["files"], "mapped, not a nav point"
    index = read_gz(os.path.join(out, "index.json.gz"))
    assert index["procedures"] == ["KAAA"] and len(index["points"]) == 5
    assert index["airportMaps"] == ["KAAA", "KZZZ"], index["airportMaps"]
    assert manifest["counts"]["waterTiles"] == 3
    assert index["waterTiles"] == ["-106_38", "-90_30", "178_52"], index["waterTiles"]
    assert "water/0_0.json.gz" not in manifest["files"], "stale water tile skipped"
    wtile = read_gz(os.path.join(out, "water/-106_38.json.gz"))
    assert wtile == {**water, "cycle": "2026-12-24"}, wtile
    # malformed water refused: rings must be even-length integer deltas
    json.dump({**water, "lakes": [[1, 2, 3]]},
              open(os.path.join(wdir, "-106_38.json"), "w"))
    try:
        bt.build(nav, None, None, None, None, os.path.join(td, "badwater"),
                 "x", water_dir=wdir)
        raise SystemExit("bad water not refused")
    except SystemExit as e:
        assert "water" in str(e), e
    json.dump(water, open(os.path.join(wdir, "-106_38.json"), "w"))
    # a ring that decodes outside the padded tile is refused
    json.dump({**water, "lakes": [[99999, 0, 500, 0, 0, 500, -500, 0]]},
              open(os.path.join(wdir, "-106_38.json"), "w"))
    try:
        bt.build(nav, None, None, None, None, os.path.join(td, "badwater2"),
                 "x", water_dir=wdir)
        raise SystemExit("out-of-tile water ring not refused")
    except SystemExit as e:
        assert "leaves the tile" in str(e), e
    json.dump(water, open(os.path.join(wdir, "-106_38.json"), "w"))
    # missing water dir, and a water tree with holes, both refuse
    for bad_dir in (os.path.join(td, "no-water"),):
        try:
            bt.build(nav, None, None, None, None, os.path.join(td, "badwater3"),
                     "x", water_dir=bad_dir)
            raise SystemExit("missing water dir not refused")
        except SystemExit as e:
            assert "water" in str(e), e
    os.remove(os.path.join(wdir, "-90_30.json"))
    os.remove(os.path.join(wdir, "178_52.json"))
    try:
        bt.build(nav, None, None, None, None, os.path.join(td, "badwater4"),
                 "x", water_dir=wdir)
        raise SystemExit("water coverage hole not refused")
    except SystemExit as e:
        assert "water covers 1/3" in str(e), e
    for w, s_ in ((-90, 30), (178, 52)):
        json.dump({**water, "west": w, "south": s_, "lakes": []},
                  open(os.path.join(wdir, f"{w}_{s_}.json"), "w"))
    assert index["points"][0]["var"] == "8E"
    raw = gzip.decompress(open(os.path.join(out, "terrain/-106_38.bin.gz"), "rb").read())
    head, body = raw.split(b"\n", 1)
    assert json.loads(head)["cols"] == 4 and len(body) == 36
    assert struct.unpack("<12h", body[:24])[0] == 5000 and body[25] == 255
    # deterministic rebuild (bare {APT: map} accepted too, same bytes)
    out2 = os.path.join(td, "out2")
    m2 = bt.build(nav, map_data, obstacles, tdir, None, out2, "2026-12-24",
                  airport_maps=airport_maps["airports"], water_dir=wdir)
    assert m2["files"] == manifest["files"], "byte-identical rebuild"
    # malformed airport maps refused before anything is written
    assert bt.airport_maps_of({}) == {} and bt.airport_maps_of(None) == {}
    for bad_maps in ({"../KAAA": {"at": [39.5, -104.8]}},
                     {"meta": {"airports": 277}, "airports": {}},
                     {"KAAA": {"twy": []}},
                     {"KAAA": {"at": [39.5, float("nan")]}},
                     {"KAAA": {"at": [39.5, -104.8], "twy": {}}}):
        try:
            bt.build(nav, None, None, None, None, os.path.join(td, "badapt"),
                     "x", airport_maps=bad_maps)
            raise SystemExit(f"bad airport maps not refused: {bad_maps}")
        except SystemExit as e:
            assert "airport maps" in str(e), e
    assert not os.path.exists(os.path.join(td, "badapt"))
    # duplicate ids refused
    bad = dict(nav, points=nav["points"] + [dict(nav["points"][1])])
    try:
        bt.build(bad, None, None, None, None, os.path.join(td, "bad"), "x")
        raise SystemExit("duplicate ids not refused")
    except SystemExit as e:
        assert "duplicate" in str(e)
# Clipping: a continent-sized ring and a diagonal airway must not be
# duplicated whole into every tile in their bbox (first live build:
# 3988 nav tiles, 660 MB before terrain).
nav2 = {"points": [{"id": "P1", "lat": 39.5, "lon": -104.8, "kind": "FIX"},
                   {"id": "P2", "lat": 41.5, "lon": -102.8, "kind": "FIX"}],
        "procedures": {},
        "airways": [{"id": "V9", "p": [-104.8, 39.5, -102.8, 41.5]}]}
map2 = {"geo": {"land": [[-120, 30, -90, 30, -90, 50, -120, 50]],
                "rivers": [{"n": "R", "r": 1,
                            "p": [-120, 39.5, -90, 39.5]}]},
        "airspace": []}
with tempfile.TemporaryDirectory() as td:
    out = os.path.join(td, "out")
    m = bt.build(nav2, map2, None, None, None, out, "2026-12-24")
    # airway crosses only the diagonal tiles, not the bbox corners
    assert m["counts"]["navTiles"] == 2, m["counts"]
    # no airport maps given: empty index list + count, no apt/ files
    assert m["counts"]["airportMaps"] == 0 and m["counts"]["waterTiles"] == 0
    assert read_gz(os.path.join(out, "index.json.gz"))["waterTiles"] == []
    assert read_gz(os.path.join(out, "index.json.gz"))["airportMaps"] == []
    assert not any(f.startswith("apt/") for f in m["files"])
    tile = read_gz(os.path.join(out, "nav/-106_38.json.gz"))
    ring = tile["map"]["geo"]["land"][0]
    xs, ys = ring[0::2], ring[1::2]
    assert min(xs) >= -106.06 and max(xs) <= -103.94, (min(xs), max(xs))
    assert min(ys) >= 37.94 and max(ys) <= 40.06, (min(ys), max(ys))
    river = tile["map"]["geo"]["rivers"][0]["p"]
    assert min(river[0::2]) >= -106.06 and max(river[0::2]) <= -103.94
print("ALL PASS (tiles)")

# publish_tiles.sh: same-cycle republish allowed only when additive
# (every published file byte-identical), refused on any mutation.
import subprocess
with tempfile.TemporaryDirectory() as td:
    bare = os.path.join(td, "remote.git")
    subprocess.run(["git", "init", "-q", "--bare", bare], check=True)
    def tree(name, files):
        d = os.path.join(td, name); os.makedirs(d)
        man = {"cycle": "2026-12-24", "files": {}}
        for rel, data in files.items():
            fp = os.path.join(d, rel); os.makedirs(os.path.dirname(fp), exist_ok=True)
            open(fp, "wb").write(data)
            man["files"][rel] = {"sha256": hashlib.sha256(data).hexdigest(),
                                 "bytes": len(data)}
        json.dump(man, open(os.path.join(d, "manifest.json"), "w"))
        return d
    script = os.path.join(os.path.dirname(__file__), "publish_tiles.sh")
    pub = lambda d: subprocess.run(["bash", script, d, "2026-12-24", bare],
                                   capture_output=True, text=True)
    assert pub(tree("a", {"nav/x.json.gz": b"one",
                          "index.json.gz": b"v1"})).returncode == 0
    assert pub(tree("b", {"nav/x.json.gz": b"one", "index.json.gz": b"v2",
                          "apt/KAAA.json.gz": b"map"})).returncode == 0, \
        "additive republish allowed (index may change)"
    r = pub(tree("c", {"nav/x.json.gz": b"CHANGED",
                       "apt/KAAA.json.gz": b"map"}))
    assert r.returncode != 0 and "immutable" in r.stderr, r.stderr
# An airspace is never cut: a cut edge would be drawn as a boundary that
# isn't there. Each tile it touches has all of it, the same in each, so a
# client that joins tiles can keep one; a tile it doesn't touch has none.
with tempfile.TemporaryDirectory() as td:
    pts = [{"id": f"P{w}{s}", "lat": s + 1, "lon": w + 1, "kind": "FIX"} for w in (-106, -104, -102) for s in (38, 40)]
    ring = [-104.5, 39, -103.5, 39, -103.5, 40.5, -104.5, 40.5]; shelf = [-104.4, 39.2, -104.2, 39.2, -104.2, 39.4]
    area = {"id": "KBBB", "name": "B", "cls": "B", "areas": [{"f": 0, "c": 10000, "r": ring}, {"f": 3000, "c": 10000, "r": shelf}]}
    bt.build({"points": pts}, {"geo": {}, "airspace": [area]}, None, None, None, td, "2026-12-24")
    got = {n: (read_gz(os.path.join(td, "nav", n)).get("map") or {}).get("airspace", []) for n in os.listdir(os.path.join(td, "nav"))}
    for n in ("-106_38", "-104_38", "-106_40", "-104_40"):
        assert got[n + ".json.gz"] == [area], (n, got[n + ".json.gz"])
    for n in ("-102_38", "-102_40"):
        assert got[n + ".json.gz"] == [], n

# The legs without a fix (climb on a heading, fly one to intercept, fly one until told) are in the US dataset, in the
# procedures as `more`: KBUR's missed approach flies 210 to the 266 course, its departures are vectors from the runway
import fetch_faa_data as ff
db = {"KAAA": {"APR": [{"cifp": "I08", "legs": ["AB"], "missed": ["AB"]}], "ARR": [], "DEP": []}}
legs = {"KAAA": {"APR": {"I08": ["~VI 210 266", "AB"]}, "DEP": {"VNY4": {"legs": ["AB"], "rwys": {"RW08": ["~VA 78 1200", "~VM 210"]}, "transLegs": {"DAG": ["AB"]}}}}}
pts = [{"id": "KAAA", "lat": 39.5, "lon": -104.8, "kind": "APT"},
       {"id": "AB", "lat": 30.0, "lon": -90.0, "kind": "NDB"}, {"id": "AB", "lat": 39.6, "lon": -104.7, "kind": "NDB"}]
ff.finish_us(pts, db, legs, [])
dp = db["KAAA"]["DEP"][0]
assert dp["cifp"] == "VNY4" and dp["rwys"] == {"RW08": []} and dp["trans"] == ["DAG"] and dp["more"]["rwys"]["RW08"][1] == "~VM 210", dp
assert db["KAAA"]["APR"][0]["more"] == ["~VI 210 266", "AB" + M], "the fixes among them are marked as elsewhere"
assert dp["more"]["legs"] == ["AB" + M] and dp["more"]["transLegs"]["DAG"] == ["AB" + M] and dp["more"]["rwys"]["RW08"][0] == "~VA 78 1200", dp
# Hold until an altitude, and a track from a fix to an altitude, from CIFP records [ARINC 424 5.21 HA, HM, FA]
import fetch_faa_data as ff
def row(fix, path, turn=" ", crs="", dist="", alt="", desc=" "):
    l = [" "] * 132
    for at, v in ((29, fix), (42, desc), (43, turn), (47, path), (70, crs), (74, dist), (82, "+" if alt else " "), (84, alt)): l[at:at + len(v)] = v
    return "".join(l)
truck = [row("", "VA", crs="0160", alt="06304"), row("", "VI", "L", crs="2750"), row("TRUCK", "CF", crs="0020", alt="11500"), row("TRUCK", "HA", "L", "0020", "T010", "11500")]
assert ff.leg_tokens(truck) == ["~VA 16 6304", "~VIL 275 2", "TRUCK", "~HAL 2 T1 11500"], ff.leg_tokens(truck)
assert ff.leg_tokens([row("HANIM", "TF"), row("HANIM", "HA", "R", "2536", "0070", "13000")]) == ["HANIM", "~HAR 253.6 D7 13000"]
assert ff.leg_tokens([row("FBR", "DF"), row("FBR", "HM", "R", "2150", "T010")]) == ["FBR", "~HMR 215 T1"]
# KSDL: 275 until the 321 course from PXR, on it to 4,000, then back to PXR. Not to PXR first
assert ff.leg_tokens([row("", "CA", crs="2120", alt="01910"), row("", "VI", crs="2750"), row("PXR", "FA", crs="3210", alt="04000"), row("PXR", "DF", "L")]) == ["~CA 212 1910", "~VI 275 321 PXR", "~CA 321 4000 PXR", "PXR"]
assert ff.leg_tokens([row("LGD", "CF", crs="3120"), row("LGD", "FA", crs="3420", alt="07000"), row("LGD", "CF", "R", "1920")]) == ["LGD", "~CA 342 7000 LGD", "LGD"], "KLGD: on from the fix it has come to"
missed = [row("MECCA", "CF", crs="3160", desc="F"), row("TEDSE", "CF", crs="3160", desc="M"), row("TEDSE", "FA", crs="3160", alt="01300"), row("TRM", "DF", "R"), row("TRM", "HM", "R", "2890", "T010")]
got = ff.approach_legs(missed)
assert got["climb"] == [1300, 316.0] and got["missed"] == ["TRM"], got
assert ff.missed_tokens(missed) is None, "nothing else in it is without a fix"

# and the fix one of them names is marked as elsewhere
db = {"KAAA": {"APR": [], "ARR": [], "DEP": []}}
ff.finish_us([dict(p, id=p["id"].rstrip(M)) for p in pts], db, {"KAAA": {"DEP": {"X1": {"legs": ["~VI 275 321 AB", "~CA 321 4000 AB", "AB", "~HAL 2 T1 11500"], "rwys": {}, "transLegs": {}}}}}, [])
assert db["KAAA"]["DEP"][0]["more"]["legs"] == ["~VI 275 321 AB" + M, "~CA 321 4000 AB" + M, "AB" + M, "~HAL 2 T1 11500"], db

# An approach's localizer by its identifier: a back course has the one of the other runway end, a circling one may have another airport's
import fetch_faa_data as ff
ident = lambda k, name, freq: ("SUSAP " + k + "K2I" + name).ljust(22) + freq
locs = ff.localizer_freqs([ident("KSNA", "ISNA1", "11175"), ident("KBUR", "IBUR1", "10950"), ident("KSNA", "", "     ")])
assert ff.approach_freq("B02L", "ISNA", None, {}, locs) == "111.75" and ff.approach_freq("LDA-C", "IBUR", None, {}, locs) == "109.50"
assert ff.approach_freq("B02L", "ISNA", "108.10", {}, locs) == "111.75", "not that of an ILS to this end"
assert ff.approach_freq("X20R", "IOJW", "111.75", {}, {**locs, "IOJW": "108.30"}) == "108.30", "KSNA: the LDA has its own, not that of the ILS to the same runway"
assert ff.approach_freq("I26", "IBUR", None, {}, locs) == "109.50", "one that NASR has under another airport code, as in Alaska and Hawaii"
assert ff.approach_freq("I20R", "ISNA", "111.75", {}, {}) == "111.75" and ff.approach_freq("R20R", None, None, {}, locs) is None

# Procedures from CIFP records [ARINC 424]: the arcs of AF and RF legs
import fetch_faa_data as ff
def leg(seq, fix, path, turn=" ", nav="", theta="", rho="", crs="", radius="", center="", desc=" "):
    l = [" "] * 132
    def put(at, s): l[at:at + len(s)] = s
    put(0, "SUSAP KACYK6FS31   A"); put(20, "SMITS"); put(26, seq); put(29, fix); put(34, "K6PC"); put(38, "0"); put(42, desc); put(43, turn); put(47, path)
    put(50, nav); put(54, "K6" if nav else ""); put(56, radius); put(62, theta); put(66, rho); put(70, crs); put(106, center); put(112, "K6PC" if center else ""); put(78, "D " if nav else "  ")
    return "".join(l)
af = [leg("010", "SMITS", "IF"), leg("020", "BAZES", "AF", "R", "ACY", "1220", "0110", "0900")]
at = {"ACY": (39.455861, -74.576314), "SMITS": (39.4875, -74.343094), "BAZES": (39.391469, -74.354853)}
place = lambda ident, region, section, apt: at.get(ident)
[a], bad = ff.leg_arcs(af, place)
assert a[:2] == ["SMITS", "BAZES"] and abs(a[2] - 39.455861) < 1e-5 and abs(a[3] + 74.576314) < 1e-5 and a[4:] == [11.0, "R"] and not bad, a
[a], bad = ff.leg_arcs([leg("010", "SMITS", "IF"), leg("020", "BAZES", "RF", "L", radius="011000", center="CFABC")], lambda i, r, s, p: at["ACY"] if i == "CFABC" else at.get(i))
assert a[4:] == [11.0, "L"], a
assert ff.leg_arcs(af, lambda *k: None) == ([], ["SMITS BAZES"]), "a center that isn't known is said, not guessed"
db = {"KAAA": {"APR": [{"cifp": "I08", "legs": ["AB"], "missed": ["AB"], "arcs": [["AB", "FIXAA", 39.5, -104.8, 11, "R"]]}], "ARR": [], "DEP": []}}
pts = [{"id": "KAAA", "lat": 39.5, "lon": -104.8, "kind": "APT"}, {"id": "FIXAA", "lat": 39.7, "lon": -104.8, "kind": "FIX"},
       {"id": "AB", "lat": 30.0, "lon": -90.0, "kind": "NDB"}, {"id": "AB", "lat": 39.6, "lon": -104.7, "kind": "NDB"}]
ff.mark_duplicates(pts, db, [])
p = db["KAAA"]["APR"][0]
assert p["legs"] == p["missed"] == ["AB" + M] and p["arcs"][0][:2] == ["AB" + M, "FIXAA"], p

# Fly-over waypoints from CIFP records [ARINC 424 5.17: Y in column 41], as ENNIS TWO has SPHNX. Not the ones that are
# flown over anyway: a missed approach point, or the fix of the hold that comes next
import fetch_faa_data as ff
def pt(fix, over=" ", desc=" ", path="TF"):
    l = [" "] * 132; l[29:29 + len(fix)] = fix; l[40] = over; l[42] = desc; l[47:49] = path
    return "".join(l)
assert ff.fly_overs([[pt("", path="VA"), pt("SPHNX", "Y", path="DF"), pt("MDISN"), pt("HIA")]]) == ["SPHNX"]
assert ff.fly_overs([[pt("BUDDE"), pt("RW08", "Y", "M"), pt("VTU", "Y"), pt("VTU", path="HM")], [pt("ZUSED", "Y", "M"), pt("SLI", path="DF")]]) == []
db = {"KAAA": {"APR": [], "ARR": [], "DEP": [{"cifp": "E2", "legs": ["AB"], "over": ["AB"]}]}}
ff.mark_duplicates([{"id": "KAAA", "lat": 39.5, "lon": -104.8, "kind": "APT"}, {"id": "AB", "lat": 30.0, "lon": -90.0, "kind": "FIX"}, {"id": "AB", "lat": 39.6, "lon": -104.7, "kind": "FIX"}], db, [])
assert db["KAAA"]["DEP"][0]["over"] == db["KAAA"]["DEP"][0]["legs"] == ["AB" + M], db

print("ALL PASS (tiles publish)")
