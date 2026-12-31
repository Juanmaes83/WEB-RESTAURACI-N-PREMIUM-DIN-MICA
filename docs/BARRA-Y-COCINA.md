# La barra y la cocina, cada una con su parte (C39)

**Qué es.** Un pedido con una paella y tres cañas lo hacen dos personas. Hasta ahora había un solo botón para los dos. Con esto, la barra marca lo suyo y la cocina lo suyo, y el cliente ve cada parte.

**Dormido** con `BARRA_COCINA_TEST` (`barra-cocina` en la lista de un local). **Necesita su tabla**: `supabase/candidates/kitchen_parts.sql`, que añade una columna y dos funciones. No está en ninguna base. Encendido sin ella, los pedidos siguen funcionando como siempre: solo faltan las partes.

## Cómo se usa

- **Bandeja de pedidos**: arriba, «Todo», «Cocina» y «Barra», con lo que queda por hacer en cada una. La tableta de la barra se queda en «Barra» y lo recuerda.
- Un pedido con cosas de los dos enseña dos partes. Cada una se marca «Empezar» o «Listo». La barra puede pasar directa a «Listo».
- **El pedido entero pasa a «Listo» solo cuando lo están las dos partes.** Entonces se avisa al cliente, no antes.
- Un pedido de un solo puesto funciona igual que siempre.
- **Qué prepara la barra** lo dice el dueño en la misma pantalla, por categorías de su carta. Las bebidas de la bodega van siempre a la barra. Cuenta para los pedidos nuevos cuando se publica la web. Se elige en el ordenador.
- **El cliente**, en «Tu pedido»: «De la barra: Listo. De la cocina: Preparando», con lo que lleva cada parte. También en inglés.

## Decisiones

- El puesto se apunta en cada línea al entrar el pedido. Cambiar el reparto a mitad del servicio no mueve lo que ya estaba.
- Los platos de un menú se reparten por dentro: el café del menú va a la barra.
- La barra y la cocina pueden tocar a la vez sin pisarse. Si dos personas marcan la misma parte, la segunda ve el estado real.
- Quién puede marcar es quien ya podía mover el pedido. No hay un permiso nuevo de «barra».

## Lo que falta

- **El permiso para guardar el historial** (la otra mitad de C39). Su texto tiene que verlo un abogado. No se ha escrito ni encendido nada.
- Deshacer un «Listo» pulsado por error.
- ~~Aplicar su tabla.~~ Aplicada en Producción el 31/12; encendida solo en el local de prueba.

## Prueba

`node --import ./tests/support/local-resources.mjs tests/barra-cocina-e2e.mjs` (partes: `servidor`, `studio`, `cliente`; `MOTOR=webkit` para el motor de Safari).
