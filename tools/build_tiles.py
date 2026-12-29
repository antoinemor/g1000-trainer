#!/usr/bin/env python3
"""Build US-wide data tiles for a host shell to fetch (docs/us-data.md).

The library itself fetches nothing: a shell downloads tiles around the
airplane and calls setNavData()/setNavSource()/setTerrain(). This tool
turns the US-wide datasets the fetch_* tools emit (--us --out-json)
into the tile tree that is uploaded, immutable, under /data/<cycle>/:

  manifest.json          cycle, counts, sha256+bytes of every file
  index.json.gz          every point (Direct-To / source anywhere),
                         procedure and chart airport ids
  nav/<west>_<south>.json.gz
                         one 2-degree tile: points, localizers,
                         airways crossing it, Grid MORA slice,
                         obstacles, map geo + airspace touching it
  proc/<APT>.json.gz     one airport's procedures, fetched on demand
  terrain/<west>_<south>.bin.gz
                         header JSON line, then h Int16LE + wet bytes
  charts/index.json.gz, charts/<APT>.json.gz   (when chart data given)

Tiles are named by their south-west corner in whole degrees, west
negative: nav/-76_40.json.gz is lon [-76,-74), lat [40,42). Longitude
is normalized to [-180,180); the Aleutians straddle the seam, so the
178 tile and the -180 tile are neighbours and the client wraps its
3x3 block across it. Guam/Marianas (east longitude, not
wrapped) are out of scope and reported, not silently dropped.

Deterministic: sorted keys, gzip mtime 0, so a rebuild of the same
cycle is byte-identical and the manifest hashes mean something.
Training only, NOT for navigation.
"""
import argparse, gzip, hashlib, io, json, math, os, sys
from collections import defaultdict

TILE = 2  # degrees, nav and terrain alike


def norm_lon(lon):
    """[-180,180). East-longitude US territory east of 90E (Guam) stays
    east and, south of the Aleutians, is reported out of scope."""
    return (lon + 540) % 360 - 180


def tile_of(lat, lon):
    return (math.floor(norm_lon(lon) / TILE) * TILE,
            math.floor(lat / TILE) * TILE)


def tile_name(west, south):
    return f"{west}_{south}"


def tiles_touching(bbox):
    """Tiles a [west,south,east,north] bbox touches."""
    w, s, e, n = bbox
    if e < w:  # crosses the antimeridian: both sides
        return tiles_touching([w, s, 180, n]) + tiles_touching([-180, s, e, n])
    out = []
    x = math.floor(w / TILE) * TILE
    while x <= e:
        y = math.floor(s / TILE) * TILE
        while y <= n:
            out.append((x, y))
            y += TILE
        x += TILE
    return out


def ring_bbox(ring):
    xs, ys = ring[0::2], ring[1::2]
    return [min(xs), min(ys), max(xs), max(ys)] if xs else None


class Tree:
    def __init__(self, out):
        self.out = out
        self.files = {}

    def write(self, rel, data: bytes):
        path = os.path.join(self.out, rel)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "wb") as f:
            f.write(data)
        self.files[rel] = {"sha256": hashlib.sha256(data).hexdigest(),
                           "bytes": len(data)}

    def write_json_gz(self, rel, obj):
        raw = json.dumps(obj, separators=(",", ":"), sort_keys=True).encode()
        buf = io.BytesIO()
        with gzip.GzipFile(filename="", mode="wb", fileobj=buf, mtime=0,
                           compresslevel=9) as g:
            g.write(raw)
        self.write(rel, buf.getvalue())


def build(nav, map_data, obstacles, terrain_dir, charts_dir, out, cycle):
    tree = Tree(out)
    points = nav["points"]
    ids = [p["id"] for p in points]
    if len(ids) != len(set(ids)):
        dup = [i for i in set(ids) if ids.count(i) > 1][:10]
        raise SystemExit(f"duplicate point ids (mark them U+2060 first): {dup}")
    out_of_scope = [p["id"] for p in points if p["lon"] > 90 and p["lat"] < 45]
    if out_of_scope:
        print(f"warning: {len(out_of_scope)} east-longitude points out of "
              f"scope (Guam/Marianas): {out_of_scope[:5]}", file=sys.stderr)
    points = [p for p in points if p["lon"] <= 90 or p["lat"] >= 45]
    by_tile = defaultdict(lambda: {"points": [], "localizers": [],
                                   "airways": [], "obstacles": []})
    for p in points:
        by_tile[tile_of(p["lat"], p["lon"])]["points"].append(p)
    for loc in nav.get("localizers", []):
        by_tile[tile_of(loc["lat"], loc["lon"])]["localizers"].append(loc)
    for awy in nav.get("airways", []):
        pts = list(zip(awy["p"][0::2], awy["p"][1::2]))
        if not pts:
            continue
        bbox = [min(x for x, _ in pts), min(y for _, y in pts),
                max(x for x, _ in pts), max(y for _, y in pts)]
        for t in tiles_touching(bbox):
            by_tile[t]["airways"].append(awy)
    flat = obstacles or []
    if len(flat) % 5:
        raise SystemExit("obstacles not in fives")
    for i in range(0, len(flat), 5):
        lat, lon, agl, amsl, lit = flat[i:i + 5]
        by_tile[tile_of(lat / 10000, lon / 10000)]["obstacles"].append(
            flat[i:i + 5])
    # Map geo/airspace: whole rings into every tile they touch; the
    # client dedupes exact rings when it merges its 3x3 block.
    map_tiles = defaultdict(lambda: {"geo": defaultdict(list), "airspace": []})
    if map_data:
        for layer, items in map_data.get("geo", {}).items():
            for item in items:
                if layer == "cities":
                    tiles = [tile_of(item["lat"], item["lon"])]
                else:
                    ring = item["p"] if isinstance(item, dict) else item
                    tiles = tiles_touching(ring_bbox(ring))
                for t in tiles:
                    map_tiles[t]["geo"][layer].append(item)
        for area in map_data.get("airspace", []):
            tiles = set()
            for a in area.get("areas", []):
                tiles.update(tiles_touching(ring_bbox(a["r"])))
            for t in tiles:
                map_tiles[t]["airspace"].append(area)
    mora = nav.get("mora")
    for (west, south), tile in sorted(by_tile.items()):
        obs = sorted(tile["obstacles"], key=lambda o: o[3])  # lowest top first
        entry = {
            "west": west, "south": south, "cycle": cycle,
            "points": tile["points"], "localizers": tile["localizers"],
            "airways": tile["airways"],
            "obstacles": [v for o in obs for v in o],
        }
        if mora:
            rows = []
            for lat in range(south, south + TILE):
                r = lat - mora["lat"]
                row = mora["rows"][r] if 0 <= r < len(mora["rows"]) else []
                rows.append([row[lon - mora["lon"]]
                             if 0 <= lon - mora["lon"] < len(row) else None
                             for lon in range(west, west + TILE)])
            entry["mora"] = {"lat": south, "lon": west, "rows": rows}
        mt = map_tiles.get((west, south))
        if mt:
            entry["map"] = {
                "meta": {"bbox": [west, south, west + TILE, south + TILE],
                         "cycle": cycle},
                "geo": {k: mt["geo"].get(k, []) for k in
                        ("land", "lakes", "urban", "rivers", "states",
                         "roads", "cities")},
                "airspace": mt["airspace"],
            }
        tree.write_json_gz(f"nav/{tile_name(west, south)}.json.gz", entry)
    # Procedures per airport, and check their legs resolve.
    id_set = set(ids)
    unresolved = []
    for apt, entry in sorted(nav.get("procedures", {}).items()):
        for kind in entry.values():
            for p in kind:
                legs = list(p.get("legs", [])) + list(p.get("missed", []))
                for key in ("transLegs", "rwys"):
                    for v in p.get(key, {}).values():
                        legs += v
                for f in legs:
                    if f not in id_set and f != apt and not f.startswith("RW"):
                        unresolved.append((apt, p.get("name"), f))
        tree.write_json_gz(f"proc/{apt}.json.gz",
                           {"apt": apt, "cycle": cycle, "procedures": entry})
    if unresolved:
        print(f"warning: {len(unresolved)} unresolved procedure legs, "
              f"first: {unresolved[:5]}", file=sys.stderr)
    # Terrain tiles arrive as .bin + .json sidecar from fetch_terrain.
    terrain_tiles = []
    if terrain_dir and os.path.isdir(terrain_dir):
        for name in sorted(os.listdir(terrain_dir)):
            if not name.endswith(".bin"):
                continue
            stem = name[:-4]
            meta = json.load(open(os.path.join(terrain_dir, stem + ".json")))
            raw = open(os.path.join(terrain_dir, name), "rb").read()
            need = meta["cols"] * meta["rows"] * 3  # Int16 h + Uint8 wet
            if len(raw) != need:
                raise SystemExit(f"terrain {name}: {len(raw)} bytes, want {need}")
            header = json.dumps(meta, separators=(",", ":"),
                                sort_keys=True).encode() + b"\n"
            buf = io.BytesIO()
            with gzip.GzipFile(filename="", mode="wb", fileobj=buf, mtime=0,
                               compresslevel=9) as g:
                g.write(header + raw)
            tree.write(f"terrain/{stem}.bin.gz", buf.getvalue())
            terrain_tiles.append(stem)
    chart_airports = []
    if charts_dir and os.path.isdir(charts_dir):
        for name in sorted(os.listdir(charts_dir)):
            if name.endswith(".json") and name != "index.json":
                apt = name[:-5]
                tree.write_json_gz(f"charts/{apt}.json.gz",
                                   json.load(open(os.path.join(charts_dir, name))))
                chart_airports.append(apt)
        tree.write_json_gz("charts/index.json.gz",
                           {"cycle": cycle, "airports": chart_airports})
    index = {
        "cycle": cycle,
        "points": [{k: p.get(k) for k in
                    ("id", "lat", "lon", "kind", "name", "city", "freq",
                     "elev", "var") if p.get(k) is not None}
                   for p in points],
        "procedures": sorted(nav.get("procedures", {})),
        "charts": chart_airports,
        "navTiles": sorted(tile_name(w, s) for w, s in by_tile),
        "terrainTiles": terrain_tiles,
    }
    tree.write_json_gz("index.json.gz", index)
    manifest = {
        "version": 1, "cycle": cycle, "region": "UNITED STATES",
        "tileDeg": TILE,
        "counts": {"points": len(points),
                   "procedures": len(nav.get("procedures", {})),
                   "localizers": len(nav.get("localizers", [])),
                   "navTiles": len(by_tile),
                   "terrainTiles": len(terrain_tiles),
                   "chartAirports": len(chart_airports),
                   "unresolvedLegs": len(unresolved)},
        "files": tree.files,
    }
    tree.write("manifest.json",
               json.dumps(manifest, indent=1, sort_keys=True).encode() + b"\n")
    return manifest


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--nav", required=True, help="US nav JSON (fetch_faa_data --us)")
    ap.add_argument("--map", help="US map JSON (fetch_map_data --us)")
    ap.add_argument("--obstacles", help="US obstacles JSON (fetch_obstacles --us)")
    ap.add_argument("--terrain-dir", help="terrain .bin/.json tiles (fetch_terrain --us-tiles)")
    ap.add_argument("--charts-dir", help="per-airport chart JSON (fetch_charts --out-dir)")
    ap.add_argument("--cycle", required=True)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    load = lambda p: json.load(open(p)) if p else None
    obstacles = load(a.obstacles)
    manifest = build(load(a.nav), load(a.map),
                     obstacles["obstacles"] if obstacles else None,
                     a.terrain_dir, a.charts_dir, a.out, a.cycle)
    print(json.dumps(manifest["counts"], indent=1))
    print(f"{len(manifest['files'])} files, "
          f"{sum(f['bytes'] for f in manifest['files'].values())} bytes -> {a.out}")


if __name__ == "__main__":
    main()
