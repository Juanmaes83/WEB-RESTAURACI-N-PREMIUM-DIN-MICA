# Ficha 32 · Productores y procedencia

**Ola 3 · Impacto medio · Esfuerzo 1 de 5 · Contenido · Tras 07**

## Qué hace

- **Sección «Productores»**, justo después de la sección Origen: cada productor tiene nombre, procedencia, historia breve, foto y los platos que llevan su producto.
- **En la ficha del plato**, bloque «Productor» con el enlace «Conocer a…», que lleva a su ficha en la sección.
- **Del productor al plato**: «Ver *plato*» abre la ficha del plato. Usa el mismo evento que la Ruta dorada (Class 45), `restaurant:class6-open-dish`.
- **Ubicación autorizada:** la ubicación exacta solo se publica si el local marca «El productor autoriza publicar la ubicación exacta». Si no, se ve solo la **zona** (comarca o región).
- **Sin mapa externo ni coordenadas.** La ficha 04 pide consentimiento para servicios de terceros, así que la navegación «mapa ↔ carta» se hace entre la sección y las fichas, no con Google Maps.
- **Al eliminar un productor**, el plato sigue disponible y no queda ningún enlace roto: el enlace solo se pinta si su ficha existe.
- **Apagado por defecto.** Se activa en Studio → «Productores» → «Mostrar productores en la web». Apagado, no descarga nada salvo con el Studio abierto.
- **Fotos:** solo `https://`, `assets/…` o `data:image`. Los derechos de uso los declara el local.

## Datos

`modules.producers = {enabled, title, list:[{id, name, zone, place, placeApproved, story, photo, dishes[]}]}`

## Archivos

- `restaurant-producers.js`: modelo puro, sección pública, bloque en la ficha y panel del Studio.
- `class4-runtime-guard.js`: `loadProducers` (al activarlo o al abrir el Studio).
- `tests/producers-32.mjs`: modelo, 9 casos.
- `tests/producers-32-e2e.mjs`: página real, 9 comprobaciones.
- `.github/workflows/producers-32.yml`.

## Pruebas (15/12/2026)

| Prueba | Con red | Recursos locales |
|---|---|---|
| `tests/producers-32.mjs` | 9/9 | — |
| `tests/producers-32-e2e.mjs` | 9/9 | 9/9 |

## Pendiente

- Datos reales de productores y su autorización escrita para publicar la ubicación exacta.
- Si se quiere un mapa, va detrás del consentimiento de la ficha 04 (módulo Ubicación).
- Enlazar desde la carta sencilla (07, #182) cuando esté en main.
