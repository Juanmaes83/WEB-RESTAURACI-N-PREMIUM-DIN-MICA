# B01 · Si cambia la hora de la fiesta, nadie pierde su respuesta

2/1/2027. Solo pruebas: **el producto ya lo hacía bien** y no se ha tocado. Sin cambio visual, sin SQL y sin llaves nuevas.

`tests/invitacion-hora-e2e.mjs` lo comprueba de punta a punta, con el servicio y Postgres en memoria:

- Quien ya contestó vuelve, ve la hora nueva y su respuesta entera. Si la cambia, no cuenta dos veces.
- Quien iba a medias recarga, ve la hora nueva y lo que escribió. A 320 px.
- Si la hora cambia con la página abierta, su respuesta entra igual.
- El calendario que se baja lleva el día y la hora nuevos.
- Si falla la red, no se dice que está enviada. El segundo intento entra una vez.
- También quien no viene y quien lee en inglés.

## Lo que falta

- **No avisa de que ha cambiado.** Quien ya contestó ve la hora nueva, pero nada le dice que antes era otra. Necesita tocar `invitacion-pagina.mjs`, que ahora es de la B05 (#547). Va después de ella.
- Quien tiene la página abierta ve la hora nueva al recargar, no antes.
- Sin probar en un móvil de verdad.
