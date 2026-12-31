// The FAA's terminal charts (d-TPP), which it doesn't let a web page read itself.
//   /api/charts                                  every airport's list: { CHARTS, CHART_META }, as registerCharts() takes it
//   /api/charts?cycle=2613&file=00890IL19.PDF    one chart, as the PDF it is published in
// Nothing else can be asked of it. A cache in front of it keeps an answer for everyone (s-maxage).
const TAB = { APD: "INFO", DP: "DP", ODP: "DP", STR: "STAR", IAP: "APR" }; // the unit's four lists: not the minimums and hot spots

const no = (status, error) => new Response(JSON.stringify({ error }), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
async function get(url) {
  const r = await fetch(url, { headers: { "user-agent": "g1000-trainer-charts/1.0" }, signal: AbortSignal.timeout(25_000) });
  if (!r.ok) throw Object.assign(new Error(`${new URL(url).host} answered ${r.status}`), { status: r.status });
  return r;
}

/** The FAA's index as the unit's lists, by airport. */
export function lists(xml) {
  const words = s => s.replace(/&(amp|lt|gt|quot|apos);/g, (_, k) => ({ amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" })[k]).trim();
  const attribute = (s, k) => (new RegExp(`\\b${k}="([^"]*)"`).exec(s) || [])[1] || "", field = (s, k) => words((new RegExp(`<${k}>([^<]*)</${k}>`).exec(s) || [])[1] || "");
  const top = (/<digital_tpp\b[^>]*>/.exec(xml) || [""])[0], CHARTS = {};
  for (const [, airport, records] of xml.matchAll(/<airport_name\b([^>]*)>([\s\S]*?)<\/airport_name>/g)) {
    const l = [...records.matchAll(/<record>([\s\S]*?)<\/record>/g)].map(([, r]) => ({ tab: TAB[field(r, "chart_code")], name: field(r, "chart_name"), pdf: field(r, "pdf_name") })).filter(c => c.tab && c.name && FILE.test(c.pdf) && !/DELETED/.test(c.pdf));
    if (l.length) CHARTS[attribute(airport, "icao_ident") || attribute(airport, "apt_ident")] = l;
  }
  return { CHARTS, CHART_META: { cycle: attribute(top, "cycle"), effective: `${attribute(top, "from_edate")} to ${attribute(top, "to_edate")}` } };
}
const FILE = /^[A-Z0-9_-]{1,60}\.PDF$/;

export async function GET(request) {
  const q = new URL(request.url, "http://localhost").searchParams, cycle = q.get("cycle"), file = q.get("file");
  try {
    if (cycle === null && file === null) {
      const l = lists(await (await get("https://nfdc.faa.gov/webContent/dtpp/current.xml")).text());
      return new Response(JSON.stringify(l), { headers: { "content-type": "application/json", "cache-control": "public, max-age=3600, s-maxage=21600" } });
    }
    if (!/^\d{4}$/.test(cycle || "") || !FILE.test(file || "")) return no(400, "Ask for a cycle, like 2613, and a chart's file, like 00890IL19.PDF; or for nothing, for the lists.");
    const r = await get(`https://aeronav.faa.gov/d-tpp/${cycle}/${file}`);
    if (!/pdf/i.test(r.headers.get("content-type") || "")) return no(502, "The answer wasn't a chart.");
    return new Response(r.body, { headers: { "content-type": "application/pdf", "cache-control": "public, max-age=2592000, s-maxage=2592000, immutable" } }); // within a cycle a file stays
  } catch (e) { return e.status === 404 ? no(404, "There is no such chart.") : no(502, e.message); }
}
