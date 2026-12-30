# C33 · La invitación, en un enlace

30/12/2026. **Dormida.** Usa la llave de Celebraciones, `CELEBRACIONES_TEST`. No hay llave nueva.

## Qué hace

- **El dueño**, en Studio → Fiestas, prepara la invitación: qué se celebra, quién invita, día, hora, sitio, menú, aforo y último día para contestar. Copia el enlace y lo comparte. **La plataforma no envía nada.**
- **El invitado** abre el enlace, dice si viene, con cuántos (hasta 12) y, si quiere, sus alergias. Puede cambiarlo o borrarlo desde el mismo móvil.
- **El local** ve cuántas personas vienen, una lista de alergias para cocina y quién ha contestado.

## E1 · Un solo evento (30/12/2026)

Primer lote de «Grupos y eventos». Amplía esta misma pieza, con la misma llave. **Hecho y dormido. Falta el OK visual de Juan.**

- **Plantillas:** boda, cumpleaños, comida de empresa y cata. Ponen la foto y unas palabras. No pisan lo que el dueño ya haya escrito.
- **Cada persona elige su plato:** el dueño trae los apartados de sus menús para grupos («Para montar») o los escribe, uno por línea. Hasta 3 apartados de 10 platos. El invitado elige por él y por sus acompañantes, o dice «Aún no lo sé».
- **Cocina** ve cuántos hay de cada plato y cuántos faltan por elegir, y puede copiar la lista.
- **Tarjeta con QR:** un PNG para imprimir o mandar. Se dibuja en el navegador del dueño. La prueba lee el QR y comprueba que lleva a esa invitación.
- **Alérgenos del plato:** se enseñan los que el local confirmó. Si no hay ninguno marcado, el invitado lee «pregunta al restaurante». Nunca se dice «sin alérgenos».
- **Suplementos:** si un plato del menú lleva suplemento, se avisa al dueño. El invitado no ve precios.
- Si el dueño cambia el nombre de un plato ya elegido, esas elecciones pasan a «sin elegir».

## Reglas

- Con el enlace se ve la invitación, pero nunca quién más viene, cuántos son ni el aforo.
- Las alergias son datos de salud. Solo se guardan si la persona marca la casilla. Lo comprueban la página, el servidor y la base.
- Las respuestas dejan de verse 30 días después. Se borran la primera vez que alguien abre después el Studio o una invitación de ese local. No hay una tarea que lo haga a su hora: si nadie entra, siguen en la base sin enseñarse.
- La llave de cada invitado se queda en su navegador. El servidor guarda solo su huella. Si borra los datos del navegador, no podrá cambiar su respuesta: el local puede quitarla.
- El aforo cuenta acompañantes, y dos personas que contestan a la vez no se lo saltan (la fila se bloquea).
- Cualquiera con el enlace puede contestar, y más de una vez desde otro navegador. El local puede quitar respuestas. Tope: 600 por invitación.
- La foto lleva el letrero «Imagen orientativa».

## Archivos

`invitacion.html`, `invitacion.css`, `invitacion-pagina.mjs`, `invitacion-demo.mjs`, `invitacion-tarjeta.mjs`, `studio-invitaciones.mjs`, `commerce/invitacion.mjs`, tres acciones en `server/celebraciones.mjs` y la candidata `supabase/candidates/restaurant_invitations.sql`, **sin aplicar en ninguna base**.

## Pruebas

- `node tests/invitaciones-pg.mjs`: PostgreSQL en memoria, sin probar dos conexiones simultáneas.
- `node --import ./tests/support/local-resources.mjs tests/invitaciones-e2e.mjs`: invitado y panel, en inglés, a 320 px y con teclado. El motor de Safari se prueba en GitHub.
- `invitacion.html` sin parámetros es un ensayo con datos ficticios. `?estado=cerrada|llena|sin-red|no-existe`.

## Falta

1. El OK visual de Juan al E1. El de la C33 lo dio el 30/12.
2. Permiso y acceso para aplicar la tabla en la base de ensayo.
3. Antes de usarla con gente real: revisar el texto de privacidad de las alergias con el abogado.
