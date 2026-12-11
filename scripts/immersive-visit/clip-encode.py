"""Corte O · clips registrados a la foto y en bucle sin salto.
1. Registro: el vídeo de Seedance, a la escala que pone la foto en OW×OH (reg.json: sx, sy, tx, ty),
   sobre la propia foto (que rellena las franjas que Seedance dejó fuera del fotograma).
2. Bucle: los últimos N fotogramas se funden con los primeros (fundido cruzado) y el clip empieza en
   el fotograma N: el final enlaza con el principio sin salto.
3. WebM VP9 y MP4 H.264, sin audio, 1280×714 (proporción de la foto).
uso: python encode.py <dir_salida> nombre[:prefijo] ..."""
import sys, json, subprocess, os, hashlib
import numpy as np
from PIL import Image
FF = r'C:/Users/temp123/AppData/Local/Microsoft/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-8.1.2-full_build/bin/ffmpeg.exe'
W, H = 1280, 720
OW, OH = 1280, 714
FPS, N = 24, 12          # fundido de bucle: 0,5 s
reg = json.load(open('reg.json'))
out = sys.argv[1]
res = {}
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
for arg in sys.argv[2:]:
    n, _, pre = arg.partition(':'); pre = pre or n
    r = reg[n]
    cw, ch = W * r['sx'], H * r['sy']
    x0, y0 = (W - cw) / 2 + r['tx'], (H - ch) / 2 + r['ty']
    kx, ky = OW / cw, OH / ch
    sw, sh = round(W * kx / 2) * 2, round(H * ky / 2) * 2
    ox, oy = round(-x0 * kx), round(-y0 * ky)
    fc = (f'[1:v]scale={OW}:{OH}:flags=lanczos,format=rgb24[bg];[0:v]scale={sw}:{sh}:flags=lanczos,format=rgb24[v];'
          f'[bg][v]overlay={ox}:{oy}:shortest=1,format=rgb24[o]')
    raw = subprocess.run([FF, '-v', 'error', '-i', f'{n}.mp4', '-loop', '1', '-i', f'{n}.png', '-filter_complex', fc,
                          '-map', '[o]', '-an', '-frames:v', '121', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
                         check=True, capture_output=True).stdout
    F = np.frombuffer(raw, np.uint8).reshape(-1, OH, OW, 3).astype(np.float32)
    L = len(F)
    # secuencia: F[N .. L-N-1] y después el fundido de la cola (F[L-N+i]) a la cabeza (F[i])
    seq = [F[i] for i in range(N, L - N)]
    for i in range(N):
        a = (i + 1) / (N + 1)
        seq.append(F[L - N + i] * (1 - a) + F[i] * a)
    seq = np.stack(seq).clip(0, 255).astype(np.uint8)
    # el bucle es continuo: empieza en el fotograma MÁS PARECIDO a la foto (el fundido desde las
    # capas, que son la foto, no enseña a nadie en dos posturas)
    P0 = np.asarray(Image.open(f'{n}.png').convert('RGB').resize((OW, OH), Image.LANCZOS), np.float32)
    dists = [float(np.abs(f.astype(np.float32) - P0).mean()) for f in seq]
    start = int(np.argmin(dists)); seq = np.roll(seq, -start, axis=0)
    webm, mp4 = f'{out}/{pre}-clip.webm', f'{out}/{pre}-clip.mp4'
    src = ['-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{OW}x{OH}', '-r', str(FPS), '-i', '-']
    subprocess.run([FF, '-v', 'error', '-y', *src, '-pix_fmt', 'yuv420p', '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '33',
                    '-row-mt', '1', '-deadline', 'good', '-cpu-used', '2', '-an', webm], input=seq.tobytes(), check=True)
    subprocess.run([FF, '-v', 'error', '-y', *src, '-pix_fmt', 'yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '24',
                    '-profile:v', 'high', '-movflags', '+faststart', '-an', mp4], input=seq.tobytes(), check=True)
    P = np.asarray(Image.open(f'{n}.png').convert('RGB').resize((OW, OH), Image.LANCZOS), np.float32)
    S = seq.astype(np.float32)
    step = np.abs(np.diff(S, axis=0)).mean(axis=(1, 2, 3))           # salto entre fotogramas seguidos
    wrap = float(np.abs(S[0] - S[-1]).mean())                       # salto al volver a empezar
    res[pre] = {'source': f'{n}.mp4', 'reg': r, 'overlay': [sw, sh, ox, oy], 'frames': len(seq), 'startFrame': start, 'seconds': round(len(seq) / FPS, 3),
                'firstVsPhoto': round(float(np.abs(S[0] - P).mean()), 2), 'wrapStep': round(wrap, 2),
                'maxStep': round(float(step.max()), 2), 'meanStep': round(float(step.mean()), 2),
                'webm': {'file': webm, 'bytes': os.path.getsize(webm), 'sha256': sha(webm)},
                'mp4': {'file': mp4, 'bytes': os.path.getsize(mp4), 'sha256': sha(mp4)}}
    Image.fromarray(seq[0]).save(f'chk-{pre}-first.png')
    print(pre, {k: res[pre][k] for k in ('frames', 'startFrame', 'firstVsPhoto', 'wrapStep', 'maxStep', 'meanStep')}, res[pre]['webm']['bytes'], res[pre]['mp4']['bytes'], flush=True)
old = json.load(open('encode.json')) if os.path.exists('encode.json') else {}
old.update(res); json.dump(old, open('encode.json', 'w'), indent=1)
