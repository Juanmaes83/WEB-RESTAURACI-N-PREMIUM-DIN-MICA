# La carta que reacciona (C31)

**Qué es.** Se acaba un plato en plena cena. Quien tiene la web abierta deja de poder pedirlo **sin recargar**, y la ficha le ofrece otro.

**Dormida** con `CARTA_REACCIONA_TEST` (`carta-reacciona` en la lista de un local). Apagada no se descarga nada, no se pregunta nada y el agotado se ve como siempre.

## Qué hace

- La web abierta pregunta cada 45 segundos qué se ha acabado, solo si se está mirando. Si falla una vez, repite a los 10 segundos; si sigue fallando, pregunta cada vez más despacio. Nunca toca nada por un fallo.
- La ficha de un plato agotado enseña otro con su foto, su precio y sus alérgenos. Se añade ahí mismo; si tiene tamaños, se va a su ficha para elegir.
- Si lo que se acaba ya estaba en el pedido, sale de él y **se dice por su nombre**.
- En el Studio, «Extras y agotados», debajo de los agotados: qué ofrecer en lugar de cada uno. El más parecido, uno concreto o ninguno.

## Reglas

- Un solo sitio para los agotados: `modules.order.unavailable`, el de siempre. El plato de recambio va en `modules.order.sustitutos`.
- El más parecido es de la misma categoría y con el precio más cercano. **Sin categoría escrita no se propone nada**: no se adivina. El local puede elegirlo a mano.
- Precio y alérgenos, los de la carta. Si no hay alérgenos escritos, dice «pregúntanos».
- El servidor contesta solo la lista de agotados de la última carta publicada. Ni la carta entera ni nada interno.

## Límites

- **Hay que publicar.** Marcar un agotado, en el ordenador o en el móvil, se ve cuando se publica la web. Que baste con marcarlo pide un dato nuevo en la base: necesita permiso de Juan.
- La categoría de un plato llega al traer la carta. Todavía no se puede escribir a mano en el Studio.
- Solo platos. Los vinos por copa o botella se retiran igual, pero sin recambio.
- Las fichas de Dish Stage y Product Rail, que van en un marco aparte, se ponen al día pero no enseñan el recambio.

## Lo que falta del encargo

El encargo del 29/12 pide también **pedir por rondas desde la mesa** y **dividir la cuenta**. Eso es la C9: espera que Juan decida si se paga en el móvil al pedir o se suma a la cuenta. «Color por sabor», opcional, no se ha hecho.

## Prueba

`tests/carta-reacciona-e2e.mjs`: reglas, servidor, web, Studio, inglés, 320 px, teclado y apagada. En Chromium y en el motor de Safari (`.github/workflows/carta-reacciona.yml`).

**Corregido el 30/12:** si el pedido se repintaba justo al pulsar «Añadir», el botón se destruía y el toque se perdía. Ahora, con esta pieza encendida, el bloque de un plato que sigue agotado no se vacía. Con la pieza apagada, el pedido se pinta como siempre. Lo vigila su prueba.
