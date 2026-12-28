(()=>{
const install=document.querySelector('#install'),status=document.querySelector('#offline'),info=document.querySelector('#installHelp')
let promptEvent
const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone
if(standalone)info.textContent='Rêverie открыта как приложение.'
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e;install.hidden=false})
install.onclick=async()=>{if(!promptEvent)return;const p=promptEvent;promptEvent=null;install.hidden=true;await p.prompt()}
window.addEventListener('appinstalled',()=>{info.textContent='Приложение установлено.';install.hidden=true})
const sw=navigator.serviceWorker,bar=el('notice'),line=el('releaseStatus'),apply=el('apply'),manual=el('check'),pane=el('installPane')
let reg,worker,applying=false,checking=false,last=0,muted,activeChanged=false
const installed=el('release').textContent
function announce(w){
 if(!w||applying)return
 worker=w
 const display=v=>{
 if(worker!==w||applying)return
 const title=v?'Доступна Rêverie '+v:'Доступно обновление'
 line.textContent=el('noticeTitle').textContent=title
 apply.hidden=false
 if(muted!==w)bar.hidden=false
 }
 display()
 const channel=new MessageChannel()
 channel.port1.onmessage=e=>{display(e.data);channel.port1.close()}
 try{w.postMessage('REVERIE_VERSION',[channel.port2])}catch{}
}
function watch(){
 const w=reg.installing
 if(!w)return
 line.textContent='Загружаем файлы…'
 w.addEventListener('statechange',()=>{
 if(w.state==='installed'&&sw.controller)announce(w)
 if(w.state==='redundant'&&!applying)line.textContent='Обновление не загрузилось. Проверь подключение.'
 if(w.state==='activated'&&!worker)line.textContent='Установлена версия '+installed
 })
}
async function check(force=false){
 if(!reg||applying||checking)return
 if(reg.waiting||activeChanged){announce(reg.waiting||reg.active);return}
 if(!force&&Date.now()-last<15000)return
 if(!navigator.onLine){line.textContent='Без интернета. Проверим при подключении.';return}
 checking=true;manual.disabled=true;last=Date.now();line.textContent='Проверяем обновления…'
 try{
 await reg.update()
 if(reg.waiting)announce(reg.waiting)
 else if(!reg.installing&&!worker)line.textContent='Установлена последняя версия'
 }catch{line.textContent='Не удалось проверить. Попробуй позже.'}
 finally{checking=false;manual.disabled=false}
}
function report(t){line.textContent=el('noticeTitle').textContent=t}
async function upgrade(){
 if(applying)return
 if(studio.open||craft.open||!ready||busy||uploads||drag||dialog.open||pd.open||gallery.open||!db){
 report(db?'Заверши редактирование и повтори':'Нет доступа к хранилищу. Обновление отложено');return}
 if(!reg.waiting&&!activeChanged){worker=null;bar.hidden=true;apply.hidden=true;return check(true)}
 applying=true;document.body.inert=true;report('Сохраняем доску…')
 try{
 await saveRecord(boardKey,M,true)
 if(activeChanged)return location.reload()
 if(!reg.waiting)throw Error()
 report('Обновляем Rêverie…')
 reg.waiting.postMessage('REVERIE_APPLY')
 setTimeout(()=>{if(applying){document.body.inert=false;applying=false;report('Повтори обновление или открой приложение заново')}},12000)
 }catch{document.body.inert=false;applying=false;report('Обновление отложено. Проверь свободное место.')}
}
el('later').onclick=()=>{muted=worker;bar.hidden=true}
el('now').onclick=apply.onclick=upgrade
manual.onclick=()=>check(true)
if(!sw){status.textContent='Офлайн-режим недоступен';manual.disabled=true;return}
const controlled=!!sw.controller
sw.addEventListener('controllerchange',()=>{
 if(applying){location.reload();return}
 if(controlled||worker){activeChanged=true;announce(sw.controller)}
})
sw.register('./sw.js',{scope:'./',updateViaCache:'none'}).then(r=>{
 reg=r;reg.addEventListener('updatefound',watch);watch()
 sw.ready.then(()=>{status.textContent='Можно работать офлайн'})
 if(reg.waiting)announce(reg.waiting)
 else if(!reg.installing)check()
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()})
 window.addEventListener('online',()=>check(true))
 window.addEventListener('pageshow',()=>check())
}).catch(()=>{status.textContent='Офлайн-режим недоступен';line.textContent='Проверка недоступна'})
})()
