# Pregúntale a tu restaurante · Ask your restaurant

Lote F, pieza 1. 28/12/2026. Rama `escaparates/lote-f1-tu-semana`. **Dormido** con `INSIGHTS_TEST`; el código impide encenderlo en Producción.

## Qué es

Un panel en el Studio, debajo de «Tu semana». El dueño toca una pregunta y recibe una frase, un dibujo de sus datos y la tabla con las mismas cifras. En español y en inglés.

| Pregunta | Qué contesta | Cuándo se calla |
|---|---|---|
| ¿Qué día flojea? | El día de la semana que menos vende por día abierto, frente a la media de los demás. Se señala si está un 20 % o más por debajo | Menos de 20 pedidos, o menos de 3 aperturas de ese día |
| ¿De qué platos dependo? | Cuántos platos suman la mitad de lo vendido | Menos de 20 pedidos o de 4 platos |
| ¿Qué pesa cada parte de la carta? | El reparto por secciones | Menos de 20 pedidos |
| ¿Qué sale junto? | Pares que se repiten y destacan sobre lo normal | Menos de 20 pedidos con dos platos o más |
| ¿Vuelven? | Cuántos primeros pedidos repiten antes de 30 días | Menos de 60 días de historial o de 10 clientes identificados |
| ¿Qué me deja cada plato? | Lo cobrado sin IVA menos el coste que escribe el dueño | Sin coste escrito |

Mira 8 semanas, hasta la fecha elegida en «Resumen del día». Hoy no entra: va a medias y haría flojo al día en que se mira.

## Reglas que no se saltan

- **Un día cerrado no es un día con cero ventas.** Sale «cerrado» y no baja la media. Un día abierto sin ventas sí cuenta. Si no hay horario puesto, el día queda como «no se sabe».
- El horario es el publicado hoy: no hay registro de horarios antiguos. Si se vendió en un día que figura cerrado, cuenta como abierto.
- **Sin costes no hay margen.** No se estima ninguno. El panel dice que es el margen del plato, no el beneficio.
- **Dónde se escriben (1/1/2027).** Con `COSTES_TEST` encendido, en «Lo que deja cada plato», no aquí. La tabla es la misma. Ver [`COSTE-POR-PLATO.md`](COSTE-POR-PLATO.md).
- **Sin historial no se habla de retorno.** Quien pidió hace menos de 30 días no cuenta como perdido. Solo se puede seguir a quien entra en «Mi cuenta», y se dice cuántos pedidos son.
- «Salen juntos» no quiere decir que un plato haga pedir el otro. Se dice.
- Un pedido web y su reflejo en el TPV cuentan una vez. Una devolución entera sale; una parcial resta.
- Lo que el TPV manda sin decir qué plato es se cuenta aparte y se enseña el porcentaje.
- Si la carta o las ventas no se pueden leer, el panel lo dice y deja repetir.

## Dónde está cada cosa

- `commerce/insights.mjs`: las cuentas. Puras, sin red.
- `server/insights.mjs`: `insights` e `insights-costs` en `/api/pos`, solo para el dueño. Al navegador van las respuestas: ni pedidos sueltos ni clientes.
- `supabase/candidates/owner_insights.sql`: base aplicada en Producción el 31/12. Tabla `owner_costs`, aparte del proyecto publicado para que los costes no salgan en la web, y dos funciones solo para el servidor.
- `studio-insights.mjs`, `insights-en.mjs`: el panel y su inglés. Lo monta `studio-summary.mjs` si el resumen dice `insights: true`.
- `tu-semana.html`, `insights-demo.mjs`: ensayo con datos **ficticios**. Usa las mismas cuentas. `?caso=nuevo`, `sin-horario`, `igual`, `error`, `apagado`; `?pregunta=margin`.

## Pruebas

- `tests/insights-pg.mjs`: 17. Reglas, base en memoria, permisos, otro local y costes fuera de lo publicado.
- `tests/insights-e2e.mjs`: 14 en Chromium y 14 en el motor de Safari. Partes `panel`, `casos`, `studio`.
- Vecinas en verde: resumen semanal, resumen del día, cocina del Studio y Studio móvil.

Dos fallos encontrados al probar y corregidos: la carta publicada se leía en el formato equivocado, y los costes se descartaban diciendo «guardado».

## Falta

- Auditoría de Muse y OK visual de Juan.
- Aplicar la base candidata en el entorno de pruebas, con permiso de Juan. Hasta entonces el panel del Studio dice «Aún no está disponible»; el ensayo sí funciona.
- Probarlo con ventas de un local de verdad y en un móvil de verdad.
