# Preview «Todo junto» · 27/12/2026

Pedida por Juan la noche del 27/12: abría el Studio y no encontraba las últimas mejoras. Cada Preview encendía solo lo suyo y la demo de inversores se había quedado en la madrugada del 27/12. **Solo Preview y base de ensayo.** Sin Producción, sin cobros y sin datos reales.

## Qué es

- **Rama:** `demo/todo-junto-27-12`. Lleva `main` (`d3a66f8`), el lote 6 de Momentos en el Studio y los arreglos de la #365. No tiene PR y **no se fusiona**. La demo de inversores (`demo/inversores-23-12`) no se ha tocado.
- **Portada:** `demo.html`, con 67 enlaces: lo último, las 20 escenas de Momentos, Carta Viva, las 19 portadas, la web y las reservas, la mesa y el panel del dueño. En cada página hay una pestaña «Demo» para volver.
- **Casa Marina** (`e5a13000-2712-4000-8000-00000000a11a`): local inventado, solo en la base de ensayo, con todo a la vez: portada «Ocean in the Room», Carta Viva «Editorial Gourmet» y nueve escenas.
- **Interruptores:** 21, solo en esa rama: los 20 de la demo de inversores y `STUDIO_MOVIL_TEST`. Sigue apagado `ATTENTION_SYNC_TEST`.

## Comprobado

- Los 67 enlaces a 390 px, en Chromium: sin errores, sin peticiones fallidas, sin desbordes y con vuelta a la portada.
- Casa Marina en Chromium y WebKit, a 390 y 1440 px: la portada, la carta y las nueve escenas se montan juntas, sin errores.
- El Studio de Casa Marina a 390 y 1440 px: «Hero de portada», «Momentos» y «Carta Viva» se abren y dicen lo que está puesto.

## Límites

- Es para enseñar y revisar. Con todo puesto, Casa Marina mide unas 37 pantallas en el móvil: un local real debería elegir una o dos escenas, como dice el Studio.
- Sin comprobar: móviles reales, Firefox y las pantallas que piden sesión de dueño (Studio móvil, club, equipo, resumen semanal y atención).
- Los formularios guardan en la base de ensayo lo que se escriba: usar siempre datos inventados.
- El enlace de acceso caduca a las 23 horas y solo se da por el chat.

## Apagar

Borrar las 21 variables (comentario «Todo junto 27/12»), la rama y, si se quiere, Casa Marina. Solo cuando Juan lo diga.
