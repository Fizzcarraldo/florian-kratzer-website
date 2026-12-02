import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../../', import.meta.url));
const pagePath = process.env.MASTERSTORY_PAGE || '_docs/entwurf-startseite/m3-1-2.html';
const origin = 'http://masterstory.test';
const mime = { '.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2','.woff':'font/woff' };
test.beforeEach(async ({page}) => {
  await page.route('**/*', async route => {
    const u = new URL(route.request().url());
    if(u.origin !== origin || route.request().method() !== 'GET') return route.abort();
    const p = resolve(root, '.' + decodeURIComponent(u.pathname));
    if(!p.startsWith(root.endsWith(sep)?root:root+sep)) return route.abort();
    try { await route.fulfill({status:200,contentType:mime[extname(p)]||'application/octet-stream',body:await readFile(p)}); }
    catch { await route.fulfill({status:404,body:'Not found'}); }
  });
  await page.goto(origin+'/'+pagePath+'#arbeitsweise');
});
test('baseline: reachable rule paths, quality and cost', async ({page}) => {
  const result = await page.evaluate(() => {
    const E=window.i1Simulation;
    if(!E) throw new Error('Missing simulation contract');
    const stack=[E.initial()]; let complete=0, states=0; const plans=new Set(); const failures=[];
    while(stack.length){
      const s=stack.pop(); states++;
      if(states>20000) throw new Error('State exploration bound exceeded');
      const m=E.metrics(s);
      if(!Number.isFinite(m.cost)||m.cost<0||m.minutes<0) failures.push('invalid cost');
      if(m.messages!==s.history.filter(e=>e.from!==e.to).length) failures.push('message mismatch');
      if(s.done){complete++;plans.add(s.plan); if(!s.confirmed||!Object.values(s.facts).every(Boolean))failures.push('incomplete final');continue;}
      const actions=E.actions(s);
      if(!actions.length) failures.push('softlock');
      for(const a of actions){
        const n=E.transition(s,a);
        if(n===s||JSON.stringify(n)===JSON.stringify(s)){failures.push('no progress '+a.id);continue;}
        if(JSON.stringify(n)!==JSON.stringify(E.transition(s,a))) failures.push('nondeterministic '+a.id);
        if(E.metrics(n).minutes<m.minutes) failures.push('work decreased');
        stack.push(n);
      }
    }
    return {complete,states,plans:[...plans],failures};
  });
  expect(result.failures).toEqual([]);
  expect(result.complete).toBeGreaterThan(1);
  expect(result.plans.sort()).toEqual(['express','partial']);
});
test('baseline: two playable paths, review and restart', async ({page},testInfo) => {
  const errors=[];page.on('pageerror', e=>errors.push(String(e)));
  const game=page.locator('#i1-game');
  await expect(game).toBeVisible();
  await expect(page.locator('#i1-context')).toContainText('120');
  await game.screenshot({path:testInfo.outputPath('entry.png')});
  async function choose(ids){for(const id of ids){const b=game.locator('button[data-action="'+id+'"]');await expect(b).toBeVisible();await b.click();}}
  await choose(['customer','tech','stock','partial','send']);
  await expect(page.locator('#i1-finish')).toBeVisible();
  await expect(page.locator('#i1-balance')).toContainText('21 min');
  await expect(page.locator('#i1-outcome')).toContainText('100 Stück');
  await game.screenshot({path:testInfo.outputPath('partial.png')});
  await page.locator('#i1-retry').click();
  await choose(['erp','doc','assume','tech','stock','express','acceptExpress','send']);
  await expect(page.locator('#i1-outcome')).toContainText('85 €');
  await expect(page.locator('#i1-compare')).toBeVisible();
  await game.screenshot({path:testInfo.outputPath('express.png')});
  await page.locator('#i1-restore').click();
  await expect(page.locator('#i1-outcome')).toContainText('100 Stück');
  await page.locator('#i1-restore').click();
  await expect(page.locator('#i1-outcome')).toContainText('85 €');
  await page.locator('#i1-reset').click();
  await expect(page.locator('#i1-play')).toBeVisible();
  expect(await game.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBeTruthy();
  expect(errors).toEqual([]);
});
test('baseline: keyboard can activate a choice', async ({page}) => {
  const b=page.locator('#i1-game button[data-action="customer"]');
  await b.focus(); await page.keyboard.press('Enter');
  await expect(page.locator('#i1-body')).toContainText('Anthrazit');
});
