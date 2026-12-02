// Verlauf der Persona-Schleife: liest _docs/masterstory/scores.jsonl und zeigt pro Runde
// Median/Minimum je Rubrik-Dimension sowie den Akt-Gate-Status.
// Zeile im JSONL: {"runde":"R5","ziel":"masterstory-experience","persona":"P2","geraet":"desktop",
//   "commit":"abc1234","E1":2,"E2":3,"E3":1,"E4":null,"E5":2,"E6":2,"abbruch":"…","staerkster":"…","schwaechster":"…"}
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const file = resolve(here, '../../_docs/masterstory/scores.jsonl');
if (!existsSync(file)) { console.log('Noch keine Scores:', file); process.exit(0); }

const rows = readFileSync(file, 'utf8').split('\n').filter(l => l.trim()).map((l, i) => {
  try { return JSON.parse(l); } catch { throw new Error(`scores.jsonl Zeile ${i + 1} ist kein JSON`); }
});
const D = ['E1', 'E2', 'E3', 'E4', 'E5', 'E6'];
const median = a => { const s = [...a].sort((x, y) => x - y); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

const runden = [...new Set(rows.map(r => r.runde))];
const gate = r => {
  const ps = rows.filter(x => x.runde === r);
  return ps.length > 0 && ps.every(p => p.E1 >= 2 && p.E2 >= 2 && p.E5 >= 2) && ps.filter(p => p.E1 === 3).length >= 2;
};

console.log(['Runde', 'Ziel', 'Personas', ...D.map(d => `${d} med/min`), 'Gate'].join(' | '));
let streak = 0;
for (const r of runden) {
  const ps = rows.filter(x => x.runde === r);
  const cells = D.map(d => {
    const v = ps.map(p => p[d]).filter(x => typeof x === 'number');
    return v.length ? `${median(v)}/${Math.min(...v)}` : 'OFFEN';
  });
  const g = gate(r); streak = g ? streak + 1 : 0;
  console.log([r, ps[0].ziel, ps.map(p => p.persona).join(','), ...cells, g ? 'erfüllt' : '–'].join(' | '));
}
console.log(streak >= 2 ? '\nAkt-Gate: zwei Runden in Folge erfüllt → menschlicher Kurztest.' : `\nAkt-Gate: ${streak}/2 Runden in Folge erfüllt.`);
