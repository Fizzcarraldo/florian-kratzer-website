/* Ablauf der Demos zur Briefseite: drei kurze Bildschirme, je ein klarer nächster Schritt.
   Alles rechnet im Browser, nichts wird gesendet. */
(function (root) {
  'use strict';
  function el(t, x, c) { var e = document.createElement(t); if (x) e.textContent = x; if (c) e.className = c; return e; }
  function knopf(x, f, c) { var b = el('button', x, c); b.type = 'button'; b.onclick = f; return b; }
  function zahl(s) { var m = /\d+(?:\.\d{3})*(?:,\d+)?/.exec(String(s)); return m ? parseFloat(m[0].replace(/\./g, '').replace(',', '.')) : NaN; }
  /* Zahl mit Längeneinheit in Millimetern, damit 1,01 m und 1010 mm zusammenfinden. */
  function mass(s) { var u = /\d\s*(cm|m)(?![\wäöüß²³])/.exec(String(s)); return Math.round(zahl(s) * (u ? u[1] === 'cm' ? 10 : 1000 : 1) * 1e4) / 1e4; }
  function fest(s) { return s.replace(/ /g, '\u00a0'); }
  function druck(B, i) { [].forEach.call(B.children, function (b, j) { b.setAttribute('aria-pressed', i === j); }); }
  var ruhig = root.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* Rahmen: Leiste oben zeigt, wo man ist. Die Zurück-Taste des Handys geht einen Schritt zurück. */
  function rahmen(L, namen, seiten, zaehl) {
    var leiste = el('ol', '', 'leiste'), platz = el('div', '', 'platz'), jetzt = 1, weit = 1, gez = {};
    leiste.setAttribute('aria-label', 'Schritte');
    namen.forEach(function (n, i) { var li = el('li'), b = knopf('', function () { geh(i + 1); }); b.append(el('b', String(i + 1)), el('span', n)); li.append(b); leiste.append(li); });
    L.textContent = ''; L.append(leiste, platz);
    function einmal(n) { if (!gez[n]) { gez[n] = 1; zaehl(n); } }
    function zeig(n, still) {
      jetzt = n; weit = Math.max(weit, n); platz.textContent = ''; platz.className = 'platz s' + n;
      seiten[n - 1](platz, api);
      [].forEach.call(leiste.querySelectorAll('button'), function (b, i) { b.disabled = i + 1 > weit; if (i + 1 === n) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      if (n > 1) einmal('beispiel'); if (n === 3) einmal('ende');
      if (!still) oben();
    }
    function oben() {
      scrollTo({ top: L.getBoundingClientRect().top + scrollY, behavior: 'instant' });
      var h = platz.querySelector('h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
    }
    function geh(n) { if (n === jetzt) return; history.pushState({ schritt: n, teil: n === 1 && api.stand ? api.stand() : 0 }, ''); zeig(n); }
    addEventListener('popstate', function (e) { var st = e.state || {}, n = st.schritt || 1; if (api.teil && n === 1) api.teil(st.teil || 0); if (n !== jetzt || api.teil) zeig(n); });
    var api = { geh: geh, neu: function () { weit = 1; if (jetzt === 1) zeig(1); else geh(1); }, oben: oben };
    zeig(1, true);
  }

  function schluss(k, r, nochmal) {
    var d = el('div', '', 'schluss'); d.append(el('h3', 'Das war erfunden. Wie sähe es mit Ihrem eigenen Beispiel aus?'), el('p', 'Einmalig kostenlos, ohne Termin. Nach zwei Werktagen sehen Sie das Ergebnis.'));
    d.append(knopf('Ja, eigenes Beispiel schicken', function () { document.getElementById('termin').scrollIntoView({ behavior: ruhig ? 'instant' : 'smooth' }); }), knopf(nochmal, function () { r.neu(); }, 'leise'));
    return d;
  }

  /* Findet zu einer neuen Anfrage die ähnlichsten früheren Vorgänge.
     merkmale: [{name, muster, form?, gewicht, zahl?}], frueher: [{name, datum, loesung?, werte:{Merkmal: Wert}, notiz}] */
  /* Verschiedene Namen für dasselbe, etwa V2A und 1.4301 */
  function einerlei(k, a, b) {
    a = a.toLowerCase(); b = b.toLowerCase();
    return a === b || (k.gleiche || []).some(function (g) { g = g.map(function (x) { return x.toLowerCase(); }); return g.indexOf(a) >= 0 && g.indexOf(b) >= 0; });
  }
  function vergleiche(k, felder) {
    var neu = {}; felder.forEach(function (f) { if (!(f.name in neu)) neu[f.name] = f.wert; });
    return (k.frueher || []).map(function (a) {
      var gleich = [], anders = [], punkte = 0, moeglich = 0, verglichen = 0, enge = 0;
      (k.merkmale || k.felder).forEach(function (m) {
        var n = neu[m.name], w = a.werte[m.name]; if (!m.gewicht || !n && !w) return;
        if (!n || !w) { anders.push({ name: m.name, damals: w || 'nicht notiert', jetzt: n || 'nicht genannt', achtung: '' }); return; }
        var nah = m.zahl ? Math.max(0, 1 - Math.abs(Math.log(mass(n) / mass(w)))) : 0, eins = m.zahl ? mass(n) === mass(w) : einerlei(k, n, w);
        moeglich += m.gewicht; punkte += m.gewicht * (eins ? 1 : nah); verglichen++; if (eins || nah >= .8) enge++;
        (eins ? gleich : anders).push({ name: m.name, damals: w, jetzt: n, nah: !eins && nah >= .85, achtung: m.warnung && !eins && (!m.zahl || mass(n) > mass(w) * 1.15) ? m.warnung.replace('{damals}', w) : '' });
      });
      return { a: a, gleich: gleich, anders: anders, wert: moeglich && enge * 2 >= verglichen ? punkte / moeglich : 0 };
    }).filter(function (t) { return t.gleich.length && t.wert >= .5; }).sort(function (x, y) { return y.wert - x.wert; }).slice(0, 3);
  }

  /* Zeilen der Mail, in denen das Programm nichts erkannt hat. Anrede, Gruß und Namen am Ende zählen nicht. */
  function rest(t, stellen, teile) {
    var pos = 0, aus = [], ende = false;
    t.split('\n').forEach(function (z) {
      var a = pos, b = pos + z.length; pos = b + 1;
      if (/^\s*(viele|freundliche|beste|liebe|schöne|mit)\s+(freundlichen\s+)?gr(ü|ue)(ß|ss)|^\s*(gru(ß|ss)|grüße|lg|mfg)(?![a-zäöü])/i.test(z)) ende = true;
      if (ende || !z.trim() || /^\s*(guten|hallo|sehr geehrte|moin|servus|grüß|liebe[rs]?\s)/i.test(z)) return;
      (teile ? z.split(/([,;]\s+)/) : [z]).forEach(function (x) {
          var c = a; a += x.length; var y = x.trim().replace(/[.,:;]+$/, '');
          if (y.length > 2 && !/^(bitte( um)?( ein)? angebot|bitte|danke\w*|vielen dank)$/i.test(y) && !stellen.some(function (s) { return s[0] < c + x.length && s[1] > c; })) aus.push(y);
        });
    });
    return aus;
  }
  function offenbar(p, R, wort) { p.textContent = R.length ? wort + ', bitte selbst lesen: ' + R.slice(0, 6).map(function (x) { return '„' + x + '“'; }).join(', ') + (R.length > 6 ? ' und mehr' : '') : ''; p.hidden = !R.length; }

  /* Technische Zeichnung als Bild über dem Schriftfeld. Schraffur und Mittellinien wie auf echten Blättern. */
  var TEIL = {
    platte: '<path d="M40 34h180v74H40z"/><path d="M56 48h44v46H56zM110 48h44v46h-44zM164 48h40v46h-40z" class="d"/><circle cx="47" cy="41" r="2.4"/><circle cx="47" cy="101" r="2.4"/><circle cx="105" cy="41" r="2.4"/><circle cx="105" cy="101" r="2.4"/><circle cx="159" cy="41" r="2.4"/><circle cx="159" cy="101" r="2.4"/><circle cx="213" cy="41" r="2.4"/><circle cx="213" cy="101" r="2.4"/><path d="M40 128h180v12H40z"/><path d="M56 128v7h44v-7M110 128v7h44v-7M164 128v7h40v-7" class="d"/><g class="m"><path d="M40 22h180M40 18v12M220 18v12"/><path d="M240 34v74M234 34h12M234 108h12"/></g>',
    block: '<path d="M60 40h120v76H60z"/><path d="M86 58h68v40H86z" class="d"/><circle cx="72" cy="52" r="4"/><circle cx="168" cy="52" r="4"/><circle cx="72" cy="104" r="4"/><circle cx="168" cy="104" r="4"/><path d="M206 40h40v76h-40z"/><path d="M206 58h22v40h-22" class="v"/><g class="m"><path d="M60 26h120M60 22v12M180 22v12"/><path d="M52 78h136M120 34v90" class="c"/></g>',
    winkel: '<path d="M60 30h14v78h100v14H60z"/><path d="M196 44h50v78h-50z"/><circle cx="212" cy="64" r="4"/><circle cx="230" cy="64" r="4"/><path d="M196 108h50" class="v"/><g class="m"><path d="M48 30v92M42 30h12M42 122h12"/><path d="M60 136h114M60 130v12M174 130v12"/></g>',
    drehteil: '<path d="M44 58h40v-14h70v14h46v40h-46v14H84V98H44z"/><path d="M84 44v68M154 44v68"/><circle cx="240" cy="78" r="26"/><circle cx="240" cy="78" r="12"/><g class="m"><path d="M34 78h176M206 78h68M240 44v68" class="c"/><path d="M44 130h156M44 124v12M200 124v12"/></g>'
  };
  function zeichnung(art) {
    var d = el('div', '', 'zeichnung');
    if (TEIL[art]) d.innerHTML = '<svg viewBox="0 0 280 150" role="img" aria-label="Schematische technische Zeichnung">' + TEIL[art] + '</svg>';
    d.append(el('span', 'Zeichnung als PDF, schematisch')); return d;
  }

  /* Ein Zettel, in den man tippen kann. Gelesene Stellen werden nacheinander angestrichen. */
  function zettel(vordruck, name) {
    var blatt = el('div', '', 'papier' + (vordruck ? ' vordruck' : '')), spur = el('pre'), ta = el('textarea');
    spur.setAttribute('aria-hidden', 'true'); ta.id = 'text'; ta.setAttribute('aria-label', name); ta.spellcheck = false; ta.maxLength = 3000; blatt.append(spur, ta);
    return { blatt: blatt, ta: ta, male: function (text, stellen) {
      var pos = 0, n = 0; spur.textContent = '';
      stellen.sort(function (a, b) { return a[0] - b[0]; }).forEach(function (s) { if (s[0] < pos) return; var m = el('mark', text.slice(s[0], s[1])); m.style.setProperty('--i', n++); spur.append(text.slice(pos, s[0]), m); pos = s[1]; });
      spur.append(text.slice(pos) + '\n'); return n;
    } };
  }

  /* Anfrage → Prüfung → Antwort */
  function gespraech(k, L, zaehl, start) {
    var nr = k.beispiele[start] ? start : 0, text = k.beispiele[nr].text, probe = [], felder = k.felder || k.merkmale;
    function lies() { var e = root.Demo.lies({ felder: felder, regeln: k.regeln }, text); e.treffer = vergleiche(k, e.felder); return e; }
    function waehle(i) { nr = i; text = k.beispiele[i].text; probe = []; }
    function mit(b) { return b.proben.reduce(function (t, p, j) { return probe[j] ? t.replace(p.suche, function () { return p.ersatz; }) : t; }, b.text); }

    function eins(P, r) {
      var W = el('div', '', 'wahlen'), los, h = el('h2', k.wer || 'Das schickt Ihr Kunde'), Z = zettel(k.vordruck, 'Text der Anfrage, änderbar'), ta = Z.ta, blatt = el('div'), bild = el('div'); blatt.append(bild, Z.blatt);
      function male2() { var b = k.beispiele[nr].bild; bild.textContent = ''; Z.blatt.classList.toggle('feld', !!b); if (b) bild.append(zeichnung(b)); }
      function male(an) { return Z.male(text, an ? lies().stellen : []); }
      ta.value = text; male(false); male2(); ta.oninput = function () { text = ta.value; probe = []; male(false); los.disabled = !text.trim(); los.textContent = text.trim() ? los.sagt : 'Bitte erst etwas eingeben'; };
      los = knopf(k.knopf || 'Jetzt prüfen lassen', function () { var n = male(true); los.disabled = true; setTimeout(function () { r.geh(2); }, ruhig ? 0 : Math.min(1500, 500 + n * 130)); }, 'haupt'); los.sagt = los.textContent; los.id = 'los'; los.disabled = !text.trim();
      W.id = 'wahlen'; k.beispiele.forEach(function (b, i) { W.append(knopf(b.name, function () { waehle(i); ta.value = text; male(false); male2(); los.disabled = false; los.textContent = los.sagt; druck(W, i); if (blatt.getBoundingClientRect().top < 56) r.oben(); })); }); druck(W, nr);
      P.append(h, blatt, los, el('p', 'Oder ein anderes Beispiel:', 'frag'), W, el('p', 'Sie können den Text auch antippen und ändern. Die Demo versteht einfache Formulierungen. Alles bleibt in Ihrem Browser.', 'klein'));
    }

    function zwei(P, r) {
      var vor = null, h = el(k.frueher ? 'h3' : 'h2'), T = el('p', '', 'erkannt'), U = el('ul', '', 'hinw'), W = el('div', '', 'wahlen'), li = el('div'), re = el('div', '', 'funde'), weiter, tisch = el('div', '', 'tisch'), nicht = el('p', '', 'klein');
      U.id = 'hinw'; U.setAttribute('aria-live', 'polite'); W.id = 'proben'; re.id = 'treffer';
      function rechne() {
        var e = lies(), offen = e.hinweise, war = vor ? vor.hinweise : offen, fremd = k.fremd && new RegExp(k.fremd.muster, 'i').test(text), leer = fremd || !e.felder.length;
        if (eigen) offen = offen.map(function (x) { return x.replace(/ fehlt\.$/, ' nicht gefunden.'); });
        if (!vor) war = offen;
        h.textContent = fremd ? 'Dafür ist diese Demo nicht gebaut' : leer ? 'Dazu erkennt das Programm noch nichts' : !offen.length ? (k.klar || 'Keine Lücke gefunden') : (offen.length === 1 ? 'Ein Punkt ist' : offen.length + ' Punkte sind') + ' zu klären';
        T.textContent = ''; T.append(el('span', 'Erkannt: ')); var alt = vor ? vor.felder.map(function (f) { return f.name + f.wert; }) : null;
        e.felder.forEach(function (f) { var t = el('i', fest(f.wert)); t.title = f.name; if (alt && alt.indexOf(f.name + f.wert) < 0) t.className = 'frisch'; T.append(t, ' '); }); T.hidden = leer;
        U.textContent = '';
        if (leer) U.append(el('li', fremd ? k.fremd.sage : 'Gehen Sie zurück und wählen Sie ein Beispiel. Das Programm rät nicht, es sagt, wenn es nichts findet.'));
        else {
          war.filter(function (x) { return offen.indexOf(x) < 0; }).forEach(function (x) { var l = el('li', '', 'gut frisch'); l.append(el('b', 'entfällt'), el('s', x)); U.append(l); });
          offen.forEach(function (x) { var n = war.indexOf(x) < 0, l = el('li', '', n ? 'frisch' : ''); if (n) l.append(el('b', 'neu')); l.append(x); U.append(l); });
          if (!offen.length) U.append(el('li', k.fertig || 'Die wichtigsten Angaben sind da. Ihr Team schaut noch einmal drüber.', 'gut'));
        }
        offenbar(nicht, !k.frueher || leer ? [] : rest(text, e.stellen, true), 'Nicht ausgewertet');
        if (k.frueher) { funde(e.treffer, vor && vor.treffer); re.hidden = leer; }
        weiter.textContent = e.fragen.length ? (k.weiter || 'Fertige Rückfrage ansehen') : 'Weiter'; weiter.hidden = leer; return e;
      }
      function gedrueckt() { [].forEach.call(W.children, function (b, j) { b.setAttribute('aria-pressed', !!probe[j]); }); }
      function funde(F, alt) {
        re.textContent = ''; re.append(el('h2', F.length ? k.gefunden : 'Nichts Ähnliches gefunden'));
        if (!F.length) re.append(el('p', 'Das Programm rät nicht, sondern sagt es.'));
        F.forEach(function (x, i) {
          var c = el(i ? 'details' : 'article', '', 'fund' + (i ? '' : ' erst')), kopf = el(i ? 'summary' : 'div', '', 'fk'), auf = el('details', '', 'orig');
          kopf.append(el('b', (i ? 'Auch ähnlich: ' : '') + x.a.name), el('span', x.a.datum)); if (!i && alt && alt[0] && alt[0].a !== x.a) { c.className += ' frisch'; } c.append(kopf);
          if (x.a.nummer) c.append(el('p', x.a.nummer, 'num')); if (x.a.loesung) { var lo = el('p', x.a.loesung, 'loes'); if (x.a.notiz) lo.append(el('span', x.a.notiz)); c.append(lo); }
          c.append(el('p', '✓ Gleich: ' + x.gleich.map(function (g) { return fest(g.jetzt); }).join(', '), 'gl'));
          var nahe = x.anders.filter(function (g) { return g.nah; }), rest = x.anders.filter(function (g) { return !g.nah; });
          [['Ähnlich', nahe], ['Anders', rest]].forEach(function (T) { if (!T[1].length) return; var tb = el('table', '', T[0] === 'Ähnlich' ? 'nah' : ''), z = el('tr'); z.append(el('th', T[0]), el('th', 'damals'), el('th', 'jetzt')); tb.append(z); T[1].forEach(function (g) { var y = el('tr'); y.append(el('td', g.name), el('td', g.damals), el('td', g.jetzt)); tb.append(y); }); c.append(tb); });
          x.anders.forEach(function (g) { if (g.achtung) c.append(el('p', g.achtung, 'acht')); });
          if (!i && !x.a.loesung) { auf.append(el('summary', 'Alten Vorgang öffnen'), el('p', x.a.notiz)); c.append(auf); } re.append(c);
        });
      }
      weiter = knopf('', function () { r.geh(3); }, 'haupt'); weiter.id = 'weiter';
      var b = k.beispiele[nr], passt = b.proben && text === b.text || probe.some(Boolean), eigen = !passt;
      if (probe.some(Boolean)) { var ist = text; text = b.text; vor = lies(); text = ist; }
      (passt ? b.proben : []).forEach(function (p, j) { W.append(knopf('… ' + p.name, function () {
        text = b.text; vor = lies(); probe[j] = !probe[j]; if (!probe.some(Boolean)) vor = null; text = mit(b);
        gedrueckt(); rechne(); var o = (re.querySelector('.fund.frisch') || h).getBoundingClientRect().top; if (o < 56 || k.frueher && o > innerHeight - 220) scrollBy({ top: o - 72, behavior: ruhig ? 'instant' : 'smooth' }); })); }); gedrueckt();
      li.append(h); if (eigen) li.append(el('p', 'Ihr eigener Text: Die kleine Demo kennt nur wenige Formulierungen und übersieht manches. Schicken Sie ihn mir, dann spiele ich ihn von Hand durch.', 'eigen')); li.append(T, U, nicht); if (W.children.length) li.append(el('p', 'Tippen Sie an: Was wäre, wenn …', 'frag'), W);
      if (k.frueher) { tisch.append(re, li); P.append(tisch); } else P.append(li);
      P.append(weiter); if (k.mensch) P.append(el('p', k.mensch, 'klein')); rechne();
    }

    function drei(P, r) {
      var e = lies(), t = root.Demo.brief(e.fragen, k, e.felder), a = nr + 1 < k.beispiele.length ? nr + 1 : 0;
      P.append(el('h2', t ? 'Die Rückfrage ist schon geschrieben' : e.hinweise.length ? 'Keine Rückfrage, aber etwas für Ihr Team' : 'Keine Rückfrage nötig'));
      var p = el('p', t || (e.hinweise.length ? e.hinweise.join('\n\n') : k.fertig || 'Die wichtigsten Angaben sind da. Ihr Team schaut noch einmal drüber.'), 'antw'); p.id = 'antw'; P.append(p);
      if (t) P.append(el('p', 'Ihr Team liest sie und schickt sie ab. Von allein geht nichts raus.', 'klein'));
      P.append(schluss(k, { neu: function () { waehle(a); r.neu(); } }, 'Noch ein Beispiel: ' + k.beispiele[a].name));
      P.append(el('p', k.fuss || 'Die Daten sind erfunden und die Regeln einfach. Wie zuverlässig das in Ihrem Alltag wäre, zeigt die Demo noch nicht.', 'klein'));
    }
    rahmen(L, k.schritte || ['Anfrage', 'Prüfung', 'Antwort'], [eins, zwei, drei], zaehl);
  }

  /* Stellplatz vorab: nacheinander Kunde, Disposition und Fahrer sein. */
  var BILD = {
    hof: '<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Hofeinfahrt zwischen zwei Mauern"><rect width="320" height="200" fill="#cfdbe0"/><path d="M190 40l50-26 60 26v70H190z" fill="#eadcc4"/><path d="M182 44l58-32 66 32" fill="none" stroke="#a3442e" stroke-width="9"/><rect x="212" y="58" width="22" height="24" fill="#6d7f86"/><rect x="256" y="58" width="22" height="24" fill="#6d7f86"/><rect y="106" width="320" height="94" fill="#b9b4a6"/><path d="M118 106h64l46 94H72z" fill="#d6d1c3"/><rect x="0" y="82" width="112" height="60" fill="#b98f6d"/><rect x="190" y="82" width="130" height="60" fill="#b98f6d"/><path d="M0 102h112M0 122h112M190 102h130M190 122h130" stroke="#94694a"/><rect x="104" y="70" width="14" height="78" fill="#8b6a4e"/><rect x="184" y="70" width="14" height="78" fill="#8b6a4e"/></svg>',
    zaun: '<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Baustelle mit Bauzaun"><rect width="320" height="200" fill="#cfdbe0"/><rect x="176" y="34" width="120" height="82" fill="#d9d2c2"/><path d="M176 62h120M176 90h120M216 34v82M256 34v82" stroke="#a59c88" stroke-width="4"/><rect y="112" width="320" height="88" fill="#b99f7c"/><path d="M20 200l90-88h60l70 88z" fill="#cbb591"/><g fill="none" stroke="#6b7376" stroke-width="4"><rect x="6" y="84" width="92" height="66"/><rect x="196" y="84" width="92" height="66"/><path d="M6 106h92M6 128h92M28 84v66M52 84v66M76 84v66M196 106h92M196 128h92M220 84v66M244 84v66M266 84v66"/></g></svg>' };
  var KARTE = '<svg viewBox="0 0 320 220" aria-hidden="true"><rect width="320" height="220" fill="#c9d3bb"/><rect y="164" width="320" height="56" fill="#a9a79d"/><path d="M0 192h320" stroke="#fff" stroke-width="3" stroke-dasharray="16 12"/><rect x="40" y="26" width="112" height="76" fill="#dcc7a8" stroke="#8b6a4e" stroke-width="3"/><path d="M40 64h112" stroke="#8b6a4e" stroke-width="2"/><path d="M164 164V26h84v138z" fill="#dedacd"/><g font-family="Source Sans 3,Arial" font-size="15" font-weight="600" fill="#302d27"><text x="78" y="56">Haus</text><text x="186" y="50">Hof</text><text x="262" y="96">Wiese</text><text x="52" y="136">Wiese</text><text x="18" y="184">Straße</text></g></svg>';
  function ort(x, y) { return y > 164 ? 'Straße' : x > 152 && x < 254 && y > 26 ? 'Hof' : x > 40 && x < 152 && y > 26 && y < 102 ? 'Haus' : 'Wiese'; }
  function meter(n) { return n.toFixed(2).replace('.', ',') + ' m'; }
  /* Grenzen stammen aus dem Merkblatt des Betriebs. */
  function pruefe(s, k) {
    var h = [], min = k.breite[s.strasse], o = ort(s.x, s.y);
    if (s.breite < min && o !== 'Straße') h.push(['Einfahrt ' + meter(s.breite) + '. Ihr Merkblatt nennt hier mindestens ' + meter(min) + '.', 'Ihre Einfahrt ist ' + meter(s.breite) + ' breit. Unser Lkw braucht dort mindestens ' + meter(min) + '. Gibt es eine zweite Zufahrt?']);
    if (o === 'Wiese') h.push(['Der Container soll auf die Wiese. Trägt der Boden den Lkw?', 'Der Container soll auf die Wiese. Ist der Boden dort fest genug für einen Lkw, oder geht auch der Hof?']);
    if (o === 'Straße') h.push(['Der Container soll auf die Straße. Dafür braucht es eine Stellgenehmigung.', 'Auf der Straße brauchen wir eine Stellgenehmigung. Haben Sie schon eine, oder sollen wir sie für Sie beantragen?']);
    if (o === 'Haus') h.push(['Die Markierung liegt auf dem Haus. Bitte nachfragen.', 'Ihre Markierung liegt auf dem Haus. Wo genau soll der Container stehen?']);
    return h;
  }
  function stellplatz(k, L, zaehl) {
    var s = { bild: 'hof', strasse: 'Nebenstraße', breite: 3 }, teil = 0, was = '', url;
    function bild() { var d = el('div', '', 'foto'); if (typeof s.bild === 'string') d.innerHTML = BILD[s.bild]; else d.append(s.bild.cloneNode()); return d; }
    function karte(fertig, danach) {
      var d = el(fertig ? 'div' : 'button', '', 'karte2'), p = el('i', '', 'pin'); d.innerHTML = KARTE; d.append(p);
      function setz() { p.hidden = s.x === undefined; p.style.left = s.x / 3.2 + '%'; p.style.top = s.y / 2.2 + '%'; } setz(); if (fertig) return d;
      d.type = 'button'; d.setAttribute('aria-label', 'Karte. Stellplatz antippen oder mit den Pfeiltasten setzen.');
      d.onclick = function (e) { if (!e.detail) return; var r = d.getBoundingClientRect(); s.x = (e.clientX - r.left) / r.width * 320; s.y = (e.clientY - r.top) / r.height * 220; setz(); danach(); };
      d.onkeydown = function (e) { var z = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[e.key]; if (!z) return; e.preventDefault(); s.x = Math.min(315, Math.max(5, (s.x === undefined ? 206 : s.x) + z[0])); s.y = Math.min(215, Math.max(5, (s.y === undefined ? 95 : s.y) + z[1])); setz(); danach(); };
      return d;
    }
    function eins(P, r) {
      var H = el('div', '', 'handy'), w = el('div', '', 'wahlen'); P.append(el('h2', 'Sie sind jetzt Ihr Kunde und bestellen einen Container'), el('p', 'Größe, Abfall und Tag sind schon gewählt. Jetzt geht es um den Stellplatz.', 'vor'), H);
      r.teil = function (n) { teil = n; }; r.stand = function () { return teil; };
      function teile(n) { teil = n; history.pushState({ schritt: 1, teil: n }, ''); P.textContent = ''; eins(P, r); r.oben(); }
      H.append(el('p', 'Frage ' + (teil + 1) + ' von 3', 'eb'));
      if (teil === 0) {
        var f = bild(), n = document.createElement('input'), lab = el('label', 'Eigenes Foto', 'dat');
        H.append(el('h3', 'Bitte fotografieren Sie die Einfahrt.'), f);
        function setzB(x) { s.bild = x; var neu = bild(); f.replaceWith(neu); f = neu; }
        [['Einfahrt', 'hof'], ['Baustelle', 'zaun']].forEach(function (x, i) { w.append(knopf(x[0], function () { setzB(x[1]); druck(w, i); })); }); druck(w, s.bild === 'hof' ? 0 : s.bild === 'zaun' ? 1 : -1);
        n.type = 'file'; n.accept = 'image/*'; n.onchange = function () { if (!n.files[0]) return; if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(n.files[0]); var im = new Image(); im.alt = 'Ihr Foto'; im.src = url; setzB(im); druck(w, -1); };
        lab.append(n); w.append(lab); H.append(w, knopf('Weiter', function () { teile(1); }, 'haupt'));
      } else if (teil === 1) {
        var wt = knopf('Weiter', function () { teile(2); }, 'haupt'), sagt = el('p', '', 'sagt'); sagt.setAttribute('aria-live', 'polite');
        function da() { wt.hidden = s.x === undefined; sagt.textContent = s.x === undefined ? 'Tippen Sie auf die Karte.' : 'Gewählt: ' + { Hof: 'im Hof', Wiese: 'auf der Wiese', 'Straße': 'auf der Straße', Haus: 'am Haus' }[ort(s.x, s.y)]; }
        H.append(el('h3', 'Wo soll der Container stehen?'), karte(false, da), sagt, wt); da();
      } else {
        var x = document.createElement('input'), out = el('b', meter(s.breite)), rl = el('label', 'Breite der Einfahrt: ', 'breit');
        ['Nebenstraße', 'Hauptstraße'].forEach(function (t, i) { w.append(knopf(t, function () { s.strasse = t; druck(w, i); })); }); druck(w, s.strasse === 'Nebenstraße' ? 0 : 1);
        x.type = 'range'; x.min = 2.4; x.max = 5; x.step = .1; x.value = s.breite; x.id = 'breite'; x.oninput = function () { s.breite = +x.value; out.textContent = meter(s.breite); }; rl.append(out, x);
        H.append(el('h3', 'Wie kommt der Lkw zu Ihnen?'), el('p', 'Einfahrt von einer', 'frag'), w, rl, knopf('Abschicken', function () { r.geh(2); }, 'haupt'));
      }
      if (teil) H.append(knopf('Zurück', function () { teile(teil - 1); }, 'leise'));
    }
    function zwei(P, r) {
      var h = pruefe(s, k), u = el('ul', '', 'hinw'), d = el('div', '', 'duo'), w = el('div', '', 'zweier'); u.id = 'hinw'; d.append(bild(), karte(true));
      (h.length ? h : [['Nichts Auffälliges. Bitte noch kurz auf das Foto schauen.']]).forEach(function (x) { u.append(el('li', x[0], h.length ? '' : 'gut')); });
      w.append(knopf('Beim Kunden nachfragen', function () { was = 'frage'; r.geh(3); }, h.length ? 'haupt' : 'zweit'), knopf('Fahrt freigeben', function () { was = 'ja'; r.geh(3); }, h.length ? 'zweit' : 'haupt'));
      P.append(el('h2', 'Jetzt sind Sie die Disposition'), el('p', 'Das hat Ihr Kunde gerade geschickt. Das Programm vergleicht es mit Ihrem Merkblatt:'), u, d, el('p', 'Was machen Sie?', 'frag'), w);
    }
    function drei(P, r) {
      var h = pruefe(s, k);
      if (was === 'frage') P.append(el('h2', 'Diese Nachricht liegt bereit'), el('p', 'Guten Tag,\n\nvielen Dank für die Bilder. ' + (h.length ? h.map(function (x) { return x[1]; }).join('\n\n') : 'Eine Frage haben wir noch: Ist die Einfahrt am Liefertag frei?') + '\n\nViele Grüße\nIhre Disposition', 'antw'), el('p', 'Ihre Disposition liest sie und schickt sie ab.', 'klein'));
      else {
        var H = el('div', '', 'handy'), d = el('div', '', 'duo'), dl = el('dl'); d.append(bild(), karte(true));
        [['Stellplatz', ort(s.x, s.y)], ['Einfahrt', meter(s.breite) + ', ' + s.strasse], ['Vor Ort', s.bild === 'zaun' ? 'Polier, Beispiel Bau' : 'Familie Beispiel']].concat(h.length ? [['Achtung', h.map(function (x) { return x[0]; }).join(' ')]] : []).forEach(function (x) { dl.append(el('dt', x[0]), el('dd', x[1])); });
        H.append(d, dl); P.append(el('h2', 'Das hat Ihr Fahrer auf dem Handy'), H);
      }
      P.append(schluss(k, { neu: function () { teil = 0; r.neu(); } }, 'Noch einmal von vorn'), el('p', k.fuss, 'klein'));
    }
    rahmen(L, k.schritte || ['Kunde', 'Disposition', 'Ergebnis'], [eins, zwei, drei], zaehl);
  }
  /* Zwei Papiere Zeile für Zeile vergleichen. Erkennt auch gleiche Angaben in anderer Schreibweise:
     Datum und Kalenderwoche, mm, cm und m, g, kg und t. */
  var EINHEIT = { mm: ['l', 1], cm: ['l', 10], m: ['l', 1000], g: ['g', 1], kg: ['g', 1000], t: ['g', 1e6] };
  function woche(j, m, t) { var d = new Date(Date.UTC(j, m - 1, t)), n; d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7)); n = d.getUTCFullYear(); return [n, Math.ceil(((d - Date.UTC(n, 0, 1)) / 864e5 + 1) / 7)]; }
  function deute(s) {
    s = String(s).trim().toLowerCase().replace(/\s+/g, ' ').replace(/ ?g ?\/ ?(m²|m2|qm)/g, ' g').replace(/^din (?=[a-z]\d)/, ''); var m;
    if ((m = /^(\d{1,2})\.(\d{1,2})\.(\d{4}|\d{2})$/.exec(s))) { var j = m[3].length === 2 ? 2000 + +m[3] : +m[3]; return { art: 'zeit', tag: j * 1e4 + m[2] * 100 + +m[1], kw: woche(j, +m[2], +m[1]) }; }
    if ((m = /^kw ?(\d{1,2})(?:[ /]+(\d{4}|\d{2}))?$/.exec(s))) return { art: 'zeit', kw: [m[2] ? (m[2].length === 2 ? 2000 + +m[2] : +m[2]) : 0, +m[1]] };
    if ((m = /^(-?\d{1,3}(?:\.\d{3})+(?:,\d+)?|-?\d+(?:,\d+)?) ?([a-zäöü€%]*)\.?$/.exec(s))) {
      var z = parseFloat(m[1].replace(/\./g, '').replace(',', '.')), e = EINHEIT[m[2]], w = { stk: 'stück', st: 'stück', eur: '€', euro: '€' }[m[2]] || m[2];
      return e ? { art: e[0], zahl: Math.round(z * e[1] * 1e6) / 1e6 } : { art: 'zahl', zahl: z, wort: w };
    }
    if ((m = /^((?:\d{1,3}(?:\.\d{3})+|\d+)(?:,\d+)?(?: ?(?:mm|cm|m)? ?[x×*] ?(?:\d{1,3}(?:\.\d{3})+|\d+)(?:,\d+)?)+) ?(mm|cm|m)?$/.exec(s))) return { art: 'mass', roh: !m[2], mass: m[1].match(/(?:\d{1,3}(?:\.\d{3})+|\d+)(?:,\d+)?/g).map(function (x) { return Math.round(parseFloat(x.replace(/\./g, '').replace(',', '.')) * (m[2] ? EINHEIT[m[2]][1] : 1) * 1e6) / 1e6; }).join('x') };
    return { art: 'text', text: s.replace(/[\s.\-/]+/g, '') };
  }
  /* 'gleich', 'passt' (andere Schreibweise), 'anders' oder 'fehlt' */
  function stimmt(a, b, gleiche) {
    if (!String(b).trim()) return 'fehlt';
    var wort = function (s) { return String(s).trim().toLowerCase(); };
    if (wort(a) !== wort(b) && einerlei({ gleiche: gleiche }, wort(a), wort(b))) return 'passt';
    var x = deute(a), y = deute(b), ok;
    if (x.art !== y.art) ok = false;
    else if (x.art === 'zeit') ok = x.tag && y.tag ? x.tag === y.tag : x.kw[1] === y.kw[1] && (!x.kw[0] || !y.kw[0] || x.kw[0] === y.kw[0]);
    else if (x.art === 'text') ok = x.text === y.text;
    else if (x.art === 'mass') ok = x.mass === y.mass || (x.roh || y.roh) && x.mass.split('x').length === y.mass.split('x').length && [10, .1].some(function (f) { return x.mass.split('x').every(function (z, i) { return Math.abs(z * f - y.mass.split('x')[i]) < 1e-6; }); });
    else ok = x.zahl === y.zahl && (x.art !== 'zahl' || !x.wort || !y.wort || x.wort === y.wort);
    return !ok ? 'anders' : String(a).trim().toLowerCase() === String(b).trim().toLowerCase() ? 'gleich' : 'passt';
  }
  /* Zeilen des eigenen Papiers gegen das, was im fremden Text steht. 'nur' steht allein im fremden Text. */
  function nebeneinander(links, felder, gleiche) {
    var da = {}, r = {}; felder.forEach(function (f) { if (!(f.name in r)) r[f.name] = f.wert; });
    return links.map(function (z) { da[z[0]] = 1; var b = r[z[0]] || ''; return { name: z[0], links: z[1], rechts: b, ist: stimmt(z[1], b, gleiche) }; })
      .concat(Object.keys(r).filter(function (n) { return !da[n]; }).map(function (n) { return { name: n, links: '', rechts: r[n], ist: 'nur' }; }));
  }
  function abgleich(k, L, zaehl, start) {
    var A = k.abgleich, nr = A.faelle[start] ? start : 0, text = A.faelle[nr].text, probe = [];
    function waehle(i) { nr = i; probe = []; text = A.faelle[i].text; }
    function mit(f) { return (f.proben || []).reduce(function (t, p, j) { return probe[j] ? t.replace(p.suche, function () { return p.ersatz; }) : t; }, f.text); }
    function satz(t, z) { return t.replace(/\{(name|links|rechts)\}/g, function (_, n) { return z[n]; }); }
    function lies(t) {
      var e = root.Demo.lies(k, t), Z = nebeneinander(A.faelle[nr].links, e.felder, k.gleiche), O = Z.filter(function (z) { return z.ist === 'anders' || z.ist === 'nur'; });
      return { stellen: e.stellen, zeilen: Z, offen: O.map(function (z) { return satz(A[z.ist], z); }), team: e.hinweise, fragen: O.map(function (z) { return satz(A[z.ist + 'Frage'], z); }), leer: !e.felder.length };
    }
    function eins(P, r) {
      var W = el('div', '', 'wahlen'), l = el('dl', '', 'soll'), Z = zettel(k.vordruck, A.papiere[1] + ', änderbar'), h1 = el('h3'), los;
      function male(an) { return Z.male(text, an ? lies(text).stellen : []); }
      function zeig() { l.textContent = ''; A.faelle[nr].links.forEach(function (z) { var d = el('div'); d.append(el('dt', z[0]), el('dd', fest(z[1]))); l.append(d); }); Z.ta.value = text; male(false); druck(W, nr); los.disabled = !text.trim(); }
      Z.ta.oninput = function () { text = Z.ta.value; probe = []; male(false); los.disabled = !text.trim(); };
      los = knopf(k.knopf || 'Vergleichen lassen', function () { var n = male(true); los.disabled = true; setTimeout(function () { r.geh(2); }, ruhig ? 0 : Math.min(1500, 500 + n * 130)); }, 'haupt'); los.id = 'los'; W.id = 'wahlen'; h1.textContent = A.papiere[1];
      A.faelle.forEach(function (f, i) { W.append(knopf(f.name, function () { waehle(i); zeig(); if (l.getBoundingClientRect().top < 56) r.oben(); })); });
      var S1 = el('div'), S2 = el('div'), duo = el('div', '', 'zwei'); S1.append(el('h3', A.papiere[0]), l); S2.append(h1, Z.blatt); duo.append(S1, S2);
      P.append(el('h2', k.wer || 'Eine Abweichung steckt drin. Finden Sie sie?'), duo, los, el('p', 'Oder ein anderes Beispiel:', 'frag'), W, el('p', 'Sie können den Text auch antippen und ändern. Alle Angaben sind erfunden. Alles bleibt in Ihrem Browser.', 'klein')); zeig();
    }
    function zwei(P, r) {
      var f = A.faelle[nr], eigen = text !== f.text && !probe.some(Boolean), h = el('h2'), U = el('ul', '', 'hinw'), ok = el('p', '', 'passt'), still = el('p', '', 'klein'), nicht = el('p', '', 'klein'), W = el('div', '', 'wahlen'), weiter = knopf('', function () { r.geh(3); }, 'haupt'); weiter.id = 'weiter'; U.id = 'hinw'; W.id = 'proben'; U.setAttribute('aria-live', 'polite');
      function male() {
        var e = lies(text), O = e.offen.concat(e.team), war = eigen || !probe.some(Boolean) ? O : (function (v) { return v.offen.concat(v.team); })(lies(f.text)); U.textContent = ''; ok.textContent = '';
        h.textContent = e.leer ? 'Dazu erkennt das Programm noch nichts' : !e.offen.length ? 'Keine Abweichung gefunden' : e.offen.length === 1 ? 'Eine Abweichung gefunden' : e.offen.length + ' Abweichungen gefunden';
        war.filter(function (x) { return O.indexOf(x) < 0; }).forEach(function (x) { var g = el('li', '', 'gut frisch'); g.append(el('b', 'entfällt'), el('s', x)); U.append(g); });
        O.forEach(function (x) { var n = war.indexOf(x) < 0, li = el('li', '', n ? 'frisch' : ''); if (n) li.append(el('b', 'neu')); li.append(x); U.append(li); });
        if (e.leer) U.append(el('li', 'Gehen Sie zurück und wählen Sie ein Beispiel. Das Programm rät nicht, es sagt, wenn es nichts findet.')); else if (!O.length) U.append(el('li', k.fertig, 'gut'));
        var gut = e.zeilen.filter(function (z) { return z.ist === 'gleich' || z.ist === 'passt'; }), weg = e.zeilen.filter(function (z) { return z.ist === 'fehlt'; });
        if (gut.length) ok.append(el('b', '✓ Stimmt überein: '), gut.map(function (z) { return z.name + (z.ist === 'passt' ? ' (' + fest(z.links) + ' und ' + fest(z.rechts) + ')' : ''); }).join(', '));
        still.textContent = e.leer || !weg.length ? '' : A.fehlt + ' ' + weg.map(function (z) { return z.name + ' ' + fest(z.links); }).join(', ') + '.';
        offenbar(nicht, e.leer ? [] : rest(text, e.stellen), 'Nicht verglichen');
        weiter.textContent = e.fragen.length ? (k.weiter || 'Fertige Rückfrage ansehen') : 'Weiter'; weiter.hidden = e.leer; [].forEach.call(W.children, function (b, j) { b.setAttribute('aria-pressed', !!probe[j]); });
      }
      (eigen ? [] : f.proben || []).forEach(function (p, j) { W.append(knopf('… ' + p.name, function () { probe[j] = !probe[j]; text = mit(f); male(); var o = h.getBoundingClientRect().top; if (o < 56) scrollBy({ top: o - 72, behavior: ruhig ? 'instant' : 'smooth' }); })); });
      P.append(h, U, ok, still, nicht); if (W.children.length) P.append(el('p', 'Tippen Sie an: Was wäre, wenn …', 'frag'), W); P.append(weiter); if (k.mensch) P.append(el('p', k.mensch, 'klein')); male();
    }
    function drei(P, r) {
      var e = lies(text), a = nr + 1 < A.faelle.length ? nr + 1 : 0, p;
      P.append(el('h2', e.fragen.length ? 'Die Rückfrage ist schon geschrieben' : e.team.length ? 'Keine Rückfrage, aber etwas für Ihr Team' : 'Keine Rückfrage nötig'));
      p = el('p', e.fragen.length ? 'Guten Tag,\n\n' + [k.antwort.start].concat(e.fragen).join('\n\n') + '\n\n' + k.antwort.gruss : e.team.join('\n\n') || k.fertig, 'antw'); p.id = 'antw'; P.append(p);
      if (e.fragen.length) P.append(el('p', 'Ihr Team liest sie und schickt sie ab. Von allein geht nichts raus.', 'klein'));
      P.append(schluss(k, { neu: function () { waehle(a); r.neu(); } }, 'Noch ein Beispiel: ' + A.faelle[a].name), el('p', k.fuss || 'Die Daten sind erfunden und die Regeln einfach. Wie zuverlässig das mit Ihren echten Papieren wäre, zeigt die Demo noch nicht.', 'klein'));
    }
    rahmen(L, k.schritte || ['Papiere', 'Vergleich', 'Antwort'], [eins, zwei, drei], zaehl);
  }

  var api = { stimmt: stimmt, nebeneinander: nebeneinander, start: function (k, L, zaehl, nr) { (k.art === 'stellplatz' ? stellplatz : k.art === 'abgleich' ? abgleich : gespraech)(k, L, zaehl, nr || 0); }, vergleiche: vergleiche, pruefe: pruefe };
  if (typeof module !== 'undefined') module.exports = api; else root.Ablauf = api;
})(typeof window === 'undefined' ? globalThis : window);
