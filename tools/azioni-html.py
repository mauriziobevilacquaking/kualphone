#!/usr/bin/env python3
"""docs/AZIONI-UTENTE.md + docs/EMAIL/*.txt -> docs/AZIONI/index.html (link cliccabili, pulsanti copia)."""
import re, html, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
md = open(os.path.join(R, 'docs/AZIONI-UTENTE.md')).read()
lk = lambda t: re.sub(r'(https?://[^\s)<]+)', r'<a href="\1" target="_blank" rel="noopener">\1</a>', t)
out = []
for line in md.split('\n'):
    e = html.escape(line)
    e = re.sub(r'`([^`]+)`', r'<code>\1</code><button onclick="cp(this)">copia</button>', e)
    e = re.sub(r'\*\*([^*]+)\*\*', r'<b>\1</b>', e); e = lk(e)
    if line.startswith('# '): e = '<h1>' + e[2:] + '</h1>'
    elif line.startswith('## '): e = '<h2>' + e[3:] + '</h2>'
    elif line.strip() == '- [ ] fatto': e = '<label><input type="checkbox"> fatto</label>'
    elif line.strip() == '---': e = '<hr>'
    else: e = ('<p>' + e + '</p>') if e.strip() else ''
    out.append(e)
for fn in sorted(os.listdir(os.path.join(R, 'docs/EMAIL'))):
    t = open(os.path.join(R, 'docs/EMAIL', fn)).read()
    out.append(f'<h2>Email: {fn}</h2><pre>{lk(html.escape(t))}</pre><button onclick="cp(this)">copia tutta l\'email</button>')
page = '<!doctype html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>KualPhone – azioni</title><style>body{font:16px/1.5 system-ui;max-width:760px;margin:auto;padding:16px}code{background:#eee;padding:2px 5px;border-radius:4px}button{margin-left:6px;font-size:13px}pre{white-space:pre-wrap;background:#f6f6f6;padding:10px}h2{margin-top:28px}</style></head><body>' + '\n'.join(out) + '<script>function cp(b){navigator.clipboard.writeText(b.previousElementSibling.innerText).then(()=>{const t=b.textContent;b.textContent="copiato ✓";setTimeout(()=>b.textContent=t,1500)})}</script></body></html>'
os.makedirs(os.path.join(R, 'docs/AZIONI'), exist_ok=True)
open(os.path.join(R, 'docs/AZIONI/index.html'), 'w').write(page)
print('ok')
