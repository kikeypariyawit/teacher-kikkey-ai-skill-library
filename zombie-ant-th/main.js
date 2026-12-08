// มดซอมบี้ (Zombie Ant) · Colored-Pencil Science Illustration. Pencil engine adapted from the Lemo-Opuscar colored-pencil demo (MIT).
// three.js builds the world (tree, ground, soil block, roots, worms, stones, mycelium);
// four G-buffer passes (albedo+id / light+depth+normal / hatch direction / anchor+reveal time) are re-drawn
// by a post shader as layered colored-pencil hatching on a paper tooth.
// Anti-swim rule: hatching, tooth-in-pigment and contour wobble are computed in "anchor" coordinates
// (each surface point projected through a fixed reference camera; the camera only translates inside a shot),
// so strokes stick to the things they draw. Only the contour wobble boils: a new drawing every 2 frames, 3 drawings cycled.
// Things are "drawn in" over time: every surface has a reveal time (arev); the post pass builds the four pencil
// layers up stroke by stroke after it, so the cutaway gets coloured in as the camera sinks.
import * as THREE from 'three';

const W = 1920, H = 1080, SS = 2, FPS = 24;  // post runs at 2x, then a 2x2 box downsample
const FILM = 54.5;                          // the whole film; ?from=&to= renders an excerpt (build.sh)
const QS = new URLSearchParams(location.search);
const FROM = +(QS.get('from') || 0), TO = +(QS.get('to') || FILM);
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.autoClear = false;

// ---------------------------------------------------------------- random & noise (JS)
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const h2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
function vn2(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const fbm1 = (x, s = 0) => { let r = 0, a = 0.5, f = 1; for (let i = 0; i < 4; i++) { r += a * (vn2(x * f, s + i * 7.3) - 0.5); f *= 2.1; a *= 0.5; } return r; };
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

// ---------------------------------------------------------------- geometry builder
class Builder {
  constructor() { this.p = []; this.n = []; this.c = []; this.t = []; this.ao = []; this.r = []; this.i = []; this.rv = -100; }
  get vc() { return this.p.length / 3; }
  v(p, n, c, t, ao = 1, rv = this.rv) { this.p.push(p.x, p.y, p.z); this.n.push(n.x, n.y, n.z); this.c.push(c[0], c[1], c[2]); this.t.push(t.x, t.y, t.z); this.ao.push(ao); this.r.push(rv); }
  geo() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('acol', new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute('atan', new THREE.Float32BufferAttribute(this.t, 3));
    g.setAttribute('aao', new THREE.Float32BufferAttribute(this.ao, 1));
    g.setAttribute('arev', new THREE.Float32BufferAttribute(this.r, 1));
    g.setIndex(this.i);
    g.computeBoundingSphere();
    return g;
  }
}
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0);

// tube with per-point radius; rfn(i, angle) optional radius multiplier; cfn(i, k) colour
function tube(b, pts, rad, sides, cfn, rfn, aofn, rvfn) {
  const n = pts.length; if (n < 2) return;
  const base = b.vc;
  let T = pts[1].clone().sub(pts[0]).normalize();
  let N = Math.abs(T.y) < 0.9 ? V(0, 1, 0) : V(1, 0, 0);
  N.sub(T.clone().multiplyScalar(N.dot(T))).normalize();
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], c = pts[Math.min(n - 1, i + 1)];
    T = c.clone().sub(a).normalize();
    N.sub(T.clone().multiplyScalar(N.dot(T))).normalize();
    const B = T.clone().cross(N);
    for (let k = 0; k < sides; k++) {
      const ang = k / sides * Math.PI * 2;
      const d = N.clone().multiplyScalar(Math.cos(ang)).add(B.clone().multiplyScalar(Math.sin(ang)));
      const r = rad[i] * (rfn ? rfn(i, ang, d) : 1);
      b.v(pts[i].clone().add(d.clone().multiplyScalar(r)), d, cfn(i, k, d), T, aofn ? aofn(i, d) : 1, rvfn ? rvfn(i) : b.rv);
    }
  }
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < sides; k++) {
    const k2 = (k + 1) % sides, a = base + i * sides + k, b1 = base + i * sides + k2, c = a + sides, d = b1 + sides;
    b.i.push(a, b1, c, b1, d, c);
  }
}
// append a three geometry with matrix + colour (fn of world pos & normal)
function append(b, geo, m, cfn, tan = UP, aofn) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  const pa = g.attributes.position, na = g.attributes.normal;
  const nm = new THREE.Matrix3().getNormalMatrix(m);
  const base = b.vc;
  for (let i = 0; i < pa.count; i++) {
    const p = V(pa.getX(i), pa.getY(i), pa.getZ(i)).applyMatrix4(m);
    const n = V(na.getX(i), na.getY(i), na.getZ(i)).applyMatrix3(nm).normalize();
    b.v(p, n, cfn(p, n), tan, aofn ? aofn(p, n) : 1);
    b.i.push(base + i);
  }
}
function chaikin(pts, rad, it = 1) {
  for (let r = 0; r < it; r++) {
    const P = [pts[0]], R = [rad[0]];
    for (let i = 0; i < pts.length - 1; i++) {
      P.push(pts[i].clone().lerp(pts[i + 1], 0.25), pts[i].clone().lerp(pts[i + 1], 0.75));
      R.push(lerp(rad[i], rad[i + 1], 0.25), lerp(rad[i], rad[i + 1], 0.75));
    }
    P.push(pts[pts.length - 1]); R.push(rad[rad.length - 1]);
    pts = P; rad = R;
  }
  return [pts, rad];
}

// ---------------------------------------------------------------- materials
const SHARED = { uPass: { value: 0 }, uTime: { value: 0 }, uWindT: { value: 0 }, uRefVP: { value: new THREE.Matrix4() }, uOut: { value: new THREE.Vector2(W, H) } };
const VS = /* glsl */`
attribute vec3 acol; attribute vec3 atan; attribute float aao; attribute float arev;
uniform float uWind, uWindT, uMov; uniform mat4 uRest;
varying vec3 vN, vW, vC, vT, vA; varying float vZ, vAO, vRev;
void main(){
  vec4 wp = modelMatrix*vec4(position,1.0);
  if(uWind > 0.5 && wp.z > -9.0 && wp.y > 0.0){   // grass and flowers lean in the wind (time stepped at 12 drawings a second)
    float g = 0.7*sin(uWindT*1.7 + wp.x*0.9 + wp.z*0.6) + 0.3*sin(uWindT*2.9 + wp.x*2.3 - wp.z*1.1);
    wp.x += 0.10*wp.y*wp.y*(0.35 + g);
  }
  vA = uMov > 0.5 ? (uRest*vec4(position,1.0)).xyz : wp.xyz;
  vW = wp.xyz; vN = normalize(mat3(modelMatrix)*normal); vC = acol; vT = normalize(mat3(modelMatrix)*atan); vAO = aao; vRev = arev;
  vec4 mv = viewMatrix*wp; vZ = -mv.z;
  gl_Position = projectionMatrix*mv;
}`;
const FS = /* glsl */`
uniform mat4 projectionMatrix;
uniform float uTS, uTip, uPass, uId, uKind, uDirMode, uAngle, uOutline, uDens, uAspect, uTime, uDisc, uRevMode, uRevT, uRevD;
uniform vec3 uColor; uniform mat4 uRefVP; uniform vec2 uOut;
varying vec3 vN, vW, vC, vT, vA; varying float vZ, vAO, vRev;
float h31(vec3 p){ p = fract(p*0.3183099+0.1); p *= 17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float vn3(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.0-2.0*f);
  return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x), mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x), mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y), f.z); }
float fbm3(vec3 p){ float s=0.0, a=0.5; for(int i=0;i<4;i++){ s+=a*vn3(p); p=p*2.03+vec3(1.7,9.2,3.1); a*=0.5; } return s; }
vec2 vor3(vec3 p){ vec3 i=floor(p), f=fract(p); float d1=9.0, d2=9.0; float id=0.0;
  for(int z=-1;z<=1;z++) for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){
    vec3 g=vec3(x,y,z); vec3 o=vec3(h31(i+g), h31(i+g+11.3), h31(i+g+27.1));
    float d=length(g+o-f); if(d<d1){ d2=d1; d1=d; id=h31(i+g+5.7);} else if(d<d2) d2=d; }
  return vec2(d2-d1, id); }
vec3 albedo(){
  vec3 c = uColor*vC;
  if(uKind==1.0){            // soil: clods, grit, faint banding
    float n = fbm3(vW*vec3(2.2,3.5,2.2));
    c *= 0.78+0.44*n;
    // round grains (sand, dark crumbs, grey grit) on the cut face
    for(int k=0;k<2;k++){
      float sc = k==0 ? 26.0 : 11.0;
      vec2 q = vW.xy*sc + vec2(vW.z*7.0, float(k)*17.0);
      vec2 ci = floor(q), cf = fract(q);
      float hh = h31(vec3(ci, float(k)*3.1));
      vec2 o = 0.32 + 0.36*vec2(h31(vec3(ci,5.0+float(k))), h31(vec3(ci,9.0+float(k))));
      float rr = (0.10 + 0.17*h31(vec3(ci,13.0)))*(k==0?1.0:0.8);
      vec2 dd = (cf - o)*vec2(1.0, 1.25);
      float m = 1.0 - smoothstep(rr*0.75, rr, length(dd));
      if(k==0){ if(hh>0.90) c = mix(c, vec3(0.86,0.72,0.50), 0.75*m); else if(hh<0.08) c = mix(c, c*0.5, m); }
      else if(hh>0.93) c = mix(c, vec3(0.64,0.62,0.60), 0.8*m);
    }
    c *= 0.92+0.08*sin(vW.y*26.0+n*7.0);
  } else if(uKind==2.0){     // bark ridges + moss
    float s = fbm3(vec3(vW.x*7.0, vW.y*0.9, vW.z*7.0));
    c *= 0.72+0.56*s;
    float m = fbm3(vW*2.6+4.0);
    if(m>0.56 && vW.y<1.4 && vW.y>0.0) c = mix(c, vec3(0.46,0.56,0.22), smoothstep(0.56,0.64,m)*0.8);
  } else if(uKind==3.0){     // foliage: leaf cells
    vec2 v = vor3(vW*6.5);
    c *= 0.78+0.42*v.y;
    c = mix(c, c*vec3(1.15,1.12,0.7), step(0.82, v.y)*0.6);
    c *= mix(0.62, 1.0, smoothstep(0.02, 0.14, v.x));
  } else if(uKind==4.0){     // ground surface
    c *= 0.82+0.36*fbm3(vW*vec3(1.4,1.0,2.5));
  } else if(uKind==5.0){     // stone: mottling + speckle
    c *= 0.85+0.3*fbm3(vW*9.0);
    if(h31(floor(vW*60.0))>0.94) c*=0.75;
  }
  return clamp(c, 0.0, 1.0);
}
float revealTime(){
  if(uRevMode < 0.5) return vRev;
  if(uRevMode > 1.5) return uRevT + uRevD*vRev;   // growth along a stalk: arev = 0..1 along its length
  // a sweep across the cut face, left to right, with a ragged front
  float x = clamp((vW.x + 6.0)/14.0, 0.0, 1.0);
  return uRevT + uRevD*x + 0.10*(fbm3(vec3(vW.x*1.3, vW.y*2.0, 0.0)) - 0.5);
}
void main(){
  vec3 N = normalize(vN); if(!gl_FrontFacing) N = -N;
  vec3 vn = normalize((viewMatrix*vec4(N,0.0)).xyz);
  float rt = revealTime() + uTip*length(vn.xy);    // uTip: the middle of a root leads its edges → a rounded growing tip
  if(uDisc > 0.5 && uTime + uTS < rt) discard;          // not drawn yet: leave what is behind
  if(uPass > 2.5){                                 // pass 3: anchor (reference-camera pixel) + reveal time
    vec4 c = uRefVP*vec4(vA,1.0);
    vec2 px = (c.xy/c.w*0.5 + 0.5)*uOut;
    gl_FragColor = vec4(px, rt - uTS, 1.0); return;
  }
  if(uPass < 0.5){ gl_FragColor = vec4(albedo(), uId/255.0); return; }
  if(uPass < 1.5){
    vec3 L = normalize(vec3(-0.5,0.78,0.45));
    float d = dot(N,L);
    float l = 0.30 + 0.12*N.y + 0.66*smoothstep(-0.15, 0.85, d);
    if(uKind==3.0) l *= mix(0.62, 1.0, smoothstep(1.3, 3.4, vW.y));
    if(uKind==6.0) l = 1.0;           // mycelium: never shaded
    l *= vAO;
    gl_FragColor = vec4(clamp(l,0.0,1.0), vZ, vn.xy*0.5+0.5); return;
  }
  // pass 2: hatch direction (doubled angle), outline weight, density
  vec2 fx = vec2(cos(2.0*uAngle), sin(2.0*uAngle));
  vec2 dv = fx;
  if(uDirMode > 0.5 && uDirMode < 1.5){
    vec4 a = projectionMatrix*viewMatrix*vec4(vW,1.0);
    vec4 b = projectionMatrix*viewMatrix*vec4(vW+vT*0.05,1.0);
    vec2 s = (b.xy/b.w - a.xy/a.w)*vec2(uAspect,1.0);
    if(length(s) > 1e-6){ float an = atan(s.y, s.x); dv = vec2(cos(2.0*an), sin(2.0*an)); }
  } else if(uDirMode > 1.5){
    float k = clamp(length(vn.xy)*1.3, 0.0, 1.0);
    float an = atan(vn.y, vn.x) + 1.5708;
    dv = normalize(mix(fx, vec2(cos(2.0*an), sin(2.0*an)), k*0.75) + 1e-4);
  }
  gl_FragColor = vec4(dv*0.5+0.5, uOutline, uDens);
}`;
const TS0 = { value: 0 };
function mat({ id, kind = 0, color = [1, 1, 1], dir = 0, angle = 0.8, outline = 1, dens = 1, side = THREE.FrontSide, disc = 0, wind = 0, rev = null, tip = 0, revMode = null, mov = 0, ts = TS0, colorU = null }) {
  return new THREE.ShaderMaterial({
    vertexShader: VS, fragmentShader: FS, side,
    uniforms: {
      uPass: SHARED.uPass, uTime: SHARED.uTime, uWindT: SHARED.uWindT, uRefVP: SHARED.uRefVP, uOut: SHARED.uOut,
      uTS: ts, uMov: { value: mov }, uRest: { value: new THREE.Matrix4() },
      uDisc: { value: disc }, uWind: { value: wind }, uTip: { value: tip },
      uRevMode: { value: revMode != null ? revMode : rev ? 1 : 0 }, uRevT: { value: rev ? rev[0] : 0 }, uRevD: { value: rev ? rev[1] : 0 },
      uId: { value: id }, uKind: { value: kind }, uDirMode: { value: dir },
      uAngle: { value: angle }, uOutline: { value: outline }, uDens: { value: dens },
      uAspect: { value: W / H }, uColor: colorU || { value: new THREE.Color(...color) },
    },
  });
}
const scene = new THREE.Scene();
const add = (geo, m) => { const o = new THREE.Mesh(geo, m); o.frustumCulled = false; scene.add(o); return o; };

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
// ---------------------------------------------------------------- G-buffer targets
const IW = W * SS, IH = H * SS;
const mkRT = (type, filter) => new THREE.WebGLRenderTarget(IW, IH, { type, minFilter: filter, magFilter: filter, depthBuffer: true, generateMipmaps: false });
const rtA = mkRT(THREE.HalfFloatType, THREE.NearestFilter), rtL = mkRT(THREE.HalfFloatType, THREE.NearestFilter), rtD = mkRT(THREE.HalfFloatType, THREE.NearestFilter);
const rtR = mkRT(THREE.FloatType, THREE.NearestFilter);      // anchor pixel (full float: values up to ~3000 px) + reveal time
const rtP1 = mkRT(THREE.UnsignedByteType, THREE.LinearFilter), rtP2 = mkRT(THREE.UnsignedByteType, THREE.LinearFilter), rtC = mkRT(THREE.UnsignedByteType, THREE.LinearFilter);
const camera = new THREE.PerspectiveCamera(34, W / H, 0.02, 400);
const refCam = new THREE.PerspectiveCamera(34, W / H, 0.02, 400);
const PITCH = -0.06;                          // fixed orientation everywhere: inside a shot the camera only translates (strokes stay anchored)
const CQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(PITCH, 0, 0, 'YXZ'));
const TANP = Math.tan(-PITCH);


// ---------------------------------------------------------------- cameras and shots
// every camera has the same orientation (pitch only); inside a shot it only translates. aimCam puts world point P at screen (sx, sy), D in front.
const ease5 = k => k * k * k * (k * (k * 6 - 15) + 10);
const FWD = V(0, Math.sin(PITCH), -Math.cos(PITCH)), CUP = V(0, Math.cos(PITCH), Math.sin(PITCH)), CRT = V(1, 0, 0);
const TAN17 = Math.tan(17 * Math.PI / 180);
const pxAt = D => H / (2 * D * TAN17);
function aimCam(P, D, sx = W / 2, sy = H / 2) {
  const k = pxAt(D);
  return P.clone().sub(FWD.clone().multiplyScalar(D)).sub(CRT.clone().multiplyScalar((sx - W / 2) / k)).add(CUP.clone().multiplyScalar((sy - H / 2) / k));
}
const sg = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
// a view: camera, reference camera (fixed per shot: strokes are anchored through it), anchor distance for moving things, what's drawn how fully
function mkView(t, o) {
  const v = { hide: [30, 31, 32, 33, 34, 41], focus: {}, end: false, ...o };
  const anc = v.ref.clone().add(FWD.clone().multiplyScalar(v.D));
  v.apply = () => worldAt(t, v.end, anc);
  return v;
}
const BGW = { 1: 0.22, 2: 0.25, 3: 0.4, 4: 0.3, 13: 0.3, 14: 0.9, 15: 0.6 };   // close shots: the background is only a light wash
// shot 1 · the hook: the dead ant under the leaf, stalk from its head (the end of the story, shown first)
const HOOKP = GRIP.p.clone().lerp(STALK.tip, 0.35);
const HOOK_D = t => lerp(1.3, 1.08, ease5(sg(t, 0, 5.2)));
const HOOK_REF = aimCam(HOOKP, 1.2, 1250, 590);
const hookView = (t, sx = 1250, sy = 590, D = HOOK_D(t), redraw = { t: -0.25, cx: 1250, cy: 590, k: 0.0012 }) =>
  mkView(t, { pos: aimCam(HOOKP, D, sx, sy), ref: HOOK_REF, D: 1.2, end: true, focus: { ...BGW, 21: 0.85 }, redraw, hide: [30, 31, 32, 33, 34, 41, 6, 7, 8, 9, 10, 11, 12, 20, 24] });
// shots 2 and 8 · the plate: understory above, soil below, the trail between
const WIDE_P = V(0.3, 0.35, TZ);
const PUSH = [6.7, 12.2], PUSH_END = V(-0.36, 0.12, TZ);
const wideCentre = t => t < TL.plate ? WIDE_P.clone().lerp(PUSH_END, ease5(sg(t, PUSH[0], PUSH[1]))) : V(0.6, 0.55, TZ);
const wideD = t => lerp(10.6, 4.2, ease5(sg(t, PUSH[0], PUSH[1])));
const WIDE_REF = aimCam(V(0.0, 0.25, TZ), 7.4), PLATE_REF = aimCam(V(0.6, 0.55, TZ), 9.4);
const wideView = t => t < TL.plate
  ? mkView(t, { pos: aimCam(wideCentre(t), wideD(t)), ref: WIDE_REF, D: 7.2, focus: { 1: 0.7 } })
  : mkView(t, { pos: aimCam(wideCentre(t), lerp(9.4, 11.2, ease5(sg(t, TL.plate, TL.end)))), ref: PLATE_REF, D: 9.6, focus: { 1: 0.7 } });
// shot 3 · inside the ant (an enlarged section, far off at AX)
const SECTC = V(AX - 0.45, AY - 0.05, 0), SECTB = V(AX + 1.1, AY + 0.35, 0);
const SECT_REF = aimCam(SECTC, 7.2);
const sectPos = t => { const k = ease5(sg(t, TL.push[0], TL.push[1])); return { P: SECTC.clone().lerp(SECTB, k), D: lerp(7.2, 4.3, k) }; };
function sectView(t, sx = W / 2, sy = H / 2, redraw = null) {
  const s = sectPos(t), kb = ease5(sg(t, TL.push[0], TL.push[0] + 1.5));
  return mkView(t, { pos: aimCam(s.P, s.D, sx, sy), ref: SECT_REF, D: 7, only: [30, 31, 32, 33, 34, 41], hide: [], redraw,
    focus: { 30: 0.85, 31: 0.7, 32: 1 - 0.25 * kb, 34: 0.6, 33: 1, 41: 1 } });
}
// shot 4 · the climb: crane up with the ant
const CLIMB_REF = aimCam(V(1.5, 0.85, -0.45), 5);
const climbCentre = t => { const k = ease5(sg(t, 22.4, TL.under[0])); return V(lerp(1.5, 2.0, k), lerp(0.85, 1.42, k), -0.45); };
const climbView = t => mkView(t, { pos: aimCam(climbCentre(t), 5), ref: CLIMB_REF, D: 5, focus: { 1: 0.6, 4: 0.85, 13: 0.85, 2: 0.9 } });
// shot 5 · noon under the leaf; a small push at the bite
const LEAFP = GRIP.v.clone().add(V(-0.03, -0.05, 0));
const LEAF_REF = aimCam(LEAFP, 1.15, 1000, 620);
const deadK = t => ease5(sg(t, TL.bite + 0.4, TL.dead[1]));
const leafView = t => mkView(t, { pos: aimCam(LEAFP, lerp(1.2, 1.0, ease5(sg(t, TL.bite - 0.3, TL.dead[1] + 0.6))), 1000, 620), ref: LEAF_REF, D: 1.1,
  focus: { ...BGW, 21: lerp(1, 0.7, deadK(t)) }, hide: [30, 31, 32, 33, 34, 41, 6, 7, 8, 9, 10, 11, 12, 20, 24] });
// shot 6 · the stalk grows; slow pull back
const STALKP = HEAD_W.clone().lerp(STALK.tip, 0.5);
const STALK_REF = aimCam(STALKP, 1.2, 1010, 560);
const stalkView = t => mkView(t, { pos: aimCam(STALKP, lerp(0.95, 1.5, ease5(sg(t, TL.stalk[0] - 0.3, TL.spores[0] + 0.2))), 1010, 560), ref: STALK_REF, D: 1.2,
  focus: { ...BGW, 21: 0.7 }, hide: [30, 31, 32, 33, 34, 41, 6, 7, 8, 9, 10, 11, 12, 20, 24] });
// shot 7 · follow one spore down to the trail
const sporeCentre = t => { const q = sporeAt(SPORES[0], Math.max(t - 0.35, SPORES[0].t0)) || STALK.world; return V(STALK.world.x + 0.2, Math.max(0.36, Math.min(STALK.world.y - 0.3, q.y)), -0.3); };
const SPORE_REF = aimCam(V(STALK.world.x + 0.2, 1.2, -0.3), 2.2);
const sporeView = t => mkView(t, { pos: aimCam(sporeCentre(t), 2.2), ref: SPORE_REF, D: 2.2, focus: { 21: 0.7, 1: 0.35, 4: 0.6, 3: 0.6, 15: 0.7 } });

// magnifier transitions: the iris centre is the subject's screen position; the inset camera keeps its subject under it
const HERO_P = t => heroState(t).p;
function views(t) {
  if (t < TL.irisOut[0]) return { main: hookView(t) };
  if (t < TL.irisOut[1]) {                         // 1 → 2: the hook shrinks into the leaf of the plate
    const w = wideView(t); setCamera(w); const c = proj(GRIP.v.clone().lerp(HOOKP, 0.5));
    const k = ease5(sg(t, TL.irisOut[0], TL.irisOut[1]));
    const cx = lerp(1250, c[0], k), cy = lerp(590, c[1], k), r = lerp(2300, 0, Math.sqrt(k));
    return { main: w, inset: hookView(t, cx, cy, 1.08, null), iris: { cx, cy, r, inner: true, ring: 1, ringA: ss((k - 0.15) / 0.3) * (1 - ss((k - 0.8) / 0.2)) } };
  }
  if (t < TL.pop) {
    const w = wideView(t);
    if (t < TL.pop - 0.55) return { main: w };
    setCamera(w); const c = proj(HERO_P(t));
    return { main: w, iris: { cx: c[0], cy: c[1] - 6, r: 78, inner: false, ring: ease5(sg(t, TL.pop - 0.55, TL.pop - 0.1)), ringA: 1 } };
  }
  if (t < TL.popEnd) {                              // 2 → 3: the magnifier grows over the red ant
    const w = wideView(t); setCamera(w); const c = proj(HERO_P(t));
    const k = ease5(sg(t, TL.pop, TL.popEnd));
    const cx = lerp(c[0], W / 2, k), cy = lerp(c[1] - 6, H / 2, k), r = lerp(78, 2300, k * k);
    return { main: w, inset: sectView(t, cx, cy, { t: TL.pop - 0.1, cx, cy, k: 0.0011 }), iris: { cx, cy, r, inner: true, ring: 1, ringA: 1 - ss((k - 0.45) / 0.4) } };
  }
  if (t < TL.irisBack[0]) return { main: sectView(t, W / 2, H / 2, { t: TL.pop - 0.1, cx: W / 2, cy: H / 2, k: 0.0011 }) };
  if (t < TL.irisBack[1] + 0.5) {                   // 3 → 4: out of the body, onto the ant leaving the trail
    const m = climbView(t); setCamera(m); const c = proj(HERO_P(t));
    const k = ease5(sg(t, TL.irisBack[0], TL.irisBack[1]));
    const cx = lerp(W / 2, c[0], k), cy = lerp(H / 2, c[1] - 4, k), r = lerp(2300, 70, Math.sqrt(k));
    const inner = t < TL.irisBack[1];
    return { main: m, inset: inner ? sectView(t, cx, cy) : null, iris: { cx, cy, r, inner, ring: 1, ringA: inner ? ss((k - 0.3) / 0.4) : 1 - sg(t, TL.irisBack[1], TL.irisBack[1] + 0.5) } };
  }
  if (t < TL.quiet[0]) return { main: climbView(t) };
  if (t < TL.stalk[0] - 0.5) return { main: leafView(t) };
  if (t < TL.spores[0]) return { main: stalkView(t) };
  if (t < TL.plate) return { main: sporeView(t) };
  return { main: wideView(t) };
}
function setCamera(v) {
  camera.position.copy(v.pos); camera.quaternion.copy(CQ); camera.updateMatrixWorld(); camera.updateProjectionMatrix();
  refCam.position.copy(v.ref); refCam.quaternion.copy(CQ); refCam.updateMatrixWorld(); refCam.updateProjectionMatrix();
  SHARED.uRefVP.value.multiplyMatrices(refCam.projectionMatrix, refCam.matrixWorldInverse);
}
const SHOTS = [[0, 'S1 hook'], [TL.irisOut[0], 'S2 trail'], [TL.pop, 'S3 inside'], [TL.irisBack[0], 'S4 climb'], [TL.quiet[0], 'S5 noon'], [TL.stalk[0] - 0.5, 'S6 stalk'], [TL.spores[0], 'S7 spores'], [TL.plate, 'S8 plate']];
const proj = (v, cam = camera) => { const p = v.clone().project(cam); return [(p.x * 0.5 + 0.5) * W, (0.5 - p.y * 0.5) * H]; };

// ---------------------------------------------------------------- overlay canvases: paper (tags, slips), graphite, coloured pencil
const tagC = document.createElement('canvas'), inkC = document.createElement('canvas'), colC = document.createElement('canvas'), OC = document.createElement('canvas');
for (const c of [tagC, inkC, colC, OC]) { c.width = W; c.height = H; }
const tg = tagC.getContext('2d'), ik = inkC.getContext('2d'), cl = colC.getContext('2d'), octx = OC.getContext('2d');
const tagT = new THREE.CanvasTexture(tagC), inkT = new THREE.CanvasTexture(inkC), colT = new THREE.CanvasTexture(colC);
const FONT = 'ML';
const MARKS = new Set([0x0E31, 0x0E34, 0x0E35, 0x0E36, 0x0E37, 0x0E38, 0x0E39, 0x0E3A, 0x0E47, 0x0E48, 0x0E49, 0x0E4A, 0x0E4B, 0x0E4C, 0x0E4D, 0x0E4E]);
const clusters = s => { const o = []; for (const ch of s) { if (MARKS.has(ch.codePointAt(0)) && o.length) o[o.length - 1] += ch; else o.push(ch); } return o; };
let GLY = null, BOIL = 0;
const hsh = (a, b = 0, c = 0) => h2(a * 1.731 + c * 0.377, b * 2.113 + c * 1.913);
const plen = P => { let L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return L; };
function textLayout(s, size, seed, o = {}) {
  const { jit = 1 } = o;
  ik.save(); ik.font = `${size}px ${FONT}`;
  const ch = clusters(s), ws = ch.map(c => ik.measureText(c).width); ik.restore();
  const R = mulberry(seed), rr = () => R() * 2 - 1;
  let cx = 0, L = 0; const chars = [], G = GLY.ML;
  ch.forEach((c, i) => {
    const dy = rr() * jit * size * 0.025, r = rr() * jit * 0.035;
    const sk = (G.g[c] || []).map(a => { const P = []; for (let j = 0; j < a.length; j += 2) P.push([a[j] * size, a[j + 1] * size]); return P; });
    const len = sk.map(plen).reduce((a, b) => a + b, 0) + sk.length * size * 0.12;
    chars.push({ c, ox: cx, dy, r, sk, len, L0: L }); L += len; cx += ws[i];
  });
  return { s, size, chars, L, hw: G.hw * size, tot: cx };
}
function textDraw(T, x, y, prog, alpha = 1) {   // write T at (x, y) (left, baseline) along its glyph skeletons up to prog
  const target = prog * T.L; if (target <= 0) return;
  ik.save(); ik.translate(x, y); ik.globalAlpha = alpha;
  ik.font = `${T.size}px ${FONT}`; ik.fillStyle = '#000'; ik.textBaseline = 'alphabetic';
  for (const C of T.chars) {
    if (C.L0 >= target) break;
    const part = target - C.L0;
    ik.save(); ik.translate(C.ox, C.dy); ik.rotate(C.r);
    if (part >= C.len || !C.sk.length) { ik.fillText(C.c, 0, 0); ik.restore(); continue; }
    const m = ik.getTransform();
    octx.setTransform(1, 0, 0, 1, 0, 0); octx.clearRect(0, 0, W, H);
    octx.setTransform(m); octx.font = ik.font; octx.fillStyle = '#000'; octx.textBaseline = 'alphabetic';
    octx.fillText(C.c, 0, 0);
    octx.globalCompositeOperation = 'destination-in'; octx.lineCap = 'round'; octx.lineJoin = 'round'; octx.lineWidth = T.hw * 2.9 + 1.5; octx.strokeStyle = '#000';
    let left = part; octx.beginPath();
    for (let k = 0; k < C.sk.length && left > 0; k++) {
      const P = C.sk[k]; octx.moveTo(P[0][0], P[0][1]); if (P.length === 1) octx.lineTo(P[0][0] + 0.1, P[0][1]);
      for (let j = 1; j < P.length && left > 0; j++) {
        const d = Math.hypot(P[j][0] - P[j - 1][0], P[j][1] - P[j - 1][1]);
        if (d <= left) { octx.lineTo(P[j][0], P[j][1]); left -= d; }
        else { const u = left / d; octx.lineTo(P[j - 1][0] + (P[j][0] - P[j - 1][0]) * u, P[j - 1][1] + (P[j][1] - P[j - 1][1]) * u); left = 0; }
      }
      left -= T.size * 0.12;
    }
    octx.stroke(); octx.globalCompositeOperation = 'source-over';
    ik.restore(); ik.save(); ik.setTransform(1, 0, 0, 1, 0, 0); ik.globalAlpha = alpha; ik.drawImage(OC, 0, 0); ik.restore();
  }
  ik.restore();
}
// a pencil line: fixed jitter per point (seeded) + a small boil (3 drawings); drawn up to prog of its length
function pline(c, pts, prog, w, seed, alpha = 1, col = '#000', dash = null) {
  if (prog <= 0 || pts.length < 2) return;
  const L = plen(pts);
  for (let pass = 0; pass < 2; pass++) {
    c.save(); c.globalAlpha = alpha * (pass ? 0.8 : 1); c.strokeStyle = col; c.lineWidth = w * (pass ? 0.65 : 1); c.lineCap = 'round'; c.lineJoin = 'round';
    if (dash) c.setLineDash(dash);
    c.beginPath(); let rem = prog * L;
    for (let i = 0; i < pts.length; i++) {
      const jx = (hsh(seed, i, pass) - 0.5) * 1.3 + (hsh(seed + 7, i, BOIL + 3 * pass) - 0.5) * 0.7;
      const jy = (hsh(seed + 3, i, pass) - 0.5) * 1.3 + (hsh(seed + 11, i, BOIL + 3 * pass) - 0.5) * 0.7;
      let [x, y] = pts[i];
      if (i) {
        const d = Math.hypot(x - pts[i - 1][0], y - pts[i - 1][1]);
        if (d > rem) { const u = rem / d; x = pts[i - 1][0] + (x - pts[i - 1][0]) * u; y = pts[i - 1][1] + (y - pts[i - 1][1]) * u; c.lineTo(x + jx, y + jy); break; }
        rem -= d; c.lineTo(x + jx, y + jy);
      } else c.moveTo(x + jx, y + jy);
    }
    c.stroke(); c.restore();
  }
}
const curve = (x0, y0, x1, y1, bend, n = 24) => {
  const pts = [], mx = (x0 + x1) / 2 - (y1 - y0) * bend, my = (y0 + y1) / 2 + (x1 - x0) * bend;
  for (let i = 0; i <= n; i++) { const s = i / n, a = (1 - s) * (1 - s), b = 2 * s * (1 - s), c = s * s; pts.push([a * x0 + b * mx + c * x1, a * y0 + b * my + c * y1]); }
  return pts;
};
const seg = (t, a, d) => clamp((t - a) / d, 0, 1);


// ---------------------------------------------------------------- labels (few, on purpose): each knows its anchor, its times and how it leaves
const LAB = [], EVX = [], TXT = [];
let TXJ = null;            // texts.json
function addTag({ id, text, at, t0, t1, size = 40, seed, align = 'left' }) {
  const T = textLayout(text, size, seed);
  const pad = 22, w = T.tot + pad * 2, h = size + 34;
  const tLine = t0 + 0.06, dLine = 0.28, tW = t0 + 0.2, dW = 0.2 + clusters(text).length * 0.075;
  const rot = (hsh(seed, 1) - 0.5) * 0.045;
  LAB.push({
    id, t0, t1, draw(t) {
      if (t < t0 || t > t1) return null;
      const [ax, ay] = at(t); const x = align === 'right' ? ax - w : align === 'center' ? ax - w / 2 : ax, y = ay;
      const pop = seg(t, t0, 0.14) * (1 - seg(t, t1 - 0.25, 0.25)), sc = 0.9 + 0.1 * ease5(seg(t, t0, 0.14));
      for (const c of [tg, ik]) { c.save(); c.translate(x + w / 2, y); c.rotate(rot); c.scale(sc, sc); c.translate(-w / 2, 0); }
      tg.globalAlpha = pop; tg.fillStyle = '#fff'; tg.beginPath(); tg.roundRect(0, -h / 2, w, h, 7); tg.fill(); tg.globalAlpha = 1;
      pline(ik, [[0, -h / 2], [w, -h / 2 + 1], [w + 1, h / 2], [0, h / 2 - 1], [0, -h / 2]], seg(t, tLine, dLine), 1.6, seed + 5, 0.7 * pop);
      ik.restore(); tg.restore();
      ik.save(); ik.translate(x + w / 2, y); ik.rotate(rot); ik.translate(-w / 2, 0);
      textDraw(T, pad, size * 0.36, seg(t, tW, dW), pop);
      ik.restore();
      return { x0: x, y0: y - h / 2, x1: x + w, y1: y + h / 2, text };
    },
  });
  EVX.push({ t: t0, type: 'tag', d: 0.05, at }, { t: tLine, type: 'line', d: dLine, at }, { t: tW, type: 'write', d: dW, at });
}
function addLeader({ from, to, t0, t1, d = 0.3, bend = 0.25, seed, head = true }) {
  LAB.push({
    t0, t1, draw(t) {
      if (t < t0 || t > t1) return null;
      const a = 1 - seg(t, t1 - 0.25, 0.25);
      const [x0, y0] = from(t), [x1, y1] = to(t);
      const pts = curve(x0, y0, x1, y1, bend), k = seg(t, t0, d);
      tg.save(); tg.globalAlpha = 0.55 * a; pline(tg, pts, k, 9, seed + 1); tg.restore();
      pline(ik, pts, k, 2.8, seed, 0.9 * a);
      if (head && k >= 1) {
        const [ax, ay] = pts[pts.length - 4], an = Math.atan2(y1 - ay, x1 - ax), hl = seg(t, t0 + d, 0.08);
        pline(ik, [[x1 - Math.cos(an - 0.5) * 16, y1 - Math.sin(an - 0.5) * 16], [x1, y1], [x1 - Math.cos(an + 0.5) * 16, y1 - Math.sin(an + 0.5) * 16]], hl, 2.6, seed + 9, 0.9 * a);
      }
      return null;
    },
  });
  EVX.push({ t: t0, type: 'line', d: d + 0.08, at: to });
}
// subtitles: one Thai line on a paper slip, bottom left; set straight (read, not drawn), wiped on quickly
let SUBS = [];
const SUBF = 50;
function drawSubs(t) {
  for (const s of SUBS) {
    if (t < s.t0 || t > s.t1 + 0.2) continue;
    const a = seg(t, s.t0, 0.16) * (1 - seg(t, s.t1, 0.2)), wipe = ease5(seg(t, s.t0 + 0.05, 0.3));
    const x = 92, yb = H - 64;
    ik.save(); ik.font = `${SUBF}px ${FONT}`; const wt = ik.measureText(s.th).width; ik.restore();
    const w = wt + 60, h = 96, y = yb - h;
    tg.save(); tg.globalAlpha = 0.93 * a; tg.fillStyle = '#fff';
    tg.beginPath(); tg.moveTo(x, y + 4); tg.lineTo(x + w, y); tg.lineTo(x + w - 3, y + h); tg.lineTo(x + 3, y + h - 3); tg.closePath(); tg.fill(); tg.restore();
    pline(ik, [[x + 3, y + h - 3], [x + w - 3, y + h]], 1, 1.4, 900 + Math.round(s.t0 * 10), 0.5 * a);
    ik.save(); ik.beginPath(); ik.rect(x, y - 30, 30 + (w + 10) * wipe, h + 60); ik.clip();
    ik.globalAlpha = a; ik.fillStyle = '#000'; ik.textBaseline = 'alphabetic';
    ik.font = `${SUBF}px ${FONT}`; ik.fillText(s.th, x + 30, y + 64);
    ik.restore();
    if (a > 0.5) TXT.push({ id: 'sub', text: s.th, x0: x, y0: y, x1: x + w, y1: y + h });
  }
}
// the sun at noon: an amber pencil disc and rays, top right of the leaf shot
function drawSun(t) {
  if (t < TL.sun || t > TL.stalk[0] - 0.5) return;
  const cx = 1660, cy = 168, r = 62, k = seg(t, TL.sun, 0.7), kr = seg(t, TL.sun + 0.55, 0.6);
  const ring = []; for (let i = 0; i <= 60; i++) { const a = -2.2 + i / 60 * Math.PI * 2; ring.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
  pline(cl, ring, k, 7, 611, 0.95, 'rgb(232,150,40)');
  for (let j = 0; j < 4; j++) { const sp = []; for (let i = 0; i <= 30; i++) { const a = i / 30 * Math.PI * 2; const rr = r * (0.75 - j * 0.17); sp.push([cx + Math.cos(a + j) * rr, cy + Math.sin(a + j) * rr]); } pline(cl, sp, seg(t, TL.sun + 0.2 + j * 0.12, 0.5), 9, 621 + j, 0.75, 'rgb(240,176,60)'); }
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + 0.2; pline(cl, [[cx + Math.cos(a) * (r + 16), cy + Math.sin(a) * (r + 16)], [cx + Math.cos(a) * (r + 46), cy + Math.sin(a) * (r + 46)]], seg(kr, i / 12, 0.2), 6, 641 + i, 0.9, 'rgb(232,150,40)'); }
}
function buildLabels() {
  const vAt = t => setCamera(views(t).main);
  const P = (v, t) => { vAt(t); return proj(v); };
  const L = TXJ.tags;
  // shot 1: the title, pencilled on the left of the hook
  const T1 = textLayout(TXJ.title[0], 104, 11, { jit: 0.6 }), T2 = textLayout(TXJ.title[1], 70, 12, { jit: 0.6 });
  const a1 = 0.5, d1 = 1.2, a2 = 1.9, d2 = 0.8;
  LAB.push({
    id: 'title', t0: 0, t1: TL.irisOut[0] + 0.35, draw(t) {
      if (t > TL.irisOut[0] + 0.35) return null;
      const al = 1 - seg(t, TL.irisOut[0] - 0.1, 0.45), x = 112, y = 330;
      tg.save(); tg.globalAlpha = 0.7 * al * seg(t, 0.3, 0.3); tg.fillStyle = '#fff'; tg.beginPath(); tg.ellipse(x + 330, y + 30, 430, 170, -0.03, 0, Math.PI * 2); tg.fill(); tg.restore();
      textDraw(T1, x, y, seg(t, a1, d1), al);
      textDraw(T2, x + 6, y + 104, seg(t, a2, d2), 0.9 * al);
      ik.save(); ik.globalAlpha = 0.7 * al; pline(ik, curve(x + 4, y + 134, x + T2.tot * 0.98, y + 128, -0.02), seg(t, a2 + d2, 0.3), 2.4, 77); ik.restore();
      return t < a1 ? null : { x0: x, y0: y - 92, x1: x + Math.max(T1.tot, T2.tot), y1: y + 136, text: TXJ.title.join(' ') };
    },
  });
  EVX.push({ t: a1, type: 'write', d: d1, at: () => [400, 0] }, { t: a2, type: 'write', d: d2, at: () => [400, 0] }, { t: a2 + d2, type: 'line', d: 0.3, at: () => [400, 0] });
  // shot 2: where we are
  addTag({ id: 'forest', text: L.forest, at: () => [120, 150], t0: 6.9, t1: 10.8, size: 42, seed: 131 });
  // our ant: a red pencil loop the moment it is touched; it stays until the magnifier takes over
  LAB.push({
    t0: TL.infect + 0.1, t1: TL.pop, draw(t) {
      if (t < TL.infect + 0.1 || t > TL.pop) return null;
      const c = P(heroState(t).p, t), a = 1 - seg(t, TL.pop - 0.4, 0.3), r = 52, pts = [];
      for (let i = 0; i <= 70; i++) { const an = -2.4 + i / 70 * Math.PI * 2.15; const rr = r * (1 + 0.06 * Math.sin(i * 0.4)); pts.push([c[0] + Math.cos(an) * rr * 1.25, c[1] - 4 + Math.sin(an) * rr]); }
      pline(cl, pts, ease5(seg(t, TL.infect + 0.1, 0.5)), 6, 801, 0.9 * a, 'rgb(205,52,40)');
      return null;
    },
  });
  EVX.push({ t: TL.infect + 0.1, type: 'color', d: 0.5, at: () => [700, 0] });
  // shot 3: the brain, untouched
  const BR = SECT.brain.c;
  addTag({ id: 'brain', text: L.brain, at: t => { const p = P(BR, t); return [p[0] + 210, p[1] - 250]; }, t0: TL.brainTag, t1: TL.irisBack[0] - 0.05, size: 44, seed: 141 });
  addLeader({ from: t => { const p = P(BR, t); return [p[0] + 240, p[1] - 214]; }, to: t => { const p = P(BR, t); return [p[0] + 50, p[1] - 70]; }, t0: TL.brainTag + 0.75, t1: TL.irisBack[0] - 0.05, bend: 0.2, seed: 151 });
  // shot 4: how high — a measured line beside the stem
  const MX = STEM.x + 0.42, MZ = STEM.z, MT = LEAF.O.y;
  LAB.push({
    t0: TL.hTag, t1: TL.quiet[0], draw(t) {
      if (t < TL.hTag || t > TL.quiet[0]) return null;
      const a = 1 - seg(t, TL.quiet[0] - 0.25, 0.25);
      const A = P(V(MX, 0.0, MZ), t), B = P(V(MX, MT, MZ), t), k = ease5(seg(t, TL.hTag, 0.6));
      tg.save(); tg.globalAlpha = 0.5 * a; pline(tg, [A, B], k, 8, 701); tg.restore();
      pline(ik, [A, B], k, 2.4, 711, 0.9 * a);
      for (const [Q, s] of [[A, 0], [B, 1]]) pline(ik, [[Q[0] - 16, Q[1]], [Q[0] + 16, Q[1]]], seg(t, TL.hTag + 0.1 + s * 0.45, 0.12), 2.4, 721 + s, 0.9 * a);
      return null;
    },
  });
  EVX.push({ t: TL.hTag, type: 'line', d: 0.6, at: () => [1300, 0] });
  addTag({ id: 'height', text: L.height, at: t => { const A = P(V(MX, MT * 0.5, MZ), t); return [A[0] + 30, A[1]]; }, t0: TL.hTag + 0.45, t1: TL.quiet[0], size: 42, seed: 161 });
  // shot 5: noon
  LAB.push({ t0: TL.sun, t1: TL.stalk[0] - 0.5, draw(t) { drawSun(t); return null; } });
  EVX.push({ t: TL.sun, type: 'color', d: 1.3, at: () => [1660, 0] });
  addTag({ id: 'noon', text: L.noon, at: () => [1560, 300], t0: TL.noonTag, t1: TL.bite - 0.1, size: 44, seed: 171, align: 'right' });
  // shot 7: the grain we follow
  LAB.push({
    t0: TL.spores[0], t1: TL.victim + 0.6, draw(t) {
      if (t < TL.spores[0] || t > TL.victim + 0.6) return null;
      const S = SPORES[0], a = 1 - seg(t, TL.victim + 0.2, 0.4), trail = [];
      for (let tt = Math.max(S.t0, t - 1.2); tt <= t; tt += 0.05) { const q = sporeAt(S, tt); if (q) trail.push(P(q, t)); }
      if (trail.length > 1) pline(ik, trail, 1, 1.6, 851, 0.35 * a, '#000', [3, 9]);
      const q = sporeAt(S, t); if (!q) return null;
      const c = P(q, t);
      tg.save(); tg.globalAlpha = a; tg.fillStyle = '#fff'; tg.beginPath(); tg.arc(c[0], c[1], 14, 0, Math.PI * 2); tg.fill(); tg.restore();
      cl.save(); cl.globalAlpha = 0.8 * a; cl.fillStyle = 'rgb(226,196,130)'; cl.beginPath(); cl.arc(c[0], c[1], 8, 0, Math.PI * 2); cl.fill(); cl.restore();
      const ring = []; for (let i = 0; i <= 24; i++) { const an = i / 24 * Math.PI * 2; ring.push([c[0] + Math.cos(an) * 14, c[1] + Math.sin(an) * 14]); }
      pline(ik, ring, 1, 2.2, 861, 0.9 * a);
      return null;
    },
  });
  // shot 8: the end title, pencilled in the sky of the plate
  const TE = textLayout(TXJ.endTitle, 132, 31, { jit: 0.6 });
  const tE = TL.title, dE = 1.2;
  LAB.push({
    id: 'end', t0: tE, t1: TL.end, draw(t) {
      if (t < tE) return null;
      const x = 112, y = 240;
      tg.save(); tg.globalAlpha = 0.65 * seg(t, tE - 0.2, 0.3); tg.fillStyle = '#fff'; tg.beginPath(); tg.ellipse(x + TE.tot / 2, y - 40, TE.tot / 2 + 110, 120, -0.02, 0, Math.PI * 2); tg.fill(); tg.restore();
      textDraw(TE, x, y, seg(t, tE, dE));
      ik.save(); ik.globalAlpha = 0.7; pline(ik, curve(x + 2, y + 34, x + TE.tot * 0.98, y + 30, -0.02), seg(t, tE + dE, 0.3), 2.6, 79); ik.restore();
      return { x0: x, y0: y - 120, x1: x + TE.tot, y1: y + 40, text: TXJ.endTitle };
    },
  });
  EVX.push({ t: tE, type: 'write', d: dE, at: () => [400, 0] }, { t: tE + dE, type: 'line', d: 0.3, at: () => [400, 0] });
}
function drawRing(ir) {
  if (!ir || ir.ringA <= 0.01) return;
  const n = 140, pts = [], pts2 = [];
  for (let i = 0; i <= n; i++) { const a = -Math.PI * 0.6 + i / n * Math.PI * 2; pts.push([ir.cx + Math.cos(a) * ir.r, ir.cy + Math.sin(a) * ir.r]); pts2.push([ir.cx + Math.cos(a + 0.05) * (ir.r + 7), ir.cy + Math.sin(a + 0.05) * (ir.r + 7)]); }
  tg.save(); tg.globalAlpha = 0.5 * ir.ringA; pline(tg, pts, ir.ring, 12, 301); tg.restore();
  pline(ik, pts, ir.ring, 3.2, 311, 0.95 * ir.ringA);
  pline(ik, pts2, ir.ring, 1.6, 321, 0.55 * ir.ringA);
}
function drawOverlay(t, ir) {
  for (const c of [tg, ik, cl]) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); }
  TXT.length = 0;
  for (const el of LAB) { const r = el.draw(t); if (r && r.x1 > 0 && r.x0 < W && r.y1 > 0 && r.y0 < H) TXT.push({ id: el.id || 'q', ...r }); }
  drawRing(ir);
  drawSubs(t);
  tagT.needsUpdate = true; inkT.needsUpdate = true; colT.needsUpdate = true;
}
const POST_FS = /* glsl */`
uniform sampler2D tA, tL, tD, tR, tFoc; uniform vec2 uRes, uRdC; uniform float uSS, uTime, uBoil, uRdT, uRdK;
varying vec2 vUv;
float h21(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
vec2 h22(vec2 p){ float n = h21(p); return vec2(n, h21(p+n*17.31+3.7)); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float s=0.0, a=0.5; for(int i=0;i<4;i++){ s+=a*vn(p); p=p*2.03+17.1; a*=0.5; } return s; }
// paper tooth: fine grain + laid fibres + soft cockling
float tooth(vec2 p){
  float a = vn(p*0.68);
  vec2 q = mat2(0.94,-0.34,0.34,0.94)*p;
  float b = vn(q*vec2(0.11,0.85));
  float c = vn(p*0.23+3.1);
  return clamp(0.48*a + 0.3*b + 0.22*c, 0.0, 1.0);
}
float cov(float pr, float t){ return smoothstep(t-0.17, t+0.17, pr); }
float ramp(float e, float a, float b){ return clamp((e-a)/(b-a), 0.0, 1.0); }
// one pencil layer: patches of short parallel strokes, each patch slightly re-angled.
// amt (0..1) = how much of the layer has been drawn so far: each stroke has its own turn.
float hatch(vec2 p, float ang, float sp, float cs, float seed, float jit, float amt){
  if(amt <= 0.0) return 0.0;
  vec2 g = floor(p/cs); float acc = 0.0;
  for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){
    vec2 c = g + vec2(float(i), float(j)); vec2 h = h22(c + seed*7.13);
    vec2 ctr = (c + 0.15 + 0.7*h)*cs;
    float a0 = ang + (h.x-0.5)*jit;
    vec2 d = vec2(cos(a0), sin(a0)), n = vec2(-d.y, d.x);
    vec2 q = p - ctr; float u = dot(q,d), v = dot(q,n);
    v += u*u*(h.y-0.5)*0.006;
    float w = 1.0 - smoothstep(cs*0.45, cs*0.92, length(q));
    float k = floor(v/sp), f = fract(v/sp);
    float r = h21(vec2(k, dot(c, vec2(7.0,13.0)) + seed));
    float r2 = h21(vec2(k*1.7 + seed, c.x - c.y*3.0));
    if(amt < 1.0){ float turn = h21(vec2(k*0.61 + seed*3.3, dot(c, vec2(3.1, 5.7)))); w *= step(turn, amt); }
    float L = cs*(0.75 + 0.7*r);
    float uu = u - (r2-0.5)*cs*0.7;
    float taper = smoothstep(-L*0.5, -L*0.5 + L*0.2, uu) * (1.0 - smoothstep(L*0.5 - L*0.3, L*0.5, uu));
    float hw = sp*(0.26 + 0.2*r2);
    float dd = abs(f-0.5)*sp;
    float prof = 1.0 - smoothstep(hw-0.55, hw+0.55, dd);
    float press = (0.72 + 0.28*r) * (0.85 + 0.15*sin(uu*0.08 + r*6.0));
    acc = max(acc, w*prof*taper*press);
  }
  return acc;
}
vec4 gA(vec2 uv){ return texture2D(tA, uv); }
void main(){
  vec2 p = gl_FragCoord.xy / uSS;              // output-pixel coordinates (y up), fixed to the screen
  vec4 A = gA(vUv), Lb = texture2D(tL, vUv), Db = texture2D(tD, vUv), Rb = texture2D(tR, vUv);
  float id = floor(A.a*255.0 + 0.5);
  vec3 alb = A.rgb; float light = Lb.r, vz = Lb.g;
  float ang = atan(Db.g*2.0-1.0, Db.r*2.0-1.0)*0.5;
  float ow = Db.b, dens = Db.a;
  float yN = vUv.y;
  vec2 pa = p; float ev = 100.0;                // anchor coords (strokes stick to surfaces) and time since this surface was drawn
  if(id > 0.5){ pa = Rb.rg; ev = uTime - Rb.b; }
  if(uRdT > -50.0) ev = min(ev, uTime - (uRdT + uRdK*length(p - uRdC)));   // a fresh drawing (the magnifier) spreads out from its centre
  float fo = texture2D(tFoc, vec2((id + 0.5)/64.0, 0.5)).r;            // focus: 1 = fully drawn, lower = a light wash behind
  // things that grow in (roots, worms, stones, hyphae, leaves) arrive already half coloured and finish fast,
  // so the growing tip never reads as a blank white stick on the soil
  if(id > 39.5 && id < 46.5) ev = ev*2.2 + 0.32;   // things that grow in (stalk, hyphae)
  if(id < 0.5){                                 // sky: loose blue wash, clouds left as paper
    float cl = smoothstep(0.52, 0.72, fbm(p*vec2(0.0032, 0.008) + vec2(2.0, 5.0)));
    alb = mix(vec3(0.70,0.83,0.90), vec3(0.42,0.63,0.86), smoothstep(0.72, 1.0, yN));
    alb = mix(alb, vec3(0.97,0.96,0.93), cl*0.85);
    light = 0.93; ang = 0.32; ow = 0.0; dens = 0.85*(1.0 - cl*0.75); vz = 0.0;
  }
  float t = tooth(pa);
  alb = mix(mix(vec3(dot(alb, vec3(0.333))), alb, 0.6)*0.35 + vec3(0.62), alb, mix(0.25, 1.0, fo));
  dens *= mix(0.55, 1.0, fo);
  float lum = dot(alb, vec3(0.299, 0.587, 0.114));
  float dark = clamp(1.0 - light, 0.0, 1.0);
  float fog = smoothstep(22.0, 150.0, vz)*0.6;
  vec3 paper = vec3(0.972, 0.955, 0.918) * (0.965 + 0.035*fbm(p*0.006));
  alb = mix(alb, vec3(0.74, 0.82, 0.84), fog*0.35);
  dark *= 1.0 - fog*0.6;
  vec3 pig = clamp(sqrt(alb/paper), 0.0, 1.0);
  vec3 col = paper;
  float hi = smoothstep(0.78, 0.98, light);
  // how far each of the four layers has been drawn on this surface
  float r0 = ramp(ev, 0.0, 0.42), r1 = ramp(ev, 0.10, 0.62)*mix(0.6, 1.0, fo), r2 = ramp(ev, 0.30, 0.90)*fo, r3 = ramp(ev, 0.50, 1.15)*fo*fo;
  vec2 bq = mat2(0.8,-0.6,0.6,0.8)*pa;
  float g0 = smoothstep(0.0, 0.14, r0*1.2 - vn(bq*vec2(0.03, 0.11)));
  // L0 underlayer: soft side-of-the-lead fill
  float c0 = cov((0.52 + 0.28*(1.0-lum) - 0.22*hi) * dens * (1.0 - 0.25*fog), t) * g0;
  col *= mix(vec3(1.0), pig, c0);
  // L1 local colour, strokes along the hatch direction
  float h1 = hatch(pa, ang, 4.4, 40.0, 1.0, 0.55, r1);
  float c1 = cov(h1 * (0.82 + 0.4*(1.0-lum) - 0.25*hi) * dens * (1.0 - 0.35*fog), t*0.92);
  col *= mix(vec3(1.0), pig, c1);
  // L2 shading: cross strokes in a darker, cooler version of the colour
  vec3 sh = clamp(alb*alb*vec3(0.95, 0.92, 1.08) + vec3(0.0, 0.0, 0.03), 0.0, 1.0);
  float h2 = hatch(pa, ang + 1.0, 3.8, 34.0, 2.0, 0.6, r2);
  float c2 = cov(h2 * smoothstep(0.1, 0.6, dark) * 1.3 * dens, t);
  col *= mix(vec3(1.0), sqrt(sh), c2);
  // L3 deepest accents: sepia/indigo, a third angle
  float h3 = hatch(pa, ang - 0.55, 3.2, 26.0, 3.0, 0.4, r3);
  float c3 = cov(h3 * smoothstep(0.42, 0.85, dark) * 1.15 * dens, t*1.05);
  col *= mix(vec3(1.0), mix(vec3(0.46, 0.36, 0.34), vec3(0.36, 0.38, 0.5), 0.35), c3);

  // contour lines: id / depth / normal breaks, sampled through a wobble anchored to the surface,
  // plus a small boil (a new drawing every 2 frames, 3 drawings cycled)
  vec2 px = 1.0/uRes;
  vec2 bo = vec2(uBoil*3.7, uBoil*1.9);
  vec2 wob = (vec2(vn(pa*0.045), vn(pa*0.045 + 9.3)) - 0.5) * 2.0 + (vec2(vn(pa*0.07 + bo), vn(pa*0.07 + 5.1 + bo)) - 0.5) * 1.5;
  vec2 uv0 = vUv + wob*uSS*px;
  vec4 A0 = gA(uv0), L0 = texture2D(tL, uv0); float ow0 = texture2D(tD, uv0).b;
  float id0 = floor(A0.a*255.0 + 0.5);
  float e = 0.0;
  for(int k=0;k<4;k++){
    vec2 o = k==0 ? vec2(1,0) : k==1 ? vec2(-1,0) : k==2 ? vec2(0,1) : vec2(0,-1);
    vec2 uv1 = uv0 + o*1.25*uSS*px;
    vec4 A1 = gA(uv1), L1 = texture2D(tL, uv1); float ow1 = texture2D(tD, uv1).b;
    float id1 = floor(A1.a*255.0 + 0.5);
    float de = step(0.5, abs(id1 - id0));
    float z0 = max(L0.g, 1e-3), z1 = max(L1.g, 1e-3);
    if(id0 < 0.5) z0 = 400.0; if(id1 < 0.5) z1 = 400.0;
    de = max(de, smoothstep(0.012, 0.035, abs(z1 - z0)/min(z0, z1)));
    de = max(de, 0.6*smoothstep(0.35, 0.75, length(L1.ba - L0.ba)*2.0));
    float wgt = (z1 < z0) ? ow1 : ow0;     // the nearer surface owns the line
    e = max(e, de * wgt);
  }
  // lines appear with their surface; soil horizons are pencilled in faintly from the start
  float ev0 = id0 > 0.5 ? uTime - texture2D(tR, uv0).b : 100.0;
  if(uRdT > -50.0) ev0 = min(ev0, uTime - (uRdT + uRdK*length(p - uRdC)) + 0.1);
  float fo0 = texture2D(tFoc, vec2((id0 + 0.5)/64.0, 0.5)).r;
  float lg = smoothstep(0.0, 0.12, ramp(ev0, -0.05, 0.3)*1.15 - vn(pa*0.035 + 2.0));
  if(id0 > 5.5 && id0 < 10.5) lg = max(lg, 0.4);
  e *= lg * (1.0 - fog*0.55) * mix(0.3, 1.0, fo0);
  vec3 lineCol = mix(alb*0.32, vec3(0.20, 0.14, 0.11), 0.55);
  float lc = cov(e * (0.62 + 0.38*vn(pa*0.11 + 4.0)), t*0.72);
  col *= mix(vec3(1.0), lineCol, lc*0.82);

  float lu = dot(col, vec3(0.299, 0.587, 0.114));
  col = clamp(mix(vec3(lu), col, 1.12), 0.0, 1.0);
  gl_FragColor = vec4(col, 1.0);
}`;
const COMP_FS = /* glsl */`
uniform sampler2D tV1, tV2, tTag, tInk, tCol; uniform vec4 uIris; uniform vec2 uLabOff; uniform float uSS, uLabS;
varying vec2 vUv;
float h21(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x), f.y); }
float tooth(vec2 p){
  float a = vn(p*0.68); vec2 q = mat2(0.94,-0.34,0.34,0.94)*p; float b = vn(q*vec2(0.11,0.85)); float c = vn(p*0.23+3.1);
  return clamp(0.48*a + 0.3*b + 0.22*c, 0.0, 1.0);
}
float cov(float pr, float t){ return smoothstep(t-0.17, t+0.17, pr); }
void main(){
  vec2 p = gl_FragCoord.xy / uSS;                         // output pixels, y up
  vec3 col = texture2D(tV1, vUv).rgb;
  if(uIris.w > 0.5){                                      // the magnifier: inside the ring, the other view
    vec2 c = vec2(uIris.x, ${H}.0 - uIris.y);
    float d = length(p - c);
    col = mix(texture2D(tV2, vUv).rgb, col, smoothstep(uIris.z - 0.8, uIris.z + 0.8, d));
  }
  vec2 pl = p*uLabS + uLabOff; float tl = tooth(pl);
  // coloured pencil (amber path), paper (tags, slips, halos), graphite (writing, lines)
  vec4 cc = texture2D(tCol, vUv);
  if(cc.a > 0.0) col *= mix(vec3(1.0), cc.rgb/max(cc.a, 1e-3), cc.a*(0.75 + 0.25*cov(0.85, tl)));
  float tag = texture2D(tTag, vUv).a, ink = texture2D(tInk, vUv).a;
  if(tag + ink > 0.0){
    vec3 tp = vec3(0.975, 0.95, 0.88) * (0.955 + 0.045*tl);
    col = mix(col, tp, tag);
    col *= mix(vec3(1.0), vec3(0.22, 0.17, 0.14), ink * (0.82 + 0.18*cov(0.8, tl*0.6)));
  }
  gl_FragColor = vec4(col, 1.0);
}`;
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
const qScene = new THREE.Scene(); qScene.add(quad);
const qCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const QVS = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const focData = new Float32Array(64 * 4), focTex = new THREE.DataTexture(focData, 64, 1, THREE.RGBAFormat, THREE.FloatType);
focTex.minFilter = focTex.magFilter = THREE.NearestFilter;
const postMat = new THREE.ShaderMaterial({
  vertexShader: QVS, fragmentShader: POST_FS,
  uniforms: { tA: { value: rtA.texture }, tL: { value: rtL.texture }, tD: { value: rtD.texture }, tR: { value: rtR.texture }, tFoc: { value: focTex },
    uRes: { value: new THREE.Vector2(IW, IH) }, uSS: { value: SS }, uTime: SHARED.uTime, uBoil: { value: 0 },
    uRdT: { value: -100 }, uRdC: { value: new THREE.Vector2() }, uRdK: { value: 0 } },
});
const compMat = new THREE.ShaderMaterial({
  vertexShader: QVS, fragmentShader: COMP_FS,
  uniforms: { tV1: { value: rtP1.texture }, tV2: { value: rtP2.texture }, tTag: { value: tagT }, tInk: { value: inkT }, tCol: { value: colT },
    uIris: { value: new THREE.Vector4() }, uLabOff: { value: new THREE.Vector2() }, uLabS: { value: 1 }, uSS: { value: SS } },
});
const downMat = new THREE.ShaderMaterial({
  vertexShader: QVS, uniforms: { tP: { value: rtC.texture }, uPx: { value: new THREE.Vector2(1 / IW, 1 / IH) } },
  fragmentShader: `uniform sampler2D tP; uniform vec2 uPx; varying vec2 vUv;
  void main(){ vec3 c = texture2D(tP, vUv).rgb*0.5 + 0.125*(texture2D(tP, vUv+vec2(uPx.x*1.5,0.)).rgb + texture2D(tP, vUv-vec2(uPx.x*1.5,0.)).rgb + texture2D(tP, vUv+vec2(0.,uPx.y*1.5)).rgb + texture2D(tP, vUv-vec2(0.,uPx.y*1.5)).rgb);
  gl_FragColor = vec4(c, 1.0); }`,
});

// ---------------------------------------------------------------- render
function pass(n, rt, clear) {
  SHARED.uPass.value = n;
  renderer.setRenderTarget(rt);
  renderer.setClearColor(new THREE.Color(clear[0], clear[1], clear[2]), clear[3]);
  renderer.clear(true, true, true);
  renderer.render(scene, camera);
}
function renderView(v, out) {
  setCamera(v);
  if (v.apply) v.apply();
  const hide = v.hide || [], dbgOnly = QS.get('only') ? QS.get('only').split(',').map(Number) : null;
  for (const o of scene.children) { const id = o.material.uniforms.uId.value; o.visible = !o.userData.off && !hide.includes(id) && !(v.only && !v.only.includes(id)) && !(dbgOnly && !dbgOnly.includes(id)); }
  focData.fill(1); for (const [k, f] of Object.entries(v.focus || {})) focData[+k * 4] = f;
  focTex.needsUpdate = true;
  const rd = v.redraw; postMat.uniforms.uRdT.value = rd ? rd.t : -100;
  if (rd) { postMat.uniforms.uRdC.value.set(rd.cx, H - rd.cy); postMat.uniforms.uRdK.value = rd.k; }
  pass(0, rtA, [0, 0, 0, 0]);
  pass(1, rtL, [1, 400, 0.5, 0.5]);
  pass(2, rtD, [Math.cos(0.64) * 0.5 + 0.5, Math.sin(0.64) * 0.5 + 0.5, 0, 0.6]);
  pass(3, rtR, [0, 0, -100, 0]);
  const dbg = QS.get('dbg');
  if (dbg) { quad.material = downMat; downMat.uniforms.tP.value = [rtA, rtL, rtD, rtR][+dbg].texture; renderer.setRenderTarget(out); renderer.render(qScene, qCam); downMat.uniforms.tP.value = rtC.texture; return; }
  quad.material = postMat; renderer.setRenderTarget(out); renderer.render(qScene, qCam);
}
function labelTooth(v) {                      // paper tooth for overlay marks: the page plane seen by the reference vs the current camera
  setCamera(v);
  const P0 = V(camera.position.x, camera.position.y, 0.3), P1 = P0.clone().add(V(1, 1, 0));
  const a0 = P0.clone().project(refCam), b0 = P0.clone().project(camera), a1 = P1.clone().project(refCam), b1 = P1.clone().project(camera);
  const sc = (a1.x - a0.x) / (b1.x - b0.x);
  compMat.uniforms.uLabS.value = sc;
  compMat.uniforms.uLabOff.value.set((a0.x * 0.5 + 0.5) * W - sc * (b0.x * 0.5 + 0.5) * W, (a0.y * 0.5 + 0.5) * H - sc * (b0.y * 0.5 + 0.5) * H);
}
function renderFilm(t) {
  const f = Math.round(t * FPS); BOIL = Math.floor(f / 2) % 3;
  postMat.uniforms.uBoil.value = BOIL;
  const tt = QS.get('all') ? 100 : t;
  SHARED.uTime.value = tt;
  SHARED.uWindT.value = Math.floor(t * 12) / 12;
  worldAt(t);
  const vs = views(t);
  renderView(vs.main, rtP1);
  if (vs.inset) renderView(vs.inset, rtP2);
  const ir = vs.iris;
  compMat.uniforms.uIris.value.set(ir ? ir.cx : 0, ir ? ir.cy : 0, ir ? ir.r : 0, ir && ir.inner && vs.inset ? 1 : 0);
  drawOverlay(tt, ir);
  labelTooth(ir && ir.inner && ir.r > 900 ? vs.inset : vs.main);
  quad.material = compMat; renderer.setRenderTarget(rtC); renderer.render(qScene, qCam);
  quad.material = downMat; downMat.uniforms.tP.value = rtC.texture; renderer.setRenderTarget(null); renderer.render(qScene, qCam);
  setCamera(vs.main);
}

// ---------------------------------------------------------------- page contract
window.DUR = TO - FROM;
window.render = (tl) => renderFilm(FROM + tl);
window.TEXTS = (tl) => { renderFilm(FROM + tl); return TXT.map(x => ({ id: x.id, text: x.text, x0: x.x0, y0: x.y0, x1: x.x1, y1: x.y1 })); };
window.SHOTS = SHOTS;
(async () => {
  try { await document.fonts.load(`40px ${FONT}`, 'ซอมบี้มีอยู่จริง'); } catch (e) { }
  GLY = await (await fetch('glyphs.json')).json();
  TXJ = await (await fetch('texts.json')).json();
  SUBS = TXJ.subs.map(([t0, t1, th], i) => ({ id: 's' + (i + 1), t0, t1, th }));
  buildLabels();
  // sound events for the mix (film time; pan from the screen x of what makes the sound)
  const panAt = (t, at) => { if (!at) return 0; const x = at(t)[0]; return clamp((x - W / 2) / (W / 2), -1, 1); };
  const EV = [];
  for (const e of EVX) EV.push({ t: +e.t.toFixed(3), type: e.type, d: +e.d.toFixed(3), pan: +panAt(e.t + e.d / 2, e.at).toFixed(3) });
  for (const [k, r] of Object.entries(REV)) for (let i = 0; i < 4; i++)
    EV.push({ t: +(r[0] + r[1] * i / 4).toFixed(3), type: 'color', d: +(r[1] / 4 + 0.45).toFixed(3), pan: +(-0.7 + 1.4 * (i + 0.5) / 4).toFixed(3), layer: k });
  EV.push({ t: TL.irisOut[0], type: 'line', d: 0.9, pan: 0.2 }, { t: TL.pop - 0.55, type: 'line', d: 0.45, pan: -0.3 }, { t: TL.pop, type: 'pop', d: 0.1, pan: -0.2 });
  EV.push({ t: TL.pop, type: 'color', d: 1.3, pan: 0.1 }, { t: TL.irisBack[0], type: 'line', d: 0.8, pan: 0 }, { t: TL.irisBack[1], type: 'pop', d: 0.1, pan: 0 });
  EV.push({ t: TL.infect, type: 'infect', d: 0.6, pan: -0.2 }, { t: TL.victim, type: 'infect', d: 0.6, pan: 0.2 });
  EV.push({ t: TL.bite, type: 'bite', d: 0.2, pan: 0 }, { t: TL.stalk[0], type: 'grow', d: TL.stalk[1] - TL.stalk[0], pan: -0.1 });
  for (const S of SPORES) EV.push({ t: +(S.t0 + 4).toFixed(3), type: 'spore', d: 0.05, pan: +clamp(S.dx, -1, 1).toFixed(3) });
  // the hyphae: one crackle per thread start, panned by where it starts in the section
  {
    const seen = new Set();
    const g = scene.children.find(o => o.material.uniforms.uId.value === 41).geometry, r = g.attributes.arev.array, p = g.attributes.position.array;
    for (let i = 0; i < r.length; i += 5 * 4) { const t = Math.round(r[i] * 10) / 10; if (seen.has(t) || t < 0) continue; seen.add(t); EV.push({ t, type: 'myc', d: 0.5, pan: +clamp((p[i * 3] - AX + 0.4) / 3.4, -1, 1).toFixed(3) }); }
  }
  for (const s of SUBS) EV.push({ t: s.t0, type: 'sub', t1: s.t1, th: s.th });
  for (const s of SHOTS) EV.push({ t: s[0], type: 'shot', id: s[1] });
  EV.sort((a, b) => a.t - b.t);
  window.FILMEV = EV;
  window.EV = EV.filter(e => e.t >= FROM - 2 && e.t < TO).map(e => ({ ...e, t: +(e.t - FROM).toFixed(4), ...(e.t1 != null ? { t1: +(e.t1 - FROM).toFixed(4) } : {}) }));
  renderFilm(FROM);
  window.READY = true;
})();
