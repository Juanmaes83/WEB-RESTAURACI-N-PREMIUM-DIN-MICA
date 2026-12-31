# Recogida y entrega (C48)

**Qué es.** Una sección del Studio, en «Día a día», donde el dueño dice desde dónde vende, a qué horas, a qué códigos postales lleva la comida, cuánto cobra por llevarla y a qué ritmo puede cocinar. Era lo que faltaba para poder encender el pago completo ([`PAGAR-COMPLETO.md`](PAGAR-COMPLETO.md)) en un local de verdad.

**Dormida** con `ENTREGA_TEST` (`entrega` en la lista de un local). Apagada no se descarga nada ni aparece la sección. Los locales que ya hubiera siguen guardados.

## Cómo se usa

1. **Tu local**: nombre, dirección y qué hora lleva (Península o Canarias).
2. **¿Cómo pueden pedirte?** Recogerlo, llevarlo a casa o las dos cosas. Si se lleva a casa: cuánto cuesta (0 es gratis) y los códigos postales.
3. **Tu horario de pedidos**: hasta tres turnos por día. Se rellena uno y se copia a toda la semana. Un turno puede pasar de medianoche. De 00:00 a 00:00 es el día entero.
4. **Días especiales**: cerrado u otro horario.
5. **El ritmo de tu cocina**: minutos de preparación, cada cuánto se ofrece una hora, cuántos pedidos caben a la vez y con cuánta antelación se puede pedir.
6. «Guardar». **Cuenta cuando se publica la web**, y así lo dice la pantalla.

Al lado se ve lo que vería un cliente si pidiera en ese momento, con los colores del local y las horas de verdad. Si no puede pedir, dice por qué y cuándo se vuelve a abrir.

Con varios locales, cada uno se guarda por separado. Lo que está a medias en uno espera mientras se mira otro. Un local quitado se puede recuperar en el momento.

## Qué no se ha tocado

Las reglas ya existían y son las mismas: `commerce/locations.mjs`. El pago (`server/quotes.mjs`, `server/pago-completo.mjs`) ya leía de ahí las horas, la zona y la tarifa, y sigue calculando él el importe. Esta pantalla solo escribe en `modules.storefront.locations`.

- El identificador de un local se crea una vez y no cambia, aunque cambie el nombre: los pedidos lo usan.
- Lo que la pantalla no enseña se conserva: coordenadas, platos agotados por local y festivos pasados.
- Con un solo local, la tarifa de la bolsa de la tienda (`modules.storefront.checkout.delivery`), si ya existe, se pone igual que esta. Así no hay dos precios.

## Al encenderla

- Guardar un local también activa lo que ya dependía de tener locales: el buscador de locales de la tienda y pedir desde la mesa. Siguen teniendo su propia llave.
- El horario que se lee en la web (en «Contacto, horario y enlaces») es otro texto. La pantalla lo avisa. No se copia de uno a otro.

## Límites

- No hay pedido mínimo para llevar a casa: el servidor no lo tiene.
- Una sola tarifa por local, igual para todos sus códigos postales.
- Las horas van de 15 en 15 minutos. Una hora distinta ya guardada se conserva.
- El sitio en cada hora se cuenta en el servidor. La vista de al lado no resta los pedidos ya hechos.

## Prueba

`node --import ./tests/support/local-resources.mjs tests/entrega-e2e.mjs` (partes: `reglas`, `studio`, `varios`, `aspecto`, `dormida`; `MOTOR=webkit` para el motor de Safari). En GitHub, «Recogida y entrega».
