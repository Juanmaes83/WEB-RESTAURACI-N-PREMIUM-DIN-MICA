# La pantalla del local y Mientras esperas · lote E (28/12/2026)

Dos piezas para dentro del local. **Dormidas:** solo despiertan con `SALA_TEST=1` en la Preview de su rama. El código impide encenderlas en Producción. Español e inglés.

| Pieza | Página | En el Studio |
|---|---|---|
| **La pantalla del local** / In-store display | `pantalla.html?r=<local>` | Proyecto › «La pantalla del local» |
| **Mientras esperas** / While you wait | Dentro de `espera.html` y `mesa.html` | Proyecto › «Juegos para quien espera» |

Ensayo con datos ficticios: `pantalla.html` sin parámetros y `mientras-esperas.html`, que lleva un botón para que llegue el turno.

## La pantalla del local
Para la tele, en horizontal o de pie. Van pasando el plato con su precio, la pizarra de hoy y el letrero encendido con el nombre de la casa. El QR a la carta está siempre, salvo con el letrero.

- **Solo lo publicado:** platos a la venta y con foto. Ni borradores, ni agotados, ni datos de clientes.
- **La pizarra se retira a su hora** aunque la tele no tenga red y aunque le cambien el reloj. El servidor manda la hora exacta en que acaba el día del local.
- **Sin red** sigue con lo último que recibió. La carta se cree 24 horas como mucho. Después queda solo la marca.
- Si no hay nada vigente, solo la marca.
- Se actualiza cada minuto. Una foto que no llega se salta.
- La tele no se apaga sola si el navegador lo permite, y la imagen se mueve unos píxeles para no marcarla.

**La pizarra es la de «Pizarra en vivo»** (tabla candidata `restaurant_board.sql`, sin aplicar en Producción). Sin esa tabla, la pantalla funciona solo con la carta. No se traduce: la escribe el dueño.

## La pantalla de una celebración (C49, fase 3, 31/12)
`pantalla.html?r=<local>&i=<invitación>`. Es para la tele de **esa** fiesta. La pantalla del local de arriba rota todas las del día y las quita a medianoche; esta no: enseña una sola, la del enlace, y aguanta hasta que acaba, aunque sea de madrugada.

- **Tres momentos, solos:** la bienvenida con lo primero del programa; lo que pasa ahora y a qué hora va lo siguiente; y las gracias, durante tres horas. Después se apaga.
- **Solo si el dueño quiere:** la web viva publicada y la casilla «Enseñarlo ese día». Al retirarla o quitarla, se apaga y borra lo que había. Su dirección está en el Studio, dentro de «La web viva».
- **Lo que no sale nunca:** invitados, alergias, teléfonos, notas ni enlaces de familia.
- **El plano de las mesas (B53, 1/1/2027).** Se turna con el programa: el nombre de cada mesa, su forma y sus sillas, de ocho en ocho. Quién se sienta en cada una lo ve cada invitado en su móvil, con el QR. Sale solo si el dueño marcó «Que cada invitado vea su mesa en su enlace», la web lleva «Mi mesa» y no es solo para familias. «Parar» (o la barra espaciadora) la deja quieta al momento; «Pasar» (o la flecha derecha) va a lo siguiente. **La colocación es orientativa:** el plano del Studio no guarda dónde está cada mesa en la sala, y la tele lo dice. Si una mesa se llama como una persona, ese nombre sale: lo escribe el dueño.
- **El brindis a la vez (B65, 1/1/2027).** El dueño pulsa «En 2 minutos» (o 3, o 5) en el Studio, dentro de «La web viva». La tele se llena con una copa que se va llenando y, al llegar a cero, «¡Salud!». Doce segundos después vuelve sola a lo suyo. Los móviles que tengan la web abierta llevan una franja con la cuenta y, los últimos veinte segundos, la copa a pantalla completa; se puede cerrar, y a quien está escribiendo no se le tapa nada. Quien dijo que no venía no lo ve. **Nadie recibe un aviso:** si el móvil está guardado, no suena.
  - **Por qué llegan a la vez:** la hora la pone la base y se guarda una sola. Cada pantalla pregunta cinco veces qué hora es en el servidor (acción `hora`, sin tocar la base), se queda con la respuesta más rápida y corrige su reloj. Da igual que el móvil tenga mal la hora.
  - **Medido en las pruebas:** una tele, un móvil con el reloj siete minutos adelantado y otro con 0,7 segundos de retraso de red llegaron a cero con 2 a 5 milésimas de diferencia. Es en un mismo ordenador: entre aparatos de verdad, el margen es la mitad de lo que tarde la respuesta más rápida, y la propia tele puede añadir retraso de imagen.
  - **Cancelar** tarda hasta 10 segundos en la tele y 20 en los móviles, que es cada cuánto preguntan mientras hay brindis. Por eso el mínimo son dos minutos: los móviles preguntan cada minuto cuando no lo hay. Uno a la vez, y solo mientras dura la fiesta.
  - **Archivos:** `commerce/brindis.mjs` (reglas), `brindis.mjs` y `brindis.css` (lo que se ve), `supabase/candidates/restaurant_event_toast.sql` (base). Fotos propias hechas con `tools/material-brindis.py`: `bebidas-champagne/flauta-vacia.webp`, `celebraciones/brindis-ancho.webp` y `celebraciones/brindis-alto.webp`. Sin llave nueva: va con la web viva. **Ensayo:** `&brindis=24` en la pantalla o en la invitación. **Pruebas:** `tests/brindis-e2e.mjs` (7). Sin probar con una tele y móviles de verdad.
- **Si la web es solo para las familias:** ni programa ni QR, porque el enlace general no les sirve. Se enciende tres horas antes. Sin red, a los diez minutos se apaga.
- **Llaves:** `SALA_TEST`, `CELEBRACIONES_TEST` y `WEB_EVENTO_TEST`, las tres. Base: la función `restaurant_event_web_screen`, dentro de `restaurant_event_web.sql`.
- **Archivos:** `commerce/pantalla-evento.mjs` (reglas), `pantalla-evento.mjs` (página), `pantalla-mesas.mjs` (el plano), acción `salaEvento` en `server/sala.mjs`.
- **Ensayo:** `pantalla.html?ver=fiesta&momento=antes|llegada|fiesta|madrugada|gracias`, con `&mesas` (o `&mesas=3`), `&familias`, `&sin-programa` o `&idioma=en`.
- **Pruebas:** `tests/pantalla-evento.mjs` (9) y `tests/pantalla-evento-e2e.mjs` (13), en Chromium, Firefox y el motor de Safari. **Sin probar en una tele de verdad.**

## Mientras esperas
Cuatro juegos cortos con las fotos de la carta. Hacen falta al menos 4 platos con foto.

| Juego | Qué es |
|---|---|
| **El puzle** | Un plato en 9 o 16 piezas. Se arrastra, se toca o se juega con el teclado |
| **La tapa escondida** | Tres campanas de plata. Los cambios también se dicen con palabras |
| **Piensa un plato** | Truco de cartas. Es matemática, no trampa. Con 15 platos pregunta tres veces y con 9, dos |
| **La tabla que gira** | Ocho platos en una tabla de roble. El tenedor señala una idea para pedir |

- **El turno manda.** Si la mesa está lista, o el camarero viene de camino, el juego se cierra solo, se anuncia y el foco va al aviso.
- El puesto en la cola está siempre arriba mientras se juega.
- Se sale con un toque o con Escape.
- **No dan premios ni cambian el orden de la cola.** No mandan nada al servidor ni guardan nada.
- Con los juegos encendidos, la lista de espera y la mesa pasan a tener inglés. Apagados, quedan como estaban.

## Archivos
| Qué | Dónde |
|---|---|
| Reglas (qué se enseña y hasta cuándo) | `commerce/sala.mjs` |
| Servidor | `server/sala.mjs`, acciones `sala-status` y `salaCarta` |
| Pantalla | `pantalla.html`, `pantalla-local.mjs`, `tablilla.mjs`, `letrero.mjs` |
| Juegos | `mientras-esperas.mjs`, `juego-*.mjs`, `sala-enlace.mjs` (los une a la espera y a la mesa) |
| Estilos, inglés y ensayo | `sala.css`, `sala-en.mjs`, `sala-demo.mjs`, `espera-ensayo.html` |
| Studio | `studio-sala.mjs`, guarda `modules.sala` |

Sin código de terceros nuevo. El QR usa la librería que ya había en `vendor/`.

## Pruebas
- `tests/sala-pg.mjs`: 14 de reglas, base y servidor.
- `tests/sala-e2e.mjs`: 23 en Chromium y 23 en el motor de Safari. El QR se lee desde una foto de la pantalla con un lector aparte (`tests/support/lee-qr.mjs`).
- Control automático: `.github/workflows/sala.yml`.

## Falta
- Auditoría de Muse y OK visual de Juan.
- **Una tele de verdad** y **un móvil de verdad** leyendo el QR desde la mesa. Aquí se ha leído desde una foto, no con una cámara.
- La espera (`WAITLIST_TEST`) y la mesa (`RESTAURANT_QR_TEST`) siguen dormidas por su cuenta.
