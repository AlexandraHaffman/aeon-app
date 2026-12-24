import {aspects,plural,monthName} from './core.js'
import {esc,icon,glyph,dateLabel} from './ui.js'
import {title} from './rules.js'

const rgb=hex=>hex.slice(1).match(/../g).map(x=>parseInt(x,16))
const blend=(a,b,f)=>a.map((v,i)=>v*(1-f)+b[i]*f)
const days=n=>n+' '+plural(n,'день','дня','дней')

function addRow(rays,row,paid){
 for(const e of row.events){
  if(e.kind==='topic'||e.baseline)continue
  for(const ray of rays)if(e.aspects.includes(ray.id)){
   if(ray.dates.at(-1)!==row.date)ray.dates.push(row.date)
   if(e.aspects[0]===ray.id)ray.xp+=paid.get(e.id)||0
   if(e.kind==='record'||e.kind==='achievement'||(e.kind==='project'&&e.progress===100))ray.results++
  }
 }
}
function pace(dates){
 if(dates.length<2)return 0
 const span=(Date.parse(dates.at(-1))-Date.parse(dates[0]))/86400000
 return Math.min(1,(dates.length-1)/Math.max(1,span))
}
const blankRays=()=>aspects.map(a=>({...a,dates:[],xp:0,results:0}))
export function signature(model,awards,now){
 const rays=blankRays()
 for(const row of model.rows)if(row.date<=now)addRow(rays,row,model.paid)
 for(const a of rays)a.pace=pace(a.dates)
 const ordered=rays.filter(a=>a.dates.length).sort((a,b)=>b.dates.length-a.dates.length)
 const leaders=ordered.filter(a=>a.dates.length===ordered[0].dates.length)
 return {rays,leaders,level:model.level,stage:Math.min(10,Math.floor(model.level/10)),awards}
}

// Store compact, immutable end-of-month measurements. Never borrow today's level.
export function missingSeals(db,model,now){
 const saved=db.signatures||{}
 const stop=[now,...db.days.filter(d=>d.status==='open').map(d=>d.date)].sort()[0].slice(0,7)
 const first=model.rows.find(r=>r.day||r.events.length||r.notes.length)
 if(!first||first.date.slice(0,7)>=stop)return {}
 const result={}
 const begin=first.date.slice(0,7)
 const rays=blankRays()
 let cursor=0
 const levels=model.ledger.filter(l=>/^Уровень [0-9]+$/.test(l.label))
 for(let m=begin;m<stop;){
  const next=+m.slice(5)===12?String(+m.slice(0,4)+1).padStart(4,'0')+'-01':m.slice(0,5)+String(+m.slice(5)+1).padStart(2,'0')
  if(!saved[m]){
   const cutoff=next+'-01'
   const level=1+levels.filter(l=>l.date<cutoff).length
   const earned=model.achievements.filter(a=>a.date<cutoff)
   if(db.reports.some(r=>r.period==='year'&&r.opened&&r.summary.score>=60&&r.openedOn&&r.openedOn<cutoff))
    earned.push({name:'Первая Эпоха'})
   while(cursor<model.rows.length&&model.rows[cursor].date<cutoff)addRow(rays,model.rows[cursor++],model.paid)
   result[m]={v:1,level,pace:rays.map(a=>pace(a.dates)),count:earned.length,names:earned.slice(-3).map(a=>a.name),
    rays:rays.map(a=>[a.dates.length,a.xp,a.results,a.dates.at(-1)||null])}
  }
  m=next
 }
 return result
}
function thaw(key,s){
 const rays=aspects.map((a,i)=>{
  const [length,xp,results,last]=s.rays[i]
  return {...a,xp,results,pace:Number.isFinite(s.pace?.[i])?Math.min(1,Math.max(0,s.pace[i])):.5,dates:{length,at:()=>last}}
 })
 const high=Math.max(...rays.map(a=>a.dates.length))
 return {month:key,rays,level:s.level,stage:Math.min(10,Math.floor(s.level/10)),leaders:rays.filter(a=>high&&a.dates.length===high),
  awards:{length:s.count,slice:()=>s.names.map(name=>({name}))}}
}

const forms=[
 'Звёздная пыль собирается в светящийся сгусток.',
 'Из пыли вытягиваются первые тонкие нити.',
 'Цветные потоки сплетаются в ленты.',
 'Потоки закручиваются в водоворот.',
 'Разворачивается объёмная вуаль из складок плазмы.',
 'В глубине туманности загорается ядро.',
 'Вокруг ядра расходятся полупрозрачные оболочки.',
 'Из полюсов вырываются длинные струи плазмы.',
 'Между тремя центрами свечения тянутся световые мосты.',
 'Потоки расходятся по широким спиральным рукавам.',
 'Два крыла туманности раскрываются вокруг сияющей звезды.'
]
// Keep the sampling deterministic so saved months reproduce the same 3D form.
function clouds(d){
 const {sin,cos,sqrt,log1p,PI}=Math
 const stage=d.stage
 const weights=d.rays.map(a=>a.dates.length**.6)
 const peak=Math.max(...weights)
 const phase=weights.reduce((v,w,i)=>v+log1p(w)*sin(2+i*4)*.26,0)
 const scale=[.19,.41,.54,.66,.74,.78,.85,.93,.94,.98,1.04][stage]+(d.level%10)*.004
 const sheets=[],stars=[]
 const axis=-.38+.18*sin(phase)
 const main=rgb(d.leaders[0]?.color||'#a6baff')
 const node=(x,y,z,sz,color)=>stars.push([x*cos(axis)-y*sin(axis),x*sin(axis)+y*cos(axis),z,sz,color])
 if(stage>=5)node(0,0,0,stage===10?.23:.15,main)
 if(stage>=8)for(const side of [-1,1])node(side*.36*scale,0,side*.12*scale,.087,side<0?[176,201,255]:[255,206,152])
 for(let i=0;i<8;i++){
  const a=d.rays[i], power=peak?weights[i]/peak:0
  const p=i*2.39+phase+.19*log1p(a.results)
  const color=blend([143,152,251],rgb(a.color),power*.84)
  const density=([.9,.26,.45,.54,.73,.75,.9,1,1,1.1,1.2][stage])*(peak?.08+.92*power:.56)
  const lines=[5,12,25,38,48,50,59,64,68,72,78][stage],steps=stage===0?95:192
  const points=new Float32Array(lines*steps*4)
  const side=i%2?1:-1
  let k=0
  for(let j=0;j<lines;j++){
   const v=j/(lines-1), f=v*2-1
   const strand=.57+.34*cos(j*2.37)+.19*sin(j*4.5)+(j%19===0?1.8:0)
   for(let h=0;h<steps;h++){
    const u=(h+.48*sin(j*79+h*42))/(steps-1), l=2*u-1
    const taper=Math.max(0,sin(u*PI))
    const t=l*3.4+p+.65*f
    const wave=sin(t*1.73+.8*cos(t*2+f)+.6*phase)
    const ripple=.032*sin(7*t+sin(t*5)+f*3)+.006*cos(21*t+f*5)
    let x=l,y=0,z=0,energy=1
    if(stage===0){
     const theta=h*13.39+j*73+p,r=u**1.8*(.75+.24*sin(5*theta))
     x=r*cos(theta);y=r*sin(theta)*.78;z=r*cos(h*42+j)
     energy=.5+2*sin(h*61+j)**8
    }else if(stage<=2){
     const q=stage===1?.016:.24
     y=taper*((stage===1?.13:.31)*sin(t)+q*f+.07*wave)+l*(stage===1?.08:.29)*sin(p)
     z=taper*(.33*cos(t)+q*f)+l*.22*cos(p)
    }else if(stage===3||stage===9){
     const theta=(stage===3?5.8:3.85)*u+(stage===3?p:i%4*PI/2+.18*sin(p))+.38*f+phase
     const r=(.06+.9*u)*(1+.09*wave+.2*f*taper)
     x=r*cos(theta);y=r*sin(theta)*(stage===3?.68:.89);z=taper*(.23*wave+.24*f)+r*.14*sin(p)
    }else if(stage===10){
     // Bipolar lobes with pleated shock fronts and a narrow equatorial waist.
     const r=(.06+.55*sin(2.62*u)**1.4)*(.92+.26*wave+.16*f+.13*sin(p*3+u*5))
     const theta=p+u*3.1+f*1.46+.38*wave
     x=side*(.9*u+.19*wave*taper+.1*f+.05*sin(theta*5))
     y=r*sin(theta);z=r*cos(theta)
     energy=.38+1.4*cos(10*u+f+wave*.38)**8
     if(j%6===0){x=.31*taper*sin(t)+.15*wave;y=l*.86;z=.31*taper*cos(t);energy=.48}
    }else if(stage===8){
     x=l*.92
     const pinch=.1+.46*Math.abs(sin(l*PI/.36+.46*wave))
     y=pinch*sin(t+f+wave*.5)*taper+.11*wave;z=.33*l+pinch*cos(t+f)*taper
    }else if(stage===7&&j%3!==0){
     y=l; x=l*(.16*cos(t)+.14*f)+.07*sin(t);z=l*.21*sin(t)+.05*f
    }else if(stage===6&&j%3!==0){
     const theta=l*2.42+p, r=.58+.16*(j%3)+.048*wave+.06*f
     x=r*cos(theta);y=r*sin(theta)*cos(p*.45+f*.42);z=r*sin(theta)*sin(p*.45+f*.42)
    }else{
     y=taper*((.34+.16*power)*sin(t)+.21*wave+.19*f*cos(t*2)+ripple)+.14*l*sin(p)
     z=.46*cos(t+.43*wave)*taper+.28*l*cos(p)+.17*f*taper
     if(stage>=6){x*=.81;y*=.8;z*=.8}
    }
    const extent=scale*(.8+.2*power)/Math.max(1,Math.hypot(x,y,z))
    points[k++]=extent*(x*cos(axis)-y*sin(axis))
    points[k++]=extent*(x*sin(axis)+y*cos(axis))
    points[k++]=extent*z
    points[k++]=energy*strand*taper**.65*(1-.82*f*f)*(.81+.35*cos(5*t+v*4))
   }
  }
  sheets.push({points,density,color,steps,lines,pace:.65+(a.pace??.5)})
 }
 return {sheets,stars}
}
function plasma(canvas,d,onPick,pose){
 const {sin,cos}=Math
 const ctx=canvas.getContext('2d')
 const N=Math.max(360,Math.min(620,Math.round(canvas.getBoundingClientRect().width*devicePixelRatio)))
 canvas.width=canvas.height=N
 const haze=document.createElement("canvas")
 haze.width=haze.height=Math.floor(N/5)
 const soft=haze.getContext("2d")
 const img=ctx.createImageData(N,N), pixels=img.data, light=new Float32Array(N*N*3)
 const {sheets,stars}=clouds(d), targets=[]
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let [yaw,pitch,time,paused]=pose||[0,0,0,reduced]
 let selected=0,drag=null,frame=0,last=0,visible=true
 function paint(){
  light.fill(0);targets.length=0
  const cy=cos(yaw),sy=sin(yaw),cx=cos(pitch),sx=sin(pitch)
  const size=N*(.443+.006*sin(time*.78))
  const sparks=[]
  sheets.forEach(({points,density,color,steps,lines,pace},i)=>{
   const focus=selected>=1&&selected<=8
   const gain=(focus?(selected===i+1?1.8:.07):1)*density*(N/540)**2
   const [r,g,b]=color
   const shift=.033*sin(time*.58*pace+i)
   for(let k=0;k<points.length;k+=4){
    const x=points[k],y=points[k+1]+shift*x,z=points[k+2]+shift
    const zz=z*cy-x*sy,depth=y*sx+zz*cx
    const s=size/(1-depth*.16)
    const X=N*.5+s*(x*cy+z*sy),Y=N*.5+s*(y*cx-zz*sx)
    const ix=X|0,iy=Y|0
    if(ix<1||iy<1||ix>=N-1||iy>=N-1)continue
    const h=k/4%steps
    const v=points[k+3]*gain*(.37+.17*depth)*(.86+.14*cos(h*.062-time*1.3*pace+i))
    if(k%96===0&&v>.012)targets.push([X,Y,i+1,v])
    if(k%1812===0&&v>.02)sparks.push([X,Y,v*2,false])
    const dx=X-ix,dy=Y-iy
    let at=(iy*N+ix)*3
    for(let n=0;n<4;n++){
     const a=v*(n&1?dx:1-dx)*(n<2?1-dy:dy)
     light[at]+=a*r;light[at+1]+=a*g;light[at+2]+=a*b
     at+=n===1?3*(N-1):3
    }
   }
   for(let j=i;j<Math.min(d.awards.length,24);j+=8){
    const k=4*((j*17+31)%lines*steps+Math.floor(steps*(.5+.33*sin(j*4.1+time*.12))))
    const x=points[k],y=points[k+1]+shift*x,z=points[k+2]+shift
    const zz=z*cy-x*sy,s=size/(1-(y*sx+zz*cx)*.16)
    sparks.push([N*.5+s*(x*cy+z*sy),N*.5+s*(y*cx-zz*sx),selected===11?1:focus?.12:.65,true])
   }
  })
  for(let i=0,j=0;i<light.length;i+=3,j+=4){
   const m=Math.max(light[i],light[i+1],light[i+2])
   if(m<.35){pixels[j+3]=0;continue}
   const alpha=255*m/(m+46)
   const lift=Math.min(135,m*.42)
   pixels[j]=light[i]*255/m+lift;pixels[j+1]=light[i+1]*255/m+lift;pixels[j+2]=light[i+2]*255/m+lift
   pixels[j+3]=alpha
  }
  ctx.putImageData(img,0,0)
  ctx.globalCompositeOperation='lighter'
  soft.clearRect(0,0,haze.width,haze.height)
  soft.drawImage(canvas,0,0,haze.width,haze.height)
  ctx.drawImage(haze,0,0,N,N)
  for(const [x,y,a,gold] of sparks){
   const radius=gold?N*.012:N*.005
   ctx.globalAlpha=Math.min(1,a)
   const halo=ctx.createRadialGradient(x,y,0,x,y,radius)
   halo.addColorStop(0,'white');halo.addColorStop(.21,gold?'#ffcd79':'#d7eaff8a');halo.addColorStop(1,'#b1ceff00')
   ctx.fillStyle=halo;ctx.fillRect(x-radius,y-radius,2*radius,2*radius)
  }
  // Project the luminous centres through the same camera as the dust.
  for(const [x,y,z,r,color] of stars){
   const zz=z*cy-x*sy,s=size/(1-(y*sx+zz*cx)*.16)
   const X=N*.5+s*(x*cy+z*sy),Y=N*.5+s*(y*cx-zz*sx)
   const radius=2*s*r*(1+.055*sin(time*1.8))
   ctx.globalAlpha=selected>0&&selected<9?.23:.94
   const halo=ctx.createRadialGradient(X,Y,0,X,Y,radius)
   halo.addColorStop(0,'white');halo.addColorStop(.065,'#fffaffef')
   halo.addColorStop(.2,'rgba('+color+',.6)');halo.addColorStop(1,'rgba('+color+',0)')
   ctx.fillStyle=halo;ctx.fillRect(X-radius,Y-radius,2*radius,2*radius)
   ctx.save();ctx.translate(X,Y)
   for(let j=0;j<4;j++){
    ctx.rotate(Math.PI/2)
    ctx.fillStyle='#e2edff92';ctx.beginPath();ctx.moveTo(-radius*.023,0)
    ctx.lineTo(0,radius*(j%2?.62:1));ctx.lineTo(radius*.023,0);ctx.fill()
   }
   ctx.restore()
  }
  ctx.globalAlpha=1
 }
 function run(now){
  frame=0
  if(!canvas.isConnected||!visible||paused||drag)return
  if(now-last>=50){
   if(!document.hidden&&(!canvas.closest('.sealCard')||!document.querySelector('.sealRoom[open]'))){
    time+=Math.min(.1,(now-last)/1000);paint()
   }
   last=now
  }
  start()
 }
 function start(){if(!frame&&!paused&&visible&&!drag)frame=requestAnimationFrame(run)}
 const observer=new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting
  if(!canvas.isConnected)observer.disconnect()
  else start()
 })
 observer.observe(canvas)
 canvas.onpointerdown=e=>{
  if(drag||e.button!==0)return
  canvas.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch,moved:false}
 }
 canvas.onpointermove=e=>{
  if(e.pointerId!==drag?.id)return
  const x=e.clientX-drag.x,y=e.clientY-drag.y
  if(!drag.moved&&Math.hypot(x,y)<4)return
  drag.moved=true
  yaw=drag.yaw+x*4/canvas.clientWidth;pitch=drag.pitch-y*4/canvas.clientWidth
  paint()
 }
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
  if(e.pointerId!==drag?.id)return
  const tap=!drag.moved&&e.type==='pointerup'
  drag=null;start()
  if(!tap)return
  const box=canvas.getBoundingClientRect()
  let best=24*N/box.width,id=0
  for(const [x,y,k,v] of targets){
   const dist=Math.hypot(x-(e.clientX-box.left)*N/box.width,y-(e.clientY-box.top)*N/box.height)/(1+v)
   if(dist<best){best=dist;id=k}
  }
  onPick(id)
 }
 function turn(key){
  if(key==='Home')yaw=pitch=0
  else if(key==='ArrowLeft')yaw-=.18
  else if(key==='ArrowRight')yaw+=.18
  else if(key==='ArrowUp')pitch+=.18
  else if(key==='ArrowDown')pitch-=.18
  else return false
  paint();return true
 }
 canvas.onkeydown=e=>{if(turn(e.key))e.preventDefault()}
 paint();start()
 return {pose:()=>[yaw,pitch,time,paused],turn,select(k){if(selected!==k){selected=k;paint()}},
  pause(){paused=!paused;start();return paused},
  stop(){observer.disconnect();cancelAnimationFrame(frame)}}
}
const caption=d=>!d.leaders.length?'Ожидает первых записей':(d.leaders.length>2?'Поровну у '+d.leaders.length+' Аспектов':d.leaders.map(a=>a.name).join(' и '))+' · '+days(d.leaders[0].dates.length)
function starscape(){
 const dots=Array.from({length:85},(_,i)=>'<circle cx="'+((29+i*67)%307)+'" cy="'+((52+i*i*31)%294)+'" r="'+(i%7?.48:.93)+'" opacity="'+(.25+i%6*.1)+'"/>').join('')
 return '<svg class="sealDust" aria-hidden="true" viewBox="0 0 310 300" fill="#c6d7ff">'+dots+'</svg>'
}
const glow=d=>'--beam:'+(d.leaders[0]?.color||'#b7bfff')+';--echo:'+(d.leaders[1]?.color||'#9b86fa')
export function sealCard(d){
 return '<section class="sealCard" style="'+glow(d)+'">'+starscape()+'<button class="sealHeading" data-do="signature">Сигнатура'+icon('expand')+'</button><canvas tabindex="0" aria-label="Вращайте сигнатуру пальцем или стрелками"></canvas><span class="sealTitle">'+title(d.level)+'　·　'+d.level+'</span><small>'+caption(d)+'</small><button class="sealHistory" data-do="signature">Эволюция по месяцам　→</button></section>'
}
export function drawSeal(d,canvas){
 plasma(canvas,d,()=>canvas.parentElement.querySelector('button').click())
}

export function explore(live,openDay,archive={},month=''){
 const keys=Object.keys(archive).sort()
 keys.push('')
 let current=keys.includes(month)?month:''
 const state=key=>!key?live:live.example?{...live,...archive[key]}:thaw(key,archive[key])
 const label=key=>live.example?state(key).level+' · '+title(state(key).level):key?monthName(key):'Сейчас'
 let d=state(current)
 const dialog=document.createElement('dialog')
 dialog.className='sealRoom'
 dialog.setAttribute('aria-label','Персональная сигнатура')
 dialog.style.cssText=glow(d)
 dialog.innerHTML='<header><b>'+(d.example?'Пример · '+d.example:'Сигнатура')+'</b><button autofocus aria-label="Закрыть">'+icon('close')+'</button></header>'+
 '<div class="sealTime"><button aria-label="Назад">‹</button><select aria-label="Версия сигнатуры">'+keys.map(k=>'<option value="'+k+'">'+label(k)+'</option>').join('')+'</select><button aria-label="Вперёд">›</button></div>'+
 '<div class="sealStage">'+starscape()+'<canvas tabindex="0" aria-label="Вращайте пальцем или стрелками. Выберите поток касанием или кнопкой ниже."></canvas>'+
 '<div class="sealTurn"><button data-turn="Home">Сбросить ракурс</button><button data-turn="Pause">Пауза</button></div></div>'+
 '<div class="sealPicker">'+d.rays.map((a,i)=>'<button aria-label="'+a.name+'" title="'+a.name+'" data-ray="'+(i+1)+'" style="--ray:'+a.color+'">'+glyph(a.id)+'</button>').join('')+'</div>'+
 '<div class="sealParts">'+['Цвет','Форма','Награды'].map((name,i)=>'<button data-ray="'+(i+9)+'">'+name+'</button>').join('')+'</div>'+
 '<div class="sealRead" aria-live="polite"></div>'
 document.body.append(dialog)
 let timer=0,play
 function halt(){
  clearInterval(timer);timer=0
  if(play)play.textContent=current===''?'Повторить показ':'Показать эволюцию'
 }
 if(live.example){
  play=document.createElement('button')
  play.className='sealHistory'
  dialog.querySelector('.sealTime').after(play)
  play.onclick=()=>{
   if(timer)return halt()
   if(!current)render(keys[0])
   play.textContent='Остановить показ'
   timer=setInterval(()=>{
    if(document.hidden)return
    render(keys[keys.indexOf(current)+1])
    if(!current)halt()
   },3000)
  }
  dialog.addEventListener('pointerdown',e=>{if(e.target!==play)halt()})
 }
 dialog.onclose=()=>{halt();redraw?.stop();dialog.remove()}
 dialog.querySelector('header button').onclick=()=>dialog.close()
 let stage=dialog.querySelector('canvas')
 const read=dialog.querySelector('.sealRead')

 let redraw,selected=0
 function pick(k){
  if(!k||k===selected)k=0
  selected=k
  dialog.dataset.part=k
  const a=d.rays[k-1]
  dialog.querySelectorAll('[data-ray]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.ray===k))
  redraw?.select(k)
  const paint=(name,note,detail='')=>{read.innerHTML='<b>'+name+'</b><p>'+note+'</p>'+detail}
  if(a){
   const last=a.dates.at(-1)
   paint(a.name+'　·　'+days(a.dates.length),last?
    'Чем больше активных дней, тем ярче и шире поток. Один день учитывается один раз.':
    'Поток окрасится после первой записи в этом Аспекте.',
    last&&!d.example?'<small>'+a.xp.toLocaleString('ru-RU')+' XP　·　Результатов '+a.results+'</small>'+(d.month?'':'<button class="sealLast">Последняя запись · '+dateLabel(last)+'　→</button>'):'')
   if(last&&!d.example&&!d.month)read.querySelector('button').onclick=()=>{dialog.close();openDay(last)}
  }else if(k===9)paint('Цвет · Уровень '+d.level,'В туманности преобладают цвета Аспектов с наибольшим числом активных дней.', '<small>'+caption(d)+'</small>')
  else if(k===10)paint('Форма · '+title(d.level),forms[d.stage]+' Частота записей задаёт скорость течения, результаты меняют изгибы.')
  else if(k===11){
   paint('Награды · '+d.awards.length,'Каждый из первых 24 артефактов добавляет золотую искру.',d.awards.length&&!d.example?'<small>'+d.awards.slice(-3).map(a=>esc(a.name)).join(' · ')+'</small>':'')
  }else paint(title(d.level)+'　·　Уровень '+d.level,d.example?forms[d.stage]:d.month?'Слепок на конец месяца. Выберите поток для подробностей.':keys.length===1?'Вращайте пальцем. Первый слепок появится в новом месяце, когда все начатые дни закрыты.':'Выберите месяц или коснитесь потока.','<small>'+(d.example?d.elapsed+' · ':'' )+caption(d)+'</small>')
 }
 dialog.querySelectorAll('[data-ray]').forEach(b=>b.onclick=()=>{
  const k=+b.dataset.ray
  pick(k)
 })
 function render(key){
  current=key
  if(!timer)halt()
  d=state(key)
  dialog.style.cssText=glow(d)
  const fresh=stage.cloneNode(false)
  stage.replaceWith(fresh);stage=fresh
  const part=selected
  selected=0
  const pose=redraw?.pose()
  redraw?.stop()
  redraw=plasma(stage,d,pick,pose)
  dialog.querySelector('[data-turn=Home]').onclick=()=>redraw.turn('Home')
  const pause=dialog.querySelector('[data-turn=Pause]')
  const update=paused=>pause.textContent=paused?'Продолжить':'Пауза'
  update(redraw.pose()[3])
  pause.onclick=()=>update(redraw.pause())
  pick(part)
  {
   const [prev,next]=dialog.querySelectorAll('.sealTime button')
   const select=dialog.querySelector('select')
   const index=keys.indexOf(current)
   select.value=key
   prev.disabled=index===0;next.disabled=index===keys.length-1
   prev.onclick=()=>{halt();render(keys[index-1])}
   next.onclick=()=>{halt();render(keys[index+1])}
   select.onchange=()=>{halt();render(select.value)}
  }
 }
 dialog.showModal()
 render(current)
 return dialog
}
