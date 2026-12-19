import soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro("kokoro.onnx", "v.bin")
L = [
 "Ciao! Cerchi un regalo tech all'ultimo minuto? Ci penso io!",
 "Per chi ama la musica: una cassa bluetooth da portare ovunque.",
 "Per chi fa sport: uno smartwatch, che conta passi, battito e allenamenti.",
 "Il regalo utile che nessuno si compra mai: una power bank.",
 "E se vuoi regalare un telefono, su Kual Fon vedi subito il prezzo più basso tra i negozi.",
 "Trovi tutte le idee per budget su kual fon punto com, nella sezione Regali di Natale. Buone feste!",
]
for i,t in enumerate(L):
    s, sr = k.create(t, voice="if_sara", speed=1.15, lang="it")
    sf.write(f"n{i+1}.wav", s, sr); print(i+1, round(len(s)/sr,2))
