"""Convierte una hoja de dibujos (2x2) en trazos por color, sin confundir bordes con partes.
Colores clave de la hoja: blanco=cuerpo, morado=ropa, rojo=pesas y acolchado, amarillo=metal, negro=fondo.
Uso: python3 -I vectoriza.py hoja.png salida.json nombre1 nombre2 nombre3 nombre4"""
import sys,json,colorsys,numpy as np
from PIL import Image
from scipy import ndimage as nd
K=['fondo','gris','equipo','ropa','piel']
def clases(im):
    a=np.asarray(im.convert('RGB')).astype(float)/255;mx=a.max(2);mn=a.min(2);d=mx-mn;sat=np.where(mx>0,d/np.maximum(mx,1e-6),0)
    h=np.asarray(im.convert('HSV')).astype(float)[:,:,0]*360/255
    seg=np.zeros(mx.shape,int)            # 0 = duda
    seg[mx<.28]=1                          # fondo seguro
    seg[(mx>.86)&(sat<.12)]=5              # cuerpo
    c=(sat>.5)&(mx>.36)   # un color oscurecido por la orilla conserva su tono: así no se pierden los cables
    seg[c&(h>34)&(h<72)]=2;seg[c&((h<18)|(h>345))]=3;seg[c&(h>235)&(h<290)]=4
    # solo cuenta lo que tiene cuerpo: una orilla de 1 a 3 pixeles nunca es una parte
    r=1;ok=np.zeros_like(seg)
    for k in range(1,6):
        m=seg==k;ok[nd.binary_propagation(nd.binary_erosion(m,iterations=r),mask=m)]=k   # crece de nuevo hasta su orilla real
    ok[(ok==0)&(seg==1)]=1
    i=nd.distance_transform_edt(ok==0,return_distances=False,return_indices=True)
    return ok[tuple(i)]-1
def limpia(s,minimo):
    s=s.copy()
    for k in range(5):
        lab,n=nd.label(s==k);z=nd.sum(s==k,lab,range(1,n+1))
        for j in np.nonzero(z<minimo)[0]:
            m=lab==j+1;v=s[nd.binary_dilation(m,iterations=2)&~m]
            if v.size:s[m]=np.bincount(v).argmax()
    return s
def trazos(s):
    import potrace
    ys,xs=np.nonzero(s);cx,cy=(xs.min()+xs.max())/2,(ys.min()+ys.max())/2;e=128/(max(np.ptp(xs),np.ptp(ys))*1.1);P={}
    pt=lambda p:f"{(p.x-cx)*e+64:.1f} {(p.y-cy)*e+64:.1f}"
    for k in range(1,5):
        m=nd.gaussian_filter((s==k).astype(float),1.4)>.5
        if not m.any():continue
        d=''
        for c in potrace.Bitmap(~m).trace(turdsize=40,alphamax=1.1,opttolerance=.5):
            d+='M'+pt(c.start_point)+''.join(('L'+pt(g.c)+'L'+pt(g.end_point)) if g.is_corner else 'C'+pt(g.c1)+' '+pt(g.c2)+' '+pt(g.end_point) for g in c.segments)+'Z'
        P[K[k]]=d
    return {'w':128,'p':P}
if __name__=='__main__':
    im=Image.open(sys.argv[1]).convert('RGB').resize((2048,2048),Image.LANCZOS);s=limpia(clases(im),120);H,W=s.shape;o={}
    for q,n in enumerate(sys.argv[3:7]):
        y,x=divmod(q,2);o[n]=trazos(s[y*H//2:(y+1)*H//2,x*W//2:(x+1)*W//2])
    json.dump(o,open(sys.argv[2],'w'))
