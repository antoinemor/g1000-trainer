#!/usr/bin/env python3
"""AIRAC data-cycle detection + validation for the scheduled update
(.github/workflows/data-update.yml). Agent-free: plain HTTPS + stdlib.

  check     Compare the FAA's current d-TPP cycle (nfdc current.xml root
            attributes, streamed — the file is megabytes, we read ~2 KB)
            against the bundled app/data-faa.js / app/charts-data.js
            cycles. Prints key=value lines (GITHUB_OUTPUT format) and a
            human summary. update=true only when a newer cycle is
            already effective (0901Z on its from_edate); a future cycle
            posted early is waited out, an older one never downgrades.
  snapshot  Write bundled FAA_META/CHART_META + plate counts to a JSON
            file, for validate to diff against after a rebuild.
  validate  Gate a rebuilt dataset against the snapshot: expected cycle,
            counts within tolerance, no unresolved procedure legs, core
            airports present, chart plates present, sane file sizes.
            Any failure exits non-zero and the workflow commits nothing.

Sources are US Government works, public domain. Training only.
"""
import argparse, datetime, json, os, re, sys, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DTPP_CURRENT = "https://nfdc.faa.gov/webContent/dtpp/current.xml"
CORE_AIRPORTS = ("KCDW", "KTEB", "KHPN")


def bundled_meta():
    faa = open(os.path.join(ROOT, "app/data-faa.js")).read(4096)
    charts_head = open(os.path.join(ROOT, "app/charts-data.js")).read(4096)
    faa_meta = json.loads(re.search(r"FAA_META=globalThis\.FAA_META=(\{.*?\});", faa).group(1))
    chart_meta = json.loads(re.search(r"CHART_META=globalThis\.CHART_META=(\{.*?\});", charts_head).group(1))
    return faa_meta, chart_meta


def actual_counts():
    """Procedure totals parsed from the dataset itself. FAA_META counts
    can lag the data (the 2026-11-26 file says sids=5, holds 11), so the
    validation baseline must come from the data, not the header."""
    src = open(os.path.join(ROOT, "app/data-faa.js")).read()
    procdb = json.loads(re.search(r"const FAA_PROCDB=(\{.*?\});\nconst FAA_AIRWAYS", src, re.S).group(1))
    return {"approaches": sum(len(e["APR"]) for e in procdb.values()),
            "stars": sum(len(e["ARR"]) for e in procdb.values()),
            "sids": sum(len(e["DEP"]) for e in procdb.values()),
            "procAirports": len(procdb),
            "holds": sum(1 for e in procdb.values() for p in e["APR"] if p.get("hold"))}


def plate_counts():
    src = open(os.path.join(ROOT, "app/charts-data.js")).read()
    m = re.search(r"const CHARTS=globalThis\.CHARTS=(\{.*?\});\nconst CHART_IMGS", src, re.S)
    charts = json.loads(m.group(1))
    return {k: len(v) for k, v in charts.items()}


def current_cycle():
    """(d-TPP cycle code, effective date, expiry date) from current.xml."""
    req = urllib.request.Request(DTPP_CURRENT, headers={"User-Agent": "g1000-trainer-data/1.0"})
    with urllib.request.urlopen(req, timeout=60) as r:
        head = r.read(2048).decode("utf-8", "replace")
    attrs = dict(re.findall(r'(\w+)="([^"]*)"', re.search(r"<digital_tpp ([^>]*)>", head).group(1)))

    def edate(s):  # "0901Z  12/24/26"
        return datetime.datetime.strptime(s.split()[-1], "%m/%d/%y").date()

    return attrs["cycle"], edate(attrs["from_edate"]), edate(attrs["to_edate"])


def cmd_check(_args):
    code, effective, expiry = current_cycle()
    faa_meta, chart_meta = bundled_meta()
    bundled = datetime.date.fromisoformat(faa_meta["cycle"])
    today = datetime.datetime.now(datetime.timezone.utc).date()
    if effective <= bundled:
        update, reason = False, f"bundled {bundled} is current (FAA current cycle {code} effective {effective})"
    elif effective > today:
        update, reason = False, f"cycle {code} effective {effective} not yet in force; waiting"
    else:
        update, reason = True, f"bundled {bundled} -> cycle {code} effective {effective} (expires {expiry})"
    print(f"update={'true' if update else 'false'}")
    print(f"cycle={effective.isoformat()}")
    print(f"dtpp={code}")
    print(f"bundled={bundled.isoformat()}")
    print(f"reason={reason}", file=sys.stderr)


def cmd_snapshot(args):
    faa_meta, chart_meta = bundled_meta()
    snap = {"faa": faa_meta, "charts": chart_meta, "plates": plate_counts(),
            "actualCounts": actual_counts(),
            "sizes": {f: os.path.getsize(os.path.join(ROOT, "app", f))
                      for f in ("data-faa.js", "charts-data.js")}}
    with open(args.out, "w") as f:
        json.dump(snap, f, indent=1)
    print(f"snapshot: cycle {faa_meta['cycle']} counts {faa_meta['counts']} plates {snap['plates']}")


def cmd_validate(args):
    before = json.load(open(args.before))
    faa_meta, chart_meta = bundled_meta()
    plates = plate_counts()
    problems = []

    if faa_meta["cycle"] != args.cycle:
        problems.append(f"FAA_META cycle {faa_meta['cycle']} != expected {args.cycle}")
    if chart_meta["cycle"] != args.dtpp:
        problems.append(f"CHART_META cycle {chart_meta['cycle']} != expected {args.dtpp}")
    if faa_meta.get("unresolvedLegs"):
        problems.append(f"unresolved procedure legs: {faa_meta['unresolvedLegs'][:5]}")

    # Counts may drift a little each cycle; a cliff means a truncated or
    # mis-parsed download, not real-world change. Small counts get an
    # absolute allowance too.
    baseline = {**before["faa"]["counts"], **before.get("actualCounts", {})}
    new_counts = {**faa_meta["counts"], **actual_counts()}
    for k, old in baseline.items():
        new = new_counts.get(k, 0)
        if abs(new - old) > max(0.15 * old, 3):
            problems.append(f"count {k}: {old} -> {new} (>15% move)")
    for apt in CORE_AIRPORTS:
        if plates.get(apt, 0) < 3:
            problems.append(f"charts for {apt}: {plates.get(apt, 0)} plates (<3)")
    old_plates, new_plates = sum(before["plates"].values()), sum(plates.values())
    if abs(new_plates - old_plates) > max(0.25 * old_plates, 3):
        problems.append(f"chart plates: {old_plates} -> {new_plates} (>25% move)")

    src = open(os.path.join(ROOT, "app/data-faa.js")).read()
    for apt in CORE_AIRPORTS:
        if f'"id":"{apt}"' not in src:
            problems.append(f"{apt} missing from data-faa.js waypoints")
        if f'"{apt}":{{"APR"' not in src:
            problems.append(f"{apt} missing from data-faa.js procedures")
    for f, (lo, hi) in {"data-faa.js": (100_000, 5_000_000),
                        "charts-data.js": (500_000, 10_000_000)}.items():
        size = os.path.getsize(os.path.join(ROOT, "app", f))
        if not lo < size < hi:
            problems.append(f"{f} size {size} outside [{lo}, {hi}]")

    print(f"validate: cycle {faa_meta['cycle']} counts {faa_meta['counts']} "
          f"plates {plates} (was {baseline}, {before['plates']})")
    if problems:
        for p in problems:
            print(f"VALIDATION FAILED: {p}", file=sys.stderr)
        sys.exit(1)
    print("validate: OK")


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("check")
    s = sub.add_parser("snapshot"); s.add_argument("--out", required=True)
    v = sub.add_parser("validate")
    v.add_argument("--before", required=True)
    v.add_argument("--cycle", required=True, help="expected effective date YYYY-MM-DD")
    v.add_argument("--dtpp", required=True, help="expected d-TPP cycle code e.g. 2613")
    args = ap.parse_args()
    {"check": cmd_check, "snapshot": cmd_snapshot, "validate": cmd_validate}[args.cmd](args)


if __name__ == "__main__":
    main()
