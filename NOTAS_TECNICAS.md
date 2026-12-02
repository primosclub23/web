# primosclub23.com — notas técnicas

Web estática (HTML + CSS + JavaScript, sin compilar ni npm) para colgar los productos hechos con IA.
Se publica en Hostinger desde este repositorio con el despliegue Git de hPanel.

## Arquitectura

| Archivo | Qué hace |
|---|---|
| `index.html` | Toda la web: portada en carrusel, manifiesto, historia, scrollytelling, catálogo, contacto y el contenedor de la ficha de producto (`#pd`). |
| `productos.js` | **La lista de productos** (`window.PRODUCTOS`). Es el único archivo que hay que tocar para añadir o cambiar productos. Cada entrada genera su tarjeta y su página. |
| `main.js` | Catálogo, filtros, carrusel, parallax, historia, menú y la ficha/rutas de producto. |
| `scrolly.js` + `scrolly.css` | Sección "De la idea al producto": objeto SVG fijo que se transforma con el scroll (chispa → boceto → módulos → tarjeta). |
| `styles.css` | Estilos generales. Paleta: pizarra `#1c1f25`, crema `#f1e4cf`, naranja `#ee6a3c`, gris `#8d939d`. Tipografía Jost (Google Fonts). |
| `lib/gsap.min.js` | GSAP 3.12.5 en local (sacado de npm). Solo se usa para la inclinación del objeto con el ratón. |
| `assets/` | Logo PR23 (`logo-pr23.svg`), favicon y capturas de producto en `assets/img/` (WebP). |
| `.htaccess` | Caché, HTTPS obligatorio, rutas de producto y seguridad (ver abajo). |

Todo el JS son scripts clásicos (IIFE) con `defer`, sin `type="module"`, para que funcione abriendo el archivo y en cualquier hosting.
Cada `init` va envuelto en `safe()`: si una parte falla, el resto de la web sigue funcionando.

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

- **Scrollytelling sin ScrollTrigger.** El progreso se mide en cada fotograma con `getBoundingClientRect()` y se suaviza a mano.
  ScrollTrigger guarda posiciones calculadas al cargar y en algunos visores y pantallas táctiles se quedaba atascado (ver bugs).
- **El objeto se transforma con una superelipse propia** (círculo → cuadrado redondeado → tarjeta) en vez de un plugin de morphing:
  sin dependencias y a 60 fps.
- **Mesetas en el scroll** (`plateau()` en `scrolly.js`): la forma se queda quieta mientras su texto está centrado y cambia entre apartados.
- **prefers-reduced-motion:** el objeto sigue cambiando con el scroll (lo controla quien lee), pero se apaga lo que se mueve solo
  (respiración, órbitas, pulsos, inclinación). Windows trae esa opción activada en muchos equipos.

## Bugs y lecciones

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
