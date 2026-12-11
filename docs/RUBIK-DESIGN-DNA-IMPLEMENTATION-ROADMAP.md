# Roadmap de implementación visual — Restauración Premium

**Fecha:** 2026-12-09 · **Estado:** propuesta de ejecución por fases, con inventario inicial.
**Base de producto verificada:** `main@388e48a98e881aff4adf26f16a0679dc3e1f11f5`.

Este documento concreta cómo llevar [Design DNA](RUBIK-DESIGN-DNA.md) a producto con las webs y grabaciones de Juanma, la [auditoría de MotionSites](RUBIK-DESIGN-DNA-MOTIONSITES-AUDIT.md) y lo que ya funciona en Restaurant Studio. Complementa el [plan piloto y handoff](RUBIK-DESIGN-DNA-PILOT.md). La [secuencia canónica de producto](ROADMAP-RESTAURANT-EXPERIENCE-ENGINE.md) sigue siendo la referencia para Platform Layer, Preview/Publish comercial y Product Proof V1. La investigación y la Preview técnica de una rama pueden avanzar en paralelo, según disponibilidad del equipo.

## 1. Tres fuentes de trabajo

| Fuente | Qué aporta | Cómo se convierte en trabajo |
|---|---|---|
| Webs propias o autorizadas | Composición, jerarquía, interacción real, responsive y llamadas a la acción | Inspeccionar rutas concretas y medir comportamiento. Registrar URL, estado, viewport y objetivo. Clasificar qué patrón tiene sentido para restauración. |
| Vídeos de frontend | Orden de eventos, continuidad, transiciones, entrada, scroll y respuesta táctil observable | Marcar inicio/fin, gesto, qué cambia y qué permanece. Si falta la web, documentar la técnica como inferencia y validar hipótesis sobre una prueba propia. |
| MotionSites /edit y biblioteca técnica | Personalización con pocas decisiones visibles, feedback inmediato, variantes, preview escritorio/móvil y recetas de animación | Usar el editor como referencia funcional. Cruzar cada patrón candidato con el Studio y los motores que ya existen. Evaluar código y medios por separado con licencia trazable. |

Un vídeo de referencia sirve para leer una secuencia. Si un vídeo va a formar parte de la web pública, también necesita autorización, formato y peso adecuados, imagen de portada, recorte por dispositivo y comportamiento con movimiento reducido. Su almacén canónico será la Media Library existente cuando se integre.

## 2. Inventario inicial verificado

| ID | Fuente disponible | Evidencia actual | Estado de uso |
|---|---|---|---|
| R-01 | `Grabación de pantalla 2026-09-05 091256.mp4` | [Auditoría de cinco proyectos Motion](VIDEO-AUDIT-05-MOTION-PROJECTS.md). Identifica profundidad 2.5D, gestos y cambios coordinados de producto y fondo. | AUDITADA PREVIAMENTE en documentación. Contrastar las propuestas con el runtime actual y añadir marcas de tiempo al revisar el vídeo. |
| R-02 | `Grabación de pantalla 2026-08-25 195104.mp4` | Archivo localizado en la raíz. | POR VISIONAR. |
| R-03 | `Grabación de pantalla 2026-08-25 195443.mp4` | Archivo localizado en la raíz. | POR VISIONAR. |
| R-04 | `Grabación de pantalla 2026-09-04 085242.mp4` | Archivo localizado en la raíz. | POR VISIONAR. |
| R-05 | `Grabación de pantalla 2026-09-04 085412.mp4` | Archivo localizado en la raíz. | POR VISIONAR. |
| R-06 | `Grabación de pantalla 2026-09-05 091439.mp4` | Archivo localizado en la raíz. | POR VISIONAR. |
| M-01 | [MotionSites /edit](https://motionsites.ai/edit) | Revisión previa en vivo. Protein Bars y Smoothie Slider son referencias para producto protagonista y variantes. Se observó el cambio a vista móvil de Smoothie Slider. | REFERENCIA UX. La exportación sigue sin probarse. |
| W-01 / W-02 | Webs de Juanma para la primera tanda | Preferiblemente una gastronómica y otra con una interacción extrapolable, si están disponibles. | PENDIENTES de URL, ruta y objetivo. |
| V-01… | Vídeos adicionales de Juanma | Pendientes de enlace o archivo y momento que interesa. | PENDIENTES de entrada. |

Las seis grabaciones se han verificado por ruta. La revisión de esta fase no incluye nueva reproducción ni confirmación de los derechos del contenido grabado.

**Ficha para añadir una referencia:** proyecto o vertical · URL o archivo · ruta o minuto · qué hace el usuario · qué cambia en pantalla · qué queremos aprovechar · origen y derechos. Se puede empezar con dos webs y dos vídeos representativos. Alta por tandas en el mismo inventario, sin repetir auditorías.

## 3. Fases, entregables y decisiones

| Fase | Trabajo | Entregable y criterio de cierre |
|---|---|---|
| **0 · Inventario y baseline** | Completar fichas, clasificar web/vídeo/técnica, identificar ramas activas y rutas propias. Aprovechar la auditoría histórica y registrar los motores disponibles. | Lista ordenada de casos con fuente, evidencia, objetivo comercial y estado de derechos. Un caso concreto preparado para comparar. |
| **1 · Comparación con el producto** | Revisar en detalle las referencias de mayor valor. Contrastar selector y ligereza de MotionSites con Kinetic Product Selector, Chromatic Ingredient Wipe, Scroll Traveler y los companions del Studio. Mantener el cruce de las 58 recetas indexadas como inventario de cobertura según el plan piloto, con lectura completa de las candidatas. | Matriz reutilizar / mejorar / añadir / aplazar, con prueba o ruta del equivalente. Selección de una mejora con beneficio visible y coste acotado. |
| **2 · Diseño del piloto** | Medir el caso elegido con DevTools y registrar secuencias de vídeo. Definir los tokens, estados, motion y comportamiento por dispositivo para ese caso. Fijar objetivo de usuario, ruta, módulos afectados y pruebas. | Spec vinculada a un motor existente, datos de prueba, baseline y presupuesto de rendimiento basado en la medición. Alcance y estimación tras revisar dependencias y assets. |
| **3 · Implementación aislada** | Construir una mejora visible en Restaurant Studio y la web pública. Reusar Project State, Media Library y preview existentes. Probar que dos conjuntos de marca, carta o producto usan la misma implementación. | Preview técnica navegable en rama independiente. Flujo completo personalizar → previsualizar → usar → volver, con estados y contenido coherentes. |
| **4 · Validación y decisión de producto** | Comparar antes/después, validar reserva o carta según el caso, teclado, touch, reduced motion, recursos lentos y pruebas responsive. Ejecutar regresión y revisión humana de móvil y escritorio. | Informe de evidencias, resultados y desviaciones. Decisión de integración según revisión y compatibilidad con el roadmap de V1. |
| **5 · Reutilización y siguientes entregas** | Consolidar tokens, configuración y componentes que hayan demostrado ser reutilizables. Aplicar el mismo proceso al siguiente caso de restauración. Llevar a otra vertical sólo patrones probados y útiles para su objetivo comercial. | Segunda experiencia publicada según el proceso del producto y una ficha de transferencia por capacidad. Cada otra web conserva su identidad y su repo. |

La auditoría inicial de un caso puede avanzar mientras se completa el inventario general. La prioridad de candidatos se decide por utilidad para el visitante, cobertura actual, facilidad de reuso, disponibilidad de medios, coste móvil y riesgo para la ruta comercial. Una técnica de alto impacto visual con beneficio funcional débil queda en reserva.

## 4. Primera apuesta para evaluar

**Mejorar el flujo Motion → Preview → Carta → Ficha.** La carta y la opción de elegir motor ya existen. El [cruce con el producto actual](RUBIK-DESIGN-DNA-MENU-MOTION-AUDIT.md) confirma 13 presets de carta, Scroll Traveler y cuatro experiencias completas. Tomar Elegant Orbit como control, Editorial Flow como contraste creativo y Chromatic como candidato principal sobre la carta existente. Kinetic es una referencia interna de edición y dirección artística con su propio catálogo dentro de Project State.

**Prueba de valor:** elegir un estilo, ir a la carta en el mismo visor, comparar el resultado en escritorio y Mobile M, seleccionar un plato, abrir su ficha y alcanzar la acción de reserva. Usar LÚMINA y un segundo fixture de marca y carta. Medir primero las posibles colisiones de navegación, continuidad del plato y contexto de edición. La V1 comercial conserva la secuencia del roadmap canónico.

### Prueba visual complementaria · Scroll y capas

El [anexo de investigación](RUBIK-DESIGN-DNA-SCROLL-MOTION-RESEARCH.md) define una comparativa A/B/C sobre la misma escena de LÚMINA: foto fija, parallax 2.5D y una transformación corta vinculada al scroll. Se reutilizan la planificación y el control de contraste de DemoLab, y la revisión por tramos de Scrolltide. Medir escritorio/móvil, scroll de ida y vuelta, reducción de movimiento, fallback, bytes y memoria antes de promover un efecto. La prueba se prepara en el alcance del piloto visual y se decide tras revisión humana. El flujo contextual del [PR #59](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/59) sirve como punto de partida para el trabajo de Studio.

## 5. Forma de continuar

1. **Arranque ya disponible.** Usar R-01, M-01 y las rutas de Kinetic/Chromatic como primera comparación. Las rutas arrancan desde el Studio para comprobar el flujo que verá el cliente.
2. **Primera tanda externa.** Incorporar dos webs y dos vídeos de Juanma. Con enlace o archivo, nombre del proyecto y una línea sobre el efecto o recorrido que interesa basta para iniciar la revisión.
3. **Primera decisión de ejecución.** Presentar un caso seleccionado con antes/después previsto, qué se reutiliza, alcance en código, evidencia y pruebas. Tras esa decisión, pasar a la Preview del piloto.

**Responsabilidades propuestas:** Juanma aporta referencias y valida criterio creativo y resultado visual. La auditoría y el contrato se mantienen en el repositorio. Claude Code o Codex ejecutan el corte aprobado, con un responsable por los archivos que comparten los motores.
