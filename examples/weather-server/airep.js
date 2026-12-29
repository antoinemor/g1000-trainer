// Air reports: what airliners report by data link, from the Aviation Weather Center. PIREPs have a source a page can read.
import { get } from "./get.js";

const URL_ = "https://aviationweather.gov/api/data/pirep?format=json&age=1.5&bbox=10,-180,72,-40";
export function reports(list, now) {
  return list.filter((r) => r.pirepType === "AIREP" && Number.isFinite(r.lat) && Number.isFinite(r.lon) && r.obsTime * 1000 <= now + 300_000)
    .map((r) => ({ lat: r.lat, lon: r.lon, at: r.obsTime * 1000, fl: Number.isFinite(r.fltLvl) ? r.fltLvl * 100 : null, aircraft: r.acType ?? "", report: (r.rawOb ?? "").trim() }))
    .sort((a, b) => b.at - a.at);
}
export async function airReports(now = Date.now()) {
  const r = await get(URL_), text = r.status === 204 ? "[]" : await r.text(); // 204: none
  return { at: now, reports: reports(JSON.parse(text || "[]"), now) };
}
