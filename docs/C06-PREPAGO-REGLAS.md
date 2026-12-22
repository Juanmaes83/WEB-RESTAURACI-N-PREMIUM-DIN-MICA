# C06 · Prepago opcional con reglas del local (21/12/2026) — en rama, SIMULACIÓN, sin fusionar

**Estado:** es la piedra C06, dentro de M17. Va sobre #290 (reservas extraídas sin legal).
- **No hay cobro real.** La piedra lo prohíbe hasta que la producción, el piloto y lo legal (M16) estén cerrados y la cuenta de pagos esté verificada y en modo activo, que es trámite de Juan.
- Aquí se construye **todo lo que no mueve dinero:** cuándo pide señal el local, qué ve el cliente antes de pagar y qué pasa con la señal en cada caso.

## Qué hace (`prepayment-rules.js` y `prepago.html`)

1. **Reglas por caso, apagadas por defecto.** El local elige:
   - grupos desde N personas;
   - hora punta (también pasada la medianoche);
   - fechas señaladas.
   «Todas las reservas» existe, pero **el panel lo desaconseja en voz alta**, igual que las reglas que lo abarcan casi todo.
2. **Política en una pantalla, antes de pagar:**
   - el importe y por qué se pide;
   - hasta cuándo se cancela con devolución entera;
   - qué pasa si cancela tarde o no viene;
   - que se descuenta de la cuenta si viene;
   - que **Food Studio no cobra comisión sobre la señal** y que cualquier coste del medio de pago se declara aparte.
3. **Resolución automática según la política aceptada,** sin nadie en medio:
   - cancela a tiempo: se devuelve;
   - cancela tarde o no viene: el local se la queda;
   - viene: se descuenta.
4. **Un movimiento por señal:** reintentar no duplica. Queda registrado (en el navegador, simulado).
5. **Lo que se enseña son huecos, no cobros:** reservas con señal completadas, ausencias cubiertas, cancelaciones tardías y devoluciones automáticas, rotuladas como **simulación**.

## Validado / Sin probar / Decisión de Juan

**Validado en local (21/12):**
- `tests/c06-prepago-reglas.mjs`: **10/10**. En la lógica cubre:
  - apagado por defecto;
  - cada regla, con sus bordes;
  - los avisos;
  - el texto de la política;
  - la resolución en el límite exacto del plazo;
  - que no se duplica;
  - que el código **no tiene `fetch`, proveedor ni tarjeta**.
- En Chromium, móvil y escritorio, recorre la página de punta a punta: sin errores, sin desbordar y con las reglas guardadas tras recargar.
- `tests/operations.mjs` 9/9; sin nada de legal en la página.
- **Defecto visto en la captura y corregido:** los campos dentro de una casilla salían de 20 px.

**Sin probar / lo que no es:**
- **No hay cobro, autorización, devolución real ni recordatorios.** Todo se guarda en el navegador.
- Las reglas no están en la base ni unidas al libro de #291.
- Prepago real: Stripe en modo prueba, solo cuando lo legal esté publicado y Juan lo autorice.

**Decisión de Juan:**
1. **Cuenta de pagos:** verificación y paso a modo activo (trámite suyo).
2. **Plantilla de política de cancelación,** con revisión legal en M16.
3. **Valores de ejemplo:** 10 €/persona, 24 h y grupos desde 8. No son recomendaciones.
4. **Si las reglas pasan a la base** junto al libro de reservas (#291).

## Dormida en Producción (Lote D, 22/12/2026)

- Va sobre #290 y hereda su interruptor `?reservas=ensayo` (apagado por defecto). Sin él, `prepago.html` se oculta y las reglas no arrancan ni guardan nada (prueba en navegador).
- Sin migración, sin red y sin cobros: simulación local.
