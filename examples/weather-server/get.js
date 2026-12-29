// Every request to a weather source goes through here: with a time limit, and without anything about who is asking.
export async function get(url, { from, to, ms = 15_000 } = {}) {
  const headers = { "user-agent": "g1000-trainer-weather/1.0", ...(from === undefined ? {} : { range: `bytes=${from}-${to ?? ""}` }) };
  const r = await fetch(url, { headers, signal: AbortSignal.timeout(ms) });
  if (!r.ok) throw Object.assign(new Error(`${new URL(url).host} answered ${r.status}`), { status: r.status });
  return r;
}
