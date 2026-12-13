# PROVENANCE · MANO+OBJETO (ediciones DEMO)

Dos tomas de Class 9 no eran el plato de su ficha: la escena 3 («Alcachofa a la brasa») mostraba pulpo y la 4 («Lubina salvaje») un crudo de salmón. Con el «sí» del usuario (13/12/2026) se editaron **esas mismas fotografías** con Nano Banana (Higgsfield, `nano_banana_2`, 2k, 4:5). Solo cambia la comida del cuenco; mano, cuenco, fondo y luz se conservan.

Son imágenes **DEMO**: no son fotos de un plato real de un restaurante. Las tomas originales siguen en esta carpeta, fuera de la tabla de `scripts/ingest-anchor-scenes.mjs`.

Postproceso: reescalado Lanczos de 1856×2304 a 1122×1402 (el lienzo de la toma). Sin retoque. Ambas pasan el filtro de registro del ingest (zona de los dedos frente a la toma de referencia: alcachofa 9,0 de media y 1,72 % de píxeles movidos; lubina 16,1 y 4,68 %; los umbrales son 20 y 8,5 %) y `scripts/audit-anchor-scenes.mjs` (SCENE_CONSISTENCY_PASS).

## DEMO-nb-alcachofa-brasa.png

- Toma de partida: `e8522199-d6d1-489f-a446-c440e5b97c9b.png`
- Trabajo: `08b70301-1c0d-41fd-a6b3-55ff5ae450de`
- URL del resultado: https://d8j0ntlcm91z4.cloudfront.net/user_32tIBn1VWPFRvRlTsdl6JD8uoae/hf_20261213_182632_08b70301-1c0d-41fd-a6b3-55ff5ae450de.png
- sha256: `e033cd761625dbb15ad11acf126c469c60f93cfff220dc7ef660a40cda9b33b8`
- Prompt exacto:

```
Edit this photo. Replace ONLY the food inside the ceramic bowl: remove the octopus, cherry tomatoes and potatoes, and fill the bowl with Spanish grilled artichokes (alcachofas a la brasa): four halved artichoke hearts with charred, smoky edges and golden layered leaves, glistening with olive oil, flakes of sea salt, a little romesco-style sauce and a few small fresh herb leaves. Same food styling height and heap shape as the original. Keep EVERYTHING else pixel-identical: the same speckled stoneware bowl, the hand, fingers, thumb, wrist, arm, the beige background, the lighting, framing, camera angle and position. Photorealistic editorial food photography.
```

## DEMO-nb-lubina-salvaje.png

- Toma de partida: `88a2a7a6-51f9-4c8b-869c-bb66eefa0a25.png`
- Trabajo: `a4d38aa6-ea5c-4d95-9702-dae6ac6c1c2c`
- URL del resultado: https://d8j0ntlcm91z4.cloudfront.net/user_32tIBn1VWPFRvRlTsdl6JD8uoae/hf_20261213_182722_a4d38aa6-ea5c-4d95-9702-dae6ac6c1c2c.png
- sha256: `23d25b041aeea80e93473eb51d804a53f5d9a5a1d7bf6d9b0524e660fc16ab65`
- Prompt exacto:

```
Edit this photo. Replace ONLY the food inside the ceramic bowl: remove the salmon poke, avocado, radish and sprouts, and fill the bowl with a Mediterranean wild sea bass dish (lubina salvaje): a pan-seared sea bass fillet with crisp silver-grey skin facing up and flaky white flesh, resting on a few thin slices of fennel and a little green olive oil emulsion, with a lemon zest curl and a few small fresh dill and chervil leaves. Same food styling height and heap shape as the original. Keep EVERYTHING else pixel-identical: the same speckled stoneware bowl, the hand, fingers, thumb, wrist, arm, the beige background, the lighting, framing, camera angle and position. Photorealistic editorial food photography.
```
