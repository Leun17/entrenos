// ===== Recetas en Social: compartir, guardar, panel de populares, mensajes de Repzo y recetas de la comunidad =====
/* la receta viaja en la publicación como texto JSON corto (campo rec) */
const REC_MAX={ings:40,pasos:15};
function recAPost(r){const L=x=>String(x||'').slice(0,60),N=(x,m)=>Math.round(Math.min(m,Math.max(0,+x||0))*10)/10;
  return JSON.stringify({n:String(r.n||'').slice(0,80),po:Math.min(50,Math.max(1,+r.porciones||1)),...(r.min?{min:Math.min(600,+r.min||0)}:{}),
    i:r.ings.slice(0,REC_MAX.ings).map(x=>[L(x.n),N(x.gr,5000),N(x.kcal,20000),N(x.p,2000),N(x.c,2000),N(x.g,2000),N(x.az,2000)]),
    s:(r.pasos||[]).map(x=>String(x).trim().slice(0,200)).filter(Boolean).slice(0,REC_MAX.pasos)})}
/* lo que llega de otros se revisa: tipos, topes y groserías */
function recDePost(t,id){let o;try{o=JSON.parse(t)}catch(e){return null}if(!o||typeof o!=='object'||!Array.isArray(o.i)||!o.i.length)return null;
  const N=(x,m)=>{x=+x;return isFinite(x)&&x>=0?Math.min(m,x):0},S=(x,m)=>tapar(String(x==null?'':x).slice(0,m));
  const ings=o.i.slice(0,REC_MAX.ings).filter(Array.isArray).map(a=>({n:S(a[0],60)||'Ingrediente',gr:N(a[1],5000),kcal:N(a[2],20000),p:N(a[3],2000),c:N(a[4],2000),g:N(a[5],2000),az:N(a[6],2000)}));if(!ings.length)return null;
  return {id,n:S(o.n,80)||'Receta',porciones:Math.max(1,Math.min(50,Math.round(N(o.po,50))||1)),min:Math.round(N(o.min,600))||0,ings,pasos:(Array.isArray(o.s)?o.s:[]).slice(0,REC_MAX.pasos).map(x=>S(x,200)).filter(Boolean)}}

// ---- compartir una receta tuya ----
async function compartirReceta(id){const r=db.recetas.find(x=>String(x.id)===String(id));if(!r)return;
  if(!fbAuth()){aviso('Entra a Social con tu cuenta para compartir');return}if(!navigator.onLine){aviso('Necesitas internet para compartir');return}
  const c=await dialogo({t:'Compartir «'+r.n+'» en Social',m:'Se publica con sus ingredientes, pasos y calorías. Los demás podrán guardarla.',si:'Publicar',no:'Cancelar',campo:{max:300,p:'Escribe algo (opcional)'}});if(c===false||c==null)return;
  const texto=('🍲 '+r.n+(String(c).trim()?'\n'+String(c).trim():'')).slice(0,600);
  try{aviso('Publicando…');await publicar(texto,fotoOK(r.foto)||'','',recAPost(r));hap('ok');aviso('✓ Publicada en Social')}catch(e){aviso(msgErr(e))}}

// ---- en el muro ----
const RECSOC={ver:{}};
function tarjetaRecPost(p){const r=recDePost(p.rec,'s'+p.id);if(!r)return '';const t=totRec(r),po=r.porciones,ya=(db.recetas||[]).some(x=>x.de&&x.de.pid===p.id),mio=fbAuth()&&p.uid===fbAuth().uid,ab=RECSOC.ver[p.id];
  return `<div class="recPost"><div class="row" style="gap:12px"><div class="recemo" style="width:52px;height:52px;flex:none">${icoComida(r.n,38)}</div><div class="grow" style="min-width:0"><b style="display:block;overflow-wrap:anywhere">${esc(r.n)}</b><div class="mut" style="font-size:13px">${Math.round(t.kcal/po)} kcal · ${Math.round(t.p/po)} g proteína por porción${r.min?' · '+r.min+' min':''}</div></div></div>
   ${ab?`<div style="margin-top:10px"><b style="font-size:14px">Ingredientes</b> <span class="mut" style="font-size:13px">para ${po} porci${po===1?'ón':'ones'}</span>${r.ings.map(x=>`<div class="row" style="font-size:14px;margin-top:6px;gap:8px"><span class="grow">${esc(x.n)}</span><span class="mut">${Math.round(x.gr)} g</span></div>`).join('')}${r.pasos.length?`<b style="display:block;font-size:14px;margin-top:12px">Preparación</b>${r.pasos.map((x,i)=>`<div class="row" style="font-size:14px;margin-top:6px;gap:8px;align-items:flex-start"><b style="color:var(--accT);min-width:14px">${i+1}</b><span>${esc(x)}</span></div>`).join('')}`:''}</div>`:''}
   <div class="row" style="gap:8px;margin-top:12px"><button class="pill grow" aria-expanded="${!!ab}" onclick="RECSOC.ver['${p.id}']=!RECSOC.ver['${p.id}'];render()">${ab?'Ocultar':'Ver ingredientes'}</button>${mio?'':`<button class="pill grow" ${ya?'disabled':''} onclick="guardarRecSoc('${p.id}')">${ya?'✓ Guardada':'Guardar en mis recetas'}</button>`}</div></div>`}
function guardarRecSoc(pid){const p=SOC.posts.find(x=>x.id===pid);if(!p)return;const r=recDePost(p.rec,'s'+pid);if(!r)return;if(db.recetas.some(x=>x.de&&x.de.pid===pid)){aviso('Ya la tienes en tus recetas');return}
  db.recetas.unshift({id:Date.now(),n:r.n,foto:'',porciones:r.porciones,ings:r.ings,pasos:r.pasos,...(r.min?{min:r.min}:{}),de:{uid:p.uid,nombre:String(p.nombre||'').slice(0,30),pid}});save();SFX.ok();hap('ok');aviso('✓ Guardada en Mías');render()}

// ---- mensajes del equipo de Repzo (avisos/{uid}/m) ----
const AVI={L:null,va:false,t:0};
async function cargarAvisos(f){const a=fbAuth();if(!a||AVI.va||(!f&&AVI.L&&Date.now()-AVI.t<3e5))return;AVI.va=true;
  try{const j=await fsReq('GET',`/avisos/${a.uid}/m?pageSize=100`);AVI.L=(j.documents||[]).map(docObj).sort((x,y)=>(x.creado||0)-(y.creado||0));AVI.t=Date.now()}catch(e){AVI.L=AVI.L||[]}AVI.va=false;if(S.view==='social')render()}
const aviLeidos=()=>{try{return JSON.parse(localStorage.getItem('aviLeidos')||'[]')}catch(e){return []}};
function avisosPend(){const L=AVI.L||[],uid=(fbAuth()||{}).uid,lei=new Set(aviLeidos()),resp=new Set(L.filter(x=>x.de===uid&&x.pid).map(x=>x.pid));
  return L.filter(x=>x.de==='repzo'&&!lei.has(x.id)&&!(x.tipo==='permiso'&&resp.has(x.pid)))}
function tarjetaAvisos(){if(!AVI.L&&!AVI.va)setTimeout(cargarAvisos,0);const P=avisosPend();if(!P.length)return '';
  return P.map(m=>`<div class="card aviso"><div class="row" style="gap:10px"><span class="icon" style="background:var(--acc);color:#fff"><svg class="ic"><use href="#i-msg"/></svg></span><b class="grow">Mensaje del equipo de Repzo</b></div>
   <div style="margin-top:10px;white-space:pre-wrap;overflow-wrap:anywhere;font-size:15px">${esc(m.x||'')}</div>
   ${m.tipo==='permiso'?`<div class="mut" style="font-size:13px;margin-top:8px">Si aceptas, tu receta entra al recetario de Repzo con tu nombre y un enlace a tu perfil.</div><div class="row" style="gap:8px;margin-top:12px"><button class="btn grow" onclick="responderPermiso('${esc(m.pid)}',true,this)">Sí, acepto</button><button class="btn ghost grow" onclick="responderPermiso('${esc(m.pid)}',false,this)">No, gracias</button></div>`
   :`<div class="row" style="gap:8px;margin-top:12px"><button class="pill grow" onclick="responderAviso(this)">Responder</button><button class="pill grow" onclick="leerAviso('${esc(m.id)}')">Entendido</button></div>`}</div>`).join('')}
function leerAviso(id){localStorage.setItem('aviLeidos',JSON.stringify([...aviLeidos(),id].slice(-200)));render()}
async function responderAviso(b){const x=await dialogo({t:'Responder a Repzo',si:'Enviar',no:'Cancelar',campo:{max:500,p:'Tu respuesta'}});if(!x||!String(x).trim())return;const uid=fbAuth().uid;
  if(revisarTexto(x)){aviso(revisarTexto(x));return}try{await commit([wSet(`avisos/${uid}/m/${Date.now()}`,{de:uid,tipo:'msg',x:String(x).trim().slice(0,500)},{nuevo:true,creado:true})]);aviso('✓ Enviado');cargarAvisos(true)}catch(e){aviso(msgErr(e))}}
async function responderPermiso(pid,si,b){const uid=fbAuth().uid;b.disabled=true;
  try{await commit([wSet(`avisos/${uid}/m/${pid}_${si?'si':'no'}`,{de:uid,tipo:si?'si':'no',pid,x:si?'Acepto que mi receta entre al recetario':'No acepto'},{nuevo:true,creado:true})]);hap('ok');aviso(si?'✓ ¡Gracias! Tu receta entrará al recetario':'Listo, no se usará');cargarAvisos(true)}catch(e){b.disabled=false;aviso(msgErr(e))}}

// ---- panel: recetas con 10 fueguitos o más ----
const FUEGOS_PANEL=10;
async function admRecetasCarga(){const L=(await fsQuery({from:[{collectionId:'posts'}],where:{fieldFilter:{field:{fieldPath:'fuego'},op:'GREATER_THAN_OR_EQUAL',value:{integerValue:String(FUEGOS_PANEL)}}},orderBy:[{field:{fieldPath:'fuego'},direction:'DESCENDING'}],limit:100})).filter(p=>p.rec&&recDePost(p.rec,'s'+p.id));
  await Promise.all(L.map(async p=>{const est=async ruta=>fsReq('GET',ruta).then(()=>true,()=>false);[p._si,p._no,p._pide,p._en]=await Promise.all([est(`/avisos/${p.uid}/m/${p.id}_si`),est(`/avisos/${p.uid}/m/${p.id}_no`),est(`/avisos/${p.uid}/m/${p.id}_pide`),est(`/recetasCom/${p.id}`)])}));return L}
function admRecetasVista(L){return `<div class="mut" style="font-size:13px;margin-bottom:10px">Recetas de Social con ${FUEGOS_PANEL} fueguitos o más. Solo entran al recetario si el creador acepta.</div>`+(L.map(p=>{const r=recDePost(p.rec,'s'+p.id),t=totRec(r),po=r.porciones;
  const est=p._en?'<span style="color:var(--okT)">Ya está en el recetario</span>':p._si?'<span style="color:var(--okT)">Aceptó</span>':p._no?'<span style="color:var(--warnT)">No aceptó</span>':p._pide?'Esperando respuesta':'';
  return `<div class="card" style="padding:14px"><b style="overflow-wrap:anywhere">${esc(r.n)}</b><div class="mut" style="font-size:13px">${esc(p.nombre||'Atleta')} · ${+p.fuego||0} fueguitos · ${Math.round(t.kcal/po)} kcal por porción</div>${est?`<div style="font-size:13px;margin-top:4px">${est}</div>`:''}
   <div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap"><button class="pill grow" onclick="S.volverPP='admin';abrirPerfil('${esc(p.uid)}')">Ver perfil</button><button class="pill grow" onclick="admMensaje('${esc(p.uid)}',this)">Mensaje</button>${p._en?'':p._si?`<button class="btn" style="flex-basis:100%" onclick="admAgregarRec('${esc(p.id)}',this)">Agregar al recetario</button>`:p._pide||p._no?'':`<button class="pill grow" onclick="admPedirPermiso('${esc(p.id)}',this)">Pedir permiso</button>`}</div></div>`}).join('')||admVacio('🍲','Todavía ninguna receta llega a '+FUEGOS_PANEL+' fueguitos'))}
async function admMensaje(uid,b){const x=await dialogo({t:'Mensaje al creador',m:'Le llega en Social como «Mensaje del equipo de Repzo».',si:'Enviar',no:'Cancelar',campo:{max:500,p:'Escribe tu mensaje'}});if(!x||!String(x).trim())return;
  return admHacer(b,()=>commit([wSet(`avisos/${uid}/m/r${Date.now()}`,{de:'repzo',tipo:'msg',x:String(x).trim().slice(0,500)},{nuevo:true,creado:true})]),'✓ Mensaje enviado')}
function admPedirPermiso(pid,b){const p=(ADM.d.recetas||[]).find(x=>x.id===pid);if(!p)return;const r=recDePost(p.rec,'s'+pid);
  return admHacer(b,async()=>{await commit([wSet(`avisos/${p.uid}/m/${pid}_pide`,{de:'repzo',tipo:'permiso',pid,x:`Tu receta «${r.n}» le gustó a mucha gente. ¿Podemos agregarla al recetario de Repzo con tu nombre?`},{nuevo:true,creado:true})]);p._pide=true},'✓ Permiso pedido')}
function admAgregarRec(pid,b){const p=(ADM.d.recetas||[]).find(x=>x.id===pid);if(!p)return;
  return admHacer(b,async()=>{await commit([wSet(`recetasCom/${pid}`,{rec:p.rec,autor:p.uid,an:String(p.nombre||'Atleta').slice(0,30)},{nuevo:true,creado:true})]);p._en=true;syncRecCom(true)},'✓ Agregada al recetario')}

// ---- recetas de la comunidad que ya entraron al recetario (lectura pública, guardadas para usarse sin internet) ----
let _RCOM=null;
function recetasCom(){if(_RCOM)return _RCOM;let L=[];try{L=JSON.parse(localStorage.getItem('recCom')||'[]')}catch(e){}
  return _RCOM=L.map(d=>{const r=recDePost(d.rec,'m'+d.id);if(!r)return null;const an=tapar(String(d.an||'Atleta').slice(0,30));return {...r,cat:true,tipos:'DCNS',foto:'',faltan:[],fuente:{nombre:'Receta de '+an,uid:String(d.autor||'').slice(0,40)}}}).filter(Boolean)}
async function syncRecCom(f){if(!navigator.onLine)return;if(!f&&Date.now()-(+localStorage.getItem('recComT')||0)<6*36e5)return;
  try{const r=await fetch(`${FS_BASE}/recetasCom?pageSize=300&key=${FB.key}`);if(!r.ok)return;const j=await r.json(),L=(j.documents||[]).map(docObj).filter(d=>typeof d.rec==='string'&&d.rec.length<9000).map(d=>({id:d.id,rec:d.rec,autor:d.autor,an:d.an}));
    localStorage.setItem('recCom',JSON.stringify(L));localStorage.setItem('recComT',String(Date.now()));_RCOM=null;if(typeof _RCAT!=='undefined')_RCAT=null}catch(e){}}
setTimeout(syncRecCom,4000);
