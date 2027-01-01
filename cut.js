function cutTool(o){
 if(o.deco||o.text||o.src==null)return
 const b=document.createElement('button');b.textContent='✂ Вырезать';b.className='on';b.onclick=()=>openCut(o);edit.prepend(b)
}
function openCut(o){
 const box=el('cutBox'),pad=el('cutCanvas'),g=pad.getContext('2d'),hint=el('cutHint'),width=el('cutWidth')
 const demo=typeof o.src==='number',im=demo?sheet:imgs[o.src]
 if(!im?.naturalWidth)return msg('Фото ещё загружается')
 const w=im.width/(demo?4:1),h=im.height/(demo?2:1),layer=document.createElement('canvas'),p=layer.getContext('2d',{willReadFrequently:true})
 layer.width=w;layer.height=h
 const original=()=>p.drawImage(im,demo?o.src%4*w:0,demo?Math.floor(o.src/4)*h:0,w,h,0,0,w,h)
 let mode='lasso',steps=[],redo=[],stroke,pan,zoom=1,x,y,V,Ht,saving=false,pen=false
 const fingers=new Map(),buttons=box.querySelectorAll('[data-cut]')
 function resetView(){
 V=pad.clientWidth;Ht=pad.clientHeight
 let d=Math.min(2,devicePixelRatio);pad.width=V*d;pad.height=Ht*d
 zoom=Math.min((V-24)/w,(Ht-24)/h);x=(V-w*zoom)/2;y=(Ht-h*zoom)/2;drawCut()
 }
 function paintPath(ctx,a,live=false){
 ctx.beginPath();ctx.moveTo(...a.pts[0]);for(let q of a.pts)ctx.lineTo(...q)
 if(a.mode==='lasso'){
 if(live){ctx.lineWidth=4/zoom;ctx.strokeStyle='#fff';ctx.stroke();ctx.lineWidth=2/zoom;ctx.strokeStyle='#84283f';ctx.stroke()}
 else{ctx.closePath();ctx.globalCompositeOperation='destination-in';ctx.fill('evenodd')}
 }else{
 ctx.lineCap=ctx.lineJoin='round';ctx.lineWidth=a.size
 if(a.pts.length===1)ctx.lineTo(a.pts[0][0]+.01,a.pts[0][1])
 if(a.mode==='erase')ctx.globalCompositeOperation='destination-out'
 else ctx.strokeStyle=ctx.createPattern(source,'no-repeat')
 ctx.stroke()
 }
 }
 const source=document.createElement('canvas');source.width=w;source.height=h;original();source.getContext('2d').drawImage(layer,0,0)
 function apply(a){p.save();paintPath(p,a);p.restore()}
 function replay(){p.clearRect(0,0,w,h);original();steps.forEach(apply);drawCut()}
 function drawCut(){
 g.setTransform(pad.width/V,0,0,pad.height/Ht,0,0);g.clearRect(0,0,V,Ht);g.save();g.translate(x,y);g.scale(zoom,zoom)
 g.drawImage(layer,0,0)
 if(stroke?.mode==='lasso')paintPath(g,stroke,true)
 g.restore()
 el('cutUndo').disabled=!steps.length;el('cutRedo').disabled=!redo.length;el('cutApply').disabled=!steps.length||saving
 }
 function tool(k){
 mode=k;buttons.forEach(b=>b.classList.toggle('on',b.dataset.cut===k))
 width.hidden=!['erase','restore'].includes(mode)
 hint.textContent={lasso:'Обведи объект. Контур замкнётся, когда отпустишь.',erase:'Проведи по лишним участкам.',restore:'Проведи по краю, чтобы вернуть часть фото.',pan:'Перемещай фото. Двумя пальцами можно менять масштаб.'}[k]
 }
 buttons.forEach(b=>b.onclick=()=>tool(b.dataset.cut))
 const point=e=>{let r=pad.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
 const world=([u,v])=>[(u-x)/zoom,(v-y)/zoom]
 function moveView(){
 const [a,b=a]=fingers.values(),u=(a[0]+b[0])/2,v=(a[1]+b[1])/2,d=Math.hypot(a[0]-b[0],a[1]-b[1])||1
 if(pan){let z=Math.max(.02,Math.min(50,zoom*d/pan.d));x=u-(pan.u-x)*z/zoom;y=v-(pan.v-y)*z/zoom;zoom=z}
 pan={u,v,d};drawCut()
 }
 pad.onpointerdown=e=>{
 if(saving||pen||e.button!==0)return
 if(e.pointerType==='pen'){pen=true;fingers.clear();stroke=null;replay()}
 pad.setPointerCapture(e.pointerId);fingers.set(e.pointerId,point(e));pan=null
 if(fingers.size>1||mode==='pan'){stroke=null;replay();moveView();return}
 stroke={mode,size:+width.value/zoom,pts:[world(point(e))]}
 if(mode!=='lasso')apply(stroke);drawCut()
 }
 pad.onpointermove=e=>{
 if(!fingers.has(e.pointerId))return
 fingers.set(e.pointerId,point(e))
 if(!stroke){moveView();return}
 let last=stroke.pts.at(-1),q=world(point(e))
 stroke.pts.push(q)
 if(mode!=='lasso')apply({...stroke,pts:[last,q]})
 drawCut()
 }
 function end(e){
 if(!fingers.delete(e.pointerId))return
 if(e.pointerType==='pen')pen=false
 pan=null
 if(stroke&&e.type==='pointerup'&&(stroke.mode!=='lasso'||stroke.pts.length>=3)){
 steps.push(stroke);redo=[]
 }
 stroke=null;replay()
 }
 pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=end
 pad.onwheel=e=>{e.preventDefault();let [u,v]=point(e),[a,b]=world([u,v]);zoom=Math.max(.02,Math.min(50,zoom*Math.exp(-e.deltaY*.003)));x=u-a*zoom;y=v-b*zoom;drawCut()}
 el('cutFit').onclick=resetView
 el('cutUndo').onclick=()=>{if(steps.length)redo.push(steps.pop());replay()}
 el('cutRedo').onclick=()=>{if(redo.length)steps.push(redo.pop());replay()}
 el('cutCancel').onclick=()=>{if(!saving)box.close()}
 box.oncancel=e=>{if(saving)e.preventDefault()}
 el('cutApply').onclick=async()=>{
 if(saving||stroke||!steps.length)return
 const data=p.getImageData(0,0,w,h).data
 let l=w,t=h,r=-1,b=-1
 for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(data[(j*w+i)*4+3]){l=Math.min(i,l);t=Math.min(j,t);r=Math.max(i,r);b=Math.max(j,b)}
 if(r<=l||b<=t){hint.textContent='Выделение пустое. Нажми «Назад» и повтори.';return}
 saving=true;box.inert=true
 try{
 let out=document.createElement('canvas'),dw=out.width=r-l+1,dh=out.height=b-t+1
 out.getContext('2d').drawImage(layer,l,t,dw,dh,0,0,dw,dh)
 const blob=await new Promise(ok=>out.toBlob(ok,'image/png')),src=crypto.randomUUID()
 if(!blob||!db)throw Error()
 let url=URL.createObjectURL(blob),result
 try{result=await loadImage(url)}finally{URL.revokeObjectURL(url)}
 await saveRecord(src,blob)
 let border=o.frame?Math.min(o.w,o.h)*.032:0,k=(o.cut?Math.min:Math.max)((o.w-2*border)/w,(o.h-2*border)/h)
 let dx=(l+dw/2-w/2)*k,dy=(t+dh/2-h/2)*k,a=rad(o)
 let item={...o,x:o.x+dx*Math.cos(a)-dy*Math.sin(a),y:o.y+dx*Math.sin(a)+dy*Math.cos(a),w:dw*k,h:dh*k,src,frame:false,tape:false,cut:true}
 let copy=el('cutCopy').checked
 const next=copy?[...M.items,item]:M.items.map(v=>v===o?item:v)
 await saveRecord(boardKey,{...M,items:next,changed:Date.now()},true)
 imgs[src]=result;transparent.set(result,true);remember();M.items=next;box.close();select(item);draw()
 }catch{hint.textContent='Не удалось сохранить. Проверь свободное место.'}finally{saving=false;box.inert=false}
 }
 box.showModal();tool(mode);resetView()
 let observer=new ResizeObserver(resetView);observer.observe(pad)
 box.onclose=()=>{observer.disconnect();layer.width=source.width=pad.width=0}
}
