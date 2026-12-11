# Corte N · medios propios de MAREA

**Estado:** borrador, aditivo. Rama `feature/marea-medios`, apilada sobre `review/motores-27-30` (b3ea6e6). DEMO.

## Qué estaba mal (observado)

1. **Fotos de otro restaurante con otro nombre.** Los tres platos base de MAREA (`dish-01` a `dish-03`) enseñaban tres fotos de la carta de LÚMINA (`hf_20260824_104106_*`), en 11 presets de MAREA y en `OBRADOR-PRUEBA`:
   - «Gamba blanca y agua de tomate» enseñaba gambas rojas.
   - «Arroz seco de sepia» enseñaba **una lubina**.
   - «Limón, almendra y salvia» enseñaba un postre de naranja sanguina.
2. **Textos sueltos en `MAREA-SYNCED-CATALOG`.** Sus platos son `m-01` Almejas a la marinera, `m-02` Pulpo a la brasa y `m-03` Calamar a la romana. Sus textos en español e inglés estaban, en cambio, bajo `dish-01` a `dish-03` y hablaban de otros platos. Los motores buscan `i18n[idioma].dishes[id]`: en inglés, el catálogo no encontraba nada propio.

## Qué cambia

- `assets/marea/platos/{gamba-blanca,arroz-sepia,limon-almendra}.webp` son fotos propias, en 720×720 WebP y con el estilo de MAREA de Conveyor: cenital, gres oscuro moteado sobre negro.
  - Modelo: Nano Banana 2.1 (`nano_banana_2_1`, Higgsfield), 1:1 a 1k. El pulpo de MAREA se usó sólo como referencia de estilo.
  - Coste: **3 generaciones × 2 = 6 créditos**, sin descartes.
  - `PROVENANCE.json` recoge job, prompt, sha256 del PNG y del WebP, y a qué foto sustituye.
- Presets: sólo cambia la línea `image` de esos tres platos (36 líneas en 12 ficheros). Ni sangría ni final de fichero se tocan.
  - `NAMI-CLASS04` usa las mismas fotos de LÚMINA para **otra marca**, así que queda fuera de este corte (anotado).
- `MAREA-SYNCED-CATALOG`: se añaden textos ES/EN bajo `m-01` a `m-03`, con nombre, meta, historia, elaboración, ingredientes, origen, técnica, maridaje, nota y alérgenos.
  - Los textos en español repiten los del propio plato.
  - Los ingleses son traducción.
  - Las entradas `dish-0N` se conservan, por ser un cambio aditivo.

## Verificación

- `node tests/marea-media-coherence.mjs`: **7/7** (sin el arreglo, 2/7). Comprueba cuatro cosas:
  - ninguna foto de LÚMINA en platos de MAREA;
  - las fotos propias existen y coinciden con su PROVENANCE;
  - una misma imagen enseña siempre el mismo plato;
  - cada plato del catálogo sincronizado tiene sus textos ES/EN bajo su id.
- Pruebas de los motores que leen esos presets, en serie, con red y con recursos locales:
  - class6, class27 60/60, class28 72/72, class29 53/53, class30 63/63, class31 46/46, class32 50/50, class33 40/40, class34 49/49, class35 55/55, class36 67/67 y class42 50/50: en verde en los dos modos.
  - class37 (Loupe): 58/58 con red. Con recursos locales, 56/58, y **en la revisión sin este corte falla igual**. Es anterior y no tiene relación con este corte: son dos comprobaciones de aumento con la foto en alta del propio módulo, que no se toca aquí.
- Captura de la carta de MAREA (escritorio 1440 y móvil 390): las tres fotos nuevas cargan a 720 px, con su nombre y sin errores de JS.

## Observado frente a inferido

- Observado: las fotos coinciden con su nombre y se integran con el fondo negro de la carta.
- Inferido: la granita del postre se lee como hielo de limón, no como sorbete. Si se quiere más «crema», basta otra generación (2 créditos).
