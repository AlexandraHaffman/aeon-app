import {aspects,plural} from './core.js'
import {esc,icon,glyph,dateLabel} from './ui.js'
import {inspect,stillModel} from './medals.js'
import {title} from './rules.js'

const rgb=hex=>hex.slice(1).match(/../g).map(x=>parseInt(x,16))
const steel=[91,113,159],silver=[185,212,246],white=[240,250,255],ink=[24,32,63],gold=[245,193,118]
const blend=(a,b,f)=>a.map((v,i)=>v*(1-f)+b[i]*f)
const tau=2*Math.PI
const days=n=>n+' '+plural(n,'день','дня','дней')

export function signature(model,awards,now){
 const rays=aspects.map(a=>({...a,dates:[],xp:0,results:0}))
 for(const row of model.rows){
  if(row.date>now)continue
  for(const e of row.events){
   if(e.kind==='topic'||e.baseline)continue
   for(const ray of rays)if(e.aspects.includes(ray.id)){
    if(ray.dates.at(-1)!==row.date)ray.dates.push(row.date)
    if(e.aspects[0]===ray.id)ray.xp+=model.paid.get(e.id)||0
    if(e.kind==='record'||e.kind==='achievement'||(e.kind==='project'&&e.progress===100))ray.results++
   }
  }
 }
 const ordered=rays.filter(a=>a.dates.length).sort((a,b)=>b.dates.length-a.dates.length)
 const leaders=ordered.filter(a=>a.dates.length===ordered[0].dates.length)
 return {rays,leaders,level:model.level,stage:Math.min(10,Math.floor(model.level/10)),awards}
}

// Each triangle carries a pick ID. The same depth test determines visible colour and touch targets.
export function forge(data){
 const faces=[]
 let part=9
 const tri=(a,b,c,m)=>faces.push([a,b,c,m,part])
 const polar=(t,r,z)=>[Math.sin(t)*r,Math.cos(t)*r,z]
 const turn=(t,x,y,z)=>[x*Math.cos(t)+y*Math.sin(t),y*Math.cos(t)-x*Math.sin(t),z]
 function ring(n,layers,offset=0){
  const loops=layers.map(([r,z])=>Array.from({length:n},(_,i)=>polar(offset+i*tau/n,r,z)))
  loops.forEach((v,j)=>{
   const w=loops[(j+1)%loops.length],m=layers[j][2]
   for(let i=0;i<n;i++){
    const k=(i+1)%n
    tri(v[i],v[k],w[k],m);tri(v[i],w[k],w[i],m)
   }
  })
 }
 function rim(r,w,z,h,m,n=64){
  ring(n,[[r-w,z-h,steel],[r,z-h,m],[r,z+h*.5,m],[r-.28*w,z+h,m],[r-w,z+h,ink]])
 }
 // Elongated double-ended cut stones with a raised ridge and a distinct reverse.
 function lance(t,x,base,belly,tip,w,z,h,m,bright=m){
  const points=[[x,base],[x-w,belly],[x,tip],[x+w,belly]].map(([u,v])=>turn(t,u,v,z))
  const front=turn(t,x,belly,z+h),back=turn(t,x,belly,z-h*.8)
  for(let i=0;i<4;i++){
   const j=(i+1)%4
   tri(points[i],points[j],front,[m,bright,m,bright][i])
   tri(points[j],points[i],back,i%2?m:bright)
  }
 }
 const lead=data.leaders.length?data.leaders.map(a=>rgb(a.color)):[silver]
 const stone=blend(lead[0],white,.24)
 // Interlinked engraved rims, with a second tier of instruments for each decade.
 part=10
 rim(.617,.026,-.058,.026,steel)
 rim(.673,.009,-.058,.013,silver)
 rim(.465,.022,-.108,.029,silver,32)
 for(let i=0;i<96;i++){
  const t=tau*i/96
  lance(t,0,.615,.634,i%3?.646:.668,i%3?.003:.006,-.05,.006,i%3?steel:silver)
 }
 for(let i=0;i<8;i++){
  const t=tau*(i+.5)/8
  lance(t,0,.287,.45,.69,.038,-.05,.04,steel,silver)
  lance(t,0,.36,.47,.61,.018,-.003,.022,ink,steel)
  if(data.stage)lance(t,0,.63,.694,.71+data.stage*.017,.028,-.02,.04,gold,white)
 }
 data.rays.forEach((a,i)=>{
  part=i+1
  const t=tau*i/8,n=a.dates.length
  const len=n?.52+.54*Math.sqrt(n/(n+14)):.48
  const color=n?rgb(a.color):steel
  const bright=n?blend(color,white,.28):steel
  const dark=blend(ink,color,n?.56:.13)
  // Two split silver vanes enclose a coloured crystal.
  lance(t,0,.17,.42,len,.124,-.026,.117,ink,steel)
  for(const side of [-1,1]){
   const wing=[turn(t,side*.038,.267,.048),turn(t,side*.145,.386,.034),turn(t,side*.022,len-.047,.031),turn(t,side*.081,.418,.105)]
   tri(wing[0],wing[1],wing[3],steel)
   tri(wing[1],wing[2],wing[3],n?silver:steel)
   tri(wing[2],wing[0],wing[3],dark)
   tri(wing[1],wing[0],wing[2],steel)
  }
  lance(t,0,.282,.431,len,.071,.089,.092,dark,bright)
  lance(t,0,.376,.438,len-.026,.019,.16,.031,color,n?white:steel)
  lance(t,0,.265,.411,len-.009,.061,-.125,.037,bright,dark)
  for(let j=0;j<Math.min(3,a.results);j++){
   const y=.475+.048*j
   lance(t,0,y-.021,y,y+.021,.014,.197,.016,gold,white)
  }
 })
 // Award stones on the rear bezel, arranged in chronological order.
 part=11
 rim(.378,.063,-.15,.032,steel,48)
 for(let i=0;i<24;i++){
  const t=i*tau/24,lit=i<data.awards.length
  lance(t,0,.316,.347,.384,.023,-.188,.024,lit?gold:ink,lit?white:steel)
 }
 part=9
 rim(.23,.044,.035,.15,steel,16)
 const R=.184+.042*(1-1/(1+data.level/10))
 rim(.317,.076,.045,.112,ink,16)
 rim(.306,.017,.155,.018,silver,32)
 rim(.259,.011,.158,.018,silver)
 rim(.246,.031,.135,.017,steel,16)
 rim(.289,.027,-.13,.052,silver,16)
 for(let i=0;i<16;i++){
  const t=i*tau/16
  lance(t,0,.258,.28,.306,.021,.185,.022,i%2?steel:stone,i%2?silver:white)
  const c=lead[i%lead.length]
  const u=tau*(i+1)/16
  for(const side of [1,-1]){
   const a=polar(t,R,side*.193),b=polar(u,R,side*.193),p=polar(t+.16,R*.62,side*.28),q=polar(u+.16,R*.62,side*.28)
   tri(a,b,p,blend(ink,c,.42))
   tri(b,q,p,i%3?c:steel)
   tri(p,q,[0,0,side*.34],blend(c,white,i%2?.54:.19))
   tri(a,b,polar(t+.17,.257,side*.109),steel)
   tri(b,polar(u+.17,.257,side*.109),polar(t+.17,.257,side*.109),ink)
  }
 }
 for(let i=0;i<4;i++){
  const t=tau*i/4
  lance(t,0,-.015,.026,i%2?.105:.197,.026,.354,.03,white,silver)
  lance(t,0,-.015,.026,.155,.019,-.346,.026,silver,white)
 }
 return faces
}
const caption=d=>!d.leaders.length?'Ожидает первых записей':(d.leaders.length>2?'Поровну у '+d.leaders.length+' Аспектов':d.leaders.map(a=>a.name).join(' и '))+' · '+days(d.leaders[0].dates.length)
function starscape(){
 const dots=Array.from({length:85},(_,i)=>'<circle cx="'+((29+i*67)%307)+'" cy="'+((52+i*i*31)%294)+'" r="'+(i%7?.48:.93)+'" opacity="'+(.25+i%6*.1)+'"/>').join('')
 return '<svg class="sealDust" aria-hidden="true" viewBox="0 0 310 300" fill="#c6d7ff">'+dots+'</svg>'
}
const glow=d=>'--beam:'+(d.leaders[0]?.color||'#b7bfff')+';--echo:'+(d.leaders[1]?.color||'#9b86fa')
export function sealCard(d){
 return '<button class="sealCard" data-do="signature" style="'+glow(d)+'">'+starscape()+'<span class="sealHeading">Сигнатура'+icon('expand')+'</span><canvas aria-hidden="true"></canvas><span class="sealTitle">'+title(d.level)+'　·　'+d.level+'</span><small>'+caption(d)+'</small></button>'
}
export function drawSeal(d,canvas){stillModel(canvas,forge(d))}

export function explore(d,openDay){
 const dialog=document.createElement('dialog')
 dialog.className='sealRoom'
 dialog.setAttribute('aria-label','Персональная сигнатура')
 dialog.style.cssText=glow(d)
 dialog.innerHTML='<header><b>'+(d.example?'Пример · '+d.example:'Сигнатура')+'</b><button autofocus aria-label="Закрыть">'+icon('close')+'</button></header>'+
 '<div class="sealStage">'+starscape()+'<canvas tabindex="0" aria-label="Вращайте пальцем или стрелками. Выберите луч касанием или кнопкой ниже."></canvas>'+
 '<div class="sealTurn"><button data-turn="Home">Лицевая</button><button data-turn="End">Оборот</button></div></div>'+
 '<div class="sealPicker">'+d.rays.map((a,i)=>'<button aria-label="'+a.name+'" title="'+a.name+'" data-ray="'+(i+1)+'" style="--ray:'+a.color+'">'+glyph(a.id)+'</button>').join('')+'</div>'+
 '<div class="sealParts">'+['Ядро','Корона','Награды'].map((name,i)=>'<button data-ray="'+(i+9)+'">'+name+'</button>').join('')+'</div>'+
 '<div class="sealRead" aria-live="polite"></div>'
 document.body.append(dialog)
 dialog.onclose=()=>dialog.remove()
 dialog.querySelector('header button').onclick=()=>dialog.close()
 const stage=dialog.querySelector('canvas'),read=dialog.querySelector('.sealRead')
 const mesh=forge(d),original=mesh.map(f=>f[3])
 let redraw,selected=0
 function pick(k){
  if(!k||k===selected)k=0
  selected=k
  dialog.dataset.part=k
  const a=d.rays[k-1]
  dialog.querySelectorAll('[data-ray]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.ray===k))
  mesh.forEach((f,i)=>{f[3]=!k||f[4]===k?original[i]:blend(ink,original[i],.28)})
  redraw?.()
  const paint=(name,note,detail='')=>{read.innerHTML='<b>'+name+'</b><p>'+note+'</p>'+detail}
  if(a){
   const last=a.dates.at(-1)
   paint(a.name+'　·　'+days(a.dates.length),last?
    'Длина луча растёт с каждым днём активности. Золотые грани отмечают первые три результата — рекорды, достижения или завершённые проекты.':
    'Луч раскроется после первой записи в этом Аспекте.',
    last&&!d.example?'<small>'+a.xp.toLocaleString('ru-RU')+' XP　·　Результатов '+a.results+'</small><button class="sealLast">Последняя запись · '+dateLabel(last)+'　→</button>':'')
   if(last&&!d.example)read.querySelector('button').onclick=()=>{dialog.close();openDay(last)}
  }else if(k===9)paint('Ядро · Уровень '+d.level,'Кристалл растёт с уровнем. Цвет дают Аспекты с наибольшим числом активных дней.', '<small>'+caption(d)+'</small>')
  else if(k===10)paint('Корона · '+title(d.level),'Каждые десять уровней золотые вершины становятся выше.'+(d.stage<10?' Следующая ступень — уровень '+(d.stage+1)*10+'.':' Достигнута высшая ступень.'))
  else if(k===11){
   paint('Награды · '+d.awards.length,'На обороте загорается по камню за каждый из первых 24 артефактов.',d.awards.length&&!d.example?'<small>'+d.awards.slice(-3).map(a=>esc(a.name)).join(' · ')+'</small>':'')
  }else paint(title(d.level)+'　·　Уровень '+d.level,'Вращайте сигнатуру пальцем. Выберите луч или его знак, чтобы увидеть вклад Аспекта.','<small>'+caption(d)+'</small>')
 }
 dialog.querySelectorAll('[data-ray]').forEach(b=>b.onclick=()=>{
  const k=+b.dataset.ray
  if(k===11&&selected!==11)dialog.querySelector('[data-turn=End]').click()
  if(k!==11&&selected===11)dialog.querySelector('[data-turn=Home]').click()
  pick(k)
 })
 pick(0)
 dialog.showModal()
 redraw=inspect(stage,{mesh,onPick:pick})
 return dialog
}
