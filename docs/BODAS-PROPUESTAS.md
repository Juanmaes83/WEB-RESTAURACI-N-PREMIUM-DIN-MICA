# B33 · Propuestas de una fiesta (2/1/2027)

**Estado: en borrador y dormida.** Sin fusionar, sin SQL aplicado y sin encender. Falta la auditoría de Muse y el sí de Juan.

## Qué añade
«Tu fiesta, antes de pagarla» ya daba un presupuesto con fecha. Ahora ese presupuesto se puede cerrar de palabra:

1. **Extras.** El dueño escribe hasta ocho, con precio por persona o de una vez (un DJ, la barra libre). El cliente los marca y cada uno sale en su línea.
2. **Versiones.** Cambiar algo y guardar crea la versión 2, con su enlace. El enlace antiguo sigue abriéndose y dice que hay una más nueva. Tope: 20.
3. **Aceptar.** Un botón, una pregunta con personas e importe, y «Aceptada el…». El dueño lo ve en el Studio.

## Qué no hace
- No cobra, no reserva mesa, no bloquea la fecha. La página lo dice antes de aceptar.
- No avisa al dueño: el Studio lo dice también. Un aviso real sería otra pieza y otro permiso.
- No guarda quién acepta. Quien tiene el enlace puede aceptar. Es un sí comercial, **no una firma**: no sirve como contrato.

## Cuándo no se puede aceptar
Caducada · con una versión más nueva · con la carta o un extra cambiados de precio o retirados · si el importe de la pantalla no es el guardado · si ya se aceptó otra versión. Lo comprueban el servidor y la base, no solo la página. Dos toques, o dos móviles, dejan un solo sí.

## Qué hay que hacer para verla encendida
Son tres pasos separados, y hoy no se ha dado ninguno por esta pieza:

1. Fusionar.
2. Aplicar `supabase/candidates/restaurant_party_proposals.sql` (va detrás de `restaurant_party_quotes.sql`).
3. Que el local tenga Celebraciones y su dueño marque **«Dejar que elijan extras, guarden versiones y acepten»**. De serie está apagado.

No lleva interruptor propio. Aplicar el SQL no enciende nada para el cliente: solo hace aparecer la casilla en el Studio. Si el dueño la apaga, lo ya aceptado se sigue viendo.

El SQL **cambia una tabla que ya existe**: añade tres columnas a `restaurant_party_quotes`. No toca las filas: un presupuesto antiguo pasa a ser su propia versión 1. La prueba guarda uno antes de aplicarlo y lo abre después.

## Cómo se ha probado
| Prueba | Resultado |
|---|---|
| `tests/propuestas-pg.mjs` (Postgres en memoria) | 18 de 18 |
| `tests/propuestas-e2e.mjs` (Chromium) | 13 de 13 |
| `tests/celebraciones-pg.mjs`, de antes | 27 de 27 |
| `tests/celebraciones-e2e.mjs`, de antes, parte `panel` | 8 de 8 |
| `tests/celebraciones-e2e.mjs`, de antes, parte `fiesta` | 13 de 13 |
| `tests/celebraciones-e2e.mjs`, partes `puerta` y `dedicar` | 5 de 5 y 4 de 4 |
| `tests/celebraciones-e2e.mjs`, parte `libro` | **No pasa en local**: «pasar la página tarda lo mismo» supera su límite en un equipo sin tarjeta gráfica. En el mismo equipo, una rama sin este cambio se queda en el mismo sitio. Lo decide GitHub |

Safari solo se prueba en GitHub. No se ha probado con dos peticiones simultáneas de verdad: la base de pruebas tiene una sola conexión. Lo que impide dos síes es un índice único, y eso sí está probado.

En las pruebas de antes cambian dos líneas: el número de acciones del servidor (14 → 15) y una lectura nueva del Studio que no cuenta como escritura.

Para verla en local: `tu-fiesta.html?propuestas` · Fotos: `docs/capturas/propuestas/README.md`
