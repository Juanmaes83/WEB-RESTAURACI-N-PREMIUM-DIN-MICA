# Un QR para cada plato (C43)

**Dormido.** Se enciende con `QR_PLATO_TEST` en una Preview, o con `qr-plato` en `MODULES_BY_RESTAURANT` (ver [`ENCENDIDO-POR-LOCAL.md`](ENCENDIDO-POR-LOCAL.md)). No necesita ninguna tabla.

## Qué ve el restaurante

En el Studio, la tarjeta **Un QR para cada plato**. Elige platos, ve el cartel con su foto y su marca, y prepara la hoja A4: de mesa (4 por hoja) o para la barra (8 por hoja). También puede descargar solo el código. Un plato que aún no está en la web publicada lleva el aviso «Sin publicar».

## Qué ve el cliente

Escanea y se abre `plato.html`: el plato en grande, el precio de hoy, si está agotado, qué lleva, los alérgenos y otros platos. En español o inglés, según su teléfono.

Para probarlo con datos inventados: `qr-plato-ensayo.html`.

## Por qué no caduca

- El código lleva solo el local y el plato (`/plato.html?r=…&p=…`). **El precio no está en el papel**: se lee de la última web publicada en cada visita.
- Cambiar nombre, foto o precio no toca el código. Borrar el plato y crearlo de nuevo, sí: es otro plato.
- Si el plato se quita, la página lo dice y ofrece otros.
- Si el módulo está apagado, el local no ha publicado o falla la red, el papel abre la carta por ese plato.
- La dirección lleva el dominio desde el que se imprime. **Hay que imprimir desde el dominio definitivo**, no desde una Preview. Es igual que en los QR de mesa.

**Alérgenos:** solo salen si la cocina ha firmado esa versión de la carta. Si no, la página dice que se pregunte en sala. Nunca se deduce nada.

## Pruebas

- `node tests/qr-plato.mjs` (servidor y dirección)
- `node --import ./tests/support/local-resources.mjs tests/qr-plato-e2e.mjs` (`MOTOR=webkit` para el motor de Safari)
