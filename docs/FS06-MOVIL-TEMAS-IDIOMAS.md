# FS06 · Móvil, temas e idiomas (ensayo)

Solo con `?tienda=ensayo`. Fuera del ensayo, la barra móvil y la portada siguen como siempre.

## Qué añade

**Tema de marca** (`commerce/theme.mjs`, `modules.storefront.theme` = `{mode, accent, radius}`)
- Modos «Según el dispositivo», «Claro» y «Oscuro». El modo automático sigue `prefers-color-scheme` y cambia en vivo.
- Genera los tokens de fondo, superficie, tinta, texto secundario, línea, acento, texto sobre el acento, acento como texto, foco y radio.
- Garantías calculadas, no supuestas:
  - tinta ≥ 7:1;
  - texto secundario ≥ 4.5:1;
  - el texto del botón elige negro o blanco y queda ≥ 4.5:1;
  - el foco queda ≥ 3:1;
  - el acento usado como texto queda ≥ 4.5:1 (si no llega, se acerca a la tinta).
- Sin tema guardado, la tienda usa los colores del sitio, como antes.
- Studio (Pedido): «Tema de la tienda · ensayo». Permite elegir modo, acento y redondeo, muestra el contraste resultante y tiene «Usar los colores del sitio».

**Barra móvil** (`commerce/mobile-bar.mjs`)
- Amplía la barra existente sin quitarle nada:
  - añade «Inicio»;
  - añade «Pedido», solo si el pedido está activo y con el número de platos;
  - «Carta» lleva a la tienda;
  - «Reservar» y «Visita» siguen igual.
- «Cuenta» no aparece: no hay cuentas de cliente hasta FS14.
- Respeta la zona segura (ya la respetaba).
- Con el teclado virtual abierto (detectado con `visualViewport`) la barra se oculta para no tapar el campo ni el botón. También se oculta con el menú combinado abierto.

**Idiomas** (`commerce/i18n.mjs`)
- Todos los textos de la tienda pasan por `t()`. La clave es el español; si falta una traducción se muestra el español, nunca una clave.
- Español e inglés siguen al selector del sitio. El selector «Idioma de la tienda» también cambia el del sitio en ES/EN.
- **Árabe = demostración** hasta su validación nativa:
  - cambia solo la sección de la tienda (`lang="ar" dir="rtl"`), no el sitio;
  - lleva el aviso «Demostración en árabe pendiente de revisión nativa»;
  - se activa desde el selector o con `?tiendalang=ar`.
- **Inglés aprobado, pero cada texto requiere revisión.** El diccionario está en `commerce/i18n.mjs`.
- RTL:
  - propiedades CSS lógicas (`inset-inline-*`, `padding-inline`, `margin-inline-*`);
  - las categorías van de derecha a izquierda y las flechas se invierten (en RTL, ← avanza), con Inicio/Fin;
  - importes con dígitos latinos (`ar-u-nu-latn`) aislados en `<bdi>`;
  - los nombres de los platos y las fotos no se tocan.
- El diálogo del menú combinado sigue el idioma y la dirección de la tienda. Sus textos internos siguen en español: queda pendiente.

## Criterios (guía FS06) y cómo se prueban

| Criterio | Prueba |
|---|---|
| Cambio de idioma con el pedido lleno sin perder cantidades | e2e: ES → EN → AR con 3 platos en la bolsa, mismas líneas y cantidades |
| Teclado en RTL | e2e: ← / → invertidas, Inicio/Fin, Enter selecciona |
| Números y textos largos | e2e: nombre de 90 caracteres, sin desbordes en ES ni AR |
| Lector | e2e: selector con etiqueta, grupo con nombre, opciones con `lang` |
| Contraste AA | modelo: 7 acentos × claro/oscuro; e2e: contraste medido en pantalla (título, entradilla, nombre, precio, botón, etiqueta) |
| Movimiento reducido | e2e: contexto con `reducedMotion: 'reduce'` |
| Zoom 200 % | e2e: viewport a la mitad (195 px), que es lo que hace el zoom del navegador; la propiedad CSS `zoom` no cambia las media queries y daba un falso desborde |
| Teclado virtual | e2e de la regla (barra oculta con el teclado abierto). La detección real con `visualViewport` hay que probarla en un teléfono: Chromium de escritorio no abre teclado virtual |

## Lo que no hace

- No traduce el resto del sitio al árabe (solo la tienda, como demostración).
- No añade «Cuenta» (FS14) ni cambia la reserva.
- El tema solo afecta a la tienda de ensayo y a sus diálogos, no al resto de la portada.

## Pruebas

- `node tests/fs06-theme-i18n.mjs`: modelo, 7/7.
- `node tests/fs06-movil-e2e.mjs`: e2e, 11/11. También con `FS06_MODE=local` y `QA_DIR=<fuera de Git>`.
- Regresión en serie: modelos FS01–FS05, e2e FS01–FS05, `class32-order-e2e`, `pr-smoke` y `reading-menu-e2e`.
- Workflow: `.github/workflows/food-studio-fs06.yml` (job `movil`).
