#!/usr/bin/env node
/**
 * Pre-render check against YouTube's "inauthentic content" (template/repetitive) rule and retention basics.
 *   node tools/check-episode.mjs <episodeId> [--lang th]
 * Exit code 1 when a FAIL is found.
 */
import fs from 'node:fs';
import path from 'node:path';
import {ROOT, args, readEp, times, tr} from './common.mjs';

const a = args();
const id = a._[0];
const lang = a.lang ?? 'th';
if (!id) {
  console.error('usage: node tools/check-episode.mjs <episodeId> [--lang th|en]');
  process.exit(1);
}
const ep = readEp(id);
const T = times(ep, lang);
const total = T.reduce((s, x) => s + x.dur, 0);
const res = [];
const add = (level, msg) => res.push({level, msg});
const NUMERIC = new Set(['receipt', 'flow', 'bars', 'line', 'number']);

// 1. bespoke share
const bespoke = ep.scenes.reduce((s, sc, i) => s + (sc.bespoke || sc.type === 'custom' ? T[i].dur : 0), 0);
const share = bespoke / total;
if (share < 0.3) add(id === 'demo' ? 'WARN' : 'FAIL', `bespoke scenes are ${(share * 100).toFixed(0)}% of the runtime (need ≥ 30%). Draw episode-specific scenes in src/custom/.`);
else add('OK', `bespoke share ${(share * 100).toFixed(0)}%`);

// 2. numbers need sources
const srcIds = new Set((ep.sources ?? []).map((s) => s.id));
ep.scenes.forEach((s) => {
  if (NUMERIC.has(s.type) && !(s.sources ?? []).length) add('FAIL', `${s.id} (${s.type}) shows numbers but has no "sources"`);
  (s.sources ?? []).forEach((x) => srcIds.has(x) || add('FAIL', `${s.id} cites unknown source "${x}"`));
});
if (!srcIds.size) add('FAIL', 'episode has no sources list');

// 3. variety
for (let i = 2; i < ep.scenes.length; i++) {
  const [x, y, z] = [ep.scenes[i - 2].type, ep.scenes[i - 1].type, ep.scenes[i].type];
  if (x === y && y === z) add('WARN', `${ep.scenes[i].id}: three "${z}" scenes in a row — vary the visuals`);
}
const types = new Set(ep.scenes.map((s) => s.type)).size;
if (ep.scenes.length >= 12 && types < 6) add('WARN', `only ${types} scene types used — viewers will feel a template`);

// 4. pacing
T.forEach((x, i) => {
  if (x.dur > 25) add('WARN', `${ep.scenes[i].id} lasts ${x.dur.toFixed(1)}s — split it or add a visual change (pattern interrupt every 3–6 s, new scene every 30–60 s)`);
});
const avg = total / ep.scenes.length;
if (avg > 14) add('WARN', `average scene ${avg.toFixed(1)}s is long for an explainer`);

// 5. structure
if (ep.scenes[0]?.type !== 'hook' && !ep.scenes[0]?.bespoke) add('WARN', 'first scene is not a hook');
if (!['vote', 'host', 'custom'].includes(ep.scenes.at(-1)?.type)) add('WARN', 'no ending call-to-action (vote/host)');
const chapters = ep.scenes.map((s, i) => ({c: tr(s.chapter, lang), t: T[i].start})).filter((x) => x.c);
if (total > 120) {
  if (chapters.length < 3) add('WARN', 'add ≥ 3 chapters (scene.chapter) for YouTube chapters');
  if (chapters.length && chapters[0].t > 0) add('WARN', 'first chapter must start at 0:00 (put a chapter on the first scene)');
  chapters.forEach((c, i) => {
    const next = chapters[i + 1]?.t ?? total;
    if (next - c.t < 10) add('WARN', `chapter "${c.c}" is shorter than 10 s (YouTube ignores chapter lists with short chapters)`);
  });
}

// 6. narration present
const noVo = ep.scenes.filter((s) => !tr(s.vo, lang)).map((s) => s.id);
if (noVo.length && !ep.words?.[lang]) add('WARN', `no narration text for: ${noVo.join(', ')} (captions will be empty there)`);

// 7. similarity with other episodes (structure fingerprint)
const lev = (p, q) => {
  const d = Array.from({length: p.length + 1}, (_, i) => [i, ...Array(q.length).fill(0)]);
  for (let j = 1; j <= q.length; j++) d[0][j] = j;
  for (let i = 1; i <= p.length; i++)
    for (let j = 1; j <= q.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (p[i - 1] === q[j - 1] ? 0 : 1));
  return d[p.length][q.length];
};
const mine = ep.scenes.map((s) => s.type);
const epRoot = path.join(ROOT, 'public', 'episodes');
for (const other of fs.readdirSync(epRoot)) {
  if (other === id || other.startsWith('demo')) continue;
  const f = path.join(epRoot, other, 'episode.json');
  if (!fs.existsSync(f)) continue;
  const o = JSON.parse(fs.readFileSync(f, 'utf8')).scenes.map((s) => s.type);
  const sim = 1 - lev(mine, o) / Math.max(mine.length, o.length);
  if (sim >= 0.7) add('WARN', `scene order is ${(sim * 100).toFixed(0)}% the same as "${other}" — change the structure`);
}

const icon = {OK: '✓', WARN: '⚠', FAIL: '✗'};
console.log(`check ${id} [${lang}] · ${ep.scenes.length} scenes · ${(total / 60).toFixed(1)} min`);
res.forEach((r) => console.log(`${icon[r.level]} ${r.level.padEnd(4)} ${r.msg}`));
const fails = res.filter((r) => r.level === 'FAIL').length;
console.log(fails ? `\n${fails} FAIL — fix before rendering the final.` : '\nno FAIL.');
process.exit(fails ? 1 : 0);
