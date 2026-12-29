'use strict';
// Photographed surfaces and plants from Poly Haven (polyhaven.com, CC0).
// Surfaces go into two texture arrays: colour, and slope x + slope y + roughness. Loading starts while the world is being built.
const PICS = {
  names: ['medieval_red_brick', 'worn_brick_floor', 'rock_face_03', 'gravelly_sand', 'leafy_grass', 'forest_leaves_02', 'bark_brown_02'], done: 0, all: 0, wait: [], dir: FINE ? 'tex/' : 'tex/s/',
  async pixels(url, w, h) {
    const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status);
    const b = await createImageBitmap(await r.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), [, g] = canvas(w, h, true); g.imageSmoothingQuality = 'high'; g.drawImage(b, 0, 0, w, h); b.close?.(); this.done++; return g.getImageData(0, 0, w, h).data;
  },
  array(S, n, fill, srgb) { const d = new Uint8Array(S * S * 4 * n); for (let i = 0; i < d.length; i++) d[i] = fill[i & 3]; const t = new THREE.DataArrayTexture(d, S, S, n); t.format = THREE.RGBAFormat; if (srgb) t.encoding = THREE.sRGBEncoding; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = FINE ? 8 : 4; t.needsUpdate = true; return t; },
  // plant pictures: colour with coverage, and slope x + slope y; empty until loaded
  plant(name, w, h) {
    if (!FINE) { w /= 2; h /= 2; } const T = (srgb) => { const t = new THREE.DataTexture(new Uint8Array(w * h * 4), w, h, THREE.RGBAFormat); if (srgb) t.encoding = THREE.sRGBEncoding; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; }, c = T(true), s = T(); this.all += 2;
    this.wait.push(Promise.all([this.pixels(`${this.dir}${name}.webp`, w, h), this.pixels(`${this.dir}${name}_n.jpg`, w, h)]).then(([a, b]) => { for (let i = 3; i < a.length; i += 4) a[i] = b[i - 1]; c.image.data.set(a); s.image.data.set(b); c.needsUpdate = s.needsUpdate = true; }).catch(e => console.warn('picture missing', name, e.message)));
    return [c, s];
  },
  // one photograph with see-through parts, unpacked away from the page's own thread
  photo(name, around) {
    const t = new THREE.Texture(); t.encoding = THREE.sRGBEncoding; t.anisotropy = FINE ? 8 : 4; t.flipY = false; if (around) t.wrapS = t.wrapT = THREE.RepeatWrapping; this.all++;
    this.wait.push(fetch(`${this.dir}${name}.webp`).then(r => { if (!r.ok) throw new Error(r.status); return r.blob(); }).then(b => createImageBitmap(b, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' })).then(i => { t.image = i; t.needsUpdate = true; this.done++; }).catch(e => { console.warn('picture missing', name, e.message); t.image = canvas(2, 2)[0]; t.needsUpdate = true; }));
    return t;
  },
  // a surface whose picture does not arrive stays plain: even grey over even grey, no slope
  async surfaces() {
    const S = FINE ? 1024 : 512, n = this.names.length, c = this.array(S, n, [128, 128, 128, 255], true), s = this.array(S, n, [128, 128, 235, 255]), k = S * S * 4; U.tPh.value = c; U.tPn.value = s; this.all += n * 2;
    await Promise.all(this.names.map(async (id, i) => { try {
      const [a, b] = await Promise.all([this.pixels(`${this.dir}${id}.webp`, S, S), this.pixels(`${this.dir}${id}_n.jpg`, S, S)]), m = [0, 0, 0]; let q = 0;
      for (let p = 0; p < k; p += 332) { for (let j = 0; j < 3; j++) m[j] += Math.pow(a[p + j] / 255, 2.2); q++; }
      c.image.data.set(a, i * k); s.image.data.set(b, i * k); U.uM.value[i].set(m[0] / q, m[1] / q, m[2] / q);
    } catch (e) { console.warn('picture missing', id, e.message); } }));
    c.needsUpdate = s.needsUpdate = true;
  }
};
