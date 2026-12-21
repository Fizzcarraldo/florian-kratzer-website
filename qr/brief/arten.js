/* Zwei weitere Arten von Demos zur Briefseite. Alles rechnet im Browser, nichts wird gesendet. */
(function (root) {
  'use strict';
  function el(t, x, c) { var e = document.createElement(t); if (x) e.textContent = x; if (c) e.className = c; return e; }
  function schritt(n, x) { var h = el('h2'); h.append(el('b', String(n)), el('span', x)); return h; }
  function knopf(x, f, c) { var b = el('button', x, c); b.type = 'button'; b.onclick = f; return b; }
  function zahl(s) { var m = /\d+(?:\.\d{3})*(?:,\d+)?/.exec(String(s)); return m ? parseFloat(m[0].replace(/\./g, '').replace(',', '.')) : NaN; }

  /* Findet zu einer neuen Anfrage die ähnlichsten früheren Vorgänge.
     merkmale: [{name, muster, form?, gewicht, zahl?}], frueher: [{name, datum, werte:{Merkmal: Wert}, notiz}] */
  function vergleiche(k, text) {
    var e = root.Demo.lies({ felder: k.merkmale, regeln: k.regeln }, text), neu = {};
    e.felder.forEach(function (f) { if (!(f.name in neu)) neu[f.name] = f.wert; });
    var treffer = k.frueher.map(function (a) {
      var gleich = [], anders = [], punkte = 0, moeglich = 0;
      k.merkmale.forEach(function (m) {
        var n = neu[m.name], w = a.werte[m.name]; if (!n || !w) return;
        var nah = m.zahl ? Math.max(0, 1 - Math.abs(Math.log(zahl(n) / zahl(w))) / 2) : 0, eins = m.zahl ? zahl(n) === zahl(w) : n.toLowerCase() === w.toLowerCase();
        moeglich += m.gewicht; punkte += m.gewicht * (eins ? 1 : nah);
        (eins ? gleich : anders).push({ name: m.name, damals: w, jetzt: n });
      });
      return { a: a, gleich: gleich, anders: anders, wert: moeglich ? punkte : 0 };
    }).filter(function (t) { return t.gleich.length; }).sort(function (x, y) { return y.wert - x.wert; }).slice(0, 2);
    return { neu: neu, treffer: treffer, fehlt: k.merkmale.filter(function (m) { return m.pflicht && !neu[m.name]; }).map(function (m) { return m.name; }), stellen: e.stellen, hinweise: e.hinweise, fragen: e.fragen };
  }

  function suche(k, L, zaehl) {
    L.textContent = ''; L.classList.add('nachricht');
    var tisch = el('div', '', 'tisch'), li = el('div'), re = el('div'), nach = el('div'), wenn = el('div'), mehr = el('div'), blatt = el('div', '', 'papier'), spur = el('pre'), ta = el('textarea'), P = el('div', '', 'wahlen'), W = el('div', '', 'wahlen'), aus = el('div'), fehlt = el('div'), einmal = false;
    spur.setAttribute('aria-hidden', 'true'); ta.setAttribute('aria-label', 'Neue Anfrage'); ta.spellcheck = false; ta.maxLength = 3000; ta.id = 'text'; P.id = 'proben'; W.id = 'wahlen'; aus.id = 'treffer'; aus.setAttribute('aria-live', 'polite');
    blatt.append(spur, ta); nach.append(schritt(1, k.wer), blatt); wenn.append(el('p', 'Und wenn …', 'frag'), P); mehr.append(el('p', 'Andere Anfragen', 'frag'), W); li.append(nach, wenn, mehr);
    re.append(aus, fehlt); tisch.append(li, re); L.append(tisch, el('p', k.fuss, 'klein'));
    nach.style.order = 0; wenn.style.order = 1; aus.style.order = 2; fehlt.style.order = 3; mehr.style.order = 4;
    function rechne() {
      var t = ta.value, v = vergleiche(k, t), pos = 0; spur.textContent = '';
      v.stellen.sort(function (a, b) { return a[0] - b[0]; }).forEach(function (s) { if (s[0] < pos) return; spur.append(t.slice(pos, s[0]), el('mark', t.slice(s[0], s[1]))); pos = s[1]; }); spur.append(t.slice(pos) + '\n');
      aus.textContent = ''; aus.append(schritt(2, k.gefunden));
      if (!v.treffer.length) aus.append(el('p', 'Dazu finde ich nichts Ähnliches. Dann rät das Programm nicht, sondern sagt es.', 'antw'));
      v.treffer.forEach(function (x, i) {
        var c = el('article', '', 'fund' + (i ? '' : ' erst')), d = el('details'), s = el('summary', 'Original ansehen'), kopf = el('div', '', 'fk');
        kopf.append(el('b', x.a.name), el('span', x.a.datum)); c.append(kopf);
        if (x.a.loesung) c.append(el('p', x.a.loesung, 'loes'));
        if (x.gleich.length) c.append(el('p', '✓ Gleich: ' + x.gleich.map(function (g) { return g.jetzt.replace(/ /g, '\u00a0'); }).join(', '), 'gl'));
        if (x.anders.length) { var tb = el('table'), r = el('tr'); r.append(el('th', 'Anders'), el('th', 'damals'), el('th', 'jetzt')); tb.append(r); x.anders.forEach(function (g) { var z = el('tr'); z.append(el('td', g.name), el('td', g.damals), el('td', g.jetzt)); tb.append(z); }); c.append(tb); }
        d.append(s, el('p', x.a.notiz)); c.append(d); aus.append(c);
      });
      fehlt.textContent = ''; fehlt.append(schritt(3, k.klaeren || 'Das fehlt noch in der Anfrage')); var u = el('ul', '', 'hinw');
      var offen = k.regeln ? v.hinweise : v.fehlt; if (offen.length) offen.forEach(function (n) { u.append(el('li', n)); }); else u.append(el('li', 'Nichts. Alle wichtigen Angaben sind da.', 'gut'));
      fehlt.append(u); if (k.regeln && v.fragen.length) fehlt.append(el('p', 'Die Rückfrage ist schon formuliert:', 'frag'), el('p', root.Demo.brief(v.fragen, k, []), 'antw')); fehlt.append(el('p', k.mensch, 'klein'));
    }
    function druck(B, i) { [].forEach.call(B.children, function (b, j) { b.setAttribute('aria-pressed', i === j); }); }
    function los() { if (!einmal) { einmal = true; zaehl('beispiel'); } }
    function waehle(i) {
      var b = k.beispiele[i]; ta.value = b.text; druck(W, i); P.textContent = '';
      b.proben.forEach(function (p, j) { P.append(knopf(p.name, function () { var an = this.getAttribute('aria-pressed') !== 'true'; ta.value = an ? b.text.replace(p.suche, function () { return p.ersatz; }) : b.text; druck(P, an ? j : -1); rechne(); los(); })); }); druck(P, -1); rechne();
    }
    k.beispiele.forEach(function (b, i) { W.append(knopf(b.name, function () { waehle(i); los(); })); });
    ta.oninput = function () { druck(P, -1); rechne(); los(); }; waehle(0);
  }

  /* Stellplatz vorab: Ansicht des Kunden, der Disposition und des Fahrers. */
  var BILD = {
    hof: '<svg viewBox="0 0 320 200" role="img" aria-label="Hofeinfahrt zwischen zwei Mauern"><rect width="320" height="200" fill="#cfdbe0"/><path d="M190 40l50-26 60 26v70H190z" fill="#eadcc4"/><path d="M182 44l58-32 66 32" fill="none" stroke="#a3442e" stroke-width="9"/><rect x="212" y="58" width="22" height="24" fill="#6d7f86"/><rect x="256" y="58" width="22" height="24" fill="#6d7f86"/><rect y="106" width="320" height="94" fill="#b9b4a6"/><path d="M118 106h64l46 94H72z" fill="#d6d1c3"/><rect x="0" y="82" width="112" height="60" fill="#b98f6d"/><rect x="190" y="82" width="130" height="60" fill="#b98f6d"/><path d="M0 102h112M0 122h112M190 102h130M190 122h130" stroke="#94694a"/><rect x="104" y="70" width="14" height="78" fill="#8b6a4e"/><rect x="184" y="70" width="14" height="78" fill="#8b6a4e"/></svg>',
    zaun: '<svg viewBox="0 0 320 200" role="img" aria-label="Baustelle mit Bauzaun"><rect width="320" height="200" fill="#cfdbe0"/><rect x="176" y="34" width="120" height="82" fill="#d9d2c2"/><path d="M176 62h120M176 90h120M216 34v82M256 34v82" stroke="#a59c88" stroke-width="4"/><rect y="112" width="320" height="88" fill="#b99f7c"/><path d="M20 200l90-88h60l70 88z" fill="#cbb591"/><g fill="none" stroke="#6b7376" stroke-width="4"><rect x="6" y="84" width="92" height="66"/><rect x="196" y="84" width="92" height="66"/><path d="M6 106h92M6 128h92M28 84v66M52 84v66M76 84v66M196 106h92M196 128h92M220 84v66M244 84v66M266 84v66"/></g></svg>' };
  var KARTE = '<svg viewBox="0 0 320 220" aria-hidden="true"><rect width="320" height="220" fill="#c9d3bb"/><rect y="164" width="320" height="56" fill="#a9a79d"/><path d="M0 192h320" stroke="#fff" stroke-width="3" stroke-dasharray="16 12"/><rect x="40" y="26" width="112" height="76" fill="#dcc7a8" stroke="#8b6a4e" stroke-width="3"/><path d="M40 64h112" stroke="#8b6a4e" stroke-width="2"/><path d="M164 164V26h84v138z" fill="#dedacd"/><g font-family="Source Sans 3,Arial" font-size="15" font-weight="600" fill="#302d27"><text x="78" y="56">Haus</text><text x="186" y="50">Hof</text><text x="262" y="96">Wiese</text><text x="52" y="136">Wiese</text><text x="18" y="184">Straße</text></g></svg>';
  function ort(x, y) { return y > 164 ? 'Straße' : x > 164 && x < 248 && y > 26 ? 'Hof' : x > 40 && x < 152 && y > 26 && y < 102 ? 'Haus' : 'Wiese'; }
  function meter(n) { return n.toFixed(2).replace('.', ',') + ' m'; }
  /* Grenzen stammen aus dem Merkblatt des Betriebs. */
  function pruefe(s, k) {
    var h = [], min = k.breite[s.strasse], o = ort(s.x, s.y);
    if (s.breite < min) h.push(['Einfahrt ' + meter(s.breite) + '. Ihr Merkblatt nennt hier mindestens ' + meter(min) + '.', 'Ihre Einfahrt ist ' + meter(s.breite) + ' breit. Unser Lkw braucht dort mindestens ' + meter(min) + '. Gibt es eine zweite Zufahrt?']);
    if (o === 'Wiese') h.push(['Stellplatz liegt auf der Wiese. Trägt der Boden den Lkw?', 'Der Container soll auf die Wiese. Ist der Boden dort fest genug für einen Lkw, oder geht auch der Hof?']);
    if (o === 'Straße') h.push(['Stellplatz liegt auf der Straße. Dafür braucht es eine Stellgenehmigung.', 'Auf der Straße brauchen wir eine Stellgenehmigung. Haben Sie schon eine, oder sollen wir sie für Sie beantragen?']);
    if (o === 'Haus') h.push(['Die Markierung liegt auf dem Haus. Bitte nachfragen.', 'Ihre Markierung liegt auf dem Haus. Wo genau soll der Container stehen?']);
    return h;
  }
  function stellplatz(k, L, zaehl) {
    L.textContent = '';
    var s = { bild: BILD.hof, x: 205, y: 100, strasse: 'Nebenstraße', breite: 3 }, tisch = el('div', '', 'tisch'), a = el('div'), b = el('div'), einmal = false, url;
    a.id = 'kunde'; b.id = 'dispo'; tisch.append(a, b); L.append(tisch, el('p', k.fuss, 'klein'));
    function los() { if (!einmal) { einmal = true; zaehl('beispiel'); } }
    function bild() { var d = el('div', '', 'foto'); if (typeof s.bild === 'string') d.innerHTML = s.bild; else d.append(s.bild.cloneNode()); return d; }
    function karte(fest) {
      var d = el(fest ? 'div' : 'button', '', 'karte2'); d.innerHTML = KARTE; if (!fest) { d.type = 'button'; d.setAttribute('aria-label', 'Stellplatz auf der Karte antippen'); }
      var p = el('i', '', 'pin'); function setz() { p.style.left = s.x / 3.2 + '%'; p.style.top = s.y / 2.2 + '%'; } setz(); d.append(p);
      if (!fest) { d.onclick = function (e) { if (!e.detail) return; var r = d.getBoundingClientRect(); s.x = (e.clientX - r.left) / r.width * 320; s.y = (e.clientY - r.top) / r.height * 220; setz(); los(); dispo(); };
        d.onkeydown = function (e) { var z = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[e.key]; if (!z) return; e.preventDefault(); s.x = Math.min(315, Math.max(5, s.x + z[0])); s.y = Math.min(215, Math.max(5, s.y + z[1])); setz(); dispo(); }; }
      return d;
    }
    function kunde() {
      a.textContent = ''; var box = el('div', '', 'handy'), f = bild(), w = el('div', '', 'wahlen'), n = document.createElement('input'), lab = el('label', 'Eigenes Foto', 'dat'), g = [];
      function setzB(x) { s.bild = x; var neu = bild(); f.replaceWith(neu); f = neu; los(); dispo(); }
      [['Hofeinfahrt', 'hof'], ['Baustelle', 'zaun']].forEach(function (x, i) { var kn = knopf(x[0], function () { setzB(BILD[x[1]]); g.forEach(function (y) { y.setAttribute('aria-pressed', y === kn); }); }); kn.setAttribute('aria-pressed', !i); g.push(kn); w.append(kn); });
      n.type = 'file'; n.accept = 'image/*'; n.onchange = function () { if (!n.files[0]) return; if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(n.files[0]); var im = new Image(); im.alt = 'Ihr Foto'; im.src = url; setzB(im); g.forEach(function (y) { y.setAttribute('aria-pressed', false); }); }; lab.append(n); w.append(lab);
      var st = el('div', '', 'wahlen'), sk = ['Nebenstraße', 'Hauptstraße'].map(function (x) { var q = knopf(x, function () { s.strasse = x; sk.forEach(function (y) { y.setAttribute('aria-pressed', y === q); }); los(); dispo(); }); q.setAttribute('aria-pressed', x === s.strasse); st.append(q); return q; });
      var r = document.createElement('input'), rl = el('label', '', 'breit'), out = el('b', meter(s.breite)); r.type = 'range'; r.min = 2.4; r.max = 5; r.step = .1; r.value = s.breite; r.id = 'breite'; r.oninput = function () { s.breite = +r.value; out.textContent = meter(s.breite); los(); dispo(); };
      rl.append(document.createTextNode('Wie breit ist die Einfahrt? '), out, r);
      box.append(el('p', 'Wie kommen wir zu Ihnen rein?', 'frag'), f, w, el('p', 'Wo soll der Container stehen? Bitte antippen.', 'frag'), karte(), el('p', 'Einfahrt von einer', 'frag'), st, rl); a.append(schritt(1, 'Das füllt Ihr Kunde am Handy aus'), box);
    }
    function dispo() {
      b.textContent = ''; var h = pruefe(s, k), u = el('ul', '', 'hinw'), w = el('div', '', 'wahlen'), z = el('div'), duo = el('div', '', 'duo'), oben = el('div');
      z.id = 'fahrer'; z.setAttribute('aria-live', 'polite'); duo.append(bild(), karte(true)); (h.length ? h : [['Nichts Auffälliges. Bitte noch kurz auf das Bild schauen.']]).forEach(function (x) { u.append(el('li', x[0], h.length ? '' : 'gut')); });
      function zeig(was) {
        z.textContent = ''; los();
        if (was === 'frage') z.append(schritt(3, 'Das geht an den Kunden'), el('p', 'Guten Tag,\n\nvielen Dank für die Bilder. ' + (h.length ? h.map(function (x) { return x[1]; }).join('\n\n') : 'Eine Frage haben wir noch: Ist die Einfahrt am Liefertag frei?') + '\n\nViele Grüße\nIhre Disposition', 'antw'));
        else { var d = duo.cloneNode(true), dl = el('dl'); [['Stellplatz', ort(s.x, s.y)], ['Einfahrt', meter(s.breite) + ', ' + s.strasse], ['Vor Ort', 'Polier, Beispiel Bau']].concat(h.length ? [['Achtung', h.map(function (x) { return x[0]; }).join(' ')]] : []).forEach(function (x) { dl.append(el('dt', x[0]), el('dd', x[1])); }); z.append(schritt(3, 'Das bekommt der Fahrer aufs Handy'), d, dl); }
        z.classList.remove('da'); void z.offsetWidth; z.classList.add('da');
      }
      w.append(knopf('Nachfragen', function () { zeig('frage'); }), knopf('Freigeben', function () { zeig('ja'); })); oben.append(schritt(2, 'Das sieht Ihre Disposition'), duo, u, el('p', 'Ihre Leute entscheiden:', 'frag'), w); b.append(oben, z);
    }
    kunde(); dispo();
  }
  var api = { suche: suche, stellplatz: stellplatz, vergleiche: vergleiche, pruefe: pruefe };
  if (typeof module !== 'undefined') module.exports = api; else root.Arten = api;
})(typeof window === 'undefined' ? globalThis : window);
