# MotionSites — auditoría de referencia y transferencia SCULPT
**Fecha:** 2026-12-09 · **Estado:** investigación completada; integración NO realizada.
**Fuente:** https://github.com/Motionsites-AI/claude-skill
**Árbol donor observado:** a57e6d245ec4982fd804db5ac38711569bdfd094 (SHA de árbol, NO commit; congelar commit exacto antes de transferir).

## Evidencia
Se leyó README, SKILL.md, LICENSE, examples/INDEX.md, references/techniques/INDEX.md, references/review.md y scripts/shoot.py; se enumeró el árbol. No se ejecutó código del donante. El snapshot consultado declara 58 recetas en siete archivos, 16 referencias gratuitas y 76 vídeos de hero en README. Algunos índices antiguos publicitaban cantidades distintas: usar snapshot, no cifras promocionales.
Base: plugins/motionsites-web-builder/skills/motionsites-web-builder/
| Archivo | Valor |
|---|---|
| references/techniques/video-and-media.md | loops, scrims, framing, scroll-scrub, vídeo |
| references/techniques/scroll.md | escenas sticky, parallax, storytelling |
| references/techniques/3d-and-webgl.md | Three.js/GLB y shaders |
| references/techniques/depth-and-interaction.md | depth carousel, pointer parallax, spotlight |
| references/techniques/surfaces-and-buttons.md | glass, botones, contraste, texturas |
| references/techniques/type-and-text-motion.md | entradas, tipografía editorial, reveal |
| references/techniques/layout-and-ui.md | composición, navegación, touch, scroll-snap |
| references/craft.md / spec-template.md | dirección artística, especificaciones |
| references/review.md / scripts/shoot.py | 10 criterios visuales y automatización básica |

Enlace: https://github.com/Motionsites-AI/claude-skill/tree/main/plugins/motionsites-web-builder/skills/motionsites-web-builder/references/techniques

### Método relevante
Brief claro, referencia seleccionada, medios propios primero, adaptación de copy/palette/type, un gesto memorable, construcción sobre stack existente y ciclo captura→corrección. Rúbrica: primera impresión, firma visual, tipografía, composición, color/luz, media, motion, mobile, copy y polish. El donante pide media 8/10 sin notas inferiores a 7; es evaluación estética subjetiva, nunca sustituye gates técnicos.
El script shoot.py genera 1440×900, 390×844, primer frame desktop y reporte de consola, requests, overflow, imágenes, vídeos y fuentes. Detecta algunos fallos, pero no acredita Safari/Firefox/iPhone real, interacción funcional, scroll completo, teclado, métricas CWV, leak/cleanup ni disponibilidad de codec en todos los dispositivos. Su fallback a Chromium sin H.264 puede no reproducir vídeos; no aceptar false PASS. Revisar también el filtrado ERR_ABORTED y el límite de diez errores antes de adoptar. No sustituir suites propias.

## Editor revisado en vivo
https://motionsites.ai/edit — UI observada: panel lateral de diseño, marca, variantes, paleta/color libre, imágenes, tipos; preview independiente desktop/phone, estado LIVE/SYNC y Export Site. Se seleccionó Smoothie Slider y se verificó visualmente el cambio de vista móvil. Se observaron tres diseños seleccionables (Protein Bars, Smoothie Slider, Outfit Carousel) de 23 entradas; el resto estaba marcado Coming Soon. No se probó exportación ni persistencia, autenticación, permisos, proyectos, sincronización multiordenador ni código exportado. No confundir los 23 diseños anunciados con disponibilidad efectiva ni el catálogo comercial con la demo. 
Valor UX: feedback inmediato, edición contextual, selectores visuales, previews de producto y acción de salida clara. No copiar interfaz ni introducir un Studio alternativo.
MCP catálogo (https://www.motionsites.ai/mcp) y Studio comercial son productos distintos de la skill local; planes y disponibilidad sujetos a cambios. HOLD contratación hasta piloto gratuito y necesidad demostrada.

## Contraste con nuestro catálogo
Fuente: [roadmap](ROADMAP-RESTAURANT-EXPERIENCE-ENGINE.md) del 21/09/2026. Documenta 18 elementos Motion: 13 presets, 1 Page Motion (Scroll Traveler), 4 Experiences. Anatomy, Memories y Beverages son adicionales, no inflar el contador.
| Familia donor | Capacidad propia documentada | Decisión preliminar |
|---|---|---|
| Carrusel depth/variantes | Cinematic Depth Carousel, Orbital Food Slider, Half Orbit, Kinetic Product Selector | REUSE/REFINE; no nuevo motor por defecto |
| Color y transición producto | Chromatic Ingredient Wipe, Kinetic | REUSE/REFINE |
| Scroll y staged storytelling | Scroll Traveler, Editorial Flow, Precomposed Anchor Scenes, Dish Stage | REFINE |
| Ingredientes, profundidad y objeto | Anatomy Theater, Pizza Slice Orbit, Circular Dish Rotator | REUSE/REFINE; GLB real sólo si aporta |
| Vídeo hero y loops | Cinematic Product Rail, media y Memories | AUDIT: verificar gaps de continuidad, framing y codecs |
| Navegación, glass, tipografía | UI Studio/web existente | AUDIT: tokens propios y diferencias de tema |
| Microinteracciones | Studio companions y controles productivos | AUDIT: foco, touch, feedback y coherencia |
| Preview contextual | Real Studio Mobile Preview C1, Deep Studio Companions | REUSE/REFINE, no segundo editor |

Los 18 son capacidades de producto y las 58 recetas son técnicas de ingeniería; comparación 1:1 de cantidades no válida. Clasificación preliminar basada en docs, no prueba runtime; la matriz exhaustiva 58 × capacidades existentes queda pendiente del piloto.
Familias creativas propuestas, no nuevas funcionalidades aprobadas: Cinematic Hero, Ingredient Story, Sweet Collection, Beverage Motion, Product Journey e Immersive Atmosphere. Reusar engines para restaurante de autor, hamburguesería, postres, bebidas, pizzería y ambiente de sala. Usar material propio/licenciado. IA visual no debe inventar ingredientes, alérgenos, precios, premios ni atributos de un negocio.

## Licencias y decisión
LICENSE: código, scripts, instrucciones y referencias (excepto examples/media) MIT, conservar avisos. Ejemplos y medios © MotionSites, autorizados para construir webs con la skill, incluso para clientes, pero no para redistribuir como colecciones de prompts o media. Verificar condiciones concretas vigentes, activos enlazados, dependencias y derechos de terceros antes de usar; no se asume CC0 ni licencia MIT para todo el repo. Términos: https://www.motionsites.ai/terms. Nada de scraping masivo, acceso no autorizado, replicar catálogo o identidad del proveedor, ni importar recursos externos sin provenance.
GO investigación y recuperación selectiva MIT previa auditoría; GO dirección artística y QA mejorado; HOLD ejemplos/medios y MCP de pago; NO-GO sustitución del Studio, integración masiva de recetas, copiar interfaces, rediseño global o uso de assets sin autorización.

## Instalación candidata (NO ejecutada)
En Claude Code, documentación del donante:
```
/plugin marketplace add Motionsites-AI/claude-skill
/plugin install motionsites-web-builder@motionsites
```
Alternativa de URL HTTPS y manual en README; auditar versión, manifiesto/plugin, herramientas, permisos y contenido antes; usar perfil aislado y no conceder acceso a secretos/datos de clientes. Verificar versión disponible antes de instalar. No se requiere suscripción para evaluar la skill gratuita.
