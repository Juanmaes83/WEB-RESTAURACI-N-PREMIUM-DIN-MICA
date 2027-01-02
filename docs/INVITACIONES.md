# C33 · La invitación, en un enlace

30/12/2026. **Dormida.** Usa la llave de Celebraciones, `CELEBRACIONES_TEST`. No hay llave nueva.

## Qué hace

- **El dueño**, en Studio → Fiestas, prepara la invitación: qué se celebra, quién invita, día, hora, sitio, menú, aforo y último día para contestar. Copia el enlace y lo comparte. **La plataforma no envía nada.**
- **El invitado** abre el enlace, dice si viene, con cuántos (hasta 12) y, si quiere, sus alergias. Puede cambiarlo o borrarlo desde el mismo móvil.
- **El local** ve cuántas personas vienen, una lista de alergias para cocina y quién ha contestado.

## E1 · Un solo evento (30/12/2026)

Primer lote de «Grupos y eventos». Amplía esta misma pieza, con la misma llave. **Juan rechazó el primer diseño («formularios simples»). Este es el segundo, rehecho entero, con su OK visual del 30/12. Dormido.**

### El invitado

- **La abre como un regalo**, con motores que ya teníamos: la caja (`caja.mjs`) impresa con el nombre de la fiesta, la carta plegada con el nombre a mano, el sobre lacrado, la campana de plata, el telón de terciopelo (B34, 1/1/2027: se abre y aparece el sitio con el nombre de la fiesta), o directa.
- **Los sellos de la respuesta (B35, 1/1/2027).** Encima de «Enviar», un lacre por paso: si viene, el nombre, los platos, las alergias y, si se piden, el autobús y la canción. Se estampan al completarse y llevan a su sitio. Solo enseñan: ni cambian la respuesta ni impiden enviarla. Quien no viene tiene dos, sin preguntas opcionales. Código: `invitacion-sellos.mjs`.
- **Cinco estilos:** papel, noche, cartel, jardín y mantel. Seis letras y colores a elegir.
- **Unas palabras escritas a mano**, palabra a palabra, y la **firma del anfitrión** trazo a trazo.
- **Se sienta a la mesa:** añade sillas y cada persona elige sus platos con foto, o en la Carta Viva (`carta-pop.js`).

### El local, en Studio → Fiestas

- **Taller a pantalla completa** (`studio-invitacion-taller.mjs`). Se empieza por cuatro invitaciones ya vestidas: boda, cumpleaños, empresa y cata. Todo se cambia viéndolo en móvil o en ordenador, y «Ver cómo se abre» repite la apertura.
- **Pestañas:** Estilo, Foto, Al abrirla, A mano, Platos, Día y sitio. La firma se dibuja con el dedo o el ratón (reutiliza el trazo de `labs/dedicatorias/engine.mjs`).
- **Platos:** se traen los de sus menús para grupos, o se buscan en la biblioteca y en su carta. Hasta 3 apartados de 10.
- **La lista** enseña el cartel de cada fiesta, las sillas ocupadas, los platos para cocina con foto y número, las alergias y quién ha contestado.
- **Tarjeta con QR** en PNG. La prueba lee el QR y comprueba que lleva a esa invitación.
- **Papeles con QR (B49).** Cartel de la entrada (A4 o A3), tarjetón de mesa que se dobla y se queda de pie, y cuatro tarjetas de mano por hoja. Con la foto, la letra, el color y el estilo de la invitación, en español o en inglés. El QR es siempre el mismo enlace, antes y durante la fiesta. Cada papel lleva su versión y su fecha. Al pulsar «Imprimir» se apunta qué decía; si luego cambia la hora, el día o el sitio, el panel dice qué papel se ha quedado viejo. No se sabe si la impresora lo sacó, solo que se pulsó. Lo apuntado va en la invitación (`content.papel`) y el servidor no se lo manda a nadie. Código: `evento-papel.mjs` y `commerce/evento-papel.mjs`. Prueba: `tests/evento-papel-e2e.mjs`.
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

## E2 y E3 · El día del evento y lo que va unido (30/12/2026)

Misma llave, `CELEBRACIONES_TEST`. La escena de la tele pide además `SALA_TEST`. **Dormido y sin la tabla aplicada en ninguna base.**

### E2 · Dos enlaces nuevos, en Studio → Fiestas, dentro de cada invitación

- **Para quien organiza.** Ve quién viene, qué come cada uno, quién ha llegado y el presupuesto. **No ve las alergias y no cambia nada.**
- **Para la puerta.** El equipo marca en el móvil quién llega: la familia entera, de uno en uno, o deshacer. También apunta a quien no había avisado. Donde hay alergia pone «avisa a cocina», sin decir cuál.
- **Sin cobertura se sigue marcando.** Se guarda en ese móvil y se envía al volver. Si dos personas marcan lo mismo, manda lo último.
- La puerta marca el día del evento y el siguiente. Antes, solo se mira.
- **Las llaves.** Nacen en el navegador del dueño y van detrás de la almohadilla del enlace. La base guarda solo la huella. El enlace se enseña una vez. Hacer otro anula el anterior.
- Quien llega sin avisar no cuenta como «vienen»: sale aparte.

### E3 · Lo que va unido al evento

| Pieza | Qué hace | Lo que no hace |
|---|---|---|
| Presupuesto | Se pega el enlace de «Tu fiesta». Compara las personas con las que vienen y dice si hoy costaría otra cosa | No reserva ni cobra |
| Pantalla del local | Ese día da la bienvenida con foto, nombres y hora. Se retira a medianoche | No enseña invitados ni el enlace |
| Libro | Se empieza con el nombre y la fecha puestos y queda unido al guardarlo | No pisa otro libro a medias |
| Recuerdos (donde vive el tocadiscos) | Crea el recuerdo con nombre, fecha y sitio | Queda **apagado** y sin fotos hasta que el dueño las ponga |

### Límites de hoy

- La base se prueba con PostgreSQL en memoria, sin dos conexiones a la vez.
- Falta un móvil de verdad sin cobertura en la puerta.
- Si la tele se queda sin red, sigue con el evento guardado hasta la medianoche del local.
- Lo guardado en el móvil de la puerta (nombres y quién llegó) se borra al abrir la página otro día o al retirar el enlace. No antes.
- Los días de la puerta y de cierre van con la hora de la península. La cuenta atrás, con la del lugar: ver `BODAS-CUENTA-ATRAS.md`.

**Archivos:** `evento.html`, `evento.css`, `evento-pagina.mjs`, `evento-demo.mjs`, `studio-evento.mjs`, `commerce/evento.mjs` y `supabase/candidates/restaurant_invitation_day.sql` (va encima de `restaurant_invitations.sql`).

**Ensayo:** `evento.html` y `evento.html?papel=puerta`, con `&cuando=antes`, `&estilo=noche` o `&estado=sin-red|caducado|no-vale|vacio`. La tele, `pantalla.html?estado=evento`.

**Pruebas:** `tests/evento-pg.mjs`, `tests/evento-e2e.mjs` (organiza, puerta y panel), `tests/sala-pg.mjs` y `tests/sala-e2e.mjs`.

## Reglas

- Con el enlace se ve la invitación, pero nunca quién más viene, cuántos son ni el aforo.
- Las alergias son datos de salud. Solo se guardan si la persona marca la casilla. Lo comprueban la página, el servidor y la base.
- Las respuestas dejan de verse 30 días después. Se borran la primera vez que alguien abre después el Studio o una invitación de ese local. No hay una tarea que lo haga a su hora: si nadie entra, siguen en la base sin enseñarse.
- La llave de cada invitado se queda en su navegador. El servidor guarda solo su huella. Si borra los datos del navegador, no podrá cambiar su respuesta: el local puede quitarla.
- El aforo cuenta acompañantes, y dos personas que contestan a la vez no se lo saltan (la fila se bloquea).
- Cualquiera con el enlace puede contestar, y más de una vez desde otro navegador. El local puede quitar respuestas. Tope: 600 por invitación.
- La foto lleva el letrero «Imagen orientativa».

## Reserva la fecha, qué ponerse, guía, inglés y repaso (Bodas B04, B08, B36, B37 y B38)

Sin tablas ni llave nuevas: todo viaja dentro del contenido de la invitación, con `CELEBRACIONES_TEST`.

- **Reserva la fecha.** El invitado ve el nombre, el día y la ciudad. El servidor no manda el sitio, la hora, el menú ni la guía, y rechaza respuestas. El calendario, el WhatsApp y la tarjeta con QR tampoco los dicen. Al pasar a «La invitación completa», el mismo enlace lo enseña todo.
- **Qué ponerse.** Cómo se viste la gente, hasta cinco colores en tela, cómo es el suelo y una nota. El invitado se guarda la tarjeta en PNG.
- **Guía.** Cómo llegar, aparcar, autobús, dormir y un teléfono de ayuda. La dirección va siempre escrita, aunque el mapa no abra. El teléfono lo ve quien tenga el enlace: que sea del local.
- **En inglés.** El dueño traduce frase a frase. Lo que no traduce sale como lo escribió. Si cambia la frase original, la traducción se esconde hasta que la revise. No traduce ninguna máquina.
- **Repaso.** Dice qué falta y lleva hasta allí. Con el día pasado no deja guardar y no se pierde nada.
- **A medias.** Lo que se está haciendo se guarda en ese navegador hasta 14 días. Se borra al guardar, al salir sin guardar o al empezar de nuevo. No lleva datos de invitados.
- Tope: 15.000 bytes por invitación. Si se pasa, lo dice antes de guardar.

## Traer de una hoja (Bodas B45, B47 y B48)

- **Invitados.** En «Un enlace para cada familia», botón «Traer de una hoja». Se pega desde Excel o Google Sheets, se abre un CSV o un `.xlsx`, o se escribe. Las filas con la misma familia se juntan y cuentan sus plazas.
- **Mesas.** En «Quién se sienta dónde», el mismo botón. Una línea por mesa: `Olivo (10): Ana Prado, Luis Gil`. O una hoja con mesa, sillas, forma y nombre.
- Siempre se repasa antes. Lo repetido, lo que ya tiene enlace y lo que no cabe sale marcado y sin elegir. Dos personas con el mismo nombre no se juntan ni se adivinan: se elige.
- Las mesas entran en un solo paso, que se deshace. No se guardan hasta pulsar «Guardar las mesas».
- El archivo se lee en el navegador y no se sube. Tope: 400 filas y 4 MB. Del Excel se lee la primera hoja.
- No trae correos ni teléfonos, y no escribe a nadie. Los nombres de cada familia los pone ella al contestar.

## Archivos

`invitacion.html`, `invitacion.css`, `invitacion-pagina.mjs`, `invitacion-demo.mjs`, `invitacion-tarjeta.mjs`, `studio-invitaciones.mjs`, `studio-invitacion-taller.mjs`, `studio-invitacion-guia.mjs`, `studio-traer-hoja.mjs`, `commerce/evento-hoja.mjs`, `invitacion-guia.mjs`, `commerce/invitacion.mjs`, `commerce/invitacion-guia.mjs`, tres acciones en `server/celebraciones.mjs` y la candidata `supabase/candidates/restaurant_invitations.sql`, **sin aplicar en ninguna base**.

## Pruebas

- `node tests/invitaciones-pg.mjs`: PostgreSQL en memoria, sin probar dos conexiones simultáneas.
- `node --import ./tests/support/local-resources.mjs tests/invitaciones-e2e.mjs`: invitado y panel, en inglés, a 320 px y con teclado. El motor de Safari se prueba en GitHub.
- `invitacion.html` sin parámetros es un ensayo con datos ficticios. `?estado=cerrada|llena|sin-red|no-existe`, `?avance` (reserva la fecha) y `?guia`.

- `tests/invitaciones-familias-e2e.mjs`: del Studio a la familia, la pareja y la cocina, con servicio y Postgres de verdad.
- `tests/evento-hoja-e2e.mjs`: traer invitados y mesas de una hoja.
- `tests/support/textos.mjs`: cada pantalla que se fotografía se mide. Falla si un texto se sale, se recorta, pisa otro o queda montado en un borde. Nace de un fallo que vio Juan el 30/12.

## Falta

1. Verlo en un móvil de verdad. El de la C33 lo dio el 30/12.
2. Permiso y acceso para aplicar la tabla en la base de ensayo.
3. Antes de usarla con gente real: revisar el texto de privacidad de las alergias con el abogado.

## Encontrar la mesa (B44, B52 y B63, 31/12)

- **El camino.** En el taller, pestaña de la guía, una frase por mesa («Pasa la fuente. Es la segunda a la derecha»). Viaja dentro del contenido de la invitación, en `camino`: no hace falta ninguna tabla. El servidor manda a cada invitado solo el de sus mesas, y nada si el dueño no las enseña. Si una mesa cambia de nombre, su frase no se pierde: el taller la deja a la vista para pasarla.
- **El día de la fiesta.** La página del invitado mira cada minuto, y al volver a ella, si su mesa ha cambiado. Avisa con «Ha cambiado. Esta es la buena». Si está escribiendo no se toca nada, y sin red se queda la última.
- **El buscador.** En la página de la puerta, «Que cada uno busque su mesa» llena la pantalla. Pide tres letras, enseña cuatro nombres como mucho y se borra a los treinta segundos. Solo nombre y mesa. Al salir pregunta, porque detrás está la lista; no es un candado: quien tenga el aparato puede decir que sí. Los acompañantes no se encuentran por su nombre, porque la puerta no los recibe a propósito.
- **El cartel.** A4 o A3, en español, en inglés o en las dos lenguas. Los nombres no se traducen.
- **Prueba:** `tests/evento-llegada-e2e.mjs`, y el cartel y el filtro del servidor en `tests/evento-mesas-e2e.mjs`.

## La cámara de la fiesta (E5, 31/12)

Va dentro de cada invitación y tiene su documento: `docs/CAMARA-DE-LA-FIESTA.md`.

## La web viva del evento (C49, fase 1, 31/12)

- **Qué es.** La misma invitación y la misma dirección, que cambia de portada, de orden y de primera acción según el momento: reservar la fecha, contestar, llegar, la fiesta, la mañana siguiente y los recuerdos.
- **Dónde.** Solo en el ensayo: `invitacion.html?web`, y `&momento=reserva|invitacion|llegada|fiesta|noche|recuerdos`. Con un local de verdad, `?web` no hace nada: ahí manda lo que publique el dueño (fase 2).
- **Las reglas** están en `commerce/web-evento.mjs`: fases, qué se enseña en cada una y cuál es la primera acción. Lo que no lleva un permiso exacto no sale. La fiesta acaba a su hora, no a medianoche. Quien dijo que no viene no ve mesa, cámara ni álbum.
- **La página** es `web-evento-vista.mjs`: ordena los trozos que ya tenía la invitación, sin repetirlos. La cámara, la voz y el libro llevan de vuelta al mismo momento (`web-evento-vuelta.mjs`), solo en el ensayo.
- **No hace todavía:** publicar, elegir bloques, ni entrar en la cámara con un toque. Las fotos y las copias son de muestra.
- **Pruebas:** `tests/web-evento.mjs` y `tests/web-evento-e2e.mjs`, en Chromium, Firefox y Safari.

### Fase 2 · la prepara y la publica el dueño (31/12, dormida)

- **Interruptor.** `WEB_EVENTO_TEST`, módulo `web-evento`. Necesita además Celebraciones. Base: `supabase/candidates/restaurant_event_web.sql`, después de `restaurant_invitations.sql` y `restaurant_invitation_day.sql`. **Sin aplicar.**
- **En el Studio** (`studio-web-evento.mjs`), dentro de cada invitación: «La web viva». Se eligen las partes (programa, cómo llegar, la mesa y el libro), a qué hora empieza y acaba, y quién entra. Delante está la página de verdad, con cuatro momentos y tres clases de invitado.
- **Guardar no es publicar.** El invitado solo ve lo publicado. Si otra persona la ha cambiado mientras tanto, avisa y no pisa nada.
- **«Solo cada familia, con el suyo»** lo cumple la base: el enlace general no recibe ni el título ni el sitio, y no puede contestar. Vale también con la web retirada o con el módulo apagado. Solo se abre volviendo a publicar «cualquiera con el enlace».
- **Las horas van aparte del día:** si la fiesta cambia de fecha, se mueven con ella. Acabar antes de empezar es acabar de madrugada. Una hora que ese día no existe, por el cambio de hora, no se adivina: se ve la invitación de siempre.
- **El libro** sale al acabar si está unido y elegido. Pide su código, como siempre.
- **Cámara, voz y álbum:** en la fase 4, abajo.
- **Con el módulo encendido, la página pregunta cada minuto** en qué momento está, y no toca nada mientras alguien escribe.
- **Pruebas:** `tests/web-evento-pg.mjs` y `tests/web-evento-studio-e2e.mjs`.
- **La tele de su sala (fase 3, 31/12).** En «La web viva», al publicarla, sale la dirección de la pantalla de esa fiesta. Si cambia una mesa, el invitado la ve en su móvil sin recargar; la tele enseña el plano con el nombre de cada mesa (B53), nunca quién se sienta. Desde ahí se lanza también el brindis a la vez (B65), en la tele y en los móviles. Ver [`SALA-Y-ESPERA.md`](SALA-Y-ESPERA.md).

### Fase 4 · la cámara, el álbum y la voz a un toque (31/12, dormida)

- **Interruptores.** La web viva y Celebraciones, más `camara-fiesta` para la cámara y `voz-fiesta` para la voz. Base: `supabase/candidates/restaurant_event_pass.sql`, después de la web, la cámara y las voces. **Sin aplicar.**
- **En el Studio** se eligen «La cámara y su álbum» y «Los mensajes de voz». Si falta poner la cámara o crear los enlaces de las familias, lo dice ahí mismo.
- **El invitado** entra con el enlace de su familia y toca. No hay otro código. Al revelarse, el mismo sitio enseña el álbum, solo si hay fotos aprobadas. Con el enlace general se le dice dónde está el código de la sala.
- **El pase.** Es de una familia y de una fiesta, dura tres días como mucho y se guarda solo en esa pestaña. No va en ninguna dirección: ni se copia, ni se reenvía. En la base queda su huella. La cámara no recibe nunca la llave de la familia.
- **Se comprueba en cada operación, en la base.** Deja de valer en el acto si se anula o se cambia el enlace, si la familia dice que no viene, si se quita la cámara de la web o si se retira. Retirar lo propio se puede mientras el enlace de la familia valga.
- **Con un pase no se revisa ni se oye a los demás.** Esas funciones no tienen paso por aquí.
- **Cambio sobre la guía de Codex:** proponía un billete de un solo uso canjeado por una cookie. El billete hacía falta para viajar en la dirección; como el pase no viaja, sobra. El efecto es el mismo con menos piezas.
- **Límites.** El carrete sigue siendo por móvil. Lo que esté esperando cobertura con el pase caducado sale al volver a entrar desde la web. A los treinta días se borran los enlaces de familia: desde entonces el álbum solo se abre con su enlace de siempre.
- **Pruebas:** `tests/pase-evento-pg.mjs` y `tests/pase-evento-e2e.mjs`.

### Fase 5 · la fiesta de ejemplo (31/12, dormida)

- **Dónde.** Al final de `tu-fiesta.html`, y con un atajo arriba. Solo sale si el local tiene encendidas la web viva, la cámara y las voces: no se enseña lo que no se puede dar. No hay base ni llave nuevas.
- **Qué se ve.** La fiesta inventada de Nuria y Tomás, con los momentos de antes, durante y después. Arriba dice «Ejemplo · todo es inventado» y al final lleva a calcular la propia. No envía nada: solo pregunta si está encendido.
- **`ejemplo=<local>`** en la dirección solo dice qué local la enseña. No abre nada suyo, y con un local apagado no sale.
- **El idioma se mantiene** al pasar de la fiesta a la cámara, la voz, el libro o el presupuesto, en esa pestaña.
- **Los días límite.** La web y el pase valen hasta la medianoche del día 30. Antes la web acababa ese día a la hora de la fiesta y salía la invitación antigua. El día 31 se acaban, y al limpiar se borran respuestas y enlaces. El álbum con su enlace de siempre llega al día 90.
- **Pruebas:** `tests/ejemplo-evento-e2e.mjs`, `tests/pase-evento-pg.mjs` y `tests/celebraciones-pg.mjs`.
