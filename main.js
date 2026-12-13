import {read,write,download} from './archive.js'
import {projected} from './engine.js'
import {A,aspects,kinds,key,monthKey,monthName,stars,plural,valid,derive,pack,unpack} from './core.js'
import {Space} from './space.js'
import {makeDemo} from './demo.js'
import {icon,esc,glyph,$,opts,dateLabel} from './ui.js'
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
const click=(id,fn)=>$(id).onclick=fn
const D=$('panel'),content=$('content'),demo=makeDemo()
const stateKey='aeon.nexus.prefs.1'
let db,personal=[],prefs={},loadFailed=false
try{db=read();personal=db.events}catch{loadFailed=true}
try{prefs=JSON.parse(localStorage.getItem(stateKey))||{}}catch{}
const localDate=()=>{let d=new Date();return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)}
let own=location.search.includes("personal")||!!prefs.own,year='',until='',graph,card=null,filterA='',timer,toastId
const space=new Space($('space'),$('labels'),{select:openStar,aspect:goTo,empty:()=>{if(space.group)home()}})
for(const k in space.opts)if(typeof prefs[k]==='boolean')space.opts[k]=prefs[k]
function savePrefs(){try{localStorage.setItem(stateKey,JSON.stringify({...space.opts,own}))}catch{}}
function journal(){return own?projected(personal):demo}
function commit(data){
 if(loadFailed)throw Error('Не удалось прочитать прошлые данные. Запись заблокирована для их сохранности.')
 db=write(db,d=>d.events=data)
 personal=db.events
}
function toast(msg){
 clearTimeout(toastId);$('toast').textContent=msg;$('toast').hidden=false
 toastId=setTimeout(()=>$('toast').hidden=true,3400)
}
function buttons(){
 $('lines').setAttribute('aria-pressed',space.opts.lines)
 $('mode').querySelector('span').textContent=own?'Моя карта':'Демо'
 $('mode').setAttribute('aria-label',own?'Моя карта. Выбор карты':'Демо. Выбор карты')
 $('sky').style.display=space.opts.gas?'':'none'
 $('add').hidden=!own||!personal.length
 $('time').querySelector('span').textContent=until?'до '+until.slice(5)+'.'+until.slice(2,4):year||'Всё время'
 $('time').classList.toggle('current',!!(year||until))
 const a=space.group
 $('heading').innerHTML=a?icon('back')+A[a].name:'Галактика'
 $('heading').title=a?'К галактике':'Показать Аспекты'
 const n=a?graph.groups.get(a).length:graph.nodes.size
 $('count').innerHTML=(a?'':graph.groups.size+' '+plural(graph.groups.size,'Аспект','Аспекта','Аспектов')+'<span>·</span>')+stars(n)
 $('empty').hidden=!!graph.nodes.size
 if(!graph.nodes.size){
  const filtered=!!(year||until)
  $('empty').innerHTML=icon('star')+'<h2>'+(filtered?'За этот период звёзд нет':'Первая звезда')+'</h2><p>'+(filtered?'Попробуйте другой период.':'Запишите проект, достижение или рекорд. Обычные дела соберутся в звезду месяца.')+'</p><button id="start" class="primary">'+(filtered?'Показать всё':'Добавить запись')+'</button>'
  click('start',()=>{if(filtered){year='';until='';reload()}else form()})
 }
}
function reload(){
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
click('hide',()=>immersive(true));click('restore',()=>immersive(false))
click('brand',()=>location.href='./');click('reset',home)
click('heading',()=>space.group?home():aspectList())
click('plus',()=>space.zoom(1.36));click('minus',()=>space.zoom(1/1.36))
click('lines',()=>{space.opts.lines=!space.opts.lines;savePrefs();buttons();space.wake()})
click('aspects',aspectList);click('search',()=>search())
click('settings',()=>settings());click('mode',modes)
click('help',()=>help());click('time',period);click('add',()=>form())
document.addEventListener('keydown',e=>{
 if(D.open||e.ctrlKey||e.metaKey||e.altKey)return
 const cmd={ArrowLeft:()=>space.rotate(-22,0),ArrowRight:()=>space.rotate(22,0),ArrowUp:()=>space.rotate(0,-22),ArrowDown:()=>space.rotate(0,22),'+':()=>space.zoom(1.33),'=':()=>space.zoom(1.33),'-':()=>space.zoom(.75),'0':home,Escape:()=>{immersive(false);home()},'/':()=>search()}
 if(Object.hasOwn(cmd,e.key)){e.preventDefault();cmd[e.key]()}
})
function modes(){
 show('Карты',['Демогалактика','Моя карта'].map((name,i)=>'<button class="row" id="mode'+i+'">'+icon(i?'star':'orbit')+'<span class="body">'+name+'<small>'+(i?'Личные записи на этом устройстве':'Вымышленные данные за 2025–2026 годы')+'</small></span>'+(i===+own?icon('check'):'')+'</button>').join('')+
 '<p class="small">Демогалактика доступна только для просмотра. Личная карта хранится в этом браузере. Экспорт и восстановление доступны в настройках.</p>'+(loadFailed?'<p class="danger">Не удалось прочитать локальную копию.</p>':'')+'<button id="new" class="primary">Добавить личную запись</button>')
 ;[false,true].forEach((flag,i)=>click('mode'+i,()=>{
  if(flag!==own){own=flag;year='';until='';savePrefs();reload()}
  dismiss()
 }))
 click('new',()=>form(null,null,modes))
}
function aspectList(){
 show('Аспекты',aspects.map(a=>{
  const c=graph.groups.get(a.id)?.length||0
  return '<button class="row" data-a="'+a.id+'">'+glyph(a.id)+'<span class="body">'+a.name+'<small>'+a.desc+'</small></span><strong>'+c+'</strong></button>'
 }).join('')+'<button class="secondary" id="allStars">Каталог звёзд</button>')
 content.querySelectorAll('[data-a]').forEach(el=>el.onclick=()=>{
  const a=el.dataset.a
  if(graph.groups.has(a))goTo(a)
  else if(own)form(null,null,aspectList,a)
  else search(a)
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
 show('Поиск по звёздам','<input type="search" placeholder="Название или запись" aria-label="Название или запись" id="query" maxlength="120" value="'+esc(previous?.q)+'"><div id="filters"><select aria-label="Аспект" id="byA">'+opts([['','Все Аспекты'],...aspectOptions],filterA)+'</select><select aria-label="Тип звезды" id="byK">'+opts([['','Все типы'],...Object.entries(kinds).filter(v=>v[0]!=='activity')],previous?.kind)+'</select></div><div id="searchlist"></div>',{back})
 function find(){
  const q=$('query').value.toLowerCase().trim(),kind=$('byK').value
  filterA=$('byA').value
  const list=[...graph.nodes.values()].filter(n=>(!filterA||n.aspects.includes(filterA))&&(!kind||n.kind===kind)&&
  (!q||n.title.toLowerCase().includes(q)||n.history.some(e=>(e.title+' '+(e.note||'')+' '+(e.result||'')).toLowerCase().includes(q))))
  .sort((a,b)=>(a.kind==='month')-(b.kind==='month')||b.date.localeCompare(a.date))
  $('searchlist').innerHTML='<div class="small">'+stars(list.length)+'</div>'+list.map(entryRow).join('')+(!list.length?'<p>Попробуйте изменить запрос или фильтры.</p>':'')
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
 (n.kind==='project'?'<div>'+(n.progress===100?'Завершено':'Готово на '+n.progress+'%')+'</div><meter min="0" max="100" value="'+n.progress+'"></meter>':'')+
 (n.kind==='month'?'<p class="small">'+history.length+' '+plural(history.length,'запись','записи','записей')+' за месяц</p>':'')+
 (n.kind==='record'?'<p>Результат · <b>'+esc(n.result)+'</b></p>':'')+
 (own&&!history[0].auto&&['project','record','topic'].includes(n.kind)?'<button id="update" class="secondary">'+(n.kind==='record'?'Обновить рекорд':'Добавить результат')+'</button>':'')+
 (history.length>1?'<h3>История</h3>':'')+
 history.map(e=>'<div class="history" style="--shade:'+color+'85"><div class="small">'+dateLabel(e.date)+(own?'<button data-edit="'+e.id+'">Изменить</button>':'')+'</div>'+
 (n.kind==='month'?'<b>'+esc(e.title)+'</b> ':'')+(e.kind==='record'?esc(e.result):e.kind==='project'?e.progress+'%':'')+(e.note?'<p>'+esc(e.note)+'</p>':'')+'</div>').join('')+
 (related.length?'<h3>Связанные звёзды · '+related.length+'</h3>'+related.map(entryRow).join(''):'')
 show(kinds[n.kind],html,{back,detail:true})
 content.querySelectorAll('[data-g]').forEach(el=>el.onclick=()=>goTo(el.dataset.g))
 const again=()=>openStar(id,back)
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
function help(back=null){
 show('Как исследовать NEXUS','<h3>Перемещение</h3><p>Ведите пальцем по карте, чтобы вращать её. Двумя пальцами можно менять масштаб и сдвигать карту. С мышью используйте колесо и перетаскивание с Shift.</p><h3>Аспекты и звёзды</h3><p>Нажмите название Аспекта, чтобы приблизить скопление. Выберите звезду для просмотра её истории и ближайших связей. Двойная звезда относится сразу к двум Аспектам.</p><h3>Время</h3><p>Нажмите на календарь и выберите «Показать рост». Ползунок показывает накопленный результат до выбранного месяца включительно.</p><h3>Личная карта</h3><p>Переключите «Демо» на «Моя карта» и добавьте запись. Записи хранятся в браузере. Для переноса или перед очисткой данных сделайте копию в настройках.</p><h3>Клавиши</h3><p>Стрелки вращают карту, + и − меняют масштаб, 0 возвращает общий вид, / открывает поиск.</p>',{back})
}
function settings(){
 show('Настройки',[['labels','Подписи'],['gas','Туманности'],['motion','Плавное движение'],['lines','Все связи']].map(([k,name])=>'<button role="switch" class="row" data-pref="'+k+'" aria-checked="'+space.opts[k]+'"><span class="body">'+name+'</span><span class="toggle"></span></button>').join('')+
 '<button class="row" id="instructions">'+icon('help')+'Как управлять картой</button><h3>Личные данные</h3><p class="small">Записей в этом браузере — '+personal.length+'. Автоматической синхронизации между устройствами нет. Демо не входит в копию.</p><button class="secondary" id="export">Сохранить всю историю AEON</button><button class="secondary" id="import">Импорт карты прежней версии</button><button class="secondary" id="fullSettings">Настройки AEON</button><input type="file" id="file" accept=".json,application/json" hidden><p id="status" role="status"></p>')
 content.querySelectorAll('[data-pref]').forEach(el=>el.onclick=()=>{
  const k=el.dataset.pref
  space.opts[k]=!space.opts[k];el.setAttribute('aria-checked',space.opts[k])
  savePrefs();buttons();space.wake()
 })
 click('instructions',()=>help(settings))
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
   click('importGo',()=>{try{commit([...personal,...add]);own=true;year='';until='';savePrefs();dismiss(false);reload();toast('Копия загружена')}catch(err){$('err').textContent=err.message}})
  }catch(err){$('status').textContent=err instanceof SyntaxError?'Не удалось прочитать JSON.':err.message}
 }
}
function form(edit=null,update=null,back=null,aspect=null){
 if(edit?.source==='aeon'||edit?.task||edit?.type){location.href='./?edit='+encodeURIComponent(edit.id);return}
 const base=edit||update?.history.at(-1)
 const cur=base?.aspects[0]||aspect||space.group||'art',secondary=base?.aspects[1]||''
 const choices=Object.entries(kinds).filter(([k])=>k!=='month')
 const existing=[...derive(personal).nodes.values()].filter(n=>['project','topic'].includes(n.kind)&&(!base||n.id!==key(base)))
 show(edit?'Изменить запись':update?'Продолжить историю':'Личная запись','<form id="entry">'+
 '<label>Тип записи<select id="etype" '+(update?'disabled':'')+'>'+opts(choices,base?.kind||'achievement')+'</select></label>'+
 '<p class="small" id="desc"></p>'+
 '<label>Название<input id="ename" required maxlength="90" placeholder="Например, первый забег" value="'+esc(base?.title)+'" '+(update?'readonly':'')+'></label>'+
 '<label>Аспект<select id="eA" '+(update?'disabled':'')+'>'+opts(aspectOptions,cur)+'</select></label>'+
 '<label>Второй Аспект<select id="eB" '+(update?'disabled':'')+'>'+opts([['','Без второго Аспекта'],...aspectOptions],secondary)+'</select></label>'+
 '<label id="projectL">Прогресс, %<input id="progress" type="number" inputmode="numeric" min="0" max="100" step="1" value="'+(base?.kind==='project'?base.progress:0)+'"></label>'+
 '<label id="recordL">Результат<input id="result" maxlength="64" placeholder="Например, 24:51" value="'+esc(edit?.result)+'"></label>'+
 '<label>Дата<input type="date" id="edate" required max="'+localDate()+'" value="'+(edit?.date||localDate())+'"></label>'+
 '<label id="parentL">Связь с проектом или направлением<select id="parent"></select></label>'+
 '<label>Заметка<textarea rows="2" id="note" maxlength="1000" placeholder="Что запомнилось?">'+esc(edit?.note)+'</textarea></label>'+
 '<p class="small">Запись останется в этом браузере на личной карте.</p><p class="danger" role="alert" id="err"></p><button type="submit" class="primary">Сохранить</button>'+
 (edit?'<button type="button" class="secondary danger" id="remove">Удалить эту запись</button>':'')+'</form>',{back})
 function adjust(){
  const kind=$('etype').value
  $('desc').textContent=({activity:'Войдёт в звезду месяца без отдельной звезды.',record:'Одинаковое название и Аспекты объединяют результаты в историю одного рекорда.',project:'При обновлении проекта используйте прежнее название и те же Аспекты.',topic:'Объединяет связанные достижения, например в беге или испанском языке.',achievement:'Значимый результат получит собственную звезду.'})[kind]
  for(const [k,id] of [['project','progress'],['record','result']]){
   $(k+'L').hidden=kind!==k;$(id).disabled=kind!==k;$(id).required=kind===k
  }
  const a=$('eA').value,b=$('eB').value
  for(const op of $('eB').options)op.disabled=op.value===a
  if(b===a)$('eB').value=''
  const subset=existing.filter(n=>n.aspects.includes(a)||n.aspects.includes($('eB').value))
  $('parentL').hidden=!subset.length
  $('parent').innerHTML=opts([['','Без связи'],...subset.map(n=>[n.id,n.title])],$('parent').value||base?.parent)
 }
 adjust();for(const k of ['etype','eA','eB'])$(k).onchange=adjust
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
  if(fact.kind==='project')fact.progress=Number($('progress').value)
  if(fact.kind==='record')fact.result=$('result').value.trim()
  if($('parent').value&&$('parent').value!==key(fact))fact.parent=$('parent').value
  if(!valid(fact)){$('err').textContent='Проверьте название и обязательные поля.';return}
  try{
   const prev=derive(personal).nodes.get(key(fact))
   const changesKey=edit&&key(edit)!==key(fact)&&!personal.some(f=>f!==edit&&key(f)===key(edit))
   commit(edit?personal.map(f=>f.id===fact.id?fact:changesKey&&f.parent===key(edit)?{...f,parent:key(fact)}:f):[...personal,fact])
   own=true;year='';until='';savePrefs();dismiss(false);reload()
   const id=fact.kind==='activity'?monthKey(fact.aspects[0],fact.date):key(fact)
   if(graph.groups.size>1&&fact.aspects.length===1)space.see(fact.aspects[0])
   buttons()
   const nova=fact.progress===100&&prev?.progress!==100
   space.flash={id,start:performance.now(),nova};space.wake()
   toast(nova?'Проект завершён':fact.kind==='activity'?'Добавлено в звезду месяца':'Сохранено на личной карте')
  }catch(err){$('err').textContent=err.message}
 }
}
reload()

window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
if(loadFailed)toast('Личный журнал не удалось загрузить. Запись заблокирована.')
