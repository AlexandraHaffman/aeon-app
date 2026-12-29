// The journal stays authoritative. Each operation records only its own contribution.
import {id,today} from './archive.js'
import {key,A} from './core.js'
import {recap} from './link-recap.js'

export function operations(db){
 const list=[...(db.linkOps||[])]
 // LINK 1 recorded IDs but not individual synchronisations. Show one batch per result.
 for(const e of db.events){
  if(e.source!=='aeon-link'||!e.task||!e.timelineIds?.length||list.some(o=>o.event===e.id))continue
  if(!Array.isArray(e.timelineIds)||!e.timelineIds.every(k=>typeof k==='string'))continue
  const titles=(e.note||'').replace(/^AEON LINK · /,'').split(' • ')
  list.push({id:'legacy-'+e.id,event:e.id,date:e.date,title:e.title,kind:'legacy',at:e.created||e.date,
    rows:e.timelineIds.map((id,i)=>({id,title:titles[i]||id})),expected:e.count})
 }
 return list.sort((a,b)=>b.at.localeCompare(a.at))
}
export function preserve(db){
 db.linkOps=operations(db)
}
export function record(db,kind,date,title,extra={}){
 const op={id:id(),date,at:new Date().toISOString(),kind,title,...extra}
 ;(db.linkOps??=[]).push(op)
 return op
}
export function handled(db,code){
 return db.linkOps?.find(o=>o.code===code&&!o.undone)
}
export function retrospective(db,code,{mode,date,parent,ids=[],weight=1,aspect='art'}){
 const item=recap.find(r=>r.code===code)
 if(!item||handled(db,code))throw Error('Этот результат уже разобран.')
 if(mode==='skip')return record(db,'skip',item.date,item.title,{code})
 if(![item.date,new Date(Date.parse(item.date)-86400000).toISOString().slice(0,10)].includes(date)||date<'2026-12-15'||date>today())throw Error('Нужно проверить день работы.')
 const rows=item.rows?.filter(r=>ids.includes(r.id))||[]
 if(item.rows&&!rows.length)throw Error('Нужно отметить хотя бы одно событие.')
 const title=item.rows?'Хронология · +'+rows.length:item.title
 const note=(item.category+' · '+(item.rows?rows.map(r=>r.title).join(' • '):item.title)).slice(0,1000)
 if(mode==='note'){
  const n={id:id(),date,title,text:note}
  db.notes.push(n)
  return record(db,'note',date,title,{code,note:n.id,stamp:JSON.stringify(n),rows})
 }
 if(mode!=='credit'||![1,2,3,4].includes(weight))throw Error('Недопустимый вид записи.')
 if(!Object.hasOwn(A,aspect)||aspect!=='art'&&(!parent||item.rows))throw Error('Нужно проверить выбранный Аспект.')
 const target=db.events.findLast(e=>['topic','project'].includes(e.kind)&&key(e)===parent&&e.aspects.includes(aspect))
 const secondary=aspect==='art'?target?.aspects.find(a=>a!=='art'):aspect
 if(parent&&!target)throw Error('Нужно выбрать существующее направление.')
 const site=['Сайт','Главное меню','Карта'].includes(item.category)
 const event={id:id(),date,kind:'activity',title:title.slice(0,90),note,source:'aeon-link',created:new Date().toISOString(),
  type:site?'site':'world',skill:site?'Разработка сайта':'Миростроение',weight,aspects:secondary?['art',secondary]:['art']}
 if(parent)event.parent=parent
 if(item.rows){
  const used=new Set(db.events.flatMap(e=>e.timelineIds||[]))
  if(rows.some(r=>used.has(r.id)))throw Error('Среди выбранных есть уже зачтённые события.')
  if(!parent||parent!==db.timelineLink?.parent)throw Error('Нужно подключить хронологию во вкладке «Подключения».')
  // These IDs already belong to the initial snapshot. Never add to the live count or generate old tasks.
  Object.assign(event,{retroCount:true,weight:0,skill:'Хронология',count:rows.length,timelineIds:rows.map(r=>r.id)})
 }
 db.events.push(event)
 return record(db,'retro',date,title,{code,event:event.id,scale:weight,stamp:JSON.stringify(event),rows})
}
export function undoOperation(db,k){
 preserve(db)
 const op=db.linkOps.find(o=>o.id===k)
 if(!op||op.undone)throw Error('Эта операция уже отменена.')
 const conflict=()=>{throw Error('После начисления запись изменена вручную. Нужно проверить её в Хронике, чтобы сохранить правки.')}
 const e=db.events.find(e=>e.id===op.event)
 if(op.kind==='note'){
  const n=db.notes.find(n=>n.id===op.note)
  if(!n||JSON.stringify(n)!==op.stamp)conflict()
  db.notes=db.notes.filter(n=>n.id!==op.note)
 }else if(op.kind==='retro'){
  if(!e||JSON.stringify(e)!==op.stamp)conflict()
  db.events=db.events.filter(r=>r.id!==e.id)
 }else if(op.kind!=='skip'){
  if(!e?.task||!Array.isArray(e.timelineIds)||e.date!==op.date||!op.rows?.length)conflict()
  const siblings=db.linkOps.filter(o=>o.event===e.id&&!o.undone)
  // Unlink only this operation. Units that were already in the plan remain manual.
  const ids=new Set(op.rows.map(r=>r.id)),overlap=op.overlap??0
  const recorded=siblings.flatMap(o=>o.rows.map(r=>r.id))
  if(!Number.isSafeInteger(overlap)||overlap<0||overlap>ids.size||e.count<e.timelineIds.length||
   recorded.length!==e.timelineIds.length||new Set(recorded).size!==recorded.length||
   !recorded.every(k=>e.timelineIds.includes(k)))conflict()
  const titles=new Map(siblings.flatMap(o=>o.rows.map(r=>[r.id,r.title])))
  const generated=()=>('AEON LINK · '+e.timelineIds.map(k=>titles.get(k)).join(' • ')).slice(0,1000)
  const automaticNote=e.note===generated()
  e.count-=ids.size-overlap
  e.timelineIds=e.timelineIds.filter(i=>!ids.has(i))
  if(!e.count)db.events=db.events.filter(r=>r.id!==e.id)
  else{
   if(automaticNote)e.note=e.timelineIds.length?generated():''
   if(!e.timelineIds.length)delete e.timelineIds
  }
 }
 if(!op.code&&op.rows?.length&&db.timelineLink){
  const l=db.timelineLink,existing=new Set(l.pending.map(r=>r.id))
  for(const row of op.rows)if(!existing.has(row.id)&&l.seen.includes(row.id))l.pending.push(row)
  delete l.last
 }
 op.undone=new Date().toISOString()
}

// Compare on the device. A shared project, date, skill or category alone is not evidence.
const clean=s=>String(s||'').normalize('NFKC').toLowerCase().replaceAll('ё','е').replace(/[^\p{L}\p{N}]+/gu,' ').trim()
const stop=new Set('для над при под про или как был это что еще без после через между работа работы сайте сайт сайта проект проекта проекту разделенного мир мира модели модель фракции фракций хронология хронологии новые новых новый новая правка правки правок обновление обновления добавление доработка доработки aeon link'.split(' '))
function stem(word){
 const root=word.replace(/(иями|ями|ами|ого|его|ому|ему|ыми|ими|ах|ях|ов|ев|ам|ям|ом|ем|ии|ия|ию|ие|ую|ой|ая|ые|ый|ых|ий|их|ей|а|я|ы|и|у|е|о|ю|ь)$/u,'')
 return root.length>=4?root:word
}
const words=s=>new Set(clean(s).split(' ').filter(w=>w.length>=3&&!stop.has(w)).map(stem))
function signature(title){
 const terms=words(title)
 const names=new Set(Array.from(title.matchAll(/(?:[«"“]|\s)([А-ЯЁA-Z][а-яёa-zА-ЯЁA-Z]{3,})/gu),m=>stem(clean(m[1]))))
 return {terms,names}
}
function similarity({terms,names},other){
 const common=[...terms].filter(t=>other.has(t))
 // A distinctive proper name can be the only detail in a short manual entry.
 if(common.some(t=>names.has(t)&&t.length>=5)&&Math.min(terms.size,other.size)<=3)return 1
 return common.length>=2&&(common.length>=3||common.length/Math.min(terms.size,other.size)>=.5)?common.length:0
}
export function relatedWork(db,item,date){
 const rows=item.rows||[item],specs=rows.map(r=>signature(r.title))
 const title=clean(item.title?.slice(0,90)),matches=[]
 for(const event of db.events){
  if(event.baseline||event.structure||!event.aspects.includes('art'))continue
  const exact=!item.rows&&title&&clean(event.title)===title
  // A night session may have been logged on either of the two selectable days.
  if(event.date!==date&&!(exact&&(event.date===item.date||Date.parse(item.date)-Date.parse(event.date)===86400000)))continue
  if(exact){matches.push({event,exact:true,score:100});continue}
  const heading=words(event.title),detail=words(event.note)
  const combined=new Set([...heading,...detail])
  let score=0,viaNote=false
  for(const spec of specs){
   const byTitle=similarity(spec,heading)
   const byNote=detail.size?Math.max(similarity(spec,detail),similarity(spec,combined)):0
   if(Math.max(byTitle,byNote)>score){
    viaNote=!byTitle&&byNote>0
    score=Math.max(byTitle,byNote)
   }
  }
  if(score)matches.push({event,score,viaNote})
 }
 return matches.sort((a,b)=>b.score-a.score)
}
