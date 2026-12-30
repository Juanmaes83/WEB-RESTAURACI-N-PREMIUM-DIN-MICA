# C33 · La invitación, en un enlace

30/12/2026. **Dormida.** Usa la llave de Celebraciones, `CELEBRACIONES_TEST`. No hay llave nueva.

## Qué hace

- **El dueño**, en Studio → Fiestas, prepara la invitación: qué se celebra, quién invita, día, hora, sitio, menú, aforo y último día para contestar. Copia el enlace y lo comparte. **La plataforma no envía nada.**
- **El invitado** abre el enlace, dice si viene, con cuántos (hasta 12) y, si quiere, sus alergias. Puede cambiarlo o borrarlo desde el mismo móvil.
- **El local** ve cuántas personas vienen, una lista de alergias para cocina y quién ha contestado.

## E1 · Un solo evento (30/12/2026)

Primer lote de «Grupos y eventos». Amplía esta misma pieza, con la misma llave. **Juan rechazó el primer diseño («formularios simples»). Este es el segundo, rehecho entero. Hecho y dormido. Falta su OK visual.**

### El invitado

- **La abre como un regalo**, con motores que ya teníamos: la caja (`caja.mjs`) impresa con el nombre de la fiesta, la carta plegada con el nombre a mano, el sobre lacrado, la campana de plata, o directa.
- **Cinco estilos:** papel, noche, cartel, jardín y mantel. Seis letras y colores a elegir.
- **Unas palabras escritas a mano**, palabra a palabra, y la **firma del anfitrión** trazo a trazo.
- **Se sienta a la mesa:** añade sillas y cada persona elige sus platos con foto, o en la Carta Viva (`carta-pop.js`).

### El local, en Studio → Fiestas

- **Taller a pantalla completa** (`studio-invitacion-taller.mjs`). Se empieza por cuatro invitaciones ya vestidas: boda, cumpleaños, empresa y cata. Todo se cambia viéndolo en móvil o en ordenador, y «Ver cómo se abre» repite la apertura.
- **Pestañas:** Estilo, Foto, Al abrirla, A mano, Platos, Día y sitio. La firma se dibuja con el dedo o el ratón (reutiliza el trazo de `labs/dedicatorias/engine.mjs`).
- **Platos:** se traen los de sus menús para grupos, o se buscan en la biblioteca y en su carta. Hasta 3 apartados de 10.
- **La lista** enseña el cartel de cada fiesta, las sillas ocupadas, los platos para cocina con foto y número, las alergias y quién ha contestado.
- **Tarjeta con QR** en PNG. La prueba lee el QR y comprueba que lleva a esa invitación.
- **«Mandar por WhatsApp»** abre el WhatsApp del dueño con el enlace escrito. La plataforma no envía nada.

### Lo que no cambia

- **Alérgenos:** se enseñan los que el local confirmó. Si no hay, «pregunta al restaurante». Nunca «sin alérgenos». Si se cambia el nombre de un plato, sus alérgenos y su suplemento se quitan.
- **Suplementos:** se avisa al dueño. El invitado no ve precios.
- Si el dueño cambia el nombre de un plato ya elegido, esas elecciones pasan a «sin elegir».

### Límites de hoy

- El dueño elige fotos de nuestra biblioteca. **Todavía no puede subir la suya.**
- Las fotos de los platos son orientativas y se dice. Sin foto, sale una campana de plata.
- El motor de Safari, un móvil de verdad y un lector de pantalla están **sin probar** con este diseño.
- La PR #475 (bodas, B01) se hizo sobre el diseño antiguo. Hay que rehacerla encima de este.

## Reglas

- Con el enlace se ve la invitación, pero nunca quién más viene, cuántos son ni el aforo.
- Las alergias son datos de salud. Solo se guardan si la persona marca la casilla. Lo comprueban la página, el servidor y la base.
- Las respuestas dejan de verse 30 días después. Se borran la primera vez que alguien abre después el Studio o una invitación de ese local. No hay una tarea que lo haga a su hora: si nadie entra, siguen en la base sin enseñarse.
- La llave de cada invitado se queda en su navegador. El servidor guarda solo su huella. Si borra los datos del navegador, no podrá cambiar su respuesta: el local puede quitarla.
- El aforo cuenta acompañantes, y dos personas que contestan a la vez no se lo saltan (la fila se bloquea).
- Cualquiera con el enlace puede contestar, y más de una vez desde otro navegador. El local puede quitar respuestas. Tope: 600 por invitación.
- La foto lleva el letrero «Imagen orientativa».

## Archivos

`invitacion.html`, `invitacion.css`, `invitacion-pagina.mjs`, `invitacion-demo.mjs`, `invitacion-tarjeta.mjs`, `studio-invitaciones.mjs`, `studio-invitacion-taller.mjs`, `commerce/invitacion.mjs`, tres acciones en `server/celebraciones.mjs` y la candidata `supabase/candidates/restaurant_invitations.sql`, **sin aplicar en ninguna base**.

## Pruebas

- `node tests/invitaciones-pg.mjs`: PostgreSQL en memoria, sin probar dos conexiones simultáneas.
- `node --import ./tests/support/local-resources.mjs tests/invitaciones-e2e.mjs`: invitado y panel, en inglés, a 320 px y con teclado. El motor de Safari se prueba en GitHub.
- `invitacion.html` sin parámetros es un ensayo con datos ficticios. `?estado=cerrada|llena|sin-red|no-existe`.

## Falta

1. El OK visual de Juan al segundo diseño del E1. El de la C33 lo dio el 30/12.
2. Permiso y acceso para aplicar la tabla en la base de ensayo.
3. Antes de usarla con gente real: revisar el texto de privacidad de las alergias con el abogado.
