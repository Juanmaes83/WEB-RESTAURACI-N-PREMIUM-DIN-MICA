# El Studio habla claro (C24, fase 4)

29/12/2026 · **Hecho y dormido.** Lo enciende `STUDIO_PALABRAS_TEST` en ensayo y la lista por local en Producción. Aprobado por Juan el 29/12.

## Qué cambia

- **Español de restaurante.** «CTA» es «Texto del botón». «Release D · Core + adaptadores Rubik» ya no está a la vista.
- **Todo también en inglés.** Antes, casi todo lo de dentro salía solo en español.
- **Cada casilla tiene nombre.** Quien usa un lector de pantalla sabe qué está rellenando.
- **Los avisos también:** guardar, errores, «¿Borrar…?», entrar con tu cuenta y retocar una foto.
- **«Salir en Google»:** lo de programadores va plegado al final, en «Para tu técnico». Sigue todo.

## Antes y después

Medido abriendo cada sección, cada pestaña y cada desplegable: unas 100 pantallas y 19.000 textos, opciones y pistas.

| | Antes | Después |
|---|---|---|
| Textos con palabras de programador | 539 | 0 fuera de «Para tu técnico» |
| Casillas sin nombre | 132 | 0 |
| Textos en español con el Studio en inglés | 2.742 | 0, salvo lo que ha escrito el restaurante y los nombres de las fotos |

Caben a 1440, 390 y 320 px, y en inglés a 320. También con una letra más ancha, porque cada móvil trae la suya.

## Cómo funciona

- `studio-palabras-datos.js` es **el diccionario**: 2.923 frases. Cada línea dice cómo estaba, cómo se lee en español y cómo en inglés.
- `studio-palabras.js` cambia **solo lo que se ve**.

Por eso:

- **Nada de lo que se guarda cambia.** Se hace lo mismo con la pieza y sin ella, y el proyecto sale idéntico.
- **El nombre de un plato es de su dueño.** Si un plato se llama «Guardar», sigue llamándose «Guardar».
- **Lo que estás escribiendo no se toca.**
- **Se quita entero**, letra a letra: `RestaurantStudioPalabras.off()`.
- Apagado no se descarga nada.

## Cómo escribir una frase nueva

1. Se escribe para alguien que lleva un restaurante, no para quien programa.
2. Corta. Una idea por frase.
3. El botón dice lo que hace: «Guardar», «Elegir foto».
4. Un error dice qué hacer, no qué ha fallado por dentro.
5. Nada de «preset», «slot», «asset», «hero», «CTA», «JSON» o «Class 25».
6. Se añade una línea al diccionario, con su inglés. Un número se escribe `#` y un nombre `¤`.
7. Si la misma palabra quiere decir otra cosa en otra sección, va en `sitios`.

La prueba falla si una frase nueva lleva una palabra de programador o le falta el inglés.

## Fallos que ya estaban y salieron al mirar

- En «Avisos de mesa» se leía la palabra **«null»**. Arreglado.
- «Cómo se mueve tu carta» reescribía una opción cinco veces por segundo hasta que se abría. Ahora solo si hace falta.
- «La entrada» cambiaba de alto mientras el navegador la medía, y Safari avisaba de un error. Arreglado en la fase 3.
- En «Tu web, conectada», una sección que tardaba en cargar salía en la lista sin su sitio y sin el botón «Ir». Arreglado.

## Pruebas

`tests/studio-palabras-e2e.mjs`. Flujo: `studio-palabras.yml`, en Chromium y en el motor de Safari.

```bash
node --import ./tests/support/local-resources.mjs tests/studio-palabras-e2e.mjs ingles
```

## Límites, dichos claros

- **Los nombres de las fotos de la biblioteca** (875) siguen en español con el Studio en inglés. Lo que va detrás («sin fondo», «copa flauta») sí se traduce.
- **Los ejemplos que traen las piezas** (platos, vinos, rutas de muestra) son contenido y se quedan como están.
- **La respuesta que se propone para una reseña** no se traduce: va en el idioma del cliente.
- **El Studio del móvil** (`studio-movil.html`) es otra página y no entra aquí. Está solo en español.
- Con cuenta se ha mirado en un laboratorio con datos inventados, no con un restaurante real.
- «Alguien de fuera lo entiende sin preguntar» no lo puede decir una prueba: lo tiene que decir una persona.
