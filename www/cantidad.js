// ===== Cantidades y medidas: el mismo control en la lista, el buscador, el escáner, el diario y las recetas =====
/* iconos propios, en línea */
const UNI_P={pieza:'<path d="M12 7c-1.6-1.5-4-1.6-5.5-.2C4.400 8.700 4.600 12.400 6 15.500c1 2.300 2.500 4.500 4.300 4.500.7 0 1-.3 1.700-.3s1 .3 1.700.3c1.800 0 3.300-2.200 4.300-4.500 1.400-3.100 1.600-6.800-.5-8.700C16 5.400 13.600 5.500 12 7z"/><path d="M12 7c0-2 .9-3.400 2.600-4"/>',
 taza:'<path d="M4 8h12v6.500A4.500 4.500 0 0 1 11.500 19h-3A4.500 4.500 0 0 1 4 14.500z"/><path d="M16 10h1.500a2.500 2.500 0 0 1 0 5H16"/>',
 vaso:'<path d="M6 4h12l-1.500 15a1.500 1.500 0 0 1-1.500 1.400H9A1.500 1.500 0 0 1 7.500 19z"/><path d="M6.600 10h10.800"/>',
 cda:'<ellipse cx="7.600" cy="16.400" rx="4.800" ry="3.400" transform="rotate(-45 7.600 16.400)"/><path d="M11 13 20.500 3.500"/>',
 cdita:'<ellipse cx="8.800" cy="15.200" rx="3.100" ry="2.200" transform="rotate(-45 8.800 15.200)"/><path d="m11 13 6.500-6.500"/>',
 pizca:'<path d="M4 4.500c2.500 0 5 1.300 6.200 3.700L11.500 11"/><path d="M20 4.500c-2.500 0-5 1.300-6.200 3.700L12.500 11"/><path d="M12 15h.01M9.500 18.500h.01M14.500 18.500h.01M12 21h.01"/>',
 plato:'<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4.500"/>',
 g:'<path d="M5 9h14l1.300 9.300A1.500 1.500 0 0 1 18.800 20H5.200a1.500 1.500 0 0 1-1.500-1.700z"/><path d="M4 5h16M12 5v4"/><path d="M9 16a3 3 0 0 1 6 0M12 16l1.200-1.600"/>'};
const uniSvg=(k,s=20)=>`<svg class="uic" viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true">${UNI_P[k]||UNI_P.pieza}</svg>`;
const uniIco=(a,k)=>{if(k!=='por')return k;const p=norm(a.por||'');return /^(\d+ |media )?taza/.test(p)?'taza':/^cucharadita/.test(p)?'cdita':/^cucharada/.test(p)?'cda':/^pizca/.test(p)?'pizca':/vaso|botella|lata|ml\b/.test(p)?'vaso':/porcion|plato|paquete|orden/.test(p)?'plato':'pieza'};
/* gramos que pesa una unidad: por = la medida propia del alimento; taza, cda, cdita, pizca; g */
const undG=(a,k)=>k==='g'?1:k==='por'?a.pg:(medidasDe(a).find(x=>x.k===k)||{g:1}).g;
const undsDe=a=>[{k:'por',g:a.pg},...medidasDe(a),{k:'g',g:1}];
const undNom=(a,k,n)=>k==='g'?'gramos':k==='por'?(n>1?plural(a.por):String(a.por||'porción')):MEDK[k][0]+(n>1?'s':'');
const undMin=k=>k==='g'?1:.25,undTope=(k,v)=>Math.min(k==='g'?3000:50,Math.max(undMin(k),Math.round(v*100)/100));
const undPaso=(a,k)=>k==='g'?10:k==='por'?(/^taza\b/.test(norm(a.por||''))?.25:.5):MEDK[k][1];
const undMas=(a,k,v,d)=>undTope(k,v+d*undPaso(a,k));
/* al cambiar de medida: a gramos se conserva el peso; entre medidas se conserva el número (era 1 cucharadita, no 1 cucharada) */
const undCambia=(a,k0,v,k1)=>k1==='g'?undTope('g',Math.round(v*undG(a,k0))):k0==='g'?undTope(k1,Math.round(v/undG(a,k1)*4)/4):v;
/* texto que se guarda en el diario */
const undTxt=(a,k,v)=>{const gr=v*undG(a,k);return k==='g'?`${Math.round(gr)} g`:k==='por'?`${v} ${a.por} (${gr>=1?Math.round(gr):Math.round(gr*10)/10} g)`:`${v} ${undNom(a,k,v)} (${grFmt(gr)} g)`};
const numCant=v=>+String(v).replace(',','.');

/* − número + ; c = a quién le habla (ver UNI_C) */
function contador(c,i,v,nom,min){return `<div class="cnt"><button aria-label="Menos ${esc(nom)}" ${v<=min?'disabled':''} onclick="UNI_C.${c}.mas(${i},-1)">−</button><input type="number" inputmode="decimal" aria-label="Cantidad de ${esc(nom)}" value="${v}" step="any" onfocus="this.select()" oninput="uniEntra('${c}',${i},this,0)" onchange="uniEntra('${c}',${i},this,1)" onkeydown="if(event.key==='Enter')this.blur()"><button aria-label="Más ${esc(nom)}" onclick="UNI_C.${c}.mas(${i},1)">+</button></div>`}
const pastilla=(c,i,a,k,v)=>`<button class="pasU" aria-haspopup="menu" aria-label="Medida: ${esc(undNom(a,k,v))}. Cambiar" onclick="uniAbre(this,'${c}',${i})">${uniSvg(uniIco(a,k))}<span>${esc(undNom(a,k,v))}</span><svg class="uic ch" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>`;
/* mientras escribes solo cambian los números: los botones no se redibujan, así no se pierde el siguiente toque */
function uniEntra(c,i,el,fin){const C=UNI_C[c],e=C.ver(i);if(!e)return;const v=numCant(el.value);if(v>0)C.pon(i,undTope(e.k,v));else if(!fin)return;else aviso('Escribe una cantidad mayor a 0');if(fin)el.value=C.ver(i).v;
  const t=el.closest('[data-uni]'),s=t&&t.querySelector('.pasU span');if(s&&e.a)s.textContent=undNom(e.a,e.k,C.ver(i).v);const m=el.previousElementSibling;if(m)m.disabled=C.ver(i).v<=undMin(e.k);C.pinta(i)}
/* menú de medidas */
function uniCierra(ya){const m=document.getElementById('uniM');if(!m)return false;m.remove();const b=uniCierra.b;if(b&&b.isConnected&&!ya)b.focus({preventScroll:true});uniCierra.b=null;return true}
function uniAbre(b,c,i){if(uniCierra())return;const e=UNI_C[c].ver(i);if(!e||!e.a)return;const r=b.getBoundingClientRect(),U=undsDe(e.a),m=document.createElement('div');m.id='uniM';m.innerHTML=`<div class="uniF"></div><div class="uniL" role="menu" aria-label="Medir en">${U.map(u=>{const n=undNom(e.a,u.k,1);return `<button role="menuitemradio" aria-checked="${u.k===e.k}" class="${u.k===e.k?'on':''}" data-k="${u.k}">${uniSvg(uniIco(e.a,u.k),24)}<b>${esc(n[0].toUpperCase()+n.slice(1))}</b>${u.k==='g'?'':`<span>${u.ap?'≈ ':''}${grFmt(u.g)} g</span>`}</button>`}).join('')}</div>`;
  document.body.appendChild(m);uniCierra.b=b;const L=m.lastChild,w=Math.min(280,innerWidth-32),h=L.offsetHeight,ab=r.bottom+6+h<innerHeight-12||r.top<h+18;L.style.width=w+'px';L.style.left=Math.max(16,Math.min(innerWidth-w-16,r.left))+'px';L.style.top=(ab?Math.max(12,Math.min(innerHeight-h-12,r.bottom+6)):r.top-h-6)+'px';
  if(!MOV.poco())L.animate([{opacity:0,transform:`translateY(${ab?-6:6}px) scale(.97)`},{opacity:1,transform:'none'}],{duration:150,easing:MOV.sale});hap('tick');
  m.firstChild.onclick=()=>uniCierra();L.onclick=ev=>{const t=ev.target.closest('button');if(!t)return;const k=t.dataset.k;uniCierra(true);if(k!==e.k)UNI_C[c].uni(i,k)};
  m.onkeydown=ev=>{const B=[...L.children],x=B.indexOf(document.activeElement);if(ev.key==='Escape'){ev.stopPropagation();uniCierra()}else if(ev.key==='ArrowDown'||ev.key==='ArrowUp'){ev.preventDefault();B[(x+(ev.key==='ArrowDown'?1:-1)+B.length)%B.length].focus()}};const on=L.querySelector('.on');if(on)on.focus({preventScroll:true})}

/* quién usa el control: ver = alimento, medida y cantidad; pon = cantidad; uni = medida; mas = − y +; pinta = números al escribir */
const UNI_C={
 lin:{ver:i=>{const l=A.lin[i];return l&&l.a?{a:l.a,k:l.modo,v:l.cant}:null},pon(i,v){Object.assign(A.lin[i],{cant:v,dud:false})},pinta:i=>linLigero(i),
  uni(i,k){const l=A.lin[i];l.cant=undCambia(l.a,l.modo,l.cant,k);l.modo=k;l.dud=false;hap('tick');linRefresca(i)},mas(i,d){const l=A.lin[i];if(!l||!l.a)return;l.cant=undMas(l.a,l.modo,l.cant,d);l.dud=false;hap('tick');linRefresca(i)}},
 sel:{ver:()=>A.sel?{a:A.sel,k:A.modo,v:A.cant}:null,pon(i,v){A.cant=v},pinta(){const e=document.getElementById('selN');if(e)e.innerHTML=selNums(A.sel)},
  uni(i,k){A.cant=undCambia(A.sel,A.modo,A.cant,k);A.modo=k;hap('tick');pintarAli()},mas(i,d){A.cant=undMas(A.sel,A.modo,A.cant,d);hap('tick');pintarAli()}},
 rec:{ver:()=>A.recSel?{a:null,k:'por',v:A.cant}:null,pon(i,v){A.cant=v},pinta(){trasToque(()=>{if(A.recSel&&agregando())pintarAli()})},mas(i,d){A.cant=undTope('por',A.cant+d*.5);hap('tick');pintarAli()}},
 esc:{ver:()=>ESC.a?{a:ESC.a,k:ESC.modo,v:ESC.cant}:null,pon(i,v){ESC.cant=v},pinta(){const e=document.getElementById('escN');if(e)e.innerHTML=escNums()},
  uni(i,k){ESC.cant=undCambia(ESC.a,ESC.modo,ESC.cant,k);ESC.modo=k;hap('tick');escPinta(true)},mas(i,d){ESC.cant=undMas(ESC.a,ESC.modo,ESC.cant,d);hap('tick');escPinta(true)}},
 ing:{ver(i){const x=A.rec&&A.rec.ings[i];if(!x)return null;const a=ingAli(x),k=A.ingU&&A.ingU.i===i?A.ingU.k:'g';return {a,k,v:A.ingU&&A.ingU.i===i&&Math.abs(A.ingU.gr-x.gr)<.06?A.ingU.v:Math.round(x.gr/undG(a,k)*100)/100}},
  pon(i,v){const e=this.ver(i);ingGr(i,v*undG(e.a,e.k));A.ingU={i,k:e.k,v,gr:A.rec.ings[i].gr}},pinta(){trasToque(()=>{if(A.rec&&agregando())pintarAli()})},
  uni(i,k){const e=this.ver(i),v=undCambia(e.a,e.k,e.v,k);ingGr(i,v*undG(e.a,k));A.ingU={i,k,v,gr:A.rec.ings[i].gr};hap('tick');pintarAli()},mas(i,d){const e=this.ver(i);this.pon(i,undMas(e.a,e.k,e.v,d));hap('tick');pintarAli()}},
 ec:{ver:()=>_ec?{a:_ec.a,k:_ec.k2,v:_ec.v}:null,pon(i,v){_ec.v=v},pinta:()=>pintarEc(),uni(i,k){_ec.v=undCambia(_ec.a,_ec.k2,_ec.v,k);_ec.k2=k;hap('tick');ecPinta()},mas(i,d){_ec.v=_ec.a?undMas(_ec.a,_ec.k2,_ec.v,d):undTope(_ec.k2,_ec.v+d*_ec.paso);hap('tick');ecPinta()}}};
/* repintar después del toque en curso: si se redibuja a la mitad, el botón que ibas a tocar desaparece */
let _ratonAb=false;addEventListener('mousedown',()=>{_ratonAb=true},true);addEventListener('mouseup',()=>{_ratonAb=false},true);
function trasToque(f){clearTimeout(trasToque.t);const va=()=>{trasToque.t=setTimeout(()=>{const e=document.activeElement;if(e&&e.closest&&e.closest('.cnt')&&e.tagName==='INPUT'){e.addEventListener('blur',()=>trasToque(f),{once:true});return}f()},40)};_ratonAb?addEventListener('mouseup',va,{once:true,capture:true}):va()}

// ---- detalle de un alimento ----
function selNums(a){const gr=grSel(a),f=gr/100,r=x=>Math.round(x*f*10)/10,M=typeof MICROS!=='undefined'&&MICROS[a.n],fb=M&&M[1]!=null?M[1]*f:null,na=M&&M[5]!=null?M[5]*f:null,x=[];
  if(a.az!=null)x.push('Azúcar '+r(a.az)+' g');if(fb!=null)x.push('Fibra '+Math.round(fb*10)/10+' g');if(na!=null)x.push(na>600?`<span style="color:var(--warnT)">Sodio ${Math.round(na)} mg</span>`:`Sodio ${Math.round(na)} mg`);
  return `<div class="stats stats4" style="margin-top:12px"><div class="stat"><b>${Math.round(a.kcal*f)}</b><span>kcal</span></div><div class="stat"><b style="color:var(--mP)">${r(a.p)} g</b><span>proteína</span></div><div class="stat"><b style="color:var(--mC)">${r(a.c)} g</b><span>carbos</span></div><div class="stat"><b style="color:var(--mG)">${r(a.g)} g</b><span>grasa</span></div></div>${x.length?`<div class="mut" style="text-align:center;font-size:14px;margin:0 0 14px">${x.join(' · ')}</div>`:''}`}
const selTarjeta=a=>`<div class="tarU grande" data-uni>${contador('sel',0,A.cant,a.n,undMin(A.modo))}${pastilla('sel',0,a,A.modo,A.cant)}${A.modo==='g'?'':`<div class="mut" style="font-size:14px">${undNom(a,A.modo,1)==='porción'?'1 porción':'1 '+esc(undNom(a,A.modo,1))} pesa ${(medidasDe(a).find(x=>x.k===A.modo)||{}).ap?'cerca de ':''}${grFmt(undG(a,A.modo))} g</div>`}</div>`;

// ---- cambiar una cantidad ya guardada en el diario ----
function editarCant(k){const c=db.comidas[k];if(!c)return;const pt=cantPartes(c.cant);
  if(!pt){modal(`<h2>${esc(c.n)}</h2>${botonesMover(k)}<button class="btn ghost" style="margin-top:14px" onclick="cerrar()">Cerrar</button>`);return}
  const m=/\((\d+(?:\.\d+)?)\s*g\)/.exec(pt.u),u=pt.u.replace(/\s*\(.*\)/,'').trim(),esG=/^g\b/.test(u),gr=m?+m[1]:esG?pt.n:0;let a=null,k2='por';
  if(gr>0){a=aliPorNombre(c.n);if(a&&Math.abs(c.kcal/gr*100-a.kcal)>Math.max(4,a.kcal*.05))a=null;/* cambió el alimento desde entonces: se usa lo que se guardó */
    const z=Object.keys(MEDK).find(x=>new RegExp('^'+MEDK[x][0]+'s?$').test(u));if(esG)k2='g';else if(a&&a.por===u)k2='por';else if(z&&a&&medidasDe(a).some(x=>x.k===z))k2=z;else a=null;
    if(!a)a={n:c.n,por:esG?'porción':z?MEDK[z][0]:u||'porción',pg:esG?100:gr/pt.n}}
  window._ec={k,orig:{...c},n:pt.n,u:pt.u,v:pt.n,a,k2:a?k2:/^ml\b/.test(u)?'g':'por',gr,paso:/^ml\b/.test(u)?10:.5};
  modal(`<div class="row" style="gap:12px;justify-content:flex-start"><span style="flex:none">${icoDiario(c.n)}</span><h2 class="grow" style="margin:0">${esc(c.n.replace(/^🍲 /,''))}</h2></div><div id="ecT"></div><div id="ecRes" class="mut" style="text-align:center;margin:14px 0"></div><button class="btn" onclick="guardarCant()">Guardar</button>${botonesMover(k)}<button class="btn ghost" style="margin-top:14px" onclick="cerrar()">Cancelar</button>`);ecPinta()}
function ecPinta(){const e=window._ec,t=document.getElementById('ecT');if(!e||!t)return;t.innerHTML=`<div class="tarU grande" data-uni>${contador('ec',0,e.v,e.orig.n,undMin(e.k2))}${e.a?pastilla('ec',0,e.a,e.k2,e.v):`<div class="mut">${esc(e.u)}</div>`}</div>`;pintarEc()}
const ecF=e=>!(e.v>0)?0:e.a?e.v*undG(e.a,e.k2)/e.gr:e.v/e.n;
function pintarEc(){const e=window._ec,el=document.getElementById('ecRes');if(!e||!el)return;const f=ecF(e),o=e.orig;el.innerHTML=`<b style="color:var(--txt);font-size:18px">${Math.round(o.kcal*f)} kcal</b> · P ${Math.round(o.p*f)} g · C ${Math.round(o.c*f)} g · G ${Math.round(o.g*f)} g`}
function guardarCant(){const e=window._ec;if(!e||!(e.v>0)){aviso('Escribe una cantidad mayor a 0');return}const c=db.comidas[e.k];if(!c||c.n!==e.orig.n)return cerrar();const f=ecF(e),r=x=>Math.round(x*10)/10;
  ['kcal','p','c','g','az'].forEach(k=>{if(typeof e.orig[k]==='number')c[k]=r(e.orig[k]*f)});c.cant=e.a?undTxt(e.a,e.k2,e.v):(e.v+' '+e.u).trim();
  save();cerrar();render();hap('ok');aviso('✓ Cantidad actualizada')}
/* un ingrediente de receta solo guarda sus gramos; las medidas salen de la base */
const ingAli=x=>aliPorNombre(x.n)||{n:x.n,por:'porción',pg:100};
