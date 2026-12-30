# Volver a una versión anterior, y recuperar un local (V6 y V14)

**Dormido.** Se enciende con `VUELTA_ATRAS_TEST` en una Preview, o con `vuelta-atras` en `MODULES_BY_RESTAURANT` (ver [`ENCENDIDO-POR-LOCAL.md`](ENCENDIDO-POR-LOCAL.md)). Necesita la tabla de `supabase/candidates/restaurant_publication_restore.sql`, que **no está aplicada** en ninguna base.

## Qué ve el restaurante

En el Studio, dentro de «Publicar y copias», la tarjeta **Versiones de tu web**: lo que se ve ahora y las anteriores, cada una con su foto, su fecha y lo que cambiaría («Arroz a banda: de 2,20 € a 22 €»). Se vuelve en dos toques. Guarda la lista de las 8 últimas; las más antiguas siguen en la base.

Para probarla con datos inventados: `versiones-ensayo.html`.

## Cómo funciona

- **Volver es publicar otra vez** aquella versión, con número nuevo. La web, el precio del pedido, los QR y la carta de cocina leen siempre «la última publicada», así que cambian a la vez. No se ha tocado ninguna función que ya existiera.
- **El borrador no se toca.** Solo avanza su número de versión.
- **Lo agotado hoy sigue agotado.**
- **No se borra nada.** La versión retirada queda en la lista y se puede volver a ella.
- **Puede quien puede publicar:** el dueño y, si están los permisos del equipo, quien los tenga.
- Si alguien publicó o guardó mientras tanto, no se hace nada y se explica.

**Alérgenos:** la firma de la cocina va con cada versión. Al volver, los alérgenos salen como pendientes hasta que la cocina firme otra vez. Es a propósito: ante la duda, no se afirma.

## Recuperar un local desde su copia (V14)

1. Sacar la fila del local de `restaurant_projects` y su carpeta de fotos de `restaurant-drafts`.
2. `node scripts/restaurant-recovery.mjs fila.json carpeta-del-local destino-nuevo`. Comprueba que todo es de ese local y que no falta ninguna foto. Ver [`RESTAURACION-03.md`](RESTAURACION-03.md).
3. Poner `project.json` como borrador nuevo del local y publicarlo. Si el local se borró entero, se vuelve a crear con su mismo identificador y su dueño.

Ensayado en una base en memoria con tres locales: se estropea uno, se recupera, y los otros dos no cambian ni una letra. **Falta** ensayarlo con una copia real, que pide el sí de Juan. La copia no trae el historial de versiones, ni pedidos, ni clientes: eso es la copia completa de la base.

## Pruebas

- `node tests/versiones.mjs` (reglas y base en memoria)
- `node --import ./tests/support/local-resources.mjs tests/versiones-e2e.mjs` (`MOTOR=webkit` para el motor de Safari)
