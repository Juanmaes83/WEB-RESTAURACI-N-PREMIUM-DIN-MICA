# Bodas · Programa del día (idea 6)

## Ficha previa al desarrollo
Base E1 cdf05d5b. La nueva invitación incorpora el taller visual, la apertura de sobre, la firma, el calendario y la selección de platos. Las PR #475 y #476 se hicieron sobre la versión anterior. Recuperar los campos públicos programa y FAQ y el salto al RSVP. Conservar el motor visual de E1. No fusionar a ciegas las ramas antiguas.

- En commerce/invitacion.mjs y studio-invitacion-taller.mjs incorporar hasta doce momentos de la fecha del evento o la madrugada siguiente. Inicio, fin opcional, título, lugar, nota pública, aviso de cambio y zona del evento. Mantener el ID al editar y el programa de texto como alternativa.
- En invitacion-pagina.mjs e invitacion.css señalar el momento actual y los anteriores sin reiniciar la respuesta. Probar dos intervalos contiguos, huecos, retraso publicado, salto horario y reloj del invitado en otra zona.
- El dueño autorizado de E1 guarda el programa compartido. El invitado solo lo consulta. Ninguna nota operativa, alergia o ficha nominal viaja en el programa. Validar también la RPC candidata antes de escribir. Riesgos de horarios ambiguos, doble programación y límite de 16 000 bytes. Sin nuevas imágenes ni servicios.
- Ensayo con datos ficticios. Capturar taller, móvil, escritorio, actualización y errores. Conservar las pruebas de menú, QR y formulario. Sin cambios en producción.
