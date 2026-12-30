# Bodas · Programa del día (idea 6)

## Ficha previa al desarrollo
Base E1 cdf05d5b. La nueva invitación incorpora el taller visual, la apertura de sobre, la firma, el calendario y la selección de platos. Las PR #475 y #476 se hicieron sobre la versión anterior. Recuperar los campos públicos programa y FAQ y el salto al RSVP. Conservar el motor visual de E1. No fusionar a ciegas las ramas antiguas.

- En commerce/invitacion.mjs y studio-invitacion-taller.mjs incorporar hasta doce momentos de la fecha del evento o la madrugada siguiente. Inicio, fin opcional, título, lugar, nota pública, aviso de cambio y zona del evento. Mantener el ID al editar y el programa de texto como alternativa.
- En invitacion-pagina.mjs e invitacion.css señalar el momento actual y los anteriores sin reiniciar la respuesta. Probar dos intervalos contiguos, huecos, retraso publicado, salto horario y reloj del invitado en otra zona.
- El dueño autorizado de E1 guarda el programa compartido. El invitado solo lo consulta. Ninguna nota operativa, alergia o ficha nominal viaja en el programa. Validar también la RPC candidata antes de escribir. Riesgos de horarios ambiguos, doble programación y límite de 16 000 bytes. Sin nuevas imágenes ni servicios.
- Ensayo con datos ficticios. Capturar taller, móvil, escritorio, actualización y errores. Conservar las pruebas de menú, QR y formulario. Sin cambios en producción.

## Uso en ensayo
1. En Studio → Fiestas → Preparar una invitación → Día y sitio, completa la fecha y el cierre. Elige la zona del lugar (Madrid por defecto). El calendario y el límite de respuesta siguen las reglas anteriores de E1.
2. Pulsa **Añadir momento**. Escribe la actividad y el inicio. Lugar, nota y fin son opcionales. Todo el programa y las preguntas son visibles para cualquiera con el enlace. Deja los datos internos fuera.
3. Ordena los momentos al introducirlos. Para continuar tras medianoche elige «Día siguiente» en el segundo bloque. Un fin explícito debe pertenecer al mismo día. Sin fin, el siguiente acto cierra el anterior y el último termina al cambiar el día. Si dejas un hueco, ningún acto aparece como actual.
4. Si cambia un horario, edita el bloque, marca «Hora actualizada» y guarda. La nueva hora llega al volver a abrir o recargar el enlace. El indicador «Ahora» cambia solo con el reloj del dispositivo. No se envían avisos ni se sincronizan ediciones en directo.
5. Con cero momentos se recupera el programa de texto. Las preguntas frecuentes se mantienen independientes. Ambos campos admiten 600 caracteres. En la portada con guía se puede saltar al formulario mientras se admitan respuestas y esté en edición.

## Recorrido del dato y límites
- [Taller](../studio-invitacion-taller.mjs) → [editor y vista pública](../invitacion-programa.mjs) → [guardado del dueño](../studio-invitaciones.mjs). Mantener los identificadores al corregir horas. Sigue vigente el límite conjunto de contenido de E1.
- [Reglas](../commerce/programa-evento.mjs) y [RPC candidata](../supabase/candidates/restaurant_invitations.sql) validan orden, fechas locales ambiguas y solapes. La candidata se prueba en una base desechable. Para una base existente preparar y revisar una migración independiente antes de activar.
- [Servidor](../server/celebraciones.mjs) filtra mediante [contentFrom](../commerce/invitacion.mjs). La [página](../invitacion-pagina.mjs) actualiza únicamente los estados horarios. Las traducciones cubren la interfaz, el texto del organizador se conserva.
- Se recuperaron los campos de B01 y se mantiene el sobre de E1. El lacre anterior se interpreta como sobre con iniciales. No se ha migrado toda la personalización de B02. Sin edición delegada de pareja, aprobación del programa del local, agenda privada ni salida a Pantalla.

## Cómo repetir
Con las dependencias de ensayo disponibles (Playwright 1.55, Chromium, GSAP 3.13 y PGlite 0.6.3), desde la raíz de la rama de desarrollo ejecutar los siguientes comandos.

```bash
node tests/programa-evento.mjs
node tests/invitaciones-pg.mjs
FOTOS=../horas node --import ./tests/support/local-resources.mjs tests/programa-evento-e2e.mjs
FOTOS=../taller node --import ./tests/support/local-resources.mjs tests/invitaciones-e2e.mjs panel invitado
npx playwright show-trace ../horas/programa-390.zip
```

La demo local se encuentra en `invitacion.html?programa&abrir=no`. El ensayo usa un reloj fijo y simula Nueva York para un evento de Madrid. Comparar Bienvenida a las 13:59 con Comida a las 14:00, conservar el nombre ya escrito y verificar que cerrar el RSVP retira el botón. En PostgreSQL comprobar dos lecturas del mismo enlace tras corregir la hora y que un campo ajeno al contrato no viaja al invitado.
