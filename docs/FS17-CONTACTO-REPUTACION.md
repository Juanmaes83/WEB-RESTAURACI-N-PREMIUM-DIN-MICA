# FS17 · Contacto y reputación (ensayo y modelo)

Con `modules.storefront.contact = {"enabled": true}`. **En el ensayo (`?tienda=ensayo`) no envía nada; en una carta publicada, desde el 16/12, llega al buzón del restaurante** (ver abajo). El envío real necesita el servidor (05) y un canal autorizado (fichas 46, 47 y 50). Fuera del ensayo no cambia nada. Datos ficticios.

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

## Envío real al buzón (16/12)

- Canal autorizado: **el buzón «Mensajes» del Studio**. No se envían correos ni SMS (un aviso por correo necesita elegir proveedor: decisión del propietario).
- Migración `20261216230000_contact_fs17.sql`: `contact_messages` y funciones `contact_submit` (límite atómico por remitente: 3 cada 10 minutos), `contact_list`, `contact_mark`, `contact_delete`, `contact_purge` (180 días; se aplica al abrir el buzón). Solo `service_role`.
- `server/contact.mjs` + `POST /api/contact` (apagada salvo `COMMERCE_ENABLED=1`): `action:'send'` público; `inbox`, `read`, `unread`, `delete` para dueño, encargado o atención al cliente (cocina no).
- La IP no se guarda: solo una huella HMAC con un secreto del servidor. Campo trampa contra robots (se finge el envío y no se guarda).
- Formulario (`commerce/contact-form.mjs`): en una carta publicada envía y **solo dice «Mensaje enviado» si el servidor lo confirma**; si se supera el límite o falla la red, lo explica y el texto se queda en el formulario.
- Studio (`studio-inbox.mjs`): «Mensajes» con contador de no leídos, texto del cliente siempre literal, enlace de respuesta por correo o teléfono, leído/no leído y borrar.
- Pruebas: `tests/fs17-contact-pg.mjs` (6/6, Postgres) y `tests/studio-kitchen-ui.mjs` (buzón y formulario en Chrome). La e2e de ensayo sigue en 9/9.
- Con esta ruta el proyecto llega a **12 funciones**, el máximo del plan Hobby de Vercel: las fichas siguientes (FS14–FS16) deben reutilizar rutas existentes.
