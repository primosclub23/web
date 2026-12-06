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
     code      (opcional) enlace al código en GitHub
     landing   enlace a su landing o tienda. Deja '#' si aún no existe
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
    { slug: 'abecedalia', name: 'Abecedalia', type: 'web', label: 'Web',
      image: 'assets/img/abecedalia.webp',
      cover: 'assets/img/abecedalia-wide.webp',
      desc: 'Fichas infantiles para imprimir, de 3 a 8 años, en castellano, catalán e inglés. Para familias, profes y academias.',
      tagline: ['FICHAS PARA', 'APRENDER JUGANDO'],
      problemTitle: 'El proyecto',
      problem: 'Encontrar fichas buenas para peques suele acabar en horas buscando en Pinterest, PDF sueltos y material en un solo idioma. Abecedalia las reúne en una web ordenada por edad, tema y mes del curso, listas para imprimir y con fiestas, letras, números, recortables y emociones.',
      cta: 'Ver la web',
      landing: 'https://abecedalia.com/' },
    { slug: 'pulse', name: 'Pulse', type: 'dashboard', label: 'Dashboard',
      desc: 'Panel de métricas que junta ventas, tráfico y redes en una sola pantalla.',
      tagline: ['TODOS TUS', 'NÚMEROS'],
      problem: 'Los datos de un negocio pequeño viven repartidos: las ventas en una web, las visitas en otra, las redes en una tercera. Mirarlos todos cada mañana lleva tiempo y casi nunca se hace.',
      steps: [['Conectas tus fuentes', 'Tienda, hoja de cálculo o redes. Pulse se conecta con un par de clics.'], ['La IA lo ordena', 'Agrupa, limpia y calcula lo importante: ventas del día, tendencia y lo que ha cambiado.'], ['Lo miras de un vistazo', 'Una pantalla con lo esencial y un resumen escrito de qué ha pasado esta semana.']],
      features: ['Resumen diario escrito por la IA', 'Gráficas que se actualizan solas', 'Avisos cuando algo se sale de lo normal', 'Funciona en el móvil'],
      landing: '#' },
    { slug: 'recetario', name: 'Recetario', type: 'app', label: 'App',
      desc: 'Dile qué tienes en la nevera y te propone qué cocinar hoy.',
      tagline: ['¿QUÉ COMO', 'HOY?'],
      problem: 'Abrir la nevera, ver cuatro cosas sueltas y acabar pidiendo comida. La comida se estropea y la pregunta de cada día sigue sin respuesta.',
      steps: [['Le dices qué tienes', 'Escribe, habla o haz una foto a la nevera.'], ['Te propone recetas', 'La IA busca platos con esos ingredientes y tu tiempo disponible.'], ['Cocinas paso a paso', 'Instrucciones claras, con temporizadores y sin anuncios.']],
      features: ['Reconoce ingredientes por foto', 'Recetas según el tiempo que tengas', 'Lista de la compra automática', 'Guarda tus favoritas'],
      landing: '#' },
    { slug: 'landing-express', name: 'Landing Express', type: 'web', label: 'Web',
      desc: 'Plantilla de landing animada lista para lanzar un producto en una tarde.',
      tagline: ['TU LANDING', 'EN UNA TARDE'],
      problem: 'Tienes un producto pero no una web que lo enseñe bien. Las plantillas genéricas se parecen todas y hacerla a medida es caro.',
      steps: [['Cuentas tu producto', 'Nombre, para quién es y qué lo hace especial.'], ['La IA monta la web', 'Textos, estructura y animaciones adaptadas a tu marca.'], ['La subes y listo', 'Arrastras la carpeta a tu hosting y ya está en internet.']],
      features: ['Diseño con animaciones y parallax', 'Textos escritos para tu producto', 'Se ve perfecta en móvil', 'Sin cuotas mensuales'],
      landing: '#' },
    { slug: 'gastos', name: 'Gastos', type: 'app', label: 'App',
      desc: 'Apunta gastos hablando y la IA los clasifica sola por categorías.',
      tagline: ['TU DINERO', 'SIN EXCEL'],
      problem: 'Apuntar cada gasto es tan pesado que se deja a la semana. A final de mes nadie sabe en qué se ha ido el dinero.',
      steps: [['Lo dices en voz alta', '"Doce euros de gasolina". Así de simple.'], ['La IA lo clasifica', 'Detecta la cantidad, la categoría y la fecha sin que toques nada.'], ['Ves en qué se va', 'Un resumen mensual claro, con lo que más ha crecido.']],
      features: ['Entrada por voz o texto', 'Categorías automáticas', 'Resumen mensual', 'Exporta a hoja de cálculo'],
      landing: '#' },
    { slug: 'bot-senales', name: 'Bot de señales', type: 'proyecto', label: 'Proyecto',
      desc: 'Experimento de automatización que vigila datos y avisa cuando algo cambia.',
      tagline: ['TE AVISA', 'POR TI'],
      problem: 'Hay datos que hay que vigilar a todas horas: un precio, una web, una cifra. Mirarlos a mano es imposible y te pierdes el momento.',
      steps: [['Eliges qué vigilar', 'Una página, un precio o cualquier dato público.'], ['El bot lo revisa', 'Comprueba cada pocos minutos y entiende qué ha cambiado.'], ['Te avisa al momento', 'Un mensaje en tu móvil con lo que ha pasado, explicado en una frase.']],
      features: ['Vigilancia continua', 'Avisos explicados en lenguaje normal', 'Reglas que defines tú', 'Proyecto experimental en marcha'],
      landing: '#' }
  ];;
