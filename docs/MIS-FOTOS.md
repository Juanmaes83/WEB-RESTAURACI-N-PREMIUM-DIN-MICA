# Mis fotos · biblioteca de fotos del restaurante

**Qué hace:** cada restaurante tiene una biblioteca de fotos. Cualquier botón «Subir» de imagen del Studio (platos, productores, bodega, visita, relight, etc.) abre primero **«Elegir de Mis fotos o subir una nueva»**. La foto elegida le llega al módulo como si se hubiera subido, así que los módulos no han cambiado.

- **Subir:** arrastrar y soltar, elegir del dispositivo o, en el móvil, «Hacer una foto» con la cámara.
- **Reducción automática:** WebP, con el lado mayor a 1600 px como máximo.
- **Categorías:** platos, cocina, interior, exterior, equipo y productores. Se elige la categoría según el módulo (productores → «Productores», bodega/visita → «Interior»…).
- **Texto alternativo** por foto (para lectores de pantalla y SEO). Viaja con la foto en `input.dataset.photoAlt`.
- Mover de categoría, filtrar y borrar (pide confirmación).
- «Subir desde el ordenador sin guardar en Mis fotos» abre el explorador de siempre.
- Los vídeos no pasan por la biblioteca.
- Para manejar la biblioteca sin elegir para un módulo: botón **Mis fotos** en Studio → Imagen y vídeo.

**Dónde se guarda (v1):** en el navegador del dueño (IndexedDB), separado por restaurante (`?restaurant=`). Cuando la foto se usa en un módulo, se sube a la nube por el camino de siempre del módulo. **Pendiente (v2):** sincronizar la biblioteca entre dispositivos, guardándola en el bucket `restaurant-drafts` con su índice en Supabase.

**Pruebas:** `tests/photo-library-e2e.mjs` (Chrome, página real; 7 comprobaciones). Las fichas 32 (productores) y 33 (editor de fotos) siguen pasando.
