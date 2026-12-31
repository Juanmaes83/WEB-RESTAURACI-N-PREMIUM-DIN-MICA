# Los mensajes de voz de la fiesta (B54 y la voz de B55)

Quien viene deja un mensaje de un minuto. Quien no puede venir, también. Solo los oye quien celebra. Dormidos con `VOZ_FIESTA_TEST`.

## Cómo va

1. **El Studio.** Al poner la cámara de la fiesta salen dos enlaces más: para dejar un mensaje y para oírlos. Usan las mismas llaves.
2. **Quien deja el mensaje** abre `voz.html`, o llega desde la cámara. Graba, se escucha y decide si lo manda. Puede grabar otra vez.
3. **Quien celebra** los oye de uno en uno o todos seguidos, los guarda y los descarga en un `.zip`.

## Reglas

- **Escucha privada.** Quien graba no oye los de los demás, ni después. El servidor no le da ni sus nombres.
- **Tres mensajes por móvil, de un minuto.** Retirar uno deja sitio para otro. Como mucho 600 por fiesta, contando los retirados.
- **Desde que hay enlace hasta tres días después de la fiesta.** La pausa de la cámara los para también.
- **Retirar el propio, siempre.** Se borra el archivo y el enlace de antes deja de abrir. Quien los oye también puede borrar.
- **Sin permiso de micrófono** se puede elegir una grabación que ya se tenga. Vale su primer minuto.
- **Sin cobertura espera en el móvil** y sale solo, también si se cierra la página.
- **Si entra una llamada** o se cambia de aplicación, se corta y se conserva lo grabado.
- **El micrófono se suelta al parar.** Nada sale del móvil hasta tocar «Mandar el mensaje».
- **Un solo formato:** WAV de 24 kHz. Safari y Chrome graban cosas distintas; así se oye en todos. El servidor rehace el archivo y solo deja pasar el sonido.
- **Se borran a los noventa días** de la fiesta.

## Lo que hay que saber

- Hace falta poner la cámara de la fiesta: de ahí salen las llaves.
- Un minuto pesa 2,9 MB. Cien mensajes de un minuto son casi 300 MB.
- El límite es por móvil, no por persona.
- La voz es un dato personal. El texto, con el abogado antes de abrirlo a clientes.
- Si se borra un local entero, sus archivos pueden quedarse en el almacén, igual que las fotos.

## Archivos

| Qué | Dónde |
|---|---|
| Página | `voz.html`, `voz.css`, `voz-pagina.mjs` |
| Grabar | `voz-grabadora.mjs`, `voz-muestras.js` |
| Ensayo | `voz-demo.mjs`: `?ver=mesa`, `?estado=vacio`, `pausa`… Lo que suena es un murmullo hecho a máquina |
| Reglas | `commerce/voz-fiesta.mjs` |
| Servidor | `server/voz-fiesta.mjs`, por `/api/quotes` |
| Base | `supabase/candidates/restaurant_party_voices.sql`, aplicada en Producción el 31/12 |

## Pruebas

- `tests/voz-fiesta.mjs`: el archivo, la base y el servidor.
- `tests/voz-fiesta-e2e.mjs`: la página en Chromium y Safari, y de punta a punta desde la cámara.

## Falta

1. Un móvil de verdad con su micrófono, sobre todo un iPhone.
   En Firefox 162 de verdad ya se ha probado aquí, con micrófono simulado (31/12).
2. El resto de B55: vídeo y quiosco en la sala.

## Nivel de Studio (31/12, a petición de Juan)

- Quien celebra oye los mensajes en **el tocadiscos de la casa**: el nombre va impreso en el disco, el brazo baja y avanza con la voz. `voz-disco.mjs` reutiliza las piezas de `tocadiscos.js` y su render. Si no carga, las voces se oyen igual.
- En el móvil, la cámara y las voces llevan arriba la foto del sitio de la fiesta. Antes solo se veía en pantalla grande.
- La puerta del libro (`libro.html`) es ahora su tapa: tela, lomo e hilo de oro, sobre la foto de la tarta de la biblioteca.
- No se ha generado ninguna imagen nueva.
