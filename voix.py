"""Enregistre la voix des démos dans src/voix/. À relancer quand un texte de src/tuto.js change.
python3 voix.py DOSSIER_VOIX : dossier de la voix vits-piper-fr_FR-siwis-medium (sherpa-onnx, modèles tts)
Éviter dans les textes les sigles et les mots anglais, que la voix prononce mal.
Demande : pip install "sherpa-onnx<2" numpy soundfile, et ffmpeg."""
import json, subprocess, sys
from pathlib import Path
import sherpa_onnx, soundfile
from construire import textes
r = Path(__file__).parent; o = r/'src/voix'; m = Path(sys.argv[1])
t = textes((r/'src/tuto.js').read_text()); vieux = json.loads((o/'textes.json').read_text()) if (o/'textes.json').exists() else {}
v = sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(num_threads=4, vits=sherpa_onnx.OfflineTtsVitsModelConfig(model=str(m/'fr_FR-siwis-medium.onnx'), tokens=str(m/'tokens.txt'), data_dir=str(m/'espeak-ng-data'), length_scale=1.08))))
for k, x in t.items():
    if vieux.get(k) == x and (o/f'{k}.ogg').exists(): continue
    s = v.generate(x); soundfile.write('/tmp/voix.wav', s.samples, s.sample_rate)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', '/tmp/voix.wav', '-af', 'loudnorm=I=-17:TP=-2,apad=pad_dur=0.15', '-ar', '48000', '-ac', '1', '-c:a', 'libopus', '-b:a', '24k', '-application', 'voip', str(o/f'{k}.ogg')], check=True)
for f in o.glob('*.ogg'):
    if f.stem not in t: f.unlink()
(o/'textes.json').write_text(json.dumps(t, ensure_ascii=False, indent=1))
print(len(t), 'phrases')
