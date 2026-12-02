/* =====================================================================
   primosclub23 — EL LÁPIZ CONTINUO
   Un solo lápiz de la portada a la libreta: empieza cruzando las letras,
   baja con el scroll y aterriza exactamente donde está el lápiz del
   primer fotograma de la escena "La idea". Ahí el lápiz del vídeo toma
   el relevo (misma postura) y dibuja el boceto. Nunca hay dos lápices
   a la vez ni un momento sin lápiz.

   - Mientras se ven las letras se usa .cv-pencil (está entre las dos capas
     de letras, para que pase por detrás de la O y de la U).
   - Después se usa .pencil-fly (fijo, por encima de todo) hasta aterrizar.
   - La escena pinta la libreta SIN lápiz hasta que aterriza (window.PC_PENCIL.landed).
   ===================================================================== */
(function () {
  'use strict';
  var cover = document.querySelector('.cv'), jr = document.querySelector('.jr');
  var inner = document.querySelector('.cv-pencil'), fly = document.querySelector('.pencil-fly:not(.pencil-real):not(.pencil-real-sh)');
  // el lápiz recortado del propio vídeo (y su sombra): es el que aterriza, idéntico al del fotograma 1
  var realSh = document.querySelector('.pencil-real-sh');
  var sticky = jr && jr.querySelector('.jr-sticky');
  var api = window.PC_PENCIL = { landed: true, handoff: 1 };
  if (!cover || !jr || !inner || !fly || !realSh || !sticky) return;
  api.landed = false;

  // geometría del recorte del lápiz (lapiz.webp, 1800x1022): punta y extremo de la goma, en fracción
  // lapiz.webp (2400x2193) es el lápiz del vídeo recortado y ampliado: el mismo en portada, caída y aterrizaje
  var BW = 1000, BH = BW * 2193 / 2400;
  var TIP_L = { x: 2.2 / 2400 * BW, y: 2187 / 2193 * BH }, END_L = { x: 2377.3 / 2400 * BW, y: 77.1 / 2193 * BH };
  var A0 = Math.atan2(END_L.y - TIP_L.y, END_L.x - TIP_L.x), LEN0 = Math.hypot(END_L.x - TIP_L.x, END_L.y - TIP_L.y);
  // dónde está el lápiz en el 1er fotograma de la escena (vídeo 1920x1080)
  var TIP_F = { x: 1250.2 / 1920, y: 380.3 / 1080 }, END_F = { x: 1652.2 / 1920, y: 28.9 / 1080 };
  [inner, fly].forEach(function (el) {
    el.style.width = BW + 'px'; el.style.height = BH + 'px';
    el.style.transformOrigin = TIP_L.x + 'px ' + TIP_L.y + 'px';
  });

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(x) { return x * x * (3 - 2 * x); }
  function seg(p, a, b) { return clamp((p - a) / (b - a), 0, 1); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function isMobile() { return window.innerWidth <= 820; }

  /* postura en la portada (misma colocación que tenía el lápiz grande cruzando las letras) */
  function coverPose(W, H) {
    var w, left, top;
    if (isMobile()) { w = 1.85 * W; left = 0.50 * W - 0.5 * w; top = 0.43 * H - 0.52 * (w * 1022 / 1800); }
    else { w = Math.min(1.06 * W, 1.70 * H); left = 0.52 * W - 0.5 * w; top = 0.54 * H - 0.52 * (w * 1022 / 1800); }
    var h = w * 1022 / 1800;
    return { tx: left + 0.0011 * w, ty: top + 0.9922 * h, ex: left + 0.9989 * w, ey: top + 0.0783 * h };
  }
  /* postura del lápiz del 1er fotograma, tal y como lo pinta la escena (mismo encuadre que journey.js) */
  function scenePose(W, H, stickyTop) {
    var iw = 16, ih = 9, s, dx, dy;            // proporción 16:9 de los fotogramas
    if (W / H < 0.9) { s = W / (iw * 0.58); dx = W - iw * s * 0.96; dy = Math.max(60, H * 0.3 - ih * s / 2); }
    else { s = Math.max(W / iw, H / ih); dx = (W - iw * s) * 0.62; dy = (H - ih * s) / 2; }
    return { tx: dx + TIP_F.x * iw * s, ty: stickyTop + dy + TIP_F.y * ih * s,
             ex: dx + END_F.x * iw * s, ey: stickyTop + dy + END_F.y * ih * s };
  }
  // el lápiz del vídeo se ve más grueso por la perspectiva: al bajar, el recorte gana grosor (THICK)
  var THICK = 1;   // ya es el mismo lápiz: no hace falta engordarlo
  // recorte del vídeo: 550x560 px del fotograma 1920x1080 (desde x=1150, y=0)
  var RT = { x: 1247 - 1150, y: 382 }, RE = { x: 1648 - 1150, y: 38 };
  var RA = Math.atan2(RE.y - RT.y, RE.x - RT.x), RL = Math.hypot(RE.x - RT.x, RE.y - RT.y);
  [realSh].forEach(function (el) { el.style.width = '550px'; el.style.height = '560px'; el.style.transformOrigin = RT.x + 'px ' + RT.y + 'px'; });
  function placeReal(el, P) {
    var ang = Math.atan2(P.ey - P.ty, P.ex - P.tx), len = Math.hypot(P.ex - P.tx, P.ey - P.ty);
    el.style.transform = 'translate(' + (P.tx - RT.x).toFixed(2) + 'px,' + (P.ty - RT.y).toFixed(2) + 'px) rotate(' +
      ((ang - RA) * 180 / Math.PI).toFixed(3) + 'deg) scale(' + (len / RL).toFixed(5) + ')';
  }
  function place(el, P, k) {
    var ang = Math.atan2(P.ey - P.ty, P.ex - P.tx), len = Math.hypot(P.ex - P.tx, P.ey - P.ty), sx = len / LEN0;
    el.style.transform = 'translate(' + (P.tx - TIP_L.x).toFixed(1) + 'px,' + (P.ty - TIP_L.y).toFixed(1) + 'px) rotate(' +
      ((ang - A0) * 180 / Math.PI).toFixed(2) + 'deg) rotate(' + (A0 * 180 / Math.PI).toFixed(2) + 'deg) scale(' + sx.toFixed(4) + ',' +
      (sx * lerp(1, THICK, k)).toFixed(4) + ') rotate(' + (-A0 * 180 / Math.PI).toFixed(2) + 'deg)';
  }

  var raf = 0;
  function frame() {
    raf = 0;
    var W = window.innerWidth, H = window.innerHeight;
    var cr = cover.getBoundingClientRect(), jrr = jr.getBoundingClientRect(), st = sticky.getBoundingClientRect().top;
    var span = jrr.top - cr.top;                                  // distancia entre el inicio de la portada y el de la escena
    var t = span > 0 ? clamp(-cr.top / span, 0, 1) : 1;          // 0 = portada arriba · 1 = escena fijada
    var A = coverPose(W, H), B = scenePose(W, H, st);
    var k = ease(seg(t, 0.12, 1));                                // al principio se queda cruzando las letras
    var arc = Math.sin(Math.PI * k) * H * 0.06;                   // pequeña curva en la caída
    var P = { tx: lerp(A.tx, B.tx, k), ty: lerp(A.ty, B.ty, k) + arc, ex: lerp(A.ex, B.ex, k), ey: lerp(A.ey, B.ey, k) + arc };
    place(inner, P, k); place(fly, P, k); placeReal(realSh, P);
    // la sombra real aparece al acercarse al papel y la sombra de "estudio" de la portada se apaga
    var shOp = ease(seg(k, 0.8, 1));
    fly.style.filter = 'drop-shadow(0 ' + (40 * (1 - shOp)).toFixed(0) + 'px 40px rgba(0,0,0,' + (0.55 * (1 - shOp)).toFixed(3) + '))';

    // mientras hay letras, el lápiz va entre ellas; luego pasa a la capa fija
    var coverPinned = cr.bottom > H + 1;
    var pc = clamp(-cr.top / Math.max(1, cr.height - H), 0, 1);
    var useInner = coverPinned && pc < 0.6;
    inner.style.visibility = useInner ? 'visible' : 'hidden';

    // relevo: cuando la escena se fija, el lápiz del vídeo (misma postura) aparece debajo y este se desvanece
    var landed = jrr.top <= 0.5;
    var jp = landed ? clamp(-jrr.top / Math.max(1, jrr.height - H), 0, 1) : 0;
    api.landed = landed;
    api.handoff = landed ? seg(jp, 0.002, 0.012) : 0;   // el recorte y el fotograma son idénticos: el relevo no se ve
    var gone = useInner || api.handoff >= 1, keep = 1 - api.handoff;
    fly.style.visibility = gone ? 'hidden' : 'visible';
    fly.style.opacity = keep.toFixed(3);
    realSh.style.visibility = gone || shOp <= 0 ? 'hidden' : 'visible';
    realSh.style.opacity = (shOp * keep).toFixed(3);
    if (window.PC_JR_WAKE) window.PC_JR_WAKE();
  }
  function wake() { if (!raf) raf = requestAnimationFrame(frame); }
  document.addEventListener('scroll', wake, { passive: true, capture: true });
  window.addEventListener('resize', wake);
  window.addEventListener('load', wake);
  frame();
})();
