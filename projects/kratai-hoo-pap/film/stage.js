import * as THREE from 'three';
import * as S from './silhouettes.js';
const TL = await (await fetch('./.work/timeline.json')).json();
await Promise.all([document.fonts.load('600 40px Trirong', 'กระต่าย'), document.fonts.load('40px Chonburi', 'กระต่าย')]);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a)), ss = (x) => x * x * (3 - 2 * x), E = (t, a, b) => ss(seg(t, a, b));
const LOOP = 62.4, BLOW = 51, ON = 58;

/* ---------- fixed geometry (metres): the wall is the plane z = 0 ---------- */
const FLAME = new THREE.Vector3(0.15, 0.52, 2.2), D = FLAME.z, WALL = { x0: -2.2, h: 3.5 };
/* A caster at distance d from the flame throws a shadow scaled by D/d around the flame axis. */
const proj = (x, y, d) => { const s = D / d; return { x: FLAME.x + (x - FLAME.x) * s, y: FLAME.y + (y - FLAME.y) * s, s }; };

const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,alpha:false});
const Wd=innerWidth,Ht=innerHeight;
renderer.setSize(Wd,Ht);
const output=document.createElement("canvas");output.width=Wd;output.height=Ht;document.body.append(output);
const g=output.getContext("2d",{alpha:false,willReadFrequently:true});
const scene=new THREE.Scene();scene.background=new THREE.Color();const camera=new THREE.PerspectiveCamera(41,9/16,.05,60);
const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d',{willReadFrequently:true}), w, h); return c; };
const tex = (c, px = true) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (px) { t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; } return t; };
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); scene.add(m); return m; };
import {makeSet,makeCast,finish} from "./art.js";
const kit={cv,tex,rnd,scene,add,FLAME};
const {wax,room,portrait}=makeSet(kit);
const {girl,poseGirl,body,close,palms}=makeCast(kit);
/* ---------- the wall-shadow layer ---------- */
const K = 280, SH = cv(4.4 * K, WALL.h * K, () => {}), sc = SH.getContext('2d',{willReadFrequently:true}), shTex = tex(SH, false), INK = '#050304';
const shMesh = add(new THREE.PlaneGeometry(4.4, WALL.h), new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false, toneMapped: false }), 0, WALL.h / 2, .012);
const TMP = cv(SH.width, SH.height, () => {}), tc = TMP.getContext('2d',{willReadFrequently:true});
/* each silhouette is drawn solid, then laid on the wall once: overlapping parts never stack */
const wallDraw = (fn, { x, y, s, a = .88, blur = 2, flip = 1 }) => { if (a <= 0.01) return;
  tc.setTransform(1, 0, 0, 1, 0, 0); tc.clearRect(0, 0, TMP.width, TMP.height); tc.fillStyle = INK; tc.translate((x - WALL.x0) * K, (WALL.h - y) * K); tc.scale(s * K * flip, -s * K); fn(tc);
  sc.save(); sc.globalAlpha = a; sc.filter = `blur(${blur}px)`; sc.drawImage(TMP, 0, 0); sc.restore(); };
const visitorAt = (x, d, o, a) => { const p = proj(x, 0, d); wallDraw((c) => S.visitor(c, o), { ...p, a, blur: 1.5 + (p.s - 1) * 1.8 }); };

/* ---------- light ---------- */
const flameTex = tex(cv(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,232,190,1)'); g.addColorStop(.12, 'rgba(255,180,90,.75)'); g.addColorStop(.42, 'rgba(255,120,40,.14)'); g.addColorStop(1, 'rgba(255,90,10,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); }), false);
const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex, blending: THREE.AdditiveBlending, depthWrite: false })); scene.add(glow);
const tip = new THREE.Mesh(new THREE.SphereGeometry(.017, 10, 10), new THREE.MeshBasicMaterial({ color: '#ffe9bd', toneMapped: false })); scene.add(tip);
const ember = new THREE.Mesh(new THREE.SphereGeometry(.006, 8, 8), new THREE.MeshBasicMaterial({ color: '#ff3a12', toneMapped: false })); ember.position.set(.15, .486, 2.2); scene.add(ember);
const cl = new THREE.PointLight('#ffb27a', 1, 0, 1.75), el = new THREE.PointLight('#ff4a26', 0, 2.3, 1.1), amb = new THREE.HemisphereLight('#4a6a86', '#0d1014', 1), tube = new THREE.DirectionalLight('#cfe4e6', 0); tube.position.set(0, 4, 3); el.position.set(.12, .62, 2.32); scene.add(cl, el, amb, tube);
const W = Math.PI * 2 / 63, flick = (t) => 1 + .06 * Math.sin(t * W * 113) + .045 * Math.sin(t * W * 179 + 1) + .035 * Math.sin(t * W * 291 + 2);   // whole cycles over 63 s: loops cleanly

/* ---------- camera keys ---------- */
const CAM = {
  S01: [[0, [0, 2.30, 7.4], [0, 1.50, 0]], [5, [0, 2.22, 6.9], [0, 1.50, 0]]],
  S02: [[5, [-.15, 2.15, 6.5], [0, 1.52, 0]], [10, [.18, 2.05, 6.45], [.09, 1.50, 0]]],
  S03: [[10, [.1, 2.0, 6.45], [.1, 1.50, 0]], [13, [.1, 1.95, 5.98], [.14, 1.52, 0]]],
  S04: [[13, [-.78, 2.05, 2.5], [-1.1, 1.82, 0]], [18.5, [-1.02, 1.95, .99], [-1.04, 1.826, 0]]],
  S05: [[18.5, [-.22, 1.75, 5.2], [.21, 1.36, 0]], [22.5, [-.18, 1.70, 4.85], [.26, 1.38, 0]]],
  S06: [[22.5, [.10, 1.02, 4.75], [.0, 1.00, 1.4]], [28.3, [.10, 1.02, 4.40], [.035, 1.00, 1.4]]],
  S07: [[28.3, [.10, 1.02, 4.40], [.035, 1.00, 1.4]], [35.3, [.14, 1.16, 4.22], [.05, 1.073, 1.0]]],
  S08: [[35.3, [.30, 1.75, 3.6], [.40, 1.55, 0]], [37.4, [.75, 1.75, 3.9], [.92, 1.30, 0]], [39.6, [-1.65, 4.25, 5.0], [.62, .76, .3]], [42, [-1.55, 4.0, 4.5], [.72, .92, .1]]],
  S09: [[42, [.12, 1.75, 6.4], [.12, 1.42, 0]], [49.5, [.08, 1.72, 5.65], [.10, 1.59, 0]]],
  S10: [[49.5, [.15, .80, 3.35], [.15, .56, 2.2]], [51, [.15, .76, 3.10], [.15, .55, 2.2]]],
  S11: [[51, [.10, 1.00, 4.35], [.02, .92, 1.5]], [58, [.08, 1.00, 4.10], [.02, .94, 1.5]]],
  S12: [[58, [.1, 2.2, 7.0], [.12, 1.42, 0]], [LOOP, [.38, 1.9, 5.3], [.48, 1.18, 0]]],
  LOOP: [[LOOP, [0, 2.30, 7.4], [0, 1.50, 0]], [63, [0, 2.30, 7.4], [0, 1.50, 0]]]
};
const shotAt = (t) => t >= LOOP ? 'LOOP' : TL.shots.find((s) => t >= s.t0 && t < s.t1).id;
const pulse = (t, a, up, hold, dn) => E(t, a, a + up) * (1 - E(t, a + up + hold, a + up + hold + dn));

window.DUR = TL.dur;
window.render = (t) => {
  t = t>=LOOP ? 0 : Math.max(t,0); const id = shotAt(t), loop = id === 'LOOP', light = t >= ON && !loop, dark = t >= BLOW && t < ON, lit = !light && !dark, f = flick(t), st = (v) => Math.floor(v * 8) / 8;
  const ks = CAM[id]; let i = 0; while (i < ks.length - 2 && t > ks[i + 1][0]) i++; const k = ss(seg(t, ks[i][0], ks[i + 1][0]));
  camera.position.set(...ks[i][1].map((v, j) => lerp(v, ks[i + 1][1][j], k))); camera.lookAt(...ks[i][2].map((v, j) => lerp(v, ks[i + 1][2][j], k)));
  /* flame: dips, then cowers when it comes near */
  let lv = lit ? 1 : 0; lv *= 1 - .86 * Math.exp(-(((t - 10.2) / .26) ** 2)); if (t > 28 && t < 35.3) lv *= .86;
  if (t > 42 && t < BLOW) lv *= 1 - .30 * E(t, 43, 47) - .25 * Math.exp(-(((t - 47.5) / .18) ** 2)) - .30 * Math.exp(-(((t - 48.9) / .2) ** 2)) - .2 * E(t, 50.2, 50.95);
  const lean = t > 42 && t < BLOW ? -.03 * E(t, 43, 48) - .02 * Math.sin(t * 13) * E(t, 46, 49) : 0, jx = .010 * Math.sin(t * W * 91) + lean, L = lv * f;
  const near = t > 42 && t < 49.5 ? E(t, 43, 47) : 0;
  cl.position.set(FLAME.x + jx, FLAME.y + .12, FLAME.z + .05); cl.intensity = L * lerp(7.2, 14, near);
  glow.visible = tip.visible = lv > .01; glow.position.set(FLAME.x + jx * .5, FLAME.y + .01, FLAME.z); glow.scale.setScalar(.50 * L + .001); tip.position.set(FLAME.x + jx * .5, FLAME.y - .012 + .012 * lv, FLAME.z); tip.scale.set(.9, 2.2 * lv + .2, .9);
  /* someone breathes on the wick: the ember brightens */
  const p1 = pulse(t, 52.8, .32, .23, .48), p2 = pulse(t, 54.6, .30, .37, .44), p3 = pulse(t,57.35,.025,.235,.16), em = Math.max(p1, p2);
  ember.visible = dark; ember.scale.setScalar(.8 + em * 1.6); el.intensity = dark ? em * 2.3 : 0; close.visible = !!p3; close.material.color.setScalar(p3);
  if (p3) { const dir = new THREE.Vector3(); camera.getWorldDirection(dir); const z = .9 - .16 * seg(t, 57.35, 57.8), h = 2 * z * Math.tan(THREE.MathUtils.degToRad(20.5)); close.position.copy(camera.position).addScaledVector(dir, .9); close.quaternion.copy(camera.quaternion); close.scale.setScalar(2 * .9 * Math.tan(THREE.MathUtils.degToRad(20.5)) * 9 / 16 * (.9 / z)); }
  const tubeOn = light ? (t < ON + .10 ? 1 : t < ON + .28 ? .05 : t < ON + .36 ? .8 : t < ON + .62 ? .05 : 1) : 0;
  tube.intensity = 1.15 * tubeOn; amb.intensity = light ? .10 + .95 * tubeOn : dark ? .010 : .34; amb.color.set(light ? '#bcd6d4' : '#4a6a86'); wax.material.emissiveIntensity = lit ? .5 * lv : 0; 
  scene.background.set(light ? '#0c1112' : '#050506');
  /* the girl */
  let pose = 'play'; if (t >= 8.6) pose = 'back'; if (id === 'S06') pose = t > 27.4 ? 'blow' : 'soft'; if (id === 'S07') pose = t > 33.6 ? 'fear' : t >= 32.6 ? 'stare' : 'blow'; if (t >= 35.3) pose = 'back'; if (t >= 43) pose = 'stare'; if (t >= 46) pose = 'fear'; if (dark) pose = 'fear'; if (loop) pose = 'play';
  const cu = id === 'S06' || id === 'S07' || id === 'S11'; poseGirl(pose,t,em,L); girl.visible = !p3 && !light && id !== 'S10'; girl.position.set(cu ? -.15 : id==="S05"?-.4 : id==="S09" ? -.52+.14*E(t,45,47) : -.62, 0, cu ? 1.72 : 1.74); girl.lookAt(camera.position.x, 0, camera.position.z);
  palms.visible = id === 'S10'; palms.position.set(.15, .50, 2.27); palms.rotation.z = .02 * Math.sin(t * 31);
  body.visible = dark && p2 > 0; body.position.set(.10, -.205, 1.36); body.material.color.setScalar(p2);
  /* shadows */
  sc.setTransform(1, 0, 0, 1, 0, 0); sc.clearRect(0, 0, SH.width, SH.height);
  const B = (a, b, r = .12) => E(t, a, a + r) * (1 - E(t, b, b + r)), hx = jx * 1.6, A = .93 * clamp(lv * 1.25);
  if (lit) {
    /* 1. it stands on the wall from frame 0 */
    let u = 0, d = 1.98, x = .848, hat = 0, reach = 0, bow = 0;
    if (t >= 41) hat = -E(t, 41.0, 41.44);
    if (t >= 42 && !loop) { const step = [43, 44.6, 46, 47.2].reduce((n, q) => n + E(t, q, q + .45), 0) / 4; u = E(t, 42.2, 43.2); d = lerp(1.98, 1.17, step); x = lerp(.848, .34, step); reach = .72 * E(t, 43.25, 46.05) + .28 * E(t, 48.2, 49.4); bow = .87 * E(t, 48.2, 49.5); }
    if (loop) hat = 0;
    if (id !== 'S10') {
       const p=proj(x,0,d);
       wallDraw(c=>S.visitor(c,{u,hat,reach,bow,sway:.012*Math.sin(t*W*13)}),{...p,x:p.x+jx*.55,a:id==="S09"?.94:A*.96,blur:1.2+(p.s-1)*1.6});
    }
    /* 2. its arm, from the hand back to the coat: faint at first, plain once the ear has opened */
    const show = E(t, 33.5, 35.6), bx = .42, by = 1.52;
    const arm = (hx0, hy0, a) => { if (a <= .01) return; const X = (v) => (v - WALL.x0) * K, Y = (v) => (WALL.h - v) * K; sc.save(); sc.globalAlpha = a * lerp(.34, .85, show); sc.filter = `blur(${lerp(5, 2.5, show)}px)`; sc.strokeStyle = INK; sc.lineWidth = lerp(15, 19, show); sc.lineCap = 'round'; sc.beginPath(); sc.moveTo(X(hx0), Y(hy0)); sc.quadraticCurveTo(X(lerp(hx0, .95, .55)), Y(hy0 - .29), X(.93), Y(1.40)); sc.stroke(); sc.restore(); };
    const first = loop ? 0 : E(t, 1.25, 1.5) * (1 - E(t, 5.5, 5.7));
    if (first > 0) { const px = lerp(.71, bx, first); arm(px + hx + .04, by + .10, first * A); wallDraw((c) => S.rabbit(c, { wrong: true, arm: false, wag: Math.sin(st(t) * 7) * .6 }), { x: px + hx, y: by, s: 3.1, a: A * first }); }
    const b2 = B(6.0, 7.39), d2 = B(7.4, 10.05, .11); arm(bx + hx + .075, by + .12, Math.max(b2, d2) * A);
    wallDraw((c) => S.bird(c, { flap: Math.sin(st(t) * 9), wrong: true, arm: false }), { x: bx + .04 + hx, y: by + .06, s: 2.5, a: A * b2 });
    wallDraw((c) => S.dog(c, { jaw: Math.max(0, Math.sin((t - 7.55) * 7)), wrong: true, arm: false }), { x: bx + .02 + hx, y: by, s: 2.9, a: A * d2 });
    /* 3. the folded ear, and the moment it opens */
    if (t >= 10.35 && t < 42.4) {
      const r = E(t, 10.35, 10.75) * (1 - E(t, 41.6, 42.3)); const fold = t < 28 ? E(t, 11.0, 11.35) : 1 - .48 * E(t, 29.4, 29.75) - .52 * E(t, 30.7, 31.1), grow = E(t, 32.0, 33.4)*.875;
      const nod = t < 28 ? Math.max(0, Math.sin(seg(t, 20.3, 20.8) * Math.PI)) + Math.max(0, Math.sin(seg(t, 21.1, 21.6) * Math.PI)) + .9 * E(t, 24.6, 25.1) * (1 - E(t, 27.6, 28.2)) : 0;
      const cuS = cu || t >= 35.3, px = lerp(bx, .40, +cuS), py = cuS ? 1.44 : by-(id==='S05'?.12*nod:0); arm(px + hx + .04, py + .10, r * A);
      wallDraw((c) => S.rabbit(c, { wrong: true, arm: false, fold, grow, nod, wag: t < 27 ? Math.sin(st(t) * 4) * .3 : 0 }), { x: px + hx, y: py, s: cuS?3.04:3.3, a: A * r, blur: 1.6 });
    }
    /* 4. the girl's own hands */
    const gr = loop ? 1 : 1 - E(t, 5.35, 5.5), gx = -.40, gy = 1.46;
    wallDraw((c) => S.rabbit(c, { wag: Math.sin(st(loop ? t - 63 : t) * 6) * .5 }), { x: gx + hx, y: gy, s: 3.0, a: A * gr, flip: -1 });
    wallDraw((c) => S.bird(c, { flap: Math.sin(st(t) * 9 + .6) * (1 - E(t, 7.4, 7.7)) }), { x: gx + hx, y: lerp(gy + .08, .7, E(t, 8.5, 9.0)), s: 2.5, a: A * B(5.5, 8.6, .3) });
  }
  if (light) { const sh = .86 * tubeOn; wallDraw((c) => S.visitor(c, { u: 1, hat: -.9, holding:true }), { x: .95, y: 0, s: 1.12, a: sh, blur: 2.5 }); wallDraw((c) => S.girlShade(c, { hand: E(t, 60.6, 61.1) }), { x: .41, y: 0, s: 1.08, a: sh, blur: 2.2 });
    wallDraw(c=>{c.strokeStyle=INK;c.lineWidth=.034;c.lineCap='round';c.beginPath();c.moveTo(.68,.604);c.lineTo(.668,.571);c.stroke()}, {x:0,y:0,s:1,a:sh,blur:2}); }
  shTex.needsUpdate = true;
  finish({g,scene,camera,renderer,t,id,TL,light,dark,lit,L,em,p3,ember,tip,cl,amb,tube,tubeOn,glow,el,wax,room,portrait,jx,lv});
  window.hasBody=body.visible || close.visible;
  if(window.hasBody && !dark) throw Error("Body exposed");
};
window.render(0); window.READY=true;
