import {A,aspects,monthName,plural} from './core.js'
import {closed,projected,inside} from './engine.js'
import {changes,fragment} from './dawn.js'
import {medal,tint,inspect} from './medals.js'
import {rank,moods,tension} from './rules.js'
import {esc,dateLabel} from './ui.js'

const fmt=n=>n.toLocaleString('ru-RU',{maximumFractionDigits:1})
const days=n=>n+' '+plural(n,'день','дня','дней')
function theatre(title){
 const d=document.createElement('dialog')
 d.className='cinema'
 d.setAttribute('aria-label',title)
 d.onclose=()=>d.remove()
 document.body.append(d)
 return d
}
function frame(color,major){
 const ticks=Array.from({length:96},(_,i)=>'<path d="M150 8v'+(i%8?3:10)+'" transform="rotate('+3.75*i+' 150 150)"/>').join('')
 return '<svg class="haloFrame" aria-hidden="true" viewBox="0 0 300 300" fill="none" stroke="'+color+'"><g opacity=".55">'+ticks+'</g><circle cx="150" cy="150" r="127" opacity=".32"/>'+
 (major?'<circle cx="150" cy="150" r="119" stroke-dasharray="48 14" opacity=".58"/><path d="M150 1L153 19 150 30 147 19Z M150 299L153 281 150 270 147 281Z" fill="'+color+'"/>':'')+'</svg>'
}
export function present(a){
 const d=theatre('Вручение артефакта')
 const major=['epoch','level'].includes(a.design),color=tint(a)
 d.style.setProperty('--tone',color)
 d.classList.add('presentation','relic-'+a.design)
 d.innerHTML='<div class="relicScene"><div class="filmKicker">'+(major?'Реликвия':'Артефакт')+'　·　'+(a.design==='epoch'?a.date.slice(0,4):dateLabel(a.date))+'</div>'+
 '<div class="relicStage">'+frame(color,major)+'<canvas tabindex="0" aria-label="Вращать артефакт пальцем или стрелками"></canvas></div>'+
 '<div class="relicCaption"><h2>'+esc(a.name)+'</h2><p>'+esc(a.label)+'</p></div>'+
 '<button autofocus class="primary fill">Продолжить</button></div>'
 d.querySelector('button').onclick=()=>d.close()
 d.showModal()
 inspect(d.querySelector('canvas'),a,true)
}
function leaders(rows,get,labels){
 const counts=labels.map(()=>0)
 for(const r of rows){
  const i=get(r.day)
  if(i!=null&&i>=0)counts[i]++
 }
 const high=Math.max(...counts)
 if(!high)return ''
 const top=labels.filter((_,i)=>counts[i]===high)
 return {name:top.length>2?'Поровну · '+top.length:top.join(' / '),count:(top.length>1?'по ':'')+days(high)}
}
function portrait(counts){
 const total=Math.max(...counts,1)
 return '<svg class="starPrint" viewBox="-145 -145 290 290" aria-hidden="true">'+[45,82,119].map(r=>'<circle r="'+r+'" fill="none" stroke="#c0d4ff44" stroke-dasharray="1 4"/>').join('')+
 counts.map((v,i)=>{
  const y=26+94*Math.sqrt(v/total),c=aspects[i].color
  return '<g transform="rotate('+45*i+')" opacity="'+(v?1:.15)+'"><path d="M0 -18V-128" stroke="#ffffff44"/><path d="M0 -12L-7 -'+y*.66+' 0 -'+y+' 7 -'+y*.66+'Z" fill="'+c+'" fill-opacity=".29" stroke="'+c+'"/><circle cy="-'+y+'" r="3" fill="white"/></g>'
 }).join('')+'<circle r="6" fill="white"/></svg>'
}
function scenes({p,summary:s,preview,rows,events,awards,today}){
 const start=s.start,end=preview?today:s.end,week=p==='week'
 const during=x=>inside(x.date,start,end)
 const history=rows.filter(r=>during(r)&&closed(r.day))
 const graded=history.filter(r=>r.score!=null).sort((a,b)=>b.score-a.score)
 const items=awards.filter(during)
 const active=aspects.map((a,i)=>({...a,n:s.counts[i]})).filter(a=>a.n).sort((a,b)=>b.n-a.n)
 const month=+start.slice(5,7),year=start.slice(0,4)
 const title={week:'Неделя',month:monthName(start),quarter:['I','II','III','IV'][Math.floor((month-1)/3)]+' квартал · '+year,year:'Эпоха '+year}[p]
 const span=dateLabel(s.trackedStart||start)+' — '+dateLabel(end)
 const cards=[]
 const add=(label,big,detail,bg,art='',color='#baaaff')=>cards.push({label,big,detail,bg,art,color})
 const recorded=rows.filter(r=>during(r)&&(r.day||r.events.length||r.notes.length))
 const coast='horizon-'+Math.floor(+end.slice(5,7)%12/3)+'-'
 add(preview?'Предпросмотр':'AEON',title,span+'\n'+(recorded.length?'С записями · '+days(recorded.length):'Пока нет записей'),'valley-'+end.slice(5,7))
 if(!recorded.length)return cards
 if(p==='quarter'||p==='year'){
  const bins=Array.from({length:+end.slice(5,7)-month+1},(_,i)=>{
   const key=year+'-'+String(month+i).padStart(2,'0')
   const group=recorded.filter(r=>r.date.startsWith(key))
   return {name:monthName(key).split(' ')[0],n:group.length}
  })
  const max=Math.max(...bins.map(b=>b.n))
  const top=bins.filter(b=>b.n===max)
  const chart='<div class="filmMonths">'+bins.map(b=>'<span class="'+(b.n===max?'peak':'')+'"><b>'+(b.n||'—')+'</b><i style="height:'+Math.max(1,Math.round(115*b.n/max))+'px"></i>'+b.name.slice(0,bins.length>6?1:3)+'</span>').join('')+'</div>'
  add('Дни с записями',top.length>2?'Поровну · '+top.length:top.map(b=>b.name).join(' и '),(top.length>1?'По ':'')+days(max)+' с записями'+(bins.length>1?' · больше всего за период':''),'veil',chart,'#8dcfff')
 }
 if((p==='quarter'||p==='year')&&recorded.length){
  const series=aspects.map(a=>({a,n:recorded.filter(r=>r.events.some(e=>e.aspects.includes(a.id))).length})).filter(x=>x.n).sort((a,b)=>b.n-a.n)
  const trend=series.slice(0,4).map(({a})=>{
   const counts=binsForAspect(a.id)
   return a.name+'   '+counts.join('   ›   ')
  })
  function binsForAspect(id){
   const spans=p==='year'?4:3
   return Array.from({length:spans},(_,i)=>recorded.filter(r=>Math.floor((Number(r.date.slice(5,7))-month)/(p==='year'?3:1))===i&&r.events.some(e=>e.aspects.includes(id))).length)
  }
  if(trend.length)add('Дни активности по Аспектам',p==='year'?'По кварталам':'По месяцам',trend.join('\n'),'valley-08','','#abdfff')
 }
 if(active.length&&!week){
  const a=active[0],top=active.filter(x=>x.n===a.n)
  add('Больше всего записей',top.length>2?'Поровну · '+top.length:top.map(x=>x.name).join(' и '),(top.length>1?'По ':'')+a.n+' '+plural(a.n,'запись','записи','записей')+'\nАктивных Аспектов · '+active.length,top.length===1?(a.id==='sport'?'athletics':a.id):'phases','',a.color)
 }
 if(!week&&s.moments.length){
  const wins=[...new Set(s.moments.map(m=>m.title))]
  add('Проекты и достижения',wins[0],wins.slice(1,3).join('\n')+'\nЗавершено проектов · '+s.projects+'　Рекордов · '+s.records,coast+'2','','#ffcc89')
 }
 if(graded.length){
  const best=graded[0],ties=graded.filter(r=>r.score===best.score)
  add(ties.length>1?'Лучшие дни':'Лучший день',rank(best.score),best.score+' из 100\n'+(ties.length>2?days(ties.length):ties.map(r=>dateLabel(r.date)).join(' · ')),'rest','','#9fccff')
 }
 if(!week){
  const mood=leaders(history,d=>d.mood,moods)
  const stress=leaders(history,d=>d.tension||null,tension)
  if(mood||stress)add('Чаще всего',mood?mood.name:'Напряжение',(mood?'Атмосфера · '+mood.count+'\n':'')+(stress?'Напряжение · '+stress.name+' · '+stress.count:'').trim(),coast+'3')
  if(items.length)add('Сокровищница',items.length+' '+plural(items.length,'артефакт','артефакта','артефактов'),items.slice(0,3).map(a=>a.name).join('\n'),'veil','<div class="filmMedals">'+items.slice(0,3).map(medal).join('')+'</div>',tint(items[0]))
  const delta=changes(projected(events),end,start)
  if(delta.stars.size)add('Нексус','Новых звёзд · '+delta.added,'Обновлено · '+(delta.stars.size-delta.added)+'　Новых связей · '+delta.edges.size,'veil','<div class="filmGalaxy">'+fragment(delta)+'</div>')
 }
 add(preview?'На сегодня':'Итоги периода',fmt(s.xp)+' XP',(s.tasks?'Выполнено задач · '+s.done+' из '+s.tasks:'Без задач в плане')+'\n'+(s.graded?rank(s.score)+'　·　С оценкой '+days(s.graded):'Пока без оценки'),week?coast+'2':'veil',!week&&active.length?portrait(s.counts):'')
 if(p==='year'){
  const first=graded.slice().sort((a,b)=>a.date.localeCompare(b.date))
  if(first.length>1)add('Эволюция','От '+rank(first[0].score)+' до '+rank(first.at(-1).score),'Первый и последний оценённые дни','valley-11','','#cebafa')
  add('В титрах','Ты и Эон','История '+year+' года · '+days(recorded.length)+' с записями\n'+fmt(s.xp)+' XP · продолжение следует','valley-12','','#ffd397')
 }
 return cards
}
export function playPeriod(data){
 const cards=scenes(data),d=theatre('Итоги периода')
 let index=0,origin
 const exit=data.preview?'Закрыть':'К отчёту'
 d.innerHTML='<div class="filmRail"></div><div class="filmTop"><img src="assets/aeon.svg" alt="AEON"><button>'+exit+'</button></div><div class="filmScene" aria-live="polite"></div><div class="filmNav"><button aria-label="Назад">←</button><small></small><button class="primary" autofocus></button></div>'
 const [quit,prev,next]=d.querySelectorAll('button')
 const stage=d.querySelector('.filmScene')
 if(data.p==='year'){
  const sound=new Audio('assets/epoch.mp3'),toggle=document.createElement('button')
  sound.preload='none';sound.volume=.65
  toggle.textContent='♫ Музыка'
  toggle.onclick=async()=>{
   if(!sound.paused){sound.pause();return}
   try{await sound.play()}catch{toggle.textContent='Звук недоступен'}
  }
  sound.onpause=()=>toggle.textContent='♫ Музыка'
  sound.onplay=()=>toggle.textContent='Ⅱ Пауза'
  d.addEventListener('close',()=>{sound.pause();sound.removeAttribute('src');sound.load()},{once:true})
  quit.before(toggle)
 }
 function show(i){
  index=i
  const c=cards[i]
  d.style.setProperty('--tone',c.color)
  stage.innerHTML='<div class="filmArt" style="background-image:url(assets/'+c.bg+'.webp)"></div>'+c.art+'<div class="cinemaText"><div class="filmKicker">'+c.label+'</div><h2>'+esc(c.big)+'</h2><p>'+esc(c.detail.trim())+'</p></div>'
  stage.scrollTop=0
  d.querySelector('.filmRail').innerHTML=cards.map((_,j)=>'<i class="'+(j<=i?'passed':'')+'"></i>').join('')
  d.querySelector('small').textContent=(i+1)+' / '+cards.length
  prev.disabled=i===0
  next.textContent=i===cards.length-1?exit:'Дальше　→'
 }
 quit.onclick=()=>d.close()
 prev.onclick=()=>{if(index)show(index-1)}
 next.onclick=()=>index===cards.length-1?d.close():show(index+1)
 d.onkeydown=e=>{
  if(e.key==='ArrowRight')next.click()
  if(e.key==='ArrowLeft')prev.click()
 }
 stage.onpointerdown=e=>{if(e.isPrimary){origin=e;stage.setPointerCapture(e.pointerId)}}
 stage.onpointerup=e=>{
  if(origin?.pointerId!==e.pointerId)return
  const x=e.clientX-origin.clientX,y=e.clientY-origin.clientY
  origin=null
  if(Math.abs(x)>Math.max(45,Math.abs(y)*1.5))(x<0?next:prev).click()
 }
 show(0);d.showModal()
}
