# Demo para inversores y colaboradores · guion (23/12/2026)

Pedido por Juan el 23/12 a las 10:30 («cerrar lo máximo posible hoy… para probar estos días con inversores y colaboradores»). **Es una demo honesta en Preview, no el producto en Producción** (condición de Muse, 10:56). **Solo Preview y sandbox.** Sin Producción real, sin cobros reales, sin datos reales y sin textos legales publicados. Lo que se enseña y lo que no se promete está en [`QUE-ENSENAR-Y-QUE-NO-PROMETER-23-12.md`](QUE-ENSENAR-Y-QUE-NO-PROMETER-23-12.md).

## Montaje (hecho el 23/12, mediodía)

- **Preview fija:** rama `demo/inversores-23-12` (el código de `main` `a95082a`, sin PR; GitHub Actions no corre). Alias de la rama: `restaurant-class20-review-git-716e72-…vercel.app`.
- **Todo encendido (orden de Juan, 23/12 tarde: «todo encendido y visible» para ver errores y mejoras).** La rama lleva el código de `main` `5e8bcfb` (commit `ffd69f0`, despliegue `b8vibcitl`) y **14 interruptores encendidos solo en ella**: `CONFIGURADOR_TEST`, `M04_TEST`, `M07_TEST`, `M09_TEST`, `RESERVAS_ENSAYO_TEST`, `SERVICIOS_TEST`, `VISITA_TEST` (ya con el precio aprobado 29/49/79), `WAITLIST_TEST`, `RESTAURANT_QR_TEST`, `RESERVATIONS_BOOK_TEST`, `REACTIVATION_TEST`, `WEEK_SUMMARY_TEST`, `RESTAURANT_KITCHEN_REVIEW_TEST` y `CLUB_REPEAT_TEST`. **Se queda apagado `ATTENTION_SYNC_TEST`:** no es una ficha visible, sino una entrada firmada para que otro sistema mande avisos; necesita un secreto y ese sistema.
- **Sandbox:** aplicadas las 9 candidatas que esos interruptores necesitan (QR de mesa, avisos de mesa, lista de espera, libro de reservas, revisión de cocina, club, reactivación, resumen semanal y demanda de servicios). Solo sandbox; ninguna en Producción.
- **Comprobado (23/12):** las 11 acciones de estado responden encendidas en la Preview (las de reservas y atención piden sesión de dueño) y **503 en Producción**; ensayo de la demo 9/9 y de servicios 6/6; el clic de prueba se borró del sandbox.
- **Antes, solo cinco** (`CONFIGURADOR_TEST`, `M04_TEST`, `M07_TEST`, `M09_TEST` y `RESERVAS_ENSAYO_TEST`). Entonces `VISITA_TEST` quedaba fuera porque el precio no estaba decidido; Juan lo fijó a las 11:15.
- **Local ficticio:** Casa Prueba (`e5a13000-2312-4000-8000-00000000ca5a`) en el sandbox, copia de la carta de LÚMINA con el pedido y la plantilla «Monta tu pasta».
- **Acceso:** la Preview está protegida por Vercel. **El mismo día de cada demo**, Claude pide un enlace de acceso temporal (caduca en 23 h) y se lo da a Juan en el chat; **nunca se guarda en el repo**. Un enlace de otro día no se usa.
- **Apagar:** borrar las 14 variables de la rama (comentario «Demo inversores 23/12… Apagar: borrar»), la rama `demo/inversores-23-12` y, si se quiere, las 9 candidatas del sandbox. Hasta que Juan lo diga, se quedan para los días de demo.

## Portada única para el móvil (26/12)

Pedida por Juan el 26/12: un solo enlace para recorrerlo todo en el móvil.

- **Qué es:** `demo.html`, solo en la rama `demo/inversores-23-12` (`f307180`, con `main` `8efeed9`). No va a main ni a Producción (allí responde 404). Reúne 38 destinos: Carta Viva (4 pieles), 19 portadas, web del restaurante, mesa y panel del dueño. `demo-volver.js` pone en cada página una pestaña «Demo» para volver; se añade al construir la Preview y nunca en Producción.
- **Interruptores añadidos (6, solo en esa rama):** `HEROES_WOW_TEST`, `CARTA_POP_TEST`, `RESERVAS_PUBLICAS_TEST`, `CLUB_ALTA_QR_TEST`, `EQUIPO_TEST` y `ATENCION_RESPUESTAS_TEST`. En total, 20. Sigue apagado `ATTENTION_SYNC_TEST`.
- **Sandbox:** aplicadas `restaurant_reservations_public.sql` y `club_qr_join.sql`; el cuerpo de las ocho funciones es idéntico al del repo. Casa Prueba tiene reservas y lista de espera abiertas y un QR «Mesa 4».
- **Comprobado a 390 px:** los 38 destinos abren sin errores ni desbordes y con vuelta a la portada; las 19 portadas abren en su sitio; reserva, alta al club, llamada al camarero, lista de espera, «Monta tu plato», ficha de la carta y galería del Studio responden. Ensayo del guion 9/9 y humo de Producción 15/15. Los cuatro registros de prueba se borraron del sandbox.
- **Sin comprobar:** móviles reales y Safari. Los paneles que piden sesión de dueño (club, equipo, resumen semanal, atención) no se enseñan desde la portada.
- **Al enseñarla:** los formularios guardan en el sandbox lo que se escriba; pedir siempre datos inventados. «Informe de mejoras y precios» es una hoja interna.
- **Apagar:** además de lo anterior, borrar esas 6 variables (comentario «Demo 26/12…») y, si se quiere, las 2 candidatas.

## Ensayo del guion

`node tests/demo-inversores-preview.mjs "<enlace con _vercel_share>"` → **9/9** el 23/12, contra el despliegue `iobhjg56d` de la rama. Solo mira: no envía opiniones, no guarda pedidos y no cobra.

**Registro del ensayo** (23/12; `output/demo-inversores/registro.json` y capturas, fuera del repo porque el repositorio es público):

| Paso | Qué se comprobó | Captura |
|---|---|---|
| 0 | Los cinco interruptores responden encendidos solo en esta Preview | — |
| 1 | Web pública de Casa Prueba con la carta del sandbox | `1-carta-390.png` |
| 2 | «Monta tu plato» (M13) con la plantilla de Casa Prueba | `2-monta-tu-plato-390.png` |
| 3 | Opinión con caritas (M07), Google igual para todos, sin enviar | `3-opinion-caritas-390.png` |
| 4 | Reservas de ensayo (M17) | `4-reservas-390.png` |
| 5 | Prepago de ensayo (M17) | `5-prepago-390.png` |
| 6 | Studio de demostración: alta desde la carta (M04) y «Platos para montar» (M13), a 1280 y 390 px | `6-studio-pedido-1280.png`, `6-studio-pedido-390.png` |
| 7 | Producción sigue dormida (503) | — |

Antes de cada demo se repite el ensayo con el enlace del día; si algo falla, ese paso no se enseña.

## Guion (15 minutos, en el móvil y luego en el portátil)

1. **El problema (1 min).** Un restaurante tiene la carta en PDF, el QR impreso, Google y WhatsApp, y cada cambio es un trabajo. Aquí todo sale de un solo sitio.
2. **La web pública del local (2 min).** Abrir `/?restaurantSite=<Casa Prueba>` en el móvil: carta con alérgenos, «The Orbital Menu», reservar y visita. Decir: «es un local ficticio con el diseño de LÚMINA».
3. **«Monta tu plato» (2 min).** `configurador.html?configurador=ensayo&restaurantSite=<Casa Prueba>`: elegir pasta, salsa y extras; el precio y los alérgenos se recalculan; «Pesto de la casa» avisa «pendiente de confirmar por el local». Decir: «es un pedido de prueba: no se cobra».
4. **Opinión tras la visita (1 min).** `opinion.html?r=<Casa Prueba>&n=Casa%20Prueba`: las caritas solo van en el mensaje privado y el botón de Google sale igual para todos. Decir: «no filtramos reseñas; la política de Google lo prohíbe». **No pulsar «Enviar»**.
5. **Reservas (1 min).** `reservas.html?reservas=ensayo` y `prepago.html?reservas=ensayo`: páginas de ensayo de la reserva y del prepago. Decir: «la reserva pública aún no está construida (M19)».
6. **El Studio del dueño (5 min, en el portátil).** Abrir la portada → «Studio» → **Pedido**:
   - **alta desde la carta (M04):** pegar o fotografiar una carta; sale un borrador que el dueño revisa plato a plato, y los platos entran ocultos;
   - **«Platos para montar» (M13):** el dueño edita la plantilla sin código.
   Decir: «este Studio de demostración guarda en el navegador; con cuenta, guarda en la nube».
7. **Lo que no se ve pero existe (2 min).** Facturación del SaaS probada en Stripe **de prueba** (alta, renovación, impago, devolución y baja), permisos por perfil, y todo lo nuevo apagado en Producción hasta que se active por local.
8. **Cierre (1 min).** Siguiente paso: un piloto en un local real. Ver «qué no prometer».

## Opcional, con Juan con la sesión iniciada

- **Checkout de Stripe: no se enseña** (Muse, 10:56). No está ensayado en esta Preview: el webhook de prueba apunta a la Preview fija de facturación (`ensayo/facturacion-23-12`), no a esta, y el catálogo de prueba todavía lleva unos precios (49/99/199 €) que no son los aprobados. Se cuenta, no se enseña, que la facturación se probó en Stripe de prueba.
- **«Repetir mi pedido» (M09):** pide la sesión de un cliente y un pedido de prueba en el sandbox, que hoy no existe.
