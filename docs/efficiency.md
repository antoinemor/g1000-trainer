# Efficiency audit (2026-12-28, v0.12.1)

Measured on main `2140929`. Sizes raw / gzip-9.

## Where the bytes are

| Artifact | Raw | Gzip | Notes |
|---|---|---|---|
| Web demo (legacy, single file) | 6.78 MB | 3.89 MB | inlines everything below |
| Perspective+ page | 4.75 MB | 2.57 MB | inlines charts too |
| npm `index.js` / global | 2.55 MB | 751 KB | core + FAA/map/obstacle data |
| npm `core.js` | 1.02 MB | 326 KB | no nav/map data |
| npm `charts.js` (opt-in) | 2.61 MB | 1.97 MB | d-TPP plates, base64 images |
| npm `terrain.js` (opt-in) | 1.49 MB | 1.12 MB | zlib+base64 elevations |

Biggest sources: charts-data 2.5 MB, terrain 1.5 MB, data-map
856 KB (gzip 281 KB), data-faa 579 KB (gzip 112 KB), code
~1.24 MB (comments ~205 KB of it), fonts 184+48 KB legacy /
169 KB Perspective+ (gzip only ~24/32 KB — bitmap rows compress).

## Prioritized optimizations

1. **Lazy-load charts + terrain in the web demo** (−3.09 MB gzip,
   ~79% of demo transfer; Perspective+ −1.97 MB). The npm package
   already makes both opt-in; the demo inlines them although most
   sessions never open a plate or SVT. Needs: split chunk files in
   deploy, dynamic `<script>` load on first use, relax the
   external-script build guard for named chunks, gated `/full`
   parity. Biggest win, medium risk — do deliberately, not drive-by.
2. **Minify built artifacts** (esbuild/terser as devDependency, or
   a comment/whitespace stripper in build scripts). Code is
   ~1.24 MB raw with ~205 KB comments; estimate −15–25% of code
   gzip (~80 KB package, ~150 KB demo). Keep source readable;
   minify only dist/demo output. Watch: string literals with
   significant spaces, `Function` name reliance, harness eval.
3. **Cache the static map layer** offscreen, keyed by
   centre/range/orientation/layers/declutter. Profiling (stub ctx,
   Path2D): ~6.2 ms JS/frame, ~9,200 `lineTo`/frame — basemap
   polygons redrawn every frame even when nothing moved. Cache
   could cut most map-page draw cost; invalidate on pan/zoom/
   layer/state change. Medium complexity, needs golden-screenshot
   coverage first (PR #142).
4. **Drop the unused legacy font from core** when host picks one:
   both Noto (184 KB) and Inconsolata (48 KB) ship; gzip ~24 KB
   total, so low priority. Perspective+ atlas similar.
5. **Data precision**: data-map airspace rings at 5 dp (~1 m);
   4 dp (~11 m, invisible at map ranges) saves ~20 KB gzip.
   Generator deliberately keeps 5 dp for unsimplified airspace —
   fidelity call, small win. Do not round data-faa (runway
   thresholds at 6 dp are nav data).
6. **Brotli**: Vercel already serves brotli/gzip for static HTML;
   verify `content-encoding` on the live alias after deploys —
   single-file HTML benefits most.

## Render loop (measured)

- Legacy: already capped ~30 fps, paused 1 fps, dirty-flagged.
- Perspective+: was full PFD+MFD redraw at 60 fps plus
  `querySelectorAll` + classList writes and sim-control DOM sync
  every frame. Fixed in this PR: ~30 fps redraw cap (sim still
  steps per rAF), pressed-state DOM work only on selection change.
- Glyph text: ~1,000 glyphs/frame each did save/translate/fill/
  restore. Fixed: cumulative translate, one save/restore per
  string. Stub-ctx ops/frame save and restore 1,320 → 391 each, stub JS 6.2 → 5.6 ms/frame.
- Node heap after create+render ~20 MB; create ~110 ms (data
  parse dominates). Lazy data (item 1) also cuts parse time.
- SVT is WebGL; per-frame cost is GPU-side, fine.

## Not worth it

- Hand-optimizing sim math: step cost is noise vs draw.
- Re-encoding terrain: already zlib; gzip gain ~0. Charts are
  image data; only lazy-load or lower plate resolution helps.
- Framework/bundler migration for its own sake.
