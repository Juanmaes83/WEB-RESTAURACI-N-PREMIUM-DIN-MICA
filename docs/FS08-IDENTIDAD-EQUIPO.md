# FS08 · Identidad y equipo (contrato; servidor bloqueado por la ficha 05)

## Estado

**Bloqueado en servidor.** La autorización real necesita cuentas, sesiones y permisos por fila, y depende de la ficha 05 (Codex), que es el requisito de publicación. Aquí no se toca Supabase ni se aplica SQL.

Lo que sí está hecho es el **contrato ejecutable**: qué debe permitirse y qué denegarse, con un adaptador en memoria que lo cumple. La API y las políticas del servidor tendrán que pasar las mismas pruebas.

## Contrato (`commerce/access.mjs`)

**Tres tipos de cuenta separados:**
- personal (`staff`), con roles por sede;
- administración de plataforma (`platform`), que no opera tiendas por la vía de equipo;
- compradores (`customer`).

El visitante anónimo no hereda nada, **aunque traiga un identificador**.

**Roles de personal** (amplían los roles de contenido de la ficha 02 con permisos operativos):

| Rol | Permisos |
|---|---|
| propietario | todo, incluido conceder roles y exportar clientes |
| responsable | carta, publicar, pedidos, clientes, equipo y aprobar en su sede |
| editor | leer carta, preparar borradores y medios |
| cocina | leer pedidos de su sede y ponerlos en aceptado, en preparación o listo |
| atención | leer carta, pedidos y clientes de su sede |

**Reglas:**
- **Organización y sede se comprueban en cada acción.** Una URL manipulada hacia otra organización o sede se deniega (`other-org`, `other-location`).
- **Segundo factor obligatorio** (reciente, ≤ 10 min) en las operaciones sensibles: conceder roles, gestionar equipo, exportar clientes, ver cobros y publicar.
- **Invitación caducable y de un solo uso.** Nadie invita a un rol con más permisos que el suyo y el propietario no es invitable.
- **Revocación y cierre de sesión** suben el número de sesión del usuario. La sesión anterior deja de leer y de escribir al instante.
- **Auditoría** de cada acción (y de cada denegación) con sujeto, acción, sede y fecha.

## Pruebas (`tests/fs08-access.mjs`, 11/11)

Se usan dos organizaciones, sedes «centro» y «playa», los perfiles propietario, responsable, editor, cocina, atención y cliente, y un visitante.

| Actor | Puede | Se deniega (probado) |
|---|---|---|
| Visitante | leer lo publicado y crear presupuesto | borradores, clientes, pedidos |
| Comprador | sus pedidos y preferencias | otro pedido cambiando el identificador |
| Cocina | leer su sede y poner estados permitidos | exportar clientes, cobros, roles; estados no permitidos; otra sede |
| Editor | preparar carta y medios | concederse permisos, gestionar equipo, publicar |
| Responsable | aprobar en su sede | otra organización u otra sede por URL |

Además se prueba:
- un anónimo con identificador no hereda;
- el segundo factor es obligatorio y caduca;
- la invitación caduca y es de un solo uso;
- la revocación corta lectura y escritura;
- cerrar sesión corta también;
- la auditoría registra lo concedido y lo denegado.

## Para cuando llegue el servidor (05)

Diseño de políticas por fila. **Es un documento, no está aplicado:**
- Cada tabla de tienda lleva `org_id` y `location_id`. La política compara contra `staff_roles(user_id, org_id, location_id, role)` con `auth.uid()`.
- Los pedidos del comprador se filtran por `customer_id = auth.uid()`. Las sesiones anónimas (`is_anonymous`) no pasan ninguna política de personal.
- Hay una columna `session_epoch` por usuario. El token lleva su número y las funciones sensibles comprueban que coincide.
- Las operaciones sensibles se hacen en funciones de servidor que comprueban `aal2` (segundo factor).
- La auditoría va en una tabla solo de inserción.
- Pruebas de API con dos cuentas reales de prueba en una copia desechable: las mismas filas de esta tabla.

Sin servidor no hay pantalla de equipo: ocultar un botón no sería seguridad.

## En el servidor (16/12)

Roles por sede en `staff_roles` (el dueño del proyecto es `owner` en todas). `staff_actor` construye el actor en cada petición, así que revocar un rol surte efecto al momento; el segundo factor sale de `aal2` de la sesión de Supabase. Falta la pantalla de invitaciones.
