# Las reglas de la casa (C18, fase 6)

29/12/2026 · **Hecho.** No cambia nada de lo que se ve, ni en el Studio ni en la web. Por eso no lleva interruptor.

## Qué es

Todo lo aprobado en las fases 1 a 5, junto y vigilado:

- **La guía:** `.claude/skills/pieza-food-studio/SKILL.md`. Claude la lee antes de hacer una pieza. También la puede leer una persona: son dos minutos.
- **La prueba:** `node tests/reglas.mjs`. Tarda unos 15 segundos, sin navegador y sin instalar nada. Corre en **todas** las PR. Dice qué falla, dónde y cómo se arregla.

## Qué no deja pasar

19 reglas. Las que más se notan:

- Una sección sin sitio, sin nombre, sin frase, sin inglés o sin foto.
- Una palabra de programador en un nombre.
- Letra por debajo de 12 px.
- Una página que no habla inglés, que nadie prueba a 320 px o que nadie sabe desde dónde se abre.
- Un módulo sin interruptor apuntado, sin documento o sin prueba.
- Una imagen o una letra sin su origen.
- Una clave, un enlace privado o un correo personal.
- **Que desaparezca** una página, una sección o un módulo. Hoy hay 54, 65 y 47.

El contraste, los cortes, los 44 px y las casillas sin nombre no se ven leyendo un archivo. Eso lo miran en pantalla las tres pruebas del Studio, que ya existían.

## El hueco que había

Las tres pruebas del Studio solo corrían si el archivo se llamaba de cierta manera. De 87 archivos que tocan el Studio:

| Prueba | Archivos que no la despertaban |
|---|---|
| Zonas | 30 |
| Letra legible | 20 |
| Palabras | 7 |

Una pieza con otro nombre podía entrar sin que nadie la mirase. Ahora los cubren todos, y un archivo nuevo que se quede fuera da rojo.

## Cómo sabemos que la prueba ve

- Se le da **una pieza mala hecha a propósito**, con un fallo de cada regla. Tiene que verlos todos. La primera vez se le escaparon tres; ya no.
- Se le da una pieza vieja con un fallo más. No pasa.
- Se le da una pieza buena. Pasa.
- En el navegador, igual: una sección mala dentro del Studio de verdad, y se ven los seis fallos (`tests/studio-palabras-e2e.mjs`, parte `trampa`).
- La guía y la prueba no se pueden separar: si una nombra una regla que la otra no tiene, da rojo.

## Lo viejo

Lo que ya estaba mal **no se da por bueno: se congela**. Está contado archivo a archivo en `tests/fixtures/reglas-deuda.json`. No entra ninguno nuevo y ninguno crece. Se baja en C29, C28, C20 y C14.

| Hoy | Cuántos |
|---|---|
| Letras por debajo de 12 px en los archivos | 475. Dentro del Studio, la fase 3 ya las sube al verlas; en la web, es C20 |
| Peticiones de letra a Google | 57 en 27 archivos (C14) |
| Archivos con movimiento que no miran si se ha pedido menos | 38 |
| Páginas que no hablan inglés | 20 |
| Páginas que ninguna prueba abre a 320 px | 12 |
| Pruebas que ningún flujo ejecuta | 46 |
| Flujos de pantalla que no pasan por Safari | 82 |
| Flujos que instalan sin límite de tiempo | 115 (C28) |
| Imágenes que constan por su carpeta y no por su nombre | 779. De ellas, 704 son fotogramas de los envases |
| Capturas viejas guardadas en el repositorio | 621 |

## Límites, dichos claros

- La prueba lee archivos. **No sabe si algo es bonito ni si se entiende.** Eso sigue siendo de Juan y de quien lo hace.
- Algunas reglas son aproximadas. «Habla inglés» mira que la página tenga su inglés, no que esté todo traducido. «Mira el movimiento» busca la consulta dentro del mismo archivo: alguno de los 38 puede cumplirlo desde otro.
- Las páginas de muestra y los catálogos cuentan como páginas, y son casi todas las que faltan en inglés.
