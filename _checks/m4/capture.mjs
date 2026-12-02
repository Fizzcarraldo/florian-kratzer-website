// Screenshot-Durchlauf aller M4.3-Zustände: node _checks/m4/capture.mjs <ausgabeordner> [seite]
import { chromium, webkit, devices } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { open, idle } from './helpers.mjs';
const out = process.argv[2] || 'm4-shots'; const path = process.argv[3];
await mkdir(out, {recursive:true});
const targets = [['desktop', chromium, {viewport:{width:1440,height:900}}], ['mobile', webkit, {...devices['iPhone 14']}]];
const st = page => page.evaluate(() => window.m4Story ? window.m4Story.state() : null);
for (const [name, engine, opts] of targets) {
  const browser = await engine.launch(); const page = await browser.newPage(opts); const errors=[];
  page.on('pageerror', e => errors.push(String(e))); page.on('console', m => { if(m.type()==='error') errors.push(m.text()); });
  await open(page, path || undefined);
  const ex = page.locator('#m4-exhibit'); let n = 0;
  const shot = async (label, viewport=false) => { n++; const f=`${out}/${name}-${String(n).padStart(2,'0')}-${label}.png`; (viewport || name==='mobile') ? await page.screenshot({path:f}) : await ex.screenshot({path:f}); };
  const act = page.locator('#m4-action');
  await page.waitForTimeout(300); await shot('s1-einladung');
  await act.click(); await page.waitForTimeout(1200); await shot('s2-unterwegs', name==='mobile'); await idle(page); await shot('s2-ankunft-1');
  for (let i = 1; i < 11; i++) { await act.click(); await idle(page); if (i === 2 || i === 4 || i === 9) await shot('s2-nachricht-' + (i + 1)); }
  await page.waitForTimeout(500); await act.click(); await page.waitForTimeout(600); await shot('s3-erkenntnis');
  await act.click(); await page.waitForTimeout(650); await shot('s4-morph-mitte'); await page.waitForTimeout(1100); await shot('s4-abstraktion');
  await act.click(); await page.waitForTimeout(500); await shot('s5-herleitung');
  await page.locator('#m4-slot').click(); await page.waitForTimeout(150); await shot('s6-einrasten'); await page.waitForTimeout(1300); await shot('s6-takt-2'); await page.waitForTimeout(2500); await shot('s6-konstruktion');
  await act.click(); await page.waitForTimeout(1700); await shot('s7-instrument');
  await page.locator('#m4-qty').fill('160'); await page.locator('#m4-finish').selectOption('sand'); await page.waitForTimeout(300); await shot('s7-variante');
  await page.locator('#m4-qty').fill('120'); await page.locator('#m4-finish').selectOption('anthrazit');
  await page.locator('#m4-run-new').click(); await page.waitForTimeout(2600); await shot('s8-rueckkehr-unterwegs', name==='mobile');
  await page.waitForFunction(() => window.m4Story.state().phase === 'done', null, {timeout:30000}); await page.waitForTimeout(300); await shot('s8-abschluss');
  await page.locator('#m4-compare').click(); await page.waitForTimeout(400); await shot('s8-vergleich');
  console.log(name, 'shots', n, 'state', JSON.stringify(await st(page)), 'errors', JSON.stringify(errors));
  await browser.close();
}
