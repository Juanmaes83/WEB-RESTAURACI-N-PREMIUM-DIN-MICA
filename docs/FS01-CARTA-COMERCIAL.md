# FS01 · Carta comercial (Food Studio)

Estado: **ensayo**, solo con `?tienda=ensayo`. Sin cobros, sin pedidos y sin llamadas a servidor. Guía de origen: `docs/FOOD-STUDIO.md` (PR #199), sección 4.

## Qué añade

Es una sección «Pide en un momento» que aparece después de la portada. Incluye:

- un buscador con etiqueta, que no distingue tildes ni mayúsculas;
- categorías con texto e icono;
- un contador que se anuncia a los lectores de pantalla;
- tarjetas con la foto en proporción fija, el precio y el botón de favorito.

Cada tarjeta abre la **ficha compartida** (Class 21, `RestaurantProductDetail.open(id)`). La compra la sigue haciendo el Pedido (Class 32) dentro de esa ficha.

## Qué no cambia

**Archivos existentes.** Se añaden 10 líneas a `class4-runtime-guard.js` y no se borra ni se modifica nada más.

**Sin el parámetro `?tienda=ensayo`:**
- no se descarga nada de `commerce/`;
- la portada, la navegación y las reservas quedan exactamente igual.

La prueba e2e verifica las dos cosas.

**Datos.** Usa los mismos datos que ya administra el Studio: los platos, las pizzas de la órbita (si están activas), la Bodega, las traducciones y `modules.order`, que incluye los agotados y las variantes. No se crea ningún editor nuevo ni se duplica ninguna función.

**Convivencia.** Funciona junto a `?carta=lectura` sin interferir.

## Archivos

| Archivo | Papel |
|---|---|
| `commerce/catalog.mjs` | Modelo puro con `buildCatalog`, `filterCatalog`, `formatPrice` y `normalizeText`. Importes en céntimos enteros, solo para mostrarlos. No modifica la configuración del Studio. |
| `commerce/storefront.mjs` | Interfaz de la tienda. Se repinta con `restaurant:config-applied` y conserva el foco por id; si el plato desaparece, el foco pasa al título. `RestaurantStorefront.unmount()` retira la sección y sus listeners. |
| `commerce/styles-commerce.css` | Estilos, todos dentro de `.fs-store`. Una columna por debajo de 340 px, dos en móvil y hasta cuatro en escritorio. |
| `tests/fs01-catalog.mjs` | Pruebas del modelo, 12/12, con los locales A y B. |
| `tests/fs01-storefront-e2e.mjs` | Recorrido en Chromium, 16/16. Se ejecuta con red y con `FS01_MODE=local`, que solo permite recursos del servidor local. |
| `.github/workflows/food-studio-fs01.yml` | CI propia: ejecuta las pruebas del modelo y la e2e en los dos modos. |

## Reglas del contrato

- **Bloques de la vista.** La vista expone `{locationId, revision, currency, ok, errors, categories, items}`.
- **Precios.** Un plato sin precio muestra «Consultar». Un precio 0 explícito es un precio válido y no se trata como «Consultar». Con variantes se muestra «Desde» y el precio menor.
- **Estados.** Un plato apagado no aparece. Un plato agotado conserva su tarjeta, pero no se puede comprar.
- **Identificadores.** Si un id se repite dentro de un mismo local, la carta no se publica y aparece un aviso.
- **Categorías.** Una categoría sin nombre se agrupa en «Platos». Las bebidas se agrupan en «Bodega». El id de categoría es estable y no depende de la traducción.
- **Datos por local.** El local se identifica por `brand.name`. La búsqueda se guarda en `sessionStorage` y los favoritos en `localStorage`, ambos por local y sin datos personales.

## Cómo probar

```sh
node tests/fs01-catalog.mjs
node tests/fs01-storefront-e2e.mjs
FS01_MODE=local node tests/fs01-storefront-e2e.mjs
QA_DIR=<carpeta fuera de Git> node tests/fs01-storefront-e2e.mjs   # capturas a 390 y 1440
```

Para revisarlo a mano, añade `?tienda=ensayo` a la URL de la vista previa o de producción, una vez integrado.

## Vuelta atrás

Basta con quitar el parámetro. Para retirar el código, se revierten las 10 líneas de `class4-runtime-guard.js` y se borra la carpeta `commerce/`.

## Siguiente

FS02: catálogo administrable que amplía los editores del Pedido.
