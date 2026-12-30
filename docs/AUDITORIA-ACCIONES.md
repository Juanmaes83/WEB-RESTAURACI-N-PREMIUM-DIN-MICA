# Acciones (AR01–AR20): auditoría y plan de integración

30/12/2026. **Nada fusionado en main y nada encendido.** Juan autorizó la opción A el 30/12: una sola PR en borrador, desde `clientes/acciones-integracion`. El trabajo está en `clientes/acciones-ar20` (`f2c2b562`) y su documentación en `docs/acciones-redes-auditoria` (`462d451e`).

## Comprobado

Fusión de ensayo en una copia de usar y tirar: AR20 + el main de hoy (`0b0e6f8d`) + C11, C13 y C25, que aún no están en main.

- **main ha avanzado 45 commits** desde la base de Acciones, no 19.
- **Conflictos: tres, no uno.**
  - `server/encendido.mjs`: la lista de llaves. Se conservan las 63: 11 de Acciones, 8 de este lado y 44 comunes.
  - `studio-orden-datos.js`: textos en inglés. Solo aparece por la C25; se suman los dos.
  - `tests/tpv-envio-pg.mjs`: el horario de la prueba. Se juntan las dos correcciones.
- Archivos que tocan las dos partes: esos tres y `restaurant-cloud-preview.js`, `server/commerce-http.mjs`, `server/site.mjs`, `studio-qr.mjs`, `tests/encendido-por-local.mjs`. Git los une solo. Lo que añade Acciones en los cuatro primeros está leído a mano: solo suma.
- **Pruebas de Acciones sobre la mezcla, en Chromium: 37 de 38 pasan** (21 de servidor y 16 de pantalla). La que falta, `acciones-concurrencia`, necesita un PostgreSQL de verdad y aquí no hay.
- Pruebas compartidas que pasan: `tpv-envio-pg`, `m03-qr-pg`, `m03-qr-ui`, `juegos`, `recordatorio`, `connect-pg`, `fs07-promotions`, `fs10-quote-pg`, `online-checkout-ui`, `site-public-ui`, `encendido-por-local`, `publicar-redes-e2e`, `studio-orden-e2e`. `studio-palabras-e2e` también pasa, lanzada por partes.
- **Las reglas de la casa dan 24 avisos.** Llegaron a main después que Acciones: 11 llaves sin documento en `docs/`, 11 pruebas que el flujo ejecuta en un bucle y la regla no reconoce, `accion.html` sin fila en el plan del Studio, y una instalación sin límite de tiempo. Ninguno es un fallo del producto. **Sin arreglarlos no hay verde.**
- Las 20 PR siguen abiertas y en borrador.

## Supuesto, sin comprobar

- Que pase entero en el motor de Safari y en GitHub: solo se sabrá con la PR.
- El SQL (29 tablas, 2.008 líneas) no se ha aplicado a ninguna base. Solo se ha probado en memoria.
- Mucha gente a la vez.

## Lo que se repite

| Pieza | Aquí | En Acciones | Propuesta |
|---|---|---|---|
| Crear un cupón | C25, `studio-cupones.mjs` | `commerce/cupones-studio.mjs` | Los dos escriben en el mismo sitio. Dejar C25 como pantalla y que Acciones elija un cupón de la lista |
| Ruleta, rasca y sorteo | C6, `JUEGOS_TEST` | AR15, `ACCIONES_JUEGO_TEST` | Conviven apagados. C6, para el club de todo el año; Acciones, para una campaña con fechas. No encender los dos en un local |
| Calendario de redes | C26 | Usa el mismo | Nada que hacer: Acciones entra como pestaña |

## Lo que un dueño no entendería

**Arreglado el 30/12**, en la misma PR. Juan pidió que toda ficha nueva lleve el diseño y la forma de usar del Studio. La lógica, la base de datos y el servidor de las 20 fichas no se han tocado.

| Antes | Ahora |
|---|---|
| Una lista larga de campos | Cuatro pasos: qué quieres hacer, cuándo, el premio o el descuento y las condiciones. Lo que se toca poco, en «Más opciones» |
| Un desplegable para elegir el tipo | Tres tarjetas con foto |
| La fecha escrita a mano con su desplazamiento | Un calendario, a la hora del local. Se guarda igual que antes |
| «local-a · Europe/Madrid» | El nombre del local. Con un solo local, ni se pregunta |
| Céntimos e identificadores de platos | Euros y una lista de platos con casillas |
| La página del cliente, siempre verde | Con el logotipo, los colores y la letra del local (C17) |

Lo que se vio en las capturas y ya no está:

- La fecha se escribe `2098-01-01T10:00+01:00`. Tiene que ser un calendario y una hora.
- El local sale como «local-a · Europe/Madrid».
- El cupón pide céntimos e identificadores de platos.
- «Revisión 3», «Ensayo privado», «desplazamiento».

Sin comprobar todavía: el calendario en un iPhone de verdad. El orden de día y mes lo pone el idioma de cada aparato.

## A o B

| | A · una sola PR desde AR20 | B · las 20 en orden |
|---|---|---|
| Trabajos de GitHub, calculados con los filtros de cada flujo | unos 214 por pasada | unos 2.841, y más si hay que repetir |
| Conflictos | Una vez | Hasta 20 veces: cada fusión mueve main |
| Fallos que ya conocemos | Resueltos en AR20 | AR10–AR17 fallan de 0:00 a 9:59 |
| Reglas de la casa | Se cumplen una vez | Hay que cumplirlas en cada una |
| Historia | Se conservan todos los commits | Igual |
| En contra | Es grande: 115 archivos, casi 12.000 líneas | Días de espera |

**Recomendada: la A.** Su riesgo es el tamaño. Baja porque 96 de los 115 archivos son nuevos y todo queda apagado.

## Plan, si Juan dice que sí

1. Esperar a que C11 y C13 estén en main, para resolver los conflictos una vez.
2. Rama nueva `clientes/acciones-integracion` desde `clientes/acciones-ar20`. Las ramas `acciones-arNN` no se tocan.
3. Incorporar main y resolver los conflictos sumando.
4. Traer los documentos de `docs/acciones-redes-auditoria` y cumplir las 24 reglas.
5. Pasar en local todas las pruebas de Acciones y las compartidas.
6. Un solo push y una PR en borrador. **No se fusiona hasta que Juan lo diga.**
7. Al fusionar: comprobar main y Producción, y apuntarlo. Cerrar las 20 PR antiguas solo si Juan lo pide.
8. Después, y aparte: los textos que no se entienden y el cupón repetido.

Fusionar no enciende nada. Para encender faltan la gestoría, la privacidad, la base de datos y las cuentas de redes.
