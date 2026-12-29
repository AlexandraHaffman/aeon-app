import {aspects, key, derive} from './core.js'
import {id, shortcuts} from './archive.js'
import {syncCycle,getDay, interval, paused, available, projected, shift, dow, dueHabits, addScheduled, cycleHabit, nextWorkout, bounds, tally, inside, closed} from './engine.js'
import {contexts, rules} from './rules.js'

export const templates=[
 ['spanish','learn','Испанский язык',[0,1,2,3,4,5,6],0],
 ['run','sport','Бег',[0,2,4],1],
 ['strength','sport','Силовая тренировка',[1,3,5],1],
 ['post','media','Пост в Threads',[0,1,2,3,4,5,6],1],
 ['write','art','Писательство',[0,1,2,3,4,5,6],1]
]
const norm=s=>s.trim().replace(/\s+/g,' ').toLowerCase()
export function templateHabit(db,type){
 const [,a,title]=templates.find(t=>t[0]===type)
 return db.habits.find(h=>!h.end&&h.a===a&&(h.template===type||(!h.template&&norm(h.title)===norm(title))))
}
// Add just this lesson to an open day. Never reopen the day or trigger the other routines.
export function spanishOffer(db,date){
 if(getDay(db,date)?.status!=='open'||!available(db,date,'learn'))return null
 const h=templateHabit(db,'spanish')
 const exists=db.tasks.some(t=>t.date===date&&t.a==='learn'&&
  (t.type==='spanish'||(h&&t.habit===h.id)||['испанский','испанский язык',norm(h?.title||'Испанский язык')].includes(norm(t.title))))
 if(exists||db.events.some(e=>e.date===date&&e.type==='spanish'))return null
 return {habit:h,daily:!!h&&new Set(h.week).size===7&&db.settings.languageGoal===7,
  suggested:!!h&&h.date<=shift(date,1)&&h.week.includes(dow(date))}
}
export function planSpanish(db,date,daily=false){
 const offer=spanishOffer(db,date)
 if(!offer)return false
 const h=offer.habit||{id:id(),date,a:'learn',title:'Испанский язык',tier:0,weight:2}
 if(daily){
  if(h.date>date)h.date=date
  Object.assign(h,{week:[0,1,2,3,4,5,6],template:'spanish',type:'spanish'})
  if(!offer.habit)db.habits.push(h)
  db.settings.languageGoal=7
 }
 addScheduled(db,date,[{...h,type:'spanish'}])
 if(!daily&&!offer.habit)delete db.tasks.at(-1).habit
 return true
}
export const isThreads=t=>t.a==='media'&&t.type==='post'&&/\bthreads\b/i.test(t.title)
export function dailyPair(db){
 const post=templateHabit(db,'post'),write=templateHabit(db,'write')
 return post&&isThreads(post)&&write?.type==='write'?[post,write]:null
}
// Reuse a matching one-off task in an already opened day. Leave history,
// unrelated routines and ambiguous matches alone.
export function setDailyPair(db,date){
 const pair=dailyPair(db),day=getDay(db,date)
 if(!pair)throw Error('Нужно проверить расписание публикаций и писательства.')
 const start=closed(day)?shift(date,1):date
 for(const h of pair){
  h.week=[0,1,2,3,4,5,6]
  if(h.date>start)h.date=start
  if(h.type==='write')h.wordGoal=300
  if(day?.status!=='open')continue
  const tasks=db.tasks.filter(t=>t.date===date&&t.a===h.a&&t.type===h.type)
  let t=tasks.find(t=>t.habit===h.id)
  if(!t){
   const matches=tasks.filter(x=>!x.habit&&!x.from&&(h.type==='post'?isThreads(x):norm(x.title)===norm(h.title)&&(!x.parent||x.parent===h.parent)))
   if(matches.length>1)throw Error('В плане несколько подходящих задач. Нужно настроить расписание со следующего дня.')
   t=matches[0]
   if(t)t.habit=h.id
  }
  if(t&&!t.state&&h.type==='write'){
   t.wordGoal=h.wordGoal
   if(h.parent)t.parent=h.parent
  }
 }
 if(day?.status==='open')addScheduled(db,date,dueHabits(db,date,false).filter(h=>pair.includes(h)))
 db.settings.weekConfigured=true
}

// Explicitly link the writing schedule and reuse today's existing task if unambiguous.
// Dates, other routines and the recorded word count stay intact.
export function linkWriting(db,project,date){
 const h=templateHabit(db,'write')
 if(!h?.wordGoal||project.kind!=='project'||!project.aspects.includes('art'))throw Error('Нужно проверить шаблон писательства и проект.')
 const parent=key(project)
 if(h.parent&&h.parent!==parent)throw Error('Изменить текущий проект можно в плане недели.')
 moveStart(db,textKey(h.title),parent)
 h.parent=parent
 if(getDay(db,date)?.status!=='open')return
 const matches=db.tasks.filter(t=>t.date===date&&!t.state&&!t.from&&t.type==='write'&&t.a==='art'&&
  (!t.parent||t.parent===parent)&&norm(t.title)===norm(h.title)&&(!t.habit||t.habit===h.id))
 if(matches.length>1)throw Error('В плане несколько подходящих задач. Нужно оставить привязку для плана недели.')
 if(matches.length){
  const t=matches[0]
  Object.assign(t,{habit:h.id,parent,wordGoal:h.wordGoal})
  const result=db.events.find(e=>e.task===t.id)
  if(result&&!result.parent)result.parent=parent
 }
}
export function moveStart(db,from,to){
 const m=db.manuscripts
 if(!from||!to||from===to||m?.[from]==null)return
 if(m[to]!=null&&m[to]!==m[from])throw Error('Для обоих текстов уже задан начальный объём. Сначала сверить значения в Творчестве.')
 m[to]=m[from]
 delete m[from]
}
export const textKey=title=>'text:'+norm(title)
export function manuscriptId(h,t,e){
 const title=t?.title||e.title
 return e.parent||t?.parent||(t&&h?.parent&&norm(title)===norm(h.title)?h.parent:textKey(title))
}
export function volumes(db,area,date){
 const media=area==='media',unit=media?'posts':'words'
 const tasks=new Map(db.tasks.map(t=>[t.id,t]))
 const projects=new Map(db.events.filter(e=>['project','topic'].includes(e.kind)).map(e=>[key(e),e.title]))
 const groups=new Map()
 const group=(id,label)=>{
  if(!groups.has(id))groups.set(id,{id,label,events:[]})
  return groups.get(id)
 }
 const all=group('*',media?'Все площадки':'Все тексты')
 const platform=name=>group('site:'+norm(name),name.trim()||'Без площадки')
 const text=(title,parent)=>parent?group(parent,projects.get(parent)||title):group('text:'+norm(title),title)
 const h=media?null:templateHabit(db,'write')
 if(!media)for(const [id,title] of projects)if(db.manuscripts?.[id]!=null)group(id,title)
 const preferred=media?platform('Threads'):h?text(h.title,h.parent):all
 for(const e of db.events){
  if(e.baseline||e.date>date||!(media?e.type==='post':e.words>0&&e.aspects[0]==='art'))continue
  const t=tasks.get(e.task)
  const title=t?.title||e.title
  const linked=media?'':manuscriptId(h,t,e)
  const g=media?platform(e.category||''):text(title,linked)
  all.events.push(e)
  g.events.push(e)
 }
 const week=bounds(date,'week'),month=bounds(date,'month')
 const prevWeek=bounds(shift(week[0],-1),'week'),prevMonth=bounds(shift(month[0],-1),'month')
 return [...groups.values()].map(g=>{
  const count=range=>tally(g.events.filter(e=>inside(e.date,...range)))[unit]
  const extra={}
  if(!media&&g!==all){
   const start=db.manuscripts?.[g.id]??0
   const last=g.events.reduce((d,e)=>d>e.date?d:e.date,'')
   const added=last?count([last,last]):0
   const size=start+tally(g.events).words
   Object.assign(extra,{start,last,added,size,growth:size>added?100*added/(size-added):null})
  }
  return {...extra,id:g.id,label:g.label,preferred:g===preferred,today:count([date,date]),week:count(week),
   prevWeek:count(prevWeek),month:count(month),prevMonth:count(prevMonth),total:tally(g.events)[unit]}
 })
}
export function setPeriod(db,start,end,context){
 const current=interval(db,start)
 if(end<start||db.intervals.some(i=>i!==current&&i.date<=end&&i.end>=start))
  throw Error('Проверить даты в «Интервалах». Периоды не должны пересекаться.')
 if(current){
  if(current.context!==context)throw Error('На эту дату уже выбран другой интервал. Нужно изменить его в «Интервалах».')
  current.end=end
 }else db.intervals.push({id:id(),date:start,end,context,title:contexts[context],note:''})
}
const selectedTier=(value,fallback)=>{
 const tier=Number(value??fallback)
 if(![0,1,2].includes(tier))throw Error('Нужно выбрать уровень плана.')
 return tier
}
export function applyWeek(db,f,date){
 const start=f.start
 if(start<date||!start)throw Error('Нужно указать дату начала расписания.')
 const cycle=cycleHabit(db),floating=f.trainingMode==='cycle'
 if(f.trainingMode&&cycle&&!floating)cycle.end=start
 if(floating){
  const first=f.cycleFirst||cycle?.type||'strength'
  if(!['run','strength'].includes(first))throw Error('Нужно выбрать первую тренировку.')
  const tier=selectedTier(f.cycleTier,cycle?.tier??0)
  if(cycle){
   cycle.tier=tier
   if(cycle.date>date){cycle.date=start;cycle.type=first}
  }else db.habits.push({id:id(),date:start,title:'Плавающий цикл',template:'cycle',week:[0,1,2,3,4,5,6],a:'sport',type:first,tier,weight:2})
 }
 if(f.weeklyOptions){
  db.settings.morning=!!f.weeklyMorning
  db.settings.morningTier=selectedTier(f.morningTier,db.settings.morningTier??0)
 }
 for(const [type,a,name,,tier] of templates){
  const old=templateHabit(db,type)
  if(floating&&a==='sport'){
   if(old)old.end=start
   continue
  }
  if(!f[type]){
   if(old)old.end=date
   continue
  }
  const week=[0,1,2,3,4,5,6].filter(n=>f[type+n])
  if(!week.length)throw Error('Нужно выбрать дни для задачи «'+name+'».')
  const title=type==='write'?f.writing.trim()||name:old?.title||name
  if(db.habits.some(h=>h!==old&&!h.end&&h.a===a&&norm(h.title)===norm(title)))
   throw Error('В расписании уже есть «'+title+'». Проверить список привычек.')
  const rule={title,a,type,week,template:type,tier:selectedTier(f[type+'Tier'],old?.tier??tier)}
  if(type==='spanish'&&f.syncSpanish)db.settings.languageGoal=week.length
  if(type==='write'){
   rule.wordGoal=Number(f.wordGoal)
   if(!Number.isInteger(rule.wordGoal)||rule.wordGoal<1||rule.wordGoal>999999)throw Error('Нужно указать цель в словах.')
   rule.parent=f.writingProject||''
   if(rule.parent&&!old?.parent)moveStart(db,textKey(title),rule.parent)
   if(rule.parent&&!db.events.some(e=>e.kind==='project'&&key(e)===rule.parent))throw Error('Нужно выбрать доступный проект.')
  }
  if(old){
   if(old.date>date&&start===date)old.date=start
   Object.assign(old,rule)
  }
  else db.habits.push({...rule,id:id(),date:start,weight:2})
 }
 db.settings.weekConfigured=true
 const d=getDay(db,date)
 if(start===date&&d?.status==='open'){
  // Keep the user's existing task, project and result when enabling a schedule mid-day.
  const due=dueHabits(db,date,!!f.weeklyMorning)
  for(const h of due.filter(h=>h.template&&h.template!=='cycle')){
   const matches=db.tasks.filter(t=>t.date===date&&!t.habit&&!t.from&&t.a===h.a&&t.type===h.type&&
    (norm(t.title)===norm(h.title)||h.type==='post'&&isThreads(t)))
   if(matches.length===1&&!db.tasks.some(t=>t.date===date&&t.habit===h.id))matches[0].habit=h.id
  }
  addScheduled(db,date,due)
  syncCycle(db,date)
 }
}

// Only explicitly selected fields leave the journal. Never include free text, IDs or money values.
export function diagnostic(db,model,date,build){
 const day=getDay(db,date),period=interval(db,date),state=day||period
 const week=shift(date,-dow(date))
 const habits=db.habits.filter(h=>!h.end)
 const schedule=habits.map(h=>({aspect:h.a,tier:h.tier,days:h.week.map(n=>n+1),from:h.date,
  activity:h.template==='cycle'?'cycle':templates.find(t=>t[0]===h.template)?.[0]||'custom',goal:h.wordGoal,linked:!!h.parent}))
 const cycle=cycleHabit(db),row=model.byDate.get(date)
 const {posts,words}=tally(row?.events||[])
 return {format:'aeon-check-1',build,rules:rules.version,date,day:day?.status||'new',
  context:contexts[state?.context??0],period:period?{context:contexts[period.context],through:period.end}:null,
  paused:paused(state),setup:db.settings.setupDone===true,shortcuts:shortcuts(db.settings),
  cycle:cycle?{first:cycle.type,next:nextWorkout(db,cycle,shift(date,1)),rest:!!row?.tasks.some(t=>t.recovery)}:null,
  morning:db.settings.morning!==false,schedule,weekGoals:{spanish:db.settings.languageGoal,art:db.settings.artGoal},
  weekSpanishDays:new Set(db.events.filter(e=>e.date>=week&&e.date<=date&&e.type==='spanish').map(e=>e.date)).size,
  today:{posts,words,tasks:row?.planned??0,done:row?.completed??0,quest:!!day?.quest,
   missingScheduled:day?.status==='open'?dueHabits(db,date,false).filter(h=>!h.covered&&!row.tasks.some(t=>t.habit===h.id)).map(h=>h.a):[]},
  trackedDays:db.days.length,openSince:db.days.find(d=>d.status==='open')?.date,
  entries:Object.fromEntries(aspects.map(a=>[a.id,db.events.filter(e=>!e.baseline&&e.aspects.includes(a.id)).length])),
  projects:model.projects.size,stars:derive(projected(db.events)).nodes.size,level:model.level,xp:model.xp,
  achievements:model.achievements.length,reports:db.reports.length}
}

// Quick start edits only running and strength training. Other templates stay intact.
export function startRotation(db,date,first){
 if(!['run','strength'].includes(first))throw Error('Нужно выбрать первую тренировку.')
 const start=closed(getDay(db,date))?shift(date,1):date
 const h=cycleHabit(db)
 if(!h){
  for(const item of db.habits)if(!item.end&&item.a==='sport'&&(['run','strength'].includes(item.template)||(!item.template&&['бег','силовая тренировка'].includes(norm(item.title)))))item.end=start
  db.habits.push({id:id(),date:start,title:'Плавающий цикл',template:'cycle',week:[0,1,2,3,4,5,6],a:'sport',type:first,tier:0,weight:2})
 }else if(h.date>start){h.date=start;h.type=first}
 syncCycle(db,start)
}
