// Content validator for Little English Test Lab.
// Run: node tests/validate-content.mjs   (exit code 1 on any error)
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = process.env.LETL_ROOT || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ctx = {}; ctx.globalThis = ctx; vm.createContext(ctx);
for (const f of ['src/art.js', 'src/content.js']) vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f });
const L = ctx.LETL;

const errors = []; const warnings = []; const notes = [];
const err = (m) => errors.push(m); const warn = (m) => warnings.push(m);

const BLUEPRINT = ['L.sound', 'L.sound', 'L.dlg', 'L.dlg', 'L.number', 'L.spell', 'L.place', 'L.colour',
  'R.word', 'R.phrase', 'R.yesno', 'R.yesno', 'R.text', 'R.story', 'R.story',
  'W.missing', 'W.order', 'W.order', 'W.copy', 'W.answer', 'S.act', 'S.scene', 'S.card', 'S.self'];
const PART_MAX = { L: 8, R: 7, W: 5, S: 4 };
const REL = { 'in': 'in', 'on': 'on', 'under': 'under', 'next to': 'nextto' };
const wordOf = (k) => L.word(k);
const sameWord = (a, b) => a === b || L.plural(a) === b || a === L.plural(b);

// ---------- 1. structure ----------
if (L.FORMS.length !== 7) err(`Expected 7 forms, found ${L.FORMS.length}`);
const allItems = [];
for (const f of L.FORMS) {
  const form = L.BANK[f];
  if (form.items.length !== 24) err(`Form ${f}: ${form.items.length} items (expected 24)`);
  const counts = { L: 0, R: 0, W: 0, S: 0 };
  form.items.forEach((it, i) => {
    counts[it.part]++;
    if (it.type !== BLUEPRINT[i]) err(`Form ${f} item ${i + 1} (${it.id}) type ${it.type} ≠ blueprint ${BLUEPRINT[i]}`);
    allItems.push(it);
  });
  for (const p in PART_MAX) if (counts[p] !== PART_MAX[p]) err(`Form ${f}: ${p}=${counts[p]} (expected ${PART_MAX[p]})`);
  form.supplement.forEach(it => allItems.push(it));
}
const practiceItems = Object.values(L.PRACTICE).flat();
const exampleItems = Object.values(L.EXAMPLES);
const total = L.FORMS.reduce((a, f) => a + L.BANK[f].items.length, 0);
notes.push(`Forms: ${L.FORMS.join(', ')} · scored items: ${total} · supplement items: ${L.FORMS.reduce((a, f) => a + L.BANK[f].supplement.length, 0)} · practice items: ${practiceItems.length} · examples: ${exampleItems.length}`);
if (total !== 168) err(`Total scored items ${total} ≠ 168`);
if (practiceItems.length < 30) err(`Practice bank has ${practiceItems.length} items (< 30)`);
for (const cat of ['odd', 'case', 'abc']) if (!(L.PRACTICE[cat] || []).length) err(`Practice category ${cat} missing`);

// ---------- 2. ids ----------
const ids = new Map();
for (const it of [...allItems, ...practiceItems, ...exampleItems]) {
  if (!it.id) err('Item without id: ' + JSON.stringify(it).slice(0, 80));
  if (ids.has(it.id)) err(`Duplicate id ${it.id}`); ids.set(it.id, it);
}
for (const it of practiceItems) if (!it.id.startsWith('P-')) err(`Practice id ${it.id} should start with P-`);

// ---------- 3. fields + answer validity ----------
function checkAnswer(it) {
  const where = it.id;
  if (!it.skill || !L.SKILLS[it.skill]) err(`${where}: missing/unknown skill code`);
  if (!it.explain) err(`${where}: missing explanation`);
  if (it.ui !== 'speak' && (it.answer === undefined || it.answer === null || it.answer === '')) err(`${where}: missing answer`);
  if (!it.instr) err(`${where}: missing instruction`);
  for (const k of ['picture']) if (it[k] && it[k].art) { const a = String(it[k].art).split(':')[0]; if (!L.hasIcon(a)) err(`${where}: unknown picture ${a}`); }
  switch (it.ui) {
    case 'choice': {
      const keys = it.options.map(o => o.key);
      if (new Set(keys).size !== keys.length) err(`${where}: duplicate options`);
      if (!keys.includes(it.answer)) err(`${where}: answer ${it.answer} not among options`);
      it.options.forEach(o => { if (o.art && !L.hasIcon(String(o.art).split(':')[0])) err(`${where}: option picture ${o.art} missing`); if (o.group && !L.hasIcon(o.group.art)) err(`${where}: group picture ${o.group.art} missing`); });
      break;
    }
    case 'yesno': if (typeof it.answer !== 'boolean') err(`${where}: yes/no answer must be boolean`); break;
    case 'place': {
      if (!it.tray.some(t => t.key === it.answer.obj)) err(`${where}: answer object not in tray`);
      if (!it.zones.some(z => z.id === it.answer.zone)) err(`${where}: answer zone not in zones`);
      if (new Set(it.zones.map(z => z.id)).size !== it.zones.length) err(`${where}: duplicate zones`);
      break;
    }
    case 'colour': {
      if (!it.scene.things.some(t => t.id === it.answer.thing)) err(`${where}: answer thing missing`);
      if (!it.palette.includes(it.answer.colour)) err(`${where}: answer colour not in palette`);
      break;
    }
    case 'tiles': {
      if (it.type === 'W.order') {
        if ([...it.tiles].sort().join('') !== [...it.word].sort().join('')) err(`${where}: tiles ≠ letters of ${it.word}`);
        if (it.tiles.join('') === it.word) err(`${where}: tiles already in the right order`);
      } else {
        if (it.template.replace('_', it.answer) !== it.word) err(`${where}: template + answer ≠ word`);
        if (it.tiles.filter(t => t === it.answer).length !== 1) err(`${where}: answer tile must appear exactly once`);
      }
      break;
    }
    case 'keys': if (!it.accept.includes(it.answer)) err(`${where}: accept list missing answer`); break;
    case 'speak': if (!it.speak || !it.speak.samples || !it.speak.samples.length || !it.speak.criteria) err(`${where}: speaking item needs sample answers + criteria`); break;
    default: err(`${where}: unknown ui ${it.ui}`);
  }
  if (it.part === 'S' && !it.practice && !it.example && !it.speak) err(`${where}: speaking item without rubric`);
}
[...allItems, ...practiceItems, ...exampleItems].forEach(checkAnswer);

// ---------- 4. meaning checks: picture ↔ text ↔ audio ↔ key ----------
const thingsOf = (scene) => scene.things.map(t => ({ ...t, w: wordOf(t.key) }));
function semantic(it) {
  const id = it.id; const c = it.check || {};
  const script = it.script || '';
  switch (c.kind) {
    case 'sound': {
      const w = wordOf(c.target);
      if (!new RegExp(`\\b${w}\\.`, 'i').test(script)) err(`${id}: audio does not say "${w}"`);
      if (it.answer !== c.target) err(`${id}: answer ≠ spoken word`);
      it.options.filter(o => o.key !== c.target).forEach(o => { if (new RegExp(`\\b${wordOf(o.key)}\\b`, 'i').test(script)) err(`${id}: distractor ${o.key} is also spoken`); });
      break;
    }
    case 'dlgWhat': {
      const reply = it.audio[2].t; const ask = it.audio[1].t;
      if (!new RegExp(`\\b(${wordOf(c.answer)}|${L.plural(wordOf(c.answer))})\\b`, 'i').test(reply)) err(`${id}: reply does not name the answer ${c.answer}`);
      if (!/^No\b/.test(reply)) err(`${id}: reply should reject the first offer`);
      if (!new RegExp(`\\b(${c.rejected}|${L.plural(c.rejected)})\\b`, 'i').test(ask)) err(`${id}: rejected item not in the question line`);
      it.options.forEach(o => { if (o.key !== c.answer && o.key !== c.rejected && new RegExp(`\\b${o.key}`, 'i').test(script)) err(`${id}: distractor ${o.key} is spoken`); });
      break;
    }
    case 'dlgWhere': {
      const reply = it.audio[2].t;
      const m = reply.match(/\b(in|on|under|next to) (?:the|your) (\w+)/);
      if (!m) { err(`${id}: cannot read location in reply`); break; }
      const rel = REL[m[1]];
      if (rel !== it.answer) err(`${id}: reply says ${m[1]} but answer is ${it.answer}`);
      if (m[2] !== c.of) err(`${id}: reply furniture ${m[2]} ≠ ${c.of}`);
      const rels = it.options.map(o => o.scene.things[0].rel);
      if (new Set(rels).size !== rels.length) err(`${id}: option pictures not distinct`);
      const ans = it.options.find(o => o.key === it.answer);
      if (ans.scene.things[0].rel !== rel || ans.scene.things[0].key !== c.thing) err(`${id}: answer picture does not show ${c.thing} ${rel} ${c.of}`);
      break;
    }
    case 'number': {
      if (!new RegExp(`\\b${L.NUM[c.n]}\\b`, 'i').test(script)) err(`${id}: audio does not say ${L.NUM[c.n]}`);
      it.options.forEach(o => { if (o.digit !== c.n && new RegExp(`\\b${L.NUM[o.digit]}\\b`, 'i').test(script)) err(`${id}: distractor number ${o.digit} spoken`); });
      if (it.answer !== String(c.n)) err(`${id}: answer key mismatch`);
      break;
    }
    case 'spell': {
      const letters = it.audio.filter(s => s.spell).map(s => s.t).join('');
      if (letters !== c.name.toUpperCase()) err(`${id}: spelled letters ${letters} ≠ ${c.name}`);
      const lens = new Set(it.options.map(o => o.key.length)); if (lens.size !== 1) warn(`${id}: name options differ in length`);
      if (it.answer !== c.name) err(`${id}: answer ≠ name`);
      break;
    }
    case 'place': {
      const m = c.sentence.match(/^Put the (.+) (in|on|under|next to) the (\w+)\.$/);
      if (!m) { err(`${id}: cannot parse instruction`); break; }
      const obj = it.tray.find(t => wordOf(t.key) === m[1]);
      if (!obj) err(`${id}: object "${m[1]}" not in tray`);
      const z = it.zones.filter(zz => zz.rel === REL[m[2]] && zz.of === m[3]);
      if (z.length !== 1) err(`${id}: ${z.length} zones match "${m[2]} the ${m[3]}" (need exactly 1)`);
      else if (it.answer.zone !== z[0].id || (obj && it.answer.obj !== obj.key)) err(`${id}: answer ≠ instruction`);
      it.zones.forEach(zz => { if (!it.scene.furn.some(f => f.id === zz.of)) err(`${id}: zone on missing furniture ${zz.of}`); });
      if (new Set(it.tray.map(t => t.key)).size !== it.tray.length) err(`${id}: duplicate tray objects`);
      break;
    }
    case 'colour': {
      const m = c.q.match(/^Can you see the (.+) (in|on|under|next to) the (\w+)\?$/);
      if (!m) { err(`${id}: cannot parse colouring question`); break; }
      const th = thingsOf(it.scene);
      const match = th.filter(t => t.w === m[1] && t.rel === REL[m[2]] && t.of === m[3]);
      if (match.length !== 1) err(`${id}: ${match.length} things match "${m[1]} ${m[2]} the ${m[3]}"`);
      else if (match[0].id !== it.answer.thing) err(`${id}: answer thing ≠ described thing`);
      if (th.filter(t => t.w === m[1]).length < 2) err(`${id}: need ≥2 ${m[1]} so the location matters`);
      if (!new RegExp(`Colour it ${it.answer.colour}\\.`).test(script)) err(`${id}: audio colour ≠ answer colour`);
      if (th.some(t => t.colour)) err(`${id}: colouring scene should start uncoloured`);
      break;
    }
    case 'yesno': {
      const th = thingsOf(it.picture.scene);
      let m = c.sentence.match(/^The (\w+) is (in|on|under|next to) the (\w+)\.$/);
      let truth;
      if (m) {
        const same = th.filter(t => t.w === m[1]);
        if (same.length !== 1) err(`${id}: "${m[1]}" appears ${same.length} times in the picture (need 1)`);
        if (!it.picture.scene.furn.some(f => f.id === m[3])) err(`${id}: picture has no ${m[3]}`);
        truth = th.some(t => t.w === m[1] && t.rel === REL[m[2]] && t.of === m[3]);
      } else if ((m = c.sentence.match(/^The (\w+) is (\w+)\.$/))) {
        const same = th.filter(t => t.w === m[1]);
        if (same.length !== 1) err(`${id}: "${m[1]}" appears ${same.length} times (need 1)`);
        truth = same.length === 1 && same[0].colour === m[2];
        if (!truth && !th.some(t => t.colour === m[2])) warn(`${id}: false colour sentence — colour ${m[2]} not shown elsewhere (weaker distractor)`);
      } else { err(`${id}: cannot parse sentence`); break; }
      if (truth !== it.answer) err(`${id}: sentence truth is ${truth} but key says ${it.answer}`);
      break;
    }
    case 'text': {
      const ok = it.options.filter(o => { const t = o.scene.things[0]; return t.key === c.thing && t.colour === c.colour && t.rel === c.rel && t.of === c.of; });
      if (ok.length !== 1) err(`${id}: ${ok.length} option pictures match the text`);
      else if (ok[0].key !== it.answer) err(`${id}: answer ≠ matching picture`);
      const m = it.text.match(/^This is my (\w+)\. It is (\w+)\. It is (in|on|under|next to) the (\w+)\.$/);
      if (!m || m[1] !== wordOf(c.thing) || m[2] !== c.colour || REL[m[3]] !== c.rel || m[4] !== c.of) err(`${id}: text ≠ check data`);
      break;
    }
    case 'phrase': {
      const ok = it.options.filter(o => o.group.n === c.n && o.group.colour === c.colour && o.group.art === c.art);
      if (ok.length !== 1 || ok[0].key !== it.answer) err(`${id}: phrase matches ${ok.length} pictures / wrong key`);
      if (it.text !== `${L.NUM[c.n]} ${c.colour} ${L.plural(c.art)}`) err(`${id}: phrase text mismatch`);
      break;
    }
    case 'word': if (it.answer !== c.target || it.text !== c.target) err(`${id}: word/answer mismatch`); break;
    case 'storyWhat': {
      const th = thingsOf(it.picture.scene);
      const ok = it.options.filter(o => th.some(t => t.key === o.key && t.rel === c.rel && t.of === c.of));
      if (ok.length !== 1) err(`${id}: ${ok.length} options are ${c.rel} the ${c.of}`);
      else if (ok[0].key !== it.answer) err(`${id}: answer ≠ thing ${c.rel} the ${c.of}`);
      it.options.forEach(o => { if (o.key !== it.answer && !th.some(t => t.key === o.key)) warn(`${id}: distractor ${o.key} not in the picture`); });
      break;
    }
    case 'storyColour': {
      const th = thingsOf(it.picture.scene).filter(t => t.key === c.thing);
      if (th.length !== 1) err(`${id}: ${c.thing} appears ${th.length} times`);
      else if (th[0].colour !== it.answer) err(`${id}: ${c.thing} is ${th[0].colour}, key says ${it.answer}`);
      if (it.options.filter(o => o.key === it.answer).length !== 1) err(`${id}: answer colour repeated`);
      break;
    }
    case 'count': {
      const n = it.picture.field.filter(x => x.art === c.target).length;
      if (n !== c.n) err(`${id}: picture has ${n} ${c.target}, rubric expects ${c.n}`);
      if (!it.speak.samples.some(s => s.toLowerCase().includes(L.NUM[c.n]))) err(`${id}: samples miss the number word`);
      break;
    }
    case 'abc': {
      const parts = c.seq.split(' '); const codes = parts.map((p, i) => p === '_' ? null : p.charCodeAt(0) - i);
      if (new Set(codes.filter(x => x !== null)).size !== 1) err(`${id}: sequence ${c.seq} is not consecutive`);
      break;
    }
  }
}
[...allItems, ...practiceItems, ...exampleItems].forEach(semantic);

// ---------- 5. no repeated questions (incl. shuffled options) ----------
function stem(it) {
  if (it.check && it.check.sentence) return it.check.sentence;
  if (it.check && it.check.q) return it.check.q + ' ' + it.answer.colour;
  if (it.ui === 'speak') return it.type + ' ' + (it.speak.question) + ' ' + JSON.stringify(it.picture);
  if (it.type === 'R.story') return it.text + ' @ ' + JSON.stringify(it.picture.scene.things.map(t => [t.key, t.colour, t.rel, t.of]));
  return (it.ui === 'choice' && !it.script && !it.text ? optionSet(it) : '') + (it.script || '') + '|' + (it.text || '') + '|' + (it.template || '') + '|' + (it.model || '') + '|' + (it.word || '') + '|' + (it.picture && it.picture.art || '');
}
function optionSet(it) { return it.options ? it.options.map(o => o.key).sort().join(',') : ''; }
const seenStem = new Map(); const seenOpt = new Map();
for (const it of allItems) {
  const s = it.type + '::' + stem(it);
  if (seenStem.has(s)) err(`Repeated question: ${it.id} = ${seenStem.get(s)}`); else seenStem.set(s, it.id);
  if (it.ui === 'choice' && !['L.dlg', 'R.text'].includes(it.type)) {
    const o = it.type + '::' + optionSet(it) + '::' + it.answer;
    if (seenOpt.has(o) && seenOpt.get(o).split('-')[0] !== it.id.split('-')[0]) err(`Same options + answer across forms: ${it.id} vs ${seenOpt.get(o)} (looks like a shuffled repeat)`);
    seenOpt.set(o, it.id);
  }
}
// distinct target words per item type across forms
const targetsByType = {};
for (const f of L.FORMS) for (const it of L.BANK[f].items) {
  let t = null;
  if (['L.sound', 'R.word'].includes(it.type)) t = it.answer;
  if (['W.missing', 'W.order', 'W.copy', 'W.answer'].includes(it.type)) t = it.word || it.answer;
  if (it.type === 'S.card') t = it.picture.art;
  if (t) { const k = it.type + ':' + t; if (targetsByType[k]) err(`${it.id}: target "${t}" reused for ${it.type} (also ${targetsByType[k]})`); targetsByType[k] = it.id; }
}
// writing words unique across all writing items
const wWords = new Map();
for (const f of L.FORMS) for (const it of L.BANK[f].items.filter(i => i.part === 'W')) { const w = it.word || it.answer; if (wWords.has(w)) err(`Writing word "${w}" used twice (${wWords.get(w)}, ${it.id})`); wWords.set(w, it.id); }

// practice + examples must be separate from the exam bank
const examStems = new Set(allItems.map(it => it.type + '::' + stem(it)));
for (const it of [...practiceItems, ...exampleItems]) {
  if (examStems.has(it.type + '::' + stem(it))) err(`${it.id}: same question as an exam item`);
  if (it.ui === 'choice') {
    const o = it.type + '::' + optionSet(it) + '::' + it.answer;
    if (seenOpt.has(o)) err(`${it.id}: same options + answer as exam item ${seenOpt.get(o)}`);
  }
}
const examScripts = new Set(allItems.map(it => it.script).filter(Boolean));
for (const it of practiceItems) if (it.script && it.type !== 'W.answer' && examScripts.has(it.script)) err(`${it.id}: practice audio equals an exam audio`);

// ---------- 6. answer-position balance ----------
const pos = {}; let yes = 0, no = 0;
for (const f of L.FORMS) for (const it of [...L.BANK[f].items, ...L.BANK[f].supplement]) {
  if (it.ui === 'choice') { const n = it.options.length; const i = it.options.findIndex(o => o.key === it.answer); pos[n] = pos[n] || Array(n).fill(0); pos[n][i]++; }
  if (it.ui === 'yesno') it.answer ? yes++ : no++;
}
for (const n in pos) {
  const arr = pos[n]; const sum = arr.reduce((a, b) => a + b, 0);
  notes.push(`${n}-option answer positions: ${arr.map((v, i) => `#${i + 1}=${v}`).join(' ')} (of ${sum})`);
  arr.forEach((v, i) => { if (v / sum > 0.45) err(`${n}-option items: position ${i + 1} holds ${v}/${sum} answers (> 45%)`); if (v / sum < 0.15) err(`${n}-option items: position ${i + 1} only ${v}/${sum}`); });
}
notes.push(`Yes/No keys: yes=${yes} no=${no}`);
if (Math.abs(yes - no) > 1) err('Yes/No answers unbalanced');
for (const f of L.FORMS) {
  const yn = L.BANK[f].items.filter(i => i.ui === 'yesno').map(i => i.answer);
  if (!(yn.includes(true) && yn.includes(false))) warn(`Form ${f}: both yes/no items have the same answer`);
}

// ---------- 7. parity across forms ----------
const words = (s) => (s || '').replace(/[^A-Za-z' ]/g, ' ').split(/\s+/).filter(Boolean);
const metrics = {};
for (const f of L.FORMS) {
  const its = L.BANK[f].items;
  metrics[f] = {
    instrWords: its.reduce((a, it) => a + words(it.instr).length, 0),
    listenWords: its.filter(i => i.part === 'L').reduce((a, it) => a + words(it.audio.map(s => s.t).join(' ')).length, 0),
    readWords: its.filter(i => i.part === 'R').reduce((a, it) => a + words(it.text).length + (it.optStyle === 'word' ? it.options.reduce((b, o) => b + words(o.text).length, 0) : 0), 0),
    writeLetters: its.filter(i => i.part === 'W').reduce((a, it) => a + (it.type === 'W.missing' ? 1 : (it.word || it.answer).length), 0),
    options: its.reduce((a, it) => a + (it.options ? it.options.length : 0), 0),
    speakWords: its.filter(i => i.part === 'S').reduce((a, it) => a + words((it.audio || []).map(s => s.t).join(' ')).length, 0)
  };
}
notes.push('Parity per form: ' + L.FORMS.map(f => `${f}{instr ${metrics[f].instrWords}, listen ${metrics[f].listenWords}, read ${metrics[f].readWords}, write ${metrics[f].writeLetters}, options ${metrics[f].options}, speak ${metrics[f].speakWords}}`).join(' '));
for (const k of ['instrWords', 'options', 'writeLetters']) {
  const vals = L.FORMS.map(f => metrics[f][k]); if (Math.max(...vals) !== Math.min(...vals)) err(`Parity: ${k} differs across forms (${vals.join(',')})`);
}
for (const [k, tol] of [['listenWords', 1.2], ['readWords', 1.2], ['speakWords', 1.35]]) {
  const vals = L.FORMS.map(f => metrics[f][k]); const ratio = Math.max(...vals) / Math.min(...vals);
  if (ratio > tol) err(`Parity: ${k} max/min = ${ratio.toFixed(2)} (> ${tol}) ${vals.join(',')}`);
}

// ---------- 8. vocabulary list ----------
const LEX = new Set(`a an the and is it its it's i i'm im my your his her this that what where who how many much can see do does want like love has have got look listen find put colour color in on under next to of no yes thank thanks you please here are there be with some to dad mum grandma grandpa friend name pet favourite old fine good happy
cat dog fish bird duck frog rabbit mouse mice pig cow bee snake fox goat bat bear teddy hen sheep bug ant ball kite car doll robot balloon train hat cap bag book pen pencil crayon crayons box cup key clock lock socks coat shoe star moon sun tree flower house boat ship van bus jar pan fan spoon rock log wall bell shop dice rice can map mouth cake lake rain plane bun tea apple apples banana bananas egg orange pear grapes ice cream carrot milk chair table bed sofa bowl
red blue yellow green pink orange black white brown purple grey one two three four five six seven eight nine ten
cats rabbits pencils books flowers balls cars kites eggs bags stars balloons cups hats fish
number at picture birds ducks animal food toy
tom sue ben kim max lucy sam meg jim rob dot bob ken tim kit ted ron peg mel jen rod don tod nina pam leo lily lucy lisa rick nick sid ploy years child`.split(/\s+/));
const unknown = new Set();
for (const it of [...allItems, ...practiceItems]) {
  const txt = [(it.audio || []).filter(s => !s.spell).map(s => s.t).join(' '), it.text, (it.options || []).map(o => o.text || '').join(' '), it.model, it.word].join(' ');
  words(txt).forEach(w => { if (w.length > 1 && !LEX.has(w.toLowerCase()) && !LEX.has(w.toLowerCase().replace(/'s$/, ''))) unknown.add(w); });
}
if (unknown.size) warn('Words outside the starter vocabulary list: ' + [...unknown].join(', '));

// ---------- report ----------
console.log('Little English Test Lab — content validation');
notes.forEach(n => console.log('  · ' + n));
warnings.forEach(w => console.log('  ! ' + w));
if (errors.length) { console.log(`\n✗ ${errors.length} error(s):`); errors.forEach(e => console.log('  ✗ ' + e)); process.exit(1); }
console.log(`\n✓ All checks passed (${warnings.length} warning(s)).`);
