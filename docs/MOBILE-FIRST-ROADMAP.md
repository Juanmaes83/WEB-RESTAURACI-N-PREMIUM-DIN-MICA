# MOBILE FIRST ROADMAP — Restaurant Premium

**Status date:** 2026-09-18  
**Canonical baseline:** `main@9a42c66359ea480d148ba5b3b04969a09153732a`  
**Production:** `https://restaurant-class20-review.vercel.app`

Este roadmap reemplaza el estado histórico del 13/09 en el que C1 todavía esperaba el cierre de `C1-HR-01`.

---

## PRINCIPIO

El trabajo mobile se mantiene incremental:

```text
AUDIT
→ BASELINE
→ IMPLEMENT
→ AUTOMATED GATES
→ VERCEL
→ HUMAN REVIEW
→ MERGE
```

No mezclar preview, performance y autoría móvil en una sola fase.

---

## CHECKPOINT A — PUBLIC MOBILE FOUNDATION

**APPROVED + MERGED — PR #40.**

Cerrado:

- scroll vertical nativo sobre Motion;
- drag horizontal por intención;
- task navigation móvil;
- Product Detail/Reservation mobile;
- safe areas y touch targets;
- Chromium/WebKit + desktop regressions;
- physical-phone human review PASS.

---

## PHASE C1 — REAL STUDIO MOBILE PREVIEW

**APPROVED + MERGED — PR #42.**

El antiguo estado `HUMAN REVIEW NEAR-PASS · ONE OPEN DEFECT` queda obsoleto.

`C1-HR-01 — Circular Dish Rotator imagery` está **CLOSED**. El asset productivo fue empaquetado bajo runtime y la compatibilidad de ruta quedó validada antes del merge.

Entregado:

- same-origin real viewport iframe;
- Studio como único editor/owner;
- Project State parent → preview;
- preview persistence read-only;
- presets 360×800 / 390×844 / 430×932 / 844×390 / 768×1024 / 1440×900;
- Motion, Text Motion y Media Motion sincronizados por contratos reales;
- Product Detail, Reservation y Modules dentro del preview;
- assets de Circular Dish Rotator funcionando;
- no segundo Studio ni segundo store.

**No queda revisión C1 pendiente.**

---

## PHASE C2 — PERFORMANCE / PROGRESSIVE LOADING

**STATUS: SPLIT. Hardening C estructural ACTIVO en PR #55; C2 adicional queda condicionado a métricas posteriores.**

### Objetivo

Reducir el coste inicial sin alterar composición, Motion, state ni calidad percibida.

### Baseline obligatorio

Capturar antes de tocar carga:

- request count;
- JS/CSS/image/video bytes observables;
- DCL/load;
- LCP/CLS cuando sea fiable;
- failed resources;
- fatal JS errors;
- initial runtimes/modules;
- 390×844 + 1440×900.

### Target

```text
INITIAL
= PUBLIC SHELL + CONFIG + ACTIVE ENGINE + CRITICAL MEDIA

PROGRESSIVE
= OPTIONAL MODULES + INACTIVE ENGINES + EXPERIENCES + STUDIO
```

- módulos OFF no penalizan initial load;
- Studio/Motion Library se carga cuando se solicita;
- Experience runtime se carga al abrir/prewarm justificado;
- motores inactivos no se descargan por catálogo;
- media below-fold lazy/async cuando sea seguro;
- vídeo below-fold sin coste temprano innecesario;
- reduced-motion/save-data con fallback.

### Acceptance

- Checkpoint A PASS;
- C1 PASS;
- Motion/Product Detail/Modules PASS;
- SEO/GEO PASS;
- no pop-in premium degradante;
- before/after comprometido en docs/evidence;
- revisión humana en Vercel.

C2 se ejecutará cuando el Project Model esté congelado o en paralelo sólo si no modifica su contrato.

---

## PHASE C3 — MOBILE STUDIO AUTHORING

**STATUS: POST-V1 / OPTIONAL UNTIL COMMERCIAL DECISION.**

No confundir con C1. C1 ya resuelve preview móvil real.

Posible alcance futuro:

- Studio entry point móvil;
- reflow one-column;
- touch targets;
- forms keyboard-safe;
- camera/library upload;
- touch reorder;
- sticky save/status/close;
- gesture separation editor/preview;
- device QA;
- PHONE → DESKTOP same project/media.

No bloquea V1.

---

## PHASE D — RUBIK SOTA MOBILE FIRST MIGRATION SYSTEM

**STATUS: PENDING AFTER C2 STABILIZATION.**

No confundir con **SEO/GEO Release D**, que ya está mergeada.

Extraer:

- audit contract;
- baseline capture;
- viewport/browser matrix;
- overflow/JS/resource checks;
- target/form/safe-area checks;
- gesture gates;
- reduced motion;
- deterministic screenshots;
- performance before/after;
- GitHub Actions template;
- Vercel human checkpoint;
- migration playbook.

Reutilizar contrato y QA, nunca el diseño concreto del restaurante.

---

## DEPENDENCIA CON ROADMAP GENERAL

Orden global vigente desde 18/09/2026:

```text
1. DEEP STUDIO COMPANIONS ✅
        ↓
2. SEO/GEO HARDENING A ✅
        ↓
3. SEO/GEO HARDENING B ✅
        ↓
4. HARDENING C — MOBILE + PERFORMANCE ← ACTIVO · PR #55
        ↓
5. PROJECT MODEL FINAL / FREEZE
        ↓
6. PLATFORM LAYER / CROSS-COMPUTER
        ↓
7. PUBLISH
        ↓
8. C2 ADICIONAL sólo si las métricas lo justifican
        ↓
9. PRODUCT PROOF V1
        ↓
10. C3 MOBILE STUDIO POST-V1
```

---

## GOVERNANCE

- implementación nunca directamente en `main`;
- una fase por branch/PR;
- no force-push;
- no debilitar tests para conseguir verde;
- no persistir evidence noise salvo que sea deliberado;
- human visual review para cambios visibles;
- defecto humano visible > falso verde automático;
- preservar archives aprobados;
- medir, demostrar y luego optimizar.
