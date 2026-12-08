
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
