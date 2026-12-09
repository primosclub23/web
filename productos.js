/* =====================================================================
   primosclub23 — LISTA DE PRODUCTOS
   ---------------------------------------------------------------------
   Este es el ÚNICO archivo que hay que tocar para añadir o cambiar productos.
   Cada producto genera solo:
     · su tarjeta en el catálogo de la portada
     · su página propia: primosclub23.com/<slug>   (ej. primosclub23.com/calculadora)

   Para añadir uno nuevo: copia un bloque { ... }, pégalo debajo del último
   (con una coma entre bloques) y cambia los textos.

   Campos:
     slug      dirección de la página: minúsculas, sin espacios ni tildes (ej. 'mi-app')
     name      nombre del producto
     type      'app' | 'dashboard' | 'extension' | 'web' | 'proyecto'  (para los filtros)
     label     cómo se muestra el tipo (ej. 'Extensión')
     status    (opcional) aviso, ej. 'En revisión en la Chrome Web Store'. Bórralo cuando esté publicado
     image     (opcional) captura vertical en assets/img/ (ficha del producto)
     cover     (opcional) captura horizontal 16:10 para la tarjeta del catálogo, ej. 'assets/img/calculadora-retro-1.webp'
     desc      una frase de qué hace
     tagline   título grande de su página, en dos líneas: ['LÍNEA 1', 'LÍNEA 2']
     problem   el problema que resuelve (problemTitle cambia el título 'El problema', ej. 'El proyecto')
     steps     (opcional) cómo funciona: 3 pasos ['Título', 'Texto']
     features  (opcional) qué incluye (lista)
     install   (opcional) cómo se instala: pasos ['Título', 'Texto']; requirements: requisitos, en una frase
     code      (opcional) enlace al código en GitHub
     url       (opcional) su landing: al pinchar la tarjeta se va directo allí (sin ficha).
               Si es de primosclub23.com se abre en la misma pestaña; si es de otra web, en una nueva
     landing   (para productos sin url) enlace del botón de la ficha. Deja '#' si aún no existe. '#contacto' lleva al formulario de la web
     gallery   (opcional) capturas con su explicación debajo: [{ img: 'assets/img/...', title: '...', text: '...' }]
     cta       (opcional) texto del botón, ej. 'Añadir a Chrome'. Si no se pone: 'Ir a la landing'
     note      (opcional) letra pequeña bajo el botón final, ej. un aviso legal
   ===================================================================== */
window.PRODUCTOS = [
    { slug: 'calculadora', name: 'Calculadora Retro', type: 'extension', label: 'Extensión',
      image: 'assets/img/calculadora-retro.webp',
      cover: 'assets/img/calculadora-retro-1.webp',
      desc: 'Calculadora de bolsillo clásica a un clic: historial, 4 sonidos de teclas, atajos de teclado y copia del resultado.',
      url: 'https://primosclub23.com/calculadora/' },
    { slug: 'satoshi-trend', name: 'Satoshi Trend', type: 'proyecto', label: 'Estrategia TradingView',
      image: 'assets/img/satoshi-trend.webp',
      cover: 'assets/img/satoshi-trend-wide.webp',
      desc: 'Estrategia para Bitcoin en TradingView: entra cuando hay tendencia alcista clara y sale cuando se pierde, para acabar el ciclo con más BTC.',
      url: 'https://primosclub23.com/satoshi/' },
    { slug: 'butaca', name: 'Butaca', type: 'app', label: 'App para Mac',
      image: 'assets/img/butaca.webp',
      cover: 'assets/img/butaca-wide.webp',
      desc: 'App de Mac que entra sola en tus reuniones de Zoom a la hora programada, las graba con sonido y guarda el vídeo.',
      tagline: ['TU SITIO EN', 'CADA REUNIÓN'],
      problem: 'Clases, mentorías y directos por Zoom a horas en las que no siempre puedes estar, y el anfitrión no siempre deja grabar. Butaca vive en la barra de menú del Mac: le dices qué reunión es y cuándo, y se encarga de entrar, grabar y guardar el vídeo sin que tengas que estar delante.',
      steps: [['Programas la reunión', 'Pegas el enlace de Zoom, eliges con qué nombre entrar, los días, la hora y cuánto puede durar como máximo.'], ['Entra sola', 'Dos minutos antes, Zoom se abre y entra en la reunión con ese nombre, aunque no tengas ninguna ventana abierta.'], ['Graba y guarda', 'Graba la pantalla y el sonido de la reunión, sin tu micrófono. Cuando termina, para sola y deja el vídeo en Películas › Grabaciones Zoom.']],
      features: ['Vive en la barra de menú: el icono se pone rojo mientras graba', 'Reuniones que se repiten (lunes y jueves a las 20:00…) o de un solo día', '«Grabar ahora»: pegas un enlace y entra al momento', 'Interruptor para pausar cada reunión', 'Graba el sonido de la reunión sin instalar nada más', 'Se abre sola al encender el Mac y todo se queda en tu Mac'],
      requirements: 'Necesitas un Mac con chip Apple (M1 o posterior) y macOS 15 o más reciente',
      install: [
        ['Descomprime el zip', 'Doble clic en Butaca.zip y aparece la app Butaca.'],
        ['Llévala a Aplicaciones', 'Arrastra Butaca a la carpeta Aplicaciones.'],
        ['Ábrela la primera vez', 'Como no viene de la App Store, macOS la bloquea. Haz clic derecho sobre la app › Abrir › Abrir. Si no te deja, ve a Ajustes del Sistema › Privacidad y seguridad y pulsa «Abrir igualmente».'],
        ['Dale permiso para grabar', 'Ajustes del Sistema › Privacidad y seguridad › Grabación de pantalla y audio del sistema › activa Butaca. Si macOS te pide salir y volver a abrirla, hazlo.'],
        ['Ajusta Zoom una vez', 'En los ajustes de Zoom: audio del ordenador automático, micrófono y cámara apagados al entrar, y pantalla completa al unirte.'],
        ['Listo', 'Verás una cámara en la barra de menú, arriba a la derecha. A la hora de la reunión, deja el Mac encendido, enchufado y sin bloquear.']
      ],
      cta: 'Pídemela',
      note: 'De momento la envío a mano: escríbeme desde el formulario y te la mando.',
      landing: '#contacto' },
    { slug: 'abecedalia', name: 'Abecedalia', type: 'web', label: 'Web',
      image: 'assets/img/abecedalia.webp',
      cover: 'assets/img/abecedalia-wide.webp',
      desc: 'Fichas infantiles para imprimir, de 3 a 8 años, en castellano, catalán e inglés. Para familias, profes y academias.',
      url: 'https://abecedalia.com/' }
];
