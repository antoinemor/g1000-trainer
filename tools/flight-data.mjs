// The FAA data of the flights in tests/flights/procedures.mjs, taken out of the US dataset:
//   python3 tools/fetch_faa_data.py --us --cycle 2026-12-24 --dtpp-cycle 2613 --cache /tmp/faa --out-json us-nav.json
//   node tools/flight-data.mjs us-nav.json        -> tests/flights/faa.json
// It stays as it is from cycle to cycle: the tests are about the simulator, and a procedure they fly may be gone.
import fs from "fs";
import { DEPARTURES, ARRIVALS, APPROACHES, MORE } from "../tests/flights/procedures.mjs";
const U = JSON.parse(fs.readFileSync(process.argv[2], "utf8")), byId = new Map(U.points.map(p => [p.id, p])), procedures = {}, ids = new Set([...MORE.airports, ...MORE.points]), missing = [];
for (const [kind, list] of [["DEP", DEPARTURES], ["ARR", [...ARRIVALS, ...MORE.arrivals]], ["APR", APPROACHES]]) for (const [apt, cifp] of list) {
  const p = U.procedures[apt]?.[kind].find(q => q.cifp === cifp); if (!p) { missing.push(apt + " " + cifp); continue; }
  const e = procedures[apt] ??= { APR: [], ARR: [], DEP: [] }; if (!e[kind].includes(p)) e[kind].push(p); ids.add(apt);
  const tokens = [p.legs, p.missed, p.arcs?.flatMap(a => a.slice(0, 2)), p.over, ...Object.values(p.rwys || {}), ...Object.values(p.transLegs || {}), ...(Array.isArray(p.more) ? [p.more] : p.more ? [p.more.legs, ...Object.values(p.more.rwys), ...Object.values(p.more.transLegs)] : [])];
  for (const t of tokens.flatMap(x => x || [])) { const id = t[0] === "~" ? t.split(" ").at(-1) : t; if (byId.has(id)) ids.add(id); }
  for (const h of [p.hold, ...p.holds || []]) if (h) ids.add(h.fix);
}
if (missing.length) { console.error("not in the dataset: " + missing.join(", ")); process.exit(1); }
const points = [...ids].filter(id => byId.has(id)).sort().map(id => byId.get(id)), freqs = new Set(Object.values(procedures).flatMap(e => e.APR).map(p => +p.freq).filter(Boolean));
const near = l => points.some(p => p.kind === "APT" && Math.hypot(p.lat - l.lat, (p.lon - l.lon) * Math.cos(p.lat * Math.PI / 180)) < 1);
const out = { cycle: U.meta.cycle, points, procedures, localizers: U.localizers.filter(l => freqs.has(l.freq) && near(l)) };
const line = (k, v) => JSON.stringify(k) + ":" + (Array.isArray(v) ? "[\n" + v.map(x => JSON.stringify(x)).join(",\n") + "\n]" : typeof v === "object" ? "{\n" + Object.entries(v).map(([a, b]) => JSON.stringify(a) + ":" + JSON.stringify(b)).join(",\n") + "\n}" : JSON.stringify(v));
fs.writeFileSync(new URL("../tests/flights/faa.json", import.meta.url), "{" + Object.entries(out).map(([k, v]) => line(k, v)).join(",\n") + "}\n");
console.log(points.length + " points, " + Object.keys(procedures).length + " airports, " + out.localizers.length + " localizers, " + Math.round(fs.statSync(new URL("../tests/flights/faa.json", import.meta.url)).size / 1024) + " KB");
