# Bucle nocturno del 23/12/2026 · registro

Autorización de Juan (23/12): seguir en bucle con todo lo pendiente. Lo que no se pueda resolver se anota con su bloqueo y se pasa a lo siguiente. Al final, resumen con las decisiones de Juan y los bloqueos.

Siguen en vigor las reglas de siempre:
- nada se fusiona sin la auditoría de Muse y el OK de Juan, por lote;
- nada de Producción ni de migraciones en Producción;
- ni cobros, ni datos reales, ni envíos reales;
- freno de presupuesto de Actions y documentación al día.

El orden es el del prompt de Muse de las 00:16 (ver `BUZON-MUSE.md`).

## 1. P2 · Stripe en modo de prueba — HECHO (en borrador)

- **Validado con evidencia en Stripe de prueba** (`acct_1UnFLh5odAZluPeZ`, `livemode: false`):
  - prueba de 14 días;
  - factura pagada de 49,00 €;
  - impago con la factura abierta, reintento programado y `past_due`;
  - devolución de 49,00 € (la suscripción sigue activa);
  - cancelación.
- **CI sin red:** `tests/billing-ciclo-prueba.mjs`, 7/7 con esos estados reales.
- **Sin probar:**
  - la renovación mensual en Stripe, porque el conector no avanza el reloj de prueba;
  - el webhook de punta a punta en la Preview.
- **Decisiones de Juan:**
  - si una devolución debe quitar el acceso (recomendación: no);
  - la configuración de reintentos de los impagos (recomendación: 4 en 2 semanas y luego cancelar).
- **Detalle:** `STRIPE-FACTURACION-SAAS.md`, sección «Ensayo P2».
