// Screenshot contrast gate: every docs/**/*.png must be a real, full-contrast
// capture — not dimmed by a click-to-start overlay, not blank. Pure Node PNG
// decode (zlib inflate + unfilter), no dependencies.
// Gate: max channel >= 200, mean luminance in [2, 250], stddev >= 5.
import fs from "fs";
import path from "path";
import zlib from "zlib";

const root = process.argv[2] || "docs";
const files = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.toLowerCase().endsWith(".png")) files.push(p);
  }
})(root);

function decodePng(buf) {
  if (buf.readUInt32BE(0) !== 0x89504e47) throw new Error("not a PNG");
  let off = 8, w, h, depth, color, interlace;
  const idat = [];
  while (off < buf.length) {
    const len = buf.readUInt32BE(off), type = buf.toString("ascii", off + 4, off + 8);
    const data = buf.subarray(off + 8, off + 8 + len);
    if (type === "IHDR") { w = data.readUInt32BE(0); h = data.readUInt32BE(4); depth = data[8]; color = data[9]; interlace = data[12]; }
    else if (type === "IDAT") idat.push(data);
    else if (type === "IEND") break;
    off += 12 + len;
  }
  if (interlace) throw new Error("interlaced PNG unsupported");
  const ch = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[color];
  if (!ch || depth !== 8) throw new Error(`unsupported PNG depth=${depth} color=${color}`);
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const stride = w * ch, out = Buffer.alloc(stride * h);
  let p = 0;
  for (let y = 0; y < h; y++) {
    const filter = raw[p++];
    const row = raw.subarray(p, p + stride); p += stride;
    const prev = y ? out.subarray((y - 1) * stride, y * stride) : null;
    const cur = out.subarray(y * stride, (y + 1) * stride);
    for (let i = 0; i < stride; i++) {
      const a = i >= ch ? cur[i - ch] : 0, b = prev ? prev[i] : 0, c = prev && i >= ch ? prev[i - ch] : 0;
      let v = row[i];
      if (filter === 1) v += a;
      else if (filter === 2) v += b;
      else if (filter === 3) v += (a + b) >> 1;
      else if (filter === 4) {
        const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c);
        v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      } else if (filter !== 0) throw new Error("bad PNG filter " + filter);
      cur[i] = v & 255;
    }
  }
  return { w, h, ch, data: out };
}

let bad = 0;
for (const f of files.sort()) {
  try {
    const { w, h, ch, data } = decodePng(fs.readFileSync(f));
    let max = 0, sum = 0, sum2 = 0, n = 0;
    const step = Math.max(1, Math.floor((w * h) / 200000)) * ch;
    for (let i = 0; i + 2 < data.length; i += step) {
      const lum = ch >= 3 ? 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2] : data[i];
      if (ch >= 3) max = Math.max(max, data[i], data[i + 1], data[i + 2]); else max = Math.max(max, data[i]);
      sum += lum; sum2 += lum * lum; n++;
    }
    const mean = sum / n, sd = Math.sqrt(Math.max(0, sum2 / n - mean * mean));
    const ok = max >= 200 && mean >= 2 && mean <= 250 && sd >= 5 && w >= 100 && h >= 50;
    if (!ok) { bad++; console.log(`FAIL ${f} ${w}x${h} max=${max} mean=${mean.toFixed(1)} sd=${sd.toFixed(1)}`); }
  } catch (e) { bad++; console.log(`FAIL ${f}: ${e.message}`); }
}
console.log(`screenshots: ${files.length} checked, ${bad} failed`);
if (bad || !files.length) process.exit(1);
