# La hamburguesa al scroll · película que se abre en capas

> **Anexo de detalle.** El documento único es [`PROMPT-MAESTRO-28-12.md`](PROMPT-MAESTRO-28-12.md): si este choca con él, manda aquel.

En cola desde el 28/12/2026, a petición de Juan. **No hay nada construido todavía.**

## 1. Qué es

Es una portada de cine para hamburgueserías, y para cualquier plato con capas. Al bajar la página avanza una película; al subir, retrocede.

1. Al cargar, los ingredientes caen uno a uno sobre el pan.
2. Al bajar, el bote de salsa entra desde arriba.
3. La hamburguesa se abre en capas flotantes y cada capa recibe su etiqueta con una línea fina: pan, salsa, lechuga, carne con queso y pepinillos.
4. Las capas se cierran y cae el queso fundido.
5. La hamburguesa terminada vuela a su peana, en una fila con el resto de la carta.

## 2. De dónde sale

- **Referencia:** «Burger Stack» (Ember & Bun), de MotionSites.
  - Repositorio: `Motionsites-AI/claude-skill`, en `plugins/motionsites-web-builder/skills/cinematic-scroll-websites/references/prompts/burger-stack.md`.
  - Vista previa: `https://motionsites.ai/preview/burger-stack`.
- **Licencia:**
  - Las habilidades `cinematic-scroll-websites` y `walk-in`, con sus prompts y `assets/scrub.js`, son MIT. Copyright (c) 2026 MotionSites.
  - Las carpetas `examples` y `media` del Web Builder son © MotionSites. No se redistribuyen.
  - Los vídeos de la referencia **no vienen** en el repositorio: hay que hacer los propios.
- **Método:**
  1. Entender la referencia.
  2. Rehacerla con código propio.
  3. Anotar el origen.
  4. No traer su marca, sus textos ni sus medios.
  - No se instala su plugin en este repositorio.
- **Lo que ya teníamos:**
  - **Class 26 · Anatomy Theater**, en main: el plato abierto en capas con etiquetas, a partir de fotos. Ver `docs/CLASS-26-ANATOMY-THEATER.md`.
  - La auditoría de MotionSites del 9/12: `docs/RUBIK-DESIGN-DNA-MOTIONSITES-AUDIT.md`, solo sobre su web-builder.
  - Esta pieza **no rehace** el 26: le añade la película.

## 3. Por qué nos interesa

- **Vende:** la hamburguesa es el plato más pedido en el reparto a domicilio. Una portada que enseña lo que hay dentro convence más que una foto plana.
- **Usa datos que ya tenemos:** las capas salen de `dishes[]` (ingredientes, alérgenos y origen), igual que en Anatomy Theater. Lo que se edita en el Studio cambia las etiquetas.
- **Sirve para más platos:** el motor de película al scroll vale para pizza, poke, tarta o cóctel. También para las portadas de Heroes WOW y para la Carta Viva.
- **Es honesto:** si el equipo no puede decodificar vídeo, se ven las fotos fijas. Nunca queda la pantalla en blanco.

## 4. Qué hay que construir

1. **Motor propio de película al scroll** (`pelicula-scroll.js`).
   - Decodifica los clips a fotogramas con WebCodecs y los dibuja en un lienzo según la posición del scroll.
   - Si falta WebCodecs, enseña las fotos fijas.
   - Las librerías (mp4box y, si hace falta, el scroll suave) se **sirven desde casa**, no desde unpkg. Así lo pide el Bloque 7.
   - En equipos lentos, se salta al fotograma que toca y no se va a cámara lenta.
2. **Etiquetas de las capas.**
   - Son HTML de verdad, no texto dentro del vídeo, para que se lean, se traduzcan y se puedan buscar.
   - Las líneas se dibujan en orden y su texto viene de la ficha del plato.
3. **Studio.**
   - Interruptor de publicar, el plato elegido y los textos de cada sección.
   - Las etiquetas salen de los campos del plato, con la opción de escribirlas a mano.
   - Los clips y las fotos fijas se suben a la Media Library.
4. **Dormido**, con el interruptor `HAMBURGUESA_TEST`, que nunca se enciende en Producción. Página de ensayo con datos ficticios.
5. **Español e inglés**, con la marca del local.
6. **«Reducir movimiento»:** se ve el último fotograma de la entrada y la página no se mueve sola.
7. **Pruebas** en Chromium y en el motor de Safari:
   - entrada, scroll de ida y vuelta, etiquetas y fotos fijas sin WebCodecs;
   - móvil de 390 y de 768, equipo lento, sin pantallas en blanco e idioma.
   - Además: capturas, vídeo y documentación.

## 5. Medios que hacen falta (bloquea la pieza)

**Decidido por Juan el 28/12: producción propia (rodaje o render con nuestras herramientas). Más tarde, el mismo día, autorizó Higgsfield si hace falta; lo generado se guarda en la biblioteca y se marca como demostración.**

Ficha de rodaje para el local:

- **Encuadre:** cámara fija sobre trípode, de frente y a la altura del plato, con la hamburguesa centrada y ocupando un 60 % del alto. El fondo es una pared o tela casi negra, mate y sin marcas.
- **Luz:** una sola fuente suave y cálida desde arriba a la izquierda, siempre la misma en las tres tomas. Sin luz de ventana, para que no cambie entre tomas.
- **Formato:** 1920 × 1080 o más, a 25 fps, con exposición, balance de blancos y foco en manual. Se entregan los originales; las copias para la web las hacemos nosotros.
- **Las tres tomas:**
  1. **Caída:** el pan de abajo en su sitio. Los ingredientes se dejan caer en orden, desde fuera de cuadro o colgados con hilo fino, que luego se borra.
  2. **Salsa y capas:** se rueda con las capas sujetas en vertical, separadas unos 3 cm, con varillas por detrás. Si no se puede, se hace una foto por capa con la misma luz y el despiece lo hacemos nosotros en el lienzo.
  3. **Queso:** la hamburguesa cerrada y el queso fundido cayendo desde arriba. Una toma limpia.
- **Fotos fijas:** el plato completo, cada capa por separado y la fila de las hamburguesas de la carta en sus peanas o tablas, todo sin texto.
- **Nombres:** `hamburguesa-caida.mp4`, `hamburguesa-capas.mp4`, `hamburguesa-queso.mp4`, `capa-<nombre>.jpg` y `fila-carta.jpg`.

Si el rodaje no da la toma 2, el plan B es el despiece con las fotos de cada capa, que ya hace Class 26.

Opciones que se valoraron:

- **A. Rodaje propio** con la hamburguesa real del local. Son tres clips de 16:9 a 1920 × 1080, entre 24 y 25 fps, H.264 y sin audio. Cada clip empieza en el último fotograma del anterior:
  1. **Caída:** los ingredientes flotan sobre el pan de abajo y caen uno a uno. Fondo casi negro.
  2. **Salsa y capas:** entra el bote, la salsa cae y la hamburguesa se abre en capas verticales separadas.
  3. **Cierre y queso:** las capas se cierran y el queso fundido cae desde arriba.
  - Además: una foto fija del inicio y una foto de la fila de la carta en sus peanas, sin texto.
- **B. Generación con IA**, solo si Juan lo autoriza.
  - Primero las fotos fijas de cada estado.
  - Después, clips que van de una foto fija a la siguiente.
  - Se marcan como demo, con `PROVENANCE.json`.

## 6. Dónde va en la cola

Va después del pasillo de los recuerdos. Antes de empezar:

- comprobar si los medios del punto 5 están listos;
- volver a leer el código de Class 26, para reutilizar su modelo de capas.
