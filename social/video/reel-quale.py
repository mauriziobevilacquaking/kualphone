# Reel "Quale prenderesti?" (1080x1920, senza voce: la musica si aggiunge nell'app). Uso: python3 reel-quale.py
import subprocess
from PIL import Image, ImageDraw, ImageFont
W, H, FPS = 1080, 1920, 30
F = lambda s: ImageFont.truetype("/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf", s)
ROSA, BIANCO, SCURO = "#ff4d8d", "#ffffff", "#0b2e25"
def sfondo():
    g = Image.new("RGB", (1, 3)); g.putdata([(10, 107, 82), (18, 184, 134), (95, 217, 166)])
    return g.resize((W, H), Image.BILINEAR)
BG = sfondo()
def scritta(d, y, t, s, col=BIANCO):
    d.text((W / 2, y), t, font=F(s), fill=col, anchor="mm", stroke_width=2, stroke_fill=SCURO)
def scheda(f, w):
    im = Image.open(f).convert("RGB"); h = round(im.height * w / im.width); im = im.resize((w, h), Image.LANCZOS)
    m = Image.new("L", (w, h), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, w - 1, h - 1), 48, fill=255)
    return im, m
def pillola(c, y, t, s, col):
    d = ImageDraw.Draw(c); w = d.textlength(t, font=F(s)) + 100
    d.rounded_rectangle(((W - w) / 2, y - s, (W + w) / 2, y + s), s, fill=col); d.text((W / 2, y), t, font=F(s), fill=BIANCO, anchor="mm")
TEL = [("ph-samsung-galaxy-s25.jpg", "Galaxy S25", "8,4"), ("ph-galaxy-s25-fe.jpg", "Galaxy S25 FE", "8,2"), ("ph-galaxy-a56-5g.jpg", "Galaxy A56 5G", "7,5")]
def numerata(f, i):
    im, m = scheda(f, 420); d = ImageDraw.Draw(im)
    d.ellipse((18, 18, 108, 108), fill=ROSA); d.text((63, 63), str(i + 1), font=F(58), fill=BIANCO, anchor="mm")
    return im, m
def apertura():
    c = BG.copy(); d = ImageDraw.Draw(c)
    scritta(d, 300, "QUALE", 150); scritta(d, 470, "PRENDERESTI?", 112)
    return c, [(numerata(f, i), ((W - 420) // 2, 610 + i * 330), i * 5) for i, (f, _, _) in enumerate(TEL)]
def telefono(i):
    f, n, v = TEL[i]; c = BG.copy(); d = ImageDraw.Draw(c)
    pillola(c, 320, f"NUMERO {i+1}", 56, ROSA); scritta(d, 470, n, 96)
    pillola(c, 1420, f"Voto KualPhone {v}/10", 56, SCURO)
    return c, [(scheda(f, 940), (70, 600), 0)]
def chiusura():
    c = BG.copy(); d = ImageDraw.Draw(c)
    scritta(d, 380, "Scrivi 1, 2 o 3", 104); scritta(d, 510, "nei commenti", 104)
    pillola(c, 1330, "Confronto su kualphone.com", 50, ROSA)
    return c, [(scheda("logo.jpg", 820), (130, 750), 0)]
SCENE = [(apertura(), 2.4), (telefono(0), 2.2), (telefono(1), 2.2), (telefono(2), 2.2), (chiusura(), 3.0)]
p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
    "-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo", "-shortest", "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", "-c:a", "aac", "-movflags", "+faststart", "../../public/social/video/quale-prenderesti.mp4"], stdin=subprocess.PIPE)
for (base, pezzi), sec in SCENE:
    for n in range(round(sec * FPS)):
        fr = base.copy()
        for (im, m), (x, y), ritardo in pezzi:
            t = min(1, max(0, (n + 4 - ritardo) / 10)); e = 1 - (1 - t) ** 3
            if t > 0: fr.paste(im, (x + round((1 - e) * W), y), m)
        p.stdin.write(fr.tobytes())
p.stdin.close(); assert p.wait() == 0
