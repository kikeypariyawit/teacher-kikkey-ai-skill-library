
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
