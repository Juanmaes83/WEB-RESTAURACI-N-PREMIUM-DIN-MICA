# Pagar completo: hora, entrega y puntos (C10)

**Estado (30/12/2026):** construido y probado, **dormido** con `PAGO_COMPLETO_TEST`. Su tabla está en Producción desde el 31/12. Falta probarlo con una cuenta de prueba real de Stripe.

## Qué ve el cliente

Pulsa «Pagar online» en su bolsa y pasa por tres pasos, con los colores y la letra del local.

1. **¿Cómo lo quieres?** Recogerlo o que se lo traigan, con la tarifa a la vista. A domicilio, su dirección. Después la hora: «Lo antes posible» o una de las libres.
2. **¿A nombre de quién?** Nombre, correo y, si quiere, teléfono.
3. **Tu pedido.** Cuándo, dónde, los platos y el total. Si es del club, gasta sus puntos ahí. También su cupón. Y paga.

Está en español y en inglés. Lo escrito no se guarda en el teléfono.

## Reglas

- **El importe lo calcula el servidor.** Cada cambio pide un presupuesto nuevo. Se cobra el que se ha visto; si algo cambia, se enseña y no se cobra solo.
- **La nota para cocina llega** (31/12). Antes se perdía al pagar online: el cliente escribía «sin cebolla» y cocina no lo veía. Ahora se juntan las notas de cada plato y la del pedido, el cliente las lee antes de pagar y salen en la bandeja como «Nota». Vale para las dos ventanas de pago. Se borra con los datos del cliente. El nombre escrito en la bolsa ya no se pide dos veces.
- **Horas:** solo salen las libres, según el horario, la preparación, el cupo y los días que admite cada local.
- **Entrega:** la tarifa y los códigos postales son los del local. El código se comprueba en el primer paso, sin enseñar la lista.
- **Puntos:** 100 puntos son 5 €. Solo descuentan platos, no la entrega. Siempre quedan al menos 0,50 € por cobrar. Se pueden juntar con un cupón. En la mesa no se gastan.
- **Los puntos salen de la cuenta al ir a pagar,** en la misma operación que confirma el presupuesto. Con puntos, la página del banco caduca pronto. Si no se paga, o se devuelve el dinero, vuelven solos la siguiente vez que se mira la cuenta: en poco más de una hora (hasta 71 minutos).
- **Sin sesión** se ofrece entrar en «Mi cuenta». Desde allí, «Volver a tu pedido» solo enlaza a esta misma web.

## Piezas

| Qué | Dónde |
|---|---|
| La ventana | `pago-completo.mjs`, `pago-completo.css` |
| El cobro, el mismo de siempre | `pagar()` en `online-checkout.mjs` |
| Quién decide qué ventana se abre | `class32-order-engine.js` (dormido o sin respuesta: la de siempre) |
| Opciones: locales, horas, tarifa y puntos | `server/pago-completo.mjs`, acción `pago-opciones` de `/api/quotes` |
| Cuentas | `commerce/locations.mjs`, `commerce/promotions.mjs`, `commerce/quote.mjs` |
| Gastar y devolver puntos | `supabase/candidates/checkout_points.sql`, aplicada en Producción el 31/12 |

Sin esa tabla, la hora y la entrega funcionan y los puntos no se ofrecen.

## Pruebas

`tests/pago-completo-pg.mjs` (servidor, contra Postgres en memoria) y `tests/pago-completo-e2e.mjs` (recorrido, casos, aspecto y bolsa; Chromium y Safari). El banco es de mentira en las dos.

## Qué falta

- **Pantalla «Recogida y entrega» en el Studio.** Hoy el dueño no puede poner desde el Studio sus locales, horas, zonas ni tarifa. Sin eso no se puede encender para un local real.
- ~~Aplicar `checkout_points.sql`.~~ Hecho el 31/12.
- Probar con Stripe de prueba real y con un móvil de verdad.
