"""Arma la versión web de Repzo a partir de www/ (la misma app) + web/.  Uso: python3 herramientas/web.py [carpeta] [numero]"""
import json, shutil, sys
from pathlib import Path
R = Path(__file__).resolve().parent.parent
sal = Path(sys.argv[1] if len(sys.argv) > 1 else R / 'web-dist').resolve()
num = int(sys.argv[2]) if len(sys.argv) > 2 else 0
ver = (R / 'VERSION').read_text().strip()
shutil.copytree(R / 'www', sal, dirs_exist_ok=True)
for f in ('web.js', 'web.css'): shutil.copy(R / 'web' / f, sal / f)
shutil.copytree(R / 'web' / 'icons', sal / 'icons', dirs_exist_ok=True)
(sal / 'version.js').write_text(f"window.APP_VER={num};window.APP_NOMBRE='Beta {ver} (web)';\n")
h = (sal / 'index.html').read_text(encoding='utf-8')
cab = '''<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icons/180.png"><link rel="icon" href="icons/192.png"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Repzo"><meta name="robots" content="noindex">
<link rel="stylesheet" href="web.css">
</head>'''
assert h.count('\n</head>') == 1 and h.rstrip().endswith('</html>') and h.count('\n</body>') == 1
h = h.replace('</head>', cab, 1).replace('\n</body>', '\n<script src="web.js"></script>\n</body>')
(sal / 'index.html').write_text(h, encoding='utf-8')
(sal / 'manifest.webmanifest').write_text(json.dumps({'name': 'Repzo', 'short_name': 'Repzo', 'id': './', 'start_url': './', 'scope': './', 'display': 'standalone', 'background_color': '#000000', 'theme_color': '#000000', 'lang': 'es-MX',
  'icons': [{'src': f'icons/{n}.png', 'sizes': f'{n}x{n}', 'type': 'image/png', 'purpose': p} for n, p in ((192, 'any'), (512, 'any'), (512, 'maskable'))]}, ensure_ascii=False))
base = ['./', 'index.html', 'web.css', 'manifest.webmanifest', 'logo.png', 'icons/180.png', 'icons/192.png'] + sorted(p.name for p in sal.glob('*.js') if p.name != 'sw.js')
(sal / 'sw.js').write_text((R / 'web' / 'sw.js').read_text(encoding='utf-8').replace('__VER__', f'{ver}-{num}').replace('__LISTA__', json.dumps(base)), encoding='utf-8')
print('Web lista en', sal)
