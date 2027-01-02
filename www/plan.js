// ===== Plan de comidas: un día a la vez, y cada platillo se puede cambiar sin mover los demás =====
const PLAN_I={cam:'<path d="M4 9a8 8 0 0 1 14-3l2 2M20 4v4h-4M20 15a8 8 0 0 1-14 3l-2-2M4 20v-4h4"/>',sup:'<path d="M3 4h2l2.500 11h10L20 7H6"/><circle cx="9" cy="19.500" r="1.200"/><circle cx="16.500" cy="19.500" r="1.200"/>',ok:'<path d="m5 12.500 4.500 4.500L19 7.500"/>'};
const planSvg=(k,s=20)=>`<svg class="uic" viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true">${PLAN_I[k]}</svg>`;
const planDias=()=>((db.plan||{}).dias||[]).filter(d=>d.f>=hoy());
const planNombre=f=>f===hoy()?'hoy':new Date(f+'T12:00').toLocaleDateString('es-MX',{weekday:'long',day:'numeric'});
const planPorc=n=>`${numFr(n)}\u00a0${n>1?'porciones':'porción'}`;
const planIco=(r,px)=>`<span class="plIc">${recImg(r)?`<img src="${recImg(r)}" alt="" loading="lazy">`:icoComida(r.n,px)}</span>`;
function planPlato(it){const r=it&&recetaPorId(it.id);if(!r)return null;const t=totRec(r),f=it.porc/(r.porciones||1);return {r,porc:it.porc,kcal:t.kcal*f,p:t.p*f,c:t.c*f,g:t.g*f}}
/* ya está en el diario de ese día y esa comida */
const planHecho=(f,cm,r)=>db.comidas.some(c=>c.fecha===f&&c.comida===cm&&(c.n==='🍲 '+r.n||c.n==='🍲 '+r.n+' (con cambios)'));
function planDia(f){S.planD=f;hap('tick');render();const b=document.querySelector('.plT .on');if(b)b.focus({preventScroll:true})}
function vPlan(){const m=db.perfil?metas():null,D=planDias(),volver=`<button class="back" onclick="go(volverA('volverPlan'))">‹ Volver</button>`;
  if(!D.length)return volver+`<h1 style="margin:0 0 12px">Tu plan</h1><div class="card" style="text-align:center;padding:26px 16px"><div style="font-size:56px">🍽️</div><h2 style="margin:8px 0">Arma tu semana en un toque</h2><div class="mut" style="font-size:14px;margin-bottom:16px">Elegimos desayuno, comida, cena y snack para 7 días, con porciones ajustadas a tu meta de calorías y proteína.</div><button class="btn" onclick="generarPlan()">Generar mi plan</button></div>`;
  const d=D.find(x=>x.f===S.planD)||D[0],L=COMIDAS.map(([cm])=>{const x=planPlato(d.c[cm]);return x&&{...x,cm}}).filter(Boolean),s=k=>L.reduce((a,x)=>a+x[k],0);
  const mac=(n,k,c)=>`<div><span class="mut">${n}</span><b>${Math.round(s(k))}${m?` <small>/ ${m[k]} g</small>`:' <small>g</small>'}</b>${m?`<div class="plB"><i style="width:${Math.min(100,m[k]>0?s(k)/m[k]*100:0)}%;background:${c}"></i></div>`:''}</div>`;
  return volver+`<div class="row" style="gap:10px"><h1 class="grow" style="margin:0">Tu plan</h1><button class="plR" aria-label="Agregar todo a la lista del súper" onclick="planASuper()">${planSvg('sup',22)}</button><button class="plR" aria-label="Generar otra semana" onclick="planOtra()">${planSvg('cam',22)}</button></div>
  <div class="plT" role="group" aria-label="Día">${D.map(x=>{const e=new Date(x.f+'T12:00'),w=e.toLocaleDateString('es-MX',{weekday:'short'}).replace('.','').slice(0,3),on=x===d;return `<button class="${on?'on':''}" aria-pressed="${on}" aria-label="${esc(e.toLocaleDateString('es-MX',{weekday:'long',day:'numeric',month:'long'}))}" onclick="planDia('${x.f}')">${x.f===hoy()?'Hoy':w[0].toUpperCase()+w.slice(1)}<b>${e.getDate()}</b></button>`}).join('')}</div>
  <div class="card plM"><div class="row" style="justify-content:flex-start;align-items:baseline;gap:8px;flex-wrap:wrap"><b style="font-size:24px">${Math.round(s('kcal')).toLocaleString('es-MX')} kcal</b>${m?`<span class="mut" style="font-size:14px">de ${Math.round(m.kcal).toLocaleString('es-MX')} de tu meta</span>`:''}</div><div class="plG">${mac('Proteína','p','var(--mP)')}${mac('Carbos','c','var(--mC)')}${mac('Grasa','g','var(--mG)')}</div></div>
  ${L.map(x=>{const ya=planHecho(d.f,x.cm,x.r);return `<div class="card plC"><button class="plA" onclick="verRecetaPlan('${d.f}','${x.cm}')">${planIco(x.r,46)}<span class="grow" style="min-width:0"><span class="mut">${x.cm}</span><b>${esc(x.r.n)}</b><span class="mut">${Math.round(x.kcal).toLocaleString('es-MX')} kcal · ${planPorc(x.porc)}</span>${ya?`<span class="plY">${planSvg('ok',16)} En tu diario</span>`:''}</span></button><button class="plR" aria-label="Cambiar ${esc(x.r.n)}" onclick="planCambiar('${d.f}','${x.cm}')">${planSvg('cam')}</button></div>`}).join('')}`}
function verRecetaPlan(f,cm){const d=db.plan.dias.find(x=>x.f===f),it=d&&d.c[cm],r=it&&recetaPorId(it.id);if(!r)return;S.volverPlan=S.volverPlan||'nutricion';abrirAli(cm);A.una=true;A.recSel=r;A.cant=it.porc;pintarAli()}
/* otra semana: la anterior se puede recuperar */
function planOtra(){const a=db.plan;generarPlan();if(a&&db.plan!==a){S.planD=null;render();deshacer('Semana nueva lista',()=>{db.plan=a;save();render()})}}

// ---- armar la semana: las 4 comidas de cada día se eligen juntas, para que el total cuadre en calorías, proteína y grasa ----
function generarPlan(){if(!db.perfil){aviso('Primero completa tu perfil para calcular tus calorías');go('perfil');return}
  const m=metas(),rep=reparto(),usadas={},dias=[],lote=(db.onb||{}).cocina==='lote',variar=!lote&&((db.onb||{}).dejo||[]).includes('aburrido');
  const rs=recetasPlan().map(r=>{const t=totRec(r),q=r.porciones||1;return t.kcal>0?{r,id:String(r.id),k:t.kcal/q,p:t.p/q,g:t.g/q}:null}).filter(Boolean),pc=cm=>(rep[cm]||25)/100;
  const parte=(x,porc)=>({id:x.id,porc,k:x.k*porc,p:x.p*porc,g:x.g*porc,err:0});
  for(let d=0;d<7;d++){const f=fstr(new Date(Date.now()+d*864e5));let K=0;
    const C=COMIDAS.map(([cm])=>{const obj=m.kcal*pc(cm),oP=m.p*pc(cm),oG=m.g*pc(cm);K+=obj;
      if(lote&&(cm==='Comida'||cm==='Cena')&&d%3&&dias[d-1].c[cm]){const it=dias[d-1].c[cm],x=rs.find(z=>z.id===it.id);if(x)return [parte(x,it.porc)]}
      return rs.filter(x=>x.r.tipos.includes(TIPO_DE[cm])).map(x=>{const c=parte(x,Math.min(2.5,Math.max(.5,Math.round(obj/x.k*2)/2)));
        c.err=1.8*Math.abs(c.k-obj)/obj+Math.max(0,(oP-c.p)/Math.max(oP,1))+.9*Math.max(0,c.p/Math.max(oP,1)-1.15)+.5*Math.max(0,c.g/Math.max(oG,1)-1.2)+(usadas[x.id]||0)*(variar?3:.6)+(lenta(x.r,f)?.5:0)+Math.random()*.35;return c}).sort((a,b)=>a.err-b.err).slice(0,12)}).map(L=>L.length?L:[null]);
    let mejor=null,menor=Infinity;const [A1,B1,C1,D1]=C;
    for(const a of A1)for(const b of B1)for(const c of C1)for(const e of D1){let k=0,p=0,g=0,err=0;const L=[a,b,c,e];for(const x of L)if(x){k+=x.k;p+=x.p;g+=x.g;err+=x.err}
      if(!lote&&L.some((x,i)=>x&&L.findIndex(y=>y&&y.id===x.id)!==i))err+=2;
      const t=.3*err+2.5*Math.abs(k-K)/K+2*Math.max(0,1-p/Math.max(m.p,1))+3*Math.max(0,g/Math.max(m.g,1)-1)+.6*Math.max(0,.7-g/Math.max(m.g,1));if(t<menor){menor=t;mejor=L}}
    const dia={f,c:{}};COMIDAS.forEach(([cm],i)=>{const x=mejor&&mejor[i];if(x){usadas[x.id]=(usadas[x.id]||0)+1;dia.c[cm]={id:x.id,porc:x.porc}}});dias.push(dia)}
  db.plan={creado:Date.now(),dias};save();SFX.pagina();vib([40,30,80]);render()}

// ---- cambiar un platillo por otro de calorías parecidas ----
function planOpciones(f,cm){const d=db.plan.dias.find(x=>x.f===f),y=d&&planPlato(d.c[cm]);if(!y)return [];const id=String(y.r.id),usos={},oP=db.perfil?metas().p*(reparto()[cm]||25)/100:y.p;/* proteína que toca en esa comida */
  const mG=db.perfil?metas().g:0,otros=Object.entries(d.c).reduce((a,[c,it])=>{const x=c!==cm&&planPlato(it);return a+(x?x.g:0)},0);/* grasa de las demás comidas del día */
  db.plan.dias.filter(x=>x.f>=hoy()).forEach(x=>Object.values(x.c).forEach(it=>{usos[it.id]=(usos[it.id]||0)+1}));const hoyIds=new Set(Object.values(d.c).map(it=>String(it.id)));
  return recetasPlan().filter(r=>String(r.id)!==id&&!hoyIds.has(String(r.id))&&r.tipos.includes(TIPO_DE[cm])).map(r=>{const t=totRec(r),pk=t.kcal/(r.porciones||1);if(!(pk>0))return null;
    const porc=Math.min(2.5,Math.max(.5,Math.round(y.kcal/pk*2)/2)),kcal=pk*porc,p=t.p/(r.porciones||1)*porc,g=t.g/(r.porciones||1)*porc,dif=Math.abs(kcal-y.kcal)/y.kcal;
    return {r,porc,kcal,p,g,dif,err:1.8*dif+(mG?2*Math.max(0,(otros+g)/mG-1.05):0)+Math.max(0,(oP-p)/Math.max(oP,1))+.9*Math.max(0,p/Math.max(oP,1)-1.15)+(usos[r.id]||0)*.6+(lenta(r,f)?.3:0)}}).filter(x=>x&&x.dif<=.2).sort((a,b)=>a.err-b.err)}
const _pc={};
function planCambiar(f,cm){Object.assign(_pc,{f,cm,n:0,L:planOpciones(f,cm)});planCambiaPinta();hap('tick')}
function planCambiaPinta(){const {f,cm,n,L}=_pc,d=db.plan.dias.find(x=>x.f===f),y=d&&planPlato(d.c[cm]);if(!y)return;const v=L.slice(n,n+5);
  modal(`<h2 style="margin:0">Cambiar ${cm==='Snacks'?'snack':cm.toLowerCase()}</h2><div class="mut" style="font-size:14px;margin:4px 0 12px">${f===hoy()?'Solo hoy':'Solo el '+planNombre(f)}. Ahora: ${esc(y.r.n)}, ${Math.round(y.kcal)} kcal</div>
  ${v.map((x,i)=>`<button class="plO" onclick="planPon(${n+i})">${planIco(x.r,40)}<span class="grow" style="min-width:0"><b>${esc(x.r.n)}</b><span class="mut">${Math.round(x.kcal)} kcal · ${Math.round(x.p)} g proteína · ${Math.round(x.g)} g grasa</span></span></button>`).join('')||'<div class="mut" style="padding:10px 0 16px">No hay otra receta con calorías parecidas para tus gustos.</div>'}
  ${L.length>5?`<button class="pill" style="width:100%;margin-top:12px" onclick="_pc.n=_pc.n+5<_pc.L.length?_pc.n+5:0;hap('tick');planCambiaPinta()">Ver otras</button>`:''}<button class="btn ghost" style="margin-top:10px" onclick="cerrar()">Cancelar</button>`)}
function planPon(i){const {f,cm,L}=_pc,x=L[i],d=((db.plan||{}).dias||[]).find(z=>z.f===f);if(!x||!d)return cerrar();const a=d.c[cm];d.c[cm]={id:String(x.r.id),porc:x.porc};save();cerrar();render();hap('ok');
  deshacer('Platillo cambiado',()=>{const z=((db.plan||{}).dias||[]).find(q=>q.f===f);if(z){z.c[cm]=a;save();render()}})}

// ---- lista del súper: cada platillo se suma una sola vez ----
function planASuper(){const P=db.plan;if(!P)return;db.super=db.super||{items:[]};const ya=new Set(db.super.items.length?P.sup||[]:[]),m={},K=[];
  planDias().forEach(d=>Object.entries(d.c).forEach(([cm,it])=>{const r=recetaPorId(it.id),k=d.f+'|'+cm+'|'+it.id;if(!r)return;K.push(k);if(ya.has(k))return;const f=it.porc/(r.porciones||1);r.ings.forEach(i=>{const n=i.n.split(',')[0].trim();m[n]=(m[n]||0)+i.gr*f})}));
  const N=Object.keys(m);P.sup=[...new Set([...ya,...K])].slice(-60);
  N.forEach(n=>{const ex=db.super.items.find(x=>x.n===n&&!x.ok);if(ex)ex.gr=(ex.gr||0)+Math.round(m[n]);else db.super.items.push({n,gr:Math.round(m[n]),ok:false})});save();SFX.pagina();
  aviso(N.length?N.length+' ingredientes en tu lista':'Tu plan ya está en la lista');go('super',{volverL:'plan'})}
