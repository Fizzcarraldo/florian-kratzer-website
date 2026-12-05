// Screenshot-Durchlauf nur für Umsetzen (Slide 3), Direkteinstieg per Navigation: node _checks/m4/capture-umsetzen.mjs <ausgabeordner>
// Desktop: Element-Screenshots des Exponats. Mobil: Viewport-Screenshots. Nimmt jede Phase auf, die es gibt
// (vor M5.4: done, next, nextdone, epilog; ab M5.4 zusätzlich feedback, fix, again).
import { chromium, webkit, devices } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { open } from './helpers.mjs';
const out = process.argv[2] || 'm4-umsetzen'; await mkdir(out, {recursive:true});
const targets = [['desktop', chromium, {viewport:{width:1440,height:900}}], ['mobile', webkit, {...devices['iPhone 14']}], ['reduced', chromium, {viewport:{width:1280,height:800}, reducedMotion:'reduce'}]];
const phase = page => page.evaluate(() => window.m4Story.state().phase);
for (const [name, engine, opts] of targets) {
  const browser = await engine.launch(); const page = await browser.newPage(opts); const errors = [];
  await page.addInitScript(() => { window.__m4NoAutostart = true; });
  page.on('pageerror', e => errors.push(String(e))); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await open(page);
  const ex = page.locator('#m4-exhibit'); let n = 0;
  const shot = async label => { n++; const f = `${out}/${name}-${String(n).padStart(2,'0')}-${label}.png`; name === 'mobile' ? await page.screenshot({path:f}) : await ex.screenshot({path:f}); };
  await page.locator('[data-m4-nav="2"]').click();
  const seen = new Set(); const t0 = Date.now();
  while (Date.now() - t0 < 300000) {
    const p = await phase(page);
    if (!seen.has(p)) {
      seen.add(p);
      const settle = {returning:2500, next:3000, feedback:1500, fix:4200, again:3000, done:900, nextdone:900, epilog:550}[p] ?? 600;
      await page.waitForTimeout(settle); await shot(p);
      if (p === 'epilog') { await page.waitForTimeout(1600); await shot('epilog-nach-jubel'); await page.waitForTimeout(2600); await shot('epilog-komplett'); await page.locator('#m4-impact').scrollIntoViewIfNeeded(); await page.waitForTimeout(300); await shot('wirkung'); break; }
    }
    // reduced motion bzw. Haltepunkte ohne Autoplay: Hauptaktion drücken
    if (['done','nextdone'].includes(p) && (name === 'reduced' || p === 'nextdone')) { await page.waitForTimeout(500); await page.locator('#m4-action').click(); }
    await page.waitForTimeout(250);
  }
  console.log(name, 'shots', n, 'phases', [...seen].join(','), 'errors', JSON.stringify(errors));
  await browser.close();
}
