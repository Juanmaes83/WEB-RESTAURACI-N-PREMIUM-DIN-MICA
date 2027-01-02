<!-- Título: F54 · Tus locales. Base: main. Rama: studio/tus-locales. En borrador. Abrir cuando cierre la #546. Cada cuenta añade su firma. -->

## F54 · Tus locales

**Borrador y dormida** (`LOCALES_TEST`). Va encima de la #546. No fusionar.

- Quien lleva varios locales los ve todos en una pantalla, al entrar en el Studio.
- Cada local sale con lo suyo. Los datos no se mezclan.

**Base:** `supabase/candidates/restaurant_venues.sql`, sin aplicar.

**Capturas:** `docs/capturas/tus-locales/`, 9, con datos ficticios.

**Trae además tres arreglos de errores que ya estaban en `main`:**

- Pagar completo: solo salían 48 horas para elegir en total. Ahora salen todas las de los días que acepta el local.
- Studio: «Quitar» perdía el toque justo después de escribir, en seis paneles.
- Bandeja de pedidos: si se repintaba con el dedo puesto, el toque se perdía.

**Y el repaso de aspecto** de Rondas y Compras que pidió Muse (2/1/2027, 11:53 CET), con capturas nuevas en `docs/capturas/rondas-de-mesa/` y `docs/capturas/compras-mermas/`.

**Sin probar:** Safari y Firefox fuera de la batería oficial, cuenta real y móvil real. Detalle en `docs/TUS-LOCALES.md`.
