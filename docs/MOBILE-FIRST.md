# MOBILE FIRST — Restaurant Product Foundation

**Estado canónico:** 18 septiembre 2026  
**Production baseline:** `main@9a42c66359ea480d148ba5b3b04969a09153732a`  
**Producción:** `https://restaurant-class20-review.vercel.app`

Este documento reemplaza el estado intermedio de C1 que quedó obsoleto después de su aprobación y merge.

---

## 0. ESTADO ACTUAL

### Checkpoint A — Public Mobile Foundation

**APPROVED + MERGED — PR #40.**

Demostrado y aprobado:

- scroll vertical nativo sobre superficies Motion;
- drag horizontal sólo tras intención clara;
- navegación de tareas pública en móvil;
- Product Detail y reserva utilizables;
- safe areas, targets y legibilidad;
- Chromium/WebKit + regresiones desktop;
- revisión humana en teléfono físico: PASS.

### C1 — Real Studio Mobile Preview

**APPROVED + MERGED — PR #42.**

C1 ya no está en human review. El defecto histórico `C1-HR-01` de la imagen de Circular Dish Rotator se corrigió, se revisó de nuevo y quedó **CERRADO antes del merge**.

C1 entrega:

- preview real en iframe same-origin;
- presets 360×800, 390×844, 430×932, 844×390, 768×1024 y 1440×900;
- media queries/viewport units evaluados dentro del frame real;
- Project State parent → preview sin segundo owner durable;
- preview read-only respecto a persistencia;
- Motion real sincronizado mediante el contrato canónico;
- Text Motion y Media Motion sincronizados;
- Product Detail / Reservation / Modules dentro del preview;
- Circular Dish Rotator con sus assets runtime empaquetados correctamente.

No queda blocker C1 abierto.

### Trabajo móvil todavía pendiente

**Hardening C — Mobile + Performance:** activo en PR #55; absorbe el trabajo estructural de C2 que no debe esperar. **C2 adicional** queda condicionado a métricas posteriores.  
**C3 — Mobile Studio Authoring:** diferido/post-V1 salvo decisión comercial explícita.  
**Rubik Mobile First Migration System:** pendiente de extracción después de estabilizar C2.

---

## 1. DECISIONES DE ARQUITECTURA QUE SIGUEN VIGENTES

- El sitio público debe ser realmente mobile-first/responsive en interacción y acceso a tareas.
- El Studio sigue siendo desktop/laptop-first para V1.
- Preview móvil real ≠ Studio móvil completo.
- Project State tiene un único owner; el iframe de preview no crea otro.
- Vertical gesture pertenece al navegador; horizontal Motion requiere intención.
- No introducir stores, routers o motores paralelos para resolver responsive.
- Reduced motion, cancelación y lifecycle forman parte del contrato.
- Un defecto visible detectado por humano prevalece sobre un gate automático; ese principio se mantiene aunque C1 ya esté cerrado.

---

## 2. CHECKPOINT A — CONTRATO CONSOLIDADO

El baseline móvil público preserva la identidad editorial y corrige el contrato de interacción:

- acciones de Carta / Reservar / Visita o Location accesibles en viewport móvil;
- controles públicos con target suficiente;
- copy funcional legible;
- overlays y sheets con scroll usable;
- WhatsApp respeta safe-area y capas;
- Orbital/Half Orbit/Anchor diferencian scroll vertical de drag horizontal;
- multi-touch/cancel no debe comprometer una selección;
- Product Detail usa una superficie de scroll clara;
- desktop conserva su composición aprobada.

---

## 3. C1 — CONTRATO CONSOLIDADO

El Studio puede previsualizar la aplicación pública real a viewports verdaderos sin duplicar producto.

```text
STUDIO / PROJECT STATE
        ↓ snapshot/message
READ-ONLY PREVIEW IFRAME
        ↓
PUBLIC RUNTIMES REALES
```

Gates que deben seguir protegidos en regresión:

1. `innerWidth` del frame coincide con el preset;
2. mobile/desktop navigation cambia por media query real;
3. Project State cambia sin reload manual;
4. Motion cambia el runtime real, no sólo el selector;
5. Text Motion / Media Motion se propagan;
6. Product Detail / Reservation funcionan dentro del frame;
7. experiencias cargan media productiva sin rutas `source/` rotas;
8. no aparece segundo owner durable de estado/persistencia;
9. no hay horizontal overflow en viewports estándar.

---

## 4. HARDENING C / C2 — PERFORMANCE / PROGRESSIVE LOADING

**ESTADO: HARDENING C ACTIVO · PR #55. C2 adicional sólo si queda necesidad medida después de Platform/Publish.**

C2 debe partir del `main` aprobado inmediatamente anterior a su trabajo y producir baseline before/after, no promesas arbitrarias.

Medir como mínimo:

- requests;
- bytes JS/CSS/images/video observables;
- DOMContentLoaded/load;
- LCP/CLS cuando sea fiable;
- recursos fallidos;
- errores JS fatales;
- runtimes/módulos cargados inicialmente;
- 390×844 y 1440×900.

Objetivo de arquitectura:

```text
INITIAL LOAD
= SHELL + CONFIG + ACTIVE ENGINE + CRITICAL MEDIA

LATER
= OPTIONAL MODULES + STUDIO + INACTIVE ENGINES + EXPERIENCES
```

Reglas:

- no descargar motores inactivos únicamente porque están en el catálogo;
- módulos OFF no deben penalizar el initial load;
- Experience runtime se carga cuando se solicita/conviene;
- media below-fold se carga progresivamente;
- vídeo below-fold no consume red de forma agresiva;
- reduced-motion/save-data reciben fallback apropiado;
- no sacrificar la calidad premium con pop-in visible.

C2 debe mantener verdes Checkpoint A, C1, Motion, Product Detail, Modules y SEO/GEO.

---

## 5. C3 — MOBILE STUDIO AUTHORING

**ESTADO: POST-V1 / DIFERIDO, NO CANCELADO.**

Sólo se activa si existe necesidad real de autoría completa desde teléfono.

Requeriría:

- entrada intencional al Studio móvil;
- paneles a una columna;
- controles 44/48 px;
- formularios keyboard-safe;
- upload cámara/galería;
- reorder táctil;
- save/status/close persistentes;
- ausencia de conflicto entre gestos del editor y preview;
- QA en dispositivos físicos;
- PHONE → DESKTOP con el mismo proyecto/media.

No bloquea V1 comercial.

---

## 6. RUBIK SOTA MOBILE FIRST MIGRATION SYSTEM

**ESTADO: PENDIENTE DESPUÉS DE C2.**

Extraer el método, no el diseño del restaurante:

- audit contract;
- baseline/evidence capture;
- viewport/browser matrix;
- overflow/resource/JS checks;
- touch/safe-area/form checks;
- gesture gates cuando aplique;
- reduced-motion;
- screenshots deterministas;
- performance before/after;
- GitHub Actions template;
- Vercel review gate;
- migration playbook;
- human review checklist.

Clasificación futura por repo:

- A — ya Mobile First: verificar;
- B — responsive desktop-first: migración dirigida;
- C — desktop/motion-heavy: migración completa;
- D — lab: esperar dirección estable.

---

## 7. RELACIÓN CON EL ROADMAP V1 GENERAL

La prioridad global vigente es:

```text
DEEP STUDIO COMPANIONS x3 ✅
→ SEO/GEO HARDENING A ✅
→ SEO/GEO HARDENING B ✅
→ HARDENING C — MOBILE + PERFORMANCE ← ACTIVO · PR #55
→ PROJECT MODEL FREEZE
→ PLATFORM / CROSS-COMPUTER
→ PUBLISH
→ C2 ADICIONAL sólo si las métricas lo justifican
→ PRODUCT PROOF V1
→ C3 MOBILE STUDIO POST-V1
```

Hardening C puede optimizar carga sin cambiar el contrato durable de Project State. C2 posterior tampoco podrá cambiarlo.
