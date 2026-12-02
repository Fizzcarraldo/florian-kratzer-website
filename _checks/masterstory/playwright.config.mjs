import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: '.', testMatch: '**/*.spec.mjs', outputDir: '../test-results/masterstory',
  reporter: [['list']], timeout: 60000, retries: 0,
  use: { locale: 'de-DE', reducedMotion: 'reduce', trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop-chromium', use: { ...devices['Desktop Chrome'], viewport: {width:1440,height:900} } },
    { name: 'mobile-320', use: { ...devices['Pixel 7'], viewport: {width:320,height:740} } },
    { name: 'mobile-webkit', use: { ...devices['iPhone 14'] } }
  ]
});
