// The journal is the source of truth. Stars and links are read-only projections.
export const aspects = [
 ['work','Работа','#39baf2','Проекты и рабочие процессы'],
 ['sport','Атлетика','#ff334e','Тренировки и личные рекорды'],
 ['learn','Познание','#43ebb1','Языки, навыки и исследования'],
 ['art','Творчество','#ffb03e','Произведения и творческие проекты'],
 ['money','Финансы','#a673ff','Накопления и финансовые цели'],
 ['media','Присутствие','#ff68b8','Публикации и развитие аудитории'],
 ['home','Пространство','#d6e3fc','Дом и обустройство'],
 ['rest','Отдых','#4b6aff','Поездки и впечатления']
].map(([id,name,color,desc])=>({id,name,color,desc}))
export const A=Object.fromEntries(aspects.map(a=>[a.id,a]))
export const kinds={project:'Проект',record:'Рекорд',achievement:'Достижение',topic:'Направление',month:'Звезда месяца',activity:'Обычное дело'}
export const plural=(n,one,two,five)=>n%100>10&&n%100<20?five:n%10===1?one:n%10>=2&&n%10<=4?two:five
export const stars=n=>n+' '+plural(n,'звезда','звезды','звёзд')
export const months=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь']
export const monthName=date=>months[Number(date.slice(5,7))-1]+' '+date.slice(0,4)
export function valid(e){
 const str=(s,max)=>typeof s==='string'&&s.trim().length>0&&s.length<=max
 return !!e && str(e.id,80)&&/^[\w-]+$/.test(e.id)&&str(e.title,90)&&
  typeof e.kind==='string'&&Object.hasOwn(kinds,e.kind)&&e.kind!=='month'&&Array.isArray(e.aspects)&&
  e.aspects.length>0&&e.aspects.length<=2&&new Set(e.aspects).size===e.aspects.length&&
  e.aspects.every(k=>typeof k==='string'&&Object.hasOwn(A,k))&&typeof e.date==='string'&&/^\d{4}-\d\d-\d\d$/.test(e.date)&&
  Number.isFinite(Date.parse(e.date))&&new Date(e.date).toISOString().slice(0,10)===e.date&&
  (e.note===undefined||typeof e.note==='string'&&e.note.length<=1000)&&
  (e.baseline===undefined||e.baseline===true&&e.kind==='project'&&!e.task&&!e.type&&!e.license)&&
  (e.kind!=='project'||(Number.isInteger(e.progress)&&e.progress>=0&&e.progress<=100))&&
  (e.kind!=='record'||str(e.result,64))&&(!e.parent||str(e.parent,240))
}
export function unpack(data){
 if(data?.app!=='aeon-nexus'||data.version!==1||!Array.isArray(data.events)||!data.events.every(valid)||
 new Set(data.events.map(e=>e.id)).size!==data.events.length)throw Error('Нужна резервная копия NEXUS версии 1 без ошибок в записях.')
 return data.events
}
export const pack=events=>JSON.stringify({app:'aeon-nexus',version:1,events},null,2)
export const key=e=>e.kind==='topic'&&e.scoped?'topic:id:'+e.id:['record','project','topic'].includes(e.kind)?e.kind+':'+[...e.aspects].sort().join('+')+':'+e.title.trim().toLowerCase().replace(/\s+/g,' '):'event:'+e.id
export const monthKey=(a,d)=>a+':'+d.slice(0,7)
// An opening balance is part of the project history, even on a day without any work.
export function checkBaselines(events){
 const starts=new Map()
 for(const e of events)if(e.baseline){
  const k=key(e)
  if(starts.has(k))throw Error('Для этого проекта уже указано начальное состояние. Нужно открыть его для исправления.')
  starts.set(k,e.date)
 }
 for(const e of events)if(e.kind==='project'&&!e.baseline&&starts.get(key(e))>e.date)
  throw Error('Начальное состояние должно предшествовать результатам проекта. Нужно проверить дату.')
}
export function derive(events,year='',until='',now=new Date()){
 const today=new Date(+now-now.getTimezoneOffset()*60000).toISOString().slice(0,10)
 const end=until||year&&year+'-12'
 const clock=end&&end<today.slice(0,7)?Date.UTC(+end.slice(0,4),+end.slice(5,7),0):Date.parse(today)
 const nodes=new Map(), links=new Map(), groups=new Map(), pairs=[]
 const put=(id,kind,aspects,title,e)=>{
  if(!nodes.has(id))nodes.set(id,{id,kind,aspects,title,history:[],near:new Set()})
  const n=nodes.get(id)
  n.history.push(e)
  n.date=e.date
  if(kind==='project')n.progress=e.progress
  if(kind==='record')n.result=e.result
  return n
 }
 function link(l,r,t){
  if(!nodes.has(l)||!nodes.has(r)||l===r||nodes.get(l).near.has(r))return
  let a=nodes.get(l),b=nodes.get(r)
  a.near.add(r);b.near.add(l);links.set(links.size,{a,b,t})
 }
 const sorted=events.filter(e=>(!year||e.date.startsWith(year))&&(!until||e.date.slice(0,7)<=until)).sort((a,b)=>a.date.localeCompare(b.date)||Number(!!b.baseline)-Number(!!a.baseline))
 const sources=new Map(sorted.map(e=>[e.id,e]))
 for(const e of sorted){
  const host=sources.get(e.costOf)
  if(host)pairs.push([monthKey('money',e.date),monthKey(host.aspects[0],host.date),'month'])
  const id=key(e)
  if(e.kind!=='activity'){
   put(id,e.kind,e.aspects,e.title,e)

  }
  if(e.baseline||e.kind==='topic'&&e.structure)continue
  for(const a of e.aspects){
   const mid=monthKey(a,e.date)
   put(mid,'month',[a],monthName(e.date),e)
   pairs.push([mid,id,'month'])
   if(e.parent&&e.kind==='activity')pairs.push([mid,e.parent,'month'])
  }
 }
 // Resolve the current hierarchy once, separately from month and time links.
 for(const n of nodes.values()){
  n.parent=n.kind==='month'?null:n.history.at(-1).parent
  n.mass=n.kind==='project'?1.5+5*n.history.reduce((peak,e)=>Math.max(peak,e.progress),0)/100:n.kind==='topic'?.35:0
  n.results=0;n.branches=0;n.glory=n.kind==='project'&&n.progress===100?1:0;n.last=''
  if(n.parent)pairs.push([n.parent,n.id,'topic'])
  const refs=n.history.at(-1).alsoUnder
  n.otherParents=Array.isArray(refs)?refs.filter(k=>nodes.has(k)&&k!==n.id&&k!==n.parent):[]
  for(const k of n.otherParents)pairs.push([k,n.id,'topic'])
 }
 function roll(id,fn){
  const seen=new Set()
  const todo=[id]
  while(todo.length){
   const n=nodes.get(todo.pop())
   if(!n||seen.has(n.id))continue
   seen.add(n.id);fn(n)
   todo.push(n.parent,...n.otherParents)
  }
 }
 // Propagate only each object's own contribution. An indirect link never pays twice.
 for(const n of nodes.values())n.own=n.mass
 for(const n of nodes.values())if(n.parent||n.otherParents.length){
  roll(n.id,p=>{if(p!==n){p.mass+=n.own;p.branches++}})
 }
 for(const e of sorted){
  if(e.baseline||e.kind==='topic')continue
  const mark=e.kind==='achievement'||e.kind==='record'||e.kind==='project'&&e.progress===100
  const value=[.35,.7,1,1.6,2.4][e.weight??2]||1
  roll(e.kind==='activity'?e.parent:key(e),n=>{
   n.results++;n.mass+=value*(mark?2:1)
   if(e.date>n.last)n.last=e.date
   if(mark)n.glory=Math.max(n.glory,value)
  })
 }
 for(const n of nodes.values()){
  const days=n.last?Math.max(0,(clock-Date.parse(n.last))/86400000):Infinity
  n.light=.63+.37*Math.exp(-days/21)
  n.scale=n.kind==='month'?.42:.58+1.85*(1-Math.pow(1+n.mass/8,-.52))
 }
 for(const n of nodes.values()){
  if(n.kind==='topic'||n.kind==='project')n.scale+=Math.min(.27,n.branches*.055)
 }
 for(const n of nodes.values()){
  for(const a of n.aspects){
   if(!groups.has(a))groups.set(a,[])
   groups.get(a).push(n)
  }
 }
 for(const group of groups.values())group.sort((a,b)=>a.kind==='month'||b.kind==='month'?Number(a.kind==='month')-Number(b.kind==='month'):b.scale-a.scale||b.mass-a.mass||a.id.localeCompare(b.id))
 for(const p of pairs)link(...p)
 for(const group of groups.values()){
  let prev
  for(const node of group.filter(n=>n.kind==='month')){
   if(prev&&prev.date.slice(0,4)===node.date.slice(0,4))link(prev.id,node.id,'time')
   prev=node
  }
 }
 return {nodes,groups,links:[...links.values()],events:sorted}
}
