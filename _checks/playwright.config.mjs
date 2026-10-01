import { defineConfig, devices } from '@playwright/test';

// Gegen die Live-Seite lädt jeder Test die 4-MB-Startseite übers Netz: weniger parallel
// und ein Wiederholungsversuch, damit Netz-Aussetzer nicht als Fehler der Seite zählen.
const LIVE = process.env.SITE === 'live';

// Ein Projekt pro Gerät. Safari-Geräte laufen auf WebKit, Android/Chrome auf Chromium:
// die beiden Engines verhalten sich beim Anker-Scroll unterschiedlich.
export default defineConfig({
  testDir: './tests',
  outputDir: './test-results',
  fullyParallel: true,
  retries: LIVE ? 1 : 0,
  workers: LIVE ? 3 : undefined,
  timeout: 60_000,
  reporter: [['list'], ['json', { outputFile: 'artifacts/report.json' }]],
  use: { locale: 'de-DE' },
  projects: [
    { name: 'iphone-14', use: { ...devices['iPhone 14'] } },
    { name: 'iphone-se', use: { ...devices['iPhone SE'] } },
    { name: 'ipad-mini', use: { ...devices['iPad Mini'] } },
    { name: 'pixel-7', use: { ...devices['Pixel 7'] } },
    { name: 'galaxy-s9', use: { ...devices['Galaxy S9+'] } },
    { name: 'desktop-chrome', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'desktop-safari', use: { ...devices['Desktop Safari'] } },
  ],
});
