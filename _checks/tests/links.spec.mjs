import { test, expect, ORIGIN, shot, waitForHome, settle, landing, hasHorizontalOverflow, unreadableText } from '../site.mjs';

// Vertrag der Link-Seite (CLAUDE.md, Punkt 1 bis 3): diese Knöpfe, genau diese Ziele.
const BUTTONS = [
  ['Kostenloses Erstgespräch buchen', `${ORIGIN}/#kontakt`],
  ['Website ansehen', `${ORIGIN}/`],
  ['LinkedIn', 'https://www.linkedin.com/in/florian-kratzer-74a351205/'],
  ['Kontakt speichern', `${ORIGIN}/florian-kratzer.vcf`],
];

test.describe('/links', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(`${ORIGIN}/links/`);
  });

  test('Seite passt aufs Gerät und ist lesbar', async ({ page, pageErrors }, testInfo) => {
    await page.evaluate(() => document.fonts.ready);
    await shot(page, testInfo, 'links');
    expect(await hasHorizontalOverflow(page), 'kein seitliches Scrollen').toBe(false);
    expect(await unreadableText(page), 'schlecht lesbarer Text').toEqual([]);
    expect(pageErrors, 'JavaScript-Fehler').toEqual([]);
  });

  test('Knöpfe zeigen auf die vereinbarten Ziele und sind gut antippbar', async ({ page }) => {
    const buttons = page.locator('a.btn');
    await expect(buttons).toHaveCount(BUTTONS.length);
    for (const [i, [label, href]] of BUTTONS.entries()) {
      const b = buttons.nth(i);
      await expect(b.locator('.label')).toHaveText(label);
      expect(await b.evaluate((a) => a.href), label).toBe(href);
      await expect(b).toBeVisible();
      const box = await b.boundingBox();
      expect(box.height, `${label}: Tippfläche mindestens 44 px hoch`).toBeGreaterThanOrEqual(44);
    }
  });

  test('„Erstgespräch buchen" landet beim Kontaktformular', async ({ page }, testInfo) => {
    await page.locator('a.btn.primary').click();
    await waitForHome(page);
    await settle(page);
    const l = await landing(page, 'kontakt');
    await shot(page, testInfo, 'links-nach-erstgespraech');
    expect(l, `Kontaktbereich nicht im Blick: ${JSON.stringify(l)}`).toMatchObject({ arrived: true });
  });

  test('„Website ansehen" landet oben auf der Startseite', async ({ page }) => {
    await page.locator('a.btn', { hasText: 'Website ansehen' }).click();
    await waitForHome(page);
    await settle(page);
    expect(page.url()).toBe(`${ORIGIN}/`);
    expect(await page.evaluate(() => Math.round(scrollY))).toBe(0);
  });

  test('„Kontakt speichern" liefert eine gültige Visitenkarte', async ({ page }) => {
    const res = await page.evaluate(async () => {
      const r = await fetch('/florian-kratzer.vcf');
      return { status: r.status, type: r.headers.get('content-type'), body: await r.text() };
    });
    expect(res.status).toBe(200);
    expect(res.type).toContain('vcard');
    const lines = res.body.split(/\r?\n/).filter(Boolean);
    expect(lines[0]).toBe('BEGIN:VCARD');
    expect(lines.at(-1)).toBe('END:VCARD');
    expect(res.body).toContain('FN:Florian Kratzer');
    expect(res.body).toMatch(/^EMAIL[^:]*:webmaster@florian-kratzer\.com$/m);
    expect(res.body).toMatch(/^URL[^:]*:https:\/\/florian-kratzer\.com\/?$/m);
  });
});
