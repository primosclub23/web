/* primosclub23 — mac.js: portada estilo Mac + secciones estilo Apple (IIFE, sin módulos)
   Todo sale de productos.js (window.PRODUCTOS). */
(function () {
  'use strict';
  function safe(fn, name) { try { fn(); } catch (e) { console.warn('[init] ' + name, e); } }
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  var P = window.PRODUCTOS || [];
  var TYPES = [['all', 'Todos'], ['app', 'Apps'], ['dashboard', 'Dashboards'], ['extension', 'Extensiones'], ['web', 'Webs'], ['proyecto', 'Proyectos']];
  var mobile = window.matchMedia('(max-width: 760px)');
  var state = { cat: 'all', open: null };

  function find(slug) { for (var i = 0; i < P.length; i++) if (P[i].slug === slug) return P[i]; return null; }
  function isExt(url) { try { return new URL(url, location.href).host !== location.host; } catch (e) { return false; } }
  function href(url) { return ' href="' + esc(url) + '"' + (/^https?:/.test(url) && isExt(url) ? ' target="_blank" rel="noopener"' : ''); }
  function mainLink(p) { return p.url || '#contacto'; }
  function mainText(p) { return p.cta || (p.url ? 'Más información' : 'Pregúntame por él'); }
  function icon(p, cls) {
    if (p.icon) return '<img class="' + cls + '" src="' + esc(p.icon) + '" alt="" loading="lazy">';
    return '<span class="' + cls + ' tile" style="background:' + esc(p.tile || 'linear-gradient(160deg,#5ac8fa,#0a7cff)') + '" aria-hidden="true">' + esc(p.name.charAt(0)) + '</span>';
  }
  function buttons(p, extraCls) {
    return '<div class="btns">' +
      '<a class="pill solid"' + href(mainLink(p)) + '>' + esc(mainText(p)) + '</a>' +
      (p.extra ? '<a class="pill line' + (extraCls || '') + '"' + href(p.extra.href) + '>' + esc(p.extra.text) + '</a>' : '') + '</div>';
  }

  /* ---------- VENTANA DEL CATÁLOGO ---------- */
  function renderWin() {
    var cats = $('#cats'), body = $('#winBody'); if (!cats || !body) return;
    cats.innerHTML = TYPES.map(function (t) {
      var n = P.filter(function (p) { return t[0] === 'all' || p.type === t[0]; }).length;
      if (!n) return '';
      var on = state.cat === t[0] && !state.open;
      return '<button type="button" data-cat="' + t[0] + '" aria-pressed="' + on + '"' + (on ? ' class="on"' : '') + '><span>' + t[1] + '</span><small>' + n + '</small></button>';
    }).join('');
    var p = state.open && find(state.open);
    $('#winBack').disabled = !p;
    $('#winTitle').textContent = p ? p.name : TYPES.filter(function (t) { return t[0] === state.cat; })[0][1];
    if (p) {
      body.innerHTML = '<article class="det">' +
        '<img class="det-img" src="' + esc(p.cover) + '" alt="Captura de ' + esc(p.name) + '">' +
        '<div class="det-text"><div class="det-head">' + icon(p, 'det-ico') + '<div><p class="kind">' + esc(p.label) + '</p><h3>' + esc(p.name) + '</h3></div></div>' +
        (p.status ? '<p class="badge">' + esc(p.status) + '</p>' : '') +
        '<p class="det-desc">' + esc(p.desc) + '</p>' + buttons(p, ' on-dark') +
        '<a class="det-more" href="#' + esc(p.slug) + '" data-scroll="' + esc(p.slug) + '">Ver más abajo</a></div></article>';
    } else {
      body.innerHTML = '<div class="cards">' + P.filter(function (q) { return state.cat === 'all' || q.type === state.cat; }).map(function (q) {
        return '<button type="button" class="card" data-open="' + esc(q.slug) + '"><img src="' + esc(q.cover) + '" alt="" loading="lazy"><span class="card-name">' + icon(q, 'card-ico') + '<span><b>' + esc(q.name) + '</b><small>' + esc(q.label) + '</small></span></span></button>';
      }).join('') + '</div>';
    }
  }
  function initWin() {
    var win = $('#win'); if (!win) return;
    renderWin();
    win.addEventListener('click', function (e) {
      var b = e.target.closest('[data-cat],[data-open],[data-win],#winBack,[data-scroll]'); if (!b) return;
      if (b.hasAttribute('data-scroll')) { e.preventDefault(); var el = document.getElementById(b.getAttribute('data-scroll')); if (el) el.scrollIntoView({ behavior: 'smooth' }); return; }
      if (b.hasAttribute('data-cat')) { state.cat = b.getAttribute('data-cat'); state.open = null; }
      else if (b.hasAttribute('data-open')) state.open = b.getAttribute('data-open');
      else if (b.id === 'winBack') state.open = null;
      else if (b.getAttribute('data-win') === 'all') { state.cat = 'all'; state.open = null; }
      else if (b.getAttribute('data-win') === 'min') { minimize(true); return; }
      renderWin();
    });
    $('#winReopen').addEventListener('click', function () { minimize(false); });
  }
  /* Minimizar con el efecto genio del Mac: la ventana se estrecha hacia su icono del Dock y se mete dentro.
     Al reabrir, el mismo camino al revés. */
  var busy = false;
  function minimize(v) {
    var win = $('#win'), re = $('#winReopen'); if (!win || busy) return;
    // el botón «Abrir el catálogo» sale en el hueco que deja la ventana
    re.style.left = (win.offsetLeft + win.offsetWidth / 2) + 'px'; re.style.top = (win.offsetTop + win.offsetHeight / 2) + 'px';
    if (v === win.classList.contains('min')) return;
    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches || !win.animate || mobile.matches;
    if (v) {
      var tile = addDockWin();
      if (still || !tile) { win.classList.add('min'); re.hidden = false; return; }
      busy = true;
      var a = win.animate(genieFrames(win, tile), { duration: 640, easing: 'cubic-bezier(.55,0,.35,1)', fill: 'forwards' });
      a.onfinish = function () { win.classList.add('min'); re.hidden = false; a.cancel(); busy = false; };
    } else {
      var t = $('.dk-win');
      re.hidden = true; win.classList.remove('min');
      if (still || !t) { dropDockWin(); return; }
      busy = true;
      var b = win.animate(genieFrames(win, t).reverse().map(function (f) { f.offset = 1 - f.offset; return f; }), { duration: 560, easing: 'cubic-bezier(.4,0,.25,1)' });
      b.onfinish = function () { busy = false; dropDockWin(); };
    }
  }
  function genieFrames(win, target) {
    var r = win.getBoundingClientRect(), t = target.getBoundingClientRect();
    var cx = ((t.left + t.width / 2) - r.left) / r.width * 100, hw = t.width / r.width * 50;
    var dy = t.top - r.top, sy = Math.max(t.height / r.height, .02);
    function poly(a, b, c, e) { return 'polygon(' + a + '% 0%,' + b + '% 0%,' + c + '% 100%,' + e + '% 100%)'; }
    return [
      { offset: 0, clipPath: poly(0, 100, 100, 0), transform: 'translate(0,0) scale(1,1)', opacity: 1 },
      { offset: .38, clipPath: poly(0, 100, cx + hw * 1.6, cx - hw * 1.6), transform: 'translate(0,' + (dy * .18) + 'px) scale(1,.92)', opacity: 1 },
      { offset: .72, clipPath: poly(cx - 18, cx + 18, cx + hw, cx - hw), transform: 'translate(0,' + (dy * .62) + 'px) scale(1,.5)', opacity: .95 },
      { offset: 1, clipPath: poly(cx - hw, cx + hw, cx + hw, cx - hw), transform: 'translate(0,' + dy + 'px) scale(1,' + sy + ')', opacity: .6 }
    ];
  }
  // icono de la ventana minimizada en el Dock (a la derecha de la separación, como en el Mac)
  function addDockWin() {
    var d = $('#dock'); if (!d) return null;
    var t = $('.dk-win', d); if (t) return t;
    var mini = P.slice(0, 4).map(function (p) { return '<img src="' + esc(p.cover) + '" alt="">'; }).join('');
    d.querySelector('.dk-sep').insertAdjacentHTML('afterend', '<button type="button" class="dk dk-win" data-restore aria-label="Abrir el catálogo"><span class="dk-ico mini"><b><i></i><i></i><i></i></b><span>' + mini + '</span></span><i class="tip">Catálogo</i></button>');
    return $('.dk-win', d);
  }
  function dropDockWin() { var t = $('.dk-win'); if (t && t.parentNode) t.parentNode.removeChild(t); }
  function showInWin(slug) {
    state.open = slug; state.cat = 'all';
    minimize(false); renderWin();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ---------- SECCIONES DE PRODUCTO ---------- */
  function initProducts() {
    var box = $('#productos'); if (!box) return;
    box.innerHTML = '<div class="lq-orbs" aria-hidden="true"><i></i><i></i><i></i><i></i></div>' +
      '<div class="products-in"><div class="sec-head light reveal"><p class="eyebrow">Productos</p><h2>El catálogo.</h2></div>' +
      '<div class="pgrid">' + P.map(function (p) {
        return '<article class="pc sc reveal" id="' + esc(p.slug) + '">' +
          '<span class="pc-tag">' + esc(p.status || p.label) + '</span>' +
          '<a class="pc-shot"' + href(mainLink(p)) + ' tabindex="-1" aria-hidden="true"><img src="' + esc(p.cover) + '" alt="" loading="lazy"></a>' +
          '<div class="pc-foot"><span class="pc-name">' + icon(p, 'pc-ico') + esc(p.name) + '</span>' +
          '<p class="pc-line">' + (p.headline ? '<b>' + esc(p.headline) + '</b> ' : '') + esc(p.desc) + '</p>' + buttons(p, ' glass-btn') + '</div></article>';
      }).join('') + '</div></div>';
    // reflejo del cristal que sigue al ratón
    $$('.pc', box).forEach(function (c) {
      c.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        var r = c.getBoundingClientRect();
        c.style.setProperty('--gx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
        c.style.setProperty('--gy', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
      });
    });
  }

  /* ---------- PANTALLA DE APPS (móvil) ---------- */
  var BULB = '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/></svg>';
  var MAIL = '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 6.5l8.5 6.5 8.5-6.5"/></svg>';
  function initApps() {
    var box = $('#apps'); if (!box) return;
    box.innerHTML = P.map(function (p) {
      return '<button type="button" class="app" data-sheet="' + esc(p.slug) + '">' + icon(p, 'app-ico') + '<span>' + esc(p.name.split(' ')[0]) + '</span></button>';
    }).join('') +
      '<a class="app" href="#idea"><span class="app-ico tile" style="background:linear-gradient(180deg,#ffd60a,#ff9f0a)">' + BULB + '</span><span>La idea</span></a>' +
      '<a class="app" href="#contacto"><span class="app-ico tile" style="background:linear-gradient(180deg,#5ac8fa,#0a7cff)">' + MAIL + '</span><span>Contacto</span></a>';
  }

  /* ---------- DOCK ---------- */
  function initDock() {
    var d = $('#dock'); if (!d) return;
    initMagnify(d);
    d.innerHTML = P.map(function (p, i) {
        return '<button type="button" class="dk' + (i > 2 ? ' dk-more' : '') + '" data-dock="' + esc(p.slug) + '" aria-label="' + esc(p.name) + '">' + icon(p, 'dk-ico') + '<i class="tip">' + esc(p.name) + '</i><b class="dot"></b></button>';
      }).join('') +
      '<span class="dk-sep" aria-hidden="true"></span>' +
      '<a class="dk" href="#contacto" aria-label="Contacto"><span class="dk-ico tile" style="background:linear-gradient(180deg,#5ac8fa,#0a7cff)">' + MAIL + '</span><i class="tip">Contacto</i></a>';
    d.addEventListener('click', function (e) {
      if (e.target.closest('[data-restore]')) { minimize(false); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
      var b = e.target.closest('[data-dock]'); if (!b) return;
      openProduct(b.getAttribute('data-dock'));
    });
  }
  // ampliación del Dock como en el Mac: crece el icono bajo el ratón y, algo menos, los de al lado
  function initMagnify(d) {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var BASE = 46, MAX = 1.6, R = 130;
    d.addEventListener('mousemove', function (e) {
      $$('.dk-ico', d).forEach(function (ic) {
        var r = ic.parentNode.getBoundingClientRect(), c = r.left + r.width / 2, dist = Math.abs(e.clientX - c);
        var k = dist < R ? (Math.cos(dist / R * Math.PI) + 1) / 2 : 0;
        var px = Math.round(BASE * (1 + (MAX - 1) * k));
        ic.style.width = ic.style.height = px + 'px';
      });
    });
    d.addEventListener('mouseleave', function () { $$('.dk-ico', d).forEach(function (ic) { ic.style.width = ic.style.height = ''; }); });
  }

  /* ---------- FICHA A PANTALLA COMPLETA (móvil) ---------- */
  var lastFocus = null;
  function openSheet(slug) {
    var p = find(slug), sh = $('#sheet'); if (!p || !sh) return;
    lastFocus = document.activeElement;
    sh.innerHTML = '<div class="sheet-top"><span id="sheetName">' + esc(p.name) + '</span><button type="button" class="sheet-x" data-close aria-label="Cerrar"><i><svg width="12" height="12" viewBox="0 0 12 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8"/></svg></i></button></div>' +
      '<div class="sheet-in"><img class="sheet-img" src="' + esc(p.cover) + '" alt="Captura de ' + esc(p.name) + '">' +
      '<p class="kind">' + esc(p.label) + '</p><h2>' + esc(p.headline || p.name) + '</h2>' + (p.status ? '<p class="badge">' + esc(p.status) + '</p>' : '') +
      '<p class="sheet-desc">' + esc(p.desc) + '</p>' + buttons(p) + '</div>';
    sh.hidden = false;
    requestAnimationFrame(function () { sh.classList.add('open'); });
    document.body.classList.add('lock');
    var x = $('.sheet-x', sh); x && x.focus();
  }
  function closeSheet() {
    var sh = $('#sheet'); if (!sh || sh.hidden) return;
    sh.classList.remove('open'); document.body.classList.remove('lock');
    setTimeout(function () { sh.hidden = true; }, 320);
    lastFocus && lastFocus.focus && lastFocus.focus();
  }
  function initSheet() {
    var sh = $('#sheet'); if (!sh) return;
    sh.addEventListener('click', function (e) {
      if (e.target.closest('[data-close]')) closeSheet();
      else if (e.target.closest('a[href^="#"]')) closeSheet();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSheet(); });
    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-sheet]'); if (b) openSheet(b.getAttribute('data-sheet'));
    });
  }
  function openProduct(slug) { if (mobile.matches) openSheet(slug); else showInWin(slug); }

  /* ---------- RUTAS: primosclub23.com/<slug> o #<slug> ---------- */
  function initRoute() {
    var path = decodeURIComponent(location.pathname.replace(/^\/+|\/+$/g, ''));
    var p = find(path);
    if (!p) return;
    if (p.url && isExt(p.url) || (p.url && new URL(p.url, location.href).pathname !== location.pathname)) { location.replace(p.url); return; }
    openProduct(p.slug);
  }

  /* ---------- REVEAL ---------- */
  function initReveal() {
    var els = $$('.reveal');
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.01, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (e) { io.observe(e); });
    setTimeout(function () { els.forEach(function (e) { e.classList.add('in'); }); }, 6000);
  }

  /* ---------- EFECTOS AL BAJAR (estilo Apple) ----------
     Solo calcula números y los deja en variables CSS (--h, --p, --sp); el movimiento lo define mac.css. */
  function initScrollFx() {
    var root = document.documentElement, hero = $('.hero'), els = $$('.sc'), steps = $$('.steps li');
    var say = $('#sayText'), words = [];
    if (say) {
      var HL = { laboratorio: 1, 'inteligencia': 1, 'artificial:': 1 };
      say.innerHTML = say.textContent.trim().split(/\s+/).map(function (w) {
        return '<span class="w' + (HL[w.replace(/[.,]$/, '').toLowerCase()] || HL[w.toLowerCase()] ? ' hl' : '') + '">' + esc(w) + '</span>';
      }).join(' ');
      words = $$('.w', say);
    }
    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still) { words.forEach(function (w) { w.classList.add('lit'); }); steps.forEach(function (s) { s.classList.add('on'); }); return; }
    function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
    var ticking = false;
    function update() {
      ticking = false;
      var vh = window.innerHeight, y = window.scrollY;
      var max = root.scrollHeight - vh;
      root.style.setProperty('--sp', max > 0 ? (y / max).toFixed(4) : 0);
      if (hero) {
        var hh = hero.offsetHeight;
        if (pin.matches) {
          // portada fija: el progreso va de 0 a 1 mientras dura la parte fija
          if (y < hh + 200) {
            var h = clamp(y / Math.max(1, hh - vh)), e = clamp(h / .5), z = clamp((h - .5) / .5);
            e = e < .5 ? 2 * e * e : 1 - Math.pow(-2 * e + 2, 2) / 2;   // suave al empezar y al acabar
            hero.style.setProperty('--h', h.toFixed(4));
            hero.style.setProperty('--e', e.toFixed(4));
            hero.style.setProperty('--z', (z * z).toFixed(4));
          }
        } else if (y < hh + 200) hero.style.setProperty('--h', clamp(y / hh).toFixed(4));
      }
      els.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < -vh || r.top > vh * 1.5) return;
        var p = el.getAttribute('data-sc') === 'through' ? (vh - r.top) / (r.height + vh) : (vh - r.top) / (vh * .85);
        el.style.setProperty('--p', clamp(p).toFixed(4));
      });
      if (words.length) {
        var box = $('#club').getBoundingClientRect();
        var k = clamp((-box.top + vh * .15) / (box.height - vh * 1.1));
        var lit = Math.round(k * words.length);
        words.forEach(function (w, i) { w.classList.toggle('lit', i < lit); });
      }
      steps.forEach(function (s) { s.classList.toggle('on', s.getBoundingClientRect().top < vh * .62); });
    }
    // dónde está el centro de la pantalla respecto a la ventana en reposo, y cuánto debe crecer
    var pin = window.matchMedia('(min-width: 1101px)'), win = $('#win'), row = $('.hero-row');
    function measure() {
      if (!hero || !win || !row || !pin.matches) return;
      var rr = row.getBoundingClientRect(), w = win.offsetWidth, h = win.offsetHeight;
      var cx = rr.left + win.offsetLeft + w / 2, cy = rr.top + win.offsetTop + h / 2;
      var vw = document.documentElement.clientWidth, vh = window.innerHeight;
      hero.style.setProperty('--dx', (vw / 2 - cx).toFixed(1) + 'px');
      hero.style.setProperty('--dy', (vh / 2 - cy).toFixed(1) + 'px');
      hero.style.setProperty('--s1', Math.max(0, Math.min(vw * .8 / w, vh * .78 / h) - 1).toFixed(3));
    }
    function req() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
    window.addEventListener('scroll', req, { passive: true });
    window.addEventListener('resize', function () { measure(); req(); });
    measure();
    // las manchas de color de la portada siguen un poco al ratón
    if (hero) hero.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      hero.style.setProperty('--mx', (e.clientX / window.innerWidth - .5).toFixed(3));
      hero.style.setProperty('--my', (e.clientY / window.innerHeight - .5).toFixed(3));
    });
    update();
  }

  /* ---------- BARRA: se oscurece al bajar ---------- */
  function initBar() {
    var bar = $('.bar'), t = false;
    function up() { t = false; bar && bar.classList.toggle('scrolled', window.scrollY > 20); }
    window.addEventListener('scroll', function () { if (!t) { t = true; requestAnimationFrame(up); } }, { passive: true });
    up();
  }

  /* ---------- FORMULARIO DE CONTACTO ---------- */
  function initContact() {
    var f = $('#cform'); if (!f) return;
    var msg = $('#cf-msg'), send = $('#cf-send'), t = $('#cf-t');
    if (t) t.value = Date.now();
    function say(text, cls) { msg.textContent = text; msg.className = 'mail-msg' + (cls ? ' ' + cls : ''); }
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var fields = ['cf-nombre', 'cf-correo', 'cf-propuesta'].map(function (id) { return document.getElementById(id); });
      var bad = null;
      fields.forEach(function (el) {
        var v = el.value.trim(), okv = v !== '' && (el.type !== 'email' || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v));
        el.setAttribute('aria-invalid', okv ? 'false' : 'true'); if (!okv && !bad) bad = el;
      });
      if (bad) { bad.focus(); say('Revisa los campos marcados: nombre, un correo válido y tu propuesta.', 'err'); return; }
      // el envío solo funciona en el dominio real (en la vista previa no hay servidor que mande el correo)
      if (!/(^|\.)primosclub23\.com$/.test(location.hostname) && !/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
        say('Vista previa: el envío funcionará cuando la web esté en primosclub23.com.', 'err'); return;
      }
      send.disabled = true; send.textContent = 'Enviando…'; say('');
      fetch(f.getAttribute('action'), { method: 'POST', body: new FormData(f), headers: { 'Accept': 'application/json' } })
        .then(function (r) { return r.json().catch(function () { return { ok: false, error: 'No se ha podido enviar. Inténtalo más tarde.' }; }); })
        .then(function (d) {
          if (d && d.ok) { f.reset(); if (t) t.value = Date.now(); say('¡Gracias! Tu propuesta ha llegado. Te contesto pronto.', 'ok'); }
          else say((d && d.error) || 'No se ha podido enviar. Inténtalo más tarde.', 'err');
        })
        .catch(function () { say('No hay conexión. Inténtalo de nuevo en un momento.', 'err'); })
        .then(function () { send.disabled = false; send.textContent = 'Enviar'; });
    });
  }

  function init() {
    document.documentElement.classList.remove('no-js');
    safe(initWin, 'win');
    safe(initProducts, 'products');
    safe(initApps, 'apps');
    safe(initDock, 'dock');
    safe(initSheet, 'sheet');
    safe(initReveal, 'reveal');
    safe(initScrollFx, 'scrollfx');
    safe(initBar, 'bar');
    safe(initContact, 'contact');
    safe(initRoute, 'route');
    safe(function () { var y = $('#year'); if (y) y.textContent = new Date().getFullYear(); }, 'year');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
