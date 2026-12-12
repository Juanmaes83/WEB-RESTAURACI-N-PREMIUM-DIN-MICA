# Plan de imágenes nuevas (12/12/2026) — APROBADO por el usuario el 12/12

**Aprobado entero el 12/12**, con cuatro familias más que pidió el usuario (apartado 4 bis). Las únicas imágenes nuevas de hoy son las **10 piezas colgadas**:
- 6 de charcutería y 4 de obrador, para la variante 5.1;
- generadas con autorización expresa y guardadas en `assets/conveyor/colgado/` con PROVENANCE;
- han costado unos 30 créditos.

## 1. Qué hay hoy (inventario de `main`)

Lo observado, no lo supuesto:

| Conjunto | Fotos | Dónde se usan |
|---|---|---|
| **LÚMINA** (alta cocina) | **6 platos**: gamba roja, atún y naranja, alcachofa, lubina, presa y un postre de cítricos | Son la carta por defecto, y por eso las reutilizan casi todos los motores: carrusel, escenas, Cinta, Muro, Lupa, Luz rasante, Medidor, Mesa giratoria, Caja mixta, Pantalla partida, Carta apilada… |
| **MAREA** (cocina de costa) | 6 platos (almejas, calamar, croquetas, pescado, pulpo, tartar) más 3 arroces y un postre | En sus presets |
| **Pizzas** | 8 porciones, pizza entera, 2 pizzas en cuatro pasos (Obrador) | — |
| **Hamburguesa** | Capas de la anatomía | — |
| **Otros** | Conservas y tarrinas (Surface swap), salas y terraza (Reservas, Visita) | — |
| `assets/half-orbit/dishes-transparent/` | Material de trabajo mezclado: **capturas de pantalla, banners, cartas en JPG y fotos sin recortar** (sushi, helados, tacos, guisos…) | No sirve como biblioteca de calidad |

**Conclusión**
- Toda la web se enseña con 6 platos de un mismo restaurante, y sólo uno es postre.
- Faltan sushi, tapas, ensaladas, helados, postres, internacionales y pescados y carnes según su cocción.

## 2. Imágenes que potencian un motor concreto (prioridad A)

Son las de más impacto: hoy el motor funciona, pero la foto no deja ver lo que sabe hacer.

| # | Motor | Problema actual | Qué generar | Nº |
|---|---|---|---|---|
| A1 | **Rayos X (Class 33)** | Sin foto «de dentro», la lente sólo aplica un filtro (radiografía o calor) sobre la misma foto. El efecto estrella, ver el interior alineado, no se ve nunca. | **Parejas exterior/interior alineadas al píxel**, la de dentro hecha a partir de la de fuera: hamburguesa entera y cortada, croqueta entera y abierta, coulant entero y abierto, bao entero y abierto | 8 (4 parejas) |
| A2 | **Medidor de picante (Class 39)** | La aguja marca el picante de platos de alta cocina que no pican: la demo no convence. | Escalera de picante del 0 al 5, mismo plato y misma luz: patatas bravas, alitas búfalo, tacos al pastor, ramen picante, curry rojo, chiles habaneros | 6 |
| A3 | **Cinta (Class 31)** | La referencia es una barra de **sushi**, pero desfilan platos mediterráneos. | Platos de sushi cenitales en plato de color: nigiri de salmón, nigiri de atún, uramaki, maki de pepino, sashimi y gunkan. **También abre negocio (sushi bar).** | 6 |
| A4 | **Caja mixta y caja regalo (Class 35, 5.10)** | Se llenan los huecos con platos enteros: dentro de una caja se ven raros. | Piezas individuales cenitales y recortadas: 8 bombones o pasteles pequeños (trufa, praliné, macaron, mini tartaleta…). También sirven las piezas de sushi de A3. | 8 |
| A5 | **Arma tu menú (Class 35)** | Los grupos entrante, principal y postre salen de 6 platos con un único postre: el grupo «postre» no deja elegir. | 4 entrantes, 4 principales y 4 postres con la misma cámara y el mismo plato | 12 (o se cubre con los bloques C) |
| A6 | **Pantalla partida (Class 46, 5.8)** | Compara dos platos que no se parecen. La referencia (VINTERLYS) son dos **tabletas que se parten**. | 6 tabletas de chocolate o turrón, enteras y partidas por la mitad, recortadas. **También abre negocio (chocolatería y pastelería).** | 12 |
| A7 | **Mesa giratoria (Class 34)** | Una mesa vista en tres cuartos con platos cenitales: la perspectiva no casa. | 8 platos para compartir vistos a 35°, todos iguales de cámara: dim sum, gyozas, edamame, pato laqueado… o tapas | 8 |
| A8 | **Bodega (Class 36)** | Sin foto del local, la pared y las botellas se dibujan con colores. | 1 pared de bodega con baldas vacía y alineada al lienzo, más 6 botellas recortadas con etiqueta inventada y marcada DEMO: tinto, blanco, rosado, espumoso, generoso y vermut | 7 |
| A9 | **Anatomía (Class 26)** | Sólo hay hamburguesa. | Segunda anatomía por capas alineadas: un bocadillo o un roll de sushi, 6–8 capas | 8 |

Subtotal A: unas 75 imágenes.

## 3. Imágenes para abrir tipos de negocio nuevos (prioridad B)

Como charcutería y obrador: cada negocio necesita su set para tener un preset de demostración creíble.

| # | Negocio | Set | Nº | Motores donde luce |
|---|---|---|---|---|
| B1 | Sushi bar / japonés | A3 + ramen, poke, gyozas, mochi | 6 + 4 | Cinta, Mesa giratoria, Caja |
| B2 | **Heladería** | 6 tarrinas de sabores en cubeta, vistas de arriba; 4 cucuruchos | 10 | Surface swap (ya trae tarrina), Medidor (cremosidad), Carta apilada |
| B3 | Chocolatería / pastelería | A6 + A4 + 4 tartas enteras | 4 más | Pantalla partida, Caja regalo, Rayos X |
| B4 | Cafetería / brunch | café de especialidad, tostada de aguacate, croissant, huevos benedict, tortitas, zumo | 6 | Carta apilada, Arma tu menú |
| B5 | Taquería / mexicano | tacos al pastor, de cochinita y de pescado; guacamole; nachos; quesadilla | 6 | Medidor de picante, Cinta |
| B6 | Hamburguesería | 5 hamburguesas distintas, del mismo ángulo que la anatomía | 5 | Anatomía, Selector cinético |

Subtotal B: unas 41 imágenes más de las de A.

## 4. Biblioteca general por categoría (prioridad C)

Mismo estándar para todas: cenital y recortada en transparente, misma luz, plato neutro, y además una vista a 35° de cada una para Muro y Mesa.

| Categoría | Recetas | Nº |
|---|---|---|
| **Tapas** | bravas, croquetas de jamón, tortilla de patatas, pimientos de Padrón, gambas al ajillo, ensaladilla rusa, boquerones en vinagre, pulpo a la gallega | 8 |
| **Ensaladas** | burrata con tomate, César, griega, de temporada con cítricos, quinoa y aguacate, salmorejo (frío) | 6 |
| **Pescado por cocción** | lubina **a la brasa**, dorada **a la sal (horno)**, fritura malagueña **(frito)**, atún **a la plancha**, merluza **en salsa verde**, ceviche **(crudo y marinado)** | 6 |
| **Carne por cocción** | chuletón **a la brasa**, paletilla de cordero **al horno**, cachopo **(frito)**, secreto ibérico **a la plancha**, rabo de toro **guisado**, carrillera **al vino tinto (braseado)** | 6 |
| **Principales internacionales** | ramen tonkotsu, pad thai, curry verde, risotto de setas, pasta carbonara, bao de panceta, shawarma, moussaka | 8 |
| **Postres** | tarta de queso, coulant, torrija, crema catalana, flan, tiramisú, milhojas, pavlova | 8 |
| **Helados** | si no se hace B2, 6 bolas o copas | (6) |

Subtotal C: unas 42 imágenes.


## 4 bis. Familias añadidas por el usuario al aprobar

Las que ya estaban en A, B o C no se repiten: se amplían.

| Familia | Recetas | Nº |
|---|---|---|
| **Tapas españolas** (amplía C) | 8 más que en C: jamón ibérico loncheado, pan con tomate, chopitos, calamares a la romana, montaditos, patatas alioli, albóndigas en salsa, queso manchego | +8 (16 en total) |
| **Asiáticos e internacionales** (amplía C) | pho bo, bibimbap, pollo teriyaki, katsu curry y tempura de langostinos, que se suman a pad thai, curry verde, risotto, carbonara y moussaka | 10 |
| **Bodega y bebidas** | **vinos**: copas de tinto, blanco y rosado, más las 7 botellas de A8; **cócteles**: mojito, margarita, negroni, old fashioned, espresso martini, gin tonic, spritz y piña colada; **copas**: ron con cola, whisky con hielo, vodka tonic y coñac; **champagne**: copa flauta, copa coupe y cubitera con botella; **cervezas de importación** sin marca: lager belga, IPA, stout, weissbier, pilsner checa y lager japonesa | 24 + 8 |
| **Árabe y turca** | hummus, falafel, shawarma de pollo, kebab adana, lahmacun, pide, tajín de cordero, cuscús, mezze (tabulé y baba ganoush), manti, künefe, baklava | 12 |

**Reglas de las bebidas:** ninguna marca, logotipo ni texto legible en etiquetas; todo inventado y marcado DEMO.

## 5 bis. Cómo se hace (decidido al aprobar)

- **Generación:** Nano Banana 2 a **1k** (1,5 créditos por imagen), suficiente para los WebP de unos 900 px. A 2k sólo el fondo de la bodega.
- **Recorte del fondo:** se hace **aquí**, con BiRefNet (`rembg`), sin coste. La calidad es igual a la del recorte de pago, comprobada con el jamón.
- **Parejas** (Rayos X dentro/fuera, tabletas enteras/partidas): la segunda se hace **a partir de la primera**, de imagen a imagen, para que encajen.
- **Total previsto:** unas 185 imágenes y **unos 280 créditos**.

## 5. Coste estimado (propuesta inicial)

Referencia de hoy:
- Nano Banana 2 a 2k: **2 créditos por imagen**;
- recorte del fondo: **~1 crédito**;
- saldo después de las piezas colgadas: **≈790 créditos**.

| Bloque | Imágenes | Créditos (generar + recortar) |
|---|---|---|
| A · potenciar motores | ~75 | ~225 |
| B · negocios nuevos | ~41 | ~125 |
| C · biblioteca | ~42 | ~125 |
| **Total** | **~158** | **~475** |

Hay margen para repetir las que salgan mal, del orden de un 15 %. Las parejas alineadas (A1, A6, A9) se hacen de imagen a imagen, a partir de la primera, para que encajen.

## 6. Cómo se guardarían

- **Repositorio:**
  - `assets/biblioteca/<categoria>/<plato>.webp`, con transparencia y a unos 900 px;
  - una variante `-35.webp` cuando haga falta;
  - un `PROVENANCE.json` por carpeta: prompt exacto, job, URL, sha256 y la marca **DEMO**.
- **Catálogo** `assets/biblioteca/catalogo.json` con id, nombre en ES y EN, categoría, cocción, picante, alérgenos de muestra y rutas. Dos usos:
  - que el **selector de la Media Library del Studio** pueda ofrecer «Biblioteca DEMO» para elegir una foto sin subirla;
  - que los presets nuevos (sushi, heladería…) se monten desde ahí.
- **Higgsfield:** todas quedan además en la carpeta de generaciones de la cuenta.

## 7. Lo que necesito que decidas

1. ¿Qué bloques apruebas: A, B, C, o todos?
2. ¿Sumas a la propuesta algún negocio de la lista B, o quitas alguno?
3. ¿Quieres el catálogo y la «Biblioteca DEMO» en el Studio (desarrollo aparte, un PR propio), o sólo las imágenes y los presets?
