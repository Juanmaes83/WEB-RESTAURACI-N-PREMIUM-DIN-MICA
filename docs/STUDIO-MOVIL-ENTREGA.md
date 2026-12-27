# Studio móvil: qué hay hecho y cómo se comprueba

Encargo de Juan del 27/12/2026, 21:50. Reglas del encargo: [`STUDIO-MOVIL.md`](STUDIO-MOVIL.md). **Estado: fusionado en #363 y dormido, con la auditoría de Muse y el OK visual de Juan del 27/12/2026. Falta entrar con una cuenta real y probarlo en un Android y un iPhone de verdad.** No se promete en la home hasta entonces.

Página: `studio-movil.html`. Interruptor: `STUDIO_MOVIL_TEST=1`. Con el interruptor quitado, o en Producción, la página dice que no está disponible y no enseña ni el formulario; las acciones del servidor responden 404.

## Qué se puede hacer desde el móvil

- **Hoy:** publicar, marcar platos agotados y escribir la pizarra del día.
- **Carta:** precio, nombre, descripción, ingredientes, alérgenos, foto desde la cámara, orden, ocultar, crear y borrar platos.
- **Tu web:** textos de portada, animación de portada (hero), fotos, horario y festivos, Carta Viva y su piel, escenas de Momentos, nombre, color y logo.
- **Servicio:** pedidos y cocina, reservas, mesas, QR, mensajes, reseñas, clientes y resumen. Son los mismos módulos del ordenador.
- **Ajustes:** cambios con «Deshacer», equipo, sesión y la lista de lo que solo va en el ordenador.

Es el mismo borrador que edita el ordenador, con el mismo número de versión. No hay copia aparte.

## Quién puede qué

| | Dueño | Encargado | Editor | Cocina | Atención |
|---|---|---|---|---|---|
| Carta, web y fotos | sí | sí | sí | no | no |
| Marca, reseñas y borrar platos | sí | sí | no | no | no |
| Publicar y equipo | sí | no | no | no | no |
| Pedidos | sí | sí | no | sí | sí |
| Mensajes y clientes | sí | sí | no | no | sí |
| Libro de reservas, mesas y QR | sí | no, por ahora | no | no | no |

El permiso se comprueba en el servidor en cada envío. Si se quita a alguien del equipo, deja de poder guardar en ese momento. El cliente de la mesa no tiene cuenta y no entra.

## Seguridad

- Misma cuenta y contraseña que en el ordenador. La sesión se cierra al cerrar la página, tras 30 minutos sin usarla y, como mucho, a las 12 horas. Hay botón para cerrarla en todos los dispositivos.
- Publicar, borrar un plato y tocar el equipo piden una contraseña escrita hace menos de 10 minutos. Lo comprueba el servidor con la hora que firma el servicio de cuentas.
- Cada envío queda apuntado: quién, cuándo, qué había y qué hay. Se deshace una vez, y nunca encima de un cambio posterior.
- Los alérgenos solo cambian con la casilla de revisión marcada por una persona. Un plato sin alérgenos no se puede volver a enseñar, y deshacer no los toca.
- Las fotos se reducen en el móvil y pierden la ubicación antes de subir.
- La página no se puede meter dentro de otra web.

## Mala conexión

- Todo cambio se guarda primero en el móvil. Arriba siempre pone «Todo guardado», «Guardando», «Sin conexión: N cambios en este móvil» o lo que toque.
- Si se pierde la respuesta, se repite con el mismo identificador: no se aplica dos veces.
- Si otra persona cambió lo mismo, se elige entre «lo mío» y «lo suyo». Nada se pisa sin preguntar.
- Las fotos a medias se quedan en el móvil y suben al volver.
- No se puede publicar con algo pendiente ni sobre una versión que no se ha visto.

## Límites conocidos

- La contraseña reciente se exige en el móvil. El Studio del ordenador sigue como estaba: allí publicar y tocar el equipo no la piden.
- Los cambios hechos en el ordenador no salen en «Cambios» del móvil.
- Los textos en otros idiomas, los vídeos, los cobros y el resto de la lista «Solo en el ordenador» no se tocan desde el móvil.
- No hay enlace desde el Studio del ordenador todavía.
- Los avisos solo llegan con la página abierta. No es una app instalada.

## Base de datos

`supabase/candidates/restaurant_mobile_studio.sql`: una tabla de registro y cinco funciones que solo puede llamar el servidor. Aplicada **solo en el sandbox**. En Producción no se ha tocado nada: hace falta la orden de Juan.

## Cómo se comprueba

- `node tests/studio-movil-pg.mjs`: 30 comprobaciones de permisos, sesión, conflictos, repeticiones, deshacer, rutas y cola, con Postgres de verdad en memoria.
- `node tests/studio-movil-e2e.mjs [parte]`: 41 comprobaciones de pantalla. `MOTOR=webkit` usa el motor de Safari.
- Control automático: `.github/workflows/studio-movil.yml`.

De paso se corrigió un fallo que ya existía en el panel «QR de mesa»: escribía «null» cuando aún no había mesas.
