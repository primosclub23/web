# primosclub23.com — notas técnicas

Web estática (HTML + CSS + JavaScript, sin compilar ni npm) para colgar los productos hechos con IA.
Se publica en Hostinger desde este repositorio con el despliegue Git de hPanel.

## Arquitectura

| Archivo | Qué hace |
|---|---|
| `index.html` | Toda la web: portada, "La idea" (sección sencilla: foto de la libreta y la historia en 4 pasos), catálogo, manifiesto, "Antes y ahora", contacto y el contenedor de la ficha de producto (`#pd`). |
| `productos.js` | **La lista de productos** (`window.PRODUCTOS`). Es el único archivo que hay que tocar para añadir o cambiar productos. Cada entrada genera su tarjeta y su página. |
| `main.js` | Catálogo, filtros, carrusel, parallax, historia, menú y la ficha/rutas de producto. |
| `cover.js` + `cover.css` | Portada: "PRIMOSCLUB23" gigante en Jost 800 (la letra del logo) con capturas de los proyectos (`.cv-stack`, imágenes de `assets/img/`) intercaladas: la palabra está dos veces, detrás y delante de las capturas, y en la capa de delante solo se ven las letras con clase `f` (la P y el 2). Con el scroll las letras salen volando y las capturas se abren hacia fuera. Para cambiar las capturas, edita los `<figure class="cv-s">` de `index.html`. |
| `styles.css` | Estilos generales. Paleta: pizarra `#1c1f25`, crema `#f1e4cf`, naranja `#ee6a3c`, gris `#8d939d`. Tipografía Jost (Google Fonts). |
| `assets/` | Logo PR23 (`logo-pr23.svg`), favicon y capturas de producto en `assets/img/` (WebP). |
| `contacto.php` | Formulario de contacto: recibe nombre, correo y propuesta y los envía con `mail()` de Hostinger. Anti-spam con campo trampa (`web`), tiempo mínimo de 3 s y máximo 5 envíos por hora e IP. Responde en JSON; `initContact()` en `main.js` lo envía con fetch. |
| `contacto-config.php` | **No está en GitHub** (`.gitignore`): define `$DESTINO`, el correo que recibe las propuestas. Hay que subirlo a mano a `public_html` en Hostinger (modelo: `contacto-config.example.php`). `.htaccess` impide abrirlo desde la web. |
| `.htaccess` | Caché, HTTPS obligatorio, rutas de producto y seguridad (ver abajo). |

Todo el JS son scripts clásicos (IIFE) con `defer`, sin `type="module"`, para que funcione abriendo el archivo y en cualquier hosting.
Cada `init` va envuelto en `safe()`: si una parte falla, el resto de la web sigue funcionando.

## Landings propias

- Cada producto con campo `url` en `productos.js` no tiene ficha: la tarjeta lleva directo a su landing (misma pestaña si es de
  primosclub23.com, pestaña nueva si es de otra web). Las fichas antiguas redirigen allí (`.htaccess` y `route()` en `main.js`).
- `calculadora/`: landing de la Calculadora Retro. `calculadora/demo/` es una copia de `popup.html/css/js` de la extensión
  (repo `primosclub23/calculadora`) que funciona dentro de un iframe; `skins.css` + `demo.js` pintan las skins de muestra.
  Si cambia la extensión, hay que volver a copiar esos tres archivos.
- `satoshi/`: landing de Satoshi Trend (la mantiene su propio proyecto; cada merge a main se publica solo).
- `butaca/`: landing de Butaca (app de Mac que graba reuniones de Zoom). Problema › solución › instalación. El botón «Pídemela»
  lleva al formulario de contacto de la portada: el zip NO se publica, se envía a mano. Las capturas son maquetas con el nombre «Alex».

## Páginas de producto: primosclub23.com/<slug>

- No hay un HTML por producto. El `.htaccess` sirve `index.html` para cualquier `/nombre` que no sea un archivo o carpeta real,
  y `main.js` lee la dirección y abre la ficha del producto cuyo `slug` coincide.
- `/calculadora/` (con barra) redirige a `/calculadora` para que las rutas relativas (`styles.css`, `assets/...`) sigan funcionando.
- Fuera del dominio real (vista previa de Claude, archivo local) se usan anclas `#slug`, porque allí no hay `.htaccess`.
  Lo decide `USE_PATHS` en `main.js` (dominio `primosclub23.com` o atributo `data-rutas="si"` en `<html>`, que usan las pruebas).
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
