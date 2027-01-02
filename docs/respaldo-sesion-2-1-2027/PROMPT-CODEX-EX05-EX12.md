# Encargo para Codex · Cierre de EX01 a EX12

Repositorio: Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA (público). Responde en español.
Claude ha auditado `e268c968` (#471), que lleva dentro las doce piezas. **Los 17 puntos del encargo anterior están hechos y comprobados en Chromium.** EX01 a EX04 quedan cerradas: no las toques. Este encargo sustituye al anterior.

Trabaja en tus ramas y sube cada cambio a la siguiente con un merge normal, sin forzar. Solo `labs/` y tu guía de #459.

La idea de Juanma: cada pieza vale como juego Y de verdad. Ninguna puede acabar en un callejón sin salida.

## Primero, lo que impide usarlas de verdad

1. **EX12: una fiesta se da por terminada a medianoche.** Comprobado: empieza el sábado a las 22:00 y a las 00:30 ya dice «Terminado», con la gente dentro. Acepta `event.fin` (ISO con desfase). Entre `fecha` y `fin`, el estado es «Ahora». Sin `fin`, se cierra a las 06:00, hora local, del día siguiente. Rechaza un `fin` anterior a `fecha`.
2. **EX12: sin platos no hay ningún botón.** Comprobado: con `ids:[]` no aparece «Reservar». Un concierto puede no tener carta. Las acciones del evento van aparte de las del plato, debajo de la fecha, y salen aunque no haya platos.
3. **EX12: el aviso no dice de qué evento es.** Hoy llega `{experience, action, ids}` con ids de platos. Añade a `onAction` un campo opcional `ref`, por ejemplo `{tipo:'evento', id}`. Es para todas las piezas y no cambia lo que ya hay. Documéntalo en `labs/comun/README.md`.
4. **EX12: completo no es el final.** Con «Completo», deja pasar solo las acciones que el anfitrión marque con `siCompleto:true` (por ejemplo, «Avisadme si queda sitio»). Con «Terminado», ninguna.
5. **EX11: la dedicatoria no va a ninguna parte.** Añade, solo si el anfitrión lo permite:
   - «Guardar imagen»: descarga en el dispositivo un PNG con el dibujo, el mensaje y el nombre del local. No sale nada de la pantalla.
   - «Dejarla en el libro»: llama a `onAction` con `ref` y la imagen (`Blob`) solo al pulsar, después de marcar una casilla de permiso, sin marcar de entrada. El laboratorio no guarda ni envía: eso lo conecta Claude con el libro de celebraciones (`docs/CELEBRACIONES.md`).
   - Cambia la nota «No se guarda ni se envía» según lo que de verdad pueda pasar.
   - Si `onAction` falla, dilo y conserva la dedicatoria.

## Después, fallos comprobados

6. **EX10: borrar un recuerdo corta otro.** Si suena el recuerdo 2 y se llama a `cerrar.remove()` con el 3, la pantalla salta al 1 y se calla. Sigue en el que se ve. Solo cambia y se calla si se borra ese mismo. Si era el último, enseña el estado vacío.
7. **EX08: sin tope y sin carga diferida.** Con 150 fotos crea las 150 de golpe. Enseña 12 y un botón «Ver más», y usa `loading="lazy"`.
8. **EX08: una foto rota deja un marco vacío.** Quita el marco entero. Si no queda ninguna, enseña el estado vacío.
9. **EX06: con `menu:null` se rompe** si el premio lleva `dishId`. El premio se enseña igual.
10. **EX11: «Borrar» quita dibujo y texto sin vuelta atrás.** Que «Deshacer» lo recupere.

## Por último, acabado

11. **EX05: los motivos se leen como código** («Salado · coincide / Caliente · coincide»). Si cumple todo: «Justo lo que pedías». Si no, una frase natural, solo con lo que no cumple: «No es contundente». Lo que no consta: «Preguntad si es caliente».
12. **EX06: la foto del premio sale pegada a la izquierda** a 320 px. Céntrala y hazla más grande: es el momento del premio.
13. **EX09: cambiar de idioma calla la música.** Es la misma pista: que siga. Y que se repita, porque las pistas de la casa están hechas para dar la vuelta sin corte.
14. **EX09: el disco es más pobre que el nuestro.** Ya hay un tocadiscos realista (`docs/EL-TOCADISCOS.md`). No lo copies ni lo rehagas: cambia el «01» por el nombre del espacio y acepta una foto del espacio, opcional. Claude decidirá al integrar cuál de los dos se usa.
15. **EX12: no enseñes «Europe/Madrid».** No le dice nada a un cliente. Pon «hora de Madrid» solo si quien mira está en otra zona horaria. Acepta también una foto del evento, opcional.
16. **EX08 y EX10: el título lo puede cambiar el local** (`options.title = {es,en}`). Sin él, el de ahora.

## Pruebas nuevas

- EX12: antes, durante, pasada la medianoche, después de `fin`, sin `fin`, sin platos, completo con y sin `siCompleto`, y el cambio de hora de marzo y octubre.
- EX11: guardar imagen, permiso sin marcar, fallo del anfitrión y deshacer tras borrar.
- EX10: borrar otro, borrar el que suena y borrar el último.
- EX08: 150 fotos, una rota y todas rotas.
- EX06: `menu:null`. EX09: cambio de idioma sonando.
- A 320 px, en español e inglés, con teclado y con movimiento reducido. Las pruebas anteriores siguen en verde.
- WebKit: si no puedes descargarlo, dilo. No lo des por probado.

## Límites

Sin datos reales, pedidos, cobros, premios, envíos, Producción, migraciones, secretos ni dependencias nuevas. Sin forzar ni lanzar Actions a mano. No fusiones ni actives nada: lo autoriza Juanma.

Al terminar, comenta UNA vez en #471: commit completo, qué has cambiado punto por punto, pruebas y resultado, y qué queda sin probar.
