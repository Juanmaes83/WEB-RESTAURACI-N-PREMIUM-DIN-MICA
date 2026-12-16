# FS14 · Perfil, guardados y clientes (contrato)

**Estado (17/12): servidor, «Mi cuenta» y bloque «Clientes» en Studio hechos** (ver abajo). Base: contrato y adaptador en memoria. Las cuentas de cliente necesitan el servidor (05) y la ficha 48 (clientes, que va tras 04 y 23). Lo único que ya existe para el visitante son los **favoritos locales por sede** de FS01 (`restaurant.fs01.fav.<local>`, en este navegador). No hay cuenta ni pantalla de perfil: sin servidor sería una cuenta aparente.

## Qué fija (`commerce/profile.mjs`)

- **Favoritos locales** (`localSaved`): por sede, sin datos sensibles y con borrado.
- **Vincular los guardados a la cuenta** solo con consentimiento para esa finalidad (`sync-saved`).
- **Repetir pedido** (`repeatOrder`): crea una bolsa nueva con el catálogo actual. Lo retirado no vuelve y los cambios de precio se enseñan; si hay cambios, se pide confirmación.
- **Cerrar sesión** no deja ni la dirección ni el perfil anterior.
- **Derechos:** acceso (exportación propia), rectificación, retirada de consentimiento y borrado. Tras el borrado solo queda lo mínimo exigible: el pedido con su importe y su fecha, sin contacto ni notas.
- **Comunicaciones:** las operativas van separadas del marketing, que solo se envía con consentimiento del canal.
- **Notas alimentarias:** se quedan en el pedido. No crean perfiles de salud ni segmentos.
- **Studio:** buscar clientes exige `customers.read`. Exportar exige `customers.export`, con segundo factor reciente (FS08).

## Pruebas

`node tests/fs14-profile.mjs` → 7/7 (16/12).

## Pendiente (bloqueado)

- Servidor y ficha 48: cuentas, direcciones, pedidos y permisos por fila.
- Plazos de conservación concretos: los decide el local con su asesoría.
- Pantallas de perfil y de clientes en Studio.

## Reversión

Módulo puro que la web no importa. Basta con revertir el commit.

## En el servidor (17/12) · decisiones del propietario aplicadas

- **Entrada sin contraseña** (enlace por correo de Supabase Auth). Perfil **por restaurante**.
- Migración `20261217110000_customers_fs14.sql`: `orders.customer_user_id`, `customers`, `customer_consent_log` y funciones `customer_enter` (vincula los pedidos cuyo correo coincide con el **correo verificado**), `customer_view`, `customer_update`, `customer_erase`, `customers_purge_inactive`, `customers_search`. Solo `service_role`.
- `server/customers.mjs` + acciones en `POST /api/orders` (sin función nueva): `me`, `me-enter`, `me-update`, `me-export`, `me-erase` (confirmar «BORRAR») y `customers` (Studio).
- **Conservación:** datos mientras haya actividad; **anonimización automática a los 24 meses** sin pedidos (se aplica al entrar). Tras borrar quedan los pedidos con importe y fecha, sin contacto, dirección ni notas.
- **Consentimientos** aparte y revocables con registro: correo, WhatsApp y favoritos sincronizados (al retirar este último, se borran). Las notas alimentarias no pasan al perfil.
- **Studio → Clientes:** buscar (dueño, encargado, atención al cliente); **exportar CSV solo el dueño con segundo factor** (las celdas que empiezan por = + - @ se neutralizan).
- Pantalla `cuenta.html?r=<restaurante>`: entrar, mis pedidos, mis datos, permisos, descargar mis datos (JSON), borrar cuenta y cerrar sesión (no queda nada en el navegador).
- Pruebas: `tests/fs14-customers-pg.mjs` 8/8, `tests/customer-account-ui.mjs` 3/3, `tests/studio-kitchen-ui.mjs` 12/12.
- Límite: el correo de Supabase por defecto tiene un cupo bajo de envíos por hora; para clientes reales hay que configurar SMTP propio (por ejemplo, Resend) en Supabase → Authentication → Emails. Pendiente: confirmar con asesoría los plazos (24 meses) antes del primer local.
