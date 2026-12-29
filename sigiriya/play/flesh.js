'use strict';
// Bodies of people and animals: closed skins made beforehand on the PC (bodies.js), here they get their joints, clothes and movement.
const BODY = {
  n: 0,
  // one skin out of the packed text: places, directions, colours, joints and triangles
  get(id) {
    const [t, box, s] = BODIES[id]; const b = atob(s), n = t[0], B = new Uint8Array(b.length), D = new DataView(B.buffer), P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), J = new Float32Array(n * 4), W = new Float32Array(n * 4), idx = new Uint32Array(t[1]), k = t[2]; let o = 0; for (let i = 0; i < b.length; i++) B[i] = b.charCodeAt(i);
    for (let a = 0; a < 3; a++) for (let i = 0; i < n; i++, o += 2) P[i * 3 + a] = box[a] + D.getUint16(o, true) / 65535 * box[a + 3];
    for (let a = 0; a < 3; a++) for (let i = 0; i < n; i++) N[i * 3 + a] = D.getInt8(o++) / 127; for (let a = 0; a < 3; a++) for (let i = 0; i < n; i++) C[i * 3 + a] = (D.getUint8(o++) / 255) ** 2;
    if (k) { for (let a = 0; a < 4; a++) for (let i = 0; i < n; i++) J[i * 4 + a] = k === 1 && a === 2 ? D.getUint8(o++) / 255 : D.getUint8(o++); for (let a = 0; a < 4; a++) for (let i = 0; i < n; i++) W[i * 4 + a] = D.getUint8(o++) / 255; } let l = 0; for (let i = 0; i < t[1]; i++) { let v = D.getUint8(o++); if (v > 191) { v = v - 192 << 16 | D.getUint16(o, true); o += 2; } l += v & 1 ? -(v + 1 >> 1) : v >> 1; idx[i] = l; }
    return { P, N, C, J: k ? J : null, W: k ? W : null, idx };
  },
  geo(l, people) { const g = new THREE.BufferGeometry(), cat = (k, s) => { let n = 0; for (const q of l) n += q[k].length; const a = new Float32Array(n); n = 0; for (const q of l) { a.set(q[k], n); n += q[k].length; } return new THREE.BufferAttribute(a, s); }; let n = 0, o = 0, c = 0; for (const q of l) n += q.idx.length; const ix = new Uint32Array(n); for (const q of l) { for (let i = 0; i < q.idx.length; i++) ix[c++] = q.idx[i] + o; o += q.P.length / 3; } g.setAttribute('position', cat('P', 3)); g.setAttribute('normal', cat('N', 3)); g.setAttribute('color', cat('C', 3)); if (l[0].J) { g.setAttribute(people ? 'bn' : 'skinIndex', cat('J', 4)); g.setAttribute(people ? 'ms' : 'skinWeight', cat('W', 4)); } g.setIndex(new THREE.BufferAttribute(ix, 1)); return g; }
};
// animals described by rings and balls in makeSpecies; their skins were made in the same order
const melt = (fn, mat = MAT.fur) => [BODY.geo([BODY.get('m' + BODY.n++)]), mat];

// ---------- elephant ----------
// joints: name, parent, turning point. 2-5 upper legs, 6-9 lower legs, 10-13 trunk, 14-15 tail
const ELE = [[-1, [0, 0, 0]], [0, [0, 2.12, 1.5]], [0, [.4, 1.5, .88]], [0, [-.4, 1.5, .88]], [0, [.4, 1.55, -1.05]], [0, [-.4, 1.55, -1.05]], [2, [.4, .72, .87]], [3, [-.4, .72, .87]], [4, [.4, .82, -1.0]], [5, [-.4, .82, -1.0]], [1, [0, 1.9, 2.36]], [10, [0, 1.46, 2.5]], [11, [0, 1.0, 2.53]], [12, [0, .56, 2.54]], [0, [0, 2.12, -1.6]], [14, [0, 1.5, -1.78]]];
function boned(geo, mat, def) { const b = def.map(() => new THREE.Bone()); def.forEach(([p, v], i) => { const o = p < 0 ? [0, 0, 0] : def[p][1]; b[i].position.set(v[0] - o[0], v[1] - o[1], v[2] - o[2]); if (p >= 0) b[p].add(b[i]); }); const m = new THREE.SkinnedMesh(geo, mat); m.add(b[0]); b[0].updateMatrixWorld(true); m.bind(new THREE.Skeleton(b)); geo.boundingSphere = new THREE.Sphere(V3(0, 1.5, .4), 3.2); return [m, b]; }

// ---------- people ----------
// joints: 0 hips, 1 chest, 2 head, 3-4 upper arms, 5-6 lower arms and hands, 7-8 thighs, 9-10 shins, 11-12 feet, 13 skirt
// colours: 1 skin, 2 upper clothes, 3 lower clothes, 4 hair, 0 as given
const CROWD = {
  N: LOW ? 70 : 150, R: LOW ? 11 : 17, sets: [],
  vert: `attribute vec4 bn,ms,iA,iB,iC; flat varying vec3 cA,cB,cC; flat varying vec2 vPt; varying vec4 vMs;
    void rx(float a,vec3 c,inout vec3 p,inout vec3 n){float s=sin(a),k=cos(a); p-=c; p.yz=vec2(k*p.y-s*p.z,s*p.y+k*p.z)+c.yz; p.x+=c.x; n.yz=vec2(k*n.y-s*n.z,s*n.y+k*n.z);}
    void ry(float a,inout vec3 p,inout vec3 n){float s=sin(a),k=cos(a); p.xz=vec2(k*p.x+s*p.z,k*p.z-s*p.x); n.xz=vec2(k*n.x+s*n.z,k*n.z-s*n.x);}
    void limb(float j,inout vec3 p,inout vec3 n){ float A=iB.w,s=mod(j,2.)>.5?1.:-1.,ph=iA.w+(s<0.?3.14159:0.),sn=sin(ph),cs=cos(ph),up=fract(iC.w);
      if(j>12.5){float a=A*.8*sin(iA.w)*clamp(p.x/.11,-1.,1.)*smoothstep(.98,.7,p.y); rx(-a,vec3(0.,.92,0.),p,n);}
      else if(j>6.5){float th=A*sn,kn=A*(.22+1.9*pow(max(cos(ph+.25),0.),1.5)),fp=A*(1.1*smoothstep(0.,1.,-sn)*smoothstep(-.6,.6,cs)-.6*smoothstep(.5,1.,sn));
        if(j>10.5)rx(fp+th-kn,vec3(s*.1,.085,-.02),p,n); if(j>8.5)rx(kn,vec3(s*.095,.49,.01),p,n); rx(-th,vec3(s*.086,.9,0.),p,n);}
      else if(j>2.5){ if(j>4.5){vec3 e=vec3(s*.22,1.13,-.024); rx(-(.22+.9*A*max(-sn,0.)*1.2)-1.75*up,e,p,n); if(up>0.){p-=e; ry(-s*.62*up,p,n); p+=e;}} rx(.85*A*sn-.55*up,vec3(s*.17,1.39,-.014),p,n); }
      if(j>.5&&j<6.5&&(j<1.5||j>2.5))ry(-.22*A*sin(iA.w),p,n);
      p.y-=.84*(1.-cos(A*sin(iA.w))); p.x+=.03*A*cos(iA.w); }`,
  move: 'vec3 p0=position,p1=position,n0=normal,n1=normal; limb(bn.x,p0,n0); if(bn.z>.001){limb(bn.y,p1,n1); p0=mix(p0,p1,bn.z); n0=normalize(mix(n0,n1,bn.z));}',
  mats() {
    const V = CROWD.vert, own = 'varying vec3 vO; flat varying mat3 vRo;';
    MAT.people = patch(new THREE.MeshStandardMaterial({ roughness: .9, vertexColors: true }), `
      vec4 m4=vMs*vMs; m4*=m4; m4*=m4; float ow=max(1.-dot(vMs,vec4(1.)),0.); ow*=ow; ow*=ow; ow*=ow; float ms_=dot(m4,vec4(1.))+ow; m4/=ms_; ow/=ms_; float sk=m4.x,tp=m4.y,bt=m4.z,hr=m4.w,nr=clamp(1.5-far/26.,0.,1.),pt=floor(vPt.x),cl=tp+bt; vec3 o=vO,skin=cA,c1=cB,c2=cC;
      if(cl>.05){ float m=B(o*vec3(1.,.36,1.)+vPt.y,13.,.0075*cl*nr)*.6+B(o*vec3(1.2,.7,1.)+vPt.y+4.,31.,.0024*cl*nr)*.4, f=.7+.6*m; c1*=f; c2*=f;
        if(nr>0.){ if(pt==1.)c1*=mix(1.,.5+.65*step(.5,fract(o.y*24.)),nr); else if(pt==2.){vec2 g=step(.66,fract(o.xy*vec2(17.,17.))); c1*=mix(1.,.62+.2*g.x+.24*g.y,nr);} else if(pt==3.){vec2 q=vec2(atan(o.x,o.z)*.13,o.y)/.034; c1=mix(c1,mix(vec3(LU(c1)*2.+.08),c1,.3),nr*bloom(q,.3)*.85);} if(pt==5.){vec2 g=step(.8,fract(vec2(atan(o.x,o.z)*3.5,o.y*11.))),g3=step(.93,fract(vec2(atan(o.x,o.z)*3.5+.35,o.y*11.+.4))); c2*=mix(1.,.62+.3*max(g.x,g.y)+.75*max(g3.x,g3.y),nr);} else if(pt==6.){ float bd=smoothstep(.17,.165,o.y)*smoothstep(.075,.08,o.y); c2=mix(c2,mix(vec3(.5,.33,.1),c2*.5,step(.5,fract(atan(o.x,o.z)*26.+floor(o.y*60.)*.5))),bd*nr*.8); {vec2 q=vec2(atan(o.x,o.z)*.17,o.y)/.055; c2=mix(c2,c2*.4+vec3(.09,.06,.015),nr*(1.-bd)*bloom(q,.24)*.8);} }
          float wv=.88+.24*N(o*420.); c1*=mix(1.,wv,nr); c2*=mix(1.,wv,nr); } }
      vec3 hc=mix(vec3(.011,.009,.008),vec3(.03,.017,.01),N(o*vec3(260.,18.,260.))); if(sk>.3){ skin*=.88+.24*F2(o*22.); if(o.y>1.6&&nr>0.){float hl=length((o-vec3(0.,1.688,-.0255))/vec3(.0805,.081,.094))+(N(o*vec3(420.,60.,420.))-.5)*.16; skin=mix(skin,hc,nr*smoothstep(1.13,1.,hl)*.9*step(o.z,.075));} B(o,95.,.00022*nr); float rim=1.-abs(dot(normalize(vViewPosition),normalize(vNormal))); skin*=vec3(1.+.2*rim,1.-.05*rim,1.-.12*rim);
        if(o.y>1.53&&o.z>.02&&nr>.2){ float x=abs(o.x); vec2 e=vec2(x-.031,o.y-1.6435-(x-.031)*.06); float al=length(vec2(e.x/.0138,e.y/(.0042+.0011*cos(e.x*200.)))),ir=length(e-vec2(0.,.0006));
          vec3 ey=mix(vec3(.4,.35,.32)*(1.-.5*smoothstep(.006,.0135,abs(e.x))),vec3(.032,.016,.009),smoothstep(.0068,.0057,ir)); ey=mix(ey,vec3(.004),smoothstep(.0028,.0022,ir)); ey+=vec3(.5)*smoothstep(.0011,.0005,length(e-vec2(.0016,.0018))); ey*=mix(1.,.3,smoothstep(-.0005,.0042,e.y));
          skin*=mix(1.,.72,smoothstep(1.9,1.1,length(vec2(e.x/.019,(e.y-.002)/.012)))); skin=mix(skin,vec3(.014,.009,.007),smoothstep(1.32,1.06,al)*step(-.004,e.y+.002)); skin=mix(skin,ey,smoothstep(1.04,.96,al));
          float br=smoothstep(.0042,.0022,abs(o.y-1.6655-.0022*cos((x-.03)*95.)+max(x-.045,0.)*.35))*smoothstep(.009,.014,x)*smoothstep(.056,.048,x)*(.55+.6*N(o*vec3(700.,260.,300.))); skin=mix(skin,vec3(.018,.012,.009),br*.85);
          float ly=o.y-1.5742,lx=x/.0225,lm=smoothstep(1.,.82,sqrt(lx*lx+(ly>0.?ly*ly/8.8e-5:ly*ly/1.2e-4))); skin=mix(skin,skin*vec3(1.02,.6,.58),lm*.75); skin*=1.-.75*smoothstep(.0013,.0003,abs(ly+.0006*cos(x*260.)))*smoothstep(.0225,.019,x);
          skin*=1.-.75*smoothstep(1.,.5,length(vec2((x-.0066)/.0042,(o.y-1.5985)/.0032)))*step(.085,o.z); if(vPt.y>.5)skin*=1.-.2*smoothstep(1.6,1.575,o.y)*smoothstep(1.53,1.55,o.y)*(.6+.6*N(o*600.)); } }
      if(hr>.05)B(o*vec3(1.,.1,1.),230.,.0009*hr*nr);
      diffuseColor.rgb*=skin*sk+c1*tp+c2*bt+hc*hr+ow; G=vRo*G;`, {
      vert: V + own, vmain: CROWD.move + ' transformed=p0; vMs=ms; cA=iA.rgb; cB=iB.rgb; cC=iC.rgb; vPt=vec2(iC.w,fract(iA.r*37.+iB.g*91.)); vO=position; vRo=mat3(modelMatrix)*mat3(instanceMatrix);',
      head: own + 'flat varying vec3 cA,cB,cC; flat varying vec2 vPt; varying vec4 vMs; float bloom(vec2 q,float r){q.x+=.5*step(1.,mod(q.y,2.)); vec2 f=fract(q)-.5; float a=atan(f.x,f.y),l=length(f); return smoothstep(r+.05,r-.05,l*(1.35-.35*cos(a*5.)))*smoothstep(.04,.09,l);}', rough: 'roughnessFactor=mix(mix(.94,.56,vMs.x),.5,vMs.w);' });
    const old = MAT.people.onBeforeCompile; MAT.people.onBeforeCompile = s => { old(s); s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', CROWD.move + ' vec3 objectNormal=n0;').replace('#include <begin_vertex>\n' + CROWD.move + ' transformed=p0;', 'vec3 transformed=p0;'); };
    CROWD.depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); CROWD.depth.onBeforeCompile = s => { s.vertexShader = V.replace(/flat varying[^;]*;|varying vec4 vMs;/g, '') + '\n' + s.vertexShader.replace('#include <begin_vertex>', CROWD.move + ' vec3 transformed=p0;'); };
  },
  // near and far shape of each kind of visitor
  build(scene) {
    CROWD.mats(); const kept = {}, get = id => kept[id] ||= BODY.get(id), kinds = [[0, ''], [1, 'long'], [1, 'long'], [0, ''], [1, 'bun']];
    const add = (g, cap, near) => { const q = new THREE.BufferGeometry(); for (const a in g.attributes) q.setAttribute(a, g.attributes[a]); q.setIndex(g.index); const at = ['iA', 'iB', 'iC'].map(n => { const a = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4); a.setUsage(THREE.DynamicDrawUsage); q.setAttribute(n, a); return a; }), m = new THREE.InstancedMesh(q, MAT.people, cap), d = new THREE.InstancedMesh(q, CROWD.depth, cap); d.instanceMatrix = m.instanceMatrix; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = d.frustumCulled = false; m.receiveShadow = true; d.layers.set(2); m.matrixAutoUpdate = d.matrixAutoUpdate = false; m.count = d.count = 0; scene.add(m, d); const e = { m, d, at, cap, near }; CROWD.sets.push(e); return e; };
    CROWD.kinds = kinds.map(([f, h], i) => [add(BODY.geo([get('p' + i), get('head' + h + f), get('hand' + f)], true), 20, true), add(BODY.geo([get('f' + i)], true), CROWD.N, false)]);
    const hat = new Geo();
    hat.loft([R3(0, 1.7, -.01, .165, .18), R3(0, 1.712, -.01, .16, .175), R3(0, 1.718, -.012, .098, .112), R3(0, 1.76, -.014, .091, .105), R3(0, 1.795, -.016, .07, .085), R3(0, 1.8, -.016, .02, .025)], 26, [.55, .43, .27]); hat.loft([R3(0, 1.716, -.012, .1005, .1145), R3(0, 1.74, -.013, .0965, .1105)], 26, [.1, .05, .035]);
    const plain = (g, j) => { const o = g.geo(), n = o.attributes.position.count, J = new Float32Array(n * 4), W = new Float32Array(n * 4); for (let i = 0; i < n; i++) J[i * 4] = J[i * 4 + 1] = j; return BODY.geo([{ P: o.attributes.position.array, N: o.attributes.normal.array, C: o.attributes.color.array, J, W, idx: o.index.array }], true); };
    CROWD.hat = add(plain(hat, 2), CROWD.N); { const b = new THREE.BoxGeometry(.155, .075, .008).translate(0, 1.485, .325); b.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(72).fill(.05), 3)); CROWD.phone = add(plain({ geo: () => b }, 1), 12); } CROWD.bag = add(BODY.geo([get('bag')], true), CROWD.N);
  },
  put(e, M, a, b, c) { const k = e.m.count; if (k >= e.cap) return false; e.m.instanceMatrix.array.set(M, k * 16); e.at[0].array.set(a, k * 4); e.at[1].array.set(b, k * 4); e.at[2].array.set(c, k * 4); e.m.count = k + 1; return true; },
  begin() { for (const e of CROWD.sets) e.m.count = 0; }, end() { for (const e of CROWD.sets) { e.d.count = e.m.count; e.m.visible = e.d.visible = e.m.count > 0; if (e.m.count) { e.m.instanceMatrix.needsUpdate = true; for (const a of e.at) a.needsUpdate = true; } } }
};
