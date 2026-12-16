# Ficha 33 · Fotografías desde el móvil

**Ola 3 · Impacto medio · Esfuerzo 2 de 5 · Medios · Tras 01**

## Qué hace

En Studio › Platos, junto a «Sustituir imagen orbital», el botón **«Foto desde el móvil (recortar y ajustar)»** abre un editor:

1. **Hacer o elegir la foto.** En el móvil abre la cámara trasera (`capture="environment"`).
2. **Validar.** Formato JPEG, PNG o WebP; hasta 15 MB; lado corto de al menos 600 px. Si no cumple, se explica el motivo y no se puede guardar.
3. **Recortar a 1:1**, que es lo que pide el menú orbital, con zoom y encuadre horizontal y vertical.
4. **Corregir la luz**: brillo, contraste y saturación, entre el 50 % y el 150 %.
5. **Retirar el fondo** con vista previa, solo si es **uniforme** (el color de las esquinas, con tolerancia). Se guarda como PNG con transparencia.
6. **Guardar y publicar.** La imagen pasa por el **mismo camino del Studio** (`#dish-media`). Con la Preview en la nube se sube a la nube; en local se queda en este navegador.

- **Se conservan el original y la foto anterior** en la Media Library (`RestaurantMedia`). Sus referencias quedan en `modules.photos.history[idDelPlato]`, con un máximo de 10 entradas por plato.
- **«Recuperar la anterior»** vuelve a publicar la foto anterior por el mismo camino.
- **Cancelar** (o Escape) no guarda ni publica nada.

## Pruebas (15/12/2026)

| Prueba | Con red | Recursos locales |
|---|---|---|
| `tests/photo-editor-33.mjs` (modelo) | 9/9 | — |
| `tests/photo-editor-33-e2e.mjs` (Studio real) | 8/8 | 8/8 |
| `tests/pr-smoke.mjs` | ✅ | — |

## Bloqueos y límites

- **«Abrir la nueva desde otro ordenador»** depende de la Preview en la nube (ficha 01 y Cloud Media). En local, la foto se queda en el navegador donde se editó. Esa prueba no se ha hecho aquí; queda **pendiente de una prueba física con dos equipos y la Preview en la nube**.
- **La foto anterior en modo nube** se guarda descargando la imagen publicada. Si la URL de la nube no permite leerla (CORS), no se guarda y el panel lo indica al recuperar.
- **La retirada de fondos complejos** (con IA) queda fuera: exigiría un servicio externo y la revisión de la ficha 04.

## Cómo revertir

Revertir el commit de fusión. Las imágenes ya publicadas siguen siendo las del plato, y el historial (`modules.photos`) se ignora.
