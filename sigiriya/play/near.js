'use strict';
// What is close to the viewer: solid things to stand on and bump into, grass, ferns, stones, flowers and leafy trees.

// ---------- triangles of the walls, stairs and rocks, sorted into squares of the ground ----------
const SOLID = {
  C: 2.5, W: 960, kind: -1, ny: 1,
  build() {
    const src = WORLD.solid.map((m, k) => [m.geometry, null, k]); src.push([WORLD.rock.geometry, null, 7]);
    const how = [[1, .4], [5, .8], [9, .2], [14, .6]]; WORLD.boul.forEach((l, k) => { if (l.length) { const g = BL.mk(...how[k], LOW ? 3 : 4); l.forEach(M => src.push([g, M, 7])); } });
    let n = 0; const size = g => (g.index ? g.index.count : g.attributes.position.count) / 3; for (const s of src) n += size(s[0]);
    const T = this.T = new Float32Array(n * 9), K = this.K = new Uint8Array(n), v = V3(), W = this.W, C = this.C, cnt = new Uint32Array(W * W + 1), cell = q => clamp(Math.floor((q + 1200) / C), 0, W - 1); let o = 0;
    for (const [g, M, k] of src) { const p = g.attributes.position, ix = g.index && g.index.array, m = size(g) * 3; for (let i = 0; i < m; i++) { v.fromBufferAttribute(p, ix ? ix[i] : i); if (M) v.applyMatrix4(M); T[o * 3] = v.x; T[o * 3 + 1] = v.y; T[o * 3 + 2] = v.z; if (o % 3 === 0) K[o / 3] = k; o++; } }
    const each = f => { for (let i = 0; i < n; i++) { const a = i * 9, x0 = cell(Math.min(T[a], T[a + 3], T[a + 6])), x1 = cell(Math.max(T[a], T[a + 3], T[a + 6])), z0 = cell(Math.min(T[a + 2], T[a + 5], T[a + 8])), z1 = cell(Math.max(T[a + 2], T[a + 5], T[a + 8])); for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) f(z * W + x, i); } };
    each(c => cnt[c + 1]++); for (let i = 0; i < W * W; i++) cnt[i + 1] += cnt[i]; const L = this.L = new Uint32Array(cnt[W * W]), at = cnt.slice(); each((c, i) => { L[at[c]++] = i; }); this.S = cnt;
    // trunks and trees by square of 8 m
    this.trunks = new Map(); const put = (x, n, r, y) => { const id = Math.floor(x / 8) + '_' + Math.floor(n / 8); (this.trunks.get(id) || this.trunks.set(id, []).get(id)).push([x, n, r, y]); }; for (const [x, y, n, s] of TREES) put(x, n, s * .034, y); for (const [x, y, n, s] of WORLD.crowns) put(x, n, s * 1.65 * .034, y);
  },
  // highest surface at a point that is not above yMax; sets kind to what it is
  floor(x, z, yMax) {
    const { T, S, L, W, C } = this, c = clamp(Math.floor((z + 1200) / C), 0, W - 1) * W + clamp(Math.floor((x + 1200) / C), 0, W - 1); let best = -1e9; this.kind = -1;
    for (let q = S[c]; q < S[c + 1]; q++) {
      const a = L[q] * 9, x0 = T[a], z0 = T[a + 2], x1 = T[a + 3] - x0, z1 = T[a + 5] - z0, x2 = T[a + 6] - x0, z2 = T[a + 8] - z0, d = x1 * z2 - x2 * z1; if (Math.abs(d) < 1e-7) continue; const px = x - x0, pz = z - z0, u = (px * z2 - x2 * pz) / d, w = (x1 * pz - px * z1) / d; if (u < -1e-4 || w < -1e-4 || u + w > 1.0001) continue;
      const y = T[a + 1] + u * (T[a + 4] - T[a + 1]) + w * (T[a + 7] - T[a + 1]); if (y > best && y <= yMax) { best = y; this.kind = this.K[L[q]]; }
    } return best;
  },
  // moves p out of walls; p is the feet, the body is a column of radius R
  push(p, R = .34) {
    const { T, S, L, W, C } = this; let hit = false;
    for (let it = 0; it < 3; it++) { let any = false; const x0 = clamp(Math.floor((p.x - R + 1200) / C), 0, W - 1), x1 = clamp(Math.floor((p.x + R + 1200) / C), 0, W - 1), z0 = clamp(Math.floor((p.z - R + 1200) / C), 0, W - 1), z1 = clamp(Math.floor((p.z + R + 1200) / C), 0, W - 1);
      for (let cz = z0; cz <= z1; cz++) for (let cx = x0; cx <= x1; cx++) for (let q = S[cz * W + cx]; q < S[cz * W + cx + 1]; q++) {
        const a = L[q] * 9, ya = T[a + 1], yb = T[a + 4], yc = T[a + 7]; if (Math.max(ya, yb, yc) < p.y + .62 || Math.min(ya, yb, yc) > p.y + 1.75) continue;
        if (Math.min(T[a], T[a + 3], T[a + 6]) > p.x + R || Math.max(T[a], T[a + 3], T[a + 6]) < p.x - R || Math.min(T[a + 2], T[a + 5], T[a + 8]) > p.z + R || Math.max(T[a + 2], T[a + 5], T[a + 8]) < p.z - R) continue;
        for (const h of [.9, 1.42]) { near3(T, a, p.x, p.y + h, p.z); const dx = p.x - NP[0], dy = p.y + h - NP[1], dz = p.z - NP[2], dh = Math.hypot(dx, dz), r2 = R * R - dy * dy; if (r2 <= 0) continue; const r = Math.sqrt(r2); if (dh >= r) continue; if (dh > 1e-4) { const k = (r - dh) / dh; p.x += dx * k; p.z += dz * k; any = hit = true; } }
      } if (!any) break; }
    const i = Math.floor(p.x / 8), j = Math.floor(-p.z / 8); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const t of this.trunks.get(i + a + '_' + (j + b)) || []) { if (Math.abs(p.y - t[3]) > 3) continue; const dx = p.x - t[0], dz = p.z + t[1], d = Math.hypot(dx, dz), r = t[2] + R * .7; if (d < r && d > 1e-4) { p.x += dx / d * (r - d); p.z += dz / d * (r - d); hit = true; } }
    return hit;
  }
};
const NP = [0, 0, 0];
function near3(T, a, px, py, pz) { // nearest point of a triangle
  const ax = T[a], ay = T[a + 1], az = T[a + 2], bx = T[a + 3], by = T[a + 4], bz = T[a + 5], cx = T[a + 6], cy = T[a + 7], cz = T[a + 8], abx = bx - ax, aby = by - ay, abz = bz - az, acx = cx - ax, acy = cy - ay, acz = cz - az, set = (x, y, z) => { NP[0] = x; NP[1] = y; NP[2] = z; };
  const d1 = abx * (px - ax) + aby * (py - ay) + abz * (pz - az), d2 = acx * (px - ax) + acy * (py - ay) + acz * (pz - az); if (d1 <= 0 && d2 <= 0) return set(ax, ay, az);
  const d3 = abx * (px - bx) + aby * (py - by) + abz * (pz - bz), d4 = acx * (px - bx) + acy * (py - by) + acz * (pz - bz); if (d3 >= 0 && d4 <= d3) return set(bx, by, bz);
  const vc = d1 * d4 - d3 * d2; if (vc <= 0 && d1 >= 0 && d3 <= 0) { const v = d1 / (d1 - d3 || 1); return set(ax + abx * v, ay + aby * v, az + abz * v); }
  const d5 = abx * (px - cx) + aby * (py - cy) + abz * (pz - cz), d6 = acx * (px - cx) + acy * (py - cy) + acz * (pz - cz); if (d6 >= 0 && d5 <= d6) return set(cx, cy, cz);
  const vb = d5 * d2 - d1 * d6; if (vb <= 0 && d2 >= 0 && d6 <= 0) { const w = d2 / (d2 - d6 || 1); return set(ax + acx * w, ay + acy * w, az + acz * w); }
  const va = d3 * d6 - d5 * d4; if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / (d4 - d3 + d5 - d6 || 1); return set(bx + (cx - bx) * w, by + (cy - by) * w, bz + (cz - bz) * w); }
  const k = 1 / (va + vb + vc || 1), v = vb * k, w = vc * k; set(ax + abx * v + acx * w, ay + aby * v + acy * w, az + abz * v + acz * w);
}

// ---------- plants and stones round the viewer ----------
const NEAR = {
  layers: [], at: V3(1e9, 0, 0),
  init() {
    SOLID.build(); const sc = scene, g1 = c => Math.pow(c / 255, 2.2);
    // one tuft: narrow blades that bend outward, dark at the root
    const tuft = (n, r, h0, h1, w, tip) => { const p = [], c = [], x = [], nr = []; for (let i = 0; i < n; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * r, X = Math.cos(a) * d, Z = Math.sin(a) * d, h = rr(h0, h1), t = rnd() * TAU, bx = Math.cos(t), bz = Math.sin(t), l = rr(.15, .6) * h, W = w * rr(.7, 1.3), b = p.length / 3, k = rr(.8, 1.2); for (const [f, s] of [[0, 1], [.5, .8], [1, 0]]) for (const q of s ? [-1, 1] : [0]) { p.push(X + bx * l * f * f - bz * q * W * s, h * f, Z + bz * l * f * f + bx * q * W * s); const v = (.3 + .9 * f) * k; c.push(v * lerp(1, tip[0], f), v * lerp(1, tip[1], f), v * lerp(1, tip[2], f)); nr.push(bx * .25, 1, bz * .25); } x.push(b, b + 1, b + 3, b, b + 3, b + 2, b + 2, b + 3, b + 4); } return geom(p, nr, c, x); };
    const geom = (p, n, c, x) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); if (c) g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(x); return g; };
    // crossed pictures of real clumps: [x, z, turn, picture, size], or lying nearly flat
    const clump = l => { const p = [], c = [], u = [], x = [], n = []; for (const [X, Z, a, k, s, flat] of l) { const b = p.length / 3, w = PLANT.small[k].s * s, ca = Math.cos(a), sa = Math.sin(a), U0 = (k % 4) / 4, V0 = k > 3 ? .5 : 0, e = .004; for (const [i, j] of [[-.5, 0], [.5, 0], [.5, 1], [-.5, 1]]) { if (flat) { const q = j - .5; p.push(X + (ca * i - sa * q) * w, .03 + .1 * w * (j + i), Z + (sa * i + ca * q) * w); c.push(1, 1, 1); } else { p.push(X + ca * i * w - sa * j * w * .12, j * w, Z + sa * i * w + ca * j * w * .12); const v = j ? 1.3 : .5; c.push(v, v, v); } u.push(U0 + e + (i + .5) * (.25 - 2 * e), V0 + .5 - e - j * (.5 - 2 * e)); n.push(0, 1, 0); } x.push(b, b + 1, b + 2, b, b + 2, b + 3); } const g = geom(p, n, c, x); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); return g; };
    const grass = clump([[0, 0, .3, 0, 2], [.12, .1, 1.4, 1, 1.9], [-.1, .06, 2.45, 3, 2]]), tall = clump([[0, 0, .2, 2, 2.5], [.1, .05, 1.25, 2, 2.2], [-.1, .12, 2.3, 1, 2.4]]), weed = clump([[0, 0, 0, 4, 1.5, 1], [.4, .3, 2, 5, 1.6, 1]]), shrub = clump([[0, 0, .4, 6, 1.9], [.08, .05, 1.5, 7, 2], [-.06, .1, 2.6, 6, 1.7]]);
    const flower = (() => { const p = [], c = [], x = [], n = []; for (let k = 0; k < 4; k++) { const a = rnd() * TAU, X = Math.cos(a) * rr(.03, .16), Z = Math.sin(a) * rr(.03, .16), h = rr(.14, .3); let b = p.length / 3; p.push(X * .7 - .004, 0, Z * .7, X * .7 + .004, 0, Z * .7, X, h, Z); for (let i = 0; i < 3; i++) { c.push(.1, .2, .05); n.push(0, 1, 0); } x.push(b, b + 1, b + 2); for (let i = 0; i < 5; i++) { b = p.length / 3; const t = i / 5 * TAU + a, r = .032; p.push(X, h, Z, X + Math.cos(t - .5) * r, h + .012, Z + Math.sin(t - .5) * r, X + Math.cos(t) * r * 1.45, h + .006, Z + Math.sin(t) * r * 1.45, X + Math.cos(t + .5) * r, h + .012, Z + Math.sin(t + .5) * r); c.push(1, .62, .05); for (let j = 0; j < 3; j++) c.push(9, 9, 9); for (let j = 0; j < 4; j++) n.push(0, 1, 0); x.push(b, b + 1, b + 2, b, b + 2, b + 3); } } return geom(p, n, c.map(v => v === 9 ? 1 : v), x); })();
    const SPOTS = PLACES.concat(ANIMALS).filter(p => p.at).map(p => p.at);
    const pebble = BL.mk(3, .5, 1), bush = (() => { const L = [], m = LOW ? 7 : 13; for (let i = 0; i < m; i++) { const a = i * 2.4, h = (i + .5) / m, r = .36 * Math.sqrt(1 - h * h * .8), d = V3(Math.cos(a) * r, .12 + h * .5, Math.sin(a) * r); L.push([d.x, d.y, d.z, d.clone().setY(d.y + .25).normalize(), V3(Math.cos(a), h * 1.4, Math.sin(a)), rr(.24, .34), i]); } return cards(L); })();
    // ground under a point: [height, red, green, blue, how grassy], or nothing when brick, rock or water is there
    const under = (x, n, hi) => {
      let h = WORLD.H(x, n); const y = SOLID.floor(x, -n, hi ? 1e4 : h + 2.6); if (y > h + .03) return SOLID.kind === 2 ? [y, .125, .2, .045, 1] : null; if (hi) return null;
      const s = soil(x, n); if (!s) return null; const r = g1(s[0]), g = g1(s[1]), b = g1(s[2]); return [h, r, g, b, sm(0, .06, g - r * .93)];
    };
    const layer = (size, R, cap, geo, mat, fill, solidColor) => { const near = []; const m = Math.ceil(R / size) + 1; for (let i = -m; i <= m; i++) for (let j = -m; j <= m; j++) near.push([i, j, Math.hypot(i, j)]); near.sort((a, b) => a[2] - b[2]); this.layers.push({ size, R, cap, geo, mat, fill, near, live: new Map(), free: [], solidColor }); };
    const put = (m, k, x, y, n, s, sy, a, r, g, b, tx = 0) => { const e = m.instanceMatrix.array, o = k * 16, c = Math.cos(a), d = Math.sin(a); e.fill(0, o, o + 16); e[o] = c * s; e[o + 1] = tx * s; e[o + 2] = -d * s; e[o + 5] = sy; e[o + 8] = d * s; e[o + 10] = c * s; e[o + 12] = x; e[o + 13] = y; e[o + 14] = -n; e[o + 15] = 1; const q = m.instanceColor.array; q[k * 3] = r; q[k * 3 + 1] = g; q[k * 3 + 2] = b; };
    const mul = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    U.uG.value = LOW ? 26 : 46;
    // the picture keeps its own green, pulled towards the colour of the ground
    const tint = (q, k) => { const l = (q[1] + q[2] * 2 + q[3]) / 4 || .1, f = i => k * lerp(1, clamp(q[i] / l, .4, 1.8) * [1.1, .88, 1.6][i - 1], .5) * lerp(1, clamp(l / .1, .7, 1.9), .7); return [f(1), f(2), f(3)]; };
    layer(8, U.uG.value, LOW ? 100 : 270, grass, MAT.herb, (m, x0, n0, id, hi) => { const r = mul(id); let k = 0; for (let i = 0; i < m.cap; i++) { const x = x0 + r() * 8, n = n0 + r() * 8, z = r(), q = under(x, n, hi); if (!q || q[4] < .12 || z > .2 + q[4] * .9) continue; const t = .55 + .8 * noise(x * .35, n * .35), s = (.6 + .55 * r()) * (.6 + .4 * q[4]) * t; put(m, k++, x, q[0] - .02, n, s, s * (.75 + .45 * r()), r() * TAU, ...tint(q, 1.5 + .7 * r())); } return k; });
    layer(16, LOW ? 30 : 52, LOW ? 18 : 60, tall, MAT.herb, (m, x0, n0, id, hi) => { const r = mul(id + 3); let k = 0; if (hi) return 0; for (let i = 0; i < m.cap; i++) { const x = x0 + r() * 16, n = n0 + r() * 16, z = r(), q = under(x, n); if (!q || q[4] < .25 || noise(x * .08 + 11, n * .08) < .56 || lineDist(AXIS, x, n) < 26) continue; const s = .7 + .6 * z; put(m, k++, x, q[0] - .03, n, s, s * (.8 + .4 * r()), r() * TAU, ...tint(q, 1.2 + .5 * r())); } return k; });
    layer(16, LOW ? 26 : 48, LOW ? 8 : 26, weed, MAT.weed, (m, x0, n0, id, hi) => { const r = mul(id + 5); let k = 0; if (hi) return 0; for (let i = 0; i < m.cap; i++) { const x = x0 + r() * 16, n = n0 + r() * 16, z = r(), q = under(x, n); if (!q || q[4] < .1 || noise(x * .12 + 40, n * .12) < .5) continue; const s = .6 + .9 * z; put(m, k++, x, q[0], n, s, s, r() * TAU, ...tint(q, 1.1 + .5 * r())); } return k; });
    layer(16, LOW ? 26 : 50, LOW ? 6 : 18, shrub, MAT.weed, (m, x0, n0, id, hi) => { const r = mul(id + 9); let k = 0; if (hi) return 0; for (let i = 0; i < m.cap; i++) { const x = x0 + r() * 16, n = n0 + r() * 16, z = r(), q = under(x, n); if (!q || q[4] < .3 || noise(x * .1 + 90, n * .1) < .58 || lineDist(AXIS, x, n) < 9) continue; const s = .7 + .6 * z, y = 1.1 + .4 * r(); put(m, k++, x, q[0] - .03, n, s, s, r() * TAU, y, y, y); } return k; });
    layer(8, 30, LOW ? 10 : 22, flower, MAT.grass, (m, x0, n0, id, hi) => { const r = mul(id + 7), w = [[.95, .92, .85], [.95, .62, .08], [.62, .3, .75], [.9, .4, .5]]; let k = 0; for (let i = 0; i < m.cap; i++) { const x = x0 + r() * 8, n = n0 + r() * 8, f = noise(x * .13 + 60, n * .13), z = r(); if (f < .56) continue; const q = under(x, n, hi); if (!q || q[4] < .6) continue; const c = w[Math.floor(noise(x * .03 + 9, n * .03) * 7.9) % 4], s = .8 + .6 * z; put(m, k++, x, q[0], n, s, s, r() * TAU, ...c); } return k; });
    layer(8, 34, LOW ? 16 : 36, pebble, MAT.boulder, (m, x0, n0, id, hi) => { const r = mul(id + 13); let k = 0; for (let i = 0; i < m.cap; i++) { const x = x0 + r() * 8, n = n0 + r() * 8, z = r(), q = under(x, n, hi), path = q && q[1] > .3; if (!q || z < q[4] * .75 || (path && z < .72)) continue; const s = path ? .012 + .035 * r() * r() : .02 + .15 * Math.pow(r(), 5) + .025 * r(); put(m, k++, x, q[0] + s * .15, n, s * 1.25, s, r() * TAU, 1, 1, 1); } return k; });
    const forest = (x, n, q) => q[2] < .115 && q[4] > .05 && lineDist(AXIS, x, n) > 4.5;
    layer(16, LOW ? 40 : 70, LOW ? 5 : 11, bush, MAT.leafB, (m, x0, n0, id, hi) => { const r = mul(id + 34); let k = 0; if (hi) return 0; for (let i = 0; i < m.cap; i++) { const x = x0 + r() * 16, n = n0 + r() * 16, z = r(), q = under(x, n); if (!q || !forest(x, n, q) || noise(x * .06 + 70, n * .06) < .42 || SPOTS.some(p => (p[0] - x) ** 2 + (p[1] - n) ** 2 < 90)) continue; const s = 1.2 + 1.6 * z, t = .7 + .5 * r(); put(m, k++, x, q[0] - .05, n, s, s * (.8 + .3 * r()), r() * TAU, t, t * 1.02, t * .8); } return k; });
    // leafy trees that stand in for the simple crowns near the viewer
    this.max = LOW ? 90 : 260; this.all = WORLD.crowns.concat(WORLD.garden); this.twins = WORLD.kinds.map(k => k && [[k.wood, MAT.barkN, 0], [k.leaf, k.q.leaf, 1]].map(([g, mat, leaf]) => { const m = new THREE.InstancedMesh(g, mat, this.max); m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true; m.count = 0; m.matrixAutoUpdate = false; if (leaf) { m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(this.max * 3), 3); m.customDepthMaterial = k.q.ld; } sc.add(m); return m; }));
  },
  trees(c) {
    const R = U.uNear.value ? U.uNear.value + 12 : 0, n = this.twins.map(() => 0); if (R) { const l = this.all, X = c.x, N = -c.z; for (let i = 0; i < l.length; i++) { const t = l[i], dx = t[0] - X, dn = t[2] - N; if (dx > R || dx < -R || dn > R || dn < -R) continue; const dy = t[1] - c.y; if (dx * dx + dn * dn + dy * dy > R * R) continue; const k = t[7], j = n[k]; if (j >= this.max) continue; n[k]++; for (const m of this.twins[k]) m.instanceMatrix.array.set(t[8], j * 16); const q = this.twins[k][1].instanceColor.array; q[j * 3] = t[4]; q[j * 3 + 1] = t[5]; q[j * 3 + 2] = t[6]; } }
    this.twins.forEach((p, k) => p && p.forEach((m, i) => { m.count = n[k]; m.instanceMatrix.needsUpdate = true; if (i) m.instanceColor.needsUpdate = true; }));
  },
  // called every frame; fills a few squares at a time so that walking stays smooth
  update(c, high, all) {
    const end = performance.now() + (all ? 4000 : 2.2), on = high < 75, hi = c.y > 120 && Math.hypot(c.x - RC[0], -c.z - RC[1]) < 125; if (all || this.at.distanceTo(c) > 5) { this.at.copy(c); this.trees(c); }
    for (const l of this.layers) {
      if (!on) { if (l.on) { l.live.forEach(m => m.visible = false); l.on = false; } continue; } if (!l.on) { l.on = true; l.live.forEach(m => m.visible = m.count > 0); }
      const I = Math.floor(c.x / l.size), J = Math.floor(-c.z / l.size), key = I + '_' + J + hi; if (key === l.key && l.full) continue; if (key !== l.key) { l.key = key; for (const [id, m] of l.live) if (m.hi !== hi || Math.hypot((m.i - I) * l.size, (m.j - J) * l.size) > l.R + l.size * 1.6) { m.visible = false; l.live.delete(id); l.free.push(m); } }
      l.full = true; for (const [a, b, d] of l.near) {
        if (d * l.size > l.R + l.size * .7) break; const i = I + a, j = J + b, id = i * 4096 + j; if (l.live.has(id)) continue; if (performance.now() > end) { l.full = false; break; }
        let m = l.free.pop(); if (!m) { const g = new THREE.BufferGeometry(); for (const q in l.geo.attributes) g.setAttribute(q, l.geo.attributes[q]); g.setIndex(l.geo.index); g.boundingSphere = new THREE.Sphere(V3(0, 0, 0), 1); m = new THREE.InstancedMesh(g, l.mat, l.cap); m.cap = l.cap; m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(l.cap * 3), 3); m.receiveShadow = true; m.matrixAutoUpdate = false; scene.add(m); }
        m.i = i; m.j = j; m.hi = hi; m.count = l.fill(m, i * l.size, j * l.size, hash(i, j, 5) * 1e9 | 0, hi); m.visible = m.count > 0; const e = m.instanceMatrix.array; let y0 = 1e9, y1 = -1e9; for (let k = 0; k < m.count; k++) { const y = e[k * 16 + 13]; if (y < y0) y0 = y; if (y > y1) y1 = y; } m.geometry.boundingSphere.center.set((i + .5) * l.size, (y0 + y1) / 2 + .4, -(j + .5) * l.size); m.geometry.boundingSphere.radius = Math.hypot(l.size * .72, (y1 - y0) / 2 + 2); m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; l.live.set(id, m);
      }
    }
  }
};
