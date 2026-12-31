# Lo que se llevó a Producción el 31/12/2026

Orden de Juan del 31/12: comprobar lo dormido que no estaba en Producción y llevarlo allí. **Solo para el local de prueba, «Casa Prueba M01», con datos ficticios.** Ningún otro local cambia.

## La base

Nueve migraciones, aplicadas en este orden. Son los archivos de `supabase/candidates/`, sin cambiar nada.

| Versión | Nombre | Archivos |
|---|---|---|
| 20261231000416 | `restaurant_qr_codes` | el mismo |
| 20261231000440 | `club_qr_join` | el mismo |
| 20261231000518 | `club_qr_visits` | el mismo |
| 20261231000533 | `checkout_points` | el mismo |
| 20261231000812 | `restaurant_project_roles_reviewed` | `.up.sql`; se deshace con `.down.sql` |
| 20261231000835 | `club_y_resumenes` | `club_borrado`, `club_repeat`, `customers_reactivation`, `owner_week`, `owner_insights` |
| 20261231000909 | `bodega_pizarra_fiestas_fotos` | `product_lookups`, `restaurant_board`, `restaurant_party_quotes`, `restaurant_photos` |
| 20261231001336 | `movil_versiones_mesa_reservas_espera` | `restaurant_mobile_studio`, `restaurant_publication_restore`, `restaurant_table_calls`, `restaurant_reservations`, `restaurant_reservations_public`, `reservation_reminders`, `restaurant_ticket`, `restaurant_waitlist` |
| 20261231001730 | `juegos_celebraciones_tpv_invitaciones` | `club_games`, `restaurant_celebrations`, `restaurant_celebration_notes`, `pos_outbound`, `restaurant_invitations`, `restaurant_invitation_day` |

**Comprobado:** la base de Producción es igual a la del ensayo en memoria en funciones, permisos, columnas, restricciones, índices y disparadores. El asesor de seguridad de Supabase no da ningún error.

**Por la mañana, con Juan delante,** una más: `barra_equipo_agotado_camara`. Son cuatro archivos seguidos: `kitchen_parts` (C39), `equipo_studio` (C45), `agotado_ya` (C46) y `restaurant_party_camera` (E5). Las 19 funciones son idénticas a los archivos, letra a letra, y el asesor de seguridad no da ningún error. `equipo_studio` añade permisos en la tabla de locales, para todos: en ese momento había un solo local y nadie del equipo con puesto.

**Sin aplicar, a propósito:**

| Archivo | Por qué |
|---|---|
| `restaurant_kitchen_reviews` | Su cabecera lo limita a bases de prueba. Decide alérgenos: espera a la asesoría |
| `restaurant_public_release` | Solo ensayo aislado: lo puede ejecutar cualquiera |
| `acciones`, `acciones_qr`, `acciones_freno` | Su cabecera pide no aplicarlos a bases compartidas. El freno (C40) va encima |
| `attention_sync`, `food_studio_service_demand` | Sus módulos están cerrados en Producción |

## Los módulos

`MODULES_BY_RESTAURANT` nombra 58 módulos para ese local. Por la mañana se añadieron cinco: `barra-cocina`, `equipo-studio`, `hoja-local`, `agotado-ya` y `camara-fiesta`. Los tres últimos no hacen nada hasta que su código esté en `main`. La variable solo actúa después de volver a desplegar.

**No están en la lista:** todo lo de Acciones, los alérgenos firmados por cocina y el envío al TPV, que no tiene TPV al otro lado. Los ocho cerrados de [`ENCENDIDO-POR-LOCAL.md`](ENCENDIDO-POR-LOCAL.md) siguen cerrados.

## Cómo se apaga

Se quita el módulo de `MODULES_BY_RESTAURANT` y se vuelve a desplegar. Las tablas pueden quedarse: sin el módulo, nadie las usa.
