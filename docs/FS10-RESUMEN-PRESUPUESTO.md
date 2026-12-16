# FS10 · Resumen y presupuesto (contrato)

**Estado: contrato y adaptador en memoria.** El presupuesto real lo crea el servidor (`POST /api/quotes`, guía §9). Depende de la ficha 05 (servidor, Codex), de 21/22 (franjas reales) y, para cobrar, de 41. Hasta entonces la web no carga este módulo: no hay pantalla de pasos, y la tienda de ensayo sigue usando el simulador, el enlace y WhatsApp de Class 32.

## Qué fija (`commerce/quote.mjs`)

- **`requestBody(raw)`.** Recorta la solicitud a lo necesario: sede, revisión, modalidad, franja, líneas (id y cantidad), cupón y contacto mínimo (nombre, teléfono, correo). La dirección solo va con reparto. Precios y tarifas que mande el cliente desaparecen.
- **`memoryQuotes({...}).create(raw)` → 201.** Calcula con el catálogo y la sede: id opaco, caducidad (10 min), moneda, revisión, franja (la pedida si sigue libre o la primera libre), desglose de FS07 y un `digest` de lo que ve el cliente.
- **`confirm(id, {accept: digest})`.** Si cambió el precio, la revisión o la franja, responde 409 con las diferencias y un digest nuevo; el cliente las acepta y repite. Con todo vigente, en una sola operación canjea el cupón y reserva la franja. Repetir la confirmación devuelve lo mismo sin canjear ni reservar otra vez.
- **Códigos:** 201 creado · 200 confirmado · 409 revisión, cambio, franja llena o cupón usado · 410 caducado · 422 elección imposible (cantidad no entera, positiva y ≤ 50; artículo desconocido, agotado o de otra sede; reparto sin dirección, fuera de zona o **sin tarifa**; sin contacto; cupón no válido). 429 y 503 corresponden al servidor real.

## Pruebas

`node tests/fs10-quote.mjs` → 10/10 (16/12):

- ejemplo de la guía: 3880 en recogida y 4179 con reparto;
- pasar a recogida quita tarifa y dirección; se ignoran los precios del cliente;
- una tarifa desconocida bloquea el reparto;
- cantidades inválidas y aislamiento entre sedes;
- revisión distinta;
- cambio de precio con diferencias y aceptación;
- franja llena: propone la siguiente y no reserva sin aceptar;
- caducidad;
- cupón de un uso con dos presupuestos y doble confirmación;
- cupón inexistente.

## Pendiente (bloqueado)

- Servidor y persistencia transaccional (05). En memoria todo es secuencial. El servidor real necesita control de concurrencia, por ejemplo una transacción con bloqueo de fila o un aforo con restricción.
- Pantalla de pasos (contacto, modalidad, franja, dirección condicional, resumen y confirmación), invitado con acceso acotado y prueba de «pérdida de conexión sin vaciar la bolsa». Van con el servidor: sin él serían una simulación que parece real.
- El estado del formulario no debe viajar en la URL, la telemetría ni el almacenamiento público. Es una regla para la pantalla futura.

## Reversión

Módulo puro que la web no importa. Basta con revertir el commit.
