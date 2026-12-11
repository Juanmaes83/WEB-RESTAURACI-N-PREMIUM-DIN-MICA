Continúa el trabajo en el repo Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA (checkout principal: C:\Users\temp123\repos\restaurant-premium). Responde en español, con tono profesional, crítico y honesto. Separa lo OBSERVADO de lo INFERIDO y verifica en el código o con pruebas antes de afirmar nada.

ESTADO (11/12/2026)
- Cortes M2, N y O 1.ª parte: hechos.
- Corte O, 1.ª parte: clip en reposo por zona y cocina de LÚMINA.
  - PR en borrador #89, rama feature/visita-respira, commit d3ae153.
  - Integrada en review/motores-27-30 (234e489). Vercel dpl_FRuEDaKZG9Eja8BaaL12eyuAtDZu READY sirve 234e489.
  - ESTADO en docs/estado-motores-2026-12-10 (commit 7e9a061).
- Detalle técnico: docs/CLASS-43-IMMERSIVE-VISIT.md, sección «Corte O».
- Créditos: quedan 856. Vídeo ya gastado: 245 de los 245 aprobados (Seedance 2.5, 35 por clip). Cualquier vídeo nuevo necesita presupuesto y modelo aprobados por mí.

SIGUIENTE (en este orden)
1. Corte O, resto, en la misma rama y la misma PR #89:
   a) Día y noche: hoy, desde la sala (de noche), por el arco se ve la terraza al atardecer, y el clip de la terraza es de atardecer. Propón la solución y PREGUNTA si afecta a la dirección visual o al gasto. Opciones: una variante nocturna de la terraza (Nano Banana) o una escena «hora» en el contrato.
   b) Profundidad en Chef, Atmósfera y Origen de la home. Las ranuras de medios están en app-v4.js: ['hero','origin','atmosphere','chef'].
   c) Pendiente observado: la línea oscura dentada en el borde superior del arco de la sala, en móvil. Viene de la máscara de huecos del corte M2 (scripts/immersive-visit/huecos.py), no del clip.
2. Variantes 5.1 a 5.6.
3. Asuntos operativos de ESTADO §7 y §11.

WORKTREES (en C:\Users\temp123\repos\; cada uno tiene un junction node_modules: antes de borrar uno, `cmd /c rmdir node_modules`)
- wt-o: rama wt-o-local; se sube con `git push origin HEAD:feature/visita-respira`.
- wt-review: rama wt-review-local; se sube con `HEAD:review/motores-27-30`.
- wt-docs: ESTADO; se sube con `HEAD:docs/estado-motores-2026-12-10`.
- wt-n (corte N) y wt-m2 (M2): cerrados.

REGLAS (no negociables)
- Todo en borrador y aditivo, sin borrar trabajo previo. No fusionar ninguna PR (en especial la #79). No tocar main ni Producción. La Platform Layer queda fuera.
- Una rama y una PR en borrador por corte, apiladas. Después se integra en review/motores-27-30 con merge normal, conservando los 15 módulos en los conflictos de class4-config.js y class4-runtime-guard.js:
  surfaceSwap, processStory, conveyor, order, xray, turntable, composer, cellar, loupe, menuWall, meter, relight, reservations, ovenToBox, immersiveVisit.
  Se verifica con `node -e "global.window={};require('./class4-config.js')..."` sobre window.RestaurantDefaults.modules.
- Push normal, nunca --force, y sin reescribir historia.
- Los commits terminan con «Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>». El cuerpo de cada PR termina con «🤖 Generated with [Claude Code](https://claude.com/claude-code)».
- Respetar CRLF en JS, CSS, tests, JSON y docs: LF en el índice y CRLF en la copia de trabajo. Los scripts de edición normalizan \r\n y restauran la convención de cada fichero. Ojo: class4-config.js está en LF en los worktrees.
- Pruebas e2e pesadas, una detrás de otra. Cada corte se verifica:
  - en escritorio y móvil, con teclado y con movimiento reducido;
  - en el Studio y su Preview real;
  - con LÚMINA y con MAREA;
  - con red y con recursos locales: `node --import ./tests/support/local-resources.mjs tests/<prueba>.mjs`.
  Después, comprobar el SHA y la ruta en Vercel (MCP get_deployment, slug juanma-espinosas-projects, y web_fetch_vercel_url; proyecto prj_oGQM2I6LpMBdkeIGBYr5jaARJZCd).
  Antes de cada commit, restaurar con `git checkout` los artefactos de las pruebas (output/ y capturas ajenas al corte).
- Imágenes: sólo la familia Nano Banana, nombrando la variante exacta (Nano Banana 3 autorizado para capas). Marcadas DEMO y con PROVENANCE.json. Comprar o recargar, sólo con mi aprobación.
- Antes de cualquier vídeo nuevo, estimar el coste y PREGUNTARME presupuesto y modelo.
- Si una duda afecta al alcance o a la dirección visual, pregunta y sigue con lo que puedas.
- Actualiza ESTADO y el cuerpo de cada PR con cada arreglo, en el momento.
- Rojos de CI que no se arreglan aquí: #68, #79, #84, el intermitente de 2 px de class38 y motion-pilot.
- Ya fallan en la base y no son de ningún corte: class20-regression (class12 y class14 intermitentes), class20-live-integrity, class20-spanish-defaults y class37 Loupe con recursos locales (56/58).
- Privacidad: nunca pongas correo ni datos personales en peticiones externas.
- pip install de opencv: denegado. Usa numpy (scripts/immersive-visit/clip-reg.py).
- La comprobación de seguridad de bash rechaza cadenas con heredoc + rm: escribe los scripts Python en ficheros y ejecuta cada rm por separado.

PRUEBA PRINCIPAL: tests/class43-immersive-visit-e2e.mjs (117/117 en los dos modos). Además: tests/studio-real-preview-e2e.mjs y tests/class20-modules-studio-integration-e2e.mjs.
