const assert = require('node:assert/strict');
const { chromium, webkit } = require('../../../../_checks/node_modules/playwright');
const { AxeBuilder } = require('../../../../_checks/node_modules/@axe-core/playwright');
const base = process.env.PHASE_A_URL || 'http://127.0.0.1:8951';
const dir = '/_docs/entwurf-startseite/review/phase-a/';
const out = __dirname + '/';
const round = process.argv[2] || 'final';
(async () => {
 for (const [engine, type, options] of [['chromium', chromium, process.env.PHASE_A_CHROMIUM ? {executablePath:process.env.PHASE_A_CHROMIUM} : {}], ['webkit', webkit, {}]]) {
  if (round !== 'final' && engine === 'webkit') continue;
  const browser = await type.launch(options);
  try {
   for (const width of [1440,390,320]) {
    const context = await browser.newContext({viewport:{width,height:width===1440?1000:880},reducedMotion:'reduce'});
    await context.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    if (round === 'vorher' && width!==320) {
     await page.goto(base+'/_docs/entwurf-startseite/headerstudien.html');
     await page.getByRole('button',{name:'A+ · Editorial Craft'}).click();
     await page.evaluate(()=>document.fonts.ready);
     await page.locator('#ap').screenshot({path:out+'basis-'+width+'.jpg',quality:85});
    }
    await page.addInitScript(() => {
     window.phaseALayoutShift = 0;
     if (PerformanceObserver.supportedEntryTypes.includes('layout-shift')) {
      new PerformanceObserver((list) => {
       for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.phaseALayoutShift += entry.value;
      }).observe({type:'layout-shift', buffered:true});
     }
    });
    const response = await page.goto(base+dir);
    assert.equal(response.status(),200);
    await page.evaluate(()=>document.fonts.ready);
    assert.equal(await page.locator('h1').count(),1);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
    assert.deepEqual(await page.locator('a[href^="#"]').evaluateAll(links=>links.filter(link=>!document.getElementById(link.hash.slice(1))).map(link=>link.href)),[]);
    assert.equal(await page.locator('.signature img').evaluate(img=>img.complete&&img.naturalWidth>0),true);
    if(engine==='chromium'&&width!==320){
     await page.screenshot({path:out+round+'-'+width+'.jpg',quality:88});
     if(round==='final') await page.screenshot({path:out+'gesamt-'+width+'.jpg',quality:81,fullPage:true});
    }
    if (engine==='chromium' && round==='final') {
     const measurements = await page.evaluate(() => ({
      layoutShift: window.phaseALayoutShift,
      resources: performance.getEntriesByType('resource').length,
      localBytes: performance.getEntriesByType('resource').reduce((total, entry) => total + entry.encodedBodySize, 0),
     }));
     assert.ok(measurements.layoutShift < .1, JSON.stringify(measurements));
     console.log('Initiale Chromium-Ladung',width,JSON.stringify(measurements));
    }
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(()=>document.activeElement?.textContent),'Zum Inhalt');
    await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'inhalt');
    await page.locator('#ordered').fill('18');
    await page.getByRole('button',{name:'Mengen prüfen'}).click();
    assert.equal(await page.locator('#summary').textContent(),'Die Mengen stimmen überein.');
    assert.equal(await page.locator('#summary').evaluate(e=>e.getAnimations().length),0);
    await page.locator('#confirmed').fill('21');
    await page.getByRole('button',{name:'Mengen prüfen'}).click();
    assert.match(await page.locator('#summary').textContent(),/3 Stück mehr bestätigt/);
    await page.locator('#confirmed').fill('-1');
    await page.getByRole('button',{name:'Mengen prüfen'}).click();
    assert.equal(await page.locator('#confirmed').getAttribute('aria-invalid'),'true');
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'confirmed');
    await page.getByRole('button',{name:'Beispiel zurücksetzen'}).click();
    assert.equal(await page.locator('#summary').textContent(),'2 Stück weniger bestätigt. Abweichung prüfen.');
    await page.locator('#faq summary').first().click();
    assert.equal(await page.locator('#faq details').first().getAttribute('open'),'');
    assert.deepEqual(errors,[]);
    if(width===320&&round==='final'){
     const report=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
     assert.deepEqual(report.violations.map(v=>[v.id,v.nodes.map(n=>n.target)]),[]);
    }
    console.log(round,engine,width,'PASS');
    await context.close();
   }
   if(round==='final'&&engine==='chromium'){
    const animated = await browser.newContext({reducedMotion:'no-preference', viewport:{width:390,height:844}});
    const animatedPage = await animated.newPage();
    await animatedPage.goto(base+dir);
    const animationCount = await animatedPage.locator('#order-comparison').evaluate(form => {
     form.elements.confirmed.value='20';
     form.requestSubmit();
     return document.getElementById('summary').getAnimations().length;
    });
    assert.equal(animationCount,1);
    await animated.close();
    console.log('Semantische Statusanimation: PASS');
    const context=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});
    const page=await context.newPage();
    await page.goto(base+dir);
    assert.equal(await page.locator('#confirmed').isDisabled(),true);
    assert.match(await page.locator('#summary').textContent(),/2 Stück weniger bestätigt/);
    assert.equal(await page.getByRole('navigation').getByRole('link',{name:'Preise'}).getAttribute('href'),'#preise');
    await context.close();
    console.log('JavaScript aus: PASS');
   }
  }finally{await browser.close();}
 }
})().catch(err=>{console.error(err);process.exitCode=1});
