# Temperaturas y limpieza (F66)

**Estado (2/1/2027): en borrador y dormida, con la llave `HIGIENE_TEST`.** No sale en la web. Su base no está aplicada.

En el Studio: **Día a día › Turnos y averías › Temperaturas y limpieza**. En el móvil: **Servicio › Temperaturas y limpieza**. Ensayo con datos ficticios: `higiene-ensayo.html`.

## Qué hace

- **Un termómetro por cámara**, con el tramo bueno pintado. Medir son dos toques y los grados.
- Si está **fuera de su límite**, lo dice y pide qué se ha hecho. Sigue en rojo hasta la siguiente medida buena.
- **Lo que toca limpiar**: cada día, cada semana o cada mes. Un toque y queda hecho.
- **El mes**, día a día: todo apuntado, falta algo o algo fuera de su límite. Hasta trece meses.
- **La hoja del mes, para imprimir**: medidas con su hora, límites, limpieza, lo que se salió y qué se hizo, lo tachado y sitio para la firma.

## Para que la hoja valga

- **La hora la pone el servidor.** No se puede apuntar lo de ayer.
- **Un error se tacha, no se borra.** Sigue en la hoja, con el papel de quien lo tachó.
- Cada apunte guarda el nombre y los límites de ese momento. Cambiar la lista no cambia lo ya apuntado.
- Quitar una cámara no la borra de sus meses.

## Los límites

**No viene ninguno puesto.** Los escribe el restaurante con su técnico de seguridad alimentaria. Sin límite, no avisa. Los del ensayo son ficticios y no son un consejo.

**Antes de encenderla en un local, la tiene que validar un técnico.** No está hecho. No decimos que cumpla ninguna norma.

## Quién puede

| Papel | Mide y limpia | Tacha | Cambia la lista |
|---|---|---|---|
| Dueño y encargado | Sí | Todo | Sí |
| Cocina | Sí | Solo lo suyo | No |
| Atención y editor | No | No | No |

Sale el papel de quien apunta, nunca su nombre ni su cuenta.

## Piezas

- `commerce/higiene.mjs`: las reglas.
- `server/higiene.mjs`: `higiene`, `higiene-apunta`, `higiene-tacha` y `higiene-lista`, en `/api/kitchen`.
- `studio-higiene.mjs` y `higiene-en.mjs`: la pantalla y el papel.
- `supabase/candidates/restaurant_hygiene.sql`: **candidata, sin aplicar**.
- Si la red falla y se repite el envío, no se apunta dos veces.

## Límites

- No hay sensores: los grados se escriben. Los aparatos son F67.
- No avisa fuera del Studio ni recuerda que falta medir.
- Es una lista por restaurante. No separa varios locales.
- Sin conexión no se apunta. Lo escrito se queda en la pantalla para probar otra vez.
- Un día sin abrir sale como «falta algo».
- Si cambian las veces al día, los días de antes se cuentan con las de ahora. La hoja de papel no lo nota: enseña solo lo apuntado.
- La tarea «Temperatura de cámaras anotada», de «Apertura y averías», sigue donde estaba. No se rellena sola.
- No hay limpieza programada de lo antiguo.

## Pruebas

- `tests/higiene-pg.mjs`: reglas, base en memoria, permisos, envíos repetidos y meses.
- `tests/higiene-e2e.mjs`: de 320 a 1280 px, español e inglés, letra ancha, teclado, papel y el Studio.
- `tests/studio-movil-e2e.mjs`: cocina mide desde el móvil; atención no la ve.
- Sin probar: impresora, móvil de verdad y una cocina de verdad.
