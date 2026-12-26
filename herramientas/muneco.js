/* Muñeco articulado de Repzo: un solo personaje para todos los ejercicios.
   Cada ejercicio es una postura (dónde van cadera, hombro, manos y pies) más su equipo.
   Codos y rodillas se calculan con medidas fijas. Lienzo de 128×128, piso en y=116.
   Colores: --piel --playera --short --tenis --equipo --maq --halo */
(function(G){
const M={brazo:17,ante:16.5,muslo:25,pierna:24,torso:32,cab:8.6},n=v=>Math.round(v*10)/10,P=(x,y)=>n(x)+' '+n(y),dist=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]),mez=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const avisos=[];
// articulación intermedia: s=1 o -1 dice hacia qué lado dobla
function dobla(a,b,l1,l2,s,q){let d=dist(a,b);if(d>l1+l2+.6)avisos.push(q+' no alcanza: '+n(d)+' de '+(l1+l2));d=Math.min(d,l1+l2-.01);const u=Math.atan2(b[1]-a[1],b[0]-a[0]),c=Math.acos(Math.max(-1,Math.min(1,(l1*l1+d*d-l2*l2)/(2*l1*d))));return [a[0]+l1*Math.cos(u+s*c),a[1]+l1*Math.sin(u+s*c)]}
const V=c=>`var(--${c})`,H=`stroke="var(--halo)" stroke-width="3" paint-order="stroke" stroke-linejoin="round"`;
// cápsula que se adelgaza de r1 a r2
function caps(a,b,r1,r2,c,h=1){const u=Math.atan2(b[1]-a[1],b[0]-a[0])+Math.PI/2,x=Math.cos(u),y=Math.sin(u);return `<path d="M${P(a[0]+x*r1,a[1]+y*r1)}A${r1} ${r1} 0 0 1 ${P(a[0]-x*r1,a[1]-y*r1)}L${P(b[0]-x*r2,b[1]-y*r2)}A${r2} ${r2} 0 0 1 ${P(b[0]+x*r2,b[1]+y*r2)}Z" fill="${V(c)}" ${h?H:''}/>`}
const cir=(c,r,f,h=1)=>`<circle cx="${n(c[0])}" cy="${n(c[1])}" r="${r}" fill="${V(f)}" ${h?H:''}/>`;
const lin=(a,b,w,f,h=0)=>(h?`<path d="M${P(...a)}L${P(...b)}" stroke="var(--halo)" stroke-width="${w+3}" stroke-linecap="round"/>`:'')+`<path d="M${P(...a)}L${P(...b)}" stroke="${V(f)}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
// extremidades: primero la piel, encima la ropa
function brazo(h,c,m){return caps(h,c,5,4.1,'piel')+caps(c,m,4.1,3.2,'piel')+cir(c,4,'piel',0)+cir(m,3.9,'piel',0)+caps(h,mez(h,c,.55),5.9,5.7,'playera',0)}
function pie(t,ang=0,lado=1){return `<path transform="translate(${P(...t)}) rotate(${ang}) scale(1 ${lado})" d="M-4.6-2.5L3-3Q5 0 9.5 1.2Q12 2 12 4.6Q12 6 10.5 6L-3.8 6Q-5.6 6-5.4 3.5Z" fill="${V('tenis')}" ${H}/>`}
const pieF=t=>`<path transform="translate(${P(...t)})" d="M-4-3H4L5.6 4Q5.8 6.4 3.6 6.4H-3.6Q-5.8 6.4-5.6 4Z" fill="${V('tenis')}" ${H}/>`;
function pierna(c,r,t,ft){return caps(c,r,7,5.3,'piel')+caps(r,t,5.3,3.7,'piel')+cir(r,5.2,'piel',0)+ft+caps(c,mez(c,r,.62),7.8,7.2,'short',0)}
/* Vista de lado. o={cad,hom,cab?,mano,mano2?,pie,pie2?,codo,rod,ap,ap2,lp} ; atras y frente = equipo */
function lado(o){const A=(m,s)=>brazo(o.hom,dobla(o.hom,m,M.brazo,M.ante,s,'brazo'),m),L=(t,s,a,l)=>pierna(o.cad,dobla(o.cad,t,M.muslo,M.pierna,s,'pierna'),t,pie(t,a,l));
  if(Math.abs(dist(o.cad,o.hom)-M.torso)>1.5)avisos.push('torso mide '+n(dist(o.cad,o.hom)));
  const u=Math.atan2(o.hom[1]-o.cad[1],o.hom[0]-o.cad[0]),cab=o.cab||[o.hom[0]+Math.cos(u)*17.5,o.hom[1]+Math.sin(u)*17.5];
  return (o.atras||'')+(o.mano2?`<g class="lejos">${A(o.mano2,o.codo2||o.codo)}</g>`:'')+(o.pie2?`<g class="lejos">${L(o.pie2,o.rod2||o.rod,o.ap2||0,o.lp2||1)}</g>`:'')+(o.medio||'')+cir(cab,M.cab,'piel')+caps(o.hom,o.cad,7.6,7.2,'playera')+L(o.pie,o.rod,o.ap||0,o.lp||1)+(o.frente||'')+A(o.mano,o.codo)+(o.encima||'')}
/* Vista de frente: cada lado trae [hombro,codo,mano] y [cadera,rodilla,pie] porque hay partes que vienen hacia ti */
function frente(o){const [a,b]=o.brazos,[c,d]=o.piernas,s1=a[0],s2=b[0],c1=c[0],c2=d[0];
  const t=`<path d="M${P(s1[0]-1,s1[1]-5)}Q${P(o.cab[0],s1[1]-9)} ${P(s2[0]+1,s2[1]-5)}Q${P(s2[0]+5,s2[1]-2)} ${P(s2[0]+3.5,s2[1]+7)}L${P(c2[0]+5.5,c2[1]+1)}L${P(c1[0]-5.5,c1[1]+1)}L${P(s1[0]-3.5,s1[1]+7)}Q${P(s1[0]-5,s1[1]-2)} ${P(s1[0]+1-2,s1[1]-5)}Z" fill="${V('playera')}" ${H}/>`;
  return (o.atras||'')+pierna(...c,pieF(c[2]))+pierna(...d,pieF(d[2]))+`<path d="M${P(c1[0]-6.5,c1[1]-2)}H${n(c2[0]+6.5)}L${P(c2[0]+6.5,c2[1]+4)}L${P((c1[0]+c2[0])/2,c1[1]+9)}L${P(c1[0]-6.5,c1[1]+4)}Z" fill="${V('short')}"/>`+(o.medio||'')+t+cir(o.cab,M.cab,'piel')+(o.frente||'')+brazo(...a)+brazo(...b)+(o.encima||'')}
// ---- equipo
const E={
 disco:(c,r=14)=>cir(c,r,'equipo')+`<circle cx="${c[0]}" cy="${c[1]}" r="${n(r*.62)}" fill="none" stroke="var(--halo)" stroke-width="1.6" opacity=".55"/>`+cir(c,2.6,'maq',0),
 manc:(c,a=0,m=0)=>`<g transform="translate(${P(...c)}) rotate(${a})"><path d="M-7 0H7" stroke="var(--maq)" stroke-width="3.2"/>${[-1,1].map(s=>`<rect x="${s<0?-10.5:6}" y="-6" width="4.5" height="12" rx="1.8" fill="var(--equipo)" ${H}/><rect x="${s<0?-13.6:10.6}" y="-4" width="3" height="8" rx="1.4" fill="var(--equipo)"/>`).join('')}</g>${m?cir(c,3.9,'piel'):''}`,
 tubo:(a,b,w=4)=>lin(a,b,w,'maq'),pad:(a,b,w=6)=>lin(a,b,w,'equipo',1),cable:(a,b)=>lin(a,b,1.6,'maq'),
 banco:(x1,x2,y)=>lin([x1+8,y+4],[x1+8,114],4,'maq')+lin([x2-8,y+4],[x2-8,114],4,'maq')+lin([x1+3,114],[x1+13,114],4,'maq')+lin([x2-13,114],[x2-3,114],4,'maq')+lin([x1,y+2],[x2,y+2],6,'maq'),
 piso:(a=8,b=120)=>lin([a,118],[b,118],2.4,'maq'),polea:c=>cir(c,4.5,'maq')+cir(c,1.6,'halo',0),
 flecha:(d,x,y,a)=>`<path d="${d}" stroke="var(--flecha)" stroke-width="2.6" fill="none" stroke-linecap="round"/><path transform="translate(${x} ${y}) rotate(${a})" d="M-4.5-4.5L0 0L-4.5 4.5" stroke="var(--flecha)" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`};
const POSES={
 'Sentadilla trasera alta':()=>lado({cad:[46,84],hom:[63,57],cab:[70,41],mano:[55,53],codo:-1,pie:[63,109],rod:-1,atras:E.piso(20,102),medio:E.disco([52,49],15)}),
 'Peso muerto a una pierna':()=>lado({cad:[58,62],hom:[89.5,57],cab:[106,52],mano:[88,88],codo:1,pie:[62,109],rod:-1,pie2:[10,57],rod2:1,ap2:92,atras:E.piso(),frente:E.manc([88,89])}),
 'Press de banca plano con barra':()=>lado({cad:[65,79],hom:[33,79],cab:[15.5,78],mano:[38,49],codo:1,pie:[93,109],rod:-1,atras:E.piso()+E.banco(8,74,87),frente:E.disco([38,48],15)}),
 'Curl alterno':()=>frente({cab:[64,16.5],brazos:[[[53,36],[46,51],[41,66]],[[75,36],[83,51],[92,39]]],piernas:[[[58.5,64],[56.5,87],[54.5,109]],[[69.5,64],[71.5,87],[73.5,109]]],atras:E.piso(30,98),encima:E.manc([41,68],0,1)+E.manc([93,38],0,1)}),
 'Jalón al pecho agarre ancho':()=>frente({cab:[64,43.5],brazos:[[[53,61],[38,53],[31,29]],[[75,61],[90,53],[97,29]]],piernas:[[[58,87],[48,95],[48,109]],[[70,87],[80,95],[80,109]]],atras:E.piso(24,104)+E.tubo([64,8],[64,114],7)+E.cable([64,8],[64,27])+E.polea([64,10])+E.pad([52,99],[76,99],6),frente:lin([21,32],[29,28],3.6,'maq',1)+lin([29,28],[99,28],3.6,'maq',1)+lin([99,28],[107,32],3.6,'maq',1)+E.pad([40,86],[88,86],6)}),
 'Prensa inclinada':()=>lado({cad:[48,90],hom:[26,67],cab:[14.5,54],mano:[52,87],codo:-1,pie:[82,59],rod:-1,ap:-135,lp:-1,atras:E.piso()+E.tubo([58,114],[108,64],5)+E.tubo([108,64],[108,114],4)+E.tubo([24,90],[24,114],4)+E.tubo([46,103],[46,114],4)+E.pad([13,69],[39,97],6)+E.pad([40,100],[58,100],6)+E.disco([103,51],15)+E.tubo([77,42],[103,68],5)}),
 'Lagartijas (flexiones de pecho)':()=>lado({cad:[61,89],hom:[92,81],cab:[108.5,76],mano:[93,113],codo:1,pie:[13.5,102],rod:-1,ap:62,atras:E.piso()}),
 'Dorsiflexión con disco o mancuerna':()=>lado({cad:[34,80],hom:[29,48.5],cab:[31,31],mano:[18,79],codo:1,pie:[82.5,80],rod:-1,ap:-72,atras:E.piso(10,112)+E.banco(8,76,87),encima:E.disco([98,71],11)+E.flecha('M112 88Q119 72 111 57',110.5,56,-112)})};
/* acercamiento de los que ocupan poco lugar */
const ZOOM={'Sentadilla trasera alta':[8,20,104,104],'Dorsiflexión con disco o mancuerna':[2,10,118,118],'Lagartijas (flexiones de pecho)':[0,26,128,128],'Peso muerto a una pierna':[0,15,128,128],'Press de banca plano con barra':[0,10,128,128],'Prensa inclinada':[0,11,128,128]};
const svg=(k,sz)=>`<svg viewBox="${(ZOOM[k]||[0,0,128,128]).join(' ')}" width="${sz||'100%'}" height="${sz||'100%'}" fill="none" style="display:block">${POSES[k]()}</svg>`;
G.MUNECO={svg,POSES,avisos};if(typeof module!=='undefined')module.exports=G.MUNECO})(typeof window!=='undefined'?window:globalThis);
