# FS14 · Perfil, guardados y clientes (contrato)

**Estado: contrato y adaptador en memoria.** Las cuentas de cliente necesitan el servidor (05) y la ficha 48 (clientes, que va tras 04 y 23). Lo único que ya existe para el visitante son los **favoritos locales por sede** de FS01 (`restaurant.fs01.fav.<local>`, en este navegador). No hay cuenta ni pantalla de perfil: sin servidor sería una cuenta aparente.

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
