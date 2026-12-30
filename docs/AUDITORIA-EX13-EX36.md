# Food Studio · Segunda generación de experiencias

[Relevo para Codex](RELEVO-CODEX-EX13.md) · [Encargo para Claude](REVISION-CLAUDE-EX13.md)

## Decisión recomendada

Empezar por una portada que el cliente quiera guardar. En menos de un minuto debería poder elegir una foto, ajustar el encuadre, personalizar el titular y llevarse la portada del restaurante. La prueba de valor es que la persona elija guardarla incluso sin premio. La marca firma la revista mediante su cabecera, tipografía y color. Evitar marcas de agua invasivas y el registro obligatorio.

Construir solo la parte de **Memory Maker** que necesita EX13 y probar que acepta otra composición con datos ficticios. EX29 será el segundo uso real. Posponer el editor general, vídeo, PDF, formato cuadrado, pantallas y sincronización. Esta es una propuesta de alcance. El documento único de main sigue siendo el registro de trabajo.

## Evidencia y límites

Auditoría estática del Markdown «Auditoría de Escaparates Pro para Food Studio». Se contrastaron 39 enlaces de Escaparates Pro y 10 de Food Studio con los árboles Git indicados al final. Hay una raíz y 48 rutas localizadas. El inventario acredita existencia. Quedan por validar funcionamiento, calidad móvil, dependencias, derechos por recurso y coste. No se ejecutó el producto. Las puntuaciones de viralidad y negocio son hipótesis.

El texto reúne dos etapas. La indicación de retomar AR09 pertenece a Acciones. La misión nueva comprende 24 experiencias, dos motores y cinco experimentos. Separar las líneas evita repetir lo que ya se desarrolló y mezclar concursos con recuerdos privados.

| Referencia al revisar | Consecuencia |
|---|---|
| Food Studio main en 69577d8d | Hay herramientas de marca, exportación, fidelización y recuerdos. Revisar su encendido por local. |
| [#459](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/459) y [#471](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/471) abiertas | Guía EX01–EX12 en docs/experiencias-ex01-ex12 y laboratorio acumulado en codex/campanas-eventos, respectivamente. Consultar ambos por separado. No crear dependencias rotas en main. |
| [#456](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/456) y [#472](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/472) abiertas | Coordinar Acciones y grupos. EX12 conserva la presentación del cartel animado, fecha, programa, carta y estado. Claude lleva creación, invitaciones, aforo y reservas. |

## Qué aprovechar y dónde termina la reutilización

| Evidencia en Food Studio | Aplicación y trabajo pendiente |
|---|---|
| `compartir-plato.mjs` líneas 12, 24, 43, 60 y 83–86, `marca-datos.mjs`, `tests/compartir-plato-e2e.mjs` | C11 ya dibuja con identidad de marca, genera JPEG en 1080 × 1920 y 1080 × 1350 y ofrece compartir o descargar. Reutilizar la lógica pura. El módulo monta interfaz y escucha eventos al cargarse desde la zona de la línea 104. Evitar importarlo entero en el laboratorio. Faltan foto local, recorte, texto adaptable y plantilla editorial. |
| #471, `labs/comun/escena.mjs`, `labs/comun/conexion.mjs`, `labs/dedicatorias/index.mjs` | Contrastar aislamiento, idiomas, contrato de acciones y exportación PNG de EX11. Usar adaptadores y datos ficticios mientras no estén en main. |
| #471, `labs/plato-ideal/index.mjs`, `labs/muro-detective/index.mjs`, `labs/muro-fotos/index.mjs` | EX29 debe aprovechar el ranking de EX05 y añadir un retrato compartible. EX20 y EX32 pueden extender EX07 y EX08. Evitar duplicar muros. |
| `video-platos.js`, `video-platos-sonido.js`, `publicar-redes.js`, `publicar-redes-studio.js` | Separar composición y publicación en EX14. El cliente decide si comparte. Publicar desde la cuenta del negocio exige un flujo distinto y permisos. |
| `libro-celebracion.js`, `pasillo-recuerdos.js`, `pasillo-salas.js`, `tocadiscos.js`, `assets/biblioteca/musica-casa/PROVENANCE.md`, EX09 y EX10 en #471 | EX16, EX30–32. Verificar consentimiento de cada participante, retirada, conservación, reproducción voluntaria y derechos antes de incluir contenido en un recuerdo de grupo. |
| `commerce/sellos.mjs`, `server/sellos.mjs`, `sellos-tarjeta.mjs`, `server/juegos.mjs` | EX33 visualiza el saldo existente. EX34 requiere validación del servidor para acceso, vigencia y canje único. Una animación nunca adjudica premios. |
| `server/qr.mjs`, #472, `commerce/invitacion.mjs` | El QR permanente identifica la mesa. Para Table Connect hace falta una sesión efímera revocable con autorización propia, aislamiento por local, límites, caducidad y borrado. |

En Escaparates, contrastar Polaroid Scatter con una portada estática antes de adoptar animaciones. Evaluar Card Mentalism para EX17–19, Casebook V2 para EX20, Infinite Moodboard para EX32 y Event Campaign Sequence para EX14. La referencia «V4» conduce a `casebook-pro-v3-fashion-lab`. Confirmar versión por contenido. Event Activation está registrado en `js/sector-blueprints.js`. Esa entrada por sí sola no acredita un sistema de reservas. Sustituir cualquier marca de demostración por diseño original.

Quedan por localizar o cotejar versiones de Director de Orquesta, ZOLTAN, Style Oracle, Air Draw, Places Have Sound y fuentes 3D. Registrar ruta, revisión, dependencias, licencia, prueba y decisión de adaptación. Conservar originales. Aplicar REA y SCULPT a terceros y descartar copias sin licencia.

## Secuencia propuesta y condiciones de avance

1. **Memory Maker → EX13 → EX29 → EX15**. Probar primero foto local, después tarjeta sin foto y finalmente captura voluntaria con alternativa de archivo. Compartir gratis y sin publicar en una galería.
2. **EX34 → EX33 → EX16**. Exigir antes reglas de acceso y canje, saldo único del club y política verificable de retirada y borrado, respectivamente. No obligar a que estas dependencias bloqueen el prototipo colectivo.
3. **Table Connect → EX22 → EX23 → EX18**. Simular dos clientes y un tercero de otro local. Probar alta, reconexión, voto duplicado, expulsión, caducidad y limpieza. Un voto no crea pedidos. Validar latencia en dos teléfonos antes de prometer magia sincronizada.
4. **EX14 Cinema**. Probar exportación corta en móvil, audio autorizado, consumo de memoria y salida estática si falla. Puede avanzar independientemente de Table Connect.

El resto se agrupa por dependencia. EX17 y EX19 exploran predicción y mentalismo. EX20, EX21 y EX24 añaden pistas, competición y multipantalla. EX25–28 exploran plato animado, realidad aumentada, viaje de ingredientes y chef interactivo con alternativa 2D. EX30–32 producen canción, película y museo. EX35 y EX36 tratan calendario y ambientación contextual sin perfilar al cliente por defecto.

Mantener en investigación LAB01 brindis sincronizado, LAB02 camarero holográfico, LAB03 mantel interactivo, LAB04 escape room y LAB05 universo paralelo. Probar primero el gesto central y el coste por mesa.

## Cómo saber si merece avanzar

Para cada pieza identificar al menos cuatro beneficios entre sorpresa, deseo de compartir, identidad, venta, retorno, diferenciación y personalización. En EX13 probar si cinco personas pueden terminar sin ayuda, cuánto tardan, cuántas guardan voluntariamente y qué restaurante recuerdan después. Registrar recuentos anónimos en una prueba consentida. Una apertura del menú de compartir no demuestra una publicación. No incorporar rastreo al archivo. Dejar cualquier atribución de campaña para un diseño independiente y consentido.

## Índice de referencias comprobadas

E = Juanmaes83/escaparates-pro en master. F = Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA en main. Los enlaces fijan la revisión examinada.

- E · [Juanmaes83/escaparates-pro](https://github.com/Juanmaes83/escaparates-pro/tree/e1d26c4c1263ae46f23d582347ac7b7391cd79b2)
- E · [Acceder a todos los Casebook](https://github.com/Juanmaes83/escaparates-pro/tree/e1d26c4c1263ae46f23d582347ac7b7391cd79b2/labs/interactive-boards-source)
- E · [Casebook PRO V1.1](https://github.com/Juanmaes83/escaparates-pro/tree/e1d26c4c1263ae46f23d582347ac7b7391cd79b2/labs/interactive-boards-source/casebook-pro-v1-1)
- E · [Casebook PRO V2](https://github.com/Juanmaes83/escaparates-pro/tree/e1d26c4c1263ae46f23d582347ac7b7391cd79b2/labs/interactive-boards-source/casebook-pro-v2)
- E · [Casebook PRO V3](https://github.com/Juanmaes83/escaparates-pro/tree/e1d26c4c1263ae46f23d582347ac7b7391cd79b2/labs/interactive-boards-source/casebook-pro-v3)
- E · [Casebook PRO V4](https://github.com/Juanmaes83/escaparates-pro/tree/e1d26c4c1263ae46f23d582347ac7b7391cd79b2/labs/interactive-boards-source/casebook-pro-v3-fashion-lab)
- E · [Card Mentalism Media PRO](https://github.com/Juanmaes83/escaparates-pro/blob/e1d26c4c1263ae46f23d582347ac7b7391cd79b2/js/effects/carousel-flow/card-mentalism-media-pro.js)
- E · [Flipping Media Cards PRO](https://github.com/Juanmaes83/escaparates-pro/blob/e1d26c4c1263ae46f23d582347ac7b7391cd79b2/js/effects/carousel-flow/flipping-media-cards-pro.js)
- E · [Mechanical Impact Cards PRO](https://github.com/Juanmaes83/escaparates-pro/blob/e1d26c4c1263ae46f23d582347ac7b7391cd79b2/js/effects/carousel-flow/mechanical-impact-cards-pro.js)
- E · [Card Flip 3D](https://github.com/Juanmaes83/escaparates-pro/blob/e1d26c4c1263ae46f23d582347ac7b7391cd79b2/js/effects/3d-perspective/card-flip-3d.js)
- E · [Card Totem](https://github.com/Juanmaes83/escaparates-pro/blob/e1d26c4c1263ae46f23d582347ac7b7391cd79b2/js/effects/3d-perspective/card-totem.js)
- E · [Stacked Cards](https://github.com/Juanmaes83/escaparates-pro/blob/e1d26c4c1263ae46f23d582347ac7b7391cd79b2/js/effects/3d-perspective/stacked-cards.js)
- E · [Glass Cards](https://github.com/Juanmaes83/escaparates-pro/blob/e1d26c4c1263ae46f23d582347ac7b7391cd79b2/js/effects/glassmorphism/glass-cards.js)
- E · [Holographic Card](https://github.com/Juanmaes83/escaparates-pro/blob/e1d26c4c1263ae46f23d582347ac7b7391cd79b2/js/effects/glassmorphism/holographic-card.js)
- E · [Product Card Slider](https://github.com/Juanmaes83/escaparates-pro/blob/e1d26c4c1263ae46f23d582347ac7b7391cd79b2/js/scroll-sections/product-card-slider.js)
- E · [Código de Website Modules](https://github.com/Juanmaes83/escaparates-pro/blob/e1d26c4c1263ae46f23d582347ac7b7391cd79b2/js/website-modules.js)
- E · [Infinite Moodboard](https://github.com/Juanmaes83/escaparates-pro/blob/e1d26c4c1263ae46f23d582347ac7b7391cd79b2/js/effects/grid/infinite-moodboard.js)
- E · [Polaroid Scatter](https://github.com/Juanmaes83/escaparates-pro/blob/e1d26c4c1263ae46f23d582347ac7b7391cd79b2/js/effects/stack-scatter/polaroid-scatter.js)
- E · [Polaroid Scatter Section](https://github.com/Juanmaes83/escaparates-pro/blob/e1d26c4c1263ae46f23d582347ac7b7391cd79b2/js/scroll-sections/polaroid-scatter-section.js)
- E · [Parallax Wall 3D](https://github.com/Juanmaes83/escaparates-pro/blob/e1d26c4c1263ae46f23d582347ac7b7391cd79b2/js/effects/3d-perspective/parallax-wall.js)
- E · [Polygon Wall](https://github.com/Juanmaes83/escaparates-pro/blob/e1d26c4c1263ae46f23d582347ac7b7391cd79b2/js/effects/3d-perspective/polygon-wall.js)
- E · [Poster Burst](https://github.com/Juanmaes83/escaparates-pro/blob/e1d26c4c1263ae46f23d582347ac7b7391cd79b2/js/effects/stack-scatter/poster-burst.js)
- E · [Cursor Poster Scroll](https://github.com/Juanmaes83/escaparates-pro/blob/e1d26c4c1263ae46f23d582347ac7b7391cd79b2/js/scroll-sections/cursor-poster-scroll.js)
- E · [Rope Gallery PRO](https://github.com/Juanmaes83/escaparates-pro/blob/e1d26c4c1263ae46f23d582347ac7b7391cd79b2/js/website-modules-rope-gallery-pro.js)
- E · [Event Campaign Sequence Studio PRO](https://github.com/Juanmaes83/escaparates-pro/tree/e1d26c4c1263ae46f23d582347ac7b7391cd79b2/labs/premium-vault/visual-mechanics/event-campaign-sequence-studio-pro)
- E · [Event Activation PRO](https://github.com/Juanmaes83/escaparates-pro/blob/e1d26c4c1263ae46f23d582347ac7b7391cd79b2/js/sector-blueprints.js)
- E · [Cinematic Frame Sequence Studio PRO](https://github.com/Juanmaes83/escaparates-pro/tree/e1d26c4c1263ae46f23d582347ac7b7391cd79b2/labs/premium-vault/visual-mechanics/cinematic-frame-sequence-studio-pro)
- E · [Viewing Appointment Ticket](https://github.com/Juanmaes83/escaparates-pro/blob/e1d26c4c1263ae46f23d582347ac7b7391cd79b2/js/scroll-sections/viewing-appointment-ticket.js)
- E · [Banderolas Output V2](https://github.com/Juanmaes83/escaparates-pro/blob/e1d26c4c1263ae46f23d582347ac7b7391cd79b2/js/website-modules-banderolas-output-v2.js)
- E · [Logo Wheel PRO](https://github.com/Juanmaes83/escaparates-pro/blob/e1d26c4c1263ae46f23d582347ac7b7391cd79b2/js/website-modules-logo-wheel-pro.js)
- E · [3D Book Collection Showcase PRO](https://github.com/Juanmaes83/escaparates-pro/tree/e1d26c4c1263ae46f23d582347ac7b7391cd79b2/labs/website-modules-source/3d-book-collection-showcase-pro)
- E · [Sketchbook PRO V3](https://github.com/Juanmaes83/escaparates-pro/tree/e1d26c4c1263ae46f23d582347ac7b7391cd79b2/labs/website-modules-source/sketchbook-pro-v3)
- E · [Multimedia Book 3D](https://github.com/Juanmaes83/escaparates-pro/blob/e1d26c4c1263ae46f23d582347ac7b7391cd79b2/js/effects/3d-perspective/multimedia-book-3d.js)
- F · [El Libro de tu Celebración](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/69577d8d8966b7a84838800dbb8dcce85e1eb135/libro-celebracion.js)
- F · [Página del libro](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/69577d8d8966b7a84838800dbb8dcce85e1eb135/libro.html)
- F · [Documentación de Celebraciones](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/69577d8d8966b7a84838800dbb8dcce85e1eb135/docs/CELEBRACIONES.md)
- E · [Vinyl Player PRO V1](https://github.com/Juanmaes83/escaparates-pro/tree/e1d26c4c1263ae46f23d582347ac7b7391cd79b2/labs/website-modules-source/vinyl-player-pro)
- E · [Motor de audio](https://github.com/Juanmaes83/escaparates-pro/blob/e1d26c4c1263ae46f23d582347ac7b7391cd79b2/js/audio.js)
- E · [Audio EQ](https://github.com/Juanmaes83/escaparates-pro/blob/e1d26c4c1263ae46f23d582347ac7b7391cd79b2/js/effects/motion/audio-eq.js)
- E · [Audio Visualizer Rings](https://github.com/Juanmaes83/escaparates-pro/blob/e1d26c4c1263ae46f23d582347ac7b7391cd79b2/js/effects/motion/audio-visualizer-rings.js)
- E · [Video Visualizer 3D PRO](https://github.com/Juanmaes83/escaparates-pro/blob/e1d26c4c1263ae46f23d582347ac7b7391cd79b2/js/effects/3d-perspective/video-visualizer-3d-pro.js)
- E · [Air Guitar Camera PRO Festival](https://github.com/Juanmaes83/escaparates-pro/tree/e1d26c4c1263ae46f23d582347ac7b7391cd79b2/labs/camera-fx-cum-laude/air-guitar-camera-pro-festival)
- F · [El tocadiscos de las noches](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/69577d8d8966b7a84838800dbb8dcce85e1eb135/docs/EL-TOCADISCOS.md)
- F · [Motor del tocadiscos](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/69577d8d8966b7a84838800dbb8dcce85e1eb135/tocadiscos.js)
- F · [Integración con Recuerdos y Studio](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/69577d8d8966b7a84838800dbb8dcce85e1eb135/tocadiscos-web.js)
- F · [MP3](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/69577d8d8966b7a84838800dbb8dcce85e1eb135/assets/biblioteca/musica-casa/sobremesa.mp3)
- F · [MP3](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/69577d8d8966b7a84838800dbb8dcce85e1eb135/assets/biblioteca/musica-casa/terraza.mp3)
- F · [MP3](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/69577d8d8966b7a84838800dbb8dcce85e1eb135/assets/biblioteca/musica-casa/barra-llena.mp3)
- F · [documento de procedencia musical](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/69577d8d8966b7a84838800dbb8dcce85e1eb135/assets/biblioteca/musica-casa/PROVENANCE.md)
