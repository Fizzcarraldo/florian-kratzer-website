// Drehbuch-Extrakt: spielt das Exponat einmal komplett durch (Desktop 1440) und protokolliert je Schritt
// Phase, Klickzahl, sichtbaren NEUEN Text, Wortzahl und Wartezeit auf Animation. Basis für Inhalts-/Pacing-Reviews.
// node _checks/m4/drehbuch.mjs <ausgabe.md> [seite]
import { chromium } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
import { open, idle } from './helpers.mjs';
const outFile = process.argv[2] || 'drehbuch.md'; const path = process.argv[3];
const browser = await chromium.launch(); const page = await browser.newPage({viewport:{width:1440,height:900}});
await open(page, path || undefined);
const visibleTexts = () => page.evaluate(() => {
  const root = document.getElementById('arbeitsweise'); const out = [];
  const eff = el => { for (let e = el; e && e !== document.body; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.1) return false; if (e.hidden) return false; } return true; };
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let n; while ((n = w.nextNode())) { const t = n.textContent.replace(/\s+/g,' ').trim(); if (!t) continue; const el = n.parentElement; if (['SCRIPT','STYLE'].includes(el.tagName)) continue; if (!eff(el)) continue; const r = el.getBoundingClientRect(); if (!r.width && !r.height) continue; out.push(t); }
  return out;
});
const st = () => page.evaluate(() => { const s = window.m4Story.state(); return {slide:s.slide, phase:s.phase, mail:s.mail}; });
let seen = new Set(await visibleTexts()); const rows = []; let clicks = 0, totalWords = 0, totalWait = 0;
const initial = [...seen]; const iw = initial.join(' ').split(/\s+/).length; totalWords += iw;
rows.push({step:0, label:'Start (Einladung)', clicks, wait:0, state: await st(), fresh: initial, words: iw});
const record = async (label, t0) => { const wait = (Date.now() - t0) / 1000; totalWait += wait; const now = await visibleTexts(); const fresh = now.filter(t => !seen.has(t)); now.forEach(t => seen.add(t)); const words = fresh.join(' ').split(/\s+/).filter(Boolean).length; totalWords += words; rows.push({step: rows.length, label, clicks, wait, state: await st(), fresh, words}); };
const settle = async () => { await idle(page); await page.waitForTimeout(450); };
const click = async (sel, label, extra) => { clicks++; const t0 = Date.now(); await page.locator(sel).click(); if (extra) await extra(); await settle(); await record(label, t0); };
const act = label => click('#m4-action', label);
const ph = p => () => page.waitForFunction(x => window.m4Story.state().phase === x, p, {timeout:30000});
// Pflichtpfad: immer die Hauptaktion; Baustein per Plus, Testlauf per Kartenknopf
for (let i = 0; i < 40; i++) {
  const s = await st(); if (process.env.DBG) console.error('it', i, JSON.stringify(s)); if (s.phase === 'epilog') break;
  if (s.slide === 1 && s.phase === 'approach') { await page.waitForTimeout(1500); await click('#m4-slot', 'Baustein einsetzen', () => page.waitForFunction(() => document.getElementById('m4-exhibit').dataset.building === 'false', null, {timeout:20000}).then(() => page.waitForTimeout(2600))); continue; }
  if (s.slide === 0 && s.phase === 'invite') { { const t0 = Date.now(); await page.waitForFunction(() => window.m4Story.state().mail === 11 && !window.m4Story.state().playing, null, {timeout:120000}); await settle(); await record('Verlauf startet beim Stehenbleiben von selbst', t0); } continue; }
  if (s.slide === 0 && s.phase === 'insight' && s.loop < 4) { const t0 = Date.now(); await page.waitForFunction(() => window.m4Story.state().loop === 4, null, {timeout:40000}); await settle(); await record('Drei Schwächen nacheinander, läuft von selbst', t0); continue; }
  if (s.slide === 1 && !(await page.evaluate(() => window.m4Story.state().kdone))) { const t0 = Date.now(); await page.waitForFunction(() => window.m4Story.state().kdone, null, {timeout:60000}); await settle(); await record('Konzipieren spielt von selbst ab', t0); continue; }
  if (s.slide === 1 && s.phase === 'model') { await page.waitForFunction(() => window.m4Story.state().phase === 'approach', null, {timeout:20000}); await page.waitForTimeout(1500); await record('Team spricht von selbst', Date.now()); continue; }
  if (s.slide === 2 && ['tool','returning'].includes(s.phase)) { await page.waitForFunction(() => window.m4Story.state().phase === 'done', null, {timeout:60000}); await record('Testlauf läuft von selbst', Date.now()); continue; }
  if (s.slide === 2 && ['done','next'].includes(s.phase)) { await page.waitForFunction(() => window.m4Story.state().phase === 'nextdone', null, {timeout:60000}); await record('Zweite Anfrage läuft von selbst', Date.now()); continue; }
  const lbl = (await page.locator('#m4-action').innerText()).trim();
  const wait = s.slide === 2 && s.phase === 'done' ? ph('nextdone') : (s.slide === 1 && s.phase === 'model' ? () => page.waitForTimeout(1500) : null);
  await click('#m4-action', lbl, wait);
}
await page.locator('#m4-impact').scrollIntoViewIfNeeded(); await page.waitForTimeout(600); await record('Nach unten gescrollt (Wirkung)', Date.now());
const md = ['# Drehbuch-Extrakt M4', '', `Klicks gesamt: **${clicks}** · gelesene Wörter (neu sichtbar): **${totalWords}** · Wartezeit auf Animation: **${totalWait.toFixed(1)} s** · Lesezeit bei 200 W/min: **${(totalWords/200*60).toFixed(0)} s**`, '', ...rows.map(r => `## ${r.step}. ${r.label}  \n_Slide ${r.state.slide+1}, Phase ${r.state.phase}, Nachricht ${r.state.mail} · Klick ${r.clicks} · Warten ${r.wait.toFixed(1)} s · ${r.words} neue Wörter_\n\n${r.fresh.map(t => '- ' + t).join('\n') || '- (kein neuer Text)'}\n`)];
await writeFile(outFile, md.join('\n')); console.log('clicks', clicks, 'words', totalWords, 'wait', totalWait.toFixed(1), 'steps', rows.length);
await browser.close();
