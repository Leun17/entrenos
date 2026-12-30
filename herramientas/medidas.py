"""Arma www/medidas.js: cuánto pesa una taza, una cucharada, una cucharadita y una pizca de cada alimento.
Fuente: USDA FoodData Central, SR Legacy (abril 2018), dominio público. Usa el mismo registro del USDA que www/micros.js.
Uso: python3 -I herramientas/medidas.py food_portion.csv www/micros.js www/medidas.js"""
import csv, json, re, sys, collections
por, micros, sal = sys.argv[1:4]
s = open(micros, encoding='utf-8').read()
M = json.loads(s[s.index('{'):s.rindex('}') + 1])
fdc = {str(v[0]): n for n, v in M.items()}
P = collections.defaultdict(dict)
for r in csv.DictReader(open(por, encoding='utf-8')):
    n = fdc.get(r['fdc_id'])
    if not n: continue
    try: g = float(r['gram_weight']) / float(r['amount'] or 1)
    except (ValueError, ZeroDivisionError): continue
    m = r['modifier'].strip().lower()
    k = 'taza' if re.match(r'cups?\b', m) else 'cda' if re.match(r'(tbsp|tablespoons?)\b', m) else 'cdita' if re.match(r'(tsp|teaspoons?)\b', m) else 'pizca' if re.match(r'(dash|pinch)\b', m) else None
    if k and g > 0 and k not in P[n]: P[n][k] = g  # el primero que da el USDA (ej. picado antes que rebanado)
ESPECIA = re.compile(r'^(especias?\b|sal\b|sal,|sazonador|condimento|polvo para hornear|bicarbonato)|en polvo|molid[oa]', re.I)
out = {}
for n, d in P.items():
    if 'cda' not in d and 'cdita' in d: d['cda'] = d['cdita'] * 3
    if 'cdita' not in d and 'cda' in d: d['cdita'] = d['cda'] / 3
    if 'pizca' not in d and 'cdita' in d and ESPECIA.search(n): d['pizca'] = d['cdita'] / 16  # pizca = 1/16 de cucharadita
    if not d: continue
    r1 = lambda x: round(x, 1) if x < 10 else round(x)
    out[n] = [r1(d[k]) if k in d else 0 for k in ('taza', 'cda', 'cdita', 'pizca')]
# Para salsas y aderezos sin medida propia: la mediana del USDA de una cucharada de su tipo (la app lo marca como aproximado)
desc = {r['fdc_id']: r['description'] for r in csv.DictReader(open(por.replace('food_portion.csv', 'food.csv'), encoding='utf-8'))}
TIPOS = {'aderezo': r'^Salad dressing', 'salsa': r'^Sauce', 'jarabe': r'^Syrups?\b', 'mermelada': r'^(Jams|Jellies|Marmalade)', 'crema': r'^Cream(,| substitute)', 'aceite': r'^Oil,', 'untable': r'^(Peanut butter|Almond butter|Nuts, .*butter)', 'azucar': r'^Sugars,'}
cda = collections.defaultdict(list)
for r in csv.DictReader(open(por, encoding='utf-8')):
    if re.match(r'(tbsp|tablespoons?)\b', r['modifier'].strip().lower()):
        for t, rx in TIPOS.items():
            if re.match(rx, desc.get(r['fdc_id'], '')):
                try: cda[t].append(float(r['gram_weight']) / float(r['amount'] or 1))
                except (ValueError, ZeroDivisionError): pass
med = lambda v: sorted(v)[len(v) // 2]
tipo = {t: round(med(v), 1) for t, v in cda.items() if len(v) >= 5}
print('cucharada por tipo (mediana USDA):', {t: (tipo.get(t), len(cda[t])) for t in TIPOS})
cab = '// Medidas caseras en gramos: [taza, cucharada, cucharadita, pizca]; 0 = sin dato.\n// Fuente: USDA FoodData Central, SR Legacy (abril 2018), dominio público. Lo genera herramientas/medidas.py\n'
open(sal, 'w', encoding='utf-8').write(cab + 'const MEDIDAS_ALI=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\nconst MEDIDA_TIPO=' + json.dumps(tipo, ensure_ascii=False, separators=(',', ':')) + ';\n')
c = collections.Counter(k for v in out.values() for k, x in zip(('taza', 'cda', 'cdita', 'pizca'), v) if x)
print(len(out), 'alimentos con medidas;', dict(c))
