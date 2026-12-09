# RUBIK DESIGN DNA — protocolo de diseño y motion · v0.1
**Fecha:** 2026-12-09 · **Estado:** propuesta documentada para revisión; NO implementado.
**Piloto:** Restaurant Experience Engine + Restaurant Studio.
**Baseline consultado:** main@388e48a98e881aff4adf26f16a0679dc3e1f11f5.

## 1. Objetivo y decisión
Convertir referencias visuales en decisiones medidas, un lenguaje propio, contratos ejecutables y entregas verificables. No copiar interfaces de terceros ni depender de una captura como única fuente. El valor es la consistencia acumulativa entre pantallas, productos y agentes, no la réplica de una landing.

- Chrome DevTools MCP = observación, medición y diagnóstico.
- MotionSites Web Builder = biblioteca de técnicas y dirección artística.
- SCULPT = selección, procedencia, aislamiento, adaptación, pruebas y aceptación.
- Design DNA = sistema original del producto y evidencia reutilizable.
- Playwright/QA = verificación funcional, visual y de rendimiento; la aceptación humana sigue siendo obligatoria.

Documentos asociados:
- [Auditoría MotionSites](RUBIK-DESIGN-DNA-MOTIONSITES-AUDIT.md)
- [Investigación de scroll, capas y secuencias](RUBIK-DESIGN-DNA-SCROLL-MOTION-RESEARCH.md)
- [Contratos y plantillas](RUBIK-DESIGN-DNA-CONTRACTS.md)
- [Plan piloto y handoff](RUBIK-DESIGN-DNA-PILOT.md)

## 2. Alineación de producto (no negociable)
Prevalecen [roadmap canónico](ROADMAP-RESTAURANT-EXPERIENCE-ENGINE.md), [platform contract](PLATFORM-ONE-STUDIO-CROSS-DEVICE.md), [Project Model](PROJECT-MODEL-FINAL-SCHEMA.md) y [Next Execution](ROADMAP-EXECUTION-NEXT.md).
Un producto, repositorio, Studio, Project State, Media Library, preview y publicación; múltiples restaurantes, continuidad PC A → PC B. Studio V1 desktop/laptop-first, web pública responsive; Mobile Studio completo permanece post-V1. La documentación de septiembre contiene estados históricos: verificar HEAD, PR y runtime antes de afirmar el estado actual.
No alterar roadmap, schema v5, SEO/GEO, reservas, datos, persistencia, permisos, contratos runtime ni motores aprobados por una auditoría estética. No introducir Tailwind/shadcn, framework, dependencias, segundo store, nuevo uploader, CMS o Studio sin justificación y aprobación. La fase Platform Layer sigue siendo la siguiente según la documentación consultada; Design DNA no la sustituye ni bloquea.

## 3. Flujo operativo
| Etapa | Acción | Salida / gate |
|---|---|---|
| SOURCE | Elegir referencia y propósito; registrar URL, autor, fecha, acceso y permisos; congelar commit cuando aplique | Inventario y provenance |
| INSPECT | Inspectar DOM/CSS, layout, fuentes efectivas, estados, viewport, media y motion | Evidencias estructuradas, capturas y vídeo cuando proceda |
| CLASSIFY | Contrastar con capacidades existentes y separar dato medido de interpretación | Matriz reutilizar / mejorar / añadir / descartar / HOLD |
| SCULPT | Seleccionar principios y código permitido; diseñar identidad original; aislar cambios | Spec y decisión GO/HOLD |
| NORMALIZE | Convertir decisiones en tokens semánticos, componentes, motion y responsive | Contratos versionados |
| IMPLEMENT | Adaptar en la arquitectura existente, rama aislada; una capacidad por corte | Preview propia, sin dependencia operativa del LAB |
| VERIFY | Funcional, cross-browser, visual, performance, accesibilidad y regresiones | Evidencias before/after y desviaciones |
| APPROVE | Revisión humana y decisión explícita | PR auditable; no merge ni despliegue productivo automático |

## 4. Inspección técnica
Capturar primero baseline propio y referencia autorizada. Identificar selectores estables y elementos representativos (hero, H1/H2, body, CTA, botones, tarjetas, navegación, formularios, media, fondos). Examinar:
- CSS original accesible: custom properties, cascade, reglas de media/container queries, clamp(), unidades relativas y var(); no inferir regla de un valor puntual.
- getComputedStyle: valores resueltos, color (RGB/RGBA/otros espacios; normalizar a hex sólo si es representable sin pérdida), font-family/weight/style/size, line-height, tracking, padding/margin/gap, border/radius/shadow, background, opacity, transforms. Inspeccionar ::before/::after cuando existan.
- Fuentes efectivamente renderizadas, disponibilidad/licencia de fuentes y fallback; font-family declarado no garantiza la fuente real.
- getBoundingClientRect: posición, dimensiones, composición, grid/flex, alineación, stacking y overflow.
- Estados default, hover, focus-visible, active, selected, disabled, loading, error, empty; keyboard/touch y estados reales alcanzables. No inventar estados inexistentes.
- Viewports propuestos 320, 390, 768, 1024, 1440 px; paisaje y portrait cuando relevantes. Anotar DPR, browser/version, zoom, fuentes cargadas, scroll, timestamp y contenido. Verificar reglas fluidas mediante varias anchuras.
- Evidence por elemento: selector, viewport, estado, propiedad, valor, método, fuente y confidence MEASURED / INFERRED / NOT_OBSERVED. Redactar secretos, cookies, tokens, datos privados y parámetros sensibles.

### Motion forensics
CSS puede revelar transition-property/duration/delay/timing-function y animation-*; getAnimations recupera animaciones CSS/WAAPI accesibles. Ni una captura ni un instante CSS reconstruyen una coreografía completa.
Registrar triggers (load, hover, click, scroll, pointer), temporalidad, easing, keyframes, transform origin, dirección, iteraciones, reversibilidad, cancelación, secuencia, puntos de activación, scroll progress y fallback. Medir series con DevTools Performance/filmstrip, capturas a 0/25/50/75/100% según el caso, y grabaciones. GSAP, rAF, canvas, vídeo, WebGL y shaders pueden necesitar análisis específico; marcar lo no observable, no atribuir implementaciones por aspecto.
Una interacción protagonista por experiencia, apoyos discretos; evitar motion competitivo. Reduced-motion debe preservar contenido, navegación y CTA, no sólo acelerar animaciones. Sin scroll trap, hover obligatorio o animaciones permanentes fuera de viewport; cleanup de observers, listeners, timers, rAF y buffers al salir/desactivar.

## 5. Gobierno de diseño
Separar evidencia original de decisiones propias. Los tokens definitivos se agrupan en primitives (paleta/escala), semantic (surface/text/accent/feedback) y component (botón, tarjeta, panel). Los componentes consumen semánticos, no valores copiados dispersos. La capa de marca por restaurante sólo sobrescribe valores permitidos mediante el contrato vigente; no cambia el ADN del Studio ni crea configuración paralela. UI Studio y web pública pueden tener temas distintos con reglas compartidas.
Una sola fuente ejecutable por token; CSS variables en stack nativo primero. Si existiera una fuente JSON canónica, generar CSS y validar drift en CI; evitar duplicidad manual. Cambios globales requieren impacto, versión, migración si aplica, baseline, review y rollback. Excepciones documentadas con motivo y propietario, no parches anónimos. Los agentes consultan el contrato antes de inventar colores, botones o motion.
Beneficio esperado: menos repetición de contexto y retrabajo; NO existe medición de ahorro de tokens todavía.

## 6. QA
Capturas de referencia sólo con derechos y para análisis; comparaciones pixel/diff exacto únicamente contra baselines propios o diseños autorizados. Para terceros, comparar principios y calidad, no perseguir indistinguibilidad. Normalizar viewport, contenido, fuentes, estado y momento de captura; tolerancias justificadas, máscaras limitadas y evidencia de zonas dinámicas.
No aceptar errores de consola/red no explicados, assets rotos, overflow, CTA oculto, ilegibilidad, regresión funcional o motion inaccesible. Probar desktop y web pública mobile/tablet, teclado, Safari/WebKit, Firefox y Chromium, más móvil real cuando sea necesario. Mantener gates existentes, comparar métricas con baseline y no inventar resultados. Ver [contratos](RUBIK-DESIGN-DNA-CONTRACTS.md).
## 7. Fuentes
- https://github.com/ChromeDevTools/chrome-devtools-mcp
- https://developer.mozilla.org/en-US/docs/Web/API/Window/getComputedStyle
- https://developer.mozilla.org/en-US/docs/Web/API/Element/getAnimations
- https://github.com/Motionsites-AI/claude-skill
- https://motionsites.ai/edit
El enlace abreviado aportado (https://t.co/TcS1sg2DMu) no pudo resolverse en la investigación; no se atribuyen hechos a su contenido.
