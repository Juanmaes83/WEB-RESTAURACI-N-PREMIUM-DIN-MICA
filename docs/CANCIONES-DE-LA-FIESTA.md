# Las canciones que piden los invitados (B81)

Cada uno pide desde su móvil. Quien celebra, o quien pincha, decide. Nadie pierde su turno. Dormidas con `VOZ_FIESTA_TEST` y sin su base puesta.

**La página no pone música.** Lleva la lista. La música la pone quien pincha, con sus derechos y su equipo.

## Cómo va

1. **El Studio.** Al poner la cámara de la fiesta salen dos enlaces más: para pedir canciones y para llevar la lista. Usan las mismas llaves.
2. **Quien pide** abre `canciones.html`: escribe el título y, si lo sabe, de quién es. Ve lo que suena, lo próximo y cómo va lo suyo.
3. **Quien celebra** dice sí o no, y puede hacer un enlace para quien pincha.
4. **Quien pincha** marca la que pone. Los invitados la ven en el tocadiscos de la casa.

## Reglas

- **El turno es el de llegada.** Ni el veto, ni la pausa, ni un momento reservado lo mueven. Una canción descartada que se recupera vuelve a su sitio.
- **Nadie ve lo que pide otro hasta que se aprueba.** Así no sale en pantalla nada que no se haya leído antes.
- **Un veto no se salta pidiéndola otra vez.** Tampoco escribiéndola con otras mayúsculas o tildes.
- **La misma canción es una.** El segundo que la pide se suma, y quien decide ve cuántos la quieren.
- **Tres por móvil a la vez.** Cuando suena una, o se quita, se puede pedir otra. Como mucho 400 por fiesta.
- **La pausa** no deja entrar canciones nuevas. La lista sigue y quien pincha también.
- **Un momento reservado** (la tarta, el primer baile) no deja pasar a otra canción. La que sonaba se corta y conserva su turno. Salen los actos del programa de la invitación, o se escribe uno.
- **Dos personas pueden llevar la lista.** Si las dos tocan «siguiente» a la vez, no se salta ninguna: a la segunda se le dice que ya ha cambiado.
- **Si se corta la red**, lo escrito sigue ahí. Repetir el envío no apunta la canción dos veces.

## Las llaves

| Llave | Quién | Qué abre |
|---|---|---|
| La de los invitados | Todos | Pedir y ver lo suyo |
| La de revisar | Quien celebra | La lista entera. También las fotos y las voces |
| La de quien pincha | El DJ | Solo la lista, hasta dos días después de la fiesta |

La de quien pincha existe porque la de revisar abre las voces privadas: no se le puede dar a alguien de fuera. Se hace en la propia página, se enseña una vez y otra nueva anula la anterior.

## Lo que hay que saber

- No se guarda quién pide, solo la huella de su móvil. El límite es por móvil, no por persona.
- Se pide hasta el día de después. A los noventa días la lista deja de verse, y se borra al usarse otra fiesta del mismo local.
- La página mira si hay novedades cada 15 segundos (invitado) u 8 (quien pincha), solo si está a la vista. Con muchos móviles abiertos son muchas consultas: conviene medirlo antes de abrirlo a una boda grande.
- **La canción que cada uno escribe al confirmar que viene no entra sola en esta lista.** Sigue donde estaba, en la invitación. Juntarlas es otro paso: allí va con el nombre, y aquí no se guarda ninguno.
- No se ha probado con una fiesta de verdad ni con la base compartida.
- No se ha tocado la cámara, las voces ni la invitación. El enlace desde la página del evento queda para cuando se junten las otras PR.

## Dónde está

| Qué | Dónde |
|---|---|
| Página | `canciones.html`, `canciones.css`, `canciones-pagina.mjs` |
| Ensayo | `canciones-demo.mjs`: `canciones.html`, `?ver=mesa`, `?ver=dj`, `?estado=pausa`, `momento`, `tarde`, `vacio`, `sin-red`, `caducado`, `no-vale` |
| Reglas | `commerce/canciones.mjs` |
| Servidor | `server/canciones.mjs`, desde `server/voz-fiesta.mjs`. Sin función nueva en Vercel |
| Base | `supabase/candidates/restaurant_party_songs.sql` y su marcha atrás. **Candidata, sin aplicar** |
| Studio | `studio-camara.mjs` |
| Pruebas | `tests/canciones.mjs`, `tests/canciones-e2e.mjs`, `.github/workflows/canciones-fiesta.yml` |
| Capturas | `docs/capturas/canciones-de-la-fiesta/README.md` |

## Para encenderla

Son permisos distintos, todos de Juan: el aspecto, fusionar, aplicar la base y encender `VOZ_FIESTA_TEST`. Esa llave enciende también los mensajes de voz. Con la llave puesta y sin la base, los enlaces no salen y la página dice «No disponible».

## Pruebas en local (2/1/2027, Chromium)

Base, servidor y reglas, 13 de 13. De punta a punta con dos móviles, quien celebra y quien pincha, 14 de 14. Las de la cámara y las voces que comparten archivos, en verde. Safari, solo en GitHub.
