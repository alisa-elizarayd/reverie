(()=>{
const install=document.querySelector('#install'),status=document.querySelector('#offline'),info=document.querySelector('#installHelp')
let promptEvent
const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone
if(standalone)info.textContent='Rêverie открыта как приложение.'
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e;install.hidden=false})
install.onclick=async()=>{if(!promptEvent)return;const p=promptEvent;promptEvent=null;install.hidden=true;await p.prompt()}
window.addEventListener('appinstalled',()=>{info.textContent='Приложение установлено.';install.hidden=true})
if('serviceWorker' in navigator){
 navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).then(reg=>{
 const check=()=>{if(reg.waiting)status.textContent='Обновление готово. Закрой все окна Rêverie и открой снова.'}
 reg.addEventListener('updatefound',()=>reg.installing?.addEventListener('statechange',check))
 navigator.serviceWorker.ready.then(()=>{status.textContent='Можно работать офлайн';check()})
 reg.installing?.addEventListener('statechange',e=>{if(e.target.state==='redundant'&&!reg.active)status.textContent='Не удалось сохранить приложение офлайн. Обнови страницу при подключении к сети.'})
 }).catch(()=>status.textContent='Офлайн-режим недоступен')
}else status.textContent='Офлайн-режим недоступен'
})()
