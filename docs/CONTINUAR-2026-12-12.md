# Continuar el trabajo (estado al 14/12/2026)

## Verificación de main 7c7f7c9

Horno (#161), Kebab (#162) y Platform Layer (#60 y #62) están integrados. Platform Layer se validó en Preview y el backend sigue limitado a ese ámbito. La [batería de main](VERIFICACION-LOCAL-MAIN-2026-12-14.md) registra el estado por workflow y modo.

## Corte de la validación local · 14/12/2026

**Matriz completa.** Consultar el [registro final](REANUDAR-CIERRE-CI.md), la [matriz por rama](MATRIZ-CI-LOCAL-2026-12-14.md) y los [diagnósticos](AVISOS-ROJOS-CI-2026-12-14.md). No reiniciar la batería histórica. Los controles de #165 y #166 ya están en main. El PR de integración es #162, con las correcciones y documentación de #164 y #167–#170. El estado remoto de #162 y el despliegue de su SHA son la referencia para el cierre. Los apartados siguientes son notas históricas.

Nota de continuidad para retomar en otra sesión o cuenta de Claude Code. Repo: `Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA`. Producción (`main`): https://restaurant-class20-review.vercel.app

## Actualización 14/12/2026: CI recortada (repo privado) y Kebab en su PR

- **CI con menos minutos** (aprobado por el usuario: «APOSTAMOS POR LA OPCIÓN 2, Seguir privado»): en cada PR sólo el workflow del motor tocado, el humo (`tests/pr-smoke.mjs`) y class4-smoke; un push nuevo cancela el anterior; Chromium en caché; **batería completa a mano** antes de fusionar (Actions → «Batería completa (a mano)»). Detalle en `docs/CI-RECORTE.md`. Rama `ci/recorte-minutos`.
- **Kebab (Class 53): PR #162**, sin CI por el presupuesto de Actions agotado (14/12). El selector de carne híbrido está implementado en #162 (pan × carne → una variante de Class 32, p. ej. «Pita · Pollo»). Sigue pendiente la fusión tras validar la integración.
- **Horno (Class 52): fusionado** en #161.

## Actualización 13/12/2026 (noche, 2): tres arreglos y dos motores nuevos aprobados

| PR | Qué | Estado |
|---|---|---|
| #157 | Precio de Pizza con «€» en la ficha y en la vitrina (`RestaurantProductDetail.priceLabel`). | fusionada |
| #158 | Dish Stage y Product Rail muestran el nombre traducido (como la bolsa); Dish Stage por fin lee la carta del proyecto (orden de scripts en `experiences/_source/dish-stage.html`). | abierta, CI en curso |
| #159 | Studio «Pedido»: grupo «Pizzas (Pizza Slice Orbit)» con variantes, extras y hornada por pizza; `RestaurantOrder.pizzas()`. | abierta, CI en curso |

- **#157, #158 (con la prueba phase-1c endurecida: esperaba 800 ms fijos a la pestaña «Motion»), #159 y #160: fusionadas** con CI en verde y CLEAN (13–14/12).
- **Horno (Class 52): fusionado** (PR #161, 14/12; ver `docs/CLASS-52-OVEN-JOURNEY.md`). El primer rojo de CI destapó un fallo real del Studio: al repintar el panel se cerraban las fichas abiertas; arreglado.
- **Kebab (Class 53): hecho** en `feature/kebab-class53` (ver `docs/CLASS-53-DONER-JOURNEY.md`): PR abierto, se fusiona con CI en verde y CLEAN. **Carne, hecho el 14/12** (decisión del usuario): segundo selector (pollo / ternera / mixto) y cada pan × carne es UNA variante del plato en el Pedido («Pita · Pollo»); una combinación sin variante no se añade. 41/41 en los dos modos; Class 32 66/66, Class 52 28/28, Class 51 30/30, estática PASS. PR #162 sin CI hasta que se renueve el presupuesto de Actions.
- **Aprobado por el usuario (13/12, noche): dos motores nuevos, PENDIENTES.** Horno (Class 52) y Kebab / asador vertical (Class 53), en scroll y aditivos, con la skill `nano-banana-parallax` (demolab de Google) para el paralaje. Detalle y orden en `ESTADO-MOTORES-Y-PENDIENTES.md`, sección 15. Primero el Horno.

## Actualización 13/12/2026 (tarde): pendientes técnicos

| PR | Qué | Estado |
|---|---|---|
| #151 | Fallo en producción: las ediciones del Studio se perdían desde la 2.ª recarga (`project-model.js`, desde `61f94e8`). | fusionada |
| #152 | Vinos de la Bodega en el Pedido, por copa y botella (`bodega:<vino>:copa/botella`). | fusionada |
| rama `feature/pedido-variantes` | Variantes de precio (media/entera) en el Pedido y en la Mesa giratoria. Con red: Pedido 66/66 y Mesa 50/50. | PR abierta. Falta confirmar el modo local y CI verde y CLEAN para fusionar |

- **Supabase #60 y #62:** al día con `main` (incluida #151), conflictos de #62 resueltos, SQL probado en PGlite, CI verde y CLEAN. Siguen en borrador. Falta lo que decide el usuario: un proyecto Supabase dedicado (no usar `rubik-preview`), las variables de Vercel Preview `RESTAURANT_SANDBOX_URL` y `RESTAURANT_SANDBOX_PUBLISHABLE_KEY`, y una prueba entre dos equipos.
- **CI intermitente de Studio Real Preview: cerrada.** Fallaba el 9 % (14 de 156 ejecuciones, 9–11/12), siempre al cambiar a Half Orbit. Desde el 11/12 a las 21:39 lleva 103 ejecuciones en verde, más 12 locales.
- **Usuario:** aceptar las condiciones de MET Norway (https://api.met.no/doc/TermsOfService), porque ya es la fuente de serie en producción.
- **Siguiente, por orden:**
  1. fusionar `feature/pedido-variantes`;
  2. ~~llevar el bloque de pedido a las fichas de Pizza, Dish Stage y Product Rail~~ — hecho el 13/12 (Pizza: PR #155; Dish Stage y Product Rail: rama `feature/pedido-ficha-experiencias`);
  3. ~~poner el medidor de picante en escala logarítmica~~ — hecho el 13/12 (rama `feature/medidor-log`);
  4. después, lo que dependa del restaurante (fotos y precios reales).

## Actualización 13/12/2026 (noche): los cuatro encargos del usuario

El usuario pidió, en este orden:
1. Class 9, escenas 3 y 4;
2. la foto de la botella de cerveza de MAREA;
3. el tiempo sin pagar;
4. la puerta de la fase 1C sin perder ninguno de los 18 motores, y arreglar todos los errores encontrados.

Supabase quedaba para el final.

| PR | Qué | Estado |
|---|---|---|
| #146 | **Class 9 · escenas 3 y 4 con su plato.** Dos ediciones DEMO con Nano Banana de los másteres de mano: el pulpo pasa a alcachofas a la brasa y el poke a lubina sellada. Procedencia en `MANO+OBJETO/PROVENANCE-DEMO.md`. Dedo: 9,0/1,72 % y 16,1/4,68 %, dentro del umbral. SCENE_CONSISTENCY_PASS. | fusionada, en producción |
| #147 | **MAREA · botella de cerveza con foto.** DEMO Nano Banana, recortada en local; `LIBRARY_BOTTLES.cerveza`. La prueba de Class 50 ya cuenta las botellas en el catálogo y no a mano. | fusionada, en producción |
| #148 | **Tiempo gratis también para uso comercial: MET Norway** (`api.met.no`, CC BY 4.0, sin clave), ahora la fuente de serie. Open-Meteo se puede elegir en el Studio, también con un servidor Open-Meteo propio (AGPL). | fusionada, en producción (comprobado: fuente de serie `met-norway`, 0 errores) |
| #149 | **Puerta 1C 50/50 con los 18 motores.** Fallo real: Circular seguía guardando su perfil en `localStorage` dentro de la shell. El puente ahora intercepta en `Storage.prototype`, con contraprueba. Expectativas caducadas actualizadas. Class 22 47/47 y Memories 67/67 (41.56: solo se admite el iframe de la Preview real). Workflow nuevo `phase-1c-gate.yml`, filtrado por rutas (su job `gate` pasó en CI). | fusionada, en producción |

**Lo que decide el usuario**
- **Condiciones de MET Norway:** las debe leer y aceptar una persona (no un agente) antes de publicar: https://api.met.no/doc/TermsOfService
  - Piden menos de 20 peticiones por segundo en total y la atribución, que ya sale en el diálogo.
  - Si el tráfico crece, piden un servidor intermedio con caché, que se configura en «Servidor de la previsión».
- **Supabase #60/#62** (borradores, sin tocar):
  - #60 (migración de proyectos privados) se fusiona con `main` sin conflictos.
  - #62 (persistencia en Studio y Preview) tiene conflictos en `app-v4.js` y `class8-depth-carousel.js` (424 commits detrás).
  - **No hay un proyecto Supabase de Restauración.** `rubik-preview` existe, pero no es de este producto y no debe usarse.
  - Hace falta crear un proyecto dedicado (decisión y posible coste del usuario) antes de aplicar las migraciones y probar en dos equipos.
- **Créditos Higgsfield:** tres generaciones Nano Banana (dos ediciones y la botella). El saldo era de unos 427 antes.

## Actualización 13/12/2026 (tarde): pendientes del 13/12, en `main`

El usuario pidió avanzar en bucle con lo pendiente mientras estaba fuera. Todo lo que sigue se fusionó con la CI completa en verde y la PR CLEAN. Se comprobó en producción: los archivos se sirven, y la prueba de Class 51 pasa contra la URL de producción (30/30).

| PR | Qué | CI |
|---|---|---|
| #140 | Documentación del 13/12 | 10/10 |
| #141 | **Prueba automática de los editores de Reservas** del Studio (`tests/class41-reservations-studio-editors-e2e.mjs`). Cubre: zona redonda, elementos del plano, preferencias por mesa, días cerrados, foto de cabecera, tiempo encendido/apagado y recarga | 11/11 |
| #142 | **Class 51 · Secciones del Studio agrupadas.** Una sola fila (58 px; antes 8 filas y 345 px en móvil) más «Secciones», que abre una hoja agrupada con buscador. Ver `docs/CLASS-51-STUDIO-NAV-GROUPS.md` | 42/42 (*) |
| #143 | **Licencia de Open-Meteo:** aviso en el Studio y «Servidor de la previsión (opcional, https)». Ver la sección nueva de `docs/CLASS-41-RESERVATIONS.md` | 12/12 |
| #144 | **Fallo real en Módulos:** `c?.maps.mode` lanzaba un TypeError con una configuración parcial. La puerta de la fase 1C ya recorre todo el camino (45/50) | 12/12 |

(*) En #142, `studio-preview` falló una vez en la CI: el Studio no llegó a abrirse en 30 s. En local pasa 4/4 y ese workflow es estable. No se encontró la causa ni relación con el cambio, y pasó en el único relanzamiento permitido. Si vuelve a pasar, mirar si algo cierra el Studio o recarga la página justo después del clic.

**Bloqueado, a la espera del usuario**
- **Class 9 (escenas ancla), escenas 3 y 4.** Las fotos son pulpo a la brasa y un crudo de salmón, pero el texto dice Alcachofa y Lubina. Según `docs/PROJECT-02-ANCHOR-SCENES-PIVOT.md` §16.2, las fotos maestras las produce el usuario con el mismo encuadre. La alternativa es generarlas con Nano Banana, lo que necesita su «sí» a los créditos.
- **MAREA-CELLAR:** falta la foto de la botella de cerveza. Generarla también necesita su «sí».
- **Open-Meteo en producción:** contratar su plan comercial y montar un servidor propio que añada la clave (la clave nunca va en la página), o apagar «Enseñar el tiempo».
- **Puerta de la fase 1C** (`tests/phase-1c-consolidation-gate.mjs`, fuera de los workflows). Quedan 5 fallos:
  - 2 son cifras superadas a propósito: la Motion Library tiene 18 motores, no 11, y hay más presets;
  - 3 están sin investigar: «8 · entrypoints de la shell», «25 · web pública» y «2 · el perfil… escritura descartada: false». Este último depende probablemente de la versión del navegador: el propio comentario de la prueba dice que la interceptación de `localStorage` sólo funciona desde Chromium 153, y aquí Playwright 1.55 trae Chromium 140.
  - Actualizar o revisar esa puerta es decisión del usuario.
- **#60 y #62 (Platform Layer, Supabase):** necesitan un proyecto Supabase real y una decisión.

**Notas de trabajo**
- `scripts/gh-pr-helpers.sh`, que cita el prompt de continuación, **no existe** en el repositorio. Se usa `gh api` REST directamente:
  - estado de la PR: `pulls/N`;
  - checks: `commits/SHA/check-runs`;
  - relanzar: `actions/runs/ID/rerun-failed-jobs`;
  - traer `main`: `pulls/N/update-branch`;
  - fusionar: `pulls/N/merge`.
- **Presupuesto de Actions:** el usuario lo subió a 85 USD con 70 gastados. Esta tarde se han lanzado unas 200 tareas más. Si los jobs fallan en 2–3 s, el presupuesto se ha vuelto a agotar: parar y avisar.
- **Copias de trabajo en Windows:** `git worktree remove` borra a través de la *junction* de `node_modules`. Antes hay que quitar el enlace con `cmd //c rmdir <copia>\node_modules`.
- **Class 40 en móvil** («el plato pedido no estaba en la órbita», visto en la CI de #132): es lo que arregló #137 (respaldo con `data-id` y petición repetida hasta que la órbita monta sus platos).

## Actualización 13/12/2026: Studio completo, Reservas rediseñadas y la causa de las fichas que no abrían

**Encargo del usuario (13/12).** Quería ver y personalizar en el Studio todo lo desarrollado: presets DEMO y de laboratorio, Heladería/Composer, helados, bombones, cajas, Visita 2.5D y Bodega con botellas reales. También que la Carta sincronizada enseñe la foto de su plato y que Reservas se rediseñe: botón, mapa de mesas configurable, tiempo de Open-Meteo y foto.

| PR | Qué | Estado |
|---|---|---|
| #134 | Carta sincronizada: cada plato con su foto, más la traza `data-class6-open-trace` | Fusionado |
| #136 | Studio: **Galería** con los 37 presets (DEMO y Laboratorio, «Cargar» con copia), **Módulos de esta web** (20 interruptores + «Editar»), **Biblioteca** (187 imágenes, 25 familias, «Poner en el plato…»), y en Arma tu plato el **surtido de ejemplo** (heladería, pastelería, chocolatería, tapas) | Fusionado |
| #135 | Bodega: al activarla se ven las botellas reales | Fusionado |
| #137 | Fichas que no abrían en el CI: causa encontrada y arreglada (ver abajo) | **Fusionado 13/12** (42/42) |
| #138 | Reservas: foto, pasos, tiempo de Open-Meteo, preferencias de mesa, zonas redondas y editores en el Studio | **Fusionado 13/12** (34/34; `class40` ya en verde con #137) |
| #139 | Órbita de carta (de #63) en `main`, sin la capa de plataforma, con prueba propia (15/15 en los dos modos) | **Fusionado 13/12** (47/47); #63 cerrada |

**Por qué fallaban las fichas de vez en cuando (class32/38/40/48)**

Había dos causas distintas.

1. **Plato sin id en la órbita de respaldo.** `class4-runtime-guard` ponía la órbita de respaldo a los 500 ms si `app-v4` no había enganchado la suya, y esos platos no llevaban `data-id` (traza `dish-05:4s-sin-plato`). Ahora el guard espera hasta 3 s y el respaldo sí lleva `data-id`.
2. **Ficha pedida antes de que la órbita monte sus platos.** Justo tras recargar, se aplica el proyecto guardado y la órbita se vuelve a montar: durante un momento hay 0 platos. En ese momento ningún adaptador encaja, así que `RestaurantProductDetail.open(id)` devolvía `false` y no reintentaba (traza vacía).
   - Ahora guarda la petición y la repite en cuanto un adaptador encaja (hasta 8 s).
   - Reproducido con la CPU 6× más lenta: sin el arreglo, `ret:false`, traza vacía y ficha cerrada en 2 de 2 intentos; con él, la ficha se abre en 4 de 4.

Además, 20 pruebas aceptaban los avisos con `d.accept()` sin capturar: un aviso tardío tumbaba el proceso (class35). Ahora llevan `.catch`.

**Reservas (#138)**
- Lo que tiene ahora:
  - cabecera con foto (DEMO), aviso de demo como etiqueta y tres pasos;
  - previsión de Open-Meteo para día y hora, con sólo las coordenadas del restaurante, al abrir, citando la fuente; hasta 16 días;
  - preferencias calculadas del plano (ventana, barra, tranquilo, terraza), corregibles por mesa en el Studio;
  - aviso de lluvia en terraza;
  - zonas redondas en plano y 3D;
  - en escritorio, el plano se ve entero.
- Studio: forma de zona, **elementos del plano** (ventana, barra, puerta, cocina, planta, rótulo), preferencias por mesa, foto y tiempo.
- **Open-Meteo**: gratis sólo para uso no comercial. Para una web de restaurante en producción hay que revisar su licencia comercial; el campo `endpoint` (https) permite apuntar a su API de pago.
- Sin prueba automática de los editores nuevos del Studio: comprobados en pantalla.

**Ramas sin integrar (auditoría 13/12)**
- **#60 y #62 (Platform Layer: Supabase, cuentas, borradores privados).** No son visuales. Para integrarlas hace falta un proyecto Supabase real y que el usuario decida. Siguen en borrador.
- **#63 (Órbita de carta).** Portada a `main` en #139, sin Platform Layer. Al fusionar #139, se cierra #63.

**Pendiente visto en esta revisión**
- **Studio en móvil:** la barra tiene 33 pestañas en 8 filas. Conviene agruparlas.
- **Class 9 (escenas ancla):** las escenas 3 y 4 no corresponden a su plato.
- **MAREA-CELLAR:** no hay foto de botella de cerveza; hay que generarla, con OK del usuario.

**RESUELTO (13/12, tarde).** El usuario subió el presupuesto de Actions a 85 USD, de los que había gastados 70. Se relanzó el CI de #137 y se fusionaron #137, #138 y #139, todas con la CI completa en verde. Se cerró #63. Lo que queda del presupuesto es poco: si los jobs vuelven a fallar en 2–3 s, parar y avisar (ver la memoria `github-actions-budget`).

~~**BLOQUEO (13/12, mediodía): presupuesto de GitHub Actions agotado.**~~ (histórico)
- Todos los jobs fallan en 2–3 s sin ejecutar ningún paso. La anotación dice: «The job was not started because an Actions budget is preventing further use».
- No es un fallo de código. Mientras dure, no se fusiona nada, porque la regla exige CI en verde.
- Lo resuelve el dueño de la cuenta: GitHub → Settings → Billing → Budgets, o esperar a que se renueve el ciclo.
- Después, en este orden:
  1. relanzar el CI de #137 y fusionarla;
  2. traer `main` a #138 y #139 (update-branch) y fusionarlas;
  3. cerrar #63.

## Actualización 12/12/2026 (tarde): biblioteca de imágenes COMPLETA en `main`
- Fusionados con CI en verde y CLEAN: #110 (primera tanda + loncha de huevo del club regenerada), #111 (lote 2: mexicano, brunch, hamburguesería, cucuruchos), #112 (lote 3: tapas, ensaladas, pescados, carnes), #113 (lote 4: asiático, pastelería, internacional, árabe-turca, postres, bebidas). **Manifiesto de 186 imágenes completo.**
- Estado detallado, reglas de recorte aprendidas y veredicto por motor: `docs/BIBLIOTECA-IMAGENES-ESTADO-2026-12-12.md`. Procedencia: `assets/biblioteca/_procedencia/` (`trabajos.json`; `prompts-corregidos-y-descartes.json` manda sobre el manifiesto).
- Saldo Higgsfield ≈ 463 créditos (se gastaron 174,5 en esta tanda).
- Scripts y sondas ya portables: `BIB_WORK=<carpeta de trabajo> BIB_OUT=assets/biblioteca python process.py jobs.txt` (venv con rembg + opencv); sondas: `cd tests/probes-biblioteca && node generic.mjs spec.json prefijo`.
- Detalles observados sin tocar: a 390 px la barra fija tapa la parte alta de la Caja (motor 35); la rama `feature/bodega` (Class 36 WIP antigua) quedó superada por la Bodega de `main` y no debe fusionarse.

### Decisión del usuario y referencias nuevas (12/12/2026, noche)
- **Vídeo aplazado.** Las variantes 5.2 y 5.4 quedan aplazadas: «no generes más vídeos por ahora». No se genera ningún vídeo hasta nueva orden.
- **Cinco grabaciones analizadas** (sección 3.4 de `docs/ESTADO-MOTORES-Y-PENDIENTES.md`):
  - tres repetidas: SCOOP, Maison Crumb y PALA;
  - **PLEAT** (dim sum): sí interesa. Da lugar al motor nuevo **4.13 Destapar** (Class 48 provisional) y a la variante **5.14 Vapor**;
  - **GLAZIER** (donuts): interesa poco. Da lugar a **5.15 Toppings al cursor** y **5.16 Contador de hornada**.
- **Siguiente, si el usuario lo aprueba:**
  - 4.13 Destapar, con imágenes Nano Banana 2, unos 15–25 créditos por restaurante;
  - después 5.14, 5.15 y 5.16, que no necesitan medios nuevos de pago.

### 4.13 Destapar (Class 48) · 12/12/2026, noche
- Aprobado por el usuario («Sí, empieza»), con hasta 50 créditos de imagen y **sin vídeo**. Rama `feature/destapar-class48`; documento `docs/CLASS-48-UNCOVER.md`.
- Hecho: modelo, motor, panel de Studio, carga progresiva, LÚMINA en los valores por defecto (apagado) y NAMI en `presets/NAMI-DESTAPAR.json` (Pedido simulado). 22 imágenes DEMO Nano Banana 2 con `assets/uncover/PROVENANCE.json`. **Gasto: 27 créditos** (saldo 427,25).
- Pruebas: `tests/class48-uncover-e2e.mjs` 63/63 con red y con recursos locales; regresiones en serie (ver el PR). Evidencia: capturas en `tests/screenshots/class48-uncover/` y MP4 locales en `tests/video/uncover-*.mp4`.
- PR #127. El primer CI falló en `performance-contract` por una carrera previa de `tests/mobile-first-product-gate.mjs`: la espera nombraba `RestaurantHalfOrbit` sin `window.`, así que lanzaba ReferenceError si el motor aún no había cargado. Corregido en el mismo PR (commit `017d6f1`).
- En el CI de #127 también falló `class41`, dos veces seguidas y siempre en la misma línea. Causa: la sección 8 («servidor simulado, dos navegadores») usa el reloj real, y en la última media hora antes del cierre el día ya no tiene otra hora libre que pulsar. La prueba ahora cambia de día y vuelve si no queda otra hora. `class40` (con su regresión de Class 38) falló una vez y pasó al relanzarlo.
- Siguiente, si el usuario lo aprueba: 5.14 Vapor, 5.15 Toppings al cursor y 5.16 Contador de hornada (sin medios de pago).

### 13/12/2026 · 5.14 → 5.15 → 5.16 → heladería con Caja 3:4 (aprobado: «Sí, empieza»)
- Orden aprobado por el usuario. Todo con 0 créditos; cada pieza en su rama y su PR. 5.6 sigue a la espera de que el usuario apruebe la propuesta (titular con la foto dentro de las letras y goteo SVG en el borde inferior).
- **5.14 Vapor** (rama `feature/vapor-5-14`): quinto estilo de Chromatic, `motion.chromaticWipeStyle: steam`. Canvas al 50 % (35 % en móvil), fases `rise → veil → clear` en `data-phase` del canvas; el mundo cambia sólo con la escena tapada. Prueba `tests/variant-chromatic-vapor-e2e.mjs` 35/35 en los dos modos. La prueba de 5.3 exigía exactamente cuatro opciones en el selector: ahora comprueba que las cuatro de antes siguen primero y en orden.
- **5.14 fusionado** (#128, 15/15 en verde y CLEAN).
- **5.15 Toppings al cursor** (rama `feature/toppings-5-15`): módulo aparte `class25-chromatic-toppings.js`, apagado por defecto (`motion.chromaticToppings`); topping por producto en `dishes.N.toppings` o automático según ingredientes. Prueba `tests/variant-chromatic-toppings-e2e.mjs` 35/35 en los dos modos. Arreglo previo encontrado: un cambio en el Studio devolvía Chromatic al primer producto (ahora conserva el activo por id).
  - CI de #129: falló una vez la prueba de 5.3 con recursos locales («el color del mundo se interpola», un solo tono). Causa: muestreaba con `page.evaluate` cada 25 ms y, con el runner cargado, sólo caía una muestra a mitad de la transición. Ahora muestrea dentro de la página con `requestAnimationFrame` (32/32 en los dos modos). No es un fallo del motor.
- **5.15 fusionado** (#129, 15/15 en verde y CLEAN tras arreglar la prueba de 5.3).
- **5.16 Contador de hornada** (rama `feature/hornada-5-16`): nivel 1 en Pedido (`modules.order.batch`, apagado por defecto); vendido hoy en `restaurant-batch:<slug>`. Prueba `tests/variant-order-hornada-e2e.mjs` 40/40 en los dos modos. Nivel 2 (backend compartido) queda para la Fase C.
- **5.16 fusionado** (#130, 15/15 en verde y CLEAN). En CI falló dos veces: (1) la prueba esperaba 160 ms fijos tras los cambios del Studio (ahora espera al estado del contador); (2) el bloque de Pedido de la ficha se quedaba con el plato anterior si el plato entraba en la ficha después del aviso de apertura: **arreglado en el motor** con un observador de `#detail-visual`; (3) el workflow no instalaba `gsap` para el modo con recursos locales.
- **Heladería con caja de sabores** (rama `feature/heladeria-caja`): `DEMO-HELADERIA` gana Composer en modo caja, «Tu tarrina de sabores», 4 huecos en 2 columnas con las 6 cubetas de la biblioteca (0 créditos). **Huecos 2:1, no 3:4:** las cubetas, vistas desde arriba, miden ≈1,9:1 y en huecos verticales 3:4 quedaban pequeñas (capturas en `tests/screenshots/heladeria-caja/`). Textos «Tu tarrina» y «Añadir la tarrina al pedido». presets-demo 145/145 en los dos modos; Class 35 58/58. El motor nuevo de vitrina queda descartado por ahora (la caja cubre el caso).
- **Heladería fusionada** (#131, 12/12 en verde y CLEAN).
- **5.6 Titular relleno** (Class 49, rama `feature/titular-5-6`), aprobada por el usuario («Sí, apruébala»): `motion.heroFill: 'photo'` (apagado por defecto), foto del primer plato (o `motion.heroFillImage`) dentro de las letras con veladura clara, y gotas que nacen del pie real de cada letra y no cruzan la segunda línea. Prueba `tests/class49-hero-fill-e2e.mjs` 36/36 en los dos modos. Dos trampas de la prueba, ya resueltas: `waitForFunction` con función `async` siempre da «verdadero» (una promesa), y el proyecto se guarda con 450 ms de retardo (esperar a «Guardado ✓» antes de recargar).
- **5.6 fusionada** (#132, 46/46 en verde y CLEAN). Su CI destapó cuatro problemas que no eran de la 5.6; quedan arreglados en el mismo PR:
  - **La ficha compartida perdía peticiones** (`class21`): `RestaurantProductDetail.open()` avisaba a Class 06 antes de que escuchara y la ficha no se abría (Class 32 tras recargar). Ahora la petición espera a `data-class6-open="ready"`, que Class 06 pone justo al empezar a escuchar. Ojo: el primer intento esperaba a `product-final`, que llega más tarde, y rompió Class 40 en móvil. Reproducido en local los dos casos.
  - **El hero podía quedarse invisible con el título puesto** (Fase G): Chromium a veces no recalculaba `.hero-grid:has(...:empty)` al llegar el texto. El diagnóstico mostró `visibility:hidden` sin ninguna regla que casara. Ahora lo marca `data-hero-empty="1"`, que viene en el HTML y `app-v4.js` mantiene con un observador.
  - **Gotas de la 5.6 con la fuente de reserva**: la cursiva se salía de la caja de la letra. Ahora se usa la tinta medida (`actualBoundingBoxLeft/Right`).
  - **Prueba de Class 40 en móvil**: el toque a veces no llegaba al botón. Ahora se toca cuando el botón está quieto y se comprueba el clic.
- **Pendiente, visto en esa CI:**
  - Class 40 en móvil: una vez el plato pedido (`dish-02`) no estaba en la órbita y Class 06 se rindió a los 4 s; la ficha no se abrió. En local la órbita tiene los 6 platos. La prueba ya dice qué platos hay en la órbita al pedir la ficha: mirar ese DIAG si vuelve a fallar.
  - Class 33 falló una vez («recarga · el pie y la mirada siguen ahí»: la mirada volvió a «radiografía»). Pasó al relanzarlo; en local 4/4; sin causa encontrada.
  - `tests/phase-1c-consolidation-gate.mjs` falla en local también en `main` sin estos cambios (espera `experienceShellReady`). No está en ningún workflow.
  - El workflow de Class 49 sólo corre en `pull_request`: el `push` duplicaba la ejecución y, con el doble de carga, otras pruebas se pasaban de tiempo.
- **Nota:** el balance de abajo está desfasado en cuatro puntos ya hechos: corte NAMI (#124), selector de medios con la biblioteca (#123), workflow de Pages retirado (#122) y roadmap al día (#121).

### Cierre 12/12/2026 (noche): las cuatro tareas aprobadas, en `main`
- **#121 Roadmap al día.** `docs/ROADMAP-EXECUTION-NEXT.md` deja cerradas las fases B y A. Lo siguiente es la Platform Layer (fase C).
- **#122 Workflow de GitHub Pages retirado.** Fallaba en cada push a `main` con «Create Pages site failed… Resource not accessible by integration». Motivo: el repo es privado y no tiene Pages. Su último éxito fue el 18/09/2026.
- **#123 Biblioteca en el selector de medios del Studio.** `restaurant-media-picker.js` gana dos pestañas: «Mis archivos» y «Biblioteca DEMO», con 178 fotos, filtro por familia y búsqueda en ES/EN.
  - Al elegir una foto, se copia a la Media Library como `biblioteca/<id>`; el sha256 es exacto.
  - Pruebas: `tests/media-picker-biblioteca-e2e.mjs` da 24/24 en los dos modos, con su workflow.
  - En CI fallaron **class5** (medición de animación de Urban) y **performance-contract** (DNS de jsdelivr en el runner). Ninguna toca el selector; se relanzaron una vez y pasaron.
- **#124 Corte NAMI.** Seis fotos propias Nano Banana 2 en `assets/nami/platos`, con PROVENANCE.
  - Coste: **9 créditos** (6 × 1,5 a 1k). Saldo: 463,25 → 454,25. Lo aprobado eran «unos 6»: se pasó en 3.
  - Se añadió `i18n` es/en con los textos de NAMI. Hasta ahora, el español mostraba LÚMINA: «LÚMINA · después del sol» y «Gamba roja salvaje».
  - Pruebas: `tests/nami-media-coherence.mjs` da 14/14 en los dos modos. Detalle en `docs/CORTE-NAMI-MEDIOS.md`.
- **Conocido, previo a todo esto:** `tests/class23-memories-e2e.mjs` da 66/67 («41.56 · no hay segundo Studio»). Da lo mismo en `origin/main` sin el cambio del selector y no está en ningún workflow.
- **Pendiente** (lo decide el usuario):
  - 5.2 y 5.4 (vídeo);
  - 5.6;
  - tarrinas de heladería;
  - fases C–H.
- **Deuda menor:**
  - el campo `usedIn` del manifiesto de fixtures sigue citando NAMI (es informativo);
  - variantes de foto a 2048 px;
  - el piloto de motion intermitente.

### Balance 12/12/2026 (noche): qué está hecho y qué falta para terminar

**Hecho y en `main`.** Lo comprobado en esta revisión:
- Motores Class 26–47.
- Variantes 5.1, 5.3, 5.5 y 5.7–5.13.
- Corte N (medios de MAREA) y Corte O (profundidad de la home, Class 44).
- Biblioteca de imágenes completa (#110–#113) y 16 presets DEMO (#115).
- Textos propios del modo caja (#117).
- Huecos con forma (`box.cellRatio`) y caja usable a 390 px (#119).
- No queda ningún PR abierto, salvo los borradores de la Platform Layer (#60, #62 y #63).

**Lo que falta, por bloques.**

A · Motores y variantes. Todas necesitan una decisión:
- **5.2 Vídeo al pasar** en la ficha (Class 21): un clip por plato, con coste de vídeo. No se genera nada sin «sí».
- **5.4 Cabecera con vídeo que avanza con el scroll**: comparar antes con Scroll Traveler y con la cabecera actual. Tiene coste de vídeo.
- **5.6 Titular con imágenes dentro del texto y bordes que gotean**: proponerlo antes de construirlo.
- ~~**Heladería en cubetas** (6 imágenes ya generadas): o Caja con huecos 3:4 (barato, motor existente) o un motor nuevo de vitrina.~~ **Hecho 13/12/2026 con la Caja** (ver arriba); huecos 2:1, no 3:4.

B · Cortes de medios:
- **Corte NAMI.** `presets/NAMI-CLASS04.json` usa fotos de la carta de LÚMINA (6 referencias `hf_20260824_104106_*`) para otra marca. Quedó fuera del Corte N, anotado. Se arregla igual que MAREA: fotos propias Nano Banana, unos 2 créditos por foto.
- **Fotos de plato de 2048 px** en la órbita, la Carta apilada y otros motores. Una variante de unos 800 px ahorraría transferencia en móvil. Conviene hacerlo con Cloud Media (Fase C).

C · Studio:
- **Selector de medios con la biblioteca.** `RestaurantMediaPicker` sólo ofrece las fotos subidas; ningún código lee `assets/biblioteca/catalogo.json`. Falta elegir fotos de la biblioteca DEMO desde el Studio.

D · Deuda operativa:
- **GitHub Pages** (`pages.yml`) falla en cada push a `main` desde el 18/09/2026: «Create Pages site failed: Resource not accessible by integration». El repositorio es privado y no hay sitio Pages. Producción va por Vercel. Hay que decidir si se borra el workflow o se activa Pages.
- `ROADMAP-EXECUTION-NEXT.md` sigue citando `main` 9fc3bc8 y no recoge las fases A y B cerradas (13.3 de ESTADO).
- Intermitentes anotados en la sección 13.5 de ESTADO, sin reproducir de nuevo:
  - motion-pilot;
  - class38, por 2 px;
  - el caso residual de #84, cerrado sin fusionar con la carrera ya arreglada en `main`.
- Archivar `Grabación 2026-12-09 180615.mp4` y `restaurantes videos.mp4`.

E · Fases canónicas C–H. Todas esperan al usuario; detalle en `docs/FASES-C-H-QUE-HACE-FALTA.md`:
- **C · Platform Layer:** Supabase (proyecto, región y plan), inicio de sesión, Storage o Blob, y reescribir #60 y #62 sobre `main`.
- **D · Publish:** dominio y marca comercial.
- **E · Search Console, Bing e IndexNow:** dominio en producción.
- **F · MAREA como segundo restaurante:** contenidos reales o permiso DEMO.
- **G · rendimiento:** medido; hecho lo justificado (#103).
- **H · Studio en móvil:** va después de V1.

### Lo que falta para terminar (en orden) · lista anterior, sustituida por el balance de arriba
1. ~~Presets DEMO por bloque~~ **HECHO (#115)**: 16 presets en `presets/demo/` generados por `scripts/build-demo-presets.py` (sólo motores validados), `assets/biblioteca/catalogo.json` (178 imágenes con sha256) y `PROVENANCE.md` por familia; prueba `tests/presets-demo-e2e.mjs` 123/123 en los dos modos y workflow `presets-demo.yml` (falla si los presets no están al día). Si cambia la biblioteca: `python -I scripts/build-demo-presets.py` y commit.
1b. **HECHO (#117)**: textos propios del modo caja de Class 35 («Arma tu caja», entradilla, «Tu caja», «Añadir la caja al pedido») cuando la config trae los del menú por defecto; lo escrito a mano se respeta. Ya no es una decisión pendiente.
2. **Decisiones del usuario antes de implementar:** variante 5.6; coste de vídeo de 5.2 y 5.4 (no generar sin «sí»); titular propio del modo caja; Fases C–H (`docs/FASES-C-H-QUE-HACE-FALTA.md`: Supabase, login del Studio, almacenamiento, dominio, Search Console/Bing, contenidos de MAREA); selector de medios en el Studio.
3. Caja con celdas con proporción (chocolatería) y motor para la heladería en cubetas: propuestas a validar con el usuario.

## Hecho y fusionado en `main`
#97 Class 44 profundidad · #98 clip nocturno de la terraza · #99 variantes 5.5 y 5.9 (titulares) · #100 Class 45 Ruta dorada · #101 Class 46 Pantalla partida (fusionado el 12/12 tras relanzar class30/38/40, que fallaron por inestabilidad del CI y pasan en local y en el segundo intento) · #102 Class 47 Carta apilada · #105 variantes 5.3 y 5.11 Chromatic (fusionado el 12/12 con `main` traído y CI en verde) · #103 Fase G (CLS del hero 0,112 → 0,010) · #104 docs Fases C–H · #106 variante 5.10 Caja de regalo (fusionado el 12/12 con 15/15 en verde y CLEAN) · #107 variante 5.7 Verter, cuajar y romper (fusionado el 12/12; la CI encontró que en un equipo lento se saltaba «cuajar»: arreglado en el motor y vigilado con un caso de hilo bloqueado).

## Abierto, pendiente de fusionar (con CI completa en verde y CLEAN)
- **Variante 5.1 Modo colgado** (`feature/cinta-colgada`): estilo `hang` de la Cinta, con barra, ganchos, balanceo y etiqueta al pasar. Incluye 10 fotos DEMO de charcutería y obrador (Nano Banana 2) y dos presets. Prueba 61/61 en los dos modos; Class 31 46/46, la coherencia de medios de MAREA y la Preview real del Studio en verde. La CI repitió un rc=1 que ya había salido una vez en local: era una carrera de la prueba. La importación del preset se disparaba antes de que `app-v4.js` enganchara el listener de `#import-config`, y se perdía. Arreglado con la misma espera que class41 (`#undo-btn.onclick`). **Regla para pruebas nuevas:** antes de `setInputFiles('#import-config')`, esperar a ese enganche.
- **Plan de imágenes nuevas** (`docs/plan-imagenes`, `docs/PLAN-IMAGENES-NUEVAS-2026-12-12.md`): **propuesta pendiente de aprobación del usuario**. Ordena las imágenes en tres bloques: A, para que cada motor luzca con fotos propias; B, para negocios nuevos; C, una biblioteca por categoría y cocción. Unas 158 imágenes y unos 475 créditos. No generar nada de esa lista sin su «sí».
- **Observación (no es de 5.10):** en modo «box» la sección conserva el titular y la entradilla del modo menú («Arma tu menú · Elige un entrante…»). Conviene un titular propio para la caja (decisión de contenido: preguntar al usuario).

## Variantes que faltan por implementar
- **5.6 Titular con imágenes dentro del texto y bordes que gotean.** Está «por evaluar»: proponerlo al usuario antes de construirlo.
- **5.2 y 5.4 necesitan vídeo:** estimar el coste y pedir aprobación antes de generar nada.

## Fases C–F y H: necesitan decisiones del usuario
Ver `docs/FASES-C-H-QUE-HACE-FALTA.md`, apartado «Resumen de lo que necesito del usuario». Hace falta:
- **Supabase:** confirmarlo como proveedor y decidir región y plan;
- el método de inicio de sesión del Studio;
- dónde se guardan los archivos (Supabase Storage o Vercel Blob);
- el dominio de producción;
- verificar ese dominio en Search Console y en Bing;
- los contenidos de MAREA, o la aprobación para usar material DEMO.

## Reglas de trabajo (obligatorias)
- **Ramas y PR:**
  - todo es aditivo; no se borra trabajo anterior;
  - una rama por motor y un PR por rama;
  - push normal, nunca `--force` ni reescribir la historia;
  - fusionar a `main` sólo con CI en verde y CLEAN; el usuario lo aprobó.
- **Pruebas:**
  - se ejecutan en serie, nunca en paralelo, y en dos modos: con red (`node tests/X.mjs`) y con recursos locales (`node --import ./tests/support/local-resources.mjs tests/X.mjs`);
  - antes de cada commit: `git checkout -- tests/screenshots output`.
- **Archivos:** usan CRLF; editar en Python con `newline=''`.
- **Firmas:**
  - los commits terminan con `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`;
  - los PR terminan con la línea «Generated with Claude Code».
- **Conflictos con `main`:** coger lo de `main` y añadir lo de la rama:
  - la línea `let ...Promise=null` del runtime-guard: tokens de `main` más los de la rama;
  - hooks y loaders: los de `main` más los de la rama;
  - el `Promise.all` de `loadStudioCapabilities`: añadir el loader de la rama al final.
- **Idiomas:** los textos de platos salen de `i18n[lang].dishes[id]`. Escuchar `restaurant:locale-change` y probar el cambio ES/EN.
- **Imágenes:** sólo de la familia Nano Banana (el usuario pide Nano Banana 2), marcadas DEMO y con PROVENANCE (prompt exacto, jobs, URL y sha256). El usuario autorizó generar las piezas colgadas; el resto de imágenes nuevas, según el plan de `docs/PLAN-IMAGENES-NUEVAS-2026-12-12.md` y sólo con su aprobación por bloques.
- **Coste y privacidad:**
  - ningún vídeo ni compra de créditos sin el «sí» del usuario;
  - no iniciar sesión en Vercel con la cuenta del usuario;
  - nunca poner datos personales en peticiones externas.
- **Estado de CI:** en sesiones de Claude Code en la nube `gh pr` está bloqueado: usar `gh api repos/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pulls/N` (mergeable_state) y `.../commits/<sha>/check-runs`. Un fallo que pasa en local se relanza una vez con `gh api -X POST .../actions/runs/<id>/rerun-failed-jobs`; nunca se fusiona en rojo.
