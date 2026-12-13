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

## Corrección 13/12/2026 · las ediciones se perdían a partir de la segunda recarga

**Síntoma (en producción).** Una edición del Studio (nombre de un plato, titular, Scroll Traveler, SEO…) sobrevivía a la primera recarga. Las siguientes se perdían al recargar: volvía el valor guardado la primera vez.

**Causa.** La app guarda `{config: <runtime>}` y al cargar lee `toRuntime(guardado).config`. Fallaban dos cosas:
1. Los espacios v5 `content`, `menu` y `format` acababan en `extensions`. Desde `61f94e8` (11/12), `toRuntime` devuelve las extensiones a `config`, así que el config de runtime llevaba la copia de la carga anterior. Al guardar, `normalize` prefería `menu.dishes` y `content.*` antes que `dishes` y `hero`, que son las ediciones reales.
2. Varios valores van dos veces en el config: `scrollTraveler` y `motion.scrollTraveler`, `beverages`/`anatomy` y `modules.*`, `pizzaSliceOrbit`/`circularDishRotator` y `experiences.*`, `seo` y `seoGeo`. Ganaba la copia v5, que no es la que edita la app.

**Corrección** (`project-model.js`):
- Un config de runtime nunca es dueño de `content`, `menu` ni `format`. Se descartan al guardar, ni se guardan en `extensions` ni vuelven a `config`, también en proyectos ya guardados con esa copia.
- En los valores dobles gana la copia que edita la app:
  - la clave propia en `scrollTraveler`, `beverages`, `anatomy`, `pizzaSliceOrbit`, `circularDishRotator` y `seo`;
  - `modules.memories` y `experiences.kineticProductSelector`, que siguen como estaban.

**Pruebas:**
- `tests/project-model.mjs`: tres ciclos de editar, guardar y recargar; una pestaña con el config ya contaminado; un guardado antiguo; cada ruta doble. Falla con el modelo anterior.
- En el navegador, contra `main`: la 2.ª y la 3.ª edición se perdían. Con la corrección se conservan las tres.
