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

1. Aplicar `supabase/candidates/restaurant_party_proposals.sql` (va detrás de `restaurant_party_quotes.sql`).
2. Fusionar.
3. Que el local tenga Celebraciones y su dueño marque **«Dejar que elijan extras, guarden versiones y acepten»**. De serie está apagado.

No lleva interruptor propio. Aplicar el SQL no enciende nada para el cliente: solo hace aparecer la casilla en el Studio. Si el dueño la apaga, lo ya aceptado se sigue viendo.

El SQL **cambia una tabla que ya existe**: añade tres columnas a `restaurant_party_quotes`. No toca las filas: un presupuesto antiguo pasa a ser su propia versión 1. La prueba guarda uno antes de aplicarlo y lo abre después.

## El SQL: orden, bloqueo y marcha atrás
Corregido tras la auditoría de Muse del 2/1/2027, 14:10 CET. **Sin aplicar.**

**Orden exacto.** Cada paso lleva su propio sí de Juan:

1. Base de ensayo: aplicar, repetir, deshacer y volver a aplicar.
2. Producción: el SQL, con la web de hoy. No lo nota: los presupuestos se guardan y se leen igual.
3. Fusionar el código.
4. Que el dueño marque su casilla.

Nunca la casilla antes que el SQL: el Studio no la enseña hasta que existe. Si el código llegara antes que el SQL, no se rompe nada: la página funciona como hoy.

**Todo o nada.** Va en una transacción. Si algo falla, no queda nada a medias y se puede repetir tal cual. Aplicarlo dos veces no cambia nada la segunda. El archivo lleva su propio `begin` y `commit`: hay que pasarlo entero, sin meterlo dentro de otra transacción.

**Bloqueo esperado.** Breve, y solo de `restaurant_party_quotes`: mientras dura, nadie puede guardar ni abrir un presupuesto. Postgres repasa la tabla una vez y crea dos índices. Si no consigue la tabla en 3 segundos, se rinde y no cambia nada. **El tiempo real no está medido** en una base compartida.

**Antes**, apuntar cuántas filas hay:

```sql
select count(*) from public.restaurant_party_quotes;
```

**Después**, las mismas filas, todas en versión 1 y ninguna aceptada:

```sql
select count(*), count(*) filter (where version = 1), count(accepted_at) from public.restaurant_party_quotes;
```

**Marcha atrás:** `supabase/candidates/restaurant_party_proposals_rollback.sql`. Antes, el dueño quita su casilla. Los presupuestos y sus enlaces siguen; se pierden la versión y el día en que se aceptó. Por eso **se niega si hay alguna aceptada**, salvo que se le diga a sabiendas.

**Un defecto corregido de paso.** La limpieza de siempre borra lo caducado hace más de 90 días. Se habría llevado una boda aceptada para el año que viene. Ahora lo aceptado no se borra. Cambia por eso la función `restaurant_party_quote_save`, que ya está en Producción; la marcha atrás la devuelve a como estaba.

## Cómo se ha probado
| Prueba | Resultado |
|---|---|
| `tests/propuestas-pg.mjs` (Postgres en memoria) | 22 de 22. Incluye fallo a mitad, aplicar dos veces y marcha atrás, comparando tabla, índices, reglas, funciones y permisos |
| `tests/propuestas-e2e.mjs` (Chromium) | 14 de 14. Incluye que el teclado no pierde el sitio cuando llega el precio, ni en un botón ni en la pregunta de aceptar (fallo real, visto en Safari y en Chromium en la batería oficial) |
| `tests/celebraciones-pg.mjs`, de antes | 27 de 27 |
| `tests/celebraciones-e2e.mjs`, de antes, parte `panel` | 8 de 8 |
| `tests/celebraciones-e2e.mjs`, de antes, parte `fiesta` | 13 de 13 |
| `tests/celebraciones-e2e.mjs`, partes `puerta` y `dedicar` | 5 de 5 y 4 de 4 |
| `tests/celebraciones-e2e.mjs`, parte `libro` | **No pasa en local**: «pasar la página tarda lo mismo» supera su límite en un equipo sin tarjeta gráfica. En el mismo equipo, una rama sin este cambio se queda en el mismo sitio. Lo decide GitHub |

Safari solo se prueba en GitHub. No se ha probado con dos peticiones simultáneas de verdad: la base de pruebas tiene una sola conexión. Lo que impide dos síes es un índice único, y eso sí está probado.

En las pruebas de antes cambian dos líneas: el número de acciones del servidor (14 → 15) y una lectura nueva del Studio que no cuenta como escritura.

Para verla en local: `tu-fiesta.html?propuestas` · Fotos: `docs/capturas/propuestas/README.md`

### Un rojo que no era de esta pieza (2/1/2027)

La batería de `45f06eb7` dio un fallo en Safari: `tests/brindis-e2e.mjs`, «la franja». La franja del brindis se ve hasta que faltan 20 segundos y la prueba abría la página con 24. A un Mac cargado le quedaban 4 para cargarla. La prueba abre ahora con 35. No se quita ninguna comprobación ni se toca el brindis. Es el mismo archivo, igual letra a letra, que en la PR 551: al juntarlas no choca.
