// Repzo web: lo único distinto a la app de Android. Se carga al final y solo en la web; www/ queda igual para las dos.
document.documentElement.classList.add('web');
/* Si hay otra pestaña de Repzo abierta, esta toma lo que aquella guarde: así una pestaña vieja no pisa a la nueva */
addEventListener('storage',e=>{if(e.key===null||(e.key===KEY&&!e.newValue)||(e.key==='fbAuth'&&!e.newValue)){location.reload();return}if(e.key!==KEY)return;
  try{const n=JSON.parse(e.newValue);Object.keys(db).forEach(k=>delete db[k]);Object.assign(db,n);if(!sincOcupado()&&!['coach','chat','grupo'].includes(S.view))render()}catch(x){}});
/* Al cerrar sesión no se quedan tus datos en una computadora que quizá no es tuya */
cerrarSesion=()=>SINC.alto?salir():confirmar('¿Cerrar sesión?','Tus datos se quitan de este navegador y siguen guardados en tu cuenta.',async()=>{aviso('Guardando tus cambios…');
  let bien=false;for(let i=0;i<3&&!bien;i++){bien=await sincronizar();if(!bien)await new Promise(r=>setTimeout(r,1200))}
  if(bien){localStorage.clear();location.reload();return}
  if(await dialogo({t:'No se guardaron tus últimos cambios',m:'Puedes cerrar sesión de todos modos: tus datos se quedan en este navegador para no perderlos.',si:'Cerrar sesión',no:'Cancelar'}))salir()});
/* La web se actualiza sola: nunca ofrecer el APK */
buscarActualizacion=async manual=>{if(manual)aviso('La web se actualiza sola al abrirla')};
/* El botón o gesto de atrás del navegador hace lo mismo que en Android */
history.replaceState({r:0},'');history.pushState({r:1},'');
addEventListener('popstate',e=>{if(e.state&&e.state.r===1)return;if(atras())history.pushState({r:1},'');else history.back()});
/* pedir al navegador que no borre los datos por falta de espacio */
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
if(S.view==='ajustes')render();
