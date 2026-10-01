import jsQR from 'jsqr';
import { PNG } from 'pngjs';
import { test, expect, ORIGIN, shot, hasHorizontalOverflow } from '../site.mjs';

// CLAUDE.md, Punkt 5: die QR-Seite wird im Gespräch auf dem Handy vorgezeigt.
test.describe('/qr', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(`${ORIGIN}/qr/`);
    await page.evaluate(() => document.fonts.ready);
  });

  test('QR-Code ist scanbar und führt auf die Link-Seite', async ({ page }, testInfo) => {
    await shot(page, testInfo, 'qr');
    const png = PNG.sync.read(await page.locator('.card svg').screenshot());
    const code = jsQR(new Uint8ClampedArray(png.data), png.width, png.height);
    expect(code, 'QR-Code lässt sich nicht lesen').not.toBeNull();
    expect(code.data.replace(/\/$/, '')).toBe(`${ORIGIN}/links`);
    const status = await page.evaluate((u) => fetch(u).then((r) => r.status), code.data);
    expect(status, `Ziel des QR-Codes (${code.data}) erreichbar`).toBe(200);
  });

  test('Code steht ohne Scrollen komplett im Bild', async ({ page }) => {
    expect(await hasHorizontalOverflow(page), 'kein seitliches Scrollen').toBe(false);
    const box = await page.locator('.card').boundingBox();
    const vp = page.viewportSize();
    expect(box.y, 'Karte beginnt im sichtbaren Bereich').toBeGreaterThanOrEqual(0);
    expect(box.y + box.height, 'Karte endet im sichtbaren Bereich').toBeLessThanOrEqual(vp.height);
    expect(box.x + box.width).toBeLessThanOrEqual(vp.width);
  });
});
