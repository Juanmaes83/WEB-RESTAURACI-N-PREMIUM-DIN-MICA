# Motores desde referencias: estado y pendientes

**Actualizado:** 11/12/2026, noche (cortes M, M2, N y O en curso; review `ce92009`). **Estado real y fases para cerrar el proyecto: sección 13.**  
**Base:** `main@388e48a` (sin cambios de esta tanda). Ninguna PR de esta línea está fusionada en `main`; #88 y #89 figuran como «fusionadas» sólo en `review/motores-27-30` (ver 13.1).  
**Preview canónica:** rama `review/motores-27-30`. Es el destino de revisión de los motores y módulos de este documento. [Abrir Preview conjunta](https://restaurant-class20-review-git-922192-juanma-espinosas-projects.vercel.app/)

Este documento es la lista única de lo hecho y de lo pendiente en la línea «motores nuevos a partir de vídeos y prompts de referencia». Cuando se termine o se apruebe una pieza, se actualiza aquí en la misma PR.

---

## 1. Dónde estamos

**14/12/2026.** Main 7c7f7c9 incluye Horno (#161), Kebab (#162) y Platform Layer (#60 y #62). La [verificación local de main](VERIFICACION-LOCAL-MAIN-2026-12-14.md) documenta la batería de ese commit. Consultar la [matriz](MATRIZ-CI-LOCAL-2026-12-14.md) y el [diagnóstico](AVISOS-ROJOS-CI-2026-12-14.md) antes de interpretar los cortes históricos.

- **13/12/2026:** fusionados #134 (Carta sincronizada con la foto de cada plato), #135 (Bodega con botellas reales) y #136 (Galería de presets, Biblioteca y surtidos de Arma tu plato). Abiertos #137 (fichas que no abrían en CI: dos causas, arregladas), #138 (Reservas rediseñadas con Open-Meteo) y #139 (Órbita de carta en `main`). **La CI está parada por el presupuesto de GitHub Actions agotado.** Detalle y orden de fusión en `docs/CONTINUAR-2026-12-12.md`.
- **(Corregido 11/12, noche)** PR de esta línea: #64 a #87 abiertas en borrador (#79 lista, sin fallos), #88 y #89 cerradas por GitHub al quedar sus commits en `review/motores-27-30` (13.1). Ninguna fusionada en `main`, nada en Producción.
  - Motores: Class 27 a 43.
  - Además: el arreglo de «Módulos» (#68), este documento (#70), las pruebas con red y con recursos locales (#77) y el arreglo del guardado obsoleto en la Preview del Studio (#84).
- Las once pruebas de motor (Class 27 a 37) y Módulos (class20) pasan en la rama de revisión, ejecutadas una detrás de otra. Las carreras de las pruebas de class32 y class33 están corregidas (ver sección 7).
- Tras unir el Muro (Class 38) en la rama de revisión se han vuelto a pasar, en serie y en los dos modos, el Muro, Pedido, Lupa, Módulos, la ficha compartida, la Preview real del Studio y el Project State (sección 7.1).
- 17 vídeos de referencia archivados en GitHub con su análisis.
- Un documento de Google con cuatro prompts y su código, auditado.
- Tras unir el Medidor (Class 39) en la rama de revisión (commit `927649c`) se han vuelto a pasar en serie el Medidor y el Muro en los dos modos, y Lupa, la ficha compartida, la Preview real del Studio y el Project Model. Preview comprobada en Vercel con ese commit.
- Tras unir la Luz rasante (Class 40) en la rama de revisión (commit `8316b7f`) se han vuelto a pasar en serie: Luz rasante en los dos modos (116/116), Medidor 123/123, Muro 54/54, Lupa 58/58, la ficha compartida, la Preview real del Studio y el Project Model. Preview comprobada en Vercel con ese commit.
- Tras unir Reservas (Class 41) en la rama de revisión (commit `5bc6a5d`) se han vuelto a pasar en serie: Reservas en los dos modos (78/78), Luz rasante 116/116, Muro 54/54, Medidor 123/123, la ficha compartida, la Preview real del Studio y el Project Model. Preview comprobada en Vercel con ese commit.
- Tras unir Del obrador a la caja (Class 42) en la rama de revisión (commit `3ec9e6a`) se han vuelto a pasar en serie: el obrador en los dos modos (50/50), Pedido 50/50, Pizza Slice Orbit, Half Orbit 24/24, Reservas 78/78, Muro 54/54, la ficha compartida, la Preview real del Studio y el Project Model. Preview comprobada en Vercel con ese commit.
- Tras unir la Visita inmersiva (Class 43) en la rama de revisión (commits `607a32d` y `fe8c060`, sobre tu `c133333`) se han vuelto a pasar en serie: la Visita en los dos modos (54/54), el obrador en los dos modos (50/50, tras corregir una carrera de su prueba, ver sección 7), Reservas 78/78, Muro 54/54, Medidor 123/123, Luz rasante 116/116, Pizza Slice Orbit 94/94, Half Orbit 24/24, gobernanza 22/22, la Preview real del Studio en los dos modos y el Project Model. Preview comprobada en Vercel (sección 7).
- La sección 4 queda cubierta con pilotos de demostración (4.1 a 4.12). **Siguiente pieza: por decidir.** Opciones: las variantes de la sección 5, la ampliación de 4.12 (cocina, día y noche, clip por zona) o el corte de medios de MAREA (sección 7). **(Superado: el orden se fijó el 11/12 → cortes M, N, O y después las variantes de la sección 5; ver sección 13.)**

### 1.0 Auditoría de integración · 11/12/2026 (histórico)

> Recuperada de la copia de este documento en `review/motores-27-30` (`c133333`) al fusionar la documentación tras el #92. Es el estado al cerrar esa auditoría, antes de la fusión: lo vigente está en §13.

- **23 de 26 ramas con PR abierta** (#58–#83) están incorporadas por historial Git en `review/motores-27-30`. A los motores ya revisados se sumaron Design DNA (#58), el selector de dispositivo y el acceso a Carta (#59), el piloto LÚMINA → MAREA (#61), este documento (#70), la corrección de CI de Muro y Ubuntu 24.04 (#78 y #79) y la punta de Medidor (#80). Los nueve archivos que faltaban en el historial de Medidor ya coincidían byte a byte.
- **Validación del código integrado** en `25cca47`, desplegado en la Preview conjunta. En Chrome se comprobaron Carta, escritorio 1440 × 900, horizontal 844 × 390, móvil 390 × 844, sincronización entre Proyecto y visor, Módulos y cambio entre Depth Carousel, Half Orbit y Elegant Orbit. En el piloto de MAREA se comprobaron sus tres imágenes en móvil, avance de plato, ficha y vuelta a Órbita.
- **Pendientes para cerrar.** La comprobación de navegador cubre los recorridos anteriores. La incidencia intermitente de CI de Studio Real Preview se dio por cerrada el 13/12 tras 103 ejecuciones en verde y 12 locales (véase CONTINUAR-2026-12-12.md). La validación del cierre del 14/12 se registra por separado en AVISOS-ROJOS-CI-2026-12-14.md. Platform Layer (#60 y #62) quedó integrado y validado en Preview. Los pendientes históricos de Órbita de carta (#63) no forman parte de esa validación. Reservas conserva el estado de piloto simulado y Visita inmersiva, el de preparación de medios.
- **Destino de la integración** `review/motores-27-30`. Las PR conservan su estado original. `main` y Producción seguían en `388e48a` al cerrar la auditoría.

### 1.1 Hecho

| PR | Pieza | Vídeo de origen | Prueba | Estado |
|---|---|---|---|---|
| #64 | Class 27 · Emplatado por etapas | 212045 BAAN | 60/60 | Borrador, listo para revisión |
| #65 | Class 28 · Carta sincronizada | 211941 catálogo de prendas | 72/72 | Borrador |
| #66 | Class 29 · Cambio de superficie | 212226 selector de sabores | 53/53 | Borrador |
| #67 | Class 30 · Relato de proceso | 204927 Maison Crumb | 63/63 | Borrador |
| #68 | Arreglo: la pestaña «Módulos» del Studio no abría su panel; importar leía mal la exportación v5 | (aviso del usuario) | class20 43 PASS | Borrador |
| #69 | Class 31 · Cinta (carta que desfila en una cinta vista desde arriba) | 234135 SHIO | 46/46 | Borrador |
| #71 | Class 32 · Pedido (extras con precio en la ficha, bolsa con total, salida prueba/WhatsApp/enlace) | 095915 saris + Aero Drift + street-drop | 50/50 | Borrador |
| #72 | Class 33 · Rayos X (lente que sigue al cursor y deja ver dentro: foto de corte del restaurante o, sin ella, radiografía / calor) | prompt OBLT | 40/40 | Borrador |
| #73 | Class 34 · Mesa giratoria (bandeja que gira con los platos; el de delante pasa a una ficha con datos, raciones y «Añadir al pedido» de Class 32) | vídeo 095803 RUFi | 49/49 | Borrador |
| #74 | Class 35 · Arma tu plato y Caja mixta (menú: cada plato elegido vuela a su sitio en la bandeja, ficha lateral y el menú entero al Pedido; caja: N huecos que se llenan, al azar, vaciar, se pide llena) | vídeos 100137 Fitting Room y 234831 sprig | 55/55 | Borrador |
| #75 | Class 36 · Bodega (la carta de vinos como estantería en la pared: al sacar una botella, su etiqueta se despliega en la pared y la copa se llena; ficha con copa / botella y «Marida con»; la interfaz se puede montar sobre una foto del propio local) | prompt Record Wall | 67/67 | Borrador |
| #76 | Class 37 · Lupa (una lupa con aro grabado recorre la foto del plato y amplía la foto real; la lista de al lado marca lo que hay bajo la lente; ratón, dedo, teclado; foto en alta perezosa) | vídeo 090142 Strayfoot | 58/58 | Borrador |
| #77 | Pruebas reproducibles: la misma suite con red real y con GSAP de npm y fotos locales | (encargo del usuario) | remote-resources 9/9 · class21 49/49 · studio-real-preview, en los dos modos | Borrador |
| #78 | Class 38 · Muro de la carta (la carta entera en un muro que se arrastra por filas y columnas y da la vuelta; al pasar, segunda vista y etiqueta con nombre y precio; el clic abre la ficha y desde ella el Pedido) | prompt street-drop | 53/53 en su rama · 54/54 en revisión (con Pedido), en los dos modos | Borrador |
| #80 | Class 39 · Medidor (dial semicircular que traduce un atributo del plato —picante por defecto; curación, maduración o graduación desde el Studio— y filtra la carta por intensidad; aguja con muelle, cifra que es la lectura de la aguja, «Sin dato», valores de demostración marcados) | vídeos 093104 MOLTEN y 234831 sprig | 123/123 en su rama y en revisión, en los dos modos | Borrador, apilada sobre #78 |
| #82 | Class 41 · Reservas con elección de mesa (plano 2D, lista accesible y vista 3D de las mismas mesas; fecha, hora y comensales; retención con cuenta atrás, confirmación o solicitud; foto «vista desde la mesa»; disponibilidad SIMULADA y contrato de proxy probado con un doble tipo OpenResto) | sección 10 | 78/78 en su rama y en revisión, en los dos modos | Borrador, apilada sobre #78 |
| #83 | Class 42 · Del obrador a la caja (pizzas en arco; tabla cenital con cuatro etapas registradas al mismo círculo —masa, ingredientes, horno, corte—; la pizza cortada cae en su caja; «Añadir al pedido» con el id del plato de la carta; sigue al Half Orbit; 10 fotos DEMO con Nano Banana 2.1; precios ficticios en `presets/OBRADOR-PRUEBA.json`) | sección 8 · referencia PALA | 50/50 en su rama y en revisión (en revisión, en los dos modos) | Borrador, apilada sobre #71 (`feature/pedido`) |
| #84 | Arreglo · la Preview del Studio volvía al motor anterior: un motor orbital cargado tarde restauraba el modo guardado tras leer el almacenamiento y pisaba la elección en vivo (Half Orbit) | diagnóstico de la sección 7 | prueba de carrera 6/11 → 11/11 en los dos modos; CI 1/180 con el arreglo | Borrador, sobre #78 |
| #85 | Class 43 · Visita inmersiva por zonas (portada ligera; una escena por zona —fija, en capas registradas o con paso por la puerta—; índice, anterior/siguiente, Reservar y Salir; teclado, móvil y movimiento reducido; LÚMINA guiada con terraza en 3 capas y MAREA libre; 9 imágenes DEMO con Nano Banana 2.1) | sección 9 · referencia Santorini | 54/54 en su rama y en revisión, en los dos modos | Borrador, sobre #78 |
| #81 | Class 40 · Luz rasante (la foto cenital del plato reiluminada en WebGL con su mapa de normales; la luz sigue al cursor, al dedo, al teclado o al scroll; sombra de contacto, «Foto original»; 12 mapas DEMO con Nano Banana 2.1) | vídeo 234239 SHIO | 116/116 en su rama y en revisión, en los dos modos | Borrador, apilada sobre #78 |

Cada PR lleva:

- observado frente a inferido;
- comparación con el código existente;
- control en el Studio;
- configuración de LÚMINA y MAREA;
- separación entre guardado local, backend simulado y servicios reales;
- vídeos MP4 de escritorio y móvil, capturas, comandos y resultados.

### 1.2 Material de referencia guardado

- **Vídeos:** rama `archive/referencias-video-2026-12-09`, carpeta `VIDEOS REFERENCIAS/`.
  - En `2026-12-09/` hay 10 grabaciones y `ANALISIS.md`, con cuatro tandas analizadas.
  - En `2026-12-10/` hay 7 grabaciones.
- **Documento de prompts (Google Docs):** «Record Wall…», id `1TgjN0kSQOeXpi2awSwFeiHNsh5YDEo8RJHZgOF62Xqo`.
  - Contiene cuatro proyectos: Record Wall, street-drop (OFFFORM), OBLT y Aero Drift.
  - Se auditó el 10/12/2026 (sección 3).
- **Repositorio `Juanmaes83/street-drop`:** público, licencia MIT y propiedad del usuario.

### 1.3 Referencias que no necesitan motor nuevo

| Vídeo | Lo cubre |
|---|---|
| 204832 SCOOP | Class 27 (etapas) y Class 26 (Anatomy) |
| 205015 Nocturne | Class 8 (Cinematic Depth Carousel) |
| 212125 Gelato Lab | Class 24 (Half Orbit) |
| 092812 PALA | Class 24 y 11 (arco), Class 27 y 30 (paso a paso) |

---

## 2. Permisos y origen del material (confirmado por el usuario el 10/12/2026)

- **Imágenes del documento de prompts:** son del usuario.
  - Están alojadas en su cuenta de Higgsfield (`user_38xz…`).
  - Al usarlas se **copian al repositorio**, en `assets/<motor>/…`, y no se enlazan en caliente. Así un motor apagado no hace peticiones externas.
- **Prompts de MotionSites:** cubiertos por la suscripción de pago del usuario, que permite usarlos en sus proyectos.
- **street-drop:** licencia MIT y propiedad del usuario.
- **Criterio de código:** reutilizamos las **técnicas** y las reescribimos en nuestra arquitectura.
  - Separamos modelo, motor y Studio.
  - Los datos van en `modules.<clave>` y el motor está apagado por defecto.
  - Sin IDs, rutas ni textos fijos en el motor.
  - No pegamos las páginas sueltas del documento.

---

## 3. Auditoría del documento de prompts (10/12/2026)

| Proyecto | Qué hace | Qué aporta a restauración | Pieza pendiente |
|---|---|---|---|
| **Record Wall** | Interfaz pegada a una foto real de una sala (lienzo fijo 1600×893 escalado a pantalla). 44 lomos de vinilos; al pulsar uno, la funda sale y se despliega, el disco asoma y suena una música generada en el navegador. | Carta de vinos como estantería. Técnica de montar la carta **sobre una foto del propio local**. | 4.5 Bodega |
| **street-drop / OFFFORM** | Vídeo de cabecera que avanza con el scroll. Muro infinito de 40 looks que se arrastra por filas y columnas. Al pasar, cambia la foto y sale una etiqueta. El look vuela a un escenario con panel de talla y «Añadir»; el contador de la bolsa sube. | Muro de la carta. Bolsa con contador. | 4.7 Muro de la carta; 4.1 Pedido |
| **OBLT** | Un foco circular sigue al cursor y deja ver el interior bajo la foto exterior. El titular sube palabra a palabra. | Ver el corte del plato (hamburguesa, croissant, tarta) o la cocina detrás de la sala. | 4.2 Rayos X |
| **Aero Drift** | 12 variantes. Toda la página cambia de color con colores interpolados. El nombre gigante cambia letra a letra y el producto se inclina hacia el cursor. «Añadir» hace volar una copia a la bolsa y llena una barra de «envío gratis». | Vuelo a la bolsa y barra de objetivo para Pedido. Mejora de la transición de Class 25. | 4.1 Pedido; 5.3 mejora de Class 25 |

### 3.1 Las 8 grabaciones de la mañana del 10/12 (las que llegaron con el aviso de «Módulos»)

Aquel día se arregló «Módulos» (PR #68) y se construyó la Cinta (PR #69). El análisis de las otras siete quedó solo en `ANALISIS.md` del archivo, sin explicar en la conversación qué aportaba cada una. Aquí está completo.

| Grabación | Qué se ve | Por qué nos interesa | Cómo lo implementamos | Estado |
|---|---|---|---|---|
| **212125** Gelato Lab | Sabores en un arco; el activo crece y el fondo cambia de color por sabor. | Carta de postres o helados con color por producto. | Ya lo hace Class 24 (Half Orbit) con su color por producto. Solo hay que configurarlo con fotos propias. | Cubierto, sin motor nuevo |
| **212226** Selector de sabores | Envase fijo; al cambiar de sabor cambian su etiqueta, su color, los ingredientes y el titular. | Bebidas, salsas o conservas propias: un mismo envase con varias versiones. | Class 29, «Cambio de superficie». | **Hecho**, PR #66 |
| **234135** SHIO, cinta de sushi | Vista cenital de una cinta con platos que pasan; el del centro da su ficha. | Carta que desfila: restauración pura y distinta de todo lo que había. | Class 31, «Cinta»: el scroll mueve la cinta y el plato del centro muestra nombre, descripción y precio. | **Hecho**, PR #69 |
| **234239** SHIO, taller de luz | Mapa de profundidad del plato para mover la luz y afinar sombras. | La foto del plato reacciona a la luz como si fuera 3D: muy premium sin vídeo. | 4.9 «Luz rasante»: un mapa de normales por foto y una luz que sigue al cursor o al scroll. Es experimental porque necesita ese mapa. | **HECHO** (#81) |
| **234831** sprig | Cada sabor llena la pantalla de color; medidor de calorías; «Add a 12-pack»: una caja de 12 que se llena lata a lata. | Componer un pack (menú degustación, caja de pasteles, raciones para compartir) y verlo llenarse. El medidor sirve para cualquier atributo. | La caja va dentro de 4.4 «Arma tu plato», sobre el módulo Pedido. El medidor es 4.8. El color por sabor ya lo hace Class 25. | Caja **hecha**, PR #74; medidor pendiente (4.8) |
| **090142** Strayfoot | «Look closer»: una lupa recorre la zapatilla y amplía el material, y la lista marca lo que hay bajo la lente. | Ver de cerca la textura real del plato (costra, miga, glaseado) sin abrir otra foto. | 4.6 «Lupa»: lente que sigue al cursor (en móvil, al dedo) sobre la foto en alta, con la lista de elementos sincronizada. El despiece ya lo hace Class 26. | Hecho (#76) |
| **092812** PALA | Pizzas en un arco con color por pizza, paso a paso de cómo se hace y pedido a domicilio. | Confirma la línea carta + proceso + pedido. | Arco: Class 24 y 11. Paso a paso: Class 27 y 30. El pedido es el módulo 4.1. | Cubierto; aporta al Pedido |
| **093104** MOLTEN | Medidor semicircular de picante (Scoville) cuya aguja sube al cambiar de salsa; filtro por intensidad; carrito. | Comunicar un atributo (picante, curación, maduración, graduación) de forma visual y filtrar la carta con él. | 4.8 «Medidor»: un dial animado ligado a un campo numérico de cada plato, y filtro por rango. | Pendiente |

### 3.2 Las 4 grabaciones de moda (10/12, 09:58–10:01)

| Grabación | Qué se ve | Por qué nos interesa | Cómo lo implementamos | Estado |
|---|---|---|---|---|
| **095803** RUFi | Percha circular de 12 prendas que gira; clic → ficha con «Add to cart». | El círculo cerrado y el paso de «mesa» a «ficha» no existen en ningún motor. | 4.3 «Mesa giratoria»: bandeja en tres cuartos; clic → ficha con Pedido. | **Hecho**, PR #73 |
| **095915** saris y mosaico | La tela se despliega al pasar; ficha con extras de pago y bolsa lateral. | Es el patrón de venta: extras con precio y bolsa. | 4.1 Pedido; 5.2 «vídeo al pasar» en la ficha. | Pedido **hecho**, PR #71; 5.2 pendiente |
| **100001** BRRR | Barra con prendas colgadas que se balancean al pasar; etiqueta con precio. | Charcutería (jamones, embutidos) u obrador (panes colgados). | 5.1 «Modo colgado» de la Cinta, sin motor propio. | Hecho (12/12/2026) |
| **100137** Fitting Room | El modelo se viste con la prenda elegida. | El cliente compone su plato y lo ve montado. | 4.4 «Arma tu plato»: en LÚMINA, menú con platos enteros de su carta (no tiene platos por capas). | **Hecho**, PR #74 |

### 3.3 Las 2 grabaciones del 09/12 sin analizar hasta el 11/12 (VINTERLYS y TABIJI)

Llegaron con el resto pero no se archivaron ni se analizaron. Se analizan aquí el 11/12, por la noche, y **son lo que faltaba por implementar**. Estado: **sin implementar; se suman a la fase A (sección 5, 5.7 a 5.13)**.

| Grabación | Qué se ve | Lo que ya lo cubre | Lo que falta |
|---|---|---|---|
| **180615** VINTERLYS (chocolatería nórdica, 29,6 s) | Seis tabletas para seis noches largas. Cada cambio de producto vierte el chocolate, lo cuaja y lo rompe en trozos que caen. Dos tabletas se parten por la mitad a lo largo de un recorrido horizontal (pantalla partida). Un farol se abre en rayos de luz y bombones. «Build a winter box»: Size · Fill · Wrap · Note · Close. | Pedido (Class 32): precio y añadir. Caja mixta (Class 35): tamaño y llenado. Cambio de color (Class 25). | **5.7** transición «verter, cuajar y romper» entre productos; **5.8** pantalla partida (dos productos comparten la pantalla y la línea de corte avanza con el scroll); **5.9** revelado con rayos de luz; **5.10** pasos «Envolver» y «Nota» en la Caja mixta. |
| **restaurantes videos** TABIJI (barra de degustación japonesa, 26,3 s) | Seis platos regionales sobre una pista lacada que gira («Drag to travel», 05/06). Palabras gigantes en 3D detrás del plato (WAGYU, RAMEN, KATSEN, MATCHA) y cambio de mundo con una pincelada. Un cuenco de ramen que se monta con el scroll. Paneles de carta que se apilan. Empuje con parallax hacia la barra («Six stops. One counter.»). Una línea dorada que traza la ruta sobre una mesa. | Mesa giratoria (Class 34) y Half Orbit (Class 24): la pista. Emplatado por etapas (Class 27, con scroll): el cuenco. Nombre gigante: variante 5.3. Dolly de la Visita (Class 43): el empuje. | **5.11** transición de pincelada entre mundos, junto al nombre gigante de 5.3; **5.12** carta en paneles que se apilan con el scroll; **5.13** ruta dorada que se dibuja con el scroll y une las paradas (el origen de cada plato sobre un mapa o una mesa). |

Archivo: las dos grabaciones se incorporan a `archive/referencias-video-2026-12-09`, en `VIDEOS REFERENCIAS/2026-12-09/`.

### 3.4 Las 5 grabaciones del 12/12/2026 (PLEAT, GLAZIER y tres repetidas)

Analizadas el 12/12/2026, por la noche, fotograma a fotograma (1 por segundo).

**Repetidas.** Tres son **idénticas byte a byte** a las del archivo, ya analizadas: 204832 SCOOP, 204927 Maison Crumb y 092812 PALA (secciones 1.3 y 3.1). No aportan nada nuevo.

| Grabación | Qué se ve (observado) | Lo que ya lo cubre | Lo que falta (inferido) | ¿Interesa? |
|---|---|---|---|---|
| **EMPANADAS** · PLEAT, dim sum (26,6 s) | Cinco cestas de vapor de bambú, una por plato: har gow, xiao long bao, char siu bao, siu mai y liu sha bao. **«Lift the lid»**: la tapa se levanta y deja ver las piezas. Unos **palillos siguen al cursor**, cogen una pieza y la levantan. El bollo de crema **se abre y deja salir la yema líquida**. Un contador **«Fresh out 00:0N»** empieza al destapar. Un **selector de cestas apiladas**, con el nombre en chino, cambia de plato. El cambio de plato se hace con una **nube de vapor** que tapa la escena; después cambian el color de fondo, el carácter gigante y los ingredientes que flotan. También tiene «Add this basket», piezas y precio. | Chromatic (Class 25): mundo de color, nombre gigante e ingredientes flotantes. Rayos X (Class 33) y Anatomy (Class 26): ver dentro. Pedido (Class 32): añadir. Mesa giratoria (Class 34): un selector distinto. | **4.13 «Destapar»** (motor nuevo): tapa → piezas → coger una pieza → abrirla, con el contador «recién salido». **5.14 Vapor**: transición nueva para Chromatic. | **Sí, mucho.** Es restauración pura y no existe en ningún motor: destapar la campana, la cesta de vapor, la cazuela o el tajín es un gesto de servicio de sala. |
| **DONUTS** · GLAZIER, donuts (24,9 s) | Cinco donuts, uno por sabor, cada uno con su mundo de color y su palabra gigante detrás (STRAWBERRY, MAPLE, YUZU, BRAMBLE, SESAME). Los ingredientes flotan. La transición es un fundido de color, o una **ola de glaseado que sube** (yuzu). **El cursor deja caer toppings** (fideos de colores, nueces, sésamo) que rebotan y desaparecen. **«Today's batch 207 left»** baja a 206 y luego a 205. Selector de miniaturas y precio por media docena («Add a half-dozen»). | Casi todo: Chromatic (Class 25) con nombre gigante (5.3); la ola es «Verter» (5.7); la media docena es la caja de Class 35; el precio y el añadir, Pedido (Class 32). | **5.15 Toppings al cursor**: lluvia de toppings por producto, ligada al cursor. **5.16 Contador de hornada**: unidades que quedan hoy, en Pedido. | **Poco.** Confirma lo que ya tenemos. Solo aporta dos detalles pequeños. |

Archivo: las dos nuevas se incorporan a `archive/referencias-video-2026-12-09`, en `VIDEOS REFERENCIAS/2026-12-12/`, con su `ANALISIS.md`.

---

## 4. Pendiente: módulos y motores nuevos (orden aprobado)

Cada pieza sigue la **metodología de la sección 6**. La numeración «Class» es provisional y se fija al abrir la PR.

### 4.1 Módulo «Pedido» — Class 32 · **HECHO**, PR #71 (rama `feature/pedido`)

> Hecho el 10/12/2026: 50/50 en la prueba y vídeos en `tests/video/order-*.mp4`. Detalle en `docs/CLASS-32-ORDER.md`.
> **Pizza, hecho (13/12):** la ficha propia de Pizza (`#product-detail`, Class 21) lleva el bloque de pedido. Las pizzas entran en el catálogo del pedido por su id (`pizzaSliceOrbit.products`), con su precio y la foto de su porción. Admiten variantes y extras por id; sin precio, quedan «a consultar». Prueba: `tests/variant-order-pizza-e2e.mjs`, 16/16 en los dos modos. Limitación: el panel «Pedido» del Studio aún no lista las pizzas (sus extras y variantes se ponen por configuración). Detalle visto al probar, anterior a este cambio: la ficha de Pizza enseña el precio tal cual lo escribe el Studio («14,50», sin «€»).
> **Dish Stage y Product Rail, hecho (13/12):** se abren dentro de la shell en un iframe del mismo origen. El puente del hijo, `class32-order-frame.js` (sólo en la puerta de producto de `experiences/`), registra su ficha en el Pedido de la página madre (`RestaurantOrder.attachFrameHost` / `sync`), que pone ahí su mismo bloque y el botón de la bolsa. Hay una sola bolsa y un solo catálogo, y la bolsa se abre por encima de la shell. Sin shell o con el Pedido apagado, la experiencia queda como siempre. Desde el iframe no vuela la foto, porque sus coordenadas no son las de la madre. Arreglado de paso: un nodo de un iframe cerrado sigue «conectado» a su documento muerto y Chrome le quita las escuchas, así que ya no se reutiliza. Prueba: `tests/variant-order-experiences-e2e.mjs`, 18/18 en los dos modos. Visto al probar, anterior a este cambio: las experiencias enseñan el nombre base del plato («Wild Red Prawn»), no el traducido que enseña la bolsa («Gamba roja salvaje»).

Es la base que usarán los demás motores. Hoy el proyecto enseña muy bien los platos, pero no permite pedir: no hay carrito en el código y la ficha compartida (Class 21) solo informa.

- Extras con precio en la ficha de cada plato.
- Bolsa lateral con cantidades y total, y un contador en la cabecera.
- Vuelo del plato a la bolsa al añadir (Aero Drift, street-drop).
- Barra de objetivo opcional, por ejemplo «te faltan 6 € para el postre». La regla la configura el restaurante y por defecto está apagada.
- Salida en tres niveles:
  - **local:** la bolsa se guarda en el navegador;
  - **simulado:** «Confirmar pedido» sin cobrar nada;
  - **real:** envío por WhatsApp (módulo existente de Class 20) o a un enlace de pedidos del restaurante.
- **Sin pagos.**
- **Referencias:**
  - vídeo 095915 (saris: extras marcables con total y bolsa lateral);
  - vídeos 095803 RUFi, 100137 Fitting Room, 090142 Strayfoot y 093104 MOLTEN (añadir al carrito y contador);
  - vídeo 092812 PALA (pedido a domicilio);
  - prompts street-drop y Aero Drift.

### 4.2 Rayos X — Class 33 · **HECHO**, PR #72 (rama `feature/rayos-x`)

> Hecho el 10/12/2026: 40/40 en la prueba y vídeos en `tests/video/xray-*.mp4`. Detalle en `docs/CLASS-33-XRAY.md`.
> **Pendiente del restaurante:** fotos de corte con el mismo encuadre que la de fuera (plato entero y cortado, o sala y cocina). Sin ellas, la lente revela la misma foto como radiografía o en calor.

Un foco sigue al cursor y deja ver una segunda foto alineada bajo la primera: el corte del plato, o la cocina detrás de la sala. En móvil, el foco se arrastra con el dedo. Con movimiento reducido, se sustituye por un conmutador entre las dos fotos.

- **Referencia:** prompt OBLT.

### 4.3 Mesa giratoria — Class 34 · **HECHO**, PR #73 (rama `feature/mesa-giratoria`)

> Hecho el 10/12/2026: 49/49 en la prueba, y vídeos en `tests/video/turntable-*.mp4`. Detalle en `docs/CLASS-34-TURNTABLE.md`.
> **Conectado con Pedido:** en la rama de revisión, las raciones elegidas en la ficha llegan a la bolsa real de Class 32.
> ~~**Pendiente:** las raciones son cantidades (1, 2, 3); para «media / entera» con precio propio, antes hay que añadir variantes de precio al Pedido.~~ **HECHO (13/12/2026):** el Pedido tiene variantes de precio por plato (`modules.order.variants`) y la ficha de la Mesa giratoria deja elegir la variante además de las raciones (ver `docs/CLASS-32-ORDER.md`, «Variantes de precio»).

Bandeja giratoria (lazy Susan) vista en tres cuartos, con los platos alrededor. El plato de delante da su ficha. Con un clic, la mesa se desenfoca y el plato pasa a una ficha con opciones, enlazada con Pedido.

- **Referencia:** vídeo 095803 RUFi («The Round Rack»).
- Class 24 y Class 8 no cierran el círculo ni tienen modo detalle.

### 4.4 Arma tu plato — Class 35 · **HECHO**, PR #74 (rama `feature/arma-tu-plato`)

> Hecho el 10/12/2026: 55/55 en la prueba, y vídeos en `tests/video/composer-*.mp4`. Detalle en `docs/CLASS-35-COMPOSER.md`.
> Dos modos: **menú** (LÚMINA: entrante, principal y postre opcional de su carta) y **caja** (MAREA: «La bandeja de la lonja», 6 raciones).
> **Conectado con Pedido:** en la rama de revisión, el menú entra plato a plato y la caja llena, con sus raciones, en la bolsa real de Class 32.
> **Pendiente:**
> - un precio cerrado de menú o de caja necesita antes un precio de pack en el Pedido (hoy el total es la suma de la carta);
> - el plato «por capas» (base, proteína, extras) funciona con la misma configuración, pero hacen falta fotos por capas del propio restaurante: LÚMINA no tiene ningún plato así y no se ha inventado.

Idea original: el cliente elige base, proteína y extras (bowl, hamburguesa, pizza, menú del día) y ve el plato compuesto en el centro con capas recortadas, como en Class 26. Usa Pedido para precio y salida.

- Absorbe la **Caja mixta**: componer un pack (menú degustación, caja de pasteles) y ver la caja llenarse.
- **Referencias:** vídeo 100137 Fitting Room y vídeo 234831 sprig («Your fridge», caja de 12).

### 4.5 Bodega — Class 36 · **HECHO**, PR #75 (rama `feature/bodega`)

> Hecho el 10/12/2026: 67/67 en la prueba, y vídeos en `tests/video/cellar-*.mp4`. Detalle en `docs/CLASS-36-CELLAR.md`.
> LÚMINA: «Cada plato, su copa», los 6 vinos que su carta ya nombra en el maridaje, cada uno enlazado a su plato. MAREA: «La barra», 3 botellas con una cerveza y el botón «Sonido».
> **La técnica de la foto del local** está hecha y probada: con una foto subida en el Studio, la pared y las botellas caen sobre ella a cualquier tamaño (medido en píxeles a 4 tamaños).
> **Pendiente:**
> - los precios por copa y por botella de LÚMINA son **de ejemplo**: hay que poner los reales en el Studio;
> - no hay ninguna foto de la sala en el repositorio: la pared y la balda se dibujan con los colores de cada restaurante hasta que se suba una;
> - ~~los vinos no entran en el Pedido (Class 32)~~ **HECHO (13/12/2026):** con el Pedido publicado, la ficha de cada vino lleva «Añadir» junto a la copa y a la botella (ver `docs/CLASS-32-ORDER.md`, «Bebidas de la Bodega»);
> - los textos y vinos de la Bodega no tienen versión en inglés.

La carta de vinos como estantería sobre una foto del local. Al sacar una botella, se despliega su etiqueta con D.O., añada y precio por copa o botella.

- Incluye la técnica reutilizable de **posicionar la interfaz sobre una foto del propio restaurante**, con lienzo fijo escalado y recorte responsive.
- Opcional y apagado por defecto: ambiente sonoro generado en el navegador, sin archivos de audio.
- **Referencia:** prompt Record Wall.

### 4.6 Lupa — Class 37 · **HECHO**, PR #76 (rama `feature/lupa`)

> Hecho el 10/12/2026: 58/58 en la prueba, y vídeos en `tests/video/loupe-*.mp4`. Detalle en `docs/CLASS-37-LOUPE.md`.
> - **Aumento:** la lente amplía la foto real y nunca más de lo que dan sus píxeles (mínimo ×1,5). Para más aumento, el restaurante sube la misma foto en alta, que solo se descarga cuando la sección se acerca a la pantalla.
> - **Zonas:** se guardan en fracciones de la foto. En el Studio se crean con «Usar la posición de la lupa».
> - **Bordes:** al salir de la foto, la lente no tapa la columna de texto.
> - **Móvil:** deslizar sobre la foto hace scroll y no mueve la lupa.
> - **LÚMINA:** 3 platos de su carta con sus zonas. **MAREA:** un plato libre, sin ficha enlazada, con su foto en alta.
> **Pendiente:**
> - en escritorio, las fotos de LÚMINA (850 px) dan ×1,5 y no el ×2,4 pedido: hace falta la misma foto en alta, de unos 1500 px;
> - las zonas están colocadas mirando cada foto y hay que revisarlas en el Studio;
> - los textos de MAREA son de ejemplo;
> - los textos de la Lupa no tienen versión en inglés.

Una lente que el visitante pasea sobre la foto del plato y que amplía la textura real. La lista de elementos marca lo que hay bajo la lente.

- **Referencia:** vídeo 090142 Strayfoot («Look closer»).
- El despiece por capas ya está en Class 26.

### 4.7 Muro de la carta — Class 38 · **HECHO**, PR #78 (rama `feature/muro-carta`)

> Hecho el 10/12/2026: 53/53 en su rama y 54/54 en la rama de revisión (donde se suma el Pedido), con red y con recursos locales. Vídeos en `tests/video/menu-wall-*.mp4`. Detalle en `docs/CLASS-38-MENU-WALL.md`.
> - **Muro:** rejilla en toro con una copia en el borde; muelle al sujetar y al asentarse, lanzamiento que aterriza en un plato entero, orden inicial sin vecinos repetidos (tampoco en las costuras).
> - **Hover:** segunda vista diferida y etiqueta blanca con nombre y precio, girada en la última columna. En el móvil no hay etiqueta: el toque abre la ficha.
> - **Ficha y Pedido:** el clic abre la ficha compartida; en la rama de revisión, «Añadir al pedido» desde esa ficha mete ESE plato en la bolsa.
> - **LÚMINA:** sus seis platos, recortados de sus propias fotos para quitar el halo gris (script reproducible). **MAREA:** seis platos con precios y textos de demostración y segundas vistas a tres cuartos generadas (3 créditos, procedencia en `assets/menu-wall/marea/PROVENANCE.json`).
> - **Arreglo del 10/12/2026 (commit `9e30231`):** los recortes de LÚMINA tenían agujeros transparentes en la comida (la capa de plato del carrusel de profundidad no lleva la comida). Rehechos desde la foto completa de la carta: centro 100 % opaco. Muro 53/53 (rama) y 54/54 (revisión) en los dos modos.
> **Pendiente:**
> - fotos reales del cliente (vista cenital recortada y segunda vista por plato) para sustituir las de MAREA;
> - los textos del Muro (titular, avisos) no tienen versión en inglés; los nombres de los platos sí;
> - señalado, no corregido: MAREA-ORDER, CONVEYOR y CLASS06 enseñan fotos de LÚMINA con otros nombres («Arroz seco de sepia» enseña la lubina), y en MAREA-SYNCED-CATALOG los textos de `i18n` son de otros platos (claves `dish-0N` frente a platos `m-0N`).

Todos los platos en un muro infinito que se arrastra por filas y columnas. Al pasar el cursor por un plato, cambia su foto y sale una etiqueta. Al hacer clic, se abre la ficha compartida (Class 21) y se puede añadir a Pedido.

- **Referencia:** prompt street-drop.

### 4.8 Medidor — Class 39 · **HECHO**, PR #80 (rama `feature/medidor`)

> Hecho el 10/12/2026. PR en borrador apilada sobre `feature/muro-carta` (#78): reutiliza la carta y las fotos de MAREA de esa rama; el diff de la PR enseña sólo Class 39. Detalle en `docs/CLASS-39-METER.md`; vídeos en `tests/video/meter-*.mp4`.
> - **Commit probado:** `2a5af18` (rama) y `927649c` (revisión, con el Muro v2). class39 **123/123 con red y 123/123 con recursos locales** en los dos; class38 53/53 (rama) y 54/54 (revisión) en los dos modos; class37, class21, studio-real-preview (dos modos) y project-model PASS.
> - **Preview:** desplegada en Vercel con `927649c` (READY); `class39-meter-engine.js` y `class4-runtime-guard.js` servidos son idénticos al commit (etag = md5).
> - **Medios:** sin imágenes nuevas ni créditos. Todos los valores de picante son de DEMOSTRACIÓN y se marcan en Studio y en la web.
> **Cómo probarlo en la Preview:**
> 1. Studio → pestaña **Medidor** → «Publicar». Aparece «¿Cuánto pica cada plato?» antes de la visita.
> 2. Cambia de plato con la tira, las flechas o ‹ ›: aguja, cifra, tramo, ficha y «Valor de ejemplo» cambian juntos. El postre de miel quemada (`dish-06`) dice «Sin dato».
> 3. Pulsa un tramo («Suave», «Picante»…): si el plato activo queda fuera, pasa a activo el primero visible; «Ver la ficha» abre la ficha de ESE plato.
> 4. En el Studio, cambia el valor de un plato o el atributo (Curación, Maduración, Graduación) y pulsa «Ver en el medidor ↗».
> 5. Importa `presets/MAREA-MEDIDOR.json` (MAREA; «Pescado de lonja» queda sin dato a propósito). Repite en móvil y con movimiento reducido (la aguja salta).
> **Hecho (13/12):** escala logarítmica y plantilla Scoville (0–3.000.000 SHU). **Pendiente:** textos del medidor sin versión en inglés.

Un dial semicircular que traduce un atributo del plato (picante, curación, maduración o grado) y anima la aguja y la cifra al cambiar de plato. Sirve también como filtro por intensidad.

- **Referencias:** vídeo 093104 MOLTEN (Scoville) y vídeo 234831 sprig (calorías).

### 4.9 Luz rasante — Class 40 · **HECHO**, PR #81 (rama `feature/luz-rasante`)

> Hecho el 10–11/12/2026. PR en borrador apilada sobre `feature/muro-carta` (#78): reutiliza los recortes cenitales del Muro y la carta de MAREA. Detalle en `docs/CLASS-40-RELIGHT.md`; vídeos en `tests/video/relight-*.mp4`.
> - **Commit probado:** `52bf2d3` (rama) y `8316b7f` (revisión). class40 **116/116 con red y 116/116 con recursos locales** en los dos. La prueba clave compara los píxeles del lienzo con el modelo: coincide el 100 % de las muestras, con una mediana de unos 1 nivel de diferencia. En la rama: class38 53/53, class21 y studio-real-preview en los dos modos, project-model PASS. En la revisión: class39 123/123, class38 54/54, class37 58/58, class21, studio-real-preview y project-model PASS.
> - **Preview:** desplegada en Vercel con `8316b7f` (READY). `class40-relight-model.js` servido es idéntico al commit (etag = md5).
> - **Medios:** 12 mapas de normales DEMO (6 LÚMINA, 6 MAREA) con **Nano Banana 2.1** (Higgsfield). Coste: 19,5 créditos, con una prueba descartada. Procedencia en `assets/relight/PROVENANCE.json`. Diez de doce salieron en convención DirectX y se corrigieron automáticamente. La web avisa con «Relieve de demostración».
> **Cómo probarlo en la Preview:**
> 1. Studio → pestaña **Luz** → «Publicar». Aparece «Mueve la luz sobre el plato» antes de la visita.
> 2. Pasa el cursor por el plato: en el centro la luz es cenital y en el borde rasante; la sombra va al lado contrario. Sin tocar, al hacer scroll la luz barre de izquierda a derecha.
> 3. «Foto original» para comparar. Cambia de plato en la tira; «Ver la ficha» abre la ficha del plato.
> 4. Teclado: tabula hasta el plato y usa las flechas; Inicio vuelve a la luz de partida. En móvil, arrastra el dedo sobre el plato.
> 5. En el Studio, mueve relieve, brillo o calidez y pulsa «Ver en Luz rasante ↗» en un plato. Importa `presets/MAREA-LUZ-RASANTE.json` para MAREA.
> **Pendiente:**
> - oclusión al pie del plato («Plate foot AO»);
> - textos sin versión en inglés;
> - sustituir los mapas de demo por mapas del restaurante (ficha en el documento de la clase).

Reiluminar la foto de un plato con un mapa de normales para que la luz responda al scroll o al cursor. Necesita un mapa por foto.

- **Referencia:** vídeo 234239 SHIO, taller de luz.

### 4.10 Módulo «Reservas con elección de mesa» — Class 41 · **HECHO (piloto simulado)**, PR #82 (rama `feature/reservas`)

> Hecho el 11/12/2026. PR en borrador apilada sobre `feature/muro-carta` (#78). Detalle en `docs/CLASS-41-RESERVATIONS.md`; vídeos en `tests/video/reservations-*.mp4`.
> - **Commit probado:** `51c631b` (rama) y `5bc6a5d` (revisión). class41 **78/78 con red y 78/78 con recursos locales** en los dos. En la rama: class38, class21, studio-real-preview y project-model PASS. En la revisión: class40 116/116, class39 123/123, class38 54/54, class21, studio-real-preview y project-model PASS.
> - **Preview:** desplegada en Vercel con `5bc6a5d` (READY); `class41-reservations-model.js` servido coincide con el commit.
> - **Medios:** 6 fotos DEMO «vista desde la mesa» (3 LÚMINA, 3 MAREA) con **Nano Banana 2.1**, 9 créditos. Procedencia en `assets/reservations/PROVENANCE.json`.
> - **PENDIENTE:** la prueba real entre dos dispositivos contra un OpenResto de pruebas autorizado (falta la instancia y dónde alojar el proxy); el adaptador para importar el plano del proveedor; las fotos reales de cada mesa.
> **Cómo probarlo en la Preview:**
> 1. Studio → pestaña **Reservas** → activar → «Publicar». Pulsa «Reservar» en la barra superior.
> 2. Elige fecha, hora y comensales; toca una mesa en el plano, en la lista o en «Vista 3D»: las tres vistas señalan la misma mesa. Las mesas que no caben o están ocupadas dicen por qué.
> 3. «Reservar esta mesa» la retiene con cuenta atrás; rellena nombre y email y confirma. El Reservado (R) se **solicita**: lo asigna el personal.
> 4. Dos pestañas: la mesa retenida en una aparece ocupada en la otra.
> 5. Teclado: flechas en el plano, Escape cierra. Importa `presets/MAREA-RESERVAS.json` para MAREA.

**Responsable:** Claude Code. Entra al final de la cola de la sección 4, después de Luz rasante. Empezar por el piloto visual y continuar con la prueba de reservas reales en un entorno aislado. [Especificación y criterios de aceptación](#10-encargo-en-cola-para-claude-code--reservas-con-elecci%C3%B3n-de-mesa)

### 4.11 Experiencia modular «Del obrador a la caja» — Class 42 · **HECHO (piloto con medios DEMO y precios ficticios)**, PR #83 (rama `feature/obrador`)

> Hecho el 11/12/2026. PR en borrador apilada sobre `feature/pedido` (#71), porque usa la API del Pedido. Detalle en `docs/CLASS-42-OVEN-TO-BOX.md`; vídeos en `tests/video/oven-to-box-*.mp4`.
> - **Observado** en la referencia: arco de pizzas con color por producto, preparación cenital, horno, corte, caja junto al resumen. **Inferido:** fotos registradas al mismo círculo (contrato `anchor` de Class 30) y la pizza recortada en círculo que se posa en la caja.
> - **Commit probado:** `467f128` y `d982062` (rama) y `3ec9e6a` (revisión). class42 **50/50 con red** en la rama y **50/50 con red y con recursos locales** en revisión (la rama sale de `feature/pedido`, que no tiene los recursos de #77). En la rama: class32 50/50, class11, class24 24/24, class21, studio-real-preview y project-model PASS. En la revisión, además, class41 78/78 y class38 54/54.
> - **Medios:** 10 fotos DEMO con **Nano Banana 2.1** (masa, caja vacía y, para Diavola y Margarita, ingredientes, horno, corte y caja), 15 créditos. Procedencia en `assets/oven-to-box/PROVENANCE.json`. Ficha para las fotos propias en el documento de la clase.
> - **Precios ficticios:** `presets/OBRADOR-PRUEBA.json` (parte de MAREA-ORDER: hereda la reutilización de fotos de LÚMINA en los platos que no son pizza, sin corregir).
> - **PENDIENTE:** fotos propias del obrador y precios confirmados; sincronización en los dos sentidos con el Half Orbit; ingredientes por capas (Class 27); textos en inglés.
> **Cómo probarlo en la Preview:**
> 1. Studio → Proyecto → «Importar JSON» → `presets/OBRADOR-PRUEBA.json`. Baja hasta «Del obrador a la caja», antes de «Visita».
> 2. Toca la tabla o usa las flechas: masa → ingredientes → horno → corte. La pizza no se mueve entre fotos.
> 3. «Llevar a la caja» → `+` → «Añadir al pedido» → «Ver el pedido»: «Pizza Diavola (demo)» a 12 € (ficticio).
> 4. Elige la Margarita en el arco: cambian a la vez foto, ingredientes, color, precio y plato del pedido.
> 5. Con movimiento reducido se ven todas las etapas a la vez. En LÚMINA, Studio → «Obrador» → Publicar: avisa de que esas pizzas no están en su carta.

**Responsable:** Claude Code. Preparar un piloto con una pizza, inventario de medios y conexión con Pedido en modo de prueba. Completar la revisión comercial con fotos propias y precios confirmados. [Encargo y aceptación](#8-encargo-a-claude-code--del-obrador-a-la-caja)

### 4.12 Experiencia «Visita inmersiva por zonas» — Class 43 · **HECHO (piloto con medios DEMO)**, PR #85 (rama `feature/visita-inmersiva`)

> Hecho el 11/12/2026. PR en borrador sobre `feature/muro-carta` (#78). Detalle en `docs/CLASS-43-IMMERSIVE-VISIT.md`; vídeos en `tests/video/immersive-visit-*.mp4`. Módulo `modules.immersiveVisit`, apagado por defecto: apagado no descarga nada.
> - **Observado** en la referencia: cambio de escena a través de las contraventanas, planos que se mueven por separado, terraza con mesa en primer plano. **Inferido:** planos registrados a la foto con desplazamiento por profundidad y una máscara de paso, hechos con transformaciones DOM y `clip-path`, sin WebGL.
> - **Reutiliza** el registro de Anchor Scenes (Class 9), la separación de planos de Depth Carousel (Class 8), el patrón de módulo de las Class 38 a 42, la Media Library y `.reserve-open` con Reservas (Class 41). Sin Reservas, «Reservar» abre el enlace de reserva o el diálogo.
> - **Recorridos:** LÚMINA guiado (fachada → por la puerta → sala → terraza en 3 capas; la cocina está declarada sin foto y se omite). MAREA libre en `presets/MAREA-MENU-WALL.json` (barra → por la puerta del fondo → la brasa → la terraza del puerto).
> - **Studio («Visita 2.5D»):** publicar, textos, guiado o libre, zona inicial, fuerza del movimiento y aviso DEMO; por zona, nombre, textos, punto de interés, botón y destino, enlace, foto (subir o Media Library), «Ver en la visita», orden, quitar y añadir; en «Avanzado», capas y portal.
> - **Commit probado:** `e4324c9` (rama) y `fe8c060` (revisión). class43 **54/54 con red y con recursos locales** en los dos. En la rama, además: class38 53/53 en los dos modos, class11 94/94, class24 24/24, studio-real-preview y project-model PASS.
> - **Medidas** (Chromium sin GPU): en reposo, la terraza en capas difiere de la foto original 3,7/255 de media (0,7 % de píxeles muy distintos: la silla de detrás de la mesa, que no está en ninguna capa). Peso: escena fija 208 KB, escena en capas 243 KB (la foto de respaldo no se descarga). Fotograma: fija p50/p95 16,7/16,7 ms; en capas 16,7/33,4 ms con 2 fotogramas de más de 50 ms. Queda medir en un móvil real.
> - **Medios:** 9 imágenes DEMO con **Nano Banana 2.1** (`nano_banana_2_1`), 1920×1072 WebP, **18 créditos** en total: las 3 escenas de LÚMINA de abajo (6), las capas de fondo e intermedia de la terraza (6; la edición «solo la mesa» salió inutilizable y la mesa se recortó a mano de la foto original) y 3 escenas de MAREA (6). Procedencia en `assets/immersive-visit/PROVENANCE.json`. Saldo de Higgsfield tras la generación: 1135,5 créditos.
> - **PENDIENTE:** fotos reales del local (ficha 6.2) y su paquete de capas con relleno; cocina de LÚMINA; día y noche, clip por zona, enlace a Bodega y audio (sección 9).
> **Cómo probarlo en la Preview:**
> 1. Studio → «Visita 2.5D» → Publicar. Baja hasta «Conoce el restaurante antes de venir», justo antes de la sección «Visita».
> 2. «Explorar el restaurante» → «Entrar»: la sala aparece a través de la puerta. Elige la terraza en el índice y mueve el ratón: la mesa, la terraza y el mar se desplazan por separado.
> 3. Para MAREA, Studio → Proyecto → «Importar JSON» → `presets/MAREA-MENU-WALL.json`.
>
> Primer paso, del 11/12/2026 (escenas de LÚMINA, conservadas):
> Generadas 3 escenas DEMO 16:9 a 2k (2752×1536) con **Nano Banana 2.1** (Higgsfield), **6 créditos**, para probar el recorrido mientras llegan las fotos del local. No están en el repositorio; se recuperan por su job:
> - fachada (puerta entreabierta, olivo, adoquines): job `8a4e6d66-8247-44f4-99a2-bd3af0565271`, semilla 4301, sha256 PNG `ee5f1303…20a7`;
> - sala (arcos, barra de mármol, comensales): job `c12b38d3-28e6-4134-893e-983f7f5fc25f`, semilla 4302, sha256 `c2624705…2e18`;
> - terraza (mesa de mármol en primer plano, mar, atardecer): job `94b7fdb6-cf14-44da-bf96-22f59e3e8e26`, semilla 4303, sha256 `e3f33d46…092e`.
> - Plan: capas 2.5D de la terraza (cielo, terraza y mesa en primer plano separadas por ediciones con fondo croma, unos 8 créditos), transición por la puerta de la fachada al interior y módulo `modules.immersiveVisit` según la sección 9.
> - **Modelo para continuar:** Nano Banana o Nano Banana 2. Google documenta 2.1 como actualización de Nano Banana 2. Los trabajos ya generados con `nano_banana_2_1` de Higgsfield se conservan como demo y se identifican con su variante exacta. La regla de generación se recoge en 6.2.

**Responsable:** Claude Code. Preparar el recorrido, sus controles de Studio y la configuración por restaurante. La validación visual del local depende de disponer de sus fotografías. [Encargo y aceptación](#9-encargo-para-claude-code--visita-inmersiva-al-restaurante)

### 4.13 Destapar — Class 48 · **HECHO (piloto DEMO)**, rama `feature/destapar-class48`, referencia PLEAT (sección 3.4)

> **Hecho el 12/12/2026.** Documento: `docs/CLASS-48-UNCOVER.md`. Resumen:
> - **Observado** en PLEAT: cestas apiladas, vapor al abrir, palillos que siguen al cursor, pieza que se abre, contador. **Deducido** (nuestra versión): tapa recortada de la propia foto tapada que sube con fundido sobre la destapada, vapor en canvas, utensilio por marca, lupa o foto «por dentro», contador «Recién destapado».
> - LÚMINA (defaults, apagado): lubina/campana de plata, presa/cocotte (por dentro), alcachofa/campana de cobre, pinzas. NAMI (`presets/NAMI-DESTAPAR.json`): chawanmushi/taza (gamba por dentro), lubina/seiro, berenjena/caja lacada, palillos, Pedido simulado.
> - Medios: 22 WebP DEMO Nano Banana 2 en `assets/uncover/` con `PROVENANCE.json`. **27 créditos** de los 50 aprobados (dos descartes anotados). Sin vídeo generado.
> - Pruebas: e2e 63/63 en los dos modos; regresiones en serie en el PR. Workflow `class48-uncover.yml`.
> - Lo que sigue es el plan original, como referencia.


- **Qué es:** el plato llega **tapado**: cesta de vapor, campana, cazuela, tajín o caja. Al pulsar o al hacer scroll se destapa, y la tapa sale con vapor. Después:
  - el visitante **coge una pieza**: el cursor (o el dedo) la levanta y aparece su ficha;
  - opcionalmente, **la abre** y deja ver el interior (relleno, yema, queso fundido);
  - un contador **«recién salido»** empieza al destapar.
- **Reutiliza:**
  - las piezas recortadas con transparencia de Class 27;
  - el «interior» de Rayos X (Class 33) y su foto de dentro;
  - Pedido (Class 32) para «Añadir»;
  - el mundo de color de Chromatic (Class 25) si se activa.
- **Nuevo:**
  - el estado tapa/destapado, con la tapa como capa propia;
  - el gesto de coger una pieza (con un utensilio opcional que sigue al cursor: palillos, pinzas, tenedor);
  - la apertura de la pieza (dos imágenes: entera y abierta);
  - el contador;
  - un selector de recipientes apilados.
- **Datos:** `modules.uncover`, apagado por defecto. Por plato, cada uno con su ref de Media Library:
  - tapa;
  - base con el fondo;
  - piezas (posición y recorte);
  - pieza abierta (opcional);
  - utensilio (opcional).
- **Restaurantes:**
  - **LÚMINA**: campana sobre un plato de la carta.
  - **NAMI**: cesta de vapor o caja lacada.

  Ninguno de los dos tiene dim sum. Usar PLEAT tal cual sería copiar su contenido, así que se adapta a nuestra carta.
- **Medios:** imágenes **Nano Banana 2**, marcadas DEMO y con procedencia: recipiente cerrado, recipiente abierto, piezas recortadas y pieza abierta. Estimación **≈ 15–25 créditos por restaurante**. **Sin vídeo**: el vapor se hace con CSS y canvas.
- **Prueba:** e2e con red y con recursos locales, y regresiones de Class 25, 27, 32 y 33.

---

## 5. Pendiente: variantes y mejoras de motores existentes

| # | Pieza | Sobre | Referencia |
|---|---|---|---|
| 5.1 | ~~**Modo colgado**: platos o piezas que cuelgan y se balancean, con etiqueta al pasar (charcutería, obrador).~~ **HECHO (12/12/2026)** como estilo de la Cinta (`modules.conveyor.style: hang`, Studio «Cómo desfila la carta»): una barra de latón con ganchos; cada pieza cuelga de su cordel y se balancea con la velocidad de la barra (péndulo amortiguado, cada pieza con su ritmo; al parar va y vuelve y se queda quieta; nunca pasa del máximo, ajustable de 0 a 30°). La pieza que pasa por el centro enseña una etiqueta con su precio. Mismo `pos`, misma parada exacta y mismo bucle que la cinta; con movimiento reducido no hay balanceo. Con los platos de LÚMINA un plato colgado se ve de frente, igual que la foto cenital. Para charcutería y obrador hay **10 fotos de piezas colgadas generadas para la demo** (Nano Banana 2, DEMO, `assets/conveyor/colgado/PROVENANCE.json`) y dos presets, `CINTA-COLGADA-CHARCUTERIA` y `CINTA-COLGADA-OBRADOR`; las piezas largas (`hang.tall`) cuelgan enteras desde su cordel y la banda nunca crece más que la cinta. Rama `feature/cinta-colgada`, prueba `tests/variant-cinta-colgada-e2e.mjs` 61/61 con red y con recursos locales (importa los dos presets en escritorio y móvil); Class 31 46/46 en los dos modos. | Class 31 Cinta | Vídeo 100001 BRRR |
| 5.2 | **APLAZADA por el usuario (12/12/2026): no se genera vídeo por ahora.** **Vídeo al pasar** en la ficha: un clip corto por plato que se reproduce al pasar el cursor (la tela que ondea). | Class 21 ficha | Vídeo 095915 (saris) |
| 5.3 | ~~**Transición de color con colores interpolados** y **nombre gigante que cambia letra a letra**; producto que se inclina hacia el cursor.~~ **HECHO (12/12/2026)** como transición «Nombre letra a letra y color interpolado» de Chromatic (`motion.chromaticWipeStyle: letters`). Además, Chromatic muestra ya el plato en el idioma de la página (antes salía en inglés en la página en español). Prueba `tests/variant-chromatic-letras-e2e.mjs`. | Class 25 Chromatic | Prompt Aero Drift; vídeo 090142 Strayfoot (nombre detrás del producto) |
| 5.4 | **APLAZADA por el usuario (12/12/2026): no se genera vídeo por ahora.** **Cabecera con vídeo que avanza con el scroll**. Antes de construir, comparar con Scroll Traveler y con la cabecera actual. | Cabecera | Prompt street-drop |
| 5.5 | ~~**Titular que sube palabra a palabra**.~~ **HECHO (12/12/2026)**: estilo de texto «Palabra a palabra» en Filosofía, Origen, Atmósfera, Chef y Visita; el lector de pantalla lee el titular entero. Rama `feature/titular-palabras`, prueba `tests/variant-cabeceras-e2e.mjs`. | Cabeceras de sección | Prompt OBLT |
| 5.6 | ~~**Detalles por evaluar**: titular con imágenes dentro del texto y bordes que gotean.~~ **HECHO (13/12/2026)** como Class 49 «Titular relleno», aprobada por el usuario. `motion.heroFill: 'photo'` (apagado por defecto; Studio › Motion › Hero › «Titular») rellena las dos líneas del titular del hero con una foto (`motion.heroFillImage`, o la del primer plato activo) bajo una veladura clara, porque la letra (Italiana) es fina y va sobre la foto del hero. Del pie de las letras de la primera línea cuelgan gotas de la misma foto (SVG `aria-hidden`): se dibuja cada letra en un canvas y se buscan los tramos con tinta sobre la línea base, así que ninguna gota cuelga de un hueco; se acortan o se omiten para no cruzar la segunda línea. Caen cuando la primera línea ya está revelada; con movimiento reducido aparecen ya caídas. El h1 sigue siendo texto. Sin foto, o si no carga, el titular queda como siempre. El motor sólo se descarga si se activa. 0 créditos. Rama `feature/titular-5-6`, prueba `tests/class49-hero-fill-e2e.mjs` 36/36 con red y con recursos locales; Class 45, hero CLS, 5.5/5.9, Studio, Class 5, project-model y hardening-c en verde. | Estilos | Vídeo 093104 MOLTEN |
| 5.7 | ~~**Verter, cuajar y romper**: transición entre productos en la que el color del nuevo se vierte, cuaja y se rompe en trozos que caen.~~ **HECHO (12/12/2026)** como cuarto estilo de Chromatic (`motion.chromaticWipeStyle: pour`, Studio «Verter, cuajar y romper»): el color del producto nuevo cae desde arriba con gotas redondeadas, cubre la escena (el mundo cambia debajo) y se parte en 24 trozos que caen con giro. Con movimiento reducido no aparece. En un equipo lento «cuajar» nunca se salta (si el fotograma anterior aún vertía, el siguiente cuaja; lo encontró la CI). Rama `feature/chromatic-verter`, prueba `tests/variant-chromatic-verter-e2e.mjs` 28/28 con red y con recursos locales, con un caso de hilo principal bloqueado que falla sin el arreglo; 5.3/5.11 32/32 y Class 25 40/40 en los dos modos. | Class 25 Chromatic | Vídeo 180615 VINTERLYS |
| 5.8 | ~~**Pantalla partida**: dos productos comparten la pantalla y la línea de corte avanza con el scroll (comparar dos platos, dos vinos).~~ **HECHO (12/12/2026)** como Class 46: sección «Compara antes de elegir» tras la carta; dos platos elegidos en el Studio, separados por una línea que barre con el scroll y que también se arrastra o se mueve con el teclado (`role=slider`). En vertical en móvil. Textos en el idioma de la página. Apagada por defecto. Rama `feature/pantalla-partida`, prueba `tests/class46-split-compare-e2e.mjs`. | Nuevo motor pequeño o variante de Class 29 | Vídeo 180615 VINTERLYS |
| 5.9 | ~~**Revelado con rayos de luz**~~ **HECHO (12/12/2026)** como estilo de texto «Rayos de luz»: detrás del titular se abre un abanico de rayos dorados que se apaga girando y el titular sale de un leve desenfoque. Los rayos son decorativos; el texto no cambia. Misma rama y prueba que 5.5. | Cabeceras de sección | Vídeo 180615 VINTERLYS |
| 5.10 | ~~**Caja de regalo completa**: pasos «Envolver» y «Nota» después de elegir el tamaño y llenarla.~~ **HECHO (12/12/2026)** en la rama `feature/caja-regalo`: tamaños a elegir (`box.sizes`), pasos Tamaño → Llenar → Envolver → Nota, papel con lazo del color elegido, tarjeta sobre la caja; el papel y la tarjeta llegan al Pedido como nota (`RestaurantOrder.addNote`). Prueba `tests/variant-caja-regalo-e2e.mjs` 35/35 con red y con recursos locales; Class 35 55/55, Pedido 50/50, class5-complete, Preview real del Studio y puerta móvil (Chromium) en verde. | Class 35 Caja mixta + Class 32 Pedido | Vídeo 180615 VINTERLYS |
| 5.11 | ~~**Cambio de mundo con pincelada**, junto al nombre gigante de 5.3.~~ **HECHO (12/12/2026)** como transición «Pincelada» de Chromatic (`motion.chromaticWipeStyle: brush`): el mundo nuevo entra bajo un borde de pincel, en el mismo sentido que el ingrediente. | Class 25 / 5.3 | Vídeo TABIJI |
| 5.12 | ~~**Carta en paneles que se apilan** con el scroll.~~ **HECHO (12/12/2026)** como Class 47: sección «Un panel por plato» antes de Origen; cada plato es un panel que, con el scroll, se apila sobre el anterior, que se encoge y se oscurece. Abre la ficha; textos en el idioma de la página; con movimiento reducido es una lista normal. Apagada por defecto. Rama `feature/carta-apilada`, prueba `tests/class47-menu-stack-e2e.mjs`. | Carta | Vídeo TABIJI |
| 5.13 | ~~**Ruta dorada**~~ **HECHO (12/12/2026)** como Class 45: en Origen, una línea dorada se dibuja con el scroll y enciende en orden una parada por plato con su procedencia real; cada parada abre la ficha del plato. Nombres en el idioma de la página. Apagada por defecto (Studio › Motion). Rama `feature/ruta-dorada`, prueba `tests/class45-origin-route-e2e.mjs`. | Sección Origen | Vídeo TABIJI |
| 5.14 | ~~**Vapor**: transición de Chromatic en la que una nube de vapor tapa la escena y, al disiparse, deja el mundo del plato siguiente.~~ **HECHO (13/12/2026)** como quinto estilo de Chromatic (`motion.chromaticWipeStyle: steam`, Studio «Vapor»), en canvas y sin vídeo ni imágenes nuevas (0 créditos). El vapor sube desde abajo con bocanadas que crecen y se balancean, tapa la escena (alfa ≥ 240 en el centro; el mundo, el nombre gigante y el producto cambian sólo entonces) y se disipa hacia arriba aclarando primero por abajo. Los adornos del plato también cambian bajo el vapor (antes de esto, en «se disipa» seguían viéndose los del plato anterior). El canvas va al 50 % de resolución (35 % en móvil). Con movimiento reducido no aparece. Como en «verter», en un equipo lento nunca se salta la fase que tapa. Rama `feature/vapor-5-14`, prueba `tests/variant-chromatic-vapor-e2e.mjs` 35/35 con red y con recursos locales (incluye hilo principal bloqueado); 5.3/5.11 32/32 en los dos modos, 5.7 28/28 en los dos modos y Class 25 40/40. | Class 25 Chromatic | PLEAT (3.4) |
| 5.15 | ~~**Toppings al cursor**: cada producto define sus toppings (fideos de colores, sésamo, nueces) y el cursor los deja caer; rebotan y se desvanecen. Respeta reducir movimiento y en el móvil se dispara al tocar.~~ **HECHO (13/12/2026)** sobre Chromatic, en un archivo aparte (`class25-chromatic-toppings.js`) que sólo se descarga si se enciende `motion.chromaticToppings` (apagado por defecto). Siete toppings dibujados en canvas (fideos de colores, sésamo, nueces, hierbas, sal en escamas, pimienta y chile, cacao; 0 créditos). Cada producto lo define en `dishes.N.toppings` / `pizzaSliceOrbit.products.N.toppings` (texto o `{kind, colors}`); vacío = automático según nombre e ingredientes (ES/EN). Caen con gravedad, rebotan hasta tres veces en el suelo del escenario y se desvanecen; el bucle de dibujo se para cuando no queda ninguno. Encima de textos y flechas no cae nada; arrastrar sigue navegando. En el móvil, un toque suelta un puñado. Con movimiento reducido u otro motor de carta, nada. Studio: casilla «Toppings al cursor» y selector del topping del producto activo. **Arreglado de paso (previo):** cualquier cambio en el Studio devolvía Chromatic al primer producto; ahora conserva el activo por su id. Las piezas oscuras llevan un filo claro (sin él, las nueces no se veían sobre los fondos marrones). Rama `feature/toppings-5-15`, prueba `tests/variant-chromatic-toppings-e2e.mjs` 35/35 con red y con recursos locales; Class 25 40/40 en los dos modos, 5.3/5.11 32/32, 5.7 28/28 y 5.14 35/35. | Class 25 Chromatic | GLAZIER (3.4) |
| 5.16 | ~~**Contador de hornada**: «Quedan N de hoy». Son las unidades del día por plato, que bajan al añadir; con 0 el plato sale como «Agotado». Primero va guardado en local (nivel 1) y después en el backend.~~ **HECHO nivel 1 (13/12/2026)** sobre Pedido, apagado por defecto (`modules.order.batch`: `enabled`, `low`, `labels`, `items: [{dishId, units}]`; plato sin unidades = sin límite). La ficha dice «Quedan N de hoy», «¡Últimas N de hoy!» desde el umbral y «Agotado por hoy» en 0, sin botón de añadir; la cantidad y el «+» de la bolsa no pasan de lo que queda; quitar de la bolsa lo devuelve. Un pedido de prueba confirmado suma a lo vendido HOY, guardado en el navegador por restaurante y por día (`restaurant-batch:<slug>`; otro día vuelve a 0). Si el restaurante baja las unidades, la bolsa se recorta. La página publica los platos agotados en `data-order-sold-out` y el evento `restaurant:batch-change` para que otros motores los marquen (aún no lo hace ninguno). Studio: «Hornada del día» (casilla, umbral, tres textos, «Empezar el día de nuevo») y unidades por plato. **Pendiente nivel 2 (Fase C):** el contador compartido en el backend (hoy cada navegador cuenta lo suyo). Rama `feature/hornada-5-16`, prueba `tests/variant-order-hornada-e2e.mjs` 40/40 con red y con recursos locales; Class 32 50/50 en los dos modos; Class 34, 35, 38, 42, 48 y 5.10 en verde. | Class 32 Pedido | GLAZIER (3.4) |

---

## 6. Metodología (igual para cada pieza)

1. **Rama aislada** desde `main` y **una PR en borrador**. Nunca se fusiona y no toca Producción.
2. **Observado frente a inferido** a partir del vídeo o del prompt.
3. **Comparación con el código existente**: qué se reutiliza y qué es nuevo.
4. **Arquitectura**:
   - modelo puro, motor y panel de Studio;
   - datos en `modules.<clave>`, apagado por defecto;
   - carga progresiva desde `class4-runtime-guard.js`;
   - scroll nativo;
   - sin IDs, rutas ni textos fijos.
5. **Control en el Studio** con subida y Media Library (`project/<motor>/<marca>/…`).
6. **Dos restaurantes**: LÚMINA (valores por defecto) y MAREA (`presets/MAREA-*.json`).
7. **Tres niveles de servicio**: guardado local, backend simulado y servicios reales.
8. **Prueba automática** con su workflow de CI y regresiones de los motores vecinos.
9. **Evidencia**: vídeos MP4 de escritorio y móvil, capturas, comandos exactos y resultados.
10. **Preview**: URL de Vercel o el bloqueo exacto. Después se fusiona en `review/motores-27-30` para revisarlo todo junto.
11. **Este documento** se actualiza en la misma PR.

---

### 6.1 Cómo retomar (checkpoint del 10/12/2026)

**Ramas y PR, todas en borrador:**

| Rama | PR | Contenido |
|---|---|---|
| `feature/emplatado-etapas` | #64 | Class 27 |
| (Carta sincronizada) | #65 | Class 28 |
| (Cambio de superficie) | #66 | Class 29 |
| (Relato de proceso) | #67 | Class 30 |
| (arreglo de «Módulos») | #68 | |
| `feature/cinta` | #69 | Class 31 |
| `docs/estado-motores-2026-12-10` | #70 | este documento |
| `feature/pedido` | #71 | Class 32 |
| `feature/rayos-x` | #72 | Class 33 |
| `feature/mesa-giratoria` | #73 | Class 34 |
| `feature/arma-tu-plato` | #74 | Class 35 |
| `feature/bodega` | #75 | Class 36 |
| `feature/lupa` | #76 | Class 37 |
| `test/recursos-locales` | #77 | pruebas con red y con recursos locales |
| `feature/muro-carta` | #78 | Class 38 |
| `feature/medidor` | #80 | Class 39 (base: `feature/muro-carta`) |
| `feature/luz-rasante` | #81 | Class 40 (base: `feature/muro-carta`) |
| `feature/reservas` | #82 | Class 41 (base: `feature/muro-carta`) |
| `feature/obrador` | #83 | Class 42 (base: `feature/pedido`) |
| `fix/preview-guardado-obsoleto` | #84 | arreglo de la Preview del Studio (base: `feature/muro-carta`) |
| `feature/visita-inmersiva` | #85 | Class 43 (base: `feature/muro-carta`) |

Más tres ramas sin PR:
- `review/motores-27-30`: rama de revisión que lo combina todo, con preview en Vercel.
- `archive/referencias-video-2026-12-09`: los vídeos y `ANALISIS.md`.
- `diag/studio-half-orbit`: instrumentación y workflow del diagnóstico de Half Orbit (sección 7). No se fusiona.

**Siguiente pieza:** por decidir (ver sección 1).

**Pasos para cada pieza:**
1. Rama nueva desde `origin/main`.
2. Copiar como plantilla los archivos `class32-order-*` y `tests/class32-order-e2e.mjs`.
3. Añadir el motor al cargador de `class4-runtime-guard.js` y sus valores a `class4-config.js` (respetar CRLF).
4. Crear `presets/MAREA-*.json` con los `dishExtras` y listas en forma de lista, nunca como objetos con claves: un objeto se mezcla al importar.
5. Escribir la prueba e2e, el script de vídeo, `docs/CLASS-NN-*.md` y el workflow.
6. Commit y push, y abrir la PR en borrador.
7. Fusionar en `review/motores-27-30` y actualizar este documento.

**Todo es aditivo. Dónde se ve cada cosa:**
- Cada motor está en **su propia rama**, creada desde `main`. Por eso el Studio de una rama solo enseña SU pestaña nueva y las de `main`; no se ha borrado nada.
- **Todo junto** está en la rama de revisión `review/motores-27-30`, que une las ramas una a una sin quitar nada.
- Comprobar antes de cada unión que la lista `RestaurantDefaults.modules` y las pestañas del Studio solo crecen.

**Arreglo de Cinta (10/12/2026):** commit `b9b3279` en `feature/cinta`. Al importar otra carta con distinto número de platos, un fotograma podía pintar con la lista nueva y los nodos viejos. Con el arreglo pasa 46/46.

**Fallos conocidos de `main`, ajenos a nuestras piezas:**
- `tests/class20-modules-studio-integration-e2e.mjs` (lo arregla #68);
- `tests/class14-scroll-traveler-e2e.mjs`.

### 6.2 Dirección de arte y producción de imágenes para Claude Code

- **Modelos del proyecto:** usar Nano Banana o Nano Banana 2 para nuevas generaciones. Nano Banana 2.1 es la actualización de la familia 2 y puede usarse con su nombre e ID exactos en la procedencia. Los repositorios de capas aportan referencias de preparación, registro y revisión. Aplicar esta regla también a Visita inmersiva. [Ficha oficial de Google](https://aistudio.google.com/docs/models/gemini-nano-banana-2.1)

- Cada escena pide medios acordes con su intención, encuadre y acción. Priorizar recursos propios adecuados y generar variantes específicas cuando la escena lo pida. Repetir una foto solo cuando el recorrido necesite continuidad o la prueba compare dos tratamientos del mismo producto.
- Claude Code puede preparar imágenes y capas mediante una herramienta de generación habilitada para el proyecto. El starter aporta ejemplos para generar y separar capas. DemoLab aporta el flujo de paralaje y revisión de transparencias. AI Studio Skill sirve como referencia de dirección de arte y formatos. [Nano Banana 3 Layers Starter](https://github.com/Juanmaes83/nano-banana-3-layers-starter) · [DemoLab de Juanma](https://github.com/Juanmaes83/demolab/tree/main/skills/nano-banana-parallax) · [AI Studio Skill](https://github.com/Juanmaes83/ai-studio-skill)
- Si falta acceso a generación o un recurso necesita aportación de Juanma, dejar una lista concreta por escena: nombre del archivo, uso previsto, producto o zona, encuadre y ángulo, proporción y resolución, fondo o alfa, y referencia de luz y color. Si el mismo objeto evoluciona, indicar qué elementos deben conservar escala, posición y cámara. Señalar qué tareas pueden avanzar mientras se prepara cada medio.
- Etiquetar internamente cada recurso de la demo como foto propia, ilustración o imagen generada. Si se enseña un local real, su fachada, acceso, cocina, sala y terraza deben corresponder al establecimiento. Una escena generada puede servir para enseñar el funcionamiento, identificada como demostración. Conservar en la entrega el origen y los derechos de uso del medio.

---

## 7. Pendientes operativos

- **Auditoría del 11/12/2026:** la Preview canónica está READY en `3ec9e6a` y sirve los motores Class 39, 40, 41 y 42 y el preset `OBRADOR-PRUEBA.json`. En el último commit de #78 (`8e50982`) pasan los 14 workflows consultados, incluidos Class 05/06 y SEO GEO Foundation. La #79 sigue en borrador. [Preview conjunta](https://restaurant-class20-review-git-922192-juanma-espinosas-projects.vercel.app/) · [Checks #78](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/78/checks)
- **Preview comprobada el 11/12/2026, con la Visita:** el despliegue `dpl_5Dub4FNZR5yqfPQxaXhKeXgDS5mJ` está READY con `fe8c060`, y la URL de rama sirve ese commit. Comprobados con el conector de Vercel, con HTTP 200: `class4-config.js` (idéntico byte a byte), `class43-immersive-visit-model.js` y `assets/immersive-visit/PROVENANCE.json`. En los tres, el etag es el md5 del archivo en `fe8c060`.
- **Regresión compartida por diagnosticar:** el check de Class 40 en #81 y el de Class 42 en #83 contienen pruebas específicas en verde (116/116 en los dos modos y 50/50 con red, respectivamente). Ambos workflows quedan en rojo al esperar Half Orbit en el iframe de Studio (`tests/studio-real-preview-e2e.mjs:57`). El mismo tiempo de espera aparece en una regresión del Muro de #80 y en Studio Real Preview C1 de #83. Al fallar también en el flujo con red de #83, queda pendiente identificar la causa. Mantener las aserciones y recoger estado del padre, del iframe y de la carga del motor al reproducirlo. [CI #81](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/48676450449) · [CI #83](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/48739372302)
  - **Diagnosticada (11/12/2026), Claude Code.** Rama aislada `diag/studio-half-orbit` con la aserción y el tiempo de espera intactos. Al fallar se vuelca la configuración del padre y del iframe, el motor activo, las peticiones fallidas, los errores de consola y la pila de cada escritura del selector. Matriz con red y con recursos locales, 3 fragmentos × 6 vueltas.
    - **Observado:** sin arreglo, 0/18 fallos con red y 7/18 con recursos locales; ninguna petición fallida ni error de consola. En los fallos, el iframe recibe Half Orbit y después vuelve al modo guardado cuando un motor orbital cargado tarde termina de leer el almacenamiento.
    - **Causa:** Class 7, 8, 9, 10, 11, 24 y 25 restauran el modo guardado tras un `await` sin comprobar si el selector cambió mientras tanto. Los recursos locales solo cambian el orden de llegada.
    - **Arreglo en #84:** cada motor anota la elección antes de esperar y solo aplica lo guardado si nadie eligió otra cosa. Prueba de carrera nueva (`tests/studio-preview-motion-race-e2e.mjs`, almacenamiento del iframe retrasado 1,8 s): sin arreglo 6/11, con arreglo 11/11 en los dos modos. CI con el arreglo: **1 fallo en 180 vueltas**. Ese caso residual (cambio a Depth Carousel 149 ms después de Half Orbit, sin restauración) no tiene pila capturada y queda abierto en #84.
    - Fuera del corte: `main`, la concurrencia global y el tiempo de espera de 30 s. `class12-pizza-premium` falla 89/90 con y sin el arreglo (anterior, anotado en #84). [PR #84](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/84)
- **Carrera de la prueba de Class 42, corregida** (11/12/2026, commit `7fa0fac` en `feature/obrador`, unido en revisión). La prueba elegía el preset cuando `RestaurantStudioConfig` ya existía pero antes de que el Studio enlazara «Importar JSON» (eso ocurre tras leer el almacenamiento), y el archivo se perdía sin error. En revisión falló en 2 de 3 pasadas completas y en 2 de 56 importaciones sueltas; en `c133333`, ningún fallo en 4 pasadas y 12 importaciones. La Visita no interviene (no está activa en ese preset); solo cambia el momento. Con `loadProject` retrasado 1,5 s se pierden 4 de 4 sin la espera y 0 de 4 con ella. Ahora espera al manejador de `#undo-btn`, que se asigna en la misma instrucción. Las aserciones no cambian. Afecta solo a la prueba: una persona no puede importar antes de abrir el Studio. Class 39 y 40 ya reintentan; **Class 41 importa tras recargar con el mismo patrón** y hoy pasa: pendiente aplicarle la misma espera.
- ~~Coherencia de medios y fichas de MAREA~~ **Resuelto en el corte N** (`feature/marea-medios` 8c97ab9, sección 12): fotos propias para dish-01 a dish-03 en los 11 presets de MAREA y en OBRADOR-PRUEBA, y textos ES/EN de `MAREA-SYNCED-CATALOG` bajo m-01 a m-03. Texto original: **Coherencia de medios y fichas de MAREA:** `MAREA-ORDER`, `MAREA-CONVEYOR` y `MAREA-CLASS06` comparten tres URLs de la carta de LÚMINA con otros platos. `OBRADOR-PRUEBA` hereda esas tres imágenes en sus platos adicionales, además de tener sus propias imágenes para las pizzas. Corregir en un corte de medios separado, contrastando cada foto y texto con su plato. `MAREA-SYNCED-CATALOG` tiene platos `m-01` a `m-03` y textos de detalle bajo `dish-01` a `dish-03`. Revisar el contenido en ES/EN antes de asociarlo a los IDs correctos. Validar importación, ficha y Pedido donde aplique.

- Revisión por Codex de las PR #64 a #76. Ninguna está aprobada todavía.
- **Carreras de las pruebas de Class 32 y Class 33: corregidas** (10/12/2026). Se usan esperas a condiciones observables en lugar de pausas fijas, y las aserciones no cambian.
  - **Class 32**, commit `2e69feb` en `feature/pedido` (#71): espera a que la bolsa activa sea la del restaurante importado.
  - **Class 33**, commit `fc32bfb` en `feature/rayos-x` (#72): espera a que la escena activa muestre su pie.
  - **Class 33**, commit `df6fa1d`: recarga solo cuando el Studio marca «Guardado». Antes esperaba 1200 ms fijos y el guardado es diferido y asíncrono.
  - **Resultados en la rama de revisión, commit `021e7a8`:** class32 50/50 en 5 pasadas y en 3 en paralelo. Class33 40/40 en 5 pasadas y en 3 en paralelo. Módulos rc=0 en 3 pasadas.
  - **Resultados en el commit `e67ca7a` (con la Lupa):** class33 40/40 en 3 pasadas, y class33 + class37 en paralelo 3 de 3. Módulos 43/43.
  - **Tiempos de espera pendientes de diagnóstico:** con tres pruebas a la vez en cuatro núcleos, Rayos X agotó el tiempo en 1 de 2 pasadas y Lupa en 2 de 2. La carga es una hipótesis. Las pasadas locales de referencia se hicieron en serie o con dos suites en paralelo.
  - **Evidencia independiente de GitHub Actions:** Lupa pasó 58/58 en su PR y Rayos X pasó 40/40 en el evento de PR de `df6fa1d`. En el evento `push` de ese mismo commit, Rayos X agotó 20 s durante el arranque en `ready()`. Módulos también agota el tiempo como paso no bloqueante en las ramas individuales. El 43/43 corresponde a la pasada local reportada en la rama conjunta. [CI Lupa](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/48610451098) · [CI Rayos X PR](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/48613330190) · [CI Rayos X push](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/48613318000)
- **Entorno de las pruebas del 10/12/2026 (tarde):** el contenedor no llegaba a `cdn.jsdelivr.net` (GSAP) ni a `cloudfront` (fotos de los platos). Las pruebas se ejecutaron sirviendo en local GSAP 3.13.0 (de npm) y fotos del repo, con un sustituto fuera del repositorio. Detalle en `docs/CLASS-36-CELLAR.md`, sección 7. **Desde la noche del 10/12/2026 el contenedor sí llega a los dos**, y las pruebas se pasan de las dos formas (sección 7.1).
- **Preview comprobada el 10/12/2026 (noche), con el Muro:** el despliegue `dpl_AdpXw6PYu2aneH4ssNVKQAQ7aftg` está READY con `f1c52a9` y es el que sirve la URL de rama. Comprobados con el conector de Vercel, todos con HTTP 200: `class38-menu-wall-model.js`, `-engine.js`, `-studio.js`, `styles-v38.css`, `class4-runtime-guard.js` (con `loadMenuWall`) y `assets/menu-wall/marea/tartar-atun-tres-cuartos.webp`. En los seis, el etag es el md5 del archivo en `f1c52a9`. El contenedor de Claude Code no llega a `vercel.app` directamente.
- **Comprobación anterior (10/12/2026):** Vercel servía `b9ff3ea` en la URL de rama. Respecto a `e67ca7a`, solo cambia este documento. Los archivos públicos de Lupa están disponibles. [Preview conjunta](https://restaurant-class20-review-git-922192-juanma-espinosas-projects.vercel.app/)
- **Destino de entrega:** `review/motores-27-30`. La rama `review/catalogo-motores` queda como referencia del corte anterior (commit `98ac7d2`, hasta Bodega).
- `EJEMPLO RESTAURANTES PREMIUM.mp4` ya se recibió como adjunto y se auditó para el encargo de la sección 8. Siguen pendientes de incorporar a este archivo de referencias `Grabación 2026-12-09 180615.mp4` y `restaurantes videos.mp4`.
- Fallo conocido en `main`: `tests/class14-scroll-traveler-e2e.mjs` (anterior a esta tanda).
- Otros borradores abiertos fuera de esta línea, del 9/12/2026:
  - #58 RUBIK Design DNA;
  - #59 preview de carta desde Motion;
  - #60 y #62 Platform Layer;
  - #61 piloto LÚMINA → MAREA;
  - #63 Órbita de carta.
- Hoja de ruta canónica, sin cambios: **Platform Layer** (`docs/ROADMAP-EXECUTION-NEXT.md`). Pedido es local y simulado mientras no exista.

### 7.1 Pruebas de GSAP y medios con red y con recursos locales

**Resultado comprobado desde Codex el 10/12/2026:** respondieron con HTTP 200 los cuatro scripts de GSAP 3.13.0 que pide la web (GSAP, ScrollTrigger, Observer y Flip) y las tres fotos de MAREA del preset `presets/MAREA-CLASS06.json`; también respondió el registro npm para esa versión. La comprobación de red desde Codex y la ejecución de la suite en el contenedor de Claude Code son pasos distintos.

1. **Prueba directa desde Claude.** Si usa Claude Code Cloud, editar el entorno de este proyecto. En **Network access → Limited → Allowed domains** añadir `cdn.jsdelivr.net` y `d8j0ntlcm91z4.cloudfront.net`, uno por línea. Mantener habilitado el acceso a gestores de paquetes si necesita npm. Aplicar las reglas de la organización en entornos compartidos. Probar desde la sesión de Claude las URLs exactas del HTML y del preset. Registrar estado HTTP, tipo de contenido y si Chromium carga los scripts y decodifica las imágenes. [Configuración oficial](https://code.claude.com/docs/en/cloud-environments#allow-specific-domains)
2. **Prueba reproducible con recursos locales.** Si el CDN sigue indisponible, usar GSAP 3.13.0 y sus plugins desde npm y fotos propias locales, con rutas controladas por el runner de pruebas. Para MAREA ya existen tres WebP optimizados que pueden servir como base de fixtures. Conservar proporciones y encuadres en comprobaciones de píxeles. Limitar esta sustitución a pruebas y documentar cuáles la usaron. [Imágenes WebP del piloto MAREA](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/tree/feature/lumina-marea-depth-pilot/labs/restaurant-motion-pilot/media)
3. **Prueba de integración.** En CI o en la Preview conjunta, comprobar además que los recursos reales llegan y que el recorrido se ejecuta con el GSAP y las fotos de la página. Un GET con HTTP 200 prueba la entrega del recurso. La validación funcional requiere completar la interacción en Chromium y registrar el commit probado.

**Resultado en el contenedor de Claude Code (10/12/2026, noche).** El contenedor ya llega a `cdn.jsdelivr.net` y a `d8j0ntlcm91z4.cloudfront.net`, así que la misma suite se pasa de dos formas, una prueba detrás de otra (en paralelo y con carga, class33 y class37 agotan su tiempo). Playwright 1.63.0 con el Chromium del contenedor; la CI usa 1.55.0.

```bash
# con red real
node tests/remote-resources-e2e.mjs
# con recursos locales: GSAP 3.13.0 de npm, fotos de tests/fixtures/remote-media, fuentes vacías
node --import ./tests/support/local-resources.mjs tests/remote-resources-e2e.mjs
```

En `test/recursos-locales@7ba32df` (PR #77):

| Prueba | Con red | Con recursos locales |
|---|---|---|
| `tests/remote-resources-e2e.mjs` | 9/9 | 9/9 (GSAP 4 · fotos 9 · fuentes 1 · sin fixture 0) |
| `tests/class21-unified-product-detail-e2e.mjs` | 49/49 `PRODUCT_DETAIL_PASS` | 49/49 (GSAP 25 · fotos 54 · fuentes 8 · sin fixture 0) |
| `tests/studio-real-preview-e2e.mjs` | `STUDIO_REAL_PREVIEW_PASS` | pasa (GSAP 8 · fotos 200 · fuentes 2 · sin fixture 0) |

CI en verde sobre el mismo commit: [Recursos remotos (red y local)](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/48623470706).

En la rama de revisión, tras unir el Muro (`f1c52a9`; las regresiones, en `77f2dbb`, que solo se diferencia en la prueba, el preset y la documentación del Muro):

| Prueba | Con red | Con recursos locales |
|---|---|---|
| `tests/class38-menu-wall-e2e.mjs` | 54/54 | 54/54 (GSAP 32 · fotos 186 · fuentes 8 · sin fixture 0) |
| `tests/class32-order-e2e.mjs` | 50/50 | 50/50 |
| `tests/class37-loupe-e2e.mjs` | 58/58 | — |
| `tests/class20-modules-studio-integration-e2e.mjs` | pasa | pasa |
| `tests/class21-unified-product-detail-e2e.mjs` | `PRODUCT_DETAIL_PASS` | pasa |
| `tests/studio-real-preview-e2e.mjs` | `STUDIO_REAL_PREVIEW_PASS` | pasa |
| `tests/project-model.mjs` | pasa | — |

El contador «sin fixture 0» dice que ninguna foto pedida a cloudfront se quedó sin su copia local: si una prueba pidiera una foto nueva, el modo local lo enseña ahí.

**Aviso de instalación (11/12/2026).** La carpeta principal del repositorio no tiene `package.json`, así que `npm install --no-save <paquete>` borra los paquetes que no nombra: un `npm install --no-save gsap@3.13.0` suelto se llevó `playwright` y `playwright-core`. Instalar siempre los dos juntos, con la versión de la CI y sin descargar navegadores:

```bash
PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm install --no-save playwright@1.55.0 gsap@3.13.0
```

Chromium 1187 (el de Playwright 1.55.0) ya está en la caché. Desde ese día las pruebas locales usan Playwright 1.55.0, como la CI, en lugar de 1.63.0.

Otro aviso: en Windows, `git worktree remove --force` sigue el enlace de unión `node_modules` y vacía la carpeta compartida. Antes de quitar un worktree, borrar primero el enlace (`cmd /c rmdir node_modules`) y después reinstalar si hiciera falta con el comando de arriba. Pasó el 11/12 y se restauró igual.

---

## 8. Encargo a Claude Code · Del obrador a la caja

**Responsable de implementación:** Claude Code. **Estado:** primer corte hecho como 4.11 (PR #83, piloto con medios DEMO y precios ficticios). Falta la revisión comercial con fotos propias y precios confirmados.

### Referencia y decisión

Grabación de PALA de 34,33 s. Entre 0 y 4 s se ve un selector en arco con pizzas enteras y cambios de color por producto. Entre 5 y 10 s, la cámara cenital muestra la preparación sobre una tabla, el paso por el horno y el corte. Entre 10 y 13 s y entre 25 y 30 s, la pizza entra en una caja junto al resumen del pedido. La técnica exacta de la web de referencia no está confirmada. [Vídeo original](https://chatgpt.com/library?file_id=libfile_a89ab38c37008191a20de1016f12bee5&account_id=personal)

**Medios del piloto.** Diseñar para una pizza concreta la foto cenital entera y los recursos de tabla, masa, ingredientes, horno y caja. Reutilizar recortes propios cuando coincidan con la pizza y la perspectiva. Generar los medios que falten como una serie coherente, con la misma cámara, escala e iluminación para las etapas que comparten escenario. Si Claude Code necesita que Juanma los prepare, pedirlos con la ficha de la sección 6.2. Usar precio ficticio identificado en el preset de prueba si Pedido lo requiere. La carta comercial usa fotos y precios validados por el restaurante.

Desarrollar una **experiencia modular opcional** que conserva la pizza seleccionada desde la carta hasta el pedido. Reutilizar Half Orbit (Class 24), Relato de proceso (Class 30) y Pedido (Class 32). Aprovechar los anclajes y el movimiento de recortes de Class 27 cuando haya capas propias. El componente nuevo es la transición de la tabla a la caja.

### Primer corte

1. **Inventario.** Verificar fotos de pizza entera por variedad, recortes de ingredientes y medios de tabla, horno y caja. El manifiesto `assets/pizza-motion/slices-manifest.json` confirma ocho porciones WebP y una imagen de referencia de pizza completa de ocho trozos. Las fichas de `pizzaSliceOrbit` ya contienen ingredientes de demostración y color. Reutilizar los recursos propios disponibles y anotar qué recursos faltan.
2. **Selección.** Usar Half Orbit para una pizza entera, con foto y paleta por producto. Mantener el ID de la carta como referencia compartida de imagen, relato y pedido.
3. **Proceso.** Montar cuatro etapas configurables desde Studio: masa, ingredientes, horno y corte. Usar una tabla registrada y fichas de etapa con foto y texto. Permitir avanzar por toque y teclado y consultar todas las etapas con movimiento reducido.
4. **Caja y pedido.** Enlazar la salida de la última etapa con la escena de caja. «Añadir al pedido» utiliza la API de Class 32, sus cantidades y precios de carta y el modo de prueba. Llevar a Studio la selección de pizza, medios, etapas y activación del módulo. Guardar la configuración en el Project Model v5.

### Entrega y aceptación

- Desarrollar en rama aislada y abrir PR en borrador. Adjuntar vídeo corto de escritorio y móvil, inventario de medios reutilizados y pruebas ejecutadas. Mantener `main` y Producción fuera de este corte.
- Comprobar que al cambiar de pizza cambian juntos imagen, ingredientes, relato e ID del artículo que entra en Pedido. Verificar el guardado y la reapertura del proyecto, el uso táctil y por teclado y el movimiento reducido. Comprobar que el módulo apagado no descarga sus medios y que Pizza Slice Orbit y Pedido conservan sus recorridos.
- Tras pasar las pruebas, incorporar el corte a `review/motores-27-30` para la validación visual de Juanma y dejar documentados el commit y el recorrido de prueba. [Preview conjunta de Motores](https://restaurant-class20-review-git-922192-juanma-espinosas-projects.vercel.app/)

---

## 9. Encargo para Claude Code · Visita inmersiva al restaurante

**Responsable de implementación:** Claude Code. **Estado:** primer corte hecho como 4.12 (PR #85, piloto con medios DEMO). Falta validarlo con las fotos del local. **Área:** catálogo de Motores, como módulo opcional de Experiencia o Visita.

### Qué queremos ofrecer

Que el visitante pueda conocer el restaurante antes de reservar. Desde una fotografía real de la fachada puede pasar al interior, conocer la barra, ver cómo se trabaja en cocina, recorrer la sala y asomarse a la terraza. Cada espacio es una escena breve que orienta, cuenta algo y facilita el paso siguiente. El establecimiento puede ofrecer un recorrido guiado o dejar que el visitante elija directamente la zona que le interesa.

El valor comercial está en enseñar lo que distingue al local: ambiente, barra de cócteles o vinos, cocina abierta, comedor privado, vistas de la terraza, acceso o jardín. La arquitectura debe admitir recorridos propios de cada restaurante. Una taberna, una terraza de hotel y un restaurante de cocina abierta necesitan escenas y órdenes distintos.

### Catálogo de escenas

| Zona | Qué vive el visitante | Composición propuesta y acción |
| --- | --- | --- |
| **Fachada y llegada** | Reconoce la entrada desde la calle y sabe dónde entrar. | Fachada real, elementos de calle en primer plano y avance leve hacia el umbral. «Entrar» y enlace «Cómo llegar». |
| **Entrada** | Pasa del exterior a la bienvenida interior. | Marco, puerta o cortina como máscara de transición hacia una segunda fotografía real. «Explorar la sala» y acceso al índice. |
| **Barra** | Descubre aperitivo, cócteles, vinos o servicio de barra. | Copa o mostrador en primer plano, trabajo del equipo a media distancia y botellero al fondo. Enlace a Bodega o Bebidas si esa capacidad está activa. |
| **Cocina** | Ve al equipo, el fuego o el emplatado, según lo que el local quiera mostrar. | Encimera fija, plato situado en el espacio y fondo real de cocina. Opcionalmente, un clip corto propio o enlace a un Relato de proceso que explique el plato. |
| **Sala y espacios privados** | Entiende el ambiente, la disposición y las opciones de mesa. | Capas de mesas y arquitectura real. Contenido breve sobre la sala, el reservado o los grupos. CTA de reserva o de consulta si procede. |
| **Terraza, jardín y exteriores** | Ve el espacio al aire libre, la vista y el ambiente. | Mesa o vegetación cercana, terraza en plano medio y horizonte al fondo. El local puede elegir una versión de día o noche si tiene medios de ambas. «Reservar» o «Consultar terraza» según su sistema de reservas. |

### Cómo se usa y se configura

1. **Entrada al recorrido.** Portada ligera con fotografía y «Explorar el restaurante». Dentro, el visitante puede empezar por la primera escena o elegir una zona en un índice con nombres claros. Puede avanzar, retroceder y salir. El desplazamiento corto activa el efecto dentro de cada escena y la página conserva su desplazamiento normal. En móvil hay controles táctiles visibles y en escritorio se puede operar con teclado. Reservar sigue accesible durante la visita.
2. **Studio.** Activar o apagar el módulo, elegir escena inicial y orden, añadir o quitar paradas, cambiar nombre y texto, asignar foto y capas, ajustar encuadre y fuerza de movimiento, y elegir el destino de cada enlace. Ofrecer controles simples de encuadre, punto de interés e intensidad. Reservar la edición de planos y anclajes para ajustes avanzados. Las zonas sin contenido se omiten.
3. **Datos.** Proponer `modules.immersiveVisit` dentro del estado v5, con IDs estables para escenas y referencias a los medios de la biblioteca existente. Guardar la foto original, textos, orden, encuadre y capas por restaurante. Un paquete de capas puede tener precedencia sobre la foto cuando está completo. Con foto sola, movimiento reducido, fallo de carga o WebGL indisponible, la escena conserva el contenido y sus controles.
4. **Dirección visual.** Preparar una variante ligera de foto con capas y una variante de escena estática. Hacer que la vista frontal conserve el encuadre del original. Usar títulos, navegación y CTA en HTML. Mantener el audio como ampliación opcional iniciada por el visitante.

### Preparación de medios y decisión técnica

- Partir de fotos y clips propios por zona. Para cada escena 2.5D preparar 3–4 planos registrados: fondo extendido, fondo intermedio, sujeto y primer plano. Preparar las capas con los modelos de la sección 6.2, optimizarlas y revisar manualmente el relleno, los bordes y los halos. Los cambios de zona se componen con fotos reales de cada zona. Preservar la geometría, accesos, vistas y elementos reconocibles del local.
- Reutilizar el registro de **Anchor Scenes (Class 9)** y la separación de planos de **Depth Carousel (Class 8)**. Empezar con transformaciones DOM y perspectiva limitada. Comparar con Three.js si la oclusión o la perspectiva de varias capas mejoran claramente la escena. La web consume medios preparados, carga bajo demanda y prepara como máximo la siguiente escena del recorrido. La vista lateral de inspección queda en laboratorio.
- Referencia Santorini, grabación de 31,87 s. Las contraventanas cambian la escena hacia 0:04. El giro entre 0:08 y 0:12 expone los planos y el texto intermedio. Entre 0:14 y 0:22 aparecen terraza y mesa. La espiral final queda como referencia independiente de galería. El vídeo permite verificar la separación visual de planos. Los detalles del shader, del relleno y del rendimiento corresponden a la descripción del autor. [Grabación](https://chatgpt.com/library?file_id=libfile_a17cdf122c608191b8e3c6dca102b3f2&account_id=personal) · [Publicación del autor](https://x.com/korodesign/status/2130954731053019362?t=6)
- El equipo puede aprovechar los ejemplos de descomposición RGBA y las utilidades de revisión de alfa ya identificadas. [Guía de Google](https://cloud.google.com/blog/topics/developers-practitioners/devs-guide-to-nano-banana-3) · [Starter](https://github.com/Juanmaes83/nano-banana-3-layers-starter) · [DemoLab](https://github.com/Juanmaes83/demolab/tree/main/skills/nano-banana-parallax)

### Primer corte y entrega

- **Piloto.** Tres escenas previstas: **fachada/entrada → barra o sala → terraza/exterior**. Preparar una imagen específica por zona, con dirección visual común entre interiores y exteriores. Si el piloto se desarrolla antes de tener fotos del restaurante, Claude Code puede crear una escena de demostración identificada por zona, con capas preparadas para 2.5D, o pedir a Juanma los medios mediante la ficha de la sección 6.2. La validación visual de un local concreto usa fotos propias de ese establecimiento. Probar una transición entre dos escenas y al menos una escena en 2.5D.
- **Ampliación.** Incorporar cocina, sala o reservado y las variantes de día/noche mediante el mismo contrato. La cocina debe quedar contemplada en la primera versión del editor mediante sus campos y enlaces, aunque su puesta en escena completa se pruebe después del piloto.
- **Aceptación visual.** Comparar la foto original y la escena en reposo y durante el movimiento. En escritorio y móvil real validar entrada, salto de zona, anterior/siguiente, salida y reserva. Verificar los dos recorridos con sus propios medios, guardar y reabrir el proyecto, probar el modo estático y comprobar que desactivar el módulo evita descargar sus medios. Medir peso transferido y fluidez frente a la variante estática.
- **Entrega de Claude Code.** Rama aislada y PR en borrador con inventario de medios, capturas, vídeo breve de escritorio y móvil y resultado de pruebas. Tras los checks, llevar la experiencia a `review/motores-27-30` para la validación visual de Juanma y registrar commit, marca y pasos de revisión. Mantener `main` y Producción fuera de este corte. [Preview conjunta de Motores](https://restaurant-class20-review-git-922192-juanma-espinosas-projects.vercel.app/)

---

## 10. Encargo en cola para Claude Code · Reservas con elección de mesa

**Decisión de producto:** módulo independiente de Reservas. El recorrido 2.5D sigue siendo la Visita inmersiva de la sección 9. Reservas se abre directamente desde «Reservar», aunque Visita esté apagada. La inmersión dentro de Reservas ayuda a decidir dónde sentarse, desde el plano 2D o desde la vista 3D opcional. **Responsable:** Claude Code. **Estado:** piloto simulado HECHO como Class 41 (PR #82, sección 4.10). Pendiente la prueba real con un OpenResto de pruebas autorizado.

### Recorrido del cliente y configuración de Studio

- **Cliente:** elige fecha, hora y comensales, filtra sala/terraza/reservado y selecciona una mesa en el plano 2D o en la lista accesible. Puede abrir una vista 3D enfocada a esa mesa o ver una foto propia desde o hacia ella. El ID, la disponibilidad y la selección se conservan al cambiar de vista. La vista 3D se carga bajo demanda.
- **Restaurante:** desde Studio selecciona el plano, define zonas y mesas con nombre, capacidad y coordenadas, vincula cada ID visual a su ID de reservas y elige qué zonas o mesas pueden reservarse. La opción «Solicitar esta mesa» deja la asignación al personal. «Reservar esta mesa» requiere confirmación efectiva de la mesa concreta por el servidor.
- **Arquitectura:** un solo plano de geometría y un solo origen de disponibilidad por restaurante. Elegir entre el plano propio simplificado y un adaptador de importación, con la eventual exportación de Rubik SOTA Floor Plan como entrada. Separar configuración de Studio, geometría y operación de reservas. El backend controla retenciones, caducidad y confirmación.

### Investigación comprobada

| Proyecto | Evidencia y decisión |
| --- | --- |
| **OpenResto (MIT)** | Primera opción para el piloto operativo. `POST /api/holds` admite `tableId` y `sectionId` cuando el establecimiento habilita `GuestsChooseTable`. La reserva puede adoptar el `holdId`. Las retenciones y el bloqueo revisados viven en el proceso, así que el piloto debe usar una sola instancia y registrar cómo se comporta al reiniciar. [API de retención](https://github.com/karanshukla/openresto/blob/e329cfd87c964db5ae1553270714814cab64c200/OpenRestoApi/Controllers/HoldsController.cs) · [Retenciones en memoria](https://github.com/karanshukla/openresto/blob/e329cfd87c964db5ae1553270714814cab64c200/OpenRestoApi.Infrastructure/Holds/HoldService.cs) |
| **OpenCovers (Apache-2.0)** | Candidato de arquitectura para PostgreSQL y concurrencia. La API de integración permite crear reservas contra mesas identificadas y documenta una exclusión GiST. El formulario público revisado acepta zona, así que el visor de mesa exacta necesitaría un adaptador de servidor. El proyecto se declara pre-alfa. [Contrato público](https://github.com/David-Cabeza/OpenCovers/blob/cf92124e915867950e47e4d454c6ba6ba41a8871/apps/api/src/lib/public-booking.ts) · [Pruebas de mesas explícitas](https://github.com/David-Cabeza/OpenCovers/blob/cf92124e915867950e47e4d454c6ba6ba41a8871/apps/api/test/reservation-tables.test.ts) |
| **Floorist (MIT)** | Candidato para un editor 2D ligero. Incluye zonas, mesas y acciones asociadas a IDs con formato JSON propio. Comparar primero con exportar un plano reducido desde Rubik. [Floorist](https://github.com/AimTune/floorist) |
| **OpenPlan3D (MIT)** | Donante de técnicas para la vista 3D y el intercambio 2D/3D. Reutilizar lo ya disponible en Rubik y evaluar piezas concretas sin incorporar el editor completo a la página pública. [OpenPlan3D](https://github.com/laanlabs/openPlan3D) · [Rubik SOTA Floor Plan](https://github.com/Juanmaes83/floorplan-3d) |
| **Savora, OpenPax y OpenSeats** | Savora (MIT) aporta una migración comprobable contra el solapamiento de reservas en PostgreSQL. OpenPax (AGPL-3.0) aporta operativa de sala y asignación automática. OpenSeats (GPL-3.0) aporta un referente de selección accesible con teclado, estados y lector de pantalla. Evaluar antes de incorporar dependencias con condiciones copyleft. [Savora](https://github.com/RAJ-SUHANDANI/Savora) · [OpenPax](https://github.com/omi0/openpax) · [OpenSeats](https://github.com/mataai/Seated) |

### Orden de implementación

1. **Plano y flujo visual.** Preparar una sala y una terraza con un único conjunto de zonas, mesas y geometría. Crear un adaptador simulado con una mesa libre, otra ocupada y otra fuera de capacidad. El cliente elige fecha, hora y comensales, selecciona una mesa en el plano 2D o en la lista y puede abrir la vista 3D de esa mesa. El 3D comparte selección y datos con el 2D, se activa a demanda y admite una foto propia por mesa si el restaurante la tiene. El plano 2D y la lista siguen operativos cuando el 3D se desactiva o falla.
2. **Integración en Studio.** Alta como módulo opcional, con configuración por restaurante en el Project Model v5. Guardar zonas, mesas, capacidad, coordenadas, referencias de medios e IDs del proveedor. Comprobar que se conserva al recargar o reabrir el proyecto. El CTA «Reservar» abre el módulo cuando está activo. Mantener el destino de reserva configurado por el restaurante cuando el módulo está apagado.
3. **Prueba real aislada con OpenResto.** Usar una única instancia de pruebas y habilitar la elección de mesa. Vincular al menos dos mesas del plano a IDs de OpenResto. El servidor consulta disponibilidad, retiene y confirma. Usar estados diferenciados para mesa seleccionada, retención vigente, solicitud pendiente, reserva confirmada y retención caducada. Mostrar «Reservar esta mesa» solo cuando el proveedor pueda confirmar la mesa exacta. Para el flujo gestionado por el personal, usar «Solicitar esta mesa». Mantener las credenciales del proveedor en el servidor.
4. **Entrega.** Desarrollar en rama aislada y abrir PR en borrador. Dejar vídeo o capturas de escritorio y móvil, la relación de piezas reutilizadas y los resultados de pruebas separados por demo simulada y servicio real. Tras las comprobaciones, incorporar el corte a la Preview conjunta de Motores para validación visual. [Preview de Motores](https://restaurant-class20-review-git-922192-juanma-espinosas-projects.vercel.app/)

### Criterios de aceptación

- El módulo se abre y funciona con Visita inmersiva desactivada. La disponibilidad simulada se identifica en pantalla y se puede completar la selección en móvil y por teclado desde la lista o el plano.
- Plano, lista y vista 3D señalan la misma mesa. Cambiar de fecha, hora o número de comensales actualiza disponibilidad y vuelve a validar la selección.
- Dos dispositivos que intentan confirmar la misma mesa y franja obtienen una sola confirmación. Probar también vencimiento de la retención, reintento sin reserva duplicada, cancelación que libera la mesa, separación entre restaurantes y comportamiento de las retenciones al reiniciar el servicio.
- Studio conserva la configuración y las asociaciones de cada restaurante tras reabrir el proyecto. La confirmación real es requisito para pasar de piloto a uso operativo.

## 11. Traspaso · sesión 2026-12-11 (cerrada por límite de tokens)

Todo está subido; nada queda sólo en local. Reglas de siempre: borradores, sin fusionar, sin tocar `main` ni Producción, push normal (nunca `--force`), imágenes sólo con Nano Banana / Nano Banana 2 / Nano Banana 2.1 (`nano_banana_2_1`) y su PROVENANCE.

### Hecho en esta sesión
- **Reservas (#82, `feature/reservas` 426d6c4)**: la selección sigue al filtro de zona en plano, lista, 3D y ficha. Al cambiar a una zona sin la mesa elegida, la mesa se suelta y se avisa; al elegir una mesa de otra zona, el filtro salta a esa zona; la cámara 3D encuadra la zona. Las mesas atenuadas se pueden pulsar. Prueba class41: **85/85 con red y 85/85 con recursos locales**, con 8 comprobaciones nuevas «zona ·» y la espera de importación (`#undo-btn`).
- **Visita inmersiva (#85, `feature/visita-inmersiva` f1a0702)**: carrera de foco del recorrido libre corregida; 54/54 en los dos modos y class43 en verde en CI.
- **#84 (`fix/preview-guardado-obsoleto` 4973c13)**:
  - la prueba de la carrera admite motores que ya leen la configuración en vivo (Depth Carousel tras 813408c) y exige que la carrera se provoque en al menos un motor (12/12 en los dos modos);
  - el workflow motion-race instala `gsap`, sin el que el paso local fallaba.
- **Rama de revisión `review/motores-27-30` (e1b1dfb, subida)**:
  - fusiona reservas, visita (f1a0702) y #84; el conflicto de `class8-depth-carousel.js` se resolvió combinando la guarda de 813408c (configuración en vivo) con la de #84 (elección del selector);
  - regresiones en serie, todas en verde: race ×2, studio-real-preview ×2, motion-pilot, class8 115/115, class24 24/24, class41 85/85, class43 54/54, class42 50/50 y project-model.
  - Vercel mostraba e1b1dfb en el alias (comprobado el 11/12); después avanzó a d9a2304.
- **seo-foundation (fallo en casi todas las ramas)**:
  - Causa: en `main`, `importConfig` (app-v4.js) no reconoce la exportación v5 (`{format, project}`). Mezcla el sobre con los valores por defecto y la importación pierde la marca y el SEO propio, siempre y también en Chromium.
  - La prueba pasaba porque su espera se cumplía antes de leer el archivo; en WebKit fallaba a veces. Diagnóstico en la rama `diag/seo-foundation-import` (c4ed7ae): WebKit falló 3 de 6.
  - Arreglo: ya existe en **#68 (`fix/pestana-modulos`)**. Le he añadido la prueba endurecida (cc1fbe3), que espera el aviso de importación y comprueba el modo `custom` y la marca: pasa con #68 y falla siempre sobre `main`.
  - Las ramas basadas en `main` (#82, #83, #85…) seguirán en rojo en seo-foundation hasta que #68 entre en su base. No es culpa de su código.
- **#82 studio-preview rojo en CI**: es el intermitente de Half Orbit (`studio-real-preview-e2e.mjs:76`), que corrige #84; la rama de reservas no lo incluye.
- **Relato de proceso (#67, `feature/relato-proceso` 6fe563a, subido)**:
  - capas recortadas en local sin coste (`scripts/process-story/cutout-sources.py` → `assets/process-story/layers/tomato-slices.png` y `onion-rings.png`; procedencia en `sources/PROVENANCE.json`);
  - etapa 01 con rodajas y aros sueltos; etapa 04 apilada pan con salsa → carne → queso → tomate → cebolla → lechuga, sin tapa, como en la 05; `anchors.json` regenerado con la caja de contenido de cada foto, copiada a `modules.processStory` en `class4-config.js` (`image.content`);
  - motor: área segura medida en el DOM (sin la columna de texto, el raíl ni las barras fijas), vista por etapa que cede sólo donde el contenido no cabe (LÚMINA: la 01 ×0,73 en escritorio; en móvil también la 04 ×0,90), cámara continua entre etapas, contador «01 / 05» junto al texto, raíl con fondo propio y por encima de `.mobile-actions` en móvil;
  - prueba class30 **63/63 con red y 63/63 con recursos locales** (antes 49/49); límites: reflejos rosados dentro de algunos aros de cebolla y las fotos subidas no traen caja de contenido;
  - CI en 6fe563a: class30 63/63 en los dos jobs; rojos ajenos al corte (regresión `studio-real-preview:75` → #84; `seo-foundation` → #68; class5/class6 por ubuntu-26.04 → #79).
- **Rama de revisión `review/motores-27-30` → d9a2304 (subida)**: fusiona `feature/relato-proceso` (faaf0db, limpia) y `fix/pestana-modulos` con cc1fbe3 (d9a2304; sólo cambia `tests/seo-geo-studio-e2e.mjs`); 15 módulos antes y después.
  - Vercel: el alias mostraba e1b1dfb (comprobado) y ahora sirve **d9a2304** (`dpl_3voN7YGUgEyYdjwQbFH2PEmvsJX4`, READY); `assets/process-story/anchors.json` responde 200 con las cajas nuevas.
  - Regresiones en serie (Playwright 1.55.0): race ×2, studio-real-preview ×2, class8, class24 24/24, class43 54/54, class42 50/50, class30 63/63 ×2, project-model y seo-geo-studio (Chromium y WebKit) en verde.
  - **motion-pilot**: intermitente (1 de 3), también en e1b1dfb; ver «Pendiente».
  - **class41**: falla siempre en local en «la retención caduca», también en e1b1dfb. Es una carrera de la prueba, no de la app: pulsa «Reservar» antes de que el motor aplique `holdSeconds=2`, y la retención sale de 300 s. Con 600 ms de espera da 85/85; en CI pasa.
- **Cuerpos de PR actualizados** (#82, #84, #85, #68, #67) con lo anterior y con el pie de Claude Code.
- **Incidente de entorno**: un `npm install --no-save gsap` suelto en la carpeta principal borró Playwright; restaurado con 1.55.0 (ver aviso en 7.1).
- **Relato de proceso, petición previa (#67, `feature/relato-proceso` aed4571)**:
  - el usuario pide el tomate en rodajas redondas de hamburguesa, como la cebolla, en lugar de la cuña, y que la cebolla salga también en las fases intermedias (en la 04 no aparece);
  - generadas y subidas dos capas DEMO con `nano_banana_2_1`, 2 créditos cada una, en `assets/process-story/sources/` con su PROVENANCE.json.

### Pendiente inmediato, por orden
1. **Orden confirmado por el usuario el 11/12**: prueba de class41 (hecho, ver abajo) → M → N → O → variantes 5.1–5.6. Cortes: **Estado (11/12, noche):** class41 ✔ · M ✔ (#86) · M2 ✔ (#87) · N ✔ (#88, cerrada por GitHub) · O en curso (#89, cerrada por GitHub; falta la profundidad de la home) · 5.1–5.6 sin empezar.
   - M · Visita inmersiva perceptible (capas por escena, dolly y portal más marcados);
   - N · medios MAREA propios con Nano Banana 2.x y el desajuste de ids de `MAREA-SYNCED-CATALOG`;
   - O · profundidad en Chef, Atmósfera y Origen, cocina, día/noche y un vídeo corto por zona: **estimar coste y preguntar presupuesto y modelo de vídeo antes de generar**;
   - variantes 5.1–5.6 de la sección 5.
2. ~~Endurecer `tests/class41-reservations-e2e.mjs` (#82)~~ **hecho**: `feature/reservas` 0ebd903 espera a `RestaurantReservations.refresh()` tras fijar `demo.holdSeconds=2` y comprueba que la retención sale con esa duración (1983 ms). 86/86 con red y con recursos locales, en la rama y en `review/motores-27-30` 277aa24, ya desplegada en el alias de Vercel (`dpl_9gC2Xydj9QM7hM73NG2T7HogXyC9`).
3. **Intermitente de `tests/restaurant-motion-pilot-e2e.mjs`**: lee `scrollWidth` en móvil mientras hay animaciones en marcha (400 frente a 390; a los 6 s vale 390). Pasa 1 de 3 en local, también en e1b1dfb. Propuesta: esperar a que termine la transición antes de medir.

### Árboles de trabajo de la sesión (efímeros)
Estaban en `scratchpad/wt-*`; en una sesión nueva, crear worktrees desde `origin/<rama>` y enlazar `node_modules`.

**Prompt de continuidad para una sesión nueva:** `docs/PROMPT-CONTINUIDAD-2026-12-11.md` (en esta misma rama).

## 12. Traspaso · 11/12/2026 (tarde)

- **Corte M · Visita perceptible (#86, `feature/visita-perceptible` 22d3409): HECHO.**
  - Avance de cámara por profundidad, deriva, profundidad de campo, portal en dos tiempos y paneo en móvil.
  - Capas Nano Banana 3 en las 6 escenas con el método híbrido (16,5 créditos; acumulado de la clase, 34,5).
  - class43 72/72 con red y con recursos locales.
  - Integrado en `review/motores-27-30` **d2a5d4f**. Regresiones en serie, en verde: class43 ×2, studio-real-preview, class20, class28 72/72, class41 86/86, class42 50/50 y class38 54/54 al repetirla (intermitente de 2 px en «arrastre»).
  - Vercel comprobado: el alias sirve d2a5d4f (`dpl_6M7sN8Wjsagf3XcVbMvAkTTzy5Rr`, READY). Pendiente: la decisión del usuario sobre la buganvilla añadida en la fachada.
- **Corte M2 · Aberturas vivas (#87, `feature/visita-conectada` 8219453): HECHO.**
  - Inmersión entre zonas por puertas, ventanas y arcos; se cruza en un solo plano. Con «Aberturas vivas» apagado vuelve el portal clásico.
  - Huecos oscuros en reposo: medidas aplicadas (`img.decode()` antes de insertar, sin `will-change`). **Observado:** no se reprodujo; queda una prueba de guardia.
  - Botones de hueco (ocultos si asoman < 24 px; área táctil 24 px), precarga de lo que se ve, Studio (interruptor, editor de aberturas, máscara desactivada al cambiar foto), relevo sin golpe de nitidez, suavizado por tiempo.
  - **Decisiones del usuario (11/12):** la puerta de la fachada enseña la sala → hecho con un encuadre propio por hueco (`holes[i].view`, recortado al hueco; Studio «punto de destino propio»). Día y noche → corte O. La buganvilla se queda.
  - **Plano sujeto** (petición del usuario): personas en su propio plano en la sala de LÚMINA y en la barra y la cocina de MAREA (cocineros detrás de la parrilla). Los platos ya tenían plano propio. Nano Banana 3 + método híbrido: **5,25 créditos** (7 × 0,75, 1 descarte por reencuadre). Escena quieta frente a la foto ≤ 2,5/255. Acumulado de la clase: 39,75 créditos.
  - class43 **100/100 con red y con recursos locales**, en la rama y en la revisión.
  - Integrado en `review/motores-27-30` **b3ea6e6** (merges normales, 15 módulos intactos). Regresiones en serie en `5dcf51f`, en verde: class43 ×2, studio-real-preview, class20 43/43, class38 54/54, class28 72/72, class41 86/86, class42 50/50. `b3ea6e6` añade sólo los vídeos.
  - Vercel comprobado: el alias sirve b3ea6e6 (`dpl_2EQnw9BF5DF8VYe45JEzu5nM3meS`, READY), con los planos nuevos.
- **Corte N · medios propios de MAREA (#88, `feature/marea-medios` 8c97ab9): HECHO.**
  - Los platos base de MAREA (dish-01 a dish-03, en 11 presets de MAREA y en OBRADOR-PRUEBA) enseñaban tres fotos de la carta de LÚMINA con otros nombres («Arroz seco de sepia» enseñaba una lubina). Ahora tienen tres fotos propias en `assets/marea/platos/`: Nano Banana 2.1, **6 créditos**, DEMO + PROVENANCE. `NAMI-CLASS04` (otra marca) usa esas mismas fotos y queda pendiente, fuera de este corte.
  - `MAREA-SYNCED-CATALOG`: textos ES/EN bajo m-01 a m-03 (aditivo; dish-0N se conservan).
  - `tests/marea-media-coherence.mjs` 7/7 (2/7 sin el arreglo). Con red y con recursos locales: class6 y class27–class36 en verde, y class42 50/50.
  - **Anterior y sin arreglar aquí:** class37 Loupe con recursos locales da 56/58 (dos comprobaciones de aumento con la foto en alta), y falla igual en b3ea6e6 sin el corte. Con red, 58/58.
  - Integrado en `review/motores-27-30` **0c40cde** (merge normal, 15 módulos). Mismo árbol que el probado. Vercel `dpl_2R6P25r6SDz6bxbsVgFz4j6tDz67` READY sirve 0c40cde y la PROVENANCE nueva.
  - Créditos de la sesión: 5,25 (sujeto) + 6 (platos MAREA) = 11,25.
- **Corte O · la escena respira (#89 cerrada por GitHub, ver 13.1; `feature/visita-respira` d3ae153 → b8d2b7a): EN CURSO (1.ª parte, arco de la sala y día y noche hechos; falta la profundidad de la home).**
  - Vídeo: el usuario eligió **Seedance 2.5 a 35 créditos por clip**. 7 clips (LÚMINA 4, MAREA 3) = **245 créditos**, sin repeticiones.
  - **Clip en reposo** (motor, modelo, Studio):
    - tras 4 s de deriva los planos se asientan en la foto y el clip aparece encima;
    - el puntero lo quita; fuera de la vista se pausa; nunca se precarga (WebM + MP4 de alternativa);
    - sin clip con movimiento reducido o Save-Data;
    - con aberturas vivas copia la máscara de la pared.
  - Los clips se registraron a la foto (Seedance re-encuadra: 31–51/255 → 6,5–10,1/255) y su bucle no tiene salto.
  - **Cocina de LÚMINA:** NB2.1 (2 créditos) + planos NB3 con el método híbrido (2,25). Recorrido de 4 zonas.
  - class43 **117/117 con red y con recursos locales**. Clip frente a lo que tapa: 6,08/255.
  - Otras pruebas: studio-real-preview PASS; class20-modules-studio PASS.
  - class20-regression, -live-integrity y -spanish-defaults fallan igual en la base 0c40cde, así que no son de este corte.
  - Integrado en `review/motores-27-30` **234e489** (merge normal, 15 módulos).
  - **Observado:** en móvil, la línea oscura dentada del borde del arco de la sala sale con y sin clip; es de la máscara del M2, no del clip.
  - **Arco de la sala, corregido (`204b134`, doc `cb0a45b`):**
    - causa observada: la máscara M2 dejaba opaca sólo una franja plana del marco en la clave, con escalones, y abría 6 px de piedra fuera del montante izquierdo;
    - `scripts/immersive-visit/huecos-arco.py` busca el borde interior real del marco y corta la máscara (sólo cierra hueco). El marco queda continuo y el hueco pasa de 12,90 % a 12,51 %;
    - class43 117/117 con red y con recursos locales en la rama, y 117/117 con red en review;
    - integrado en `review/motores-27-30` **d42150d** (merge normal, 15 módulos). Vercel `dpl_Bdw4gCStkYcgFp7MT3r7UJnmBadD` READY sirve d42150d, y la PROVENANCE servida trae el sha256 nuevo de `sala-huecos.webp`.
  - Créditos del corte: 245 + 4,25 = 249,25. Saldo: 856. PROVENANCE: total recalculado sumando partidas, 289 (el anterior no incluía los 5,25 del sujeto).
  - **Día y noche, hecho (`b8d2b7a`):**
    - decisión del usuario: terraza de noche con Nano Banana y su clip de atardecer desactivado;
    - medios: `terraza-noche.webp` con NB 2.1 (2 créditos, la de atardecer como referencia) y planos NB3 con el método híbrido (2,25). En reposo, 1,42/255. **Saldo 856 → 851,75**; PROVENANCE 293,25;
    - contrato aditivo: `hour` y `variants` por escena y `hour` global (vacío = cada zona a su hora), resuelto en `sceneOf` (`atHour`); `state().hour`; Studio «Hora de la visita»;
    - LÚMINA: sala y terraza de noche; la terraza de atardecer, con su clip, en la variante `tarde`. Por el arco de la sala se ve ya la terraza de noche (también en móvil);
    - pruebas: class43 **125/125 con red y con recursos locales**; studio-real-preview PASS; class20-modules-studio 43/43;
    - integrado en `review/motores-27-30` **ce92009** (15 módulos; class43 125/125 en review). Vercel `dpl_2raqdXJ7LNQqAYghvaSFmuY2ATsT` READY; el alias de la Preview sirve ce92009, con la terraza de noche en la configuración;
    - ~~pendiente con aprobación: clip nocturno de la terraza (Seedance 2.5, 35 créditos)~~ **hecho el 12/12/2026** con el «sí» explícito del usuario: `terraza-noche-clip.webm`/`.mp4` (trabajo `81c376da`), registrado a la foto (error 5,98) y en bucle sin salto (0,22 al volver a empezar). La terraza de noche ya no está quieta; la prueba de Class 43 pasa 125/125 con red y con recursos locales.
  - **Falta en el corte O:** profundidad en Chef, Atmósfera y Origen.
    - Observado para la profundidad de la home: Atmósfera usa la misma imagen que el hero.
- **Continuidad:** `docs/PROMPT-CONTINUIDAD-2026-12-11d.md` (sustituye a 11b y 11c).

## 13. Estado real y fases para cerrar el proyecto (11/12/2026, noche)

Revisión hecha contra GitHub, Vercel y `docs/ROADMAP-EXECUTION-NEXT.md` / `docs/PROJECT-STATE-CLOSEOUT-2026-09-21.md` de `main`. Lo observado va marcado; lo inferido también.

### 13.1 Trazabilidad: #88 y #89
- **Observado:** #88 (corte N) y #89 (corte O) figuran como **MERGED** en `review/motores-27-30` (11/12, 14:26 y 15:37). Se crearon con esa base en lugar de apilarse como #85 → #86 → #87; al subir la rama de revisión, que ya contenía sus commits, GitHub las dio por fusionadas. Nadie pulsó «fusionar»; `main` y Producción no se tocaron.
- Consecuencia: los commits posteriores del corte O (`204b134`, `cb0a45b`, `b8d2b7a`) están en `feature/visita-respira` y en la revisión, pero en ninguna PR abierta.
- **Arreglo (13.4, paso 1) · HECHO:**
  - **#90** (N) sustituye a #88: `feature/marea-medios` → `base/corte-n`, rama puntero nueva en `b3ea6e6` (la revisión tras M2, de donde salió N). Diff: sólo el corte, 19 archivos y 1 commit.
  - **#91** (O) sustituye a #89: `feature/visita-respira` → `feature/marea-medios`. Diff: 67 archivos y 5 commits, con el arco y el día y noche.
  - #88 y #89 llevan un comentario que apunta a sus sustitutas. Regla para el futuro: **una PR de corte nunca tiene como base la rama de revisión.**

### 13.2 Inventario (observado)
- PR abiertas #58–#87, todas en borrador. Base `main`: #58–#61, #64–#79. Apiladas: #62 → #60, #63 → #62, #80/#81/#82/#84/#85 → `feature/muro-carta`, #83 → `feature/pedido`, #86 → #85, #87 → #86.
- **`review/motores-27-30` (ce92009) contiene todas las ramas de esas PR**, salvo la Platform Layer (#60, #62 y #63, fuera por regla) y este documento (#70).
- `main` (388e48a) es ancestro de la revisión: 162 commits, 736 archivos, +51 032 / −51 líneas. Las 51 líneas quitadas son ajustes dentro de archivos (arreglos de #84, #68 y #79 y medios del corte N), no trabajo borrado.
- **CI por PR:** sólo #79 está entera en verde. Rojos por categoría:
  - class5 y class6 (runner ubuntu-26.04): los arregla #79;
  - seo-foundation: lo arregla #68 (importación v5);
  - class38: intermitente de 2 px;
  - class30, class35, class41 y class43 en #67, #82, #86, #87 y #89: **por diagnosticar** sobre la integración (inferido: carreras ya corregidas en commits posteriores o falta de #79/#68/#84 en su base).
- **Observado: la CI no corre en `review/motores-27-30`** (sólo en PR y `main`). El conjunto integrado no ha pasado nunca la CI completa; sólo las pruebas locales en serie.
- **Observado: Vercel despliega `main` en Producción automáticamente** (proyecto `restaurant-class20-review`; Producción sirve `388e48a`, `dpl_2233ixmfU2bRK4Q2ABFNqKZtxaCx`, candidato a rollback). Fusionar en `main` = publicar en Producción.

### 13.2b CI de la integración (#92 sobre `ce92009`): 34 verdes y 5 rojos, diagnosticados y arreglados
Cada rojo se arregla en la rama donde nace y se prueba que la prueba nueva **falla sin el arreglo**.

| Rojo | Causa (observada) | Arreglo y rama | Prueba |
|---|---|---|---|
| remote-resources | La prueba sólo leía del preset las fotos remotas de MAREA. Desde el corte N son propias (`assets/marea/platos/`), así que encontraba 0 fotos. La expectativa estaba desfasada; el código estaba bien. | `b188310` en `feature/marea-medios` (corte N, #90). Acepta fotos remotas o propias y compara las propias con la cabecera de su WebP. `ROOT` portable. | 9/9 con red y 9/9 con recursos locales |
| class37 Lupa | **Fallo real del motor**: carrera en `refresh()`. Una pasada se cancelaba a mitad de decodificar la foto, la siguiente veía la misma firma y salía sin pintar, y la Lupa quedaba sin foto para siempre. En la página integrada (muchos módulos escriben configuración) pasaba de forma intermitente. | `bdb3ce6` en `feature/lupa` (#76). Sólo se salta una pasada si esa configuración ya está pintada. | Prueba nueva: 59/60 con el motor anterior y 60/60 con el arreglo |
| class33 Rayos X | La misma carrera. | `503a220` en `feature/rayos-x` (#72). | 41/42 antes y 42/42 después |
| class43 Visita | La prueba miraba a los 300 ms lo que se ve por las aberturas. Eso se pide en cadena, y en la CI la terraza aún no se había pedido (124/125, intermitente desde M2). | `bbe62d0` en `feature/visita-conectada` (M2, #87), fusionado hacia N (`0dd36b1`) y O (`978aa5c`). Espera hasta 10 s; el límite «nada más» no cambia. | 100/100 con red y con recursos locales |
| beverage (class14) | **Fallo real en `main` desde el Schema Freeze v5 (#57)**: la configuración del Scroll Traveler se guardaba, pero al recargar se perdía, porque la proyección que lee la app (`runtime.config`) no la devolvía. Lo mismo con `pizzaSliceOrbit`, `circularDishRotator`, `orbital`, `capabilities` y `locale`. | Rama nueva `fix/proyeccion-v5-recarga` desde `main`, **PR #93 en borrador** (`61f94e8`). De las 43 pruebas de `main`, en serie: 41 pasan; class20-modules-studio y seo-geo-studio fallan igual en `main` sin el cambio (las arregla #68). `toRuntime` devuelve a `config` lo que v5 guarda en `motion`, `experiences` y `extensions`; los motores nunca configurados no aparecen como objeto vacío. | `project-model` falla antes y pasa después; class14 pasa de fallar a 81/81 |

- **Revisado y descartado:** el patrón «firma + salida» existe en otros 8 motores. 36, 38, 40 y 41 comprueban la cancelación antes de guardar la firma; 26 desmonta al cancelar; 39 y 43 no cancelan a mitad. **Class 34 (Mesa giratoria):** el mismo cambio rompía su arranque, porque su «salto por firma» también absorbe los refrescos que provoca ella misma, y la carrera no se reproduce (la prueba nueva pasaba con el motor anterior). **No se toca.** Queda anotado como riesgo teórico, sólo con fotos de la biblioteca del Studio.

- **Deuda de §7 saldada de paso:** class37 con recursos locales (56/58) eran dos comprobaciones de la prueba, no del motor. (1) Con rutas activas Chromium desactiva la caché HTTP, y el segundo uso de la foto en alta se contaba como otra descarga; ahora se cuentan fotos distintas. (2) «Pedir ×4» leía el estado antes de que la foto en alta volviera tras repintar. Commits `5005cb0` y el siguiente en `feature/lupa`: **60/60 con recursos locales (dos veces) y 60/60 con red.**
- **Integración `review/motores-27-30` @ `2df5032`** (incluye #93): antes de subir, en serie, project-model, class14 81/81, class20, studio-real-preview, seo-geo-studio, class33 42/42, class34 49/49, class37 60/60, class43 125/125 y remote-resources 9/9 con red; class33, class37, class43, remote-resources y studio-real-preview también con recursos locales. Todo verde.

- **CI del #92 sobre `2df5032`: 37/40.** Los 3 rojos eran pruebas intermitentes, ya presentes antes de esta integración. Se diagnosticaron reproduciéndolas con la CPU ralentizada ×4:
  - **class40 (Luz rasante), móvil:** el primer toque después de mover la luz con el dedo no hacía nada. Falló 4 de 7 veces en la CI, también en su propia rama. El toque llegaba al botón y nadie lo cancelaba, pero Chromium no generaba el click: el arrastre simulado soltaba el dedo en pleno movimiento y el toque siguiente se trataba como «parar la inercia». La prueba ahora detiene el dedo 150 ms antes de levantarlo (`d065fee`, `feature/luz-rasante`). Resultado: 116/116 con red, con recursos locales y con la CPU ×4 dos veces. *Inferido, no demostrado en un móvil real:* una persona suele levantar el dedo despacio, así que no se considera fallo del producto.
  - **class43, «deriva apagada»:** falló 8 veces. En todas, la escena estaba volviendo al centro y no había terminado a los 1,6 s fijos. La prueba ahora espera a que el bucle se pare (`38d48de` en M2, llevado a N `0e89ce0` y O `e1bd52b`). Resultado: 100/100 en M2 con red, CPU ×4 y recursos locales.
  - **native-product-engines, «controls reachable»:** falla también en `main` con la CPU ×4. El `config-applied` con el que `app-v4` termina de restaurar el proyecto guardado llegaba después de elegir el motor y devolvía el selector a «elegant». La prueba ahora espera a que termine la restauración. Rama `fix/native-landscape-espera`, **PR #94 en borrador** (`421eba4`). Resultado: 63/63 con CPU ×4 dos veces, y 63/63 normal.
  - **Deuda nueva del producto:** un cambio hecho en el Studio antes de que termine la carga del proyecto se pierde. Solo ocurre en el primer instante de la carga en un dispositivo lento.
- **CI del #92 sobre `5f7c7f8`: 38/40.** Los tres arreglos anteriores aguantaron. Salieron otros dos intermitentes, ambos por medir en un momento fijo:
  - **class43 con recursos locales:** la muestra del cruce por la puerta se tomaba a los 260 ms fijos tras «Entrar», pero el cruce espera a que la zona siguiente esté lista. Ahora se espera a la escena entrante (`2ce6cd7` en M2, llevado a N `484099c` y O `9e6e77a`). Resultado: 100/100 con red, con recursos locales y con recursos locales más CPU ×4.
  - **class31, «cinta sin fin»:** falló 1 de 16 veces. Se medía a los 170 ms fijos con la cinta aún llegando a su sitio. Ahora se espera además a que esté quieta (`5b6fb1d`, `feature/cinta`). Resultado: 46/46 normal y con CPU ×4.
- **Integración @ `70090b6`.**
- **CI del #92 sobre `70090b6`: 39/40.** Solo falló class41 (Reservas), con un timeout en la línea 195 porque el botón de «Barra 2» estaba deshabilitado.
  - **Causa:** en la demo, la ocupación es un hash de fecha|hora|mesa y la página usa «hoy». El resultado dependía del día en que corría la CI: el 11/12 «Barra 2» salía ocupada. Ya había fallado igual en otra ejecución.
  - **Arreglo:** en las secciones de demo (3–7), un script de inicio desplaza solo `Date` al martes 08/12/2026 10:00. Los temporizadores siguen siendo reales, así que la cuenta atrás corre. Las secciones con servidor simulado siguen con la hora real.
  - Commit `64816ef`, rama `feature/reservas`. Resultado: 86/86 con red y con recursos locales.
- **Integración @ `5495841`.**
- **CI del #92 sobre `5495841`: 39/40.** class43 con recursos locales falló en el portal clásico («Aberturas vivas» apagado). Era la misma muestra a 260 ms fijos que se había corregido para el cruce por la puerta. Se aplicó la misma espera (`e9bb84c` en M2, llevado a N `746a563` y O `5d869e8`), y ya no quedan muestras a tiempo fijo de un cruce en esa prueba. Resultado: 100/100 en M2 con red, con recursos locales y con recursos locales más CPU ×4. En la integración `06e57f1`: 125/125 con red y con recursos locales.
- **CI del #92 sobre `06e57f1`: 37/40.** Tres intermitentes distintos:
  - **class43, MAREA «Pasar a la cocina»:** quedaba una lectura de la vía del cruce a 300 ms fijos. Se aplicó la misma espera (`8490955` en M2, llevado a N `2c73700` y O `c9f494d`). Ya no queda ninguna lectura de cruce a tiempo fijo.
  - **class5, «Crew recoil 0/5»** (prueba idéntica a la de `main`): ahora, además de los 11 puntos fijos, muestrea cada fotograma (`ac7eaed`, PR #94). **No se pudo reproducir en local**: es una reducción de riesgo, no un arreglo demostrado.
  - **class5 en ramas que salen de `main`:** casi siempre falla por la infraestructura, no por la prueba («Playwright does not support chromium on ubuntu26.04»). El runner pasó a Ubuntu 26.04, y la integración ya fija `ubuntu-24.04` en class5 y class6 (`025656b`). En cuanto se fusione, `main` queda arreglado.
  - **class40, «movimiento reducido» → «Ver la ficha» no abre (con ratón):** **no reproducido y sin causa conocida.** `RestaurantProductDetail.open` devuelve `false` en silencio si no hay adaptador activo o no se resuelve el plato. Queda como **intermitente conocido**.
- **Integración @ `a5fc670`.** El usuario eligió el criterio A: seguir hasta 40/40 en una sola vuelta de la CI.
- **CI del #92 sobre `a5fc670`: 37/40.**
  - **class6, «Urban zoom-in» 1,26** (umbral 1,30): el pico de zoom dura muy poco y con pocos fotogramas se lo saltaba el muestreo. Ahora, si no se ve el recorrido completo, se vuelve a medir con el plato siguiente (máximo 2 intentos), con los mismos umbrales.
  - **class14, «traveler OFF, la página se desplaza» 551 px de 700:** el `scrollBy` ahora es instantáneo, porque con `scroll-behavior:smooth` dos lecturas caían en el mismo fotograma.
  - Ambas pruebas son idénticas a las de `main` (`dd9a15f`, PR #94).
  - **class40, «Ver la ficha» no abre** (segunda vez, ahora en móvil y antes en movimiento reducido con ratón): **no se reproduce**, ni con la CPU ralentizada ni con tres ejecuciones en paralelo.
    - Se probó una hipótesis sobre el producto: class6 comprueba una sola vez, a los 920 ms, si el plato llegó al frente. **No se confirmó**: el original abre 3/3 incluso con la CPU ×20, así que **ese cambio no se ha subido**.
    - La prueba ahora imprime un diagnóstico si vuelve a fallar: adaptador, si existe el plato y quién está al frente cada 200 ms (`874da50`, `feature/luz-rasante`).
- **Integración @ `b061c85`.**
- **CI del #92 sobre `b061c85`: 39/40.** Los arreglos anteriores aguantaron y class40 pasó.
  - **class41, «reinicio: la retención perdida…»:** fallo del producto. Pasadas las 22:00, «hoy» ya no tiene horas, pero la página se quedaba en hoy con la hora vacía. Con el servidor de reservas eso permitía **retener una mesa sin hora**, y dos navegadores retenían la misma mesa porque el servidor no puede calcular el solape. Por eso fallaba según la hora a la que corría la CI.
  - **Arreglo** (`69b454c`, `feature/reservas`):
    - por defecto se ofrece el primer día abierto que aún tenga horas;
    - sin hora no se puede retener ni solicitar.
  - **Prueba:**
    - nuevo bloque «a última hora» (viernes 22:20);
    - la sección del servidor espera a la disponibilidad antes de leerla;
    - el aviso del reinicio explica qué pasó si vuelve a fallar.
  - Resultado: 89/89 con el reloj real a las 22:17, con CPU ×4 y con recursos locales.
- **Integración @ `5cac8c5`.**
- **CI del #92 sobre `5cac8c5`: 36/40.** Class41 ya pasa. Fallaron otros cuatro distintos:

  | Fallo | Causa | Tipo | Arreglo |
  |---|---|---|---|
  | class32 `openDetail` tras recargar, y antes class40 «Ver la ficha» | `openDish` (class6) hacía **un solo intento**: un clic y una comprobación a los 920 ms. Si el primer movimiento se perdía o se quedaba corto, la ficha no se abría nunca | **Producto** | Reintentos (hasta 3, al mismo ritmo de 920 ms), espera a que la órbita monte el plato y, a los ~4 s, apertura de la ficha de ese plato igualmente. Con el primer movimiento perdido, el original abre **0/6** y el arreglo **6/6**. `ef86af8`, **PR #95** |
  | class37, importación de MAREA perdida | La restauración tardía del proyecto borra los cambios hechos antes (deuda conocida) | Prueba | Esperar a que el proyecto termine de cargar. `48b255f`, `feature/lupa` |
  | bebidas, «helado 4 transition settles» | Pausa fija de 1,25 s | Prueba | Además, esperar a que la transición quede en `settled`. `e6f7514`, PR #94 |
  | class43, paralaje del puntero a 0 px | Lectura a los 120 ms | Prueba | Esperar hasta 2 s a que el plano se mueva; los umbrales no cambian. `e6021e2`, en la cadena M2 → N → O |

  - En la CI no se ha podido saber cuál de las causas posibles bloqueó class40/class32. El arreglo de class6 las cubre todas: en la órbita elegante el clic lanza a la vez «ir a ese plato» y «un paso hacia él», y además la órbita puede estar aún montándose.
- **Integración @ `6cbf1e8`.**
- **CI del #92 sobre `6cbf1e8`: 39/40.**
  - Los cuatro arreglos anteriores aguantaron, incluido el de class6 (PR #95).
  - **class43, «Aberturas vivas» apagado (portal clásico):** el recorte del portal dura poco y la muestra única cayó cuando ya había acabado (clip `none`).
  - **Arreglo:** ahora se mira cada fotograma desde el clic y se guarda el primero con la sala recortada al hueco. La comprobación no cambia. `a67c579`, cadena M2 → N → O.
  - Resultado: 100/100 con red y con recursos locales + CPU ×4; en review, 125/125 en ambos modos.
- **Integración @ `307bff9`: CI del #92 40/40 en una sola vuelta** (criterio A cumplido, 11/12/2026).
  - Preview de Vercel `dpl_9qxPDjuLW5WRWEKp1dhCnDRnxVMw` en estado READY; sirve `307bff9`, y se ha comprobado que incluye los arreglos de class6 (#95) y class41.
  - **Pendiente:** revisión visual del usuario y su «sí» explícito para fusionar en `main`, que publica en Producción. Rollback preparado a `dpl_2233ixmfU2bRK4Q2ABFNqKZtxaCx`.
- **FUSIONADO Y EN PRODUCCIÓN (11–12/12/2026), con el «sí» explícito del usuario.**
  - Fusiones en `main`, por merge commit (no se reescribe historial):
    - **#92** → `eae75ae`. Incluye #93, #94 y #95, que GitHub marca como fusionados.
    - **#70** (documentación) → `367ab78`. Al fusionar `main` en la rama de docs chocaba este documento: se tomó la versión de docs y se añadió la sección §1.0 «Auditoría de integración», que solo estaba en la copia de review (`c133333`). La nota de medios de MAREA ya figuraba en docs como resuelta.
  - **Producción:**
    - `dpl_5cPX2VM5nMWxrRJRD3B4DANu1H4m` (#92) y `dpl_6WMsEr4tzumyRKstXhaUCqtiwLn9` (#70), ambos READY.
    - `restaurant-class20-review.vercel.app` sirve los arreglos de class6 y class41.
    - E2E contra Producción, 0 fallos en todas: class6, class21, class40 116/116, class32, class41 89/89, class43 125/125.
    - Rollback si hiciera falta: `dpl_2233ixmfU2bRK4Q2ABFNqKZtxaCx` (`388e48a`).
  - **PR cerradas sin borrar ramas** (todo su contenido ya está en `main` por #92): #80, #81, #82, #83, #84, #85, #86, #87, #90 y #91.
  - **Siguen abiertas** fuera de esta integración: Platform Layer #60, #62 y #63.
  - **Lo siguiente:** Fase A (profundidad de la home en el corte O, clip nocturno opcional y variantes 5.1–5.13), después las fases C–H y la deuda (§13).
- **Integración `review/motores-27-30` @ `5f7c7f8`**, que incluye #93 y #94. Pasan class40 116/116, class43 125/125 (con red y con recursos locales) y native-product-engines 63/63.

### 13.2c Auditoría «¿está todo implementado?» (11/12, noche)
- **Observado:** los 17 motores (Class 27 a 43) tienen modelo, motor y Studio, prueba e2e, flujo de CI y documento, y se cargan desde `class4-runtime-guard.js`.
- **Lo que no estaba implementado:**
  - las variantes 5.1 a 5.6;
  - **dos grabaciones del 09/12 que nunca se analizaron** (VINTERLYS y TABIJI, sección 3.3): de ellas salen las variantes 5.7 a 5.13;
  - la profundidad de Chef, Atmósfera y Origen del corte O.

### 13.3 Contradicción de reglas a resolver
- `PROJECT-STATE-CLOSEOUT-2026-09-21.md` dice: «No abrir nuevos motores visuales… La siguiente implementación debe extender el producto canónico» y fija la Platform Layer como siguiente fase. La línea de motores (Class 27–43) se abrió después por decisión del usuario.
- `ROADMAP-EXECUTION-NEXT.md` está desfasado (cita `main` 9fc3bc8; hoy es 388e48a) y no menciona la línea de motores.
- Al fusionar, hay que actualizar los dos en la misma PR de integración para que la hoja de ruta canónica refleje lo real.

### 13.4 Plan de fusión segura (propuesta; fusionar en `main` necesita aprobación explícita del usuario)
1. **Trazabilidad:** PR en borrador de N y O (13.1).
2. **PR de integración en borrador · #92 abierta** (`review/motores-27-30` → `main`; este documento va aparte en #70), para que corra la CI completa sobre el conjunto real. Diagnosticar y arreglar cada rojo en su rama de corte y volver a integrar. Objetivo: todo verde salvo excepciones documentadas y aceptadas.
3. **Pruebas pesadas en serie** sobre la integración, con red y con recursos locales (las de cada clase 27–43, studio-real-preview, class20, project-model, seo-geo).
4. **Revisión visual humana** en la Preview conjunta, escritorio y móvil (lo exige el cierre de 21/09).
5. **Fusión** (sólo con tu «sí» explícito): merge commit normal, sin squash ni rebase, para conservar la historia y que cada PR apilada quede como fusionada. Se despliega Producción.
6. **Verificación en Producción** (SHA, rutas y recursos) y rollback preparado al despliegue anterior si algo falla.
7. Cerrar las PR ya contenidas con un enlace a la integración; la Platform Layer (#60, #62, #63) sigue aparte.
- Alternativa descartada: fusionar 25 PR una a una (25 CI y 25 despliegues de Producción, con más riesgo de estados intermedios rotos).

### 13.5 Fases que faltan para cerrar el proyecto
- **Fase A · cerrar la línea de motores**
  - ~~Corte O: profundidad en Chef, Atmósfera y Origen de la home~~: **hecho** como Class 44 (sección 14), rama `feature/home-profundidad`, opción A aprobada por el usuario el 12/12 (4,5 créditos). ~~Sigue opcional, con aprobación: clip nocturno de la terraza (35 créditos)~~ hecho (12/12/2026).
  - Variantes 5.1–5.6 (sección 5).
  - Variantes 5.7–5.13, de VINTERLYS y TABIJI (sección 3.3): verter y romper, pantalla partida, rayos de luz, caja de regalo con envolver y nota, pincelada, carta apilada y ruta dorada.
- **Fase B · consolidación:** el plan 13.4, más la deuda operativa:
  - motion-pilot intermitente;
  - el caso residual de #84;
  - ~~class37 con recursos locales, 56/58~~: resuelto (13.2b);
  - class38, intermitente de 2 px;
  - ~~class14 en `main`~~: resuelto en `fix/proyeccion-v5-recarga` (13.2b);
  - revisión de Codex de #64–#76;
  - archivar `Grabación 2026-12-09 180615.mp4` y `restaurantes videos.mp4`;
  - actualizar `ROADMAP-EXECUTION-NEXT.md` y el cierre (13.3).
- **Fase C · Platform Layer** (canónica; borradores #60 y #62, con #63 encima):
  1. autenticación y aislamiento por cuenta;
  2. Projects y elección de restaurante;
  3. Cloud Project State como fuente de verdad;
  4. Cloud Media con referencias estables;
  5. autosave, versiones y conflictos;
  6. continuidad PC A → PC B.
- **Fase D · Preview / Publish comercial.**
- **Fase E · conexiones reales de Release E:**
  - Google Search Console;
  - Bing Webmaster;
  - IndexNow;
  - crawlers y citas de IA;
  - backend, permisos, secretos e historial.
  - Sólo con proveedores y permisos aprobados; sin simular datos.
- **Fase F · Product Proof V1:** segundo restaurante (MAREA es el candidato natural) y continuidad entre ordenadores sin importar ni exportar a mano.
- **Fase G · C2 Performance**, sólo si las métricas lo justifican.
- **Fase H · Mobile Studio Completion**, después de V1 (la web pública ya es responsive).
- **Orden confirmado por el usuario (11/12, noche):** primero B (integrar todo sin errores y fusionar de forma segura), después A (lo que falta de la línea de motores) y luego las fases canónicas C → D → E → F → G → H. El usuario confirma que ampliar los motores fue decisión suya: la hoja de ruta canónica (`ROADMAP-EXECUTION-NEXT.md`) se actualiza para reflejarlo.

## 14. Corte O · Profundidad de la home (Class 44, 12/12/2026)

**Qué se aprobó.** Opción A de la propuesta: profundidad por capas en Origen, Atmósfera y Chef, con un máximo de 6,75 créditos. Se gastaron **4,5 créditos**: 6 capas de Nano Banana 3, sin repeticiones.

**Qué cambia en la web (observado en la prueba y en capturas).**
- **Atmósfera** ya no repite la foto del hero. Ahora es la terraza «después del sol» de la Visita inmersiva, con sus capas `terraza-nb3-*` ya registradas. Esto costó 0 créditos. La home usa una **copia propia** en `assets/home-depth/atmosfera*.webp`: con las fotos de la visita, la home las descargaba aunque la visita estuviera apagada, y la prueba de la Class 43 lo detectó (122/125). La copia queda anotada en `PROVENANCE.json` con su origen y su huella. El pie de foto pasa a «Terraza · Alicante» / «Terrace · Alicante».
- **Origen y Chef** mantienen su foto. Cada una gana tres planos en `assets/home-depth/` (fondo, medio y primer plano):
  - Origen: mesa y pared · bandeja con hielo · gambas, cítricos y hierbas;
  - Chef: cocina vacía · cocineros del fondo · chef con la mesa de mármol.
- **Motor `class44-home-depth.js` y estilos `styles-v44.css`.** Es un estilo nuevo de «Media motion», `depth`, que en el Studio aparece como «Profundidad (capas)» en Origen, Atmósfera y Chef. LÚMINA lo trae por defecto.
  - **Movimiento.** Con el scroll, el primer plano se desplaza más que la foto y el fondo en sentido contrario. En ordenador responde además al ratón. Escala de las capas 1,08: margen ±4 %, desplazamiento máximo 3,9 %.
  - **Foto propia.** Si el restaurante sube su propia foto, no se ponen capas de la demo encima (`data-depth="own-media"`).
  - **Movimiento reducido.** Se ve la foto quieta y no se descarga ninguna capa.
  - **Carga.** Las capas se piden cuando la sección está a 400 px de la pantalla y el hilo principal está libre, y se muestran sin un dedo en la pantalla. El bucle de animación sólo corre con una sección visible.
  - **Director de movimiento.** `class5-motion-director.js` trata `depth` como el movimiento por defecto de la sección (parallax en Origen y Chef, zoom lento en Atmósfera). Con capas, la foto base queda oculta y no se ve. Con una foto propia, la sección conserva su movimiento en vez de quedarse quieta. Las capas se alinean con el marco fijo de la foto, no con el de la animación del momento.
  - **Por qué.** Sin esa animación, la puerta móvil (`tests/mobile-first-product-gate.mjs`) perdía el toque en «Descubrir plato» en todos los tamaños de Chromium: Chrome no llegaba a generar el clic (ni `mousedown`). Se aisló por bisección: el único cambio que lo provocaba era la opción `depth` en el Studio, que dejaba la página sin animación de fondo. Observado en Chromium sin interfaz; no se ha podido comprobar en un teléfono real.
  - **Carga en frío.** El cargador progresivo descarga el motor sólo si alguna sección usa `depth`.
- **Procedencia.** `assets/home-depth/PROVENANCE.json` registra trabajo, prompt, referencia, sha256 y método por capa. Las capas son DEMO.
  - **Scripts** en `scripts/home-depth/`: `capas.sh`, `gen.sh`, `hybrid.py` (el de la Visita, en 4:5), `registro.py` y `prov.py`.
  - **Contorno de Origen.** El contorno de la bandeja se completa con la diferencia entre la foto y la mesa vacía (`HD_OBJMASK=18`). El contorno que redibuja Nano Banana 3 no coincidía al píxel y dejaba un halo.
- **Prueba `tests/class44-home-depth-e2e.mjs`: 48/48.** Cubre escritorio, movimiento reducido y móvil 390×844. Comprueba:
  - que no se pide nada antes de acercarse;
  - que se piden exactamente 9 capas y ninguna foto de la Visita inmersiva;
  - que la caja de las capas coincide con el marco fijo de la foto base (±1 px);
  - el sentido del movimiento con el scroll y con el ratón;
  - el cambio de estilo en el Studio, la foto propia y la ausencia de errores en consola.
- **CI:** `.github/workflows/class44-home-depth.yml`. Corre la prueba con red y con recursos locales, más cuatro regresiones: Motion Studio, Preview real, carga progresiva y Visita inmersiva.
- **Regresiones en local, en serie (12/12/2026):** puerta móvil completa (Chromium y WebKit), hardening-c, class5-complete, studio-real-preview, motion-race, project-model, class19 (41/41), class6, class14 (81/81), remote-resources, SEO Studio A–D, class20 y class43 (125/125): todo en verde.

**Fusión:** el usuario dio su «sí» explícito a los merges el 12/12/2026. Se fusiona cuando la CI del PR esté en verde.


---

## 15. Encargo aprobado (13/12/2026, noche) · Horno (Class 52) y Kebab (Class 53) · **HECHOS** (Horno fusionado en #161; Kebab en su PR)

El usuario aprobó la propuesta («LO APRUEBO») con dos condiciones: seguir la metodología del proyecto (sección 6) y usar las técnicas de paralaje de la skill `nano-banana-parallax` del repositorio de Google `google-gemini/demolab` (copia en `Juanmaes83/demolab`, ver sección 6.2 y `docs/RUBIK-DESIGN-DNA-SCROLL-MOTION-RESEARCH.md`): planificar planos y punto de vista antes de generar, capas RGBA con Nano Banana, revisión de transparencias y QA con capturas deterministas por progreso de scroll. Imágenes nuevas: autorizadas por el usuario. **Vídeo: ninguno sin un «sí» expreso.**

### 15.1 Horno · «Del obrador al horno» (Class 52, `modules.ovenJourney`) · **HECHO (14/12/2026, piloto con imágenes DEMO)**, rama `feature/horno-class52`. Detalle: `docs/CLASS-52-OVEN-JOURNEY.md`. Prueba 28/28 con red y con recursos locales; 15 imágenes Nano Banana 3 (11,25 créditos).

- **Qué es:** una sección fija (sticky) que avanza con el scroll nativo, con el producto registrado (mismo punto y tamaño) entre etapas, como Relato de proceso (Class 30), y con «Añadir al pedido» al final como Del obrador a la caja (Class 42).
- **Etapas:** 1 ingredientes · 2 preparación (montado en crudo) · 3 entrada al horno (puerta, resplandor, pala o bandeja) · 4 horneado (calor que ondula el aire, luz naranja creciente, fundido crudo → dorado al ritmo del scroll) · 5 salida humeante (vapor en canvas, se para fuera de pantalla) · 6 final (nombre, precio, variantes, Pedido).
- **Familias:** pizza (reutiliza `assets/oven-to-box`), pan, repostería, plato al horno, ingredientes asados. El Studio elige qué productos salen, sus textos y su id de carta.
- **Paralaje (demolab):** cada etapa con planos separados (fondo de obrador u horno, producto, primer plano) en RGBA; los planos se mueven a distinta velocidad con el scroll. Con movimiento reducido: sin paralaje ni fundidos, todas las etapas visibles.

### 15.2 Kebab · «Del asador al rollo» (Class 53, `modules.doner`) · **HECHO (14/12/2026, piloto con imágenes DEMO)**, rama `feature/kebab-class53`. Detalle y diferencias con este plan: `docs/CLASS-53-DONER-JOURNEY.md`. Prueba 41/41 con red y con recursos locales; 13 imágenes Nano Banana 3 (9,75 créditos). **Carne (14/12):** segundo selector (pollo / ternera / mixto) y cada pan × carne es UNA variante del plato en el Pedido («Pita · Pollo»), como decidió el usuario; una combinación que no está en la carta no se puede añadir.

**PR #162, 58e9786.** 41/41 con recursos locales y 40/41 con red. Con el icono de #167 añadido a esa revisión, 41/41 con red. El piloto comprobado tiene dos panes y tres carnes. El alcance solicitado se conserva debajo para compararlo con la implementación.


- **Etapas:** 1 el asador vertical con el rollo girando delante de las resistencias (giro de 360° continuo sin vídeo: una tira de textura de la carne se desplaza dentro de un cilindro con sombreado; el ritmo sigue al scroll) · 2 el corte (cuchillo y láminas que caen) · 3 el pan (pita abierta o durum extendido) · 4 la ensalada por capas (como Anatomía, Class 26) · 5 las salsas, trazadas con el scroll · 6 el cierre (pita cerrada o durum enrollado y cortado) · 7 final con «Añadir al pedido».
- **Negocio:** pan (pita / durum / plato), carne (pollo / ternera / mixto) y salsas (blanca, picante, ajo) son variantes y extras del Pedido (Class 32): el recorrido termina en un pedido ya configurado.

### 15.3 Metodología y orden

1. Rama y PR por motor (`feature/horno-class52`, luego `feature/kebab-class53`); todo aditivo; `push` normal; fusión a `main` sólo con CI en verde y CLEAN.
2. Modelo puro, motor y Studio; `modules.<clave>` apagado por defecto; carga diferida desde `class4-runtime-guard.js`; sin ids ni textos fijos; Media Library.
3. LÚMINA y MAREA; prueba e2e con red y con recursos locales (`--import ./tests/support/local-resources.mjs`) y su workflow; regresiones de los vecinos (Class 30, 42, 32).
4. Imágenes: consultar saldo y coste antes de generar; procedencia en `PROVENANCE.json`; recorte y peso adecuados por pantalla.
5. Este documento y `CONTINUAR` se actualizan en cada PR.
