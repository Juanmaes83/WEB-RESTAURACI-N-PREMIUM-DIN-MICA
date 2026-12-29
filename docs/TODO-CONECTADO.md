# Todo conectado (C15)

29/12/2026. Dormido con `ACCESOS_TEST` (módulo `accesos`). Nace de una pregunta de Juan: «¿todo lo que hemos desarrollado está en Studio y es accesible y navegable?».

## Lo que se encontró, medido

- **En el Studio sí estaba todo, pero amontonado.** Pedidos, cobros, TPV, reservas, espera, QR, clientes, mensajes, fiestas, envases y equipo salían uno detrás de otro en la pestaña «Proyecto»: 15.008 px de alto.
- **En la web del local, no.** Un comensal no podía llegar a la tienda, a la reserva de verdad, a la lista de espera, a su cuenta del club, al sumiller, a pedir una fiesta ni a dejar su opinión. Solo se abrían con un QR o con la dirección escrita. Y ninguna tenía vuelta a la web.
- **«Reservar» abría un formulario de muestra**, no `reservar.html`.

## Qué hace

**La web del local** (`accesos-web.js`). Una sección «Qué quieres hacer» antes de la visita, un enlace «Servicios» en el menú, y «Reservar» va a la reserva de verdad. Si el local tiene su propia dirección de reservas, manda la suya.

**Solo sale lo que funciona.** El servidor (`server/accesos.mjs`, acción `accesos-status`) mira cada servicio: módulo encendido, local publicado, puerta abierta y contenido preparado. Lo que no está listo no se enseña al comensal. Sin nada listo no queda un hueco.

**Las seis páginas** (`accesos-volver.js`). «Volver a la web», solo si se viene de la web. Desde un QR no sale.

**El Studio** (`accesos-studio.js`). Un grupo «Tu negocio», justo detrás de «Efectos para tu web»:

- «Tu web, conectada»: qué ve el comensal, qué falta y un botón que lleva a arreglarlo. También un buscador con todo lo que hay en Food Studio y dónde está.
- Nueve secciones: Hoy, Pedidos y cobros, Reservas y espera, Mesa y sala, Clientes y club, Mensajes y opiniones, Fiestas, Envases, y Equipo y plan.
- Los bloques no se mueven ni se vuelven a crear: se filtra lo que se ve, así que nada pierde lo escrito. Un bloque nuevo que nadie haya colocado sigue saliendo en «Proyecto».

Medido después: «Proyecto» baja de 15.008 a 730 px.

## Datos

`modules.accesos = {enabled, off:[…], titulo, tituloEn}` en la configuración del local. Sin tablas nuevas. El servidor no devuelve datos del local ni de clientes: solo el servicio, si está listo y el motivo.

## Pruebas

- `tests/accesos-pg.mjs`: 8, con Postgres en memoria.
- `tests/accesos-e2e.mjs`: 3 de contrato (si alguien cambia el nombre de un bloque o de una página, falla), 9 de web, 7 de vuelta y 8 de Studio. A 320, 390, 768 y 1280 px, en español e inglés, con teclado y sin movimiento.
- El motor de Safari se prueba en GitHub, en las partes de contrato y vuelta.

## Límites

- **No está probado con una cuenta de verdad en Vercel.** En las pruebas, los bloques del negocio se simulan; en el laboratorio local salieron los reales.
- El carrito y el pago no cambian: la tienda es la misma.
- Con la carta apagada, el sumiller manda a la carta por su cuenta, y ahí no hay «Volver a la web».

## Encender

`ACCESOS_TEST=1` en la página de ensayo. En Producción, `accesos` en la lista del local dentro de `MODULES_BY_RESTAURANT`, con el sí de Juan.
