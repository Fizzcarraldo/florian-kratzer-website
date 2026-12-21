/* Kleine Auftragsvorbereitung im Browser. Liest Text nach Mustern, prüft Regeln, formuliert Rückfragen. Sendet nichts. */
(function (root) {
  'use strict';
  function zahl(s) { var m = /-?\d{1,3}(?:\.\d{3})+(?:,\d+)?|-?\d+(?:,\d+)?/.exec(String(s)); return m ? parseFloat(m[0].replace(/\./g, '').replace(',', '.')) : NaN; }
  /* konfig: {felder:[{name, muster, form?, alle?, frage?, still?}], regeln:[{wenn:[[feld, op, wert]], sage, frage?}]}
     Ergebnis: {felder:[{name, wert}], stellen:[[von, bis]], hinweise:[], fragen:[]} */
  function lies(k, text) {
    var gefunden = {}, felder = [], stellen = [], hinweise = [], fragen = [];
    k.felder.forEach(function (f) {
      var re = new RegExp(f.muster, 'gim'), m, treffer = [];
      while ((m = re.exec(text)) && treffer.length < 20) {
        if (!m[0]) { re.lastIndex++; continue; }
        var roh = m[1] === undefined ? m[0] : m[1];
        treffer.push((f.form || '$1').replace(/\$(\d)/g, function (_, n) { return m[n] === undefined ? (n === '1' && !f.form ? m[0] : '') : m[n].trim(); }).replace(/\s+/g, ' ').trim());
        // Eine leere Vorgabe wie „Farbe: ____“ zählt als fehlend.
        if (/^[\s_.…-]*$/.test(roh)) { treffer.pop(); continue; }
        var von = m.index + (m[0].indexOf(roh) > 0 ? m[0].indexOf(roh) : 0);
        stellen.push([f.form ? m.index : von, m.index + m[0].length]);
        if (!f.alle) break;
      }
      gefunden[f.name] = treffer;
      if (!treffer.length && f.frage) { fragen.push(f.frage); hinweise.push(f.name + ' fehlt.'); }
      if (!f.still) treffer.forEach(function (t, i) { felder.push({ name: f.alle && treffer.length > 1 ? f.name + ' ' + (i + 1) : f.name, wert: t }); });
    });
    (k.regeln || []).forEach(function (r) {
      var ok = r.wenn.every(function (b) {
        var w = gefunden[b[0]] || [], soll = typeof b[2] === 'string' && b[2][0] === '@' ? (gefunden[b[2].slice(1)] || [])[0] : b[2];
        var summe = w.reduce(function (s, x) { return s + (zahl(x) || 0); }, 0);
        switch (b[1]) {
          case 'fehlt': return !w.length;
          case 'da': return !!w.length;
          case '>': return w.length && summe > zahl(soll);
          case '<': return w.length && summe < zahl(soll);
          case 'enthält': return w.some(function (x) { return x.toLowerCase().indexOf(String(soll).toLowerCase()) >= 0; });
          case 'ohne': return w.length && !w.some(function (x) { return x.toLowerCase().indexOf(String(soll).toLowerCase()) >= 0; });
          default: throw new Error('Unbekannte Prüfung ' + b[1]);
        }
      });
      if (ok) { if (r.sage) hinweise.push(r.sage); if (r.frage) fragen.push(r.frage); }
    });
    return { felder: felder, stellen: stellen, hinweise: hinweise, fragen: fragen };
  }
  /* Mit k.antwort {start, gruss} sind die Fragen fertige Sätze: Die Antwort spricht den Absender an und liest sich wie geschrieben. */
  function brief(fragen, k, felder) {
    if (fragen.length && k && k.antwort) {
      var n = (felder || []).filter(function (f) { return f.name === 'Name'; })[0];
      return (n ? 'Hallo ' + n.wert : 'Guten Tag') + ',\n\n' + [k.antwort.start + ' ' + fragen[0]].concat(fragen.slice(1)).join('\n\n') + '\n\n' + k.antwort.gruss;
    }
    return fragen.length ? 'Guten Tag,\n\nvielen Dank für Ihre Nachricht. Damit wir gleich loslegen können, noch kurz:\n\n' + fragen.map(function (f) { return '• ' + f; }).join('\n') + '\n\nFreundliche Grüße' : '';
  }
  var api = { lies: lies, brief: brief };
  if (typeof module !== 'undefined') module.exports = api; else root.Demo = api;
})(this);
