// Kandidatentests für _docs/entwurf-startseite/masterstory-experience.html (Issue #25).
// Die Baseline-Suite (baseline.spec.mjs) bleibt an M3.1.2 gebunden und unverändert.
import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../../', import.meta.url));
const pagePath = process.env.MASTERSTORY_CANDIDATE || '_docs/entwurf-startseite/masterstory-experience.html';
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

// Vollständige Pfadaufzählung über den Simulationsvertrag.
async function explore(page){
  return page.evaluate(() => {
    const E=window.i1Simulation; const stack=[[E.initial(),[]]]; const done=[]; const failures=[]; let states=0;
    while(stack.length){
      const [s,path]=stack.pop(); states++;
      if(states>20000) throw new Error('State exploration bound exceeded');
      const m=E.metrics(s);
      if(!Number.isFinite(m.cost)||m.cost<0||m.minutes<0) failures.push('invalid cost');
      if(m.messages!==s.history.filter(e=>e.from!==e.to).length) failures.push('message mismatch');
      if(s.done){ if(!s.confirmed||!Object.values(s.facts).every(Boolean)) failures.push('incomplete final '+path); done.push({path,plan:s.plan,min:m.minutes,msg:m.messages,cust:m.customer,cost:m.cost}); continue; }
      const actions=E.actions(s);
      if(!actions.length) failures.push('softlock '+path);
      for(const a of actions){
        const n=E.transition(s,a);
        if(JSON.stringify(n)===JSON.stringify(s)){failures.push('no progress '+a.id);continue;}
        if(JSON.stringify(n)!==JSON.stringify(E.transition(s,a))) failures.push('nondeterministic '+a.id);
        if(E.metrics(n).minutes<m.minutes) failures.push('work decreased');
        stack.push([n,[...path,a.id]]);
      }
    }
    return {done,failures};
  });
}

test('candidate: rule invariants over all reachable paths', async ({page}) => {
  const {done,failures}=await explore(page);
  expect(failures).toEqual([]);
  expect(new Set(done.map(d=>d.plan))).toEqual(new Set(['express','partial']));
});

test('candidate: no single dominant strategy (P0 #25 Runde 1)', async ({page}) => {
  const {done}=await explore(page);
  const better=(e,d)=>e.min<=d.min&&e.cust<=d.cust&&e.msg<=d.msg&&(e.min<d.min||e.cust<d.cust||e.msg<d.msg);
  const pareto=done.filter(d=>!done.some(e=>better(e,d)));
  // Mindestens zwei nicht dominierte Wege mit unterschiedlichem ersten Erfassungsschritt.
  expect(new Set(pareto.map(d=>d.path[0])).size).toBeGreaterThan(1);
  // Die direkte Kundenfrage ohne Vorwissen löst die Ausführung nicht allein.
  const viaCustomerFirst=done.filter(d=>d.path[0]==='customer');
  expect(viaCustomerFirst.every(d=>d.path.slice(1).some(x=>['erp','recall','doc'].includes(x)))).toBeTruthy();
});

test('candidate: knowledge changes later consequences', async ({page}) => {
  const r=await page.evaluate(() => {
    const E=window.i1Simulation; const run=ids=>ids.reduce((s,id)=>E.transition(s,E.actions(s).find(a=>a.id===id)),E.initial());
    const informed=run(['erp','doc','customer','stock','tech','partial']);
    const assumed=run(['erp','doc','assume','stock','tech','partial']);
    const vague=run(['customer']);
    return {informed:informed.plan, assumed:assumed.plan, assumedActions:E.actions(assumed).map(a=>a.id),
      vagueColor:vague.facts.color, vagueNeed:vague.needKnown, vagueCustomerAgain:E.actions(vague).some(a=>a.id==='customer')};
  });
  expect(r.informed).toBe('partial');
  expect(r.assumed).toBe('followUp');
  expect(r.assumedActions).toEqual(['date']);
  expect(r.vagueColor).toBe(false);
  expect(r.vagueNeed).toBe(true);
  expect(r.vagueCustomerAgain).toBe(false);
});

test('candidate: play two different routes, map and compare', async ({page},testInfo) => {
  const errors=[];page.on('pageerror', e=>errors.push(String(e)));
  const game=page.locator('#i1-game');
  await expect(game).toBeVisible();
  await game.screenshot({path:testInfo.outputPath('entry.png')});
  async function choose(ids){for(const id of ids){const b=game.locator('button[data-action="'+id+'"]');await expect(b).toBeVisible();await b.click();}}
  await choose(['customer']);
  await expect(page.locator('#i1-body')).toContainText('Wie beim letzten Mal');
  await expect(page.locator('#i1-facts')).toContainText('Montagestart');
  await choose(['recall','customer','stock','tech','partial','send']);
  await expect(page.locator('#i1-finish')).toBeVisible();
  await expect(page.locator('#i1-balance')).toContainText('Rückfragen an Michael');
  await expect(page.locator('#i1-outcome')).toContainText('100 Stück');
  // Kartennummern laufen lückenlos 1..n über die gezeichneten Nachrichten
  const nums=await page.locator('#i1-map-svg text.i1-n').allTextContents();
  const msgs=Number(await page.locator('#i1-balance strong').first().textContent());
  expect(nums.map(Number)).toEqual(Array.from({length:msgs},(_,i)=>i+1));
  await game.screenshot({path:testInfo.outputPath('route-customer-first.png')});
  await page.locator('#i1-retry').click();
  await choose(['erp','doc','assume','stock','tech','partial']);
  await expect(page.locator('#i1-question')).toContainText('konkreten Termin');
  await choose(['date','send']);
  await expect(page.locator('#i1-outcome')).toContainText('Mittwoch');
  await expect(page.locator('#i1-map-svg')).toContainText('ERP-Archiv');
  await expect(page.locator('#i1-compare')).toBeVisible();
  await game.screenshot({path:testInfo.outputPath('route-documented.png')});
  expect(await game.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBeTruthy();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBeTruthy();
  expect(errors).toEqual([]);
});

test('candidate: keyboard activates a choice, scroll does not change state', async ({page}) => {
  const before=await page.evaluate(()=>document.getElementById('i1-body').textContent);
  await page.evaluate(()=>{window.scrollBy(0,600);window.scrollBy(0,-600)}); await page.waitForTimeout(100);
  expect(await page.evaluate(()=>document.getElementById('i1-body').textContent)).toBe(before);
  const b=page.locator('#i1-game button[data-action="recall"]');
  await b.focus(); await page.keyboard.press('Enter');
  await expect(page.locator('#i1-body')).toContainText('Anthrazit, meine ich');
});
