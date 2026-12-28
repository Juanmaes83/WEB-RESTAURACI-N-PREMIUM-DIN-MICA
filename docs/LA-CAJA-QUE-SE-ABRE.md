# La caja que se abre · Order reveal

Lote F, pieza 3. 28/12/2026. Rama `escaparates/lote-f3-caja`. **Dormida** con `CAJA_TEST`; el código impide encenderla en Producción.

## Qué es

En «Tu pedido» (`seguimiento.html`), una caja de cartón de verdad sobre una mesa acompaña al pedido. En la etiqueta van el nombre del local, su color y la referencia. En español y en inglés.

| Estado que manda el servidor | Qué se ve |
|---|---|
| Recibido | La caja vacía y abierta |
| Aceptado | Se forra con papel |
| Preparando | Se llena y **se cierra** |
| **Listo** | **Se abre** |
| En reparto o Recogido | Se cierra y se la llevan |
| Entregado | La mesa, ya vacía |
| Cancelado | La escena se corta donde esté y se apaga |
| Pago pendiente o fallido | No hay caja |

## Reglas que no se saltan

- **Solo «listo» la abre.** La página no mira la hora para mover la caja. Si pasa la hora prevista, sale el aviso de retraso de M09 y la caja sigue cerrada.
- **Cancelar interrumpe.** La escena se para en ese fotograma, en gris, y no se vuelve a mover.
- Si la cocina va más deprisa que la caja, primero se cierra y después se abre. Nunca salta.
- Sin conexión se queda donde está. Al volver, sigue con el estado de verdad.
- La caja es ambiente. No enseña platos: dentro hay paquetes, un tarro y un cubierto. Debajo lo dice, y lo pedido está en la lista.
- El estado sigue escrito en la página como siempre. La caja no se lee en voz alta; su frase sí.

## Dónde está cada cosa

- `commerce/caja.mjs`: qué tramo se ve en cada estado. Puro, sin reloj.
- `server/caja.mjs`: `caja-status` en `/api/quotes`. Apagado no lee la base. Encendido da solo el nombre y el color **publicados**.
- `caja.mjs`, `caja-en.mjs`: la escena y su inglés (también el de «Tu pedido»).
- `order-tracking.mjs` la monta. Dormida, no carga ningún archivo nuevo.
- `assets/biblioteca/caja-pedido/`: 72 fotogramas. Se descargan solo los del estado de ahora. `etiqueta.json` dice dónde caen las esquinas de la etiqueta en cada uno.
- `caja-ensayo.html`: «Tu pedido» de verdad con un pedido **ficticio** y una cocina de mentira para cambiar el estado. `?estado=ready`, `?modo=delivery`, `?tarde`, `?color=1f6b4a`, `?local=Nombre`.

## Si algo falla

Si una foto no llega, se ve la anterior y la caja termina donde debe. Con «reducir movimiento», o en un equipo que no puede seguir la animación, aparece ya en su sitio.

## Origen

Render propio con Blender 5.2 (Cycles) y `tools/caja-pedido.blender.py`. Sin IA, sin modelos ni fotos de terceros. La madera es `assets/momentos/mesa.webp`, que ya estaba en el repositorio.

## Pruebas

```
node tests/caja.mjs
node --import ./tests/support/local-resources.mjs tests/caja-e2e.mjs            # MOTOR=webkit para el motor de Safari
```

6 de reglas y servidor; 16 en Chromium y 16 en el motor de Safari. Vecinas en verde: `order-tracking-ui`, `fs13-tracking-pg`.

## Falta

- **Encargo de Juan del 28/12:** cajas de desayuno, pizza, restaurante y comida asiática, con logo, datos, QR y colores. En cola en [`CAJAS-TAKE-AWAY.md`](CAJAS-TAKE-AWAY.md).
- Auditoría de Muse y OK visual de Juan.
- Probarla en un móvil de verdad y con un pedido de pruebas de principio a fin.
