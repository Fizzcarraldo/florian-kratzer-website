import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
export const root = fileURLToPath(new URL('../../', import.meta.url));
export const origin = 'http://m4.test';
export const pagePath = process.env.M4_PAGE || '_docs/entwurf-startseite/m4-drei-slides.html';
const mime = { '.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2','.woff':'font/woff' };
// Nur lokale Dateien, keine externen Requests, keine Formularübermittlung.
export async function serve(page){
  await page.route('**/*', async route => {
    const u = new URL(route.request().url());
    if(u.origin !== origin || route.request().method() !== 'GET') return route.abort();
    const p = resolve(root, '.' + decodeURIComponent(u.pathname));
    if(!p.startsWith(root.endsWith(sep)?root:root+sep)) return route.abort();
    try { await route.fulfill({status:200,contentType:mime[extname(p)]||'application/octet-stream',body:await readFile(p)}); }
    catch { await route.fulfill({status:404,body:'Not found'}); }
  });
}
export async function open(page, path=pagePath){ await serve(page); await page.goto(origin+'/'+path+'#arbeitsweise'); await page.locator('#m4-exhibit').scrollIntoViewIfNeeded(); }
// wartet, bis weder Briefreise noch Morph laufen
export const idle = page => page.waitForFunction(() => { const r = document.getElementById('m4-exhibit'); return r.dataset.running !== 'true' && r.dataset.morph !== 'true'; }, null, {timeout:20000});
