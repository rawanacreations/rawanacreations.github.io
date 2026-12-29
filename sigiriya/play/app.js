'use strict';
{
  const $ = s => document.querySelector(s), store = { get: k => { try { return localStorage.getItem('sigiri-' + k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem('sigiri-' + k, v); } catch { } } };
  const TXT = {
    si: { foot: 'ඇවිදලා බලමු', here: 'මෙතනට ඇවිදින්න', title: 'සීගිරිය', sub: 'සජීවී 3D සිතියම', start: 'උඩටම නගිමු', places: 'තැන් සහ සතුන්', search: 'තැනක් හොයන්න', p: 'තැන්', a: 'සතුන්', morning: 'උදේ', day: 'දවල්', evening: 'හවස', night: 'රෑ', rain: 'වැස්ස', pipes: 'යට දිය නළ', names: 'නම්', home: 'මුළු සිතියම', about: 'විස්තර', qual: 'Quality', qT: 'පින්තූර quality එක', qA: 'Phone එකට ගැළපෙන එක', qL: 'වේගවත්', qM: 'හොඳ', qH: 'උපරිම', qN: 'උපරිම එකේදී phone එක රත් වෙනවා නම්, හිර වෙනවා නම් හොඳ එක තෝරන්න. තේරුවම සිතියම ආයෙත් හැදෙනවා.', next: 'ඊළඟ', prev: 'කලින්', end: 'ඉවරයි', close: 'වහන්න', load: 'ගල, උයන්, වතුර මල් හැදෙනවා… පළමු පාර තත්පර කීපයක් යනවා.', hint: 'අල්ලලා කරකවන්න. ළං කරන්න, දුරස් කරන්න.', pipeNote: 'නිල් පාටින් යන්නේ පොළව යට වතුර. ගිම්හාන මාලිගා වටේ අගලේ ඉඳලා දිය මල්වලට.', none: 'එහෙම තැනක් නැහැ', step: (i, n) => `${i} / ${n}` },
    en: { foot: 'Walk around', here: 'Walk here', title: 'Sigiriya', sub: 'Living 3D map', start: 'Climb to the top', places: 'Places and animals', search: 'Find a place', p: 'Places', a: 'Animals', morning: 'Morning', day: 'Midday', evening: 'Evening', night: 'Night', rain: 'Rain', pipes: 'Buried water', names: 'Names', home: 'Whole map', about: 'About', qual: 'Quality', qT: 'Picture quality', qA: 'Best for this phone', qL: 'Fast', qM: 'Good', qH: 'Highest', qN: 'If the phone gets hot or slow on Highest, choose Good. The map is built again after you choose.', next: 'Next', prev: 'Back', end: 'Finish', close: 'Close', load: 'Building the rock, gardens and fountains. The first visit takes a few seconds.', hint: 'Drag to turn. Scroll or pinch to zoom.', pipeNote: 'Blue shows the water underground, from the moats round the summer palaces to the fountains.', none: 'No place by that name', step: (i, n) => `${i} of ${n}` }
  };
  const BEST = { lion: 'morning', climb: 'morning', aligala: 'morning', purple: 'morning' }; let autoTime = true;
  const S = { lang: store.get('lang') || 'si', time: 'evening', rain: false, pipes: false, names: true, sel: null, tour: -1 };
  let renderer, scene, cam, ctl, cube, labels = [], tween = null, ready = false, wet = 0, last = 0, acc = 0, frames = 0, ratio, tab = 'p', interacted = false;
  const items = PLACES.map(p => ({ ...p, kind: 'p' })).concat(ANIMALS.map(p => ({ ...p, kind: 'a', lvl: 4 }))), byId = Object.fromEntries(items.map(i => [i.id, i]));
  const L = () => TXT[S.lang];

  const posOf = i => {
    if (i.fly) return LIFE.eagle.position.toArray(); if (i.on) return LIFE.where[i.id]; if (i.pos) return i.pos;
    if (i.surf) return i.pos = onRock(i.surf[0], i.surf[1], 1.2);
    return i.pos = [i.at[0], (i.y ?? ground(i.at[0], i.at[1])) - (i.water ? 1.2 : 0), -i.at[1]];
  };
  const viewOf = i => { const p = posOf(i), [b, d, e, l] = i.view, k = d * (innerWidth < 640 ? (i.kind === 'a' ? 1.12 : 1.32) : 1), B = b * RAD, E = e * RAD; const t = V3(p[0], p[1] + l, p[2]); return [t.clone().add(V3(Math.sin(B) * Math.cos(E) * k, Math.sin(E) * k, -Math.cos(B) * Math.cos(E) * k)), t]; };
  const HOME = () => { const k = innerWidth < 640 ? 1.25 : 1; return [V3(-150 - 430 * k, 30 + 66 * k, -20 - 34 * k), V3(-90, 76, 10)]; };

  // ---------- camera ----------
  const cyl = v => ({ a: Math.atan2(-v.z - RC[1], v.x - RC[0]), r: Math.hypot(v.x - RC[0], -v.z - RC[1]), y: v.y });
  function keepOut(v) { // never under ground or inside the rock
    const c = cyl(v), top = c.r < 120 ? capH(v.x, -v.z) : 0; if (c.r < 190 && v.y < top + 1.5) { const need = rockR(c.a, clamp(v.y, 26, top)) + 1.6; if (c.r < need) { if (v.y > top - 6) v.y = Math.max(v.y, sumH(v.x, -v.z) + 1.6); else { v.x = RC[0] + Math.cos(c.a) * need; v.z = -(RC[1] + Math.sin(c.a) * need); } } } else if (c.r < 70) v.y = Math.max(v.y, sumH(v.x, -v.z) + 1.4);
    if (Math.abs(v.x) < 1190 && Math.abs(v.z) < 1190) v.y = Math.max(v.y, ground(v.x, -v.z) + 1.3); return v;
  }
  function fly([to, tgt], ms) {
    const a = cam.position.clone(), t0 = ctl.target.clone(), A = cyl(a), Bc = cyl(to), D = a.distanceTo(to); if (CALM || !ready) { cam.position.copy(to); ctl.target.copy(tgt); ctl.update(); return; }
    tween = { t: 0, ms: ms || clamp(900 + D * 5, 1300, 4300), f: e => { const w = A.a + adist(Bc.a, A.a) * e, r = lerp(A.r, Bc.r, e), arch = Math.sin(e * Math.PI) * Math.min(60, D * .14); cam.position.set(RC[0] + Math.cos(w) * r, lerp(A.y, Bc.y, e) + arch, -(RC[1] + Math.sin(w) * r)); const rim = rimR(w) + 14; if (r < rim + 30 && cam.position.y < 170 && Math.max(A.y, Bc.y) > 165) cam.position.y = lerp(cam.position.y, 172, 1 - sm(rim, rim + 30, r)); else keepOut(cam.position); ctl.target.lerpVectors(t0, tgt, sm(0, .85, e)); } };
  }

  // ---------- user interface ----------
  function select(id, { flyTo = true, hash = true } = {}) {
    const i = byId[id]; S.sel = i ? id : null; if (!i) { $('#card').hidden = true; document.body.classList.remove('carded'); try { history.replaceState(null, '', location.pathname + location.search); } catch { } return; }
    if (hash && !WALK.on) try { history.replaceState(null, '', '#' + id); } catch { }
    if (autoTime && ready && !WALK.on) { const w = BEST[id] || 'evening'; if (w !== S.time) { S.time = w; press(); light(); } } if (flyTo) WALK.on ? WALK.go(i) : fly(viewOf(i)); card(); $('#panel').hidden = true; $('#listBtn').setAttribute('aria-expanded', 'false');
  }
  function card() {
    const i = byId[S.sel]; if (!i) return; const o = S.lang === 'si' ? 'en' : 'si'; $('#card').hidden = false; document.body.classList.add('carded'); $('#cName').textContent = i[S.lang]; $('#cAlt').textContent = i[o]; $('#cAlt').lang = o; $('#cText').textContent = i.t[S.lang === 'si' ? 0 : 1]; $('#here').hidden = WALK.on || S.tour >= 0 || !!i.fly;
    const T = S.tour >= 0; $('#steps').hidden = !T; if (T) { $('#prev').textContent = L().prev; $('#next').textContent = S.tour === TOUR.length - 1 ? L().end : L().next; $('#prev').disabled = S.tour === 0; $('#count').textContent = L().step(S.tour + 1, TOUR.length); $('#prog').style.width = (S.tour + 1) / TOUR.length * 100 + '%'; } cardH = $('#card').offsetHeight;
  }
  function tour(k) { if (k >= TOUR.length) { S.tour = -1; select(null); fly(HOME()); return; } S.tour = Math.max(0, k); select(TOUR[S.tour]); }
  function close() { S.tour = -1; select(null); }
  function list() {
    const q = $('#find').value.trim().toLowerCase(), box = $('#items'); box.textContent = ''; const l = items.filter(i => i.kind === tab && (!q || i.si.toLowerCase().includes(q) || i.en.toLowerCase().includes(q)));
    const all = q && !l.length ? items.filter(i => i.si.includes(q) || i.en.toLowerCase().includes(q)) : l; for (const i of all) { const b = document.createElement('button'), s = document.createElement('small'); b.append(i[S.lang]); s.textContent = i[S.lang === 'si' ? 'en' : 'si']; s.lang = S.lang === 'si' ? 'en' : 'si'; b.append(s); b.onclick = () => { S.tour = -1; select(i.id); }; box.append(b); } if (!all.length) box.textContent = L().none;
  }
  function words() {
    document.documentElement.lang = S.lang; document.querySelectorAll('[data-t]').forEach(e => e.textContent = L()[e.dataset.t]); $('#find').placeholder = L().search; $('#find').setAttribute('aria-label', L().search); $('#x').setAttribute('aria-label', L().close); $('#lang').textContent = S.lang === 'si' ? 'English' : 'සිංහල'; $('#lang').lang = S.lang === 'si' ? 'en' : 'si';
    document.querySelectorAll('[data-l]').forEach(e => e.hidden = e.dataset.l !== S.lang); labels.forEach(l => { l.e.textContent = l.i[S.lang]; l.w = 0; }); if (S.sel) card(); list(); note(); WALK.words();
  }
  function note() { const n = $('#note'), t = S.pipes ? L().pipeNote : !interacted ? L().hint : ''; n.textContent = t; n.hidden = !t; }
  function press() { document.querySelectorAll('[data-time]').forEach(b => b.setAttribute('aria-pressed', b.dataset.time === S.time)); $('#rain').setAttribute('aria-pressed', S.rain); $('#pipes').setAttribute('aria-pressed', S.pipes); $('#names').setAttribute('aria-pressed', S.names); }
  function light() { lod(true); setTime(S.time, wet, renderer, scene); lod(); NEAR.update(cam.position, hiAt, true); focus(); reflect(); }
  // simpler tree shapes far away, small animals only where they can be seen
  const CS = V3(0, 0, 0); let hiAt = 999;
  function lod(all) {
    const c = cam.position, hi = c.y - (Math.abs(c.x) < 1190 && Math.abs(c.z) < 1190 ? WORLD.H(c.x, -c.z) : 0); U.uCam.value.copy(c); U.uNear.value = all ? 0 : LOW ? 40 : 72;
    if (!all) hiAt = hi; if (LIFE.beasts) for (const b of LIFE.beasts) b.o.visible = b.on !== false && b.o.position.distanceTo(c) < b.far;
  }
  function focus() { if (WALK.on) { cam.getWorldDirection(CS); CS.y *= .3; CS.multiplyScalar(cam.fov < 40 ? 120 : 38).add(cam.position); return SH.follow(renderer, CS, cam.fov < 40 ? 150 : 64); } const c = cam.position, d = c.distanceTo(ctl.target); CS.copy(ctl.target).sub(c).setLength(Math.min(d, 260)).add(c); SH.follow(renderer, CS, clamp(d * 1.05, 60, 360)); }
  function reflect() { WORLD.water.visible = false; const r = LIFE.rain.visible, p = LIFE.pipes.visible; LIFE.rain.visible = LIFE.pipes.visible = false; const q = uv(62, 0); cube.position.set(q[0], 7.5, -q[1]); { const rt = cube.renderTarget, old = renderer.getRenderTarget(); cube.updateMatrixWorld(); for (let i = 0; i < 6; i++) { rt.texture.generateMipmaps = i === 5; renderer.setRenderTarget(rt, i); renderer.render(scene, cube.children[i]); } renderer.setRenderTarget(old); } WU.tEnv.value = cube.renderTarget.texture; WORLD.water.visible = true; LIFE.rain.visible = r; LIFE.pipes.visible = p; }

  // ---------- labels ----------
  function makeLabels() { const box = $('#labels'); labels = items.map(i => { const e = document.createElement('button'); e.className = 'lab k' + i.kind + ' v' + i.lvl + (i.star ? ' star' : ''); e.tabIndex = -1; e.onclick = () => { S.tour = TOUR.indexOf(i.id) >= 0 && S.tour >= 0 ? TOUR.indexOf(i.id) : -1; select(i.id); }; box.append(e); return { e, i, on: false, w: 0 }; }); }
  const v = new THREE.Vector3(), RANGE = [0, 2600, 560, 210, 130];
  function hiddenByRock(x, y, z) { const c = cam.position, ex = x - c.x, ez = z - c.z, ox = c.x - RC[0], oz = c.z + RC[1], A = ex * ex + ez * ez || 1e-6, b = ox * ex + oz * ez, q = b * b - A * (ox * ox + oz * oz - 30625); if (q < 0) return false; const s = Math.sqrt(q), t0 = Math.max(0, (-b - s) / A), t1 = Math.min(1, (-b + s) / A); if (t1 <= t0) return false; for (let k = 1; k < 26; k++) { const f = t0 + (t1 - t0) * k / 26, X = lerp(c.x, x, f), Y = lerp(c.y, y, f), Z = lerp(c.z, z, f), dx = X - RC[0], dn = -Z - RC[1], r = Math.hypot(dx, dn); if (r > 175 || Y > 158) continue; const a = Math.atan2(dn, dx); if (Y < capH(X, -Z) - 1 && r < rimR(a) - 3 + wide(a, -8, 48) * 60 * (1 - sm(34, 125, Y))) return true; } return false; }
  function drawLabels(full) {
    if (WALK.on) { if (full) for (const l of labels) if (l.on || l.first === undefined) { l.on = false; l.first = 1; l.e.style.display = 'none'; } return; } const W = innerWidth, H = innerHeight, used = [], sel = S.sel; if (full) { const c = $('#card'); if (!c.hidden) { const r = c.getBoundingClientRect(); used.push([r.left, r.top, r.right, r.bottom]); } for (const q of ['#head', '#bar', '#side', '#note']) { const r = $(q).getBoundingClientRect(); used.push([r.left, r.top, r.right, r.bottom]); } }
    for (const l of labels) { const p = posOf(l.i); l.d = cam.position.distanceTo(v.set(p[0], p[1] + (l.i.h || 0), p[2])); v.project(cam); l.x = (v.x + 1) / 2 * W; l.y = (1 - v.y) / 2 * H; l.vis = v.z < 1 && l.x > -60 && l.x < W + 60 && l.y > 0 && l.y < H; l.p = p; }
    if (full) for (const l of labels.slice().sort((a, b) => (b.i.id === sel) - (a.i.id === sel) || a.i.lvl - b.i.lvl || (b.i.star || 0) - (a.i.star || 0) || a.d - b.d)) {
      let on = l.vis && S.names && (l.d < RANGE[l.i.lvl] || l.i.id === sel); if (on && l.i.lvl === 1 && l.d < 9) on = false; if (on && l.i.id !== sel && !(l.i.fly) && hiddenByRock(l.p[0], l.p[1] + (l.i.h || 0), l.p[2])) on = false;
      if (on) { if (!l.w) { l.e.style.display = 'block'; l.w = l.e.offsetWidth; l.first = undefined; } const r = [l.x - l.w / 2 - 3, l.y - 40, l.x + l.w / 2 + 3, l.y + 2]; if (r[0] < 0 || r[2] > W || used.some(u => r[0] < u[2] && r[2] > u[0] && r[1] < u[3] && r[3] > u[1])) on = false; else used.push(r); }
      if (on !== l.on || l.first === undefined) { l.on = on; l.first = 1; l.e.style.display = on ? 'block' : 'none'; } l.e.classList.toggle('sel', l.i.id === sel);
    }
    for (const l of labels) if (l.on) l.e.style.transform = `translate(${(l.x - l.w / 2).toFixed(1)}px,${(l.y - 40).toFixed(1)}px)`;
  }

  // ---------- main loop ----------
  function frame(now) {
    requestAnimationFrame(frame); if (document.hidden && !window.APP.test) return; const dt = Math.min(.1, (now - last) / 1000 || 0); last = now; step(dt);
    acc += dt; frames++; if (acc > 1.6 && !tween) { const f = frames / acc, max = Math.min(devicePixelRatio, 2, cap); if (f < 45 && ratio > .7) { cap = ratio * .97; capT = now + 25000; ratio = Math.max(.7, ratio * (f < 28 ? .78 : .88)); } else if (f > 56 && ratio < max) ratio = Math.min(max, ratio * 1.1); if (now > capT) cap = 9; if (Math.abs(ratio - renderer.getPixelRatio()) > .02) { renderer.setPixelRatio(ratio); FU.uH.value = innerHeight * ratio * .9; } } if (acc > 1.6) acc = frames = 0;
  }
  let tick = 0, lift = 0, cardH = 0, cap = 9, capT = 0;
  function step(dt) {
    U.uT.value += dt; const t = U.uT.value; if (tween) { tween.t += dt * 1000 / tween.ms; const k = Math.min(1, tween.t); tween.f(k * k * k * (k * (k * 6 - 15) + 10)); if (k >= 1) tween = null; }
    const up = innerWidth < 640 && !$('#card').hidden && !WALK.on ? cardH * .52 : 0; if (Math.abs(up - lift) > .5) { lift = CALM ? up : lerp(lift, up, Math.min(1, dt * 4)); cam.setViewOffset(innerWidth, innerHeight, 0, lift, innerWidth, innerHeight); }
    if (WALK.on) WALK.step(dt, cam); else ctl.update(); if (!tween && !WALK.on) { const y = cam.position.y; keepOut(cam.position); if (y !== cam.position.y) cam.lookAt(ctl.target); }
    const want = S.rain ? 1 : 0; if (Math.abs(wet - want) > .001) { const o = wet; wet += clamp(want - wet, -dt * .8, dt * .8); if (Math.abs(wet - want) < .01) wet = want; setTime(S.time, wet, renderer, scene); if (wet === want) reflect(); }
    FU.uP.value = lerp(1, 1.75, wet) * (1 + .06 * Math.sin(t * 1.3)); for (const f of LIFE.ticks) f(t);
    if (tick % 6 === 0) lod(); NEAR.update(cam.position, hiAt); focus(); DYN.draw(renderer, scene, CS, WALK.on && cam.fov >= 40 ? 30 : SH.r); renderer.render(scene, cam); drawLabels(tick++ % 7 === 0);
  }
  // Let the graphics card prepare all its programs side by side, before the first picture waits for them one by one.
  async function warm() {
    const gl = renderer.getContext(), x = gl.getExtension('KHR_parallel_shader_compile'), own = gl.getProgramParameter, l = []; renderer.debug.checkShaderErrors = !!window.CHECK; if (!x || window.CHECK) return;
    lod(); gl.getProgramParameter = (p, k) => k === gl.ACTIVE_UNIFORMS ? (l.push(p), 0) : own.call(gl, p, k); try { renderer.compile(scene, cam); } finally { delete gl.getProgramParameter; }
    const t0 = performance.now(); while (performance.now() - t0 < 30000 && l.some(p => !gl.getProgramParameter(p, x.COMPLETION_STATUS_KHR))) await new Promise(r => setTimeout(r, 25)); window.APP.warm = [l.length, performance.now() - t0 | 0];
    // they were made without their lists of inputs (asking for those would have meant waiting); add the lists now, to the programs and to the materials that use them
    let K; for (const p of renderer.info.programs) { K = p.getUniforms().constructor; const u = new K(gl, p.program); p.getUniforms = () => u; }
    scene.traverse(o => { for (const m of [].concat(o.material || [])) { const q = renderer.properties.get(m); if (q.currentProgram) q.uniformsList = K.seqWithValue(q.currentProgram.getUniforms().seq, q.uniforms); } });
  }
  function size() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h); cam.aspect = w / h; if (!WALK.on) cam.fov = w < h ? 58 : 46; cam.updateProjectionMatrix(); FU.uH.value = h * renderer.getPixelRatio() * .9; labels.forEach(l => l.w = 0); cardH = $('#card').offsetHeight; if (lift) cam.setViewOffset(w, h, 0, lift, w, h); }

  async function start() {
    const say = async p => { const b = $('#load i').style; if (p === .96) b.transition = 'transform 9s cubic-bezier(.1,.6,.3,1)'; b.transform = 'scaleX(' + (p < .96 ? p * .55 : p === 1 ? 1 : .96) + ')'; if (p === .96) await new Promise(r => setTimeout(r, 60)); await new Promise(r => setTimeout(r, 16)); };
    words(); if (!window.THREE || !THREE.OrbitControls) return fail(); if (KEEP) { KEEP.setItem('sigiri-try', QL); const ok = () => KEEP.removeItem('sigiri-try'); addEventListener('pagehide', ok); document.addEventListener('visibilitychange', () => { if (document.hidden) ok(); }); (function wait() { ready || window.APP?.error ? setTimeout(ok, 8000) : setTimeout(wait, 1000); })(); } try { renderer = new THREE.WebGLRenderer({ canvas: $('#view'), antialias: true, powerPreference: 'high-performance' }); } catch { return fail(); } if (!renderer.capabilities.isWebGL2) return fail();
    ratio = Math.min(devicePixelRatio, { low: 1.5, mid: 1.8, high: 2 }[QL]); renderer.setPixelRatio(ratio); renderer.outputEncoding = THREE.sRGBEncoding; renderer.toneMapping = THREE.CustomToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
    renderer.domElement.addEventListener('webglcontextrestored', () => { if (!ready) return; SH.name = null; SH.at.set(1e9, 0, 0); light(); }); // the graphics card dropped the page: the kept shadow pictures are empty now
    scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(46, 1, .3, 24000); cube = new THREE.CubeCamera(.5, 20000, new THREE.WebGLCubeRenderTarget(LOW ? 256 : 512, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }));
    // the reflection is drawn with the same programs as the screen, so that nothing has to be prepared twice
    cube.renderTarget.isXRRenderTarget = true; cube.renderTarget.texture.encoding = THREE.sRGBEncoding;
    await say(.04); const pics = PICS.surfaces(); await buildWorld(scene, say); await say(.86); visitors(scene); const n0 = scene.children.length; animals(scene); { const b = new THREE.Box3(), v = V3(); scene.updateMatrixWorld(); LIFE.beasts = scene.children.slice(n0).filter(o => o.position.lengthSq() > 1 && !o.isPoints).map(o => ({ o, far: clamp(b.setFromObject(o).getSize(v).length() * 130, 70, 900) })); for (const q of LIFE.beasts) q.o.traverse(m => { if (m.isMesh && !m.material.isMeshBasicMaterial) m.layers.enable(1); }); } await say(.93); waterworks(scene); skyAndLight(scene); NEAR.init();
    ctl = new THREE.OrbitControls(cam, $('#view')); Object.assign(ctl, { enableDamping: !CALM, dampingFactor: .07, minDistance: 2.5, maxDistance: 2400, maxPolarAngle: 1.56, screenSpacePanning: false, rotateSpeed: .55, zoomSpeed: .9 }); ctl.addEventListener('start', () => { tween = null; if (!interacted) { interacted = true; note(); } });
    const [c, t] = HOME(); cam.position.copy(c); ctl.target.copy(t); makeLabels(); WALK.init(onFoot); size(); words(); press(); addEventListener('resize', size); await pics; await Promise.all(PICS.wait); await say(.96); SH.name = S.time; setTime(S.time, wet, renderer, scene); await warm(); SH.name = null; light(); ready = true; await say(1);
    const h = decodeURIComponent(location.hash.slice(1)); if (byId[h]) { select(h); } else if (h === 'walk') walk(); requestAnimationFrame(frame); $('#load').classList.add('done'); setTimeout(() => $('#load').remove(), 900); window.APP.ready = true;
  }
  // ---------- on foot ----------
  function walk(i) { S.tour = -1; tween = null; if (!i) select(null); S.pipes = LIFE.pipes.visible = false; press(); $('#panel').hidden = true; ctl.enabled = false; cam.near = .18; WALK.start(i); if (i) card(); note(); }
  const onFoot = {
    S, items, posOf, store, get canvas() { return $('#view'); }, hidden: (x, y, z) => hiddenByRock(x, y, z), card: id => select(id, { flyTo: false }), time: t => { autoTime = false; S.time = t; press(); light(); },
    moved() { WALK.step(0, cam); lod(); NEAR.update(cam.position, 2, true); SH.at.set(1e9, 0, 0); },
    left(p) { ctl.enabled = true; cam.near = .3; cam.rotation.order = 'XYZ'; const a = p.yaw * RAD, f = V3(Math.sin(a), 0, -Math.cos(a)), t = V3(p.x, p.y + 2, p.z).addScaledVector(f, 14); size(); ctl.target.copy(t); if (S.sel) card(); fly([cam.position.clone().addScaledVector(f, -34).add(V3(0, 26, 0)), t]); }
  };
  function fail() { $('#load p').textContent = S.lang === 'si' ? 'මේ browser එකේ 3D පෙන්නන්න බැහැ. Chrome හරි Edge හරි අලුත් එකකින් බලන්න.' : 'This browser cannot show 3D. Please try a recent Chrome, Edge, Firefox or Safari.'; }

  // ---------- events ----------
  $('#start').onclick = () => tour(0); $('#foot').onclick = () => walk(); $('#here').onclick = () => walk(byId[S.sel]); $('#next').onclick = () => tour(S.tour + 1); $('#prev').onclick = () => tour(S.tour - 1); $('#x').onclick = close; $('#home').onclick = () => { close(); fly(HOME()); };
  $('#listBtn').onclick = () => { const p = $('#panel'); p.hidden = !p.hidden; $('#listBtn').setAttribute('aria-expanded', !p.hidden); if (!p.hidden) list(); };
  document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; document.querySelectorAll('[data-tab]').forEach(q => q.setAttribute('aria-pressed', q === b)); list(); });
  $('#find').oninput = list; $('#lang').onclick = () => { S.lang = S.lang === 'si' ? 'en' : 'si'; store.set('lang', S.lang); words(); };
  document.querySelectorAll('[data-time]').forEach(b => b.onclick = () => { autoTime = false; S.time = b.dataset.time; press(); light(); });
  $('#rain').onclick = () => { S.rain = !S.rain; press(); }; $('#names').onclick = () => { S.names = !S.names; press(); };
  $('#view').addEventListener('pointerdown', () => { if (WALK.on) { $('#panel').hidden = true; $('#listBtn').setAttribute('aria-expanded', 'false'); } });
  $('#pipes').onclick = () => { S.pipes = !S.pipes; LIFE.pipes.visible = S.pipes; press(); note(); if (S.pipes) { S.tour = -1; select(null); const q = uv(71, 0); fly([V3(q[0] - 62, 74, -q[1] + 62), V3(q[0], 1, -q[1])]); } };
  $('#about').onclick = () => $('#info').showModal(); $('#info').onclick = e => { if (e.target === $('#info') || e.target.closest('[data-close]')) $('#info').close(); };
  $('#src').innerHTML = ''; for (const [n, u] of SOURCES) { const li = document.createElement('li'), a = document.createElement('a'); a.href = u; a.textContent = n; a.target = '_blank'; a.rel = 'noopener'; li.append(a); $('#src').append(li); }
  // picture quality: only where the choice can be remembered
  if (KEEP) { $('#qual').hidden = false; const set = KEEP.getItem('sigiri-q') || ''; for (const b of document.querySelectorAll('[data-q]')) { b.setAttribute('aria-pressed', b.dataset.q === set); b.onclick = () => { if (b.dataset.q === set) return $('#qbox').close(); b.dataset.q ? KEEP.setItem('sigiri-q', b.dataset.q) : KEEP.removeItem('sigiri-q'); KEEP.removeItem('sigiri-try'); location.reload(); }; } }
  $('#qual').onclick = () => $('#qbox').showModal(); $('#qbox').onclick = e => { if (e.target === $('#qbox')) $('#qbox').close(); };
  addEventListener('keydown', e => { if (e.target.matches?.('input') || $('#info').open || $('#qbox').open) return; if (e.key === 'Escape') { $('#panel').hidden = true; close(); } if (S.tour >= 0 && e.key === 'ArrowRight') tour(S.tour + 1); if (S.tour > 0 && e.key === 'ArrowLeft') tour(S.tour - 1); });
  addEventListener('hashchange', () => { const h = decodeURIComponent(location.hash.slice(1)); if (ready && byId[h] && h !== S.sel) select(h, { hash: false }); });
  $('#view').addEventListener('dblclick', e => { if (WALK.on) return; const r = new THREE.Raycaster(); r.setFromCamera({ x: e.clientX / innerWidth * 2 - 1, y: 1 - e.clientY / innerHeight * 2 }, cam); const h = r.intersectObjects([WORLD.rock, WORLD.terrain, WORLD.water])[0]; if (!h) return; const d = Math.max(14, h.distance * .35), k = cam.position.clone().sub(h.point).normalize(); k.y = Math.max(k.y, .25); fly([h.point.clone().add(k.normalize().multiplyScalar(d)), h.point]); });

  // the phone's Back button closes what is open, one thing at a time; false means nothing was left to close
  const back = () => { for (const d of [$('#info'), $('#qbox')]) if (d.open) { d.close(); return true; } if (!$('#map').hidden) { $('#mapX').click(); return true; } if (!$('#bino').hidden) { $('#wBino').click(); return true; } if (!$('#panel').hidden) { $('#listBtn').click(); return true; } if (S.sel) { close(); return true; } if (WALK.on) { WALK.stop(); return true; } return false; };
  window.APP = { back, S, select, step, light, fly, walk, get cam() { return cam; }, get scene() { return scene; }, get ctl() { return ctl; }, get renderer() { return renderer; }, look(a, b) { tween = null; cam.position.set(...a); ctl.target.set(...b); ctl.update(); }, view(id) { tween = null; const w = BEST[id] || 'evening'; if (autoTime && w !== S.time) { S.time = w; light(); } const [a, b] = viewOf(byId[id]); cam.position.copy(a); ctl.target.copy(b); ctl.update(); lod(); NEAR.update(cam.position, hiAt, true); }, setWet(w) { wet = w; S.rain = !!w; light(); } };
  const hot = window.claude?.hot; hot?.snapshot?.(() => ({ time: S.time, rain: S.rain, sel: S.sel, tour: S.tour, walk: WALK.on, cam: cam && cam.position.toArray(), tgt: ctl && ctl.target.toArray() }));
  const go = d => { if (d?.time && TIMES[d.time]) S.time = d.time; if (d?.rain) { S.rain = true; } start().then(() => { if (d?.cam && ready) { if (d.sel) { S.tour = d.tour ?? -1; select(d.sel, { flyTo: false }); } window.APP.look(d.cam, d.tgt); if (d.walk) walk(byId[d.sel]); } }).catch(e => { console.error(e); window.APP.error = String(e.stack || e); fail(); }); };
  hot?.ready ? hot.ready(go) : go(hot?.data);
}
