<?php
/* =====================================================================
   primosclub23 — envío del formulario de contacto
   Recibe nombre, correo y propuesta y los manda por correo con mail()
   (Hostinger lo tiene activado). El correo de destino NO está aquí:
   está en contacto-config.php, que no se sube a GitHub.
   Responde en JSON: { "ok": true } o { "ok": false, "error": "..." }
   ===================================================================== */
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

function responder($ok, $error = '', $codigo = 200) {
  http_response_code($codigo);
  echo json_encode($ok ? ['ok' => true] : ['ok' => false, 'error' => $error], JSON_UNESCAPED_UNICODE);
  exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') responder(false, 'Método no permitido.', 405);

$config = __DIR__ . '/contacto-config.php';
if (!is_file($config)) responder(false, 'El formulario aún no está configurado.', 500);
require $config;                                   // define $DESTINO (y opcionalmente $REMITENTE)
if (empty($DESTINO) || !filter_var($DESTINO, FILTER_VALIDATE_EMAIL)) responder(false, 'El formulario aún no está configurado.', 500);
$REMITENTE = isset($REMITENTE) && filter_var($REMITENTE, FILTER_VALIDATE_EMAIL) ? $REMITENTE : 'no-responder@primosclub23.com';

// --- anti-spam: campo trampa invisible y tiempo mínimo rellenando el formulario ---
if (!empty($_POST['web'])) responder(true);       // un bot ha rellenado el campo oculto: fingimos que todo va bien
$t = isset($_POST['t']) ? (int) $_POST['t'] : 0;
if ($t > 0 && (time() * 1000 - $t) < 3000) responder(false, 'Has ido demasiado rápido. Inténtalo de nuevo.', 429);

// --- límite sencillo: 5 envíos por hora y por IP ---
$ip = preg_replace('/[^0-9a-fA-F:.]/', '', $_SERVER['REMOTE_ADDR'] ?? 'x');
$dir = sys_get_temp_dir() . '/pc23-contacto';
@mkdir($dir, 0700, true);
$marca = $dir . '/' . md5($ip);
$envios = array_filter(array_map('intval', @file($marca, FILE_IGNORE_NEW_LINES) ?: []), function ($v) { return $v > time() - 3600; });
if (count($envios) >= 5) responder(false, 'Has enviado varios mensajes seguidos. Prueba dentro de un rato.', 429);

// --- datos ---
$limpia = function ($v, $max) { return mb_substr(trim(str_replace(["\r", "\0"], '', (string) $v)), 0, $max); };
$nombre    = $limpia($_POST['nombre'] ?? '', 120);
$correo    = $limpia($_POST['correo'] ?? '', 200);
$propuesta = $limpia($_POST['propuesta'] ?? '', 5000);
$nombre = str_replace("\n", ' ', $nombre);

if ($nombre === '' || $correo === '' || $propuesta === '') responder(false, 'Rellena tu nombre, tu correo y tu propuesta.', 422);
if (!filter_var($correo, FILTER_VALIDATE_EMAIL)) responder(false, 'Ese correo no parece válido.', 422);
if (mb_strlen($propuesta) < 10) responder(false, 'Cuéntame un poco más de tu idea.', 422);

// --- correo ---
$asunto = '=?UTF-8?B?' . base64_encode('Nueva propuesta en primosclub23.com — ' . $nombre) . '?=';
$cuerpo = "Nueva propuesta desde el formulario de primosclub23.com\n\n"
        . "Nombre: $nombre\n"
        . "Correo: $correo\n\n"
        . "Propuesta:\n$propuesta\n\n"
        . "—\nEnviado el " . date('d/m/Y H:i') . ". Para contestar, responde a este correo.\n";
$cabeceras = implode("\r\n", [
  'From: primosclub23.com <' . $REMITENTE . '>',
  'Reply-To: ' . $correo,
  'MIME-Version: 1.0',
  'Content-Type: text/plain; charset=UTF-8',
  'Content-Transfer-Encoding: 8bit',
]);

if (!@mail($DESTINO, $asunto, $cuerpo, $cabeceras, '-f' . $REMITENTE)) {
  responder(false, 'No se ha podido enviar ahora mismo. Inténtalo más tarde.', 500);
}
$envios[] = time();
@file_put_contents($marca, implode("\n", $envios));
responder(true);
