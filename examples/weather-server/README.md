# A weather server for the trainer

TFRs, AIREPs, icing and turbulence have free public sources, without a key, but no web page may read them, so the trainer
shows them as N/A. This small server reads them and answers what `fetchWeather({ server })` asks (docs/embedding.md). No
dependencies; Node 22 or newer.

| Product | Source |
|---|---|
| TFRs | tfr.faa.gov, the FAA's list and records. No published terms: it can change without notice |
| AIREPs | aviationweather.gov |
| Icing, turbulence | NOAA's DAFS on nomads.ncep.noaa.gov, one altitude of a GRIB2 file at a time |

- On Vercel or Netlify: put the folder in the functions directory; `wx.js` exports `GET(request)`.
- Anywhere else: `node serve.js [port]`, then `g.fetchWeather({ server: "http://localhost:8787/" })`.

Keep a cache in front of it, as `cache-control` asks: NOMADS limits how often one address may ask. Training only, not for
navigation.
