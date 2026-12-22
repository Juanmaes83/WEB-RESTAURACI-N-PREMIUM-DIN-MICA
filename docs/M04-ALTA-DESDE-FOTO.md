# M04 · Alta de local desde la foto de su carta (22/12/2026) — primer tramo, en rama

**Ficha:** M04 del documento madre (fase 2). «Hecho cuando…» un local queda dado de alta en una sola sesión, con alérgenos revisados por una persona y QR funcionando. **Este tramo no lo cumple todavía:** es la base del flujo.

## Qué hay en este tramo

`commerce/menu-draft.mjs`, un modelo puro que convierte el texto de una carta en un borrador revisable:
- **Lectura** (`parseMenuText`): secciones, platos, descripción (en la misma línea tras « - » o en la línea siguiente) y precio en céntimos (`9,50 €`, `18,50€`, `11 €`, `7,50`).
- **Nada se inventa:**
  - un precio que no se lee queda `precio-ilegible`, sin rellenar;
  - «según mercado» o «del día» queda `plato-del-dia`;
  - dos precios en la línea (precio tachado) quedan `varios-precios` con los dos;
  - un plato que sale dos veces queda `repetido`.
- **Foto mala:** si menos de la mitad de los platos tiene precio legible, el flujo dice «Mejor otra foto…» y bloquea la publicación.
- **Alérgenos:** todos nacen «sin confirmar», vacíos. La persona revisora los confirma plato a plato o los deja marcados de forma visible («sin-confirmar-visible»). Nunca se adivinan.
- **Fecha de la carta:** sin ella no se publica, para no publicar precios viejos.
- **Revisión** (`review`): renombrar, corregir precio, confirmar precio, alérgenos, quitar un plato y marcar «del día». Nunca muta el borrador.
- **`blockers`:** lista de lo que falta, plato a plato. Los repetidos se calculan sobre lo que queda: quitar o renombrar el duplicado lo resuelve.
- **`toCatalog`:** paso a FS02 con todos los platos en estado `draft`, **invisibles al público**. Publicar es otro paso, explícito y con `blockers` vacío.

## Validado / Sin probar / Decisión de Juan

**Validado en local (22/12):** `tests/m04-borrador-carta.mjs` **6/6** sobre una carta ficticia de 10 líneas con todos los casos de la ficha:
- precio ilegible («2l,00»);
- plato del día;
- precio tachado;
- repetido;
- descripción en la línea siguiente;
- foto mala;
- fecha;
- alérgenos sin confirmar;
- paso a FS02 en borrador.

**Sin probar / lo que no es:**
- **No lee fotos todavía.** Falta el lector de texto (OCR). La entrada de hoy es el texto de la carta, pegado o de cualquier lector. Se vende como «alta en una sesión, sin teclear tu carta» solo cuando exista ese paso; nunca como «alta automática».
- **No hay pantalla de revisión en Studio** ni QR al publicar: el modelo ya da todo lo que esa pantalla necesita.
- Cartas manuscritas, a dos columnas o con fotos: sin probar.
- Sin medir el tiempo de foto a ficha publicada ni las correcciones por carta (métricas de la ficha).

## Siguiente paso propuesto (REA + SCULPT)

- **Lector de texto, piedra candidata:** `tesseract.js` (Apache-2.0, en el navegador; la foto no sale del dispositivo). Solo entraría la lectura; el borrador sigue siendo este modelo.
- **Alternativa:** un servicio externo de lectura (con coste y datos fuera).
- **Pantalla de revisión en Studio:** una fila por plato, marcas en color, «confirmar precio», alérgenos con los 14 de la UE (los de M13) y «publicar» deshabilitado mientras `blockers` no esté vacío.

## Decisión de Juan

1. **Lector de texto:** `tesseract.js` en el navegador o un servicio externo (coste y privacidad).
2. **Primera carta real del piloto** con la que medir la sesión de alta.
3. Auditoría de Muse y OK para fusionar este tramo.
