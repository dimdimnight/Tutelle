"""Assemble src/ en un seul fichier ma-tutelle.html, utilisable hors ligne."""
from base64 import b64encode
from pathlib import Path
import json, re
def textes(js):  # {'visite-1': texte}
    d = {}
    corps = js[js.index('/*DEBUT-TUTOS*/'):js.index('/*FIN-TUTOS*/')]
    for k, bloc in re.findall(r'^(\w+):\{n:(.*?)(?=^\w+:\{n:|\Z)', corps, re.S | re.M):
        for i, t in enumerate(re.findall(r'\{t:"([^"]+)"', bloc), 1): d[f'{k}-{i}'] = t
    return d
if __name__ == '__main__':
    r = Path(__file__).parent
    h = (r/'src/index.src.html').read_text()
    police = b64encode((r/'src/police.woff2').read_bytes()).decode()
    face = f'@font-face{{font-family:"Atkinson Hyperlegible Next";font-weight:200 800;font-display:swap;src:url(data:font/woff2;base64,{police}) format("woff2")}}\n'
    h = h.replace('/*CSS*/', '\n' + face + (r/'src/style.css').read_text())
    js = ''.join(f"<script>\n{(r/'src'/f).read_text()}</script>\n" for f in ['base.js', 'regles.js', 'docx.js', 'vues.js', 'app.js', 'lire.js', 'tuto.js'])
    # Voix des démos, faites par voix.py : chaque son doit correspondre au texte affiché
    voix = json.loads((r/'src/voix/textes.json').read_text())
    if voix != textes((r/'src/tuto.js').read_text()): raise SystemExit("Un texte de démo a changé : relancez voix.py")
    js += '<script>\nself.VOIX=' + json.dumps({k: b64encode((r/f'src/voix/{k}.ogg').read_bytes()).decode() for k in voix}) + '\n</script>\n'
    js = js.replace('@VERSION@', (r/'VERSION').read_text().strip())
    (r/'ma-tutelle.html').write_text(h.replace('<!--JS-->\n', js))
    b = r/'bureau'
    if b.is_dir():
        (b/'ma-tutelle.html').write_text((r/'ma-tutelle.html').read_text())
