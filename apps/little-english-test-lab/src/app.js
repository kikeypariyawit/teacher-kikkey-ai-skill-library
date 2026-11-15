/* Little English Test Lab — application.
 * Plain JavaScript, no build step, no network calls. All results stay in this
 * browser's localStorage (key "letl.v1"). Nothing is sent anywhere.
 */
(function () {
  'use strict';
  const L = globalThis.LETL;
  const $app = document.getElementById('app');
  const IN_ARTIFACT = !!(window.claude && typeof window.claude.use === 'function');
  const STORE_KEY = 'letl.v1';
  const VIEW_KEY = 'letl.view';
  const MAIN_PARTS = ['L', 'R', 'W', 'S'];
  const ASSIST_TYPES = [
    { id: 'read', th: 'ผู้ใหญ่อ่านโจทย์/ข้อความให้ฟัง', counts: true },
    { id: 'translate', th: 'แปลหรืออธิบายเป็นภาษาไทย', counts: true },
    { id: 'hint', th: 'ชี้นำหรือใบ้คำตอบ', counts: true },
    { id: 'operate', th: 'ผู้ใหญ่ช่วยกด/ช่วยพิมพ์', counts: true },
    { id: 'extra', th: 'เปิดเสียงเกินจำนวนที่กำหนด', counts: true },
    { id: 'other', th: 'ตัวช่วยอื่น ๆ', counts: true },
    { id: 'script', th: 'ผู้ใหญ่อ่านสคริปต์แทนเสียงเครื่อง (เสียงเครื่องใช้ไม่ได้)', counts: false }
  ];
  const TH_DIGITS = ['ศูนย์', 'หนึ่ง', 'สอง', 'สาม', 'สี่', 'ห้า', 'หก', 'เจ็ด', 'แปด', 'เก้า'];

  /* =========================================================== storage */
  let storageOK = true;
  function freshDB() {
    return { v: 1, createdAt: Date.now(), settings: { plays: 2, breaks: true, supplement: false, rate: 0.85, voiceURI: '' }, attempts: {}, practice: { stats: {}, log: [] } };
  }
  function loadDB() {
    try {
      const t = '__letl_test__'; localStorage.setItem(t, '1'); localStorage.removeItem(t);
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return freshDB();
      const d = JSON.parse(raw);
      const base = freshDB();
      d.settings = Object.assign(base.settings, d.settings || {});
      d.attempts = d.attempts || {}; d.practice = Object.assign(base.practice, d.practice || {});
      return d;
    } catch (e) { storageOK = false; return freshDB(); }
  }
  function saveDB() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(DB)); storageOK = true; } catch (e) { storageOK = false; }
  }
  let DB = loadDB();
  const sget = (k) => { try { return JSON.parse(sessionStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const sset = (k, v) => { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } };

  /* =========================================================== helpers */
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtDate = (t) => t ? new Date(t).toLocaleString('th-TH', { day: 'numeric', month: 'short', year: '2-digit', hour: '2-digit', minute: '2-digit' }) : '–';
  const fmtDay = (t) => t ? new Date(t).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: '2-digit' }) : '–';
  const isoDate = (t) => t ? new Date(t).toISOString() : '';
  const shuffle = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const allItemsOf = (f) => L.BANK[f].items.concat(L.BANK[f].supplement);
  const itemById = (id) => {
    if (id.startsWith('EX-')) return Object.values(L.EXAMPLES).find(x => x.id === id);
    if (id.startsWith('P-')) return Object.values(L.PRACTICE).flat().find(x => x.id === id);
    return allItemsOf(id.split('-')[0]).find(x => x.id === id);
  };
  const partTh = (p) => L.PARTS[p].th;

  /* =========================================================== icons */
  const ICON = {
    home: '<path d="M3 11 12 3l9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
    pause: '<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>',
    left: '<path d="M15 5l-7 7 7 7"/>', right: '<path d="M9 5l7 7-7 7"/>',
    speaker: '<path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19 6a8.5 8.5 0 0 1 0 12"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
    star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8 6.8 19.6l1-5.8L3.5 9.7l5.9-.8z" fill="currentColor"/>',
    ear: '<path d="M7 10a5 5 0 1 1 10 0c0 3-3 4-3 7a3 3 0 0 1-6 0"/><path d="M10 10a2 2 0 1 1 4 0"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/><path d="M8 7h7M8 11h5"/>',
    pencil: '<path d="M4 20l1-5L16 4l4 4L9 19z"/><path d="M14 6l4 4"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
    puzzle: '<path d="M4 8h4a2 2 0 1 1 4 0h4v4a2 2 0 1 1 0 4v4H4z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
    down: '<path d="M12 4v11"/><path d="M7 10l5 5 5-5"/><path d="M5 20h14"/>',
    chart: '<path d="M4 20V4"/><path d="M4 20h16"/><path d="M7 15l4-4 3 3 5-6"/>',
    bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>',
    bksp: '<path d="M8 5h12v14H8l-6-7z"/><path d="M11 9l6 6M17 9l-6 6"/>',
    hand: '<path d="M9 11V5a1.5 1.5 0 0 1 3 0v5"/><path d="M12 10V4a1.5 1.5 0 0 1 3 0v6"/><path d="M15 10V6a1.5 1.5 0 0 1 3 0v7c0 4-2.5 7-6 7s-5-2-6.5-4.5L4 13a1.5 1.5 0 0 1 2.5-1.5L9 14"/>',
    send: '<path d="M4 12 20 4l-6 16-3-7z"/>', refresh: '<path d="M20 11a8 8 0 1 0-2 6"/><path d="M20 5v6h-6"/>'
  };
  const ui = (name, cls) => `<svg viewBox="0 0 24 24" class="uic${cls ? ' ' + cls : ''}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[name]}</svg>`;
  const PART_ICON = { L: 'ear', R: 'book', W: 'pencil', S: 'chat', X: 'puzzle' };
  const brandMark = () => `<svg viewBox="0 0 64 64" class="brand-mark" aria-hidden="true"><rect x="2" y="2" width="60" height="60" rx="18" fill="#2459D6"/><text x="32" y="42" text-anchor="middle" font-family="Andika, Arial, sans-serif" font-weight="700" font-size="25" fill="#fff">ABC</text><circle cx="51" cy="13" r="6" fill="#FFC93C"/></svg>`;

  /* =========================================================== audio */
  const Speech = (function () {
    const synth = window.speechSynthesis;
    const ok = !!(synth && window.SpeechSynthesisUtterance);
    let voices = []; let session = 0; let fileEl = null; let unlocked = false;
    function loadVoices() { try { voices = (synth.getVoices() || []).filter(v => /^en([-_]|$)/i.test(v.lang)); } catch (e) { voices = []; } }
    if (ok) { loadVoices(); try { synth.addEventListener('voiceschanged', loadVoices); } catch (e) { synth.onvoiceschanged = loadVoices; } }
    const FEMALE = /samantha|karen|moira|tessa|serena|victoria|fiona|kate|susan|allison|ava|zoe|aria|jenny|libby|sonia|female|google us english|google uk english female/i;
    const MALE = /daniel|alex\b|fred|oliver|arthur|aaron|guy|ryan|google uk english male|rishi|gordon|male/i;
    function pick(role) {
      const pool = voices.filter(v => v.localService).length ? voices.filter(v => v.localService) : voices;
      const chosen = DB.settings.voiceURI && voices.find(v => v.voiceURI === DB.settings.voiceURI);
      const main = pool.filter(v => /en[-_](US|GB|AU|IE|CA|NZ)/i.test(v.lang));
      const base = chosen || main.find(v => FEMALE.test(v.name) && !/male/i.test(v.name.replace(/female/i, ''))) || main[0] || pool[0] || null;
      if (role === 'm') { const m = main.find(v => MALE.test(v.name) && !FEMALE.test(v.name)) || pool.find(v => MALE.test(v.name) && !FEMALE.test(v.name)); return m ? { voice: m, pitch: 0.95 } : { voice: base, pitch: 0.7 }; }
      if (role === 'k') return { voice: base, pitch: 1.4 };
      if (role === 'w') return { voice: base, pitch: 1.08 };
      return { voice: base, pitch: 1 };
    }
    function unlock() {
      if (unlocked) return; unlocked = true;
      try { // a 0.1 s silent clip helps some iPhones route speech when the device starts muted
        const n = 800, buf = new Uint8Array(44 + n), dv = new DataView(buf.buffer);
        const w = (o, s) => { for (let i = 0; i < s.length; i++) buf[o + i] = s.charCodeAt(i); };
        w(0, 'RIFF'); dv.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
        dv.setUint32(24, 8000, true); dv.setUint32(28, 8000, true); dv.setUint16(32, 1, true); dv.setUint16(34, 8, true); w(36, 'data'); dv.setUint32(40, n, true); buf.fill(128, 44);
        const a = new Audio(URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }))); a.volume = 0; const pr = a.play(); if (pr && pr.catch) pr.catch(() => {});
      } catch (e) { /* ignore */ }
    }
    function stop() {
      session++;
      if (fileEl) { try { fileEl.pause(); } catch (e) { /* ignore */ } fileEl = null; }
      if (ok) { try { if (synth.speaking || synth.pending) synth.cancel(); } catch (e) { /* ignore */ } }
    }
    // cb: onStart(), onEnd(), onFail(reason)  — onFail = nothing was heard (do not count the play)
    function speakSegs(segs, cb, my) {
      if (!ok) { cb.onFail && cb.onFail('unsupported'); return; }
      let started = false, done = false, i = 0, segTimer = null;
      const finish = (good) => {
        if (done || my !== session) return; done = true; clearTimeout(startTimer); clearTimeout(segTimer);
        if (good) cb.onEnd && cb.onEnd(); else cb.onFail && cb.onFail(started ? 'error' : 'nostart');
      };
      const startTimer = setTimeout(() => { if (!started) { try { synth.cancel(); } catch (e) { /* ignore */ } finish(false); } }, 3500);
      function next() {
        if (my !== session || done) return;
        if (i >= segs.length) { finish(true); return; }
        const s = segs[i++];
        const u = new SpeechSynthesisUtterance(s.t);
        const p = pick(s.v || 'n');
        if (p.voice) { u.voice = p.voice; u.lang = p.voice.lang; } else u.lang = 'en-US';
        u.pitch = p.pitch; u.rate = Math.max(0.5, Math.min(1.2, (DB.settings.rate || 0.85) * (s.spell ? 0.85 : 1)));
        let ended = false;
        u.onstart = () => { if (!started) { started = true; clearTimeout(startTimer); cb.onStart && cb.onStart(); } };
        u.onend = () => { if (ended) return; ended = true; clearTimeout(segTimer); setTimeout(next, s.spell ? 420 : 280); };
        u.onerror = (ev) => { if (ended) return; ended = true; clearTimeout(segTimer); const er = ev && ev.error; if (er === 'interrupted' || er === 'canceled') return; finish(false); };
        clearTimeout(segTimer);
        segTimer = setTimeout(() => { if (!ended && started) { ended = true; next(); } }, 2500 + s.t.split(/\s+/).length * 800);
        try { synth.speak(u); } catch (e) { finish(false); }
      }
      try { if (synth.paused) synth.resume(); } catch (e) { /* ignore */ }
      next();
    }
    function play(segs, cb, fileUrl) {
      stop(); unlock(); const my = ++session;
      if (fileUrl) {
        let started = false;
        try {
          const a = new Audio(fileUrl); fileEl = a;
          a.onplaying = () => { if (!started && my === session) { started = true; cb.onStart && cb.onStart(); } };
          a.onended = () => { if (my === session) cb.onEnd && cb.onEnd(); };
          a.onerror = () => { if (my !== session) return; if (!started) speakSegs(segs, cb, my); else cb.onFail && cb.onFail('error'); };
          const pr = a.play(); if (pr && pr.catch) pr.catch(() => { if (my === session && !started) speakSegs(segs, cb, my); });
          return;
        } catch (e) { /* fall through to speech */ }
      }
      speakSegs(segs, cb, my);
    }
    return { ok: () => ok, play, stop, voices: () => voices, reload: loadVoices, unlock };
  })();
  const AUDIO_FILES = L.AUDIO_FILES || {}; // optional { itemId: 'audio/A-L01.mp3' }

  /* =========================================================== UI state */
  const UIS = { view: 'home', form: null, ptab: 'summary', pform: null, sel: null, crayon: null, playing: null, fail: null, overlay: null, practice: null, toast: null, pnote: {} };
  function setView(v, extra) {
    Speech.stop(); UIS.playing = null; UIS.fail = null; UIS.sel = null; UIS.crayon = null;
    Object.assign(UIS, { view: v }, extra || {});
    sset(VIEW_KEY, { view: UIS.view, form: UIS.form, ptab: UIS.ptab, pform: UIS.pform });
    render(true);
  }
  let toastTimer = null;
  function toast(msg) { UIS.toast = msg; render(); clearTimeout(toastTimer); toastTimer = setTimeout(() => { UIS.toast = null; render(); }, 2600); }

  /* =========================================================== attempts */
  function att(f) { return DB.attempts[f] || null; }
  function formStatus(f) {
    const a = att(f); if (a) return a.status;
    const i = L.FORMS.indexOf(f);
    if (i === 0) return 'available';
    const prev = att(L.FORMS[i - 1]);
    return prev && prev.status === 'submitted' ? 'available' : 'locked';
  }
  function currentForm() { return L.FORMS.find(f => formStatus(f) === 'in_progress') || L.FORMS.find(f => formStatus(f) === 'available') || null; }
  function steps(a) {
    const parts = MAIN_PARTS.concat(a.includeSupplement ? ['X'] : []);
    const out = [];
    parts.forEach(p => {
      out.push({ k: 'intro', part: p });
      out.push({ k: 'example', part: p, id: L.EXAMPLES[p].id });
      const list = p === 'X' ? L.BANK[a.form].supplement : L.BANK[a.form].items.filter(it => it.part === p);
      list.forEach((it, i) => out.push({ k: 'item', part: p, id: it.id, n: i + 1, of: list.length }));
    });
    out.push({ k: 'review' });
    return out;
  }
  function touch(a) { const now = Date.now(); if (a.lastActive && now - a.lastActive < 90000) a.activeMs = (a.activeMs || 0) + (now - a.lastActive); a.lastActive = now; a.updatedAt = now; }
  function startForm(f) {
    if (formStatus(f) !== 'available') return;
    DB.attempts[f] = { form: f, status: 'in_progress', startedAt: Date.now(), updatedAt: Date.now(), step: 0, answers: {}, plays: {}, audioFails: {}, seen: {}, assist: {}, assistConfirmed: false, speaking: {}, includeSupplement: !!DB.settings.supplement, activeMs: 0, lastActive: Date.now() };
    saveDB(); setView('exam', { form: f });
  }
  function editable(a) { return a && a.status === 'in_progress'; }
  function setAnswer(it, val) {
    const a = att(UIS.form); if (!editable(a)) return;
    a.answers[it.id] = val; touch(a); saveDB();
  }

  /* =========================================================== scoring */
  function tilesStr(it, v) { return (v || []).map(i => (i === null || i === undefined) ? '_' : it.tiles[i]).join(''); }
  function norm(it, s) { s = String(s || '').trim(); return it.keyCase === 'upper' ? s.toUpperCase() : s.toLowerCase(); }
  function isAnswered(it, v) {
    switch (it.ui) {
      case 'choice': return v !== undefined && v !== null;
      case 'yesno': return typeof v === 'boolean';
      case 'place': return !!(v && v.zone);
      case 'colour': return !!(v && v.colour && v.thing);
      case 'tiles': return Array.isArray(v) && v.length > 0 && v.every(x => x !== null && x !== undefined);
      case 'keys': return !!(v && String(v).length);
      default: return false;
    }
  }
  function isPartial(it, v) { return it.ui === 'tiles' && Array.isArray(v) && v.some(x => x !== null && x !== undefined) && !isAnswered(it, v); }
  function isCorrect(it, v) {
    switch (it.ui) {
      case 'choice': return v === it.answer;
      case 'yesno': return v === it.answer;
      case 'place': return !!v && v.obj === it.answer.obj && v.zone === it.answer.zone;
      case 'colour': return !!v && v.thing === it.answer.thing && v.colour === it.answer.colour;
      case 'tiles': return it.type === 'W.missing' ? tilesStr(it, v) === it.answer : tilesStr(it, v) === it.answer;
      case 'keys': return it.accept.map(x => norm(it, x)).includes(norm(it, v));
      default: return false;
    }
  }
  function assistOf(a, id) { return (a.assist || {})[id] || null; }
  function isAssisted(a, id) { const r = assistOf(a, id); return !!(r && (r.types || []).some(t => (ASSIST_TYPES.find(x => x.id === t) || {}).counts)); }
  function itemSeen(a, it) { return it.ui === 'speak' ? !!a.seen[it.id] : (it.ui === 'place' && it.part === 'S' ? isAnswered(it, a.answers[it.id]) : isAnswered(it, a.answers[it.id])); }

  function result(f) {
    const a = att(f); if (!a) return null;
    const r = { form: f, status: a.status, a, parts: {}, auto: 0, autoInd: 0, autoMax: 20, speak: 0, speakPending: 0, total: null, items: {}, assisted: 0, confirmed: !!a.assistConfirmed, answered: 0, supp: null };
    MAIN_PARTS.forEach(p => { r.parts[p] = { c: 0, ind: 0, max: L.PARTS[p].max, pending: 0 }; });
    L.BANK[f].items.forEach(it => {
      const v = a.answers[it.id]; let res;
      if (it.part === 'S') { const sp = (a.speaking || {})[it.id]; res = sp && sp.score === 1 ? 'correct' : (sp && sp.score === 0 ? 'wrong' : 'pending'); if (res === 'pending') r.parts.S.pending++; }
      else res = isAnswered(it, v) || isPartial(it, v) ? (isCorrect(it, v) ? 'correct' : 'wrong') : 'blank';
      if (itemSeen(a, it)) r.answered++;
      const assisted = isAssisted(a, it.id); if (assisted) r.assisted++;
      const indep = res === 'correct' && !assisted;
      r.items[it.id] = { res, assisted, indep };
      if (res === 'correct') { r.parts[it.part].c++; if (!assisted) r.parts[it.part].ind++; }
    });
    r.auto = r.parts.L.c + r.parts.R.c + r.parts.W.c;
    r.autoInd = r.parts.L.ind + r.parts.R.ind + r.parts.W.ind;
    r.speak = r.parts.S.c;
    r.total = r.parts.S.pending === 0 ? r.auto + r.speak : null;
    if (a.includeSupplement) {
      const s = { c: 0, max: L.BANK[f].supplement.length, ind: 0 };
      L.BANK[f].supplement.forEach(it => { const v = a.answers[it.id]; const ok = isCorrect(it, v); const as = isAssisted(a, it.id); r.items[it.id] = { res: isAnswered(it, v) ? (ok ? 'correct' : 'wrong') : 'blank', assisted: as, indep: ok && !as }; if (ok) { s.c++; if (!as) s.ind++; } });
      r.supp = s;
    }
    return r;
  }

  /* ---------- diagnosis → 1–2 skills to practise ---------- */
  function optionMiss(it, v) { const o = (it.options || []).find(x => x.key === v); return o ? o.miss : null; }
  function diagnose(f) {
    const a = att(f); const r = result(f); if (!r || a.status !== 'submitted') return [];
    const prepTotal = {}, prepWrong = {}, colourTotal = { n: 0, w: 0 }; const miss = {}; const examples = {};
    const add = (k, ex) => { miss[k] = (miss[k] || 0) + 1; if (ex && !examples[k]) examples[k] = ex; };
    L.BANK[f].items.forEach(it => {
      const v = a.answers[it.id]; const res = r.items[it.id].res;
      const preps = (it.tags || []).filter(t => t.startsWith('prep:')).map(t => t.slice(5));
      const hasColour = (it.tags || []).some(t => t.startsWith('colour:'));
      let prepFail = false, colourFail = false;
      if (res === 'wrong' || res === 'blank') {
        if (it.ui === 'place') { if (v && v.obj === it.answer.obj) prepFail = true; else add('noun'); }
        else if (it.ui === 'colour') { if (!v) add('blank-colour'); else { if (v.thing !== it.answer.thing) prepFail = true; if (v.colour !== it.answer.colour) colourFail = true; } }
        else if (it.ui === 'choice') {
          const m = optionMiss(it, v);
          if (m === 'prep') prepFail = true; else if (m === 'colour') colourFail = true;
          else if (m === 'sound') add('sound', `${it.answer} / ${v}`);
          else if (m === 'number') add('number', `ได้ยิน ${L.NUM[+it.answer]} แต่เลือก ${v}`);
          else if (m === 'spell') add('spell', `${it.answer} / ${v}`);
          else if (m === 'initial') add('initial', `เลือก ${v} แทน ${it.answer}`);
          else if (m === 'reject') add('reject', `เลือก ${v} ที่ถูกปฏิเสธ`);
          else if (it.part === 'R') add('reading');
          else if (it.part === 'L') add('listening');
        } else if (it.ui === 'yesno') { add('sentence'); if (preps.length) preps.forEach(p => { prepWrong[p] = (prepWrong[p] || 0) + 1; }); }
        else if (it.ui === 'tiles') add(it.type === 'W.order' ? 'order' : 'letter');
        else if (it.ui === 'keys') add(it.type === 'W.copy' ? 'copy' : 'spellword');
        if (it.part === 'S' && res === 'wrong') add('speak', it.speak && it.speak.question);
      }
      if (prepFail) preps.forEach(p => { prepWrong[p] = (prepWrong[p] || 0) + 1; });
      preps.forEach(p => { prepTotal[p] = (prepTotal[p] || 0) + 1; });
      if (hasColour) { colourTotal.n++; if (colourFail) colourTotal.w++; }
      if (colourFail) add('colour');
      if (prepFail) add('prep');
    });
    const out = [];
    const badPreps = Object.keys(prepWrong).filter(p => prepWrong[p] > 0).map(p => L.PREP_EN[p]);
    if (miss.prep || (miss.sentence && badPreps.length)) {
      const colourOK = colourTotal.n > 0 && colourTotal.w === 0;
      out.push({ w: (miss.prep || 0) + 0.5, cat: 'places', text: colourOK ? `รู้ชื่อสีแล้ว แต่ยังเลือกของ/ตำแหน่งผิดเมื่อโจทย์ใช้ ${badPreps.join(' / ')}` : `ยังสับสนคำบอกตำแหน่ง ${badPreps.join(' / ')}` });
    }
    if (miss.colour) out.push({ w: miss.colour, cat: 'colours', text: 'ยังสับสนชื่อสีเมื่อต้องฟังหรืออ่านเป็นภาษาอังกฤษ' });
    if (miss.sound) out.push({ w: miss.sound, cat: 'sounds', text: `ยังแยกเสียงคำที่คล้ายกันไม่ได้ (${examples.sound})` });
    if (miss.reject) out.push({ w: miss.reject, cat: 'sounds', text: 'ฟังบทสนทนาแล้วเลือกของที่ตัวละครปฏิเสธ — ยังจับคำว่า “No … I want …” ไม่ได้' });
    if (miss.number) out.push({ w: miss.number, cat: 'numbers', text: `ฟังตัวเลขยังสับสน (${examples.number})` });
    if (miss.spell) out.push({ w: miss.spell, cat: 'numbers', text: `ฟังชื่อที่สะกดทีละตัวยังจับตัวอักษรไม่ครบ (${examples.spell})` });
    if (miss.initial) out.push({ w: miss.initial + 0.2, cat: 'words', text: `อ่านคำโดยเดาจากตัวอักษรตัวแรก (${examples.initial})` });
    if (miss.reading) out.push({ w: miss.reading, cat: 'words', text: 'อ่านคำ/วลียังไม่แม่น' });
    if (miss.sentence) out.push({ w: miss.sentence, cat: 'sentences', text: 'อ่านประโยคแล้วเทียบกับภาพยังไม่แม่น (ใช่/ไม่ใช่)' });
    if (miss.order) out.push({ w: miss.order, cat: 'letters', text: 'รู้จักตัวอักษรแต่ยังเรียงเป็นคำไม่ได้' });
    if (miss.letter) out.push({ w: miss.letter, cat: 'letters', text: 'ยังเลือกสระที่หายไปในคำไม่ได้' });
    if (miss.copy) out.push({ w: miss.copy, cat: 'letters', text: 'ยังคัดลอกคำตามแบบได้ไม่ครบ' });
    if (miss.spellword) out.push({ w: miss.spellword, cat: 'letters', text: 'ยังสะกดคำจากภาพเองไม่ได้' });
    if (miss.speak) out.push({ w: miss.speak, cat: 'speak', text: `ยังตอบคำถามพูดเป็นภาษาอังกฤษไม่ได้ (${examples.speak})` });
    if (miss.listening) out.push({ w: miss.listening, cat: 'sounds', text: 'ฟังแล้วเลือกคำตอบยังไม่แม่น' });
    if (miss.noun) out.push({ w: miss.noun, cat: 'places', text: 'ฟังคำสั่งแล้วเลือกของผิดชิ้น' });
    out.sort((x, y) => y.w - x.w);
    return out.slice(0, 2);
  }

  /* ---------- consistency over consecutive forms ---------- */
  function skillStatus(f) {
    const a = att(f); const r = result(f); const out = {};
    if (!a || a.status !== 'submitted') return null;
    L.BANK[f].items.forEach(it => {
      const s = out[it.skill] || (out[it.skill] = { all: true, n: 0 });
      s.n++; const ir = r.items[it.id];
      if (!(ir.res === 'correct' && !ir.assisted && r.confirmed)) s.all = false;
    });
    return out;
  }
  function consistency() {
    const done = L.FORMS.filter(f => formStatus(f) === 'submitted');
    const steady = {}; const once = {};
    for (let i = 0; i < done.length; i++) {
      const s = skillStatus(done[i]);
      Object.keys(s).forEach(k => {
        if (s[k].all) {
          const prev = i > 0 ? skillStatus(done[i - 1]) : null;
          if (prev && prev[k] && prev[k].all) steady[k] = [done[i - 1], done[i]];
          else if (i === done.length - 1) once[k] = done[i];
        }
      });
    }
    return { steady, once, n: done.length };
  }

  /* =========================================================== kid renderers */
  function optionInner(it, o) {
    switch (it.optStyle) {
      case 'pic': return o.group ? groupPic(o.group) : L.icon(o.art);
      case 'group': return groupPic(o.group);
      case 'scene': return L.scene(o.scene);
      case 'digit': return `<span class="num-card"><b>${o.digit}</b><span class="tenframe">${Array.from({ length: 10 }, (_, i) => `<i class="${i < o.digit ? 'on' : ''}"></i>`).join('')}</span></span>`;
      default: return esc(o.text);
    }
  }
  function groupPic(g) { return `<span class="group">${Array.from({ length: g.n }, () => L.icon(g.art + (g.colour ? ':' + g.colour : ''))).join('')}</span>`; }
  function optLabel(it, key) {
    const o = (it.options || []).find(x => x.key === key); if (!o) return String(key);
    if (o.text) return o.text; if (o.digit !== undefined) return String(o.digit);
    if (o.group) return `${o.group.n} ${o.group.colour || ''} ${o.group.art}`.replace(/\s+/g, ' ');
    if (o.scene) { const t = o.scene.things[0]; return `${t.colour ? t.colour + ' ' : ''}${L.word(t.key)} ${L.PREP_EN[t.rel]} the ${t.of}`; }
    return L.word(o.key);
  }
  function answerText(it, v) {
    if (v === undefined || v === null) return '—';
    switch (it.ui) {
      case 'choice': return optLabel(it, v);
      case 'yesno': return v ? 'Yes' : 'No';
      case 'place': { if (!v.zone) return '—'; const [rel, of] = v.zone.split('-'); return `${L.word(v.obj)} → ${L.PREP_EN[rel]} the ${of}`; }
      case 'colour': { const t = (it.scene.things || []).find(x => x.id === v.thing); return t ? `${L.word(t.key)} ${L.PREP_EN[t.rel]} the ${t.of} = ${v.colour}` : '—'; }
      case 'tiles': return tilesStr(it, v);
      case 'keys': return String(v);
      default: return '—';
    }
  }
  function keyText(it) {
    switch (it.ui) {
      case 'choice': return optLabel(it, it.answer);
      case 'yesno': return it.answer ? 'Yes' : 'No';
      case 'place': return answerText(it, it.answer);
      case 'colour': return answerText(it, it.answer);
      case 'tiles': return it.type === 'W.missing' ? `${it.answer} (${it.word})` : it.answer;
      case 'keys': return it.answer;
      case 'speak': return (it.speak.samples || []).join(' / ');
      default: return '';
    }
  }

  function promptRow(it, ctx) {
    const hasAudio = !!(it.audio && it.audio.length);
    let left = '';
    if (hasAudio) {
      const limited = ctx.mode === 'exam' && it.part === 'L';
      const used = limited ? (ctx.a.plays[it.id] || 0) : 0; const lim = DB.settings.plays;
      const playing = UIS.playing === it.id;
      const disabled = limited && used >= lim && !playing;
      left = `<div class="playbox"><button class="playbtn${playing ? ' playing' : ''}" data-act="play" ${disabled ? 'disabled' : ''} aria-label="ฟังเสียง">${ui('speaker')}</button>`
        + (limited ? `<div class="dots" aria-label="ฟังแล้ว ${used} จาก ${lim} รอบ">${Array.from({ length: lim }, (_, i) => `<i class="${i < used ? 'used' : ''}"></i>`).join('')}</div>` : '')
        + (disabled ? `<div class="playnote">ฟังครบ ${lim} รอบแล้ว</div>` : '') + '</div>';
    }
    const instrBtn = !hasAudio && it.instr ? `<button class="instr-play" data-act="play-instr" aria-label="ฟังคำสั่ง">${ui('speaker')}</button>` : '';
    return `<div class="prompt">${left}${instrBtn}<div class="instr" lang="en">${esc(it.instr)}</div></div>`;
  }

  function stageBody(it, v, ctx) {
    const reveal = ctx.reveal; const show = (k) => reveal ? k === it.answer : v === k;
    let h = '';
    const pic = it.picture || {};
    if (pic.scene) h += `<div class="scene-wrap picbox">${L.scene(pic.scene, { label: 'picture' })}</div>`;
    if (pic.field) h += `<div class="scene-wrap picbox">${L.fieldScene(pic.field)}</div>`;
    if (pic.art && it.ui !== 'tiles' && it.ui !== 'keys') h += `<div class="picbox card">${L.icon(pic.art)}</div>`;
    if (pic.talk) h += `<div class="talk"><svg viewBox="0 0 120 100" class="talk-bubble" aria-hidden="true"><path d="M10 14h100v56H50l-22 20 4-20H10z" fill="#FFFFFF" stroke="#2B2D42" stroke-width="4" stroke-linejoin="round"/><circle cx="40" cy="42" r="6" fill="#2B2D42"/><circle cx="60" cy="42" r="6" fill="#2B2D42"/><circle cx="80" cy="42" r="6" fill="#2B2D42"/></svg></div>`;
    switch (it.ui) {
      case 'choice': {
        if (it.text) { const long = it.type === 'R.text'; const q = it.type === 'R.story'; h += `<div class="reading${long ? ' long' : ''}${q ? ' q' : ''}" lang="en">${long ? esc(it.text).replace(/\. /g, '.<br>') : esc(it.text)}</div>`; }
        const four = it.options.length === 4;
        h += `<div class="opts${four ? ' four' : ''}${it.optStyle === 'scene' ? ' scenes' : ''}${it.optStyle === 'group' ? ' groups' : ''}">` + it.options.map(o => {
          const sel = show(o.key);
          let cls = 'opt' + (['word', 'name', 'letter'].includes(it.optStyle) ? ' text' : '') + (sel ? ' sel' : '');
          if (ctx.mode === 'practice') {
            const p = UIS.practice; if (p.wrong && p.wrong.includes(o.key)) cls += ' wrong dim'; if (p.dim && p.dim.includes(o.key)) cls += ' dim';
            if (p.fb === 'ok' && o.key === it.answer) cls += ' right'; if (p.reveal && o.key === it.answer) cls += ' right';
          }
          return `<button class="${cls}" data-act="choose" data-key="${esc(o.key)}" lang="en" aria-pressed="${sel}">${optionInner(it, o)}${reveal && o.key === it.answer ? `<span class="hand">${ui('hand')}</span>` : ''}</button>`;
        }).join('') + '</div>';
        break;
      }
      case 'yesno': {
        h += `<div class="reading q" lang="en">${esc(it.text)}</div>`;
        const yv = reveal ? it.answer : v;
        h += `<div class="yn"><button class="opt${yv === true ? ' sel' : ''}" data-act="yn" data-v="1" lang="en">${ui('check')} Yes</button><button class="opt${yv === false ? ' sel' : ''}" data-act="yn" data-v="0" lang="en">${ui('x')} No</button></div>`;
        break;
      }
      case 'place': {
        const placed = reveal ? it.answer : v;
        const trayIcons = {}; it.tray.forEach(t => { trayIcons[t.key] = t.art; });
        h += `<div class="scene-wrap picbox">${L.scene(Object.assign({}, it.scene, { zones: it.zones }), { mode: 'place', placed: placed && placed.zone ? placed : null, trayIcons })}</div>`;
        h += `<div class="tray">` + it.tray.map(t => `<button class="tray-item${UIS.sel === t.key ? ' sel' : ''}${placed && placed.obj === t.key ? ' used' : ''}${ctx.mode === 'practice' && UIS.practice.hintObj === t.key ? ' sel' : ''}" data-act="tray" data-obj="${t.key}" aria-label="${esc(L.word(t.key))}">${L.icon(t.art)}</button>`).join('') + `</div>`;
        h += `<div class="helper">แตะของ แล้วแตะกรอบที่จะวาง · แตะของในภาพเพื่อหยิบออก</div>`;
        break;
      }
      case 'colour': {
        const fills = {}; const cv = reveal ? it.answer : v; if (cv && cv.thing) fills[cv.thing] = cv.colour;
        h += `<div class="scene-wrap picbox">${L.scene(it.scene, { mode: 'colour', fills })}</div>`;
        h += `<div class="palette">` + it.palette.map(c => `<button class="crayon${UIS.crayon === c ? ' sel' : ''}${ctx.mode === 'practice' && UIS.practice.hintColour === c ? ' hint' : ''}" data-act="crayon" data-c="${c}" aria-label="${c}">${L.icon('crayon:' + c)}</button>`).join('') + `</div>`;
        h += `<div class="helper">แตะสี แล้วแตะของในภาพที่จะระบาย</div>`;
        break;
      }
      case 'tiles': {
        const val = reveal ? (it.type === 'W.missing' ? [it.tiles.indexOf(it.answer)] : orderSolution(it)) : (v || []);
        h += `<div class="picbox small">${L.icon(pic.art)}</div>`;
        const slots = []; let si = 0;
        it.template.split('').forEach(ch => {
          if (ch === '_') { const ti = val[si]; const filled = ti !== null && ti !== undefined; slots.push(`<button class="slot${filled ? ' filled' : ''}" data-act="slot" data-i="${si}" lang="en">${filled ? esc(it.tiles[ti]) : ''}</button>`); si++; }
          else slots.push(`<span class="slot fixed" lang="en">${esc(ch)}</span>`);
        });
        h += `<div class="wordrow">${slots.join('')}</div>`;
        const usedIdx = new Set(val.filter(x => x !== null && x !== undefined));
        h += `<div class="tiles">` + it.tiles.map((t, i) => `<button class="tile" data-act="tile" data-i="${i}" ${usedIdx.has(i) ? 'disabled' : ''} lang="en">${esc(t)}</button>`).join('') + `</div>`;
        break;
      }
      case 'keys': {
        const val = reveal ? it.answer : (v || '');
        if (pic.art) h += `<div class="picbox small">${L.icon(pic.art)}</div>`;
        if (it.model) h += `<div class="model" lang="en">${esc(it.model)}</div>`;
        const len = it.answer.length;
        let cells = '';
        if (it.template) { // X.abc sequence: show letters with one slot
          cells = it.template.split(' ').map(ch => ch === '_' ? `<span class="slot${val ? ' filled' : ''}">${esc(val.slice(0, 1))}</span>` : `<span class="slot fixed" lang="en">${esc(ch)}</span>`).join('');
        } else {
          const ghost = ctx.mode === 'practice' && UIS.practice.ghost ? it.answer[0] : '';
          cells = Array.from({ length: len }, (_, i) => `<span class="slot${val[i] ? ' filled' : (i === 0 && ghost ? ' ghost' : '')}" lang="en">${esc(val[i] || (i === 0 ? ghost : ''))}</span>`).join('');
        }
        h += `<div class="wordrow">${cells}</div>`;
        const letters = 'abcdefghijklmnopqrstuvwxyz'.split('').map(c => it.keyCase === 'upper' ? c.toUpperCase() : c);
        h += `<div class="kbd" lang="en">` + letters.map(c => `<button class="key" data-act="key" data-k="${c}">${c}</button>`).join('') + `<button class="key wide" data-act="bksp" aria-label="ลบ">${ui('bksp')} ลบ</button></div>`;
        break;
      }
      case 'speak': {
        h += `<div class="helper">ให้ลูกพูดตอบเป็นภาษาอังกฤษ · ระบบไม่ฟังเสียงลูก ผู้ปกครองเป็นผู้ประเมิน</div>`;
        break;
      }
    }
    return h;
  }
  function orderSolution(it) { const used = new Set(); return it.answer.split('').map(ch => { const i = it.tiles.findIndex((t, k) => t === ch && !used.has(k)); used.add(i); return i; }); }

  /* =========================================================== views: home */
  function viewHome() {
    const cf = currentForm(); const st = cf ? formStatus(cf) : null;
    const examSub = !cf ? 'ทำครบทุกชุดแล้ว' : (st === 'in_progress' ? `ทำชุด ${cf} ต่อ` : `ชุด ${cf}`);
    return `<div class="wrap home">
      <div class="brand">${brandMark()}<div><h1 lang="en">Little English Test Lab</h1><p>ข้อสอบจำลองภาษาอังกฤษสำหรับเด็กอนุบาล</p></div></div>
      ${!storageOK ? `<div class="notice bad"><b>เบราว์เซอร์นี้บันทึกข้อมูลไม่ได้</b> (อาจเป็นโหมดส่วนตัว) ผลสอบจะหายเมื่อปิดหน้า กรุณาเปิดในหน้าต่างปกติ</div>` : ''}
      <div class="choices">
        <button class="choice c-exam" data-act="go-exam"><span class="ico">${L.icon('pencil')}</span><span><b>เริ่มสอบ</b><br><small>${esc(examSub)}</small></span></button>
        <button class="choice c-practice" data-act="go-practice"><span class="ico">${L.icon('kite:green')}</span><span><b>ฝึกก่อน</b><br><small>ทำซ้ำได้ไม่จำกัด มีคำใบ้</small></span></button>
        <button class="choice c-parent" data-act="go-parent"><span class="ico">${L.icon('book:blue')}</span><span><b>สำหรับผู้ปกครอง</b><br><small>ผลสอบ · ประเมินการพูด · ตั้งค่า</small></span></button>
      </div>
      <div class="notice"><b>ข้อสอบจำลองสำหรับเด็กอนุบาล</b> อิงรูปแบบกิจกรรมแนว Cambridge Pre A1 Starters แต่แต่งโจทย์ใหม่ทั้งหมด ไม่ใช่ข้อสอบจริงหรือข้อสอบของโรงเรียน และไม่ใช้รับรองระดับ CEFR · ผลเก็บในเครื่องนี้เท่านั้น ไม่ซิงก์ข้ามเครื่อง</div>
    </div>`;
  }

  /* =========================================================== views: lobby */
  function viewLobby() {
    const cf = currentForm();
    const cards = L.FORMS.map(f => {
      const st = formStatus(f); const a = att(f);
      let sub = '', cls = 'form-card', act = '';
      if (st === 'submitted') { sub = `${ui('check')} ส่งแล้ว ${fmtDay(a.submittedAt)}`; cls += ' done'; }
      else if (st === 'in_progress') { const s = steps(a); const it = s[a.step] || {}; sub = `กำลังทำ · ${partTh(it.part || 'L')} ${it.n ? 'ข้อ ' + it.n : ''}`; cls += ' next'; act = `data-act="resume-form" data-f="${f}"`; }
      else if (st === 'available') { sub = f === 'A' ? 'รอบวัดพื้นฐาน · พร้อมเริ่ม' : 'รอบวัดซ้ำ · พร้อมเริ่ม'; cls += ' next'; act = `data-act="preflight" data-f="${f}"`; }
      else { sub = `${ui('lock')} ล็อก (ส่งชุดก่อนหน้าก่อน)`; cls += ' locked'; }
      const tag = act ? 'button' : 'div';
      return `<${tag} class="${cls}" ${act}><span class="fl" lang="en">${f}</span><span class="fs">ชุด ${f}</span><span class="fs">${sub}</span></${tag}>`;
    }).join('');
    const allDone = !cf;
    return `<div class="wrap"><div class="page-head"><button class="btn" data-act="home">${ui('home')} หน้าแรก</button><h2>เลือกชุดสอบ</h2></div>
      ${allDone ? `<div class="notice ok" style="margin-bottom:14px"><b>ทำครบทั้ง ${L.FORMS.length} ชุดแล้ว</b> ดูประวัติเทียบแต่ละรอบได้ในหน้าผู้ปกครอง และกลับไปฝึกในโหมดฝึกได้ไม่จำกัด (ระบบจะไม่นำข้อเก่ามาสุ่มเป็นชุดใหม่)</div>
        <div class="row" style="margin-bottom:14px"><button class="btn btn-primary btn-big" data-act="go-practice">ไปโหมดฝึก</button><button class="btn btn-big" data-act="go-parent">ดูประวัติผลสอบ</button></div>` : ''}
      <div class="forms">${cards}</div>
      <div class="notice" style="margin-top:14px">ชุด A คือรอบวัดพื้นฐาน ชุด B–${L.FORMS[L.FORMS.length - 1]} คือรอบวัดซ้ำด้วยโจทย์ใหม่ ผังเดียวกัน · ชุดที่ส่งแล้วเปิดทำใหม่ไม่ได้ · พักกลางคันได้ ระบบจำตำแหน่งล่าสุดไว้</div></div>`;
  }
  function viewPreflight() {
    const f = UIS.form;
    return `<div class="wrap"><div class="page-head"><button class="btn" data-act="go-exam">${ui('left')} กลับ</button><h2>ก่อนเริ่มชุด ${f}</h2></div>
      <div class="panel">
        <h3>สำหรับผู้ปกครอง (อ่าน 1 นาที)</h3>
        <ol class="checklist">
          <li>เปิดเสียงเครื่อง และปิดโหมดเงียบ (สวิตช์ข้าง iPhone/iPad) แล้วกด “ทดสอบเสียง”</li>
          <li>ข้อสอบมี 24 ข้อ: ฟัง 8 · อ่าน 7 · เขียน 5 · พูด 4 แบ่งพักได้ ไม่ต้องทำรวดเดียว ไม่มีนาฬิกาจับเวลา</li>
          <li>ข้อฟังกดฟังได้ข้อละ ${DB.settings.plays} รอบ ถ้าเสียงไม่ออกระบบไม่นับรอบนั้น</li>
          <li>ระหว่างสอบจะไม่บอกถูก–ผิด และไม่แปลโจทย์ ถ้าผู้ใหญ่ช่วยอ่าน แปล หรือชี้ ให้กดปุ่ม “ผู้ปกครอง” มุมขวาบนเพื่อบันทึกตัวช่วย</li>
          <li>ข้อพูด ลูกตอบด้วยเสียง ผู้ปกครองฟังแล้วประเมินภายหลังในหน้าผู้ปกครอง (ระบบไม่ฟังเสียงลูก)</li>
          <li>เมื่อกดส่งแล้ว คำตอบจะถูกล็อกและแก้ไม่ได้</li>
        </ol>
        <div class="row"><button class="btn" data-act="test-voice">${ui('speaker')} ทดสอบเสียง</button><span class="muted" id="voice-status">${Speech.ok() ? '' : 'เบราว์เซอร์นี้ไม่มีเสียงอ่าน — ผู้ปกครองอ่านสคริปต์ให้ฟังได้จากปุ่ม “ผู้ปกครอง” ในแต่ละข้อ'}</span></div>
        <label class="switch"><input type="checkbox" id="pf-supp" data-act="toggle-supp" ${DB.settings.supplement ? 'checked' : ''}> เพิ่มแบบประเมินเสริม (ไม่เข้าพวก + A–Z 4 ข้อ คิดคะแนนแยก ไม่รวมใน 24)</label>
        <div class="row"><button class="btn btn-primary btn-big" data-act="start-form" data-f="${f}">เริ่มชุด ${f} ${ui('right')}</button></div>
      </div></div>`;
  }

  /* =========================================================== views: exam */
  function viewExam() {
    const a = att(UIS.form);
    if (!a || a.status !== 'in_progress') return viewLobby();
    const S = steps(a); if (a.step >= S.length) a.step = S.length - 1;
    const st = S[a.step];
    const parts = MAIN_PARTS.concat(a.includeSupplement ? ['X'] : []);
    const curPart = st.part || parts[parts.length - 1];
    const stepper = `<div class="steps">${parts.map(p => { const on = p === curPart; const past = parts.indexOf(p) < parts.indexOf(curPart) || st.k === 'review'; return `<span class="step p-${p}${on ? ' on' : ''}${past ? ' past' : ''}"><i></i><span>${partTh(p)}</span></span>`; }).join('')}</div>`;
    const counter = st.k === 'item' ? `<span class="counter">ข้อ ${st.n} จาก ${st.of}</span>` : '';
    const top = `<div class="topbar"><button class="btn" data-act="pause" aria-label="พัก กลับหน้าแรก">${ui('pause')}<span class="hide-sm">พัก</span></button>${stepper}${counter}<button class="btn btn-ghost parent-tab" data-act="parent-sheet" aria-label="ผู้ปกครอง">${ui('user')}<span class="hide-sm">ผู้ปกครอง</span></button></div>`;
    let body = '', nav = '';
    if (st.k === 'intro') {
      const p = st.part; const idx = parts.indexOf(p);
      const desc = { L: `ฟัง ${L.PARTS.L.max} ข้อ · กดปุ่มลำโพงเพื่อฟัง ได้ข้อละ ${DB.settings.plays} รอบ`, R: `อ่าน ${L.PARTS.R.max} ข้อ · ลูกอ่านเอง (ถ้าผู้ใหญ่อ่านให้ ต้องบันทึกตัวช่วย)`, W: `เขียน ${L.PARTS.W.max} ข้อ · ตอบด้วยบัตรตัวอักษรและแป้นตัวอักษรในจอ`, S: `พูด ${L.PARTS.S.max} ข้อ · ลูกตอบด้วยเสียง ผู้ปกครองประเมินภายหลัง`, X: 'แบบประเมินเสริม 4 ข้อ · คิดคะแนนแยก ไม่รวมใน 24' }[p];
      body = `<div class="card-stage p-${p}"><div class="intro"><div class="big-ico">${ui(PART_ICON[p])}</div><h2 lang="en">Part ${idx + 1}: ${L.PARTS[p].en}</h2><p>${desc}</p>
        ${idx > 0 && DB.settings.breaks ? `<p>พักก่อนได้ ระบบบันทึกไว้แล้ว</p><div class="row"><button class="btn btn-big" data-act="pause">${ui('pause')} พักก่อน</button><button class="btn btn-primary btn-big" data-act="next">เริ่ม ${ui('right')}</button></div>` : `<div class="row"><button class="btn btn-primary btn-big" data-act="next">เริ่ม ${ui('right')}</button></div>`}</div></div>`;
    } else if (st.k === 'example') {
      const ex = L.EXAMPLES[st.part];
      body = `<div class="card-stage p-${st.part}"><span class="ex-banner">${ui('star')} ตัวอย่าง · Example (ไม่นับคะแนน)</span>${promptRow(ex, { mode: 'demo', a })}<div class="stage-body">${stageBody(ex, null, { mode: 'demo', reveal: true, a })}</div></div>`;
      nav = navBar(a, S, 'ไปข้อจริง');
    } else if (st.k === 'item') {
      const it = itemById(st.id); const v = a.answers[it.id];
      if (it.ui === 'speak' && !a.seen[it.id]) { a.seen[it.id] = true; saveDB(); }
      body = `<div class="card-stage p-${st.part}">${promptRow(it, { mode: 'exam', a })}${UIS.fail === it.id ? audioFailBox() : ''}<div class="stage-body">${stageBody(it, v, { mode: 'exam', a })}</div></div>`;
      nav = navBar(a, S);
    } else if (st.k === 'review') {
      body = reviewBody(a, S);
      nav = `<div class="navbar"><button class="btn" data-act="prev">${ui('left')} ย้อน</button><span class="spacer"></span></div>`;
    }
    return `<div class="wrap shell">${top}${body}${nav}</div>`;
  }
  function navBar(a, S, nextLabel) {
    return `<div class="navbar"><button class="btn" data-act="prev" ${a.step === 0 ? 'disabled' : ''}>${ui('left')} ย้อน</button><span class="spacer"></span><button class="btn btn-primary" data-act="next">${nextLabel || 'ถัดไป'} ${ui('right')}</button></div>`;
  }
  function audioFailBox(practice) {
    return `<div class="audio-fail" role="status">${ui('speaker')} เสียงไม่ออก — ${practice ? '' : '<b>ไม่นับรอบนี้</b> '}ลองเปิดเสียง/ปิดโหมดเงียบ แล้วกดอีกครั้ง${practice ? '' : ' หรือให้ผู้ปกครองอ่านให้ฟัง'}
      <button class="btn btn-sm" data-act="play">${ui('refresh')} ลองอีกครั้ง</button>${practice ? '' : `<button class="btn btn-sm" data-act="parent-sheet">${ui('user')} ผู้ปกครองอ่านให้ฟัง</button>`}</div>`;
  }
  function unanswered(a) {
    const list = [];
    steps(a).forEach((s, i) => {
      if (s.k !== 'item') return; const it = itemById(s.id); const v = a.answers[it.id];
      const done = it.ui === 'speak' ? !!a.seen[it.id] : isAnswered(it, v);
      if (!done) list.push({ step: i, it, s });
    });
    return list;
  }
  function reviewBody(a, S) {
    const un = unanswered(a);
    const byPart = {}; un.forEach(u => { (byPart[u.s.part] = byPart[u.s.part] || []).push(u); });
    const total = S.filter(s => s.k === 'item').length;
    return `<div class="card-stage"><div class="intro" style="justify-content:flex-start">
      <div class="big-ico" style="background:var(--primary)">${ui('send')}</div>
      <h2>ส่งคำตอบชุด ${a.form}</h2>
      <p>ตอบแล้ว ${total - un.length} จาก ${total} ข้อ${un.length ? ` · <b>ยังไม่ได้ตอบ ${un.length} ข้อ</b>` : ' · ตอบครบทุกข้อ'}</p>
      ${un.length ? `<div class="chips" style="justify-content:center">${un.map(u => `<button class="chip" data-act="goto" data-step="${u.step}">${partTh(u.s.part)} ข้อ ${u.s.n}</button>`).join('')}</div><p class="muted">แตะเพื่อกลับไปทำข้อนั้น หรือส่งเลยก็ได้ ข้อที่ไม่ได้ตอบจะนับเป็น “ไม่ได้ตอบ”</p>` : ''}
      <p class="muted">ข้อพูดจะแสดงว่า “รอประเมิน” จนกว่าผู้ปกครองจะให้คะแนนในหน้าผู้ปกครอง</p>
      <button class="btn btn-primary btn-big" data-act="submit">${ui('send')} ส่งคำตอบ (ผู้ปกครองกด)</button>
    </div></div>`;
  }
  function viewDone() {
    const f = UIS.form;
    return `<div class="wrap"><div class="card-stage" style="border-color:var(--ok)"><div class="intro">
      <div class="stars">${ui('star')}${ui('star')}${ui('star')}</div>
      <h2 lang="en">Well done!</h2><p>ส่งชุด ${f} แล้ว คำตอบถูกล็อกและบันทึกในเครื่องนี้</p>
      <p>ผู้ปกครอง: ประเมินข้อพูด 4 ข้อ และบันทึกตัวช่วยได้ที่หน้า “สำหรับผู้ปกครอง”</p>
      <div class="row"><button class="btn btn-big" data-act="home">${ui('home')} หน้าแรก</button><button class="btn btn-primary btn-big" data-act="go-parent-form" data-f="${f}">${ui('user')} หน้าผู้ปกครอง</button></div>
    </div></div></div>`;
  }

  /* =========================================================== practice */
  function practiceStats(cat) { return DB.practice.stats[cat] || { sessions: 0, first: 0, items: 0, last: 0 }; }
  function recommendedCats() { const done = L.FORMS.filter(f => formStatus(f) === 'submitted'); if (!done.length) return []; return diagnose(done[done.length - 1]).map(d => d.cat); }
  function viewPracticeHome() {
    const rec = recommendedCats();
    const card = (c) => { const s = practiceStats(c.id); const n = L.PRACTICE[c.id].length; return `<button class="form-card${rec.includes(c.id) ? ' next' : ''}" data-act="pcat" data-c="${c.id}">
      <span style="width:64px;height:64px">${L.icon(c.icon)}</span><span class="fs"><b>${esc(c.th)}</b></span><span class="fs">${n} ข้อ${s.sessions ? ` · ฝึกแล้ว ${s.sessions} รอบ` : ''}</span>${rec.includes(c.id) ? '<span class="pill info">แนะนำให้ฝึก</span>' : ''}</button>`; };
    return `<div class="wrap"><div class="page-head"><button class="btn" data-act="home">${ui('home')} หน้าแรก</button><h2>ฝึกก่อน</h2></div>
      <div class="notice" style="margin-bottom:12px">โหมดฝึกใช้โจทย์ชุดแยกจากข้อสอบ A–${L.FORMS[L.FORMS.length - 1]} ทำซ้ำได้ไม่จำกัด ฟังซ้ำได้ มีคำใบ้ และบอกถูก–ผิดทันที คะแนนฝึกไม่รวมกับผลสอบ</div>
      <h3 style="font-family:var(--font-th);margin:6px 0">ทักษะหลัก</h3><div class="forms">${L.PRACTICE_CATS.filter(c => !c.extra).map(card).join('')}</div>
      <h3 style="font-family:var(--font-th);margin:16px 0 6px">ทักษะเสริม</h3><div class="forms">${L.PRACTICE_CATS.filter(c => c.extra).map(card).join('')}</div></div>`;
  }
  function startPractice(cat) { UIS.practice = { cat, order: L.PRACTICE[cat].map(x => x.id), idx: 0, tries: 0, fb: null, reveal: false, wrong: [], dim: [], first: 0, done: [], ans: {} }; setView('practice'); }
  function viewPractice() {
    const p = UIS.practice; if (!p) return viewPracticeHome();
    const cat = L.PRACTICE_CATS.find(c => c.id === p.cat);
    if (p.idx >= p.order.length) {
      return `<div class="wrap"><div class="card-stage" style="border-color:var(--ok)"><div class="intro"><div class="stars">${ui('star')}${ui('star')}${ui('star')}</div><h2 lang="en">Great practice!</h2>
        <p>หมวด “${esc(cat.th)}” ทำถูกตั้งแต่ครั้งแรก ${p.first} จาก ${p.order.filter(id => itemById(id).ui !== 'speak').length} ข้อ</p>
        <div class="row"><button class="btn btn-big" data-act="go-practice">เลือกหมวดอื่น</button><button class="btn btn-primary btn-big" data-act="pcat" data-c="${p.cat}">${ui('refresh')} ฝึกอีกรอบ</button></div></div></div></div>`;
    }
    const it = itemById(p.order[p.idx]); const v = p.ans[it.id];
    const fb = p.fb === 'ok' ? `<div class="feedback ok" role="status">${ui('check')} <span lang="en">Great job!</span></div>` : (p.fb === 'no' ? `<div class="feedback no" role="status">${ui('refresh')} <span lang="en">${p.reveal ? "Let's look." : 'Try again!'}</span></div>` : '');
    const canNext = p.fb === 'ok' || p.reveal || it.ui === 'speak';
    const top = `<div class="topbar"><button class="btn" data-act="go-practice">${ui('left')}<span>หมวด</span></button><div class="steps"><span class="step on p-${it.part}"><i></i><span>${esc(cat.th)}</span></span></div><span class="counter">ข้อ ${p.idx + 1} จาก ${p.order.length}</span></div>`;
    const extra = it.ui === 'speak' ? `<div class="row" style="justify-content:center"><button class="btn" data-act="p-model">${ui('speaker')} ฟังตัวอย่างคำตอบ</button></div>` : '';
    return `<div class="wrap shell">${top}<div class="card-stage p-${it.part}">${promptRow(it, { mode: 'practice' })}${UIS.fail === it.id ? audioFailBox(true) : ''}<div class="stage-body">${stageBody(it, v, { mode: 'practice', reveal: p.reveal })}${extra}${fb}</div></div>
      <div class="navbar"><button class="btn" data-act="p-hint" ${it.ui === 'speak' || canNext && it.ui !== 'speak' ? 'disabled' : ''}>${ui('bulb')} คำใบ้</button><span class="spacer"></span><button class="btn btn-primary" data-act="p-next" ${canNext ? '' : 'disabled'}>ถัดไป ${ui('right')}</button></div></div>`;
  }
  function practiceCheck(it) {
    const p = UIS.practice; const v = p.ans[it.id];
    if (!isAnswered(it, v)) return;
    if (it.ui === 'keys' && String(v).length < (it.template ? 1 : it.answer.length)) return; // wait for the whole word
    if (isCorrect(it, v)) {
      p.fb = 'ok'; if (p.tries === 0 && !p.usedHint) p.first++;
      Speech.play([{ v: 'n', t: 'Great job!' }], {});
    } else {
      p.tries++; p.fb = 'no';
      if (it.ui === 'choice') { p.wrong.push(v); }
      if (it.ui === 'tiles' || it.ui === 'keys') p.ans[it.id] = it.ui === 'tiles' ? Array(it.template.split('').filter(c => c === '_').length).fill(null) : '';
      if (p.tries >= 2) { p.reveal = true; Speech.play([{ v: 'n', t: "Let's look." }], {}); } else Speech.play([{ v: 'n', t: 'Try again!' }], {});
    }
  }
  function practiceHint(it) {
    const p = UIS.practice; p.usedHint = true;
    if (it.ui === 'choice') { const wrong = it.options.filter(o => o.key !== it.answer && !p.dim.includes(o.key) && !p.wrong.includes(o.key)); if (wrong.length > 1) p.dim.push(wrong[0].key); }
    if (it.ui === 'yesno' && it.hintAudio) Speech.play(it.hintAudio, {});
    if (it.ui === 'place') { p.hintObj = it.answer.obj; UIS.sel = it.answer.obj; playItem(it, 'practice'); }
    if (it.ui === 'colour') { p.hintColour = it.answer.colour; playItem(it, 'practice'); }
    if (it.ui === 'tiles') { const slots = Array(it.template.split('').filter(c => c === '_').length).fill(null); slots[0] = it.type === 'W.missing' ? it.tiles.indexOf(it.answer) : orderSolution(it)[0]; p.ans[it.id] = slots; }
    if (it.ui === 'keys') p.ghost = true;
    if (it.text && it.hintAudio && it.ui === 'choice') Speech.play(it.hintAudio, {});
  }

  /* =========================================================== parent area */
  function viewParent() {
    const tabs = [['summary', 'ภาพรวม'], ['forms', 'ผลรายชุด'], ['speaking', 'ประเมินการพูด'], ['export', 'ส่งออก/พิมพ์'], ['settings', 'ตั้งค่า']];
    const pend = L.FORMS.filter(f => formStatus(f) === 'submitted').reduce((n, f) => n + result(f).parts.S.pending, 0);
    let body = '';
    if (UIS.ptab === 'summary') body = pSummary();
    if (UIS.ptab === 'forms') body = pForms();
    if (UIS.ptab === 'speaking') body = pSpeaking();
    if (UIS.ptab === 'export') body = pExport();
    if (UIS.ptab === 'settings') body = pSettings();
    return `<div class="wrap parent"><div class="page-head"><button class="btn" data-act="home">${ui('home')} หน้าแรก</button><h2>สำหรับผู้ปกครอง</h2></div>
      <div class="p-tabs">${tabs.map(([k, t]) => `<button class="chip${UIS.ptab === k ? ' on' : ''}" data-act="ptab" data-t="${k}">${t}${k === 'speaking' && pend ? ` (${pend})` : ''}</button>`).join('')}</div>
      ${body}</div>`;
  }
  const notices = () => `<div class="notice"><b>ประวัติเก็บในเครื่องนี้เท่านั้น</b> ไม่ซิงก์ข้ามเครื่องหรือเบราว์เซอร์ และไม่ถูกส่งออกไปที่ใด ถ้าล้างข้อมูลเว็บไซต์ของเบราว์เซอร์ ประวัติจะหาย — ส่งออก CSV หรือไฟล์สำรองไว้เป็นระยะ<br><b>ข้อสอบจำลองสำหรับเด็กอนุบาล</b> ไม่ใช่ข้อสอบจริง ไม่ใช่ข้อสอบโรงเรียน และไม่ใช้รับรองระดับ CEFR</div>`;
  function scoreCell(r, p) { const x = r.parts[p]; if (p === 'S') return r.parts.S.pending ? `<span class="pill warn">รอประเมินการพูด${r.parts.S.pending < 4 ? ` (เหลือ ${r.parts.S.pending} ข้อ)` : ''}</span>` : `${x.c}/4`; return `${x.c}/${x.max}`; }
  function statusPill(f) {
    const st = formStatus(f); const r = result(f);
    if (st === 'submitted') return r.parts.S.pending ? '<span class="pill warn">ส่งแล้ว · รอประเมินการพูด</span>' : '<span class="pill ok">เสร็จสมบูรณ์</span>';
    if (st === 'in_progress') return '<span class="pill info">กำลังทำ</span>';
    if (st === 'available') return '<span class="pill mute">ยังไม่เริ่ม</span>';
    return '<span class="pill mute">ล็อก</span>';
  }
  function pSummary() {
    const done = L.FORMS.filter(f => formStatus(f) === 'submitted');
    const rows = L.FORMS.map(f => {
      const st = formStatus(f); const r = result(f);
      if (!r || st !== 'submitted') return `<tr><td><b>${f}</b></td><td>${statusPill(f)}</td><td>${r ? fmtDay(r.a.startedAt) : '–'}</td><td class="num">–</td><td class="num">–</td><td class="num">–</td><td class="num">–</td><td class="num">–</td><td class="num">–</td><td class="num">–</td></tr>`;
      return `<tr><td><b>${f}</b></td><td>${statusPill(f)}</td><td>${fmtDay(r.a.submittedAt)}</td><td class="num">${scoreCell(r, 'L')}</td><td class="num">${scoreCell(r, 'R')}</td><td class="num">${scoreCell(r, 'W')}</td><td class="num"><b>${r.auto}/20</b></td><td class="num">${r.confirmed ? r.autoInd + '/20' : '<span class="pill mute">ยังไม่ยืนยัน</span>'}</td><td class="num">${scoreCell(r, 'S')}</td><td class="num">${r.total === null ? '<span class="pill warn">รอประเมินการพูด</span>' : '<b>' + r.total + '/24</b>'}</td></tr>`;
    }).join('');
    const cons = consistency();
    const steadyList = Object.keys(cons.steady);
    const last = done[done.length - 1];
    const dx = last ? diagnose(last) : [];
    return `${notices()}
      <div class="panel"><h3>ผลแต่ละรอบ</h3><p class="muted" style="margin:0">เทียบกันด้วยคะแนนเต็มเท่ากันทุกชุด: ฟัง+อ่าน+เขียน /20 (ระบบตรวจ) และพูด /4 (ผู้ปกครองประเมิน) · “ทำเอง” นับเฉพาะข้อที่ถูกโดยไม่มีตัวช่วย และต้องยืนยันบันทึกตัวช่วยก่อน</p>
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>ชุด</th><th>สถานะ</th><th>วันที่</th><th class="num">ฟัง /8</th><th class="num">อ่าน /7</th><th class="num">เขียน /5</th><th class="num">รวม /20</th><th class="num">ทำเอง /20</th><th class="num">พูด /4</th><th class="num">รวม /24</th></tr></thead><tbody>${rows}</tbody></table></div></div>
      <div class="panel"><h3>คะแนนข้ามชุด (/20)</h3>${chartSvg()}<div class="legend"><span><i style="background:var(--primary)"></i>คะแนนรวมตัวช่วย</span><span><i style="background:var(--ok)"></i>คะแนนที่ทำเอง</span></div>
        ${done.length < 2 ? '<p class="muted" style="margin:0">ต้องมีผลอย่างน้อย 2 รอบจึงจะเริ่มเปรียบเทียบได้ — อย่าสรุปว่าดีขึ้นหรือแย่ลงจากคะแนนครั้งเดียว</p>' : '<p class="muted" style="margin:0">คะแนนขึ้นลงเล็กน้อยระหว่างรอบเป็นเรื่องปกติ ดูแนวโน้มหลายรอบประกอบกัน</p>'}
        ${partTable()}</div>
      <div class="panel"><h3>ทักษะที่เริ่มทำได้สม่ำเสมอ</h3>
        ${steadyList.length ? `<ul class="checklist">${steadyList.map(k => `<li><b>${esc(L.SKILLS[k])}</b> — เริ่มทำได้สม่ำเสมอในชุดฝึกนี้ (ทำเองถูกครบในโจทย์ใหม่ชุด ${cons.steady[k].join(' และ ')} ติดกัน)</li>`).join('')}</ul>` : '<p class="muted" style="margin:0">ยังไม่มีทักษะที่ทำเองได้ครบ 2 รอบติดกัน</p>'}
        <p class="muted" style="margin:0">นี่คือข้อสังเกตจากข้อสอบจำลองชุดนี้เท่านั้น ไม่ใช่การรับรองระดับภาษา</p></div>
      <div class="panel"><h3>ควรซ้อมต่อ ${last ? `(จากชุด ${last})` : ''}</h3>
        ${last ? (dx.length ? dx.map(d => `<div class="row"><span>• ${esc(d.text)}</span><button class="btn btn-sm" data-act="pcat" data-c="${d.cat}">ฝึกหมวด “${esc(L.PRACTICE_CATS.find(c => c.id === d.cat).th)}”</button></div>`).join('') : '<p class="muted" style="margin:0">ชุดล่าสุดไม่พบจุดที่ผิดซ้ำในข้อที่ระบบตรวจ</p>') : '<p class="muted" style="margin:0">ยังไม่มีชุดที่ส่งแล้ว</p>'}
        <p class="muted" style="margin:0">คำแนะนำพาไปฝึกโจทย์ใหม่ในคลังฝึก ไม่เปิดโจทย์จากชุดที่ยังไม่ทำ</p></div>`;
  }
  function chartSvg() {
    const W = 640, H = 230, padL = 36, padR = 16, padT = 14, padB = 30;
    const xs = (i) => padL + (W - padL - padR) * (i / Math.max(1, L.FORMS.length - 1));
    const ys = (v) => padT + (H - padT - padB) * (1 - v / 20);
    let s = '';
    [0, 5, 10, 15, 20].forEach(v => { s += `<line x1="${padL}" x2="${W - padR}" y1="${ys(v)}" y2="${ys(v)}" stroke="var(--line)" stroke-width="1"/><text x="${padL - 8}" y="${ys(v) + 4}" text-anchor="end">${v}</text>`; });
    L.FORMS.forEach((f, i) => { s += `<text x="${xs(i)}" y="${H - 8}" text-anchor="middle">${f}</text>`; });
    const pts = (key) => L.FORMS.map((f, i) => { const r = result(f); if (!r || r.status !== 'submitted') return null; const v = key === 'auto' ? r.auto : (r.confirmed ? r.autoInd : null); return v === null ? null : [xs(i), ys(v), v]; }).filter(Boolean);
    const line = (p, col, dash) => p.length > 1 ? `<polyline points="${p.map(q => q[0] + ',' + q[1]).join(' ')}" fill="none" stroke="${col}" stroke-width="3" ${dash ? 'stroke-dasharray="6 5"' : ''}/>` : '';
    const dots = (p, col) => p.map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="5" fill="${col}"/><text x="${q[0]}" y="${q[1] - 10}" text-anchor="middle" style="font-weight:700">${q[2]}</text>`).join('');
    const A = pts('auto'), I = pts('ind');
    s += line(A, 'var(--primary)') + line(I, 'var(--ok)', true) + dots(A, 'var(--primary)') + dots(I, 'var(--ok)');
    return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="กราฟคะแนนข้ามชุด">${s}</svg>`;
  }
  function partTable() {
    const done = L.FORMS.filter(f => formStatus(f) === 'submitted'); if (!done.length) return '';
    const cell = (r, p) => { const x = r.parts[p]; const max = x.max; if (p === 'S' && x.pending) return '<td class="num">–</td>'; return `<td class="num">${x.c}/${max}${r.confirmed && p !== 'S' ? ` <span class="muted">(เอง ${x.ind})</span>` : ''}</td>`; };
    return `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>ทักษะ</th>${done.map(f => `<th class="num">${f}</th>`).join('')}</tr></thead><tbody>
      ${MAIN_PARTS.map(p => `<tr><td>${partTh(p)} /${L.PARTS[p].max}</td>${done.map(f => cell(result(f), p)).join('')}</tr>`).join('')}
      <tr><td>ข้อที่มีตัวช่วย</td>${done.map(f => { const r = result(f); return `<td class="num">${r.confirmed ? r.assisted : '?'}</td>`; }).join('')}</tr>
      ${done.some(f => att(f).includeSupplement) ? `<tr><td>เสริม (แยกคะแนน)</td>${done.map(f => { const r = result(f); return `<td class="num">${r.supp ? r.supp.c + '/' + r.supp.max : '–'}</td>`; }).join('')}</tr>` : ''}
      </tbody></table></div>`;
  }
  function pForms() {
    const startedForms = L.FORMS.filter(f => att(f));
    if (!startedForms.length) return `${notices()}<div class="panel"><p class="muted" style="margin:0">ยังไม่มีชุดที่เริ่มทำ</p></div>`;
    if (!UIS.pform || !att(UIS.pform)) UIS.pform = startedForms[startedForms.length - 1];
    const f = UIS.pform; const a = att(f); const r = result(f);
    const chips = `<div class="chips">${startedForms.map(x => `<button class="chip${x === f ? ' on' : ''}" data-act="pform" data-f="${x}">ชุด ${x}</button>`).join('')}</div>`;
    if (a.status !== 'submitted') {
      const un = unanswered(a).length; const tot = steps(a).filter(s => s.k === 'item').length;
      return `${chips}<div class="panel"><h3>ชุด ${f} ${statusPill(f)}</h3><p style="margin:0">เริ่ม ${fmtDate(a.startedAt)} · ตอบแล้ว ${tot - un}/${tot} ข้อ</p>
        <div class="notice">ชุดนี้ยังไม่ส่ง จึงยังไม่แสดงเฉลยและสคริปต์ทั้งชุด (กันไม่ให้โจทย์รั่วก่อนสอบเสร็จ) · ถ้าเสียงเครื่องใช้ไม่ได้ ให้กดปุ่ม “ผู้ปกครอง” ในหน้าข้อสอบ ระบบจะแสดงสคริปต์ของข้อนั้นข้อเดียวให้อ่านออกเสียง</div></div>`;
    }
    const dx = diagnose(f);
    const minutes = Math.max(1, Math.round((a.activeMs || 0) / 60000));
    const group = (p, list) => `<h4>${partTh(p)} ${p === 'X' ? '(คะแนนแยก)' : '/' + L.PARTS[p].max}</h4><div class="items">${list.map(it => itemRow(f, a, r, it)).join('')}</div>`;
    return `${chips}
      <div class="panel"><h3>ชุด ${f} ${statusPill(f)}</h3>
        <dl class="kv"><dt>เริ่ม</dt><dd>${fmtDate(a.startedAt)}</dd><dt>ส่ง</dt><dd>${fmtDate(a.submittedAt)}</dd><dt>เวลาที่ใช้ (โดยประมาณ)</dt><dd>${minutes} นาที</dd>
        <dt>คะแนน</dt><dd>ฟัง ${r.parts.L.c}/8 · อ่าน ${r.parts.R.c}/7 · เขียน ${r.parts.W.c}/5 · รวม <b>${r.auto}/20</b> · พูด ${r.parts.S.pending ? 'รอประเมิน' : r.parts.S.c + '/4'}${r.total !== null ? ` · รวม <b>${r.total}/24</b>` : ''}</dd>
        <dt>ทำเอง</dt><dd>${r.confirmed ? `<b>${r.autoInd}/20</b> (มีตัวช่วย ${r.assisted} ข้อ)` : 'ยังไม่ยืนยันบันทึกตัวช่วย'}</dd>
        ${r.supp ? `<dt>เสริม</dt><dd>${r.supp.c}/${r.supp.max} (ไม่รวมใน 24)</dd>` : ''}</dl>
        <label class="switch"><input type="checkbox" data-act="confirm-assist" data-f="${f}" ${a.assistConfirmed ? 'checked' : ''}> ยืนยัน: ข้อที่ไม่ได้บันทึกตัวช่วย ลูกทำเองโดยไม่มีผู้ใหญ่อ่าน แปล ชี้ หรือช่วยกด</label>
        <div class="notice">วิธีตอบข้อเขียน: เลือก/เรียงบัตรตัวอักษร และพิมพ์บนแป้นตัวอักษรในจอ — <b>ยังไม่ใช่หลักฐานว่าเขียนด้วยมือได้</b> · ข้ออ่านที่ผู้ใหญ่อ่านให้ฟัง จะไม่นับเป็นการอ่านเอง</div>
        <h4>ควรซ้อมต่อ</h4>${dx.length ? dx.map(d => `<div class="row"><span>• ${esc(d.text)}</span><button class="btn btn-sm" data-act="pcat" data-c="${d.cat}">ไปฝึก</button></div>`).join('') : '<p class="muted" style="margin:0">ไม่พบจุดที่ผิดซ้ำในข้อที่ระบบตรวจ</p>'}
      </div>
      <div class="panel"><h3>เฉลย สคริปต์ และคำตอบของลูก</h3><p class="muted" style="margin:0">แสดงเฉพาะชุดที่ส่งแล้ว · แตะ “ตัวช่วย” เพื่อบันทึกว่าข้อไหนมีตัวช่วย</p>
        ${MAIN_PARTS.map(p => group(p, L.BANK[f].items.filter(it => it.part === p))).join('')}
        ${a.includeSupplement ? group('X', L.BANK[f].supplement) : ''}</div>`;
  }
  function thumb(it) {
    const pic = it.picture || {};
    if (pic.scene) return L.scene(pic.scene);
    if (pic.field) return L.fieldScene(pic.field);
    if (pic.art) return L.icon(pic.art);
    if (it.ui === 'place') return L.scene(Object.assign({}, it.scene, { zones: it.zones }), { mode: 'place', placed: it.answer, trayIcons: Object.fromEntries(it.tray.map(t => [t.key, t.art])) });
    if (it.ui === 'colour') return L.scene(it.scene, { mode: 'colour', fills: { [it.answer.thing]: it.answer.colour } });
    if (it.options && it.options[0] && (it.options[0].art || it.options[0].group)) { const o = it.options.find(x => x.key === it.answer); return o.group ? groupPic(o.group) : L.icon(o.art); }
    return `<span style="font-size:22px;font-weight:700">${esc(it.part)}</span>`;
  }
  function resPill(ir, it) {
    if (it.part === 'S') return ir.res === 'correct' ? '<span class="pill ok">ตอบได้ 1</span>' : ir.res === 'wrong' ? '<span class="pill bad">ยังไม่ได้ 0</span>' : '<span class="pill warn">ยังไม่ได้ประเมิน</span>';
    return ir.res === 'correct' ? '<span class="pill ok">ถูก</span>' : ir.res === 'wrong' ? '<span class="pill bad">ผิด</span>' : '<span class="pill mute">ไม่ได้ตอบ</span>';
  }
  function itemRow(f, a, r, it) {
    const ir = r.items[it.id] || { res: 'blank' }; const v = a.answers[it.id];
    const as = assistOf(a, it.id); const open = UIS.pnote['as-' + it.id];
    const asText = as && (as.types || []).length ? as.types.map(t => (ASSIST_TYPES.find(x => x.id === t) || {}).th).join(', ') : (as && as.mode === 'independent' ? 'ทำเอง' : (a.assistConfirmed ? 'ทำเอง (ยืนยันแล้ว)' : 'ไม่ได้บันทึก'));
    const q = it.script ? `<div class="q" lang="en">${esc(it.script)}</div>` : '';
    const t = it.text ? `<div class="q" lang="en">${esc(it.text)}</div>` : (it.model ? `<div class="q" lang="en">copy: ${esc(it.model)}</div>` : (it.template && it.ui === 'keys' ? `<div class="q" lang="en">${esc(it.template)}</div>` : ''));
    const childAns = it.ui === 'speak' ? '' : `<div class="ans">ลูกตอบ: <b lang="en">${esc(isAnswered(it, v) || isPartial(it, v) ? answerText(it, v) : '— (ไม่ได้ตอบ)')}</b> · เฉลย: <b lang="en">${esc(keyText(it))}</b></div>`;
    const mode = it.mode ? `<span class="pill mute">วิธีตอบ: ${esc(L.MODE_TH[it.mode])}</span>` : '';
    const plays = it.part === 'L' ? `<span>ฟัง ${a.plays[it.id] || 0} รอบ${a.audioFails[it.id] ? ` · เสียงไม่ออก ${a.audioFails[it.id]} ครั้ง` : ''}</span>` : '';
    return `<div class="item-row"><div class="thumb">${thumb(it)}</div><div style="min-width:0;display:flex;flex-direction:column;gap:4px">
      <div class="meta"><b>${partTh(it.part)} ${it.n}</b><span>${it.id}</span><span>${it.skill} · ${esc(it.skillName)}</span>${resPill(ir, it)}${ir.assisted ? '<span class="pill warn">มีตัวช่วย</span>' : ''}${mode}${plays}</div>
      ${q}${t}${childAns}
      ${it.part === 'S' ? `<div class="ans">${speakSummary(a, it)}</div>` : ''}
      <div class="muted" style="font-size:14px">${esc(it.explain)}</div>
      <div class="row"><button class="btn btn-sm" data-act="toggle-assist" data-id="${it.id}">${ui('user')} ตัวช่วย: ${esc(asText)}</button></div>
      ${open ? assistEditor(f, a, it) : ''}
    </div></div>`;
  }
  function assistEditor(f, a, it) {
    const as = assistOf(a, it.id) || { types: [] };
    return `<div class="assist"><div class="chips"><button class="chip${as.mode === 'independent' && !(as.types || []).length ? ' on' : ''}" data-act="assist-indep" data-f="${f}" data-id="${it.id}">ทำเอง</button>
      ${ASSIST_TYPES.map(t => `<button class="chip${(as.types || []).includes(t.id) ? ' on' : ''}" data-act="assist-type" data-f="${f}" data-id="${it.id}" data-t="${t.id}">${esc(t.th)}</button>`).join('')}
      <button class="chip" data-act="assist-clear" data-f="${f}" data-id="${it.id}">ล้าง</button></div>
      <input type="text" id="note-${it.id}" placeholder="บันทึกเพิ่มเติม (ไม่ต้องใส่ชื่อจริง)" value="${esc(as.note || '')}" data-act="assist-note" data-f="${f}" data-id="${it.id}"></div>`;
  }
  function speakSummary(a, it) {
    const sp = (a.speaking || {})[it.id];
    const placed = it.ui === 'place' ? `ระบบบันทึกว่าลูกวาง: <b lang="en">${esc(answerText(it, a.answers[it.id]))}</b> (คำสั่ง: ${esc(keyText(it))}) · ` : '';
    return `${placed}ตัวอย่างคำตอบที่รับได้: <span lang="en">${esc(it.speak.samples.join(' / '))}</span>${sp && sp.note ? ` · บันทึก: ${esc(sp.note)}` : ''}`;
  }
  function pSpeaking() {
    const forms = L.FORMS.filter(f => formStatus(f) === 'submitted');
    if (!forms.length) return `<div class="panel"><p class="muted" style="margin:0">ยังไม่มีชุดที่ส่งแล้ว — ประเมินข้อพูดได้หลังส่งชุดนั้น (คำตอบของลูกในข้ออื่นไม่ถูกปลดล็อก)</p></div>`;
    return forms.map(f => {
      const a = att(f); const r = result(f);
      return `<div class="panel"><h3>ชุด ${f} — พูด ${r.parts.S.pending ? `<span class="pill warn">รอประเมิน ${r.parts.S.pending} ข้อ</span>` : `<span class="pill ok">${r.parts.S.c}/4</span>`}</h3>
        <p class="muted" style="margin:0">ให้ 1 คะแนนเมื่อคำตอบสื่อความหมายและตรงคำถาม คำเดียวก็ได้ เช่น “Four.” หรือ “I’m four.” ไม่หักคะแนนเรื่องสำเนียง · “ยังไม่ได้ประเมิน” ไม่เท่ากับตอบผิด</p>
        <div class="items">${L.BANK[f].items.filter(it => it.part === 'S').map(it => {
          const sp = (a.speaking || {})[it.id] || {}; const sc = sp.score;
          return `<div class="item-row"><div class="thumb">${thumb(it)}</div><div style="min-width:0;display:flex;flex-direction:column;gap:6px">
            <div class="meta"><b>พูด ${it.n}</b><span>${it.id}</span><span>${esc(it.skillName)}</span>${resPill(r.items[it.id], it)}${isAssisted(a, it.id) ? '<span class="pill warn">มีตัวช่วย</span>' : ''}</div>
            <div class="q" lang="en">${esc(it.speak.question)}</div>
            <div class="ans">${speakSummary(a, it)}</div>
            <div class="muted" style="font-size:14px">เกณฑ์: ${esc(it.speak.criteria)}</div>
            <div class="score-btns"><button class="btn btn-sm${sc === 1 ? ' btn-ok' : ''}" data-act="sp-score" data-f="${f}" data-id="${it.id}" data-v="1">${ui('check')} ตอบได้ (1)</button>
              <button class="btn btn-sm${sc === 0 ? ' btn-danger' : ''}" data-act="sp-score" data-f="${f}" data-id="${it.id}" data-v="0">${ui('x')} ยังไม่ได้ (0)</button>
              <button class="btn btn-sm${sc === undefined || sc === null ? ' btn-primary' : ''}" data-act="sp-score" data-f="${f}" data-id="${it.id}" data-v="">ยังไม่ได้ประเมิน</button></div>
            <input type="text" id="spn-${it.id}" placeholder="ลูกตอบว่า… (ไม่บังคับ ไม่ต้องใส่ชื่อจริง)" value="${esc(sp.note || '')}" data-act="sp-note" data-f="${f}" data-id="${it.id}">
          </div></div>`;
        }).join('')}</div></div>`;
    }).join('');
  }
  function pExport() {
    const hasData = L.FORMS.some(f => att(f));
    return `${notices()}<div class="panel"><h3>ส่งออกผล</h3>
      <p class="muted" style="margin:0">ไฟล์สร้างในเครื่องนี้ ไม่มีการส่งข้อมูลออกไปที่ใด ไม่ต้องสร้างบัญชี</p>
      <div class="row"><button class="btn" data-act="csv-items" ${hasData ? '' : 'disabled'}>${ui('down')} CSV รายข้อ</button><button class="btn" data-act="csv-summary" ${hasData ? '' : 'disabled'}>${ui('down')} CSV สรุปรายชุด</button>
      ${IN_ARTIFACT ? `<button class="btn" data-act="report-file" ${hasData ? '' : 'disabled'}>${ui('down')} รายงานสำหรับพิมพ์ (.html)</button>` : `<button class="btn" data-act="print" ${hasData ? '' : 'disabled'}>${ui('chart')} พิมพ์รายงาน</button><button class="btn" data-act="report-file" ${hasData ? '' : 'disabled'}>${ui('down')} รายงาน (.html)</button>`}</div>
      ${IN_ARTIFACT ? '<p class="muted" style="margin:0">ในหน้าตัวอย่างนี้สั่งพิมพ์โดยตรงไม่ได้ ให้บันทึกรายงาน .html แล้วเปิดไฟล์เพื่อพิมพ์หรือบันทึกเป็น PDF</p>' : ''}
      <div id="export-out"></div></div>
      <div class="panel"><h3>ไฟล์สำรอง (ย้ายเครื่องหรือกันข้อมูลหาย)</h3><p class="muted" style="margin:0">ไฟล์ .json เก็บประวัติทั้งหมด ใช้กู้คืนในเครื่องอื่นได้ด้วยตัวเอง (ไม่ใช่การซิงก์อัตโนมัติ)</p>
      <div class="row"><button class="btn" data-act="json-backup">${ui('down')} บันทึกไฟล์สำรอง</button><label class="btn">${ui('refresh')} กู้คืนจากไฟล์สำรอง<input type="file" accept=".json,application/json" id="restore-file" hidden></label></div></div>`;
  }
  function pSettings() {
    const vs = Speech.voices();
    return `<div class="panel"><h3>การสอบ</h3>
      <div class="row"><span>จำนวนรอบที่ฟังได้ต่อข้อ (ข้อฟัง)</span>${[1, 2, 3].map(n => `<button class="chip${DB.settings.plays === n ? ' on' : ''}" data-act="set" data-k="plays" data-v="${n}">${n} รอบ${n === 2 ? ' (ค่าเริ่มต้น)' : ''}</button>`).join('')}</div>
      <label class="switch"><input type="checkbox" data-act="set-check" data-k="breaks" ${DB.settings.breaks ? 'checked' : ''}> แสดงตัวเลือก “พักก่อน” ระหว่างพาร์ต</label>
      <label class="switch"><input type="checkbox" data-act="set-check" data-k="supplement" ${DB.settings.supplement ? 'checked' : ''}> เปิดแบบประเมินเสริม (ไม่เข้าพวก + A–Z) สำหรับชุดที่เริ่มใหม่ — คะแนนแยก ไม่รวมใน 24</label>
      <p class="muted" style="margin:0">ไม่มีนาฬิกานับถอยหลัง · การเปลี่ยนจำนวนรอบฟังมีผลกับข้อที่ยังไม่ได้ฟัง ควรใช้ค่าเดียวกันทุกชุดเพื่อเทียบผลได้</p></div>
      <div class="panel"><h3>เสียงภาษาอังกฤษ</h3>
      <p class="muted" style="margin:0">แอปใช้เสียงอ่านภาษาอังกฤษของเครื่อง (iPhone/iPad รองรับ) ${Speech.ok() ? `· พบเสียงภาษาอังกฤษ ${vs.length} เสียง` : '· <b>เบราว์เซอร์นี้ไม่มีเสียงอ่าน</b> ให้ผู้ปกครองอ่านสคริปต์ทีละข้อจากปุ่ม “ผู้ปกครอง” ในหน้าข้อสอบ'}</p>
      ${vs.length ? `<select id="voice-select" data-act="voice"><option value="">อัตโนมัติ (แนะนำ)</option>${vs.map(v => `<option value="${esc(v.voiceURI)}" ${DB.settings.voiceURI === v.voiceURI ? 'selected' : ''}>${esc(v.name)} (${esc(v.lang)})</option>`).join('')}</select>` : ''}
      <div class="row"><span>ความเร็ว</span>${[[0.75, 'ช้า'], [0.85, 'ปกติสำหรับเด็ก'], [0.95, 'เร็วขึ้น']].map(([v, t]) => `<button class="chip${DB.settings.rate === v ? ' on' : ''}" data-act="set" data-k="rate" data-v="${v}">${t}</button>`).join('')}</div>
      <div class="row"><button class="btn" data-act="test-voice">${ui('speaker')} ทดสอบเสียง: “Ben. B, E, N. Seven.”</button><span class="muted" id="voice-status"></span></div>
      <p class="muted" style="margin:0">ถ้าไม่มีเสียง: เพิ่มเสียงที่ การตั้งค่า &gt; การช่วยการเข้าถึง &gt; เนื้อหาที่พูด &gt; เสียง &gt; English และปิดโหมดเงียบ</p></div>
      <div class="panel"><h3>ข้อมูลในเครื่องนี้</h3>
      <p class="muted" style="margin:0">ลบประวัติทั้งหมด (ผลสอบ ผลฝึก การตั้งค่า) — ใช้เมื่อจะเริ่มใหม่กับเด็กอีกคน ควรส่งออกไฟล์สำรองก่อน</p>
      <div class="row"><button class="btn btn-danger" data-act="reset-ask">ลบประวัติทั้งหมดในเครื่องนี้</button></div></div>`;
  }

  /* =========================================================== overlays */
  function viewOverlay() {
    const o = UIS.overlay; if (!o) return '';
    if (o.kind === 'gate') {
      return `<div class="overlay" role="dialog" aria-modal="true" aria-label="สำหรับผู้ปกครอง"><div class="sheet">
        <h3>สำหรับผู้ปกครอง</h3><p class="muted" style="margin:0">แตะตัวเลขตามคำนี้ตามลำดับ</p>
        <div class="gate-words">${o.seq.map((d, i) => `<span style="opacity:${i < o.pos ? .35 : 1}">${TH_DIGITS[d]}</span>`).join(' · ')}</div>
        <div class="gate-digits">${o.pad.map(d => `<button class="btn" data-act="gate" data-d="${d}">${d}</button>`).join('')}</div>
        <div class="row"><span class="spacer"></span><button class="btn" data-act="close">ยกเลิก</button></div></div></div>`;
    }
    if (o.kind === 'sheet') return itemSheet(o);
    if (o.kind === 'confirm-submit') {
      const a = att(UIS.form); const un = unanswered(a).length;
      return `<div class="overlay" role="dialog" aria-modal="true"><div class="sheet"><h3>ยืนยันส่งชุด ${a.form}?</h3>
        ${un ? `<div class="notice warn">ยังไม่ได้ตอบ <b>${un} ข้อ</b> ข้อเหล่านี้จะนับเป็น “ไม่ได้ตอบ”</div>` : '<div class="notice ok">ตอบครบทุกข้อแล้ว</div>'}
        <p style="margin:0">เมื่อส่งแล้ว คำตอบจะถูกล็อกและบันทึกเป็นประวัติถาวรในเครื่องนี้ แก้ไขหรือทำชุดนี้ใหม่ไม่ได้ ชุดถัดไปจะเป็นโจทย์ใหม่</p>
        <div class="row"><button class="btn" data-act="close">กลับไปทำต่อ</button><span class="spacer"></span><button class="btn btn-primary" data-act="do-submit">${ui('send')} ยืนยันส่ง</button></div></div></div>`;
    }
    if (o.kind === 'reset') {
      return `<div class="overlay" role="dialog" aria-modal="true"><div class="sheet"><h3>ลบประวัติทั้งหมด?</h3>
        <p style="margin:0">ผลสอบทุกชุด ผลฝึก และการตั้งค่าในเครื่องนี้จะถูกลบถาวร พิมพ์คำว่า <b>ลบทั้งหมด</b> เพื่อยืนยัน</p>
        <input type="text" id="reset-confirm" autocomplete="off">
        <div class="row"><button class="btn" data-act="close">ยกเลิก</button><span class="spacer"></span><button class="btn btn-danger" data-act="reset-do">ลบถาวร</button></div></div></div>`;
    }
    if (o.kind === 'text') {
      return `<div class="overlay" role="dialog" aria-modal="true"><div class="sheet"><h3>${esc(o.title)}</h3><p class="muted" style="margin:0">${esc(o.note || 'คัดลอกข้อความนี้ไปวางใน Notes หรือ Excel')}</p>
        <textarea class="textout" id="text-out" readonly>${esc(o.text)}</textarea>
        <div class="row"><button class="btn" data-act="copy-text">คัดลอก</button><span class="spacer"></span><button class="btn" data-act="close">ปิด</button></div></div></div>`;
    }
    return '';
  }
  function itemSheet(o) {
    const a = att(UIS.form); const it = itemById(o.id);
    if (!a || !it) return '';
    const as = assistOf(a, it.id) || { types: [] };
    const isEx = !!it.example;
    let h = `<div class="overlay" role="dialog" aria-modal="true"><div class="sheet"><h3>ผู้ปกครอง · ${isEx ? 'ตัวอย่าง' : `${partTh(it.part)} ข้อ ${it.n}`} <span class="muted" style="font-size:14px">${it.id}</span></h3>`;
    if (it.audio) {
      h += `<div><b>อ่านออกเสียงแทน (เมื่อเสียงเครื่องใช้ไม่ได้)</b><div class="script" lang="en">${it.audio.map(s => s.spell ? `${esc(s.t)}…` : `${s.who ? `<b>${esc(s.who)}:</b> ` : ''}${esc(s.t)}`).join(' ')}</div>
        <p class="muted" style="margin:4px 0 0">อ่านช้า ๆ ชัด ๆ ไม่เกิน ${it.part === 'L' ? DB.settings.plays : 2} รอบ ไม่ชี้ ไม่ใบ้ ไม่แปล ${it.audio.some(s => s.spell) ? '· ตัวสะกดอ่านเป็นชื่อตัวอักษรทีละตัว' : ''}</p>
        ${!isEx ? `<div class="row" style="margin-top:6px"><button class="btn btn-sm${(as.types || []).includes('script') ? ' btn-ok' : ''}" data-act="sheet-script">บันทึกว่าผู้ใหญ่อ่านแทนเสียงเครื่อง</button>${it.part === 'L' && (a.plays[it.id] || 0) > 0 ? `<button class="btn btn-sm" data-act="sheet-refund">คืนรอบฟัง 1 รอบ (เสียงไม่ดัง/ไม่ได้ยิน)</button>` : ''}</div>` : ''}</div>`;
    } else if (!isEx) {
      h += `<p class="muted" style="margin:0">ข้อนี้ไม่มีเสียง ${it.part === 'R' ? 'ลูกต้องอ่านเอง ถ้าผู้ใหญ่อ่านให้ฟังต้องบันทึกตัวช่วย' : ''}</p>`;
    }
    if (!isEx) {
      h += `<div><b>บันทึกตัวช่วยของข้อนี้</b><div class="chips" style="margin-top:6px"><button class="chip${as.mode === 'independent' && !(as.types || []).length ? ' on' : ''}" data-act="assist-indep" data-f="${a.form}" data-id="${it.id}">ทำเอง</button>${ASSIST_TYPES.filter(t => t.id !== 'script').map(t => `<button class="chip${(as.types || []).includes(t.id) ? ' on' : ''}" data-act="assist-type" data-f="${a.form}" data-id="${it.id}" data-t="${t.id}">${esc(t.th)}</button>`).join('')}</div></div>`;
      if (it.part === 'S' && it.speak) {
        const sp = (a.speaking || {})[it.id] || {};
        h += `<div><b>ประเมินข้อพูดตอนนี้ (หรือทำภายหลังก็ได้)</b><div class="script" lang="en">${esc(it.speak.question)}<br><span style="font-size:17px">ตัวอย่าง: ${esc(it.speak.samples.join(' / '))}</span></div>
          <p class="muted" style="margin:4px 0">${esc(it.speak.criteria)}</p>
          <div class="score-btns"><button class="btn btn-sm${sp.score === 1 ? ' btn-ok' : ''}" data-act="sp-score" data-f="${a.form}" data-id="${it.id}" data-v="1">ตอบได้ (1)</button><button class="btn btn-sm${sp.score === 0 ? ' btn-danger' : ''}" data-act="sp-score" data-f="${a.form}" data-id="${it.id}" data-v="0">ยังไม่ได้ (0)</button><button class="btn btn-sm" data-act="sp-score" data-f="${a.form}" data-id="${it.id}" data-v="">ประเมินภายหลัง</button></div></div>`;
      }
      h += `<p class="muted" style="margin:0">หน้านี้ไม่แสดงเฉลยของข้ออื่น เฉลยทั้งชุดเปิดได้หลังส่งในหน้าผู้ปกครอง</p>`;
    }
    h += `<div class="row"><span class="spacer"></span><button class="btn btn-primary" data-act="close">กลับไปที่ข้อสอบ</button></div></div></div>`;
    return h;
  }
  function openGate(then) {
    const seq = []; while (seq.length < 3) { const d = 1 + Math.floor(Math.random() * 9); if (!seq.includes(d)) seq.push(d); }
    UIS.overlay = { kind: 'gate', seq, pos: 0, pad: shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]), then }; render();
  }

  /* =========================================================== render */
  function render(resetScroll) {
    const y = window.scrollY;
    let html = '';
    switch (UIS.view) {
      case 'home': html = viewHome(); break;
      case 'lobby': html = viewLobby(); break;
      case 'preflight': html = viewPreflight(); break;
      case 'exam': html = viewExam(); break;
      case 'done': html = viewDone(); break;
      case 'practiceHome': html = viewPracticeHome(); break;
      case 'practice': html = viewPractice(); break;
      case 'parent': html = viewParent(); break;
      default: html = viewHome();
    }
    html += viewOverlay();
    if (UIS.toast) html += `<div class="toast" role="status">${esc(UIS.toast)}</div>`;
    const active = document.activeElement && document.activeElement.id;
    $app.innerHTML = html;
    if (active) { const el = document.getElementById(active); if (el && el.tagName === 'INPUT' && el.type === 'text') { el.focus(); const n = el.value.length; try { el.setSelectionRange(n, n); } catch (e) { /* ignore */ } } }
    window.scrollTo(0, resetScroll ? 0 : y);
  }

  /* =========================================================== audio actions */
  function playItem(it, mode) {
    const a = mode === 'exam' ? att(UIS.form) : null;
    const limited = mode === 'exam' && it.part === 'L';
    if (limited && (a.plays[it.id] || 0) >= DB.settings.plays) return;
    if (limited && UIS.playing === it.id) return; // ignore double taps while the clip is playing
    let counted = false;
    UIS.playing = it.id; UIS.fail = null; render();
    Speech.play(it.audio, {
      onStart: () => { if (limited && !counted && editable(a)) { counted = true; a.plays[it.id] = (a.plays[it.id] || 0) + 1; touch(a); saveDB(); render(); } },
      onEnd: () => { if (UIS.playing === it.id) { UIS.playing = null; render(); } },
      onFail: () => {
        if (limited && editable(a)) { if (counted) { a.plays[it.id] = Math.max(0, (a.plays[it.id] || 1) - 1); } a.audioFails[it.id] = (a.audioFails[it.id] || 0) + 1; saveDB(); }
        UIS.playing = null; UIS.fail = it.id; render();
      }
    }, mode === 'exam' && AUDIO_FILES[it.id]);
  }

  /* =========================================================== events */
  function curItem() {
    if (UIS.view === 'practice') { const p = UIS.practice; return p && p.idx < p.order.length ? itemById(p.order[p.idx]) : null; }
    const a = att(UIS.form); if (!a) return null; const st = steps(a)[a.step]; return st && st.k === 'item' ? itemById(st.id) : null;
  }
  function goStep(n) {
    const a = att(UIS.form); if (!editable(a)) return; const S = steps(a);
    a.step = Math.max(0, Math.min(S.length - 1, n)); touch(a); saveDB();
    Speech.stop(); UIS.playing = null; UIS.fail = null; UIS.sel = null; UIS.crayon = null; render(true);
  }
  function answerFor(it) { return UIS.view === 'practice' ? UIS.practice.ans[it.id] : (att(UIS.form) || { answers: {} }).answers[it.id]; }
  function store(it, val) {
    if (UIS.view === 'practice') { const p = UIS.practice; if (p.fb === 'ok' || p.reveal) return; p.ans[it.id] = val; p.fb = null; practiceCheck(it); }
    else setAnswer(it, val);
  }
  function interactionAllowed() { if (UIS.view === 'practice') return true; const a = att(UIS.form); return editable(a); }

  $app.addEventListener('click', (e) => {
    Speech.unlock();
    const zone = e.target.closest('[data-zone]'); const thing = e.target.closest('[data-thing]');
    const btn = e.target.closest('[data-act]');
    const it = (UIS.view === 'exam' || UIS.view === 'practice') ? curItem() : null;
    if (zone && it && it.ui === 'place' && interactionAllowed() && !UIS.overlay) {
      const cur = answerFor(it) || {}; const z = zone.dataset.zone;
      if (UIS.sel) { store(it, { obj: UIS.sel, zone: z }); UIS.sel = null; }
      else if (cur.zone === z) store(it, null); // tap the placed thing again to pick it up
      else if (cur.obj) store(it, { obj: cur.obj, zone: z }); // move the placed thing
      else { toast('แตะเลือกของก่อน แล้วแตะกรอบที่จะวาง'); return; }
      render(); return;
    }
    if (thing && it && it.ui === 'colour' && interactionAllowed() && !UIS.overlay) {
      const c = UIS.crayon; if (!c) { toast('แตะเลือกสีก่อน แล้วแตะของในภาพ'); return; }
      store(it, { thing: thing.dataset.thing, colour: c }); render(); return;
    }
    if (!btn) return;
    const act = btn.dataset.act; const d = btn.dataset;
    if (btn.tagName === 'INPUT') return; // handled by change/input events
    switch (act) {
      case 'home': setView('home'); break;
      case 'go-exam': setView('lobby'); break;
      case 'go-practice': UIS.practice = null; setView('practiceHome'); break;
      case 'go-parent': openGate(() => setView('parent', { ptab: 'summary' })); break;
      case 'go-parent-form': openGate(() => setView('parent', { ptab: 'speaking', pform: d.f })); break;
      case 'preflight': setView('preflight', { form: d.f }); break;
      case 'start-form': startForm(d.f); break;
      case 'resume-form': { const a = att(d.f); if (a) { a.lastActive = Date.now(); saveDB(); } setView('exam', { form: d.f }); break; }
      case 'pause': { const a = att(UIS.form); if (a) { touch(a); saveDB(); } setView('home'); toast('บันทึกไว้แล้ว กลับมาทำต่อได้'); break; }
      case 'next': { const a = att(UIS.form); goStep(a.step + 1); break; }
      case 'prev': { const a = att(UIS.form); goStep(a.step - 1); break; }
      case 'goto': goStep(+d.step); break;
      case 'play': {
        if (UIS.view === 'practice') { if (it) playItem(it, 'practice'); break; }
        const a = att(UIS.form); const st = steps(a)[a.step];
        if (st.k === 'example') { const ex = L.EXAMPLES[st.part]; UIS.playing = ex.id; render(); Speech.play(ex.audio, { onEnd: () => { UIS.playing = null; render(); }, onFail: () => { UIS.playing = null; UIS.fail = ex.id; render(); } }); break; }
        if (it) playItem(it, it.part === 'L' ? 'exam' : 'free');
        break;
      }
      case 'play-instr': { const target = it || (UIS.view === 'exam' ? L.EXAMPLES[steps(att(UIS.form))[att(UIS.form).step].part] : null); if (target) Speech.play([{ v: 'n', t: target.instr }], { onFail: () => toast('เสียงไม่ออก ตรวจเสียงเครื่องหรือโหมดเงียบ') }); break; }
      case 'choose': if (it && interactionAllowed()) { if (UIS.view === 'practice' && UIS.practice.wrong.includes(d.key)) break; store(it, d.key); render(); } break;
      case 'yn': if (it && interactionAllowed()) { store(it, d.v === '1'); render(); } break;
      case 'tray': if (it && interactionAllowed()) { UIS.sel = UIS.sel === d.obj ? null : d.obj; render(); } break;
      case 'crayon': if (interactionAllowed()) { UIS.crayon = UIS.crayon === d.c ? null : d.c; render(); } break;
      case 'tile': if (it && interactionAllowed()) {
        const n = it.template.split('').filter(c => c === '_').length; const cur = (answerFor(it) || Array(n).fill(null)).slice();
        while (cur.length < n) cur.push(null);
        const slot = cur.findIndex(x => x === null || x === undefined); if (slot === -1) break;
        cur[slot] = +d.i; store(it, cur); render();
      } break;
      case 'slot': if (it && interactionAllowed()) { const cur = (answerFor(it) || []).slice(); if (cur[+d.i] === null || cur[+d.i] === undefined) break; cur[+d.i] = null; if (UIS.view === 'practice') UIS.practice.ans[it.id] = cur; else setAnswer(it, cur); render(); } break;
      case 'key': if (it && interactionAllowed()) { const cur = String(answerFor(it) || ''); const max = it.template ? 1 : it.answer.length; if (cur.length >= max) break; store(it, cur + d.k); render(); } break;
      case 'bksp': if (it && interactionAllowed()) { const cur = String(answerFor(it) || ''); const nv = cur.slice(0, -1); if (UIS.view === 'practice') UIS.practice.ans[it.id] = nv; else setAnswer(it, nv); render(); } break;
      case 'parent-sheet': { const a = att(UIS.form); const st = steps(a)[a.step]; const id = st.k === 'item' ? st.id : (st.k === 'example' ? L.EXAMPLES[st.part].id : null); if (!id) { toast('ปุ่มนี้ใช้ในหน้าข้อสอบ'); break; } openGate(() => { UIS.overlay = { kind: 'sheet', id }; render(); }); break; }
      case 'submit': openGate(() => { UIS.overlay = { kind: 'confirm-submit' }; render(); }); break;
      case 'do-submit': { const a = att(UIS.form); if (!editable(a)) break; touch(a); a.status = 'submitted'; a.submittedAt = Date.now(); saveDB(); UIS.overlay = null; setView('done', { form: a.form }); break; }
      case 'gate': { const o = UIS.overlay; if (+d.d === o.seq[o.pos]) { o.pos++; if (o.pos >= o.seq.length) { UIS.overlay = null; o.then(); } else render(); } else { openGate(o.then); toast('ไม่ตรง ลองใหม่'); } break; }
      case 'close': UIS.overlay = null; render(); break;
      case 'sheet-script': { const a = att(UIS.form); const id = UIS.overlay.id; const as = a.assist[id] || (a.assist[id] = { types: [] }); as.types = as.types || []; if (!as.types.includes('script')) as.types.push('script'); as.mode = 'assisted'; saveDB(); toast('บันทึกแล้ว'); render(); break; }
      case 'sheet-refund': { const a = att(UIS.form); const id = UIS.overlay.id; if (editable(a) && a.plays[id] > 0) { a.plays[id]--; a.audioFails[id] = (a.audioFails[id] || 0) + 1; saveDB(); toast('คืนรอบฟังแล้ว 1 รอบ'); } render(); break; }
      case 'assist-indep': { const a = att(d.f); a.assist[d.id] = { mode: 'independent', types: [], note: (a.assist[d.id] || {}).note || '' }; saveDB(); render(); break; }
      case 'assist-type': { const a = att(d.f); const as = a.assist[d.id] || (a.assist[d.id] = { types: [] }); as.types = as.types || []; const i = as.types.indexOf(d.t); if (i >= 0) as.types.splice(i, 1); else as.types.push(d.t); as.mode = as.types.length ? 'assisted' : 'independent'; saveDB(); render(); break; }
      case 'assist-clear': { const a = att(d.f); delete a.assist[d.id]; saveDB(); render(); break; }
      case 'toggle-assist': UIS.pnote['as-' + d.id] = !UIS.pnote['as-' + d.id]; render(); break;
      case 'sp-score': { const a = att(d.f); if (!a) break; a.speaking = a.speaking || {}; const sp = a.speaking[d.id] || (a.speaking[d.id] = {}); sp.score = d.v === '' ? null : +d.v; sp.at = Date.now(); saveDB(); render(); break; }
      case 'ptab': UIS.ptab = d.t; sset(VIEW_KEY, { view: 'parent', ptab: UIS.ptab, pform: UIS.pform }); render(true); break;
      case 'pform': UIS.pform = d.f; render(); break;
      case 'pcat': startPractice(d.c); break;
      case 'p-next': { const p = UIS.practice; const cur = curItem(); if (cur) p.done.push(cur.id); p.idx++; Object.assign(p, { tries: 0, fb: null, reveal: false, wrong: [], dim: [], usedHint: false, hintObj: null, hintColour: null, ghost: false }); UIS.sel = null; UIS.crayon = null; Speech.stop();
        if (p.idx >= p.order.length) { const s = practiceStats(p.cat); s.sessions++; s.first += p.first; s.items += p.order.length; s.last = Date.now(); DB.practice.stats[p.cat] = s; DB.practice.log.push({ at: Date.now(), cat: p.cat, first: p.first, total: p.order.length }); saveDB(); }
        render(true); break; }
      case 'p-hint': if (it) { practiceHint(it); render(); } break;
      case 'p-model': if (it && it.modelAudio) Speech.play(it.modelAudio, {}); else if (it && it.speak) Speech.play([{ v: 'k', t: it.speak.samples[0] }], {}); break;
      case 'test-voice': {
        const out = document.getElementById('voice-status'); if (out) out.textContent = 'กำลังเล่น…';
        Speech.play([{ v: 'n', t: 'Ben.' }, { v: 'n', t: 'B', spell: true }, { v: 'n', t: 'E', spell: true }, { v: 'n', t: 'N', spell: true }, { v: 'n', t: 'Seven.' }], {
          onStart: () => { const el = document.getElementById('voice-status'); if (el) el.textContent = 'มีเสียง ✓ ถ้ายังไม่ได้ยิน ให้ปิดโหมดเงียบและเพิ่มระดับเสียง'; },
          onFail: () => { const el = document.getElementById('voice-status'); if (el) el.textContent = 'เสียงไม่ออก — ใช้การอ่านสคริปต์โดยผู้ปกครองแทนได้'; }
        });
        break;
      }
      case 'set': { const v = d.k === 'rate' ? parseFloat(d.v) : parseInt(d.v, 10); DB.settings[d.k] = v; saveDB(); render(); break; }
      case 'csv-items': exportFile(`little-english-results-items-${stamp()}.csv`, csvItems(), 'CSV รายข้อ'); break;
      case 'csv-summary': exportFile(`little-english-results-summary-${stamp()}.csv`, csvSummary(), 'CSV สรุปรายชุด'); break;
      case 'json-backup': exportFile(`little-english-backup-${stamp()}.json`, JSON.stringify({ app: 'little-english-test-lab', exportedAt: new Date().toISOString(), data: DB }, null, 1), 'ไฟล์สำรอง'); break;
      case 'report-file': exportFile(`little-english-report-${stamp()}.html`, reportHtml(true), 'รายงาน'); break;
      case 'print': { let pr = document.getElementById('print-root'); if (!pr) { pr = document.createElement('div'); pr.id = 'print-root'; document.body.appendChild(pr); } pr.innerHTML = reportHtml(false); window.print(); break; }
      case 'copy-text': { const ta = document.getElementById('text-out'); const done = () => toast('คัดลอกแล้ว'); try { navigator.clipboard.writeText(ta.value).then(done, () => { ta.select(); }); } catch (er) { ta.select(); } break; }
      case 'reset-ask': UIS.overlay = { kind: 'reset' }; render(); break;
      case 'reset-do': { const v = (document.getElementById('reset-confirm') || {}).value; if ((v || '').trim() !== 'ลบทั้งหมด') { toast('พิมพ์ “ลบทั้งหมด” ให้ตรงก่อน'); break; } DB = freshDB(); saveDB(); UIS.overlay = null; setView('home'); toast('ลบประวัติแล้ว'); break; }
    }
  });
  $app.addEventListener('change', (e) => {
    const t = e.target; const d = t.dataset || {};
    if (t.id === 'restore-file' && t.files && t.files[0]) { restore(t.files[0]); return; }
    if (d.act === 'set-check' || d.act === 'toggle-supp') { DB.settings[d.k || 'supplement'] = t.checked; saveDB(); render(); }
    if (d.act === 'confirm-assist') { const a = att(d.f); a.assistConfirmed = t.checked; saveDB(); render(); }
    if (d.act === 'voice') { DB.settings.voiceURI = t.value; saveDB(); }
  });
  $app.addEventListener('input', (e) => {
    const t = e.target; const d = t.dataset || {};
    if (d.act === 'assist-note') { const a = att(d.f); const as = a.assist[d.id] || (a.assist[d.id] = { types: [], mode: 'independent' }); as.note = t.value; saveDB(); }
    if (d.act === 'sp-note') { const a = att(d.f); a.speaking = a.speaking || {}; const sp = a.speaking[d.id] || (a.speaking[d.id] = { score: null }); sp.note = t.value; saveDB(); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { Speech.stop(); const a = UIS.form && att(UIS.form); if (a && editable(a)) { touch(a); saveDB(); } } });

  /* =========================================================== export */
  const stamp = () => new Date().toISOString().slice(0, 10);
  const csvCell = (v) => { const s = v === null || v === undefined ? '' : String(v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const csv = (rows) => '﻿' + rows.map(r => r.map(csvCell).join(',')).join('\r\n');
  function csvItems() {
    const rows = [['form', 'form_status', 'started_at', 'submitted_at', 'item_id', 'part', 'skill_code', 'skill_name_th', 'item_type', 'question_or_script', 'child_answer', 'correct_answer', 'result', 'assistance', 'assistance_types', 'assist_note', 'response_mode', 'speaking_score', 'speaking_note', 'plays_used', 'audio_failures', 'supplement']];
    L.FORMS.forEach(f => {
      const a = att(f); if (!a) return; const r = result(f); const sub = a.status === 'submitted';
      const list = L.BANK[f].items.concat(a.includeSupplement ? L.BANK[f].supplement : []);
      list.forEach(it => {
        const v = a.answers[it.id]; const ir = r.items[it.id] || {}; const as = assistOf(a, it.id) || {}; const sp = (a.speaking || {})[it.id] || {};
        const resTxt = !sub ? 'not_submitted' : (it.part === 'S' ? (ir.res === 'pending' ? 'not_evaluated' : ir.res) : ir.res);
        rows.push([f, a.status, isoDate(a.startedAt), isoDate(a.submittedAt), it.id, it.part, it.skill, it.skillName, it.type,
          sub ? (it.script || it.text || it.model || it.template || '') : '(hidden until submitted)',
          it.ui === 'speak' ? '' : (isAnswered(it, v) || isPartial(it, v) ? answerText(it, v) : ''),
          sub ? keyText(it) : '(hidden until submitted)', resTxt,
          isAssisted(a, it.id) ? 'assisted' : (as.mode === 'independent' || a.assistConfirmed ? 'independent' : 'not_recorded'),
          (as.types || []).join('|'), as.note || '', it.mode ? L.MODE_TH[it.mode] + ' (not handwriting)' : '',
          it.part === 'S' ? (sp.score === 1 || sp.score === 0 ? sp.score : 'not_evaluated') : '', sp.note || '',
          a.plays[it.id] || '', a.audioFails[it.id] || '', it.supplement ? 'yes' : 'no']);
      });
    });
    return csv(rows);
  }
  function csvSummary() {
    const rows = [['form', 'status', 'started_at', 'submitted_at', 'listening_of_8', 'reading_of_7', 'writing_of_5', 'auto_scored_of_20', 'independent_of_20', 'assist_log_confirmed', 'assisted_items', 'speaking_of_4', 'speaking_not_evaluated', 'total_of_24', 'supplement_score', 'minutes_active']];
    L.FORMS.forEach(f => {
      const a = att(f); if (!a) return; const r = result(f); const sub = a.status === 'submitted';
      rows.push([f, a.status, isoDate(a.startedAt), isoDate(a.submittedAt), sub ? r.parts.L.c : '', sub ? r.parts.R.c : '', sub ? r.parts.W.c : '', sub ? r.auto : '', sub && r.confirmed ? r.autoInd : '', r.confirmed ? 'yes' : 'no', sub ? r.assisted : '',
        sub && !r.parts.S.pending ? r.parts.S.c : '', sub ? r.parts.S.pending : '', sub && r.total !== null ? r.total : '', r.supp ? `${r.supp.c}/${r.supp.max}` : '', Math.round((a.activeMs || 0) / 60000)]);
    });
    return csv(rows);
  }
  function reportHtml(standalone) {
    const done = L.FORMS.filter(f => formStatus(f) === 'submitted');
    const rows = L.FORMS.filter(f => att(f)).map(f => { const r = result(f); const sub = r.status === 'submitted'; return `<tr><td>${f}</td><td>${sub ? 'ส่งแล้ว' : 'กำลังทำ'}</td><td>${fmtDay(r.a.submittedAt || r.a.startedAt)}</td><td>${sub ? r.parts.L.c + '/8' : '–'}</td><td>${sub ? r.parts.R.c + '/7' : '–'}</td><td>${sub ? r.parts.W.c + '/5' : '–'}</td><td>${sub ? r.auto + '/20' : '–'}</td><td>${sub && r.confirmed ? r.autoInd + '/20' : '–'}</td><td>${sub ? (r.parts.S.pending ? 'รอประเมินการพูด' : r.parts.S.c + '/4') : '–'}</td><td>${sub && r.total !== null ? r.total + '/24' : '–'}</td></tr>`; }).join('');
    const cons = consistency();
    const detail = done.map(f => {
      const a = att(f); const r = result(f); const dx = diagnose(f);
      const list = L.BANK[f].items.map(it => { const ir = r.items[it.id]; const v = a.answers[it.id]; return `<tr><td>${it.id}</td><td>${esc(it.skillName)}</td><td>${it.ui === 'speak' ? '(พูด)' : esc(isAnswered(it, v) || isPartial(it, v) ? answerText(it, v) : '—')}</td><td>${esc(keyText(it))}</td><td>${it.part === 'S' ? (ir.res === 'pending' ? 'ยังไม่ได้ประเมิน' : ir.res === 'correct' ? '1' : '0') : (ir.res === 'correct' ? '✓' : ir.res === 'wrong' ? '✗' : 'ไม่ได้ตอบ')}</td><td>${ir.assisted ? 'มีตัวช่วย' : ''}</td></tr>`; }).join('');
      return `<h2>ชุด ${f}</h2><p>ส่ง ${fmtDate(a.submittedAt)} · ฟัง ${r.parts.L.c}/8 · อ่าน ${r.parts.R.c}/7 · เขียน ${r.parts.W.c}/5 · รวม ${r.auto}/20 · ทำเอง ${r.confirmed ? r.autoInd + '/20' : 'ยังไม่ยืนยัน'} · พูด ${r.parts.S.pending ? 'รอประเมิน' : r.parts.S.c + '/4'}</p>
        ${dx.length ? `<p><b>ควรซ้อมต่อ:</b> ${dx.map(x => esc(x.text)).join(' · ')}</p>` : ''}<table><thead><tr><th>ข้อ</th><th>ทักษะ</th><th>ลูกตอบ</th><th>เฉลย</th><th>ผล</th><th>ตัวช่วย</th></tr></thead><tbody>${list}</tbody></table>`;
    }).join('');
    const body = `<h1>Little English Test Lab — รายงานผล</h1><p>พิมพ์เมื่อ ${fmtDate(Date.now())}</p>
      <p class="note">ข้อสอบจำลองสำหรับเด็กอนุบาล อิงรูปแบบกิจกรรม Cambridge Pre A1 Starters แต่แต่งโจทย์ใหม่ทั้งหมด ไม่ใช่ข้อสอบจริง ไม่ใช่ข้อสอบโรงเรียน และไม่ใช้รับรองระดับ CEFR · ข้อเขียนตอบด้วยบัตรตัวอักษร/แป้นในจอ ไม่ใช่หลักฐานการเขียนด้วยมือ · “ทำเอง” นับเฉพาะข้อที่ถูกโดยไม่มีตัวช่วย</p>
      <table><thead><tr><th>ชุด</th><th>สถานะ</th><th>วันที่</th><th>ฟัง</th><th>อ่าน</th><th>เขียน</th><th>รวม/20</th><th>ทำเอง/20</th><th>พูด/4</th><th>รวม/24</th></tr></thead><tbody>${rows}</tbody></table>
      ${chartSvg().replace(/var\(--primary\)/g, '#2459D6').replace(/var\(--ok\)/g, '#1E9E6A').replace(/var\(--line\)/g, '#D9DEEA')}
      <p><b>ทักษะที่เริ่มทำได้สม่ำเสมอในชุดฝึกนี้:</b> ${Object.keys(cons.steady).map(k => esc(L.SKILLS[k])).join(', ') || 'ยังไม่มี (ต้องทำเองถูกครบ 2 รอบติดกัน)'}</p>${detail}`;
    const css = `.rpt{font-family:Sarabun,Thonburi,system-ui,sans-serif;color:#111;font-size:13px;line-height:1.45}.rpt h1{font-size:20px}.rpt h2{font-size:16px;margin-top:22px}.rpt table{border-collapse:collapse;width:100%;margin:8px 0}.rpt th,.rpt td{border:1px solid #ccc;padding:4px 6px;text-align:left;vertical-align:top}.rpt .note{background:#f3f4f8;padding:8px;border-radius:6px}.rpt svg{max-width:560px;width:100%}.rpt svg text{font-size:12px;fill:#444}`;
    if (standalone) return `<!doctype html><html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Little English Test Lab report</title><style>body{margin:24px}${css}</style></head><body><div class="rpt">${body}</div></body></html>`;
    return `<style>${css}</style><div class="rpt">${body}</div>`;
  }
  async function exportFile(name, text, title) {
    if (IN_ARTIFACT) {
      try {
        const dl = await window.claude.use('downloads');
        if (dl) { await dl.save({ filename: name, data: text }); toast('บันทึกไฟล์แล้ว'); return; }
      } catch (e) { if (e && e.code === 'declined') { toast('ยกเลิกการบันทึก'); return; } }
      UIS.overlay = { kind: 'text', title, text }; render(); return;
    }
    try {
      const type = name.endsWith('.csv') ? 'text/csv;charset=utf-8' : name.endsWith('.json') ? 'application/json' : 'text/html;charset=utf-8';
      const url = URL.createObjectURL(new Blob([text], { type }));
      const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000); toast('สร้างไฟล์แล้ว: ' + name);
    } catch (e) { UIS.overlay = { kind: 'text', title, text }; render(); }
  }
  function restore(file) {
    const rd = new FileReader();
    rd.onload = () => {
      try {
        const obj = JSON.parse(rd.result); const d = obj && obj.data;
        if (!d || !d.attempts || !d.settings) throw new Error('bad');
        DB = Object.assign(freshDB(), d); saveDB(); toast('กู้คืนข้อมูลแล้ว'); render();
      } catch (e) { toast('ไฟล์นี้ไม่ใช่ไฟล์สำรองของแอปนี้'); }
    };
    rd.readAsText(file);
  }

  /* =========================================================== boot */
  const saved = sget(VIEW_KEY);
  if (saved && saved.view) {
    if (saved.view === 'exam' && saved.form && formStatus(saved.form) === 'in_progress') Object.assign(UIS, { view: 'exam', form: saved.form });
    else if (saved.view === 'practiceHome' || saved.view === 'lobby') UIS.view = saved.view;
  }
  render(true);
  // test hook (used by automated tests only; harmless for users)
  window.__LETL__ = { get DB() { return DB; }, result, diagnose, consistency, Speech, steps: (f) => steps(att(f)), itemById };
})();
