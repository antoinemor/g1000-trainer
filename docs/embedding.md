# Embedding the G1000 displays in your app

`g1000-trainer` is an unofficial, embeddable legacy-G1000 PFD + MFD
(Cessna 172S/182T, Diamond DA40) for the browser. **Training only — not for
navigation.** Not affiliated with or endorsed by Garmin or
Textron/Cessna; names are used nominatively. Keep that disclaimer
visible wherever you embed it.

## Install

```sh
npm install g1000-trainer
```

No-build / CDN:

```html
<script src="https://cdn.jsdelivr.net/npm/g1000-trainer@0.9.0/dist/index.global.js"></script>
<script>
  const g = window.G1000Trainer.createG1000({ aircraft: "172S" });
</script>
```

Entry points:

| Import | Contents | Size (gzip) |
|---|---|---|
| `g1000-trainer` | Displays + bundled FAA/nav/map data (KCDW region) | ~741 KB |
| `g1000-trainer/core` | Displays only; you supply waypoints/flight plan | ~315 KB |
| `g1000-trainer/charts` | Opt-in FAA chart plates (KCDW/KTEB/KHPN) | ~1.97 MB |
| `g1000-trainer/terrain` | Opt-in terrain for synthetic vision (KCDW region) | ~1.12 MB |
| `g1000-trainer/global` | Classic-script build (`window.G1000Trainer`) | ~741 KB |

Bundled data covers roughly −80…−68.6° lon, 37.7…44.4° lat (FAA
CIFP/NASR + Natural Earth, public domain, static cycle — may be
stale). Outside that region use `/core` plus your own waypoints; the
PFD works anywhere.

## Quick start

```js
import { createG1000 } from "g1000-trainer";

const g = createG1000({ aircraft: "172S" });   // "182T" (default), "DA40", or your own config
g.mountPFD(document.getElementById("pfd"));    // creates a 1024×768 canvas
g.mountMFD(document.getElementById("mfd"));

g.setFlightPlan(
  [{ id: "KWITE", lat: 40.92, lon: -74.42 },
   { id: "HOSBE", lat: 40.85, lon: -74.40 },
   "KMMU"],                                    // known ids also work
  { activeLeg: 1 });

// You own the clock. Feed flight data and render each frame:
function frame(sample) {
  g.setState({
    lat: sample.lat, lon: sample.lon,
    alt: sample.altFt, hdg: sample.hdg, trk: sample.trk,
    pitch: sample.pitch, roll: sample.roll,
    ias: sample.iasKt, gs: sample.gsKt, vs: sample.vsFpm,
  });
  g.render();
}
```

Nothing runs on import or construction: no animation loop, no
keyboard listeners, no network fetches, no globals. Multiple
instances on one page are fully isolated. Call `g.destroy()` on
unmount (React/Vue/etc. cleanup) — it stops the optional loop and
removes canvases it created (a canvas you supplied is left in place);
the instance should not be reused afterwards.

Importing the package in Node or during SSR is safe; only mounting
and rendering need a DOM/canvas. TypeScript declarations ship with
the package (`index.d.ts`, `charts.d.ts`).

### React

```jsx
import { useEffect, useRef } from "react";
import { createG1000 } from "g1000-trainer";

export function G1000Panels({ sample }) {
  const pfdRef = useRef(null), mfdRef = useRef(null), gRef = useRef(null);

  useEffect(() => {
    const g = createG1000({ aircraft: "172S" });
    g.mountPFD(pfdRef.current);
    g.mountMFD(mfdRef.current);
    gRef.current = g;
    return () => g.destroy();
  }, []);

  useEffect(() => {           // host owns the clock
    const g = gRef.current;
    if (!g || !sample) return;
    g.setState(sample);
    g.render();
  }, [sample]);

  return (<div style={{ display: "flex", gap: 16 }}>
    <div ref={pfdRef} style={{ flex: 1 }} />
    <div ref={mfdRef} style={{ flex: 1 }} />
  </div>);
}
```

### Sizing

Each display is natively 1024×768 (4:3). The created canvas gets CSS
`width: 100%`, so size the container and the panel follows; keep the
container at a 4:3 aspect ratio to avoid distortion. Its backing
store follows the screen: 1024×768 times 1, 2 or 3, so lines stay
sharp on high-density displays. If you supply your own canvas, set
its `width`/`height` before mounting, to a whole multiple of
1024×768; the drawing scales to fit.

## API

- `createG1000(options?)` — `aircraft` (`"172S" | "182T" | "DA40"`, or a config
  of your own, see [Airplanes](#airplanes)), `charts`
  (the `/charts` module), `flightPlan`, `state`, `deriveTrack`, `font` (`"inconsolata"`,
  the default, `"noto"`, or [your own bitmap faces](#lettering)),
  `terrain` (the `/terrain` module).
- `mountPFD(el)` / `mountMFD(el)` — element (canvas created, CSS
  width 100%) or an existing canvas. Backing store defaults to
  1024×768; if you set a different backing size, rendering scales to
  fit. For small panels, keep the 1024×768 backing store and scale
  with CSS — the bitmap font is drawn at native pixel sizes.
- `render()` — draw both mounted displays once.
  `drawPFD(ctx)` / `drawMFD(ctx)` draw to a context you supply.
- `setState(patch)` — documented fields: `lat, lon, alt` (indicated
  ft), `altTrue` (defaults to `alt`), `hdg, trk, pitch, roll, slip`
  (deg, magnetic), `magvar` (variation, east positive; -13 until
  set), `ias, tas, gs` (kt), `vs` (ft/min), `hdgBug, altBug, crs`,
  `baro` (inHg), `windDir, windSpd, oat`, engine levers `throttle, prop, mixture` (0–1, full forward 1; prop selects governed RPM on constant-speed types, mixture 0 is idle cutoff), `cowlFlaps` (0–1, 182T), `paused`,
  `time` (s), `engine` (any of `rpm, man, ff, oilP, oilT, cht, egt,
  fuelL, fuelR, volts, essVolts, amps, sbyAmps, vac, engHrs, fuelUsed,
  galRem`; those left out keep their value). Unknown keys pass through
  to internal state.
- `setFlightPlan(legs, {activeLeg, directTo})` — legs are waypoint
  ids or `{id, lat, lon, name?, kind?, elev?, freq?}` objects.
  `addWaypoints(list)` registers more; `waypoint(id)` gives a copy of a
  known one, or null.
- `setAircraft(idOrConfig)` changes airplane; `aircraft(id)` gives a copy
  of an airplane's config.
- Controls, if your host builds its own bezel:
  `softkey("PFD"|"MFD", 0–11)`, `softkeyLabels(unit)` (12 labels,
  for rendering your own softkey row),
  `key("MENU"|"CLR"|"ENT"|"D→"|"FPL"|"PROC", unit?)`,
  `knob("HDG"|"ALT"|"CRS"|"BARO"|"FMS"|"RANGE"|"NAV"|"COM", delta, {outer, unit, radio})`,
  `afcs("FD"|"AP"|"YD"|"HDG"|"NAV"|"APR"|"BC"|"ALT"|"VS"|"FLC"|"VNV"|"UP"|"DN")`.
  `push(name, {unit})` pushes a knob (all but BARO; `stdBaro()` is 29.92).
  `swap("NAV"|"COM")` is the flip-flop, of the radio with the tuning box;
  `tuned("NAV"|"COM")` says which that is, for `knob`'s `radio`.
- Keyboard: `type(character)` (A–Z, 0–9, or `"BACK"`) goes to the open field,
  and `typing()` says whether there is one, for example to show an
  on-screen keyboard after Direct-To.
- Approaches: `approaches(airport)` lists them with their transitions and
  final approach fix; `loadApproach(airport, name, {transition, activate})`
  loads one, and activates it with `"approach"` or `"vectors"`.
- RANGE joystick: after `push("RANGE", {unit})`, `panning(unit)` is true and
  `pan(unit, dx, dy)` moves the pointer (or the inset map, or the chart),
  in display pixels, until RANGE is pushed again.
- `audio(key)` — GMA 1347 audio panel key by its panel label:
  `"COM1 MIC"`, `"COM2 MIC"` (transmitter + its receiver audio; the
  active COM frequency turns green), `COM1`/`COM2` (monitor a COM
  receiver), `PA` (passenger address, 182T only; deselects the COM
  transmitter), `SPKR`, `"MKR/MUTE"`, `"HI SENS"`, `DME`, `NAV1`,
  `ADF`, `NAV2`, `"MAN SQ"`, `PLAY` (step back through recorded COM
  audio; `"MKR/MUTE"` stops playback), `PILOT`/`COPLT` intercom
  isolation (both = CREW), `"DISPLAY BACKUP"` (manual reversionary
  mode, press again to return to normal). Returns false for the keys
  fitted but not used in Cessna Nav III aircraft — `"COM3 MIC"`,
  `COM3`, `"COM 1/2"`, `TEL`, `AUX` — and for `PA` on other
  airplanes; throws on an unknown label.
- `ga()` / `cws(held)` / `apDisc()` — the yoke/throttle AFCS
  switches. GA selects flight-director go-around (wings level, 7°
  pitch-up, ALTS armed), disconnects the autopilot, and activates
  the missed approach when an approach is loaded (CDI switches
  LOC→GPS). Hold CWS to hand-fly with the autopilot engaged (white
  CWS replaces AP); release re-engages, holding the new reference in
  PIT/ROL/ALT/VS/FLC and returning to the previous one in
  HDG/NAV/APR/BC/VPTH/GS/GP. AP DISC disconnects the autopilot
  and leaves the flight director on: AP flashes in yellow for 5 seconds,
  or until AP DISC is pressed again. When the autopilot goes off by
  itself, AP flashes in red until AP DISC acknowledges it.
- `fail(name, on=true)` / `setState({fail:{ahrs:true}})` — failure
  modes per Pilot's Guide App A: `ahrs, magnetometer, adc, oat, gia1,
  gia2, com1, com2, nav1, nav2, gs1, gs2, gps1, gps2, xpdr, gea, oilP,
  oilT, cht, egt, ff, rpm, man, fuelL, fuelR, vac, volts, amps,
  cht1–cht6, egt1–egt6 (per-cylinder probes), afcsPitch, afcsRoll,
  pfdDisplay, mfdDisplay`. Red-X invalid data with pointer/readout
  removed, the guide's message in the Alerts Window where it has one
  (`state.alerts`, whole: "HDG FAULT - AHRS1 magnetometer fault has
  occurred."), and the AFCS loss cascades: AP
  disconnects and cannot re-engage on AHRS/ADC/GIA1/GIA2/PFD-display/
  AFCS failure (FD also inoperative, annunciations blank, on AHRS/
  GIA1/PFD-display; ADC leaves the FD except ALT/VS/FLC, with no
  ALTS capture; heading loss reverts HDG to ROL; MFD-display loss
  keeps the AP engaged but it cannot be re-engaged), armed modes
  whose data has failed are disarmed, and display reversion on
  PFD/MFD display failure. `failures()` reads the current map.
  GPS is lost once neither GIA has a receiver that works (`gps1` or
  `gia1`, with `gps2` or `gia2`): LOI, NO GPS POSITION on the maps and
  dashes, or enroute dead reckoning, DR in yellow, for 20 minutes.
  A failure is not an annunciation: those come from the readings, below.
- `step(dtSeconds)` — advance the built-in flight model (demo/AP
  servo) instead of feeding external data.
- `start({sim})` / `stop()` — optional `requestAnimationFrame` loop.
  By default it also steps the built-in flight model; pass
  `start({ sim: false })` for a render-only loop while you feed
  `setState` yourself. Returns `false` if already running or rAF is
  unavailable.
- `registerCharts(chartsModule)` — enable chart plates (below).
  Returns the chart airport ids.
- `registerTerrain(terrainModule)` — enable synthetic vision (below).
  Returns `Promise<boolean>`.
- `fetchWeather({ server })` — opt-in live weather, returns
  `Promise<boolean>` (see Licensing). Until called, weather is
  labelled SAMPLE data. Call it again to refresh, every ten minutes
  or so. `server` is optional: see "Weather no page can read" below.
- `state` — the internal state object, as an escape hatch. The
  documented `setState` fields are the stable API; internal shape may
  change in minor releases.

`setState` patches are partial — fields you omit keep their previous
values, so a replay host can send only what changed. A fresh instance
starts airborne near KCDW (2,500 ft, 105 kt, heading north); set
`lat/lon/alt/hdg` (and usually `ias/gs/vs`) before the first
`render()` for a sensible first frame.

A host that replays a flight doesn't know everything the screens show.
What it sets to `null` is left out, rather than shown with a made-up
value: `hdgBug`, `altBug`, `iasBug`, `xpdr`, `afcs.vsRef`, any `engine`
field, and the frequencies in `nav` and `com` (`{a, s}`, active and
standby). `softkeys: false` leaves out the softkeys and the page icons.
This is for hosts that feed the state themselves: `step()` flies to the
bugs, so it needs them.

CDI/vertical deviation are computed from the active leg geometry and
your position, like the real unit. A host that replays a flight and
already knows them, from the airplane's data log for example, gives
them as `measured`; each field left out is still computed:

```js
g.setState({
  measured: {
    cdi: 0.2, // full scale at -1 and 1, + course to the right; null: no needle
    toFrom: "TO", // or "FROM", or "" for neither
    to: { dis: 4.1, brg: 223 }, // NM and degrees magnetic, to the active waypoint
    vertical: { kind: "GS", dev: -0.1 }, // GS, GP or V, + above the path; null: no scale
    fd: { pitchCmd: 2, rollCmd: -5 }, // command bars, with state.afcs.fd on
    clock: { zone: "UTC", hms: "17:42:01" }, // the PFD's time box
    iasTrend: -0.8, // knots per second
  },
  engine: { chts: [310, 325, 318, 301], egts: [1310, 1295, 1322, 1301] }, // each cylinder
});
```

### Lettering

`font` also takes your own bitmap faces, one for each height, so letters
you have the rights to can stay in your app:

```js
const faces = [
  // height 14, up to 16 rows; g: character -> [advance, ...rows from the top]
  { pix: 14, line: 16, g: { "0": [10, 0, 0, 120, 252, /* … */], "?": [10, /* … */] } },
  // …
];
createG1000({ font: faces });
```

A row is a number, its leftmost pixel the highest of `advance` bits. A
capital is `pix - 2` high under two empty rows. The nearest height is
drawn, never scaled. Each face needs `0` and `?`, which is drawn for a
character it lacks. `app/font-inconsolata.js` has the same form, with
the heights and advances the layout is made for.

### Charts (opt-in)

Chart plates are a separate, large entry point so they never weigh
down the main bundle:

```js
import * as charts from "g1000-trainer/charts";
g.registerCharts(charts);        // or pass { charts } to createG1000
```

### Synthetic vision (opt-in)

SYN VIS (PFD softkey) needs terrain, a separate entry point as well, and
WebGL 2. Without them the DA40 has SVT-lite (a flat ground plane with 1
arc-minute gridlines, flight path marker, horizon heading, the
destination's runway and airport signs; no Pathways), and the other
airplanes have no SYN VIS:

```js
import * as terrain from "g1000-trainer/terrain";
await g.registerTerrain(terrain);  // or pass { terrain } to createG1000
```

### Troubleshooting

- **Blank/black panel** — `render()` was never called after mounting
  (the host owns the clock), or the container has zero size.
- **Blurry text** — the canvas backing store was shrunk below
  1024×768; keep the native backing store and scale with CSS.
- **Empty MFD map** — you are outside the bundled data region
  (see entry points above); the PFD still works, and `/core` plus
  your own waypoints is the intended route there.
- **Wrong CDI** — deviation follows the active leg; check
  `activeLeg` and that leg coordinates are decimal degrees.

## Airplanes

What differs between airplanes is data, in `app/aircraft.js`: reference
speeds, airspeed ranges, engine gauges and what each engine page shows,
fuel, and the performance the built-in flight model flies with. To add
one, start from the closest and change it:

```js
const g = createG1000();
const mine = { ...g.aircraft("172S"), id: "172R" };
mine.speeds = { vr: 55, vx: 60, vy: 79, vglide: 65 };  // your handbook's; vglide null for a twin
mine.svt = false;                                      // no synthetic vision, even with terrain
g.setAircraft(mine);        // or createG1000({ aircraft: mine })
```

A new engine gauge is data too: its kind (`arc`, `bar`, `tank`, `columns`,
`row`, `numbers`, `title`, `line`; for two engines `slide` and `pair`; for a
Cirrus Perspective strip `upright` and `cylinders`), the field of `state.engine` it shows, its scale
and its colors. Then place it on a page:

```js
mine.gauges.tit = { kind: "bar", label: "TIT", value: "tit", ticks: 7,
  scale: [1000, 1800], bands: [[1000, 1675, "green"], [1675, 1800, "red"]] };
mine.eis.ENGINE.push(["tit", 541]);
// Two engines: any names, as long as setState({ engine }) gives them.
mine.gauges.load = { kind: "slide", label: "LOAD %", values: ["load1", "load2"],
  every: 20, scale: [0, 100], bands: [[0, 92, "green"], [92, 100, "yellow"]] };
g.setState({ engine: { load1: 52, load2: 51 } });
```

The Annunciation Window shows the airplane's own alerts, by the readings in
`state.engine`. The three built in have their handbooks'; a config without
`cas` annunciates nothing:

```js
mine.cas = [{ msg: "OIL PRESSURE", level: "WARNING", value: "oilP", below: 20, switch: true },
  { msg: "LOW FUEL L", level: "CAUTION", value: "fuelL", below: 5, for: 60 }];
```

An incomplete config throws a `TypeError` that names what is missing. The
trainer page starts with an airplane from its address: `?aircraft=172S`.

## Migrating from copy-pasted sources

If you previously vendored `app/*.js` and used the globals: replace
the script tags with the import, `S` with `g.state` (prefer
`g.setState`), `drawPFD(ctx)` with `g.drawPFD(ctx)`, and delete
`main.js`/`mobile.js` (trainer-page chrome). Your host loop replaces
the click-to-start/single-instance machinery.

## Licensing and data terms

Code MIT; bitmap fonts SIL OFL 1.1 (see `licenses/`); FAA and Natural
Earth data public domain. Weather defaults to labelled SAMPLE data.
`fetchWeather()` uses hosted free tiers (IEM/NOAA, Open-Meteo
CC BY 4.0) whose terms are non-commercial/educational —
check them before enabling live weather in a commercial product, and
keep the attributions in `NOTICE`.

## Nav data of your own

The bundled data is about 100 NM around Caldwell. `setNavData({ points,
procedures, airways, mora, localizers, obstacles, map, region, cycle })`
puts yours in its place, at any time: what you leave out stays. With
the `core` entry there is no bundled data at all.

- Points, procedures, airways and minimum altitudes are shaped as in
  `app/data-faa.js`, the map as in `app/data-map.js`.
- Give the points near the airplane, some 300 NM: all of them are gone
  through for every picture. `setNavSource({ point, starting, named })`
  answers for the rest, so a flight plan can cross the country and any
  identifier can be typed.
- Every place needs an `id` of its own. Where several share an
  identifier, one has the plain letters and the others end in one or
  more U+2060, which is never drawn. The duplicates window tells them
  apart.
- `localizers` are the FAA's own: `t` is the true course, `w` the
  course width in degrees, `thr` the threshold, `gs` the glide path
  angle and its height over the threshold. Without them, localizers are
  worked out from the approaches.
- `setState({ magvar })` follows the airplane: variation, east positive.

## Terrain of your own

`g1000-trainer/terrain` is about 100 NM around Caldwell. `setTerrain({
north, west, step, cols, rows, h, wet, shores, wide, runways, region })`
puts yours in its place: synthetic vision, the maps' topography and the
terrain alerts all use it. Call it again as the airplane flies on, and
`setTerrain(null)` while the first of it is on its way.

- `h` is an `Int16Array` of feet and `wet` a `Uint8Array`, 255 for water,
  row by row from the north west corner. Synthetic vision looks some 60 NM
  ahead. A device's WebGL limits a side, to 4,096 cells on some.
- `shores` are the water's outlines for the maps, `wide` a coarser grid
  for their far ranges, `runways` both ends of each runway by airport.
- Outside of it the unit says TER N/A.

## Weather no page can read

TFRs, AIREPs, icing and turbulence have public sources, but none that
a web page may read, so they are N/A unless the host serves them.
Give `fetchWeather` the address, `{ server: "/api/wx" }`, and it asks:

| Query | Answer |
|---|---|
| `product=tfr` | `{ at, areas: [{ id, type, floor, ceiling, poly }] }` |
| `product=airep` | `{ at, reports: [{ lat, lon, at, fl, aircraft, report }] }` |
| `product=icing&alt=9000` | `{ at, grid, runs }` |
| `product=turbulence&alt=21000` | `{ at, grid, runs }` |

- `at` is when the data was put together, in milliseconds. The age box
  counts from it.
- A TFR's `id` is its center and number ("ZKC 1/9945"), its `type` the
  words the unit shows. `floor` and `ceiling` are `{ ft, agl }`, with
  99999 for no limit, and `poly` is `[[lat, lon], ...]`. Send only
  those in effect: the unit shows no times.
- `fl` is feet, or null.
- `grid` is `{ west, north, dx, dy, w, h }` in degrees, its rows from
  the north. `runs` is `[value, how many, value, how many, ...]` over
  its cells: 0 nothing, 1 light, 2 moderate, 3 severe, 4 extreme, and
  8 more for large droplets. An altitude is asked for when it is
  chosen, and only the unit's own are.

A source that works: the FAA's TFR list, aviationweather.gov, and
NOAA's DAFS files on NOMADS.

## Versioning

SemVer. The documented API above is the contract; `state` internals
are not. Data-cycle refreshes are minor releases. Pin an exact
version if you ship a training product against specific behaviour.
See [CHANGELOG.md](../CHANGELOG.md).

## Support

Bugs, missing API surface (e.g. a direct CDI override), and data
requests: [GitHub issues](https://github.com/gdickinson/g1000-trainer/issues).
If you embed this in something public, a link back is appreciated
but not required (MIT).
