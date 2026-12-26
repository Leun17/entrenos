// Repzo web: lo único distinto a la app de Android. Se carga al final y solo en la web; www/ queda igual para las dos.
document.documentElement.classList.add('web');
/* Mientras no exista la sincronización, la web nunca escribe tu respaldo ni tus puntos: una copia atrasada podría borrar lo del celular */
subirRespaldo=async()=>false;
subirMisStats=async()=>{};
syncPerfilPublico=async()=>{};
sincronizarCuenta=async()=>{const a=fbAuth();if(!a||sincronizarCuenta.va||db.cuentaUid===a.uid)return;sincronizarCuenta.va=true;
  try{const m=await infoRespaldo(),vacio=!db.registros.length&&db.comidas.length<=3;
    if(m&&vacio){aviso('Trayendo tus datos…');aplicarRespaldo(await bajarRespaldo());db.bienvenida=true;db.cuentaUid=a.uid;save();await restaurarPerfilCuenta(a.uid);if(S.view==='prefs'&&db.prefsHecho)S.view='nutricion';render();aviso('✓ Ya están tus datos')}
    else if(m)restaurarRespaldo();
    else{db.cuentaUid=a.uid;save()}}
  catch(e){aviso(msgErr(e))}finally{sincronizarCuenta.va=false}};
tarjetaRespaldo=()=>`<div class="card"><h2><svg class="ic"><use href="#i-nube"/></svg> Repzo web de prueba</h2><div class="mut" style="font-size:13px;margin-top:4px">Lo que anotes aquí se queda en este navegador: todavía no pasa a tu celular ni cambia tu respaldo.</div>${fbAuth()?`<button class="btn ghost" style="margin-top:12px" onclick="restaurarRespaldo()">Traer los datos de mi cuenta</button>`:'<div class="mut" style="font-size:13px;margin-top:8px">Entra con tu correo en Social para traer una copia de tus datos.</div>'}</div>`;
/* La web se actualiza sola: nunca ofrecer el APK */
buscarActualizacion=async manual=>{if(manual)aviso('La web se actualiza sola al abrirla')};
/* El botón o gesto de atrás del navegador hace lo mismo que en Android */
history.replaceState({r:0},'');history.pushState({r:1},'');
addEventListener('popstate',e=>{if(e.state&&e.state.r===1)return;if(atras())history.pushState({r:1},'');else history.back()});
/* pedir al navegador que no borre los datos por falta de espacio */
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
if(S.view==='ajustes')render();
