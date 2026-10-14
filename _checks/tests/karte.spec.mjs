import { test, expect, ORIGIN } from '../site.mjs';

// Tracking-Route der Visitenkarte v1: zaehlt den Scan in umami als /karte-v1 und leitet
// dann auf die normale Link-Seite weiter. Im Testlauf ist der Analytics-Host geblockt,
// die Seite leitet trotzdem zuverlaessig weiter (error-Handler + Fallback).
test.describe('/karte-v1', () => {
  test('leitet den Karten-Scan auf die Link-Seite weiter', async ({ page }) => {
    await page.goto(`${ORIGIN}/karte-v1/`);
    await page.waitForURL(`${ORIGIN}/links/`, { timeout: 6000 });
    expect(page.url().replace(/\/$/, '')).toBe(`${ORIGIN}/links`);
  });
});
