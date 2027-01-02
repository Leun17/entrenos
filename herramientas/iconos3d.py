"""Mete iconos 3D de ejercicios en la app.
Uso: python3 herramientas/iconos3d.py <carpeta con .webp> <mapa.json>
mapa.json = {"Nombre exacto del ejercicio en la app": "archivo sin .webp", ...}
Copia los dibujos a www/ejercicios-3d/ y agrega los nombres a www/ejercicios-3d.js (lo que ya estaba se queda).
Los dibujos van en 256x256, con fondo transparente y el músculo en morado (#8b5cf6): la app lo cambia al color del tema.
Un ejercicio sin dibujo 3D sigue usando el icono del músculo."""
import json,re,shutil,sys
from pathlib import Path
W=Path(__file__).resolve().parent.parent/'www';D=W/'ejercicios-3d';J=W/'ejercicios-3d.js'
CAB='// Iconos 3D propios de Repzo: nombre del ejercicio -> archivo en ejercicios-3d/. Lo genera herramientas/iconos3d.py\n'
cat=set()
for f in ('ejercicios.js','ejercicios-extra.js'):
    cat|={json.loads(x) for x in re.findall(r'\[("(?:[^"\\]|\\.)*"),',(W/f).read_text())}
org,mapa=Path(sys.argv[1]),json.loads(Path(sys.argv[2]).read_text())
mal=[n for n in mapa if n not in cat];falta=[a for a in mapa.values() if not (org/f'{a}.webp').is_file()]
if mal or falta:sys.exit(f'Nombres que no están en la app: {mal}\nDibujos que faltan: {falta}')
ya=json.loads(J.read_text().split('EJ3D=',1)[1].rstrip().rstrip(';')) if J.exists() else {}
ya.update(mapa);D.mkdir(exist_ok=True)
for a in mapa.values():shutil.copyfile(org/f'{a}.webp',D/f'{a}.webp')
J.write_text(CAB+'const EJ3D='+json.dumps(ya,ensure_ascii=False,separators=(',',':')).replace('","','",\n"')+';\n')
print(len(mapa),'iconos agregados,',len(ya),'en total')
