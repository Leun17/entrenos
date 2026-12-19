# Genera EJ_DIB (ejercicio -> dibujo) en www/index.html a partir de tools/plan-dibujos.json.
# Un dibujo solo se usa si ya existe en TRAZOS (ejercicios-svg.js); si no, el ejercicio sigue con el de antes.
import json,re
d=json.load(open('tools/plan-dibujos.json'))
m=dict(d['remapeos'])
for h in d['hojas']:
    for k,_,_,ejs in h:
        for e in ejs:m[e]=k
p='www/index.html';s=open(p).read()
linea='const EJ_DIB='+json.dumps(m,ensure_ascii=False,separators=(',',':'))+';'
if 'const EJ_DIB=' in s:s=re.sub(r'const EJ_DIB=\{[^\n]*\};',lambda _:linea,s)
else:s=s.replace('function iconoDe(ej){',linea+'\nfunction iconoDe(ej){',1)
open(p,'w').write(s);print(len(m),'ejercicios en el plan')
