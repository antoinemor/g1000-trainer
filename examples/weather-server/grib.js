// One field of a GRIB2 file, as NOAA's aviation forecasts are packed: a Lambert grid, a bitmap or none, and complex
// packing with spatial differencing (template 5.3 of the WMO's Manual on Codes, volume I.2).

/** Reads whole numbers of up to 32 bits, one after another. */
function reader(bytes, at) {
  let bit = at * 8;
  return {
    next(n) {
      let v = 0;
      while (n > 0) { const left = 8 - (bit & 7), take = Math.min(left, n); v = v * 2 ** take + ((bytes[bit >> 3] >> (left - take)) & ((1 << take) - 1)); bit += take; n -= take; }
      return v;
    },
    align() { bit = (bit + 7) & ~7; },
  };
}
/** The highest bit is the sign. */
const signed = (v, bytes) => { const top = 2 ** (8 * bytes - 1); return v >= top ? top - v : v; };

/** { nx, ny, lat1, lon1, dx, dy, latin, lov, values }: values go east, then north. NaN where there are none. */
export function readField(bytes) {
  const d = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), S = {};
  if (d.getUint32(0) !== 0x47524942 || bytes[7] !== 2) throw new Error("not GRIB2");
  for (let i = 16; d.getUint32(i) !== 0x37373737; ) { S[bytes[i + 4]] = i; const n = d.getUint32(i); if (n < 5) throw new Error("a broken GRIB2 section"); i += n; }
  const g = S[3], p = S[5], int = (at) => signed(d.getUint32(at), 4);
  if (d.getUint16(g + 12) !== 30 || bytes[g + 64] !== 64) throw new Error("not the grid expected");
  if (d.getUint16(p + 9) !== 3 || bytes[p + 22] !== 0) throw new Error("not the packing expected");
  const nx = d.getUint32(g + 30), ny = d.getUint32(g + 34), count = d.getUint32(p + 5);
  const R = d.getFloat32(p + 11), E = signed(d.getUint16(p + 15), 2), D = signed(d.getUint16(p + 17), 2), bits = bytes[p + 19];
  const groups = d.getUint32(p + 31), width0 = bytes[p + 35], widthBits = bytes[p + 36], length0 = d.getUint32(p + 37), step = bytes[p + 41], last = d.getUint32(p + 42), lengthBits = bytes[p + 46], order = bytes[p + 47], octets = bytes[p + 48];

  const r = reader(bytes, S[7] + 5), first = Array.from({ length: order }, () => signed(r.next(8 * octets), octets)), least = signed(r.next(8 * octets), octets);
  const list = (n, f) => { const a = new Int32Array(n); for (let i = 0; i < n; i++) a[i] = f(i); r.align(); return a; };
  const refs = list(groups, () => r.next(bits)), widths = list(groups, () => width0 + r.next(widthBits)), lengths = list(groups, () => length0 + step * r.next(lengthBits));
  lengths[groups - 1] = last;
  const x = new Float64Array(count); let n = 0;
  for (let i = 0; i < groups; i++) for (let k = 0; k < lengths[i]; k++) x[n++] = refs[i] + (widths[i] ? r.next(widths[i]) : 0);
  if (n !== count) throw new Error("a field of the wrong length");
  for (let i = 0; i < order; i++) x[i] = first[i];
  if (order === 1) for (let i = 1; i < n; i++) x[i] += least + x[i - 1];
  else for (let i = 2; i < n; i++) x[i] += least + 2 * x[i - 1] - x[i - 2];

  const m = S[6], all = bytes[m + 5] === 255, values = new Float64Array(nx * ny).fill(NaN), scale = 2 ** E, ten = 10 ** D; // divided last: 0.13 is then 0.13, not a hair less
  if (!all && bytes[m + 5] !== 0) throw new Error("not the bitmap expected");
  for (let i = 0, k = 0; i < values.length; i++) if (all || (bytes[m + 6 + (i >> 3)] >> (7 - (i & 7))) & 1) values[i] = (R + x[k++] * scale) / ten;
  return { nx, ny, lat1: int(g + 38) / 1e6, lon1: int(g + 42) / 1e6, lov: int(g + 51) / 1e6, dx: d.getUint32(g + 55) / 1e3, dy: d.getUint32(g + 59) / 1e3, latin: int(g + 65) / 1e6, values };
}

const RAD = Math.PI / 180, EARTH = 6371229;
/** Which cell of a latitude and longitude grid each point of a field is in: -1 for none. */
export function cellsOf(f, grid) {
  const n = Math.sin(f.latin * RAD), t = (lat) => Math.tan((45 + lat / 2) * RAD), F = (Math.cos(f.latin * RAD) * t(f.latin) ** n) / n;
  const r1 = (EARTH * F) / t(f.lat1) ** n, a1 = n * (((f.lon1 - f.lov + 540) % 360) - 180) * RAD, x1 = r1 * Math.sin(a1), y1 = -r1 * Math.cos(a1); // from the pole
  const out = new Int32Array(f.nx * f.ny);
  for (let j = 0, i = 0; j < f.ny; j++) for (let k = 0; k < f.nx; k++, i++) {
    const x = x1 + k * f.dx, y = y1 + j * f.dy, lat = 2 * Math.atan(((EARTH * F) / Math.hypot(x, y)) ** (1 / n)) / RAD - 90, lon = Math.atan2(x, -y) / n / RAD + f.lov - 360;
    const u = Math.floor((lon - grid.west) / grid.dx), v = Math.floor((grid.north - lat) / grid.dy);
    out[i] = u >= 0 && u < grid.w && v >= 0 && v < grid.h ? v * grid.w + u : -1;
  }
  return out;
}
