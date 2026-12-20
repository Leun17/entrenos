# Uso: python3 tools/trazar-hoja.py IMAGEN NUM_HOJA   (NUM_HOJA = 1..4 de tools/plan-dibujos.json)
# Recorta una hoja de 4x4 (fondo oscuro, tarjetas), separa piel/ropa/equipo/gris, vectoriza con potrace
# y agrega los dibujos a www/ejercicios-svg.js. Requiere: pillow, numpy, scipy, pypotrace.
import numpy as np,potrace,json,sys
from PIL import Image,ImageFilter
from scipy import ndimage as ndi
ESC=4
def clases(img):
    a=np.asarray(img).astype(int);R,G,B=a[...,0],a[...,1],a[...,2];mx=a.max(2);mn=a.min(2)
    piel=(mn>175)&(mx-mn<45)
    gris=(mx-mn<34)&(a.mean(2)>85)&(a.mean(2)<=200)&~piel
    ropa=(R>150)&((G-B)>22)&(R-G>60)
    equipo=(R>150)&(abs(G-B)<=22)&(R-G>70)&~ropa
    near=ndi.binary_dilation(ropa,iterations=10);lab,n=ndi.label(equipo)
    for i in range(1,n+1):
        c=lab==i
        if (c&near).sum()>0.6*c.sum() and (ndi.binary_erosion(c,iterations=4).sum()<30 or c.sum()<3000) or c.sum()<500:ropa|=c;equipo&=~c
    return {'gris':gris,'ropa':ropa,'equipo':equipo,'piel':piel}
def trazar(m):
    m=ndi.binary_opening(m,iterations=1);m=ndi.binary_closing(m,iterations=2)
    pl=potrace.Bitmap(~m).trace(turdsize=60,turnpolicy=potrace.POTRACE_TURNPOLICY_MINORITY,alphamax=1.15,opticurve=True,opttolerance=0.3)
    d=[]
    for c in pl:
        s=c.start_point;d.append(f'M{s.x/ESC:.1f} {s.y/ESC:.1f}')
        for g in c.segments:
            if g.is_corner:d.append(f'L{g.c.x/ESC:.1f} {g.c.y/ESC:.1f}L{g.end_point.x/ESC:.1f} {g.end_point.y/ESC:.1f}')
            else:d.append(f'C{g.c1.x/ESC:.1f} {g.c1.y/ESC:.1f} {g.c2.x/ESC:.1f} {g.c2.y/ESC:.1f} {g.end_point.x/ESC:.1f} {g.end_point.y/ESC:.1f}')
        d.append('Z')
    return ''.join(d)
def tarjetas(im):
    # Rejilla 4x4 uniforme como la de Gemini: margen ~2.1 %, tarjeta ~22.7 %, paso ~24.3 % del lado.
    W,H=im.size
    eje=lambda L:[(int(L*(0.0215+k*0.2432)),int(L*(0.0215+k*0.2432+0.2266))) for k in range(4)]
    return eje(W),eje(H)
img,num=sys.argv[1],int(sys.argv[2])
plan=json.load(open('tools/plan-dibujos.json'))['hojas'][num-1]
im=Image.open(img).convert('RGB');X,Y=tarjetas(im);out={};k=0
for (y0,y1) in Y:
    for (x0,x1) in X:
        if k>=len(plan):break
        key=plan[k][0];k+=1
        w=x1-x0;half=int(w*0.39);cx=(x0+x1)//2;top=y0+int(w*0.05)
        t=im.crop((cx-half,top,cx+half,top+2*half))
        big=t.resize((t.width*ESC,t.height*ESC),Image.LANCZOS).filter(ImageFilter.MedianFilter(5))
        out[key]={'w':2*half,'p':{n:trazar(m) for n,m in clases(big).items() if m.sum()>200}}
f='www/ejercicios-svg.js';s=open(f).read();pre,rest=s.split('const TRAZOS=',1)
T=json.loads(rest.strip().rstrip(';'));T.update(out)
open(f,'w').write(pre+'const TRAZOS='+json.dumps(T,separators=(',',':'))+';\n')
print('hoja',num,':',len(out),'dibujos ->',', '.join(out))
