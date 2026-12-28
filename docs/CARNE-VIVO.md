# El carné vivo · Membership card

Lote F, pieza 2. 28/12/2026. Rama `escaparates/lote-f2-carne`. **Dormido** con `CARNE_TEST`; el código impide encenderlo en Producción.

## Qué es

El carné del club como un objeto: una placa de esmalte del color del local, con letras y borde de latón, sobre una mesa de madera. Se gira con el dedo, con el botón o con el teclado. En español y en inglés.

| Dónde | Qué lleva la cara | Qué lleva el reverso |
|---|---|---|
| «Mi cuenta» (`cuenta.html`), con sesión | Local, socio, puntos y diez remaches: cuánto falta para el próximo premio | 1 € = 1 punto, lo que valen los puntos y la próxima caducidad |
| Alta por QR (`q.html`), al unirse | Local, socio y código. **Sin puntos**: quien entra por QR aún no tiene saldo | El código vive en este móvil; los puntos van en «Mi cuenta» |
| «Mi cuenta» sin sesión, si hay un alta en ese móvil | El mismo carné con código. Sale cerrado: hay que tocar «Ver el carné» | Igual |

## Reglas que no se saltan

- **Girar no canjea.** El carné es una vista: no hace ninguna llamada ni guarda nada.
- **Brilla solo con premio vigente.** El reloj está puesto en la próxima caducidad: si los puntos caducan con la página abierta, el saldo baja y el brillo se apaga.
- El saldo que manda es el del servidor. El navegador solo puede restar lo caducado, nunca sumar.
- **Al cambiar de cuenta no queda nada de la anterior**: ni saldo, ni nombre, ni código, ni dibujo. Vale para cerrar sesión, borrar la cuenta, entrar con otro enlace en la misma pestaña y volver atrás. Una respuesta que llega tarde de la cuenta anterior no se pinta.
- El código del alta es del móvil, no de una cuenta. Solo se ofrece sin sesión, y se puede quitar.
- No se promete que el descuento se pueda usar al pagar en la web: ese paso no está conectado todavía.
- Los datos están escritos en la página; el dibujo es un adorno. Con lector de pantalla se oye lo mismo que se ve.

## Dónde está cada cosa

- `commerce/carne.mjs`: las cuentas (puntos vivos, premio, lo que falta, próxima caducidad). Puras.
- `server/carne.mjs`: `carne-status` en `/api/quotes`. Apagado no lee la base. Encendido da solo el nombre y el color **publicados**.
- `carne-placa.mjs`: la placa, en WebGL y sin librerías. Se para cuando nada se mueve.
- `carne.mjs`, `carne-en.mjs`: el componente y su inglés (también el de «Mi cuenta»).
- `customer-account.mjs` y `club-join-qr.mjs` lo montan. Dormido, no cargan ningún archivo nuevo.
- `carne-ensayo.html`: la página «Mi cuenta» de verdad con dos cuentas **ficticias**. `?cuenta=luis`, `?caduca=8`, `?color=1f6b4a`, `?local=Nombre`, `?lento=900`.

## Si algo falla

Sin tarjeta gráfica, o si se pierde, sale una placa plana con los mismos datos. Con «reducir movimiento», o en un equipo que no puede seguir la animación, gira de golpe. Si no llega la letra del carné, usa Georgia. En el alta, «Seguir» nunca espera al carné.

## Origen

Código e imagen propios. Los reflejos salen de `assets/momentos/sala-ancha.webp` y la mesa de `assets/momentos/mesa.webp`, que ya estaban en el repositorio. No hay código de terceros.

## Pruebas

```
node tests/carne.mjs
node --import ./tests/support/local-resources.mjs tests/carne-e2e.mjs            # MOTOR=webkit para el motor de Safari
```

6 de cuentas y servidor; 14 en Chromium y 14 en el motor de Safari. Vecinas en verde: `customer-account-ui`, `m06-alta-qr-ui`, `m06-alta-qr-pg`, `fs15-club-pg`.

## Falta

- Auditoría de Muse y OK visual de Juan.
- Probarlo en un móvil de verdad: aquí se ha visto en navegadores de escritorio con tamaño de móvil.
