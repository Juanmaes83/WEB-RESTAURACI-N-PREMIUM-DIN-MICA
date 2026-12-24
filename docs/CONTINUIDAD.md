> **17/12 · PR #257**. [Auditoría vigente](AUDITORIA-PILOTO.md). Ficha 02 en Proyecto → Equipo y permisos para el propietario. Probar con dos cuentas y un tercero ajeno antes de aceptar. Candidatos SQL sin aplicar. 06 pasa 68/68 dos veces. Siguiente paso independiente en 05, verificar publicación y reversión con visitante anónimo. Revisar #196 antes de editar.

> **17/12/2026 · [Auditoría de 70 fichas y piloto](AUDITORIA-PILOTO.md)**. Prevalece sobre las notas históricas. Acceso al sandbox recuperado. Restauración aislada repetida en 5 ms. Falta copia autorizada del piloto. No duplicar #255, #256 ni zernflow #8.

# Continuidad · Restaurant Studio

> Relevo vigente en [RELEVO-ACTUAL.md](RELEVO-ACTUAL.md). Las entradas siguientes son históricas.

Juanma y ChatGPT trabajan sobre el mismo producto. Claude Code u otra IA debe revisar esta bitácora, main y las PR abiertas antes de tocar una ficha. Usar una rama propia y coordinar cambios coincidentes. No guardar credenciales ni datos de clientes.

## Protocolo de relevo

1. Revisar la rama codex/ola-0-continuidad y la última entrada. Continuar por la primera ficha pendiente con requisitos satisfechos.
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

## 15 de diciembre de 2026 · Claude Code (tarde)

Arreglos en las PR de Codex:
- #180: prueba de vídeo de agotados.
- #177: el Studio tapaba el clic y el orden del CSS generado.

Fusionadas con todo en verde: #176–#180, #181 (29), #183 (26), #184 (32), #186 (37) y #187 (56).

Abiertas: #182 (piloto 07–25 con CI), #185 (33) y #188 (61, borrador por ser de la ola 5). Cada ficha tiene su `docs/FICHA-NN-*.md` con pruebas en los dos modos (red y `local-resources`) y su workflow. Bloqueos y siguiente paso en [RELEVO-ACTUAL.md](RELEVO-ACTUAL.md).

Fallos de CI vistos que **no eran del código**: la instalación de Chromium (apt, código 100) y «Install browsers» colgado. Se relanzaron integrando main en la rama, sin lanzar Actions a mano.

