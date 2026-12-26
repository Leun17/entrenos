#!/usr/bin/env python3
# Convierte los .md legales a páginas simples en www/legal (las usa la app y también GitHub Pages)
import html,re,pathlib
R=pathlib.Path(__file__).resolve().parent.parent
CSS="body{margin:0;background:#fff;color:#1b1726;font:17px/1.6 system-ui,sans-serif}main{max-width:680px;margin:0 auto;padding:28px 20px 64px}h1{font-size:28px;line-height:1.2;font-weight:600}h2{font-size:20px;font-weight:600;margin:32px 0 8px}li{margin:8px 0}a{color:#5b35d5}b{font-weight:600}@media(prefers-color-scheme:dark){body{background:#0f0e13;color:#eceaf2}a{color:#b9a4ff}}"
def linea(t):
    t=html.escape(t,quote=False);t=re.sub(r'\*\*(.+?)\*\*',r'<b>\1</b>',t)
    return re.sub(r'\[(.+?)\]\((.+?)\)',lambda m:f'<a href="{dict([("PRIVACIDAD.md","privacidad.html"),("TERMINOS.md","terminos.html")]).get(m[2],m[2])}">{m[1]}</a>',t)
def conv(md):
    o=[];l=None
    for r in md.splitlines():
        m=re.match(r'(- |\d+\. )(.*)',r)
        k=('ul' if m[1]=='- ' else 'ol') if m else None
        if l and k!=l and r.strip(): o.append(f'</{l}>');l=None
        if m:
            if l!=k: o.append(f'<{k}>');l=k
            o.append(f'<li>{linea(m[2])}</li>')
        elif r.startswith('#'): n=len(r)-len(r.lstrip('#'));o.append(f'<h{n}>{linea(r.lstrip("# "))}</h{n}>')
        elif r.strip(): o.append(f'<p>{linea(r)}</p>')
    if l:o.append(f'</{l}>')
    return '\n'.join(o)
def pag(t,c): return f'<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{t}</title><style>{CSS}</style></head><body><main>\n{c}\n</main></body></html>\n'
D=R/'www/legal'
for a,b in [('PRIVACIDAD','privacidad'),('TERMINOS','terminos'),('ELIMINAR-CUENTA','eliminar-cuenta')]:
    md=(R/f'{a}.md').read_text();(D/f'{b}.html').write_text(pag(md.splitlines()[0].lstrip('# '),conv(md)))
(D/'index.html').write_text(pag('Repzo','<h1>Repzo</h1><p>App para registrar entrenamientos y comida.</p><ul><li><a href="privacidad.html">Política de privacidad</a></li><li><a href="terminos.html">Condiciones de servicio</a></li><li><a href="eliminar-cuenta.html">Eliminar tu cuenta</a></li></ul>'))
