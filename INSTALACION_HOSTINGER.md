# Instalación de primosclub23.com en Hostinger (desde GitHub)

Instrucciones para dejar la web de este repositorio publicada en **primosclub23.com** con un plan de **hosting** de Hostinger
(hPanel), de forma que cada `push` a `main` se publique solo.

- Repositorio: `https://github.com/primosclub23/web.git` (público, rama `main`)
- Es una web estática (HTML, CSS y JS) más un único PHP: `contacto.php` (formulario de contacto, usa `mail()`).
- No hay que compilar nada ni instalar dependencias.

---

## 0. Antes de empezar

1. En hPanel → **Sitios web**, confirma que `primosclub23.com` es un sitio de **hosting** (tiene **Administrador de archivos**).
   Si fuera un sitio del **Creador de sitios web (Website Builder)**, el despliegue por Git no está disponible: hay que pasar el
   dominio a un sitio de hosting antes de seguir.
2. **Haz una copia de lo que hay ahora** en `public_html`: Administrador de archivos → seleccionar todo → **Comprimir** → descargar el zip.
   - Si lo que hay es un WordPress instalado con el autoinstalador, desinstálalo desde **Website → Auto Installer** (eso borra
     también su base de datos) en vez de borrar archivos a mano.

## 1. Vaciar `public_html`

Hostinger solo deja conectar Git a una carpeta **vacía**.

1. Administrador de archivos → `public_html`.
2. Activa **mostrar archivos ocultos** (hay que borrar también `.htaccess` y cualquier archivo que empiece por punto).
3. Borra **todo** el contenido de `public_html` (la carpeta en sí se queda).

## 2. Conectar el repositorio

1. hPanel → Sitios web → **Administrar** en primosclub23.com → **Avanzado → Git**.
2. **Crear un nuevo repositorio**:
   - Repositorio: `https://github.com/primosclub23/web.git`
   - Rama: `main`
   - Directorio: **vacío** (así se instala en `public_html`)
3. Pulsa **Crear** y después **Desplegar** (Deploy). En `public_html` deben aparecer `index.html`, `.htaccess`, `contacto.php`, `assets/`…

## 3. Despliegue automático (cada push se publica solo)

1. En la misma pantalla de Git, en el repositorio creado, activa **Implementación automática** y copia la **URL del webhook**.
2. En GitHub: `primosclub23/web` → **Settings → Webhooks → Add webhook**
   - Payload URL: la URL copiada de Hostinger
   - Content type: `application/json`
   - Evento: **Just the push event**
   - Guardar. GitHub hará un "ping": debe salir con ✔.

## 4. Configurar el formulario de contacto (paso manual, una sola vez)

El correo que recibe las propuestas **no está en GitHub** (el repo es público). Hay que crear el archivo a mano:

1. Administrador de archivos → `public_html` → **Nuevo archivo** → `contacto-config.php`
2. Contenido (cambiar el correo por el que indique el dueño de la web):

   ```php
   <?php
   /* Configuración privada del formulario: NO se sube a GitHub. */
   $DESTINO = 'CORREO-DE-DESTINO@ejemplo.com';
   $REMITENTE = 'no-responder@primosclub23.com';
   ```

3. Este archivo está en `.gitignore`, así que los despliegues automáticos no lo tocan. `.htaccess` impide abrirlo desde la web.
   Si algún día se borra `public_html` y se vuelve a desplegar desde cero, hay que crearlo otra vez.
4. Cuando exista un buzón propio (p. ej. `hola@primosclub23.com`), basta con cambiar `$DESTINO` en este archivo.

## 5. HTTPS

1. hPanel → **Seguridad → SSL**: el certificado de primosclub23.com debe estar **activo** (normalmente ya lo está).
2. El `.htaccess` del repo ya obliga a usar `https://`.

## 6. Comprobaciones finales

| Prueba | Resultado esperado |
|---|---|
| `https://primosclub23.com` | Se ve la portada PRIMOSCLUB23 con el lápiz |
| `http://primosclub23.com` | Redirige a `https://` |
| `https://primosclub23.com/calculadora` | Abre la ficha de la Calculadora Retro (también al recargar) |
| `https://primosclub23.com/calculadora/` | Redirige a `/calculadora` |
| `https://primosclub23.com/no-existe` | Muestra la portada |
| `https://primosclub23.com/contacto-config.php` | **403 Prohibido** |
| `https://primosclub23.com/.git/config` | **403 Prohibido** |
| `https://primosclub23.com/NOTAS_TECNICAS.md` | **403 Prohibido** |
| Formulario de contacto (al final de la web) | Mensaje "¡Gracias! Tu propuesta ha llegado" y llega un correo al destino |

- El primer correo del formulario puede caer en **spam**: marcarlo como "No es spam".
- Si un cambio no se ve: hPanel → **Rendimiento → CDN → Vaciar caché** (si el CDN está activo) y recargar con Ctrl+F5.

## Actualizar la web en el futuro

Hacer cambios en el repositorio y `push` a `main`. Con el webhook del paso 3, Hostinger lo publica en unos segundos.
Los productos se editan en `productos.js` (ver instrucciones al principio de ese archivo).
