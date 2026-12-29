# US-wide data tiles

The library fetches nothing. A hosted shell (the flying-club site)
downloads data tiles around the airplane and hands them to the
instance with `setNavData` / `setNavSource` / `setTerrain`
(`docs/embedding.md`). The bundled Northeast data stays in the page
as the fallback: if the tile origin is unreachable, nothing is
called and the trainer behaves exactly as the bundled build.

Training only, NOT for navigation.

## Tile tree

Published immutable per AIRAC cycle, pointer flipped last:

```
<origin>/data/manifest-latest.json     short cache; the current cycle
<origin>/data/<cycle>/manifest.json    counts + sha256/bytes of every file
<origin>/data/<cycle>/index.json.gz    every point (Direct-To anywhere),
                                       procedure/chart airport ids, tile lists
<origin>/data/<cycle>/nav/<west>_<south>.json.gz
                                       2° tile: points, localizers, airways
                                       crossing it, Grid MORA slice, obstacles,
                                       map geo + airspace touching it
<origin>/data/<cycle>/proc/<APT>.json.gz   one airport's procedures
<origin>/data/<cycle>/terrain/<west>_<south>.bin.gz
                                       header JSON line, then Int16LE heights
                                       (ft MSL) + Uint8 wet, 9 arc-second cells
<origin>/data/<cycle>/charts/<APT>.json.gz plates for one airport (when built)
```

Tiles are named by south-west corner: `nav/-76_40` is lon [-76,-74),
lat [40,42). Longitude wraps: the Aleutians straddle ±180, so the
`178` tile and the `-180` tile are neighbours and a client wraps its
3×3 block across the seam. Guam/Marianas (east longitude) are out of
scope and reported by the builder, not silently dropped.

Duplicate identifiers keep the U+2060 scheme from `docs/embedding.md`:
the first point of a name is plain, the rest marked, and procedure /
airway references are rewritten to the nearest point of that name.
The index carries the marked ids, so a source built from it resolves
the same points the procedures name.

Source cycles differ and the manifest says so by construction: nav /
procedures / airspace are the AIRAC cycle in the path, obstacles are
the FAA DOF (56-day) current at build time, terrain is USGS 3DEP
(effectively static, cached across cycles), map geography is Natural
Earth. The shell labels the AIRAC cycle in the UI and in AUX System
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
3. `build_tiles.py` — tile tree + manifest (deterministic: sorted
   keys, gzip mtime 0; a rebuild is byte-identical).
4. `fetch_terrain.py --tiles` — USGS 3DEP for every nav tile and its
   neighbours, cached across cycles; existing tiles are kept.
5. Upload to Cloudflare R2 `data/<cycle>/` (immutable cache headers,
   never overwritten), then `data/manifest-latest.json` last.

Charts: the seam exists — the demo's `CHARTS`/`CHART_IMGS` globals
(and the package's `registerCharts`) accept per-airport merges, and
`fetch_charts.py --out-dir` emits per-airport JSON. Rendering every
US plate is hours and gigabytes, so the workflow currently publishes
only the chart airport index; per-airport plate generation is a
separate, deliberate job. Until then the shell keeps the bundled
plates and fetches a `charts/<APT>.json.gz` only if the manifest
lists it.

## Maintainer setup (not done by automation)

- Create the R2 bucket and a custom domain for it (e.g.
  `data.flyingclub.org` CNAME), with CORS allowing GET from the site
  origin. Tiles are public data; no signed URLs.
- Add Actions secrets `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`,
  `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`. Without them the tiles job
  builds and reports, uploading nothing.
- The shell's data origin is pinned at build time in the private
  deploy repo; there is no query-parameter override.

## Known limits

- Alaska: map rings crossing the antimeridian clip the long way in
  `fetch_map_data.py --us`; nav/terrain tiles wrap correctly. Coast
  drawing near the seam may show a stray line until the clip is
  taught to split rings.
- Terrain tiles carry no shore rings; the map tiles draw the coast.
- Magnetic variation in the shell comes from the nearest airport /
  VOR in the loaded block, not a variation grid.
- The US dataset build has not yet run end-to-end against live FAA
  downloads; first run is the `tiles` dispatch (dry: no R2 secrets,
  nothing uploaded) and its counts/unresolved-leg warnings want a
  human look before the bucket exists.
