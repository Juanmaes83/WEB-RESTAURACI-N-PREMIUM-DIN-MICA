# tesseract.js 7.0.0 · el lector de textos en fotos

Archivos publicados en npm, sin tocar. Los usa `commerce/menu-ocr.mjs` (la carta y la etiqueta de una botella). Se descargan al elegir una foto, desde nuestro dominio. La foto no sale del aparato.

| Archivo | De dónde | Licencia |
|---|---|---|
| `tesseract.esm.min.js`, `worker.min.js` | `tesseract.js@7.0.0`, https://github.com/naptha/tesseract.js | Apache-2.0 (`LICENSE`); lo que llevan dentro, en los dos `.LICENSE.txt` |
| `tesseract-core-*-lstm.wasm.js` | `tesseract.js-core@7.0.0`, https://github.com/naptha/tesseract.js-core | Apache-2.0 (el mismo texto, `LICENSE`) |
| `spa.traineddata.gz` | `@tesseract.js-data/spa@1.0.0`, carpeta `4.0.0_best_int`, https://github.com/naptha/tessdata | El paquete dice MIT |

Hay tres motores y cada aparato baja solo uno, el que puede usar: el normal, el rápido (`simd`) y el más rápido (`relaxedsimd`).
