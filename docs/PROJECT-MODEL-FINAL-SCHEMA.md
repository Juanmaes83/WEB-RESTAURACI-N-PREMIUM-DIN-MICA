# PROJECT MODEL FINAL — SCHEMA FREEZE

Estado: IMPLEMENTADO Y FUSIONADO EN `main` MEDIANTE PR #57.

## Objetivo

Congelar el modelo de datos antes de construir Auth, Projects, Cloud Project State, Cloud Media y Preview/Publish. Esta fase no conecta proveedores externos ni convierte IndexedDB en una fuente remota.

## Contrato canónico v5

Cada proyecto persistido usa un único envelope:

```text
format
schemaVersion
projectId
ownerId
name
slug
status
version
createdAt
updatedAt
brand
content
media
menu
motion
productDetail
modules
experiences
seoGeo
publish
extensions
```

Los namespaces son estables. El runtime actual mantiene aliases planos sólo en la proyección de compatibilidad; no se guardan como segundo estado canónico.

- `content`: header, hero, philosophy, origin, atmosphere, chef, visit y footer.
- `menu.dishes`: catálogo de platos y sus referencias de experiencia.
- `media`: referencias y metadatos del proyecto; los blobs locales son cache.
- `modules`: optional, memories, beverages y anatomy.
- `experiences`: circularDishRotator, dishStage, cinematicProductRail, kineticProductSelector y pizzaSliceOrbit.
- `motion`: presets y scrollTraveler.
- `seoGeo`: estado SEO/GEO y evidencia.
- `publish`: reservado para el snapshot/publicación de Platform Layer.
- `extensions`: datos desconocidos preservados durante migraciones, sin crear otro store.

## Migración y normalización

`project-model.js` expone:

- `migrate(input)`: acepta snapshots legacy v1–v4 y produce v5.
- `normalize(input)`: limpia defaults, tipos y namespaces de forma determinista.
- `toRuntime(input)`: proyecta v5 al shape plano que los motores actuales consumen.
- `exportJSON(input)` / `importJSON(input)`: formato versionado y compatible.
- `semantic(input)`: comparación round-trip sin timestamps de auditoría.

La persistencia existente sigue usando IndexedDB/localStorage como resiliencia local. Desde esta fase, el registro de proyecto guardado es v5; el store IndexedDB conserva `id` únicamente como keyPath técnico igual a `projectId`.

## Gate de cierre

```text
LEGACY v1–v4
→ MIGRATE
→ NORMALIZE v5
→ SAVE / LOAD
→ RUNTIME PROJECTION
→ EXPORT
→ IMPORT
→ SAME SEMANTIC PROJECT
```

Cubierto por `tests/project-model.mjs`. Platform Layer queda deliberadamente separado: todavía faltan backend, autenticación, almacenamiento remoto, conflictos y continuidad PC A → PC B. Este documento describe el contrato congelado que debe consumir esa fase.
