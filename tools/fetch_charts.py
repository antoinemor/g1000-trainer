#!/usr/bin/env python3
"""Fetch FAA d-TPP terminal procedure plates (public domain) and embed them
as downscaled WebP data URIs in app/charts-data.js.

Usage: python3 tools/fetch_charts.py [--cycle 2612] [--airports KCDW,KTEB,KHPN]
Cycle defaults to the current d-TPP metafile cycle. Plates: approaches,
airport diagram, STAR/DP for the listed airports (RNP-AR/copter/SA-CAT
skipped to bound size). Rendered grey 140dpi -> 760px WebP q60 (~77KB/plate).
Requires pdftoppm (poppler) + Pillow. Training only, not for navigation.
"""
import argparse, base64, io, json, subprocess, sys, tempfile, urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKIP = ("COPTER", "RNP", "SA CAT", "VISUAL")
CODES = {"IAP": "APR", "APD": "INFO", "STR": "STAR", "DP": "DP"}


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "g1000-trainer/1.0"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--cycle", default=None, help="d-TPP cycle e.g. 2612 (default: current)")
    ap.add_argument("--airports", default="KCDW,KTEB,KHPN",
                    help="comma list, or ALL (with --out-dir/--index-only)")
    ap.add_argument("--out-dir", help="per-airport JSON for tiles instead of app/charts-data.js")
    ap.add_argument("--index-only", action="store_true",
                    help="with --out-dir: only index.json of airports with plates, no rendering")
    args = ap.parse_args()
    airports = [a.strip().upper() for a in args.airports.split(",") if a.strip()]
    all_airports = airports == ["ALL"]

    meta_url = ("https://nfdc.faa.gov/webContent/dtpp/current.xml" if not args.cycle
                else f"https://nfdc.faa.gov/webContent/dtpp/{args.cycle}.xml")
    root = ET.fromstring(get(meta_url))
    cycle = args.cycle or root.get("cycle")
    eff = f"{root.get('from_edate')} to {root.get('to_edate')}"
    print(f"d-TPP cycle {cycle} ({eff})")

    if args.index_only:
        if not args.out_dir: sys.exit("--index-only needs --out-dir")
        ids = sorted({el.get("icao_ident") for el in root.iter("airport_name")
                      if el.get("icao_ident") and (all_airports or el.get("icao_ident") in airports)})
        dest = Path(args.out_dir); dest.mkdir(parents=True, exist_ok=True)
        (dest / "index.json").write_text(json.dumps(
            {"cycle": cycle, "effective": eff, "airports": ids}))
        print(f"wrote {dest}/index.json: {len(ids)} airports, cycle {cycle}"); return
    from PIL import Image
    out, imgs, per_apt_imgs = {}, {}, {}
    with tempfile.TemporaryDirectory() as td:
        for apt_el in root.iter("airport_name"):
            icao = apt_el.get("icao_ident")
            if not all_airports and icao not in airports:
                continue
            charts = []
            for rec in apt_el.iter("record"):
                d = {c.tag: c.text for c in rec}
                code, name, pdf = d.get("chart_code"), d.get("chart_name") or "", d.get("pdf_name")
                if code not in CODES or not pdf or any(s in name for s in SKIP):
                    continue
                if code in ("STR", "DP") and "CONT" in name:
                    continue
                if pdf in imgs:  # shared STAR/DP plate, store once
                    charts.append({"tab": CODES[code], "name": name, "pdf": pdf})
                    continue
                url = f"https://aeronav.faa.gov/d-tpp/{cycle}/{pdf}"
                pdf_path = Path(td) / pdf
                pdf_path.write_bytes(get(url))
                subprocess.run(["pdftoppm", "-png", "-r", "140", "-gray",
                                "-f", "1", "-l", "1", str(pdf_path), str(Path(td) / "p")],
                               check=True, capture_output=True)
                im = Image.open(Path(td) / "p-1.png").convert("L")
                im = im.resize((760, int(im.height * 760 / im.width)))
                buf = io.BytesIO()
                im.save(buf, "WEBP", quality=60, method=6)
                imgs[pdf] = "data:image/webp;base64," + base64.b64encode(buf.getvalue()).decode()
                charts.append({"tab": CODES[code], "name": name, "pdf": pdf})
                print(f"  {icao} {name}: {len(buf.getvalue())//1024}KB")
            out[icao] = charts
            per_apt_imgs[icao] = {c["pdf"]: imgs[c["pdf"]] for c in charts}
    missing = [] if all_airports else [a for a in airports if not out.get(a)]
    if missing:
        sys.exit(f"no charts found for {missing}")
    if args.out_dir:
        dest = Path(args.out_dir); dest.mkdir(parents=True, exist_ok=True)
        for icao, charts in out.items():
            (dest / f"{icao}.json").write_text(json.dumps(
                {"apt": icao, "cycle": cycle, "charts": charts,
                 "imgs": per_apt_imgs[icao]}))
        (dest / "index.json").write_text(json.dumps(
            {"cycle": cycle, "effective": eff, "airports": sorted(out)}))
        print(f"wrote {len(out)} airport chart files to {dest}"); return
    meta = {"cycle": cycle, "effective": eff,
            "source": "FAA d-TPP terminal procedures (public domain)"}
    js = ("// GENERATED by tools/fetch_charts.py — FAA d-TPP plates (public domain),\n"
          f"// cycle {cycle} ({eff}). Training only, NOT for navigation.\n"
          f"const CHART_META=globalThis.CHART_META={json.dumps(meta)};\n"
          f"const CHARTS=globalThis.CHARTS={json.dumps(out)};\n"
          f"const CHART_IMGS=globalThis.CHART_IMGS={json.dumps(imgs)};\n")
    dest = ROOT / "app" / "charts-data.js"
    dest.write_text(js)
    n = sum(len(v) for v in out.values())
    print(f"wrote {dest} {len(js)//1024}KB, {n} plates, {list(out)}")


if __name__ == "__main__":
    main()
