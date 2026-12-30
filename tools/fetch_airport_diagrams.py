#!/usr/bin/env python3
"""Airport maps read off the FAA's airport diagrams, for airports the FAA has not mapped.

fetch_airport_maps.py has the FAA's own mapping of the larger airports. For some
others this reads the pavement, the buildings, the letters of the taxiways and the
hot spots from the vector drawing of the airport diagram (d-TPP, public domain), and
adds them to app/data-airports.js. The drawing has no coordinates: it is turned,
scaled and moved until its runways lie on the ends that data-faa.js has.

It is an approximation. The FAA draws the diagrams for finding the way, not to be
measured; wide pavement is taken to be a ramp and narrow pavement a taxiway.
Such a map has "ad", the number of the diagram's edition. Training only, NOT for navigation.

Usage:
  python3 tools/fetch_airport_diagrams.py [--cycle 2613] [--airports KCDW,KMMU] [--cache DIR]
Requires pdftocairo and pdftotext (poppler). Otherwise stdlib only.
"""
import argparse, itertools, json, math, os, re, subprocess, sys, tempfile, urllib.request
import xml.etree.ElementTree as ET
from collections import defaultdict

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fetch_airport_maps import M_PER_DEG, OUT, load, ring_of, save

# KCDW and KMMU, and the five others with the longest runways that have a diagram and no
# map, within 100 NM of KCDW and not military
AIRPORTS = "KCDW,KMMU,KACY,KFOK,KILG,KPNE,KRDG"
DTPP = "https://aeronav.faa.gov/d-tpp/"
CELL = 2     # metres, of the grid pavement is sorted on
RAMP = 40    # metres: pavement wider than this is a ramp
GRAY, BLACK, BROWN = "81.1", "0%, 0%, 0%", "58.3"


def get(url, path):
    if not (os.path.exists(path) and os.path.getsize(path) > 1000):
        with urllib.request.urlopen(url, timeout=120) as r, open(path, "wb") as f:
            f.write(r.read())
    return path


def shapes(svg):
    """(fill, stroke, [polygon, ...], has curves) of each path, in points, north not yet known; y up."""
    text = open(svg, encoding="utf-8").read()
    for m in re.finditer(r"<path ([^>]*)/>", text[text.rfind("</defs>") + 1:]):
        a = dict(re.findall(r'([\w-]+)="([^"]*)"', m[1]))
        t = [float(v) for v in re.findall(r"-?[\d.]+(?:e-?\d+)?", a.get("transform", ""))] or [1, 0, 0, 1, 0, 0]
        put = lambda x, y: (t[0] * x + t[2] * y + t[4], -(t[1] * x + t[3] * y + t[5]))
        out, cur, curved = [], None, False
        for c, args in re.findall(r"([MLCZ])([^MLCZ]*)", a.get("d", "")):
            v = [float(x) for x in args.split()]
            if c == "M":
                cur = [(v[0], v[1])]; out.append(cur)
            elif c == "L":
                cur.append((v[0], v[1]))
            elif c == "C":
                curved = True; (x0, y0) = cur[-1]
                for k in range(1, 7):
                    s = k / 6; r = 1 - s
                    cur.append(tuple(r**3 * p + 3 * r * r * s * q + 3 * r * s * s * u + s**3 * w for p, q, u, w in ((x0, v[0], v[2], v[4]), (y0, v[1], v[3], v[5]))))
        yield a.get("fill", ""), a.get("stroke", ""), [[put(*p) for p in poly] for poly in out], curved


def words(html):
    for m in re.finditer(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">([^<]*)</word>', open(html, encoding="utf-8").read()):
        x0, y0, x1, y1 = map(float, m.groups()[:4]); yield m[5], ((x0 + x1) / 2, -(y0 + y1) / 2), (x0, -y1, x1, -y0)


def area(p): return sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(p, p[1:] + p[:1])) / 2


def bar(p):
    """The middle of each end of a long shape, and how many times longer than wide it is."""
    a, b = max(zip(p, p[1:] + p[:1]), key=lambda e: math.dist(*e)); n = math.dist(a, b) or 1
    ux, uy = (b[0] - a[0]) / n, (b[1] - a[1]) / n
    l = [(x * ux + y * uy, y * ux - x * uy) for x, y in p]
    lo, hi = min(q[0] for q in l), max(q[0] for q in l); w = max(q[1] for q in l) - min(q[1] for q in l); mid = (max(q[1] for q in l) + min(q[1] for q in l)) / 2
    return [complex(s * ux - mid * uy, s * uy + mid * ux) for s in (lo, hi)], (hi - lo) / (w or 1)


def fit(pairs):
    """z -> k z + d, turned and scaled alike everywhere, by least squares."""
    n = len(pairs); mz, mw = sum(z for z, _ in pairs) / n, sum(w for _, w in pairs) / n
    k = sum((w - mw) * (z - mz).conjugate() for z, w in pairs) / sum(abs(z - mz) ** 2 for z, _ in pairs)
    return k, mw - k * mz


def place(bars, runways):
    """The way the drawing lies on the ground: (k, d, how far off the runway ends are at most, in metres)."""
    best = None
    first = max(runways, key=lambda r: abs(r[1] - r[0]))
    for b in bars:
        for ends in (first, first[::-1]):
            k, d = fit(list(zip(b, ends))); pairs = []
            for r in runways:
                q = min((o for c in bars for o in (c, c[::-1])), key=lambda c: abs(k * c[0] + d - r[0]) + abs(k * c[1] + d - r[1])); pairs += zip(q, r)
            k, d = fit(pairs); off = max(abs(k * z + d - w) for z, w in pairs)
            if best is None or off < best[2]: best = (k, d, off)
    return best


def raster(polys, x0, y0, nx, ny):
    """Rows of bytes, 1 where a cell's middle is in one of the shapes (each a list of rings, even-odd)."""
    g = [bytearray(nx) for _ in range(ny)]
    for rings in polys:
        lines = defaultdict(list)
        for r in rings:
            for (ax, ay), (bx, by) in zip(r, r[1:] + r[:1]):
                if ay == by: continue
                if ay > by: ax, ay, bx, by = bx, by, ax, ay
                for j in range(max(0, math.ceil((ay - y0) / CELL - .5)), min(ny, math.ceil((by - y0) / CELL - .5))):
                    lines[j].append(ax + (y0 + (j + .5) * CELL - ay) * (bx - ax) / (by - ay))
        for j, xs in lines.items():
            xs.sort()
            for a, b in zip(xs[::2], xs[1::2]):
                i, e = max(0, math.ceil((a - x0) / CELL - .5)), min(nx, math.ceil((b - x0) / CELL - .5))
                if e > i: g[j][i:e] = b"\1" * (e - i)
    return g


def far(g, of):
    """How far each cell is from the nearest one that is `of`, in thirds of a cell (chamfer 3-4)."""
    ny, nx = len(g), len(g[0]); big = 1 << 20
    d = [[0 if v == of else big for v in row] for row in g]
    for ys, xs, s in ((range(ny), range(nx), -1), (range(ny - 1, -1, -1), range(nx - 1, -1, -1), 1)):
        for j in ys:
            row, up = d[j], d[j + s] if 0 <= j + s < ny else None; last = big
            for i in xs:
                v = min(row[i], last + 3)
                if up is not None and v:
                    v = min(v, up[i] + 3, up[i - 1] + 4 if i else big, up[i + 1] + 4 if i + 1 < nx else big)
                row[i] = last = v
    return d


def blobs(g):
    """The connected parts, each a list of cells."""
    ny, nx, seen = len(g), len(g[0]), set()
    for j in range(ny):
        for i in range(nx):
            if not g[j][i] or (i, j) in seen: continue
            todo, out = [(i, j)], []; seen.add((i, j))
            while todo:
                a, b = todo.pop(); out.append((a, b))
                for q in ((a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1)):
                    if 0 <= q[0] < nx and 0 <= q[1] < ny and g[q[1]][q[0]] and q not in seen: seen.add(q); todo.append(q)
            yield out


def outlines(cells):
    """The outlines of some cells: the outer one anticlockwise, holes clockwise."""
    s, nxt = set(cells), defaultdict(list)
    for i, j in cells:
        for q, a, b in (((i, j - 1), (i, j), (i + 1, j)), ((i + 1, j), (i + 1, j), (i + 1, j + 1)), ((i, j + 1), (i + 1, j + 1), (i, j + 1)), ((i - 1, j), (i, j + 1), (i, j))):
            if q not in s: nxt[a].append(b)
    while nxt:
        a = at = next(iter(nxt)); out = []
        while True:
            out.append(at); l = nxt[at]; b = l.pop()
            if not l: del nxt[at]
            at = b
            if at == a: break
        yield out


def split(polys, bldg):
    """Pavement as ramps and taxiways: what is wide, buildings on it included, and what is left."""
    pts = [p for rings in polys for r in rings for p in r]; x0, y0 = min(p[0] for p in pts) - 4 * CELL, min(p[1] for p in pts) - 4 * CELL
    nx, ny = (math.ceil((max(p[k] for p in pts) - o) / CELL) + 4 for k, o in ((0, x0), (1, y0)))
    g = raster(polys, x0, y0, nx, ny); reach = RAMP / 2 / CELL * 3
    built = raster([[b] for b in bldg], x0, y0, nx, ny); full = [bytearray(a | b for a, b in zip(*r)) for r in zip(g, built)]
    core = [bytearray(v > reach for v in row) for row in far(full, 0)]
    near = far(core, 1)  # out to the corners
    wide = [bytearray(1 if g[j][i] and near[j][i] <= reach * 1.45 else 0 for i in range(nx)) for j in range(ny)]
    for b in list(blobs(wide)):
        if len(b) * CELL**2 < 6500 and not any(built[j][i] for i, j in b):  # where taxiways cross
            for i, j in b: wide[j][i] = 0
    thin = [bytearray(1 if g[j][i] and not wide[j][i] else 0 for i in range(nx)) for j in range(ny)]
    for b in list(blobs(thin)):
        if len(b) * CELL**2 < 500 and any(wide[j + v][i + u] for i, j in b for u, v in ((1, 0), (-1, 0), (0, 1), (0, -1))):
            for i, j in b: thin[j][i], wide[j][i] = 0, 1
    back = lambda l: [(x0 + i * CELL, y0 + j * CELL) for i, j in l]
    return [[[back(o) for o in outlines(b)] for b in blobs(k) if len(b) * CELL**2 >= 150] for k in (thin, wide)]


def inside(p, rings):
    return sum((a[1] > p[1]) != (b[1] > p[1]) and p[0] < (p[1] - a[1]) / (b[1] - a[1]) * (b[0] - a[0]) + a[0] for r in rings for a, b in zip(r, r[1:] + r[:1])) % 2 == 1


def diagram(apt, pdf, rwys, tmp):
    base = os.path.join(tmp, apt)
    subprocess.run(["pdftocairo", "-svg", pdf, base + ".svg"], check=True); subprocess.run(["pdftotext", "-bbox", pdf, base + ".html"], check=True)
    paths, text = list(shapes(base + ".svg")), list(words(base + ".html"))
    black = [(l[0], c) for f, _, l, c in paths if BLACK in f and len(l) == 1 and len(l[0]) >= 4]
    lat0, lon0 = (round(sum(e[k] for r in rwys for e in r) / len(rwys) / 2, 3) for k in (0, 1)); east = M_PER_DEG * math.cos(math.radians(lat0))
    ground = [tuple(complex((lon - lon0) * east, (lat - lat0) * M_PER_DEG) for lat, lon in r) for r in rwys]
    bars = sorted(((bar(p), p) for p, _ in black), key=lambda b: -abs(b[0][0][1] - b[0][0][0]))
    k, d, off = place([b[0] for b, _ in bars if b[1] > 12][:len(rwys) + 4], ground)
    if off > 25: raise SystemExit(f"{apt}: the runways of the diagram are {off:.0f} m off")
    put = lambda p: ((w := k * complex(*p) + d).real, w.imag)
    pave = [[[put(p) for p in r] for r in l if len(r) > 2] for f, _, l, _ in paths if GRAY in f]
    letters = [m for t, m, _ in text if re.fullmatch(r"[A-WYZ]{1,2}\d{0,2}", t)]; shut = [m for t, m, _ in text if t == "X"]
    on = lambda l, pts: any(inside((p[0] + 3 * u, p[1] + 3 * v), l) for p in pts for u, v in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1)))
    pave = [l for l in pave if not on(l, [put(m) for m in shut]) or on(l, [put(m) for m in letters])]  # crossed out: closed
    flat = [r for l in pave for r in l]
    lo, hi = [min(p[i] for r in flat for p in r) - 60 for i in (0, 1)], [max(p[i] for r in flat for p in r) + 60 for i in (0, 1)]
    here = lambda p: lo[0] < p[0] < hi[0] and lo[1] < p[1] < hi[1]
    close = lambda p, r: any(any(inside((p[0] + r * u, p[1] + r * v), l) for l in pave) for u, v in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1)))
    bldg = []
    for p, curved in black:
        q = [put(x) for x in p]; c = (sum(x for x, _ in q) / len(q), sum(y for _, y in q) / len(q)); m = (sum(x for x, _ in p) / len(p), sum(y for _, y in p) / len(p))
        if curved or bar(p)[1] > 12 or abs(area(q)) < 180 or not here(c) or any(b[0] - .5 < m[0] < b[2] + .5 and b[1] - .5 < m[1] < b[3] + .5 for _, _, b in text): continue
        # not an arrow, nor the star of the tower, nor what stands apart from the pavement
        w = bar(p); a, b = w[0]; full = abs(area(p)) / (abs(b - a) ** 2 / w[1])
        if len(p) < 5 and math.dist(p[0], p[-1]) < .01 or len(p) < 4 or full < .5 or not close(c, 70): continue
        bldg.append(["", q])
    twy, apron = split([l for l in pave if l], [q for _, q in bldg])
    # Letters: on the pavement, or as close to it as a taxiway is wide. A digit beside one is its number
    say = [(t, put(m)) for t, m, _ in text if re.fullmatch(r"[A-Z]{1,2}\d{0,2}|\d", t)]; lab = []
    for t, p in say:
        if t.isdigit() or t in ("HS", "X") or not close(p, 12): continue  # a hot spot's name; pavement that is closed
        n = min((q for q in say if q[0].isdigit()), key=lambda q: math.dist(q[1], p), default=None)
        lab.append([t + (n[0] if n and len(t) == 1 and math.dist(n[1], p) < 1.35 * abs(k) * 5 else ""), round(p[0]), round(p[1])])
    # In line with a runway: its overrun, not a ramp
    line = lambda p: min(abs(((complex(*p) - a) * (b - a).conjugate()).imag) / abs(b - a) for a, b in ground)
    over = [l for l in apron if all(line(p) < 45 for p in l[0])]; apron = [l for l in apron if l not in over]; twy += over
    rings, arcs = [], []
    for f, s, l, c in paths:
        if BROWN in s and c and abs(area(l[0])) > 25: (rings if math.dist(l[0][0], l[0][-1]) < .5 * math.dist(*map(lambda z: (z.real, z.imag), bar(l[0])[0])) else arcs).append(l[0])
    if arcs: rings.append([p for a in arcs for p in a])  # one drawn in pieces, around a letter
    if arcs: c = [sum(p[i] for p in rings[-1]) / len(rings[-1]) for i in (0, 1)]; rings[-1].sort(key=lambda p: math.atan2(p[1] - c[1], p[0] - c[0]))
    hot = [[str(i + 1), [put(p) for p in l[::4]]] for i, l in enumerate(rings)]
    edition = next((t for t, m, _ in text if re.fullmatch(r"\d{5}", t)), "")
    pack = lambda l: [[n, *o] for n, *rs in l if (o := [r for r in (ring_of([*r, r[0]], 2) for r in rs) if r])]
    out = {"at": [lat0, lon0], "ad": edition, "twy": pack([["", *l] for l in twy]), "apron": pack([["", *l] for l in apron]), "hot": pack(hot), "bldg": pack(bldg), "lab": sorted(lab)}
    print(f"{apt}: edition {edition}, runways within {off:.1f} m, {abs(k):.2f} m a point, turned {math.degrees(math.atan2(k.imag, k.real)):.0f}; {len(out['twy'])} taxiways, {len(out['apron'])} ramps, {len(out['bldg'])} buildings, {len(hot)} hot spots, letters {' '.join(sorted({l[0] for l in lab}))}")
    return out


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--cycle", default="2613", help="d-TPP cycle"); ap.add_argument("--airports", default=AIRPORTS); ap.add_argument("--cache", help="where the diagrams are kept")
    a = ap.parse_args(); here = os.path.dirname(os.path.abspath(__file__))
    faa = open(os.path.join(here, "..", "app", "data-faa.js"), encoding="utf-8").read(); wpts = {w["id"]: w for w in json.loads(re.search(r"^const FAA_WPTS=(\[.*\]);?$", faa, re.M)[1]) if w["kind"] == "APT"}
    meta, ports = load(); want = a.airports.split(",")
    with tempfile.TemporaryDirectory() as tmp:
        keep = a.cache or tmp; os.makedirs(keep, exist_ok=True); names = {}
        for e in ET.parse(get(f"{DTPP}{a.cycle}/xml_data/d-TPP_Metafile.xml", os.path.join(keep, f"dtpp_{a.cycle}.xml"))).getroot().iter("airport_name"):
            for r in e.iter("record"):
                if r.findtext("chart_code") == "APD" and r.findtext("chart_name") == "AIRPORT DIAGRAM": names[e.get("icao_ident")] = r.findtext("pdf_name")
        ports = {i: p for i, p in ports.items() if "ad" not in p}
        for apt in want:
            if apt in ports: print(f"{apt}: the FAA has mapped it"); continue
            pdf = get(f"{DTPP}{a.cycle}/{names[apt]}", os.path.join(keep, f"{a.cycle}_{names[apt]}"))
            ports[apt] = diagram(apt, pdf, [(r[5], r[6]) for r in wpts[apt]["rwys"] if len(r) > 6 and r[5] and r[6]], tmp)
    save(meta, ports)


if __name__ == "__main__":
    main()
