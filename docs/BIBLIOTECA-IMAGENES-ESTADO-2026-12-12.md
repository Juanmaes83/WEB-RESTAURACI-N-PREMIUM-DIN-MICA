# Biblioteca de imágenes DEMO · estado al cortar la sesión (12/12/2026)

Todas las imágenes: Nano Banana 2 (Higgsfield), DEMO, prompts exactos y job ids en
`assets/biblioteca/_procedencia/` (`trabajos.json` = prompt del manifiesto salvo los de
`prompts-corregidos-y-descartes.json`, que manda; ahí están también las versiones descartadas y por qué).
Recorte local (rembg BiRefNet / isnet + OpenCV); scripts en `_procedencia/`. Créditos restantes ≈ 620.

## Hecho y validado en su motor (capturas 1440 y 390, sondas en `tests/probes-biblioteca/`)
| Bloque | Motor | Veredicto |
|---|---|---|
| sushi (6, con su plato de color) | Cinta 31 | ✔ mejor que plato CSS; también excelente en Pantalla partida 46 |
| picante 0–5 (6) | Medidor 39 | ✔ |
| rayos-x (4 pares, 2k 4:3, alineados ≤1 px) | Rayos X 33 (`outer`/`inner`) | ✔ gran mejora frente al interior simulado |
| pastelería piezas (8, cenitales) | Caja de Arma tu plato 35 | ✔ |
| chocolatería (6 enteras + 6 partidas, misma caja) | Caja 35 | ⚠ válido pero celdas cuadradas: proponer celdas con proporción. NO valen para Pantalla partida (recorte circular) |
| asiático compartir (8, 35°, isnet) | Mesa giratoria 34 (`crop:none`) | ✔ los platos se pintan de pie: 35° es lo correcto; cenitales NO |
| bodega (pared 2k + 7 botellas) | Bodega 36 (`scene.photo`, `wines[].image`) | ✔ con `wall:{x:.16,y:.06,w:.68,h:.36}`, `ledges` y≈.585/.742, `bottle.height:130` |
| club sándwich (8 capas + héroe) | Anatomía 26 | ✔ registro OK; receta `club` añadida al kit |
| heladería (6 cubetas + 2 cucuruchos) | — | generadas; Surface swap 29 NO encaja (necesita etiquetas planas). Probar en caja/Muro |

## Pendiente
1. Capa `layer-huevo.png` del club: rehecha (el commit anterior la dejó truncada), ingesta REGISTRO OK. Defecto conocido:
   la loncha superior queda con el borde recto (corte de la franja fantasma en y=194); visible sólo en vista despiezada. Regenerar si molesta (~2 créditos).
2. Generar el resto del manifiesto (2 cucuruchos, tartas, brunch, mexicano, hamburguesería, tapas, ensaladas,
   pescados, carnes, internacional, árabe-turca, postres, bebidas, asiático): ~120 imágenes.
   Regla aprendida: en recortes sobre fondo gris claro pedir vajilla oscura o de color (la blanca se pierde a 35°).
3. Presets DEMO por bloque y `catalogo.json`; PROVENANCE por familia a partir de `trabajos.json`.
4. Abrir PR de `feature/biblioteca-imagenes` (CI, fusionar en verde).
