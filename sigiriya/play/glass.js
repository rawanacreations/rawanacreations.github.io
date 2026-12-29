// Glass buttons and panels: the edge bends the picture behind it, like a real lens. Browsers that cannot do that keep the plain frosted glass from the style sheet.
(() => {
  const NS = 'http://www.w3.org/2000/svg', made = new Map(), root = document.documentElement;
  root.classList.toggle('low', LOW);
  // the bright pill behind the chosen time of day slides across, it does not jump
  const bar = document.querySelector('#bar'), pill = document.createElement('b'); pill.id = 'pill'; bar.prepend(pill);
  const slide = () => { const b = bar.querySelector('[data-time][aria-pressed=true]'); if (!b || !b.offsetWidth) return; pill.style.width = b.offsetWidth + 'px'; pill.style.height = b.offsetHeight + 'px'; pill.style.transform = `translate(${b.offsetLeft}px,${b.offsetTop}px)`; requestAnimationFrame(() => pill.classList.add('on')); };
  new MutationObserver(slide).observe(bar, { subtree: true, attributes: true, attributeFilter: ['aria-pressed'] }); new ResizeObserver(slide).observe(bar); for (const b of bar.querySelectorAll('[data-time]')) new ResizeObserver(slide).observe(b); document.fonts?.ready.then(slide); slide();

  const chromium = !!navigator.userAgentData?.brands?.some(b => b.brand === 'Chromium'); // only this engine can bend a backdrop
  if (LOW || !chromium || matchMedia('(prefers-reduced-transparency:reduce)').matches) return;
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('width', 0); svg.setAttribute('height', 0); svg.setAttribute('aria-hidden', 'true'); svg.style.cssText = 'position:fixed;left:0;top:0'; document.body.append(svg);
  const tag = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p?.append(e); return e; };
  // a picture that says, for each spot, how far the light is bent: strong at the rim, nothing in the middle
  function lens(w, h, r) {
    const id = `lens-${w}-${h}-${r}`; if (made.has(id)) return id; const q = Math.max(w, h) > 420 ? .5 : 1, W = Math.max(2, Math.round(w * q)), H = Math.max(2, Math.round(h * q)), c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'), im = g.createImageData(W, H), d = im.data, rim = Math.min(20, h * .42), R = Math.min(r, w / 2, h / 2);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const x = (i + .5) / q - w / 2, y = (j + .5) / q - h / 2, ax = Math.abs(x) - (w / 2 - R), ay = Math.abs(y) - (h / 2 - R), ox = Math.max(ax, 0), oy = Math.max(ay, 0), l = Math.hypot(ox, oy), inn = R - l - Math.min(Math.max(ax, ay), 0), t = Math.min(1, Math.max(0, inn / rim)), m = (1 - t) ** 2.4;
      let nx = 0, ny = 0; if (l > 0) { nx = ox / l; ny = oy / l; } else if (ax > ay) nx = 1; else ny = 1; const k = (j * W + i) * 4; d[k] = 127.5 - 127 * m * nx * Math.sign(x); d[k + 1] = 127.5 - 127 * m * ny * Math.sign(y); d[k + 2] = 128; d[k + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    const f = tag('filter', { id, x: 0, y: 0, width: w, height: h, filterUnits: 'userSpaceOnUse', primitiveUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB' }, svg);
    tag('feGaussianBlur', { in: 'SourceGraphic', stdDeviation: w > 300 && h > 90 ? 9 : 4.5, result: 'b' }, f); tag('feImage', { href: c.toDataURL(), x: 0, y: 0, width: w, height: h, preserveAspectRatio: 'none', result: 'm' }, f); tag('feDisplacementMap', { in: 'b', in2: 'm', scale: 46, xChannelSelector: 'R', yChannelSelector: 'G' }, f);
    made.set(id, f); if (made.size > 40) { const used = new Set([...document.querySelectorAll('[data-lens]')].map(e => e.dataset.lens)); for (const [k, e] of made) if (!used.has(k) && k !== id) { e.remove(); made.delete(k); } } return id;
  }
  const fit = e => { const w = e.offsetWidth, h = e.offsetHeight; if (!w || !h) return; const id = lens(w, h, Math.round(Math.min(parseFloat(getComputedStyle(e).borderTopLeftRadius) || 0, h / 2, w / 2))); if (e.dataset.lens === id) return; e.dataset.lens = id; e.style.backdropFilter = `url(#${id}) saturate(1.7) brightness(var(--dim))`; };
  const ro = new ResizeObserver(l => { for (const x of l) fit(x.target); }); for (const e of document.querySelectorAll('#bar,#side button,#foot,#start,#note,#card,#panel,#wExit,#wAct,#wHelp,#wTools button')) ro.observe(e);
})();
