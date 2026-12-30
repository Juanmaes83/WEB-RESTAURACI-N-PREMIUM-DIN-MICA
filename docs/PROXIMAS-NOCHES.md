# Próximas noches · Coming up

30/12/2026. Pieza EX12 de Codex (`labs/campanas-eventos`), conectada. **Dormida** con `NOCHES_TEST`. Visto bueno visual de Juan, en imágenes (30/12).

## Qué es

El cartel público de las noches especiales de un local: jazz, una cata, una cena. Con su nombre, sus colores y su letra.

- **El cliente** ve una cartelera en `noches.html?r=<local>`. Entra en una noche y encuentra el día, el programa y los platos, con precio y alérgenos. Puede compartir el enlace.
- **El dueño** la escribe en el Studio, «Mi web» › «Próximas noches», y ve el cartel mientras escribe.
- **Ensayo**, con noches inventadas: `noches.html?ensayo=1`.

**No es la invitación privada** ([`INVITACIONES.md`](INVITACIONES.md)). Aquí no hay invitados ni datos de nadie.

## Reglas

- Una noche nueva nace **sin enseñar**. La enciende el dueño, y se ve al publicar la web.
- Cuando pasa, se quita sola: a las seis de la mañana siguiente, en la hora del local.
- «Reservar mesa» solo sale si las reservas desde la web están encendidas. Lleva a la reserva de siempre. No aparta sitio para esa noche.
- «Completo» lo marca el dueño a mano. Quita el botón de reservar.
- Un plato agotado desaparece de la noche.
- No vende entradas, no cobra y no envía nada.
- Hasta 8 noches, 6 momentos de programa y 6 platos por noche.

## Archivos

| Qué | Dónde |
|---|---|
| Cuentas compartidas | `commerce/noches.mjs` |
| Servidor | `server/noches.mjs`, acciones `noches` y `noches-status` en `/api/quotes` |
| Página | `noches.html`, `noches.mjs`, `noches.css`, `noches-cartel.mjs`, `noches-demo.mjs` |
| Studio | `studio-noches.mjs`, guarda en `modules.noches` |

Sin tablas nuevas: viaja con la publicación de la web.

## Pruebas

`tests/noches.mjs` y `tests/noches-e2e.mjs [pagina] [marca] [studio]`. Cubren fechas malas, noche pasada, una de la madrugada, textos con código, nombres larguísimos, teclado, inglés y cinco marcas, tres de ellas difíciles de leer.

**Sin probar:** móvil real y lector de pantalla. La foto sale de nuestra biblioteca o de un plato; subir una propia queda para después. La de la ficha del Studio, `noches.webp`, es un recorte de `terraza-olivo.webp`, de nuestra biblioteca.
