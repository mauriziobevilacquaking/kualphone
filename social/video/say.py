import sys, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro("kokoro.onnx", "v.bin")
print([v for v in k.get_voices() if v.startswith("i")])
lines = [
 "Stai per comprare un telefono? Fermati un secondo!",
 "Su Kual Fon confronti tanti negozi e vedi subito il prezzo più basso.",
 "Ogni offerta è controllata una per una: niente ricambi, niente usati, niente modelli sbagliati.",
 "Accanto a ogni prezzo vedi chi lo vende, e quando l'abbiamo verificato.",
 "E le schede sono chiarissime: schermo, batteria, fotocamera.",
 "Kual Fon: confronta, risparmia, scegli sicuro. Vai su kual fon punto com!",
]
voice = sys.argv[1] if len(sys.argv)>1 else "if_sara"
for i,t in enumerate(lines):
    s, sr = k.create(t, voice=voice, speed=1.15, lang="it")
    sf.write(f"l{i+1}_{voice}.wav", s, sr); print(i+1, round(len(s)/sr,2))
