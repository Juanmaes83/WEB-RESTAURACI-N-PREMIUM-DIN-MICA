# Katana Viva · primer lote construido, dormido

Resumen de la sección «Katana Viva» del documento madre, aprobada por Juan el 27/12/2026. **Primer lote construido el 28/12/2026** (orden de Juan de seguir con lo apuntado en el documento madre): portada y carta, con las dos pieles y su pestaña del Studio. **Dormido**: solo se ve en una Preview con `KATANA_TEST=1`; en Producción, nunca. Fusionada en #368 (`04ec7e6`, 28/12) con la auditoría de Muse (08:59) y el OK visual de Juan (09:10). Falta probarla en móviles de verdad. Si hay dudas, manda el documento madre.

**Conteo:** las 23 ideas de Momentos más esta familia son 24. No se mezcla con la tanda anterior (19 heroes WOW + Carta Viva = 20).

## Para quién
Restaurantes japoneses, sushi, ramen, izakaya, fusión asiática y street food asiático. Un motor con presets y huecos de la carta real; nunca una escena a medida por cliente.

## Regla cultural (no negociable)
- Homenaje, no caricatura. Sin mezclar países como si fueran lo mismo.
- Ningún kanji o texto en japonés sin verificar. Si no se puede verificar, no se pone.
- Las armas son precisión culinaria: cortan ingredientes, papel, vapor o luz. Sin sangre, sin ataques y sin nada lanzado al cliente.
- No se inventan procesos ni orígenes («caldo 12 h» solo si el local lo carga).
- Siempre existe el nivel «sin armas»: cuchillo de chef, palillos y vapor.

## Piezas
1. **Hero «El Corte del Samurái»:** reposo, corte, tres golpes (corte, fuego o vapor, emplatado) y plato firma con su botón. Se puede cortar con el dedo; si nadie toca, se ve una vez sola. Nunca tapa Reservar ni atrapa el scroll.
2. **Carta «Carta Ninja»:** la carta real siempre legible. Un corte revela el plato y al volver se cierra. Gestos por tipo de plato: sushi, ramen, gyoza, wok y postre. Misión ligera opcional, solo en pop y sin premios ni descuentos inventados.

## Pieles
- **Ninja Pop hiperrealista / Neón Ramen:** neón, ritmo rápido y humor, con fotografía. Sin caricatura étnica.
- **Samurái Hiperrealista / Corte Silencioso:** negro cálido, un solo acento de luz y corte lento. Sin personaje cómico, y en silencio por defecto.

## Studio
Superficie, piel, tipo de local, intensidad, nivel de armas, personaje, sonido (apagado por defecto), plato firma y modo tranquilo.

## Condiciones de entrega
- Fotos y sonidos nuevos, a la biblioteca con nombre claro y procedencia, en el mismo lote.
- Precio, descripción y alérgenos legibles al terminar cada transición.
- Movimiento reducido, teclado y lector de pantalla con la carta completa y un botón en lugar del gesto.
- Safari y móvil real antes de validar.
- Primer lote: hero y carta con las dos pieles, dormidos en Preview, con CI en verde, auditoría de Muse y OK visual de Juan antes de fusionar.

## Hiperrealismo (decidido por Juan el 27/12)
Hiperrealismo fotográfico en todo: comida, samurái o ninja, utensilios, fondos y rótulos de escena. Sin ilustración, manga, anime, bocadillos ni trazo dibujado. Esta regla manda sobre cualquier redacción anterior del documento madre.

## Lo construido (28/12)

| Pieza | Qué hace |
|---|---|
| **Portada «El Corte del Samurái»** | La barra en reposo, un corte de luz que separa el ingrediente, fuego o vapor, y el plato firma con su precio. Se ve sola una vez. Se corta con el dedo o el ratón, se salta y se repite. «Reservar» y «Ver carta» funcionan desde el primer instante y la página se desplaza siempre. |
| **«Carta Ninja»** | La carta del local como lista de texto. Al pulsar un plato, su nombre se parte y sale la foto; al cerrar vuelve a ser texto. Seis gestos: corte, sushi, ramen (fideos y palillos), vapor, wok y postre. |
| **Corte Silencioso** (`samurai`) | Barra de madera, luz baja y un corte lento. Nunca lleva la katana entera ni la intensidad alta. |
| **Neón Ramen** (`ninja`) | Calle, lluvia y neón. Tres cortes rápidos. |
| **Studio** | Pestaña «Katana Viva», entre los efectos de la web: dónde se ve, tipo de local, piel, plato firma, las tres palabras del corte, armas, intensidad, persona, sonido y modo tranquilo. Vista previa con la carta del proyecto abierto y lista de lo que falta. |

**Verdad del local**
- Solo se corta lo que el plato firma lleva escrito (salmón, cerdo o cebolleta). Si no lleva nada de eso, el corte es solo de luz.
- Sin foto propia se enseña una orientativa solo si es ese mismo plato, y se dice. Si no la hay, solo texto.
- Sin precio se lee «Consultar». Sin alérgenos escritos se lee «pregunta en sala». Los alérgenos siguen con revisión humana.
- Ni una letra japonesa, ni sangre, ni procesos inventados.
- «Sin armas» usa el cuchillo de cocina y la barra vacía: en la foto del maestro hay una katana envainada.

**Archivos:** `katana-viva.js`, `katana-viva.css`, `katana-viva.html` (página de ensayo con tres cartas ficticias; admite `?piel=samurai|ninja&local=sushi|ramen|izakaya&armas=sin|metafora|completo&sonido=1&calma=1`), `katana-viva-studio.js`. Se guarda en `modules.katana`. Interruptor: `katana-status` en `server/commerce-http.mjs`. Usa los datos de carta de `carta-pop.js`.

**Convivencia:** con Katana Viva puesta, el hero de portada elegido y la Carta Viva se ocultan, no se borran. Al quitarla vuelven, y también la portada y la carta de siempre.

**Biblioteca:** 12 fotos en `assets/biblioteca/katana-viva` y 3 sonidos en `assets/biblioteca/sonidos`, con procedencia y en el catálogo.

**Prueba:** `tests/katana-viva-e2e.mjs`, 71 comprobaciones en Chromium. Portada, carta y móvil también en WebKit (40). Control automático: `katana-viva.yml`.

## Lo que falta o no entra en este lote
- **Móviles de verdad.** Está probado en los motores de Chrome y de Safari, no en un iPhone ni en un Android reales. El documento madre lo pide antes de validar.
- **Misión ligera** de la carta (era opcional): no construida.
- **Nunchakus, mitades de mochi con su relleno y elementos de cómic:** no hay fotos hiperrealistas de los dos primeros y los de cómic los retira la regla de hiperrealismo.
- **Más ingredientes para cortar** (atún, verduras, ternera): necesitan fotos nuevas.
- Las letras vienen de Google Fonts, como las del resto de efectos.
