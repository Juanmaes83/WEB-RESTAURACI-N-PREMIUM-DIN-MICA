# Celebraciones · lote D (28/12/2026)

Dos piezas para grupos y celebraciones. **Dormidas:** solo despiertan con `CELEBRACIONES_TEST=1` en la Preview de su rama. El código impide encenderlas en Producción. Español e inglés.

| Pieza | Página | En el Studio |
|---|---|---|
| **El Libro de tu Celebración** / Your celebration book | `libro.html?r=<local>&l=<libro>` | Proyecto › «El libro de una celebración» |
| **Tu fiesta, antes de pagarla** / Your party, before you pay for it | `tu-fiesta.html?r=<local>` | Proyecto › «Tu fiesta, antes de pagarla» |

Sin parámetros, las dos páginas son un **ensayo con datos ficticios**. El código del libro de ensayo sale en la propia página.

## El libro
Libro en 3D hecho a mano en WebGL2 (`libro-celebracion.js`): tapa de tela con letras doradas y color del local, hojas que se doblan, sombra real, fotos con cantoneras y dedicatorias a mano. Se pasa con botones, arrastrando o con las flechas. En el móvil se ve una página cada vez. Sin tarjeta gráfica sale plano y se lee igual.

**Quién puede abrirlo**
- El enlace solo no enseña nada. Hace falta el **código**, que el local da aparte.
- El código no se guarda. Solo su huella. Cinco fallos seguidos cierran la puerta 15 minutos.
- Abrir da un pase de 2 horas. **Cada foto se pide con ese pase.** No hay ninguna dirección pública de foto.
- Cerrar el libro, cambiar el código o que caduque corta los pases en el acto. Quien lo esté leyendo lo pierde en menos de 30 segundos.
- Otro local no llega ni al libro ni a sus fotos, aunque conozca el enlace, el código y el pase.
- Borrar el libro borra las fotos.

**Al prepararlo:** hasta 12 fotos y 12 dedicatorias. Las fotos se encogen en el dispositivo, así que no viajan ni la original ni sus datos de lugar. No se guarda sin marcar que hay permiso de las personas que salen.

**Dedicatorias de los invitados (EX11, 30/12).** Quien ha abierto el libro con su código puede dejar la suya: escribe en una hoja del libro, firma con el dedo si quiere y la manda.
- El dueño lo permite o no en cada libro, con una casilla. En un libro nuevo sale marcada; en los que ya existían, sin marcar.
- **Nadie la ve hasta que el dueño la acepta** en el Studio. «Ponerla en el libro» la añade con su firma; «Quitarla» la borra. En los dos casos desaparece de la bandeja.
- El invitado marca una casilla: acepta que salga con su nombre para quien tenga el enlace y el código. No se le pide contacto y no se envía ningún aviso.
- Topes: 600 letras, 5 en espera por visita, 100 en espera por libro y 60 dedicatorias en el libro. Mandarla dos veces no la duplica.
- Borrar el libro borra también las que esperan. Si un invitado se arrepiente, se lo dice al local, que la quita desde «Editar».

**Diferencia con el encargo:** el encargo proponía colgarlo de Recuerdos (Class 23). Va en página propia, porque Recuerdos es público y este libro es privado.

## Tu fiesta
Eliges cuántos sois, la sala y si las mesas son redondas o largas. El plano se pone solo, visto desde arriba, con sillas y platos de foto. Debajo, el menú se despliega como un papel doblado.

**Lo que se ve y lo que cuesta van separados**
- La sala y las mesas llevan «Imagen orientativa» y «No reserva ninguna mesa».
- El **presupuesto** va en otra hoja. Lo calcula el servidor con M13 y la carta publicada: menú y suplementos por persona. Lo que mande el navegador sobre precios se ignora.
- Guardarlo da un enlace con fecha. Al volver dice si sigue **vigente**, si está **caducado** o si **la carta ha cambiado**, con el importe de hoy.
- No reserva, no cobra, no envía nada y no pide datos del cliente. Para seguir, copia el enlace o escribe al local.

**Lo que decide el local:** salas con su capacidad, menús que se ofrecen (los de M13), días que vale el presupuesto, grupo mínimo y contacto. Se guarda en `modules.fiesta` y se ve al publicar.

## Archivos
| Qué | Dónde |
|---|---|
| Dedicatoria del invitado | `libro-dedicatoria.mjs` (trazos de `labs/dedicatorias/engine.mjs`) |
| Libro 3D | `libro-celebracion.js`, `libro-celebracion.css` |
| Páginas | `libro.html`, `libro-pagina.mjs`, `tu-fiesta.html`, `tu-fiesta.mjs`, `fiesta-plano.mjs`, `celebraciones.css` |
| Cálculo compartido | `commerce/fiesta.mjs` (usa `commerce/configurator.mjs`) |
| Servidor | `server/celebraciones.mjs`, con diez acciones en `/api/quotes` |
| Studio | `studio-celebraciones.mjs` |
| Base, **candidatas sin aplicar** | `supabase/candidates/restaurant_celebrations.sql`, `restaurant_celebration_notes.sql` (va después de la primera), `restaurant_party_quotes.sql` |
| Ensayo | `celebraciones-demo.mjs`, `celebraciones-datos.mjs`, `celebraciones-en.mjs` |
| Materiales | `assets/biblioteca/celebraciones/`, hechos con `tools/materiales-libro.py` |

**28/12, corrección:** en un equipo lento las páginas pasaban a cámara lenta. Ahora tardan lo mismo en todos, y hay una prueba que lo vigila. El plano de la fiesta tenía el mismo fallo: corregido y vigilado igual. Y si el equipo no puede ni seguir la animación, las mesas se colocan de golpe.

## Pruebas
- `node --import ./tests/support/local-resources.mjs tests/celebraciones-pg.mjs`: 26 comprobaciones con Postgres real en memoria.
- `node --import ./tests/support/local-resources.mjs tests/celebraciones-e2e.mjs [puerta libro dedicar fiesta panel]`: 40 comprobaciones en Chromium y 40 en el motor de Safari (`MOTOR=webkit`). `FOTOS=carpeta` guarda capturas.

Cubren lo que pedía la tabla del lote: volver atrás sin perder el foco, foto ausente, dedicatoria larga, enlace revocado, otro local bloqueado también en los archivos, importes contra M13, propuesta caducada, y ninguna reserva ni cobro.

## Sin probar
- iPhone y Android reales.
- Las tablas en una base de Supabase. Solo se han probado en Postgres en memoria. **En la Preview se ve el ensayo, no un libro guardado de verdad.**

## Pendiente de decidir
- Cuántos días se guarda un libro caducado antes de borrarlo solo. Hoy lo borra el dueño.
- El texto legal para fotos de personas (M16).
- Quien conozca el enlace puede bloquear la puerta 15 minutos fallando a propósito. Se acepta a cambio de que nadie pueda adivinar el código.
