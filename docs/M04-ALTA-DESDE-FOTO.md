# M04 · Alta de local desde la foto de su carta (22/12/2026) — modelo y pantalla de revisión, en `main` (dormida)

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
- **`blockers`:** lista de lo que falta, plato a plato.
  - Los repetidos se calculan sobre lo que queda: quitar o renombrar el duplicado lo resuelve.
  - Un nombre con restos del precio leído (por ejemplo «Ensalada 2l,00») bloquea hasta que se corrige.
- **`toCatalog`:** paso a FS02 con todos los platos en estado `draft`, **invisibles al público**. Publicar es otro paso, explícito y con `blockers` vacío.

## Pantalla de revisión en el Studio (segundo tramo, 22/12)

**Dónde:**
- `commerce/menu-draft-studio.mjs`, bloque «Alta desde la carta · ensayo» del panel **Pedido**.
- Solo aparece con `?tienda=ensayo`, igual que el catálogo FS02 y el menú combinado FS05. En la web normal no existe.
- Se carga al abrir el Studio (`commerce/storefront.mjs`). Los estilos están en `commerce/styles-commerce.css`.

**Flujo:**
1. Se pega el texto de la carta y se pulsa «Leer la carta».
2. Si la lectura es mala, lo dice y pide otra foto.
3. Una tarjeta por plato, con nombre, precio en euros y descripción, sus marcas y estos botones:
   - «Precio correcto»: se oculta en los platos «del día»;
   - «Es del día»;
   - «Quitar» / «Recuperar».
4. **Alérgenos:** los 14 de la UE, como casillas. La persona pulsa «Confirmar alérgenos» (también vale «sin alérgenos declarados», pero hay que confirmarlo) o «Dejar "sin confirmar" a la vista».
5. Lista viva de lo que falta, con «¿De cuándo es esta carta?», precios, alérgenos, repetidos y restos del precio en el nombre.
6. **«Añadir a la carta (oculto, en borrador)»** solo se habilita cuando no queda nada.

**Qué hace al añadir** (`toStudio`, puro):
- Añade los platos a `dishes` del Studio con `enabled:false`: ocultos en la web clásica.
- Cada plato lleva `source:{module:'M04',menuDate}` y los alérgenos como texto («Gluten, Huevos, Lácteos» o «Alérgenos sin confirmar: pregunta al equipo»).
- Los mete en el catálogo FS02 (`modules.storefront.catalog`) en estado `draft`, con sus categorías y la revisión +1, igual que guarda el editor de FS02.
- **No toca los platos que ya había.** Hacerlos visibles es un paso aparte, plato a plato.

**Persistencia:**
- La revisión a medias se guarda en este navegador (`restaurant.m04.draft.<local>`). Recargar no la pierde.
- No se guarda en la base de datos ni sale a la red.

## Validado / Sin probar / Decisión de Juan

**Validado en local (22/12):**
- `tests/m04-borrador-carta.mjs` **6/6** sobre una carta ficticia de 10 líneas con todos los casos de la ficha:
  - precio ilegible («2l,00»);
  - plato del día;
  - precio tachado;
  - repetido;
  - descripción en la línea siguiente;
  - foto mala;
  - fecha;
  - alérgenos sin confirmar;
  - restos del precio en el nombre;
  - paso a FS02 en borrador.
- `tests/m04-revision-studio-e2e.mjs` **8/8** en el **Studio real** con Chromium, sin red:
  - sin `?tienda=ensayo` no aparece;
  - lee la carta: el precio ilegible queda vacío y los repetidos y «del día» quedan marcados;
  - «añadir» bloqueado; recargar a mitad no pierde nada;
  - alérgenos solo los confirmados;
  - añade 5 platos ocultos y en borrador, sin tocar el que había, y la tienda no muestra ninguno nuevo;
  - 390 px sin desbordar;
  - una carta casi ilegible pide otra foto.
- Capturas locales en `output/m04/`.
- Siguen en verde, en local: FS02 (12/12) y las pruebas de la tienda que cargan `storefront.mjs`.

**Sin probar / lo que no es:**
- **No lee fotos todavía.** Falta el lector de texto (OCR). La entrada de hoy es el texto de la carta, pegado o de cualquier lector. Se vende como «alta en una sesión, sin teclear tu carta» solo cuando exista ese paso; nunca como «alta automática».
- Sin QR al terminar.
- Sin probar en una Preview de Vercel, ni en un móvil real, ni con una carta real.
- Cartas manuscritas, a dos columnas o con fotos: sin probar.
- Sin medir el tiempo de foto a ficha publicada ni las correcciones por carta (métricas de la ficha).
- **La lista de los 14 alérgenos está también en M13** (`commerce/configurator.mjs`, #301), con las mismas claves. Al fusionar las dos, que quede una sola.
- **Si el editor FS02 está abierto a la vez,** no se refresca solo: al guardar verá el conflicto de revisión (recuperable), como con dos pestañas.

## Siguiente paso (decidido por Juan el 22/12)

- **Lector de texto:** **`tesseract.js` en local** (Apache-2.0, en el navegador; la foto no sale del dispositivo), solo en ensayo.
  - Solo entra la lectura; el borrador sigue siendo este modelo.
  - Un servicio externo solo si la calidad no basta, medida con cartas reales.
- **Acceso desde el Studio sin `?tienda=ensayo`:** hoy el bloque solo aparece en la tienda de ensayo. Hace falta antes de usarlo con un local.
- **Probarla en una Preview** con una carta real del piloto, y medir el tiempo y las correcciones.
- **Al terminar:** el QR del local (M03).

## Decisión de Juan

- **Hecho (22/12, noche):**
  - #302 fusionada (`57e340f`) tras la auditoría de Muse;
  - lector local con `tesseract.js` en ensayo;
  - M04 sigue dormida hasta tener el acceso sin `?tienda=ensayo` y la prueba en Preview.
- **Abierto:** la primera carta real del piloto con la que medir la sesión de alta.
