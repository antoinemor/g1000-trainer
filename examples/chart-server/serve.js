// The server by itself: node serve.js [port]
import { createServer } from "node:http";
import { GET } from "./charts.js";

const port = Number(process.argv[2]) || 8788;
createServer(async (req, res) => {
  const r = await GET(new Request("http://localhost/" + req.url.replace(/^[^?]*/, "")));
  res.writeHead(r.status, { ...Object.fromEntries(r.headers), "access-control-allow-origin": "*" }).end(Buffer.from(await r.arrayBuffer()));
}).listen(port, () => console.log(`http://localhost:${port}/?cycle=2613&file=00890IL19.PDF`));
