// M4.9-Suite (#27, Verstehen reduziert: Diagramm + Mailprogramm, Auflösung im Diagramm): Szenen, Zeitlogik, Zustände, Zugänglichkeit. Keine externen Requests, keine Übermittlungen.
import { test, expect } from '@playwright/test';
import { open, idle, origin } from './helpers.mjs';
const S = page => page.evaluate(() => window.m4Story.state());
const reduced = testInfo => testInfo.project.name === 'desktop-reduced';
let errors, external;
test.beforeEach(async ({page}) => {
  errors = []; external = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('request', r => { if (!r.url().startsWith(origin) && !r.url().startsWith('data:')) external.push(r.url()); });
  await page.addInitScript(() => { window.__m4NoAutostart = true; });   // Tests steuern den Start selbst; Autostart hat einen eigenen Test
  await open(page);
});
test.afterEach(async () => { expect(errors).toEqual([]); expect(external).toEqual([]); });

// Aktionen sind gegen Doppelklick gesperrt (450 ms); Tests klicken wie ein Mensch mit kurzer Pause.
async function press(page, sel='#m4-action'){ await page.waitForTimeout(480); await page.locator(sel).click(); }
// Verstehen: Start per Brief (in Tests ist der Scroll-Autostart aus), Pause im Mailprogramm, Endzustand per Testzugang
const start = page => press(page, '#m4-token .mail-hit');
const pause = page => press(page, '#m4-pause');
async function playAll(page){ if ((await S(page)).mail < 0) await start(page); await page.evaluate(() => window.m4Story.skip()); await page.waitForFunction(() => window.m4Story.state().mail === 11 && !window.m4Story.state().playing, null, {timeout:20000}); await idle(page); }
async function throughKonzept(page){ for (let i = 0; i < 30; i++) { if ((await S(page)).kdone) return; await page.waitForTimeout(500); if (await page.locator('#m4-knext').isVisible()) await page.locator('#m4-knext').click(); } await page.waitForFunction(() => window.m4Story.state().kdone, null, {timeout:40000}); }
const inbox = page => page.locator('#m4-list li');
const reading = page => page.locator('#m4-read');
const built = page => page.waitForFunction(() => { const r=document.getElementById('m4-exhibit'); return r.dataset.building !== 'true' && window.m4Story.state().built; }, null, {timeout:15000});
const visibleOpacity = (page, sel) => page.$$eval(sel, els => els.map(e => Number(getComputedStyle(e).opacity)));

test('S1 Einladung: ruhig, kein Start-Button, keine Wege, Brief ist Bedienelement; reduced motion zeigt sofort den Endzustand', async ({page}, testInfo) => {
  if (reduced(testInfo)) {
    expect(await S(page)).toMatchObject({phase:'travel', mail:11, playing:false});
    await expect(inbox(page)).toHaveCount(12);
    await expect(page.locator('#m4-action')).toHaveText('Was ist hier passiert? →');
    await expect(page.locator('#m4-pause')).toBeHidden();
    return;
  }
  expect(Math.max(...await visibleOpacity(page, '#m4-old-lines path'))).toBe(0);
  await page.waitForTimeout(3000);
  expect((await S(page)).phase).toBe('invite');
  await expect(page.locator('#m4-action')).toBeHidden();                           // kein Start-Button
  await expect(page.locator('#m4-stage-title')).toHaveText('Eine einfache Anfrage.');
  await expect(page.locator('#m4-title')).toBeHidden();                            // keine Prosa neben dem Diagramm
  const tok = page.locator('#m4-token');
  await expect(tok).toHaveAttribute('role', 'button');
  const box = await page.locator('#m4-token .mail-hit').boundingBox();
  expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
  await expect(inbox(page)).toHaveCount(1);                                         // Michaels Mail liegt bereit
  await expect(reading(page)).toContainText('120 beschichtete Bauteile B-17');
  await tok.focus(); await page.keyboard.press('Enter');
  await page.waitForFunction(() => window.m4Story.state().mail >= 0, null, {timeout:10000});
  expect((await S(page)).phase).toBe('travel');
});

test('S2 Mail-Verlauf im Lesetempo, Pause im Mailprogramm, Betreff wächst, letzte Mail an Michael', async ({page}, testInfo) => {
  const act = page.locator('#m4-action'), pz = page.locator('#m4-pause');
  if (!reduced(testInfo)) {
    await start(page);
    await page.waitForTimeout(300);
    expect(await S(page)).toMatchObject({running:true, playing:true});
    await expect(pz).toBeVisible(); await expect(pz).toHaveAttribute('aria-label', 'Verlauf anhalten');
    await expect(act).toBeHidden();
    await page.waitForFunction(() => window.m4Story.state().mail >= 2, null, {timeout:20000});
    const t = await S(page); expect(t.mail).toBeLessThan(5);                          // nachvollziehbares Tempo, kein Durchrauschen
    await pause(page);
    await idle(page); const m = (await S(page)).mail;
    await page.waitForTimeout(3500);
    expect(await S(page)).toMatchObject({mail:m, playing:false});
    await expect(pz).toHaveAttribute('aria-label', 'Verlauf fortsetzen');
    await expect(inbox(page)).toHaveCount(m + 1);
    await page.evaluate(() => window.m4Story.skip());
  }
  await page.waitForFunction(() => window.m4Story.state().mail === 11, null, {timeout:20000});
  await expect(inbox(page)).toHaveCount(12);
  await expect(act).toHaveText('Was ist hier passiert? →');
  await expect(pz).toBeHidden();
  await expect(inbox(page).nth(1)).toContainText('WG: Anfrage B-17');
  await expect(inbox(page).nth(10)).toContainText('RE: WG: RE: WG: RE: RE: Anfrage B-17');
  await expect(inbox(page).last()).toContainText('Anna → Michael');
  await expect(inbox(page).last()).toContainText('RE: RE: RE: Anfrage B-17');
  await expect(reading(page)).toContainText('100 Stück können wir fertigen. Für die restlichen 20');
  await expect(reading(page)).not.toContainText('liefern wir am');
  await expect(page.locator('#m4-read-quote')).toContainText('könnt ihr uns wieder 120');   // Antwort zitiert Michaels Anfrage
  await expect(page.locator('#m4-box-n')).toHaveText('12');
  await expect(page.locator('#m4-verdict')).toHaveText('Zwölf Mails. Michael hat eine halbe Antwort.');
  await expect(page.locator('.m4-visual #m4-stagecard #m4-action')).toBeVisible();          // Karte liegt auf der Bühne, nicht unter dem Postfach
  await expect(page.locator('#m4-stagecard #m4-verdict')).toBeVisible();
  await expect(page.locator('#m4-scene')).not.toContainText('ERP → Anna');
});

test('S2b Überspringen: Knopf neben der Pause springt direkt zum Ende des Verlaufs', async ({page}, testInfo) => {
  test.skip(reduced(testInfo), 'bei reduzierter Bewegung steht der Verlauf sofort am Ende');
  await start(page);
  await expect(page.locator('#m4-skipall')).toBeVisible();
  await press(page, '#m4-skipall');
  await page.waitForFunction(() => window.m4Story.state().mail === 11 && !window.m4Story.state().playing, null, {timeout:5000});
  await expect(page.locator('#m4-list li')).toHaveCount(12);
  await expect(page.locator('#m4-stagecard #m4-action')).toBeVisible();
  await expect(page.locator('#m4-skipall')).toBeHidden();
});
test('S1b Scrollposition: Start beim Stehenbleiben, Pause beim Wegscrollen, Fortsetzen beim Zurückkommen', async ({page}, testInfo) => {
  const p = await page.context().newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  const st = () => p.evaluate(() => window.m4Story.state());
  await open(p);
  if (reduced(testInfo)) { await p.waitForTimeout(2000); expect(await st()).toMatchObject({mail:11, playing:false}); expect(errs).toEqual([]); await p.close(); return; }
  await p.waitForFunction(() => window.m4Story.state().phase === 'travel', null, {timeout:6000});
  expect((await st()).playing).toBe(true);
  await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await p.waitForFunction(() => !window.m4Story.state().playing, null, {timeout:5000});
  const m = (await st()).mail; await p.waitForTimeout(1500); expect((await st()).mail).toBe(m);
  await p.locator('#m4-exhibit .m4-visual').scrollIntoViewIfNeeded();
  await p.waitForFunction(() => window.m4Story.state().playing, null, {timeout:6000});
  expect(errs).toEqual([]); await p.close();
});

test('S3 Auflösung: drei Schleifen leuchten nacheinander im Diagramm und im Verlauf, dann ein Satz und der Übergang', async ({page}, testInfo) => {
  await playAll(page); await press(page);
  expect((await S(page)).phase).toBe('insight');
  expect((await S(page)).loop).toBe(1);
  await expect(page.locator('#m4-action')).toBeHidden();
  const svgTop = () => page.locator('.m4-visual svg').evaluate(e => Math.round(e.getBoundingClientRect().top + scrollY));
  const top1 = await svgTop();
  await expect(page.locator('#m4-stage-title')).toHaveText('Was ist hier passiert?');
  await expect(page.locator('#m4-loopcap-k')).toHaveText('1 von 3');
  await expect(page.locator('#m4-loopcap-t')).toHaveText('Farbton fehlte');
  await expect(page.locator('#m4-loopcap-x')).toContainText('ohne Farbton');
  await expect(page.locator('#m4-list li.hl')).toHaveCount(3);
  await expect(page.locator('#m4-list li.dim')).toHaveCount(0);                 // Postfach bleibt ruhig
  if (!reduced(testInfo)) {
    await page.waitForTimeout(500);
    expect(await visibleOpacity(page, '.m4-loop-tag[data-loop="1"]')).toEqual([1]);
    expect(await visibleOpacity(page, '.m4-loop-tag[data-loop="2"]')).toEqual([0]);
    await page.waitForTimeout(3000); expect((await S(page)).loop).toBe(1);          // genug Zeit zum Lesen
    await page.waitForFunction(() => window.m4Story.state().loop === 2, null, {timeout:7000});   // läuft von selbst weiter
  } else { await press(page, '#m4-loopnext'); }
  expect((await S(page)).loop).toBe(2);
  await expect(page.locator('#m4-loopcap-t')).toHaveText('Alles läuft einzeln über Anna');
  await expect(page.locator('#m4-list li.hl').first()).toContainText('Anna → Thomas');
  await press(page, '#m4-loopnext');
  await expect(page.locator('#m4-loopcap-t')).toHaveText('Bestand erst am Ende sichtbar');
  expect(await svgTop()).toBe(top1);                                              // Diagramm springt nicht
  await press(page, '#m4-loopnext');
  await page.waitForFunction(() => window.m4Story.state().loop === 4, null, {timeout:3000});
  await expect(page.locator('#m4-loopcap')).toHaveClass(/off/);
  expect(await svgTop()).toBe(top1);
  await page.waitForTimeout(600);
  expect(await visibleOpacity(page, '.m4-loop-tag')).toEqual([1, 1, 1]);
  await expect(page.locator('.m4-loop-tag')).toHaveText(['Farbton fehlte', 'Alles läuft einzeln über Anna', 'Bestand erst am Ende sichtbar']);
  await expect(page.locator('#m4-list li.hl')).toHaveCount(0);
  await expect(page.locator('#m4-verdict')).toHaveText('Niemand hat etwas falsch gemacht. Der Ablauf erzeugt die Schleifen.');
  await expect(page.locator('#m4-action')).toHaveText('Gemeinsam neu skizzieren →');
  await expect(page.locator('#m4-question')).toHaveText('Wie könnte das besser laufen?');
  const prose = await page.locator('.m4-editorial').evaluate(e => e.innerText.split(/\n/).filter(l => !e.querySelector('#m4-inbox').innerText.includes(l)).join(' '));
  expect(prose.split(/\s+/).filter(Boolean).length).toBeLessThan(25);             // kaum Prosa außerhalb der Mails
  expect(await page.locator('#m4-slot').getAttribute('tabindex')).toBe('-1');
});

test('S4–S6: Team benennt Ursachen, Plus erst nach Herleitung, Einsetzen mit Einwand, Rückgängig', async ({page}, testInfo) => {
  await playAll(page);
  const before = await page.$$eval('#m4-old-lines path', ps => ps.map(p => p.dataset.edge));
  await press(page);                                             // Was ist hier passiert?
  for (let k = 0; k < 3; k++) await press(page, '#m4-loopnext');      // drei Schwächen, selbst weitergeklickt
  await press(page);                                             // Wie könnte das besser laufen? (nach der Auflösung)
  await idle(page);
  expect(await page.$$eval('#m4-old-lines path', ps => ps.map(p => p.dataset.edge))).toEqual(before);
  expect(await page.$$eval('#m4-old-lines path', ps => ps.every(p => p.getAttribute('d') === p.dataset.flat))).toBe(true);
  // Konzipieren: Arbeit an der Skizze. Florian fragt, das Team klebt Wünsche an die Schleifen, der Stift verbindet zum Ansatzpunkt
  await page.waitForFunction(() => window.m4Story.state().phase === 'approach', null, {timeout:10000});
  await expect(page.locator('#m4-chapter-sub')).toHaveText('Ich skizziere mit dem Team, was sich ändern muss.');
  await expect(page.locator('#m4-title')).toHaveText('Gemeinsam neu skizzieren.');
  await expect(page.locator('#m4-action')).toBeHidden();
  await expect(page.locator('#m4-kline-who')).toHaveText('Florian');
  await expect(page.locator('#m4-kline-t')).toContainText('hinterherlaufen');
  expect(await page.locator('#m4-slot').getAttribute('tabindex')).toBe('-1');      // Ansatzpunkt erst nach der Herleitung
  await page.waitForFunction(() => window.m4Story.state().kstep === 1, null, {timeout:8000});
  await expect(page.locator('#m4-kline-who')).toHaveText('Thomas');
  await expect(page.locator('#m4-sketchwork .sk-note')).toHaveCount(1, {timeout:4000});
  await expect(page.locator('#m4-sketchwork .sk-note').first()).toContainText('Die Farbe gleich mit');
  await page.waitForFunction(() => window.m4Story.state().kstep === 4, null, {timeout:30000});
  await expect(page.locator('#m4-sketchwork .sk-note')).toHaveCount(3);
  await expect(page.locator('#m4-kline-t')).toContainText('am selben Moment');
  await expect(page.locator('#m4-sketchwork .sk-q')).toHaveCount(1, {timeout:6000});
  await throughKonzept(page);                                    // Einbau und Einwand laufen von selbst
  expect(await page.$$eval('.m4-mark.resolved', m => m.length)).toBe(3);
  expect(await page.$$eval('.m4-req.done', m => m.length)).toBe(3);
  expect(Math.min(...await visibleOpacity(page, '#m4-new-lines path'))).toBe(1);
  await expect(page.locator('#m4-voice-q')).toContainText('Immer noch ich');
  await expect(page.locator('#m4-question')).toHaveText('Klappt das auch im Alltag?');
  // M5.3: jeder Wunsch wurde ein Teil (Oberfläche/Schnittstelle), Teile auf der Skizze beschriftet, Zuschnitt benannt
  await expect(page.locator('#m4-reqs')).toContainText('Mail-Eingang, der mitdenkt'); await expect(page.locator('#m4-reqs')).toContainText('Schnittstelle');
  await expect(page.locator('#m4-parts .m4-part.on')).toHaveCount(3); await expect(page.locator('#m4-verdict')).toContainText('Zugeschnitten auf dieses Team');
  await expect(page.locator('#m4-action')).toHaveText('Ausprobieren →');
  await expect(page.locator('#m4-undo')).toHaveCount(0);
  await press(page);                                             // Ausprobieren
  expect((await S(page)).slide).toBe(2);
});

test('S7 Umsetzen: Testlauf ohne Werkzeugkarte, startet von selbst', async ({page}) => {
  await page.locator('[data-m4-nav="2"]').click();
  await expect(page.locator('#m4-tool')).toHaveCount(0);                             // keine Werkzeugkarte mehr
  await page.waitForFunction(() => ['returning','done'].includes(window.m4Story.state().phase), null, {timeout:10000});
  await expect(page.locator('.m4-footer')).not.toContainText('Fiktives');
});

test('S8 Testlauf als kurzer Verlauf mit einem RE:, zweite Anfrage in Beige, eine Woche später', async ({page}, testInfo) => {
  test.setTimeout(180000);
  await page.locator('[data-m4-nav="2"]').click();
  await page.waitForFunction(() => window.m4Story.state().phase === 'done', null, {timeout:40000});
  await expect(inbox(page)).toHaveCount(6);
  const answer = await reading(page).textContent();
  expect(answer).toContain('an Michael'); expect(answer).toContain('RE: Anfrage B-17, 120 Stück, RAL 7016');
  expect(answer).not.toContain('RE: RE:');
  expect(answer).toContain('100 Stück'); expect(answer).toContain('weiteren 20');
  expect(answer).toMatch(/Liefertermin stimme ich mit dir ab/);
  expect(answer).not.toMatch(/\d{1,2}\.\d{1,2}\.|garantiert|zugesagt/);
  await expect(page.locator('#m4-title')).toHaveText('Diesmal weiß Anna, was sie anbieten kann.');
  await expect(page.locator('#m4-text')).toContainText('Einmal auf Annas Tisch statt fünfmal');
  await expect(page.locator('#m4-gap-tag')).toContainText('20 in Beschaffung');
  await expect(page.locator('#m4-note')).toContainText('60 Stück in Beige');
  await expect(page.locator('#m4-action')).toHaveText('Zweite Anfrage durchspielen →');
  if (reduced(testInfo)) await press(page);                     // sonst folgt die zweite Anfrage von selbst
  await page.waitForFunction(() => window.m4Story.state().phase === 'nextdone', null, {timeout:120000});
  expect((await S(page)).cur).toEqual({q:60, f:'beige'});
  await expect(page.locator('#m4-kicker')).toHaveText('Zweite Anfrage');
  await expect(page.locator('#m4-title')).toHaveText('Neu heißt: erst prüfen.');
  await expect(page.locator('#m4-list')).toContainText('RE: Anfrage B-17, 60 Stück, RAL 1001');
  const a2 = await reading(page).textContent();
  expect(a2).toContain('Oberfläche RAL 1001 ist neu'); expect(a2).not.toContain('verfügbar');
  await press(page);                                             // Eine Woche später
  await expect(page.locator('#m4-title')).toHaveText('Eine Woche später.');
  await expect(page.locator('#m4-text')).toContainText('in Fertigung');
  await expect(page.locator('#m4-inbox')).toBeHidden();
  await expect(page.locator('#m4-impact')).toBeVisible();
  await expect(page.locator('#m4-impact')).toContainText('Wer ist bei Ihnen die Anna?');
  await expect(page.locator('#m4-impact')).not.toContainText(/€|Euro|Minuten|Stunden|%/);
  await page.locator('#m4-compare').click();
  await expect(page.locator('#m4-title')).toHaveText('So lief dieselbe Anfrage vorher.');
  await page.waitForTimeout(600);
  expect(Number(await page.locator('#m4-module').evaluate(e => getComputedStyle(e).opacity))).toBe(0);
});

test('Konzipieren direkt: läuft durch, danach führt die Navigation direkt zum Wendepunkt', async ({page}) => {
  await page.locator('[data-m4-nav="1"]').click();
  await page.waitForFunction(() => window.m4Story.state().kstep === 1, null, {timeout:10000});
  await throughKonzept(page);
  await page.locator('[data-m4-nav="0"]').click(); await page.waitForTimeout(400);
  await page.locator('[data-m4-nav="1"]').click(); await page.waitForTimeout(400);
  expect(await S(page)).toMatchObject({slide:1, built:true, kdone:true});
  await expect(page.locator('#m4-question')).toHaveText('Klappt das auch im Alltag?');
  await expect(page.locator('#m4-action')).toHaveText('Ausprobieren →');
});

test('Integration: Reset und Phasensprung während Bewegung, keine veralteten Zustände', async ({page}, testInfo) => {
  test.skip(reduced(testInfo), 'Bewegung nur ohne reduced motion');
  await page.locator('#m4-token .mail-hit').click(); await page.waitForTimeout(500);
  await page.locator('#m4-reset').click();
  await page.waitForTimeout(3000);
  expect(await S(page)).toMatchObject({slide:0, phase:'invite', mail:-1, running:false});
  await page.locator('[data-m4-nav="2"]').click(); await page.waitForTimeout(1500);
  await page.locator('#m4-action').click(); await page.waitForTimeout(1500);
  await page.locator('[data-m4-nav="1"]').click();
  await page.waitForTimeout(9000);
  expect(await S(page)).toMatchObject({slide:1, running:false});
  await expect(page.locator('#m4-title')).not.toHaveText(/Diesmal weiß Anna/);
  // direkter Einstieg in Konzipieren: Modell mit beobachteten Wegen, Plus verborgen
  await page.locator('#m4-reset').click(); await page.locator('[data-m4-nav="1"]').click(); await page.waitForTimeout(1600);
  expect((await S(page)).slide).toBe(1);
  expect(['model','approach']).toContain((await S(page)).phase);
});

test('Layout: kein horizontaler Überlauf, Bühne mobil im Blick, Zoom-Ersatz', async ({page}) => {
  const check = () => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1 && document.getElementById('m4-exhibit').scrollWidth <= document.getElementById('m4-exhibit').clientWidth + 1);
  expect(await check()).toBe(true);
  if (page.viewportSize().width < 500) {
    await page.locator('#m4-token .mail-hit').click(); await page.waitForTimeout(600);    // Start: Bühne bleibt im Blick
    const r = await page.locator('#m4-scene').boundingBox();
    expect(r.y + r.height).toBeGreaterThan(40); expect(r.y).toBeLessThan(page.viewportSize().height - 40);
    await idle(page);
  }
  await page.locator('[data-m4-nav="2"]').click(); await page.waitForTimeout(1500);
  expect(await check()).toBe(true);
  await page.setViewportSize({width:720, height:450});            // entspricht 200 % Zoom bei 1440 px
  expect(await check()).toBe(true);
});

test('Schnellvorlauf und Doppelklick: Klick während der Reise lässt ankommen, Doppelklick überspringt keine Szene', async ({page}, testInfo) => {
  test.skip(reduced(testInfo), 'Bewegung nur ohne reduced motion');
  await start(page); await page.waitForTimeout(400);
  await pause(page);                                             // Anhalten während der Reise: Nachricht kommt noch an, dann Stillstand
  await idle(page);
  expect(await S(page)).toMatchObject({mail:0, running:false, playing:false});
  await expect(inbox(page)).toHaveCount(1);
  await page.locator('[data-m4-nav="1"]').click();
  await page.waitForFunction(() => window.m4Story.state().kstep === 1, null, {timeout:10000});
  await throughKonzept(page);
  await page.waitForTimeout(480);
  await page.locator('#m4-action').dblclick();
  await page.waitForTimeout(300);
  expect(await S(page)).toMatchObject({slide:2, phase:'tool'});
});

test('Abgebrochener Morph rastet sauber ein', async ({page}, testInfo) => {
  test.skip(reduced(testInfo), 'Bewegung nur ohne reduced motion');
  await page.locator('[data-m4-nav="1"]').click(); await page.waitForTimeout(500);
  await page.locator('[data-m4-nav="1"]').click(); await page.waitForTimeout(400);
  await page.waitForFunction(() => window.m4Story.state().kstep >= 1, null, {timeout:10000}); await page.waitForTimeout(300);
  expect(await page.$$eval('#m4-old-lines path', ps => ps.every(p => p.getAttribute('d') === p.dataset.flat))).toBe(true);
  await page.locator('[data-m4-nav="2"]').click(); await page.waitForTimeout(300);
  await page.locator('#m4-action').click(); await page.waitForTimeout(300);
  expect(await page.$$eval('#m4-old-lines path', ps => ps.every(p => p.getAttribute('d') === p.dataset.world))).toBe(true);
  expect(await page.locator('#m4-module').getAttribute('transform')).toBe('translate(320 175)');
});

test('Nav mitten im Verlauf hält an, Verlauf und Zustand bleiben stimmig', async ({page}, testInfo) => {
  test.skip(reduced(testInfo), 'Bewegung nur ohne reduced motion');
  await start(page); await page.waitForTimeout(4500);
  await page.locator('[data-m4-nav="1"]').click(); await page.waitForTimeout(300);
  await page.locator('[data-m4-nav="0"]').click(); await page.waitForTimeout(300);
  const s1 = await S(page);
  expect(s1).toMatchObject({playing:false, running:false, slide:0});
  await expect(inbox(page)).toHaveCount(Math.max(s1.mail, 0) + 1);
  await page.waitForTimeout(3000);
  expect((await S(page)).mail).toBe(s1.mail);
  await pause(page);                                             // weiter abspielen (▶)
  await page.waitForFunction(m => window.m4Story.state().mail > m, s1.mail, {timeout:15000});
  await expect(page.locator('#m4-live')).toContainText(' an ');
});

// M5.4 (Betreiberentscheid 05.12.2026): eine Feedbackschleife im zweiten Testlauf, Nachbessern mit Florians Stift, Jubel eine Woche später
const phaseIs = (page, p, timeout=60000) => page.waitForFunction(x => window.m4Story.state().phase === x, p, {timeout});
async function toSecondRun(page, testInfo){
  await page.locator('[data-m4-nav="2"]').click();
  await phaseIs(page, 'done', 60000);
  if (reduced(testInfo)) await press(page);                     // sonst folgt die zweite Anfrage von selbst
}
test('M5.4 Einwand vor jeder Zusage, Regel ergänzt, Wiederholung geht an Thomas, Jubel im Epilog', async ({page}, testInfo) => {
  test.setTimeout(180000);
  await expect(page.locator('#m4-chapter-sub')).not.toHaveText(/bessere nach/);    // noch Verstehen
  await toSecondRun(page, testInfo);
  await expect(page.locator('#m4-chapter-sub')).toHaveText('Ich baue den Baustein, teste ihn mit dem Team und bessere nach.');
  await phaseIs(page, 'feedback');
  // Version 1: Prüfauftrag nur an Julia, keine Antwort an Michael, Regel noch nicht da
  expect(await S(page)).toMatchObject({rule:false, cur:{q:60, f:'beige'}});
  const list = await page.locator('#m4-list').innerText();
  expect(list).toContain('Anfragekoordination → Julia'); expect(list).not.toContain('Thomas und Julia');
  expect(list).not.toContain('Anna → Michael');
  await expect(page.locator('#m4-voice-who')).toHaveText('Thomas');
  await expect(page.locator('#m4-voice-q')).toContainText('die Oberfläche kenne ich nicht');
  await expect(page.locator('#m4-title')).toHaveText('Thomas hakt ein.');
  await expect(page.locator('#m4-text')).toContainText('noch nichts zugesagt');
  await expect(page.locator('#m4-live')).toContainText('Thomas:');
  expect(await page.$$eval('#m4-new-lines path.drawn', ps => ps.map(p => p.dataset.edge))).not.toContain('n-ct');
  // Nachbessern: Florians Stift ergänzt die Regel am Baustein
  await phaseIs(page, 'fix', 20000);
  await expect(page.locator('#m4-title')).toHaveText('Florian ergänzt eine Regel.');
  await expect(page.locator('#m4-pen2')).toBeVisible();
  await expect(page.locator('#m4-fixwork .sk-note')).toContainText('Thomas prüft', {timeout:10000});
  await expect(page.locator('#m4-fixwork .sk-ring')).toHaveCount(1);
  expect((await S(page)).rule).toBe(true);
  // dieselbe Anfrage erneut, jetzt an Thomas und Julia, keine Zusage vor dem Muster
  await phaseIs(page, 'again', 20000);
  await phaseIs(page, 'nextdone', 60000);
  await expect(page.locator('#m4-list')).toContainText('Anfragekoordination → Thomas und Julia');
  await expect(page.locator('#m4-list')).toContainText('Thomas und Julia → Anfragekoordination');
  const a2 = await reading(page).textContent();
  expect(a2).toContain('Thomas prüft sie an einem Muster'); expect(a2).toContain('Erst danach bestätige ich');
  await expect(page.locator('#m4-text')).toContainText('Mit der neuen Regel');
  await expect(page.locator('#m4-fixwork')).toBeHidden();
  // eine Woche später: alle freuen sich, Arme oben
  await press(page);
  await expect(page.locator('#m4-exhibit')).toHaveAttribute('data-cheer', 'true');
  await expect(page.locator('.m4-cheer').first()).toBeVisible();
  const angles = () => page.$$eval('.m4-arm', as => as.map(a => { const t = getComputedStyle(a).transform; if (!t || t === 'none') return 0; const m = new DOMMatrix(t); return Math.round(Math.atan2(m.b, m.a) * 180 / Math.PI); }));
  expect(await angles()).toHaveLength(8);
  if (!reduced(testInfo)) { await page.waitForTimeout(700); expect((await angles()).every(d => Math.abs(d) > 80)).toBe(true); }   // Arme oben
  await page.waitForTimeout(3000);                                // Jubel ist einmalig und kurz: danach keine laufende Animation mehr
  if (reduced(testInfo)) expect((await angles()).every(d => Math.abs(d) > 80)).toBe(true);   // statische Pose
  else expect((await angles()).every(d => Math.abs(d) < 2)).toBe(true);                       // M5.5: Arme wieder in Ruhepose
  expect(await page.$$eval('.m4-fig,.m4-arm', fs => fs.reduce((n, f) => n + f.getAnimations().filter(a => a.playState === 'running').length, 0))).toBe(0);
  await expect(page.locator('#m4-live')).toContainText('freuen sich');
  await page.locator('#m4-compare').click();                    // Vergleich: kein Jubel über dem alten Ablauf
  await expect(page.locator('#m4-exhibit')).toHaveAttribute('data-cheer', 'false');
});

test('M5.4 Jubel: Bewegung nur ohne reduced motion, sonst statische Pose mit erhobenen Armen', async ({page}, testInfo) => {
  test.setTimeout(180000);
  await toSecondRun(page, testInfo);
  await phaseIs(page, 'feedback');
  await press(page);                                             // Nachbessern sofort
  await phaseIs(page, 'fix', 5000); await press(page);           // Erneut testen sofort
  await page.waitForFunction(() => ['again','nextdone'].includes(window.m4Story.state().phase), null, {timeout:5000});
  if (!reduced(testInfo)) await press(page);                    // Direkt zur Antwort (bei reduced motion ist der Lauf ohnehin sofort fertig)
  await phaseIs(page, 'nextdone', 5000);
  expect((await S(page)).rule).toBe(true);
  await press(page);
  await phaseIs(page, 'epilog', 5000); await page.waitForTimeout(150);
  const running = await page.$$eval('.m4-fig,.m4-arm', es => es.reduce((n, e) => n + e.getAnimations().length, 0));
  if (reduced(testInfo)) expect(running).toBe(0); else expect(running).toBeGreaterThan(0);
  const up = await page.$$eval('.m4-arm', as => as.map(a => { const m = new DOMMatrix(getComputedStyle(a).transform); return Math.round(Math.atan2(m.b, m.a) * 180 / Math.PI); }));
  if (reduced(testInfo)) expect(up.every(d => Math.abs(d) > 100)).toBe(true);   // Pose sofort oben
});

test('M5.4 Direkteinstieg und Reset: keine hängende Regel, keine Skizzenreste', async ({page}, testInfo) => {
  test.setTimeout(120000);
  await toSecondRun(page, testInfo);
  await phaseIs(page, 'feedback'); await press(page);
  await phaseIs(page, 'fix', 5000); await press(page);
  await page.waitForFunction(() => ['again','nextdone'].includes(window.m4Story.state().phase), null, {timeout:5000});
  expect((await S(page)).rule).toBe(true);
  await page.locator('[data-m4-nav="2"]').click();               // erneut direkt in Umsetzen: Version 1 von vorn
  expect(await S(page)).toMatchObject({slide:2, phase:'tool', rule:false});
  await expect(page.locator('#m4-fixwork .sk-note')).toHaveCount(0);
  await toSecondRun(page, testInfo).catch(() => {});
  await phaseIs(page, 'feedback', 90000);                       // ohne Regel kommt wieder der Einwand
  expect((await S(page)).rule).toBe(false);
  await page.locator('#m4-reset').click(); await page.waitForTimeout(300);
  expect(await S(page)).toMatchObject({slide:0, rule:false});
  await expect(page.locator('#m4-fixwork')).toBeHidden();
  await expect(page.locator('#m4-exhibit')).toHaveAttribute('data-cheer', 'false');
});

// M5.5: Die Wirkung gehört zur Bühne (rechte Spalte bzw. mobil im Textfluss), kein Block darunter; Höhe springt nicht; Arm berührt keine Blase
test('M5.5 Epilog: Wirkung in der Erzählspalte, kein Sprung, Thomas-Arm frei von der Sprechblase', async ({page}, testInfo) => {
  test.setTimeout(180000);
  await toSecondRun(page, testInfo);
  await phaseIs(page, 'feedback'); await press(page);
  await phaseIs(page, 'fix', 5000); await press(page);
  await page.waitForFunction(() => ['again','nextdone'].includes(window.m4Story.state().phase), null, {timeout:5000});
  if (!reduced(testInfo)) await press(page);
  await phaseIs(page, 'nextdone', 5000);
  const before = (await page.locator('#m4-exhibit').boundingBox()).height;
  await press(page);
  await phaseIs(page, 'epilog', 5000);
  expect(await page.locator('#m4-impact').evaluate(e => !!e.closest('.m4-editorial') && !!e.closest('.m4-content'))).toBe(true);
  await expect(page.locator('#m4-impact')).toBeVisible();
  await expect(page.locator('#m4-impact')).toContainText('Weniger Hinterherlaufen. Früher Klarheit.');
  await expect(page.locator('#m4-impact')).toContainText('Gute Software verändert nicht nur Systeme. Sie verbessert Arbeit.');
  await expect(page.locator('#m4-impact a[href="#kontakt"]')).toBeVisible();
  expect((await page.locator('#m4-exhibit').boundingBox()).height).toBeGreaterThanOrEqual(before - 8);   // keine Schrumpfung, kein Aufklappen darunter
  if (page.viewportSize().width >= 900) {                        // Desktop: Wirkung steht neben der Bühne, nicht darunter
    const stage = await page.locator('.m4-visual').boundingBox(), imp = await page.locator('#m4-impact').boundingBox();
    expect(imp.x).toBeGreaterThan(stage.x + stage.width - 1);
  }
  await expect(page.locator('#m4-compare')).toBeVisible(); await expect(page.locator('#m4-reset')).toBeVisible();
  await expect(page.locator('#m4-title')).toBeFocused();
  // Thomas' Arm in voller Höhe berührt seine Sprechblase nicht (Desktop-Blasen; mobil gibt es die Sprecherkarte)
  if (!reduced(testInfo)) await page.waitForTimeout(700);
  const gap = await page.evaluate(() => { const says = [...document.querySelectorAll('#m4-says .m4-say rect')].map(r => r.getBoundingClientRect()).filter(r => r.width);
    const arms = [...document.querySelectorAll('.m4-fig[data-fig="thomas"] .m4-arm')].map(a => a.getBoundingClientRect());
    let g = Infinity; for (const s of says) for (const a of arms) { const dx = Math.max(s.left - a.right, a.left - s.right, 0), dy = Math.max(s.top - a.bottom, a.top - s.bottom, 0); g = Math.min(g, Math.hypot(dx, dy)); } return g; });
  expect(gap).toBeGreaterThanOrEqual(6);
});
