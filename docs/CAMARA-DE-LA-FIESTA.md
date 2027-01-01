# La cámara de la fiesta (E5)

Cada invitado tiene un carrete en su móvil. Hace las fotos y no las ve: se revelan todas a la vez, a la hora que decide quien celebra.
Cubre B17, B18, B19, B39, B42 y B66, B21, B40, B59 y la base de B20. Dormida con `CAMARA_FIESTA_TEST`.

## Cómo va

1. **El Studio.** En cada invitación, «La cámara de la fiesta»: 12, 24 o 36 fotos por móvil, como de carrete o tal cual, y cuándo se revelan. Salen dos enlaces y una tarjeta con QR para las mesas.
2. **Quien viene** abre `camara.html`, pone su nombre si quiere, marca que pregunta antes de hacer una foto y dispara. Sin permiso de cámara usa la de su móvil o elige una foto que ya tenga.
3. **Quien revisa** abre el otro enlace, ve todas desde el primer momento y decide cuáles se verán.
4. **Al llegar la hora** la página cambia sola: el rollo de todos, por horas. Cada foto se puede ver grande y guardar.
5. **Llevárselas.** Quien revisa toca «Descargar las que se ven», deja fuera las que no quiera (de una en una, por horas o por autor) y se guarda un `.zip` ordenado por horas.
6. **En la tele de la sala.** El mismo enlace de los invitados con `&vista=sala`; el Studio lo da hecho. Antes de la hora: cuánto falta y el QR. Después: las aprobadas, una tras otra, con su tira de película.
7. **El fotomatón (B24, 1/1/2027).** Desde la cámara, «Hacer una tira de fotos»: cuenta atrás, cuatro fotos y una tira con el nombre de la fiesta. En color o en blanco y negro. Se guarda, se comparte o se imprime en el acto.

## Reglas

- **Nadie ve nada antes de la hora.** La dice la base, no el móvil. Antes de la hora el servidor no da la dirección de ninguna foto a los invitados.
- **Todas se revisan.** Una foto sin mirar no sale, tampoco después de la hora. Quien la hizo sí ve la suya.
- **Permiso.** La casilla es obligatoria: pedir permiso y, con menores, a su familia. No es un consentimiento firmado: es un aviso y un compromiso.
- **Retirar la propia, siempre.** Se borra el archivo, y el enlace de antes deja de abrir.
- **Una foto que no llega no gasta el carrete.** Se descuenta al subir. Dos toques seguidos no la duplican.
- **Sin cobertura se sigue.** Las fotos esperan en el móvil y salen solas, también si se cierra la página. Se admiten hasta tres días después de la fiesta.
- **Sin ubicación.** El móvil la rehace y el servidor la limpia otra vez antes de guardarla.
- **Se borran a los noventa días** de la fiesta. Lo descargado, no: se avisa antes de descargar.
- **Solo se descarga lo aprobado, y solo quien revisa.** La lista se pide otra vez al empezar y antes de guardar: una foto retirada o apartada entretanto no entra, y se dice cuántas. El `.zip` se hace en su aparato y no queda copia en el servidor. De 150 en 150, para que un móvil aguante.
- **La pantalla de la sala no enseña nada que no vean los invitados.** Pregunta cada quince segundos (algo menos si hay muchas fotos): una recién aprobada pasa la primera y una retirada se quita, aunque se esté viendo. Con un minuto sin conexión deja de enseñar fotos, porque podría haberse retirado alguna, y vuelve sola. Se puede parar.
- **La tira del fotomatón no sale del móvil** si no se pide. Si se pone en el álbum, gasta una foto del carrete y pasa la misma revisión. No se guarda sola: al salir se pierde, y se avisa. No tiene llave propia: va con la cámara.
- **Las dos llaves no se guardan.** La base solo tiene su huella. Si se pierden, se hacen otras y las viejas dejan de valer.

## Lo que hay que saber

- **El carrete es por móvil, no por persona.** Quien abra el enlace en dos móviles, o borre los datos del navegador, tiene dos carretes. No hay cuentas.
- Si se borra un local entero, los archivos de sus fotos pueden quedarse en el almacén: la limpieza va local por local. Hay que resolverlo antes de abrirla a clientes.
- El carácter de carrete se aplica en el móvil al hacer la foto. No se puede quitar después.

## Archivos

| Qué | Dónde |
|---|---|
| Página del invitado y de quien revisa | `camara.html`, `camara.css`, `camara-pagina.mjs`, `camara-cola.mjs`, `camara-foto.mjs` |
| Pantalla de la sala | `camara-sala.mjs` |
| La tarjeta para avisar | `camara-aviso.mjs`, `tests/aviso-revelado-e2e.mjs` |
| El álbum para imprimir | `camara-album.mjs`, `tests/album-impreso-e2e.mjs` |
| El fotomatón | `camara-tira.mjs`, `tests/fotomaton-e2e.mjs` |
| Descargar | `camara-rollo.mjs`, `commerce/zip.mjs` |
| Ensayo con fotos de la casa | `camara-demo.mjs`: `?ver=espera`, `album` o `mesa` (`&n=320` para muchas); `?vista=sala` y `?vista=sala&ver=album` |
| Apartado del Studio | `studio-camara.mjs`, dentro de `studio-invitaciones.mjs` |
| Reglas | `commerce/camara-fiesta.mjs` |
| Servidor | `server/camara-fiesta.mjs`, por `/api/quotes` |
| Base | `supabase/candidates/restaurant_party_camera.sql`, aplicada en Producción el 31/12 |

## La tarjeta para avisar (B58)

- Con las fotos reveladas y al menos una aprobada, el álbum ofrece «Avisar a los demás»: una imagen con el QR de ese mismo álbum, para guardarla, compartirla o copiar el enlace.
- La manda la persona desde su móvil. La web no envía nada ni avisa a nadie por su cuenta.
- Lleva la foto de la invitación. Nunca una de las fotos de la fiesta: la tarjeta acaba fuera, donde no hay permiso.
- El enlace es el de siempre. Si el local hace otro para los invitados, el de la tarjeta deja de abrir el álbum.
- Quien entró con el pase de su familia no la ve: ese pase es suyo y no se reparte.
- El límite de descarga por licencia que pide B58 no está: depende de B22 y de decidir qué licencia se da.

## El álbum, por horas o por quién las hizo (B20)

- Con dos fotos o más, el invitado elige: «Por horas», como siempre, o «Por quién las hizo».
- Por autor van primero las suyas, luego cada firma por orden alfabético y al final las que no llevan nombre. La foto grande pasa en ese mismo orden.
- «Inés» e «ines» son la misma firma. Dos invitados que escriban el mismo nombre salen juntos: la cámara no sabe quién es cada uno.
- Con tres capítulos o más hay un índice que lleva a cada uno.
- Por autor se traen todas las fotos antes de enseñarlas, para que no falte ninguna de nadie. Si se corta la conexión, vuelve a «Por horas» y lo dice.
- No cambia lo que se ve: las aprobadas y las propias. Una foto retirada desaparece también de su capítulo.

## El álbum para imprimir (B22)

- Lo hace quien revisa, con «Hacer el álbum». Elige hasta 40 fotos aprobadas, o pide que se elijan 24 repartidas por toda la fiesta.
- Sale un libro en hojas A4: portada con el nombre y la fecha, las fotos sin recortar y una última hoja con quién las hizo. Dos apaisadas seguidas comparten hoja; las de pie van solas.
- Cada foto se puede adelantar, atrasar, dejar sola o quitar.
- Se imprime o se guarda en PDF desde el navegador. No se manda a ninguna imprenta ni queda copia en el servidor.
- La lista se pide otra vez antes de imprimir: una foto retirada o apartada no sale, y se dice. Si una no baja, no se imprime.
- La elección se guarda solo en ese aparato: los números de las fotos, no las fotos.
- **Licencia.** Hoy no hay ninguna que marcar: se avisa de que las fotos son de quien las hizo y de que para venderlas o publicarlas hay que pedir permiso. Bloquear la salida con una licencia firmada, como pide la ficha, espera a que Juan y el abogado decidan cuál.

## Pruebas

- `tests/camara-fiesta.mjs`: reglas, base y servidor.
- `tests/camara-fiesta-e2e.mjs`: la página en Chromium y Safari. La cámara es simulada.
- `tests/camara-fiesta-studio-e2e.mjs`: del Studio a dos móviles y a quien revisa, con servicio y Postgres de verdad.

## Falta

1. Probarla con la cámara de un móvil de verdad, sobre todo en iPhone.
2. Decisiones de Juan: la hora de revelado que se propone (hoy, el día siguiente a las 12:00) y qué se hace con las fotos de menores. El texto, con el abogado.
3. B20: capítulos por mesa. Ninguna foto guarda hoy en qué mesa se hizo, y enseñarlo diría a todos dónde se sentó cada uno. No se hace sin decidirlo antes.
4. La pantalla, en una tele de verdad: aquí se ha medido a 1920×1080, 1280×720 y de pie.
5. La descarga, en un iPhone de verdad y con fotos del almacén real: aquí se ha probado con las de la casa.
