# Relevo · 28/12/2026 · para seguir con otra cuenta de Claude o con Codex

> **Actualización 28/12.** El lote B avanzó después de esta copia. Consultar el commit 1ee9375 de #372 antes de continuar. Cuerda parcial con pared fija, pinzas y recuperación. Chromium local 52/52. Pendiente incorporar esa revisión a C cuando proceda. El fallo remoto de class51-studio-nav en #371 no se reprodujo en B (42/42 en cada modo). Sin aprobación de Muse.

Orden de Juan del 28/12: «todo tu trabajo quede subido y guardado en GitHub» y, cuando él avise, un relevo para que otra IA continúe. **Este archivo es ese relevo y se mantiene al día en cada paso.** Empieza por aquí.

## 1. Qué es esto
Food Studio: una web que crea la web, la carta, el QR, los pedidos y las reservas de un restaurante. JavaScript sin framework ni `package.json`, páginas estáticas en Vercel y un servidor pequeño en `/api/quotes` (`server/`). Todo lo nuevo nace **dormido**: una variable `…_TEST` lo enciende en la Preview de su rama y el código impide encenderlo en Producción.

## 2. Reglas de Juan que no se negocian
- **Nada se fusiona sin la auditoría de Muse y el OK de Juan**, lote a lote y con todas las comprobaciones en verde.
- No tocar Producción, secretos, cobros ni datos reales. No aplicar migraciones en Producción.
- Nunca `git push --force`, `git stash` a secas ni `git add -A`. No relanzar Actions a mano. Nunca `npm install` dentro de una carpeta de trabajo.
- Mantener el fin de línea de cada archivo. Todo lo nuevo se suma; no se quita nada.
- No generar imágenes ni vídeos con IA sin su permiso. Toda imagen, vídeo o sonido nuevo va a `assets/biblioteca` con catálogo y procedencia.
- **Hiperrealismo en todo.** Lo dibujado solo se permite en un módulo propio, el Taller de Animaciones.
- **Dos idiomas y una sola marca (Juan, 28/12).** Todo módulo e integración va en **español e inglés**, como la plataforma, y usa su estilo: colores, letra, botones y marca del local. Piezas comunes: `dos-idiomas.js` y las variables `--studio-*` y `--serif`. Se prueba en los dos idiomas.
- Código de otro autor: primero entender cómo funciona (REA), tomar solo la pieza marcada (SCULPT), comprobar la licencia, rehacerla y anotar el origen. Sin licencia no se copia.
- El repo es **público**: ni auditorías de otros repos, ni canvas de empresa, ni enlaces de acceso, ni claves.
- Hablar a Juan en español, con frases cortas.
- Muse escribe en el documento madre de Google, sección «AUDITORÍAS DE MUSE PARA CLAUDE — buzón único». Se lee, se aplica y se anota en [`BUZON-MUSE.md`](BUZON-MUSE.md). Sin esa nota, no está aplicada. El enlace lo da Juan.

## 3. Dónde está cada cosa
**La versión buena de este relevo es la de la rama `escaparates/lote-c-taller`:** contiene los lotes A y B y lo empezado del C.

| Qué | Dónde |
|---|---|
| **Correcciones de Juan en cola (lo primero)** | [`CORRECCIONES-JUAN-28-12.md`](CORRECCIONES-JUAN-28-12.md) |
| Lote C, Taller de Animaciones: diseño y lista | [`TALLER-DE-ANIMACIONES.md`](TALLER-DE-ANIMACIONES.md) |
| Plan y registro de todo lo hecho | [`PLAN-UNIFICADO.md`](PLAN-UNIFICADO.md) |
| Auditorías de Muse y órdenes de Juan | [`BUZON-MUSE.md`](BUZON-MUSE.md) |
| Qué falta para terminar y vender | [`QUE-FALTA-22-12.md`](QUE-FALTA-22-12.md) |
| Qué se puede enseñar y qué no prometer | [`QUE-ENSENAR-Y-QUE-NO-PROMETER-23-12.md`](QUE-ENSENAR-Y-QUE-NO-PROMETER-23-12.md) |
| Qué hay en el Studio | [`INVENTARIO-STUDIO-28-12.md`](INVENTARIO-STUDIO-28-12.md) |
| Ramas que no se borran y por qué | [`INVENTARIO-RAMAS-27-12.md`](INVENTARIO-RAMAS-27-12.md) |
| Portadas, Carta Viva, Momentos y Katana | `HEROES-WOW*.md`, `CARTA-*.md`, `MOMENTOS*.md`, [`KATANA-VIVA.md`](KATANA-VIVA.md) |
| Lote A, vídeo y reseñas | [`VIDEO-DE-PLATOS.md`](VIDEO-DE-PLATOS.md) |
| Lote B, entrada y cuerda | [`LA-CUERDA-Y-LA-ENTRADA.md`](LA-CUERDA-Y-LA-ENTRADA.md) |
| Auditoría de las 507 piezas, con dónde, cómo y por qué, y nota del canvas | Repo **privado** `escaparates-pro`, rama `docs/food-studio-28-12`, carpeta `docs/food-studio/` |
| Panel de trabajo de los lotes | Documento de Google «Escaparates Pro → Food Studio». El enlace lo da Juan |

## 4. Hecho hasta hoy, en resumen
- **Fusionado en `main` y dormido:** 19 portadas, Carta Viva (4 estilos), Momentos (7 lotes), Katana Viva, home comercial, Studio en el móvil, cierre del alta por foto, configurador de platos, reservas por la web, alta por QR del club, atención y fichas «En desarrollo».
- **Facturación:** probada en Stripe de prueba. Sin cobros reales.
- **28/12, lote A:** «Vídeo de tus platos» y «La Reseña en Escena», fusionados en la PR 371. Su segunda entrega (red, duración y música), en la PR 373.
- **28/12, lote B:** «La Entrada» y «La Cuerda de la Casa», corregidas y en español e inglés, en la PR 372.
- **28/12, lote C:** Taller de Animaciones, construido y probado, en español e inglés, en PR en borrador.

## 5. En marcha ahora
**Lo primero en la cola:** las correcciones de Juan del 28/12, en [`CORRECCIONES-JUAN-28-12.md`](CORRECCIONES-JUAN-28-12.md). Cuerda en revisión parcial, ver el último apartado de LA-CUERDA-Y-LA-ENTRADA.md.
**Lo primero en la cola:** las correcciones de Juan del 28/12, en [`CORRECCIONES-JUAN-28-12.md`](CORRECCIONES-JUAN-28-12.md). Los vídeos, construidos en su PR; la cuerda y la entrada, en la PR 372.

<!-- ESTADO: actualizar en cada paso -->
| Lote | Estado | Qué falta |
|---|---|---|
| **A** · Vídeo de tus platos y La Reseña en Escena | PR 371, borrador. **OK visual de Juan: sí (28/12).** Muse: «no apta 87/90», tres fallos corregidos. El control de Safari corre ahora en un Mac. **En español e inglés y con la marca del local.** Corregido un fallo raro del menú del Studio: un corte de red de un instante dejaba una pestaña sin cargar | Verde completo, nueva auditoría de Muse y fusión. Al fusionar, borrar `VIDEO_PLATOS_TEST` de la Preview de la rama |
| **B** · La Entrada (reservas) y La Cuerda de la Casa (recuerdos) | Construido y probado, dormido. Rama `escaparates/lote-b-entrada-cuerda`, PR 372, en borrador, apoyada en la del lote A. Probado también en su Preview real. **OK visual de Juan: sí (28/12)** | Cuando se fusione el A: traer `main`, apuntar la PR a `main` y dejar correr sus comprobaciones. Después, auditoría de Muse. Al fusionar, borrar `ENTRADA_CUERDA_TEST` de la Preview de la rama |
| **A** · Vídeo de tus platos y La Reseña en Escena | **Fusionado en `main` el 28/12** (PR 371, `7ab8b9d`), 89 de 89 en verde, dormido. En Producción responde «local no habilitado» | Nada |
| **A, segunda entrega** · red, duración y música | Rama `escaparates/video-redes-musica`, PR en borrador. Construido y probado, en español e inglés. `VIDEO_PLATOS_TEST` apunta ahora a esta rama | OK visual de Juan, **que escuche las tres músicas de la casa**, y auditoría de Muse |
| **B** · La Entrada (reservas) y La Cuerda de la Casa (recuerdos) | En estudio | Construir, probar y abrir PR en borrador |
| **C** · Taller de Animaciones | Sin empezar | Único sitio donde se permite el dibujo |
| **A** · Vídeo de tus platos y La Reseña en Escena | **Fusionado en `main` el 28/12** (PR 371, `7ab8b9d`), 89 de 89 en verde, dormido. En Producción responde «local no habilitado» | Nada |
| **A, segunda entrega** · red, duración y música | Rama `escaparates/video-redes-musica`, PR en borrador. Construido y probado, en español e inglés. `VIDEO_PLATOS_TEST` apunta ahora a esta rama | OK visual de Juan, **que escuche las tres músicas de la casa**, y auditoría de Muse |
| **B** · La Entrada (reservas) y La Cuerda de la Casa (recuerdos) | PR 372, en borrador, ya apuntando a `main`. Correcciones de Juan construidas, probadas y en español e inglés | OK visual nuevo de Juan y auditoría de Muse. Al fusionar, poner a «0» `ENTRADA_CUERDA_TEST` |
| **C** · Taller de Animaciones | PR en borrador desde `escaparates/lote-c-taller`, apoyada en B y en la segunda entrega de A. Construido y probado en local. Ver [`TALLER-DE-ANIMACIONES.md`](TALLER-DE-ANIMACIONES.md) | OK visual de Juan y auditoría de Muse. Se fusiona después de la 372 y la 373. Al fusionar, poner a «0» `TALLER_TEST` |
| **D** · El Libro de tu Celebración y Tu Fiesta, Antes de Pagarla | Sin empezar | |
| **D** · El Libro de tu Celebración y Tu Fiesta, Antes de Pagarla | Construido y probado, en PR en borrador desde `escaparates/lote-d-celebraciones` | Muse, OK visual de Juan y comprobaciones en verde. Detalle en [`CELEBRACIONES.md`](CELEBRACIONES.md) |
| **E** · La Pantalla del Local y Mientras Esperas | Sin empezar | |
| **E** · La Pantalla del Local y Mientras Esperas | Construido y probado, en PR en borrador desde `escaparates/lote-e-sala` | Muse, OK visual de Juan y comprobaciones en verde. Detalle en [`SALA-Y-ESPERA.md`](SALA-Y-ESPERA.md) |
| **F** · Panel, carné, caja, sumiller, rueda y tocadiscos | Sin empezar | |
| **F** · Panel, carné, caja, sumiller, rueda y tocadiscos | F1 «Pregúntale a tu restaurante» construido y probado, en PR en borrador desde `escaparates/lote-f1-tu-semana` | Muse, OK visual de Juan y base candidata en pruebas. Detalle en [`PREGUNTALE-A-TU-RESTAURANTE.md`](PREGUNTALE-A-TU-RESTAURANTE.md) |
| **F** · Panel, carné, caja, sumiller, rueda y tocadiscos | F2 «El carné vivo» construido y probado, en PR en borrador desde `escaparates/lote-f2-carne` | Muse y OK visual de Juan. Detalle en [`CARNE-VIVO.md`](CARNE-VIVO.md) |
| **F** · Panel, carné, caja, sumiller, rueda y tocadiscos | F3 «La caja que se abre» construida y probada, en PR en borrador desde `escaparates/lote-f3-caja` | Muse y OK visual de Juan. Detalle en [`LA-CAJA-QUE-SE-ABRE.md`](LA-CAJA-QUE-SE-ABRE.md) |
| Canvas de marketing y de empresa | Sin empezar | Va después de los lotes. No se sube a este repo |

## 6. Decisiones que esperan a Juan
- Ya decidido el 28/12: al romper la entrada, las dos opciones; y el lote A se fusiona en verde. Detalle en [`CORRECCIONES-JUAN-28-12.md`](CORRECCIONES-JUAN-28-12.md).
- Si el muro de reseñas en la web se hace como segundo tramo del lote A.
- Aplicar la regla de nombres de foto en la base de ensayo.
- Lo de siempre para vender: nombre y dominio, textos legales (M16), Stripe real y piloto con un local. Detalle en [`QUE-FALTA-22-12.md`](QUE-FALTA-22-12.md).

## 7. Cómo seguir, paso a paso
1. `git fetch`, mirar las PR abiertas y leer las dos últimas entradas de [`BUZON-MUSE.md`](BUZON-MUSE.md).
2. **Cerrar la PR 371, si sigue abierta:**
   - Mirar las comprobaciones de `c4fb850`. Hacen falta todas en verde: ni una roja ni cancelada.
   - Si alguna sale **cancelada** en «checkout», es GitHub atascado al descargar, no un fallo nuestro. Pasó dos veces. En `video-platos` y `turnos` ya se corta y se reintenta (`GIT_HTTP_LOW_SPEED_*`); si pasa en otra, poner lo mismo en su archivo y subir.
   - Quitarla de borrador, fusionar con «merge commit», borrar `VIDEO_PLATOS_TEST` en Vercel (solo Preview de esa rama) y comprobar que Producción responde `enabled: false` a `video-status`.
   - Traer `main` al lote B, apuntar la PR 372 a `main`, y llevar el B al C.
   - Muse no ha dejado una auditoría posterior a la de los 3 fallos; anotarlo en el buzón al fusionar.
3. Después: correcciones de Juan (cuerda, entrada, vídeos); lote B en español e inglés; terminar el lote C; después D, E y F.
4. Una rama por lote, desde `main`. Patrón de pieza dormida: acción en `server/commerce-http.mjs`, cargador en `class4-runtime-guard.js`, pestaña en `class51-studio-nav-groups.js`, página de ensayo `noindex`, prueba en `tests/` y su control en `.github/workflows/`. El lote A sirve de ejemplo completo.
5. Pruebas: `node --import ./tests/support/local-resources.mjs tests/<prueba>.mjs`. Hacen falta `playwright@1.55.0` y `gsap@3.13.0` en la raíz del repo.
6. La variable `…_TEST` se crea en Vercel **solo para la rama**. Vercel exige que la rama ya exista: se sube primero en el punto de `main`, se crea la variable y después se sube el trabajo.
7. Subir una sola vez por ronda: cada subida a una PR repite todas sus comprobaciones.
8. Actualizar este archivo, el plan y el buzón **en la misma subida**.

## 8. Avisos que ahorran tiempo
- El motor de Safari para Linux se cierra con solo preguntarle si sabe crear H.264. No es Safari. La prueba del vídeo ya lo tiene en cuenta.
- **Sonido (AAC):** Chrome lo crea en Windows y Mac, no en Linux. El archivo con música se prueba en un Mac de GitHub. El motor de Safari de Playwright para Windows no trae sonido.
- El Chromium de Playwright no crea H.264. El archivo MP4 real se prueba con Chrome (`MOTOR=chrome`).
- Un fallo que solo sale en GitHub se estudia en una rama de ensayo con un único trabajo, sin PR, para no gastar las 90 comprobaciones.
- La foto `tapas/pulpo-gallega` de la biblioteca tiene dos patatas medio transparentes. Sin tocar.
- Imagen nueva en `assets/biblioteca`: necesita su `PROVENANCE.json` y pasar `python scripts/build-demo-presets.py`. Si solo se edita `catalogo.json` a mano, falla el control `presets-demo` (pasó en la PR 372; corregido).
- Subir un cambio al lote A obliga a llevarlo al B y del B al C (`git merge`), en ese orden.
- El control `class51-studio-nav` falló una vez porque una pestaña no llegó a cargar. El cargador ahora lo reintenta y hay prueba con el corte de red provocado.
- `tests/carta-pop-e2e.mjs` tarda más de dos minutos: se lanza en segundo plano.
- Sin probar en ningún lote: iPhone y Android reales.

### Taller · preparación de materiales

[Guía de los lotes C a F](LOTES-C-F.md). Empaquetadas las 49 poses en dos hojas de seis columnas de 640 × 600 por celda. Verificada la transparencia, revisado el montaje y regenerado el catálogo. Pendientes motor, integración y auditoría visual.

#### Historial de ensayos de B (anterior al relevo final)

## 28/12 · Seguimiento de #371 y #372

#371 en 732f5a8 sigue bloqueada por class51-studio-nav en el paso con red. GitHub devolvió 403 al pedir el registro. Sin relanzamiento manual. Pedir nueva auditoría de Muse cuando pase todo.

#372 incorpora pared fija, cálculo de carga, pinzas y recuperación de tarjetas. Chromium local 52/52. Alcance y pendientes en [La Cuerda y La Entrada](LA-CUERDA-Y-LA-ENTRADA.md#2812--segunda-revisión-de-la-cuerda-en-372). Pendientes de nuevo OK visual y Muse. Seguir con la cuerda, la confirmación de Entrada y los vídeos antes de cerrar B. No fusionar.

Navegación de Studio en la copia del lote B con las correcciones presentes y nav.test dirigido al servidor de prueba en Playwright. 42/42 con red y 42/42 con recursos locales. No se reprodujo el fallo del paso con red de #371. Queda por investigar el registro remoto.

### #372 · Ensayo del corte de Entrada

Dos modos de prueba, asistencia y reserva. Ver [ensayo y límites](LA-CUERDA-Y-LA-ENTRADA.md#2812--ensayo-de-los-dos-cortes). Pendiente servidor. #371 en a38969c sigue bloqueada por navegación y cancelación de archivo-mp4 durante checkout. Sin dictamen nuevo de Muse ni aprobación de los cambios.

### B · 28/12 · dos modos por local
[Estado, pruebas y límites de la entrada](LA-CUERDA-Y-LA-ENTRADA.md). Pendientes auditoría y revisión visual. PR 372 en espera del lote A.

### Relevo final de sesión · 28/12
[Estado de A, B y C, pruebas y próximos pasos](HANDOFF-28-12-CODEX.md). Prevalece sobre las notas históricas. Taller en desarrollo. Pendientes revisión de Juan y auditoría de Muse.

### 28/12, tarde · #372, correcciones de Juan terminadas
La entrada se rasga y cae, tiene seis papeles y se personaliza en el Studio. La cuerda cae con peso, tiene inercia, vídeo, nota y ejemplos marcados. Todo en español e inglés, también `reservar.html`. Pruebas locales: 68 en Chromium y 50 en el motor de Safari, base en memoria 14 de 14, reserva pública 6 de 6. Falta: fusionar antes #371, comprobaciones oficiales, **OK visual nuevo de Juan** y **auditoría de Muse**. Detalle en [La Cuerda y La Entrada](LA-CUERDA-Y-LA-ENTRADA.md).
