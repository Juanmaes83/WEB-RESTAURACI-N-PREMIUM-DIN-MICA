#!/usr/bin/env bash
# Profundidad de la home · una capa con Nano Banana 3 (0,75 créditos). Como scripts/immersive-visit/gen.sh,
# pero en 4:5 (las fotos de Origen y Chef son verticales, 1856×2304).
# uso: gen.sh <nombre> <background: opaque|transparent> <ref_id> "<prompt>"
name=$1; bg=$2; ref=$3; prompt=$4
higgsfield generate create nano_banana_3 --prompt "$prompt" --image "$ref" --aspect_ratio 4:5 --resolution 2k --background "$bg" --output_format png --wait --json > "$name.json" 2>&1
url=$(python -c "import json,sys;d=json.load(open('$name.json'));d=d[0] if isinstance(d,list) else d;print(d.get('result_url',''))")
[ -n "$url" ] && curl -s -o "$name.png" "$url" && python -c "
from PIL import Image;im=Image.open('$name.png');print('$name',im.size,im.mode)" || { echo "FALLO $name"; tail -5 "$name.json"; }
