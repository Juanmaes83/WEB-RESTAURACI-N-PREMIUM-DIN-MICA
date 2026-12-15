# Continuar desde aquí · 15 de diciembre de 2026

**Rama en GitHub** `integracion/piloto-privado`. El nombre indica la finalidad de pruebas. El repositorio es público. Todos los ejemplos deben usar datos ficticios. El parámetro de la URL no protege datos. No adjuntar credenciales ni datos de clientes.

## Recuperar la entrega sin depender de la máquina anterior

Desde un clon limpio de Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA, ejecutar

    git fetch origin
    git switch -c revision/continuar-piloto origin/integracion/piloto-privado
    git log -1 --oneline
    git diff --stat origin/main...HEAD
    gh pr list

Base al entregar 948b75e. Esta rama reúne el contenido de #176, #177 y #180 y los cambios de las fichas posteriores. Los identificadores de commits y rutas temporales en bitácoras antiguas son históricos. Usar la rama remota de arriba. Los candidatos PostgreSQL #179 y la restauración #178 se mantienen en sus propias ramas. No aplicar SQL en bases existentes.

No fusionar toda la rama a producción. Examinar los cambios de la otra cuenta antes de editar. Para entregar una pieza separada, partir de main actualizado, revisar dependencias y llevar solo sus cambios. Seguir las reglas del repo. No lanzar Actions manualmente. Registrar las pruebas por revisión. No dar por aceptadas pruebas físicas, revisiones de producto o proveedores si solo se ensayó en local.

## Estado y orden de trabajo

| Ficha | Estado | Siguiente comprobación |
|---|---|---|
|01 #176|El responsable comunicó que realizó la prueba en dos ordenadores físicos. El asistente volvió a probar el protocolo simulado.|Registrar el resultado concreto de conflicto, precio, copia e imagen si se necesita la aceptación formal.|
|02 #179|Auditoría y roles en bases desechables.|Validar permisos por local, conservación y gestión de miembros en entorno autorizado.|
|03 #178|Restauración aislada con datos ficticios.|Probar una exportación autorizada y revisar medios y aislamiento.|
|04 #177|Rechazo y retirada de Maps, inventario y foco. Corrección local del clic con Studio abierto.|Revisar todos los proveedores y el fallo de integración con red. Ver PRIVACIDAD-04.md.|
|05|Pendiente de 02–04.|No activar publicación pública.|
|06 #180|Control de agotados, contraste y grabación corregidos en esta rama.|Revisar en Preview y repetir class32 con red. En el ensayo anterior hubo fallos de CDN y Escape.|
|07, 10|Carta navegable y un especial por franja. Ver fichas en docs.|Persistencia real, cambio de hora, revisión de sala.|
|08, 09, 12, 14, 15|Bloqueadas por publicación, impresión o aprobación de cocina.|Revisar dependencias en ese orden.|
|11|Revisión de cocina aplazada por el usuario. Datos por pestaña.|No inferir aptitud. Resolver autenticación y almacenamiento antes de usar datos reales.|
|13|Medición de etapas en memoria.|Sin atribuir ventas ni confirmaciones sin proveedor.|
|16, 17, 18|Voz local simulada, inglés aprobado como idioma, borradores y revalidación por receta, texto ampliado.|Revisión humana de traducciones y accesibilidad real. El idioma aprobado no implica aprobación de los textos.|
|19 y 20|Aplazadas expresamente.|Mantener pendientes.|
|21–25|Laboratorio aislado y pruebas, sin reservas reales. Ver documentos FICHA-21 a FICHA-25.|Esperar 05 y proveedor autorizado. No hay envío de correo, escáner, autorización de sala ni garantía de concurrencia distribuida.|
|26|Siguiente mejora independiente para preparar en privado tras 06 y 07.|Maridaje desde Bodega, dos bebidas disponibles de distinto precio por plato, motivo editable y retirada si se agotan. Medir adiciones sin confundirlas con pedidos confirmados.|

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
