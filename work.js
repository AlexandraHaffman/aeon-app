import {upcoming,analytics} from './work-view.js'
import {mode,upcomingSeries,nextDay,initWork,writeWork,event,makeTask,isDone,repeatMatches} from './work-core.js'
import {shift,closed,getDay,planStatus,bounds} from './engine.js'
import {key} from './core.js'
import {esc as E} from './ui.js'
import {today,id,dbKey,download,decode} from './archive.js'
const paths={chart:'M3 20H21 M6 16V10 M12 16V4 M18 16V8',work:'M4 5h16v15H4z M9 5V3h6v2 M4 10Q12 15 20 10 M12 11v4',sun:'M2 16h20 M6 20h12 M6 13a6 6 0 0 1 12 0 M12 2v2 M3 6l2 2 M21 6l-2 2',cal:'M3 5h18v16H3z M3 10h18 M8 3v4 M16 3v4 M8 15h1 M14 15h1',shield:'M12 2l9 4v6q-1 6-9 10Q3 18 3 12V6z M8 12l3 3 5-6',plus:'M5 12h14 M12 5v14',down:'M6 9l6 6 6-6',clock:'M12 3a9 9 0 1 0 .01 0M12 7v5l4 2',tune:'M3 7h5m4 0h9M3 17h10m4 0h4M8 5h4v4H8zM13 15h4v4h-4z',layers:'M12 2l10 6-10 6L2 8z M2 12l10 6 10-6 M2 16l10 6 10-6',star:'M12 1Q13 11 22 12Q13 13 12 23Q11 13 2 12Q11 11 12 1Z M19 2v5m-2-2h5',cube:'M12 2l9 5v10l-9 5-9-5V7z M3 7l9 5 9-5 M12 12v10',orbit:'M3 12a9 9 0 1 0 .01 0 M2 19C-2 14 21 1 22 5S5 23 2 19Z',check:'M5 12l5 5L20 6',pin:'M6 3h12l-2 3v5l3 4H5l3-4V6z M12 15v7'}
const I=(k,w=21)=>'<svg width="'+w+'" height="'+w+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>',chev=b=>'<span class="chev '+(b?'opened':'')+'">'+I('down',17)+'</span>',esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),date=d=>new Date(d+'T12:00:00'),fmt=(d,m='short')=>date(d).toLocaleDateString('ru',{day:'numeric',month:m}),tabs=['Работа','Горизонт','Календарь','Проверки'],colors=['#aa97ff','#66dacc','#f6bc83','#86bbff'],icons=['layers','orbit','cube','star']
function stars(c,dense){let w=c.width=c.clientWidth*2,h=c.height=c.clientHeight*2,x=c.getContext('2d'),seed=678;function rand(){seed=seed*16807%2147483647;return seed/2147483647}
for(let i=0;i<w*h/(dense?1050:5100);i++){let a=rand()*w,b=rand()*h,r=rand()**5*2+.45;x.fillStyle='rgba(200,218,255,'+(.15+rand()*.65)+')';x.beginPath();x.arc(a,b,r,0,7);x.fill();if(r>2.25){x.fillRect(a-7,b-.5,14,1);x.fillRect(a-.5,b-7,1,14)}}}
function orbit(p){let a=p*Math.PI/50;return `<svg viewBox="0 0 220 170"><defs><linearGradient id="l"><stop stop-color="#7c8eff"/><stop offset="1" stop-color="#efc7ff"/></linearGradient><radialGradient id="gl"><stop stop-color="#9384ff" stop-opacity=".12"/><stop offset=".8" stop-color="#9080ff" stop-opacity=".17"/><stop offset="1" stop-color="#a58dff" stop-opacity="0"/></radialGradient></defs><g transform="translate(110 85)" fill="none"><circle r="82" fill="url(#gl)"/><g stroke="#cab9ff" stroke-opacity=".35"><circle r="65" stroke-dasharray="1 4"/><circle r="71" stroke-width=".6"/><ellipse rx="101" ry="33" transform="rotate(-27)"/><ellipse rx="96" ry="39" transform="rotate(-34)" stroke-opacity=".14"/></g><circle r="54" fill="#141736" stroke="#484475" stroke-width="4"/><circle r="48" stroke="#615995" opacity=".55"/><circle r="54" transform="rotate(-90)" stroke="url(#l)" stroke-width="5" stroke-dasharray="${p*3.393} 340" stroke-linecap="round" style="filter:drop-shadow(0 0 5px #ad83ff)"/><circle cx="${54*Math.sin(a)}" cy="${-54*Math.cos(a)}" r="4" fill="white" style="filter:drop-shadow(0 0 5px white)"/><circle cx="-73" cy="50" r="3" fill="#d2cdff"/><path transform="translate(69 -55)" fill="white" d="M0 -12Q1 0 9 0Q0 0 0 12Q0 0 -9 0Q0 0 0 -12"/></g></svg>`}
function ring(t){let p=t.done?1:t.max?t.v/t.max:0,num=t.type==='num'||t.type==='steps',z=t.done?I('check',18):t.type==='pct'?t.v+'%':num?t.v+'/'+t.max:t.type==='free'?I('star',16):'';return `<span class="ring"><svg width="38" height="38" viewBox="0 0 40 40"><g fill="none" stroke="currentColor" stroke-width="2.6" transform="rotate(-90 20 20)"><circle cx="20" cy="20" r="17" opacity=".28"/><circle cx="20" cy="20" r="17" pathLength="100" stroke-dasharray="${100*p} 100"/>${t.steps?'<circle cx="20" cy="20" r="17" pathLength="100" stroke="#10182c" stroke-width="4" stroke-dasharray="2 ${100/t.max-2}"/>':''}</g></svg><b>${z}</b>${t.ctrl&&!t.done?'<i>'+I('clock',16)+'</i>':''}</span>`}
const modes={full:'Рабочий день',short:'Сокращённый день',off:'Выходной / замещение',in:'Заступление',out:'Сдача дежурства',trip:'Командировка'}
const plus=(n,s)=>n?fmt(n):s
const color=a=>/^#[a-f0-9]{6}$/i.test(a)?a:'#89bbff'
export function workspace({state,actions:A,save,draw,modal,close,toast,btn,field,select,num,check,textarea,hint,fold,treePanel,containers,nav,fail}){
 const D=()=>V().days.find(d=>d.status==='open')?.date||(closed(getDay(V(),today()))?shift(today(),1):today()),V=()=>state().db,W=()=>V().workDesk||initWork(D()),M=()=>state().model
 let next=false,expanded='',subview='',cal='',period='month',last='',undo=null,walk=false
 let picked=null
 let folds={}
 try{folds=JSON.parse(localStorage.getItem('aeon.work.ui')||'{}')}catch{}
 const open=new Set(folds.open||['']),collapsed=new Set(folds.closed||[])
 function remember(){try{localStorage.setItem('aeon.work.ui',JSON.stringify({open:[...open],closed:[...collapsed]}))}catch{}}
 const actual=()=>next?nextDay(V(),D()):D()
 const b=(a,l,k='',c='soft')=>btn('wk'+a,l,k,c)
 const row=(l,r)=>'<div class="line">'+l+r+'</div>',sec=(t,r='')=>'<div class="line section"><h2>'+t+'</h2>'+r+'</div>',wrap=x=>'<div class="wPanel">'+x+'</div>',wide=(a,l,k)=>b(a,l,k,'secondary fill')
 const title=(k,v='',n='Название')=>field(n,k,v,'text','required maxlength="90"'),dateField=(k,v,n,required=false)=>field(n,k,v,'date',required?'required':'')
 const types=[['one','Галочка'],['pct','Проценты'],['num','Количество'],['steps','Этапы'],['free','Без оценки']]
 const colorset=['#aa97ff','#66dacc','#f6bc83','#86bbff','#e898ce','#a3cc7d']
 const tasks=()=>V().tasks.filter(t=>t.a==='work'&&!t.state&&!t.wTransferred)
 const get=(k,v=V())=>v.tasks.find(t=>t.id===k),done=t=>M().complete.has(t.id),gname=g=>W().groups.find(x=>x.id===g)?.name||'Общие задачи'
 const groups=()=>W().groups.filter(g=>!g.hidden),grselect=(v='')=>select('Направление','g',[['','Общие задачи'],...groups().map(g=>[g.id,(g.parent?'↳ ':'')+g.name])],v)
 const projects=()=>containers().filter(e=>e.kind==='project'&&e.aspects[0]==='work')
 const plans=d=>tasks().filter(t=>!(t.dueType==='range'&&t.wFrom>d)&&t.date===d&&!t.backlog&&(!t.wControl||t.wControl<=d||t.due&&t.due<=d||done(t)))
 const fact=t=>V().events.find(e=>e.task===t.id||e.wRef===t.id)
 const details=(k,name,x,start=false)=>'<details data-wfold="'+k+'" '+((collapsed.has(k)?!start:start)?'open':'')+'><summary>'+name+'</summary>'+x+'</details>'
 document.addEventListener('click',e=>{let c=e.target.closest('details[data-wfold]>summary');if(c){let k=c.parentElement.dataset.wfold;collapsed.has(k)?collapsed.delete(k):collapsed.add(k);remember()}},true)
 function commit(fn,msg='',reversible=false){
  const before=V()
  if(!before.workDesk){
   const data=localStorage.getItem(dbKey)
   if(data&&!localStorage.getItem('aeon.before-work.1'))localStorage.setItem('aeon.before-work.1',data)
  }
  save(v=>{v.workDesk??=initWork(D());fn(v,v.workDesk)},msg)
  undo=null
  if(reversible){undo={before,revision:V().revision};document.getElementById('toast').insertAdjacentHTML('beforeend',b('Undo','Отменить','','link'))}
 }
 A.wkUndo=()=>{if(!undo||undo.revision!==V().revision)return toast('Данные уже изменились');const prev=undo.before;undo=null;save(v=>{for(const k of ['tasks','days','events','workDesk'])v[k]=structuredClone(prev[k])},'Изменение отменено')}
 const editable=t=>{if(closed(getDay(V(),t.date)))throw Error('День уже закрыт. Нужно перенести дело на открытый день.');if(t.date!==D())throw Error('Сначала перенести задачу на текущий день.')}
 function hero(d,a){
  const n=a.filter(done).length,active=a.filter(t=>!done(t)),stats=[active.filter(t=>t.due&&t.due<=d),active.filter(t=>t.wControl),active.filter(t=>!t.wControl&&(t.progress||t.workActive))]
  return '<div class="wSky"><canvas id="dust"></canvas><div class="skyline"><div><div class="eyebrow">'+date(d).toLocaleDateString('ru',{weekday:'long'})+'</div><h2>'+fmt(d,'long')+'</h2><div class="sub">'+modes[mode(V(),d)]+'</div></div><div class="orb">'+orbit(a.length?100*n/a.length:0)+'<b>'+n+' / '+a.length+'</b><small>выполнено</small></div></div><div class="stats">'+stats.map((s,i)=>b('Filter','<b>'+s.length+'</b>'+['Срок подошёл','На контроле','В работе'][i],String(i),'')).join('')+'</div></div>'
 }
 const activeTask=t=>!done(t)&&!t.state
 A.wkFilter=k=>{let d=actual();let a=plans(d).filter(t=>!done(t)&&[t.due&&t.due<=d,t.wControl,!t.wControl&&(t.progress||t.workActive)][+k]);modal('Сводка',a.map(t=>wide('Jump',E(t.title),t.id)).join('')||hint('Пока пусто'))}
 const cgroup=t=>groups().find(g=>g.id===t.wGroup)
 function data(t){let type=t.wType||(t.staged?'pct':'one'),max=type==='steps'?t.steps.length:type==='num'?t.wMax:100
 return {type,max,v:type==='steps'?t.steps.filter(x=>x.ok).length:type==='num'?t.wCount||0:t.progress||0,done:done(t),ctrl:t.wControl,steps:t.steps}}
 function line(t){
  if(t.countGoal||t.wordGoal)return b('Legacy',E(t.title)+' · '+(done(t)?'Выполнено':'Указать результат'),t.id,'foot')
  const k=t.id,ex=expanded===k,r=data(t),due=t.due,tm=fact(t)?.minutes,urgent=due&&due<=actual(),lab=r.done?'Выполнено':r.ctrl?'Контроль · '+fmt(r.ctrl):t.backlog?'Без плана':due?(t.wStrict?'Сдать до ':'До ')+fmt(due):t.date!==D()?fmt(t.date):'Сегодня'
  return '<div class="wWrap" style="--c:'+color(cgroup(t)?.color)+'"><div class="under" aria-hidden="true"><b>Прогресс</b><b>Действия</b></div>'+b('Toggle',ring(r)+'<span class="label">'+(t.pin?I('pin',14)+' ':'')+(t.wPriority==='urgent'?'<span class="hot">!! </span>':t.wPriority==='high'?'↑ ':'')+E(t.title)+'<small class="'+(r.done?'':urgent?'hot':r.ctrl?'amber':'')+'">'+lab+(tm?' · '+tm+' мин':'')+(t.wOrigin==='boss'?' · Поручение':'')+'</small></span>'+chev(ex),k,'wTask')+(ex?'<div class="edit">'+editor(t,r)+'</div>':'')+'</div>'
 }
 const list=a=>a.map(line).join('')
 function editor(t,r){
  const k=t.id
  if(t.study&&!r.done&&t.date===D()&&!closed(getDay(V(),t.date)))return ['Легко','С трудом','Забыто'].map((l,i)=>b('Rating',l,k+'|'+['easy','hard','lost'][i],'soft wide')).join('')
  if(r.done)return b('Reopen','Вернуть в работу',k,'soft wide')
  let h=t.wNote?hint(E(t.wNote)):''
  if(closed(getDay(V(),t.date)))return b('Now','Вернуть в текущий план',k,'soft wide')
  if(t.dueType==='range'&&t.wFrom>D())return h+hint('Начало · '+fmt(t.wFrom))+b('Edit','Изменить',k,'soft wide')
  if(t.date!==D()||t.backlog)return h+b('Now','В план на '+fmt(D()),k,'primary wide')+b('Menu','Изменить или перенести',k,'soft wide')
  if(r.ctrl)return h+hint(t.due?'Срок сдачи · '+fmt(t.due):'Ожидается ответ')+b('Receive','Получено',k,'primary wide')+b('Ping','Напомнить и назначить контроль',k,'soft wide')+b('Control','Перенести контроль',k,'soft wide')+b('Menu','Другие действия',k,'soft wide')
  if(['num','pct'].includes(r.type))h+=row('<b>Прогресс</b>',b('Minus','−',k)+'<b class="wVal">'+r.v+(r.type==='pct'?'%':' из '+r.max)+'</b>'+b('Plus','+',k))+'<input type="range" min="0" max="'+r.max+'" value="'+r.v+'" data-wrange="'+E(k)+'" aria-label="Прогресс">'
  if(r.steps)h+=r.steps.map((x,j)=>b('Step',(x.ok?'✓ ':'○ ')+E(x.name),k+'|'+j,'choice wide '+(x.ok?'on':''))).join('')
  let tm=fact(t)?.minutes||0
  return h+'<small>Затрачено сегодня · '+tm+' мин</small><div class="chips">'+[5,15,30,60,120].map(m=>b('Time',m>=60?m/60+' ч':m+' м',k+'|'+m,'choice '+(tm===m?'on':''))).join('')+b('Custom','Ещё',k,'choice')+'</div><div class="row">'+b('Finish',r.type==='free'?'Отметить работу':'Выполнить',k,'primary wide')+b('Menu','•••',k,'soft ico wide')+'</div>'
 }
 function directions(all,d){
  const roots=[...groups().filter(g=>!g.parent),{id:'',name:'Общие задачи',color:'#88bfff',symbol:3}]
  const active=roots.find(g=>g.id===picked)
  const tiles=roots.map((g,j)=>{
   const children=groups().filter(x=>g.id&&x.parent===g.id)
   const mine=t=>g.id?t.wGroup===g.id||children.some(x=>x.id===t.wGroup):!cgroup(t)
   const a=all.filter(mine),later=tasks().filter(t=>activeTask(t)&&mine(t)&&!all.includes(t)).length
   const urgent=a.filter(t=>t.due&&t.due<=d||t.wPriority==='urgent').length
   const state=a.length?'Активных · '+a.length:later?'Впереди · '+later:'Без задач'
   return '<div class="wTile '+(g===active?'chosen ':'')+(urgent?'alert':'')+'" style="--ink:'+color(g.color)+'">'+
    b('Group','<span class="emblem">'+I(icons[g.symbol??(j%4)]||'star',21)+'</span><b>'+E(g.name)+'</b><small>'+state+(urgent?' · ! '+urgent:'')+'</small>',g.id,'wPick')+
    b('Add',I('plus',18),g.id,'plus')+'</div>'
  }).join('')
  return '<div class="wTiles">'+tiles+'</div>'+(active?banner(active,all,roots.indexOf(active)):'')
 }
 function banner(g,a,idx){
  let k=g.id,children=groups().filter(q=>q.parent===k&&k),all=a.filter(t=>k?t.wGroup===k||children.some(x=>x.id===t.wGroup):!cgroup(t)),own=all.filter(t=>!k||t.wGroup===k)
  const later=tasks().filter(t=>activeTask(t)&&!a.includes(t)&&(k?t.wGroup===k:!cgroup(t))).sort((x,y)=>x.date.localeCompare(y.date))
  const pending=later.map(t=>b(t.countGoal||t.wordGoal?'Jump':'Edit',fmt(t.date)+' · '+E(t.title),t.id,'foot')).join('')
  let urgent=all.some(t=>t.due&&t.due<=actual()||t.wPriority==='urgent')
  return '<div class="wPanel '+(g.parent?'nest':'')+'" style="--c:'+color(g.color)+'"><div class="group">'+b('Group','<span class="emblem">'+I(icons[g.symbol??(idx%4)]||'star',23)+'</span><span class="fill"><b>'+E(g.name)+'</b><small>Активных · '+all.length+(urgent?'　<span class="hot">Срочно</span>':'')+'</small></span>'+chev(open.has(k)),k,'')+b('Add',I('plus'),k,'plus')+'</div>'+(open.has(k)?children.map((c,i)=>banner(c,a,i)).join('')+list(own)+(pending?fold('Впереди · '+later.length,pending,!all.length):'')+(!all.length&&!children.length&&!pending?b('Add','Добавить поручение',k,'foot'):''):'')+'</div>'
 }
 const doneList=a=>a.length?details('done','Выполнено за день · '+a.length,list(a)):''
 function page(){
  const d=actual(),a=plans(d),all=tasks().filter(t=>activeTask(t)&&!(t.dueType==='range'&&t.wFrom>d)&&(t.date<=d||t.wControl||t.dueType==='range'&&t.wFrom&&t.wFrom<=d||t.due&&remind(t)<=d||t.backlog)&&(!t.defer||t.defer<=d))
  const priority=t=>t.wPriority==='urgent'?2:t.wPriority==='high'?1:0
  all.sort((a,b)=>Number(!!b.pin)-Number(!!a.pin)||priority(b)-priority(a)||(a.due||'9999').localeCompare(b.due||'9999')||Number(b.wOrigin==='boss')-Number(a.wOrigin==='boss'))
  let nd=nextDay(V(),D()),w=W(),header='<div class="title"><h1>Работа</h1><div class="row">'+b('Stats',I('chart'),'','round')+b('Cal',I('cal'),d,'round')+b('Prefs',I('tune'),'','round')+'</div></div>'
  if(subview)return '<div class="wk">'+b('Back','‹ Работа','','link')+(subview==='calendar'?calendar():stats())+'</div>'
  const rail=upcoming(d,tasks().filter(activeTask),w,remind,b,I,upcomingSeries(V(),d))
  const sat=new Date(d).getUTCDay()===6&&new Date().getHours()>=13
  const p=projects().sort((x,y)=>Number(x.progress===100)-Number(y.progress===100)),pc=p.map(q=>{const linked=tasks().filter(t=>t.parent===key(q)),pct=linked.length?Math.round(linked.reduce((n,t)=>n+(done(t)?100:t.progress||0),0)/linked.length):q.progress
  return b('Project',row('<b>'+E(q.title)+'</b>','<span class="sub">'+pct+'%</span>')+'<div class="bar"><i style="width:'+pct+'%"></i></div>',q.id,'block')}).join('')
  return '<div class="wk">'+btn('nav','‹ Аспекты','areas','link')+header+(w.walk<5?b('Walk','Продолжить настройку · '+(w.walk+1)+' из 5',String(w.walk),'foot'):'')+(w.templates.some(t=>t.offer&&t.offer<=d)?b('Templates','Пора запустить проект по шаблону','','foot'):'')+'<div class="seg">'+b('Date','Сегодня · '+fmt(D()),'0',!next?'on':'')+b('Date',fmt(nd),'1',next?'on':'')+'</div><br><div class="grid"><div>'+hero(d,a)+rail+(sat?details('sat','Итоги недели',week(d),true):'')+'</div><div class="main">'+sec('Направления',b('Add',I('plus',17)+' Задача','','link'))+directions(all,d)+doneList(a.filter(done))+b('Busy','Текучка · '+busyLabel(),'','foot')+'</div><div class="aside">'+sec('Проекты',b('NewProject','+ Проект','','link'))+(pc?wrap(pc):'')+(w.templates.length?b('Templates','Шаблоны проектов','','foot'):'')+sec('Проверки',b('NewCheck','+ Проверка','','link'))+reviews()+wrap(b('Study','Изучение материала','','foot')+b('Sign','Значимое событие','','foot')+btn('areaTools','Ещё · AEON','','foot'))+fold('Связи NEXUS',treePanel('work'))+'</div></div></div>'
 }
 function remind(t){if(t.reminder)return t.reminder;let d=t.due,n=t.estimate?(t.estimate<=30?1:t.estimate<150?3:5):2
 for(let j=0;j<90&&n;j++){d=shift(d,-1);if(mode(V(),d)!=='off')n--}return d}
 function week(d){const a=tasks().filter(t=>t.date>=shift(d,-5)&&t.date<=d&&done(t)),future=tasks().filter(t=>!done(t)&&(t.date<=d||t.due&&t.due<=shift(d,8)))
 return hint('Закрыто за неделю · '+a.length)+future.map(t=>wide('Jump',E(t.title)+' · '+plus(t.wControl||t.due,'Без срока'),t.id)).join('')}
 function horizon(r,personal){
  if(!V().workDesk||closed(r.day)||r.date<W().start||r.date!==D())return personal
  let a=plans(r.date).filter(t=>t.id!==r.day?.quest&&(done(t)||!(t.wPriority==='urgent'||t.urgent||t.due&&t.due<=today()))),p=planStatus(V(),r.day,r.tasks,r.events).work
  const show=a.filter(activeTask)
  let x=wrap(list(show.slice(0,3))+(show.length>3?fold('Ещё · '+(show.length-3),list(show.slice(3))):'')+b('Busy','Текучка · '+busyLabel(),'','foot')+b('Add','+ Добавить поручение','@','foot')+doneList(a.filter(done)))
  let sum=p?hint(modes[p.md]+' · '+Math.round(p.points*10)/10+' из '+p.cap+' п. п. · '+p.minutes+' мин'):''
  return (a.length||mode(V(),r.date)!=='off'||p?.minutes?'<div class="wk">'+details('work','Работа · '+a.filter(activeTask).length,sum+x,true)+'</div>':'')+details('private','Личное',personal,true)
 }
 function mount(){
  const c=document.getElementById('dust');if(c)stars(c,true)
  document.querySelectorAll('.wPick').forEach(el=>el.setAttribute('aria-expanded',String(el.dataset.id===picked)))
  document.querySelectorAll('.wk .plus,.wk .round,.wk .ico').forEach(e=>e.setAttribute('aria-label',({wkAdd:'Добавить поручение',wkStats:'Статистика',wkCal:'Календарь',wkPrefs:'Настройки работы',wkMenu:'Действия'})[e.dataset.do]||'Действия'))
  if(c&&!W().walk&&!walk){walk=true;queueMicrotask(()=>{if(!document.querySelector('dialog[open]'))wizard(0)})}
 }
 function toggle(k){expanded=expanded===k?'':k;draw()
 if(expanded)requestAnimationFrame(()=>{let el=Array.from(document.querySelectorAll('.wk .wTask')).find(x=>x.dataset.id===k)?.parentElement
 if(el&&el.getBoundingClientRect().bottom>innerHeight-100)el.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})})}
 A.wkToggle=toggle
 A.wkGroup=k=>{
  if(groups().find(g=>g.id===k)?.parent)open.has(k)?open.delete(k):open.add(k)
  else{picked=picked===k?null:k;open.add(k)}
  remember();draw()
 }
 A.wkDate=k=>{next=k==='1';expanded='';draw()}
 A.wkBack=()=>{subview='';draw()}
 A.wkLegacy=k=>A.done(k)
 A.wkJump=k=>{let t=get(k);if(!t)return;if(done(t))return A.event(fact(t).id);if(t.date>D()&&t.date!==nextDay(V(),D()))return A.wkCal(t.date);close();expanded=k;picked=cgroup(t)?.parent||cgroup(t)?.id||'';open.add(picked);open.add(t.wGroup||'');open.add(cgroup(t)?.parent||'');subview='';next=t.date===nextDay(V(),D());nav('area','work');Array.from(document.querySelectorAll('.wTask')).find(x=>x.dataset.id===k)?.scrollIntoView({block:'center'})}
 function update(k,fn,feedback='',rev=false){let t=get(k);editable(t);commit(v=>fn(get(k,v),v),feedback,rev)}
 function setProgress(k,val){
  update(k,(t,v)=>{let r=data(t);val=Math.min(r.max,Math.max(0,+val));t.wCount=val;t.progress=Math.round(val*100/r.max);if(!val&& !fact(t)?.minutes){v.events=v.events.filter(e=>e.wRef!==k);t.workActive=false}else writeWork(v,t,fact(t)?.minutes||0,false)})
 }
 document.addEventListener('input',e=>{let k=e.target.dataset.wrange;if(!k)return;let r=data(get(k));r.v=+e.target.value;let el=e.target.closest('.wWrap');el.querySelector('.wVal').textContent=r.v+(r.type==='pct'?'%':' из '+r.max);el.querySelector('.ring').outerHTML=ring(r)})
 document.addEventListener('change',e=>{let k=e.target.dataset.wrange;if(k)try{setProgress(k,e.target.value)}catch(x){draw();fail(x)}})
 A.wkPlus=k=>setProgress(k,data(get(k)).v+1)
 A.wkMinus=k=>setProgress(k,data(get(k)).v-1)
 A.wkStep=x=>{let [k,j]=x.split('|');update(k,(t,v)=>{t.steps[j].ok=!t.steps[j].ok;t.progress=Math.round(100*data(t).v/t.steps.length);writeWork(v,t,fact(t)?.minutes||0,false)})}
 A.wkTime=x=>{let [k,m]=x.split('|');update(k,(t,v)=>writeWork(v,t,+m,false))}
 A.wkCustom=k=>modal('Затрачено сегодня',num('Всего минут','tm',fact(get(k))?.minutes||0,1440,0,true),f=>A.wkTime(k+'|'+f.tm))
 function complete(k,m,done=true){
  update(k,(t,v)=>{if(done)t.steps?.forEach(q=>q.ok=true);writeWork(v,t,m,done);if(t.redo&&done)v.events.find(e=>e.task===t.id).wAgain=true
   if(t.series&&m){let r=v.workDesk.series.find(r=>r.id===t.series);if(r)r.minutes=m}
   if(done&&t.study){let gap=[1,3,7,30,90],j=t.studyIndex||0;modalRepeat(v,t,gap,j)}
   expanded=''},done?'Выполнено':'Вклад сохранён',true)
 }
 function finish(k,force=false){let t=get(k);editable(t)
  let m=fact(t)?.minutes||W().series.find(r=>r.id===t.series)?.minutes,done=t.wType!=='free'||force
  if(m)return complete(k,m,done)
  modal('Затрачено сегодня','<div class="wk"><div class="chips">'+[5,15,30,60,120].map(m=>b('QuickTime',m+' мин',k+'|'+m+'|'+Number(done),'choice')).join('')+'</div></div>'+num('Или указать минуты','tm','',1440),f=>complete(k,+f.tm,done),done?'Завершить':'Сохранить')
 }
 A.wkFinish=k=>finish(k)
 A.wkQuickTime=x=>{let[k,m,y]=x.split('|');complete(k,+m,!!+y)}
 A.wkForce=k=>finish(k,true)
 A.wkReopen=k=>{let t=get(k);if(tasks().some(x=>x.redoOf===k&&!done(x)))return toast('Доработка уже запланирована');commit(v=>{let copy={...t,id:id(),date:D(),redo:true,redoOf:k,progress:0,wCount:0,workActive:false,steps:t.steps?.map(s=>({...s,ok:false}))};v.tasks.push(copy);if(t.wReport)v.workDesk.checks.find(c=>c.id===t.wReport).stage='report';expanded=copy.id},'Открыто на доработку',true)}
 function add(g='',date=actual(),t=null,project='',test=''){
  if(g==='@'){g='';date=D()}
  let old=t?.parent||project
  modal(t?'Изменить задачу':'Новая задача',title('name',t?.title)+grselect(t?.wGroup||g)+dateField('due',t?.due||'','Срок')+
  select('Приоритет','priority',[['normal','Обычный'],['high','Высокий'],['urgent','Срочно']],t?.wPriority||'normal')+
  '<p id="wPlanDate" class="hint"></p>'+
  fold('Подробности',select('Тип срока','dueType',[['soft','Ориентир'],['hard','Строгий'],['exact','Точная дата'],['range','Период']],t?.dueType||'soft')+dateField('from',t?.dueType==='range'?t.wFrom:'','Начало периода')+
   dateField('date',t?.date||date,'Когда выполнить',true)+
   select('Проект','parent',[['','Без проекта'],...projects().map(p=>[key(p),p.title])],old)+
   select('Проверка','test',[['','Без проверки'],...W().checks.map(c=>[c.id,c.name])],t?.test||test)+
   dateField('reminder',t?.reminder,'Напомнить в Работе')+num('Оценка времени, мин','estimate',t?.estimate||'',1440)+
   select('Источник','origin',[['','Без отметки'],['boss','Руководство'],['regular','Обязанность'],['self','Инициатива']],t?.wOrigin||'')+
   (t?'':select('Измерять прогресс','tracking',types,'one')+'<div id="wExtra"></div>'+select('Повтор','freq',[['','Один раз'],['daily','По рабочим дням'],['week','Раз в неделю'],['1','Раз в месяц'],['3','Раз в квартал'],['6','Раз в полгода'],['12','Раз в год']],'')+check('already','Уже выполнено')+num('Фактически затрачено, мин','tm','',1440))+
   textarea('note',t?.wNote||'','Заметка')+(!t?check('again','Сохранить и добавить ещё'):'')
  ),f=>{
   if(!f.name.trim())throw Error('Не указано название задачи.')
   if(f.dueType!=='soft'&&!f.due)throw Error('Срок не указан.')
   if(f.dueType==='exact')f.date=f.due
   if(f.dueType==='range'){
    if(!f.from||f.from>f.due)throw Error('Начало периода должно быть не позже срока.')
    if((f.date<f.from||f.date>f.due)&&!(t&&t.date===f.date&&t.wFrom===f.from&&t.due===f.due))throw Error('Дата выполнения должна приходиться на выбранный период.')
   }else delete f.from
   if(f.due&&f.due<f.date&&(!t||t.due!==f.due||f.date!==t.date))throw Error('Срок раньше даты выполнения. Возможна ошибка в месяце или годе.')
   if(!f.date||closed(getDay(V(),f.date))||f.date<D()&&f.date!==t?.date)throw Error('Доступен только открытый или будущий день.')
   if(f.reminder&&f.due&&f.reminder>f.due)throw Error('Напоминание позже срока. Нужно проверить даты.')
   if(f.reminder&&f.reminder<D()&&f.reminder!==t?.reminder)throw Error('Дата напоминания уже прошла. Возможна ошибка в месяце или годе.')
   if(f.already&&f.date>D())throw Error('Для результата выбрать сегодняшний день.')
   if(t&&fact(t)&&f.date!==t.date)throw Error('Для переноса начатого дела использовать «Отложить».')
   commit((v,w)=>{
    let a=t?get(t.id,v):makeTask(f.name.trim(),f.date,{wType:f.tracking,wMax:f.tracking==='num'?+f.max||10:undefined,wExplicit:true})
    let parent=f.parent||f.g||(t?.parent&&t.parent!==t.wGroup&&!projects().some(p=>key(p)===t.parent)?t.parent:undefined)
    if(t&&a.date!==f.date){
     const day=getDay(v,a.date)
     if(day?.quest===a.id)delete day.quest
    }
    Object.assign(a,{title:f.name.trim(),wGroup:f.g,parent,wPriority:f.priority,wFrom:f.from,dueType:f.dueType,wStrict:f.dueType==='hard',wOrigin:f.origin,due:f.due||undefined,reminder:f.reminder,estimate:+f.estimate,wNote:f.note,date:f.date,test:f.test})
    if(!t){
     if(f.tracking==='steps'){a.steps=f.steps.split('\n').map(n=>n.trim()).filter(Boolean).map(name=>({name,ok:false}));if(!a.steps.length)throw Error('Каждый этап указывается с новой строки.')}
     if(f.freq){a.series=id();w.series.push({id:a.series,title:a.title,g:f.g,start:f.date,freq:f.freq,strict:a.wStrict,example:structuredClone(a)})}
     v.tasks.push(a);if(f.already){a.unplanned=true;writeWork(v,a,+f.tm,true)}
    }
    picked=w.groups.find(x=>x.id===f.g)?.parent||f.g;open.add(picked);open.add(f.g);open.add(w.groups.find(x=>x.id===f.g)?.parent||'');expanded=''
   },'Сохранено');if(f.again)add(f.g,f.date,null,f.parent,f.test)
  })
  const form=document.getElementById('form'),els=form.elements
  let chosen=!!t&&t.date!==t.wFrom
  const initialDate=els.date.value
  function visible(el,yes){
   if(!el)return
   el.disabled=!yes
   el.closest('label').hidden=!yes
  }
  function dates(){
   const range=els.dueType.value==='range',exact=els.dueType.value==='exact'
   visible(els.from,range)
   visible(els.date,!exact)
   visible(els.tm,!!els.already?.checked)
   if(!range&&!chosen)els.date.value=initialDate
   if(range&&els.from.value&&(!chosen||els.date.value<els.from.value)&&!(t&&t.wFrom===els.from.value&&t.date===els.date.value)){
    els.date.value=els.from.value<D()?D():els.from.value
   }
   const k=exact?els.due.value:els.date.value
   document.getElementById('wPlanDate').textContent=k?'В плане · '+fmt(k,'long')+' '+k.slice(0,4):'Указать дату'
  }
  els.date.onchange=()=>{chosen=true;dates()}
  for(const el of [els.dueType,els.from,els.due,els.already])if(el)el.onchange=dates
  dates()
  let field=document.querySelector('#form select[name=tracking]')
  if(field)field.onchange=()=>document.getElementById('wExtra').innerHTML=field.value==='steps'?textarea('steps','','Каждый этап с новой строки'):field.value==='num'?num('Всего единиц','max',10,999,1,true):''
 }
 A.wkAdd=g=>add(g)
 A.wkEdit=k=>add('',actual(),get(k))
 A.wkMenu=k=>{let t=get(k);modal(t.title,(t.wType==='free'?wide('Force','Завершить задачу',k):'')+wide('Edit','Изменить задачу',k)+wide('Pin',t.pin?'Открепить':'Закрепить',k)+wide('Control','На контроль',k)+wide('Delay','Отложить',k)+wide('Note','Заметки',k)+wide('Remove','Отменить задачу',k))}
 A.wkNote=k=>{let t=get(k);modal('Заметки',hint(E(t.wNote||''))+(t.wNotes||[]).map(n=>hint(E(n.date+' · '+n.text))).join('')+textarea('text','','Добавить'),f=>commit(v=>{if(f.text.trim())(get(k,v).wNotes??=[]).push({text:f.text,date:D()})},'Сохранено'))}
 A.wkPin=k=>commit(v=>get(k,v).pin=!get(k,v).pin,'Порядок обновлён',true)
 A.wkRemove=k=>commit(v=>{let t=get(k,v);t.state='cancelled';let d=getDay(v,t.date);if(d?.quest===k)delete d.quest;if(t.wReport)v.workDesk.checks.find(c=>c.id===t.wReport).stage='speak'},'Задача отменена',true)
 function move(k,d,reason){
  if(get(k).dueType==='range'&&get(k).wFrom>d)throw Error('Дата раньше начала периода.')
  if(closed(getDay(V(),d)))throw Error('Этот день уже закрыт')
  commit(v=>{let t=get(k,v)
   if(t.date!==d){
    let old=getDay(v,t.date)
    if(closed(old)){t.wTransferred=true}
    if(!closed(old)) {if(old?.quest===k)delete old.quest;t.state='moved';t.to=d}
    let copy={...t,from:t.id,root:t.root||t.id,date:d,id:id(),workActive:false,baseProgress:t.progress||0};delete copy.state;delete copy.to;delete copy.wTransferred
    v.tasks.push(copy);t=copy
   }
   t.backlog=false;t.defer=reason==='delay'?d:null;t.wControl=reason==='control'?d:null;t.wExplicit=true;expanded=''
  },'План обновлён',true)
 }
 A.wkNow=k=>{next=false;move(k,D(),'')}
 A.wkDelay=k=>modal('Отложить',dateField('d',nextDay(V(),D()),'Вернуть в план',true)+hint('Срок сдачи не изменится.'),f=>move(k,f.d,'delay'))
 A.wkReceive=k=>update(k,t=>{t.wControl=null;t.workActive=true},'Ответ получен',true)
 A.wkControl=k=>modal('На контроль',dateField('d',D(),'Следующий контроль',true)+hint('Срок сдачи не изменится.'),f=>{if(f.d<D())throw Error('Нужна будущая дата');if(get(k).due&&f.d>get(k).due)throw Error('Дата контроля позже срока. Сначала уточнить срок.');move(k,f.d,'control')})
 A.wkPing=k=>modal('Напоминание',dateField('d',nextDay(V(),D()),'Следующий контроль',true),f=>{let t=get(k);if(f.d<=D())throw Error('Нужна дата после сегодняшней')
   commit(v=>{let q=get(k,v);(q.wNotes??=[]).push({date:D(),text:'Отправлено напоминание'});q.wControl=q.due&&q.due<f.d&&q.due>D()?q.due:f.d;q.workActive=true;let dy=getDay(v,D());if(dy)dy.workPresent=true;expanded=''},'Контроль перенесён',true)})
 const busy=()=>V().events.find(e=>e.wBusy&&e.date===D())
 const busyLabel=()=>busy()?busy().minutes+' мин':'добавить'
 A.wkBusy=()=>{let e=busy();modal('Текучка',hint('Только дела, не учтённые отдельно. Одно мелкое поручение — 10 минут.')+select('Способ','mode',[['m','Минуты'],['n','Количество дел']],e?.count?'n':'m')+num('Объём','amount',e?.count||e?.minutes||0,1440,0,true),f=>{
   if(closed(getDay(V(),D())))throw Error('Этот день уже закрыт.')
   let count=f.mode==='n'?+f.amount:0,m=count*10||+f.amount;if(m>1440)throw Error('Больше суток')
   commit(v=>{let old=v.events.find(x=>x.id===e?.id);if(!m){if(old)v.events.splice(v.events.indexOf(old),1);return}
   Object.assign(old||event(v,D(),'Текучка'),{minutes:m,count,wBusy:true})},'Текучка обновлена',true)})
   document.querySelector('#form select').onchange=()=>document.querySelector('#form input[name=amount]').value=0}
 function wizard(j){
  if(j===5)return commit((v,w)=>w.walk=5,'Работа настроена')
  let xs=[['Направления','Рекомендуются условные названия. Нажатие на карточку открывает прогресс. Свайп вправо открывает результат, влево — действия.','Groups'],['График','Рабочая неделя настраивается отдельно. По умолчанию суббота сокращённая, воскресенье свободно.','Week'],['Регулярные дела','В новой задаче открыть «Подробности» и выбрать повтор.','Add'],['Поручения','Перенести дела из блокнота. Существующие задачи без направления видны в общих.','Add'],['Проверки и дежурства','Внести проверку или выбрать в календаре дату заступления.','NewCheck']]
  let [n,txt,a]=xs[j]
  modal((j+1)+' из 5 · '+n,hint(txt)+wide('SetupAct',n,String(j))+(j===4?wide('Cal','Календарь',D()):'')+wide('Walk',j===4?'Завершить':'Дальше',String(j+1))+wide('Walk','Пропустить настройку','5'))
 }
 A.wkSetupAct=k=>{commit((v,w)=>w.walk=+k+1);[A.wkGroups,A.wkWeek,A.wkAdd,A.wkAdd,A.wkNewCheck][+k]('')}
 A.wkWalk=k=>wizard(+k)
 A.wkBackup=()=>{let raw=localStorage.getItem('aeon.before-work.1');if(!raw)throw Error('Копия ещё не создавалась');download(decode(JSON.parse(raw)))}
 A.wkPrefs=()=>modal('Работа',wide('Groups','Направления')+wide('Week','Рабочая неделя')+wide('Rules','Регулярные обязанности')+btn('intervals','Отпуск и командировки','','secondary fill')+wide('Stats','Статистика')+wide('Walk','Пошаговая настройка','0')+(localStorage.getItem('aeon.before-work.1')?wide('Backup','Скачать копию до обновления'):'')+hint('Свайп вправо — результат, влево — действия. Удержание закрепляет задачу.'))
 A.wkGroups=()=>modal('Направления',groups().map(g=>wide('Dir',(g.parent?'↳ ':'')+E(g.name),g.id)).join('')+wide('Dir','+ Новое направление'))
 A.wkDir=k=>{
  let g=groups().find(q=>q.id===k),idx=groups().length
  modal('Направление',title('name',g?.name||'')+select('Вложить в','parent',[['','Верхний уровень'],...groups().filter(q=>!q.parent&&q.id!==k).map(q=>[q.id,q.name])],g?.parent||'')+field('Цвет','color',g?.color||colorset[idx%6],'color')+select('Символ','icon',['Слои','Орбита','Кристалл','Звезда'],g?.symbol??idx%4)+num('Порядок','order',g?.order??idx+1,999)+(g?check('hide','Архивировать'):''),
   f=>{if((f.hide||f.parent)&&groups().some(q=>k&&q.parent===k))throw Error('Сначала переместить поднаправления')
    commit((v,w)=>{let o=w.groups.find(q=>q.id===k),node=v.events.find(e=>key(e)===k)
     if(!o){node=event(v,D(),f.name,{kind:'topic',weight:0,scoped:true});o={id:key(node)};w.groups.push(o)}
     Object.assign(o,{name:f.name.trim(),color:f.color,symbol:+f.icon,parent:f.parent,order:+f.order,hidden:!!f.hide})
     if(node)Object.assign(node,{title:o.name,parent:f.parent||undefined})
     w.groups.sort((a,b)=>a.order-b.order);open.add(o.id);open.add(o.parent)
    },'Направление сохранено');A.wkGroups()})
 }
 A.wkWeek=()=>modal('Рабочая неделя',['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map((l,i)=>select(l,'d'+i,['Выходной','Полный','Сокращённый'],W().week[i])).join(''),f=>commit((v,w)=>{w.week=w.week.map((_,j)=>+f['d'+j]);if(!w.week.some(Boolean))throw Error('Нужен хотя бы один рабочий день')},'График сохранён'))
 A.wkRules=()=>modal('Регулярные обязанности',W().series.map(r=>wide('Rule',E(r.title)+(r.disabled?' · Возобновить':' · Приостановить'),r.id)).join('')+wide('Add','+ Добавить задачу')+btn('habits','Другие расписания','','secondary fill'))
 A.wkRule=k=>commit((v,w)=>{let r=w.series.find(r=>r.id===k);r.disabled=!r.disabled},'Расписание обновлено',true)
 function calendar(){
  const d=date(cal),y=d.getFullYear(),m=d.getMonth(),off=(new Date(y,m,1).getDay()+6)%7,days=new Date(y,m+1,0).getDate(),by=k=>tasks().filter(t=>[t.date,t.due,t.wControl,t.reminder,t.dueType==='range'&&t.wFrom].includes(k)),checks=k=>W().checks.filter(c=>c.date===k)
  let out=''
  for(let i=1;i<=days;i++){let k=cal.slice(0,8)+String(i).padStart(2,'0'),md=mode(V(),k)
   let hues=[...new Set(by(k).map(t=>color(cgroup(t)?.color)))]
   if(checks(k).length)hues.unshift('#ffb38d')
   if(['in','out'].includes(md))hues.unshift('#fff')
   if(W().series.some(r=>!r.disabled&&repeatMatches(r,k)))hues.push('#73e3c9')
   out+=b('Cal',i+'<span class="dot">'+hues.slice(0,3).map(c=>'<i style="background:'+c+'"></i>').join('')+'</span>',k,k===cal?'sel':md==='off'?'mut':'')
  }
  const a=by(cal)
  return wrap('<div class="padded">'+row(b('Month','‹','-1'),'<h2>'+d.toLocaleDateString('ru',{month:'long',year:'numeric'})+'</h2>'+b('Month','›','1'))+'<div class="calendar">'+['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(x=>'<small>'+x+'</small>').join('')+'<i></i>'.repeat(off)+out+'</div></div>')+sec(fmt(cal,'long'),b('OnDate','+ Задача',cal,'link'))+wrap(b('Exception',modes[mode(V(),cal)]+' · изменить',cal,'foot')+list(a)+checks(cal).map(c=>b('Check',E(c.name),c.id,'foot')).join('')+W().series.filter(r=>!r.disabled&&repeatMatches(r,cal)&&!a.some(t=>t.series===r.id)).map(r=>hint(E(r.title)+' · по расписанию')).join(''))+btn('intervals','Отпуск и командировки','','link')
 }
 A.wkCal=d=>{close();cal=d||D();subview='calendar';draw()}
 A.wkMonth=n=>{let d=date(cal);d.setDate(1);d.setMonth(d.getMonth()+Number(n));A.wkCal(d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-01')}
 A.wkOnDate=d=>add('',d)
 A.wkException=d=>{let w=W(),prev=w.duties.includes(shift(d,-1)),old=prev?shift(d,-1):d
 modal(fmt(d,'long'),select('Режим','mode',[['','По расписанию'],['0','Выходной'],['1','Полный'],['2','Сокращённый'],['d',prev?'Сдача дежурства':'Заступить на сутки']],w.duties.includes(old)?'d':String(w.exceptions[d]??''))+hint('Заступление вечером, сдача на следующий день.'),f=>commit((v,w)=>{
 if(closed(getDay(v,d))||prev&&closed(getDay(v,old)))throw Error('День уже закрыт')
 w.duties=w.duties.filter(k=>k!==old);delete w.exceptions[d]
 if(f.mode==='d'){if(w.duties.includes(shift(old,1)))throw Error('Дежурства пересекаются');w.duties.push(old)}else if(f.mode!=='')w.exceptions[d]=+f.mode
 },'Календарь обновлён',true))}
 A.wkNewProject=()=>modal('Новый проект',title('name')+dateField('due','','Общий срок')+grselect(),f=>commit((v,w)=>{
 const q=event(v,D(),f.name,{kind:'project',progress:0,weight:0,parent:f.g||undefined,wDue:f.due})
 if(projects().some(x=>key(x)===key(q)))throw Error('Такой проект уже есть')
 },'Проект создан'))
 A.wkProject=k=>{let p=projects().find(x=>x.id===k),a=tasks().filter(t=>t.parent===key(p))
 modal(p.title,(p.wDue?hint('Срок · '+fmt(p.wDue)):'')+a.map(t=>wide('Jump',(done(t)?'✓ ':'')+E(t.title),t.id)).join('')+wide('Attach','+ Задача',k)+wide('Template','Сохранить шаблон',k)+(!p.ongoing&&p.progress!==100?wide('CloseProject','Подтвердить завершение проекта',k):'')+hint('История проекта и фиксация результата доступны в «Связях NEXUS».'))}
 A.wkCloseProject=k=>{
 let p=projects().find(x=>x.id===k)
 if(tasks().some(t=>t.parent===key(p)&&!done(t)))throw Error('Остались открытые задачи проекта')
 commit(v=>event(v,D(),p.title,{kind:'project',aspects:p.aspects,progress:100,weight:0,parent:p.parent,wDue:p.wDue}),'Проект завершён',true)
 }
 A.wkAttach=k=>add('',actual(),null,key(projects().find(x=>x.id===k)))
 A.wkTemplate=k=>{let p=projects().find(x=>x.id===k),a=tasks().filter(t=>t.parent===key(p))
 if(!a.length)throw Error('Сначала добавить задачи')
 modal('Шаблон',title('name',p.title)+dateField('offer','','Предложить снова'),f=>commit((v,w)=>w.templates.push({id:id(),title:f.name,offer:f.offer,items:a.map(t=>({title:t.title,wGroup:t.wGroup,wType:t.wType,wMax:t.wMax,steps:t.steps?.map(s=>({name:s.name,ok:false})),offset:t.due?Math.round((Date.parse(t.due)-Date.parse(t.date))/86400000):null}))}),'Шаблон сохранён'))}
 A.wkTemplates=()=>modal('Шаблоны',W().templates.map(t=>wide('Launch',E(t.title),t.id)).join(''))
 A.wkLaunch=k=>{let o=W().templates.find(x=>x.id===k)
 modal('Новый проект',title('name',o.title.slice(0,72)+' · '+fmt(actual()))+dateField('d',actual(),'Начало',true)+o.items.map((t,i)=>field('Задача '+(i+1),'t'+i,t.title,'text','maxlength="90"')+(t.wMax?num('Объём','m'+i,t.wMax,999,1):'')+dateField('due'+i,t.offset==null?'':shift(actual(),t.offset),'Срок')).join('')+hint('Очистить название ненужной задачи.'),f=>commit((v,w)=>{
 let p=event(v,D(),f.name,{kind:'project',progress:0,weight:0});if(projects().some(q=>key(q)===key(p)))throw Error('Такой проект уже существует')
 o.items.forEach((t,i)=>{if(f['t'+i].trim())v.tasks.push(makeTask(f['t'+i],f.d,{...structuredClone(t),title:f['t'+i].trim(),parent:key(p),due:f['due'+i]||undefined,wMax:+f['m'+i]||t.wMax}))});w.templates.find(t=>t.id===k).offer=''
 },'Проект создан'))}
 const stages={prep:'Подготовка',live:'Проведение',result:'Результаты',fix:'Устранение',speak:'Доложить',report:'Отчёт',done:'Завершена'}
 function reviews(){
  let list=W().checks.filter(c=>c.stage!=='done'),past=W().checks.filter(c=>c.stage==='done')
  const block=c=>b('Check','<div class="eyebrow">Уровень '+['','I','II','III','IV','V'][c.level]+' · '+fmt(c.date)+'</div><h3>'+E(c.name)+'</h3><div class="sub">'+stages[c.stage]+(c.stage==='fix'?' · '+c.n+' из '+c.max:c.stage==='prep'?' · '+c.p+'%':'')+'</div>',c.id,'block')
  return (list.length?wrap(list.map(block).join('')):'')+(past.length?details('past','Завершённые · '+past.length,wrap(past.map(block).join(''))):'')
 }
 A.wkNewCheck=()=>modal('Проверка',title('name')+dateField('d',actual(),'Дата',true)+select('Вид','kind',[['planned','Плановая'],['annual','Годовая'],['surprise','Внезапная']],'planned')+select('Уровень','level',['I','II','III','IV','V'],0),f=>commit((v,w)=>w.checks.push({id:id(),date:f.d,name:f.name,level:1+ +f.level,kind:f.kind,p:0,n:0,stage:f.kind==='surprise'?'live':'prep'}),'Проверка добавлена'))
 A.wkCheck=k=>{
  let c=W().checks.find(c=>c.id===k),z=c.stage,linked=tasks().filter(t=>t.test===k||t.wReport===k)
  let extra=linked.map(t=>wide('Jump',(done(t)?'✓ ':'')+E(t.title),t.id)).join('')+wide('CheckAdd','+ Связанная задача',k)
  let html=hint(fmt(c.date,'long')+' · '+stages[z]+(c.ok!=null?(c.ok?' · Удовлетворительно':' · Неудовлетворительно'):''))+
  (z==='prep'?field('Готовность, %','p',c.p,'range','min="0" max="100"')+check('live','Проверка началась'):z==='live'?select('Результат','result',[['yes','Удовлетворительно'],['no','Неудовлетворительно']],'yes')+num('Количество замечаний','max',0,999,0,true)+dateField('due','','Устранить до'):z==='fix'?hint('Срок · '+plus(c.due,'не указан'))+field('Устранено из '+c.max,'n',c.n,'range','min="0" max="'+c.max+'"')+num('Минут за сегодня','tm',V().events.find(e=>e.wInspect===k&&e.date===D())?.minutes||0,1440):z==='speak'?wide('Speak','Доложено устно',k)+wide('Report','Подготовить отчёт',k):'')
  modal(c.name,html+(z==='done'?'':extra),['prep','live','fix'].includes(z)?f=>{
   commit((v,w)=>{let q=w.checks.find(x=>x.id===k)
    if(z==='prep'){q.p=+f.p;if(f.live)q.stage='live'}
    if(z==='live'){q.ok=f.result==='yes';q.max=+f.max;q.due=f.due;q.stage=q.max?'fix':'done';if(!q.max)q.finish=D()
     event(v,D(),q.name,{type:'check',weight:Math.min(4,Math.ceil(q.level/2)+(q.ok?1:0)),note:q.ok?'Удовлетворительно':'Неудовлетворительно'})}
    if(z==='fix'){q.n=+f.n;if(q.n===q.max)q.stage='speak'
     let e=v.events.find(e=>e.wInspect===k&&e.date===D());if(+f.tm||e)Object.assign(e||event(v,D(),('Замечания · '+q.name).slice(0,90)),{minutes:+f.tm,wInspect:k,wRef:'check-'+k,type:'check'})}
   },'Проверка обновлена');if(W().checks.find(c=>c.id===k).stage==='speak')A.wkCheck(k)
  }:null)
  let el=document.querySelector('#form input[type=range]');if(el){let o=document.createElement('output');el.after(o);el.oninput=()=>o.textContent=el.value+(z==='prep'?'%':' из '+c.max);el.oninput()}
 }
 A.wkCheckAdd=k=>add('',actual(),null,'',k)
 A.wkSpeak=k=>commit((v,w)=>{let c=w.checks.find(x=>x.id===k);c.stage='done';c.finish=D();event(v,D(),('Устный доклад · '+c.name).slice(0,90),{type:'check'})},'Проверка завершена',true)
 A.wkReport=k=>commit((v,w)=>{let c=w.checks.find(x=>x.id===k);c.stage='report'
 if(!v.tasks.some(t=>t.wReport===k&&!t.state))v.tasks.push(makeTask(('Отчёт · '+c.name).slice(0,90),D(),{wType:'pct',wReport:k,due:c.due||undefined}))},'Отчёт в плане',true)
 A.wkSign=()=>A.areaAward('work')
 function modalRepeat(v,t,seq,j){const n=t.studyRating==='easy'?Math.min(4,j+1):t.studyRating==='hard'?Math.max(0,j-1):0;v.tasks.push(makeTask(t.title,shift(D(),seq[n]),{study:true,studyIndex:n,wGroup:t.wGroup,parent:t.parent}))}
 A.wkStudy=()=>modal('Изучение материала',title('name')+num('Затрачено минут','tm','',1440,1,true)+grselect()+check('repeat','Запоминать и повторять'),f=>commit(v=>{
 event(v,D(),f.name,{minutes:+f.tm,wRef:id(),parent:f.g||undefined,quality:'read'})
 if(f.repeat)v.tasks.push(makeTask(('Повторить · '+f.name).slice(0,90),nextDay(v,D()),{study:true,studyIndex:0,wGroup:f.g,parent:f.g||undefined}))
 },'Записано'))
 A.wkRating=x=>{let [k,rating]=x.split('|');update(k,(t,v)=>{t.studyRating=rating;writeWork(v,t,fact(t)?.minutes||5,true);modalRepeat(v,t,[1,3,7,30,90],t.studyIndex);expanded=''},'Повторение учтено',true)}
 A.wkStats=()=>{close();subview='stats';draw();window.scrollTo(0,0)}
 A.wkPeriod=k=>{period=k;draw()}
 function stats(){
  return sec('Статистика')+'<div class="seg">'+['week','month','quarter','year'].map((x,i)=>b('Period',['Неделя','Месяц','Квартал','Год'][i],x,x===period?'on':'')).join('')+'</div>'+analytics(V(),M(),D()>today()?today():D(),period,b,I,fold)
 }
 function closeFields(r){
  if(!V().workDesk||r.date<W().start)return ''
  let p=planStatus(V(),r.day,r.tasks,r.events).work
  return (p?.cap&&!p.present&&p.md!=='out'?check('worked','Рабочий день отработан'):'')+(['in','out'].includes(p?.md)?check('shiftDone',p.md==='in'?'Заступление состоялось':'Дежурство сдано',true)+(p.md==='out'?select('Нагрузка','load',['Не указана','Спокойная','Обычная','Напряжённая','Экстремальная'],0):''):'')+late(r).map((t,i)=>select(t.title+' · срок '+fmt(t.due),'late'+i,[['','Без отметки'],['external','Внешние обстоятельства'],['priority','Смена приоритетов'],['moved','Официальный перенос'],['own','Личная ошибка · −3 п. п.']],t.wControl?'external':'')).join('')
 }
 function late(r){return tasks().filter(t=>t.wStrict&&t.due&&t.due<=r.date&&t.penalized!==t.due&&!done(t)&&t.date<=r.date)}
 function collect(f,r,closing){
  if(!V().workDesk||r.date<W().start)return
  closing.workPresent=!!(r.day.workPresent||f.worked);closing.workDuty=!!f.shiftDone;closing.workLoad=+f.load||0
  closing.workLate=late(r).map((t,i)=>({id:t.id,due:t.due,why:f['late'+i]})).filter(x=>x.why)
  closing.workErrors=closing.workLate.filter(x=>x.why==='own').length
 }
 let drag,stop=0
 document.addEventListener('pointerdown',e=>{let el=e.target.closest('.wk .wTask');if(!el)return;let k=el.dataset.id
 drag={el,k,x:e.clientX,y:e.clientY,dx:0,t:setTimeout(()=>{if(drag){stop=Date.now()+500;drag=null;try{A.wkPin(k)}catch(e){fail(e)}}},600)}
 el.setPointerCapture(e.pointerId)})
 document.addEventListener('pointermove',e=>{if(!drag)return;let x=e.clientX-drag.x,y=e.clientY-drag.y;if(Math.abs(x)+Math.abs(y)>8)clearTimeout(drag.t)
 if(Math.abs(x)>Math.abs(y)&&Math.abs(x)>8){drag.dx=x;drag.el.style.transform='translateX('+Math.max(-110,Math.min(110,x))+'px)'}})
 function end(e){if(!drag)return;let {el,k,dx,t}=drag;clearTimeout(t);drag=null;el.style.transform='';if(e.type==='pointercancel'||Math.abs(dx)<55)return;stop=Date.now()+350
 try{let q=get(k);if(done(q))return toggle(k);if(dx<0)A.wkMenu(k);else if(data(q).type==='one'&&!q.wControl&&q.date===D())finish(k);else{expanded=k;draw()}}catch(x){fail(x)}}
 document.addEventListener('pointerup',end);document.addEventListener('pointercancel',end)
 document.addEventListener('click',e=>{if(Date.now()<stop&&e.target.closest('.wk .wTask')){e.stopImmediatePropagation();e.preventDefault()}},true)
 return {page,horizon,mount,closeFields,collect,reset(){subview='';next=false;picked=null},add}
}
