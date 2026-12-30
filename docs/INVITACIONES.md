# C33 · La invitación, en un enlace

30/12/2026. **Dormida.** Usa la llave de Celebraciones, `CELEBRACIONES_TEST`. No hay llave nueva.

## Qué hace

- **El dueño**, en Studio → Fiestas, prepara la invitación: qué se celebra, quién invita, día, hora, sitio, menú, aforo y último día para contestar. Copia el enlace y lo comparte. **La plataforma no envía nada.**
- **El invitado** abre el enlace, dice si viene, con cuántos (hasta 12) y, si quiere, sus alergias. Puede cambiarlo o borrarlo desde el mismo móvil.
- **El local** ve cuántas personas vienen, una lista de alergias para cocina y quién ha contestado.

## Reglas

- Con el enlace se ve la invitación, pero nunca quién más viene, cuántos son ni el aforo.
- Las alergias son datos de salud. Solo se guardan si la persona marca la casilla. Lo comprueban la página, el servidor y la base.
- Las respuestas dejan de verse 30 días después. Se borran la primera vez que alguien abre después el Studio o una invitación de ese local. No hay una tarea que lo haga a su hora: si nadie entra, siguen en la base sin enseñarse.
- La llave de cada invitado se queda en su navegador. El servidor guarda solo su huella. Si borra los datos del navegador, no podrá cambiar su respuesta: el local puede quitarla.
- El aforo cuenta acompañantes, y dos personas que contestan a la vez no se lo saltan (la fila se bloquea).
- Cualquiera con el enlace puede contestar, y más de una vez desde otro navegador. El local puede quitar respuestas. Tope: 600 por invitación.
- La foto lleva el letrero «Imagen orientativa».

## Archivos

`invitacion.html`, `invitacion.css`, `invitacion-pagina.mjs`, `invitacion-demo.mjs`, `studio-invitaciones.mjs`, `commerce/invitacion.mjs`, tres acciones en `server/celebraciones.mjs` y la candidata `supabase/candidates/restaurant_invitations.sql`, **sin aplicar en ninguna base**.

## Pruebas

- `node tests/invitaciones-pg.mjs`: PostgreSQL en memoria, sin probar dos conexiones simultáneas.
- `node --import ./tests/support/local-resources.mjs tests/invitaciones-e2e.mjs`: invitado y panel, en inglés, a 320 px y con teclado. El motor de Safari se prueba en GitHub.
- `invitacion.html` sin parámetros es un ensayo con datos ficticios. `?estado=cerrada|llena|sin-red|no-existe`.

## Falta

1. El OK visual de Juan.
2. Permiso y acceso para aplicar la tabla en la base de ensayo.
3. Antes de usarla con gente real: revisar el texto de privacidad de las alergias con el abogado.
