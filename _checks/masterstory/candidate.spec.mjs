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
      if(s.done){ if(!s.confirmed||!Object.values(s.facts).every(Boolean)) failures.push('incomplete final '+path); // Qualität wird hier unabhängig von der Kandidaten-Kennzahl aus dem Endzustand abgeleitet.
        const offer=s.history.findIndex(e=>e.from==='anna'&&e.to==='michael'&&['partial','acceptExpress'].includes(e.action));
        const informed=s.history.slice(0,offer).some(e=>e.from==='michael'&&e.action==='customer');
        const concrete=s.plan==='express'||/Mittwoch/.test(s.mail.body);
        done.push({path,plan:s.plan,min:m.minutes,msg:m.messages,cost:Math.round(m.cost*100),cust:s.history.filter(e=>e.from==='anna'&&e.to==='michael').length,q:(informed?1:0)+(concrete?1:0)}); continue; }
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

// Strategie = Entscheidungsfolge ohne frei verschiebbare Prüfschritte (stock/tech/send).
// Kennzahlen: Minuten, Nachrichten, Prozesskosten und Kundenkontakte (direkt aus dem Verlauf gezählt,
// nicht aus einer Kandidaten-Kennzahl). Eine Strategie ist dominiert, wenn eine andere in allen vier
// Größen gleich gut oder besser und in einer echt besser ist.
function nonDominatedStrategies(done){
  const best={};
  for(const d of done){const k=d.path.filter(x=>!['stock','tech','checks','send'].includes(x)).join('>');
    if(!best[k]) best[k]={k,min:d.min,msg:d.msg,cost:d.cost,cust:d.cust};
    else for(const f of ['min','msg','cost','cust']) best[k][f]=Math.min(best[k][f],d[f]);}
  const all=Object.values(best);
  const better=(e,d)=>['min','msg','cost','cust'].every(f=>e[f]<=d[f])&&['min','msg','cost','cust'].some(f=>e[f]<d[f]);
  return all.filter(d=>!all.some(e=>e!==d&&better(e,d))).map(d=>d.k);
}

// Pareto je Lieferplan: interner Aufwand (min, Nachrichten, Kosten) gegen Ergebnisqualität
// (Angebot kannte Bedarf, konkreter Termin). Qualität wird aus dem Verlauf gezählt, nicht aus metrics().
// Mails an Michael sind bewusst KEINE Dimension: damit bestünde auch die Baseline (Gegenprobe Runde 3).
const F=['min','msg','cost'];
function frontPerPlan(done){
  const best={};
  for(const d of done){const k=d.plan+':'+d.path.filter(x=>!['stock','tech','checks','send'].includes(x)).join('>');
    if(!best[k]||F.every(f=>d[f]<=best[k][f])) best[k]={...d,k};}
  const all=Object.values(best);
  const better=(e,d)=>e.plan===d.plan&&F.every(f=>e[f]<=d[f])&&e.q>=d.q&&(F.some(f=>e[f]<d[f])||e.q>d.q);
  const front={};
  for(const d of all) if(!all.some(e=>e!==d&&better(e,d))) (front[d.plan]??=[]).push(d.k);
  return front;
}

test('candidate: every delivery plan has at least two non-dominated strategies (P0/P1 #25)', async ({page}) => {
  const {done}=await explore(page);
  const front=frontPerPlan(done);
  expect(front.partial.length).toBeGreaterThan(1);
  expect(front.express.length).toBeGreaterThan(1);
  // Kein nicht dominierter Weg beginnt mit der Kundenfrage ohne Vorwissen als einziger Klärung.
  const viaCustomerFirst=done.filter(d=>d.path[0]==='customer');
  expect(viaCustomerFirst.every(d=>d.path.slice(1).some(x=>['erp','recall','doc'].includes(x)))).toBeTruthy();
});

test('meta: baseline M3.1.2 fails the same per-plan analysis', async ({page}) => {
  // Gegenprobe: In der Baseline ist für die Teillieferung der Kundenweg allein optimal
  // (Michael als kostenloses Orakel); die Analyse muss dort weniger als zwei Wege finden.
  await page.goto(origin+'/_docs/entwurf-startseite/m3-1-2.html#arbeitsweise');
  const {done}=await explore(page);
  const front=frontPerPlan(done);
  expect(Math.min(front.partial.length,front.express.length)).toBeLessThan(2);
});

test('candidate: no dead clicks – single options are auto steps or the final confirmation', async ({page}) => {
  const singles=await page.evaluate(() => {
    const E=window.i1Simulation; const stack=[E.initial()]; const out=new Set();
    while(stack.length){const s=stack.pop(); if(s.done) continue; const as=E.actions(s); if(as.length===1) out.add(as[0].id); for(const a of as) stack.push(E.transition(s,a));}
    return [...out].sort();
  });
  expect(singles.every(id=>['checks','date','send'].includes(id))).toBeTruthy();
});

test('candidate: knowledge changes later consequences', async ({page}) => {
  const r=await page.evaluate(() => {
    const E=window.i1Simulation; const run=ids=>ids.reduce((s,id)=>E.transition(s,E.actions(s).find(a=>a.id===id)),E.initial());
    const informed=run(['erp','doc','customer','checks','partial']);
    const assumed=run(['erp','doc','assume','checks','partial']);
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
  await choose(['recall','customer']);
  // Bestand und Fertigung laufen ohne Pflichtklick parallel
  await expect(page.locator('#i1-meta')).toContainText('Julia · Thomas');
  await choose(['partial','send']);
  await expect(page.locator('#i1-finish')).toBeVisible();
  await expect(page.locator('#i1-balance')).toContainText('Mails an Michael');
  await expect(page.locator('#i1-quality')).toContainText('Qualität der Auskunft');
  await expect(page.locator('#i1-outcome')).toContainText('100 Stück');
  // Kartennummern laufen lückenlos 1..n über die gezeichneten Nachrichten
  // Kartennummern = Nummern der Routenliste: jede Nachricht und jede eigene Notiz genau einmal, lückenlos
  const nums=(await page.locator('#i1-map-svg text.i1-n').allTextContents()).map(Number);
  const notes=(await page.locator('#i1-map-svg text[font-style]').allTextContents()).map(t=>parseInt(t));
  const steps=await page.locator('#i1-route-list li').count();
  expect([...nums,...notes].sort((a,b)=>a-b)).toEqual(Array.from({length:steps},(_,i)=>i+1));
  await game.screenshot({path:testInfo.outputPath('route-customer-first.png')});
  await page.locator('#i1-retry').click();
  await choose(['erp','doc','assume','partial']);
  // Michaels Termin-Rückfrage löst die Nachfrage bei Julia automatisch aus
  await expect(page.locator('#i1-context')).toContainText('Mittwoch');
  await choose(['send']);
  await expect(page.locator('#i1-outcome')).toContainText('Mittwoch');
  await expect(page.locator('#i1-map-svg')).toContainText('ERP-Archiv');
  await expect(page.locator('#i1-compare')).toBeVisible();
  // Brücke in die Werkstatt: Schmerzstelle antippen markiert die Kante und öffnet die Frage
  const pain=page.locator('#i1-issues .i1-pain[data-pain="reserve"]');
  await pain.click();
  await expect(pain).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('#i1-bridge-a')).toContainText('Werkstatt');
  expect(await page.locator('#i1-map-svg path.i1-hot').count()).toBeGreaterThan(0);
  await game.screenshot({path:testInfo.outputPath('route-documented.png')});
  await page.locator('#i1-restore').click();
  await expect(page.locator('#i1-outcome')).not.toContainText('Mittwoch');
  await page.locator('#i1-restore').click();
  await expect(page.locator('#i1-outcome')).toContainText('Mittwoch');
  await page.locator('#i1-reset').click();
  await expect(page.locator('#i1-play')).toBeVisible();
  await expect(page.locator('#i1-restore')).toBeHidden();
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

// ---------- Akt 2 · Werkstatt ----------
test('werkstatt: model invariants, no all-in winner, prerequisites', async ({page}) => {
  const r = await page.evaluate(() => {
    const W=window.i1Werkstatt, S=window.i1Simulation;
    const opts=Object.fromEntries(W.SLOTS.map(s=>[s.id,s.tools.map(t=>t.id)]));
    const all=[];for(const a of opts.eingang)for(const b of opts.technik)for(const c of opts.bestand)for(const d of opts.koord)all.push({eingang:a,technik:b,bestand:c,koord:d});
    const valid=all.filter(W.valid), fails=[];
    const rows=valid.filter(c=>W.used(c)>0).map(c=>{
      const out={c:JSON.stringify(c)};
      for(const [tc,dec] of [['std','partial'],['std','express'],['neu',null]]){
        const r=W.simulate(c,tc,dec||undefined), m=W.metrics(r);
        if(!r.done||r.history.at(-1).to!=='michael') fails.push('no answer '+out.c+tc);
        if(m.messages!==r.history.filter(e=>e.from!==e.to).length) fails.push('msg '+out.c);
        if(!(m.cost>0)) fails.push('cost '+out.c);
        if(tc==='neu'&&!r.history.some(e=>e.from==='thomas'&&/Muster/.test(e.body))) fails.push('no human escalation '+out.c);
        if(tc==='std'&&r.decideAt<1) fails.push('no decision point '+out.c);
        out[tc+(dec||'')]=m;
      }
      return out;
    });
    // Nicht-dominiert über Annas Aufwand (Standard), Kosten (Standard), Michaels Aufwand und Aufwand im Sonderfall
    const f=x=>[x.stdpartial.minutes,Math.round(x.stdpartial.cost*100),x.stdpartial.michael+x.neu.michael,x.neu.minutes];
    const dom=(a,b)=>f(a).every((v,i)=>v<=f(b)[i])&&f(a).some((v,i)=>v<f(b)[i]);
    const front=rows.filter(x=>!rows.some(y=>dom(y,x)));
    const base=W.metrics(W.simulate(W.DEFAULT,'std','partial'));
    return {fails, validCount:valid.length, maxUsed:Math.max(...valid.map(W.used)), front:front.map(x=>x.c),
      allBetter:rows.every(x=>x.stdpartial.minutes<=base.minutes),
      needAuf:W.valid({...W.DEFAULT,koord:'aufgaben'}), needEnt:W.valid({...W.DEFAULT,koord:'entwurf'}),
      three:W.valid({eingang:'konfig',technik:'freigabe',bestand:'erp',koord:'manual'})};
  });
  expect(r.fails).toEqual([]);
  expect(r.maxUsed).toBe(2);
  expect(r.three).toBe(false);
  expect(r.needAuf).toBe(false);
  expect(r.needEnt).toBe(false);
  expect(r.front.length).toBeGreaterThanOrEqual(2);
  expect(r.allBetter).toBe(true);
});

test('werkstatt: bridge → build → trial → compare → special case → back', async ({page},testInfo) => {
  const errors=[];page.on('pageerror', e=>errors.push(String(e)));
  const game=page.locator('#i1-game');
  async function choose(ids){for(const id of ids){const b=game.locator('button[data-action="'+id+'"]');await expect(b).toBeVisible();await b.click();}}
  await choose(['erp','doc','assume','partial']);
  await expect(page.locator('#i1-context')).toContainText('Mittwoch');
  await choose(['send']);
  await page.locator('#i1-issues .i1-pain[data-pain="archive"]').click();
  await page.locator('#i1-to-ws').click();
  const ws=page.locator('#i1-ws');
  await expect(ws).toBeVisible();
  await expect(page.locator('#i1-ws-title')).toBeFocused();
  await expect(page.locator('.i1-slot.hot')).toHaveAttribute('data-slot','technik');
  await expect(page.locator('#i1-ws-run')).toBeDisabled();
  // Voraussetzung: Aufgabensteuerung braucht strukturierten Eingang
  await expect(page.locator('[data-tool="aufgaben"]')).toBeDisabled();
  await page.locator('[data-tool="konfig"]').click();
  await expect(page.locator('[data-tool="aufgaben"]')).toBeEnabled();
  await page.locator('[data-tool="aufgaben"]').click();
  await expect(page.locator('#i1-ws-status')).toContainText('2 von 2');
  await expect(page.locator('[data-tool="erp"]')).toBeDisabled();
  await expect(page.locator('#i1-ws-plan')).toContainText('Bestellportal');
  await ws.screenshot({path:testInfo.outputPath('werkstatt-build.png')});
  // Eingang zurück auf Mail nimmt die abhängige Aufgabensteuerung sichtbar heraus
  await page.locator('[data-slot="eingang"][data-tool="mail"]').click();
  await expect(page.locator('#i1-ws-status')).toContainText('herausgenommen');
  await expect(page.locator('[data-tool="aufgaben"]')).toHaveAttribute('aria-pressed','false');
  await page.locator('[data-tool="konfig"]').click();
  await page.locator('[data-tool="erp"]').click();
  await page.locator('#i1-ws-run').click();
  await expect(page.locator('#i1-ws-steps')).toContainText('Bestellportal');
  await page.locator('#i1-ws-decide button[data-d="partial"]').click();
  await expect(page.locator('#i1-ws-result')).toBeVisible();
  await expect(page.locator('#i1-ws-table')).toContainText('Nachrichtenwege');
  expect(await page.locator('#i1-ws-after text.i1-n').count()).toBeGreaterThan(0);
  expect(await page.locator('#i1-ws-table td.better').count()).toBeGreaterThan(0);
  await ws.screenshot({path:testInfo.outputPath('werkstatt-result.png')});
  await page.locator('#i1-ws-sonder').click();
  await expect(page.locator('#i1-ws-sonder-out')).toContainText('Portal');
  await expect(page.locator('#i1-ws-sonder-out')).toContainText('Musterteil');
  await page.locator('#i1-ws-back').click();
  await expect(page.locator('#i1-ws-trial')).toBeHidden();
  await expect(page.locator('[data-tool="konfig"]')).toHaveAttribute('aria-pressed','true');
  // Zweiter Umbau behält den Vergleich zum ersten
  await page.locator('[data-slot="eingang"][data-tool="assist"]').click();
  await page.locator('#i1-ws-run').click();
  await page.locator('#i1-ws-decide button[data-d="express"]').click();
  await expect(page.locator('#i1-ws-prev')).toContainText('Bestellportal');
  await page.locator('#i1-ws-sonder').click();
  await expect(page.locator('#i1-ws-sonder-out')).toContainText('Assistent erkennt');
  expect(await game.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBeTruthy();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBeTruthy();
  await page.locator('#i1-retry').click();
  await expect(ws).toBeHidden();
  expect(errors).toEqual([]);
});
