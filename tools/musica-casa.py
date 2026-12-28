"""Música de la casa para «Vídeo de tus platos» (28/12/2026). Tres piezas propias, compuestas y sintetizadas aquí con numpy.
Sin IA, sin muestras ni grabaciones de nadie. Cada pieza es circular: el final de cada nota se suma al principio, así que se repite sin costura.
   python tools/musica-casa.py <carpeta>        necesita ffmpeg para el MP3
Escribe <pieza>.mp3 (estéreo, 44,1 kHz, 128 kbps). La duración exacta de cada vuelta sale por pantalla y va en PROVENANCE.json, en «bucle»."""
import os, subprocess, sys
import numpy as np
SR = 44100
rng = np.random.default_rng(28122026)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

def cuerda(m, dur, brillo=.5, apagado=.996):
    """cuerda pulsada (Karplus y Strong, 1983): un golpe de ruido que da vueltas y se va suavizando"""
    nf = int(dur * SR); P = max(8, int(round(SR / hz(m) - .5))); real = (P + .5) * hz(m) / SR; n = int(nf * real) + 2; ex = rng.uniform(-1, 1, P)
    for _ in range(int(1 + (1 - brillo) * 6)): ex = (ex + np.roll(ex, 1)) / 2
    k = max(1, P // 7); ex = ex - np.roll(ex, k) * .7      # se pulsa cerca del puente
    y = np.zeros(n + P + 1); y[1:P + 1] = ex; i = P + 1
    while i < n + P + 1:
        j = min(i + P, n + P + 1); y[i:j] = apagado * .5 * (y[i - P:j - P] + y[i - P - 1:j - P - 1]); i = j
    # la vuelta es un número entero de muestras: se relee al paso justo para que quede afinada
    y = np.interp(np.arange(nf) * real, np.arange(n), y[1:n + 1]); f = int(.03 * SR); y[-f:] *= np.linspace(1, 0, f); return y / (np.abs(y).max() + 1e-9)

def tecla(m, dur, fuerza=.7):
    """piano eléctrico: dos osciladores en FM, con el golpe metálico muy corto"""
    t = np.arange(int(dur * SR)) / SR; f = hz(m)
    y = np.sin(2 * np.pi * f * t + 1.3 * fuerza * np.exp(-t * 3.2) * np.sin(2 * np.pi * f * t)) * np.exp(-t * 1.5) + .1 * fuerza * np.sin(2 * np.pi * f * 7 * t) * np.exp(-t * 16)
    a = int(.004 * SR); y[:a] *= np.linspace(0, 1, a); r = int(.09 * SR); y[-r:] *= np.linspace(1, 0, r); return y

def bajo(m, dur):
    t = np.arange(int(dur * SR)) / SR; f = hz(m); y = sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * d) for k, a, d in ((1, 1, 1.6), (2, .35, 3.5), (3, .12, 6)))
    a = int(.006 * SR); y[:a] *= np.linspace(0, 1, a); r = int(.05 * SR); y[-r:] *= np.linspace(1, 0, r); return y

def ruido(dur, lo, hi, caida, ataque=.002):
    n = int(dur * SR); s = np.fft.rfft(rng.normal(size=n)); f = np.fft.rfftfreq(n, 1 / SR); s *= 1 / (1 + (lo / np.maximum(f, 1)) ** 4) / (1 + (f / hi) ** 4)
    y = np.fft.irfft(s, n); t = np.arange(n) / SR; y *= np.exp(-t * caida) * np.minimum(1, t / ataque); return y / (np.abs(y).max() + 1e-9)

def palma():
    y = np.zeros(int(.2 * SR))
    for d, g in ((0, .5), (.009, .7), (.019, 1)):
        z = ruido(.17, 900, 3800, 34); i = int(d * SR); y[i:i + len(z)] += g * z
    return y / np.abs(y).max()

def cajon(grave=True):
    t = np.arange(int(.28 * SR)) / SR
    if grave: return np.sin(2 * np.pi * (62 * t + 9 * (1 - np.exp(-t * 28)) / 2)) * np.exp(-t * 15) + .16 * ruido(.28, 200, 1400, 60)
    return .45 * np.sin(2 * np.pi * 190 * t) * np.exp(-t * 32) + .6 * ruido(.28, 900, 5200, 36)

class Mesa:
    def __init__(s, golpes, bpm): s.paso = 60 / bpm; s.n = int(round(golpes * s.paso * SR)); s.seco = np.zeros((2, s.n)); s.sala = np.zeros((2, s.n))
    def pon(s, golpe, y, vol=1, pan=0, sala=.2):
        i = (int(round(golpe * s.paso * SR)) + np.arange(len(y))) % s.n; L, R = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        for c, g in ((0, L), (1, R)): np.add.at(s.seco[c], i, y * vol * g); np.add.at(s.sala[c], i, y * vol * g * sala)
    def mezcla(s, cola=1.5):
        t = np.arange(s.n) / SR; out = []
        for c in (0, 1):
            ir = rng.normal(size=s.n) * np.exp(-t * 6.9 / cola); F = np.fft.rfft(ir); f = np.fft.rfftfreq(s.n, 1 / SR); F *= 1 / (1 + (f / 4200) ** 2) / (1 + (180 / np.maximum(f, 1)) ** 2); ir = np.fft.irfft(F, s.n); ir /= np.sqrt((ir ** 2).sum())
            out.append(s.seco[c] + np.fft.irfft(np.fft.rfft(s.sala[c]) * np.fft.rfft(ir), s.n) * 1.1)
        y = np.array(out); y = y / np.sqrt((y ** 2).mean()) * .13; return np.tanh(y * 1.15) / 1.15

def sobremesa():
    """piano eléctrico, contrabajo y escobillas, a 80"""
    m = Mesa(48, 80); ac = [((62, 65, 69, 72, 76), 38), ((59, 65, 69, 76), 43), ((60, 64, 67, 71, 74), 36), ((61, 64, 67, 70, 74), 33), ((62, 65, 69, 72, 76), 38), ((59, 64, 65, 69), 43), ((60, 64, 67, 71, 74), 36), ((57, 60, 64, 67, 71), 33), ((65, 69, 72, 76), 41), ((64, 67, 71, 74), 40), ((62, 65, 69, 72), 38), ((59, 65, 68, 74), 43)]
    mel = {0: [(1.5, 81, 1), (2.5, 79, 1.2)], 2: [(.66, 76, .8), (1.5, 79, 1), (2.5, 74, 1.4)], 4: [(1.5, 81, .8), (2.16, 84, 1.6)], 6: [(.66, 83, .8), (1.5, 79, 2)], 8: [(1, 81, .7), (1.66, 79, .7), (2.5, 76, 1.4)], 10: [(1, 77, .7), (1.66, 76, .7), (2.5, 74, 1.4)]}
    for k, (notas, b) in enumerate(ac):
        g = k * 4
        for j, x in enumerate(notas):
            m.pon(g + j * .018, tecla(x, 2.0, .6), .2, -.35 + j * .17, .35); m.pon(g + 2.66 + j * .012, tecla(x, .85, .45), .13, -.35 + j * .17, .35)
        for q, x, d in ((0, b, 1.5), (2, b + 7 if k % 2 else b + 12, .8), (3.33, ac[(k + 1) % 12][1] + 1, .4)): m.pon(g + q, bajo(x, d * m.paso), .42, 0, .05)
        for q, d, v in mel.get(k, []): m.pon(g + q, tecla(d, v * m.paso + .35, .8), .19, .22, .5)
        for q in range(4):
            m.pon(g + q, ruido(.32, 1800, 6500, 9, .05), .03, .3, .2); m.pon(g + q + .66, ruido(.1, 3500, 9000, 30, .01), .018, .3, .2)
            if q % 2: m.pon(g + q, ruido(.14, 1500, 6000, 24, .004), .055, .15, .3)
    return m, 1.8

def terraza():
    """guitarra de nailon en bossa, bajo y semillas, a 124"""
    m = Mesa(64, 124); ac = [((62, 66, 69, 73), 38, 45), ((62, 66, 69, 73), 38, 45), ((64, 67, 71, 74), 40, 47), ((61, 64, 67, 71), 33, 40), ((62, 66, 69, 73), 38, 45), ((60, 63, 66, 71), 47, 42), ((64, 67, 71, 74), 40, 47), ((61, 66, 67, 71), 33, 40)] * 2
    mel = [(0, 78, 1.5), (1.5, 76, .5), (2, 74, 1.5), (3.5, 73, 2.4), (8, 74, 1), (9, 76, .5), (9.5, 79, 1.5), (11, 78, .5), (11.5, 76, 2.4), (16, 78, 1.5), (17.5, 81, .5), (18, 78, 1), (19, 75, 2.4), (24, 74, 1), (25, 71, .5), (25.5, 74, 1), (26.5, 76, 1), (27.5, 73, 3)]
    for k, (n, a, b) in enumerate(ac):
        g = k * 4
        for q in ((0, 1.5, 3) if k % 2 == 0 else (.5, 1.5, 2.5, 3.5)):
            for j, x in enumerate(n): m.pon(g + q + j * .012, cuerda(x, .62, .42, .994), .15, -.4 + j * .1, .22)
        for q, x in ((0, a), (1.5, a), (2, b), (3.5, b)): m.pon(g + q, bajo(x, (.42 if q % 1 else .9) * m.paso * 1.3), .36, 0, .04)
        for i in range(8): m.pon(g + i / 2, ruido(.09, 4500, 11000, 38, .018), .045 if i % 2 == 0 else .024, .45, .1)
        for q in (0, 1.5, 3) if k % 2 == 0 else (1, 2.5): m.pon(g + q, ruido(.05, 1400, 3200, 90), .06, -.3, .2)
    for v in (0, 32):
        for q, x, d in mel: m.pon(v + q + (0 if not v else 0), cuerda(x, d * m.paso + .5, .62, .9975), .25 if not v else .21, .25, .4)
    return m, 1.4

def barra_llena():
    """guitarra rasgada, palmas y cajón, a 108: cadencia andaluza"""
    m = Mesa(64, 108); ac = [((45, 52, 57, 60, 64), 33), ((43, 50, 55, 59, 62), 31), ((41, 48, 53, 57, 60), 29), ((40, 47, 52, 56, 59), 28)] * 4
    mel = [(0, 76, .5), (.5, 77, .5), (1, 76, .5), (1.5, 74, .5), (2, 72, 1.5), (4, 74, .5), (4.5, 76, .5), (5, 74, .5), (5.5, 72, .5), (6, 71, 1.5), (8, 72, .5), (8.5, 74, .5), (9, 72, .5), (9.5, 71, .5), (10, 69, 1.5), (12, 68, .5), (12.5, 69, .25), (12.75, 71, .25), (13, 72, .5), (13.5, 71, .5), (14, 68, 1.8)]
    for k, (n, b) in enumerate(ac):
        g = k * 4
        for q, v, arriba in ((0, 1, 0), (.75, .55, 1), (1.5, .8, 0), (2, .5, 1), (2.5, .85, 0), (3, .5, 1), (3.5, .7, 0)):
            for j, x in enumerate(n[::-1] if arriba else n): m.pon(g + q + j * .016, cuerda(x, .5, .72, .991), .15 * v, -.35, .16)
        m.pon(g, bajo(b, .8), .36, 0, .04); m.pon(g + 2.5, bajo(b + 7 if b + 7 < 41 else b, .5), .28, 0, .04)
        for q in (0, 1.75, 2.5): m.pon(g + q, cajon(), .5, 0, .08)
        for q in (1, 3, 3.75): m.pon(g + q, cajon(False), .22 if q < 3.5 else .12, .12, .15)
        for q in (1, 3): m.pon(g + q, palma(), .15, .5, .25)
        for q in (.5, 1.5, 2.5, 3.5): m.pon(g + q, palma(), .07, -.5, .25)
    for v in (16, 48):
        for q, x, d in mel: m.pon(v + q, cuerda(x, d * m.paso + .4, .8, .9965), .26, .3, .35)
    return m, 1.1

if __name__ == '__main__':
    dest = sys.argv[1]; os.makedirs(dest, exist_ok=True)
    for nombre, f in (('sobremesa', sobremesa), ('terraza', terraza), ('barra-llena', barra_llena)):
        m, cola = f(); y = m.mezcla(cola); n = m.n
        # medio segundo de más al final: el bucle se corta dentro, lejos de los bordes que añade el MP3
        y = np.concatenate([y, y[:, :SR // 2]], axis=1); y = y / max(1, np.abs(y).max() / .89); pcm = (y.T * 32767).astype('<i2').tobytes(); out = os.path.join(dest, nombre + '.mp3')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-', '-codec:a', 'libmp3lame', '-b:a', '128k', '-map_metadata', '-1', out], input=pcm, check=True)
        print(nombre, 'vuelta', round(n / SR, 4), 's ·', os.path.getsize(out), 'bytes · pico', round(float(np.abs(y).max()), 3))
