// The page's side: what registerCharts() takes, each chart fetched and drawn when it is first looked at.
//   g.registerCharts(await openCharts({ server: "/api/charts", draw: withPdfjs(pdfjsLib) }));
const KEEP = 4, AGAIN = 5000; // charts kept drawn, they are big; and milliseconds until a failed one is asked for again

/** draw(url) gives a canvas or an image. changed: called when a chart is there, for a page that doesn't draw all the time. */
export async function openCharts({ server, draw, changed = () => {}, now = () => performance.now() }) {
  const r = await fetch(server); if (!r.ok) throw new Error(`charts: ${r.status}`);
  const { CHARTS, CHART_META } = await r.json(), kept = new Map(), failed = new Map(), busy = new Set();
  function load(pdf) {
    busy.add(pdf);
    draw(`${server}?cycle=${CHART_META.cycle}&file=${pdf}`).then(
      c => { failed.delete(pdf); kept.set(pdf, c); if (kept.size > KEEP) kept.delete(kept.keys().next().value); },
      () => { failed.set(pdf, now()); }).finally(() => { busy.delete(pdf); changed(); });
  }
  return {
    CHARTS, CHART_META,
    image(pdf) { // asked each time the chart is drawn
      const c = kept.get(pdf); if (c) { kept.delete(pdf); kept.set(pdf, c); return c; } // the last looked at goes last
      const at = failed.get(pdf); if (!busy.has(pdf) && (at === undefined || now() - at > AGAIN)) load(pdf);
      return at === undefined ? null : false; // on its way, or can't be had
    },
  };
}

/** With PDF.js (npm pdfjs-dist, Apache 2.0), its worker set up by the page. */
export const withPdfjs = (pdfjs, long = 2600) => async url => {
  const r = await fetch(url); if (!r.ok) throw new Error(`chart: ${r.status}`);
  const task = pdfjs.getDocument({ data: await r.arrayBuffer() });
  try {
    const page = await (await task.promise).getPage(1), one = page.getViewport({ scale: 1 }), viewport = page.getViewport({ scale: long / Math.max(one.width, one.height) });
    const canvas = document.createElement("canvas"); canvas.width = Math.round(viewport.width); canvas.height = Math.round(viewport.height);
    await page.render({ canvas, viewport, background: "#FFFFFF" }).promise; return canvas;
  } finally { task.destroy(); }
};
