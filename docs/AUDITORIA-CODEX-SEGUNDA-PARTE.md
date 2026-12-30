# Auditoría: segunda parte de Codex (EX06 y EX08 a EX12)

30/12/2026. Código de `codex/campanas-eventos` (`5ed9579e`). Probado en Chromium a 320, 390 y 1200 px, más once casos hostiles. **Sin probar:** móvil real y lector de pantalla.

**Las seis están bien hechas.** Aguantan datos rotos, textos con código, fotos que fallan, idioma, teclado, retirada y cierre. Botones de 44 px y letra de 14 o más. Un fallo real, en EX11, ya corregido.

El problema es otro: **algunas repiten lo que Food Studio ya tiene.** La regla de la casa es no duplicar.

| Pieza | Veredicto | Qué existe ya | Dónde va |
|---|---|---|---|
| **EX06** Cartas de premios | Apta | Ruleta, rasca y sorteo del club | Otra forma de descubrir el premio en «Juegos del club». El azar sigue en el servidor. **Conectada y dormida** (`JUEGOS_TEST`): «La carta del premio», un juego más del club. Se redibujó con el oro, el papel y la mesa de los otros tres. No hizo falta tocar la base candidata |
| **EX08** Muro de fotos | Apta. **Conectada y dormida**: botón «Ver como muro» en la galería de un concurso (`accion-muro.mjs`) | Galería de concursos (AR12), con fotos aprobadas | «Ver como muro» en la galería. Sin tablas nuevas |
| **EX09** Paisajes sonoros | Apta, **repite** | El tocadiscos, con las mismas tres músicas | No conectarla aparte: sería el segundo reproductor |
| **EX10** Recuerdos sonoros | Apta, **repite** | El pasillo de los recuerdos y el tocadiscos | No conectarla aparte: enseñan los mismos recuerdos |
| **EX11** Dedicatorias | Apta, corregida | El taller de invitaciones ya usa su trazo | **Hecho el 30/12:** el invitado deja su dedicatoria en el libro, con su firma, y el local la acepta o la quita. Dormido; la base es una candidata sin aplicar. Ver `CELEBRACIONES.md` |
| **EX12** Campañas y eventos | Apta. **Conectada y dormida** ([`PROXIMAS-NOCHES.md`](PROXIMAS-NOCHES.md)) | Invitaciones privadas (C33 y E1) | Cartel **público** de una noche, con programa y platos. Los datos los pone el local |

## La música

El origen está claro: las tres piezas son propias, hechas con código de este repositorio (`assets/biblioteca/musica-casa/PROVENANCE.md`). El aviso que quedaba abierto en EX09 se cierra.

## El fallo de EX11

Al volver a «Editar», o al cambiar de idioma, se podía mandar la misma dedicatoria dos veces. Ahora queda como recibida hasta que se cambia algo. Con su prueba, que falla sin el arreglo.

## Detalles menores, sin corregir

- ~~EX08: al volver del detalle, el foco va al título y no a la foto que se abrió.~~ Corregido.
- EX10: una zona horaria mal escrita impide abrirla. Tiene que comprobarla quien la monte.

## La marca

Llegan con colores fijos. `experiencias-marca.mjs` les pone los del local, como a los juegos. **Ninguna se conecta sin eso.**

## Orden propuesto

EX12, EX08, EX06 y EX11. EX09 y EX10 se guardan sin conectar, salvo que Juan diga otra cosa. No se borra nada.
