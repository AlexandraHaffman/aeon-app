import {aspects, key, derive} from './core.js'
import {id, shortcuts} from './archive.js'
import {getDay, interval, paused, openDay, projected, shift, dow, dueHabits} from './engine.js'
import {contexts, rules} from './rules.js'

export const templates=[
 ['spanish','learn','Испанский язык',[0,1,2,3,4],0],
 ['run','sport','Бег',[0,2,4],1],
 ['strength','sport','Силовая тренировка',[1,3,5],1],
 ['post','media','Пост в Threads',[0,1,2,3,4],1],
 ['write','art','Писательство',[0,2,4],1]
]
const norm=s=>s.trim().replace(/\s+/g,' ').toLowerCase()
export function templateHabit(db,type){
 const [,a,title]=templates.find(t=>t[0]===type)
 return db.habits.find(h=>!h.end&&h.a===a&&(h.template===type||(!h.template&&norm(h.title)===norm(title))))
}
export function setPeriod(db,start,end,context){
 const current=interval(db,start)
 if(end<start||db.intervals.some(i=>i!==current&&i.date<=end&&i.end>=start))
  throw Error('Проверьте даты в «Интервалах». Периоды не должны пересекаться.')
 if(current){
  if(current.context!==context)throw Error('На эту дату уже выбран другой интервал. Измените его в «Интервалах».')
  current.end=end
 }else db.intervals.push({id:id(),date:start,end,context,title:contexts[context],note:''})
}
export function applyWeek(db,f,date){
 const start=f.start
 if(start<date||!start)throw Error('Укажите дату начала расписания.')
 for(const [type,a,name,,tier] of templates){
  const old=templateHabit(db,type)
  if(!f[type]){
   if(old)old.end=date
   continue
  }
  const week=[0,1,2,3,4,5,6].filter(n=>f[type+n])
  if(!week.length)throw Error('Выберите дни для задачи «'+name+'».')
  const title=type==='write'?f.writing.trim()||name:old?.title||name
  if(db.habits.some(h=>h!==old&&!h.end&&h.a===a&&norm(h.title)===norm(title)))
   throw Error('В расписании уже есть «'+title+'». Проверьте список привычек.')
  const rule={title,a,type,week,template:type}
  if(type==='write'){
   rule.wordGoal=Number(f.wordGoal)
   if(!Number.isInteger(rule.wordGoal)||rule.wordGoal<1||rule.wordGoal>999999)throw Error('Укажите цель в словах.')
   rule.parent=f.writingProject||''
   if(rule.parent&&!db.events.some(e=>e.kind==='project'&&key(e)===rule.parent))throw Error('Выберите доступный проект.')
  }
  if(old){
   if(old.date>date&&start===date)old.date=start
   Object.assign(old,rule)
  }
  else db.habits.push({...rule,id:id(),date:start,tier,weight:2})
 }
 db.settings.weekConfigured=true
 const d=getDay(db,date)
 if(start===date&&d?.status==='open')openDay(db,d, false)
}

// Only explicitly selected fields leave the journal. Never include free text, IDs or money values.
export function diagnostic(db,model,date,build){
 const day=getDay(db,date),period=interval(db,date),state=day||period
 const week=shift(date,-dow(date))
 const habits=db.habits.filter(h=>!h.end)
 const schedule=habits.map(h=>({aspect:h.a,days:h.week.map(n=>n+1),from:h.date,
  activity:templates.find(t=>t[0]===h.template)?.[0]||'custom',goal:h.wordGoal,linked:!!h.parent}))
 const row=model.byDate.get(date)
 return {format:'aeon-check-1',build,rules:rules.version,date,day:day?.status||'new',
  context:contexts[state?.context??0],period:period?{context:contexts[period.context],through:period.end}:null,
  paused:paused(state),setup:db.settings.setupDone===true,shortcuts:shortcuts(db.settings),
  morning:db.settings.morning!==false,schedule,weekGoals:{spanish:db.settings.languageGoal,art:db.settings.artGoal},
  weekSpanishDays:new Set(db.events.filter(e=>e.date>=week&&e.date<=date&&e.type==='spanish').map(e=>e.date)).size,
  today:{tasks:row?.planned??0,done:row?.completed??0,quest:!!day?.quest,
   missingScheduled:day?.status==='open'?dueHabits(db,date,false).filter(h=>!row.tasks.some(t=>t.habit===h.id)).map(h=>h.a):[]},
  trackedDays:db.days.length,openSince:db.days.find(d=>d.status==='open')?.date,
  entries:Object.fromEntries(aspects.map(a=>[a.id,db.events.filter(e=>e.aspects.includes(a.id)).length])),
  projects:model.projects.size,stars:derive(projected(db.events)).nodes.size,level:model.level,xp:model.xp,
  achievements:model.achievements.length,reports:db.reports.length}
}
