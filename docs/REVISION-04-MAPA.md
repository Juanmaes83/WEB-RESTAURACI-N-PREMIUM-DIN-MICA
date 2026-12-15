# Ficha 04 · Lectura del título y consentimiento

Base cac0715e. En el vídeo de #177 (Actions 49559335324) el final de «Encuéntranos» se dibuja sobre el mapa claro a 1280 px. El tamaño dependía de toda la ventana. Ahora depende del ancho interior del texto en el laboratorio y en los estilos públicos. Cuando el panel lateral deja poco espacio se apilan las columnas.

Ejecutar `QA_DIR=qa-privacy node tests/location-maps-privacy-e2e.mjs` con Chromium instalado. El navegador local de esta sesión carece de binario. Usar el trabajo Optional service privacy de la PR para consultar resultado, PNG y vídeo WebM. El mapa está simulado y las fuentes externas bloqueadas. Se comprueba la geometría a 1024, 1191, 1280 y 390 px, además del consentimiento por teclado, rechazo, retirada y recarga.

Juanma puede abrir /labs/module-location-maps/index.html y comprobar el título completo, la legibilidad de la dirección y el acceso al botón de retirada. Repetir con fuentes de marca en la vista pública. Queda pendiente comprobar los demás servicios opcionales. No autorizar un despliegue con esta prueba.
