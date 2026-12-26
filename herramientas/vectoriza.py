import sys,json,numpy as np,potrace
from PIL import Image
from scipy import ndimage as nd
f=sys.argv[1];im=Image.open(f).convert('RGB');W=im.width
a=np.asarray(im).astype(float);pal={'fondo':(47,48,52),'gris':(125,130,142),'equipo':(255,72,86),'ropa':(112,66,236),'piel':(243,243,245)}
K=list(pal);D=np.stack([((a-np.array(pal[k]))**2).sum(2) for k in K]);c=D.argmin(0)
c=np.where(((a-np.array((172,176,183)))**2).sum(2)<D.min(0),1,c)
out={}
nom=['jalon','extension','sentadilla','prensa'];h=W//2
for q,n in enumerate(nom):
    y,x=divmod(q,2);s=c[y*h:(y+1)*h,x*h:(x+1)*h]
    # quita bordes grises falsos entre blanco y fondo, y manchas
    for i,k in enumerate(K):
        if k=='fondo':continue
        m=s==i
        if k=='gris':
            g=nd.binary_opening(m,iterations=3);m2=nd.binary_dilation(g,iterations=6)&m;s=np.where(m&~m2,0,s);m=s==i
        lab,nn=nd.label(m);sz=nd.sum(m,lab,range(1,nn+1))
        for j,z in enumerate(sz):
            if z<160:s=np.where(lab==j+1,0,s)
    ys,xs=np.nonzero(s);cx,cy=(xs.min()+xs.max())/2,(ys.min()+ys.max())/2;L=max(np.ptp(xs),np.ptp(ys))*1.1;e=128/L
    P={}
    for i,k in enumerate(K):
        if k=='fondo':continue
        m=nd.gaussian_filter((s==i).astype(float),1.6)>.5
        t=potrace.Bitmap(~m).trace(turdsize=60,alphamax=1.1,opttolerance=.6)
        pt=lambda p:f"{(p.x-cx)*e+64:.1f} {(p.y-cy)*e+64:.1f}"
        d=''
        for cu in t:
            d+='M'+pt(cu.start_point)
            for sg in cu.segments:d+=('L'+pt(sg.c)+'L'+pt(sg.end_point)) if sg.is_corner else 'C'+pt(sg.c1)+' '+pt(sg.c2)+' '+pt(sg.end_point)
            d+='Z'
        if d:P[k]=d
    out[n]={'w':128,'p':P}
json.dump(out,open('ia.json','w'));print({k:len(json.dumps(v)) for k,v in out.items()})
