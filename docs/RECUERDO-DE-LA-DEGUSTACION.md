# Recuerdo de la degustación (F30, con B80)

1 de enero de 2027. **Dormido** con `RECUERDO_TEST` (módulo `recuerdo`). Ensayo con datos ficticios: `recuerdo-ensayo.html`.

**La promesa:** el cliente se lleva lo que probó, con su permiso.

## Qué ve el cliente

En la página del QR de su mesa: «Llévate lo que has probado».

1. Toca los platos que ha probado, hasta 12.
2. Si quiere, pone un nombre, el día, una frase y una foto suya.
3. Lo ve entero antes de llevárselo: portada, sus platos y su foto con la frase.
4. Lo prepara y lo comparte o lo guarda. Son imágenes de 1080 × 1350, todas juntas o una a una.

## El permiso

- Todo se hace en su móvil. Ni lo que elige, ni la frase, ni la foto llegan al servidor o al restaurante.
- Nada se entrega sin que lo pida. Si cambia o quita algo, lo preparado se tira y hay que prepararlo otra vez: **lo retirado no está en el archivo final**.
- La foto sale entera, sin recortar a nadie, y sin los datos de la cámara (lugar, fecha, modelo). Se avisa: «Si hay alguien más en ella, pregúntale antes».
- El nombre del archivo lleva el del restaurante, nunca lo que ha escrito.

## Cómo está hecho

- Servidor: `server/recuerdo.mjs`, por `/api/quotes` (`recuerdo`). Solo lee la carta publicada y la marca. Sin base nueva y sin funciones nuevas de Vercel.
- Página: `recuerdo.html` y `recuerdo.mjs`. Dibujo: `recuerdo-dibujo.mjs`, con Memory Maker, al que se le ha añadido la pieza `imagen` y compartir varios archivos a la vez.
- No lleva precios. Si una foto no la ha subido el local, la página dice «Fotos orientativas de la carta».

## Lo que no hace

- No sabe qué ha pedido la mesa: lo marca el cliente.
- No se guarda: al cerrar o recargar la página, se empieza de nuevo.
- No incluye los vinos de la bodega ni un enlace de vuelta a la web.
- No es un PDF ni un libro impreso.
- El libro de una celebración es otra pieza.

## Pruebas

`tests/recuerdo.mjs` (reparto y servidor) y `tests/recuerdo-e2e.mjs` (página, entrega y medidas). Compartir en WhatsApp desde un móvil de verdad no se ha probado.
