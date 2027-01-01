const $=s=>document.querySelector(s),el=id=>$('#'+id),c=$('canvas'),ctx=c.getContext('2d'),panel=el('panel'),edit=el('edit'),dialog=$('dialog'),imgs={},sheet=new Image
let M,sel=null,historyBack=[],future=[],db,scale=1,X=0,Y=0,W,H,drag,hand=false,focusMode=false,timer,ready=false
const paths={shade:'M15 5A7 7 0 1 1 4 14M17 11A7 7 0 1 1 3 11A7 7 0 1 1 17 11M11 20Q20 24 21 13',paste:'M8 5H4V22H20V5H16M8 3H16V8H8ZM8 14H16M12 10V18',decor:'M10 3Q10 11 2 12Q10 13 10 21Q11 13 18 12Q11 11 10 3ZM19 2V8M16 5H22',rename:'M4 16L16 4Q18 2 21 6L8 19L3 20Z M14 6L18 10',undo:'M9 4L3 10L9 16M3 10H15Q22 10 21 19',redo:'M15 4L21 10L15 16M21 10H9Q2 10 3 19',save:'M12 3V16M7 11L12 16L17 11M3 15V21H21V15',more:'M5 12h.2M12 12h.2M19 12h.2',add:'M12 3V21M3 12H21',label:'M4 7V4H20V7M12 4V20M8 20H16',layout:'M3 3H11V13H3ZM15 3H21V8H15ZM3 17H11V21H3ZM15 12H21V21H15Z',bg:'M12 2A10 10 0 1 0 12 22C18 22 10 15 17 15Q23 15 22 10Q21 3 12 2M7 10h1M11 6h1M16 8h1M6 15h1',hand:'M7 13V6a1.7 1.7 0 0 1 3.4 0v5V4a1.7 1.7 0 0 1 3.4 0v7V5.5a1.7 1.7 0 0 1 3.4 0V12V9a1.7 1.7 0 0 1 3.4 0v6Q20 22 14 22H12Q8 22 3 13Q2 9 7 13Z',minus:'M5 12H19',plus:'M5 12H19M12 5V19',fit:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',view:'M2 12Q12 -3 22 12Q12 27 2 12ZM15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12',trash:'M3 6H21M9 6V3H15V6M5 6L6 21H18L19 6M10 10V17M14 10V17',copy:'M8 8H21V21H8ZM4 16H3V3H16V4',up:'M3 9L12 4L21 9L12 14ZM3 13L12 18L21 13M3 17L12 22L21 17',rotate:'M4 9A9 9 0 1 1 4 16M4 3V9H10',frame:'M3 3H21V21H3ZM6 6H18V16H6Z'}
function icon(k){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path stroke-width="'+(k==='more'?3.5:1.75)+'" d="'+paths[k]+'"/></svg>'}
for(let k in paths)if(el(k)){el(k).insertAdjacentHTML(k==='rename'?'beforeend':'afterbegin',icon(k));if(el(k).title)el(k).ariaLabel=el(k).title}
function msg(t){el('msg').textContent=t;el('msg').hidden=false;clearTimeout(timer);timer=setTimeout(()=>el('msg').hidden=true,2500)}
function demo(){let a=[[0,177,200,289,321,-6,1],[4,193,502,296,293,3,0],[7,1052,480,265,341,5,1],[3,998,167,278,263,7,0],[2,690,232,354,438,2,1],[1,396,196,213,268,-2,0],[6,855,558,242,242,-6,1],[5,479,552,310,230,-3,1]]
return {title:'Моя жизнь мечты',bg:'#f5f2eb',items:[...a.map(([src,x,y,w,h,r,frame],i)=>({src,x,y,w,h,r,frame,tape:i===0||i===3||i===7})),{x:529,y:367,w:382,h:151,r:-5,text:'My dream life',style:0,color:'#422523',paper:true}]}}
const rad=o=>o.r*Math.PI/180
function half(o){let a=Math.abs(Math.cos(rad(o))),b=Math.abs(Math.sin(rad(o)));return [(o.w*a+o.h*b)/2,(o.h*a+o.w*b)/2]}
function bounds(){let l=Infinity,r=-Infinity,t=l,b=r;for(let o of M.items){let [u,v]=shadeBounds(o,...half(o));l=Math.min(l,o.x-u);r=Math.max(r,o.x+u);t=Math.min(t,o.y-v);b=Math.max(b,o.y+v)}return M.items.length?[l-23,t-26,r-l+46,b-t+52]:[0,0,1200,700]}
function fitAll(){let [x,y,w,h]=bounds(),mobile=W<=760,left=focusMode?0:mobile?4:108,bottom=focusMode?0:mobile?146:54;scale=Math.max(.005,Math.min((W-left-10)/w,(H-bottom-8)/h));X=(W+left)/2-(x+w/2)*scale;Y=(H-bottom*.77)/2-(y+h/2)*scale;draw()}
function resize(){W=c.clientWidth;H=c.clientHeight;c.width=W*Math.min(devicePixelRatio,2);c.height=H*Math.min(devicePixelRatio,2);fitAll()}
const shadePanel=el('shadePanel'),maskCanvas=document.createElement('canvas'),transparent=new WeakMap()
function containsAlpha(d){for(let i=3;i<d.length;i+=4)if(d[i]<255)return true;return false}
function alphaOf(im){
 if(!transparent.has(im)){
 let tmp=document.createElement('canvas');tmp.width=im.width;tmp.height=im.height;let g=tmp.getContext('2d');g.drawImage(im,0,0)
 transparent.set(im,containsAlpha(g.getImageData(0,0,tmp.width,tmp.height).data));tmp.width=0}
 return transparent.get(im)
}
function clearEdges(data,w,h){
 let q=new Uint32Array(w*h),used=new Uint8Array(w*h),i=0,n=0,changed=false
 function visit(k){if(used[k])return;used[k]=1;let p=k*4,m=Math.min(data[p],data[p+1],data[p+2]);if(data[p+3]&&m<225)return
 if(data[p+3]){data[p+3]=Math.round(data[p+3]*Math.max(0,249-m)/24);changed=true}q[n++]=k}
 for(let x=0;x<w;x++){visit(x);visit((h-1)*w+x)}
 for(let y=0;y<h;y++){visit(y*w);visit(y*w+w-1)}
 while(i<n){let k=q[i++];if(k%w)visit(k-1);if(k%w<w-1)visit(k+1);if(k>=w)visit(k-w);if(k<w*(h-1))visit(k+w)}
 return changed
}
async function stripWhite(o){
 let im=imgs[o.src],tmp=document.createElement('canvas'),w=tmp.width=im.width,h=tmp.height=im.height,g=tmp.getContext('2d')
 g.drawImage(im,0,0);let pix=g.getImageData(0,0,w,h)
 if(!clearEdges(pix.data,w,h))return msg('Белого фона у края нет')
 g.putImageData(pix,0,0)
 try{let blob=await new Promise(r=>tmp.toBlob(r)),url=URL.createObjectURL(blob),res=await loadImage(url);URL.revokeObjectURL(url)
 if(!M.items.includes(o))return
 let key=Date.now()+'-'+Math.random();imgs[key]=res;transparent.set(res,true)
 if(db){let t=db.transaction('data','readwrite');t.objectStore('data').put(blob,key);t.onabort=()=>msg('Не удалось сохранить вырезку')}
 remember();Object.assign(o,{src:key,frame:false,cut:true});select(o);persist();msg('Фон убран · можно отменить')
 }catch{msg('Не удалось обработать фото')}
}
function defaultShade(o){return {enabled:!!(o.paper||o.deco||(!o.text&&!o.cut)),dx:0,dy:4,blur:8,opacity:22,zoom:100,color:'#392210'}}
function shadeBounds(o,u,v){
 let a=o.shade||defaultShade(o),k=a.zoom/100,p=2*a.blur+(o.tape?24*k:0)
 return a.enabled?[Math.max(u,u*k+Math.abs(a.dx)+p),Math.max(v,v*k+Math.abs(a.dy)+p)]:[u,v]
}
function paint(g,o){
 let a=o.shade||defaultShade(o)
 if(a.enabled&&a.opacity&&!o.shade&&!o.deco){
 let d=Math.hypot(g.getTransform().a,g.getTransform().b)
 g.save();g.shadowColor='#39221038';g.shadowBlur=8*d;g.shadowOffsetY=4*d
 if(o.frame||o.paper){g.translate(o.x,o.y);g.rotate(rad(o));g.fillStyle='#fffefa';g.fillRect(-o.w/2,-o.h/2,o.w,o.h)}
 else {bodyPaint(g,o);g.restore();return}
 g.restore()
 }else if(a.enabled&&a.opacity){
 let d=Math.hypot(g.getTransform().a,g.getTransform().b),k=a.zoom/100,w=o.w+10,h=o.h+(o.tape?48:10)
 let res=Math.min(d*k,2048/Math.max(w,h))
 maskCanvas.width=Math.max(1,Math.ceil(w*res));maskCanvas.height=Math.max(1,Math.ceil(h*res))
 let m=maskCanvas.getContext('2d');m.scale(maskCanvas.width/w,maskCanvas.height/h);bodyPaint(m,{...o,x:w/2,y:h/2,r:0})
 let shift=g.canvas.width+Math.ceil(d*(Math.abs(o.x)+Math.abs(o.y)+k*(w+h)+a.blur*4))+Math.abs(g.getTransform().e)+64
 g.save();g.translate(o.x-shift/d,o.y);g.rotate(rad(o));g.shadowColor=a.color+Math.round(a.opacity*2.55).toString(16).padStart(2,'0');g.shadowBlur=a.blur*d;g.shadowOffsetX=shift+a.dx*d;g.shadowOffsetY=a.dy*d
 g.drawImage(maskCanvas,-w*k/2,-h*k/2,w*k,h*k);g.restore()
 }
 bodyPaint(g,o)
}
function shadeUI(o){
 if(!shadePanel.hidden){shadePanel.hidden=true;return}
 panel.hidden=true;let a={...(o.shade||defaultShade(o))};shadePanel.hidden=false
 let dirty=false
 function apply(){if(!dirty)remember();dirty=true;o.shade={...a};persist();sync()}
 function sync(){el('shadeOn').checked=a.enabled;el('shadeColor').value=a.color
 for(let input of shadePanel.querySelectorAll('input[type=range]')){let key=input.name,v=key==='blur'?100-a.blur*2:key==='opacity'?100-a.opacity:a[key];input.value=v;input.previousElementSibling.textContent=v+(['dx','dy'].includes(key)?' px':'%')}}
 el('shadeOn').onchange=e=>{a.enabled=e.target.checked;apply()}
 el('shadeColor').oninput=e=>{a.color=e.target.value;a.enabled=true;apply()}
 for(let input of shadePanel.querySelectorAll('input[type=range]'))input.oninput=()=>{let v=+input.value,key=input.name;a[key]=key==='blur'?(100-v)/2:key==='opacity'?100-v:v;a.enabled=true;apply()}
 el('shadeReset').onclick=()=>{a=defaultShade(o);apply()}
 for(let b of shadePanel.querySelectorAll('[data-preset]'))b.onclick=()=>{let [dx,dy,blur,opacity,zoom]=b.dataset.preset.split(',').map(Number);Object.assign(a,{dx,dy,blur,opacity,zoom,enabled:true});apply()}
 el('shadeDone').onclick=()=>shadePanel.hidden=true
 sync()
}

function bodyPaint(g,o){
g.save();g.translate(o.x,o.y);g.rotate(rad(o));let w=o.w,h=o.h;if(o.art){artDraw(g,o);g.restore();return}if(o.deco){sticker(g,o.deco,w,h);g.restore();return}
if(o.frame||o.paper){g.fillStyle=o.paper?(['#fffaf0','#fffaf0','#fffaf0','#f7d8d6','#f8eab7','#cfe1d1','#dde3fa','#e7d8c6'][o.theme]||'#fffaf0'):'#fffefa';g.fillRect(-w/2,-h/2,w,h);g.shadowColor='transparent'}
if(o.text){
let lines=o.text.split('\n'),family=fonts[o.style];g.font=family;if(o.style===10||o.style===15)lines=lines.map(t=>t.toUpperCase());if(o.style===14)lines=lines.map(t=>Array.from(t).join(' '));let s=Math.min((w-18)/Math.max(1,...lines.map(t=>g.measureText(t).width)),h*(o.paper?.5:.84)/(lines.length*110));g.fillStyle=o.color;g.textAlign='center';g.textBaseline='middle';g.save();g.translate(0,o.paper&&!o.theme?-h*.065:0);g.scale(s,s);lines.forEach((v,i)=>{let y=(i-(lines.length-1)/2)*112,b=g.measureText(v).width
if(o.style===11){g.strokeStyle=o.color;g.lineWidth=2;g.strokeText(v,0,y);return}
if(o.style===12){g.save();g.globalAlpha=.22;g.fillText(v,5,y+6);g.restore()}
if(o.style===13)g.fillRect(-b/2,y+48,b,4)
if(o.style===15){g.save();g.globalAlpha=.24;g.fillRect(-b/2-5,y-23,b+10,60);g.restore()}
g.fillText(v,0,y)});g.restore()
if(o.paper&&!o.theme){g.scale(w/382,h/151);g.strokeStyle='#912d3b';g.lineWidth=2.7;g.lineCap='round';g.stroke(new Path2D('M-108 43 Q-38 34 31 42 M68 42Q46 18 42 36Q40 46 69 57C104 24 82 22 68 42 M90 44Q107 44 122 48'))}
}else{
let demo=typeof o.src==='number',im=demo?sheet:imgs[o.src],p=o.frame?Math.min(w,h)*.032:0,dw=w-p*2,dh=h-p*2
if(im?.naturalWidth){let iw=im.width/(demo?4:1),ih=im.height/(demo?2:1),k=Math.max(dw/(iw-(demo?6:0)),dh/(ih-(demo?6:0))),sw=dw/k,sh=dh/k;
if(o.cut){let z=Math.min(dw/iw,dh/ih);dw=z*iw;dh=z*ih;sw=iw;sh=ih}g.drawImage(im,(demo?o.src%4*iw:0)+(iw-sw)/2,(demo?Math.floor(o.src/4)*ih:0)+(ih-sh)/2,sw,sh,-dw/2,-dh/2,dw,dh)}
if(o.tape){g.translate(0,-h/2);g.rotate(-.08);g.fillStyle='#ddc9a7cb';g.fillRect(-w*.195,-12,w*.39,28);g.fillStyle='#fff4';for(let j=0;j<20;j+=3)g.fillRect(-w*.195,j-10,w*.39,.55)}
}g.restore()}
function boardTransform(g,s,x,y){g.translate(x,y);g.scale(s,s)}
function render(g,s,x,y,width,height,light=M.light){g.fillStyle=M.bg;g.fillRect(0,0,width,height);backdrop(g,width,height,x,y,s,M.pattern);g.save();boardTransform(g,s,x,y);M.items.forEach(o=>paint(g,o));g.restore();if(light)atmosphere(g,catalog.get(light.art).n,light.alpha,width,height,light.angle)}
function draw(){if(!M)return;let g=ctx;g.setTransform(c.width/W,0,0,c.height/H,0,0);render(g,scale,X,Y,W,H)
if(sel&&!focusMode){g.save();boardTransform(g,scale,X,Y);g.translate(sel.x,sel.y);g.rotate(rad(sel));g.strokeStyle='#882c43';g.lineWidth=2/scale;g.strokeRect(-sel.w/2,-sel.h/2,sel.w,sel.h);g.fillStyle='white';for(let x of [-1,1])for(let y of [-1,1]){g.beginPath();g.arc(x*sel.w/2,y*sel.h/2,6/scale,0,7);g.fill();g.stroke()}g.restore()}
el('zoom').textContent=Math.round(scale*100)+'%';$('#rename span').textContent=M.title;el('undo').disabled=!historyBack.length;el('redo').disabled=!future.length}
function remember(){historyBack.push(JSON.stringify(M));if(historyBack.length>80)historyBack.shift();future=[]}
function persist(){draw();if(!db)return;try{let t=db.transaction('data','readwrite');M.changed=Date.now();t.objectStore('data').put(M,boardKey);t.onabort=()=>msg('Не удалось сохранить доску')}catch{msg('Сохранение недоступно')}}
function change(fn,fit=false){remember();fn();select(null);if(fit)fitAll();persist()}
function back(a,b){if(!a.length)return;b.push(JSON.stringify(M));M=JSON.parse(a.pop());select(null);fitAll();persist()}
el('undo').onclick=()=>back(historyBack,future);el('redo').onclick=()=>back(future,historyBack)
function select(o){shadePanel.hidden=true;sel=o;edit.hidden=!o;edit.replaceChildren();if(o){let btn=(k,title,f)=>{let b=document.createElement('button');b.innerHTML=icon(k);b.title=b.ariaLabel=title;b.onclick=f;edit.append(b)}
let mod=f=>()=>{remember();f();persist()}
if(o.text)btn('rename','Изменить текст',()=>write(o))
btn('minus','Уменьшить',mod(()=>size(o,.9)));btn('plus','Увеличить',mod(()=>size(o,1.1)));btn('rotate','Повернуть на 5°',mod(()=>o.r+=5));if(!o.deco){let frame=()=>{remember();if(o.text)o.paper=!o.paper;else o.frame=!o.frame;select(o);persist()};btn('frame','Включить или убрать рамку',frame);let b=edit.lastChild;b.className=(o.text?o.paper:o.frame)?'active':'';b.append(o.text?'Бумага':'Рамка');b.setAttribute('aria-pressed',!!b.className);if(!o.text){btn('decor','Скотч на фото',mod(()=>o.tape=!o.tape))}}btn('shade','Настроить тень',()=>shadeUI(o));edit.lastChild.append('Тень');edit.insertBefore(edit.lastChild,edit.firstChild);
if(typeof o.src==='string'){btn('frame','Убрать белый фон от краёв',()=>stripWhite(o));edit.lastChild.textContent='Убрать белый фон'}
btn('up','На передний план',mod(()=>{M.items.splice(M.items.indexOf(o),1);M.items.push(o)}));btn('copy','Копия',mod(()=>{let n={...o,x:o.x+30,y:o.y+30};M.items.push(n);select(n)}));btn('trash','Удалить',()=>change(()=>M.items.splice(M.items.indexOf(o),1)));studioTools(o);cutTool(o)}draw()}
function size(o,k){if(Math.min(o.w,o.h)*k>12&&Math.max(o.w,o.h)*k<15000){o.w*=k;o.h*=k}}
function menu(id,rows){let close=!panel.hidden&&panel.dataset.id===id;panel.hidden=close;panel.dataset.id=id;panel.scrollTop=0;panel.replaceChildren();select(null);if(close)return
for(let [name,fn,col,kind,pattern] of rows){let b=document.createElement('button');b.textContent=name;if(kind)preview(b,kind);if(pattern){let t=document.createElement('canvas');t.width=100;t.height=62;let u=t.getContext('2d');u.fillStyle=col;u.fillRect(0,0,100,62);backdrop(u,100,62,0,0,.8,pattern);t.style.borderRadius='6px';b.prepend(t)}else if(col)b.insertAdjacentHTML('afterbegin','<span class="swatch" style="background:'+col+'"></span>');b.onclick=()=>{panel.hidden=true;fn()};panel.append(b)}}
const surfaces=[
 ['Лён','#f5f2eb'],['Белый','#ffffff'],['Пудра','#efdedd'],['Шалфей','#dce1d7'],['Какао','#675049'],['Графит','#292829'],
 ['Бордо','#652738'],['Небо','#dce8f4'],['Сирень','#e6dff0'],['Масло','#fff1bb'],['Хвоя','#244941'],['Полночь','#192031'],
 ['Точки','#f8f5ed','dots'],['Тетрадь','#fffdf7','lines'],['Миллиметровка','#e4ecee','grid'],['Шотландка','#f6e2d9','checks'],['Матча','#e0e8d3','matcha'],['Морская полоска','#faf6ec','stripe'],['Рассвет','#f8d1c5','dawn'],['Сумерки','#817196','night']]
function backdrop(g,w,h,x,y,s,key){
 if(!key)return
 if(key==='dawn'||key==='night'){
 let a=g.createLinearGradient(0,0,w,h)
 ;(key==='dawn'?['#c2d7ee','#f7d8d1','#ffefc7']:['#252348','#775e83','#e2a590']).forEach((c,i)=>a.addColorStop(i/2,c))
 g.fillStyle=a;g.fillRect(0,0,w,h);return}
 let t=document.createElement('canvas'),u=t.getContext('2d');t.width=t.height=96
 if(key==='dots'){u.fillStyle='#aa9787';u.beginPath();u.arc(48,48,4,0,7);u.fill()}
 if(key==='lines'||key==='grid'){u.fillStyle='#668aa563';u.fillRect(0,0,96,3);if(key==='grid')u.fillRect(0,0,3,96)}
 if(key==='stripe'){u.fillStyle='#527b9b44';u.fillRect(0,0,40,96)}
 if(key==='checks'||key==='matcha'){u.fillStyle=key==='checks'?'#9e344939':'#45733535';u.fillRect(0,0,48,96);u.fillRect(0,0,96,48)}
 let step=Math.max(4,(key==='dots'?19:32)*s)
 g.save();g.translate(x%step,y%step);g.scale(step/96,step/96);g.fillStyle=g.createPattern(t,'repeat');g.fillRect(-96,-96,w*96/step+192,h*96/step+192);g.restore()
}
const ornaments=[
 ['Бант','bow','M-5 -3Q-48 -48 -42 -10Q-45 18 -6 3L-32 40L-18 33L-10 42L0 5L17 43L20 30L34 35L6 2Q48 18 42 -14Q45 -48 5 -4Z','#922b48'],
 ['Месяц','moon','M24 -40A44 44 0 1 0 40 27Q-20 27 24 -40Z','#dfa94c'],
 ['Бабочка','fly','M0 -7C-72 -86 -44 18 -22 5C-52 40 -9 49 0 9C10 50 51 39 22 5C47 17 70 -87 0 -7Z','#7599af'],
 ['Клевер','leaf','M0 -9C-42 -52 44 -55 8 -6C52 -48 57 42 8 6C51 49 -46 53 -5 7C-49 48 -54 -48 0 -9Z','#48704a'],
 ['Корона','crown','M-44 -25L-17 -5L0 -39L17 -5L44 -25L33 26H-33ZM-34 31H34V39H-34Z','#c1984e'],
 ['Молния','bolt','M7 -44L-33 9L-6 7L-14 44L34 -13L9 -10L24 -44Z','#e7a74f'],
 ['Поцелуй','kiss','M-46 0Q-10 -30 0 -16Q12 -30 46 0Q0 57 -46 0M-30 2Q0 10 30 2Q0 -4 -30 2','#b93651'],
 ['Скрепка','clip','M-18 25V-20C-18 -49 22 -49 22 -20V24C22 49 -8 49 -8 24V-19C-8 -31 10 -31 10 -19V23','#707781',5],
 ['Петля','loop','M0 39C-87 -15 -29 -69 0 -24C29 -70 87 -14 0 39Z','#902439',4],
 ['Росчерк','underline','M-44 10Q-20 -20 44 -17Q-20 0 -32 29Q0 8 39 10','#8e3246',4],
 ['Стрелка','arrow','M-42 30Q-9 -52 39 -5M17 0L42 -3L35 -34','#4c403a',4],
 ['Облако','cloud','M-29 24C-53 24 -49 -10 -27 -10C-23 -42 19 -44 26 -11C53 -13 52 24 30 24Z','#d4e5ef']]
function extraSticker(g,k){
 let row=ornaments.find(x=>x[1]===k);if(!row)return false
 let [,,d,color,line]=row,p=new Path2D(d)
 g.lineJoin=g.lineCap='round';g.lineWidth=line?line+3:6;g.strokeStyle='#fffaf1';g.stroke(p)
 if(line){g.strokeStyle=color;g.lineWidth=line;g.stroke(p)}else{g.fillStyle=color;g.fill(p,'evenodd')}
 return true
}
function moreLayouts(style,items){
 let n=items.length,cols=Math.ceil(Math.sqrt(n*(W<=760?.7:1.55))),rows=Math.ceil(n/cols)
 items.forEach((o,i)=>{
 let j=i%cols,k=Math.floor(i/cols),a=2*Math.PI*i/n
 let w=240,h=260,x=j*264,y=k*284,r=0
 if(style===7){x+=(k%2)*130;y=k*268}
 if(style===8){w=224;h=224;x=j*236;y=k*236}
 if(style===9){w=300;h=220;x=(i%2)*294;y=Math.floor(i/2)*244;r=i%2?5:-5}
 if(style===10){let radius=Math.max(29,n*3.1);x=radius*16*Math.sin(a)**3;y=-radius*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a));w=h=174;r=9*Math.sin(a)}
 if(style===11){let big=i%5===0,slot=(i-1)%5,group=Math.floor(i/5);w=big?452:218;h=big?452:218;x=big?226:577+(slot%2)*234;y=group*468+(big?226:109+Math.floor(slot/2)*234)}
 if(style===12){x=j*261;y=k*342+60*Math.sin(j*1.6);r=8*Math.cos(j*1.6)}
 Object.assign(o,{x,y,w,h,r})
 })
 if(!n)return
 let l=Math.min(...items.map(o=>o.x-o.w/2)),r=Math.max(...items.map(o=>o.x+o.w/2)),t=Math.min(...items.map(o=>o.y-o.h/2)),b=Math.max(...items.map(o=>o.y+o.h/2))
 for(let o of items){o.x+=529-(l+r)/2;o.y+=367-(t+b)/2}
}

el('bg').onclick=()=>menu('bg',surfaces.map(([n,col,key])=>[n,()=>change(()=>{M.bg=col;M.pattern=key}),col,null,key]))
el('more').onclick=()=>menu('more',[['Мои доски',()=>el('library').click()],['Вернуть пример',()=>change(()=>M=demo(),true)],['Обновления и установка',()=>el('installPane').showModal()],['Очистить доску',()=>change(()=>{M.items=[];delete M.light},true)]])
function arrange(style,items=M.items.filter(o=>!o.deco&&!o.text)){if(style>2)return custom(style,items);let n=items.length,cols=Math.ceil(Math.sqrt(n*(W<=760?.64:1.55))),gap=style===0?10:style===1?0:-14
items.forEach((o,i)=>{let j=i%cols,k=Math.floor(i/cols);let ratio=o.h/o.w;o.w=285;o.h=o.cut?Math.min(325,285*ratio):325;if(o.cut)o.w=o.h/ratio;o.x=j*(285+gap)+142;o.y=k*(325+gap)+162;o.r=style===2?Math.random()*18-9:0;if(style===2){o.x+=Math.random()*30;o.y+=Math.random()*30}})}
el('layout').onclick=()=>menu('layout',[...['Сетка','Вплотную','Вразброс','Фотолента','Каскад','Вокруг центра','Веер','Кирпичики','Квадраты','Диптихи','Сердце','Обложка','Волна'].map((n,i)=>[n,()=>change(()=>arrange(i),true)]),['Перемешать фото',()=>change(()=>{let pics=M.items.filter(o=>!o.text&&!o.deco);for(let i=pics.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));for(let key of ['src','cut','frame'])[pics[i][key],pics[j][key]]=[pics[j][key],pics[i][key]]}})]])
function write(o,title=false){let a=$('textarea'),f=el('font'),color=$('[type=color]');$('h2').textContent=title?'Название доски':'Подпись';a.value=title?M.title:o?.text||'';a.maxLength=title?55:200;f.value=f.options[o?.style||0].value;color.value=o?.color||'#41242c';$('.row').hidden=title;let theme=el('theme'),sample=el('sample');theme.hidden=sample.hidden=title;theme.selectedIndex=o?(o.paper?o.theme||0:1):0
function design(){return {text:a.value.trim()||'My dream life',style:f.selectedIndex,color:color.value,theme:theme.selectedIndex,paper:theme.selectedIndex!==1}}
function update(){let g=sample.getContext('2d');g.clearRect(0,0,640,200);paint(g,{...design(),x:320,y:100,w:420,h:166,r:-3})}
for(let node of [theme,a,f,color])node.oninput=update;update();dialog.showModal();a.focus();a.select()
$('form').onsubmit=e=>{e.preventDefault();let v=a.value.trim();if(!v)return;dialog.close();remember();if(title)M.title=v.replace(/\s+/g,' ');else{let item=o||{x:(W/2-X)/scale,y:(H*.45-Y)/scale,w:382,h:151,r:-5};if(!o){activate();M.items.push(item)};Object.assign(item,design());select(item)}persist()}}
el('rename').onclick=()=>write(null,true);el('label').onclick=()=>write()
el('add').onclick=()=>el('files').click();el('files').onchange=async e=>{await upload([...e.target.files]);e.target.value=''}
function loadImage(src){return new Promise((ok,no)=>{let i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=src})}
async function upload(files){if(el('cutBox').open||studio.open||craft.open||gallery.open||!ready)return;uploads++;try{await ingest(files)}finally{uploads--}}
async function ingest(files){if(!files.length)return;let list=[];for(let file of files){let url=URL.createObjectURL(file);try{let im=await loadImage(url),tmp=document.createElement('canvas'),s=Math.min(1,2400/Math.max(im.width,im.height));tmp.width=Math.max(8,im.width*s);tmp.height=Math.max(8,im.height*s);tmp.getContext('2d').drawImage(im,0,0,tmp.width,tmp.height);let cut=containsAlpha(tmp.getContext('2d').getImageData(0,0,tmp.width,tmp.height).data);let src=(crypto.randomUUID?.()||Date.now()+'-'+Math.random()),blob=await new Promise(r=>tmp.toBlob(r,cut||file.type==='image/png'?'image/png':'image/webp',.94)),u=URL.createObjectURL(blob);imgs[src]=await loadImage(u);transparent.set(imgs[src],cut);URL.revokeObjectURL(u);if(db){let t=db.transaction('data','readwrite');t.objectStore('data').put(blob,src);t.onabort=()=>msg('Не удалось сохранить фото')}list.push({src,w:285,h:285*tmp.height/tmp.width,r:0,frame:!cut,cut})}catch{msg('Не удалось открыть фото')}finally{URL.revokeObjectURL(url)}}
if(!list.length)return;activate();remember();if(list.length>1)arrange(2,list);else {let obj=list[0];size(obj,Math.min(1,W*.75/(scale*obj.w),H*.55/(scale*obj.h)));Object.assign(obj,{x:(W/2-X)/scale,y:(H*.45-Y)/scale})}
if(list.length>1&&M.items.length){let [x,y,w]=bounds();for(let o of list){o.x+=x+w+40;o.y+=y}}
M.items.push(...list);if(list.length>1||M.items.length===1)fitAll();select(list.length===1?list[0]:null);persist()}
document.ondragover=e=>e.preventDefault();document.ondrop=e=>{e.preventDefault();upload([...e.dataTransfer.files])};
const points=new Map(),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),point=e=>({x:e.clientX-c.getBoundingClientRect().left,y:e.clientY-c.getBoundingClientRect().top})
function local(o,p){let x=(p.x-X)/scale-o.x,y=(p.y-Y)/scale-o.y,a=rad(o);return {x:Math.abs(x*Math.cos(a)+y*Math.sin(a))-o.w/2,y:Math.abs(y*Math.cos(a)-x*Math.sin(a))-o.h/2}}
function zoom(k,x=W/2,y=H/2){let z=Math.max(.005,Math.min(8,scale*k));X=x-(x-X)*z/scale;Y=y-(y-Y)*z/scale;scale=z;draw()}
c.onpointerdown=e=>{if(!ready)return;panel.hidden=true;let p=point(e);points.set(e.pointerId,p);c.setPointerCapture(e.pointerId)
if(points.size>1){let [a,b]=points.values();drag={pinch:true,d:dist(a,b)||1,x:(a.x+b.x)/2,y:(a.y+b.y)/2};return}
let o=null,corner=false;if(!hand&&!focusMode){if(sel){let q=local(sel,p);corner=Math.hypot(q.x,q.y)*scale<19}o=corner?sel:[...M.items].reverse().find(t=>{let q=local(t,p);return q.x<=0&&q.y<=0})}
select(o);drag={p,o,corner,x:o?o.x:X,y:o?o.y:Y,w:o?.w,h:o?.h}}
c.onpointermove=e=>{if(!points.has(e.pointerId)||!drag)return;let p=point(e);points.set(e.pointerId,p);let d=drag
if(d.pinch){let [a,b]=points.values();if(!b)return;let x=(a.x+b.x)/2,y=(a.y+b.y)/2,l=dist(a,b)||1;X+=x-d.x;Y+=y-d.y;zoom(l/d.d,x,y);Object.assign(d,{x,y,d:l});return}
let dx=p.x-d.p.x,dy=p.y-d.p.y;if(!d.moved&&Math.hypot(dx,dy)<3)return
if(!d.moved&&d.o)remember();d.moved=true
if(d.corner){let mid={x:X+d.x*scale,y:Y+d.y*scale};d.o.w=d.w;d.o.h=d.h;size(d.o,dist(mid,p)/Math.max(1,dist(mid,d.p)))}else if(d.o){d.o.x=d.x+dx/scale;d.o.y=d.y+dy/scale}else{X=d.x+dx;Y=d.y+dy}draw()}
c.onpointerup=c.onpointercancel=e=>{points.delete(e.pointerId);drag=null;persist()}
c.onwheel=e=>{e.preventDefault();let p=point(e);zoom(Math.exp(-e.deltaY*.003),p.x,p.y)}
el('fit').onclick=el('zoom').onclick=fitAll;el('plus').onclick=()=>zoom(1.2);el('minus').onclick=()=>zoom(1/1.2)
el('hand').onclick=()=>{hand=!hand;el('hand').classList.toggle('on',hand);c.style.cursor=hand?'grab':'default';select(null)}
el('view').onclick=el('exit').onclick=()=>{select(null);focusMode=!focusMode;document.body.classList.toggle('focus',focusMode);el('exit').hidden=!focusMode;resize()}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#shadePanel,#edit'))shadePanel.hidden=true;if(!e.target.closest('#panel,#bg,#layout,#more,#decor'))panel.hidden=true})
document.onkeydown=e=>{if(el('cutBox').open||studio.open||craft.open||gallery.open||dialog.open||pd.open||el("installPane").open)return;if(e.key==='Escape'){panel.hidden=true;if(focusMode)el('exit').click();select(null)}if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){e.preventDefault();el(e.shiftKey?'redo':'undo').click()}if(sel&&['Backspace','Delete'].includes(e.key))change(()=>M.items.splice(M.items.indexOf(sel),1))}
el('save').onclick=()=>{if(!M.items.length)return msg('Добавь фото или текст');let [x,y,w,h]=bounds(),out=document.createElement('canvas'),s=3200/Math.max(w,h);out.width=Math.ceil(w*s);out.height=Math.ceil(h*s);render(out.getContext('2d'),s,-x*s,-y*s,out.width,out.height);out.toBlob(b=>{if(!b)return msg('Не удалось создать PNG');let a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=M.title+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)})}
function read(id){return new Promise((ok,no)=>{let req=db.transaction('data').objectStore('data').get(id);req.onsuccess=()=>ok(req.result);req.onerror=no})}
const fonts=['italic 100px Georgia,serif','100px Georgia,serif','100px Arial,sans-serif','100px "Snell Roundhand","Segoe Script",cursive','bold 100px "Courier New",monospace','italic 100px Palatino,"Times New Roman",serif','900 100px "Arial Black",Arial,sans-serif','bold italic 100px Georgia,serif','100px Didot,"Bodoni MT","Times New Roman",serif','bold 100px "Marker Felt","Comic Sans MS",cursive']
fonts.push('bold 100px Georgia,serif','bold 100px Arial,sans-serif','italic 100px Georgia,serif','bold italic 100px Arial,sans-serif','100px Georgia,serif','bold 100px monospace')
function activate(){if(hand)el('hand').click();if(focusMode)el('exit').click();panel.hidden=true}
const pd=el('pasteDialog'),box=el('pasteBox')
function fallback(){if(!pd.open)pd.showModal();box.replaceChildren();box.focus()}
el('cancelPaste').onclick=()=>pd.close()
el('pick').onclick=()=>{pd.close();el('files').click()}
box.oninput=()=>box.replaceChildren()
async function accept(files){if(!files.length){fallback();box.dataset.tip="Скопируй именно фото и вставь сюда";return}if(pd.open)pd.close();box.replaceChildren();await upload(files)}
function images(data){
let files=Array.from(data?.files||[]).filter(f=>!f.type||f.type.startsWith('image/'))
if(!files.length)files=Array.from(data?.items||[]).filter(t=>t.kind==='file'&&t.type.startsWith('image/')).map(t=>t.getAsFile()).filter(Boolean)
if(!files.length){let html=data?.getData?.('text/html')||'',m=html.match(/<img[^>]+src=["']data:(image\/(?:png|jpeg|webp|gif));base64,([A-Za-z0-9+/=]+)["']/i);if(m)try{files.push(new Blob([Uint8Array.from(atob(m[2]),c=>c.charCodeAt(0))],{type:m[1]}))}catch{}}
return files
}
document.onpaste=e=>{if(el('cutBox').open||studio.open||craft.open||gallery.open||dialog.open||el("installPane").open)return;e.preventDefault();accept(images(e.clipboardData))}
el('paste').onclick=async()=>{try{let contents=await navigator.clipboard.read(),files=[];for(let item of contents){let t=item.types.find(t=>t==='image/png')||item.types.find(t=>/^image\//.test(t));if(t)files.push(await item.getType(t));else if(item.types.includes('text/html')){let html=await (await item.getType('text/html')).text();files.push(...images({getData:()=>html}))}}await accept(files)}catch{fallback()}}
const types=[['Кнопка · вишня','pin'],['Кнопка · золото','gold'],['Малярный скотч','tape'],['Розовый скотч','rose'],['Скотч в клетку','check'],['Сердце','heart'],['Искры','star'],['Ромашка','flower'],['Звезда','seal'],...ornaments.map(x=>x.slice(0,2))]
function dims(k){if(k==='underline')return [196,44];return ['tape','rose','check'].includes(k)?[160,38]:['gold','pin'].includes(k)?[46,46]:[96,96]}
function sticker(g,k,w,h){
g.save();g.scale(w/100,h/100);if(extraSticker(g,k)){g.restore();return}
function dot(x,y,r,color){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=color;g.fill()}
if(k==='pin'||k==='gold'){let a=g.createRadialGradient(-15,-18,1,0,0,46);[k==='pin'?['#ffede5','#db5154','#8e142d','#490d1b']:['#fffbd9','#e9c570','#b57933','#633a15']].flat().forEach((v,i)=>a.addColorStop([0,.2,.77,1][i],v));dot(0,0,46,a)}
else if(['tape','rose','check'].includes(k)){
g.globalAlpha=.84;g.beginPath();g.moveTo(-50,-48);for(let y=-45;y<=48;y+=3)g.lineTo(-49+Math.sin(y*21),y);for(let y=48;y>=-48;y-=3)g.lineTo(49+Math.cos(y*13),y);g.closePath();g.fillStyle=k==='rose'?'#dca09f':'#e5d2af';g.fill();g.clip();g.shadowColor='transparent';g.fillStyle='#fffc';g.globalAlpha=.15;for(let i=-49;i<50;i+=3)g.fillRect(-50,i,100,1);if(k==='check'){g.fillStyle='#96434b';g.globalAlpha=.38;for(let i=-50;i<50;i+=10)g.fillRect(i,-50,5,100);for(let j=-50;j<50;j+=40)g.fillRect(-50,j,100,20)}}
else if(k==='flower'){for(let i=0;i<9;i++){g.rotate(Math.PI*2/9);g.beginPath();g.ellipse(0,26,10,21,0,0,7);g.fillStyle='#fff9eb';g.fill()}dot(0,0,15,'#edb444')}
else{g.fillStyle=k==='star'?'#d59c44':'#96263d';g.strokeStyle='#fffaf1';g.lineJoin='round';g.lineWidth=7;let p=new Path2D(k==='heart'?'M0 39C-87 -15 -29 -69 0 -24C29 -70 87 -14 0 39Z':k==='star'?'M-8 -44Q-5 -5 26 1Q-5 5 -8 44Q-13 6 -44 1Q-11 -6 -8 -44M29 -43Q30 -25 44 -24Q30 -21 29 -6Q26 -22 14 -24Q28 -26 29 -43':'M0 -43L12 -14L44 -12L19 9L26 42L0 23L-28 41L-18 9L-43 -13L-12 -14Z');g.stroke(p);g.shadowColor='transparent';g.fill(p)}
g.restore()}
function preview(b,k){let pic=document.createElement('canvas');pic.width=150;pic.height=93;let g=pic.getContext('2d'),[w,h]=dims(k),s=Math.min(134/w,80/h);g.translate(75,46);g.rotate(-.08);sticker(g,k,w*s,h*s);b.prepend(pic)}
function custom(style,items){if(style>=7)return moreLayouts(style,items);
let n=items.length,cols=Math.ceil(Math.sqrt(n*(W<=760?.7:1.55))),ys=Array(cols).fill(0)
items.forEach((o,i)=>{let j=i%cols,t=i/Math.max(1,n-1)-.5,ratio=Math.min(1.7,Math.max(.55,o.h/o.w));o.r=0;o.w=260;o.h=260*ratio
if(style===3){o.h=290;o.x=140+i*272;o.y=300}
if(style===4){j=ys.indexOf(Math.min(...ys));o.x=j*272+140;o.y=ys[j]+o.h/2;ys[j]+=o.h+12}
if(style===5){let a=2*Math.PI*i/n-Math.PI/2,r=Math.max(330,n*49);o.x=529+1.23*r*Math.cos(a);o.y=367+r*Math.sin(a);o.h=300;o.r=Math.cos(a)*7}
if(style===6){o.x=529+t*Math.max(300,(n-1)*176);o.y=315+470*t*t;o.h=345;o.r=48*t}
})}

let boardKey='board',busy=false,uploads=0
const gallery=el('gallery'),list=el('boards'),note=el('galleryNote'),nameField=el('boardName')
function saveRecord(id,record,active=false){
 return new Promise((ok,no)=>{
 const tx=db.transaction('data','readwrite'),data=tx.objectStore('data')
 if(record)data.put(record,id)
 if(active)data.put(id,'lastBoard')
 tx.oncomplete=ok;tx.onabort=no
 })
}
function previewBoard(){
 let canvas=document.createElement('canvas');canvas.width=400;canvas.height=240
 let [x,y,w,h]=bounds(),s=Math.min(380/w,220/h)
 render(canvas.getContext('2d'),s,200-(x+w/2)*s,120-(y+h/2)*s,400,240)
 return canvas.toDataURL('image/jpeg',.78)
}
async function loadPhotos(m){
 let loaded={}
 for(let o of m.items){
 if(typeof o.src!=='string')continue
 if(!loaded[o.src]){
 let blob=await read(o.src)
 if(!blob)throw Error('photo missing')
 let u=URL.createObjectURL(blob)
 try{loaded[o.src]=await loadImage(u)}finally{URL.revokeObjectURL(u)}
 }
 if(o.cut===undefined){o.cut=alphaOf(loaded[o.src]);if(o.cut)o.frame=false}
 }
 for(let src of new Set(m.items.flatMap(o=>[o.asset,...(o.pics||[])]))){if(typeof src==='string'&&!loaded[src])loaded[src]=await getBlobImage(src)}
 return loaded
}
function allBoards(){
 return new Promise((ok,no)=>{
 const req=db.transaction('data').objectStore('data').openCursor(IDBKeyRange.bound('board','board;')),rows=[]
 req.onerror=no;req.onsuccess=()=>{
 let cur=req.result
 if(!cur)return ok(rows)
 if(cur.key==='board'||cur.key.startsWith('board:'))rows.push([cur.key,cur.value])
 cur.continue()
 }
 })
}
async function openBoard(key,fresh){
 if(busy)return
 if(key===boardKey){gallery.close();return}
 busy=true;note.textContent='Открываю…'
 try{
 const next=fresh||await read(key),loaded=await loadPhotos(next)
 await saveRecord(key,fresh,true)
 for(let id of Object.keys(imgs))delete imgs[id]
 Object.assign(imgs,loaded)
 boardKey=key;M=next;historyBack=[];future=[];drag=null;points.clear()
 activate();select(null);fitAll();gallery.close()
 }catch{note.textContent='Не удалось открыть доску. Текущая доска сохранена.'}
 finally{busy=false}
}
function createBoard(copy){
 let title=nameField.value.trim()||(copy?'Копия · '+M.title:'Доска '+(list.children.length+1))
 const next=copy?structuredClone(M):{bg:'#f5f2eb',items:[]}
 next.title=title.slice(0,55);next.changed=Date.now()
 return openBoard('board:'+crypto.randomUUID(),next)
}
el('newBoard').onsubmit=e=>{e.preventDefault();createBoard(false)}
el('cloneBoard').onclick=()=>createBoard(true)
el('closeGallery').onclick=()=>{if(!busy)gallery.close()}
gallery.oncancel=e=>{if(busy)e.preventDefault()}
el('library').onclick=async()=>{
 if(!db||!ready)return msg('Хранилище недоступно')
 if(uploads||busy)return msg('Дождись загрузки фото')
 panel.hidden=true;select(null);nameField.value='';list.replaceChildren()
 busy=true;note.textContent='Открываю коллекцию…';gallery.showModal()
 try{
 if(!sheet.complete)await sheet.decode().catch(()=>{})
 M.cover=previewBoard()
 await saveRecord(boardKey,M)
 const rows=await allBoards()
 rows.sort(([a,x],[b,y])=>Number(b===boardKey)-Number(a===boardKey)||(y.changed||0)-(x.changed||0))
 for(let [key,m] of rows){
 let card=document.createElement('button'),pic=document.createElement('div'),title=document.createElement('b'),meta=document.createElement('small')
 card.className='boardCard';card.setAttribute('aria-current',key===boardKey?'true':'false')
 pic.style.backgroundColor=m.bg
 if(m.cover&&m.items.length){let img=document.createElement('img');img.src=m.cover;img.alt='';pic.append(img)}
 else pic.textContent=m.items.length?'Rêverie':'Чистый холст'
 title.textContent=m.title;meta.textContent=(key===boardKey?'Открыта · ':'')+'Объектов — '+m.items.length
 card.append(pic,title,meta);card.onclick=()=>openBoard(key);list.append(card)
 }
 note.textContent='На этом устройстве · '+rows.length
 }catch{note.textContent='Не удалось сохранить доску. Проверь свободное место.';return}
 finally{busy=false;el('newBoard').inert=!list.children.length}
}
async function init(){
 M=demo();resize();sheet.onload=()=>{draw();if(studio.open)showCards()};sheet.src='photos.webp'
 document.body.inert=true
 try{
 db=await new Promise((ok,no)=>{let req=indexedDB.open('reverie-1',1);req.onupgradeneeded=()=>req.result.createObjectStore('data');req.onsuccess=()=>ok(req.result);req.onerror=no})
 let key=await read('lastBoard')||'board',m=await read(key)
 if(m){Object.assign(imgs,await loadPhotos(m));M=m;boardKey=key}
 else if(key!=='board')throw Error('Missing board')
 }catch{db=null;msg('Хранилище недоступно. Скачай PNG')}
 document.body.inert=false;ready=true;resize();window.onresize=resize
}
