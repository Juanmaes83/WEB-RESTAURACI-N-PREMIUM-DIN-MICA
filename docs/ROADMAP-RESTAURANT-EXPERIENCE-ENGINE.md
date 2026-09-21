# ROADMAP — RESTAURANT EXPERIENCE ENGINE + RESTAURANT STUDIO

**Estado canónico:** 21 septiembre 2026  
**Baseline:** `main@9a42c66359ea480d148ba5b3b04969a09153732a`  
**Merge de PR #55:** `23b4e58fa9c57aa889f663428bc704f5887229ab`  
**Objetivo V1:** una plataforma única y reusable para crear, editar, previsualizar y publicar múltiples webs premium de restauración sin tocar código.

> Este documento sustituye los estados históricos intermedios que quedaron obsoletos después de los merges de Memories, Beverages, Mobile C1, Kinetic, Chromatic, Anatomy y SEO/GEO Release D. El historial completo sigue disponible en Git y en los PR correspondientes.

---

## 0. NORTH STAR Y REGLAS NO NEGOCIABLES

```text
UN PRODUCTO
→ UN REPOSITORIO CANÓNICO
→ UN STUDIO
→ UN PROJECT STATE
→ UNA MEDIA LIBRARY
→ MÚLTIPLES PROYECTOS
→ ACCESO DESDE CUALQUIER ORDENADOR
→ PREVIEW + PUBLICACIÓN DESDE LA MISMA PLATAFORMA
```

Reglas:

- LAB != PRODUCT ENTRY POINT. Los LABs sólo son evidencia, regresión e historial.
- Una capacidad aprobada debe vivir en `main` y ser accesible desde el producto.
- No crear un Studio, Store, CMS, Media Library o Project State paralelo por feature.
- Project State remoto será la fuente de verdad; almacenamiento local sólo cache/resiliencia.
- Media Library remota será la fuente de verdad para imagen/vídeo; no persistir `blob:` como referencia canónica.
- Las experiencias visuales pueden tener runtime propio, pero comparten Studio, Project State y Media Library.
- OFF significa OFF real: sin DOM público innecesario, observers/timers y requests externos evitables.
- Cambios visibles requieren revisión humana; CI verde no sustituye el juicio visual.

---

## 1. ESTADO REAL DEL PRODUCTO — 21/09/2026

### 1.1 Motion / Experience Engine

El catálogo productivo actual contiene **18 elementos Motion**:

- **13 coreografías/presets de producto**;
- **1 Page Motion transversal**: Scroll Traveler;
- **4 experiencias completas**: Circular Dish Rotator, Dish Stage, Cinematic Product Rail y Kinetic Product Selector.

Capacidades consolidadas:

1. Elegant Orbit ✅
2. Urban Acrobatics ✅
3. Editorial Flow ✅
4. Cinematic Depth Carousel ✅
5. Precomposed Anchor Scenes ✅
6. Orbital Food Slider ✅
7. Circular Dish Rotator — Experience ✅
8. Pizza Slice Orbit · Premium ✅
9. Scroll Traveler — Page Motion ✅
10. Dish Stage — Experience ✅
11. Cinematic Product Rail — Experience ✅
12. Half Orbit Selector ✅
13. Full Pizza Rotator · Engine ✅
14. Dish Stage · Engine ✅
15. Cinematic Product Rail · Engine ✅
16. Circular Dish Rotator · Radial ✅
17. Kinetic Product Selector — Experience + companion Studio ✅
18. Chromatic Ingredient Wipe ✅

**Estado:** catálogo y runtimes aprobados/consolidados. Chromatic fue clean-portado en PR #48; Kinetic en PR #47.

### 1.2 Unified Product Detail

**CERRADO.**

- contrato compartido;
- ON/OFF y campos desde Studio;
- adapters para experiencias que lo necesitan;
- Pizza conserva su modelo propio;
- persistencia, Undo/Redo e import/export;
- misma fuente de verdad.

### 1.3 Optional Modules

**CERRADO.**

- Location / Google Maps;
- Social / Reputation;
- WhatsApp Contact / Concierge;
- OFF/ON real;
- integración en el mismo Studio y Project State.

### 1.4 Memories — Class 23

**APPROVED + MERGED — PR #32.**

- `modules.memories` dentro del Project State;
- mismo Studio y Media Library;
- múltiples imágenes/vídeos por recuerdo;
- tres presentaciones sobre el mismo dominio: Cinematic Memory Wall, Memory Stack, Editorial Journal;
- Paper Artifact / Heritage Cloth como tratamientos, no motores paralelos;
- vídeo usable y lifecycle controlado;
- responsive público.

No queda revisión humana pendiente de esta fase.

### 1.5 Beverages — Class 25

**APPROVED + MERGED — PR #35.**

- dominio Beverage integrado;
- mismo Studio / Project State / Media Library;
- imagen/vídeo;
- experiencia productiva y responsive;
- Half Orbit y Motion Governance preservados.

No queda merge pendiente de esta fase.

### 1.6 Anatomy Theater — Class 26

**APPROVED + MERGED — PR #49 (clean-port del PR histórico #39).**

- Section Experience, no motor Motion;
- `dish.anatomy` dentro del producto existente;
- Media Library compartida;
- fallback progresivo;
- assemble/disassemble, selección, teclado, parallax y reduced motion;
- Prompt Kit + ingestor reproducible para nuevos juegos de capas.

### 1.7 Mobile público + Real Studio Preview

**Checkpoint A — APPROVED + MERGED (PR #40).**  
**C1 Real Studio Mobile Preview — APPROVED + MERGED (PR #42).**

C1-HR-01 (imagen de Circular Dish Rotator) quedó **CERRADO** antes del merge de #42.

Estado actual:

- web pública responsive aprobada;
- navegación/touch mobile aprobados;
- preview real por iframe con viewports mobile/tablet/desktop;
- Project State propagado al preview;
- cambio real de Motion/Text Motion/Media Motion dentro del preview;
- Full Studio authoring desde teléfono sigue diferido a post-V1.

### 1.8 SEO/GEO Core Rubik

**Release A — Search-Ready Core ✅ PR #44**  
**Release B — Content & Media ✅ PR #45**  
**Release C — Intelligence & GEO ✅ PR #46**  
**Release D — Multi-vertical ✅ PR #50**

Arquitectura consolidada:

```text
HOST PROJECT STATE
→ VERTICAL ADAPTER
→ RUBIK SEO/GEO CORE A+B+C
→ ONE PAGE REGISTRY
→ ONE PUBLISHER
```

Adapters de referencia incluidos: Restaurant, RealEstateAgent/Buyer Agent, ProfessionalService, SportsActivityLocation, Hotel, Store y LocalBusiness.

Deuda posterior explícita, no blocker del merge D:

- multidioma/hreflang real;
- credenciales/proveedores reales donde corresponda;
- despliegue del Core en otros repos Rubik mediante adapters, no clonando la web restaurante.

### Production Hardening SEO/GEO — CERRADO

Contrato canónico: `docs/SEO-GEO-PRODUCTION-HARDENING-CONTRACT.md`.

Se ejecutará secuencialmente:

```text
A — BASE TÉCNICA INDEXABLE ✅ PR #53
→ human review + merge completado
B — SEO EXPLÍCITO POR PÁGINA ✅ PR #54
→ human review + merge completado
C — MOBILE + PERFORMANCE — CERRADO + MERGED · PR #55
→ baseline capturado → implementación progresiva → CI/Vercel → human review → merge
```

Objetivo: que el Core no sólo calcule metadata/schema correctos, sino que la web publicada entregue HTML inicial completo, HTTP correcto, contrato SEO por URL y rendimiento móvil medible.

El bloque de restricciones visuales queda descartado como requisito del Core. El despliegue masivo en otros productos Rubik queda detrás de este Production Hardening.

Hardening C quedó cerrado tras baseline before/after, CI verde, Vercel y revisión visual humana. PR #55 se fusionó en `main` mediante el merge commit `23b4e58fa9c57aa889f663428bc704f5887229ab`.

### Release E — GEO Authority, Citations & Indexation

**ESTADO: NO DESARROLLADO · REQUIERE INVESTIGACIÓN · EJECUTAR DESPUÉS DE HARDENING C.**

Documento canónico: `docs/SEO-GEO-RELEASE-E-AUTHORITY-CITATIONS-INDEXATION.md`.

Capacidades previstas:

1. **Indexation & Discovery** — Google Search Console + Bing Webmaster/IndexNow + OAI-SearchBot/crawlers.
2. **Entity Presence Graph** — perfiles, mapas, directorios y presencia externa por vertical.
3. **Reputation & Mentions** — reseñas, prensa, directorios, foros, Reddit, YouTube/podcasts y otras menciones con provenance.
4. **AI Citation Monitoring** — consultas objetivo → menciones → citas → fuentes → competidores → evolución.

Regla de ejecución:

```text
HARDENING C
→ CI + VERCEL + HUMAN REVIEW + MERGE
→ RELEASE E RESEARCH
→ RELEASE E CONTRACT / DESIGN
→ RELEASE E IMPLEMENTATION
→ HUMAN REVIEW + MERGE
→ PROJECT MODEL FINAL / FREEZE
```

Hardening C ya está cerrado. Release E es ahora el siguiente bloque y debe comenzar por investigación; no se permite convertir heurísticas o ausencia de datos en indexación/citación/autoridad demostrada.

---

## 2. CAPA VISUAL PRE-FREEZE — CERRADA

### Fase 3.5 — Deep Studio Companions para Experiences

**ESTADO: CERRADO + MERGED — PR #52.**

Kinetic estableció el patrón `Abrir + Personalizar` y ya se aplicó a las tres Experiences históricas sin reescribir sus runtimes:

- [x] Circular Dish Rotator → `Abrir | Personalizar`;
- [x] Dish Stage → `Abrir | Personalizar`;
- [x] Cinematic Product Rail → `Abrir | Personalizar`.

Contrato:

```text
EXPERIENCE
→ href productivo
→ companion Studio
→ mismo RestaurantStudioConfig / Project State
→ misma Media Library
→ preview in-app
```

No crear datos duplicados. Cuando una Experience ya consume `dishes[]`, el companion debe editar/proyectar esos datos canónicos; sólo la configuración visual específica pertenece a su namespace propio.

Gate de cierre:

```text
OPEN
→ PERSONALIZE
→ PREVIEW CHANGES
→ CLOSE
→ RELOAD
→ SAME CONFIG
```

más desktop/mobile, consola limpia y regresión Motion/SEO.

Cuando las tres estén cerradas, la capa de producto visual se considera congelable para V1.

---

## 3. FASE 4 — PROJECT MODEL FINAL / FREEZE

**ESTADO: DESPUÉS DE PRODUCTION HARDENING A+B+C Y RELEASE E.**

Objetivo: dejar de evolucionar el shape del proyecto de forma informal antes de introducir persistencia cloud.

- [ ] definir `schemaVersion` canónico;
- [ ] congelar namespaces de Brand, Content, Media, Dishes/Menu, Motion, Product Detail, Modules, Memories, Beverages, Anatomy, Experiences, SEO/GEO y Publish;
- [ ] normalización determinista al cargar;
- [ ] registro de migraciones `N → N+1`;
- [ ] referencias Media consistentes;
- [ ] módulos/experiencias serializables;
- [ ] import/export compatible y versionado;
- [ ] detectar/prohibir stores paralelos para estado durable;
- [ ] tests de round-trip y migraciones;
- [ ] documento de contrato canónico.

Gate:

```text
OLD SNAPSHOT
→ MIGRATE
→ NORMALIZE
→ EDIT
→ EXPORT
→ IMPORT
→ SAME SEMANTIC PROJECT
```

---

## 4. FASE 5 — PLATFORM LAYER / CROSS-COMPUTER

**OBLIGATORIA PARA V1 COMERCIAL.**

### 5.1 Auth / Accounts

- [ ] login/sesión segura;
- [ ] ownership por proyecto;
- [ ] drafts privados;
- [ ] permisos preparados para colaboración futura.

### 5.2 Projects Dashboard

```text
MY RESTAURANTS
├── Restaurante A
├── Restaurante B
├── Restaurante C
└── + New Project
```

- [ ] crear;
- [ ] abrir;
- [ ] duplicar;
- [ ] renombrar;
- [ ] archivar;
- [ ] eliminar con confirmación;
- [ ] Draft / Published;
- [ ] última modificación.

### 5.3 Cloud Project State

- [ ] `projectId` estable;
- [ ] autosave remoto;
- [ ] `schemaVersion`, `version`, `updatedAt`;
- [ ] optimistic concurrency / detección de conflicto;
- [ ] recuperación desde otro ordenador;
- [ ] cache local sólo como resiliencia.

### 5.4 Cloud Media Library

- [ ] imágenes y vídeos remotos;
- [ ] `mediaId`/URL estable;
- [ ] misma media desde cualquier ordenador;
- [ ] subida/reemplazo/borrado seguro;
- [ ] Brand/Menu/Memories/Beverages/Anatomy consumen la misma capa.

### Gate obligatorio

```text
PC A
→ LOGIN
→ OPEN PROJECT
→ EDIT
→ UPLOAD MEDIA
→ AUTOSAVE

PC B
→ LOGIN
→ SAME PROJECT
→ SAME MEDIA
→ CONTINUE
```

Sin export/import manual.

---

## 5. FASE 6 — PREVIEW / PUBLISH

Objetivo:

```text
WORKING DRAFT
→ AUTOSAVE
→ PREVIEW
→ PUBLISH
→ VERSIONED PUBLISHED SNAPSHOT
```

- [ ] `draftVersion`;
- [ ] `publishedVersion`;
- [ ] `publishedAt`;
- [ ] publish/unpublish;
- [ ] snapshot inmutable de versión publicada;
- [ ] rollback básico;
- [ ] publicación desde Studio sin GitHub ni tocar código;
- [ ] SEO/GEO pre-publish guards integrados.

---

## 6. FASE C2 — PERFORMANCE / PROGRESSIVE LOADING

**PENDIENTE. No confundir con SEO/GEO Release C.**

Debe ejecutarse sobre el baseline aprobado actual y preservar la identidad visual.

Objetivo:

- cargar inicialmente sólo shell/config, engine activo y media crítica;
- lazy/progressive load de módulos/experiencias/Studio;
- no descargar motores inactivos sólo por existir en el catálogo;
- política media responsive/lazy sin pop-in degradante;
- medir antes/después: requests, bytes, DCL/load, LCP/CLS cuando sea fiable, recursos fallidos y errores JS;
- gates mobile 390×844 + desktop 1440×900.

C2 puede ejecutarse en paralelo controlado con Platform cuando el Project Model ya esté congelado, pero no debe cambiar contratos de estado.

---

## 7. FASE 7 — HARDENING V1

- [ ] Studio desktop/laptop robusto;
- [ ] web pública responsive mobile/tablet/desktop;
- [ ] accessibility;
- [ ] reduced motion;
- [ ] performance budgets;
- [ ] desktop cross-browser QA;
- [ ] SEO/structured data final;
- [ ] security/permissions;
- [ ] contratos de adapters externos;
- [ ] observabilidad de errores esencial.

La paridad completa del Studio en móvil **no bloquea V1**.

---

## 8. FASE 8 — PRODUCT PROOF V1

Crear un segundo restaurante completamente distinto **usando sólo el producto**:

```text
NEW PROJECT
→ BRAND
→ CONTENT
→ MEDIA
→ MENU
→ MOTION
→ PRODUCT DETAIL
→ MODULES
→ MEMORIES
→ BEVERAGES
→ ANATOMY / EXPERIENCES
→ SEO/GEO
→ PREVIEW
→ PUBLISH
```

Y demostrar:

```text
PC A → EDIT + UPLOAD + SAVE
PC B → SAME PROJECT + SAME MEDIA + CONTINUE + PUBLISH
```

Si requiere tocar HTML/JS/CSS, copiar el repo, cambiar ramas o usar LABs, V1 no está demostrado.

---

## 9. FASE 9 — MOBILE STUDIO COMPLETION (POST-V1)

**DIFERIDA, NO CANCELADA.**

- [ ] navegación touch del editor;
- [ ] reflow de paneles;
- [ ] inputs cómodos;
- [ ] reorder táctil;
- [ ] upload cámara/galería;
- [ ] safe areas;
- [ ] teclado móvil;
- [ ] nested-scroll QA;
- [ ] dispositivo físico;
- [ ] PHONE → DESKTOP sobre el mismo proyecto.

---

## 10. ORDEN DE EJECUCIÓN OFICIAL DESDE HOY

```text
0. Roadmap reconciliado con realidad
        ↓
1. Deep Studio Companions x3 ✅
        ↓
2. SEO/GEO Production Hardening A — Base técnica indexable ✅ PR #53
        ↓
3. SEO/GEO Production Hardening B — SEO explícito por página ✅ PR #54
        ↓
4. SEO/GEO Production Hardening C — Mobile + Performance ✅ PR #55
        ↓ CI + Vercel + human review + merge completados
5. Release E — GEO Authority, Citations & Indexation ← SIGUIENTE · NO DESARROLLADO / RESEARCH REQUIRED
        ↓ research → contract → implementation → human review + merge
6. Project Model Final / schemaVersion + migrations
        ↓
7. Platform Layer: Auth + Projects + Cloud State + Cloud Media
        ↓
8. Preview / Publish comercial
        ↓
9. C2 Performance adicional sólo si las métricas demuestran necesidad
        ↓
10. Product Proof V1
        ↓
11. Mobile Studio Completion post-V1
```

No abrir nuevos motores visuales antes de cerrar Production Hardening + Project Model salvo decisión explícita del propietario.

---

## 11. DEFINICIÓN DE V1 TERMINADO

V1 está terminado cuando una persona puede:

1. autenticarse;
2. crear/abrir un restaurante;
3. personalizar marca, contenido y media;
4. editar carta/productos;
5. seleccionar/configurar Motion y Experiences;
6. configurar Product Detail, Modules, Memories, Beverages y Anatomy;
7. gestionar SEO/GEO;
8. guardar automáticamente en remoto;
9. abrir el mismo proyecto/media en otro ordenador;
10. previsualizar;
11. publicar y versionar;
12. crear un segundo restaurante distinto sin tocar código.

No debe necesitar conocer GitHub, cambiar de rama, abrir LABs, copiar repositorios ni exportar/importar manualmente para cambiar de ordenador.

---

## 12. REGLA DE DECISIÓN

Ante cualquier nueva propuesta:

```text
¿REFUERZA UN STUDIO + UN PROJECT STATE + UNA MEDIA LIBRARY + MULTIPROYECTO?
  SÍ → evaluar e integrar por adapter/contrato.
  NO → no introducirla como deuda estructural.
```


---

## 10. RELEASE E — ESTADO ACTUAL

Release E está implementada en la rama `feat/seo-geo-release-e-authority-citations-indexation` como extensión del panel existente SEO · GEO → Intelligence:

- E1 Indexation & Discovery: estados y resultado IndexNow sin confundir recepción con indexación.
- E2 Entity Presence: registros de perfiles/mapas/directorios con entity match y provenance.
- E3 Reputation & Mentions: tipos diferenciados y fuente trazable; sentimiento no medido por defecto.
- E4 AI Citation Monitoring: observaciones puntuales de mención/cita, fuente, competidor y modelo.

Estado de validación:

- PR #56 abierta, en draft y sin merge;
- HEAD: `df48159a7900e197496eaa5b71e7b62a8f85d91f`;
- CI focalizado: verde;
- preview Vercel: READY;
- revisión visual humana desktop y móvil: aprobada.

Las conexiones externas siguen desconectadas o no medidas hasta disponer de backend/autorización, proveedores definidos e ingestión con provenance. Search Console, Bing Webmaster, IndexNow y crawlers/citas reales no están conectados. Después del merge explícito de PR #56, el siguiente bloque canónico es Project Model Final / Schema Freeze y Platform Layer.
