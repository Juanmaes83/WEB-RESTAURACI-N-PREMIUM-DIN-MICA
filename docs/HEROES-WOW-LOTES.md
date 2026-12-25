# Heroes WOW · lotes siguientes

Encargo: orden de Juan del 25/12/2026 15:31 (en el chat y en el buzón de Muse): «continúa en loop con los 13 hero WOW restantes … Preview dormidos, verde oficial y OK visual de Juan por lote. Producción dormida». Más tarde, el mismo día, añadió: «Total 18 hero. Si necesitas imágenes nuevas, créalas en Higgsfield o por tu cuenta».

El lote 1 (Portal QR, Levitating Banquet y Pizza Cyclone) está fusionado y descrito en [HEROES-WOW.md](HEROES-WOW.md).

**Reglas de cada lote**
- Va en su propia rama y su propia PR, con sus ficheros: `heroes-wow-loteN.js`, `heroes-wow-loteN.html`, `tests/heroes-wow-loteN-e2e.mjs` y `.github/workflows/heroes-wow-loteN.yml`.
- Se apaga y se enciende con el mismo interruptor del lote 1, `heroes-status`: solo con `HEROES_WOW_TEST=1` y nunca en Producción. Para la Preview se crea la variable solo para la rama del lote y se borra al fusionar o cerrar.
- No se fusiona sin el CI oficial en verde **y** el OK visual de Juan sobre ese lote.

**Especificación:** Muse dio los nombres y el criterio («nivel espectacular y variado, escena hero a pantalla completa»). El detalle que cita («asignados por negocio en documento madre local») no está en el documento madre ni en el pack ni en el repo. Cada escena se ha diseñado a partir de su nombre y del tipo de local que sugiere.

## Plan de lotes

Son 18 en total, según Juan. La lista de Muse tiene 16. Los dos que faltan **están por nombrar** (decisión de Juan).

| Lote | Heroes | Estado |
|---|---|---|
| 1 | Portal QR, Levitating Banquet, Pizza Cyclone | Fusionado (#324) |
| 2 | Fire Cathedral, Ocean in the Room, Burger Big Bang | En PR, dormido |
| 3 | Coffee Eclipse, Vermut Solar, Champagne Supernova, Dessert Kaleidoscope | Pendiente |
| 4 | Neon Night Market, Four Seasons in a Glass, Bakery Sunrise | Pendiente |
| 5 | Fresh Avalanche, Invisible Chef, Liquid Typography | En PR, dormido (sale de la rama del lote 2) |
| 6 | Los dos que faltan hasta 18 | Por nombrar |

## Motor

`heroes-wow.js` añade solo dos cosas:
- `HeroesWow.register(id, fábrica)`, que no sustituye una escena que ya existe;
- `HeroesWow.kit`, con las utilidades comunes (`clamp`, `lerp`, `smooth`, `easeOut`, `easeInOut`, `rand`, `loadImage`, `drawCover`, `fitCanvas` y `vignette`).

Las tres escenas del lote 1 no cambian, y su prueba sigue pasando 10/10.

## Lote 2 · Fire Cathedral, Ocean in the Room y Burger Big Bang

Página de ensayo `heroes-wow-lote2.html`, con `noindex`. Admite `?hero=catedral|oceano|bigbang` y `?nombre=…`.

**Encendido solo en la Preview de la rama `hero/wow-lote-2`:** variable de Vercel `HEROES_WOW_TEST=1`, de tipo Preview y limitada a esa rama, creada el 25/12. Se borra al fusionar o cerrar #327. Producción no la tiene.

| Escena | Para quién | Qué pasa al bajar |
|---|---|---|
| **Fire Cathedral** | Asador, brasa | A oscuras, una sola brasa en el altar. El fuego trepa por las columnas y cierra siete arcos apuntados de llama viva, con su reflejo en el suelo de piedra. La cámara recorre la nave, se enciende un rosetón de fuego al fondo y en el altar sube el chuletón sobre la parrilla. |
| **Ocean in the Room** | Marisquería, pescado, barra | La barra de la marisquería, en calma. El agua entra por el suelo y sube con su oleaje. Bajo la superficie la sala se refracta y se desenfoca; hay cáusticas, rayos de luz, bancos de peces y burbujas. El plato del día flota en el centro y, cuando el agua se retira, queda servido. |
| **Burger Big Bang** | Hamburguesería | Un punto de calor late en el vacío y estalla con destello y onda expansiva. Las nueve capas de la hamburguesa salen disparadas y orbitan como planetas entre sésamo, chispas y salsa; se lee el nombre de la capa que pasa por delante. Luego la gravedad las devuelve una a una, de la base al pan de arriba, y la hamburguesa cierra con un golpe. |

- **Móvil:** cada escena se recoloca en vertical (textos abajo, escena arriba) sin desbordes.
- **Movimiento reducido:** composición final quieta, con su llamada a la acción.

**Medios (ya estaban en el repo, con procedencia; no se ha generado nada para este lote):**
- `assets/biblioteca/carnes/chuleton-brasa.webp` y `pescados/lubina-brasa.webp`: demo generada; ver el `PROVENANCE.md` de cada carpeta.
- `assets/immersive-visit/marea-barra.webp`: demo generada; ver `assets/immersive-visit/PROVENANCE.json`.
- `assets/anatomy/runtime/burger-clasica/*.png`: capas del motor Anatomy Theater (Class 26). El ancho, el alto y la posición de cada capa salen del registro medido en `assets/anatomy/layers-manifest.json`; al montarla, la pila se aprieta para que no parezca una vista despiezada.
- Fuego, rosetón, agua, peces, burbujas, estrellas y migas: dibujados en canvas, sin fotos.

**Pruebas:** `node tests/heroes-wow-lote2-e2e.mjs`, 11 comprobaciones, que ejecuta el workflow `heroes-wow-lote2.yml`.
1. Interruptor.
2. Apagado con `enabled:false` y con error del servidor.
3. El registro no pisa escenas existentes.
4. **Catedral:** 0 arcos al inicio, al menos 5 a media nave, 7 y el plato al final.
5. **Océano:** la superficie cruza la pantalla, bajo el agua la imagen es más oscura y azul, el agua se retira y el plato queda.
6. **Big Bang:** ninguna capa apilada en órbita, con una capa al frente; se monta de abajo arriba; al final hay 9.
7. Scroll real.
8. Sin errores de consola.
9. Móvil a 390 px.
10. Movimiento reducido.

Las capturas salen en `tests/screenshots/heroes-wow-lote2/`.

## Lote 5 · Fresh Avalanche, Invisible Chef y Liquid Typography

Página de ensayo `heroes-wow-lote5.html`, con `noindex`. Admite `?hero=avalancha|chef|liquido` y `?nombre=…`. La rama sale de la del lote 2, por el registro del motor, y no depende de los lotes 3 y 4.

**Encendido solo en la Preview de la rama `hero/wow-lote-5`:** variable `HEROES_WOW_TEST=1`, de tipo Preview y limitada a esa rama, creada el 25/12. Se borra al fusionar o cerrar. Producción no la tiene.

| Escena | Para quién | Qué pasa al bajar |
|---|---|---|
| **Fresh Avalanche** | Ensaladas, bowls, cocina saludable | Una cordillera nevada en calma. De la cumbre se desprende una avalancha, pero de ingredientes: 150 piezas de hoja, tomate cherry, pepino, limón, rábano y granada bajan rodando entre una bruma helada y caen, una a una, en el cuenco. Cuando se asienta la última aparece la ensalada real, con destellos de frescor. |
| **Invisible Chef** | Alta cocina, cocina de autor, menú degustación | Un pase oscuro con un foco y un plato vacío. La harina en el aire se posa sobre algo que no se ve y dibuja a un cocinero, con gorro, brazos y delantal. Sus manos invisibles colocan las siete piezas en el plato (tres lomos de lubina, dos cítricos y dos hojas). Al terminar, la harina se va con el aire y queda el plato servido. |
| **Liquid Typography** | Marca de la casa, vinoteca, aceite, chocolate | La palabra «SABOR», enorme y vacía. Se llena de aceite de oliva que sube con su oleaje y sus burbujas; el líquido se agita y se vuelve chocolate, y después vino. Gotea por la base de las letras y, al final, el vino se vacía de la palabra y cae en un hilo hasta la copa. La palabra se configura (`media.liquido.word`). |

- **Móvil:** escena arriba, textos abajo, sin desbordes; la copa queda bajo la palabra.
- **Movimiento reducido:** composición final quieta, con su llamada a la acción.

**Medios (ya estaban en el repo, con procedencia; no se ha generado nada para este lote):**
- `assets/biblioteca/picante/ensalada-verde-sin-plato` y `bebidas-vinos/copa-tinto`: demo generada; ver el `PROVENANCE.md` de cada carpeta.
- `assets/staged-plating/marea/` (plato, tres lomos, dos cítricos y dos hojas): piezas de Class 27 renderizadas en el propio proyecto con Blender (`scripts/staged-plating/render-pieces.py`), con la misma cámara y luz. El tamaño de cada pieza sale de su `manifest.json`, en unidades del plato.
- Montañas, ingredientes de la avalancha, bruma, harina, foco, líquido y gotas: dibujados en canvas.

**Pruebas:** `node tests/heroes-wow-lote5-e2e.mjs`, 11 comprobaciones, que ejecuta el workflow `heroes-wow-lote5.yml`.
1. Interruptor.
2. Apagado con `enabled:false` y con error del servidor.
3. El registro no pisa escenas existentes.
4. **Avalancha:** 0, algunas y 150 piezas caídas, y cuenco final.
5. **Chef:** la figura de harina aparece y se va; 0, algunas y 7 piezas colocadas.
6. **Líquido:** se llena, aceite, chocolate y vino, y se vacía en la copa.
7. Scroll real.
8. Sin errores de consola.
9. Móvil a 390 px.
10. Movimiento reducido.

Las capturas salen en `tests/screenshots/heroes-wow-lote5/`.
