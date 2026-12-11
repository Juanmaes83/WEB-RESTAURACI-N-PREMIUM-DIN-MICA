# Class 38 · Muro de la carta: traspaso de trabajo en curso

Estado al 2026-12-10. Rama `feature/muro-carta`, creada desde `origin/main` (388e48a) con `test/recursos-locales` (7ba32df) incorporada. **Trabajo en curso: todavía no hay motor, Studio ni prueba.**

## Hecho

- `class38-menu-wall-model.js`: modelo puro (UMD, `window.RestaurantMenuWallModel`). Contiene `normalize(raw, dishes)`, `ready`, `arrange` (sin vecinos repetidos), `rotateRow`/`rotateCol`, `place` (posición y copia en el borde), `spring` (muelle), `landing` (lanzamiento redondeado a un paso), `velocity` (últimos 100 ms), `axisOf` (umbral de 6 px) y `tagSide`. No hay prueba unitaria todavía.
- `assets/menu-wall/marea/`:
  - seis vistas frontales, copiadas de `synced-catalog` y `conveyor`, porque esos recortes no están en main;
  - seis vistas a tres cuartos **generadas para la demo** con Higgsfield · Nano Banana 3 (0,5 créditos cada una, 3 en total), en `*-tres-cuartos.webp` a 720×720 RGBA.
  - La procedencia completa (prompt, parámetros, referencia, URL del resultado y sha256) está en `PROVENANCE.json`.

## Dirección de arte acordada

| Marca | Vista frontal (reposo) | Segunda vista (hover) | Origen |
|---|---|---|---|
| LÚMINA (por defecto) | `assets/depth-carousel/dish-0N.webp`: plato visto desde arriba, 820² | `assets/depth-carousel/dish-0N-food.webp`: la comida sin el plato, misma cámara | Propio, reutilizado |
| MAREA (preset) | `assets/menu-wall/marea/<plato>.webp` | `assets/menu-wall/marea/<plato>-tres-cuartos.webp` | Frontales propios; segundas vistas generadas (demo) |

- El fondo del muro es el papel de la marca: LÚMINA `#ece6da` y MAREA arena, cerca de `#e6dac6`.
- La etiqueta es blanca y lleva nombre y precio. En la última columna se gira hacia la izquierda.
- Cada figura lleva una sombra de contacto.
- Incoherencia previa que hay que señalar en la PR: los presets MAREA-ORDER, CONVEYOR y CLASS06 reutilizan fotos de LÚMINA con otros nombres. Por ejemplo, «Arroz seco de sepia» enseña la lubina.

## Pendiente (en orden)

1. **`class38-menu-wall-engine.js`** (`window.RestaurantMenuWall`): sección `#menu-wall` insertada antes de `#visit`. Patrón build/unmount/refresh con passToken y firma, y refresco con `restaurant:config-applied`.
   - Mecánica de street-drop:
     - El arrastre empieza a más de 6 px; el eje dominante decide si se mueve la fila o la columna.
     - Mientras se sujeta, muelle rígido HOLD; la línea da la vuelta sin fin, con una copia en el borde.
     - Al soltar, la velocidad de los últimos 100 ms proyecta `landing`, muelle blando SETTLE y consolidación con `rotateRow`/`rotateCol`.
     - Empezar a arrastrar en el otro eje devuelve primero a su sitio la línea que se movía.
     - Mientras algo se mueve no hay hover ni etiqueta; vuelven al asentarse.
     - Las flechas del teclado mueven la fila o la columna de la figura enfocada.
     - En táctil solo se captura el arrastre horizontal, el vertical hace scroll y el toque abre.
     - Un clic sin arrastre abre `RestaurantProductDetail.open(dishId)`.
     - En móvil caben unas tres figuras por fila y no hay etiqueta.
     - Con `prefers-reduced-motion`, las líneas saltan sin animación.
   - Las segundas vistas se cargan en diferido.
2. **`class38-menu-wall-studio.js`**: panel `data-panel="menuWall"`. Incluye:
   - el interruptor de publicar;
   - los textos;
   - filas y columnas;
   - colores y `showPrice`;
   - por plato, la subida de la vista frontal y de la segunda vista, con Media Library en el espacio `project/menu-wall/<marca>`;
   - el botón «Ver en el muro».
3. **`styles-v38.css`**.
4. Bloque **`modules.menuWall`** en `class4-config.js`: LÚMINA, `enabled:false`, `dish-01`…`dish-06` con depth-carousel y rejilla de 3 × 8. Respetar los finales de línea del archivo; comprobarlos con `file` antes de editar.
5. Cargador en **`class4-runtime-guard.js`**: `loadMenuWall` y `loadMenuWallStudio`, más la entrada en `RestaurantProgressiveRuntime`.
6. **`presets/MAREA-MENU-WALL.json`**: parte de MAREA-SYNCED-CATALOG y añade m-04 pescado, m-05 croquetas y m-06 tartar con **precios de demo marcados como tales**.
7. **`tests/class38-menu-wall-e2e.mjs`**: el muro está apagado por defecto. Además, comprobar:
   - publicar, arrastrar fila y columna, lanzamiento, envoltura, hover y etiqueta, teclado, toque en móvil y ficha;
   - el preset MAREA, la recarga tras «Guardado» y el encuadre en escritorio y en móvil, con capturas.
   - Ejecutarlo de dos formas:
     - `node --import ./tests/support/local-resources.mjs tests/class38-menu-wall-e2e.mjs`
     - con red real.
   - Anotar los resultados por separado, junto con el commit.
8. Regresiones del Studio en los dos modos: `class21`, `studio-real-preview`, `project-model` y `class20` (este último ya falla en main).
9. `tests/record-menu-wall-video.mjs`, `docs/CLASS-38-MENU-WALL.md` y `.github/workflows/class38-menu-wall.yml`.
10. Abrir la PR en borrador con un inventario de medios: qué se reutilizó, qué se generó y qué falta. Después, llevarla a `review/motores-27-30`, probar allí también el Pedido dentro de la ficha, comprobar que Vercel está READY y actualizar `docs/ESTADO-MOTORES-Y-PENDIENTES.md` (4.7 HECHO).
