// Icing and turbulence at an altitude, from NOAA's Domestic Aviation Forecast System: every hour, 3 km, the contiguous U.S.
// Service Change Notice 25-80. Each field of a file is read by itself: its index says where it is, 0.1 to 1 MB of 30 or 160.
import { get } from "./get.js";
import { cellsOf, readField } from "./grib.js";

const BASE = "https://nomads.ncep.noaa.gov/pub/data/nccf/com/dafs/prod", HOUR = 3_600_000, two = (n) => String(n).padStart(2, "0");
/** What a map shows: cells of some 5 NM, each with the worst of the points in it. */
export const GRID = { west: -135, north: 53.4, dx: 0.1, dy: 0.08, w: 750, h: 410 };
/** Severity by name: 2 light, 3 moderate, 4 severe (table 4.228). Trace has no color on the unit, and extreme no name at NOAA. */
const ICE = [0, 0, 1, 2, 3];
/** From where turbulence is light, moderate, severe and extreme to a light airplane, in EDR: aviationweather.gov/gfa/help. */
const EDR = [0.13, 0.16, 0.36, 0.64];
/** Supercooled large droplets: a potential of 0 to 1. NOAA names no value from which it is a threat: this one is ours [I]. */
const SLD = 0.05;
export const ALTITUDES = { icing: Array.from({ length: 30 }, (_, i) => 1000 * (i + 1)), turbulence: Array.from({ length: 25 }, (_, i) => 1000 * (i + 21)) };

/** The lines of a file's index: what is where. */
export function fields(index) {
  const lines = index.trim().split("\n").map((l) => l.split(":"));
  return lines.map((l, i) => ({ from: +l[1], to: lines[i + 1] ? +lines[i + 1][1] - 1 : undefined, name: l[3], feet: Math.round(parseFloat(l[4]) * 3.28084) }));
}
/** The files to try for the hour nearest to now: the newest forecast first. Each is put out some 55 minutes past its hour. */
export function candidates(now, kind) {
  const valid = Math.round(now / HOUR), newest = Math.floor(now / HOUR);
  return Array.from({ length: 5 }, (_, i) => newest - i).filter((run) => valid > run).map((run) => {
    const d = new Date(run * HOUR), day = d.toISOString().slice(0, 10).replaceAll("-", ""), hh = two(d.getUTCHours());
    return `${BASE}/dafs.${day}/dafs.t${hh}z.${kind}.3km.conus.f${String(valid - run).padStart(3, "0")}.grib2`;
  });
}
/** Values in cells, each the highest that `level` gives to a point in it. */
export function gather(field, cells, level, grid = GRID) {
  const out = new Uint8Array(grid.w * grid.h);
  for (let i = 0; i < cells.length; i++) if (cells[i] >= 0) { const v = level(field.values[i]); if (v > out[cells[i]]) out[cells[i]] = v; }
  return out;
}
/** [value, how many, value, how many...] */
export function runs(cells) { const out = []; for (let i = 0; i < cells.length; ) { let j = i + 1; while (j < cells.length && cells[j] === cells[i]) j++; out.push(cells[i], j - i); i = j; } return out; }

export const icingLevel = (v) => ICE[v] ?? 0, sldLevel = (v) => (v > SLD ? 1 : 0), turbulenceLevel = (v) => { let n = 0; while (n < 4 && v >= EDR[n]) n++; return n; };

async function latest(kind) {
  let last;
  for (const url of candidates(Date.now(), kind)) {
    try { const r = await get(`${url}.idx`); return { url, at: Date.parse(r.headers.get("last-modified")) || Date.now(), index: fields(await r.text()) }; }
    catch (e) { last = e; if (e.status && e.status !== 404) throw e; }
  }
  throw last;
}
let cells; // the grid is the same for every field
export async function forecast(product, feet) {
  const ice = product === "icing", { url, at, index } = await latest(ice ? "ifi" : "gtg");
  const read = async (named) => {
    const f = index.find((x) => named.test(x.name) && Math.abs(x.feet - feet) < 60); if (!f) throw new Error(`no ${product} at ${feet} feet`);
    const field = readField(new Uint8Array(await (await get(url, f)).arrayBuffer())); cells ??= cellsOf(field, GRID); return field;
  };
  if (!ice) return { at, grid: GRID, runs: runs(gather(await read(/^EDPARM$/), cells, turbulenceLevel)) };
  const [severity, sld] = await Promise.all([read(/^ICESEV$|parm=37$/), read(/^SIPD$/)]), out = gather(severity, cells, icingLevel), drops = gather(sld, cells, sldLevel);
  for (let i = 0; i < out.length; i++) if (drops[i]) out[i] += 8; // large droplets, over whatever ice there is
  return { at, grid: GRID, runs: runs(out) };
}
