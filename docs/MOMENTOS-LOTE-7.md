# Momentos · lote 7: ensayo de «Un Solo Mantel»

28/12/2026, con **OK visual de Juan** el mismo día. Orden de Juan: empezar por un ensayo pequeño, en Preview dormida. Es la idea E5 de [`IDEAS-MOTION-27-12.md`](IDEAS-MOTION-27-12.md), la de más riesgo de las 23. **Dormido:** solo se enciende con `HEROES_WOW_TEST=1` y nunca en Producción.

Página: `momentos-mantel.html` (`noindex`, datos ficticios). Nada se envía.

## Qué es

Ana y Leo están en la misma mesa. Cada móvil tiene sus platos sobre un trozo de mantel y media vela apagada en el borde. Al juntar los móviles, la tela es una, la vela se enciende y hay un solo pedido.

- **Un plato pasa de una pantalla a otra** arrastrándolo o lanzándolo. En la unión se ve medio en cada móvil.
- **La posición dice de quién es.** En tu móvil, para ti. Sobre la unión, para compartir. El pedido sale agrupado así.
- **Se cierra una sola vez**, cuando los dos dicen «Estoy listo» con la misma mesa delante. Si algo cambia, hay que repetirlo.

## Qué demuestra y qué no

**Demuestra** que las reglas aguantan una red mala. Se prueban 300 mesas al azar, con 2 y 3 móviles, perdiendo una de cada cuatro señales, repitiendo otras y desordenándolas: todos acaban viendo lo mismo y sale un único pedido.

**No demuestra que funcione entre dos móviles de verdad.** Los dos «móviles» son dos ventanas aisladas del mismo navegador. Para unir teléfonos distintos falta un servicio en directo que hoy el producto no tiene.

## Reglas de la mesa (`momentos-mantel-datos.js`)

- Cada móvil guarda la mesa entera y la repite cada segundo. Un aviso perdido lo arregla el siguiente.
- Si dos personas cogen el mismo plato, se lo queda una y la otra lo lee: «Leo lo cogió antes».
- Si un móvil se cae, el otro lo ve a los 5 segundos y no puede cerrar sin él. Al volver, sigue donde estaba. Si se separan a propósito, no se le espera.
- Lo que llega de otro móvil se comprueba. El nombre y el precio salen siempre de la carta del local, nunca del mensaje.
- Los alérgenos son de ejemplo y la ficha manda confirmarlos en sala.
- Todo se puede hacer sin arrastrar: tocar el plato abre «Pasar a Leo», «Poner al centro» y «Quitar». También con teclado (flechas y Supr) y con movimiento reducido.

## Fotos

Ninguna nueva. Usa los dos manteles y la vela de `momentos-horas-grupos`, la mesa de madera y ocho platos cenitales de la biblioteca.

## Pruebas

`node tests/momentos-mantel-e2e.mjs`: 23 comprobaciones por bloques (`datos`, `dormido`, `mesa`, `red`, `movil`). Pasa en Chromium y en WebKit (motor de Safari). En Chromium, el paso de un plato en móvil se hace con toques de dedo simulados. Siete roturas a propósito en las reglas hacen fallar la prueba. En CI corren en `momentos.yml`.

Fallos encontrados al construirlo, ya arreglados: un plato movido por otro quedaba bloqueado; coger un segundo plato dejaba el primero en el aire; los platos propios saltaban al juntar o al perder la conexión; la pantalla se desplazaba sola al cerrar.

## Qué falta para usarlo en una mesa real

1. **Servicio en directo** entre teléfonos. El canal está separado de las reglas, así que se cambia una pieza. Hay que elegirlo y ver su coste.
2. **Entrar en la mesa** con el QR que ya existe, con un código que caduque y que nadie de fuera pueda adivinar.
3. **Saber en qué lado está cada móvil.** Un teléfono no lo sabe: habrá que preguntarlo o que cada uno toque el borde por el que se une.
4. **Que el servidor mande en el pedido:** precios, agotados y cierre único. Aquí lo deciden los propios móviles.
5. Probarlo con dos teléfonos de verdad (iPhone y Android). No se ha hecho. Tampoco en Firefox.

H8 «El Hilo de Humo» y E6 «El Escaparate que Obedece», del mismo lote, siguen pendientes: necesitan fotos nuevas.
