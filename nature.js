// The forest behind the 3D scene: scrolling walks into it, and leaves drift down in front.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // All layers are painted into one small canvas: seven full-screen pictures scaling at once
  // is more than a phone's graphics memory can hold, and parts of the picture went blank.
  const back = document.getElementById('nature'), b = back.getContext('2d', { alpha: false });
  const layers = [['sky', .04], ['far', .14], ['mid', .32], ['near', .62], ['front', 1.05], ['leaves-top', .9, 1], ['leaves-low', 1.2, 2]].map(([name, z, corner]) => ({ name, z, corner }));
  const canvas = document.getElementById('leaves'), g = canvas.getContext('2d');
  const smooth = t => (t = Math.min(1, Math.max(0, t))) * t * (3 - 2 * t);
  let w, h, dpr, big = 1, at = -1, mx = 0, tx = 0, last = 0;

  const where = () => scrollY / Math.max(1, root.scrollHeight - innerHeight);
  const root = document.documentElement;

  let W, H, k, tall, seen = '';
  function fit() {
    const cw = innerWidth, ch = back.clientHeight || innerHeight;
    if (cw === W && ch === H) return;
    W = cw; H = ch; tall = W / H < 2 / 3 || W <= 760;
    k = Math.min(devicePixelRatio, 1.5, Math.sqrt((tall ? 1.1e6 : 2.3e6) / (W * H)));
    back.width = Math.round(W * k); back.height = Math.round(H * k); seen = '';
  }
  function shade(x1, y1, stops, alpha) {
    const f = b.createLinearGradient(0, 0, x1, y1);
    stops.forEach(([at, c]) => f.addColorStop(at, c));
    b.globalAlpha = alpha; b.fillStyle = f; b.fillRect(0, 0, W, H); b.globalAlpha = 1;
  }
  function walk(p) {
    const key = p.toFixed(5) + '|' + mx.toFixed(3);
    if (key === seen || !layers[0].pic) return;
    seen = key;
    b.setTransform(k, 0, 0, k, 0, 0);
    for (const { pic, z, corner } of layers) {
      if (!pic) continue;
      const s = 1.02 + p * z * 1.15, x = -mx * z * 26;
      if (corner) {
        const size = tall ? W * .62 : Math.min(W * .46, 620), d = size * s, y = p * z * .26 * size, out = W * .03;
        if (corner === 1) b.drawImage(pic, x - out, y - out, d, d);
        else b.drawImage(pic, W + out - d + x, H + out - d + y, d, d);
      } else {
        const c = Math.max(W / pic.width, H / pic.height), iw = pic.width * c, ih = pic.height * c;
        const left = (W - iw) * (tall ? .6 : .62), top = (H - ih) / 2, ox = W / 2, oy = H * .52;
        b.drawImage(pic, ox + (left - ox) * s + x, oy + (top - oy) * s + p * z * .26 * H, iw * s, ih * s);
      }
    }
    shade(0, H, [[0, '#06140d'], [.55, '#0a2418'], [1, '#06140d']], .42 * smooth((p - .06) / .3));
    if (tall) shade(0, H, [[.45, '#06140d00'], [.8, '#06140d99'], [1, '#06140d99']], 1);
    else shade(W, 0, [[0, '#06140d9e'], [.45, '#06140d3d'], [.66, '#06140d00']], 1);
  }
  layers.forEach(async l => {
    const img = new Image(); img.src = 'nature/' + l.name + '.webp';
    try {
      await img.decode();
      const want = l.corner ? 700 : Math.min(img.naturalHeight, Math.round(H * k * 1.4));
      l.pic = window.createImageBitmap && want < img.naturalHeight
        ? await createImageBitmap(img, { resizeHeight: want, resizeWidth: Math.round(want * img.naturalWidth / img.naturalHeight), resizeQuality: 'high' }).catch(() => img) : img;
    } catch { return; }
    seen = ''; if (still) walk(where());
  });
  const greens = [['#9ccf5a', '#4f8f34'], ['#c9d65f', '#7f9a35'], ['#e6b84a', '#a9772a'], ['#6fb257', '#2f6d36']];
  const leaves = [], flakes = [], xmas = root.classList.contains('xmas'); // snow falls in December, see xmas.js
  const dot = document.createElement('canvas'); dot.width = dot.height = 32;
  if (xmas) {
    const d = dot.getContext('2d'), f = d.createRadialGradient(16, 16, 0, 16, 16, 16);
    f.addColorStop(0, '#fff'); f.addColorStop(.45, '#ffffffd9'); f.addColorStop(1, '#fff0'); d.fillStyle = f; d.fillRect(0, 0, 32, 32);
  }
  const fresh = first => {
    const near = Math.random();
    return { x: Math.random(), y: first ? Math.random() : -.08, s: 7 + near * near * 17, v: .022 + near * .035,
      a: Math.random() * 6.3, spin: (Math.random() - .5) * 1.1, flip: Math.random() * 6.3, sway: Math.random() * 6.3,
      c: greens[Math.random() * greens.length | 0] };
  };
  function size() {
    fit();
    const nw = innerWidth, nh = canvas.clientHeight || innerHeight;
    if (nw === w && nh === h) return; // the address bar sliding away is not a new size
    w = nw; h = nh; dpr = Math.min(devicePixelRatio, 1.5, Math.sqrt(1.6e6 / (w * h))); big = tall ? Math.max(1, w / 400) : 1;
    canvas.width = w * dpr; canvas.height = h * dpr;
    const n = still ? 0 : (tall ? 9 : 18) / (xmas ? 2 : 1) | 0;
    while (leaves.length < n) leaves.push(fresh(true));
    leaves.length = n;
    const m = still || !xmas ? 0 : tall ? 80 : 190;
    while (flakes.length < m) { const near = Math.random() ** 2; flakes.push({ x: Math.random(), y: Math.random(), s: 3 + near * 9, v: .035 + near * .07, sway: Math.random() * 6.3, a: .55 + near * .4 }); }
    flakes.length = m;
  }

  function drift(t, dt) {
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    leaves.forEach((l, i) => {
      l.y += l.v * dt; l.a += l.spin * dt; l.x += Math.sin(t * .6 + l.sway) * .012 * dt + .006 * dt;
      if (l.y > 1.08) leaves[i] = fresh(false);
      const s = l.s * big, turn = Math.cos(t * 1.1 + l.flip);
      g.save();
      g.translate(l.x * w, l.y * h); g.rotate(l.a); g.scale(1, .25 + .75 * Math.abs(turn));
      g.fillStyle = l.c[turn > 0 ? 0 : 1]; g.globalAlpha = .82;
      g.beginPath(); g.moveTo(-s, 0); g.bezierCurveTo(-s * .4, -s * .72, s * .5, -s * .6, s * 1.15, 0); g.bezierCurveTo(s * .5, s * .6, -s * .4, s * .72, -s, 0); g.fill();
      g.strokeStyle = l.c[turn > 0 ? 1 : 0]; g.lineWidth = Math.max(.7, s * .06);
      g.beginPath(); g.moveTo(-s * 1.35, 0); g.lineTo(s * .95, 0); g.stroke();
      g.restore();
    });
    flakes.forEach(f => {
      f.y += f.v * dt; f.x += (Math.sin(t * .7 + f.sway) * .014 + .004) * dt;
      if (f.y > 1.03) { f.y = -.03; f.x = Math.random(); }
      if (f.x > 1.02) f.x = -.02;
      const s = f.s * big; g.globalAlpha = f.a; g.drawImage(dot, f.x * w - s / 2, f.y * h - s / 2, s, s);
    });
    g.globalAlpha = 1;
  }

  function frame(now) {
    if (!still) requestAnimationFrame(frame);
    if (document.hidden) return;
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
    const p = where();
    at = at < 0 || still ? p : at + (p - at) * (1 - Math.exp(-dt * 7));
    mx += (tx - mx) * .05;
    walk(at);
    if (!still) drift(now / 1000, dt);
  }
  addEventListener('resize', () => { size(); if (still) walk(where()); }); size();
  if (matchMedia('(hover:hover)').matches && !still) addEventListener('pointermove', e => { tx = e.clientX / w - .5; });
  if (still) addEventListener('scroll', () => walk(where()), { passive: true });
  requestAnimationFrame(frame);
})();
