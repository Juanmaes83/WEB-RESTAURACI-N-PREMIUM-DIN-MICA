# Ficha 37 · Apertura, cierre y averías

**Ola 3 · Impacto medio · Esfuerzo 2 de 5 · Operaciones · Tras 02**

## Qué hace

Panel **«Turnos»** del Studio, privado del equipo: la web pública no lo carga.

- **Tareas de apertura y cierre**, cada una con su **responsable** (un puesto: «Jefe de cocina», «Encargado de sala»…). Las que piden **evidencia** solo cuentan como hechas si llevan una nota de lo comprobado (por ejemplo, «cámara 2: 3 °C»).
- **Un cierre incompleto dice qué falta y de quién es**, con el motivo («sin hacer» o «falta la evidencia»). El cierre de ayer incompleto aparece en los avisos de hoy.
- **Averías e incidencias** con zona, responsable y **plazo**. Las vencidas generan un aviso en el panel, y **al marcarlas resueltas el aviso se detiene**. Las resueltas quedan en el historial.
- Trae 5 tareas de ejemplo (temperatura de cámaras, sala y baños, fuegos y gas, caja, alarma).

## Privacidad

Pensado para **puestos, no personas**: no se guardan nombres, teléfonos ni correos (la prueba lo comprueba). Los permisos por persona llegarán con los roles de la ficha 02, cuando se apliquen en un entorno autorizado. El registro de turnos se recorta a 60 días.

## Datos

`modules.operations = {tasks[], runs{'AAAA-MM-DD:cierre':{idDeTarea:{at,note}}}, incidents[]}`

## Pruebas (15/12/2026)

| Prueba | Con red | Recursos locales |
|---|---|---|
| `tests/operations-37.mjs` (modelo) | 8/8 | — |
| `tests/operations-37-e2e.mjs` (Studio real) | 9/9 | 9/9 |
| `tests/pr-smoke.mjs` | ✅ | — |

## Límites y pendiente

- **Los avisos se ven en el panel**, no llegan como notificación al móvil. Avisar fuera del Studio necesita un canal autorizado (correo o mensajería, ficha 46) y un proveedor.
- **Las fotos de evidencia** pueden añadirse con el editor de la ficha 33; ahora la evidencia es una nota.
- **Editar la lista de tareas desde el panel** (ahora se cambia en `modules.operations.tasks`) queda para una iteración siguiente.
- Validarlo con el encargado del local piloto.
