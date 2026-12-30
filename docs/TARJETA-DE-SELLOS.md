# Tarjeta de sellos (C5)

29/12/2026. **Dormida**: necesita `SELLOS_TEST` y no se enciende en Producción. Dormida, «Mi cuenta» y el panel de clientes hacen una sola pregunta al servidor («¿está encendida?») y no descargan nada más. No crea otro libro de cuentas: usa `reward_moves`, el de los puntos del club, con el programa `sellos`.

## Qué hace

- **El cliente**, en «Mi cuenta», ve una tarjeta de cartón con sus sellos, cuántos le faltan y cuándo caduca el primero. Pulsa «Enseñar mi código» y sale un QR.
- **El local**, en el Studio (ordenador o móvil), lee ese código con la cámara, con una foto o con un lector de mostrador. Ve el nombre y la tarjeta, y pone el sello de hoy o entrega el premio, con confirmación.
- **Los socios del QR**, sin cuenta, también tienen la suya: [`SOCIOS-DEL-QR.md`](SOCIOS-DEL-QR.md) (C38).
- **Los pedidos de la web** recogidos o entregados también dan el sello de ese día.
- **Los ajustes** (número de sellos, premio en español e inglés, encender y apagar) están en el Studio del ordenador. Se ven al publicar la web.

## Las reglas

- Un sello por día, contado de 05:00 a 05:00 en la hora del local. Da igual si hay dos pedidos o una visita y un pedido.
- El premio se gana con 5 a 12 sellos. Los sellos caducan a los 365 días y se gastan primero los más viejos.
- Si el local sube el número, quien ya tenía sellos conserva el suyo hasta gastarlos.
- Un sello de un pedido solo se retira si ese pedido se devolvió entero.

## Seguridad

- El código lo firma el servidor, vale 5 minutos y solo sirve en su restaurante. No lleva el nombre ni el correo.
- El servidor comprueba el código, el permiso (`club.stamp`: dueño, encargado y atención) y los sellos. El navegador no decide nada.
- Con un mismo código no se entregan dos premios, ni con doble toque ni repitiendo la llamada.
- El navegador del cliente no guarda la tarjeta. Al cerrar sesión desaparece.

## Archivos

`commerce/sellos.mjs` (cuentas) · `server/sellos.mjs` (servidor) · `sellos.mjs` y `sellos-tarjeta.mjs` (cliente) · `studio-sellos.mjs` (local) · `studio-movil-lector.mjs` (el lector de botellas, que ahora también lee QR si se le pide) · `sellos-ensayo.html` (página de ensayo con datos inventados).

## Antes de encenderla en un local de verdad

1. Aplicar `supabase/candidates/club_borrado.sql`. **Hoy, al borrar un cliente su cuenta, sus movimientos de puntos se quedan en la base.** Este archivo los borra también. No está aplicado en ningún sitio.
2. Tener aplicadas las tablas del club (FS15) y puesta la clave `TRACKING_SECRET`.
3. Ajustes guardados y la web publicada.

## Lo que no hace, o no está probado

- Quien entró al club por QR sin crear cuenta no tiene tarjeta: hace falta «Mi cuenta».
- Un sello retirado por una devolución no se puede volver a poner ese mismo día.
- El libro guarda qué persona del local puso cada sello.
- La prueba de dos llamadas a la vez usa PGlite, que las atiende en fila. En una base real no se ha probado.
- La cámara se ha probado con una imagen de mentira, no con un móvil delante de otro.
- No hay tarjeta en Apple Wallet ni Google Wallet (J6).

## Pruebas

```bash
node --import ./tests/support/local-resources.mjs tests/sellos.mjs
```

```bash
node --import ./tests/support/local-resources.mjs tests/sellos-e2e.mjs
```

Página de ensayo: `sellos-ensayo.html`. Admite `?sellos=6`, `?meta=10`, `?color=1f6b4a`, `?local=Nombre` y `?hoy=1`.
