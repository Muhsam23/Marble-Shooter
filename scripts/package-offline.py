"""Baut Start_Offline.html aus dist/index.html. Optional entsteht zusätzlich ein ZIP Paket.

Aufruf: python3 scripts/package-offline.py [/absoluter/pfad/Marble_Simulator.zip]
"""
from pathlib import Path
import base64, json, re, sys, zipfile

root = Path(__file__).resolve().parents[1]
text = (root / 'dist/index.html').read_text(encoding='utf-8')
match = re.search(r'const ASSETS=(\{.*?\});', text)
assets = json.loads(match.group(1))

def data_uri(rel):
    mime = 'image/png' if rel.endswith('.png') else 'image/jpeg'
    return f'data:{mime};base64,' + base64.b64encode((root / 'dist' / rel).read_bytes()).decode()

embedded = {name: data_uri(rel) for name, rel in assets.items()}
offline = text[:match.start(1)] + json.dumps(embedded) + text[match.end(1):]
planck = re.sub(r'\n//# sourceMappingURL=.*', '', (root / 'dist/assets/planck.min.js').read_text(encoding='utf-8'))
tag = '<script src="assets/planck.min.js"></script>'
assert tag in offline and '</script' not in planck.lower()
offline = offline.replace(tag, '<script>' + planck + '</script>')
assert 'assets/' not in re.sub(r'data:[^"]+', '', offline)
(root / 'Start_Offline.html').write_text(offline, encoding='utf-8')
print(json.dumps({'start': str(root / 'Start_Offline.html'), 'size_bytes': len(offline.encode('utf-8')), 'images': len(embedded)}))

if len(sys.argv) > 1:
    target = Path(sys.argv[1]).resolve()
    with zipfile.ZipFile(target, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for p in sorted(root.rglob('*')):
            if p.is_file() and '__pycache__' not in p.parts and p.resolve() != target:
                z.write(p, root.name + '/' + str(p.relative_to(root)))
    with zipfile.ZipFile(target) as z:
        assert z.testzip() is None
        print(json.dumps({'zip': str(target), 'size_bytes': target.stat().st_size, 'entries': len(z.namelist())}))
