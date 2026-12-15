# Continuar desde aquí · 15 de diciembre de 2026 (tarde)

**Fuente de verdad: `main` y las PR abiertas.** La rama `integracion/piloto-privado` (3a59874) queda como histórico. Su contenido está repartido en main (#176–#180) y en la PR de las fichas 07–25. El repositorio es público: solo datos ficticios, sin credenciales ni datos de clientes.

## Qué hay en main

| PR | Ficha | Nota |
|---|---|---|
| #176 | 01 · Conflictos de edición en Preview | Prueba física en dos ordenadores comunicada por el usuario |
| #179 | 02 · Auditoría y roles | SQL **candidato**: no se ha aplicado en ninguna base |
| #178 | 03 · Restauración aislada | Script y prueba con datos ficticios |
| #177 | 04 · Privacidad y servicios externos | Maps con rechazo y retirada. Claude corrigió el CI (Studio tapaba el clic y orden del CSS generado) |
| #180 | 06 · Agotado en un toque | Claude corrigió la prueba de vídeo (esperaba el modelo antes de activar Pedido) |

## PR abiertas de este relevo

- **Fichas 07, 10, 11, 13, 16–18, 21–25** (rama `claude/piloto-fichas-07-25`). Es el código que Codex había guardado solo en el commit de integración, con `[skip ci]`. Va con el workflow `piloto-fichas.yml`. Todo queda detrás de parámetros de ensayo en la URL.
- **Ficha 26 · Maridaje desde la Bodega** (rama `claude/ficha-26-maridaje`). Ver `docs/FICHA-26-MARIDAJE.md`.
- **Ficha 29 · Respuestas a reseñas** (#181, rama `claude/ficha-29-resenas`). Borrador en el Studio que nunca publica. Ver `docs/FICHA-29-RESENAS.md`.

## Reglas que siguen vigentes

- No fusionar sin todas las comprobaciones en verde.
- No aplicar SQL ni tocar Supabase o Vercel sin autorización.
- Pruebas en serie, con red y con `--import ./tests/support/local-resources.mjs`.
- No equiparar una simulación con una validación real.

## Estado y orden de trabajo

| Ficha | Estado | Siguiente comprobación |
|---|---|---|
|01 #176 ✅ main|El responsable comunicó que realizó la prueba en dos ordenadores físicos. El asistente volvió a probar el protocolo simulado.|Registrar el resultado concreto de conflicto, precio, copia e imagen si se necesita la aceptación formal.|
|02 #179 ✅ main|Auditoría y roles en bases desechables.|Validar permisos por local, conservación y gestión de miembros en entorno autorizado.|
|03 #178 ✅ main|Restauración aislada con datos ficticios.|Probar una exportación autorizada y revisar medios y aislamiento.|
|04 #177 ✅ main|Rechazo y retirada de Maps, inventario y foco. CI «integration» en verde tras cerrar el Studio antes del clic y ordenar el CSS generado.|Revisión del inventario por un responsable. Ver PRIVACIDAD-04.md.|
|05|**Bloqueada.** El código de 02–04 está en main, pero 02 necesita aplicar roles en un entorno autorizado y 03 una exportación autorizada. Además pide segundo factor, límites y alertas en Vercel y Supabase.|Requiere autorización del usuario para Supabase y Vercel. No activar publicación pública.|
|06 #180 ✅ main|Control de agotados de platos y vinos; class32 68/68 y vídeo en verde en CI.|Revisión de sala en Preview.|
|07, 10 · PR piloto|Carta navegable y un especial por franja. Ver fichas en docs.|Persistencia real, cambio de hora, revisión de sala.|
|08, 09, 12, 14, 15|Bloqueadas por publicación, impresión o aprobación de cocina.|Revisar dependencias en ese orden.|
|11|Revisión de cocina aplazada por el usuario. Datos por pestaña.|No inferir aptitud. Resolver autenticación y almacenamiento antes de usar datos reales.|
|13|Medición de etapas en memoria.|Sin atribuir ventas ni confirmaciones sin proveedor.|
|16, 17, 18|Voz local simulada, inglés aprobado como idioma, borradores y revalidación por receta, texto ampliado.|Revisión humana de traducciones y accesibilidad real. El idioma aprobado no implica aprobación de los textos.|
|19 y 20|Aplazadas expresamente.|Mantener pendientes.|
|21–25|Laboratorio aislado y pruebas, sin reservas reales. Ver documentos FICHA-21 a FICHA-25.|Esperar 05 y proveedor autorizado. No hay envío de correo, escáner, autorización de sala ni garantía de concurrencia distribuida.|
|26 · PR propia|Implementada: dos bebidas de distinto precio, motivo de sala, copa o botella según el grupo, retirada si se agota y medición local de añadidos. Apagada por defecto.|Revisión de sala de los motivos y de la regla de grupo. Medir 4 semanas.|
|29 · #181|Implementada: borrador por tono y temas, avisos que bloquean (firma, datos de contacto, importes) y copia al portapapeles. Nunca publica ni llama a servicios externos.|Revisión del tono por el local. Medir 4 semanas.|
|27, 28|**Bloqueadas.** 27 (grupos y eventos) va tras la 09 (impresión), que va tras 08 y 05. 28 (encuesta) va tras la 23 real (proveedor de reservas).|Desbloquear la 05.|
|30+|Siguientes en orden, a partir de la 30. Comprobar en el plan el «Tras» de cada una antes de empezarla.|Ver el siguiente paso de abajo.|

## Recorridos de prueba

Arrancar el servidor local de pruebas de la aplicación o usar los tests que ya lo arrancan. Abrir en la misma pestaña para conservar los borradores de sesión.

- /?cocina=ensayo&idioma=en&especiales=ensayo → Studio → Pedido. Usar alias ficticios.
- /?carta=lectura&idioma=en&voz=local&recorrido=ensayo → carta, idioma, audio y medición local.
- /?cloud=1 requiere Preview configurada. No hacer cambios en Supabase ni en Vercel para reproducir los tests simulados.

## Evidencia reproducible

Node 24, Playwright 1.55.0, GSAP 3.13.0, Chromium y FFmpeg. Ejecutar en serie cada nombre X con `node tests/X.mjs` y `node --import ./tests/support/local-resources.mjs tests/X.mjs`. QA_DIR fuera del repositorio para las pruebas que generan evidencias. No añadir capturas a Git. La columna de resultados refleja la última ejecución por ficha, no una batería completa sobre el último commit.

| Pruebas | Ordinaria | Recursos locales |
|---|---|---|
|restaurant-cloud-conflict-unit, restaurant-cloud-conflict-e2e, restaurant-cloud-preview-e2e|OK simulado|OK simulado|
|menu-english-e2e|OK tras corregir recarga que sobrescribía la edición|OK tras corregir|
|reading-voice-e2e, reading-menu-e2e|OK con voz simulada|OK con voz simulada|
|booking-cycle-21, avisos-22, llegadas-23, turno-24, espera-25|OK simulación local|OK simulación local|

Consultar RELEVO-PILOTO-11-18.md y RELEVO-OLAS-2026-12-15.md para pruebas anteriores. Los fallos de las ramas originales no quedan resueltos en GitHub por guardar aquí las correcciones. Las PR siguen separadas y main no se ha modificado en esta entrega.
