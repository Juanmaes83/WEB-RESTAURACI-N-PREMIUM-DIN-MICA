# Handoff · 28/12/2026, tarde

> **Anexo de detalle.** El documento único es [`PROMPT-MAESTRO-28-12.md`](PROMPT-MAESTRO-28-12.md): si este choca con él, manda aquel.

**Empieza aquí.** Para continuar Food Studio desde otra cuenta de Claude Code. Es el relevo más reciente; sustituye a los anteriores en lo que choque.

El prompt completo para pegar, con todos los lotes, bloques y fases, está en [`PROMPT-MAESTRO-28-12.md`](PROMPT-MAESTRO-28-12.md).

## 1. Estado en una tabla

`main` está en `7ab8b9d`. Todo lo de abajo está **subido a GitHub**, en ramas propias, en borrador y dormido.

| Pieza | PR | Rama | Comprobaciones | Falta |
|---|---|---|---|---|
| Lote A · vídeos de platos | #371 | — | Fusionado | — |
| Lote B · entrada y cuerda | #372 | `escaparates/lote-b-entrada-cuerda` | 1 fallo (ver 3) | Muse. OK visual de Juan ya dado |
| Correcciones de vídeo | #373 | `escaparates/video-redes-musica` | 71 de 71 | Muse y OK visual |
| Lote C · Taller | #374 | `escaparates/lote-c-taller` | 30 de 30 | Muse y OK visual |
| Lote D · celebraciones | #375 | `escaparates/lote-d-celebraciones` | 1 fallo (ver 3) | Muse y OK visual |
| Lote E · sala | #376 | `escaparates/lote-e-sala` | 1 fallo ajeno (ver 3) | Muse y OK visual |
| F1 · pregúntale a tu restaurante | #377 | `escaparates/lote-f1-tu-semana` | 84 de 84 | Muse y OK visual |
| F2 · carné vivo | #378 | `escaparates/lote-f2-carne` | 84 de 84 | Muse y OK visual |
| F3 · la caja que se abre | #379 | `escaparates/lote-f3-caja` | Recién subido; mirar | Muse y OK visual |
| F4 · el sumiller | sin PR | `escaparates/lote-f4-sumiller` (esta) | Sin pruebas todavía | Página, pruebas y documentación |

Recuentos leídos el 28/12 por la tarde. Vuelve a mirarlos: `gh pr checks <número>`.

## 2. Qué toca, en orden

1. **Mirar los PR** y cerrar los fallos del punto 3.
2. **F4 · El sumiller de tres preguntas.** Está empezado en esta rama:
   - `commerce/sumiller.mjs`: reglas puras. Filtra por comida, cuerpo y presupuesto, explica cada motivo y, si no hay vino, dice qué respuesta cambiar con números reales. Probado a mano con `presets/demo/DEMO-BODEGA.json`; **sin** archivo de pruebas.
   - `server/sumiller.mjs`: interruptor `SUMILLER_TEST` y lectura de la carta publicada. **Sin enganchar** todavía.
   - Falta: la ruta `sumiller` en `server/commerce-http.mjs`, junto a `movil-status`; dos campos en `class36-cellar-model.js` y en su Studio (`out`, agotado, y `body`, cuerpo), porque las reglas ya los leen y el modelo aún los descarta; la pantalla `sumiller.mjs` con su inglés, su botón en `mesa.html` y la entrada desde `q.html`; ensayo, pruebas, workflow, documentación y vídeo.
   - Imágenes ya disponibles: `assets/biblioteca/bodega/` (pared y botellas) y `assets/biblioteca/bebidas-vinos/` (copas).
   - Regla: si no hay vino, ofrecer otra búsqueda. Nunca inventar uno. Permitir volver atrás.
3. **F5 · La rueda de los años.** Fotos autorizadas por año en Historia, con selector y lista además del giro. Sin año no se inventa una fecha. Teclado.
4. **F6 · El tocadiscos de las noches.** Cada portada, una noche de Class 23. Empieza en silencio. Al cambiar de disco, parar el anterior y liberar el reproductor. Sin audio se siguen viendo los recuerdos.
5. **Cajas take away personalizables** (encargo nuevo de Juan). Desayuno, pizza, restaurante y asiática, con logo, nombre, datos comerciales, QR y colores. Plan completo en `docs/CAJAS-TAKE-AWAY.md`, en la rama de F3.
6. **El pasillo de los recuerdos.** Aprobado por Juan para la cola el 28/12. Otra forma de ver los recuerdos de Class 23. Plan en [`PASILLO-DE-LOS-RECUERDOS.md`](PASILLO-DE-LOS-RECUERDOS.md).
7. **La hamburguesa al scroll.** Pedida por Juan el 28/12: película que avanza con el scroll y abre la hamburguesa en capas con etiquetas. Amplía Class 26 sin rehacerlo. Juan eligió rodaje propio el 28/12, sin IA; la ficha de rodaje está en el plan. Bloqueada hasta tener las tomas. Plan en [`LA-HAMBURGUESA-AL-SCROLL.md`](LA-HAMBURGUESA-AL-SCROLL.md).
8. Marketing y empresa: más adelante y nunca en este repositorio.

La lista detallada de las piezas está en `docs/LOTES-C-F.md`, en la rama `escaparates/lote-c-taller`.

## 3. Los tres fallos y por dónde seguir

- **#376, `momentos (movil viva)`:** GitHub tardó más de seis minutos en descargar el repositorio. No es de nuestro código. Se arregla con «Re-run failed jobs», que pulsa Juan, o con el próximo push.
- **#375, `celebraciones (paginas-y-panel)`:** `tests/celebraciones-e2e.mjs:45`. En el equipo de GitHub, el botón `+` del plano no se dio por quieto en 30 segundos. En local pasan 13 de 13 en los dos motores. Ya hay un arreglo anterior (`550e347`) que no bastó. Pista: `fiesta-plano.mjs` dibuja en un lienzo con tarjeta gráfica simulada y bloquea la página; bajar la resolución cuando `slow` sube, o dejar de dibujar antes.
- **#372, `entrada-cuerda (motor-de-safari)`:** `tests/entrada-cuerda-e2e.mjs:149`, «cada foto cuelga de la cuerda». Devuelve 1000, es decir, la cuerda no estaba dibujada en esa columna tras tres segundos. En local pasa 20 de 20. Pista: al moverse la lista, `la-cuerda.js` debería redibujar en el propio `scroll`, sin esperar al siguiente fotograma del reloj.

Un push a un PR vuelve a lanzar **todas** sus comprobaciones. Súbelo una vez y completo.

## 4. Qué hace falta en el equipo nuevo

**Obligatorio**

| Qué | Versión usada | Para qué |
|---|---|---|
| Git y GitHub CLI (`gh`) | gh 2.95 | Ramas y PR. Iniciar sesión con la cuenta dueña del repositorio |
| Node.js | 24.14 (GitHub usa 22) | Pruebas |
| Python 3 con Pillow | 3.11 | Catálogo e imágenes |

```
git clone https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA.git
cd WEB-RESTAURACI-N-PREMIUM-DIN-MICA
npm install --no-save --no-package-lock playwright@1.55.0 gsap@3.13.0 @electric-sql/pglite@0.6.3
npx playwright install chromium webkit
pip install pillow
git switch escaparates/lote-f4-sumiller
```

La instalación va en la raíz del repositorio. **Nunca** dentro de un worktree: borra los paquetes de la raíz.

**Solo para ciertas tareas**

| Qué | Para qué |
|---|---|
| Blender 5.2 | Las cajas nuevas y rehacer renders. Con tarjeta gráfica, unos 72 fotogramas en minutos. No hace falta para F4, F5 y F6 |
| ffmpeg | Pasar a MP4 los vídeos de revisión |
| Conector de Vercel en Claude | Variables de Preview y enlaces para revisar |
| Conector de Google Drive en Claude | Leer las auditorías de Muse |

En el mismo ordenador de Juan ya está todo instalado; solo hay que abrir la carpeta e iniciar sesión.

**Qué no está en GitHub, a propósito:** capturas y vídeos de prueba (se rehacen), el paquete de prompts de Juan, las auditorías privadas y los secretos. Nada de eso hace falta para continuar.

## 5. Cómo se trabaja cada pieza

1. Rama desde `origin/main`.
2. Interruptor `X_TEST` en `server/`, que **nunca** enciende en Producción. Página de ensayo con `noindex` y datos ficticios.
3. Español e inglés con `dos-idiomas.js`, y la marca del local.
4. Pruebas puras y de página en Chromium y en el motor de Safari: `node --import ./tests/support/local-resources.mjs tests/<x>-e2e.mjs`, con `MOTOR=webkit` y `FOTOS=<carpeta>`.
5. Mirar las fotos. Grabar un vídeo. Corregir.
6. Workflow, documento de la pieza y filas en `docs/PLAN-UNIFICADO.md` y `docs/RELEVO-28-12.md`.
7. Imágenes nuevas en `assets/biblioteca/<carpeta>` con `PROVENANCE.json` y `.md`. Después, `python scripts/build-demo-presets.py`, y de lo que cambie quedarse solo con `catalogo.json`.
8. En Vercel, la variable de la pieza solo para Preview y solo para esa rama. Un único push, PR en borrador y revisar la Preview.

El mejor modelo para copiar es F3: `caja.mjs`, `caja-ensayo.html`, `tests/caja-e2e.mjs` y `.github/workflows/caja.yml`.

Variables de Preview puestas, una por rama: `VIDEO_PLATOS_TEST`, `ENTRADA_CUERDA_TEST`, `TALLER_TEST`, `CELEBRACIONES_TEST`, `SALA_TEST`, `INSIGHTS_TEST`, `CARNE_TEST` y `CAJA_TEST`. Al fusionar, se apagan.

**Animaciones en equipos lentos:** mover con tiempo real en pasos cortos. Si tres fotogramas seguidos tardan más de 0,2 segundos, saltar al final.

## 6. Reglas de Juan

- Nada se fusiona sin auditoría de Muse, OK visual de Juan y comprobaciones verdes.
- No tocar Producción, migraciones, secretos, cobros, envíos ni datos reales.
- Sin `force-push`, `git stash` a secas, `git add -A` ni lanzar Actions a mano.
- Hiperrealismo en todo, salvo las piezas del Taller. Nada de imágenes con IA sin su permiso.
- Código de otros autores: entender, comprobar licencia, rehacer con código propio y anotar el origen.
- El repositorio es público: ni enlaces privados, ni correos, ni secretos, ni capturas de prueba.
- Todo se suma; no se quita nada. Los archivos con CRLF siguen con CRLF.
- Hablarle en español y con frases cortas. Que intervenga lo mínimo.
- No dar por probado lo que no se ha probado.

## 7. Sin probar

- Ninguna pieza de los lotes B a F se ha visto en un móvil, una tableta o una televisión de verdad.
- F3 no se ha seguido con un pedido de pruebas completo, solo con el ensayo.

## 8. Mensaje para pegar en la cuenta nueva

> Continúas el desarrollo de Food Studio. Abre el repositorio `Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA`, rama `escaparates/lote-f4-sumiller`, y lee entero `docs/HANDOFF-28-12-TARDE.md`. Comprueba el estado real de los PR #372 a #379. Después sigue el punto 2 en orden: arregla los fallos, termina F4, F5 y F6, haz las cajas take away y después el pasillo de los recuerdos. Una rama y un PR en borrador por pieza, con pruebas, capturas, vídeo y documentación. No fusiones nada sin Muse y mi OK visual. Háblame en español y con frases cortas.
