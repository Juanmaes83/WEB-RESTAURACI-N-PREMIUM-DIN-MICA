# Design DNA — contratos, plantillas y QA
**Estado:** especificación propuesta; no son archivos runtime ni tokens aprobados del producto.
**Regla:** generar el mínimo de artefactos que preserve trazabilidad; evitar documentación duplicada y actualizar el contrato junto al código. Los nombres siguientes son salidas futuras, no afirmaciones de existencia.

| Artefacto | Contenido |
|---|---|
| DESIGN.md | propósito, identidad original, principios, composición, prioridad, tipografía, color, reglas, excepciones |
| REFERENCE-AUDIT.json | medidas y evidencia estructurada por contexto |
| tokens.css | valores primitivos, semánticos y de componentes; fuente ejecutable |
| motion-tokens.css | duraciones, easing y parámetros transversales |
| MOTION.md | secuencias, triggers, timeline, estados, fallback |
| RESPONSIVE.md | matriz de viewports, reglas fluidas, touch, layout |
| COMPONENTS.md | inventario, API, variantes, estados, a11y |
| ACCESSIBILITY.md | keyboard, focus, contrast, reduced motion y pruebas |
| QA-VISUAL.md | baseline, metodología, resultados y desviaciones |
| PROVENANCE.md | commits, fuentes, licencias, activos, exclusiones |

## REFERENCE-AUDIT.json: ejemplo de registro (datos ilustrativos, no medición)
```json
{
  "schemaVersion": 1,
  "source": {"url": null, "commit": null, "date": null, "rights": "UNVERIFIED"},
  "environment": {"browser": null, "viewport": {"width": 1440, "height": 900}, "dpr": null},
  "observations": [
    {"selector": "[data-example-cta]", "state": "default", "property": "border-radius",
     "value": null, "unit": null, "method": "getComputedStyle",
     "certainty": "NOT_OBSERVED", "evidence": null}
  ],
  "decisions": [],
  "redactions": []
}
```
Valores de certeza: MEASURED, INFERRED, NOT_OBSERVED. Aportar evidencia y separar observación de adopción. No persistir HTML íntegro de terceros, tokens de sesión, cookies, datos privados ni URLs con credenciales.

## Ejemplo original de tokens (propuesta creativa, NO aplicar automáticamente)
```css
:root {
  --rubik-palette-obsidian: #15130F;
  --rubik-palette-pearl: #F3EEE5;
  --rubik-palette-champagne: #B89B68;
  --rubik-palette-olive: #6C7058;
  --rubik-surface: var(--rubik-palette-obsidian);
  --rubik-text: var(--rubik-palette-pearl);
  --rubik-accent: var(--rubik-palette-champagne);
  --rubik-space-sm: 8px;
  --rubik-space-md: 16px;
  --rubik-space-lg: 32px;
  --rubik-space-xl: 64px;
  --rubik-radius-button: 8px;
  --rubik-radius-card: 16px;
  --rubik-display-size: clamp(42px, 7vw, 112px);
  --rubik-motion-fast: 150ms;
  --rubik-motion-enter: 600ms;
  --rubik-motion-cinematic: 1000ms;
  --rubik-ease-enter: cubic-bezier(.22, 1, .36, 1);
  --rubik-ease-cinematic: cubic-bezier(.45, 0, .15, 1);
}
```
Paleta creativa complementaria sugerida: terracota #8B352E, arena #D8C6AD, cacao #302B24, marfil #FFFFFF. No afirmar contraste aprobado sin medición. Cada restaurante tendrá marca propia; valores deben superar contraste y fallback. Preferir nombres semánticos, jerarquía, tema scoped y compatibilidad con CSS existente. No meter decisiones de UI Studio en el estado del restaurante sin necesidad. CSS motion reducido por componente, preservando funcionalidad y eventos de cierre.

## Plantilla de Motion Spec
ID/propósito, runtime/preset/section existente, trigger, secuencia, duración, delays, easing, keyframes/scroll mapping, control/input, state transitions, cancel/interrupt, reduced-motion, touch/keyboard, offscreen pause, teardown, media fallback, coste runtime, dependencia y criterios de aceptación. Distinguir loops decorativos de interacción crítica y evitar animaciones que retenían el scroll o escondan contenido.

## Propuesta de acceptance matrix
| Gate | Evidencia mínima |
|---|---|
| Funcional | Recorridos activación/personalización/preview/cierre/reload/estado idéntico; ningún control muerto |
| Identidad propia | Baseline y diseño original, fuentes/medios licenciados, copy real |
| Visual | Desktop/tablet/mobile, primera pintura y después de animar, screenshots y revisión humana; diff contra baseline propio |
| Responsive | 320/390/768/1024/1440, paisaje relevante, sin overflow ni CTA inaccesible; 44px objetivo táctil |
| A11y | Flujo teclado completo, focus visible, contraste WCAG AA aplicable (4.5:1 texto normal, 3:1 grande), reduced-motion; no depender sólo de hover |
| Media | Poster/fallback, decode en navegador real, carga diferida y estable, sin dependencia no auditada |
| Performance | Baseline frío y caliente, LCP/CLS/INP cuando medible, runtime/frame/memory/red con dispositivo y condiciones registradas; umbrales del proyecto no empeoran; si no medido marcar NOT_MEASURED |
| Lifecycle | OFF real, sin DOM/observers/requests innecesarios, un solo montaje, teardown, reentrada, recuperación de foco |
| Cross-browser | Chromium, Firefox, WebKit, móvil físico cuando proceda; no presentar emulación como teléfono real |
| Arquitectura | Sin store/media/schema duplicado, sin regresión SEO/GEO, tests existentes verdes |
| Presentación comercial | Carta, reserva/contacto y datos reales accesibles sin motion, no inventar métricas |
| Entrega | PR draft, Preview si se implementa, evidencia before/after, alcance exacto, riesgos y GO/HOLD |

Definir tolerancia por caso antes de probar; no ocultar errores de request salvo excepciones justificadas; no puntuar un screenshot como prueba funcional. Diferenciar PASS, FAIL, BLOCKED, NOT_RUN y NOT_APPLICABLE. Juzgar estética con la rúbrica MotionSites adaptada a la marca; meta 8/10 y mínimo 7 por criterio como umbral orientativo, no como certificación.
