import {esc as E} from './ui.js'
import {bounds,shift} from './engine.js'
const label=d=>new Date(d+'T12:00:00').toLocaleDateString('ru',{day:'numeric',month:'short'})
const dayDiff=(a,b)=>Math.round((Date.parse(a)-Date.parse(b))/86400000)
const time=m=>m>=60?Math.floor(m/60)+' ч'+(m%60?' '+m%60+' мин':''):m+' мин'
export function upcoming(d,tasks,w,remind,b,I,series=[]){
 const items=[]
 function put(date,kind,name,action,key,icon,urgent=false){
  if(date)items.push({date,kind,name,action,key,icon,urgent})
 }
 for(const t of tasks){
  const from=t.dueType==='range'&&t.wFrom
  const alarm=t.reminder||(t.due&&remind(t))
  const due=t.due
  const action=t.countGoal||t.wordGoal?'Jump':'Edit'
  if(from&&from>=d&&from!==due)put(from,'Начало',t.title,action,t.id,'sun')
  if(t.wControl&&t.wControl!==due)put(t.wControl,'Контроль',t.title,action,t.id,'clock',t.wControl<=d)
  if(due)put(due,t.wStrict?'Сдать до':'Срок',t.title,action,t.id,'cal',due<=d)
  if(alarm&&alarm<=d&&(!due||due>d)&&!t.wControl&&t.date>d)put(d,'Напоминание',t.title,action,t.id,'clock')
  else if(alarm>d&&t.reminder&&alarm!==from&&alarm!==due)put(alarm,'Напоминание',t.title,action,t.id,'clock')
 }
 for(const x of series)put(x.reminder<d?d:x.reminder,'Повтор',x.title+' · '+label(x.date),'Cal',x.date,'clock')
 for(const c of w.checks)if(c.stage!=='done')put(c.date,'Проверка',c.name,'Check',c.id,'shield',c.date<=d)
 for(const k of new Set(w.duties)){
  if(k>=d)put(k,'Дежурство','Заступление','Cal',k,'orbit')
  if(shift(k,1)>=d)put(shift(k,1),'Дежурство','Сдача','Cal',shift(k,1),'orbit')
 }
 if(!items.length)return ''
 items.sort((x,y)=>x.date.localeCompare(y.date))
 return '<section class="wAhead"><h2>Ближайшие события</h2><div class="wRail">'+items.map(x=>{
  const delta=dayDiff(x.date,d)
  const when=delta===0?'Сегодня':delta===1?'Завтра':label(x.date)+(x.date.slice(0,4)!==d.slice(0,4)?' '+x.date.slice(0,4):'')
  return b(x.action,'<span>'+I(x.icon,16)+E(x.kind)+'</span><strong>'+when+'</strong><small>'+E(x.name)+'</small>',x.key,'wStop'+(x.urgent?' near':''))
 }).join('')+'</div></section>'
}
export function analytics(db,m,now,period,b,I,fold){
 const [a,z]=bounds(now,period),end=z<now?z:now,inside=k=>k>=a&&k<=end
 const w=db.workDesk||{checks:[],groups:[]},lookup=new Map(db.tasks.map(t=>[t.id,t]))
 const events=db.events.filter(e=>inside(e.date)&&e.aspects[0]==='work'&&!e.baseline&&e.kind!=='topic')
 const tasks=events.filter(e=>e.task&&!e.wAgain),due=tasks.filter(e=>e.wStrict&&e.wDue),ok=due.filter(e=>e.date<=e.wDue).length
 const award=m.achievements.filter(e=>e.aspect==='work'&&inside(e.date))
 const days=new Map(),groups=new Map(),duty=events.filter(e=>e.wShift)
 for(let k=a;k<=end;k=shift(k,1))days.set(k,{min:0,n:0,worked:false})
 for(const d of db.days)if(inside(d.date)&&(d.workPresent||d.workDuty))days.get(d.date).worked=true
 for(const e of events){
  const day=days.get(e.date)
  day.min+=e.minutes||0
  if(e.kind==='activity')day.worked=true
  if(!e.task||e.wAgain)continue
  day.n++
  const k=lookup.get(e.task)?.wGroup||e.parent
  const group=w.groups.find(g=>g.id===k)
  groups.set(group,(groups.get(group)||0)+1)
 }
 const daily=[...days],worked=daily.filter(([,v])=>v.worked).length
 const block=(title,body)=>'<section class="wPanel wReport"><h3>'+title+'</h3>'+body+'</section>'
 const metric=(v,s)=>'<div><strong>'+v+'</strong><small>'+s+'</small></div>'
 const total=events.reduce((n,e)=>n+(m.paid.get(e.id)||0),0)
 const heading='<div class="wPeriod">'+label(a)+' — '+label(end)+' '+end.slice(0,4)+'</div><div class="wSummary">'+metric(worked,'Дней работы')+metric(tasks.length,'Поручений')+metric(total,'XP')+'</div>'
 const width=period==='year'?27:period==='quarter'?14:7
 const offset=(new Date(a).getUTCDay()+6)%7
 const short=width===7
 const heat=(short?'<div class="wWeek">'+['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(x=>'<span>'+x+'</span>').join('')+'</div>':'')+'<div class="wHeat" style="--cols:'+width+'">'+'<i></i>'.repeat(offset)+daily.map(([k,v])=>{
  const level=v.min?v.min>=300?5:v.min>=180?4:v.min>=60?3:2:v.worked||v.n?1:0
  if(short)return b('Cal',String(+k.slice(-2)),k,'h'+level)
  return '<i class="h'+level+'" title="'+label(k)+' · '+time(v.min)+'"></i>'
 }).join('')+'</div>'
 const sum=daily.reduce((n,[,v])=>n+v.min,0)
 let html=heading+'<div class="wCharts"><div>'+block('Нагрузка · '+time(sum),heat+
 '<div class="wLegend">Нет записей <i></i> 5 ч и более</div><small>Чем ярче день, тем больше минут записано. Серо-синий — работа без указания времени.</small>'+
 '<div class="wDetail">'+fold('Дни с записями',daily.filter(([,v])=>v.worked||v.n||v.min).map(([k,v])=>b('Cal',label(k)+' · '+(v.min?time(v.min):'без времени')+' · задач '+v.n,k,'foot')).join('')||'<small>Пока нет записей</small>')+'</div>')
 if(tasks.length){
  const bins=[]
  for(const [date,v] of daily){
   const key=period==='year'?date.slice(0,7):period==='quarter'?bounds(date,'week')[0]:date
   if(bins.at(-1)?.key!==key)bins.push({key,n:0})
   bins.at(-1).n+=v.n
  }
  const max=Math.max(...bins.map(x=>x.n)),step=300/bins.length
  const bars=bins.map((x,i)=>{
   const h=x.n/max*64,c=(i+.5)*step
   return '<rect x="'+(c-step*.31)+'" y="'+(84-h)+'" width="'+step*.62+'" height="'+(h||1)+'" rx="2" fill="url(#workBars)"/>'+(x.n?'<text x="'+c+'" y="'+(79-h)+'" fill="#ddd7ff" font-size="'+Math.min(11,step*.82)+'" text-anchor="middle">'+x.n+'</text>':'')
  }).join('')
  html+=block('Закрытые поручения','<svg viewBox="0 0 300 90" aria-label="Выполнено поручений '+tasks.length+'"><defs><linearGradient id="workBars" x2="0" y2="1"><stop stop-color="#c1b2ff"/><stop offset="1" stop-color="#546fbd" stop-opacity=".45"/></linearGradient></defs>'+bars+'</svg><div class="wLegend">'+label(a)+'<span>'+({year:'По месяцам',quarter:'По неделям'}[period]||'По дням')+'</span>'+label(end)+'</div>')
 }
 html+='</div><div>'
 if(due.length)html+=block('Строгие сроки','<div class="wDeadline"><div style="--angle:'+360*ok/due.length+'deg"><b>'+ok+' / '+due.length+'</b></div><span>В срок · '+ok+'<br>С опозданием · '+(due.length-ok)+'</span></div>')
 if(groups.size)html+=block('Поручения по направлениям',[...groups].sort((a,b)=>b[1]-a[1]).map(([g,n])=>'<div class="wDist"><span>'+E(g?.name||'Общие задачи')+'</span><b>'+n+'</b><i style="width:'+100*n/tasks.length+'%"></i></div>').join(''))
 if(duty.length)html+=block('Сдано дежурств · '+duty.length,'<div class="wMedals">'+duty.map(e=>b('Cal',I('orbit',23)+label(e.date),e.date,'wBadge')).join('')+'</div>')
 if(award.length)html+=block('Награды','<div class="wMedals">'+award.map(e=>'<div class="wBadge">'+I('star',23)+'<b>'+E(e.name)+'</b><small>'+label(e.date)+'</small></div>').join('')+'</div>')
 const counts=[['Проекты',events.filter(e=>e.kind==='project'&&e.progress===100).length],['Инициативы',tasks.filter(e=>e.wOrigin==='self').length],['Проверки',w.checks.filter(c=>c.stage==='done'&&inside(c.finish)).length],['Командировки',db.intervals.filter(i=>+i.context===2&&inside(i.date)).length]]
 const empty=counts.filter(x=>!x[1]).concat([['Строгие сроки',due.length],['Дежурства',duty.length],['Награды',award.length]].filter(x=>!x[1]))
 const lines=arr=>arr.map(([k,n])=>'<div class="wLegend">'+k+'<b>'+n+'</b></div>').join('')
 const rest=lines(counts.filter(x=>x[1]))+(empty.length?fold('Без записей · '+empty.length,lines(empty)):'')
 return html+(rest?block('Другие показатели',rest):'')+'</div></div>'
}
