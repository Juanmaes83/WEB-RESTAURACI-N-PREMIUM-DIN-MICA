# Licencias y origen de lo que no es nuestro

29/12/2026. Un solo sitio para saber qué código, letras, imágenes y sonidos vienen de fuera, con qué permiso y qué falta por aclarar. Está leído y comprobado por Claude; **no es un dictamen legal**.

## Código que se sirve con la web

| Qué | Versión | Licencia | Dónde | Notas |
|---|---|---|---|---|
| GSAP: base, ScrollTrigger, Observer y Flip | 3.13.0 | **«Standard No Charge» de GSAP. No es MIT** | `vendor/gsap/` | En casa desde el 29/12. Archivos oficiales, sin tocar y con su aviso. **Leer el punto siguiente** |
| zxing-wasm, el lector de códigos de barras | 3.1.9 | MIT. Por dentro, zxing-cpp, Apache-2.0 | `vendor/zxing/` | Con su `LICENSE` |
| qrcode-generator, de Kazuhiko Arase | 1.4.4 | MIT | `vendor/qrcode-generator.js` | El aviso va en el archivo |
| tesseract.js, el lector de textos en fotos | 7.0.0 | Apache-2.0. El idioma español, MIT según su paquete | `vendor/tesseract/` | En casa desde el 30/12, con su `LICENSE`. Solo se descarga en el Studio, al elegir una foto. La foto no sale del aparato. A jsDelivr ya no se le pide nada |

### GSAP: gratis, con un límite que toca de cerca a un Studio
Leída el 29/12/2026 en https://gsap.com/standard-license (en vigor desde el 30/04/2025).

- **Se puede** usar y servir desde casa en webs y aplicaciones comerciales, sin pagar.
- **No se puede** quitar el aviso de los archivos.
- **No se puede** usar en una herramienta que deje a la gente crear animaciones visuales sin código **y** que compita con el creador de animaciones de Webflow.
- Webflow puede cambiar los términos; las versiones anteriores siguen con los suyos.

**Cómo nos toca.** En el Studio el local elige efectos ya hechos. No hay línea de tiempo ni un editor de animaciones. Nuestra lectura es que no compite con Webflow, pero el texto no traza una raya clara. Traer los archivos a casa no cambia nada de esto: ya se usaba igual desde fuera.

**Pendiente de Juan, antes de vender:** preguntarlo por escrito en https://gsap.com/contact o a quien le asesore. Si la respuesta fuera no, los motores nuevos no usan GSAP y habría que rehacer los antiguos.

## Referencias de las que se ha aprendido

Regla de la casa (REA + SCULPT): se entiende y se rehace propio. Sin licencia, no se copia nada.

| Referencia | Licencia | Qué salió de ahí |
|---|---|---|
| ThreeUI | MIT © 2026 Meng To | Recuerdos (Class 23): **se tomó la matemática** de la roseta y de la tela. Es lo único con parte tomada de otro; su aviso va abajo |
| wet-paint-flow | MIT © 2026 Simon and contributors | «Plato al óleo»: se estudió la mecánica. Escrito de nuevo |
| `Motionsites-AI/ghost-gallery` | MIT © 2026 MotionSites | El pasillo de los recuerdos. Escrito de nuevo |
| `Motionsites-AI/claude-skill` | MIT, salvo las carpetas `examples` y `media`, que no se pueden redistribuir | La hamburguesa al scroll. Escrita de nuevo; ningún archivo suyo |
| `Motionsites-AI/walk-in-skill` | MIT | La casa abierta. Escrita de nuevo; ningún medio suyo |

> **Aviso de ThreeUI.** MIT License. Copyright (c) 2026 Meng To. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## Letras

Doce familias de Google Fonts, todas con licencia **SIL OFL**, comprobada el 29/12 en `google/fonts`: Playfair Display, Anton, Caveat, Caveat Brush, DM Sans, Italiana, Archivo, Dela Gothic One, Shippori Mincho, Zen Kaku Gothic New, Instrument Sans y Barlow Condensed.

En casa, en `assets/fuentes/` y cada una con su licencia: Playfair Display y, desde el 29/12, Italiana, DM Serif Display, Fraunces, Bebas Neue y Caveat (bajadas de los paquetes npm de Fontsource, para «Tu marca»). DM Serif Display, Fraunces y Bebas Neue son nuevas y también son SIL OFL. **La web sigue pidiendo las demás a Google**, que recibe la dirección IP de cada visitante. Es un tema de privacidad que falta decidir: ver `PRIVACIDAD-04.md`.

## Imágenes, vídeo y sonido

- **Biblioteca:** cada familia lleva su `PROVENANCE.md`. Una prueba falla si a alguna le falta.
- **Hechas con Blender y código propio:** cajas, bol, hamburguesa, tocadiscos, pasillo, carta a pantalla completa, casa abierta, Atelier, la rueda de los años, el Taller, y los materiales de la cuerda y la entrada, las celebraciones y la pantalla del local. Sin material de otros.
- **Hechas con IA (Higgsfield):** la mayoría de las demás fotos de la biblioteca y los siete sonidos. Manda el `PROVENANCE.md` de cada familia: ahí están el modelo, el trabajo y el encargo.
- **Música de la casa:** tres piezas compuestas con código. Sin muestras de nadie.
- **Fotos de ejemplo de LÚMINA:** se piden a `d8j0ntlcm91z4.cloudfront.net`. **Su permiso sigue sin confirmar** (`PRIVACIDAD-04.md`). Convendría traerlas a casa o cambiarlas por otras de la biblioteca.

## El vídeo de los platos, repasado el 29/12

La auditoría de ese día pedía un exportador fiable. **Ya lo era desde el 28/12:** tamaño real (1080 × 1920 y otros tres), H.264, un encuadre pensado para cada uno de los seis movimientos y nada pedido fuera. El empaquetador del archivo es nuestro. Detalle en `VIDEO-DE-PLATOS.md`. **Falta probarlo en un iPhone y un Android de verdad.**

## Lista corta de lo pendiente

1. Preguntar por el límite de la licencia de GSAP. Juan.
2. Confirmar o cambiar las fotos de ejemplo de LÚMINA. Juan decide.
3. Letras de Google: servirlas desde casa o avisar en la política de privacidad.
4. ~~tesseract.js desde casa.~~ Hecho el 30/12.
