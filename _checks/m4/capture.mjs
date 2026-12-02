// Screenshot-Durchlauf aller M4.4-Zustände: node _checks/m4/capture.mjs <ausgabeordner> [seite]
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
  const browser = await engine.launch(); const page = await browser.newPage(opts); const errors=[];
  page.on('pageerror', e => errors.push(String(e))); page.on('console', m => { if(m.type()==='error') errors.push(m.text()); });
  await open(page, path || undefined);
  const ex = page.locator('#m4-exhibit'); let n = 0;
  const shot = async (label) => { n++; const f=`${out}/${name}-${String(n).padStart(2,'0')}-${label}.png`; name==='mobile' ? await page.screenshot({path:f}) : await ex.screenshot({path:f}); };
  const act = async () => { await page.waitForTimeout(500); await page.locator('#m4-action').click(); };
  await page.waitForTimeout(300); await shot('s1-einladung');
  await act(); await page.waitForTimeout(1200); await shot('s2-unterwegs'); await idle(page); await shot('s2-ankunft-1');
  for (let i = 1; i < 11; i++) { await act(); await idle(page); if (i === 2 || i === 4 || i === 9) await shot('s2-nachricht-' + (i + 1)); }
  await act(); await page.waitForTimeout(500); await shot('s3-erkenntnis');
  await act(); await page.waitForTimeout(650); await shot('s4-morph-mitte'); await idle(page); await page.waitForTimeout(500); await shot('s4-team-thomas');
  await act(); await page.waitForTimeout(500); await shot('s4-team-anna');
  await act(); await page.waitForTimeout(500); await shot('s4-team-julia');
  await act(); await page.waitForTimeout(500); await shot('s5-herleitung');
  await page.waitForTimeout(500); await page.locator('#m4-slot').click(); await page.waitForTimeout(2600); await shot('s6-takt');
  await page.waitForFunction(() => document.getElementById('m4-exhibit').dataset.building === 'false', null, {timeout:15000}); await page.waitForTimeout(600); await shot('s6-einwand-julia');
  await page.waitForTimeout(2200); await shot('s6-einwand-anna');
  await act(); await idle(page); await page.waitForTimeout(800); await shot('s7-werkzeug');
  await page.locator('#m4-ask-run').click(); await page.waitForTimeout(2600); await shot('s8-testlauf-unterwegs');
  await waitPhase(page, 'done'); await page.waitForTimeout(500); await shot('s8-erste-antwort');
  await page.locator('[data-f="beige"]').click(); await page.locator('[data-q="60"]').click(); await page.locator('#m4-ask-run').click(); await waitPhase(page, 'nextdone'); await page.waitForTimeout(500); await shot('s8-wenn-beige-60');
  await page.locator('[data-f="anthrazit"]').click(); await page.locator('[data-q="200"]').click(); await page.locator('#m4-ask-run').click(); await page.waitForFunction(() => window.m4Story.state().phase === 'nextdone' && window.m4Story.state().cur.q === 200, null, {timeout:30000}); await page.waitForTimeout(500); await shot('s8-wenn-200');
  await act(); await page.waitForTimeout(800); await shot('s8-eine-woche-spaeter');
  if (name === 'desktop') { await page.locator('#m4-impact').scrollIntoViewIfNeeded(); }
  await page.locator('#m4-compare').click(); await page.waitForTimeout(500); await shot('s8-vergleich');
  console.log(name, 'shots', n, 'state', JSON.stringify(await st(page)), 'errors', JSON.stringify(errors));
  await browser.close();
}
