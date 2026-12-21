# Pin Pinterest senza prezzi (1000x1500). Uso: python3 src/social/pin.py
import os
from PIL import Image, ImageDraw, ImageFont
D = os.path.dirname(os.path.abspath(__file__))
F = "/usr/share/fonts/truetype/google-fonts/Poppins-%s.ttf"
font = lambda w, s: ImageFont.truetype(F % w, s)
PIN = [
 ("smartphone", "Come scegliere lo smartphone", ["Aggiornamenti: fino a quando", "Batteria e ricarica", "Schermo e peso", "Versione per l'Italia"]),
 ("tv", "Come scegliere la TV", ["Quanto grande per la stanza", "Tipo di pannello", "Fluidità (Hz)", "Porte HDMI"]),
 ("prezzo", "Offerta vera o finta?", ["Confronta più negozi", "Aggiungi la spedizione", "Controlla la versione", "Nuovo, non usato"]),
 ("sim", "Quanto costa davvero una SIM?", ["Prezzo al mese", "Costo di attivazione", "Da quale operatore vieni", "Giga compresi"]),
 ("batteria", "Telefoni con più batteria", ["Classifica aggiornata", "Capacità in mAh", "Confronto tra modelli", "Voto KualPhone"]),
 ("foto", "Telefoni per le foto", ["Classifica aggiornata", "Fotocamere a confronto", "Scheda di ogni modello", "Voto KualPhone"]),
]
for nome, titolo, punti in PIN:
    im = Image.new("RGB", (1000, 1500))
    d = ImageDraw.Draw(im)
    for y in range(1500):
        t = y / 1499
        d.line([(0, y), (1000, y)], fill=tuple(int(a + (b - a) * t) for a, b in zip((10, 107, 82), (18, 184, 134))))
    righe, r = [], ""
    for p in titolo.split():
        if d.textlength((r + " " + p).strip(), font=font("Bold", 84)) > 850:
            righe.append(r); r = p
        else:
            r = (r + " " + p).strip()
    righe.append(r)
    y = 130
    for r in righe:
        d.text((75, y), r, font=font("Bold", 84), fill="white"); y += 108
    y += 70
    for i, p in enumerate(punti, 1):
        d.rounded_rectangle([75, y, 925, y + 140], 28, fill="white")
        d.ellipse([105, y + 35, 175, y + 105], fill=(255, 77, 141))
        d.text((140, y + 70), str(i), font=font("Bold", 40), fill="white", anchor="mm")
        d.text((205, y + 70), p, font=font("Medium", 42), fill=(20, 40, 35), anchor="lm")
        y += 170
    d.rounded_rectangle([250, 1340, 750, 1435], 48, fill=(255, 77, 141))
    d.text((500, 1388), "kualphone.com", font=font("Bold", 46), fill="white", anchor="mm")
    im.save(os.path.join(D, "pin-" + nome + ".png"))
