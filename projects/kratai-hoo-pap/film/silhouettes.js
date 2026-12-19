// Story-critical wall shadows. Units: metres of the (virtual) caster, y up, origin at wrist / neck / floor.
// Every function only fills; the caller sets transform, alpha and blur.
const TAU = Math.PI * 2, rad = (d) => d * Math.PI / 180;
export const mix = (a, b, t) => a + (b - a) * t;
const ell = (c, x, y, rx, ry, r = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, r, 0, TAU); c.fill(); };
const cap = (c, x0, y0, x1, y1, w0, w1 = w0) => {            // tapered capsule
  const a = Math.atan2(y1 - y0, x1 - x0), n = a + Math.PI / 2;
  c.beginPath();
  c.arc(x0, y0, w0 / 2, n, n + Math.PI); c.arc(x1, y1, w1 / 2, n + Math.PI, n + TAU); c.closePath(); c.fill();
};
const chain = (c, x, y, deg, segs) => {                       // segs: [len, bendDeg, w0, w1]
  let a = deg;
  for (const [len, bend, w0, w1] of segs) {
    a += bend; const nx = x + Math.cos(rad(a)) * len, ny = y + Math.sin(rad(a)) * len;
    cap(c, x, y, nx, ny, w0, w1); x = nx; y = ny;
  }
};
const hole = (c, x, y, rx, ry) => { c.save(); c.globalCompositeOperation = 'destination-out'; c.globalAlpha = 1; ell(c, x, y, rx, ry); c.restore(); };

// Faces LEFT. fold 0..1 bends the FRONT ear at its middle joint. wrong = the visitor's hand (extra joint).
// grow 0..1 = after unfolding, the finger keeps getting longer and finds one more joint.
export function rabbit(c, { fold = 0, wag = 0, nod = 0, grow = 0, wrong = false, arm = true, armTo = [0.05, -0.62] } = {}) {
  if (arm) cap(c, 0.010, 0.04, armTo[0], armTo[1], 0.050, 0.085);
  c.save(); c.translate(0.02, 0.03); c.rotate(rad(nod * 26)); c.translate(-0.02, -0.03);
  ell(c, 0.004, 0.058, 0.050, 0.040); ell(c, -0.042, 0.048, 0.028, 0.021); ell(c, -0.022, 0.026, 0.019, 0.012);
  if (wrong) {
    const tail = 1 - 0.8 * fold;
    chain(c, -0.008, 0.082, 100 + wag * 5, [[0.050, 0, 0.029, 0.026], [0.050, fold * 132 - 6 * (1 - fold), 0.026, 0.021], [0.046 * tail * (1 + grow * 1.3), 10 - grow * 26, 0.021, 0.015 - 0.006 * (1 - grow)], ...(grow > 0 ? [[0.085 * grow, 34 * grow, 0.015, 0.005]] : [])]);
    chain(c, 0.024, 0.080, 76 + wag * 4, [[0.048, 0, 0.028, 0.024], [0.045, 7, 0.024, 0.019], [0.046 * (1 + grow * 0.8), -13, 0.019, 0.007]]);
  } else {
    chain(c, -0.008, 0.082, 100 + wag * 6, [[0.050, 0, 0.029, 0.027], [0.052, fold * 132, 0.027, 0.020]]);
    chain(c, 0.022, 0.080, 72 + wag * 4, [[0.050, 0, 0.029, 0.027], [0.048, 0, 0.027, 0.020]]);
  }
  hole(c, -0.020, 0.064, 0.0070, 0.0070); c.restore();
}
export function bird(c, { flap = 0, wrong = false, arm = true } = {}) {
  if (arm) { cap(c, -0.01, 0.03, -0.07, -0.72, 0.045, 0.075); cap(c, 0.01, 0.03, 0.07, -0.72, 0.045, 0.075); }
  ell(c, 0, 0.045, 0.030, 0.034); chain(c, 0.0, 0.07, 100, [[0.028, 0, 0.022, 0.018], [0.018, 55, 0.016, 0.006]]);
  for (const s of [-1, 1]) {
    const lift = mix(8, 42, (flap + 1) / 2);
    c.save(); c.scale(s, 1); c.translate(0.02, 0.05); c.rotate(rad(lift));
    ell(c, 0.035, 0.0, 0.042, 0.026);
    for (let i = 0; i < 4; i++) chain(c, 0.062, 0.014 - i * 0.011, 14 - i * 15, [[0.045, 0, 0.017, 0.015], [wrong ? 0.065 : 0.036, -8, 0.015, 0.007]]);
    c.restore();
  }
}
export function dog(c, { jaw = 0, wrong = false, arm = true } = {}) {   // faces LEFT, thumb = ear, little finger = jaw
  if (arm) cap(c, 0.055, 0.07, 0.10, -0.62, 0.062, 0.085);
  c.beginPath(); c.moveTo(0.085, 0.045); c.quadraticCurveTo(0.09, 0.12, 0.03, 0.125); c.lineTo(-0.02, 0.108);
  c.quadraticCurveTo(-0.07, 0.10, wrong ? -0.135 : -0.105, 0.085); c.quadraticCurveTo(wrong ? -0.145 : -0.115, 0.07, -0.10, 0.066);
  c.lineTo(-0.01, 0.062); c.lineTo(0.0, 0.045); c.closePath(); c.fill();
  chain(c, 0.010, 0.050, 180 + jaw * 24, [[0.05, 0, 0.024, 0.021], [0.045, 0, 0.021, 0.015]]);
  chain(c, 0.022, 0.112, 78, [[0.034, 0, 0.026, 0.022], [0.026, 14, 0.022, 0.012]]);
  hole(c, -0.008, 0.094, 0.0055, 0.0055);
}
// The visitor. u = 0: reads as a coat rack with a hat and a long coat. u = 1: a thin figure with a hat.
export function visitor(c, { u = 0, hat = 0, reach = 0, sway = 0, bow = 0, holding = false } = {}) {
  const leg = 0.075 * u;
  if (u < 0.6) { c.save(); c.globalAlpha *= 1 - u / 0.6; for (const a of [-1, 0, 1]) cap(c, 0, 0.16, a * 0.17, 0.01, 0.026, 0.022); c.restore(); }
  cap(c, leg * 0.5, 0.85, leg, 0.0, mix(0.034, 0.075, u), mix(0.034, 0.045, u)); cap(c, -leg * 0.5, 0.85, -leg, 0.0, mix(0.034, 0.075, u), mix(0.034, 0.045, u));
  c.save(); c.translate(0, 0.80); c.rotate(rad(bow * 48)); c.translate(0, -0.80);
  const sh = mix(0.135, 0.21, u), top = mix(1.50, 1.47, u);
  c.beginPath(); c.moveTo(-0.02, top); c.quadraticCurveTo(-sh * 0.8, top - 0.02, -sh, top - 0.13); c.lineTo(-sh * 0.92 + sway, 0.62); c.lineTo(sh * 0.80 + sway, 0.66); c.lineTo(sh, top - 0.12); c.quadraticCurveTo(sh * 0.8, top - 0.02, 0.02, top); c.closePath(); c.fill();
  c.save(); c.translate(0, 1.46); c.rotate(rad(-bow * 34)); c.translate(0, -1.46);      // the head stays level while the back bends
  cap(c, 0, 1.44, 0, 1.66, mix(0.034, 0.062, u));
  if (u > 0) ell(c, 0, 1.585 + 0.03 * u, 0.066 * u, 0.105 * u);
  c.save(); c.translate(0, mix(1.635, 1.70, u)); c.rotate(rad(hat * 15)); c.scale(1 - 0.35 * Math.sin(Math.abs(hat) * Math.PI), 1);
  ell(c, 0, 0, 0.175, 0.024); c.beginPath(); c.moveTo(-0.095, 0); c.lineTo(-0.082, 0.125); c.quadraticCurveTo(0, 0.155, 0.082, 0.125); c.lineTo(0.095, 0); c.closePath(); c.fill(); c.restore(); c.restore();
  if (u > 0.02) for (const s of [-1, 1]) {
    if(holding && s<0){
      cap(c,-.162,1.354,-.162,1.04,.071,.043)
      cap(c,-.162,1.04,-.257,.538,.042,.029)
      ell(c,-.255,.519,.029,.038)
      continue
    }
    const k = Math.min(1, u * 1.3), a = s < 0 ? mix(-84, 2, reach) : -78;
    c.save(); c.scale(s, 1); c.translate(sh * 0.9, top - 0.10); c.rotate(rad(a));
    cap(c, 0, 0, 0.42 * k, 0, 0.062, 0.042); cap(c, 0.42 * k, 0, 0.86 * k, -0.02, 0.042, 0.030);
    if (k > 0.3) for (let i = 0; i < 5; i++) chain(c, 0.86 * k, -0.02 + (2 - i) * 0.011, 26 - i * 13, [[0.07 * k, 0, 0.016, 0.013], [0.07 * k, -10, 0.013, 0.011], [0.08 * k, 14, 0.011, 0.004]]);
    c.restore();
  }
  c.restore();
}
// The girl after the light comes back: a shadow with nobody in front of it. hand 0..1 raises the rabbit.
export function girlShade(c, { hand = 0 } = {}) {
  cap(c, -0.05, 0.36, -0.052, 0.02, 0.062, 0.045); cap(c, 0.05, 0.36, 0.052, 0.02, 0.062, 0.045);
  c.beginPath(); c.moveTo(-0.07, 0.80); c.quadraticCurveTo(-0.13, 0.60, -0.19, 0.32); c.lineTo(0.19, 0.32); c.quadraticCurveTo(0.13, 0.60, 0.07, 0.80); c.closePath(); c.fill();
  cap(c, 0, 0.78, 0, 0.88, 0.06); ell(c, 0, 0.965, 0.098, 0.115);
  c.beginPath(); c.moveTo(-0.112, 0.99); c.quadraticCurveTo(-0.135, 0.82, -0.115, 0.70); c.lineTo(0.115, 0.70); c.quadraticCurveTo(0.135, 0.82, 0.112, 0.99); c.closePath(); c.fill();
  cap(c, 0.08, 0.75, 0.25, 0.56, 0.05, 0.034);
  const a = rad(mix(-100, -212, hand)), ex = -0.08 + Math.cos(a) * 0.17, ey = 0.75 + Math.sin(a) * 0.17;
  cap(c, -0.08, 0.75, ex, ey, 0.05, 0.042); const hy = mix(ey - 0.15, ey + 0.13, hand); cap(c, ex, ey, ex - 0.03, hy, 0.042, 0.034);
  if (hand > 0.3) { c.save(); c.translate(ex - 0.03, hy - 0.02); c.scale(Math.min(1.35,(hand-.3)*2), Math.min(1.35,(hand-.3)*2)); rabbit(c, { arm: false }); c.restore(); }
}
