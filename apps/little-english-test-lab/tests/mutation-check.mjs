// Proves the content validator catches broken items: each mutation must make it fail.
// Run: node tests/mutation-check.mjs
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = fs.readFileSync(path.join(ROOT, 'src/content.js'), 'utf8');
const MUTATIONS = [
  ['flip a yes/no key', "yesno('The cat is under the table.', S('table chair', ['cat under table', 'ball:blue on chair']), true)", "yesno('The cat is under the table.', S('table chair', ['cat under table', 'ball:blue on chair']), false)"],
  ['colouring target ambiguous', "colour({ scene: S('bed box', ['cat on bed', 'cat under bed', 'ball in box']), target: 't2', colour: 'yellow' })", "colour({ scene: S('bed box', ['cat under bed', 'cat under bed', 'ball in box']), target: 't2', colour: 'yellow' })"],
  ['placement zone ambiguous', "zones: 'on table, under table, in box, nextto box', tray: [{ key: 'ball', art: 'ball:red' }", "zones: 'on table, under table, under table, nextto box', tray: [{ key: 'ball', art: 'ball:red' }"],
  ['picture ≠ reading text', "readText({ thing: 'bag', colour: 'blue', rel: 'on', of: 'bed', options: [['blue', 'on'], ['blue', 'under'], ['red', 'on']] })", "readText({ thing: 'bag', colour: 'blue', rel: 'on', of: 'bed', options: [['blue', 'under'], ['blue', 'under'], ['red', 'on']] })"],
  ['repeated question across forms', "sound('ship', ['sheep', 'ship', 'shop'])", "sound('hat', ['bat', 'cat', 'hat'])"],
  ['two answers fit a story question', "S('table chair', ['cake on table', 'cup:blue on chair', 'ball:red under chair', 'car:yellow nextto chair'])", "S('table chair', ['cake on table', 'cup:blue on table', 'ball:red under chair', 'car:yellow nextto chair'])"],
  ['spelled letters ≠ name', "spell({ name: 'Meg', his: false, options: ['Peg', 'Meg', 'Mel'] })", "spell({ name: 'Meg', his: false, options: ['Peg', 'Mel', 'Ned'] })"],
  ['count picture ≠ rubric', "sScene('cat', 3, ['bird', 'tree'])", "sScene('cat', 3, ['cat', 'tree'])"]
];
let ok = 0;
for (const [name, from, to] of MUTATIONS) {
  if (!src.includes(from)) { console.log('  ? mutation anchor not found: ' + name); continue; }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'letl-mut-')); fs.mkdirSync(path.join(dir, 'src'));
  fs.copyFileSync(path.join(ROOT, 'src/art.js'), path.join(dir, 'src/art.js'));
  fs.writeFileSync(path.join(dir, 'src/content.js'), src.replace(from, to));
  let failed = false, out = '';
  try { execFileSync('node', [path.join(ROOT, 'tests/validate-content.mjs')], { env: { ...process.env, LETL_ROOT: dir }, encoding: 'utf8' }); } catch (e) { failed = true; out = (e.stdout || '').split('\n').filter(l => l.includes('✗')).slice(1, 2).join(' ').trim(); }
  console.log(`  ${failed ? '✓ caught' : '✗ MISSED'}: ${name}${out ? ' → ' + out : ''}`);
  if (failed) ok++;
  fs.rmSync(dir, { recursive: true, force: true });
}
console.log(`${ok}/${MUTATIONS.length} mutations caught`);
process.exit(ok === MUTATIONS.length ? 0 : 1);
