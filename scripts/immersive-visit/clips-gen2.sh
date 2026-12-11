#!/usr/bin/env bash
# Corte O · un clip por zona (Seedance 2.5, 720p, 5 s, sin audio, 35 créditos cada uno).
# Mismo fotograma de inicio y final (la foto de la zona): el bucle no tiene salto.
cd "$(dirname "$0")"
LOCK='Static locked-off tripod camera: absolutely no camera movement, no zoom, no pan, no tilt. The video starts and ends on exactly this photo, so it loops seamlessly. Only subtle, natural ambient motion. Every person, object and the whole composition stay in place; no new people or objects, nobody enters or leaves the frame. Photorealistic, natural light, no text.'
gen(){ name=$1; prompt=$2
  higgsfield generate create seedance_2_5 --prompt "$prompt $LOCK" --mode omni_reference --start-image "./$name.png" --end-image "./$name.png" \
    --aspect_ratio 16:9 --resolution 720p --duration 5 --generate_audio false --wait --json > "$name.json" 2>&1
  url=$(python -c "import json;d=json.load(open('$name.json'));d=d[0] if isinstance(d,list) else d;print(d.get('result_url','') or (d.get('result') or {}).get('url',''))" 2>/dev/null)
  [ -n "$url" ] && curl -s -o "$name.mp4" "$url" && echo "OK $name" || { echo "FALLO $name"; tail -5 "$name.json"; }
}
gen terraza "Sunset on the seaside terrace: gentle waves move on the sea, pink clouds drift very slowly, the string lights twinkle softly, the candle on the table flickers, the olive leaves move slightly in the sea breeze." &
gen cocina "Open restaurant kitchen at night: the two chefs make small, calm working movements at the plating station and the stove, a small blue gas flame flickers under the copper pan, light steam rises, the plated dish on the pass stays still, through the arch the diners in the dining room move slightly." &
wait; echo GEN2_DONE
