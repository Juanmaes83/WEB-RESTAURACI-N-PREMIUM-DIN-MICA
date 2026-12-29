# La dirección de la tienda (C4)

Hasta hoy la tienda solo se abría con `?tienda=ensayo`. Un cliente habría leído «ensayo» en la dirección, en el título de la página y en el Studio. Ahora hay dos direcciones para cada cosa.

| Qué | Para probar, como siempre | Para clientes, **dormida** | Quién la enciende |
|---|---|---|---|
| La tienda | `?tienda=ensayo` | `?tienda=1` | `TIENDA_TEST` (`tienda-status`) |
| Monta tu plato | `configurador.html?configurador=ensayo` | `configurador.html?configurador=1` | `CONFIGURADOR_TEST` (`configurador-status`) |
| Alérgenos firmados por cocina, en el Studio | `?cocina=ensayo` | El Studio normal, con cuenta | `RESTAURANT_KITCHEN_REVIEW_TEST` (`cocina-status`) |

## Cómo decide

- El servidor contesta para **ese** local. En Producción solo cuenta `MODULES_BY_RESTAURANT` (ver [`ENCENDIDO-POR-LOCAL.md`](ENCENDIDO-POR-LOCAL.md)): `tienda`, `configurador` y `restaurant-kitchen-review`.
- El local sale de la dirección (`restaurantSite`), del Studio con cuenta o de la cookie del dominio propio.
- Si el servidor dice que no, o no contesta, se ve la carta de siempre. La tienda ni se descarga.
- `?tienda=1` y `?configurador=1` preguntan también en localhost. Las de ensayo, no: ahí corren las pruebas.
- «Monta tu plato» devuelve a la tienda por la misma clase de dirección por la que se entró.

## Qué falta para usarla de verdad

1. El sí de Juan para ese local.
2. **La portada todavía no enlaza a `?tienda=1`.** Se decide con el primer local: enlace propio, o que la tienda sea su portada.
3. El formulario de contacto sigue diciendo «Ensayo» cuando no hay una carta publicada detrás. Es verdad: ahí no envía nada. En una carta publicada no lo dice.

Fuera de C4, porque son páginas de prueba con datos inventados: `momentos.html`, `sumiller-ensayo.html`, las de reservas de ensayo, `?reservas=ensayo`, `?recorrido=ensayo` y `?especiales=ensayo`.

Prueba: `node --import ./tests/support/local-resources.mjs tests/tienda-limpia-e2e.mjs` (13 casos, Chrome y motor de Safari en GitHub).
