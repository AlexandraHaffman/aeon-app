import {A,key,aspects,monthName,plural} from './core.js'
import {closed,projected,inside} from './engine.js'
import {changes,fragment} from './dawn.js'
import {medal,tint,inspect} from './medals.js'
import {rank,moods} from './rules.js'
import {helios} from './helios.js'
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
function portrait(counts){
 const total=Math.max(...counts,1)
 return '<svg class="starPrint" viewBox="-145 -145 290 290" aria-hidden="true">'+[45,82,119].map(r=>'<circle r="'+r+'" fill="none" stroke="#c0d4ff44" stroke-dasharray="1 4"/>').join('')+
 counts.map((v,i)=>{
  const y=26+94*Math.sqrt(v/total),c=aspects[i].color
  return '<g transform="rotate('+45*i+')" opacity="'+(v?1:.15)+'"><path d="M0 -18V-128" stroke="#ffffff44"/><path d="M0 -12L-7 -'+y*.66+' 0 -'+y+' 7 -'+y*.66+'Z" fill="'+c+'" fill-opacity=".29" stroke="'+c+'"/><circle cy="-'+y+'" r="3" fill="white"/></g>'
 }).join('')+'<circle r="6" fill="white"/></svg>'
}
function orbitNumber(number,unit,fraction=1){
 const part=Math.min(1,Math.max(0,fraction))
 return '<div class="scoreOrbit"><svg aria-hidden="true" viewBox="-150 -150 300 300" fill="none" stroke="currentColor">'+
 '<ellipse rx="146" ry="68" transform="rotate(-32)" opacity=".34"/><ellipse rx="144" ry="78" transform="rotate(-33)" opacity=".18"/>'+
 '<circle r="111" opacity=".21"/><circle r="120" stroke-dasharray="1 5.283" opacity=".65" stroke-width="4"/>'+
 '<circle class="orbitTrace" transform="rotate(-90)" r="111" pathLength="100" stroke-dasharray="'+part*100+' 100" stroke-width="2"/>'+
 '<circle cy="-111" r="4" fill="white" transform="rotate('+part*360+')"/></svg><strong>'+esc(String(number))+'</strong><span>'+esc(unit)+'</span></div>'
}
function scenes({p,summary:s,preview,rows,events,awards,today,starFor}){
 const start=s.trackedStart||s.start,end=preview&&today<s.end?today:s.end
 const during=x=>inside(x.date,start,end)
 const recorded=rows.filter(r=>during(r)&&(r.day||r.events.length||r.notes.length)).sort((a,b)=>a.date.localeCompare(b.date))
 const graded=recorded.filter(r=>closed(r.day)&&r.score!=null).sort((a,b)=>b.score-a.score)
 const journal=recorded.flatMap(r=>r.events).filter(e=>!e.baseline)
 const month=+s.start.slice(5,7),year=s.start.slice(0,4)
 const title={week:'Неделя',month:monthName(s.start),quarter:['I','II','III','IV'][Math.floor((month-1)/3)]+' квартал '+year,year:year}[p]
 const span=dateLabel(start)+' — '+dateLabel(end)
 const cards=[]
 const add=(label,big,detail,art='',color='#baaaff')=>cards.push({label,big,detail,art,color})
 const counts=aspects.map(a=>journal.filter(e=>e.aspects.includes(a.id)).length)
 const active=aspects.map((a,i)=>({...a,n:counts[i]})).filter(a=>a.n).sort((a,b)=>b.n-a.n)
 const pluralN=(n,...forms)=>fmt(n)+' '+plural(n,...forms)
 const noteDays=n=>pluralN(n,'день с записями','дня с записями','дней с записями')
 add(preview?'Предпросмотр':p==='year'?'Итоги года':'Итоги',title,span+'\n'+(recorded.length?noteDays(recorded.length):'Пока нет записей'),portrait(counts))
 if(!recorded.length)return cards
 if(p==='quarter'||p==='year'){
  const bins=[]
  for(let m=+start.slice(5,7);m<=+end.slice(5,7);m++){
   const key=year+'-'+String(m).padStart(2,'0')
   bins.push({name:monthName(key).split(' ')[0],n:recorded.filter(r=>r.date.startsWith(key)).length})
  }
  if(bins.length>1){
   const max=Math.max(...bins.map(b=>b.n)),top=bins.filter(b=>b.n===max)
   const chart='<div class="filmMonths">'+bins.map(b=>'<span class="'+(b.n===max?'peak':'')+'"><b>'+(b.n||'—')+'</b><i style="height:'+Math.max(1,Math.round(145*b.n/max))+'px"></i>'+b.name.slice(0,3)+'</span>').join('')+'</div>'
   add(p==='year'?'Ритм года':'Ритм квартала',noteDays(max),(top.length===1?'Больше всего записанных дней за период — '+top[0].name.toLowerCase()+'.':'Столько дней отмечено в каждом из '+top.length+' самых активных месяцев.'),chart,'#8dcfff')
  }
 }
 if(active.length){
  const first=active[0],top=active.filter(a=>a.n===first.n)
  const bars='<div class="aspectBars">'+active.slice(0,5).map(a=>'<div style="--ink:'+a.color+'"><span>'+a.name+'</span><b>'+a.n+'</b><i style="width:'+100*a.n/first.n+'%"></i></div>').join('')+'</div>'
  const main=top.length===1?first.name:top.length===2?top.map(a=>a.name).join(' и '):'Поровну'
  const n=recorded.filter(r=>r.events.some(e=>e.aspects.includes(first.id))).length
  add('Больше всего записей',main,top.length===1?pluralN(first.n,'запись','записи','записей')+' за '+days(n):'У '+top.length+' Аспектов по '+pluralN(first.n,'записи','записи','записей')+'.',bars,first.color)
 }
 if((p==='year'||p==='quarter')&&active.length){
  const best=active[0]
  const bins=new Map()
  for(const row of recorded){
   const month=Number(row.date.slice(5,7))
   const label=p==='year'?['I','II','III','IV'][Math.floor((month-1)/3)]+' квартал':monthName(row.date.slice(0,7)).split(' ')[0]
   bins.set(label,(bins.get(label)||0)+(row.events.some(e=>!e.baseline&&e.aspects.includes(best.id))?1:0))
  }
  if(bins.size>1){
   const peak=Math.max(...bins.values(),1)
   const art='<div class="aspectBars">'+[...bins].map(([label,n])=>'<div style="--ink:'+best.color+'"><span>'+label+'</span><b>'+n+'</b><i style="width:'+100*n/peak+'%"></i></div>').join('')+'</div>'
   add('Дни активности',best.name,'Сколько дней ты делала записи в этом Аспекте '+(p==='year'?'по кварталам.':'по месяцам.'),art,best.color)
  }
 }
 const metrics=[
  [s.words,'слов','Творчество','art',e=>e.words],
  [s.distance,'км','Дистанция','sport',e=>e.distance],
  [s.study,'мин','Познание','learn',e=>e.aspects[0]==='learn'&&e.minutes],
  [s.posts,'публикаций','Присутствие','media',e=>e.type==='post'&&(e.posts??1)]]
 const highlights=metrics.filter(([n,,,,fn])=>n>0&&journal.some(fn)).map(([n,unit,label,id,fn])=>{
  const groups=recorded.map(r=>({date:r.date,value:r.events.reduce((v,e)=>v+(e.baseline?0:Number(fn(e))||0),0)})).filter(b=>b.value>0)
  return {groups,n,unit,label,id}
 }).sort((a,b)=>b.groups.length-a.groups.length)
 for(const {groups,n,unit,label,id} of highlights.slice(0,p==='week'?1:p==='year'?3:2)){
  const best=groups.reduce((a,b)=>a.value>=b.value?a:b)
  const one=groups.length===1
  const pretty=x=>id==='art'?pluralN(x,'слово','слова','слов'):id==='media'?pluralN(x,'публикация','публикации','публикаций'):fmt(x)+' '+unit
  const detail=one?dateLabel(best.date):'Максимум за день — '+pretty(best.value)+'.\n'+dateLabel(best.date)
  add(label,pretty(n),detail,orbitNumber(groups.length,plural(groups.length,'день','дня','дней'),groups.length/recorded.length),A[id].color)
 }
 const milestones=journal.filter(e=>e.kind==='record'||e.kind==='achievement'||e.kind==='project'&&e.progress===100)
 for(const [kind,label] of [['record','Личный рекорд'],['project','Завершён проект'],['achievement','Достижение']]){
  const list=milestones.filter(e=>e.kind===kind&&e.title).sort((a,b)=>(b.weight||0)-(a.weight||0)||b.date.localeCompare(a.date))
  if(!list.length)continue
  const e=list[0],a=A[e.aspects[0]]
  const total=kind==='project'?new Set(list.map(key)).size:list.length
  const unit=kind==='record'?plural(total,'рекорд','рекорда','рекордов'):kind==='project'?plural(total,'проект','проекта','проектов'):plural(total,'достижение','достижения','достижений')
  const result=kind==='record'&&e.result?String(e.result).trim():''
  const short=result&&result.match(/^([0-9]{1,4}(?:[.,]\d{1,2})?)\s+(.{1,19})$/u)
  const stamp=fmt(total)+' '+unit+' за период'
  const picks=kind==='project'?[...new Map(list.slice().reverse().map(x=>[key(x),x])).values()].reverse():list
  const art=short?orbitNumber(short[1],short[2]):'<div class="milestoneDates">'+picks.slice(0,3).sort((a,b)=>a.date.localeCompare(b.date)).map(x=>'<div><small>'+esc(dateLabel(x.date))+' · '+esc(A[x.aspects[0]].name)+'</small><b>'+esc(x.title)+'</b>'+(x.result?'<span>'+esc(x.result)+'</span>':'')+'</div>').join('')+'</div>'
  if(short)add(label+' · '+a.name,e.title,dateLabel(e.date)+'\n'+stamp,art,a.color)
  else add(kind==='project'?'Завершённые проекты':kind==='record'?'Личные рекорды':'Достижения',total+' '+unit,total>3?'Три события из журнала за период':span,art,a.color)
 }
 if(graded.length){
  const best=graded[0],ties=graded.filter(r=>r.score===best.score)
  const tasks=best.planned?'Выполнено задач — '+best.completed+' из '+best.planned+'.':''
  const context=ties.length>1?'Такую оценку получили '+days(ties.length)+'.':tasks
  const star=starFor?.(best.date,best.score)
  add((ties.length>1?'Один из лучших дней':'Лучший день')+' · '+dateLabel(best.date),rank(best.score),best.score+' из 100'+(context?'\n'+context:''),star?'<div class="filmSun">'+star+'</div>':orbitNumber(best.score,'из 100',best.score/100),'#ffcf89')
 }
 if(p!=='week'){
  const feelings=recorded.filter(r=>closed(r.day)&&moods[r.day.mood])
  if(feelings.length>=2){
   const moodCounts=moods.map((name,i)=>({name,n:feelings.filter(r=>r.day.mood===i).length})).filter(x=>x.n).sort((a,b)=>b.n-a.n)
   const top=moodCounts[0]
   const art='<div class="aspectBars">'+moodCounts.slice(0,4).map(({name,n})=>'<div style="--ink:#9fdcff"><span>'+esc(name)+'</span><b>'+n+'</b><i style="width:'+100*n/feelings.length+'%"></i></div>').join('')+'</div>'
   add('Настроение',top.n===moodCounts[1]?.n?'Дневник эмоций':top.name,'Дней с отметкой настроения — '+feelings.length+'.',art,'#9fdcff')
  }
  const items=awards.filter(during)
  if(items.length)add('Сокровищница',pluralN(items.length,'артефакт','артефакта','артефактов'),'Последняя награда — «'+items.slice().sort((a,b)=>b.date.localeCompare(a.date))[0].name+'».','<div class="filmMedals">'+items.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,3).map(medal).join('')+'</div>',tint(items[0]))
  const delta=changes(projected(events),end,start)
  if(delta.stars.size)add('Нексус',delta.added?pluralN(delta.added,'новая звезда','новые звезды','новых звёзд'):'Рост созвездий',[delta.stars.size>delta.added?'Обновлено звёзд — '+(delta.stars.size-delta.added):'',delta.edges.size?'Новых связей — '+delta.edges.size:''].filter(Boolean).join('\n'),'<div class="filmGalaxy">'+fragment(delta)+'</div>')
 }
 add(preview?'На сегодня':'Итог',fmt(s.xp)+' XP',s.tasks?'Выполнено задач — '+s.done+' из '+s.tasks+'.':noteDays(recorded.length),s.graded&&s.score!=null?orbitNumber(s.score,rank(s.score),s.score/100):portrait(counts),'#b6d3ff')
 if(p==='year')add('AEON   /   '+year,'Ты и Эон','Начало периода — '+dateLabel(start)+'.\n'+noteDays(recorded.length)+'.',portrait(counts),'#ffd397')
 return cards
}
export function playPeriod(data){
 const cards=scenes(data),d=theatre('Итоги периода')
 d.classList.add('chronicleFilm')
 let index=0,origin,stopStar
 d.addEventListener("close",()=>stopStar?.(),{once:true})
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
  stage.innerHTML='<div class="filmArt"></div>'+c.art+'<div class="cinemaText"><div class="filmKicker">'+esc(c.label)+'</div><h2>'+esc(c.big)+'</h2><p>'+esc(c.detail.trim())+'</p></div>'
  stopStar?.()
  const canvas=stage.querySelector('.filmSun canvas')
  stopStar=canvas?helios(canvas,true):null
  stage.scrollTop=0
  d.querySelector('.filmRail').innerHTML=cards.map((_,j)=>'<i class="'+(j<=i?'passed':'')+'"></i>').join('')
  d.querySelector('.filmNav small').textContent=(i+1)+' / '+cards.length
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
