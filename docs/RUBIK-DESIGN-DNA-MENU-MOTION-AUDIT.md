# Auditoría de producto — Carta, Motion y Restaurant Studio

**Fecha:** 2026-12-09. **Base:** `main@388e48a98e881aff4adf26f16a0679dc3e1f11f5`.
**Despliegue comprobado:** https://restaurant-class20-review.vercel.app/ responde HTTP 200 y Vercel identifica el mismo commit Git. Se revisó la captura de Juanma y se leyeron los archivos de la rama principal y rutas HTTP del despliegue. Los ensayos de interacción y rendimiento siguen pendientes. Las referencias a suites indican cobertura escrita.

## Qué está construido

- **Carta pública.** `#signature` es el menú orbital y es el destino de Carta en navegación móvil. El gestor Platos permite añadir, duplicar, ocultar y reordenar. El modelo canónico guarda `menu.dishes` y lo proyecta a `config.dishes` para el runtime. La carta tiene un ID por plato y separa datos, assets, coreografía y ficha.
- **Ficha y recorrido comercial.** Product Detail unifica acceso y campos como ingredientes, origen, técnica, maridaje y alérgenos, según lo que aporta cada fuente. El sitio tiene ES/EN, accesos a Carta, Reservar y Visita y una URL de reservas configurable. El formulario local de LÚMINA es una demo y no envía solicitudes a un restaurante real. La prueba de conversión comercial necesita un destino de prueba autorizado o verificar la URL sin enviar formularios.
- **Biblioteca Motion.** El registro enumera 18 elementos y la gobernanza agrupa un motor activo de producto, una capa transversal opcional y cuatro experiencias que se abren dentro de la aplicación. La ficha y la capa de página tienen contratos propios. Motion Studio también configura movimiento para texto y medios por sección, con Hero, Filosofía, Origen, Atmósfera, Chef y Visita.
- **Edición y preview.** El Studio propietario del proyecto alimenta un iframe de solo lectura con snapshots y viewport efectivo. Hay seis tamaños, incluido Mobile M 390 × 844. Cambiar motion se sincroniza con el runtime del iframe. Determinados cambios de media recargan el frame. El almacenamiento de proyecto revisado usa IndexedDB con fallback localStorage, y el de media tiene su fallback. El roadmap prevé continuidad remota en Platform Layer.

### Inventario exacto

| Grupo | Elementos registrados | Aplicación |
|---|---|---|
| 13 presets de producto / carta | Elegant Orbit, Urban Acrobatics, Editorial Flow, Cinematic Depth Carousel, Precomposed Anchor Scenes, Orbital Food Slider, Pizza Slice Orbit · Premium, Half Orbit Selector, Full Pizza Rotator · Engine, Dish Stage · Engine, Cinematic Product Rail · Engine, Circular Dish Rotator · Radial, Chromatic Ingredient Wipe | Explorar la colección principal con un estilo activo. |
| 1 movimiento transversal | Scroll Traveler | Narrativa vinculada al scroll de la página. Admite convivencia con el motor de producto según la gobernanza. |
| 4 experiencias completas | Circular Dish Rotator, Dish Stage, Cinematic Product Rail, Kinetic Product Selector | Escenarios con su propia narrativa. Se abren en Experience Shell. Las variantes `· Engine` son registros nativos distintos de la experiencia completa. |

Beverages, Anatomy Theater y Memories amplían el relato gastronómico y viven fuera de esas 18 entradas. Location, Social/Reputation y WhatsApp son módulos de negocio separados. El número 18 cuenta entradas, no demuestra intercambiabilidad de datos ni de controles.

## Qué aporta MotionSites al producto existente

| Patrón | Equivalente propio | Diferencia a trabajar |
|---|---|---|
| Smoothie Slider: variante que cambia producto, color y tipografía | Chromatic Ingredient Wipe y Kinetic Product Selector | Chromatic ya sincroniza fondo, producto, título y transición, y en modo platos consume la carta. Kinetic da controles ricos por producto en `modules.kineticProductSelector` con su propia colección dentro del Project State. Priorizar Chromatic para validar la continuidad de carta y ficha. Usar Kinetic también como referencia interna de dirección artística y edición. |
| Protein Bars: pieza protagonista que continúa durante scroll | Scroll Traveler, Anchor Scenes, Dish Stage | Comparar recorrido y coste de recursos con los motores existentes. Primero elegir qué cuenta la escena: origen, elaboración o atmósfera. Probar si basta con recortes 2.5D, foto o vídeo. |
| Outfit Carousel: variaciones visuales de una colección | Cinematic Depth Carousel, Half Orbit, Editorial Flow y Cinematic Product Rail | Aplicar contraste editorial y presentación de colecciones. El motor idóneo depende de densidad de carta, imágenes, dispositivo y acción del visitante. |
| Cambios guiados con panel y vista inmediata | Motion Library, companions, Platos, Marca, Media y Preview real | Llevar la elección de vista, la escena relevante y la confirmación de estado al momento de decidir el movimiento. Mostrar requisitos de medios y cuándo conviene cada opción. |
| Biblioteca de recetas, reglas visuales y revisión | CSS existente, tokens propuestos y pruebas E2E propias | Extraer principios, normalizar consistencia, medir estados y preservar identidad de restaurante. Adoptar sólo técnicas con beneficio claro y procedencia registrada. |

Fuentes: https://motionsites.ai/edit y [auditoría MotionSites](RUBIK-DESIGN-DNA-MOTIONSITES-AUDIT.md). La inspección previa del editor acreditó vistas y selección de diseños, y dejó la exportación pendiente.

## Hallazgos que se pueden convertir en trabajo

1. **Elegir y evaluar una coreografía requiere demasiado contexto técnico.** Las tarjetas declaran nombre, clase/proyecto, texto y acción. La captura muestra tarjetas de texto y filtros funcionales, con poco apoyo visual para decidir qué le conviene a un restaurante. Propuesta: muestras ligeras de estilos propios, activas sólo bajo interacción, nombre y beneficio en lenguaje gastronómico, estado En uso claro y detalles de clase relegados. Empezar por tres tarjetas representativas: Elegant Orbit, Editorial Flow y Chromatic. Cualquier miniatura se captura de nuestra propia carta y se etiqueta con el preset real.
2. **El viewport real ya existe, pero la selección está lejos de la decisión.** El selector `#preview-mode` se instala en Proyecto. La cabecera del visor enseña tamaño y Recargar frame, y el acceso de Platos «Ver menú orbital» cierra el Studio y desplaza la página principal. Propuesta: hacer accesible el selector actual desde el visor y añadir «Ver carta en preview» sobre la escena `#signature`, preservando el panel, el foco y el tamaño elegido. Mantener el acceso a la página pública como recorrido independiente. Usar la API y el estado de selección existentes.
3. **La captura señala dos zonas para reproducir.** En Mobile M la cabecera cruza visualmente parte del título y el dock inferior queda muy cerca de las flechas de la carta. El panel del Studio muestra una barra horizontal inferior. Son observaciones de una sola captura y posición de scroll. Medir título y flechas en reposo, al llegar por el enlace Carta, al cambiar de plato y al cerrar su ficha, con vertical y paisaje. Confirmar si el overflow es del panel o de un hijo antes de tocar CSS. La página ya tiene scroll-padding y safe areas en `styles-mobile-first.css`, y la suite de preview comprueba overflow del iframe, que es una comprobación distinta.
4. **Media y continuidad merecen su propio criterio.** El preview sincroniza cambios de configuración por snapshot, y ante variaciones de firma de media recarga el frame. Medir si una sustitución de imagen pierde ancla, plato, foco o contexto respecto a un cambio de copy. Si se reproduce pérdida, priorizar restaurar contexto sobre el mecanismo existente. Si ambos flujos ya mantienen el contexto, registrar evidencia y pasar a otro gap.
5. **Más consistencia entre motores produce más valor que añadir uno nuevo ahora.** Verificar que cambiar de motor conserva datos del plato y acceso a ficha. Los modos con catálogo propio se prueban como experiencias o fuentes específicas. En carta pública, medir que la animación no cambie el dato, no bloquee scroll vertical y no invada botones. Mantener acceso a carta, condiciones de alérgenos y reserva en ambos idiomas.

## Orden de ejecución propuesto

| Corte | Alcance | Resultado verificable |
|---|---|---|
| P0. Medición base | Elegant Orbit, Editorial Flow y Chromatic en LÚMINA. Vista pública y Studio en 390 × 844, 844 × 390 y 1440 × 900. Activar desde Motion, ir a Carta, cambiar de plato, abrir/cerrar ficha y alcanzar reserva. Añadir 360 px al revisar reflow. | Baseline visual con posición de scroll, tamaño real, geometría de header/dock/controles, foco, overflow de panel y frame, y estado del plato. Capturas antes/después en condiciones comparables. |
| P1. Afinar Studio y preview | Una ruta. Desde Motion comparar tres estilos con muestras propias, activar uno y verlo en el iframe en la zona de carta. Selector de viewport accesible y estado activo sincronizado. | Preview de rama donde se pueda demostrar el flujo con Elegant como control y Chromatic como caso rico, usando el mismo menú. La ficha, el cierre y la navegación comercial se preservan. |
| P2. Acabado público y dirección artística | Resolver colisiones reproducibles en móvil. Adaptar encuadre, paleta, tipo y tiempos en el caso seleccionado con un segundo perfil claramente diferenciado. Usa la carta y los medios de cada proyecto. | Dos direcciones creativas con la misma implementación, ficha legible y movimiento reducido. Tiempos y carga comparados contra baseline en un móvil real antes de aceptar. |
| P3. Ampliar el sistema | Llevar sólo controles y reglas validados al catálogo, a Scroll Traveler o a las experiencias completas donde el caso lo justifique. Cruzar referencias nuevas al entrar y actualizar el inventario de recetas. | Matriz de técnica, motor, requisitos, procedencia, riesgo y criterio de adopción. Cada incorporación demuestra uso comercial y ajuste con el contrato de producto. |

**Primer piloto propuesto:** LÚMINA y un segundo fixture con otra marca y carta. Elegir un motor → ver la carta en el mismo visor → cambiar de plato → comprobar la ficha, los datos disponibles y el acceso a reserva → volver al panel conservando contexto. Definir los cambios exactos y el presupuesto de peso y rendimiento tras el baseline. El alcance se limita a este recorrido antes de extenderse al catálogo.

**Criterios del primer corte:** sin solapamiento entre controles críticos y navegación fija en tap/teclado, scroll vertical libre, ningún tap en flechas abre la ficha por error, ficha y cierre restauran foco, estado activo coherente en Studio y preview, reducido conserva el flujo, ningún dato o asset de un proyecto aparece en el otro. Revisar ES/EN, imagen ausente y plato oculto. Una captura bonita sola no acredita ninguno de estos criterios.

## Referencias de implementación

- `index.html:25–49` y `app-v4.js:234,247–263` para carta, gestor, acción de preview y reserva.
- `project-model.js:107,153,177` para modelo de carta y proyección.
- `class19-motion-library.js:47–106,188–211` y `class24-motion-governance.js:56–70` para catálogo y clasificación.
- `studio-real-preview.js:13–20,178–198,215–265` para selector de tamaño, snapshots y recarga por media.
- `class25-chromatic-ingredient-wipe.js:81–106` y `kinetic-product-source.js` para fuentes de producto.
- `styles-mobile-first.css:1–67` y `class21-unified-product-detail.js` para chrome móvil y ficha común.
- Suites existentes `class19-motion-library-e2e`, `studio-real-preview-e2e`, `class25-chromatic-ingredient-wipe-e2e`, `class21-unified-product-detail-e2e`, `project12-kinetic-studio-e2e`, `mobile-first-product-gate` y `hardening-c-performance`. Consultadas como base de QA. La ejecución corresponde al corte de medición.

La secuencia de integración comercial sigue el [roadmap canónico](ROADMAP-RESTAURANT-EXPERIENCE-ENGINE.md). Este documento complementa el [roadmap de implementación visual](RUBIK-DESIGN-DNA-IMPLEMENTATION-ROADMAP.md).
