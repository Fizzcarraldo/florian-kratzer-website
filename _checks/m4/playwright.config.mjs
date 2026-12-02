import { defineConfig, devices } from '@playwright/test';
// M4-Suite (#27). Lokaler Origin, externe Hosts blockiert (siehe helpers.mjs).
export default defineConfig({
  testDir: '.', testMatch: '**/*.spec.mjs', outputDir: '../test-results/m4',
  reporter: [['list']], timeout: 90000, retries: 0,
  use: { locale: 'de-DE', trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop-chromium', use: { ...devices['Desktop Chrome'], viewport: {width:1440,height:900} } },
    { name: 'mobile-320', use: { ...devices['Pixel 7'], viewport: {width:320,height:740} } },
    { name: 'mobile-webkit', use: { ...devices['iPhone 14'] } },
    { name: 'desktop-reduced', use: { ...devices['Desktop Chrome'], viewport: {width:1280,height:800}, reducedMotion: 'reduce' } }
  ]
});
