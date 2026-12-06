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
     image     (opcional) captura en assets/img/, ej. 'assets/img/calculadora.webp'
     desc      una frase de qué hace
     tagline   título grande de su página, en dos líneas: ['LÍNEA 1', 'LÍNEA 2']
     problem   el problema que resuelve
     steps     cómo funciona: 3 pasos ['Título', 'Texto']
     features  qué incluye (lista)
     code      (opcional) enlace al código en GitHub
     landing   enlace a su landing o tienda. Deja '#' si aún no existe
     gallery   (opcional) capturas con su explicación debajo: [{ img: 'assets/img/...', title: '...', text: '...' }]
     cta       (opcional) texto del botón, ej. 'Añadir a Chrome'. Si no se pone: 'Ir a la landing'
     note      (opcional) letra pequeña bajo el botón final, ej. un aviso legal
   ===================================================================== */
window.PRODUCTOS = [
    { slug: 'calculadora', name: 'Calculadora Retro', type: 'extension', label: 'Extensión',
      image: 'assets/img/calculadora-retro.webp',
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
      desc: 'Estrategia para Bitcoin en TradingView: entra cuando hay tendencia alcista clara y sale cuando se pierde, para acabar el ciclo con más BTC.',
      tagline: ['MÁS BITCOIN', 'MENOS CAÍDAS'],
      problem: 'Quien guarda bitcoin a largo plazo se come caídas del 80 %, y quien intenta entrar y salir a ojo suele hacerlo tarde y con nervios. Satoshi Trend sigue unas reglas fijas sobre el gráfico diario para estar dentro en las subidas y esperar fuera en las bajadas, sin adivinar suelos ni techos.',
      steps: [['Eliges tu plan', 'Mensual, anual o de por vida. Pagas de forma segura con Stripe.'], ['Nos dejas tu usuario de TradingView', 'En menos de 24 horas te damos acceso al script, que es solo por invitación.'], ['Lo añades al gráfico', 'Indicadores › Solo por invitación › Satoshi Trend, sobre BTC en diario. Las señales y las alertas aparecen solas.']],
      features: ['Señales de compra y venta con las medias de 50 y 200 días, sin repintar', 'Tamaño de la posición ajustado a la volatilidad', 'Medidor de ciclo de 0 a 100 y zonas Fibonacci automáticas', 'Panel en tiempo real: dentro o fuera, próxima señal y comparativa con holdear', 'Alertas de compra, venta y zonas de ciclo', 'Backtest desde 2012: 13 de 15 años de inicio terminan con más BTC que holdeando'],
      gallery: [
        { img: 'assets/img/satoshi-trend-1.webp', title: 'Más bitcoin, menos caídas', text: 'Entra cuando bitcoin está en tendencia alcista clara y sale cuando la pierde. El objetivo: llegar al final del ciclo con más BTC que si lo hubieras guardado sin tocarlo.' },
        { img: 'assets/img/satoshi-trend-2.webp', title: 'Así se ve en tu gráfico', text: 'Precio, medias de 50 y 200 días y las señales reales sobre el gráfico diario de BTC. Las zonas naranjas son los periodos dentro del mercado; fuera de ellas, el dinero espera.' },
        { img: 'assets/img/satoshi-trend-3.webp', title: 'La comparativa honesta', text: 'Elige el año en que habrías empezado y mira con cuántos BTC terminarías frente a holdear. Partiendo de 1 BTC en 2017, acabarías con 4,19.' },
        { img: 'assets/img/satoshi-trend-4.webp', title: 'Contexto sin tocar las señales', text: 'Medidor de ciclo, zonas Fibonacci, panel en tiempo real y alertas. Te dan perspectiva, pero ninguna cambia las reglas de entrada y salida.' },
        { img: 'assets/img/satoshi-trend-5.webp', title: 'Tres planes, una estrategia', text: '29 € al mes, 199 € al año o 349 € de por vida, con 14 días de garantía de devolución. El acceso llega directo a tu TradingView.' }
      ],
      cta: 'Ver planes',
      note: 'No es asesoramiento financiero. Invertir en bitcoin conlleva riesgo y puedes perder dinero. Rentabilidades pasadas no garantizan las futuras.',
      landing: 'https://primosclub23.com/satoshi/#acceso' },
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
