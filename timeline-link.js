// AEON LINK: read public data only. No account or journal data leaves the device.
import {record,preserve,relatedWork} from './link-book.js'
import {key} from './core.js'
import {id,today} from './archive.js'
import {recapIds} from './link-recap.js'
import {available,addScheduled,getDay} from './engine.js'

export function snapshot(rows){
 const ids=new Set(), items=[]
 if(!Array.isArray(rows)||!rows.length)throw Error('Пустая хронология')
 for(const e of rows){
  if(typeof e?.id!=='string'||!/^[A-Za-z0-9_-]{1,100}$/.test(e.id)||ids.has(e.id))throw Error('Неверные или повторяющиеся номера событий')
  ids.add(e.id)
  if(e.hidden||e.spoiler||e.visible===false)continue
  if(typeof e.title!=='string'||!e.title.trim())throw Error('Нет названия события')
  items.push({id:e.id,title:e.title.trim().slice(0,180)})
 }
 if(!items.length)throw Error('Нет открытых событий')
 return items
}
export async function fetchTimeline(previous=[]){
 // Pages can lag behind main even on HTTP 200. Only send a public time bucket.
 const sources=['https://raw.githubusercontent.com/AlexandraHaffman/divided-world/main/timeline/data/events.json',
 'https://alexandrahaffman.github.io/divided-world/timeline/data/events.json']
 for(const source of sources){
  const url=source+'?v='+Math.floor(Date.now()/15000)
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),9000)
  try{
   const r=await fetch(url,{signal:controller.signal,credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer'})
   if(!r.ok)continue
   const items=snapshot(await r.json())
   if(source===sources[1]){
    const ids=new Set(items.map(e=>e.id))
    if(previous.some(k=>!ids.has(k)))continue
   }
   return items
  }catch{}finally{clearTimeout(timer)}
 }
 throw Error('Не удалось проверить хронологию. Повторная попытка возможна после восстановления связи.')
}

export const isTimeline=x=>x.kind==='topic'&&x.aspects[0]==='art'&&/хронологи|timeline/i.test(x.title)
const byKey=(db,parent)=>db.events.findLast(e=>key(e)===parent)
const counter=(db,parent)=>db.habits.filter(h=>h.parent===parent&&h.microCount&&!h.end)
const compatible=h=>h?.a==='art'&&h.microCount&&h.countGoal&&/^событи(е|я|й)$/iu.test(h.countUnit.trim())
// The open AEON day stays in effect across midnight, regardless of the viewed date.
export const linkDay=db=>db.days.find(d=>d.status==='open')?.date||today()
export function planCounts(db,date){
 const t=db.timelineLink&&taskFor(db,date),e=t&&db.events.find(x=>x.task===t.id)
 const count=e?.count||0,linked=e?.timelineIds?.length||0
 return {task:t,count,linked,manual:Math.max(0,count-linked)}
}
const accounted=db=>new Set([...db.events.flatMap(e=>e.timelineIds||[]),
 ...(db.linkOps||[]).filter(o=>!o.undone&&!o.code).flatMap(o=>o.rows?.map(r=>r.id)||[])])
// Offer the gap between the last recap and the first sync for review only.
// Require the full reference set so a different feed cannot be mistaken for a gap.
function initialReview(db,items,known){
 const visible=new Set(items.map(r=>r.id))
 if(![...recapIds].every(k=>visible.has(k)))return []
 return items.filter(r=>!recapIds.has(r.id)&&!known.has(r.id))
}
export function connect(db,items,date,target){
 const node=(title,kind,fields)=>{const x={title,kind,date,id:id(),aspects:['art'],structure:true,source:'aeon',weight:0,...fields};db.events.push(x);return x}
 let topic
 if(target.startsWith('new:')){
  let root=target.slice(4)
  if(!root)root=key(node('Разделённый мир','project',{baseline:true,ongoing:true,progress:0}))
  if(!byKey(db,root)?.aspects.includes('art'))throw Error('Не найден проект')
  topic=db.events.find(e=>e.parent===root&&isTimeline(e))||node('Хронология','topic',{scoped:true,parent:root})
 }else topic=byKey(db,target)
 if(topic?.kind!=='topic'||topic.aspects[0]!=='art')throw Error('Нужно выбрать направление Творчества')
 const parent=key(topic),active=counter(db,parent)
 if(active.length>1||active.length&&!compatible(active[0]))throw Error('Проверить счётчик направления. Нужен один счётчик в событиях.')
 let h=active[0]
 if(!h){
  h={id:id(),date,parent,title:topic.title,a:'art',type:'world',tier:1,weight:0,week:[0,1,2,3,4,5,6],countGoal:5,countUnit:'событий',microCount:true}
  db.habits.push(h)
 }
 const tasks=new Set(db.tasks.filter(t=>t.microCount&&t.parent===parent).map(t=>t.id))
 const prior=db.events.reduce((s,e)=>s+(tasks.has(e.task)?e.count||0:0),0)
 if(!topic.countBase)topic.countBase=Math.max(0,items.length-prior)
 if(getDay(db,date)?.status==='open'&&available(db,date,'art')&&h.date<=date&&h.week.includes((new Date(date).getUTCDay()+6)%7)&&!db.tasks.some(t=>t.date===date&&t.parent===parent&&t.microCount))addScheduled(db,date,[h])
 const ids=items.map(e=>e.id)
 db.timelineLink={parent,seen:ids,visible:ids,pending:initialReview(db,items,accounted(db)),date,checked:Date.now(),enabled:true,recapChecked:true}
}

export function linkTarget(db){
 const p=db.timelineLink?.parent, x=p&&byKey(db,p),active=counter(db,p)
 return x?.kind==='topic'&&x.aspects[0]==='art'&&active.length===1&&compatible(active[0])?x:null
}
export function taskFor(db,date){
 const p=db.timelineLink.parent
 const tasks=db.tasks.filter(t=>t.date===date&&t.parent===p&&compatible(t)&&!t.state)
 return tasks.length===1?tasks[0]:null
}
function credit(db,date,items,auto,overlap=0){
 const link=db.timelineLink,topic=linkTarget(db),t=taskFor(db,date)
 if(!topic||!t||!items.length||!getDay(db,date)||date>today())throw Error('Нужна активная задача счётчика за этот день.')
 const known=accounted(db)
 if(new Set(items.map(r=>r.id)).size!==items.length||items.some(r=>known.has(r.id)))throw Error('Эти события уже обработаны. Нужно проверить историю LINK.')
 const {count,linked,manual}=planCounts(db,date)
 if(count<linked||!Number.isSafeInteger(overlap)||overlap<0||overlap>Math.min(items.length,manual))throw Error('Нужно проверить число событий, уже внесённых в план.')
 preserve(db)
 let event=db.events.find(e=>e.task===t.id)
 if(!event){
  event={id:id(),task:t.id,title:t.title,kind:'activity',date,parent:t.parent,aspects:[...topic.aspects],weight:t.weight,
   type:'world',skill:'Миростроение',created:new Date().toISOString(),source:'aeon-link',count:0,note:''}
  db.events.push(event)
 }
 const added=items.length-overlap
 record(db,auto?'auto':'confirm',date,event.title,{event:event.id,rows:items,manual,overlap})
 event.count=count+added
 event.timelineIds=[...(event.timelineIds||[]),...items.map(e=>e.id)]
 if(event.source==='aeon-link')event.note=('AEON LINK · '+[(event.note||'').replace(/^AEON LINK · /,''),...items.map(e=>e.title)].filter(Boolean).join(' • ')).slice(0,1000)
 link.last={date,n:added,auto}
}
export function resolve(db,ids,date,overlap){
 const l=db.timelineLink,chosen=new Set(ids),rows=l.pending.filter(e=>chosen.has(e.id))
 if(!rows.length||rows.length!==chosen.size)throw Error('Нужно проверить выбранные события.')
 if(date){
  const {manual}=planCounts(db,date)
  credit(db,date,rows,false,overlap??Math.min(rows.length,manual))
 }else record(db,'skip',l.date||today(),'Пропущено без XP',{rows})
 l.pending=l.pending.filter(e=>!chosen.has(e.id))
}
export function reconcile(db,items,date=linkDay(db)){
 const l=db.timelineLink
 if(!l?.enabled||!linkTarget(db))throw Error('Нужно проверить направление и счётчик в AEON LINK.')
 const seen=new Set(l.seen),now=new Set(items.map(e=>e.id))
 const booked=accounted(db),pending=new Set(l.pending.map(r=>r.id))
 const fresh=items.filter(e=>!seen.has(e.id)&&!booked.has(e.id)&&!pending.has(e.id))
 if(!l.recapChecked){
  l.pending.push(...initialReview(db,items,booked).filter(r=>seen.has(r.id)&&!pending.has(r.id)))
  l.recapChecked=true
 }
 const removed=l.visible.some(k=>!now.has(k))
 const {task:t,count,linked}=planCounts(db,date)
 const safe=!l.reviewOnly&&l.date===date&&!removed&&fresh.length<=25&&
  t&&getDay(db,date)?.status==='open'&&available(db,date,'art')&&count===linked&&
  !db.events.some(e=>e.date===date&&e.parent===l.parent&&e.count&&e.task!==t.id)
 l.visible=[...now];l.date=date;l.checked=Date.now()
 l.seen=[...new Set([...seen,...now])]
 if(!fresh.length)return 0
 // A pending decision must not stall later, unrelated publications. Existing linked
 // titles can share names and places, so only compare unlinked work by text.
 const manualJournal={events:db.events.filter(e=>e.date===date&&!e.timelineIds?.length)}
 const ready=[]
 for(const row of fresh){
  if(safe&&!relatedWork(manualJournal,{rows:[row]},date).length)ready.push(row)
  else l.pending.push(row)
 }
 if(ready.length)credit(db,date,ready,true)
 return ready.length
}
