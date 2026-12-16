# FS09 · Localizador y capacidad (ensayo)

Solo con `?tienda=ensayo` y con `modules.storefront.locations` configurado. Sin esa configuración la tienda queda como en FS01–FS08. Fuera del ensayo no cambia nada. Datos ficticios.

## Configuración

```json
"modules.storefront.locations": [
  { "id": "centro", "name": "Lúmina Centro", "timezone": "Europe/Madrid", "currency": "EUR",
    "lat": 38.345, "lon": -0.481, "postcodes": ["03001", "03002"],
    "pickup": { "enabled": true },
    "delivery": { "enabled": true, "postcodes": ["03001"], "feeMinor": 299 },
    "hours": { "mon": [["13:00","16:00"],["20:00","23:30"]], "sat": [["20:00","02:00"]] },
    "exceptions": [ { "date": "2026-12-25", "closed": true },
                    { "date": "2026-12-31", "hours": [["13:00","17:00"]] } ],
    "prepMinutes": 20, "slotMinutes": 15, "capacityPerSlot": 4, "preorderDays": 0,
    "unavailable": ["dish-07"] }
]
```

Importes en céntimos. `postcodes` es la zona cercana (búsqueda de recogida); `delivery.postcodes` es la zona de reparto. `unavailable` son platos que esa sede no sirve.

## Qué añade

- **Modelo puro** (`commerce/locations.mjs`):
  - sedes con huso IANA validado, moneda, horario semanal, excepciones, preparación, franjas, aforo por franja y zonas;
  - un tramo que cruza medianoche (20:00–02:00) pertenece al día en que empieza: su festivo lo cierra entero y la madrugada sigue siendo «hoy»;
  - las franjas se recorren en instantes UTC y se leen en la hora de la sede: con el cambio de hora de marzo, 02:00–02:59 no se ofrece; en octubre, la hora repetida da dos franjas distintas, cada una con su aforo;
  - solo se ofrecen franjas del día de servicio en curso (`preorderDays: 0`). Si hoy no queda hora, dice por qué (festivo, aforo completo o ya cerró) y cuándo vuelve a abrir, sin prometer plaza;
  - **nunca promete reparto** sin zona, tarifa definida y franja libre;
  - motivos legibles: código mal escrito, no cubierto, modalidad no ofrecida, fuera de zona, sin tarifa, cerrado hoy, sin horas libres, ya cerró.
- **Vista** (`commerce/locator.mjs`, montada por `commerce/storefront.mjs`):
  - búsqueda por código postal con recogida y reparto separados;
  - lista con abierto/cerrado, primera hora (en la hora del local) y motivo; los locales que no pueden atender no se pueden elegir;
  - «Usar mi ubicación» pide la posición **solo al pulsarlo**. Si se deniega, se explica y la lista sigue. La posición no se guarda ni sale del navegador;
  - cambiar de sede con platos en el pedido: si alguno no se sirve allí, cambia de precio o de moneda, se enseña **antes** y se pide confirmación (`commerce/bag-scope.mjs`). Escape o «Seguir en el local actual» no cambia nada. Confirmar cambia de sede y vacía el pedido;
  - el código postal no sale en ninguna petición (analítica incluida).
- **Sin mapa en esta ficha.** El mapa con consentimiento y «Cerrar y retirar permiso» sigue siendo el de Class 16 (Visita). Esta ficha no carga Google Maps.

## Pruebas

| Prueba | Resultado (16/12) |
|---|---|
| `node tests/fs09-locations.mjs` | 13/13 |
| `node tests/fs09-localizador-e2e.mjs` | 14/14 (Chrome for Testing 158 con recursos locales; la CDN está bloqueada en este entorno) |
| `FS09_MODE=local node tests/fs09-localizador-e2e.mjs` | 14/14 |

Casos cubiertos: dos sedes con el mismo código (una cerrada por festivo, otra sin plazas), medianoche, festivo, cambio de hora (marzo y octubre), otro huso (Atlantic/Canary), código no cubierto o mal escrito, reparto sin tarifa, geolocalización denegada y concedida, teclado (Enter, Escape y foco de vuelta), 390 px, 16 px en el campo y botones de 44 px.

La e2e usa hora fija (`page.clock.setFixedTime`, miércoles 16/12/2026 21:00 en Madrid).

## Límites y bloqueos

- **Ocupación de franjas:** resuelto en el servidor (16/12, ver abajo). En el ensayo sin carta publicada sigue vacía.
- **Bolsa por sede:** al confirmar el cambio, el pedido se vacía entero. Conservar las líneas que sí se sirven en la nueva sede necesita la bolsa por sede en el motor del pedido (`scopeKey`), que queda pendiente.
- **Consola multisede (ficha 54):** sigue dependiendo de 02 y 21.
- **Revisión pendiente en un móvil físico:** teclado numérico y permiso de ubicación del sistema.

## Reversión

Quitar `modules.storefront.locations` de la configuración apaga la vista. Para retirar el código, revertir el commit de la PR: no hay datos persistidos salvo la sede elegida en `sessionStorage` (`restaurant.fs09.<local>`).

## Ocupación real (16/12)

- `POST /api/quotes {restaurantId, action:'occupancy'}` devuelve las plazas ocupadas por sede y franja (de `quote_slot_bookings`, que llena la confirmación de FS10). Sin datos de clientes.
- `commerce/occupancy.mjs`: en una carta publicada (`?restaurantPublication=…`) el localizador la pide al abrirse y cada minuto. **El código postal no sale del navegador**: la búsqueda se sigue haciendo en local con esas cifras. Sin red, se queda la última cifra.
- El servidor garantiza el aforo al confirmar (bloqueo por franja) aunque la cifra del navegador esté un minuto atrasada: si la franja se llena, el presupuesto pasa a la siguiente libre.
- Prueba: `tests/fs09-occupancy-pg.mjs` (5/5). La e2e del localizador sigue en 14/14.
