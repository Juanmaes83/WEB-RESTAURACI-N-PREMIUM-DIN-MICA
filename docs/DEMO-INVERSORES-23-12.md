# Demo para inversores y colaboradores · guion (23/12/2026)

Pedido por Juan el 23/12 a las 10:30 («cerrar lo máximo posible hoy… para probar estos días con inversores y colaboradores»). **Solo Preview y sandbox.** Sin Producción real, sin cobros reales, sin datos reales y sin textos legales publicados. Lo que se enseña y lo que no se promete está en [`QUE-ENSENAR-Y-QUE-NO-PROMETER-23-12.md`](QUE-ENSENAR-Y-QUE-NO-PROMETER-23-12.md).

## Montaje (hecho el 23/12, mediodía)

- **Preview fija:** rama `demo/inversores-23-12` (el código de `main` `a95082a`, sin PR; GitHub Actions no corre). Alias de la rama: `restaurant-class20-review-git-716e72-…vercel.app`.
- **Interruptores encendidos solo en esa rama** (Preview): `CONFIGURADOR_TEST`, `M04_TEST`, `M07_TEST`, `M09_TEST` y `RESERVAS_ENSAYO_TEST`. **Fuera a propósito:** `VISITA_TEST` (la hoja de visita enseña un precio que no está decidido).
- **Local ficticio:** Casa Prueba (`e5a13000-2312-4000-8000-00000000ca5a`) en el sandbox, copia de la carta de LÚMINA con el pedido y la plantilla «Monta tu pasta».
- **Acceso:** la Preview está protegida por Vercel. Para cada sesión de demo, Claude pide un enlace de acceso temporal (caduca en 23 h) y se lo da a Juan en el chat; **nunca se guarda en el repo**.
- **Apagar:** borrar las 5 variables de la rama (comentario «Demo inversores 23/12… Apagar: borrar») y la rama `demo/inversores-23-12`. Hasta que Juan lo diga, se quedan para los días de demo.

## Ensayo del guion

`node tests/demo-inversores-preview.mjs "<enlace con _vercel_share>"` → **9/9** el 23/12 (capturas en `output/demo-inversores/`, fuera del repo). Solo mira: no envía opiniones, no guarda pedidos y no cobra.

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

- **Plan del restaurante y Checkout de prueba (sin probar todavía):** en el Studio en modo nube, «Contratar» con la tarjeta de prueba `4242 4242 4242 4242`. El webhook de prueba apunta a la Preview fija de facturación (`ensayo/facturacion-23-12`), no a esta.
- **«Repetir mi pedido» (M09):** pide la sesión de un cliente y un pedido de prueba en el sandbox, que hoy no existe.
