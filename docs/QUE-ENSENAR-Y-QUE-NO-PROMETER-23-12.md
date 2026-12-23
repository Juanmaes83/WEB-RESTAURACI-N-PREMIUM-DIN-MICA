# Qué se puede enseñar y qué no se debe prometer · lista cerrada (23/12/2026)

Para la demo con inversores y colaboradores ([`DEMO-INVERSORES-23-12.md`](DEMO-INVERSORES-23-12.md)). Es una demo en Preview con datos ficticios, no el producto en Producción. Fuente: [`QUE-FALTA-22-12.md`](QUE-FALTA-22-12.md), los ensayos en Preview y `main` en `a95082a`.

## Se puede enseñar (funciona hoy en la Preview de la demo, con datos ficticios)

- Web pública del local con carta, alérgenos, reservas y visita.
- «Monta tu plato» (M13), con precio y alérgenos que se recalculan.
- Opinión tras la visita con caritas (M07), igual para todos.
- Páginas de ensayo de reservas y prepago (M17).
- Studio: alta desde la carta (M04) con revisión plato a plato y editor de «Platos para montar» (M13).
- Que lo nuevo está apagado en Producción y se enciende por local.

## Se puede contar, pero no enseñar en vivo

- **Precio (decisión de Juan, 23/12 11:15):** 29/49/79 €/mes, sin comisiones ni alta. Es el precio provisional del 21/12, que vale como precio actual. Faltan el IVA, la permanencia y qué módulos entran en cada plan.
- **Soporte (Juan, 23/12 11:16):** correo en días laborables, WhatsApp en horario comercial y urgencias en el plan alto. Es el plan; el correo y el WhatsApp de soporte todavía no existen (falta dominio y número).
- **Facturación del SaaS:** probada en Stripe **de prueba** (alta, renovación, impago, devolución y baja) en otra Preview. El Checkout no se enseña: no está ensayado en la de la demo (Muse, 10:56).
- QR por mesa, llamar al camarero y lista de espera: encendidos en la Preview de la demo y con sus tablas en el sandbox (23/12 tarde), pero **sin ensayar todavía con la sesión del dueño**: enseñarlos solo después de ensayarlos.
- Paneles del Studio con sesión de dueño (QR y NFC, avisos de mesa, libro de reservas, club, resumen semanal): rutas probadas, sin ensayo con sesión real.
- Métricas del dueño (clientes que vuelven, reactivación, resumen): probadas solo con datos de prueba en CI.

## Mapa de lo que falta (fichas «En desarrollo», #317, fusionada y dormida)

- #317 está en `main`, dormida en Producción y **encendida en la Preview de la demo** (orden de Juan: todo encendido). Allí el Studio enseña una pestaña «Servicios» con seis fichas: reservas desde la web, pedir desde la mesa, barra y cocina, WhatsApp e Instagram, vídeo de platos, y dominio y correo.
- Cada una dice, en pequeño, «En desarrollo». Se enseñan como lo que son: servicios que estamos preparando, sin fecha.

## No prometer

- **Una oferta cerrada:** el precio es 29/49/79 €/mes, pero sin IVA, permanencia ni módulos por plan decididos. El catálogo de Stripe de prueba aún tiene 49/99/199 € y no se enseña. La estimación 19/39/69 € nunca se aprobó.
- **Fechas de lanzamiento o de piloto:** falta el local piloto, la aceptación en un local real y el soporte.
- **Cobros reales:** Stripe está solo en modo de prueba; la cuenta real no está activada.
- **Legal:** las páginas legales y de cookies no están publicadas; faltan los datos del titular (M16).
- **Nombre y dominio definitivos.** «Food Studio» es un nombre de trabajo y LÚMINA es un local ficticio.
- **Reserva pública (M19), WhatsApp e Instagram (M12), captación (M11) y vídeo desde foto (M14):** solo diseño, o bloqueadas por decisiones o cuentas.
- **Lector de fotos de cartas (M04) con cartas reales:** no se ha medido con cartas de un local de verdad.
- **«Repetir mi pedido» (M09) y pedido completo:** no hay pedidos reales en el sandbox; el pedido por mesa y el estado por barra y cocina no existen.
- **Dominios propios por local (M21/#255):** solo diseño.
- **Clientes o restaurantes usando el producto:** no hay ninguno.
- **Permisos por perfil en el Studio (#257):** en borrador; no está en `main` ni en la Preview de la demo. Se puede contar como «en revisión», no enseñar.

## Antes de enseñarlo a alguien de fuera

- La Preview está protegida: cada enlace de acceso caduca en 23 h y se pide en el chat. El del 23/12 tarde (alias fijo de la rama) caduca el **24/12 a las 15:19** y se ensayó 9/9; está en el chat, no aquí.
- El repositorio es **público** ahora mismo. Juan (23/12 11:15) lo quiere privado, pero lo deja público por ahora para no pagar GitHub. Por eso: **no se comparte el enlace del repositorio con nadie de fuera**, y las capturas y el registro de los ensayos se quedan fuera del repo.
