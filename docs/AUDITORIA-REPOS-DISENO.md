# Auditoría de repositorios de diseño

29/12/2026. Encargo de Juan: encontrar los mejores para, 1.º, mejorar el diseño de la plataforma y, 2.º, ofrecer personalización de alto diseño a los clientes. **Es una propuesta: decide Juan.**

Se miraron 577 nombres y se abrieron 22. Solo lectura: no se ha instalado ni ejecutado nada. Regla de siempre (REA y SCULPT): se entiende, se mira la licencia y se hace propio. Sin licencia no se copia nada.

## 1. Primero, qué nos falla a nosotros

Medido con Chromium en el laboratorio local. Sin esto, elegir un repositorio sería a ojo.

| Dónde | Medida | Qué significa |
|---|---|---|
| Studio, 58 pestañas | 2.896 de 6.944 textos (42 %) miden menos de 12 px; 651, menos de 10 px | Es el fallo más grave. Cuesta leerlo |
| Studio | 774 textos distintos con poco contraste. Unos 600 vienen de un solo gris, `#777168`, escrito en 5 líneas | Se arregla casi todo con un cambio |
| Studio | 41 tamaños de letra, 61 colores de texto, 55 alturas de botón | No hay un sistema: cada pieza trajo el suyo |
| Studio | 627 controles de menos de 44 px | Difícil con el dedo |
| Web del local, móvil | 35 tamaños de letra, 9 familias, 16 alturas de botón | Mejor, pero también sin sistema |
| Páginas del comensal | Cuenta, sumiller, fiesta y configurador se leen bien. **Ninguna usa la marca del local**: siempre negro, dorado y la letra del teléfono | **Aquí está el servicio que falta vender** |

Con `#5f5a52`, que ya usamos en otro sitio, el contraste sobre nuestros fondos pasa de 3,9–4,8 a 5,5–6,7. El mínimo es 4,5.

## 2. Los elegidos

| Repositorio | Licencia | Qué tiene de bueno | Qué haríamos |
|---|---|---|---|
| **impeccable** | Apache 2.0 | Separa «herramienta de trabajo» de «escaparate». 27 reglas que se comprueban solas | Base de nuestra habilidad de diseño |
| **skills-for-design-engineers** | MIT | Normas de movimiento concretas: menos de 300 ms, y nada de adornos en lo que se usa cien veces al día | Las normas de movimiento |
| **interface-design** | MIT | Guarda las decisiones del panel para que no cambien de una pantalla a otra | El sistema del Studio |
| **Owl-Listener/designer-skills** | MIT | 91 fichas cortas de navegación, formularios, usabilidad y crítica. Correctas, algo generales | Lista de repaso de navegación y formularios |
| **design.md** | Apache 2.0 | Un formato único: colores, letras y motivos en un solo fichero | Nuestro `DESIGN.md` y uno por local |
| **brand-identity-skill** | MIT | El más serio en marca: contraste medido, daltonismo, logo a 16 px y estudios citados | **Base de la personalización** |
| **zanwei/design-dna** y **harness-design** | MIT | Sacan de una referencia sus colores, letras y estilo, y puntúan si el resultado se le parece | Leer la web o el logo del cliente y comprobar el resultado |
| **robonuggets/design-system** | MIT | De una marca, una hoja A4 lista para imprimir | Entregable para el cliente: su manual de marca |
| **skill.color-expert** | CC BY 4.0 | Buena teoría del color | Consulta, citando al autor |
| **cinematic-site-components** | MIT | 30 efectos en HTML sin librerías de por medio | Ideas para «Efectos para tu web» |

De los 30 efectos de este último, ninguno respeta «reducir movimiento» ni se maneja con teclado. Hay que rehacerlos, no copiarlos.

## 3. Los descartados y por qué

- **Librerías de React** (magicui, react-bits, motion-primitives, react-spectrum, astryx…): nuestra web no usa React. Meterlas obligaría a rehacerla.
- **ui-ux-pro-max-skill** (MIT): paletas y parejas de letras genéricas. Solo de consulta.
- **ui-taste** (MIT): 1,1 GB de capturas de otras empresas. Para referencias ya está Mobbin.
- **get-shit-pretty** y **taste-skill 2.5** (MIT): buenos, pero repiten lo de impeccable con más peso.
- **brand-system-skill** (CC BY 4.0): pensado para otra herramienta de pago.
- **levision-website-reproduction** (MIT): sirve para reproducir webs ajenas. No es lo que hacemos.
- **apple-design-skill, scroll-anim** y otros **sin licencia**: no se copia nada.

**MCP:** no hace falta ninguno más. Canva, para piezas impresas, ya está conectado. Mobbin, para referencias, está conectado pero pide un plan de pago (visto el 29/12). Higgsfield está sin créditos.

## 4. Qué propongo hacer

| Orden | Qué | Forma | Terminado cuando |
|---|---|---|---|
| **1 (C16)** | **Studio legible.** Una escala de 6 tamaños con 13 px de mínimo, un gris que se lee, controles de 44 px y tres alturas de botón | Pieza dormida, `STUDIO_LEGIBLE_TEST` | Cero textos por debajo de 12 px y cero por debajo de 4,5 de contraste, medido en las 58 pestañas |
| **2 (C17)** | **Tu marca en todas partes.** Del logo, los colores y la letra del local salen sus colores medidos, y se aplican a reservar, espera, cuenta, tienda, sumiller, fiesta, opinión, QR, sellos y envases | Pieza dormida, `MARCA_TEST`. Es un servicio que se vende | Tres locales distintos se reconocen sin leer el nombre, y ningún color elegido por el dueño deja un texto ilegible |
| **3 (C18)** | **La habilidad «diseño Food Studio»** en `.claude/skills/`, con las reglas de arriba y la medición como prueba automática | Habilidad propia y una prueba | Una pieza nueva con letra de 9 px no pasa |
| **4 (C19)** | **Manual de marca en una hoja A4**, para entregar al dueño | Página imprimible, dentro de C17 | Se imprime bien y los colores coinciden con los de su web |

**Por qué este orden.** El Studio es lo que el dueño ve cada día: si no lo lee, no paga. La marca es lo que se vende. La habilidad va después porque recoge lo aprendido en las dos, no al revés.

**Riesgo principal.** C16 toca todas las pestañas. Por eso va dormida, con capturas de antes y después, y se enciende con el sí de Juan.
