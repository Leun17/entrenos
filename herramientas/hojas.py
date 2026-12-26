"""Separa y convierte todas las hojas de Flow. Cada hoja dice cómo se llama cada dibujo ('-' = no usar).
Uso: python3 hojas.py ../www/ejercicios-flow.js"""
import sys,os,json;D=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,D)
import numpy as np;from PIL import Image;import vectoriza as v
from multiprocessing import Pool
HOJAS=json.load(open(D+'/flow/hojas.json'))
def corte(p,n):  # busca el hueco negro más ancho cerca de cada división
    L=len(p);c=[0]
    for i in range(1,n):
        m=L*i//n;r=L//n//3;z=p[m-r:m+r]<=p[m-r:m+r].min()+1;a=b=0;j=0
        while j<len(z):
            if z[j]:
                k=j
                while k<len(z) and z[k]:k+=1
                if k-j>b-a:a,b=j,k
                j=k
            else:j+=1
        c.append(m-r+(a+b)//2)
    return c+[L]
def una(t):
    f,(n,N)=t;im=Image.open(D+'/flow/'+f).convert('RGB');a=np.asarray(im).max(2)>90;o={};ys=corte(a.sum(1),n)
    for i in range(n):
        fila=a[ys[i]:ys[i+1]];xs=corte(fila.sum(0),n)
        for j in range(n):
            k=N[i*n+j]
            if k=='-':continue
            c=im.crop((xs[j],ys[i],xs[j+1],ys[i+1]));y,x=np.nonzero(np.asarray(c).max(2)>90);c=c.crop((max(0,x.min()-6),max(0,y.min()-6),x.max()+7,y.max()+7))
            e=1024/max(c.size);c=c.resize((round(c.width*e),round(c.height*e)),Image.LANCZOS)
            q=Image.new('RGB',(1064,1064));q.paste(c,((1064-c.width)//2,(1064-c.height)//2));o[k]=v.trazos(v.limpia(v.clases(q),130))
    return o
if __name__=='__main__':
    R={}
    with Pool(4) as p:
        for o in p.map(una,HOJAS.items()):
            for k in o:assert k not in R,'repetido '+k
            R.update(o)
    M=json.load(open(D+'/flow/ejercicios.json'));falta=[k for k in M if k not in R];assert not falta,falta
    c=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':'))
    open(sys.argv[1],'w').write('// Dibujos hechos en Google Flow. Se genera con herramientas/hojas.py: no editar a mano\nObject.assign(TRAZOS,'+c({k:R[k] for k in M})+');\nconst EJ_FLOW='+c({e:k for k in M for e in M[k]})+';\n')
    print(len(M),'dibujos para',sum(map(len,M.values())),'ejercicios; sin usar:',[k for k in R if k not in M],os.path.getsize(sys.argv[1])//1024,'KB')
