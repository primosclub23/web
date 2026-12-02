/* =====================================================================
   primosclub23 — Escena inicial "Todo empieza aquí"
   Pinta en un <canvas> el fotograma que toca según el scroll.
   Los fotogramas salen de dos vídeos: libreta → despiece → producto.
   Script clásico (IIFE), sin dependencias.
   ===================================================================== */
(function () {
  'use strict';
  var root = document.querySelector('.jr');
  if (!root) return;
  var canvas = root.querySelector('.jr-canvas'), ctx = canvas && canvas.getContext('2d');
  if (!ctx) return;
  var sticky = root.querySelector('.jr-sticky');
  var steps = [].slice.call(root.querySelectorAll('.jr-step'));
  var labels = [].slice.call(root.querySelectorAll('.jr-labels li'));
  var rail = [].slice.call(root.querySelectorAll('.jr-rail span'));
  var loadEl = root.querySelector('.jr-load');

  var TOTAL = +root.dataset.frames;
  var SEGS = (root.dataset.segs || '61,121').split(',').map(Number);  // dónde acaban el dibujo y el despiece
  var SEG0 = SEGS[0], SEG = SEGS[1];
  var EXT = root.dataset.ext || 'webp';
  var mobile = window.matchMedia('(max-width: 820px)').matches;
  var PATH = mobile ? root.dataset.pathM : root.dataset.path;
  var BG = root.dataset.bg || '#15171b';

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(x) { return x * x * (3 - 2 * x); }
  function seg(p, a, b) { return clamp((p - a) / (b - a), 0, 1); }
  function name(i) { return PATH + String(i + 1).padStart(4, '0') + '.' + EXT; }

  /* ---------- carga de fotogramas: primero el 1º, luego uno de cada 6, luego el resto ---------- */
  var frames = new Array(TOTAL), loaded = 0, order = [], seen = {};
  function push(i) { if (i >= 0 && i < TOTAL && !seen[i]) { seen[i] = 1; order.push(i); } }
  push(0); push(SEG0 - 1); push(SEG - 1); push(TOTAL - 1);
  for (var s = 6; s >= 1; s = s === 6 ? 3 : s === 3 ? 1 : 0) { for (var k = 0; k < TOTAL; k += s) push(k); if (s === 1) break; }
  var running = 0, next = 0, MAXPAR = 6;
  function pump() {
    while (running < MAXPAR && next < order.length) {
      (function (i) {
        var img = new Image(); running++;
        img.decoding = 'async';
        img.onload = function () { frames[i] = img; loaded++; running--; if (i === 0) firstReady(); progressText(); wake(); pump(); };
        img.onerror = function () { running--; pump(); };
        img.src = name(i);
      })(order[next++]);
    }
  }
  function progressText() { if (loadEl) loadEl.textContent = loaded < TOTAL ? 'Cargando ' + Math.round(loaded / TOTAL * 100) + '%' : ''; }
  function firstReady() { root.classList.add('ready'); resize(); }
  // la libreta sin lápiz: se ve mientras el lápiz de la portada baja (ver pencil.js)
  var blank = new Image(); blank.decoding = 'async';
  blank.onload = function () { blankOk = true; wake(); };
  var blankOk = false; blank.src = PATH + 'libreta-sin-lapiz.' + EXT;
  pump();

  /* ---------- tamaño del lienzo ---------- */
  var W = 0, H = 0, DPR = 1;
  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = sticky.clientWidth; H = sticky.clientHeight;
    canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
    lastDrawn = ''; wake();
  }
  window.addEventListener('resize', function () { mobile = window.matchMedia('(max-width: 820px)').matches; resize(); });

  /* encuadre: en ordenador llena la pantalla; en móvil se ve la parte derecha (el objeto) arriba.
     fp (0→1) es el avance hacia el producto final: la imagen se aparta para dejar sitio al texto. */
  function layout(iw, ih, fp) {
    var s, dx, dy;
    if (W / H < 0.9) {               // vertical (móvil)
      var frac = 0.58 + 0.22 * fp;   // parte del ancho de la imagen que se ve (al final, más para que quepa el móvil)
      s = W / (iw * frac);
      dx = W - iw * s * (0.96 + 0.03 * fp);
      dy = Math.max(60, H * 0.3 - ih * s / 2);
    } else {
      s = Math.max(W / iw, H / ih) * (1 - 0.08 * fp);
      dx = (W - iw * s) * 0.62 + W * 0.16 * fp;
      dy = (H - ih * s) / 2;
    }
    return { s: s, dx: dx, dy: dy };
  }

  /* ---------- guion: qué fotograma toca en cada punto del scroll ----------
     0–3 %   el lápiz acaba de aterrizar en la libreta en blanco
     3–26 %  el lápiz dibuja el boceto ("Todo empieza aquí")
     26–30 % quieto con el boceto terminado
     30–52 % la idea se despieza mientras se cuenta la historia
     52–64 % quieto con las piezas flotando: las etiquetas aparecen una tras otra
     64–92 % todo encaja en el móvil y el portátil
     92–100% quieto en el producto (botones)                               */
  var P = { d0: 0.03, d1: 0.26, v1a: 0.30, v1b: 0.52, v2a: 0.64, v2b: 0.92 };
  // en qué tramo del scroll se ve cada texto (en el mismo orden que en el HTML)
  var STEPS = [[0, 0.28], [0.30, 0.41], [0.42, 0.52], [0.53, 0.645], [0.66, 0.88], [0.90, 1.01]];
  function frameAt(p) {
    if (p < P.d0) return 0;
    if (p < P.d1) return Math.round(ease(seg(p, P.d0, P.d1)) * (SEG0 - 1));
    if (p < P.v1a) return SEG0 - 1;
    if (p < P.v1b) return SEG0 - 1 + Math.round(ease(seg(p, P.v1a, P.v1b)) * (SEG - SEG0));
    if (p < P.v2a) return SEG - 1;
    if (p < P.v2b) return SEG - 1 + Math.round(ease(seg(p, P.v2a, P.v2b)) * (TOTAL - SEG));
    return TOTAL - 1;
  }
  function nearestLoaded(i) {
    if (frames[i]) return i;
    for (var d = 1; d < TOTAL; d++) { if (frames[i - d]) return i - d; if (frames[i + d]) return i + d; }
    return -1;
  }

  var lastDrawn = '', lastStep = -1, lastLab = null;
  function draw(p) {
    var pen = window.PC_PENCIL, useBlank = pen && !pen.landed && blankOk;   // el lápiz aún no ha llegado
    var want = frameAt(p), i = useBlank ? -2 : nearestLoaded(want);
    var fp = ease(seg(p, P.v2a + 0.02, P.v2b + 0.02));
    var key = i + ':' + fp.toFixed(3) + ':' + W + 'x' + H;
    if ((i >= 0 || i === -2) && key !== lastDrawn) {
      var img = i === -2 ? blank : frames[i], iw = img.naturalWidth, ih = img.naturalHeight, L = layout(iw, ih, fp);
      var dw = iw * L.s, dh = ih * L.s;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
      ctx.drawImage(img, L.dx, L.dy, dw, dh);
      // funde los bordes de la imagen con el fondo cuando queda hueco
      fadeEdge(L.dx, 0, L.dx + 140, 0, L.dx > 0);
      fadeEdge(0, L.dy, 0, L.dy + 90, L.dy > 0);
      fadeEdge(0, L.dy + dh, 0, L.dy + dh - 120, L.dy + dh < H);
      lastDrawn = key;
      placeLabels(L, iw, ih);
    }
    // textos
    var st = -1;
    for (var q = 0; q < STEPS.length; q++) if (p >= STEPS[q][0] && p < STEPS[q][1]) st = q;
    if (st !== lastStep) { lastStep = st; steps.forEach(function (s, k) { s.classList.toggle('on', k === st); }); }
    // las etiquetas aparecen de una en una mientras se lee "Pieza a pieza"
    var labKey = '';
    labels.forEach(function (l, k) { var on = p > 0.525 + k * 0.018 && p < 0.645; labKey += on ? 1 : 0; l.classList.toggle('on', on); });
    lastLab = labKey;
    root.style.setProperty('--jr-p', p.toFixed(3));
    var r = p < P.v1a ? 0 : p < P.v2a ? 1 : 2;
    rail.forEach(function (s, k) { s.classList.toggle('on', k === r); });
  }
  function fadeEdge(x0, y0, x1, y1, on) {
    if (!on) return;
    var g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, BG); g.addColorStop(1, 'rgba(21,23,27,0)');
    ctx.fillStyle = g;
    if (x1 !== x0) ctx.fillRect(Math.min(x0, x1), 0, Math.abs(x1 - x0), H);
    else ctx.fillRect(0, Math.min(y0, y1), W, Math.abs(y1 - y0));
    if (x1 !== x0) { ctx.fillStyle = BG; ctx.fillRect(0, 0, Math.max(0, x0), H); }
  }
  function placeLabels(L, iw, ih) {
    labels.forEach(function (l) {
      l.style.left = (L.dx + (+l.dataset.x) * iw * L.s).toFixed(1) + 'px';
      l.style.top = (L.dy + (+l.dataset.y) * ih * L.s).toFixed(1) + 'px';
    });
  }

  /* ---------- seguimiento del scroll (medido en vivo, suavizado) ---------- */
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cur = 0, target = 0, raf = 0, last = performance.now();
  function measure() {
    var r = root.getBoundingClientRect(), span = r.height - (window.innerHeight || H);
    target = span > 0 ? clamp(-r.top / span, 0, 1) : 0;
  }
  function frame(now) {
    raf = 0; measure();
    var dt = Math.min(0.1, Math.max(0, now - last) / 1000); last = now;
    cur += (target - cur) * (reduce ? 1 : 1 - Math.exp(-dt * 10));
    if (Math.abs(target - cur) < 0.0004) cur = target;
    draw(cur);
    if (cur !== target) raf = requestAnimationFrame(frame);
  }
  function wake() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  window.PC_JR_WAKE = wake;
  document.addEventListener('scroll', wake, { passive: true, capture: true });
  window.addEventListener('load', wake);
  resize(); measure(); cur = target; wake();
})();
