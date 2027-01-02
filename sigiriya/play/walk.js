'use strict';
// Walking on foot: feet and walls, the fenced ways up the rock, small map, binoculars, torch, places found.
const WALK = { on: false };
{
  const $ = s => document.querySelector(s), EYE = 1.64, keys = new Set(), stick = { x: 0, y: 0 }, P = { x: 0, y: 0, z: 0, vx: 0, vz: 0, vy: 0, yaw: 90, pitch: 0, ground: true, line: null, s: 0, off: 0, dir: 1, kind: -1, step: 0, eye: 0, idle: 9, auto: false, spun: 0, spun0: 0, sw: 0, c0: 0, a0: 0, ok: 1, ax: 0, az: 0, owe: 0, jam: 0, jx: 0, jz: 0 };
  let A, lines, touch = matchMedia('(pointer:coarse)').matches, bino = false, zoom = 5, fov = 62, torch = false, found, time = 0, near = null, nearD = 0, big = false, hintT = 0, toastT = 0, sens = .12;
  const T = {
    si: { exit: 'සිතියමට', found: (a, b) => `හොයාගත්තා ${a} / ${b}`, got: 'හොයාගත්තා', info: 'විස්තර', far: d => d < 1000 ? `මීටර් ${d}` : `කිලෝමීටර් ${(d / 1000).toFixed(1)}`, bino: 'දුරදක්නය', torch: 'ටෝච් එක', sound: 'සද්දේ', time: 'වෙලාව', jump: 'පනින්න', map: 'ලොකු සිතියම', n: 'උ', next: 'ළඟම', all: 'ඔක්කොම හොයාගත්තා!', up: 'බිතු සිතුවම්වලට නගින්න', upHint: 'ඉබේම යනවා. නවත්තන්න S ඔබන්න.', upTouch: 'ඉබේම යනවා. නවත්තන්න වම් stick එක පහළට අදින්න.', down: 'පහළට බහින්න', back: 'පාරට යන්න', click: 'සිතියමේ තැනක් ඔබන්න, එතනට යන්න.', bad: 'එතන හිටගන්න බැහැ. වෙන තැනක් ඔබන්න.', help: '<b>W A S D</b> ඇවිදින්න, <b>Shift</b> දුවන්න, <b>Space</b> පනින්න, <b>B</b> දුරදක්නය, <b>F</b> ටෝච් එක, <b>M</b> සිතියම. මුලින්ම තිරේ click කරලා mouse එකෙන් වටේ බලන්න.', helpTouch: 'වම් ඇඟිල්ලෙන් ඇවිදින්න, දකුණු ඇඟිල්ලෙන් වටේ බලන්න.' },
    en: { exit: 'Back to map', found: (a, b) => `Found ${a} of ${b}`, got: 'Found', info: 'Read more', far: d => d < 1000 ? `${d} m` : `${(d / 1000).toFixed(1)} km`, bino: 'Binoculars', torch: 'Torch', sound: 'Sound', time: 'Time of day', jump: 'Jump', map: 'Large map', n: 'N', next: 'Nearest', all: 'You found everything!', up: 'Climb to the frescoes', upHint: 'Walking by itself. Press S to stop.', upTouch: 'Walking by itself. Pull the stick back to stop.', down: 'Climb down', back: 'Back to the path', click: 'Click a spot on the map to go there.', bad: 'You cannot stand there. Try another spot.', help: '<b>W A S D</b> walk, <b>Shift</b> run, <b>Space</b> jump, <b>B</b> binoculars, <b>F</b> torch, <b>M</b> map. Click the screen first, then look round with the mouse.', helpTouch: 'Walk with your left thumb. Look round with your right.' }
  }, L = () => T[A.S.lang];

  // ---------- fenced ways: gallery, steel stairs, spiral stairs ----------
  function makeLines() {
    const mk = (pts, w, helix) => { const p = pts.filter((q, i) => !i || Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1], q[2] - pts[i - 1][2]) > .02), l = [0]; for (let i = 1; i < p.length; i++) l.push(l[i - 1] + Math.max(.02, Math.hypot(p[i][0] - p[i - 1][0], p[i][2] - p[i - 1][2]))); return { p, l, len: l[l.length - 1], w, helix }; }, c = WORLD.cor, [s1, s2] = WORLD.spiral;
    const at = (q, y, o) => onRock(q, y, o), sweep = (a, b) => { const o = [], d = a < b ? 1 : -1; for (let q = a; d > 0 ? q <= b : q >= b; q += d * .75) o.push(at(q, 93.02, 2.25)); return o; };
    lines = [mk(ROUTE.slice(c.a0, c.a1), .62), mk(ROUTE.slice(c.b0, c.b2), .5), mk([...s1.way, at(SPIRAL[0], 93.02, 2.4), ...sweep(SPIRAL[0], POCKET + 9.5), ...sweep(POCKET + 9.5, POCKET - 9), ...sweep(POCKET - 9, SPIRAL[1]), at(SPIRAL[1], 93.02, 2.4), ...[...s2.way].reverse()], .3, true)];
    const f = lines[2], n = s1.way.length; f.coils = [f.l[n - 1], f.l[f.l.length - n]]; f.door = [f.l[n + 1], f.l[f.l.length - n - 2]]; { let a = -1e9, b = 1e9; f.p.forEach((p, i) => { if (f.l[i] < f.door[0] || f.l[i] > f.door[1]) return; const q = adist(Math.atan2(-p[2] - RC[1], p[0] - RC[0]), POCKET * RAD); if (q > a) { a = q; f.turn = [f.l[i], 0]; } }); f.p.forEach((p, i) => { if (f.l[i] < f.turn[0] || f.l[i] > f.door[1]) return; const q = adist(Math.atan2(-p[2] - RC[1], p[0] - RC[0]), POCKET * RAD); if (q < b) { b = q; f.turn[1] = f.l[i]; } }); } lines[0].in = [1.2, nearest(lines[0], ...onRock(87, 85, 2.2))[0]]; lines[1].in = [3.4, lines[1].len - 1.2]; lines[1].r0 = 1.9; WORLD.spiral.forEach(s => s.s0 = nearest(lines[0], ...s.way[0])[0]);
  }
  const on = (l, s) => { s = clamp(s, 0, l.len); let a = 0, b = l.l.length - 1; while (b - a > 1) { const m = a + b >> 1; l.l[m] <= s ? a = m : b = m; } const f = (s - l.l[a]) / (l.l[b] - l.l[a] || 1), p = l.p[a], q = l.p[b], h = Math.hypot(q[0] - p[0], q[2] - p[2]) || 1; return { x: lerp(p[0], q[0], f), y: lerp(p[1], q[1], f), z: lerp(p[2], q[2], f), tx: (q[0] - p[0]) / h, tz: (q[2] - p[2]) / h, up: Math.abs(q[1] - p[1]) / h }; };
  const nearest = (l, x, y, z) => { let b = 0, d = 1e9; for (let s = 0; s <= l.len; s += .4) { const q = on(l, s), e = Math.hypot(q.x - x, q.y - y, q.z - z); if (e < d) { d = e; b = s; } } return [b, d]; };
  function attach(l, s) { P.line = l; P.auto = false; P.dir = s > l.len / 2 ? -1 : 1; P.s = clamp(s, 0, l.len); P.off = 0; P.vy = 0; P.ground = true; P.climb = 0; P.aim = null; P.top = 0; P.c0 = NaN; P.ok = 1; P.owe = 0; }
  // one press climbs the whole spiral stair; k = which stair, up = 1 or down = 0
  function climb(k, up) { const f = lines[2], C = f.coils; if (P.line !== f) attach(f, k ? f.len - .05 : .05); else if (!up && P.s > C[0] && P.s < C[1]) P.s = k ? C[1] - .8 : C[0] + .8; P.off = 0; P.aim = null; P.dir = !!k === !!up ? -1 : 1; P.climb = 1; P.idle = 9; toast(touch ? L().upTouch : L().upHint, 3.5); }

  // ---------- where feet may go ----------
  const waterAt = (x, n) => { const w = inWater(x, n); if (w) return w.depth <= .55 ? -1e9 : SOLID.floor(x, -n, P.y + .62) > WORLD.H(x, n) - .6 ? w.follow ? w.gy([x, n]) - w.drop : w.level : 1e8; if (inside(WORLD.pool.poly, x, n)) return WORLD.pool.y; if (inside(WORLD.cis.poly, x, n)) return WORLD.cis.y; return -1e9; };
  const STEP = .62, SPAN = [[.36, 0], [0, .36], [.25, .25], [.25, -.25]];
  function floor(x, z, foot) {
    const h = WORLD.H(x, -z), g = SOLID.floor(x, z, foot + STEP), k = SOLID.kind; if (foot > 30 && Math.max(g, h) < foot - .6) for (const [a, b] of SPAN) { const p = SOLID.floor(x + a, z + b, foot + STEP); if (p < foot - .6) continue; const q = SOLID.floor(x - a, z - b, foot + STEP); if (q < foot - .6) continue; P.kind = SOLID.kind; return Math.min(p, q); }
    if (g > h) { P.kind = k; return g; } P.kind = -1; return h;
  }
  function free(x, z, foot, air) { // may a person at this height stand or pass here?
    // a ledge too high for a step is a wall, not something to walk into
    if (Math.abs(x) > 1150 || Math.abs(z) > 1150) return false; const f = floor(x, z, foot); if (f > foot + STEP + .01) return false; { const g = SOLID.floor(x, z, foot + 1.25); if (g > foot + STEP && SOLID.floor(P.x, P.z, foot + 1.25) <= foot + STEP) return false; } if (!air && f < foot - 3.2) return false; if (air && f < foot - 9) return false; const w = waterAt(x, -z); if (w > 1e7) return false; if (w > -1e8 && f < w + .04 && Math.abs(foot - w) < 6) return false; return true;
  }
  function move(dx, dz) {
    const d = Math.hypot(dx, dz), n = Math.max(1, Math.ceil(d / .14)); for (let i = 0; i < n; i++) {
      for (const [ax, az] of [[dx / n, dz / n], [dx / n, 0], [0, dz / n]]) {
        if (Math.abs(ax) + Math.abs(az) < 1e-6) continue; const q = { x: P.x + ax, y: P.y, z: P.z + az }; SOLID.push(q); if (!free(q.x, q.z, P.y, !P.ground)) continue;
        const l = Math.hypot(ax, az), h = floor(q.x + ax / l * .34, q.z + az / l * .34, P.y + STEP + .04); if (P.ground && h > P.y + STEP + .1) continue; P.x = q.x; P.z = q.z; break;
      }
      if (P.ground) { const f = floor(P.x, P.z, P.y); if (f < P.y - .5) { P.ground = false; P.vy = 0; } else P.y = f; }
    }
  }
  function tryLines(dx, dz) { // step onto a stair when walking into its end, or when already standing on its steps
    const v = Math.hypot(dx, dz) || 1; for (const l of lines) {
      if (l.helix) continue; for (const [s, d] of [[0, 1], [l.len, -1]]) { const q = on(l, s), e = Math.hypot(q.x - P.x, q.z - P.z), c = (dx * q.tx + dz * q.tz) * d / v; if (Math.abs(q.y - P.y) < 1.3 && (e < (s ? 1.3 : l.r0 || 1.3) ? c > 0 : e < 2.2 && c > .7)) { attach(l, s + d * .05); return true; } }
      let b = -1, e = 1e9; for (let i = 0; i < l.p.length; i++) { const p = l.p[i]; if (Math.abs(p[1] - P.y) > 2.5) continue; const q = Math.hypot(p[0] - P.x, p[2] - P.z); if (q < e) { e = q; b = l.l[i]; } } if (e > 3.5) continue;
      let s = b; e = 1e9; for (let k = Math.max(l.in[0], b - 3.5); k <= Math.min(l.in[1], b + 3.5); k += .1) { const q = on(l, k); if (Math.abs(q.y - P.y) > .55) continue; const h = Math.hypot(q.x - P.x, q.z - P.z); if (h < e) { e = h; s = k; } }
      if (e < (l === lines[1] && P.y < 91 ? 1.6 : .8)) { const q = on(l, s); attach(l, s); P.off = clamp((P.z - q.z) * q.tx - (P.x - q.x) * q.tz, -l.w, l.w); return true; }
    } return false;
  }
  const wrap = a => (a % 360 + 540) % 360 - 180;
  // the way a stair runs from here, a step ahead, so that a bend counts as soon as it is reached; d = 1 on, -1 back
  const ahead = (l, s, d) => { const [lo, hi] = l.turn || [0, l.len], a = on(l, s), b = on(l, clamp(s + d * .8, lo, hi)), x = b.x - a.x, z = b.z - a.z, h = Math.hypot(x, z); return h > .3 ? [x / h, z / h, b.y - a.y] : [a.tx * d, a.tz * d, 0]; };
  // does the stair lead the feet? It goes on through every bend until the person lets go or really turns round: 1 yes, 0 no, 2 gone into a spiral stair
  // c0, ok: the view when the person last looked along this flight; a bend of the stair is never taken for a turn of the person
  function steer(l, i, m, dt) {
    const w = P.yaw * RAD, X = Math.sin(w), Z = -Math.cos(w), gx = (X * i[1] - Z * i[0]) / m, gz = (Z * i[1] + X * i[0]) / m, c = P.spun + Math.atan2(i[0], i[1]) / RAD;
    const meant = !P.auto || (P.sw < 60 && (l.helix || Math.abs(wrap(c - P.c0)) > 30)); // turned to a door and keeps looking at it, not just a glance in passing
    for (const [k, s] of WORLD.spiral.entries()) {
      if (!meant || -(gx * s.face[0] + gz * s.face[1]) < .88) continue; if (l === lines[0] && Math.abs(P.s - s.s0) < 1.7) { P.auto = false; P.s = lerp(P.s, s.s0, Math.min(1, dt * 8)); return 0; }
      if (l.helix && !P.top) { const e = on(l, l.door[k]); if (Math.hypot(e.x - P.x, e.z - P.z) < 1) { P.s = l.coils[k] + (k ? .03 : -.03); P.dir = k ? 1 : -1; return 2; } }
    }
    if (l.helix) { // out of the spiral stair first; then the gallery is one way from end to end
      if (P.top && l.door.every(s => { const e = on(l, s); return Math.hypot(e.x - P.x, e.z - P.z) > 1.3; })) P.top = 0;
      if (P.s < l.door[0] || P.s > l.door[1]) { P.dir = P.s < l.door[0] ? 1 : -1; P.auto = true; P.c0 = c; P.ok = 1; P.ax = P.az = 0; return 1; }
      const e = P.s < l.turn[0] ? l.turn[0] : P.s > l.turn[1] ? l.turn[1] : 0; if (e) { P.s = 2 * e - P.s; P.dir *= -1; } P.s = clamp(P.s, l.turn[0] + .01, l.turn[1] - .02);
    }
    const a = ahead(l, P.s, P.dir), b = ahead(l, P.s, -P.dir), A = gx * a[0] + gz * a[1], B = gx * b[0] + gz * b[1];
    const turned = Math.abs(wrap(c - P.c0)) || 0, pull = i[1] < -.3, next = () => pull ? -1 : Math.max(...(P.auto || turned < 110 ? [1.2, 1.9, 2.6] : [.6, 1.2]).map(k => { const q = on(l, clamp(P.s + P.dir * k, (l.turn || [0])[0] + .01, (l.turn || [0, l.len])[1] - .01)); return (gx * q.tx + gz * q.tz) * P.dir; }));
    const aim = () => { const d = ahead(l, P.s, P.dir), e = gx * d[0] + gz * d[1]; if (P.ok < 1 || e > .93 || e >= P.a0) { P.c0 = c; P.a0 = e; } P.ok = 1; P.ax = d[0]; P.az = d[1]; };
    if (!P.auto) {
      const f = Math.max(A, -B, next()), g = Math.max(B, -A), look = Math.abs(P.pitch) > 14 ? Math.sign(P.pitch) : 0; if (Math.max(f, g) <= .35) return 0;
      if (f <= .35 || (pull && turned > 150) || (g > .35 && (g > f + .3 || (look && a[2] * look < -.05 && b[2] * look > .05)))) P.dir *= -1; P.auto = true; P.ok = 0; aim(); // at a hairpin both flights lie the same way: keep going, unless the eyes say up or down
    } else if (P.ok < 1 && A > .6) { P.ok += dt / .6; if (P.ok >= 1) { P.ok = 0; aim(); } } else if (A > .8) aim(); else if (a[0] * P.ax + a[1] * P.az < .5) { P.c0 = c; P.ok = 0; P.ax = a[0]; P.az = a[1]; } else if (P.ok >= 1 && A < -.5 && turned > 90 && (P.pitch * a[2] < -4 || (!l.helix && (P.dir > 0 ? P.s : l.len - P.s) < 2) || next() <= .4)) { P.dir *= -1; P.ok = 0; aim(); }
    return 1;
  }
  function moveLine(dx, dz, dt) {
    const l = P.line, q = on(l, P.s), coil = l.helix && (P.s < l.coils[0] || P.s > l.coils[1]), i = input(), m = Math.hypot(i[0], i[1]), v = Math.hypot(dx, dz); let ds = 0, f = i[1]; if (P.climb) { if (f < -.3 || Math.abs(i[0]) > .6) P.climb = 0; else f = 1; }
    const slow = Math.max(1, .55 + q.up * .75), pace = (run() ? 5.6 : 3) / slow, follow = (far, k) => { let s = P.s + P.dir * far; if (l.turn && P.s >= l.turn[0] && P.s <= l.turn[1]) s = clamp(s, l.turn[0] + .01, l.turn[1] - .01); const g = on(l, s), w = Math.atan2(g.tx * P.dir, -g.tz * P.dir) / RAD; P.yaw = (P.yaw + wrap(w - P.yaw) * Math.min(1, dt * k) + 360) % 360; };
    if (coil || P.climb) { P.auto = true; ds = f * P.dir * (coil ? 1.35 * (run() ? 1.9 : 1) : pace) * dt; P.off *= 1 - Math.min(1, dt * (coil ? 9 : 1.5)); if (ds && P.idle > .3) { follow(coil ? .25 : .7, coil ? 6 : 4.2); if (coil) P.pitch = lerp(P.pitch, (P.s < l.coils[0]) === (P.dir > 0) ? -3 : -18, Math.min(1, dt * 2)); }
      else if (coil && q.up > .1) P.yaw = (P.yaw + (P.s < l.coils[0] ? -1 : 1) * ds / .76 / RAD + 360) % 360; } // looking around: the view still turns with the stair
    else { const lead = m > .12 ? steer(l, i, m, dt) : P.auto = 0;
      if (lead === 1) { ds = m * P.dir * pace * dt; P.off *= 1 - Math.min(1, dt * 1.5); { const n = on(l, P.s + ds), h = wrap((Math.atan2(n.tx, -n.tz) - Math.atan2(q.tx, -q.tz)) / RAD); if (Math.abs(h) < 20) P.owe += h; const o = P.owe * Math.min(1, dt * 6); P.owe -= o; if (f > .3 && P.ok >= 1 && P.idle <= .3) P.yaw = (P.yaw + o + 360) % 360; } if (f > .3 && (P.ok < 1 || P.idle > (Math.abs(wrap(P.spun + Math.atan2(i[0], i[1]) / RAD - P.c0)) > 20 ? 1.4 : .3))) follow(.7, P.ok >= 1 || P.idle > .3 ? 4.2 : 3); } // the view comes round with the stair, later when the person is looking at something
      else if (!lead) { ds = (dx * q.tx + dz * q.tz) / slow; P.off = clamp(P.off - dx * q.tz + dz * q.tx, -l.w, l.w); if (l === lines[0] && v > 1e-4) for (const [k, s] of WORLD.spiral.entries()) if (Math.abs(P.s - s.s0) < .9 && Math.abs(P.off) > l.w - .02 && -(dx * s.face[0] + dz * s.face[1]) > v * .55) { climb(k, 1); return v; } } }
    const gal = l.helix && !P.climb && P.s > l.coils[0] && P.s < l.coils[1] ? P.s < l.turn[0] ? [l.coils[0] + .02, l.turn[0]] : P.s > l.turn[1] ? [l.turn[1], l.coils[1] - .02] : [l.turn[0] + .01, l.turn[1] - .02] : null;
    P.s += ds; if (gal && !coil) P.s = clamp(P.s, ...gal); // the way down opens only to someone who turns to it
    if (coil && P.s >= l.coils[0] && P.s <= l.coils[1]) P.top = 1; if (P.climb && P.s > l.coils[0] + 1 && P.s < l.coils[1] - 1) { P.climb = 0; let b = 1e9; for (const r of FRESCO.close) { const w = WORLD.wall((r[0] + r[2]) / 2, (r[1] + r[3]) / 2), d = Math.hypot(w[0] - P.x, w[2] - P.z); if (d < b) { b = d; P.aim = w; } } }
    if (P.s <= 0 || P.s >= l.len) { const e = on(l, P.s); if (l.helix) { const [s] = nearest(lines[0], e.x, 79.2, e.z); attach(lines[0], s); return v; } P.x = e.x; P.z = e.z; P.y = e.y; P.line = null; const f = floor(P.x, P.z, P.y); if (f > P.y - 3) P.y = f; P.ground = true; const o = P.s > 0 ? .2 : -.2; P.x += e.tx * o; P.z += e.tz * o; P.kind = 4; return v; }
    const e = on(l, P.s), k = Math.min(1, dt * 14), X = e.x - e.tz * P.off, Z = e.z + e.tx * P.off; P.x = lerp(P.x, X, k); P.z = lerp(P.z, Z, k); P.y = lerp(P.y, e.y, k); P.kind = e.y < 65 || (P.line === lines[1] && e.y < 92) ? 1 : l === lines[0] && P.s > 0 && e.y > 78 && e.y < 83.2 ? 1 : 4; return Math.abs(ds) + Math.abs(coil ? 0 : dx * q.tz - dz * q.tx);
  }

  // ---------- keys, mouse and fingers ----------
  const run = () => keys.has('ShiftLeft') || keys.has('ShiftRight') || Math.hypot(stick.x, stick.y) > .93, has = (...k) => k.some(q => keys.has(q)) ? 1 : 0;
  const input = () => { let x = has('KeyD') - has('KeyA') + stick.x, y = has('KeyW', 'ArrowUp') - has('KeyS', 'ArrowDown') - stick.y; const l = Math.hypot(x, y); return l > 1 ? [x / l, y / l] : [x, y]; };
  const turn = (dx, dy) => { const k = bino ? fov / 62 : 1; P.yaw = (P.yaw + dx * k + 360) % 360; P.spun += dx * k; P.pitch = clamp(P.pitch - dy * k, -86, 86); P.idle = 0; };
  function jump() { if (P.ground && !P.line) { P.vy = 4.9; P.ground = false; SND.step(P.kind, 1.2); } }
  function press(b, v) { $(b).setAttribute('aria-pressed', v); }
  const setBino = v => { bino = v; $('#bino').hidden = !v; press('#wBino', v); }, setTorch = v => { torch = v; press('#wTorch', v); };
  function locked() { return document.pointerLockElement === A.canvas; }
  function grab() { if (touch) return; try { const r = A.canvas.requestPointerLock?.(); r?.catch?.(() => { }); } catch { } }
  function listen() {
    addEventListener('keydown', e => { if (!WALK.on || e.target.matches?.('input') || $('#info').open || e.ctrlKey || e.metaKey || e.altKey) return; if (/^(Arrow|Space)/.test(e.code)) e.preventDefault(); if (e.repeat) return; keys.add(e.code); hintT = Math.min(hintT, 4); if (e.code === 'Space') jump(); if (e.code === 'KeyB') setBino(!bino); if (e.code === 'KeyF') setTorch(!torch); if (e.code === 'KeyM') bigMap(!big); if (e.code === 'KeyE') act(); if (e.code === 'Escape' && big) bigMap(false); });
    addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => { keys.clear(); stick.x = stick.y = 0; });
    let drag = null; const cv = A.canvas, fingers = new Map();
    cv.addEventListener('pointerdown', e => { if (!WALK.on) return; if (e.pointerType === 'touch') { touch = true; show(); const left = e.clientX < innerWidth * .42 && e.clientY > innerHeight * .35 && ![...fingers.values()].some(f => f.left); fingers.set(e.pointerId, { left, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY }); if (left) { const s = $('#stick'); s.style.left = e.clientX + 'px'; s.style.top = e.clientY + 'px'; s.classList.add('live'); } hintT = Math.min(hintT, 4); return; } if (e.button === 2) return setBino(!bino); if (!locked()) { grab(); drag = [e.clientX, e.clientY]; cv.setPointerCapture?.(e.pointerId); } });
    cv.addEventListener('pointermove', e => { if (!WALK.on) return; const f = fingers.get(e.pointerId); if (f) { if (f.left) { const x = (e.clientX - f.x0) / 52, y = (e.clientY - f.y0) / 52, l = Math.max(1, Math.hypot(x, y)); stick.x = x / l; stick.y = y / l; $('#stick i').style.transform = `translate(${stick.x * 34}px,${stick.y * 34}px)`; } else { turn((e.clientX - f.x) * .3, (e.clientY - f.y) * .3); f.x = e.clientX; f.y = e.clientY; } return; } if (locked()) turn(clamp(e.movementX, -160, 160) * sens, clamp(e.movementY, -160, 160) * sens); else if (drag) { turn((e.clientX - drag[0]) * .22, (e.clientY - drag[1]) * .22); drag = [e.clientX, e.clientY]; } });
    const up = e => { const f = fingers.get(e.pointerId); if (f?.left) { stick.x = stick.y = 0; $('#stick').classList.remove('live'); $('#stick').style.left = $('#stick').style.top = ''; $('#stick i').style.transform = ''; } fingers.delete(e.pointerId); drag = null; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('contextmenu', e => { if (WALK.on) e.preventDefault(); });
    cv.addEventListener('wheel', e => { if (!WALK.on) return; e.preventDefault(); if (!bino && e.deltaY < 0) setBino(true); else if (bino) { zoom = clamp(zoom * (e.deltaY < 0 ? 1.18 : 1 / 1.18), 2, 14); if (zoom < 2.05 && e.deltaY > 0) { zoom = 5; setBino(false); } } }, { passive: false });
    $('#wExit').onclick = () => WALK.stop(); $('#wBino').onclick = () => setBino(!bino); $('#wTorch').onclick = () => setTorch(!torch); $('#wJump').onclick = jump; $('#wSound').onclick = () => { SND.set(!SND.on); press('#wSound', SND.on); A.store.set('sound', SND.on ? '1' : '0'); }; $('#wTime').onclick = () => { const k = Object.keys(TIMES); A.time(k[(k.indexOf(A.S.time) + 1) % k.length]); }; $('#mini').onclick = () => bigMap(!big); $('#wAct').onclick = () => act(); $('#mapX').onclick = () => bigMap(false);
    $('#mapC').onclick = e => { const r = $('#mapC').getBoundingClientRect(), x = VIEW[0] + (e.clientX - r.left) / r.width * VIEW[2], z = VIEW[1] + (e.clientY - r.top) / r.height * VIEW[3]; const hit = A.items.map(i => [i, A.posOf(i)]).filter(q => !q[0].fly).map(([i, p]) => [i, Math.hypot(p[0] - x, p[2] - z)]).sort((a, b) => a[1] - b[1])[0]; if (hit && hit[1] < 14) { bigMap(false); WALK.go(hit[0]); return; } const s = stand(x, -z); if (!s) { $('#mapNote').textContent = L().bad; return; } bigMap(false); place(s); };
  }

  // ---------- going to a spot ----------
  function stand(x, n, top) { const h = top ?? WORLD.H(x, n), a = ang(x, n), r = Math.hypot(x - RC[0], n - RC[1]); if (top === undefined && r < rimR(a) + 3) { if (r > rimR(a) - 7) return null; return stand(x, n, 200); } const f = SOLID.floor(x, -n, top === undefined ? h + 1.3 : top), y = Math.max(f, WORLD.H(x, n)), w = waterAt(x, n); if (w > -1e8 && y < w + .04) return null; const q = { x, y, z: -n }; for (let i = 0; i < 6 && SOLID.push(q); i++); if (Math.hypot(q.x - x, q.z + n) > 1.6 || SOLID.push({ ...q })) return null; q.y = Math.max(SOLID.floor(q.x, q.z, y + .6), WORLD.H(q.x, -q.z)); return Math.abs(q.y - y) < 1 ? q : null; }
  function place(q, look) { Object.assign(P, { x: q.x, y: q.y, z: q.z, vx: 0, vz: 0, vy: 0, ground: true, line: null, off: 0, eye: q.y, climb: 0, aim: null }); if (look) { const d = [look[0] - q.x, look[1] - q.y - EYE, look[2] - q.z]; P.yaw = (Math.atan2(d[0], -d[2]) / RAD + 360) % 360; P.pitch = clamp(Math.atan2(d[1], Math.hypot(d[0], d[2])) / RAD, -35, 40); } A.moved(); }
  function route(p, look) { let b = 0, d = 1e9; ROUTE.forEach((r, i) => { const e = Math.hypot(r[0] - p[0], (r[1] - p[1]) * 1.5, r[2] - p[2]); if (e < d && e > 2.5) { d = e; b = i; } }); const r = ROUTE[b], c = WORLD.cor, l = b >= c.a0 && b < c.a1 ? lines[0] : b >= c.b0 && b < c.b2 ? lines[1] : null; let y = r[1]; if (!l) y = floor(r[0], r[2], r[1] + .5); place({ x: r[0], y, z: r[2] }, look); if (l) { attach(l, nearest(l, ...r)[0]); const e = on(l, P.s); P.x = e.x; P.y = P.eye = e.y; P.z = e.z; } }
  WALK.go = i => {
    if (!i) return; const p = A.posOf(i), look = [p[0], p[1] + Math.min(i.view[3] ?? 1, 6) * .8 + .4, p[2]]; if (i.id === 'stairs') { const l = lines[0], s = WORLD.spiral[0], e = on(l, s.s0 - .5); place(e, [s.c[0], s.y0 + 1.9, s.c[2]]); attach(l, s.s0 - .5); return; } if (i.surf && i.surf[1] > 91 && i.surf[1] < 99) { const f = lines[2], q = WORLD.wall(...FRESCO.see), s = nearest(f, q[0], 93.02, q[2])[0], e = on(f, s); place(e, q); attach(f, s); return; }
    if (i.surf || i.fly) return route(p, look); const high = p[1] > 140, B = i.view[0]; for (const r of [6, 9, 4, 13, 18, 25]) for (const da of [0, 25, -25, 55, -55, 95, -95, 140, -140, 180]) { const a = (B + da) * RAD, k = i.kind === 'a' ? r : r + 2, x = p[0] + Math.sin(a) * k, n = -p[2] + Math.cos(a) * k, s = stand(x, n, high ? p[1] + 1.2 : undefined); if (s && Math.abs(s.y - p[1]) < 7 && (!high || s.y > 140)) return place(s, look); } route(p, look);
  };
  WALK.start = i => {
    if (!WALK.on) { WALK.on = true; document.body.classList.add('walking'); $('#walk').hidden = false; lines || makeLines(); hintT = 14; near = null; SND.set(A.store.get('sound') !== '0'); press('#wSound', SND.on); setBino(false); setTorch(false); words(); show(); if (!CALM) { P.vx = P.vz = 0; } }
    if (i) WALK.go(i); else { const g = stand(-664, 64.6) || { x: -650, y: 2, z: -62 }; place(g, [RC[0], 60, -RC[1]]); }
  };
  WALK.stop = () => { if (!WALK.on) return; WALK.on = false; keys.clear(); setBino(false); setTorch(false); U.uTor.value = 0; bigMap(false); document.body.classList.remove('walking'); $('#walk').hidden = true; if (locked()) document.exitPointerLock(); SND.set(false); A.left(P); };
  WALK.init = a => { A = a; try { found = new Set(JSON.parse(A.store.get('found') || '[]')); } catch { found = new Set(); } listen(); };
  WALK.move = move; WALK.turn = turn; WALK.stick = stick; WALK.state = P; WALK.keys = keys; WALK.lines = () => lines || (makeLines(), lines);

  // ---------- each frame ----------
  WALK.step = (dt, cam) => {
    P.idle += dt; if (dt) { P.sw = lerp(P.sw, Math.abs(P.spun - P.spun0) / dt, Math.min(1, dt * 15)); P.spun0 = P.spun; }
    const [ix, iy] = input(), a = P.yaw * RAD, sp = (run() ? 7.2 : 3.3) * (bino ? .45 : 1), fx = Math.sin(a), fz = -Math.cos(a), wx = (fx * iy - fz * ix) * sp, wz = (fz * iy + fx * ix) * sp, k = Math.min(1, dt * (P.ground ? 11 : 2.5)); P.vx = lerp(P.vx, wx, k); P.vz = lerp(P.vz, wz, k); const tn = (has('ArrowRight') - has('KeyQ', 'ArrowLeft')) * 95 * dt; if (tn) turn(tn, 0);
    const dx = P.vx * dt, dz = P.vz * dt; let went = 0; if (big) { /* reading the map */ } else if (P.line || ((ix || iy) && P.ground && tryLines(dx, dz))) { went = moveLine(dx, dz, dt); P.jam = 0; } else { const x = P.x, z = P.z; if (Math.hypot(x - P.jx, z - P.jz) > .7) { P.jx = x; P.jz = z; P.jam = 0; } else if (ix || iy) P.jam += dt; if (Math.abs(dx) + Math.abs(dz) > 1e-5) move(dx, dz); went = Math.hypot(P.x - x, P.z - z);
      if (!P.ground) { P.vy -= 12.5 * dt; P.y += P.vy * dt; const f = floor(P.x, P.z, P.y); if (P.y <= f) { P.y = f; if (P.vy < -3) SND.step(P.kind, 1.5); P.vy = 0; P.ground = true; } } }
    if (dt) { const v = went / dt; if (P.ground) { P.step += went; const st = v > 4.5 ? 1.25 : .82; if (P.step > st) { P.step = 0; SND.step(P.kind, v > 4.5 ? 1 : .6); } } WALK.speed = v; }
    if (P.aim) { const x = P.aim[0] - P.x, z = P.aim[2] - P.z, w = Math.atan2(x, -z) / RAD, u = Math.atan2(P.aim[1] - P.y - EYE, Math.hypot(x, z)) / RAD, d = (w - P.yaw + 540) % 360 - 180, t = Math.min(1, dt * 3.2); P.yaw = (P.yaw + d * t + 360) % 360; P.pitch = lerp(P.pitch, u, t); if (P.idle < .2 || ix || iy || Math.abs(d) < .5) P.aim = null; } // turn to the paintings after the climb
    // eyes: steps are smoothed, a light bob while walking
    if (Math.abs(P.y - P.eye) > 2.5) P.eye = P.y; P.eye = lerp(P.eye, P.y, Math.min(1, dt * (P.ground ? 13 : 40))); const st = (WALK.speed || 0) > 4.5 ? 1.25 : .82, bob = CALM || !P.ground ? 0 : Math.sin(P.step / st * Math.PI) * .032 * clamp((WALK.speed || 0) / 3, 0, 1.4); P.bob = lerp(P.bob || 0, bob, Math.min(1, dt * 14));
    cam.position.set(P.x, P.eye + EYE + P.bob, P.z); cam.rotation.order = 'YXZ'; cam.rotation.set(P.pitch * RAD, -P.yaw * RAD, 0);
    const wide = innerWidth < innerHeight ? 74 : 62, want = bino ? 62 / zoom : wide; fov = CALM ? want : lerp(fov, want, Math.min(1, dt * 12)); if (Math.abs(cam.fov - fov) > .01) { cam.fov = fov; cam.updateProjectionMatrix(); } U.uTor.value = lerp(U.uTor.value, torch ? 2.6 : 0, Math.min(1, dt * 14));
    time += dt; if (time > .12) { slow(time); time = 0; }
  };
  const seen = (p, reach, cone) => { const dx = p[0] - P.x, dy = p[1] - P.y - EYE + .5, dz = p[2] - P.z, d = Math.hypot(dx, dy, dz); if (d > reach) return false; const a = P.yaw * RAD, e = P.pitch * RAD, c = (dx * Math.sin(a) * Math.cos(e) + dy * Math.sin(e) - dz * Math.cos(a) * Math.cos(e)) / (d || 1); return c > Math.cos(cone * RAD); };
  let act = () => { }, prompt = '';
  function slow(dt) { // names, finds, map: ten times a second is enough
    let b = null, bd = 1e9, inn = null; for (const i of A.items) { const p = A.posOf(i), d = Math.hypot(p[0] - P.x, (p[1] - P.y) * .7, p[2] - P.z), got = found.has(i.id), an = i.kind === 'a'; if (!got && d < bd && !i.fly) { bd = d; b = i; }
      const at = an ? seen(p, bino ? 60 * zoom : 32, bino ? Math.max(3, 14 / zoom) : 24) : d < (i.lvl <= 1 ? 17 : 12) || (i.lvl <= 1 && bino && seen(p, 420, 3)); if (at && !(bino && d > 40 && A.hidden(p[0], p[1] + 1, p[2]))) { if (!got) find(i); if (d < 34 && (!inn || d < inn[1])) inn = [i, d]; } }
    near = b; nearD = bd; $('#wNear').textContent = b ? `${L().next}: ${b[A.S.lang]}, ${L().far(Math.round(bd))}` : L().all;
    if (toastT > 0) { toastT -= dt; if (toastT <= 0) $('#wToast').hidden = true; } if (hintT > 0) { hintT -= dt; if (hintT <= 0) $('#wHelp').hidden = true; }
    // what the action key does here
    let t = '', f = () => { }, busy = false; if (P.line === lines[0]) { let b = 2.8; for (const [k, s] of WORLD.spiral.entries()) { const d = Math.abs(P.s - s.s0); if (d < b) { b = d; t = L().up; f = () => climb(k, 1); } } }
    else if (P.line === lines[2]) { const C = lines[2].coils, k = P.s > lines[2].len / 2 ? 1 : 0, coil = P.s < C[0] || P.s > C[1]; busy = coil; if (coil && !P.climb) { t = L().up; f = () => climb(k, 1); } else if (!coil && !P.climb) for (const j of [0, 1]) { const e = on(lines[2], lines[2].door[j]); if (Math.hypot(e.x - P.x, e.z - P.z) < 1.9) { t = L().down; f = () => climb(j, 0); } } }
    if (!P.line && P.jam > 1.6) { t = L().back; f = () => { P.jam = 0; route([P.x, P.y, P.z]); }; }
    if (!t && !busy && inn && A.S.sel !== inn[0].id) { t = `${inn[0][A.S.lang]}: ${L().info}`; f = () => A.card(inn[0].id); } act = f; if (t !== prompt) { prompt = t; $('#wAct').hidden = !t; $('#wActT').textContent = t; }
    if (bino) { $('#bRead').textContent = `${zoom.toFixed(1)}x   ${Math.round(P.yaw)}°   ${range()}`; } mini(); if (big) drawBig(); const w = near0(); SND.update({ x: P.x, y: P.y, n: -P.z, speed: WALK.speed || 0, night: A.S.time === 'night', rain: A.S.rain, water: w[0], jet: w[1], yaw: P.yaw });
  }
  function near0() { let jet = 1e9, w = 1e9; for (const f of FOUNT) jet = Math.min(jet, Math.hypot(f.at[0] - P.x, f.at[1] + P.z)); for (const p of POOLS) if (p.flow[0] || p.flow[1]) { p.mid ||= [(bbox(p.poly)[0] + bbox(p.poly)[2]) / 2, (bbox(p.poly)[1] + bbox(p.poly)[3]) / 2]; if (Math.hypot(p.mid[0] - P.x, p.mid[1] + P.z) < 60) w = Math.min(w, lineDist(p.poly, P.x, -P.z, 1)); } return P.y > 30 ? [1e9, 1e9] : [w, jet]; }
  function range() { const a = P.yaw * RAD, e = P.pitch * RAD, c = Math.cos(e), dx = Math.sin(a) * c, dy = Math.sin(e), dz = -Math.cos(a) * c; let hit = 1e9; for (const b of LIFE.beasts || []) if (b.o.visible) { const x = b.o.position.x - P.x, y = b.o.position.y - P.y - EYE, z = b.o.position.z - P.z, d = x * dx + y * dy + z * dz, w = b.far / 260; if (d > 0 && d < hit && x * x + y * y + z * z - d * d < w * w) hit = d; }
    for (let d = 3; d < 1500; d += 2 + d * .01) { const x = P.x + dx * d, y = P.y + EYE + dy * d, z = P.z + dz * d; if (Math.abs(x) > 1195 || Math.abs(z) > 1195) break; const g = Math.atan2(-z - RC[1], x - RC[0]), r = Math.hypot(x - RC[0], -z - RC[1]); if (WORLD.H(x, -z) > y || (y > 26 && y < 160 && r < rockR(g, clamp(y, 26, 157)) && y < sumH(x, -z))) return L().far(Math.round(Math.min(d, hit))); } return hit < 1e9 ? L().far(Math.round(hit)) : '...'; }
  function toast(t, s = 4) { $('#wToast').textContent = t; $('#wToast').hidden = false; toastT = s; }
  function find(i) { found.add(i.id); A.store.set('found', JSON.stringify([...found])); toast(`${L().got}: ${i[A.S.lang]}`); count(); SND.found(); }
  const count = () => { $('#wCount').textContent = L().found([...found].filter(k => A.items.some(i => i.id === k)).length, A.items.length); };
  function words() { const l = L(); $('#wExit span').textContent = l.exit; count(); $('#wHelp').innerHTML = touch ? l.helpTouch : l.help; $('#wHelp').hidden = hintT <= 0; for (const [q, t, k] of [['#wBino', l.bino, 'B'], ['#wTorch', l.torch, 'F'], ['#wSound', l.sound], ['#wTime', l.time], ['#wJump', l.jump], ['#mini', l.map, 'M']]) { $(q).setAttribute('aria-label', t); $(q).title = k ? `${t} (${k})` : t; } $('#mapNote').textContent = l.click; prompt = ''; }
  WALK.words = () => { if (WALK.on) words(); };
  function show() { document.body.classList.toggle('touch', touch); if (WALK.on && hintT > 0) $('#wHelp').innerHTML = touch ? L().helpTouch : L().help; }

  // ---------- maps ----------
  let outline; const VIEW = [-790, -290, 1150, 860];
  function paper(g) { // metres, x to the east, z to the south
    g.fillStyle = '#4b6f78'; g.fillRect(-1200, -1200, 2400, 2400); g.imageSmoothingEnabled = true; g.drawImage(WORLD.soilO.c, -1200, -1200, 2400, 2400); g.drawImage(WORLD.soilC.c, -760, -230, 900, 420);
    outline ||= Array.from({ length: 90 }, (_, i) => { const a = i / 90 * TAU, r = rimR(a); return [RC[0] + Math.cos(a) * r, -(RC[1] + Math.sin(a) * r)]; }); const poly = p => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); }; poly(outline); g.fillStyle = '#b08d69'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#5d4633'; g.stroke(); g.fillStyle = '#8f4d33'; for (const r of RUINS) { poly(rectUV(r[0], r[1], r[2], r[3]).map(q => [q[0], -q[1]])); g.fill(); }
    g.strokeStyle = '#ffd9a8'; g.lineWidth = 1.8; g.setLineDash([5, 4]); g.beginPath(); ROUTE.forEach((r, i) => i ? g.lineTo(r[0], r[2]) : g.moveTo(r[0], r[2])); g.stroke(); g.setLineDash([]);
  }
  let sheet; const ready = () => sheet ||= (() => { const [c, g] = canvas(1800, Math.round(1800 * VIEW[3] / VIEW[2])), k = c.width / VIEW[2]; g.setTransform(k, 0, 0, k, -VIEW[0] * k, -VIEW[1] * k); paper(g); return c; })();
  const dot = (g, x, y, r, i) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = found.has(i.id) ? '#ee7d3b' : '#10261a'; g.fill(); g.lineWidth = r * .45; g.strokeStyle = '#f6f2e4'; g.stroke(); };
  function mini() {
    const c = $('#mini'), D = Math.min(devicePixelRatio, 2), S = c.clientWidth * D; if (!S) return; if (c.width !== S) c.width = c.height = S; const g = c.getContext('2d'), k = S / 170, a = -P.yaw * RAD; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#4c5a30'; g.fillRect(0, 0, S, S); g.translate(S / 2, S / 2); g.rotate(a); g.scale(k, k); g.translate(-P.x, -P.z); g.drawImage(ready(), VIEW[0], VIEW[1], VIEW[2], VIEW[3]);
    for (const i of A.items) { if (i.fly) continue; const p = A.posOf(i); if (Math.hypot(p[0] - P.x, p[2] - P.z) < 92) dot(g, p[0], p[2], 2.6, i); }
    g.setTransform(1, 0, 0, 1, S / 2, S / 2); if (near && nearD > 84) { const p = A.posOf(near), w = Math.atan2(p[0] - P.x, -(p[2] - P.z)) + a; g.save(); g.rotate(w); g.fillStyle = '#ee7d3b'; g.beginPath(); g.moveTo(0, -S * .47); g.lineTo(S * .05, -S * .385); g.lineTo(-S * .05, -S * .385); g.fill(); g.restore(); }
    g.fillStyle = '#fff'; g.strokeStyle = '#10261a'; g.lineWidth = 2 * D; g.beginPath(); g.moveTo(0, -8 * D); g.lineTo(6 * D, 7 * D); g.lineTo(0, 3.5 * D); g.lineTo(-6 * D, 7 * D); g.closePath(); g.stroke(); g.fill();
    const nx = Math.sin(a) * S * .41, ny = -Math.cos(a) * S * .41; g.beginPath(); g.arc(nx, ny, 10 * D, 0, TAU); g.fillStyle = '#10261a'; g.fill(); g.fillStyle = '#f6f2e4'; g.font = `700 ${14 * D}px "Abhaya Libre",serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(L().n, nx, ny + D);
  }
  function bigMap(v) { big = v; $('#map').hidden = !v; if (v) { if (locked()) document.exitPointerLock(); $('#mapNote').textContent = L().click; drawBig(); $('#mapX').focus({ preventScroll: true }); } }
  function drawBig() {
    const c = $('#mapC'), D = Math.min(devicePixelRatio, 2), W = Math.round(c.clientWidth * D), H = Math.round(W * VIEW[3] / VIEW[2]); if (!W) return; if (c.width !== W) { c.width = W; c.height = H; } const g = c.getContext('2d'), k = W / VIEW[2]; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(ready(), 0, 0, W, H); const X = x => (x - VIEW[0]) * k, Y = z => (z - VIEW[1]) * k, used = []; g.font = `700 ${(c.clientWidth < 500 ? 13 : 15) * D}px "Abhaya Libre",serif`; g.textBaseline = 'middle'; g.textAlign = 'left'; const l = A.items.filter(i => !i.fly).map(i => [i, A.posOf(i)]).filter(([, p]) => p[0] > VIEW[0] && p[0] < VIEW[0] + VIEW[2] && p[2] > VIEW[1] && p[2] < VIEW[1] + VIEW[3]); for (const [i, p] of l) dot(g, X(p[0]), Y(p[2]), 5 * D, i);
    for (const [i, p] of l.sort((a, b) => a[0].lvl - b[0].lvl)) { const t = i[A.S.lang], w = g.measureText(t).width, x = X(p[0]) + 9 * D, y = Y(p[2]), r = [x, y - 9 * D, x + w, y + 9 * D]; if (r[2] > W || used.some(u => r[0] < u[2] && r[2] > u[0] && r[1] < u[3] && r[3] > u[1])) continue; used.push(r); g.lineWidth = 4 * D; g.lineJoin = 'round'; g.strokeStyle = 'rgba(16,38,26,.85)'; g.strokeText(t, x, y); g.fillStyle = '#f6f2e4'; g.fillText(t, x, y); }
    g.translate(X(P.x), Y(P.z)); g.rotate(P.yaw * RAD); g.beginPath(); g.moveTo(0, -13 * D); g.lineTo(9 * D, 10 * D); g.lineTo(0, 5 * D); g.lineTo(-9 * D, 10 * D); g.closePath(); g.lineWidth = 4 * D; g.strokeStyle = '#10261a'; g.stroke(); g.fillStyle = '#fff'; g.fill();
  }
}
