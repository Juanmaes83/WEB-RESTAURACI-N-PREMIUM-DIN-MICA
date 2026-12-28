# Por qué fallaba «hornada» · 23/12/2026

Rescatado el 28/12 de la rama `bucle/23-12-tarde-2`, que no llegó a `main`. El **arreglo sí está en `main`** desde #257 (`0254425`); faltaba contar la causa.

## Qué pasaba

El control `hornada` fallaba a ratos en el paso «(vende 1)»: el botón «Confirmar» salía desactivado. Fallaba más o menos una de cada cinco veces, y solo con recursos locales.

## Causa

El marco «Preview real» del Studio (`?studioPreview=1`) lleva su propio motor del pedido y comparte `localStorage` con la página. La página añadía el plato (1736 ms) y, 11 ms después, un aviso `storage` del marco le hacía recargar la bolsa vacía.

No lo causó #257 ni un cambio reciente de `main`: era de temporización y ya podía pasar antes.

## Por qué costó encontrarlo

- Las trazas pesadas añadían una pausa y escondían el fallo: el diagnóstico en CI salió 6 de 6 en verde.
- El primer arreglo, esperar a que el plato entre en la bolsa, no bastaba. El plato entraba y la bolsa se vaciaba después, justo antes del clic.
- Lo mostró un registro mínimo en memoria, sin trazas.

## Arreglo

En `studio-real-preview.js`, dentro del marco, las claves `restaurant-order:*` y `restaurant-batch:*` viven solo en memoria. El marco lee lo que haya, pero no escribe ni borra lo de la página.

La prueba intenta vaciar la bolsa desde el marco y comprueba que la de la página sigue intacta. Falla sin el arreglo y pasa con él. En local, 20 de 20.

## Lección

Si un control falla a ratos, repetirlo con trazas puede esconder la causa. Primero, el registro más ligero posible. Y si hay un marco del Studio abierto, mirar qué comparte con la página.
