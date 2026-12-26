/* Muñeco articulado de Repzo: un solo personaje para todos los ejercicios.
   Cada ejercicio es una postura (cadera, hombro, manos y pies) más su equipo.
   Codos y rodillas se calculan con medidas fijas. Lienzo de 128×128, piso en y=117.
   El personaje es el de siempre: cabeza redonda, playera sin mangas, short, brazos y piernas de una pieza.
   Colores: --piel --playera --short --equipo --maq --pad --halo (línea que separa las partes) */
(function(G){
const M={brazo:17,ante:16,muslo:25,pierna:23.5,torso:31},n=v=>Math.round(v*10)/10,P=(x,y)=>n(x)+' '+n(y),dist=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]),mez=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],V=c=>`var(--${c})`;
const avisos=[],H=`stroke="var(--halo)" stroke-width="2.6" paint-order="stroke" stroke-linejoin="round"`;
function dobla(a,b,l1,l2,s,q){let d=dist(a,b);if(d>l1+l2+.5)avisos.push(q+' no alcanza: '+n(d)+' de '+(l1+l2));d=Math.min(d,l1+l2-.01);const u=Math.atan2(b[1]-a[1],b[0]-a[0]),c=Math.acos(Math.max(-1,Math.min(1,(l1*l1+d*d-l2*l2)/(2*l1*d))));return [a[0]+l1*Math.cos(u+s*c),a[1]+l1*Math.sin(u+s*c)]}
// valor de un perfil [[posición,valor],...] 
function perfil(L,u){if(u<=L[0][0])return L[0][1];for(let i=1;i<L.length;i++)if(u<=L[i][0]){let t=(u-L[i-1][0])/(L[i][0]-L[i-1][0]);return L[i-1][1]+(L[i][1]-L[i-1][1])*t}return L[L.length-1][1]}
// centro del hueso doble a-j-b con la esquina redondeada; u va de 0 a 2
function centro(a,j,b,u){const e=.16;if(u<1-e)return mez(a,j,u);if(u>1+e)return mez(j,b,u-1);const p=mez(a,j,1-e),q=mez(j,b,e),t=(u-1+e)/(2*e);return mez(mez(p,j,t),mez(j,q,t),t)}
/* carne: contorno con grosor variable. r=perfil de grosor, k=perfil de abultado hacia un lado, r0/r1=puntas redondas */
function carne(a,j,b,o){const N=Math.max(6,Math.round((o.a-o.de)*30)),A=[],B=[];let pa,pb,ra,rb,ta,tb;for(let i=0;i<=N;i++){const u=o.de+(o.a-o.de)*i/N,c=centro(a,j,b,u),c0=centro(a,j,b,Math.max(0,u-.02)),c1=centro(a,j,b,Math.min(2,u+.02)),an=Math.atan2(c1[1]-c0[1],c1[0]-c0[0]),x=-Math.sin(an),y=Math.cos(an),r=perfil(o.r,u)+(o.mas||0),k=o.k?perfil(o.k,u)*(o.s||1):0;
   A.push(P(c[0]+x*(r+k),c[1]+y*(r+k)));B.unshift(P(c[0]-x*(r-k),c[1]-y*(r-k)));if(!i)ra=r;rb=r}
  return `<path d="M${A.join('L')}${o.r1?`A${n(rb)} ${n(rb)} 0 0 0 `:'L'}${B.join('L')}${o.r0?`A${n(ra)} ${n(ra)} 0 0 0 ${A[0]}`:''}Z" fill="${V(o.f)}" ${o.h?H:''}/>`}
const RB=[[0,4.5],[1,3.7],[2,3.1]],RP=[[0,7.8],[.3,7.4],[1,5.1],[1.35,4.8],[2,3.4]],KP=[[0,0],[1,0],[1.32,.8],[1.75,0],[2,0]],RPF=[[0,6.6],[.6,6],[1,5.2],[2,4.2]];
const cir=(c,r,f,h=1)=>`<circle cx="${n(c[0])}" cy="${n(c[1])}" r="${r}" fill="${V(f)}" ${h?H:''}/>`;
const lin=(a,b,w,f,h=0)=>(h?`<path d="M${P(...a)}L${P(...b)}" stroke="var(--halo)" stroke-width="${w+2.6}" stroke-linecap="round"/>`:'')+`<path d="M${P(...a)}L${P(...b)}" stroke="${V(f)}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
// una parte del cuerpo hecha de varias piezas: primero la línea de separación de todas y luego el relleno, para que no se vean uniones
const parte=(...F)=>F.map(f=>f(1)).join('')+F.map(f=>f(0)).join('');
/* mano: null = cerrada (el brazo termina redondeado); [ángulo] = abierta y apoyada hacia ese lado */
function brazo(h,c,m,mano){return parte(k=>carne(h,c,m,{r:RB,de:0,a:2,f:'piel',h:k,r0:1,r1:1}),...(mano==null?[]:[k=>`<path transform="translate(${P(...m)}) rotate(${mano})" d="M-3.2-1C-3.2 2.6-2 3.6 0 3.6H8.6C11 3.6 11 .6 8.8 .2L3-2.4Z" fill="var(--piel)" ${k?H:''}/>`]))}
const pie=(t,ang=0,lado=1)=>k=>`<path transform="translate(${P(...t)}) rotate(${ang}) scale(1 ${lado})" d="M-3.5-2L3.4-2.4C4 .4 6.6 1.4 9.6 2.4C12.6 3.4 12.2 6.6 9.4 6.6H-1C-4 6.6-4.4 3.6-3.5-2Z" fill="var(--piel)" ${k?H:''}/>`;
function pierna(c,r,t,ft,s=1){const f=!ft,o={r:f?RPF:RP,k:f?[[0,0]]:KP,s};return parte(k=>carne(c,r,t,{...o,de:.5,a:2,f:'piel',h:k,r1:1}),...(ft?[ft]:[]))+carne(c,r,t,{...o,de:0,a:.68,f:'short',mas:.7,r0:1,h:1})}
const cabeza=c=>cir(c,8.8,'piel');
/* Vista de lado. o={cad,hom,cab,ca,mano,mano2,pie,pie2,codo,rod,ap,ap2}; curva=arco de la espalda */
function lado(o){const D=(s)=>s>0?1:-1,A=(m,s,a)=>brazo(o.hom,dobla(o.hom,m,M.brazo,M.ante,s,'brazo'),m,a),L=(t,s,a,l)=>pierna(o.cad,dobla(o.cad,t,M.muslo,M.pierna,s,'pierna'),t,pie(t,a,l),-D(s));
  if(Math.abs(dist(o.cad,o.hom)-M.torso)>1.5)avisos.push('torso mide '+n(dist(o.cad,o.hom)));
  const u=Math.atan2(o.cad[1]-o.hom[1],o.cad[0]-o.hom[0]),c=o.curva||0,md=mez(o.hom,o.cad,.5),j=[md[0]-Math.sin(u)*c,md[1]+Math.cos(u)*c],cab=o.cab||[o.hom[0]-Math.cos(u)*17.5,o.hom[1]-Math.sin(u)*17.5],
   T=carne(o.hom,j,o.cad,{r:[[0,6.4],[.5,8.2],[1.3,7],[2,7.8]],de:0,a:o.dob||1.7,f:'playera',r0:1,h:1});
  return (o.atras||'')+(o.mano2?A(o.mano2,o.codo2||o.codo,o.palma):'')+(o.pie2?L(o.pie2,o.rod2||o.rod,o.ap2??o.ap??0,o.lp2||o.lp||1):'')+(o.medio||'')+L(o.pie,o.rod,o.ap||0,o.lp||1)+T+cabeza(cab)+(o.frente||'')+A(o.mano,o.codo,o.palma)+(o.encima||'')}
/* Vista de frente o de espalda: cada lado trae [hombro,codo,mano] y [cadera,rodilla,pie] */
function frente(o){const [a,b]=o.brazos,[c,d]=o.piernas,x=o.cab[0],y=a[0][1],yc=c[0][1],w=x-a[0][0]-1.5,ci=9.4;
  // playera sin mangas: tirantes, sisa curva y cuello en U
  const m=s=>`C${P(x+s*(w-2.4),y+2)} ${P(x+s*(w-1.4),y+5)} ${P(x+s*(w+.6),y+8.5)}C${P(x+s*(w+.4),y+16)} ${P(x+s*ci,yc-14)} ${P(x+s*(ci+1),yc-3)}`,m2=s=>`C${P(x+s*ci,yc-14)} ${P(x+s*(w+.4),y+16)} ${P(x+s*(w+.6),y+8.5)}C${P(x+s*(w-1.4),y+5)} ${P(x+s*(w-2.4),y+2)} ${P(x+s*(w-2),y-5)}`;
  const t=`<path d="M${P(x+w-2,y-5)}${m(1)}H${n(x-ci-1)}${m2(-1)}H${n(x-5)}${o.espalda?`Q${P(x,y-3.4)} ${P(x+5,y-5)}`:`C${P(x-4.4,y+.6)} ${P(x+4.4,y+.6)} ${P(x+5,y-5)}`}Z" fill="${V('playera')}" ${H}/>`,cu=o.espalda?'':`<path d="M${P(x-4.2,y-5.4)}H${n(x+4.2)}C${P(x+3.6,y-1)} ${P(x-3.6,y-1)} ${P(x-4.2,y-5.4)}Z" fill="var(--piel)"/>`;
  return (o.atras||'')+pierna(...c)+pierna(...d)+`<path d="M${P(x-ci-1.4,yc-3)}H${n(x+ci+1.4)}L${P(x+ci+1.8,yc+3)}L${P(x,yc+8)}L${P(x-ci-1.8,yc+3)}Z" fill="${V('short')}"/>`+(o.asiento||'')+brazo(...a)+brazo(...b)+t+cu+cabeza(o.cab)+(o.encima||'')}
// ---- equipo
const E={
 disco:(c,r=14)=>cir(c,r,'equipo')+`<circle cx="${c[0]}" cy="${c[1]}" r="${n(r*.68)}" fill="none" stroke="#000" stroke-width="1.5" opacity=".28"/>`+cir(c,r*.27,'maq',0)+cir(c,1.4,'halo',0),
 manc:(c,a=0,m=0)=>`<g transform="translate(${P(...c)}) rotate(${a})"><path d="M-7 0H7" stroke="var(--maq)" stroke-width="3"/>${[-1,1].map(s=>`<rect x="${s<0?-10:5.6}" y="-6" width="4.4" height="12" rx="1.5" fill="var(--equipo)" ${H}/><rect x="${s<0?-13:10}" y="-4.2" width="3" height="8.4" rx="1.2" fill="var(--equipo)"/>`).join('')}</g>${m?`<path d="M${P(c[0],c[1]-1.6)}L${P(c[0],c[1]+1.2)}" stroke="var(--halo)" stroke-width="9.4" stroke-linecap="round"/><path d="M${P(c[0],c[1]-1.6)}L${P(c[0],c[1]+1.2)}" stroke="var(--piel)" stroke-width="6.8" stroke-linecap="round"/>`:''}`,
 tubo:(a,b,w=3.6)=>lin(a,b,w,'maq'),pad:(a,b,w=6)=>lin(a,b,w,'pad',1),cable:(a,b)=>lin(a,b,1.4,'maq'),
 banco:(x1,x2,y)=>lin([x1+9,y+4],[x1+9,115],3.6,'maq')+lin([x2-9,y+4],[x2-9,115],3.6,'maq')+lin([x1+4,115],[x1+14,115],3.6,'maq')+lin([x2-14,115],[x2-4,115],3.6,'maq')+lin([x1,y+2.5],[x2,y+2.5],6,'pad'),
 pesas:(x,y,k=6,w=16)=>Array.from({length:k},(_,i)=>`<rect x="${x}" y="${n(y+i*4.6)}" width="${w}" height="3.7" rx="1" fill="${V(i<Math.ceil(k/2)?'equipo':'maq')}"/>`).join(''),
 polea:c=>cir(c,4,'maq')+cir(c,1.5,'halo',0)};
const POSES={
 'Sentadilla trasera alta':()=>lado({cad:[43,86],hom:[59,59.5],cab:[68.5,43.5],dob:1.5,mano:[52,54.5],codo:-1,pie:[62,109],rod:-1,pie2:[67,108],medio:E.disco([51,52.5],15)}),
 'Extensión de piernas':()=>lado({cad:[47,79],hom:[40,49],cab:[41,31],mano:[51,79],codo:1,pie:[93,69],rod:-1,ap:-80,atras:E.tubo([26,40],[26,116])+E.tubo([10,40],[26,40])+E.tubo([10,40],[10,116])+E.pesas(10,84,7,16)+E.tubo([26,96],[70,96],4)+E.tubo([68,94],[68,116],4)+E.pad([30,48],[37,86],6.5)+E.pad([40,90.5],[66,90.5],6.5),medio:E.tubo([70,90],[88,80],4)+E.tubo([88,80],[85,64],3.6)+cir([70,90],4.4,'maq'),encima:cir([85,63.5],5.2,'pad')+cir([85,63.5],1.6,'maq',0)}),
 'Press de banca plano con barra':()=>lado({cad:[65,78],hom:[34,78.5],cab:[16.5,78],mano:[37,46.5],codo:1,pie:[91,109],rod:-1,pie2:[96,108],atras:E.banco(8,76,87),frente:E.disco([37,45],15)}),
 'Curl alterno':()=>frente({cab:[64,18],brazos:[[[52.5,37.5],[45,53],[38,67]],[[75.5,37.5],[82,53],[91,40]]],piernas:[[[59,66],[57,88],[55,111]],[[69,66],[71,88],[73,111]]],encima:E.manc([37,68],0,1)+E.manc([92,39],0,1)}),
 'Jalón al pecho agarre ancho':()=>frente({espalda:1,cab:[64,40],brazos:[[[52.5,59],[38,52],[30,29]],[[75.5,59],[90,52],[98,29]]],piernas:[[[57,86],[50,95],[49,112]],[[71,86],[78,95],[79,112]]],atras:E.tubo([64,10],[64,60],5)+E.tubo([64,100],[64,115],5)+E.tubo([55,115],[73,115],3.6)+E.tubo([57,97],[71,97],7)+E.tubo([50,8],[78,8],5)+E.cable([64,8],[64,27])+lin([21,32],[29,27.5],3.4,'maq',1)+lin([29,27.5],[99,27.5],3.4,'maq',1)+lin([99,27.5],[107,32],3.4,'maq',1)}),
 'Prensa inclinada':()=>lado({cad:[46,92],hom:[26,68.5],cab:[16.5,54],mano:[48,91],codo:-1,pie:[81,68],rod:-1,ap:-78,pie2:[82,63],atras:E.tubo([54,115],[116,62],4.4)+E.tubo([112,66],[112,116])+E.tubo([24,88],[24,116])+E.tubo([44,104],[44,116])+E.pad([14,69],[37,97],7)+E.pad([38,102],[54,103],7)+E.tubo([89,74],[106,58],5)+E.disco([106,55],14)+lin([85.5,86],[93.5,48],5,'maq',1)}),
 'Lagartijas (flexiones de pecho)':()=>lado({cad:[61,89],hom:[91,81.5],cab:[107.5,76],mano:[92,111.5],codo:1,palma:0,mano2:[98,110.5],pie:[14,102],rod:-1,ap:66,pie2:[17,101],}),
 'Peso muerto a una pierna':()=>lado({cad:[57,62],hom:[87.5,56.5],cab:[104,51],mano:[87,87],codo:1,pie:[62,109],rod:-1,pie2:[10,57],rod2:1,ap2:96,encima:E.manc([87,88.5],0,1)})};
/* acercamiento de cada postura: x, y, ancho */
const ZOOM={'Sentadilla trasera alta':[10,24,100],'Extensión de piernas':[2,10,116],'Lagartijas (flexiones de pecho)':[1,30,126],'Peso muerto a una pierna':[-2,14,128],'Press de banca plano con barra':[0,10,128],'Prensa inclinada':[0,14,126]};
const svg=(k,sz)=>{const [x,y,w]=ZOOM[k]||[0,0,128];return `<svg viewBox="${x} ${y} ${w} ${w}" width="${sz||'100%'}" height="${sz||'100%'}" fill="none" style="display:block">${POSES[k]()}</svg>`};
G.MUNECO={svg,POSES,avisos};if(typeof module!=='undefined')module.exports=G.MUNECO})(typeof window!=='undefined'?window:globalThis);
