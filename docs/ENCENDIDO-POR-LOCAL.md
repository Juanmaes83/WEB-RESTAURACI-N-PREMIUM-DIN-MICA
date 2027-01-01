# Encendido por local

**Hecho el 29/12/2026.** Juan dijo «Sí, empieza» a construirlo con la lista vacía. **Desde el 31/12, con orden de Juan, la lista nombra 58 módulos para un solo local, el de prueba.** Ver [`PRODUCCION-31-12.md`](PRODUCCION-31-12.md).

## Qué cambia

Hasta hoy, ningún módulo dormido podía encenderse en Producción. El código lo impedía aunque se pusiera su variable. Así no se podía entregar ninguno.

Ahora hay una lista. Dice qué módulos tiene cada local. Es la misma idea que ya usaban los pedidos con `COMMERCE_PRODUCTION_RESTAURANTS`.

| Dónde | Cuándo está encendido un módulo |
|---|---|
| Producción | Solo si la lista nombra **ese local y ese módulo**. `X_TEST` no cuenta |
| Ensayo (Preview y pruebas) | Como siempre: `X_TEST=1` lo enciende para todos. Además, la lista lo enciende en un local concreto, para ensayar lo que hará Producción |

Sin lista, con la lista vacía o mal escrita, en Producción está todo apagado.

## Cómo se escribe

Una sola variable de Vercel, `MODULES_BY_RESTAURANT`:

```
<id del local>:caja,bol;<id de otro local>:sala
```

- Los locales se separan con `;` y los módulos con `,`.
- El nombre del módulo es su interruptor sin `_TEST`, en minúsculas y con guiones: `CAJA_TEST` es `caja`, `CARTA_POP_TEST` es `carta-pop`, `RESTAURANT_QR_TEST` es `restaurant-qr`.
- **No hay comodín.** No se puede escribir «todos los locales» ni «todos los módulos».
- Lo que no se entiende se ignora: nunca enciende de más.

Antes de ponerla en Vercel, se revisa aquí. Dice qué encendería y qué está mal escrito:

```
node scripts/encendido-revisar.mjs "<la lista>"
```

Vercel no aplica una variable nueva a lo que ya está publicado: hay que volver a desplegar. Para apagar, igual: se quita de la lista y se vuelve a desplegar.

## Los 79 que se pueden entregar y los 8 que no

Los 81 (al 1/1/2027) están en `server/encendido.mjs`, en `FLAGS`. Un interruptor nuevo se añade ahí, o la prueba falla: así ninguno se queda fuera sin querer. Estos ocho siguen cerrados en Producción aunque alguien los escriba en la lista:

| Interruptor | Por qué |
|---|---|
| `TALLER_TEST` | Se decidió «solo Preview» en [`TALLER-DE-ANIMACIONES.md`](TALLER-DE-ANIMACIONES.md) |
| `HOME_COMERCIAL_TEST` | Es la portada de Food Studio, no de un restaurante |
| `LEGAL_TEST` | Textos legales de Food Studio en borrador. Falta el abogado y los nueve datos |
| `INFORME_LOCAL_TEST` | Es un informe comercial para una visita, no un módulo de un restaurante |
| `VISITA_TEST` | Hoja comercial con precios provisionales |
| `RESERVAS_ENSAYO_TEST` | Páginas de ensayo con datos inventados |
| `SERVICIOS_TEST` | Fichas «En desarrollo» de la plataforma. Falta su texto de privacidad |
| `ATTENTION_SYNC_TEST` | Une la base con un solo local de prueba. No distingue locales |

Una prueba compara la lista con el código del servidor: si alguien añade un interruptor y no lo apunta en uno de los dos sitios, falla.

## Qué hace falta para entregar un módulo

La lista solo abre la puerta. Para un local de verdad hacen falta, por orden:

1. **Su tabla en la base de Producción**, si la necesita. La columna «Archivo SQL» de [`HANDOFF-29-12.md`](HANDOFF-29-12.md), punto 3.2, dice cuál. Se convierte en migración y se aplica **con permiso de Juan**.
2. **El local admitido en Producción**: en `COMMERCE_PRODUCTION_RESTAURANTS`. Sin eso responde 503, aunque esté en esta lista.
3. **El módulo en la lista**, con el OK de Juan.
4. Volver a desplegar y mirarlo en ese local y en otro.

`bodega-movil` necesita también `studio-movil`. El resguardo de La entrada necesita `entrada-cuerda` y `reservas-publicas`.

## Lo que esto todavía no resuelve

- **Los enlaces del móvil llevan el local.** En Producción, `studio-movil.html` y `pizarra.html` se abren con `?local=<id>`. Sin él dicen «no disponible». El enlace de la pizarra ya sale así del Studio.
- **Tres piezas siguen pidiendo una palabra de ensayo en la dirección:** la tienda (`?tienda=ensayo`), los platos para montar (`?configurador=ensayo`) y los alérgenos firmados en el Studio (`?cocina=ensayo`). Se pueden encender por local, pero antes de venderlas hay que quitarles esa palabra. El título de `configurador.html` también dice «ensayo».
- **Atención 24/7** tiene su propia puerta en Producción y no pasa por aquí.
- **Histórico:** «no se ha probado en Producción, porque no se ha encendido nada». Desde el 31/12 hay módulos encendidos en el local de prueba; recorrerlos allí con un navegador sigue pendiente.

## Cómo está hecho

- `server/encendido.mjs`: el catálogo, la lectura de la lista y `moduleOn(interruptor, local)`.
- Cada módulo conserva su `…Enabled(env, local)`. Todas las rutas, no solo las que preguntan por el estado, pasan el local.
- Las pantallas dicen cuál es su local al preguntar: antes mandaban un id nulo. En la web y en el Studio lo da `RestaurantLocal.id()`, en `class4-runtime-guard.js`. La portada de Food Studio no es ningún local, así que ahí no se enciende nada.
- El Studio móvil solo ofrece los locales que lo tienen encendido.

## Pruebas

`tests/encendido-por-local.mjs`, 20 comprobaciones, con dos locales inventados y los servidores de verdad fingiendo ser Producción:

- sin lista, todos apagados aunque esté puesto su `X_TEST`;
- cada módulo se enciende solo en su local y no arrastra a otro;
- las acciones del otro local dan 404 y no llegan a la base;
- los cerrados no se abren ni nombrándolos;
- en el navegador, dos webs iguales: una enseña la Carta Viva y la otra se queda con la suya.

## Ensayo en Preview (29/12/2026)

Con dos locales ficticios de la base de ensayo. La lista de esa Preview nombraba solo a Casa Marina, con `carta-pop`, `sala` y `caja`. Ningún `X_TEST` puesto en la rama, salvo el de las reservas de ensayo, que vale para todas las Preview.

| Se preguntó | Casa Marina (en la lista) | Casa Aurora (fuera de la lista) |
|---|---|---|
| Carta Viva, sala y caja | encendidos | apagados |
| Bol, Katana, portadas, espera, QR y reservas | apagados | apagados |
| Taller, hoja de visita, portada comercial y servicios | apagados | apagados |
| Web publicada | se ve la Carta Viva | se ve la carta de siempre |

Lo que este ensayo **no** demuestra:

- Casa Aurora no tiene elegida la Carta Viva en su Studio, así que su web se vería igual con el módulo encendido. El caso de dos webs iguales, una encendida y otra no, solo está probado en `tests/encendido-por-local.mjs`.
- La pantalla de sala no llegó a verse en Casa Marina: el módulo está encendido, pero el local no la ha elegido en su Studio. Hacen falta las dos cosas.
- No se ha probado en Producción.

**Después de fusionar (#402, `cff9bb93`):** Producción se ha consultado con un local que no existe. Los 32 estados responden 503 y ninguno dice «encendido». Eso confirma que nada se ha abierto; no prueba el encendido de un local real.
