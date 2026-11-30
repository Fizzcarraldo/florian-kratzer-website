import { test as base, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ORIGIN = 'https://florian-kratzer.com';
export const LIVE = process.env.SITE === 'live';

const CHECKS = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(CHECKS, '..');
const SITE_ROOT = path.resolve(ROOT, process.env.SITE_ROOT || '.');
const ARTIFACTS = path.join(CHECKS, 'artifacts');

if (!LIVE && process.env.SITE_ROOT && !fs.existsSync(path.join(SITE_ROOT, 'index.html'))) {
  throw new Error(`Kein Website-Build in ${SITE_ROOT}. Zuerst bundle exec jekyll build ausführen.`);
}

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.vcf': 'text/x-vcard',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.css': 'text/css; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.woff2': 'font/woff2',
};

// Hosts, die die Seite zum Rendern braucht. Alles andere (Analytics, Formspree) wird
// geblockt, damit ein Testlauf keine Statistik verfälscht und nie ein Formular absendet.
const ALLOWED_HOSTS = ['florian-kratzer.com', 'fonts.googleapis.com', 'fonts.gstatic.com', 'unpkg.com'];

// Lokal-Modus: beantwortet florian-kratzer.com aus dem Arbeitsverzeichnis, so wie GitHub
// Pages es ausliefern würde. Die Seite läuft damit unter ihrer echten Adresse, absolute
// Links funktionieren, und geprüft wird der Stand VOR dem Push.
export async function serveFromDisk(route, { preview = false } = {}) {
  const url = new URL(route.request().url());
  const rel = decodeURIComponent(url.pathname);
  const root = preview ? ROOT : SITE_ROOT;
  // Die Designstudie wird separat aus den Vorschauquellen geprüft.
  // Pages (Jekyll) veröffentlicht nichts, was mit "." oder "_" beginnt.
  if (rel.split('/').some((segment) => segment.startsWith('.') || (segment.startsWith('_') && !preview))) return route.fulfill({ status: 404, body: 'Not Found' });
  let file = path.resolve(root, '.' + rel);
  const relative = path.relative(root, file);
  if (relative === '..' || relative.startsWith('..' + path.sep) || path.isAbsolute(relative)) return route.fulfill({ status: 404, body: 'Not Found' });
  // Pages leitet "/links" auf "/links/" um; hier reicht es, direkt die index.html zu liefern.
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) return route.fulfill({ status: 404, body: 'Not Found' });
  return route.fulfill({ path: file, contentType: TYPES[path.extname(file)] ?? 'application/octet-stream' });
}

export const test = base.extend({
  context: async ({ context }, use) => {
    await context.route('**/*', (route) => {
      const { protocol, hostname } = new URL(route.request().url());
      if (!protocol.startsWith('http')) return route.continue();
      if (!ALLOWED_HOSTS.some((h) => hostname === h || hostname.endsWith(`.${h}`))) return route.abort();
      if (!LIVE && hostname === 'florian-kratzer.com') return serveFromDisk(route);
      return route.continue();
    });
    await use(context);
  },
  // Sammelt JavaScript-Fehler der Seite; Tests prüfen am Ende, dass keine aufgetreten sind.
  pageErrors: async ({ page }, use) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await use(errors);
  },
});
export { expect };

/** Screenshot für den visuellen Durchgang des site-verifier: artifacts/<gerät>/<name>.png */
export async function shot(page, testInfo, name, opts = {}) {
  const dir = path.join(ARTIFACTS, testInfo.project.name);
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `${name}.png`);
  await page.screenshot({ path: file, ...opts });
  return file;
}

/** Die Startseite baut ihren Inhalt per JavaScript auf: warten, bis er wirklich da ist. */
export async function waitForHome(page) {
  await page.waitForSelector('#kontakt', { state: 'attached', timeout: 20_000 });
}

/** Wartet, bis Scrollposition und Seitenhöhe eine Sekunde lang stillstehen (max. 8 s). */
export async function settle(page) {
  let last = null;
  let stableSince = Date.now();
  const start = Date.now();
  while (Date.now() - start < 8000) {
    const now = await page.evaluate(() => `${Math.round(scrollY)}/${document.documentElement.scrollHeight}`);
    if (now !== last) { last = now; stableSince = Date.now(); }
    if (Date.now() - stableSince >= 1000) return;
    await page.waitForTimeout(100);
  }
}

/**
 * Wo steht das Sprungziel relativ zum sichtbaren Bereich?
 * "angekommen" heißt: Oberkante des Ziels liegt im oberen Bereich des Bildschirms
 * (Toleranz für die mitlaufende Kopfzeile), oder die Seite ist am Ende und das Ziel sichtbar.
 */
export async function landing(page, id) {
  return page.evaluate((id) => {
    const el = document.getElementById(id);
    if (!el) return { exists: false, arrived: false };
    const top = Math.round(el.getBoundingClientRect().top);
    const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    const arrived = (top >= -10 && top <= 140) || (atEnd && top >= 0 && top < innerHeight);
    return { exists: true, arrived, top, scrollY: Math.round(scrollY), viewport: innerHeight };
  }, id);
}

export async function hasHorizontalOverflow(page) {
  return page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
}

/**
 * Lesbarkeit: findet sichtbaren Text, dessen Farbe sich kaum vom Hintergrund abhebt.
 * Der Hintergrund ist die erste deckende Farbe in der Elternkette; liegt dazwischen ein
 * Bild oder Verlauf, wird das Element übersprungen (nicht berechenbar, bleibt Sache des
 * visuellen Durchgangs). Kontrast nach WCAG; unter 3:1 gilt als nicht lesbar.
 */
export async function unreadableText(page, scope = 'body') {
  return page.evaluate((scope) => {
    const parse = (c) => {
      const m = c.match(/rgba?\(([^)]+)\)/);
      if (!m) return null;
      const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number);
      return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
    };
    const lum = ({ r, g, b }) => {
      const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
      return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
    };
    const over = (top, under) => ({
      r: top.r * top.a + under.r * (1 - top.a),
      g: top.g * top.a + under.g * (1 - top.a),
      b: top.b * top.a + under.b * (1 - top.a),
      a: 1,
    });
    const background = (el) => {
      const layers = [];
      for (let n = el; n; n = n.parentElement) {
        const cs = getComputedStyle(n);
        if (cs.backgroundImage !== 'none') return null;
        const c = parse(cs.backgroundColor);
        if (c && c.a > 0) { layers.push(c); if (c.a === 1) break; }
      }
      let bg = { r: 255, g: 255, b: 255, a: 1 };
      for (const l of layers.reverse()) bg = over(l, bg);
      return bg;
    };
    const visible = (el) => {
      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) return false;
      for (let n = el; n; n = n.parentElement) {
        const cs = getComputedStyle(n);
        if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) < 0.1) return false;
      }
      return true;
    };
    const bad = [];
    const root = document.querySelector(scope);
    if (!root) return bad;
    for (const el of root.querySelectorAll('*')) {
      if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'SVG', 'PATH'].includes(el.tagName.toUpperCase())) continue;
      const text = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join(' ').trim();
      if (!text || !visible(el)) continue;
      const fg = parse(getComputedStyle(el).color);
      const bg = background(el);
      if (!fg || !bg || fg.a === 0) continue;
      const [a, b] = [lum(over(fg, bg)), lum(bg)].sort((x, y) => y - x);
      const ratio = (a + 0.05) / (b + 0.05);
      if (ratio < 3) bad.push(`<${el.tagName.toLowerCase()}> "${text.slice(0, 60)}" Kontrast ${ratio.toFixed(2)}:1`);
    }
    return bad;
  }, scope);
}
