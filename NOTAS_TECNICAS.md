# primosclub23.com — notas técnicas

Web estática (HTML + CSS + JavaScript, sin compilar ni npm) para colgar los productos hechos con IA.
Se publica en Hostinger desde este repositorio con el despliegue Git de hPanel.

## Arquitectura

| Archivo | Qué hace |
|---|---|
| `index.html` | Toda la web, estilo crema (desde el 10 dic 2026, noche): menú con píldoras, portada con titular en serif («Ideas pequeñas. / *productos reales.*»), tarjetas blancas flotantes unidas por líneas finas, un cerebro de IA en el centro con los productos girando alrededor en un anillo 3D, «El catálogo, de cerca» (tarjetas de dos en dos), «La idea» y el contacto con el formulario dentro de una banda oscura. |
| `productos.js` | **La lista de productos** (`window.PRODUCTOS`). Es el único archivo que hay que tocar para añadir o cambiar productos: sale solo en el anillo 3D de la portada (captura `cover` + etiqueta con `icon`, `name`, `label`) y en su tarjeta del catálogo. Los campos `type` y `tile` ya no se usan. Las bolitas de iconos de las tarjetas flotantes («Cuatro productos, un laboratorio») están escritas a mano en `index.html`. |
| `crema.js` | Tarjetas del catálogo, anillo 3D (gira solo, acelera al bajar, se inclina con el ratón; se para cuando la portada no se ve), transición al bajar (`--h` en `#hero`), líneas finas de las tarjetas flotantes, rutas `/<slug>`, aparición al bajar (`.rv`) y envío del formulario (`initContact`). |
| `cerebro.js` | Cerebro de IA en `<canvas id="net">`: ~1150 nodos con forma de cerebro (dos hemisferios, cerebelo y tronco) que crecen desde la frente en ~3 s, impulsos naranjas por las conexiones, líneas con un punto viajero hacia las etiquetas del anillo y reacción al ratón. Solo dibuja mientras la portada está a la vista. |
| `crema.css` | Estilos. Fondo `#f3f1ec`, tinta `#121212`, un solo acento naranja `#ee6a3c`. Letras: Instrument Serif (titulares) + Inter. Las tarjetas flotantes y notas se ocultan por debajo de 1100 px. |
| `assets/` | Logo PR23 (`logo-pr23.svg`), favicon y capturas de producto en `assets/img/` (WebP). |
| `contacto.php` | Formulario de contacto: recibe nombre, correo y propuesta y los envía con `mail()` de Hostinger. Anti-spam con campo trampa (`web`), tiempo mínimo de 3 s y máximo 5 envíos por hora e IP. Responde en JSON; `initContact()` en `crema.js` lo envía con fetch sin salir de la página. |
| `contacto-config.php` | **No está en GitHub** (`.gitignore`): define `$DESTINO`, el correo que recibe las propuestas. Hay que subirlo a mano a `public_html` en Hostinger (modelo: `contacto-config.example.php`). `.htaccess` impide abrirlo desde la web. |
| `.htaccess` | Caché, HTTPS obligatorio, rutas de producto y seguridad (ver abajo). |

Todo el JS son scripts clásicos (IIFE) con `defer`, sin `type="module"`, para que funcione abriendo el archivo y en cualquier hosting.
Cada `init` va envuelto en `safe()`: si una parte falla, el resto de la web sigue funcionando.

## Landings propias

- Cada producto con campo `url` en `productos.js` no tiene ficha: la tarjeta lleva directo a su landing (misma pestaña si es de
  primosclub23.com, pestaña nueva si es de otra web). Las fichas antiguas redirigen allí (`.htaccess` e `initRoute()` en `crema.js`).
- `calculadora/`: landing de la Calculadora Retro. `calculadora/demo/` es una copia de `popup.html/css/js` de la extensión
  (repo `primosclub23/calculadora`) que funciona dentro de un iframe; `skins.css` + `demo.js` pintan las skins de muestra.
  Si cambia la extensión, hay que volver a copiar esos tres archivos.
- `satoshi/`: landing de Satoshi Trend (la mantiene su propio proyecto; cada merge a main se publica solo).
- `butaca/`: landing de Butaca (app de Mac que graba reuniones de Zoom). Problema › solución › instalación. El botón «Pídemela»
  lleva al formulario de contacto de la portada: el zip NO se publica, se envía a mano. Las capturas son maquetas con el nombre «Alex».

## Páginas de producto: primosclub23.com/<slug>

- No hay un HTML por producto. El `.htaccess` sirve `index.html` para cualquier `/nombre` que no sea un archivo o carpeta real,
  y `crema.js` lee la dirección: si el producto tiene `url` lleva allí; si no, baja al catálogo.
- Una dirección `/<slug>/` con barra redirige a `/<slug>` para que las rutas relativas (`crema.css`, `assets/...`) sigan funcionando.
- Una dirección que no existe muestra la portada.

## Despliegue y caché

- Hostinger (hPanel → Avanzado → Git) clona este repo en `public_html` y se actualiza solo con cada push a `main` (webhook).
- `.htaccess` hace que HTML/CSS/JS se revaliden en cada visita. Aun así, cada cambio de CSS/JS sube el `?v=` en `index.html`.
- Si el CDN de Hostinger está activo y no se ve un cambio: hPanel → Rendimiento → CDN → vaciar caché.

## Seguridad

- El repo entero acaba en `public_html`, así que `.htaccess` bloquea la carpeta `.git` y los archivos `.md` y `.gitignore`.
- No hay datos de usuarios ni secretos en este repo. Nunca guardar aquí tokens ni contraseñas.

## Decisiones no obvias

- **Escena inicial con fotogramas reales, no vídeo.** Las imágenes clave (libreta en blanco, boceto, despiece, producto) se generaron con IA
  (Higgsfield, GPT Image 2.6) y las tres transiciones con Seedance 2.5 a 1080p usando la imagen inicial y final de cada tramo.
  De los vídeos se extrae uno de cada dos fotogramas a WebP. Un `<video>` movido con `currentTime` va a saltos en muchos
  navegadores; los fotogramas en `<canvas>` van fluidos y permiten ir hacia atrás.
- **Guion de la escena** (`P` y `STEPS` en `journey.js`): 0–3 % el lápiz recién aterrizado, 3–26 % lo dibuja ("Todo empieza aquí"),
  26–30 % boceto terminado, 30–52 % despiece con la historia, 52–64 % etiquetas una tras otra, 64–92 % se monta el producto,
  92–100 % botones. La sección mide 620vh (560vh en móvil).
- **La historia vive dentro de "La idea"**: la sección aparte de la historia se quedó solo con el comparador "Antes y ahora".
- **Etiquetas de las piezas**: posiciones en `data-x`/`data-y` (0 a 1 sobre la imagen) medidas en el fotograma 61.
  Si se cambian los fotogramas, hay que volver a medirlas.
- **Carga progresiva**: primero el fotograma 1 (también como `<img>` para que se vea al instante), luego el último de cada tramo,
  luego uno de cada 6, 3 y el resto. Si falta un fotograma se pinta el más cercano ya cargado.
- **Encuadre**: en ordenador la imagen cubre la pantalla y en la fase final se aparta a la derecha para dejar sitio al texto;
  en móvil se ve la mitad derecha de la imagen arriba y el texto abajo.
- **El progreso del scroll se mide en vivo** en cada fotograma (`getBoundingClientRect`) y se suaviza a mano: no depende de
  posiciones calculadas al cargar (ver bugs).
- **prefers-reduced-motion:** la escena sigue avanzando con el scroll (lo controla quien lee), sin suavizado.

## Bugs y lecciones

- **7 dic 2026: el lápiz de la portada se sustituyó por capturas de los proyectos** y el catálogo pasó a tarjetas grandes (2 columnas, píldoras con el tipo y el nombre, contador en los filtros). Logo y favicon pasan de cuadrados a redondos.

- **6 dic 2026: se quitó la escena de scroll de "La idea"** (lápiz que dibuja, despiece y producto con 181 fotogramas) porque no convencía.
  Se sustituyó por una sección sencilla. La portada vuelve a su lápiz original, que sale de la pantalla al bajar.
  Las notas de abajo sobre la escena quedan como historia.

- **Relevo del lápiz doble o borroso:** fundir el lápiz de la portada (otro dibujo, de perfil) con el del vídeo siempre se notaba, y ampliar el
  recorte del fotograma lo emborronaba y arrastraba trozos de libreta. Se probó usar un único lápiz (el del vídeo ampliado x5 con IA) y en la portada se veía dentado y falso: descartado.
  Solución final: lápiz original en la portada y relevo seco al aterrizar.

- **Pantallas reales en el móvil/portátil (descartado, 2 dic 2026):** pegar capturas encima de la foto quedaba falso, y la versión
  integrada con IA salía torcida. Se dejaron las pantallas generadas; los productos reales se ven en el catálogo.

- **2 dic 2026: la sección SVG "de la idea al producto" (scrolly.js) se sustituyó por la escena de fotogramas reales.**
  Las lecciones de abajo sobre el scroll siguen aplicadas en `journey.js`.

- **El objeto no cambiaba y se quedaba en la tarjeta final** (visto en el visor de Claude en táctil). Causa: ScrollTrigger calculaba
  inicio y fin al cargar y en ese entorno daba progreso 1. Solución: medir en vivo en cada fotograma y escuchar el scroll de cualquier
  contenedor (`capture: true`). Probado con ventana, contenedor con scroll, marco que cambia de alto y táctil.
- **"No veo la chispa / imagen estática"** con "Reducir movimiento" activado: la primera versión congelaba el objeto. Ahora solo
  se apagan los movimientos automáticos.
- **Error en el primer fotograma** (`reading '0'`): el tiempo salía negativo y los pulsos buscaban una conexión inexistente.
  Solución: `Math.max(0, ...)` y índices con `Math.abs`.
- **Móvil:** el texto quedaba debajo del objeto fijo. Solución: en móvil cada paso ocupa una pantalla con el texto abajo
  y el contador se oculta.
- **Marquee solapado:** `* { min-width: 0 }` dejaba encoger los `<span>` del marquee. Solución: `flex: none` en esos spans.
- **10 dic 2026: rediseño estilo Mac + Apple.** La portada pasa a una ventana de cristal con el catálogo y el Dock, y las secciones a
  bandas estilo apple.com. Se quitaron el manifiesto y «Antes y ahora». Los archivos antiguos (`styles.css`, `main.js`, `cover.css`,
  `cover.js`) se borraron: están en el historial de git (commit anterior a este cambio) por si hay que volver atrás.
- **10 dic 2026: efectos al bajar (estilo Apple).** `initScrollFx()` en `mac.js` solo calcula el progreso y lo deja en variables CSS
  (`--h` portada, `--p` en cada bloque `.sc`, `--sp` barra de lectura); el movimiento está al final de `mac.css`. La frase de «El club»
  (`#club`) se queda fija y se ilumina palabra a palabra. Con «Reducir movimiento» activado no se mueve nada.
- **10 dic 2026: sin rótulo gigante y Dock al estilo Mac.** La portada ya no lleva «PRIMOSCLUB23» de fondo. El Dock es más pequeño (46 px),
  amplía los iconos bajo el ratón (`initMagnify`) y al minimizar la ventana del catálogo hace el efecto genio hacia una miniatura
  que aparece en el Dock (`minimize`, `genieFrames`); al pulsarla vuelve a salir.
- **10 dic 2026: portada fija con zoom de la ventana.** En escritorio (≥1101 px) la portada mide 230vh y su capa `.hero-stick` se queda fija:
  la ventana se endereza, va al centro y crece (`--e`), luego se agranda y se funde (`--z`). `measure()` en `initScrollFx` calcula `--dx/--dy/--s1`.
- **10 dic 2026: catálogo en tarjetas y pie sobre el fondo.** Las secciones grandes por producto se cambiaron por tarjetas de dos en dos
  (`.pgrid`/`.pc` en `mac.css`, `initProducts` en `mac.js`): etiqueta con el tipo, captura de la landing (`cover`), nombre con icono,
  `headline` + `desc` y botones. Los campos `band` y `shot` ya no se usan. El pie va dentro de `#contacto`, sobre su mismo fondo.
- **10 dic 2026: catálogo con efecto liquid glass.** La sección `#productos` tiene fondo de marca con manchas animadas (`.lq-orbs`) y las
  tarjetas `.pc` son cristal: `backdrop-filter`, canto iluminado (`::after` con máscara) y reflejo que sigue al ratón (`::before`, `--gx/--gy`).
- **Portada con titular intercalado (dic 2026).** Se quita el zoom fijado de la ventana. En escritorio (≥1101px) el titular gigante va en dos capas (`.tl-back` detrás de la ventana y `.tl-front` delante, con palabras alternas), y al bajar las líneas se separan y la ventana se endereza y sube un poco. El tamaño se calcula con `--F` (vw/vh) y la ventana tiene alto fijo según la pantalla, para que en un portátil los botones queden por encima del Dock. El `h1` real queda oculto visualmente para el SEO.
- **Dock:** la lupa solo agranda el icono (`--w` en `.dk`), que crece hacia arriba; el recuadro transparente ya no sube.
- **«El club» pasa a «La idea»** (`#idea`), y se elimina la antigua sección de la libreta con los 4 pasos (`idea-libreta.webp` queda sin usar).
- **Titular gigante detrás del cristal (dic 2026).** En escritorio, «Ideas pequeñas. / Productos reales.» va en un solo `p.tl#tl` detrás de la ventana (que es de cristal, así se ve desenfocado a través). `initTitle()` en mac.js lo parte en letras (`.ch`, con `--i` para la entrada escalonada y `--o` = offsetLeft para que el degradado del brillo sea continuo). El brillo usa `@property --s` animado (`sheen`). La ventana entra después (`winRise`). Ratón: las líneas giran y se desplazan en sentido contrario a la ventana. Al bajar: las líneas se abren a los lados, crecen, se desenfocan y se desvanecen. Tamaño `--F` por vw/vh; alto de la ventana calculado para que los botones queden sobre el Dock.
- **10 dic 2026: rediseño estilo crema.** Se probó antes en una maqueta aparte y se pasó a la web. Sustituye al estilo Mac (ventana de cristal, Dock, titular gigante): `mac.css` y `mac.js` se borraron y están en el historial de git (commit «Portada: titular gigante detrás del cristal…») por si hay que volver atrás. Para el centro de la portada se probaron una foto (descartada) y una esfera de partículas; se quedó el cerebro de IA (`cerebro.js`). Se quitó el sello circular giratorio «HECHO CON IA · IDEAS PEQUEÑAS…».
