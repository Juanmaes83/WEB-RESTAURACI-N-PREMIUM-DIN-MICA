#!/usr/bin/env bash
# Clip nocturno de la terraza (Seedance 2.5, 720p, 5 s, sin audio, 35 créditos). Aprobado por el usuario el 12/12/2026.
cd "$(dirname "$0")"
LOCK='Static locked-off tripod camera: absolutely no camera movement, no zoom, no pan, no tilt. The video starts and ends on exactly this photo, so it loops seamlessly. Only subtle, natural ambient motion. Every person, object and the whole composition stay in place; no new people or objects, nobody enters or leaves the frame. Photorealistic, natural light, no text.'
P='Night on the seaside terrace: the candle in the glass holder on the marble table flickers softly, the string lights glow and twinkle very gently, calm small waves move on the dark sea with faint reflections, the lights of the village on the hill shimmer slightly, the olive leaves and the small plant on the wall move a little in the night breeze, the red wine in the glasses stays still.'
higgsfield generate create seedance_2_5 --prompt "$P $LOCK" --mode omni_reference --start-image ./terraza-noche.png --end-image ./terraza-noche.png \
  --aspect_ratio 16:9 --resolution 720p --duration 5 --generate_audio false --wait --json > terraza-noche.json 2>&1
url=$(python -c "import json;d=json.load(open('terraza-noche.json'));d=d[0] if isinstance(d,list) else d;print(d.get('result_url','') or (d.get('result') or {}).get('url',''))" 2>/dev/null)
[ -n "$url" ] && curl -s -o terraza-noche.mp4 "$url" && echo "OK $url" || { echo FALLO; tail -20 terraza-noche.json; }
