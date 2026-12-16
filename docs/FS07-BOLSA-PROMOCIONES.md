# FS07 · Bolsa, promociones y sugerencias (ensayo)

Solo con `?tienda=ensayo` y con `modules.storefront.checkout` configurado. Sin esa configuración, el cajón del pedido queda exactamente como antes. Fuera del ensayo no cambia nada.

## Configuración

```json
"modules.storefront.checkout": {
  "pickup": true,
  "delivery": { "enabled": true, "feeMinor": 299 },
  "taxPercent": 10,
  "promos": [
    { "code": "MENU5", "kind": "fixed", "valueMinor": 500 },
    { "code": "MIN50", "kind": "percent", "percent": 10, "minSubtotalMinor": 5000,
      "from": "2026-12-01", "until": "2026-12-31", "locationId": "lumina",
      "excludeIds": ["vino-1"], "maxUses": 100, "stackable": false }
  ]
}
```

Todos los importes van en céntimos. Datos ficticios.

## Qué añade

- **Modelo puro** (`commerce/promotions.mjs`):
  - promociones por sede, con fechas, subtotal mínimo, exclusiones, límite de usos y acumulación;
  - por defecto un código no es acumulable;
  - el descuento se calcula sobre lo no excluido y nunca lo supera;
  - el desglose es artículos − descuentos + entrega = total, con el IVA incluido informado pero no sumado;
  - motivos legibles: no existe, caducado, aún no activo, otro local, falta importe (dice cuánto), ya usado, no acumulable, nada aplicable.
- **Canje:** contrato `redeem(code, orderRef)`, idempotente por pedido y con límite de usos.
  - Hay un adaptador en memoria y otro para este navegador.
  - **FS10 lo hará transaccional en el servidor (necesita 05).** Aquí el pedido de prueba consume el código; WhatsApp y el enlace lo mandan como «pendiente de validar por el restaurante».
- **Cajón (Class 32)**, con dos ganchos mínimos en el motor, solo en ensayo: el evento `restaurant:order-paint` y el desglose opcional `adjust` en `orderText`. El módulo `commerce/bag-extras.mjs` añade:
  - «¿Cómo lo recoges?»: recogida o entrega con su precio;
  - «Código promocional» con Enter, mensajes en `role=status` y «Quitar el código X»;
  - el desglose (artículos, descuento, entrega, IVA incluido) y el pie «Total a pagar»;
  - «Para acompañar»: sugerencias (`commerce/suggestions.mjs`) que solo incluyen platos disponibles, fuera de la bolsa y con precio, una por categoría. **Nunca dicen nada de alérgenos**: quien tenga alergias debe mirar la ficha (FS04).
  - Se recalcula al cambiar artículos.
  - La edición del menú combinado ya estaba (FS05, «Cambiar menú»).
- **Simulación, enlace y WhatsApp se conservan.** El mensaje y el pedido de prueba llevan descuento, recogida o entrega, total a pagar e IVA incluido.
- **Bolsa por local, moneda y versión** (`commerce/bag-scope.mjs`): es un contrato para FS09.
  - Hoy la bolsa ya se guarda por local.
  - `scopeKey` da la clave completa.
  - `switchLoss` dice qué se perdería o cambiaría de precio al cambiar de sede (o todo, si cambia la moneda), para pedir confirmación antes.
  - Se aplicará cuando FS09 traiga el selector de sede: hoy no hay varios locales que cambiar.

## Criterios (guía FS07)

| Criterio | Prueba |
|---|---|
| 2 menús de 2190 − 500 + entrega 299 = 4179; recogida = 3880 | modelo y e2e (cajón real: 41,79 € / 38,80 €) |
| Código caducado | modelo y e2e |
| Mínimo incumplido | modelo y e2e («Faltan 6,20 €») |
| Doble canje | modelo (idempotente y límite) y e2e (segundo pedido: «ya se ha usado») |
| No acumulable por defecto | modelo y e2e |
| Recalcular al cambiar artículos | e2e |
| No sugerir un alérgeno como seguro | modelo y e2e (las sugerencias no llevan datos ni textos de alérgenos) |

## Pruebas

- `node tests/fs07-promotions.mjs`: modelo, 10/10.
- `node tests/fs07-bolsa-e2e.mjs`: e2e, 10/10. También con `FS07_MODE=local`.
- Regresión en serie: modelos y e2e FS01–FS06, `class32-order-e2e`, `pr-smoke` y `reading-menu-e2e`.
- Workflow: `.github/workflows/food-studio-fs07.yml` (job `bolsa`).
