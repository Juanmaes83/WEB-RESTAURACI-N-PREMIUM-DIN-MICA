# C12 · Calculadora honesta para la visita (21/12/2026) — en rama, interna, sin fusionar

**Estado:** es la piedra C12, que tiene dos piezas:
- **El resumen semanal (M20):** ya está en #288, «Tu semana», con cada cifra trazable.
- **La calculadora:** es esta PR.

Es una **herramienta comercial de Studio** (desde el 22/12): no hay página pública. Ver «Dentro de Studio».

**No es la calculadora de `feat/legal-cookies-calc`.** Aquella:
- traía cifras por defecto (600 cubiertos de marketplace, 20 ausencias);
- traía una reducción de ausencias **forzada al 20–50 %**;
- traía una cuota propia de 120 €.

Nada de eso entra. La piedra pide que la calculadora «se separe y se decida por su cuenta», sin arrastrarla con lo legal.

## Qué hace (`calculadora-valor.mjs`)

- **Solo los números del local:**
  - mesas que no aparecen al mes;
  - personas por mesa;
  - ticket medio;
  - llamadas sin atender al día.
  **Vacía no da ninguna cuenta.**
- **Supuestos editables a la vista:** recupera entre el 25 % y el 50 % («entre una cuarta parte y la mitad», como el guion de la piedra).
- **Rango prudente, redondeado hacia abajo:** «Entre 5 y 10 mesas al mes».
- **Ingresos asociados** solo si da personas y ticket, rotulados como **estimación**.
- **La cuenta entera,** línea a línea.
- **Las llamadas se cuentan, pero no se convierten en dinero:** no sabemos cuántas eran reservas.
- **Sin precio de Food Studio, sin cifras de otros locales y sin porcentajes prometidos.**

## Validado / Sin probar / Decisión de Juan

**Validado en local (21/12):** `tests/c12-calculadora.mjs` **7/7**. Cubre:
- que sin datos no hay cuenta;
- el rango y el redondeo;
- los supuestos editables y las entradas malas;
- que las llamadas no se convierten en dinero;
- que no hay precio ni cifras ajenas;
- `noindex` y sin enlaces;
- la página en móvil y escritorio.

**Sin probar / lo que no es:**
- **No se ha usado en una visita.**
- **No está calibrada con datos del piloto:** la piedra pide sustituir los supuestos por lo registrado cuando lo haya.
- **No compara con ninguna cuota:** el precio no está decidido.

**Decisión de Juan:**
1. **El texto exacto y los supuestos** que se enseñan (hoy, del 25 % al 50 %).
2. **Si la calculadora de la rama de legal se descarta.**
3. **Cuándo compararla con la cuota (C02).**

## Dentro de Studio, solo con sesión (Lote C, 22/12/2026)

Juan rechazó la página suelta con `?interna=ensayo`. Ahora:

- **Uso:** Studio → **«Herramientas comerciales»** → **Calculadora**. Se abre a pantalla completa; se rellenan los números del local y sale el rango con la cuenta entera. «Cerrar» vuelve a Studio.
- **Misma puerta que la hoja de visita (#294):** `/api/kitchen?herramientas=1`, sesión obligatoria y usuario en `COMERCIAL_USERS`; sin eso, ni la sección ni el JavaScript. El módulo vive en `private/` (no se sirve como archivo).
- Se retiran `calculadora-valor.html` y el interruptor de URL.
- Sin precio de Food Studio, como antes: la prueba lo vigila.
- **Queda a la vista:** el repositorio de GitHub es público; la fórmula se puede leer allí.
- Va apilada sobre #294: se fusiona después de ella.
- Prueba `tests/c12-calculadora.mjs` **8/8**: cuenta, puerta y el recorrido dentro de Studio en móvil y escritorio.
