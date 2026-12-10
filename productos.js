/* =====================================================================
   primosclub23 — LISTA DE PRODUCTOS
   ---------------------------------------------------------------------
   Este es el ÚNICO archivo que hay que tocar para añadir o cambiar productos.
   Cada producto sale solo en:
     · la ventana del catálogo de la portada (y su vista de detalle)
     · su sección grande, estilo Apple, debajo de la portada
     · el Dock de abajo y la pantalla de apps del móvil

   Para añadir uno nuevo: copia un bloque { ... }, pégalo donde quieras que
   salga (el orden de aquí es el orden de la web) y cambia los textos.

   Campos:
     slug      identificador: minúsculas, sin espacios ni tildes (ej. 'mi-app')
     name      nombre del producto
     type      'app' | 'dashboard' | 'extension' | 'web' | 'proyecto'  (para las categorías)
     label     cómo se muestra el tipo (ej. 'Extensión de Chrome')
     desc      una o dos frases de qué hace
     headline  titular corto de su sección (ej. 'Tu sitio en cada reunión.')
     icon      (opcional) icono cuadrado. Si no hay, se dibuja una baldosa con la inicial (color: tile)
     tile      (opcional) colores de esa baldosa, ej. 'linear-gradient(160deg,#8fd694,#2f9e5b)'
     cover     captura horizontal 16:10 (ventana del catálogo y móvil)
     shot      (opcional) captura de su sección grande. Si no hay, se usa cover
     band      (opcional) 'dark' o 'light': sección a todo lo ancho. Sin band sale en una baldosa de dos en dos
     url       su página: el botón «Más información» lleva allí. Si es de otra web, se abre en pestaña nueva
     cta       (opcional) texto de ese botón. Por defecto «Más información»
     extra     (opcional) segundo botón: { text: 'Pídemela', href: '#contacto' }
     status    (opcional) aviso, ej. 'En revisión en la Chrome Web Store'
   ===================================================================== */
window.PRODUCTOS = [
    { slug: 'butaca', name: 'Butaca', type: 'app', label: 'App para Mac',
      icon: 'butaca/icono.png',
      cover: 'assets/img/butaca-wide.webp?v=2',
      shot: 'butaca/app.webp',
      band: 'dark',
      headline: 'Tu sitio en cada reunión.',
      desc: 'App de Mac que entra sola en tus reuniones de Zoom a la hora programada, las graba con sonido y guarda el vídeo.',
      url: 'https://primosclub23.com/butaca/',
      extra: { text: 'Pídemela', href: '#contacto' } },
    { slug: 'satoshi-trend', name: 'Satoshi Trend', type: 'proyecto', label: 'Estrategia TradingView',
      icon: 'satoshi/assets/img/logo.svg',
      cover: 'assets/img/satoshi-trend-wide.webp',
      band: 'light',
      headline: 'Más bitcoin. Menos caídas.',
      desc: 'Estrategia para Bitcoin en TradingView: entra cuando hay tendencia alcista clara y sale cuando se pierde, para acabar el ciclo con más BTC.',
      url: 'https://primosclub23.com/satoshi/',
      extra: { text: 'Ver planes', href: 'https://primosclub23.com/satoshi/#acceso' } },
    { slug: 'calculadora', name: 'Calculadora Retro', type: 'extension', label: 'Extensión de Chrome',
      icon: 'calculadora/icono.png',
      cover: 'assets/img/calculadora-retro-1.webp',
      headline: 'Tu calculadora de bolsillo, a un clic.',
      desc: 'Calculadora de bolsillo clásica a un clic: historial, 4 sonidos de teclas, atajos de teclado y copia del resultado.',
      url: 'https://primosclub23.com/calculadora/',
      extra: { text: 'Descargar gratis', href: 'https://chromewebstore.google.com/detail/hngidgbcjplelhbpbkedjjdnkjmneijk' } },
    { slug: 'abecedalia', name: 'Abecedalia', type: 'web', label: 'Web',
      tile: 'linear-gradient(160deg,#8fd694,#2f9e5b)',
      cover: 'assets/img/abecedalia-wide.webp',
      headline: 'Fichas para aprender jugando.',
      desc: 'Fichas infantiles para imprimir, de 3 a 8 años, en castellano, catalán e inglés. Para familias, profes y academias.',
      url: 'https://abecedalia.com/', cta: 'Visitar la web' }
];
