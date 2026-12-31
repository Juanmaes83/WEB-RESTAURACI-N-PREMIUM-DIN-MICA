# Traducción pendiente (C13, 30/12/2026)

**Quién lo usa.** Quien lleva el restaurante, en el Studio del ordenador. Cambia un texto en español y sabe que falta su inglés, sin abrir la web en inglés para descubrirlo.

**Interruptor:** `TRADUCCIONES_TEST`. En Producción, solo por local, en `MODULES_BY_RESTAURANT` (`traducciones`). Está **dormido**.

## Cómo es

- En «Español e inglés», arriba, sale **«Por traducir»**: el texto en español, su casilla en inglés y por qué está pendiente.
- Tres motivos: el español ha cambiado y el inglés es el de antes; el inglés es el de la muestra; o no hay inglés y se ve en español.
- Dos salidas para cada texto: **«Guardar el inglés»**, o decir que está bien así («Este inglés me vale» o «Dejarlo en español»).
- Al cambiar un texto en otra sección, sale un aviso ahí mismo con «Traducir ahora». No mueve el foco ni corta lo que se escribe.
- No borra ni traduce nada por su cuenta. En los alérgenos pide revisarlos con alguien que sepa inglés.

## Cómo lo sabe

Junto a cada inglés se guarda una huella del español al que traducía, en `traducciones.en` del proyecto. Si el español cambia, la huella no coincide. Sirve para cualquier plantilla, también MAREA. Deshacer lo deja como estaba.

La huella solo se escribe cuando hace falta. La web pública no la usa.

## Lo que no hace

- **Lo cambiado antes de encenderlo.** Si el español se cambió entonces y el inglés viene de una plantilla que no es la de muestra (LÚMINA), no hay forma de saberlo. Se avisa desde el siguiente cambio.
- **El Studio del móvil** también avisa (C44, 31/12). Sale en el plato, en Portada y en Horario, justo donde se cambia el español, y la lista entera está en «Tu web → Textos en inglés». El servidor apunta a qué español correspondía el inglés, así que lo pendiente es lo mismo en los dos sitios. Los alérgenos en inglés piden que alguien los haya revisado. Unos alérgenos nuevos en español no se copian dentro del inglés: se vacían y la web enseña el español hasta que se traduzcan.
- Lo que no lleva letras, como «19:30 — 00:30», no cuenta: no hay nada que traducir.
- La dirección y el contacto no se cuentan: se escriben igual.
- Mira los textos principales y las fichas de los platos. No mira los textos propios de cada efecto.

## Pruebas

```bash
node --import ./tests/support/local-resources.mjs tests/traducciones-e2e.mjs
```

En Chromium y en el motor de Safari.
