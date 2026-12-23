# Qué se puede enseñar y qué no se debe prometer · lista cerrada (23/12/2026)

Para la demo con inversores y colaboradores ([`DEMO-INVERSORES-23-12.md`](DEMO-INVERSORES-23-12.md)). Fuente: [`QUE-FALTA-22-12.md`](QUE-FALTA-22-12.md), los ensayos en Preview y `main` en `a95082a`.

## Se puede enseñar (funciona hoy en la Preview de la demo, con datos ficticios)

- Web pública del local con carta, alérgenos, reservas y visita.
- «Monta tu plato» (M13), con precio y alérgenos que se recalculan.
- Opinión tras la visita con caritas (M07), igual para todos.
- Páginas de ensayo de reservas y prepago (M17).
- Studio: alta desde la carta (M04) con revisión plato a plato y editor de «Platos para montar» (M13).
- Facturación del SaaS en Stripe **de prueba**, de punta a punta (con Juan con sesión).
- Que lo nuevo está apagado en Producción y se enciende por local.

## Se puede contar, pero no enseñar en vivo

- QR por mesa, llamar al camarero y lista de espera: probados en Preview el 22/12, pero sus tablas no están en el sandbox ahora.
- Paneles del Studio con sesión de dueño (QR y NFC, avisos de mesa, libro de reservas, club, resumen semanal): rutas probadas, sin ensayo con sesión real.
- Métricas del dueño (clientes que vuelven, reactivación, resumen): probadas solo con datos de prueba en CI.

## Mapa de lo que falta (fichas «En desarrollo», #317, en borrador)

- Cuando #317 se fusione y Juan lo encienda en la Preview de la demo, el Studio enseña una pestaña «Servicios» con seis fichas: reservas desde la web, pedir desde la mesa, barra y cocina, WhatsApp e Instagram, vídeo de platos, y dominio y correo.
- Cada una dice, en pequeño, «En desarrollo». Se enseñan como lo que son: servicios que estamos preparando, sin fecha.

## No prometer

- **Precio:** no hay precio decidido. Hay tres juegos distintos: 49/99/199 € (catálogo de Stripe de prueba), 19/39/69 € y 29/49/79 € (hoja de visita, «provisional»). Hablar de «rango por decidir», sin cifras.
- **Fechas de lanzamiento o de piloto:** falta el local piloto, la aceptación en un local real y el soporte.
- **Cobros reales:** Stripe está solo en modo de prueba; la cuenta real no está activada.
- **Legal:** las páginas legales y de cookies no están publicadas; faltan los datos del titular (M16).
- **Nombre y dominio definitivos.** «Food Studio» es un nombre de trabajo y LÚMINA es un local ficticio.
- **Reserva pública (M19), WhatsApp e Instagram (M12), captación (M11) y vídeo desde foto (M14):** solo diseño, o bloqueadas por decisiones o cuentas.
- **Lector de fotos de cartas (M04) con cartas reales:** no se ha medido con cartas de un local de verdad.
- **«Repetir mi pedido» (M09) y pedido completo:** no hay pedidos reales en el sandbox; el pedido por mesa y el estado por barra y cocina no existen.
- **Dominios propios por local (M21/#255):** solo diseño.
- **Clientes o restaurantes usando el producto:** no hay ninguno.

## Antes de enseñarlo a alguien de fuera

- La Preview está protegida: cada enlace de acceso caduca en 23 h y se pide en el chat.
- El repositorio es **público** ahora mismo: decisión de Juan volver a hacerlo privado antes de compartir nada con terceros.
