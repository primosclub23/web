/* Calculadora Retro — landing: apariciones al hacer scroll y selector de skins de la demo. */
(function () {
  'use strict';
  var els = [].slice.call(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (e) { io.observe(e); });
  } else els.forEach(function (e) { e.classList.add('in'); });

  var frame = document.getElementById('skinDemo');
  var btns = [].slice.call(document.querySelectorAll('.skin'));
  btns.forEach(function (b) {
    b.addEventListener('click', function () {
      btns.forEach(function (x) { var on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-checked', on); });
      if (frame && frame.contentWindow) frame.contentWindow.postMessage({ skin: b.dataset.skin }, location.origin);
    });
  });
})();
