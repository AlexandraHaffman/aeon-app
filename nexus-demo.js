import {Space} from './cosmos.js'
import {monthName,A,aspects,kinds,derive,key,stars,plural} from './core.js'
import {icon,esc,$} from './ui.js'
import {sliders,tune} from './optics.js'
import {read,today} from './archive.js'
import {projected} from './engine.js'

document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
const names=[
 ['Работа','Планирование','Отчётность','Новая должность','Обучение команды'],
 ['Атлетика','Бег','Силовая подготовка','Полумарафон','Подтягивания'],
 ['Познание','Испанский язык','Чтение','Курс истории','Языковой клуб'],
 ['Творчество','Роман','Атлас мира','Сборник рассказов','Иллюстрации'],
 ['Финансы','Накопления','Резерв','Бюджет поездки','Годовой план'],
 ['Присутствие','Публикации','Фотопроект','Серия статей','Дневник'],
 ['Пространство','Домашняя библиотека','Мастерская','Кабинет','Сад'],
 ['Отдых','Путешествия','Концерты','Киноколлекция','Отпуск']
]
const dialog=$('panel'),content=$('content')
const space=new Space($('space'),$('labels'),{select:inspect,aspect:visit,empty:reset})
const start=today(),dateAt=m=>new Date(Date.UTC(+start.slice(0,4),+start.slice(5,7)-1+m,1)).toISOString().slice(0,10)
let graph,base,events,original=[],personal=false,timer,flight,frame
function build(){
 events=original.slice()
 const counts=aspects.map(a=>original.filter(e=>e.aspects.includes(a.id)).length)
 const peak=Math.max(1,...counts)
 const add=(m,kind,title,ids,parent)=>{
  const e={id:'simulation-'+events.length,date:dateAt(m),kind,title,aspects:ids,parent,sim:true}
  if(kind==='project')e.progress=100
  events.push(e)
  return key(e)
 }
 const roots=aspects.map((a,i)=>{
  const old=original.find(e=>e.kind==='topic'&&e.aspects[0]===a.id)
  return old?key(old):add(personal?1:0,'topic',names[i][0]+' · Планы',[a.id])
 })
 const bridges=[[2,3],[1,7],[0,2],[3,5],[4,7],[6,3],[5,1],[4,6]]
 for(let m=personal?1:0;m<=60;m++){
  aspects.forEach(({id},i)=>{
   const rate=personal?.32+.66*counts[i]/peak:[.75,.9,.82,1,.43,.65,.47,.54][i]
   if(m&&((m*37+i*13)%101)/101>rate)return
   const title=names[i][1+Math.floor(m/16)]
   add(m,'activity',title,[id],roots[i])
   if(!m||(m+i)%3===0)add(m,'achievement',title+' · Этап '+(1+Math.floor(m/3)),[id],roots[i])
   if(m&&(m+i)%7===0)add(m,'project',title+' · '+dateAt(m).slice(0,4),[id],roots[i])
  })
  if(m&&m%3===0){
   const [a,b]=bridges[(m/3-1)%8]
   add(m,'achievement',names[a][1]+' × '+names[b][1],[aspects[a].id,aspects[b].id],roots[a])
   events.at(-1).alsoUnder=[roots[b]]
  }
 }
 base=derive(events,'','',new Date(dateAt(60)+'T12:00:00'))
}
function render(){
 const m=+$('age').value
 const list=events.filter(e=>!e.sim||e.date<=dateAt(m))
 graph=derive(list,'','',new Date((m?dateAt(m):start)+'T12:00:00'))
 space.set(graph,base)
 $('elapsed').textContent=m?monthName(dateAt(m)):'Сегодня'
 $('status').textContent=(personal?'Моя карта':'Демо')+' · '+(m===60?'5 лет':m+' мес.')
 $('age').setAttribute('aria-valuetext',$('status').textContent)
 $('count').textContent=stars(graph.nodes.size)+' · '+graph.links.length+' '+plural(graph.links.length,'связь','связи','связей')
}
function stop(){
 $('hint').hidden=true
 clearInterval(timer);timer=0;clearInterval(flight);flight=0
 $('play').innerHTML='<svg width="20" height="20" viewBox="0 0 20 20"><path d="M5 3L17 10 5 17Z" fill="currentColor"/></svg>'
 $('play').setAttribute('aria-label','Показать рост')
 $('fly').textContent='Полёт';$('fly').setAttribute('aria-pressed','false')
}
function reset(){stop();space.home()}
function visit(id){stop();dialog.close();space.see(id)}
function panel(title,html,detail=false){
 stop();dialog.classList.toggle('detail',detail)
 $('panelTitle').textContent=title;content.innerHTML=html;content.scrollTop=0
 if(!dialog.open)dialog.showModal()
}
function inspect(id){
 const n=graph.nodes.get(id)
 space.focus(id)
 panel(kinds[n.kind],'<h3 class="starTitle">'+esc(n.title)+'</h3><p>'+n.aspects.map(a=>A[a].name).join(' · ')+'</p><p class="small">'+(n.history.some(e=>e.sim)?'Вымышленное событие':'Из вашей карты')+' · '+n.date+'</p>'+
 [...n.near].slice(0,8).map((k,i)=>'<button class="row" data-link="'+i+'">'+esc(graph.nodes.get(k).title)+' ›</button>').join(''),true)
 content.querySelectorAll('[data-link]').forEach(el=>el.onclick=()=>inspect([...n.near][el.dataset.link]))
}
dialog.onclose=()=>{if(space.active)space.home();space.wake()}
$('close').onclick=()=>dialog.close()
$('brand').onclick=()=>location.href='./nexus.html'
$('reset').onclick=reset
$('age').oninput=()=>{stop();if(space.group||space.active)space.home();cancelAnimationFrame(frame);frame=requestAnimationFrame(render)}
$('play').onclick=()=>{
 if(timer)return stop()
 reset()
 if(+$('age').value===60){$('age').value=0;render()}
 $('play').innerHTML='<svg width="20" height="20" viewBox="0 0 20 20"><path d="M7 3V17M13 3V17" stroke="currentColor" stroke-width="3"/></svg>'
 $('play').setAttribute('aria-label','Приостановить рост')
 timer=setInterval(()=>{
  if(document.hidden)return
  $('age').stepUp();render()
  if(+$('age').value===60)stop()
 },440)
}
$('lines').onclick=()=>{$('lines').setAttribute('aria-pressed',space.opts.lines=!space.opts.lines);space.wake()}
$('aspects').onclick=()=>{
 panel('Аспекты',[...graph.groups].map(([a,items])=>'<button class="row" data-group="'+a+'" style="color:'+A[a].color+'">'+A[a].name+'<span>'+stars(items.length)+' ›</span></button>').join(''))
 content.querySelectorAll('[data-group]').forEach(el=>el.onclick=()=>visit(el.dataset.group))
}
$('fly').onclick=()=>{
 if(flight)return reset()
 stop()
 const groups=[...graph.groups.keys()]
 let index=0
 const next=()=>{
  if(document.hidden)return
  if(index===groups.length)return reset()
  const a=groups[index++]
  $('hint').hidden=false;$('hint').textContent=A[a].name+' · '+stars(graph.groups.get(a).length)
  space.see(a);space.target.yaw=.38*Math.sin(index*2);space.target.pitch=.28*Math.cos(index)
  $('fly').textContent='Стоп';$('fly').setAttribute('aria-pressed','true')
 }
 flight=setInterval(next,3300);next()
}
$('space').addEventListener('pointerdown',()=>{if(flight){stop();space.target={...space.cam}}})
$('source').onclick=()=>{
 if(personal){original=[];personal=false;$('source').textContent='Моя карта';reset();build();render();return}
 panel('Моя карта','<p>Возьмём звёзды с этого устройства и смоделируем следующие пять лет. В активных Аспектах появится больше событий. Это пример одного возможного пути.</p><p class="small">Демка ничего не записывает в Хронику. На отметке «Сегодня» видны только ваши данные.</p><button class="primary" id="load">Использовать мои записи</button>')
 $('load').onclick=()=>{
  try{original=projected(read().events.filter(e=>e.date<=start))}catch{content.textContent='Не удалось прочитать карту. Ваши записи не изменены.';return}
  if(!derive(original).nodes.size){content.textContent='Здесь пока нет записей. Откройте демо из настроек Нексуса в том браузере, где ведёте Эон.';return}
  personal=true;dialog.close();reset();$('source').textContent='К примеру';$('age').value=0;build();render()
 }
}
$('settings').onclick=()=>{
 panel('NEXUS 2.0','<p class="small">Пять лет вымышленной истории. Ползунок меняет месяц, «Полёт» приближает скопления по очереди.</p>'+sliders(space.opts)+
 ['Туманности','Подписи','Движение','Экономия заряда'].map((l,i)=>'<button class="row" data-toggle="'+['gas','labels','motion','economy'][i]+'">'+l+'<span></span></button>').join(''))
 tune(content,space)
 content.querySelectorAll('[data-toggle]').forEach(el=>{
  const k=el.dataset.toggle,refresh=()=>el.lastElementChild.textContent=space.opts[k]?'Вкл':'Выкл'
  el.onclick=()=>{space.opts[k]=!space.opts[k];refresh();if(k==='economy')space.resize();else space.wake()};refresh()
 })
}
$('space').onkeydown=e=>{
 if(e.key==='+'||e.key==='-')space.zoom(e.key==='+'?1.3:1/1.3)
 if(e.key.startsWith('Arrow'))space.rotate(({ArrowLeft:-20,ArrowRight:20})[e.key]||0,({ArrowUp:-20,ArrowDown:20})[e.key]||0)
}
document.addEventListener('pointerdown',()=>{$('hint').hidden=true},{once:true})
stop();build();render();$('hint').hidden=false
