# Momentos · lote 5: «Volver»

27/12/2026. Quinto lote de las 23 ideas de [`IDEAS-MOTION-27-12.md`](IDEAS-MOTION-27-12.md). **Dormido:** solo se enciende con `HEROES_WOW_TEST=1` y nunca en Producción. Fusionado en #358 (`113ac50`) con la auditoría de Muse y el OK visual de Juan del 27/12.

Página de ensayo: `momentos-volver.html` (`noindex`, datos ficticios). Ningún botón envía nada. `?pieza=fuego|conserva|retorno` enseña una sola pieza y `?dia=AAAA-MM-DD` la enseña ese día. Para ver cada caso: `?visitas=10`, `?fase=cerrada`, `?fase=vuelve` y `?voto=falla`.

## Las tres piezas

**Marcado a Fuego.** La tarjeta de fidelidad es una tabla de roble. En cada visita nueva, el cliente aprieta la madera y el hierro al rojo deja una hoja: humo, brasa y marca oscura para siempre. A la décima se enciende el dibujo del centro y sale el premio que ponga el local. La undécima estrena tabla.

**La Conserva.** Después de cenar, la mesa se guarda en miniatura dentro de un tarro, con el plato y la fecha en la etiqueta. Al año se abre, con luz dorada, y enseña qué comió ese día y la propuesta del local para volver.

**El Retorno.** Tres platos que ya no están en la carta, bajo campanas de plata. El cliente las levanta y vota cuál vuelve. Cuando el local lo confirma, solo se destapa el que vuelve, con su fecha y su botón de reserva.

## Reglas que cumple

- **Marcado a Fuego** solo cuenta visitas que el club da por buenas: con fecha, ya pasadas y una vez cada una. Marcar es un gesto en la pantalla; no crea visitas ni premios.
- **La Conserva** guarda fecha, plato y cuántos eran. Nada más: ni nombre, ni teléfono, ni correo. Se guarda solo en el navegador del cliente, solo si pulsa el botón que lo explica, y lo borra cuando quiere. El tarro se abre 30 días. Pasado ese plazo, los datos se borran la siguiente vez que se abre la página en ese navegador.
- La Conserva no avisa a nadie. Si el cliente quiere aviso, se descarga una cita para su propio calendario.
- **El Retorno** no nombra ganador por su cuenta: lo dice el local, con fecha. Los votos salen solo si están los de todos los platos. Si el voto no se guarda, se dice y no se cuenta.
- Todo funciona con teclado, con movimiento reducido y sin WebGL. Si falta una foto, el texto y los botones siguen ahí. No atrapa el scroll y la página no salta en el móvil.
- Los alérgenos de la página son de ejemplo. En un local real los revisa una persona.

## Fotos: hiperrealistas y en la biblioteca

`assets/biblioteca/momentos-volver/` guarda 9 fotos nuevas (Higgsfield, GPT Image 2) con encargo, trabajo y huella en `PROVENANCE.json`: la tabla limpia y la marcada, el hierro, el tarro, los corchos, la barra de pase y la campana. `tabla-ocho-marcas-v1` es una variante que no usa ninguna pieza. En `tabla-diez-marcas`, las quemaduras son las de la foto generada, recolocadas en diez posiciones iguales porque el original traía ocho. `catalogo.json` pasa a 684 imágenes. Los platos (rabo de toro, cordero, moussaka) ya estaban en la biblioteca.

## Pruebas

`node tests/momentos-volver-e2e.mjs`: 20 comprobaciones por bloques (`datos`, `dormido`, `fuego`, `conserva`, `retorno`), a 1280, 390 y 360 px. En CI corren en `momentos.yml`. Mirado además en WebKit (motor de Safari) a 390 y 1280, y en Chromium a 820 px y en apaisado.

Cinco ayudas que estaban en `momentos-horas.js` (lote 4) pasan a `momentos.js` para que las usen los dos lotes. El lote 4 se comporta igual: su prueba pasa entera.

En la Preview salió un fallo y está corregido: en Safari móvil, al cerrar el tarro la página se desplazaba 41 px, porque el alto se medía antes de cargar la letra. El arreglo está en la ayuda común y sirve también para el lote 4. Medido en WebKit y Chromium de 360 a 820 px: 1 px como mucho.

## Lo que falta

- **Datos del club.** El club real funciona hoy con puntos de pedidos pagados ([`M06-CLUB-REPETICION.md`](M06-CLUB-REPETICION.md)), no con visitas a la mesa. Desde C38 (30/12), dormido, Marcado a Fuego usa los sellos de la tarjeta ([`SOCIOS-DEL-QR.md`](SOCIOS-DEL-QR.md)). Hasta encenderlo es una demostración: no se promete a un local como función activa.
- **Votos de verdad.** «Un voto por persona» necesita el servidor. En la web de cada local el voto es un mensaje de WhatsApp o un correo que envía el cliente; en la página de ensayo es de ejemplo.
- **La Conserva vive en un solo navegador.** Si el cliente cambia de móvil o borra los datos, se pierde.
- En el Studio y en la web de cada local: hecho en #360, dormido ([`MOMENTOS-EN-STUDIO.md`](MOMENTOS-EN-STUDIO.md)). Marcado a Fuego sale con la tarjeta de sellos (C38).
- Sin probar en iPhone y Android de verdad, ni en Firefox.
- Aparte de este lote: `postres/flan`, `tapas/pulpo-gallega` y `asiatico-compartir/siu-mai` tienen un hueco transparente dentro del plato. Aquí no se usan.
