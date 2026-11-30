import { AxeBuilder } from '@axe-core/playwright';
import { PNG } from 'pngjs';
import { test, expect, ORIGIN, LIVE, serveFromDisk, shot, hasHorizontalOverflow } from '../site.mjs';

const PREVIEW = '/_docs/entwurf-startseite/';
const HOME = ORIGIN + PREVIEW + 'b4.html';
const SERVICE = ORIGIN + PREVIEW + 'dokumentenautomatisierung.html';
const SERVICES = ORIGIN + PREVIEW + 'leistungen.html';
const EXCEL = ORIGIN + PREVIEW + 'excel-automatisierung.html';
const INTERFACES = ORIGIN + PREVIEW + 'schnittstellen.html';
const ADDITIONAL_SERVICES = [
  ['Prozessdigitalisierung', ORIGIN + PREVIEW + 'prozessdigitalisierung.html'],
  ['KI-Lösungen', ORIGIN + PREVIEW + 'ki-loesungen.html'],
  ['Individualsoftware', ORIGIN + PREVIEW + 'individualsoftware.html'],
];

test.describe('B4.6 Designreview', () => {
  test.skip(LIVE, 'Designstudien sind nur für die lokale Prüfung vorgesehen.');
  test.describe.configure({ timeout: 120_000 });

  test.beforeEach(async ({ page }) => {
    await page.route(ORIGIN + PREVIEW + '**/*', (route) => serveFromDisk(route, { preview: true }));
    await page.emulateMedia({ reducedMotion: 'reduce' });
  });

  test('Material, Schriften, Seitenziele und Layout', async ({ page, pageErrors }, testInfo) => {
    const external = [];
    page.on('request', (request) => {
      if (request.url().startsWith('http') && !request.url().startsWith(ORIGIN + '/')) {
        external.push(request.url());
      }
    });
    await page.goto(HOME);
    await expect(page.locator('#texture-status')).toContainText('Lokale Papierfotografie aktiv');
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    expect(await hasHorizontalOverflow(page)).toBe(false);
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => [...document.fonts].some((font) =>
      font.family.includes('Source Sans 3') && font.status === 'loaded'))).toBe(true);

    await shot(page, testInfo, 'b46-start');
    for (const id of ['local', 'balanced', 'strong']) {
      await page.locator('#' + id).click();
      await expect(page.locator('#' + id)).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('body')).toHaveClass(id === 'local' ? '' : 'photo-ready');
    }

    const links = await page.locator('.nav a').evaluateAll((nodes) => nodes.map((node) => node.hash));
    for (const hash of links) {
      await page.locator(`.nav a[href="${hash}"]`).click();
      await expect(page).toHaveURL(HOME + hash);
      await expect(page.locator(hash)).toBeInViewport();
    }
    await page.getByRole('link', { name: 'Leistungen im Überblick' }).click();
    await expect(page).toHaveURL(SERVICES);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Leistungen');
    await expect(page.locator('.services li')).toHaveCount(6);
    await expect(page.locator('.services li a')).toHaveCount(6);
    for (const [title, url] of ADDITIONAL_SERVICES) {
      await page.getByRole('link', { name: title }).click();
      await expect(page).toHaveURL(url);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
      await page.getByRole('navigation', { name: 'Brotkrumennavigation' }).getByRole('link', { name: 'Leistungen' }).click();
      await expect(page).toHaveURL(SERVICES);
    }
    await page.getByRole('link', { name: 'Schnittstellen' }).click();
    await expect(page).toHaveURL(INTERFACES);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Schnittstellen');
    await page.getByRole('navigation', { name: 'Brotkrumennavigation' }).getByRole('link', { name: 'Leistungen' }).click();
    await expect(page).toHaveURL(SERVICES);
    await page.getByRole('link', { name: 'Excel-Automatisierung' }).click();
    await expect(page).toHaveURL(EXCEL);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Excel-Automatisierung');
    await page.locator('summary').first().click();
    await expect(page.locator('details').first()).toHaveAttribute('open', '');
    await page.getByRole('navigation', { name: 'Brotkrumennavigation' }).getByRole('link', { name: 'Leistungen' }).click();
    await expect(page).toHaveURL(SERVICES);
    expect(await hasHorizontalOverflow(page)).toBe(false);
    await page.getByRole('link', { name: 'Dokumentenautomatisierung' }).click();
    await expect(page).toHaveURL(SERVICE);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Dokumentenautomatisierung');
    expect(await hasHorizontalOverflow(page)).toBe(false);
    await shot(page, testInfo, 'b46-leistungsseite');
    await page.getByRole('link', { name: /Menge selbst ändern/ }).click();
    await expect(page).toHaveURL(HOME + '#demo');
    expect(external).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('Auftragsvergleich unterscheidet gültige, abweichende und ungültige Werte', async ({ page }, testInfo) => {
    await page.goto(HOME + '#demo');
    const summary = page.locator('#summary');
    const quantity = page.getByRole('spinbutton', { name: 'Menge der Bestätigung' });
    const date = page.getByRole('textbox', { name: /Liefertermin/ });
    const article = page.getByRole('textbox', { name: /Artikel/ });
    await expect(summary).toHaveText('Eine Abweichung zur Prüfung.');
    await quantity.fill('20');
    await expect(summary).toHaveText('Alle drei Felder stimmen überein.');
    await article.fill('B-104');
    await date.fill('31.02.');
    await quantity.fill('-1');
    await expect(date).toHaveAttribute('aria-invalid', 'true');
    await expect(quantity).toHaveAttribute('aria-invalid', 'true');
    await expect(summary).toHaveText('Bitte 2 ungültige Eingaben korrigieren. Eine Abweichung zur Prüfung.');
    await shot(page, testInfo, 'b46-demo-pruefung');
    await page.getByRole('button', { name: 'Beispiel zurücksetzen' }).click();
    await expect(article).toHaveValue('A-104');
    await expect(quantity).toHaveValue('18');
    await expect(date).toHaveValue('12.03.');
    await expect(date).toHaveAttribute('aria-invalid', 'false');
  });

  test('Illustrationen lassen sich ohne Layoutsprung austauschen', async ({ page }) => {
    const replacement = ORIGIN + PREVIEW + 'test-illustration.png';
    const raster = new PNG({ width: 13, height: 20 });
    raster.data.fill(255);
    await page.route(replacement, (route) => route.fulfill({
      contentType: 'image/png',
      body: PNG.sync.write(raster),
    }));

    for (const url of [HOME, SERVICE]) {
      await page.goto(url);
      const slots = page.locator('.illustration-slot');
      await expect(slots).toHaveCount(2);
      for (const slot of await slots.all()) {
        await slot.scrollIntoViewIfNeeded();
        const image = slot.locator('img');
        await expect.poll(() => image.evaluate((element) => element.naturalWidth)).toBe(340);
        const before = await slot.boundingBox();
        expect(Math.abs(before.width / before.height - 17 / 13)).toBeLessThan(0.01);
        await image.evaluate((element, src) => { element.src = src; }, replacement);
        await expect.poll(() => image.evaluate((element) => element.naturalWidth)).toBe(13);
        const after = await slot.boundingBox();
        expect(after.width).toBe(before.width);
        expect(after.height).toBe(before.height);
        expect(await image.getAttribute('alt')).toBeTruthy();
      }
      expect(await hasHorizontalOverflow(page)).toBe(false);
    }
  });

  test('Tastatur, Reflow und axe-core', async ({ page }, testInfo) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(HOME);
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Zum Inhalt' });
    await expect(skip).toBeFocused();
    await expect(skip).toHaveCSS('outline-style', 'solid');
    await page.keyboard.press('Enter');
    await expect(page.locator('main')).toBeFocused();
    for (const url of [HOME, SERVICES, EXCEL, SERVICE, INTERFACES, ...ADDITIONAL_SERVICES.map(([, url]) => url)]) {
      await page.goto(url);
      expect(await hasHorizontalOverflow(page), url).toBe(false);
      const report = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(report.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }))).toEqual([]);
    }
    await shot(page, testInfo, 'b46-leistungsseite-320');
  });
});
