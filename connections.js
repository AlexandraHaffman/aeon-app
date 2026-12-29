import {key} from './core.js'
import {id} from './archive.js'
import {expenseCats} from './rules.js'
// A draft without an id must never match an unlinked payment.
export const charge=(db,e)=>e?.id?db.events.find(x=>x.type==='expense'&&x.costOf===e.id):undefined
export const wordEntry=(a,type,kind,task)=>a==='art'&&kind==='activity'&&(type==='write'||!!task?.wordGoal)
export const freeCost=e=>e.type==='expense'&&!e.costOf&&!e.task&&!e.license&&e.amount>0&&e.aspects[0]==='money'
const norm=s=>s.toLowerCase().replaceAll('ё','е').replace(/[^а-яa-z0-9]+/g,' ').trim()
function service(s){
 const t=norm(s)
 if(/парикмахер|стрижк/.test(t))return 'парикмахер'
 if(/стоматолог|зубной врач/.test(t))return 'стоматолог'
 return t.replace(/^(поход к |прием у |визит к )/,'')
}
export function matches(e,c){
 const name=service(e.title)
 return name.length>=4&&[c.title,c.note||''].some(s=>service(s)===name)
}
export function remember(db,title){
 if(!service(title))return
 const byId=new Map(db.events.map(e=>[e.id,e]))
 return db.events.filter(c=>c.costOf&&service(byId.get(c.costOf)?.title||'')===service(title)).sort((a,b)=>b.date.localeCompare(a.date)||String(b.time).localeCompare(String(a.time)))[0]
}
export function setCost(db,v,f){
 if(!v?.id)throw Error('Для платежа нужна запись.')
 const old=charge(db,v)
 if(!old&&wordEntry(v.aspects[0],v.type,v.kind,v.task&&db.tasks.find(t=>t.id===v.task)))return
 if(!f.hasCost){
  if(old){
   if(f.dropCost)db.events.splice(db.events.indexOf(old),1)
   else delete old.costOf
  }
  return
 }
 if(v.baseline||v.kind==='topic'||v.aspects[0]==='money')throw Error('Расход можно добавить к результату или делу.')
 if(!old&&f.costId){
  const c=db.events.find(e=>e.id===f.costId)
  if(!c||!freeCost(c)||c.date!==v.date)throw Error('Нужно выбрать свободную операцию за этот день.')
  c.costOf=v.id
  return
 }
 const amount=Number(f.costValue)
 if(!(amount>0&&amount<=1e12)||!expenseCats.includes(f.costCategory))throw Error('Для расхода нужны положительная сумма и категория.')
 if(!old&&!f.extraCost&&db.events.some(c=>freeCost(c)&&c.date===v.date&&(matches(v,c)||c.amount===amount&&c.category===f.costCategory)))throw Error('Похожая трата уже есть. Нужно выбрать её в списке или подтвердить отдельный платёж.')
 const c=old||{id:id(),created:v.created,source:'aeon',kind:'activity',type:'expense',aspects:['money'],weight:0,costOf:v.id}
 Object.assign(c,{date:v.date,time:f.costTime||v.time,title:old&&!old.generatedCost?old.title:v.title,amount,category:f.costCategory,note:f.costNote||'',impulse:!!f.costImpulse})
 if(!old){c.generatedCost=true;db.events.push(c)}
}
// Suggestions are always reviewed. A shared date alone is never a match.
export function suggestions(db){
 const list=[],byProject=new Map(),unassigned=new Map()
 for(const e of db.events){
  if(e.kind==='project'){byProject.set(key(e),e);continue}
  if(e.kind!=='activity'||e.aspects[0]==='money'||e.source!=='aeon'||e.timelineIds||e.wRef)continue
  if(!wordEntry(e.aspects[0],e.type,e.kind,e.task&&db.tasks.find(t=>t.id===e.task))&&!charge(db,e)&&!db.tasks.some(t=>t.id===e.task&&t.countGoal)){
   const costs=db.events.filter(c=>freeCost(c)&&c.date===e.date&&matches(e,c))
   if(costs.length===1)list.push({event:e,cost:costs[0]})
  }
  if(!e.parent&&e.title.includes(' · ')){
   const name=e.title.split(' · ')[0].trim()
   if(name.length<5)continue
   const ref=e.aspects[0]+':'+norm(name)
   if(!unassigned.has(ref))unassigned.set(ref,{name,rows:[]})
   unassigned.get(ref).rows.push(e)
  }
 }
 const sorted=xs=>xs.sort((a,b)=>a.date.localeCompare(b.date))
 for(const {name,rows} of unassigned.values()){
  if(new Set(rows.map(e=>e.date)).size<2)continue
  const root=[...byProject.values()].find(x=>norm(x.title)===norm(name)&&x.aspects.includes(rows[0].aspects[0]))
  list.push({root,name,rows:sorted(rows),group:true})
 }
 for(const root of byProject.values()){
  if(!root.baseline||root.progress===100||!root.ongoing)continue
  const rows=sorted(db.events.filter(e=>e.kind==='activity'&&e.parent===key(root)))
  if(new Set(rows.map(e=>e.date)).size>=2&&/заверш|тираж|готов[оаы]?\b|допечат|сдан|финальн/i.test(rows.at(-1).title+' '+(rows.at(-1).note||'')))list.push({root,name:root.title,rows})
 }
 return list.filter(p=>!p.cost||list.filter(x=>x.cost===p.cost).length===1)
}
export function applyGroup(db,p,end,art=false){
 if(p.cost){setCost(db,p.event,{hasCost:true,costId:p.cost.id});return}
 let root=db.events.find(e=>e.id===p.root?.id)
 if(!root){
  root={id:p.rows[0].id.length<=73?'series_'+p.rows[0].id:id(),kind:'project',structure:true,baseline:true,weight:0,progress:0,ongoing:true,source:'aeon',title:p.name,date:p.rows[0].date,aspects:[...p.rows[0].aspects]}
  if(art&&root.aspects.length===1&&root.aspects[0]!=='art')root.aspects.push('art')
  db.events.push(root)
 }
 if(p.group)for(const row of p.rows){
  const e=db.events.find(x=>x.id===row.id)
  if(!e||e.parent)throw Error('Состав проекта изменился.')
  e.parent=key(root)
  const t=db.tasks.find(x=>x.id===e.task)
  if(t&&!t.parent)t.parent=e.parent
 }
 if(end&&root.baseline){
  if(end<p.rows.at(-1).date)throw Error('Некорректная дата завершения.')
  root.storyEnd=end;root.progress=100;delete root.ongoing
 }
}
