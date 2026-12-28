#!/usr/bin/env python3
"""Fetch USGS elevations and FAA runway ends, and generate app/data-terrain.js.

Sources (US Government works, public domain; no login):
  USGS 3D Elevation Program, ImageServer exportImage:
  https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer
  FAA CIFP (ARINC 424 runway records), as fetched by tools/fetch_faa_data.py.

Nine arc-second cells, as the G1000's own terrain database [Pilot's Guide
190-00498-08 sec. 8.1], 100 NM around KCDW like the other data. Elevations are
kept to 5 ft. Water is where the elevation model is flat: the sea, and the
lakes and rivers USGS levels, so small ones are missing. Training only, NOT
for navigation.

The data is one deflate stream, base64: a signed byte a cell, the difference
from left + above - above left (rows from the north), then a bit a cell for
water. Runways: [id, lat, lon, ft, id, lat, lon, ft, width ft], both ends.

Usage: python3 tools/fetch_terrain.py --cifp FAACIFP18 [--cache /tmp/faa]
Downloads are cached; the generated subset is committed.
"""
import argparse, array, base64, json, math, os, re, struct, urllib.request, zlib

CENTRE, RADIUS_NM = (40.87522472, -74.28135027), 100  # KCDW
NORTH, WEST, STEP, COLS, ROWS, UNIT = 42.55, -76.5, 0.0025, 1780, 1340, 5
PART = (890, 670)  # the server's answers stay small in four parts
URL = ("https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer/exportImage"
       "?bbox={}&bboxSR=4326&imageSR=4326&size={},{}&format=tiff&pixelType=F32"
       "&interpolation=RSP_BilinearInterpolation&f=image")


def fetch(url, path):
    if os.path.exists(path) and os.path.getsize(path) > 1000:
        print("cache", path)
        return path
    print("fetch", url)
    req = urllib.request.Request(url, headers={"User-Agent": "g1000-trainer-data/1.0"})
    with urllib.request.urlopen(req, timeout=180) as r, open(path, "wb") as f:
        f.write(r.read())
    return path


def tiff(path):
    """Width, height and values of a tiled, uncompressed 32-bit float TIFF."""
    b = open(path, "rb").read()
    at, = struct.unpack("<I", b[4:8])
    tags = {}
    for i in range(struct.unpack("<H", b[at:at + 2])[0]):
        tag, kind, n, v = struct.unpack("<HHII", b[at + 2 + 12 * i:at + 14 + 12 * i])
        tags[tag] = (n, v & 0xFFFF if kind == 3 and n == 1 else v)
    if tags[259][1] != 1 or tags[258][1] != 32:
        raise SystemExit(f"{path}: not the TIFF asked for")
    w, h, t = tags[256][1], tags[257][1], tags[322][1]
    longs = lambda tag: struct.unpack(f"<{tags[tag][0]}I", b[tags[tag][1]:tags[tag][1] + 4 * tags[tag][0]])
    out, across = array.array("f", bytes(4 * w * h)), (w + t - 1) // t
    for i, (start, size) in enumerate(zip(longs(324), longs(325))):
        if not size:
            continue  # nothing but sea
        x, y = i % across * t, i // across * t
        tile, n = array.array("f", b[start:start + t * t * 4]), min(t, w - x)
        for r in range(min(t, h - y)):
            out[(y + r) * w + x:(y + r) * w + x + n] = tile[r * t:r * t + n]
    return w, h, out


def elevations(cache):
    grid = array.array("f", bytes(4 * COLS * ROWS))
    for r in range(ROWS // PART[1]):
        for c in range(COLS // PART[0]):
            w, n = WEST + c * PART[0] * STEP, NORTH - r * PART[1] * STEP
            box = f"{w:.4f},{n - PART[1] * STEP:.4f},{w + PART[0] * STEP:.4f},{n:.4f}"
            cols, rows, part = tiff(fetch(URL.format(box, *PART), os.path.join(cache, f"3dep-{r}{c}.tif")))
            for y in range(rows):
                to = (r * PART[1] + y) * COLS + c * PART[0]
                grid[to:to + cols] = array.array("f", (0 if v < -400 else v for v in part[y * cols:(y + 1) * cols]))
    return grid


def water(g):
    """Cells at sea level, and level ones: at least five of the eight around within
    3 cm. In groups of four or more, with the level cells at their edge."""
    around = (-1, 1, -COLS, COLS, -COLS - 1, -COLS + 1, COLS - 1, COLS + 1)
    flat = bytearray(COLS * ROWS)
    for y in range(1, ROWS - 1):
        for i in range(y * COLS + 1, (y + 1) * COLS - 1):
            v = g[i]
            flat[i] = v <= 0.15 or sum(abs(g[i + k] - v) < 0.03 for k in around) >= 5
    grown = bytearray(flat)
    for i, on in enumerate(flat):
        if on:
            for k in around:
                if abs(g[i + k] - g[i]) < 0.03:
                    grown[i + k] = 1
    seen = bytearray(COLS * ROWS)
    for i, on in enumerate(grown):
        if not on or seen[i]:
            continue
        group, todo = [], [i]
        seen[i] = 1
        while todo:
            j = todo.pop()
            group.append(j)
            for k in around[:4]:
                if 0 <= j + k < len(grown) and grown[j + k] and not seen[j + k]:
                    seen[j + k] = 1
                    todo.append(j + k)
        if len(group) < 4:
            for j in group:
                grown[j] = 0
    for x in range(COLS):  # the border, from its neighbor
        grown[x], grown[(ROWS - 1) * COLS + x] = grown[COLS + x], grown[(ROWS - 2) * COLS + x]
    for y in range(ROWS):
        grown[y * COLS], grown[(y + 1) * COLS - 1] = grown[y * COLS + 1], grown[(y + 1) * COLS - 2]
    return grown


def pack(g, wet):
    z, out, most = [round(v * 3.28084 / UNIT) for v in g], array.array("b"), 0
    for y in range(ROWS):
        for x in range(COLS):
            i = y * COLS + x
            left, up = z[i - 1] if x else 0, z[i - COLS] if y else 0
            guess = left + up - z[i - COLS - 1] if x and y else left or up
            d = max(-127, min(127, z[i] - guess))  # a few cliffs are steeper: rounded off
            most = max(most, abs(z[i] - guess - d))
            z[i] = guess + d
            out.append(d)
    print("steepest cliffs rounded by", most * UNIT, "ft at most")
    bits = bytearray((COLS * ROWS + 7) // 8)
    for i, on in enumerate(wet):
        if on:
            bits[i >> 3] |= 1 << (i & 7)
    return base64.b64encode(zlib.compress(out.tobytes() + bytes(bits), 9)).decode()


def latlon(s):
    m = re.match(r"([NS])(\d\d)(\d\d)(\d{4})([EW])(\d{3})(\d\d)(\d{4})", s)
    at = lambda d, mi, sec: int(d) + int(mi) / 60 + int(sec) / 360000
    return (at(*m.groups()[1:4]) * (1 if m[1] == "N" else -1), at(*m.groups()[5:]) * (1 if m[5] == "E" else -1)) if m else None


def near(lat, lon):
    la1, lo1, la2, lo2 = map(math.radians, (*CENTRE, lat, lon))
    h = math.sin((la2 - la1) / 2) ** 2 + math.cos(la1) * math.cos(la2) * math.sin((lo2 - lo1) / 2) ** 2
    return 2 * 3440 * math.asin(math.sqrt(h)) <= RADIUS_NM


def runways(path):
    """Both ends of each runway [ARINC 424-18 4.1.10], paired by their numbers."""
    ends, out = {}, {}
    for x in open(path, encoding="latin-1"):
        if x[:6] == "SUSAP " and x[12] == "G" and x[21] in "01" and x[15:17].isdigit() and latlon(x[32:51]):
            at = latlon(x[32:51])
            if near(*at):
                ends.setdefault(x[6:10].strip(), {})[x[15:18].strip()] = (*at, int(x[66:71]), int(x[77:80]))
    for apt, r in sorted(ends.items()):
        for a in sorted(r):
            n = int(a[:2])
            b = f"{(n + 17) % 36 + 1:02}" + {"L": "R", "R": "L"}.get(a[2:], a[2:])
            if n <= 18 and b in r:
                p, q = r[a], r[b]
                out.setdefault(apt, []).append([a, round(p[0], 6), round(p[1], 6), p[2], b, round(q[0], 6), round(q[1], 6), q[2], p[3]])
    return out


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--cifp", required=True)
    ap.add_argument("--cache", default="/tmp/faa")
    a = ap.parse_args()
    os.makedirs(a.cache, exist_ok=True)
    g = elevations(a.cache)
    wet, rwy = water(g), runways(a.cifp)
    d = {"source": "USGS 3DEP, FAA CIFP (public domain)", "north": NORTH, "west": WEST, "step": STEP,
         "cols": COLS, "rows": ROWS, "unit": UNIT, "runways": rwy, "data": pack(g, wet)}
    out = os.path.join(os.path.dirname(__file__), "..", "app", "data-terrain.js")
    with open(out, "w") as f:
        f.write("// Generated by tools/fetch_terrain.py. USGS 3DEP elevations, 9 arc-second cells, and FAA runway ends,\n"
                "// 100 NM around KCDW. Public domain. Training only, NOT for navigation.\n"
                "const TERRAIN=" + json.dumps(d, separators=(",", ":")) + ";\n")
    print(os.path.getsize(out), "bytes,", sum(wet), "water cells,", sum(map(len, rwy.values())), "runways at", len(rwy), "airports")
