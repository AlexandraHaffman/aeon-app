import {trackRanks,checkRest} from './rest-core.js'
import {key as nodeKey,valid,checkBaselines,unpack,A,aspects} from './core.js'
import {trade,types,moods} from './rules.js'

export const dbKey='aeon.archive.2',oldKey='aeon.nexus.events.1'
export const today=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)}
export const id=()=>crypto.randomUUID()
const tables=['events','tasks','days','habits','intervals','orders','notes','reports']
const okDate=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d
const text=(s,max=1000)=>typeof s==='string'&&s.length<=max
const number=n=>Number.isFinite(n)&&Math.abs(n)<=1e12
const token=s=>text(s,90)&&/^[a-zA-Z0-9_-]+$/.test(s)
const key=e=>e.id||e.date
export const defaults={reserve:30000,buffer:10000,threads:30,shorts:20,mobile:30,pc:30,total:110,artGoal:3,languageGoal:5,theme:'iris',cash:0}
export function empty(events=[]){
 return {app:'aeon',version:2,revision:0,since:today(),settings:{...defaults},events,days:[],tasks:[],habits:[],intervals:[],orders:[],reports:[],notes:[]}
}
export function verify(db){
 const bad=()=>{throw Error('Копия повреждена или имеет несовместимую версию. Данные не изменены.')}
 const index=(v,n)=>v==null||Number.isInteger(v)&&v>=0&&v<=n
 if(!db||Object.hasOwn(db,'__proto__')||db.app!=='aeon'||db.version!==2||!okDate(db.since)||!Number.isSafeInteger(db.revision)||!db.settings)bad()
 for(const k of Object.keys(defaults))if(k==='theme'?!['iris','ice','rose'].includes(db.settings[k]):!number(db.settings[k])||db.settings[k]<0)bad()
 checkRest(db,bad,okDate,text,token)
 if(db.workDesk){
  const w=db.workDesk
  if(!okDate(w.start)||!['groups','week','duties','series','checks','templates'].every(k=>Array.isArray(w[k]))||!w.exceptions||w.week.length!==7||!w.week.every(x=>index(x,2))||!w.duties.every(okDate)||w.groups.some(g=>!g||!text(g.name,90))||w.series.some(r=>!r||!okDate(r.start))||w.checks.some(c=>!c||!okDate(c.date)))bad()
 }
 if(db.manuscripts!==undefined){
  const m=db.manuscripts
  if(!m||typeof m!=='object'||Array.isArray(m))bad()
  for(const [k,v] of Object.entries(m))if(!/^(text|topic|project):/.test(k)||k.length>320||!Number.isSafeInteger(v)||v<0||v>999999999)bad()
 }
 if(db.linkOps!==undefined){
  if(!Array.isArray(db.linkOps)||db.linkOps.some(o=>!o||!text(o.id,120)||!okDate(o.date)||!text(o.at,60)||!text(o.title,300)||!['auto','confirm','legacy','retro','note','skip'].includes(o.kind)||
   o.code!=null&&!text(o.code,80)||o.undone!=null&&!text(o.undone,60)||
   o.rows!=null&&(!Array.isArray(o.rows)||o.rows.some(r=>!r||!text(r.id,100)||!text(r.title,250)))||
   ['auto','confirm','legacy'].includes(o.kind)&&!o.rows?.length)||new Set(db.linkOps.map(o=>o.id)).size!==db.linkOps.length)bad()
 }
 if(db.timelineLink!==undefined){
  const l=db.timelineLink,ids=a=>Array.isArray(a)&&a.every(s=>text(s,100)&&/^[a-zA-Z0-9_-]+$/.test(s))&&new Set(a).size===a.length
  if(!l||!text(l.parent,240)||typeof l.enabled!=='boolean'||l.date!==''&&!okDate(l.date)||!Number.isSafeInteger(l.checked)||l.checked<0||l.checked>8640000000000000||!ids(l.seen)||!ids(l.visible)||!Array.isArray(l.pending)||l.pending.some(r=>!r||!text(r.title,180))||!ids(l.pending.map(r=>r.id)))bad()
  const seen=new Set(l.seen)
  if(l.visible.some(k=>!seen.has(k))||l.pending.some(r=>!seen.has(r.id)))bad()
  if(l.last&&(!okDate(l.last.date)||!Number.isSafeInteger(l.last.n)))bad()
 }
 if(db.recipes!==undefined){
  if(!Array.isArray(db.recipes)||new Set(db.recipes.map(x=>x?.id)).size!==db.recipes.length)bad()
  for(const x of db.recipes){
   if(x?.cooks!==undefined&&(!Array.isArray(x.cooks)||x.cooks.some(c=>!c||!okDate(c.date)||!text(c.note,800)||!Number.isInteger(c.rating)||c.rating<0||c.rating>5)))bad()
   if(!x||!token(x.id)||!text(x.title,96)||!x.title.trim()||!text(x.method,60)||!text(x.note,1500)||
    !['ingredients','steps'].every(k=>text(x[k],5000)&&x[k].trim())||typeof x.favorite!=='boolean'||typeof x.tried!=='boolean')bad()
  }
 }
 if(db.songs!==undefined){
  const trackIds=new Set()
  function invalidSource(y){
   if(y===undefined)return false
   if(typeof y?.id!=='string'||!/^\d{1,20}$/.test(y.id)||trackIds.has(y.id)||!text(y.title,250)||
    !Array.isArray(y.likes)||!y.likes.length||y.likes.some(d=>typeof d!=='string'||!Number.isFinite(Date.parse(d))||new Date(d).toISOString()!==d))return true
   trackIds.add(y.id)
   return false
  }
  const artists=new Set((db.artists||[]).map(x=>x.id))
  if(!Array.isArray(db.songs)||new Set(db.songs.map(x=>x?.id)).size!==db.songs.length||db.songs.some(x=>
    !x||!token(x.id)||!text(x.title,250)||!x.title.trim()||!text(x.credits,500)||!text(x.origin,200)||
    typeof x.favorite!=='boolean'||typeof x.review!=='boolean'||!Array.isArray(x.by)||invalidSource(x.yandex)||(!x.by.length&&!(x.yandex&&x.review&&!x.credits))||
    x.by.some(k=>!artists.has(k))))bad()
 }
 if(db.artists!==undefined){
  const ranks=db.artists.map(x=>x?.rank).filter(Boolean)
  if(new Set(ranks).size!==ranks.length||ranks.some(k=>!index(k,12)))bad()
  if(!Array.isArray(db.artists)||new Set(db.artists.map(x=>x?.id)).size!==db.artists.length||
    db.artists.some(x=>!x||!token(x.id)||!text(x.name,96)||(x.edition!==undefined&&!text(x.edition,80))||typeof x.favorite!=='boolean'||!['albums','tracks','note'].every(k=>text(x[k],1500))))bad()
 }
 if(db.cinema!==undefined){
  if(!Array.isArray(db.cinema)||new Set(db.cinema.map(x=>x?.id)).size!==db.cinema.length)bad()
  for(const x of db.cinema){
   if(!x||!text(x.id,35)||!/^(movie|tv)-[1-9]\d*$/.test(x.id)||!text(x.title,500)||!['want','watch','done'].includes(x.status)||
      !index(x.rating,10)||!Array.isArray(x.history)||!x.history.every(okDate)||!text(x.note,2000)||
      !['original','year','genres','info','cast','overview','poster','backdrop','collection','score','progress'].every(k=>text(x[k],4000)))bad()
  }
 }
 if(!index(db.settings.morningTier,2))bad()
 const star=n=>Number.isInteger(n)&&n>=0&&n<21
 if(Array.isArray(db.days)&&db.days.some(d=>d&&(d.skyFamily!=null&&!star(d.skyFamily)||d.skyMemory&&(!text(d.skyMemory.name,90)||!star(d.skyMemory.family)))))bad()
 const sky=db.settings.sky
 if(sky!==undefined){
  const md=v=>typeof v==='string'&&okDate('2000-'+v)
  if(!sky||typeof sky!=='object'||sky.birthday&&!md(sky.birthday)||!Array.isArray(sky.dates)||sky.dates.some(d=>!d||!md(d.day)||!text(d.name,60)||!Number.isInteger(d.family)||d.family<0||d.family>20||!Number.isInteger(d.span)||d.span<1||d.span>31))bad()
 }
 for(const t of db.tasks)if(t.kmTarget!=null&&(!number(t.kmTarget)||t.kmTarget<=0||t.kmTarget>1000||t.a!=='sport'||t.type!=='run'))bad()
 for(const t of tables){
  if(!Array.isArray(db[t])||db[t].some(o=>!o||!okDate(o.date)||(t!=='days'&&!token(o.id)))||new Set(db[t].map(t==='days'?x=>x.date:key)).size!==db[t].length)bad()
 }
 if(db.days.filter(d=>d.status==='open').length>1)throw Error('Есть два открытых дня. Нужно завершить текущий день перед объединением.')
 for(const k of ['task','license']){
  const ids=db.events.map(e=>e[k]).filter(Boolean)
  if(ids.length!==new Set(ids).size)throw Error('Найдены разные записи для одной задачи или лицензии. Журнал оставлен без изменений.')
 }
 const pairs=new Set()
 for(const e of db.events){
  if(e.costOf!==undefined){
   const host=db.events.find(x=>x.id===e.costOf)
   if(!host||host.date!==e.date||host.aspects[0]==='money'||host.costOf||e.type!=='expense'||pairs.has(e.costOf))throw Error('Проверить связь расхода с записью. Журнал не изменён.')
   pairs.add(e.costOf)
  }
  if(e.storyEnd!==undefined&&(!okDate(e.storyEnd)||!e.baseline||e.progress!==100||e.storyEnd<e.date))bad()
  if(e.memories!==undefined&&(e.kind!=='project'||!Array.isArray(e.memories)||e.memories.some(m=>!m||!text(m.id,80)||!okDate(m.date)||!text(m.title,90)||!text(m.note)||m.image&&(!text(m.image,800000)||!/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(m.image)))))bad()
  if(e.language&&(!okDate(e.stockDate)||!index(e.stock,99999999)||!index(e.mastered,99999999)))bad()
  for(const k of ['fresh','reviews','drills','learned'])if(e[k]!=null&&!index(e[k],999999))bad()
  if(!index(e.weight,4)||!index(e.load,5)||e.type&&!Object.hasOwn(types[e.aspects?.[0]]||{},e.type)&&e.type!=='morning')bad()
  if(e.posts!=null&&(e.type!=='post'||!Number.isInteger(e.posts)||e.posts<1||e.posts>999999))bad()
  if(!valid(e)||e.task&&!token(e.task)||e.license&&!token(e.license))bad()
  for(const k of ['minutes','load','distance','seconds','amount','count','extra','weight','words','correct','volume','best','followers','views','errors','setsCount'])if(e[k]!=null&&(!number(e[k])||e[k]<0))bad()
  for(const k of ['skill','type','category','sets','time','metric','project','mode','exercise','quality','source','targetName'])if(e[k]!=null&&!text(e[k]))bad()
 }
 checkBaselines(db.events)
 for(const x of [...db.tasks,...db.habits]){
  if(!text(x.title,90)||!Object.hasOwn(A,x.a)||![0,1,2].includes(x.tier)||x.due&&!okDate(x.due)||x.habit&&!token(x.habit)||x.progress!=null&&(!number(x.progress)||x.progress<0||x.progress>100))bad()
  if(!index(x.weight,4)||x.state&&!['missed','moved','protected','excused','cancelled'].includes(x.state)||x.state==='moved'&&!okDate(x.to)||x.history&&!Array.isArray(x.history)||x.end&&!okDate(x.end))bad()
  if(x.atTime!=null&&(typeof x.atTime!=='string'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(x.atTime)))bad()
  if(x.staged!=null&&typeof x.staged!=='boolean')bad()
  if(x.countGoal!=null&&(!Number.isInteger(x.countGoal)||x.countGoal<1||x.countGoal>999999||!text(x.countUnit,24)||!x.countUnit.trim()||x.wordGoal||x.staged||x.progress||x.type==='post'))bad()
  if(x.wordGoal!=null&&(!Number.isInteger(x.wordGoal)||x.wordGoal<1||x.wordGoal>999999)||x.parent!=null&&!text(x.parent,240))bad()
  if(x.week&&(!Array.isArray(x.week)||x.week.some(n=>!Number.isInteger(n)||n<0||n>6)))bad()
 }
 for(const h of db.habits){
  if(!h.week?.length)bad()
  if(h.template==='cycle'&&(h.a!=='sport'||!['run','strength'].includes(h.type)||new Set(h.week).size!==7))bad()
 }
 if(db.habits.filter(h=>h.template==='cycle'&&!h.end).length>1)throw Error('В расписании два активных цикла. Нужно проверить копию.')
 for(const t of db.tasks){
  if(t.cycle&&(t.a!=='sport'||!['run','strength'].includes(t.type)))bad()
  if(t.recovery&&(!t.cycle||t.state!=='excused'))bad()
 }
 for(const d of db.days){
  if(!index(d.mood,moods.length-1)||!index(d.context,6)||!index(d.tension,5)||!index(d.health,3)||!index(d.severity,3)||!index(d.nap,720)||!index(d.sweet,5))bad()
  for(const t of [d.bed,d.wake])if(t&&(!text(t,5)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(t)))bad()
 }
 for(const d of db.days)if(!['open','closed','recovered'].includes(d.status)||d.quest&&!token(d.quest)||d.charge&&!token(d.charge)||d.note&&!text(d.note,3000)||d.paused&&(!Array.isArray(d.paused)||d.paused.some(a=>!Object.hasOwn(A,a))))bad()
 for(const o of db.orders)if(!token(o.item)||!Object.hasOwn(trade,o.item)||o.unit!==trade[o.item].unit||!number(o.cost)||o.cost<0)bad()
 for(const n of db.notes)if(!text(n.title)||!text(n.text??'',3000))bad()
 for(const i of db.intervals)if(!index(i.context,6)||!okDate(i.end)||i.end<i.date||!text(i.title,90)||i.paused&&(!Array.isArray(i.paused)||i.paused.some(a=>!Object.hasOwn(A,a))))bad()
 if(db.signatures!==undefined){
  if(!db.signatures||typeof db.signatures!=='object'||Array.isArray(db.signatures))bad()
  const count=x=>Number.isSafeInteger(x)&&x>=0
  for(const [month,s] of Object.entries(db.signatures)){
   if(!okDate(month+'-01')||!s||s.v!==1||!count(s.level)||!s.level||!count(s.count)||
    !Array.isArray(s.names)||s.names.length>3||!s.names.every(n=>text(n,180))||
    !Array.isArray(s.rays)||s.rays.length!==aspects.length||s.rays.some(r=>!Array.isArray(r)||r.length!==4||
     !r.slice(0,3).every(count)||(r[0]?(!okDate(r[3])||r[3].slice(0,7)>month):r[3]!==null)))bad()
  }
 }
 for(const r of db.reports){
  if(r.openedOn!==undefined&&!okDate(r.openedOn))bad()
  const s=r.summary
  if(!okDate(r.end)||r.date>r.end||!['week','month','quarter','year'].includes(r.period)||r.id!==r.period+'_'+r.date||!s||!Array.isArray(s.counts)||s.counts.length!==aspects.length||!s.counts.every(number))bad()
  if(!Array.isArray(s.moments)||s.moments.some(m=>!m||!okDate(m.date)||!text(m.title,90))||!s.money||!s.scores||!s.reward||!number(s.reward.q)||!number(s.reward.s)||!index(s.score,100))bad()
  for(const k of ['observed','days','closed','graded','xp','study','distance','words','done','tasks','training','records','projects'])if(!number(s[k]))bad()
  if(!index(s.hp,100)||!index(s.sleep,1440)||!Object.values(s.money).every(number)||!Object.values(s.scores).every(number))bad()
 }
 return db
}

export function decode(data){
 if(data?.app==='aeon-nexus')return verify(empty(unpack(data)))
 const db=verify(data)
 // Older Yandex imports marked every song as a favorite automatically.
 for(const t of db.songs||[])if(t.origin.startsWith('Яндекс Музыка · ')&&t.manualStars!==true){
  t.favorite=false
  t.manualStars=true
 }
 return db
}
export function read(storage=localStorage){
 const raw=storage.getItem(dbKey)
 if(raw!=null)return decode(JSON.parse(raw))
 const old=storage.getItem(oldKey)
 return old==null?empty():decode(JSON.parse(old))
}
// Copy-on-write keeps the last good in-memory state if validation, storage or a concurrent edit fails.
export function write(before,change,storage=localStorage){
 const next=structuredClone(before)
 change(next)
 trackRanks(before,next,today())
 if(!next.fullHall&&next.artists?.filter(a=>a.rank).length===12)next.fullHall=next.vinyl.filter(r=>next.artists.some(a=>a.rank&&a.id===r.id)).map(r=>r.first).sort().at(-1)
 next.revision=before.revision+1
 verify(next)
 if(read(storage).revision!==before.revision)throw Error('Журнал изменился в другой вкладке. Перед записью нужно обновить страницу.')
 try{storage.setItem(dbKey,JSON.stringify(next))}catch{throw Error('Сохранить не удалось. Возможно, хранилище недоступно или закончилось место.')}
 return next
}
export function combine(left,right){
 const db=structuredClone(left)
 if(right.workDesk&&left.workDesk&&JSON.stringify(left.workDesk)!==JSON.stringify(right.workDesk))throw Error('Разные настройки Работы. Для полного восстановления выбрать одну копию.')
 if(right.workDesk&&!left.workDesk)db.workDesk=structuredClone(right.workDesk)
 for(const t of tables){
  const seen=new Set(db[t].map(t==='days'?x=>x.date:key))
  for(const row of right[t])if(!seen.has(t==='days'?row.date:row.id))db[t].push(row)
 }
 if(!tables.some(k=>left[k].length))db.settings=right.settings
 for(const shelf of ['cinema','artists','recipes','songs','vinyl','pastimes','outings','listens'])if(right[shelf]){
  const records=new Map((db[shelf]||[]).map(x=>[x.id,x]))
  for(const x of right[shelf]){
   const old=records.get(x.id)
   if(!old)records.set(x.id,x)
   else if(JSON.stringify(old)!==JSON.stringify(x))throw Error('В копиях различаются данные '+(shelf==='recipes'?'кулинарной книги':'медиатеки')+' для «'+ (old.title||old.name)+'». Выбрать одну копию для восстановления.')
  }
  db[shelf]=[...records.values()]
 }
 if(!db.fullHall&&right.fullHall)db.fullHall=right.fullHall
 if(right.signatures)db.signatures={...right.signatures,...db.signatures}
 if(right.manuscripts)db.manuscripts={...right.manuscripts,...db.manuscripts}
 if(right.linkOps||db.linkOps){
  const own=new Map((db.linkOps||[]).map(o=>[o.id,o]))
  for(const o of right.linkOps||[]){
   const local=own.get(o.id)
   if(local&&!!local.undone!==!!o.undone)throw Error('В одной копии отменено начисление LINK. Нужно выбрать полное восстановление нужной копии.')
   if(!local){
    if(o.code&&!o.undone&&[...own.values()].some(p=>!p.undone&&p.code===o.code))throw Error('Эта работа уже учтена в другой копии LINK.')
    own.set(o.id,o)
   }
  }
  db.linkOps=[...own.values()]
 }
 if(right.timelineLink){
  if(!db.timelineLink)db.timelineLink=structuredClone(right.timelineLink)
  else{
   const a=db.timelineLink,b=right.timelineLink
   const pending=new Map([...a.pending,...b.pending].map(x=>[x.id,x]))
   const done=new Set()
   for(const l of [a,b]){
    const queue=new Set(l.pending.map(e=>e.id))
    for(const k of l.seen)if(!queue.has(k))done.add(k)
   }
   a.pending=[...pending.values()].filter(e=>!done.has(e.id))
   a.seen=[...new Set([...a.seen,...b.seen])]
   a.date=''
  }
 }
 if(right.since<db.since)db.since=right.since
 return verify(db)
}
export function download(db){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(db,null,2)],{type:'application/json'}))
 a.download='AEON-'+today()+'.json';document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}

export function shortcuts(settings){
 const items=settings.shortcuts
 return Array.isArray(items)&&items.length===4&&new Set(items).size===4&&items.every(k=>typeof k==='string'&&Object.hasOwn(A,k))?[...items]:['sport','learn','money','art']
}
export function applySetup(db,settings,period){
 if(period){
  if(!okDate(period.date)||!okDate(period.end)||period.end<period.date)throw Error('Некорректная дата окончания.')
  if(db.intervals.some(i=>i.end>=period.date&&i.date<=period.end))throw Error('Уже есть интервал на эти даты. Нужно выбрать более раннее окончание.')
  db.intervals.push(period)
 }
 Object.assign(db.settings,settings,{shortcuts:shortcuts(settings),setupDone:true})
}

// A structure package only adds empty containers and missing links.
// Never import activity, completion, points, money or schedule changes through it.
export function arrange(original,pack){
 const db=structuredClone(original)
 if(pack.app!=='aeon-structure'||pack.version!==1||!Array.isArray(pack.nodes)||pack.nodes.length>200||!Array.isArray(pack.links)||!pack.links.every(l=>['tasks','events','habits'].includes(l.table)))throw Error('Некорректный файл структуры.')
 if(!pack.anchor||!db.events.some(e=>e.id===pack.anchor))throw Error('Эта структура подготовлена для другого журнала.')
 const added=[],targets=new Map()
 for(const n of pack.nodes){
  if(!['topic','project'].includes(n.kind)||!n.id||targets.has(n.id))throw Error('Ошибка направления.')
  const node={id:n.id,structure:true,title:n.title,aspects:n.aspects,date:n.date,kind:n.kind,weight:0,source:'aeon'}
  if(n.kind==='project')Object.assign(node,{progress:0,baseline:true,ongoing:true})
  if(n.language)Object.assign(node,{language:true,stock:n.stock,stockDate:n.stockDate,mastered:n.mastered||0})
  if(n.parent){
   if(!targets.has(n.parent))throw Error('Не найдено родительское направление.')
   node.parent=targets.get(n.parent)
   if(n.kind==='topic')node.scoped=true
  }
  if(!valid(node))throw Error('Некорректная запись.')
  const exists=db.events.find(e=>e.kind===n.kind&&(!n.parent||node.parent===e.parent)&&e.aspects[0]===n.aspects[0]&&e.title.trim().toLowerCase()===n.title.trim().toLowerCase())
  if(!exists){db.events.push(node);added.push(node.title)}
  else if(node.language&&!exists.language)Object.assign(exists,{language:true,stock:node.stock,stockDate:node.stockDate,mastered:0})
  targets.set(n.id,nodeKey(exists||node))
 }
 let linked=0
 for(const l of pack.links){
  const x=db[l.table].find(o=>o.id===l.id),parent=targets.get(l.parent)||db.events.find(o=>o.id===l.parent&&['topic','project'].includes(o.kind))&&nodeKey(db.events.find(o=>o.id===l.parent))
  if(!x||!parent||x.parent||x.title!==l.title||nodeKey(x)===parent)continue
  x.parent=parent;linked++
 }
 for(const t of db.tasks){
  const rule=db.habits.find(h=>h.id===t.habit&&h.a===t.a&&h.title===t.title)
  if(!t.parent&&rule?.parent){t.parent=rule.parent;linked++}
  for(const e of db.events.filter(x=>x.task===t.id&&!x.parent&&x.kind==='activity')){
   if(t.parent){e.parent=t.parent;linked++}
  }
 }
 checkTree(db.events)
 return {db:verify(db),added,linked}
}
export function checkTree(events){
 const edges=new Map(events.filter(e=>['topic','project'].includes(e.kind)).map(e=>[nodeKey(e),e.parent]))
 for(const k of edges.keys()){
  const seen=new Set()
  for(let id=k;id;id=edges.get(id)){
   if(seen.has(id))throw Error('Нельзя вложить направление в само себя. Нужно проверить связи.')
   seen.add(id)
  }
 }
}
