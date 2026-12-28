// All studio objects use the board coordinate system. IDs are stable across releases.
const studio=el('studio'), craft=el('craft'), catalog=new Map(), buckets=['Все','Избранное','Недавние','Мои стикеры','Наборы','Канцелярия','Скотч','Романтика','Ботаника','Винтаж','Бумага','Рисунки','Фотоплёнка','Хром и Y2K','Мелочи','Буквы','Свет']
const atlas=Array.from({length:5},(_,i)=>{let im=new Image;im.onload=()=>{if(ready)draw();if(studio.open)showCards();if(craft.open)refreshCraft()};im.src='atlas'+i+'.webp';return im})
const putArt=(id,name,cat,kind,w,h,extra={})=>catalog.set(id,{id,name,cat,kind,w,h,...extra})
const names=[
 'Капучино|Круассан|Вишни|Клубника|Духи|Очки|Камера|Наушники|Чемодан|Паспорт|Помада|Серьги|Пионы|Книги|Пуанты|Зеркало',
 'Ромашка|Эвкалипт|Лаванда|Гипсофила|Лепестки роз|Гербарий|Клевер|Олива|Полевые цветы|Кленовый лист|Голубая бабочка|Монарх|Космея|Роза|Мак|Жасмин',
 'Атласный бант|Бархатная лента|Жемчуг|Кружево|Салфетка|Отпечаток губ|Кулон|Ключик|Медальон|Шёлковая роза|Скрепка|Золотая скрепка|Зажим|Булавка|Стеклянная кнопка|Прищепка',
 'Хром-звезда|Сердце|Голограмма|Стразы|Диско-шар|Перламутр|Стекло|Ртуть|Смайл|Сатурн|Марка Италия|Марка Париж|Открытка|Сургуч|Конверт|Люверс',
 'Штемпель|Кинобилет|Посадочный|Билет на поезд|Газета|Чек|Карта Рима|Библиотека|Рваный край|Крафт|Мятая бумага|Страница книги|Фотобумага|Пергамент|Блокнот|Стикер']
names.forEach((s,i)=>s.split('|').forEach((name,j)=>{
 const n=i*16+j,cat=n<16?14:n<32?8:n<42?7:n<48?5:n<58?13:n===63?5:n<72?9:10
 let w=cat===10?320:cat===5?92:cat===9?210:164
 putArt('p'+n,name,cat,cat===10?'paper':'cut',w,w,{n})
}))
function collection(key,names,cat,kind,w,h){names.split('|').forEach((name,n)=>putArt(key+n,name,cat,kind,w,h,{n}))}
collection('s','Пружина|Скоба|Нить',5,'metal',220,45)
collection('t','Глянец|Матовый|Рваный|Старинный|Газетный|Кружевной|Горошек|Gingham|Цветочный|Шахматы|Голография|Рукописный',6,'tape',218,52)
collection('b','Калька|Нотная бумага|Этикетка|В клетку|Кремовая',10,'paper',320,194)
collection('d','Овал|Двойная линия|Стрелка|Сердечко|Звёздочка|Галочка|Восклицание|Каракули|Рамочка|Маркер|Карандаш|Зачёркивание',11,'ink',175,110)
collection('f','Полароид|Плёнка × 3|Негатив|Контакты × 4|Дата|Фото-уголки',12,'film',280,325)
collection('l','Окно|Жалюзи|Пальмы|Ветви|Лучи|Призма|Пятна света|Блики воды|Золотой час|Проектор|Засветка|Блик объектива|Пыль и царапины',16,'light',250,150)
collection('m','Журнальные|Монохром|Хром|Пастель',15,'letters',375,108)
for(let [name,id] of types){let [w,h]=dims(id);putArt('old-'+id,name,(['pin','gold','clip'].includes(id)?5:['rose','check','tape'].includes(id)?6:['flower','leaf','fly'].includes(id)?8:7),'old',w,h,{old:id})}
const kits=[
 ['Paris café','p0 p1 p59 p69 p43'],['Гербарий','p17 p20 p26 p72 t2'],['Балет','p14 p32 p34 p35 p9'],['Dolce vita','p2 p5 p23 p58 p66'],['Y2K','p48 p52 p57 p56 t10'],['Письмо','p61 p62 p64 p42 p33'],['Книжный клуб','p13 p71 p18 p73 p40'],['Фотолаборатория','p6 p65 p47 p68 t4']]
kits.forEach(([name,ids],n)=>putArt('k'+n,name,4,'kit',210,150,{ids:ids.split(' ')}))
const solid=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
function photoPiece(g,n,x=-50,y=-50,w=100,h=100){
 const im=atlas[n>>4];if(!im?.naturalWidth)return
 let q=im.width/4;g.drawImage(im,n%4*q+1,(n>>2)%4*q+1,q-2,q-2,x,y,w,h)
}
function rand(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
function pathLine(g,d,c,line){g.strokeStyle=c;g.lineWidth=line;g.lineJoin=g.lineCap='round';g.stroke(new Path2D(d))}
function gradient(g,colors,x=-50,y=-50,u=50,v=50){let a=g.createLinearGradient(x,y,u,v);colors.forEach((c,i)=>a.addColorStop(i/(colors.length-1),c));return a}
function ribbon(g,n){
 const R=rand(192)
 g.save();g.beginPath();g.moveTo(-50,-48)
 for(let y=-48;y<=48;y+=4)g.lineTo(-50+R()*3,y)
 for(let y=48;y>=-48;y-=4)g.lineTo(50-R()*3,y)
 g.closePath();g.clip()
 let fill=['#ffffff4d','#fffbeaca','#dfc8a9e3','#c794528f','#eee4ce','#faf5eba8','#b76d80','#faddd4','#f4e3ba','#fff',gradient(g,['#86d5f3','#f7b7ef','#fff7a4','#abdfef','#caaaf2']),'#eee6da'][n]
 solid(g,fill,-50,-50,100,100)
 if(n===0){solid(g,'#ffffffaa',-50,-42,100,3);solid(g,gradient(g,['#fff0','#fff9','#fff0','#fff5']),-50,-50,100,100)}
 if(n===4||n===11){g.scale(.25,1);g.font=n===4?'14px Georgia':'italic 21px cursive';g.fillStyle='#594532';for(let i=-25;i<50;i+=24)g.fillText(n===4?'JOURNAL    Paris   •   Edition du matin    La vie est belle':'rêverie   ·   la vie en rose   ·   rêve encore',-210,i)}
 if(n===5){for(let j=-50;j<50;j+=50)photoPiece(g,35,j,-84,50,168)}
 if(n===7||n===9)for(let i=-6;i<6;i++)for(let j=-2;j<2;j++)solid(g,n===7?['#ffffff00','#b638502f','#aa254b75'][(i&1)+(j&1)]:(i+j)%2?'#302729':'#fff',i*9,j*25,9,25)
 if(n===6||n===8)for(let i=-4;i<=4;i++)for(let j=-1;j<=1;j++){
 let x=i*14+(j%2)*6,y=j*29
 if(n===8)photoPiece(g,28,x-6,y-21,12,42)
 else{g.fillStyle='#fff9ee';g.beginPath();g.ellipse(x,y,1.5,6,0,0,7);g.fill()}}
 for(let i=0;i<100;i++)solid(g,'#fff2',R()*100-50,R()*100-50,R()*27,.45)
 g.restore()
}
const strokes=[
'M40 -29C17 -55 -48 -31 -46 7C-43 50 42 46 46 3Q48 -36 -16 -37',
'M-43 8Q0 -7 45 4M-38 20Q-11 9 29 15',
'M-45 24Q-20 -47 41 -18M27 -36L44 -18L31 2',
'M0 42C-80 -9 -28 -68 0 -18C34 -76 72 -5 0 42Z',
'M-26 39L3 -42L26 40L-41 -12L42 -11Z',
'M-40 1L-14 32L42 -34','M0 -38L-4 14M-5 33L-4 36',
'M-45 23Q-10 -64 -24 4T4 4T24 -4T44 10',
'M-41 37L-44 -33L42 -36L44 33L-44 38',
'M-42 6L42 -6','M-45 11Q-16 -7 45 -12','M-44 -26L42 25M-41 33L37 -29']
function caption(g,o,w,h){
 if(!o.words)return
 const lines=o.words.split('\n');g.save();g.textAlign='center';g.textBaseline='middle'
 g.font=['italic 100px Georgia','100px Georgia','bold 100px Arial','100px monospace','100px "Snell Roundhand",cursive'][o.face||0]
 const k=Math.min(w/Math.max(1,...lines.map(s=>g.measureText(s).width)),h/(lines.length*120))
 g.scale(k,k);g.fillStyle=o.ink||'#552333';lines.forEach((s,i)=>g.fillText(s,0,(i-(lines.length-1)/2)*114));g.restore()
}
function letters(g,o,n){
 let R=rand(o.seed||181),chars=Array.from(o.words||'DREAM'),a=chars.length,cols=Math.min(a,12),rows=Math.ceil(a/cols),cw=o.w/cols,ch=o.h/rows
 let palette=[['#7f253b','#e6c8a2','#252421','#bf6549','#f9ebce','#345459'],['#211f1e','#fffdf4','#626366','#dfd9cf'],[],['#e1c4d2','#c0d0e7','#f7e6a4','#ccd8b3']][n]
 chars.forEach((v,i)=>{
 if(!v.trim())return
 let row=Math.floor(i/cols),len=Math.min(cols,a-row*cols)
 g.save();g.translate((i%cols-(len-1)/2)*cw,(row-(rows-1)/2)*ch);g.rotate((R()-.5)*.24)
 g.scale(cw/80,ch/116)
 let j=Math.floor(R()*palette.length)
 if(n!==2){solid(g,palette[j],-39,-47,78,94);for(let z=0;z<80;z++)solid(g,'#70352516',R()*75-38,R()*92-46,R()*6,1)}
 g.font=(n===2?'900 82px Arial': ['bold 80px Georgia','italic bold 78px Georgia','900 85px Arial','bold 92px monospace'][Math.floor(R()*4)])
 g.textAlign='center';g.textBaseline='middle'
 if(n===2){g.strokeStyle='#595662';g.lineWidth=4;g.strokeText(v,0,3,72)}
 g.fillStyle=n===2?gradient(g,['#525065','#fff','#666476','#eee','#36354a','#fff'],0,-35,0,37):n===3||j%2===1&&j!==3||n===0&&j===4||n===1&&j===3?'#39252d':'#fff7e6'
 g.fillText(v,0,3,70);g.restore()
 })
}
function film(g,o,n){
 let count=[1,3,1,4,0,1][n],cols=n===3?2:count,rows=n===3?2:1,w=o.w,h=o.h
 g.save();g.translate(-w/2,-h/2)
 if(n===4){g.translate(w/2,h/2);caption(g,{...o,face:3,ink:o.ink||'#f89556'},w*.96,h*.82);g.restore();return}
 if(n!==5)solid(g,n===0?'#fffdf6':n===2?'#724331':'#211f20',0,0,w,h)
 if(n!==0&&n!==5){
 for(let j=0;j<w-8;j+=w/22)for(let y of [.022,.942])solid(g,'#f3e7d6',j+w*.01,h*y,w*.024,h*.036)
 }
 for(let i=0;i<count;i++){
 let x=i%cols*w/cols+w*.025,y=Math.floor(i/cols)*h/rows+h*.08
 let dw=w/cols-w*.05,dh=h/rows-h*(n===0?.285:.16),src=o.pics?.[i],demo=typeof src==='number',im=demo?sheet:imgs[src]
 solid(g,'#ddd1c0',x,y,dw,dh)
 if(im?.naturalWidth){
 let iw=im.width/(demo?4:1),ih=im.height/(demo?2:1),s=Math.max(dw/(iw-3),dh/(ih-3))
 g.drawImage(im,(demo?src%4*iw:0)+(iw-dw/s)/2,(demo?Math.floor(src/4)*ih:0)+(ih-dh/s)/2,dw/s,dh/s,x,y,dw,dh)
 if(n===2){g.save();g.globalCompositeOperation='difference';solid(g,'#fff',x,y,dw,dh);g.restore();solid(g,'#a24e244f',x,y,dw,dh)}
 }
 if(n===5)for(let u of [0,1])for(let v of [0,1]){
 g.save();g.translate(x+dw*u,y+dh*v);g.scale(u?-1:1,v?-1:1);g.fillStyle='#372925';g.beginPath();g.moveTo(-w*.02,-w*.02);g.lineTo(w*.16,-w*.02);g.lineTo(-w*.02,w*.16);g.fill();g.restore()}
 }
 if(n===0){g.translate(w/2,h*.898);caption(g,o,w*.86,h*.15)}
 g.restore()
}
function atmosphere(g,n,alpha,w,h,angle=0){
 let R=rand(904),shade='#271c29'
 g.save();g.globalAlpha*=alpha;g.beginPath();g.rect(0,0,w,h);g.clip();g.translate(w/2,h/2);g.scale(w/1000,h/670);g.rotate(angle*Math.PI/180)
 const glow=(x,y,r,c)=>{let a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,c);a.addColorStop(1,c.slice(0,7)+'00');solid(g,a,x-r,y-r,2*r,2*r)}
 if(n<4){g.rotate(-.27);g.shadowColor='#22192b';g.shadowBlur=12;g.fillStyle=shade
 if(!n){for(let j of [-470,0,470])g.fillRect(j,-900,26,1800);for(let y of [-260,170])g.fillRect(-900,y,1800,26)}
 if(n===1)for(let j=-900;j<900;j+=68)g.fillRect(-900,j,1800,30)
 if(n>1){for(let i=0;i<3;i++){g.save();g.translate(-570+i*540,-460);g.rotate(i-.85)
 pathLine(g,'M0 0 Q75 200 0 640',shade,7)
 for(let j=0;j<13;j++)for(let d of [-1,1]){g.save();g.translate(30,48*j);g.rotate(-d*(.66+R()*.6));g.beginPath();g.ellipse(0,86,n===2?14:38,n===2?156:76,0,0,7);g.fill();g.restore()}g.restore()}}
 }
 if(n===4||n===9){g.rotate(-.55);for(let j=-700;j<=700;j+=n===4?178:1800){let a=gradient(g,['#ffdc8000','#fffbd4','#ffdc8000'],j,0,j+140,0);solid(g,a,j,-800,140,1600)}if(n===9)glow(0,0,635,'#fffacd')}
 if(n===5){g.rotate(.66);solid(g,gradient(g,['#ff886600','#ff705b','#ffea6e','#67edbd','#8c85ff','#ae62fe00'],-285,0,80,0),-285,-900,365,1800)}
 if(n===6)for(let i=0;i<70;i++)glow(R()*1200-600,R()*850-425,18+R()*90,'#fff3bb')
 if(n===7){for(let j=-480;j<460;j+=34)for(let i=-650;i<610;i+=125)pathLine(g,'M'+i+' '+j+'q40 '+(R()*70-35)+' 125 0','#fff5dcad',2+R()*5)}
 if(n===8)solid(g,gradient(g,['#e3862899','#ffd27b','#d45b3855'],-460,300,490,-260),-900,-900,1800,1800)
 if(n===10){glow(-510,0,568,'#ff4400');glow(-400,-180,282,'#ffeb8c');glow(520,260,258,'#e7651e')}
 if(n===11){glow(322,-206,244,'#fffcc9');for(let i=-3;i<5;i++)glow(i*72,-i*43,20+R()*60,i%2?'#aaf4ff':'#ffbba9')}
 if(n===12){for(let j=0;j<780;j++)solid(g,'#fff8eb',R()*1300-650,R()*980-490,R()*3,1+R()*3);for(let i=0;i<7;i++)solid(g,'#fff9',R()*1100-550,R()*700-350,1,40+R()*280)}
 g.restore()
}
function artDraw(g,o){
 const it=catalog.get(o.art)||(o.asset?{kind:'own',src:o.asset}:null)
 if(!it)return
 let {kind,n}=it,w=o.w,h=o.h
 g.save();g.globalAlpha*=o.alpha??1
 if(kind==='letters')letters(g,o,n)
 else if(kind==='film')film(g,o,n)
 else if(kind==='own'){let im=imgs[it.src];if(im?.naturalWidth)g.drawImage(im,-w/2,-h/2,w,h)}
 else if(kind==='old')sticker(g,it.old,w,h)
 else if(kind==='light'){g.translate(-w/2,-h/2);atmosphere(g,n,1,w,h)}
 else{
 g.scale(w/100,h/100)
 if(kind==='cut'||kind==='paper'&&it.id[0]==='p')photoPiece(g,n)
 if(kind==='tape')ribbon(g,n)
 if(kind==='ink'){
 let c=o.ink||'#842c3b',t=o.thick||4
 if(n===9)g.globalAlpha*=.5
 if(n===10){let R=rand(17);g.globalAlpha*=.22;for(let i=0;i<20;i++){g.save();g.translate(0,(R()-.5)*t);pathLine(g,strokes[n],c,R());g.restore()}}
 else pathLine(g,strokes[n],c,t)
 }
 if(kind==='metal'){
 if(n===0)for(let i=-44;i<48;i+=9)pathLine(g,'M'+i+' 36q-4 -99 7 -67','#676366',2.2)
 if(n===1){solid(g,gradient(g,['#565259','#fff','#666'],-4,-10,0,10),-44,-10,88,20);for(let x of [-45,43])solid(g,'#382d29',x,-12,2,24)}
 if(n===2)pathLine(g,'M-49 -14Q-2 29 49 -6','#a4232a',3)
 }
 if(kind==='paper'&&it.id[0]==='b'){
 solid(g,['#fffef58a','#fff2d6','#e6c6a0','#fffef7','#fff6df'][n],-49,-49,98,98)
 if(n===1)for(let y of [-34,22]){for(let i=0;i<5;i++)solid(g,'#62432f73',-44,y+i*3,88,.6)
 for(let x of [-32,-8,17,31]){let v=y+(x+32)%9+4;g.beginPath();g.ellipse(x,v,2,1.7,-.4,0,7);g.fill();g.fillRect(x+1.6,v-10,.6,10)}}
 if(n===2){g.strokeStyle='#8c4c37';g.lineWidth=.6;g.strokeRect(-46,-44,92,88);g.strokeRect(-44,-41,88,82)}
 if(n===3)for(let j=-48;j<=48;j+=6){solid(g,'#6e94c533',j,-49,.3,98);solid(g,'#6e94c533',-49,j,98,.3)}
 }
 if(kind==='paper'){g.scale(100/w,100/h);caption(g,o,w*.69,h*(it.id==='b1'?.26:.48))}
 }
 g.restore()
}
let cat=0,displayed=[],draft,editing,craftBusy=false,stChosen,stPrefs={fav:[],recent:[],mine:[]}
const tabs=el('stTabs'),cards=el('stCards'),searchBox=el('stSearch'),infoBox=el('stInfo'),fields=el('craftFields')
function make(tag,txt,fn){let e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;if(fn)e.onclick=fn;return e}
function savePrefs(){try{localStorage.setItem('reverieStudio1',JSON.stringify(stPrefs))}catch{msg('Не удалось сохранить библиотеку')}}
try{let data=JSON.parse(localStorage.getItem('reverieStudio1'));if(data)stPrefs=data}catch{}
for(let item of stPrefs.mine)catalog.set(item.id,item)
function recent(id){stPrefs.recent=[id,...stPrefs.recent.filter(x=>x!==id)].slice(0,30);savePrefs()}
function starItem(id){let f=stPrefs.fav;stPrefs.fav=f.includes(id)?f.filter(x=>x!==id):[id,...f];savePrefs();showCards()}
const userImages=new Map()
async function getBlobImage(src){
 if(imgs[src])return imgs[src]
 if(!userImages.has(src))userImages.set(src,(async()=>{
 const url=URL.createObjectURL(await read(src));try{return await loadImage(url)}finally{URL.revokeObjectURL(url)}
 })())
 return userImages.get(src)
}
async function studioFile(file){
 if(!db)throw Error()
 let key=crypto.randomUUID(),u=URL.createObjectURL(file)
 try{
 let im=await loadImage(u),p=document.createElement('canvas'),s=Math.min(1,1800/Math.max(im.width,im.height))
 p.width=Math.max(1,Math.round(im.width*s));p.height=Math.max(1,Math.round(im.height*s));p.getContext('2d').drawImage(im,0,0,p.width,p.height)
 let blob=await new Promise(r=>p.toBlob(r,'image/png'));if(!blob)throw Error()
 await saveRecord(key,blob)
 return {src:key,ratio:p.height/p.width}
 }finally{URL.revokeObjectURL(u)}
}
function ownSticker(src,ratio,name){
 const id='own:'+src
 if(!catalog.has(id)){
 let w=180/Math.max(1,ratio);putArt(id,name,3,'own',w,w*ratio,{src})
 stPrefs.mine.unshift(catalog.get(id));savePrefs()
 }
 return id
}
el('ownFile').onchange=async e=>{
 uploads++
 try{for(let file of e.target.files){let {src,ratio}=await studioFile(file);ownSticker(src,ratio,file.name.replace(/\.[^.]+$/,''))}drawTabs(3)}
 catch{infoBox.textContent='Не удалось добавить файл. Выбери PNG или JPEG.'}
 finally{e.target.value='';uploads--}
}
const picker=el('pickCollection')
for(let [n,label] of buckets.entries()){let opt=make('option',label);opt.value=n;picker.append(opt)}
picker.onchange=()=>drawTabs(+picker.value)
function drawTabs(i){
 picker.value=i
 cat=i;searchBox.value='';tabs.replaceChildren()
 buckets.forEach((v,j)=>{let b=make('button',v,()=>drawTabs(j));if(i===j)b.className='on';tabs.append(b)})
 showCards();cards.parentElement.scrollTop=0
}
function showCards(){
 let query=searchBox.value.trim().toLowerCase()
 let all=Array.from(catalog.values())
 displayed=query?all.filter(it=>(it.name+' '+buckets[it.cat]+' '+it.kind).toLowerCase().includes(query)):cat===1||cat===2?(cat===1?stPrefs.fav:stPrefs.recent).map(id=>catalog.get(id)).filter(Boolean):cat===0?all:all.filter(it=>it.cat===cat)
 infoBox.replaceChildren();cards.replaceChildren()
 if(!query&&cat===3)infoBox.append(make('button','＋ Загрузить стикеры',()=>el('ownFile').click()))
 if(M.light&&(cat===16||cat===0)&&!query)infoBox.append(make('button','Настроить свет',()=>customize(catalog.get(M.light.art),M.light)),make('button','Убрать свет',()=>{studio.close();change(()=>delete M.light)}))
 if(!displayed.length)infoBox.append(make('p',cat===1?'Нажми ♡ на карточке, чтобы сохранить её здесь.':cat===3?'Добавь PNG с прозрачным фоном для всех досок.':cat===2?'Здесь появится использованный декор.':'Попробуй другое название.'))
 else if(!infoBox.children.length)infoBox.textContent=(query?'Результаты':buckets[cat])+' · '+displayed.length
 for(let item of displayed){
 let cell=make('div');cell.className='stcard'
 let b=make('button',undefined,()=>choose(item)),pic=make('canvas')
 pic.width=300;pic.height=184;b.append(pic,make('span',item.name));cell.append(b)
 let liked=stPrefs.fav.includes(item.id),fav=make('button',liked?'♥':'♡',()=>starItem(item.id));fav.className='fav';fav.ariaLabel=(liked?'Убрать из избранного · ':'В избранное · ')+item.name;cell.append(fav);cards.append(cell)
 if(item.kind==='own')getBlobImage(item.src).then(im=>{let s=Math.min(280/im.width,174/im.height);pic.getContext('2d').drawImage(im,(300-im.width*s)/2,(184-im.height*s)/2,im.width*s,im.height*s)}).catch(()=>b.disabled=true)
 else thumb(pic,item)
 }
}
function model(it){
 let o={art:it.id,deco:'studio',w:it.w,h:it.h,x:0,y:0,r:0,alpha:1}
 if(it.kind==='film'){
 let n=[1,3,1,4,0,1][it.n],pool=M.items.filter(t=>!t.deco&&!t.text).map(t=>t.src)
 if(stChosen?.src!=null)pool=[stChosen.src,...pool.filter(x=>x!==stChosen.src)]
 o.w=[270,570,285,420,205,280][it.n];o.h=[315,170,265,430,54,300][it.n]
 o.pics=Array.from({length:n},(_,i)=>pool[i]??i)
 if(!n){o.words=new Date().toLocaleDateString('ru-RU');o.ink='#e57625'}
 }
 if(it.id==='s1'){o.w=90;o.h=36}if(it.id==='s2'){o.w=330;o.h=45}if(it.kind==='letters'){o.words='DREAM';o.seed=168;o.w=320}
 if(it.kind==='light'){o.alpha=.32;o.angle=0}
 if(it.kind==='ink'){o.thick=it.n===9?32:4;o.ink=it.n===9?'#ffcd54':'#802939'}
 if(it.kind==='tape')o.r=-6
 if(it.kind==='own'){o.asset=it.src}
 return o
}
function thumb(pic,it){
 let g=pic.getContext('2d')
 if(it.kind==='light'){if(sheet.naturalWidth)g.drawImage(sheet,0,0,sheet.width/4,sheet.height/2,0,0,300,184);atmosphere(g,it.n,.62,300,184);return}
 g.translate(150,92)
 if(it.kind==='kit'){it.ids.slice(0,3).forEach((id,i)=>{g.save();g.translate((i-1)*77,Math.abs(i-1)*24-10);let a=model(catalog.get(id));a.w=a.h=120;artDraw(g,a);g.restore()});return}
 let o=model(it),s=Math.min(265/o.w,165/o.h);g.scale(s,s);artDraw(g,o)
}
function place(objects,id){
 studio.close();activate();remember()
 let factor=Math.min(1,W*.75/(scale*(objects.length>1?470:objects[0].w)),H*.55/(scale*(objects.length>1?340:objects[0].h)))
 for(let o of objects){o.x=(W/2-X)/scale+o.x*factor;o.y=(H*.44-Y)/scale+o.y*factor;o.w*=factor;o.h*=factor;M.items.push(o)}
 recent(id);select(objects.at(-1));persist()
}
async function choose(it){
 if(it.kind==='kit'){
 let set=it.ids.map((id,i)=>Object.assign(model(catalog.get(id)),{x:[-125,22,148,-83,97][i],y:[-70,-80,-64,74,79][i],r:[-12,9,16,6,-6][i]}))
 for(let a of set){let z=136/Math.max(a.w,a.h);a.w*=z;a.h*=z}
 place(set,it.id);return
 }
 if(it.kind==='own'){try{let im=await getBlobImage(it.src);if(!studio.open)return;imgs[it.src]=im}catch{infoBox.textContent='Не удалось загрузить стикер';return}}
 if(['letters','ink','tape','paper','light','film','metal'].includes(it.kind)||it.id==='p35')return customize(it)
 if(it.kind==='old'&&['tape','rose','check'].includes(it.old))return customize(it)
 place([model(it)],it.id)
}
function refreshCraft(){
 if(!draft)return
 let g=el('craftView').getContext('2d'),it=catalog.get(draft.art)
 g.clearRect(0,0,600,340);g.save()
 if(it.kind==='light'){
 let [x,y,w,h]=bounds(),s=Math.min(580/w,320/h)
 render(g,s,300-(x+w/2)*s,170-(y+h/2)*s,600,340,draft)
 }else{let s=Math.min(558/draft.w,300/draft.h);g.translate(300,170);g.rotate(rad(draft));g.scale(s,s);artDraw(g,draft)}
 g.restore()
}
function craftRange(label,key,min,max,rate=1){
 let l=make('label',label),v=make('output'),input=make('input')
 input.type='range';input.min=min;input.max=max;input.value=Math.round(draft[key]*rate);v.textContent=input.value
 input.oninput=()=>{draft[key]=+input.value/rate;v.textContent=input.value;refreshCraft()};l.append(v,input);fields.append(l)
}
function customize(it,obj){
 editing=obj;draft=obj?structuredClone(obj):model(it);fields.replaceChildren()
 el('craftTitle').textContent=it.name;el('craftOk').textContent=obj?'Сохранить':'На доску'
 let type=it.kind
 if(type==='light')craftRange('Угол света','angle',-180,180)
 if(type==='tape'||type==='metal'||it.id==='p35'||['tape','rose','check'].includes(it.old)){
 craftRange('Длина','w',24,Math.max(830,draft.w));craftRange('Ширина','h',8,Math.max(260,draft.h))
 }
 if(type==='ink')craftRange('Толщина','thick',1,44)
 if(type==='film'&&draft.pics.length){
 const pick=make('input'),help=make('p','Выбери до '+draft.pics.length+' фото для рамки.');pick.hidden=true;pick.type='file';pick.accept='image/*';pick.multiple=draft.pics.length>1
 pick.onchange=async()=>{
 craftBusy=true;uploads++;help.textContent='Загружаем…'
 try{let i=0;for(let file of Array.from(pick.files).slice(0,draft.pics.length)){let {src}=await studioFile(file);imgs[src]=await getBlobImage(src);draft.pics[i++]=src}help.textContent='Добавлено фото — '+i;refreshCraft()}
 catch{help.textContent='Не удалось загрузить фото'}finally{craftBusy=false;uploads--;pick.value=''}
 }
 fields.append(help,pick,make('button','Выбрать фото',()=>pick.click()))
 if(draft.pics.length>1)fields.append(make('button','Сдвинуть кадры',()=>{draft.pics.push(draft.pics.shift());refreshCraft()}))
 }
 const hasText=type==='paper'||type==='letters'||type==='film'&&[0,4].includes(it.n)
 if(hasText){
 let input=make('textarea');input.placeholder='Твоя надпись';input.rows=2;input.value=draft.words||'';input.maxLength=type==='letters'?60:200
 input.oninput=()=>{draft.words=input.value;if(type==='letters'){let count=Array.from(input.value).length;draft.w=Math.min(12,Math.max(count,1))*64;draft.h=Math.ceil(Math.max(1,count)/12)*108}refreshCraft()}
 fields.append(input)
 if(type==='letters')fields.append(make('button','Перемешать буквы',()=>{draft.seed=Math.floor(Math.random()*1e8);refreshCraft()}))
 else if(it.id!=='f4'){let f=make('select');for(let s of ['Курсив','Книжный','Жирный','Машинопись','От руки'])f.append(make('option',s));f.selectedIndex=draft.face||0;f.onchange=()=>{draft.face=f.selectedIndex;refreshCraft()};fields.append(f)}
 }
 if(type==='ink'||hasText&&type!=='letters'){let input=make('input'),l=make('label','Цвет');input.type='color';input.value=draft.ink||'#552333';input.oninput=()=>{draft.ink=input.value;refreshCraft()};l.append(input);fields.append(l)}
 craftRange('Интенсивность, %','alpha',1,100,100)
 refreshCraft();craft.showModal()
}
el('craftOk').onclick=()=>{
 if(craftBusy)return
 let it=catalog.get(draft.art)
 if(it.kind==='letters'&&!draft.words.trim()){fields.querySelector('textarea').focus();return}
 craft.close();studio.close()
 if(it.kind==='light'){change(()=>M.light=draft);recent(it.id)}
 else if(editing){remember();Object.assign(editing,draft);select(editing);persist()}
 else place([draft],it.id)
}
craft.oncancel=e=>{if(craftBusy)e.preventDefault()}
el('craftX').onclick=el('craftCancel').onclick=()=>{if(!craftBusy)craft.close()}
el('stClose').onclick=()=>studio.close()
el('surprise').onclick=()=>{let pool=displayed.length?displayed:Array.from(catalog.values());choose(pool[Math.floor(Math.random()*pool.length)])}
searchBox.oninput=()=>{picker.value=searchBox.value.trim()?0:cat;showCards();cards.parentElement.scrollTop=0}
el('decor').onclick=()=>{
 if(!ready)return
 stChosen=sel;panel.hidden=true;shadePanel.hidden=true;studio.showModal();drawTabs(cat)
}
function studioTools(o){
 const it=catalog.get(o.art)
 function first(title,fn){let b=make('button',title,fn);b.className='on';edit.prepend(b)}
 if(it)first('Настроить',()=>customize(it,o))
 if(!o.deco&&typeof o.src==='string')first('В стикеры',()=>{
 let im=imgs[o.src];ownSticker(o.src,im.height/im.width,'Вырезка '+(stPrefs.mine.length+1));msg('Добавлено в «Мои стикеры»')
 })
 edit.scrollLeft=0
}

init()
