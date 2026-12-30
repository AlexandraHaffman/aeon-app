import {milestones} from './rest-core.js'
import {controls,sliders,tune} from './optics.js'
import {changes,calm} from './dawn.js'
import {parentField,bindParent} from './hints.js'
import {read,write,download,checkTree} from './archive.js'
import {projected} from './engine.js'
import {A,aspects,kinds,key,monthKey,monthName,stars,plural,valid,derive,pack,unpack} from './core.js'
import {Space} from './space.js'
import {openGuide} from './guide.js'
import {icon,esc,glyph,$,opts,dateLabel} from './ui.js'
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
const click=(id,fn)=>$(id).onclick=fn
const D=$('panel'),content=$('content')
const stateKey='aeon.nexus.prefs.1'
let db,personal=[],prefs={},loadFailed=false
try{db=read();personal=db.events}catch{loadFailed=true}
try{prefs=JSON.parse(localStorage.getItem(stateKey))||{}}catch{}
const localDate=()=>{let d=new Date();return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)}
let year='',until='',graph,card=null,filterA='',timer,toastId
const space=new Space($('space'),$('labels'),{select:openStar,aspect:goTo,empty:()=>{if(space.group)home()}})
for(const k in space.opts)if(typeof space.opts[k]==='boolean'&&typeof prefs[k]==='boolean')space.opts[k]=prefs[k]
for(const [k,,min,max] of controls)if(Number.isFinite(prefs[k]))space.opts[k]=Math.max(min,Math.min(max,prefs[k]))
function savePrefs(){try{localStorage.setItem(stateKey,JSON.stringify(space.opts))}catch{}}
function journal(){
 const prizes=db?milestones(db,localDate()).map((x,i)=>x.date?{id:'rest-prize-'+i,kind:'achievement',aspects:['rest'],date:x.date,title:x.name,note:x.info,autoRest:true,weight:0}:null).filter(Boolean):[]
 return projected(personal).concat(prizes)
}
function commit(data){
 if(loadFailed)throw Error('Не удалось прочитать прошлые данные. Запись заблокирована для их сохранности.')
 checkTree(data)
 db=write(db,d=>d.events=data)
 personal=db.events
}
function toast(msg){
 clearTimeout(toastId);$('toast').textContent=msg;$('toast').hidden=false
 toastId=setTimeout(()=>$('toast').hidden=true,3400)
}
function buttons(){
 $('lines').setAttribute('aria-pressed',space.opts.lines)
 $('sky').style.display=space.opts.gas?'':'none'
 $('add').hidden=!personal.length
 $('time').querySelector('span').textContent=until?'до '+until.slice(5)+'.'+until.slice(2,4):year||'Всё время'
 $('time').classList.toggle('current',!!(year||until))
 if(highlight){
  $('time').querySelector('span').textContent='Вся карта'
  $('time').classList.add('current')
  $('add').hidden=true
  $('brand').setAttribute('aria-label','Вернуться к итогам дня')
 }else $('brand').setAttribute('aria-label','Вернуться на Горизонт')
 const a=space.group
 $('heading').innerHTML=a?icon('back')+A[a].name:'Галактика'
 $('heading').title=a?'К галактике':'Показать Аспекты'
 const n=a?graph.groups.get(a).length:graph.nodes.size
 $('count').innerHTML=(a?'':graph.groups.size+' '+plural(graph.groups.size,'Аспект','Аспекта','Аспектов')+'<span>·</span>')+stars(n)
 if(highlight&&!a){
  $('heading').textContent=dateLabel(highlight)
  $('count').textContent='Изменения · '+stars(space.delta.stars.size)
  $('heading').title='Изменения в Нексусе'
 }
 $('tour').hidden=!graph.nodes.size||!!highlight
 $('empty').hidden=!!graph.nodes.size
 if(!graph.nodes.size){
  if(loadFailed){
   $('empty').innerHTML='<h2>Журнал недоступен</h2><p>Запись заблокирована для сохранности данных. Проверить доступ к хранилищу и открыть карту снова.</p>'
   return
  }
  const filtered=!!(year||until)
  $('empty').innerHTML=icon('star')+'<h2>'+(filtered?'За этот период звёзд нет':'Первая звезда')+'</h2><p>'+(filtered?'Можно выбрать другой период.':'Здесь появятся достижения и занятия, записанные на Горизонте.')+'</p><button id="start" class="primary">'+(filtered?'Показать всё':'Добавить запись')+'</button>'
  click('start',()=>{if(filtered){year='';until='';reload()}else form()})
 }
}
const dayParam=new URL(location.href).searchParams.get('day')
let highlight=db?.days.some(d=>d.date===dayParam&&['closed','recovered'].includes(d.status))?dayParam:''
function exitDay(){
 highlight=''
 history.replaceState(null,'','./nexus.html')
 reload()
}
function reload(){
 space.delta=null
 if(highlight){
  const delta=changes(journal(),highlight)
  if(delta.stars.size){
   const delay=Math.min(300,1900/delta.stars.size)
   const start=performance.now()+(space.opts.motion&&!calm()?120:-4000)
   space.delta={...delta,start,delay,end:start+delay*delta.stars.size+1000}
   graph=delta.graph
   space.resetCam();space.set(graph,graph);buttons()
   return
  }
  highlight=''
 }
 graph=derive(journal(),year,until)
 space.resetCam();space.set(graph,year||until?derive(journal()):graph);buttons()
}
function home(){space.home();buttons()}
function goTo(a){
 dismiss(false);immersive(false);space.see(a);buttons()
}
function dismiss(returnToMap=true){
 clearInterval(timer)
 if(D.open)D.close()
 if(card&&returnToMap){if(space.group)space.see(space.group);else space.home()}
 card=null
}
function show(title,html,{back=null,detail=false}={}){
 clearInterval(timer);$('toast').hidden=true
 $('panelTitle').textContent=title
 $('back').hidden=!back
 click('back',back)
 D.classList.toggle('detail',detail)
 content.innerHTML=html
 content.scrollTop=0
 if(!D.open)D.showModal()
 $('close').focus({preventScroll:true})
}
click('close',()=>dismiss())
D.oncancel=e=>{e.preventDefault();dismiss()}
D.addEventListener('click',e=>{
 if(e.target===D){let b=D.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dismiss()}
})
function immersive(on){
 document.body.classList.toggle('immersive',on)
 $('restore').hidden=!on
}
D.addEventListener('close',()=>space.wake())
let tour
function endTour(){
 clearInterval(tour);tour=null
 $('tour').setAttribute('aria-pressed','false')
 $('tour').setAttribute('aria-label','Полёт по Аспектам')
}
document.addEventListener('pointerdown',e=>{if(tour&&!e.target.closest('#tour')){endTour();space.target={...space.cam}}},true)
click('tour',()=>{
 if(tour){endTour();home();return}
 const ids=[...graph.groups.keys()]
 if(!ids.length)return
 $('tour').setAttribute('aria-pressed','true')
 $('tour').setAttribute('aria-label','Остановить полёт')
 let i=0
 function fly(){
  if(document.hidden)return
  if(i>=ids.length){endTour();home();return}
  space.see(ids[i++]);space.target.yaw=.36*Math.sin(i);space.target.pitch=.2*Math.cos(i);buttons()
 }
 tour=setInterval(fly,3600);fly()
})
click('hide',()=>immersive(true));click('restore',()=>immersive(false))
click('brand',()=>location.href=highlight?'./?summary='+highlight:'./?page=home');click('reset',home)
function dayStars(){
 show('Изменения · '+dateLabel(highlight),[...space.delta.stars.keys()].map(id=>entryRow(graph.nodes.get(id))).join(''))
 bindStars(content,dayStars)
}
click('heading',()=>space.group?home():highlight?dayStars():aspectList())
click('plus',()=>space.zoom(1.36));click('minus',()=>space.zoom(1/1.36))
click('lines',()=>{space.opts.lines=!space.opts.lines;savePrefs();buttons();space.wake()})
click('aspects',aspectList);click('search',()=>search())
click('settings',()=>settings())
click('help',()=>openGuide('map'));click('time',()=>highlight?exitDay():period());click('add',()=>form())
document.addEventListener('keydown',e=>{
 if(document.querySelector('dialog[open]')||e.ctrlKey||e.metaKey||e.altKey)return
 const cmd={ArrowLeft:()=>space.rotate(-22,0),ArrowRight:()=>space.rotate(22,0),ArrowUp:()=>space.rotate(0,-22),ArrowDown:()=>space.rotate(0,22),'+':()=>space.zoom(1.33),'=':()=>space.zoom(1.33),'-':()=>space.zoom(.75),'0':home,Escape:()=>{immersive(false);home()},'/':()=>search()}
 if(Object.hasOwn(cmd,e.key)){e.preventDefault();cmd[e.key]()}
})
function aspectList(){
 show('Аспекты',aspects.map(a=>{
  const c=graph.groups.get(a.id)?.length||0
  return '<button class="row" data-a="'+a.id+'">'+glyph(a.id)+'<span class="body">'+a.name+'<small>'+a.desc+'</small></span><strong>'+c+'</strong></button>'
 }).join('')+'<button class="secondary" id="allStars">Каталог звёзд</button>')
 content.querySelectorAll('[data-a]').forEach(el=>el.onclick=()=>{
  const a=el.dataset.a
  if(graph.groups.has(a))goTo(a)
  else if(highlight)toast('На эту дату в Аспекте нет звёзд')
  else form(null,null,aspectList,a)
 })
 click('allStars',()=>search('',aspectList))
}
const aspectOptions=aspects.map(a=>[a.id,a.name])
function entryRow(n){
 const name=n.aspects.map(a=>A[a].name).join(' · ')
 const tint=A[n.aspects[0]].color
 return '<button class="row" data-n="'+esc(n.id)+'"><span class="spark" aria-hidden="true" style="--shade:'+tint+'">'+(n.aspects.length>1?'✦<span style="color:'+A[n.aspects[1]].color+';font-size:13px">✦</span>':'✦')+'</span><span class="body">'+esc(n.title)+'<small>'+kinds[n.kind]+' · '+name+'</small></span></button>'
}
function bindStars(parent,back){
 parent.querySelectorAll('[data-n]').forEach(el=>el.onclick=()=>openStar(el.dataset.n,back))
}
function search(initial=space.group||'',back=null,previous=null){
 filterA=initial
 show('Поиск по звёздам','<input type="search" placeholder="Название или запись" aria-label="Название или запись" id="query" maxlength="120" value="'+esc(previous?.q)+'"><details '+(filterA||previous?.kind?'open':'')+'><summary>Аспект и тип звезды</summary><div id="filters"><select aria-label="Аспект" id="byA">'+opts([['','Все Аспекты'],...aspectOptions],filterA)+'</select><select aria-label="Тип звезды" id="byK">'+opts([['','Все типы'],...Object.entries(kinds).filter(v=>v[0]!=='activity')],previous?.kind)+'</select></div></details><div id="searchlist"></div>',{back})
 function find(){
  const q=$('query').value.toLowerCase().trim(),kind=$('byK').value
  filterA=$('byA').value
  const list=[...graph.nodes.values()].filter(n=>(!filterA||n.aspects.includes(filterA))&&(!kind||n.kind===kind)&&
  (!q||n.title.toLowerCase().includes(q)||n.history.some(e=>(e.title+' '+(e.note||'')+' '+(e.result||'')).toLowerCase().includes(q))))
  .sort((a,b)=>(a.kind==='month')-(b.kind==='month')||b.date.localeCompare(a.date))
  $('searchlist').innerHTML='<div class="small">'+stars(list.length)+'</div>'+list.map(entryRow).join('')+(!list.length?'<p>Можно изменить запрос или фильтры.</p>':'')
  bindStars($('searchlist'),()=>{dismiss();search(filterA,back,{q,kind})})
 }
 $('query').oninput=find;$('byA').onchange=find;$('byK').onchange=find
 find();if(!previous)$('query').focus()
}
function openStar(id,back=null){
 const n=graph.nodes.get(id)
 if(!n)return
 card=id;space.focus(id)
 const history=n.history.slice().reverse(),color=A[n.aspects[0]].color
 const related=[...n.near].map(k=>graph.nodes.get(k)).sort((a,b)=>(a.kind==='month')-(b.kind==='month')||b.date.localeCompare(a.date))
 const html='<div class="kind">'+n.aspects.map(a=>'<button data-g="'+a+'" style="color:color-mix(in srgb,'+A[a].color+',white 37%)">'+glyph(a)+A[a].name+'</button>').join(' · ')+'</div>'+
 '<h3 class="starTitle">'+esc(n.title)+'</h3>'+
 (history[0].ongoing?'<div>В развитии</div>':n.kind==='project'?'<div>'+(n.progress===100?'Завершено':'Готово на '+n.progress+'%')+'</div><meter min="0" max="100" value="'+n.progress+'"></meter>':'')+
 (['topic','project'].includes(n.kind)?'<p class="small">Вложенных звёзд · '+n.branches+' · Результатов · '+n.results+(n.last?'<br>Последняя активность · '+dateLabel(n.last):'')+'</p>':'')+
 (n.kind==='month'?'<p class="small">'+history.length+' '+plural(history.length,'запись','записи','записей')+' за месяц</p>':'')+
 (n.kind==='record'?'<p>Результат · <b>'+esc(n.result)+'</b></p>':'')+
 (!history[0].auto&&['project','record','topic'].includes(n.kind)?'<button id="update" class="secondary">'+(n.kind==='record'?'Обновить рекорд':'Добавить результат')+'</button>':'')+
 (history.length>4?'<details><summary>История · '+history.length+'</summary>':history.length>1?'<h3>История</h3>':'')+
 history.map(e=>'<div class="history" style="--shade:'+color+'85"><div class="small">'+dateLabel(e.date)+(e.autoRest?' · Отдых':'<button data-edit="'+e.id+'">Изменить</button>')+'</div>'+
 (n.kind==='month'?'<b>'+esc(e.title)+'</b> ':'')+(e.kind==='record'?esc(e.result):e.ongoing?'В развитии':e.kind==='project'?(e.baseline?'Начальное состояние · ':'')+e.progress+'%':'')+(e.note?'<p>'+esc(e.note)+'</p>':'')+'</div>').join('')+
 (history.length>4?'</details>':'')+
 (related.length?'<details><summary>Связанные звёзды · '+related.length+'</summary>'+related.map(entryRow).join('')+'</details>':'')
 show(kinds[n.kind],html+(n.kind==='project'&&!highlight?'<button id="projectStory" class="secondary">✦ История проекта</button>':''),{back,detail:true})
 if($('projectStory'))click('projectStory',()=>location.href='./?story=1&branch='+encodeURIComponent(history[0].id))
 content.querySelectorAll('[data-g]').forEach(el=>el.onclick=()=>goTo(el.dataset.g))
 const again=()=>openStar(id,back)
 if(highlight)content.querySelectorAll('#update,[data-edit]').forEach(el=>el.remove())
 if($('update'))click('update',()=>form(null,n,again))
 content.querySelectorAll('[data-edit]').forEach(el=>el.onclick=()=>form(personal.find(e=>e.id===el.dataset.edit),null,again))
 bindStars(content,again)
}
function period(){
 const base=derive(journal())
 function collapse(on){
  D.classList.toggle('player',on)
  document.body.classList.toggle('playing',on)
 }
 D.addEventListener('close',()=>collapse(false),{once:true})
 const times=[...new Set(journal().map(e=>e.date.slice(0,7)))].sort()
 const years=[...new Set(times.map(d=>d.slice(0,4)))]
 const was={year,until}
 if(!times.length){show('Время','<p>Когда появятся записи, здесь можно будет проследить, как растёт галактика.</p>');return}
 let yr=year,list=[],limit=until
 show('Время','<div id="years" class="inline"></div><h3>Рост галактики</h3><div id="monthStat"></div><input id="scrub" type="range" min="0" step="1" aria-label="Показать до месяца"><div id="rangeCount" class="small"></div><button id="play" class="secondary">Показать рост</button><button id="apply" class="primary">Применить</button><button class="secondary" id="clearTime">Всё время</button>')
 const stop=()=>{clearInterval(timer);timer=null;$('play').textContent='Показать рост';collapse(false)}
 const render=()=>{
  const i=Number($('scrub').value)
  limit=i===list.length-1?'':list[i]
  $('monthStat').textContent=monthName(list[i])
  $('scrub').setAttribute('aria-valuetext',monthName(list[i]))
  const g=derive(journal(),yr,limit)
  $('rangeCount').textContent=stars(g.nodes.size)
  space.set(g,base)
 }
 const init=()=>{
  stop()
  list=times.filter(t=>t.startsWith(yr));$('scrub').max=list.length-1
  $('scrub').value=limit&&list.includes(limit)?list.indexOf(limit):list.length-1
  $('play').hidden=list.length<2
  $('years').innerHTML=['',...years].map(y=>'<button data-year="'+y+'" class="chip '+(yr===y?'on':'')+'">'+(y||'Все годы')+'</button>').join('')
  $('years').querySelectorAll('button').forEach(el=>el.onclick=()=>{yr=el.dataset.year;limit='';init()})
  render()
 }
 home()
 $('scrub').oninput=()=>{stop();render()}
 click('play',()=>{
  if(timer){stop();return}
  if(+$('scrub').value===list.length-1)$('scrub').value=0
  collapse(true);$('play').textContent='Пауза';render()
  timer=setInterval(()=>{$('scrub').value=+$('scrub').value+1;render();if(+$('scrub').value>=list.length-1){
    clearInterval(timer);timer=null;$('play').textContent='Ещё раз'
   }},680)
 })
 const apply=(y,d)=>{year=y;until=d;dismiss();reload();if(d)toast('По '+monthName(d).toLowerCase())}
 click('apply',()=>apply(yr,limit));click('clearTime',()=>apply('',''))
 D.addEventListener('close',()=>{if(year===was.year&&until===was.until&&space.graph!==graph)space.set(graph,base)},{once:true})
 init()
}
function settings(){
 show('NEXUS 2.0','<button class="secondary" id="future">Галактика через пять лет　↗</button>'+sliders(space.opts)+[['labels','Подписи'],['gas','Туманности'],['motion','Плавное движение'],['economy','Экономия заряда'],['lines','Подсветка связей']].map(([k,name])=>'<button role="switch" class="row" data-pref="'+k+'" aria-checked="'+space.opts[k]+'"><span class="body">'+name+'</span><span class="toggle"></span></button>').join('')+
 '<button class="row" id="instructions">'+icon('help')+'Как управлять картой</button><details><summary>Копирование и импорт</summary><p class="small">Записей в этом браузере — '+personal.length+'. Автоматической синхронизации между устройствами нет.</p><button class="secondary" id="export">Сохранить всю историю AEON</button><button class="secondary" id="import">Импорт карты прежней версии</button></details><button class="secondary" id="fullSettings">Настройки AEON</button><input type="file" id="file" accept=".json,application/json" hidden><p id="status" role="status"></p>')
 content.querySelectorAll('[data-pref]').forEach(el=>el.onclick=()=>{
  const k=el.dataset.pref
  space.opts[k]=!space.opts[k];el.setAttribute('aria-checked',space.opts[k])
  savePrefs();buttons();if(k==='economy')space.resize();else space.wake()
 })
 tune(content,space,savePrefs)
 click('future',()=>location.href='./nexus-demo.html')
 click('instructions',()=>openGuide('map'))
 click('fullSettings',()=>location.href='./?page=settings')
 click('export',()=>{
  if(loadFailed){$('status').textContent='Не удалось прочитать локальные данные.';return}
  download(db)
 })
 click('import',()=>$('file').click())
 $('file').onchange=async e=>{
  const file=e.target.files[0]
  if(!file)return
  try{
   const data=unpack(JSON.parse(await file.text())),seen=new Set(personal.map(e=>e.id)),add=data.filter(e=>!seen.has(e.id))
   if(!add.length){$('status').textContent='В копии нет новых записей.';return}
   show('Загрузить копию','<p>Будет добавлено записей — '+add.length+'. Существующие записи останутся без изменений. Совпадений по идентификатору — '+(data.length-add.length)+'.</p><p id="err"></p><button id="importGo" class="primary">Добавить записи</button>',{back:settings})
   click('importGo',()=>{try{commit([...personal,...add]);year='';until='';savePrefs();dismiss(false);reload();toast('Копия загружена')}catch(err){$('err').textContent=err.message}})
  }catch(err){$('status').textContent=err instanceof SyntaxError?'Не удалось прочитать JSON.':err.message}
 }
}
function form(edit=null,update=null,back=null,aspect=null){
 if(update?.history.at(-1)?.ongoing||update?.kind==='topic'){location.href='./?branch='+encodeURIComponent(update.history.at(-1).id);return}
 if(edit&&(edit.costOf||personal.some(x=>x.costOf===edit.id))||edit?.source==='aeon'||edit?.task||edit?.type){location.href='./?edit='+encodeURIComponent(edit.id);return}
 const base=edit||update?.history.at(-1)
 const cur=base?.aspects[0]||aspect||space.group||'art',secondary=base?.aspects[1]||''
 const choices=Object.entries(kinds).filter(([k])=>k!=='month')
 show(edit?'Изменить запись':update?'Продолжить историю':'Личная запись','<form id="entry">'+
 '<label>Тип записи<select id="etype" '+(update?'disabled':'')+'>'+opts(choices,base?.kind||'achievement')+'</select></label>'+
 '<p class="small" id="desc"></p>'+
 '<label>Название<input id="ename" required maxlength="90" placeholder="Например, первый забег" value="'+esc(base?.title)+'" '+(update?'readonly':'')+'></label>'+
 '<label>Аспект<select id="eA" '+(update?'disabled':'')+'>'+opts(aspectOptions,cur)+'</select></label>'+
 '<label id="projectL">Прогресс, %<input id="progress" type="number" inputmode="numeric" min="0" max="100" step="1" value="'+(base?.kind==='project'?base.progress:0)+'"></label>'+
 '<label id="baseL">Учёт проекта<select id="baseMode">'+opts([['initial','Начальное состояние · без XP'],['result','Результат за день']],edit?!edit.baseline?'result':'initial':update?'result':'initial')+'</select></label>'+
 '<label id="recordL">Результат<input id="result" maxlength="64" placeholder="Например, 24:51" value="'+esc(edit?.result)+'"></label>'+
 '<details><summary>Дополнительно · дата и связи</summary><label>Второй Аспект<select id="eB" '+(update?'disabled':'')+'>'+opts([['','Без второго Аспекта'],...aspectOptions],secondary)+'</select></label>'+
 '<label>Дата<input type="date" id="edate" required max="'+localDate()+'" value="'+(edit?.date||localDate())+'"></label>'+
 parentField+
 '<label>Заметка<textarea rows="2" id="note" maxlength="1000" placeholder="Что запомнилось?">'+esc(edit?.note)+'</textarea></label></details>'+
 '<p class="small">Запись останется в этом браузере на личной карте.</p><p class="danger" role="alert" id="err"></p><button type="submit" class="primary">Сохранить</button>'+
 (edit?'<button type="button" class="secondary danger" id="remove">Удалить эту запись</button>':'')+'</form>',{back})
 function adjust(){
  const kind=$('etype').value
  $('baseL').hidden=kind!=='project'||!!update
  $('desc').textContent=({activity:'Войдёт в звезду месяца без отдельной звезды.',record:'Одинаковое название и Аспекты объединяют результаты в историю одного рекорда.',project:'При обновлении проекта использовать прежнее название и те же Аспекты.',topic:'Объединяет связанные достижения, например в беге или испанском языке.',achievement:'Значимый результат получит собственную звезду.'})[kind]
  for(const [k,id] of [['project','progress'],['record','result']]){
   $(k+'L').hidden=kind!==k;$(id).disabled=kind!==k;$(id).required=kind===k
  }
  const a=$('eA').value,b=$('eB').value
  for(const op of $('eB').options)op.disabled=op.value===a
  if(b===a)$('eB').value=''
 }
 bindParent(personal,base,()=>[$('eA').value,$('eB').value])
 let chosen=!!(edit||update)
 $('baseMode').onchange=()=>{chosen=true}
 function suggest(){
  if(chosen||$('etype').value!=='project')return
  const p={kind:'project',title:$('ename').value,aspects:[$('eA').value,$('eB').value].filter(Boolean)}
  $('baseMode').value=personal.some(e=>key(e)===key(p))?'result':'initial'
 }
 $('ename').oninput=suggest
 adjust();for(const k of ['etype','eA','eB'])$(k).onchange=()=>{adjust();suggest()}
 if(edit)click('remove',()=>{
  show('Удалить запись?','<p>'+esc(edit.title)+' · '+dateLabel(edit.date)+'</p><p>Карта пересчитается по оставшимся записям.</p><p id="err"></p><button class="secondary danger" id="confirm">Удалить</button><button class="primary" id="cancel">Отмена</button>')
  click('cancel',()=>form(edit,null,back))
  click('confirm',()=>{try{const remain=personal.filter(e=>e.id!==edit.id)
   const removeLink=!remain.some(e=>key(e)===key(edit))
   commit(remain.map(e=>removeLink&&e.parent===key(edit)?{...e,parent:undefined}:e));dismiss(false);reload();toast('Запись удалена')}catch(e){$('err').textContent=e.message}})
 })
 $('entry').onsubmit=e=>{
  e.preventDefault()
  const fact={id:edit?.id||crypto.randomUUID(),title:$('ename').value.trim(),date:$('edate').value,kind:$('etype').value,aspects:[$('eA').value,$('eB').value].filter(Boolean),note:$('note').value.trim()}
  if(fact.kind==='project'){
   fact.progress=Number($('progress').value)
   if(!update&&$('baseMode').value==='initial')fact.baseline=true
  }
  if(fact.kind==='record')fact.result=$('result').value.trim()
  if($('parent').value&&$('parent').value!==key(fact))fact.parent=$('parent').value
  if(!valid(fact)){$('err').textContent='Проверить название и обязательные поля.';return}
  try{
   const prev=derive(personal).nodes.get(key(fact))
   const changesKey=edit&&key(edit)!==key(fact)&&!personal.some(f=>f!==edit&&key(f)===key(edit))
   commit(edit?personal.map(f=>f.id===fact.id?fact:changesKey&&f.parent===key(edit)?{...f,parent:key(fact)}:f):[...personal,fact])
   year='';until='';savePrefs();dismiss(false);reload()
   const id=fact.kind==='activity'?monthKey(fact.aspects[0],fact.date):key(fact)
   if(graph.groups.size>1&&fact.aspects.length===1)space.see(fact.aspects[0])
   buttons()
   const nova=!fact.baseline&&fact.progress===100&&prev?.progress!==100
   space.flash={id,start:performance.now(),nova};space.wake()
   toast(nova?'Проект завершён':fact.kind==='activity'?'Добавлено в звезду месяца':'Сохранено на личной карте')
  }catch(err){$('err').textContent=err.message}
 }
}
reload()
// A completion recorded on the Horizon can be celebrated once on the next map visit.
if(!loadFailed&&!highlight)try{
 const pending=sessionStorage.getItem('aeon.nova')
 if(pending){
  sessionStorage.removeItem('aeon.nova')
  const e=personal.find(x=>x.id===pending&&x.kind==='project'&&!x.baseline&&x.progress===100)
  if(e&&graph.nodes.get(key(e))?.progress===100){
   space.focus(key(e));buttons()
   space.flash={id:key(e),start:performance.now(),nova:true};space.wake()
   toast('Проект завершён · '+e.title)
  }
 }
}catch{}

window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
if(loadFailed)toast('Личный журнал не удалось загрузить. Запись заблокирована.')
