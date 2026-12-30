#!/usr/bin/env python3
"""Fetch sharp water outlines for US tiles: tools/build_tiles.py water/.

Why: the real unit's expanded basemap is vector land data, separate
from the terrain raster [Pilot's Guide App. B: "The basemap database
contains data for the topography and land features, such as rivers,
lakes, and towns"]. Ours had no equivalent for the US tiles: Natural
Earth 10m is 1:10m cartography (its lakes layer holds 13 features in
the whole Northeast bbox, none of them Kensico Reservoir), filtered
and simplified to ~0.0025 degrees, and the terrain tiles' wet mask is
9-arc-second cells whose flat-water detection misses much of a
reservoir. So at small ranges the water was smoothed raster blobs.

Source: USGS 3D Hydrography Program (3DHP) waterbody polygons, the
successor to the National Hydrography Dataset, via its public
FeatureServer. US Government work, public domain, no login; USGS
asks for acknowledgement (NOTICE). Alternatives weighed in
docs/us-data.md: NHD bulk state files (46 GB of shapefiles, no
per-cycle pipeline), Natural Earth (above), OpenStreetMap (ODbL
share-alike on the derived tile database — rejected for an MIT
repo), DEM-derived shores like the bundled Northeast (the detection
itself is what misses the reservoirs).

One 2-degree tile a file, <west>_<south>.json in --out-dir, which is
also the cache: existing files are kept, as terrain tiles are (the
data is effectively static; delete a file to refetch it). Rings are
clipped to the tile plus a pad against seams, Douglas-Peucker
simplified to 0.0004 degrees (~44 m: about a pixel at 5 NM range),
and stored as integer deltas on a 0.0001-degree grid from the padded
box's north-west corner, [dx, dy, dx, dy, ...] with dy southward.
A shell decodes a ring by accumulating the deltas:
lon = west - pad + x * unit, lat = south + 2 + pad - y * unit, and
hands the rings to setTerrain({ shores: [{ b, sea, lakes }] }).

Waterbodies under 0.1 km2 are left out (a 316 m pond; the count, and
the tile size, roughly double at 0.05), as are rings under ~0.02 km2
after clipping (islands and slivers). "Ocean or Great Lake" rings go
in `sea` (they stay when RIVER/LAKE is off); lakes, reservoirs, wide
rivers and canals in `lakes`. The open coast is not a waterbody
polygon: the maps keep painting the sea from the terrain wet mask
under these outlines, so bays and sounds stay blue either way.

Measured 2026-12-30: tile -76_40 (NJ/PA) 1,055 features, 1,307
rings, 45k points, ~106 KB gzipped; -94_46 (Minnesota lakes)
similar; a desert tile ~4-12 KB. Whole 2026-12-24 nav set: 715
tiles in 5m46s, none skipped, 233,931 rings, 17.96 MB gzipped as
published. Training only, NOT for navigation.

Usage: python3 tools/fetch_water.py --tiles LIST --out-dir DIR
LIST is 'west south' lines, as for fetch_terrain.py --tiles.
"""
import argparse, json, math, os, time, urllib.error, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor

URL = ("https://3dhp.nationalmap.gov/arcgis/rest/services/"
       "usgs_3dhp_all/FeatureServer/60/query")
MIN_KM2, OFFSET, TOL, PAD, UNIT = 0.1, 0.0005, 0.0004, 0.05, 0.0001
MIN_RING_DEG2 = 2e-6  # ~0.02 km2


def query(west, south):
    """Every waterbody polygon touching the tile, simplified server-side."""
    feats, offset = [], 0
    while True:
        p = {"where": f"areasqkm>={MIN_KM2}",
             "geometry": f"{west},{south},{west + 2},{south + 2}",
             "geometryType": "esriGeometryEnvelope", "inSR": 4326,
             "spatialRel": "esriSpatialRelIntersects",
             "outFields": "featuretypelabel,areasqkm",
             "returnGeometry": "true", "outSR": 4326, "f": "geojson",
             "resultRecordCount": 2500, "resultOffset": offset,
             "orderByFields": "OBJECTID", "maxAllowableOffset": OFFSET}
        url = URL + "?" + urllib.parse.urlencode(p)
        last = None
        for attempt in range(4):  # the service 500s under load; back off
            try:
                req = urllib.request.Request(
                    url, headers={"User-Agent": "g1000-trainer-data/1.0"})
                with urllib.request.urlopen(req, timeout=180) as r:
                    d = json.load(r)
                break
            except (urllib.error.URLError, TimeoutError, OSError,
                    json.JSONDecodeError) as e:
                last = e
                if attempt < 3:
                    time.sleep(5 * (attempt + 1))
        else:
            raise last
        if "features" not in d:
            raise RuntimeError(f"water query {west}_{south}: {str(d)[:200]}")
        feats += d["features"]
        if not d.get("exceededTransferLimit"):
            return feats
        offset += 2500


def clip(pts, box):
    """Sutherland-Hodgman clip of a ring to [west, south, east, north]."""
    for axis, side, low in ((0, box[0], 1), (0, box[2], 0),
                            (1, box[1], 1), (1, box[3], 0)):
        out = []
        for i, b in enumerate(pts):
            a = pts[i - 1]
            ina = a[axis] >= side if low else a[axis] <= side
            inb = b[axis] >= side if low else b[axis] <= side
            if ina != inb:
                t = (side - a[axis]) / (b[axis] - a[axis])
                out.append((side, a[1] + (b[1] - a[1]) * t) if axis == 0
                           else (a[0] + (b[0] - a[0]) * t, side))
            if inb:
                out.append(b)
        pts = out
        if not pts:
            break
    return pts


def ring_area(pts):
    return abs(sum(pts[i][0] * pts[i - 1][1] - pts[i - 1][0] * pts[i][1]
                   for i in range(len(pts)))) / 2


def dp(pts, tol, kx):
    """Douglas-Peucker; tol in degrees of latitude, x scaled by cos lat."""
    if len(pts) < 3:
        return pts
    keep, stack = bytearray(len(pts)), [(0, len(pts) - 1)]
    keep[0] = keep[-1] = 1
    while stack:
        a, b = stack.pop()
        if b - a < 2:
            continue
        (x, y), (u, v) = pts[a], pts[b]
        dx, dy = (u - x) * kx, v - y
        long = math.hypot(dx, dy)
        off, i = max(
            (abs((q[0] - x) * kx * dy - (q[1] - y) * dx) / long if long
             else math.hypot((q[0] - x) * kx, q[1] - y), k)
            for k, q in enumerate(pts[a + 1:b], a + 1))
        if off > tol:
            keep[i] = 1
            stack += [(a, i), (i, b)]
    return [p for p, k in zip(pts, keep) if k]


def encode(rings, west, north):
    """Rings as integer deltas on the UNIT grid from the padded NW corner."""
    out = []
    for ring in rings:
        flat, x0, y0 = [], 0, 0
        for x, y in ring:
            qx, qy = round((x - west) / UNIT), round((north - y) / UNIT)
            flat += [qx - x0, qy - y0]
            x0, y0 = qx, qy
        if len(flat) >= 8:
            out.append(flat)
    return out


def water_tile(west, south, out_dir):
    box = [west - PAD, south - PAD, west + 2 + PAD, south + 2 + PAD]
    kx = math.cos(math.radians(south + 1))
    sea, lakes = [], []
    for f in query(west, south):
        g = f.get("geometry") or {}
        polys = (g["coordinates"] if g["type"] == "MultiPolygon"
                 else [g["coordinates"]] if g["type"] == "Polygon" else [])
        kind = ("sea" if (f["properties"].get("featuretypelabel")
                          == "Ocean or Great Lake") else "lakes")
        for poly in polys:
            for ring in poly:  # outer rings and island holes alike: even-odd
                pts = clip([(p[0], p[1]) for p in ring], box)
                if len(pts) < 4 or ring_area(pts) < MIN_RING_DEG2:
                    continue
                pts = dp(pts, TOL, kx)
                if len(pts) >= 4:
                    (sea if kind == "sea" else lakes).append(pts)
    data = {"west": west, "south": south, "pad": PAD, "unit": UNIT,
            "source": "USGS 3D Hydrography Program (public domain)",
            "sea": encode(sea, box[0], box[3]),
            "lakes": encode(lakes, box[0], box[3])}
    os.makedirs(out_dir, exist_ok=True)
    path = os.path.join(out_dir, f"{west}_{south}.json")
    tmp = f"{path}.tmp{os.getpid()}"
    with open(tmp, "w") as fh:
        json.dump(data, fh, separators=(",", ":"))
    os.replace(tmp, path)
    pts = sum(len(r) // 2 for r in data["sea"] + data["lakes"])
    print(f"{west}_{south} sea {len(data['sea'])} lakes "
          f"{len(data['lakes'])} rings, {pts} points, "
          f"{os.path.getsize(path)} bytes")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--tiles", required=True, help="file of 'west south' lines")
    ap.add_argument("--out-dir", required=True)
    a = ap.parse_args()
    todo = []
    for line in open(a.tiles):
        if not line.strip():
            continue
        west, south = (int(v) for v in line.split())
        west = (west + 180) % 360 - 180
        if (west, south) not in todo:
            todo.append((west, south))
    todo = [t for t in todo
            if not os.path.exists(os.path.join(a.out_dir, f"{t[0]}_{t[1]}.json"))]
    print(f"water tiles to fetch: {len(todo)}")
    skipped = []

    def one(t):
        try:
            water_tile(t[0], t[1], a.out_dir)
        except Exception as e:  # a hole is wet-mask blobs, not a broken map
            print(f"::warning::water tile {t[0]}_{t[1]} skipped: {e}")
            skipped.append(t)

    with ThreadPoolExecutor(max_workers=6) as pool:
        list(pool.map(one, todo))
    print(f"water tiles skipped: {len(skipped)}/{len(todo)} {skipped[:20]}")
    if todo and len(skipped) > max(20, len(todo) // 10):
        raise SystemExit(
            f"too many water tiles skipped ({len(skipped)}/{len(todo)}); "
            "refusing to publish a water tree with holes that big")
