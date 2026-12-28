"""Arma www/productos-mx.js con productos vendidos en México de Open Food Facts (ODbL).
Uso: python3 -I herramientas/productos.py mx.tsv www/productos-mx.js [máximo]
mx.tsv sale del CSV oficial, filtrado a en:mexico, con estas columnas:
code name quantity brands serving_size serving_quantity scans completeness kcal kj fat carbs sugars fiber protein modified countries
Solo entran los que traen etiqueta completa y cuyas calorías cuadran con sus macros."""
import sys, re, unicodedata
norm = lambda t: ''.join(c for c in unicodedata.normalize('NFD', t.lower()) if unicodedata.category(c) != 'Mn')
clave = lambda t: re.sub(r'[^a-z0-9]+', ' ', norm(t)).strip()
def num(x):
    try: return float(x)
    except ValueError: return None
CHICAS = {'de','del','la','el','los','las','con','sin','y','en','a','al','para','por','sabor','o','e'}
def titulo(t):
    t = re.sub(r'\s+', ' ', t.replace('|', ' ').replace('&quot;', '"').replace('&amp;', '&').replace('`', "'").replace('\\', ' ')).strip(' .,-')
    letras = [c for c in t if c.isalpha()]
    if letras and sum(c.isupper() for c in letras) > .7 * len(letras) and len(letras) > 4: t = t.lower()
    ps = t.split(' ')
    return ' '.join(p if i and norm(p) in CHICAS else p[:1].upper() + p[1:] for i, p in enumerate(ps))
def gramos(q):
    m = re.search(r'(\d+(?:[.,]\d+)?)\s*(kg|g|gr|grs|gramos|ml|l|lt|litros?)\b', q.lower())
    if not m: return None
    v = float(m[1].replace(',', '.')); return v * 1000 if m[2] in ('kg', 'l', 'lt', 'litro', 'litros') else v
def main(ent, sal, tope):
    filas, tot, malos, marcas = {}, 0, 0, {}
    for l in open(ent, encoding='utf8', errors='replace'):
        c = l.rstrip('\n').split('\t')
        if len(c) < 17: continue
        tot += 1
        cod, nom, cant, marca, _, porc, vis, comp, kcal, kj, g, ch, az, fib, p = c[:15]
        cod = re.sub(r'\D', '', cod)
        k, g, ch, az, fib, p = map(num, (kcal, g, ch, az, fib, p)); fib = fib or 0
        if k is None and num(kj) is not None: k = num(kj) / 4.184
        nom = titulo(nom); marca = titulo(marca.split(',')[0])[:28]
        if not 8 <= len(cod) <= 14 or len(re.sub(r'[^a-zA-Z]', '', norm(nom))) < 3 or len(nom) > 60 or None in (k, g, ch, p): continue
        if re.search(r'https?:|www\.|[^\x00-\u024f\u2018-\u201d™®°º–]', nom + marca): continue
        if re.search(r'shampoo|jabon|detergente|croqueta.*(perro|gato)|alimento para (perro|gato)|pedigree|whiskas|dog chow|cat chow', clave(nom + ' ' + marca)): continue
        base = 4 * p + 9 * g; tol = max(10, k * .12)
        if min(k, g, ch, p) < 0 or k > 900 or g + ch + p > 105 or (az is not None and az > ch + .6) or not base + 4 * max(0, ch - fib) - tol <= k <= base + 4 * ch + 2 * fib + tol: malos += 1; continue
        cero = k == 0
        if cero and not re.search(r'agua|water|zero|sin azucar|light|refresco|coca|te |cafe|sal|edulcorante|splenda|stevia|suero|electrol|mineral|cero|diet', clave(nom + ' ' + marca) + ' '): malos += 1; continue
        env, pq = gramos(cant), num(porc)
        if pq and 3 <= pq <= 1000: pg, por = pq, 'porción'
        elif env and env <= 600: pg, por = env, 'paquete'
        else: pg, por = 100, 'porción'
        if env and abs(env - pg) < 1: por = 'paquete'
        r = lambda x: ('%.1f' % x).rstrip('0').rstrip('.')
        mex = cod.lstrip('0').startswith('750')
        peso = (num(vis) or 0) * .6 + (3 if mex else 0) + (num(comp) or 0) * 3 - (0 if mex or c[16].count(',') < 3 else 2) + (1 if marca else -4) + (.5 if pq else 0)
        km = re.sub(r'(.)\1+', r'\1', re.sub(r'[^a-z0-9]', '', norm(marca)))  # Kellogs, Kellog's y Kellogg's son la misma
        marcas.setdefault(km, {}); marcas[km][marca] = marcas[km].get(marca, 0) + 1
        ll = (' '.join(sorted(set(clave(nom).split()) - set(clave(marca).split()))) or clave(nom), km)
        if ll in filas and filas[ll][0] >= peso: continue
        filas[ll] = (peso, '|'.join([nom, '\x00' + km + '\x00', r(round(k)), r(p), r(ch), r(g), '' if az is None else r(az), r(round(pg)), 'q' if por == 'paquete' else '', cod.lstrip('0')]))
    L = sorted(filas.values(), key=lambda x: (-x[0], x[1]))[:tope]
    mejor = {k: max(v, key=lambda m: (v[m], not m.isupper(), m)) for k, v in marcas.items()}
    L = [(w, re.sub('\x00(.*?)\x00', lambda m: mejor[m[1]], x)) for w, x in L]
    open(sal, 'w', encoding='utf8').write("/* Productos vendidos en México. Datos de Open Food Facts (openfoodfacts.org), licencia ODbL. Lo genera herramientas/productos.py\n nombre|marca|kcal|proteína|carbos|grasa|azúcar|porción en g|q=paquete|código; valores por 100 g */\nconst PRODUCTOS_MX=`" + '\n'.join(x[1] for x in L).replace('${', '$') + "`;\n")
    print(tot, 'leídos;', malos, 'con números raros;', len(filas), 'buenos;', len(L), 'guardados')
main(sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 10000)
