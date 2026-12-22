// The forest behind the 3D scene: scrolling walks into it, and leaves drift down in front.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const layers = [...document.querySelectorAll('#nature [data-z]')].map(el => ({ el, z: +el.dataset.z }));
  const dusk = document.getElementById('dusk');
  const canvas = document.getElementById('leaves'), g = canvas.getContext('2d');
  const smooth = t => (t = Math.min(1, Math.max(0, t))) * t * (3 - 2 * t);
  let w, h, dpr, at = -1, mx = 0, tx = 0, last = 0;

  const where = () => scrollY / Math.max(1, root.scrollHeight - innerHeight);
  const root = document.documentElement;

  function walk(p) {
    layers.forEach(({ el, z }) => {
      el.style.transform = `translate3d(${(-mx * z * 26).toFixed(1)}px,${(p * z * 26).toFixed(2)}%,0) scale(${(1.02 + p * z * 1.15).toFixed(4)})`;
    });
    dusk.style.opacity = (.42 * smooth((p - .06) / .3)).toFixed(3);
  }

  const greens = [['#9ccf5a', '#4f8f34'], ['#c9d65f', '#7f9a35'], ['#e6b84a', '#a9772a'], ['#6fb257', '#2f6d36']];
  const leaves = [];
  const fresh = first => {
    const near = Math.random();
    return { x: Math.random(), y: first ? Math.random() : -.08, s: 7 + near * near * 17, v: .022 + near * .035,
      a: Math.random() * 6.3, spin: (Math.random() - .5) * 1.1, flip: Math.random() * 6.3, sway: Math.random() * 6.3,
      c: greens[Math.random() * greens.length | 0] };
  };
  function size() {
    dpr = Math.min(devicePixelRatio, 1.5); w = innerWidth; h = canvas.clientHeight || innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    const n = still ? 0 : w < 760 ? 9 : 18;
    while (leaves.length < n) leaves.push(fresh(true));
    leaves.length = n;
  }

  function drift(t, dt) {
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    leaves.forEach((l, i) => {
      l.y += l.v * dt; l.a += l.spin * dt; l.x += Math.sin(t * .6 + l.sway) * .012 * dt + .006 * dt;
      if (l.y > 1.08) leaves[i] = fresh(false);
      const s = l.s, turn = Math.cos(t * 1.1 + l.flip);
      g.save();
      g.translate(l.x * w, l.y * h); g.rotate(l.a); g.scale(1, .25 + .75 * Math.abs(turn));
      g.fillStyle = l.c[turn > 0 ? 0 : 1]; g.globalAlpha = .82;
      g.beginPath(); g.moveTo(-s, 0); g.bezierCurveTo(-s * .4, -s * .72, s * .5, -s * .6, s * 1.15, 0); g.bezierCurveTo(s * .5, s * .6, -s * .4, s * .72, -s, 0); g.fill();
      g.strokeStyle = l.c[turn > 0 ? 1 : 0]; g.lineWidth = Math.max(.7, s * .06);
      g.beginPath(); g.moveTo(-s * 1.35, 0); g.lineTo(s * .95, 0); g.stroke();
      g.restore();
    });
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
  addEventListener('resize', size); size();
  if (matchMedia('(hover:hover)').matches && !still) addEventListener('pointermove', e => { tx = e.clientX / w - .5; });
  if (still) addEventListener('scroll', () => walk(where()), { passive: true });
  requestAnimationFrame(frame);
})();
