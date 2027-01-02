# Compras y mermas (F57)

**Estado (2/1/2027): en borrador y dormida, con la llave `COMPRAS_TEST`.** No sale en la web. Su base no está aplicada.

En el Studio: **Mi carta › Platos y precios › Lo que entra y se tira**. En el móvil: **Servicio › Compras y mermas**. Ensayo con datos ficticios: `compras-ensayo.html`.

## Qué hace

- **Ha entrado algo**: qué es, cuánto, lo que ha costado y quién lo trae. El formulario sigue abierto para apuntar el albarán entero.
- **Se ha tirado algo**: qué es, cuánto y por qué. Vale un ingrediente o un plato.
- La hoja de la semana, día a día. Se puede mirar ocho semanas atrás.
- Al dueño le dice cuánto entra, cuánto se tira, por qué y qué es lo más caro de tirar.
- **Precios que han cambiado**: si la última compra no coincide con la despensa de «Lo que deja cada plato» (F58), se pone con un toque. Cambia el coste de los platos que lo llevan.

## Quién puede

| Papel | Apunta | Quita | Ve euros |
|---|---|---|---|
| Dueño | Sí | Todo | Sí |
| Encargado | Sí | Todo | No |
| Cocina | Sí | Solo lo suyo | No |
| Atención y editor | No | No | No |

Quien no es el dueño puede escribir lo que pone el albarán, pero no recibe ningún precio. Es la misma regla que en F58.

## Cómo se hacen las cuentas

- Céntimos enteros y sin IVA.
- Lo tirado vale lo que costó: la última compra con precio de ese día o de antes. Si no hay, el precio de la despensa o el coste del plato.
- Si no se sabe el precio, no se suma y se dice. Nada se estima.
- Las pieles, huesos y espinas de limpiar no van aquí: ya cuentan en la receta.

## Piezas

- `commerce/compras.mjs`: las reglas y las cuentas.
- `server/compras.mjs`: `compras`, `compras-apunta`, `compras-quita` y `compras-precio`, en `/api/kitchen`.
- `studio-compras.mjs` y `compras-en.mjs`: la pantalla.
- `supabase/candidates/restaurant_stock_log.sql`: **candidata, sin aplicar**. Quitar un apunte no lo borra: deja de contar y queda quién lo quitó.
- Si la red falla y se repite el envío, no se apunta dos veces.

## Límites

- No es un inventario: no dice lo que queda en la cámara.
- No lee facturas ni albaranes con foto. No conecta con proveedores.
- El precio de la despensa solo se cambia si F58 está encendida.
- Es una hoja por restaurante. No separa varios locales.
- Solo se apunta lo de hoy y lo de ayer.
- Un apunte no se corrige: se quita y se vuelve a escribir.
- No hay limpieza programada de lo antiguo.

## Pruebas

- `tests/compras-pg.mjs`: cuentas, base en memoria, permisos, envíos repetidos y despensa.
- `tests/compras-e2e.mjs`: de 320 a 1280 px, español e inglés, letra ancha, teclado y el Studio.
- `tests/studio-movil-e2e.mjs`: cocina la usa desde el móvil; atención no la ve.

Repaso del 2/1/2027, en la rama de «Tus locales»: el formulario llena el ancho en el ordenador. Probado también con el dedo, a 390 y 320 px en español. En un iPhone de verdad, sin probar.
