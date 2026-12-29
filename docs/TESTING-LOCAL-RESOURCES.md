# Pruebas con red y con recursos locales

> **Desde el 29/12/2026 GSAP ya no viene de fuera.** Se sirve desde `vendor/gsap/`, con los mismos cuatro archivos oficiales. El apoyo de abajo sigue interceptando jsDelivr por si se prueba una versión anterior: ahora dirá «GSAP 3.13.0 de npm: 0».

La web carga de fuera:

- **Las fotos de LÚMINA y MAREA** desde `d8j0ntlcm91z4.cloudfront.net`.

Si el entorno no llega a esos hosts, una prueba falla por la red y no por el motor. Por eso hay dos formas de ejecutar cualquier prueba e2e, con la misma prueba y las mismas aserciones.

## 1. Preparar (una vez)

Desde la raíz del repositorio:

```bash
npm install --no-save playwright@1.55.0 gsap@3.13.0
```

```bash
npx playwright install --with-deps chromium
```

En Claude Code Cloud Chromium ya está instalado: basta con `npm install --no-save gsap@3.13.0`. Si no hay `package.json`, crea uno antes con `npm init -y` (es lo que hace la CI).

## 2. Con red (los recursos reales)

```bash
node tests/remote-resources-e2e.mjs
```

```bash
node tests/<prueba>.mjs
```

`remote-resources-e2e` comprueba lo que la página necesita de fuera:

- los cuatro scripts de GSAP salen de `vendor/gsap/`, son los oficiales sin tocar, no se pide nada a jsDelivr y la página ejecuta gsap 3.13.0 con sus tres plugins;
- las fotos de LÚMINA y las tres de `presets/MAREA-CLASS06.json` se **decodifican** y miden lo mismo que el original;
- la ficha de un plato abre y cierra.

Imprime el modo y el commit probado.

## 3. Con recursos locales (sin red)

```bash
node --import ./tests/support/local-resources.mjs tests/<prueba>.mjs
```

`tests/support/local-resources.mjs` se carga antes de la prueba y engancha cada contexto de Playwright. Solo actúa en las pruebas: la web publicada no cambia. Sirve en local:

- **GSAP 3.13.0 del paquete npm.** Si la versión instalada es otra, se detiene y dice cómo instalar la correcta.
- **Fotos:** las de `tests/fixtures/remote-media/`. Son las mismas fotos, con las mismas dimensiones, recomprimidas a WebP (9 archivos, unos 2,3 MB). El encuadre, la proporción y el tamaño natural no cambian, así que las medidas de píxeles y posiciones valen igual.
- **Google Fonts:** una hoja vacía. Así la tipografía, la de reserva, es la misma en cualquier máquina. Con red, la página usa DM Sans e Italiana.

Si una foto de cloudfront **no** está en el manifiesto, no se sustituye por otra: responde 404, la prueba lo nota y la salida la lista. Al terminar escribe en stderr qué se sirvió en local, por ejemplo:

```
[recursos locales] GSAP 3.13.0 de npm: 4 · fotos locales: 9 · fuentes vacías: 1 · fotos sin fixture: 0
```

## 4. Cuando cambian las fotos

`tests/fixtures/remote-media/manifest.json` guarda de cada foto:

- la URL;
- las medidas;
- el sha256 del original;
- qué archivos la citan.

Para regenerar las copias, o añadir las URLs nuevas que aparezcan en el repositorio, hace falta red y Pillow:

```bash
python3 scripts/build-remote-media-fixtures.py --scan
```

## 5. En CI

`.github/workflows/remote-resources.yml` ejecuta `remote-resources-e2e` **con red** y **con recursos locales**, y la ficha de producto con recursos locales. Cada módulo nuevo puede añadir a su workflow un paso con recursos locales:

```yaml
- run: npm install --no-save playwright@1.55.0 gsap@3.13.0
- run: node --import ./tests/support/local-resources.mjs tests/classNN-<modulo>-e2e.mjs
```

## 6. Registro

En cada PR se anotan por separado:

- el resultado con recursos locales;
- el resultado con red, con el commit probado.

Una respuesta HTTP 200 solo prueba la entrega. La validación funcional es completar la interacción en Chromium.
