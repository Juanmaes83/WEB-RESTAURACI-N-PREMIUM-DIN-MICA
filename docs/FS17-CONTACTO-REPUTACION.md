# FS17 · Contacto y reputación (ensayo y modelo)

Solo con `?tienda=ensayo` y `modules.storefront.contact = {"enabled": true}`. **El formulario no envía nada.** El envío real necesita el servidor (05) y un canal autorizado (fichas 46, 47 y 50). Fuera del ensayo no cambia nada. Datos ficticios.

## Qué añade

- **Formulario de ensayo** (`commerce/contact-form.mjs`, montado por `storefront.mjs`):
  - campos: asunto, mensaje con contador (máx. 1000), nombre opcional, forma de respuesta opcional y consentimiento informado;
  - errores junto a cada campo (`aria-invalid` y `aria-describedby`), foco en el primero que falla y estado accesible (`role="status"`);
  - al enviar, dice con claridad que es un ensayo y que **no se ha enviado**. Nunca dice «Enviado»;
  - el texto no viaja en la URL, en la telemetría ni en el almacenamiento.
- **Modelo** (`commerce/reputation.mjs`):
  - `validateContact`;
  - `memoryContact().deliver()`, contrato del envío real: límite por remitente, y si el canal falla, no existe o responde sin identificador, el resultado **no es** «enviado»;
  - `reviewStats`: las reseñas pendientes o rechazadas no entran en la media; la insignia de verificada solo se da con una compra o visita comprobable; cualquier texto de cliente se trata como texto literal.
- Las respuestas a reseñas se preparan con los borradores de la ficha 29 (en main) y las publica una persona.

## Pruebas (16/12)

| Prueba | Resultado |
|---|---|
| `node tests/fs17-reputation.mjs` | 5/5 |
| `node tests/fs17-contacto-e2e.mjs` | 9/9 (con red) |
| `FS17_MODE=local node tests/fs17-contacto-e2e.mjs` | 9/9 (recursos locales) |

## Incidencia encontrada y corregida

`.fs-contact` ya era la clase de la lista de contacto del bloque de portada de FS03, que va en columnas, y el formulario salía repartido en cuatro columnas en escritorio. El formulario usa ahora `.fs-cform`. La e2e comprueba que ocupa una sola columna.

## Pendiente (bloqueado)

- Envío real con validación en el servidor, límite de solicitudes y canal autorizado (05, 46, 47 y 50).
- Reseñas verificadas e importación (47). No se importan reseñas ni se envían mensajes desde la demo.

## Reversión

Quitar `modules.storefront.contact` lo apaga. Para retirar el código, revertir el commit.
