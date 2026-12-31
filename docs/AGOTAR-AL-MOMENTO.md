# Agotar un plato al momento (C46)

**Construido y dormido** (31/12/2026). Llave: `AGOTADO_YA_TEST`. Necesita `supabase/candidates/agotado_ya.sql`, que **no está aplicado en ninguna base**.

Se acaba el arroz a mitad del servicio. Cocina abre «¿Se ha acabado algo?», en la bandeja de pedidos o en «Hoy» del móvil, y lo marca. No hay que publicar.

- **Vuelve solo mañana** (a las 5 del local) o **hasta que yo lo devuelva**. Lo primero viene marcado.
- **Lo sabe todo a la vez.** La carta publicada sale de la base por un solo camino. Ahí se le suma lo agotado (`server/agotado.mjs`), así que lo ven la web, el plato por QR, la mesa y el cobro.
- **Quien ya tenía el precio delante tampoco puede pagarlo**: se comprueba otra vez al confirmar. Un cobro que el banco ya había empezado no se corta.
- **Quien tiene la carta abierta** lo ve sin recargar si la Carta que Reacciona está encendida. Si no, al recargar o al intentar pedirlo.
- **Volver a publicar no lo devuelve.** Solo lo hace el equipo o la mañana siguiente.
- **Lo agotado desde el Studio** se enseña bloqueado: se cambia en Mi carta y se publica.
- Pueden el dueño, el encargado, el editor y cocina. Atención al cliente, no.
- Con varios locales, se agota en todos: hoy comparten carta.
- Si la lectura falla, la carta queda como se publicó. Nunca se cae la web.

## Falta

Aplicar la tabla (Juan), encenderlo en el local de prueba y probarlo con un pedido de prueba.
