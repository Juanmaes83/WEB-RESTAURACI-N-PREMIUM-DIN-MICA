# Quién ve qué · el equipo en el Studio del ordenador (C45)

**Construido y dormido** (31/12/2026). Llave: `EQUIPO_STUDIO_TEST`. Necesita `supabase/candidates/equipo_studio.sql`, que no está en ninguna base.

Cada persona entra con su propia cuenta en la dirección de siempre del Studio y ve solo lo de su puesto. Los puestos son los que el dueño ya reparte en «Equipo»: los mismos del Studio del móvil y de la cocina. No hay una segunda lista.

| Puesto | Ve | No puede |
|---|---|---|
| Cocina | Los pedidos | Guardar nada de la web, ver clientes, cobros ni equipo |
| Atención al cliente | Pedidos, clientes y mensajes | Guardar nada de la web, ver cobros ni equipo |
| Editor | La carta, los textos, las fotos y los efectos | Tocar nombre, marca o reseñas; borrar platos; ver pedidos o clientes; publicar |
| Encargado | Casi todo | Reservas, sala y fiestas; equipo y plan; publicar |
| Dueño | Todo, y el cuadro «Quién ve qué» en «Equipo y plan» | — |

## Quién manda

**La base.** Esconder una pestaña no es seguridad:

- Un editor que cambie el nombre, la marca o las reseñas con una petición hecha a mano no consigue nada: la base deja lo que había. Si quita un plato, la base lo rechaza y la pantalla lo explica.
- Cocina y atención reciben una copia sin existencias ni lotes de la bodega, y no pueden guardar.
- Publicar sigue siendo solo del dueño.
- Quitar a alguien del equipo le corta el acceso al momento.

Con la llave apagada, el equipo no entra en el Studio del ordenador, como hasta ahora.

## Lo que falta

- **Reservas, sala y fiestas para el encargado y la sala.** Sus tablas solo conocen al dueño. Hay que ampliarlas una a una.
- Aplicar el SQL. Al hacerlo, encargados y editores pueden leer y guardar el borrador aunque la llave esté apagada, porque eso lo decide la base. Conviene aplicarlo cuando se vaya a encender.
- Los permisos de la ficha 02 (`restaurant_project_roles_reviewed`, `EQUIPO_TEST`) piden el identificador de la cuenta y guardan otra lista. Esto los sustituye con el correo y los puestos que ya se usan. **No hace falta aplicarlos.** No se han borrado.

## Prueba

`tests/quien-ve-que.mjs` (base) y `tests/quien-ve-que-e2e.mjs` (pantallas; `papeles`, `edita`, `cuadro` y `apagado`; `MOTOR=webkit` para Safari).

**«Mis restaurantes» y el módulo apagado (31/12).** La configuración pública del Studio dice `equipo:true` solo si algún local tiene `equipo-studio` encendido. Sin eso, la lista no pregunta a la base por los locales del equipo: dormido, no se pide nada.
