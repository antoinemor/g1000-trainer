# A chart server for the trainer

The FAA publishes every terminal chart as a PDF of its own, free and without a key, but no web page may read them. This
small server passes them on, and `browser.js` gives `registerCharts()` one at a time, when it is looked at
(docs/embedding.md). The server has no dependencies; Node 22 or newer.

| Asked for | Answer | Source |
|---|---|---|
| nothing | the charts of every airport, by name and file: about 18,000 | nfdc.faa.gov, the d-TPP index, a new one every 28 days |
| `cycle=2613&file=00890IL19.PDF` | that chart, a PDF | aeronav.faa.gov |

- On Vercel or Netlify: put `charts.js` in the functions directory; it exports `GET(request)`.
- Anywhere else: `node serve.js [port]`.

In the page, with [PDF.js](https://mozilla.github.io/pdf.js/) (`npm install pdfjs-dist`) to draw them:

```js
import * as pdfjs from "pdfjs-dist";
import { openCharts, withPdfjs } from "./browser.js";
pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs"; // from pdfjs-dist/build

g.registerCharts(await openCharts({ server: "http://localhost:8788/", draw: withPdfjs(pdfjs) }));
```

SHW CHRT, INFO-1, DP, STAR and APR then have the FAA's charts at any airport. A chart is blank while it is on its way.
Without a connection the unit says UNABLE TO DISPLAY CHART, and the chart is asked for again every five seconds.

Keep a cache in front of the server, as `cache-control` asks. Second pages are charts of their own ("CONT.1"). Training
only, not for navigation.
