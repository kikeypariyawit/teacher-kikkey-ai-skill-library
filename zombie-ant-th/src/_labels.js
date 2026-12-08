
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
  addTag({ id: 'noon', text: L.noon, at: () => [1560, 300], t0: TL.noonTag, t1: TL.bite + 0.7, size: 44, seed: 171, align: 'right' });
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
