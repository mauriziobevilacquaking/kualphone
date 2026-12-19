# Video KualPhone fatti da Claude (senza servizi a pagamento)
- Voce: Kokoro TTS (modello aperto, voce italiana `if_sara`), scaricato da GitHub: kokoro-v1.0.onnx + voices-v1.0.bin (release `model-files-v1.0` di thewh1teagle/kokoro-onnx); `pip install kokoro-onnx soundfile`; `python3 say.py`. "KualPhone" va scritto "Kual Fon" nel testo parlato.
- Immagini telefoni: ritagliate da `public/social/cards/*.jpg` (riquadro 110,130–970,770, poi bordo bianco tolto) → `ph-<id>.jpg` accanto a video.html, più `logo.jpg`.
- Scene in `video.html` (sfondo della home `.mesh`, onde verde/rosa, una scritta per volta, sottotitoli). Anteprima: `node shot.js '[[0,2],[2,4.6]]'`. Video: `node render.js` (una scena = un file, poi concat) e audio con adelay 250 ms per scena.
- Regole: niente prezzi in euro, niente "solo su KualPhone"/"tutti i prodotti", dicitura "voce generata con IA" nel post.
