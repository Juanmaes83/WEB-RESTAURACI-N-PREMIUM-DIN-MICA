# Food Studio · Documento único

**Aquí está todo lo que falta. No hay otra lista.** Al día a 2/1/2027.

- **Orden de Juan (30/12):** todo lo que falta, en este documento; se construye por tandas y, con todo en verde, se fusiona dormido.
- Los demás documentos son anexos: explican el detalle o cuentan la historia. Si alguno choca con este, manda este.
- Lo pendiente se apunta, se cambia y se tacha **solo aquí**, en la misma PR que lo resuelve.
- Cada pendiente tiene un código (V1, C3, J5…). Se usa para hablar de él.
- **Dormido** quiere decir: el código está en `main` y el cliente no lo ve. Desde el 31/12, muchos módulos dormidos están **encendidos en un solo local de prueba**, con datos ficticios. Donde un texto de antes diga «dormido», vale la lista del apartado 0.
- **Histórico** quiere decir: era verdad en su fecha. Se conserva, pero no cuenta cómo está hoy.
- El repositorio es público. Aquí no van claves, correos, enlaces privados ni datos de empresa.

| Busco… | Apartado |
|---|---|
| **Cómo está todo hoy, con fecha y hora** | **0** |
| El resumen por partes | 1 |
| **Todo lo que falta por construir, por tandas** | **4** |
| Lo que hay que probar con aparatos de verdad | 5 |
| Lo que lleva Juan para vender | 3 |
| Las reglas | 9 |
| Lo ya fusionado, con fecha | 11 |
| Las 86 ideas de Bodas, una a una | 12 |
| Qué está integrado: piedras, olas, fases, bloques, fichas y ramas | 13 |

## 0. Estado vigente · 2/1/2027, 14:03 UTC

**Relevo retomado, 11:27 UTC.** Lo lleva la cuenta nueva. A las 11:46 UTC, todo el trabajo útil está en GitHub: la pila, F54 (`studio/tus-locales`, `1831a2b3`), la primera pieza de Bodas en su [borrador #547](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/547) (`d84c4f8b`) y las notas y guiones sueltos en la rama `respaldo/sesion-2-1-2027` (`05b72d35`, sin PR). Lo que no se sube y por qué, en el [buzón](BUZON-MUSE.md).

**Relevo entregado, 11:04 UTC.** Por orden de Juan, la cuenta que llevaba este trabajo está **parada**. Lo retoma una cuenta nueva. Punto de partida, con todo lo necesario: [`RELEVO.md`](relevo-2-1-2027/RELEVO.md).

**Decisión de Juan, 2/1/2027, 10:13 CET:** no se fusiona el lote, no se aplica SQL y no se enciende nada hasta que la #542, la #545, la #546 y F54 tengan su verde oficial completo. Sustituye a cualquier OK anterior del lote. Orden: cerrar la #542 y la #545; poner al día la #543 y la #544; cerrar la #546; abrir la PR de F54 y cerrarla. Después, auditoría de Muse y confirmación de Juan.

**Visto bueno de Juan, 2/1/2027:** aprueba C47 (#543), F57 (#544), F59 (#545), F66 (#546) y F54 para fusionar, vistas sus capturas. Se fusionan dormidas y solo cuando se cumpla la decisión de arriba. No cubre aplicar SQL ni encender.

**Caída resuelta.** Al entrar #529 y #531, la API de Producción dio error 500 unos 2 minutos y medio (20:02 a 20:05 UTC). Se volvió a la versión de #528 y se arregló con [#533](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/533). Producción va otra vez con `main` y Vercel vuelve a publicar solo cada fusión. Tras cada fusión hay que abrir `/api/quotes` y `/api/kitchen`: que Vercel diga «lista» no basta. Módulos, encendidos, migraciones y candidatos, vueltos a contar en este cierre. Los avisos del asesor y las pruebas son de las 17:02.

**Si otra parte de este documento dice algo distinto, vale este apartado.** Sale de mirar el código de `main`, GitHub, Vercel y Supabase ese día, no de memoria. Qué se corrigió y qué sigue sin verificar: [`REVISION-DOCUMENTO-1-1.md`](REVISION-DOCUMENTO-1-1.md).

### 0.1 De un vistazo

| Qué | Cómo está | De dónde sale |
|---|---|---|
| Cabeza de `main` | `2ebcbc62` | GitHub |
| Última fusionada | [#532](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/532), ritmo de cocina (F39), 21:24 UTC | GitHub |
| Producción | Sirve esa misma versión. `/api/quotes` y `/api/kitchen` responden y no hay errores en los últimos 10 minutos (21:25 UTC) | Vercel |
| PR abiertas | **54, todas en borrador** (14:01 UTC), con la del registro de la noche | GitHub |
| Módulos que se encienden por local | **85** | `FLAGS` en `server/encendido.mjs` |
| Encendidos en «Casa Prueba M01» | **66** | `MODULES_BY_RESTAURANT` en Vercel, leída con el propio código |
| Encendidos en otro local | **0** | La misma variable |
| Apagados en todas partes | **19** | La resta; motivos en 0.2 |
| Interruptores cerrados, que no van por local | **8** | `CLOSED` en `server/encendido.mjs` |
| Base de Producción | 34 migraciones y 74 tablas, todas con seguridad por filas. 0 errores del asesor | Supabase |
| Pedir y pagar | Solo el local de prueba, con Stripe de prueba | Registros anteriores; hoy no se ha hecho ningún pago |

**La pila está entera en verde: #542, #543, #544, #545 y #546.** No lleva los arreglos de raíz que viven en F54 (#551).

**Mapa de la pila.** Comprobado con `git merge-base --is-ancestor` el 2/1/2027, 13:00 UTC. Es una cadena recta: cada cabeza contiene entera la anterior.

| Orden | PR | Cabeza | Contiene | Archivos frente a `main` / propios | Arreglos que entran aquí |
|---|---|---|---|---|---|
| 1 | #542 | `3ceb15ae` | #535, #538, #540 y #541 | 156 / — | Los de la cola de Sala |
| 2 | #543 | `0c68f126` | La 1 | 190 / 39 | Producto: el desplegable del Studio mide 44 px en Safari. Prueba: el puzle agarra con margen |
| 3 | #544 | `7804b839` | La 1 y la 2 | 214 / 37 | Pruebas: el aviso de pantalla; una hora no es un precio |
| 4 | #545 | `7534185d` | De la 1 a la 3 | 239 / 39 | Producto: días abiertos con horario publicado; el puzle al cambiar de tamaño; plato agotado a los 10 s. Pruebas: voces de la fiesta |
| 5 | #546 | `b3c3db57` | De la 1 a la 4 | 262 / 36 | Ninguno de producto |
| 6 | #551 | `00a21969` | De la 1 a la 5 | 296 / 58 | Producto, **solo aquí**: pagar completo con más de 48 horas (`d5ef1dc0`), «Quitar» que perdía el toque (`1831a2b3`), la bandeja que se repintaba (`eac8fd63`) |

- **Todas apuntan a `main` en GitHub**, aunque van una encima de otra. Por eso cada una enseña también los archivos de las anteriores. No es una copia ni otra versión. Se hizo así porque las pruebas solo corren en las PR que apuntan a `main`.
- Dos correcciones de prueba se subieron a más de una rama con otro identificador (`7804b839` y `681d5b55`; `81def989` y `44589e8c`). Es el mismo cambio y ya está unido.
- La última contra `main`: **0 conflictos**.
- **Propuesta, sin hacer:** fusionarlas de la 1 a la 6, seguidas, o solo la 6, que las contiene todas. Nunca parar antes de la 6: se quedarían fuera los tres arreglos. Lo decide Juan tras la auditoría.
- El arreglo de la prueba del brindis está en la #551 y, desde las 13:58 UTC, también en la #552, que sale de `main`. Es el mismo archivo: al juntarlas no choca.
- El verde de la #544 y la #546 tras repetir no demuestra esos tres arreglos. Lo hace la batería de la #551.

**Las 54 PR abiertas:**

| Cuáles | Qué son | Qué toca |
|---|---|---|
| [#535](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/535) | Extras antes de venir (F42) | **Verde oficial completo: 299 de 299**, cabeza `26a97495`. Auditoría de Muse y OK de Juan |
| [#538](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/538) | Vista desde la mesa (F63). Lleva dentro la #535 | **Verde oficial completo: 309 de 309**, cabeza `0fe1c263`. Auditoría de Muse y OK de Juan |
| [#540](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/540) | Guía de servicio (F36). Lleva dentro las anteriores de la cola | **Verde oficial completo: 315 de 315**, cabeza `3e67645c`. Auditoría de Muse y OK de Juan |
| [#541](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/541) | Recuerdo de la degustación (F30). Lleva dentro las anteriores de la cola | **Verde oficial completo: 321 de 321**, cabeza `16cad2d6`. Auditoría de Muse y OK de Juan |
| [#542](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/542) | Terraza y tiempo (F38). Lleva dentro las anteriores de la cola | **Verde oficial completo: 327 de 327**, cabeza `3ceb15ae`. **Cerrada en borrador.** Auditoría de Muse y confirmación de Juan |
| [#545](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/545) | Cuánta gente se espera (F59). Lleva dentro la #544 y cuatro arreglos de errores | **Verde oficial completo: 336 de 336**, cabeza `7534185d`. **Cerrada en borrador.** Juan dio el visto bueno el 2/1/2027. Auditoría de Muse y confirmación de Juan |
| [#546](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/546) | Temperaturas y limpieza (F66). Lleva dentro la #545 | **Verde oficial completo: 339 de 339**, cabeza `b3c3db57` (12:43 UTC). **Cerrada en borrador.** Los dos rojos de Safari pasaron en su única repetición; sus arreglos están en F54, no aquí. Juan dio el visto bueno el 2/1/2027. Después, auditoría de Muse, confirmación y que la valide un técnico |
| [#544](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/544) | Compras y mermas (F57). Lleva dentro la #543 y la cola de Sala | **Verde oficial completo: 333 de 333**, cabeza `7804b839` (12:33 UTC). **Cerrada en borrador.** «Pagar completo» y class41 pasaron en su única repetición; sus arreglos están en F54, no aquí. Juan dio el visto bueno el 2/1/2027. Auditoría de Muse y confirmación de Juan |
| [#551](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/551) | Tus locales (F54). Lleva dentro la #546 y los arreglos de raíz | Cabeza `00a21969`. **Sin verde todavía.** La anterior, `e879dfb6`, acabó en 346 pasados y 3 fallidos, los tres de las pruebas. Corregidos; sin cambio visual. La batería empieza de nuevo. Dormida, SQL sin aplicar. Juan dio el visto bueno el 2/1/2027, salvo al aspecto nuevo de Rondas y Compras |
| [#543](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/543) | Rondas de mesa (C47). Lleva dentro la cola de Sala, ya con la Terraza final | **Verde oficial completo: 330 de 330**, cabeza `0c68f126` (12:21 UTC), y la de Vercel aparte. **Cerrada en borrador.** «Pagar completo» pasó en su única repetición; el arreglo de raíz está en F54. Juan dio el visto bueno el 2/1/2027. Auditoría de Muse y confirmación de Juan |
| [#547](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/547) | Bodas: la cuenta atrás, a la hora del lugar (B05). Sale de `main` | **Verde oficial completo: 48 de 48**, cabeza `d84c4f8b` (12:43 UTC). Aspecto aprobable según Muse; falta el visto bueno de Juan |
| [#548](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/548) | Bodas: las hojas de las mesas, revisadas (B29). Sale de `main` | **Verde oficial completo: 98 de 98**, cabeza `519475b5` (12:43 UTC). Falta que Muse valide el aspecto y el visto bueno de Juan |
| [#549](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/549) | Bodas: si cambia la hora, nadie pierde su respuesta (B01). Solo pruebas. Sale de `main` | **Verde oficial completo: 6 de 6**, cabeza `bbd1a41e` (12:43 UTC). Sin cambio visual |
| [#550](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/550) | Bodas: los papeles de la fiesta, para una imprenta (B14). Sale de `main` | **Verde oficial completo: 35 de 35**, cabeza `da157bbb` (12:43 UTC). Aspecto aprobable según Muse; falta el visto bueno de Juan. Sin probar en una imprenta ni en Canva |
| [#552](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/552) | Bodas: propuestas con extras, versiones y aceptación (B33). Sale de `main` | Cabeza `bd47e508`. **Sin verde todavía:** batería en marcha (14:03 UTC), 98 comprobaciones. La anterior, `45f06eb7`, dio un rojo que no era suyo: la prueba del brindis, ya corregida. Dormida. **SQL candidato corregido y sin aplicar:** en una transacción, repetible y con marcha atrás. Aspecto aprobable según Muse; faltan auditoría del SQL y visto bueno de Juan |
| [#553](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/553) | Bodas: un vino para cada plato del menú (B77). Sale de `main` | **Verde oficial completo: 77 de 77**, cabeza `37d674e9` (13:45 UTC). Dormida. Sin SQL. Faltan auditoría, aspecto y visto bueno de Juan |
| [#554](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/554) | Bodas: los invitados piden canciones y nadie pierde su turno (B81). Sale de `main` | Cabeza `5acf3f63`. **Sin verde todavía:** batería en marcha (14:03 UTC). Dormida. SQL candidato `restaurant_party_songs.sql`, **sin aplicar**. Faltan auditoría, aspecto y visto bueno de Juan |
| [#537](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/537) | Cierre de #536 y #532, y repaso de Bodas. 4 de 4 en verde, cabeza `bfb5cbd8` | Auditoría de Muse y OK de Juan |
| Registro de la noche | Este documento y el buzón, al día con cada pieza. Lleva dentro la #537: si se fusiona esta, aquella sobra | Auditoría de Muse y OK de Juan |
| #504 | Los documentos de la web viva (C49), de Codex | **Superada, sin fusionar.** Su contenido ya está en `main`. Juan decide si se cierra |
| #475, #476, #477 y #479 | Bodas, de Codex | **Superadas por la #487, sin fusionar.** Siguen abiertas. Juan decide si se cierran |
| #458, #460, #461, #463 a #467 y #469 a #471 | Experiencias EX02 a EX12, de Codex (11) | Superadas por las #473 y #482. EX09 y EX10 están guardadas en `labs/`. Igual |
| #426 a #432, #434 a #438, #440 y #442 a #447 | Acciones AR02 a AR20 (19) | Superadas por la #456. Igual |

### 0.2 Módulos apagados, y por qué

| Módulo | Por qué |
|---|---|
| Los 13 de Acciones: `acciones`, `-atencion`, `-ficha`, `-fotos`, `-freno`, `-fuentes`, `-juego`, `-limpieza`, `-mensajes`, `-parada`, `-participar`, `-publicar` y `-referidos` | Su base no está aplicada. Antes hacen falta gestoría y bases legales. Faltan también el reloj de la cola y las cuentas de redes |
| `restaurant-kitchen-review` (alérgenos firmados por cocina) | Espera a la asesoría. Su SQL es solo para bases de prueba |
| `cuenta-clara` (F60), `cierre-turno` (F24), `mesa-al-llegar` (F23) y `ritmo-cocina` (F39) | En `main` desde el 1/1/2027. Falta el OK expreso de Juan para encenderlos; F24, F23 y F39, además, su SQL |
| `tpv-envio` | No hay un TPV al otro lado (J1) |

| Cerrado para todos | Por qué |
|---|---|
| `ATTENTION_SYNC` | Une la base con un solo local de prueba; no distingue locales |
| `HOME_COMERCIAL` | Es la portada de Food Studio. Espera el sí de Juan (V9) |
| `INFORME_LOCAL` y `VISITA` | Herramientas comerciales nuestras, no de un restaurante |
| `LEGAL` | Faltan los nueve datos y el abogado |
| `RESERVAS_ENSAYO` | Páginas con datos inventados |
| `SERVICIOS` | Falta su texto de privacidad |
| `TALLER` | Solo en la Preview, decidido así |

### 0.3 Base de datos: aplicado frente a candidato

**Aplicadas, 34:** las 18 de `supabase/migrations/` y 16 más desde el 31/12. Las dos últimas son de hoy: `restaurant_event_toast` (14:40, el brindis) y `owner_recipes` (15:10, el coste por plato).

**Candidatos sin aplicar, en `supabase/candidates/`:**

| Archivo | Por qué |
|---|---|
| `acciones.sql`, `acciones_qr.sql` y `acciones_freno.sql` | **Sin aplicar**, comprobado el 1/1/2027: en Producción no hay ninguna tabla de Acciones. Sigue apagada. Su cabecera pide no aplicarlos a bases compartidas |
| `attention_sync.sql` y `food_studio_service_demand.sql` | Sus interruptores están cerrados |
| `restaurant_kitchen_reviews.sql` | Decide alérgenos: asesoría |
| `restaurant_public_release.sql` | Lo podría ejecutar cualquiera. Solo ensayo aislado |
| `restaurant_shift_close.sql` | De F24, en `main`. **Sin aplicar**: espera el OK expreso de Juan |
| `restaurant_table_arrival.sql` | De F23, en `main`. **Sin aplicar**: lo mismo |
| `restaurant_kitchen_pace.sql` | De F39, en `main`. **Sin aplicar**: lo mismo |

`restaurant_project_roles.sql` y `restaurant_revision_log.sql` están sustituidos por `restaurant_project_roles_reviewed.up.sql`, aplicado; su `.down.sql` es la vuelta atrás. El resto de los 50 archivos está aplicado. Los candidatos de las piezas que aún no están en `main`, en 0.12.

**La duda de #523, resuelta.** La función `restaurant_event_web_screen` está escrita en dos archivos, y no constaba cuál valía en Producción. Leída en la base el 1/1/2027, sin tocar nada: está la de `restaurant_event_toast.sql` (#526), que ya incluye las mesas de #523, y solo puede llamarla el servidor. La de `restaurant_event_web.sql` es anterior: **volver a aplicar ese archivo quitaría el brindis de la tele.**

**Avisos del asesor, sin errores:** 56 informativos de tablas que solo usa el servidor, y 28 de funciones con permisos propios que puede llamar un usuario con sesión. Los 28 no se han revisado uno a uno en esta revisión.

### 0.4 Interruptores

| Interruptor | Hoy |
|---|---|
| `X_TEST` | En Producción no cuentan: lo impide el código. Encienden en la Preview. La rama `review/escaparates-todo` tiene 65 variables propias, pero es anterior a lo último: no lleva, por ejemplo, la web viva ni los costes |
| `MODULES_BY_RESTAURANT` | La única llave de los módulos en Producción. Nombra un local |
| `COMMERCE_ENABLED`, `COMMERCE_ALLOW_PRODUCTION` y `COMMERCE_PRODUCTION_RESTAURANTS` | Existen en Producción. Pedidos, solo para los locales de esa lista |
| `SITE_HEAD_ENABLED` y `SITE_HOSTS_ENABLED` | Cabecera y dominio propios de cada local. Encendidos en la Preview; no aparecen entre lo que Vercel enseña de Producción |

**Ojo:** Vercel enseña 100 de las 158 variables. La lista de Producción puede estar incompleta.

### 0.5 Fusionado y dormido

- **Para todos los locales menos el de prueba:** los 85 módulos.
- **Para todos, también el de prueba:** los 19 apagados y los 8 cerrados de 0.2.
- **Aparte:** la cabecera propia (V15) y el dominio propio (C3) de cada local; y EX09 y EX10, guardadas sin conectar.

### 0.6 Probado en aparatos de verdad

**Casi nada.** Consta una sola cosa: el visto bueno en móvil a la primera versión de la invitación (C33), del 30/12, apuntado en `INVITACIONES.md`. Lo demás está probado con navegadores automáticos, o visto por Juan en imágenes, que no es lo mismo.

**Sin probar:** móvil, tableta y televisión con lo nuevo; papel y QR impresos; NFC; micrófono; el botón de compartir; lector de pantalla; fotos HEIC; las 30 botellas; Stripe real; un dominio real; un TPV; y los módulos encendidos en Producción, con un navegador y la sesión de un dueño.

### 0.7 Qué bloquea vender

No es código. Lo lleva Juan (apartado 3): **nombre y dominio (V1), nueve datos legales y abogado (V2 y V3), local piloto (V5), precio (V7), Stripe real (V8), portada comercial (V9), correo (V10), soporte (V11), repositorio privado (V12), licencias (V13) y saber qué TPV usa el local (J1).**

### 0.8 Recuento por bloques

| Bloque | Total | Hecho | Casi | Con base | Sin construir | Aparcado |
|---|---|---|---|---|---|---|
| Bodas (12) | 86 | 36 | 13 | 24 | 13 | — |
| Web viva del evento, por fases (4.3) | 6 | 5: recorrido, editor, tele, cámara y voces, y ejemplo (#512 a #516) | — | — | 1: los extras | — |
| Acciones AR01 a AR20 | 20 | 20 en `main`, **ninguna encendida** | — | — | — | — |
| Sala (4.7) | 11 | F24, F60, F23 y F39, en `main`, dormidas. Sin su SQL (F24, F23 y F39) ni encender | M08 | F38, F63, F30 y C47, construidas y en borrador | F36 y F42, construidas y en borrador | — |
| Gestión (4.8) | 7 | F58 | — | F57 y F66, construidas y en borrador; F54, construida y en borrador (#551) | F59, construida y en borrador; F67 y F68 | — |
| Ventas (4.9) | 9 | 0 | — | F46, F47, M11, M21 y F31 | F43, F44, F49 y M19 | — |
| Otros (4.10) | 8 | 0 | — | FS19 y F15 | F19, F20, F65, F55 y F35 | F62 con F61 |
| Ideas abiertas (4.6) | 7 | 0 | — | I4 e I6 | I2, I3 e I5 | I1 e I7 |
| Experiencias EX01 a EX36 | 36 | 11: EX01 a EX08 y EX11 a EX13 | — | — | 23: EX14 a EX36, sin ficha escrita | 2: EX09 y EX10 |
| Table Connect y laboratorios | 6 | 1: LAB01, el brindis (B65) | — | — | 5 | — |

**Qué hay debajo de «con base»:**

| Pieza | Lo que ya existe | Lo que falta |
|---|---|---|
| M08 | La mesa llama y el panel lo enseña, cada 15 segundos | Que suene en el móvil del equipo |
| F38 | Construida entera, en la #542 | Auditoría, OK, su SQL y las condiciones de MET Norway |
| F63 | Construida entera, en la #538 | Auditoría y OK |
| F30 | Construida entera, en la #541 | Auditoría y OK |
| C47 | Construida en la #543, en borrador y dormida. Cabeza `0c68f126`: verde oficial completo, 330 de 330 (12:21 UTC) | La auditoría de Muse y su SQL. Juan dio el visto bueno el 2/1/2027 |
| F57 | Construida en la #544, en borrador y dormida. Cabeza `7804b839`: verde oficial completo, 333 de 333 (12:33 UTC) | La auditoría de Muse y su SQL. Juan dio el visto bueno el 2/1/2027 |
| F59 | Construida en la #545, en borrador y dormida | La auditoría de Muse y su SQL. Juan dio el visto bueno el 2/1/2027 |
| F66 | Construida en la #546, en borrador y dormida. Cabeza `b3c3db57`: verde oficial completo, 339 de 339 (12:43 UTC) | La auditoría de Muse, su SQL y que la valide un técnico. Juan dio el visto bueno el 2/1/2027 |
| F54 | La consola, construida, dormida (`LOCALES_TEST`) y **subida entera** a `studio/tus-locales`, cabeza `00a21969`, con [9 capturas](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/studio/tus-locales/docs/capturas/tus-locales/README.md). Lleva dentro la #546 y tres arreglos de producto. SQL `restaurant_venues.sql` sin aplicar. En la [#551](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/551), en borrador; batería en marcha | El verde oficial y la auditoría de Muse. Juan dio el visto bueno el 2/1/2027 |
| F46 | Enlaces para abrir WhatsApp | La conexión (J5) |
| F47 y M11 | El informe del local | Ficha de Google y lista de locales |
| M21 | Una rama de ensayo, sin fusionar | Traerla y ensayar la compra |
| F31 | Manual de marca y referidos | La página de prensa |
| FS19 | El contrato escrito (`commerce/assistant.mjs`) | El asistente |
| F15 | QR, envases y manual de marca | Los carteles de puerta y escaparate |
| I4 e I6 | La caja que se abre; el mantel con móviles simulados | La de desayuno; móviles de verdad |

**A medias (4.2):** V4 (datos y abogado), C39 (permiso para guardar el historial), C40 (reloj de la cola y redes), V9 + V11 (portada cerrada), C29 (bajar lo viejo), C46 (nombres en inglés de 875 fotos y mesa con varios locales) y Firefox en lo que queda de R9.

### 0.9 La lista cerrada

| **Tenemos** | **A medias** |
|---|---|
| Web, carta y Studio, a la vista | Las 13 ideas de Bodas a las que les falta un trozo |
| Pedidos y pago de prueba en un local | Acciones: construida, sin base ni gestoría |
| 66 módulos encendidos en el local de prueba | Legal: escrito, sin datos ni abogado |
| Web viva del evento, fases 1 a 5 | Aviso al camarero (M08) |
| 36 de las 86 ideas de Bodas | F24, F60, F23 y F39: en `main`, dormidas. Falta el OK expreso de Juan para el SQL y encender |
| Coste por plato (F58) | C29, C39, C40, C46 y Firefox |
| Volver atrás, copias y permisos del equipo | TPV: la parte nuestra, sin un TPV real |
| Once experiencias y Memory Maker | Portada comercial: hecha, cerrada |

| **Falta** | **Aparcado** |
|---|---|
| 24 ideas de Bodas con base y 13 desde cero | Lo que queda de Bodas, la fase 6 de la web viva y E4: después de sala y gestión |
| Sala: 6 piezas, sin contar M08, F23, F24, F39 ni F60 | EX09 y EX10 (J12) |
| Gestión: 6 | Ambiente sonoro y música en sala (F61 y F62) |
| Ventas: 9 | El Hilo de Humo (I1) y dos variantes de vídeo (I7) |
| Otros: 7, e ideas: 5 | Conexiones con buscadores, hasta el dominio |
| EX14 a EX36, Table Connect y laboratorios | TPV propio (ficha 70), descartado |
| Fase 6 de la web viva y E4, sorteo entre asistentes | Captación (M11), hasta después del piloto |
| **Pruebas con aparatos de verdad (5)** | Bajar el gasto de comprobaciones y borrar ramas (P7) |

Aparcado no es otra cuenta: algunas piezas salen también en «Falta», con su sitio en el orden del apartado 8.

### 0.10 Decisiones de Juan

| Tema | Qué hay que decidir |
|---|---|
| Vender | V1, V2, V3, V5, V7, V8, V9, V10, V11, V12 y V13 |
| TPV y tique | J1 y J2 |
| Acciones | Gestoría y bases legales, antes de aplicar su base (C30) |
| Asesoría | Alérgenos firmados, alergias de invitados y datos de menores |
| Fotos de las fiestas | Licencia de las fotos, hora de revelado, menores y plazos de borrado. Hoy se borran a los 90 días, y la cápsula de aniversario (B57) choca con eso |
| Historial del cliente | El texto del permiso (C39) |
| PR y ramas viejas | Cerrar las 35 PR superadas, y las ramas de P7 |
| Web pública | C14, C20 y C21 |
| Cuentas | Redes y WhatsApp (J5), Wallet (J6) |
| Producto | J7, J9, J10, J11 y J12. Y si «lanzado» es la primera venta (J8) |
| El Rincón del Brindis | Qué entra (0.11) |
| Eventos | Qué tipo de evento va primero, qué entra en cada plan, sorteos, música, pago y piloto (`GRUPOS-Y-EVENTOS.md`) |

### 0.11 Contraste con el documento madre

El documento madre (Google Docs, «Food Studio — documento común de trabajo») se leyó entero. Su última entrada es del 30/12, 18:48. Aquí no se pone su enlace: este repositorio es público.

| Qué dice la madre | Qué vale hoy |
|---|---|
| Su estado auditado es del 18/12 | **Histórico.** Vale este apartado |
| Producción no se toca | Juan lo cambió el 31/12: se puede, para el local de prueba y con datos ficticios |
| **El Rincón del Brindis** (30/12): dedicatorias por QR, sorpresa sellada, ausentes, muro, brindis, teléfono de los deseos, coro, aniversario y puesto ligero | **No estaba en este documento. Se apunta ahora.** Ya cubierto en parte: dedicatorias del libro, voces (B54), brindis (B65) y fotos en la tele (B40). Falta: sorpresa sellada, mensajes de ausentes, coro, aniversario, el puesto y karaoke, lista de canciones y concurso. Cada pieza, con su estado, en 12.1. El archivo que cita no está en el repositorio |
| Ampliación de grupos y eventos: 45 ideas, 10 tipos de evento y 8 decisiones | En el repositorio solo hay un resumen, `GRUPOS-Y-EVENTOS.md`. Las decisiones, en 0.10 |
| Auditorías de Muse | La constancia está en `BUZON-MUSE.md`; la última lectura, del 1/1/2027. En el documento madre, la última anotación es del 30/12, 18:48 |

### 0.12 Sala: cada pieza, con su estado

La cabeza, la auditoría y el OK valen para ese commit exacto. Si la cabeza cambia, hay que auditarla otra vez.

| Pieza | Dónde está | Verde en GitHub | SQL | Capturas en GitHub | Auditoría de Muse | OK de Juan |
|---|---|---|---|---|---|---|
| F60 · Dividir la cuenta | `main`, dormida (#528) | Sí | No lleva | No: anterior a la regla | Sí, `e00da272` | Aspecto y fusión. Falta encender |
| F24 · Cerrar el turno | `main`, dormida (#529) | Sí | `restaurant_shift_close.sql`, **sin aplicar** | No: anterior a la regla | Sí, `f2814ea8` | Aspecto y fusión. Falta SQL y encender |
| F23 · Mesa al llegar | `main`, dormida (#531) | Sí | `restaurant_table_arrival.sql`, **sin aplicar** | No: anterior a la regla | Sí, `b3460c08` | Aspecto y fusión. Falta SQL y encender |
| F39 · Ritmo de cocina | `main`, dormida (#532) | Sí, 271 | `restaurant_kitchen_pace.sql`, **sin aplicar** | Sí, 10, hechas después: [capturas](capturas/ritmo-de-cocina/README.md) | Sí, `6677e0e4` | Aspecto y fusión. Falta SQL y encender |
| F42 · Extras antes de venir | #535, borrador, `26a97495` | Sí, 299 de 299. El trabajo que no pudo descargar el repositorio se repitió una vez, con permiso de Juan, y pasó. Sin cambiar código | `restaurant_reservation_extras.sql`, **sin aplicar** | Sí, 12: [capturas](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/studio/extras-reserva/docs/capturas/extras-antes-de-venir/README.md) | Falta | Solo aspecto |
| F63 · Vista desde la mesa | [#538](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/538), borrador, `0fe1c263` | Sí, 309 de 309 | No lleva | Sí, 12: [capturas](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/studio/vista-mesa/docs/capturas/vista-desde-la-mesa/README.md) | Falta | Solo aspecto. Después ha cambiado la pantalla de «la foto no llega» |
| F36 · Guía de servicio | [#540](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/540), borrador, `3e67645c` | Sí, 315 de 315 | `restaurant_service_guide.sql`, **sin aplicar** | Sí, 14: [capturas](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/studio/guia-servicio/docs/capturas/guia-de-servicio/README.md) | Falta | Solo aspecto |
| F30 · Recuerdo de la degustación | [#541](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/541), borrador, `16cad2d6` | Sí, 321 de 321. El trabajo de Katana que no pudo instalar Safari se repitió una vez, con permiso de Juan, y pasó. Sin cambiar código | No lleva | Sí, 9: [capturas](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/studio/recuerdo-degustacion/docs/capturas/recuerdo-de-la-degustacion/README.md) | Falta | Solo aspecto. Después ha cambiado el margen de dos avisos |
| F38 · Terraza y tiempo | [#542](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/542), borrador, `3ceb15ae` | Sí, 327 de 327. Los rojos anteriores y sus causas, en el [buzón](BUZON-MUSE.md) | `restaurant_terrace.sql`, **sin aplicar**. Corregido el 1/1 | Sí, 11: [capturas](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/studio/terraza-tiempo/docs/capturas/terraza-y-tiempo/README.md) | Falta | Solo aspecto. Falta que acepte las condiciones de MET Norway |
| C47 · Rondas de mesa | [#543](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/543), borrador, `0c68f126` | **Sí, 330 de 330** (12:21 UTC) | `restaurant_table_rounds.sql`, **sin aplicar** | Sí, 16; la del Studio, rehecha: [capturas](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/mesa/rondas/docs/capturas/rondas-de-mesa/README.md) | Falta | Aspecto y fusión, el 2/1/2027, con las condiciones de arriba |
| F57 · Compras y mermas | [#544](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/544), borrador, `7804b839` | **Sí, 333 de 333** (12:33 UTC) | `restaurant_stock_log.sql`, **sin aplicar** | Sí, 11: [capturas](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/negocio/compras-mermas/docs/capturas/compras-mermas/README.md) | Falta | Aspecto y fusión, el 2/1/2027, con las condiciones de arriba |
| F59 · Cuánta gente se espera | [#545](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/545), borrador, `7534185d` | Sí, 336 de 336. Los rojos anteriores y sus causas, y un error de producto corregido (los días abiertos salían «Cerrado»), en el [buzón](BUZON-MUSE.md) | `restaurant_forecast.sql`, **sin aplicar** | Sí, 9: [capturas](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/negocio/prevision/docs/capturas/prevision/README.md) | Falta | Aspecto y fusión, el 2/1/2027, con las condiciones de arriba |
| F66 · Temperaturas y limpieza | [#546](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/546), borrador, `b3c3db57` | **Sí, 339 de 339** (12:43 UTC). `2f7e6f66` acabó con 337 en verde y 2 en rojo, los dos de las pruebas, ya corregidos: [compras](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/53265562033/job/164954093445) (la prueba confundía una hora con un precio) y [voces](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/53265560382/job/164954088570) | `restaurant_hygiene.sql`, **sin aplicar** | Sí, 11: [capturas](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/studio/temperaturas-limpieza/docs/capturas/temperaturas-limpieza/README.md) | Falta | Aspecto y fusión, el 2/1/2027, con las condiciones de arriba. Falta un técnico que la valide |

Se fusionan en este orden, de F42 a F38: cada rama lleva dentro las anteriores.

## 1. Dónde estamos

**La construcción va muy por delante de la venta.** La web, la carta, el Studio y los pedidos funcionan. Hay 85 módulos en `main` que se pueden encender local a local, y 66 están encendidos en el local de prueba. En Producción solo tiene módulos encendidos el local de prueba, desde el 31/12. Aun así, hoy no se puede vender: falta nombre, legal, cobro real y un primer restaurante.

| Parte | Cómo está | Qué la frena |
|---|---|---|
| Web, carta y Studio | Funcionan | Volver atrás está en `main` y encendido en el local de prueba. Falta ensayarlo con una copia real (V6) |
| Pedir y pagar | Encendido para un solo local de prueba, con Stripe de prueba | Stripe real (V8) |
| Cuota mensual a los locales | Probada en Stripe de prueba | Stripe real y precio (V7, V8) |
| Los módulos por local | 66 de 81 encendidos en el local de prueba; ninguno en otro | Una prueba de verdad y un local real (apartado 6) |
| TPV y VeriFactu | Devoluciones, parejas de productos y cola de envío, hechas con datos ficticios | Saber qué TPV usa el local (J1) |
| Legal y cookies | Escrito en borrador y dormido (`legal.html`, `LEGAL_TEST`) | Nueve datos y un abogado (V2, V3) |
| Portada comercial de Food Studio | Hecha y dormida | Hoy la dirección pública abre la web de muestra LÚMINA, que se presenta como «prototipo educativo» (V9) |
| Pruebas reales | **Nada de lo nuevo se ha visto en un móvil, tableta o televisión de verdad** | Alguien con los aparatos (apartado 5) |

**Tres fallos que solo salían en Safari, corregidos el 30/12 antes de fusionar:** en la invitación, lo que el dueño escribía encima se perdía; en «El chef que lee tu mente», las cartas se salían 2 px a 390; y la campana de plata animaba la sombra y cerraba la página en el WebKit de Linux. Para probar Safari sin esperar a GitHub: la imagen oficial de Playwright 1.55 trae el mismo motor.

**Abierto ahora en GitHub:** apartado 4.1.

**Auditoría doble.** Juan recorre todo en la Preview `review/escaparates-todo`; Claude hace la suya con Playwright. Luego se comparan y se decide qué se mejora.

**Histórico (30/12). Hoy los tres están también encendidos en el local de prueba de Producción.** Encendido solo en la Preview de revisión, con permiso de Juan: próximas noches, juegos del club y pedir desde la mesa. Las noches y los juegos se abren. Pedir desde la mesa se enciende, pero el local de prueba todavía no está listo para cobrar ahí y la página manda llamar al camarero.

**¿Está bloqueado el proyecto? No.** Faltan datos de Juan y ahora no puede darlos (29/12). Frenan la venta, no la construcción. Lo que espera a Juan está en los apartados 3, 4.11 y 4.12.

## 2. Qué es «terminado»

Hay tres metas. Conviene no mezclarlas.

| Meta | Terminada cuando | Dónde está lo que falta |
|---|---|---|
| **1 · Primera venta** | Un restaurante real usa la web, la carta y el QR, paga su primera cuota y sabe a quién llamar | Apartado 3 |
| **2 · Todo lo construido, entregado** | Cada módulo dormido se ha probado en un local de verdad y se puede ofrecer | Apartados 4, 5 y 6 |
| **3 · El plan grande, completo** | Todo el apartado 4 está hecho o descartado | Apartados 4 y 7 |

**Propuesta de Claude:** dar el producto por lanzado con la meta 1. La 2 se hace módulo a módulo, con clientes. La 3 se decide ficha a ficha, según lo que pidan los locales. Lo confirma Juan (J8).

## 3. Meta 1: lo que falta para la primera venta

**Lo lleva Juan, que pidió dejarlo aparte (30/12).** Claude solo adelanta lo marcado en el apartado 4.2.

En este orden. **[J]** lo hace Juan. **[C]** lo hace Claude. **[J→C]** Juan decide y Claude lo ejecuta.

| Código | Qué falta | Quién | Terminado cuando |
|---|---|---|---|
| **V1** | Nombre y dominio. Hoy conviven Food Studio, Restaurant Studio y Rubik. Mirar en la OEPM y la EUIPO que la marca esté libre | J | El dominio está comprado a su nombre |
| **V2** | Los nueve datos legales: marca, dominio, titular, NIF, domicilio, correo, teléfono, juzgados y plazo de responsabilidad | J | Claude los pone en `legal-datos.js` |
| **V3** | Abogado: revisar los textos y preparar el contrato de tratamiento de datos para cada local (RGPD, artículo 28) | J | Los textos tienen su visto bueno |
| **V4** | Publicar lo legal y el aviso de cookies. Antes, servir las letras desde casa: hoy Google recibe la dirección de cada visitante | J→C | Las páginas están publicadas sin «borrador» y la web no pide letras fuera |
| **V5** | Local piloto: conformidad por escrito, alérgenos firmados por su cocina, de 3 a 5 fotos de su carta y sus propias imágenes | J | Hay un local con nombre y fecha de inicio |
| **V6** | Publicar y volver atrás. Conectar lo ensayado en #196 y aplicar en Producción lo que necesite | J→C | Un error se retira en menos de un minuto, y diez cambios seguidos salen iguales en web, QR y carta impresa |
| **V7** | Oferta: precio, IVA, permanencia y qué entra en cada plan. Hoy, 29, 49 y 79 € al mes, provisional. Borrador en `M10-COMPARATIVA-Y-OFERTA.md` | J | Hay una tabla de precios que se puede enseñar |
| **V8** | Stripe real: cuenta verificada, claves pegadas por Juan en Vercel, productos y precios, avisos, reintentos de impago y la cuenta de cobro del local | J→C | Un local paga su primera cuota de verdad |
| **V9** | Portada comercial en la dirección pública, en vez de la web de muestra. Pasar la web, los correos, Stripe y los QR al dominio nuevo | J→C | Quien abre el dominio entiende qué se vende y a qué precio |
| **V10** | Correo del dominio, verificado en Resend y en los accesos de Supabase | J→C | Los avisos y los enlaces de acceso llegan desde la marca |
| **V11** | Soporte: quién atiende, en qué horario y a qué teléfono. Hoja de una página para el local y una hora de formación | J y C | El local sabe a quién llamar |
| **V12** | Seguridad: repositorio privado, renovar el acceso de paso de Vercel, protección de contraseñas filtradas en Supabase y revisar la aplicación externa autorizada el 17/12 | J | Los cuatro puntos, hechos |
| **V13** | Licencias: preguntar por escrito a GSAP si nuestro uso está permitido, y confirmar o cambiar las fotos de ejemplo de LÚMINA | J | Hay respuesta escrita |
| **V14** | Copia y restauración de Producción, ensayada con el local piloto | J→C | Se recupera un local sin tocar a otro |
| **V15** | Encender la cabecera propia de cada local. **Construida y dormida** (#415, 29/12): el enlace de un local sale del servidor con su nombre, sin nada de la muestra, y «Reservar» enseña su teléfono en vez de un formulario que no envía nada. Interruptor: `SITE_HEAD_ENABLED` | J→C | Con el sí de Juan, se comparte un enlace real por WhatsApp y salen su nombre y su foto |
| ~~**V16**~~ | **Hecho y en la web desde el 29/12 (#416), con el sí de Juan.** Lo que el dueño escribe en el Studio del ordenador sale en la web, alérgenos incluidos | J lo mira | Juan cambia un texto y lo ve en la web |
| ~~**V17**~~ | **Aplicado en Producción el 31/12**; falta la base de ensayo, sin acceso. **Al borrar un cliente su cuenta, sus movimientos de puntos se quedaban en la base.** Visto el 29/12 al hacer C5. El arreglo está escrito y probado en `supabase/candidates/club_borrado.sql` | J→C | Aplicado en ensayo y en Producción: borrar la cuenta borra también sus puntos y sus sellos |

**Qué se puede adelantar sin esperar:** en una Preview, V4 y V9. V6 y V14, con una base en memoria primero y en la de ensayo cuando se pueda llegar a ella (J3). Lo demás empieza por V1.

El paso a paso de lo legal, Stripe, el dominio y WhatsApp está en [`CHECKLIST-LANZAMIENTO-23-12.md`](CHECKLIST-LANZAMIENTO-23-12.md).

## 4. Todo lo que falta por construir

**Cómo se trabaja.** Por tandas, de arriba abajo, y dentro de cada una de una en una. Cada pieza: rama, dormida, pruebas en Chromium y Safari, imágenes para Juan, verde y fusión. Al acabarla se tacha aquí. Si algo bloquea, se apunta y se pasa a la siguiente.

| Tanda | Qué | Cuánto | Quién |
|---|---|---|---|
| 0 | ~~La cola abierta (4.1)~~ | Hecha el 31/12 | Claude |
| 1 | Lo que está a medias (4.2) | 6 filas sin tachar: V4, C39, C40, V9 + V11, C29 y C46, más Firefox (R9) | Claude |
| 2 | Eventos, E2 a E5, y **C49, la web viva del evento** (4.3) | 5 | Claude. **E2, E3, E5 y las fases 1 a 5 de C49, en `main`**; faltan E4 (bloqueada por Acciones) y la fase 6 de C49 |
| 3 | Bodas (4.4 y 12). **En pausa desde el 1/1/2027:** Juan pone antes Sala y Gestión | 86 ideas: 36 hechas, 13 casi, 24 con base y 13 sin construir (recontadas el 1/1/2027) | Claude |
| 4 | EX14 a EX36, Table Connect y laboratorios (4.5) | 29 | Claude, con lo que suba Codex |
| 5 | Ideas abiertas (4.6) | 7 | Claude |
| 6 | Sala (4.7) | 11 | Claude |
| 7 | Gestión (4.8) | 7 | Claude |
| 8 | Ventas (4.9) | 9 | Claude, hasta donde no pidan cuentas |
| 9 | Otros (4.10) | 8 | Claude |

**Lo que ninguna tanda hace sola:** encender en Producción, cobrar, enviar mensajes, aplicar tablas en Producción o cambiar lo que ya ve un cliente. Eso sigue con el sí de Juan (4.11).

### 4.1 Tanda 0 · La cola abierta, en este orden

**Histórico: cerrada el 31/12.** Lo abierto hoy en GitHub está en el apartado 0.

| Orden | Qué | Cómo está (30/12) | Falta |
|---|---|---|---|
| 1 | ~~**E1, un evento con un solo enlace** (#478)~~ | Fusionada dormida el 30/12 | Nada |
| 2 | ~~**C9, pedir desde la mesa** (#480)~~ | Fusionada dormida el 30/12 | Nada |
| 3 | ~~**EX13 y Memory Maker** (#481)~~ | Fusionada dormida el 30/12 | Nada |
| 4 | ~~**EX06, EX08, EX11 y EX12** (#482)~~ | Fusionadas dormidas el 30/12. [Informe](AUDITORIA-CODEX-SEGUNDA-PARTE.md) | Nada |
| 5 | ~~**Bodas: programa y respuesta por familia** (#477 y #479)~~ | Corregidas y fusionadas dormidas el 30/12 dentro de la #487 | Nada |
| 6 | ~~**Bodas: las mesas** (#489)~~ | Fusionada dormida el 30/12, con el visto bueno visual de Juan | Nada |
| 7 | ~~**C38, los socios del QR** (#490)~~ | Fusionada dormida el 30/12, con el visto bueno visual de Juan | Nada |
| 8 | ~~**C10, pagar completo** (#491)~~ | Fusionada dormida el 31/12, con el visto bueno visual de Juan | Nada |
| 9 | ~~**C48, «Recogida y entrega» en el Studio** (#492)~~ | Fusionada el 31/12, dormida para todos salvo el local de prueba. Ver [`RECOGIDA-Y-ENTREGA.md`](RECOGIDA-Y-ENTREGA.md) | Que Juan la mire: parada N13 de la Preview |

### 4.2 Tanda 1 · Lo que está a medias

**Al 1/1/2027:** V6, C10, C38, C39 (barra y cocina), C43, C44, C45 y la hoja del local están encendidos en el local de prueba. Donde la fila diga «dormido», es para los demás locales. C40 sigue apagado del todo: su base no está aplicada.

| Código | Qué | Se apoya en | Terminado cuando |
|---|---|---|---|
| ~~**V6 + V14**~~ | Vuelta atrás en un minuto, y copia de seguridad ensayada. **Fusionado dormido** (30/12, #484), con el sí de Juan: tarjeta «Versiones de tu web» en el Studio | [`VOLVER-ATRAS.md`](VOLVER-ATRAS.md) | Su función está en Producción desde el 31/12. Falta ensayar con una copia real |
| **V4** | Páginas legales, aviso de cookies y letras servidas desde casa, rehechas sobre `main`. **Letras: hechas** (30/12), ver [`LETRAS-EN-CASA.md`](LETRAS-EN-CASA.md). **Legal: en `main`, en borrador y dormido** (#488, `LEGAL_TEST`), ver [`LEGAL.md`](LEGAL.md) | Rama `feat/legal-cookies-calc`: se rescata el contenido, no se fusiona | Están en una Preview, con los nueve datos en blanco y marcados |
| ~~**C10**~~ | **Hecho y dormido** (#491, 31/12): franja horaria, entrega y canje de puntos al pagar, ver [`PAGAR-COMPLETO.md`](PAGAR-COMPLETO.md). Su tabla está en Producción desde el 31/12 | — | Falta el ensayo con Stripe de prueba de verdad (de momento, solo simulado) |
| ~~**C38**~~ | Que quien entra al club por el QR sume puntos y visitas. **Fusionado dormido** (30/12, #490), ver [`SOCIOS-DEL-QR.md`](SOCIOS-DEL-QR.md): las visitas suben sin cuenta; los puntos, al entrar en «Mi cuenta» | `reward_moves`, sellos y pedidos | Sus tablas están en Producción desde el 31/12 |
| **C39** | **Lo primero, en `main`** (#494, 31/12, dormido, `BARRA_COCINA_TEST`): la barra y la cocina marcan cada una su parte y el cliente la ve. Ver [`BARRA-Y-COCINA.md`](BARRA-Y-COCINA.md). Queda el permiso para guardar el historial | ~~Aplicar `supabase/candidates/kitchen_parts.sql`~~ (31/12) | El texto del permiso, con abogado |
| ~~**C43**~~ | QR propio de cada plato (ficha 08). **Fusionado dormido** (30/12, #485): carteles en el Studio y la página del plato | [`QR-DE-CADA-PLATO.md`](QR-DE-CADA-PLATO.md) | El QR abre su plato y no caduca al cambiar el precio |
| **C40** | **Lo primero, hecho** (31/12, dormido): freno a altas y mensajes, y borrado por plazo. Ver [`ACCIONES-FRENO.md`](ACCIONES-FRENO.md). Quedan el reloj de la cola y las redes | #456 | Una avalancha se frena y lo caducado se borra solo. Redes y reloj, con J5 |
| ~~**C37**~~ | **Hecho.** Las dos pruebas ya corren en `main`, ampliadas: permisos con sesión anónima y restaurar un local sin tocar a otro | `supabase/checks/restaurant_project_roles.sql` y `tests/restaurant-recovery.mjs` | Nada |
| ~~**C44**~~ | **Hecho** (31/12): la marca del local y el aviso de traducción, también en el Studio del móvil, con las llaves que ya existen (`MARCA_TEST` y `TRADUCCIONES_TEST`) | [`TU-MARCA.md`](TU-MARCA.md) y [`TRADUCCION-PENDIENTE.md`](TRADUCCION-PENDIENTE.md) | Falta verlo en un teléfono de verdad |
| ~~**C45**~~ | **Fusionado dormido** (#496). «Quién ve qué»: que el equipo entre en el Studio del ordenador, cada uno con lo suyo **Construido y dormido** (31/12, `studio/quien-ve-que`). Ver [`QUIEN-VE-QUE.md`](QUIEN-VE-QUE.md) | Roles que ya usa el móvil | Probado en memoria. Su base, aplicada el 31/12. Reservas, sala y fiestas siguen siendo solo del dueño |
| **V9 + V11** | **En `main`** (#497, 31/12). La hoja, encendida en el local de prueba; la portada no se abre hasta que Juan lo diga. Portada comercial terminada en Preview, y manual de una página para el local | Portada dormida | Juan las ve antes de publicar nada |
| **C29** | Bajar lo viejo que no cumple las reglas | `node tests/reglas.mjs` | La lista baja. Lo que cambie la web pública, con el sí de Juan |
| **C46** | Afinar lo ya hecho. ~~Agotar un plato sin volver a publicar~~, ~~tamaños y extras al pedir en mesa~~ y ~~que la bolsa de la web con pago online los cobre~~: hechos el 31/12. Queda: nombres en inglés de las 875 fotos y pedir en mesa con varios locales | C9, C24 y C31 | Cada punto, probado |
| **R9** (~~R10~~) | Firefox. Las páginas que sin datos solo enseñan un aviso ya se han mirado y corregido (31/12) | `REVISION-VISUAL-29-12.md` | Firefox, recorrido |

### 4.3 Tanda 2 · Eventos: «La casa llena» (C34)

Plan completo en [`GRUPOS-Y-EVENTOS.md`](GRUPOS-Y-EVENTOS.md).

| Código | Qué | Se apoya en | Terminado cuando |
|---|---|---|---|
| ~~**E2**~~ | El organizador y la llegada. **Fusionado dormido** (30/12, #483) | E1 | Quien organiza ve quién viene sin entrar en el Studio y sin ver alergias. El equipo marca quién llega, también sin cobertura |
| ~~**E3**~~ | Unir presupuesto, pantalla, libro y tocadiscos al mismo evento. **Fusionado dormido** (30/12, #483) | Tu fiesta, pantalla del local, libro y recuerdos | Cada pieza toma el nombre y la fecha del evento sola |
| **E4** | Sorteo entre asistentes | Motor de Acciones (C30), sin hacer otro | Solo entran quienes han llegado y quieren. Premios de verdad, con la gestoría |
| **E5** | **Hecha, en `main` (#506) y encendida en el local de prueba.** Cámara de un solo uso, con revelado. Es la misma que B17 a B19, B39, B42, B59 y B66 | Libro y muro de fotos | Límite, permiso, revisión y retirada funcionan. Juan decide cuándo se revela y qué pasa con los menores |

#### C49 · La web viva del evento: antes, durante y después

Encargo de Juan (31/12), con la auditoría de Codex ([#504](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/504)). **Una celebración, una web, un enlace vivo y un QR maestro.** La invitación de siempre pasa a ser la portada permanente, y su primera acción cambia sola según el momento, quién la abre y lo que tiene permitido. Guías: [`WEB-VIVA-EVENTO.md`](WEB-VIVA-EVENTO.md) (qué se vive) y [`WEB-VIVA-EVENTO-IMPLEMENTACION.md`](WEB-VIVA-EVENTO-IMPLEMENTACION.md) (cómo se hace).

**Prioridad: alta, la siguiente en construirse.** Empieza cuando acabe de entrar la cadena de Bodas que ya está hecha, y va delante de E4 y de las ideas sueltas de Bodas. Es el sitio donde se juntan las 86 ideas (apartado 12); no las sustituye ni las da por hechas.

| Fase | Qué | Depende de | Terminada cuando |
|---|---|---|---|
| 1 | **En `main` y en Producción (#512, 31/12), vista y aprobada por Juan (31/12).** El recorrido entero en la demo, con selector de momento: `invitacion.html?web` | Guía de la invitación (#502) y aviso de mesa (#505), ya en `main` | La misma familia ve los tres momentos en la misma dirección, sin perder el formulario. La invitación real no cambia |
| 2 | **En `main` y en Producción (#513, 1/1/2027), vista y aprobada por Juan (31/12).** Base aplicada. Web configurable desde Studio → Fiestas: partes, horas, quién entra, «Pruébala», publicar y retirar. Sin cámara, voz ni álbum hasta la fase 4 | Fase 1. Tabla nueva `restaurant_event_web` y llave `WEB_EVENTO_TEST` | Publicar una boda no toca otra. Apagarla no enseña nada privado |
| 3 | **En `main` y en Producción (#514, 1/1/2027), vista y aprobada por Juan (31/12).** La pantalla propia de cada fiesta en la tele de su sala: bienvenida, ahora y después, y gracias, también pasada la medianoche. El aviso de mesa cambia sin recargar. Sin hacer: avisar al camarero o pedir desde la web, que va con la fase 6 | Fase 2, llegada (#505, en `main`) y la pantalla del local | Dos eventos el mismo día en el mismo local, sin mezclarse |
| 4 | **En `main` y en Producción (#515, 1/1/2027), vista y aprobada por Juan (31/12).** Base aplicada. Cámara, álbum y voz a un toque desde el enlace de cada familia. El pase es de esa familia y esa fiesta, dura tres días como mucho, no sale en ninguna dirección y la base lo comprueba en cada operación. Quien entra con el enlace general ve dónde está el código | Fase 2, `studio/camara-fiesta`, `studio/voz-fiesta`, `studio/fiesta-premium` y las tablas de voz, ya aplicadas en Producción (31/12) | Un pase no abre otra boda, no revisa y no oye a los demás; anular el enlace lo corta en el acto |
| 5 | **En `main` y en Producción (#516, 1/1/2027). Aprobada visualmente por Juan el 31/12.** El álbum y el libro ya venían de la fase 4. Nuevo: «Una fiesta, una web» en «Celebrar algo aquí», una fiesta de ejemplo inventada y la vuelta al presupuesto. Alargar los plazos de borrado sigue sin hacer: lo decide Juan con el abogado | Fase 4, `studio/fotos-descarga` y los plazos de borrado (abogado) | Probados los días 29, 30, 31, 90 y 91 |
| 6 | Opcionales: pareja que edita, juegos, retos, pedir a mesa y volver | Fases 1 a 5, Acciones (C30) y E4 | Una ficha y un permiso por cada una. Nada se cobra, envía o apunta solo |

**Contraste con el código (31/12).** Las 86 ideas están repartidas en su mapa, sin faltar ni repetirse. De C49 están las fases 1 a 5 en `main` y en Producción (#512 a #516, 31/12 y 1/1/2027), encendidas solo en Casa Prueba. Falta la 6, los extras: cada uno con su ficha y el permiso de Juan. Una corrección: el lector de hojas de invitados se llama `studio-traer-hoja.mjs`; `studio-hoja.mjs` es la hoja del local (V11).

**Se mantiene:** la dirección y los QR de siempre, un solo editor (el taller de la invitación), nada de llaves de gestión en la web de invitados, y ninguna promesa de «un toque» a la cámara antes de la fase 4. Cada fase, con REA + SCULPT, dormida, probada en Chromium, Safari y Firefox, y vista por Juan antes de fusionarse.

### 4.4 Tanda 3 · Bodas (C41)

**Dónde está cada cosa.** El plan de las 86 ideas, en la rama `docs/bodas-86`, y copiado entero en el apartado 12. El programa del día, en `clientes/bodas-programa` (#477). La respuesta por familia, en `clientes/bodas-rsvp` (#479), que ya lleva dentro el programa. La auditoría, en `docs/auditoria-bodas`. Las #475 y #476 son versiones superadas.

**Relevo de Codex (30/12, recibido).** Bodas lo sigue Claude desde `06e70736` (#479). Fuentes: `BODAS-RSVP.md` y `BODAS-PROGRAMA.md` en esa rama, y `BODAS-86.md` en `docs/bodas-86`. **Histórico: las ideas 9, 10 y 11 estaban a medias; se cerraron en la #487.**

- Hecho por Codex, en ensayo: enlace por familia que se puede retirar, confirmar y cambiar, acompañantes con nombre, alergias por persona con permiso, panel de pendientes y consulta cada 30 segundos. Dice 17 comprobaciones de PostgreSQL y dos recorridos en Chromium. Sin probar en Safari.
- ~~Falta 1: que una familia no cuente dos veces, reemitir un enlace, tope por familia y cerrar las respuestas sin enlace propio.~~ Hecha, en `main` y dormida (#487).
- ~~Falta 2: la pareja y la cocina.~~ Hecha ampliando los enlaces de E2.
- ~~Falta 3: menores, cuidados, autobús, canción y borrador.~~ Hecha y en `main` (#487). Las alergias y los datos de menores, con la asesoría antes de encender.
- Después: mesas y llegada. La llegada sin cobertura **ya está hecha en E2**.

**Orden** (donde diga `studio/…`, ya está en `main`; el estado de cada idea, en el apartado 12):

1. ~~Corregir e integrar #477 y #479, y cerrar esas tres faltas: B06, B09, B10 y B11.~~ En `main`, dormido (30/12, #487).
2. Invitación y respuestas: ~~B04, B08, B36, B37 y B38~~ hechas y en `main` (#502, 31/12). Faltan B12 (exige enviar, y la plataforma no envía) y B13 (va con los juegos).
3. Mesas y llegada, encima de E2: ~~B27, B28, B29, B43 y B46~~ (#489), ~~B45, B47 y B48~~ en `main` (#503, 31/12), ~~B44, B52 y B63~~ en `main` (#505, 31/12). De B51 falta leer la llegada con la cámara.
4. Fotos y recuerdos, con el motor de E5: ~~B17, B18, B19, B39, B42 y B66~~ en `studio/camara-fiesta` (31/12). ~~B21 y B59~~ en `studio/fotos-descarga` (31/12). ~~B40~~ en `studio/fotos-sala` (31/12). ~~B54 y la voz de B55~~ en `studio/voz-fiesta` (31/12). ~~B24~~ en `studio/fotomaton` (1/1/2027). ~~B20~~ por horas y por autor en `studio/album-capitulos` y la tarjeta de B58 en `studio/aviso-revelado` (1/1/2027). El álbum para imprimir de B22 en `studio/album-impreso` (1/1/2027). Faltan B23, el resto de B55, B56 y B57.
5. Juegos, con el motor de Acciones: B25, B41, B64, B67 a B73.
6. Sala, venta y vuelta: el resto.

### 4.5 Tanda 4 · Experiencias EX14 a EX36, Table Connect y laboratorios (C36 y C42)

**Relevo (30/12):** Codex sube todo lo que tenga en local y Claude lo continúa. Prompt: [`PROMPT-CODEX-30-12.md`](PROMPT-CODEX-30-12.md).

**Aviso: no hay una ficha escrita de cada pieza.** En GitHub solo está el índice de abajo. Se la pedimos en ese mismo prompt. Hasta tenerla, no se inventa lo que hace cada una.

| Piezas | Lo que consta | Frena |
|---|---|---|
| EX29 y EX15 | Retrato compartible sobre «Tu plato ideal», y cámara voluntaria con opción de archivo. Son las siguientes, con Memory Maker | Nada |
| EX34 y EX33 | Acceso con canje único, y saldo del club a la vista | El servidor decide. Premios, con la gestoría |
| EX16, EX30, EX31 y EX32 | Recuerdo de grupo, canción, película y museo | Permiso de cada persona y origen de la música |
| Table Connect, EX22, EX23 y EX18 | Unir los móviles de una mesa | Una sola sesión de mesa, que diseña Claude, y elegir el canal en tiempo real |
| EX14 | Vídeo corto tipo cine | Memoria del móvil y música con permiso |
| EX17 y EX19 | Predicción y mentalismo | Nada |
| EX20, EX21 y EX24 | Pistas, competición y varias pantallas | La 24, Table Connect |
| EX25 a EX28 | Plato animado, realidad aumentada, viaje de los ingredientes y chef interactivo | Coste y alternativa en 2D |
| EX35 y EX36 | Calendario y ambiente según el momento | No se perfila al cliente |
| LAB01 a LAB05 | Brindis sincronizado (**hecho**, es B65), camarero holográfico, mantel interactivo, escape room y universo paralelo | Son investigación |
| EX09 y EX10 | Hechas y guardadas: repiten el tocadiscos | Decisión de Juan (J12) |

### 4.6 Tanda 5 · Ideas abiertas

| Código | Qué | Se apoya en | Terminado cuando |
|---|---|---|---|
| **I1** | El Hilo de Humo | Momentos, lote 7 | Juan lo aparcó y lo ha vuelto a poner en la lista (30/12). Primero, una lámina. Espera fotos del local y de su calle (`BUZON-MUSE.md`) |
| **I2** | El Escaparate que Obedece | La Pantalla del local | Igual. Falta decidir a quién obedece y cuánto dura el turno |
| **I3** | Muro de reseñas | Opiniones con caritas (M07) | Solo reseñas propias y con permiso. No se inventa ninguna |
| **I4** | Caja de desayuno | «La caja que se abre» y envases | Sale en pedidos para llevar, con el nombre del local |
| **I5** | PDF de imprenta | Envases, QR y manual de marca | Un archivo con sangre y marcas de corte que una imprenta acepta |
| **I6** | «Un Solo Mantel» con móviles de verdad. Hoy es un ensayo con móviles simulados | Table Connect | Dos móviles comparten el mantel |
| **I7** | Dos variantes con vídeo de la fase A | Motores de la web | Juan las aplazó. No se tocan sin que lo pida |

### 4.7 Tanda 6 · Sala

| Código | Qué | Se apoya en | Terminado cuando |
|---|---|---|---|
| **F23** | Llegada con mesa asignada | Reservas (M17) y lista de espera (C05) | Al llegar una reserva se le da mesa, y se ve ocupada. **En `main` desde el 1/1/2027, dormida (`mesa-al-llegar`, #531). Juan aprobó el aspecto y la fusión. Falta su OK expreso para aplicar el SQL y encender.** Ver [MESA-AL-LLEGAR](MESA-AL-LLEGAR.md) |
| **F24** | Cierre de turno | Reservas y pedidos | Al cerrar no queda nada abierto sin decidir. **En `main` desde el 1/1/2027, dormida (`cierre-turno`, #529). Juan aprobó el aspecto y la fusión. Falta su OK expreso para aplicar el SQL y encender.** Ver [CERRAR-EL-TURNO](CERRAR-EL-TURNO.md) |
| **F38** | Terraza y tiempo | Plano y reservas | Avisa si una reserva de terraza coincide con lluvia. Pide un servicio del tiempo. **Construida, en la #542, dormida (`terraza`). Juan aprobó el aspecto. Faltan el verde, la auditoría de Muse y su OK para fusionar y encender** |
| **F39** | Ritmo de cocina | Pantalla de cocina y pedidos | Se ve cuándo sobra trabajo y se frena la entrada. **En `main` desde el 1/1/2027, dormida (`ritmo-cocina`, #532). Juan aprobó el aspecto y la fusión. Falta su OK expreso para aplicar el SQL y encender.** Ver [RITMO-DE-COCINA](RITMO-DE-COCINA.md) |
| **F42** | Extras antes de venir | Reservas y carta | El cliente añade una tarta o un vino a su reserva, sin cobro real. **Construida, en la #535, dormida (`extras-reserva`). Juan aprobó el aspecto. Falta el verde, la auditoría de Muse y su OK para fusionar, aplicar el SQL y encender** |
| **F60** | Dividir la cuenta y propina. Incluye B76. **En `main` desde el 1/1/2027, dormido** (`cuenta-clara`, #528, `docs/DIVIDIR-LA-CUENTA.md`): a partes iguales o cada uno lo suyo, en el móvil del cliente. Solo hace las cuentas: no cobra. Sin SQL. Falta el OK expreso de Juan para encender | C9 | Las partes suman el total al céntimo |
| **F63** | Vista desde la mesa | «Tu local desde arriba» | El cliente ve lo que verá sentado, con fotos del local. **Construida, en la #538, dormida (`vista-mesa`). Sin SQL. Juan aprobó el aspecto. Faltan el verde, la auditoría de Muse y su OK para fusionar y encender** |
| **F36** | Guía de servicio para el equipo | Studio del móvil y carta | Cada plato, con cómo se sirve y qué contar. Privada. **Construida, en la #540, dormida (`guia-servicio`). Juan aprobó el aspecto. Faltan el verde, la auditoría de Muse y su OK para fusionar y encender** |
| **F30** | Recuerdo de la degustación. Incluye B80 | Memory Maker y libro | El cliente se lleva lo que probó, con su permiso. **Construida, en la #541, dormida (`recuerdo`). Juan aprobó el aspecto. Faltan el verde, la auditoría de Muse y su OK para fusionar y encender** |
| **C47** | Rondas de mesa. Incluye B75 | C9 y C31 | Dos rondas a la vez no se mezclan. **Construida en la #543, dormida (`RONDAS_MESA_TEST`). SQL `restaurant_table_rounds.sql` sin aplicar. Cabeza `0c68f126`, verde completo, 330 de 330. Aspecto aprobado el 2/1/2027** |
| **M08** | Aviso al camarero que no dependa de mirar el panel | Mesa que pide ayuda | Suena en el móvil del equipo (J11) |

### 4.8 Tanda 7 · Gestión

| Código | Qué | Se apoya en | Terminado cuando |
|---|---|---|---|
| **F58** | **En `main` y encendido en el local de prueba** (1/1/2027, #527, `COSTES_TEST`): coste a mano o por receta, lo que queda de cada precio y la despensa. Ver [`COSTE-POR-PLATO.md`](COSTE-POR-PLATO.md) | Carta | Su tabla está en Producción desde el 1/1/2027. Sin bebidas ni extras |
| **F57** | Compras y mermas | F58 | Se apunta lo que entra y lo que se tira. **Construida en la #544, dormida (`COMPRAS_TEST`). SQL `restaurant_stock_log.sql` sin aplicar. Cabeza `7804b839`, verde completo, 333 de 333. Aspecto aprobado el 2/1/2027** |
| **F59** | Previsión | Reservas, pedidos y resumen semanal | Dice cuánta gente se espera y con qué datos lo calcula. **Construida en la #545, dormida (`PREVISION_TEST`). SQL `restaurant_forecast.sql` sin aplicar. Verde oficial completo, 336 de 336, cabeza `7534185d`** |
| **F66** | Seguridad alimentaria | Studio del móvil | Registro de temperaturas y limpieza que se puede imprimir. Lo valida un técnico. **Construida en la #546, dormida (`HIGIENE_TEST`). SQL `restaurant_hygiene.sql` sin aplicar. Verde oficial completo, 339 de 339, cabeza `b3c3db57`. Falta el técnico** |
| **F67** | Sensores | F66 | Entra con datos simulados. El aparato, después |
| **F68** | Turnos y fichajes | Equipo y permisos | Se ficha desde el móvil. La norma laboral, con la gestoría |
| **F54** | Consola para varios locales | Cuentas y proyectos | Un dueño ve todos sus locales sin mezclar datos. **Construida en `studio/tus-locales`, dormida (`LOCALES_TEST`), [#551](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/551) en borrador. SQL `restaurant_venues.sql` sin aplicar** |

### 4.9 Tanda 8 · Ventas

| Código | Qué | Se apoya en | Terminado cuando |
|---|---|---|---|
| **F43** | Bonos regalo | Cupones y Stripe de prueba | Se compra, se regala y se gasta una sola vez. Cobro real, con la gestoría |
| **F44** | Entradas de eventos | Eventos (E1) y Stripe de prueba | Una entrada vale una vez y respeta el aforo |
| **F46** | WhatsApp | Atención 24/7 y redes | Todo listo y simulado. La conexión, con J5 |
| **F47** | Ficha de Google | Informe del local y panel de buscadores | Se prepara y se copia. La conexión, con la cuenta del local |
| **F49** | Enviar boletines | Propuesta de campañas | Cola, baja y tope hechos, en simulado. Envío, con V10 |
| **M11** | Captación | Informe gratuito del local | Una lista de locales con su informe. No se contacta a nadie solo |
| **M19** | Canales de reserva | Reservas | El conector, con datos simulados. Pide cuentas de empresa |
| **M21** | Compra y renovación de dominios | `codex/dominios-01-02-ensayo` | Comprar en ensayo, sin gastar |
| **F31** | Dossier de prensa. Y F51: hoteles y creadores | Manual de marca y referidos | Una página que el local puede mandar |

### 4.10 Tanda 9 · Otros

| Código | Qué | Se apoya en | Terminado cuando |
|---|---|---|---|
| **F19** | Braille | Carta | Un archivo para imprimir en relieve, revisado por quien lo lee |
| **F20** | Lengua de signos | Ficha del plato | Hueco para el vídeo del local. No se generan signos con IA |
| **F62** | Música en sala, y F61, sonido ambiente | `claude/ficha-61-ambiente-sonoro`, que Juan aparcó | Solo música propia o con permiso |
| **F65** | Voz para reservar | Reservas | Funciona en el navegador y siempre se puede escribir. Teléfono, con una cuenta |
| **F55** | Automatizaciones | Cola de avisos | «Cuando pase esto, prepárame aquello». Nada sale sin que alguien lo mire |
| **FS19** | Asistente del equipo, con F64 | Contrato ya escrito y «Pregúntale a tu restaurante» | Contesta con datos del local y dice de dónde salen. No cambia nada solo |
| **F15** | Cartelería impresa | QR, envases y manual de marca | Cartel de mesa, puerta y escaparate con la marca |
| **F35** | Nota de voz en los platos, y F53, wifi en el QR | Ficha del plato y QR | Se graba, se escucha y tiene su texto |

### 4.11 Pide el sí de Juan antes

**Al 1/1/2027:** P1 y P2 hablan de la base de ensayo de diciembre. Sus tablas están aplicadas en Producción desde el 31/12, con el sí de Juan. De P4, lo mismo con las tablas de los módulos del local de prueba; la de la música propia del tocadiscos **sigue sin escribirse**. P3 está hecho para el local de prueba; para cualquier otro, sigue pidiendo su sí.

| Código | Qué | Por qué se pregunta |
|---|---|---|
| **P1** | Aplicar en la **base de ensayo** `pos_outbound.sql` y `product_lookups.sql` | **Con su sí del 29/12. Sin aplicar:** la cuenta de Supabase conectada ahora no llega a esa base |
| **P2** | Rehacer en la base de ensayo los permisos por persona (`restaurant_project_roles_reviewed.up.sql`) | La que hay es del 21/12 y no conoce los nombres nuevos de foto |
| **P3** | Encender cada módulo en Producción, y en qué local | Lo ve un cliente |
| **P4** | Cada migración de Producción, también la de la música propia del tocadiscos | Toca datos reales |
| **P5** | Cualquier cambio en la web pública | Lo ve un cliente |
| **P6** | Programar la ronda del TPV en Vercel | Manda correos y puede tener coste |
| **P7** | Bajar el gasto de comprobaciones y borrar las 315 ramas ya fusionadas (`DEUDA-26-12.md`) | Cambia las comprobaciones de todas las PR, y borra ramas |
| ~~**P8**~~ | **Hecho** (31/12), con el sí de Juan. La ficha del plato ya no da un salto: mientras la foto vuela se guarda su hueco, al abrir y al cerrar (`class6-product.js` y `app-v4.js`). En un móvil de 390 px el texto se movía 266 px; ahora, 0. Prueba: `tests/ficha-sin-salto-e2e.mjs` | Cambia la web pública |
| **C14** | Quitar los textos de muestra que quedan en el código | Cambia la web pública |
| **C20** | `opinion.html` y `espera.html` se salían 26 px a 320. El 1/1/2027, con un enlace no válido, no se salen; con un local válido no se ha comprobado | Páginas ya publicadas |
| **C21** | Un enlace a un local que no existe enseña LÚMINA | Cambia la web pública |

### 4.12 Espera un dato o una decisión de Juan

| Código | Qué | Propuesta de Claude |
|---|---|---|
| **J1** | Qué TPV y qué versión usan los dos locales, si tienen la declaración de VeriFactu y si su contrato incluye conexión con otras aplicaciones | Preguntarlo esta semana. Sin esto no se escribe el conector |
| **J2** | Quién emite el tique de lo que se paga en la web si el local no tiene un TPV adaptado | Que la gestoría lo diga antes de cobrar pedidos reales |
| **J3** | Conectar la cuenta de Supabase que tiene la base de ensayo | Ya no frena P1 ni P2, aplicadas en Producción. Solo haría falta para volver a tener una base de ensayo aparte |
| **J4** | Correo de empresa para identificarnos ante Open Food Facts | El del dominio nuevo |
| **J5** | WhatsApp e Instagram de empresa, para Atención 24/7 (M12) y los canales (M19) | Después del piloto |
| **J6** | Cuentas de Apple y Google para la tarjeta en el móvil (Wallet) | Después de la tarjeta de sellos |
| **J7** | Muro de reseñas, PDF para imprenta, caja de desayuno, y si The Table y «Monta tu plato» entran en el Studio | Decidirlo con el primer local |
| **J8** | Si «lanzado» es la meta 1 | Sí |
| **J9** | Canvas de marketing: zona y tipo de local. Va en privado, nunca aquí | Después de V1 |
| **J10** | Fotos por tipo de local para los ejemplos. Hoy varios comparten las mismas | Con las fotos del piloto |
| **J11** | Mesa que pide ayuda (M08): cómo se entera el camarero. Hoy es un panel que se refresca cada 15 segundos | Sonido en el Studio del móvil |
| **J12** | Qué se hace con EX09 y EX10. **E2 a E5 y FS19: decididas, entran en las tandas** (30/12) | EX09 y EX10, guardadas |

### 4.13 Construido y dormido: el detalle de cada pieza

**Histórico en lo de «dormida» y «falta aplicar su tabla».** Cada fila cuenta cómo entró la pieza. Al 1/1/2027, C5, C6, C7, C9, C11, C13, C15 a C17, C19, C22 a C27, C31, C33 a C35 y EX13 están encendidas en el local de prueba y sus tablas, aplicadas. Siguen apagadas C30 (Acciones) y C32 (informe del local, que no va por local).

Ya está hecho. Aquí queda lo que se decidió y lo que falta para usarlo con clientes. Lo que falta por programar de cada una está arriba.

| Código | Qué | Cómo está | Terminado cuando |
|---|---|---|---|
| **C5** | **Tarjeta de sellos. Fusionada y dormida** (29/12, #419), encima del libro de puntos que ya existe (`reward_moves`). Ver `TARJETA-DE-SELLOS.md` | Visto bueno visual de Juan, en imágenes (30/12). Falta: V17 y una prueba con dos móviles de verdad | El canje se comprueba en el servidor: hecho |
| **C6** | **Sorteo, ruleta y rasca y gana. Aprobados por Juan y dormidos** (29/12, `JUEGOS_TEST`). El servidor sortea; el dibujo no decide nada. Ver [`JUEGOS-DEL-CLUB.md`](JUEGOS-DEL-CLUB.md) | Falta: el visto bueno de la gestoría y aplicar su tabla en la base de ensayo | Dormido. No se enciende sin la gestoría |
| **C7** | **Recordatorio de reserva y señal por no presentarse, simulados. Aprobado por Juan, fusionado y dormido** (30/12, #449, `RECORDATORIO_TEST`). El cliente también puede cancelar su reserva. Ver [`RECORDATORIO-DE-RESERVA.md`](RECORDATORIO-DE-RESERVA.md) | Para enviar de verdad: elegir canal, J3 y M16 | Cancelar una reserva quita su recordatorio: hecho y probado |
| **C9** | **Pedir desde la mesa y pagar en el móvil. En rama y dormida** (30/12, `mesa/pedir-y-pagar`, `PEDIR_MESA_TEST`). Juan decidió el 30/12 que se paga al pedir; no se suma a la cuenta. Sin tablas nuevas. Ver [`PEDIR-DESDE-LA-MESA.md`](PEDIR-DESDE-LA-MESA.md) | Visto bueno visual de Juan el 30/12. Falta una prueba en un móvil de verdad. De momento solo con un local, y sin platos con tamaños o extras | El pedido llega a cocina con su mesa: hecho y probado |
| **C11** | **Compartir un plato como imagen. Aprobado por Juan y dormido** (30/12, #452, `COMPARTIR_PLATO_TEST`). El cliente toca «Compartir» en la ficha y sale una imagen para historias o WhatsApp, con la marca del local. Sin precio, y con «Imagen orientativa» si la foto no es suya. Ver [`COMPARTIR-UN-PLATO.md`](COMPARTIR-UN-PLATO.md) | Falta probarla en un móvil de verdad | Sale una imagen lista desde el móvil |
| **C13** | **Traducción pendiente. Aprobada por Juan y dormida** (30/12, #454, `TRADUCCIONES_TEST`). En «Español e inglés» sale lo que ha cambiado en español y no tiene su inglés al día, con su casilla. Al cambiar un texto en otra sección, avisa ahí mismo. No borra ni traduce nada. Ver [`TRADUCCION-PENDIENTE.md`](TRADUCCION-PENDIENTE.md) | El Studio del móvil no avisa todavía | El dueño sabe qué le falta por traducir |
| **C15** | **Todo conectado. Fusionado y dormido** (29/12, #420, `ACCESOS_TEST`). La web del local enlaza a sus servicios, y el Studio ordena el negocio en secciones. Ver [`TODO-CONECTADO.md`](TODO-CONECTADO.md) | Visto bueno visual de Juan, en imágenes (30/12). Falta: probarlo en la página de ensayo | Un comensal llega a todo lo que está listo, y vuelve |
| **C22** | **Ordenar el Studio. Fases 0 y 1 fusionadas y dormidas** (29/12, #421, `STUDIO_ORDEN_TEST`; necesita C15). De 59 secciones sueltas a 6 zonas, con nombres que se entienden y una galería de efectos. Le siguen C23 (abajo), C16 y C24 (textos por dentro) | Ver [`STUDIO-ORDEN.md`](STUDIO-ORDEN.md). Visto bueno visual de Juan, en imágenes (30/12). Falta: recorrerlo en ensayo (parada D14 y siguientes de la guía) | Las 59 a 3 pulsaciones o menos, el censo cuadra (no falta ni se repite nada) y sin jerga |
| **C23** | **Studio fase 2: juntar. Fusionada y dormida** (29/12, #423, el mismo `STUDIO_ORDEN_TEST`). Cada parte de «Pedido» sale sola en su pestaña, nada se pierde a medias, «Día a día» y «Clientes» a todo el ancho, aviso si el contacto no cuadra y paso de «Vinos» al móvil | Ver [`STUDIO-ORDEN.md`](STUDIO-ORDEN.md). Visto bueno visual de Juan, en imágenes (30/12). **«Quién ve qué» no se ha hecho**: hoy en el Studio de ordenador solo entra el dueño. Abrirlo al equipo pide un cambio en la base de datos, con permiso de Juan | No se pierde nada a medias al cambiar de pestaña: probado tecleando en cada grupo |
| **C16** | **Studio fase 3: que se lea. Aprobada por Juan, fusionada y dormida** (29/12, #424, `STUDIO_LEGIBLE_TEST`). Seis tamaños de letra, un gris que se lee y botones de 44 px. Antes, el 42 % de los textos medía menos de 12 px; ahora, ninguno | Ver [`STUDIO-LEGIBLE.md`](STUDIO-LEGIBLE.md). Nada pendiente | Cero textos por debajo de 12 px y de 4,5 de contraste |
| **C24** | **Studio fase 4: que hable claro. Aprobada por Juan, fusionada y dormida** (29/12, #433, `STUDIO_PALABRAS_TEST`). Ni una palabra de programador, todo en español e inglés, y cada casilla con su nombre. Solo cambia lo que se ve: lo que se guarda es idéntico | Ver [`STUDIO-PALABRAS.md`](STUDIO-PALABRAS.md). Siguen solo en español los nombres de las 875 fotos de la biblioteca y el Studio del móvil | Alguien de fuera lo entiende sin preguntar |
| **C17** | **Studio fase 5: tu marca en todas partes. Aprobada por Juan y dormida** (29/12, #439, `MARCA_TEST`). Los colores, el logo y la letra del local en reservar, espera, cuenta, tienda, sumiller, QR, sellos y envases. Es un servicio que se vende | Ver [`TU-MARCA.md`](TU-MARCA.md). Falta el bloque en el Studio del móvil | Cada local se reconoce sin leer su nombre, y siempre se lee |
| **C18** | **Studio fase 6: las reglas de la casa. Hecha** (29/12). Una guía con todo lo aprobado y una prueba de segundos que corre en cada PR. No cambia nada que se vea | Ver [`REGLAS-DE-LA-CASA.md`](REGLAS-DE-LA-CASA.md) | Una pieza sin zona, con jerga, sin inglés o con letra pequeña no pasa |
| **C19** | **Manual de marca del local en una hoja A4. Aprobado por Juan y dormido** (29/12, con C17) | Falta una prueba en papel | Se imprime bien |
| **C25** | **Cupones.** **Aprobada por Juan y dormida** (30/12, #455, `CUPONES_TEST`). En «Clientes»: código, cuánto descuenta y, si quiere, mínimo, fechas, usos y platos fuera. El servidor lo aplica al publicar la web. No deja crear uno que ponga el pedido a cero. Ver [`CUPONES.md`](CUPONES.md) | Se usa en la tienda, que sigue dormida | El dueño crea un cupón en menos de un minuto y el servidor lo aplica: probado |
| **C30** | **Acciones** (AR01–AR20): promociones, sorteos y concursos. **Diseño aprobado y fusión autorizada por Juan** (30/12, #456). Ver [`AUDITORIA-ACCIONES.md`](AUDITORIA-ACCIONES.md) | Se fusiona dormida, en verde. Para usarla: gestoría, bases legales y sus tablas | Todo en main, apagado, sin perder nada de ninguna parte |
| **C31** | **Carta que reacciona** (encargo «Instagram y X» del 29/12). **Aprobada por Juan y dormida** (30/12, `CARTA_REACCIONA_TEST`): lo agotado deja de pedirse sin recargar, y la ficha ofrece otro plato con su precio y sus alérgenos. Ver [`CARTA-QUE-REACCIONA.md`](CARTA-QUE-REACCIONA.md) | Rondas y dividir la cuenta van con la C9. Que baste con marcarlo, sin publicar, necesita la base | El cliente ve lo que se acaba y otra opción: probado |
| **C32** | **Informe gratuito del local** (mismo encargo). **Aprobado por Juan y dormido** (30/12, `INFORME_LOCAL_TEST`): herramienta de visita con lo que se ve en Google y lo que contesta la IA. Ver [`INFORME-LOCAL.md`](INFORME-LOCAL.md) | Pedirlo desde la portada necesita correo y privacidad; avisar de reseñas nuevas, la conexión con Google | Informe de ejemplo, cada dato con fuente y fecha, y hueco donde falte: probado |
| **C33** | **Confirmar asistencia en un enlace** (mismo encargo). **Aprobado por Juan y dormido** (30/12, `CELEBRACIONES_TEST`): el invitado dice si viene, con cuántos y sus alergias, y el local lo ve en Fiestas. Ver [`INVITACIONES.md`](INVITACIONES.md) | Falta aplicar la tabla en la base de ensayo | El invitado confirma y el local lo ve en el Studio |
| **C34** | **Grupos y eventos — La casa llena**, en cinco lotes. **E1 construida** (30/12): un evento, un enlace y un QR, con plantillas y menú | E1: verde y fusión dormida. E2 a E5 necesitan su sí. Ver [`GRUPOS-Y-EVENTOS.md`](GRUPOS-Y-EVENTOS.md) | Un evento de prueba completo con un solo enlace |
| **C35** | **Experiencias de Codex (EX01–EX12), conectadas a la carta** (decisión de Juan, 30/12). Cada una vale como juego y de verdad: lleva a platos y menús reales, con precio y alérgenos. Ver [`JUEGOS-CON-TU-CARTA.md`](JUEGOS-CON-TU-CARTA.md) | **Primera parte construida y dormida** (`EXPERIENCIAS_TEST`): nueve juegos con seis piezas (EX01 a EX05 y EX07), en la web, en el QR de la mesa y en el Studio. Visto bueno visual de Juan (30/12). Falta: un móvil real y la segunda parte (EX06 y EX08 a EX12), con su diseño aprobado por Juan en imágenes (30/12) y sin auditar. EX09 necesita que Juan aclare de dónde viene la música | Las doce dentro, apagadas, cada una con su sitio en el Studio |
| **C36** | **Segunda generación de Codex (EX13–EX36)**, con Memory Maker y Table Connect (misión de Juan, 30/12). Lo que construyó Codex está en `labs/`; desde el relevo del 30/12 sigue Claude. Acuerdos: [`COORDINACION-EX13-EX36.md`](COORDINACION-EX13-EX36.md) | Memory Maker y EX13, «La portada de tu noche» (#474): **auditada, APTO PARA INTEGRACIÓN** en `60c464eb` ([auditoría](AUDITORIA-EX13.md)). **Conectada y dormida** en `experiencias/ex13-integrada`, detrás de la C9. Un cierre que fallaba, corregido (ver la auditoría). Visto bueno visual de Juan a las tres portadas (30/12). Table Connect espera una sola sesión de mesa, común con la C9 | Cada pieza, auditada con su SHA e integrada dormida |
| **C26** | **Publicar en redes y WhatsApp desde el Studio** (pedido por Juan el 29/12). Una sola sección en «Clientes», en cuatro piezas: ver [`PLAN-STUDIO.md`](PLAN-STUDIO.md), «Publicar en redes» | **Piezas A, B y C fusionadas y dormidas** (29/12, #422, `PUBLICAR_REDES_TEST`): ver [`PUBLICAR-EN-REDES.md`](PUBLICAR-EN-REDES.md). Visto bueno visual de Juan, en imágenes (30/12). Falta: la pieza D (publicar solo), que pide cuentas de empresa (J5) | El dueño prepara una publicación con su foto o su vídeo, la deja en el calendario y la publica sin salir a buscar el archivo |
| **C27** | **Que «Publicar» no confunda.** El botón negro de arriba publica la web. Con las redes al lado, tiene que decirlo: «Publicar mi web» | **Hecho y fusionado** (#422), dentro del Studio por zonas, dormido (29/12) | Nadie publica la web creyendo que sube un vídeo |
| **EX13** | **La portada de tu noche, y el motor Memory Maker** (30/12). El cliente pone su foto y sale en la portada de la revista del restaurante, en historia (1080 × 1920) y publicación (1080 × 1350). El motor sirve para otras piezas (EX15, EX29) | **Fusionada dormida el 30/12 (#481)**, conectada a los juegos con `EXPERIENCIAS_TEST` y con el visto bueno visual de Juan. Probada en Chromium y WebKit. Falta: un móvil real. Cómo: [`labs/portada-noche/README.md`](../labs/portada-noche/README.md) | El cliente se lleva su portada, y su foto no sale del móvil |
| ~~C1~~ | Ronda de reintentos y correo al dueño (TPV) | **Hecho el 29/12:** #411, en `main` | Apagada y sin programar. Programarla es P6 |
| ~~C2~~ | Guardar las respuestas de Open Food Facts | **Hecho el 29/12:** #412, en `main` | Funciona cuando su tabla esté aplicada (P1). El contacto de empresa es J4 |
| ~~C3~~ | Dominio propio de un local | **Hecho el 29/12:** #414, en `main` | Dormido. Falta probarlo con un dominio de verdad (R11) |
| ~~C4~~ | Quitar la palabra «ensayo» de la tienda, los platos para montar y los alérgenos firmados | **Hecho el 29/12:** #418, en `main`, dormido (`TIENDA_TEST`). La portada aún no enlaza a la tienda: se decide con el primer local | El cliente no ve esa palabra y todo sigue dormido |
| ~~C8~~ | Lector de cartas (tesseract.js) servido desde casa. **Hecho el 30/12:** #450, en `main`, dormido. También lee la etiqueta de la botella. Si se corta la red a mitad, ahora avisa; antes se quedaba pensando | Falta probarlo con una foto hecha con un móvil de verdad | No pide nada a jsDelivr |
| ~~**C12**~~ | ~~Mirar cuánto tarda en arrancar `/api/pos`~~ | **Hecho** (30/12). Un solo corte en siete días. Nuestro código carga en unos 50 ms: no parece la causa, y Vercel no da más detalle. Un TPV puede reintentar sin duplicar, y está escrito cómo en [`INTERFAZ-TPV-56.md`](INTERFAZ-TPV-56.md) | Se conoce la causa, o un TPV puede reintentar sin duplicar |
| ~~C28~~ | Comprobaciones que se quedaban esperando. **Hecho el 30/12:** #451, en `main`. Las 113 que faltaban tienen límite. De paso, las 50 fotos del orden del Studio quedaron apuntadas en el catálogo de la biblioteca | «class7-editorial-flow» no se despierta sola: su cambio no se ha probado en GitHub | Una réplica lenta no corta ninguna comprobación |

## 5. Lo que hay que probar de verdad

Ninguna prueba automática sustituye esto.

| Código | Prueba | Quién |
|---|---|---|
| **R1** | Las piezas nuevas en iPhone, Android, tableta y televisión. Están juntas en `revision.html`, rama `review/escaparates-todo` | Juan |
| **R2** | Un pedido de principio a fin, con la caja y con el bol | Juan y Claude |
| **R3** | El QR de mesa y el de la caja, leídos con un móvil. La hoja A4, impresa. Una etiqueta NFC con un Android | Juan |
| **R4** | Tu bodega con 30 botellas, y con el Excel y la carta de vinos de un local | Juan |
| **R5** | El lector de cartas con cartas reales, y fotos HEIC de iPhone | Juan |
| **R6** | Los paneles del Studio con la sesión de un dueño. Incluye los cinco módulos ensayados el 29/12: Tu fiesta, Celebraciones, La entrada, Pregúntale y Mis fotos | Juan delante, Claude guía |
| **R7** | Permisos y fotos desde dos aparatos con dos personas | Juan y Claude |
| **R8** | El club en Producción, cuando se abran las altas | Juan y Claude |
| **R9** | Firefox y un lector de pantalla | Claude lo primero, Juan lo segundo |
| **R10** | Las páginas que sin datos solo enseñan un aviso. Lista en `REVISION-VISUAL-29-12.md` | Claude |
| **R11** | Un dominio de verdad apuntando a un local | Tras V1 |

## 6. Meta 2: entregar cada módulo dormido

**1/1/2027:** 66 módulos están encendidos en el local de prueba (apartado 0). **Histórico, 31/12:** las tablas se llevaron a Producción y se nombraron los primeros 58. Qué se aplicó, qué no y por qué: [`PRODUCCION-31-12.md`](PRODUCCION-31-12.md).

La lista completa de módulos, con su interruptor y su tabla, está en los puntos 3.2 y 3.3 de [`HANDOFF-29-12.md`](HANDOFF-29-12.md). Para entregar uno a un local, siempre los mismos cinco pasos:

1. Probarlo en un aparato de verdad (apartado 5).
2. Llevar su tabla a Producción, si la necesita, con el sí de Juan.
3. Admitir el local en `COMMERCE_PRODUCTION_RESTAURANTS`.
4. Nombrar el módulo y el local en `MODULES_BY_RESTAURANT`, con el sí de Juan. Detalle en [`ENCENDIDO-POR-LOCAL.md`](ENCENDIDO-POR-LOCAL.md).
5. Comprobar que ese local lo ve y otro no.

**Orden propuesto**, de más útil a menos para un restaurante que empieza:

1. QR por mesa, alta desde la foto de la carta y alérgenos firmados.
2. Reservas, lista de espera y mesa que pide ayuda.
3. Club, volver a invitar, opiniones y repetir pedido.
4. Studio móvil, Tu bodega y Mis fotos.
5. Resumen semanal y Pregúntale a tu restaurante.
6. Escaparate: uno o dos por local, no todos.
7. Celebraciones y Tu fiesta.
8. TPV: en cuanto se sepa cuál (J1).

Ocho interruptores más no van por local: Atención 24/7, portada comercial, informe del local, textos legales, páginas de reservas de ensayo, servicios «En desarrollo», Taller y hoja de visita. El motivo de cada uno, en el apartado 0.

## 7. Las 70 fichas del plan original

Son las de [`AUDITORIA-PILOTO.md`](AUDITORIA-PILOTO.md), del 17/12, revisadas contra el código el 30/12. Lo que falta de cada una ya tiene su fila en el apartado 4, con el código F y su número.

Es una comprobación de código, no una aceptación en un local.

**La tabla es histórica (30/12).** Desde entonces han entrado en `main` la 05 (vuelta atrás), la 08 (QR por plato), la 45 (franja y reparto) y la 58 (costes). La 23, la 24, la 39 y la 60 también están en `main`, dormidas (#531, #529, #532 y #528). Recuento al 1/1/2027: el del apartado 0.

| Estado | Fichas |
|---|---|
| Hechas, a la vista o dormidas (36) | 01, 02, 03, 06, 07, 09, 10, 11, 12, 13, 14, 16, 17, 18, 21, 25, 26, 27, 28, 29, 32, 33, 34, 35 (foto), 37, 40, 48, 49 (propuesta), 50, 51 (referidos), 52, 53 (NFC), 56, 60 (pagar, en la cola), 64 (respuestas) y 69 |
| A medias (12) | 04 letras de Google, 05 vuelta atrás, 08 QR por plato, 15 cartelería impresa, 22 aviso simulado, 24 cierre de turno, 31 dossier de prensa, 41 señal simulada, 45 franja y reparto, 54 consola de varios locales, 58 costes sin compras, 61 en su rama |
| Sin construir (21) | 19 braille, 20 lengua de signos, 23 llegada con asignación, 30 recuerdo de la degustación, 36 guía de servicio, 38 terraza y tiempo, 39 ritmo de cocina, 42 extras antes de venir, 43 bonos regalo, 44 entradas de eventos, 46 WhatsApp, 47 ficha de Google, 55 automatizaciones, 57 compras y mermas, 59 previsión, 62 música en sala, 63 vista desde la mesa, 65 voz, 66 seguridad alimentaria, 67 sensores, 68 fichajes |
| Descartada por ahora (1) | 70 TPV propio |

**Mitades que faltan en las hechas:** 35 nota de voz, 49 envío de boletines, 51 hoteles y creadores, 53 wifi, 60 dividir la cuenta y propina, 64 asistente con IA.

**Descartada:** la 70, TPV propio. Se conecta con el TPV adaptado del local.
**Conexiones con buscadores** (Search Console, Bing e IndexNow): esperan al dominio (V1). También, el buscador de modelos de NVIDIA sigue aparcado por Juan.

## 8. El orden, en una línea

**Gestión y sala, empezando por F58 (coste por plato), F60 (dividir la cuenta) y F24 (cierre de turno) → resto de sala y gestión → E4 y el resto de Bodas → fase 6 de C49 → EX14 a EX36 → ideas → ventas → otros.** Orden de Juan del 1/1/2027. Y a la vez, por parte de Juan: nombre, legal, local piloto y cobro real.

Lo que hoy retrasa la primera venta no es código: son V1, V2, V5 y J1.

## 9. Reglas

1. Hablar a Juan en español y con frases cortas. No dar por probado lo que no se ha probado.
2. No tocar Producción, sus migraciones, secretos, cobros, envíos ni datos reales sin su orden. No encender nada sin su sí.
3. Una pantalla nueva se le enseña a Juan en imágenes antes de fusionarla. Con su visto bueno, lo dormido se fusiona sin otra pregunta cuando **todas** las comprobaciones están en verde. Lo que cambia la web pública necesita su sí.
4. Una rama y una PR en borrador por pieza, con su `X_TEST` en `server/encendido.mjs`. Un solo push completo.
5. Todo se suma. Antes de construir, mirar en el código qué existe.
6. Sin `git push --force`, `git stash` a secas, `git add -A` ni Actions lanzadas a mano. Nunca `npm install` dentro de una carpeta de trabajo.
7. Código de otros: entenderlo, mirar su licencia y rehacerlo propio (REA + SCULPT). Sin licencia no se copia. Sus fallos no se repiten.
8. Hiperrealismo en todo, salvo en el Taller. Toda imagen va a la biblioteca con su procedencia. Higgsfield no tiene créditos y no se compran.
9. Cada pieza: español e inglés, 320 px, teclado, botones de 44 px, movimiento reducido, Chromium y motor de Safari.
10. Tras cada fusión, comprobar que Producción sigue apagada, abrir `/api/quotes` y `/api/kitchen`, y apuntarlo en el apartado 11.
11. **Sin este documento al día, el trabajo no está cerrado** (Juan, 1/1/2027, permanente). Después de validar y subir cada pieza, fusión o cambio de estado, se actualiza en el mismo cierre:
    - la cabeza de `main` y las PR abiertas (0.1);
    - qué entró (11) y qué sigue dormido (0.2 y 0.5);
    - el SQL, candidato o aplicado (0.3 y 0.12);
    - las capturas, con su enlace; la auditoría de Muse, con la cabeza auditada; y el OK de Juan, diciendo para qué es: aspecto, fusión, SQL o encender (0.12).

    Cada dato se mira en GitHub, Vercel o Supabase, no de memoria. Lo que no se ha comprobado, se dice. Un cambio de documentación no puede llevar dentro su propia fusión: esa se anota en su PR y entra aquí en el cierre siguiente.
12. Si algo bloquea, anotarlo aquí y pasar a lo siguiente.

**Bases de datos.** La de **ensayo** es la única en la que se aplica una tabla candidata, con el sí de Juan. La de **Producción** existe desde el 21/12. Desde el 31/12, con el permiso de Juan, recibe las tablas de los módulos del local de prueba, ya revisadas; nunca datos reales. Antes de aplicar nada se comprueba en cuál se está.

## 10. Para seguir desde otra cuenta

1. Abrir `main` al día y leer este documento.
2. Mirar en GitHub las PR abiertas.
3. Decir a Juan en diez líneas cómo está todo.
4. Seguir por la cola (4.1) y después las tandas, en orden.
5. Hay un texto listo para pegar en [`PROMPT-CONTINUAR-31-12.md`](PROMPT-CONTINUAR-31-12.md).

| Si necesitas… | Anexo |
|---|---|
| Qué hay hecho, módulo a módulo, y los fallos que no hay que repetir | [`HANDOFF-29-12.md`](HANDOFF-29-12.md), puntos 3, 7 y 8 |
| Instalar, trabajar una pieza, guardar imágenes, aspecto de la plataforma | [`PROMPT-MAESTRO-28-12.md`](PROMPT-MAESTRO-28-12.md), puntos 4 a 9 |
| Encender un módulo en un local | [`ENCENDIDO-POR-LOCAL.md`](ENCENDIDO-POR-LOCAL.md) |
| Producción, variables y pruebas del 21/12 | [`M01-PRODUCCION.md`](M01-PRODUCCION.md) |
| Legal, Stripe, dominio y WhatsApp paso a paso | [`CHECKLIST-LANZAMIENTO-23-12.md`](CHECKLIST-LANZAMIENTO-23-12.md) |
| TPV | [`ENVIO-TPV.md`](ENVIO-TPV.md), [`PAREJAS-TPV.md`](PAREJAS-TPV.md) e [`INTERFAZ-TPV-56.md`](INTERFAZ-TPV-56.md) |
| Dominios de los locales | [`DOMINIOS-HOSTING.md`](DOMINIOS-HOSTING.md) |
| Licencias | [`LICENCIAS-Y-ORIGEN.md`](LICENCIAS-Y-ORIGEN.md) |
| Auditorías de Muse y órdenes de Juan | [`BUZON-MUSE.md`](BUZON-MUSE.md) |

## 11. Registro

Lo más nuevo, arriba. Una línea por cambio.

| Fecha | Qué | Producción después |
|---|---|---|
| 2/1/2027 | B81, canciones de la fiesta, en la #554, en borrador y dormida. #552 pasa a `bd47e508` con la prueba del brindis corregida. Aclarado el conteo de F54: 58 pendientes, no omitidas | Sin cambios |
| 2/1/2027 | Relevo de cuenta, por orden de Juan. F54 y dos arreglos de producto, subidos a `studio/tus-locales` (`1831a2b3`), sin PR. La cuenta anterior queda parada | Sin cambios |
| 2/1/2027 | Error de producto en el Studio de reservas, ya en `main`: «Quitar» perdía el toque a veces justo después de escribir. Corregido en la rama de F54 | Sin cambios |
| 2/1/2027 | Error de producto en pagar completo (C10, dormida): solo salían 48 horas para elegir en total. Corregido en la rama de F54 | Sin cambios |
| 2/1/2027 | Juan aprueba el aspecto de Rondas de mesa (C47, #543) y Compras y mermas (F57, #544), para fusionar con las mismas condiciones | Sin cambios |
| 2/1/2027 | F59 (#545) **cerrada en borrador**: 336 de 336 en `7534185d`. #546, cabeza nueva `b3c3db57` con sus arreglos | Sin cambios |
| 2/1/2027 | F38 (#542) **cerrada en borrador**: 327 de 327 en `3ceb15ae`. #543 y #544, al día con ella. Juan da el visto bueno a F59, F66 y F54 para fusionar, cuando se cumplan las condiciones | Sin cambios |
| 2/1/2027 | Decisión de Juan: esperar a las cuatro verdes (#542, #545, #546 y F54) antes de fusionar, aplicar SQL o encender | Sin cambios |
| 2/1/2027 | #542 (`a81f5cdf`): un rojo en la prueba de las voces, con causa y arreglo en local. #545: aclarado que lleva SQL candidato sin aplicar y llave dormida | Sin cambios |
| 2/1/2027 | #542 (`a81f5cdf`) y #545 (`681d5b55`), cabezas nuevas con sus rojos corregidos y un error de la previsión. F54, construida, sin PR | Sin cambios |
| 2/1/2027 | F66, temperaturas y limpieza, en la #546, en borrador y dormida. #545: un rojo de la prueba en Safari, con arreglo listo | Sin cambios |
| 2/1/2027 | F57 (#544) **cerrada en borrador**: 330 de 330 en `b44fda3b`. F59, cuánta gente se espera, en la #545, en borrador y dormida | Sin cambios |
| 2/1/2027 | Orden de Juan: corregir todos los errores. #535 y #541, **en verde completo** tras repetir un trabajo de cada una. #542, cabeza nueva `5862679c` con el arreglo de la portada de la noche, en marcha | Sin cambios |
| 2/1/2027 | C47 (#543) **cerrada en borrador**: 327 de 327 en `b2861259`. Sigue F57 (#544), con cabeza nueva `b44fda3b` | Sin cambios |
| 2/1/2027 | C47 (#543): identificado el rojo de `720e6bf7`. F57 (#544) queda quieta hasta cerrar o bloquear C47 | Sin cambios |
| 2/1/2027 | F57, compras y mermas, en la #544, en borrador y dormida. C47 (#543) pasa a `720e6bf7` tras arreglar dos rojos propios. Ninguna de las dos está cerrada | Sin cambios |
| 2/1/2027 | C47, rondas de mesa, en la #543, en borrador y dormida. La #542 terminó: 323 en verde y 1 en rojo, el ya apuntado | Sin cambios |
| 2/1/2027 | #542, Terraza, bloqueada en `aba14cfd` por un fallo de la portada de la noche en Safari. Sigue C47, rondas de mesa | Sin cambios |
| 2/1/2027 | #541, Recuerdo, parada en `16cad2d6`: GitHub no pudo instalar lo necesario para un trabajo de Katana. Se sigue con la #542, `9980a4c7` | Sin cambios |
| 2/1/2027 | #540, Guía de servicio, lista para auditar: 315 de 315 en verde en `3e67645c`. Borrador, dormida y con su SQL sin aplicar. Se pasa a la #541, `16cad2d6`, con un fallo del producto arreglado | Sin cambios |
| 2/1/2027 | #538, Vista desde la mesa, lista para auditar: 309 de 309 en verde en `0fe1c263`. Borrador y dormida. La #535 sigue bloqueada. Se pasa a la #540, `3e67645c` | Sin cambios |
| 2/1/2027 | #535, Extras, parada en `26a97495`: un Mac de GitHub no pudo descargar el repositorio. Se sigue con la #538, `0fe1c263`, que vuelve a probar Extras en Safari | Sin cambios |
| 1/1/2027 | Auditoría de Muse de las 22:56 CET, leída y aplicada: Sala se cierra de una en una, y queda apuntado qué autorizó cada fusión de #523 a #534. **#523 a #527 no tienen auditoría de Muse registrada.** Detalle en [BUZON-MUSE](BUZON-MUSE.md) | Sin cambios |
| 1/1/2027 | Cuatro rojos en GitHub, mirados en sus registros. Dos son el mismo fallo de F63: su nombre salía en español en el Studio en inglés; arreglado. Otro es la prueba de pagar: a última hora del día quedan menos horas de las que pedía. Y otro, la de «Ritmo de cocina» en Safari, que miraba tarde una animación. Las dos pruebas, arregladas en la #535. Un solo envío por rama, de la #535 a la #542 | Sin cambios |
| 1/1/2027 | F38, «Terraza y tiempo», en la #542, en borrador y dormida, con 11 capturas. Al repasar su código salió un fallo: la mesa de quien llevaba sentado más de 90 minutos podía proponerse como libre. Arreglado en el SQL candidato, sin aplicar, y con prueba | Sin cambios |
| 1/1/2027 | F30, «Recuerdo de la degustación», en la #541, en borrador y dormida, con 9 capturas. Al hacerlas salió un fallo: dos avisos iban pegados al borde del papel. Arreglado y con prueba | Sin cambios |
| 1/1/2027 | F36, «Guía de servicio», en la #540, en borrador y dormida, con 14 capturas. Su SQL, sin aplicar | Sin cambios |
| 1/1/2027 | F63, «Vista desde la mesa», en la #538, en borrador y dormida, con 12 capturas. Al hacerlas salió un fallo: el botón «De noche» tapaba el aviso de que la foto no llega. Arreglado y con prueba | Sin cambios |
| 1/1/2027 | **Repaso de Bodas**, pedido por Juan: B76 pasa a «casi» (36, 13, 24 y 13); 50 de 86, sin terminar; ocho piezas fuera de las 86, en 12.1; derechos sin cerrar, en 12.2; y resuelta la duda de `restaurant_event_web_screen` leyendo la base | Sin cambios |
| 1/1/2027 | #532 (`2ebcbc62`), ritmo de cocina (F39), dormido. Cabeza `6677e0e4` auditada por Muse; OK de Juan para fusionar. 271 en verde. Sin SQL ni encender: 34 migraciones y 66 encendidos, los mismos | 21:25 UTC, versión `2ebcbc62`, publicada por Vercel sin ayuda. `/api/quotes` y `/api/kitchen` responden, también antes de fusionar, en su versión de prueba. Sin errores en los últimos 10 minutos |
| 1/1/2027 | #536 (`6b8c2a9a`), la regla del cierre y el documento al día. Cabeza `139b2a1f` auditada por Muse; OK de Juan. 4 en verde. Solo documentación | 21:23 UTC, versión `6b8c2a9a`. Las dos rutas de la API responden |
| 1/1/2027 | **Regla permanente de Juan:** sin este documento al día, el trabajo no está cerrado (regla 11). Al aplicarla han salido tres datos viejos, ya corregidos: los módulos son 84 y no 81, los apagados 18 y no 15, y faltaba en la lista el SQL de F23 | Sin cambios |
| 1/1/2027 | Juan aprueba el aspecto de «Terraza y tiempo» (F38), solo el aspecto. Muse validó diez capturas. Pulidos el desplegable y los anchos en el móvil, en su rama | Sin cambios |
| 1/1/2027 | #534 (`0017bdad`), el registro de #533 y #530. Cabeza `91745025` auditada por Muse; OK de Juan. 4 en verde. Solo documentación, sin SQL ni encender | 20:28 UTC, versión `0017bdad`, publicada por Vercel sin ayuda. `/api/quotes` y `/api/kitchen` responden y no hay errores en los últimos 10 minutos |
| 1/1/2027 | #530 (`dc2b93e7`), el documento al día. Cabeza `0afe1ac4` auditada por Muse; OK de Juan. 4 en verde. Solo documentación | 20:21 UTC, versión `dc2b93e7`, publicada por Vercel sin ayuda. Las dos rutas de la API responden y no hay errores en los últimos 10 minutos |
| 1/1/2027 | #533 (`011b0bf2`), el arreglo de la API. Cabeza `aecedb53` auditada por Muse; OK de Juan. 50 en verde. Sin SQL ni encender: la lista de módulos no ha cambiado | 20:20 UTC. Vercel no la pasó sola tras la vuelta atrás. Se probó en su dirección, se promovió a mano, y las dos rutas de la API responden |
| 1/1/2027 | **Caída y vuelta atrás.** `server/cierre.mjs` y `server/llegada.mjs` pedían un archivo de una forma que el empaquetador de Vercel no ve, y `/api/quotes` y `/api/kitchen` daban 500 aunque todo estuviera dormido. Arreglo y regla nueva en #533, sin fusionar | 20:05 UTC, devuelta a `19bff772`; las dos rutas responden |
| 1/1/2027 | #531 (`7f0d1682`), mesa al llegar (F23), dormida. Cabeza `b3460c08` auditada por Muse; OK de Juan. 295 en verde. Sin SQL ni encender | Desplegada con la API caída. Retirada |
| 1/1/2027 | #529 (`7e607abf`), cerrar el turno (F24), dormido. Cabeza `f2814ea8` auditada por Muse; OK de Juan. 292 en verde. Sin SQL ni encender | 20:02 UTC, **origen de la caída**. Retirada |
| 1/1/2027 | #528 (`19bff772`), dividir la cuenta (F60), dormida. Cabeza `e00da272` auditada por Muse; OK de Juan. 273 en verde | 20:01 UTC, lista y respondiendo. Es la que sirve Producción |
| 1/1/2027 | #527 (`167cbc06`), lo que deja cada plato (F58), aprobado por Juan. 274 comprobaciones en verde. Su tabla ya estaba en la base. `costes` encendido solo en el local de prueba | 16:26 UTC, versión `167cbc06` lista, responde y sin errores en la última hora |
| 1/1/2027 | #526 (`50cb78f9`), el brindis a la vez en la tele y en los móviles (B65), aprobado por Juan. 93 comprobaciones en verde, también en un Mac. Su función ya estaba en la base. Va con la web viva, sin llave nueva | 15:08 UTC, versión `50cb78f9`: lista, responde y sin errores en la última hora. Sin probar en una tele ni en móviles de verdad |
| 1/1/2027 | #525 (`62117970`), los papeles de la fiesta con QR (B49), aprobados por Juan. 96 comprobaciones en verde, también en un Mac. De paso, los desplegables de las mesas ya miden 44 px en Safari de Mac. Sin llave nueva ni migración | 14:36 UTC, versión `62117970`: lista, responde y sin errores en la última hora. Sin imprimir ni leer el QR en papel |
| 1/1/2027 | #524 (`0dfd1732`), la tele ya no se cierra en Safari, pedido por Juan. La tablilla la pinta el procesador. 12 comprobaciones en verde, también en un Mac. Antes, 5 cierres de 15 en el Safari de pruebas; después, 0 de 39 | 13:26 UTC, versión `0dfd1732`: lista, responde y sin errores en la última hora. Sin probar en una tele de verdad |
| 1/1/2027 | #523 (`302b373e`), el plano de las mesas en la tele de la fiesta (B53), aprobado por Juan. 61 comprobaciones en verde. La función `restaurant_event_web_screen` se cambió antes en la base: solo la llama el servidor. Sin llave nueva | 13:03 UTC, versión `302b373e`: lista, responde y sin errores en la última hora. Sin probar en una tele de verdad |
| 1/1/2027 | #522 (`29bdf88d`), la respuesta de la invitación con sellos (B35), aprobada por Juan. 100 comprobaciones en verde. Va con las invitaciones, sin llave nueva | 10:27 UTC, versión `29bdf88d`: lista, responde y sin errores en la última hora. Sin probar en un móvil ni con lector de pantalla |
| 1/1/2027 | #521 (`1c3e7823`), el telón de la invitación (B34), aprobado por Juan. 100 comprobaciones en verde. Va con las invitaciones, sin llave nueva | 10:25 UTC, versión `1c3e7823`: lista, responde y sin errores en la última hora. Sin probar en un móvil físico |
| 1/1/2027 | #520 (`7e621fcf`), el álbum de la fiesta para imprimir (B22), aprobado por Juan. 60 comprobaciones en verde; una de las voces en Safari se colgó una vez y pasó al repetirla. Lleva también un arreglo: el número de pedido podía salirse en móviles pequeños. Va con la cámara, sin llave nueva | 04:47 UTC, versión `7e621fcf`: lista, responde y sin errores en la última hora. Sin probar en un móvil ni en una impresora |
| 1/1/2027 | #519 (`029f4892`), la tarjeta que avisa de que las fotos ya están (B58), aprobada por Juan. 21 comprobaciones en verde. Va con la cámara, sin llave nueva | 04:26 UTC, versión `029f4892`: lista, responde y sin errores en la última hora. Sin probar en un móvil ni mandada por un chat |
| 1/1/2027 | #518 (`c9108d97`), el álbum de la fiesta por quién hizo cada foto (B20). 31 comprobaciones en verde. Va con la cámara, sin llave nueva | 04:13 UTC, versión `c9108d97`: lista, responde y sin errores en la última hora. Sin probar en un móvil físico |
| 1/1/2027 | #517 (`e4145afe`), el fotomatón de la fiesta (B24). 19 comprobaciones en verde. Va con la cámara, sin llave nueva | 04:03 UTC, versión `e4145afe`: lista, responde y sin errores en la última hora. Sin probar en un móvil ni con impresora |
| 1/1/2027 | #516 (`729216e5`), la web viva del evento, fase 5: la fiesta de ejemplo. 68 comprobaciones en verde. Con esta, las cinco primeras fases de C49 están en `main`; la 6 son los extras, cada uno con su permiso. Sin base ni llave nueva | 03:55 UTC, versión `729216e5`: lista, responde y sin errores en la última hora |
| 1/1/2027 | #515 (`5039718a`), la web viva del evento, fase 4: de la web a la cámara y a las voces. 272 comprobaciones en verde. Dos rojos antes, arreglados: la página de cookies no declaraba el pase y un recuento de acciones se había quedado corto. Sin llave nueva | 03:40 UTC, versión `5039718a`: lista, responde y sin errores en la última hora. Sin probar en un móvil físico |
| 1/1/2027 | #514 (`1839cb51`), la web viva del evento, fase 3: la pantalla de la sala. 242 comprobaciones en verde. Sin llave nueva | 03:01 UTC, versión `1839cb51`: lista, responde y sin errores en la última hora. Sin probar en una tele de verdad |
| 1/1/2027 | #513 (`b8639def`), la web viva del evento, fase 2: elegir, probar y publicar. 277 comprobaciones en verde. `web-evento` encendida solo en Casa Prueba | 00:44 UTC, versión `b8639def`: lista, responde y sin errores en la última hora. Se aplicó ya la base de la fase 4 (`pase_de_la_web_viva`). El encendido se comprobó con el código y el valor de la variable, no con una petición a Producción |
| 31/12 | #512 (`8158d22b`), la web viva del evento, fase 1: antes, durante y después. 54 comprobaciones en verde. Solo el visor, con una fiesta de ensayo | 23:39 UTC, versión `8158d22b`: lista, responde y sin errores en las últimas seis horas. Se aplicó ya la base de las fases 2 y 3 (`web_viva_del_evento`): sus funciones son iguales a las del repositorio y no había ninguna invitación guardada |
| 31/12 | #511 (`785350f4`), el nuevo aspecto del libro, la cámara y las voces, aprobado por Juan. 47 comprobaciones en verde. Sin base ni llave nuevas | 17:38 UTC, versión `785350f4`: lista, responde y sin errores en la última hora |
| 31/12 | #510 (`694c0c95`), los mensajes de voz de la fiesta (B54 y B55). 258 comprobaciones en verde. Dos pruebas corregidas: una miraba fotos que tapaba el pie y otra no aguantaba un repintado. `voz-fiesta` encendida solo en Casa Prueba | 17:28 UTC, versión `694c0c95`: lista, responde y sin errores en la última hora. El encendido se comprobó con el código y el valor de la variable, no con una petición a Producción. Sin probar con un micrófono de verdad |
| 31/12 | #509 (`e0525a6f`), las fotos de la fiesta en la tele de la sala (B40). 50 comprobaciones en verde. Antes de entrar se corrigió un texto que se salía del cartel del QR en móviles estrechos, y ahora se prueba con letras más anchas | 15:44 UTC, versión `e0525a6f`: lista, responde y sin errores en la última hora. Sin probar en una tele de verdad |
| 31/12 | #508 (`9f2fa18c`), llevarse las fotos de la fiesta en un `.zip`, solo las aprobadas y dejando fuera las que se quieran (B21 y B59). Pantalla aprobada por Juan. 23 comprobaciones en verde | 13:30 UTC, versión `9f2fa18c`: lista, responde y sin errores en la última hora. Sin probar la descarga con el almacén real |
| 31/12 | #507 (`ab0832db`), la ficha del plato ya no da un salto al abrirse ni al cerrarse (P8). 60 comprobaciones en verde. Firefox encontró que, con movimiento reducido, el hueco de la foto tardaba un fotograma en guardarse; corregido antes de entrar | 11:59 UTC, versión `ab0832db`: lista, responde y sin errores en la última hora |
| 31/12 | #506 (`bd3adf99`), la cámara de la fiesta: un carrete por móvil, revelado a la vez y revisión de la casa (E5; B17, B18, B19, B39, B42 y B66). 276 comprobaciones en verde. Se enciende sola en el local de prueba | 11:57 UTC, versión `bd3adf99`: lista, responde y sin errores en la última hora. Sin probar con navegador en Producción |
| 31/12 | #505 (`c8fd5b05`), cada invitado encuentra su mesa: el camino, el buscador de la entrada y el cartel en dos lenguas (B44, B52 y B63). 96 comprobaciones en verde. Tres pruebas que iban más rápido que la pantalla esperan ahora a lo que se ve | 11:22 UTC, versión `c8fd5b05`: lista, responde y sin errores en la última hora |
| 31/12 | #503 (`20998ca6`), los invitados y las mesas se traen desde una hoja, un Excel o un texto (B45, B47 y B48). 97 comprobaciones en verde. Antes de entrar se corrigió un choque de nombres que apagaba «La hoja de tu local». Lleva también C49 en la cola | 10:39 UTC, versión `20998ca6`: lista, responde y sin errores en la última hora |
| 31/12 | #502 (`7632c747`), la invitación ayuda al invitado: reserva la fecha, qué ponerse, cómo llegar, textos en inglés y repaso antes de compartir (B04, B08, B36, B37 y B38). 95 comprobaciones en verde; una prueba de Safari falló una vez y pasó al repetirla, sin causa encontrada | 10:25 UTC, versión `7632c747`: lista, responde y sin errores en la última hora |
| 31/12 | #501 (`43f4173a`), las páginas del cliente repasadas con datos y con Firefox (R9 y R10). 113 comprobaciones en verde. Firefox destapó dos fallos del Studio, corregidos: el panel de fiestas se ensanchaba y las flechitas tapaban los números | 09:55 UTC, versión `43f4173a`: lista, responde y sin errores en la última hora |
| 31/12 | #499 (`20598e9e`), agotar un plato al momento, sin volver a publicar (C46). 254 comprobaciones en verde, también en un Mac. Encendido solo en el local de prueba | 09:25 UTC, versión `20598e9e`: lista, responde y sin errores en la última hora |
| 31/12 | #500 (`d9d4deab`), la nota del cliente llega a cocina al pagar online. 85 comprobaciones en verde. Sin probar con un pago real de Stripe | 08:59 UTC, versión `d9d4deab`: lista, responde y sin errores en la última hora |
| 31/12 | #498 (`21e88748`), la bolsa con pago online cobra el tamaño y los extras elegidos; también al pedir en mesa (C46). 44 comprobaciones en verde | 08:23 UTC, versión `21e88748`: lista, responde y sin errores en la última hora |
| 31/12 | #497 (`9897db2b`), V9 y V11: portada comercial y hoja del local. 247 comprobaciones en verde. La hoja, solo en el local de prueba; la portada, cerrada | Lista; un minuto después la sustituye la de la #498 |
| 31/12 | #496 (`be7163df`), C45: quién ve qué en el Studio del ordenador. 241 comprobaciones en verde. Entró dormida; su base se aplicó ese mismo día | 07:52 UTC, versión `be7163df`: lista, responde y sin errores en la última hora |
| 31/12 | #495 (`370c95e9`), C40: freno a los abusos y borrado por plazo de Acciones. 225 comprobaciones en verde. Dormida del todo: sus tablas no están aplicadas | 06:58 UTC, versión `370c95e9`: lista y sin errores en la última hora. De 156 variables se vieron 100: en Producción, la única llave es la del local de prueba |
| 31/12 | #494 (`9f1ad9f5`), C39: la barra y la cocina marcan cada una su parte. 243 comprobaciones en verde. Dormida del todo: ni siquiera en el local de prueba, porque su tabla no está aplicada | 06:32 UTC, versión `9f1ad9f5`: lista, responde y sin errores en las últimas seis horas |
| 31/12 | #493 (`7a7734a7`), C44: tu marca y los textos en inglés desde el Studio del móvil. 222 comprobaciones en verde. Encendido solo en el local de prueba, con las llaves que ya tenía | 01:16 UTC, versión `7a7734a7`: lista, responde y sin errores en la última hora |
| 31/12 | #492 (`7c9afd5d`), C48: «Recogida y entrega» en el Studio. 239 comprobaciones en verde. Con este despliegue empiezan a contar los 58 módulos del local de prueba | 00:50 UTC, versión `7c9afd5d`: lista, responde y sin errores en la última hora. Los módulos encendidos no se han comprobado aún con navegador en Producción: desde el entorno de Claude no se llega a esa dirección |
| 31/12 | Base de Producción: nueve migraciones, y `MODULES_BY_RESTAURANT` con 58 módulos solo para «Casa Prueba M01». Orden de Juan. Ver [`PRODUCCION-31-12.md`](PRODUCCION-31-12.md) | La base coincide con el ensayo en memoria y el asesor de seguridad no da errores. Los módulos actúan en el siguiente despliegue |
| 31/12 | #491 (`304a268e`), C10: hora, entrega y puntos al pagar. Dormida y con el sí de Juan. 250 comprobaciones en verde | 00:01 UTC, versión `304a268e`: lista, responde y sin errores en la última hora. Entre las 100 variables que devuelve Vercel (hay 154) no hay ningún `X_TEST` ni `MODULES_BY_RESTAURANT` en Producción |
| 30/12 | #490 (`c1afcd15`), C38: los socios del QR suman visitas y puntos. Dormida y con el sí de Juan. 235 comprobaciones en verde; una de Safari, de «La carta que reacciona», falló a la primera y pasó al repetirla con su permiso | 23:33 UTC, versión `c1afcd15`: lista, responde y sin errores en la última hora. Entre las 100 variables que devuelve Vercel (hay 153) no hay ningún `X_TEST` ni `MODULES_BY_RESTAURANT` en Producción |
| 30/12 | #489 (`8cac0dee`), Bodas, lote 2: las mesas. Dormida y con el sí de Juan. 74 comprobaciones en verde. Arregla también «Deshacer trazo» de la firma, que a veces dejaba el trazo a la vista | 22:49 UTC, versión `8cac0dee`: lista, responde y sin errores en la última hora. Entre las 100 variables que devuelve Vercel (hay 153) no hay ningún `X_TEST` ni `MODULES_BY_RESTAURANT` en Producción |
| 30/12 | #487 (`62d8f480`), Bodas, lote 1: un enlace por familia, programa y hoja de cocina. Dormida y con el sí de Juan. 85 comprobaciones en verde. Antes de encender: abogado para alergias y menores, y sus tablas | 22:32 UTC, versión `62d8f480`: lista, responde y sin errores en la última hora. Entre las 100 variables que devuelve Vercel (hay 153) no hay ningún `X_TEST` ni `MODULES_BY_RESTAURANT` en Producción |
| 30/12 | #488 (`5dbad6e9`), V4, los textos legales en borrador. Dormida y con el sí de Juan. 217 comprobaciones en verde. Faltan los nueve datos y el abogado | 22:28 UTC, versión `5dbad6e9`: lista, responde y sin errores en la última hora. Entre las 100 variables que devuelve Vercel (hay 153) no hay ningún `X_TEST` ni `MODULES_BY_RESTAURANT` en Producción |
| 30/12 | #486 (`51fc54c5`), V4, las letras servidas desde casa. **Cambia la web pública**, con el sí de Juan. 201 comprobaciones en verde; una de Celebraciones se repitió con su permiso, sin saber la causa del primer fallo. El carril de platos sigue pidiendo las suyas a Google | 21:50 UTC, versión `51fc54c5`: lista, sirve las letras y sin errores en la última hora. Entre las 100 variables que devuelve Vercel (hay 153) no hay ningún `X_TEST` ni `MODULES_BY_RESTAURANT` en Producción |
| 30/12 | #485 (`598e82df`), C43, un QR para cada plato. Dormida y con el sí de Juan. 224 comprobaciones en verde. Falta probar un cartel impreso con un móvil | 21:22 UTC, versión `598e82df`: lista, responde y sin errores en la última hora. Entre las 100 variables que devuelve Vercel (hay 153) no hay ningún `X_TEST` ni `MODULES_BY_RESTAURANT` en Producción |
| 30/12 | #484 (`19e9a8c0`), V6 y V14, volver a una versión anterior de la web. Dormida y con el sí de Juan. 230 comprobaciones en verde. Su tabla sigue sin aplicar | 20:49 UTC, versión `19e9a8c0`: lista, responde y sin errores en la última hora. Entre las 100 variables que devuelve Vercel (hay 153) no hay ningún `X_TEST` ni `MODULES_BY_RESTAURANT` en Producción |
| 30/12 | #483 (`2c5d46ef`), E2 y E3, el día del evento: quien organiza, la puerta y cocina. Dormida y con el sí de Juan. 81 comprobaciones en verde | 20:47 UTC, versión `2c5d46ef`: lista, responde y sin errores en la última hora. Entre las 100 variables que devuelve Vercel (hay 153) no hay ningún `X_TEST` ni `MODULES_BY_RESTAURANT` en Producción |
| 30/12 | #482 (`3163dc09`), la carta del premio, el muro de fotos, las dedicatorias y las próximas noches. Dormidas y con el sí de Juan. 80 flujos y 246 comprobaciones en verde | 19:03 UTC, versión `3163dc09`: lista, responde y sin errores en la última hora. Entre las 100 variables que devuelve Vercel (hay 150) no hay ningún `X_TEST` ni `MODULES_BY_RESTAURANT` en Producción |
| 30/12 | #481 (`fc48dcd2`), EX13, la portada de tu noche, y los juegos con la marca del local. Dormida y con el sí de Juan. 80 comprobaciones en verde | 17:59 UTC, versión `fc48dcd2`: lista, responde y sin errores en la última hora. Entre las 100 variables que devuelve Vercel (hay 150) no hay ningún `X_TEST` ni `MODULES_BY_RESTAURANT` en Producción |
| 30/12 | #480 (`b50a10c6`), C9, pedir desde la mesa y pagar en el móvil. Dormida y con el sí de Juan. 239 comprobaciones en verde | 17:29 UTC, versión `b50a10c6`: lista, responde y sin errores en la última hora. Entre las 100 variables que devuelve Vercel (hay 150) no hay ningún `X_TEST` ni `MODULES_BY_RESTAURANT` en Producción |
| 30/12 | #478 (`98ee6aca`), E1, un evento con un solo enlace. Dormida y con el sí de Juan. 240 comprobaciones en verde | 17:17 UTC, versión `98ee6aca`: lista, responde y sin errores en la última hora. Entre las 100 variables que devuelve Vercel (hay 150) no hay ningún `X_TEST` ni `MODULES_BY_RESTAURANT` en Producción |
| 30/12 | #473 (`79257485`), C35, juegos con tu carta. Dormida y con el sí de Juan. 234 comprobaciones en verde | 16:28 UTC, versión `79257485`: lista, responde y sin errores en la última hora. Entre las 100 variables que devuelve Vercel no hay ningún `X_TEST` ni `MODULES_BY_RESTAURANT` en Producción |
| 30/12 | #456 (`558eaeba`), C30, Acciones: las 20 fichas (AR01 a AR20). Dormida y con el sí de Juan. 226 comprobaciones en verde | 14:53 UTC, versión `558eaeba`: lista, responde y sin errores en la última hora. Entre las 100 variables que devuelve Vercel no hay ningún `X_TEST` ni `MODULES_BY_RESTAURANT` en Producción |
| 30/12 | #472 (`cec0be6e`), C33, confirmar asistencia en un enlace. Dormida y con el sí de Juan. 94 comprobaciones en verde | 12:10 UTC, versión `cec0be6e`: lista, responde y sin errores en la última hora. Entre las 100 variables que devuelve Vercel no hay ningún `X_TEST` ni `MODULES_BY_RESTAURANT` en Producción |
| 30/12 | #468 (`69577d8d`), C32, informe gratuito del local. Dormida y con el sí de Juan. 73 comprobaciones en verde | 11:48 UTC, versión `69577d8d`: lista, responde y sin errores en la última hora. Entre las 100 variables que devuelve Vercel no hay ningún `X_TEST` ni `MODULES_BY_RESTAURANT` en Producción |
| 30/12 | #462 (`bb55affd`), C31, la carta que reacciona. Dormida y con el sí de Juan. 206 comprobaciones en verde | 11:35 UTC, versión `bb55affd`: lista, responde y sin errores en la última hora. Entre las 100 variables que devuelve Vercel no hay ningún `X_TEST` ni `MODULES_BY_RESTAURANT` en Producción |
| 30/12 | #455 (`e954f924`), C25, cupones en el Studio. Dormida y con el sí de Juan. 202 comprobaciones en verde; una se repitió con su permiso, porque GitHub falló al guardar un archivo | 11:05 UTC, versión `e954f924`: responde y sin errores en la última hora. Entre las 100 variables que devuelve Vercel no hay ningún `X_TEST` ni `MODULES_BY_RESTAURANT` en Producción |
| 30/12 | #454 (`a69dcc33`), C13, traducción pendiente en el Studio. Dormida y con el sí de Juan. 202 comprobaciones en verde | 09:33 UTC, versión `a69dcc33`: lista, responde y sin errores en la última hora. Entre las 100 variables que devuelve Vercel no hay ningún `X_TEST` ni `MODULES_BY_RESTAURANT` en Producción |
| 30/12 | #452 (`770ae4f4`), C11, compartir un plato como imagen. Dormida y con el sí de Juan. 200 comprobaciones en verde | 09:25 UTC, versión `770ae4f4`: lista, responde y sin errores en la última hora. Entre las 100 variables que devuelve Vercel no hay ningún `X_TEST` ni `MODULES_BY_RESTAURANT` en Producción |
| 30/12 | #449 (`0b0e6f8d`), C7, recordatorio de reserva simulado. Dormida y con el sí de Juan. 194 comprobaciones en verde | 08:54 UTC, versión `0b0e6f8d`: lista, responde y sin errores en la última hora. Entre las 100 variables que devuelve Vercel no hay ningún `X_TEST` ni `MODULES_BY_RESTAURANT` en Producción |
| 30/12 | #453 (`db2ef24a`), C12, un TPV puede reintentar sin duplicar. Solo documentos. 4 comprobaciones en verde | 07:51 UTC, versión `db2ef24a`: lista, responde y sin errores en la última hora. Entre las 100 variables que devuelve Vercel no hay ningún `X_TEST` ni `MODULES_BY_RESTAURANT` en Producción |
| 30/12 | #451 (`6642ab8b`), C28, límite de tiempo en 113 comprobaciones y 50 fotos del Studio en el catálogo. 181 comprobaciones en verde, Safari incluido | 07:03 UTC, versión `6642ab8b`: lista, responde y sin errores en la última hora. Ningún `X_TEST` ni `MODULES_BY_RESTAURANT` entre las 100 variables más nuevas, que son las que enseña Vercel |
| 30/12 | #450 (`97afeab4`), C8, el lector de cartas servido desde casa. Dormida. 23 comprobaciones en verde, Safari incluido (las de los archivos que cambian). De paso, avisa si se corta la red; antes se quedaba pensando | 03:27 UTC, versión `97afeab4`: lista, responde y sin errores en la última hora. Ningún `X_TEST` ni `MODULES_BY_RESTAURANT` entre las 100 variables más nuevas, que son las que enseña Vercel |
| 30/12 | #448 (`a9f353a8`), C6, ruleta, rasca y gana y sorteo. Dormida y con el sí de Juan. 193 comprobaciones en verde. Antes se corrigió un desplegable que en Safari salía demasiado bajo | 02:51 UTC, versión `a9f353a8`: lista, responde y sin errores en la última hora. Entre las variables de Producción que devuelve Vercel no hay ningún `X_TEST` ni `MODULES_BY_RESTAURANT` (Vercel recorta la lista: se ven las 100 más nuevas) |
| 30/12 | #441 (`558c1de3`), Studio fase 6, las reglas de la casa con guía y prueba. Con el sí de Juan. 45 comprobaciones en verde (las de los 19 archivos que cambian). De paso, dos pruebas dejan de depender de la velocidad del equipo y de la hora | 23:08 UTC del 29/12, versión `558c1de3`: lista, responde y sin errores en la última hora. Entre las variables de Producción que devuelve Vercel no hay ningún `X_TEST` ni `MODULES_BY_RESTAURANT` (Vercel recorta la lista: se ven las 100 más nuevas de 147). |
| 29/12 | #439 (`bce656d7`), Studio fase 5, tu marca en todas partes y manual A4. Dormida y con el sí de Juan. 220 comprobaciones en verde | 22:50 UTC, versión `bce656d7`: lista, responde y sin errores en la última hora. Entre las variables de Producción que devuelve Vercel no hay ningún `X_TEST` ni `MODULES_BY_RESTAURANT` (Vercel recorta la lista: se ven las 100 más nuevas de 147). |
| 29/12 | #433 (`d62d3417`), Studio fase 4, el Studio habla claro. Dormida y con el sí de Juan. 188 comprobaciones en verde | 22:25 UTC, versión `d62d3417`: lista, responde y sin errores en la última hora. Entre las variables de Producción que devuelve Vercel no hay ningún `X_TEST` ni `MODULES_BY_RESTAURANT` (Vercel recorta la lista: se ven las 100 más nuevas de 147). |
| 29/12 | #420 (`f729c879`), todo conectado, y con ella #419, la tarjeta de sellos. Las dos dormidas y con el sí de Juan. 167 comprobaciones en verde | 16:22 UTC, versión `f729c879`: lista y responde. Entre las variables de Producción que se ven no hay ningún `X_TEST` ni `MODULES_BY_RESTAURANT`; Vercel deja fuera de la lista 43 de 143, así que no es una comprobación completa. La web no se ha recorrido |
| 29/12 | #418 (`3fda1eb9`), la tienda con su dirección (C4, dormida) y un arreglo real de «Mis fotos» en el Studio, con el sí de Juan. Antes se comprobó que no se pierde ninguna foto ni descripción | 12:35 UTC, versión `3fda1eb9`: lista. Ningún interruptor aparece entre las variables de Producción que devuelve Vercel. La web no se ha recorrido |
| 29/12 | #416 (`39d976ac`), los textos del Studio del ordenador se ven en la web (V16), con el sí de Juan; y #417 (`089cc734`), este documento | 12:04 UTC, versión `39d976ac`: lista, la portada responde y lleva el código nuevo. Ningún interruptor aparece entre las variables de Producción que devuelve Vercel. La web no se ha recorrido |
| 29/12 | #415 (`58ece50c`), la web de cada local con su nombre, dormida | 11:50 UTC, versión `58ece50c`: lista y responde. La ruta nueva contesta 405, así que V15 está dormida. La web no se ha recorrido |
| 29/12 | #414 (`695c197e`), dominio propio de un local, dormido | 11:41 UTC, versión `695c197e`: lista y responde. Ni `MODULES_BY_RESTAURANT` ni `SITE_HOSTS_ENABLED` aparecen entre las variables de Producción que devuelve Vercel. La web no se ha recorrido |
| 29/12 | #413 (`4ab4a167`), este documento; #411 (`04d2944d`), la ronda del TPV; y #412 (`41101218`), guardar las respuestas de Open Food Facts. Las tres con todas sus comprobaciones en verde | 11:28 UTC, versión `41101218`: la portada responde. `MODULES_BY_RESTAURANT` no aparece entre las variables de Producción que devuelve Vercel. La web no se ha recorrido |
| 29/12 | Se crea este documento. Junta lo pendiente de `HANDOFF-29-12`, `PROMPT-MAESTRO-28-12`, la lista de lanzamiento, la deuda y la auditoría de las 70 fichas | No cambia nada |
| 29/12 | #404 (`472e9cca`), envío de pedidos al TPV, y #410 (`1732fda2`), una prueba de la carta en Safari | 11:19 UTC: la portada responde. `MODULES_BY_RESTAURANT` no aparece entre las variables de Producción que devuelve Vercel. La web no se ha recorrido |
| 29/12 | #407, un fallo de Mis fotos en Safari | La web pública lleva el arreglo, con el sí de Juan |

Antes del 29/12: punto 3.4 de `HANDOFF-29-12.md` y punto 0 de `PROMPT-MAESTRO-28-12.md`.

## 12. Las 86 ideas de Bodas

Copiadas del plan `BODAS-86.md` (rama `docs/bodas-86`), que guarda además los permisos, las imágenes y las referencias de cada una. **Todas se juntan en C49, la web viva del evento (4.3)**: su mapa dice en qué parte de la web cae cada idea. 

**Recuento del 1/1/2027, idea a idea: 36 hechas, 13 casi, 24 con base por completar y 13 sin construir. Suman 86.**

**50 de las 86 no están hechas:** las 13 casi, las 24 con base y las 13 sin construir.

**«Hecha» no quiere decir validada de verdad ni vendible.** Quiere decir que su código está en `main` y pasa pruebas automáticas con datos inventados. No consta que ninguna de las 36 se haya usado en una boda real, y en un aparato de verdad solo consta la primera versión de la invitación, en un móvil (0.6). Para venderlas faltan, además, los derechos de 12.2 y lo de 0.7.

**B76, recolocada:** de «con base» a «casi». F60 ya reparte, redondea, compara con el tique y comparte, y las partes suman el total al céntimo. No es «hecha» porque el plan pide también que la caja resuelva una diferencia con su motivo, y recibos. Está en `main`, dormida, también en el local de prueba.

| Estado | Qué quiere decir | Ideas |
|---|---|---|
| Hecha | Está en `main` y cubre lo principal de la idea. No quiere decir probada en un aparato de verdad | B02, B04, B08, B09, B10, B11, B15, B17, B18, B19, B21, B24, B27, B28, B30, B34, B35, B36, B37, B38, B39, B40, B42, B43, B44, B45, B46, B47, B48, B49, B52, B53, B59, B63, B65, B66 |
| Casi | Está en `main` y le falta un trozo concreto, escrito en su fila | B01, B05, B06, B07, B20, B22, B29, B51, B54, B55, B58, B60, B76 |
| Base por completar | Hay una pieza parecida que se puede reutilizar. La idea **no** está hecha | B12, B13, B14, B25, B33 (en la #552), B41, B50, B61, B62, B68, B69, B70, B72, B74, B75, B77 (en la #553), B78, B79, B80, B81 (en la #554), B82, B83, B84, B85 |
| Sin construir | No se ha encontrado nada de ella en el código | B03, B16, B23, B26, B31, B32, B56, B57, B64, B67, B71, B73, B86 |

Se ha hecho leyendo y buscando en el código, no probando cada idea. «Qué hay que hacer» y «Hecha cuando» son las del plan original. Lo hecho va con los módulos de celebraciones, cámara, voz o web viva, encendidos solo en el local de prueba. La excepción es B76, apagada en todas partes.

### 12.1 Fuera de las 86

No cuentan en el recuento de arriba. Ninguna está terminada.

| Pieza | Estado | Qué hay hoy | Qué falta |
|---|---|---|---|
| Playlist (lista de canciones de la fiesta) | **Base por completar** | Cada invitado puede proponer una canción al responder (B10), y existe el tocadiscos | Juntarlas, ordenarlas, vetar y ponerlas. B81 (#554) recoge, ordena y veta las que se piden en la fiesta; falta juntar con ellas las de la confirmación. Derechos de la música |
| Karaoke | **Sin construir** | Nada en el código | Todo: letras, turnos, pantalla y derechos |
| Quiz audiovisual | **Sin construir** | Solo un cuestionario de texto en Acciones, apagado | Preguntas con foto, sonido o vídeo, en la tele y en el móvil. Distinto de B13 y B72 |
| Unión de música y premios | **Sin construir** | Por separado: el tocadiscos, y los premios del club y de Acciones | Que una canción o un acierto dé un premio. Necesita Acciones, con su SQL y la gestoría |
| El Rincón del Brindis | **Casi nada unido** | Sueltas: dedicatorias del libro, voces (B54), brindis (B65) y fotos en la tele (B40) | Juntarlo en un sitio, sorpresa sellada, mensajes de ausentes, coro, aniversario y el puesto. Juan decide qué entra (0.10) |
| Caricaturas | **Sin construir** | Nada en el código | Todo: cómo se hacen, el permiso de cada persona y qué pasa con los menores |
| Web viva, fase 6: los extras (4.3) | **Sin construir** | Las fases 1 a 5, en `main` | Pareja que edita, juegos, retos, pedir a mesa y volver. Cada uno con su ficha y su permiso |
| E4, sorteo entre asistentes (4.3) | **Sin construir, bloqueada** | El motor de Acciones, apagado | SQL de Acciones sin aplicar, gestoría y bases legales |

### 12.2 Lo que no está cerrado

- **Validación real: casi nula.** Ni una fiesta de verdad, ni tele, papel impreso, micrófono o NFC (0.6).
- **Música:** solo son nuestras las tres piezas de la casa. Para canciones de otros, en una fiesta, en la tele o en un karaoke, no consta licencia ni criterio.
- **Fotos y voces:** la licencia, los plazos de borrado y quién puede descargar siguen pendientes de Juan y el abogado (0.10).
- **Menores:** sus datos, sus fotos y su voz, pendientes de la asesoría.

### Invitación

| Idea | Estado | Qué hay que hacer | Hecha cuando |
|---|---|---|---|
| **B01** · Invitación web | **Probada, en borrador** ([#549](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/549)): cambiar la hora no pierde la respuesta. Falta avisar del cambio a quien ya contestó; va detrás de la #547. Hora, programa, preguntas y salto a responder existen (`invitacion-pagina.mjs`, `invitacion-programa.mjs`). Falta comprobar entero «cambiar la hora y volver sin perder la respuesta» | Unir hora, programa, FAQ y salto a confirmar en el enlace existente | Cambiar hora y volver sin perder RSVP |
| **B02** · Sobre y lacre | **Hecha**. En la E1 | Abrir, recordar visita y repetir sin alterar permisos | Teclado, segunda visita y movimiento reducido |
| **B03** · Llave temática | **Sin construir** | Elegir puerta y abrir por arco o botón | Gesto cortado permite continuar |
| **B04** · Reserva la fecha | **Hecha**. En `main` (#502) | Emitir ICS con ciudad y convertir el mismo vínculo en invitación | Importar fecha sin revelar calle |
| **B05** · Cuenta atrás | **Hecha, en borrador** ([#547](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/547)): ya usa la hora y la zona del lugar. Antes: «Faltan n días» y «Es hoy» en la invitación. Falta calcularla con la hora y la zona del lugar | Calcular fases con hora y zona del lugar | Medianoche local desde otra zona |
| **B06** · Programa vivo | **Casi**. En `main` (#487) | Ya ordena por entrada y destaca el actual. Falta aprobación de cambios | Rechazar solapes y avanzar reloj |
| **B07** · Cómo llegar | **Casi**. Dirección escrita, mapa y copiar (`invitacion-guia.mjs`). Falta esconder la dirección hasta tener permiso, fuera de «reserva la fecha» | Mostrar uno o dos trayectos y acceso alternativo | Sin coordenadas hay texto, sin permiso no hay dirección en JSON |
| **B08** · Vestimenta | **Hecha**. En `main` (#502) | Aplicar paleta, terreno y tarjeta descargable | Sin fotos conservar texto, impedir uso sin licencia |
| **B13** · Quiz de acceso | **Base por completar**. Hay cuestionario en Acciones (`commerce/acciones-juego.mjs`), apagado. Falta llevarlo a la puerta de la invitación | Preguntas opcionales con entrada directa | Fallar o saltar abre RSVP |
| **B14** · Plantilla Canva | **Hecha, en borrador** ([#550](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/550)): PDF con sangre, marcas de corte y guía. Sin probar en Canva ni en una imprenta. Antes: Los papeles de B49 se imprimen. Falta la plantilla para editar fuera y la guía de imprenta | Entregar plantilla duplicable y guía de imprenta | Probar copia manual y lectura del PDF |
| **B15** · Estilos | **Hecha**. Cinco estilos, seis letras y seis aperturas en el taller de la invitación (`studio-invitacion-taller.mjs`) | Previsualizar y aplicar tipografía, portada y apertura | Cambiar dos veces conserva fecha y respuestas |
| **B34** · Telón | **Hecha**. En `main` (1/1/2027, #521), aprobado por Juan. Del color de la fiesta; se abre con un toque y sin movimiento se entra directo | Variante opcional y saltable de apertura | Al fallar textura mostrar contenido |
| **B35** · RSVP con sellos | **Hecha**. En `main` (1/1/2027, #522), aprobado por Juan. Encima de «Enviar», un lacre por paso; lleva a lo que falta y no bloquea. Quien no viene, dos y ninguna pregunta más | Marcar pasos completos sin alterar confirmación | Rechazo digno y cero preguntas opcionales |
| **B36** · Invitación bilingüe | **Hecha**. En `main` (#502) | Editar traducciones por bloque y conservar idioma base | Cambiar idioma conserva datos |
| **B37** · Guía del invitado | **Hecha**. En `main` (#502) | Agrupar acceso, transporte, horarios y ayuda | Mapa caído conserva dirección autorizada |
| **B38** · Asistente | **Hecha**. En `main` (#502) | Guardar borrador por pasos y revisar antes de compartir | Fecha pasada bloquea publicación sin perder texto |
| **B60** · Invitación caja | **Casi**. La apertura en caja existe (`commerce/invitacion.mjs`). Falta unir la respuesta con el pase | Reutilizar gesto y enlazar respuesta con pase | Confirmar y declinar sin exponer alergias |
| **B61** · Entrada coleccionable | **Base por completar**. Existe «La entrada» (`entrada-cuerda.html`), sin serie, sin QR y sin pase | Emitir serie, activar y reemitir pase distinto del recuerdo | Captura anterior no permite segunda llegada |

### Respuestas, equipo y permisos

| Idea | Estado | Qué hay que hacer | Hecha cuando |
|---|---|---|---|
| **B09** · RSVP personal | **Hecha**. En `main` (#487): enlace por familia que se retira y se vuelve a emitir, sin contar dos veces | Emitir invitación revocable por unidad y permitir duda hasta cierre | Dos navegadores no duplican unidad |
| **B10** · RSVP completo | **Hecha**. En `main` (#487): personas, edades, cuidados, autobús, canción y borrador | Añadir progreso, edades, transporte, acceso y canción por persona | Reanudar parcial y comprobar resumen de cocina |
| **B11** · Panel vivo | **Hecha**. En `main` (#487, con E2): vistas separadas del dueño, de quien organiza, de la puerta y de cocina. La de planner es B31 | Separar vistas de pareja, sala y planner con actualización incremental | Sala no recibe contactos ni canciones |
| **B12** · Recordatorio | **Base por completar**. Hay lista «Faltan por contestar» (`evento-pagina.mjs`). No avisa a nadie: la plataforma no envía | Programar máximo de intentos y cancelar al contestar | Responder entre dos tandas cancela la segunda |
| **B30** · Enlace del local | **Hecha**. En `main`, con E2 (#483) | Proyectar secciones elegidas con caducidad | Rechazar escritura y revocación inmediata |
| **B31** · Panel planner | **Sin construir** | Cartera, tareas y delegación por boda | Revocar una boda conserva las otras |

### Mesas y llegada

| Idea | Estado | Qué hay que hacer | Hecha cuando |
|---|---|---|---|
| **B26** · Marcasitios luminoso | **Sin construir** | Imprimir puesto y sincronizar señal de sala | Dos navegadores y un solo registro de llegada |
| **B27** · Plano de mesas | **Hecha**. En `main` (#489) | Distribuir confirmados por arrastre o toque y deshacer | Cerrar sin duplicados ni sobreaforo |
| **B28** · Conflictos | **Hecha**. En `main` (#489): familias separadas y menores sin un adulto suyo; la alergia se marca en su silla | Avisar de familias separadas, menores y restricciones | Sala solo recibe alertas operativas |
| **B29** · Plano imprimible | **Hecha, en borrador** ([#548](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/548)): cada hoja se revisa y se reabre. Antes: En `main` (#489): cartel, hoja de montaje y cocina por mesas. Falta marcar una versión como revisada | Separar montaje, cocina y cartel con revisión | Reabrir invalida revisión y cartel excluye salud |
| **B32** · Salón 3D | **Sin construir** | Escalar sala, obstáculos, giros y salida 2D | Bloquear salidas y marcar plano sin escala |
| **B43** · Bandeja de pendientes | **Hecha**. En `main` (#489) | Derivar pendientes de confirmados menos asignados | Desasignar devuelve a bandeja |
| **B44** · Buscar mesa | **Hecha**. En `main` (#505): en la puerta, «Que cada uno busque su mesa». Pide tres letras, enseña cuatro como mucho y se borra solo. Busca por quien contestó: los acompañantes no llegan a la puerta | Consultar puesto con token o coincidencia limitada | Homónimos y exceso de intentos sin filtrar |
| **B45** · Excel de invitados | **Hecha**. En `main` (#503) | Mapear CSV/XLSX, resolver duplicados y confirmar | Cancelar no guarda filas ni contacta |
| **B46** · Asignar silla | **Hecha**. En `main` (#489) | Numerar asientos y permitir intercambio atómico | Dos personas no ocupan una silla |
| **B47** · Plano desde hoja | **Hecha**. En `main` (#503). Trae nombre, sillas y forma; el plano no guarda coordenadas ni zonas | Importar capacidad, forma, coordenadas y zonas | Mesa retirada devuelve invitados a pendientes |
| **B48** · Plano desde texto | **Hecha**. En `main` (#503) | Interpretar mesas y nombres con corrección previa | Homónimos sin fusión automática |
| **B49** · Papel y QR | **Hecha**. En `main` (1/1/2027, #525), aprobado por Juan. Cartel, tarjetón y tarjetas con versión; avisa de qué papel se ha quedado viejo. Sin llave nueva ni migración | Versionar impreso sin cambiar destino al actualizar | Mismo QR antes y durante |
| **B50** · NFC | **Base por completar**. NFC (M15) y QR existen para las mesas. Falta una tarjeta por invitado que se pueda anular | Asociar tarjeta revocable y QR alternativo | Pérdida invalida ambos y prueba física |
| **B51** · Check-in | **Casi**. En `main` con E2: la puerta marca llegadas con cola sin conexión y apunta a quien no estaba. Falta leer un código con la cámara | Marcar presentes con cola sin conexión y revisión de imprevistos | Dos escaneos y reconexión cuentan uno |
| **B52** · Cartel de entrada | **Hecha**. En `main` (#505): A4 o A3, en español, en inglés o en las dos, y qué hacer si no te encuentras | A3/A4 bilingüe y alternativa humana | Leer a distancia y tratar búsqueda fallida |
| **B53** · Plano en pantalla | **Hecha**. En `main` (1/1/2027, #523), aprobado por Juan. La tele turna el programa con el plano, de ocho en ocho, con «Parar» y «Pasar»; nunca dice quién se sienta | Rotar zonas y permitir pausa inmediata | 1920×1080 sin datos de cocina |
| **B63** · Ruta a la mesa | **Hecha**. En `main` (#505): una frase por mesa, y a cada invitado le llega solo la suya. El día de la fiesta se entera si le cambian de sitio | Guiar por hitos y actualizar traslado | Cambio en vivo y petición de ayuda |

### Fotos, voz y recuerdos

| Idea | Estado | Qué hay que hacer | Hecha cuando |
|---|---|---|---|
| **B17** · Cámara QR | **Hecha**. En `main` (31/12, `studio/camara-fiesta`): visor, la cámara del móvil o una foto ya hecha, y cola sin cobertura | Permitir captura o galería con pausa y cola local | Negar cámara, reconectar sin duplicar |
| **B18** · Carrete limitado | **Hecha**. En `main` (31/12, `studio/camara-fiesta`): descuenta al subir. El carrete es por móvil, no por persona | Reservar cupo por entrada y descontar al confirmar subida | Doble toque y segundo móvil conservan saldo |
| **B19** · Revelado diferido | **Hecha**. En `main` (31/12, `studio/camara-fiesta`): la hora la dice la base, y sin revisar no sale | Separar hora de publicación y moderación por foto | Pendientes siguen ocultas tras apertura |
| **B20** · Álbum de invitados | **Casi**. Por horas y por autor, en `main` (#518, 1/1/2027). Por mesa no: las fotos no guardan la mesa, y habría que decidir si se enseña | Capítulos por momento, mesa y autor | Retirar foto corta acceso anterior |
| **B21** · Descarga segmentada | **Hecha**. En `main` (31/12, `studio/fotos-descarga`): por horas, por autor o de una en una. El ZIP se hace en el móvil de quien revisa y no caduca porque no queda en el servidor | Preparar ZIP temporales según filtro autorizado | Auditar contenido, vencimiento y revocación |
| **B22** · Selección de álbum | **Casi**. En `main` (1/1/2027, #520), aprobado por Juan. Hasta 40 fotos, en hojas A4, para imprimir o guardar en PDF. La licencia, con el abogado | Ordenar pliegos y limitar selección | Bloquear exportación sin licencia |
| **B23** · Videopodcast | **Sin construir** | Capturar clips de 60 s por pregunta y montar capítulos | Corte de subida reanudable y micrófono denegado |
| **B24** · Fotomatón | **Hecha**. En `main` (#517, 1/1/2027). En el móvil de cada uno; el quiosco fijo va con B56 | Cuenta atrás, tira y entrega temporal | Sin papel entregar digital sin alta |
| **B39** · Cámara de 25 | **Hecha**. En `main` (31/12, `studio/camara-fiesta`): 12, 24 o 36 por móvil, y cuántos han hecho fotos | Configurar límite y medir participación agregada | Subida fallida no consume la foto 25 |
| **B40** · Galería en vivo | **Hecha**. En `main` (31/12, `studio/fotos-sala`): `camara.html` con `vista=sala`, para la tele. Lo aprobado entra solo y lo retirado se quita | Sincronizar aprobaciones y retiradas con pantalla | Reconectar y retirar en ambos clientes |
| **B42** · Desechable con revelado | **Hecha**. En `main` (31/12, `studio/camara-fiesta`): sin previsualización | Modo sin previsualización, aviso y apertura | URL directa denegada antes de hora |
| **B54** · Teléfono vintage | **Casi**. En `main`, la grabación web (31/12, `studio/voz-fiesta`): un minuto, se escucha antes de mandar y solo lo oye quien celebra. Falta el aparato | Empezar con grabación web y límite de duración | Micrófono denegado y escucha privada |
| **B55** · Libro multimedia | **Casi**. Hecha la voz (31/12, `studio/voz-fiesta`). Faltan el vídeo y el quiosco | Aceptar texto, audio o vídeo en quiosco aislado | Limpiar sesión entre autores |
| **B56** · Cabina | **Sin construir** | Gestionar ocupación, turno y salida QR accesible | Equipo caído ofrece móvil |
| **B57** · Cápsula | **Sin construir** | Sellar selección y abrir en aniversario | Reloj adelantado en cliente no abre |
| **B58** · Tarjeta de galería | **Casi**. La tarjeta, en `main` (#519, 1/1/2027). El límite de descarga por licencia, sin construir | Anunciar revelado y limitar descarga por licencia | Enlace viejo no abre álbum retirado |
| **B59** · Rollo colectivo | **Hecha**. Hecho el orden por horas (31/12, `studio/camara-fiesta`). Y la descarga de una selección (`studio/fotos-descarga`): lo retirado no entra, ni a mitad | Ordenar por hora y exportar selección | Retirada elimina foto del paquete |
| **B66** · Cámara de la noche | **Hecha**. En `main` (31/12, `studio/camara-fiesta`): sin ubicación y con retirada propia | Configurar desechable con retirada antes del revelado | Eliminar ubicación y retirar por recibo |
| **B80** · Libro automático | **Base por completar**. Existe el libro (`libro.html`). Falta que se componga solo con lo autorizado | Componer capítulos consentidos y revisar antes de entregar | Retirada ausente del archivo final |
| **B82** · Vídeo del día siguiente | **Base por completar**. Existe el motor de vídeo de los platos (`video-platos.html`). Falta montar el resumen de la fiesta | Montar 30 s verticales subtitulados con aprobación | Retirar plano antes de renderizar |

### Juegos y votos

| Idea | Estado | Qué hay que hacer | Hecha cuando |
|---|---|---|---|
| **B25** · Rasca de pareja | **Base por completar**. Hay rasca y gana del club (`commerce/juegos.mjs`). Falta la versión de la pareja | Personalizar la misma tarjeta de 70 y validar en barra | Doble canje rechazado |
| **B41** · Retos fotográficos | **Base por completar**. Hay galería con voto en Acciones (`accion-galeria.mjs`), apagada. Falta la versión por mesa | Una candidatura por mesa y voto limitado | Cierre sin candidaturas y voto repetido |
| **B64** · Elegir final | **Sin construir** | Voto editable hasta cierre y resultado sellado | Sin marcador anticipado en API |
| **B67** · Reto de mesa | **Sin construir** | Aceptar prueba, revisar y puntuar por mesa | Rechazo motivado no bloquea pedidos |
| **B68** · Pasaporte | **Base por completar**. Hay sellos del club (`commerce/sellos.mjs`). Falta sellar momentos de la fiesta | Sellar momentos acreditados y premiar una vez | Repetir QR no duplica premio |
| **B69** · Ruleta de mesa | **Base por completar**. Hay ruleta del club (`commerce/juegos.mjs`). Falta por mesa y con pausa | Controlar giros, probabilidades y pausa | Recarga no cambia resultado |
| **B70** · Rasca personalizado | **Base por completar**. El servidor ya sortea el rasca del club. Falta personalizarlo para la boda | Asignar en servidor y canjear por código único | Caducidad y doble reclamación |
| **B71** · Bingo gastronómico | **Sin construir** | Generar cartones y verificar línea y bingo | Rechazar línea falsa y repetida |
| **B72** · Quiz de pareja | **Base por completar**. Hay cuestionario en Acciones, apagado. Faltan rondas, empate y revelación | Rondas, empate y revelación tras cierre | Respuesta tardía no puntúa |
| **B73** · Votación directa | **Sin construir** | Una decisión por pase y aplicación simulada | Cierre concurrente y cero votos |

### En sala

| Idea | Estado | Qué hay que hacer | Hecha cuando |
|---|---|---|---|
| **B62** · Carta sellada | **Base por completar**. Existe la carta en pantalla. Falta abrir cada pase desde sala | Desbloquear pases desde sala, mantener seguridad alimentaria previa | Pase futuro ausente de red y DOM |
| **B65** · Brindis sincronizado | **Hecha**. En `main` (1/1/2027, #526). El dueño lo lanza desde el Studio; la tele y los móviles llegan a cero con milésimas de diferencia aunque tengan mal la hora. Sin llave nueva; con migración | Preparar sala y disparar cuenta atrás común | Medir diferencia entre dos clientes |
| **B74** · Pantalla viva | **Base por completar**. La tele de la fiesta ya turna y se para (`pantalla-evento.mjs`). Faltan urgencias y parrilla | Ordenar parrilla, urgencias, pausa y retirada | Urgencia interrumpe y retirada deja de verse |
| **B75** · Rondas | **Construida dentro de C47**, en la #543, en borrador y dormida | Agrupar líneas, portavoz y límites de barra | Dos rondas simultáneas no se mezclan |
| **B76** · Cuenta clara | **Casi**. En `main` (1/1/2027, #528, con F60), apagada en todas partes: quién tomó qué, redondeo, diferencia con el tique y reparto para compartir. Falta que la caja resuelva una diferencia con su motivo, y los recibos, que dependen del TPV | Imputar consumos, redondeo, disputa y recibos | Partes suman total al céntimo |
| **B77** · Sumiller | **Construida, en borrador** ([#553](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/553)), con verde oficial completo: un vino por plato y alternativa sin alcohol que elige el dueño. Sin SQL. Falta el enlace desde «Tu fiesta» y la invitación, cuando entren la #552 y la #547 | Maridar por pase y ofrecer alternativa sin alcohol | Agotado impide pedir |
| **B78** · Etiqueta con historia | **Base por completar**. Existe el archivo de etiquetas. Falta unir QR y relato comprobado | Vincular QR, relato comprobado y archivo | Retirar relato corregido |
| **B79** · Caja de medianoche | **Base por completar**. Hay existencias en Acciones. Falta la sorpresa con hora y caducidad | Disparar sorpresa con inventario y caducidad | Última unidad se reclama una vez |
| **B81** · Tocadiscos | **Construida, en borrador** ([#554](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/554)), sin verde oficial aún: pedir, decidir, pausa, momentos reservados y llave propia para quien pincha. No pone música. SQL `restaurant_party_songs.sql` sin aplicar | Recoger sugerencias, moderar y proteger momentos | Veto y pausa conservan turno |

### Vender y volver

| Idea | Estado | Qué hay que hacer | Hecha cuando |
|---|---|---|---|
| **B16** · Venta de invitaciones | **Sin construir** | Demo señalada y oferta vinculada al precio real | Pago simulado rechazado conserva selección |
| **B33** · Propuestas Canva | **Construida, en borrador** ([#552](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/552)), sin verde oficial aún: extras, versiones y aceptación. Aceptar no cobra ni reserva. SQL `restaurant_party_proposals.sql` sin aplicar, con marcha atrás. Sin plantilla de Canva | Versionar oferta, extras, vigencia y aceptación | Vencida no se acepta, aceptar no cobra |
| **B83** · Aniversario | **Base por completar**. «Volver» tiene aniversario en la web de muestra. Falta programarlo para una boda | Programar recuerdo y oferta como fines distintos | Sin marketing no se envía oferta |
| **B84** · Cupón con historia | **Base por completar**. Hay cupones (`studio-cupones.mjs`). Falta que sea individual y de un solo uso por visita | Emitir ventaja individual y validar visita | Doble canje y caducidad |
| **B85** · Grupo que trae grupo | **Base por completar**. Hay referidos en Acciones (`accion-referido.mjs`), apagado. Falta unirlo a una reserva | Atribuir reserva confirmada y premiar a ambas partes | Reintento no repite ventajas |
| **B86** · Paquete recuerdo | **Sin construir** | Niveles digital, impreso y premium con revisión e incidencia | Precio final, entrega y devolución simulada |

## 13. Qué está integrado

**Histórico: todo el apartado 13 es una foto del 30/12.** Se conserva para saber de dónde viene cada cosa; cómo está hoy, en el apartado 0. Hecha comparando los planes con el código de `main` y de la cola. No se ha vuelto a ejecutar cada módulo. Lo que falta de cada fila está en el apartado 4.

| Señal | Significa |
|---|---|
| ✅ | En `main` y a la vista |
| 🌙 | En `main`, dormido |
| 🔶 | A medias, o en una rama |
| ⬜ | Sin construir |

### 13.1 Piedras

**Histórico (30/12).** Desde entonces: las tablas de M06 y el resto están aplicadas; M09 tiene ya barra y cocina por separado (#494).

| Piedra | Estado | Qué falta |
|---|---|---|
| M01 Producción | ✅ un local de prueba | Cobro real y que la pruebe una persona no técnica |
| M02 Piloto | 🔶 | Local, papel A4 y cocina de verdad |
| M03 QR por mesa | 🌙 | Leerlo en una mesa. El QR de cada plato, dormido (#485) |
| M04 Alta desde la foto de la carta | 🌙 | Medirla con cartas reales |
| M05 Informe de auditoría | 🌙 | Decidir si el registro de visitas va a la base |
| M06 Club que vuelve | 🌙 | Aplicar las tablas de C38 (#490) |
| M07 Opiniones con caritas | 🌙 | Probarla en un local |
| M08 Mesa que pide ayuda | 🌙 | Elegir cómo avisa al camarero: hoy es un panel que se refresca cada 15 s |
| M09 Repetir pedido y estado | 🌙 | Permiso para guardar el historial, y estado separado de barra y cocina. Pedir desde la mesa: fusionado dormido (#480) |
| M10 Comparativa y oferta | 🔶 borrador | Precio definitivo y tabla publicada |
| M11 Captación | ⬜ | Todo. Aparcada hasta después del piloto |
| M12 Atención 24/7 | 🔶 | Respuestas hechas y dormidas. Faltan las cuentas de WhatsApp e Instagram |
| M13 Configurador | 🌙 | Probarlo en un local |
| M14 Foto a vídeo | 🌙 | Probarlo en un móvil |
| M15 NFC | 🌙 | Una etiqueta y un Android de verdad |
| M16 Legal y cookies | 🌙 en borrador (#488) | Nueve datos y abogado |
| M17 Reservas | 🌙 | Canal de avisos y texto legal |
| M18 Volver a invitar | 🌙 | Enviar de verdad, y exportar la base de clientes |
| M19 Canales de reserva | ⬜ | Todo. Pide cuentas de empresa |
| M20 Resumen semanal | 🌙 | Verlo con ventas reales |
| M21 y C09 Dominios | 🔶 | El dominio propio funciona dormido. Compra y renovación: solo en una rama cerrada |
| C01–C03 Hoja de visita | 🌙 | Precio y alcance definitivos |
| C05 Lista de espera | 🌙 | Probarla en sala |
| C06 Prepago | 🔶 | Reglas hechas, cobro simulado |
| C10–C12 Herramientas de venta | 🌙 | Cobro real y una convivencia con TPV |

**Balance:** ninguna piedra perdida. Dos sin construir (M11 y M19) y seis a medias (M02, M10, M12, M16, M21/C09 y C06).

### 13.2 Olas (plan de 70 fichas)

| Ola | Piezas | Estado |
|---|---|---|
| 0 | 01 a 04: conflictos, permisos, restauración y privacidad (#176 a #179) | Fusionada. Falta probar con dos equipos y dos personas |
| 1 y piloto | 06 (#180) y fichas 07, 10, 11, 13, 16–18 y 21–25 (#182) | Fusionada. Las 21 a 25 tienen su versión nueva en M17 y C05, salvo la llegada con asignación de mesa (23) |
| 3 | 26, 29, 32, 33 y 37 (#181, #183 a #186) | Fusionada. Falta medir cuatro semanas en un local |
| 4 | 56 TPV (#187) | Fusionada. Falta un TPV real |
| 5 | 61 a 65, «bajo demanda» | **No integrada.** La 61 está en su rama (#188, cerrada). La 64, en parte. 62, 63 y 65 no existen |

Las olas 0, 1, 3, 4 y 5 salen así en los documentos y en las PR. La ola 2 no aparece con ese nombre en ningún documento del repositorio.

### 13.3 Fases

**Histórico (30/12).** Desde entonces: la D tiene su función aplicada, y el equipo ya puede entrar en el Studio del ordenador (#496).

| Fase | Estado | Qué falta |
|---|---|---|
| A · Motores | ✅ | Dos variantes con vídeo (5.2 y 5.4), aplazadas por Juan |
| B · Consolidación | ✅ | Nada |
| C · Cuentas, proyectos y nube | ✅ base hecha | Continuidad entre dos equipos, probada con personas |
| D · Publicar y volver atrás | 🔶 | La vuelta atrás está hecha y dormida (#484). Falta su tabla y un ensayo con copia real |
| E · Buscadores e IA | 🔶 panel sin conexión | Search Console, Bing, IndexNow y citas de IA. Pide dominio |
| F · Segundo restaurante | 🔶 | MAREA existe como ejemplo, no como un segundo cliente |
| G · Rendimiento | ✅ | Repetir la medida antes de vender |
| H · Studio móvil | 🌙 | Cuenta real, iPhone y Android |

**Fases de negocio:** 1 Cierre, 🔶 · 2 Entrar en el local, 🌙 · 3 Que el cliente vuelva, 🌙 salvo franja, entrega y canje · 4 Vender, 🔶 · 5 Escaparate, 🌙.

**Fases del Studio:** de la 0 a la 6, hechas (🌙 salvo las reglas). Falta que el equipo pueda entrar en el Studio de ordenador, cada uno con lo suyo.

### 13.4 Bloques y lotes

| Grupo | Estado | Qué falta |
|---|---|---|
| Bloque 1 · Cerrar borradores | ✅ | Nada |
| Bloque 2 · Sumiller, rueda, tocadiscos y bodega | 🌙 | 30 botellas reales, Excel y carta de vinos. Música propia: pide migración |
| Bloque 3 · Cajas, pasillo, hamburguesa, bol, carta y casa abierta | 🌙 | Caja de desayuno y PDF de imprenta |
| Bloque 4 · Ideas abiertas | ⬜ | Hilo de Humo, Escaparate que Obedece y muro de reseñas |
| Bloque 5 · Fases | Ver 13.3 | |
| Bloque 6 · Salir a vender | ⬜ | Solo Juan: V1 a V13 |
| Bloque 7 · Deuda y pruebas reales | 🔶 | Repositorio privado, ramas viejas y aparatos |
| Lotes A a I de Escaparates | 🌙 | Aparatos de verdad |
| 19 portadas y Carta Viva | 🌙 | Aparatos de verdad |
| Momentos, lotes 1 a 6 | 🌙 | «Marcado a Fuego» ya puede contar visitas (#490), con las tablas de C38 aplicadas |
| Momentos, lote 7 | 🔶 1 de 3 | «Un Solo Mantel» es un ensayo con móviles simulados. Las otras dos no existen |
| SEO, bloques A, B y C | ✅ | Nada |

### 13.5 Food Studio, Acciones y experiencias

**Histórico (30/12).** Desde entonces: E5 está hecha (#506), E4 sigue sin hacer, Acciones tiene ya freno y borrado por plazo (#495), y Bodas se cuenta en el apartado 12.

| Serie | Estado | Qué falta |
|---|---|---|
| FS01–FS18 | ✅ código | Franja, entrega y canje: construidos en C10. C48, también |
| FS19 Asistente | ⬜ solo contrato | Decidir si se hace |
| AR01–AR20 Acciones | 🌙 (#456) | Conexiones reales con redes, reloj de la cola, borrado por plazo, freno a abusos, gestoría |
| EX01–EX05 y EX07 | 🌙 (#473, 30/12) | Un móvil real |
| EX06, EX08, EX11 y EX12 | 🌙 fusionadas dormidas (#482) | Encenderlas, cuando Juan diga |
| EX09 y EX10 | 🔶 guardadas sin conectar | Decisión: repiten el tocadiscos |
| EX13 y Memory Maker | 🌙 fusionada dormida (#481) | Encenderla, cuando Juan diga |
| EX14–EX36 | ⬜ | 23 piezas. Codex da el relevo y sigue Claude (4.5) |
| Table Connect | ⬜ | El motor que une los móviles de una mesa |
| LAB01–LAB05 | ⬜ | Investigación |
| E1 Un evento, un enlace | ✅ #478, fusionada dormida | Nada |
| E2 y E3 | 🔶 en `main`, dormidas | Ver 4.3 |
| E4 y E5 | ⬜ | Sorteo entre asistentes y cámara |
| Bodas, 86 ideas | 🔶 | 33 tenían base, 1 en ensayo y 52 no existían en el recuento del plan. Los lotes 1 y 2 están en `main`, dormidos (#487 y #489) |

### 13.6 Ramas sueltas

Se han comparado las 63 referencias que no están en la punta de la cola. Se buscó código que no exista ni en `main` ni en la cola.

| Rama | Qué guarda que no está dentro | Qué hacer |
|---|---|---|
| `feat/legal-cookies-calc` | Páginas legales, aviso de cookies y calculadora | Lo legal ya está rescatado en `main` (#488) |
| `feat/reservations-prepaid-pricing` | Lo mismo y una página de tarifas | Material para V7. No fusionar |
| `codex/dominios-01-02-ensayo` | Compra, renovación y margen de dominios: 32 archivos | Material para M21 |
| `claude/ficha-61-ambiente-sonoro` | Sonido ambiente completo, con pruebas | Aparcada por Juan |
| `clientes/bodas-programa` y `clientes/bodas-rsvp` | Programa del día y respuesta por familia | Ya van dentro de la #487. Juan decide si se cierran |
| `clientes/bodas-b01` y `clientes/bodas-b02` | Primera versión, ya superada | Juan decide si se cierran |
| `codex/02-sesiones-revocacion` | Una prueba de permisos con sesiones anónimas | Hecho: ya corre en `main` (C37) |
| `codex/03-consistencia-copia` | Una prueba de que restaurar un local no toca a otro | Hecho: ya corre en `main` (C37) |
| `demo/todo-junto-27-12` y `demo/inversores-23-12` | Portada de la demo | Conservar, no se fusionan |
| `docs/bodas-86`, `docs/auditoria-bodas`, `docs/experiencias-ex01-ex12`, `docs/relevo-experiencias-ex13` y `docs/acciones-redes-auditoria` | Planes y evidencias, sin código | Conservar como anexos |
| `studio/legible` | Un prototipo sin terminar | Superado por la C16 |
| `archive/referencias-video-2026-12-09` | Vídeos de referencia | Conservar |
| Las de agosto y septiembre, `diag/*` y el resto de `archive/*` | Versiones antiguas de motores | Sin nada identificado que rescatar. Se miraron por comparación, no una a una |

**No hay ningún módulo olvidado en una rama.** Lo único valioso fuera es la compra de dominios y el sonido ambiente.
