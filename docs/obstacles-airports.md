# Obstacles and airport size classes

![Navigation map with TERRAIN on: caution/warning obstacle carets and
airport symbols sized by class](obstacles-airports.png)

![Wide-range navigation map (200 NM): non-flight-plan Medium/Small
airports are gated out, Large airports remain](airports-large-range.png)

## Airport size classes (Pilot's Guide 190-00498-08, Table 5-2)

| Class | Longest runway | Default range | Disc |
|---|---|---|---|
| Large | ≥ 8100 ft | 250 NM | 23 px |
| Medium | 5000–8099 ft, or shorter with a tower frequency | 150 NM | 19 px |
| Small | < 5000 ft, non-towered | 50 NM | 15 px |

Longest-runway length comes from the NASR-derived runway string already
in the nav data (`"04/22 4552FT"`); host-supplied waypoints may carry
`rwyLen` instead. Unknown length falls back to towered = Medium,
non-towered = Small [U]. The class gates the MFD map and the PFD inset
(the inset still removes items two range levels sooner), sizes the
airport disc (Medium 19 px is the extracted size; Large/Small px are
redrawn [U]), and orders label priority. Flight-plan and direct-to
airports always draw. Declutter is unchanged: airports show at
No/-1/-2, removed at -3 (Table 5-3).

Previously every towered airport gated at 150 NM and every
non-towered one at 50 NM, so Large airports (KJFK, KEWR, …) vanished
past 150 NM and non-towered Medium airports (≥ 5000 ft) vanished past
50 NM.

## Obstacles (FAA Digital Obstacle File)

`tools/fetch_obstacles.py` downloads the public-domain FAA Digital
Obstacle File (`DOF_<YYMMDD>.zip`, 56-day cycle) and generates
`app/data-obstacles.js`: obstacles ≥ 200 ft AGL (the G1000 obstacle
database threshold, guide App. B) within 100 NM of KCDW — 3,297
obstacles in DOF 2026-11-22, 39 of them ≥ 1000 ft AGL.

Depiction follows guide App. F Table F-1: caret symbol, larger at
≥ 1000 ft AGL, rays when the DOF lighting code is lit (not `N`/`U`;
unknown lighting draws unlighted [U]). Colour is by obstacle top (MSL)
against aircraft altitude: red within 100 ft or above, yellow
100–1000 ft below, gray more than 1000 ft below.

Display conditions follow the guide's Navigation Map table: with
TERRAIN on (and the OBSTACLE map-setup feature off) only caution and
warning obstacles show; the Terrain Proximity page always shows only
caution and warning, and now forces terrain shading on. Range gates:
Navigation Map 50 NM, PFD inset 10 NM, FPL map 15 NM; declutter
removes obstacles at -2/-3 (Table 5-3).

## Skipped [U]

- **DEM / real terrain shading.** No elevation model is bundled, so
  TERRAIN shading still treats land as ~sea level and keys colour off
  aircraft altitude alone. A public DEM (e.g. USGS 3DEP / SRTM) exists,
  but tiling, licensing checks and a shaded-relief renderer for the
  100 NM region are a separate batch; obstacle colours above do not
  depend on it because DOF carries AMSL tops.
- **Gray (safe) obstacle tier.** It needs the OBSTACLE map-setup
  feature on; the map-setup panel is display-only, so no toggle was
  invented. `obstacleColor()` implements the gray tier for when a
  setup editor lands.
- **Obstacle height labels.** Not shown; symbol + colour only, per
  App. F. Exact label behaviour on the legacy unit is unverified.

## Airport maps (SafeTaxi, guide p. 501-503)

`app/data-airports.js`, by `tools/fetch_airport_maps.py`: taxiways,
aprons and hot spots from the FAA's Airport Mapping layers (ADDS open
data, for public use), 13 airports of the bundled region. Shown up to
SAFETAXI in Map Setup, 3 NM by default, 20 NM at most (Table 5-2).
Runways are drawn to scale at every airport, from the ends and widths in
the NASR data, with their displaced thresholds. DCLTR-1 takes the names of taxiways and ramps away,
DCLTR-3 the layout, but not of an airport in the flight plan (p. 502).

- [U] Colours are read off Fig 8-14; which names give way when they
  would overlap, and how a turf runway looks, are not in the guide.
- Buildings and holding lines are not in the FAA's layers. They are drawn
  when a host gives them (`bldg`, `hold`); what the pointer says over them
  is not.
- Few airports are mapped yet, the larger ones first. Run the tool again
  for more; the scheduled data update does not.
- Seven more are read off the FAA's airport diagrams (d-TPP, public domain)
  by `tools/fetch_airport_diagrams.py`: KCDW, KMMU, and the five civil
  airports with the longest runways among those with a diagram and no map
  (KACY, KFOK, KILG, KPNE, KRDG). They have `ad`, the diagram's edition. The
  drawing has no coordinates: it is laid on the runway ends of the NASR data,
  within 3 m at all seven. They are approximate: a diagram is not drawn to be
  measured, and pavement wider than 40 m is taken for a ramp [I]. Pavement
  crossed out as closed is left out. An airport the FAA maps later takes the
  place of its diagram. To refresh: `python3 tools/fetch_airport_diagrams.py
  --cycle <d-TPP code>`; `--airports` takes others.
