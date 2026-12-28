# Plan unificado · objetivos y relevo (actualizado el 22/12/2026)

> **Para continuar con otra IA, empieza por [`RELEVO-28-12.md`](RELEVO-28-12.md)** (28/12, se mantiene al día).
>
> **29/12:** en `main`, dormidos, los lotes A a H (#371 a #378 y #380 a #385). En borrador: la caja ([#379](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/379)), la hamburguesa al scroll ([#386](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/386)) y Monta tu bol ([#387](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/387)), las dos a falta del OK de Juan. En marcha: Monta tu bol. Auditoría de Muse del 28/12, 23:50, registrada en [`BUZON-MUSE.md`](BUZON-MUSE.md). Mapa completo: [`PROMPT-MAESTRO-28-12.md`](PROMPT-MAESTRO-28-12.md).
> **22/12:** #307 (M04, cierre del alta, y su enlace con M05) y #308 (M09, primer tramo) **fusionadas** (`6aac308`, `bb2ba76`), dormidas. **Qué falta para terminar y para vender:** [`QUE-FALTA-22-12.md`](QUE-FALTA-22-12.md).
> **22/12, tarde:** M04 (cierre del alta), M05 desde el alta y M09 **validados en Preview** con datos ficticios ([`ENSAYO-M04-M09-22-12.md`](ENSAYO-M04-M09-22-12.md)). El ensayo encontró 2 fallos de M09 (carta sin pedidos y nombres en inglés), arreglados en la PR del arreglo. M13 (configurador) con la lista única de alérgenos, también validado en Preview (4/4). Interruptores retirados; Producción apagada.
> **23/12, madrugada (bucle nocturno):** #311 **fusionada** (`717860c`) y #312 reapuntada a `main`. P2 de Stripe en modo de prueba hecho: factura, impago, devolución y cancelación; la renovación mensual queda por ver en Stripe. Registro del bucle: [`BUCLE-NOCHE-23-12.md`](BUCLE-NOCHE-23-12.md).
> **23/12, mañana:** lote #312 + #313 **fusionado** (`3673eef`, `b5d5476`) con Muse 08:05 y el OK de Juan 08:10; Producción dormida (503). En borrador: M07 caritas dormidas (`M07_TEST`) y la renovación mensual vista en Stripe de prueba ([`BUCLE-NOCHE-23-12.md`](BUCLE-NOCHE-23-12.md), sección 8).
> **23/12, mediodía:** #314 **fusionada** (`a95082a`), Producción dormida. Webhook de facturación de prueba reapuntado a la Preview fija `ensayo/facturacion-23-12` y probado de punta a punta (alta y baja de Casa Prueba), con el OK de Juan. Falta de Juan: rotar el bypass de la Preview. Lista de lo que Claude necesita de Juan en Stripe: [`STRIPE-FACTURACION-SAAS.md`](STRIPE-FACTURACION-SAAS.md).
> **23/12, tarde (objetivo de Juan 10:30, demo para inversores):** #315 **fusionada** (`ee32a23`) con la auditoría de Muse y el OK de Juan de las 10:33, confirmado en el chat; Producción dormida. Paquete de las PR antiguas en [`PAQUETE-PR-ANTIGUAS-23-12.md`](PAQUETE-PR-ANTIGUAS-23-12.md); guion de demo con Casa Prueba en una Preview fija en [`DEMO-INVERSORES-23-12.md`](DEMO-INVERSORES-23-12.md) (ensayo 9/9); lista cerrada en [`QUE-ENSENAR-Y-QUE-NO-PROMETER-23-12.md`](QUE-ENSENAR-Y-QUE-NO-PROMETER-23-12.md).
> **23/12, tarde (Muse 10:46 y Juan 10:48–10:53):** fichas «En desarrollo» para lo que falta: **#317** en borrador, pestaña «Servicios» del Studio con 6 fichas (M19, M03, M09, M12, M14 y M21), dormida con `SERVICIOS_TEST`, demanda solo con clic anónimo o contacto consentido (candidata `food_studio_service_demand`, sin aplicar en Producción). Local 10/10 y 6/6, Preview 6/6, ensayo retirado.
>
> **23/12, tarde (Muse 10:56 y 12:15, Juan 10:57–12:16):** #316 corregida (demo honesta en Preview, enlace del mismo día, registro del ensayo, Checkout de Stripe no se enseña) y #317 en 29/29 y revalidada: **las dos FUSIONADAS** con la confirmación de Juan en el chat (#317 `384768c`, #316 `5e8bcfb`); Producción `9rf0pb019` dormida (503 en todo lo nuevo). #257 puesta al día con `main` (`8aabc5e`, un solo push). **Precio actual:** 29/49/79 €/mes sin comisiones ni alta (Juan 11:15; faltan IVA, permanencia y módulos). **Soporte:** correo en laborables, WhatsApp en horario comercial, urgencias en el plan alto (Juan 11:16). Repositorio: sigue público por coste; no se comparte con terceros.
>
> **24/12, mañana (Muse 11:11):** sin fusiones nuevas; siguen abiertas #257, #255, #198 y #196, y `main` en verde y dormida. #257 (cabeza `0254425`) tenía 14/35 porque 21 ejecuciones quedaron canceladas el 23/12. Relanzadas solo FS07 (`bolsa`) y FS10–FS11 (`pedidos`, workflow `servidor-pedidos.yml`), sin commit nuevo: las dos **en verde**, y #257 queda en 16/35. Los otros 19 cancelados siguen sin relanzar; #257 no es apta hasta que estén en verde, con la auditoría de Muse y el OK de Juan. Enlace demo nuevo de la Preview fija `demo/inversores-23-12` dado en el chat, no guardado en el repo. Buzón del 23/12 14:05 al 24/12 11:11 registrado en [`BUZON-MUSE.md`](BUZON-MUSE.md).
> **24/12, mediodía (Muse 11:59 y OK de Juan 12:32):** #319 **fusionada** (`56a4760`); Producción `eth88jp9n` dormida, humo correcto. Regla de Juan: solo se fusiona lo que está todo en verde; #257 no hasta 35/35. **12:42 (OK de Juan):** relanzados los 19 cancelados de #257 sobre `0254425`, sin commit: #257 en **35/35** y `CLEAN`, en borrador; se fusiona solo con el OK de Juan.
> **24/12, mediodía (Muse 12:56 y OK de Juan 12:56):** **#257 fusionada** (`7a3265e`): permisos en Studio, recuperación por local y pedidos, con el panel «Equipo y permisos» dormido (`EQUIPO_TEST`, nunca en Producción) y la migración de roles solo como candidata. **#320 fusionada** (`55d106c`). Producción `6285ooira` dormida, humo 14/14. Siguen abiertas #255, #198 y #196 (propuesta en [`PAQUETE-PR-ANTIGUAS-23-12.md`](PAQUETE-PR-ANTIGUAS-23-12.md)); #196 se rebasa ahora sobre `main`, que ya trae #257.
> **24/12, 13:24 (OK de Juan):** **#321 fusionada** (`5ef8854`). Producción `cac2rzhv8` dormida, humo 14/14. **#196** al día con `main` sin forzar (`2e72317`), conflicto de roles resuelto a favor de `main` + UUID estricto de 05: 7/7 en verde, `CLEAN`, borrador. **#198** al día (`3dfc48e`): 5/5 en verde, `CLEAN`, borrador; pendiente la aprobación visual de la portada. **#255 cerrada sin fusionar** por OK de Juan (conflictos y 8 migraciones en `supabase/migrations/`); rama `codex/dominios-01-02-ensayo` conservada para rehacerla con M21. Ninguna se fusiona sin el OK de Juan.
> **24/12, 17:19 (OK de Juan):** **#196 fusionada** (`5c4b30a`): ensayo aislado de publicación controlada y reversión, solo con SQL candidato y de pruebas. **#322 fusionada** (`78a2591`). Producción `27golq6jj` dormida, humo 14/14. #255 cerrada sin fusionar. Única PR abierta: **#198** (The Table), en borrador, pendiente del visto visual de Juan sobre la portada.
> **24/12, 23:07 (OK de Juan):** **#323 fusionada** (`fe03c30`), Producción `69vagpk84` dormida, humo 14/14. **Heroes WOW** (Portal QR, Levitating Banquet, Pizza Cyclone) construidos y dormidos en **#324** (borrador, 12/12 en verde), encendidos solo en la Preview de su rama ([`HEROES-WOW.md`](HEROES-WOW.md)). Ningún hero se fusiona sin el OK visual de Juan. Abiertas: #198 (visto visual) y #324 (visto visual).
> **25/12, 14:22 (Muse 14:20 + OK visual de Juan):** **#324 fusionada** (`fb43899`): Heroes WOW en `main`, dormidos; Producción `p85oc9wtu`, humo 15/15; variable `HEROES_WOW_TEST` borrada. **#325 fusionada** (`8810812`), Producción `jf187ectv`, humo 15/15. **#198** con el conflicto resuelto (`be87639`) y CI en verde, pero su Preview de Vercel falló por infraestructura (`BUILD_EXCEEDED_MAXIMUM_TIME`): no se fusiona ni se relanza sin la orden de Juan. Cambia la portada pública.
> **25/12, tarde (orden de Juan):** Preview de #198 relanzada (5/5 en verde) y **#198 fusionada** (`a0c1b92`): The Table ya está en la portada pública. Producción `j9t9pmdi7` dormida en lo demás, humo 15/15.
> **25/12, 15:31 (orden de Juan):** se siguen los 13 heroes WOW que faltan, por lotes, dormidos y con OK visual por lote; en total serán 18 (faltan 2 por nombrar). Lote 2 en **#327** y lote 3 en **#328** (apilada), los dos en borrador y encendidos solo en la Preview de su rama ([`HEROES-WOW-LOTES.md`](HEROES-WOW-LOTES.md)).
> **25/12, noche:** los 13 heroes de la lista están en PR en borrador y dormidos: lote 2 **#327**, lote 3 **#328**, lote 4 **#329** y lote 5 **#330**. Las tres últimas salen de la rama de #327, así que se fusiona primero esa. Cada PR está encendida solo en su rama de Preview. Faltan el OK visual de Juan por lote y los 2 heroes por nombrar hasta 18.
> **25/12, noche (Muse 16:41 + OK visual de Juan):** fusionadas #327, #328, #329 y #330, revalidando tras cada una. Main `972f038`, con los 16 heroes WOW dormidos en Producción. Variables de Preview borradas. Siguiente: lote 6 con Living Aquarium y Living Orchard (los que faltan hasta 18).

> **25/12, noche (2) (documento madre 18:56 y OK de Juan a las 19:06):** el total pasa a 19 heroes WOW con **Secret Recipe Book**. El lote 6 (#331, borrador, dormido) trae Living Aquarium, Living Orchard y Secret Recipe Book con sus presets Milenario, Abuela y Grimorio, y 28 imágenes nuevas de Higgsfield con procedencia. Pendiente: CI, el OK visual de Juan y Muse. Producción sigue dormida.

> **25/12, noche (3) (Muse 21:30 + OK visual de Juan 21:31):** #331 fusionada (main `27dec43`) y revalidada. Los **19 heroes WOW** están en main, dormidos en Producción. Variable de Preview del lote 6 borrada. Sin comprobar: Safari y móviles reales.

> **25/12, noche (4) (orden de Juan):** toda imagen nueva de cualquier lote va a la biblioteca de la plataforma. Las 28 del lote 6 entran en `catalogo.json` (familia `motor-heroes-wow`, 509 imágenes en total), en una PR en borrador. Falta Muse y el OK de Juan.

> **25/12, noche (5) (Muse 21:58 + OK de Juan 22:22):** #332 fusionada: la biblioteca de la plataforma incluye las imágenes nuevas de los heroes WOW (509 en total). Riesgos que anotó Muse a las 21:40, pendientes de decisión: repo privado/público, ramas divergentes, README y workflows.

> **26/12 (plan paralelo, orden de Juan 07:20):** seis líneas a la vez, cada una en su rama y su PR en borrador, dormidas y sin fusionar hasta Muse y el OK de Juan: M12 respuestas con datos publicados, M03 hoja A4 y escaneos, M04 banco de cartas sintéticas, M06 alta al club desde el QR, M17 reserva pública y hero en Studio. La deuda está en [`DEUDA-26-12.md`](DEUDA-26-12.md): repo público, ramas, README y workflows; decide Juan. Bloqueos anotados: cartas reales (M04), texto legal (M16) y canal de avisos (M17/M06).

> **26/12 (mañana, 2):** las seis líneas tienen su PR en borrador: #334 (M03), #335 (M12), #336 (M06), #337 (M04), #338 (hero en Studio) y #339 (M17), más #333 de docs. Cinco con el CI entero en verde. #338 tiene dos checks parados por infraestructura de GitHub, que no se relanzan sin Juan. Orden de fusión propuesto, por los archivos que comparten: #334 → #337 → #338 → #335 → #336 → #339, trayendo `main` antes de cada una. Falta Muse y el OK de Juan.

> **26/12 (mañana, 3):** con la auditoría de Muse (08:08) y el OK de Juan (10:33) se fusionan #333, #334 (M03), #335 (M12), #336 (M06), #337 (M04) y #339 (M17), revalidando tras cada una; main queda en `ef65cad`, Producción dormida y humo 15/15. #338 (hero en Studio) no entra: 24/25, por una puerta móvil roja en main desde #198 que se arregla en #340 (borrador). Siguiente: Muse y OK para #340, luego #338 con 25/25.

> **26/12 (tarde):** fusionadas #340 (`7f90c8d`) y #341 (`103f12f`); main en `103f12f`, Producción dormida y humo 15/15. #338 (hero en Studio) está en 25/25 y espera auditoría nueva de Muse y OK de Juan. Construida **Carta Pop Art Viva** ([`CARTA-POP-ART-VIVA.md`](CARTA-POP-ART-VIVA.md)), dormida en Preview: es el motion 20, los 19 heroes más este. Falta el OK visual de Juan y Muse. Regla de Juan para toda imagen nueva: hiperrealista y premium, nunca ilustración barata.
> **26/12 (tarde, 2):** la carta pasa a llamarse **Carta Viva**, con dos familias de piel sobre el mismo motor: pop y premium. Construidas las dos primeras premium, **Editorial Gourmet** y **Cine Noir**, en la misma #342, dormidas en Preview. El conteo no cambia: 19 heroes y 1 carta. Siguiente lote, solo si se valida: Atelier y Origen Premium. Falta el OK visual de Juan en móvil y Muse.
> **26/12 (14:15):** fusionada #342 (`8efeed9`) con la auditoría de Muse de las 14:09 y el OK visual de Juan de las 14:13. **Carta Viva** (Pop Clásico, Pop Editorial Premium, Editorial Gourmet y Cine Noir) está en main, dormida en Producción. Humo 15/15. #338 (hero en Studio) entra en conflicto con main y necesita ponerse al día, CI y auditoría nueva. Siguiente lote de la carta, cuando Juan lo pida: Atelier y Origen Premium.
> **27/12, 09:20:** fusionada #346 (`077a279`) con humo 15/15. **Momentos en Studio** construido y dormido en la rama `momentos/studio`: cada local usa su nombre, horario, carta y precios, y el dueño cambia la pizarra desde el móvil. Tabla nueva `restaurant_board` aplicada solo en la base de ensayo; en Producción, nada. Falta CI oficial, auditoría de Muse y OK visual de Juan. Detalle: `docs/MOMENTOS-EN-STUDIO.md`.
>
> **28/12, tarde:** **#371 (lote A) fusionada** (`7ab8b9d`), 89 de 89 en verde, dormida en Producción. **Segunda entrega de vídeos construida** en `escaparates/video-redes-musica`: diez sitios donde publicar con su formato, segundos y límite oficial comprobado; duración exacta de 6 a 60 segundos; ritmo, orden, portada y cierre; y música opcional, con tres piezas propias hechas con código. Falta que Juan escuche las músicas, su OK visual y Muse ([`VIDEO-DE-PLATOS.md`](VIDEO-DE-PLATOS.md)).

> **28/12, correcciones de Juan a los lotes A y B, EN COLA:** cuerda (fotos que corren por la cuerda, pinza que las suelta, fotos, vídeos y textos), entrada (se rompe por el troquel y confirma la reserva, con texturas) y vídeos (duración por red social y música opcional). Lista completa: [`CORRECCIONES-JUAN-28-12.md`](CORRECCIONES-JUAN-28-12.md).
>
> **28/12, lote B construido y dormido (orden de Juan de continuar):** **La Entrada** (la reserva como entrada impresa, con su estado real, calendario y resguardo) y **La Cuerda de la Casa** (los recuerdos del local colgados de una cuerda), tras `ENTRADA_CUERDA_TEST`. Cuerda, pinza, clavo, papel y pared, propios, hechos en Blender y en la biblioteca. 78 comprobaciones en Chromium y en el motor de Safari ([`LA-CUERDA-Y-LA-ENTRADA.md`](LA-CUERDA-Y-LA-ENTRADA.md)). Con el OK visual de Juan (28/12). Falta la auditoría de Muse y el móvil real. Relevo al día en [`RELEVO-28-12.md`](RELEVO-28-12.md).
>
> **28/12, Lote A de Escaparates (orden de Juan: «avanzar con la salida al lote A, vídeos de platos y reseñas»):** «Vídeo de tus platos» (M14) y «La Reseña en Escena» **construidos y dormidos** (`VIDEO_PLATOS_TEST`, nunca en Producción): seis movimientos, cuatro formatos y MP4 H.264 creado en el navegador del dueño, sin IA y sin subir nada ([`VIDEO-DE-PLATOS.md`](VIDEO-DE-PLATOS.md)). M14 ya no espera herramienta ni permiso para generar: mueve las fotos del local. **OK visual de Juan el 28/12.** Muse la dio por no apta (87/90) y los tres fallos están corregidos. **Orden de Juan del 28/12 para todo módulo: español e inglés, y el estilo y la marca de la plataforma;** ya aplicada aquí con `dos-idiomas.js`. Falta: verde completo, nueva auditoría de Muse, móviles reales y una subida de verdad a Instagram y TikTok. Aparte, el muro de reseñas en la web.
>
> **28/12 (dos encargos de Juan):** **1) Escaparates Pro:** repo propio auditado y lista de integraciones entregada a Juan. Propuesta: empezar por «Vídeo de tus platos» (M14), después pantalla del local y gráficos del resumen del dueño (M20). Nada integrado; elige Juan. **Segunda pasada entregada:** todas las piezas con dónde, cómo y por qué. **Regla nueva de Juan:** lo dibujado solo se permite en un módulo propio de Animaciones; el resto sigue en hiperrealismo. **2) Canvas de marketing y de empresa:** pendiente, va después. Los dos documentos viven fuera del repo, porque es público.
>
> **28/12, mañana (orden de Juan: buscar lo que no se haya subido):** revisadas copias, ramas, stash, PR cerradas y fotos. No falta código de producto. Rescatadas la causa del fallo de hornada ([`HORNADA-23-12.md`](HORNADA-23-12.md)) y la regla estricta de nombres de foto, que no estaba en la migración de permisos que se aplicaría. Detalle: [`INVENTARIO-RAMAS-27-12.md`](INVENTARIO-RAMAS-27-12.md), «Revisión del 28/12».
>
> **28/12, 09:10 (OK visual de Juan, con la auditoría de Muse de las 08:59: las cuatro aptas):** orden de fusión #365, #366, #368 y #367, una a una y en verde. **#365 fusionada** (`9af3d28`, 74/74) y **#366 fusionada** (`571e1eb`, 75/75): el lote 6 de Momentos en el Studio, los efectos arriba, el libro arreglado y «Personaliza tu portada» están en `main`, **dormidos**. Tras cada una, main en verde, Producción publicada en ese commit y humo 15/15. **#368 fusionada** (`04ec7e6`, 87/87): Katana Viva, primer lote, en `main` y **dormida**. **#367 (home comercial)** es la última y se cierra con esta misma PR, con el catálogo de la biblioteca rehecho con su generador: 748 archivos, los de las dos ramas, sin faltar ninguno. Se borra la variable de Preview de cada PR al fusionarla. Siguen pendientes los móviles de verdad y Firefox.
>
> **28/12 (orden de Juan: «Fusiona #370 y luego #369 revalidando en verde»):** #370 fusionada (`9b77501`): causa de hornada y regla estricta de nombres de foto, sin tocar ninguna base de datos. #369, «Un Solo Mantel», con OK visual de Juan, fusionada después, a las 10:37 (`f5160cb`), dormida y con su variable de Preview borrada. Sin auditoría de Muse escrita para ninguna de las dos ([`BUZON-MUSE.md`](BUZON-MUSE.md)). **Pendiente:** aplicar la regla de fotos en el sandbox, solo con orden de Juan.
>
> **28/12, 10:00 (orden de Juan):** ensayo de «Un Solo Mantel» construido con dos móviles simulados, dormido. Las reglas aguantan una red mala; falta el servicio en directo entre teléfonos de verdad ([`MOMENTOS-LOTE-7.md`](MOMENTOS-LOTE-7.md)).
>
> **28/12, mañana (orden de Juan de seguir en bucle):** **Katana Viva, primer lote, construido y dormido** (`KATANA_TEST`), en #368: portada «El Corte del Samurái», «Carta Ninja», dos pieles y su pestaña en el Studio ([`KATANA-VIVA.md`](KATANA-VIVA.md)). 12 fotos y 3 sonidos nuevos en la biblioteca. Falta auditoría de Muse, OK visual de Juan y móvil real. Verde oficial y sin fusionar: #365 (74/74), #366 (75/75) y #367, home comercial (62/62). Siguiente: lote 7 de Momentos; las fotos nuevas necesitan saldo del generador.
>
> **28/12, madrugada (orden de Juan «Sí, adelante»):** #365 en **74/74** (libro arreglado, web pública sin Studio, efectos arriba), en borrador: falta Muse y el OK visual. **«Personaliza tu portada»** construida aparte, rama `portada/personalizar`, apilada sobre #365: textos, platos, fotos, botones y datos de cada animación, sin nada inventado ([`HERO-EN-STUDIO.md`](HERO-EN-STUDIO.md)). Dormida. Se fusiona después de #365.
>
> **28/12, madrugada (todo a la vista en el Studio, orden de Juan):** los cuatro efectos («Hero de portada», «Momentos», «Carta Viva» y «Motion») son las primeras pestañas de la barra. Inventario completo y lo que falta: [`INVENTARIO-STUDIO-28-12.md`](INVENTARIO-STUDIO-28-12.md). Corregido además «Mundo en Miniatura»: en un equipo lento la subida tardaba varias veces más; lo destapó el control oficial.
>
> **28/12, madrugada (libro y web pública, pedido por Juan):** en `momentos/studio-6` (#365), el **Secret Recipe Book** llena la pantalla, la receta es la del plato que se sirve (de la carta del local) y en móvil nada se corta ni tapa el texto. La web pública de un local deja de enseñar el botón «Studio». Corregido un aviso de error de Ocean in the Room con la vista previa oculta. Siguiente, en su propia PR: «Personaliza tu portada» (textos, platos, fotos, botones y datos reales).

> **27/12, noche (Studio más claro y «Todo junto», pedido por Juan):** en la misma rama `momentos/studio-6`, «Hero de portada», «Momentos» y «Carta Viva» pasan arriba, al grupo «Efectos para tu web»; antes estaban al final, en «Más». Corregido además un fallo: los paneles de portada y Carta Viva no se repintaban si el proyecto cambiaba con ellos abiertos. Preview única con todo encendido, sin PR y sin fusionar: [`TODO-JUNTO-27-12.md`](TODO-JUNTO-27-12.md). Falta la auditoría de Muse y el OK visual de Juan.
>
> **27/12, noche (cierre):** **#364 fusionada** (`d3a66f8`, solo documentación) con la auditoría de Muse (apta, 4/4) y el OK de Juan de las 23:05: main en verde y humo 15/15. **Momentos, lote 6 en el Studio y en la web de cada local**, construido y **dormido** en la rama `momentos/studio-6`, en borrador ([`MOMENTOS-EN-STUDIO.md`](MOMENTOS-EN-STUDIO.md)). Con él, veinte piezas en el Studio. También se encienden y apagan desde el Studio móvil. Sin cambios de servidor ni de base de datos. Falta la auditoría de Muse y el OK visual de Juan.
>
> **27/12, 23:05:** **#362** (`7c00511`) y **#363** (`63ceab3`) fusionadas con la auditoría de Muse de las 22:55 (32/32 y 57/57) y el OK visual de Juan de las 22:56. En `main` y **dormidos**: el lote 6 de Momentos y el Studio móvil para el dueño y su equipo ([`STUDIO-MOVIL-ENTREGA.md`](STUDIO-MOVIL-ENTREGA.md)). Main en verde, Producción publicada en ese commit, humo 15/15 y las dos páginas apagadas en Chromium y WebKit. Seis variables de Preview borradas; solo queda la de la demo de inversores, a propósito. La tabla del Studio móvil está solo en el sandbox; base de Producción sin tocar.
>
> Pendiente del Studio móvil: entrar con cuenta real en la Preview (guardar y subir foto) y probarlo en un Android y un iPhone de verdad. Hasta entonces no se promete en la home. Esperan orden de Juan: lote 7, lote 6 en el Studio, visitas del club, votos en el servidor, Katana Viva y la home comercial.

> **28/12, madrugada (orden de Juan de seguir en bucle):** **home comercial construida y dormida** (`HOME_COMERCIAL_TEST`), en #367: los doce bloques aprobados, con el estado honesto de cada servicio y sin pedir datos ([`HOME-COMERCIAL.md`](HOME-COMERCIAL.md)). Apta para Muse (28/12 08:59) y con el OK visual de Juan (09:10). No se publica como oferta.
>
> **27/12, noche:** **#361 fusionada** (`d9e3b24`) con la auditoría de Muse y el OK de Juan de las 21:43. **Lote 6 de Momentos construido y dormido**, en PR borrador: La Cuchara, Mundo en Miniatura y Una Barra, Cien Años ([`MOMENTOS-LOTE-6.md`](MOMENTOS-LOTE-6.md)). Fotos hiperrealistas nuevas en la biblioteca (704 imágenes en el catálogo). Falta la auditoría de Muse y el OK visual de Juan. Encargado a las 21:50 el **Studio móvil** para el profesional registrado ([`STUDIO-MOVIL.md`](STUDIO-MOVIL.md)): va después, en su propia rama. Siguen esperando orden: lote 7, lote 6 en el Studio, visitas del club, votos en el servidor, Katana Viva y la home comercial.
>
> **27/12, 21:35:** **#360 fusionada** (`1223cc3`) con la auditoría de Muse de las 21:28 (apta, 50/50) y el OK visual de Juan de las 21:29. Momentos, lote 5, en el Studio y en la web de cada local, en `main` y **dormido**: main en verde, Producción publicada en ese commit, humo 15/15 y la página de ensayo del lote sale apagada en Chromium y en WebKit. Variable `HEROES_WOW_TEST` de su Preview borrada; solo queda la de la demo de inversores, a propósito. Base de Producción sin tocar. Con esto, los lotes 1 a 5 de Momentos (diecisiete piezas) están en el Studio; Marcado a Fuego, solo como vista previa. Esperan orden de Juan: lotes 6 y 7, conectar las visitas del club, contar los votos en el servidor, Katana Viva y la home comercial.
>
> Incidencias del control oficial de #360. «cita» falló en `76fbde3`: con la máquina lenta, la prueba escribía antes de que la reserva pusiera el cursor en el nombre; se corrigió la prueba, no la web. «localizador» se canceló en `b1f8521` por infraestructura: agotó sus 12 minutos descargando el repositorio, sin ejecutar ninguna prueba; se relanzó una vez, solo ese control, con el OK de Juan de las 21:18, y pasó sin commit nuevo.
>
> **27/12, 20:45:** **#359 fusionada** (`2a60fcd`, solo documentación) con la auditoría de Muse de las 20:20 (apta, 4/4) y el OK de Juan de las 20:27: main en verde y humo 15/15. **Momentos, lote 5 en el Studio y en la web de cada local**, construido y **dormido** en la rama `momentos/studio-5`, en borrador ([`MOMENTOS-EN-STUDIO.md`](MOMENTOS-EN-STUDIO.md)). La Conserva se abre con un código en la mesa y El Retorno usa los platos ocultos de la carta, con el voto por WhatsApp o correo. **Marcado a Fuego no sale en ninguna web**: el club cuenta puntos de pedidos, no visitas; conectarlo espera orden de Juan. Sin cambios de servidor ni de base de datos. Falta la auditoría de Muse y el OK visual de Juan.
>
> **27/12, 20:15:** **#358 fusionada** (`113ac50`) con la auditoría de Muse del 27/12 (apta, 26/26) y el OK visual de Juan. Momentos, lote 5 «Volver» (Marcado a Fuego, La Conserva y El Retorno), en `main` y **dormido**: main en verde, Producción publicada en ese commit, humo 15/15 y la página de ensayo sale apagada en Chromium y en WebKit, también con sus parámetros de ensayo. Variable `HEROES_WOW_TEST` de su Preview borrada; solo queda la de la demo de inversores, a propósito. Base de Producción sin tocar. Los lotes 1 a 5 de Momentos (diecisiete piezas) están construidos; el 5 no está todavía en el Studio. Esperan orden de Juan: lote 5 al Studio, lotes 6 y 7, Katana Viva y la home comercial.
>
> **27/12, 18:30:** **#357 fusionada** (`768a0cd`, solo documentación) con la auditoría de Muse de las 17:22 (apta, 4/4) y el OK de Juan de las 17:30: main en verde y humo correcto. **Momentos, lote 5 «Volver»**, construido y **dormido** en la rama `momentos/lote-5`, en borrador: Marcado a Fuego, La Conserva y El Retorno ([`MOMENTOS-LOTE-5.md`](MOMENTOS-LOTE-5.md)). Falta la auditoría de Muse y el OK visual de Juan. No está en el Studio: eso espera orden. Pendiente aparte: tres fotos antiguas de la biblioteca (flan, pulpo a la gallega y siu mai) tienen un hueco transparente dentro del plato.
>
> **27/12, 17:25:** **#356 fusionada** (`6244696`) con la auditoría de Muse de las 17:15 (apta, 45/45) y el OK visual de Juan de las 17:16. Momentos, lote 4, en el Studio y en la web de cada local, en `main` y **dormido**: main en verde, Producción publicada en ese commit, humo 15/15 y, aun forzando las piezas encendidas en un navegador de prueba, no sale ninguna. Variable `HEROES_WOW_TEST` de su Preview borrada. Base de Producción sin tocar. Con esto, los lotes 1 a 4 de Momentos (catorce piezas) están en el Studio. Esperan orden de Juan: lotes 5 a 7, Katana Viva y la home comercial.
>
> **27/12, 16:20:** **#355 fusionada** (`7e86d2a`, solo documentación) con la auditoría de Muse de las 15:53 (apta, 4/4) y el OK de Juan de las 16:01: main en verde y humo 15/15. **Momentos, lote 4, en el Studio** y en la web de cada local, **dormido**, en #356 borrador: catorce piezas en la pestaña Momentos ([`MOMENTOS-EN-STUDIO.md`](MOMENTOS-EN-STUDIO.md)). Falta la auditoría de Muse y el OK visual de Juan.
>
> **27/12, 15:45:** **#354 fusionada** (`f51b56c`) con la auditoría de Muse de las 13:04 (apta, 21/21), confirmada a las 15:37, y el OK visual de Juan de las 13:02. Momentos, lote 4, en `main` y **dormido**: main en verde, Producción publicada en ese commit, humo 15/15 y `momentos-horas.html` apagada allí. Variable `HEROES_WOW_TEST` de su Preview borrada. Siguiente, cuando Juan lo ordene: lote 4 al Studio. **Home comercial:** especificación aprobada por Juan (13:01) en el documento madre; **no construida ni publicada**, espera su línea de arranque.
>
> **27/12, 13:00:** **#353 fusionada** (`b9c0a8c`, solo documentación): main en verde, Producción publicada y humo correcto. **Momentos, lote 4 «Las horas y los grupos»**, construido y **dormido**, en PR borrador ([`MOMENTOS-LOTE-4.md`](MOMENTOS-LOTE-4.md)): Las Horas de la Casa, Tirón de Mantel y ¿Cuántos Sois?, con 25 fotos nuevas en la biblioteca. **Regla de Juan: hiperrealismo fotográfico en todo, nada de dibujos**; Katana Viva queda corregida con ella. Falta la auditoría de Muse y el OK visual de Juan. Después, el lote 4 al Studio.
>
> **27/12, 12:08:** **#352 fusionada** (`ae86ce7`) con la auditoría de Muse de las 12:06 (apta, 42/42) y el OK visual de Juan de las 12:07. Momentos, lotes 2 y 3, en el Studio y en la web de cada local, **dormidos**: main en verde, Producción publicada en ese commit, humo 15/15 y, aun forzando las siete piezas encendidas en un navegador de prueba, no sale ninguna. Variable `HEROES_WOW_TEST` de su Preview borrada. Base de Producción sin tocar. Siguiente en las 23 ideas: lote 4 «Las horas y los grupos». Aparte, Juan aprobó **Katana Viva** ([`KATANA-VIVA.md`](KATANA-VIVA.md)): documentada, no construida; espera su orden de arranque.
>
> **27/12, 11:40:** **#351 fusionada** (`2b95fb6`), dormida: main en verde, Producción publicada en ese commit, humo 15/15 y variable de Preview borrada. Por orden de Juan («Sí, lleva los lotes 2 y 3 al Studio en Preview dormida»), las siete piezas de los lotes 2 y 3 pasan al Studio y a la web de cada local con sus datos: **#352**, borrador, encendida solo en la Preview de su rama ([`MOMENTOS-EN-STUDIO.md`](MOMENTOS-EN-STUDIO.md)). Falta CI oficial, auditoría de Muse y OK visual de Juan. Después, lote 4.
>
> **27/12, 11:06:** Muse da por aptas #350 (14/14) y #351 (16/16) y Juan da el OK visual y de los sonidos, todo a las 11:03. **#350 fusionada** (`fd5b438`): rescate de las cinco mejoras de Codex. **No va dormida:** se ve en los locales con mapa, redes o WhatsApp encendidos. Producción publicada en ese commit, humo 15/15 y lo dormido sigue dormido. **#351, Momentos lote 3 «Antojo»,** se pone al día con main y se fusiona al quedar en verde, dormida; al fusionar se borra su variable de Preview. Desde hoy, todo lo que se genera (fotos, variantes y sonidos) se guarda en la biblioteca, ordenado: [`assets/biblioteca/LEEME.md`](../assets/biblioteca/LEEME.md). Siguiente: lote 4 «Las horas y los grupos» ([`IDEAS-MOTION-27-12.md`](IDEAS-MOTION-27-12.md)).
>
> **27/12, 10:36:** **#338 fusionada** (`95e91b3`, CI 38/38): los 19 heroes se eligen desde el Studio. Producción publicada en ese commit y dormida, humo 15/15; variable `HEROES_WOW_TEST` de su Preview borrada. Por orden de Juan se sigue con el [rescate de Codex](RESCATE-CODEX-27-12.md) (PR en borrador; **no va dormido**, son arreglos de módulos que ya están en `main`) y después el lote 3 «Antojo».
>
> **27/12, 10:23:** Muse da por aptas #338 (36/36) y #349 (4/4) a las 10:22 y Juan da el OK visual a las 10:23. #349 fusionada. **#338, Hero de portada en el Studio,** se pone al día con main y se fusiona al quedar en verde: los 19 heroes se eligen desde el Studio, dormidos en Producción; al fusionar se borra su variable de Preview. Siguiente: rescate de las cinco mejoras del [inventario de ramas](INVENTARIO-RAMAS-27-12.md) y lote 3 «Antojo».
>
> **27/12, 10:09:** **#348 fusionada** (`482258f`) con la auditoría de Muse de las 10:07 (14/14) y el OK visual de Juan de las 10:08: lote 2 de las 23 ideas (La Sobremesa al Revés, La Vela de tu Reserva y Te Invito), dormido ([`MOMENTOS-LOTE-2.md`](MOMENTOS-LOTE-2.md)). Main en verde, Producción publicada en ese commit y dormida, humo 15/15; variable de Preview borrada. Siguiente: lote 3 «Antojo» ([`IDEAS-MOTION-27-12.md`](IDEAS-MOTION-27-12.md)).
>
> **27/12, 08:50:** fusionadas #344 (`b626995`) y #345 (`4a54f55`) con la auditoría de Muse y el OK de Juan de las 08:44, revalidando tras cada una. **Momentos** (La Persiana, Vaho, Pizarra Viva y La Cuenta al Revés) está en main, dormido en Producción. Humo 15/15 y variable de ensayo borrada. #338 sigue en borrador: Muse la da no apta por 27/28, un check cancelado. Siguiente paso de Momentos: Studio, con la pizarra cambiando desde el móvil del dueño (necesita servidor).
>
> **27/12, mañana:** Juan aprueba el primer lote de ideas («Adelante»). Construido y dormido: La Persiana, Vaho, Pizarra Viva y La Cuenta al Revés, en `momentos.html` (rama `momentos/lote-1`, apilada sobre #344). 26 comprobaciones propias en verde. Falta CI oficial, auditoría de Muse y OK visual de Juan. Después: pasarlo a Studio y que la pizarra cambie desde el móvil del dueño. Detalle: `docs/MOMENTOS.md`.
>
> **27/12:** foto propia para los cuatro platos de la demo de Carta Viva que no la tenían (pan, quesos, bravas y pulpo), en la rama `fix/carta-viva-fotos`, y ya puesta en la demo del móvil. Con prueba para que no vuelva a pasar. Lista nueva de 23 ideas (8 heroes, 7 motions y 8 motores) en [`IDEAS-MOTION-27-12.md`](IDEAS-MOTION-27-12.md): **nada construido, elige Juan**.
> **26/12 (14:40):** la demo tiene ya **una portada única para el móvil** (`demo.html`, solo en la rama `demo/inversores-23-12`), con 38 destinos y vuelta a la portada desde cada pantalla. Reservas (M17) y alta al club por QR (M06) funcionan de extremo a extremo en la Preview contra el sandbox, por primera vez. No cambia nada en main ni en Producción, y no añade ninguna promesa de venta.
> **26/12 (23:13):** fusionada #343 (`a982303`, solo documentación) con la auditoría de Muse de las 14:41 y el OK de Juan de las 18:33. Producción dormida y humo 15/15. Sigue pendiente #338 (hero en Studio): traer main, regenerar el catálogo de la biblioteca, CI, auditoría nueva de Muse y OK de Juan.
> **26/12 (noche):** #338 (hero en Studio) puesta al día con main y sin conflictos. Hero de portada y Carta Viva funcionan juntos, con prueba propia. Falta auditoría nueva de Muse y OK visual de Juan; hasta entonces, borrador y dormida.
> **27/12 (09:50):** con la auditoría de Muse y el OK visual de Juan de las 09:32, **#347 fusionada** (`03cf5a9`): Momentos en el Studio y pizarra en vivo. CI en verde (43/43), Producción publicada y dormida, humo 15/15; variable de Preview borrada. **#338 al día con main** (`03cf5a9`): entra sin conflictos. Se ha corregido un defecto que no veían las pruebas (la portada de siempre se seguía viendo debajo del hero) y se ha resuelto la convivencia con La Persiana ([`HERO-EN-STUDIO.md`](HERO-EN-STUDIO.md)). Juan quiere las 23 ideas por lotes supervisados: el lote 2 va en su propia rama. **Ramas inventariadas**, sin fusionar ni borrar ninguna: [`INVENTARIO-RAMAS-27-12.md`](INVENTARIO-RAMAS-27-12.md).

**Este es el único documento de objetivos del repo.** Quien termine una tarea lo actualiza en la misma PR.

**Reparto de autoridad** (decidido por Juan el 20/12):
- **El repo manda en ESTADO:** qué existe y en qué nivel.
- **El documento madre de Food Studio manda en INTENCIÓN:** producto, orden de fases, competencia, precios y líneas rojas. Vive **fuera del repo**: carpeta hermana `../food-studio-pack/`, Drive y Google Docs. No se copia aquí.
- Cada contradicción entre los dos se señala, no se resuelve en silencio.
- Al cerrar cada sesión: actualizar este plan en la PR y proponer a Juan la fila para el registro del documento madre.

Prompt único para cualquier IA: [`docs/PROMPT-CONTINUAR-CLAUDE-2026-12-20.md`](PROMPT-CONTINUAR-CLAUDE-2026-12-20.md). En la primera sesión con Food Studio, Juan pega además el prompt de arranque del pack.

## 1. Niveles de evidencia (usarlos siempre)

| Nivel | Significa |
|---|---|
| **Producción verificada** | Probado en vivo con datos y sesión reales. **Hoy: solo M01 con un local de prueba** (Casa Prueba M01): web publicada, pedido de recogida cobrado con Stripe en modo de prueba y bandeja de cocina (21/12) |
| **Código en `main`** | Existe y tiene pruebas, pero está apagado o sin base de datos de Producción |
| **PR o rama** | Fuera del producto hasta que Juan la apruebe |
| **Solo contrato o diseño** | Modelado, sin implementación real |
| **No existe** | Buscado y no encontrado |

Desplegado no es funcionando, y un check en verde no es aceptación.

## 2. Qué leer, en este orden

1. **Este archivo.**
2. [`docs/M01-PRODUCCION.md`](M01-PRODUCCION.md): inventario de producción, riesgos R0–R5, orden de encendido y prueba de humo.
   - [`docs/M01-GUION-ENCENDIDO.md`](M01-GUION-ENCENDIDO.md): el guion paso a paso para Juan (Supabase, Vercel, Stripe en modo de prueba y prueba de humo).
3. `docs/PROMPT-CODEX-2026-12-16.md`: reglas de la plataforma, repos y Supabase.
4. `docs/RELEVO-ACTUAL.md` y `docs/FICHA-05-SERVIDOR.md`: qué hay en `main` y qué guarda el servidor.
5. `docs/FOOD-STUDIO.md`: la guía de producto del 15/12. Se lee como diseño, no como lista de tareas.
6. Según el tema: `docs/ATENCION-247.md`, `docs/CONNECT-COBROS.md`, `docs/DOMINIOS-HOSTING.md` y `docs/ESTADO-MOTORES-Y-PENDIENTES.md`.

## 3. Forma de trabajar

**Bucle por tarea:**
1. Auditar qué hay en `main` y en las PR abiertas. Nada se reimplementa.
2. Implementar reutilizando lo que ya existe.
3. Probar en serie, con red y con recursos locales.
4. Revisar visualmente con Playwright y Chromium (320, 390 y 1280 px).
5. Documentar.
6. Integrar solo con todos los checks en verde, la PR en estado CLEAN **y el OK de Juan**.

**«Hecho»:** es el criterio «hecho cuando…» de la ficha, probado en el entorno que pida (Producción, Preview conectado, sesión real o papel impreso), no solo con el CI en verde.

**Normas:**
- Una rama y una PR por tarea. Push normal: nunca `--force` ni `git stash` a secas.
- Un bloqueo se anota aquí y se pasa a la siguiente tarea independiente **de la misma fase**.
- Prohibido:
  - relanzar Actions a mano;
  - crear funciones de Vercel (ver R3 en M01);
  - tocar secretos;
  - encender producción sin el OK de Juan;
  - generar imágenes o vídeos sin permiso.

## 4. Fases (orden del documento madre) y estado

Sin saltar puertas: una fase empieza cuando la anterior cumple su puerta de salida.

### Fase 1 · Cierre (en curso)

| Ficha | Qué es | Nivel hoy | Siguiente paso | Quién |
|---|---|---|---|---|
| **M01** Producción | Base de datos, variables, Studio en Producción, pagos y prueba de humo | **Encendido el 21/12 para un solo local (Casa Prueba M01) y con Stripe en modo de prueba.** Prueba de humo pasos 1–4 superada: pedido `R0D5BC5A693` cobrado 12,00 € y recogido; un solo aviso de Stripe y una sola entrada en cocina. Corregido por el camino: #267 (permiso de lectura de `service_role`) y #268 (Account Links v2). Después: #269 (Cobros refresca el alta), #271 (la web no hereda la demo LÚMINA), #272 (Studio sin «Preview» y cabecera neutra) y #273 (errores de Stripe en el registro) y #274 (aviso de plantillas), fusionadas. **22/12: paso 6 superado y M01 cerrado también en persistencia** (Juan en la Bandeja: `R0D5BC5A693` sigue recogido, sin duplicados). Registro en `docs/M01-PRODUCCION.md` §7 | Arreglo aparte: metadatos «LÚMINA» en la carta publicada (§7.5). Club (paso 5) cuando se abran altas. Prueba por una persona sin acceso técnico | Claude (código), Juan (cuentas y variables) |
| **M02** Piloto | #256 (con #252), #258 y #257 validadas en Preview conectado y en papel | PR en borrador. 21/12 noche, en Preview conectado con datos ficticios retirados al terminar: **#256** reintento y respuesta perdida sin duplicados, firma alterada 401, retirada sin restaurar datos (CI 7/7); **#258** retirada de cocina con la carta abierta por URL sin recargar (~8,5 s y ~22,5 s; CI 16/16); **#257** migración de permisos aplicada solo al sandbox, 44/44 con sesiones reales, en auditoría de Muse (CI 25/25). Detalle en [`ESTADO-2026-12-21.md`](ESTADO-2026-12-21.md) | #257: auditoría de Muse y OK de Juan. #258: revisión de recetas por cocina, papel A4 y destino de la migración. #256: recuperación programada (cron diario, solo en Producción), entrega real por Zernio y segundo espacio con datos. Decisiones de Juan en la sección 3 del estado | Juan valida, Claude prepara |
| **M16** Legal y cookies | Páginas legales y banner en todo el sitio | Rama `feat/legal-cookies-calc` sin PR, con huecos y BORRADOR; banner solo en las páginas legales | Juan aporta marca, razón social, NIF/CIF, domicilio, correo y dominio, y designa revisor. Después, una PR propia (nunca arrastrada por `feat/reservations-prepaid-pricing`) | Juan, después Claude |
| Ficha 05 · Publicación controlada (#196) | Ensayo aislado y plan de reversión | PR en borrador | Encaja dentro de M01 y M02 | Juan decide |

### Fase 2 · Entrar en el local
M03 QR dinámico · M04 alta desde foto · M05 informe de auditoría. Base existente: el QR estable de #258.

### Fase 3 · Que el cliente vuelva
M06 club · M07 reseñas · M08 mesa que pide ayuda · M09 estados y repetir pedido · M17 reservas sin huecos · M18 perfil.

Va aquí el antiguo **objetivo B (pago completo):**
- franja horaria y entrega en el pago;
- canje de puntos con `rewards_redeem`.

La rama `feat/reservations-prepaid-pricing` es material de partida de M17, nunca una fusión automática.

**M09, primer tramo (#308, fusionada el 22/12, `bb2ba76`, dormido con `M09_TEST`):**
- «Repetir mi pedido» en «Mi cuenta», con los precios y los alérgenos de hoy;
- en el seguimiento, el retraso se dice con honestidad y la cancelación se explica;
- sin migraciones; detalle en [`M09-REPETIR-Y-ESTADO.md`](M09-REPETIR-Y-ESTADO.md);
- falta el pedido desde la mesa (necesita migración) y decidir el consentimiento del historial;
- validado en Preview el 22/12. Arreglos del ensayo: con una carta sin pedidos no se ofrece la bolsa, y los nombres salen en el idioma de la carta.

### Fase 4 · Vender
M10 comparativa y oferta · M11 captación · M12 Atención 24/7 acotada (incluye el antiguo **objetivo C**, Atención 24/7 en español) · M19 canales · M20 panel de valor · M21 dominio, hosting y marketing (#255 es material de partida).

Precios: **29/49/79 €/mes, sin comisiones ni alta: decisión PROVISIONAL de Juan del 21/12** (sustituye a la estimación 19/39/69, nunca aprobada). No es una oferta y no se publica en Producción; IVA, permanencia y reparto de módulos, pendientes. Piedras C01–C03 esculpidas en [`PIEDRAS-C01-C03.md`](PIEDRAS-C01-C03.md).

### Fase 5 · Escaparate
M13 configurador · M14 foto a vídeo (incluye el antiguo **objetivo E**, comparador de FS18) · M15 NFC.

También van aquí:
- el antiguo **objetivo D** (Mis fotos v2);
- el antiguo **objetivo H** (revisión visual de presets y motores), salvo fallos que bloqueen la fase 1.

### Food Studio FS01–FS19 (nivel real)
Las 19 fichas están en **código en `main`**, con pruebas. Ninguna está en producción verificada.
- Las de servidor (FS08–FS17) están aplicadas **solo en el sandbox**.
- FS19 es solo un contrato, sin IA.

Lo que falta de cada una lo recogen las fichas M de arriba. No se reimplementa.

## 5. Bandeja de PR (22/12)

**Segundo lote del 22/12 (noche), con el OK de Juan tras la auditoría de Muse: #299 → #300 → #301 → #302 → #298 → #303, fusionadas una a una.**
- Commits: `e2e099a`, `c854dcf`, `2ac0073`, `57e340f`, `0d60fe4` y `cf22349`.
- **Antes de cada fusión:**
  - conflicto con el `main` nuevo (`git merge-tree`): ninguno;
  - estado en GitHub: MERGEABLE CLEAN, con los checks de la PR en verde (11, 5, 20, 15, 4 y 4);
  - pruebas de la PR y de lo que comparte, **en local** sobre el resultado de la fusión, sin relanzar Actions:
    - #300: C05 5/5;
    - #301: M13 9/9 y 4/4, C05, M03 17, M08 18, M17 8/8 y 16, visita 47, M05 19, FS10 y FS11 10/10;
    - #302: M04 6/6 y 8/8, FS02 12/12, FS01 16/16, FS05 13/13, FS06 11/11, class32 68/68 y M13 4/4.
- **Después:** humo de `main` en verde en cada fusión y Producción READY hasta `0d60fe4`; el despliegue de `cf22349` (solo docs) estaba aún en construcción en la última consulta.
- Nada se activó en Producción, no se aplicó ninguna migración y no hubo cobros, datos ni envíos reales.
- Lo nuevo queda dormido: configurador M13 (`CONFIGURADOR_TEST`) y alta de M04 (con `?tienda=ensayo`, o en el Studio normal con `M04_TEST` desde #305).

**Fusión por lotes del 22/12 (OK de Juan tras la auditoría de Muse). Resultado: las 15 PR fusionadas, todas dormidas; #291 necesitó repetir sus checks por el fallo intermitente de cocina.** Orden acordado: #297; Lote B #282 → #284 → #289; Lote C #281 → #283 y #294 → #295; Lote D #286 → #287 (dormida), #288, #290 → #293 → #291 (dormida, tras traer main), #292. Cada PR se revalida contra el `main` nuevo y repite checks antes de fusionarse. Tras cada lote: CI de `main`, despliegue de Producción y humo corto de Casa Prueba M01. **Nada se activa en Producción y ninguna migración se aplica** (las de estas PR van solo como candidatas en `supabase/candidates/`). Fuera: #257, #255, #198 y #196.

| Paso | Estado (22/12) |
|---|---|
| #297 · registro de la pila del fallo intermitente de cocina | **Fusionada** (`42a38e5`). CI de `main` en verde, Producción READY, humo de Casa Prueba bien (carta con 3 platos; Atención 24/7 sin sesión 401; `/private` no se sirve; nada de lo dormido responde encendido) |
| Lote B · #282 M03 QR por mesa, #284 M08 mesa que pide ayuda, #289 M15 NFC (dormidas) | **Fusionadas** (`ff13736`, `376ecb9`, `7a44b7a`). #282: el check «humo» se canceló una vez por infraestructura (instalación de Chromium lentísima en GitHub); con el OK de Juan se subió una nota a su documentación y los 9 checks pasaron. #289: conflicto con main en el workflow de M03 resuelto juntando los pasos de M08 y M15 (M03 17/17, M08 18/18 y 11/11, M15 7/7 en local; 5/5 checks). CI de `main` en verde, Producción READY, humo bien: QR (`qr-status` apagado, el salto no da destino) y mesa (`404 qr`) dormidos. Migraciones de QR y avisos de mesa: solo candidatas, sin aplicar |
| Lote C · #281 C01–C03 hoja de visita, #283 M05 informe, #294 C10–C11 Herramientas comerciales, #295 C12 calculadora | **Fusionadas** (`b642993`, `00cc5fe`, `c432a90`, `d85e901`). #294: conflicto en `vercel.json` resuelto dejando una sola redirección de `/private` y la configuración de la función de cocina de #294 (13/13, 47/47, 19/19 y 30/30 en local; 16/16 checks). CI de `main` en verde, Producción READY, humo bien: `visita-status` apagado, `/private` redirige (307), Herramientas comerciales sin sesión 401. Precios 29/49/79 € solo en `private/`, nunca servidos en Producción |
| Lote D · #286 M06 club que vuelve, #287 M18 volver a invitar, #288 M20 resumen semanal, #290 M17 reservas sin legal, #293 C06 reglas de prepago, #292 C05 lista de espera (dormidas) | **Fusionadas** (`cb74e48`, `f5b6ca4`, `dea14ed`, `35e2a9d`, `5d32269`, `424f321`). Conflictos resueltos conservando las dos partes: #287 con M06 (`server/customers.mjs`, panel de clientes, workflow y prueba de Studio; 9/9, 11/11, 8/8 y 15/15), #290 con la hoja de visita (`visita-status` y `reservas-ensayo-status`; 16, 10, 47, 13, 12 y 18 en local), #292 con QR y mesa (C05 12/12 y 5/5). CI de `main` en verde, Producción READY, humo final bien: `visita-status`, `reservas-ensayo-status`, `espera-status` y `qr-status` responden `enabled:false`; QR y mesa `404`; Herramientas comerciales sin sesión 401; `/private` redirige. Nada se activó y ninguna migración se aplicó (todas siguen como candidatas) |
| #291 · M17 libro de reservas en la base (dormida) | **Fusionada** (`d0aa347`). La primera vez falló un check (`paper` → `tests/kitchen-public-e2e.mjs`; al principio se atribuyó por error a `tests/kitchen-public-pg.mjs`, que pasó en ese run; el fallo intermitente de cocina pública registrado en #297: `pageerror` en `restaurant-cloud-preview.js:268`, en el bloque de error de `bootSite`, tras una retirada que tardó 24,9 s). #291 no toca esa parte y en local pasó 3 de 3. Con el OK de Juan se subió una nota a `docs/M17-RESERVAS-SIN-LEGAL.md`; al traer de nuevo `main` apareció un conflicto con #292 en `restaurant-cloud-preview.js`, resuelto conservando los dos paneles de Studio (libro de reservas y lista de espera, cada uno con su interruptor). 13/13 checks. CI de `main` en verde, Producción READY, humo bien; el libro sigue apagado (`RESERVATIONS_BOOK_TEST`, nunca en Producción; la ruta sin sesión responde 401) |

**Variables puestas solo en Preview el 22/12 (Producción, nada):** `COMERCIAL_USERS` (cuenta dueña de prueba del sandbox, por id de usuario) y `RESERVAS_ENSAYO_TEST=1`.

| PR | Estado | Nota |
|---|---|---|
| #299 (rama `fix/paper-bootsite-aviso`) | **Fusionada el 22/12** (`e2e099a`) | 22/12: fallo intermitente del check `paper` («Carta, QR y alérgenos», run 51077468905). No estaba en `kitchen-public-pg.mjs` (pasó) sino en `tests/kitchen-public-e2e.mjs`: tras «Actualizar carta» la prueba vuelve a abrir la carta; si `/api/quotes` tarda, Chromium corta esa petición al navegar, `bootSite` cae en su `catch` y la página de prueba no trae `#restaurant-cloud-title`, así que el aviso rompía con `TypeError`. Arreglo en `restaurant-cloud-preview.js`: el aviso crea el título si falta, y una red caída o una petición cortada muestran «La web no está disponible ahora mismo…» en vez del texto del navegador. Caso nuevo determinista (respuesta retenida y nueva navegación; red cortada): falla sin el arreglo y pasa con él. Fusionada con el OK de Juan tras la auditoría de Muse |
| #269, #270, #271, #272, #273, #274 | **Fusionadas el 21/12** | Cobros refresca el alta, registro del encendido, la web sin datos de la demo, Studio sin «Preview» con cabecera neutra, errores de Stripe en el registro y aviso de plantillas LÚMINA/MAREA |
| #266, #267, #268 | **Fusionadas el 21/12** | R5 (un solo local), permiso de lectura de `service_role` y Account Links v2 |
| #261, #262, #263, #264, #265 | **Fusionadas el 20/12** | OK de Juan: M01 inventario, R0, R1, R2 y guion de encendido (#265, tras la auditoría de Muse), una a una con checks en verde |
| #172, #173, #245, #246, #247, #248 | **Fusionadas el 20/12** | Aprobadas por Juan: prueba y arreglo de Chromatic, carta en lectura (fichas 07, 10, 13, 16, 17 y 18) |
| #277, #278, #279 | **Fusionadas el 21/12** | Estado de la tarde y noche, prueba intermitente de plantillas (MAREA) y validación de #256/#258 |
| #257, #258 | Borrador | 21/12 noche: #257 en auditoría de Muse, migración de permisos aplicada solo al sandbox (44/44 con sesiones reales) y fallo intermitente de la ficha corregido en el motor (CI 25/25 en `2f680e2`); #258 probada en la Preview redesplegada: la retirada llega a la carta abierta sin recargar (CI 16/16 en `d485228`). Siguen en borrador hasta validar M02 (ver [`ESTADO-2026-12-21.md`](ESTADO-2026-12-21.md)) |
| #256 (contiene #252) | Borrador | M02. Prueba A, reintento y respuesta perdida pasados el 21/12 en Preview conectado; `main` fusionado otra vez (`8d4acc5`, CI 7/7, limpia). Variables `ATTENTION_*` y `RESTAURANT_CONNECT_*` ya en Preview |
| #255 | Abierta | M01/M21. La revisión automática la rechazó por riesgo: necesita la decisión de Juan |
| #196, #198 | Borrador | Ficha 05 (decide Juan) y portada The Table (revisión visual de Juan) |
| #188, #199 | **Cerradas el 20/12** | Ficha 61 aplazada (la rama se conserva). Guía de Food Studio ya en `main` |

## 6. Pendiente de Juan (ninguna IA lo hace)

- **M01:** encendido el 21/12 (fases A–G y humo 1–4) y arreglos #269–#274. Falta: repetir la prueba el 22/12; Club al abrir altas; prueba por una persona sin acceso técnico; decidir cuándo pasar a clave real de Stripe; decidir si el aviso de plantillas debe pasar a bloqueo.
- **M02:** papel e impresora para la A4; revisión de recetas y avisos por cocina; si la migración de cocina pasa a `supabase/migrations/`; cómo lanzar la recuperación programada de Atención (hoy el cron es diario y solo en Producción); decidir qué hacer con las 15 fichas incompletas.
- **M16:** datos legales del titular y quién revisa los textos.
- **Fusión 22/12:** cerrada, las 15 PR en `main`. Intermitencia de `tests/kitchen-public-e2e.mjs`: arreglada en #299, **fusionada el 22/12** (el bloque de error de `bootSite` daba por hecho el título del diálogo; ahora lo crea si falta y el visitante ve un aviso claro; caso nuevo que falla sin el arreglo). Queda por revisar `versionConflict()` en el editor, que da por hechos el mismo título y la lista de proyectos.
- **Dormidas en `main`, sin activar:** QR por mesa (M03), mesa que pide ayuda (M08), NFC (M15), hoja de visita y Herramientas comerciales (C01–C03, C10–C12), informe (M05), club que vuelve (M06), volver a invitar (M18), resumen semanal (M20), reservas sin legal y reglas de prepago (M17, C06), libro de reservas en la base (M17) lista de espera (C05), configurador «monta tu plato» (M13) y alta desde la carta (M04, panel Pedido con `?tienda=ensayo`). Sus migraciones siguen como candidatas en `supabase/candidates/`, sin aplicar en ninguna base. Encender cualquiera en Producción necesita el OK de Juan.
- **Vercel:** plan **decidido el 20/12 (Pro)**; queda el presupuesto y las alertas, y rotar el «bypass».
- **Supabase:** protección de contraseñas filtradas y revisar la app externa autorizada el 17/12.
- **Repo:** volver a hacerlo privado (hoy es público).
- **Otros:** licencia comercial de la previsión del tiempo (Open-Meteo o MET Norway); WhatsApp de empresa, Instagram profesional y clave del AI Gateway (M12).

## 7. Bucle del 22/12/2026, tarde (ensayo de lo dormido y piedras)

Nada fusionado, nada en Producción, sin cobros, ni datos reales, ni envíos. Todo lo encendido se apagó y se retiró al terminar.

**#298 y #299:** limpias y en verde. Se fusionaron después, en el segundo lote del 22/12 (ver sección 5).

**Ensayo de lo dormido en Preview + sandbox** (detalle en `docs/ENSAYO-DORMIDAS-22-12.md`):
- **Lado público: 23/23** en la Preview `900407e`.
  - QR por mesa (M03) y llamada al camarero (M08), sin duplicar.
  - Lista de espera (C05): mismo ticket al repetir.
  - Hoja de visita.
  - Reservas de ensayo.
  - Prepago, a 390 y 1280 px.
- **Lado del dueño, en Postgres del sandbox con la identidad del dueño:**
  - M08: pasa a «en camino» y no deja volver atrás.
  - C05: la oferta de mesa con su plazo, que el cliente vio («Mesa 4 · 4:31»).
  - M17: la regla de 90 minutos rechaza la doble reserva (primera vez probada) y guarda el historial.
  - Otro usuario no ve nada.
  - M06, M18 y M20 se ejecutan, y anon no puede.
- **Un defecto real:** la página de espera mostraba «null». Arreglado en **#300**, fusionada (la prueba falla sin el arreglo).
- **Limpieza:**
  - sandbox otra vez en 3 proyectos y 1 publicación, sin tablas ni funciones de ensayo;
  - las 7 variables de la rama, a «0» con la nota «borrar».

**Piedras** (detalle en `docs/PIEDRAS-PENDIENTES-22-12.md`):
- **M13 configurador:** **#301**, fusionada, con modelo, página dormida (`CONFIGURADOR_TEST`) y 9/9 + 4/4 en local.
  - **Segundo tramo (22/12, noche):** **#311, fusionada el 23/12** (`717860c`, con el OK de Juan y la orden de Muse de las 00:15; Producción lista y lo dormido en 503), rama `m13/tramo-2-pedido`, con base `main` desde que entró #310. El plato montado entra en la bolsa, el servidor lo recalcula solo con `CONFIGURADOR_TEST` (nunca en Producción) y cocina lee pasos y alérgenos. Sin migración. Local: 8/8, 3/3 (Postgres), 7/7 y 6/6. **Preview 22/12: 5/5**, interruptor real, carta ficticia retirada; 1 fallo arreglado («Cambiar menú» en el plato montado). Paquete para la auditoría de Muse y el OK de Juan.
  - **Editor de plantillas en Studio (23/12):** **#312**, en borrador, rama `m13/editor-plantillas`, apilada sobre #311. Formulario en español sin JSON en el panel Pedido; guarda en el borrador del Studio y no publica. Dormido: fuera de localhost solo si `configurador-status` está encendido (nunca en Producción). Sin migración ni servidor. Entra en el Studio normal, sin `?tienda=ensayo` (Muse 00:10). Local: `m13-editor` 6/6 y `m13-editor-e2e` 13/13. **Preview 23/12: 4/4**, y #311 5/5 en la misma Preview; sin sesión no se alcanza; todo retirado. Siguiente: fusionar #311 con el OK de Juan, reapuntar #312 a `main` y su CI completa (orden de Muse de las 00:15).
  - **Auditoría de Muse del 23/12, 07:48 (aplicada):** buzón del 23/12 registrado en #312 (llega a `main` con el lote). Paquete de re-auditoría de #312 y resumen de #313 en `docs/LOTE-312-313-23-12.md`. #312 y #313 se fusionan entre sí sin conflictos. Nada fusionado ni cerrado.
  - **Auditoría de Muse del 23/12, 07:19 (aplicada):** ensayo de #312 en Preview sobre `main` + #312, **4/4** con Chromium real y todo retirado; #312 al día con `main`. Propuesta para las PR antiguas: rescatar #257, #196 tras #257 y #198 si Juan aprueba lo visual; cerrar #255 y rehacerla cuando entre M21. Detalle en `docs/BUZON-MUSE.md`. Siguiente: auditoría de Muse y OK de Juan del lote #312 + #313.
  - **Buzón de Muse:** las entradas de 22:53, 22:56, 23:08, 23:14 y 23:23 constan en `docs/BUZON-MUSE.md`. «movil» de #310 se relanzó una vez (excepción de Muse de las 23:23) y salió verde (20/20). **#310 fusionada** con el OK de Juan: `ef026b0` en `main`; Producción lista, M04, M09 y M13 siguen en 503.
- **M04 alta desde foto:** **#302**, fusionada y dormida.
  - Modelo del borrador de carta: 6/6 en local.
  - **Pantalla de revisión en el Studio** (panel Pedido, `?tienda=ensayo`): 8/8 e2e en el Studio real, en local.
  - Los platos entran ocultos y en borrador FS02.
  - **Tercer tramo, #305, fusionada (`991444e`):**
    - lector local de la foto con `tesseract.js` 7.0.0;
    - acceso desde el Studio **sin** `?tienda=ensayo`, dormido con `M04_TEST` y nunca en Producción.
    - Pruebas en CI: `m04-lector-foto-e2e` 8/8.
    - Lector real en local, con una carta ficticia: limpia 12/12 nombres y 11/11 precios; con «foto» mala, 11/12 y 10/11.
    - **Preview 5/5** con el lector real y `M04_TEST` solo en la rama: 12 platos leídos en unos 2 s y añadidos ocultos y en borrador. Después, `M04_TEST=0` y comprobado que vuelve a estar apagada.
    - Las dos condiciones de Juan para usarla están cumplidas en ensayo. Falta medir con cartas reales del piloto.
  - **Cuarto tramo, cierre del alta (#307, fusionada el 22/12, `6aac308`):**
    - varias fotos de una vez y botón propio en español;
    - métrica de la ficha (tiempo y correcciones por carta), guardada en el navegador;
    - QR de la carta pública al terminar si el local tiene web en la nube; si no, se dice y no se inventa.
    - **Fallo real corregido:** «Mis fotos» abría su biblioteca en lugar de la cámara al pulsar el control de M04.
    - El mismo alta deja el borrador del informe de mejoras de M05.
    - Corregido el informe: los alérgenos «sin confirmar» ya no cuentan como declarados.
    - Pruebas: `m04-cierre-alta-e2e` 6/6; M04, M13, «Mis fotos», FS01, FS02 y class32, en verde en local.
- **M07:** casi entero en `main`. **Contradicción con la ficha:** mandar a Google solo las buenas es filtrar reseñas y Google lo prohíbe. Se mantiene «lo mismo para todos».
- **M10, M11, M12, M14, M19, C09/M21:** auditoría y diseño, sin código. M11 y M19 están bloqueadas por sus propias condiciones.
- **M16:** la rama `feat/legal-cookies-calc` está preparada, con 9 datos del titular por rellenar. No se publica.

**Decidido por Juan (22/12, noche):**
- **Lote #298–#303:** fusionado tras la auditoría de Muse (sección 5).
- **M04:**
  - lector de texto **local con `tesseract.js`**, solo en ensayo; un servicio externo solo si la calidad no basta;
  - la pantalla sigue **dormida**. Antes de usarla con un local hacen falta dos cosas: acceso desde el Studio **sin** `?tienda=ensayo` y una prueba en una Preview. **Las dos se cumplieron en ensayo con #305.**
- **M07:** **lo mismo para todos**. Publicar en Google o escribir en privado, sin filtrar las buenas hacia Google. Es lo que ya hay en `main`; la ficha del documento madre se corrige en ese sentido.

**Decisión de Juan (sigue abierta):**
4. M10: oferta piloto y si el precio deja de ser provisional.
5. M11: base legal de la prospección y Krabat.
6. M12: cuentas de empresa y clave.
7. M14: herramienta y permiso para generar.
8. M19: cuándo se construye la reserva pública.
9. C09/M21: proveedor de dominios.
10. M16: datos del titular.
11. Borrar las 7 variables de ensayo en Vercel, y `M04_TEST` de la rama `m04/lector-foto` (vale «0»).
12. ~~Una sola lista de alérgenos para M04 y M13~~: hecho en **#306**, fusionada el 22/12 (`5980fa6`), con `commerce/allergens.mjs`.
13. ~~#305 y #304~~: fusionadas con el OK de Juan.
    - El lote se paró a las 20:05 UTC: el check «visita» de #305 se había cancelado al pasar su límite de 10 minutos, atascado instalando Chromium.
    - Con el permiso de Juan se relanzó una sola vez y quedó en verde: 25/25.
    - Después se fusionaron #305 (`991444e`) y #304.
    - Sigue abierto: fotos de cartas reales del piloto para medir el lector.

**28/12, lote F, pieza 3 · La caja que se abre** (rama `escaparates/lote-f3-caja`, en borrador, dormida con `CAJA_TEST`):
- En «Tu pedido», una caja se llena, se cierra y se abre **solo** cuando el servidor dice «listo». Al recogerse, se la llevan.
- La hora prevista no la mueve. Si se cancela, la escena se corta. Sin conexión, espera.
- «Tu pedido» queda también en inglés cuando está despierta.
- 72 fotogramas propios hechos en Blender, sin IA.
- Pruebas: 6 de reglas y servidor, 16 en Chromium y 16 en el motor de Safari.
- Falta: auditoría de Muse y OK visual de Juan. Detalle en [`LA-CAJA-QUE-SE-ABRE.md`](LA-CAJA-QUE-SE-ABRE.md).
- **En cola, encargo de Juan:** cajas take away de todo tipo (desayuno, pizza, restaurante, asiática) con logo, nombre, datos comerciales, QR y colores. Plan en [`CAJAS-TAKE-AWAY.md`](CAJAS-TAKE-AWAY.md).
**28/12, lote F, pieza 4 · El sumiller de tres preguntas** (rama `escaparates/lote-f4-sumiller`, en borrador, dormida con `SUMILLER_TEST`):
- Desde «Tu mesa», o con un QR, tres preguntas y hasta tres vinos de la carta publicada, con sus motivos. Nunca inventa uno.
- Los agotados salen de la lista del Pedido, que ya existía. No se ha creado otra.
- Pruebas: 12 de reglas y servidor y 22 en Chromium. El motor de Safari, en GitHub.
- Falta: auditoría de Muse y OK visual de Juan. Detalle en [`EL-SUMILLER.md`](EL-SUMILLER.md).
**28/12, lote F, pieza 2 · El carné vivo** (rama `escaparates/lote-f2-carne`, en borrador, dormido con `CARNE_TEST`):
- El carné del club, de esmalte y latón, en «Mi cuenta» (con puntos) y en el alta por QR (con código). Se gira con el dedo, con un botón o con el teclado.
- Girarlo no gasta nada ni llama al servidor. Brilla solo con premio vigente; si los puntos caducan con la página abierta, se apaga.
- Al cambiar de cuenta o cerrar sesión se borran saldo, nombre, código y dibujo. Una respuesta tardía de la cuenta anterior no se pinta.
- «Mi cuenta» queda también en inglés cuando está despierto.
- Pruebas: 6 de cuentas y servidor, 14 en Chromium y 14 en el motor de Safari.
- Falta: auditoría de Muse y OK visual de Juan. Detalle en [`CARNE-VIVO.md`](CARNE-VIVO.md).
**28/12, lote F, pieza 1 · Pregúntale a tu restaurante** (rama `escaparates/lote-f1-tu-semana`, en borrador, dormido con `INSIGHTS_TEST`):
- Seis preguntas bajo «Tu semana», contestadas con las ventas del local: día flojo, platos de los que depende, peso de cada sección, qué sale junto, si vuelven y qué deja cada plato.
- Un día cerrado no cuenta como cero ventas. Sin costes no hay margen. Sin historial no se habla de retorno.
- Pruebas: 17 de reglas, base y servidor, 14 en Chromium y 14 en el motor de Safari.
- Falta: auditoría de Muse, OK visual de Juan y aplicar la base candidata en pruebas. Detalle en [`PREGUNTALE-A-TU-RESTAURANTE.md`](PREGUNTALE-A-TU-RESTAURANTE.md).
**28/12, lote E · La pantalla del local y Mientras esperas** (rama `escaparates/lote-e-sala`, en borrador, dormido con `SALA_TEST`):
- **La pantalla del local:** la carta publicada, la pizarra de hoy, el letrero y el QR en la tele. La pizarra se retira a su hora aunque no haya red. Sin nada vigente, solo la marca.
- **Mientras esperas:** puzle, tapa escondida, truco de cartas y tabla que gira, dentro de la lista de espera y de la mesa. Al llegar el turno el juego se corta y el foco va al aviso. Sin premios y sin tocar la cola.
- Pruebas: 14 de reglas, base y servidor, 23 en Chromium y 23 en el motor de Safari.
- Falta: auditoría de Muse, OK visual de Juan, una tele y un móvil de verdad. Detalle en [`SALA-Y-ESPERA.md`](SALA-Y-ESPERA.md).
**28/12, lote D · Celebraciones** (rama `escaparates/lote-d-celebraciones`, en borrador, dormido con `CELEBRACIONES_TEST`):
- **El Libro de tu Celebración:** libro en 3D que se abre con enlace y código. Las fotos no tienen dirección pública. Cerrarlo corta también a quien lo lee.
- **Tu fiesta, antes de pagarla:** plano de mesas y menú desplegable, con el presupuesto aparte, calculado por el servidor con M13 y con fecha de caducidad. No reserva ni cobra.
- Dos bases **candidatas sin aplicar**. Pruebas: 21 de base y servidor, 34 en Chromium y 34 en el motor de Safari.
- Falta: auditoría de Muse, OK visual de Juan y móvil real. Detalle en [`CELEBRACIONES.md`](CELEBRACIONES.md).
### Taller · preparación de materiales

[Guía de los lotes C a F](LOTES-C-F.md). Empaquetadas las 49 poses en dos hojas de seis columnas de 640 × 600 por celda. Verificada la transparencia, revisado el montaje y regenerado el catálogo. Pendientes motor, integración y auditoría visual.

#### Historial de ensayos de B (anterior al relevo final)

## 28/12 · Seguimiento de #371 y #372

#371 en 732f5a8 sigue bloqueada por class51-studio-nav en el paso con red. GitHub devolvió 403 al pedir el registro. Sin relanzamiento manual. Pedir nueva auditoría de Muse cuando pase todo.

#372 incorpora pared fija, cálculo de carga, pinzas y recuperación de tarjetas. Chromium local 52/52. Alcance y pendientes en [La Cuerda y La Entrada](LA-CUERDA-Y-LA-ENTRADA.md#2812--segunda-revisión-de-la-cuerda-en-372). Pendientes de nuevo OK visual y Muse. Seguir con la cuerda, la confirmación de Entrada y los vídeos antes de cerrar B. No fusionar.

### #372 · Ensayo del corte de Entrada

Dos modos de prueba, asistencia y reserva. Ver [ensayo y límites](LA-CUERDA-Y-LA-ENTRADA.md#2812--ensayo-de-los-dos-cortes). Pendiente servidor. #371 en a38969c sigue bloqueada por navegación y cancelación de archivo-mp4 durante checkout. Sin dictamen nuevo de Muse ni aprobación de los cambios.

### B · 28/12 · dos modos por local
[Estado, pruebas y límites de la entrada](LA-CUERDA-Y-LA-ENTRADA.md). Pendientes auditoría y revisión visual. PR 372 en espera del lote A.

### Relevo final de sesión · 28/12
[Estado de A, B y C, pruebas y próximos pasos](HANDOFF-28-12-CODEX.md). Prevalece sobre las notas históricas. Taller en desarrollo. Pendientes revisión de Juan y auditoría de Muse.

### 28/12, tarde · #372, correcciones de Juan terminadas
La entrada se rasga y cae, tiene seis papeles y se personaliza en el Studio. La cuerda cae con peso, tiene inercia, vídeo, nota y ejemplos marcados. Todo en español e inglés, también `reservar.html`. Pruebas locales: 68 en Chromium y 50 en el motor de Safari, base en memoria 14 de 14, reserva pública 6 de 6. Falta: fusionar antes #371, comprobaciones oficiales, **OK visual nuevo de Juan** y **auditoría de Muse**. Detalle en [La Cuerda y La Entrada](LA-CUERDA-Y-LA-ENTRADA.md).

### 28/12, tarde · lote C, Taller de Animaciones terminado
- «Plato al óleo» y «La cuadrilla del muro», en español e inglés, con la marca del local, cuatro formatos, 10, 15 o 30 segundos y música de la casa.
- Dormido: `TALLER_TEST`, solo en Preview. Detalle, pruebas y lo que falta por probar en [Taller de Animaciones](TALLER-DE-ANIMACIONES.md).
- Orden de fusión: 372, 373 y después esta. Falta el OK visual de Juan y la auditoría de Muse. No fusionar.
**28/12, lote D · Celebraciones** (rama `escaparates/lote-d-celebraciones`, en borrador, dormido con `CELEBRACIONES_TEST`):
- **El Libro de tu Celebración:** libro en 3D que se abre con enlace y código. Las fotos no tienen dirección pública. Cerrarlo corta también a quien lo lee.
- **Tu fiesta, antes de pagarla:** plano de mesas y menú desplegable, con el presupuesto aparte, calculado por el servidor con M13 y con fecha de caducidad. No reserva ni cobra.
- Dos bases **candidatas sin aplicar**. Pruebas: 21 de base y servidor, 34 en Chromium y 34 en el motor de Safari.
- Falta: auditoría de Muse, OK visual de Juan y móvil real. Detalle en [`CELEBRACIONES.md`](CELEBRACIONES.md).
**28/12, lote E · La pantalla del local y Mientras esperas** (rama `escaparates/lote-e-sala`, en borrador, dormido con `SALA_TEST`):
- **La pantalla del local:** la carta publicada, la pizarra de hoy, el letrero y el QR en la tele. La pizarra se retira a su hora aunque no haya red. Sin nada vigente, solo la marca.
- **Mientras esperas:** puzle, tapa escondida, truco de cartas y tabla que gira, dentro de la lista de espera y de la mesa. Al llegar el turno el juego se corta y el foco va al aviso. Sin premios y sin tocar la cola.
- Pruebas: 14 de reglas, base y servidor, 23 en Chromium y 23 en el motor de Safari.
- Falta: auditoría de Muse, OK visual de Juan, una tele y un móvil de verdad. Detalle en [`SALA-Y-ESPERA.md`](SALA-Y-ESPERA.md).
**28/12, lote F, pieza 1 · Pregúntale a tu restaurante** (rama `escaparates/lote-f1-tu-semana`, en borrador, dormido con `INSIGHTS_TEST`):
- Seis preguntas bajo «Tu semana», contestadas con las ventas del local: día flojo, platos de los que depende, peso de cada sección, qué sale junto, si vuelven y qué deja cada plato.
- Un día cerrado no cuenta como cero ventas. Sin costes no hay margen. Sin historial no se habla de retorno.
- Pruebas: 17 de reglas, base y servidor, 14 en Chromium y 14 en el motor de Safari.
- Falta: auditoría de Muse, OK visual de Juan y aplicar la base candidata en pruebas. Detalle en [`PREGUNTALE-A-TU-RESTAURANTE.md`](PREGUNTALE-A-TU-RESTAURANTE.md).
**28/12, lote F, pieza 2 · El carné vivo** (rama `escaparates/lote-f2-carne`, en borrador, dormido con `CARNE_TEST`):
- El carné del club, de esmalte y latón, en «Mi cuenta» (con puntos) y en el alta por QR (con código). Se gira con el dedo, con un botón o con el teclado.
- Girarlo no gasta nada ni llama al servidor. Brilla solo con premio vigente; si los puntos caducan con la página abierta, se apaga.
- Al cambiar de cuenta o cerrar sesión se borran saldo, nombre, código y dibujo. Una respuesta tardía de la cuenta anterior no se pinta.
- «Mi cuenta» queda también en inglés cuando está despierto.
- Pruebas: 6 de cuentas y servidor, 14 en Chromium y 14 en el motor de Safari.
- Falta: auditoría de Muse y OK visual de Juan. Detalle en [`CARNE-VIVO.md`](CARNE-VIVO.md).
**28/12, lote F, pieza 3 · La caja que se abre** (rama `escaparates/lote-f3-caja`, en borrador, dormida con `CAJA_TEST`):
- En «Tu pedido», una caja se llena, se cierra y se abre **solo** cuando el servidor dice «listo». Al recogerse, se la llevan.
- La hora prevista no la mueve. Si se cancela, la escena se corta. Sin conexión, espera.
- «Tu pedido» queda también en inglés cuando está despierta.
- 72 fotogramas propios hechos en Blender, sin IA.
- Pruebas: 6 de reglas y servidor, 16 en Chromium y 16 en el motor de Safari.
- Falta: auditoría de Muse y OK visual de Juan. Detalle en [`LA-CAJA-QUE-SE-ABRE.md`](LA-CAJA-QUE-SE-ABRE.md).
- **En cola, encargo de Juan:** cajas take away de todo tipo (desayuno, pizza, restaurante, asiática) con logo, nombre, datos comerciales, QR y colores. Plan en [`CAJAS-TAKE-AWAY.md`](CAJAS-TAKE-AWAY.md).
**28/12, lote F, pieza 4 · El sumiller de tres preguntas** (rama `escaparates/lote-f4-sumiller`, en borrador, dormida con `SUMILLER_TEST`):
- Desde «Tu mesa», o con un QR, tres preguntas y hasta tres vinos de la carta publicada, con sus motivos. Nunca inventa uno.
- Los agotados salen de la lista del Pedido, que ya existía. No se ha creado otra.
- Pruebas: 12 de reglas y servidor y 22 en Chromium. El motor de Safari, en GitHub.
- Falta: auditoría de Muse y OK visual de Juan. Detalle en [`EL-SUMILLER.md`](EL-SUMILLER.md).
**28/12, lote F, pieza 5 · La rueda de los años** (rama `escaparates/lote-f5-rueda`, sobre la del lote B, en borrador, dormida con `RUEDA_TEST`):
- Los mismos recuerdos de Class 23, por años, alrededor de un dial de latón. También en lista.
- El año sale solo de lo que escribió el local. Si no está claro, «Sin año».
- Pruebas: 20 en Chromium. El motor de Safari, en GitHub.
- Falta: OK visual de Juan. Detalle en [`LA-RUEDA-DE-LOS-ANOS.md`](LA-RUEDA-DE-LOS-ANOS.md).
### 28/12, tarde · lote C, Taller de Animaciones terminado
- «Plato al óleo» y «La cuadrilla del muro», en español e inglés, con la marca del local, cuatro formatos, 10, 15 o 30 segundos y música de la casa.
- Dormido: `TALLER_TEST`, solo en Preview. Detalle, pruebas y lo que falta por probar en [Taller de Animaciones](TALLER-DE-ANIMACIONES.md).
- Orden de fusión: 372, 373 y después esta. Falta el OK visual de Juan y la auditoría de Muse. No fusionar.
