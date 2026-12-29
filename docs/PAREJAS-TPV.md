# Tu carta y tu TPV · parejas de productos

Estado: **dormida**. En ensayo se enciende con `TPV_PAREJAS_TEST=1`. En Producción, solo en el local que nombre la lista ([`ENCENDIDO-POR-LOCAL.md`](ENCENDIDO-POR-LOCAL.md)), hoy vacía. Sin migraciones.

## Para qué sirve

El TPV vende el código «0143» y la carta tiene «Arroz meloso». Hasta que alguien dice que son lo mismo, el cierre del día marca «producto sin traducir» y «Pregúntale a tu restaurante» no sabe qué plato se vendió. Es un paso necesario con cualquier TPV, y también para enviarle los pedidos de la web.

## Cómo se comporta

- Lista lo que el TPV ha vendido en 90 días, primero lo que más dinero mueve.
- Cada código se empareja con un plato, una copa o una botella de la carta **publicada**, o se marca «No es un plato».
- Sugiere solo si el nombre es el mismo (sin mirar tildes ni mayúsculas) y no hay dos iguales. **Nada se guarda sin pulsar Guardar.**
- Avisa si el precio del TPV y el de la carta no coinciden.
- Vale para lo ya vendido: el aviso guardado no se toca y la pareja se aplica al leer (`remap`).
- Al cambiar de TPV, las parejas del anterior se apartan. Si se vuelve a él, regresan.

## Dónde está

| Parte | Archivo |
|---|---|
| Reglas | `integrations/pos-parejas.mjs` |
| Servidor | `server/pos.mjs` (`pairs`, `savePairs`), `POST /api/pos` con `pairs` y `pairs-save`, solo el dueño |
| Pantalla | `studio-tpv-parejas.mjs`, inglés en `tpv-parejas-en.mjs` |
| Pruebas | `tests/tpv-parejas.mjs`, `tests/tpv-parejas-pg.mjs`, `tests/tpv-parejas-ui.mjs` |

## Fallo corregido de paso

Al guardar el nombre del TPV, el Studio reenviaba las parejas que tenía al abrirse, y podía pisar las nuevas. Ahora no las envía y el servidor conserva las suyas.

## Límites

- Probado con datos ficticios, sin ningún TPV real.
- El nombre del producto solo sale si el TPV lo manda en la línea (`name`). Si no, se ve el código.
- Nuestro adaptador de Square recibe el total de cada venta, sin platos: ahí no hay nada que emparejar, y la pantalla lo dice.
- Lee 90 días de ventas en cada consulta. Con un local de mucho volumen habría que medirlo.
