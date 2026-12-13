# Class 41 · Reservas con elección de mesa

Con el módulo publicado, cualquier «Reservar» de la página (cabecera, portada, ambiente, visita, ficha de un plato, barra móvil) abre un plano del restaurante. El cliente:

- elige fecha, hora y comensales;
- filtra por zona;
- elige la mesa exacta en el **plano 2D**, en la **lista** o en la **vista 3D**;
- ve la foto desde esa mesa;
- la **retiene** unos minutos con cuenta atrás;
- deja nombre y email y **confirma**.

Si la mesa la asigna el personal (el reservado, por ejemplo), el botón es **«Solicitar esta mesa»** y queda pendiente. Con el módulo apagado no se descarga nada y «Reservar» sigue yendo a donde el restaurante lo tenga configurado: su URL externa o el formulario de siempre.

Rama `feature/reservas`, que sale de `feature/muro-carta` (PR #78), igual que Medidor y Luz rasante. Las pruebas con red y con recursos locales de la PR #77 vienen incluidas. Especificación: sección 10 de `ESTADO-MOTORES-Y-PENDIENTES.md`.

**Estado: piloto con disponibilidad SIMULADA.** La prueba real contra un OpenResto de pruebas autorizado, entre dos dispositivos, está **PENDIENTE** (ver el apartado 7). Sin esa prueba el módulo no pasa de piloto a uso operativo.

## 1. Observado frente a inferido

| Fuente | Observado | Inferido / decidido aquí |
|---|---|---|
| Especificación 4.10 / sección 10 | Plano 2D y lista accesibles, vista 3D a demanda que comparte selección, foto desde la mesa, «Reservar esta mesa» sólo con confirmación de mesa exacta, «Solicitar esta mesa» para el personal, credenciales en el servidor, estados diferenciados. | Un único diálogo modal propio, que no toca el formulario antiguo. Una sola geometría (`plan.zones` + `tables`) de la que salen plano, lista y 3D. |
| OpenResto, commit e329cfd (leído en el código) | `POST /api/holds` con `tableId`/`sectionId`. La reserva adopta el `holdId`. Las retenciones viven en memoria, en `HoldService`: 5 min y como mucho 5 por cliente. Devuelve 409 `BookingTableHeld`. Cancelación con `POST /api/bookings/ref/{ref}/cancel`. | El navegador no habla con OpenResto: habla con un **proxy del restaurante** (contrato abajo) que traduce y guarda las credenciales. Una sola instancia, como pide la especificación, y un reinicio pierde las retenciones. |
| OpenSeats (referente de accesibilidad) | Selección de asiento con teclado, estados y lector de pantalla. | Plano y lista como `listbox` con `option` y foco itinerante. Flechas por vecindad espacial en el plano y por orden en la lista. Cada opción anuncia nombre, zona, plazas y estado. |
| OpenPlan3D (técnica 2D↔3D) | Intercambio plano ↔ vista 3D de la misma geometría. | La vista 3D se hace en **CSS 3D, sin dependencias**: la misma geometría levantada, con cámara que viaja a la mesa elegida. No se incorpora ningún editor. |

Decisiones propias:

- Una mesa ocupada o en la que no cabe el grupo se ve, pero no se elige, y dice por qué: «No cabe el grupo: desde 5».
- Cambiar fecha, hora o comensales **suelta la retención** y vuelve a validar la mesa. Si ya no vale, se deselecciona y se anuncia el motivo.
- «Volver a retener» cuando caduca.
- Otra persona retiene la mesa antes: aviso y la mesa pasa a ocupada.

## 2. Qué se reutiliza

- **Los botones «Reservar» existentes** (`.reserve-open`). El módulo los intercepta en fase de captura sólo cuando está montado. Apagado, `app-v4.js#setupReserve` sigue intacto.
- **Studio, Project Model v5 y el cargador progresivo.** Pestaña «Reservas» que escribe en `modules.reservations`. Apagado = cero descargas. La vista 3D se baja sólo al pedirla.
- **Media Library y su selector.** La foto desde cada mesa se sube o se elige y viaja como `{ref}` (`project/reservations/<marca>/…`).
- **La marca.** El acento (`--accent`) y las tipografías (`--serif`, `--sans`) de cada restaurante.
- **El preset de MAREA.** `MAREA-RESERVAS.json` es MAREA-MENU-WALL con el módulo de reservas añadido.

## 3. Arquitectura

| Archivo | Papel |
|---|---|
| `class41-reservations-model.js` | Modelo puro (UMD, probado en Node): normalización, días y horas de servicio, estados de mesa (libre / ocupada / no cabe / no en línea), revalidación, vecinos de teclado, sillas, rótulo corto y ocupación determinista de la demo. |
| `class41-reservations-provider.js` | Interfaz única: `availability`, `hold`, `release`, `book`, `request`, `cancel`. **demo**: en el navegador (localStorage por restaurante; una «persona» por pestaña) y anunciada como SIMULADA. **server**: el proxy del restaurante. |
| `class41-reservations-engine.js` | El diálogo: controles, plano SVG + mesas HTML, lista, ficha con foto, retención con cuenta atrás, formulario, fases (`selected → holding → confirmed / expired`, `selected → requesting → requested`), foco atrapado, Escape, `state()` para pruebas. |
| `class41-reservations-3d.js` | Vista 3D a demanda (CSS 3D). Misma geometría, mismos estados, clic = elegir. Movimiento reducido = salto sin viaje. |
| `class41-reservations-studio.js` | Panel «Reservas». |
| `styles-v41.css` | Diálogo; en móvil, hoja a pantalla completa con plano deslizable y botones de 44 px. |
| `tests/support/reservations-mock-server.mjs` | **Doble de pruebas** del proxy (no es OpenResto). |

Contrato del proxy del restaurante (lo que el proveedor `server` espera):

```
GET    {endpoint}/availability?restaurantId&date&time&seats → {busy:[tableId]}
POST   {endpoint}/holds    {restaurantId,tableId,sectionId,date,time,seats,currentHoldId} → {holdId,expiresAt} | 409 BookingTableHeld
DELETE {endpoint}/holds/{holdId}
POST   {endpoint}/bookings {…,holdId,customer,idempotencyKey} → 201 {bookingRef,status} | 409 HoldExpired | BookingTableHeld
POST   {endpoint}/requests {…,customer,idempotencyKey}        → 201 {bookingRef,status:'pending'}
POST   {endpoint}/bookings/ref/{ref}/cancel
```

El proxy traduce a OpenResto: `date` + `time` → la fecha-hora de OpenResto, `tableId` / `sectionId` → los suyos (el Studio guarda el id de cada mesa en el sistema de reservas) y `idempotencyKey` → reintento seguro.

## 4. Studio

La pestaña «Reservas» tiene:

- **Publicar** y un aviso de estado: sin publicar / demo simulada / servidor / qué falta.
- **Textos:** antetítulo, titular y entradilla.
- **Proveedor:** demo o servidor. Con servidor, la dirección, el id del restaurante y si el sistema confirma la mesa exacta; si no la confirma, todas las mesas pasan a «Solicitar». Además, los minutos que se retiene la mesa.
- **Servicio:** horas, días hacia delante, días cerrados, comensales mínimo y máximo, y la vista 3D sí/no.
- **Zonas:** nombre, tipo, rectángulo y «En línea».
- **Plano pequeño** donde las mesas se **arrastran** (o se mueven con las flechas).
- **Mesas:** nombre, zona, plazas mínimas y máximas, forma, posición, giro, cómo se reserva (al momento o solicitud), «Se reserva en línea», id en el sistema de reservas, nota, foto desde la mesa (subir o Media Library) y su pie. También el botón **«Ver en Reservas ↗»**, que cierra el Studio y abre el diálogo con esa mesa.

## 5. Medios (DEMO)

Seis fotos «desde la mesa» generadas con **Nano Banana 2** (Higgsfield `nano_banana_2_1`): 4:3, 1k, semillas 4141–4146, **9 créditos** en total (1,5 por foto).

- **LÚMINA:** ventanal, barra del chef y terraza.
- **MAREA:** terraza del puerto, sala y reservado.

Cada ficha de mesa las marca como «imagen de demostración». La procedencia completa (prompt, semilla, job, URL, sha256 del PNG y del WebP) está en `assets/reservations/PROVENANCE.json`. Ninguna se reutiliza para otra mesa ni para otra marca.

**Ficha para las fotos reales del restaurante** (una por mesa o grupo de mesas que lo merezca):

| Campo | Valor |
|---|---|
| Escena | Lo que ve un cliente sentado en esa mesa, en servicio. |
| Nombre de archivo | `<marca>-<id de mesa>-desde-mesa.jpg` (p. ej. `lumina-s1-desde-mesa.jpg`) |
| Uso previsto | Ficha de la mesa en Reservas; no se usa en otro sitio. |
| Zona | La de la mesa (sala, terraza, barra, reservado). |
| Encuadre | Desde la silla principal, a la altura de los ojos de alguien sentado (unos 115 cm). Se ve el borde de la propia mesa abajo y lo que da valor a la mesa (ventanal, cocina, mar) en el tercio central. |
| Proporción | 4:3 horizontal. |
| Resolución | Al menos 1600 × 1200. |
| Fondo / alfa | Foto completa, sin recorte ni transparencia. |
| Luz | La del servicio en el que más se reserva esa mesa (cena: luz cálida de sala; terraza: atardecer). Sin flash. |
| Personas | Ninguna reconocible. |

## 6. Verificación

`tests/class41-reservations-e2e.mjs`, 78 comprobaciones sobre el producto real:

1. **Modelo.**
2. **OFF:** sin diálogo, motor, estilos ni descargas, y «Reservar» abre el formulario de siempre.
3. **Escritorio con ratón:** cabecera y ficha de plato; aviso SIMULADA; sin días cerrados; plano, lista, ficha y 3D con la misma mesa; foto; mesa ocupada y «no cabe»; comensales que revalidan; retener con cuenta atrás; validación del formulario; confirmar; cancelar libera la mesa; cambiar la hora suelta la retención; caducidad y volver a retener; solicitud pendiente; Escape y foco de vuelta.
4. **Teclado:** horas con flechas, plano por vecindad, lista, Intro elige, foco atrapado y roles ARIA.
5. **Móvil iPhone 13:** hoja completa, plano deslizable que se centra en la mesa, 44 px, toque en la lista, 3D centrada.
6. **Movimiento reducido** y **fallo de la descarga del 3D:** se avisa y el plano y la lista siguen.
7. **Dos pestañas en la demo:** la segunda no retiene la mesa de la primera.
8. **Servidor simulado y tres navegadores:**
   - carrera por la misma mesa → **una** retención;
   - corte de red al confirmar y reintento → **una** reserva con la misma referencia;
   - el otro navegador la ve ocupada;
   - otro restaurante no la ve;
   - reinicio del servidor → la retención perdida da «caducada» y la reserva confirmada sigue;
   - cancelar por referencia.
9. **Studio → página → Preview real → recarga tras «Guardado»**, más **MAREA** en escritorio y móvil.

Se ejecuta con red y con recursos locales (`--import ./tests/support/local-resources.mjs`), **una ejecución detrás de otra**. Vídeos: `tests/record-reservations-video.mjs` → `tests/video/reservations-{desktop,mobile,marea-desktop}.mp4`.

## 7. Límites y pendientes

- **PENDIENTE · prueba real entre dos dispositivos contra OpenResto.** No hay un OpenResto de pruebas autorizado ni el proxy desplegado. Lo que sí está probado es el **contrato** del lado de la página, con un doble de pruebas que imita el comportamiento leído en el código de OpenResto. Para la prueba real hace falta:
  1. una instancia de OpenResto de pruebas con `GuestsChooseTable` activado;
  2. el proxy desplegado junto a ella, con las credenciales en el servidor;
  3. dos mesas del plano vinculadas a sus `tableId`;
  4. dos dispositivos que intenten la misma mesa y franja.

  Hay que comprobar: una sola confirmación, caducidad, reintento, cancelación, otro restaurante y reinicio.
- La demo guarda en `localStorage`: sólo «compite» entre pestañas del mismo navegador. Dos dispositivos reales necesitan el servidor.
- El plano es propio y simplificado. No se ha hecho el adaptador de importación desde Rubik SOTA Floor Plan, Floorist u OpenCovers (sección 10, «Arquitectura»): queda como pieza aparte si se decide.
- Las horas y las mesas de LÚMINA y MAREA son de demostración.

## Tiempo previsto: licencia de Open-Meteo (revisado el 13/12/2026)

Fuentes: https://open-meteo.com/en/terms, https://open-meteo.com/en/pricing y https://open-meteo.com/en/licence.

- **La API gratuita es sólo para uso no comercial.** Sus términos sólo cuentan como no comerciales las webs privadas o sin ánimo de lucro, sin suscripciones ni publicidad. Una web de restaurante, que es promoción de un negocio, casi seguro cuenta como comercial. Los términos no nombran a los restaurantes: en caso de duda, preguntar a Open-Meteo.
- **Plan comercial.** El más pequeño es «API Standard»: 1 millón de llamadas al mes, a precio fijo mensual (el precio no se ha leído; está en su página de precios). Usa `customer-api.open-meteo.com` con el parámetro `&apikey=`, y la sintaxis es la misma que la de la API gratuita.
- **Atribución.** Es obligatoria también en el plan de pago: un enlace junto a los datos. El diálogo ya enseña «Open-Meteo» con enlace a open-meteo.com.
- **Límites de la API gratuita:** 600 llamadas por minuto, 5.000 por hora, 10.000 al día y 300.000 al mes, por IP.
- **Qué hace el producto:**
  - el Studio avisa de la licencia y ofrece «Servidor de la previsión (opcional, https)»;
  - para producción, ese servidor es del restaurante y llama a `customer-api.open-meteo.com` con la clave;
  - **la clave nunca va en la página**: cualquiera podría verla y gastar el plan;
  - una dirección con parámetros propios (`?x=…`) se respeta y los del tiempo se añaden con `&`;
  - cambiar la dirección vuelve a pedir la previsión;
  - vacío, se usa la API gratuita, válida para la demo.
- **Decisión pendiente del dueño:** contratar el plan comercial y montar el servidor, o apagar «Enseñar el tiempo» en producción.

## Tiempo previsto sin pagar: MET Norway (13/12/2026)

El usuario no quiere pagar el plan comercial de Open-Meteo. La fuente de serie pasa a ser **MET Norway** (`api.met.no`, Instituto Meteorológico de Noruega, Locationforecast 2.0 compact). Sus condiciones las leí el 13/12/2026:

- **Gratis y sin clave, también para uso comercial.** Datos con licencia NLOD 2.0 y CC BY 4.0.
- **Atribución obligatoria.** El diálogo enseña «Datos de MET Norway (CC BY 4.0)» con enlace a `https://api.met.no/`.
- **Identificación.** Una web de poco tráfico puede llamar desde el navegador con peticiones simples; se identifica con la cabecera `Origin`, que pone el navegador. No admiten preflight ni cabeceras propias, y la petición no lleva ninguna.
- **Límites.** Menos de 20 peticiones por segundo en total, y no repetir antes de `Expires`. Aquí se hace una petición por restaurante y visita, y solo al abrir las reservas. Si el tráfico crece, piden un servidor intermedio con caché; su dirección va en «Servidor de la previsión».
- **Alcance.** Unos 9 días. Más allá, el diálogo dice «llega 9 días antes».
- **Sus condiciones las acepta una persona responsable**, no un agente. **El dueño debe leerlas y aceptarlas antes de publicar:** https://api.met.no/doc/TermsOfService

**Open-Meteo sigue disponible** en el Studio («Fuente de la previsión»). Su API gratuita es solo para uso no comercial, pero su **código es abierto (AGPL)**: un servidor Open-Meteo propio se pone en «Servidor de la previsión».

**Diferencias con Open-Meteo**
- MET da horas UTC. Se elige la entrada más cercana a la hora pedida, con un máximo de 3 h; pasados ~2,5 días, la serie es de 6 en 6 horas.
- La hora pedida se interpreta en el reloj de quien reserva.
- La versión compact no trae probabilidad de lluvia: se enseña la lluvia prevista en mm.
- El aviso de lluvia en terraza usa el mismo código WMO equivalente, así que funciona igual con las dos fuentes.

**Pruebas**
- `tests/class41-reservations-e2e.mjs`: adaptador de MET (hora UTC → local, símbolo → texto/icono/código, mm, viento en km/h, alcance, fallo → nada). Las páginas simulan las dos fuentes.
- `tests/class41-reservations-studio-editors-e2e.mjs`: fuente de serie MET con las coordenadas del Studio, petición simple y cita con enlace; cambio a Open-Meteo y servidor propio; persistencia de la fuente.
