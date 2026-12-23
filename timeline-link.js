// AEON LINK: read public data only. No account, journal or query parameters.
import {record,preserve,relatedWork} from './link-book.js'
import {key} from './core.js'
import {id} from './archive.js'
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
export async function fetchTimeline(){
 const sources=['https://alexandrahaffman.github.io/divided-world/timeline/data/events.json',
 'https://raw.githubusercontent.com/AlexandraHaffman/divided-world/main/timeline/data/events.json']
 for(const url of sources){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),9000)
  try{
   const r=await fetch(url,{signal:controller.signal,credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer'})
   if(r.ok)return snapshot(await r.json())
  }catch{}finally{clearTimeout(timer)}
 }
 throw Error('Не удалось проверить хронологию. Проверьте сеть и повторите позже.')
}

export const isTimeline=x=>x.kind==='topic'&&x.aspects[0]==='art'&&/хронологи|timeline/i.test(x.title)
const byKey=(db,parent)=>db.events.findLast(e=>key(e)===parent)
const counter=(db,parent)=>db.habits.filter(h=>h.parent===parent&&h.microCount&&!h.end)
const compatible=h=>h?.a==='art'&&h.microCount&&h.countGoal&&/^событи(е|я|й)$/iu.test(h.countUnit.trim())
export function connect(db,items,date,target){
 const node=(title,kind,fields)=>{const x={title,kind,date,id:id(),aspects:['art'],structure:true,source:'aeon',weight:0,...fields};db.events.push(x);return x}
 let topic
 if(target.startsWith('new:')){
  let root=target.slice(4)
  if(!root)root=key(node('Разделённый мир','project',{baseline:true,ongoing:true,progress:0}))
  if(!byKey(db,root)?.aspects.includes('art'))throw Error('Не найден проект')
  topic=db.events.find(e=>e.parent===root&&isTimeline(e))||node('Хронология','topic',{scoped:true,parent:root})
 }else topic=byKey(db,target)
 if(topic?.kind!=='topic'||topic.aspects[0]!=='art')throw Error('Выберите направление Творчества')
 const parent=key(topic),active=counter(db,parent)
 if(active.length>1||active.length&&!compatible(active[0]))throw Error('Проверьте счётчик направления. Нужен один счётчик в событиях.')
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
 db.timelineLink={parent,seen:ids,visible:ids,pending:[],date,checked:Date.now(),enabled:true}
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
function credit(db,date,items,auto){
 const link=db.timelineLink,topic=linkTarget(db),t=taskFor(db,date)
 if(!topic||!t||!items.length)throw Error('Нужна активная задача счётчика за этот день.')
 preserve(db)
 let event=db.events.find(e=>e.task===t.id)
 if(!event){
  event={id:id(),task:t.id,title:t.title,kind:'activity',date,parent:t.parent,aspects:[...topic.aspects],weight:t.weight,
   type:'world',skill:'Миростроение',created:new Date().toISOString(),source:'aeon-link',count:0,note:''}
  db.events.push(event)
 }
 const manual=event.source==='aeon-link'?0:(event.count||0)-(event.timelineIds?.length||0)
 record(db,auto?'auto':'confirm',date,event.title,{event:event.id,rows:items,manual})
 event.count=(event.count||0)+items.length
 event.timelineIds=[...(event.timelineIds||[]),...items.map(e=>e.id)]
 if(event.source==='aeon-link')event.note=('AEON LINK · '+[event.note.replace(/^AEON LINK · /,''),...items.map(e=>e.title)].filter(Boolean).join(' • ')).slice(0,1000)
 link.last={date,n:items.length,auto}
}
export function resolve(db,ids,date){
 const l=db.timelineLink,chosen=new Set(ids),rows=l.pending.filter(e=>chosen.has(e.id))
 if(!rows.length)throw Error('Отметьте события.')
 if(date)credit(db,date,rows,false)
 else record(db,'skip',l.date||new Date().toISOString().slice(0,10),'Пропущено без XP',{rows})
 l.pending=l.pending.filter(e=>!chosen.has(e.id))
}
export function reconcile(db,items,date){
 const l=db.timelineLink
 if(!l?.enabled||!linkTarget(db))throw Error('Проверьте направление и счётчик в AEON LINK.')
 const seen=new Set(l.seen),now=new Set(items.map(e=>e.id))
 const booked=new Set(db.events.flatMap(e=>e.timelineIds||[]))
 const fresh=items.filter(e=>!seen.has(e.id)&&!booked.has(e.id))
 const removed=l.visible.some(k=>!now.has(k))
 const t=taskFor(db,date),event=t&&db.events.find(e=>e.task===t.id)
 const safe=!l.reviewOnly&&l.date===date&&!removed&&!l.pending.length&&fresh.length<=25&&
  t&&getDay(db,date)?.status==='open'&&available(db,date,'art')&&
  (!event||event.source==='aeon-link'&&event.count===event.timelineIds?.length)&&
  !db.events.some(e=>e.date===date&&e.parent===l.parent&&e.count&&e.task!==t.id)
 l.visible=[...now];l.date=date;l.checked=Date.now()
 l.seen=[...new Set([...seen,...now])]
 if(fresh.length&&safe&&!relatedWork(db,{rows:fresh},date).length){credit(db,date,fresh,true);return fresh.length}
 l.pending.push(...fresh)
 return 0
}
