# Relevo de RSVP personal · ideas 9, 10 y 11
## Ficha previa
Base eabc6d6c de #477. E1 ya guarda una respuesta por clave, aforo bajo bloqueo, platos por silla, alergias de grupo con consentimiento y lista del dueño. Ampliar sin otra página ni otro contador de plazas.

- 09. Emitir enlaces privados por unidad desde Studio. Guardar solo la huella y retirar acceso en servidor. Probar dos unidades homónimas, otro evento y revocación.
- 10. Mantener el número de acompañantes y platos. Asociar nombre y alergias opcionales a cada silla adicional. Exigir permiso, limpiar bajas y descartar datos al declinar.
- 11. Mostrar pendientes por unidad, comensales y alergias al dueño. No publicar la lista ni dar acceso general al personal. Verificar con PGlite y Chromium, captura móvil y escritorio. Sin nuevos activos.
- Riesgos. Secreto reenviado, red caída, capacidad simultánea y datos sensibles. Solo ensayo ficticio. No activar ni aplicar SQL remoto.

## Uso y límites de la PR #479
Rama `clientes/bodas-rsvp` sobre `clientes/bodas-programa` (#477). Revisar en ese orden. No desplegado.

1. En Studio → Fiestas, abre **Enlaces personales** debajo de la invitación. Introduce el nombre de la unidad y pulsa **Crear y copiar**. Entrega la copia en privado. No se envía nada automáticamente. El QR general sigue admitiendo respuestas independientes. No mezcles ambos canales para la misma familia porque el total podría duplicarse.
2. Quien tenga el enlace podrá consultar y editar la respuesta de toda la unidad. La clave viaja en el fragmento, se retira de la barra y permanece en memoria. Para volver desde otro dispositivo o después de recargar, abre el enlace original. Sin él se accede al flujo general. Si se pierde, revoca el anterior antes de emitir otro.
3. En la invitación, confirma o declina. Cada silla adicional admite nombre y alergias opcionales. Se mantiene la nota alimentaria general de E1. Al reducir plazas se descartan las últimas sillas. Al guardar un rechazo se eliminan acompañantes, platos y alergias.
4. **Pendientes** cuenta enlaces personales activos sin respuesta. El aforo cuenta personas confirmadas por ambos canales. Revocar impide nuevas consultas y cambios con esa clave y conserva la respuesta en el total. Para sustituirla, quita también la respuesta anterior una vez identificada. Ante homónimos verifica con la familia antes de quitar nada.
5. Pulsa **Actualizar** o activa la consulta cada 30 segundos. Se pausa con la página oculta, mientras editas o con Enlaces personales desplegado. Ciérralo para reanudar. Cocina es una sección del panel del dueño. No compartas la sesión del dueño con sala.

## Mapa de implementación
- [Studio](../studio-invitaciones.mjs) genera 32 bytes aleatorios, copia una sola vez, registra la huella y muestra estados. [Invitación](../invitacion-pagina.mjs) gestiona el secreto y el formulario. [Reglas](../commerce/invitacion.mjs) limita acompañantes, valida consentimiento y prepara cocina.
- [Servidor](../server/celebraciones.mjs) separa las claves personales de las generales y envía la huella a la [candidata SQL](../supabase/candidates/restaurant_invitations.sql). Revisar restaurant_invitation_unit, get, reply, list, forget y purge. Solo el dueño emite y revoca. La purga de E1 se extiende a las unidades pasados 30 días del evento cuando se ejecuta. No es un trabajo programado.
- La candidata crea objetos desde cero. Para una instalación previa preparar migración, retirar la firma antigua de reply y revisar permisos de ambas firmas. No ejecutar este archivo directamente en producción.

## Lote 1 terminado (30/12/2026)
Esto cierra los tres puntos de «Siguiente corte», salvo lo que se dice al final. Dormido con `CELEBRACIONES_TEST`.

- **Un enlace por familia, con sus plazas (1 a 13).** El Studio crea uno o una lista pegada («Familia Prado, 4»). Dos con el mismo nombre no se admiten.
- **Dar otro enlace** apaga el de antes y conserva la respuesta. La llave solo vive en el navegador que la crea: al cerrar la página ya no se puede volver a copiar.
- **Solo contesta quien tiene enlace.** Se enciende solo con el primer enlace. El general sigue sirviendo para mirar. Se puede volver a abrir a todos.
- **Preguntas que se eligen en el taller:** niños y bebés, qué necesitan, autobús y canción.
- **Quién ve qué:** el dueño, todo. Quien organiza, personas, niños, autobús, canciones y quién falta; nunca alergias ni cuidados. La puerta, nada nuevo. Cocina, un enlace propio con platos y alergias con nombre y plato, que caduca al día siguiente y se imprime.
- **Lo empezado vuelve** si se cierra la página, catorce días y en el mismo móvil. No guarda alergias, cuidados ni quién es menor.
- **Aviso de posible repetido** si un nombre con apellido sale en dos familias. No borra ni junta nada: decide el dueño.
- La llave de familia queda en la pestaña para que recargar no la pierda. Al cerrarla hay que abrir otra vez el enlace.

Código: `studio-familias.mjs`, `invitacion-pagina.mjs`, `evento-pagina.mjs` (vista `cocina`) y las dos candidatas SQL. Sin comprobar: dispositivos físicos y una base real.

## Lote 2 · Quién se sienta dónde (30/12/2026, en rama, dormido, con el visto bueno visual de Juan)
- **En el Studio**, dentro de cada invitación: «Las mesas». Se abre a pantalla completa. Se toca a una persona y luego su silla, o se arrastra con el ratón. «Colocar a todos» sienta a cada familia junta y no mueve a quien ya tenía silla.
- **Nadie ocupa dos sillas ni una silla tiene a dos.** Lo comprueba también la base. Si la silla está ocupada, se cambian el sitio.
- **Quien cancela o borra su respuesta suelta la silla sola**, y si añade gente, los nuevos salen en «Por sentar».
- **Avisos:** familia separada, y menor en una mesa sin un adulto suyo. No bloquean: decide el dueño.
- **Dos personas a la vez:** si otra guardó antes, no se pisa; se enseña lo suyo.
- **Quién ve qué:** el invitado, solo su mesa y solo si el dueño lo marca. Quien organiza y la puerta, la mesa sin alergias. Cocina, los platos y las alergias por mesa.
- **Para imprimir:** cartel de la entrada por orden alfabético y hoja de montaje. Ninguna alergia.
- **Desde el 31/12:** cartel en A3 y en dos lenguas, buscador de mesa en la entrada y el camino a cada mesa. Está en [`INVITACIONES.md`](INVITACIONES.md).
- **Falta:** marcar una versión como revisada.

Código: `commerce/evento-mesas.mjs` (reglas), `studio-mesas.mjs`, columna `seating` y `restaurant_invitation_seat` en `restaurant_invitations.sql`. Pruebas: `tests/evento-mesas.mjs` y `tests/evento-mesas-e2e.mjs`.

## Validación reproducible
Desde la raíz, con las dependencias de [BODAS-PROGRAMA](BODAS-PROGRAMA.md), ejecutar por separado.

```bash
node tests/invitaciones-pg.mjs
node tests/evento-pg.mjs
FOTOS=../familia VIDEO=../familia/v node --import ./tests/support/local-resources.mjs tests/invitaciones-familias-e2e.mjs
```

PGlite ejecuta SQL y servidor. La prueba de familias usa el servicio y Postgres de verdad, en Chromium y en Safari; solo simula la sesión del dueño y el portapapeles. Quedan la espera real, caída y recuperación de red, concurrencia, CI completa, otros motores y dispositivos físicos.

## Siguiente corte
> Hecho en el lote 1, arriba. Queda como registro. Las mesas, en el lote 2. La llegada ya existe en E2 (`evento.html`, puerta) y se amplía ahí.

1. Resolver reemisión sobre la misma unidad sin duplicar plazas, identificación inequívoca en la lista, límites de acompañantes por unidad y modo solo personal que cierre respuestas genéricas. Probar revocación en dos dispositivos y entre eventos del mismo local.
2. Incorporar el permiso delegado de pareja y la proyección mínima para cocina. Verificar que la API de sala nunca devuelve información privada. No mostrar alergias en Pantalla.
3. Completar menores y tutor, accesibilidad, transporte, canción y reanudación privada del borrador. Después abordar llegadas y trabajo sin conexión. No asumir que las ideas 9–11 están cerradas.
