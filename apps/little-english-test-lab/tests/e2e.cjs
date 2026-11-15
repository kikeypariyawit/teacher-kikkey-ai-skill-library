// End-to-end test for Little English Test Lab (Chromium via Playwright).
// Run: node build.mjs && node tests/e2e.cjs [screenshotDir]
// Uses a fake speechSynthesis (headless Chromium has no voices) and screen-size
// emulation of iPhone / iPad. It does NOT run on a real iPhone/iPad or Safari.
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const ROOT = path.resolve(__dirname, '..');
const URL = 'file://' + path.join(ROOT, 'dist/little-english-test-lab.html');
const SHOTS = process.argv[2] || path.join(ROOT, 'tests/screenshots');
fs.mkdirSync(SHOTS, { recursive: true });

const TTS = (mode) => `(() => {
  const mode = ${JSON.stringify(mode)};
  if (mode === 'none') { try { delete window.speechSynthesis; } catch (e) {} Object.defineProperty(window, 'speechSynthesis', { value: undefined, configurable: true }); window.SpeechSynthesisUtterance = undefined; return; }
  const spoken = []; window.__spoken = spoken;
  window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
  const synth = { speaking: false, pending: false, paused: false,
    getVoices() { return [{ name: 'Samantha', lang: 'en-US', voiceURI: 'sam', localService: true }, { name: 'Daniel', lang: 'en-GB', voiceURI: 'dan', localService: true }]; },
    addEventListener() {}, cancel() { this.speaking = false; }, resume() {},
    speak(u) { spoken.push(u.text); if (mode === 'silent') return; this.speaking = true;
      setTimeout(() => { u.onstart && u.onstart(); setTimeout(() => { this.speaking = false; u.onend && u.onend(); }, 15); }, 5); } };
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
})();`;

let pass = 0; const failures = [];
function check(cond, msg) { if (cond) { pass++; console.log('  ✓ ' + msg); } else { failures.push(msg); console.log('  ✗ ' + msg); } }

async function newCtx(browser, { viewport, tts = 'ok', isMobile = false } = {}) {
  const ctx = await browser.newContext({ viewport: viewport || { width: 820, height: 1180 }, deviceScaleFactor: 1, isMobile, hasTouch: isMobile, acceptDownloads: true });
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  await ctx.addInitScript(TTS(tts));
  return ctx;
}
async function open(ctx) {
  const p = await ctx.newPage(); p.__errors = [];
  p.on('pageerror', e => p.__errors.push(e.message));
  p.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED|net::/.test(m.text())) p.__errors.push(m.text()); });
  await p.goto(URL); return p;
}
const shot = (p, name) => p.screenshot({ path: path.join(SHOTS, name + '.png') });
async function passGate(p) {
  await p.waitForSelector('.gate-words');
  const words = await p.$$eval('.gate-words span', els => els.map(e => e.textContent.trim()));
  const TH = ['ศูนย์', 'หนึ่ง', 'สอง', 'สาม', 'สี่', 'ห้า', 'หก', 'เจ็ด', 'แปด', 'เก้า'];
  for (const w of words) await p.click(`[data-act=gate][data-d="${TH.indexOf(w)}"]`);
}
async function curStep(p) { return p.evaluate(() => { const a = window.__LETL__.DB.attempts; const f = Object.keys(a).find(k => a[k].status === 'in_progress'); if (!f) return null; const s = window.__LETL__.steps(f); return Object.assign({ form: f, index: a[f].step }, s[a[f].step]); }); }
async function item(p, id) { return p.evaluate((i) => JSON.parse(JSON.stringify(window.__LETL__.itemById(i))), id); }

// answer the current item; good=true → correct answer, false → a wrong one
async function answer(p, it, good) {
  switch (it.ui) {
    case 'choice': { const key = good ? it.answer : it.options.find(o => o.key !== it.answer).key; await p.click(`[data-act=choose][data-key="${key}"]`); break; }
    case 'yesno': await p.click(`[data-act=yn][data-v="${(good ? it.answer : !it.answer) ? 1 : 0}"]`); break;
    case 'place': { const obj = it.answer.obj; const zone = good ? it.answer.zone : it.zones.find(z => z.id !== it.answer.zone).id; await p.click(`[data-act=tray][data-obj="${obj}"]`); await p.click(`rect[data-zone="${zone}"]`, { force: true }); break; }
    case 'colour': { const c = good ? it.answer.colour : it.palette.find(x => x !== it.answer.colour); await p.click(`[data-act=crayon][data-c="${c}"]`); await p.click(`rect.tap-hit[data-thing="${it.answer.thing}"]`, { force: true }); break; }
    case 'tiles': {
      if (it.type === 'W.missing') { const i = good ? it.tiles.indexOf(it.answer) : it.tiles.findIndex(t => t !== it.answer); await p.click(`[data-act=tile][data-i="${i}"]`); }
      else { const used = new Set(); const order = it.answer.split('').map(ch => { const i = it.tiles.findIndex((t, k) => t === ch && !used.has(k)); used.add(i); return i; }); if (!good) order.reverse(); for (const i of order) await p.click(`[data-act=tile][data-i="${i}"]`); }
      break;
    }
    case 'keys': { const w = good ? it.answer : (it.keyCase === 'upper' ? 'Q' : 'xyz'.slice(0, it.answer.length)); for (const ch of w) await p.click(`[data-act=key][data-k="${ch}"]`); break; }
    default: break; // speaking: child answers aloud
  }
}
async function next(p) { await p.click('[data-act=next]'); }

(async () => {
  const browser = await chromium.launch();

  /* ---------------- 1. Form A full path on iPad size ---------------- */
  console.log('\n[1] Form A — start, pause, reload, submit, lock (iPad 820×1180)');
  let ctx = await newCtx(browser);
  let p = await open(ctx);
  const homeText = await p.innerText('body');
  check(['เริ่มสอบ', 'ฝึกก่อน', 'สำหรับผู้ปกครอง'].every(t => homeText.includes(t)), 'home shows the 3 choices: เริ่มสอบ / ฝึกก่อน / สำหรับผู้ปกครอง');
  await shot(p, 'ipad-01-home');
  await p.click('[data-act=go-exam]');
  check(await p.$('[data-act=preflight][data-f=A]') !== null && await p.$('[data-f=B]') === null, 'lobby: A startable, B–G locked');
  await p.click('[data-act=preflight][data-f=A]');
  await p.click('[data-act=start-form]');
  // intro + example
  await next(p); await shot(p, 'ipad-02-example-listening');
  await next(p);
  // L1: play twice, third disabled
  let st = await curStep(p); let it = await item(p, st.id);
  await p.click('[data-act=play]'); await p.click('[data-act=play]'); // a double tap while playing must not use a second play
  await p.waitForFunction(() => !document.querySelector('.playbtn.playing'));
  const afterDouble = await p.evaluate(() => window.__LETL__.DB.attempts.A.plays['A-L01']);
  check(afterDouble === 1, `double tap while playing counts once (${afterDouble})`);
  await p.click('[data-act=play]'); await p.waitForFunction(() => !document.querySelector('.playbtn.playing'));
  const plays = await p.evaluate(() => window.__LETL__.DB.attempts.A.plays['A-L01']);
  check(plays === 2, `listening item counts successful plays (${plays} of 2)`);
  check(await p.$eval('[data-act=play]', b => b.disabled), 'play button is disabled after 2 plays');
  const spoken = await p.evaluate(() => window.__spoken.join(' | '));
  check(/Hat\./.test(spoken), 'audio plays the target word (fake TTS received "Hat.")');
  // child screen must not show script or correctness
  const kidText = await p.innerText('body');
  check(!kidText.includes('Hat.') && !/เฉลย|ถูก|ผิด/.test(kidText), 'child screen hides script, key and right/wrong');
  await answer(p, it, true); await shot(p, 'ipad-03-L1-selected');
  // continue: answer items, leaving 2 blank, mix right/wrong
  const plan = { 'A-L02': false, 'A-L03': true, 'A-L04': true, 'A-L05': false, 'A-L06': true, 'A-L07': false, 'A-L08': true, 'A-R01': true, 'A-R02': true, 'A-R03': 'skip', 'A-R04': true, 'A-R05': false, 'A-R06': true, 'A-R07': true, 'A-W01': true, 'A-W02': true, 'A-W03': false, 'A-W04': true, 'A-W05': 'skip', 'A-S01': true };
  const leakedScripts = [];
  let pausedAt = null;
  for (let guard = 0; guard < 60; guard++) {
    await next(p); st = await curStep(p);
    if (!st || st.k === 'review') break;
    if (st.k !== 'item') continue;
    it = await item(p, st.id);
    if (it.script) { const body = await p.innerText('body'); const specific = (it.audio || []).map(s => s.t).filter(t => t.split(' ').length > 2 && !/^Listen|^Look|^What is it|^This is my friend/.test(t)); if (specific.some(t => body.includes(t))) leakedScripts.push(it.id); }
    const g = plan[it.id];
    if (g !== 'skip' && it.ui !== 'speak') await answer(p, it, g === undefined ? true : g);
    if (it.id === 'A-L07') await shot(p, 'ipad-04-L7-place');
    if (it.id === 'A-L08') await shot(p, 'ipad-05-L8-colour');
    if (it.id === 'A-R06') {
      // pause in the middle of Reading, reload (same tab), then reopen in a new tab
      pausedAt = st.index;
      await p.reload();
      const st2 = await curStep(p);
      check(st2 && st2.index === pausedAt && (await p.$('.card-stage')) !== null, 'reload during the test returns to the same question');
      const kept = await p.evaluate(() => window.__LETL__.DB.attempts.A.answers['A-R05']);
      check(kept !== undefined, 'answers saved before reload are kept');
      await p.click('[data-act=pause]');
      const p2 = await ctx.newPage(); await p2.goto(URL);
      await p2.click('[data-act=go-exam]');
      check(await p2.$('[data-act=resume-form][data-f=A]') !== null, 'new tab: lobby offers “ทำต่อ” for form A');
      await p2.click('[data-act=resume-form][data-f=A]');
      const st3 = await curStep(p2);
      check(st3.index === pausedAt, 'resume continues at the last position');
      await p2.close();
      await p.click('[data-act=go-exam]'); await p.click('[data-act=resume-form][data-f=A]');
      it = await item(p, st.id);
    }
    if (it.id === 'A-W04') await shot(p, 'ipad-06-W4-keyboard');
  }
  check(leakedScripts.length === 0, 'no listening script text shown on the child screen' + (leakedScripts.length ? ' (' + leakedScripts.join(',') + ')' : ''));
  const rv = await p.innerText('body');
  check(/ยังไม่ได้ตอบ 2 ข้อ/.test(rv), 'review screen reports 2 unanswered items');
  await shot(p, 'ipad-07-review');
  await p.click('[data-act=submit]'); await passGate(p);
  check(/ยังไม่ได้ตอบ/.test(await p.innerText('.sheet')), 'confirm dialog repeats the unanswered count');
  await p.click('[data-act=do-submit]');
  check(await p.evaluate(() => window.__LETL__.DB.attempts.A.status) === 'submitted', 'form A is submitted');
  await shot(p, 'ipad-08-done');
  // locked: try to open the exam again through a stale tab state
  await p.evaluate(() => sessionStorage.setItem('letl.view', JSON.stringify({ view: 'exam', form: 'A' })));
  await p.reload();
  check(await p.$('.card-stage [data-act=choose]') === null, 'reloading with stale exam state does not reopen submitted form A');
  await p.click('[data-act=go-exam]');
  check(await p.$('[data-f=A][data-act]') === null, 'lobby: form A has no action (cannot redo)');
  const answersBefore = await p.evaluate(() => JSON.stringify(window.__LETL__.DB.attempts.A.answers));

  /* ---------------- 2. Form B gives new questions ---------------- */
  console.log('\n[2] Form B — new questions');
  check(await p.$('[data-act=preflight][data-f=B]') !== null, 'form B unlocked after A was submitted');
  await p.click('[data-act=preflight][data-f=B]'); await p.click('[data-act=start-form]');
  await next(p); await next(p);
  st = await curStep(p);
  const bIt = await item(p, st.id); const aIt = await item(p, 'A-L01');
  check(st.form === 'B' && bIt.id === 'B-L01' && bIt.script !== aIt.script && JSON.stringify(bIt.options.map(o => o.key).sort()) !== JSON.stringify(aIt.options.map(o => o.key).sort()), 'B-L01 is a different question from A-L01');
  for (let guard = 0; guard < 60; guard++) {
    st = await curStep(p); if (!st || st.k === 'review') break;
    if (st.k === 'item') { it = await item(p, st.id); await answer(p, it, !['B-L03', 'B-R04', 'B-W02'].includes(it.id)); }
    await next(p);
  }
  await p.click('[data-act=submit]'); await passGate(p); await p.click('[data-act=do-submit]');
  check(await p.evaluate(() => window.__LETL__.DB.attempts.B.status) === 'submitted', 'form B submitted');
  check(await p.evaluate(() => JSON.stringify(window.__LETL__.DB.attempts.A.answers)) === answersBefore, 'form A answers unchanged after doing B');

  /* ---------------- 3. Parent reports ---------------- */
  console.log('\n[3] Parent area — reports, speaking later, assistance');
  await p.click('[data-act=home]'); await p.click('[data-act=go-parent]'); await passGate(p);
  let txt = await p.innerText('body');
  const rA = await p.evaluate(() => { const r = window.__LETL__.result('A'); return { auto: r.auto, total: r.total, L: r.parts.L.c, R: r.parts.R.c, W: r.parts.W.c }; });
  const rB = await p.evaluate(() => { const r = window.__LETL__.result('B'); return { auto: r.auto, total: r.total }; });
  check(rA.auto === 13 && rA.L === 5 && rA.R === 5 && rA.W === 3, `A auto-scored = ${rA.L}/8 + ${rA.R}/7 + ${rA.W}/5 = ${rA.auto}/20 (expected 5+5+3=13)`);
  check(rB.auto === 17, `B auto-scored = ${rB.auto}/20 (expected 17)`);
  check(rA.total === null && /รอประเมินการพูด/.test(txt), 'speaking not yet scored → “รอประเมินการพูด”, no /24 total');
  check(!/0\/4/.test(txt), 'speaking is not shown as 0/4 before evaluation');
  await shot(p, 'ipad-09-parent-summary');
  // speaking evaluated later
  await p.click('[data-act=ptab][data-t=speaking]');
  for (const [id, v] of [['A-S01', 1], ['A-S02', 1], ['A-S03', 0], ['A-S04', 1]]) await p.click(`[data-act=sp-score][data-f=A][data-id=${id}][data-v="${v}"]`);
  await shot(p, 'ipad-10-parent-speaking');
  const rA2 = await p.evaluate(() => { const r = window.__LETL__.result('A'); return { total: r.total, s: r.parts.S.c }; });
  check(rA2.s === 3 && rA2.total === 16, `after evaluation A speaking 3/4, total ${rA2.total}/24 (expected 16)`);
  check(await p.evaluate(() => JSON.stringify(window.__LETL__.DB.attempts.A.answers)) === answersBefore && await p.evaluate(() => window.__LETL__.DB.attempts.A.status) === 'submitted', 'speaking evaluation did not unlock child answers');
  // assistance: A-R01 (correct) was read aloud by an adult
  await p.click('[data-act=ptab][data-t=forms]'); await p.click('[data-act=pform][data-f=A]');
  txt = await p.innerText('body');
  check(/เฉลย/.test(txt) && txt.includes('Do you want an apple, Tom?'), 'submitted form A shows answer key and scripts');
  check(/ยังไม่ใช่หลักฐานว่าเขียนด้วยมือได้|ยังไม่ใช่การเขียนด้วยมือ/.test(txt), 'report states letter cards/keyboard are not handwriting');
  await p.click('[data-act=toggle-assist][data-id=A-R01]');
  await p.click('[data-act=assist-type][data-f=A][data-id=A-R01][data-t=read]');
  await p.check('[data-act=confirm-assist][data-f=A]');
  const ind = await p.evaluate(() => { const r = window.__LETL__.result('A'); return { auto: r.auto, ind: r.autoInd, assisted: r.assisted }; });
  check(ind.assisted === 1 && ind.ind === ind.auto - 1, `independent score excludes the read-aloud item (${ind.ind}/20 vs ${ind.auto}/20 with help)`);
  const dx = await p.evaluate(() => window.__LETL__.diagnose('A'));
  check(dx.length >= 1 && dx.length <= 2, 'report recommends 1–2 skills to practise: ' + dx.map(d => d.text).join(' | '));
  await shot(p, 'ipad-11-parent-form-A');
  // in-progress form C must not reveal key/scripts
  await p.click('[data-act=home]'); await p.click('[data-act=go-exam]'); await p.click('[data-act=preflight][data-f=C]'); await p.click('[data-act=start-form]');
  await p.click('[data-act=pause]'); await p.click('[data-act=go-parent]'); await passGate(p);
  await p.click('[data-act=ptab][data-t=forms]'); await p.click('[data-act=pform][data-f=C]');
  txt = await p.innerText('body');
  const cScript = (await item(p, 'C-L03')).audio[1].t;
  check(/ยังไม่แสดงเฉลย/.test(txt) && !txt.includes(cScript), 'in-progress form C: no answer key or scripts in parent page');

  /* ---------------- 4. Exports ---------------- */
  console.log('\n[4] Exports');
  await p.click('[data-act=ptab][data-t=export]');
  const dl1 = await Promise.all([p.waitForEvent('download'), p.click('[data-act=csv-items]')]).then(r => r[0]);
  const f1 = path.join(SHOTS, 'export-items.csv'); await dl1.saveAs(f1);
  const items = fs.readFileSync(f1, 'utf8').replace(/^﻿/, '').trim().split(/\r?\n/);
  check(items.length === 1 + 24 * 3, `item CSV has header + ${items.length - 1} rows (A, B, C × 24)`);
  check(items.some(l => l.includes('A-S03') && /,0,/.test(l)) && items.some(l => l.startsWith('C,') && l.includes('hidden until submitted')), 'CSV has speaking scores and hides unsubmitted keys');
  const dl2 = await Promise.all([p.waitForEvent('download'), p.click('[data-act=csv-summary]')]).then(r => r[0]);
  const f2 = path.join(SHOTS, 'export-summary.csv'); await dl2.saveAs(f2);
  const sum = fs.readFileSync(f2, 'utf8').replace(/^﻿/, '').trim().split(/\r?\n/);
  check(sum.length === 4 && sum[1].startsWith('A,submitted') && sum[1].includes(',13,') && sum[1].includes(',16,'), 'summary CSV has A/B/C rows with totals');
  const dl3 = await Promise.all([p.waitForEvent('download'), p.click('[data-act=report-file]')]).then(r => r[0]);
  const f3 = path.join(SHOTS, 'export-report.html'); await dl3.saveAs(f3);
  check(/รายงานผล/.test(fs.readFileSync(f3, 'utf8')), 'printable HTML report generated');
  const dl4 = await Promise.all([p.waitForEvent('download'), p.click('[data-act=json-backup]')]).then(r => r[0]);
  const f4 = path.join(SHOTS, 'export-backup.json'); await dl4.saveAs(f4);
  check(JSON.parse(fs.readFileSync(f4, 'utf8')).data.attempts.A.status === 'submitted', 'JSON backup contains the history');
  check(p.__errors.length === 0, 'no page errors in path 1' + (p.__errors.length ? ': ' + p.__errors.join('; ') : ''));
  await ctx.close();

  /* ---------------- 5. Audio failure ---------------- */
  console.log('\n[5] Audio failure is not counted');
  for (const mode of ['silent', 'none']) {
    ctx = await newCtx(browser, { tts: mode }); p = await open(ctx);
    await p.click('[data-act=go-exam]'); await p.click('[data-act=preflight][data-f=A]'); await p.click('[data-act=start-form]');
    await next(p); await next(p);
    await p.click('[data-act=play]');
    await p.waitForSelector('.audio-fail', { timeout: 6000 });
    const s = await p.evaluate(() => ({ plays: window.__LETL__.DB.attempts.A.plays['A-L01'] || 0, fails: window.__LETL__.DB.attempts.A.audioFails['A-L01'] || 0 }));
    if (mode === 'silent') { await p.click('.audio-fail [data-act=play]'); await p.waitForTimeout(3800); const again = await p.evaluate(() => window.__LETL__.DB.attempts.A.plays['A-L01'] || 0); check(again === 0, 'retry that fails again is still not counted'); }
    check(s.plays === 0 && s.fails === 1, `${mode === 'silent' ? 'speech never starts' : 'no speech support'}: failure shown, play not counted (plays=${s.plays}, fails=${s.fails})`);
    if (mode === 'silent') {
      await shot(p, 'ipad-12-audio-fail');
      await p.click('.audio-fail [data-act=parent-sheet]'); await passGate(p);
      const sheet = await p.innerText('.sheet');
      check(sheet.includes('Listen and find.') && /อ่านออกเสียงแทน/.test(sheet), 'parent read-aloud script available behind the parent gate');
      await p.click('.sheet [data-act=close]');
    }
    await ctx.close();
  }

  /* ---------------- 6. Practice is separate ---------------- */
  console.log('\n[6] Practice mode');
  ctx = await newCtx(browser); p = await open(ctx);
  await p.click('[data-act=go-practice]'); await p.click('[data-act=pcat][data-c=places]');
  st = await p.evaluate(() => window.__LETL__.DB); // ensure loaded
  let pIt = await item(p, 'P-places-1');
  await answer(p, pIt, false); await p.waitForTimeout(50);
  check(/Try again/.test(await p.innerText('body')), 'practice: wrong answer gives immediate “Try again!”');
  await answer(p, pIt, true); await p.waitForTimeout(50);
  check(/Great job/.test(await p.innerText('body')), 'practice: correct answer gives immediate “Great job!”');
  await shot(p, 'ipad-13-practice-feedback');
  await p.click('[data-act=p-next]');
  pIt = await item(p, 'P-places-2'); await p.click('[data-act=p-hint]');
  check(await p.$('.tray-item.sel') !== null, 'practice: hint highlights the object to move');
  check(await p.evaluate(() => Object.keys(window.__LETL__.DB.attempts).length) === 0, 'practice does not create exam attempts or scores');
  await ctx.close();

  /* ---------------- 7. All 7 forms done ---------------- */
  console.log('\n[7] After all forms are submitted');
  ctx = await newCtx(browser); p = await open(ctx);
  await p.evaluate(() => { const db = window.__LETL__.DB; ['A', 'B', 'C', 'D', 'E', 'F', 'G'].forEach(f => { db.attempts[f] = { form: f, status: 'submitted', startedAt: Date.now(), submittedAt: Date.now(), step: 0, answers: {}, plays: {}, audioFails: {}, seen: {}, assist: {}, speaking: {}, includeSupplement: false }; }); localStorage.setItem('letl.v1', JSON.stringify(db)); });
  await p.reload(); await p.click('[data-act=go-exam]');
  txt = await p.innerText('body');
  check(/ทำครบทั้ง 7 ชุดแล้ว/.test(txt) && await p.$('[data-act=go-practice]') !== null && await p.$('[data-act=preflight]') === null, 'all done: shows history link + practice, no recycled “new” form');
  await ctx.close();

  /* ---------------- 8. Screen sizes ---------------- */
  console.log('\n[8] iPhone / iPad screen sizes (emulated in Chromium)');
  const sizes = [['iphone', { width: 390, height: 844 }, true], ['iphone-se', { width: 375, height: 667 }, true], ['ipad-portrait', { width: 820, height: 1180 }, true], ['ipad-landscape', { width: 1180, height: 820 }, true]];
  for (const [name, vp, mob] of sizes) {
    ctx = await newCtx(browser, { viewport: vp, isMobile: mob }); p = await open(ctx);
    const overflow = async () => p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    let worst = await overflow(); await shot(p, `${name}-01-home`);
    await p.click('[data-act=go-exam]'); await p.click('[data-act=preflight][data-f=A]'); await p.click('[data-act=start-form]'); await next(p); await next(p);
    const want = { 'A-L01': '02-L1', 'A-L04': '03-L4-scenes', 'A-L07': '04-L7-place', 'A-L08': '05-L8-colour', 'A-R05': '06-R5-text', 'A-R06': '07-R6-story', 'A-W03': '08-W3-tiles', 'A-W04': '09-W4-keys', 'A-S01': '10-S1-act' };
    for (let guard = 0; guard < 40; guard++) {
      st = await curStep(p); if (!st || st.k === 'review') break;
      if (st.k === 'item' && want[st.id]) { worst = Math.max(worst, await overflow()); await shot(p, `${name}-${want[st.id]}`);
        const tooSmall = await p.$$eval('.opt, .tray-item, .crayon, .tile, .key, .playbtn, .navbar .btn', els => els.filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.width < 44 || r.height < 44); }).length);
        if (tooSmall) failures.push(`${name} ${st.id}: ${tooSmall} tap targets smaller than 44px`); }
      await next(p);
    }
    await shot(p, `${name}-12-review`);
    await p.click('[data-act=pause]'); await p.click('[data-act=go-parent]'); await passGate(p); worst = Math.max(worst, await overflow()); await shot(p, `${name}-11-parent`);
    check(worst <= 0, `${name} ${vp.width}×${vp.height}: no horizontal page scroll (overflow ${worst}px)`);
    check(p.__errors.length === 0, `${name}: no page errors`);
    await ctx.close();
  }
  /* ---------------- 9. Optional supplement is scored separately ---------------- */
  console.log('\n[9] Optional supplement (odd-one-out + A–Z)');
  ctx = await newCtx(browser); p = await open(ctx);
  await p.click('[data-act=go-exam]'); await p.click('[data-act=preflight][data-f=A]');
  await p.check('#pf-supp'); await p.click('[data-act=start-form]');
  const nSteps = await p.evaluate(() => window.__LETL__.steps('A').filter(s => s.k === 'item').length);
  check(nSteps === 28, `with supplement on: 24 main + 4 extra items (${nSteps})`);
  for (let guard = 0; guard < 80; guard++) { st = await curStep(p); if (!st || st.k === 'review') break; if (st.k === 'item') { it = await item(p, st.id); await answer(p, it, true); if (it.id === 'A-X01') await shot(p, 'ipad-14-supplement-odd'); if (it.id === 'A-X03') await shot(p, 'ipad-15-supplement-abc'); } await next(p); }
  await p.click('[data-act=submit]'); await passGate(p); await p.click('[data-act=do-submit]');
  const rs = await p.evaluate(() => { const r = window.__LETL__.result('A'); return { auto: r.auto, supp: r.supp }; });
  check(rs.auto === 20 && rs.supp && rs.supp.c === 4 && rs.supp.max === 4, `all correct: main ${rs.auto}/20, supplement ${rs.supp && rs.supp.c}/4 kept separate`);
  check(p.__errors.length === 0, 'no page errors with supplement');
  await ctx.close();

  /* ---------------- 10. Every practice category works ---------------- */
  console.log('\n[10] Every practice category');
  ctx = await newCtx(browser); p = await open(ctx);
  const cats = await p.evaluate(() => window.LETL.PRACTICE_CATS.map(c => c.id));
  let practised = 0;
  for (const c of cats) {
    await p.click('[data-act=home]').catch(() => {}); await p.click('[data-act=go-practice]'); await p.click(`[data-act=pcat][data-c=${c}]`);
    const ids = await p.evaluate((cc) => window.LETL.PRACTICE[cc].map(x => x.id), c);
    for (const id of ids) {
      it = await item(p, id);
      if (it.ui === 'speak') await p.click('[data-act=p-model]'); else await answer(p, it, true);
      const ok = it.ui === 'speak' || /Great job/.test(await p.innerText('.card-stage'));
      if (!ok) failures.push(`practice ${id}: correct answer not accepted`); else practised++;
      await p.click('[data-act=p-next]');
    }
    if (!/Great practice/.test(await p.innerText('body'))) failures.push(`practice ${c}: no end screen`);
  }
  const total = await p.evaluate(() => Object.values(window.LETL.PRACTICE).flat().length);
  check(practised === total, `all ${total} practice items accept their correct answer (${practised})`);
  check(await p.evaluate(() => Object.keys(window.__LETL__.DB.practice.stats).length) === cats.length, 'practice progress stored separately per category');
  check(p.__errors.length === 0, 'no page errors in practice');
  await ctx.close();

  await browser.close();
  console.log(`\n${pass} passed, ${failures.length} failed`);
  if (failures.length) { console.log(failures.map(f => ' ✗ ' + f).join('\n')); process.exit(1); }
})().catch(e => { console.error(e); process.exit(1); });
