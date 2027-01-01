// ===== Productos de tienda de México (sin internet) =====
/* el código se compara sin ceros a la izquierda: el mismo producto puede venir con 12 o 13 números */
const codLimpio=c=>String(c||'').replace(/\D/g,'').replace(/^0+/,'');
let _MX=null,_MXC=null,_MXM=null;
function ALI_MX(){if(_MX)return _MX;if(typeof PRODUCTOS_MX==='undefined')return _MX=[];
  _MX=PRODUCTOS_MX.split('\n').map(l=>{const [n,marca,kcal,p,c,g,az,pg,q,cod]=l.split('|'),codigo=cod.length<8?cod.padStart(8,'0'):cod.length<13&&cod.length>8?cod.padStart(13,'0'):cod;
    return {n,marca,kcal:+kcal,p:+p,c:+c,g:+g,az:az===''?null:+az,por:q?'paquete':'porción',pg:+pg||100,codigo,off:true,mx:true,i:700,k:norm(n+' '+marca).replace(/'/g,'')}});return _MX}
/* lo que se encontró en internet se guarda en el celular: la próxima vez sale sin internet */
const OFFG_MAX=1500;let _OFFG=null;
function offGuardados(){if(_OFFG)return _OFFG;let L=[];try{L=JSON.parse(localStorage.getItem('offGuard')||'[]')}catch(e){}
  return _OFFG=(Array.isArray(L)?L:[]).filter(a=>a&&typeof a.n==='string'&&isFinite(+a.kcal)).map(a=>({n:String(a.n).slice(0,60),marca:String(a.marca||'').slice(0,40),kcal:+a.kcal||0,p:+a.p||0,c:+a.c||0,g:+a.g||0,az:a.az==null?null:+a.az,por:a.por==='paquete'?'paquete':'porción',pg:+a.pg||100,codigo:String(a.codigo||'').replace(/\D/g,'').slice(0,20),...(/^[a-z0-9]{1,14}$/.test(a.chk||'')?{chk:a.chk}:{}),off:true,mx:true,i:700,k:norm(a.n+' '+(a.marca||'')).replace(/'/g,'')}))}
function guardarOff(L){const ya=offGuardados(),id=a=>a.codigo?'c'+codLimpio(a.codigo):'n'+norm(a.n+'|'+a.marca),mx=new Set(ALI_MX().map(id)),vistos=new Set(ya.map(id));let n=0;
  for(const a of L){const k=id(a);if(!a||vistos.has(k)||mx.has(k))continue;vistos.add(k);ya.unshift({...a,off:true,mx:true,i:700,k:a.k||norm(a.n+' '+(a.marca||''))});n++}
  if(!n)return;ya.length=Math.min(ya.length,OFFG_MAX);_MXC=null;_MXM=null;
  try{localStorage.setItem('offGuard',JSON.stringify(ya.map(({n,marca,kcal,p,c,g,az,por,pg,codigo,chk})=>({n,marca,kcal,p,c,g,az,por,pg,codigo,...(chk?{chk}:{})}))))}catch(e){ya.length=Math.floor(ya.length/2)}}
/* la palomita se calcula solo para lo que se enseña */
function mxListo(a){if(a.mx&&!a.chk)a.chk=claveOff(a);return a}
function mxPorCodigo(c){if(!_MXC){_MXC=new Map();for(const a of [...offGuardados(),...ALI_MX()])if(a.codigo)_MXC.set(codLimpio(a.codigo),a)}const a=_MXC.get(codLimpio(c));return a?mxListo(a):null}
/* palabras que salen en 2 o más productos: así «quest» no se confunde con «queso», ni un error de captura cuenta como palabra */
function mxPalabras(){if(_MXM)return _MXM;const n=new Map(),m=new Map();for(const a of ALI_MX()){for(const t of new Set(aliToks(a)))n.set(t,(n.get(t)||0)+1);for(const t of new Set(ejToks(a.marca)))m.set(t,(m.get(t)||0)+1)}
  return _MXM={voc:[...n].filter(x=>x[1]>1).map(x=>x[0]),marcas:new Set([...m].filter(x=>x[1]>1&&x[0].length>2).map(x=>x[0]))}}
/* junta los alimentos de siempre con los productos de tienda. Gana lo que está escrito igual sobre lo que solo se parece */
function buscarConMX(base,q){const loc=buscarAlimentos(base,q),nl=buscarAlimentos.niv,mx=buscarAlimentos(offGuardados().length?ALI_MX().concat(offGuardados()):ALI_MX(),q),nm=buscarAlimentos.niv;buscarAlimentos.niv=Math.min(nl,nm);
  return {loc:nl>nm&&nl>1?[]:loc,mx:(nm>nl&&loc.length?[]:mx).slice(0,40).map(mxListo),niv:Math.min(nl,nm)}}
/* no tenemos esa marca: se quita y se busca el genérico */
function sinMarca(base,q){const M=mxPalabras().marcas,V=sinMarca.v||(sinMarca.v=new Set(ALI.flatMap(aliToks))),ws=norm(q).split(/\s+/).filter(Boolean),r=ws.filter(w=>!ejToks(w).some(t=>M.has(t)&&!V.has(t)));if(!r.length||r.length===ws.length)return [];
  const L=buscarAlimentos(base,r.join(' '));return buscarAlimentos.niv===0?L.slice(0,8):[]}

/* icono de un producto de marca: primero por su nombre; si el nombre no dice qué es, por lo que vende la marca */
const MARCA_ICO=[[/marinela|tia rosa|wonder/,'pastelchoco'],[/gansito|pinguinos|choco ?roles|submarinos/,'pastelchoco'],[/oikos|danone|danonino|yoplait|chobani|vitalinea|activia|yakult/,'yogurt'],[/sabritas|ruffles|barcel|takis|chips|lays|pringles/,'papasbolsa'],[/cheetos|doritos|fritos|churrumais|tostitos|runners/,'frituras'],[/electrolit|gatorade|powerade|suerox|electrolife/,'deportiva'],[/monster|red bull|vive ?100|volt/,'energetica'],[/coca|pepsi|jarritos|penafiel|fanta|sprite|sidral|squirt|boing|manzanita/,'refresco'],[/jumex|del valle|ades/,'jugo'],[/kellog|nestle fitness|quaker/,'cereal'],[/gamesa|oreo|cuetara|emperador|principe|chokis/,'galleta'],[/hershey|carlos v|snickers|kinder|ferrero|milky|m&m|turin|kit ?kat|larin/,'chocolate'],[/holanda|magnum|haagen|nutrisa/,'helado'],[/maruchan|nissin/,'ramen'],[/dolores|tuny|herdez atun/,'lata_atun'],[/lala|alpura|santa clara/,'leche'],[/nochebuena|la villita|philadelphia|lyncott|caperucita/,'queso'],[/fud|san rafael|zwan|kir|bafar|chimex|peñaranda/,'jamon'],[/bimbo|oroweat/,'pan'],[/de la rosa|vero|lucas|pulparindo|ricolino|skittles|panditas/,'gomita']];
function icoAli(a,px=36){if(!a.marca||!(a.codigo||a.off))return icoComida(a.n,px);let k=icomDe(a.n);if(k==='plato'){const t=norm(a.n+' '+a.marca),m=MARCA_ICO.find(x=>x[0].test(t));if(m&&ICOM[m[1]])k=m[1]}return `<svg class="icom" viewBox="0 0 48 48" width="${px}" height="${px}" aria-hidden="true">${ICOM[k]}</svg>`}

// ===== Buscar un código: tus productos → los de la app → comunidad → internet =====
/* UPC-E: el código cortito de 8 números se estira a 12 */
function upcLargo(c){if(!/^[01]\d{7}$/.test(c))return c;const d=c.slice(1,7),u=d[5],s=c[0],v=c[7];
  return s+(u<'3'?d.slice(0,2)+u+'0000'+d.slice(2,5):u==='3'?d.slice(0,3)+'00000'+d.slice(3,5):u==='4'?d.slice(0,4)+'00000'+d[4]:d.slice(0,5)+'0000'+u)+v}
async function traerCodigo(code){code=String(code).replace(/\D/g,'');const z=codLimpio(code),mio=db.misAli.find(a=>a.codigo&&codLimpio(a.codigo)===z);if(mio)return {a:{...mio},mio:true};
  const mx=mxPorCodigo(code);if(mx)return {a:{...mx}};const largo=upcLargo(code);if(largo!==code){const m2=mxPorCodigo(largo);if(m2)return {a:{...m2}}}
  const com=await comunidadPorCodigo(code);if(com)return {a:{...com}};
  let j;try{const r=await Promise.race([fetch(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=product_name,product_name_es,brands,nutriments,serving_quantity,serving_size,quantity,data_quality_errors_tags`),new Promise((_,x)=>setTimeout(()=>x(Error('tiempo')),12000))]);j=await r.json()}catch(e){return {red:true}}
  const pr=j.product,nu=pr&&pr.nutriments||{},nombre=pr?(pr.product_name_es||pr.product_name||'').trim():'',kcal=nu['energy-kcal_100g']??(nu['energy_100g']?nu['energy_100g']/4.184:null);
  if(!pr||kcal==null)return {manual:{n:nombre,marca:pr&&pr.brands?pr.brands.split(',')[0]:'',kcal:'',p:'',c:'',g:'',az:'',pg:pr&&pr.serving_quantity||'',codigo:code,
    aviso:pr?'Encontré el producto pero sin datos nutricionales. Cópialos de la etiqueta (por 100 g).':'Este producto aún no está en la base. Captúralo una vez con la etiqueta y la próxima vez que lo escanees aparecerá solo.'}};
  const pg=+pr.serving_quantity||0,a={n:nombre||('Producto '+code),marca:pr.brands?pr.brands.split(',')[0].trim():'',kcal:Math.round(kcal),p:+(nu.proteins_100g||0).toFixed(1),c:+(nu.carbohydrates_100g||0).toFixed(1),g:+(nu.fat_100g||0).toFixed(1),az:nu.sugars_100g!=null?+(+nu.sugars_100g).toFixed(1):null,
    por:pg?'porción':'paquete',pg:pg||(parseFloat(pr.quantity)||100),codigo:code};const ck=chkOFF(pr,a);if(ck)a.chk=ck;
  db.misAli=db.misAli.filter(x=>x.codigo!==code);db.misAli.push(a);save();return {a:{...a}}}
async function buscarCodigo(code){A.cargando=code;pintarAli();const r=await traerCodigo(code);A.cargando=null;
  if(r.a){A.sel=r.a;A.modo='por';A.cant=1;A.manual=null;vib(40);pintarAli();if(r.mio&&!r.a.chk)revisarEtiqueta(r.a);return}
  if(r.manual){A.manual=r.manual;pintarAli();return}
  dialogo({t:'Sin conexión a internet',m:'Ese producto no está guardado en la app. Intenta de nuevo con internet o captúralo a mano.'});pintarAli()}

// ===== Pantalla para escanear =====
const ESC={on:false,st:'busca',a:null,cod:'',cant:1,modo:'por',n:0,ult:'',luz:false,hayLuz:false,ing:false,oy:null,vid:null,t:0,web:false};
const _nat=()=>{const C=window.Capacitor;return C&&C.isNativePlatform&&C.isNativePlatform()?C:null};
const _bs=C=>(C.Plugins&&C.Plugins.BarcodeScanner)||C.registerPlugin('BarcodeScanner');
const ESF=['EAN_13','EAN_8','UPC_A','UPC_E'];
async function escanear(){if(ESC.on||ESC.abre)return;ESC.abre=true;try{const C=_nat();if(C)await escNativo(C);else await escWeb()}finally{ESC.abre=false}}
/* escanear un ingrediente desde el editor; si cancelas, regresas al editor */
async function escIng(){A.buscIng=true;A.sel=null;A._escEd=true;await escanear();if(!ESC.on&&!A.sel&&!A.manual){A.buscIng=false;if(agregando())pintarAli()}}
async function escNativo(C){const BS=_bs(C);
  try{let p=(await BS.checkPermissions()).camera;if(p!=='granted'&&p!=='limited')p=(await BS.requestPermissions()).camera;
    if(p!=='granted'&&p!=='limited'){if(await dialogo({t:'Falta el permiso de la cámara',m:'Sin la cámara no se puede escanear. Puedes activarla en los ajustes del celular o escribir los números del código.',si:'Abrir ajustes',no:'Escribir el código'}))BS.openSettings().catch(()=>{});else await teclearCodigo();return}
    ESC.oy=await BS.addListener('barcodesScanned',e=>{const b=(e.barcodes||[])[0];if(b)escLeido(b.rawValue)});
    await BS.startScan({formats:ESF,lensFacing:'BACK'});let luz=false;try{luz=(await BS.isTorchAvailable()).available}catch(e){}
    escAbre({hayLuz:luz,web:false})}
  catch(e){escSuelta();try{BS.stopScan().catch(()=>{})}catch(x){}await escGoogle(BS)}}
/* si la pantalla propia no abre en algún celular, queda el escáner de Google de siempre */
async function escGoogle(BS){try{const {available}=await BS.isGoogleBarcodeScannerModuleAvailable();
    if(!available){await BS.installGoogleBarcodeScannerModule();dialogo({t:'Preparando el escáner',m:'Solo pasa la primera vez. Espera unos segundos y vuelve a tocar «Escanear».'});return}
    const {barcodes}=await BS.scan();if(barcodes&&barcodes.length){SFX.escaner();vib(30);await buscarCodigo(barcodes[0].rawValue)}}
  catch(e){if(!/cancel/i.test(e.message||''))dialogo({t:'No se pudo abrir la cámara',m:String(e.message||e)})}}
async function escWeb(){const md=navigator.mediaDevices;if(!('BarcodeDetector' in window)||!md||!md.getUserMedia){await teclearCodigo();return}
  try{const f=(await BarcodeDetector.getSupportedFormats()).filter(x=>ESF.includes(x.toUpperCase()));if(!f.length){await teclearCodigo();return}
    const st=await md.getUserMedia({video:{facingMode:'environment',width:{ideal:1280}}}),v=document.createElement('video');v.muted=true;v.playsInline=true;v.srcObject=st;v.id='escVid';ESC.vid=v;await v.play();
    escAbre({hayLuz:false,web:true});const D=new BarcodeDetector({formats:f});const mira=async()=>{if(ESC.vid!==v)return;if(ESC.st==='busca')try{const r=await D.detect(v);if(r[0])escLeido(r[0].rawValue)}catch(e){}ESC.t=setTimeout(mira,180)};mira()}
  catch(e){escSuelta();await teclearCodigo()}}
function escAbre(o){Object.assign(ESC,{on:true,st:'busca',a:null,n:0,k:0,ult:'',luz:false,ing:!!A.buscIng},o);if(document.activeElement)document.activeElement.blur();
  const d=document.createElement('div');d.id='escan';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label','Escanear producto');
  d.innerHTML=`<div class="esTop"><button class="esB" aria-label="Cerrar" onclick="escCierra()">${esIc('M6 6l12 12M18 6L6 18')}</button><b>${ESC.ing?'Escanear ingrediente':A.linI!=null?'Escanear alimento':'Agregar a '+esc(A.comida)}</b><button class="esB" id="esLuz" aria-label="Encender la luz" aria-pressed="false" ${ESC.hayLuz?'':'style="visibility:hidden"'} onclick="escLuz()">${esIc('M13 2L4.5 13.5H11L10 22l8.5-11.5H12z')}</button></div>
   <div class="esMed"><div class="esMarco"><i></i><i></i><i></i><i></i><span></span></div><div class="esTip" id="esTip" aria-live="polite">Pon el código de barras dentro del marco</div></div><div class="esPie" id="esPie"></div>`;
  if(ESC.vid)d.prepend(ESC.vid);document.body.appendChild(d);document.documentElement.classList.add('escan');escPinta();escTip()}
const esIc=p=>`<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`;
function escTip(){clearTimeout(ESC.tt);ESC.tt=setTimeout(()=>{const e=document.getElementById('esTip');if(e&&ESC.st==='busca')e.textContent='Acércate un poco, sin reflejos ni dobleces'},7000)}
function escSuelta(){if(ESC.oy){try{const r=ESC.oy.remove();if(r&&r.catch)r.catch(()=>{})}catch(e){}ESC.oy=null}clearTimeout(ESC.t);clearTimeout(ESC.tt);if(ESC.vid){const s=ESC.vid.srcObject;if(s)s.getTracks().forEach(t=>t.stop());ESC.vid=null}}
function escCierra(sin){if(!ESC.on)return;ESC.on=false;escSuelta();const C=_nat();if(C&&!ESC.web)_bs(C).stopScan().catch(()=>{});document.documentElement.classList.remove('escan');const d=document.getElementById('escan');if(d)d.remove();
  /* desde el editor se vuelve al editor; desde «Agregar ingrediente», si no escaneaste nada, sigues buscando */
  if(ESC.ing&&!sin&&(ESC.n||A._escEd))A.buscIng=false;A._escEd=false;if(!sin&&agregando())pintarAli()}
function escAtras(){if(ESC.st==='busca')escCierra();else escOtro()}
async function escLuz(){const C=_nat();if(!C)return;try{ESC.luz=!ESC.luz;await _bs(C)[ESC.luz?'enableTorch':'disableTorch']();const b=document.getElementById('esLuz');if(b){b.classList.toggle('on',ESC.luz);b.setAttribute('aria-pressed',ESC.luz);b.setAttribute('aria-label',ESC.luz?'Apagar la luz':'Encender la luz')}hap('tick')}catch(e){ESC.luz=false}}
async function escLeido(c){c=String(c||'').replace(/\D/g,'');if(!ESC.on||ESC.st!=='busca'||c.length<8)return;const k=++ESC.k;ESC.st='carga';ESC.cod=c;SFX.escaner();vib(30);escPinta();
  const r=await traerCodigo(c);if(!ESC.on||ESC.k!==k)return;
  if(r.a){ESC.a=r.a;ESC.modo='por';ESC.cant=1;ESC.st='listo'}else if(r.manual){ESC.man=r.manual;ESC.st='nuevo'}else ESC.st='red';escPinta()}
async function escTeclea(){const c=String(await dialogo({t:'Escribe los números del código de barras',si:'Buscar',no:'Cancelar',campo:{num:true,max:20}})||'').replace(/\D/g,'');if(!c)return;if(c.length<8){aviso('El código tiene al menos 8 números');return}escLeido(c)}
function escOtro(){ESC.k++;ESC.st='busca';ESC.a=null;const e=document.getElementById('esTip');if(e)e.textContent='Pon el código de barras dentro del marco';escPinta();escTip()}
function escMas(d){const p=ESC.modo==='g'?10:.5;ESC.cant=Math.max(p,Math.min(ESC.modo==='g'?3000:50,Math.round((ESC.cant+d*p)*10)/10));hap('tick');escPinta(true)}
function escModo(m){if(m===ESC.modo)return;const g=ESC.modo==='por'?ESC.cant*ESC.a.pg:ESC.cant;ESC.modo=m;ESC.cant=m==='g'?Math.max(1,Math.round(g)):Math.max(.5,Math.round(g/ESC.a.pg*2)/2);escPinta(true)}
/* agrega y deja la cámara lista para el siguiente */
function escAgrega(){const a=ESC.a;if(!a)return;A.sel={...a};A.modo=ESC.modo;A.cant=ESC.cant;if(ESC.ing)A.buscIng=true;const lista=A.linI!=null&&!ESC.ing;ESC.n++;ESC.ult=a.n;if(lista){escCierra(true);guardarAli();return}guardarAli();escOtro()}
function escCaptura(foto){const m=ESC.man||{n:'',marca:'',kcal:'',p:'',c:'',g:'',az:'',pg:'',codigo:ESC.cod};if(ESC.ing)A.buscIng=true;escCierra(true);A.sel=null;A.manual=m;pintarAli();if(foto)leerTabla()}
function escPinta(quieto){const z=document.getElementById('esPie');if(!z)return;const d=document.getElementById('escan');d.dataset.st=ESC.st;let h='';
  if(ESC.st==='busca')h=`${ESC.n?`<div class="esYa"><span class="grow"><b>✓ ${esc(ESC.ult)}</b><small>${ESC.n===1?'1 producto agregado':ESC.n+' productos agregados'}. Escanea el siguiente</small></span><button class="btn" onclick="escCierra()">Listo</button></div>`:''}<button class="esTec" onclick="escTeclea()">${esIc('M4 6v12M8 6v12M11 6v12M15 6v12M17.5 6v12M20 6v12')}Escribir el código</button>`;
  else if(ESC.st==='carga')h=`<div class="esHoja"><div class="row" style="gap:14px"><span class="esGira"></span><div class="grow"><b>Buscando el producto</b><div class="mut" style="font-size:13px">${esc(ESC.cod)}</div></div></div></div>`;
  else if(ESC.st==='listo'){const a=ESC.a,gr=ESC.modo==='por'?ESC.cant*a.pg:ESC.cant,f=gr/100,v=x=>Math.round(x*f);
    h=`<div class="esHoja"><div class="row" style="gap:14px"><div class="recemo" style="width:60px;height:60px;flex:none">${icoAli(a,44)}</div><div class="grow" style="min-width:0"><b class="esNom">${esc(a.n)}${palomitaAli(a,20)}</b>${a.marca?`<div class="mut" style="font-size:14px">${esc(a.marca)}</div>`:''}</div><button class="x" aria-label="Escanear otro" onclick="escOtro()">✕</button></div>
     <div class="esMac"><div><b>${v(a.kcal)}</b><span>kcal</span></div><div><b style="color:var(--mP)">${v(a.p)} g</b><span>proteína</span></div><div><b style="color:var(--mC)">${v(a.c)} g</b><span>carbos</span></div><div><b style="color:var(--mG)">${v(a.g)} g</b><span>grasa</span></div></div>
     <div class="row" style="gap:10px"><div class="lpm" style="flex:none"><button aria-label="Menos" onclick="escMas(-1)">−</button><b>${ESC.modo==='g'?Math.round(ESC.cant):_nc(ESC.cant)}</b><button aria-label="Más" onclick="escMas(1)">+</button></div><div class="chips grow" style="margin:0;justify-content:flex-end"><button class="${ESC.modo==='por'?'on':''}" onclick="escModo('por')">${esc(a.por)} (${Math.round(a.pg)} g)</button><button class="${ESC.modo==='g'?'on':''}" onclick="escModo('g')">gramos</button></div></div>
     ${etiquetaOK(a)||verificado(vkDe(a))?'':'<div class="mut" style="font-size:12.5px;margin-top:10px">Compara estos números con la etiqueta antes de agregarlo.</div>'}
     <button class="btn" style="margin-top:14px" onclick="escAgrega()">${ESC.ing?'Agregar a la receta':A.linI!=null?'Usar este':'Agregar a '+esc(A.comida)}</button></div>`}
  else if(ESC.st==='nuevo')h=`<div class="esHoja"><b class="esNom">${ESC.man.n?esc(ESC.man.n):'Producto nuevo'}</b><div class="mut" style="font-size:14px;margin:4px 0 14px">${ESC.man.n?'Está en la base, pero sin calorías.':'Todavía no lo tenemos.'} Captúralo una vez y la próxima sale solo.</div>${_nat()?'<button class="btn" onclick="escCaptura(true)">Leer la etiqueta con la cámara</button>':''}<div class="row" style="gap:8px;margin-top:8px"><button class="btn ghost" onclick="escCaptura()">Escribir datos</button><button class="btn ghost" onclick="escOtro()">Escanear otro</button></div></div>`;
  else h=`<div class="esHoja"><b class="esNom">Sin internet</b><div class="mut" style="font-size:14px;margin:4px 0 14px">Este producto no viene guardado en la app, pero puedo leer su etiqueta.</div>${_nat()?'<button class="btn" onclick="escCaptura(true)">Leer la etiqueta con la cámara</button>':''}<button class="btn ghost" style="margin-top:8px" onclick="const c=ESC.cod;escOtro();escLeido(c)">Intentar otra vez</button><div class="row" style="gap:8px;margin-top:8px"><button class="btn ghost" onclick="escCaptura()">Escribir datos</button><button class="btn ghost" onclick="escOtro()">Escanear otro</button></div></div>`;
  z.innerHTML=h;const e=z.lastElementChild;if(!quieto&&e&&ESC.st!=='busca'&&!MOV.poco())movEntra(e,0,40,260)}

// ===== Ingredientes escritos: «200 g de arroz», uno por renglón =====
function ingDe(a,gr,dud){const f=gr/100;return {n:a.n,gr:Math.round(gr),kcal:a.kcal*f,p:a.p*f,c:a.c*f,g:a.g*f,az:(a.az||0)*f,...(dud?{dud:1}:{})}}
/* lo que cambia mucho al cocinarse: en una receta se pesa crudo casi siempre. [cocido, crudo] */
const CRUDO=[['Arroz blanco cocido','Arroz, blanco, grano largo, regular, crudo','Arroz blanco crudo'],['Arroz integral cocido','Arroz, café, grano largo, crudo','Arroz integral crudo'],['Pasta cocida','Pasta, seco','Pasta seca'],['Pasta integral cocida','Pasta integral cruda'],['Lentejas cocidas','Lentejas crudas'],['Garbanzos cocidos','Garbanzos crudos'],['Avena cocida con agua','Avena en hojuelas cruda'],['Pechuga de pollo cocida','Pechuga de pollo cruda'],['Carne molida de res 90/10 cocida','Carne molida de res 90/10 cruda'],['Carne molida de res 80/20 cocida','Carne molida de res 80/20 cruda'],['Carne molida de res cocida','Carne molida de res cruda'],['Salmón cocido','Salmón crudo'],['Papa cocida','Papa cruda']];
const crudoDe=n=>CRUDO.find(x=>x[0]===n||x[1]===n||x[2]===n);
const esCrudo=n=>{const c=crudoDe(n);return !!c&&n!==c[0]};
function aliCrudo(c,crudo){const a=ALI.find(x=>x.n===c[crudo?1:0]);return a&&crudo&&c[2]?{...a,n:c[2]}:a}
function ingCrudo(i,crudo){const x=A.rec.ings[i],c=crudoDe(x.n),a=c&&aliCrudo(c,crudo);if(!a)return;A.rec.ings[i]={...ingDe(a,x.gr),...(x.dud?{dud:1}:{})};hap('tick');pintarAli()}
function ingLeer(t){const si=[],no=[];for(const x of String(t||'').split(/\n|;|,(?!\d)/).map(y=>y.replace(/^[\s•*·–-]+/,'').trim()).filter(Boolean).slice(0,40)){
    const C=leerLin(x),{R,n}=linBusca(C.q);if(!R.length||n>1||norm(C.q).replace(/[^a-zñ]/g,'').length<3){no.push(x);continue}let a=R[0];const q=cantLin(a,C),gr=q.modo==='por'?q.cant*a.pg:q.cant,cr=crudoDe(a.n);if(cr&&!/\b(cocid|hervid|cocinad)/.test(norm(x)))a=aliCrudo(cr,true)||a;if(a.off&&!db.misAli.some(m=>m.n===a.n)){const {off,mx,k,i,...z}=a;db.misAli.push(z)}si.push(ingDe(a,gr,q.dud||(!C.gr&&!C.n)))}
  return {si,no}}
function ingAgregar(){const e=document.getElementById('recTx'),t=e?e.value:A.recTx;if(!String(t||'').trim()){if(e)e.focus();return}const {si,no}=ingLeer(t);A.rec.ings.push(...si);A.recTx=no.join('\n');A.recNo=no.length?no:null;if(si.length){SFX.tap();hap('ok')}pintarAli();
  const f=document.getElementById('recTx');if(f&&no.length)f.focus();if(si.length)aviso(`✓ ${si.length} ingrediente${si.length===1?'':'s'}`)}
function ingGr(i,g){const x=A.rec.ings[i];g=Math.min(5000,Math.max(1,Math.round(+g||0)));if(!x||!x.gr)return;const f=g/x.gr;for(const k of ['kcal','p','c','g','az'])x[k]=(x[k]||0)*f;x.gr=g;delete x.dud;pintarAli()}
/* el borrador no se pierde si cierras la ventana */
function recBorr(){try{return JSON.parse(localStorage.getItem('recBorr')||'null')}catch(e){return null}}
function recGuardaBorr(){const r=A.rec;if(!r||!A.recNueva)return;if(!r.n.trim()&&!r.ings.length&&!(A.recTx||'').trim())return;try{localStorage.setItem('recBorr',JSON.stringify({...r,foto:'',tx:A.recTx||''}))}catch(e){}}
function recTira(){localStorage.removeItem('recBorr')}
function recNuevaAbrir(b){A.rec=b?{...b}:{id:Date.now(),n:'',foto:'',porciones:1,ings:[]};A.recTx=b&&b.tx||'';A.recNo=null;A.ingA=null;delete A.rec.tx;A.recNueva=true;pintarAli()}
function editorReceta(){const r=A.rec,t=totRec(r),pp=r.porciones||1,m=r.min||0;setTimeout(recGuardaBorr,0);
  return `<button class="back" onclick="recGuardaBorr();A.rec=null;pintarAli()">‹ Recetas</button><h2 style="font-size:24px">${A.recNueva?'Nueva receta':'Editar receta'}</h2>
  <div class="row" style="margin-top:12px;gap:14px"><button class="recFoto" aria-label="${r.foto?'Cambiar foto':'Poner foto'}" onclick="A.recF=!A.recF;pintarAli()">${fotoOK(r.foto)?`<img src="${fotoOK(r.foto)}" alt="">`:r.n.trim()?icoComida(r.n,46):'<svg class="ic" style="width:26px;height:26px"><use href="#i-camara"/></svg>'}<small>${r.foto?'Cambiar':'Foto'}</small></button>
   <div class="grow"><label class="mut" for="recN" style="font-size:13px">Nombre</label><input id="recN" maxlength="80" value="${esc(r.n)}" placeholder="Ej. Arroz con pollo" style="margin-top:4px" oninput="A.rec.n=this.value;recGuardaBorr()"></div></div>
  ${A.recF?`<div class="row" style="gap:8px;margin-top:10px"><button class="pill grow" onclick="A.recF=false;elegirFoto(true,subirFoto)">Tomar foto</button><button class="pill grow" onclick="A.recF=false;elegirFoto(false,subirFoto)">Galería</button>${r.foto?`<button class="pill grow" onclick="A.rec.foto='';A.recF=false;pintarAli()">Quitar</button>`:''}</div>`:''}
  <h3 class="recH">Ingredientes${r.ings.length?` <span class="mut">${r.ings.length}</span>`:''}</h3>
  ${r.ings.map((x,i)=>`<div class="recI${A.ingA===i?' ab':''}"><div class="row" style="gap:12px"><span class="lico">${icoComida(x.n,34)}</span><button class="grow recIt" aria-expanded="${A.ingA===i}" onclick="A.ingA=A.ingA===${i}?null:${i};pintarAli()"><b>${esc(x.n)}</b><small${x.dud?' style="color:var(--goldT)"':''}>${x.gr} g${x.dud?', revisa la cantidad':''}</small></button><span class="recK">${Math.round(x.kcal)} <small>kcal</small></span><button aria-label="Quitar ingrediente" class="x" onclick="A.rec.ings.splice(${i},1);A.ingA=null;pintarAli()">✕</button></div>
   ${crudoDe(x.n)?`<div class="recCC" role="group" aria-label="Cómo lo pesaste"><button class="${esCrudo(x.n)?'on':''}" aria-pressed="${esCrudo(x.n)}" onclick="ingCrudo(${i},true)">Crudo</button><button class="${esCrudo(x.n)?'':'on'}" aria-pressed="${!esCrudo(x.n)}" onclick="ingCrudo(${i},false)">Cocido</button></div>`:''}${A.ingA===i?`<div class="row recG"><button aria-label="Menos gramos" onclick="ingGr(${i},${x.gr}-${x.gr>50?10:5})">−</button><label><input type="number" inputmode="decimal" aria-label="Gramos de ${esc(x.n)}" value="${x.gr}" onchange="ingGr(${i},this.value)"><span>g</span></label><button aria-label="Más gramos" onclick="ingGr(${i},${x.gr}+${x.gr>=50?10:5})">+</button></div>`:''}</div>`).join('')}
  <div class="recTx"><textarea id="recTx" rows="${Math.min(8,Math.max(r.ings.length?2:3,(A.recTx||'').split('\n').length))}" aria-label="Escribe tus ingredientes" placeholder="Escribe o pega la lista:&#10;200 g de arroz&#10;2 huevos" oninput="A.recTx=this.value;recGuardaBorr()">${esc(A.recTx||'')}</textarea>${A.recNo?`<div style="font-size:13px;color:var(--goldT);margin:6px 0 0">No encontré ${A.recNo.length===1?'este renglón':'estos renglones'}. Escríbelo de otra forma o búscalo.</div>`:''}<button class="btn" onclick="ingAgregar()">Agregar ingredientes</button></div>
  <div class="row" style="gap:8px;margin-top:8px"><button aria-label="Agregar ingrediente" class="pill grow" onclick="A.buscIng=true;A.q='';A.sel=null;pintarAli()">Buscar uno</button><button class="pill grow" onclick="escIng()">Escanear</button>${MIC?`<button class="pill grow" onclick="dictarComida()">Dictar</button>`:''}</div>
  <h3 class="recH">Rinde y tiempo</h3>
  <div class="row recR"><span class="grow">Porciones</span><div class="lpm"><button aria-label="Menos porciones" onclick="A.rec.porciones=Math.max(1,(A.rec.porciones||1)-1);pintarAli()">−</button><b>${pp}</b><button aria-label="Más porciones" onclick="A.rec.porciones=Math.min(50,(A.rec.porciones||1)+1);pintarAli()">+</button></div></div>
  <div class="chips recMin">${[10,20,30,45,60].map(x=>`<button class="${m===x?'on':''}" onclick="A.rec.min=A.rec.min===${x}?0:${x};pintarAli()">${x===60?'1 h':x+' min'}</button>`).join('')}</div>
  <h3 class="recH">Preparación <span class="mut">opcional</span></h3><textarea id="recPasos" rows="4" style="width:100%" aria-label="Pasos" placeholder="Un paso por renglón:&#10;Pica la verdura.&#10;Cocina 10 minutos." oninput="A.rec.pasos=this.value.split('\\n');recGuardaBorr()">${esc((r.pasos||[]).join('\n'))}</textarea>
  ${A.recNueva?(r.n.trim()||r.ings.length?`<button class="btn ghost" style="margin-top:12px" onclick="recTira();A.rec=null;A.recTx='';pintarAli()">Descartar</button>`:''):`<button class="btn ghost" style="margin-top:12px;color:var(--warnT)" onclick="borrarReceta()">Eliminar receta</button>`}
  <div class="lpie rev recPie"><div class="row" style="align-items:baseline;margin-bottom:10px"><b class="grow" style="font-size:20px">${Math.round(t.kcal/pp)} kcal <span class="mut" style="font-size:13px;font-weight:500">por porción</span></b><span class="mut" style="font-size:13px">P ${Math.round(t.p/pp)} · C ${Math.round(t.c/pp)} · G ${Math.round(t.g/pp)} g</span></div><button class="btn" onclick="guardarReceta()">Guardar receta</button></div>`}
