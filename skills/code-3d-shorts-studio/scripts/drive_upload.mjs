// Upload a file to a Google Drive folder through a separate Chrome window (own profile, user logs in once).
// usage: node drive_upload.mjs <file> <folderUrl>
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import path from 'node:path';
import os from 'node:os';

const [file, folderUrl] = process.argv.slice(2);
const profile = path.join(os.homedir(), 'Claude-Code-Work', '.drive-uploader-profile');
const PORT = 9333;
spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  [`--user-data-dir=${profile}`, `--remote-debugging-port=${PORT}`, '--no-first-run', '--no-default-browser-check', folderUrl],
  { detached: true, stdio: 'ignore' }).unref();

let browser;
for (let i = 0; i < 40 && !browser; i++) {
  try { browser = await chromium.connectOverCDP(`http://127.0.0.1:${PORT}`); } catch { await new Promise(r => setTimeout(r, 500)); }
}
if (!browser) { console.log('RESULT fail: could not connect to Chrome'); process.exit(1); }
const ctx = browser.contexts()[0];
let page = ctx.pages().find(p => p.url().includes('google.com')) || ctx.pages()[0];
console.log('STATUS chrome window open — waiting for Google sign-in (up to 20 min)');

const NEW = /^(New|ใหม่)$/;
const deadline = Date.now() + 20 * 60 * 1000;
let ready = false;
while (Date.now() < deadline) {
  page = ctx.pages().find(p => p.url().startsWith('https://drive.google.com/')) || page;
  if (page.url().startsWith('https://drive.google.com/drive/')) {
    if (await page.getByRole('button', { name: NEW }).first().isVisible().catch(() => false)) { ready = true; break; }
    if (await page.getByText(/need access|ต้องการสิทธิ์เข้าถึง|ขอสิทธิ์เข้าถึง/).first().isVisible().catch(() => false)) {
      console.log('STATUS this account cannot open the folder — uploading to My Drive instead');
      await page.goto('https://drive.google.com/drive/my-drive');
    }
  } else if (!page.url().includes('accounts.google.com') && Date.now() % 30000 < 1000) {
    await page.goto(folderUrl).catch(() => {});
  }
  await new Promise(r => setTimeout(r, 1500));
}
if (!ready) { console.log('RESULT fail: nobody signed in within 20 minutes'); process.exit(2); }
console.log('STATUS signed in, uploading…');

await page.getByRole('button', { name: NEW }).first().click();
const [chooser] = await Promise.all([
  page.waitForEvent('filechooser', { timeout: 30000 }),
  page.getByRole('menuitem', { name: /File upload|อัปโหลดไฟล์/ }).first().click(),
]);
await chooser.setFiles(file);
const name = path.basename(file);
await page.getByText(/upload complete|uploads complete|อัปโหลด.*เสร็จ|เสร็จสมบูรณ์/i).first().waitFor({ timeout: 30 * 60 * 1000 });
await page.waitForTimeout(3000);
const id = await page.locator(`[data-id]:has-text("${name}")`).first().getAttribute('data-id').catch(() => null);
console.log(`RESULT ok name=${name} id=${id || 'unknown'} folder=${page.url()}`);
await browser.close().catch(() => {});
