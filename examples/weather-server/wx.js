// The weather a web page can't read for itself: the sources don't allow it, or their files are too big for an iPad.
//   /api/wx?product=tfr | airep | icing&alt=9000 | turbulence&alt=21000
// A cache in front of it keeps an answer for everyone (s-maxage), so the sources are asked seldom.
import { airReports } from "./airep.js";
import { ALTITUDES, forecast } from "./dafs.js";
import { restrictions } from "./tfr.js";

const reply = (status, body, cache) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": cache } });
const keep = (seconds) => `public, max-age=60, s-maxage=${seconds}, stale-while-revalidate=${seconds}`;

export async function GET(request) {
  const q = new URL(request.url, "http://localhost").searchParams, product = q.get("product"), alt = Number(q.get("alt"));
  try {
    if (product === "tfr") return reply(200, await restrictions(), keep(600));
    if (product === "airep") return reply(200, await airReports(), keep(600));
    if (Object.hasOwn(ALTITUDES, product ?? "") && ALTITUDES[product].includes(alt)) return reply(200, await forecast(product, alt), keep(900));
    return reply(400, { error: "Ask for tfr, airep, icing or turbulence, the last two at an altitude the unit has." }, "no-store");
  } catch (e) { return reply(502, { error: e.message }, "no-store"); }
}
