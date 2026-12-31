# Home comercial · construida y dormida (28/12/2026)

Página que explica el producto a un hostelero: `home-comercial.html`. Sigue la sección «Home comercial completa» del documento madre, aprobada por Juan el 27/12. La arranca su orden del 28/12 de seguir en bucle con lo apuntado allí.

**Dormida.** PR #367, apta para Muse (28/12 08:59) y con el OK visual de Juan (09:10). Solo se enseña con `HOME_COMERCIAL_TEST=1` y nunca en Producción. No está enlazada desde ninguna página y lleva `noindex`. No es una oferta: no cobra, no da de alta y no envía nada.

## Idea

Un día en tu local. La misma mesa y el mismo reloj de pared cambian de hora con cada problema del hostelero, y cada problema llega en una comanda. Los servicios se leen como una carta, con su estado en el sitio del precio.

## Qué tiene, en orden

1. **Cabecera** con las secciones y «Pedir informe de mi carta».
2. **Primera pantalla:** promesa, «Desde 29 € al mes. Sin comisiones ni alta», dos botones y un móvil con una carta que se puede tocar.
3. **Un día, hora a hora:** seis problemas con lo que cuestan, su solución y el módulo. Los otros cuatro van en «Y al bajar la persiana».
4. **Cómo funciona:** tres pasos para el local y tres para su cliente.
5. **Escaparate:** cinco tipos de local con cinco portadas reales del producto.
6. **La carta de servicios:** ocho bloques y 43 piezas con su estado.
7. **El Studio:** tres capturas del panel con un local ficticio.
8. **Precio:** 29, 49 y 79 €. Solo el de 29 € dice que será el primero en venderse; los otros, «En preparación». Incluye una cuenta de comisiones con los números del visitante.
9. **Diez preguntas,** con respuestas que hoy son verdad.
10. **Demo** con LÚMINA, dicho que es inventado.
11. **Informe de la carta:** qué será y un repaso de seis preguntas que ya funciona en la página.
12. **Pie** con los textos legales señalados como pendientes.

## Estados

| Se lee | Quiere decir |
|---|---|
| En la demo | se ve hoy en la demo pública |
| En ensayo | está construido y apagado; aún no se ofrece |
| En desarrollo | no funciona todavía: Atención 24/7, recordatorios, reservas desde Google o Instagram, NFC y dominio propio |

La lista está en `home-comercial.js` (`servicios`). Al encender o retirar un módulo hay que cambiar ahí su estado.

## Puesta al día (31/12/2026, V9)

- **Inglés completo.** Botones ES y EN arriba, y `?lang=en`. El diccionario (`home-comercial-en.mjs`) solo se baja si alguien lo pide. No guarda nada en el aparato.
- **El Studio de hoy.** Tres capturas nuevas con la web al lado. Las tres antiguas siguen en la biblioteca, sin usar en la página.
- **Once servicios nuevos o cambiados en la carta:** marca, vídeos, bodega y sumiller, pantalla, pedir desde la mesa, fiestas, noches, recogida y reparto, tienda, cocina y barra, juegos y cupones. Todos «En ensayo».
- **Sigue cerrada.** Ponerla en la dirección pública pide el sí de Juan, el nombre y el dominio (V1).

## Decisiones tomadas al construir

- **«Desde el móvil» no se dice** del panel: el Studio móvil no se ha probado en móviles reales, y así lo pide el documento madre.
- **El informe no se puede pedir todavía.** No hay correo ni política de privacidad, así que no se piden datos. El repaso se calcula en la página.
- **La marca es provisional** y se cambia en un solo sitio: `data-marca`.
- **Los precios salen del servidor** (`private/offer-prices.mjs`), solo con la página encendida.
- **Sin medición.** Contar visitas pide antes la política de cookies (M16).

## Imágenes

Diez nuevas en `assets/biblioteca/home-comercial/`, con procedencia y en el catálogo. La mano con el móvil es hiperrealista (Higgsfield, `nano_banana_2`, 2 créditos). Las otras son capturas del producto. El comedor con reloj y la sala de noche ya estaban en la biblioteca.

## Comprobado

`node tests/home-comercial-e2e.mjs`: 19 comprobaciones en Chromium y las 11 de pantalla también en WebKit (el motor de Safari). Cubren el apagado, los precios, las frases prohibidas, los estados, el reloj, las cuentas, el teclado, los enlaces, 1440, 390 y 360 px y el movimiento reducido.

## Sin comprobar

Safari y móviles reales, Firefox, lector de pantalla y velocidad en una conexión móvil real.

## Antes de publicarla

- Nombre y dominio; textos legales y datos del titular (M16).
- IVA, permanencia y qué incluye cada plan.
- Correo y soporte en marcha; Stripe real y un local piloto.
- Servir la letra (Archivo) desde la propia web, no desde Google.
- Quitar `noindex` y revisar los estados uno a uno.
