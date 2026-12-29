# RESTAURANT EXPERIENCE ENGINE + RESTAURANT STUDIO

> **Para continuar, 29/12/2026:** lee [`docs/DOCUMENTO-UNICO.md`](docs/DOCUMENTO-UNICO.md). Dónde estamos y todo lo que falta, en un solo sitio. Si algo choca, manda ese documento.
>
> **Estado a 26/12/2026 (Food Studio / Restaurant Studio).** El único documento de objetivos y relevo es [`docs/PLAN-UNIFICADO.md`](docs/PLAN-UNIFICADO.md); lo que sigue de este README es la visión original (septiembre) y se conserva como contexto.
>
> - **Producción** sale de `main` en Vercel. Está encendida para un solo local de prueba, con Stripe en modo de prueba. Ninguna ficha está en «producción verificada».
> - **Lo nuevo entra dormido:** cada módulo (QR por mesa, club, reservas, alta desde la foto de la carta, Atención 24/7, heroes WOW…) tiene un interruptor de servidor que **nunca se enciende en Producción**. Solo se enseña en Preview.
> - **Migraciones:** solo como candidatas en `supabase/candidates/`, probadas en PGlite. Fusionar no aplica nada en ninguna base.
> - **Imágenes:** todas van a la biblioteca de la plataforma (`assets/biblioteca/catalogo.json`, regenerado con `python -I scripts/build-demo-presets.py`), con su procedencia.
> - **Cómo se trabaja:** una rama y una PR por tramo. Nada se fusiona sin CI en verde, la auditoría de Muse y el OK de Juan. Registro en [`docs/BUZON-MUSE.md`](docs/BUZON-MUSE.md).
> - **Deuda abierta** (repo público, ramas, workflows): [`docs/DEUDA-26-12.md`](docs/DEUDA-26-12.md).
> - **El repo es público:** nada personal ni secretos en commits.

## North Star

Este repositorio no representa una sola web de restaurante. El producto objetivo es una **plataforma única para crear, personalizar, previsualizar y publicar múltiples webs premium de restauración sin tocar código**.

La regla principal es:

```text
UN PRODUCTO
→ UN REPOSITORIO CANÓNICO
→ UN STUDIO
→ UN PROJECT STATE
→ UNA MEDIA LIBRARY
→ MÚLTIPLES PROYECTOS / RESTAURANTES
→ ACCESO DESDE CUALQUIER ORDENADOR
→ PREVIEW + PUBLICACIÓN DESDE LA MISMA PLATAFORMA
```

LÚMINA y los LABs son superficies de prueba. El activo real es el **Restaurant Experience Engine + Restaurant Studio**.

---

# Estrategia de dispositivos

La estrategia aprobada para acelerar V1 sin hipotecar el futuro es:

```text
V1 = DESKTOP / LAPTOP FIRST
+
CROSS-COMPUTER OBLIGATORIO
+
WEB PÚBLICA RESPONSIVE
+
ARQUITECTURA DEL STUDIO PREPARADA PARA MÓVIL
+
MOBILE STUDIO COMPLETO = FASE POSTERIOR, NO CANCELADA
```

El gate cross-device de V1 es:

```text
ORDENADOR A
→ login
→ editar Restaurante A
→ subir imagen/vídeo
→ autosave remoto

ORDENADOR B
→ login
→ abrir Restaurante A
→ ver exactamente el mismo estado y media
→ continuar
→ preview
→ publish
```

**No es requisito de cierre V1** poder construir cómodamente una web completa desde un teléfono. Sí es obligatorio no tomar decisiones de arquitectura que hagan costosa esa capacidad futura.

La web pública de cada restaurante **sí debe seguir siendo plenamente responsive en móvil/tablet/desktop**.

Documento canónico de esta decisión:
[`docs/DEVICE-STRATEGY-DESKTOP-FIRST-MOBILE-LATER.md`](docs/DEVICE-STRATEGY-DESKTOP-FIRST-MOBILE-LATER.md)

---

# Reglas no negociables

## 1. Todo termina en el mismo producto

Las ramas de feature y los LABs pueden existir durante desarrollo, auditoría y validación, pero **no son dependencias del producto final**.

Una capacidad aprobada debe terminar:

- integrada en `main`;
- accesible desde el mismo Restaurant Studio;
- configurable desde el mismo Project State;
- visible/previsualizable dentro de la misma aplicación;
- sin obligar al usuario a conocer ramas, repositorios o páginas de laboratorio.

Los LABs históricos se conservan como evidencia y referencia, pero no como flujo operativo del cliente.

## 2. Un único repositorio canónico

Este repositorio es el núcleo canónico del producto.

La arquitectura futura debe mantenerse como **monorepo** siempre que sea razonable:

```text
WEB-RESTAURACI-N-PREMIUM-DIN-MICA
├── app / public experience
├── Restaurant Studio
├── engines
├── modules
├── shared schemas
├── server / API / functions
├── persistence adapters
├── media
├── tests
├── labs / research
└── docs
```

Servicios externos de base de datos, almacenamiento, mapas, reservas o mensajería pueden existir como infraestructura/proveedores, pero el usuario **no debe saltar entre aplicaciones para construir su web**.

## 3. Un único Studio

Toda capacidad de producto debe terminar integrada en el Studio actual con la misma jerarquía visual, patrones de campos, toggles, autosave y persistencia.

No crear:

- un segundo panel;
- un configurador separado por módulo;
- un Studio por motor;
- un store independiente por capacidad.

El Studio V1 se optimiza para desktop/laptop. Debe mantener layouts flexibles, controles semánticos y arquitectura compatible con una futura adaptación móvil, pero **el polish móvil avanzado no bloquea V1**.

## 4. Un único Project State

Todo proyecto debe poder serializarse y restaurarse desde un único contrato de estado:

```text
Brand
Content
Media references
Menu / Products
Motion
Product Detail
Modules
Memories
Beverages
Publish settings
```

IndexedDB es actualmente persistencia local de transición, pero **no puede ser la fuente de verdad final** porque no permite abrir el mismo proyecto desde otro ordenador.

Objetivo:

```text
REMOTE PROJECT STATE = SOURCE OF TRUTH
LOCAL CACHE / INDEXEDDB = CACHE + RESILIENCIA
```

## 5. Cross-computer es requisito V1

La personalización nunca debe depender de un navegador o PC concreto.

Import/export seguirá siendo útil para backups/templates/migraciones, pero no será el mecanismo normal para cambiar de ordenador.

## 6. Mobile Studio se difiere, no se abandona

Desde ahora toda feature debe evitar bloqueos futuros:

- no hover obligatorio para acciones críticas;
- evitar layouts rígidos innecesarios;
- Project State y Media independientes del dispositivo;
- no paths locales canónicos;
- nuevas interacciones compatibles con Pointer Events cuando sea razonable;
- no stores browser-only por feature.

Más adelante habrá una fase específica para navegación touch, reorder táctil, cámara/galería, safe areas, teclado móvil y QA en dispositivos.

## 7. Multi-project

La plataforma debe permitir:

```text
PROJECTS
├── Restaurante A
├── Restaurante B
├── Restaurante C
└── + Nuevo proyecto
```

Cada proyecto conserva su propia marca, contenido, carta, media, motion, módulos y publicación sin duplicar el motor.

---

# Estado actual — 21 septiembre 2026

**Baseline operativo anterior a Hardening C:** `main@9a42c66359ea480d148ba5b3b04969a09153732a`.

**main actual:** `9fc3bc82283c68ff85b8e76015b4cf3df3ebf49b`  
**Hardening C:** fusionado mediante PR #55.  
**Release E:** fusionada mediante PR #56.  
**Project Model Final / Schema Freeze v5:** fusionado mediante PR #57.

La documentación posterior se actualiza directamente en `main` sin modificar el producto.

## Producto visual consolidado

- **18 elementos Motion**: 13 presets/coreografías, Scroll Traveler y 4 experiencias completas.
- Unified Product Detail ✅
- Optional Modules ✅
- Memories ✅ PR #32
- Beverages ✅ PR #35
- Public Mobile Foundation ✅ PR #40
- Real Studio Mobile Preview C1 ✅ PR #42
- Kinetic Product Selector ✅ PR #47
- Chromatic Ingredient Wipe ✅ PR #48
- Anatomy Theater ✅ PR #49
- Deep Studio Companions ✅ PR #52

## RUBIK SEO/GEO Core

- Release A — Search-Ready Core ✅ PR #44
- Release B — Content & Media ✅ PR #45
- Release C — Intelligence & GEO ✅ PR #46
- Release D — Multi-vertical ✅ PR #50
- Production Hardening A — Base técnica indexable ✅ PR #53
- Production Hardening B — SEO explícito por página ✅ PR #54
- **Production Hardening C — Mobile + Performance: CERRADO + MERGED · PR #55**

Hardening C parte de un baseline frío medido y aplica el contrato:

```text
INITIAL
= shell + config + active engine + critical media

PROGRESSIVE
= optional modules + inactive engines + section experiences + Studio
```

Evidencia before: `docs/hardening-c-baseline-2026-09-18.json`.

## Project Model Final / Schema Freeze

**CERRADO + MERGED · PR #57.**

El contrato canónico v5, las migraciones v1–v4, la normalización, la proyección runtime, el import/export y el round-trip semántico están implementados y documentados en `docs/PROJECT-MODEL-FINAL-SCHEMA.md`.

## Qué falta para V1

1. Platform Layer: Auth + Projects + Cloud Project State + Cloud Media + autosave cross-computer;
2. Preview / Publish comercial;
3. Product Proof V1 con segundo restaurante y PC A → PC B sin tocar código;
4. Conexiones server-side reales de Release E, sólo con proveedores, permisos, secretos y provenance aprobados;
5. C2 adicional sólo si las métricas demuestran necesidad;
6. Mobile Studio completo queda post-V1.

Fuente de verdad operativa: `docs/ROADMAP-RESTAURANT-EXPERIENCE-ENGINE.md`.

---

# Arquitectura objetivo

```text
RESTAURANT EXPERIENCE PLATFORM
│
├── ACCOUNT / AUTH
├── PROJECTS
├── CLOUD PROJECT STATE
├── MEDIA LIBRARY
├── RESTAURANT STUDIO
│   ├── Brand
│   ├── Content
│   ├── Media
│   ├── Menu / Products
│   ├── Motion
│   ├── Product Detail
│   ├── Modules / Integrations
│   ├── Memories
│   ├── Beverages
│   └── Publish
├── EXPERIENCE ENGINE
│   ├── Content Engine
│   ├── Media Engine
│   ├── Menu / Product Engine
│   ├── Motion Engine
│   ├── Section Experiences
│   └── Optional Modules
└── PREVIEW / PUBLISH
```

---

# Fuente de verdad y media

```text
Cloud DB
   ↓
projectId + version
   ↓
Restaurant Studio
   ↕
local cache
   ↓
Preview
   ↓
Published snapshot
```

```text
REMOTE MEDIA LIBRARY = SOURCE OF TRUTH
LOCAL BLOB CACHE = OPTIMIZATION
```

Los dominios Memories y Beverages deben referenciar media estable del proyecto; nunca deben construir una segunda biblioteca.

---

# Qué NO queremos

```text
NO proyecto repartido entre varios repos
NO funciones aprobadas que sólo vivan en ramas
NO cliente obligado a abrir LABs
NO configuradores separados por feature
NO estado crítico sólo en localStorage / IndexedDB
NO copiar la aplicación para cada restaurante
NO tocar código para crear un nuevo restaurante
NO abrir otra web para editar una capacidad del mismo proyecto
NO sacrificar arquitectura futura móvil por un atajo desktop
NO retrasar V1 por polish móvil avanzado que no aporta al gate principal
```

---

# Roadmap actual

1. **Fases 0–3 — CLOSED:** Studio base, Product Detail, experiencias, Memories y Beverages.
2. **SEO/GEO A–D — CLOSED:** PRs #44, #45, #46 y #50.
3. **Production Hardening A–C — CLOSED:** PRs #53, #54 y #55.
4. **Release E — CLOSED + MERGED:** PR #56. El contrato E1–E4 existe dentro de Intelligence; las conexiones externas siguen pendientes de backend/autorización.
5. **Project Model Final / Schema Freeze — CLOSED + MERGED:** PR #57. Contrato canónico v5 congelado.
6. **Platform Layer — NEXT:** Auth, Projects, Cloud Project State, Cloud Media y continuidad cross-computer.
7. **Preview / Publish comercial.**
8. **Product Proof V1.**
9. **Mobile Studio Completion post-V1.**

# Gates

## Gate V1 principal

```text
PC A
→ LOGIN / EDIT / UPLOAD / SAVE

PC B
→ LOGIN / SAME PROJECT / SAME MEDIA / CONTINUE / PREVIEW / PUBLISH
```

## Gate móvil posterior

```text
PHONE
→ EDIT / UPLOAD / SAVE

PC
→ SAME PROJECT / CONTINUE
```

El segundo gate está diferido; no eliminado.

---

# Documentación canónica

- **Roadmap:** [`docs/ROADMAP-RESTAURANT-EXPERIENCE-ENGINE.md`](docs/ROADMAP-RESTAURANT-EXPERIENCE-ENGINE.md)
- **Arquitectura de plataforma:** [`docs/PLATFORM-ONE-STUDIO-CROSS-DEVICE.md`](docs/PLATFORM-ONE-STUDIO-CROSS-DEVICE.md)
- **Estrategia de dispositivos:** [`docs/DEVICE-STRATEGY-DESKTOP-FIRST-MOBILE-LATER.md`](docs/DEVICE-STRATEGY-DESKTOP-FIRST-MOBILE-LATER.md)
- **Unified Product Detail:** [`docs/CLASS-21-UNIFIED-PRODUCT-DETAIL.md`](docs/CLASS-21-UNIFIED-PRODUCT-DETAIL.md)
- **Class 19 Motion Library:** [`docs/CLASS-19-MOTION-STUDIO-INTEGRATION.md`](docs/CLASS-19-MOTION-STUDIO-INTEGRATION.md)

Estos documentos definen la dirección actual del producto. La documentación histórica de Classes y LABs se conserva como evidencia.

## Estado actual SEO/GEO

Hardening C, Release E y Project Model Final están cerrados y fusionados en `main`. Release E no simula conexiones externas ni inventa métricas. Search Console, Bing Webmaster, IndexNow y la medición real de crawlers/citas quedan pendientes de Platform/Backend con autorización, secretos e ingestión con provenance.

Cierre operativo: `docs/PROJECT-STATE-CLOSEOUT-2026-09-21.md`.
