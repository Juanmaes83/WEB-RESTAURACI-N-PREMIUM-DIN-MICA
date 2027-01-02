# B29 · Las hojas de las mesas se revisan antes de imprimir

Estado: en borrador y dormida. Forma parte de las invitaciones, con su misma llave. No añade tablas, llaves ni funciones.

## Qué resuelve

Del plano de mesas salían el cartel y la hoja de montaje. Nadie sabía si el papel de la pared era el último. Ahora hay tres hojas, y cada una se da por buena aparte:

- **Cartel de la entrada.** Nombre y mesa.
- **Hoja de montaje.** Sillas, menores y tronas.
- **Hoja de cocina.** Platos en total y por mesa, y cada alergia en su silla. Quien tiene una alergia y aún no tiene mesa también sale.

## Cómo funciona

1. En «Las mesas», se abre una hoja y se mira.
2. «Dar por revisada» la marca. El papel lleva escrito «Versión 1, revisada el 2 de enero». Si no, pone «Borrador sin revisar».
3. Si cambia algo de lo que esa hoja dice, la marca deja de valer sola. Avisa en el taller y en la lista de celebraciones.
4. «Reabrir» quita la marca a mano.

- Un cambio de alergia o de plato solo afecta a la hoja de cocina. Un cambio de silla en la misma mesa, a la de montaje. Un cambio de mesa, de hora o de nombre de la fiesta, a las tres.
- El número de versión sube solo si el papel dice otra cosa.
- Si algo cambia mientras la hoja está abierta, no deja marcarla: pide abrirla otra vez.
- Se puede imprimir sin revisar. No se bloquea a nadie el día de la fiesta, pero el papel lo dice.

## Privacidad

- El cartel y el montaje se hacen con datos que no incluyen alergias ni platos. No es que se oculten: no llegan.
- Lo que se guarda es un número de versión, una fecha y una huella. No hay nombres ni alergias en ella.
- Va en `revisado`, dentro del contenido de la invitación, como los papeles con QR. El servidor no se lo manda al invitado, a quien organiza, a la puerta ni a cocina.

## Archivos y pruebas

`commerce/evento-revision.mjs` (las reglas), `studio-mesas.mjs` (el taller y las hojas) y `studio-invitaciones.mjs` (editar la invitación no borra la marca).

`tests/evento-revision-e2e.mjs`: 14 comprobaciones, con el servicio y Postgres en memoria. En español y en inglés, a 1440, 390 y 320 px, con teclado, y el papel en A4. Safari se prueba en GitHub.

## Sin probar

Una impresora de verdad, un móvil de verdad y una fiesta de verdad.

Capturas: [`docs/capturas/hojas-revisadas/`](capturas/hojas-revisadas/README.md).
