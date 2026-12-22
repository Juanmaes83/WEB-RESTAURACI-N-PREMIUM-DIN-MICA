# M15 · Etiqueta NFC de mesa (en rama, 21/12/2026)

**Estado:** M15 es de la fase 5. Se adelanta en rama, **apilada sobre M03 (#282)** y sin fusionar («sigue con fichas», 21/12). C04 la deja como «piedra aparte» que requiere el QR dinámico.

**No toca la base de datos ni el servidor:** solo el panel «QR de mesa» de Studio.

## Qué hace
- **En Studio → QR de mesa,** cada mesa tiene un botón más:
  - **con Chrome en Android** (Web NFC): «Grabar etiqueta NFC». Se acerca una etiqueta y se graba un único registro de dirección con **la misma dirección fija que su QR** (`/q.html?c=<código>&r=<local>`);
  - **en otro navegador:** «Copiar dirección para NFC», para grabarla con cualquier app de NFC. Sin portapapeles, la enseña para copiarla a mano.
- **Una sola dirección para QR y NFC.** Cambiar el destino desde Studio (carta, opinión, club o pantalla de mesa con #284) vale para las dos, sin volver a grabar la etiqueta.
- **Mensajes claros:** grabada, sin permiso de NFC, no se acercó ninguna etiqueta (30 s) o no se pudo grabar.
- **No bloquea la etiqueta** (no usa `makeReadOnly`): se puede volver a grabar.

| Pieza | Archivo |
|---|---|
| `nfcWrite` y botón por mesa | `studio-qr.mjs` |
| Pruebas | `tests/m15-nfc-ui.mjs` y `.github/workflows/m03-qr.yml` |

## Validado / Sin probar / Decisión de Juan

**Validado en local (21/12):**
- `m15-nfc-ui` 7/7:
  - el contrato de `nfcWrite`: sin Web NFC, un registro de dirección, y permiso, tiempo agotado y fallo distinguidos;
  - el panel en Chromium móvil con Web NFC **simulado**: graba la dirección de esa mesa, avisa de que vale para QR y NFC, y explica la falta de permiso;
  - sin Web NFC, ofrece copiar.
- Sin cambios: `m03-qr-ui` 14/14 y Studio completo (e2e).

**Sin probar:**
- **una etiqueta real con un Android real.** Web NFC no existe en el Chromium de las pruebas;
- qué etiquetas sirven (por ejemplo NTAG213/215) y su lectura en iPhone, que lee NFC pero no graba desde la web.

**Decisión de Juan:**
1. **Contar NFC aparte del QR.** Hoy un toque NFC cuenta como un escaneo más de la mesa, sin distinguirlo. Separarlo exige un dato más en la base de M03.
2. **Si se vende la etiqueta física** (proveedor, precio, placa con QR y NFC como la de Coloz) o solo se ofrece grabarla.
3. **Bloquear la etiqueta tras grabarla:** evita que la reescriban, pero ya no se podría corregir.

## Dormida en Producción (Lote B, 22/12/2026)

- El botón NFC vive dentro del panel «QR de mesa» de M03, que solo se monta con `RESTAURANT_QR_TEST=1` (apagado por defecto y nunca en Producción). Sin él, no hay botón ni panel.
- Sin migración propia: usa la candidata de M03, que no se aplica al fusionar.
