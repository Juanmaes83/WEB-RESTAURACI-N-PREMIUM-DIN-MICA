# Memory Maker

El motor que convierte una foto del cliente y la marca del local en una imagen para llevarse. No tiene pantalla: son funciones. La primera pieza que lo usa es [EX13 · La portada de tu noche](../portada-noche/README.md).

Importarlo no hace nada. No sube, no guarda y no pide la cámara. La foto vive en memoria hasta que se llama a `suelta()`.

## Usarlo

```js
import * as M from '../memory-maker/index.mjs';
const marca = M.marcaDe(opciones.marca, nombre);        // la de normalize() de marca-datos.mjs, más `logo`
const quitaLetra = await M.cargaLetra(marca), quitaLogo = await M.cargaLogo(marca, opciones.marca.logo);
const foto = await M.abre(archivo);                     // errores: vacia, tipo, pesada, enorme, pequena, formato, leer, cancelada
const c = M.compon(plantilla, {formato: 'historia', marca, textos, foto});
M.pinta(ctx, c, {marca, foto, recorte, escala});        // la vista previa
const jpg = await M.exporta(c, {marca, foto, recorte}, M.nombreArchivo('portada', marca.nombre));
foto.suelta(); quitaLetra(); quitaLogo();
```

| Archivo | Qué hace |
|---|---|
| `calculo.mjs` | Medidas, recorte, reparto del texto, velo medido y `repasa()`. Puro |
| `foto.mjs` | Mira el archivo por dentro, lo abre, lo endereza y lo reduce a 2800 px |
| `marca.mjs` | Colores, letra y logotipo del local |
| `dibujo.mjs` | De la lista de piezas al lienzo, y ayudas para escribir plantillas |
| `entrega.mjs` | JPEG, compartir y guardar |

## Escribir otra pieza (EX15, EX29…)

Una plantilla es una función `({F, marca, textos, foto, mide}) → piezas`. Las piezas son `caja`, `foto`, `imagen`, `velo`, `texto` y `logo`. `imagen` es para lo que no es la foto de la persona: los platos y el papel de [F30](../../docs/RECUERDO-DE-LA-DEGUSTACION.md). `tests/demo.mjs` trae una segunda plantilla de ensayo, un retrato, hecha sin tocar el motor.

En las pruebas de cada plantilla hay que pasar `repasa(composicion)`. Devuelve los fallos: textos fuera de margen, montados, pequeños o sin contraste, y textos sobre la foto sin velo.

## Límites

- Dos medidas: `historia` (1080 × 1920) y `mensaje` (1080 × 1350). Son las de C11.
- Una foto de la persona por imagen.
- Máximo 45 MB y 120 megapíxeles. No admite SVG.
- Un aparato puede perder los lienzos sin avisar y dejarlos en blanco. `exporta` lo comprueba: repite sin la gráfica y, si a la tercera no sale, da error. Nunca entrega una imagen en blanco. La foto se vuelve a dibujar desde su archivo, que se guarda en memoria hasta `suelta()`. No se vigilan las imágenes que pone quien la usa, como los platos del recuerdo.
- HEIC y AVIF se abren solo si el navegador sabe. Si no, se explica cómo seguir.
- El logotipo se baja con una petición normal. Si está en otro dominio, ese dominio tiene que permitirlo (CORS). Si falla, la imagen sale sin él.

## Pruebas

`node labs/memory-maker/tests/calculo.mjs` (sin navegador). Lo que necesita navegador se prueba desde EX13.

## De dónde sale

Todo el código es propio.

| Qué | Origen |
|---|---|
| Colores, contraste y letras | `marca-datos.mjs`, importado |
| Medidas, nombres y forma de compartir | C11, `compartir-plato.mjs`. No se importa: monta su pantalla al cargarse |
| Reducir la foto antes de usarla | `studio-movil-fotos.mjs` |
| Repartir por palabras y luego por letras | EX11, `labs/dedicatorias` |
| Cubrir un marco sin huecos; velo con mínimo | Idea de `escaparates-pro` (`e1d26c4`): `drawCover` y la cabecera editorial. Reescrito, sin copiar código ni recursos |

Sin dependencias, imágenes ni letras nuevas.
