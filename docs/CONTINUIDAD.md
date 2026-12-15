# Continuidad · Restaurant Studio

Juanma y ChatGPT trabajan sobre el mismo producto. Claude Code u otra IA debe revisar esta bitácora, main y las PR abiertas antes de tocar una ficha. Usar una rama propia y coordinar cambios coincidentes. No guardar credenciales ni datos de clientes.

## Relevo del 15 de diciembre de 2026 · base cac0715e

- Leer primero main, sus PR abiertas y la última entrada. Las notas iniciales de la ola 0 son históricas. #176, #177, #178, #179 y #180 ya están integradas. Los resultados de CI corresponden a sus ramas. El commit de integración consultado no tenía ejecuciones propias.
- 01 pendiente en dos equipos físicos. 02 en codex/02-sesiones-revocacion. El candidato de #179 comprobaba el usuario pero omitía el estado anónimo en los permisos indirectos y en la gestión de miembros. Se mantiene la comprobación directa del dueño para INSERT RETURNING. Las rutas de medios exigen dos UUID canónicos. No hay migración.
- Ejecutar Preview revision audit en esta PR sobre PostgreSQL desechable. El archivo supabase/checks/restaurant_project_roles.sql simula Auth y Storage con rollback. Comprueba sesiones anónimas para dueño, editor y publicador, alta de medios por editor, rechazo al publicador y pérdida de lectura y escritura tras revocar. Consultar resultado y SHA en la PR. Juanma debe validar la matriz de permisos en un entorno autorizado antes de promover el candidato.
- 03 pendiente de restauración con medios en copia autorizada. 04 vídeo y PNG de Actions 49559335324 revisados. El título invade el mapa en escritorio. Corregir por separado. 05 espera entorno de pruebas. 06 vídeo y capturas de Actions 49557717311 revisados, se ve el control Agotado · reactivar. Juanma debe confirmar el cambio de disponibilidad en servicio.
- Coordinar con Claude antes de editar el piloto #182 o la ficha 61 de #188. No cerrar fichas basándose solo en simulaciones.

## Protocolo de relevo

1. Revisar main y la última entrada. Continuar por la primera ficha pendiente con requisitos satisfechos.
2. Registrar en cada entrega la ficha, archivos, prueba reproducible, resultado, limitaciones, revisión visual y siguiente acción. Un bloqueo se anota y se pasa a la siguiente tarea independiente.
3. No equiparar dos contextos simulados con dos máquinas reales. No publicar ni fusionar con comprobaciones ausentes, pendientes o fallidas. Mantener el trabajo en la PR para que otra cuenta pueda retomarlo.

## 15 de diciembre de 2026 · Inicio

Base main 948b75e. Las PR abiertas 172 y 173 afectan a Chromatic. Ficha 01 en curso. El adaptador de Preview usa control optimista por versión, pero la edición simultánea necesita una prueba de conflicto con imagen y precio. La clonación por CLI falló por certificado. Se leen archivos en GitHub con la revisión fijada. Próximo paso: reproducir el caso en Chromium con el código de Preview y un servidor simulado.

## PR #176 · Recuperación de conflictos

Implementado en restaurant-cloud-preview.js. La respuesta vacía y el error 40001 abren un diálogo con copia local JSON, vuelta a la edición y recarga confirmada. La copia contiene referencias, no los archivos. El 503 sigue el flujo ordinario de error. Sin cambios en producción ni en la base.

- Prueba local correcta con Node 24, `node tests/restaurant-cloud-conflict-unit.mjs` (tres casos) y comprobación de sintaxis. El binario local de Chromium falta y Chrome remoto no accede al servidor local.
- GitHub Actions 49527239368 falló al instalar Playwright 1.55.1 en Ubuntu 26.04. Repetir con Ubuntu 24.04. Para reproducir con Chromium instalado por Playwright, ejecutar `QA_DIR=qa-preview node tests/restaurant-cloud-conflict-e2e.mjs` y `node tests/restaurant-cloud-preview-e2e.mjs`. Buscar el artefacto preview-conflict, con PNG y WebM, en la ejecución de la PR.
- Juanma · revisar en Preview, /?cloud=1, mismo proyecto en dos equipos. Guardar 19 € y una imagen desde A. Intentar guardar 17 € desde la versión anterior en B. Descargar copia, cancelar y volver a abrir el diálogo. Recargar y verificar 19 € e imagen. La copia debe conservar 17 €. No cerrar la ficha sin esta prueba.
- 02 y 03 · las pruebas SQL de supabase/tests cubren aislamiento e inmutabilidad. Faltan roles diferenciados, auditoría y restauración en copia aislada con medios. No hay base de pruebas conectada en esta sesión. No aplicar migraciones en producción.
- 04 · trabajo independiente en codex/ola-0-privacidad-04. Revisar docs/PRIVACIDAD-04.md en esa rama. 05 espera 02–04.
