# Terraza y tiempo (F38)

1 de enero de 2027. **Dormida** con `TERRAZA_TEST` (módulo `terraza`). Ensayo con datos ficticios: `terraza-ensayo.html`.

**Aspecto aprobado por Juan el 1/1/2027, solo el aspecto.** Muse validó las diez capturas en GitHub. Después se pulió lo que pidieron: el nombre largo de una mesa se lee entero en el desplegable, y en el móvil el desplegable y el botón ocupan el mismo ancho. Capturas: [terraza-y-tiempo](capturas/terraza-y-tiempo/README.md). Fusionar, aplicar el SQL y encender piden otro OK expreso.

**La promesa:** avisa si una reserva de terraza coincide con lluvia, y la pasa dentro de un toque.

## Qué se ve

En «El día a día › Reservas», y en «Servicio» del móvil. Para dueño, encargado y atención.

- Arriba, la terraza y cuántas reservas se mojan. Debajo, día a día, cada reserva de fuera con el cielo, los grados, la lluvia y el viento a su hora.
- Si llueve, propone una mesa de dentro: libre en esos 90 minutos, sin nadie sentado, y donde caben. La más justa primero; la barra y el reservado, al final. Dos grupos no reciben la misma propuesta.
- Se puede elegir otra mesa libre y, mientras no se cierre la página, volver atrás.

Cuenta como lluvia lo mismo que ya ve el cliente al reservar: lluvia, nieve, chubascos o tormenta. La llovizna, no.

## De dónde sale el tiempo

De la fuente que el local tenga en «Reservas»: de serie, **MET Norway**, gratis y sin clave, también para uso comercial. Ver [CLASS-41-RESERVATIONS](CLASS-41-RESERVATIONS.md). Solo recibe las coordenadas del local. Se guarda una hora.

**Pendiente de Juan:** leer y aceptar sus condiciones antes de encender: https://api.met.no/doc/TermsOfService

## Lo que no hace

- No avisa al cliente: lo dice en pantalla para que alguien le llame.
- Solo ve fuera las reservas con una mesa de terraza puesta. Las que llegan de la web vienen sin mesa: dice cuántas hay.
- Hace falta un plano con una zona de tipo «terraza», y la latitud y longitud del local.
- La previsión llega a unos 9 días y puede cambiar. Nadie recibe un aviso si no abre la página.
- La hora es la del reloj de quien mira: si está en otro huso, la previsión se corre.
- No decide por nadie: no mueve una reserva sola.

## Pruebas

`tests/terraza-pg.mjs` (reglas, base y servidor) y `tests/terraza-e2e.mjs` (página, previsión, medidas y Studio). La previsión de las pruebas es inventada: no se llama a MET Norway.
