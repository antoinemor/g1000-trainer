#!/usr/bin/env bash
# Publish a built tile tree to the data-tiles branch (docs/us-data.md).
#
# Usage: publish_tiles.sh <tiles-dir> <tree> <remote> [branch]
# <tree> is the directory under data/ (the cycle, or <cycle>r2 for a
# mid-cycle revision: mutated files must never reuse a published
# tree name, clients cache by tree+path and HTTP caches are immutable).
#
# The branch is a single root commit, force-pushed each cycle, holding
# data/<cycle>/... for the new cycle and the one before it (clients
# mid-session on the old cycle keep working), plus
# data/manifest-latest.json pointing at the new cycle. One atomic push
# flips everything; history never accumulates tile blobs. GitHub Pages
# serves the branch; the hosted shell rewrites /data/* to it, so users
# only ever see g1000.flyingclub.org/data/... (same origin, no CORS).
# No secrets: the workflow's GITHUB_TOKEN (contents: write) suffices.
set -euo pipefail
tiles=$1 cycle=$2 remote=$3 branch=${4:-data-tiles}  # $2: tree name
[ -f "$tiles/manifest.json" ] || { echo "no manifest in $tiles" >&2; exit 1; }

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
mkdir -p "$work/data/$cycle"
cp -a "$tiles"/. "$work/data/$cycle/"
cp "$tiles/manifest.json" "$work/data/manifest-latest.json"
touch "$work/.nojekyll"

# Keep the previous cycle, refuse to mutate a published one.
if git clone -q --depth 1 --branch "$branch" "$remote" "$work/prev" 2>/dev/null; then
  if [ -f "$work/prev/data/$cycle/manifest.json" ]; then
    if cmp -s "$work/prev/data/$cycle/manifest.json" "$tiles/manifest.json"; then
      echo "data/$cycle already published identically; nothing to do"
      exit 0
    fi
    # Additive republish of the same cycle is safe (e.g. a new tile
    # kind lands mid-cycle): every previously published file must be
    # present byte-identical in the new manifest; clients cache by
    # cycle+path, so nothing they hold changes meaning. Any mutated
    # or dropped file still refuses.
    if python3 - "$work/prev/data/$cycle/manifest.json" "$tiles/manifest.json" <<'PYEOF'
import json, sys
old = json.load(open(sys.argv[1]))["files"]
new = json.load(open(sys.argv[2]))["files"]
# index.json.gz may change (it lists the new tile kind); stale
# cached copies remain valid, clients fall back to the manifest.
diff = [k for k, v in old.items() if k != "index.json.gz" and
        new.get(k, {}).get("sha256") != v["sha256"]]
if diff: print("mutated/dropped:", diff[:10], file=sys.stderr)
sys.exit(0 if all(k == "index.json.gz" or
                  new.get(k, {}).get("sha256") == v["sha256"]
                  for k, v in old.items()) else 1)
PYEOF
    then
      echo "data/$cycle republish is additive only; allowing"
    else
      echo "data/$cycle already published with a different manifest; refusing to overwrite an immutable cycle" >&2
      exit 1
    fi
  fi
  prev_cycle=$(python3 -c 'import json,sys; m=json.load(open(sys.argv[1])); print(m.get("tree") or m["cycle"])' \
    "$work/prev/data/manifest-latest.json" 2>/dev/null || true)
  if [ -n "${prev_cycle:-}" ] && [ -d "$work/prev/data/$prev_cycle" ]; then
    cp -a "$work/prev/data/$prev_cycle" "$work/data/$prev_cycle"
    echo "keeping previous cycle $prev_cycle"
  fi
  rm -rf "$work/prev"
fi

cd "$work"
git init -q -b "$branch"
git config user.name "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
git add -A
git commit -q -s -m "data: US tiles cycle $cycle" \
  -m "Automated AIRAC tile publish (tools/publish_tiles.sh): immutable per-cycle tree plus manifest-latest pointer, previous cycle retained. Public-domain FAA/USGS/Natural Earth data. Training only, NOT for navigation."
git push -q --force "$remote" "HEAD:$branch"
echo "published data/$cycle to $branch, manifest-latest flipped"
