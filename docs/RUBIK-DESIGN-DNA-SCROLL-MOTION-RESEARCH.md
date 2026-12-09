# Investigación SCULPT — scroll, capas y secuencias de imagen

**Fecha:** 2026-12-09. **Estado:** revisión documental y prueba de concepto propuesta. Los resultados de la prueba de concepto están pendientes.
**Producto:** Restaurant Experience Engine + Restaurant Studio. **Baseline de código revisado:** `main@388e48a98e881aff4adf26f16a0679dc3e1f11f5`.

Esta investigación amplía el [protocolo RUBIK DESIGN DNA](RUBIK-DESIGN-DNA.md), la [auditoría de carta y Motion](RUBIK-DESIGN-DNA-MENU-MOTION-AUDIT.md) y el [roadmap visual](RUBIK-DESIGN-DNA-IMPLEMENTATION-ROADMAP.md). MotionSites Edit es una referencia del recorrido de edición. TABIJI es una referencia de dirección artística pública. Scrolltide y DemoLab aportan patrones de implementación y evidencia. El [PR #59](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/59) contiene el corte previo de acceso contextual a la carta y selector de viewport y sigue su propio proceso de revisión.

## 1. Fuentes, evidencia y procedencia

| Fuente | Hallazgo verificado | Decisión |
|---|---|---|
| [Publicación de Viktor Oddy](https://x.com/viktoroddy/status/2129771833323073901) | El vocabulario agrupa scroll, entradas, puntero, textura/3D y transiciones. | Usar los términos como descripción de interacciones. Pedir intención, disparador, duración o progreso, estados, controles, comportamiento por dispositivo y prueba. La mención a Eon queda sin atribución verificada. |
| [Scrolltide AI Studio](https://github.com/Juanmaes83/ai-studio-skill/tree/c8f31ea93ee21ffc1531f7acdcc9a76d9775f062) | Fork de `scrolltide/ai-studio-skill`. [Patrón de película](https://github.com/Juanmaes83/ai-studio-skill/blob/c8f31ea93ee21ffc1531f7acdcc9a76d9775f062/skills/scrolltide-ai-studio/patterns/film.md): secuencia de frames, cortes por dispositivo, carga progresiva y pintado de la imagen disponible más cercana. [Scrollshot](https://github.com/Juanmaes83/ai-studio-skill/blob/c8f31ea93ee21ffc1531f7acdcc9a76d9775f062/skills/scrolltide-ai-studio/scripts/scrollshot.mjs): capturas por puntos de scroll, incidencias de red/JS, recursos y desplazamiento horizontal. | GO para adaptar patrones y QA bajo MIT. [Licencia](https://github.com/Juanmaes83/ai-studio-skill/blob/c8f31ea93ee21ffc1531f7acdcc9a76d9775f062/LICENSE): las plantillas y assets de biblioteca tienen condiciones propias, permiten uso en sitios propios y de clientes y excluyen su redistribución como plantilla, tema, prompt o biblioteca. Guardar aviso MIT si se incorpora código cubierto. |
| [Gemini DemoLab / nano-banana-parallax](https://github.com/Juanmaes83/demolab/tree/482f4ef68d6faf4daca4443aca7a63d073f8f21d/skills/nano-banana-parallax) | Skill del repositorio `google-gemini/demolab`. Planifica planos y puntos de vista antes de generar, usa RGBA con Nano Banana 3 y comprueba composición en varios viewports y contraste de texto. Su QA incluye capturas deterministas por progreso, que complementan un recorrido real continuo. | GO para adaptar la planificación, la inspección de capas y QA. [Repositorio Apache-2.0](https://github.com/Juanmaes83/demolab/blob/482f4ef68d6faf4daca4443aca7a63d073f8f21d/LICENSE). Conservar las condiciones aplicables a código incorporado. La receta 4K informa del máster de producción. Cada entrega web tendrá resolución y recorte adecuados para su tamaño de pantalla. |
| [Nano Banana 3 Layers Starter](https://github.com/Juanmaes83/nano-banana-3-layers-starter/tree/6ee0a57358ef9a16c16f50dee9d5b43f40d584f6) | Fork de `CodingCatDev/nano-banana-3-layers-starter`. [Ejemplo TS](https://github.com/Juanmaes83/nano-banana-3-layers-starter/blob/6ee0a57358ef9a16c16f50dee9d5b43f40d584f6/ts/02-layer-decomposition.ts): extrae capas, cambia el fondo y recompone primer plano con `sharp`. También hay ejemplos de SVG editable y máscaras. | Referencia técnica. En el árbol revisado no se encontró licencia declarada. Implementar los ensayos propios a partir de la [guía de Nano Banana 3 de Google](https://cloud.google.com/blog/topics/developers-practitioners/devs-guide-to-nano-banana-3). |

Referencias visuales verificadas de Scrolltide: [NAÏADE](https://www.scrolltide.co/templates/naiade), que documenta 481 fotogramas, y [SELENE](https://www.scrolltide.co/templates/selene), que ejemplifica la separación de planos. Los recuentos se atribuyen al proyecto que los documenta. Las comprobaciones de esta investigación se hicieron sobre fuentes y código. Quedan pendientes la ejecución de estos recursos en LÚMINA y la medición en dispositivo.

### El caso Maison Crumb / Shanxi

El relato compartido describe una adaptación gastronómica de Maison Crumb a Shanxi Oil-Splashed Noodles. El proceso atribuido consta de seis fotogramas de referencia de Nano Banana 3, cinco transiciones de vídeo atribuidas a Gemini Omni 1.2 Flash, extracción con FFmpeg de 476 WebP a 24 fps y reproducción en Canvas según la posición de scroll en ambas direcciones. El mismo relato menciona 201 imágenes generadas en backend. Falta la demo o fuente primaria inequívoca que confirme las cifras, su relación y el modelo o modo utilizado. Mantener el caso en **PENDIENTE DE FUENTE**. A 24 fps, 476 imágenes equivaldrían a unos 19,8 segundos de material. Es una conversión aritmética del dato atribuido.

Google documenta [creación de vídeo y seguimiento de referencias con Omni 1.2 Flash](https://blog.google/innovation-and-ai/technology/developers-tools/introducing-gemini-omni-1-2-flash/). La guía localizada de [primer y último fotograma explícitos](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/video/generate-videos-from-first-and-last-frames) documenta Veo. Verificar el endpoint y los controles disponibles en el modelo elegido antes de presupuestar una prueba. La continuidad de cámara, forma de plato y texturas requiere revisión visual de los puntos de unión.

## 2. La técnica se elige por lo que debe cambiar

| Opción | Qué se anima | Uso en Restauración Premium | Qué medir |
|---|---|---|---|
| Foto fija | La composición queda estable. La interacción mantiene CTA y ficha. | Control de comparación y alternativa para movimiento reducido, recursos lentos o error. | Primer fotograma útil, recorte, legibilidad y recorrido de carta. |
| Parallax 2.5D | Desplazamiento relativo de planos RGBA sobre la misma escena. | Presentar producto o atmósfera con profundidad y encuadre controlados. Reutilizar Scroll Traveler o Anchor Scenes donde encajen al revisar el runtime. | Recorte por viewport, oclusiones, contraste, calidad de alfa y continuidad. |
| Scroll film | El progreso selecciona un fotograma de una transformación pre-renderizada. Puede dibujarse en Canvas 2D o evaluarse con vídeo según el acceso al fotograma y el seek disponibles. | Elaboración de un plato con un cambio de estado reconocible. Primera prueba aislada en una escena. | Peso inicial/total, frames decodificados en memoria, tiempo de decodificación, tirones, frames perdidos y respuesta en reversa. |

Un ejemplo de presupuesto, antes de medir: 476 WebP de 30 KB sumarían 14,28 MB de transferencia. A 1600 × 900 y 4 bytes por píxel, mantener todos decodificados a la vez ocuparía unos 2,74 GB de píxeles, sin contar Canvas, GPU ni otras capas. La política propuesta para el piloto usa una portada útil antes de cargar la secuencia, recursos por viewport, carga priorizada alrededor del progreso actual y caché de tamaño acotado. Medir bytes, memoria y coste real de CPU/GPU sobre los assets producidos.

## 3. Vocabulario aplicado a nuestros motores

| Familia | Términos | Criterio y orden de adopción |
|---|---|---|
| Scroll | Scroll-scrubbed video / frame sequence, pinned sections, horizontal scroll track, parallax depth layers, scroll-linked camera fly-through | Priorizar capas 2.5D y narrativa de página con Scroll Traveler. Probar un scroll film acotado si la transformación aporta. Fijar una sección sólo durante el tramo imprescindible. Un recorrido horizontal o de cámara necesita un objetivo claro y una alternativa móvil accesible. |
| Entradas | Clip-path wipe, split-text stagger, mask reveal, blur-to-sharp, line-by-line headline rise | Usar una entrada principal. Chromatic Ingredient Wipe cubre el concepto de cambio cromático y transición del plato. Heading y copy siguen en DOM y legibles en el estado inicial y con movimiento reducido. |
| Puntero | Botón magnético, objeto 3D que sigue al puntero, spotlight/torch, image trail, tilt | Efectos complementarios en dispositivos con puntero fino. Mantener controles semánticos, foco visible y uso por toque y teclado. Carta, ficha y reserva quedan operativas sin hover. |
| 3D y textura | Floating product hero, glass refraction, grain, dithering/ASCII, shader gradient | Probar primero composición de producto con foto y recortes propios. Valorar granulado si no perjudica legibilidad ni basta con producirlo en la imagen. Efectos GPU y refracción para experiencias con una razón visual verificable, perfilado y fallback. |
| Transiciones | Shared-element morph, page curtain, zoom al siguiente tramo, smooth inertia / Lenis | Evaluar continuidad del plato en navegación y cambios de vista. Reusar las transiciones vigentes cuando cubran el caso. Probar inercia o cortina sólo con beneficio visual y sin interferir con teclado, anclas, scroll táctil ni reduced-motion. |

## 4. Prueba A/B/C de una escena de LÚMINA

Material común: foto propia o autorizada, mismo plato, copy, identidad, CTA, viewport, condiciones de carga y rango de scroll de referencia. Se comparan variantes sin cambios simultáneos de marca o contenido.

- **A · Control:** fotografía estable y copy HTML.
- **B · Capas 2.5D:** fondo, plato y primer plano. Preservar el producto y compartir el recorte pertinente entre composiciones. Definir encuadre desktop y móvil.
- **C · Escena por scroll:** transformación corta de preparación. Definir fotogramas de referencia, continuidad de cámara y transición; reproducir desde assets preparados sin generar vídeo o imágenes bajo demanda durante la visita. Usar control de progreso, baja resolución inicial y descarte de fotogramas fuera de la ventana de carga.

Registrar brief, fuente y derechos de cada asset, modelo y versión si hay generación, puntos clave, configuración de exportación, inicio/fin de escena, dirección, interrupción, fallback y criterios de aceptación. Cuando se prueben variantes en paralelo con Antigravity, compartir el brief y los assets aprobados y aislar los cambios por rama o worktree. Evaluar las salidas con la misma rúbrica. La planificación del laboratorio queda separada de la activación del efecto en el producto.

## 5. QA por tramos y gate de adopción

Combinar progreso determinista para comparar A/B/C y scroll real en ambos sentidos para detectar estados que una captura fija no refleja. Añadir a las capturas los segundos o porcentajes de entrada, cambio de capítulo y salida. Las imágenes iguales en una pausa prevista son válidas. Cuando el guion exige un cambio, medir estado/progreso o fotograma efectivo además de inspeccionar la captura.

| Verificación | Evidencia |
|---|---|
| Recorrido visual | Capturas al 0, 25, 50, 75 y 100 %, puntos intermedios en cambios y capturas en reversa. Desktop 1440 × 900 y Mobile M 390 × 844 como mínimo. Añadir Landscape 844 × 390 cuando afecte al encuadre. |
| Control de usuario | Scroll táctil, teclado, acceso directo a Carta, uso de ficha y CTA. Sin saltos ni zonas bloqueadas al invertir el scroll o al cambiar viewport. Con reduced-motion o carga fallida se ve la alternativa fija y se puede completar el flujo. |
| Identidad y legibilidad | Nombre e imagen del plato correctos en todos los puntos. Contraste del copy por escena, lectura a zoom y sin oclusión de botones. |
| Rendimiento | Comparar transferencia inicial y total, decodificación, memoria, frames y LCP/CLS bajo condiciones registradas. Medir un móvil real antes de adoptar. Fijar umbrales según baseline y riesgo antes de plantear integración. |
| Integración | Interfaz dentro del Studio y el visor ya existentes, media desde la biblioteca vigente y activación aislada por proyecto. Gate con resultado de A/B/C, aceptación humana y segunda identidad como prueba posterior de reutilización. |

**Decisión documental:** incorporar el método de planificación por capas y QA por tramos al protocolo. Preparar B como primera prueba de profundidad. C queda como experimento acotado a elaboración si el efecto aporta frente a A/B y supera coste y accesibilidad. La decisión de integración corresponde al cierre del piloto. El [roadmap canónico](ROADMAP-RESTAURANT-EXPERIENCE-ENGINE.md) mantiene la secuencia de Platform Layer y V1.
