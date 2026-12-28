"""Assemble src/ en un seul fichier ma-tutelle.html, utilisable hors ligne."""
from base64 import b64encode
from pathlib import Path
r = Path(__file__).parent
h = (r/'src/index.src.html').read_text()
police = b64encode((r/'src/police.woff2').read_bytes()).decode()
face = f'@font-face{{font-family:"Atkinson Hyperlegible Next";font-weight:200 800;font-display:swap;src:url(data:font/woff2;base64,{police}) format("woff2")}}\n'
h = h.replace('/*CSS*/', '\n' + face + (r/'src/style.css').read_text())
js = ''.join(f"<script>\n{(r/'src'/f).read_text()}</script>\n" for f in ['base.js', 'regles.js', 'docx.js', 'vues.js', 'app.js', 'lire.js'])
js = js.replace('@VERSION@', (r/'VERSION').read_text().strip())
(r/'ma-tutelle.html').write_text(h.replace('<!--JS-->\n', js))
b = r/'bureau'
if b.is_dir():
    (b/'ma-tutelle.html').write_text((r/'ma-tutelle.html').read_text())
