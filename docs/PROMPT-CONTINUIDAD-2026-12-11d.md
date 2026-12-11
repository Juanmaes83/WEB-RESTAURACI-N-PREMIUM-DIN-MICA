Continúa el trabajo en el repo Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA (checkout principal: C:\Users\temp123\repos\restaurant-premium). Responde en español, con tono profesional, crítico y honesto. Separa lo OBSERVADO de lo INFERIDO y verifica en el código o con pruebas antes de afirmar nada.

ESTADO (11/12/2026, noche) — lee primero docs/ESTADO-MOTORES-Y-PENDIENTES.md, sección 13.
- Cortes M, M2 y N: hechos. Corte O: hechos el clip en reposo, la cocina de LÚMINA, el arco de la sala (204b134) y el día y noche (b8d2b7a: terraza de noche, contrato `hour`/`variants`, Studio «Hora de la visita»). Falta la profundidad en Chef, Atmósfera y Origen de la home (app-v4.js, ranuras ['hero','origin','atmosphere','chef']; Atmósfera usa hoy la imagen del hero).
- Rama de revisión: review/motores-27-30 en ce92009 (15 módulos; class43 125/125). Vercel dpl_2raqdXJ7LNQqAYghvaSFmuY2ATsT READY sirve ce92009.
- Créditos: 851,75. Vídeo: 245 gastados; un clip nocturno de la terraza (35) necesita aprobación.
- TRAZABILIDAD: #88 y #89 se crearon con base review/motores-27-30 y GitHub las dio por fusionadas. Se sustituyen por PR en borrador apiladas (N sobre feature/visita-conectada, O sobre feature/marea-medios). Una PR de corte NUNCA tiene como base la rama de revisión.
- La CI no corre en review/motores-27-30; Vercel despliega main en Producción automáticamente.

SIGUIENTE (orden pedido por el usuario el 11/12, noche)
1. Documentación corregida (hecho en este traspaso).
2. Recuperar la trazabilidad (PR de N y O) y FUSIONAR DE FORMA SEGURA lo creado y validado: plan de ESTADO §13.4 (PR de integración en borrador review → main con CI completa, rojos arreglados en su rama, pruebas en serie, revisión visual humana, y fusión sólo con el «sí» explícito del usuario; merge commit normal; verificar Producción; rollback preparado).
3. Fase A: profundidad de la home y variantes 5.1–5.6.
4. Fases canónicas C–H (ESTADO §13.5): Platform Layer, Preview/Publish, Release E real, Product Proof V1, C2 Performance y Mobile Studio.

WORKTREES (en C:\Users\temp123\repos\; cada uno tiene un junction node_modules: antes de borrar uno, `cmd /c rmdir node_modules`)
- wt-o: rama wt-o-local; se sube con `git push origin HEAD:feature/visita-respira`.
- wt-review: rama wt-review-local; se sube con `HEAD:review/motores-27-30`.
- wt-docs: ESTADO; se sube con `HEAD:docs/estado-motores-2026-12-10`.
- wt-n (corte N) y wt-m2 (M2): cerrados.

REGLAS (no negociables)
- Todo aditivo, sin borrar trabajo previo. El usuario ha pedido (11/12, noche) fusionar lo validado de forma segura: NINGUNA fusión en main ni despliegue de Producción sin su «sí» explícito a ese paso concreto, tras CI verde y revisión visual. La Platform Layer queda fuera.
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
