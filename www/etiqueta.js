// ===== Leer la tabla nutrimental con la cámara (sin internet) =====
/* El lector de Google (ML Kit) devuelve palabras con su posición. Aquí se arman renglones y columnas (por 100 g, por porción, por envase)
   y se comprueba que las calorías cuadren con los macros. Nada se inventa: lo que no se leyó queda vacío. */
const ET_K=[
 ['g',/grasas? totale?s?|lipidos|total fat|^ *grasas?\b(?!.*(satur|trans|mono|poli))/,/satur|trans|mono|poli/],
 ['az',/azucares|^ *azucar\b|sugars?/,/anadid|added|alcohol/],
 ['c',/hidratos de carbono|carbohidrat|carbohydrate/,/azucar|sugar/],
 ['fib',/fibra|fiber/,null],
 ['p',/prote[ií]?n/,null]];
const etNum=s=>{s=String(s).replace(/[oO]/g,'0').replace(/[lI]/g,'1').replace(/\s/g,'');if(/^\d{1,3}(,\d{3})+$/.test(s))s=s.replace(/,/g,'');return +s.replace(',','.')};
/* palabras de ML Kit, enderezadas si la foto salió chueca */
function etPalabras(res){const W=[],an=[];for(const b of res.blocks||[])for(const l of b.lines||[]){const c=l.cornerPoints;if(c&&c.topLeft&&c.topRight){const dx=c.topRight.x-c.topLeft.x,dy=c.topRight.y-c.topLeft.y,d=Math.hypot(dx,dy);if(d>40)an.push([Math.atan2(dy,dx),d])}
    const E=(l.elements&&l.elements.length?l.elements:[l]).filter(e=>e&&e.boundingBox);for(const e of E){const q=e.boundingBox,k=e.cornerPoints;let h=q.bottom-q.top,w=q.right-q.left;if(k&&k.topLeft&&k.bottomLeft){h=Math.hypot(k.bottomLeft.x-k.topLeft.x,k.bottomLeft.y-k.topLeft.y)||h;w=Math.hypot(k.topRight.x-k.topLeft.x,k.topRight.y-k.topLeft.y)||w}W.push({t:String(e.text||''),x:(q.left+q.right)/2,y:(q.top+q.bottom)/2,w,h})}}
  an.sort((a,b)=>a[0]-b[0]);const tot=an.reduce((t,a)=>t+a[1],0);let s=0,ang=0;for(const a of an){s+=a[1];if(s>=tot/2){ang=a[0];break}}
  if(Math.abs(ang)>.005){const c=Math.cos(-ang),n=Math.sin(-ang);for(const p of W){const x=p.x*c-p.y*n,y=p.x*n+p.y*c;p.x=x;p.y=y}}
  return W}
/* renglones: palabras a la misma altura, de izquierda a derecha */
function etFilas(W){W=W.filter(w=>w.t.trim()).sort((a,b)=>a.y-b.y);const F=[];
  for(const w of W){let f=null,m=1e9;for(const x of F.slice(-4)){const d=Math.abs(x.y-w.y);if(d<Math.max(6,Math.min(x.h,w.h)*.55)&&d<m){f=x;m=d}}if(f){f.W.push(w);f.y=(f.y*(f.W.length-1)+w.y)/f.W.length}else F.push({y:w.y,h:w.h,W:[w]})}
  F.sort((a,b)=>a.y-b.y);return F.map(f=>{f.W.sort((a,b)=>a.x-b.x);let t='';const P=[];for(const w of f.W){if(t)t+=' ';for(let i=0;i<w.t.length;i++)P[t.length+i]=w.x-w.w/2+w.w*(i+.5)/w.t.length;t+=w.t}return {t,n:etPlano(t),y:f.y,h:f.h,X:i=>{while(i>0&&P[i]==null)i--;return P[i]??0}}})}
/* sin acentos y del mismo largo, para no perder la posición de cada letra */
const etPlano=t=>[...t].map(c=>{const n=c.normalize('NFD')[0];return n.length===1?n.toLowerCase():' '}).join('').padEnd(t.length);
const etDeTexto=t=>String(t||'').split('\n').map((l,i)=>({t:l,n:etPlano(l),y:i*20,h:12,X:k=>k*8}));
/* números del renglón con su unidad y su posición */
function etVals(f){const V=[],re=/(<\s*)?(\d[\d.,]*(?:[oO]+[\d.,]+)*|\b[oO](?=\s*m?g\b))([oO](?=\s|m?g\b))?\s*(kcal|cal\b|kj|mg|mcg|µg|ug|g\b|gr\b|ml\b|mi\b|%)?/gi;let m;
  while((m=re.exec(f.t))){if(!m[2])continue;const v=etNum(m[2].replace(/[.,]+$/,'')+(m[3]?'0':''));if(isNaN(v))continue;V.push({v,u:(m[4]||'').toLowerCase().replace('gr','g').replace('mi','ml'),r:m[2],x:f.X(m.index+(m[1]||'').length+Math.floor(m[2].length/2)),i:m.index})}return V}
function etColumnas(F){const C={};F.forEach((f,i)=>{if(Object.keys(C).length>1)return;const n=f.n,c={};let m;
    if((m=/(por|per|cada|en)?\s*1[o0]{2}\s*(g|ml|mi)\b/.exec(n))&&!/(porcion|porciones|serving size|contenido neto|tamano)[^a-z]*:?\s*1[o0]{2}/.test(n))c.cien=f.X(m.index+Math.floor(m[0].length/2));
    if((m=/(por|per|cada) (porcion|racion|serving)/.exec(n))&&!/porciones por/.test(n)&&!/contenido energetico|calorias/.test(n))c.por=f.X(m.index+Math.floor(m[0].length/2));
    if((m=/(por|per) (envase|paquete|container|pieza)/.exec(n))&&!/porciones por|servings? per|energ/.test(n))c.env=f.X(m.index+Math.floor(m[0].length/2));
    for(const k in c)if(C[k]==null){C[k]=c[k];C.y??=f.y}});return C}
/* el lector confunde seguido la «g» con un 9: «18.5 g» sale «18.59». Si la tabla trae sus unidades, un número suelto que acaba en 9 es una g */
function etNueves(F){const S=F.filter(f=>ET_K.some(x=>x[1].test(f.n))).flatMap(f=>/\(g\)/.test(f.n)?[{r:'0'}]:etVals(f)).filter(v=>!v.u);return S.length>0&&S.every(v=>/\d9$/.test(v.r))}
const et9=V=>V.map(v=>!v.u&&/\d9$/.test(v.r)?{...v,v:etNum(v.r.slice(0,-1).replace(/[.,]+$/,'')),u:'g'}:v);
/* gramos de la porción: «Tamaño de la porción: 1 taza (30 g)» → 30 */
function etPorcion(F){for(let i=0;i<F.length;i++){const f=F[i];if(!/(tamano|porcion|racion|serving)/.test(f.n)||/porciones por|servings? per|porciones aprox/.test(f.n)&&!/tamano|serving size/.test(f.n))continue;
    const nv=/\((\d{1,3})9\)/.exec(f.t);if(nv&&!etVals(f).some(v=>v.u==='g'||v.u==='ml'))return +nv[1];
    for(const g of [f,F[i+1]]){if(!g)continue;const V=etVals(g).filter(v=>(v.u==='g'||v.u==='ml')&&v.v>=1&&v.v<=1000),no100=V.filter(v=>v.v!==100);const s=/tamano|size|porcion( de)?:/.test(f.n)?(no100[0]||V[0]):no100[0];if(s)return s.v;if(g===f&&etVals(f).length&&!/tamano|size/.test(f.n))break}}return null}
/* ¿las calorías cuadran con los macros? (4 por gramo de proteína y carbos, 9 de grasa) */
function etCuadra(r){const {kcal:k,p,c,g}=r;if([k,p,c,g].some(x=>x==null||!isFinite(x)))return null;if(k>905||p+c+g>105||r.az!=null&&r.az>c+1)return false;const fb=r.fib||0,mx=4*p+4*c+9*g+2*fb,mn=4*p+4*Math.max(0,c-fb)+9*g,tol=Math.max(10,k*.1);return k>=mn-tol&&k<=mx+tol}
/* primero con las «g» corregidas; si solo cuadra tal como se leyó, se queda así */
function etLee(F){if(!etNueves(F))return etLee1(F,false);const a=etLee1(F,true);if(a.ok)return a;const b=etLee1(F,false);return b.ok?b:a}
function etLee1(F,nueve){const C=etColumnas(F),pg=etPorcion(F),K=Object.keys(C).filter(k=>k!=='y'),nCol=K.length;
  /* valores de un renglón → {cien,por,env} */
  const reparte=V=>{if(!V.length)return {};if(nCol>=2){const o={};V.forEach(v=>{const k=K.reduce((a,b)=>Math.abs(C[b]-v.x)<Math.abs(C[a]-v.x)?b:a);if(o[k]==null||Math.abs(C[k]-v.x)<Math.abs(C[k]-o[k].x))o[k]=v});
      /* si la foto quedó chueca y dos números cayeron en la misma columna, manda el orden */
      if(V.length===nCol&&Object.keys(o).length<nCol){const O=K.slice().sort((a,b)=>C[a]-C[b]);O.forEach((k,i)=>o[k]=V[i])}return Object.fromEntries(Object.entries(o).map(([k,v])=>[k,v.v]))}
    if(nCol===1)return {[K[0]]:V[0].v,otro:V[1]&&V[1].v};return {x:V[0].v,otro:V[1]&&V[1].v}};
  const R={};F.forEach((f,i)=>{const esE=/energ|calor[ií]a|calories|kcal/.test(f.n)&&!/porciones/.test(f.n);
    if(esE&&!R.kcal){if(/(por|per) (envase|paquete|container)/.test(f.n)&&!C.env)return;if(/calories from|calorias de/.test(f.n))return;let V=[];for(const g of [f,F[i+1],F[i+2]]){if(!g||g!==f&&ET_K.some(x=>x[1].test(g.n)))break;const A=etVals(g);V=A.filter(v=>v.u==='kcal'||v.u==='cal');
        if(!V.length){const J=A.filter(v=>v.u==='kj');if(J.length&&!/kcal/.test((F[F.indexOf(g)+1]||{n:''}).n))V=J.map(v=>({...v,v:v.v/4.184}));else if(!J.length)V=A.filter(v=>!v.u&&v.v<=900&&!/^\s*100/.test(g.t.slice(v.i)))}if(V.length)break}
      if(V.length)R.kcal=reparte(V);return}
    for(const [k,si,no] of ET_K){if(R[k]||!si.test(f.n)||no&&no.test(f.n))continue;let V=[];
      for(const g of [f,F[i+1]]){if(!g||g!==f&&(ET_K.some(x=>x[1].test(g.n))||/sodio|satur|trans|energ/.test(g.n)))break;let A=etVals(g).filter(v=>v.i>=(g===f?Math.max(0,f.n.search(si)):0));if(nueve)A=et9(A);V=A.filter(v=>v.u==='g');if(!V.length)V=A.filter(v=>!v.u&&v.v<=100);if(V.length)break}
      if(V.length)R[k]=reparte(V);break}});
  const toma=k=>{const o={};for(const n of ['kcal','p','c','g','az','fib'])o[n]=R[n]?(R[n][k]??null):null;return o},hay=o=>['kcal','p','c','g'].filter(k=>o[k]!=null).length;
  const esc1=(o,f)=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,v==null?null:v*f]));
  let cien=toma('cien'),por=toma('por');const x=toma('x'),otro=toma('otro');
  /* sin encabezado legible: dos columnas se reconocen porque una es la porción de la otra */
  if(!hay(cien)&&!hay(por)){if(hay(x)>=2&&hay(otro)>=2&&pg){const r=['kcal','c','g','p'].filter(k=>x[k]>1&&otro[k]>0).map(k=>otro[k]/x[k]),q=r.length?r.sort((a,b)=>a-b)[r.length>>1]:0,f=pg/100;if(q&&Math.abs(q-f)<f*.2){cien=x;por=otro}else if(q&&Math.abs(q-1/f)<.2/f){cien=otro;por=x}}
    if(!hay(cien)&&!hay(por)){const t=F.map(f=>f.n).join(' ');if(/(por|per|cada) 1[o0]{2} ?(g|ml)/.test(t)||pg===100)cien=x;else por=x}}
  const bP=pg?{...esc1(por,100/pg)}:por,okC=hay(cien)?etCuadra(cien):null,okP=hay(por)&&pg?etCuadra(bP):null;
  /* se queda con la columna más completa; si empatan, la que cuadre */
  const usaP=hay(por)>hay(cien)||hay(por)===hay(cien)&&okP===true&&okC!==true,base=usaP?'porcion':'100',v=usaP?por:cien;
  /* lo que falte en una columna se completa con la otra */
  if(pg){const o=usaP?esc1(cien,pg/100):bP;for(const k of ['kcal','p','c','g'])if(v[k]==null&&o[k]!=null)v[k]=o[k]}
  if(v.az!=null&&v.c!=null&&v.az>v.c+.6)v.az=null;/* azúcares mayores que los carbos: se leyó mal */
  const en100=usaP?(pg?esc1(v,100/pg):null):v,falta=['kcal','p','c','g'].filter(k=>v[k]==null);
  const r={...v,base,pg,falta,ok:en100?etCuadra(en100):falta.length?null:etCuadra({...v,kcal:Math.min(v.kcal,905)})};
  /* ¿se perdió un punto decimal («3.1» leído «31»)? Solo si una única corrección hace que las calorías cuadren justo; y siempre se avisa */
  if(r.ok===false){const D=['p','c','g'].filter(k=>v[k]>=10&&Number.isInteger(v[k])),S=[];for(let b=1;b<1<<D.length;b++){const q={...v};D.forEach((k,i)=>{if(b>>i&1)q[k]=v[k]/10});const s=4*q.p+4*q.c+9*q.g;if(Math.abs(s-v.kcal)<=Math.max(4,v.kcal*.07))S.push([q,D.filter((k,i)=>b>>i&1)])}
    if(S.length===1){for(const k of ['p','c','g'])r[k]=S[0][0][k];if(r.az!=null&&r.az>r.c+.6)r.az=null;r.punto=S[0][1]}}
  return r}
const leerEtiquetaDe=res=>{let F=etFilas(etPalabras(res));if(!F.length)F=etDeTexto(res.text);return {...etLee(F),texto:F.map(f=>f.t).join('\n')}};

/* la IA solo ayuda si la lectura del celular quedó incompleta; se aceptan solo números que sí aparecen en la etiqueta */
async function etConIA(texto){const o=await interpretarIA(texto);if(!o||![o.kcal,o.p,o.c,o.g].every(x=>isFinite(x)&&x>=0))return null;const N=etDeTexto(texto).flatMap(f=>etVals(f).flatMap(v=>v.u==='kj'?[v.v,v.v/4.184]:[v.v])),pg=+o.pg||0,
    en=v=>v===0||N.some(n=>Math.abs(n-v)<=Math.max(.11,v*.01)),par=v=>en(v)||pg&&N.some(n=>Math.abs(n*100/pg-v)<=Math.max(.3,v*.03));
  if(![o.kcal,o.p,o.c,o.g].every(par))return null;const r={kcal:o.kcal,p:o.p,c:o.c,g:o.g,az:o.az!=null&&isFinite(o.az)&&par(o.az)?o.az:null,base:'100',pg:pg&&en(pg)?pg:null,falta:[],n:o.n};r.ok=etCuadra(r);return r.ok?r:null}

// ---- pantalla ----
function leerEtiqueta(n=''){A.manual={n,marca:'',kcal:'',p:'',c:'',g:'',az:'',pg:''};pintarAli();leerTabla()}
function leerTabla(){if(!_nat()){aviso('Leer la tabla solo funciona en la app instalada');return}const m=A.manual;elegirFoto(true,i=>{const f=i.files[0];if(f&&A.manual===m)procesarTabla(f,m)})}
async function procesarTabla(file,m){const pinta=()=>{if(A.manual===m&&agregando())pintarAli()};m.ocr={st:'va'};pinta();
  try{const C=window.Capacitor,Ocr=(C.Plugins&&C.Plugins.CapacitorPluginMlKitTextRecognition)||C.registerPlugin('CapacitorPluginMlKitTextRecognition'),b64=await aBase64(file,2200,.92);
    const res=await Ocr.detectText({base64Image:b64.slice(b64.indexOf(',')+1),rotation:0});let r=leerEtiquetaDe(res);
    if(r.texto.replace(/\s/g,'').length<15)throw new Error('corta');
    if((r.falta.length||r.ok===false&&!r.punto)&&navigator.onLine){try{const x=await Promise.race([etConIA(r.texto),new Promise((_,rj)=>setTimeout(()=>rj(Error('tiempo')),9000))]);if(x)r={...x,texto:r.texto}}catch(e){}}
    if(r.falta.length>=3)throw new Error('nada');
    const r1=v=>v==null?'':Math.round(v*10)/10;Object.assign(m,{base:r.base,kcal:r.kcal==null?'':Math.round(r.kcal),p:r1(r.p),c:r1(r.c),g:r1(r.g),az:r1(r.az)});if(r.pg)m.pg=r1(r.pg);if(r.n&&!m.n)m.n=String(r.n).slice(0,60);
    m.fib=r.fib||0;const fal=[...r.falta,...(r.base==='porcion'&&!r.pg?['pg']:[])];m.ocr={st:fal.length?'falta':r.ok?'ok':r.punto?'punto':'duda',falta:fal,punto:r.punto};hap(r.ok?'ok':'tick')}
  catch(e){m.ocr={st:'mal'}}
  pinta();const s=$('#modal .sheet');if(s&&A.manual===m)s.scrollTop=0}
const ET_N={kcal:'las calorías',p:'la proteína',c:'los carbohidratos',g:'la grasa',pg:'cuántos gramos tiene la porción'};
function avisoEtiqueta(m){const o=m.ocr;if(!o)return '';const T={va:['','Leyendo la etiqueta…',''],ok:['ok','Leída, y las calorías cuadran','Compárala con tu etiqueta antes de guardar.'],duda:['ojo','Revisa los números','Las calorías no cuadran con la proteína, los carbos y la grasa. Compáralos con tu etiqueta.'],
    punto:['ojo','Revisa '+conY((o.punto||[]).map(k=>ET_N[k])),'No se vio el punto decimal y lo puse donde cuadran las calorías. Compáralo con tu etiqueta.'],
    falta:['ojo','Faltó leer '+conY((o.falta||[]).map(k=>ET_N[k])),'Escríbelo tú o toma otra foto.'],mal:['ojo','No pude leer la tabla','Acércate, pon la etiqueta derecha y con buena luz. También puedes escribir los datos.']}[o.st];
  return `<div class="etAv ${T[0]}" role="status">${o.st==='va'?'<span class="esGira"></span>':''}<div><b>${T[1]}</b>${T[2]?`<div>${T[2]}</div>`:''}</div></div>`}
/* los números se enseñan como vienen en la etiqueta: por 100 g o por porción */
function manBase(b){const m=A.manual,pg=+m.pg||0;if((m.base||'100')===b)return;if(pg>0){const f=b==='porcion'?pg/100:100/pg;for(const k of ['kcal','p','c','g','az'])if(m[k]!==''&&m[k]!=null&&isFinite(+m[k]))m[k]=Math.round(+m[k]*f*(k==='kcal'?1:10))/(k==='kcal'?1:10)}m.base=b;hap('tick');pintarAli()}
/* a 100 g, que es como se guarda */
function man100(m){const pg=+m.pg||0,f=m.base==='porcion'&&pg>0?100/pg:1,r=v=>Math.round(v*f*10)/10;return {kcal:Math.round(+m.kcal*f),p:r(+m.p||0),c:r(+m.c||0),g:r(+m.g||0),az:m.az===''||m.az==null?null:r(+m.az)}}
