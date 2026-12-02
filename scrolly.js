/* =====================================================================
   primosclub23 — Scrollytelling "De la idea al producto"
   GSAP + ScrollTrigger (scrub) + morphing SVG propio (superelipse).
   Script clásico (IIFE), sin módulos. Si GSAP no carga, usa scroll nativo.
   ===================================================================== */
(function () {
  'use strict';

  var root = document.querySelector('.ss');
  if (!root) return;
  var svg = root.querySelector('.ss-svg');
  var stepsWrap = root.querySelector('.ss-steps');
  var steps = [].slice.call(root.querySelectorAll('.ss-step'));
  if (!svg || !stepsWrap || !steps.length) return;

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isMobile = function () { return window.innerWidth <= 900; };

  /* ---------- utilidades ---------- */
  var q = function (s) { return svg.querySelector(s); };
  var qa = function (s) { return [].slice.call(svg.querySelectorAll(s)); };
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(x) { return x * x * (3 - 2 * x); } // smoothstep
  function seg(p, a, b) { return ease(clamp((p - a) / (b - a), 0, 1)); } // 0→1 entre a y b
  function lerp(a, b, t) { return a + (b - a) * t; }
  function mixHex(c1, c2, t) {
    var a = parseInt(c1.slice(1), 16), b = parseInt(c2.slice(1), 16);
    var r = Math.round(lerp(a >> 16, b >> 16, t)), g = Math.round(lerp((a >> 8) & 255, (b >> 8) & 255, t)), bl = Math.round(lerp(a & 255, b & 255, t));
    return 'rgb(' + r + ',' + g + ',' + bl + ')';
  }

  /* ---------- forma central: superelipse que se deforma ----------
     a,b = semiejes · n = 2 círculo → n alto rectángulo redondeado
     w = "vida" orgánica (ondulación) · rot = giro en grados        */
  var C = { x: 200, y: 220 };
  var SHAPES = [
    { a: 96, b: 96, n: 2.0, w: 1, rot: 0 },    // 01 chispa orgánica
    { a: 120, b: 120, n: 8, w: 0, rot: 0 },    // 02 boceto / wireframe
    { a: 126, b: 126, n: 5, w: 0, rot: 0 },    // 03 módulos / nodos
    { a: 130, b: 165, n: 12, w: 0, rot: 0 }    // 04 tarjeta de producto
  ];
  var N_PTS = isMobile() ? 72 : 120;

  function shapeAt(p) {
    var i = Math.min(2, Math.floor(p)), t = ease(clamp(p - i, 0, 1));
    var A = SHAPES[i], B = SHAPES[i + 1];
    return { a: lerp(A.a, B.a, t), b: lerp(A.b, B.b, t), n: lerp(A.n, B.n, t), w: lerp(A.w, B.w, t), rot: lerp(A.rot, B.rot, t) };
  }
  function corePath(s, time) {
    var d = '', e = 2 / s.n, rr = s.rot * Math.PI / 180, cr = Math.cos(rr), sr = Math.sin(rr);
    for (var k = 0; k < N_PTS; k++) {
      var th = (k / N_PTS) * Math.PI * 2, c = Math.cos(th), si = Math.sin(th);
      var x = s.a * (c < 0 ? -1 : 1) * Math.pow(Math.abs(c), e);
      var y = s.b * (si < 0 ? -1 : 1) * Math.pow(Math.abs(si), e);
      if (s.w > 0.001) {
        var wob = 1 + s.w * (0.05 * Math.sin(3 * th + time) + 0.035 * Math.sin(5 * th - time * 1.3) + 0.02 * Math.sin(2 * th + time * 0.7));
        x *= wob; y *= wob;
      }
      var X = C.x + x * cr - y * sr, Y = C.y + x * sr + y * cr;
      d += (k ? 'L' : 'M') + X.toFixed(1) + ',' + Y.toFixed(1);
    }
    return d + 'Z';
  }

  /* ---------- elementos ---------- */
  var el = {
    halo: q('.ss-halo'), spark: q('.ss-spark'), shine: q('.ss-shine'),
    coreA: q('.ss-core-a'), coreB: q('.ss-core-b'), coreS: q('.ss-core-s'),
    dots: q('.ss-dots'), wire: qa('.ss-wire .ss-draw'), wireG: q('.ss-wire'), handles: q('.ss-handles'), dim: q('.ss-dim-t'),
    links: qa('.ss-links line'), linksG: q('.ss-links'),
    mods: qa('.ss-mods .ss-mod'), modsG: q('.ss-mods'),
    nodes: qa('.ss-nodes circle'), pulses: qa('.ss-pulses circle'),
    ui: qa('.ss-ui > *'), uiG: q('.ss-ui'), chart: q('.ss-chart'), shadow: q('.ss-shadow')
  };
  var meterN = root.querySelector('.ss-meter-n'), meterL = root.querySelector('.ss-meter-l');
  var LABELS = ['La idea', 'El concepto', 'La construcción', 'El producto'];

  // destinos de los nodos en la fase 03 (centros de los módulos)
  var NODE_T = el.mods.map(function (m) {
    return { x: +m.getAttribute('x') + +m.getAttribute('width') / 2, y: +m.getAttribute('y') + +m.getAttribute('height') / 2 };
  });
  // posiciones de órbita en la fase 01
  var ORBIT = el.nodes.map(function (_, i) { return { ang: (i / el.nodes.length) * Math.PI * 2 + i * 0.37, rad: 140 + (i % 3) * 14, sp: 0.18 + (i % 4) * 0.05 }; });
  var LINKS = el.links.map(function (l) { return [+l.getAttribute('x1'), +l.getAttribute('y1'), +l.getAttribute('x2'), +l.getAttribute('y2')]; });

  function setOp(node, v) { if (node) node.style.opacity = v.toFixed(3); }
  function setDraw(node, v) { if (node) node.style.strokeDashoffset = (1 - v).toFixed(3); }

  /* ---------- pintar un estado (p de 0 a 3) ---------- */
  var lastStep = -1;
  function render(p, time) {
    var s = shapeAt(p), d = corePath(s, time);
    el.coreA.setAttribute('d', d); el.coreB.setAttribute('d', d); el.coreS.setAttribute('d', d);

    // 01 · la chispa
    var idea = 1 - seg(p, 0.15, 0.85);
    setOp(el.coreA, idea);
    setOp(el.halo, idea * (0.85 + 0.15 * Math.sin(time * 1.6)));
    setOp(el.shine, idea * 0.45);
    if (el.spark) {
      setOp(el.spark, idea);
      el.spark.setAttribute('transform', 'rotate(' + (time * 18 % 360).toFixed(1) + ' 200 220) translate(200 220) scale(' + (0.9 + 0.1 * Math.sin(time * 2.2)).toFixed(3) + ') translate(-200 -220)');
    }

    // 02 · boceto
    var concept = seg(p, 0.35, 1.0), conceptOut = 1 - seg(p, 1.45, 2.0);
    setOp(el.coreS, Math.min(seg(p, 0.2, 0.8), 1 - seg(p, 2.55, 2.95)));
    el.coreS.style.stroke = mixHex('#f1e4cf', '#5a626e', seg(p, 1.3, 2.0));
    setOp(el.dots, 0.55 * concept * (1 - seg(p, 1.6, 2.3)));
    el.wire.forEach(function (w, i) { setDraw(w, seg(p, 0.35 + i * 0.015, 0.82 + i * 0.015)); });
    setOp(el.dim, seg(p, 0.6, 0.95));
    setOp(el.wireG, conceptOut);
    setOp(el.handles, seg(p, 0.75, 1.0) * conceptOut);

    // 03 · construcción
    var buildOut = 1 - seg(p, 2.4, 2.85);
    el.links.forEach(function (l, i) { setDraw(l, seg(p, 1.4 + i * 0.02, 1.75 + i * 0.02)); });
    setOp(el.linksG, buildOut);
    el.mods.forEach(function (m, i) {
      var k = seg(p, 1.3 + i * 0.04, 1.65 + i * 0.04), t = NODE_T[i];
      m.setAttribute('transform', 'translate(' + t.x + ' ' + t.y + ') scale(' + k.toFixed(3) + ') translate(' + (-t.x) + ' ' + (-t.y) + ')');
    });
    setOp(el.modsG, buildOut);
    var toGrid = seg(p, 1.15, 1.95);
    el.nodes.forEach(function (n, i) {
      var o = ORBIT[i], a = o.ang + time * o.sp, t = NODE_T[i % NODE_T.length];
      var ox = C.x + Math.cos(a) * o.rad, oy = C.y + Math.sin(a) * o.rad * 0.92;
      n.setAttribute('cx', lerp(ox, t.x, toGrid).toFixed(1));
      n.setAttribute('cy', lerp(oy, t.y, toGrid).toFixed(1));
      n.setAttribute('r', lerp(2.6, 4.5, toGrid).toFixed(2));
      n.style.opacity = (Math.min(1, 0.35 + toGrid + idea * 0.55) * buildOut).toFixed(3);
    });
    var pulseOp = seg(p, 1.8, 2.1) * buildOut;
    el.pulses.forEach(function (c, i) {
      var L = LINKS[Math.abs(i * 5 + Math.floor(time * 0.9 + i)) % LINKS.length], f = Math.abs(time * 0.9 + i) % 1;
      c.setAttribute('cx', lerp(L[0], L[2], f).toFixed(1));
      c.setAttribute('cy', lerp(L[1], L[3], f).toFixed(1));
      c.style.opacity = pulseOp.toFixed(3);
    });

    // 04 · producto
    var prod = seg(p, 2.35, 2.9);
    setOp(el.coreB, prod);
    setOp(el.shadow, prod);
    el.ui.forEach(function (u, i) {
      var k = seg(p, 2.5 + i * 0.03, 2.85 + i * 0.03);
      u.style.opacity = k.toFixed(3);
      u.style.transform = 'translateY(' + ((1 - k) * 10).toFixed(1) + 'px)';
    });
    setDraw(el.chart, seg(p, 2.7, 3.0));

    // halo de fondo y contador
    root.style.setProperty('--ss-glow', (0.12 + 0.14 * idea + 0.1 * prod).toFixed(3));
    root.style.setProperty('--ss-prog', (p / 3).toFixed(3));
    var st = Math.round(p);
    if (st !== lastStep) {
      lastStep = st;
      steps.forEach(function (s, i) { s.classList.toggle('is-on', i === st); });
      if (meterN) meterN.textContent = '0' + (st + 1);
      if (meterL) meterL.textContent = LABELS[st];
    }
  }

  /* ---------- prefers-reduced-motion ----------
     El objeto sigue cambiando con el scroll (lo controla quien lee),
     pero se apaga todo lo que se mueve solo: respiración, órbitas,
     pulsos e inclinación con el ratón. */

  /* ---------- progreso con mesetas: la forma "se queda quieta" en cada apartado ---------- */
  function plateau(x) {
    var qv = clamp(x, 0, 1) * 3, k = Math.floor(qv), f = qv - k;
    if (k >= 3) return 3;
    return k + ease(clamp((f - 0.18) / 0.64, 0, 1));
  }

  /* ---------- seguimiento del scroll ----------
     En cada fotograma se mide dónde está la sección en pantalla en ese momento
     (getBoundingClientRect). No depende de posiciones calculadas al cargar, así
     que funciona aunque el visor cambie de tamaño, en móvil, en tablet o dentro
     de un marco. El valor se suaviza para que la transformación sea fluida. */
  var state = { x: 0 }, target = 0, visible = true, raf = 0, t0 = performance.now(), last = t0;
  function measure() {
    var r = stepsWrap.getBoundingClientRect(), vh = window.innerHeight || document.documentElement.clientHeight;
    var span = r.height - vh;
    target = span > 0 ? clamp(-r.top / span, 0, 1) : 0;
  }
  function frame(now) {
    raf = 0;
    measure();
    var dt = Math.min(0.1, Math.max(0, now - last) / 1000); last = now;
    // suavizado independiente de los fps (equivale a un scrub de ~0,5 s); sin suavizado si se pide menos movimiento
    var k = reduce ? 1 : 1 - Math.exp(-dt * 9);
    state.x += (target - state.x) * k;
    if (Math.abs(target - state.x) < 0.0003) state.x = target;
    render(plateau(state.x), reduce ? 0 : Math.max(0, now - t0) / 1000);
    // con movimiento normal el bucle sigue mientras la sección está a la vista (la chispa respira, los pulsos corren);
    // con movimiento reducido solo se pinta cuando cambia el scroll
    if (visible && (!reduce || state.x !== target)) raf = requestAnimationFrame(frame);
  }
  function wake() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; if (visible) wake(); }, { rootMargin: '200px 0px' }).observe(root);
  }
  // cualquier scroll (de la ventana o de un contenedor) y cualquier cambio de tamaño despiertan la animación
  document.addEventListener('scroll', wake, { passive: true, capture: true });
  window.addEventListener('resize', wake);
  window.addEventListener('load', wake);

  // microinteracción con GSAP: el objeto se inclina levemente siguiendo al ratón
  if (window.gsap && !reduce && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var rx = gsap.quickTo(svg, 'rotationX', { duration: 0.8, ease: 'power3' });
    var ry = gsap.quickTo(svg, 'rotationY', { duration: 0.8, ease: 'power3' });
    gsap.set(svg, { transformPerspective: 900 });
    root.addEventListener('pointermove', function (e) {
      rx((e.clientY / window.innerHeight - 0.5) * -10);
      ry((e.clientX / window.innerWidth - 0.5) * 12);
    });
    root.addEventListener('pointerleave', function () { rx(0); ry(0); });
  }

  measure(); state.x = target;
  wake();
})();
