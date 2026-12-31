import {contribution,workAwards} from './work-core.js'
import {recap} from './link-recap.js'
import {aspects,key} from './core.js'
import {rules as R,rankIndex,step,fun,trade} from './rules.js'
import {id,today} from './archive.js'
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
export const sum=(xs,fn=x=>x)=>xs.reduce((s,v,i)=>s+(Number(fn(v,i))||0),0)
export const avg=xs=>xs.length?Math.round(sum(xs)/xs.length):null
const chron=(a,b)=>a.date.localeCompare(b.date)||(a.time||'').localeCompare(b.time||'')
export const shift=(d,n)=>new Date(Date.parse(d)+n*86400000).toISOString().slice(0,10)
export const span=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/86400000)
export const dow=d=>(new Date(d+'T12:00:00Z').getUTCDay()+6)%7
export function bounds(d,p){
 const [y,m]=d.split('-').map(Number)
 if(p==='day')return [d,d]
 if(p==='week'){const start=shift(d,-dow(d));return [start,shift(start,6)]}
 const n=p==='year'?12:p==='quarter'?3:1
 const month=Math.floor((m-1)/n)*n
 const date=i=>new Date(Date.UTC(y,i,1)).toISOString().slice(0,10)
 return [date(month),shift(date(month+n),-1)]
}
export const inside=(date,start,end)=>date>=start&&date<=end
export const getDay=(db,date)=>db.days.find(d=>d.date===date)
export const interval=(db,date)=>db.intervals.find(i=>inside(date,i.date,i.end))
export const closed=d=>d?.status==='closed'||d?.status==='recovered'
export function paused(d){
 const a=Number(d?.context)===3?['work']:[2,4].includes(+d?.context)?['home']:+d?.context===5?['home','work','sport','learn','art']:[]
 return [...new Set([...(d?.paused??a),...(+d?.severity>=3?['sport']:[])])]
}
export function available(db,date,a){
 return !paused(getDay(db,date)||interval(db,date)).includes(a)
}
export function parseTime(t){const [h,m]=String(t).split(':').map(Number);return h*60+m}
export function sleep(d){
 if(d?.noSleep)return 0
 if(!d?.bed||!d.wake)return null
 const n=(parseTime(d.wake)-parseTime(d.bed)+1440)%1440
 return n||null
}
export function totalSleep(d){
 const night=sleep(d)
 return night==null?null:night+(d.nap||0)
}
function interpolate(list,n){
 for(let i=1;i<list.length;i++){
  const [b,y]=list[i],[a,x]=list[i-1]
  if(n<=b)return x+(y-x)*(n-a)/(b-a)
 }
 return list.at(-1)[1]
}
export function energy(d,ev=[]){
 const minutes=sleep(d)
 if(minutes==null)return null
 const start=interpolate(R.sleep,minutes)
 const cap=R.cap[d?.severity]??100
 return Math.round(clamp(Math.min(start,cap)+interpolate(R.nap,d?.nap||0)-sum(ev,e=>R.load[e.load]),0,cap))
}
export function hpLabel(hp){
 return hp==null?'Нет данных':hp>=95?'Полный ресурс':hp>=80?'Бодрость':hp>=60?'Равновесие':hp>=40?'Усталость':hp>=20?'Истощение':'Критическое состояние'
}
export const preset={id:'morning',a:'sport',title:'Утренняя зарядка',tier:0,weight:0,week:[0,1,2,3,4,5,6],date:'2000-01-01',type:'morning'}
export const workoutName=type=>type==='run'?'Бег':'Силовая тренировка'
export const otherWorkout=type=>type==='run'?'strength':'run'
export const isWorkout=e=>e.aspects?.[0]==='sport'&&['strength','run'].includes(e.type)&&['activity','record'].includes(e.kind)
export const cycleHabit=db=>db.habits.find(h=>h.template==='cycle'&&!h.end)
// Only recorded workouts advance the cycle. No mutable cursor to drift after edits or deletions.
export function nextWorkout(db,h,date){
 let last
 for(const e of db.events)if(isWorkout(e)&&e.date>=h.date&&e.date<date&&(!last||chron(last,e)<=0))last=e
 return last?otherWorkout(last.type):h.type
}
export function trainingDays(db,through){
 const days=new Set(db.events.filter(isWorkout).map(e=>e.date))
 let n=0
 while(days.has(shift(through,-n)))n++
 return n
}
function plannedType(t){
 if(t.a!=='sport'||t.countGoal)return
 if(['run','strength'].includes(t.type))return t.type
 if(!t.type&&!t.habit){
  const name=t.title.trim().toLowerCase()
  if(['бег','пробежка'].includes(name))return 'run'
  if(['силовая','силовая тренировка','домашняя силовая','домашняя силовая тренировка'].includes(name))return 'strength'
 }
}
export function dueHabits(db,date,morning=db.settings.morning!==false){
 const charge={...preset,tier:db.settings.morningTier??0}
 const due=[...(morning?[charge]:[]),...db.habits].filter(h=>h.date<=date&&(!h.end||h.end>date)&&h.week.includes(dow(date))&&available(db,date,h.a))
 const cycle=due.find(h=>h.template==='cycle')
 if(!cycle)return db.tasks.some(t=>t.date===date&&t.cycle)?due.filter(h=>!plannedType(h)):due
 const result=due.filter(h=>!plannedType(h))
 const existing=db.tasks.find(t=>t.date===date&&plannedType(t)&&t.state!=='cancelled')
 if(!existing&&db.events.some(e=>e.date===date&&isWorkout(e)))return result
 if(!existing&&db.tasks.some(t=>t.date===date&&plannedType(t)&&t.state))return result
 const type=existing?plannedType(existing):nextWorkout(db,cycle,date)
 result.push({...cycle,type,title:workoutName(type),covered:!!existing,recovery:!existing&&trainingDays(db,shift(date,-1))>=6})
 return result
}
export function changeWorkout(db,k,action){
 const t=db.tasks.find(t=>t.id===k),day=t&&getDay(db,t.date)
 if(!t?.cycle||day?.status!=='open'||db.events.some(e=>e.task===k))throw Error('Изменить можно только незавершённую тренировку открытого дня.')
 if(action==='undo'&&t.recovery){
  delete t.state;delete t.recovery
  if(t.wasQuest&&!day.quest)day.quest=t.id
  delete t.wasQuest
  return
 }
 if(t.state)throw Error('Решение по тренировке уже сохранено.')
 if(action==='rest'){
  if(db.events.some(e=>e.date===t.date&&isWorkout(e)))throw Error('На этот день уже записана тренировка.')
  t.state='excused';t.recovery=true
  if(day.quest===t.id){t.wasQuest=true;delete day.quest}
 }else if(action==='swap'){
  t.type=otherWorkout(t.type);t.title=workoutName(t.type);delete t.kmTarget
 }else throw Error('Не выбрано действие.')
}
export function openDay(db,day,morning){
 const old=getDay(db,day.date)
 if(!old&&db.days.some(d=>d.status==='open'))throw Error('Сначала нужно завершить открытый день.')
 if(old)Object.assign(old,day)
 else db.days.push({...day,status:'open'})
 addScheduled(db,day.date,dueHabits(db,day.date,morning))
 syncCycle(db,day.date)
}
export function addScheduled(db,date,habits){
 for(const h of habits){
  if(h.template==='cycle'){
   const existing=db.tasks.find(t=>t.date===date&&plannedType(t)&&t.state!=='cancelled')
   if(existing){
    if(!existing.state&&!db.events.some(e=>e.task===existing.id)){
     existing.type=plannedType(existing);existing.cycle=true
     if(!existing.habit||db.habits.some(x=>x.id===existing.habit&&x.template))existing.habit=h.id
    }
    continue
   }
  }
  if(!db.tasks.some(t=>t.date===date&&t.habit===h.id)){
   db.tasks.push({id:id(),date,title:h.title,a:h.a,habit:h.id,...(h.template==='cycle'?{cycle:true}:{}),...(h.recovery?{state:'excused',recovery:true}:{}),...(h.countGoal?{countGoal:h.countGoal,countUnit:h.countUnit,...(h.microCount?{microCount:true}:{})}:{}),...(h.wordGoal?{wordGoal:h.wordGoal}:{}),...(h.parent?{parent:h.parent}:{}),tier:h.tier,weight:h.weight,type:h.type,progress:0})
  }
 }
}
export function taskMode(t){
 if(t.wordGoal||t.countGoal||t.type==='post')return 'quantity'
 return t.staged||t.progress>0?'staged':'once'
}
function fraction(t,e){
 if(t.kmTarget)return (e?.distance||0)/t.kmTarget
 if(t.wordGoal)return (e?.words||0)/t.wordGoal
 if(t.countGoal)return (e?.count||0)/t.countGoal
 return e?1:(t.progress||0)/100
}
function completedTasks(tasks,events){
 const byId=new Map(tasks.map(t=>[t.id,t]))
 return new Set(events.filter(e=>e.task&&(!byId.has(e.task)||fraction(byId.get(e.task),e)>=1)).map(e=>e.task))
}
export function moveTask(db,t,to,reason=''){
 if(t.cycle)throw Error('Выбрать день отдыха. Очередь тренировки сохранится.')
 if(to<=t.date)throw Error('Новая дата должна быть позже исходной.')
 if(t.state||completedTasks([t],db.events).has(t.id))throw Error('Эта задача уже разобрана.')
 const next={...t,date:to,id:id(),from:t.id}
 if(t.countGoal)next.countGoal-=db.events.find(e=>e.task===t.id)?.count||0
 if(t.wordGoal){
  next.wordGoal-=db.events.find(e=>e.task===t.id)?.words||0
  next.progress=0
 }
 t.state='moved';t.to=to;t.reason=reason
 db.tasks.push(next)
 return next
}
export function streak(db,hid){
 let current=0,best=0
 const done=completedTasks(db.tasks,db.events)
 for(const t of db.tasks.filter(t=>t.habit===hid).sort(chron)){
  if(done.has(t.id))current++
  else if(closed(getDay(db,t.date))&&!['excused','protected','moved'].includes(t.state)&&available(db,t.date,t.a))current=0
  best=Math.max(best,current)
 }
 return {current,best}
}
export function extra(db,date,events){
 const mins=Object.keys(fun).map(k=>sum(events.filter(e=>e.type===k),e=>e.minutes))
 if(date>='2026-12-30')return {mins,prepaid:0,over:0,cost:0}
 const excess=sum(mins,(n,i)=>Math.max(0,n-db.settings[Object.keys(fun)[i]]))
 const prepaid=db.orders.filter(o=>o.item==='play'&&o.date===date).length*30
 const over=Math.max(0,Math.max(excess,sum(mins)-db.settings.total)-prepaid)
 return {mins,prepaid,over,cost:Math.ceil((over+Math.max(0,over-R.soft))*R.extraPrice)}
}
export const sportMark=e=>e.type==='run'&&e.distance&&e.seconds?{label:'Бег · '+e.distance+' км',value:-e.seconds,result:duration(e.seconds)}
 :e.type==='strength'&&e.best?{label:e.exercise||e.title,value:e.best,result:e.best+' повт.'}:null
export function duration(sec){return [Math.floor(sec/3600)||null,Math.floor(sec/60)%60,sec%60].filter(x=>x!==null).map(v=>String(v).padStart(2,'0')).join(':')}
export function projected(events){
 const best=new Map()
 return events.slice().sort(chron).map(e=>{
  const record=sportMark(e)
  if(record&&e.kind==='activity'&&(!best.has(record.label)||record.value>best.get(record.label))){
   best.set(record.label,record.value)
   return {...e,kind:'record',title:record.label,result:record.result,auto:true}
  }
  return e
 })
}
export function finance(events,settings){
 const total=type=>Math.round(sum(events.filter(e=>e.type===type),e=>e.amount)*100)/100
 const income=total('income'),expense=total('expense'),saving=total('saving'),withdraw=total('withdraw')
 const net=saving-withdraw
 return {income,expense,saving,withdraw,net,cash:settings.cash+income-expense-net,reserve:Math.min(settings.reserve,Math.max(0,net)),buffer:Math.max(0,net-settings.reserve),
 impulsive:sum(events.filter(e=>e.type==='expense'&&e.impulse),e=>e.amount)}
}
export function tally(events){
 events=events.filter(e=>!e.baseline)
 return {fresh:sum(events,e=>e.fresh),distance:sum(events,e=>e.distance),volume:sum(events,e=>e.volume),study:sum(events.filter(e=>e.aspects[0]==='learn'),e=>e.minutes),
 words:sum(events,e=>e.words),posts:sum(events,e=>e.type==='post'?(e.posts??1):0),
 training:events.filter(e=>e.aspects[0]==='sport'&&['activity','record'].includes(e.kind)&&e.type!=='morning').length,
 records:events.filter(e=>e.kind==='record').length,projects:new Set(events.filter(e=>e.kind==='project'&&e.progress===100).map(key)).size}
}
const maxGap=R.stale
export const keyAreas=Object.keys(maxGap)
function summaryScore(values,bonus=0){
 if(!values.length)return {score:null,performance:null,balance:null,penalty:0}
 const performance=avg(values)
 const downside=sum(values,n=>Math.pow(Math.max(0,50-n)/50,2))
 const balance=clamp(Math.round(100-Math.sqrt(sum(values,s=>Math.max(0,performance-s)**2)/values.length)*2),0,100)
 const penalty=Math.round(12*downside),cap=Math.min(...values)<18&&values.length>=3?74:100
 const score=clamp(Math.round(performance*.90+balance*.10-penalty+bonus),0,cap)
 return {score,performance,balance,penalty}
}
export const currentRules=d=>!closed(d)||d.rules==='12.0'||d.rules==='12.1'||d.rules==='12.2'
export const mass=t=>[1,2,3,5,8][t.weight??2]
export function surplus(t,e){
 if(!t||!e)return 0
 const ratio=t.wordGoal?e.words/t.wordGoal:t.countGoal?e.count/t.countGoal:t.type==='post'?e.posts:t.type==='spanish'&&e.category==='Словарь'?e.fresh/(t.vocabGoal||5):0
 return clamp((ratio||0)-1,0,2)
}
export function planStatus(db,day,tasks,events){
 const byTask=new Map(events.filter(e=>e.task).map(e=>[e.task,e]))
 const active=tasks.filter(t=>!t.backlog&&(!t.wControl||t.wControl<=day?.date||t.due&&t.due<=day?.date||byTask.has(t.id))&&(t.wCarried||!['cancelled','excused','protected','moved'].includes(t.state))&&(available(db,t.date,t.a)||byTask.has(t.id)))
 const total=sum(active,mass)
 const part=t=>t.a==='work'&&db.workDesk&&day?.date>=db.workDesk.start&&(!closed(day)||day.workSummary)&&!byTask.has(t.id)?clamp(((t.progress||0)-(t.baseProgress||0))/Math.max(1,100-(t.baseProgress||0)),0,.99):clamp(fraction(t,byTask.get(t.id)),0,1)
 let ratio=total?sum(active,t=>mass(t)*part(t))/total:0
 const work=contribution(db,day,active,events,part,mass)
 if(work){
  const personal=active.filter(t=>t.a!=='work')
  const share=sum(personal,mass)
  ratio=(work.points+(100-work.cap)*(share?sum(personal,t=>mass(t)*part(t))/share:0))/100
 }
 if(day?.workRatio!=null&&closed(day))ratio=day.workRatio
 const main=active.find(t=>t.id===day?.quest)
 const ok=!!main&&part(main)===1
 const missed=!!main&&!ok
 const level=ok?[.5,.7,.9].filter(n=>ratio>=n-1e-10).length:0
 const legacy=closed(day)&&day.rules==='12.0'
 const bonus=Math.min(legacy?10:4,Math.round(sum(active,t=>surplus(t,byTask.get(t.id)))*(legacy?3:1.5)))
 return {active,work,ratio,ok,missed,level,bonus,part,total}
}
function revisedGrade(db,day,tasks,events,paid,impact){
 const plan=planStatus(db,day,tasks,events)
 const scores={}
 for(const a of aspects.map(x=>x.id)){
  const ts=plan.active.filter(t=>t.a===a)
  const effort=sum(events.filter(e=>e.aspects[0]===a),e=>paid.get(e.id))
  if(ts.length)scores[a]=Math.round(85*sum(ts,t=>mass(t)*plan.part(t))/sum(ts,mass)+Math.min(15,effort/8))
  else if(effort)scores[a]=Math.min(92,Math.round(45+Math.sqrt(effort)*4))
 }
 if(plan.work?.cap)scores.work=Math.round(plan.work.points*100/plan.work.cap)
 const expected=plan.active.length,done=plan.active.filter(t=>plan.part(t)===1).length
 const earned=sum(events,e=>paid.get(e.id))
 if(!expected){
  const summary=summaryScore(Object.values(scores))
  if(impact&&summary.score!=null)summary.score=Math.min(84,summary.score)
  return {...summary,expected,done,scores}
 }
 const performance=Math.round(plan.ratio*100)
 const balance=Math.round(avg([...new Set(plan.active.map(t=>t.a))].map(a=>scores[a])))
 const penalty=plan.missed?10:0
 if(impact){
  const parts={plan:Math.round(60*plan.ratio),balance:Math.round(balance/10),
   effort:Math.min(19,Math.round(earned*19/250)),extra:plan.bonus,result:impact.points}
  const limit=!plan.ok||plan.level<3?94:impact.points===10&&done===expected?100:impact.points?98:94
  const score=clamp(sum(Object.values(parts))-penalty,0,limit)
  return {score,performance,balance,penalty,expected,done,scores,parts,limit,reason:impact.reason}
 }
 const base=Math.round(70*plan.ratio+.1*balance+Math.min(12,earned/15)+plan.bonus)
 const score=clamp(base-penalty,0,100)
 return {score,performance,balance,penalty,expected,done,scores}
}
function grade(db,day,tasks,events,paid){
 const done=completedTasks(tasks,events)
 const expected=tasks.filter(t=>available(db,t.date,t.a)&&!['excused','moved','protected','cancelled'].includes(t.state)&&t.type!=='morning'&&t.a!=='rest')
 const scores={},context=day||{}
 for(const a of aspects.map(v=>v.id).filter(k=>k!=='rest')){
  const ts=expected.filter(t=>t.a===a),es=events.filter(e=>e.aspects[0]===a&&paid.get(e.id)>0)
  const w=t=>[3,2,1][t.tier]*(t.id===context.quest?1.5:1)
  const complete=ts.length?sum(ts,t=>w(t)*(done.has(t.id)?1:fraction(t,events.find(e=>e.task===t.id))))/sum(ts,w):0
  const effort=sum(es,e=>paid.get(e.id))
  if(!ts.length&&!effort)continue
  if(!available(db,day.date,a))continue
  const result=ts.length?Math.round(complete*80+Math.min(20,effort/7)):Math.min(92,Math.round(45+Math.sqrt(effort)*4))
  scores[a]=result
 }
 const keys=Object.keys(scores).filter(k=>keyAreas.includes(k))
 const selection=keys.length?keys:Object.keys(scores)
 const generated=summaryScore(selection.map(k=>scores[k]))
 if(generated.score!=null&&!keys.length)generated.score=Math.min(74,generated.score)
 return {...generated,scores,expected:expected.length,done:expected.filter(t=>done.has(t.id)).length}
}
export function payout(score,period,ratio=1){
 const multiplier=R.multipliers[rankIndex(score)]||0
 const [q,s]=R.rewards[period]
 return {q:Math.round(q*multiplier*ratio),s:Math.round(s*multiplier*ratio)}
}
export function statistics(db,rows,period,date){
 const [start,end]=bounds(date,period),entries=rows.filter(r=>inside(r.date,start,end)),events=entries.flatMap(r=>r.events)
 const known=entries.filter(r=>r.day&&closed(r.day))
 const assessments=known.filter(r=>r.score!=null)
 const scores={}
 for(const a of aspects){
  const v=assessments.map(r=>r.scores[a.id]).filter(Number.isFinite)
  if(v.length)scores[a.id]=avg(v)
 }
 const money=finance(events,db.settings)
 const monthCount=new Set(known.map(r=>r.date.slice(0,7))).size
 if(period!=='week'&&monthCount&&events.some(e=>e.amount)){
  const goal=(db.settings.reserve+db.settings.buffer)*monthCount
  if(goal)scores.money=Math.round(clamp(money.net/goal,0,1)*95+5)
 }
 const points=keyAreas.map(a=>scores[a]).filter(Number.isFinite)
 const trackedStart=db.since>start&&db.since<=end?db.since:start
 const totals=tally(events),days=span(trackedStart,end)+1
 const strategic=Math.min(5,events.filter(e=>e.kind==='project'&&e.progress===100&&e.weight>=4).length*3)
 const grade=summaryScore(points.length?points:assessments.map(r=>r.score),strategic)
 const reward=payout(grade.score,period,Math.min(1,known.filter(x=>x.date>=trackedStart).length/days))
 return {start,end,days,trackedStart,observed:entries.filter(r=>r.date>=trackedStart&&(r.day||r.events.length||r.notes.length)).length,closed:known.filter(r=>r.date>=trackedStart).length,graded:assessments.filter(r=>r.date>=trackedStart).length,...grade,scores,reward,strategic,
  counts:aspects.map(a=>events.filter(e=>e.aspects.includes(a.id)).length),xp:sum(entries,e=>e.xp),hp:avg(entries.map(e=>e.hp).filter(Number.isFinite)),
  sleep:avg(entries.map(e=>totalSleep(e.day)).filter(Number.isFinite)),money,...totals,done:sum(known,r=>r.completed),tasks:sum(known,r=>r.planned),
  moments:entries.flatMap(r=>r.events.filter(e=>['achievement','record'].includes(e.kind)||e.kind==='project'&&e.progress===100).map(e=>({date:e.date,title:e.title}))).slice(0,60)}
}
export function reportsDue(db,rows,now){
 const existing=new Set(db.reports.map(r=>r.id)),newReports=[]
 for(const p of ['week','month','quarter','year']){
  for(const r of rows){
   if(!r.day&&!r.events.length&&!r.notes.length)continue
   const [date,end]=bounds(r.date,p),rid=p+'_'+date
   if(end>=now||existing.has(rid)||db.days.some(d=>d.status==='open'&&inside(d.date,date,end)))continue
   const summary=statistics(db,rows,p,date)
   existing.add(rid)
   newReports.push({id:rid,date,end,period:p,summary,version:R.version,opened:false})
  }
 }
 return newReports
}
// One award per named result in its project on the selected AEON day.
// Quantity counters keep their own per-day budget. Compute winners before paying
// so a minor update cannot use up the credit for a larger result logged later.
const normalizeResult=s=>s.normalize('NFKC').toLowerCase().replaceAll('ё','е').replace(/[^\p{L}\p{N}]+/gu,' ').trim()
export const creativeKey=e=>JSON.stringify([e.parent||'',e.kind==='project'?'project':'result',normalizeResult(e.title)||e.title.trim()])
function creativeAwards(events,taskIndex,projects,modern,legacySeries){
 const best=new Map(),peaks=new Map()
 for(const e of events){
  if(e.aspects[0]!=='art'||e.kind==='topic'||e.retroCount||taskIndex.get(e.task)?.microCount)continue
  if(e.kind==='project'){
   const k=key(e)
   if(e.ongoing||!e.progress||e.progress<=(peaks.get(k)??projects.get(k)?.peak??0))continue
   peaks.set(k,e.progress)
  }
  const w=legacySeries.has(e.id)&&e.weight===3?4:e.weight??({record:3,achievement:3}[e.kind]||2)
  const base=R.xp[w]
  if(!base)continue
  const score=base+(modern?Math.round(base*.2*surplus(taskIndex.get(e.task),e)):0)
  const result=creativeKey(e),old=best.get(result)
  if(!old||score>old.score||score===old.score&&e.kind==='project'&&e.progress>old.progress)
   best.set(result,{id:e.id,weight:w,score,progress:e.progress})
 }
 return new Map([...best.values()].map(x=>[x.id,x.weight]))
}

const seriesCodes=new Set(recap.filter(i=>i.models>1).map(i=>i.code))
export function build(db,now=today()){
 // LINK used to cap the scale at 3. Upgrade only untouched, pre-12.2 series
 // in the calculation. The original journal and undo stamps stay intact.
 const legacySeries=new Set()
 const legacyOps=new Map((db.linkOps||[]).filter(o=>o.kind==='retro'&&!o.undone&&!o.scale&&seriesCodes.has(o.code)).map(o=>[o.event,o]))
 if(legacyOps.size)for(const e of db.events)if(legacyOps.has(e.id)&&e.source==='aeon-link'&&legacyOps.get(e.id).stamp===JSON.stringify(e))legacySeries.add(e.id)
 const rows=[],byDate=new Map(),ledger=[],paid=new Map(),skills=new Map(),gap={},growth=new Map(),achievements=[],achieved=new Set(),projects=new Map()
 // A baseline sets the initial high-water mark without consuming any daily credit.
 const active=db.events.filter(e=>!e.baseline&&!(e.kind==='topic'&&e.structure))
 for(const e of db.events)if(e.baseline){
  projects.set(key(e),{...e,peak:e.progress,bonus:e.progress===100})
  paid.set(e.id,0)
 }
 const dates=new Set([now,...db.days.map(x=>x.date),...active.map(e=>e.date),...db.tasks.map(t=>t.date),...db.notes.map(t=>t.date),...db.orders.map(t=>t.date),...db.reports.map(r=>shift(r.end,1))])
 const facts=projected(active)
 const events=new Map(),tasks=new Map()
 for(const [list,idx] of [[facts,events],[db.tasks,tasks]])for(const e of list){if(!idx.has(e.date))idx.set(e.date,[]);idx.get(e.date).push(e)}
 let xp=0,level=1,earned=0,q=0,s=0
 const complete=completedTasks(db.tasks,active)
 const add=(date,label,dq,ds)=>{
  if(!dq&&!ds)return
  q+=dq;s+=ds;ledger.push({date,label,q:dq,s:ds})
 }
 const badge=(date,name,label,design='personal',aspect=null,details={})=>{if(!achieved.has(name)){achieved.add(name);achievements.push({date,name,label,design,aspect,...details})}}
 const ranksBlocked=()=>keyAreas.filter(a=>(gap[a]||0)>=maxGap[a])
 for(const date of [...dates].sort()){
  const day=getDay(db,date),ts=tasks.get(date)||[],es=events.get(date)||[],notes=db.notes.filter(n=>n.date===date)
  const modern=currentRules(day),taskIndex=new Map(ts.map(t=>[t.id,t]))
  const hp=energy(day,es),seen=new Map(),routines=new Map()
  const counterXP=new Map()
  const creative=creativeAwards(es,taskIndex,projects,modern,legacySeries)
  const impact={points:0,reason:'',base:new Map()}
  let restXP=0
  let jobMinutes=0,jobXP=0
  let gained=0,small=0,recordReward=0
  for(const e of es){
   const a=e.aspects[0],metric=e.skill||e.title,group=a+'|'+(e.type==='strength'?'strength':metric.trim().toLowerCase())
   const times=seen.get(group)||0
   seen.set(group,times+1)
   let w=e.weight??({activity:2,topic:0,achievement:3,record:3,project:2}[e.kind]||0)
   if(['rest','money'].includes(a)||['morning','stats','contact'].includes(e.type))w=0
   if(e.type==='routine')w=Math.min(w,modern?3:1)
   if(e.kind==='topic')w=0
   if(a==='art')w=creative.get(e.id)??0
   let credit=a==='art'?R.xp[w]:Math.round(R.xp[w]*(R.repeat[times]||0))
   const counter=taskIndex.get(e.task)
   const micro=counter?.microCount===true&&counter.countGoal&&counter.a==='art'&&a==='art'
   if(micro||e.retroCount===true&&e.source==='aeon-link'&&e.parent){
    const ref=e.retroCount?e.parent:counter.parent||counter.habit||counter.id
    const used=counterXP.get(ref)||0
    credit=Math.min(5-used,Math.floor(e.count||0))
    counterXP.set(ref,used+credit)
   }
   if(a==='work'&&(e.wRef||e.wBusy)){
    jobMinutes+=Math.max(0,e.minutes||0)
    const target=Math.min(240,Math.round(jobMinutes*.6))
    credit=Math.max(0,target-jobXP);jobXP+=credit
   }
   if(a==='rest'&&e.restKind&&e.date>=db.since&&!times){
    credit=Math.min(15-restXP,e.type==='trip'||e.type==='show'?10:5)
    restXP+=credit
   }
   const basic=credit
   if(modern&&credit&&!micro)credit+=Math.round(credit*.2*surplus(taskIndex.get(e.task),e))
   if(w===1&&!e.wRef&&!e.wBusy){credit=Math.min(credit,R.dailyRoutineCap-(routines.get(a)||0));routines.set(a,(routines.get(a)||0)+credit)}
   if(e.kind==='project'){
    const before=projects.get(key(e))
    if(e.ongoing||e.progress===0||before&&before.peak>=e.progress)credit=0
    if(credit&&e.progress===100&&w===4&&!before?.bonus)credit+=R.milestone
    projects.set(key(e),{...e,peak:Math.max(before?.peak||0,e.progress),bonus:before?.bonus||e.progress===100})
    if(e.progress===100)badge(date,'Завершённый проект',e.title,'project')
   }
   if(e.kind==='record'){
    badge(date,'Личный рекорд',e.title+' · '+e.result,'record')
    if(credit)recordReward+=3
   }
   if(e.kind==='achievement')badge(date,e.title,e.note||'Достижение','personal',e.aspects[0])
   if(e.type==='run'&&e.distance>=5)badge(date,'Пять километров','Завершена дистанция от 5 км','run')
   impact.base.set(e.id,Math.min(credit,basic))
   if(credit){
    const major=e.kind==='project'&&e.progress===100&&credit>=R.milestone
    const notable=e.kind==='record'||e.kind==='achievement'
    const points=major||notable&&w===4?10:(notable||e.kind==='project'&&e.progress===100)&&w>=3?5:0
    if(points>impact.points){impact.points=points;impact.reason=e.title}
   }
   paid.set(e.id,credit);gained+=credit
   if(credit||e.type==='morning'&&times===0)small++
   if(credit&&e.skill&&a!=='home'&&a!=='media'&&e.quality!=='read'){
    const k=a+'|'+e.skill.toLowerCase().trim()
    const sk=skills.get(k)||{name:e.skill,a,points:0,peak:0,dates:[],idle:0}
    const value=Math.min(12,Math.max(1,Math.round(Math.sqrt(credit)*(e.quality==='test'?1.25:.75))))
    sk.points+=value;sk.peak=Math.max(sk.peak,sk.points);sk.last=date;sk.idle=0;sk.dates.push({date,value:sk.points})
    skills.set(k,sk);growth.set(k,(growth.get(k)||0)+value)
   }
  }
  const finished=closed(day),isPast=date<=now
  const gradeResult=finished?(['12.1','12.2'].includes(day.rules)?revisedGrade(db,day,ts,es,impact.base,impact):(modern?revisedGrade:grade)(db,day,ts,es,paid)):{score:null,scores:{}}
  const reward=payout(gradeResult.score,'day')
  const over=extra(db,date,es)
  const penalty=finished&&day.breach&&day.severity===0&&hp>=60&&day.tension<4?5:0
  if(finished){
   for(const a of keyAreas){
    if(!available(db,date,a)||a==='sport'&&ts.some(t=>t.recovery)&&!es.some(isWorkout))continue
    if(es.some(e=>e.aspects[0]===a&&(paid.get(e.id)>=10||a==='money'&&e.type==='saving')))gap[a]=0
    else if((a!=='work'||ts.some(t=>t.a==='work'&&!t.state))&&(a!=='money'||es.some(e=>e.amount)))gap[a]=(gap[a]||0)+1
   }
   for(const sk of skills.values()){
    if(sk.last===date||!available(db,date,sk.a))continue
    sk.idle++
    if(sk.idle>14&&sk.idle%7===0)sk.points=Math.max(0,sk.points-1)
   }
  }
  if(isPast){
   xp+=gained
   add(date,'Активность',Math.min(5,small),0)
   add(date,'Личный рекорд',Math.min(6,recordReward),0)
   add(date,'Итоги дня',reward.q,reward.s)
   for(const rep of db.reports.filter(r=>shift(r.end,1)===date))add(date,'За период до '+rep.end,rep.summary.reward.q,rep.summary.reward.s)
   if(over.cost)add(date,'Дополнительный отдых',-over.cost,0)
   if(penalty)add(date,'Подтверждённое нарушение',-penalty,0)
   for(const o of db.orders.filter(o=>o.date===date))add(date,trade[o.item].name,o.unit==='q'?-o.cost:0,o.unit==='s'?-o.cost:0)
   if(xp>=earned+step(level)&&growth.size>=2&&!ranksBlocked().length&&q>-R.debt.q&&s>-R.debt.s){
    earned+=step(level);level++;growth.clear();add(date,'Уровень '+level,20,level%10===0?3:1)
    if(level%10===0)badge(date,'Уровень '+level,'Рубеж развития','level')
   }
  }
  const plan=modern?planStatus(db,day,ts,es).active:ts.filter(t=>!['cancelled','excused','moved'].includes(t.state)&&(available(db,t.date,t.a)||complete.has(t.id)))
  // A read-only projection. Keep score null until closure, so no awards or statistics change.
  const provisional=day?.status==='open'?revisedGrade(db,day,ts,es,impact.base,impact).score:null
  const row={date,day,provisional,events:es,notes,tasks:ts,hp,xp:gained,extra:over,reward,...gradeResult,penaltyScore:gradeResult.penalty??0,penalty,planned:plan.length,completed:plan.filter(t=>complete.has(t.id)).length}
  rows.push(row);byDate.set(date,row)
 }
 const blocked=ranksBlocked()
 workAwards(db,active,badge)
 return {rows,byDate,ledger,paid,skills,gap,level,earned,xp,q,s,projects,complete,achievements,growth,blocked,critical:q<=-R.debt.q||s<=-R.debt.s}
}
// The forecast is a projection. Only an opened day gets a real task.
export function workoutForecast(db,start,count=7){
 const h=cycleHabit(db)
 if(!h)return []
 let type=nextWorkout(db,h,start),streak=trainingDays(db,shift(start,-1))
 const rows=[]
 for(let i=0;i<count;i++){
  const date=shift(start,i),fact=db.events.filter(e=>isWorkout(e)&&e.date===date).sort(chron).at(-1)
  const task=db.tasks.find(t=>t.date===date&&plannedType(t)&&!t.state)
  const skip=db.tasks.some(t=>t.date===date&&t.cycle&&t.state)
  const paused=date<h.date||!available(db,date,'sport')
  const rest=skip||(!task&&streak>=6)
  const planned=fact?.type||(paused||rest||closed(getDay(db,date))?null:(task&&plannedType(task))||type)
  rows.push({date,type:planned,done:!!fact,paused})
  if(planned){type=otherWorkout(planned);streak++}
  else streak=0
 }
 return rows
}


// Reconcile one open date only. Keep the existing workout, its XP and its ID.
export function syncCycle(db,date){
 const h=cycleHabit(db)
 if(!h||h.date>date||getDay(db,date)?.status!=='open'||!available(db,date,'sport'))return false
 const tasks=db.tasks.filter(t=>t.date===date)
 const existing=tasks.find(t=>t.cycle)||tasks.find(t=>plannedType(t)&&!t.state)
 if(existing?.state||(!existing&&tasks.some(t=>plannedType(t)&&t.state)))return false
 if(existing&&db.events.some(e=>e.task===existing.id))return false
 const facts=db.events.filter(e=>isWorkout(e)&&e.date===date).sort(chron)
 const fact=facts.find(e=>!e.task&&!e.outsidePlan&&(!existing||plannedType(existing)===e.type)&&tasks.filter(t=>!t.state&&plannedType(t)===e.type).length<=1)
 if(facts.length&&!fact)return false
 let t=existing,changed=false
 if(!t){
  const type=fact?.type||nextWorkout(db,h,date)
  t={id:id(),date,a:'sport',title:workoutName(type),habit:h.id,cycle:true,type,tier:h.tier,weight:h.weight,progress:0}
  if(!fact&&trainingDays(db,shift(date,-1))>=6){t.recovery=true;t.state='excused'}
  db.tasks.push(t);changed=true
 }else if(!t.cycle){
  t.type=plannedType(t);t.cycle=true;t.habit=t.habit||h.id;changed=true
 }
 if(fact){
  fact.task=t.id
  if(t.type!==fact.type){t.type=fact.type;t.title=workoutName(t.type)}
  changed=true
 }
 return changed
}
