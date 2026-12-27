# Momentos · lote 2: antes y después de la cena

27/12/2026. Segundo lote de las 23 ideas de [`IDEAS-MOTION-27-12.md`](IDEAS-MOTION-27-12.md). **Dormido:** solo se enciende con `HEROES_WOW_TEST=1` y nunca en Producción. Fusionado el 27/12 en #348 (`482258f`), con la auditoría de Muse y el OK visual de Juan. La variable se borró al fusionar: para volver a enseñarlo hay que crearla en la Preview de otra rama.

Página de ensayo: `momentos-cena.html` (`noindex`, datos ficticios). Los botones no envían nada.

## Las tres piezas

**La Sobremesa al Revés** (portada). La página abre a la 0:52, con la mesa acabada y la vela consumida. Al bajar, la noche se rebobina: el postre, el segundo, el pan y el vino. Termina a las 20:30 con la mesa puesta y una tarjeta donde el cliente escribe su nombre. De ahí pasa a reservar.

**La Vela de tu Reserva** (después de reservar). Cada reserva tiene su vela, con el nombre grabado. Se consume según pasan los días y la llama llega al nombre el día de la cena. Debajo están cambiar la hora, avisar de que se llega tarde y anular. Al anular se apaga y sale humo. Si el aviso no llega al restaurante, lo dice y la vela sigue encendida.

**Te Invito.** El cliente elige plato, día, hora y frase; una servilleta tapa el plato y sale un enlace que envía él mismo. Quien lo abre levanta la servilleta con el dedo, y si acepta, la mesa pasa a ser de dos.

## Reglas que cumple

- La invitación viaja dentro del enlace, detrás de `#`: no llega a ningún servidor ni se guarda.
- Plato, precio, frase y alérgenos salen de la carta de la página, no del enlace: nadie puede colar un texto o un precio. Al invitado no se le enseña el precio.
- La invitación caduca al llegar su hora. Si está rota o el plato ya no está, lo dice.
- Aceptar una invitación no reserva: la página avisa de que falta pedir la mesa.
- Las horas salen del horario del local, en su zona horaria. No se inventan huecos libres.
- Con movimiento reducido o sin WebGL todo funciona quieto. Se maneja con teclado.

## Imágenes

14 fotografías hiperrealistas nuevas (Higgsfield, GPT Image 2), con prompt, trabajo y huella en `assets/momentos/PROVENANCE.json` y en la biblioteca de la plataforma (609 imágenes).

## Pruebas

`node tests/momentos-cena-e2e.mjs`: 17 comprobaciones por bloques (`datos`, `dormido`, `sobremesa`, `vela`, `invito`). En CI corren en `momentos.yml`. Mirado además en Safari (WebKit) a 390 y 1440.

## Lo que falta

- **No está en el Studio.** Cada local todavía no puede ponerlas en su web: es el paso siguiente si gustan, como se hizo con el lote 1.
- **La Vela necesita un enlace privado por reserva** para enseñar la reserva real y cambiarla o anularla. Hoy usa una reserva ficticia.
- **Te Invito:** quien invita no se entera solo de la respuesta; se lo dice su invitado por mensaje.
- La Sobremesa usa una mesa de demostración. Para un local real harían falta cinco fotos de su propia mesa.
- Sin probar en iPhone y Android de verdad, ni en Firefox.
