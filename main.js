/* primosclub23 — main.js (IIFE, sin módulos) */
(function () {
  'use strict';
  function safe(fn, name) { try { fn(); } catch (e) { console.warn('[init] ' + name, e); } }
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* Los productos viven en productos.js (window.PRODUCTOS) */
  var PRODUCTS = window.PRODUCTOS || [];

  /* ---------- rutas de producto ----------
     En el dominio real: primosclub23.com/<slug> (el .htaccess sirve index.html).
     En cualquier otro sitio (vista previa, archivo local): #<slug>. */
  var USE_PATHS = /(^|\.)primosclub23\.com$/.test(location.hostname) || document.documentElement.getAttribute('data-rutas') === 'si';
  function productHref(slug) { return USE_PATHS ? '/' + slug : '#' + slug; }
  // productos con landing propia (campo url): la tarjeta lleva directo allí
  function isExternal(url) { try { return new URL(url, location.href).host !== location.host; } catch (e) { return true; } }
  function linkAttrs(p) {
    if (p.url) return ' href="' + esc(p.url) + '"' + (isExternal(p.url) ? ' target="_blank" rel="noopener"' : '');
    return ' href="' + esc(productHref(p.slug)) + '" data-go="' + esc(p.slug) + '"';
  }
  function goProduct(slug) {
    if (USE_PATHS) { history.pushState({}, '', '/' + slug); window.dispatchEvent(new Event('pc:route')); }
    else location.hash = slug;
  }

  function art(type, i) {
    var O = '#ee6a3c', C = '#f1e4cf', P = '#343a43', D = '#15171b';
    var n = '<span class="num">' + String(i + 1).padStart(2, '0') + '</span>';
    var s = {
      app: '<rect x="150" y="30" width="90" height="170" rx="16" fill="' + D + '" stroke="' + P + '" stroke-width="3"/><rect x="164" y="60" width="62" height="34" rx="7" fill="' + P + '"/><rect x="164" y="102" width="28" height="28" rx="6" fill="' + O + '"/><rect x="198" y="102" width="28" height="28" rx="6" fill="' + P + '"/><rect x="164" y="166" width="62" height="18" rx="6" fill="' + O + '"/><circle cx="262" cy="70" r="26" fill="none" stroke="' + O + '" stroke-width="7"/>',
      dashboard: '<rect x="70" y="40" width="250" height="150" rx="10" fill="' + D + '" stroke="' + P + '" stroke-width="3"/><path d="M90 160 C120 140 140 150 160 120 S200 130 220 95 S270 80 300 70" fill="none" stroke="' + O + '" stroke-width="4"/><rect x="90" y="60" width="50" height="22" rx="5" fill="' + P + '"/><rect x="148" y="60" width="50" height="22" rx="5" fill="' + P + '"/><rect x="206" y="60" width="50" height="22" rx="5" fill="' + O + '"/>',
      extension: '<rect x="60" y="45" width="260" height="140" rx="10" fill="' + D + '" stroke="' + P + '" stroke-width="3"/><rect x="60" y="45" width="260" height="24" rx="10" fill="#1f2228"/><rect x="290" y="51" width="13" height="13" rx="3" fill="' + O + '"/><rect x="190" y="80" width="120" height="96" rx="9" fill="#23272e" stroke="' + P + '" stroke-width="2"/><rect x="202" y="94" width="60" height="8" rx="4" fill="' + C + '"/><rect x="202" y="114" width="40" height="7" rx="3" fill="' + P + '"/><rect x="276" y="111" width="22" height="13" rx="6" fill="' + O + '"/><rect x="202" y="136" width="40" height="7" rx="3" fill="' + P + '"/><rect x="276" y="133" width="22" height="13" rx="6" fill="' + P + '"/>',
      web: '<rect x="80" y="40" width="230" height="140" rx="8" fill="' + D + '" stroke="' + P + '" stroke-width="3"/><path d="M80 48 Q80 40 88 40 H200 L160 180 H88 Q80 180 80 172Z" fill="#1d2025"/><rect x="98" y="88" width="70" height="12" rx="3" fill="' + C + '"/><rect x="98" y="106" width="50" height="9" rx="3" fill="#8d939d"/><rect x="98" y="126" width="34" height="11" rx="3" fill="' + O + '"/><circle cx="250" cy="110" r="30" fill="none" stroke="' + O + '" stroke-width="8"/><rect x="60" y="180" width="270" height="10" rx="5" fill="' + P + '"/>',
      proyecto: '<circle cx="195" cy="110" r="60" fill="none" stroke="' + P + '" stroke-width="3" stroke-dasharray="6 8"/><circle cx="195" cy="110" r="22" fill="' + O + '"/><circle cx="135" cy="70" r="9" fill="' + C + '"/><circle cx="262" cy="80" r="9" fill="' + C + '"/><circle cx="250" cy="160" r="9" fill="' + C + '"/><path d="M135 70 L195 110 L262 80 M195 110 L250 160" stroke="' + C + '" stroke-opacity=".4" stroke-width="2"/>'
    }[type] || '';
    return n + '<svg viewBox="0 0 390 210" aria-hidden="true">' + s + '</svg>';
  }
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function initGrid() {
    var grid = $('#grid'); if (!grid || grid.querySelector('.card')) return;
    grid.innerHTML = PRODUCTS.map(function (p, i) {
      var shot = p.cover || p.image;
      return '<article class="card reveal" data-type="' + esc(p.type) + '" data-slug="' + esc(p.slug) + '">' +
        '<span class="pill card-tag">' + esc(p.status || p.label) + '</span>' +
        '<div class="card-art' + (shot ? ' has-img' + (p.cover ? ' wide' : '') : '') + '">' + (shot ? '<img src="' + esc(shot) + '" alt="Captura de ' + esc(p.name) + '" loading="lazy">' : art(p.type, i)) + '</div>' +
        '<div class="card-foot"><a class="pill card-name"' + linkAttrs(p) + '>' + esc(p.name) + '</a>' +
        '<p class="card-desc">' + esc(p.desc) + '</p><span class="card-go" aria-hidden="true">→</span></div></article>';
    }).join('');
    $$('.card', grid).forEach(function (c) {
      c.addEventListener('click', function (e) { if (e.target.closest('a')) return; c.querySelector('.card-name').click(); });
    });
    // contador en cada filtro
    $$('.chip').forEach(function (b) {
      var f = b.dataset.filter, n = PRODUCTS.filter(function (p) { return f === 'all' || p.type === f; }).length;
      if (!b.querySelector('small')) b.insertAdjacentHTML('beforeend', ' <small>' + n + '</small>');
      if (!n && f !== 'all') b.hidden = true;
    });
  }

  function filterTo(f) {
    $$('.chip').forEach(function (b) { b.classList.toggle('is-on', b.dataset.filter === f); });
    $$('.card').forEach(function (c) {
      var show = f === 'all' || c.dataset.type === f;
      c.classList.toggle('hide', !show);
      if (show) c.classList.add('in');
    });
  }
  function initFilters() {
    $$('.chip').forEach(function (b) { b.addEventListener('click', function () { filterTo(b.dataset.filter); }); });
    $$('[data-filter-link]').forEach(function (a) { a.addEventListener('click', function () { filterTo(a.dataset.filterLink); }); });
  }

  /* ---------- SLIDER DEL HERO ---------- */
  function initSlider() {
    var slides = $$('.slide'), dots = $$('.hero-index button'), bar = $('.progress i');
    if (!slides.length) return;
    var cur = 0, timer = null, DUR = 7000;
    function go(n) {
      n = (n + slides.length) % slides.length;
      slides[cur].classList.remove('is-on'); dots[cur] && dots[cur].classList.remove('is-on');
      cur = n;
      slides[cur].classList.add('is-on'); dots[cur] && dots[cur].classList.add('is-on');
      restart();
    }
    function restart() {
      clearTimeout(timer);
      if (bar) { bar.classList.remove('run'); void bar.offsetWidth; bar.classList.add('run'); }
      timer = setTimeout(function () { go(cur + 1); }, DUR);
    }
    dots.forEach(function (d) { d.addEventListener('click', function () { go(+d.dataset.go); }); });
    var prev = $('.arrow.prev'), next = $('.arrow.next');
    prev && prev.addEventListener('click', function () { go(cur - 1); });
    next && next.addEventListener('click', function () { go(cur + 1); });
    document.addEventListener('keydown', function (e) {
      if (window.scrollY > window.innerHeight * .6) return;
      if (e.key === 'ArrowRight') go(cur + 1);
      if (e.key === 'ArrowLeft') go(cur - 1);
    });
    var hero = $('.hero'), sx = null;
    hero.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    hero.addEventListener('touchend', function (e) {
      if (sx === null) return; var dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 50) go(cur + (dx < 0 ? 1 : -1)); sx = null;
    });
    document.addEventListener('visibilitychange', function () { if (document.hidden) clearTimeout(timer); else restart(); });
    // parallax con el ratón
    hero.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var x = e.clientX / window.innerWidth - .5, y = e.clientY / window.innerHeight - .5;
      hero.style.setProperty('--mx', (x * -26) + 'px'); hero.style.setProperty('--my', (y * -20) + 'px');
      hero.style.setProperty('--mx2', (x * 40) + 'px'); hero.style.setProperty('--my2', (y * 30) + 'px');
    });
    restart();
  }

  /* ---------- SCROLL: parallax, marquee, nav, pasos ---------- */
  function initScroll() {
    var par = $$('[data-speed]'), mq = $$('[data-marquee]'), nav = $('.nav');
    var steps = $$('.step'), num = $('#stepNum'), numWrap = $('.step-num i'), ticking = false;
    function update() {
      ticking = false;
      var y = window.scrollY, vh = window.innerHeight;
      nav && nav.classList.toggle('scrolled', y > 40);
      par.forEach(function (el) {
        var r = el.parentElement.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        var sp = parseFloat(el.dataset.speed) || 0;
        var base = el.classList.contains('hero-diag') || el.classList.contains('contact-diag') ? ' skewX(-24deg)' : '';
        el.style.transform = 'translateY(' + ((r.top) * sp).toFixed(1) + 'px)' + base;
      });
      mq.forEach(function (el) {
        var r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return;
        var dir = +el.dataset.marquee, p = (vh - r.top) * 0.45;
        el.style.transform = 'translateX(' + (dir < 0 ? -p : p - el.scrollWidth / 2) + 'px)';
      });
      if (steps.length && num) {
        var act = 0;
        steps.forEach(function (s, i) { if (s.getBoundingClientRect().top < vh * .55) act = i; });
        steps.forEach(function (s, i) { s.classList.toggle('active', i === act); });
        num.textContent = steps[act].dataset.step;
        numWrap && numWrap.style.setProperty('--p', ((act + 1) / steps.length).toFixed(2));
      }
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ---------- REVEAL con red de seguridad ---------- */
  function initReveal() {
    var els = $$('.reveal');
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.01, rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (e) { io.observe(e); });
    setTimeout(function () { els.forEach(function (e) { e.classList.add('in'); }); }, 6000);
  }

  /* ---------- HISTORIA: línea de tiempo + comparador ---------- */
  function initStory() {
    var tl = $('.timeline'), chaps = $$('.chap'), ticking = false;
    function upd() {
      ticking = false; if (!tl) return;
      var r = tl.getBoundingClientRect(), vh = window.innerHeight;
      var p = Math.min(1, Math.max(0, (vh * .6 - r.top) / r.height));
      tl.style.setProperty('--tl', p.toFixed(3));
      chaps.forEach(function (c) { c.classList.toggle('lit', c.getBoundingClientRect().top < vh * .6); });
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
    var cmp = $('.compare'), rng = $('.cmp-range');
    if (!cmp || !rng) return;
    function set(v) { cmp.style.setProperty('--pos', v + '%'); }
    rng.addEventListener('input', function () { set(rng.value); });
    if (!('IntersectionObserver' in window)) return;
    var done = false;
    var io = new IntersectionObserver(function (e) {
      if (!e[0].isIntersecting || done) return; done = true; io.disconnect();
      var t0 = null;
      function step(t) {
        t0 = t0 || t; var k = (t - t0) / 1600;
        if (k > 1) { set(50); rng.value = 50; return; }
        set((50 + Math.sin(k * Math.PI * 2) * 22).toFixed(1)); requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }, { threshold: 0.3 });
    io.observe(cmp);
  }

  /* ---------- FICHA DE PRODUCTO (#slug) ---------- */
  function initDetail() {
    var pd = $('#pd'); if (!pd) return;
    var lastScroll = 0;
    function find(slug) { for (var i = 0; i < PRODUCTS.length; i++) if (PRODUCTS[i].slug === slug) return i; return -1; }
    function render(i) {
      var p = PRODUCTS[i], nx = PRODUCTS[(i + 1) % PRODUCTS.length];
      var internal = /^#./.test(p.landing || '');
      var ext = p.landing && p.landing !== '#' && !internal;
      var href = internal ? (USE_PATHS ? '/' : '') + p.landing : (p.landing || '#');
      pd.innerHTML =
        '<div class="pd-bar"><a class="pd-back" href="' + (USE_PATHS ? '/#productos' : '#productos') + '" data-close>← Catálogo</a><span class="pd-count">' + String(i + 1).padStart(2, '0') + ' / ' + String(PRODUCTS.length).padStart(2, '0') + '</span></div>' +
        '<header class="pd-hero"><div class="pd-diag" aria-hidden="true"></div><span class="ghost pd-ghost" aria-hidden="true">' + esc(p.name.split(' ')[0].toUpperCase()) + '</span>' +
          '<div class="pd-text"><p class="kicker">' + esc(p.label) + ' · ' + esc(p.name) + '</p>' +
          '<h1 class="title"><b>' + esc(p.tagline[0]) + '</b><span>' + esc(p.tagline[1]) + '</span></h1>' +
          (p.status ? '<p class="badge pd-badge">' + esc(p.status) + '</p>' : '') + '<p class="lead">' + esc(p.desc) + '</p>' +
          '<a class="btn" href="' + esc(href) + '"' + (internal ? ' data-to="' + esc(p.landing.slice(1)) + '"' : '') + (ext ? ' target="_blank" rel="noopener"' : '') + '>' + esc(p.cta || 'Ir a la landing') + '</a></div>' +
          '<div class="pd-art"><span class="ring"></span>' + (p.image ? '<img class="pd-shot" src="' + esc(p.image) + '" alt="Captura de ' + esc(p.name) + '">' : '<div class="pd-art-in">' + art(p.type, i) + '</div>') + '</div></header>' +
        (p.problem ? '<section class="pd-sec pd-problem"><p class="kicker">' + esc(p.problemTitle || 'El problema') + '</p><p class="big">' + esc(p.problem) + '</p></section>' : '') +
        (p.steps ? '<section class="pd-sec"><p class="kicker">Cómo funciona</p><ol class="pd-steps">' +
          p.steps.map(function (s, k) { return '<li><span>' + String(k + 1).padStart(2, '0') + '</span><h3>' + esc(s[0]) + '</h3><p>' + esc(s[1]) + '</p></li>'; }).join('') +
        '</ol></section>' : '') +
        (p.gallery && p.gallery.length ? '<section class="pd-gal"><div class="pd-gal-head"><p class="kicker">En imágenes</p><h2 class="title sm"><b>ASÍ ES</b><span>' + esc(p.name.toUpperCase()) + '</span></h2></div>' +
          p.gallery.map(function (g, k) { return '<figure class="pd-g"><div class="pd-g-img"><img src="' + esc(g.img) + '" alt="' + esc(g.title) + '" loading="lazy"></div>' +
            '<figcaption><span>' + String(k + 1).padStart(2, '0') + '</span><div><h3>' + esc(g.title) + '</h3><p>' + esc(g.text) + '</p></div></figcaption></figure>'; }).join('') +
        '</section>' : '') +
        (p.install ? '<section class="pd-sec pd-install"><p class="kicker">Cómo se instala</p>' + (p.requirements ? '<p class="pd-req">' + esc(p.requirements) + '</p>' : '') + '<ol>' +
          p.install.map(function (s, k) { return '<li><span>' + String(k + 1).padStart(2, '0') + '</span><div><h3>' + esc(s[0]) + '</h3><p>' + esc(s[1]) + '</p></div></li>'; }).join('') +
        '</ol></section>' : '') +
        (p.features ? '<section class="pd-sec pd-feat"><p class="kicker">Qué incluye</p><ul>' + p.features.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul></section>' : '') +
        '<section class="pd-cta"><h2 class="title sm"><b>PRUÉBALO</b><span>TÚ MISMO</span></h2>' +
          '<a class="btn" href="' + esc(href) + '"' + (internal ? ' data-to="' + esc(p.landing.slice(1)) + '"' : '') + (ext ? ' target="_blank" rel="noopener"' : '') + '>' + esc(p.cta || ('Ir a la landing de ' + p.name)) + '</a>' +
          (ext || internal ? '' : '<p class="pd-note">' + (p.status ? esc(p.status) + '. El enlace se activará en cuanto esté publicada.' : 'El enlace a la landing se añadirá cuando esté publicada.') + '</p>') + (p.note ? '<p class="pd-note pd-legal">' + esc(p.note) + '</p>' : '') + (p.code ? '<p class="pd-note"><a class="pd-code" href="' + esc(p.code) + '" target="_blank" rel="noopener">Ver el código en GitHub</a></p>' : '') + '</section>' +
        '<a class="pd-next"' + linkAttrs(nx) + '><small>Siguiente producto</small><b>' + esc(nx.name) + '</b><span>→</span></a>';
    }
    function currentSlug() {
      var h = decodeURIComponent((location.hash || '').slice(1));
      if (find(h) >= 0) return h;
      if (USE_PATHS) return decodeURIComponent(location.pathname.replace(/^\/+|\/+$/g, ''));
      return h;
    }
    function close(toCatalog) {
      if (USE_PATHS) {
        history.pushState({}, '', '/' + (toCatalog ? '#productos' : ''));
        route();
        if (toCatalog) { var c = document.getElementById('productos'); if (c) c.scrollIntoView(); }
      } else location.hash = 'productos';
    }
    function route() {
      var slug = currentSlug(), i = find(slug);
      if (i < 0) {
        if (pd.classList.contains('open')) {
          pd.classList.remove('open'); document.body.classList.remove('pd-lock');
          setTimeout(function () { pd.hidden = true; }, 450);
          if (!slug) window.scrollTo(0, lastScroll);
        }
        document.title = baseTitle;
        return;
      }
      if (PRODUCTS[i].url) { location.replace(PRODUCTS[i].url); return; }   // ya no tiene ficha: a su landing
      if (!pd.classList.contains('open')) lastScroll = window.scrollY;
      render(i);
      pd.hidden = false; pd.scrollTop = 0;
      // las imágenes de la galería aparecen al llegar a ellas
      var figs = [].slice.call(pd.querySelectorAll('.pd-g'));
      if (figs.length && 'IntersectionObserver' in window) {
        var gio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); gio.unobserve(e.target); } }); }, { root: pd, threshold: 0.05 });
        figs.forEach(function (f) { gio.observe(f); });
        setTimeout(function () { figs.forEach(function (f) { f.classList.add('in'); }); }, 6000);
      } else figs.forEach(function (f) { f.classList.add('in'); });
      requestAnimationFrame(function () { pd.classList.add('open'); });
      document.body.classList.add('pd-lock');
      document.title = PRODUCTS[i].name + ' — primosclub23';
    }
    var baseTitle = document.title;
    window.addEventListener('hashchange', route);
    window.addEventListener('popstate', route);
    window.addEventListener('pc:route', route);
    // enlaces internos de la ficha y del catálogo sin recargar la página
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[data-go], a[data-close], a[data-to]');
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      e.preventDefault();
      if (a.hasAttribute('data-to')) {   // botón de la ficha que lleva a una sección de la portada (p. ej. el formulario)
        var id = a.getAttribute('data-to');
        history.pushState({}, '', (USE_PATHS ? '/' : location.pathname + location.search) + '#' + id);
        route();
        setTimeout(function () { var el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: 'smooth' }); }, 480);
        return;
      }
      if (a.hasAttribute('data-close')) close(true); else goProduct(a.getAttribute('data-go'));
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && pd.classList.contains('open')) close(true); });
    route();
  }

  /* ---------- FORMULARIO DE CONTACTO ---------- */
  function initContact() {
    var f = $('#cform'); if (!f) return;
    var msg = $('#cf-msg'), send = $('#cf-send'), t = $('#cf-t');
    if (t) t.value = Date.now();
    function say(text, cls) { msg.textContent = text; msg.className = 'cform-msg' + (cls ? ' ' + cls : ''); }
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
      send.disabled = true; send.firstChild && (send.dataset.txt = send.textContent); send.textContent = 'Enviando…'; say('');
      fetch(f.getAttribute('action'), { method: 'POST', body: new FormData(f), headers: { 'Accept': 'application/json' } })
        .then(function (r) { return r.json().catch(function () { return { ok: false, error: 'No se ha podido enviar. Inténtalo más tarde.' }; }); })
        .then(function (d) {
          if (d && d.ok) { f.reset(); if (t) t.value = Date.now(); say('¡Gracias! Tu propuesta ha llegado. Te contesto pronto.', 'ok'); }
          else say((d && d.error) || 'No se ha podido enviar. Inténtalo más tarde.', 'err');
        })
        .catch(function () { say('No hay conexión. Inténtalo de nuevo en un momento.', 'err'); })
        .then(function () { send.disabled = false; send.textContent = send.dataset.txt || 'Enviar'; });
    });
  }

  /* ---------- MENÚ MÓVIL ---------- */
  function initMenu() {
    var b = $('.menu-btn'), o = $('.menu-overlay'); if (!b || !o) return;
    function set(v) { b.setAttribute('aria-expanded', v); o.classList.toggle('open', v); o.setAttribute('aria-hidden', !v); document.body.style.overflow = v ? 'hidden' : ''; }
    b.addEventListener('click', function () { set(b.getAttribute('aria-expanded') !== 'true'); });
    $$('a', o).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
  }

  function init() {
    document.documentElement.classList.remove('no-js');
    safe(initGrid, 'grid');
    safe(initFilters, 'filters');
    safe(initSlider, 'slider');
    safe(initScroll, 'scroll');
    safe(initReveal, 'reveal');
    safe(initMenu, 'menu');
    safe(initContact, 'contact');
    safe(initStory, 'story');
    safe(initDetail, 'detail');
    safe(function () { var y = $('#year'); if (y) y.textContent = new Date().getFullYear(); }, 'year');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
