const key=name=>name.trim().toLowerCase().replace(/\s+/g,' ')
const days=(a,b)=>Math.max(0,Math.floor((Date.parse(b)-Date.parse(a))/86400000))
export const editions=[[0,'Первое издание'],[3,'Серебряная гравировка'],[6,'Голографическая этикетка'],[12,'Золотой кант'],[24,'Объёмный рельеф'],[36,'Перламутр'],[60,'Юбилейное издание'],[120,'Легендарное издание']]
export function anniversary(start,m){
 const d=new Date(start),day=d.getUTCDate()
 d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+m)
 const end=new Date(d);end.setUTCMonth(end.getUTCMonth()+1,0)
 d.setUTCDate(Math.min(day,end.getUTCDate()))
 return d.toISOString().slice(0,10)
}
export function vinyl(db,date){
 const records=structuredClone(db.vinyl||[])
 for(const a of db.artists||[])if(a.rank&&!records.some(r=>r.id===a.id)){
  const start=[db.since,'2026-12-30'].sort().pop()
  records.push({id:a.id,name:a.name,first:start,since:start,days:0})
 }
 return records.map(r=>{
  const n=r.days+(r.since?days(r.since,date):0)
  return {...r,n,stage:editions.findLastIndex(([m])=>n>=days(r.first,anniversary(r.first,m))),rank:db.artists?.find(a=>a.id===r.id)?.rank||0}
 }).sort((a,b)=>(a.rank||99)-(b.rank||99))
}
export function trackRanks(before,v,date){
 const old=(before.artists||[]).filter(a=>a.rank),now=(v.artists||[]).filter(a=>a.rank)
 if(!old.length&&!now.length&&!v.vinyl)return
 if(old.length===12&&!v.fullHall)v.fullHall=[before.since,'2026-12-30'].sort().pop()
 const shelf=vinyl(before,date).map(({n,rank,stage,...r})=>r)
 for(const r of shelf){
  const a=v.artists?.find(a=>a.id===r.id)
  if(a)r.name=a.name
  if(r.since&&!a?.rank){r.days+=days(r.since,date);r.since=null}
 }
 for(const a of now){
  let r=shelf.find(r=>r.id===a.id)||shelf.find(r=>!r.since&&key(r.name)===key(a.name))
  if(!r)shelf.push({id:a.id,name:a.name,first:date,since:date,days:0})
  else{r.id=a.id;r.name=a.name;r.since||=date}
 }
 v.vinyl=shelf
}
export function milestones(db,now){
 const list=db.events.filter(e=>e.aspects[0]==='rest'&&e.kind==='activity'&&e.date>=db.since&&e.date<=now)
 const seen=(db.cinema||[]).flatMap(x=>x.history).filter(d=>d>=db.since&&d<=now)
 const ranked=vinyl(db,now)
 const out=[]
 function add(name,info,dates,n=1,secret=false){
  const d=dates.filter(d=>d>=db.since&&d<=now).sort()[n-1]
  out.push({name,info,date:d,secret})
 }
 add('Первый билет','Посетить культурное событие',list.filter(e=>e.type==='show').map(e=>e.date))
 add('За горизонт','Отметить поездки в три разных дня',[...new Set(list.filter(e=>e.type==='trip').map(e=>e.date))],3)
 add('Синематека','Пять просмотров с датой',seen,5)
 add('Переплёт','Закончить книгу и отметить впечатление',list.filter(e=>e.restKind==='book'&&e.finished).map(e=>e.date))
 add('На повторе','Пересмотреть отдельную серию',(db.cinema||[]).flatMap(x=>(x.replays||[]).map(r=>r.date)),1,true)
 add('Тихий час','Три дня с дневным сном',db.days.filter(d=>d.nap).map(d=>d.date),3,true)
 add('Двенадцать орбит','Собрать полный Пантеон',db.fullHall?[db.fullHall]:ranked.filter(r=>r.rank).map(r=>r.first),db.fullHall?1:12,true)
 add('Знакомые берега','Вернуться к тому же месту в другую поездку',list.filter(e=>e.type==='trip'&&list.some(t=>t.type==='trip'&&key(e.title)===key(t.title)&&e.date>t.date)).map(e=>e.date),1,true)
 return out
}
export function checkRest(v,bad,date,text,token){
 const rows=(k,check)=>{const a=v[k]??[];if(!Array.isArray(a)||new Set(a.map(x=>x?.id)).size!==a.length||a.some(x=>!x||!token(x.id)||!check(x)))bad()}
 rows('vinyl',x=>text(x.name,96)&&date(x.first)&&(!x.since||date(x.since))&&Number.isSafeInteger(x.days)&&x.days>=0)
 rows('outings',x=>text(x.title,90)&&date(x.date)&&text(x.note)&&text(x.time,5)&&text(x.place,180)&&['show','trip'].includes(x.type))
 rows('pastimes',x=>['game','book'].includes(x.kind)&&text(x.title,90)&&text(x.note)&&text(x.genre,120)&&text(x.progress,80)&&text(x.description)&&['want','active','paused','done'].includes(x.status)&&(!x.cover||text(x.cover,300000)&&/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(x.cover))&&Number.isInteger(x.rating)&&x.rating>=0&&x.rating<=10)
 rows('listens',x=>text(x.title,250)&&text(x.track,20)&&/^\d+$/.test(x.track)&&date(x.date))
 if(v.fullHall&&!date(v.fullHall))bad()
 for(const x of v.cinema||[]){
  if(x.seasons&&(!Array.isArray(x.seasons)||x.seasons.some(n=>!Number.isInteger(n)||n<0)))bad()
  if(x.replays&&(!Array.isArray(x.replays)||x.replays.some(r=>!date(r.date)||!Number.isInteger(r.s)||!Number.isInteger(r.e))))bad()
 }
}
export function countEpisodes(counts,s,e){
 if(!Number.isInteger(s)||!Number.isInteger(e)||s<1||e<1||s>counts.length||e>counts[s-1])throw Error('Проверь сезон и номер последней просмотренной серии.')
 return counts.slice(0,s-1).reduce((a,b)=>a+b,0)+e
}
export function suggestions(list){
 const rated=list.filter(x=>x.rating>0||x.favorite)
 if(rated.length<3)return []
 const genres=x=>x.genres.split(', ').filter(Boolean)
 const weights=new Map()
 for(const x of rated)for(const g of genres(x))weights.set(g,(weights.get(g)||0)+(x.favorite?4:0)+(x.rating?x.rating-6:0))
 return list.filter(x=>x.status==='want'&&!rated.includes(x)).map(x=>({x,n:genres(x).reduce((n,g)=>n+(weights.get(g)||0),0)})).filter(t=>t.n>0).sort((a,b)=>b.n-a.n).slice(0,3)
}
