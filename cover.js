/* =====================================================================
   primosclub23 — PORTADA: las letras salen volando con el scroll
   y el lápiz baja hacia la escena de la libreta.
   ===================================================================== */
(function () {
  'use strict';
  var root = document.querySelector('.cv');
  if (!root) return;
  var back = [].slice.call(root.querySelectorAll('.cv-back .cv-l'));
  var front = [].slice.call(root.querySelectorAll('.cv-front .cv-l'));
  var pencil = root.querySelector('.cv-pencil');

  // dirección de salida de cada letra: hacia fuera desde el centro, con algo de azar fijo
  function rnd(i, k) { var x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); }
  var VEC = back.map(function (el, i) {
    var line = el.parentElement.classList.contains('l2') ? 1 : 0;
    var col = +el.dataset.i, n = el.parentElement.children.length;
    var side = (col - (n - 1) / 2) / ((n - 1) / 2);              // -1 izquierda … 1 derecha
    return {
      x: side * (35 + rnd(i, 1) * 30) + (rnd(i, 2) - .5) * 12,   // vw
      y: (line ? 1 : -1) * (25 + rnd(i, 3) * 35),                 // vh
      r: (rnd(i, 4) - .5) * 90,                                   // grados
      d: rnd(i, 5) * 0.25                                         // retraso relativo
    };
  });

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(x) { return x * x * (3 - 2 * x); }
  var cur = 0, target = 0, raf = 0, last = performance.now();
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function measure() {
    var r = root.getBoundingClientRect(), span = r.height - window.innerHeight;
    target = span > 0 ? clamp(-r.top / span, 0, 1) : 0;
  }
  function render(p) {
    root.style.setProperty('--cv-p', p.toFixed(3));
    for (var i = 0; i < back.length; i++) {
      var v = VEC[i], k = ease(clamp((p - v.d * 0.5) / (1 - v.d * 0.5), 0, 1));
      var t = k === 0 ? '' : 'translate(' + (v.x * k).toFixed(2) + 'vw,' + (v.y * k).toFixed(2) + 'vh) rotate(' + (v.r * k).toFixed(1) + 'deg) scale(' + (1 + k * .25).toFixed(3) + ')';
      var o = (1 - k * 1.15).toFixed(3);
      back[i].style.transform = t; back[i].style.opacity = o;
      if (front[i]) { front[i].style.transform = t; front[i].style.opacity = o; }
    }
    if (pencil) {
      // el lápiz cae hacia abajo y sale del todo de la pantalla antes de que empiece la libreta
      var q = ease(clamp(p * 1.15, 0, 1));
      pencil.style.setProperty('--py', (q * 120).toFixed(2) + 'vh');
      pencil.style.setProperty('--px', (q * -10).toFixed(2) + 'vw');
      pencil.style.setProperty('--pr', (q * -18).toFixed(2) + 'deg');
      pencil.style.setProperty('--ps', (1 - q * 0.3).toFixed(3));
      pencil.style.opacity = p > 0 ? (1 - ease(clamp((p - 0.55) / 0.35, 0, 1))).toFixed(3) : '';
    }
  }
  function frame(now) {
    raf = 0; measure();
    var dt = Math.min(0.1, Math.max(0, now - last) / 1000); last = now;
    cur += (target - cur) * (reduce ? 1 : 1 - Math.exp(-dt * 10));
    if (Math.abs(target - cur) < 0.0005) cur = target;
    render(cur);
    if (cur !== target) raf = requestAnimationFrame(frame);
  }
  function wake() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  document.addEventListener('scroll', wake, { passive: true, capture: true });
  window.addEventListener('resize', wake);
  measure(); cur = target; render(cur);
})();
