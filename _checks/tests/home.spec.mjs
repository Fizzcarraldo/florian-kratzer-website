import { test, expect, ORIGIN, shot, waitForHome, settle, landing, hasHorizontalOverflow, unreadableText } from '../site.mjs';

// Sprungziele der Startseite (CLAUDE.md, Punkt 4). Jedes muss per Direktlink erreichbar sein,
// denn genau so kommen Besucher von /links, vom QR-Code oder aus einer Mail.
const SECTIONS = ['problem', 'nutzen', 'ansatz', 'ablauf', 'praxis', 'warum', 'kontakt'];

test.describe('Startseite', () => {
  test('lädt, passt aufs Gerät und wirft keine Fehler', async ({ page, pageErrors }, testInfo) => {
    await page.goto(`${ORIGIN}/`);
    await waitForHome(page);
    await settle(page);
    await shot(page, testInfo, 'start-oben');
    expect(await hasHorizontalOverflow(page), 'kein seitliches Scrollen').toBe(false);
    expect(pageErrors, 'JavaScript-Fehler').toEqual([]);
  });

  test('Text ist überall lesbar (Kontrast)', async ({ page }, testInfo) => {
    await page.goto(`${ORIGIN}/`);
    await waitForHome(page);
    // Einmal durch die Seite scrollen, damit Einblend-Animationen ausgelöst sind.
    await page.evaluate(async () => {
      for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight / 2) {
        scrollTo({ top: y, behavior: 'instant' });
        await new Promise((r) => setTimeout(r, 60));
      }
    });
    await page.waitForTimeout(800);
    await shot(page, testInfo, 'start-ganze-seite', { fullPage: true });
    expect(await unreadableText(page), 'schlecht lesbarer Text').toEqual([]);
  });

  for (const id of SECTIONS) {
    test(`Direktlink /#${id} landet auf dem Abschnitt`, async ({ page }, testInfo) => {
      await page.goto(`${ORIGIN}/#${id}`);
      await waitForHome(page);
      await settle(page);
      const l = await landing(page, id);
      if (!l.arrived) await shot(page, testInfo, `direktlink-${id}-daneben`);
      expect(l, `Abschnitt "${id}" nicht im Blick: ${JSON.stringify(l)}`).toMatchObject({ arrived: true });
    });
  }

  test('Sprung-Links in der Seite haben alle ein Ziel und kommen dort an', async ({ page }) => {
    await page.goto(`${ORIGIN}/`);
    await waitForHome(page);
    await settle(page);
    const ids = await page.evaluate(() => [...new Set([...document.querySelectorAll('a[href^="#"]')].map((a) => a.getAttribute('href').slice(1)))].filter(Boolean));
    expect(ids.length, 'Sprung-Links gefunden').toBeGreaterThan(0);
    for (const id of ids) {
      await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
      await page.evaluate((id) => document.querySelector(`a[href="#${id}"]`).click(), id);
      await settle(page);
      const l = await landing(page, id);
      expect(l, `Link "#${id}": ${JSON.stringify(l)}`).toMatchObject({ exists: true, arrived: true });
    }
  });

  test('Kontaktformular ist vollständig und bedienbar', async ({ page }, testInfo) => {
    await page.goto(`${ORIGIN}/`);
    await waitForHome(page);
    await settle(page);
    const form = page.locator('#kontakt form');
    await form.scrollIntoViewIfNeeded();
    await page.waitForTimeout(600);
    await shot(page, testInfo, 'kontaktformular');
    for (const name of ['name', 'email', 'message']) {
      await expect(form.locator(`[name="${name}"]`), `Feld ${name}`).toBeVisible();
    }
    await expect(form.locator('button[type="submit"]')).toBeVisible();
    // Bewusst kein Absenden: der Testlauf darf keine echte Anfrage erzeugen.
    await form.locator('[name="email"]').fill('test@example.com');
    await expect(form.locator('[name="email"]')).toHaveValue('test@example.com');
  });

  for (const seite of ['impressum', 'datenschutz']) {
    test(`${seite} ist erreichbar, verlinkt und lesbar`, async ({ page }, testInfo) => {
      await page.goto(`${ORIGIN}/`);
      await page.locator(`footer a[href="${seite}.html"]`).click();
      await expect(page.locator('h1')).toBeVisible();
      await expect(page.locator('main')).toContainText('86551 Aichach');
      await page.evaluate(() => document.fonts.ready);
      await shot(page, testInfo, seite, { fullPage: true });
      expect(await hasHorizontalOverflow(page), 'kein seitliches Scrollen').toBe(false);
      expect(await unreadableText(page), 'schlecht lesbarer Text').toEqual([]);
    });
  }

  test('lädt keine Google-Schriften', async ({ page }) => {
    const fremd = [];
    page.on('request', (r) => { if (/fonts\.(googleapis|gstatic)\.com/.test(r.url())) fremd.push(r.url()); });
    for (const p of ['/', '/links/', '/qr/', '/impressum.html', '/datenschutz.html']) await page.goto(`${ORIGIN}${p}`, { waitUntil: 'load' });
    expect(fremd).toEqual([]);
  });
});
