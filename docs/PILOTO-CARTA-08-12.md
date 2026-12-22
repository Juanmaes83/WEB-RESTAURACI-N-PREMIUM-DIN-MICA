# Piloto de carta · 17/12/2026

[Plan y aceptación](https://docs.google.com/document/d/1ivIPls2qXT_hgPzpilgNg4HEYGT1d4EaSzidJ5KOyvo/edit?tab=t.1hxp8xlzsy0h) · [PDF, capturas, vídeo y registros](https://drive.google.com/file/d/1O-Md9sxcAsW5jkEXW-WUj4VK0YGwa6wz/view?usp=drivesdk)

## 02 y 05 · Permisos y publicación

La PR #257 pasó 22/22 workflows en 878d783. Se comprobó en el sandbox de Studio que existe restaurant_publish_preview y faltan las relaciones restaurant_project_members, restaurant_revision_log y restaurant_public_release. No aplicar candidatos directamente. En esquema transitorio independiente se adaptaron los checks de #257 y #196, sustituyendo las referencias a public, auth y storage por tablas de prueba y variables por identificadores ficticios. Primero pasó PGlite. Después pasó el ensayo en la base conectada con roles authenticated y anon. Se verificaron editor, publicador, tercero, revocación, publicación, cambio de precio, retorno a versión anterior y apagado. Resultado isolated_checks = passed. ROLLBACK confirmado por ausencia del esquema. Sin datos reales, cambios permanentes ni despliegue.

Falta migración compatible con el esquema actual, dos sesiones de prueba en Studio, un visitante sin sesión, comprobación de caché y reversión del sitio servido. En Edge solo se localizó Atención. La proyección de #196 es un ensayo separado de la ruta de sitio. No habilitar ventas ni anunciar aceptación integral.

## 08, 09 y 12 · Carta sencilla

En una web pública de prueba abrir la ruta de la carta con restaurantSite y carta=lectura. En QR e impresión elegir toda la carta o un plato. El enlace para NFC se puede abrir y copiar. QR de mesa usa la selección. Los dos A4 enlazan la carta completa del mismo local. No incluyen parámetros de sesión ni de seguimiento. Los PDF del ZIP usan localhost y carecen de validez comercial.

La revisión impresa identifica el contenido visible mediante una huella corta. La fecha es la de impresión. El aviso sobre comida sobrante es provisional. La hoja recoge todos los platos, incluso si hay filtro en pantalla. El filtro positivo busca presencia o posibles trazas y las preferencias revisadas. No se puede inferir ausencia. Los datos se leen del ensayo de cocina de la pestaña, aislados por restaurante. No hay publicación compartida de aprobaciones entre dispositivos. No usar con comensales hasta verificar la ficha 11, la proyección pública y el aviso.

## Pruebas y relevo

- Ejecutar node tests/menu-paper-e2e.mjs con Playwright y Chromium. El workflow menu-paper.yml comprueba los PDF con Poppler y ZBar. La API de sitio se simula. El enlace conservó el plato tras cambiar de 18 a 23 euros. Al retirarlo apareció la carta del mismo local.
- Leídos los tres QR desde PDF. Revisado el nombre largo, importe, aviso, fecha y versión. Leche y trazas de soja coinciden con la hoja, el responsable ficticio queda fuera. Al cambiar la receta desaparece la coincidencia.
- Pasaron las pruebas locales de carta sencilla, cocina, horarios y recorrido. Revisar compatibilidad de las PR #245–248 antes de fusionar. Continuar con validación en segundo diseño, papel físico, lectura en móvil externo y control de revisiones de cocina en servidor.
- Juanma y cocina validan las recetas y el texto para llevar comida. El equipo técnico conserva el resto de la aceptación.

## 18/12/2026 · PR #258 · Relevo

Recuperado 82409d9 tras agotar la cuota en la actualización de la rama. Base main b815aa85. #176 y #177 fusionadas. #257 con 22/22 workflows en 878d783, pendiente aceptación conectada con sesiones de Studio. Evidencias recuperadas de #257 y de la ejecución 50216000146 de #258. [Vídeos, capturas, PDF y resultados](https://drive.google.com/file/d/1O3W7kVDughHFQY9LC7tKt73d9hdXP24T/view?usp=drivesdk).

- 08 y 09 pasan a implementadas, pendientes de aceptación. GitHub leyó los tres códigos desde los PDF y comprobó el contenido de la hoja. Los enlaces de los ejemplos son de prueba.
- 12 pasa a parcial. Una revisión con trazas mal formadas impedía abrir la carta. Ahora se valida la estructura y las opciones de la revisión antes de mostrarla o filtrar. Un registro mal formado queda pendiente. No se infiere que un producto esté libre de alérgenos.
- Reproducir con node tests/kitchen-review.mjs y node tests/menu-review-scope.mjs. Pasaron siete casos de datos dañados y aislamiento entre dos locales ficticios con el mismo plato, marca y receta, a 390 y 1280 px. La prueba usa componentes reales de lectura y cocina con un catálogo de prueba. Dos anchos no acreditan dos diseños.
- CI 50215999901 de 82409d9 agotó 9 s buscando Pedidos en special-hours-e2e. Esperar la señal de instalación de Studio en horarios y cocina antes del clic. Verificar la siguiente ejecución automática. Sin relanzamiento manual.
- Equipo técnico · verificar dos sesiones y sitio publicado, comprobar otro diseño y sustitución del registro por pestaña por una proyección pública revisada. Juanma y cocina · validar aviso, recetas y legibilidad en papel antes de distribuir. No desplegar ni fusionar con pruebas o aceptación pendientes.

### Letra grande y seguimiento del 18/12

La ejecución 50216560262 del commit 50211d6 superó el piloto 07–25 y 50216560329 verificó QR y PDF. Recuperado el artefacto 17191355881. En una segunda revisión a 320 px se detectó que el prefijo del selector ocultaba el alérgeno. El selector ahora empieza por el nombre y el estado indica la selección íntegra, el tipo de coincidencia y los pendientes. Prueba repetida con 320 px y letra grande, 390 y 1280 px, incluyendo frutos de cáscara. Comprobados desbordamiento, trazas, aislamiento y recuperación de datos corruptos. [Capturas y vídeo finales](https://drive.google.com/file/d/1e25ULDSRhrCKrK6LLmcsZaWwjTgsZG8t/view?usp=drivesdk). Verificar CI de esta revisión y después contrastar una segunda plantilla. Las revisiones de cocina aún son por pestaña.

### 18/12 · Fichas 11 y 12 · Revisión por versión en laboratorio

Punto de partida 0479d0d (11/11). [Evidencias de dos contextos](https://drive.google.com/file/d/1JKhJeAj46vM1o4RSSgxGv72x4UcRYBmV/view?usp=drivesdk). La carta con restaurantSite ya no consulta las revisiones de la pestaña del visitante. El laboratorio local sin sitio conserva su ensayo. No se ha aplicado el SQL fuera de PGlite.

La tabla candidata solo permite al dueño autenticado registrar una decisión sobre el plato de su versión guardada. El historial conserva el identificador de sesión del usuario (auth.uid), no el alias escrito. Cada decisión es una fila. La retirada prevalece y una nueva versión exige revisar los platos de nuevo, incluso si solo cambió el precio. No se exportan responsable, identificador de autor ni historial. La función de lectura solo está concedida a service_role y exige una publicación existente de esa versión. La ruta de sitio toma el proyecto y la versión de site_publication. No se añade ninguna función de Vercel.

Con cocina=ensayo en el editor de prueba, guardar tras sincronizar la carta. La lectura del servidor queda desactivada por defecto y excluye Vercel Production. RESTAURANT_KITCHEN_REVIEW_TEST se reserva para pruebas tras revisar la migración. Un error de lectura deja el estado pendiente. El ensayo inicial requería recargar. Ver el avance siguiente.

Ejecutar node tests/kitchen-public-pg.mjs y node tests/kitchen-public-e2e.mjs. Pasaron localmente con PGlite, dos contextos de Chromium y transporte simulado, incluida la retirada tras recarga. Comprobados plato sin ingredientes, aislamiento, falta de publicación, revisión obsoleta y autorizaciones. Se verificó en lectura que el sandbox devuelve projectId y draft_version como version. No equivale a sesiones reales.

Siguiente acción técnica · comprobar la CI nueva y compatibilidad del adaptador con #257. Revisar la migración antes de usarla en Preview. Validar sesiones reales y caché. Juanma y cocina · revisar las recetas y los avisos antes de distribuir. Mantener el piloto cerrado hasta la aceptación.

## 18/12 · Retirada sin recargar y recuperación privada · #258

En el ensayo de la carta abierta y visible se consulta la publicación cada 25 segundos. Si cambia de versión, se agota el plazo de 7 segundos o falla la red, las revisiones pasan a pendientes. Al reabrir se vuelve a consultar. No se refrescan las recetas ni los precios de una versión nueva. El editor recupera la última decisión del propietario por proyecto, plato y versión. No persiste el alias. El autor corresponde a la cuenta identificada por auth.uid().

[Capturas, vídeos y registros](https://drive.google.com/file/d/1AY4onFV2LI4xfd2RcbWhyGMan3JB4PVq/view?usp=drivesdk). Dos contextos Chromium y PGlite con transporte simulado. La retirada desapareció de la carta en 24,863 y 24,825 segundos. Se comprobó reapertura del editor, nueva aprobación, error 503 y estado pendiente. Pasaron kitchen-public-pg, kitchen-public-e2e, kitchen-review y menu-review-scope. El workflow menu-paper.yml ya incluye estas pruebas. La copia local parcial carece de index.html. Tras apuntar al Chromium local y recuperar el test de lectura, kitchen-review-e2e, reading-menu-e2e y menu-paper-e2e requieren contrastar su resultado en CI.

Comprobadas en lectura las columnas y tipos de proyectos y publicaciones en el sandbox. Sigue sin tabla de revisiones. El candidato SQL está limitado a bases desechables. No aplicado. Siguiente paso técnico · preparar migración reversible y probar propietario, tercero y visitante en Preview. Medir caché y coste de recuperar el sitio completo, diez cambios consecutivos y A4. Juanma y cocina revisarán recetas y avisos antes de distribuir. Sin aceptación comercial.

### Corrección de apertura y ensayo conectado

La ejecución 50232237562 de 5ac6f86 agotó la espera del primer guardado. Para evitar que el evento toggle tardío borre los primeros cambios, se observa la apertura antes de editar y se bloquean los campos hasta recuperar el estado. Si falla la lectura, cerrar y abrir para reintentar. Repetición local correcta en 24,966 segundos. El test comprueba el alias antes del guardado y registra el mensaje de error.

En el proyecto restaurant-premium-sandbox se probó el candidato en una transacción con esquema aislado qa_kitchen_5ac6f86, tablas de prueba, funciones de identidad ficticias y roles authenticated, anon y service_role. Primero pasó en PGlite. Después en Supabase se comprobó la aprobación, denegación de lectura y escritura a un tercero, RPC restringida, retirada y denegación anónima. Resultado isolated_checks = passed. ROLLBACK verificado por ausencia del esquema y de la tabla pública. No se ha aplicado una migración permanente ni se han utilizado sesiones reales.

## 21/12 · Carta desactualizada: impresión bloqueada · #258

Si la publicación abierta devuelve 404, cambia de proyecto o cambia de versión, la carta abierta ya no es la vigente. restaurant-cloud-preview.js devuelve {stale:true} en esos tres casos y mantiene [] para un error temporal (red o 5xx), que solo retira las aprobaciones. En kitchen-review.mjs, si la respuesta vigente no está abortada y es stale, se vacían las aprobaciones, se marca dialog.dataset.outdated='true', se emite restaurant:publication-changed y se detienen las consultas hasta recargar. menu-paper.mjs oculta la carta y el panel, desactiva «QR e impresión» y el filtro, vacía la hoja, quita printing-menu y muestra el aviso con «Actualizar carta» (location.reload()). Tras generar el QR se vuelve a comprobar dialog.dataset.outdated antes de imprimir.

tests/kitchen-public-e2e.mjs cubre ambos casos: tras un 503 la carta no queda marcada como desactualizada; tras un 404 se muestra el aviso, la hoja queda vacía, el botón de impresión desactivado y window.print no se ejecuta; al actualizar con la publicación de nuevo disponible vuelve la carta. Sin el arreglo la prueba falla en el botón «Actualizar carta». Pasaron en local kitchen-public-pg, kitchen-public-e2e, kitchen-review, kitchen-review-e2e, reading-menu-e2e, menu-review-scope y menu-paper-e2e. Pendiente la CI, las diez publicaciones consecutivas y las sesiones reales. Juanma y cocina siguen pendientes de revisar recetas y avisos.

## 21/12 · Diez publicaciones consecutivas · #258

tests/kitchen-public-ten-e2e.mjs publica las versiones 2 a 11 de la misma carta con PostgreSQL real (PGlite) y abre cada una como visitante en Chromium. Cada versión cambia la receta, el precio (21 a 30 €, «Crema piloto 1» a «Crema piloto 10») y alterna Leche y Soja. La consulta pública toma la última publicación por draft_version descendente con límite 1. Por versión comprueba: la copia abierta de la versión anterior queda marcada como desactualizada, sin impresión y con la hoja vacía; el enlace del QR es el mismo en las diez (sin versión); nombre y precio de la hoja; una sola revisión; el alérgeno de la versión y no el de otra; y que las diez revisiones sean distintas. Guarda 20 PDF A4 (carta y alérgenos).

Resultado local: PASS con las diez publicaciones y 20/20 PDF de una página con el texto esperado. Sin el arreglo de la carta desactualizada la prueba falla en la versión 3. En menu-paper.yml el nuevo paso valida los 20 PDF con pdfinfo, pdftotext y zbarimg contra el enlace permanente. zbarimg no está instalado en el entorno local, así que la lectura de los QR queda para la CI. Pendientes: sesiones reales, caché, migración SQL del sandbox y la revisión de recetas y avisos por Juanma y cocina.

## 21/12 · Sesiones reales y caché · #258

Con permiso de Juan se aplicó el candidato `restaurant_kitchen_reviews.sql` al sandbox como migración con nombre, se crearon dos usuarios ficticios y se retiró todo al terminar (tabla, función, registro, usuarios, proyecto y publicaciones de prueba).

Resultado con sesiones reales: el propietario registra la revisión de un plato con ingredientes y publica; un plato sin ingredientes o una versión futura se deniegan; un tercero no inserta, no lee ni publica; la clave pública sin sesión no lee ni inserta; `restaurant_kitchen_public` solo la ejecuta `service_role`. La sesión anónima no se pudo probar: el proveedor está desactivado en el sandbox.

Caché en la Preview de Studio (con `RESTAURANT_KITCHEN_REVIEW_TEST=1` solo en la rama, ahora a `0`): `/api/quotes` devuelve `no-store` y `MISS`; en tres versiones publicadas la primera petición posterior ya trae la nueva; la retirada se ve en la primera petición; los estáticos llevan `max-age=0, must-revalidate`.

**Fallo encontrado:** con `?carta=lectura` la carta se abre sola antes de que `kitchen-review.mjs` registre su oyente, así que no vigilaba la publicación y la retirada solo llegaba al recargar (60 s sin cambio en la Preview). `watchPublication` ahora arranca si el diálogo ya está abierto; con el módulo corregido la retirada llegó a la carta abierta en unos 27 s. `tests/kitchen-public-e2e.mjs` registra un segundo vigilante tardío y falla sin el arreglo. Commit `f524952`, CI 15/15.

**Falta:** desplegar la Preview con el arreglo y repetir; decidir si la migración pasa a `supabase/migrations/` con su reversión; borrar en Vercel la variable de prueba; recetas, avisos y papel A4 real. Estado general en [ESTADO-2026-12-21.md](ESTADO-2026-12-21.md).

## 21/12 noche · Carta abierta por URL en la Preview redesplegada · #258

Con permiso de Juan: el candidato `restaurant_kitchen_reviews.sql` se aplicó al sandbox solo durante la prueba, `RESTAURANT_KITCHEN_REVIEW_TEST=1` en la rama y la Preview se redesplegó desde `0545217` (incluye el arreglo `f524952`). Restaurante, usuario y publicación ficticios, aparte del restaurante de prueba de Juan. Los dictámenes se escribieron con la identidad del propietario ficticio, pasando por la política de la tabla.

**Validado**
- Con `?restaurantSite=…&carta=lectura` la carta se abre sola. El plato aprobado muestra «Contiene · Leche» y «Posibles trazas · Soja»; los otros cinco, «Pendiente de revisión de cocina».
- **Retirada sin recargar, con la carta abierta por URL:** dos veces, a unos 8,5 s y 22,5 s. La nueva aprobación apareció a unos 16,5 s. La página no se recargó en ningún momento (marca en `window` intacta). Antes del arreglo no llegaba nunca sin recargar.
- Los tiempos dependen del momento del ciclo de consulta y comparan el reloj de la base con el del navegador: son aproximados.

**Retirado al terminar:** tabla, función y los dos registros de migración; restaurante, publicación, dictámenes y usuario ficticios; bypass temporal de Vercel (revocado y comprobado); variable de la rama otra vez a `0` y Preview redesplegada con ella. El sandbox vuelve a 3 proyectos, 1 publicación y 2 usuarios.

**No probado:** revisión de recetas y avisos por Juanma y cocina; papel A4 real; visitante en otra región o detrás de un proxy. Sigue pendiente decidir si la migración pasa a `supabase/migrations/` y borrar la variable de la rama.

## Dormida en Producción (Lote A, 22/12/2026)

- **Interruptor apagado por defecto:** el filtro «Información de cocina», «QR e impresión» y las hojas A4 solo se montan en la carta si `window.RestaurantKitchenPaper` es `true`. Lo pone la carta publicada solo cuando el servidor envía `kitchen`, y eso exige `RESTAURANT_KITCHEN_REVIEW_TEST=1` y no estar en Producción. Se eligió este interruptor y no un parámetro de URL para que el QR impreso no lo arrastre.
- **Probado:** `tests/menu-paper-e2e.mjs` comprueba que, sin el interruptor (demo y carta publicada sin `kitchen`, como en Producción), no aparece ni la hoja ni el botón.
- **Sin migración:** `restaurant_kitchen_reviews` sigue como candidata en `supabase/candidates/`. No se aplica en Producción.
- **Queda a la vista:** en Studio, el ensayo de cocina sigue detrás de `?cocina=ensayo`, como ya está en `main`. En Producción, si el dueño lo abre a propósito, la consulta a la tabla candidata falla con «No se pudo recuperar la revisión» y no se guarda nada. No afecta a la carta pública.
