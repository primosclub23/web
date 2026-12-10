/* =====================================================================
   primosclub23 — portada estilo crema
   Pinta las tarjetas de producto y el anillo 3D a partir de productos.js,
   mueve la portada al bajar, dibuja las líneas finas de las tarjetas
   flotantes y envía el formulario a contacto.php sin salir de la página.
   El cerebro de IA del centro está en cerebro.js.
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var P = window.PRODUCTOS || [];
  function safe(fn, name) { try { fn(); } catch (e) { if (window.console) console.warn('[' + name + ']', e); } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ext(u) { try { return new URL(u, location.href).hostname.replace(/^www\./, '') !== location.hostname.replace(/^www\./, '') && !/^#/.test(u); } catch (e) { return false; } }
  function tgt(u) { return ext(u) ? ' target="_blank" rel="noopener"' : ''; }
  var R = 450;

  /* ---------- tarjetas de «El catálogo, de cerca» ---------- */
  function initCards() {
    var box = $('#cards'); if (!box) return;
    box.innerHTML = P.map(function (p) {
      var u = p.url || '#contacto';
      return '<article class="pc rv">' +
        '<a class="shot" href="' + esc(u) + '"' + tgt(u) + '><img src="' + esc(p.cover) + '" alt="Captura de ' + esc(p.name) + '" loading="lazy"></a>' +
        '<div class="row">' + (p.icon ? '<img src="' + esc(p.icon) + '" alt="">' : '') + '<div><b>' + esc(p.name) + '</b><span>' + esc(p.label) + '</span></div></div>' +
        '<h3 class="serif">' + esc(p.headline) + '</h3><p>' + esc(p.desc) + '</p>' +
        (p.status ? '<p class="st">' + esc(p.status) + '</p>' : '') +
        '<div class="btns"><a class="pill dark" href="' + esc(u) + '"' + tgt(u) + '>' + esc(p.cta || 'Más información') + ' <span aria-hidden="true">→</span></a>' +
        (p.extra ? '<a class="pill light" href="' + esc(p.extra.href) + '"' + tgt(p.extra.href) + '>' + esc(p.extra.text) + '</a>' : '') + '</div>' +
        '</article>';
    }).join('');
  }

  /* ---------- anillo 3D: captura y etiqueta de cada producto ---------- */
  function initRing() {
    var scene = $('#scene'); if (!scene) return;
    var items = [];
    P.forEach(function (p) {
      var c = document.createElement('div'); c.className = 'it cov'; c.innerHTML = '<img src="' + esc(p.cover) + '" alt="">'; scene.appendChild(c); items.push(c);
      var t = document.createElement('div'); t.className = 'it tag';
      t.innerHTML = (p.icon ? '<img src="' + esc(p.icon) + '" alt="">' : '') + '<div><b>' + esc(p.name) + '</b><span>' + esc(p.label) + '</span></div>';
      scene.appendChild(t); items.push(t);
    });
    if (!items.length) return;
    var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var a = -.35, boost = 0, last = performance.now(), tilt = -9, tx = -9, lastY = scrollY, on = true;
    function size() { R = Math.min(450, innerWidth * .3); if (innerWidth < 760) R = Math.min(250, innerWidth * .48); }
    size(); addEventListener('resize', size);
    addEventListener('scroll', function () { boost = Math.min(2.2, boost + Math.abs(scrollY - lastY) * .004); lastY = scrollY; }, { passive: true });
    addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') tx = -9 + (e.clientY / innerHeight - .5) * -8; }, { passive: true });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { on = es[0].isIntersecting; }).observe($('#hero'));
    function frame(t) {
      var dt = Math.min(.05, (t - last) / 1000); last = t;
      if (on) {
        if (!still) a += dt * (.16 + boost); boost *= .94; tilt += (tx - tilt) * .06;
        scene.style.setProperty('--tilt', tilt.toFixed(2) + 'deg');
        items.forEach(function (el, i) {
          var th = a + i * Math.PI * 2 / items.length, x = Math.sin(th) * R, z = Math.cos(th) * R, k = (Math.cos(th) + 1) / 2;
          var y = (i % 2 ? -60 : 30) + Math.sin(th * 2) * 12;
          el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,' + z.toFixed(1) + 'px) rotateY(' + (th * 180 / Math.PI).toFixed(2) + 'deg)';
          el.style.opacity = (.25 + .75 * k).toFixed(3);
          el.style.filter = k < .5 ? 'blur(' + ((.5 - k) * 6).toFixed(2) + 'px)' : 'none';
        });
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ---------- portada al bajar (--h de 0 a 1) y menú ---------- */
  function initScroll() {
    var hero = $('#hero'), nav = $('#nav');
    function up() {
      var h = hero.offsetHeight;
      if (scrollY < h + 100) hero.style.setProperty('--h', Math.min(1, Math.max(0, scrollY / (h * .8))).toFixed(4));
      nav.classList.toggle('on', scrollY > 20);
    }
    up(); addEventListener('scroll', up, { passive: true });
  }

  /* ---------- líneas finas de las tarjetas flotantes al anillo ---------- */
  function initWires() {
    function wires() {
      var h = $('#hero').getBoundingClientRect(), s = $('#stage').getBoundingClientRect();
      var cx = s.left + s.width / 2 - h.left, cy = s.top + s.height * .55 - h.top;
      [['#f1', '#w1', -1], ['#f2', '#w2', 1]].forEach(function (w) {
        var r = $(w[0]).getBoundingClientRect(); if (!r.width) return;
        var d = w[2], x0 = r.left + r.width / 2 - h.left, y0 = r.bottom - h.top - 8, x1 = cx + d * R * .62, y1 = cy + 30;
        $(w[1]).setAttribute('d', 'M' + x0 + ',' + y0 + ' C' + x0 + ',' + (y1 + 40) + ' ' + (x1 - d * 160) + ',' + (y1 + 20) + ' ' + x1 + ',' + y1);
      });
    }
    wires(); setTimeout(wires, 600); addEventListener('resize', wires);
  }

  /* ---------- formulario: se escribe y se envía aquí mismo ---------- */
  function initContact() {
    var f = $('#cform'); if (!f) return;
    var msg = $('#cf-msg'), send = $('#cf-send'), t = $('#cf-t'), label = send.innerHTML;
    if (t) t.value = Date.now();
    function say(text, cls) { msg.textContent = text; msg.className = 'fmsg' + (cls ? ' ' + cls : ''); }
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = null;
      ['cf-nombre', 'cf-correo', 'cf-propuesta'].forEach(function (id) {
        var el = document.getElementById(id), v = el.value.trim();
        var ok = v !== '' && (el.type !== 'email' || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v));
        el.setAttribute('aria-invalid', ok ? 'false' : 'true'); if (!ok && !bad) bad = el;
      });
      if (bad) { bad.focus(); say('Rellena tu nombre, un correo válido y tu idea.', 'err'); return; }
      // el envío solo funciona en el dominio real (en una vista previa no hay servidor que mande el correo)
      if (!/(^|\.)primosclub23\.com$/.test(location.hostname) && !/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
        say('Vista previa: el envío funcionará en primosclub23.com.', 'err'); return;
      }
      send.disabled = true; send.textContent = 'Enviando…'; say('');
      fetch(f.getAttribute('action'), { method: 'POST', body: new FormData(f), headers: { 'Accept': 'application/json' } })
        .then(function (r) { return r.json().catch(function () { return { ok: false, error: 'No se ha podido enviar. Inténtalo más tarde.' }; }); })
        .then(function (d) {
          if (d && d.ok) { f.reset(); if (t) t.value = Date.now(); say('¡Gracias! Tu idea ha llegado. Te contesto pronto.', 'ok'); }
          else say((d && d.error) || 'No se ha podido enviar. Inténtalo más tarde.', 'err');
        })
        .catch(function () { say('No hay conexión. Inténtalo de nuevo en un momento.', 'err'); })
        .then(function () { send.disabled = false; send.innerHTML = label; });
    });
  }

  /* ---------- aparición al bajar ---------- */
  function initReveal() {
    var els = document.querySelectorAll('.rv');
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .15 });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------- primosclub23.com/<slug>: lleva a la landing del producto ---------- */
  function initRoute() {
    var path = decodeURIComponent(location.pathname.replace(/^\/+|\/+$/g, '')); if (!path) return;
    var p = P.filter(function (x) { return x.slug === path; })[0]; if (!p) return;
    if (p.url && new URL(p.url, location.href).pathname !== location.pathname) location.replace(p.url);
    else { var c = $('#productos'); if (c) c.scrollIntoView(); }
  }

  function init() {
    document.documentElement.classList.remove('no-js');
    safe(initRoute, 'route');
    safe(initCards, 'cards');
    safe(initRing, 'ring');
    safe(initScroll, 'scroll');
    safe(initWires, 'wires');
    safe(initContact, 'contact');
    safe(initReveal, 'reveal');
    safe(function () { $('#y').textContent = new Date().getFullYear(); }, 'year');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
