# Restaurant Premium — plan piloto Design DNA y handoff
**Fecha:** 2026-12-09. **Estado:** backlog propuesto; no autoriza implementación ni altera el roadmap.
Ver [protocolo](RUBIK-DESIGN-DNA.md), [auditoría](RUBIK-DESIGN-DNA-MOTIONSITES-AUDIT.md) y [contratos](RUBIK-DESIGN-DNA-CONTRACTS.md).

## Decisión
El interés alto de MotionSites y Chrome DevTools es una valoración estratégica, no evidencia de mejora comercial o rendimiento. Piloto aislado de bajo riesgo antes de ampliar a Fashion Premium, Inmobiliaria Premium, Escaparates Pro, Floorplan 3D/PERLA, Portafolios o Immersphere. No iniciar múltiples forks ni rediseñar todos. 
El objetivo del piloto es demostrar que un contrato medido permite implementar una experiencia propia coherente en varios productos/variantes dentro del mismo Studio, con menor duplicidad y sin regresión. Escalar sólo tras evidencia y aceptación.

## Secuencia de cortes
| Corte | Alcance | Entregable / gate |
|---|---|---|
| DNA-0 | Preflight actual: HEAD, AGENTS, roadmap, PR en vuelo, inventory, stack, permisos | Baseline congelado, NO writes productivos |
| DNA-1 | Cruzar las 58 recetas indexadas con 18 elementos Motion + experiencias de sección; leer recetas candidatas completas | Matriz de 58 filas: fuente, coste, licencia, existente, pruebas, REUSE/REFINE/NEW/HOLD/REJECT |
| DNA-2 | Inspeccionar runtime propio y una referencia autorizada; tokens/motion/UX | DESIGN.md + evidencia JSON + contratos; no token aplicado globalmente |
| DNA-3 | Proponer un piloto sobre un motor existente, por ejemplo Kinetic o Chromatic; elegir tras DNA-1, no dar por hecho gap | Spec, archivos, compatibilidad, riesgos, estimación basada en inventario; aprobación explícita |
| DNA-4 | Implementación en rama aislada, assets propios, componente en Studio existente | Preview con 2 perfiles de restaurante o variantes; configuración común, rollback y OFF |
| DNA-5 | QA según contrato, comparativa before/after y revisión humana | Informe con desviaciones, CI, GO/HOLD y eventual PR para merge autorizado |
| DNA-6 | Sólo tras gate de piloto: documentar estándar de transferencia a otros productos | Plantilla transversal; ningún cambio en otros repos sin encargo específico |

El resultado de DNA-1 debe cubrir las 58 entradas, sin afirmar soporte hasta verificar runtime. Para cada entrada comparar intención comercial, técnica, equivalente exacto/parcial, path y prueba interna, licencia/provenance, coste CPU/GPU/móvil, solapamiento, riesgo, decisión y motivo. Para tecnologías nuevas justificar valor frente a reutilizar. NO contabilizar una CSS receta como un motor.

## Herramienta de inspección (NO instalada)
Fuente oficial: https://github.com/ChromeDevTools/chrome-devtools-mcp
```
/plugin marketplace add ChromeDevTools/chrome-devtools-mcp
/plugin install chrome-devtools-mcp@chrome-devtools-plugins
```
Confirmar requisitos y versión en documentación actual; usar instancia de Chrome aislada, perfil de pruebas, no reutilizar sesiones privadas con datos de clientes ni abrir secretos. Auditoría de sólo lectura de URLs autorizadas. Inspectar estados y viewport sin publicar ni enviar información al proveedor. No ejecutar código externo sin revisión. MotionSites: ver auditoría. El MCP no es requisito runtime del producto ni del usuario final.

## Prompt para Claude Code / Codex (copia y adapta a fase expresamente autorizada)
Actúa como Creative Developer y auditor de Design Systems, Motion, UX/UI, accesibilidad y rendimiento. Repositorio: Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA. Lee AGENTS.md donde exista, README, ROADMAP-RESTAURANT-EXPERIENCE-ENGINE, ROADMAP-EXECUTION-NEXT, PLATFORM-ONE-STUDIO-CROSS-DEVICE, PROJECT-MODEL-FINAL-SCHEMA y los cuatro documentos RUBIK-DESIGN-DNA. Verifica HEAD, estado y PR activos; no supongas que los estados históricos son actuales.

Aplica RUBIK DESIGN DNA + SCULPT. En fase de auditoría, trabaja de sólo lectura sobre producto; inspecciona el sitio de referencia autorizado con Chrome DevTools MCP y contrasta reglas accesibles, estilos calculados, geometría, fuentes renderizadas, pseudo-elementos, estados y responsive. Extrae observaciones con certeza y provenance; no inventes medidas. Inspecciona motion (CSS/WAAPI, scroll, vídeo, canvas, WebGL), timings, easing y fallback. Contrasta la biblioteca donor contra nuestro runtime antes de proponer un nuevo motor. Registra licencias e identifica qué no pudo medirse. No copies diseño/branding propietario ni recursos sin permiso; crea identidad original a partir de principios permitidos.

Genera contrato visual, tokens semánticos, motion, responsive, componentes, accesibilidad, QA y procedencia siguiendo las plantillas. Mantén un solo Studio, Project State, Media Library y pipeline Preview/Publish. No cambies schema v5 ni introduzcas shadcn/Tailwind, librerías o dependencias sin justificar. No alteres prioridades de Platform Layer / V1. Separa valores medidos de decisiones de diseño. Entrega matriz de gaps y propuesta de un único corte con archivos, criterios, estimación y riesgos; espera aprobación de implementación.

Si se autoriza el corte de implementación, crea rama independiente, preserva funcionalidades y motores, reusa seams existentes y activos con licencia. Ejecuta las suites actuales y gates nuevos, registra antes/después, pruebas desktop/mobile/tablet, Chromium/WebKit/Firefox, teclado, reduced-motion, performance y cierre. Publica Preview únicamente de la rama y entrega evidencias y PR draft. No merge ni Production sin autorización expresa. No asumas aprobación por CI verde; exige aceptación humana. En caso de fallo declara FAIL/BLOCKED/NOT_RUN, sin certificar nada que no haya ejecutado.

## Registro de decisiones 2026-12-09
- GO documentar protocolo, investigación y evaluación selectiva; no GO automático a instalar/transferir/desarrollar.
- HOLD piloto de implementación, suscripción, activos de terceros y expansión transversal hasta gate.
- No se ejecutaron scripts de donante, no se instalaron plugins, no se exportó un site ni se probó código MotionSites.
- Los ejemplos de diseño y tokens son ilustrativos, no valores de la referencia ni branding final.
- La revisión visual humana prevalece como gate final; se preservan prioridades y reglas del producto.
