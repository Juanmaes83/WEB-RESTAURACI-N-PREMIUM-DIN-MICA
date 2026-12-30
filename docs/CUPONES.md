# Cupones (C25)

**Qué es.** Una sección del Studio, en «Clientes», donde el dueño crea un código de descuento. Su cliente lo escribe al pedir y paga menos.

**Dormida** con `CUPONES_TEST` (`cupones` en la lista de un local). Apagada no se descarga nada ni aparece la sección. Los cupones que ya hubiera siguen guardados.

## Cómo se usa

1. Código, cuánto descuenta y si es en porcentaje o en euros. Con eso basta.
2. En «Más opciones»: pedido mínimo, desde y hasta qué día, cuántas veces se puede usar y qué platos no entran.
3. «Crear el cupón». **Cuenta cuando se publica la web**, y así lo dice la pantalla.

Cada cupón se puede cambiar, quitar (y recuperar) o copiar como frase para mandarla a los clientes.

## Qué no se ha tocado

El cálculo ya existía y sigue siendo el mismo: `commerce/promotions.mjs`. El servidor (`server/quotes.mjs`) lee los cupones de la carta publicada, vuelve a calcular y cuenta los usos. Esta pantalla solo escribe en `modules.storefront.checkout.promos`. No hay tablas nuevas.

## Reglas que añade la pantalla

- **Siempre queda algo por pagar.** Un porcentaje llega como mucho al 70 %. En euros, el pedido mínimo tiene que ser al menos 1 € mayor que el descuento. Con el pedido a cero no habría nada que cobrar y el pago se quedaría a medias.
- No se repite un código, ni se crea uno que ya haya caducado.
- Lo que no enseña (un local concreto, si se acumula) se conserva.

## Con el módulo «Acciones»

«Acciones» (AR03, sin fusionar) lleva dentro de cada acción su propio cuadro para crear un cupón (`commerce/cupones-studio.mjs`). Los dos escriben en el mismo sitio y con las mismas reglas, así que un cupón creado en uno se ve en el otro. Al integrar Acciones hay que decidir dos cosas:

- Que su cuadro use las palabras de este: ahora pide céntimos e identificadores de platos, y deja llegar al 100 %.
- Que esta pantalla avise antes de quitar un cupón que una acción está anunciando.

## Límites

- Los cupones se usan en la tienda, que sigue dormida (`TIENDA_TEST`).
- **El código no es secreto.** Va dentro de la web publicada, y quien sepa buscar lo encuentra. La pantalla lo avisa. Para algo valioso: límite de usos y último día.
- La pantalla no dice cuántas veces se ha usado cada uno. El servidor lo sabe; falta enseñarlo.
- El límite es del total, no por cliente.
- Un cupón vale en todos los locales. Elegir uno solo se hará cuando haya un restaurante con varios.

## Prueba

`tests/cupones-e2e.mjs`: reglas, Studio, servidor, inglés, teclado, 320 px y apagada. En Chromium y en el motor de Safari (`.github/workflows/cupones.yml`).
