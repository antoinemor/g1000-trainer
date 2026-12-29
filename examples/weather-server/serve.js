// The server by itself: node serve.js [port]
import { createServer } from "node:http";
import { GET } from "./wx.js";

const port = Number(process.argv[2]) || 8787;
createServer(async (req, res) => {
  const r = await GET(new Request("http://localhost/" + req.url.replace(/^[^?]*/, "")));
  res.writeHead(r.status, { ...Object.fromEntries(r.headers), "access-control-allow-origin": "*" }).end(await r.text());
}).listen(port, () => console.log(`http://localhost:${port}/?product=tfr`));
