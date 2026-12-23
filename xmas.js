// Christmas decorations. They appear by themselves in December and are gone on 1 January.
// Runs before nature.js (snow), site.js (hat on the 3D R) and robot.js, which wears the hat and says the greeting when html has the class "xmas".
(() => {
  if (new Date().getMonth() !== 11) return;
  const root = document.documentElement; root.classList.add('xmas');

  // A string of lights under the menu, redrawn to fit the screen width.
  const lights = document.createElement('div');
  lights.className = 'x-lights'; lights.setAttribute('aria-hidden', 'true');
  document.body.append(lights);
  const colours = ['#ffc14d', '#ff5a47', '#8fe06a', '#fff0c2'];
  let drawn = 0;
  function string() {
    const unit = parseFloat(getComputedStyle(lights).fontSize) || 1, w = Math.round(root.clientWidth / unit);
    if (w === drawn) return; drawn = w;
    const loops = Math.max(2, Math.round(w / 190)), step = w / loops, drop = 26; let wire = 'M0 4', bulbs = '', n = 0;
    for (let i = 0; i < loops; i++) {
      const x = i * step; wire += `Q${x + step / 2} ${4 + drop * 2} ${x + step} 4`;
      for (let k = 0; k < 5; k++) {
        const t = (k + .5) / 5, bx = x + step * t, by = 4 + drop * 4 * t * (1 - t), c = colours[n % 4];
        bulbs += `<g transform="translate(${bx.toFixed(1)} ${by.toFixed(1)}) rotate(${((.5 - t) * -24).toFixed(0)})"><g class="x-on" style="animation-delay:-${(n * 1.37 % 3.2).toFixed(2)}s"><circle cy="10" r="13" fill="${c}" opacity=".2"/><path d="M0 3c5 3 5 9 0 15c-5-6-5-12 0-15z" fill="${c}"/></g><rect x="-2.500" y="-1" width="5" height="5" rx="1" fill="#1b3a29"/></g>`;
        n++;
      }
    }
    lights.innerHTML = `<svg viewBox="0 0 ${w} 60"><path d="${wire}" fill="none" stroke="#0b2417" stroke-width="2"/>${bulbs}</svg>`;
  }
  string(); addEventListener('resize', string);

  // Paper star lanterns in the sky of the first screen.
  const point = (r, a) => `${(50 + r * Math.sin(a)).toFixed(1)} ${(50 - r * Math.cos(a)).toFixed(1)}`;
  const arm = Math.PI / 5; let dark = '', light = '';
  for (let i = 0; i < 5; i++) {
    const a = i * 2 * arm;
    light += `M50 50L${point(20, a - arm)}L${point(48, a)}Z`; dark += `M50 50L${point(48, a)}L${point(20, a + arm)}Z`;
  }
  const star = (cls, one, two) => `<svg class="x-star ${cls}" viewBox="0 0 100 210" aria-hidden="true"><path d="M50 0V104" stroke="#fff3c4" stroke-opacity=".55" stroke-width="1.500"/><g transform="translate(0 100)"><circle cx="50" cy="50" r="50" fill="${one}" opacity=".16"/><path d="${light}" fill="${one}"/><path d="${dark}" fill="${two}"/><circle cx="50" cy="50" r="7" fill="#fffbe6"/></g></svg>`;
  document.querySelector('#top .in').insertAdjacentHTML('beforeend', star('a', '#ffd873', '#f08d24') + star('b', '#ff8468', '#c92f2b'));

  // A small hat on the R in the menu.
  document.querySelector('.brand svg').insertAdjacentHTML('beforeend', '<g transform="translate(292 232) rotate(6) scale(1.9)"><path d="M31 27C34 9 52-3 70 1c14 3 25 11 29 22l-8 3c-4-5-8-7-12-7l3 9z" fill="#d8322c"/><rect x="25" y="21" width="63" height="13" rx="6.5" fill="#fff8ea"/><circle cx="97" cy="27" r="9" fill="#fff8ea"/></g>');

  // A real 3D hat on the big R. site.js calls this with its own 3D tools.
  window.xmasHat = ({ Group, Mesh, Geometry, Attribute, Material, letter, gold }) => {
    // A grid of points: u runs along the shape, v goes around it and closes on itself.
    const surface = (nu, nv, closed, at, look) => {
      const p = new Float32Array(nu * nv * 3), index = [];
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) p.set(at(i / (closed ? nu : nu - 1), j / nv * Math.PI * 2, i, j), (i * nv + j) * 3);
      for (let i = 0; i < (closed ? nu : nu - 1); i++) for (let j = 0; j < nv; j++) {
        const a = i * nv + j, b = i * nv + (j + 1) % nv, c = (i + 1) % nu * nv + j, d = (i + 1) % nu * nv + (j + 1) % nv;
        index.push(a, b, c, b, d, c);
      }
      const geometry = new Geometry(); geometry.setAttribute('position', new Attribute(p, 3)); geometry.setIndex(index); geometry.computeVertexNormals();
      const mesh = new Mesh(geometry, new Material({ metalness: 0, transparent: true, opacity: 0, side: 2, ...look }));
      mesh.onBeforeRender = () => { mesh.material.opacity = gold.opacity; mesh.material.depthWrite = gold.opacity > .5; };
      return mesh;
    };
    const rough = (i, j) => { const n = Math.sin(i * 127.1 + j * 311.7) * 43758.5; return n - Math.floor(n); };
    const red = { color: 0xc4161c, roughness: .8 }, fur = { color: 0xf4ece0, roughness: 1, emissive: 0x5a5048 };
    // The cloth follows a bent line: up, over, and down to the bobble.
    const P = [[0, 0], [-.06, .66], [.5, .82], [.86, .22]];
    const line = t => [0, 1].map(k => (1 - t) ** 3 * P[0][k] + 3 * (1 - t) ** 2 * t * P[1][k] + 3 * (1 - t) * t * t * P[2][k] + t ** 3 * P[3][k]);
    const cloth = surface(40, 36, false, (t, v) => {
      const [x, y] = line(t), [x2, y2] = line(t + .001), l = Math.hypot(x2 - x, y2 - y), tx = (x2 - x) / l, ty = (y2 - y) / l;
      const r = (1 - t) ** .85 * (1 + .05 * Math.sin(t * 22 + v * 2)), a = Math.cos(v) * (.06 + .5 * r), b = Math.sin(v) * (.06 + .34 * r);
      return [x + ty * a, y - tx * a, b];
    }, red);
    const band = surface(72, 14, true, (u, v, i, j) => {
      const s = u * Math.PI * 2, r = .125 + rough(i, j) * .035, out = Math.cos(v) * r;
      return [Math.cos(s) * (.55 + out), Math.sin(v) * r, Math.sin(s) * (.39 + out)];
    }, fur);
    const bobble = surface(18, 22, false, (t, v, i, j) => {
      const s = t * Math.PI, r = .155 + (i && i < 17 ? rough(i, j) * .03 : 0);
      return [P[3][0] + Math.sin(s) * Math.cos(v) * r, P[3][1] + Math.cos(s) * r, Math.sin(s) * Math.sin(v) * r];
    }, fur);
    const hat = new Group(); hat.add(cloth, band, bobble);
    hat.position.set(.52, 1.45, 0); hat.rotation.z = -.2; hat.scale.setScalar(.8);
    letter.add(hat);
  };})();
