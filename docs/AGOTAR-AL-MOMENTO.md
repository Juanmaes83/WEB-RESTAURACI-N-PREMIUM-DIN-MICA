# Agotar un plato al momento (C46)

**Construido y dormido** (31/12/2026). Llave: `AGOTADO_YA_TEST`. Su base, `supabase/candidates/agotado_ya.sql`, está aplicada en Producción desde el 31/12. Nace encendido solo en el local de prueba; en los demás, apagado.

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

Probarlo en Producción con un pedido de prueba, desde un móvil de verdad.

## Un toque que se perdía (2/1/2027)

La bandeja se repinta sola cada pocos segundos. Si pasaba con el dedo puesto en un botón, el botón se borraba debajo y el toque se perdía: «Aceptar», «Listo» o «¿Se ha acabado algo?». Ahora espera a que se suelte, y quien busca un plato o va con el teclado no pierde su sitio. Lo prueba `tests/agotar-al-momento-e2e.mjs`. En el Studio pasaba lo mismo con «Quitar» en varios paneles: se arregla en `app-v4.js` y lo prueba `tests/studio-quitar-e2e.mjs`.
