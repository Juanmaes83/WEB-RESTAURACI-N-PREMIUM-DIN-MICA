# Food Studio · Guía de entrega de los lotes C a F

Base de lectura del Taller en `f0ccfa5`. Esta guía propone pruebas y pasos de implementación. Los resultados se registran por separado en [el relevo](RELEVO-28-12.md). Mantener las decisiones del local y el contenido de cada restaurante separados.

## Antes del Taller · B

Comprobar que la rama contiene la revisión de la cuerda y el ensayo de Entrada de `00835fb`. Ver [correcciones](CORRECCIONES-JUAN-28-12.md). Para el corte, conservar el modo de asistencia como opción inicial propuesta. El servidor obtiene la modalidad del local. Una petición del navegador nunca decide por sí sola el estado de la reserva.

| Modalidad del local | Resultado tras respuesta válida | Comprobación al volver a abrir |
|---|---|---|
| Asistencia | Vendrás / You're coming | Sigue pendiente de decisión del local. Mostrar la asistencia guardada |
| Reserva completa | Confirmada / Confirmed | Consultar la misma referencia y mostrar la entrada cortada |
| Ensayo | Prueba / Test visible siempre | No escribir en reservas |

Validar clave, local, fecha con zona del restaurante y estado en una operación atómica. Repetir dos solicitudes simultáneas. Solo una puede producir la transición. Si se cancela durante el corte, volver a consultar y respetar la cancelación. Simular pérdida de la respuesta tras guardar. Consultar antes de reintentar. Ningún fallo debe dejar un sello de éxito sin respaldo del servidor.

## C · Taller de Animaciones

**Construido el 28/12.** Estado y pruebas en [Taller de Animaciones](TALLER-DE-ANIMACIONES.md). Lo de abajo es el encargo original.

Seguir [la receta y las coordenadas del pintor](TALLER-DE-ANIMACIONES.md). En la base hay 49 fotogramas de trabajo. Generar las hojas y comprobar transparencia, orden y procedencia antes del motor. El diseño dibujado se limita al Taller. Las demás piezas emplean fotografía o materiales hiperrealistas.

1. Preparar una escena con tiempo explícito. Dibujar el mismo segundo en vista previa y en exportación. Comparar ambos encuadres con la misma semilla y el mismo plato.
2. **C1 · Plato al óleo / Oil portrait.** Elegir plato y marco. Pintar de trazos amplios a detalle. Mantener fuera del lienzo la foto real, nombre, precio y alérgenos. Si faltan estos últimos, mostrar «Pregunta al local» o «Ask the restaurant». Sin WebGL2 mostrar la foto. Probar pérdida del contexto en mitad del trazo.
3. **C2 · La cuadrilla del muro / The mural crew.** Componer entrada, rodillo, brocha, giro y despedida. Revisar a cámara lenta los cambios de postura. La mano sigue el mango y la pintura aparece donde toca la herramienta. Comprobar un nombre largo y el delantal teñido sin alterar la comida.
4. Añadir panel, selector de pieza y previsualización. Conectar `taller-status` en `server/commerce-http.mjs`, carga en `class4-runtime-guard.js` y pestaña en `class51-studio-nav-groups.js`. Activar `TALLER_TEST` solo en Preview de rama. Probar variable ausente, servidor caído y Producción simulada. En los tres casos no se descargan las hojas.
5. Con movimiento reducido presentar la obra final. Al salir de pantalla detener los fotogramas. Al desmontar liberar texturas, eventos y observadores. Verificar que diez aperturas no acumulan lienzos.

## D · Celebraciones

| Pieza y entrada | Construcción propuesta | Prueba de aceptación |
|---|---|---|
| D1 · El libro de tu celebración / Your celebration book · Class 23 | Añadir presentación a `class23-memories-engine.js`. Portada, seis páginas de fotos y dedicatorias. Usar solo medios autorizados. Añadir navegación por botones, gesto y teclado | Volver a la página anterior sin perder el foco. Probar foto ausente, dedicatoria larga y enlace revocado. Bloquear el acceso de otro local también a los archivos |
| D2 · Tu fiesta, antes de pagarla / Preview your event · ¿Cuántos sois? y M13 | Reutilizar la propuesta de grupo. Enseñar salón, plano de mesas, pases y menú desplegable. Separar visualización y presupuesto vigente | Variar comensales y comprobar importes contra M13. Marcar una propuesta caducada. No reservar mesas ni iniciar cobros al recorrerla |

Probar primero con un evento ficticio. Mantener el libro fuera de la web pública hasta validar acceso privado y revocación. Una URL difícil de adivinar por sí sola no acredita permisos.

## E · Sala y espera

**E1 · La pantalla del local / In-store display.** Crear una vista para tele con carta publicada y pizarra vigente. Alternar plato, precio, letrero y QR del local. Verificar lectura a distancia y escanear el QR con otro dispositivo. Al caducar la pizarra retirar el anuncio aunque no haya red. Si no queda contenido vigente, mostrar la marca. Excluir datos de clientes y borradores.

**E2 · Mientras esperas / While you wait.** En `espera.html` y `mesa.html`, comenzar por el puzle fotográfico. Después añadir búsqueda de la tapa, truco de cartas y ruleta. Incluir salida inmediata y controles accesibles. Simular que llega el turno durante el juego. Debe interrumpirlo, anunciar el aviso y devolver el foco al turno. Ningún juego cambia el orden de la cola ni concede premios reales.

## F · Seis entregas independientes

| Pieza | Punto de integración y primera tarea | Riesgo que debe detectar la prueba |
|---|---|---|
| F1 · El panel que contesta / Owner insights | En `studio-summary.mjs`, bajo Tu semana, empezar por días flojos. Seguir con concentración de ventas, peso de categorías, compra conjunta, retorno y margen | Distinguir cierre de cero ventas. Sin costes no calcular beneficio. Sin historial suficiente no inferir retorno. Ofrecer tabla equivalente |
| F2 · El carné vivo / Membership card | Abrir desde `cuenta.html` y alta QR. Mostrar puntos y reverso. Activar brillo solo si el premio está vigente | Cambiar de cuenta y comprobar que desaparecen saldo y código anteriores. Girar el carné no canjea nada |
| F3 · La caja que se abre / Order reveal | En `seguimiento.html` asociar llenado, apertura y recogida con estados del pedido. Abrir únicamente al recibir el estado listo | Un temporizador agotado nunca adelanta el pedido. Una cancelación interrumpe la escena |
| F4 · El sumiller de tres preguntas / Wine finder | En `mesa.html` y `q.html` consultar Class 36. Filtrar por comida, cuerpo y presupuesto. Explicar el resultado y permitir volver atrás | Si se agota el vino o queda fuera de presupuesto, ofrecer nueva búsqueda sin inventar una referencia |
| F5 · La rueda de los años / Through the years | Agrupar fotos autorizadas por año en Historia. Ofrecer selector y lista, además del giro | No atribuir una fecha ficticia a fotos sin año. Cambiar de década con teclado y abrir la foto correcta |
| F6 · El tocadiscos de las noches / Nights on vinyl | Vincular cada portada a una noche de Class 23. Empezar en silencio. Permitir audio propio autorizado tras interacción | Sin audio disponible se siguen viendo recuerdos. Al cambiar de disco detener el anterior y liberar el reproductor |

## Evidencias y continuidad

Por pieza, proponer una rama y una PR. Usar datos ficticios. Procesar por orden. Si falta una dependencia, registrar quién la resuelve y qué se puede validar mientras tanto. Mantener el trabajo de empresa fuera del repositorio.

- Reutilizar `dos-idiomas.js`, `--studio-*` y `--serif`. Probar ES y EN, nombre largo, otra marca y contraste. Confirmar que el cambio de idioma mantiene el estado.
- Ejecutar en serie la prueba Playwright con red y después con `node --import ./tests/support/local-resources.mjs tests/<prueba>.mjs`. Grabar Chromium en móvil emulado y escritorio. Probar WebKit aparte. Indicar qué dispositivos físicos faltan.
- Revisar inicio, gesto, respuesta, error y recuperación en los vídeos. Conservar medios fuera de Git. Para exportaciones verificar con ffprobe duración, tamaño, códec y pistas.
- Para revertir, apagar la función en su Preview y probar el flujo anterior. Exigir verde completo, Muse apto y OK de Juan por lote.

| Pieza | Rama y SHA | PR | Red / local | ES / EN | Evidencia y revisión de Juan | Muse | Bloqueo y próximo paso |
|---|---|---|---|---|---|---|---|
| C1 | Por registrar | Pendiente | Sin ejecutar | Pendiente | Pendiente | Pendiente | Probar el motor de óleo con foto real y movimiento reducido |
