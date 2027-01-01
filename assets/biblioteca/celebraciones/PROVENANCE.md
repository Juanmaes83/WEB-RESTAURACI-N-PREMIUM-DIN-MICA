# Materiales de «Celebraciones» (lote D, 28/12/2026)

| Archivo | Qué es | Cómo se hizo |
|---|---|---|
| `tela.webp` | Tela de encuadernar, gris neutro. Se tiñe con el color del local y sirve también de mantel | Calculada con `tools/materiales-libro.py` (numpy): hilos cruzados, nudos y luz rasante |
| `hoja.webp` | Papel de algodón con grano suave | El mismo programa |
| `tarta-en-barra.webp` | Escena para la invitación de un cumpleaños (E1, 30/12/2026) | `tools/escenas-invitacion.py`: une `pasteleria/tarta-fresas.webp` y `assets/momentos/vela-fondo-ancho.webp`, ya nuestras, con luz, sombra y reflejo |
| `tres-copas.webp` | Escena para la invitación de una cata (E1) | El mismo programa, con las tres copas de `bebidas-vinos/` |
| `telon-tela.webp`, `telon-fleco.webp`, `telon-bambalina.webp`, `telon-bambalina-oro.webp` | El telón de la invitación (B34, 1/1/2027). La tela es gris y se tiñe con el color de la fiesta; el galón y el fleco, dorados | `tools/materiales-telon.py` (numpy): los pliegues como un relieve, con luz lateral y el brillo rasante del terciopelo |
| `brindis-ancho.webp`, `brindis-alto.webp` | El salón de noche, desenfocado: el fondo del brindis (B65, 1/1/2027) | `tools/material-brindis.py`, desde `assets/momentos/sala-ancha.webp` y `sala-alta.webp`, ya nuestras |
| `flauta-vacia.webp` | La misma flauta, sin cava (B65, 1/1/2027) | `tools/material-brindis.py`, desde `assets/biblioteca/bebidas-champagne/flauta.webp`, ya nuestra |

La tela, la hoja y el telón están hechos por código propio. Sin IA, sin fotos de terceros y sin licencias de otros. Repetir el programa da los mismos archivos.
