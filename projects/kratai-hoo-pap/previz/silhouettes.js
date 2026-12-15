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

// Faces LEFT. fold 0..1 bends the FRONT ear forward at its middle joint. wrong = the visitor's hand (3 joints, too long).
export function rabbit(c, { fold = 0, wag = 0, wrong = false, arm = true, armTo = [0.05, -0.62] } = {}) {
  if (arm) cap(c, 0.010, 0.04, armTo[0], armTo[1], 0.050, 0.085);
  ell(c, 0.004, 0.058, 0.050, 0.040); ell(c, -0.042, 0.048, 0.028, 0.021);
  ell(c, -0.022, 0.026, 0.019, 0.012);
  if (wrong) {
    chain(c, -0.008, 0.082, 98, [[0.045, 0, 0.026, 0.022], [0.045, -9, 0.022, 0.018], [0.046, 12, 0.018, 0.007]]);
    chain(c, 0.024, 0.080, 80, [[0.045, 0, 0.026, 0.022], [0.045, 9, 0.022, 0.018], [0.046, -14, 0.018, 0.007]]);
  } else {
    chain(c, -0.008, 0.082, 100 + wag * 6, [[0.050, 0, 0.029, 0.027], [0.052, fold * 132, 0.027, 0.020]]);
    chain(c, 0.022, 0.080, 72 + wag * 4, [[0.050, 0, 0.029, 0.027], [0.048, 0, 0.027, 0.020]]);
  }
  hole(c, -0.020, 0.064, 0.0070, 0.0070);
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
const headRight = (c) => {                                    // man's profile facing RIGHT
  ell(c, 0, 0.215, 0.092, 0.110); ell(c, -0.018, 0.245, 0.100, 0.088);
  c.beginPath(); c.moveTo(0.078, 0.245); c.quadraticCurveTo(0.094, 0.225, 0.122, 0.200); c.quadraticCurveTo(0.112, 0.188, 0.094, 0.188);
  c.lineTo(0.101, 0.172); c.lineTo(0.091, 0.162); c.lineTo(0.098, 0.150); c.quadraticCurveTo(0.094, 0.112, 0.055, 0.108); c.lineTo(0, 0.16); c.closePath(); c.fill();
  cap(c, -0.012, 0.13, -0.02, 0.02, 0.105, 0.12);
  ell(c, -0.030, 0.262, 0.098, 0.076); ell(c, 0.020, 0.300, 0.066, 0.034, -0.25);   // soft short hair: never spikes, they read as horns
};
const torso = (c, w = 0.23) => { c.beginPath(); c.moveTo(-0.06, 0.06); c.quadraticCurveTo(-w, 0.03, -w - 0.01, -0.12); c.lineTo(-w, -0.75); c.lineTo(w, -0.75); c.lineTo(w + 0.01, -0.12); c.quadraticCurveTo(w, 0.03, 0.06, 0.06); c.closePath(); c.fill(); };
export function dadShh(c, { k = 1 } = {}) {                   // k 0..1: hand rises to the lips
  headRight(c); torso(c, 0.2);
  const y = mix(-0.22, 0, k);
  cap(c, 0.20, -0.24, 0.190, 0.045 + y, 0.085, 0.058); ell(c, 0.178, 0.076 + y, 0.044, 0.038); cap(c, 0.150, 0.090 + y, 0.139, 0.232 + y, 0.027, 0.021);
}
export function dadPoint(c, { k = 1 } = {}) {
  headRight(c); torso(c, 0.2);
  const a = rad(mix(-80, 4, k)), ux = Math.cos(a), uy = Math.sin(a), ox = 0.15, oy = -0.03;
  cap(c, ox, oy, ox + ux * 0.42, oy + uy * 0.42, 0.095, 0.055); ell(c, ox + ux * 0.46, oy + uy * 0.46, 0.042, 0.034, a);
  cap(c, ox + ux * 0.48, oy + uy * 0.48 + 0.012, ox + ux * 0.585, oy + uy * 0.585 + 0.014, 0.024, 0.018);
}
export function dadGuard(c, { k = 1 } = {}) {                 // seen from behind, arms out
  ell(c, 0, 0.215, 0.088, 0.116); for (const s of [-1, 1]) { ell(c, s * 0.092, 0.205, 0.014, 0.026); }
  ell(c, 0, 0.268, 0.096, 0.078);
  cap(c, 0, 0.12, 0, 0.02, 0.11, 0.13); torso(c, 0.2);
  for (const s of [-1, 1]) {
    const a = mix(-75, 14, k);
    c.save(); c.scale(s, 1); c.translate(0.17, -0.02); c.rotate(rad(a));
    cap(c, 0, 0, 0.30, 0, 0.10, 0.075); cap(c, 0.30, 0, 0.54, 0.02, 0.075, 0.05); ell(c, 0.58, 0.022, 0.044, 0.036);
    for (let i = 0; i < 4; i++) chain(c, 0.60, 0.045 - i * 0.016, 24 - i * 16, [[0.075, 0, 0.021, 0.015]]);
    chain(c, 0.57, 0.045, 75, [[0.06, 0, 0.022, 0.015]]); c.restore();
  }
}
// The visitor. u = 0: reads as a coat rack with a hat and a long coat. u = 1: a thin figure with a hat.
export function visitor(c, { u = 0, hat = 0, reach = 0, sway = 0 } = {}) {
  const leg = 0.075 * u;
  if (u < 0.6) { c.save(); c.globalAlpha *= 1 - u / 0.6; for (const a of [-1, 0, 1]) cap(c, 0, 0.16, a * 0.17, 0.01, 0.026, 0.022); c.restore(); }
  cap(c, leg * 0.5, 0.85, leg, 0.0, mix(0.034, 0.075, u), mix(0.034, 0.045, u)); cap(c, -leg * 0.5, 0.85, -leg, 0.0, mix(0.034, 0.075, u), mix(0.034, 0.045, u));
  const sh = mix(0.135, 0.21, u), top = mix(1.50, 1.47, u);
  c.beginPath(); c.moveTo(-0.02, top); c.quadraticCurveTo(-sh * 0.8, top - 0.02, -sh, top - 0.13); c.lineTo(-sh * 0.92 + sway, 0.62); c.lineTo(sh * 0.80 + sway, 0.66); c.lineTo(sh, top - 0.12); c.quadraticCurveTo(sh * 0.8, top - 0.02, 0.02, top); c.closePath(); c.fill();
  cap(c, 0, 1.5, 0, 1.66, 0.034);
  if (u > 0) ell(c, 0, 1.585 + 0.03 * u, 0.066 * u, 0.105 * u);
  c.save(); c.translate(0, mix(1.635, 1.70, u)); c.rotate(rad(hat * 15)); c.scale(1 - 0.35 * Math.sin(Math.abs(hat) * Math.PI), 1);
  ell(c, 0, 0, 0.175, 0.024); c.beginPath(); c.moveTo(-0.095, 0); c.lineTo(-0.082, 0.125); c.quadraticCurveTo(0, 0.155, 0.082, 0.125); c.lineTo(0.095, 0); c.closePath(); c.fill(); c.restore();
  if (u > 0.02) for (const s of [-1, 1]) {
    const k = Math.min(1, u * 1.3), a = s < 0 ? mix(-84, 2, reach) : -78;
    c.save(); c.scale(s, 1); c.translate(sh * 0.9, top - 0.10); c.rotate(rad(a));
    cap(c, 0, 0, 0.42 * k, 0, 0.062, 0.042); cap(c, 0.42 * k, 0, 0.86 * k, -0.02, 0.042, 0.030);
    if (k > 0.3) for (let i = 0; i < 5; i++) chain(c, 0.86 * k, -0.02 + (2 - i) * 0.011, 26 - i * 13, [[0.07 * k, 0, 0.016, 0.013], [0.07 * k, -10, 0.013, 0.011], [0.08 * k, 14, 0.011, 0.004]]);
    c.restore();
  }
}
