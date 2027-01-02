'use strict';
// ---------- small helpers ----------
let seed = 11;
const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const rr = (a, b) => a + rnd() * (b - a);
const white = m => { m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(m.count * 3).fill(1), 3); return m; }; // instanced things that share a material must all carry a colour
const skip = n => { seed = (seed + Math.imul(0x6D2B79F5, n)) | 0; }; // keeps the layout of the site the same when a texture uses more or fewer random numbers
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const lerp = (a, b, t) => a + (b - a) * t;
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const bell = (x, c, w) => Math.exp(-(((x - c) / w) ** 2));
const TAU = Math.PI * 2, RAD = Math.PI / 180;
const adist = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const hash = (i, j, k) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(k, 1274126177) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const noise = (x, y, z = 0) => {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let u = x - i, v = y - j, w = z - k;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
  return lerp(lerp(lerp(hash(i, j, k), hash(i + 1, j, k), u), lerp(hash(i, j + 1, k), hash(i + 1, j + 1, k), u), v),
    lerp(lerp(hash(i, j, k + 1), hash(i + 1, j, k + 1), u), lerp(hash(i, j + 1, k + 1), hash(i + 1, j + 1, k + 1), u), v), w);
};
const fbm = (x, y, z = 0, o = 4) => { let s = 0, a = .5, t = 0; for (let i = 0; i < o; i++) { s += a * noise(x, y, z); t += a; a *= .5; x = x * 2.03 + 7; y = y * 2.03 + 3; z = z * 2.03 + 1; } return s / t; };
const inside = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
const segDist = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t); };
const lineDist = (l, x, y, close) => { let m = 1e9; for (let i = 0; i < l.length - (close ? 0 : 1); i++) m = Math.min(m, segDist(x, y, l[i], l[(i + 1) % l.length])); return m; };
const bbox = p => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); } return [a, b, c, d]; };
const area = p => { let s = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) s += p[j][0] * p[i][1] - p[i][0] * p[j][1]; return s / 2; };
const ccw = p => area(p) < 0 ? p.slice().reverse() : p;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// Three levels of detail. low: phones on the web. mid: the same shapes with the full-size pictures. high: everything, as on a computer.
// A choice made by the visitor wins. If the page dies while loading, the next start goes one level down.
const KEEP = (() => { try { localStorage.setItem('sigiri-t', '1'); return localStorage; } catch { return null; } })(), APK = location.hostname === 'appassets.androidplatform.net', LV = ['low', 'mid', 'high'];
const QL = (() => {
  const small = Math.min(innerWidth, innerHeight) < 600 || (navigator.hardwareConcurrency || 8) <= 4, died = LV.indexOf(KEEP?.getItem('sigiri-try')); let q = KEEP?.getItem('sigiri-q');
  if (!LV.includes(q)) {
    q = small ? 'low' : matchMedia('(pointer:coarse)').matches ? 'mid' : 'high'; // coarse: a tablet
    if (APK) { // in the app the files are already on the phone, so only its memory and graphics chip decide
      let n = ''; try { const g = document.createElement('canvas').getContext('webgl2'), e = g.getExtension('WEBGL_debug_renderer_info'); n = g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER); g.getExtension('WEBGL_lose_context')?.loseContext(); } catch { }
      const m = navigator.deviceMemory || 4; q = m >= 8 && /Adreno.*\b(7[3-9]|8\d)\d\b|Immortalis|Mali-G(71[05]|72\d|61[05])|Xclipse|GeForce|Radeon/i.test(n) ? 'high' : m >= 4 ? 'mid' : 'low';
    }
  }
  if (died >= 0) q = LV[Math.min(LV.indexOf(q), Math.max(0, died - 1))]; if (died > 0) KEEP.setItem('sigiri-q', q); return q;
})(), LOW = QL !== 'high', FINE = QL !== 'low';
const CALM = matchMedia('(prefers-reduced-motion:reduce)').matches;

// ---------- the rock ----------
const RC = [0, -38];
const RIM = [[-28, 59], [-8, 60], [20, 50], [46, 40], [50, 10], [48, -28], [36, -74], [24, -116], [9, -131], [-20, -133], [-40, -119], [-47, -74], [-52, -28], [-49, 0], [-42, 27], [-37, 50]];
const RT = (() => {
  const n = 720, r = [];
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU, dx = Math.cos(a), dy = Math.sin(a); let best = 0;
    for (let k = 0; k < RIM.length; k++) {
      const p = RIM[k], q = RIM[(k + 1) % RIM.length], ex = q[0] - p[0], ey = q[1] - p[1], fx = p[0] - RC[0], fy = p[1] - RC[1], det = dx * ey - dy * ex;
      if (Math.abs(det) < 1e-9) continue; const t = (fx * ey - fy * ex) / det, s = (fx * dy - fy * dx) / det; if (t > 0 && s >= 0 && s <= 1) best = Math.max(best, t);
    } r.push(best);
  }
  return r.map((_, i) => { let s = 0; for (let k = -10; k <= 10; k++) s += r[(i + k + n) % n]; return s / 21; });
})();
const rimR = a => { let t = ((a % TAU) + TAU) % TAU / TAU * 720; const i = Math.floor(t); t -= i; return lerp(RT[i % 720], RT[(i + 1) % 720], t); };
const inPoly = (t, x, n) => { let c = false; for (let i = 2, j = t.length - 2; i < t.length; j = i, i += 2) if ((t[i + 1] > n) !== (t[j + 1] > n) && x < (t[j] - t[i]) * (n - t[i + 1]) / (t[j + 1] - t[i + 1]) + t[i]) c = !c; return c; };
const ang = (x, n) => Math.atan2(n - RC[1], x - RC[0]);
const RG = (() => { const b = atob(RK.g), o = new Float32Array(3720); for (let i = 0; i < 3720; i++) o[i] = (b.charCodeAt(i * 2) | b.charCodeAt(i * 2 + 1) << 8) / 200; return o; })();
const cr = (a, b, c, d, t) => b + .5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
const deg360 = a => ((a / RAD) % 360 + 360) % 360;
const rimH = a => { const d = deg360(a), t = RK.edge; let i = 1; while (i < t.length - 1 && t[i][0] < d) i++; const p = t[i - 1], q = t[i]; return lerp(p[1], q[1], sm(p[0], q[0], d)); }; // height of the cliff edge
const wide = (a, deg, w) => bell(adist(a, deg * RAD), 0, w * RAD);
const POCKET = 184; // direction of the painted pocket, degrees
function rockR(a, y) {
  const top = rimH(a), u = deg360(a) / 3, i = Math.floor(u), f = u - i, v = clamp((Math.min(y, top) - 40) / 4, 0, 29.999), j = Math.floor(v), g = v - j, col = k => { const o = ((i + k + 120) % 120) * 31, h = m => RG[o + clamp(j + m, 0, 30)]; return cr(h(-1), h(0), h(1), h(2), g); };
  let r = cr(col(-1), col(0), col(1), col(2), f); const cx = Math.cos(a) * r, cn = Math.sin(a) * r;
  r += (fbm(cx * .1 + 9, y * .04, cn * .1, 3) - .5) * 3 + (fbm(cx * .05 + 3, y * .36, cn * .05, 3) - .5) * 3.4 * (1 - .65 * sm(108, 122, y)) + (fbm(cx * .3, y * .3, cn * .3, 2) - .5) * 1.1;
  r -= 4.2 * bell(adist(a, POCKET * RAD), 0, 11 * RAD) * bell(y, 96, 5.5);
  const wl = (1 - sm(8, 14, Math.abs(adist(a, 69 * RAD)) / RAD)) * sm(74, 84, y) * (1 - sm(97, 109, y)); if (wl > 0) r = lerp(r, 102.4 / Math.sin(a) + (noise(cx * .3, y * .3) - .5) * 1.2, wl);
  const q = clamp((y - top + 8) / 8, 0, 1); return r - (2.4 + 5.2 * Math.max(0, Math.cos(a))) * (1 - Math.sqrt(1 - q * q * .98));
}
const onRock = (deg, y, off = 0) => { const a = deg * RAD, r = Math.max(rockR(a, y), rockR(a, y + 1.6)) + off; return [RC[0] + Math.cos(a) * r, y, -(RC[1] + Math.sin(a) * r)]; };
// ground on the summit
const EDGE = Array.from({ length: 360 }, (_, i) => rockR(i * RAD, rimH(i * RAD))), edgeR = a => { const d = deg360(a), i = Math.floor(d); return lerp(EDGE[i % 360], EDGE[(i + 1) % 360], d - i); };
const inPool = (x, n, m) => [TOPS.pool, TOPS.small].some((p, i) => inside(p, x, n) || lineDist(p, x, n, 1) < (i ? .8 : m));
const capAt = (() => {
  const pts = RK.top.slice(); for (let i = 0; i < 360; i += 10) { const r = EDGE[i] * .93; pts.push([RC[0] + Math.cos(i * RAD) * r, RC[1] + Math.sin(i * RAD) * r, rimH(i * RAD) + .3]); }
  return (x, n) => { const a = ang(x, n), f = Math.hypot(x - RC[0], n - RC[1]) / edgeR(a); if (inPool(x, n, 1.4)) return inside(TOPS.small, x, n) ? 136.5 : 137.2; let s = 0, w = 0; for (const p of pts) { const d = (p[0] - x) ** 2 + (p[1] - n) ** 2 + 3, k = 1 / (d * d); s += p[2] * k; w += k; } let h = s / w + (noise(x * .3, n * .3) - .5) * .5, m = 0; for (const t of SUM) if (t[0] > m && inPoly(t, x, n)) m = t[0]; if (m) h = Math.min(h, m - .45); return lerp(h, rimH(a), sm(.86, 1, f)); };
})();
const CAPG = new Float32Array(141 * 221).fill(-1), capG = (i, j) => { i = clamp(i, 0, 140); j = clamp(j, 0, 220); const k = j * 141 + i; return CAPG[k] < 0 ? CAPG[k] = capAt(i - 70, j - 145) : CAPG[k]; };
const capH = (x, n) => { const u = x + 70, v = n + 145, i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j; return lerp(lerp(capG(i, j), capG(i + 1, j), f), lerp(capG(i, j + 1), capG(i + 1, j + 1), f), g); };

// ---------- ground height ----------
const demAt = (i, j) => parseInt(DEM[clamp(j, 0, 22)].substr(clamp(i, 0, 24) * 2, 2), 16) - 20;
const dem = (x, n) => { const u = (x + 1200) / 100, v = (1200 - n) / 100, i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, q = []; for (let k = -1; k < 3; k++) q.push(cr(demAt(i - 1, j + k), demAt(i, j + k), demAt(i + 1, j + k), demAt(i + 2, j + k), f)); return cr(q[0], q[1], q[2], q[3], g); };
const HILL = [[-90, 46], [0, 46], [25, 38], [50, 29], [75, 21], [100, 14], [150, 5], [205, 0]];
const interp = (t, x) => { if (x <= t[0][0]) return t[0][1]; for (let i = 1; i < t.length; i++) if (x < t[i][0]) return lerp(t[i - 1][1], t[i][1], (x - t[i - 1][0]) / (t[i][0] - t[i - 1][0])); return t[t.length - 1][1]; };
const TERR = [[0, 56], [14, 52], [26, 47.5], [38, 43], [50, 39], [62, 35.5]];
const terrH = d => { let h = 56; for (let i = 1; i < TERR.length; i++) h = lerp(h, TERR[i][1], sm(TERR[i][0] - 1.6, TERR[i][0] - .2, d)); return h; };
const PLAT = [[19, 63], [55, 59], [58, 98], [23, 103]];
const CLIMB = [[-203, 1], [-183, -6], [-155, -24], [-132, -39], [-115, -49], [-90, -59], [-72, -80], [-64, -92]];
const level = u => { let h = .9; for (const [a, b] of [[4, 1.9], [164, 4.6], [250, 6.6], [286, 8.4]]) h = lerp(h, b, sm(a - .8, a + .8, u)); return h; };
function ground(x, n) {
  const a = ang(x, n), d = Math.hypot(x - RC[0], n - RC[1]) - rimR(a);
  let h = dem(x, n);
  if (d < 210) {
    h += interp(HILL, d); h += (fbm(x * .035, n * .035, 1, 3) - .5) * 5 * sm(20, 90, d);
    if (d > 4 && d < 78) {
      let w = sm(118, 134, ((a / RAD) + 360) % 360) * (1 - sm(238, 252, ((a / RAD) + 360) % 360)) * (1 - sm(64, 78, d));
      if (w > 0) { w *= sm(2.5, 6, lineDist(CLIMB, x, n)); h = lerp(h, terrH(d), w); }
    }
  }
  if (x > -60 && x < 140 && n > 0 && n < 190) h = Math.max(h, 85 - Math.max(0, (inside(PLAT, x, n) ? 0 : lineDist(PLAT, x, n, 1)) - 2) * .78);
  const [u, v] = toUV(x, n);
  const m = sm(-222, -190, u) * (1 - sm(288, 328, u)) * (1 - sm(112, 150, Math.abs(v)));
  if (m > 0) h = lerp(h, level(u), m);
  if (x > -200 && x < 400 && n < -220 && n > -800) { const o = inside(OSM.tank, x, n) ? 0 : lineDist(OSM.tank, x, n, 1); if (o < 90) h = lerp(2.4, h, sm(6, 90, o)); }
  return h;
}

// ---------- mesh builder: everything of one material goes into one mesh ----------
class Geo {
  constructor() { this.v = []; this.c = []; this.x = []; }
  p(x, y, z, c) { this.v.push(x, y, z); this.c.push(c[0], c[1], c[2]); return this.v.length / 3 - 1; }
  quad(a, b, c, d, col = W1) { const i = this.p(...a, col); this.p(...b, col); this.p(...c, col); this.p(...d, col); this.x.push(i, i + 1, i + 2, i, i + 2, i + 3); }
  // same, but turned so that it faces the way 'o'
  face(a, b, c, d, o, col = W1) { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], k = (u[1] * v[2] - u[2] * v[1]) * o[0] + (u[2] * v[0] - u[0] * v[2]) * o[1] + (u[0] * v[1] - u[1] * v[0]) * o[2]; k >= 0 ? this.quad(a, b, c, d, col) : this.quad(d, c, b, a, col); }
  // smooth band between two lines of points
  band(A, C, o, col = W1) { const n = A.length, k = this.v.length / 3, f = typeof col === 'function' ? col : () => col; for (let i = 0; i < n; i++) { this.p(...A[i], f(i, 0)); this.p(...C[i], f(i, 1)); } const m = n >> 1, a = A[m - 1], b = A[m], c = C[m - 1], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], w = o(m), s = (u[1] * v[2] - u[2] * v[1]) * w[0] + (u[2] * v[0] - u[0] * v[2]) * w[1] + (u[0] * v[1] - u[1] * v[0]) * w[2] > 0; for (let i = 0; i < n - 1; i++) { const q = k + i * 2; s ? this.x.push(q, q + 2, q + 1, q + 1, q + 2, q + 3) : this.x.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }
  box(x, y, z, w, h, d, ry = 0, col = W1, top = col) {
    const s = Math.sin(ry), k = Math.cos(ry), q = (i, j, l) => { const a = i * w / 2, b = l * d / 2; return [x + a * k + b * s, y + j * h, z - a * s + b * k]; };
    const A = q(-1, 0, 1), B = q(1, 0, 1), C = q(1, 1, 1), D = q(-1, 1, 1), E = q(-1, 0, -1), F = q(1, 0, -1), H = q(1, 1, -1), I = q(-1, 1, -1);
    this.quad(A, B, C, D, col); this.quad(B, F, H, C, col); this.quad(F, E, I, H, col); this.quad(E, A, D, I, col); this.quad(D, C, H, I, top);
  }
  // beam between two points
  beam(a, b, w, h, col = W1) {
    const dx = b[0] - a[0], dz = b[2] - a[2], L = Math.hypot(dx, dz) || 1e-6, sx = -dz / L * w / 2, sz = dx / L * w / 2, q = (p, s, t) => [p[0] + sx * s, p[1] + t * h, p[2] + sz * s];
    if (L < .02) { this.box(a[0], Math.min(a[1], b[1]), a[2], w, Math.abs(b[1] - a[1]), w, 0, col); return; }
    this.quad(q(a, 1, 0), q(b, 1, 0), q(b, 1, 1), q(a, 1, 1), col); this.quad(q(b, -1, 0), q(a, -1, 0), q(a, -1, 1), q(b, -1, 1), col);
    this.quad(q(a, 1, 1), q(b, 1, 1), q(b, -1, 1), q(a, -1, 1), col); this.quad(q(a, -1, 0), q(b, -1, 0), q(b, 1, 0), q(a, 1, 0), col);
    this.quad(q(a, -1, 0), q(a, 1, 0), q(a, 1, 1), q(a, -1, 1), col); this.quad(q(b, 1, 0), q(b, -1, 0), q(b, -1, 1), q(b, 1, 1), col);
  }
  prism(poly, y0, y1, col = W1, top = col) {
    const q = ccw(poly), i0 = this.v.length / 3;
    for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length]; this.quad([a[0], y0, -a[1]], [b[0], y0, -b[1]], [b[0], y1, -b[1]], [a[0], y1, -a[1]], col); }
    this.flat(q, y1, top);
  }
  flat(poly, y, col = W1) { const q = ccw(poly), f = THREE.ShapeUtils.triangulateShape(q.map(p => new THREE.Vector2(p[0], p[1])), []), k = this.v.length / 3, Y = typeof y === 'function' ? y : () => y; q.forEach(p => this.p(p[0], Y(p[0], p[1]), -p[1], col)); f.forEach(t => this.x.push(k + t[0], k + t[1], k + t[2])); }
  // smooth tube through rings {p:[x,y,z], a, b, u?} a = half width, b = half height
  loft(rings, seg = 10, col = W1, ends = true) {
    const n = rings.length, k = this.v.length / 3, C = typeof col === 'function' ? col : () => col, up0 = V3(0, 1, 0);
    const T = rings.map((r, i) => { const a = rings[Math.max(0, i - 1)].p, b = rings[Math.min(n - 1, i + 1)].p; return V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); });
    rings.forEach((r, i) => {
      const ref = r.u ? V3(...r.u) : Math.abs(T[i].y) > .92 ? V3(0, 0, T[i].y > 0 ? -1 : 1) : up0, R = ref.clone().cross(T[i]).normalize(), Up = T[i].clone().cross(R);
      for (let s = 0; s < seg; s++) { const t = s / seg * TAU, ca = Math.cos(t) * r.a, sb = Math.sin(t) * (r.b ?? r.a); const x = r.p[0] + R.x * ca + Up.x * sb, y = r.p[1] + R.y * ca + Up.y * sb, z = r.p[2] + R.z * ca + Up.z * sb; this.p(x, y, z, C(i / (n - 1), Math.sin(t), x, y, z)); }
    });
    for (let i = 0; i < n - 1; i++) for (let s = 0; s < seg; s++) { const a = k + i * seg + s, b = k + i * seg + (s + 1) % seg; this.x.push(a, b, b + seg, a, b + seg, a + seg); }
    if (ends) for (const e of [0, n - 1]) { const c = this.p(...rings[e].p, C(e ? 1 : 0, 0, ...rings[e].p)); for (let s = 0; s < seg; s++) { const a = k + e * seg + s, b = k + e * seg + (s + 1) % seg; e ? this.x.push(c, a, b) : this.x.push(c, b, a); } }
  }
  ball(x, y, z, a, b = a, c = a, col = W1, seg = 10) { const r = []; for (let i = 0; i <= 7; i++) { const t = -Math.PI / 2 + Math.PI * i / 7, k = Math.max(.02, Math.cos(t)); r.push({ p: [x, y, z + Math.sin(t) * c], a: a * k, b: b * k }); } this.loft(r, seg, col, false); }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.v, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setIndex(this.x); g.computeVertexNormals(); return g; }
  mesh(mat, shadow = true) { const m = new THREE.Mesh(this.geo(), mat); m.castShadow = shadow; m.receiveShadow = true; return m; }
}
const W1 = [1, 1, 1];
const hex = h => { const c = new THREE.Color(h).convertSRGBToLinear(); return [c.r, c.g, c.b]; };
const GRY = -.1344; // turn of the garden axis

// ---------- shared shader pieces ----------
const U = { uT: { value: 0 }, tN: { value: null }, uWet: { value: 0 }, uNight: { value: 0 }, tC: { value: null }, tO: { value: null }, tPh: { value: null }, tPn: { value: null }, uM: { value: Array.from({ length: 7 }, () => new THREE.Vector3(.216, .216, .216)) }, uSun: { value: new THREE.Vector3(0, 1, 0) }, uSunC: { value: new THREE.Color(0, 0, 0) }, uTor: { value: 0 }, uCam: { value: new THREE.Vector3(0, 9999, 0) }, uNear: { value: 0 }, uG: { value: 44 }, tSF: { value: null }, mSF: { value: new THREE.Matrix4() }, uSF: { value: 4096 }, tDy: { value: null }, mDy: { value: new THREE.Matrix4() }, uDy: { value: 0 } };
const HEAD = `
#define SG 1
precision highp sampler3D; precision highp sampler2DArray; uniform sampler3D tN; uniform sampler2DArray tPh,tPn; uniform vec3 uM[7]; uniform sampler2D tSF,tDy; uniform mat4 mSF,mDy; uniform float uT,uWet,uNight,uTor,uSF,uDy; varying vec3 vW; varying vec3 vWN;
float N(vec3 p){return textureLod(tN,p*.0625,0.).a;}
vec3 G=vec3(0.); float B(vec3 p,float s,float a){vec4 t=textureLod(tN,p*s*.0625,0.);G+=(t.rgb-.5)*4.*s*a;return t.a;}
// photographed surfaces: colour as a ratio to its own average, so the painted colours of the place stay; e1 and e2 are the picture's right and up in the world
// 0 brick wall, 1 brick floor, 2 rock, 3 sand, 4 short grass, 5 fallen leaves, 6 bark
vec3 DX,DY; float RG=.95; vec3 PS(int L,vec2 u,vec2 dx,vec2 dy,vec3 e1,vec3 e2,float k){vec4 m=textureGrad(tPn,vec3(u,L),dx,dy); vec2 q=(m.xy*2.-1.)*k; G-=e1*q.x+e2*q.y; RG=m.z; return textureGrad(tPh,vec3(u,L),dx,dy).rgb/uM[L];}
const vec2 FL=vec2(1.,-1.); const vec3 X1=vec3(1.,0.,0.),Y1=vec3(0.,1.,0.),Z1=vec3(0.,0.,1.);
vec3 PX(int L,vec3 p,vec3 n,float s,float k){vec3 a=abs(n),dx=DX/s,dy=DY/s; p/=s; return a.y>.62?PS(L,p.xz,dx.xz,dy.xz,X1,-Z1,k):a.x>a.z?PS(L,p.zy*FL,dx.zy*FL,dy.zy*FL,Z1,Y1,k):PS(L,p.xy*FL,dx.xy*FL,dy.xy*FL,X1,Y1,k);}
vec3 PR(int L,vec3 p,vec3 n,float s,float k){vec3 w=pow(abs(n),vec3(5.)),dx=DX/s,dy=DY/s,c=vec3(0.); w/=w.x+w.y+w.z; w*=step(.09,w); w/=w.x+w.y+w.z; p/=s;
  if(w.y>0.)c+=w.y*PS(L,p.xz,dx.xz,dy.xz,X1,-Z1,k*w.y); if(w.x>0.)c+=w.x*PS(L,p.zy*FL+.37,dx.zy*FL,dy.zy*FL,Z1,Y1,k*w.x); if(w.z>0.)c+=w.z*PS(L,p.xy*FL+.71,dx.xy*FL,dy.xy*FL,X1,Y1,k*w.z); return c;}
// flat ground without visible repeats: two turned copies, mixed in patches
vec3 PT(int L,vec3 p,float s,float k){float w=smoothstep(.42,.58,N(vec3(p.x*.43,float(L)*3.7,p.z*.43))); vec2 q=p.xz/s,dx=DX.xz/s,dy=DY.xz/s; vec3 c=vec3(0.);
  if(w<.99)c+=(1.-w)*PS(L,q,dx,dy,X1,-Z1,k*(1.-w)); if(w>.01)c+=w*PS(L,q.yx*FL*.83+.5,dx.yx*FL*.83,dy.yx*FL*.83,Z1,X1,k*w); return c;}
float LU(vec3 c){return dot(c,vec3(.25,.65,.1));}
// painted colour c with the photo on it; m pulls the hue towards the photo
vec3 ON(vec3 c,vec3 r,int L,float m){return mix(c,uM[L]*(LU(c)/LU(uM[L])),m)*r;}
float F(vec3 p){return N(p)*.5+N(p*2.03+7.)*.27+N(p*4.1+3.)*.15+N(p*8.3)*.08;}
float F2(vec3 p){return N(p)*.62+N(p*2.6+7.)*.38;}
`;
// Shadows in two steps: a sharp map round the viewer, and one map of the whole site beyond it
THREE.ShaderChunk.shadowmap_pars_fragment = `
#ifdef USE_SHADOWMAP
#if NUM_DIR_LIGHT_SHADOWS > 0
uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ]; varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
struct DirectionalLightShadow { float shadowBias; float shadowNormalBias; float shadowRadius; vec2 shadowMapSize; };
uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
#endif
float tap_(sampler2D m,vec2 u,float z){return step(z,unpackRGBAToDepth(texture2D(m,u)));}
float soft_(sampler2D m,vec2 s,vec2 u,float z){vec2 p=u*s,i=floor(p)+.5,f=p-floor(p),a=1.-f;
  return (a.y*(a.x*tap_(m,(i+vec2(-1.,-1.))/s,z)+tap_(m,(i+vec2(0.,-1.))/s,z)+f.x*tap_(m,(i+vec2(1.,-1.))/s,z))
    +a.x*tap_(m,(i+vec2(-1.,0.))/s,z)+tap_(m,i/s,z)+f.x*tap_(m,(i+vec2(1.,0.))/s,z)
    +f.y*(a.x*tap_(m,(i+vec2(-1.,1.))/s,z)+tap_(m,(i+vec2(0.,1.))/s,z)+f.x*tap_(m,(i+vec2(1.,1.))/s,z)))*.25;}
float getShadow(sampler2D shadowMap,vec2 shadowMapSize,float shadowBias,float shadowRadius,vec4 shadowCoord){
  vec3 c=shadowCoord.xyz/shadowCoord.w; c.z+=shadowBias; vec2 q=abs(c.xy-.5); float e=max(q.x,q.y), wide=1., mv=1.;
  #ifdef SG
  if(uDy>0.){vec4 w=mDy*vec4(vW+vWN*.03,1.); vec2 k=abs(w.xy-.5); if(max(k.x,k.y)<.49&&w.z<1.)mv=soft_(tDy,vec2(uDy),w.xy,w.z-.0004);}
  if(e>.44){vec4 w=mSF*vec4(vW+vWN*.55,1.); vec2 k=abs(w.xy-.5); if(max(k.x,k.y)<.498&&w.z<1.){vec2 p=w.xy*uSF-.5,i=floor(p)+.5,f=fract(p); float z=w.z-.0005; wide=mix(mix(tap_(tSF,i/uSF,z),tap_(tSF,(i+vec2(1.,0.))/uSF,z),f.x),mix(tap_(tSF,(i+vec2(0.,1.))/uSF,z),tap_(tSF,(i+1.)/uSF,z),f.x),f.y);}}
  #endif
  if(e>.495||c.z>1.)return min(wide,mv); return min(mix(soft_(shadowMap,shadowMapSize,c.xy,c.z),wide,smoothstep(.44,.49,e)),mv);
}
#endif`;
const TORCH = `if(uTor>.01){float tc=vViewPosition.z/max(far,.01); outgoingLight+=diffuseColor.rgb*vec3(1.,.92,.76)*uTor*(smoothstep(.88,.985,tc)+.12*smoothstep(.6,.95,tc))*(.35+.65*max(dot(normal,normalize(vViewPosition)),0.))/(1.+far*far*.006);}`;
function patch(mat, color, { vert = '', vmain = '', head = '', rough = '', nrm = '', wpos = '', out = '', uni = {} } = {}) {
  mat.customProgramCacheKey = () => color + vmain + nrm + out;
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, uni);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying vec3 vWN; uniform float uT,uNear,uG; uniform vec3 uCam,uSun;\n' + vert).replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n' + wpos)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + vmain)
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec4 wp_=vec4(transformed,1.); vec3 wn_=objectNormal;
        #ifdef USE_INSTANCING
        wp_=instanceMatrix*wp_; wn_=mat3(instanceMatrix)*wn_;
        #endif
        vW=(modelMatrix*wp_).xyz; vWN=normalize(mat3(modelMatrix)*wn_);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + HEAD + head)
      .replace('#include <color_fragment>', '#include <color_fragment>\nvec3 P=vW; DX=dFdx(vW); DY=dFdy(vW); float far=length(vViewPosition); ' + color)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + nrm + '{vec3 g_=(viewMatrix*vec4(G,0.)).xyz; normal=normalize(normal-g_+dot(g_,normal)*normal);}')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + rough).replace('#include <output_fragment>', out + TORCH + '\n#include <output_fragment>');
  };
  return mat;
}
// The real rock and its summit, from photographs (tools/rock/rock_photo.py and summit_photo.py). u runs round the wall by length, v by height from 40 to 156 m.
const STONE = `uniform sampler2D tRF,tSM; vec3 GR(vec3 c,float s,float k){c=max(mix(vec3(LU(c)),c,s),0.); c.b=min(c.b,c.g); c.r=max(c.r,c.b); c.g=min(c.g,c.r*1.24); return c*k;}
vec3 RF(vec3 P){float a=atan(38.-P.z,P.x), u=a/6.2831853+0.00944*sin(1.*a)-0.00365*(cos(1.*a)-1.)-0.02348*sin(2.*a)-0.00787*(cos(2.*a)-1.)+0.00537*sin(3.*a)-0.00140*(cos(3.*a)-1.)-0.00043*sin(4.*a)-0.00042*(cos(4.*a)-1.)-0.00139*sin(5.*a)-0.00015*(cos(5.*a)-1.), v=(P.y-40.)/116.; float p=fract(u),q=fract(u+.5); vec2 dp=vec2(dFdx(p),dFdy(p)),dq=vec2(dFdx(q),dFdy(q)),d=abs(dp.x)+abs(dp.y)<abs(dq.x)+abs(dq.y)?dp:dq; return GR(textureGrad(tRF,vec2(u,v),vec2(d.x,dFdx(v)),vec2(d.y,dFdy(v))).rgb,1.25,.43);}
vec3 SM(vec3 P){return GR(texture2D(tSM,vec2((P.x+60.)/120.,(135.-P.z)/205.)).rgb,1.42,.37);}
float onTop(vec3 P,float up){return smoothstep(.45,.75,up)*smoothstep(116.,119.,P.y)*step(abs(P.x),59.5);}`;
const MAT = {};
function makeMaterials() {
  U.tRF = { value: PICS.photo('rockface', true) }; U.tSM = { value: PICS.photo('summit') }; U.tCA = { value: PICS.photo('canopy', true) };
  // value noise lattice as a small repeating 3D texture
  const S = 64, d = new Float32Array(S * S * S), L = 16, lat = []; for (let i = 0; i < L * L * L; i++) lat.push(rnd());
  const at = (i, j, k) => lat[(i & 15) + (j & 15) * 16 + (k & 15) * 256], f = t => t * t * (3 - 2 * t);
  for (let k = 0, o = 0; k < S; k++) for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const x = i / 4, y = j / 4, z = k / 4, a = x | 0, b = y | 0, c = z | 0, u = f(x - a), v = f(y - b), w = f(z - c);
    d[o++] = lerp(lerp(lerp(at(a, b, c), at(a + 1, b, c), u), lerp(at(a, b + 1, c), at(a + 1, b + 1, c), u), v), lerp(lerp(at(a, b, c + 1), at(a + 1, b, c + 1), u), lerp(at(a, b + 1, c + 1), at(a + 1, b + 1, c + 1), u), v), w);
  }
  const e = new Uint8Array(S * S * S * 4), D = (i, j, k) => d[(i & 63) + (j & 63) * 64 + (k & 63) * 4096]; for (let k = 0, o = 0; k < S; k++) for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { e[o++] = 127.5 + 127.5 * (D(i + 1, j, k) - D(i - 1, j, k)); e[o++] = 127.5 + 127.5 * (D(i, j + 1, k) - D(i, j - 1, k)); e[o++] = 127.5 + 127.5 * (D(i, j, k + 1) - D(i, j, k - 1)); e[o++] = 255 * D(i, j, k); }
  const t = new THREE.Data3DTexture(e, S, S, S); t.format = THREE.RGBAFormat; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; U.tN.value = t;

  const rock = `
    float up=vWN.y, vert=1.-smoothstep(.35,.8,abs(up));
    float a=F2(P*.06),b=F2(P*.5),o=F2(P*.043+20.),s=F(vec3(P.x*.42,P.y*.022,P.z*.42)),s2=F2(vec3(P.x*1.25+9.,P.y*.05,P.z*1.25));
    vec3 c=mix(vec3(.13,.10,.08),vec3(.37,.29,.215),smoothstep(.3,.7,a*.55+b*.45));
    c=mix(c,vec3(.45,.245,.125)*(.65+.7*b),smoothstep(.47,.64,o)*ORANGE*(.35+.65*vert));
    c=mix(c,vec3(.52,.44,.34)*(.7+.5*b),smoothstep(.6,.72,F2(P*.09+40.))*.6);
    c=mix(c,vec3(.035,.032,.034),smoothstep(.47,.67,s)*vert*.8);
    c*=mix(1.,.55,smoothstep(.52,.7,s2)*vert);
    c=mix(c,vec3(.085,.115,.03),smoothstep(.55,.9,up)*smoothstep(.45,.62,b)*MOSS);
    float q1=B(P,.3,.9),q2=B(P,.71,.42),q3=.5,q4=.5; if(far<260.){q3=mix(B(P,1.7,.17*clamp(1.5-far/200.,0.,1.)),.5,clamp(far/130.-1.,0.,1.)); q4=mix(B(P,4.1,.06*clamp(1.6-far/90.,0.,1.)),.5,clamp(far/130.-1.,0.,1.));}
    float kf=clamp(1.5-far/320.,0.,1.); if(kf>0.){vec3 r=PR(2,P,vWN,11.,.75*kf); c*=mix(vec3(1.),mix(vec3(LU(r)),r,.6)*1.04,kf);}
    float kn=clamp(1.4-far/60.,0.,1.); if(kn>0.){vec3 r=PR(2,P.yxz*vec3(1.,-1.,1.)+3.,vWN.yxz,2.3,0.); r=mix(vec3(LU(r)),r,.5); G*=1.; c*=mix(vec3(1.),r,kn*.85);}
    c*=.62+.4*q3+.36*q4; c*=1.-.35*uWet;`;
  MAT.rock = patch(new THREE.MeshStandardMaterial({ roughness: .9, vertexColors: true }), `
    float up=vWN.y,w=onTop(P,up); vec3 c=RF(P); if(w>0.)c=mix(c,SM(P),w);
    float q1=B(P,.3,.5),q2=B(P,.71,.26),kf=clamp(1.35-far/200.,0.,1.),kn=clamp(1.4-far/45.,0.,1.);
    if(kf>0.){vec3 r=PR(2,P,vWN,11.,.7*kf); c*=mix(1.,LU(r),kf*.62);}
    if(kn>0.){vec3 r=PR(2,P.yxz*vec3(1.,-1.,1.)+3.,vWN.yxz,2.3,0.); c*=mix(1.,LU(r),kn*.7); B(P,4.1,.03*kn);}
    c*=1.-.35*uWet; diffuseColor.rgb=c*mix(vec3(1.),vColor,.6);`, { head: STONE });
  MAT.boulder = patch(new THREE.MeshStandardMaterial({ roughness: .94 }), rock.replace('ORANGE', '.35').replace('MOSS', '1.') + 'diffuseColor.rgb=c*vec3(.6,.57,.54);');
  MAT.stone = patch(new THREE.MeshStandardMaterial({ roughness: .95, vertexColors: true }), `
    float b=F2(P*1.1),m=F2(P*5.); vec3 c=vColor*(.46+.66*b)*(.75+.5*m); c=mix(c,vec3(.07,.075,.05),smoothstep(.56,.7,F(P*.7+4.))*.55); B(P,1.3,.12);B(P,4.7,.03); float kn=clamp(1.4-far/70.,0.,1.); if(kn>0.){vec3 r=PR(2,P,vWN,1.7,.6*kn); c*=mix(vec3(1.),mix(vec3(LU(r)),r,.45),kn);} if(P.y>118.)c=mix(c,SM(P)*(.8+.4*b),onTop(P,vWN.y)*.7); c*=1.-.3*uWet; diffuseColor.rgb=c;`, { head: STONE });
  MAT.brick = patch(new THREE.MeshStandardMaterial({ roughness: .96, vertexColors: true }), `
    float b=F2(P*.6),w=F2(P*.21+31.); vec3 c=mix(vec3(.235,.098,.054),vec3(.3,.17,.11),w)*(.46+.8*b);
    if(far<420.){vec3 r=abs(vWN.y)>.62?PT(1,P,2.7,.8):PX(0,P,vWN,2.15,1.); float mo=smoothstep(1.35,2.1,r.b/max(r.r,.05)); r=mix(r,vec3(.66,.6,.56)*LU(r),mo*.75); c*=mix(r,vec3(1.),clamp(far/210.-1.,0.,1.));}
    c=mix(c,vec3(.062,.058,.045),smoothstep(.5,.68,F(P*vec3(.35,.9,.35)+12.))*.62);
    c=mix(c,vec3(.12,.15,.04),smoothstep(.55,.72,b)*smoothstep(.5,.9,vWN.y)*.6);
    B(P,.9,.16);B(P,3.9,.04); c*=vColor; if(P.y>64.){float w=onTop(P,vWN.y),l=clamp(LU(c)/.16,.45,1.5); c=mix(c,vec3(.47,.215,.115)*l,.85); if(w>0.)c=mix(c,SM(P)*mix(1.,l,.3),w);} c*=1.-.3*uWet; diffuseColor.rgb=c;`, { head: STONE, rough: 'roughnessFactor=mix(.96,RG,.7);' });
  MAT.plaster = patch(new THREE.MeshStandardMaterial({ roughness: .42, vertexColors: true, side: THREE.DoubleSide }), `
    float b=F(P*.5),m=F(P*2.6); vec3 c=vColor*(.62+.75*b); c=mix(c,vec3(.16,.07,.035),smoothstep(.55,.72,F(vec3(P.x*1.4,P.y*.35,P.z*1.4)))*.5); c*=.85+.3*m; B(P,2.2,.03); diffuseColor.rgb=c;`);
  MAT.any = patch(new THREE.MeshStandardMaterial({ roughness: .9, vertexColors: true, side: THREE.DoubleSide }), 'diffuseColor.rgb*=.82+.36*F2(P*2.4);');
  MAT.lawn = patch(new THREE.MeshStandardMaterial({ roughness: 1, vertexColors: true }), 'float b=F2(P*.5),m=B(P,3.7,.05); float st=smoothstep(.75,.5,abs(vWN.y)); vec3 r=far<260.?(st>.5?PR(3,P,vWN,2.2,.9):PT(4,P,2.9,.8)):vec3(1.),q=ON(diffuseColor.rgb,r,4,.5); if(st>.01)q=mix(q,mix(vec3(.17,.115,.07),vec3(.09,.1,.04),smoothstep(.45,.62,F2(P*.7+3.)))*r*(.8+.5*N(P*.9)),st); q*=(.62+.8*b)*(.75+.5*m); if(P.y>118.)q=mix(q,SM(P)*mix(1.,LU(r),.5),onTop(P,vWN.y)); diffuseColor.rgb=q*(1.-.28*uWet);', { head: STONE });
  // bodies: the pattern belongs to the body and moves with it
  const own = { vert: 'varying vec3 vO; flat varying mat3 vRo;', head: 'varying vec3 vO; flat varying mat3 vRo; float FO(vec3 p,vec3 s,float w,float a){vec4 t=textureLod(tN,p*s*.0625,0.); float q=t.a-.5; if(abs(q)<w)G+=sign(q)*(t.rgb-.5)*4.*s*a; return smoothstep(0.,w,abs(q));}', vmain: `vO=position; vRo=mat3(modelMatrix);
    #ifdef USE_INSTANCING
    vRo=vRo*mat3(instanceMatrix);
    #endif` };
  const hide = (f, k) => patch(new THREE.MeshStandardMaterial({ roughness: .86, vertexColors: true, side: THREE.DoubleSide }), `
    vec3 o=vO*float(${f}); float m=B(o,1.7,.05),nr=clamp(1.6-far/45.,0.,1.),c1=1.,c2=1.,c3=1.; if(nr>0.){o+=(vec3(N(o*2.3),N(o*2.3+5.),N(o*2.3+9.))-.5)*.22; c1=FO(o,vec3(15.,46.,15.),.075,.0075*nr); c2=FO(o+3.,vec3(58.,90.,58.),.085,.0021*nr); c3=FO(o+7.,vec3(130.,160.,130.),.16,.0009*nr);}
    diffuseColor.rgb*=(.62+.7*m)*mix(1.,(.92+.09*c1)*(.87+.15*c2)*(.86+.17*c3),nr); ${k} G=vRo*G/float(${f});`, own);
  MAT.hide = hide('1.', 'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.2,.125,.075)*(.6+.7*c2),smoothstep(.5,.72,F2(vO*1.6+4.))*.5);'); MAT.scale = hide('2.6', '');
  MAT.fur = patch(new THREE.MeshStandardMaterial({ roughness: .95, vertexColors: true, side: THREE.DoubleSide }), 'float nr=clamp(1.5-far/16.,0.,1.),m=F2(vO*9.); diffuseColor.rgb*=.72+.56*m; if(nr>0.){float a=B(vO*vec3(1.,.28,.6),190.,.0016*nr),b=B(vO*vec3(1.,.3,.5)+3.,430.,.0006*nr); diffuseColor.rgb*=mix(1.,.45+.75*a+.35*b,nr);} G=vRo*G;', { ...own, rough: 'roughnessFactor=mix(.14,roughnessFactor,smoothstep(.0022,.0034,LU(vColor)));' });
  // spotted deer: short hair with rows of white spots on the back, the sides and the foot of the neck
  MAT.chital = patch(new THREE.MeshStandardMaterial({ roughness: .8, vertexColors: true }), `float nr=clamp(1.5-far/16.,0.,1.),m=F2(vO*7.); diffuseColor.rgb*=.8+.4*m; if(nr>0.){float a=B(vO*vec3(1.,.6,.22),240.,.0009*nr),b=B(vO*vec3(1.,.6,.2)+3.,520.,.0004*nr); diffuseColor.rgb*=mix(1.,.62+.5*a+.26*b,nr);}
    float ok=max(smoothstep(.75,.8,vO.y)*smoothstep(.42,.36,vO.z),step(0.,vO.z)*step(vO.z,.24)*smoothstep(.24,.12,vO.y)*step(-.05,vO.y)); if(ok>0.){vec2 q=vec2(vO.z,vO.y*.86+abs(vO.x)*-.55)/vec2(.062,.047); q.x+=.5*floor(mod(q.y,2.)); vec2 i=floor(q),j=fract(sin(i*mat2(127.1,311.7,269.5,183.3)+sign(vO.x))*43758.5); float r=(.012+.0055*j.x)*step(.14,j.y),d=length((fract(q)-.5-(j-.5)*.4)*vec2(.062,.05)); float px=max(fwidth(vO.z)+fwidth(vO.y),.0016); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.66,.58,.46),ok*smoothstep(px,-px,d-r)*min(1.,.014/px)*.9);} G=vRo*G;`, { ...own, rough: 'roughnessFactor=mix(.14,roughnessFactor,smoothstep(.0022,.0034,LU(vColor)));' });
  MAT.hair = patch(new THREE.MeshStandardMaterial({ roughness: .9, vertexColors: true, side: THREE.DoubleSide }), 'vec3 q=vO*430.; vec3 i=floor(q); float r=fract(sin(dot(i,vec3(12.9898,78.233,37.719)))*43758.5453),d=length(fract(q)-.5); if(vL<.002||vS>.25+.75*r||d>.66*(1.-vS*.72))discard; diffuseColor.rgb*=(.5+.8*vS)*(.72+.5*fract(r*17.3));', { vert: 'attribute float fl,sh; varying vec3 vO; varying float vS,vL;', head: 'varying vec3 vO; varying float vS,vL;', vmain: 'vO=position; vS=sh; vL=fl; transformed+=(normal*sh+vec3(0.,-.62,-.12)*sh*sh)*fl;' });
  MAT.cloth = patch(new THREE.MeshStandardMaterial({ roughness: .93, vertexColors: true, side: THREE.DoubleSide }), `
    float nr=clamp(1.5-far/30.,0.,1.),m=B(vO*vec3(1.,.34,1.),15.,.006)*.6+B(vO*vec3(1.,.6,1.)+4.,34.,.0022)*.4; diffuseColor.rgb*=.68+.64*m; float h=fract(vColor.r*91.7+vColor.g*37.3+vColor.b*11.1);
    if(nr>0.){ if(h>.8)diffuseColor.rgb*=mix(1.,.55+.6*step(.5,fract(vO.y*26.)),nr); else if(h>.62){vec2 g=step(.72,fract(vO.xy*vec2(19.,19.))); diffuseColor.rgb*=mix(1.,.62+.42*(1.-max(g.x,g.y)),nr);} diffuseColor.rgb*=mix(1.,.84+.3*N(vO*vec3(900.,900.,900.)*.4),nr); } G=vRo*G;`, own);
  MAT.flesh = patch(new THREE.MeshStandardMaterial({ roughness: .56, vertexColors: true }), 'float m=B(vO,24.,.0011); B(vO,70.,.0003); diffuseColor.rgb*=.84+.32*m; float rim=1.-abs(dot(normalize(vViewPosition),normalize(vNormal))); diffuseColor.rgb*=vec3(1.+.22*rim,1.-.04*rim,1.-.1*rim)*(.8+.24*smoothstep(-.9,.5,vWN.y)); G=vRo*G;', own);
  MAT.metal = new THREE.MeshStandardMaterial({ roughness: .55, metalness: .5, vertexColors: true });
  MAT.ground = patch(new THREE.MeshStandardMaterial({ roughness: 1 }), `
    vec2 uo=(P.xz+1200.)/2400., uc=(P.xz-vec2(-760.,-230.))/vec2(900.,420.); vec4 t=texture2D(tO,uo);
    if(uc.x>0.&&uc.x<1.&&uc.y>0.&&uc.y<1.) t=texture2D(tC,uc);
    if(t.a<.5) discard; vec3 c=t.rgb/max(t.a,.5),t0_=c; float b=F2(P*.32), gr=smoothstep(0.,.06,c.g-c.r*.93), fo=gr*smoothstep(.17,.1,c.g)*smoothstep(.3,.52,N(P*.19+5.)), kn=clamp(1.5-far/170.,0.,1.);
    if(far<300.){float m=mix(F2(P*2.2),.5,clamp(far/150.-1.,0.,1.)); c*=mix(.86+.28*m,.7+.6*m,gr);}
    vec3 s=vec3(1.),g=s,l=s; float st=max(smoothstep(.78,.6,vWN.y),smoothstep(.6,.4,abs(normalize(cross(dFdx(P),dFdy(P))).y))); if(kn>0.&&st>.01){ s=g=l=mix(vec3(1.),PR(3,P,vWN,2.2,.9),kn); c=mix(c,vec3(.17,.115,.07)*(.8+.5*N(P*.9)),st); gr*=1.-st; } else if(kn>0.){ if(gr<.98)s=mix(s,PT(3,P,2.6,.9*(1.-gr)),kn); if(gr>.02&&fo<.97)g=mix(g,PT(4,P,2.9,.85*gr*(1.-fo)),kn); if(fo>.03)l=mix(l,PT(5,P,2.8,fo),kn); B(P,1.9,.07*kn); }
    c=mix(ON(c*vec3(.66,.57,.49)*(.72+.5*smoothstep(.3,.7,F2(P*.55+8.))),s,3,.6),mix(ON(c,g,4,.5),ON(c*1.25,l,5,.8),fo*.9),gr);
    c*=.62+.76*b; float ff=smoothstep(.15,.1,t0_.g)*smoothstep(-.012,.012,t0_.g-t0_.r)*smoothstep(70.,240.,far); if(ff>0.)c=mix(c,texture2D(tCA,P.xz/146.).rgb*.2,ff); c*=1.-.28*uWet; diffuseColor.rgb=c;`,
    { head: 'uniform sampler2D tC,tO,tCA;' });
  MAT.far = patch(new THREE.MeshStandardMaterial({ roughness: 1 }), `
    float m=F(P*.012+3.),l=F(P*.0031+9.); vec3 c=mix(texture2D(tCA,P.xz/146.).rgb,texture2D(tCA,P.zx/410.+.3).rgb,.45)*(.2+.32*m); float fl=smoothstep(.55,.62,l)*smoothstep(.42,.55,m)*step(.985,vWN.y); c=mix(c,mix(vec3(.15,.19,.06),vec3(.2,.17,.08),smoothstep(.45,.6,F(P*.02))),fl*.75); vec4 lk=vec4(1.); { vec2 q=P.xz+90.*vec2(N(P*.006)-.5,N(P*.006+7.)-.5)*3.; lk.x=length((q-vec2(-1812.,3800.))/vec2(330.,190.)); lk.y=length((q-vec2(-3580.,3410.))/vec2(430.,170.)); lk.z=length((q-vec2(-3577.,2040.))/vec2(150.,110.)); lk.w=min(length((q-vec2(-5150.,6400.))/vec2(900.,420.)),length((q-vec2(2900.,-2600.))/vec2(320.,210.))); } float wa=1.-smoothstep(.93,1.,min(min(lk.x,lk.y),min(lk.z,lk.w))); c=mix(c,vec3(.3,.36,.38),wa); B(P,.05,6.*(1.-wa)); diffuseColor.rgb=c;`, { head: 'uniform sampler2D tCA;' });
  // Trees. Near the viewer: trunk, limbs and pictures of leaf bunches. Farther away: one flat picture for each tree, taken from
  // 64 sides beforehand; the three nearest sides are mixed. The two fade into each other through a dot pattern.
  const DOTS = 'float ig=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); if(ig>=vFd)discard;', GLOW = 'outgoingLight+=diffuseColor.rgb*vec3(1.05,1.,.45)*uSunC*(.05+.2*pow(max(dot(-normalize(vViewPosition),(viewMatrix*vec4(uSun,0.)).xyz),0.),3.));';
  const SIDES = `uniform vec3 uMid,uTop; uniform float uSize,uHi; flat varying vec2 t0,t1,t2; flat varying vec3 wt; varying vec2 v0,v1,v2; varying float vL,vFd; flat varying vec3 vR,vU,vO; varying vec3 vBall;
    vec2 side_(vec2 t,vec3 p){vec2 e=t/7.*2.-1.; float x=(e.x+e.y)*.5,y=(e.x-e.y)*.5; vec3 d=normalize(vec3(x,1.-abs(x)-abs(y),-y)),r=normalize(vec3(d.z,0.,-d.x)); return vec2(dot(p,r),dot(p,cross(d,r)))/uSize+.5;}`;
  const TURN = dir => `
    #ifdef USE_INSTANCING
    mat3 M_=mat3(instanceMatrix); vec3 cw=instanceMatrix[3].xyz+M_*uMid; ${dir}
    vec3 o=normalize(inverse(M_)*vd); o.y=max(o.y,.03); o=normalize(o); vec3 R=normalize(vec3(o.z,0.,-o.x)),Q=cross(o,R); vec2 q=position.xy*.5*uSize; vec3 p=R*q.x+Q*q.y;
    float s_=abs(o.x)+abs(o.z)+o.y; vec2 e_=vec2(o.x-o.z,o.x+o.z)/s_, g_=(e_*.5+.5)*7., b_=min(floor(g_),6.), f_=g_-b_;
    t0=b_; t1=b_+(f_.x>f_.y?vec2(1.,0.):vec2(0.,1.)); t2=b_+1.; wt=f_.x>f_.y?vec3(1.-f_.x,f_.x-f_.y,f_.y):vec3(1.-f_.y,f_.y-f_.x,f_.x); wt=wt*wt*wt; wt/=wt.x+wt.y+wt.z;
    v0=side_(t0,p); v1=side_(t1,p); v2=side_(t2,p); vL=(uMid.y+p.y)/uHi; vR=normalize(M_*R); vU=normalize(M_*Q); vO=normalize(M_*o); vBall=M_*(p+uMid-uTop+o*.3*uSize)/length(M_[0]);
    transformed=uMid+p+o*.12*uSize; float dc=distance(instanceMatrix[3].xyz,uCam); vFd=smoothstep(uNear-5.,uNear+5.,dc);
    #endif`;
  const PICK = px => `vec2 gx=dFdx(v0)/8.,gy=dFdy(v0)/8.; vec4 sa=vec4(0.); vec2 sn=vec2(0.);
    if(wt.x>.02){vec2 u=(t0+vec2(clamp(v0.x,.004,.996),1.-clamp(v0.y,.004,.996)))/8.; vec4 k=textureGrad(tIc,u,gx,gy); float w=wt.x*k.a; sa+=vec4(k.rgb*w,w); sn+=w*(textureGrad(tIn,u,gx,gy).xy*2.-1.);}
    if(wt.y>.02){vec2 u=(t1+vec2(clamp(v1.x,.004,.996),1.-clamp(v1.y,.004,.996)))/8.; vec4 k=textureGrad(tIc,u,gx,gy); float w=wt.y*k.a; sa+=vec4(k.rgb*w,w); sn+=w*(textureGrad(tIn,u,gx,gy).xy*2.-1.);}
    if(wt.z>.02){vec2 u=(t2+vec2(clamp(v2.x,.004,.996),1.-clamp(v2.y,.004,.996)))/8.; vec4 k=textureGrad(tIc,u,gx,gy); float w=wt.z*k.a; sa+=vec4(k.rgb*w,w); sn+=w*(textureGrad(tIn,u,gx,gy).xy*2.-1.);}
    float mip=.5*log2(max(max(dot(gx,gx),dot(gy,gy))*${(px * px / (FINE ? 1 : 4)).toFixed(1)},1.)); if(sa.a*(1.+mip*.3)<.4)discard;`;
  MAT.trees = PLANT.trees.map((t, k) => { if (!t) return null; const TINT = ['diffuseColor.rgb*=vec3(.5,.84,.6);', 'diffuseColor.rgb*=vec3(.53,.69,.58);'][k];
    const [c, n] = PICS.plant('tree' + k, t.px, t.px), [bc, bn] = PICS.plant('tree' + k + '_b', 2048, 1024), top = [t.axis[0], t.axis[1], t.axis[2]], uni = { tIc: { value: c }, tIn: { value: n }, uMid: { value: V3(...t.mid) }, uTop: { value: V3(...top) }, uSize: { value: t.size }, uHi: { value: t.h } };
    const far = patch(new THREE.MeshLambertMaterial({}), DOTS + PICK(t.px) + `
      vec2 nn=sn/sa.a; vec3 nl=vR*nn.x+vU*nn.y+vO*sqrt(max(1.-dot(nn,nn),0.)); NW=mix(normalize(vBall),nl,.5);
      diffuseColor.rgb*=sa.rgb/sa.a*mix(.34,1.12,smoothstep(.2,.85,vL))*(.72+.56*N(P*.11)); ` + TINT,
      { uni, vert: SIDES, head: SIDES.replace(/vec2 side_[^]*$/, '') + 'uniform sampler2D tIc,tIn; uniform vec3 uSun; uniform vec3 uSunC; vec3 NW;', vmain: TURN('vec3 vd=-(viewMatrix[3].xyz*mat3(viewMatrix))-cw;'), nrm: 'normal=normalize((viewMatrix*vec4(NW,0.)).xyz);', out: GLOW,
        wpos: '#if defined(USE_SHADOWMAP)&&defined(USE_INSTANCING)\nvec3 so_=uSun*uSize*.42*length(M_[0]); worldPosition.xyz+=so_; vWN=so_/.55;\n#endif' });
    const dep = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); dep.onBeforeCompile = s => { Object.assign(s.uniforms, U, uni); s.vertexShader = 'uniform vec3 uCam,uSun; uniform float uNear;\n' + SIDES + '\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + TURN('vec3 vd=uSun;').replace('transformed=', 'transformed=step(uNear,distance(instanceMatrix[3].xyz,uCam))*(').replace('*uSize; float dc', '*uSize); float dc')); s.fragmentShader = SIDES.replace(/vec2 side_[^]*$/, '') + 'uniform sampler2D tIc,tIn;\n' + s.fragmentShader.replace('#include <alphatest_fragment>', 'vec2 tt=wt.x>.4?t0:wt.y>.4?t1:t2,uu=wt.x>.4?v0:wt.y>.4?v1:v2; if(texture2D(tIc,(tt+vec2(clamp(uu.x,.004,.996),1.-clamp(uu.y,.004,.996)))/8.).a<.33)discard;'); };
    return { t, far, dep, leaf: leaf(bc, bn, t.h, 'vFd=1.-smoothstep(uNear-4.,uNear+6.,distance(instanceMatrix[3].xyz,uCam)); float th_=min(2.3,.22*uHi*length(instanceMatrix[1].xyz)); vFd*=smoothstep(th_*.75,th_,(instanceMatrix*vec4(position,1.)).y-instanceMatrix[3].y);', TINT), ld: new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: bc, alphaTest: .35, side: THREE.DoubleSide }), bc, bn };
  });
  function leaf(map, tBn, hi, more, k) {
    return patch(new THREE.MeshLambertMaterial({ map, alphaTest: .4, side: THREE.DoubleSide }), DOTS + `vec2 gx=dFdx(vUv),gy=dFdy(vUv); float mip=.5*log2(max(max(dot(gx,gx),dot(gy,gy))*${FINE ? '4194304.' : '1048576.'},1.)); vec3 fn_=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));
      diffuseColor.a*=(1.+mip*.3)*smoothstep(.04,.3,abs(dot(normalize(vViewPosition),fn_))); diffuseColor.rgb*=mix(.4,1.12,smoothstep(.2,.85,vL))*(.72+.56*N(P*.11));` + k, {
      uni: { tBn: { value: tBn }, uHi: { value: hi } }, vert: 'uniform float uHi; varying float vL,vFd;', head: 'varying float vL,vFd; uniform sampler2D tBn; uniform vec3 uSun; uniform vec3 uSunC;', out: GLOW,
      vmain: `vL=position.y/uHi; vFd=1.;
      #ifdef USE_INSTANCING
      ${more} float ph=instanceMatrix[3].x*.11+instanceMatrix[3].z*.13; transformed.xz+=vec2(sin(uT*1.1+ph+vL*3.),cos(uT*.83+ph))*.008*uHi*vL; transformed+=vec3(sin(uT*3.1+position.x*31./uHi+ph),sin(uT*2.7+position.z*29./uHi),cos(uT*2.3+position.x*23./uHi))*.0016*uHi;
      vFd*=smoothstep(.35,.9,distance((modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz,uCam));
      #endif`,
      nrm: 'vec3 qa=-dFdx(vViewPosition),qb=-dFdy(vViewPosition); vec2 sa=dFdx(vUv),sb=dFdy(vUv); vec3 fN=normalize(vViewPosition)*fn_; fN=fn_*sign(dot(fn_,vViewPosition)); vec3 pa=cross(qb,fN),pb=cross(fN,qa),T_=pa*sa.x+pb*sb.x,B_=pa*sa.y+pb*sb.y; float sc_=inversesqrt(max(max(dot(T_,T_),dot(B_,B_)),1e-20)); vec2 bn_=texture2D(tBn,vUv).xy*2.-1.; normal=normalize(normalize(vNormal)+.9*normalize(T_*sc_*bn_.x-B_*sc_*bn_.y+fN*sqrt(max(1.-dot(bn_,bn_),.05))));' });
  }
  const barkC = 'vec3 r=far<90.?PX(6,P,vWN,1.5,.9):vec3(1.); diffuseColor.rgb=ON(diffuseColor.rgb,r,6,.6)*(.55+.9*F2(P*vec3(1.5,.5,1.5)));';
  { const m = MAT.trees[1] || MAT.trees.find(Boolean); MAT.leafB = leaf(m.bc, m.bn, 1, 'transformed*=(1.-smoothstep(1.25*uG,1.5*uG,distance(instanceMatrix[3].xyz,uCam)))*smoothstep(1.1,2.6,distance(instanceMatrix[3].xyz,uCam)); vL=.35+.5*vL;', ' '); }
  // Grass and weeds: pictures of real clumps, crossed. The colour follows the ground they stand on.
  { const [c, n] = PICS.plant('plants', 2048, 1024), far = (a, b) => patch(new THREE.MeshLambertMaterial({ map: c, alphaTest: .4, side: THREE.DoubleSide, vertexColors: true }), `vec2 gx=dFdx(vUv),gy=dFdy(vUv); float mip=.5*log2(max(max(dot(gx,gx)*4.,dot(gy,gy))*${FINE ? '1048576.' : '262144.'},1.)); diffuseColor.a*=1.+mip*.32; diffuseColor.rgb*=.8+.42*N(P*.6);`, { out: GLOW, head: 'uniform vec3 uSun; uniform vec3 uSunC;', nrm: 'normal=normalize(vNormal);', vmain: `#ifdef USE_INSTANCING
      vec3 at_=instanceMatrix[3].xyz; transformed*=1.-smoothstep(${a}*uG,${b}*uG,distance(at_,uCam)); float gu=sin(uT*.8+at_.x*.09+at_.z*.06)*.5+.5; transformed.xz+=vec2(sin(uT*2.1+at_.x*.7+at_.z*.5+position.x*3.),cos(uT*1.7+at_.z*.8))*(.03+.09*gu)*position.y*position.y*1.6;
      #endif` }); MAT.herb = far('.78', '1.'); MAT.weed = far('1.', '1.2'); }
  // blades: lit like the ground they stand on, moved by the wind, gone before the edge of the ring
  const blade = (k, far) => patch(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 'diffuseColor.rgb*=.75+.5*N(P*.6);' + k, { nrm: 'normal=normalize(vNormal);', vmain: `#ifdef USE_INSTANCING
    vec3 at_=instanceMatrix[3].xyz; transformed*=1.-smoothstep(${far[0]}*uG,${far[1]}*uG,distance(at_,uCam)); float gu=sin(uT*.8+at_.x*.09+at_.z*.06)*.5+.5; transformed.xz+=vec2(sin(uT*2.3+at_.x*.7+at_.z*.5),cos(uT*1.9+at_.z*.8))*(.05+.13*gu)*position.y*position.y*2.;
    #endif` });
  MAT.grass = blade('', ['.7', '1.']); MAT.fern = blade(' ', ['1.05', '1.3']);
  MAT.barkN = patch(new THREE.MeshLambertMaterial({ vertexColors: true }), DOTS + barkC, { vert: 'varying float vFd;', head: 'varying float vFd;', vmain: 'vFd=1.;\n#ifdef USE_INSTANCING\nvFd=1.-smoothstep(uNear-4.,uNear+6.,distance(instanceMatrix[3].xyz,uCam));\n#endif' });
  seed = 11; skip(5246);
}
function canvas(w, h, cpu) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: !!cpu })]; }
function tex(c, rep) { const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }

// ---------- garden plan ----------
const rectUV = (u0, v0, u1, v1) => [uv(u0, v0), uv(u1, v0), uv(u1, v1), uv(u0, v1)];
const ring = (u, v, a, b, n = 40, p = .62) => Array.from({ length: n }, (_, i) => { const t = i / n * TAU, c = Math.cos(t), s = Math.sin(t); return uv(u + Math.sign(c) * Math.abs(c) ** p * a, v + Math.sign(s) * Math.abs(s) ** p * b); });
const octa = (() => { const c = [-265, 68]; return Array.from({ length: 8 }, (_, i) => { const t = (i + .5) / 8 * TAU; return [c[0] + Math.cos(t) * 13.5, c[1] + Math.sin(t) * 13.5]; }); })();
const strip = (line, w) => { const L = [], R = []; line.forEach((p, i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; L.push([p[0] - dy / l * w / 2, p[1] + dx / l * w / 2]); R.push([p[0] + dy / l * w / 2, p[1] - dx / l * w / 2]); }); return L.concat(R.reverse()); };
const SERP = Array.from({ length: 60 }, (_, i) => { const u = 99 + i; return uv(u, -9.5 + Math.sin((u - 99) * .33) * 2.7 + Math.sin((u - 99) * .12) * .8); });
const FOUNT = [[50, 8], [50, -8], [92, 8], [92, -8]].map(p => ({ uv: p, at: uv(...p) }));
const C_POOL = hex('#3f5238'), C_MOAT = hex('#4c5a34'), C_CLEAR = hex('#6d7a68'), C_TANK = hex('#3f5f63');
const POOLS = [];
{
  const add = (poly, o) => POOLS.push({ poly: ccw(poly), wall: .8, rise: .35, depth: 1.6, drop: .55, col: C_POOL, core: true, flow: [0, 0], ...o });
  add(OSM.pondNW, {}); add(OSM.pondNE, {}); add(OSM.pondSE, {}); add(OSM.pondSW, {});
  add(rectUV(9, 5, 38, 11.5), { depth: 2.4, drop: .8, wall: 1.1 }); add(rectUV(9, -11.5, 38, -5), { depth: 2.4, drop: .8, wall: 1.1 });
  for (const f of FOUNT) add(rectUV(f.uv[0] - 5, f.uv[1] - 3.4, f.uv[0] + 5, f.uv[1] + 3.4), { depth: .8, drop: .3, wall: .6, col: C_CLEAR, flow: [.35, 0], f: 1 });
  for (const s of [1, -1]) add(rectUV(55.6, s * 8 - 1, 86.4, s * 8 + 1), { depth: .5, drop: .3, wall: .35, rise: .15, col: C_CLEAR, flow: [.9, 0] });
  add(strip(SERP, 1.7), { depth: .35, drop: .22, wall: .3, rise: .12, col: C_CLEAR, flow: [1.1, 0] });
  for (const s of [1, -1]) {
    add([[194, s * 8], [206, s * 8], [206, s * 25], [224, s * 25], [224, s * 37], [194, s * 37]].map(p => uv(...p)), { depth: 2.6, drop: 1.3, wall: 1 });
    for (const [a, b] of [[-153, 20], [-137, 20], [-153, 42], [-137, 42]]) { add(ring(a, s * b, 5.2, 5.2, 4, 1).map(p => p), { depth: .7, drop: .3, wall: .4, rise: .2, col: C_CLEAR }); }
    add(strip(Array.from({ length: 36 }, (_, i) => uv(-126 + Math.sin(i * .5) * 1.8, s * (13 + i))), 1.1), { depth: .35, drop: .2, wall: .28, rise: .1, col: C_CLEAR, flow: [0, s * .8] });
    add(rectUV(-168, s * 9, -164, s * 52), { depth: .9, drop: .35, wall: .45, rise: .2, col: C_CLEAR });
  }
  add(octa, { depth: 2.2, drop: .7, wall: 1.3, rise: .6 });
  // ring moats round the two summer palaces, slightly higher water than the fountains
  for (const s of [1, -1]) add(ring(72, s * 85, 47, 33), { island: ring(72, s * 85, 31, 19, 40, .7), depth: 2, drop: .15, wall: .9, rise: .3, col: C_MOAT });
  const big = { core: false, wall: .9, rise: .2, depth: 3, col: C_MOAT, follow: 1, drop: 1.5 };
  for (const k of ['moat', 'moatNE', 'moatS1', 'moatS2', 'moatS3', 'moatS4']) add(OSM[k], big);
  for (const k of ['west1', 'west2', 'west3']) add(OSM[k], { ...big, wall: 0, drop: .8 });
  add(OSM.tank, { ...big, wall: 0, follow: 0, y: 1.3, col: C_TANK });
}
const inWater = (x, n, m = 0) => { for (const p of POOLS) { p.bb ||= bbox(p.poly); if (x < p.bb[0] - m || x > p.bb[2] + m || n < p.bb[1] - m || n > p.bb[3] + m) continue; if (inside(p.poly, x, n)) { if (p.island && inside(p.island, x, n)) continue; return p; } if (m && lineDist(p.poly, x, n, 1) < m) return p; } return null; };

const AXIS = [[-1200, 140], [-923, 106], [-860, 82], [-764, 73], [-701, 70], [-687, 68], [-661, 64], [-487, 40], [-314, 17], [-273, 11], [-200, 0], [-183, -6], [-155, -24], [-132, -39], [-115, -49]];
const SIDE = [
  [[-273, 11], [-269, 38], [-272, 48], [-283, 60]], [[-214, 2], [-228, -48], [-223, -70], [-226, -92], [-260, -95], [-269, -108], [-260, -138], [-281, -155]], [[-226, -92], [-214, -99], [-164, -125], [-144, -126], [-111, -114]],
  [[-164, -125], [-146, -75], [-132, -39]], [[-111, -114], [-108, -68], [-111, -52]], [[-155, -24], [-164, -60], [-185, -80], [-214, -99]], [[-200, 0], [-174, 7], [-94, 13]], [[-115, -49], [-90, -59], [-72, -80], [-64, -92]],
  [[-90, -59], [-94, 13], [-92, 48], [-86, 92], [-80, 137], [-91, 179], [-72, 205], [-21, 202], [7, 190], [9, 161], [29, 142], [46, 150], [96, 154], [136, 97], [179, 82], [209, 40]], [[40, 100], [44, 120], [36, 135], [46, 150]]
];
function paintGround(LO) {
  const lay = (W, H, x0, z0, s) => { const [c, g] = canvas(W, H, true); g.setTransform(s, 0, 0, s, -x0 * s, -z0 * s); return [c, g]; };
  const poly = (g, p) => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], -q[1]) : g.moveTo(q[0], -q[1])); g.closePath(); };
  const line = (g, p, w, col, a = 1) => { g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], -q[1]) : g.moveTo(q[0], -q[1])); g.stroke(); g.globalAlpha = 1; };
  const spots = (g, n, x0, x1, n0, n1, cols, r0, r1, a, test) => { for (let i = 0; i < n; i++) { const x = rr(x0, x1), y = rr(n0, n1); if (test && !test(x, y)) continue; g.globalAlpha = a * rr(.4, 1); g.fillStyle = cols[rnd() * cols.length | 0]; g.beginPath(); g.ellipse(x, -y, rr(r0, r1), rr(r0, r1) * .7, rnd() * 3, 0, TAU); g.fill(); } g.globalAlpha = 1; };
  const roads = g => { OSM.roads.forEach((r, i) => { line(g, r, 9, '#7a6a48', .5); line(g, r, i === 4 || i === 3 ? 6.5 : 4.5, i === 4 || i === 3 ? '#5d5a57' : '#b98d5e'); }); };
  const cut = (g, core) => { g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; for (const p of POOLS) if (core || !p.core) { poly(g, p.poly); if (p.island) { p.island.slice().reverse().forEach((q, i) => i ? g.lineTo(q[0], -q[1]) : g.moveTo(q[0], -q[1])); g.closePath(); g.fill('evenodd'); } else g.fill(); } g.globalCompositeOperation = 'source-over'; };
  const forest = ['#3a4a22', '#4c5428', '#5b5330', '#2f401d', '#665a36'];
  // whole area
  const So = LO ? 2048 : 4096, [co, go] = lay(So, So, -1200, -1200, So / 2400);
  go.fillStyle = '#46512a'; go.fillRect(-1200, -1200, 2400, 2400);
  spots(go, 14000, -1200, 1200, -1200, 1200, forest, 3, 14, .5);
  spots(go, 900, -1200, -500, -1200, -560, ['#8fa04e', '#a7a85a', '#7d9444'], 14, 46, .55); // paddy and home gardens
  roads(go);
  // bare rock on Pidurangala and Mapagala
  for (const [x, n, r, k] of [[262, 1010, 60, 46], [225, 930, 46, 30], [-245, -735, 34, 40]]) spots(go, k, x - r, x + r, n - r * .8, n + r * .8, ['#8c7f70', '#766a5e', '#9c8d7a'], 8, 24, .9);
  poly(go, OSM.tank); go.strokeStyle = '#a08d62'; go.lineWidth = 22; go.globalAlpha = .8; go.stroke(); go.globalAlpha = 1;
  for (const s of AXIS.length ? [AXIS, ...SIDE] : []) line(go, s, 4, '#c08a58');
  cut(go, false);
  U.tO.value = tex(co); U.tO.value.flipY = false;
  // gardens, much finer
  const Wc = LO ? 2048 : 4096, s = Wc / 900, [cc, g] = lay(Wc, Math.round(420 * s), -760, -230, s);
  g.fillStyle = '#4b4f2a'; g.fillRect(-760, -230, 900, 420);
  spots(g, 9000, -760, 140, -190, 230, forest, 1.2, 6, .5);
  roads(g);
  const lawn = ['#5a7436', '#66803d', '#738846', '#4f6a2f', '#7f8a4e'];
  poly(g, OSM.clearing); g.fillStyle = '#5e7937'; g.shadowColor = '#5e7937'; g.shadowBlur = 40; g.fill(); g.shadowBlur = 0;
  spots(g, 16000, -660, -165, -112, 168, lawn, .5, 4.5, .35, (x, y) => inside(OSM.clearing, x, y));
  spots(g, 700, -660, -165, -112, 168, ['#b99a62', '#a98a58', '#c2a673'], .8, 4, .4, (x, y) => inside(OSM.clearing, x, y));
  // sand round the brick ruins
  for (const [a, b, c, d] of RUINS) { poly(g, rectUV(a - 1.5, b - 1.5, c + 1.5, d + 1.5)); g.fillStyle = '#b58a5c'; g.globalAlpha = .75; g.fill(); g.globalAlpha = 1; }
  for (const p of POOLS) if (p.core) { poly(g, p.poly); g.strokeStyle = '#a5855a'; g.lineWidth = 3.4; g.globalAlpha = .55; g.stroke(); g.globalAlpha = 1; }
  for (const l of SIDE) { line(g, l, 4.2, '#8b6a42', .5); line(g, l, 2.6, '#bd7d50'); }
  line(g, AXIS, 8, '#9d7547', .6); line(g, AXIS, 5.6, '#c88457'); line(g, AXIS, 2.6, '#d59a6c', .55);
  spots(g, 2600, -700, -115, -60, 75, ['#e0b184', '#b87e4c', '#c8935f'], .25, 1.1, .4, (x, y) => lineDist(AXIS, x, y) < 2.6);
  poly(g, PLAT); g.fillStyle = '#b8622f'; g.fill(); spots(g, 500, 18, 60, 58, 104, ['#c97a48', '#a05328', '#b06a3c'], .4, 2, .5, (x, y) => inside(PLAT, x, y));
  cut(g, true);
  U.tC.value = tex(cc); U.tC.value.flipY = false;
  // small copies that can be read back: where grass grows, and the map in the corner of the screen
  const copy = (c, w, h) => { const [k, q] = canvas(w, h, true); q.drawImage(c, 0, 0, w, h); return { c: k, w, h, d: q.getImageData(0, 0, w, h).data }; };
  WORLD.soilO = copy(co, 1200, 1200); WORLD.soilC = copy(cc, 1800, 840);
}
// colour of the painted ground, null where there is water
const soil = (x, n) => { const g = x > -758 && x < 138 && n > -188 && n < 228 ? WORLD.soilC : WORLD.soilO, c = g === WORLD.soilC, i = c ? (x + 760) * 2 | 0 : (x + 1200) / 2 | 0, j = c ? (230 - n) * 2 | 0 : (1200 - n) / 2 | 0; if (i < 0 || j < 0 || i >= g.w || j >= g.h) return null; const o = (j * g.w + i) * 4, d = g.d; return d[o + 3] < 200 ? null : [d[o], d[o + 1], d[o + 2]]; };

// brick foundations seen in the satellite picture, garden coordinates [u0,v0,u1,v1,height]
const RUINS = [
  [-58, 66, -51, 80, .9], [-36, 62, -20, 78, 1.1], [-6, 60, 1, 76, 1], [-84, 68, -72, 84, .8], [-74, -62, -66, -78, .8], [-60, -66, -54, -82, .9], [-34, -58, -27, -72, 1], [-14, -56, -8, -72, 1], [-96, -48, -88, -64, .8],
  [56, 12.8, 70, 16.5, 1], [74, 12.8, 90, 16.8, .8], [108, 10, 120, 16, .7], [140, 11, 150, 16, .8], [56, -16.5, 70, -12.8, 1], [76, -16.8, 88, -12.8, .8], [-160, 60, -146, 72, .9], [-140, 58, -128, 70, .8], [-160, -72, -146, -60, .9], [-140, -70, -128, -58, .8],
  [226, 40, 236, 48, 1], [232, -30, 240, -14, .9]
].map(([a, b, c, d, h]) => [Math.min(a, c), Math.min(b, d), Math.max(a, c), Math.max(b, d), h]);

// ---------- build everything ----------
const steps = (n, x0, h0, x1, h1) => Array.from({ length: n + 1 }, (_, i) => [lerp(x0, x1, i / n), lerp(h0, h1, i / n)]);
let scene, WORLD = {};
async function buildWorld(sc, tick) {
  scene = sc; makeMaterials();
  await tick(.08); paintGround(LOW);
  await tick(.2); terrain();
  await tick(.3); rockMesh();
  const B = new Geo(), S = new Geo(), L = new Geo(), A = new Geo(), M = new Geo(), Pl = new Geo(), K = new Geo();
  WORLD.g = { B, S, L, A, M, Pl, K };
  await tick(.42); pools(B); gardens(B, S, L, A);
  await tick(.52); boulders(B, S, K);
  await tick(.6); climbWay(B, S, L, A, M, Pl, K); summit(B, S, L, A, K); seed = 1474281501;
  for (const [g, m] of [[B, MAT.brick], [S, MAT.stone], [L, MAT.lawn], [A, MAT.any], [M, MAT.metal], [Pl, MAT.plaster], [K, MAT.boulder]]) { const o = g.mesh(m); scene.add(o); (WORLD.solid ||= []).push(o); }
  await tick(.7); trees(); await tick(.82); waters(); farLand();
}

function terrain() {
  const st = LOW ? 3.6 : 2.3, axis = (a, b, c, d) => { const o = []; for (let x = a; x < b; x += clamp((b - x) * .16, st, 26)) o.push(x); for (let x = b; x < c; x += st) o.push(x); let x = c; while (x < d) { o.push(x); x += clamp((x - c) * .16, st, 26); } o.push(d); return o; };
  const xs = axis(-1200, -720, 130, 1200), ns = axis(-1200, -185, 225, 1200), w = xs.length, h = ns.length, pos = new Float32Array(w * h * 3), idx = [];
  let o = 0; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { pos[o++] = xs[i]; pos[o++] = ground(xs[i], ns[j]); pos[o++] = -ns[j]; }
  for (let j = 0; j < h - 1; j++) for (let i = 0; i < w - 1; i++) { const a = j * w + i; idx.push(a, a + 1, a + w + 1, a, a + w + 1, a + w); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, MAT.ground); m.receiveShadow = true; m.renderOrder = 1; scene.add(m); WORLD.terrain = m;
  const look = a => { const lo = a[0], N = Math.ceil(a[a.length - 1] - lo), t = new Uint16Array(N + 2); let i = 0; for (let k = 0; k <= N + 1; k++) { while (i < a.length - 2 && a[i + 1] <= lo + k) i++; t[k] = i; } return v => { let q = t[clamp(Math.floor(v - lo), 0, N)]; while (q < a.length - 2 && a[q + 1] < v) q++; return q; }; }, fx = look(xs), fn = look(ns);
  // height of the drawn ground, exactly on its triangles
  WORLD.H = (x, n) => { x = clamp(x, -1199, 1199); n = clamp(n, -1199, 1199); const i = fx(x), j = fn(n), u = (x - xs[i]) / (xs[i + 1] - xs[i]), v = (n - ns[j]) / (ns[j + 1] - ns[j]), h = (a, b) => pos[(b * w + a) * 3 + 1], a = h(i, j), c = h(i + 1, j + 1); return u >= v ? a + (h(i + 1, j) - a) * u + (c - h(i + 1, j)) * v : a + (c - h(i, j + 1)) * u + (h(i, j + 1) - a) * v; };
}

// the summit rock must lie under every terrace and flight, also near the cliff, or it buries the steps
const capUnder = (x, n, y) => {
  const m = LOW ? 1.5 : .9; for (const t of SUM) { const b = t.box ||= (() => { const o = [1e9, 1e9, -1e9, -1e9]; for (let i = 2; i < t.length; i += 2) { o[0] = Math.min(o[0], t[i]); o[1] = Math.min(o[1], t[i + 1]); o[2] = Math.max(o[2], t[i]); o[3] = Math.max(o[3], t[i + 1]); } return o; })(); if (t[0] - .45 >= y || x < b[0] - m || n < b[1] - m || x > b[2] + m || n > b[3] + m) continue; if (inPoly(t, x, n)) y = t[0] - .45; else if ([[m, 0], [-m, 0], [0, m], [0, -m], [m * .7, m * .7], [-m * .7, m * .7], [m * .7, -m * .7], [-m * .7, -m * .7]].some(d => inPoly(t, x + d[0], n + d[1]))) y = Math.min(y, t[0] - .2); }
  for (const l of LINKS) { const f = l.f ||= flight(l), a = x - f.x, b = n - f.n, u = a * f.dx + b * f.dn, v = a * f.dn - b * f.dx; if (Math.abs(v) < f.w / 2 + m && u > Math.min(0, f.L - f.r) - m && u < f.L + .5 + m) y = Math.min(y, lerp(f.h0, f.h1, clamp((u - m - f.L + f.r) / f.r, 0, 1)) - (Math.abs(v) < f.w / 2 ? .45 : .2)); }
  return y;
};
function rockMesh() {
  const A = LOW ? 260 : 440, Y = LOW ? 80 : 130, K = LOW ? 40 : 64, v = [], c = [], x = [];
  for (let j = 0; j <= Y + K; j++) for (let i = 0; i < A; i++) {
    const a = i / A * TAU, top = rimH(a);
    let r, y;
    if (j <= Y) { y = lerp(26, top, Math.pow(j / Y, .92)); r = rockR(a, y); } else { const f = 1 - (j - Y) / K; r = rockR(a, top) * f; const X = RC[0] + Math.cos(a) * r, N = RC[1] + Math.sin(a) * r; y = capUnder(X, N, capH(X, N)); }
    v.push(RC[0] + Math.cos(a) * r, y, -(RC[1] + Math.sin(a) * r));
    // darker where the wall is undercut, warm near the frescoes
    const u = j <= Y ? clamp((rockR(a, y + 9) - r) / 9, -1, 1) : 0, ao = 1 - .38 * clamp(u, 0, 1), wm = 0;
    c.push(ao * (1 + .06 * wm), ao, ao * (1 - .03 * wm));
  }
  for (let j = 0; j < Y + K; j++) for (let i = 0; i < A; i++) { const a = j * A + i, b = j * A + (i + 1) % A; x.push(a, b, b + A, a, b + A, a + A); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(x); g.computeVertexNormals();
  const m = new THREE.Mesh(g, MAT.rock); m.castShadow = m.receiveShadow = true; scene.add(m); m.A = A; m.Y = Y; WORLD.rock = m;
}

// walls, floors and water levels of all pools
const offset = (p, d) => p.map((q, i) => { const a = p[(i + p.length - 1) % p.length], b = p[(i + 1) % p.length]; let x1 = q[0] - a[0], y1 = q[1] - a[1], x2 = b[0] - q[0], y2 = b[1] - q[1], l1 = Math.hypot(x1, y1) || 1, l2 = Math.hypot(x2, y2) || 1; const nx = y1 / l1 + y2 / l2, ny = -x1 / l1 - x2 / l2, k = nx * nx + ny * ny, f = Math.min(2 / k, 1.6); return [q[0] + nx * d * f * 1, q[1] + ny * d * f * 1]; });
const cutLong = (p, m) => { const o = []; p.forEach((a, i) => { const b = p[(i + 1) % p.length], k = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / m)); for (let t = 0; t < k; t++) o.push([lerp(a[0], b[0], t / k), lerp(a[1], b[1], t / k)]); }); return o; };
const C_MOSSY = [.8, .84, .74], C_BR = [1, 1, 1], C_LIME = hex('#c9b797'), C_GRAN = hex('#9a8d80');
function pools(B) {
  for (const p of POOLS) {
    const poly = p.follow || p.poly.length < 9 ? cutLong(p.poly, p.follow ? 14 : 9) : p.poly; p.ring = poly;
    let base; if (p.y !== undefined) base = p.y + .9; else { base = 1e9; for (const q of poly) base = Math.min(base, ground(q[0], q[1])); }
    p.level = p.y ?? base - p.drop; if (p.island) p.level = 2.05;
    const gy = q => p.follow ? ground(q[0], q[1]) : p.y !== undefined ? ground(q[0], q[1]) : base; p.gy = gy;
    const wallRing = (ring, sgn) => {
      const out = offset(ring, (p.wall || 2.2) * sgn), n = ring.length;
      for (let i = 0; i < n; i++) {
        const a = ring[i], b = ring[(i + 1) % n], c = out[(i + 1) % n], d = out[i], ha = gy(a) + p.rise, hb = gy(b) + p.rise, la = gy(a) - p.depth - 1, lb = gy(b) - p.depth - 1, z = -1, G0 = p.wall ? B : WORLD.g.L, G = sgn > 0 ? { quad: (q, r, s, t, k) => G0.quad(t, s, r, q, k) } : G0, col = p.wall ? (p.core ? C_BR : C_MOSSY) : hex('#6b5c3a');
        G.quad([a[0], la, z * a[1]], [b[0], lb, z * b[1]], [b[0], hb, z * b[1]], [a[0], ha, z * a[1]], col);
        G.quad([d[0], ha, z * d[1]], [a[0], ha, z * a[1]], [b[0], hb, z * b[1]], [c[0], hb, z * c[1]], col);
        if (p.wall) G.quad([c[0], hb - p.rise - .6, z * c[1]], [d[0], ha - p.rise - .6, z * d[1]], [d[0], ha, z * d[1]], [c[0], hb, z * c[1]], col);
      }
    };
    wallRing(poly, 1); if (p.island) wallRing(p.island, -1);
    if (p.core) B.flat(p.poly, base - p.depth, [.5, .55, .42]);
  }
}

const gbox = (G, u, v, w, h, d, y, col, top) => { const q = uv(u, v); G.box(q[0], y, -q[1], w, h, d, GRY, col, top); };
function brickRoom(B, u0, v0, u1, v1, y, h, door = 0) {
  const w = u1 - u0, d = v1 - v0, t = .7; gbox(B, (u0 + u1) / 2, (v0 + v1) / 2, w, .55, d, y - .3, C_BR, [.95, .92, .85]);
  const cut = 1.6, side = (u, v, a, b, gap) => { if (!gap) return gbox(B, u, v, a, h, b, y); const lu = a > b; const k = (Math.max(a, b) - cut) / 2; for (const s of [-1, 1]) gbox(B, u + (lu ? s * (k + cut) / 2 : 0), v + (lu ? 0 : s * (k + cut) / 2), lu ? k : a, h * rr(.6, 1), lu ? b : k, y); };
  side((u0 + u1) / 2, v0 + t / 2, w, t, door === 0); side((u0 + u1) / 2, v1 - t / 2, w, t, door === 1); side(u0 + t / 2, (v0 + v1) / 2, t, d - 2 * t, door === 2); side(u1 - t / 2, (v0 + v1) / 2, t, d - 2 * t, door === 3);
}
function gardens(B, S, L, A) {
  const G = u => level(u);
  RUINS.forEach((r, i) => { brickRoom(B, r[0], r[1], r[2], r[3], G((r[0] + r[2]) / 2), r[4], i % 4); if (r[2] - r[0] > 9) gbox(B, (r[0] + r[2]) / 2, (r[1] + r[3]) / 2, .6, r[4] * .7, r[3] - r[1] - 1.6, G(r[0])); });
  // long side walls of garden 2 with a channel edge, and the cross walls with limestone steps
  for (const s of [1, -1]) { for (let u = 8; u < 162; u += 7) gbox(B, u + 3.5, s * 19.5, 7, rr(1, 1.7), 1.2, G(u) - .3); for (let u = -106; u < 0; u += 8) gbox(B, u + 4, s * 53, 8, rr(.7, 1.3), 1, G(u) - .2); }
  for (const [u, half, h] of [[4, 24, 1.7], [164, 24, 3.4], [250, 40, 2.8]]) for (const s of [1, -1]) {
    gbox(B, u, s * (3.4 + (half - 3.4) / 2), 1.6, h, half - 3.4, G(u - 3) - .3); gbox(B, u, s * 3.9, 3.4, h + 1, 1.6, G(u - 3) - .3);
    const lo = G(u - 3), hi = G(u + 3); for (let k = 0; k < 6; k++) if (s > 0) gbox(S, u - 2.2 + k * .45, 0, 2.7 - k * .45, (hi - lo) * (k + 1) / 6 + .06, 6, lo, C_LIME);
    if (s > 0) gbox(S, u + 1.35, 0, 2.5, hi - lo + .06, 6, lo, C_LIME); // landing: the drawn ground comes up only two metres further on
  }
  // gatehouse square at the head of garden 3
  for (const s of [1, -1]) { gbox(B, 177, s * 14, 26, 1.8, 1.2, G(177)); gbox(B, 171, s * 8.5, 1.2, 1.4, 11, G(171)); gbox(B, 183, s * 7.5, 8, 1, 1.1, G(177)); }
  // causeways to the island in garden 1, small gate posts
  for (const u of [-112, -62, -8]) for (const s of [1, -1]) { gbox(B, u, s * 4, 2.2, 2, 2.2, G(u) - .2); gbox(S, u, s * 4, 2.5, .25, 2.5, G(u) + 1.8, C_LIME); }
  brickRoom(B, -70, 6, -56, 16, G(-60), .8, 0); brickRoom(B, -70, -16, -56, -6, G(-60), .8, 1);
  // miniature garden pavilions with stone pillars
  for (const s of [1, -1]) for (const [u, v] of [[-145, 31], [-145, 53], [-118, 24]]) { gbox(B, u, s * v, 6, .7, 6, G(u) - .1, C_BR, [.95, .92, .85]); for (const a of [-1, 1]) for (const b of [-1, 1]) gbox(S, u + a * 2.2, s * v + b * 2.2, .35, rr(.7, 2.1), .35, G(u) + .5, C_GRAN); }
  // fountains: holed limestone plate on a small brick plinth
  for (const f of FOUNT) {
    const y = G(f.uv[0]) - .42; f.y = y + .2; const n = 20, r = 1.05; const disc = Array.from({ length: n }, (_, i) => [f.at[0] + Math.cos(i / n * TAU) * r, f.at[1] + Math.sin(i / n * TAU) * r]); S.prism(disc, y - .5, y + .2, C_LIME);
    for (let i = 0; i < 9; i++) { const a = i / 8 * TAU, k = i < 8 ? .66 : 0, hole = Array.from({ length: 8 }, (_, j) => [f.at[0] + Math.cos(a) * k + Math.cos(j / 8 * TAU) * .11, f.at[1] + Math.sin(a) * k + Math.sin(j / 8 * TAU) * .11]); A.flat(hole, y + .215, [.01, .01, .012]); }
  }
  // summer palace islands: rock mound with brick platforms
  for (const s of [1, -1]) {
    const y = G(72), c = uv(72, s * 85); const isl = ring(72, s * 85, 31, 19, 40, .7); L.prism(offset(isl, -.9), y - 2, y + .25, hex('#6f7f3b'));
    gbox(B, 72, s * 85, 40, 1.4, 22, y); gbox(B, 72, s * 85, 28, 1.6, 15, y + 1.4); brickRoom(B, 62, s * 85 - 5, 82, s * 85 + 5, y + 3, 1.3, s > 0 ? 0 : 1);
    for (let k = 0; k < 13; k++) gbox(S, 72, s * (72.5 + k * .42), 4, Math.min(3.02, .24 * (k + 1)), .5, y, C_LIME); for (let k = 0; k < 8; k++) gbox(S, 58 + k * 4, s * 85, .4, rr(.8, 2.2), .4, y + 3, C_GRAN);
    gbox(B, 72, s * 59.3, 3.2, .5, 16.2, y - .1, C_BR, [.9, .85, .78]); // bridge
    for (const e of [1, -1]) gbox(B, 72 + e * 2.05, s * 55, .9, 1.1, 2, y - .1);
  }
  // octagon rim steps, round tree ring
  { const c = [-274, 25], y = G(210); for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; B.box(c[0] + Math.cos(a) * 3, y - .1, -(c[1] + Math.sin(a) * 3), .8, .75, 1, a + Math.PI / 2, C_BR); } }
  { const y = G(222); S.prism(offset(octa, 3.2).slice(4, 8).concat(offset(octa, 1.2).slice(4, 8).reverse()), y - .2, y + .7, C_LIME); gbox(B, 236, 70, 9, 1.8, 8, y); }
  // west gate: two brick masses, bridge over the moat
  const gate = [-655, 63]; for (const s of [1, -1]) { const q = [gate[0] + s * 1.1, gate[1] + s * 8]; B.box(q[0], .2, -q[1], 9, 4.6, 9, GRY); B.box(q[0], 4.8, -q[1], 7, 1.4, 7, GRY); B.box(gate[0] + 6 + s * .8, .2, -(gate[1] - 1 + s * 4.7), 5, 2.4, 1.4, GRY); }
  B.beam([-692, 1.2, -68.6], [-658, 1.2, -63.6], 6, .7, [.95, .9, .82]); for (const s of [1, -1]) B.beam([-692, 1.9, -68.6 + s * 3], [-658, 1.9, -63.6 + s * 3], .5, .7);
  // ramparts: grassy bank with brick face, inside the moat
  const bank = (l, w, t, h, col) => { const p = l.map((q, i) => { const a = l[Math.max(0, i - 1)], b = l[Math.min(l.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [q, -(b[1] - a[1]) / d, (b[0] - a[0]) / d]; }); for (let i = 0; i < p.length - 1; i++) { const f = (e, k, y) => { const [q, nx, ny] = p[e], hh = ground(q[0], q[1]); return [q[0] + nx * k, hh + y, -(q[1] + ny * k)]; }; const c = hex(col), U1 = [0, 1, 0]; L.face(f(i, -w, -1.5), f(i, -t, h), f(i + 1, -t, h), f(i + 1, -w, -1.5), U1, c); L.face(f(i, -t, h), f(i, t, h), f(i + 1, t, h), f(i + 1, -t, h), U1, c); L.face(f(i, t, h), f(i, w, -1.5), f(i + 1, w, -1.5), f(i + 1, t, h), U1, c); } };
  const cap = (l, w, t, h, col) => [[l[0], l[1]], [l[l.length - 1], l[l.length - 2]]].forEach(([a, b]) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d, g = ground(a[0], a[1]), q = (k, y) => [a[0] + nx * k, g + y, -(a[1] + ny * k)]; L.face(q(-w, -1.5), q(w, -1.5), q(t, h), q(-t, h), [a[0] - b[0], 0, b[1] - a[1]], hex(col)); });
  const cl = (a, m) => { const o = []; for (let i = 0; i < a.length - 1; i++) { const k = Math.ceil(Math.hypot(a[i + 1][0] - a[i][0], a[i + 1][1] - a[i][1]) / m); for (let t = 0; t < k; t++) o.push([lerp(a[i][0], a[i + 1][0], t / k), lerp(a[i][1], a[i + 1][1], t / k)]); } o.push(a[a.length - 1]); return o; };
  const west = n => [-719 + (n + 318) / 775 * 110 + 14, n];
  const R1 = cl([west(-318), west(50)], 14), R2 = cl([west(78), west(436), [-140, 372]], 14); WORLD.ramp = [R1, R2];
  for (const l of [R1, R2]) { bank(l, 9, 3, 5, '#5a6731'); cap(l, 9, 3, 5, '#5a6731'); for (let i = 0; i < l.length - 1; i++) { const a = l[i], b = l[i + 1]; B.beam([a[0], ground(...a) + 3.6, -a[1]], [b[0], ground(...b) + 3.6, -b[1]], 1.8, rr(1.7, 2.6)); } }
  bank(cl([[150, 128], [610, 112], [610, -190], [160, -196]], 18), 7, 2, 3, '#55602f'); WORLD.ramp.push(cl([[150, 128], [610, 112], [610, -190], [160, -196]], 18));
  // citadel wall
  const cit = [[[-258, 126], [-240, 100], [-222, 62], [-206, 7]], [[-202, -5], [-222, -52], [-238, -74], [-236, -104], [-200, -150]]]; WORLD.cit = cit;
  for (const l of cit) { const q = cl(l, 6); for (let i = 0; i < q.length - 1; i++) { const a = q[i], b = q[i + 1], y = Math.min(ground(...a), ground(...b)) - .8; (i % 5 ? B : S).beam([a[0], y, -a[1]], [b[0], y, -b[1]], 2.2, rr(3.4, 4.4), i % 5 ? C_BR : C_GRAN); } }
  // modern buildings: ticket office, museum
  const house = (x, n, w, d, ry, h, roof) => { const y = ground(x, n) - .4; A.box(x, y, -n, w, h, d, ry, hex('#d9cdb8')); const r = hex(roof), s = Math.sin(ry), k = Math.cos(ry), q = (a, b, e) => [x + a * k + b * s, y + e, -n - a * s + b * k]; const W = w / 2 + 1, D = d / 2 + 1; A.quad(q(-W, D, h), q(W, D, h), q(W - D * .7, 0, h + D * .55), q(-W + D * .7, 0, h + D * .55), r); A.quad(q(W, -D, h), q(-W, -D, h), q(-W + D * .7, 0, h + D * .55), q(W - D * .7, 0, h + D * .55), r); A.quad(q(W, D, h), q(W, -D, h), q(W - D * .7, 0, h + D * .55), q(W - D * .7, 0, h + D * .55), r); A.quad(q(-W, -D, h), q(-W, D, h), q(-W + D * .7, 0, h + D * .55), q(-W + D * .7, 0, h + D * .55), r); };
  WORLD.house = house;
  house(-888, -2, 46, 26, -.15, 6, '#8a4a30'); house(-866, -8, 16, 12, -.15, 5, '#8a4a30'); house(-695, 82, 9, 6, GRY, 3.4, '#8a4a30'); house(-762, 41, 16, 12, .7, 4, '#8a4a30'); house(-845, 90, 8, 6, GRY, 3.2, '#8a4a30');
  for (let i = 0; i < 70; i++) { const x = rr(-1000, -120), n = rr(-790, -560); if (lineDist(OSM.roads[4], x, n) < 13 || lineDist(OSM.roads[4], x, n) > 70) continue; house(x, n, rr(8, 14), rr(6, 10), rr(0, 3), rr(3, 5.5), ['#8a4a30', '#9b5a3a', '#6d6a66', '#a5673f'][i % 4]); }
}

const BLOB = (() => { const mk = (sd, sq, det) => { const g = new THREE.IcosahedronGeometry(1, det ?? (LOW ? 6 : 10)), p = g.attributes.position, m = new Map(); for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const f = 1 + (fbm(x * 1.1 + sd, y * 1.1, z * 1.1, 3) - .5) * .95 + (fbm(x * 3 + sd, y * 3, z * 3, 2) - .5) * .22; const k = Math.max(Math.abs(x), Math.abs(y), Math.abs(z)); const e = lerp(1, 1 / Math.pow(k * 1.05, .35), sq); p.setXYZ(i, x * f * e, y * f * e, z * f * e); } g.deleteAttribute('uv'); return smooth(g); }; const smooth = g => { const p = g.attributes.position, key = new Map(), idx = [], v = []; for (let i = 0; i < p.count; i++) { const k = p.getX(i).toFixed(4) + p.getY(i).toFixed(4) + p.getZ(i).toFixed(4); let j = key.get(k); if (j === undefined) { j = v.length / 3; v.push(p.getX(i), p.getY(i), p.getZ(i)); key.set(k, j); } idx.push(j); } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); o.setIndex(idx); o.computeVertexNormals(); return o; }; return { mk, smooth }; });
let BL;
const ROCKS = []; // [x, n, radius] kept clear of trees
function boulders(B, S, K) {
  BL = BLOB(); const kinds = [BL.mk(1, .4), BL.mk(5, .8), BL.mk(9, .2), BL.mk(14, .6)], lists = [[], [], [], []];
  const put = (k, x, n, sx, sy, sz, ry, tilt = 0, sink = .3, y) => { const o = new THREE.Object3D(); o.rotation.set(tilt, ry, 0, 'YXZ'); o.scale.set(sx, sy, sz); o.position.set(x, (y ?? ground(x, n)) + sy * (1 - 2 * sink), -n); o.updateMatrix(); lists[k].push(o.matrix); ROCKS.push([x, n, Math.max(sx, sz)]); };
  WORLD.put = put;
  // named ones
  put(1, -239, 71, 14, 7.5, 9, .55, 0, .2); put(0, -226, 80, 7, 5, 6, 0);
  // boulder arch: two rocks leaning on each other over the path
  { const d = Math.atan2(-10, 25), nx = -Math.sin(d), nn = Math.cos(d), y = ground(-113, -50); put(1, -113 + nx * 4.5, -50 + nn * 4.5, 5.8, 8.2, 3.3, d, .68, .14, y); put(3, -112.6 - nx * 4.5, -50.3 - nn * 4.5, 6.2, 8.4, 3.2, d, -.68, .14, y); put(0, -121 + nx * 9, -44 + nn * 9, 5, 4, 5, 1); put(2, -104 - nx * 11, -58 - nn * 11, 6, 6, 5, 2); }
  // Deraniyagala cave: overhanging roof rock
  { const x = -139, n = -10, y = ground(x, n); put(1, x + 3, n + 2, 9, 5, 7, .4, .2, 0, y + .8); put(0, x + 9, n + 5, 5, 6, 5, 1); put(3, x - 5, n + 7, 3.4, 4, 3.4, 2); wallLine(B, [[x - 6, n - 5], [x + 1, n - 7.5], [x + 7, n - 6]], .8, 1.5); }
  // Cobra Hood: tall neck and a hood that leans out to the west
  { const x = -169, n = -80, y = ground(x, n) - 1, R = (h, w, d, lx, lz = 0) => ({ p: [x + lx, y + h, -n + lz], a: d, b: w, u: [0, 0, 1] });
    const H = [R(0, 4.2, 3.2, 1.8), R(1.6, 3.7, 2.8, 1.8), R(3.2, 3.2, 2.4, 1.7), R(4.8, 3.2, 2.1, 1.4), R(6.4, 4, 1.9, .8), R(8, 5, 1.8, 0), R(9.4, 5.4, 1.75, -1), R(10.6, 5, 1.6, -2.1), R(11.5, 4, 1.35, -3.2), R(12, 2.6, 1, -4.1), R(12.1, 1.1, .5, -4.7), R(12.1, .15, .1, -4.9)]; H.forEach((r, i) => { r.b *= .94 + .12 * noise(i * .9, 3); r.p[2] += (noise(i * .7, 9) - .5) * .7; }); const k0 = K.x.length; K.loft(H, 30);
    // the old painting on the underside, a photograph of the real one
    { const k1 = K.x.length, d = V3(.86, .5, 0).normalize(), up = V3(-.5, .86, 0).normalize(), c = V3(x - 1.9, y + 8.2, -n + .1); skin([[-2.2, -1.46, 2.2, 1.46, 0, 0, 1, 1]], (s, t) => { const p = [c.x + up.x * t - d.x * 9, c.y + up.y * t - d.y * 9, c.z + s], h = pierce(K.v, K.x, k0, k1, ...p, d.x, d.y, d.z, true) || 9; return [p[0] + d.x * (h - .04), p[1] + d.y * (h - .04), p[2]]; }, .2, PICS.photo('fresco_cobra'), 0, 1); }
    put(1, x + 8.5, n + .5, 6, 6.6, 7.6, .3, 0, .24); put(0, x + 5, n + 9, 5, 5, 4.5, 1.2); put(2, x + 3, n - 10, 4, 3.4, 4, .2); ROCKS.push([x, n, 4]); wallLine(B, [[x - 4, n + 5], [x - 6.5, n], [x - 4, n - 6]], .7, 1.1); }
  // Audience Hall: boulder with its top cut flat, throne and steps
  { const x = -141, n = -108, y = ground(x, n), top = y + 2.6, o = Array.from({ length: 26 }, (_, i) => { const a = i / 26 * TAU, r = 8.4 + noise(Math.cos(a) * 2 + 4, Math.sin(a) * 2) * 2.4; return [x + Math.cos(a) * r * 1.15, n + Math.sin(a) * r * .85]; });
    S.prism(o, y - 3, top, C_GRAN); S.box(x + 6, top, -n, 1.6, .75, 5.2, .1, C_GRAN); S.box(x + 7, top, -n, .7, 1.5, 5.2, .1, C_GRAN); for (const s of [-1, 1]) S.box(x + 5, top, -n + s * 3.6, 3, .35, .9, .1, C_GRAN); for (let i = 0; i < 11; i++) S.box(x, top - 4, -n - 7.5 - i * .34, 2.6, 3.98 - i * .25, .36, 0, C_GRAN); S.prism([[x - 6, n + 4.6], [x + 3, n + 5.6], [x + 3, n + 5], [x - 6, n + 4]], top, top + .3, C_GRAN); ROCKS.push([x, n, 11]); WORLD.audTop = top; }
  // Cistern Rock
  { const x = -157, n = -106, y = ground(x, n), top = y + 3.1; put(3, x, n, 5.4, 3.2, 4.4, .5, 0, .28); for (const [a, b, w, d] of [[-2.4, 0, .35, 3.6], [2.4, 0, .35, 3.6], [0, 1.7, 4.9, .35], [0, -1.7, 4.9, .35]]) S.box(x + a, top - .9, -n + b, w, 2, d, 0, C_GRAN); WORLD.cis = { poly: [[x - 2.3, n - 1.6], [x + 2.3, n - 1.6], [x + 2.3, n + 1.6], [x - 2.3, n + 1.6]], y: top + .8 }; }
  // Asana cave, Preaching Rock, Aligala, Rock with Holes
  { const x = -124, n = -72, y = ground(x, n); put(0, x + 2, n, 6, 4, 5, .8, .25, 0, y + .5); put(2, x + 7, n + 3, 4, 5, 4, 0); S.box(x - 3, y - .2, -n + 2, 2.4, .7, 1.2, .3, C_GRAN); }
  { const x = -129, n = 164; put(1, x, n, 9, 5.5, 7, .3, 0, .25); const y = ground(x, n); for (let i = 0; i < 9; i++) { const a = -11.6 + i * .36; S.box(x + (a - 6.5) / 2, y - .3, -n + 2, -6.5 - a, .55 + i * .25, 5 - i * .28, .2, C_GRAN); } }
  { const x = 215, n = 30, y = ground(x, n); put(1, x, n, 17, 9, 11, .4, .26, 0, y + 2.4); put(3, x - 11, n + 4, 9, 9, 9, 1); put(0, x + 9, n - 14, 6, 5, 6, 0); }
  put(0, 46, 150, 5, 4, 5, 1); put(3, -127, 178, 6, 4, 5, 2);
  // the rest of the tumbled boulders on the slope
  const N = 210; for (let i = 0, k = 0; i < 2600 && k < N; i++) {
    const a = rr(95, 350) * RAD, d = rr(18, 170), r = rimR(a) + d, x = RC[0] + Math.cos(a) * r, n = RC[1] + Math.sin(a) * r, s = Math.pow(rnd(), 2.2) * 6 + 1.1; if (x > 0 && rnd() < .45) continue;
    if (lineDist(AXIS, x, n) < s + 4.5 || SIDE.some(l => lineDist(l, x, n) < s + 3) || lineDist(CLIMB, x, n) < s + 3.5 || inWater(x, n, s + 1) || (inside(OSM.clearing, x, n) && toUV(x, n)[0] < 296) || ROCKS.some(q => Math.hypot(q[0] - x, q[1] - n) < (q[2] + s) * .8) || (d < 76 && a > 2.05 && a < 4.35 && s > 3)) continue;
    put(k % 4, x, n, s * rr(.8, 1.3), s * rr(.6, 1.05), s * rr(.8, 1.3), rr(0, 6), rr(-.2, .2), rr(.2, .36)); k++;
  }
  // rocks on Pidurangala and Mapagala
  for (let i = 0; i < 34; i++) { const x = 262 + rr(-70, 80), n = 990 + rr(-110, 80); put(i % 4, x, n, rr(12, 30), rr(8, 17), rr(12, 26), rr(0, 6), 0, .3); }
  for (let i = 0; i < 16; i++) put(i % 4, -245 + rr(-26, 26), -735 + rr(-50, 46), rr(9, 20), rr(6, 13), rr(9, 18), rr(0, 6), 0, .28);
  WORLD.boul = lists; lists.forEach((l, k) => { const m = white(new THREE.InstancedMesh(kinds[k], MAT.boulder, l.length)); l.forEach((t, i) => m.setMatrixAt(i, t)); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m); });
}
function wallLine(B, l, th, h, col) { for (let i = 0; i < l.length - 1; i++) { const a = l[i], b = l[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(L / 3)); for (let t = 0; t < k; t++) { const p = [lerp(a[0], b[0], t / k), lerp(a[1], b[1], t / k)], q = [lerp(a[0], b[0], (t + 1) / k), lerp(a[1], b[1], (t + 1) / k)], y = Math.min(ground(...p), ground(...q)); B.beam([p[0], y - .8, -p[1]], [q[0], y - .8, -q[1]], th, h + .8, col); } } }

// ---------- way up: stairs, mirror wall, frescoes, lion ----------
const ROUTE = []; // [x, y, z] used by visitors and the tour
function stairs(G, a, b, w, col, deep = 1.2) { const n = Math.max(2, Math.round(Math.abs(b[1] - a[1]) / .24)), L = Math.hypot(b[0] - a[0], b[2] - a[2]), ry = Math.atan2(-(b[2] - a[2]), b[0] - a[0]); for (let i = 0; i < n; i++) { const t = (i + .5) / n, y = lerp(a[1], b[1], (i + 1) / n); G.box(lerp(a[0], b[0], t), y - deep, lerp(a[2], b[2], t), L / n + .04, deep, w, ry, col); } }
function rail(M, pts, side, col = [.12, .13, .14], h = 1.05) { for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dz = b[2] - a[2], L = Math.hypot(dx, dz) || 1, ox = -dz / L * side, oz = dx / L * side, p = [a[0] + ox, a[1], a[2] + oz], q = [b[0] + ox, b[1], b[2] + oz]; for (const k of [h, h * .5]) M.beam([p[0], p[1] + k, p[2]], [q[0], q[1] + k, q[2]], .05, .05, col); M.box(p[0], p[1], p[2], .06, h, .06, 0, col); } }
const G3 = (x, n, dy = 0) => [x, ground(x, n) + dy, -n];
const WALL = [209, 113], galY = g => { const t = [[110, 83], [113, 82.6], [124, 79.6], [160, 78.4], [201, 77.2], [209, 74.8], [222, 70.8]]; let i = 1; while (i < t.length - 1 && t[i][0] < g) i++; const [a, h] = t[i - 1], [b, k] = t[i]; return lerp(h, k, clamp((g - a) / (b - a), 0, 1)); }; // floor of the gallery, and where the Mirror Wall stands
function climbWay(B, S, L, A, M, Pl, K) {
  // ground route from the west gate to the foot of the rock
  const main = AXIS.slice(4).concat([[-90, -59], [-72, -80], [-64, -92]]);
  for (let i = 0; i < main.length - 1; i++) { const a = main[i], b = main[i + 1], k = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4); for (let t = 0; t < k; t++) { const r = G3(lerp(a[0], b[0], t / k), lerp(a[1], b[1], t / k), .05); if (r[0] > -694 && r[0] < -656) r[1] = 1.95; ROUTE.push(r); } }
  // limestone flights through the boulders and terraces, with low brick sides
  const c = cutLine(CLIMB.slice(1), 3.2);
  for (let i = 0; i < c.length - 1; i++) { const a = G3(...c[i], .12), b = G3(...c[i + 1], .12); if (Math.abs(b[1] - a[1]) < .25) continue; stairs(S, a, b, 3, C_LIME, 1); if (i % 2) for (const s of [1, -1]) { const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz), ox = -dz / l * s * 1.8, oz = dx / l * s * 1.8; B.beam([a[0] + ox, a[1] - .8, a[2] + oz], [b[0] + ox, b[1] - .8, b[2] + oz], .5, 1.5); } }
  // terrace retaining walls round the west side
  for (let k = 1; k < TERR.length; k++) { let prev = null; for (let g = 122; g <= 248; g += 2.4) { const a = g * RAD, r = rimR(a) + TERR[k][0] - .2, p = [RC[0] + Math.cos(a) * r, RC[1] + Math.sin(a) * r]; if (prev && lineDist(CLIMB, ...p) > 4 && lineDist(CLIMB, ...prev) > 4) { const lo = Math.min(ground(prev[0] + Math.cos(a) * 1.5, prev[1] + Math.sin(a) * 1.5), ground(p[0] + Math.cos(a) * 1.5, p[1] + Math.sin(a) * 1.5)) - .8, hi = TERR[k - 1][1] + rr(.2, .7); if (hi - lo > .8) B.beam([prev[0], lo, -prev[1]], [p[0], lo, -p[1]], 1.1, hi - lo); } prev = p; } }
  // zigzag flights up to the gallery
  WORLD.cor = { a0: ROUTE.length }; const f0 = G3(-64, -92, .1), z = [f0, onRock(238, 60.5, 5.2), onRock(230, 65.5, 4), onRock(222, galY(222), 1.9)];
  for (let i = 0; i < z.length - 1; i++) { stairs(i < 2 ? S : M, z[i], z[i + 1], 1.9, i < 2 ? C_LIME : [.2, .2, .2], i < 2 ? 2.6 : .16); rail(M, cut3(z[i], z[i + 1], 6), .95); rail(M, cut3(z[i], z[i + 1], 6), -.95); if (i >= 1) for (let t = .15; t < 1; t += .28) { const p = lerp3(z[i], z[i + 1], t), y = ground(p[0], -p[2]); M.box(p[0], y - 1, p[2], .16, p[1] - y + 1, .16, 0, [.13, .13, .13]); } cut3(z[i], z[i + 1], 6).forEach(p => ROUTE.push(p)); }
  // Mirror Wall gallery along the west face
  const gal = []; for (let g = 222; g >= 110; g -= 1) gal.push([g, galY(g)]);
  gal.forEach(q => { q.i = onRock(q[0], q[1], -.6); q.m = onRock(q[0], q[1], 1); q.o = onRock(q[0], q[1], 2.1); });
  for (let i = 0; i < gal.length - 1; i++) {
    const a = gal[i], b = gal[i + 1], wall = a[0] <= WALL[0] && a[0] > WALL[1], y0 = a[1], y1 = b[1]; ROUTE.push(a.m);
    if (wall) {
    } else { // steel walkway
      M.quad([a.o[0], y0, a.o[2]], [a.i[0], y0, a.i[2]], [b.i[0], y1, b.i[2]], [b.o[0], y1, b.o[2]], [.22, .22, .22]); rail(M, [a.o, b.o], 0); const f = onRock(a[0], y0 - 3.5, -.3); M.beam(f, [a.o[0], y0 - .15, a.o[2]], .12, .12, [.14, .14, .14]);
    }
  }
  { // the wall itself: polished plaster outside and inside, brick below
    const cut = g => { const y = galY(g), q = [g, y]; q.i = onRock(g, y, -.6); q.o = onRock(g, y, 2.1); return q; }, W = gal.filter(q => q[0] <= WALL[0] + 1 && q[0] >= WALL[1]), dir = q => [Math.cos(q[0] * RAD), 0, -Math.sin(q[0] * RAD)], out = i => dir(W[i]), inn = i => dir(W[i]).map(v => -v), upw = () => [0, 1, 0], col = hex('#c58250'), rim = hex('#a3673f');
    const at = (q, o, h) => { const e = dir(q); return [q.o[0] + e[0] * o, q[1] + h, q.o[2] + e[2] * o]; }, H = q => 2.8 + 1.3 * bell(q[0], 201, 3) + .28 * Math.sin(q[0] * .5) + .2 * noise(q[0] * .7, 3), tone = (i, k) => { const f = (.8 + .4 * noise(W[i][0] * .35, k * 3)) * (k ? .8 : 1); return [col[0] * f, col[1] * f, col[2] * f]; };
    const o0 = W.map(q => at(q, .55, -.3)), o1 = W.map(q => at(q, .5, H(q))), i1 = W.map(q => at(q, .02, H(q))), i0 = W.map(q => at(q, 0, -.1)), f1 = W.map(q => q.i), b0 = W.map(q => { const r = onRock(q[0], q[1] - 7, -1.2); return r; });
    S.band(i0, f1, upw, C_LIME);
    let from = 999; for (const g of [...SPIRAL, -999]) { const hi = from, lo = g + .8, V = [...(hi < 900 ? [cut(hi)] : []), ...W.filter(q => q[0] < hi - .05 && q[0] > lo + .05), ...(g > 0 ? [cut(lo)] : [])]; from = g - .8; // one piece of wall between two doorways
      const T = (i, k) => { const f = (.8 + .4 * noise(V[i][0] * .35, k * 3)) * (k ? .8 : 1); return [col[0] * f, col[1] * f, col[2] * f]; }, O = i => dir(V[i]), I = i => dir(V[i]).map(v => -v), l = (o, h) => V.map(q => at(q, o, h === 1 ? H(q) : h)), a0 = l(.55, -.3), a1 = l(.5, 1), c1 = l(.02, 1), c0 = l(0, -.1);
      Pl.band(a0, a1, O, T); Pl.band(c0, c1, I, T); Pl.band(a1, c1, upw, rim); const end = (i, j) => Pl.face(a0[i], c0[i], c1[i], a1[i], [a0[i][0] - a0[j][0], 0, a0[i][2] - a0[j][2]], rim); if (hi < 900) end(0, 1); if (g > 0) end(V.length - 1, V.length - 2); } B.band(b0, o0, out, [.9, .84, .76]);
  }
  // walkway round the north-west corner to the lion terrace
  { let p = gal[gal.length - 1].m; for (const q of [onRock(102, 83.6, 1.4), onRock(94, 84.3, 1.4), onRock(87, 85, 2.2), [22, 85.1, -72], [31, 85.05, -78], [37, 85.05, -76]]) { cut3(p, q, 5).forEach((r, i, l) => { ROUTE.push(r); if (l[i + 1] && q[0] < 21) { M.beam([r[0], r[1] - .1, r[2]], [l[i + 1][0], l[i + 1][1] - .1, l[i + 1][2]], 1.7, .1, [.22, .22, .22]); rail(M, [r, l[i + 1]], .85); rail(M, [r, l[i + 1]], -.85); } }); p = q; if (q[0] === 22) WORLD.cor.a1 = ROUTE.length; } }
  frescoes(B, M, A);
  lion(B, S, M, K);
  for (const g of [121, 118, 115.5, 126, 57, 53]) { const y = g < 60 ? rr(114, 122) : rr(116, 124), p = onRock(g, y, .1); const o = [.05, .035, .02]; for (let k = 0; k < 1; k++) A.ball(p[0], p[1], p[2], .75, 1.15, .35, o, 10); }
  WORLD.bees = onRock(119, 120, 1.5);
}
const lerp3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const cut3 = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => lerp3(a, b, i / n));
const cutLine = (l, m) => { const o = []; for (let i = 0; i < l.length - 1; i++) { const k = Math.max(1, Math.round(Math.hypot(l[i + 1][0] - l[i][0], l[i + 1][1] - l[i][1]) / m)); for (let t = 0; t < k; t++) o.push([lerp(l[i][0], l[i + 1][0], t / k), lerp(l[i][1], l[i + 1][1], t / k)]); } o.push(l[l.length - 1]); return o; };

// the two spiral stairs: angle on the rock, three turns, and a flat landing at each end that faces the rock
const SPIRAL = [POCKET - 1.5, POCKET - 5.5], TURNS = 3, LAND = .021;
function frescoes(B, M, A) {
  skip(28986); paintedWall();
  // floor of the pocket, railing and shade
  const dk = [.16, .16, .16], F = []; for (let q = POCKET + 11; q >= POCKET - 10; q -= 1.5) F.push({ i: onRock(q, 93, -1.5), o: onRock(q, 93, 2.6), t: onRock(q, 99.4, -.5), h: onRock(q, 98.6, 3.2) });
  for (let i = 0; i < F.length - 1; i++) { const a = F[i], b = F[i + 1]; M.quad(a.o, a.i, b.i, b.o, dk); M.quad([a.o[0], a.o[1] - .2, a.o[2]], [b.o[0], b.o[1] - .2, b.o[2]], b.o, a.o, dk); rail(M, [a.o, b.o], 0); }
  WORLD.cor.c = []; for (let q = POCKET + 9.5; q >= POCKET - 9; q -= 1.5) WORLD.cor.c.push(onRock(q, 93.02, 1.5)); WORLD.spiral = [];
  // two spiral stairs in wire cages
  for (const q of SPIRAL) {
    const f = onRock(q, 81.5, 3.7), y0 = galY(q), y1 = 93, c = [f[0], y0, f[2]], t0 = (q - 180) * RAD, N = 52, H = y1 - y0, face = [-Math.cos(q * RAD), Math.sin(q * RAD)], gy = galY(q), door = onRock(q, gy, 1.9), mid = onRock(q, gy, 1);
    const pt = (t, r, y) => [c[0] + Math.cos(t) * r, y, c[2] - Math.sin(t) * r], T = f => t0 + f * TURNS * TAU, up = f => clamp((f - LAND) / (1 - 2 * LAND), 0, 1);
    WORLD.spiral.push({ c, y0, y1, q, face, way: [[mid[0], gy + .02, mid[2]], [door[0], gy + .02, door[2]], ...Array.from({ length: 91 }, (_, i) => pt(T(i / 90), .76, y0 + H * up(i / 90) + (i && i < 90 ? .12 : .02)))] });
    const top = [.46, .47, .48], low = [.27, .27, .28], tread = (y, t, u) => { const p = (a, r, d) => pt(a, r, y - d), a = p(t, .1, 0), b = p(t, 1.24, 0), e = p(u, 1.24, 0), g = p(u, .1, 0), A1 = p(t, .1, .05), B1 = p(t, 1.24, .05), E1 = p(u, 1.24, .05), G1 = p(u, .1, .05), m = (t + u) / 2, w = [Math.sin(t), 0, Math.cos(t)]; M.face(a, b, e, g, [0, 1, 0], top); M.face(A1, B1, E1, G1, [0, -1, 0], low); M.face(a, b, B1, A1, w, top); M.face(g, e, E1, G1, w.map(v => -v), low); M.face(b, e, E1, B1, [Math.cos(m), 0, -Math.sin(m)], low); };
    for (let i = 0; i < N; i++) { const g = k => LAND + (1 - 2 * LAND) * k / N; tread(y0 + H * (i + 1) / N, T(g(i)) - .03, T(g(i + 1)) + .05); }
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + t0, b = (i + 1) / 6 * TAU + t0; tread(y0, a, b); } tread(y1, t0 - .42, t0); tread(y1, t0, t0 + .42);
    for (let i = 0; i < 78; i++) { const a = LAND + (1 - 2 * LAND) * i / 78, b = LAND + (1 - 2 * LAND) * (i + 1) / 78; for (const h of [1, .55]) M.beam(pt(T(a), 1.2, y0 + H * up(a) + h), pt(T(b), 1.2, y0 + H * up(b) + h), .05, .05, dk); }
    M.box(c[0], y0 - .2, c[2], .2, H + 1.6, .2, t0, dk); M.box(c[0], y0 - .35, c[2], 2.9, .28, 2.9, t0, [.25, .17, .1]);
    const open = t => Math.cos(t) * face[0] + Math.sin(t) * face[1]; // the side of the cage that faces the rock has a doorway below and one above
    for (let i = 0; i < 12; i++) { const t = i / 12 * TAU, o = open(t) > .8, a = o ? y0 + 2.4 : y0, b = o ? y1 - .1 : y1 + 1.4; M.box(c[0] + Math.cos(t) * 1.32, a, c[2] + Math.sin(t) * 1.32, .045, b - a, .045, 0, dk); }
    for (let y = y0 + .8; y < y1 + 1.4; y += 1.6) for (let i = 0; i < 12; i++) { const t = i / 12 * TAU, s = (i + 1) / 12 * TAU; if (open((t + s) / 2) > .75 && (y < y0 + 2.4 || y > y1 - .2)) continue; M.beam([c[0] + Math.cos(t) * 1.32, y, c[2] + Math.sin(t) * 1.32], [c[0] + Math.cos(s) * 1.32, y, c[2] + Math.sin(s) * 1.32], .035, .035, dk); }
    const e = onRock(q, 93, 2.2), k = pt(t0, 1.1, y1 - .1), d = pt(t0, 1.0, y0 - .1); M.beam(k, [e[0], 92.9, e[2]], 1.3, .1, low); M.beam([door[0], gy - .1, door[2]], d, 1.45, .1, low); // steps out at the top and in at the bottom
  }
}
// where a line from p along d last meets these triangles (0 when it does not)
function pierce(v, x, i0, i1, px, py, pz, dx, dy, dz, first) {
  let best = first ? 1e9 : 0; for (let i = i0; i < i1; i += 3) {
    const a = x[i] * 3, b = x[i + 1] * 3, c = x[i + 2] * 3, ex = v[b] - v[a], ey = v[b + 1] - v[a + 1], ez = v[b + 2] - v[a + 2], fx = v[c] - v[a], fy = v[c + 1] - v[a + 1], fz = v[c + 2] - v[a + 2], hx = dy * fz - dz * fy, hy = dz * fx - dx * fz, hz = dx * fy - dy * fx, det = ex * hx + ey * hy + ez * hz; if (Math.abs(det) < 1e-9) continue;
    const sx = px - v[a], sy = py - v[a + 1], sz = pz - v[a + 2], q = (sx * hx + sy * hy + sz * hz) / det; if (q < -1e-5 || q > 1.00001) continue; const kx = sy * ez - sz * ey, ky = sz * ex - sx * ez, kz = sx * ey - sy * ex, r = (dx * kx + dy * ky + dz * kz) / det; if (r < -1e-5 || q + r > 1.00001) continue; const t = (fx * kx + fy * ky + fz * kz) / det; if (t > 0 && (first ? t < best : t > best)) best = t;
  } return best < 1e9 ? best : 0;
}
// a photograph laid on a surface. It already holds its own shade, and the real wall is behind blinds, so most of the light on it is kept the same all day
// rects: [left, bottom, right, top, u0, v0, u1, v1] in metres and picture shares; at(s, t) gives the spot
function skin(rects, at, step, map, fade, order) {
  const v = [], u = [], e = [], x = []; for (const [s0, t0, s1, t1, u0, v0, u1, v1] of rects) {
    const n = Math.max(1, Math.ceil((s1 - s0) / step)), m = Math.max(1, Math.ceil((t1 - t0) / step)), k = v.length / 3; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { v.push(...at(lerp(s0, s1, i / n), lerp(t0, t1, j / m))); u.push(lerp(u0, u1, i / n), lerp(v0, v1, j / m)); e.push((s1 - s0) * i / n, (t1 - t0) * j / m, s1 - s0, t1 - t0); }
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = k + j * (n + 1) + i; x.push(a, a + 1, a + n + 2, a, a + n + 2, a + n + 1); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setAttribute('aE', new THREE.Float32BufferAttribute(e, 4)); g.setIndex(x); g.computeVertexNormals();
  const o = new THREE.Mesh(g, patch(new THREE.MeshStandardMaterial({ map, transparent: true, roughness: .93, polygonOffset: true, polygonOffsetFactor: -order, polygonOffsetUnits: -4 * order }), `${fade ? `vec2 ed=min(vE.xy,vE.zw-vE.xy); diffuseColor.a*=smoothstep(0.,${fade},min(ed.x,ed.y));` : ''} diffuseColor.rgb=mix(vec3(LU(diffuseColor.rgb)),diffuseColor.rgb,1.26)*.43; diffuseColor.rgb*=mix(vec3(1.),vec3(1.08,.8,.5),smoothstep(16.,50.,far)); float gz=clamp(1.35-far/12.,0.,1.); if(gz>0.){diffuseColor.rgb*=1.+gz*(N(P*23.)*.6+N(P*51.)*.4-.5)*.2; B(P,7.,.022*gz);}`, { vert: 'attribute vec4 aE; varying vec4 vE;', head: 'varying vec4 vE;', vmain: 'vE=aE;', out: 'outgoingLight=mix(outgoingLight,diffuseColor.rgb*mix(vec3(1.3,1.24,1.15)*(1.-.25*uWet),vec3(.15,.18,.27),uNight),mix(.74,.12,smoothstep(16.,50.,far)));' })); o.receiveShadow = true; o.renderOrder = order; scene.add(o); return o;
}
// The painted wall. The pictures are photographs of the real paintings, joined by tools/fresco.py; here they are laid on the rock itself
function paintedWall() {
  const K = WORLD.rock, A = K.A, v = K.geometry.attributes.position.array, x = K.geometry.index.array, y0 = FRESCO.y, far = (a, y) => { const i = Math.floor(a / TAU * A), c = Math.cos(a), s = -Math.sin(a); let r = 0; for (let j = K.j0; j < K.j1; j++) { const q = (j * A + i) * 6; r = Math.max(r, pierce(v, x, q, q + 6, RC[0], y, -RC[1], c, 0, s)); } return r; };
  const all = Array.from({ length: K.Y }, (_, j) => j), i0 = Math.floor(FRESCO.from * RAD / TAU * A); K.j0 = all.find(j => v[((j + 1) * A + i0) * 3 + 1] > 90); K.j1 = all.find(j => v[(j * A + i0) * 3 + 1] > 102) + 1;
  // columns every 20 cm along the wall; in each one the height is measured along the rock, so nothing is stretched where it bends
  const cols = [], n = Math.round(FRESCO.len / .2), D = .05; let a = FRESCO.from * RAD, L = 0, r = far(a, y0); for (let k = 0; k <= n; k++) {
    while (L < k * .2) { const b = a + .0004, q = far(b, y0); L += Math.hypot(q - r, q * .0004); a = b; r = q; }
    const go = d => { const o = [[0, y0, r]]; let y = y0, q = r, l = 0; const m = d > 0 ? FRESCO.up : FRESCO.down; while (l < m + D) { y += d * D; const p = far(a, y); l += Math.hypot(D, p - q); q = p; o.push([l, y, p]); } return o; }; cols.push({ a, u: go(1), d: go(-1) });
  }
  const on = (c, t) => { const l = t < 0 ? c.d : c.u, h = Math.abs(t); let i = 1; while (i < l.length - 1 && l[i][0] < h) i++; const p = l[i - 1], q = l[i], f = clamp((h - p[0]) / (q[0] - p[0]), 0, 1), r = lerp(p[2], q[2], f) + .035; return [RC[0] + Math.cos(c.a) * r, Math.max(lerp(p[1], q[1], f), 93.03), -(RC[1] + Math.sin(c.a) * r)]; };
  const at = (s, t) => { const f = clamp(s / .2, 0, n - 1e-6), i = Math.floor(f); return lerp3(on(cols[i], t), on(cols[i + 1], t), f - i); }; WORLD.wall = at;
  skin([[0, -FRESCO.down, FRESCO.len, FRESCO.up, 0, 0, 1, 1]], at, .2, PICS.photo('fresco'), 0, 1); skin(FRESCO.close, at, .2, PICS.photo('fresco_near'), '.17', 2);
}
function lion(B, S, M, K) {
  // terrace edge walls
  const pl = PLAT.map(p => [p[0], p[1]]); for (const [i, j] of [[1, 2], [2, 3], [3, 0]]) { const a = pl[i], b = pl[j], q = cutLine([a, b], 4); for (let k = 0; k < q.length - 1; k++) { if (i === 2 && k === 4) continue; B.beam([q[k][0], 78, -q[k][1]], [q[k + 1][0], 78, -q[k + 1][1]], 1.3, 8 + rr(-.1, .25)); } }
  brickRoomXY(B, 26, 94, 7, 5, 85); brickRoomXY(B, 51, 92, 6, 6, 85);
  // brick mass each side of the stair, leaning back into the rock
  const cx = 37, z0 = -65.5, y = 85;
  for (const s of [1, -1]) {
    const q = (a, h, b) => [cx + s * a, y + h, z0 + b], back = 9; // b grows toward the rock (south, +z)
    const P = [q(1.9, -1, 0), q(6.8, -1, 0), q(5.4, 8.2, 3.4), q(1.9, 9.4, 3), q(1.9, -1, back), q(8.4, -1, back), q(6.4, 8.8, back), q(1.9, 11, back)], f = (a, b, c, d, o) => B.face(P[a], P[b], P[c], P[d], o);
    f(0, 1, 2, 3, [0, .2, -1]); f(1, 5, 6, 2, [s, 0, 0]); f(3, 2, 6, 7, [0, 1, 0]); f(4, 0, 3, 7, [-s, 0, 0]);
    // paw: three long toes, side toe, claws, sloping foot
    const px = cx + s * 5.1, tint = [1.25, 1.2, 1.12], R = (x, h, z, a, b) => ({ p: [px + s * x, y + h, z0 - z], a, b });
    K.loft([R(0, 4.6, -3.4, 1.6, 1.4), R(0, 4.4, -1.6, 2.3, 1.7), R(0, 3.3, .2, 2.75, 1.7), R(0, 2.1, 1.7, 2.85, 1.55), R(0, 1.2, 2.9, 2.6, 1.15), R(0, .7, 3.6, 1.8, .7)], 20, tint);
    [[-1.65, .15, -.2], [.05, .85, 0], [1.72, .1, .24]].forEach(([o, z, t]) => { K.loft([R(o * .75, 3.3, .6 + z, .8, .66), R(o * .9, 2.75, 1.7 + z, 1.02, .95), R(o + t * .4, 1.9, 2.8 + z, 1.07, 1.05), R(o + t * .8, 1.15, 3.8 + z, 1.02, 1), R(o + t, .75, 4.5 + z, .8, .76), R(o + t, .55, 4.95 + z, .36, .36)], 16, tint); K.loft([R(o + t, .95, 4.5 + z, .3, .34), R(o + t * 1.1, .85, 5.1 + z, .24, .3), R(o + t * 1.15, .5, 5.55 + z, .15, .2), R(o + t * 1.15, .12, 5.75 + z, .04, .05)], 9, [1.55, 1.5, 1.4]); });
    K.loft([R(2.9, 3.4, -.6, .4, .4), R(3.05, 2.6, .4, .55, .6), R(3.15, 1.8, 1.3, .5, .6), R(3.2, 1.2, 1.9, .22, .3)], 10, tint);
  }
  // stairs between the paws, limestone sides, then steel stairs up the north face
  const a = [cx, 85, -73.5], b = [cx, 91.2, -62.5]; stairs(S, a, b, 3.5, C_LIME, 2); for (const s of [1, -1]) S.beam([cx + s * 2, 84.4, -74], [cx + s * 2, 87.4, -67.5], .55, 1.6, C_LIME);
  WORLD.cor.b0 = ROUTE.length; cut3(a, b, 6).forEach(p => ROUTE.push(p));
  const st = [b, onRock(66, 97, 1.2), onRock(72, 107, 1.1), onRock(71, 119, 1.1), onRock(78, 129, 1.1), onRock(61.5, 143, 1.2), [38.83, 151, -28.41]]; // as in the photographs: up to the bend, then back across the face
  for (let i = 0; i < st.length - 1; i++) { // follow the face, not a straight chord through it
    const n = 7, pts = []; for (let t = 0; t <= n; t++) { let p = lerp3(st[i], st[i + 1], t / n); if (i > 0 && i < st.length - 2) { const g = Math.atan2(-p[2] - RC[1], p[0] - RC[0]) / RAD; p = onRock(g, p[1], 1.1); } pts.push(p); }
    for (let t = 0; t < n; t++) { stairs(M, pts[t], pts[t + 1], 1.5, [.23, .23, .23], .12); rail(M, [pts[t], pts[t + 1]], .75); rail(M, [pts[t], pts[t + 1]], -.75); if (t % 2 === 0) { const g = Math.atan2(-pts[t][2] - RC[1], pts[t][0] - RC[0]) / RAD, f = onRock(g, pts[t][1] - 2.4, -.8); M.beam(f, [pts[t][0], pts[t][1] - .1, pts[t][2]], .1, .1, [.14, .14, .14]); } }
    pts.forEach(p => ROUTE.push(p));
  }
  WORLD.topStair = st[st.length - 1]; WORLD.cor.b1 = ROUTE.length;
}
function brickRoomXY(B, x, n, w, d, y) { for (const [a, b, c, e] of [[0, d / 2, w, .6], [0, -d / 2, w, .6], [w / 2, 0, .6, d], [-w / 2, 0, .6, d * .5]]) B.box(x + a, y - .2, -n + b, c, rr(.7, 1.3), e, 0); }

// ---------- summit: terraces, flights and paths are in rock.js ----------
function sumH(x, n) { let h = -1; for (const t of SUM) if (t[0] > h && inPoly(t, x, n)) h = t[0]; return h < 0 ? capH(x, n) : h; }
// a flight: way up, its length, and how much of it is steps
const flight = ([x, n, X, N, h0, h1, w, steep]) => { const L = Math.hypot(X - x, N - n), k = Math.max(1, Math.round((h1 - h0) / (steep ? .25 : .2))), g = steep ? .25 : .3; return { x, n, dx: (X - x) / L, dn: (N - n) / L, L, k, g, r: k * g, h0, h1, w, ry: Math.atan2(N - n, X - x) }; };
// height of a flight at a point, or -1
function linkH(x, n) { let h = -1; for (const l of LINKS) { const f = l.f ||= flight(l), a = x - f.x, b = n - f.n, u = a * f.dx + b * f.dn, v = a * f.dn - b * f.dx; if (Math.abs(v) < f.w / 2 && u > Math.min(0, f.L - f.r) - .3 && u < f.L + .5) h = Math.max(h, lerp(f.h0, f.h1, clamp((u - f.L + f.r) / f.r, 0, 1))); } return h; }
function summit(B, S, L, A, K) {
  const pts = t => { const o = []; for (let i = 2; i < t.length; i += 2) o.push([t[i], t[i + 1]]); return o; }, up = [.9, .85, .78];
  const near = (x, n, m) => LINKS.some(l => segDist(x, n, [l[0], l[1]], [l[2], l[3]]) < l[6] / 2 + m) || WAY.some((q, i) => i && segDist(x, n, WAY[i - 1], q) < m + .5);
  const wall = (p, q, h, hw, t = .55) => { const c = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 2.6); for (let i = 0; i < c; i++) { const a = [lerp(p[0], q[0], i / c), lerp(p[1], q[1], i / c)], b = [lerp(p[0], q[0], (i + 1) / c), lerp(p[1], q[1], (i + 1) / c)], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (rnd() < .2 || near(m[0], m[1], 1.5) || sumH(m[0], m[1]) > h + .3) continue; B.beam([a[0], h - .1, -a[1]], [b[0], h - .1, -b[1]], t, hw * rr(.6, 1.25) + .1); } };
  for (const t of SUM) { const p = ccw(pts(t)), h = t[0], y0 = Math.min(...p.map(q => capH(...q))) - 4; B.prism(p, Math.min(y0, h - 3), h, C_BR, up); const e = offset(p, -.28); p.forEach((q, i) => wall(e[i], e[(i + 1) % p.length], h, t[1] === 'b' ? .3 : .42)); }
  for (const r of TOPS.rooms) { const p = pts([0, 0, ...r.slice(0, 8)]), h = r[8]; p.forEach((q, i) => wall(q, p[(i + 1) % 4], h, .5, .5)); }
  for (const r of TOPS.slabs) S.prism(pts([0, 0, ...r]), 158, 159.72, C_LIME, C_LIME);
  { const p = ccw(pts(SUM[2])), e = offset(p, -.45); p.forEach((q, i) => { const a = e[i], b = e[(i + 1) % 4]; if (i !== 0 || true) S.beam([a[0], 160.8, -a[1]], [b[0], 160.8, -b[1]], .9, .45, C_LIME); }); } // stone kerb round the highest floor
  // stair flights: every terrace can be reached on foot
  for (const l of LINKS) { const f = l.f ||= flight(l), put = (u, len, h, w = f.w) => B.box(f.x + f.dx * u, f.h0 - 3, -(f.n + f.dn * u), len, h - f.h0 + 3, w, f.ry, C_BR), s = f.L - f.r; if (s > .1) put(s / 2 - .3, s + .7, f.h0 + .03); for (let i = 0; i < f.k; i++) put(s + (i + .5) * f.g, f.g + .02, lerp(f.h0, f.h1, (i + 1) / f.k) + .02); put(f.L + .25, .55, f.h1 + .03); }
  { const f = LINKS[14].f, u = f.L - .3, v = -1.5; B.box(f.x + f.dx * u + f.dn * v, f.h0 - 3, -(f.n + f.dn * u - f.dx * v), 1.6, f.h1 - f.h0 + 3.03, 1.6, f.ry, C_BR); } // this flight ends a metre short of its terrace: a landing across the gap
  // the two pools
  L.flat(TOPS.pool, 137.4, [.05, .06, .04]); WORLD.pool = { poly: TOPS.pool, y: 139.6 }; for (let i = 0; i < 9; i++) { const a = TOPS.pool[3], b = TOPS.pool[0], t = (i + 1) / 40, m = [lerp(a[0], TOPS.pool[2][0], t), lerp(a[1], TOPS.pool[2][1], t)]; S.box(m[0], 137, -m[1] - 2, .9, 6.1 - i * .42 > .3 ? 6.1 - i * .42 : .3, 3.2, GRY, C_GRAN); }
  L.flat(TOPS.small, 137.3, [.02, .03, .02]);
  // carved stone seat
  { const [x, n] = TOPS.seat, y = 150.4; S.box(x, y - .3, -n, 1.3, .95, 3.4, -.1, C_GRAN); S.box(x - .75, y - .3, -n, .45, 1.6, 3.6, -.1, C_GRAN); for (const s of [-1, 1]) S.box(x + .1, y - .3, -n + s * 1.7, 1.2, 1.25, .3, -.1, C_GRAN); }
  // thatched shelter
  { const [a, b] = TOPS.hut, y = 138.5, dx = b[0] - a[0], dn = b[1] - a[1], l = Math.hypot(dx, dn), ox = -dn / l * 2.3, on = dx / l * 2.3, P = (p, s, h) => [p[0] + ox * s, y + h, -(p[1] + on * s)], c = [.33, .29, .25]; for (const s of [1, -1]) A.quad(P(a, s, 1), P(b, s, 1), P(b, 0, 3.1), P(a, 0, 3.1), c); for (const p of [a, b]) for (const s of [1, -1]) A.box(...P(p, s * .85, 0), .14, 1.5, .14, 0, [.12, .09, .06]); }
  // way across the top for visitors
  const w = WORLD.topStair, q0 = WAY[0], a = [w[0], w[1], w[2]], l0 = [LINKS[0][0], LINKS[0][1]], M = WORLD.g.M, b = [l0[0], LINKS[0][4], -l0[1]];
  { const f = LINKS[0].f; B.box(l0[0] - f.dx * .15, 145, -(l0[1] - f.dn * .15), 1.7, 6, 3, f.ry, C_BR); } // brick landing at the head of the steel stairs
  M.beam([a[0], a[1] - .12, a[2]], [b[0], b[1] - .12, b[2]], 1.6, .12, [.23, .23, .23]); rail(M, cut3(a, b, 2), .75); rail(M, cut3(a, b, 2), -.75); cut3(a, b, 5).forEach(r => ROUTE.push(r)); WORLD.cor.b2 = ROUTE.length;
  [l0, ...WAY].forEach((q, i, l) => { if (!i) return; const p = l[i - 1], m = Math.max(2, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / .5)); cut3([p[0], 0, -p[1]], [q[0], 0, -q[1]], m).forEach(r => { r[1] = Math.max(sumH(r[0], -r[2]), linkH(r[0], -r[2])) + .05; ROUTE.push(r); }); });
}

// ---------- trees ----------
const TREES = []; // garden tree tops for monkeys and birds
function trees() {
  skip(4); const cells = new Map(), O = new THREE.Object3D(), col = new THREE.Color(), KIND = MAT.trees.map((q, k) => q ? k : MAT.trees.findIndex(Boolean));
  // width and height of each kind for a tree of size 1: in the forest, and in the gardens
  const FIT = PLANT.trees.map((t, k) => t && { f: [[3, 2.85][k] / t.w, .98 / t.h], g: [[1.15, 1.2][k] / t.w, 1.05 / t.h] }), keep = (k, M, c) => { if (!cells.has(k)) cells.set(k, []); cells.get(k).push([M, c]); };
  const roadsAll = OSM.roads.map(r => [r, bbox(r)]);
  const blocked = (x, n, m) => {
    const a = ang(x, n), d = Math.hypot(x - RC[0], n - RC[1]) - rimR(a); if (d < 5 + wide(a, -8, 48) * 58) return true;
    if (inside(PLAT, x, n) || lineDist(PLAT, x, n, 1) < 5.5 || (x > 16 && x < 60 && n > 40 && n < 100)) return true;
    if (inside(OSM.clearing, x, n)) return true;
    if (Math.abs(x) < 1000 && inWater(x, n, m * .55)) return true;
    for (const [r, b] of roadsAll) if (x > b[0] - 12 && x < b[2] + 12 && n > b[1] - 12 && n < b[3] + 12 && lineDist(r, x, n) < 7 + m * .3) return true;
    if (x > 225 && x < 300 && n > -560 && n < -400) return true;
    if (x < -735 && x > -960 && n > -50 && n < 130 && noise(x * .03, n * .03) > .25) return true;
    if (d > 20 && ROCKS.some(q => Math.hypot(q[0] - x, q[1] - n) < q[2] * .8)) return true;
    if (WORLD.ramp.some(l => lineDist(l, x, n) < 8)) return true;
    if (WORLD.cit.some(l => lineDist(l, x, n) < 4)) return true;
    if (lineDist(AXIS, x, n) < 7) return true; if (d < 260 && SIDE.some(l => lineDist(l, x, n) < 3.5)) return true;
    return false;
  };
  const SIGHT = PLACES.concat(ANIMALS).filter(p => p.at && p.view[1] < 130).map(p => { const y = ground(p.at[0], p.at[1]) + (p.view[3] || 0), B = p.view[0] * RAD, E = p.view[2] * RAD, k = p.view[1] * 1.15; return [p.at, [p.at[0] + Math.sin(B) * Math.cos(E) * k, p.at[1] + Math.cos(B) * Math.cos(E) * k], y, y + Math.sin(E) * k]; });
  const sees = (x, n, r, h) => SIGHT.some(([a, b, ya, yb]) => { if (segDist(x, n, a, b) > r + 3) return false; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = clamp(((x - a[0]) * (b[0] - a[0]) + (n - a[1]) * (b[1] - a[1])) / l / l, 0, 1); return Math.hypot(x - a[0], n - a[1]) < 7 || ground(x, n) + h > lerp(ya, yb, t) - 1.5; });
  const LEAFY = [[218, 36], [150, 92], [-129, 164], [-655, 63], [262, -478], [-268, 60], [-205, 98]], leafy = (x, n) => { const a = ang(x, n) / RAD, d = Math.hypot(x - RC[0], n - RC[1]) - rimR(a * RAD); return (d < 175 && ((a + 360) % 360) > 112 && ((a + 360) % 360) < 268) || LEAFY.some(q => Math.hypot(q[0] - x, q[1] - n) < 46); };
  const add = (x, n, s, detail) => {
    const y = ground(x, n), kd = KIND[rnd() < .68 ? 0 : 1], F = FIT[kd].f, k = kd + (detail ? 'n' : 'f') + '_' + Math.floor(x / (detail ? 170 : 420)) + '_' + Math.floor(n / (detail ? 170 : 420)), h = rr(.72, 1.05); O.position.set(x, y - .15, -n); O.rotation.set(0, rr(0, 6), 0);
    const a = rr(.85, 1.15), b = rr(.75, 1.1), c = rr(.85, 1.15); O.scale.set(s * a * F[0], s * (h + .85 * b) * F[1], s * c * F[0]); O.updateMatrix(); const t = rnd(); col.setRGB(lerp(.78, 1.3, t), lerp(.85, 1.15, rnd()), lerp(.65, 1.05, rnd())); if (rnd() < .035) col.setRGB(1.75, 1.25, .7);
    const M = O.matrix.clone(); keep(k, M, col.clone()); WORLD.crowns.push([x, y, n, s, col.r, col.g, col.b, kd, M.elements]);
    if (!detail || LOW) return; const h0 = i => hash(Math.floor(x * 7), Math.floor(n * 7), i), e = h0(1) * TAU, X = x + Math.cos(e) * 5, N = n + Math.sin(e) * 5, w = 5 + 3.5 * h0(2), H = 6.5 + 3 * h0(3), t2 = PLANT.trees[kd]; if (blocked(X, N, 1.5) || sees(X, N, 2, 4)) return;
    O.position.set(X, ground(X, N) - H * .5, -N); O.rotation.set(0, h0(4) * TAU, 0); O.scale.set(w / t2.w, H / t2.h, w / t2.w); O.updateMatrix(); const g = .75 + .4 * h0(5); keep(k.replace('n_', 'u_'), O.matrix.clone(), new THREE.Color().setRGB(g, g * 1.02, g * .8));
  }; WORLD.crowns = []; WORLD.garden = [];
  const st = LOW ? 16 : 10.8; for (let x = -640; x < 520; x += st) for (let n = -520; n < 520; n += st) { const X = x + rr(-.45, .45) * st, N = n + rr(-.45, .45) * st, s = rr(.5, .82) * st; if (blocked(X, N, s) || leafy(X, N) || sees(X, N, s, s * 1.8)) continue; const d = Math.hypot(X - RC[0], N - RC[1]); add(X, N, d < 150 ? s * .82 : s, d < 330 || (Math.abs(N) < 230 && X < 0)); }
  const sf = LOW ? 26 : 17; for (let x = -1200; x < 1200; x += sf) for (let n = -1200; n < 1200; n += sf) { const X = x + rr(-.45, .45) * sf, N = n + rr(-.45, .45) * sf, s = rr(.55, .85) * sf; if (X > -645 && X < 515 && N > -525 && N < 515) continue; if (X < -500 && N < -560 && noise(X * .012, N * .012) > .45) continue; if (Math.hypot(X - 262, N - 1000) < 62) { if (rnd() < .8) continue; } if (blocked(X, N, s)) continue; add(X, N, s * .92, false); }
  skip(3465); const place = (x, n, s, y) => {
    y ??= ground(x, n); O.position.set(x, y - .1, -n); O.rotation.set(0, rr(0, 6), 0); O.scale.set(s * rr(.9, 1.15), s * rr(.85, 1.1), s * rr(.9, 1.15)); const t = rnd(), kd = KIND[(rnd() * 3 | 0) === 0 && s > 8.5 && y < 120 ? 0 : 1], F = FIT[kd].g; O.scale.multiply(V3(F[0], F[1], F[0])); O.updateMatrix();
    const M = O.matrix.clone(), c = new THREE.Color().setRGB(lerp(.8, 1.3, t), lerp(.85, 1.2, rnd()), lerp(.6, 1, rnd())); keep(kd + 'g_' + Math.floor(x / 190) + '_' + Math.floor(-n / 190) + (y > 120), M, c); WORLD.garden.push([x, y, n, s, c.r, c.g, c.b, kd, M.elements]); TREES.push([x, y, n, s]);
  };
  const bad = (x, n, m) => inWater(x, n, m) || lineDist(AXIS, x, n) < 6 + m || SIDE.some(l => lineDist(l, x, n) < 2.5) || ROCKS.some(q => Math.hypot(q[0] - x, q[1] - n) < q[2] + 1);
  const inRuin = (u, v, m) => RUINS.some(r => u > r[0] - m && u < r[2] + m && v > r[1] - m && v < r[3] + m);
  let c = 0; for (let i = 0; i < 9000 && c < (LOW ? 170 : 330); i++) { // gardens: sparse on the axis, thicker at the sides
    const x = rr(-655, -168), n = rr(-110, 168); if (!inside(OSM.clearing, x, n) || bad(x, n, 2.2)) continue; const [u, v] = toUV(x, n), V = Math.abs(v); if (inRuin(u, v, 2.5) || V < 23 || (u > 160 && u < 262 && V < 42) || (u > -112 && u < 4 && V < 56 && rnd() < .93) || rnd() < .72 * (1 - sm(24, 62, V))) continue; if (TREES.some(t => Math.hypot(t[0] - x, t[2] - n) < 6.5)) continue; const s = rr(9, 16); if (sees(x, n, s * .42, s)) continue; place(x, n, s); c++;
  }
  for (const [u, v, s] of [[-108, 9, 13], [-60, 22, 14], [-46, -24, 12], [-30, 20, 13], [30, 16, 8], [104, 15, 10], [122, 17, 12], [152, -15, 10], [186, 22, 12], [214, -14, 15], [236, 12, 12], [246, -10, 11], [262, 14, 13], [268, -13, 14], [60, 90, 9], [86, 80, 10], [60, -90, 10], [86, -80, 9]]) { const p = uv(u, v); place(p[0], p[1], s, v * v > 3600 ? level(u) + .2 : undefined); }
  { const st = LOW ? 13 : 9.2; for (let gx = -720; gx < 320; gx += st) for (let gn = -530; gn < 260; gn += st) { const x = gx + rr(-.45, .45) * st, n = gn + rr(-.45, .45) * st; if (!leafy(x, n) || blocked(x, n, 3) || bad(x, n, 1.2)) continue; const s = rr(8, 14.5); if (sees(x, n, s * .42, s)) continue; place(x, n, s * 1.22); } }
  // trees and bushes on the summit edge
  for (const [x, n, y, r] of TOPS.trees) place(x, n, r * rr(1.9, 2.3), y - .3);
  for (let g = 84; g < 236; g += rr(2.4, 5)) { const a = g * RAD, r = edgeR(a) * rr(.9, .975), x = RC[0] + Math.cos(a) * r, n = RC[1] + Math.sin(a) * r; if (g > 128 && rnd() < .42 || sumH(x, n) > capH(x, n) + .2) continue; let X = x, N = n; for (let k = 1; k < 30 && LINKS.some(l => segDist(X, N, [l[0], l[1]], [l[2], l[3]]) < l[6] / 2 + 1.5); k++) { X = RC[0] + Math.cos(a + k * .02) * r; N = RC[1] + Math.sin(a + k * .02) * r; } place(X, N, rr(3, 5.4), Math.min(capH(X, N), sumH(X, N)) - 1.1); }
  seed = 1181701500;
  for (const p of [[20, 95], [54, 88], [57, 70], [24, 104]]) place(p[0], p[1], rr(7, 10), 84.6);
  // one flat picture for each tree, drawn square by square
  const quad = new THREE.PlaneGeometry(2, 2), v = new THREE.Vector3(); for (const [k, l] of cells) {
    const b = new THREE.Box3(); l.forEach(t => b.expandByPoint(v.setFromMatrixPosition(t[0]))); const g = new THREE.BufferGeometry(); for (const a of ['position', 'normal']) g.setAttribute(a, quad.attributes[a]); g.setIndex(quad.index); g.boundingSphere = b.getBoundingSphere(new THREE.Sphere()); g.boundingSphere.radius += 26;
    const q = MAT.trees[+k[0]], m = new THREE.InstancedMesh(g, q.far, l.length); l.forEach((t, i) => { m.setMatrixAt(i, t[0]); m.setColorAt(i, t[1]); }); m.receiveShadow = true; m.castShadow = k[1] !== 'u'; m.customDepthMaterial = q.dep; m.matrixAutoUpdate = false; scene.add(m);
  }
  // the same trees close up: trunk and limbs, and two crossed pictures for each bunch of leaves
  WORLD.kinds = MAT.trees.map(q => { if (!q) return null; const t = q.t, un = (s, T) => new T(Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer), p = Float32Array.from(un(t.v, Int16Array), c => c * t.sc), wood = new THREE.BufferGeometry(), c = new Float32Array(p.length); for (let i = 0; i < c.length; i += 3) { c[i] = .2; c[i + 1] = .155; c[i + 2] = .115; }
    wood.setAttribute('position', new THREE.BufferAttribute(p, 3)); wood.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from(un(t.n, Int8Array), c => c / 127), 3)); wood.setAttribute('color', new THREE.BufferAttribute(c, 3)); wood.setIndex(new THREE.BufferAttribute(un(t.i, Uint16Array), 1));
    const L = []; for (let i = 0; i < t.c.length; i += 4) { const [x, y, z, r] = t.c.slice(i, i + 4), d = V3(x - t.axis[0], y - t.axis[1], z - t.axis[2]).normalize(), a = hash(i, 3, 1) * TAU; L.push([x, y, z, d, d.clone().add(V3(Math.cos(a), hash(i, 5, 1) - .5, Math.sin(a)).multiplyScalar(.5)), r * t.rr, i / 4]); if (!LOW || i % 8) L.push([x, y, z, d, V3(-d.z, .35, d.x).add(V3(Math.sin(a), 0, Math.cos(a)).multiplyScalar(.35)), r * t.rr, i / 4 + 3]); }
    return { wood, leaf: cards(L), q }; });
}
// pictures of leaf bunches: [x, y, z, way out of the tree, way the picture faces, half size, which of the eight]
function cards(L) {
  const p = [], nn = [], u = [], x = []; for (const [X, Y, Z, d, f, h, t] of L) { const n = f.clone().normalize(), r = V3(0, 1, 0).cross(n); if (r.lengthSq() < .01) r.set(1, 0, 0); r.normalize(); const up = n.clone().cross(r), a = (hash(t, 7, 2) - .5) * 1.3, C = Math.cos(a) * h, S = Math.sin(a) * h, b = p.length / 3, k = t % 8; for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const e = i * C - j * S, g = i * S + j * C; p.push(X + r.x * e + up.x * g, Y + r.y * e + up.y * g, Z + r.z * e + up.z * g); nn.push(d.x, d.y, d.z); u.push((k % 4 + (i + 1) / 2) / 4, ((k >> 2) + (1 - j) / 2) / 2); } x.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(x); return g;
}

// ---------- water ----------
const WU = { uT: U.uT, tN: U.tN, tEnv: { value: null }, sunD: { value: V3(0, 1, 0) }, sunC: { value: new THREE.Color() }, amb: { value: new THREE.Color() }, fogC: { value: new THREE.Color() }, fogD: { value: .0002 }, uRain: { value: 0 }, fo: { value: FOUNT.map(f => new THREE.Vector4(f.at[0], 0, -f.at[1], 1)) } };
function waters() {
  const v = [], c = [], f = [], x = []; const add = (poly, y, col, fl) => { const q = ccw(poly), t = THREE.ShapeUtils.triangulateShape(q.map(p => new THREE.Vector2(...p)), []), k = v.length / 3; q.forEach(p => { v.push(p[0], typeof y === 'function' ? y(p) : y, -p[1]); c.push(...col); f.push(fl[0] * .991 + fl[1] * .134, fl[0] * .134 - fl[1] * .991); }); t.forEach(q => x.push(k + q[0], k + q[1], k + q[2])); };
  for (const p of POOLS) { if (p.island) { const o = p.ring, s = new THREE.Shape(ccw(p.poly).map(q => new THREE.Vector2(...q))); s.holes.push(new THREE.Path(p.island.map(q => new THREE.Vector2(...q)))); const g = new THREE.ShapeGeometry(s), k = v.length / 3, a = g.attributes.position; for (let i = 0; i < a.count; i++) { v.push(a.getX(i), p.level, -a.getY(i)); c.push(...p.col); f.push(0, 0); } g.index.array.forEach(i => x.push(k + i)); } else add(p.ring, p.follow ? q => p.gy(q) - p.drop : p.level, p.col, p.flow); }
  add(WORLD.pool.poly, WORLD.pool.y, hex('#4a5a40'), [0, 0]); add(WORLD.cis.poly, WORLD.cis.y, C_POOL, [0, 0]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('flow', new THREE.Float32BufferAttribute(f, 2)); g.setIndex(x);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: WU, transparent: true, side: THREE.DoubleSide, vertexShader: 'attribute vec3 color; attribute vec2 flow; varying vec3 vC,vW; varying vec2 vF; void main(){vC=color;vF=flow;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `precision highp sampler3D; uniform sampler3D tN; uniform samplerCube tEnv; uniform float uT,uRain,fogD; uniform vec3 sunD,sunC,amb,fogC; uniform vec4 fo[4]; varying vec3 vC,vW; varying vec2 vF;
      float N(vec3 p){return texture(tN,p*.0625).a;}
      float H(vec2 p){vec2 f=vF*uT*1.6; float sp=length(vF); return N(vec3((p-f)*1.1,uT*.35))*.6+N(vec3((p-f*1.4)*3.1+9.,uT*.6))*.28*(1.+sp)+N(vec3(p*9.,uT*2.4))*.3*uRain;}
      void main(){ vec2 q=vW.xz; float d=length(cameraPosition-vW), e=.05, A=(.05+.09*length(vF)+.08*uRain)*clamp(1.2-d/900.,.15,1.); float h=H(q); vec2 gr=vec2(H(q+vec2(e,0.))-h,H(q+vec2(0.,e))-h)/e*A;
        float foam=0.; for(int i=0;i<4;i++){vec2 r=q-fo[i].xz; float l=length(r); if(l<14.){float w=exp(-l*.38)*fo[i].w; gr+=r/max(l,.1)*cos(l*5.2-uT*7.)*w*.38; foam+=w*smoothstep(2.3,.6,l)*(.35+.9*N(vec3(q*4.,uT*3.)));}}
        vec3 n=normalize(vec3(-gr.x,1.,-gr.y)), V=normalize(cameraPosition-vW); if(V.y<0.)n=-n; float fr=.035+.965*pow(1.-max(dot(n,V),0.),4.6); vec3 r=reflect(-V,n); r.y=abs(r.y)+.02;
        vec3 env=mix(pow(max(textureCube(tEnv,r).rgb,0.),vec3(2.2)),fogC,.28); float al=smoothstep(.5,.66,N(vec3(q*.12,3.))*.6+N(vec3(q*.9,1.))*.4)*step(length(vF),.01);
        vec3 c=vC*(amb*1.1+sunC*max(sunD.y,.05)*.42); c=mix(c,c*vec3(1.1,1.35,.7),al*.6); c=mix(c,env,clamp(fr*1.05+.06,0.,1.)); c+=sunC*pow(max(dot(r,sunD),0.),420.)*2.2; c=mix(c,(amb+sunC*.5)*.95,clamp(foam,0.,.85));
        c=mix(fogC,c,exp(-d*d*fogD*fogD)); gl_FragColor=vec4(c,.93);
        #include <tonemapping_fragment>
        #include <encodings_fragment>
      }` })); m.renderOrder = 2; scene.add(m); WORLD.water = m;
  lilies();
}
function lilies() {
  const sp = []; for (const [p, n] of [[POOLS[0], 70], [POOLS[1], 60], [POOLS[2], 55], [POOLS[3], 36], [POOLS.find(q => q.poly.length === 8 && q.wall === 1.3), 26], [POOLS.find(q => q.island), 60]]) { const b = bbox(p.poly), cx = rr(b[0], b[2]), cn = rr(b[1], b[3]); for (let i = 0, k = 0; i < 2000 && k < n; i++) { const x = rr(b[0], b[2]), y = rr(b[1], b[3]); if (!inside(p.poly, x, y) || (p.island && inside(offset(p.island, 1.5), x, y)) || lineDist(p.poly, x, y, 1) < 1 || noise(x * .16 + 4, y * .16) < .5) continue; sp.push([x, p.level + .03, -y]); k++; } }
  const s = new THREE.Shape(); s.absarc(0, 0, 1, .22, TAU - .22); s.lineTo(0, 0); const pad = new THREE.ShapeGeometry(s, 9); pad.rotateX(-Math.PI / 2);
  const F = new Geo(); for (let k = 0; k < 2; k++) for (let i = 0; i < 8; i++) { const a = (i + k * .5) / 8 * TAU, r = .9 - k * .3, c = k ? [.95, .75, .8] : [.85, .42, .6]; F.loft([{ p: [Math.cos(a) * .1, 0, Math.sin(a) * .1], a: .04, b: .02 }, { p: [Math.cos(a) * r * .55, .3 + k * .15, Math.sin(a) * r * .55], a: .2, b: .03 }, { p: [Math.cos(a) * r, .65 + k * .2, Math.sin(a) * r], a: .02, b: .01 }], 6, c); } F.ball(0, .25, 0, .16, .16, .16, [.9, .65, .1], 8);
  const O = new THREE.Object3D(), mk = (g, mat, l, f) => { const m = white(new THREE.InstancedMesh(g, mat, l.length)); l.forEach((p, i) => { O.position.set(...p); f(O, i); O.updateMatrix(); m.setMatrixAt(i, O.matrix); }); m.receiveShadow = true; m.renderOrder = 3; m.frustumCulled = false; scene.add(m); };
  mk(pad, patch(new THREE.MeshStandardMaterial({ color: new THREE.Color('#5c7f38').convertSRGBToLinear(), roughness: .6, side: THREE.DoubleSide }), 'diffuseColor.rgb*=.7+.6*F2(P*3.);'), sp, o => { o.rotation.set(0, rr(0, 6), 0); o.scale.setScalar(rr(.3, .72)); });
  mk(F.geo(), MAT.any, sp.filter((_, i) => i % 5 === 0), o => { o.rotation.set(0, rr(0, 6), 0); o.scale.setScalar(rr(.3, .48)); });
}

function farLand() {
  const N = 256, rs = [1120, 1200, 1500, 2000, 2700, 3600, 4500, 5200, 5700, 6100, 6500, 6900, 7400, 8200, 9200, 10500, 12000, 14000], v = [], x = [];
  const hills = [[-5200, 6200, 480, 1300], [-1500, 9000, 260, 1500], [3800, 7200, 330, 1500], [6800, 2500, 380, 1700], [7200, -3200, 520, 1900], [3000, -7600, 430, 1800], [-2270, -6410, 560, 470], [-1700, -6750, 330, 420], [-1050, -6700, 300, 620], [-200, -6850, 250, 560], [-3800, -5650, 360, 430], [-4500, -6300, 210, 620], [-7200, -2200, 230, 1600], [2300, 2500, 90, 600], [2700, -1700, 80, 560], [-3400, 3100, 70, 620]];
  rs.forEach((r, j) => { for (let i = 0; i < N; i++) { const a = i / N * TAU, X = Math.cos(a) * r, n = Math.sin(a) * r; let y = dem(clamp(X, -1190, 1190), clamp(n, -990, 1190)); y = lerp(y, 6, sm(1150, 1800, r)) + (r < 1210 ? -7 + (r > 1150 ? 9 : 0) : 7) + (fbm(X * .0011, n * .0011, 0, 3) - .5) * 70 * sm(1500, 3500, r); for (const h of hills) y += h[2] * .72 * bell(Math.hypot(X - h[0], n - h[1]), 0, h[3]) * (.35 + 1.3 * fbm(X * .0016 + 5, n * .0016, 0, 3)); v.push(X, y, -n); } });
  for (let j = 0; j < rs.length - 1; j++) for (let i = 0; i < N; i++) { const a = j * N + i, b = j * N + (i + 1) % N; x.push(a, a + N, b + N, a, b + N, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(x); g.computeVertexNormals(); const m = new THREE.Mesh(g, MAT.far); m.renderOrder = 1; scene.add(m);
}
