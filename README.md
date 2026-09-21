# RESTAURANT EXPERIENCE ENGINE + RESTAURANT STUDIO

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

**Merge de PR #55:** `23b4e58fa9c57aa889f663428bc704f5887229ab`.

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

## Qué falta para V1

1. Merge controlado de Release E (PR #56), después de la aprobación visual ya realizada;
2. Project Model Final: `schemaVersion`, normalización, migraciones y round-trip;
3. Platform Layer: Auth + Projects + Cloud Project State + Cloud Media + cross-computer;
4. Preview / Publish comercial;
5. C2 adicional sólo si las métricas demuestran necesidad;
6. Product Proof V1 con segundo restaurante y PC A → PC B sin tocar código;
7. Mobile Studio completo queda post-V1.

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

1. **Fase 0 — CLOSED:** Class 20 + Optional Modules + Spanish Defaults.
2. **Fase 1A — CLOSED:** Unified Product Detail.
3. **Fase 1B — CLOSED:** experiencias autónomas dentro del mismo app shell. La In-App
   Experience Shell (`class22-experience-shell.js`) abre Circular Dish Rotator, Dish
   Stage y Cinematic Product Rail **dentro de la misma aplicación**, sobre el mismo
   Project State; ninguna abre ya otra pestaña. Los LABs se conservan como evidencia y
   regresión, no como punto de entrada del producto.
4. **Fase 1C — CLOSED:** gate de consolidación. 11 Motion +
   Product Detail + los tres módulos desde una sola app, un solo Project State y un solo
   modelo de media. El producto dejó de depender de `/labs/`: las tres experiencias
   tienen entrypoint productivo en `experiences/`, cargando el **mismo motor canónico**
   que la puerta del LAB. Gate 28/28 con guard de DOM: ninguna acción productiva interna
   apunta a `/labs/` ni abre pestaña nueva. Ver
   `docs/PHASE-1C-PRODUCT-CONSOLIDATION-GATE.md`.
5. **Fase 2 — Memories: CLOSED + MERGED — PR #32 (recuperación visual completada).**
   La primera entrega fue rechazada en revisión visual; se conservó la arquitectura
   —Project State, media compartida, Studio, persistencia— y se reconstruyó el producto:
   multimedia real (todas las medias de un recuerdo, en los cuatro destinos), vídeo con
   Play/Pause de verdad, los tres presets con gramática propia y los artefactos
   materiales (Paper y Heritage Cloth). Gate 64/64. Detalle en
   `docs/CLASS-23-MEMORIES.md` y auditoría de referencias en
   `docs/CLASS-23-MEMORIES-VISUAL-RECOVERY-AUDIT.md`. La memoria del restaurante
   entra como capacidad completa: `modules.memories` en el Project State, un panel en el
   Studio de siempre, imagen **y** vídeo por la Media Library compartida, y UN motor con
   tres presentaciones — Cinematic Memory Wall, Memory Stack y Editorial Journal.
   Cambiar de preset no cambia los datos. Apagado por defecto y sin recuerdos
   inventados. Detalle en `docs/CLASS-23-MEMORIES.md`.
6. **Fase 3 — Beverages:** diseño + Studio + imagen/vídeo + Project State + Media Engine.
7. **Fase 4 — Project Model final:** congelar contrato de datos antes de cloud.
8. **Fase 5 — Platform Layer:** Auth + Projects + Cloud State + Cloud Media + autosave cross-computer.
9. **Fase 6 — Preview / Publish:** draft → preview → published snapshot.
10. **Fase 7 — Hardening V1:** responsive público, accesibilidad, performance, SEO, seguridad y desktop/browser QA.
11. **Fase 8 — Product Proof V1:** segundo restaurante + continuidad PC A → PC B sin código.
12. **Fase 9 — Mobile Studio Completion:** edición touch completa, cámara/galería, reorder, safe areas y QA móvil.

---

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

Hardening C está cerrado y fusionado en `main`. Release E está implementada en la rama
`feat/seo-geo-release-e-authority-citations-indexation`, dentro de la Intelligence existente.

Estado verificado de Release E:

- PR #56 abierta, en draft y todavía no fusionada;
- HEAD revisado: `df48159a7900e197496eaa5b71e7b62a8f85d91f`;
- CI focalizado de Release E: verde;
- preview Vercel: READY;
- revisión visual humana desktop y móvil: aprobada;
- no se han conectado APIs externas ni se han inventado datos.

Las conexiones de Search Console, Bing Webmaster, IndexNow y la medición real de crawlers/citas permanecen desconectadas o no medidas hasta disponer de backend, autorización, proveedores definidos e ingestión con provenance. Por tanto, Release E está lista para merge técnico, pero su operación externa queda pendiente como trabajo posterior de Platform/Backend.
