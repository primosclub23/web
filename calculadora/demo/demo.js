/* Demo de la landing: elige la skin con ?skin=nombre o con un mensaje {skin:'nombre'} de la página. */
(function () {
  var SKINS = ['atardecer', 'lcd', 'estereo'];
  function set(n) {
    var c = document.documentElement.classList;
    SKINS.forEach(function (s) { c.remove('skin-' + s); });
    if (SKINS.indexOf(n) >= 0) c.add('skin-' + n);
  }
  set(new URLSearchParams(location.search).get('skin'));
  window.addEventListener('message', function (e) {
    if (e.origin === location.origin && e.data && typeof e.data.skin === 'string') set(e.data.skin);
  });
})();
