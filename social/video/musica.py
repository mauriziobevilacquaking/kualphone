# Musica originale allegra (114 bpm), senza diritti di terzi. Uso: python3 musica.py secondi uscita.wav
import sys, wave, numpy as np
SR = 44100; dur = float(sys.argv[1]); N = int(SR * dur); b = 60 / 114
out = np.zeros(N); rng = np.random.default_rng(7)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def metti(t, s):
    i = int(t * SR)
    if i < N: out[i:i + len(s)] += s[:N - i]
def nota(f, d, dec, arm=(1, .35, .12)):
    t = np.arange(int(d * SR)) / SR
    return sum(a * np.sin(2 * np.pi * f * (k + 1) * t) for k, a in enumerate(arm)) * np.exp(-t * dec) * np.minimum(1, t / .008) * np.minimum(1, (d - t) / .02)
ACC = [(60, 64, 67), (55, 59, 62), (57, 60, 64), (53, 57, 60)]  # Do Sol La- Fa
for k in range(int(dur / b) + 1):
    t = k * b; acc = ACC[(k // 4) % 4]
    x = np.arange(int(.28 * SR)) / SR
    metti(t, .55 * np.sin(2 * np.pi * (48 * x + 90 * (1 - np.exp(-x * 30)) / 30)) * np.exp(-x * 14))  # cassa
    for off in (0, .5):
        metti(t + off * b, .10 * nota(hz(acc[0] - 24), b * .45, 5) * 2.2)  # basso
    r = np.diff(rng.standard_normal(int(.05 * SR) + 1)); metti(t + b / 2, .045 * r * np.exp(-np.arange(len(r)) / SR * 90))  # piattino
    if k % 2: 
        r = np.diff(rng.standard_normal(int(.14 * SR) + 1)); metti(t, .07 * r * np.exp(-np.arange(len(r)) / SR * 35))  # battito di mani
    for j, m in enumerate((acc[0], acc[1], acc[2], acc[1])):
        metti(t + j * b / 4, .09 * nota(hz(m + 12), b * .6, 7))  # arpeggio
    if k % 4 == 0:
        for m in acc: metti(t, .035 * nota(hz(m), b * 4, .6, (1, .2)))
f = int(.8 * SR); out[-f:] *= np.linspace(1, 0, f)
out = out / np.abs(out).max() * .8
w = wave.open(sys.argv[2], "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype("<i2").tobytes()); w.close()
