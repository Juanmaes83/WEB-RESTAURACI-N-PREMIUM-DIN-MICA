# Momentos · lote 3: «Antojo»

27/12/2026. Tercer lote de las 23 ideas de [`IDEAS-MOTION-27-12.md`](IDEAS-MOTION-27-12.md). **Dormido:** solo se enciende con `HEROES_WOW_TEST=1` y nunca en Producción. PR #351: Muse la da por apta (16/16) y Juan da el OK visual y de los sonidos el 27/12 a las 11:03. La variable se borra al fusionar: para volver a enseñarlo hay que crearla en la Preview de otra rama.

Página de ensayo: `momentos-antojo.html` (`noindex`, datos ficticios). Los botones no envían nada.

## Las cuatro piezas

**La Última Croqueta.** Queda una en el plato. El cliente va a cogerla y se escapa, dos veces. A la tercera llueven las demás: «Mejor pide dos raciones», con el precio ya sumado.

**Mordisco.** La hamburguesa se toca y se muerde de verdad: cruje, saltan migas y se ve lo de dentro. Al tercer bocado solo queda un trozo y la pregunta: «¿Te has quedado con hambre?».

**Antojo.** No hay categorías, hay texturas a pantalla completa: crujiente, meloso, picante y fresco. Se toca una, la cámara se aleja y era un plato de la carta.

**Se Oye Rico.** Tres platos a oscuras. Se mantiene el dedo encima, suena el pan, la brasa o el arroz, y la propia onda del sonido va dibujando el plato con luz. Al soltar, calla.

## Reglas que cumple

- Nombre, precio y alérgenos salen de la carta y son texto de verdad. Antojo y Se Oye Rico no enseñan un plato agotado o que no esté en la carta.
- Las dos raciones se suman solo si el precio se entiende. «Según mercado» no se convierte en un número.
- Nada suena sin que la persona lo toque, y el sonido se puede apagar. En Se Oye Rico hay un botón para seguir en silencio.
- Todo funciona con teclado, con movimiento reducido y sin sonido. Si fallan las fotos de Mordisco, el plato se puede pedir igual.
- Los alérgenos de la página son de ejemplo. En un local real los revisa una persona.

## Fotos y sonidos: en la biblioteca

Por orden de Juan, todo lo generado queda en la biblioteca de la plataforma, ordenado y con nombre claro ([`assets/biblioteca/LEEME.md`](../assets/biblioteca/LEEME.md)):

- `assets/biblioteca/momentos-antojo/`: 20 fotos hiperrealistas (Higgsfield, GPT Image 2). Una, `mini-hamburguesa-mordida`, es una variante que no usa ninguna pieza.
- `assets/biblioteca/sonidos/`: 4 sonidos (Higgsfield, Seed Audio): pan, brasa, arroz y mordisco.

Cada archivo lleva encargo, trabajo y huella en su `PROVENANCE.json`. `catalogo.json` pasa a 650 imágenes y estrena la lista `sonidos`. El guion que lo genera se detiene si un archivo no coincide con su procedencia.

## Pruebas

`node tests/momentos-antojo-e2e.mjs`: 16 comprobaciones por bloques (`datos`, `dormido`, `croqueta`, `mordisco`, `antojo`, `oye`), a 1280, 390 y 360 px. En CI corren en `momentos.yml`. Mirado además en WebKit (motor de Safari) a 390 y 1440: ahí salió y se corrigió que Se Oye Rico se soltaba al pulsar.

## Lo que falta

- **El sonido no se ha probado en Safari:** el WebKit de pruebas en Windows no trae audio. Falta un iPhone de verdad.
- **En el Studio desde #352 (fusionada, dormida):** con los datos de cada local; ver [`MOMENTOS-EN-STUDIO.md`](MOMENTOS-EN-STUDIO.md).
- Para un local real, Mordisco necesita cuatro fotos de su plato y Antojo dos por plato (entera y de cerca).
- Los sonidos están en el catálogo, pero el selector de la biblioteca del Studio solo enseña imágenes.
- Sin probar en iPhone y Android de verdad, ni en Firefox.
