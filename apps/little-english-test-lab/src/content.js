/* Little English Test Lab — test content.
 * 7 measurement forms (A–G), 24 items each, same blueprint:
 *   Listening 8 · Reading 7 · Writing 5 · Speaking 4
 * plus one demo example per part (not scored), an optional supplement per form
 * (odd-one-out + A–Z, scored separately), and a separate practice bank.
 * All items are original. They are modelled on the activity TYPES of
 * Cambridge Pre A1 Starters but are not Cambridge or school test items.
 * To add Form H later: add an entry to FORM_SPECS below (same shape) — the app
 * unlocks forms in the order of LETL.FORMS.
 */
(function () {
  const L = (globalThis.LETL = globalThis.LETL || {});

  /* ---------- vocabulary helpers ---------- */
  const PREP_EN = { in: 'in', on: 'on', under: 'under', nextto: 'next to' };
  const PREP_TH = { in: 'ใน', on: 'บน', under: 'ใต้', nextto: 'ข้าง ๆ' };
  const FURN_TH = { table: 'โต๊ะ', chair: 'เก้าอี้', bed: 'เตียง', box: 'กล่อง', sofa: 'โซฟา', bag: 'กระเป๋า' };
  const COLOUR_TH = { red: 'แดง', blue: 'น้ำเงิน', yellow: 'เหลือง', green: 'เขียว', pink: 'ชมพู', orange: 'ส้ม', black: 'ดำ', white: 'ขาว', brown: 'น้ำตาล', purple: 'ม่วง' };
  const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  const PALETTE = ['red', 'blue', 'yellow', 'green', 'pink'];
  // key -> picture
  const ART = { ten: 'num:10', three: 'num:3', mice: 'mouse' };
  // key -> English word as written/spoken
  const WORD = { mice: 'mice', ten: 'ten', three: 'three', icecream: 'ice cream' };
  const word = (k) => WORD[k] || k;
  const art = (k) => ART[k] || k;
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const an = (w) => (/^[aeiou]/.test(w) ? 'an ' : 'a ') + w;
  const plural = (w) => ({ fish: 'fish', mouse: 'mice' }[w] || (/(s|x|ch|sh)$/.test(w) ? w + 'es' : w + 's'));
  const prepPhrase = (rel, of) => `${PREP_EN[rel]} the ${of}`;
  const prepTh = (rel, of) => `${PREP_TH[rel]}${FURN_TH[of] || of}`;

  /* ---------- scene notation ----------
   * S('table box', ['cat under table', 'ball:blue on table'])
   * furniture order = left to right. Things: "<art[:colour]> <rel> <furniture>".
   */
  function S(furn, things, extra) {
    const f = furn.split(' ').map((k, i) => ({ id: k, kind: k, side: i === 0 ? 'left' : 'right' }));
    const t = (things || []).map((s, i) => {
      const [a, rel, of] = s.split(' ');
      const [ak, colour] = a.split(':');
      return { id: 't' + (i + 1), art: art(ak) + (colour ? ':' + colour : ''), key: ak, colour: colour || null, rel, of };
    });
    return Object.assign({ furn: f, things: t }, extra || {});
  }
  // single-furniture option picture: "teddy under bed"
  function one(s) { const [, , of] = s.split(' '); const sc = S(of, [s]); sc.furn[0].side = 'right'; return sc; }
  function Z(list) { return list.split(',').map(s => { const [rel, of] = s.trim().split(' '); return { id: rel + '-' + of, rel, of }; }); }

  /* audio segments: v = n narrator · w woman · m man · k child */
  const seg = (v, t, extra) => Object.assign({ v, t }, extra || {});
  const scriptText = (segs) => segs.map(s => (s.who ? s.who + ': ' : '') + s.t).join(' ');

  const SKILLS = {
    'L-SOUND': 'แยกเสียงคำที่คล้ายกัน', 'L-DIAL': 'ฟังบทสนทนาแล้วเลือกภาพ', 'L-NUM': 'ฟังตัวเลข', 'L-SPELL': 'ฟังชื่อที่สะกดทีละตัว',
    'L-PLACE': 'ฟังแล้ววางของ', 'L-COLOUR': 'ฟังแล้วระบายสี',
    'R-WORD': 'อ่านคำ/วลีแล้วจับคู่ภาพ', 'R-SENT': 'อ่านประโยค ใช่/ไม่ใช่', 'R-TEXT': 'อ่านข้อความสั้นแล้วเลือกรูป', 'R-STORY': 'อ่านคำถามแล้วตอบจากภาพ',
    'W-LETTER': 'เติมตัวอักษร', 'W-ORDER': 'เรียงตัวอักษรเป็นคำ', 'W-COPY': 'คัดคำจากแบบ', 'W-WORD': 'เขียนคำจากภาพ',
    'S-ACT': 'ทำตามคำสั่ง (วางของ)', 'S-SCENE': 'ตอบคำถามจากภาพฉาก', 'S-CARD': 'ตอบจากบัตรภาพ', 'S-SELF': 'ตอบคำถามเกี่ยวกับตัวเอง',
    'X-ODD': 'ไม่เข้าพวก (เสริม)', 'X-ABC': 'ลำดับตัวอักษร A–Z (เสริม)'
  };
  const PARTS = {
    L: { th: 'ฟัง', en: 'Listening', max: 8 }, R: { th: 'อ่าน', en: 'Reading', max: 7 },
    W: { th: 'เขียน', en: 'Writing', max: 5 }, S: { th: 'พูด', en: 'Speaking', max: 4 },
    X: { th: 'เสริม', en: 'Extra', max: 4 }
  };
  const INSTR = {
    'L.sound': 'Listen and tap the picture.', 'L.dlg': 'Listen and tap the picture.', 'L.number': 'Listen and tap the number.',
    'L.spell': 'Listen and tap the name.', 'L.place': 'Listen and put it in the picture.', 'L.colour': 'Listen and colour.',
    'R.word': 'Read and tap the picture.', 'R.phrase': 'Read and tap the picture.', 'R.yesno': 'Look and read. Yes or no?',
    'R.text': 'Read and tap the picture.', 'R.story': 'Look and read. Tap the answer.',
    'W.missing': 'Look and write the letter.', 'W.order': 'Look and put the letters in order.', 'W.copy': 'Look and write the word.',
    'W.answer': 'What is it? Write the word.', 'S.act': 'Listen and do it.', 'S.scene': 'Look, listen and answer.',
    'S.card': 'Look, listen and answer.', 'S.self': 'Listen and answer.', 'X.odd': 'Which one is different?', 'X.abc': 'Write the missing letter.'
  };
  const MODE_TH = { tile: 'เลือกบัตรตัวอักษร', order: 'เรียงบัตรตัวอักษร', type: 'พิมพ์บนแป้นตัวอักษรในจอ' };

  /* ---------- item builders ---------- */
  function sound(target, opts) {
    const w = cap(word(target));
    const audio = [seg('n', 'Listen and find.'), seg('n', w + '.'), seg('n', w + '.')];
    return {
      type: 'L.sound', skill: 'L-SOUND', ui: 'choice', optStyle: 'pic',
      options: opts.map(k => ({ key: k, art: art(k), group: k === 'mice' ? { art: 'mouse', n: 3 } : null, miss: k === target ? null : 'sound' })),
      answer: target, audio, tags: ['sound'],
      check: { kind: 'sound', target },
      explain: `ได้ยินคำว่า “${word(target)}” ต้องแยกจากคำเสียงคล้าย ${opts.filter(k => k !== target).map(word).join(' / ')}`
    };
  }
  function dlgWhat(cfg) {
    // cfg: {adult:{who,v}, child:{who,v}, ask, reply, question, options, answer, rejected}
    const audio = [seg('n', cfg.question), seg(cfg.a.v, cfg.ask, { who: cfg.a.who }), seg(cfg.c.v, cfg.reply, { who: cfg.c.who }), seg('n', cfg.question)];
    return {
      type: 'L.dlg', skill: 'L-DIAL', ui: 'choice', optStyle: 'pic',
      options: cfg.options.map(k => ({ key: k, art: art(k), miss: k === cfg.answer ? null : (k === cfg.rejected ? 'reject' : 'noun') })),
      answer: cfg.answer, audio, tags: ['dialogue'], check: { kind: 'dlgWhat', answer: cfg.answer, rejected: cfg.rejected },
      explain: `ในบทสนทนามีการพูดถึง ${cfg.rejected} แต่ปฏิเสธ แล้วบอกว่าต้องการ ${word(cfg.answer)} — วัดการฟังคำว่า “No … I want …”`
    };
  }
  function dlgWhere(cfg) {
    // cfg: {a, c, ask, reply, question, thing, of, rels:[3 rels in option order], answer: rel}
    const audio = [seg('n', cfg.question), seg(cfg.c.v, cfg.ask, { who: cfg.c.who }), seg(cfg.a.v, cfg.reply, { who: cfg.a.who }), seg('n', cfg.question)];
    return {
      type: 'L.dlg', skill: 'L-DIAL', ui: 'choice', optStyle: 'scene',
      options: cfg.rels.map(rel => ({ key: rel, scene: one(`${cfg.thing} ${rel} ${cfg.of}`), miss: rel === cfg.answer ? null : 'prep', tag: 'prep:' + rel })),
      answer: cfg.answer, audio, tags: ['dialogue', 'prep:' + cfg.answer], check: { kind: 'dlgWhere', thing: cfg.thing, of: cfg.of },
      explain: `ต้องฟังตำแหน่ง “${prepPhrase(cfg.answer, cfg.of)}” (${prepTh(cfg.answer, cfg.of)})`
    };
  }
  function number(cfg) {
    // cfg: {who, thing, n, options}
    const audio = [seg('n', 'Listen and find the number.'), seg('n', `${cfg.who} has got ${NUM[cfg.n]} ${plural(cfg.thing)}.`), seg('n', cap(NUM[cfg.n]) + '.')];
    return {
      type: 'L.number', skill: 'L-NUM', ui: 'choice', optStyle: 'digit',
      options: cfg.options.map(d => ({ key: String(d), digit: d, miss: d === cfg.n ? null : 'number' })),
      answer: String(cfg.n), audio, tags: ['number', 'num:' + cfg.n], check: { kind: 'number', n: cfg.n },
      explain: `ได้ยินเลข ${NUM[cfg.n]} (${cfg.n}) ตัวลวงคือ ${cfg.options.filter(d => d !== cfg.n).join(', ')}`
    };
  }
  function spell(cfg) {
    // cfg: {name, his: bool, options}
    const letters = cfg.name.toUpperCase().split('');
    const audio = [seg('n', 'This is my friend.'), seg('n', `${cfg.his ? 'His' : 'Her'} name is ${cfg.name}.`)]
      .concat(letters.map(ch => seg('n', ch, { spell: true }))).concat([seg('n', cfg.name + '.')]);
    return {
      type: 'L.spell', skill: 'L-SPELL', ui: 'choice', optStyle: 'name',
      options: cfg.options.map(nm => ({ key: nm, text: nm, miss: nm === cfg.name ? null : 'spell' })),
      answer: cfg.name, audio, tags: ['spell'], check: { kind: 'spell', name: cfg.name },
      explain: `ได้ยินชื่อ ${cfg.name} สะกด ${letters.join('-')} — ตัวลวงมีตัวอักษรบางตัวเหมือนกัน`
    };
  }
  function place(cfg, part) {
    // cfg: {furn, zones, tray:[{key, art}], obj, rel, of}
    const sentence = `Put the ${word(cfg.obj)} ${prepPhrase(cfg.rel, cfg.of)}.`;
    return {
      type: part === 'S' ? 'S.act' : 'L.place', skill: part === 'S' ? 'S-ACT' : 'L-PLACE', ui: 'place',
      scene: S(cfg.furn, []), zones: Z(cfg.zones), tray: cfg.tray,
      answer: { obj: cfg.obj, zone: cfg.rel + '-' + cfg.of }, audio: [seg('n', sentence)],
      tags: ['prep:' + cfg.rel, 'place'], check: { kind: 'place', sentence },
      speak: part === 'S' ? { question: sentence, samples: [`วาง ${word(cfg.obj)} ${prepTh(cfg.rel, cfg.of)}`],
        criteria: `1 คะแนน: เลือก ${word(cfg.obj)} และวาง${prepTh(cfg.rel, cfg.of)}ได้ตามคำสั่ง (ดูจากที่ระบบบันทึกไว้ หรือที่เห็นลูกชี้) · 0 คะแนน: เลือกของผิด วางผิดที่ หรือไม่ทำ` } : undefined,
      explain: `ต้องเลือก ${word(cfg.obj)} แล้ววาง${prepTh(cfg.rel, cfg.of)} (${prepPhrase(cfg.rel, cfg.of)})`
    };
  }
  function colour(cfg) {
    // cfg: {scene, target (thing id), colour}
    const t = cfg.scene.things.find(x => x.id === cfg.target);
    const q = `Can you see the ${word(t.key)} ${prepPhrase(t.rel, t.of)}?`;
    const audio = [seg('n', q), seg('n', `Colour it ${cfg.colour}.`)];
    return {
      type: 'L.colour', skill: 'L-COLOUR', ui: 'colour', scene: Object.assign(cfg.scene, { colourables: cfg.scene.things.map(x => x.id) }),
      palette: PALETTE, answer: { thing: cfg.target, colour: cfg.colour }, audio,
      tags: ['colour:' + cfg.colour, 'prep:' + t.rel], check: { kind: 'colour', q, colour: cfg.colour },
      explain: `ในภาพมี ${word(t.key)} มากกว่า 1 ตัว ต้องหาตัวที่อยู่${prepTh(t.rel, t.of)} แล้วระบายสี${COLOUR_TH[cfg.colour]} (${cfg.colour})`
    };
  }
  function readWord(target, opts) {
    return {
      type: 'R.word', skill: 'R-WORD', ui: 'choice', optStyle: 'pic', text: target,
      options: opts.map(k => ({ key: k, art: art(k), miss: k === target ? null : (k[0] === target[0] ? 'initial' : 'word') })),
      answer: target, tags: ['word'], check: { kind: 'word', target },
      explain: `อ่านคำ “${target}” — ตัวลวงที่ขึ้นต้นตัวเดียวกัน (${opts.filter(k => k !== target && k[0] === target[0]).join(', ') || '-'}) ใช้ดูว่าเดาจากตัวแรกหรืออ่านทั้งคำ`
    };
  }
  function readPhrase(cfg) {
    // cfg: {n, colour, art, options:[[n, colour], ...]}
    const text = `${NUM[cfg.n]} ${cfg.colour} ${plural(cfg.art)}`;
    return {
      type: 'R.phrase', skill: 'R-WORD', ui: 'choice', optStyle: 'group', text,
      options: cfg.options.map(([n, c]) => ({ key: n + '-' + c, group: { art: cfg.art, colour: c, n }, miss: (n === cfg.n && c === cfg.colour) ? null : (n !== cfg.n ? 'number' : 'colour') })),
      answer: cfg.n + '-' + cfg.colour, tags: ['phrase', 'colour:' + cfg.colour, 'num:' + cfg.n], check: { kind: 'phrase', n: cfg.n, colour: cfg.colour, art: cfg.art },
      explain: `ต้องอ่านทั้งจำนวน (${NUM[cfg.n]} = ${cfg.n}) และสี (${cfg.colour} = ${COLOUR_TH[cfg.colour]}) — ตัวลวงต่างกันทีละอย่าง`
    };
  }
  function yesno(sentence, scene, answer, why) {
    return {
      type: 'R.yesno', skill: 'R-SENT', ui: 'yesno', text: sentence, picture: { scene },
      answer, tags: [/ is (in|on|under|next to) /.test(sentence) ? 'prep:' + sentence.match(/ is (in|on|under|next to) /)[1].replace('next to', 'nextto') : 'colour:' + sentence.match(/is (\w+)\.$/)[1]],
      check: { kind: 'yesno', sentence },
      explain: `ประโยค “${sentence}” ${answer ? 'ตรงกับภาพ → ตอบ Yes' : 'ไม่ตรงกับภาพ → ตอบ No'}${why ? ' (' + why + ')' : ''}`
    };
  }
  function readText(cfg) {
    // cfg: {thing, colour, rel, of, options: [[colour, rel], ...]}
    const text = `This is my ${word(cfg.thing)}. It is ${cfg.colour}. It is ${prepPhrase(cfg.rel, cfg.of)}.`;
    return {
      type: 'R.text', skill: 'R-TEXT', ui: 'choice', optStyle: 'scene', text,
      options: cfg.options.map(([c, rel]) => ({ key: c + '-' + rel, scene: one(`${cfg.thing}:${c} ${rel} ${cfg.of}`), miss: (c === cfg.colour && rel === cfg.rel) ? null : (c !== cfg.colour ? 'colour' : 'prep'), tag: 'prep:' + rel })),
      answer: cfg.colour + '-' + cfg.rel, tags: ['colour:' + cfg.colour, 'prep:' + cfg.rel], check: { kind: 'text', thing: cfg.thing, colour: cfg.colour, rel: cfg.rel, of: cfg.of },
      explain: `ต้องอ่านครบ 3 ประโยค: ${word(cfg.thing)} สี${COLOUR_TH[cfg.colour]} อยู่${prepTh(cfg.rel, cfg.of)} — ตัวลวงผิดเรื่องสีหรือตำแหน่งอย่างละรูป`
    };
  }
  function storyWhat(scene, rel, of, opts, answer) {
    const text = `What is ${prepPhrase(rel, of)}?`;
    return {
      type: 'R.story', skill: 'R-STORY', ui: 'choice', optStyle: 'word', text, picture: { scene },
      options: opts.map(k => ({ key: k, text: an(word(k)), miss: k === answer ? null : 'prep' })),
      answer, tags: ['prep:' + rel], check: { kind: 'storyWhat', rel, of },
      explain: `ต้องอ่านคำถามว่าอะไรอยู่${prepTh(rel, of)} — ของในตัวเลือกอื่นก็อยู่ในภาพแต่คนละตำแหน่ง`
    };
  }
  function storyColour(scene, thing, opts, answer) {
    const text = `What colour is the ${word(thing)}?`;
    return {
      type: 'R.story', skill: 'R-STORY', ui: 'choice', optStyle: 'word', text, picture: { scene },
      options: opts.map(c => ({ key: c, text: c, miss: c === answer ? null : 'colour' })),
      answer, tags: ['colour:' + answer], check: { kind: 'storyColour', thing },
      explain: `ต้องอ่านว่าถามถึง ${word(thing)} แล้วอ่านชื่อสี — สีในตัวเลือกอื่นเป็นสีของของชิ้นอื่นในภาพ`
    };
  }
  function wMissing(w, tiles) {
    const i = w.search(/[aeiou]/);
    return {
      type: 'W.missing', skill: 'W-LETTER', ui: 'tiles', picture: { art: art(w) }, template: w.slice(0, i) + '_' + w.slice(i + 1),
      tiles, answer: w[i], word: w, mode: 'tile', tags: ['letters'], check: { kind: 'missing' },
      explain: `คำว่า ${w} ขาดตัว ${w[i]} — วิธีตอบ: ${MODE_TH.tile}`
    };
  }
  function wOrder(w, tiles) {
    return {
      type: 'W.order', skill: 'W-ORDER', ui: 'tiles', picture: { art: art(w) }, template: '_'.repeat(w.length),
      tiles, answer: w, word: w, mode: 'order', tags: ['letters'], check: { kind: 'order' },
      explain: `เรียงเป็นคำ ${w} — วิธีตอบ: ${MODE_TH.order} (ยังไม่ใช่การเขียนด้วยมือ)`
    };
  }
  function wCopy(w) {
    return {
      type: 'W.copy', skill: 'W-COPY', ui: 'keys', picture: { art: art(w) }, model: w, answer: w, accept: [w], keyCase: 'lower', mode: 'type',
      tags: ['letters'], check: { kind: 'copy' }, explain: `คัดคำ ${w} ตามแบบ — วิธีตอบ: ${MODE_TH.type} (ยังไม่ใช่การเขียนด้วยมือ)`
    };
  }
  function wAnswer(w) {
    return {
      type: 'W.answer', skill: 'W-WORD', ui: 'keys', picture: { art: art(w) }, answer: w, accept: [w], keyCase: 'lower', mode: 'type',
      audio: [seg('n', 'What is it?')], tags: ['letters', 'spelling'], check: { kind: 'wordAnswer' },
      explain: `เขียนคำ ${w} จากภาพเอง (ไม่มีแบบ) — วิธีตอบ: ${MODE_TH.type} (ยังไม่ใช่การเขียนด้วยมือ)`
    };
  }
  function sScene(target, n, others) {
    // interleave targets and distractors so nothing lines up as a pattern
    const items = []; const pool = others.slice(); let left = n;
    while (left > 0 || pool.length) {
      if (left > 0) { items.push({ art: art(target) }); left--; }
      if (pool.length && (left === 0 || items.length % 2 === 1)) items.push({ art: art(pool.shift()) });
    }
    const q = `How many ${plural(word(target))} can you see?`;
    return {
      type: 'S.scene', skill: 'S-SCENE', ui: 'speak', picture: { field: items }, audio: [seg('n', 'Look at the picture.'), seg('n', q)],
      speak: { question: q, samples: [cap(NUM[n]) + '.', `${cap(NUM[n])} ${plural(word(target))}.`, `There are ${NUM[n]}.`], expectN: n,
        criteria: `1 คะแนน: บอกจำนวน ${NUM[n]} (${n}) เป็นภาษาอังกฤษได้ จะตอบคำเดียวหรือเป็นประโยคก็ได้ ไม่หักเรื่องสำเนียง · 0 คะแนน: ไม่ตอบ ตอบจำนวนผิด หรือตอบเป็นภาษาไทยอย่างเดียว` },
      tags: ['speak', 'num:' + n], check: { kind: 'count', target, n },
      explain: `ในภาพมี ${plural(word(target))} ${n} ตัว/ชิ้น`
    };
  }
  function sCard(k) {
    const w = word(k);
    return {
      type: 'S.card', skill: 'S-CARD', ui: 'speak', picture: { art: art(k), card: true }, audio: [seg('n', "Look. What's this?")],
      speak: { question: "What's this?", samples: [cap(an(w)) + '.', `It's ${an(w)}.`, cap(w) + '.'],
        criteria: `1 คะแนน: บอกชื่อ “${w}” เป็นภาษาอังกฤษได้ (มี a/It's หรือไม่ก็ได้) ไม่หักเรื่องสำเนียง · 0 คะแนน: ไม่ตอบ บอกชื่ออื่น หรือตอบเป็นภาษาไทยอย่างเดียว` },
      tags: ['speak'], check: { kind: 'card' }, explain: `ภาพคือ ${w}`
    };
  }
  function sSelf(q, samples, criteria) {
    return {
      type: 'S.self', skill: 'S-SELF', ui: 'speak', picture: { talk: true }, audio: [seg('n', q)],
      speak: { question: q, samples, criteria }, tags: ['speak'], check: { kind: 'self' },
      explain: 'ตอบเรื่องของตัวเอง ยอมรับคำตอบสั้นที่สื่อความหมายและตรงคำถาม (ไม่ต้องบันทึกข้อมูลจริงของเด็ก)'
    };
  }
  function xOdd(opts, answer, why) {
    return {
      type: 'X.odd', skill: 'X-ODD', ui: 'choice', optStyle: 'pic', options: opts.map(k => ({ key: k, art: art(k), miss: k === answer ? null : 'odd' })),
      answer, tags: ['odd'], check: { kind: 'odd' }, explain: `${answer} ไม่เข้าพวก เพราะ${why}`
    };
  }
  function xAbc(seq) {
    // seq like "A B _ D"
    const parts = seq.split(' '); const i = parts.indexOf('_');
    const prev = parts[i - 1]; const ans = String.fromCharCode(prev.charCodeAt(0) + 1);
    return {
      type: 'X.abc', skill: 'X-ABC', ui: 'keys', template: seq, answer: ans, accept: [ans], keyCase: /[a-z]/.test(seq) ? 'lower' : 'upper', mode: 'type',
      tags: ['abc'], check: { kind: 'abc', seq }, explain: `ลำดับ ${seq.replace('_', ans)} — ตัวที่หายไปคือ ${ans} (${MODE_TH.type})`
    };
  }

  /* ---------- characters ---------- */
  const MUM = { who: 'Mum', v: 'w' }, DAD = { who: 'Dad', v: 'm' }, GRANDMA = { who: 'Grandma', v: 'w' }, GRANDPA = { who: 'Grandpa', v: 'm' };
  const kid = (who) => ({ who, v: 'k' });

  /* ---------- the seven forms ---------- */
  const FORM_SPECS = {
    A: () => {
      const story = S('table chair', ['cake on table', 'cup:blue on chair', 'ball:red under chair', 'car:yellow nextto chair']);
      return [
        ['L', sound('hat', ['cat', 'hat', 'bat'])],
        ['L', sound('fox', ['box', 'socks', 'fox'])],
        ['L', dlgWhat({ a: MUM, c: kid('Tom'), question: 'What does Tom want?', ask: 'Do you want an apple, Tom?', reply: 'No, thank you. I want a banana, please.', options: ['apple', 'banana', 'cake'], answer: 'banana', rejected: 'apple' })],
        ['L', dlgWhere({ a: MUM, c: kid('Tom'), question: "Where is Tom's teddy?", ask: "Mum, where's my teddy?", reply: "It's under your bed, Tom.", thing: 'teddy', of: 'bed', rels: ['on', 'under', 'nextto'], answer: 'under' })],
        ['L', number({ who: 'Tom', thing: 'crayon', n: 7, options: [6, 7, 1] })],
        ['L', spell({ name: 'Ben', his: true, options: ['Bob', 'Ben', 'Ken'] })],
        ['L', place({ furn: 'table box', zones: 'on table, under table, in box, nextto box', tray: [{ key: 'ball', art: 'ball:red' }, { key: 'duck', art: 'duck' }], obj: 'ball', rel: 'under', of: 'table' })],
        ['L', colour({ scene: S('table chair', ['ball under table', 'ball on chair', 'car nextto chair']), target: 't2', colour: 'blue' })],
        ['R', readWord('dog', ['duck', 'dog', 'fish'])],
        ['R', readPhrase({ n: 2, colour: 'red', art: 'apple', options: [[3, 'red'], [2, 'red'], [2, 'green']] })],
        ['R', yesno('The cat is under the table.', S('table chair', ['cat under table', 'ball:blue on chair']), true)],
        ['R', yesno('The kite is blue.', S('bed table', ['kite:green on bed', 'ball:blue under table']), false, 'ว่าวเป็นสีเขียว ลูกบอลต่างหากที่เป็นสีน้ำเงิน')],
        ['R', readText({ thing: 'bag', colour: 'blue', rel: 'on', of: 'bed', options: [['blue', 'on'], ['blue', 'under'], ['red', 'on']] })],
        ['R', storyWhat(story, 'on', 'table', ['cup', 'cake', 'ball'], 'cake')],
        ['R', storyColour(story, 'car', ['red', 'blue', 'yellow'], 'yellow')],
        ['W', wMissing('cat', ['o', 'a', 'u'])],
        ['W', wOrder('sun', ['u', 'n', 's'])],
        ['W', wOrder('fish', ['h', 'i', 'f', 's'])],
        ['W', wCopy('ball')],
        ['W', wAnswer('car')],
        ['S', place({ furn: 'chair bed', zones: 'on chair, under chair, on bed, nextto bed', tray: [{ key: 'duck', art: 'duck' }, { key: 'car', art: 'car:blue' }], obj: 'duck', rel: 'on', of: 'chair' }, 'S')],
        ['S', sScene('bird', 3, ['ball', 'apple'])],
        ['S', sCard('frog')],
        ['S', sSelf('How old are you?', ['Four.', "I'm four.", "I'm four years old."], '1 คะแนน: บอกอายุเป็นตัวเลขภาษาอังกฤษได้ เช่น Four. / I’m four. ไม่หักเรื่องสำเนียง · 0 คะแนน: ไม่ตอบ ตอบไม่ตรงคำถาม หรือตอบเป็นภาษาไทยอย่างเดียว')]
      ];
    },
    B: () => {
      const story = S('bed box', ['cat:orange on bed', 'teddy in box', 'ball:green nextto box', 'book:red under bed']);
      return [
        ['L', sound('goat', ['goat', 'coat', 'boat'])],
        ['L', sound('pear', ['chair', 'pear', 'bear'])],
        ['L', dlgWhat({ a: DAD, c: kid('Sue'), question: 'What does Sue want?', ask: 'Do you want your kite, Sue?', reply: 'No, Dad. I want my doll.', options: ['doll', 'kite', 'robot'], answer: 'doll', rejected: 'kite' })],
        ['L', dlgWhere({ a: DAD, c: kid('Sue'), question: "Where is Sue's cat?", ask: "Dad, where's my cat?", reply: "It's on the chair, Sue.", thing: 'cat', of: 'chair', rels: ['on', 'under', 'nextto'], answer: 'on' })],
        ['L', number({ who: 'Sue', thing: 'pencil', n: 5, options: [5, 4, 9] })],
        ['L', spell({ name: 'Kim', his: false, options: ['Kim', 'Tim', 'Kit'] })],
        ['L', place({ furn: 'bed chair', zones: 'on bed, under bed, on chair, nextto chair', tray: [{ key: 'book', art: 'book:green' }, { key: 'car', art: 'car:red' }], obj: 'book', rel: 'nextto', of: 'chair' })],
        ['L', colour({ scene: S('bed box', ['cat on bed', 'cat under bed', 'ball in box']), target: 't2', colour: 'yellow' })],
        ['R', readWord('cake', ['cake', 'cup', 'egg'])],
        ['R', readPhrase({ n: 3, colour: 'blue', art: 'car', options: [[3, 'blue'], [3, 'red'], [2, 'blue']] })],
        ['R', yesno('The dog is on the bed.', S('bed table', ['dog under bed', 'book:red on table']), false, 'หมาอยู่ใต้เตียง ไม่ได้อยู่บนเตียง')],
        ['R', yesno('The car is red.', S('table box', ['bag:yellow on table', 'car:red nextto box']), true)],
        ['R', readText({ thing: 'cat', colour: 'black', rel: 'under', of: 'chair', options: [['white', 'under'], ['black', 'on'], ['black', 'under']] })],
        ['R', storyWhat(story, 'in', 'box', ['teddy', 'cat', 'book'], 'teddy')],
        ['R', storyColour(story, 'ball', ['red', 'green', 'orange'], 'green')],
        ['W', wMissing('bed', ['i', 'a', 'e'])],
        ['W', wOrder('fox', ['x', 'o', 'f'])],
        ['W', wOrder('duck', ['c', 'u', 'k', 'd'])],
        ['W', wCopy('star')],
        ['W', wAnswer('egg')],
        ['S', place({ furn: 'box table', zones: 'in box, nextto box, on table, under table', tray: [{ key: 'ball', art: 'ball:blue' }, { key: 'apple', art: 'apple' }], obj: 'ball', rel: 'in', of: 'box' }, 'S')],
        ['S', sScene('flower', 4, ['fish', 'tree'])],
        ['S', sCard('rabbit')],
        ['S', sSelf("What's your favourite colour?", ['Blue.', 'Red.', 'My favourite colour is pink.', 'I like green.'], '1 คะแนน: บอกชื่อสีเป็นภาษาอังกฤษได้ 1 สี จะเป็นคำเดียวหรือประโยคก็ได้ ไม่หักเรื่องสำเนียง · 0 คะแนน: ไม่ตอบ ตอบไม่ใช่ชื่อสี หรือตอบเป็นภาษาไทยอย่างเดียว')]
      ];
    },
    C: () => {
      const story = S('sofa table', ['dog on sofa', 'shoe:blue under table', 'apple:red on table', 'hat:green nextto table']);
      return [
        ['L', sound('car', ['star', 'jar', 'car'])],
        ['L', sound('fan', ['fan', 'van', 'pan'])],
        ['L', dlgWhat({ a: GRANDMA, c: kid('Ben'), question: 'What does Ben want to see?', ask: 'Do you want to see the cats, Ben?', reply: 'No, Grandma. I want to see the rabbits!', options: ['cat', 'dog', 'rabbit'], answer: 'rabbit', rejected: 'cat' })],
        ['L', dlgWhere({ a: GRANDMA, c: kid('Ben'), question: "Where is Ben's kite?", ask: "Grandma, where's my kite?", reply: "It's next to the table, Ben.", thing: 'kite', of: 'table', rels: ['on', 'under', 'nextto'], answer: 'nextto' })],
        ['L', number({ who: 'Ben', thing: 'egg', n: 3, options: [2, 8, 3] })],
        ['L', spell({ name: 'Tom', his: true, options: ['Ted', 'Ron', 'Tom'] })],
        ['L', place({ furn: 'box table', zones: 'in box, nextto box, on table, under table', tray: [{ key: 'apple', art: 'apple' }, { key: 'teddy', art: 'teddy' }], obj: 'apple', rel: 'in', of: 'box' })],
        ['L', colour({ scene: S('box chair', ['car in box', 'car under chair', 'ball on chair']), target: 't1', colour: 'red' })],
        ['R', readWord('bird', ['ball', 'bus', 'bird'])],
        ['R', readPhrase({ n: 3, colour: 'pink', art: 'balloon', options: [[2, 'pink'], [3, 'blue'], [3, 'pink']] })],
        ['R', yesno('The ball is in the box.', S('box table', ['ball:green in box', 'cat nextto table']), true)],
        ['R', yesno('The bag is green.', S('chair table', ['bag:yellow on chair', 'hat:green on table']), false, 'กระเป๋าเป็นสีเหลือง หมวกต่างหากที่เป็นสีเขียว')],
        ['R', readText({ thing: 'car', colour: 'yellow', rel: 'nextto', of: 'box', options: [['yellow', 'in'], ['yellow', 'nextto'], ['red', 'nextto']] })],
        ['R', storyWhat(story, 'under', 'table', ['dog', 'shoe', 'apple'], 'shoe')],
        ['R', storyColour(story, 'hat', ['green', 'blue', 'red'], 'green')],
        ['W', wMissing('pig', ['a', 'o', 'i'])],
        ['W', wOrder('bag', ['g', 'a', 'b'])],
        ['W', wOrder('frog', ['o', 'g', 'r', 'f'])],
        ['W', wCopy('moon')],
        ['W', wAnswer('box')],
        ['S', place({ furn: 'bed chair', zones: 'on bed, under bed, on chair, nextto chair', tray: [{ key: 'cat', art: 'cat' }, { key: 'book', art: 'book:red' }], obj: 'cat', rel: 'under', of: 'bed' }, 'S')],
        ['S', sScene('apple', 3, ['car', 'kite'])],
        ['S', sCard('banana')],
        ['S', sSelf("What's your favourite animal?", ['Dogs.', 'A cat.', 'I like rabbits.', 'My favourite animal is the elephant.'], '1 คะแนน: บอกชื่อสัตว์เป็นภาษาอังกฤษได้ 1 ชนิด ไม่หักเรื่องสำเนียงหรือรูปพหูพจน์ · 0 คะแนน: ไม่ตอบ ตอบไม่ใช่ชื่อสัตว์ หรือตอบเป็นภาษาไทยอย่างเดียว')]
      ];
    },
    D: () => {
      const story = S('bed chair', ['duck:yellow on bed', 'bag:red nextto bed', 'cup:green on chair']);
      return [
        ['L', sound('frog', ['log', 'frog', 'dog'])],
        ['L', sound('clock', ['rock', 'lock', 'clock'])],
        ['L', dlgWhat({ a: MUM, c: kid('Kim'), question: 'What does Kim want?', ask: 'Do you want some cake, Kim?', reply: 'No, thank you. I want an orange.', options: ['orange', 'cake', 'egg'], answer: 'orange', rejected: 'cake' })],
        ['L', dlgWhere({ a: MUM, c: kid('Kim'), question: 'Where is the dog?', ask: "Mum, where's the dog?", reply: "It's on your bed, Kim!", thing: 'dog', of: 'bed', rels: ['under', 'on', 'nextto'], answer: 'on' })],
        ['L', number({ who: 'Kim', thing: 'book', n: 9, options: [5, 9, 4] })],
        ['L', spell({ name: 'Meg', his: false, options: ['Peg', 'Meg', 'Mel'] })],
        ['L', place({ furn: 'chair bed', zones: 'on chair, under chair, on bed, nextto bed', tray: [{ key: 'cat', art: 'cat' }, { key: 'ball', art: 'ball:yellow' }], obj: 'cat', rel: 'on', of: 'bed' })],
        ['L', colour({ scene: S('table', ['duck on table', 'duck nextto table', 'ball under table']), target: 't2', colour: 'green' })],
        ['R', readWord('kite', ['kite', 'key', 'car'])],
        ['R', readPhrase({ n: 2, colour: 'blue', art: 'fish', options: [[2, 'yellow'], [2, 'blue'], [3, 'blue']] })],
        ['R', yesno('The duck is next to the chair.', S('chair table', ['duck on chair', 'apple under table']), false, 'เป็ดอยู่บนเก้าอี้ ไม่ได้อยู่ข้าง ๆ')],
        ['R', yesno('The balloon is yellow.', S('bed chair', ['balloon:yellow on bed', 'car:blue under chair']), true)],
        ['R', readText({ thing: 'ball', colour: 'green', rel: 'in', of: 'box', options: [['blue', 'in'], ['green', 'nextto'], ['green', 'in']] })],
        ['R', storyWhat(story, 'nextto', 'bed', ['bag', 'duck', 'cup'], 'bag')],
        ['R', storyColour(story, 'cup', ['red', 'yellow', 'green'], 'green')],
        ['W', wMissing('dog', ['u', 'e', 'o'])],
        ['W', wOrder('pen', ['n', 'e', 'p'])],
        ['W', wOrder('book', ['k', 'o', 'b', 'o'])],
        ['W', wCopy('tree')],
        ['W', wAnswer('cow')],
        ['S', place({ furn: 'table box', zones: 'on table, under table, in box, nextto box', tray: [{ key: 'car', art: 'car:green' }, { key: 'duck', art: 'duck' }], obj: 'car', rel: 'nextto', of: 'box' }, 'S')],
        ['S', sScene('car', 4, ['ball', 'tree'])],
        ['S', sCard('train')],
        ['S', sSelf("What's your favourite food?", ['Rice.', 'Ice cream.', 'I like chicken.', 'My favourite food is pizza.'], '1 คะแนน: บอกชื่ออาหาร/ผลไม้เป็นภาษาอังกฤษได้ 1 อย่าง ไม่หักเรื่องสำเนียง · 0 คะแนน: ไม่ตอบ ตอบไม่ใช่อาหาร หรือตอบเป็นภาษาไทยอย่างเดียว')]
      ];
    },
    E: () => {
      const story = S('chair box', ['dog under chair', 'ball:blue in box', 'kite:red on chair']);
      return [
        ['L', sound('key', ['key', 'tree', 'bee'])],
        ['L', sound('ball', ['doll', 'ball', 'wall'])],
        ['L', dlgWhat({ a: DAD, c: kid('Max'), question: 'What does Max want?', ask: 'Do you want the ball, Max?', reply: 'No, thanks. I want the train.', options: ['ball', 'car', 'train'], answer: 'train', rejected: 'ball' })],
        ['L', dlgWhere({ a: DAD, c: kid('Max'), question: "Where is Max's shoe?", ask: "Dad, where's my shoe?", reply: "It's under the chair, Max.", thing: 'shoe', of: 'chair', rels: ['under', 'on', 'nextto'], answer: 'under' })],
        ['L', number({ who: 'Max', thing: 'car', n: 8, options: [3, 10, 8] })],
        ['L', spell({ name: 'Jim', his: true, options: ['Jim', 'Jen', 'Tim'] })],
        ['L', place({ furn: 'table chair', zones: 'on table, under table, on chair, under chair', tray: [{ key: 'cup', art: 'cup:red' }, { key: 'kite', art: 'kite:blue' }], obj: 'cup', rel: 'under', of: 'chair' })],
        ['L', colour({ scene: S('chair bed', ['hat on chair', 'hat on bed', 'ball under bed']), target: 't2', colour: 'pink' })],
        ['R', readWord('sun', ['star', 'sun', 'shoe'])],
        ['R', readPhrase({ n: 3, colour: 'yellow', art: 'star', options: [[3, 'yellow'], [3, 'green'], [2, 'yellow']] })],
        ['R', yesno('The book is on the sofa.', S('sofa table', ['book:blue on sofa', 'cat under table']), true)],
        ['R', yesno('The hat is red.', S('table box', ['hat:blue on table', 'ball:red in box']), false, 'หมวกเป็นสีน้ำเงิน ลูกบอลต่างหากที่เป็นสีแดง')],
        ['R', readText({ thing: 'duck', colour: 'yellow', rel: 'on', of: 'table', options: [['yellow', 'under'], ['yellow', 'on'], ['white', 'on']] })],
        ['R', storyWhat(story, 'under', 'chair', ['kite', 'ball', 'dog'], 'dog')],
        ['R', storyColour(story, 'kite', ['blue', 'red', 'brown'], 'red')],
        ['W', wMissing('cup', ['u', 'a', 'i'])],
        ['W', wOrder('hat', ['t', 'h', 'a'])],
        ['W', wOrder('cake', ['e', 'k', 'c', 'a'])],
        ['W', wCopy('doll')],
        ['W', wAnswer('cap')],
        ['S', place({ furn: 'sofa box', zones: 'on sofa, nextto sofa, in box, nextto box', tray: [{ key: 'teddy', art: 'teddy' }, { key: 'ball', art: 'ball:green' }], obj: 'teddy', rel: 'on', of: 'sofa' }, 'S')],
        ['S', sScene('fish', 3, ['duck', 'flower'])],
        ['S', sCard('flower')],
        ['S', sSelf("What's your name?", ['Ploy.', 'My name is Ploy.', "I'm Ploy."], '1 คะแนน: บอกชื่อตัวเอง (ชื่อเล่นก็ได้) เป็นคำเดียวหรือ My name is … / I’m … ไม่หักเรื่องสำเนียง · 0 คะแนน: ไม่ตอบ หรือตอบไม่ตรงคำถาม · ไม่ต้องพิมพ์ชื่อจริงของเด็กลงในแอป')]
      ];
    },
    F: () => {
      const story = S('bed table', ['rabbit on bed', 'ball:pink under table', 'cup:red on table']);
      return [
        ['L', sound('ten', ['hen', 'pen', 'ten'])],
        ['L', sound('spoon', ['spoon', 'balloon', 'moon'])],
        ['L', dlgWhat({ a: GRANDPA, c: kid('Lucy'), question: "What is Lucy's pet?", ask: 'Is your pet a dog, Lucy?', reply: 'No, Grandpa. My pet is a fish.', options: ['dog', 'fish', 'bird'], answer: 'fish', rejected: 'dog' })],
        ['L', dlgWhere({ a: GRANDPA, c: kid('Lucy'), question: "Where is Lucy's bag?", ask: "Grandpa, where's my bag?", reply: "It's next to the bed, Lucy.", thing: 'bag', of: 'bed', rels: ['on', 'under', 'nextto'], answer: 'nextto' })],
        ['L', number({ who: 'Lucy', thing: 'flower', n: 6, options: [6, 7, 2] })],
        ['L', spell({ name: 'Rob', his: true, options: ['Bob', 'Rod', 'Rob'] })],
        ['L', place({ furn: 'bed box', zones: 'on bed, nextto bed, in box, nextto box', tray: [{ key: 'doll', art: 'doll' }, { key: 'dog', art: 'dog' }], obj: 'doll', rel: 'nextto', of: 'bed' })],
        ['L', colour({ scene: S('chair box', ['book under chair', 'book in box', 'cup on chair']), target: 't1', colour: 'blue' })],
        ['R', readWord('hat', ['hen', 'cat', 'hat'])],
        ['R', readPhrase({ n: 3, colour: 'green', art: 'cup', options: [[2, 'green'], [3, 'red'], [3, 'green']] })],
        ['R', yesno('The teddy is under the chair.', S('chair bed', ['teddy on chair', 'ball:red under bed']), false, 'ตุ๊กตาหมีอยู่บนเก้าอี้ ไม่ได้อยู่ใต้เก้าอี้')],
        ['R', yesno('The cup is pink.', S('table chair', ['cup:pink on table', 'book:blue on chair']), true)],
        ['R', readText({ thing: 'hat', colour: 'red', rel: 'on', of: 'chair', options: [['red', 'on'], ['red', 'under'], ['green', 'on']] })],
        ['R', storyWhat(story, 'on', 'bed', ['ball', 'rabbit', 'cup'], 'rabbit')],
        ['R', storyColour(story, 'ball', ['red', 'blue', 'pink'], 'pink')],
        ['W', wMissing('map', ['e', 'o', 'a'])],
        ['W', wOrder('bus', ['s', 'u', 'b'])],
        ['W', wOrder('bird', ['d', 'r', 'i', 'b'])],
        ['W', wCopy('boat')],
        ['W', wAnswer('fan')],
        ['S', place({ furn: 'table chair', zones: 'on table, under table, on chair, under chair', tray: [{ key: 'apple', art: 'apple' }, { key: 'kite', art: 'kite:yellow' }], obj: 'apple', rel: 'on', of: 'table' }, 'S')],
        ['S', sScene('ball', 4, ['cat', 'flower'])],
        ['S', sCard('sheep')],
        ['S', sSelf("What's your favourite toy?", ['My car.', 'A doll.', 'I like my teddy.', 'Blocks.'], '1 คะแนน: บอกชื่อของเล่นเป็นภาษาอังกฤษได้ 1 อย่าง ไม่หักเรื่องสำเนียง · 0 คะแนน: ไม่ตอบ ตอบไม่ใช่ของเล่น หรือตอบเป็นภาษาไทยอย่างเดียว')]
      ];
    },
    G: () => {
      const story = S('bag chair', ['book:blue in bag', 'cat:black on chair', 'apple:green under chair']);
      return [
        ['L', sound('ship', ['sheep', 'ship', 'shop'])],
        ['L', sound('mice', ['mice', 'rice', 'dice'])],
        ['L', dlgWhat({ a: MUM, c: kid('Sam'), question: 'What does Sam want?', ask: 'Do you want some grapes, Sam?', reply: 'No, thank you. I want a carrot.', options: ['carrot', 'grapes', 'apple'], answer: 'carrot', rejected: 'grapes' })],
        ['L', dlgWhere({ a: MUM, c: kid('Sam'), question: "Where is Sam's cup?", ask: "Mum, where's my cup?", reply: "It's on the table, Sam.", thing: 'cup', of: 'table', rels: ['under', 'on', 'nextto'], answer: 'on' })],
        ['L', number({ who: 'Sam', thing: 'ball', n: 10, options: [2, 10, 7] })],
        ['L', spell({ name: 'Dot', his: false, options: ['Don', 'Dot', 'Tod'] })],
        ['L', place({ furn: 'box sofa', zones: 'in box, nextto box, on sofa, nextto sofa', tray: [{ key: 'robot', art: 'robot' }, { key: 'ball', art: 'ball:pink' }], obj: 'robot', rel: 'in', of: 'box' })],
        ['L', colour({ scene: S('sofa table', ['teddy on sofa', 'teddy under table', 'ball on table']), target: 't1', colour: 'red' })],
        ['R', readWord('book', ['box', 'book', 'cup'])],
        ['R', readPhrase({ n: 2, colour: 'pink', art: 'hat', options: [[2, 'blue'], [2, 'pink'], [3, 'pink']] })],
        ['R', yesno('The rabbit is next to the bed.', S('bed table', ['rabbit nextto bed', 'cup:red on table']), true)],
        ['R', yesno('The ball is green.', S('chair box', ['ball:red on chair', 'kite:green nextto box']), false, 'ลูกบอลเป็นสีแดง ว่าวต่างหากที่เป็นสีเขียว')],
        ['R', readText({ thing: 'teddy', colour: 'brown', rel: 'under', of: 'bed', options: [['brown', 'on'], ['white', 'under'], ['brown', 'under']] })],
        ['R', storyWhat(story, 'in', 'bag', ['cat', 'apple', 'book'], 'book')],
        ['R', storyColour(story, 'apple', ['green', 'blue', 'black'], 'green')],
        ['W', wMissing('hen', ['u', 'e', 'i'])],
        ['W', wOrder('van', ['n', 'v', 'a'])],
        ['W', wOrder('kite', ['t', 'i', 'e', 'k'])],
        ['W', wCopy('bear')],
        ['W', wAnswer('jar')],
        ['S', place({ furn: 'chair bed', zones: 'on chair, under chair, on bed, nextto bed', tray: [{ key: 'dog', art: 'dog' }, { key: 'cup', art: 'cup:green' }], obj: 'dog', rel: 'under', of: 'chair' }, 'S')],
        ['S', sScene('cat', 3, ['bird', 'tree'])],
        ['S', sCard('orange')],
        ['S', sSelf('How are you?', ["I'm fine.", 'Good.', "I'm happy.", 'Fine, thank you.'], '1 คะแนน: ตอบความรู้สึก/สบายดีเป็นภาษาอังกฤษได้ เช่น Fine. / I’m happy. ไม่หักเรื่องสำเนียง · 0 คะแนน: ไม่ตอบ ตอบไม่ตรงคำถาม หรือตอบเป็นภาษาไทยอย่างเดียว')]
      ];
    }
  };

  const SUPPLEMENT_SPECS = {
    A: [xOdd(['dog', 'cat', 'apple', 'cow'], 'apple', 'เป็นผลไม้ ส่วนที่เหลือเป็นสัตว์'), xOdd(['bus', 'car', 'van', 'egg'], 'egg', 'เป็นอาหาร ส่วนที่เหลือเป็นยานพาหนะ'), xAbc('A B _ D'), xAbc('d e _ g')],
    B: [xOdd(['car', 'banana', 'orange', 'pear'], 'car', 'เป็นยานพาหนะ ส่วนที่เหลือเป็นผลไม้'), xOdd(['pen', 'pig', 'pencil', 'crayon'], 'pig', 'เป็นสัตว์ ส่วนที่เหลือเป็นเครื่องเขียน'), xAbc('E F _ H'), xAbc('h i _ k')],
    C: [xOdd(['bus', 'car', 'train', 'frog'], 'frog', 'เป็นสัตว์ ส่วนที่เหลือเป็นยานพาหนะ'), xOdd(['rabbit', 'cup', 'spoon', 'pan'], 'rabbit', 'เป็นสัตว์ ส่วนที่เหลือเป็นของใช้ในครัว'), xAbc('J K _ M'), xAbc('m n _ p')],
    D: [xOdd(['cap', 'pig', 'coat', 'socks'], 'pig', 'เป็นสัตว์ ส่วนที่เหลือเป็นเสื้อผ้า'), xOdd(['duck', 'frog', 'robot', 'fish'], 'robot', 'เป็นของเล่น ส่วนที่เหลือเป็นสัตว์'), xAbc('N O _ Q'), xAbc('q r _ t')],
    E: [xOdd(['ball', 'kite', 'cake', 'doll'], 'cake', 'เป็นอาหาร ส่วนที่เหลือเป็นของเล่น'), xOdd(['apple', 'pear', 'orange', 'bed'], 'bed', 'เป็นเฟอร์นิเจอร์ ส่วนที่เหลือเป็นผลไม้'), xAbc('R S _ U'), xAbc('a b _ d')],
    F: [xOdd(['fish', 'grapes', 'carrot', 'banana'], 'fish', 'เป็นสัตว์ ส่วนที่เหลือเป็นผักผลไม้'), xOdd(['hat', 'tree', 'cap', 'coat'], 'tree', 'เป็นต้นไม้ ส่วนที่เหลือเป็นเครื่องแต่งกาย'), xAbc('S T _ V'), xAbc('k l _ n')],
    G: [xOdd(['bird', 'duck', 'hen', 'chair'], 'chair', 'เป็นเฟอร์นิเจอร์ ส่วนที่เหลือเป็นนก/สัตว์ปีก'), xOdd(['book', 'cat', 'dog', 'pig'], 'book', 'เป็นสิ่งของ ส่วนที่เหลือเป็นสัตว์'), xAbc('W X _ Z'), xAbc('t u _ w')]
  };

  /* ---------- examples (one per part, shared by every form, never scored) ---------- */
  const EXAMPLES = {
    L: Object.assign(sound('cap', ['can', 'cap', 'cat']), { id: 'EX-L', part: 'L', example: true }),
    R: Object.assign(readWord('tree', ['star', 'tree', 'train']), { id: 'EX-R', part: 'R', example: true }),
    W: Object.assign(wOrder('ant', ['t', 'a', 'n']), { id: 'EX-W', part: 'W', example: true }),
    S: Object.assign(sCard('cup'), { id: 'EX-S', part: 'S', example: true, audio: [seg('n', "Look. What's this?"), seg('k', "It's a cup.", { who: 'Child' })] }),
    X: Object.assign(xOdd(['cat', 'dog', 'cow', 'bus'], 'bus', 'เป็นยานพาหนะ'), { id: 'EX-X', part: 'X', example: true })
  };

  /* ---------- assemble forms ---------- */
  const FORMS = Object.keys(FORM_SPECS);
  const counters = {};
  function finish(form, part, it, idx) {
    const n = idx + 1;
    it.id = `${form}-${part}${String(n).padStart(2, '0')}`;
    it.form = form; it.part = part; it.n = n;
    it.instr = INSTR[it.type];
    it.skillName = SKILLS[it.skill];
    if (it.audio) it.script = scriptText(it.audio);
    if (part === 'X') it.supplement = true;
    return it;
  }
  const BANK = {};
  FORMS.forEach(form => {
    const rows = FORM_SPECS[form]();
    const byPart = { L: [], R: [], W: [], S: [] };
    rows.forEach(([part, it]) => byPart[part].push(it));
    const items = [];
    ['L', 'R', 'W', 'S'].forEach(part => byPart[part].forEach((it, i) => items.push(finish(form, part, it, i))));
    const supp = (SUPPLEMENT_SPECS[form] || []).map((it, i) => finish(form, 'X', it, i));
    BANK[form] = { id: form, items, supplement: supp };
  });
  Object.values(EXAMPLES).forEach(ex => { ex.instr = INSTR[ex.type]; ex.skillName = SKILLS[ex.skill]; if (ex.audio) ex.script = scriptText(ex.audio); });

  /* ---------- practice bank (separate from A–G; unlimited retries) ---------- */
  const PRACTICE_CATS = [
    { id: 'sounds', th: 'ฟังเสียงคล้าย', en: 'Sounds', icon: 'bee', skills: ['L-SOUND', 'L-DIAL'] },
    { id: 'numbers', th: 'ตัวเลขและชื่อสะกด', en: 'Numbers & names', icon: 'num:7', skills: ['L-NUM', 'L-SPELL'] },
    { id: 'places', th: 'in / on / under / next to', en: 'Where is it?', icon: 'box', skills: ['L-PLACE', 'S-ACT', 'L-DIAL'] },
    { id: 'colours', th: 'ฟังแล้วระบายสี', en: 'Colours', icon: 'crayon:green', skills: ['L-COLOUR'] },
    { id: 'words', th: 'อ่านคำและวลี', en: 'Read words', icon: 'book:blue', skills: ['R-WORD'] },
    { id: 'sentences', th: 'อ่านประโยค', en: 'Read sentences', icon: 'cat', skills: ['R-SENT', 'R-TEXT', 'R-STORY'] },
    { id: 'letters', th: 'เขียนและเรียงตัวอักษร', en: 'Letters', icon: 'pencil', skills: ['W-LETTER', 'W-ORDER', 'W-COPY', 'W-WORD'] },
    { id: 'speak', th: 'ฝึกพูด', en: 'Speaking', icon: 'mouth', skills: ['S-ACT', 'S-SCENE', 'S-CARD', 'S-SELF'] },
    { id: 'odd', th: 'ไม่เข้าพวก', en: 'Odd one out', icon: 'pig', extra: true, skills: ['X-ODD'] },
    { id: 'case', th: 'จับคู่ตัวใหญ่–ตัวเล็ก', en: 'Big & small letters', icon: 'star', extra: true, skills: ['X-ABC'] },
    { id: 'abc', th: 'ฝึก A–Z', en: 'A to Z', icon: 'map', extra: true, skills: ['X-ABC', 'W-LETTER'] }
  ];
  function caseMatch(letter, opts) {
    const toLower = letter === letter.toUpperCase();
    const ans = toLower ? letter.toLowerCase() : letter.toUpperCase();
    return {
      type: 'P.case', skill: 'X-ABC', ui: 'choice', optStyle: 'letter', text: letter, instr: toLower ? 'Find the small letter.' : 'Find the big letter.',
      options: opts.map(k => ({ key: k, text: k })), answer: ans, tags: ['abc'], check: { kind: 'case' }, explain: `${letter} คู่กับ ${ans}`
    };
  }
  function pSpeak(pic, q, model) {
    return {
      type: 'P.speak', skill: 'S-CARD', ui: 'speak', picture: pic, audio: [seg('n', q)], modelAudio: [seg('k', model, { who: 'Child' })],
      speak: { question: q, samples: [model], criteria: 'ฝึกพูด ไม่นับคะแนน' }, tags: ['speak'], check: { kind: 'practiceSpeak' }, explain: `ตัวอย่างคำตอบ: ${model}`
    };
  }
  const PRACTICE_SPECS = {
    sounds: [sound('house', ['mouse', 'house', 'mouth']), sound('snake', ['cake', 'snake', 'lake']), sound('three', ['three', 'tree', 'tea']), sound('train', ['rain', 'train', 'plane']), sound('bug', ['bus', 'bun', 'bug'])],
    numbers: [number({ who: 'Nina', thing: 'egg', n: 4, options: [4, 5, 1] }), number({ who: 'Pam', thing: 'kite', n: 2, options: [10, 2, 3] }), number({ who: 'Leo', thing: 'bag', n: 1, options: [7, 4, 1] }),
      spell({ name: 'Sam', his: true, options: ['Sam', 'Pam', 'Sid'] }), spell({ name: 'Lily', his: false, options: ['Lucy', 'Lily', 'Lisa'] }), spell({ name: 'Nick', his: true, options: ['Rick', 'Nina', 'Nick'] })],
    places: [place({ furn: 'box chair', zones: 'in box, nextto box, on chair, under chair', tray: [{ key: 'cat', art: 'cat' }, { key: 'apple', art: 'apple' }], obj: 'cat', rel: 'in', of: 'box' }),
      place({ furn: 'table bed', zones: 'on table, under table, on bed, under bed', tray: [{ key: 'duck', art: 'duck' }, { key: 'book', art: 'book:blue' }], obj: 'duck', rel: 'under', of: 'table' }),
      place({ furn: 'bed chair', zones: 'on bed, under bed, on chair, nextto chair', tray: [{ key: 'kite', art: 'kite:green' }, { key: 'cup', art: 'cup:pink' }], obj: 'kite', rel: 'on', of: 'bed' }),
      place({ furn: 'sofa table', zones: 'on sofa, nextto sofa, on table, under table', tray: [{ key: 'robot', art: 'robot' }, { key: 'teddy', art: 'teddy' }], obj: 'robot', rel: 'nextto', of: 'sofa' }),
      place({ furn: 'table box', zones: 'on table, under table, in box, nextto box', tray: [{ key: 'shoe', art: 'shoe:blue' }, { key: 'egg', art: 'egg' }], obj: 'egg', rel: 'on', of: 'table' })],
    colours: [colour({ scene: S('table box', ['balloon on table', 'balloon nextto box', 'cat in box']), target: 't1', colour: 'red' }),
      colour({ scene: S('bed chair', ['dog on bed', 'dog under bed', 'ball on chair']), target: 't2', colour: 'green' }),
      colour({ scene: S('chair table', ['kite on chair', 'kite nextto table', 'cup on table']), target: 't2', colour: 'yellow' }),
      colour({ scene: S('box sofa', ['fish in box', 'fish on sofa', 'hat nextto sofa']), target: 't1', colour: 'blue' })],
    words: [readWord('cow', ['cat', 'cow', 'car']), readWord('pig', ['pig', 'pen', 'bus']), readWord('egg', ['ant', 'apple', 'egg']),
      readPhrase({ n: 2, colour: 'yellow', art: 'ball', options: [[2, 'yellow'], [2, 'red'], [4, 'yellow']] }), readPhrase({ n: 3, colour: 'red', art: 'flower', options: [[2, 'red'], [3, 'red'], [3, 'pink']] })],
    sentences: [yesno('The dog is in the box.', S('box chair', ['dog in box', 'ball:red on chair']), true), yesno('The apple is on the chair.', S('chair bed', ['apple under chair', 'cat on bed']), false, 'แอปเปิลอยู่ใต้เก้าอี้'),
      yesno('The bag is red.', S('table chair', ['bag:red on table', 'cup:yellow on chair']), true), yesno('The cat is next to the sofa.', S('sofa box', ['cat on sofa', 'ball:blue in box']), false, 'แมวอยู่บนโซฟา'),
      readText({ thing: 'kite', colour: 'pink', rel: 'on', of: 'table', options: [['pink', 'under'], ['pink', 'on'], ['blue', 'on']] })],
    letters: [wMissing('can', ['a', 'o', 'i']), wOrder('bug', ['g', 'u', 'b']), wOrder('milk', ['l', 'i', 'k', 'm']), wCopy('rain'), wAnswer('bee')],
    speak: [pSpeak({ art: 'cat', card: true }, "What's this?", "It's a cat."), pSpeak({ art: 'apple:red', card: true }, 'What colour is it?', "It's red."),
      pSpeak({ field: [{ art: 'ball' }, { art: 'tree' }, { art: 'ball' }] }, 'How many balls can you see?', 'Two.'), pSpeak({ art: 'icecream', card: true }, 'Do you like ice cream?', 'Yes, I do.')],
    odd: [xOdd(['cow', 'pig', 'sheep', 'cake'], 'cake', 'เป็นอาหาร'), xOdd(['apple', 'banana', 'hat', 'grapes'], 'hat', 'เป็นเครื่องแต่งกาย'), xOdd(['rabbit', 'car', 'bus', 'van'], 'rabbit', 'เป็นสัตว์'),
      xOdd(['book', 'pen', 'fish', 'pencil'], 'fish', 'เป็นสัตว์'), xOdd(['shoe', 'socks', 'coat', 'carrot'], 'carrot', 'เป็นผัก')],
    case: [caseMatch('B', ['d', 'b', 'p']), caseMatch('G', ['q', 'j', 'g']), caseMatch('M', ['m', 'n', 'w']), caseMatch('R', ['n', 'r', 'h']), caseMatch('e', ['A', 'C', 'E']), caseMatch('t', ['T', 'F', 'L'])],
    abc: [xAbc('B C _ E'), xAbc('F G _ I'), xAbc('O P _ R'), xAbc('c d _ f'), xAbc('g h _ j'), xAbc('u v _ x')]
  };
  const PRACTICE = {};
  PRACTICE_CATS.forEach(cat => {
    PRACTICE[cat.id] = (PRACTICE_SPECS[cat.id] || []).map((it, i) => {
      it.id = `P-${cat.id}-${i + 1}`; it.practice = true; it.cat = cat.id; it.part = it.type[0] === 'P' ? (it.type === 'P.speak' ? 'S' : 'X') : it.type[0];
      it.instr = it.instr || INSTR[it.type] || (it.type === 'P.speak' ? 'Listen and answer.' : '');
      it.skillName = SKILLS[it.skill];
      if (it.audio) it.script = scriptText(it.audio);
      // practice: reading/hint audio for reading items
      if (!it.audio && it.text && it.type !== 'P.case') it.hintAudio = [seg('n', it.text)];
      return it;
    });
  });

  Object.assign(L, {
    FORMS, BANK, EXAMPLES, PRACTICE, PRACTICE_CATS, SKILLS, PARTS, PREP_EN, PREP_TH, FURN_TH, COLOUR_TH, NUM, PALETTE,
    MODE_TH, scriptText, word, plural, an
  });
})();
