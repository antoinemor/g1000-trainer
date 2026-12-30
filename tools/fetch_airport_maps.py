#!/usr/bin/env python3
"""Fetch the FAA's Airport Mapping layers and generate app/data-airports.js.

Taxiways, aprons and hot spots from the FAA Aeronautical Data Delivery
Service (adds-faa.opendata.arcgis.com: AM_Taxiway, AM_Apron, AM_Hotspot;
"The data provided is for public use"). It has a part of the airports
only, the larger ones first. Runways are not taken: their ends and widths
are in data-faa.js for every airport. Stdlib only.

Usage:
  python3 tools/fetch_airport_maps.py                  # the bundled region
  python3 tools/fetch_airport_maps.py --us --out-json us.json
"""
import argparse, json, math, os, urllib.parse, urllib.request

BASE = "https://services6.arcgis.com/ssFJjBXIUyZDrSYZ/arcgis/rest/services/"
LAYERS = (("AM_Taxiway", "twy"), ("AM_Apron", "apron"), ("AM_Hotspot", "hot"))
CENTRE = (40.8752, -74.2814)  # KCDW
RADIUS_NM = 100  # as data-faa.js
M_PER_DEG = 111320
PAGE = 1000


def get(url):
    with urllib.request.urlopen(url, timeout=90) as r:
        d = json.load(r)
    if "error" in d:
        raise SystemExit(f"{url}: {d['error']}")
    return d


def features(layer, bbox):
    q = {"where": "1=1", "outFields": "*", "outSR": 4326, "f": "json",
         "orderByFields": "OBJECTID", "resultRecordCount": PAGE}
    if bbox:
        q.update(geometry=",".join(map(str, bbox)), geometryType="esriGeometryEnvelope",
                 inSR=4326, spatialRel="esriSpatialRelIntersects")
    n = 0
    while True:
        d = get(f"{BASE}{layer}/FeatureServer/0/query?" + urllib.parse.urlencode({**q, "resultOffset": n}))
        yield from d["features"]
        n += len(d["features"])
        if not d["features"] or not d.get("exceededTransferLimit"):
            return


def simplify(p, tol):
    """Douglas-Peucker, in metres."""
    keep, todo = {0, len(p) - 1}, [(0, len(p) - 1)]
    while todo:
        i, j = todo.pop()
        (ax, ay), (bx, by) = p[i], p[j]
        dx, dy = bx - ax, by - ay
        n, far, at = math.hypot(dx, dy), tol, None
        for k in range(i + 1, j):
            x, y = p[k][0] - ax, p[k][1] - ay
            d = abs(dx * y - dy * x) / n if n else math.hypot(x, y)
            if d > far:
                far, at = d, k
        if at is not None:
            keep.add(at)
            todo += [(i, at), (at, j)]
    return [p[k] for k in sorted(keep)]


def ring(r, lat0, lon0, tol):
    """A ring as whole metres [dx, dy, ...] from the airport's origin, then from point to point."""
    c = math.cos(math.radians(lat0))
    m = [((x - lon0) * M_PER_DEG * c, (y - lat0) * M_PER_DEG) for x, y in r]
    if len(m) < 4:
        return None
    k = len(m) // 2  # a ring ends where it starts: in two halves
    m = simplify(m[:k + 1], tol)[:-1] + simplify(m[k:], tol)[:-1]
    out, px, py = [], 0, 0
    for x, y in m:
        x, y = round(x), round(y)
        if out and (x, y) == (px, py):
            continue
        out += [x - px, y - py]
        px, py = x, y
    return out if len(out) >= 6 else None


def label(s):
    """What is painted there: not the FAA's UNK, nor the crossing of two taxiways (A_B)."""
    s = str(s or "").strip()
    return "" if not s or "_" in s or s.upper() in ("UNK", "NULL", "NONE") else s


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--us", action="store_true", help="every airport, no radius")
    ap.add_argument("--tolerance", type=float, default=2, help="metres")
    ap.add_argument("--out-json", help="write {meta, airports} JSON here instead of app/data-airports.js")
    a = ap.parse_args()
    dlat = RADIUS_NM / 60
    dlon = dlat / math.cos(math.radians(CENTRE[0]))
    bbox = None if a.us else (CENTRE[1] - dlon, CENTRE[0] - dlat, CENTRE[1] + dlon, CENTRE[0] + dlat)
    ports = {}
    for layer, key in LAYERS:
        for f in features(layer, bbox):
            at, rings = f["attributes"], f.get("geometry", {}).get("rings") or []
            id = (at.get("ICAO_ID") or at.get("FAA_ID") or "").strip()
            if not id or not rings:
                continue
            p = ports.setdefault(id, {"at": [round(rings[0][0][1], 3), round(rings[0][0][0], 3)], "twy": [], "apron": [], "hot": []})
            out = [r for r in (ring(r, *p["at"], a.tolerance) for r in rings) if r]
            if out:
                p[key].append([label(at.get("DESIGNATOR")) if key != "hot" else str(at.get("HOT_ID") or ""), *out])
    if not a.us:
        ports = {k: p for k, p in ports.items() if math.hypot((p["at"][0] - CENTRE[0]) * 60,
                 (p["at"][1] - CENTRE[1]) * 60 * math.cos(math.radians(CENTRE[0]))) <= RADIUS_NM}
    meta = {"source": "FAA ADDS Airport Mapping (public use)", "centre": None if a.us else "KCDW",
            "radiusNm": None if a.us else RADIUS_NM, "airports": len(ports)}
    ports = dict(sorted(ports.items()))
    if a.out_json:
        with open(a.out_json, "w") as f:
            json.dump({"meta": meta, "airports": ports}, f, separators=(",", ":"))
        out = a.out_json
    else:
        out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "app", "data-airports.js")
        with open(out, "w") as f:
            f.write("// GENERATED by tools/fetch_airport_maps.py: FAA Airport Mapping layers\n"
                    "// (public use), KCDW-region subset. Training only, NOT for navigation.\n"
                    "// at: origin [lat, lon]. twy, apron, hot: [name, ring, ...]; a ring is whole\n"
                    "// metres [east, north, ...], the first from the origin, then from point to point.\n")
            f.write("const AIRPORT_MAP_META=globalThis.AIRPORT_MAP_META=" + json.dumps(meta) + ";\n")
            f.write("const AIRPORT_MAPS=" + json.dumps(ports, separators=(",", ":")) + ";\n")
    print(json.dumps(meta))
    print("wrote", os.path.relpath(out), os.path.getsize(out), "bytes:", " ".join(ports)[:400])


if __name__ == "__main__":
    main()
