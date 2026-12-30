# US-wide data tiles

The library fetches nothing. A hosted shell (the flying-club site)
downloads data tiles around the airplane and hands them to the
instance with `setNavData` / `setNavSource` / `setTerrain`
(`docs/embedding.md`). The bundled Northeast data stays in the page
as the fallback: if the tile origin is unreachable, nothing is
called and the trainer behaves exactly as the bundled build.

Training only, NOT for navigation.

## Tile tree

Published immutable per AIRAC cycle, pointer flipped last. A mid-cycle
fix that mutates files publishes as a revision tree (`<cycle>r2`, via
the workflow's `tiles_tree` input): the manifest's `tree` names the
directory and the client cache key, `cycle` stays the AIRAC date.
Reusing a published tree name for changed files would strand cached
clients (cache-first by tree+path, immutable HTTP headers), so the
publish guard refuses it.

```
https://g1000.flyingclub.org/data/manifest-latest.json
                                       short cache; the current cycle
.../data/<cycle>/manifest.json         counts + sha256/bytes of every file
.../data/<cycle>/index.json.gz         every point (Direct-To anywhere),
                                       procedure/airport-map/chart airport
                                       ids, tile lists
.../data/<cycle>/nav/<west>_<south>.json.gz
                                       2° tile: points, localizers, airways
                                       crossing it, Grid MORA slice, obstacles,
                                       map geo + airspace touching it
.../data/<cycle>/proc/<APT>.json.gz    one airport's procedures
.../data/<cycle>/apt/<APT>.json.gz     one airport's SafeTaxi map:
                                       { apt, cycle, map }, map verbatim
                                       { at, twy, apron, hot }
.../data/<cycle>/terrain/<west>_<south>.bin.gz
                                       header JSON line, then Int16LE heights
                                       (ft MSL) + Uint8 wet, 9 arc-second cells
.../data/<cycle>/water/<west>_<south>.json.gz
                                       sharp water outlines for the nav
                                       tile: USGS 3DHP waterbody rings,
                                       delta-encoded (below)
.../data/<cycle>/charts/<APT>.json.gz  plates for one airport (when built)
```

Same origin as the page, under `/data`: no data subdomain, no CORS.
Behind the path, a Vercel rewrite in the deploy repo proxies
`/data/:path*` to this repo's `data-tiles` branch as served by GitHub
Pages (`gdickinson.github.io/g1000-trainer/data/:path*`). The branch
is a single root commit force-pushed per cycle holding the new cycle,
the previous one (clients mid-session keep working) and
`manifest-latest.json`; history never accumulates tile blobs.
Alternatives considered: tiles as static files in the Vercel
deployment (rejected: deployment size/file-count ceilings, every
deploy re-uploads the country, cycle updates become deploys), and an
R2 bucket behind a `data.` subdomain (rejected for now: bucket, DNS,
CORS and Actions secrets to save Vercel bandwidth — see Costs; the
rewrite destination is one line if that trade ever flips).

Tiles are named by south-west corner: `nav/-76_40` is lon [-76,-74),
lat [40,42). Longitude wraps: the Aleutians straddle ±180, so the
`178` tile and the `-180` tile are neighbours and a client wraps its
3×3 block across the seam. Guam/Marianas (east longitude) are out of
scope and reported by the builder, not silently dropped.

Map geometry is clipped to its tile, but an airspace is whole in every
tile it touches: its outline is drawn, and the edge of a cut would be a
boundary that isn't there. Tiles joined for `setNavData({ map })` then
have the same airspace several times; the package keeps one.

Duplicate identifiers keep the U+2060 scheme from `docs/embedding.md`:
the first point of a name is plain, the rest marked, and procedure /
airway references are rewritten to the nearest point of that name.
The index carries the marked ids, so a source built from it resolves
the same points the procedures name.

Water outlines are per nav tile, fetched with the block and merged
into `setTerrain({ shores })`: the shell decodes each ring (integer
deltas on a 0.0001-degree grid from the padded box's north-west
corner, dy southward; `lon = west - pad + x * unit`,
`lat = south + 2 + pad - y * unit`) into
`{ b: [west - pad, south - pad, west + 2 + pad, south + 2 + pad], sea, lakes }`
and concatenates the block's tiles. `index.json.gz` lists the tiles
that exist in `waterTiles` (the manifest counts them); a tile with no
water file is not an error — the maps fall back to painting all the
water from the terrain wet mask, as before. With outlines, the mask
still paints the sea under them (the open coast is not a waterbody
polygon) and the outlines draw lakes and wide rivers sharp.

Why a new source: the unit's expanded basemap is vector land data
separate from the terrain raster (Pilot's Guide App. B), and neither
existing source is that. Natural Earth 10m is 1:10m cartography —
13 lake features in the whole Northeast bbox, no Kensico Reservoir,
simplified to ~0.0025 degrees in `fetch_map_data.py` — and the wet
mask is 9-arc-second cells whose flat-water detection misses much of
a reservoir (the bundled Northeast shore rings, derived from the
same detection at 3 arc-seconds, are partial for the same reason).
USGS 3D Hydrography Program waterbody polygons (public domain,
successor to the National Hydrography Dataset) are 1:24,000-scale
outlines. Weighed and rejected: NHD bulk downloads (46 GB of state
shapefiles — no agent-free per-cycle pipeline), OpenStreetMap water
polygons (ODbL share-alike would attach to the derived tile
database; this repo is MIT), DEM-derived shores per terrain tile
(the detection above). Generalisation, measured 2026-12-30:
waterbodies of 0.1 km2 and up (the count and size roughly double at
0.05), simplified to ~44 m (about a pixel at 5 NM range); a lake-rich
tile is ~85-106 KB gzipped, a desert tile ~4-12 KB, against ~900 KB
for its terrain tile. Measured over the whole 2026-12-24 nav set
(715 tiles fetched 2026-12-30, none skipped, 233,931 rings): the
tree gains 17.96 MB gzipped (+4.6% on 390 MB), median tile 6.3 KB
(289 ocean/non-US tiles are empty and fall back to the wet mask),
largest 309 KB (Yukon-Kuskokwim delta), and a 3x3 block a median
~290 KB on first load (up to ~1.2 MB in Minnesota lake country),
cached after. Narrow rivers remain Natural Earth centerlines; only
wide rivers are polygons.

Airport maps are per airport for the same reason procedures are: the
whole FAA set is 277 airports, 2.1 MB (0.7 MB compressed), and the
airplane is only ever at one of them. `index.json.gz` lists the mapped
ids in `airportMaps` (the manifest counts them too), so the shell
fetches `apt/<APT>.json.gz` only for a mapped airport it is near or
bound for, and merges it into what it already holds —
`setNavData({ airportMaps })` replaces the whole set, so passing one
fetched map alone would drop the rest. `map` is the
`fetch_airport_maps.py` entry verbatim (`at` origin, `twy`/`apron`/`hot`
outlines in whole metres from it; `docs/embedding.md` spells the shape
out), ready to pass as `airportMaps[apt]`. Airports the FAA has not
mapped have no `apt/` file; their runways still draw from the nav
tile's `rwys`.

Source cycles differ and the manifest says so by construction: nav /
procedures / airspace are the AIRAC cycle in the path, obstacles are
the FAA DOF (56-day) current at build time, airport maps are the FAA
ADDS Airport Mapping layers current at build time (they carry no AIRAC
cycle of their own), terrain is USGS 3DEP
(effectively static, cached across cycles), map geography is Natural
Earth, water outlines are USGS 3DHP (effectively static, cached
across cycles like terrain). The shell labels the AIRAC cycle in the UI and in AUX System
Status (region `UNITED STATES`).

## Pipeline

`.github/workflows/data-update.yml`, job `tiles`, after the bundled
update (or manually with the `tiles` dispatch input):

1. `fetch_faa_data.py --us` — whole-US NASR/CIFP/d-TPP dataset JSON.
   Same airport inclusion rule as the bundled subset (public, or
   towered, or has procedures, or a 2,500 ft runway); every navaid;
   every coordinate of every referenced/enroute/NASR fix name.
2. `fetch_map_data.py --us`, `fetch_obstacles.py --us` — US map
   geo/airspace and DOF obstacles ≥200 ft AGL.
3. `fetch_airport_maps.py --us --out-json` — every FAA-mapped
   airport's taxiways/aprons/hot spots. Unlike the DOF step, a failure
   here fails the job: a cycle published with no `apt/` tiles would
   silently regress the shell's SafeTaxi maps.
4. `build_tiles.py --airport-maps …` — tile tree + manifest
   (deterministic: sorted keys, gzip mtime 0; a rebuild is
   byte-identical), splitting the airport maps into `apt/<APT>.json.gz`.
5. `fetch_terrain.py --tiles` — USGS 3DEP for every nav tile and its
   neighbours, cached across cycles; existing tiles are kept.
   `fetch_water.py --tiles` likewise for every nav tile's water
   outlines (USGS 3DHP FeatureServer, 6-wide with retries; a tile
   that fails is skipped with a warning and the shell falls back to
   the wet mask there, but more than a tenth failing refuses the
   publish; `build_tiles.py` repeats that coverage gate against the
   nav tiles actually emitted, refuses a missing `--water-dir`, and
   does not publish stale cached tiles outside the nav set). First
   run queries every nav tile (measured 2026-12-30: all 715 in
   5m46s 6-wide, none skipped); after that the cache holds them and a
   cycle fetches only new tiles. The download cache key is
   `us-tiles-v2-<cycle>`: the pre-water cache exact-hit by cycle and
   would never have saved water tiles fetched into it. A manual
   dispatch builds the dispatched ref (publish stays gated to main),
   so a branch dry-run exercises that branch's pipeline without
   publishing — but Actions caches are branch-scoped, so a branch
   run cannot restore main's terrain cache and re-fetches terrain
   (the long step); the publish run on main restores it via the
   `us-tiles-` restore key and only fetches water.
6. `tools/publish_tiles.sh` — force-push the tree as a single root
   commit to the `data-tiles` branch (new + previous cycle,
   `manifest-latest.json` flipped in the same atomic push; a cycle
   whose manifest differs from the published one is refused). Uses
   the workflow `GITHUB_TOKEN`; no secrets.

Charts: the seam exists — the demo's `CHARTS`/`CHART_IMGS` globals
(and the package's `registerCharts`) accept per-airport merges, and
`fetch_charts.py --out-dir` emits per-airport JSON. Rendering every
US plate is hours and gigabytes, so the workflow currently publishes
only the chart airport index; per-airport plate generation is a
separate, deliberate job. Until then the shell keeps the bundled
plates and fetches a `charts/<APT>.json.gz` only if the manifest
lists it.

## Maintainer setup (one-time)

- Enable GitHub Pages on this repo, source branch `data-tiles`,
  folder `/` (after the first publish creates the branch). Until
  then the rewrite target 404s and the shell keeps its bundled data.
- The shell fetches same-origin `/data/...`; there is no
  query-parameter override. `US_DATA_ORIGIN` at build time can still
  point a staging shell elsewhere.

## Costs and caching

- GitHub Pages: free; published site ≤1 GB (two cycles of tiles must
  fit — watch the `du` in the publish step), ~100 GB/month soft
  bandwidth. The branch itself is ordinary git objects, no LFS.
- Vercel: the rewrite proxies bytes, so tile traffic counts as Fast
  Data Transfer (100 GB/month included on Hobby, 1 TB on Pro) even
  when CDN-cached. First load is ~1–2 MB and the shell then caches
  in IndexedDB (256 MB LRU), so repeat visits fetch ~nothing:
  100 GB ≈ 50k first loads/month. Direct-to-R2 would dodge this
  meter at the price of the setup above.
- Cache headers are set in the deploy repo's `vercel.json`:
  `/data/<cycle>/...` immutable for a year (content is
  sha256-pinned by the manifest anyway), `manifest-latest.json`
  5 minutes. Verify the headers survive the rewrite after first
  deploy; if Vercel passes Pages' ~10-minute cache through instead,
  correctness is unaffected (IndexedDB + manifest hashes), only
  repeat-download savings shrink.

## Known limits

- Alaska: map rings crossing the antimeridian clip the long way in
  `fetch_map_data.py --us`; nav/terrain tiles wrap correctly. Coast
  drawing near the seam may show a stray line until the clip is
  taught to split rings.
- Water: lakes, reservoirs and wide rivers of 0.1 km2 and up draw as
  sharp 3DHP outlines where the shell has fetched the water tile;
  smaller water, and the open coast, come from the terrain wet mask
  (9-arc-second cells, smoothed) and Natural Earth centerlines, so a
  small pond can still be a soft blob or missing, and the coastline
  itself is only as sharp as the mask. The bundled Northeast terrain
  keeps its 3-arc-second DEM-derived shore rings, which share the
  wet mask's partial-reservoir detection.
- Magnetic variation in the shell comes from the nearest airport /
  VOR in the loaded block, not a variation grid.
- First live runs (2026-12-29): bundled-data gates passed for cycle
  2026-12-24, but the bot push to protected main was rejected and
  Actions could not open a PR (both fixed; docs/data-updates.md);
  the tile tree came to 660 MB before terrain because whole map
  rings/airways were duplicated into every tile in their bbox
  (3988 nav tiles) — map geometry is now clipped per tile and airways
  go to segment-crossed tiles only; USGS 502/504s on antimeridian/
  ocean terrain boxes, so terrain fetch wraps longitude, retries,
  runs 6-wide, and skips (with a warning and a >10% refusal) tiles
  USGS will not serve.
