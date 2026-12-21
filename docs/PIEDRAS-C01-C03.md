# Piedras C01–C03 · La visita comercial del piloto (esculpidas el 21/12/2026)

Origen: piedras extraídas el 18/12 (pack `food-studio-pack/piedras`, fuera del repositorio). Método REA + SCULPT: se aprende el patrón (Restaunia, QuedaMesa, Restoo, contra Last y TheFork) y se construye propio. Sin textos, diseño ni marcas de nadie.

**Regla de la cantera:** ninguna piedra se promete en venta hasta que su ficha M esté verificada en Producción. Esta PR deja la visita **preparada para ensayar**, no para vender.

## Decisión de Juan (21/12/2026)

> «Precio provisional 29/49/79 € sin comisiones ni alta.»

- **Provisional:** no es una oferta. La hoja lo dice en cabecera y no se enseña en Producción.
- **Sin decidir:** IVA incluido o no, permanencia, y si «tus clientes y sus datos son tuyos y exportables» se declara (C03). La hoja los muestra como pendientes.
- **Propuesta de Claude, pendiente de Juan:** qué módulos van en cada plan (ver abajo).
- Sustituye a la estimación anterior de 19/39/69 €, que nunca se aprobó.

## Qué se ha construido

| Pieza | Archivo | Piedra |
|---|---|---|
| Informe de 3 mejoras de la carta, solo con datos observables y siempre como borrador | `menu-audit.js` | C01 (M05) |
| Oferta por módulo con el estado real de cada elemento y comprobación de honestidad | `offer-model.js` | C02, C03 |
| Hoja de visita de una página, imprimible: muestra del local + informe, precio y comisiones | `visita.html` | C01–C03 |
| Pruebas (28) y workflow propio | `tests/piedras-visita.mjs`, `.github/workflows/piedras-visita.yml` | — |

**Uso en Preview:** `/visita.html?restaurantSite=<id>`. Carga la carta publicada del local por la misma vía que la web pública (`/api/quotes {action:'site'}`), enlaza a `/?restaurantSite=<id>&carta=lectura` y genera el informe. En el dominio de Producción y en dominios propios la hoja solo dice «Hoja interna: solo disponible en Preview».

### Escalera propuesta (por el dolor que quita)

| Plan | Precio provisional | Dolor | Funciona hoy en Producción | ¿Se vende hoy? |
|---|---|---|---|---|
| Que te encuentren | 29 € | Carta en papel o PDF sin actualizar | Web propia, carta, cambios desde el panel | **Sí** (cuando se apruebe el precio) |
| Que pidan y vuelvan (recomendado) | 49 € | Pedidos por teléfono, no sabes quién vuelve | Lo anterior; pedido de recogida solo en **modo de prueba** | **No:** falta el cobro real verificado |
| Sala sin huecos | 79 € | Mesas vacías por ausencias y esperas | Nada nuevo sobre 49 € | **No:** reservas, lista de espera, Atención 24/7 y dominio sin hacer |

Todo lo demás (alérgenos revisados por cocina, QR estable y A4, club, reseñas, reservas, lista de espera, Atención 24/7 y dominio) aparece como «Próximamente · no incluido todavía». `offer-model.js` lo comprueba: nada figura como «Funciona hoy» sin evidencia citada de `docs/M01-PRODUCCION.md` §7, y un plan solo se marca vendible si aporta algo que funciona en Producción **con cobros reales**.

### «Sin comisiones» (C03): comprobado en el código

- `server/connect.mjs` cobra con **cargos directos** en la cuenta de Stripe del local (cabecera `Stripe-Account`) y **sin `application_fee_amount`**: Food Studio no se queda nada de cada venta.
- **Coste externo declarado aparte:** la comisión de Stripe por cada pago la cobra Stripe al local, según su tarifa. No se esconde dentro de la frase.
- **Rival (Last):** la tabla de `last.app/precios`, consultada el 21/12/2026, indica «4 % + 0,20 € por venta» en tienda online y QR, además de la cuota. La misma página dice en otro bloque que la tienda online va «sin comisiones». Por esa contradicción la cifra queda marcada **«no usar aún»**.

## Validado / CI verde sin probar / Decisión de Juan

**Validado (local, 21/12):** 28/28 en `tests/piedras-visita.mjs`, en escritorio y móvil, con la carta servida por una ruta simulada: banner provisional, informe con 3 mejoras reales y orden precio → alérgenos → foto, alérgenos nunca deducidos, enlace a la carta del local, un solo plan recomendado, 49 € y 79 € «Aún no se vende», comisiones con Stripe declarado, sin desbordamiento. Contrato estático de la clase 04 en verde.

**Sin probar:** la hoja en la Preview desplegada contra una carta publicada real del sandbox; la impresión en papel; una visita real.

**Decisión de Juan:**
1. Aprobar o cambiar el reparto de módulos por plan y sus nombres.
2. IVA incluido o no, y permanencia.
3. Declarar o no «tus clientes y sus datos son tuyos y exportables».
4. Si se usa la cifra de Last en visita, tras aclarar la contradicción de su página.
5. **El repositorio es público:** al fusionar, el precio provisional queda visible en el código. Si no se quiere, esta PR espera a que el repositorio vuelva a ser privado.

## «Hecha cuando» de cada piedra (estado)

- **C01:** falta M04 (alta desde la foto de la carta) y una visita real con un local del piloto. Hoy la muestra funciona con locales que ya tienen carta publicada.
- **C02:** falta la aprobación final del precio y del alcance, y que 49 € tenga cobro real verificado.
- **C03:** la frase es verdad en el código para el pedido de recogida; falta reconfirmar la cifra del rival y la decisión sobre los datos del cliente.
