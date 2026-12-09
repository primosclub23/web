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
     landing   enlace a su landing o tienda. Deja '#' si aún no existe. '#contacto' lleva al formulario de la web
     gallery   (opcional) capturas con su explicación debajo: [{ img: 'assets/img/...', title: '...', text: '...' }]
     cta       (opcional) texto del botón, ej. 'Añadir a Chrome'. Si no se pone: 'Ir a la landing'
     note      (opcional) letra pequeña bajo el botón final, ej. un aviso legal
   ===================================================================== */
window.PRODUCTOS = [
    { slug: 'calculadora', name: 'Calculadora Retro', type: 'extension', label: 'Extensión',
      image: 'assets/img/calculadora-retro.webp',
      cover: 'assets/img/calculadora-retro-1.webp',
      desc: 'Calculadora de bolsillo clásica a un clic: historial, 4 sonidos de teclas, atajos de teclado y copia del resultado.',
      tagline: ['CALCULADORA', 'A UN CLIC'],
      problem: 'Para una cuenta rápida acabas abriendo otra pestaña, buscando "calculadora" en Google o sacando el móvil. Pierdes el hilo de lo que estabas haciendo por una simple suma.',
      steps: [['La añades a Chrome', 'Aparece en la barra del navegador con su icono de mini calculadora.'], ['La abres al instante', 'Un clic en el icono o Alt+Shift+C, estés en la página que estés.'], ['Calculas y copias', 'Con el ratón o con el teclado. Tocas la pantalla y el resultado queda copiado, listo para pegar.']],
      features: ['Pantalla ámbar retro con teclas en relieve', 'Historial de tus últimas 30 operaciones, como un rollo de papel', '4 sonidos de tecla: clásico, mecánico, suave y 8-bit', 'Tecla ⌫ para borrar el último número', 'Formato español: 1.234,56', 'Sin permisos, sin recoger datos y funciona sin conexión'],
      gallery: [
        { img: 'assets/img/calculadora-retro-1.webp', title: 'Siempre a un clic', text: 'Vive en la barra de Chrome. Ábrela con un clic o con Alt+Shift+C y haz la cuenta sin salir de la página en la que estás.' },
        { img: 'assets/img/calculadora-retro-2.webp', title: 'Recupera cualquier resultado', text: 'Tus últimas 30 operaciones quedan en un rollo de papel. Toca una línea y su resultado vuelve a la pantalla. Se abre también con la tecla H.' },
        { img: 'assets/img/calculadora-retro-3.webp', title: 'Teclas que suenan bien', text: 'Elige entre clásico, mecánico, suave, 8-bit o silencio. Con la tecla S vas cambiando y escuchas una muestra de cada uno.' },
        { img: 'assets/img/calculadora-retro-4.webp', title: 'Sin tocar el ratón', text: 'Números y operaciones desde el teclado, Enter para el resultado, Esc para empezar de nuevo y ⌫ para corregir el último número.' },
        { img: 'assets/img/calculadora-retro-5.webp', title: 'Copia el resultado con un clic', text: 'Pulsa la pantalla o Ctrl+C y el resultado queda copiado, con formato español (1.234,56), listo para pegar donde quieras.' }
      ],
      cta: 'Añadir a Chrome',
      landing: 'https://chromewebstore.google.com/detail/hngidgbcjplelhbpbkedjjdnkjmneijk' },
    { slug: 'satoshi-trend', name: 'Satoshi Trend', type: 'proyecto', label: 'Estrategia TradingView',
      image: 'assets/img/satoshi-trend.webp',
      cover: 'assets/img/satoshi-trend-wide.webp',
      desc: 'Estrategia para Bitcoin en TradingView: entra cuando hay tendencia alcista clara y sale cuando se pierde, para acabar el ciclo con más BTC.',
      tagline: ['MÁS BITCOIN', 'MENOS CAÍDAS'],
      problemTitle: 'El proyecto',
      problem: 'Guardar bitcoin a largo plazo obliga a aguantar caídas del 80 %, y entrar y salir a ojo suele salir mal. Satoshi Trend es un script para TradingView que sigue unas reglas fijas sobre el gráfico diario: dentro en las subidas, fuera en las bajadas, sin adivinar suelos ni techos.',
      cta: 'Ver la landing',
      note: 'No es asesoramiento financiero. Invertir en bitcoin conlleva riesgo y puedes perder dinero. Rentabilidades pasadas no garantizan las futuras.',
      landing: 'https://primosclub23.com/satoshi/' },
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
      tagline: ['FICHAS PARA', 'APRENDER JUGANDO'],
      problemTitle: 'El proyecto',
      problem: 'Encontrar fichas buenas para peques suele acabar en horas buscando en Pinterest, PDF sueltos y material en un solo idioma. Abecedalia las reúne en una web ordenada por edad, tema y mes del curso, listas para imprimir y con fiestas, letras, números, recortables y emociones.',
      cta: 'Ver la web',
      landing: 'https://abecedalia.com/' }
];
