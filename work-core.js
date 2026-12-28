import {id} from './archive.js'
import {key} from './core.js'
const shift=(d,n)=>new Date(Date.parse(d)+86400000*n).toISOString().slice(0,10)
const dow=d=>(new Date(d).getUTCDay()+6)%7
export const initWork=d=>({start:d,week:[1,1,1,1,1,2,0],duties:[],exceptions:{},checks:[],series:[],templates:[],groups:[],walk:0})
const context=(v,d)=>v.days.find(x=>x.date===d)||v.intervals.find(x=>x.date<=d&&d<=x.end)||{}
export function mode(v,d){
 const w=v.workDesk,c=context(v,d),away=c.paused?.includes('work')||[3,5].includes(+c.context)
 const n=w?.exceptions[d]??w?.week[dow(d)]??(dow(d)===6?0:dow(d)===5?2:1)
 if(w?.duties.includes(shift(d,-1)))return 'out'
 if(w?.duties.includes(d)||+c.context===1)return 'in'
 if(away)return 'off'
 if(+c.context===2)return 'trip'
 return ['off','full','short'][n]||'off'
}
export function nextDay(v,d){
 for(let i=1;i<=730;i++){let k=shift(d,i);if(mode(v,k)!=='off')return k}
 return shift(d,1)
}
export function contribution(v,d,tasks,events,portion,mass){
 const w=v.workDesk
 if(!w||!d||d.date<w.start)return null
 if(d.workSummary)return d.workSummary
 if(['closed','recovered'].includes(d.status))return null
 const md=mode(v,d.date),cap={full:65,short:40,off:0,in:75,out:75,trip:65}[md]
 const ts=tasks.filter(t=>t.a==='work'&&!t.unplanned),all=events.filter(e=>e.aspects[0]==='work'&&e.kind!=='topic'&&!e.baseline)
 const minutes=all.reduce((a,e)=>a+(e.minutes||0),0)
 const present=!!(d.workPresent||all.length||tasks.some(t=>t.a==='work'&&t.workActive))
 const total=ts.reduce((n,t)=>n+mass(t),0)
 const R=total?ts.reduce((n,t)=>n+mass(t)*portion(t),0)/total:0
 const L=Math.min(1,minutes/(md==='short'?150:300))
 let points=present?(20+45*Math.max(R,L))*(md==='in'?1:cap/65):0
 if(md==='in'&&d.workDuty)points+=10
 if(md==='out'&&d.workDuty)points=75
 const fine=Math.min(9,3*(d.workErrors||0))
 return {md,cap,points:Math.max(0,points-fine),fine,minutes,present,R,L}
}
export const isDone=(v,t)=>v.events.some(e=>e.task===t.id&&(!t.countGoal||e.count>=t.countGoal)&&(!t.wordGoal||e.words>=t.wordGoal))
export const makeTask=(title,date,fields={})=>({id:id(),date,a:'work',title,tier:1,weight:2,progress:0,type:'job',...fields})
export function event(v,date,title,attrs={}){
 const e={id:id(),date,title,time:new Date().toTimeString().slice(0,5),created:new Date().toISOString(),kind:'activity',source:'aeon',aspects:['work'],weight:1,type:'job',...attrs}
 v.events.push(e);return e
}
export function writeWork(v,t,minutes,done){
 let e=v.events.find(x=>x.wRef===t.id||x.task===t.id)
 if(!e)e=event(v,t.date,t.title,{wRef:t.id})
 Object.assign(e,{minutes,weight:minutes>=150?4:minutes>=60?3:minutes>=20?2:1,parent:t.parent||t.wGroup||undefined,note:t.wNote||'',wValue:t.progress,wOrigin:t.wOrigin,wDue:t.due,wStrict:t.wStrict})
 if(done){e.task=t.id;t.progress=100;t.workActive=true;delete t.wControl}
 else t.workActive=true
 if(t.wReport&&done){const c=v.workDesk.checks.find(c=>c.id===t.wReport);if(c){c.stage='done';c.finish=t.date}}
}
export function repeatMatches(r,d){
 if(r.start>d||r.end&&r.end<d)return false
 if(r.freq==='daily')return true
 if(r.freq==='week')return dow(r.start)===dow(d)
 const a=new Date(r.start),b=new Date(d),diff=(b.getUTCFullYear()-a.getUTCFullYear())*12+b.getUTCMonth()-a.getUTCMonth()
 return diff%Number(r.freq)===0&&b.getUTCDate()===Math.min(a.getUTCDate(),new Date(Date.UTC(b.getUTCFullYear(),b.getUTCMonth()+1,0)).getUTCDate())
}
function occurs(v,r,d){
 if(repeatMatches(r,d))return true
 for(let i=1;r.freq!=='daily'&&i<8;i++){
  const prev=shift(d,-i)
  if(mode(v,prev)!=='off'||[3,5].includes(+context(v,prev).context))break
  if(repeatMatches(r,prev))return true
 }
 return false
}
// The reminder, window and deadline move with each planned occurrence.
function windowDates(r,d){
 const sample=r.example||{},delta=(Date.parse(d)-Date.parse(r.start))/86400000
 const relative=k=>k?shift(k,delta):undefined
 return {due:relative(sample.due)||(r.strict?d:undefined),wFrom:sample.dueType==='range'?relative(sample.wFrom):undefined,reminder:relative(sample.reminder)}
}
// Forecast only. The scheduler alone creates tasks on opening a work day.
export function upcomingSeries(v,d){
 const entries=[]
 for(const r of v.workDesk?.series||[]){
  if(r.disabled||!r.example?.reminder)continue
  const days=Math.max(0,Math.round((Date.parse(r.start)-Date.parse(r.example.reminder))/86400000))
  if(!Number.isFinite(days))continue
  const first=shift(d,Math.max(1,days-7))
  for(let i=0;i<38;i++){
   const k=shift(first,i)
   if(k<=r.start||r.end&&k>r.end||!['full','short','in'].includes(mode(v,k))||!occurs(v,r,k)||v.tasks.some(t=>t.series===r.id&&t.date===k))continue
   const dates=windowDates(r,k)
   entries.push({title:r.title,date:k,...dates})
   break
  }
 }
 return entries
}
export function schedule(v,d){
 const w=v.workDesk
 if(!w||d<w.start||!v.days.some(x=>x.date===d&&x.status==='open'))return false
 let changed=false
 const md=mode(v,d)
 // When a shift ends or a trip begins, keep only the explicitly scheduled obligations.
 for(const t of v.tasks){
  if(t.date!==d||t.a!=='work'||t.state||isDone(v,t)||t.wExplicit||t.workActive||t.backlog)continue
  if(md==='trip'&&t.from||md==='out'&&t.from&&!t.wControl&&(!t.due||t.due>d)){
   t.backlog=true;changed=true
  }
 }
 if(md==='full'||md==='short'||md==='in'){
  for(const r of w.series){
   if(r.disabled||v.tasks.some(t=>t.series===r.id&&t.date===d))continue
   if(occurs(v,r,d)){
    v.tasks.push(makeTask(r.title,d,{...structuredClone(r.example||{}),id:id(),date:d,series:r.id,wGroup:r.g,wStrict:r.strict,...windowDates(r,d)}))
    changed=true
   }
  }
  const last=v.intervals.find(i=>[2,3].includes(+i.context)&&i.end<d&&shift(d,-32)<i.end&&nextDay(v,i.end)===d)
  if(last&&!v.tasks.some(t=>t.afterLeave===last.id)){
   let names=w.series.filter(r=>!r.disabled&&Array.from({length:Math.min(800,1+(Date.parse(last.end)-Date.parse(last.date))/86400000)},(_,i)=>shift(last.date,i)).some(k=>repeatMatches(r,k))).map(r=>r.title)
   v.tasks.push(makeTask('Принять дела и проверить регулярные обязанности',d,{afterLeave:last.id,wNote:names.join(' · ').slice(0,900)}));changed=true
  }
 }
 return changed
}
export function carry(v,d){
 const w=v.workDesk
 if(!w)return
 const md=mode(v,d.date)
 if(d.workDuty&&md==='out'&&!v.events.some(e=>e.wShift===d.date))event(v,d.date,'Суточное дежурство',{wShift:d.date,weight:3,load:d.workLoad||0})
 for(const t of v.tasks.slice()){
  if(t.date!==d.date||t.a!=='work'||t.state||isDone(v,t)||t.habit||t.countGoal||t.wordGoal)continue
  let next=nextDay(v,d.date)
  const urgent=t.due&&t.due<=next,active=t.workActive||t.progress||urgent||t.wControl||t.wReport
   if(t.backlog&&!urgent&&!t.wControl)continue
  if(t.wControl&&t.due&&t.wControl>t.due)t.wControl=t.due
  const to=t.wControl&&t.wControl>d.date&&!urgent?t.wControl:next
  const copy={...t,id:id(),date:to,from:t.id,root:t.root||t.id,workActive:false,backlog:!active,baseProgress:t.progress||0}
  delete copy.unplanned;delete copy.wExplicit
  t.state='moved';t.wCarried=true;t.to=to;v.tasks.push(copy)
 }
}
export function workAwards(v,events,badge){
 const w=v.workDesk;if(!w)return
 const series=(name,dates,limits=[1,5,10,25,50,100,250])=>{
  dates.sort();let k=limits.filter(n=>dates.length>=n).length
  if(k)badge(dates[limits[k-1]-1],name+' · '+['I','II','III','IV','V','VI','VII'][k-1],dates.length+(limits[k]?' из '+limits[k]:' · высшая степень'),'personal','work',{degree:k,stages:limits.slice(0,k).map(n=>({n,date:dates[n-1]}))})
 }
 const a=events.filter(e=>e.aspects[0]==='work')
 series('Сделано',a.filter(e=>e.task&&!e.wAgain).map(e=>e.date),[1,10,30,100,300,1000,3000])
 series('Рабочий ритм',a.filter(e=>e.task&&v.tasks.some(t=>t.id===e.task&&t.series)).map(e=>e.date))
 series('Проект завершён',[...new Map(a.filter(e=>e.kind==='project'&&e.progress===100).map(e=>[key(e),e.date])).values()])
 series('В срок',a.filter(e=>e.task&&e.wStrict&&e.wDue>=e.date).map(e=>e.date))
 series('На посту',a.filter(e=>e.wShift).map(e=>e.date))
 series('Инициатива',a.filter(e=>e.task&&e.wOrigin==='self').map(e=>e.date))
 series('В пути',v.intervals.filter(i=>+i.context===2&&i.end<=v.days.filter(x=>x.status==='closed').map(x=>x.date).sort().at(-1)).map(x=>x.end))
 series('Контроль качества',w.checks.filter(c=>c.ok&&c.stage==='done').map(c=>c.finish||c.date))
 for(const c of w.checks)if(c.stage==='done'&&c.ok&&c.kind!=='planned')badge(c.finish||c.date,c.kind==='annual'?'Годовая проверка':'Без предупреждения',c.name,'personal','work')
}
