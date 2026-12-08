
// ================================================================ the film's timeline (seconds) — everything below reads it
const TL = {
  irisOut: [5.0, 6.2], soil: 5.6, infect: 9.4,
  pop: 12.5, popEnd: 13.4, hyphae: [13.4, 17.0], push: [17.2, 21.0], brainTag: 18.0,
  irisBack: [21.0, 22.0], climb: [22.0, 28.6], hTag: 26.0, under: [28.6, 29.0],
  quiet: [29.0, 30.0], sun: 29.2, noonTag: 29.4, bite: 31.25, dead: [31.25, 33.6],
  stalk: [35.0, 40.6], spores: [41.0, 45.6], victim: 45.0, plate: 46.5, title: 46.8, end: 54.5,
};
// ids: 0 sky · 1 far trees · 2 ground · 3 ferns · 4 big trunks · 5 foliage · 6–10 soil · 11 roots · 12 stones · 13 leaf litter
//      14 sapling stem · 15 sapling leaves · 16 the leaf · 20 trail ants · 21 our ant · 23 the next ant · 24 spores on the floor · 25 falling spores
//      30 shell (section) · 31 cavity · 32 muscles · 33 brain · 34 gut · 40 stalk · 41 hyphae
// scale: 1 unit = 10 cm. Ground y = 0, the soil's cut face at z = 0, the ant trail along x at z = TZ.
const TZ = -0.25;

// ---------------------------------------------------------------- soil block (tropical: dark litter, dark topsoil, red laterite, ochre)
const TOP = -0.004, X0 = -24, X1 = 24, ZB = -7;
const bLit = x => -0.07 + 0.015 * fbm1(x * 2.3, 2);
const bTop = x => -0.62 + 0.1 * fbm1(x * 0.9, 5) + 0.025 * fbm1(x * 5, 6);
const bSub = x => -1.75 + 0.16 * fbm1(x * 0.6, 9) + 0.04 * fbm1(x * 3.5, 10);
const bWea = x => -2.7 + 0.14 * fbm1(x * 0.7, 13);
const REV = { lit: [5.6, 0.8], top: [5.9, 0.95], sub: [6.35, 1.0], wea: [6.8, 0.9], bed: [7.15, 0.9] };
const sweepX = x => clamp((x + 6) / 14, 0, 1);   // the same sweep as the shader's reveal (revMode 1)
function soilRev(x, y) {
  const r = y > bLit(x) ? REV.lit : y > bTop(x) ? REV.top : y > bSub(x) ? REV.sub : y > bWea(x) ? REV.wea : REV.bed;
  return r[0] + r[1] * sweepX(x);
}
function layer(upper, lower, id, color, rev) {
  const sh = new THREE.Shape();
  const N = 360;
  for (let i = 0; i <= N; i++) { const x = lerp(X0, X1, i / N); i ? sh.lineTo(x, upper(x)) : sh.moveTo(x, upper(x)); }
  for (let i = N; i >= 0; i--) { const x = lerp(X0, X1, i / N); sh.lineTo(x, lower(x)); }
  const g = new THREE.ExtrudeGeometry(sh, { depth: -ZB, bevelEnabled: false, steps: 1, curveSegments: 1 });
  g.translate(0, 0, ZB);
  const b = new Builder();
  append(b, g, new THREE.Matrix4(), () => [1, 1, 1], V(1, 0, 0));
  add(b.geo(), mat({ id, kind: 1, color, dir: 0, angle: 0.62 + id * 0.11, outline: 0.55, dens: 1.0, rev }));
}
layer(() => TOP, bLit, 6, [0.30, 0.20, 0.12], REV.lit);
layer(bLit, bTop, 7, [0.36, 0.23, 0.14], REV.top);
layer(bTop, bSub, 8, [0.78, 0.40, 0.21], REV.sub);
layer(bSub, bWea, 9, [0.74, 0.56, 0.34], REV.wea);
layer(bWea, () => -12, 10, [0.42, 0.40, 0.40], REV.bed);

// roots and stones in the soil, coloured in with the horizon they sit in
{
  const b = new Builder(), R = mulberry(77);
  const roots = [[-3.2, -1.8, 1.0], [-2.6, -1.6, -0.9], [2.2, -0.55, 0.3], [4.9, -3.0, -1.0], [0.4, -1.2, 0.7], [-0.8, -1.4, -0.6]];
  for (const [x0, z0, dir] of roots) {
    let p = V(x0, -0.05, -0.02), a = -Math.PI / 2 + dir * 0.6; const pts = [p.clone()], rad = [0.05 + R() * 0.04];
    for (let i = 0; i < 16; i++) { a += (R() - 0.5) * 0.5; p = p.clone().add(V(Math.cos(a) * 0.16, Math.sin(a) * 0.12, 0)); if (p.y > -0.08) p.y = -0.08; pts.push(p.clone()); rad.push(rad[rad.length - 1] * 0.9); }
    b.rv = -100;
    tube(b, pts, rad.map(r => Math.max(r, 0.008)), 6, () => [0.62, 0.45, 0.30], null, null, i => soilRev(pts[i].x, pts[i].y) + 0.1);
  }
  add(b.geo(), mat({ id: 11, kind: 2, dir: 1, angle: 0.5, outline: 0.9, dens: 1.0, disc: 1, tip: 0.2 }));
  const bs = new Builder();
  for (let i = 0; i < 46; i++) {
    const x = -6 + R() * 14, y = -0.2 - R() * 2.6, r = 0.025 + R() * 0.07;
    const g = new THREE.IcosahedronGeometry(1, 2);
    const c = R() < 0.5 ? [0.66, 0.62, 0.56] : [0.76, 0.66, 0.50];
    bs.rv = soilRev(x, y) + 0.2;
    append(bs, g, new THREE.Matrix4().compose(V(x, y, 0.0), new THREE.Quaternion().setFromEuler(new THREE.Euler(R() * 3, R() * 3, R() * 3)), V(r * (1 + R() * 0.5), r, r)), () => c);
    const k = bs.r.length; for (let j = 0; j < k; j++) if (bs.r[j] === -100) bs.r[j] = bs.rv;
  }
  add(bs.geo(), mat({ id: 12, kind: 5, dir: 2, angle: 0.4, outline: 0.9, dens: 1.0, disc: 1 }));
}

// ---------------------------------------------------------------- the forest floor, far wood, big trunks, ferns
{
  const g = new THREE.PlaneGeometry(80, 60, 160, 120); g.rotateX(-Math.PI / 2); g.translate(0, 0, -30);
  const pa = g.attributes.position;
  for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), z = pa.getZ(i); pa.setY(i, 0.015 * vn2(x * 3, z * 3) + ss((-z - 6) / 20) * 0.8 * vn2(x * 0.1, z * 0.1)); }
  g.computeVertexNormals();
  const b = new Builder();
  append(b, g, new THREE.Matrix4(), (p) => { const t = vn2(p.x * 0.7, p.z * 0.9); return [lerp(0.48, 0.62, t), lerp(0.40, 0.48, t), lerp(0.24, 0.28, t)]; });
  add(b.geo(), mat({ id: 2, kind: 4, color: [1, 1, 1], dir: 0, angle: 0.15, outline: 0.6, dens: 0.95 }));
}
{ // leaf litter: flat leaves on the floor
  const b = new Builder(), R = mulberry(5);
  for (let i = 0; i < 230; i++) {
    const x = -7 + R() * 15, z = -0.02 - Math.pow(R(), 1.6) * 4.5, s = 0.06 + R() * 0.09;
    if (Math.abs(z - TZ) < 0.07 && R() < 0.8) continue;         // the trail is worn clear
    const g = new THREE.CircleGeometry(1, 12); g.rotateX(-Math.PI / 2);
    const c = [[0.62, 0.42, 0.22], [0.72, 0.56, 0.30], [0.50, 0.34, 0.20], [0.66, 0.60, 0.36]][Math.floor(R() * 4)];
    append(b, g, new THREE.Matrix4().compose(V(x, 0.012 + R() * 0.01, z), new THREE.Quaternion().setFromEuler(new THREE.Euler((R() - 0.5) * 0.3, R() * 6.28, (R() - 0.5) * 0.3)), V(s * 0.55, 1, s)), () => c);
  }
  add(b.geo(), mat({ id: 13, kind: 0, dir: 2, angle: 0.9, outline: 0.7, dens: 0.95, side: THREE.DoubleSide }));
}
function trunk(b, x, z, r, h, seed, fins = 0) {
  const R = mulberry(seed), pts = [], rad = [];
  for (let i = 0; i <= 18; i++) { const y = -0.2 + h * i / 18; pts.push(V(x + 0.06 * fbm1(y * 0.5, seed), y, z)); rad.push(r * (1 + 1.4 * Math.exp(-Math.max(0, y) * 2.4))); }
  tube(b, pts, rad, 14, () => [0.58, 0.50, 0.40]);
  for (let f = 0; f < fins; f++) {
    const a = f / fins * Math.PI * 2 + R(), sh = new THREE.Shape();
    const L = r * (2.6 + R()), Hh = r * (2.4 + R());
    sh.moveTo(0, -0.1); sh.quadraticCurveTo(L * 0.35, Hh * 0.15, 0, Hh); sh.lineTo(0, -0.1); sh.lineTo(L, -0.1); sh.quadraticCurveTo(L * 0.3, 0.05, 0, Hh * 0.98);
    const g = new THREE.ExtrudeGeometry(sh, { depth: r * 0.16, bevelEnabled: false }); g.translate(0, 0, -r * 0.08);
    append(b, g, new THREE.Matrix4().compose(V(x, 0, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, a, 0)), V(1, 1, 1)), () => [0.6, 0.52, 0.42]);
  }
}
{
  const b = new Builder();
  trunk(b, -3.4, -2.3, 0.42, 12, 3, 4);
  trunk(b, 5.6, -3.8, 0.3, 12, 9, 3);
  trunk(b, -7.5, -5.5, 0.28, 12, 13, 3);
  trunk(b, 9.5, -7, 0.32, 14, 17, 2);
  add(b.geo(), mat({ id: 4, kind: 2, dir: 1, angle: 0.3, outline: 0.9, dens: 1.0 }));
  const bf = new Builder(), R = mulberry(21);
  for (let i = 0; i < 16; i++) {     // far trunks: grey-brown, a few
    const x = -14 + R() * 30, z = -9 - R() * 18;
    const pts = [V(x, -0.2, z), V(x + (R() - 0.5) * 0.4, 14, z)];
    tube(bf, pts, [0.2 + R() * 0.12, 0.12], 8, () => [0.50, 0.44, 0.37]);
  }
  for (let i = 0; i < 150; i++) {    // canopy and the dark green wall behind, with gaps for the sky
    const x = -16 + R() * 34, z = -6 - R() * 22, y = 3.6 + R() * 8 + (x < -2 ? 2.5 : 0);
    const r = 0.8 + R() * 1.6, c = [0.26 + R() * 0.12, 0.42 + R() * 0.12, 0.22 + R() * 0.08];
    append(bf, new THREE.SphereGeometry(1, 18, 12), new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion(), V(r * 1.3, r * 0.8, r)), () => c);
  }
  add(bf.geo(), mat({ id: 1, kind: 3, dir: 2, angle: 0.5, outline: 0.6, dens: 0.85 }));
  // ferns in the understory
  const bp = new Builder();
  const fern = (x, z, s, seed, lean) => {
    const Rf = mulberry(seed);
    for (let f = 0; f < 6; f++) {
      const a = (f / 6 - 0.5) * 2.4 + lean, L = s * (0.8 + Rf() * 0.4), pts = [];
      for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push(V(x + Math.sin(a) * L * u, L * (0.9 * u - 0.55 * u * u) + 0.02, z + Math.cos(a) * 0.2 * u)); }
      tube(bp, pts, pts.map((_, i) => 0.012 * (1 - i / 12)), 5, () => [0.40, 0.55, 0.28]);
      for (let i = 1; i < 10; i++) for (const sd of [-1, 1]) {
        const p = pts[i], q = pts[i + 1], dv = q.clone().sub(p).normalize(), w = V(-dv.y, dv.x, 0).multiplyScalar(sd);
        const len = s * 0.18 * Math.sin(Math.PI * i / 10) + 0.02;
        const g = new THREE.CircleGeometry(1, 8);
        const m = new THREE.Matrix4().makeBasis(w, dv, V(0, 0, 1)).setPosition(p.clone().add(w.clone().multiplyScalar(len * 0.9)));
        m.multiply(new THREE.Matrix4().makeScale(len, len * 0.32, 1));
        append(bp, g, m, () => [0.36 + Rf() * 0.08, 0.56 + Rf() * 0.08, 0.26]);
      }
    }
  };
  fern(-1.5, -0.9, 0.9, 31, 0.2); fern(4.1, -1.3, 1.1, 37, -0.3); fern(-2.6, -0.5, 0.7, 41, 0.6); fern(0.7, -2.4, 1.2, 43, 0.1); fern(6.4, -0.8, 0.8, 47, -0.5);
  add(bp.geo(), mat({ id: 3, kind: 0, dir: 1, angle: 0.8, outline: 0.8, dens: 0.95, side: THREE.DoubleSide }));
}

// ---------------------------------------------------------------- the sapling and the leaf
const STEM = { x: 2.2, z: -0.55, r: 0.026 };
const stemAt = y => V(STEM.x - 0.02 * Math.sin(y * 1.3), y, STEM.z - 0.03 * y / 3);
// the leaf: a frame at the end of its petiole; it rises toward the camera so its underside shows
const LEAF = (() => {
  const u = V(0.12, 0.56, 0.82).normalize(), w0 = V(1, 0, 0);
  const w = w0.clone().sub(u.clone().multiplyScalar(w0.dot(u))).normalize();
  const nd = w.clone().cross(u).normalize();         // underside normal (down and toward the camera)
  const base = stemAt(2.34), O = base.clone().add(V(0.03, 0.03, 0.07));
  return { u, w, nd, base, O, L: 1.05 };
})();
const leafPt = (s, tw, curl = 0.05) => {   // s along the midrib 0..1, tw across -1..1
  const half = 0.23 * Math.pow(Math.sin(Math.PI * Math.min(1, s * 1.02)), 0.75) * (1 - 0.28 * s);
  return LEAF.O.clone().add(LEAF.u.clone().multiplyScalar(s * LEAF.L)).add(LEAF.w.clone().multiplyScalar(tw * half))
    .add(LEAF.nd.clone().multiplyScalar(-curl * tw * tw - 0.04 * Math.sin(Math.PI * s)));
};
const MID = 0.43;                          // where on the midrib the ant bites
{
  const b = new Builder();
  const pts = [], rad = [];
  for (let i = 0; i <= 20; i++) { const y = 3.6 * i / 20; pts.push(stemAt(y)); rad.push(STEM.r * (1 - 0.55 * i / 20)); }
  tube(b, pts, rad, 8, () => [0.52, 0.56, 0.32]);
  tube(b, [LEAF.base, LEAF.O], [0.012, 0.01], 6, () => [0.52, 0.58, 0.32]);
  add(b.geo(), mat({ id: 14, kind: 0, dir: 1, angle: 0.4, outline: 1.0, dens: 1.0 }));
  // other leaves on the sapling, higher up and out of the way
  const bl = new Builder();
  const blade = (bb, O, u, w, L, Wd, col) => {
    const P = [], NS = 16, NT = 6;
    const base = bb.vc;
    for (let i = 0; i <= NS; i++) for (let j = 0; j <= NT; j++) {
      const s = i / NS, tw = j / NT * 2 - 1, half = Wd * Math.pow(Math.sin(Math.PI * Math.min(1, s * 1.02)), 0.75) * (1 - 0.28 * s);
      const n = w.clone().cross(u).normalize();
      const p = O.clone().add(u.clone().multiplyScalar(s * L)).add(w.clone().multiplyScalar(tw * half)).add(n.clone().multiplyScalar(-0.05 * tw * tw));
      bb.v(p, n, col, u, 1);
    }
    for (let i = 0; i < NS; i++) for (let j = 0; j < NT; j++) { const a = base + i * (NT + 1) + j, c = a + NT + 1; bb.i.push(a, c, a + 1, a + 1, c, c + 1); }
  };
  const R = mulberry(61);
  for (const [y, ang, L] of [[1.55, 2.6, 0.8], [2.95, -0.3, 0.95], [3.3, 2.9, 0.85], [3.6, 0.6, 0.7], [1.0, 0.2, 0.6]]) {
    const o = stemAt(y), u = V(Math.cos(ang) * 0.8, 0.45, Math.sin(ang) * 0.5 - 0.2).normalize();
    const w = V(0, 1, 0).cross(u).normalize();
    blade(bl, o, u, w, L, 0.2, [0.42 + R() * 0.06, 0.60 + R() * 0.06, 0.30]);
  }
  add(bl.geo(), mat({ id: 15, kind: 0, dir: 1, angle: 0.7, outline: 0.9, dens: 1.0, side: THREE.DoubleSide }));
  // the leaf itself, and its midrib on the underside
  const bh = new Builder();
  const NS = 30, NT = 10, base = bh.vc;
  for (let i = 0; i <= NS; i++) for (let j = 0; j <= NT; j++) {
    const s = i / NS, tw = j / NT * 2 - 1;
    const p = leafPt(s, tw);
    const tint = 0.04 * Math.abs(tw);
    bh.v(p, LEAF.nd.clone().negate(), [0.56 + tint, 0.68 + tint, 0.38], LEAF.u, 1);
  }
  for (let i = 0; i < NS; i++) for (let j = 0; j < NT; j++) { const a = base + i * (NT + 1) + j, c = a + NT + 1; bh.i.push(a, c, a + 1, a + 1, c, c + 1); }
  const mp = []; for (let i = 0; i <= 20; i++) mp.push(leafPt(i / 20 * 0.97, 0).add(LEAF.nd.clone().multiplyScalar(0.006)));
  tube(bh, mp, mp.map((_, i) => 0.009 * (1 - i / 24)), 6, () => [0.80, 0.82, 0.58]);
  for (let k = 1; k < 7; k++) for (const sd of [-1, 1]) {   // side veins
    const s0 = k / 7.5, vp = [];
    for (let i = 0; i <= 6; i++) { const q = i / 6; vp.push(leafPt(s0 + q * 0.12, sd * q * 0.85).add(LEAF.nd.clone().multiplyScalar(0.004))); }
    tube(bh, vp, vp.map(() => 0.0035), 4, () => [0.74, 0.78, 0.52]);
  }
  add(bh.geo(), mat({ id: 16, kind: 0, dir: 1, angle: 0.6, outline: 1.0, dens: 1.0, side: THREE.DoubleSide }));
}

// ---------------------------------------------------------------- ants
// local frame: x forward, y dorsal, z side; the origin is the middle of the thorax, 0.045 above the feet
const ANT_DARK = [0.24, 0.17, 0.13], ANT_RED = [0.80, 0.22, 0.17];
const legRest = (hx, side, kind) => {
  const kx = [0.018, 0.0, -0.02][kind], fx = [0.05, 0.004, -0.058][kind], sp = [0.07, 0.08, 0.075][kind];
  return [V(hx, -0.01, side * 0.012), V(hx + kx, 0.022, side * 0.048), V(hx + fx, -0.044, side * sp), V(hx + fx * 1.25, -0.046, side * (sp + 0.012))];
};
const LEGS = [];
for (const [k, hx] of [[0, 0.022], [1, 0.004], [2, -0.012]]) for (const sd of [-1, 1]) LEGS.push({ k, sd, hx, phase: ((k % 2 === 0) === (sd > 0)) ? 0 : Math.PI });
function antParts(colorU, id, ts) {
  const parts = [];
  const mk = (geo, mov = 1) => { const m = mat({ id, kind: 0, dir: 2, angle: 0.9, outline: 1.0, dens: 1.0, mov, colorU, ts }); const o = add(geo, m); o.matrixAutoUpdate = false; return o; };
  const b = new Builder();
  const ell = (c, r, rz = 0) => append(b, new THREE.SphereGeometry(1, 20, 14), new THREE.Matrix4().compose(c, new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, rz)), r), () => [1, 1, 1]);
  ell(V(0, 0, 0), V(0.034, 0.017, 0.015), 0.12);
  ell(V(0.054, 0.008, 0), V(0.025, 0.022, 0.024), -0.2);
  ell(V(-0.028, -0.002, 0), V(0.009, 0.012, 0.008));
  ell(V(-0.068, 0.004, 0), V(0.043, 0.031, 0.033), 0.25);
  for (const sd of [-1, 1]) tube(b, [V(0.066, 0.02, sd * 0.01), V(0.08, 0.052, sd * 0.028), V(0.105, 0.048, sd * 0.04), V(0.13, 0.03, sd * 0.048)], [0.0035, 0.003, 0.0026, 0.002], 5, () => [1, 1, 1]);
  const body = mk(b.geo());
  const mand = [-1, 1].map(sd => { const bm = new Builder(); append(bm, new THREE.SphereGeometry(1, 12, 8), new THREE.Matrix4().compose(V(0.009, 0, 0), new THREE.Quaternion(), V(0.012, 0.005, 0.004)), () => [1, 1, 1]); return { o: mk(bm.geo()), sd }; });
  const legs = LEGS.map(L => { const bl = new Builder(); const P = legRest(L.hx, L.sd, L.k); tube(bl, P, [0.0045, 0.004, 0.003, 0.002], 5, () => [1, 1, 1]); return { o: mk(bl.geo()), L }; });
  return { body, mand, legs, all: [body, ...mand.map(m => m.o), ...legs.map(l => l.o)] };
}
// pose an ant: world position p, forward f, dorsal d; gait g (0..1 phase × amplitude); bite 0 open → 1 shut; splay for the death grip
const _m = new THREE.Matrix4(), _r = new THREE.Matrix4(), _q = new THREE.Quaternion();
// anchors: the body in a fixed rest pose (side view, no rotation) at 'rest', so strokes stay on the body however it moves or turns
function poseAnt(A, p, f, d, { gait = 0, amp = 1, bite = 0, splay = 0, rest }) {
  f = f.clone().normalize(); d = d.clone().sub(f.clone().multiplyScalar(d.dot(f))).normalize();
  const s = f.clone().cross(d);
  const M = new THREE.Matrix4().makeBasis(f, d, s).setPosition(p);
  const Rr = new THREE.Matrix4().makeTranslation(rest.x, rest.y, rest.z);
  const put = (o, local) => { o.matrix.multiplyMatrices(M, local); o.matrixWorld.copy(o.matrix); o.material.uniforms.uRest.value.multiplyMatrices(Rr, local); };
  put(A.body, new THREE.Matrix4());
  for (const m of A.mand) {
    const open = (1 - bite) * 0.55 + 0.1;
    put(m.o, new THREE.Matrix4().makeTranslation(0.074, -0.004, m.sd * 0.008).multiply(new THREE.Matrix4().makeRotationY(-m.sd * open)).multiply(new THREE.Matrix4().makeRotationZ(-0.25)));
  }
  for (const l of A.legs) {
    const L = l.L, ph = gait * Math.PI * 2 + L.phase;
    const sw = Math.sin(ph) * 0.32 * amp, lift = Math.max(0, Math.cos(ph)) * 0.2 * amp;
    const hip = V(L.hx, -0.01, L.sd * 0.012);
    const loc = new THREE.Matrix4().makeTranslation(hip.x, hip.y, hip.z)
      .multiply(new THREE.Matrix4().makeRotationY(sw * L.sd + splay * L.sd * [0.5, 0.1, -0.4][L.k]))
      .multiply(new THREE.Matrix4().makeRotationX(-L.sd * (lift + splay * 0.35)))
      .multiply(new THREE.Matrix4().makeTranslation(-hip.x, -hip.y, -hip.z));
    put(l.o, loc);
  }
}
// trail ants: walking both ways, looping along the trail
const TRAIL = [];
{
  const R = mulberry(91);
  for (let i = 0; i < 28; i++) {
    const cu = { value: new THREE.Color(...ANT_DARK) };
    TRAIL.push({ A: antParts(cu, 20, TS0), dir: R() < 0.62 ? 1 : -1, x0: -6 + 14 * i / 28 + R() * 0.3, v: 0.26 + R() * 0.08, z: TZ + (R() - 0.5) * 0.07, ph: R(), ro: V((R() - 0.5) * 0.3, (R() - 0.5) * 0.1, 0) });
  }
}
const trailX = (a, t) => { const span = 14; let x = a.x0 + a.dir * a.v * t; x = ((x + 6) % span + span) % span - 6; return x; };
// our ant (red once infected) and the next one
const HERO_C = { value: new THREE.Color(...ANT_DARK) }, NEXT_C = { value: new THREE.Color(...ANT_DARK) };
const HERO_TS = { value: 0 };
const HERO = antParts(HERO_C, 21, HERO_TS);
const NEXT = antParts(NEXT_C, 23, TS0);
// the dead pose under the leaf: head at the midrib, body hanging, back (dorsal) to the left
const GRIP = (() => {
  const v = leafPt(MID, 0).add(LEAF.nd.clone().multiplyScalar(0.012));
  const f = LEAF.nd.clone().negate().multiplyScalar(0.9).add(V(0, 0.35, 0)).normalize();
  const p = v.clone().sub(f.clone().multiplyScalar(0.08));
  return { v, f, d: V(-1, 0, 0), p };
})();
// where our ant is, film time → { p, f, d, gait, amp }
const H_START = -1.6, H_SPEED = 3.0 / 17;      // x = -0.82 at the spores (9.4 s), 1.4 when the climb starts (22 s)
function heroState(t) {
  const UPF = V(0, 1, 0), RX = V(1, 0, 0);
  if (t < TL.irisBack[1]) {                       // walking along the trail to the right
    const x = H_START + H_SPEED * (Math.max(t, 5) - 5);
    return { p: V(x, 0.046, TZ), f: RX, d: UPF, gait: t * 2.2, amp: 1 };
  }
  const xe = H_START + H_SPEED * (TL.irisBack[1] - 5);
  const sx = STEM.x - STEM.r - 0.046;
  const t1 = TL.irisBack[1] + 1.4;                // off the trail to the foot of the stem
  if (t < t1) {
    const k = ss((t - TL.irisBack[1]) / 1.4);
    const p = V(lerp(xe, sx, k), 0.046, lerp(TZ, STEM.z, k));
    const turn = ss((t - t1 + 0.45) / 0.45);
    return { p, f: RX.clone().lerp(UPF, turn).normalize(), d: UPF.clone().lerp(RX.clone().negate(), turn).normalize(), gait: t * 2.4, amp: 1 };
  }
  const yTop = LEAF.base.y - 0.08;
  if (t < TL.climb[1]) {                          // up the stem, on its left side
    const k = (t - t1) / (TL.climb[1] - t1), y = lerp(0.07, yTop, k * k * (3 - 2 * k) * 0.25 + k * 0.75);
    const s = stemAt(y);
    return { p: V(s.x - STEM.r - 0.046, y, s.z), f: UPF, d: RX.clone().negate(), gait: t * 2.6, amp: 1 };
  }
  const s0 = stemAt(yTop), pa = V(s0.x - STEM.r - 0.046, yTop, s0.z);
  if (t < TL.under[1] + 0.6) {                    // onto the underside of the leaf, to the midrib
    const k = ss((t - TL.climb[1]) / (TL.under[1] + 0.6 - TL.climb[1]));
    return { p: pa.clone().lerp(GRIP.p, k), f: UPF.clone().lerp(GRIP.f, k).normalize(), d: RX.clone().negate(), gait: t * 2.2, amp: 1 - k * 0.7 };
  }
  return { p: GRIP.p.clone(), f: GRIP.f, d: GRIP.d, gait: 0, amp: 0 };
}
// the stalk: from the back of the head, up and out to the left, with a fertile cushion part-way
const STALK = { pts: [] };
{
  const hl = V(0.056, 0.026, 0);                  // back of the head (ant-local)
  const P = [], rad = [];
  for (let i = 0; i <= 30; i++) {
    const u = i / 30;
    P.push(hl.clone().add(V(-0.17 * u - 0.03 * u * u, 0.04 + 0.26 * u - 0.04 * u * u, 0.03 * Math.sin(u * 2.5))));
    rad.push(0.012 * (1 - 0.45 * u) + 0.011 * Math.exp(-Math.pow((u - 0.6) / 0.09, 2)) - (u > 0.96 ? 0.003 : 0));
  }
  P[0] = hl.clone();
  const b = new Builder();
  tube(b, P, rad, 10, (i) => { const u = i / 30; return u > 0.48 && u < 0.72 ? [0.42, 0.30, 0.22] : u > 0.9 ? [0.86, 0.80, 0.66] : [0.60, 0.47, 0.34]; }, null, null, i => i / 30);
  const m = mat({ id: 40, kind: 0, dir: 1, angle: 0.3, outline: 1.0, dens: 1.0, disc: 1, tip: 0.04, revMode: 2, rev: [TL.stalk[0], TL.stalk[1] - TL.stalk[0]], mov: 1, ts: HERO_TS });
  m.uniforms.uRevMode.value = 2;
  STALK.o = add(b.geo(), m); STALK.o.matrixAutoUpdate = false;
  STALK.local = P; STALK.cushion = P[18];
}
// spores lying on the trail (where our ant picks one up), and spores falling from the stalk
const SPORES = [], SPORE_X = H_START + H_SPEED * (TL.infect - 5);
{
  const b = new Builder(), R = mulberry(123);
  for (let i = 0; i < 14; i++) {
    const x = SPORE_X + (R() - 0.5) * 0.12, z = TZ + (R() - 0.5) * 0.05;
    append(b, new THREE.SphereGeometry(1, 8, 6), new THREE.Matrix4().compose(V(x, 0.01 + R() * 0.006, z), new THREE.Quaternion(), V(0.011, 0.009, 0.011)), () => [0.95, 0.92, 0.84]);
  }
  add(b.geo(), mat({ id: 24, kind: 0, dir: 2, angle: 0.3, outline: 1.0, dens: 0.8 }));
  const geo = new THREE.SphereGeometry(1, 8, 6);
  for (let i = 0; i < 26; i++) {
    const bb = new Builder(); append(bb, geo, new THREE.Matrix4().makeScale(0.013, 0.011, 0.013), () => [0.90, 0.80, 0.58]);
    const o = add(bb.geo(), mat({ id: 25, kind: 0, dir: 2, angle: 0.3, outline: 1.0, dens: 0.8, mov: 1 }));
    o.matrixAutoUpdate = false;
    SPORES.push({ o, t0: i === 0 ? TL.victim - 4.05 : TL.spores[0] + R() * 3.4, dx: i === 0 ? 0 : (R() - 0.5) * 0.7, dz: i === 0 ? 0 : (R() - 0.5) * 0.4, sw: R() * 6.28, hero: i === 0 });
  }
}

// ---------------------------------------------------------------- inside the ant: an enlarged section (placed far off, seen only in the magnifier)
const AX = 60, AY = 0;
const SECT = {};
{
  const shellB = new Builder(), cavB = new Builder(), musB = new Builder(), gutB = new Builder();
  const ellShape = (cx, cy, rx, ry, rot = 0, n = 48) => { const s = new THREE.Shape(); for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2; const x = Math.cos(a) * rx, y = Math.sin(a) * ry; const px = cx + x * Math.cos(rot) - y * Math.sin(rot), py = cy + x * Math.sin(rot) + y * Math.cos(rot); i ? s.lineTo(px, py) : s.moveTo(px, py); } return s; };
  const slab = (bb, shape, z0, z1, col) => { const g = new THREE.ExtrudeGeometry(shape, { depth: z1 - z0, bevelEnabled: false, curveSegments: 1 }); append(bb, g, new THREE.Matrix4().makeTranslation(AX, AY, z0), () => col, V(1, 0, 0)); };
  const parts = [[1.62, 0.22, 0.74, 0.64, -0.2], [0.0, 0.0, 1.02, 0.5, 0.12], [-0.86, -0.05, 0.25, 0.34, 0], [-2.0, 0.1, 1.28, 0.92, 0.25]];
  for (const [cx, cy, rx, ry, r] of parts) {
    slab(shellB, ellShape(cx, cy, rx, ry, r), -0.35, 0.0, [1, 1, 1]);
    slab(cavB, ellShape(cx, cy, rx - 0.09, ry - 0.09, r), 0.0, 0.02, [0.66, 0.50, 0.38]);
  }
  // three near-side legs (thick tubes) with their muscles
  const legsS = [[0.5, -0.35, [[0.5, -0.35], [1.1, 0.45], [2.0, -1.55]]], [0.05, -0.42, [[0.05, -0.42], [0.25, 0.55], [0.35, -1.6]]], [-0.4, -0.38, [[-0.4, -0.38], [-1.1, 0.4], [-1.9, -1.55]]]];
  SECT.legTips = [];
  for (const [, , P] of legsS) {
    const pts = P.map(([x, y]) => V(AX + x, AY + y, -0.05));
    const [sp, sr] = chaikin(pts, [0.15, 0.11, 0.06], 2);
    tube(shellB, sp, sr, 10, () => [1, 1, 1]);
    SECT.legTips.push(pts[2]);
    const mp = sp.map(p => p.clone().setZ(0.08));
    tube(musB, mp.slice(1, -2), sr.slice(1, -2).map(r => r * 0.55), 8, () => [0.42, 0.22, 0.17]);
  }
  for (const sd of [-1, 1]) tube(shellB, [V(AX + 2.0, AY + 0.6, -0.05), V(AX + 2.5, AY + 1.45, -0.05), V(AX + 3.2, AY + 1.25, -0.05)], [0.07, 0.06, 0.04], 8, () => [1, 1, 1]);
  tube(shellB, [V(AX + 2.25, AY - 0.05, -0.05), V(AX + 2.65, AY - 0.12, -0.05)], [0.1, 0.04], 8, () => [1, 1, 1]);
  add(shellB.geo(), mat({ id: 30, kind: 0, color: ANT_RED, dir: 2, angle: 0.8, outline: 1.0, dens: 1.0 }));
  add(cavB.geo(), mat({ id: 31, kind: 0, dir: 0, angle: 0.2, outline: 0.6, dens: 0.9 }));
  // muscles: fans in the thorax, big mandible muscles in the head, bands along the abdomen wall
  const R = mulberry(222);
  const bundle = (x0, y0, x1, y1, r) => { const pts = []; for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push(V(AX + lerp(x0, x1, u), AY + lerp(y0, y1, u) + Math.sin(u * Math.PI) * 0.04, 0.06)); } tube(musB, pts, pts.map((_, i) => r * (0.7 + 0.5 * Math.sin(Math.PI * i / 8))), 10, () => [0.44 + R() * 0.05, 0.22, 0.17]); };
  for (let i = 0; i < 6; i++) bundle(-0.7 + i * 0.28, 0.38, -0.55 + i * 0.22, -0.36, 0.07);
  for (let i = 0; i < 4; i++) bundle(1.2 + i * 0.12, -0.25, 1.95 + i * 0.05, 0.05 + i * 0.1, 0.09);
  for (let i = 0; i < 5; i++) bundle(-3.0 + i * 0.4, 0.75 - Math.abs(i - 2) * 0.05, -2.8 + i * 0.4, 0.55, 0.05);
  for (let i = 0; i < 5; i++) bundle(-3.0 + i * 0.4, -0.6 + Math.abs(i - 2) * 0.05, -2.8 + i * 0.4, -0.45, 0.05);
  add(musB.geo(), mat({ id: 32, kind: 0, dir: 1, angle: 0.5, outline: 0.9, dens: 1.0 }));
  // gut: a pale tube through the abdomen
  tube(gutB, [V(AX - 0.9, AY - 0.05, 0.05), V(AX - 1.6, AY + 0.05, 0.05), V(AX - 2.3, AY + 0.15, 0.05), V(AX - 2.9, AY + 0.0, 0.05)], [0.08, 0.2, 0.22, 0.1], 10, () => [0.62, 0.48, 0.36]);
  add(gutB.geo(), mat({ id: 34, kind: 0, dir: 1, angle: 0.9, outline: 0.8, dens: 0.9 }));
  // brain: upper back of the head, clean
  SECT.brain = { c: V(AX + 1.45, AY + 0.5, 0.06), r: 0.3 };
  const bb = new Builder();
  append(bb, new THREE.SphereGeometry(1, 28, 18), new THREE.Matrix4().compose(SECT.brain.c, new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -0.4)), V(0.34, 0.24, 0.12)), () => [0.90, 0.76, 0.74]);
  for (const sd of [-1, 1]) append(bb, new THREE.SphereGeometry(1, 16, 12), new THREE.Matrix4().compose(SECT.brain.c.clone().add(V(0.08 + sd * 0.12, -0.06 + sd * 0.05, 0.03)), new THREE.Quaternion(), V(0.12, 0.1, 0.08)), () => [0.86, 0.70, 0.70]);
  add(bb.geo(), mat({ id: 33, kind: 0, dir: 2, angle: 0.5, outline: 1.0, dens: 1.0 }));
  // hyphae: white threads spreading from the legs and the body wall, round every muscle, stopping at the brain
  const hb = new Builder(); hb.rv = -100;
  const segD = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], u = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy), 0, 1); return Math.hypot(x - a[0] - dx * u, y - a[1] - dy * u); };
  const inside = (x, y) => {
    for (const [cx, cy, rx, ry] of parts) if (((x - cx) / (rx - 0.12)) ** 2 + ((y - cy) / (ry - 0.12)) ** 2 < 1) return true;
    for (const [, , P] of legsS) for (let i = 0; i < P.length - 1; i++) if (segD(x, y, P[i], P[i + 1]) < 0.07) return true;
    return false;
  };
  const nearBrain = (x, y) => Math.hypot(x - (SECT.brain.c.x - AX), (y - (SECT.brain.c.y - AY)) * 1.35) < SECT.brain.r + 0.14;
  const seeds = [];
  for (const tp of SECT.legTips) seeds.push([tp.x - AX + (tp.x - AX > 0 ? -0.08 : 0.08), tp.y - AY + 0.12, Math.PI / 2, TL.hyphae[0]]);
  for (let i = 0; i < 40; i++) { const pp = parts[Math.floor(R() * parts.length)]; const a = R() * 6.28; seeds.push([pp[0] + Math.cos(a) * (pp[2] - 0.14), pp[1] + Math.sin(a) * (pp[3] - 0.14), a + Math.PI, TL.hyphae[0] + 0.3 + R() * 1.6]); }
  let threads = 0;
  const grow = (x, y, a, t0, depth) => {
    const pts = [], rt = []; let tt = t0;
    for (let i = 0; i < 40; i++) {
      if (!inside(x, y) && i > 2) break;
      if (nearBrain(x, y)) break;
      pts.push(V(AX + x, AY + y, 0.11 + 0.03 * Math.sin(i * 0.7 + depth))); rt.push(tt);
      a += (R() - 0.5) * 0.9; const st = 0.07; x += Math.cos(a) * st; y += Math.sin(a) * st; tt += st / 0.9;
      if (depth < 3 && i > 3 && R() < 0.12) grow(x, y, a + (R() < 0.5 ? 1 : -1) * (0.6 + R() * 0.6), tt, depth + 1);
    }
    if (pts.length > 2) { tube(hb, pts, pts.map(() => 0.021 - depth * 0.004), 5, () => [0.99, 0.98, 0.94], null, null, i => rt[i]); threads++; }
  };
  for (const [x, y, a, t0] of seeds) grow(x, y, a, t0, 0);
  add(hb.geo(), mat({ id: 41, kind: 6, dir: 1, angle: 0.3, outline: 0.5, dens: 0.9, disc: 1, tip: 0.02 }));
  SECT.threads = threads;
}

// ---------------------------------------------------------------- per-frame state
// the dead hero's frame (constant): the stalk hangs off it
const GRIPM = (() => { const f = GRIP.f.clone().normalize(), d = GRIP.d.clone().sub(f.clone().multiplyScalar(GRIP.d.dot(f))).normalize(); return new THREE.Matrix4().makeBasis(f, d, f.clone().cross(d)).setPosition(GRIP.p); })();
STALK.world = STALK.cushion.clone().applyMatrix4(GRIPM);
STALK.tip = STALK.local[STALK.local.length - 1].clone().applyMatrix4(GRIPM);
STALK.base = STALK.local[0].clone().applyMatrix4(GRIPM);
const HEAD_W = V(0.054, 0.008, 0).applyMatrix4(GRIPM);
function placeHero(t, end, anc) {
  if (end || t >= TL.bite) {
    const k = end ? 1 : clamp((t - TL.bite) / (TL.dead[1] - TL.bite), 0, 1);
    poseAnt(HERO, GRIP.p, GRIP.f, GRIP.d, { bite: 1, amp: 0, splay: ss(k * 1.5), rest: anc });
  } else {
    const s = heroState(t);
    const bite = ss((t - TL.bite + 0.2) / 0.2);
    poseAnt(HERO, s.p, s.f, s.d, { gait: Math.floor(t * 12) / 12 * (s.gait / Math.max(t, 1e-3)), amp: s.amp, bite, rest: anc });
  }
  const R = new THREE.Matrix4().makeTranslation(anc.x, anc.y, anc.z);
  STALK.o.matrix.copy(GRIPM); STALK.o.matrixWorld.copy(GRIPM); STALK.o.material.uniforms.uRest.value.copy(R);
  STALK.o.userData.off = !(end || t > TL.stalk[0] - 0.2);
  HERO_TS.value = end ? 41 : 0;          // the hook shows the end of the story: the stalk fully grown
}
function setHeroColour(t, end) {
  const k = end ? 1 : ss((t - TL.infect) / 0.6);
  HERO_C.value.setRGB(lerp(ANT_DARK[0], ANT_RED[0], k), lerp(ANT_DARK[1], ANT_RED[1], k), lerp(ANT_DARK[2], ANT_RED[2], k));
}
function sporeAt(S, t) {              // a falling spore: drifts down from the cushion to the floor in 4 s
  const k = (t - S.t0) / 4.0;
  if (k < 0) return null;
  const p0 = STALK.world, ke = Math.min(1, k), e = ke * ke * (0.35 + 0.65 * ke) * 0.9 + ke * 0.1;
  const y = lerp(p0.y, 0.012, e);
  const x = p0.x + S.dx * e * 0.6 + 0.04 * Math.sin(S.sw + t * 2.5) * (1 - ke) * (S.hero ? 0.4 : 1), z = lerp(p0.z, TZ + S.dz * 0.3, e);
  return V(x, y, z);
}
// the next ant: walks in from the left along the trail and meets the falling spore at TL.victim
const NEXT_X = t => STALK.world.x + 0.3 * (t - TL.victim) + 0.03;
let ANC = V(0, 0, 0);
function worldAt(t, end = false, anc = ANC) {
  TRAIL.forEach((a, i) => {
    const x = trailX(a, t);
    poseAnt(a.A, V(x, 0.046, a.z), V(a.dir, 0, 0), V(0, 1, 0), { gait: Math.floor(t * 12) / 12 * 2.4 + a.ph, amp: 1, rest: anc.clone().add(a.ro) });
  });
  placeHero(t, end, anc); setHeroColour(t, end);
  const nk = ss((t - TL.victim) / 0.6);
  NEXT_C.value.setRGB(lerp(ANT_DARK[0], ANT_RED[0], nk), lerp(ANT_DARK[1], ANT_RED[1], nk), lerp(ANT_DARK[2], ANT_RED[2], nk));
  poseAnt(NEXT, V(NEXT_X(t), 0.046, TZ + 0.02), V(1, 0, 0), V(0, 1, 0), { gait: Math.floor(t * 12) / 12 * 2.4, amp: 1, rest: anc.clone().add(V(0.05, 0.02, 0)) });
  for (const o of NEXT.all) o.userData.off = t < TL.spores[0] - 0.5 || end;
  for (const S of SPORES) {
    const p = end ? null : sporeAt(S, t);
    S.o.userData.off = !p;
    if (p) { S.o.matrix.makeTranslation(p.x, p.y, p.z); S.o.matrixWorld.copy(S.o.matrix); S.o.material.uniforms.uRest.value.makeTranslation(anc.x, anc.y, anc.z); }
  }
}
