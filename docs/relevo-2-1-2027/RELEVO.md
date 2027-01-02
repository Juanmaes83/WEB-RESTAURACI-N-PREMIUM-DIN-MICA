# Relevo del 2/1/2027, 11:04 UTC

> **Retomado el 2/1/2027, 11:27 UTC, por la cuenta nueva.** Lo de abajo es la foto de las 11:04 UTC, salvo «Qué queda solo en local». El estado al día está en [`DOCUMENTO-UNICO.md`](../DOCUMENTO-UNICO.md), apartado 0, y al final de [`BUZON-MUSE.md`](../BUZON-MUSE.md).

La cuenta anterior está **parada**. Esto basta para seguir sin su historial. Lee también [`DOCUMENTO-UNICO.md`](../DOCUMENTO-UNICO.md), el final de [`BUZON-MUSE.md`](../BUZON-MUSE.md) y el final del documento madre, que Juan te pasa aparte.

## Límites

- **No fusionar, no aplicar SQL, no encender nada.** Son tres permisos distintos, todos de Juan.
- Para fusionar la pila hacen falta las tres cosas: verde oficial completo de todas, auditoría de Muse de la pila y el orden, y **confirmación de Juan**. Juan ya dio el visto bueno al aspecto y a fusionar #543, #544, #545, #546 y F54, con esas condiciones.
- Nada de Producción, datos, cobros o envíos reales, Stripe live, dominio, legal ni piloto.
- M08 y las condiciones de MET Norway: sin decidir por Juan.

## Estado exacto

`main` es `2ebcbc62`. Hay 46 PR abiertas, todas en borrador. Recuentos de GitHub Actions a las 11:04 UTC; no incluyen el comentario de Vercel, así que la lista de la web enseña uno más.

| PR | Rama | Cabeza | Pasados | Fallidos | Pendientes | Omitidos | Interruptor | SQL candidato, sin aplicar | Capturas |
|---|---|---|---|---|---|---|---|---|---|
| [#542](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/542) Terraza (F38) | `studio/terraza-tiempo` | `3ceb15ae` | 327 | 0 | 0 | 0 | `TERRAZA_TEST` | `restaurant_terrace.sql` | 11, sin cambio visual |
| [#543](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/543) Rondas (C47) | `mesa/rondas` | `0c68f126` | 294 | 1 | 35 | 0 | `RONDAS_MESA_TEST` | `restaurant_table_rounds.sql` | 16, sin cambio visual |
| [#544](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/544) Compras (F57) | `negocio/compras-mermas` | `7804b839` | 266 | 1 | 66 | 0 | `COMPRAS_TEST` | `restaurant_stock_log.sql` | 11, sin cambio visual |
| [#545](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/545) Previsión (F59) | `negocio/prevision` | `7534185d` | 336 | 0 | 0 | 0 | `PREVISION_TEST` | `restaurant_forecast.sql` | 9, sin cambio visual |
| [#546](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/546) Temperaturas (F66) | `studio/temperaturas-limpieza` | `b3c3db57` | 159 | 0 | 180 | 0 | `HIGIENE_TEST` | `restaurant_hygiene.sql` | 11, sin cambio visual |
| Sin PR · Tus locales (F54) | `studio/tus-locales` | `1831a2b3` | — | — | — | — | `LOCALES_TEST` | `restaurant_venues.sql` | 9, sin cambio visual |

- #542 y #545: **cerradas en borrador, en verde completo**. No se tocan sin motivo.
- #535 (`26a97495`), #538 (`0fe1c263`), #540 (`3e67645c`) y #541 (`16cad2d6`): en verde, debajo en la pila.
- **Nada aplicado y nada encendido.** Ninguno de esos SQL está en Supabase.
- «Sin cambio visual»: desde sus capturas no cambia lo que se ve. Detalle y commits en el buzón. En F54, desde las 9 capturas (`883f88c7`) solo cambian `commerce/locations.mjs` y `class41-reservations-studio.js`, que no salen en ellas.

## La pila

#535 → #538 → #540 → #541 → #542 → #543 → #544 → #545 → #546 → F54.

Comprobado hoy en remoto, de la #542 a F54: cada rama contiene la cabeza exacta de la anterior. **No hay dos versiones de Terraza.**

## Los rojos, con su causa

**1. Pagar completo, en la [#543](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/53285190032/job/165016827544) y la [#544](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/53285192165/job/165016835281). Error de producto, ya en `main`, dormido.**

- El servidor enseñaba como mucho 48 horas libres en total. Entre las 11:40 y las 12:40 de España quedan pocas para el último día y la prueba no encuentra la cuarta. Con franjas cortas, un cliente no podía pedir para la cena.
- Arreglado en F54, commit `d5ef1dc0`: `commerce/locations.mjs` y prueba nueva en `tests/pago-completo-pg.mjs`.
- **Falta repetir una vez cada trabajo.** Hay que esperar a las 11:45 UTC y a que termine su ejecución (53285190032 y 53285192165). La cuenta anterior lo tenía programado y lo ha cancelado al parar.

**2. class41, en la [#544](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/53285193988/job/165025501520). Error de producto, ya en `main`.**

- En el Studio de reservas, al escribir y pulsar «Quitar», el panel se repintaba bajo el dedo y el toque se perdía.
- Arreglado en F54, commit `1831a2b3`: `class41-reservations-studio.js` y dos pruebas nuevas. 17 de 17 en local, en Chromium.
- **Ya repetido una vez**, a las 10:59 UTC. Estaba en cola.

**Los dos arreglos están solo en F54. No están en #543, #544, #545 ni #546**, ni se han probado allí. Si repetir no basta, hay que subirlos a la #543 y poner al día todo lo de encima: se pierde el verde de la #545. La #546 también puede caer en cualquiera de los dos.

## Siguiente paso, en orden

1. Registra en la #539 que retomas el relevo de las 11:58 CET.
2. Mira #543, #544 y #546. Repite una vez los dos trabajos de pagar completo, pasadas las 11:45 UTC.
3. Cierra las tres con verde completo en su cabeza exacta.
4. Abre la PR de F54 **en borrador**, desde `studio/tus-locales`. Texto listo: [`PR-F54.md`](PR-F54.md). Ciérrala en verde.
5. Pide la auditoría de Muse. Después, confirmación de Juan. No fusiones por tu cuenta.
6. Mientras corren las baterías, Bodas: una pieza cada vez, en su rama desde `main`, sin tocar la pila ni el documento único.

En cada cierre: documento único y buzón, en el mismo momento.

## Flecos de aspecto de las 11:53 CET, sin empezar

Son de #543 y #544. **No se han mirado ni corregido**; no se sabe aún cuáles son del producto y cuáles de los datos de ensayo.

- Precio que sale como «18.00».
- «Mesa 4» en la pantalla en inglés.
- Vista a 1280 px estrecha o con texto cortado.
- La capa que tapa la pantalla (overlay).
- Comprobar Compras con el dedo.
- Falta captura en español a 320 px, y en iPhone. Aquí no hay iPhone ni Safari.

## Otras cosas abiertas

- **Posible mismo error de «Quitar» en otros paneles del Studio**: muro de la carta, lupa y «descubrir» repintan igual. Sin comprobar.
- F54 no ha pasado la batería oficial, ni Firefox ni Safari, ni cuenta real ni móvil real.
- F66 la tiene que validar un técnico antes de encenderla.
- Decisiones de Juan: fusionar #537 y #539, M08, MET Norway, y si se borra la rama sobrante `f57-compras`.

## Qué queda solo en local

**Nada imprescindible.** Comprobado de nuevo por la cuenta nueva a las 11:46 UTC.

- Subido: Bodas B05 en `bodas/b05-cuenta-atras` (`d84c4f8b`, [#547](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/547)) y las notas y guiones sueltos en `respaldo/sesion-2-1-2027` (`05b72d35`).
- De la cuenta anterior queda `local/bodas` (`57d00494`): una mezcla automática de dos ramas ya subidas. No hace falta. Se rehace uniendo `06e70736` y `d7da9007`.

No se suben:

- **Fotogramas viejos de la caja de hamburguesa** (91 archivos del 28/12 y su ficha de procedencia). Son el borrador de los que están en `main`, hechos de nuevo esa misma noche. Sobran.
- **`hamburguesa.blend`**, 1,1 GB. Pasa del límite de GitHub, 100 MB por archivo. Se rehace con `tools/hamburguesa.blender.py`, que está en `main`.
- **Copias del documento madre**, del plan del Studio y una página de ensayo. El repositorio es público y el original del documento está en Google Docs. Las otras llevan capturas incrustadas.
- **Un guion de vistas previas y dos de fusiones y accesos**: nombran enlaces privados o un correo.
- **Capturas y vídeos de pruebas, librerías, textos legales y repositorios de otros.** Se vuelven a generar o a descargar. Los resultados de las pruebas oficiales están en GitHub Actions.
- **`6e301136`**, una línea vieja del handoff del 30/12 con una cabeza ya superada. Sobra.
- **Borradores de textos de PR y copias viejas de archivos del producto.** El texto final está en cada PR y el código, en `main`.

## Guiones

Necesitan `gh` con acceso y una carpeta de trabajo en la variable `S`. La copia del repo se espera en `/home/user/c48`.

| Guion | Para qué |
|---|---|
| `checks.sh 543 544` | Estado de la batería de cada PR |
| `vig.sh 546` | Espera hasta el primer rojo nuevo o el final |
| `cap-base.mjs` | Hace las capturas. Se copia a `tests/` y se lanza con `PIEZA` y `LISTA`, sin `local-resources` para que salgan las letras de verdad |
| `lcap.mjs`, `hcap.mjs` | Las listas de capturas de F54 y de F66 |
| `pub.sh` | Sube capturas con su índice. Llama a un `c.sh` propio que hace el commit con la firma de cada cuenta |
| `como-safari.mjs`, `saf.sh` | Imita en Chromium que Safari no da el foco al pulsar. Se copia a `tests/zz-safari.mjs`. No sustituye a Safari |
| `empaquetado-vercel.mjs` | Comprueba que Vercel se lleva todos los archivos. Necesita `@vercel/nft` fuera del repo |

Las pruebas se lanzan así: `node --import ./tests/support/local-resources.mjs tests/<prueba>.mjs`. Antes de subir: `node tests/reglas.mjs`. `tests/phase-1c-consolidation-gate.mjs` no se lanza en local.
