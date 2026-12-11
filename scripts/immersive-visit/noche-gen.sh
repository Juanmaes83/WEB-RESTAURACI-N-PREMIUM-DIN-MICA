#!/usr/bin/env bash
# Corte O · terraza de LÚMINA de noche (Nano Banana 2.1, 2 créditos).
# La foto de atardecer aprobada es la referencia: mismo encuadre, misma terraza, otra hora.
# Uso: noche-gen.sh <carpeta de trabajo> (con terraza-tarde.png dentro)
cd "$1" || exit 1
P='Edit the reference photo: the very same rooftop terrace of the restaurant, same camera, framing, perspective, lens and every object in exactly the same place, but later the same evening, at night after the blue hour, matching an interior dining room lit at night. The sky is a deep dark navy blue with a faint last glow on the horizon and a few stars, no pink or orange. The sea is dark blue with soft reflections of the town lights. The town on the hillside glows with many warm window lights. The string lights and the uplit olive trees are the main warm light on the terrace; the candles on the tables glow brighter, with warm reflections on the marble tables and glasses. Photorealistic, natural night exposure, no people, no readable text, no logos. Do not crop, zoom or reframe.'
higgsfield generate create nano_banana_2_1 --prompt "$P" --image ./terraza-tarde.png --aspect_ratio 16:9 --resolution 2k --wait --json > terraza-noche.json 2>&1
url=$(python -c "import json;d=json.load(open('terraza-noche.json'));d=d[0] if isinstance(d,list) else d;print(d.get('result_url',''))")
[ -n "$url" ] && curl -s -o terraza-noche-orig.png "$url" && echo OK || { echo FALLO; tail -5 terraza-noche.json; }
