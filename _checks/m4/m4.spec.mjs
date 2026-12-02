// M4.3-Suite (#27): Szenen, Zeitlogik, Zustände, Zugänglichkeit. Keine externen Requests, keine Übermittlungen.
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
  await open(page);
});
test.afterEach(async () => { expect(errors).toEqual([]); expect(external).toEqual([]); });

// Aktionen sind gegen Doppelklick gesperrt (450 ms); Tests klicken wie ein Mensch mit kurzer Pause.
async function press(page, sel='#m4-action'){ await page.waitForTimeout(480); await page.locator(sel).click(); }
async function playAll(page){ for (let i = 0; i < 11; i++) { await press(page); await idle(page); } }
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
  await tok.focus(); await page.keyboard.press('Enter'); await idle(page);
  expect((await S(page)).mail).toBe(0);
  await expect(page.locator('#m4-mail-body')).toContainText('120 beschichtete Bauteile B-17');
});

test('S2 Reise: Text erst bei Ankunft, nur Nutzeraktion setzt fort, Fachwerte', async ({page}, testInfo) => {
  const act = page.locator('#m4-action');
  await press(page); await idle(page); await press(page);
  if (!reduced(testInfo)) {
    await page.waitForTimeout(300);
    expect((await S(page)).running).toBe(true);
    expect(await page.locator('#m4-mail-body').textContent()).toBe('');                // Text erst bei Ankunft
    expect(await act.textContent()).toContain('Ankommen lassen');
  }
  await idle(page);
  await expect(page.locator('#m4-mail-body')).toContainText('Thomas, können wir');
  await page.waitForTimeout(2500);
  expect((await S(page)).mail).toBe(1);                                              // keine automatische Fortsetzung
  for (let i = 2; i < 11; i++) { await press(page); await idle(page); }
  const thread = await page.locator('#m4-thread-list').textContent();
  for (const t of ['Aber in welcher Farbe?', 'Anthrazit, wie letztes Mal.', 'RAL 7016', '150 im Lager, davon 50 reserviert', '100 sind verfügbar', 'restlichen 20'])
    expect(thread).toContain(t);
  await expect(page.locator('#m4-scene')).not.toContainText('ERP → Anna');
});

test('S2 Kurzfassung und S3 Erkenntnis: Ursachen an den Schleifen, keine Lösung vorweg', async ({page}) => {
  await press(page); await idle(page); await press(page); await idle(page);
  await press(page, '#m4-skip');                                 // Rest im Zeitraffer: alle Nachrichten laufen sichtbar durch
  await page.waitForFunction(() => window.m4Story.state().phase === 'insight', null, {timeout:30000});
  expect((await S(page)).mail).toBe(10);
  await expect(page.locator('#m4-title')).toHaveText('Warum landet alles wieder bei Anna?');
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
  // erste Stimme kommt nach dem Morph von selbst, die anderen auf Wunsch
  await page.waitForFunction(() => window.m4Story.state().voice === 1);
  await expect(page.locator('#m4-voices li.on')).toHaveCount(1);
  await expect(page.locator('#m4-voices li.on')).toContainText('Thomas');
  const slot = page.locator('#m4-slot');
  expect(await slot.getAttribute('tabindex')).toBe('-1');
  expect(Number(await slot.evaluate(e => getComputedStyle(e).opacity))).toBe(0);
  await page.keyboard.press('Tab');
  expect(await page.evaluate(() => document.activeElement.id)).not.toBe('m4-slot');
  await press(page); await press(page);
  await expect(page.locator('#m4-voices li.on')).toHaveCount(3);
  await expect(page.locator('#m4-action')).toHaveText('Anforderungen ableiten →');
  expect(await slot.getAttribute('tabindex')).toBe('-1');
  await press(page);                                             // Anforderungen ableiten
  await expect(page.locator('#m4-reqs')).toBeVisible();
  expect(await slot.getAttribute('tabindex')).toBe('0');
  await page.waitForTimeout(480); await slot.focus(); await page.keyboard.press('Enter');
  await built(page);
  expect(await page.$$eval('.m4-mark.resolved', m => m.length)).toBe(3);
  expect(Math.min(...await visibleOpacity(page, '#m4-new-lines path'))).toBe(1);
  await expect(page.locator('#m4-note')).toContainText('Und wer entscheidet dann');
  await expect(page.locator('#m4-note')).toContainText('Immer noch ich');
  await page.locator('#m4-undo').click();
  expect((await S(page))).toMatchObject({built:false, phase:'approach'});
  await press(page); await built(page);
  await press(page);                                             // Werkzeug ausprobieren
  expect((await S(page))).toMatchObject({slide:2, phase:'tool'});
});

test('S7 Werkzeug: vorbereitete Anfrage, Michaels Eingabe in der Karte, Prüfaufträge offen', async ({page}) => {
  await page.locator('[data-m4-nav="2"]').click();
  await expect(page.locator('#m4-tool')).toBeVisible();
  await expect(page.locator('#m4-ask-q')).toHaveText('Michaels Anfrage');
  await expect(page.locator('#m4-ask-run')).toHaveText('Erster Testlauf →');
  expect(await page.locator('#m4-ask [data-f="beige"]').isDisabled()).toBe(true);
  await expect(page.locator('#m4-t-req')).toHaveText('B-17 · 120 Stück · RAL 7016');
  await expect(page.locator('#m4-t-tech')).toHaveText('Prüfauftrag offen');
  await expect(page.locator('#m4-t-stock')).toHaveText('Prüfauftrag offen');
  await expect(page.locator('.m4-footer')).toContainText('keine echte ERP-Anbindung');
});

const runWhatIf = async (page, f, q) => {
  await page.locator('#m4-ask [data-f="'+f+'"]').click(); await page.locator('#m4-ask [data-q="'+q+'"]').click();
  await page.locator('#m4-ask-run').click();
  await page.waitForFunction(([f,q]) => { const s = window.m4Story.state(); return s.phase === 'nextdone' && s.cur.f === f && s.cur.q === q; }, [f,q], {timeout:30000});
};

test('S8 Testlauf, Was-wäre-wenn auf gleicher Ausgangslage, eine Woche später', async ({page}) => {
  await page.locator('[data-m4-nav="2"]').click();
  await page.waitForTimeout(480); await page.locator('#m4-ask-run').click();
  await page.waitForFunction(() => window.m4Story.state().phase === 'done', null, {timeout:30000});
  const mail = await page.locator('#m4-mail-body').textContent();
  expect(mail).toContain('100 Stück'); expect(mail).toContain('weiteren 20');
  expect(mail).toMatch(/Liefertermin stimme ich mit dir ab/);
  expect(mail).not.toMatch(/\d{1,2}\.\d{1,2}\.|garantiert|zugesagt/);
  await expect(page.locator('#m4-title')).toHaveText('Diesmal weiß Anna, was sie anbieten kann.');
  await expect(page.locator('#m4-t-stock')).toHaveText('Julia: 100 von 120 verfügbar');
  await expect(page.locator('#m4-t-gap')).toHaveText('20 Stück');
  await expect(page.locator('#m4-gap-tag')).toContainText('20 in Beschaffung');
  await expect(page.locator('#m4-ask-q')).toContainText('anders angefragt');
  // gleiche Ausgangslage: 150 im Lager, 50 reserviert, 100 verfügbar
  await runWhatIf(page, 'beige', 60);
  await expect(page.locator('#m4-title')).toHaveText('Neu heißt: erst prüfen.');
  await expect(page.locator('#m4-t-tech')).toContainText('Muster nötig');
  await expect(page.locator('#m4-mail-body')).toContainText('Oberfläche RAL 1001 ist neu');
  await expect(page.locator('#m4-mail-body')).not.toContainText('verfügbar');
  await expect(page.locator('#m4-t-stock')).toHaveText('Julia: 60 von 60 verfügbar');
  await runWhatIf(page, 'anthrazit', 200);
  await expect(page.locator('#m4-t-gap')).toHaveText('100 Stück');
  await expect(page.locator('#m4-gap-tag')).toContainText('100 in Beschaffung');
  await runWhatIf(page, 'anthrazit', 60);
  await expect(page.locator('#m4-mail-body')).toContainText('für alle 60 Stück');
  await expect(page.locator('#m4-t-gap')).toHaveText('keine');
  await runWhatIf(page, 'beige', 200);
  await expect(page.locator('#m4-title')).toHaveText('Neu und knapp.');
  await expect(page.locator('#m4-mail-body')).toContainText('für 100 Stück sind Rohteile vorhanden, für weitere 100 klären wir die Beschaffung');
  // Auswahländerung ohne Durchspielen setzt den Prüfstatus zurück
  await page.locator('#m4-ask [data-q="60"]').click();
  await expect(page.locator('#m4-t-tech')).toHaveText('noch nicht geprüft');
  await press(page);                                             // Eine Woche später
  await expect(page.locator('#m4-title')).toHaveText('Eine Woche später.');
  await expect(page.locator('#m4-text')).toContainText('in Fertigung');
  await expect(page.locator('#m4-impact')).toBeVisible();
  await expect(page.locator('#m4-impact')).not.toContainText(/€|Euro|Minuten|Stunden|%/);
  await page.locator('#m4-compare').click();
  await expect(page.locator('#m4-title')).toHaveText('So lief dieselbe Anfrage vorher.');
  await page.waitForTimeout(600);
  expect(Number(await page.locator('#m4-module').evaluate(e => getComputedStyle(e).opacity))).toBe(0);
  await page.locator('#m4-compare').click();
  await page.locator('#m4-edit').click();
  expect((await S(page)).phase).toBe('done');
  expect(await page.locator('#m4-ask [data-f="beige"]').isDisabled()).toBe(false);
});

test('Einbau lässt sich per Klick abschließen; Einwand erscheint', async ({page}) => {
  await page.locator('[data-m4-nav="1"]').click(); await idle(page);
  await press(page); await press(page); await press(page);
  await page.waitForTimeout(480); await page.locator('#m4-slot').click(); await page.waitForTimeout(300);
  await press(page);                                             // Einbau abschließen
  expect(await page.$$eval('.m4-mark.resolved', m => m.length)).toBe(3);
  await expect(page.locator('#m4-note')).toContainText('Immer noch ich');
  await page.waitForTimeout(2200);
  await expect(page.locator('#m4-action')).toHaveText('Werkzeug ausprobieren →');
});

test('Integration: Reset und Phasensprung während Bewegung, keine veralteten Zustände', async ({page}, testInfo) => {
  test.skip(reduced(testInfo), 'Bewegung nur ohne reduced motion');
  await page.locator('#m4-action').click(); await page.waitForTimeout(500);
  await page.locator('#m4-reset').click();
  await page.waitForTimeout(3000);
  expect(await S(page)).toMatchObject({slide:0, phase:'invite', mail:-1, running:false});
  await page.locator('[data-m4-nav="2"]').click(); await page.waitForTimeout(1500);
  await page.locator('#m4-ask-run').click(); await page.waitForTimeout(1500);
  await page.locator('[data-m4-nav="1"]').click();
  await page.waitForTimeout(9000);
  expect(await S(page)).toMatchObject({slide:1, running:false});
  await expect(page.locator('#m4-title')).not.toHaveText(/Diesmal weiß Anna/);
  // direkter Einstieg in Konzipieren: Modell mit beobachteten Wegen, Plus verborgen
  await page.locator('#m4-reset').click(); await page.locator('[data-m4-nav="1"]').click(); await page.waitForTimeout(1600);
  expect(await S(page)).toMatchObject({slide:1, phase:'model'});
  expect(await page.locator('#m4-slot').getAttribute('tabindex')).toBe('-1');
});

test('Layout: kein horizontaler Überlauf, Bühne mobil im Blick, Zoom-Ersatz', async ({page}) => {
  const check = () => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1 && document.getElementById('m4-exhibit').scrollWidth <= document.getElementById('m4-exhibit').clientWidth + 1);
  expect(await check()).toBe(true);
  await page.locator('#m4-action').click(); await idle(page);
  if (page.viewportSize().width < 500) {
    await page.locator('#m4-action').scrollIntoViewIfNeeded();
    await page.locator('#m4-action').click(); await page.waitForTimeout(300);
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
  await press(page);
  expect(await S(page)).toMatchObject({mail:0, running:false});
  await expect(page.locator('#m4-mail-body')).toContainText('120 beschichtete');
  await page.locator('[data-m4-nav="1"]').click(); await page.waitForTimeout(1700);
  await press(page); await press(page); await press(page); await page.waitForTimeout(480);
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
  await page.locator('#m4-ask-run').click(); await page.waitForTimeout(300);
  expect(await page.$$eval('#m4-old-lines path', ps => ps.every(p => p.getAttribute('d') === p.dataset.world))).toBe(true);
  expect(await page.locator('#m4-module').getAttribute('transform')).toBe('translate(320 175)');
});
