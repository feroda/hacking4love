(function () {
  document.documentElement.classList.add('js');
  var ridotto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Cielo stellato
  var c = document.getElementById('stelle');
  if (c && c.getContext) {
    var ctx = c.getContext('2d'), stelle = [], w, h, dpr = Math.min(window.devicePixelRatio || 1, 2);
    function dimensiona() {
      w = c.width = innerWidth * dpr; h = c.height = innerHeight * dpr;
      var n = Math.round((innerWidth * innerHeight) / 4200);
      stelle = [];
      for (var i = 0; i < n; i++) stelle.push({ x: Math.random() * w, y: Math.random() * h, r: (Math.random() * 1.2 + .2) * dpr, f: Math.random() * 6.28, v: Math.random() * .02 + .004, d: Math.random() * .25 + .05 });
    }
    function disegna(t) {
      ctx.clearRect(0, 0, w, h);
      var sy = window.scrollY * dpr;
      for (var i = 0; i < stelle.length; i++) {
        var s = stelle[i], a = .35 + .65 * Math.abs(Math.sin(s.f + t * s.v * .06));
        var y = (s.y - sy * s.d) % h; if (y < 0) y += h;
        ctx.globalAlpha = a; ctx.fillStyle = i % 9 === 0 ? '#f6d892' : '#fff';
        ctx.beginPath(); ctx.arc(s.x, y, s.r, 0, 6.283); ctx.fill();
      }
      if (!ridotto) requestAnimationFrame(disegna);
    }
    dimensiona(); addEventListener('resize', dimensiona); requestAnimationFrame(disegna);
    if (ridotto) addEventListener('scroll', function () { requestAnimationFrame(disegna); }, { passive: true });
  }

  // Testata
  var testata = document.querySelector('.testata');
  function suScroll() { testata && testata.classList.toggle('scrollata', scrollY > 30); }
  addEventListener('scroll', suScroll, { passive: true }); suScroll();

  // Menu mobile
  var t = document.querySelector('.menu-toggle'), nav = document.getElementById('menu');
  if (t && nav) {
    t.addEventListener('click', function () { var o = nav.classList.toggle('aperto'); t.setAttribute('aria-expanded', o); });
    nav.addEventListener('click', function (e) { if (e.target.tagName === 'A') { nav.classList.remove('aperto'); t.setAttribute('aria-expanded', 'false'); } });
  }

  // Comparsa allo scroll
  var els = document.querySelectorAll('.rivela');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); } }); }, { threshold: .12 });
    els.forEach(function (el) { io.observe(el); });
  } else els.forEach(function (el) { el.classList.add('visto'); });

  // Luce che segue il mouse sulle carte
  document.querySelectorAll('.carta').forEach(function (el) {
    el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(); el.style.setProperty('--mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--my', (e.clientY - r.top) + 'px'); });
  });
})();
// Uroboro della home: anelli a 3px dal serpente sullo schermo, testo che gira in senso opposto alle tacche
(function () {
  var svg = document.querySelector('svg.uroboro'); if (!svg) return;
  var CX = 575.4, CY = 392.2, A = 292.2, B = 266.5, W = 694, MARGINE = 3, TESTO = 23;
  var ridotto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var anelli = svg.querySelectorAll('.anello-1 ellipse'), giro = svg.querySelector('#giro-testo'), tp = svg.querySelector('textPath'), meta = 0;
  function misura() {
    var px = svg.getBoundingClientRect().width / W; if (!px) return;
    var g = MARGINE / px;
    anelli.forEach(function (e) { var o = g + parseFloat(e.dataset.off); e.setAttribute('rx', A + o); e.setAttribute('ry', B + o); });
    var rx = A + g + TESTO, ry = B + g + TESTO, sx = CX - rx, dx = CX + rx, arco = ' A' + rx + ' ' + ry + ' 0 1 1 ';
    giro.setAttribute('d', 'M' + sx + ' ' + CY + arco + dx + ' ' + CY + arco + sx + ' ' + CY + arco + dx + ' ' + CY + arco + sx + ' ' + CY);
    var tot = giro.getTotalLength(); meta = tot / 2;
    tp.setAttribute('textLength', meta); tp.setAttribute('startOffset', meta);
  }
  misura(); addEventListener('resize', misura);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(misura);
  if (ridotto) return;
  function gira(t) { if (meta) tp.setAttribute('startOffset', meta * (1 - (t / 80000) % 1)); requestAnimationFrame(gira); }
  requestAnimationFrame(gira);
})();

// Citazioni dei cantanti: sul telefono sono una striscia orizzontale. Contatore "1 / 14" e una sola spintarella per far capire che si scorre.
(function () {
  var m = document.querySelector('.ct-muro'), c = document.querySelector('.ct-contatore'); if (!m || !c) return;
  var voci = m.querySelectorAll('.ct-voce'), n = voci.length;
  var ridotto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function striscia() { return m.scrollWidth > m.clientWidth + 2; }
  function aggiorna() {
    if (!striscia()) { c.hidden = true; return; }
    c.hidden = false;
    var x = m.scrollLeft + parseFloat(getComputedStyle(m).paddingLeft), i = 0, meglio = Infinity;
    voci.forEach(function (v, k) { var d = Math.abs(v.offsetLeft - x); if (d < meglio) { meglio = d; i = k; } });
    if (m.scrollLeft + m.clientWidth >= m.scrollWidth - 2) i = n - 1;
    c.textContent = (i + 1) + ' / ' + n;
  }
  m.addEventListener('scroll', aggiorna, { passive: true });
  addEventListener('resize', aggiorna); aggiorna();
  if (ridotto || !('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting || !striscia() || m.scrollLeft > 0) return;
      io.disconnect();
      m.classList.add('spinta');
      setTimeout(function () { m.classList.remove('spinta'); }, 1100);
    });
  }, { threshold: .6 });
  io.observe(m);
})();

// Messaggio video sull'avatar del piè di pagina: si carica e parte solo al click
(function () {
  var b = document.querySelector('.piede-play'); if (!b) return;
  var volto = b.parentNode, v;
  b.addEventListener('click', function () {
    if (!v) {
      v = document.createElement('video');
      v.src = b.dataset.video; v.preload = 'none'; v.playsInline = true;
      v.setAttribute('aria-label', 'Messaggio video di Luca');
      v.addEventListener('click', function () { v.paused ? v.play() : v.pause(); });
      v.addEventListener('play', function () { volto.classList.add('suona'); });
      v.addEventListener('pause', function () { volto.classList.remove('suona'); });
      v.addEventListener('ended', function () { volto.classList.remove('video'); v.currentTime = 0; });
      volto.insertBefore(v, b);
    }
    volto.classList.add('video');
    v.play();
  });
})();

/* Il mio percorso: all'inizio solo le tappe chiave, il pulsante mostra tutte le altre (senza JS si vedono tutte) */
(function () {
  var b = document.querySelector('.linea-tutte'), ol = document.querySelector('.linea');
  if (!b || !ol || !ol.querySelector('.tappa-extra')) return;
  ol.classList.add('ridotta'); b.hidden = false;
  b.addEventListener('click', function () {
    var aperto = ol.classList.toggle('ridotta') === false;
    b.setAttribute('aria-expanded', aperto); b.textContent = aperto ? b.dataset.aperto : b.dataset.chiuso;
    if (!aperto) document.getElementById('tappe').scrollIntoView({ behavior: 'smooth' });
  });
})();

/* Lettere: il bottone dorato mostra l'analisi della canzone (senza JS si vede tutta) */
(function () {
  document.querySelectorAll('.analisi-bottone').forEach(function (b) {
    var box = document.getElementById(b.getAttribute('aria-controls'));
    if (!box) return;
    box.hidden = true; b.hidden = false;
    b.addEventListener('click', function () {
      var aperto = box.hidden;
      box.hidden = !aperto;
      b.setAttribute('aria-expanded', aperto); b.textContent = aperto ? b.dataset.aperto : b.dataset.chiuso;
      if (!aperto) b.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });
})();

/* Lettere: «↑ Lettere» nascosto finché i tre bottoni in alto sono sullo schermo */
(function () {
  var t = document.querySelector('.torna-lettere'), s = document.getElementById('scelta');
  if (!t || !s || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(function (es) { t.classList.toggle('nascosto', es[0].boundingClientRect.bottom > 0); }).observe(s);
})();

/* Il mio percorso: tappe riservate. Nella pagina c'è solo il testo cifrato (data/tappe_cifrate.json,
   generato da cifra_tappe_riservate.py): con la password giusta si decifra qui, AES-GCM con chiave PBKDF2-SHA256. */
(function () {
  var f = document.querySelector('.riservate'), ol = document.querySelector('.linea');
  if (!f || !ol || !window.crypto || !crypto.subtle) return;
  var base = f.dataset.base || '/', cfg = JSON.parse(f.dataset.cifrato), campo = f.querySelector('input'), esito = f.querySelector('.riservate-esito');
  var mesi = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
  function bin(s) { return Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); }); }
  // ordine cronologico: anno iniziale + mese se c'è (solo l'anno = metà anno)
  function quando(t) {
    var a = /\d{4}/.exec(t), m = mesi.indexOf((/[a-z]+/i.exec(t) || [''])[0].toLowerCase());
    return a ? +a[0] + (m >= 0 ? (m + 1) / 13 : .5) : 0;
  }
  function tappa(t) {
    var li = document.createElement('li'), h = document.createElement('h3'), tm = document.createElement('time');
    li.className = 'rivela visto tappa-riservata' + (t.chiave ? '' : ' tappa-extra');
    var ic = document.getElementById('icona-' + t.tipo);
    if (ic) li.appendChild(ic.content.cloneNode(true));
    tm.textContent = t.quando; h.textContent = t.titolo; li.appendChild(tm); li.appendChild(h);
    if (t.testo) { var p = document.createElement('p'); p.textContent = t.testo; li.appendChild(p); }
    if (t.link && t.link.length) {
      var pl = document.createElement('p'); pl.className = 'tappa-link';
      t.link.forEach(function (l, i) {
        if (i) pl.appendChild(document.createTextNode(' · '));
        var a = document.createElement('a'), u = String(l.url || '');
        a.href = /^https?:\/\//.test(u) ? u : base + u.replace(/^\//, '');
        a.target = '_blank'; a.rel = 'noopener'; a.textContent = l.testo + ' ↗'; pl.appendChild(a);
      });
      li.appendChild(pl);
    }
    return li;
  }
  f.hidden = false;
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    esito.textContent = 'Apro…';
    crypto.subtle.importKey('raw', new TextEncoder().encode(campo.value), 'PBKDF2', false, ['deriveKey'])
      .then(function (k) {
        return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: bin(cfg.salt), iterations: cfg.iter, hash: 'SHA-256' },
          k, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
      })
      .then(function (k) { return crypto.subtle.decrypt({ name: 'AES-GCM', iv: bin(cfg.iv) }, k, bin(cfg.dati)); })
      .then(function (buf) {
        JSON.parse(new TextDecoder().decode(buf)).forEach(function (t) {
          var q = quando(t.quando), dopo = [].find.call(ol.children, function (li) {
            var tm = li.querySelector('time'); return tm && quando(tm.textContent) > q;
          });
          ol.insertBefore(tappa(t), dopo || null);
        });
        var leg = document.querySelector('.legenda-riservata'); if (leg) leg.hidden = false;
        var b = document.querySelector('.linea-tutte');
        if (b && ol.classList.contains('ridotta')) b.click();
        f.remove();
      }, function () { esito.textContent = 'Password non corretta'; campo.select(); });
  });
})();

/* Aiuta Uroboro: «Condividi» usa il menu di condivisione del telefono, dove c'è (altrimenti restano WhatsApp e Telegram).
   Solo text (link del sito in testa + testo), senza url a parte: così il link non compare due volte. */
(function () {
  var box = document.querySelector('.condividi'); if (!box || !navigator.share) return;
  var b = box.querySelector('.condividi-nativo'); b.hidden = false;
  // sullo smartphone il menu del telefono contiene già WhatsApp e Telegram: resta un solo bottone
  if (window.matchMedia && matchMedia('(pointer: coarse)').matches) {
    box.querySelectorAll('a.btn').forEach(function (a) { a.hidden = true; });
  }
  b.addEventListener('click', function () {
    navigator.share({ text: box.dataset.testo }).catch(function () {});
  });
})();
