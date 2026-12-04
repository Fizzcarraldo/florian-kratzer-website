// Screenshot-Durchlauf aller M4.9-Zustände (Verstehen reduziert): node _checks/m4/capture.mjs <ausgabeordner> [seite]
// Desktop: Element-Screenshots des Exponats. Mobil: Viewport-Screenshots (was ein Besucher sieht).
import { chromium, webkit, devices } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { open, idle } from './helpers.mjs';
const out = process.argv[2] || 'm4-shots'; const path = process.argv[3];
await mkdir(out, {recursive:true});
const targets = [['desktop', chromium, {viewport:{width:1440,height:900}}], ['mobile', webkit, {...devices['iPhone 14']}]];
const st = page => page.evaluate(() => window.m4Story.state());
const waitPhase = (page, ph) => page.waitForFunction(p => window.m4Story.state().phase === p, ph, {timeout:30000});
for (const [name, engine, opts] of targets) {
  const browser = await engine.launch(); const page = await browser.newPage(opts); const errors=[]; await page.addInitScript(() => { window.__m4NoAutostart = true; });
  page.on('pageerror', e => errors.push(String(e))); page.on('console', m => { if(m.type()==='error') errors.push(m.text()); });
  await open(page, path || undefined);
  const ex = page.locator('#m4-exhibit'); let n = 0;
  const shot = async (label) => { n++; const f=`${out}/${name}-${String(n).padStart(2,'0')}-${label}.png`; name==='mobile' ? await page.screenshot({path:f}) : await ex.screenshot({path:f}); };
  const act = async () => { await page.waitForTimeout(500); await page.locator('#m4-action').click(); };
  await page.waitForTimeout(300); await shot('s1-einladung');
  await page.waitForTimeout(500); await page.locator('#m4-token .mail-hit').click(); await page.waitForTimeout(1200); await shot('s2-unterwegs');
  const atMail = n => page.waitForFunction(m => window.m4Story.state().mail >= m, n, {timeout:90000});
  await atMail(2); await page.waitForTimeout(900); await shot('s2-verlauf-3');
  await atMail(6); await page.waitForTimeout(900); await shot('s2-verlauf-7');
  await page.waitForFunction(() => window.m4Story.state().mail === 11 && !window.m4Story.state().playing, null, {timeout:90000}); await page.waitForTimeout(900); await shot('s2-verlauf-11');
  await act(); await page.waitForTimeout(1500); await shot('s3-schleife-1'); await page.waitForFunction(() => window.m4Story.state().loop === 2, null, {timeout:15000}); await page.waitForTimeout(1500); await shot('s3-schleife-2');
  await page.waitForFunction(() => window.m4Story.state().loop === 4, null, {timeout:25000}); await page.waitForTimeout(1600); await shot('s3-aufloesung');
  await act(); await page.waitForTimeout(650); await shot('s4-morph-mitte');
  await page.waitForFunction(() => window.m4Story.state().kstep === 1, null, {timeout:15000}); await page.waitForTimeout(1800); await shot('s5-konzept-1');
  await page.locator('#m4-knext').click(); await page.waitForTimeout(1800); await shot('s5-konzept-2');
  await page.locator('#m4-knext').click(); await page.waitForTimeout(600); await page.locator('#m4-knext').click();
  await page.waitForFunction(() => window.m4Story.state().kstep === 4, null, {timeout:5000}); await page.waitForTimeout(900); await shot('s6-ansatzpunkt');
  await page.waitForFunction(() => document.getElementById('m4-exhibit').dataset.building === 'true', null, {timeout:8000}); await page.waitForTimeout(2000); await shot('s6-einbau');
  await page.waitForFunction(() => window.m4Story.state().kdone, null, {timeout:20000}); await page.waitForTimeout(1800); await shot('s6-wendepunkt');
  await act(); await page.waitForTimeout(5500); await shot('s8-testlauf-unterwegs');
  await waitPhase(page, 'done'); await page.waitForTimeout(600); await shot('s8-erste-antwort');
  await waitPhase(page, 'nextdone'); await page.waitForTimeout(600); await shot('s8-zweite-anfrage-beige');
  await act(); await page.waitForTimeout(800); await shot('s8-eine-woche-spaeter');
  if (name === 'desktop') { await page.locator('#m4-impact').scrollIntoViewIfNeeded(); } else { await page.locator('#m4-impact').scrollIntoViewIfNeeded(); }
  await page.waitForTimeout(300); await shot('s8-wirkung');
  console.log(name, 'shots', n, 'state', JSON.stringify(await st(page)), 'errors', JSON.stringify(errors));
  await browser.close();
}
