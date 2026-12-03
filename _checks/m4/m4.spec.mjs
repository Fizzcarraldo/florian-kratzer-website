// M4.6-Suite (#27, Mail-Verlauf, ohne Werkzeugkarte): Szenen, Zeitlogik, Zustände, Zugänglichkeit. Keine externen Requests, keine Übermittlungen.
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
// Verstehen: Verlauf starten, dann „Alles sofort zeigen“
async function playAll(page){ await press(page); await press(page, '#m4-skip'); await page.waitForFunction(() => window.m4Story.state().mail === 11 && !window.m4Story.state().playing, null, {timeout:20000}); await idle(page); }
const inbox = page => page.locator('#m4-list li');
const reading = page => page.locator('#m4-read');
const built = page => page.waitForFunction(() => { const r=document.getElementById('m4-exhibit'); return r.dataset.building !== 'true' && window.m4Story.state().built; }, null, {timeout:15000});
const visibleOpacity = (page, sel) => page.$$eval(sel, els => els.map(e => Number(getComputedStyle(e).opacity)));

test('S1 Einladung: ruhig, kein Autoplay, keine Wege, Brief ist Bedienelement', async ({page}) => {
  expect(Math.max(...await visibleOpacity(page, '#m4-old-lines path'))).toBe(0);
  await page.waitForTimeout(3000);
  expect((await S(page)).phase).toBe('invite');
  const tok = page.locator('#m4-token');
  await expect(tok).toHaveAttribute('role', 'button');
  const box = await page.locator('#m4-token .mail-hit').boundingBox();
  expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
  // Pfeilspitze endet am Brief
  const tip = await page.evaluate(() => { const p = document.querySelector('.m4-start-arrow path'), L = p.getTotalLength(), q = p.getPointAtLength(L), m = p.getScreenCTM(); return {x: q.x*m.a+m.e, y: q.y*m.d+m.f}; });
  const face = await page.locator('#m4-token .mail-face rect').boundingBox();
  expect(Math.hypot(tip.x - (face.x + face.width/2), tip.y - face.y)).toBeLessThan(face.width);
  await expect(inbox(page)).toHaveCount(1);                                         // Michaels Mail liegt bereit
  await expect(reading(page)).toContainText('120 beschichtete Bauteile B-17');
  await tok.focus(); await page.keyboard.press('Enter');
  await page.waitForFunction(() => window.m4Story.state().mail >= 0, null, {timeout:10000});
  expect((await S(page)).phase).toBe('travel');
});

test('S2 Mail-Verlauf baut sich im Lesetempo auf, Anhalten hält an, Betreff wächst, Fachwerte', async ({page}, testInfo) => {
  const act = page.locator('#m4-action');
  await press(page);
  if (!reduced(testInfo)) {
    await page.waitForTimeout(300);
    expect(await S(page)).toMatchObject({running:true, playing:true});
    await expect(act).toHaveText('Anhalten ‖');
    await page.waitForFunction(() => window.m4Story.state().mail >= 2, null, {timeout:20000});
    const t = await S(page); expect(t.mail).toBeLessThan(5);                          // nachvollziehbares Tempo, kein Durchrauschen
    await press(page);                                                               // anhalten
    await idle(page); const m = (await S(page)).mail;
    await page.waitForTimeout(3500);
    expect(await S(page)).toMatchObject({mail:m, playing:false});
    await expect(act).toHaveText('Weiter ▸');
    await expect(inbox(page)).toHaveCount(m + 1);
  } else {
    await idle(page); expect((await S(page)).mail).toBe(0);                           // reduced motion: Schritt für Schritt
    await press(page); await idle(page); expect((await S(page)).mail).toBe(1);
    await expect(act).toHaveText('Nächste Nachricht →');
  }
  await press(page, '#m4-skip');
  await page.waitForFunction(() => window.m4Story.state().mail === 11, null, {timeout:20000});
  await expect(inbox(page)).toHaveCount(12);
  await expect(act).toHaveText('Was ist hier passiert? →');
  await expect(page.locator('#m4-skip')).toBeHidden();
  await expect(inbox(page).nth(1)).toContainText('WG: Anfrage B-17');
  await expect(inbox(page).nth(10)).toContainText('RE: WG: RE: WG: RE: RE: Anfrage B-17');
  await expect(inbox(page).last()).toContainText('Anna → Michael');
  await expect(inbox(page).last()).toContainText('RE: RE: RE: Anfrage B-17');
  await expect(reading(page)).toContainText('100 Stück können wir fertigen. Für die restlichen 20');
  await expect(reading(page)).not.toContainText('liefern wir am');
  await expect(page.locator('#m4-read-quote')).toContainText('könnt ihr uns wieder 120');   // Antwort zitiert Michaels Anfrage
  await expect(page.locator('#m4-box-n')).toHaveText('12');
  await expect(page.locator('#m4-text')).toContainText('Wann sie kommen, weiß noch niemand');
  await expect(page.locator('#m4-scene')).not.toContainText('ERP → Anna');
});

test('S1b Autostart: wer auf der Bühne stehen bleibt, sieht den Verlauf ohne Klick beginnen', async ({page}, testInfo) => {
  const p = await page.context().newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await open(p);
  if (reduced(testInfo)) { await p.waitForTimeout(2500); expect((await p.evaluate(() => window.m4Story.state())).phase).toBe('invite'); }
  else { await p.waitForFunction(() => window.m4Story.state().phase === 'travel', null, {timeout:6000}); expect((await p.evaluate(() => window.m4Story.state())).playing).toBe(true); }
  expect(errs).toEqual([]); await p.close();
});

test('S3 Erkenntnis: Ursachen an den Schleifen, keine Lösung vorweg', async ({page}) => {
  await playAll(page); await press(page);
  expect((await S(page)).phase).toBe('insight');
  await expect(page.locator('#m4-title')).toHaveText('Warum landet alles wieder bei Anna?');
  await expect(page.locator('#m4-text')).toContainText('fünfmal');
  await expect(page.locator('#m4-findings li')).toHaveCount(3);
  await page.waitForTimeout(600);
  expect(Math.min(...await visibleOpacity(page, '#m4-marks'))).toBe(1);
  expect(await page.locator('.m4-editorial').evaluate(e => e.innerText)).not.toContain('Anfragekoordination');   // nur sichtbarer Text
  expect(await page.locator('#m4-slot').getAttribute('tabindex')).toBe('-1');
});

test('S4–S6: Team benennt Ursachen, Plus erst nach Herleitung, Einsetzen mit Einwand, Rückgängig', async ({page}, testInfo) => {
  await playAll(page);
  const before = await page.$$eval('#m4-old-lines path', ps => ps.map(p => p.dataset.edge));
  await press(page);                                             // Erkenntnis
  await press(page);                                             // Zusammenhänge sichtbar machen
  await idle(page);
  expect(await page.$$eval('#m4-old-lines path', ps => ps.map(p => p.dataset.edge))).toEqual(before);
  expect(await page.$$eval('#m4-old-lines path', ps => ps.every(p => p.getAttribute('d') === p.dataset.flat))).toBe(true);
  // nach dem Morph spricht das Team von selbst, jede Stimme wird zur Anforderung
  const slot = page.locator('#m4-slot');
  await page.waitForFunction(() => window.m4Story.state().phase === 'approach', null, {timeout:10000});
  expect((await S(page)).voice).toBe(3);
  await page.waitForTimeout(1500);
  await expect(page.locator('#m4-voice-q')).toContainText('Poststelle');
  await expect(page.locator('#m4-reqs')).toBeVisible();
  await expect(page.locator('#m4-reqs')).toContainText('Farbton und Menge gleich mit der Anfrage erfassen');
  expect(await slot.getAttribute('tabindex')).toBe('0');
  await page.waitForTimeout(480); await slot.focus(); await page.keyboard.press('Enter');
  await built(page);
  expect(await page.$$eval('.m4-mark.resolved', m => m.length)).toBe(3);
  expect(Math.min(...await visibleOpacity(page, '#m4-new-lines path'))).toBe(1);
  await expect(page.locator('#m4-title')).toContainText('Und wer entscheidet dann');
  await expect(page.locator('#m4-voice-q')).toContainText('Immer noch ich', {timeout:5000});
  await page.locator('#m4-undo').click();
  expect((await S(page))).toMatchObject({built:false, phase:'approach'});
  await press(page); await built(page);
  await press(page);                                             // Ausprobieren
  expect((await S(page)).slide).toBe(2);
});

test('S7 Umsetzen: Testlauf ohne Werkzeugkarte, startet von selbst', async ({page}) => {
  await page.locator('[data-m4-nav="2"]').click();
  await expect(page.locator('#m4-tool')).toHaveCount(0);                             // keine Werkzeugkarte mehr
  await page.waitForFunction(() => ['returning','done'].includes(window.m4Story.state().phase), null, {timeout:10000});
  await expect(page.locator('.m4-footer')).toContainText('keine echte ERP-Anbindung');
});

test('S8 Testlauf als kurzer Verlauf mit einem RE:, zweite Anfrage in Beige, eine Woche später', async ({page}, testInfo) => {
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
  await page.waitForFunction(() => window.m4Story.state().phase === 'nextdone', null, {timeout:40000});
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

test('Einbau lässt sich per Klick abschließen; Einwand erscheint', async ({page}, testInfo) => {
  await page.locator('[data-m4-nav="1"]').click();
  await page.waitForFunction(() => window.m4Story.state().phase === 'approach', null, {timeout:10000});
  await page.waitForTimeout(480); await page.locator('#m4-slot').click(); await page.waitForTimeout(300);
  if (!reduced(testInfo)) await press(page);                     // Einbau abschließen (unter reduced motion sofort fertig)
  expect(await page.$$eval('.m4-mark.resolved', m => m.length)).toBe(3);
  await page.waitForTimeout(2200);
  await expect(page.locator('#m4-voice-q')).toContainText('Immer noch ich');
  await expect(page.locator('#m4-action')).toHaveText('Ausprobieren →');
});

test('Integration: Reset und Phasensprung während Bewegung, keine veralteten Zustände', async ({page}, testInfo) => {
  test.skip(reduced(testInfo), 'Bewegung nur ohne reduced motion');
  await page.locator('#m4-action').click(); await page.waitForTimeout(500);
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
    await page.locator('#m4-action').scrollIntoViewIfNeeded();
    await page.locator('#m4-action').click(); await page.waitForTimeout(600);    // Start: Bühne rückt in den Blick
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
  await press(page); await page.waitForTimeout(400);
  await press(page);                                             // Anhalten während der Reise: Nachricht kommt noch an, dann Stillstand
  await idle(page);
  expect(await S(page)).toMatchObject({mail:0, running:false, playing:false});
  await expect(inbox(page)).toHaveCount(1);
  await page.locator('[data-m4-nav="1"]').click();
  await page.waitForFunction(() => window.m4Story.state().phase === 'approach', null, {timeout:10000}); await page.waitForTimeout(480);
  await page.locator('#m4-slot').click(); await built(page);
  await page.waitForTimeout(480);
  await page.locator('#m4-action').dblclick();
  await page.waitForTimeout(300);
  expect(await S(page)).toMatchObject({slide:2, phase:'tool'});
});

test('Abgebrochener Morph rastet sauber ein', async ({page}, testInfo) => {
  test.skip(reduced(testInfo), 'Bewegung nur ohne reduced motion');
  await page.locator('[data-m4-nav="1"]').click(); await page.waitForTimeout(500);
  await page.locator('[data-m4-nav="1"]').click(); await page.waitForTimeout(400);
  await press(page); await page.waitForTimeout(300);
  expect(await page.$$eval('#m4-old-lines path', ps => ps.every(p => p.getAttribute('d') === p.dataset.flat))).toBe(true);
  await page.locator('[data-m4-nav="2"]').click(); await page.waitForTimeout(300);
  await page.locator('#m4-action').click(); await page.waitForTimeout(300);
  expect(await page.$$eval('#m4-old-lines path', ps => ps.every(p => p.getAttribute('d') === p.dataset.world))).toBe(true);
  expect(await page.locator('#m4-module').getAttribute('transform')).toBe('translate(320 175)');
});

test('Nav mitten im Verlauf hält an, Verlauf und Zustand bleiben stimmig', async ({page}, testInfo) => {
  test.skip(reduced(testInfo), 'Bewegung nur ohne reduced motion');
  await press(page); await page.waitForTimeout(4500);
  await page.locator('[data-m4-nav="1"]').click(); await page.waitForTimeout(300);
  await page.locator('[data-m4-nav="0"]').click(); await page.waitForTimeout(300);
  const s1 = await S(page);
  expect(s1).toMatchObject({playing:false, running:false, slide:0});
  await expect(inbox(page)).toHaveCount(Math.max(s1.mail, 0) + 1);
  await page.waitForTimeout(3000);
  expect((await S(page)).mail).toBe(s1.mail);
  await press(page);                                             // weiter abspielen
  await page.waitForFunction(m => window.m4Story.state().mail > m, s1.mail, {timeout:15000});
  await expect(page.locator('#m4-live')).toContainText(' an ');
});
