// Temporary flight restrictions, from the FAA's own list and the record of each one: areas, altitudes, and times in UTC.
// Only what is in effect is sent: the unit shows no times.
import { get } from "./get.js";

const SITE = "https://tfr.faa.gov", NO_LIMIT = 99_999;
const all = (xml, tag) => [...xml.matchAll(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`, "g"))].map((m) => m[1]), one = (xml, tag) => all(xml, tag)[0]?.trim() || null;
const time = (s) => (s ? Date.parse(`${s}Z`) || null : null);
/** "39.13224382N", "084.66783333W" */
const degrees = (s) => { const v = parseFloat(s); return /[SW]$/.test(s) ? -v : v; };
/** Feet, and whether they are above the ground: "HEI" is, "ALT" is above the sea. A flight level of 999 is no limit. */
function height(area, end) {
  const v = Number(one(area, `valDistVer${end}`)), level = one(area, `uomDistVer${end}`) === "FL";
  return { ft: level ? (v >= 999 ? NO_LIMIT : v * 100) : v, agl: !level && one(area, `codeDistVer${end}`) === "HEI" };
}
/** "UAS PUBLIC GATHERING": as the unit writes it, "UAS Public Gathering". */
const words = (s) => s.toLowerCase().replace(/[a-z]+/g, (w) => (/^(vip|uas)$/.test(w) ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1)));

/** One record's areas that are in effect. A record without an area is a notice, not a place on a map. */
export function areas(xml, now, type = "") {
  const head = xml.split("<TfrNot>")[0], whole = { from: time(one(head, "dateEffective")), to: time(one(head, "dateExpire")) }, id = `${one(head, "codeFacility") ?? ""} ${one(head, "dateIndexYear")?.slice(-1)}/${one(head, "noSeqNo")}`.trim();
  return all(xml, "TFRAreaGroup").flatMap((area) => {
    const ring = one(area, "abdMergedArea"); if (!ring) return [];
    const poly = all(ring, "Avx").map((p) => [degrees(one(p, "geoLat") ?? ""), degrees(one(p, "geoLong") ?? "")]).filter((p) => p.every(Number.isFinite)).map((p) => p.map((v) => +v.toFixed(4)));
    if (poly.length < 3) return [];
    const times = all(area, "ScheduleGroup").map((s) => ({ from: time(one(s, "dateEffective")), to: time(one(s, "dateExpire")) }));
    if (!(times.length ? times : [whole]).some((t) => (t.from ?? 0) <= now && now < (t.to ?? Infinity))) return [];
    return [{ id, type: words(type), floor: height(area, "Lower"), ceiling: height(area, "Upper"), poly }];
  });
}

const kept = new Map(); // a record that hasn't changed isn't asked for again
export async function restrictions(now = Date.now()) {
  const list = await (await get(`${SITE}/tfrapi/getTfrList`)).json(); if (!Array.isArray(list) || !list.length) throw new Error("no list of TFRs");
  const key = (t) => `${t.notam_id} ${t.mod_abs_time}`, now_ = new Set(list.map(key)); for (const k of kept.keys()) if (!now_.has(k)) kept.delete(k);
  const wait = list.filter((t) => !kept.has(key(t))); let missing = 0;
  await Promise.all(Array.from({ length: 8 }, async () => {
    for (let t; (t = wait.shift()); ) try { kept.set(key(t), (await (await get(`${SITE}/download/detail_${t.notam_id.replace("/", "_")}.xml`)).text())); } catch { missing++; }
  }));
  if (missing > list.length / 10) throw new Error(`${missing} of ${list.length} TFRs could not be read`); // better none than most
  return { at: now, missing, areas: list.flatMap((t) => (kept.has(key(t)) ? areas(kept.get(key(t)), now, t.type) : [])) };
}
