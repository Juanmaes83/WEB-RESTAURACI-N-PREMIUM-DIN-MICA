# FS05 · Menú combinado (ensayo)

Solo con `?tienda=ensayo`. Fuera del ensayo la tienda y el pedido no cambian.

## Qué añade

- **Ofertas** en `modules.composer.combo`: `{enabled, offers:[…]}`. Cada oferta lleva:
  - `id`, `revision`, `name`;
  - `baseMinor`: el precio del menú, en céntimos;
  - `from` / `until` (opcionales);
  - `groups`, cada uno con `id`, `label`, `min`, `max` y `options:[{itemId, variant?, deltaMinor}]`.

  El modelo puro está en `commerce/combo.mjs`: normaliza la oferta, dice si está vigente, valida la elección, calcula el precio y el ahorro y propone sustituciones.
- **Bloque «Menú combinado»** en la portada modular (FS03). Enseña las ofertas vigentes con el botón «Elegir menú». Si no hay ninguna vigente, el bloque no aparece.
- **Constructor accesible** (`commerce/combo-order.mjs`):
  - Es un diálogo modal: atrapa el foco, Escape lo cierra y el foco vuelve al botón que lo abrió.
  - Cada grupo es un `fieldset` con su regla («elige 1»). Se usan radios si se elige uno y casillas si se eligen varios. Esa es la alternativa textual: la bandeja con las fotos apiladas es decorativa (`aria-hidden`).
  - El total se anuncia (`role=status`). El ahorro solo se muestra si de verdad es menor que pedirlo todo por separado.
  - Si falta un grupo, el pedido no se hace: se dice qué falta y el foco va al primer grupo incompleto.
- **Sustituciones que hay que aceptar.** Si un componente no llega para las unidades pedidas (hornada, 5.16), no se añade nada. Se ofrece «Aceptar X en su lugar» y el cambio solo se hace si el cliente lo pulsa.
- **Pedido (Class 32).** El modelo tiene ahora un registro de tipos de línea: `registerLineType`, `lineType` y `consumes`.
  - Una línea con `type` no es un plato. Su adaptador la valida, le pone precio y dice qué platos consume, así que la hornada y lo vendido descuentan por componente.
  - Un menú pierde unidades enteras: nunca queda medio menú.
  - Si un componente deja de poder pedirse, el menú sale de la bolsa entero.
  - Dos composiciones distintas son líneas distintas; la misma composición suma unidades.
  - **Sin adaptador** (fuera del ensayo) la línea se conserva tal cual y no se cobra.
- **Bolsa.** Muestra las elecciones del menú una por línea y el ahorro. «Cambiar menú» reabre el constructor con lo elegido y guarda el conjunto entero sin duplicarlo; «Quitar» lo retira entero.
- **Studio** (Pedido): sección «Menú combinado · ensayo». Permite activar o apagar, crear un menú de ejemplo con platos de la carta y editar las ofertas como JSON validado. Un cambio de contenido sube la revisión de la oferta.

## Lo que no hace (todavía)

- No cobra: el pedido sale como siempre (WhatsApp o enlace), igual que el resto del ensayo.
- No ofrece descuentos combinables ni cupones; eso queda para FS09.
- La caja (`modules.composer.mode='box'`) de Class 35 sigue igual. El menú combinado es una oferta aparte, no sustituye al compositor.

## Pruebas

- `node tests/fs05-combo.mjs`: modelo, 10/10.
- `node tests/fs05-combo-e2e.mjs`: e2e, 13/13. También con `FS05_MODE=local` (sin red externa) y `QA_DIR=<carpeta fuera de Git>` para guardar capturas.
- Regresión en serie, toda en verde:
  - `class32-order-e2e` 68/68;
  - FS01, FS02, FS03 y FS04 e2e;
  - modelos FS01–FS04;
  - `pr-smoke`;
  - `reading-menu-e2e`.
- Workflow: `.github/workflows/food-studio-fs05.yml` (job `combo`).
