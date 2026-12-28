# zxing-wasm 3.1.9 · solo el lector

- **Origen:** paquete `zxing-wasm@3.1.9` de npm (https://github.com/Sec-ant/zxing-wasm), licencia MIT (`LICENSE`). Por dentro lleva `zxing-cpp`, licencia Apache-2.0 (https://github.com/zxing-cpp/zxing-cpp).
- **Archivos, sin tocar:** `dist/iife/reader/index.js` → `zxing-reader.js` · `dist/reader/zxing_reader.wasm`.
- **Quién lo usa:** `studio-movil-lector.mjs`. Se descarga solo al abrir la pantalla de escanear (cerca de 1 MB) y desde nuestro propio dominio.
