# La rueda de los años · Through the years

Lote F, pieza 5. 28/12/2026. Rama `escaparates/lote-f5-rueda`, sobre la del lote B (usa su enganche con Recuerdos). **Dormida** con `RUEDA_TEST`; el código impide encenderla en Producción.

## Qué es

Otra forma de ver los **mismos recuerdos** de Class 23. Una mesa vista desde arriba, un dial de latón con los años grabados y las fotos alrededor, de la más antigua a la más nueva. Se gira y, al tocar una foto, se abre su historia de siempre. En español y en inglés.

## Reglas que no se saltan

- **No se inventa ninguna fecha.** El año sale solo de la fecha que escribió el local, y solo si lleva las cuatro cifras. «Años 90», «década de 1990», «12/3/87» o nada van a «Sin año», al final, con su texto tal cual.
- El Studio dice cuántos recuerdos no tienen año claro.
- La lista y la rueda enseñan los mismos recuerdos, en el mismo orden.
- No se pierde ninguno: los que no tienen foto salen como una nota.
- Solo se publican los recuerdos que el local tiene activados. El Studio recuerda usar fotos propias o con permiso de quien sale.

## Cómo se maneja

| Con | Qué hace |
|---|---|
| Arrastrar, o las flechas de la pantalla | Gira. Al soltar, el impulso decide en qué foto se para |
| ← → | Foto a foto |
| Retroceder y avanzar página | Década a década |
| Inicio y Fin | La primera y la última |
| Botones de década y «Ir al año» | Directo a su primera foto |
| «Ver en lista» | Todos, agrupados por año |

El gesto vertical, del dedo o de la rueda del ratón, sigue moviendo la página.

## Dónde está cada cosa

- `la-rueda-anos.js`: las cuentas (año, orden y saltos). Puro.
- `la-rueda.js`, `la-rueda.css`: la rueda y la lista.
- `la-rueda-web.js`: la une a Recuerdos y al Studio. La casilla escribe `modules.memories.extra = 'years-wheel'`; al quitarla vuelve la presentación de antes. Si la Cuerda está puesta, manda la Cuerda.
- `class23-memories-engine.js`: lee ese campo. Sirve para las presentaciones que vengan después (el tocadiscos y el pasillo).
- `class4-runtime-guard.js`, `server/commerce-http.mjs`: interruptor y carga. Dormida o sin elegir, no se descarga nada.
- `rueda-anos.html`: ensayo con recuerdos **inventados**. `?n=120`, `?sin`, `?lang=en`.
- `tools/rueda-laton.py`: rehace el dial.

## Si algo falla

Si una foto no llega, se lee su texto. Con «reducir movimiento», o en un equipo que no puede seguir la animación, la rueda aparece ya en su sitio. Solo se cargan las fotos cercanas.

## Pruebas

```
node --import ./tests/support/local-resources.mjs tests/rueda-anos-e2e.mjs      # MOTOR=webkit para el motor de Safari
```

20 en Chromium: 4 de cuentas e interruptor, 14 de la página y 2 de la web y el Studio.

## Falta

- OK visual de Juan.
- Probarla en un móvil de verdad.
