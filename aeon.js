import {families,normal,colors,occasion} from './celestial-engine.js'
import {valley,weatherNames,months,forecast,forgetWeather,syncSky} from './atmosphere.js'
import {helios} from './helios.js'
import {rest} from './rest.js'
import {milestones} from './rest-core.js'
import {cookbook} from './cookbook.js'
import {cinema,artists} from './cinema.js'
import {systemProject,organize,releases} from './releases.js'
import {charge,freeCost,wordEntry,setCost,remember as recallCost,suggestions,applyGroup} from './connections.js'
import {workspace} from './work.js'
import {carry,schedule,mode as workMode} from './work-core.js'
import {signature,sealCard,drawSeal,explore,missingSeals} from './signature.js'
import {playPeriod,present} from './film.js'
import {sunrise,calm,changes,fragment} from './dawn.js'
import {projected} from './engine.js'
import {medal,collection,tint,inspect} from './medals.js'
import {recap,days} from './link-recap.js'
import {operations,undoOperation,retrospective,handled,relatedWork} from './link-book.js'
import {fetchTimeline,isTimeline,connect,linkTarget,taskFor,reconcile,resolve,linkDay,planCounts} from './timeline-link.js'
import {startRotation,moveStart,manuscriptId,templates,templateHabit,spanishOffer,planSpanish,linkWriting,dailyPair,setDailyPair,isThreads,volumes,applyWeek,setPeriod,diagnostic} from './rhythm.js'
import {parentField,bindParent,pickDestination,destinationPath} from './hints.js'
import {openGuide} from './guide.js'
import {A,aspects,kinds,key,monthName,plural} from './core.js'
import {icon,$,esc,glyph,opts,dateLabel} from './ui.js'
import {act,ico,I,sigil,cosmos} from './visual.js'
import {arrange,checkTree,read,write,shortcuts,applySetup,verify,combine,decode,download,id,today,dbKey} from './archive.js'
import {ranks,rankIndex,rules,step,rank,title,tiers,contexts,health,tension,moods,fun,trade,types,expenseCats} from './rules.js'
import {syncCycle,workoutForecast,currentRules,planStatus,mass,taskMode,build,getDay,openDay,addScheduled,moveTask,dueHabits,cycleHabit,nextWorkout,changeWorkout,trainingDays,workoutName,otherWorkout,isWorkout,streak,sleep,totalSleep,hpLabel,energy,paused,available,interval,closed,span,shift,bounds,dow,inside,statistics,reportsDue,finance,duration,tally,sum} from './engine.js'
const fmt=n=>Number(n||0).toLocaleString('ru-RU',{maximumFractionDigits:2}),rub=n=>fmt(n)+' ₽',mins=n=>Math.floor(n/60)+' ч '+n%60+' мин'
const todayLabel=d=>new Date(d+'T12:00:00').toLocaleDateString('ru',{day:'numeric',month:'long'}),weekday=d=>new Date(d+'T12:00:00').toLocaleDateString('ru',{weekday:'long'})
const cap=v=>v[0].toUpperCase()+v.slice(1)
const areas=aspects.map(a=>[a.id,a.name])
const E=esc,S=$('sheet'),B=$('body'),P=$('page')
const actions={},pages={kitchen:'Кулинарная книга',cinema:'Медиатека',link:'AEON LINK',home:'Горизонт',areas:'Аспекты',map:'Нексус',history:'Ретроспектива',shop:'Атриум',settings:'Настройки',profile:'Развитие',vault:'Сокровищница',log:'Хроника'}
const icons={home:'horizon',areas:'grid',map:'orbit',history:'chart',shop:'store',profile:'xp',vault:'cup',log:'book',settings:'settings'}
const mapLink=()=>'./nexus.html'
const navItem=(p,current)=>p==='map'?'<a class="navItem" href="'+mapLink()+'" >'+I('orbit')+'Нексус</a>':act('nav',I(icons[p])+pages[p],'navItem '+(current===p?'selected':''),p)
const label=(name,markup)=>'<label>'+E(name)+markup+'</label>'
const inp=(key,val='',type='text',attrs='')=>'<input name="'+key+'" type="'+type+'" value="'+E(val)+'" '+attrs+'>'
const sel=(name,arr,val,attrs='')=>'<select name="'+name+'" '+attrs+'>'+opts(arr.map((a,i)=>Array.isArray(a)?[String(a[0]),a[1]]:[String(i),a]),String(val))+'</select>'
const check=(k,label,yes=false)=>'<label class="tick">'+inp(k,'on','checkbox',yes?'checked':'')+'<span>'+E(label)+'</span></label>'
const textarea=(k,v='',placeholder='',max=1000)=>'<textarea rows="3" maxlength="'+max+'" name="'+k+'" placeholder="'+E(placeholder)+'">'+E(v)+'</textarea>'
const field=(n,k,v='',type='text',attrs='')=>label(n,inp(k,v,type,attrs))
const num=(n,k,v='',max=999999,min=0,required=false,frac=false)=>field(n,k,v??'','number','inputmode="'+(frac?'decimal':'numeric')+'" min="'+min+'" max="'+max+'" step="'+(frac?'.01':'1')+'" '+(required?'required':''))
const select=(n,k,arr,v,attr='')=>label(n,sel(k,arr,v,attr))
const pair=(a,b)=>'<div class="pair">'+a+b+'</div>'
const sub=t=>'<div class="sub">'+t+'</div>'
const hint=t=>'<p class="hint">'+t+'</p>'
const head=(t,right='')=>'<div class="line"><h2>'+t+'</h2>'+right+'</div>'
const pill=(t,c='')=>'<span class="pill '+c+'">'+t+'</span>'
const stat=(n,v)=>'<div class="stat"><small>'+n+'</small><b>'+v+'</b></div>'
const metrics=x=>'<div class="metrics">'+x+'</div>'
const panel=(html,cls='')=>'<section class="panel '+cls+'">'+html+'</section>'
const bar=(v,max,color='var(--accent)')=>'<div class="bar"><div style="background:'+color+';width:'+Math.max(0,Math.min(100,100*v/Math.max(max,1)))+'%"></div></div>'
const btn=(k,label,v='',cls='secondary')=>act(k,label,cls,v)
const cardLink=(k,icon,name,info='',v='',end=I('next'))=>act(k,icon+'<span class="grow">'+name+(info?'<small>'+info+'</small>':'')+'</span>'+end,'row',v)
const backTo=(p='home')=>btn('nav',I('back')+pages[p],p,'link')
const pageHead=(title,action='')=>'<div class="line pageTitle"><h1>'+title+'</h1>'+action+'</div>'
const funds=(q,s)=>'<span class="fund q">'+I('q')+fmt(q)+'</span><span class="fund s">'+I('orb')+fmt(s)+'</span>'
const nowTime=()=>new Date().toTimeString().slice(0,5)
const pick=e=>e.target.closest('[data-do]')
const url=new URL(location.href)
let db,model,day,selected=today(),page='home',area='sport',month=selected.slice(0,7)+'-01',toastTimer,period='week',onSubmit,submitting=false,closing,restoreData
let errLoad=false
// A presentation flag, separate from the journal. Only the ledger awards currency.
const seenLevelKey='aeon.level.seen.1'
let shownLevel=1,levelTimer
function levelSeen(){
 try{return Math.max(shownLevel,Number(localStorage.getItem(seenLevelKey))||1)}catch{return shownLevel}
}
function levelReward(n){
 return model.ledger.find(x=>x.label==='Уровень '+n)
}
function levelReplay(n){
 return btn('showLevel','✧　Повторить повышение · '+n,String(n),'levelReplay')
}
const ceremonyKey='aeon.ceremonies.1'
let witnessed=null
const awardKey=a=>JSON.stringify([a.design,a.name])
function remember(list){
 if(!witnessed)witnessed=new Set()
 for(const a of list)witnessed.add(awardKey(a))
 try{localStorage.setItem(ceremonyKey,JSON.stringify([...witnessed]))}catch{}
}
function initCeremonies(){
 try{
  const existing=JSON.parse(localStorage.getItem(ceremonyKey))
  if(Array.isArray(existing))witnessed=new Set(existing)
 }catch{}
 if(!witnessed)remember(awards())
 else remember(awards().filter(a=>a.aspect==='rest'&&a.date<today()))
}
actions.replayAward=i=>{
 const a=awards()[Number(i)]
 if(a){present(a);remember([a])}
}
function queueLevel(){
 clearTimeout(levelTimer)
 levelTimer=setTimeout(()=>{
  if(!model||errLoad||document.hidden||document.querySelector('dialog[open]'))return
  if($('sunrise')){queueLevel();return}
  if(model.level>levelSeen()&&levelReward(model.level))return actions.showLevel(model.level)
  const fresh=witnessed&&awards().find(a=>!witnessed.has(awardKey(a)))
  if(fresh){present(fresh);remember([fresh])}
 },350)
}
document.addEventListener('close',queueLevel,true)
document.addEventListener('visibilitychange',queueLevel)
window.addEventListener('pageshow',queueLevel)
actions.showLevel=value=>{
 const n=Number(value),reward=levelReward(n)
 if(!reward||n<2||n>model.level||document.querySelector('.levelFilm'))return
 const d=document.createElement('dialog')
 d.className='levelFilm'+(n%10===0?' landmark':'')
 d.setAttribute('aria-label','Новый уровень '+n+' · '+title(n))
 const ticks=Array.from({length:72},(_,i)=>'<path d="M180 31v'+(i%6?3:9)+'" transform="rotate('+i*5+' 180 155)"/>').join('')
 const stars=Array.from({length:44},(_,i)=>{
  const a=i*2.39996,r=56+(i*47)%110
  const x=Math.cos(a)*r,y=Math.sin(a)*r*.82
  return '<circle cx="180" cy="155" r="'+(i%5===0?1.65:.85)+'" style="--dx:'+x.toFixed(1)+'px;--dy:'+y.toFixed(1)+'px;--lag:'+(i%7)*50+'ms"/>'
 }).join('')
 const dial='<svg class="levelDial" viewBox="0 0 360 310" aria-hidden="true" fill="none" stroke="currentColor">'+
  '<g class="dust" fill="currentColor" stroke="none">'+stars+'</g>'+
  '<g class="dialOuter" opacity=".72"><circle cx="180" cy="155" r="127" opacity=".3"/>'+ticks+'</g>'+
  '<g class="dialTrack"><ellipse cx="180" cy="155" rx="173" ry="48" transform="rotate(-21 180 155)" opacity=".68"/><circle cx="18.5" cy="217" r="3" fill="white"/><circle cx="341.5" cy="93" r="2" fill="white"/></g>'+
  '<g class="dialInner"><circle cx="180" cy="155" r="103" stroke-dasharray="146 16"/><circle cx="180" cy="155" r="97" opacity=".32"/><path d="M180 34l5 18-5 18-5-18zM180 240l5 18-5 18-5-18z" fill="currentColor"/></g>'+
  '<circle cx="180" cy="155" r="80" fill="#12112b" fill-opacity=".92" stroke-opacity=".5"/>'+
  '<path d="M83 155h35m124 0h35M180 75v14m0 132v14" opacity=".7"/>'+
  '<path class="levelBurst" fill="white" stroke="none" d="M180 18l5 130 160 7-160 7-5 130-5-130-160-7 160-7z"/></svg>'
 d.innerHTML='<div class="levelStage"><div class="levelKicker">'+(n%10===0?'Новая ступень':'Новый уровень')+'</div>'+
  '<div class="levelOrbit">'+dial+'<b class="levelOld" aria-hidden="true">'+(n-1)+'</b><b class="levelNew" style="--digits:'+String(n).length+'">'+n+'</b></div>'+
  '<div class="levelCaption"><strong>'+E(title(n))+'</strong><span>Уровень '+(n-1)+' → '+n+'　·　'+dateLabel(reward.date)+'</span></div>'+
  '<div class="levelGifts"><span>'+I('q')+'+'+fmt(reward.q)+' квантов</span><span>'+I('orb')+'+'+fmt(reward.s)+' '+plural(reward.s,'сфера','сферы','сфер')+'</span></div>'+
  '<button type="button" class="primary fill" autofocus>Продолжить</button></div>'
 document.body.append(d)
 d.onclose=()=>d.remove()
 d.querySelector('button').onclick=()=>d.close()
 d.showModal()
 shownLevel=Math.max(levelSeen(),n)
 try{localStorage.setItem(seenLevelKey,String(shownLevel))}catch{}
}

function toast(message){
 $('toast').textContent=message;$('toast').hidden=false;clearTimeout(toastTimer)
 toastTimer=setTimeout(()=>$('toast').hidden=true,3500)
}
function fail(e){
 if(S.open){let el=$('error');el.innerText=e.message;el.hidden=false;el.scrollIntoView({block:'nearest'})}
 else toast(e.message)
}
function close(){S.close();onSubmit=null}
function modal(name,html,submit=null,confirm='Сохранить'){
 demoStop?.();demoStop=null
 onSubmit=submit
 $('modalTitle').textContent=name
 $('dismiss').innerHTML=I('close')
 B.innerHTML='<form id="form">'+html+'<p class="error" id="error" hidden role="alert"></p>'+(submit?'<button type="submit" class="primary fill">'+confirm+'</button>':'')+'</form>'
 if(!S.open)S.showModal()
 B.scrollTop=0
 $('dismiss').focus({preventScroll:true})
}
function refresh(){
 const date=today()
 if(cycleHabit(db)&&getDay(db,date)?.status==='open'){
  const draft=structuredClone(db)
  if(syncCycle(draft,date))db=write(db,v=>{v.tasks=draft.tasks;v.events=draft.events})
 }
 if(db.workDesk){
  const draft=structuredClone(db)
  if(schedule(draft,selected))db=write(db,v=>{v.tasks=draft.tasks})
 }
 model=build(db,today())
 const list=reportsDue(db,model.rows,today())
 const snapshots=missingSeals(db,model,date)
 if(list.length||Object.keys(snapshots).length){
  db=write(db,v=>{
   v.reports.push(...list)
   v.signatures={...snapshots,...v.signatures}
  })
  if(list.length)model=build(db,date)
 }
 day=model.byDate.get(selected)||{date:selected,events:[],notes:[],tasks:[],hp:null,xp:0}
}
function save(fn,feedback='',remain=false){
 const next=write(db,fn)
 db=next;refresh();if(!remain)close()
 draw()
 if(feedback)toast(feedback)
}
function nav(p,a=''){
 if(p!=='area'||a!=='work')desk.reset()
 if(p==='map'){location.href=mapLink();return}
 const animate=P.childElementCount>0&&(page!==p||p==='area'&&area!==a)
 close();page=p
 if(p==='area')area=a
 document.title='AEON · '+(pages[p]||A[area]?.name)
 history.replaceState(null,'','./?page='+(page==='area'?'areas&aspect='+area:page))
 draw();window.scrollTo(0,0)
 if(animate&&!calm()&&P.animate){
  P.getAnimations().filter(a=>a.id==='route').forEach(a=>a.cancel())
  P.animate([{opacity:.18,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{id:'route',duration:350,easing:'cubic-bezier(.16,.76,.22,1)'})
 }
}
function draw(){
 document.body.dataset.theme=db.settings.theme
 const current=page==='area'||page==='cinema'||page==='kitchen'?'areas':page
 $('top').innerHTML='<div class="wrap header">'+act('nav','<img alt="AEON" src="assets/aeon.svg" width="106">','brand','home')+'<nav class="desktop">'+['home','areas','map'].map(k=>navItem(k,current)).join('')+btn('quick',I('plus')+'Добавить','','quiet')+btn('more',I('menu')+'Ещё','','link')+'</nav><div class="tools">'+act('nav',funds(model.q,model.s),'wallet','shop','Кошелёк и Атриум')+act('guide',icon('help'),'icon guideKey',page==='area'?area:page==='home'?'':page,'Руководство')+ico('nav','settings','Настройки','settings')+'</div></div>'
 $('dock').innerHTML=navItem('home',current)+navItem('areas',current)+act('quick',I('plus'),'quick','','Быстрая запись')+navItem('map',current)+act('more',I('more')+'Ещё','navItem '+(['history','shop','vault','log','settings','profile','link'].includes(current)?'selected':''))
 P.innerHTML=({kitchen:kitchen.page,cinema:movies.page,link:linkPage,home:horizon,areas:allAreas,area:aspectPage,history:retrospect,settings:settingsPage,profile:profilePage,shop:storePage,vault:vaultPage,log:chronicle})[page]()
 unmountSun?.()
 const sun=P.querySelector('.sunOrb canvas')
 if(sun&&previousSun?.date===selected){
  sun.dataset.from=previousSun.score
  const val=P.querySelector('.sunValue')
  if(val&&previousSun.assessed&&!skyMode()&&previousSun.score!==sun.dataset.score){
   const from=+previousSun.score,to=+sun.dataset.score,start=performance.now()
   const count=time=>{
    if(!val.isConnected)return
    const t=Math.max(0,Math.min(1,(time-start)/520))
    val.firstChild.nodeValue=String(Math.round(to+(from-to)*(1-t)**3))
    if(t<1)requestAnimationFrame(count)
   }
   requestAnimationFrame(count)
  }
 }
 previousSun=sun?{date:selected,score:sun.dataset.score,assessed:!!P.querySelector('.sunValue')}:null
 unmountSun=sun?helios(sun):null
 document.body.classList.toggle('onHorizon',page==='home')
 document.body.classList.toggle('noAir',!!skyPrefs().noAir||!!skyPrefs().still)
 if(sun){
  document.body.style.setProperty('--valley','url('+scene().src+')')
  syncAtmosphere()
 }
 desk.mount()
 if(page==='profile')drawSeal(currentSeal,P.querySelector('.sealCard canvas'))
 if(page!=='settings')P.insertAdjacentHTML('afterbegin','<div id="release"></div>')
 updateStatus()
 queueLevel()
}
function status(day){
 return ({open:'Открыт',closed:'Завершён',recovered:'Восстановлен'})[day?.status]||'Не начат'
}
function profileLine(){
 const experience=model.xp-model.earned,next=step(model.level)
 return act('nav','<span class="crest">'+sigil(model.level)+'</span><span class="grow"><span class="line"><b class="spaced">'+title(model.level)+'</b><small>'+fmt(experience)+' / '+fmt(next)+' XP</small></span>'+bar(experience,next)+'</span>'+I('next'),'profileLine','profile','Уровень и навыки')
}
// Match the optical atlas by stable ID, independent of menu ordering.
const positions={work:0,sport:1,learn:2,art:3,money:4,media:5,home:6,rest:7}
function areaControl(action,id,label,cls,summary=''){
 const a=A[id]
 return '<button type="button" data-do="'+action+'" data-id="'+id+'" class="'+cls+'" style="--c:'+a.color+';--slot:'+positions[id]*12.5+'%">'+
  '<span class="lens" aria-hidden="true">'+glyph(id)+'</span><span class="legend">'+label+'</span>'+summary+'</button>'
}
function areaButtons(){
 return '<div class="tiles">'+aspects.map(a=>areaControl('area',a.id,a.name,'tile')).join('')+'</div>'
}
const quickLabels={sport:'Тренировка',learn:'Обучение',art:'Творчество',money:'Финансы',work:'Работа',media:'Присутствие',home:'Быт',rest:'Отдых'}
const weightNames=['Рутина','Небольшая','Обычная','Сложная','Крупная']
function compactPlan(r){return progressView(r,true)}
function progressView(r,compact=false){
 if(!r.day||!currentRules(r.day))return ''
 const p=planStatus(db,r.day,r.tasks,r.events)
 if(!p.total&&!p.work?.cap)return compact?'':hint(closed(r.day)?'Без задач в расчёте плана.':'В расчёте пока нет задач.')
 const done=p.active.filter(t=>p.part(t)===1).length
 const partial=p.active.filter(t=>p.part(t)>0&&p.part(t)<1).length
 const gates=[10,30,50,70,90]
 const stage=p.ok?gates.filter(g=>p.ratio*100+1e-8>=g).length:0
 const reached=stage?tiers[stage-1]:''
 const quest=p.ok?'Квест выполнен':p.missed?'Квест не выполнен':'Квест не выбран'
 const earned=p.ratio*p.total
 const distance=stage<tiers.length?Math.max(0,p.total*gates[stage]/100-earned):0
 const next=p.work?'Работа · '+fmt(p.work.points)+' из '+p.work.cap+' п. п. · '+p.work.minutes+' мин. Личное · до '+(100-p.work.cap)+' п. п.':closed(r.day)?'':!p.ok?(p.missed?'Для уровня завершить главный квест.':'Для уровня выбрать и выполнить главный квест.'):stage<tiers.length?'До уровня «'+tiers[stage]+'» осталось набрать '+(distance<.01?'менее 0,01':fmt(distance))+' по весу задач.':'Все уровни плана открыты.'
 const percent=Math.floor(p.ratio*100+1e-8)
 const sky=''
 const face=compact?'<span class="routeHead"><span><b>'+done+'</b> из '+p.active.length+' выполнено</span><span class="routeQuest">'+(partial?'Частично · '+partial:reached||'Осталось · '+(p.active.length-done))+'</span>'+I('down')+'</span>':'<span class="routeFace"><span class="routeHead"><span><b>'+done+'</b> из '+p.active.length+' выполнено</span><span class="routeQuest">'+I(p.ok?'check':'flag')+quest+'</span>'+I('down')+'</span>'+
 '<span class="routeCaption">'+(!p.ok&&p.ratio>=.1?(closed(r.day)?'Без уровня · нужен главный квест':p.missed?'Для уровня завершить главный квест':'Для уровня нужен главный квест'):partial?'Частично · '+partial:done===p.active.length&&p.ratio>=.9999?'План выполнен':closed(r.day)?'Без результата · '+(p.active.length-done):'Осталось · '+(p.active.length-done))+'</span>'+sky+
 '<span class="srRoute">Выполнение с учётом сложности '+percent+'%. '+(reached?'Уровень '+reached:'Уровень пока не открыт')+'</span></span>'
 return '<details class="dayRoute"><summary>'+face+'</summary><div class="routeInfo">'+
 '<div class="planPart"><strong>С учётом сложности</strong><b>'+fmt(earned)+' / '+p.total+' · '+percent+'%</b></div>'+
 (next?hint(next):'')+
 p.active.map(t=>'<div class="planPart"><span>'+E(planLabel(t))+'</span><b>'+fmt(mass(t)*p.part(t))+' / '+mass(t)+'</b></div>').join('')+
 hint('Вес задачи зависит от сложности — 1, 2, 3, 5 или 8. Частичное выполнение даёт часть веса. Для всех этапов нужен выполненный главный квест. Пороги по весу плана — '+tiers.map((t,i)=>t+' '+gates[i]+'%').join(', ')+'.')+
 hint('За перевыполнение · +'+p.bonus+' к рейтингу. '+(r.day?.rules==='12.0'&&closed(r.day)?'': 'Максимум за дополнительный объём · 4. Для MYTHIC нужны «Зенит» и значимый результат. Для DIVINE нужны полный план с главным квестом, крупный результат и минимум 99 баллов.'))+'</div></details>'
}
function dueText(t){
 if(!t.due||t.due===t.date)return ''
 return (t.due<today()?'Просрочено · ':t.due===today()?'Срок сегодня · ':'До ')+dateLabel(t.due)
}
function linkedTo(e,k){return e.parent===k||Array.isArray(e.alsoUnder)&&e.alsoUnder.includes(k)}
function sharedAreas(a,parent){
 const p=parent&&containers().find(x=>key(x)===parent)
 return p?.aspects.includes(a)?[a,...p.aspects.filter(k=>k!==a)]:[a]
}
function containers(){
 return [...new Map(db.events.filter(e=>['topic','project'].includes(e.kind)).map(e=>[key(e),e])).values()]
}
// Create a container without dismissing the current journal form.
function quickContainer(a,kind,parent='',pickNode,exclude=''){
 const all=containers(), byKey=new Map(all.map(x=>[key(x),x]))
 function path(x){
  const parts=[],seen=new Set()
  while(x&&!seen.has(key(x))){
   if(key(x)===exclude)return ''
   seen.add(key(x));parts.unshift(x.title);x=byKey.get(x.parent)
  }
  return parts.join(' › ')
 }
 const list=all.filter(x=>x.aspects.includes(a)||key(x)===parent).map(x=>[key(x),path(x)]).filter(([,p])=>p).sort((x,y)=>x[1].localeCompare(y[1],'ru'))
 const d=document.createElement('dialog')
 d.className='aidBox'
 d.setAttribute('aria-label','Создать в Аспекте')
 d.innerHTML='<div class="aidHead"><h2>'+E(A[a].name)+'</h2><button type="button" aria-label="Закрыть">'+I('close')+'</button></div>'+
 '<form class="stack" style="overflow:auto;padding:16px">'+
 field('Название','title','','text','autofocus required maxlength="90"')+
 select('Создать','kind',[['topic','Направление'],['project','Проект']],kind)+
 select('Куда добавить','parent',[['','В корень Аспекта'],...list],parent)+
 select('Второй Аспект','second',[['','Нет'],...areas.filter(([k])=>k!==a)],'')+
 '<div class="hint" role="status"></div><p class="error" hidden role="alert"></p>'+
 '<button type="submit" style="background:#d6ccff;color:#15122b;font-weight:700;width:100%">'+(pickNode?'Создать и выбрать':'Создать и открыть')+'</button></form>'
 document.body.append(d)
 const form=d.querySelector('form'),f=form.elements,err=d.querySelector('.error')
 d.querySelector('button').onclick=()=>d.close()
 d.onclose=()=>d.remove()
 f.kind.onchange=()=>{d.querySelector('.hint').textContent=f.kind.value==='topic'?'В направлении можно собирать проекты, задачи и результаты.':'Проект появится со статусом «В развитии». Процент готовности можно задать позже.'}
 f.kind.onchange()
 form.onsubmit=e=>{
  e.preventDefault()
  try{
   const title=f.title.value.trim().replace(/\s+/g,' '),kind=f.kind.value,parent=f.parent.value
   if(!title)throw Error('Не указано название.')
   const node={id:id(),date:today(),title,kind,aspects:[a],weight:0,source:'aeon',structure:true}
   if(f.second.value)node.aspects.push(f.second.value)
   if(parent)node.parent=parent
   if(kind==='project')Object.assign(node,{baseline:true,ongoing:true,progress:0})
   else if(parent)node.scoped=true
   const existing=all.find(x=>x.kind===kind&&x.aspects.includes(a)&&x.title.trim().replace(/\s+/g,' ').toLowerCase()===title.toLowerCase()&&(x.parent||'')===parent)
   if(existing&&!path(existing))throw Error('Это название уже занято.')
   if(!existing&&byKey.has(key(node)))throw Error('Такой проект уже есть в другом разделе. Нужно другое название.')
   if(!existing)save(v=>{v.events.push(node);checkTree(v.events)},'',true)
   d.close()
   const result=existing||node
   if(pickNode)pickNode(result)
   else actions.branch(result.id)
   toast(existing?'Уже есть · выбрано':'Создано · '+title)
  }catch(error){err.hidden=false;err.textContent=error.message}
 }
 d.showModal()
}
function attachParent(base,areas){
 const button=document.querySelector('[data-parent]')
 if(!button)return
 bindParent(db.events,base,areas)
 if(!button.textContent.trim())button.parentElement.hidden=true
 const add=document.createElement('button')
 add.type='button';add.className='link';add.textContent='＋ Создать направление или проект'
 button.parentElement.after(add)
 add.onclick=()=>quickContainer(areas()[0],'topic',$('parent').value,node=>{
  button.parentElement.hidden=false
  bindParent(db.events,{...base,kind:base?.kind||'activity',parent:key(node)},areas)
 },base?.id?key(base):'')
}
actions.quickTopic=a=>quickContainer(a,'topic')
actions.quickProject=a=>quickContainer(a,'project')
actions.quickChild=k=>{const x=db.events.find(e=>e.id===k);quickContainer(x.aspects[0],'topic',key(x))}

function bindTaskParent(parent){
 const form=$('form')

 attachParent({kind:'activity',parent},()=>[form.elements.a.value])
}
const seasons=['Зима','Весна','Лето','Осень'], lights=['Рассвет','День','Закат','Ночь']
const lightHours=[[7,10,16,19],[6,9,18,21],[4,8,20,23],[6,9,17,20]]
function landscapeNow(){
 const s=Math.floor(Number(selected.slice(5,7))%12/3)
 const h=new Date().getHours()
 return [s,(lightHours[s].filter(t=>h>=t).length+3)%4]
}
const coast=(s,l)=>'assets/horizon-'+s+'-'+l+'.webp'
const weatherLabel=(s,l)=>seasons[s]+' · '+lights[l]
// Fixed local calendar window, independent of the selected journal date.
function festiveSky(){
 if(today()<'2026-12-31'||today()>'2027-01-10')return ''
 let lights='',ribbons=''
 for(let i=0;i<420;i++){
  const t=i/420,a=t*31,x=80+63*t*Math.sin(a),y=29+t*138-8*t*Math.cos(a)
  if(i%2===0)lights+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+(i%14?0.65:1.55)+'"/>'
  if(i%3===0)ribbons+=x.toFixed(1)+','+y.toFixed(1)+' '
 }
 let dust=''
 for(let i=1;i<200;i++){
  const t=(i*73%201)/201
  dust+='<circle cx="'+(80+Math.sin(i*17)*t*(i%47+20)).toFixed(1)+'" cy="'+Math.round(30+139*t)+'" r="'+(i%11?0.68:1.35)+'" opacity="'+(i%6+3)/10+'"/>'
 }
 return '<div class="solstice" aria-hidden="true"><svg viewBox="0 0 160 194" fill="#ffdf9c"><defs><radialGradient id="solStar"><stop stop-color="#fff9cd"/><stop offset=".22" stop-color="#ffc16a" stop-opacity=".58"/><stop offset="1" stop-color="#f8ac52" stop-opacity="0"/></radialGradient></defs><circle cx="80" cy="27" r="27" fill="url(#solStar)"/><polyline points="'+ribbons+'" fill="none" stroke="#ffd99c" stroke-width=".6"/><g>'+lights+'</g><g fill="#fff9dc">'+dust+'</g><path fill="#fffdeb" d="M80 5Q81 26 96 27Q81 28 80 46Q79 28 64 27Q79 26 80 5"/></svg><span>2027</span></div>'
}
const yearPeriods=[['month','Декабрь'],['quarter','IV квартал'],['year','Эпоха · 2026']]
function winterReports(){
 return yearPeriods.map(([p,label])=>({p,label,r:db.reports.find(r=>r.end==='2026-12-31'&&r.period===p)}))
}
actions.winterReview=()=>{
 const items=winterReports()
 const pending=db.days.find(d=>d.status==='open'&&d.date<'2027-01-01')
 const waiting=today()==='2026-12-31'
 const available=items.map(({p,label,r})=>{
  if(r)return cardLink('report',I(p==='year'?'star':'chart'),label,r.opened?'Смотреть снова':'Новый отчёт',r.id)
  const [start,end]=bounds('2026-12-31',p)
  return model.rows.some(row=>row.date>=start&&row.date<=end&&(row.day||row.events.length||row.notes.length))?
   cardLink('winterPreview',I('chart'),label,'Предпросмотр',p):hint(label+' · Нет записей')
 }).join('')
 const xp=statistics(db,model.rows,'year','2026-12-31').xp
 modal('Итоги 2026','<div class="winterXP"><small>Опыт за год</small><b>'+fmt(xp)+'</b> XP</div>'+
 (waiting?hint('Итоги появятся с 1 января, когда все открытые дни 2026 года будут завершены.'):pending?hint('Открыт день · '+todayLabel(pending.date)+'. Можно дописать всё утром. После завершения дня здесь появятся окончательные итоги.'):'')+
 available+(pending?btn('date','К дню · '+dateLabel(pending.date),pending.date,'secondary fill'):''))
 const el=B.querySelector('.winterXP b')
 if(xp>0&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const start=performance.now()
  function count(time){
   if(!el.isConnected)return
   const t=Math.max(0,Math.min(1,(time-start)/550))
   el.textContent=fmt(t===1?xp:Math.round(xp*(1-(1-t)**3)))
   if(t<1)requestAnimationFrame(count)
  }
  count(start)
 }
}
actions.winterPreview=p=>{
 const summary=statistics(db,model.rows,p,'2026-12-31')
 playPeriod({p,summary,preview:true,rows:model.rows,events:db.events,awards:awards(),today:summary.end})
}

function scene(){return valley(skyMonth())}
function coastPanorama(){
 const {src,light}=scene()
 return '<img class="coast" data-light="'+light+'" alt="" fetchpriority="high" src="'+src+'">'
}
function relight(){
 const hero=document.querySelector('.hero.landscape')
 if(!hero||document.hidden)return
 const {src,light}=scene(),old=hero.querySelector('.coast:not(.previous)')
 if(old.getAttribute('src')===src){old.dataset.light=light;return}
 const img=new Image()
 img.alt='';img.className='coast'
 img.onload=()=>{
  if(!old.isConnected||scene().src!==src)return
  img.dataset.light=scene().light
  old.replaceWith(img)
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   img.before(old);old.className='coast previous'
   img.animate([{opacity:0},{opacity:1}],1600).onfinish=()=>old.remove()
  }
 }
 img.src=src
}
window.addEventListener('pageshow',relight)
document.addEventListener('visibilitychange',relight)
setInterval(relight,30000)
setInterval(syncAtmosphere,60000)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncAtmosphere()})
window.addEventListener('online',syncAtmosphere)
S.addEventListener('close',()=>{if(!S.open){demoStop?.();demoStop=null;reactivate()}})

const skyPrefs=()=>db?.settings?.sky||{}
const skyMonth=()=>Number(today().slice(5,7))
const wxOn=()=>{try{return !!db?.settings?.sky?.weather&&localStorage.getItem('aeon.sky.permission')==='yes'}catch{return false}}
const skyEvent=date=>occasion(db,date)
const familyOn=date=>getDay(db,date)?.skyFamily??skyEvent(date)?.family??normal(date)
const skyMode=()=>skyPrefs().still||calm()
const miniMoon=()=>skyMode()?'1':'0'
const weatherLabelNow=()=>{
 const w=wxOn()&&forecast()
 return w?(w.temp>0?'+':'')+w.temp+'° · '+weatherNames[w.kind]+(w.wind?' · ветер':''):'Панорама'
}
function mountWeather(){
 const w=wxOn()&&forecast()
 const hero=P.querySelector('.solar')
 if(!hero)return
 hero.dataset.weather=w?w.kind:0
 hero.classList.toggle('wind',!!w?.wind)
 hero.querySelector('.wxLabel').textContent=weatherLabelNow()
 const advice=hero.querySelector('.wxAdvice')
 if(advice)advice.hidden=!(w&&(w.kind>=3||w.wind))
}
function syncAtmosphere(){
 if(page!=='home'||!db)return
 mountWeather()
 syncSky(wxOn,mountWeather)
}
const yearNames=['Обычные','Редкие','Исключительные']
const familyType=i=>yearNames[i<12?0:i<18?1:2]
function dayCanvas(i,score=85){
 return '<canvas aria-hidden="true" data-score="'+score+'" data-level="'+Math.max(0,rankIndex(score))+'" data-day="'+Math.floor(Date.parse(selected)/86400000)+'" data-family="'+i+'" data-tint="'+colors[i]+'" data-still="'+miniMoon()+'"></canvas>'
}
let demoStop
function gallery(initial=familyOn(selected)){
 let family=Number(initial),month=skyMonth(),phase=valley(month).light,atmos=forecast()?.kind||0
 const cell=(k,name)=>'<button type="button" class="skyTab" data-sky="'+k+'">'+E(name)+'</button>'
 const cols=(arr,g)=>'<div class="skyPills" data-group="'+g+'">'+arr.map((x,i)=>cell(i,x)).join('')+'</div>'
 modal('Атлас Горизонта','<div class="lookout"><img class="coast" alt=""><i class="air"></i><div id="showStar"></div><b></b></div>'+
 '<div class="skyRail"><button type="button" id="starBack" aria-label="Предыдущая звезда">‹</button><div id="starName"></div><button type="button" id="starNext" aria-label="Следующая звезда">›</button></div>'+
 cols(months.map(m=>m.slice(0,3)),0)+cols(lights,1)+cols(weatherNames,2)+
 fold('Все семейства · 21',cols(families,3))+
 btn('skySettings',I('settings')+'Оформление и погода','','secondary fill')+
 hint('Просмотр не меняет дневник. Касание звезды открывает её на весь экран.'))
 const view=B.querySelector('.lookout')
 function show(){
  const photo=view.querySelector('img')
  photo.src=valley(month).src;photo.dataset.light=phase
  view.dataset.weather=atmos
  view.querySelector('b').textContent=months[month-1]+' · '+lights[phase]
  $('starName').innerHTML='<b>'+families[family]+'</b><small>'+familyType(family)+' · '+(family+1)+' / 21</small>'
  B.querySelectorAll('[data-sky]').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.sky===[month-1,phase,atmos,family][+x.parentElement.dataset.group]))
  demoStop?.()
  $('showStar').innerHTML=act('sampleStar',dayCanvas(family),'atlasStar',String(family),'Увеличить · '+families[family])
  demoStop=helios($('showStar').querySelector('canvas'))
 }
 B.querySelectorAll('[data-sky]').forEach(x=>x.onclick=()=>{
  const i=+x.dataset.sky
  switch(+x.parentElement.dataset.group){case 0:month=i+1;break;case 1:phase=i;break;case 2:atmos=i;break;case 3:family=i;break}
  show()
 })
 $('starNext').onclick=()=>{family=(family+1)%21;show()}
 $('starBack').onclick=()=>{family=(family+20)%21;show()}
 show()
}
actions.landscapes=()=>gallery()
actions.sampleStar=i=>actions.helios(Number(i))
actions.skySettings=()=>{
 const p=skyPrefs()
 modal('Мой Горизонт',check('weather','Погода по местоположению',wxOn())+
 hint('С разрешения устройства Эон отправит в <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a> координаты, округлённые до 0,1°. Обновление раз в 30 минут. Координаты не записываются в журнал.')+
 (p.weather?hint(forecast()?weatherLabelNow()+' · '+new Date(forecast().time).toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'}):'Пока нет данных. Проверь доступ к геопозиции и сети.'):'')+
 check('still','Экономия энергии · статичные звёзды',p.still)+check('quiet','Без реплик Эона',p.quiet)+check('noHolidays','Отключить праздники',p.noHolidays)+check('noAir','Отключить анимацию осадков',p.noAir)+
 pair(num('День рождения','birthDay',p.birthday?.slice(3)||'',31,1),num('Месяц','birthMonth',p.birthday?.slice(0,2)||'',12,1))+
 (p.dates||[]).map((x,i)=>check('keep'+i,E(x.name)+' · '+x.day.split('-').reverse().join('.'),true)).join('')+
 fold('Добавить ежегодную дату',field('Название','occasion','','text','maxlength="60"')+pair(num('День','customDay','',31,1),num('Месяц','customMonth','',12,1))+num('Длительность, дней','span',1,31,1)+select('Звезда','family',families.map((x,i)=>[i,x]),12))+
 hint('Сними отметку рядом с личной датой, чтобы убрать её из календаря. Для смены дня рождения год не нужен.'),
 f=>{
  const md=(day,m)=>{
   if(!day&&!m)return ''
   const code=String(+m).padStart(2,'0')+'-'+String(+day).padStart(2,'0')
   if(!day||!m||new Date(Date.UTC(2000,+m-1,+day)).toISOString().slice(5,10)!==code)throw Error('Проверь день и месяц.')
   return code
  }
  const birthday=md(f.birthDay,f.birthMonth),dates=(p.dates||[]).filter((x,i)=>f['keep'+i])
  if(f.occasion.trim()){
   const day=md(f.customDay,f.customMonth)
   if(!day)throw Error('Укажи дату события.')
   dates.push({day,name:f.occasion.trim(),span:+f.span||1,family:+f.family,on:true})
  }
  save(v=>{v.settings.sky={birthday,dates,weather:!!f.weather,still:!!f.still,quiet:!!f.quiet,noHolidays:!!f.noHolidays,noAir:!!f.noAir}},'Горизонт обновлён')
  try{localStorage.setItem('aeon.sky.permission',f.weather?'yes':'no')}catch{}
  if(!f.weather)forgetWeather()
  syncAtmosphere()
 })
}
function dispatches(){
 const cards=db.reports.filter(r=>!r.opened)
 const special=skyEvent(today())
 const eventTitle=special?E(special.name):''
 const preview=today()==='2026-12-31'||(today()>'2026-12-31'&&db.days.some(d=>d.status==='open'&&d.date.startsWith('2026')))
 const intro=eventTitle||'Итоги готовы'
 const label=cards.length?'Новые отчёты · '+cards.length:preview?'Итоги 2026 · Предпросмотр':'Открыть памятную звезду'
 const art=eventTitle&&festiveSky()||I('star')
 return cards.length||preview||eventTitle?act('dispatch',art+'<span class="grow">'+intro+'<small>'+label+'</small></span>'+I('next'),'winterEntry'):''
}
function reportLabel(r){
 return r.period==='year'?'Эпоха · '+r.date.slice(0,4):r.period==='quarter'?['I','II','III','IV'][Math.floor((+r.date.slice(5,7)-1)/3)]+' квартал · '+r.date.slice(0,4):r.period==='month'?cap(monthName(r.date)):todayLabel(r.date)+' — '+dateLabel(r.end)
}
function premiereRow(r){
 return '<div class="premiereRow"><b>'+E(reportLabel(r))+'</b>'+pair(btn('watchReport','Смотреть',r.id,'secondary'),btn('report','К статистике',r.id,'quiet'))+'</div>'
}
actions.dispatch=()=>{
 const special=skyEvent(today()),order=['week','month','quarter','year']
 const list=db.reports.filter(r=>!r.opened).sort((a,b)=>b.end.localeCompare(a.end)||order.indexOf(a.period)-order.indexOf(b.period))
 const preview=today()==='2026-12-31'||db.days.some(d=>d.status==='open'&&d.date.startsWith('2026'))
 modal('Премьеры', (special?cardLink('sampleStar',I('star'),E(special.name),families[special.family]+' · памятная звезда',String(special.family)):'')+
 (preview?btn('winterReview','Предпросмотр 2026','','secondary fill'):'')+list.map(premiereRow).join('')+
 btn('nav','Все итоги в Ретроспективе','history','quiet fill'))
}
actions.watchReport=k=>{actions.report(k);actions.repeatFilm(k)}
function urgent(t){return !t.state&&!model.complete.has(t.id)&&(t.urgent||t.wPriority==='urgent'||t.due&&t.due<=today())}
function alertLine(t){
 const n=t.due&&t.due<today()?2:t.due===today()?1:0
 const k=t.a==='work'&&db.workDesk?'wkJump':t.date===selected?'done':'taskEdit'
 return '<div class="urgentAction">'+act(k,I(['flag','clock','calendar'][n])+'<span class="grow">'+E(planLabel(t))+'<small>'+['Срочно','Сегодня','Просрочено'][n]+(t.atTime?' · '+E(t.atTime):'')+(t.due?' · '+dateLabel(t.due):'')+'</small></span>'+I('next'),'row urgency u'+n,k==='date'?t.date:t.id)+(k==='done'?ico('taskEdit','more','Изменить срок',t.id):'')+'</div>'
}
function coach(){
 if(skyPrefs().quiet||selected!==today()&&day.day?.status!=='open')return ''
 const win=day.events.find(e=>e.kind==='record'||e.kind==='project'&&e.progress===100)
 const km=day.events.filter(e=>e.type==='run').reduce((n,e)=>n+(e.distance||0),0)
 const q=day.day?.quest
 const line=win?'Есть чем гордиться · '+E(win.title):km?fmt(km)+' км в зачёте. Долгов по километрам не веду.':q&&model.complete.has(q)?'Главный квест закрыт. Можно выдохнуть.':day.completed>0&&day.completed===day.planned?'План закрыт. Сегодня без «ещё одной задачки»?':day.day?.status==='open'&&day.planned>0&&new Date().getHours()>18&&!day.completed?'Начнём с самого короткого дела?':''
 return line?'<div class="coach">'+I('star')+line+'</div>':''
}

function canJumpToToday(){
 const date=today()
 return !db.days.some(d=>d.status==='open'&&d.date<date)
}
let unmountSun,previousSun
function solarData(){
 const score=day.score??day.provisional??null,level=rankIndex(score)
 const quest=day.tasks.find(t=>t.id===day.day?.quest)
 const tint=A[quest?.a||day.events.at(-1)?.aspects[0]]?.color||'#ffc56e'
 const left=score==null?'':score===100?'Максимум':level===ranks.length-1?'До максимума · '+(100-score):'До '+ranks[level+1]+' · '+(rules.ranks[level+1]-score)
 const canvas='<canvas data-family="'+familyOn(selected)+'" data-still="'+miniMoon()+'" aria-hidden="true" data-score="'+(score??0)+'" data-level="'+Math.max(0,level)+'" data-day="'+Math.floor(Date.parse(selected)/86400000)+'" data-tint="'+tint+'"></canvas>'
 const reading=score==null?'<span class="sunEmpty">Без оценки</span><span class="sunNext">Пока нет данных</span>':'<span class="sunValue">'+score+'<small> / 100</small></span><span class="sunGrade">'+rank(score)+'</span><span class="sunNext">'+left+'</span>'
 return {tint,canvas,reading}
}
actions.helios=sample=>{
 const demo=Number.isInteger(sample),i=demo?sample:familyOn(selected)
 const sun=demo?{canvas:dayCanvas(i),reading:'<span class="sunGrade">'+familyType(i)+'</span>'}:solarData(),d=document.createElement('dialog')
 d.className='observatory'
 d.setAttribute('aria-label',families[i]+' · звезда дня')
 d.innerHTML='<header><span>'+families[i].toUpperCase()+'</span><button aria-label="Закрыть" autofocus>'+I('close')+'</button></header>'+
 '<div class="sunStage">'+sun.canvas+'</div><div class="sunDetail">'+sun.reading+
 '<p>'+(demo?'Предпросмотр семейства':todayLabel(selected)+' · '+(closed(day.day)?'Итог дня':day.day?'Предварительная оценка':'День не начат'))+'</p>'+
 '<div><button data-zoom=".8" aria-label="Отдалить">−</button><button data-zoom="0">Сбросить</button><button data-zoom="1.25" aria-label="Приблизить">+</button></div><small>Поверни пальцем или разведи два пальца</small></div>'
 document.body.append(d)
 d.querySelector('header button').onclick=()=>d.close()
 d.showModal()
 const stop=helios(d.querySelector('canvas'),true)
 d.onclose=()=>{stop();d.remove();reactivate()}
}
function solarHero(date,main,over,open,quest){
 const {tint,canvas,reading}=solarData(),done=quest&&model.complete.has(quest.id)
 const sky=act('helios',canvas,'sunOrb','',families[familyOn(selected)]+' · открыть на весь экран')
 const top=act('chooseDate',I('calendar')+E(date)+I('down'),'date')
 const status=over?'Итоги дня':open?selected<today()?'День ещё открыт':'Оценка сейчас':selected<today()?'Пропущенный день':'Новый день'
 const title=over?'Открыть итоги':open?quest?main:'Выбрать главный квест':selected>=today()?'Начать день':'Восстановить день'
 const fact=quest&&day.events.find(e=>e.task===quest.id)
 const quantity=quest?.kmTarget?fmt(fact?.distance)+'/'+fmt(quest.kmTarget)+' км':quest?.wordGoal?fmt(fact?.words)+'/'+fmt(quest.wordGoal):quest?.countGoal?fmt(fact?.count)+'/'+fmt(quest.countGoal):''
 const caption=over?'+'+fmt(day.xp)+' XP':open&&quest?(done?'Выполнено':urgent(quest)?'Срочно':'Главный квест')+' · '+A[quest.a].name+(quantity?' · '+quantity:'')+(quest.due&&!done?' · '+E(dueText(quest)||dateLabel(quest.due)):''):open?'План на день':'Сон и план дня'
 const action=over?'dayInfo':open?quest?quest.a==='work'&&db.workDesk&&!done?'done':'taskEdit':'quest':'start'
 const link=act(action,'<span><small>'+caption+'</small><b>'+title+'</b></span>','sunTitle',over?selected:quest?.id||'')
 const controls=open&&quest?ico('quest','pen','Сменить квест')+act('done',I('check'),'sunCheck'+(done?' marked':''),quest.id,done?'Открыть результат':'Выполнить квест'):ico(action,'next',title,over?selected:'')
 return '<section class="hero landscape solar" style="--tint:'+tint+'">'+coastPanorama()+
 '<i class="air"></i><div class="sunTop">'+top+act('landscapes','<b>'+families[familyOn(selected)]+' ›</b><span class="wxLabel">'+weatherLabelNow()+'</span>','atlasLink')+'</div><div class="sunSky">'+act('helios','<span class="sunStatus">'+status+'</span>'+reading,'sunRead')+sky+'</div>'+
 '<div class="sunQuest">'+I('star')+link+controls+'</div></section>'
}
function horizon(){
 const d=day.day,over=closed(d),open=d?.status==='open',quest=day.tasks.find(t=>t.id===d?.quest)
 const date=cap(weekday(selected))+', '+todayLabel(selected)
 const main=over?'Итоги дня':open?(quest?E(planLabel(quest)):'План на день'):selected<today()?'Пропущенный день':'Новый день'
 const hero=solarHero(date,main,over,open,quest)
 const state=d?act('health',I('bolt')+'<span>'+(day.hp==null?'Сон не указан':day.hp+' HP · '+hpLabel(day.hp))+'</span><i></i>'+I('moon')+'<span>'+(sleepText(d))+'</span><i></i><span>'+E(contexts[d.context])+'</span>'+I('pen'),'state'):''
 const workSplit=db.workDesk&&!over&&selected>=db.workDesk.start
 const tasks=day.tasks.filter(t=>t.state!=='cancelled'&&!t.backlog&&(!workSplit||t.a!=='work'))
 const pending=day.tasks.filter(t=>!t.backlog).filter(t=>!t.state&&!model.complete.has(t.id)&&available(db,t.date,t.a))
 const alerts=over?[]:db.tasks.filter(t=>!t.wTransferred&&t.date<=selected&&(!t.kmTarget||t.date===selected)&&urgent(t)&&t.id!==quest?.id&&(!t.habit||t.date===selected)&&(!t.backlog||t.due<=today()||t.wPriority==='urgent')).sort((a,b)=>(a.due||'9999').localeCompare(b.due||'9999')||taskOrder(a,b))
 const reminders=db.tasks.filter(t=>!t.backlog&&t.date<selected&&!t.state&&!t.habit&&!t.kmTarget&&!t.cycle&&!t.wordGoal&&!t.countGoal&&!urgent(t)&&!t.wTransferred&&!model.complete.has(t.id)&&available(db,selected,t.a))
 const later=upcoming().filter(t=>t.date<=shift(selected,1))
 const suggestions=d||selected<today()?[]:dueHabits(db,selected).filter(h=>!tasks.some(t=>t.habit===h.id)&&!h.covered)
 const sorted=tasks.filter(t=>(!open||t.id!==quest?.id)&&!alerts.some(x=>x.id===t.id)).sort(taskOrder)
 const resolved=sorted.filter(t=>model.complete.has(t.id)||t.state&&!t.recovery)
 const activeTasks=sorted.filter(t=>!resolved.includes(t))
 const plan=panel(head('План дня',btn('task',I('plus')+'Задача','','quiet'))+compactPlan(day)+
 desk.horizon(day,activeTasks.slice(0,3).map(taskLine).join('')+(activeTasks.length>3?fold('Ещё · '+(activeTasks.length-3),activeTasks.slice(3).map(taskLine).join('')):'')+
 (resolved.length?fold('Завершено · '+resolved.length,resolved.map(taskLine).join('')):'')+
 suggestions.map(h=>cardLink('start',glyph(h.a),h.recovery?'День отдыха':E(planLabel(h)),h.id==='morning'?'11 минут · План при запуске дня':'В плане при запуске дня','',I('repeat'))).join('')+
 (!tasks.length&&!alerts.length&&!suggestions.length?hint(workSplit?'Личных задач пока нет.':'На этот день пока нет задач.'):''))+
 (later.length?cardLink('agenda',I('calendar'),'В планах',dateLabel(later[0].date)+(later[0].atTime?' · '+later[0].atTime:'')+' · '+E(later[0].title)+(later.length>1?' и ещё '+(later.length-1):'')):'')+
 (!over&&!open&&!quest?cardLink('quest',I('flag'),'Главный квест','Выбрать из плана или создать'):'')+
 (reminders.length?cardLink('backlog',I('clock'),'Осталось с прошлых дней',reminders.length+' '+plural(reminders.length,'задача','задачи','задач')):'')+
 (selected===today()&&!over?fold('Расписание',planTools()+(open&&spanishOffer(db,selected)?.suggested?btn('planSpanish','Испанский на сегодня','','link'):'')):'')+
 (open?btn('finish',I('moon')+(selected<today()&&!getDay(db,today())?'Завершить день и начать новый':'Завершить день')+(pending.length?' · '+pending.length+' в плане':''),'','secondary fill'):''),'planPanel')
 const events=day.events.length||day.notes.length?panel(fold('Записи за день · '+(unified(day.events).length+day.notes.length),unified(day.events).map(eventLine).join('')+day.notes.map(noteLine).join('')),'compact'):''
 const side=panel(profileLine(),'compact pathsPanel')
 const running=db.days.find(v=>v.status==='open'&&v.date!==selected)
 return (selected<today()&&!running&&canJumpToToday()?panel(cardLink('date',I('calendar'),'К сегодняшнему дню',dateLabel(today()),today()),'compact'):'')+(running?panel(cardLink('date',I('clock'),'Открыт день · '+dateLabel(running.date),'Вернуться к завершению',running.date),'compact'):'')+
 hero+(alerts.length?'<div class="alertStack">'+(alerts.length>2?'<div class="urgencyCount">Срочно · '+alerts.length+'</div>':'')+alerts.map(alertLine).join('')+'</div>':'')+dispatches()+state+coach()+(day.tasks.some(t=>t.type==='run'&&!t.state&&!model.complete.has(t.id))?'<p class="wxAdvice" hidden>Перед пробежкой проверь условия на маршруте. План сохранён.</p>':'')+haven.reminders(selected)+linkNotice()+(!db.settings.setupDone?act('setup',I('orbit')+'<span>Настроить AEON<small>4 шага · Режим, цели и быстрые кнопки</small></span>'+I('next'),'startGuide setupBanner'):'')+'<div class="columns"><div class="stack">'+plan+events+'</div><div class="stack">'+side+'</div></div>'
}
const taskOrder=(a,b)=>(a.atTime||'99:99').localeCompare(b.atTime||'99:99')||(a.due||'9999').localeCompare(b.due||'9999')
function upcoming(){
 return db.tasks.filter(t=>t.date>selected&&!t.state&&!model.complete.has(t.id)).sort((a,b)=>a.date.localeCompare(b.date)||taskOrder(a,b))
}
actions.agenda=()=>modal('В планах',upcoming().map(t=>cardLink('taskEdit',glyph(t.a),E(planLabel(t)),dateLabel(t.date)+(t.atTime?' · '+t.atTime:'')+ ' · '+A[t.a].name,t.id)).join('')+btn('futureTask',I('plus')+'Добавить задачу','','primary fill'))
actions.futureTask=()=>taskForm(null,{date:shift(today(),1)})
function planTools(){
 const active=cycleHabit(db)?.date<=today()
 return '<div class="planTools" role="group" aria-label="Расписание">'+
  act('agenda',I('calendar')+'В планах','planShortcut')+
  act('weekPlan',I('calendar')+'План недели','planShortcut','','План недели')+
  (available(db,selected,'sport')?act('rotation',I('pulse')+'Тренировки','planShortcut','',active?'Тренировки на 7 дней':'Тренировки · включить чередование'):'')+'</div>'
}
// Compact the old worldbuilding prompt only in the UI. Keep the saved label and history intact.
function planLabel(t){
 if(t?.a==='art'&&!t.wordGoal&&/^мир\s*·\s*хронология,\s*.+\s+или\s+персонаж$/iu.test((t.title||'').trim()))return 'Миростроение'
 return t?.title
}
function trainingStrip(){
 const h=cycleHabit(db)
 if(!h||h.date>today())return ''
 return act('rotation',workoutForecast(db,today()).map(r=>{
  const label=r.type?(r.type==='run'?'Бег':'Сила'):r.paused?'Пауза':'Отдых'
  return '<span class="'+(r.done?'logged':r.type?'scheduled '+r.type:'pause')+'" aria-label="'+dateLabel(r.date)+' · '+label+(r.done?' · выполнено':'')+'"><small>'+['Пн','Вт','Ср','Чт','Пт','Сб','Вс'][dow(r.date)]+'</small><b>'+(r.done?'✓ ': '')+Number(r.date.slice(-2))+'</b>'+label+'</span>'
 }).join(''),'trainingStrip')
}
function rotationButton(){
 const h=cycleHabit(db),date=today()
 if(!h||h.date>date)return btn('rotation',I('repeat')+(h?'Начать цикл сегодня':'Включить чередование тренировок'),'','link')
 return btn('rotation',I('repeat')+'Тренировки · ближайшие 7 дней','','link')
}
actions.rotation=()=>{
 const date=today(),h=cycleHabit(db),start=closed(getDay(db,date))?shift(date,1):date
 if(h&&h.date<=start){
  const rows=workoutForecast(db,date)
  return modal('Тренировки',sub('Плавающий цикл')+
   rows.map(r=>'<div class="line compactLine"><small>'+E(cap(weekday(r.date)))+' · '+todayLabel(r.date)+'</small><b>'+(r.done?'✓ ':'')+(r.type?r.type==='run'?'Бег':'Силовая':r.paused?'Пауза':'Отдых')+'</b></div>').join('')+
   hint('Прогноз предполагает выполнение тренировок. Если занятие пропущено, очередь сохраняется. После шести дней тренировок подряд в план попадёт отдых. Зарядка идёт отдельно.')+
   btn('weekPlan','План недели','','secondary fill'))
 }
 const fact=db.events.filter(e=>isWorkout(e)&&e.date===start).at(-1)
 const prior=db.events.filter(e=>isWorkout(e)&&e.date<start).sort((a,b)=>a.date.localeCompare(b.date)||(a.time||'').localeCompare(b.time||'')).at(-1)
 const existing=db.tasks.find(t=>t.date===start&&t.a==='sport'&&!t.state&&(['run','strength'].includes(t.type)||/^(бег|пробежка|силовая( тренировка)?)$/i.test(t.title)))
 const first=fact?.type||existing?.type||(existing?/силов/i.test(existing.title)?'strength':'run':prior?otherWorkout(prior.type):'run')
 modal('Чередование тренировок',sub('Старт · '+dateLabel(start))+
  (fact?hint('Уже записано · '+workoutName(first)+'. Повторно вводить результат не нужно.'):existing?hint('В плане уже есть «'+E(existing.title)+'». Задача сохранится.'):select('Первое занятие','first',[['run','Бег'],['strength','Силовая тренировка']],first))+
  hint('Бег и силовая чередуются после выполнения. После шести тренировочных дней подряд — отдых. Выходной можно взять раньше, очередь сохранится.')+
  hint('Цикл заменит расписание бега и силовой по дням недели. Зарядка и остальные задачи сохранятся.')+
  (!available(db,start,'sport')?hint('Атлетика на паузе. Цикл продолжится в первый доступный день.'):!getDay(db,start)?hint('Задача появится при открытии дня.'):''),
  f=>save(v=>startRotation(v,date,f.first||first),'Чередование включено'),'Включить цикл')
}

const restLabel='Сегодня день отдыха'
function workoutControls(t){
 if(!t?.cycle||day.day?.status!=='open'||t.date!==selected)return ''
 if(t.recovery)return cardLink('returnWorkout',I('moon'),'День отдыха','Вернуть тренировку · '+workoutName(t.type),t.id,I('repeat'))
 if(t.state||model.complete.has(t.id)||!available(db,t.date,'sport'))return ''
 const changed=otherWorkout(t.type)
 return '<div class="cycleControls">'+
  (trainingDays(db,shift(t.date,-1))>=6?hint('Позади шесть или больше дней тренировок подряд. Сегодня стоит отдохнуть.'):'')+
  btn('restWorkout',I('moon')+restLabel,t.id,'quiet')+btn('swapWorkout',I('repeat')+(changed==='run'?'Заменить на бег':'Заменить на силовую'),t.id,'link')+'</div>'
}
actions.restWorkout=k=>save(v=>changeWorkout(v,k,'rest'),'День отдыха · очередь сохранена')
actions.returnWorkout=k=>save(v=>changeWorkout(v,k,'undo'),'Тренировка возвращена')
actions.swapWorkout=k=>save(v=>changeWorkout(v,k,'swap'),'Тренировка заменена на сегодня')
function taskLine(t){
 if(t.recovery)return workoutControls(t)||hint('День отдыха · '+workoutName(t.type))
 const done=model.complete.has(t.id),suspended=!available(db,t.date,t.a)
 const guided=t.type==='morning'&&!done&&!t.state&&!suspended&&day.day?.status==='open'
 const result=(t.kmTarget||taskMode(t)==='quantity')&&db.events.find(e=>e.task===t.id)
 const written=result?.words||0
 const portion=t.kmTarget?(result?.distance||0)/t.kmTarget:t.wordGoal?written/t.wordGoal:t.countGoal?(result?.count||0)/t.countGoal:(t.progress||0)/100
 const trace=portion>0&&portion<1&&!done&&!t.state&&!suspended?'<i class="partTrace" style="--part:'+100*portion+'%;--ink:'+A[t.a].color+'"></i>':''
 const desc=t.kmTarget&&!t.state?fmt(result?.distance)+' / '+fmt(t.kmTarget)+' км'+(done?' · Выполнено':''):t.countGoal&&!t.state&&!suspended?fmt(result?.count)+' / '+fmt(t.countGoal)+' '+t.countUnit+(isLinkedTask(t)?' · '+syncLabel(t):done?' · Изменить':''):t.type==='post'&&!t.state&&!suspended?'Постов · '+fmt(result?(result.posts??1):0)+' / 1'+(done?' · Изменить':''):t.wordGoal&&!t.state&&!suspended?fmt(written)+' / '+fmt(t.wordGoal)+' слов'+(done?' · Выполнено':''):guided?'11 минут · Открыть план и таймер':done?'Выполнено':t.state==='moved'?'Перенос на '+dateLabel(t.to):t.state==='excused'?'Объективная причина':t.state==='protected'?'Серия защищена':t.state==='missed'?'Пропуск':suspended?'Приостановлено':[t.staged||t.progress?(t.progress||0)+'%':'',dueText(t),containers().find(x=>key(x)===t.parent)?.title].filter(Boolean).join(' · ')
 const enter=guided?'warmup':done||(!suspended&&!t.state&&t.type!=='morning'&&!isThreads(t)&&(t.countGoal||(['sport','learn','money','art','media','rest'].includes(t.a)||!t.habit&&['home','work'].includes(t.a))))?'done':'taskEdit'
 const payment=done&&db.events.find(x=>x.task===t.id)
 const expense=payment&&charge(db,payment)
 const body=glyph(t.a)+'<span class="grow">'+(t.atTime?'<time class="planTime">'+E(t.atTime)+'</time> ':'')+E(planLabel(t))+(desc?'<small>'+E(desc)+(expense?' · −'+rub(expense.amount):'')+'</small>':'')+trace+'</span>'+(day.day?.quest===t.id?I('flag'):'')
 return '<div class="taskLine '+(done?'done':'')+'">'+act('done',done?I('check'):'','box',t.id,done?'Открыть результат':'Выполнить '+planLabel(t))+act(enter,body,'taskBody',t.id)+(enter!=='taskEdit'&&!done?act('taskEdit',I('more'),'taskOptions',t.id,'Настроить задачу · '+planLabel(t)):'')+'</div>'
}
const taskBy=k=>db.tasks.find(t=>t.id===k)
function factInfo(e){
 const cost=charge(db,e)
 const details=[cost?'−'+rub(cost.amount)+' · '+cost.category:null,e.source==='aeon-link'?'AEON LINK':null,e.fresh?fmt(e.fresh)+' '+plural(e.fresh,'новое слово','новых слова','новых слов'):null,e.reviews?'Повторов · '+e.reviews:null,e.drills?'Заданий · '+e.drills:null,e.learned?'Проверено · '+e.learned:null,e.ongoing?'В развитии':e.kind==='record'&&!e.auto?e.result:e.kind==='project'?(e.baseline?'Начальное состояние · ':'')+e.progress+'%':null,e.amount?rub(e.amount):null,e.distance&&!e.auto?fmt(e.distance)+' км':null,e.seconds?duration(e.seconds):e.minutes?mins(e.minutes):null,e.volume?e.volume+' повт.':null,e.words?fmt(e.words)+' слов':null,e.type==='post'?'Постов · '+fmt(e.posts??1):null,e.count&&!e.words&&!(e.fresh&&taskBy(e.task)?.countGoal)&&e.type!=='post'?fmt(e.count)+' '+(taskBy(e.task)?.countUnit||'ед.'):null,e.category,e.quality==='test'?'Проверка':null]
 return details.filter(Boolean).join(' · ')
}
function eventLine(e){
 const gain=model.paid.get(e.id)
 return cardLink('event',glyph(e.aspects[0]),E(db.events.find(x=>x.id===e.costOf)?.title||e.title),E((page==='log'?[e.time,A[e.aspects[0]].name,kinds[e.kind]].filter(Boolean).join(' · '):e.date===selected&&page==='home'?e.time||A[e.aspects[0]].name:dateLabel(e.date))+(factInfo(e)?' · '+factInfo(e):'')),e.id,gain?'<span class="value">+'+gain+' XP</span>':I('next'))
}
const noteLine=n=>cardLink('note',I(n.entryKind==='note'?'pen':'calendar'),E(n.title),E((page==='log'?'':dateLabel(n.date)+' · ')+(n.tone||'Нейтральное')),n.id)
actions.nav=nav;actions.area=a=>nav('area',a)
const protectDraft=()=>!B.querySelector('form[data-unsaved="yes"]')||confirm('Закрыть форму и удалить несохранённый ввод?')
actions.close=()=>{if(protectDraft())close()}
actions.guide=k=>{close();openGuide(k)}
const fold=(title,body,open=false)=>'<details class="fold"'+(open?' open':'')+'><summary>'+title+'</summary>'+body+'</details>'
const normalizeQuery=s=>s.toLocaleLowerCase('ru').replaceAll('ё','е').trim()
const directory=[
 ['linkOpen','orbit','AEON LINK','Работы сайта и хронология','','линк разделённый мир начисления'],
 ['nav','book','Хроника','Записи и события','log','журнал исправить изменить удалить'],
 ['weekPlan','calendar','План недели','Расписание занятий','','график планировать тренировки'],
 ['nav','chart','Ретроспектива','Календарь и отчёты','history','итоги месяц год неделя'],
 ['nav','xp','Развитие','Уровень и мастерство','profile','сигнатура герб навыки опыт рейтинг правила xp'],
 ['nav','cup','Сокровищница','Награды и инвентарь','vault','медали достижения артефакты'],
 ['nav','store','Атриум','Магазин и баланс','shop','кванты сферы лицензии купить'],
 ['nav','settings','Настройки','Цели, копии и обновления','settings','бэкап экспорт импорт восстановить резервная копия скачать версия'],
 ['guide','book','Руководство','Помощь по разделам','','подсказки обучение инструкция'],
 ['task','task','Новая задача','','','добавить задачу запланировать план'],
 ['agenda','clock','Будущие задачи','','','завтра в планах'],
 ['habits','repeat','Привычки и расписание','','','серия регулярные задачи повторы'],
 ['rotation','pulse','Чередование тренировок','','','цикл восстановление выходной заменить отдых'],
 ['intervals','calendar','Интервалы','','','отпуск поездка дежурство командировка'],
 ['goals','target','Нормы и цели','','','лимиты финансовые буфер резерв бюджет'],
 ['setup','orbit','Настроить AEON','','','первые шаги быстрые кнопки избранное'],
 ['diagnostics','chart','Диагностика','','','json проверка'],
 ['health','moon','Сон и состояние','','','энергия самочувствие режим здоровье'],
 ['note','book','Событие хроники','','','заметка написать'],
 ['project','flag','Проект или достижение','','','создать добавить рекорд направление'],
 ['linkLog','book','Операции LINK','','','отменить начисление история линк'],
 ['linkRetro','chart','Ретроспектива сайта','','','фракции белая зона линк'],
 ['linkTab','orbit','Подключения LINK','','sources','хронология подключить линк'],
 ['nav','orbit','Нексус','','map','галактика звезды nexus'],
 ['landscapes','horizon','Пейзажи Горизонта','','','сезон фон время года'],
 ['entry','pulse','Подтягивания','Силовая тренировка','sport/strength','повторы подходы турник силовые силовая тренировка'],
 ['entry','pulse','Бег','Дистанция и время','sport/run','пробежка километры темп'],
 ['entry','book','Испанский язык','Новые слова и практика','learn/spanish','испанского словарь повторения грамматика изучение'],
 ['entry','pen','Писательство','Записать объём текста','art/write','слова написано слов книга'],
 ['entry','pen','Публикация','Пост в Threads','media/post','посты тредс'],
 ['entry','pulse','Отжимания','Силовая тренировка','sport/strength/Отжимания','подходы'],
 ['entry','pulse','Пресс','Силовая тренировка','sport/strength/Пресс','упражнения'],
 ['habit','repeat','Регулярная задача','Создать привычку','','повторение расписание ежедневная'],
 ['planSpanish','calendar','Испанский на сегодня','Добавить в план','','испанский язык расписание'],
 ['newTopic','book','Языковой профиль','Создать в Познании','learn','база слов словарь язык'],
 ['nap','moon','Дневной сон','Отдых','','дремать восстановление'],
 ['nav','book','Кулинарная книга','Пространство','kitchen','рецепты кухня еда быт готовить аэрогриль'],
 ['nav','book','Медиатека','Отдых','cinema','кино фильм сериал tmdb музыка группа исполнитель'],
 ...aspects.map(a=>['area','grid',a.name,a.desc,a.id,quickLabels[a.id]+' '+Object.values(types[a.id]).join(' ')]),
 ...Object.entries(types).flatMap(([a,group])=>Object.entries(group).filter(([id])=>!['strength','run','spanish','write','post'].includes(id)).map(([id,name])=>['entry','plus',name,A[a].name,a+'/'+id,'записать '+(id==='expense'?'покупка расход трата':'')]))
]
const menuItem=([action,icon,title,desc,value])=>cardLink(action,I(icon),E(title),E(desc),value)
function finder(title,body){
 modal(title,'<div class="findBar"><input id="findAction" type="search" aria-label="Найти действие или проект" placeholder="Поиск по функциям и проектам" autocomplete="off"></div><div id="defaultActions">'+body+'</div><div id="foundActions" aria-live="polite"></div>')
 const input=$('findAction'),output=$('foundActions')
 input.oninput=()=>{
  const q=normalizeQuery(input.value)
  $('defaultActions').hidden=!!q
  if(!q){output.innerHTML='';return}
  const items=directory.concat(containers().map(x=>['branch','flag',x.title,A[x.aspects[0]].name,x.id,kinds[x.kind]]),
   day.tasks.filter(x=>!x.state).map(t=>['taskEdit','task',planLabel(t),'План дня',t.id,'задача']))
  const matches=items.filter(x=>(x[0]!=='planSpanish'||spanishOffer(db,today()))&&q.split(/\s+/).every(word=>normalizeQuery([x[2],x[3],x[5]].join(' ')).includes(word)))
  matches.sort((x,y)=>Number(normalizeQuery(y[2]).startsWith(q))-Number(normalizeQuery(x[2]).startsWith(q)))
  output.innerHTML=matches.map(menuItem).join('')||hint('Поиск по одному слову, например «отпуск» или «бег».')+menuItem(directory[8])
  B.scrollTop=0
 }
 input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();if(output.children.length===1)output.querySelector('button')?.click()}}
}
actions.more=()=>finder('Все разделы',directory.slice(0,4).map(menuItem).join('')+
 fold('Развитие, награды и магазин',directory.slice(4,7).map(menuItem).join(''))+
 fold('Расписание и цели',directory.slice(10,15).map(menuItem).join(''))+
 menuItem(directory[7])+menuItem(directory[8]))
actions.entry=value=>{
 const [a,type,exercise]=value.split('/')
 eventEditor(null,a,null,'activity',null,{type,exercise})
}
actions.quickClassic=()=>{
 const favorites=shortcuts(db.settings)
 const other=aspects.map(a=>a.id).filter(k=>!favorites.includes(k))
 const choices=keys=>'<div class="choices">'+keys.map(k=>areaControl('log',k,quickLabels[k],'choice')).join('')+'</div>'
 finder('Добавить',cardLink('task',I('task'),'Новая задача','Запланировать дело')+
 sub('Записать результат')+choices(favorites)+fold('Другие Аспекты',choices(other))+
 fold('Проект, событие или состояние',[19,18,17].map(i=>menuItem(directory[i])).join('')))
}
const inputKinds=[['activity','Активность','pulse'],['task','Задача','check'],['event','Событие','calendar'],['note','Заметка','book']]
let voice=null
function quickMenu(initial='',draft={}){
 let kind=initial
 const speech=window.SpeechRecognition||window.webkitSpeechRecognition
 modal('Новая запись','<div class="quickComposer">'+sub('Тип записи')+
 '<div class="typeGrid">'+inputKinds.map(([id,n,icon])=>'<button type="button" data-kind="'+id+'">'+I(icon)+'<span>'+n+'</span></button>').join('')+'</div>'+
 sub('Аспект')+'<div class="typeGrid areaGrid">'+aspects.map(a=>'<button type="button" data-area="'+a.id+'">'+glyph(a.id)+'<span>'+a.name+'</span></button>').join('')+'</div>'+
 (speech?'<button type="button" id="dictate" class="secondary fill">Голосовой ввод</button><div id="transcription" hidden>'+field('Проверь текст','speech',draft.title||'','text','maxlength="90"')+'</div>':'')+
 '<div class="line">'+btn('quickClassic','Все действия','','quiet')+pill(todayLabel(db.days.find(d=>d.status==='open')?.date||selected))+'</div></div>')
 const update=()=>{
  B.querySelectorAll('[data-kind]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.kind===kind))
  B.querySelectorAll('[data-area]').forEach(x=>x.setAttribute('aria-disabled',!kind))
 }
 B.querySelectorAll('[data-kind]').forEach(x=>x.onclick=()=>{kind=x.dataset.kind;update()})
 update()
 if(speech)$('dictate').onclick=()=>{
  if(voice){voice.stop();return}
  const engine=voice=new speech(),b=$('dictate'),output=$('transcription')
  engine.lang='ru-RU'
  engine.onresult=e=>{
   if(!output.isConnected)return
   output.hidden=false
   output.querySelector('input').value=e.results[0][0].transcript.slice(0,90)
  }
  engine.onerror=()=>{if(b.isConnected)b.textContent='Доступен ручной ввод'}
  engine.onend=()=>{if(voice===engine)voice=null;if(b.isConnected)b.textContent='Голосовой ввод'}
  b.textContent='Слушаю · остановить'
  try{engine.start()}catch{voice=null;b.textContent='Доступен ручной ввод'}
 }
 B.querySelectorAll('[data-area]').forEach(x=>x.onclick=()=>{
  if(!kind)return toast('Сначала выбери тип записи')
  const a=x.dataset.area,title=B.querySelector('[name=speech]')?.value||draft.title||''
  const date=draft.date||db.days.find(d=>d.status==='open')?.date||(kind==='task'&&closed(day.day)&&selected===today()?shift(selected,1):selected)
  voice?.abort()
  if(kind==='activity'){
   if(a==='rest'&&!title&&!draft.note&&date===selected)return actions.restLog()
   eventEditor(null,a,null,'activity',null,{date})
  }else if(kind==='task'){
   if(a==='work'&&db.workDesk&&!title)return desk.add()
   taskForm(null,{a,date,title})
  }else noteEditor('',kind,a,date)
  const form=$('form')
  if(!form)return
  const fields=form.elements
  if(fields.title&&title){fields.title.value=title;fields.title.dispatchEvent(new Event('input',{bubbles:true}))}
  if(fields.note&&(draft.note||draft.text))fields.note.value=draft.note||draft.text
  if(fields.text&&(draft.note||draft.text))fields.text.value=draft.text||draft.note
  if((title||draft.note||draft.text)&&$('entryOptions'))$('entryOptions').open=true
  if(date!==today()&&fields.date&&$('entryOptions'))$('entryOptions').open=true
  const back=document.createElement('button')
  back.type='button';back.className='quickBack';back.textContent='‹  '+inputKinds.find(k=>k[0]===kind)[1]+'   /   '+A[a].name+'   ·   '+todayLabel(date)
  form.prepend(back)
  let changed=false
  form.addEventListener('input',()=>{changed=true;form.dataset.unsaved='yes'})
  back.onclick=()=>{
   if(changed&&!confirm('Вернуться к выбору? Сохранятся название, текст и дата. Специальные поля придётся заполнить заново.'))return
   const f=Object.fromEntries(new FormData(form))
   quickMenu(kind,{title:f.title,note:f.note,text:f.text,date:f.date})
  }
 })
}
actions.quick=()=>quickMenu()
function pairEditor(form,a,e,cost,options){
 const second=form.elements.second
 if(!second)return
 const wrap=document.createElement('details')
 wrap.className='pairBox'
 const label=document.createElement('summary')
 wrap.append(label,second.parentElement)
 if(cost?.isConnected)wrap.append(cost)
 options.before(wrap)
 const suggestion=({learn:'money',art:'media',sport:'rest',home:'money',work:'learn',media:'art',rest:'money',money:'home'})[a]
 const b=document.createElement('button')
 b.type='button';b.className='chip'
 b.textContent='Связать · '+A[suggestion].name
 const refresh=()=>{
  const paid=form.elements.hasCost?.checked
  label.textContent='Второй Аспект'+(second.value?' · '+A[second.value].name:paid?' · Финансы':'')
  b.hidden=!!second.value||paid||suggestion==='money'&&!cost?.isConnected
 }
 b.onclick=()=>{
  second.value=suggestion
  second.dispatchEvent(new Event('change',{bubbles:true}))
 }
 wrap.insertBefore(b,second.parentElement)
 if(second.value||charge(db,e))wrap.open=true
 if(!second.dataset.bound){
  second.addEventListener('change',()=>{
   const has=form.elements.hasCost
   if(has&&second.value==='money'&&!has.checked){has.checked=true;has.dispatchEvent(new Event('change',{bubbles:true}))}
   refresh()
  })
  second.dataset.bound='1'
 }
 wrap.addEventListener('change',refresh)
 refresh()
}

actions.date=date=>{if(date>today())return actions.agenda();selected=date;refresh();nav('home')}
actions.chooseDate=()=>modal('День',field('Дата','date',selected,'date','required max="'+today()+'"')+(canJumpToToday()?btn('date','Сегодня',today(),'secondary fill'):''),f=>actions.date(f.date),'Перейти')
actions.tier=t=>taskForm(null,{tier:Number(t)})
const warmup=[
 ['Лёгкий шаг',90,'Начать медленно, двигать руками в такт. Сохранять свободное дыхание.'],
 ['Повороты головы',45,'По 3 раза в каждую сторону. Смотреть прямо, мягко повернуть голову и вернуться в центр. Без запрокидывания.'],
 ['Кисти',45,'Согнуть руки. Сделать по 6 небольших кругов кистями в обе стороны. Пальцы расслаблены.'],
 ['Локти',45,'Плавно сгибать и разгибать руки по 8 раз. Не выпрямлять локти рывком.'],
 ['Плечи и руки',45,'По 5 кругов плечами вперёд и назад. Затем 5 раз развести руки в стороны до комфортной высоты и опустить.'],
 ['Лопатки',45,'Вытянуть руки вперёд, затем мягко отвести локти назад, сближая лопатки. Повторить 6–8 раз.'],
 ['Повороты корпуса',45,'Руки перед грудью. По 4 плавных поворота в каждую сторону. Таз смотрит вперёд, стопы на полу.'],
 ['Боковые наклоны',45,'По 4 раза в каждую сторону. Скользить ладонью вдоль бедра, возвращаться в центр.'],
 ['Стопы',45,'Держаться за устойчивую опору. Приподнять стопу, сделать по 4 круга в обе стороны. Сменить ногу.'],
 ['Раскрытие бедра',60,'С опорой поднять согнутое колено невысоко, отвести в сторону и вернуть. По 4 раза каждой ногой.'],
 ['Полуприседания',60,'8–10 раз. Отвести таз немного назад, пятки оставить на полу, колени по направлению носков. Опора по необходимости.'],
 ['Подъёмы на носки',45,'10–12 раз. Придерживаясь за опору, плавно приподнять пятки и медленно опускать их.'],
 ['Шаг назад и вытяжение',45,'Небольшой шаг назад, потянуться руками вверх без прогиба в пояснице. По 3 раза с каждой ноги, затем спокойно постоять.']
]
// Project a joint rig onto the canvas. Segment lengths stay fixed as limbs rotate.
function demo(i,phase){
 const canvas=$('motion')
 if(!canvas)return
 const c=canvas.getContext('2d'),pi=Math.PI
 const s=Math.sin(phase*2*pi),u=(1-Math.cos(phase*2*pi))/2
 const yaw=[3,5,9,10,11,12].includes(i)?.79:.17
 const add=([x,y,z],a,b,d)=>[x+a,y+b,z+d]
 const roll=i===7?s*.23:0,turn=i===6?s*.51:0
 const base=[0,0,0]
 function pt([x,y,z]){return [150+Math.cos(yaw)*x+Math.sin(yaw)*z,110+y-.09*(z*Math.cos(yaw)-x*Math.sin(yaw))]}
 function line(a,b,w=5,color='#b5baff'){
  c.beginPath();c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.moveTo(...pt(a));c.lineTo(...pt(b));c.stroke()
 }
 function dot(p,r,color){c.beginPath();c.arc(...pt(p),r,0,2*pi);c.fillStyle=color;c.fill()}
 c.clearRect(0,0,300,220)
 c.beginPath();c.ellipse(150,205,64,6,0,0,2*pi);c.strokeStyle='#9eaeff50';c.lineWidth=1;c.stroke()
 const squat=i===10?u*.58:0,heel=i===11?u*8:0
 const hip=add(base,0,9+84*(1-Math.cos(squat))-heel,-28*Math.sin(squat))
 const bend=squat*.53
 const neck=add(hip,54*Math.sin(roll),-54*Math.cos(roll)*Math.cos(bend),54*Math.sin(bend))
 const head=add(neck,15*Math.sin(roll),-15*Math.cos(roll),0)
 const arm=(side)=>{
  const a=add(neck,18*side*Math.cos(turn),5+18*side*Math.sin(roll),18*side*Math.sin(turn))
  const lift=i===4?u*1.56:i===12?u*2.85:0
  const forward=i===0?-.5*s*side:i===10?1.45*u:i===5?1.56-2.1*u:i===6?.6:0
  const b=add(a,side*27*Math.sin(lift),27*Math.cos(lift)*Math.cos(forward),27*Math.sin(forward))
  const flex=i===3?u*2.35:i===2?1.45:i===5?1.56:i===6?2.45:forward
  const wrist=add(b,i===6?-side*15:side*25*Math.sin(lift),25*Math.cos(lift)*Math.cos(flex),i===6?13:25*Math.sin(flex))
  const hand=i===2?add(wrist,6*Math.cos(phase*4*pi),6*Math.sin(phase*4*pi),4):add(wrist,...wrist.map((x,j)=>(x-b[j])*.24))
  line(neck,a,8);line(a,b,7);line(b,wrist,5);line(wrist,hand,4,'#e1eaff');dot(b,3.3,'#e7eaff')
 }
 for(const side of [-1,1]){
  const a=add(hip,side*11,0,0)
  const v=Math.max(0,side*s)
  const kneeAngle=i===0?v*.58:i===9?1.03*v:i===8&&side===1?.65:i===12?-.53*v:squat
  const out=i===9?Math.sin(phase*4*pi)*.47+.5:0
  const b=add(a,side*42*Math.sin(out)*Math.sin(kneeAngle),42*Math.cos(kneeAngle),42*Math.cos(out)*Math.sin(kneeAngle))
  const lower=i===10?-Math.asin(Math.sin(squat)/3):i===8&&side===1?-.7:i===12?-.53*v:0
  const foot=add(b,0,42*Math.cos(lower),42*Math.sin(lower))
  const circle=i===8&&side===1
  const toes=add(foot,circle?9*Math.cos(phase*4*pi):side*4,circle?8*Math.sin(phase*4*pi):heel,13)
  line(hip,a,9);line(a,b,10,'#969eea');line(b,foot,7);line(foot,toes,6);dot(b,4,'#e1e9ff')
 }
 arm(-1);line(hip,neck,17,'#858bdd');line(hip,neck,2,'#bac9ff')
 line(neck,head,7);dot(head,10,'#dfe5ff')
 const gaze=i===1?s*1.08:turn
 dot(add(head,10*Math.sin(gaze),0,10*Math.cos(gaze)),2.5,'#564592')
 arm(1)
}
const stamp=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
const caution='Двигаться без усилия и в удобной амплитуде. При боли, головокружении или плохом самочувствии остановиться.'
const warmList=()=>warmup.map(([name,time,tip])=>'<details><summary>'+stamp(time)+' · '+name+'</summary>'+hint(tip)+'</details>').join('')
const warmPreview=()=>'<details><summary>План зарядки · 11 минут</summary>'+hint('Стоя, без прыжков. Таймер доступен в плане после начала дня.')+warmList()+hint(caution)+'</details>'
actions.warmup=k=>{
 const t=taskBy(k)
 if(!t||t.type!=='morning'||t.state||model.complete.has(k)||day.day?.status!=='open'||!available(db,t.date,t.a))return
 const button=(key,title,cls='secondary fill')=>'<button type="button" class="'+cls+'" id="warm'+key+'">'+title+'</button>'
 function overview(){
  modal('Утренняя зарядка','<div class="orbitIntro"><h2>11 минут · 13 движений</h2><p>Стоя, без инвентаря. Схема показывает движение. Ориентироваться на повторы, таймер примерный. Переходить дальше вручную.</p></div>'+hint(caution)+button('Go','Начать по шагам','primary fill')+warmList()+btn('taskEdit','Изменить задачу',k,'link'))
  $('warmGo').onclick=()=>step(0)
 }
 function step(i){
  if(i===warmup.length){
   modal('Зарядка завершена',hint('Отметить зарядку в плане дня?')+btn('done','Отметить выполнение',k,'primary fill')+btn('close','Закрыть без отметки','','secondary fill'))
   return
  }
  const [name,seconds,tip]=warmup[i]
  modal('Зарядка · '+(i+1)+' из '+warmup.length,'<div class="orbitIntro"><div class="orbitSteps">'+warmup.map((_,j)=>'<i class="'+(j<=i?'lit':'')+'"></i>').join('')+'</div><h2>'+name+'</h2><p>'+tip+'</p></div>'+
   '<div class="warmStage"><canvas id="motion" width="300" height="220" aria-label="Схема движения"></canvas><div id="warmClock" role="timer" style="width:104px;aspect-ratio:1;margin:14px auto;border-radius:50%;display:grid;place-items:center;box-shadow:0 0 24px #996cff36;font:600 25px system-ui;font-variant-numeric:tabular-nums"></div></div>'+
   hint(i<warmup.length-1?'Далее · '+warmup[i+1][0]:'Последнее движение')+button('Pause','Пауза','primary fill')+pair(button('Back',i?'Назад':'К плану'),button('Next',i<warmup.length-1?'Дальше':'Завершить'))+hint(caution))
  const clock=$('warmClock'),pause=$('warmPause')
  let left=seconds*1000,until=performance.now()+left,running=true
  function paint(){
   clock.textContent=stamp(Math.ceil(left/1000))
   clock.style.background='radial-gradient(closest-side,#17193b 93%,transparent 95%),conic-gradient(#c0acff '+left/(seconds*10)+'%,#393957 0)'
  }
  function tick(){
   if(!S.open||!clock.isConnected)return clearInterval(timer)
   if(!running)return
   left=Math.max(0,until-performance.now())
   paint()
   if(!left){running=false;pause.textContent='Повторить';$('warmNext').className='primary fill'}
   else if(document.hidden){running=false;pause.textContent='Продолжить'}
  }
  pause.onclick=()=>{
   if(running){left=Math.max(0,until-performance.now());running=false;pause.textContent=left?'Продолжить':'Повторить'}
   else{left=left||seconds*1000;until=performance.now()+left;running=true;pause.textContent='Пауза';$('warmNext').className='secondary fill'}
   paint()
  }
  $('warmNext').onclick=()=>step(i+1)
  $('warmBack').onclick=()=>i?step(i-1):overview()
  paint()
  const timer=setInterval(tick,200)
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  const speed=[1.6,10,6,5,7,6,10,10,6,7,6,4,7][i]
  const animate=()=>{
   if(!clock.isConnected||!S.open)return
   if(running)demo(i,reduced?.22:(seconds*1000-left+(running?Math.max(0,performance.now()-until+left):0))/(speed*1000))
   if(!reduced)requestAnimationFrame(animate)
  }
  animate()
 }
 overview()
}
function dayForm(){
 const period=interval(db,selected),d=day.day||period||{},past=selected<today()
 if(!past&&!day.day&&db.days.some(t=>t.status==='open'))return modal('День ещё открыт',hint('Предыдущий день можно закончить сейчас без штрафа.')+cardLink('date',I('moon'),'Вернуться к открытому дню','',db.days.find(t=>t.status==='open').date))
 const choices=day.tasks.filter(t=>!t.state&&!t.backlog&&t.type!=='morning').map(t=>[t.id,planLabel(t)])
 modal(day.day?'Сон и состояние':past?'Восстановить день':'Начать день',
 sub(dateLabel(selected))+pair(field('Засыпание','bed',d.bed||'','time'),field('Пробуждение','wake',d.wake||'','time'))+
 check('noSleep','Без сна',d.noSleep)+'<div id="hpPreview"></div>'+
 num('Дневной сон, мин','nap',d.nap||0,720)+
 select('Режим дня','context',contexts,d.context||0)+
 (!past?'<div id="periodOptions">'+(period?hint('Интервал «'+E(contexts[period.context])+'» по '+dateLabel(period.end)+'. Смена режима затронет только этот день.'):'')+
 check('repeatContext',period?'Изменить дату окончания интервала':'Сохранить режим на несколько дней')+
 field('По какую дату включительно','through',period?.end||selected,'date','min="'+selected+'" required')+'</div>':'')+
 pair(select('Самочувствие','health',health,d.health||0),select('Степень','severity',[[1,'Лёгкая'],[2,'Средняя'],[3,'Тяжёлая']],d.severity||1))+
 (!day.day?select('Главный квест','quest',[['','Выбрать позже'],...choices,['new','Создать задачу']],day.day?.quest||'')+
 '<div id="newQuest">'+field('Название','title','','text','maxlength="90"')+select('Аспект','a',areas,'work')+'</div>'+
 (past?hint('Пропущенные показатели останутся без оценки.'):fold('Утренняя зарядка',check('morning','Включить в план',db.settings.morning!==false)+warmPreview())):'')+
 '<details><summary>Доступность Аспектов</summary>'+hint('Снять отметку для недоступной области. Добровольные результаты можно записывать в любом случае.')+'<div id="availability"></div></details>',
 (f,form)=>{
  const value=readState(f)
  if(!f.noSleep&&(!!f.bed!==!!f.wake||f.bed&&f.bed===f.wake))throw Error('Нужны оба значения времени или два пустых поля.')
  if(totalSleep(value)>1440)throw Error('Общий сон превышает 24 часа.')
  if(f.quest==='new'&&!f.title.trim())throw Error('Не указано название квеста.')
  const existing=day.day
  if(f.quest==='new')value.quest=id()
  if(f.quest&&f.quest!=='new')value.quest=f.quest
  value.paused=aspects.map(a=>a.id).filter(a=>!f['allow_'+a])
  save(v=>{
   if(f.repeatContext)setPeriod(v,selected,f.through,value.context)
    if(f.quest==='new')v.tasks.push({id:value.quest,title:f.title.trim(),date:selected,a:f.a,weight:2,tier:0,progress:0})
   if(existing)Object.assign(getDay(v,selected),value)
   else if(past)v.days.push({...value,status:'recovered'})
   else{
    openDay(v,value,!!f.morning)
   }
  },existing?'Состояние обновлено':past?'День восстановлен':'День открыт')
  if(!past&&!existing&&db.timelineLink?.enabled){linkAttempt=0;syncLink()}
 },day.day?'Сохранить':past?'Восстановить':'Начать день')
 function readState(f){return {date:selected,bed:f.noSleep?'':f.bed,wake:f.noSleep?'':f.wake,noSleep:!!f.noSleep,health:+f.health,severity:+f.health?+f.severity:0,nap:+f.nap||0,context:+f.context}}
 const form=$('form')
 const update=()=>{
  const f=Object.fromEntries(new FormData(form)),s=readState(f),hp=energy(s,day.events)
  if(!past){
    const same=!period||period.context===s.context
    form.elements.repeatContext.disabled=!same
    form.elements.repeatContext.parentElement.hidden=!same
    form.elements.through.parentElement.hidden=form.elements.through.disabled=!same||!f.repeatContext
   }
   form.elements.severity.parentElement.hidden=!s.health
  form.elements.health.parentElement.parentElement.style.gridTemplateColumns=s.health?'':'1fr'
  form.elements.bed.disabled=form.elements.wake.disabled=s.noSleep
  if($('newQuest'))$('newQuest').hidden=f.quest!=='new'
  $('hpPreview').innerHTML=hp==null?hint('Сон можно указать позднее.'):hint(sleepInfo(s))+metrics(stat('Сон',sleepText(s))+stat('Энергия',hp+' HP'))
 }
 const avail=(c)=>$('availability').innerHTML=aspects.map(a=>check('allow_'+a.id,a.name,!paused(c).includes(a.id))).join('')
 avail(d);update();form.oninput=update;form.elements.context.onchange=()=>avail({context:+form.elements.context.value})
}
actions.start=morningPanel;actions.health=dayForm
function taskForm(t=null,override={}){
 if(t?.a==='work'&&db.workDesk&&!t.state&&!t.countGoal&&!t.wordGoal&&!model.complete.has(t.id)&&!t.habit)return actions.wkEdit(t.id)
 if(!t&&page==='area'&&area==='work'&&!Object.keys(override).length)return desk.add()
 const q={title:'',date:closed(day.day)&&selected===today()?shift(today(),1):selected,a:page==='area'?area:'work',weight:2,tier:1,...override,...t}
 const done=t&&model.complete.has(t.id)
 if(done)return eventEditor(db.events.find(e=>e.task===t.id))
 if(t?.state)return modal(planLabel(t),hint(t.state==='moved'?'Задача перенесена на '+dateLabel(t.to):'Решение сохранено.')+hint(E(t.reason||''))+(t.state==='moved'?btn('taskEdit','К перенесённой задаче',db.tasks.find(x=>x.from===t.id)?.id||''):btn('undoTask','Вернуть в план',t.id)))
 const preset=!!(q.microCount||q.wordGoal||q.type==='post')
 const fixed=!!(q.habit||q.type||q.cycle)
 const hasCount=q.countGoal&&db.events.some(e=>e.task===q.id)
 const mode=taskMode(q)
 const options=[['once','Разовая'],['staged','Поэтапная'],['quantity','Количественная']]
 modal(t?'Задача · '+dateLabel(q.date):override.quest?'Новый главный квест':'Новая задача',
 field('Название','title',planLabel(q)||'','text','required maxlength="90" placeholder="Что предстоит сделать?"')+
 select('Аспект','a',areas,q.a)+check('urgent','Срочно',q.urgent)+
 pair(field('В план на','date',q.date,'date',t?'readonly':'required'),field('Время','atTime',q.atTime||'','time'))+
 (preset?hint(q.microCount?'Цель · '+fmt(q.countGoal)+' '+E(q.countUnit):q.wordGoal?'Количественная · '+fmt(q.wordGoal)+' слов':'Количественная · 1 пост'):
  (fixed||hasCount?hint(options.find(([id])=>id===mode)[1]):select('Тип задачи','taskMode',options,mode))+
  '<div id="stages"><label>Прогресс · <output id="percent">'+(q.progress||0)+'%</output>'+inp('progress',q.progress||0,'range','min="0" max="99"')+'</label></div>'+
  '<div id="counter">'+pair(num('Цель','countGoal',q.countGoal||'',999999,1,true),field('Единица','countUnit',q.countUnit||'','text','required maxlength="24" placeholder="Например, стр." '+(hasCount?'readonly':'')))+'</div>')+
 '<p class="hint" id="taskHelp"></p>'+
 '<details id="taskExtra"  '+(q.due&&q.due!==q.date||mode==='staged'?'open':'')+'><summary>Проект, срок и сложность</summary>'+parentField+
 pair(select('Сложность','weight',weightNames,q.weight),field('Крайний срок','due',q.due||'','date'))+
 (q.type==='run'||!fixed?'<div id="runTarget">'+num('План бега, км','kmTarget',q.kmTarget||'',1000,.01,false,true)+'</div>':'')+
 '<p class="hint" id="xpPreview"></p>'+(q.habit?hint('Изменение связи применяется и к будущим повторам.'):'')+'</details>'+
 (day.day&&q.date===selected&&!closed(day.day)&&t?.type!=='morning'?check('main','Сделать главным квестом',!!override.quest||!!q.id&&day.day.quest===q.id):'')+
 (t?.cycle?workoutControls(t):'')+
 (t?btn('resolve',t.cycle?'Другие решения':'Перенести или отменить',t.id,'secondary fill'):''),f=>{
  if(!f.title.trim())throw Error('Не указано название задачи.')
  const item={...q,urgent:!!f.urgent,title:f.title.trim(),id:q.id||id(),a:f.a,date:f.date||q.date,weight:+f.weight,tier:q.tier,parent:f.parent||undefined,due:f.due,progress:+f.progress||0}
  const chosen=f.taskMode||mode
  if(item.a==='sport'&&f.kmTarget&&chosen==='once'){
   item.kmTarget=+f.kmTarget
   if(!item.type)item.type='run'
  }else delete item.kmTarget
  if(t?.due!==item.due&&t)item.deadlineHistory=[...(t.deadlineHistory||[]),{from:t.due||'',to:item.due||'',at:new Date().toISOString()}]
  if(f.atTime)item.atTime=f.atTime
  else delete item.atTime
  if(!preset){
   item.staged=chosen==='staged'
   if(!item.staged)item.progress=0
   if(chosen==='quantity'){
    item.countGoal=Number(f.countGoal)
    item.countUnit=f.countUnit.trim()
    if(!item.countUnit)throw Error('Не указана единица счёта.')
    if(hasCount&&item.a!==q.a)throw Error('Для задачи с результатом изменить Аспект нельзя.')
   }else{delete item.countGoal;delete item.countUnit}
  }
  delete item.quest
  if(f.main&&item.date!==selected)throw Error('Главный квест должен относиться к выбранному дню.')
  save(v=>{
   if(q.a!==item.a&&t?.type)throw Error('Аспект шаблонной задачи задаётся в расписании.')
   if(t){const old=v.tasks.find(o=>o.id===t.id);if(t.habit&&item.parent!==t.parent){const rule=v.habits.find(h=>h.id===t.habit);if(rule)rule.parent=item.parent}if(t.progress!==item.progress)item.history=[...(t.history||[]),{at:new Date().toISOString(),progress:item.progress}];v.tasks[v.tasks.indexOf(old)]=item}
   else v.tasks.push(item)
   const d=getDay(v,selected)
   if(d&&item.date===selected&&!closed(d)){if(f.main)d.quest=item.id;else if(d.quest===item.id)delete d.quest}
  },'План обновлён')
 })
 bindTaskParent(q.parent)
 const controls=$('form').elements
 function showMode(){
  const m=controls.taskMode?.value||mode
  if($('runTarget'))$('runTarget').hidden=controls.kmTarget.disabled=controls.a.value!=='sport'||m!=='once'
  if(!preset){
   $('stages').hidden=controls.progress.disabled=m!=='staged'
   $('counter').hidden=controls.countGoal.disabled=controls.countUnit.disabled=m!=='quantity'
  }
  $('taskHelp').textContent=m==='quantity'?'Нажатие на квадрат в плане открывает запись результата. При повторном вводе нужен новый итог.':m==='staged'?'Ползунок сохраняет частичный прогресс. Для завершения нажать квадрат в плане.':''
 }
 const estimate=()=>{
  const area=controls.a.value
  const w=['rest','money'].includes(area)||q.type==='morning'?0:Math.min(area==='home'?3:4,+controls.weight.value)
  $('xpPreview').textContent=q.microCount?'1 XP за единицу · до 5 XP за день':'Базовая награда · '+rules.xp[w]+' XP до бонусов и лимитов. Вес в плане · '+mass({weight:+controls.weight.value})
 }
 controls.weight.onchange=estimate
 controls.a.onchange=()=>{if(!t)controls.weight.value=controls.a.value==='home'?1:2;showMode();estimate()}
 estimate()
 if(t?.deadlineHistory?.length)$('taskExtra').insertAdjacentHTML('beforeend',hint(t.deadlineHistory.map(x=>E(x.from||'—')+' → '+E(x.to||'—')).join('<br>')))
 if(controls.taskMode)controls.taskMode.onchange=()=>{showMode();if(controls.taskMode.value==='staged')$('taskExtra').open=true}
 if(controls.progress)controls.progress.oninput=e=>$('percent').textContent=e.target.value+'%'
 showMode()
}
actions.task=()=>taskForm();actions.taskEdit=k=>taskForm(taskBy(k))
actions.quest=()=>{
 if(!day.day)return dayForm()
 const tasks=day.tasks.filter(t=>!t.state&&!t.backlog&&t.type!=='morning')
 modal('Главный квест',tasks.map(t=>cardLink('pickQuest',glyph(t.a),E(planLabel(t)),A[t.a].name,t.id)).join('')+btn('createQuest',I('plus')+'Создать квест','','primary fill'))
}
actions.createQuest=()=>taskForm(null,{quest:true,tier:0})
actions.pickQuest=k=>save(v=>getDay(v,selected).quest=k,'Квест выбран')
actions.backlog=()=>modal('С прошлых дней',db.tasks.filter(t=>t.date<selected&&!t.state&&!t.habit&&!t.kmTarget&&!t.cycle&&!t.wordGoal&&!t.countGoal&&!urgent(t)&&!t.wTransferred&&!model.complete.has(t.id)&&available(db,selected,t.a)).map(t=>cardLink('resolve',glyph(t.a),E(planLabel(t)),dateLabel(t.date)+(t.due?' · До '+dateLabel(t.due):''),t.id)).join(''))
actions.undoTask=k=>save(v=>{
 const t=v.tasks.find(t=>t.id===k);delete t.state;delete t.reason;delete t.recovery;delete t.wasQuest
 const o=v.orders.find(o=>o.used===k);if(o)delete o.used
})
actions.resolve=(k,then=null)=>{
 const t=taskBy(k),shield=t.habit&&db.orders.some(o=>o.item==='shield'&&!o.used)
 modal('Решение по задаче',hint(E(planLabel(t)))+select('Что сделать','choice',[...(t.cycle?[['rest',restLabel]]:[['moved','Перенести']]),['excused','Снять по объективной причине'],['missed','Оставить пропуск'],['cancelled','Отменить'],...(shield?[['protected','Применить защиту серии']]:[])],t.cycle?'rest':'moved')+
 field('На какую дату','to',t.date<today()?today():shift(t.date,1),'date','min="'+shift(t.date,1)+'"')+field('Причина, если нужна','reason','','text','maxlength="240"'),f=>{
  save(v=>{
   const task=v.tasks.find(x=>x.id===k)
   if(f.choice==='rest')changeWorkout(v,k,'rest')
   else if(f.choice==='moved')moveTask(v,task,f.to,f.reason)
   else{task.state=f.choice;task.reason=f.reason;if(f.choice==='protected')v.orders.find(o=>o.item==='shield'&&!o.used).used=k}
   if(f.choice!=='missed'&&getDay(v,t.date)?.quest===k)delete getDay(v,t.date).quest
  },'Сохранено')
  if(then)then()
 })
 const controls=$('form').elements
 const paint=()=>{controls.to.parentElement.hidden=controls.to.disabled=controls.choice.value!=='moved'}
 controls.choice.onchange=paint
 paint()
}
actions.done=k=>{
 const t=taskBy(k);if(t?.a==='work'&&db.workDesk&&!t.countGoal&&!t.wordGoal&&!t.state&&!model.complete.has(k))return actions.wkJump(k)
 const event=db.events.find(e=>e.task===k)
 if(event)return eventEditor(event)
 if(t.state)return taskForm(t)
 if(!day.day&&t.date===selected)return dayForm()
 if(t.countGoal)return countEditor(t)
 if(isThreads(t)&&day.day?.status==='open'&&t.date===selected&&available(db,t.date,t.a)){
  const fact={id:id(),parent:t.parent,task:k,title:t.title,kind:'activity',date:t.date,time:nowTime(),created:new Date().toISOString(),source:'aeon',aspects:['media'],weight:t.weight,type:'post',category:'Threads',posts:1}
  save(v=>v.events.push(fact),'1 пост в Threads · Число можно изменить нажатием на галочку')
  return
 }
 if((['sport','learn','money','art','media','rest'].includes(t.a)||!t.habit&&['home','work'].includes(t.a))&&t.type!=='morning')return eventEditor(null,t.a,t)
 const fact={id:id(),parent:t.parent,task:k,title:t.title,kind:'activity',date:t.date,time:nowTime(),created:new Date().toISOString(),source:'aeon',aspects:sharedAreas(t.a,t.parent),weight:t.weight,type:t.type||(t.a==='home'?'routine':'job'),skill:t.a==='work'?'Рабочие задачи':''}
 save(v=>v.events.push(fact),'Выполнено')
}
function morningPanel(){
 const now=today()
 const active=db.days.find(d=>d.status==='open')
 if(active||selected!==now||day.day)return dayForm()
 const mode=interval(db,now)?.context||0
 const list=day.tasks.filter(t=>!t.state&&!t.backlog&&t.type!=='morning'&&!model.complete.has(t.id)&&available(db,selected,t.a)).sort((a,b)=>Number(urgent(b))-Number(urgent(a))||taskOrder(a,b))
 const intro=new Date().getHours()<6?'Начнём?':new Date().getHours()<12?'Доброе утро':'Новый день'
 modal(intro,'<div class="sunriseCard" style="--dawn:url('+scene().src+')">'+dayCanvas(familyOn(now),0)+'<b>'+todayLabel(now)+'</b><small>'+families[familyOn(now)]+' · '+contexts[mode]+'</small></div>'+
 (skyPrefs().quiet?'':hint(list.length?'В плане '+list.length+' '+plural(list.length,'дело','дела','дел')+'. '+E(planLabel(list[0]))+' — предлагаю начать с этого.':'Пока всё свободно. Выбери главное, когда будешь готова.'))+
 pair(field('Засыпание','bed','','time'),field('Подъём','wake','','time'))+
 pair(select('Самочувствие','health',health,0),select('Режим','context',contexts,mode))+
 select('Главный квест','quest',[['','Выбрать позже'],...list.map(t=>[t.id,planLabel(t)])],list[0]?.id||'')+
 check('morning','Зарядка · 11 минут',db.settings.morning!==false)+
 check('warm','Открыть упражнения сразу')+btn('allMorning','Подробная настройка','','quiet fill'),f=>{
  if(today()!==now)throw Error('Сменилась дата. Открой начало дня заново.')
  if(!!f.bed!==!!f.wake||f.bed&&f.wake===f.bed)throw Error('Укажи оба времени или оставь оба пустыми.')
  const context=+f.context,same=context===mode&&interval(db,now)
  const value={date:now,context,paused:paused(same||{context}),bed:f.bed,wake:f.wake,health:+f.health,severity:+f.health?1:0,nap:0,quest:f.quest||undefined}
  if(value.quest&&value.paused.includes(taskBy(value.quest).a))delete value.quest
  save(v=>{if(getDay(v,now))throw Error('День уже открыт.');openDay(v,value,!!(f.morning||f.warm))},'День открыт')
  if(db.timelineLink?.enabled){linkAttempt=0;syncLink()}
  const warm=day.tasks.find(t=>t.type==='morning')
  if(f.warm&&warm)actions.warmup(warm.id)
 },'Начать день')
 demoStop=helios(B.querySelector('.sunriseCard canvas'))
}
actions.allMorning=()=>{
 const prev=new FormData($('form'))
 dayForm()
 for(const k of ['context','health','bed','wake','quest','morning']){
  const el=$('form').elements[k]
  if(!el)continue
  if(el.type==='checkbox')el.checked=prev.has(k)
  else if(prev.has(k))el.value=prev.get(k)
  el.dispatchEvent(new Event('change',{bubbles:true}))
  el.dispatchEvent(new Event('input',{bubbles:true}))
 }
}
actions.finish=()=>{
 const d=day.day
 if(d?.status!=='open')return
 const yesterday=selected<today()&&!getDay(db,today()),sun=solarData()
 const left=day.tasks.filter(t=>!t.state&&!t.backlog&&!model.complete.has(t.id)&&available(db,selected,t.a)&&(!db.workDesk||t.a!=='work'||t.habit||t.countGoal||t.wordGoal))
 const pending=left.map(t=>cardLink('closingTask',glyph(t.a),E(planLabel(t)),t.cycle?'Отдых или пропуск':'Перенести или отметить причину',t.id)).join('')
 const missed=planStatus(db,d,day.tasks,day.events).missed
 modal('Итоги · '+todayLabel(selected),
 '<div class="dayPan">'+sun.canvas+'<div>'+sun.reading+'<small>+'+fmt(day.xp)+' XP · '+day.completed+' из '+day.planned+'</small></div></div>'+
 (missed?hint('Главный квест пока не выполнен. В оценке учтено снижение на 10 баллов.'):'')+
 (pending?fold('Без результата · '+left.length,pending):'')+
 btn('quick','Добавить забытый результат','','quiet fill')+
 desk.closeFields(day)+
 select('Атмосфера дня','mood',[['','Оставить без оценки'],...moods.map((v,i)=>[i,v])],d.mood??'')+
 fold('Состояние и заметка',btn('health','Сон и нагрузка','','link')+
 select('Напряжение','tension',[['','Не указано'],...tension.map((s,i)=>[i,s])],d.tension??'')+
 select('Сладкое','sweet',['Не отмечено','0 · Без сладкого','1 · Немного','2 · Умеренно','3 · Много','4 · Очень много'],d.sweet||0)+
 select('Отвлечения помешали планам?','distraction',[['','Пропустить'],['no','Нет'],['yes','Да']],d.distraction||'')+
 check('breach','Нарушение с последствиями · до −5 квантов',d.breach)+label('Заметка',textarea('note',d.note||'')))+
 fold('Подробный расчёт',progressView(day)+unified(day.events).map(eventLine).join(''))+
 (yesterday?check('skip','Сразу к началу нового дня',true):''),f=>{
   closing={date:selected,distraction:f.distraction,sweet:+f.sweet,breach:!!f.breach}
   if(f.tension!=='')closing.tension=+f.tension
   desk.collect(f,day,closing)
   finalizeDay({...f,mood:f.mood===''?null:f.mood},!!f.skip)
 },yesterday?'Завершить день и начать новый':'Завершить день')
 demoStop=helios(B.querySelector('.dayPan canvas'))
}

actions.closingTask=k=>actions.resolve(k,actions.finish)
const hues=[42,27,269,165,204,224,237,38,355,198,252]
function moodArt(n){
 const orbit=(r,x=0,y=0)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'"/>'
 const star=(x,y,r)=>'<path transform="translate('+x+' '+y+') scale('+r/10+')" fill="currentColor" stroke="none" d="M0-12Q1-1 9 0Q1 1 0 12Q-1 1-9 0Q-1-1 0-12"/>'
 const rays=(k,a,b)=>Array.from({length:k},(_,i)=>'<path transform="rotate('+360*i/k+')" d="M0 '+a+'V'+(b-(i%2)*3)+'"/>').join('')
 const paths=[
  ()=>rays(16,12,20)+star(0,0,10)+orbit(8),
  ()=>'<path d="M-18 5H18M-12 10H12M-6 15H6M-10 1a10 10 0 0 1 20 0M0-14v-5M-11-10l-3-4M11-10l3-4M-16-3l-3-1M16-3l3-1"/>',
  ()=>'<path d="M-17 16Q-13-5 4-6M-12 15Q-7 0 5-2"/>'+star(9,-7,11)+star(-10,-11,5)+star(4,11,4),
  ()=>orbit(12)+'<ellipse rx="20" ry="6" transform="rotate(-32)"/>'+star(15,-13,6),
  ()=>'<path d="M-16 7H16M-11 12H11M-5 17H5M-1-17a10 10 0 1 0 11 14Q-3-3-1-17Z"/>'+star(11,-12,4),
  ()=>'<path stroke-dasharray="2 4" d="M-19 0H19"/>'+orbit(4)+orbit(2,-14,0)+orbit(2,14,0),
  ()=>'<path d="M-18 9H18M-11 14H11M-14 4A14 14 0 0 1 14 4M-8 4A8 8 0 0 1 8 4" opacity=".8"/>'+star(0,2,4),
  ()=>'<ellipse rx="19" ry="7" transform="rotate(-48)"/><ellipse rx="19" ry="7" transform="rotate(48)"/>'+orbit(4)+star(13,-13,5),
  ()=>'<path d="M3-19L-10 2H-1L-5 19L10-4H2ZM-14 9a17 17 0 0 1 9-25M14-9a17 17 0 0 1-9 25"/>',
  ()=>'<path d="M0-17C-2-10-12-3-12 5a12 12 0 0 0 24 0C12-3 2-10 0-17ZM-7 5q0 6 6 7"/>'+star(13,-10,5),
  ()=>'<path d="M-19-6Q0 14 19-6M-12 0l-4 6M-5 3l-2 7M5 3l2 7M12 0l4 6"/>'+star(6,-12,6)+star(-5,-8,3)
 ]
 return '<svg class="moodArt" viewBox="-23 -23 46 46" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round">'+paths[n]()+'</svg>'
}
function wave(n){
 const line=Array.from({length:97},(_,i)=>{
  const x=i/96,env=Math.sin(Math.PI*x)**2
  return (i?'L':'M')+i+' '+(16-2.85*n*env*Math.sin((x-.5)*(n+1)*Math.PI*2)).toFixed(2)
 }).join('')
 return '<svg class="wave" viewBox="0 0 96 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5"><path d="'+line+'"'+(n?'':' stroke-dasharray="3 4"')+'/></svg>'
}
function feelings(kind,items,value){
 const mood=kind==='mood'
 return '<div class="feelings '+kind+'Grid" role="radiogroup" aria-label="'+(mood?'Атмосфера':'Напряжение')+'">'+items.map((m,i)=>
 '<label style="--hue:'+(mood?hues[i]:[222,196,208,240,265,299][i])+'">'+inp(kind,i,'radio',value===i?'checked':'')+'<span>'+(mood?moodArt(i):wave(i))+m+'</span></label>').join('')+'</div>'
}
function imprint(d){
 return '<div class="imprint">'+(d.mood==null?'':'<span style="--hue:'+hues[d.mood]+'">'+moodArt(d.mood)+ '<small>Атмосфера</small>'+moods[d.mood]+'</span>')+
 (d.tension?'<span style="--hue:244">'+wave(d.tension)+'<small>Напряжение</small>'+tension[d.tension]+'</span>':'')+'</div>'
}
function finalizeDay(f,skip){
  const note={...closing,note:f.note,mood:f.mood==null?null:+f.mood,status:'closed',closedAt:new Date().toISOString(),rules:rules.version}
  save(v=>{const d=getDay(v,selected);if(d.status!=='open')throw Error('Итоги уже сохранены.');if(v.workDesk&&d.date>=v.workDesk.start){
   for(const x of note.workLate||[]){const t=v.tasks.find(t=>t.id===x.id);if(t)t.penalized=x.due}
   const status=planStatus(v,{...d,...note,status:'open'},day.tasks,day.events)
   note.workSummary=status.work;note.workRatio=status.ratio
   carry(v,{...d,...note})
  }
  const memory=skyEvent(d.date)
  if(memory&&memory.day===d.date.slice(5))note.skyMemory={name:memory.name,family:memory.family}
  note.skyFamily=familyOn(d.date)
  Object.assign(d,note)})
  if(skip&&!getDay(db,today())){
   selected=today();refresh();nav('home');morningPanel()
  }else actions.dayInfo(selected,true)
}
actions.replayRank=()=>{
 const scene=B.querySelector('.rankScene')
 if(!scene)return
 scene.classList.remove('reveal')
 void scene.offsetWidth
 scene.classList.add('reveal')
}
const rankPalette=['#aeb4cd','#c4d6ec','#75daff','#83f4d0','#c0a1ff','#ff9cc3','#ffdb91']
function rankScene(score,play){
 if(score==null)return hint('Недостаточно данных для оценки')
 const color=rankPalette[rankIndex(score)]
 return '<button type="button" data-do="replayRank" aria-label="Итог дня · '+rank(score)+' · '+score+' из 100. Повторить анимацию" class="rankScene'+(play?' reveal':'')+'" style="--shine:'+color+'">'+
  '<svg viewBox="0 0 280 116" aria-hidden="true"><g fill="none" stroke="currentColor"><circle cx="140" cy="58" r="44" opacity=".35"/><circle cx="140" cy="58" r="51" stroke-dasharray="1 5" opacity=".55"/><ellipse cx="140" cy="58" rx="114" ry="19" transform="rotate(-12 140 58)" opacity=".6"/><path d="M4 58h98m76 0h98M140 25l9 24 24 9-24 9-9 24-9-24-24-9 24-9z"/></g><path fill="white" d="M140 19l4 35 21 4-21 4-4 35-4-35-21-4 21-4z"/><g fill="currentColor"><circle cx="58" cy="62" r="3"/><circle cx="221" cy="54" r="2"/><circle cx="184" cy="58" r="3"/></g></svg>'+
  '<small>Итог дня</small><strong>'+rank(score)+'</strong><span><b>'+score+'</b> / 100</span></button>'
}
function mapSummary(date){
 const delta=changes(projected(db.events),date)
 const n=delta.stars.size
 if(!n)return ''
 const list=[...delta.stars.keys()].map(id=>delta.graph.nodes.get(id))
 const titles=list.filter(n=>n.kind!=='month').map(n=>n.title)
 const names=titles.length?titles:[...new Set(list.map(n=>A[n.aspects[0]].name))]
 return '<a class="nightMap" href="./nexus.html?day='+date+'"><span>Изменения в Нексусе'+I('next')+'</span>'+
 fragment(delta)+'<b>'+E(names.slice(0,2).join(' · '))+(names.length>2?' +'+(names.length-2):'')+'</b>'+
 '<small>Новых звёзд · '+delta.added+'　Обновлено · '+(n-delta.added)+'　Связей +'+delta.edges.size+'</small></a>'
}
actions.dayInfo=(date,play=false)=>{
 const r=model.byDate.get(date),d=r?.day
 if(!r)return actions.date(date)
 const q=taskBy(d?.quest)
 modal(dateLabel(date),(r.tasks.some(t=>t.recovery)?hint('Атлетика · день отдыха'):'')+sub(status(d)+' · '+E(contexts[d?.context]||'Без контекста'))+
 (closed(d)?'<div class="finalSun">'+dayCanvas(familyOn(date),r.score??0)+'</div>'+rankScene(r.score,play):'')+
 model.ledger.filter(x=>x.date===date&&/^Уровень [0-9]+$/.test(x.label)).map(x=>levelReplay(Number(x.label.split(' ')[1]))).join('')+
 metrics(stat('Опыт','+'+fmt(r.xp)+' XP')+stat('Энергия',r.hp==null?'—':r.hp+' HP')+stat('План',r.completed+' / '+r.planned))+
 (closed(d)?progressView(r)+mapSummary(date):'')+
 (q?hint('Главный квест · '+E(planLabel(q))):'')+
 (closed(d)?volumes(db,'art',date).filter(g=>g.today&&db.manuscripts?.[g.id]!=null).map(g=>bookSummary(g,g.label)).join(''):'')+
 (closed(d)?imprint(d)+(d.mood==null?hint('Атмосфера · Без отметки'):'')+(!d.tension?hint('Напряжение · Без отметки'):'')+(d.sweet?hint('Сладкое · '+(d.sweet-1)+' из 4'):'')+hint(E(d.note||''))+
 '<details><summary>Как рассчитаны итоги</summary>'+(r.parts?hint('План · '+r.parts.plan+'/60<br>Баланс · '+r.parts.balance+'/10<br>Объём работы · '+r.parts.effort+'/19<br>Перевыполнение · '+r.parts.extra+'/4<br>Результат · '+r.parts.result+'/10'+(r.reason?' · '+E(r.reason):'')+'<br>Предел дня · '+r.limit)+hint('Объём учитывает до 250 XP без надбавок. Засчитывается один лучший результат — рекорд, достижение или завершение проекта со сложностью «Сложная» (+5) или «Крупная» (+10). Для DIVINE нужны +10 и весь план с главным квестом.'):d.rules==='12.1'?hint('Без задач в плане оценка ограничена 84 баллами.'):'')+hint('Результативность · '+(r.performance??'—')+'<br>Баланс · '+(r.balance??'—')+(currentRules(d)?'<br>Снижение за главный квест · ':'<br>Снижение за отставание · ')+r.penaltyScore+
 '<br>Награда за день · '+r.reward.q+' квантов<br>Штраф · '+r.penalty+(r.extra.over?'<br>Лишние минуты · '+r.extra.over:''))+Object.entries(r.scores).map(([a,x])=>hint(A[a].name+' · '+x)).join('')+hint('В расчёт входят доступные задачи и значимые результаты. Напряжение и атмосфера сами по себе не влияют на оценку.')+'</details>':'')+
 unified(r.events).map(eventLine).join('')+r.notes.map(noteLine).join('')+btn('date','К плану дня',date,'secondary fill')+(date!==today()&&canJumpToToday()?btn('date','К сегодняшнему дню',today(),'primary fill'):''))
 const sun=B.querySelector('.finalSun canvas')
 if(sun){sun.dataset.day=Math.floor(Date.parse(date)/86400000);demoStop=helios(sun)}
}

const sleepText=d=>sleep(d)==null?(d?.nap?mins(d.nap)+' днём':'—'):mins(totalSleep(d))
function sleepInfo(d){
 return 'Ночь · '+(sleep(d)==null?'не указана':mins(sleep(d)))+' &nbsp; Днём · '+mins(d?.nap||0)
}
actions.nap=()=>{
 const d=day.day
 if(!d)return dayForm()
 const before=d.nap||0
 modal('Дневной сон',sub(dateLabel(selected))+hint(sleepInfo(d))+
  '<div class="napChoices">'+[15,30,60,90].map(n=>btn('napTime',n+' мин',n,'secondary')).join('')+'</div>'+
  num('Всего за день, мин','nap',before,720,0,true)+
  hint('Можно выбрать длительность или ввести общее время дневного сна за день.')+
  '<div id="napPreview" aria-live="polite"></div>',f=>{
   const nap=+f.nap
   if((sleep(d)||0)+nap>1440)throw Error('Общий сон превышает 24 часа.')
   save(v=>getDay(v,selected).nap=nap,'Сон обновлён · '+sleepText({...d,nap}))
  })
 const input=$('form').elements.nap
 input.oninput=()=>{
  const next={...d,nap:+input.value},hp=energy(next,day.events)
  $('napPreview').innerHTML=metrics(stat('Сон',sleepText(next))+stat('Энергия',hp==null?'—':day.hp+' → '+hp+' HP'))+
   (hp==null?hint('Для расчёта HP нужны данные о ночном сне.'):'')
 }
 input.oninput()
}
actions.napTime=n=>{
 const input=$('form').elements.nap
 input.value=n;input.oninput()
}
actions.restFun=()=>modal('Цифровой отдых',Object.entries(fun).map(([k,v])=>cardLink('entry',I('plus'),v,'','rest/'+k)).join(''))
actions.log=a=>a==='rest'?actions.restLog():eventEditor(null,a)

actions.project=()=>page==='area'?actions.projectArea(area):modal('Выбор Аспекта',areaButtons().replaceAll('data-do="area"','data-do="projectArea"'))
actions.projectArea=a=>eventEditor(null,a,null,'project')
actions.event=k=>eventEditor(db.events.find(e=>e.id===k))
const freeKinds=[['activity','Дело или занятие'],['project','Проект'],['achievement','Достижение'],['record','Рекорд'],['topic','Направление']]
actions.countFive=k=>{$('form').elements.count.value=taskBy(k).countGoal}
function isLinkedTask(t){
 return t.microCount&&db.timelineLink?.parent===t.parent&&taskFor(db,t.date)?.id===t.id
}
function syncLabel(t){
 const l=db.timelineLink
 return !l.enabled?'LINK на паузе':!linkTarget(db)?'Проверить связь':l.pending.length?'Сверить с LINK':linkError?'Нет связи':l.reviewOnly?'С проверкой':'Авто · LINK'
}
actions.manualCount=k=>countEditor(taskBy(k),db.events.find(e=>e.task===k),true)
function countEditor(t,event,manual=false){
 const linked=isLinkedTask(t),attached=event?.timelineIds?.length||0
 if(linked&&!manual){
  const l=db.timelineLink,p=planCounts(db,t.date)
  const rows=operations(db).filter(o=>!o.undone&&o.event===event?.id&&o.event).flatMap(o=>o.rows||[])
  return modal(planLabel(t),sub(dateLabel(t.date))+
   metrics(stat('В плане',fmt(p.count)+' / '+t.countGoal)+stat('С сайта',p.linked)+stat('Вручную',p.manual))+
   (l.pending.length?btn('linkReview','Сверить с планом · '+l.pending.length,'','primary fill'):
    !l.enabled||!linkTarget(db)?btn('linkTab','Проверить подключение','sources','secondary fill'):
    hint((l.reviewOnly?'Новые события ждут подтверждения в LINK.':'LINK сверяет сайт автоматически. Повторно вводить опубликованные события не нужно.')+(linkError?' '+E(linkError):''))+
    btn('linkCheck','Проверить сейчас','','secondary fill'))+
   (rows.length?fold('События с сайта · '+rows.length,rows.map(r=>hint(E(r.title))).join('')):'')+
   '<div class="line">'+btn('manualCount',p.manual?'Изменить вручную':'Внести вручную',t.id,'link')+
   (attached?btn('linkLog','История и отмена','','link'):'')+'</div>')
 }
 const unit=t.countUnit.trim().toLowerCase()
 const words=t.a==='art'&&['слов','слова','слово'].includes(unit)
 const profile=containers().find(x=>x.language&&/испан/i.test(x.title))
 const spanishWords=t.a==='learn'&&(/испан/i.test(t.title)||t.type==='spanish'||profile&&family(profile).has(t.parent))&&/^(новых )?слов(а|о)?$/.test(unit)
 const posts=t.a==='media'&&['пост','постов','поста'].includes(unit)
 modal(planLabel(t),sub(dateLabel(t.date)+' · Цель '+fmt(t.countGoal)+' '+E(t.countUnit))+
  num('Сделано за день, '+t.countUnit,'count',event?.count,999999,Math.max(1,attached),true)+
  (linked||attached?hint('Нужен общий итог за день с учётом сайта. Уже связано с LINK · '+attached+'. Для отмены связанных событий открыть историю LINK.'):t.microCount?hint('Нужен итог за день. Например, если было 3 и добавлено ещё 2, итог — 5. До 5 XP за день.')+btn('countFive','Внести '+fmt(t.countGoal),t.id,'secondary fill'):hint('Нужен итог за день с учётом предыдущих записей. Можно превысить цель.'))+
  fold('Время и заметка',field('Время записи','time',event?.time??nowTime(),'time')+label('Заметка',textarea('note',event?.note||'')))+
  (event&&!attached?btn('deleteEvent','Удалить запись',event.id,'link danger'):''),f=>{
   const count=Number(f.count)
   if(count<attached)throw Error('Сначала отменить начисление в истории LINK.')
   const result={id:event?.id||id(),parent:event?.parent||t.parent,task:t.id,title:t.title,kind:'activity',date:t.date,created:event?.created||new Date().toISOString(),source:'aeon',aspects:event?.aspects||sharedAreas(t.a,t.parent),weight:t.weight,time:f.time,note:f.note.trim(),count}
   if(t.microCount)Object.assign(result,{type:'world',skill:'Миростроение'})
   if(event?.timelineIds){
    result.timelineIds=event.timelineIds
    if(count===attached&&event.source==='aeon-link'&&event.note===result.note)result.source=event.source
   }
   else if(words)Object.assign(result,{type:'write',words:count})
   if(spanishWords){
    Object.assign(result,{type:'spanish',fresh:count,category:'Словарь',skill:'Испанский язык'})
    if(profile&&!result.parent)result.parent=key(containers().find(x=>x.parent===key(profile)&&x.title==='Словарь')||profile)
   }
   if(posts)Object.assign(result,{type:'post',posts:count})
   if(t.a==='home')result.type='routine'
   if(t.a==='work')Object.assign(result,{type:'job',skill:'Рабочие задачи'})
   save(data=>{
    if(event)data.events[data.events.findIndex(e=>e.id===event.id)]=result
    else data.events.push(result)
   },fmt(count)+' / '+fmt(t.countGoal)+' '+t.countUnit)
  },event?'Сохранить изменения':'Записать')
}
function costBox(e){
 const c=charge(db,e)
 return '<section class="costBox">'+check('hasCost','Были расходы?',!!c)+
 '<div id="costForm">'+(c?hint(E(c.title)+' · '+rub(c.amount)):'<div id="costPick"></div>')+
 '<div id="costFields"><div id="costRecall"></div>'+num('Сумма, ₽','costValue',c?.amount,1e12,.01,false,true)+
 select('Категория расхода','costCategory',expenseCats.map(x=>[x,x]),c?.category||'Прочее')+
 '<details><summary>Подробности платежа</summary>'+field('Время оплаты','costTime',c?.time||'','time')+
 label('Заметка к расходу',textarea('costNote',c?.note))+check('costImpulse','Импульсивная покупка',c?.impulse)+'</details></div></div>'+
 (c?'<div id="costDetach">'+hint('Платёж останется отдельно в Финансах.')+check('dropCost','Удалить и сам платёж')+'</div>':'')+'</section>'
}
function bindCost(form,e){
 const f=form.elements,c=charge(db,e)
 if(!f.hasCost)return
 function show(){
  $('costForm').hidden=!f.hasCost.checked
  if(c)$('costDetach').hidden=f.hasCost.checked
  const hidden=!f.hasCost.checked||!!f.costId?.value
  $('costFields').hidden=hidden
  for(const el of $('costFields').querySelectorAll('input,textarea,select'))el.disabled=hidden
 }
 function suggest(){
  if(!f.hasCost)return
  if(!c&&!f.hasCost.checked){
   $('costPick').replaceChildren()
   $('costRecall').replaceChildren()
  }else if(!c){
   const rows=db.events.filter(x=>freeCost(x)&&x.date===f.date.value)
   const prev=f.costId?.value||''
   $('costPick').innerHTML=rows.length?select('Платёж','costId',[['','Новый расход'],...rows.map(x=>[x.id,[x.time,rub(x.amount),x.title,x.note?.slice(0,40)].filter(Boolean).join(' · ')])],prev)+check('extraCost','Отдельный платёж при совпадении'):''
   if(f.costId)f.costId.onchange=show
   const last=recallCost(db,f.title.value.trim())
   $('costRecall').innerHTML=last?'<button type="button" class="link">Как в прошлый раз · '+rub(last.amount)+' · '+E(last.category)+'</button>':''
   if(last)$('costRecall').firstChild.onclick=()=>{f.costValue.value=last.amount;f.costCategory.value=last.category}
  }
  show()
 }
 f.hasCost.onchange=suggest
 f.date.addEventListener('change',suggest)
 f.title.addEventListener('change',suggest)
 suggest()
}
const unified=events=>events.filter(e=>!e.costOf||!events.some(x=>x.id===e.costOf))
actions.unify=()=>{
 const plans=suggestions(db)
 if(!plans.length)return modal('Связать записи',hint('Совпадений нет. К отдельному делу можно привязать платёж через «Были расходы?».'))
 const revision=db.revision
 modal('Связать записи',hint('Сверить пары и даты. Перед сохранением Эон выгрузит исходную копию. Опыт и суммы останутся прежними.')+
 plans.map((p,i)=>'<section class="costBox">'+check('take'+i,p.name||p.event.title,true)+
 (p.cost?hint(E([dateLabel(p.event.date),p.event.time,'↔',p.cost.time,p.cost.title,rub(p.cost.amount),p.cost.note].filter(Boolean).join(' · '))):
 p.rows.map(e=>hint(dateLabel(e.date)+' · '+E(e.title))).join('')+
 (!p.root&&p.rows[0].aspects.length===1&&p.rows[0].aspects[0]==='work'?check('art'+i,'Показать проект и в Творчестве',/печат|вёрст|дизайн|макет/i.test(p.rows.map(e=>e.title).join(' '))):'')+
 (!p.root||p.root.baseline&&p.root.progress<100?field('Завершение · очистить, если в работе','end'+i,/заверш|допечат|сдан|готово/i.test(p.rows.at(-1).title)?p.rows.at(-1).date:'','date','max="'+today()+'" min="'+p.rows.at(-1).date+'"'):''))+'</section>').join(''),f=>{
  if(db.revision!==revision)throw Error('Журнал изменился. Нужно открыть список заново.')
  const selected=plans.filter((p,i)=>f['take'+i])
  if(!selected.length)throw Error('Нет выбранных записей.')
  const before=balance(db)
  save(d=>{
   plans.forEach((p,i)=>{if(f['take'+i])applyGroup(d,p,f['end'+i],!!f['art'+i])})
   checkTree(d.events)
   if(balance(d)!==before)throw Error('Изменились начисления или суммы. Объединение отменено.')
   download(db)
  },'Готово · без повторных начислений')
 },'Связать выбранное')
}
function balance(data){
 const m=build(data,today())
 return JSON.stringify([m.earned,m.q,m.s,m.level,m.xp,m.ledger,[...m.paid].filter(([,v])=>v),m.rows.map(r=>[r.date,r.xp,r.score]),data.events.filter(e=>e.type==='expense').map(e=>[e.id,e.date,e.amount,e.category])])
}

function eventEditor(event=null,a=event?.aspects[0]||'work',t=null,initial='activity',container=null,preset=null){
 if(event?.restKind&&['show','trip','leisure'].includes(event.restKind))return actions.rtTicket(event.id)
 if(event?.costOf)return actions.event(event.costOf)
 if(event?.wRef||event?.wBusy||event?.wAgain){
  modal(event.title,hint('Рабочая запись · параметры работы меняются в Горизонте.')+field('Дата','date',event.date,'date','readonly')+field('Задача','title',event.title,'text','readonly')+costBox(event),f=>save(d=>setCost(d,event,f),'Расходы обновлены'))
  bindCost($('form'),event)
  return
 }
 if(event?.retroCount){const op=db.linkOps?.find(o=>o.event===event.id&&!o.undone);if(op)return actions.linkDetail(op.id)}
 if(event?.task)t=taskBy(event.task)
 if(t?.countGoal)return countEditor(t,event)
 const taskName=planLabel(t)||''
 const inferred=a==='sport'&&/подтяг|отжима|силов|перекладин|пресс|брусь/i.test(taskName)?'strength':
  a==='learn'&&t&&!/испан|español/i.test(taskName)&&!t.parent?'course':
  a==='art'&&!t?.wordGoal&&/сайт|вёрстк|верстк/i.test(taskName)?'site':null
 const e=event||{},primary=!!t&&t.type==='morning',type=e.type||preset?.type||(a==='art'&&planLabel(t)==='Миростроение'?'world':t?.type)||inferred||(a==='sport'&&t&&/силов/i.test(t.title)?'strength':container&&a==='learn'&&!/испан/i.test(container.title)&&!containers().some(p=>p.language&&/испан/i.test(p.title)&&family(p).has(key(container)))?'course':container&&a==='art'?'other':Object.keys(types[a])[0]),kind=e.kind||initial
 const current=e.date||t?.date||preset?.date||(container?today():selected)
 const detailed=!!e.type||!event||e.source==='aeon'
 const areaEntries=aspects.filter(o=>o.id!==a).map(o=>[o.id,o.name])
 const typeName=({money:'Операция',home:'Дело',media:'Активность',work:'Тип работы',art:'Направление',rest:'Вид отдыха'})[a]||'Занятие'
 const mainType=primary?hint('Утренняя зарядка · отдельная ежедневная норма'):detailed?select(typeName,'type',Object.entries(types[a]).filter(([k])=>!t?.cycle||['run','strength'].includes(k)),type):''
 const tasks=db.tasks.filter(task=>!task.countGoal&&!task.backlog&&task.a===a&&!task.state&&!db.events.some(e=>e.task===task.id)&&task.type!=='morning')
 const choices=(!event&&!t&&tasks.length)?select('Задача в плане','task',[['','Вне плана']],''):''
 const writing=a==='art'&&!t&&templateHabit(db,'write')
 const allowLink=writing?.wordGoal&&(!writing.parent||event&&writing.parent===key(e))
 modal((event?'Изменить · ':t?'Результат · ':'')+(t&&taskName.length<35?taskName:A[a].name),
 mainType+(t?.wordGoal?hint('Цель · '+fmt(t.wordGoal)+' слов. Ввести итог за день.'):'')+
 (!t&&(a!=='money'||kind!=='activity')?select('Вид записи','kind',freeKinds,kind):'')+
 field('Название','title',e.title||planLabel(t)||'','text','maxlength="90" placeholder="По виду занятия"')+
 '<div id="specific"></div>'+
 (!primary&&(a!=='money'||kind!=='activity')?parentField+
 (a!=='rest'?select('Масштаб результата','weight',[[0,'Рутина'],[1,'Небольшой'],[2,'Обычный'],[3,'Значимый'],[4,'Крупный']],e.weight??t?.weight??({sport:3,home:1}[a]||2)):''):'')+
 (a!=='money'?(costBox(e)):'')+choices+'<details id="entryOptions"><summary><span id="optionsLabel">Подробности</span> · <span id="entryDate">'+E(dateLabel(current))+'</span></summary>'+
 '<div id="entryIdentity"></div>'+
 '<div id="optionalMetrics"></div>'+
 (!primary&&(a!=='money'||kind!=='activity')?
 select('Второй Аспект','second',[['','Нет'],...areaEntries],e.aspects?.[1]||container?.aspects[1]||(!event&&sharedAreas(a,t?.parent)[1])||'')+
 (!['rest','home','media'].includes(a)?field('Навык','skill',e.skill||'','text','maxlength="70" placeholder="По виду занятия"'):''):'')+
 pair(field('Дата','date',current,'date','max="'+today()+'" required '+(t?'readonly':'')),field('Время','time',e.time||(!event?nowTime():''),'time'))+
 label('Заметка',textarea('note',e.note,'Необязательно'))+'</details>'+
 (event?btn('deleteEvent','Удалить запись',e.id,'link danger'):''),
 f=>{
  const k=f.kind||kind,ty=f.type||type,at=f.task||t?.id||''
  if(at&&taskBy(at)?.date!==f.date)throw Error('Дата записи должна совпадать с датой выбранной задачи.')
  const title=(f.title||'').trim()||planLabel(taskBy(at))||types[a][ty]||A[a].name
  if((!f.title.trim()&&['project','record','achievement','topic'].includes(k)))throw Error('Для этой звезды указать название.')
  const v={id:e.id||id(),date:f.date,created:e.created||new Date().toISOString(),time:f.time,source:'aeon',kind:k,title,aspects:[a,...(f.second?[f.second]:[])],note:f.note.trim(),weight:Number(f.weight??0)}
  if(at){
   v.task=at
   if(taskBy(at)?.cycle&&(k!=='activity'||!['run','strength'].includes(ty)))throw Error('Для цикла выбрать бег или силовую тренировку.')
   if(taskBy(at)?.type==='post'&&(k!=='activity'||ty!=='post'))throw Error('Для этой задачи выбрать «Публикация».')
   const goal=taskBy(at)?.wordGoal
   if(goal&&(k!=='activity'||ty!=='write'||!Number(f.words)))throw Error('Для этой задачи выбрать «Писательство» и указать число слов.')
   if(!f.parent&&f.task&&!t&&taskBy(at)?.parent&&!form.dataset.detached)v.parent=taskBy(at).parent
  }
  if(detailed&&k==='activity')v.type=ty
  if(f.parent&&f.parent!==key(v))v.parent=f.parent
  if(e.parent&&f.parent==null)v.parent=e.parent
  if(k==='topic'&&f.language){
   Object.assign(v,{language:true,stock:e.stock||0,stockDate:e.stockDate||shift(today(),-1),mastered:e.mastered||0})
  }
  if(k==='activity'&&a==='learn'){
   for(const name of ['fresh','reviews','drills','learned'])if(f[name])v[name]=+f[name]
   const all=containers()
   const explicit=all.find(x=>key(x)===v.parent)
   const languageRoot=explicit&&all.find(x=>x.language&&family(x).has(key(explicit)))
   const profile=explicit?.language?explicit:languageRoot&&languageSections.includes(explicit.title)?languageRoot:ty==='spanish'&&!explicit?all.find(x=>x.language&&/испан/i.test(x.title)):null
   if(profile)v.parent=key(all.find(x=>x.parent===key(profile)&&x.kind==='topic'&&x.title===f.category)||profile)
  }
  if(k==='project'){
   v.progress=+f.progress||0
   if(f.ongoing){v.ongoing=true;v.progress=0}
   if(f.baseline&&!at)v.baseline=true
  }
  if(k==='record'){v.result=f.result.trim();if(!v.result)throw Error('Результат не указан.')}
  if(ty==='write'&&k==='activity'&&e.type==='write'&&e.minutes!=null)v.minutes=e.minutes
  for(const key of ['count','minutes','distance','words','posts','load','amount','correct','views','followers','errors','extra'])if(f[key])v[key]=Number(f[key])
  for(const key of ['category','quality','exercise','mode','targetName','license'])if(f[key])v[key]=f[key]
  if(f.impulse)v.impulse=true
  if(f.license&&!f.budget)throw Error('Для лицензии отдельно подтвердить доступность денег в бюджете.')
  if(f.license&&db.events.some(x=>x.id!==v.id&&x.license===f.license))throw Error('Эта лицензия уже использована.')
  if(f.sets){
   const sets=f.sets.split(/[, +]+/).filter(Boolean).map(Number)
   if(!sets.length||sets.some(n=>!Number.isInteger(n)||n<1||n>9999))throw Error('Формат повторений — целые числа через пробел, например 8 7 5.')
   v.sets=sets.join(' ');v.volume=sum(sets);v.best=Math.max(...sets);v.setsCount=sets.length
  }
  if(f.runMin!=null){
   v.seconds=(+f.runMin||0)*60+(+f.runSec||0)
   if(!v.seconds)throw Error('Не указано время на дистанции.')
  }
  if(f.quality==='test'&&v.correct>(v.count||0))throw Error('Правильных ответов больше, чем заданий.')
  if(f.skill!=null&&ty!=='morning'&&k!=='topic')v.skill=f.skill.trim()||v.exercise||(k==='activity'?types[a][ty]:null)||v.title
  if(['topic','project'].includes(k)&&Array.isArray(e.alsoUnder))v.alsoUnder=e.alsoUnder.filter(p=>p!==v.parent&&p!==key(v))
  if(k==='topic'){if(!event||e.structure)v.structure=true;if(e.scoped||(!event&&v.parent))v.scoped=true;v.weight=0;delete v.skill}
  if(f.task&&!t)v.weight=taskBy(f.task).weight
  if(!detailed){
   if(event?.weight==null)delete v.weight
   if(!event?.skill&&!f.skill)delete v.skill
   delete v.source
   if(!f.second&&f.second==null&&event?.aspects[1])v.aspects.push(event.aspects[1])
  }
  if(at&&taskBy(at)?.cycle&&taskBy(at).type!==ty&&!event)throw Error('Для смены тренировки сначала измени её в плане.')
  if(v.type==='strength'&&!f.title.trim()&&!at)v.title=v.exercise
  if(v.type==='run'&&!f.title.trim()&&!at)v.title='Бег · '+fmt(v.distance)+' км'
  if(v.category&&a==='money'&&!f.title.trim())v.title=types[a][ty]+' · '+v.category
  const nova=k==='project'&&!v.baseline&&v.progress===100&&!db.events.some(x=>key(x)===key(v)&&x.progress===100)
  if(!event&&!at&&['strength','run'].includes(ty)&&(form.elements.task?.dataset.manual===ty||tasks.filter(t=>t.date===v.date&&t.type===ty).length>1))v.outsidePlan=true
  save(data=>{
   if(event){
    if(event.outsidePlan)v.outsidePlan=true
    const before=key(event),after=key(v)
    data.events=data.events.map(x=>x.id===v.id?v:x)
    if(before!==after&&v.kind==='project'&&!data.events.some(x=>key(x)===before))moveStart(data,before,after)
    if(before!==after&&!data.events.some(x=>key(x)===before))for(const x of [...data.events,...data.tasks,...data.habits]){if(x.parent===before)x.parent=after;if(Array.isArray(x.alsoUnder))x.alsoUnder=x.alsoUnder.map(p=>p===before?after:p)}
   }else data.events.push(v)
   if(e.restKind)Object.assign(v,{restKind:e.restKind,mediaId:e.mediaId,finished:e.finished})
   if(e.storyEnd&&v.baseline&&v.progress===100)v.storyEnd=e.storyEnd
   if(e.releaseArchive&&v.baseline)v.releaseArchive=true
   if(e.memories&&v.kind==='project')v.memories=e.memories
   if(a!=='money')setCost(data,v,f)
   if(a==='sport'&&['strength','run'].includes(v.type)&&getDay(data,v.date)?.status==='open'){
    const planned=data.tasks.find(x=>x.date===v.date&&x.cycle&&(!x.state||x.recovery))
    
    if(planned&&v.task===planned.id&&planned.type!==v.type){
     planned.type=v.type;planned.title=workoutName(v.type)
    }
   }
   if(k==='topic'&&data.events.some(n=>n.id!==v.id&&n.kind==='topic'&&n.parent===v.parent&&n.title.toLowerCase()===v.title.toLowerCase()&&n.aspects[0]===a))throw Error('Это направление уже есть. Нужно открыть его в Аспекте.')
   if(v.language)for(const name of languageSections){
    const child={id:id(),structure:true,scoped:true,date:v.date,kind:'topic',title:name,aspects:[a],parent:key(v),weight:0,source:'aeon'}
    if(!data.events.some(z=>z.kind==='topic'&&z.parent===child.parent&&z.title===name))data.events.push(child)
   }
   checkTree(data.events)
   if(k==='project'&&f.linkWriting)linkWriting(data,v,today())
  })
  if(nova)try{sessionStorage.setItem('aeon.nova',v.id)}catch{}
  const xp=model.paid.get(v.id)
  if(a==='art'&&v.kind==='activity'&&v.weight>0&&xp===0&&!v.retroCount)return toast('Записано без XP · повтор работы или дневной лимит')
  if(v.baseline)return toast('Начальное состояние сохранено · 0 XP')
  toast((event?'Итог обновлён':'Записано')+(!event&&xp?' · +'+xp+' XP':'')+(sportMarkText(v)?' · '+sportMarkText(v):''))
 },event?'Сохранить изменения':'Записать')
 function sportMarkText(e){return e.distance&&e.seconds?duration(Math.round(e.seconds/e.distance))+' / км':''}
 const form=$('form')
 bindCost(form,e)
 const identity=$('entryIdentity'),options=$('entryOptions'),specific=$('specific')
 const titleField=form.elements.title.parentElement
 const kindField=form.elements.kind?.parentElement
 const typeField=form.elements.type?.parentElement
 const parentBlock=form.querySelector('.attach')
 const costPanel=form.querySelector('.costBox'),linkedPayment=charge(db,e)
 const stash=new Map()
 function keepFields(){
  if(!specific.dataset.kind)return
  const values={}
  for(const el of form.querySelectorAll('#specific [name], #optionalMetrics [name]'))values[el.name]=el.type==='checkbox'?el.checked:el.value
  stash.set(specific.dataset.kind,values)
 }
 form.elements.date.onchange=()=>{
  $('entryDate').textContent=form.elements.date.value?dateLabel(form.elements.date.value):'Дата'
  if(choices){delete form.elements.task.dataset.manual;updateTasks()}
 }
 function updateTasks(){
  const el=form.elements.task,ty=form.elements.type?.value||type
  const k=form.elements.kind?.value||kind
  const compatible=tasks.filter(x=>x.date===form.elements.date.value&&k==='activity'&&(!x.type||x.type===ty)&&(!x.wordGoal||ty==='write')&&(x.type!=='post'||ty==='post'))
  const matching=compatible.filter(x=>(x.type===ty||ty==='spanish'&&!x.type&&/испан/i.test(x.title)||ty==='run'&&a==='sport'&&!x.type&&/пробежк|^бег\b/iu.test(x.title))&&(!container||x.parent===key(container)))
  const selected=el.dataset.manual===ty&&compatible.some(x=>x.id===el.value)?el.value:el.dataset.manual===ty&&!el.value?'':matching.length===1?matching[0].id:''
  el.innerHTML=opts([['','Вне плана'],...compatible.map(x=>[x.id,planLabel(x)])],selected)
  el.parentElement.hidden=el.disabled=!compatible.length
  el.onchange=()=>{el.dataset.manual=ty}
 }
 attachParent(event||(container?{parent:key(container),kind:'activity'}:t?.parent?{parent:t.parent,kind:'activity'}:null),()=>[a,form.elements.second?.value])
 if(parentBlock){
  form.elements.parent.addEventListener('input',()=>{form.dataset.detached='1'})
  const create=parentBlock.nextElementSibling
  identity.append(parentBlock)
  if(create?.tagName==='BUTTON')identity.append(create)
 }
 function fields(){
  keepFields()
  let html=''
  const ty=form.elements.type?.value||type,k=form.elements.kind?.value||kind
  specific.dataset.kind=k+'/'+ty
  const activity=k==='activity'
  if(costPanel&&!linkedPayment){
   costPanel.querySelector('[name=hasCost]').checked=false
   if(wordEntry(a,ty,k,t)||k==='topic'||primary){
    costPanel.remove()
   }else{
    if(form.querySelector('.pairBox'))form.querySelector('.pairBox').append(costPanel)
    else if(a==='home'||activity&&['craft','trip','show'].includes(ty))options.before(costPanel)
    else options.append(costPanel)
    form.elements.hasCost.onchange()
   }
  }
  const compact=activity&&(!!t||!['work','home'].includes(a))
  if(typeField){
   typeField.hidden=!activity
   if(t&&t.type===ty&&!t.cycle)identity.prepend(typeField)
   else specific.before(typeField)
  }
  if(kindField){
   if(activity)identity.prepend(kindField)
   else specific.before(kindField)
  }
  if(compact&&!(a==='art'&&!t))identity.prepend(titleField)
  else specific.before(titleField)
  $('optionsLabel').textContent=parentBlock?'Проект и детали':'Подробности'
  if(choices)updateTasks()
  if(form.elements.title)form.elements.title.placeholder=k==='activity'&&a==='art'?'Например, название главы или модели':k==='activity'?(a==='money'?'По операции и категории':'По виду занятия'):kinds[k]
  const minutes=num('Минуты','minutes',e.minutes,1440,0)
  if(k==='topic'&&a==='learn')html+=check('language','Языковой профиль · словарь и практика',!!e.language)
  if(k==='project'){
   html+=check('ongoing','Постоянное развитие без процента',!!e.ongoing)+num('Готовность, %','progress',e.progress??0,100,0,true)
   if(!t)html+=check('baseline','Начальное состояние · без XP',event?!!event.baseline:true)+
    hint('Уже сделано до начала учёта. Проект останется в Аспекте и Нексусе. В результаты дня эта запись не войдёт.')+
    (allowLink?check('linkWriting','Связать с задачей «'+writing.title+'» · '+fmt(writing.wordGoal)+' слов')+
     hint('Применить цель из плана недели и к совпадающей задаче на сегодня. Написанные слова сохранятся.'):'')
  }
  if(k==='record')html+=field('Результат','result',e.result||'','text','required maxlength="64"')
  if(detailed&&k==='activity'&&!primary){
   if(a==='sport'){
    const last=db.events.filter(o=>isWorkout(o)&&o.type===ty&&o.date<current).sort((a,b)=>b.date.localeCompare(a.date)||(b.time||'').localeCompare(a.time||''))[0]
    if(last&&!event)html+=hint('В прошлый раз · '+dateLabel(last.date)+'<br>'+E(ty==='strength'?[last.exercise,last.sets||factInfo(last)].filter(Boolean).join(' · '):factInfo(last)))
    if(ty==='run')html+=num('Расстояние, км','distance',e.distance,1000,.01,true,true)+pair(num('Минуты','runMin',e.seconds?Math.floor(e.seconds/60):'',1440),num('Секунды','runSec',(e.seconds||0)%60,59))+'<div id="pace"></div>'
    else if(ty==='strength')html+=field('Упражнение','exercise',e.exercise||preset?.exercise||(/отжима/i.test(taskName)?'Отжимания':/пресс/i.test(taskName)?'Пресс':'Подтягивания'),'text','required maxlength="64" list="exercises"')+'<datalist id="exercises"><option>Подтягивания</option><option>Отжимания</option><option>Пресс</option><option>Упражнения на ноги</option></datalist>'+field('Повторы в каждом подходе','sets',e.sets||'','text','required maxlength="140" placeholder="8 7 6 5"')+'<p class="hint" id="repSummary" aria-live="polite"></p>'+select('Метод','mode',['Обычные подходы','Лесенка','Максимум','Свой вариант'].map(v=>[v,v]),e.mode||'')+minutes
    else html+=minutes+field('Упражнение или норматив','exercise',e.exercise||'','text','maxlength="70"')+num('Итоговые баллы или повторы','count',e.count)
    html+=select('Нагрузка','load',['Без нагрузки','Очень лёгкая','Лёгкая','Обычная','Тяжёлая','Предельная'],e.load??3)
   }
   if(a==='learn'){
    const lang=ty==='spanish'||ty==='course'&&(!!container?.language||container&&languageSections.includes(container.title)||e.fresh!=null||!!form.elements.parent?.value&&containers().some(p=>p.language&&family(p).has(form.elements.parent.value)))
    const categories=lang?languageSections:['Теория','Инструменты','Практика']
    const topic=e.category||container?.title
    html+=select('Тема','category',categories.map(x=>[x,x]),topic)
    if(lang){
     html+='<div id="vocabField">'+num('Изучено новых слов','fresh',e.fresh)+'</div>'+
      '<div id="exerciseField">'+num('Выполнено заданий','drills',e.drills)+'</div>'
    }else html+=num('Выполнено заданий','count',e.count)
    html+='<details id="practice"><summary>'+(lang?'Повторение и проверка':'Проверка знаний')+'</summary><div id="extraPractice"></div>'+
     (lang?num('Повторено слов','reviews',e.reviews)+num('Подтверждено на проверке','learned',e.learned)+hint('Повторы и проверка не увеличивают словарь повторно.'):'')+
     select('Способ работы','quality',[['practice','Практика'],['read','Знакомство'],['test','Проверка знаний']],e.quality)+
     '<div id="testStats">'+(lang?num('Вопросов','count',e.count):'')+num('Правильных ответов','correct',e.correct)+'</div></details>'+minutes
   }
   if(a==='art')html+=ty==='write'?num('Написано слов','words',e.words,999999,1,true)+'<div id="wordPreview" aria-live="polite"></div>':minutes+num('Результатов','count',e.count)
   if(a==='work')html+=minutes+num('Единиц работы','count',e.count)+select('Физическая нагрузка','load',['Без нагрузки','Очень лёгкая','Лёгкая','Обычная','Тяжёлая','Предельная'],e.load||0)
   if(a==='media')html+=(ty==='post'?num('Постов','posts',e.posts??1,999999,1,true)+(t?hint('Нужен итог по задаче. Если уже учтён один пост из пяти, итог — 5.'):''):'')+field('Площадка','category',e.category??'Threads','text','maxlength="45"')+pair(num('Просмотры','views',e.views),num('Подписчики','followers',e.followers))
   if(a==='home')html+=minutes+field('Комната или зона','category',e.category||'','text','maxlength="60"')
   if(a==='rest')html+=num('Минуты по желанию','minutes',e.minutes,1440,1,false)
   if(a==='money'){
    const available=db.orders.filter(o=>o.unit==='s'&&!db.events.some(x=>x.license===o.id&&x.id!==e.id))
    html+=num('Сумма, ₽','amount',e.amount,1e10,.01,true,true)
    if(ty==='expense')html+=select('Категория','category',expenseCats.map(x=>[x,x]),e.category)+check('impulse','Импульсивная покупка',e.impulse)+(available.length?select('Лицензия','license',[['','Не нужна'],...available.map(o=>[o.id,trade[o.item].name+' · '+dateLabel(o.date)])],e.license)+check('budget','Сумма доступна в реальном бюджете',!!e.license):'')
    else html+=field(ty==='income'?'Источник':'Цель','category',e.category||'','text','maxlength="70"')
   }
  }
  $('specific').innerHTML=html
  $('optionalMetrics').replaceChildren()
  const previous=stash.get(specific.dataset.kind)
  if(previous)for(const el of specific.querySelectorAll('[name]')){
   if(el.type==='checkbox')el.checked=previous[el.name]
   else if(el.name in previous)el.value=previous[el.name]
  }
  if(form.elements.weight){
   const scale=form.elements.weight.parentElement
   scale.hidden=k==='topic'||ty==='stats'&&activity||ty==='contact'&&activity
   identity.append(scale)
  }
  const moveField=name=>{
   const el=form.elements[name]
   if(el&&!el.required)$('optionalMetrics').append(el.closest('label'))
  }
  if(activity){
   if(a!=='rest')moveField('minutes')
   if(a==='sport'){moveField('mode');moveField('load')}
   if(a==='art'&&ty!=='write')moveField('count')
   if(a==='work'){moveField('load');moveField('count')}
   if(a==='media'&&ty!=='stats'){moveField('views');moveField('followers')}
   if(a==='money'&&ty==='expense')moveField('impulse')
   if(a==='home')moveField('category')
  }
  if($('repSummary')){
   const reps=()=>{
    const numbers=form.elements.sets.value.split(/[, +]+/).filter(Boolean).map(Number)
    $('repSummary').textContent=numbers.length&&numbers.every(n=>Number.isInteger(n)&&n>0)?'Подходов · '+numbers.length+'　Всего · '+sum(numbers)+'　Лучший · '+Math.max(...numbers):'Подходы через пробел, например 8 7 5.'
   }
   form.elements.sets.oninput=reps;reps()
  }
  if($('practice')){
   if($('vocabField')){
    const vocab=$('vocabField'),drills=$('exerciseField'),extra=$('extraPractice'),panel=$('practice')
    const topic=()=>{
     const words=form.elements.category.value==='Словарь'
     panel.before(words?vocab:drills)
     extra.append(words?drills:vocab)
     panel.querySelector('summary').textContent=words?'Повторение, задания и проверка':'Слова, повторение и проверка'
    }
    form.elements.category.onchange=topic;topic()
   }
   const test=()=>{$('testStats').hidden=form.elements.quality.value!=='test'&&!form.elements.correct.value&&!(form.elements.fresh&&form.elements.count?.value)}
   form.elements.quality.onchange=test;test()
  }
  if((k==='record'||k==='achievement')&&form.elements.weight)specific.after(form.elements.weight.parentElement)
  if(k==='project'){
   const toggle=()=>{form.elements.progress.parentElement.hidden=form.elements.progress.disabled=form.elements.ongoing.checked}
   form.elements.ongoing.onchange=toggle;toggle()
  }
  if(k==='project'&&!event&&!t&&form.elements.baseline){
   const box=form.elements.baseline
   let chosen=false
   const suggest=()=>{
    if(chosen||!box.isConnected)return
    const project={kind:'project',title:form.elements.title.value,aspects:[a,form.elements.second?.value].filter(Boolean)}
    box.checked=!model.projects.has(key(project))
   }
   box.onchange=()=>{chosen=true}
   form.elements.title.oninput=suggest
   if(form.elements.second)form.elements.second.onchange=suggest
   suggest()
  }
  if($('wordPreview')){
   const preview=()=>{
    if(!$('wordPreview'))return
    const f=Object.fromEntries(new FormData(form))
    const sample={...e,id:e.id||'preview',title:f.title||types.art.write,task:f.task||t?.id,parent:f.parent||'',date:f.date||current,words:Number(f.words)||0,aspects:['art']}
    const scope=manuscriptId(templateHabit(db,'write'),taskBy(sample.task),sample)
    const temp={...db,events:db.events.filter(x=>x.id!==sample.id).concat(sample)}
    const g=volumes(temp,'art',today()).find(x=>x.id===scope)
    $('wordPreview').innerHTML=g?bookSummary(g):''
   }
   form.oninput=preview
   preview()
  }
  if($('pace')){
   const preview=()=>{const f=Object.fromEntries(new FormData(form)),n=(+f.runMin||0)*60+(+f.runSec||0);$('pace').innerHTML=n&&+f.distance?hint('Темп · '+duration(Math.round(n/f.distance))+' / км'):''}
   $('specific').oninput=preview;preview()
  }
 }
 if(form.elements.type)form.elements.type.onchange=fields
 if(form.elements.kind)form.elements.kind.onchange=fields
 fields()
 pairEditor(form,a,e,costPanel,options)
}
actions.deleteEvent=k=>{
 const e=db.events.find(v=>v.id===k)
 modal('Удалить запись?',hint(E(e.title)+' · '+dateLabel(e.date))+(charge(db,e)?hint('Вместе с записью удалится расход '+rub(charge(db,e).amount)+'. Чтобы оставить платёж, сначала отключить связь.'):'')+hint('Итоги и карта пересчитаются. Связанная задача вернётся в план.'),()=>save(v=>{v.events=v.events.filter(x=>x.id!==k&&x.costOf!==k);if(!v.events.some(x=>key(x)===key(e)))for(const x of [...v.events,...v.tasks,...v.habits])if(x.parent===key(e))delete x.parent},'Запись удалена'),'Удалить')
}
actions.note=k=>noteEditor(k)
function noteEditor(k,kind='event',area='',date=selected){
 const n=db.notes.find(n=>n.id===k)
 const isNote=(n?.entryKind||kind)==='note'
 modal(isNote?'Заметка':'Событие хроники',field('Название','title',n?.title||'','text','required maxlength="90"')+select('Характер','tone',['Нейтральное','Положительное','Отрицательное'].map(x=>[x,x]),n?.tone)+field('Дата','date',n?.date||date,'date','max="'+today()+'" required')+select('Тема','a',[['','Личное'],...areas],n?.a||area)+label('Описание',textarea('text',n?.text))+(n?btn('removeNote','Удалить событие',n.id,'link danger'):''),f=>save(v=>{
  if(!f.title.trim())throw Error('Укажи название.')
  if(n)Object.assign(v.notes.find(a=>a.id===k),f)
  else v.notes.push({...f,id:id(),entryKind:kind})
  if(page==='log'){
   if(logRange!=='all'&&f.date<shift(today(),1-Number(logRange)))logRange='all'
   logFilter=-1;pairMode=''
  }
 },'Хроника обновлена'))
}
actions.removeNote=k=>modal('Удалить событие?',hint('Событие исчезнет из хроники.'),()=>save(v=>v.notes=v.notes.filter(n=>n.id!==k)),'Удалить')
actions.habits=()=>{
 const list=db.habits.filter(h=>!h.end)
 modal('Привычки и расписание',btn('weekPlan','План недели','','secondary fill')+hint('Повторяющиеся задачи добавляются при запуске дня. Серия учитывает только дни по расписанию.')+list.map(h=>{
  const s=streak(db,h.id)
  return cardLink('habit',glyph(h.a),E(planLabel(h)),'Серия · '+s.current+'　Лучшая · '+s.best,h.id)
 }).join('')+btn('habit',I('plus')+'Добавить','','primary fill'))
}
actions.habit=k=>{
 const h=db.habits.find(r=>r.id===k)
 if(h?.microCount)return actions.counter(containers().find(x=>key(x)===h.parent)?.id)
 if(h?.template)return actions.weekPlan()
 modal('Регулярная задача',field('Название','title',planLabel(h)||'','text','required maxlength="90"')+select('Аспект','a',areas,h?.a||(page==='area'?area:'learn'))+parentField+
 sub('Дни недели')+'<div class="week">'+['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map((day,i)=>check('wk'+i,day,h?h.week.includes(i):i<5)).join('')+'</div>'+
 select('Сложность','weight',[[0,'Рутина'],[1,'Небольшая'],[2,'Обычная'],[3,'Значимая']],h?.weight??2)+(h?btn('stopHabit','Остановить повторение',k,'link danger'):''),f=>{
  const week=Array.from({length:7},(_,i)=>i).filter(i=>f['wk'+i])
  if(!week.length||!f.title.trim())throw Error('Нужны название и дни повторения.')
  save(v=>{
   const rule={title:f.title.trim(),a:f.a,tier:h?.tier??1,parent:f.parent||undefined,weight:+f.weight,week}
   if(h)Object.assign(v.habits.find(r=>r.id===k),rule)
   else v.habits.push({...rule,id:id(),date:today()})
   const d=getDay(v,today());if(d?.status==='open')openDay(v,d)
  },'Расписание сохранено')
 })
 bindTaskParent(h?.parent)
}
actions.stopHabit=k=>save(v=>v.habits.find(h=>h.id===k).end=today(),'Повторение остановлено')
actions.intervals=()=>modal('Интервалы',hint('Один контекст на несколько дней. Пропущенные дни не требуют отдельного закрытия.')+db.intervals.map(i=>cardLink('interval',I('calendar'),E(i.title),dateLabel(i.date)+' — '+dateLabel(i.end),i.id)).join('')+btn('interval','Новый интервал','','primary fill'))
actions.interval=k=>{
 const a=db.intervals.find(i=>i.id===k)
 modal('Интервал',select('Контекст','context',contexts,a?.context??2)+pair(field('С','date',a?.date||today(),'date','required'),field('По','end',a?.end||today(),'date','required'))+
 field('Название','title',a?.title||'','text','maxlength="90" placeholder="По контексту"')+label('Общий итог',textarea('note',a?.note))+(a?hint('Записей в интервале · '+db.events.filter(e=>inside(e.date,a.date,a.end)).length):''),f=>{
  if(f.date>f.end||db.intervals.some(r=>r!==a&&r.end>=f.date&&r.date<=f.end))throw Error('Уточнить даты. Интервалы не должны пересекаться.')
  save(v=>{
   const item={...f,title:f.title.trim()||contexts[f.context],context:+f.context}
   if(a)Object.assign(v.intervals.find(i=>i.id===k),item)
   else v.intervals.push({...item,id:id()})
  },'Интервал сохранён')
 })
}

function moneyGrid(m){
 return metrics(stat('Доходы',rub(m.income))+stat('Расходы',rub(m.expense))+stat('В накопления',rub(m.net)))+hint('Импульсивные траты · '+rub(m.impulsive))
}
function archiveOffer(){
 const root=systemProject(db)
 if(!root||root.releaseArchive)return ''
 return panel(head('История AEON')+hint('Пространство · связь с Познанием. '+releases.length+' этапа развития без новых начислений. Перед переносом сохранится копия журнала.')+btn('moveAeon','Перенести Эон в Пространство','','primary fill'),'compact')
}
actions.moveAeon=()=>{
 const root=systemProject(db)
 if(!root||root.releaseArchive)return
 const before=balance(db)
 save(d=>{
  organize(d)
  if(balance(d)!==before)throw Error('Перенос меняет начисления. Исходный журнал сохранён.')
  download(db)
 })
 projectHistory(root.id)
}
function allAreas(){
 return pageHead('Аспекты')+archiveOffer()+(suggestions(db).length?btn('unify','Связать записи и проекты','','secondary fill'):'')+'<div class="catalog">'+aspects.map(a=>{
  const es=db.events.filter(e=>!e.baseline&&e.aspects.includes(a.id)).sort((a,b)=>b.date.localeCompare(a.date))
  const gap=model.gap[a.id]||0
  const label=!available(db,today(),a.id)?'Приостановлен':!es.length?'Нет записей':gap>=(rules.stale[a.id]||999)?'Угасание':gap>=(rules.stale[a.id]||999)/2?'Застой':new Set(es.filter(e=>e.date>=shift(today(),-6)).map(e=>e.date)).size>=4?'Подъём':'Активен'
  const recent=es.filter(e=>e.date>=shift(today(),-6)&&e.date<=today()).length
  const meta=!es.length?label:label+' · '+recent+' за 7 дней'
  return areaControl('area',a.id,'<b>'+a.name+'</b><small>'+a.desc+'</small>','areaCard',I('next')+'<span class="meta">'+meta+'</span>')
 }).join('')+'</div>'
}
const volumeChoice={}
function bookSummary(g,label='Объём текста'){
 const delta=g.growth==null?'':g.growth<.005?' · <0,01%':' · +'+fmt(g.growth)+'%'
 return '<div class="bookTotal"><small>'+E(label)+'</small><b>'+fmt(g.size)+' слов</b>'+
  (g.last?'<span>'+E(g.last===today()?'Сегодня':dateLabel(g.last))+' · +'+fmt(g.added)+E(delta)+'</span>':'')+'</div>'
}
actions.wordStart=id=>{
 const g=volumes(db,'art',today()).find(x=>x.id===id&&id!=='*')
 if(!g)return
 modal('Объём рукописи',sub(E(g.label))+
  num('Слов до начала учёта','initialWords',g.start||'',999999999,0,true)+
  hint('В журнале уже есть '+fmt(g.total)+' слов. Они прибавятся автоматически. Начальный объём не даёт XP и не входит в план дня.')+
  '<div id="sizePreview" aria-live="polite"></div>',f=>{
   save(data=>{data.manuscripts??={};data.manuscripts[id]=Number(f.initialWords)},'Объём рукописи сохранён')
  })
 const input=$('form').elements.initialWords
 input.oninput=()=>{$('sizePreview').textContent='Всего · '+fmt(g.total+Number(input.value))+' слов'}
 input.oninput()
}
function volumePanel(a){
 const groups=volumes(db,a,today()),media=a==='media'
 const g=groups.find(g=>g.id===volumeChoice[a])||groups.find(g=>g.preferred)
 const stats=metrics(stat('Сегодня',fmt(g.today))+stat('Эта неделя',fmt(g.week))+stat('Этот месяц',fmt(g.month)))+
  fold('За всё время и прошлые периоды',metrics(stat(media?'Всего':'В журнале',fmt(g.total))+stat('Прошлая неделя',fmt(g.prevWeek))+stat('Прошлый месяц',fmt(g.prevMonth))))
 return panel(head(media?'Опубликовано постов':'Написано слов')+
  sel('volumeScope',groups.map(x=>[x.id,x.label]),g.id,'aria-label="'+(media?'Площадка':'Текст или проект')+'"')+
  (!media&&g.id!=='*'?bookSummary(g)+btn('wordStart',g.start?'До начала учёта · '+fmt(g.start)+' · Изменить':'Указать начальный объём',g.id,'link'):'')+
  '<div aria-live="polite">'+stats+'</div>','volumePanel')
}
P.addEventListener('change',e=>{
 if(e.target.name!=='volumeScope')return
 volumeChoice[area]=e.target.value
 e.target.closest('.volumePanel').outerHTML=volumePanel(area)
 P.querySelector('[name="volumeScope"]').focus({preventScroll:true})
})
function family(root,projects=false){
 const ids=new Set([key(root)]),nodes=containers()
 for(const k of ids)for(const e of nodes)if((e.parent===k||projects&&linkedTo(e,k))&&(projects||e.kind==='topic'))ids.add(key(e))
 return ids
}
function branchRow(x){
 const kids=containers().filter(e=>linkedTo(e,key(x)))
 const count=db.events.filter(e=>['activity','record','achievement'].includes(e.kind)&&e.parent===key(x)).length
 const desc=x.releaseArchive&&x.ongoing?'В развитии · этапов '+(x.memories?.length||0):x.kind==='project'?(x.ongoing?'В развитии':x.progress+'%'):x.language?'Языковой профиль':kids.length?'Вложено · '+kids.length:'Направление'
 return cardLink('branch',glyph(x.aspects[0]),E(x.title),desc+(count?' · Записей '+count:''),x.id)
}
function treePanel(a){
 const all=containers(),topics=all.filter(x=>x.kind==='topic'&&x.aspects.includes(a))
 const roots=topics.filter(x=>!topics.some(y=>key(y)===x.parent))
 const projects=all.filter(x=>x.kind==='project'&&x.aspects.includes(a))
 const listed=[...roots,...projects]
 if(!listed.length)return ''
 return panel(fold('Проекты и направления · '+listed.length,listed.map(x=>branchRow(x)+(x.kind==='project'&&!x.ongoing?bar(x.progress,100,A[a].color):'')).join(''),listed.length<=3),'compact')
}
actions.areaTools=()=>modal(A[area].name,
 cardLink('quickProject',I('flag'),'Создать проект','',area)+cardLink('quickTopic',I('grid'),'Создать направление','',area)+
 cardLink('habit',I('repeat'),'Регулярная задача')+cardLink('habits',I('calendar'),'Расписание и привычки')+
 cardLink('areaAward',I('cup'),'Рекорд или достижение','',area)+
 (area==='learn'?cardLink('newTopic',I('book'),'Языковой профиль','Словарь и практика',area):''))
actions.areaAward=a=>eventEditor(null,a,null,'achievement')
const languageSections=['Словарь','Грамматика','Говорение','Аудирование','Чтение','Письмо']
function vocabulary(x){
 const ids=family(x),lessons=db.events.filter(e=>e.kind==='activity'&&ids.has(e.parent)&&e.aspects[0]==='learn')
 const total=(field,from,to)=>sum(lessons.filter(e=>e.date>=from&&e.date<=to),e=>e[field])
 const now=today(),week=bounds(now,'week')[0],month=bounds(now,'month')[0]
 const stock=(x.stock||0)+total('fresh',shift(x.stockDate,1),now)
 const learned=(x.mastered||0)+total('learned',shift(x.stockDate,1),now)
 return '<div class="lex"><small>'+E(x.title)+' · Словарная база</small><strong>'+fmt(stock)+'</strong><span>Подтверждено · '+fmt(learned)+'</span></div>'+
 '<div class="langStats"><small>Занятия</small><small>День</small><small>Неделя</small><small>Месяц</small>'+
 [['Новые','fresh'],['Повторы','reviews'],['Задания','drills'],['Проверено','learned']].map(([label,k])=>'<span>'+label+'</span>'+[now,week,month].map(d=>'<b>'+fmt(total(k,d,now))+'</b>').join('')).join('')+'</div>'+
 hint('Срез на '+dateLabel(x.stockDate)+' · '+fmt(x.stock)+' единиц. В общий объём прибавляются только новые слова после этой даты. Повторы и задания считаются отдельно.')+
 btn('stock','Уточнить базу или импортировать CSV',x.id,'link')
}
actions.stock=k=>{
 const x=db.events.find(e=>e.id===k)
 modal('Словарная база',sub(E(x.title))+num('Единиц в базе','stock',x.stock,99999999,0,true)+num('Из них освоено по отметкам','mastered',x.mastered||0,99999999)+
 field('Срез на конец дня','stockDate',x.stockDate,'date','required max="'+today()+'"')+
 hint('Для учёта сегодняшних слов поверх исходного количества выбрать вчерашнюю дату. Срез не начисляет опыт.')+
 '<details><summary>Импорт из таблицы</summary>'+hint('Выбрать CSV листа «База» с колонками ID, Тип и По-испански. Уникальные ID без грамматики. Проверить число и дату перед сохранением.')+
 '<input type="file" id="wordCsv" accept=".csv,text/csv"><p id="csvNote" role="status"></p></details>',f=>{
  if(+f.mastered>+f.stock)throw Error('Освоенных единиц больше, чем в базе.')
  save(v=>Object.assign(v.events.find(e=>e.id===k),{stock:+f.stock,stockDate:f.stockDate,mastered:+f.mastered||0}),'Срез сохранён')
 })
 const form=$('form'),note=$('csvNote')
 $('wordCsv').onchange=async e=>{
  const file=e.target.files[0];if(!file)return
  try{
   const data=await file.text()
   const lines=data.replace(/"(?:[^"]|"")*"/g,m=>m.replace(/[;,\n\r]/g,' ')).split(/\r?\n/).map(x=>x.split(/[;,]/).map(y=>y.replaceAll('"','').trim()))
   const i=lines.findIndex(row=>row[0]?.replace(/^\uFEFF/,'')==='ID'&&row[1]==='Тип'&&row[2]==='По-испански')
   if(i<0)throw Error()
   const size=new Set(lines.slice(i+1).filter(r=>r[0]&&r[2]&&r[1]&&r[1].toLowerCase()!=='грамматика').map(r=>r[0])).size
   if(!size)throw Error()
   form.elements.stock.value=size;form.elements.stockDate.value=today()
   note.textContent='Найдено · '+size+'. Файл остаётся на устройстве.'
  }catch{note.textContent='Проверить заголовки и формат CSV.'}
 }
}
actions.newTopic=a=>{
 eventEditor(null,a,null,'topic')
 if(a==='learn')$('form').elements.language.checked=true
}
actions.child=k=>{const x=db.events.find(e=>e.id===k);eventEditor(null,x.aspects[0],null,'topic',x)}
actions.childProject=k=>{const x=db.events.find(e=>e.id===k);eventEditor(null,x.aspects[0],null,'project',x)}
actions.childLog=k=>{
 const x=db.events.find(e=>e.id===k)
 eventEditor(null,x.aspects[0],null,'activity',x)
}
actions.links=k=>{
 const x=db.events.find(e=>e.id===k),ids=family(x,true)
 const candidates=containers().filter(y=>key(y)!==x.parent&&!ids.has(key(y)))
 modal('Связи · '+x.title,hint('В каких ещё разделах показывать эту карточку? Результаты останутся общими. Опыт начисляется один раз.')+
 candidates.map((y,i)=>check('ref'+i,A[y.aspects[0]].name+' · '+y.title,linkedTo(x,key(y)))).join('')+
 btn('branch','Назад',k,'link'),f=>{
  const refs=candidates.filter((y,i)=>f['ref'+i]).map(key)
  save(v=>{v.events.find(e=>e.id===k).alsoUnder=refs})
  actions.branch(k)
 })
}
function counterTotal(parent){
 const ids=new Set(db.tasks.filter(t=>t.microCount&&t.parent===parent).map(t=>t.id))
 return sum(db.events.filter(e=>ids.has(e.task)),e=>e.count)
}
function counterPanel(x){
 if(x.kind!=='topic'||x.aspects[0]!=='art')return ''
 const h=db.habits.find(h=>h.microCount&&!h.end&&h.parent===key(x))
 return (x.countBase!=null?metrics((db.timelineLink?.parent===key(x)?stat('На сайте',fmt(db.timelineLink.visible.length)):stat('Всего',fmt(x.countBase+counterTotal(key(x)))))+stat('Добавлено',fmt(counterTotal(key(x))))):'')+
 btn('counter',h?'Ежедневно · '+fmt(h.countGoal)+' '+E(h.countUnit):'Добавить ежедневный счётчик',x.id,'link')
}
actions.counter=k=>{
 const x=containers().find(e=>e.id===k)
 if(!x)throw Error('Сначала открыть направление.')
 const parent=key(x),h=db.habits.find(t=>t.microCount&&!t.end&&t.parent===parent)
 modal(x.title+' · Счётчик',num('Было до начала учёта','base',x.countBase??0,999999999,0,true)+
 pair(num('Цель на день','goal',h?.countGoal??5,999999,1,true),field('Единица','unit',h?.countUnit||'событий','text','required maxlength="24"'))+
 hint('Каждый день с сегодняшнего числа. Вводить только новые результаты за день. За каждую единицу начисляется 1 XP, до 5 XP за день. Исходное количество не даёт опыта.')+
 (h?btn('stopHabit','Остановить повторение',h.id,'link danger'):''),f=>{
  if(!f.unit.trim())throw Error('Не указана единица счёта.')
  save(v=>{
   v.events.find(e=>e.id===k).countBase=Number(f.base)
   const rule={title:x.title,a:'art',type:'world',tier:1,weight:0,parent,week:[0,1,2,3,4,5,6],countGoal:Number(f.goal),countUnit:f.unit.trim(),microCount:true}
   const habit=h?v.habits.find(t=>t.id===h.id):{id:id(),date:today()}
   Object.assign(habit,rule)
   if(!h)v.habits.push(habit)
   const d=getDay(v,today())
   if(d?.status==='open'){
    const task=v.tasks.find(t=>t.habit===habit.id&&t.date===today())
    if(task&&!task.state&&!v.events.some(e=>e.task===task.id))Object.assign(task,{countGoal:rule.countGoal,countUnit:rule.countUnit})
    openDay(v,d)
   }
  },'Счётчик сохранён')
  actions.branch(k)
 })
}
function projectMemo(root,memo){
 modal('Этап проекта',btn('projectHistory','‹ '+E(root.title),root.id,'link')+
 field('Дата','date',memo?.date||today(),'date','required max="'+today()+'"')+
 field('Этап или версия','title',memo?.title,'text','required maxlength="90"')+
 label('Что изменилось',textarea('note',memo?.note))+
 field('Изображение · миниатюра на устройстве','picture','','file','accept="image/*"')+
 (memo?.image?'<img class="stagePic" src="'+memo.image+'">'+check('clearImage','Убрать изображение'):'')+
 (memo?check('discard','Удалить этот этап'):'')+
 hint('Памятная отметка в истории. Не меняет опыт, план или количество звёзд.'),async(f,form)=>{
  const button=form.querySelector('[type=submit]')
  button.disabled=true
  try{
   let image=f.clearImage?'':memo?.image
   if(!f.discard&&f.picture?.size){
    const src=URL.createObjectURL(f.picture)
    try{
     const img=new Image();img.src=src;await img.decode()
     const scale=Math.min(1,640/Math.max(img.width,img.height)),canvas=document.createElement('canvas')
     canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale))
     canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height)
     image=canvas.toDataURL('image/jpeg',.74)
    }finally{URL.revokeObjectURL(src)}
   }
   if(!S.open||form!==$('form'))return
   if(!f.discard&&!f.title.trim())throw Error('Не указано название этапа.')
   save(d=>{
    const x=d.events.find(e=>e.id===root.id)
    x.memories=(x.memories||[]).filter(m=>m.id!==memo?.id)
    if(!f.discard)x.memories.push({...memo,id:memo?.id||id(),title:f.title.trim(),date:f.date,note:f.note,image})
   })
   projectHistory(root.id)
  }catch(err){button.disabled=false;fail(err)}
 },'Сохранить этап')
}
actions.storyEnd=k=>{
 const x=db.events.find(e=>e.id===k)
 modal('Завершение проекта',sub(E(x.title))+field('Дата финала','end',x.storyEnd||today(),'date','min="'+x.date+'" max="'+today()+'"')+
 hint('Памятная награда без повторного XP. Очистить дату, чтобы вернуть проект в работу.'),f=>{
  save(d=>{
   const e=d.events.find(e=>e.id===k)
   if(f.end){e.storyEnd=f.end;e.progress=100;delete e.ongoing}
   else{delete e.storyEnd;e.ongoing=true;e.progress=0}
  })
  projectHistory(k)
 })
}
function arc(dates,final){
 const points=dates.map((d,i)=>{
  const t=dates.length===1?.5:i/(dates.length-1)
  return [18+284*t,50+23*Math.cos(t*4.8+.35),d===final]
 })
 return '<svg class="starArc" viewBox="0 0 320 100" aria-hidden="true"><path d="M18 71 Q86 18 153 28 T302 60" fill="none" stroke="#ffe0ab20"/><polyline fill="none" stroke="#ecc58999" points="'+points.map(([x,y])=>x+','+y).join(' ')+'"/>'+
 points.map(([x,y,done],i)=>'<g style="--wait:'+i*Math.min(1.8,18/dates.length)+'s" transform="translate('+x+' '+y+')"><circle r="'+(done?9:4)+'" fill="#ffc16a33"/><path transform="scale('+(done?1.5:Math.min(1,26/dates.length))+')" d="M0 -9 Q1 -1 7 0 Q1 1 0 9 Q-1 1 -7 0 Q-1 -1 0 -9" fill="'+(done?'#fff5cd':'#edcd9c')+'"/></g>').join('')+'</svg>'
}

function projectHistory(k){
 const all=containers(),root=all.find(x=>x.id===k)
 if(!root)return
 const byKey=new Map(all.map(x=>[key(x),x])),tree=family(root,true)
 const branches=all.filter(x=>tree.has(key(x))&&x.id!==k)
 const route=e=>{
  const names=[],seen=new Set()
  for(let p=e.parent;p&&p!==key(root)&&!seen.has(p);){
   seen.add(p)
   const x=byKey.get(p)
   if(!x)break
   names.unshift(x.title);p=x.parent
  }
  return names.join(' › ')||root.title
 }
 const list=branches.map(x=>[x.id,x.title]).sort((a,b)=>a[1].localeCompare(b[1],'ru'))
 const results=db.events.filter(e=>!e.baseline&&e.kind!=='topic'&&(tree.has(e.parent)||e.kind==='project'&&tree.has(key(e))))
 for(const x of db.events.filter(x=>x.releaseArchive&&tree.has(key(x))&&key(x)!==key(root))){
  for(const m of x.memories||[])results.push({...m,kind:'memory',owner:x.id,parent:key(x),aspects:x.aspects})
 }
 const project=root.kind==='project'
 const anchor=project&&db.events.find(e=>e.baseline&&key(e)===key(root))||root
 const end=anchor.storyEnd||results.find(e=>e.kind==='project'&&key(e)===key(root)&&e.progress===100)?.date
 if(project){
  for(const m of anchor.memories||[])results.push({...m,kind:'memory',parent:key(root),aspects:root.aspects})
  if(anchor.storyEnd)results.push({kind:'finish',parent:key(root),date:end,time:'23:59',title:root.title,aspects:root.aspects})
 }
 const order=new Map(releases.map((m,i)=>[m.id,i]))
 const chron=(a,b)=>a.date.localeCompare(b.date)||(a.time||'').localeCompare(b.time||'')||((order.get(a.id)??-1)-(order.get(b.id)??-1))
 results.sort(chron)
 const dates=[...new Set(results.map(e=>e.date))]
 const cover=anchor.memories?.filter(m=>m.image).sort((a,b)=>a.date.localeCompare(b.date)).at(-1)?.image
 const filter=(id,options,label)=>sel(id,options,'','aria-label="'+label+'"')
 modal('История проекта', '<section class="story">'+btn('branch','‹ '+E(root.title),k,'link')+
 (project?'<div class="starRoad">'+(cover?'<img class="stagePic" alt="" src="'+cover+'">':'')+(dates.length?arc(dates,end)+'<div id="roadMoment" hidden></div>'+'<div class="roadCaption">'+dateLabel(dates[0])+'　·　'+(end?'Завершено '+dateLabel(end):'В развитии')+'</div><button class="link" type="button" id="replayStory">▷ История проекта</button>':'')+'</div>'+
 '<button class="secondary fill" type="button" id="newMemo">＋ Добавить этап без XP</button>'+
 (root.baseline&&(root.storyEnd||root.ongoing)?btn('storyEnd',root.storyEnd?'Изменить дату финала':'Отметить финал без XP',root.id,'link'):''):'')+
 '<div class="storyTools">'+filter('sectionId',[['','Все разделы'],...list],'Раздел')+
 filter('storyKind',[['','Все результаты'],['activity','Работа'],['achievement','Достижения'],['project','Проекты'],['record','Рекорды'],['memory','Этапы'],['finish','Финал']],'Вид результата')+
 filter('storyOrder',[['','Сначала новые'],['asc','С начала']],'Порядок')+
 '<input type="search" name="storyFind" aria-label="Поиск по названию и заметке" placeholder="Поиск по записям"></div>'+
 '<div id="storyBody"></div></section>')
 const f=$('form').elements
 if(project){
  $('newMemo').onclick=()=>projectMemo(anchor)
  let timer
  if(dates.length)$('replayStory').onclick=()=>{
   clearTimeout(timer)
   const frame=$('roadMoment')
   const sequence=anchor.releaseArchive?results:dates.map(date=>({date}))
   let i=0
   function next(){
    if(!frame.isConnected||!S.open)return
    const date=sequence[i++].date,items=results.filter(e=>e.date===date&&e.kind!=='finish')
    frame.hidden=false
    const step=anchor.releaseArchive?sequence[i-1]:items.at(-1)
    frame.textContent=dateLabel(date)+' · '+(date===end?'✦ Завершено · ':'')+(step?.title||root.title)
    if(i<sequence.length&&!matchMedia('(prefers-reduced-motion: reduce)').matches)timer=setTimeout(next,Math.min(1800,42000/sequence.length))
    else timer=setTimeout(()=>frame.hidden=true,3200)
   }
   next()
   const el=$('replayStory').closest('.starRoad')
   el.classList.remove('play');void el.offsetWidth;el.classList.add('play')
   if(anchor.releaseArchive)el.querySelectorAll('svg.starArc g').forEach((star,j)=>star.style.setProperty('--wait',sequence.findIndex(x=>x.date===dates[j])*Math.min(1800,42000/sequence.length)+'ms'))
   f.storyOrder.value='asc';f.storyKind.value='';f.storyFind.value='';f.sectionId.value=''
   render()
  }
 }
 function render(){
  const section=branches.find(x=>x.id===f.sectionId.value),ids=section?family(section,true):tree
  const norm=s=>s.toLowerCase().replaceAll('ё','е')
  const search=norm(f.storyFind.value.trim())
  const rows=results.filter(e=>(ids.has(e.parent)||e.kind==='project'&&ids.has(key(e)))&&(!f.storyKind.value||e.kind===f.storyKind.value)&&
   norm([e.title,e.note,route(e)].join(' ')).includes(search))
  if(!f.storyOrder.value)rows.reverse()
  if(!rows.length){
   $('storyBody').innerHTML=hint(results.length?'Изменить фильтр или запрос.':'Здесь появятся результаты, сохранённые в этом разделе и его подразделах.')
   return
  }
  const time=rows.filter(e=>e.minutes>0),days=new Set(rows.map(e=>e.date)).size
  let html='<div class="storyStats">'+stat(anchor.releaseArchive?'Этапов':'Записей',fmt(rows.filter(e=>e.kind!=='finish').length))+stat('Дней',fmt(days))+stat('Сумма XP',fmt(sum(rows,e=>model.paid.get(e.id))))+'</div>'+
  hint(anchor.releaseArchive?'Памятные этапы не дают XP.':time.length?'Учтено '+mins(sum(time,e=>e.minutes))+' · время указано в '+time.length+' из '+rows.length+' записей.':'Длительность работы пока не указана.')
  let last=''
  for(const e of rows){
   if(last!==e.date){
    last=e.date
    html+='<h3 class="daySpark">'+(project?'✦ '+(dates.indexOf(last)+1)+'　':'')+E(new Date(last+'T12:00:00').toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'}))+'</h3>'
   }
   if(e.kind==='finish'){
    html+='<article class="storyRow award finalSpark"><b>✦ Проект завершён</b><p>'+E(e.title)+'</p></article>'
    continue
   }
   if(e.kind==='memory'){
    html+='<article class="storyRow award"><b>'+E(e.title)+'</b>'+(e.image?'<img class="stagePic" src="'+e.image+'">':'')+'<p>'+E(e.note)+'</p>'+(e.owner?btn('projectHistory','История AEON',e.owner,'link'):'<button class="link" type="button" data-memory="'+E(e.id)+'">Изменить этап</button>')+'</article>'
    continue
   }
   const mark=e.kind==='achievement'||e.kind==='record'||e.progress===100
   const details=[e.time,factInfo(e)].filter(Boolean).join(' · ')
   html+='<article class="storyRow'+(mark?' award':'')+'"><div class="storyPath">'+E(route(e))+'</div>'+
    '<div class="storyTitle"><b>'+E(e.title)+'</b><span>+'+fmt(model.paid.get(e.id)||0)+' XP</span></div>'+
    '<small>'+E([e.kind==='activity'?(types[e.aspects[0]]?.[e.type]||'Работа'):kinds[e.kind],details].filter(Boolean).join(' · '))+'</small>'+
    (e.note?'<p>'+E(e.note)+'</p>':'')+btn('event','Открыть запись',e.id,'link')+'</article>'
  }
  $('storyBody').innerHTML=html
  for(const el of $('storyBody').querySelectorAll('[data-memory]'))el.onclick=()=>projectMemo(anchor,anchor.memories.find(m=>m.id===el.dataset.memory))
 }
 f.sectionId.onchange=f.storyKind.onchange=f.storyOrder.onchange=f.storyFind.oninput=render
 render()
}
actions.projectHistory=projectHistory

// Only copy selected sections and their results. Local days and settings always win.
function authorPreview(source){
 const plan=source.authorUpdate
 const next=structuredClone(db),all=next.events
 const byId=id=>all.find(e=>e.id===id)
 const anchor=byId(plan.anchor)
 if(!anchor||key(anchor)!==plan.anchorKey)throw Error('Для этой копии нужен исходный проект.')
 const map=new Map(),added=[],updates=[]
 const selected=source.events.filter(e=>plan.ids.includes(e.id))
 for(const item of selected){
  const node=structuredClone(item)
  node.parent=map.get(item.parent)||item.parent
  const parent=all.find(e=>['topic','project'].includes(e.kind)&&key(e)===node.parent)
  if(!parent||!familyOf(anchor,all).has(node.parent))throw Error('Не найден раздел для записи «'+item.title+'».')
  if(!['topic','activity'].includes(item.kind)||item.task||item.license)throw Error('Нужно проверить состав дополнения.')
  const existing=byId(item.id)||all.find(e=>e.kind===item.kind&&e.title.trim().toLowerCase()===item.title.trim().toLowerCase()&&e.parent===node.parent&&(e.kind==='topic'||e.date===item.date))
  if(existing){
   if(existing.kind!==item.kind)throw Error('Конфликт записей. Журнал сохранён без изменений.')
   map.set(key(item),key(existing))
  }else{
   if(all.some(e=>key(e)===key(node)))throw Error('Раздел уже существует в другом месте.')
   all.push(node);map.set(key(item),key(node));added.push(node.title)
  }
 }
 const old=byId(plan.move)
 if(old?.kind==='achievement'&&old.parent===plan.from&&map.has(plan.target)){
  const target=map.get(plan.target)
  if(target!==old.parent){
   old.parent=target
   updates.push(old.title+' → '+all.find(e=>key(e)===target).title)
  }
 }
 const counter=source.counter,ref=counter&&map.get(counter.parent)
 if(ref&&counter.microCount===true&&counter.a==='art'&&!next.habits.some(h=>h.id===counter.id||h.parent===ref&&h.microCount)){
  const branch=all.find(e=>key(e)===ref)
  if(branch.countBase==null)branch.countBase=selected.find(e=>key(e)===counter.parent).countBase
  const habit={...counter,parent:ref}
  next.habits.push(habit)
  const day=getDay(next,today())
  if(day?.status==='open'&&dueHabits(next,day.date).some(h=>h.id===habit.id))addScheduled(next,day.date,[habit])
  updates.push(branch.title+' · ежедневный счётчик')
 }
 verify(next);checkTree(all);build(next,today())
 const revision=db.revision
 modal('Дополнить проект',sub(E(anchor.title))+hint('Новые разделы и записи · '+added.length)+
  (added.length?hint(added.map(E).join(' · ')):'')+updates.map(s=>hint(E(s))).join('')+
  hint('Остальные данные останутся на месте. Перед сохранением скачается резервная копия.')+
  btn('close','Отмена','','secondary fill'),()=>{
   if(revision!==db.revision)throw Error('Нужно выбрать файл заново.')
   if(added.length||updates.length){download(db);restore(next)}
   projectHistory(anchor.id)
  },added.length||updates.length?'Применить изменения':'Открыть историю')
}
function familyOf(x,events){
 const ids=new Set([key(x)])
 for(const k of ids)for(const e of events)if(e.parent===k&&['topic','project'].includes(e.kind))ids.add(key(e))
 return ids
}


actions.branch=k=>{
 const x=db.events.find(e=>e.id===k),all=containers(),parent=all.find(p=>key(p)===x.parent)
 const kids=all.filter(y=>linkedTo(y,key(x))),ids=family(x,true)
 const entries=db.events.filter(e=>['activity','record','achievement'].includes(e.kind)&&ids.has(e.parent)).sort((a,b)=>b.date.localeCompare(a.date))
 const linked=[...db.habits.filter(h=>!h.end),...db.tasks.filter(t=>!t.habit&&!t.state&&!model.complete.has(t.id))].filter(t=>ids.has(t.parent))
 modal(x.title,(parent?btn('branch','‹ '+E(parent.title),parent.id,'link'):'')+
 all.filter(p=>p!==parent&&linkedTo(x,key(p))).map(p=>btn('branch','↗ '+E(p.title),p.id,'link')).join('')+
 sub(x.aspects.map(a=>A[a].name).join(' · '))+(x.language?vocabulary(x):'')+counterPanel(x)+
 (x.kind==='project'?hint(x.ongoing?'В развитии · без конечного процента':'Готовность · '+x.progress+'%'):'')+
 btn('childLog',I('plus')+'Записать результат',k,'primary fill')+
 btn('projectHistory','История проекта',k,'link')+
 fold('Добавить или настроить',btn('branchTask','Новая задача',k,'secondary fill')+btn('quickChild','Направление или проект',k,'secondary fill')+
 btn('links','Связи с другими разделами',x.id,'link')+btn('event','Изменить карточку',x.id,'link')+
 btn('child','Создать направление с параметрами',k,'link')+btn('childProject','Создать проект с параметрами',k,'link'))+
 (kids.length?sub('Поднаправления и проекты')+kids.map(branchRow).join(''):'')+
 (linked.length?sub('В плане и расписании')+linked.map(t=>hint(E(planLabel(t)))).join(''):'')+
 sub('Результаты · '+entries.length)+entries.slice(0,30).map(eventLine).join(''))
}
actions.branchTask=k=>{
 const x=db.events.find(e=>e.id===k)
 taskForm(null,{parent:key(x),a:x.aspects[0]})
}

let sportRange='7'
function sportHero(events){
 const date=today(),h=cycleHabit(db)
 const latest=events.find(e=>e.date===date&&isWorkout(e))
 const forecast=h&&h.date<=date?workoutForecast(db,date,1)[0]:null
 const pending=db.tasks.find(t=>t.date===date&&t.a==='sport'&&!t.state&&!t.countGoal&&['strength','run'].includes(t.type)&&!model.complete.has(t.id))
 const paused=!available(db,date,'sport')
 const fixed=!forecast&&!getDay(db,date)&&dueHabits(db,date).find(t=>t.a==='sport'&&['strength','run'].includes(t.type)&&!t.recovery)
 const planned=paused||closed(getDay(db,date))?null:pending?.type||forecast?.type||fixed?.type
 const label=latest?'Выполнено':planned?'В плане':paused?'Пауза':forecast?'Отдых':'Сегодня'
 const detail=latest?(latest.type==='run'&&latest.distance?fmt(latest.distance)+' км':workoutName(latest.type)):planned?workoutName(planned):todayLabel(date)
 return '<section class="trackHero"><div class="trackName">'+glyph('sport')+'<h1>Атлетика</h1></div>'+
  '<div class="trackStatus"><small>'+label+'</small><b>'+detail+'</b></div>'+
  btn('sportEntry',I('plus')+'Запись',planned||'','primary')+'</section>'
}
actions.sportEntry=v=>{
 eventEditor(null,'sport',null,'activity',null,{date:today(),type:['run','strength'].includes(v)?v:null})
}
function sportResults(events){
 const filtered=events.filter(e=>e.date<=today()&&(sportRange==='all'||e.date>=shift(today(),1-Number(sportRange))))
 const totals=tally(filtered)
 const distance=totals.distance
 return '<div class="trackStats">'+head('Результаты')+
  '<div class="trackRanges">'+[['7','7 дней'],['30','30 дней'],['all','Всё время']].map(([value,label])=>'<button type="button" data-do="sportRange" data-id="'+value+'" aria-pressed="'+(value===sportRange)+'">'+label+'</button>').join('')+'</div>'+
  '<div class="trackNumbers" aria-live="polite">'+stat('Бег',fmt(distance)+'<em> км</em>')+stat('Повторения',fmt(totals.volume))+stat('Занятия',fmt(totals.training))+'</div></div>'
}
actions.sportRange=v=>{
 if(!['7','30','all'].includes(v))return
 sportRange=v
 const box=P.querySelector('.trackStats')
 if(!box)return
 const events=model.rows.flatMap(r=>r.events).filter(e=>e.aspects.includes('sport'))
 box.outerHTML=sportResults(events)
 P.querySelector('.trackRanges [aria-pressed=true]').focus({preventScroll:true})
}
function sportPanel(events){
 const strip=trainingStrip(),records=events.filter(e=>e.kind==='record').slice(0,5)
 const plan=head(strip?'Ближайшие 7 дней':'План тренировок',btn('weekPlan',I('calendar')+'План','','link'))+
  (strip?strip+btn('rotation','Прогноз цикла '+I('next'),'','link trackCycle'):rotationButton())
 return panel(plan,'trackPlan')+panel(sportResults(events),'trackSummary')+
  (records.length?panel(head('Личные рекорды',I('cup'))+records.map(eventLine).join(''),'trackRecords'):'')
}
function panorama(a,week,todayEvents,monthEvents){
 const amount=(n,...forms)=>fmt(n)+' '+plural(n,...forms)
 let caption,value
 switch(a.id){
  case 'work':{
   const tasks=db.tasks.filter(t=>t.a==='work'&&t.date===today()&&(!t.state||model.complete.has(t.id)))
   caption='План на сегодня'
   value=tasks.length?tasks.filter(t=>model.complete.has(t.id)).length+' из '+tasks.length:'Нет задач'
   break
  }
  case 'learn':
   caption='Новые слова за неделю'
   value=amount(sum(week,e=>e.fresh),'слово','слова','слов')
   if(!week.some(e=>e.fresh)){caption='За неделю';value=amount(week.length,'занятие','занятия','занятий')}
   break
  case 'art':
   caption='Сегодня'
   value=amount(volumes(db,'art',today()).find(g=>g.id==='*').today,'слово','слова','слов')
   break
  case 'money':{
   const m=finance(monthEvents,db.settings)
   caption=db.settings.reserve?'Резерв за месяц':'За месяц'
   value=db.settings.reserve?Math.floor(100*m.reserve/db.settings.reserve+1e-8)+' %':amount(monthEvents.length,'запись','записи','записей')
   break
  }
  case 'media':
   caption='За неделю'
   value=amount(volumes(db,'media',today()).find(g=>g.id==='*').week,'пост','поста','постов')
   break
  case 'home':
   caption='Сегодня'
   value=amount(todayEvents.filter(e=>!e.baseline&&['routine','repair','upgrade'].includes(e.type)).length,'дело','дела','дел')
   break
  case 'rest':
   caption='Впечатления за месяц'
   value=fmt(db.events.filter(e=>e.aspects[0]==='rest'&&e.date.startsWith(today().slice(0,7))).length)
   break
 }
 return '<section class="trackHero"><div class="trackName">'+glyph(a.id)+'<h1>'+a.name+'</h1></div>'+
  '<div class="trackStatus"><small>'+caption+'</small><b>'+E(value)+'</b></div>'+
  btn('log',I('plus')+'Запись',a.id,'primary')+'</section>'
}
const haven=rest({get:()=>db,actions,modal,act,btn,cardLink,I,field,select,check,save,today,selected:()=>selected,nav,landscapeNow,sleep:()=>day.day?sleepInfo(day.day):'Состояние дня',fail,toast})
const musicPage=artists({feature:haven.feature,history:()=>db.listens||[],I,select,draw,songs:()=>db.songs||[],items:()=>db.artists||[],actions,btn,act,modal,save,check,field})
const kitchen=cookbook({actions,items:()=>db.recipes,edition:()=>db.recipeEdition,modal,save,btn,I,field,select,check,textarea,pair,draw})
const movies=cinema({logMedia:haven.logMedia,music:musicPage,actions,items:()=>db.cinema||[],modal,save,btn,act,I,field,select,check,today,draw,close,toast})
function aspectPage(){
 if(area==='work')return desk.page()
 const a=A[area],events=model.rows.flatMap(r=>r.events).filter(e=>e.aspects.includes(area)).reverse()
 const [start,end]=bounds(today(),'week'),week=events.filter(e=>inside(e.date,start,end)),all=tally(events)
 const monthEvents=events.filter(e=>e.date.startsWith(today().slice(0,7)))
 const todayEvents=events.filter(e=>e.date===today())
 const counts=new Set(week.map(e=>e.date)).size
 const totals=metrics(stat('За неделю',week.length)+stat('За месяц',monthEvents.length)+stat('За всё время',events.length))
 let more=''
 if(area==='money'){
  const m=finance(monthEvents,db.settings),cash=finance(events,db.settings).cash
  more=head('Финансы за месяц')+sub('Свободный остаток по журналу')+'<strong class="cashFocus">'+rub(cash)+'</strong>'+moneyGrid(m)+sub('Резерв · '+rub(m.reserve)+' из '+rub(db.settings.reserve))+bar(m.reserve,db.settings.reserve)+sub('Буфер · '+rub(m.buffer)+' из '+rub(db.settings.buffer))+bar(m.buffer,db.settings.buffer)+
  [...new Set(monthEvents.filter(e=>e.type==='expense').map(e=>e.category))].map(cat=>'<div class="line compactLine">'+E(cat)+'<b>'+rub(sum(monthEvents.filter(e=>e.category===cat&&e.type==='expense'),e=>e.amount))+'</b></div>').join('')
 }
 if(area==='learn'){
  const profile=containers().find(x=>x.language&&x.aspects.includes(area)&&/испан/i.test(x.title))
  const count=new Set(week.filter(e=>e.type==='spanish').map(e=>e.date)).size
  more=head('Испанский язык')+metrics(stat('Новых слов сегодня',fmt(sum(todayEvents.filter(e=>e.type==='spanish'),e=>e.fresh)))+stat('За неделю',fmt(sum(week.filter(e=>e.type==='spanish'),e=>e.fresh))))+(profile?fold('Словарная база',vocabulary(profile)):'')+(spanishOffer(db,today())?btn('planSpanish',I('calendar')+'Испанский на сегодня','','secondary fill'):'')+sub('Испанский за неделю')+hint(count+' из '+db.settings.languageGoal+' дней')+bar(count,db.settings.languageGoal,a.color)
 }
 if(area==='art'){
  const recent=tally(week)
  more=head('Творческая неделя')+hint('Дней с любым творчеством · '+counts+' из '+db.settings.artGoal)+bar(counts,db.settings.artGoal,a.color)+metrics(stat('Слов во всех текстах',fmt(recent.words))+stat('Завершено проектов',recent.projects))
 }
 if(area==='media')more=head('Все площадки')+metrics(stat('Постов',fmt(all.posts))+stat('Просмотры',fmt(sum(events,e=>e.views)))+stat('Аудитория',fmt(events.find(e=>e.followers!=null)?.followers)))
 if(area==='home')more=(systemProject(db)?.releaseArchive?cardLink('projectHistory',glyph('home'),'История AEON','Открыть этапы развития',systemProject(db).id):'')+head('Последний раз')+([...new Set(events.map(e=>e.title))].slice(0,6).map(k=>{
  const e=events.find(e=>e.title===k),days=span(e.date,today())
  return cardLink('event',glyph(area),E(k),days===0?'Сегодня':days===1?'Вчера':days>1?days+' '+plural(days,'день','дня','дней')+' назад':dateLabel(e.date),e.id)
 }).join('')||hint('По мере выполнения здесь появятся даты домашних дел.'))
 if(area==='work')more=head('Рабочий план')+metrics(stat('Выполнено',db.tasks.filter(t=>t.a===area&&model.complete.has(t.id)).length)+stat('Осталось',db.tasks.filter(t=>t.a===area&&!t.state&&!model.complete.has(t.id)).length))
 const skills=[...model.skills.values()].filter(s=>s.a===area)
 return '<div class="aspectInside '+(area==='sport'?'trackPage':'scenePage')+'" data-scene="'+area+'" style="--tone:'+a.color+'">'+backTo('areas')+(area==='rest'?haven.page():area==='sport'?sportHero(events):panorama(a,week,todayEvents,monthEvents))+
 '<div class="areaActions">'+btn('task',I('plus')+'Задача','','quiet')+btn('areaTools',I('more')+'Проекты и ещё','','link')+'</div>'+
 '<div class="columns"><div class="stack">'+(area==='home'?kitchen.preview():'')+(['art','media'].includes(area)?volumePanel(area):'')+(area==='rest'?'':area==='sport'?sportPanel(events):panel(more,'focusArea'))+'</div><div class="stack">'+treePanel(area)+
 (events.length?panel(fold('Последние записи',events.slice(0,12).map(eventLine).join('')+btn('nav','Вся хроника','log','link'),true),'compact'):'')+
 panel(fold('Статистика и мастерство',totals+(area==='learn'?metrics(stat('Обучение',mins(all.study))+stat('Задания',sum(events,e=>e.drills??e.count))):'')+skills.map(skillLine).join('')),'compact')+
 '</div></div></div>'
}
const skillLine=s=>'<div class="line compactLine"><span>'+E(s.name)+'</span><b>'+s.points+' <small>из '+s.peak+'</small></b></div>'
let currentSeal
actions.signature=(month='')=>{
 const live=signature(model,awards(),today())
 const dialog=explore(live,date=>actions.dayInfo(date),db.signatures||{},month)
 if(page==='profile')history.replaceState(null,'','./?page=profile&signature=1')
 dialog.addEventListener('close',()=>{if(page==='profile')history.replaceState(null,'','./?page=profile')},{once:true})
}
function profilePage(){
 currentSeal=signature(model,awards(),today())
 const needed=Math.max(0,step(model.level)+model.earned-model.xp)
 const condition=(pass,label)=>'<div class="requirement '+(pass?'met':'')+'"><b aria-label="'+(pass?'Выполнено':'В процессе')+'">'+(pass?I('check'):'')+'</b><span>'+label+'</span></div>'
 return pageHead('Развитие')+'<div class="columns"><div class="stack">'+sealCard(currentSeal)+panel(profileLine()+(model.level>1?levelReplay(model.level):'')+head('Условия следующего уровня')+
 condition(!needed,needed?'Осталось '+fmt(needed)+' XP':'Опыт набран')+
 condition(model.growth.size>=2,'Рост навыков · '+model.growth.size+' (минимум 2)')+condition(!model.blocked.length,model.blocked.length?'Требуют внимания · '+model.blocked.map(a=>A[a].name).join(', '):'Нет критического отставания Аспектов.')+condition(!model.critical,model.critical?'Нужно погасить критический игровой долг.':'Критической задолженности нет.')+
 '<details><summary>Правила начисления</summary>'+hint('Один результат приносит опыт один раз. Шкала от небольшого до крупного результата · 10, 30, 70 и 160 XP. За завершение крупного проекта можно получить ещё 500 XP. В Творчестве разные работы с одним навыком получают полную базу. За одинаковое название в одном проекте за день учитывается максимальная награда. Небольшие работы вместе дают до 30 XP в день, у счётчиков свой лимит. В остальных Аспектах повторы навыка дают 100%, 55%, 25%, 10%, затем 0%. Зарядка, развлечения и денежные операции опыта не дают.')+hint('Мастерство растёт с практикой. После двух недель без практики оно может постепенно снижаться. Уровень сохраняется. Коэффициенты версии '+rules.version+' проходят калибровку.')+'</details>')+
 panel(head('Мастерство')+([...model.skills.values()].map(skillLine).join('')||hint('Первая тренировка или учебная практика откроет навык.')))+'</div><div class="stack">'+panel(head('Серии')+[...db.habits,{id:'morning',title:'Утренняя зарядка'}].map(h=>{const x=streak(db,h.id);return hint(E(planLabel(h))+' · '+x.current+' / лучшая '+x.best)}).join('')+btn('habits','Расписание'))+panel(head('Достижения',btn('nav','Витрина','vault','link'))+badgeList())+'</div></div>'
}
function awards(){
 
 const all=[...model.achievements,...milestones(db,today()).filter(x=>x.date).map(x=>({date:x.date,name:x.name,label:x.info,aspect:'rest',design:'personal'})),...db.events.filter(e=>e.storyEnd).map(e=>({name:e.title,date:e.storyEnd,label:'Проект завершён',design:'project',aspect:e.aspects[0]}))]
 const firstEpoch=db.reports.find(r=>r.period==='year'&&r.opened&&r.summary.score>=60)
 if(firstEpoch)all.push({name:'Первая Эпоха',label:'Реликвия · SELECT',date:firstEpoch.date,design:'epoch'})
 for(const d of db.days){
  const ev=d.skyMemory
  if(ev&&closed(d))all.push({name:families[ev.family],label:ev.name,date:d.date,design:'personal'})
 }
 return all
}
function badgeList(collection=false){
 const list=awards().map((a,i)=>{
  const art=medal(a)
  return collection?act('inspectMedal',art+'<span>'+E(a.name)+'</span><small>'+dateLabel(a.date)+'</small>','',String(i)):
   cardLink('inspectMedal',art,E(a.name),dateLabel(a.date)+' · '+E(a.label),String(i))
 }).join('')
 return list?(collection?'<div class="medalCase">'+list+'</div>':list):hint('Здесь появятся рекорды и завершённые проекты.')
}
actions.inspectMedal=value=>{
 const sample=String(value).startsWith('sample-')
 const a=sample?collection.find(x=>x.design===value.slice(7)):awards()[Number(value)]
 if(!a)return
 const note=sample?'Образец · ещё не получено':(a.aspect?A[a.aspect].name+' · ':'')+dateLabel(a.date)
 modal(a.name,`<div class="medalView" style="--stone:${tint(a)}">
  <canvas tabindex="0" id="artifact" role="img" aria-label="Трёхмерная награда. Вращать пальцем или клавишами со стрелками."></canvas>
  <div class="artifactTools"><button type="button" data-turn="Home">Лицевая</button><button type="button" data-turn="End">Оборот</button></div>
  <div class="dragTip">Провести по награде, чтобы повернуть</div>
  <small>${E(note)}</small><p>${E(a.label)}</p>${(a.stages||[]).map(s=>'<small>'+s.n+' · '+dateLabel(s.date)+'</small>').join('')}</div>`+(sample?'':btn('replayAward','Повторить вручение',value,'primary fill')+btn('dayInfo','Открыть день',a.date,'secondary fill')))
 inspect($('artifact'),a)
}
const logKeys={
 rank:{title:'Ранги',labels:ranks,value:r=>rankIndex(r.score),colors:rankPalette},
 mood:{title:'Атмосфера',labels:moods,value:r=>r.day?.mood??-1,colors:hues.map(h=>'hsl('+h+' 65% 78%)')},
 tension:{title:'Напряжение',labels:tension,value:r=>r.day?.tension||-1,colors:['','#9cdee2','#90bcec','#b3acff','#cc9ff1','#ef9fca']}
}
const logRanges={'7':'7 дней','30':'30 дней','90':'90 дней',all:'Всё время'}
let logRange='30',logMode='rank',logFilter=-1,logLimit=20
function logChange(mode,range,filter=-1){
 logMode=mode;logRange=range;logFilter=filter;logLimit=20;draw()
}
actions.logPeriod=k=>{pairPick='';pairExpanded=false;logChange(logMode,k)}
actions.logMode=k=>logChange(k,logRange)
actions.logPick=k=>logChange(logMode,logRange,logFilter===+k?-1:+k)
actions.logMore=()=>{logLimit+=30;draw()}
function logStats(rows,key){
 const spec=logKeys[key],counts=spec.labels.map(()=>0)
 let total=0
 for(const r of rows){
  if(!closed(r.day))continue
  const i=spec.value(r)
  if(i>=0){counts[i]++;total++}
 }
 const parts=counts.map((n,i)=>({n,i,color:spec.colors[i],label:spec.labels[i]})).filter(x=>x.n).sort((a,b)=>b.n-a.n||a.i-b.i)
 const leaders=parts.filter(x=>x.n===parts[0].n)
 return {parts,total,leaders}
}
function logDial({parts,total}){
 let offset=0
 const arcs=parts.map(x=>{
  const size=100*x.n/total,gap=parts.length===1?0:Math.min(size*.18,1.05)
  const arc='<circle r="71" pathLength="100" stroke="'+x.color+'" stroke-width="8" stroke-dasharray="'+(size-gap)+' 100" stroke-dashoffset="'+(-offset-gap/2)+'" opacity="'+(logFilter<0||x.i===logFilter?1:.24)+'"/>'
  offset+=size
  return arc
 }).join('')
 const ticks=Array.from({length:72},(_,i)=>'<path d="M0 -84v'+(i%6?3:7)+'" transform="rotate('+i*5+')"/>').join('')
 return '<div class="logDial" aria-hidden="true"><svg viewBox="-90 -90 180 180" fill="none" stroke="#d3ddff">'+
 '<g opacity=".47">'+ticks+'</g><circle r="61" stroke-opacity=".23"/><circle r="57" stroke-dasharray="1 5" opacity=".34"/><circle r="71" stroke-width="8" opacity=".08"/><g transform="rotate(-90)">'+arcs+'</g>'+
 '<path d="M0-51L2-44 9-42 2-40 0-33-2-40-9-42-2-44Z" fill="#e1e8ff" stroke="none"/></svg><strong>'+total+'</strong><small>'+plural(total,'день','дня','дней')+'</small></div>'
}
function logSummary(key,stats){
 const {leaders,total}=stats,lead=leaders[0],spec=logKeys[key]
 const symbol=!lead?I('next'):leaders.length>1?I('orbit'):key==='rank'?I('star'):key==='mood'?moodArt(lead.i):wave(lead.i)
 const text=leaders.length>2?'Поровну · '+leaders.length:leaders.map(x=>x.label).join(' / ')
 return '<button type="button" class="logStat" data-do="logMode" data-id="'+key+'" aria-pressed="'+(key===logMode)+'" style="--shine:'+(lead?.color||'#a7afc9')+'"><small>'+spec.title+'</small>'+symbol+'<b>'+(text||'Нет данных')+'</b><small>'+(lead?(leaders.length>1?'по ':'')+lead.n+' из '+total:'Без отметок')+'</small></button>'
}
function logDay(r){
 const d=r.day,score=r.score,shade=rankPalette[rankIndex(score)]||'#929ec1'
 const label=score!=null?rank(score)+' · '+score:d?.status==='open'?'Открыт':closed(d)?'Без оценки':'Записи'
 const count=r.notes.length+unified(r.events).length
 const marks=(d?.mood==null?'':'<span style="--ink:'+logKeys.mood.colors[d.mood]+'">'+moodArt(d.mood)+moods[d.mood]+'</span>')+
 (d?.tension?'<span style="--ink:'+logKeys.tension.colors[d.tension]+'">'+wave(d.tension)+tension[d.tension]+'</span>':'')
 return '<article class="logDay" style="--shine:'+shade+'">'+
 act('dayInfo','<span>'+todayLabel(r.date)+'<small>'+cap(weekday(r.date))+'</small></span><b>'+label+'</b>'+I('next'),'logDate',r.date)+
 (marks?'<div class="logMarks">'+marks+'</div>':'')+
 (d?.note?'<p class="logMemo">'+E(d.note)+'</p>':'')+
 (count?fold(count+' '+plural(count,'запись','записи','записей')+(r.xp?'　+'+fmt(r.xp)+' XP':''),r.notes.map(noteLine).join('')+unified(r.events).map(eventLine).join('')):'')+'</article>'
}
const pairNames={rank_mood:'Ранг и атмосфера',rank_tension:'Ранг и напряжение',mood_tension:'Атмосфера и напряжение'}
let pairMode='',pairPick='',pairExpanded=false
actions.compare=k=>{
 pairMode=k;pairPick='';pairExpanded=false;logFilter=-1;logLimit=20;draw()
}
actions.choosePair=k=>{pairPick=k===pairPick?'':k;logLimit=20;draw()}
actions.expandPairs=()=>{pairExpanded=!pairExpanded;draw()}
function compareDays(rows){
 if(!pairMode)return {html:btn('compare',I('orbit')+'Сопоставить показатели','rank_mood','secondary fill matchOpen')}
 const [left,right]=pairMode.split('_').map(k=>logKeys[k])
 const pairs=new Map()
 let total=0
 for(const r of rows){
  if(!closed(r.day))continue
  const a=left.value(r),b=right.value(r)
  if(a<0||b<0)continue
  const id=a+'_'+b
  if(!pairs.has(id))pairs.set(id,{id,a,b,days:[]})
  pairs.get(id).days.push(r)
  total++
 }
 if(!pairs.has(pairPick))pairPick=''
 const sorted=[...pairs.values()].sort((a,b)=>b.days.length-a.days.length)
 const choices=Object.entries(pairNames).map(([k,name])=>'<option value="'+k+'" '+(k===pairMode?'selected':'')+'>'+name+'</option>').join('')
 const body=sorted.slice(0,pairExpanded?undefined:4).map(({a,b,id,days})=>{
  const col=left.colors[a],halo=right.colors[b]
  return '<button class="pairLine" data-do="choosePair" data-id="'+id+'" aria-pressed="'+(pairPick===id)+'" style="--star:'+col+';--halo:'+halo+';--portion:'+100*days.length/total+'%">'+
  '<i aria-hidden="true">'+I('star')+'</i><span>'+left.labels[a]+' · '+right.labels[b]+'</span><b>'+days.length+'</b></button>'
 }).join('')
 const selected=pairs.get(pairPick)
 return {html:'<div class="compareHead"><select aria-label="Сопоставить показатели" id="compareMode">'+choices+'</select>'+ico('compare','close','Закрыть сравнение','')+'</div>'+
 (total?'<small>Обе отметки есть за '+total+' '+plural(total,'день','дня','дней')+'</small>'+body+
 (sorted.length>4?btn('expandPairs',pairExpanded?'Свернуть':'Все сочетания · '+sorted.length,'','link'):'')+
 (selected?'<div class="pairDates">'+selected.days.slice(0,logLimit).map(r=>act('dayInfo',r.date.slice(8)+'.'+r.date.slice(5,7),'',r.date,dateLabel(r.date))).join('')+'</div>':''):
 hint('За этот период нет завершённых дней с обеими отметками.'))+btn('compare','К общему обзору','','link fill'),
 list:selected?.days||rows.filter(r=>closed(r.day)&&left.value(r)>=0&&right.value(r)>=0),
 reset:selected?btn('choosePair',left.labels[selected.a]+' · '+right.labels[selected.b]+I('close'),pairPick,'quiet logReset'):''}
}
document.addEventListener('change',e=>{if(e.target.id==='compareMode')actions.compare(e.target.value)})
function chronicle(){
 const now=today(),start=logRange==='all'?'':shift(now,1-Number(logRange))
 const rows=model.rows.filter(r=>(r.events.length||r.notes.length||r.day)&&r.date>=start&&r.date<=now).reverse()
 const spec=logKeys[logMode],stats=logStats(rows,logMode)
 if(!stats.parts.some(x=>x.i===logFilter))logFilter=-1
 const compare=compareDays(rows)
 const list=compare.list||(logFilter<0?rows:rows.filter(r=>closed(r.day)&&spec.value(r)===logFilter))
 const ranges=Object.entries(logRanges).map(([v,label])=>'<button type="button" data-do="logPeriod" data-id="'+v+'" aria-pressed="'+(v===logRange)+'">'+label+'</button>').join('')
 const legend=stats.parts.map(x=>'<button type="button" data-do="logPick" data-id="'+x.i+'" aria-pressed="'+(x.i===logFilter)+'" style="--shine:'+x.color+'"><i></i><span>'+x.label+'</span><b>'+x.n+'</b></button>')
 const more=legend.length>5?fold('Ещё · '+(legend.length-4),legend.slice(4).join(''),stats.parts.slice(4).some(x=>x.i===logFilter)):''
 const entries=more?legend.slice(0,4).join('')+more:legend.join('')
 const summary=Object.keys(logKeys).map(k=>logSummary(k,k===logMode?stats:logStats(rows,k))).join('')
 const overview='<section class="logSky"><div class="monthModes" role="group" aria-label="Период">'+ranges+'</div>'+
 (pairMode?compare.html:'<div class="logRange">'+spec.title+'<small>'+(start||rows.length?dateLabel(start||rows.at(-1).date)+' — '+dateLabel(now):'Всё время')+'</small></div>'+
 '<div class="logChart" role="group" aria-label="'+spec.title+'"><span class="srRoute">'+stats.total+' '+plural(stats.total,'день','дня','дней')+'</span>'+logDial(stats)+
 '<div class="logLegend">'+(entries||hint(logMode==='rank'?'Здесь появятся ранги после завершения дней с оценкой.':'Отметки можно добавить при завершении дня.'))+'</div></div>'+
 '<div class="logFrequent">Чаще всего</div><div class="logTabs">'+summary+'</div>'+compare.html)+'</section>'
 let logMonthKey=''
 const feed=list.slice(0,logLimit).map(r=>{
  const heading=logMonthKey===r.date.slice(0,7)?'':'<h2 class="logMonth">'+monthName(r.date)+'</h2>'
  logMonthKey=r.date.slice(0,7);return heading+logDay(r)
 }).join('')
 const intervals=db.intervals.length?panel(fold('Интервалы · '+db.intervals.length,db.intervals.map(i=>cardLink('interval',I('calendar'),E(i.title),dateLabel(i.date)+(i.end!==i.date?' — '+dateLabel(i.end):''),i.id)+hint(E(i.note))).join('')),'compact'):''
 return pageHead('Хроника',btn('note',I('plus')+'Событие','','primary'))+'<div class="logLayout"><div class="stack">'+overview+intervals+'</div><div class="logTrail">'+
 (pairMode?compare.reset:logFilter<0?'':btn('logPick',spec.labels[logFilter]+' · '+list.length+I('close'),String(logFilter),'quiet logReset'))+
 (feed||(pairMode?'':panel(hint('За этот период записей пока нет.')+(logRange==='all'?'':btn('logPeriod','Показать всё время','all','link')))))+
 (list.length>logLimit?btn('logMore','Показать ещё','','secondary fill'):'')+'</div></div>'
}
const periodNames={week:'Неделя',month:'Месяц',quarter:'Квартал',year:'Эпоха'}
let calendarMode='activity'
const calendarModes={activity:'Записи',mood:'Атмосфера',tension:'Напряжение'}
actions.calendarMode=mode=>{
 if(!Object.hasOwn(calendarModes,mode))return
 calendarMode=mode
 draw()
}
function monthPanel(first,length){
 const type=calendarMode,activity=type==='activity',mood=type==='mood',counts=new Map()
 const options=Object.entries(calendarModes).map(([k,label])=>'<button type="button" data-do="calendarMode" data-id="'+k+'" aria-pressed="'+(k===type)+'">'+label+'</button>').join('')
 const grid=Array.from({length},(_,i)=>{
  const d=shift(first,i),r=model.byDate.get(d),has=!!(r?.events.length||r?.notes.length||r?.day),n=r?.events.length||0
  const mark=r?.day?.[type],known=!activity&&mark!=null&&(mood||mark>0)
  if(known)counts.set(mark,(counts.get(mark)||0)+1)
  const symbol=known?(mood?moodArt(mark):wave(mark)):''
  const desc=activity?'':known?', '+(mood?moods:tension)[mark]:', без отметки'
  const style=(!i?'grid-column-start:'+(dow(d)+1)+';':'')+'--heat:'+(activity&&has?Math.min(85,21+n*12):0)+'%;--hue:'+(mood&&known?hues[mark]:240)
  return '<button data-do="'+(has?'dayInfo':'date')+'" data-id="'+d+'" class="cell '+(d===today()?'current':'')+'" style="'+style+'" '+(d>today()?'disabled':'')+' aria-label="'+dateLabel(d)+desc+'">'+(i+1)+symbol+'</button>'
 }).join('')
 const legend=activity?'<div class="heatKey">Меньше '+[0,21,45,69,85].map(v=>'<i style="--heat:'+v+'%"></i>').join('')+' Больше</div>'+hint('Яркость отражает число записей. Нажатие на дату открывает день.'):
 counts.size?'<div class="monthKey">'+[...counts].sort(([a],[b])=>a-b).map(([k,n])=>'<span style="--hue:'+(mood?hues[k]:240)+'">'+(mood?moodArt(k):wave(k))+(mood?moods:tension)[k]+' · '+n+'</span>').join('')+'</div>':hint('В этом месяце пока нет отметок.')
 return '<div class="monthModes" role="group" aria-label="Вид календаря">'+options+'</div><div class="calendar '+(activity?'':'journalGrid')+'">'+['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(d=>'<small>'+d+'</small>').join('')+grid+'</div>'+legend
}
function retrospect(){
 const [first,last]=bounds(month,'month'),length=span(first,last)+1
 const rows=db.reports.filter(r=>r.period===period).sort((a,b)=>b.date.localeCompare(a.date))
 return pageHead('Ретроспектива',btn('nav',I('book')+'Хроника','log'))+'<div class="columns"><div class="stack">'+
 panel(head(monthName(month),'<div class="inline">'+ico('prev','back','Предыдущий месяц')+(month<today().slice(0,7)+'-01'?ico('next','next','Следующий месяц'):'')+'</div>')+monthPanel(first,length))+
 panel(head('Интервалы',btn('interval',I('plus')+'Добавить','','quiet'))+(db.intervals.map(i=>cardLink('interval',I('calendar'),E(i.title),dateLabel(i.date)+' — '+dateLabel(i.end),i.id)).join('')||hint('Для командировки, отпуска или перерыва в записях.')))+'</div><div class="stack">'+
 panel(head('Итоги')+'<div class="switches">'+Object.entries(periodNames).map(([k,v])=>btn('period',v,k,period===k?'chip on':'chip')).join('')+'</div>'+
 btn('previewFilm',I('star')+'Предпросмотр · '+periodNames[period],period,'secondary fill')+
 (rows.map(premiereRow).join('')||hint('Итоги появятся после завершения периода. Первый день следующего периода · '+dateLabel(shift(bounds(today(),period)[1],1))+'.')))+
 panel(fold('Показатели за месяц',summaryBody(statistics(db,model.rows,'month',month),false)),'compact')+'</div></div>'
}
function summaryBody(s,full){
 return (full?'<div class="review"><b>'+rank(s.score)+'</b>'+funds(s.reward.q,s.reward.s)+'</div>'+hint('Дней с записями · '+s.observed+' из '+s.days+'<br>Дней с оценкой · '+s.graded+(s.closed<s.days?' · неполный период':'')):'')+
 metrics(stat('Опыт',fmt(s.xp)+' XP')+stat('Энергия',s.hp==null?'—':s.hp+' HP')+stat('Сон',s.sleep==null?'—':mins(s.sleep)))+
 metrics(stat('Бег',fmt(s.distance)+' км')+(s.fresh?stat('Новых слов',fmt(s.fresh)):'')+(s.study?stat('Учёба',mins(s.study)):'')+stat('Написано слов',fmt(s.words))+(s.posts!=null?stat('Постов',fmt(s.posts)):''))+
 (full?hint('Выполнено задач · '+s.done+' из '+s.tasks+'<br>Тренировок · '+s.training+'　Рекордов · '+s.records+'<br>Завершено проектов · '+s.projects):'')+
 (s.money.expense||s.money.income||s.money.net?moneyGrid(s.money):'')+
 s.counts.map((n,i)=>n?'<div class="line compactLine">'+glyph(aspects[i].id)+'<span class="grow">'+aspects[i].name+'</span><b>'+n+'</b>'+(full&&s.scores[aspects[i].id]!=null?pill(rank(s.scores[aspects[i].id])):'')+'</div>':'').join('')
}
actions.prev=()=>{month=shift(month,-1).slice(0,7)+'-01';draw()}
actions.next=()=>{month=shift(bounds(month,'month')[1],1);draw()}
actions.period=p=>{period=p;draw()}
function screenPeriod(p,date,preview){
 const summary=statistics(db,model.rows,p,date)
 playPeriod({p,summary,preview,rows:model.rows,events:db.events,awards:awards(),today:today()})
}
actions.previewFilm=p=>screenPeriod(p,today(),true)
actions.repeatFilm=k=>{
 const r=db.reports.find(x=>x.id===k)
 if(r)screenPeriod(r.period,r.date,false)
}
actions.report=(k,original=false)=>{
 const report=db.reports.find(r=>r.id===k)
 if(!report.opened)save(v=>Object.assign(v.reports.find(r=>r.id===k),{opened:true,openedOn:today()}))
 const p=report.period,s=original?report.summary:statistics(db,model.rows,p,report.date)
 const prev=statistics(db,model.rows,p,shift(report.date,-1))
 modal(reportLabel(report),
 (p==='year'?'<div class="epoch">'+cosmos(null)+'<b>ЭПОХА</b></div>':'')+
 (p==='month'&&db.signatures?.[report.date.slice(0,7)]?btn('signature',I('star')+'Сигнатура месяца',report.date.slice(0,7),'secondary fill'):'')+
 btn('restFilm',I('star')+'Мои фотографии',report.date+'|'+report.end,'quiet fill')+
 btn('repeatFilm',I('star')+'Смотреть презентацию',k,'secondary fill')+
 sub(dateLabel(report.date)+' — '+dateLabel(report.end))+(s.trackedStart&&s.trackedStart>report.date?hint('Учёт с '+dateLabel(s.trackedStart)+' · '+s.days+' дн.'):'')+summaryBody({...s,reward:report.summary.reward},true)+hint('Зафиксированная награда начислена один раз при закрытии периода.')+
 (prev.observed?hint('Предыдущий период · '+fmt(prev.xp)+' XP за '+prev.observed+' дн.'): '')+
 (s.moments.length?head('Запомнилось')+s.moments.map(m=>cardLink('dayInfo',I('star'),E(m.title),dateLabel(m.date),m.date)).join(''):'')+
 btn(original?'report':'original',original?'Показать пересчёт':'Итоги на момент закрытия',k,'secondary fill'))

}
actions.openEpoch=k=>actions.report(k,true)
actions.original=k=>actions.report(k,true)
function storePage(){
 const goods=Object.entries(trade).filter(([k])=>k!=='play')
 const block=(unit)=>goods.filter(([k,g])=>g.unit===unit).map(([k,g])=>{
  const owned=g.color&&db.orders.some(o=>o.item===k)
  return cardLink(owned?'theme':'buy',g.color?'<span class="swatch themeStone" style="--tone:'+g.color+'"></span>':I(unit==='s'?'orb':k==='shield'?'shield':'clock'),g.name,g.desc,k,owned?'Выбрать':'<span class="fund '+unit+'">'+I(unit==='q'?'q':'orb')+g.price+'</span>')
 }).join('')
 return pageHead('Атриум',btn('nav',I('cup')+'Сокровищница','vault'))+
 '<div class="columns"><div class="stack">'+panel(head('Возможности',funds(model.q,model.s))+block('q'))+panel(fold('Лицензии',hint('Разрешения на необязательные покупки. Бюджет проверяется отдельно.')+block('s')))+'</div><div class="stack">'+
 panel(head('Кошелёк')+'<div class="balances">'+funds(model.q,model.s)+'</div>'+hint('Кванты оплачивают предметы. Сферы открывают лицензии.')+
 (model.q<0||model.s<0?hint('Отрицательный баланс — игровой долг. Поступления этой валюты сначала погашают долг.'):'')+btn('ledger','История операций','q','secondary fill'))+panel(head('Развлечения')+hint('Отдых не требует ежедневных отметок.')+btn('area','Время отдыха','rest'))+'</div></div>'
}
function eventAtlas(){
 const days=db.days.filter(d=>d.skyMemory).slice().reverse()
 const years=db.reports.filter(r=>r.period==='year'&&r.opened)
 if(!days.length&&!years.length)return ''
 return panel(head('Памятные звёзды')+days.map(d=>cardLink('sampleStar',I('star'),E(d.skyMemory.name),families[d.skyMemory.family]+' · '+dateLabel(d.date),String(d.skyMemory.family))).join('')+
 years.map(r=>cardLink('sampleStar',I('star'),'Эпоха · '+r.date.slice(0,4),'Сверхновая · памятная звезда','20')).join(''))
}
function vaultPage(){
 const unused=db.orders.filter(o=>!o.used&&!db.events.some(e=>e.license===o.id)&&o.item!=='play')
 const won=awards(),kinds=new Set(won.map(a=>a.design))
 const waiting=collection.filter(a=>!kinds.has(a.design))
 const samples=waiting.length?panel(head('Ещё не получено')+hint('В карточке образца доступны крупный план и условия получения.')+'<div class="medalCase samples">'+waiting.map(a=>act('inspectMedal',medal(a)+'<span>'+a.name+'</span><small>Образец</small>','','sample-'+a.design)).join('')+'</div>'):''
 return backTo('shop')+pageHead('Сокровищница')+'<div class="columns"><div class="stack">'+
 eventAtlas()+panel(head('Награды',pill(kinds.size+' из '+collection.length+' видов'))+badgeList(true))+
 panel(head('Инвентарь')+(unused.map(o=>cardLink(trade[o.item].color?'theme':o.unit==='s'?'redeem':'habits',I(o.unit==='s'?'orb':'star'),trade[o.item].name,trade[o.item].rare||dateLabel(o.date),trade[o.item].color?o.item:o.id)).join('')||hint('Здесь сохраняются лицензии, темы и защита серий.'))+btn('theme','Вернуть исходную тему','iris','link'))+'</div><div class="stack">'+samples+'</div></div>'
}
actions.buy=k=>{
 const g=trade[k],enough=model[g.unit]>=g.price,credit=g.unit==='s'&&model.s>=0&&model.s-g.price>=-rules.debt.s
 modal(g.name,hint(g.desc)+hint('Стоимость · '+g.price+(g.unit==='s'?' сфер':' квантов'))+
 (!enough?credit?check('credit','Подтвердить игровой долг в размере '+(g.price-model.s)+' сфер'):hint('Пока не хватает валюты.'):''),
 enough||credit?f=>{
 if(!enough&&!f.credit)throw Error('Требуется подтверждение игрового кредита.')
 if(g.color&&db.orders.some(o=>o.item===k))throw Error('Эта тема уже доступна.')
 save(v=>{v.orders.push({id:id(),item:k,date:today(),cost:g.price,unit:g.unit});if(g.color)v.settings.theme=k},'Приобретено')
 }:null,'Приобрести')
}
actions.theme=k=>save(v=>v.settings.theme=k,'Тема изменена')
actions.redeem=k=>{eventEditor(null,'money');$('form').elements.license.value=k}
actions.ledger=(k='q')=>modal('История операций','<div class="switches">'+['q','s'].map(u=>btn('ledger',u==='q'?'Кванты':'Сферы',u,k===u?'chip on':'chip')).join('')+'</div>'+
 (model.ledger.slice().reverse().filter(o=>o[k]).map(o=>'<div class="line compactLine"><span>'+E(o.label)+'<small>'+dateLabel(o.date)+'</small></span><b>'+(o[k]>0?'+':'')+o[k]+'</b></div>').join('')||hint('Операций пока нет.')))


const buildLabel=()=>window.aeonUpdate?.build||'локально'
function updateStatus(){
 const api=window.aeonUpdate
 const bar=$('release')
 if(!bar)return
 if($('releaseBuild'))$('releaseBuild').innerHTML=pill('Сборка · '+buildLabel())
 bar.innerHTML=api?.ready?btn('applyRelease','Обновить AEON','','primary fill'):page==='settings'?btn('checkRelease','Проверить обновления','','secondary fill'):''
 if($('releaseText'))$('releaseText').textContent=api?.status||'Предпросмотр'
}
window.addEventListener('aeon-update',updateStatus)
actions.checkRelease=()=>window.aeonUpdate?.check()
actions.applyRelease=()=>window.aeonUpdate?.apply()
actions.dailyGoals=()=>{
 const [post,write]=dailyPair(db),date=today()
 modal('Ежедневные цели',hint('Каждый день, включая выходные, с '+dateLabel(closed(getDay(db,date))?shift(date,1):date))+
  metrics(stat('1 публикация',E(post.title))+stat('300 слов',E(write.title)))+
  hint('Цель можно перевыполнить. В итогах останется весь объём. Изменятся только эти два повтора и их задачи на сегодня, если день открыт. Записанные результаты сохранятся.'),
  ()=>save(v=>setDailyPair(v,date),'Ежедневные цели сохранены'),'Применить')
}
actions.weekPlan=()=>{
 const date=today(),begun=!!getDay(db,date),first=!db.settings.weekConfigured&&!db.habits.some(h=>!h.end&&h.template)
 const projects=[...model.projects].filter(([,p])=>p.aspects.includes('art')).map(([id,p])=>[id,p.title])
 const days=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'],cycle=cycleHabit(db)
 const level=(type,tier)=>inp(type+'Tier',tier,'hidden')
 const block=([type,a,name,week,tier])=>{
  const h=templateHabit(db,type)
  const enabled=!!h||first&&!db.habits.some(x=>!x.end&&x.a===a)
  return '<section class="rhythm" style="--tone:'+A[a].color+'">'+check(type,name,enabled)+
   '<fieldset><div class="week">'+days.map((label,i)=>check(type+i,label,(h?.week||week).includes(i))).join('')+'</div>'+
   level(type,h?.tier??tier)+
   (type==='spanish'?check('syncSpanish','Недельная цель по числу выбранных дней',false):'')+
   (type==='write'?field('Название задачи','writing',h?.title||'','text','placeholder="Название произведения" maxlength="90"')+
    num('Цель на день, слов','wordGoal',h?.wordGoal||300,999999,1,true)+
    (projects.length?select('Связать с проектом','writingProject',[['','Без связи'],...projects],h?.parent):hint('Если создать проект в Творчестве, здесь можно будет связать с ним задачу.')):'')+
   '</fieldset></section>'
 }
 const canStart=!cycle||cycle.date>date
 modal('План недели',field('Новые задачи с','start',begun?shift(date,1):date,'date','required min="'+(closed(getDay(db,date))?shift(date,1):date)+'"')+
  (begun&&!closed(getDay(db,date))?hint('Если старт завтра, новые задачи появятся при открытии завтрашнего дня. Отдельно добавить испанский на сегодня можно в «Познании».'):'')+
  '<section class="rhythm weekBase">'+btn('basePreset',I('repeat')+'Ежедневная основа','','secondary fill')+
  hint('Зарядка, испанский 7 дней в неделю, пост в Threads, 300 слов и чередование тренировок. Кнопка заполнит форму. Сохранить её внизу.')+
  '<small id="baseStatus" role="status"></small></section>'+
  inp('weeklyOptions','1','hidden')+sub('Атлетика')+
  select('Режим тренировок','trainingMode',[['fixed','По дням недели'],['cycle','Плавающий цикл']],cycle||first&&!db.habits.some(h=>h.a==='sport'&&!h.end)?'cycle':'fixed')+
  '<fieldset id="floatingPlan" class="rhythm">'+
  (canStart?select('Первая тренировка','cycleFirst',[['strength','Силовая тренировка'],['run','Бег']],cycle?.type||'strength'):
   hint('Далее · '+workoutName(nextWorkout(db,cycle,begun?shift(date,1):date))))+
  level('cycle',cycle?.tier??0)+hint('Бег и силовая чередуются после выполнения. В плане дня можно поменять тренировку или выбрать отдых. После шести тренировочных дней подряд автоматически запланируется отдых.')+'</fieldset>'+
  '<fieldset id="fixedPlan">'+templates.filter(t=>t[1]==='sport').map(block).join('')+'</fieldset>'+
  '<section class="rhythm" style="--tone:'+A.sport.color+'">'+check('weeklyMorning','Утренняя зарядка',db.settings.morning!==false)+
  '<fieldset id="chargeLevel">'+level('morning',db.settings.morningTier??0)+hint('Отдельно от тренировок, в том числе в дни отдыха.')+'</fieldset></section>'+
  sub('Другие занятия')+templates.filter(t=>t[1]!=='sport').map(block).join('')+
  '<p class="hint" id="weekSummary" role="status"></p>'+
  hint('Уже добавленные задачи сохранятся. Снятая галочка остановит повторения.')+
  (dailyPair(db)?'<details><summary>Обновить и сегодняшний план</summary>'+btn('dailyGoals','Ежедневно · Threads и 300 слов','','secondary fill')+hint('Отдельное действие для двух задач. Сначала сохранить остальные изменения расписания.')+'</details>':''),
  f=>save(v=>applyWeek(v,f,date),'Расписание сохранено'),'Сохранить расписание')
 const form=$('form'),controls=form.elements
 function paint(){
  const floating=controls.trainingMode.value==='cycle'
  $('floatingPlan').disabled=$('floatingPlan').hidden=!floating
  $('fixedPlan').disabled=$('fixedPlan').hidden=floating
  $('chargeLevel').disabled=!controls.weeklyMorning.checked
  const counts=days.map(()=>Number(controls.weeklyMorning.checked)+Number(floating))
  for(const [type,a] of templates){
   const el=controls[type],enabled=el.checked
   const fields=el.closest('section').querySelector('fieldset')
   fields.hidden=fields.disabled=!enabled
   if(enabled&&!(floating&&a==='sport'))days.forEach((_,i)=>{if(controls[type+i].checked)counts[i]++})
  }
  $('weekSummary').textContent='Задач по шаблонам · '+days.map((d,i)=>d+' '+counts[i]).join('   ')+(floating?' · до выбора отдыха':'')
 }
 actions.basePreset=()=>{
  controls.trainingMode.value='cycle'
  controls.weeklyMorning.checked=controls.syncSpanish.checked=true
  controls.cycleTier.value=controls.morningTier.value='0'
  for(const type of ['spanish','write','post']){
   controls[type].checked=true
   controls[type+'Tier'].value='0'
   days.forEach((_,i)=>{controls[type+i].checked=true})
  }
  controls.wordGoal.value='300'
  paint()
  $('baseStatus').textContent='Готово к проверке. Сохранить расписание внизу.'
 }
 form.oninput=paint
 form.onchange=paint
 paint()
}
actions.diagnostics=()=>{
 const data=diagnostic(db,model,today(),buildLabel())
 const json=JSON.stringify(data,null,2)
 modal('Диагностика',hint('Для разбора в чате. В сводке есть даты, режим, расписание, счётчики и прогресс. Названия проектов, заметки, сон и суммы не включены.')+
 metrics(stat('Дни',data.trackedDays)+stat('Звёзды',data.stars)+stat('Проекты',data.projects))+
 hint('Скопировать сводку и вставить в диалог. AEON ничего не отправляет автоматически.')+
 btn('copyCheck','Скопировать JSON','','primary fill')+'<p class="hint" id="copyStatus" role="status"></p>'+
 '<details id="preview"><summary>Посмотреть данные</summary><textarea readonly id="checkData" rows="10" aria-label="Данные диагностики">'+E(json)+'</textarea></details>')
}
actions.copyCheck=async()=>{
 const data=$('checkData'),message=$('copyStatus')
 try{await navigator.clipboard.writeText(data.value);message.textContent='Скопировано. Вставить в чат.'}
 catch{if(data.isConnected){$('preview').open=true;data.focus();data.select();message.textContent='Выделить текст и нажать «Скопировать».'}}
}
actions.planSpanish=()=>{
 const date=today(),offer=spanishOffer(db,date)
 if(!offer)return toast('Проверить план и записи сегодняшнего дня.')
 const h=offer.habit
 modal('Испанский на сегодня',sub(dateLabel(date)+' · Познание')+
  hint('В план добавится только занятие испанским. Записать результат можно после занятия.')+
  check('daily','Каждый день · цель 7 дней в неделю',offer.daily||!h)+
  hint('Без галочки расписание останется прежним. Даты остальных задач сохранятся.'),
  f=>{
   if(today()!==date)throw Error('Дата изменилась. Нужно открыть план заново.')
   save(v=>{if(!planSpanish(v,date,!!f.daily))throw Error('Нужно проверить план и записи сегодняшнего дня.')})
   if(selected!==date){selected=date;refresh()}
   nav('home')
   toast('Испанский добавлен в план на сегодня')
  },'Добавить в план')
}
actions.spanish=()=>{
 const task=day.tasks.find(t=>t.type==='spanish'&&!t.state&&!model.complete.has(t.id))
 eventEditor(null,'learn',task)
}

function newDawn(){
 const cover=$('sunrise')
 if(!cover||skyMode()||page!=='home'){cover?.remove();return}
 let first=false
 try{
  first=!localStorage.getItem('aeon.horizon.2')
  localStorage.setItem('aeon.horizon.2','1')
 }catch{}
 if(!first){sunrise(selected);return}
 cover.className='arrival'
 cover.innerHTML='<span class="arriveSky">'+dayCanvas(familyOn(selected),95)+'</span><span class="arriveLogo">A E O N</span><strong>Горизонт</strong><small>'+families[familyOn(selected)]+'　·　'+todayLabel(selected)+'</small>'
 const stop=helios(cover.querySelector('canvas'),true)
 const end=()=>{stop();cover.remove()}
 cover.onclick=end
 cover.onkeydown=e=>{if(e.key==='Escape')end()}
 setTimeout(end,3250)
}
actions.dawnReplay=()=>{
 if(calm())return toast('Включено уменьшение движения')
 try{localStorage.removeItem('aeon.dawn');localStorage.removeItem('aeon.horizon.2')}catch{}
 location.href='./'
}
function settingsPage(){
 return pageHead('Настройки')+'<div class="columns"><div class="stack">'+
 panel(cardLink('landscapes',I('star'),'Атлас Горизонта','12 месяцев · 21 семейство')+cardLink('skySettings',I('settings'),'Мой Горизонт','Погода, эффекты и личные даты'))+
 panel([2,14,12,13].map(i=>menuItem(directory[i])).join(''),'compact settingsMenu')+
 panel(menuItem(directory[15])+menuItem(directory[8])+menuItem(directory[16]),'compact settingsMenu')+
 '</div><div class="stack">'+panel(btn('dawnReplay','Повторить заставку','','secondary fill'))+panel(head('AEON','<span id="releaseBuild">'+pill('Сборка · '+buildLabel())+'</span>')+'<p class="hint" id="releaseText" role="status"></p><div id="release"></div>')+
 panel(head('Личные данные')+btn('unify','Связать записи и проекты','','secondary fill')+hint('Журнал хранится в этом браузере. Перед очисткой данных или сменой устройства сохранить копию.')+
 btn('export','Сохранить копию AEON','','primary fill')+btn('import','Загрузить копию','','secondary fill')+
 '<input hidden id="file" type="file" accept="application/json,.json">'+fold('Объём журнала',metrics(stat('Дни',db.days.length)+stat('Задачи',db.tasks.length)+stat('Записи',db.events.length))))+
 '</div></div>'
}
actions.setup=()=>{
 const date=today(),existing=getDay(db,date)||interval(db,date)
 const draft={...db.settings,shortcuts:shortcuts(db.settings),morning:db.settings.morning!==false}
 let mode=existing?.context??0,end=date,step=0
 const names=['Режим дня','Ритм недели','Быстрая запись','Последний штрих']
 const tips=[
  'Режим на сегодня можно изменить. День откроется после нажатия «Начать день».',
  'Отметить, сколько дней в неделю хочется заниматься. Прогресс появится в «Аспектах».',
  'На Горизонте помещаются четыре кнопки. Повторное нажатие снимает выбор. Остальные действия доступны через «+».',
  'Лимиты и финансы можно настроить сейчас или позже в «Нормах и целях».'
 ]
 const learn=['Обычный план без пауз.','В начале дня можно отметить ночь без сна.','Пространство на паузе.','Работа на паузе. При желании результат всё равно можно записать.','Пространство на паузе.','В начале дня проверить доступность Аспектов.','В начале дня указать, какие Аспекты доступны.']
 function render(){
  const heading='<div class="orbitIntro"><div class="orbitSteps">'+names.map((_,i)=>'<i class="'+(i<=step?'lit':'')+'"></i>').join('')+'</div><h2>'+names[step]+'</h2><p>'+tips[step]+'</p></div>'
  const counter=(label,key,area)=>'<div class="counter">'+glyph(area)+'<b>'+label+'</b><button type="button" data-count="'+key+'" data-d="-1" aria-label="Уменьшить · '+label+'">−</button><output id="'+key+'">'+draft[key]+'</output><button type="button" data-count="'+key+'" data-d="1" aria-label="Увеличить · '+label+'">+</button></div>'
  const controls=[
   ()=>existing?hint('На сегодня уже выбран режим «'+E(contexts[mode])+'». Режим сохранится. Изменить режим можно в карточке дня или в «Интервалах».'):
    '<div class="modeGrid">'+contexts.map((c,i)=>'<button type="button" data-mode="'+i+'" aria-pressed="'+(mode===i)+'">'+c+'</button>').join('')+'</div>'+hint(learn[mode])+(mode?field('По какую дату включительно','end',end,'date','min="'+date+'" required')+hint('Интервал начнётся сегодня. Если оставить сегодняшнюю дату, режим действует один день.'):''),
   ()=>check('morning','Добавлять утреннюю зарядку в план',draft.morning)+counter('Испанский','languageGoal','learn')+counter('Творчество','artGoal','art')+hint('От 0 до 7 дней. Два занятия за день засчитываются как один день практики. Конкретные дни выбираются отдельно в «Привычках».'),
   ()=>'<div class="picks setupPicks">'+aspects.map(a=>areaControl('none',a.id,quickLabels[a.id],'tiny').replace('data-do="none"','data-pick aria-pressed="'+draft.shortcuts.includes(a.id)+'"')).join('')+'</div><p class="hint" role="status" id="picked">Выбрано '+draft.shortcuts.length+' из 4</p>'+hint('В плане создавать задачу на будущее. Для уже сделанного нажимать быструю кнопку. Если задача есть в плане, её можно закрыть той же записью.'),
   ()=>'<div class="setupRecap"><b>'+E(contexts[mode])+(mode&&!existing?' · по '+dateLabel(end):'')+'</b>'+hint('Зарядка '+(draft.morning?'включена':'выключена')+' · Испанский '+draft.languageGoal+'/7 · Творчество '+draft.artGoal+'/7')+'<div class="picks">'+draft.shortcuts.map(k=>'<span class="previewKey">'+glyph(k)+quickLabels[k]+'</span>').join('')+'</div></div>'+

    '<details><summary>Финансы · ₽</summary>'+num('Остаток до первой записи','cash',draft.cash,1e10,0,true,true)+pair(num('Резерв за месяц','reserve',draft.reserve,1e10,0,true,true),num('Буфер за месяц','buffer',draft.buffer,1e10,0,true,true))+hint('Остаток на начало учёта. Доходы и расходы учитываются отдельно.')+'</details>'
  ]
  const remember=()=>{
   if($('form').elements.end)end=$('form').elements.end.value
   if(step===1)draft.morning=$('form').elements.morning.checked
   if(step===3)for(const k of ['cash','reserve','buffer']){
    const input=$('form').elements[k]
    if(input.validity.valid)draft[k]=Number(input.value)
   }
  }
  modal('Настройка · '+(step+1)+' из 4','<div class="setup">'+heading+controls[step]()+'</div>'+(step?'<button type="button" class="link" id="setupBack">‹ Назад</button>':''),()=>{
   remember()
   if(step===2&&draft.shortcuts.length!==4)throw Error('Нужно выбрать четыре кнопки.')
   if(step<3){step++;render();return}
   if(date!==today())throw Error('Дата изменилась. Нужно открыть настройку заново.')
   const period=mode&&!existing?{id:id(),date,end,context:mode,title:contexts[mode],note:''}:null
   save(v=>applySetup(v,draft,period))
   selected=date;refresh();nav('home')
   modal('Всё готово',hint('Настройки сохранены. Начать можно сейчас или позже.')+
    (!day.day&&!db.days.some(d=>d.status==='open')?cardLink('start',I('horizon'),'Начать день','Указать сон и выбрать главный квест'):'')+
    cardLink('quick',I('plus'),'Быстрая запись','Сохранить результат и увидеть его в Нексусе')+
    cardLink('habits',I('repeat'),'Привычки и расписание','Выбрать дни повторения задач')+btn('close','На Горизонт','','primary fill'))
  },step===3?'Сохранить настройки':'Дальше')
  const form=$('form')
  form.addEventListener('invalid',e=>{const d=e.target.closest('details');if(d)d.open=true},true)
  if(step)$('setupBack').onclick=()=>{remember();step--;render()}
  for(const b of form.querySelectorAll('[data-mode]'))b.onclick=()=>{remember();mode=Number(b.dataset.mode);render()}
  for(const b of form.querySelectorAll('[data-count]'))b.onclick=()=>{
   const k=b.dataset.count
   $(k).value=draft[k]=Math.max(0,Math.min(7,draft[k]+Number(b.dataset.d)))
  }
  for(const b of form.querySelectorAll('[data-pick]'))b.onclick=()=>{
   const k=b.dataset.id,list=draft.shortcuts
   if(list.includes(k))list.splice(list.indexOf(k),1)
   else if(list.length===4){$('picked').textContent='Сначала снять одну из четырёх отметок.';return}
   else list.push(k)
   b.setAttribute('aria-pressed',list.includes(k))
   $('picked').textContent='Выбрано '+list.length+' из 4'
   $('error').hidden=true
  }
 }
 render()
}

actions.goals=()=>{
 const g=db.settings
 modal('Нормы и цели',check('morning','Добавлять зарядку при начале дня',g.morning!==false)+sub('Практика · дней в неделю')+
 pair(num('Испанский','languageGoal',g.languageGoal,7,0,true),num('Творчество','artGoal',g.artGoal,7,0,true))+
 sub('Финансы · ₽')+num('Остаток до первой записи','cash',g.cash,1e10,0,true,true)+
 pair(num('Резерв за месяц','reserve',g.reserve,1e10,0,true),num('Буфер за месяц','buffer',g.buffer,1e10,0,true))+
 hint('Отдых отмечается по желанию. Лимитов на время нет.'),
 f=>save(v=>{
  for(const k of ['languageGoal','artGoal','cash','reserve','buffer'])v.settings[k]=Number(f[k])
  v.settings.morning=!!f.morning
 },'Настройки сохранены'))
}
actions.export=()=>download(db)
actions.import=()=>{
 const file=$('file');file.value=''
 file.onchange=async()=>{
  try{
   const input=file.files[0];if(!input)return
   const raw=JSON.parse(await input.text())
   if(raw?.app==='aeon-music')return actions.musicImport(raw)
   if(raw.app==='aeon-structure'){
    const result=arrange(db,raw)
    const revision=db.revision
    return modal('Настроить структуру',sub('Новых разделов · '+result.added.length+' · Связей · '+result.linked)+
     hint(result.added.map(E).join(' · '))+hint('Задачи, выполненные дела и текущие связи сохранятся. Перед применением скачается резервная копия.'),()=>{
      if(db.revision!==revision)throw Error('Нужно открыть файл заново.')
      download(db);restore(result.db)
     },'Применить структуру')
   }
   if(raw.app==='aeon-project'&&raw.authorUpdate?.version===1)return authorPreview(raw)
   restoreData=decode(raw)
   modal('Загрузить копию',sub(raw.app==='aeon'?'AEON · 2':'NEXUS · 1')+metrics(stat('Дни',restoreData.days.length)+stat('Записи',restoreData.events.length)+stat('Задачи',restoreData.tasks.length))+
   hint('При объединении сохраняются текущие настройки и записи с совпадающими идентификаторами. Добавятся только недостающие записи.')+
   btn('merge','Объединить','','primary fill')+(raw.app==='aeon'?btn('replace','Восстановить вместо текущего журнала','','secondary fill'):''))
  }catch(e){fail(e instanceof SyntaxError?Error('Нужна копия AEON или NEXUS в формате JSON.'):e)}
 }
 file.click()
}
function restore(data){
 verify(data);build(data,today())
 db=write(db,v=>{delete v.timelineLink;delete v.linkOps;delete v.signatures;delete v.recipes;delete v.recipeEdition;Object.assign(v,data)})
 linkChecked=0;linkError=''
 selected=db.days.find(d=>d.status==='open')?.date||today()
 restoreData=null;refresh();remember(awards());nav('home');toast('Журнал загружен')
}
actions.merge=()=>restore(combine(db,restoreData))
actions.replace=()=>modal('Заменить журнал?',hint('Текущий журнал будет заменён целиком. Перед заменой начнётся скачивание копии текущих данных.')+btn('close','Отмена','','secondary fill'),()=>{download(db);restore(restoreData)},'Заменить журнал')
document.addEventListener('click',e=>{
 const el=pick(e)
 if(!el||!Object.hasOwn(actions,el.dataset.do))return
 if(!skyMode()&&['done','helios','quick','finish'].includes(el.dataset.do))try{navigator.vibrate?.(8)}catch{}
 try{actions[el.dataset.do](el.dataset.id)}catch(e){fail(e)}
})
B.addEventListener('invalid',e=>{
 for(let el=e.target.parentElement;el&&el!==B;el=el.parentElement)if(el.tagName==='DETAILS')el.open=true
},true)
B.addEventListener('submit',e=>{
 e.preventDefault()
 if(submitting||!onSubmit)return
 submitting=true
 try{onSubmit(Object.fromEntries(new FormData(e.target)),e.target)}catch(err){fail(err)}
 finally{submitting=false}
})
S.addEventListener('cancel',e=>{if(!protectDraft()){e.preventDefault();return}onSubmit=null})
S.addEventListener('close',()=>{voice?.abort();voice=null})
S.addEventListener('click',e=>{
 if(e.target!==S)return
 const r=S.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)actions.close()
})
let linkBusy=false,linkAttempt=0,linkChecked=0,linkError=''
const linkRow=()=>{
 const l=db.timelineLink
 const status=!l?'Подключить хронологию':!l.enabled?'Хронология · пауза':!linkTarget(db)?'Проверить счётчик':l.pending.length?'На проверке · '+l.pending.length:'Хронология · '+fmt(l.visible.length)+' на сайте'
 return cardLink('linkOpen',I('orbit'),'AEON LINK',status)
}
const linkNotice=()=>db.timelineLink?.enabled&&(db.timelineLink.pending.length||!linkTarget(db))?panel(cardLink(db.timelineLink.pending.length?'linkReview':'linkTab',I('orbit'),'AEON LINK',db.timelineLink.pending.length?'Сверить с планом · '+db.timelineLink.pending.length:'Проверить связь','sources'),'compact'):''
function linkChoices(){
 const all=containers().filter(e=>e.aspects.includes('art'))
 const roots=all.filter(x=>linkName(x.title)==='разделенный мир')
 const topics=all.filter(isTimeline)
 const path=x=>{
  const parts=[],seen=new Set()
  while(x&&!seen.has(key(x))){seen.add(key(x));parts.unshift(x.title);x=all.find(p=>key(p)===x.parent)}
  return parts.join(' › ')
 }
 const list=topics.map(x=>[key(x),path(x)])
 for(const root of roots)if(!topics.some(x=>x.parent===key(root)))list.push(['new:'+key(root),path(root)+' › Создать «Хронологию»'])
 if(!roots.length)list.push(['new:','Создать «Разделённый мир» › «Хронология»'])
 for(const x of all)if(x.kind==='topic'&&x.aspects[0]==='art'&&!topics.includes(x)&&db.habits.some(h=>h.microCount&&h.parent===key(x)&&!h.end))list.push([key(x),path(x)])
 return list
}
actions.linkSetup=()=>{
 const choices=linkChoices()
 const preferred=choices.find(([k,n])=>!k.startsWith('new:')&&/раздел[её]нный мир/i.test(n))||choices[0]
 modal('AEON LINK',head('Хронология')+hint('Источник · «Разделённый мир». ЭОН прочитает открытый список событий. Личные записи останутся на устройстве.')+
 select('Куда записывать','target',choices,preferred[0])+
 hint('Существующий счётчик сохранится. При отсутствии счётчика появится ежедневная цель в 5 событий. При подключении уже опубликованные события не дадут XP.')+
 btn('linkPreview','Проверить сайт','','primary fill'))
}
actions.linkPreview=async()=>{
 if(linkBusy)throw Error('Идёт проверка. Повторная попытка возможна через несколько секунд.')
 const form=$('form'),target=form.elements.target.value,rev=db.revision
 const b=form.querySelector('[data-do="linkPreview"]')
 b.disabled=true;b.textContent='Чтение хронологии…'
 linkBusy=true
 try{
  const items=await fetchTimeline()
  if(!S.open||form!==$('form'))return
  const draft=structuredClone(db)
  connect(draft,items,linkDay(draft),target);verify(draft)
  const l=draft.timelineLink,x=linkTarget(draft),h=draft.habits.find(h=>h.microCount&&!h.end&&h.parent===l.parent)
  modal('Подключить хронологию?',metrics(stat('На сайте',items.length)+stat('Цель в день',h.countGoal)+stat('Опыт сейчас','0 XP'))+
   hint(E(linkChoices().find(([k])=>k===target)?.[1]))+
   hint('ЭОН проверит сайт при открытии и возвращении. Новые события за текущий открытый день попадут в план. При смене даты или ручном вводе можно выбрать, какие зачесть.')+
   (l.pending.length?hint('После последнего снимка сайта опубликовано ещё '+l.pending.length+'. Сверить эти события с планом после подключения.'):'')+
   btn('linkSetup','Изменить направление','','link'),()=>{
    if(db.revision!==rev)throw Error('Журнал изменился. Нужно открыть подключение заново.')
    linkError='';linkAttempt=Date.now()
    save(v=>connect(v,items,linkDay(v),target),'Хронология подключена · '+items.length+' на сайте')
    actions.linkOpen()
   },'Подключить')
 }catch(e){if(S.open&&form===$('form'))fail(e)}
 finally{linkBusy=false;b.disabled=false;b.textContent='Проверить сайт'}
}
let linkTab='queue',linkView='log',focusDate='',linkFilter='all'
const linkKind={auto:'Автоматически',confirm:'Подтверждено',skip:'Пропущено',legacy:'Первый выпуск',retro:'Зачтено',note:'Заметка'}
const linkDate=d=>new Date(d+'T12:00:00').toLocaleDateString('ru',{day:'numeric',month:'long'})
function linkOverview(){
 const l=db.timelineLink,date=linkDay(db),{task,count}=planCounts(db,date),n=l?.pending.length||0
 const status=!l?'Не подключена':!l.enabled?'Пауза':!linkTarget(db)?'Проверить связь':'Подключена'
 const stamp=l?new Date(Math.max(l.checked,linkChecked)).toLocaleString('ru',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):''
 const summary=panel('<div class="linkSky"><div class="line"><small>РАЗДЕЛЁННЫЙ МИР</small>'+pill(status)+'</div><h2>Хронология</h2>'+
 (l?'<div class="linkNumber">'+fmt(l.visible.length)+' <small>на сайте</small></div>':hint('Сверять новые события с дневным планом. Первое подключение не даёт опыта.'))+'</div>'+
 (l?'<div class="line"><b>'+linkDate(date)+'</b><b>'+(!task?'Нет задачи':fmt(count)+' / '+fmt(task.countGoal))+'</b></div>'+
 (task?bar(count,task.countGoal):'')+hint('Последняя проверка · '+stamp)+
 (linkError?hint(E(linkError)):'')+(l.enabled&&linkTarget(db)?btn('linkCheck',linkBusy?'Проверка…':'Проверить сейчас','','primary fill'):btn('linkTab','Управление связью','sources','secondary fill')):btn('linkSetup','Подключить хронологию','','primary fill')),'linkTop')
 const log=operations(db)
 return '<div class="linkGrid"><div class="stack">'+summary+
 (n?panel(cardLink('linkTab',I('book'),'На проверке · '+n,'Проверить день и исключить повторы','review'),'compact'):'')+
 '</div><div class="stack">'+panel(head('С запуска ЭОНа')+hint('15–23 декабря 2026 · события хронологии')+
 metrics(stat('Было',46)+stat('Добавлено','+53')+stat('Стало',99))+
 cardLink('linkRetro',I('chart'),'Ретроспектива сайта','Разобрано '+recap.filter(i=>handled(db,i.code)).length+' из '+recap.length+' групп работ'))+
 panel(head('Последние действия',btn('linkLog','Все','','link'))+(log.length?log.slice(0,3).map(opRow).join(''):hint('Здесь появятся начисления, пропуски и отмены.')))+
 '</div></div>'
}
function sourcePanel(){
 const l=db.timelineLink,x=l&&linkTarget(db),h=x&&db.habits.find(h=>h.parent===l.parent&&!h.end&&h.microCount)
 return panel(head('Разделённый мир',pill(!l?'Доступно':l.enabled?'Активно':'Пауза'))+
  hint('Источник · открытая хронология сайта. Личный журнал остаётся в этом браузере.')+
  (!l?btn('linkSetup','Подключить хронологию','','primary fill'):
   (x?cardLink('branch',I('orbit'),E(x.title),'Творчество · цель '+h.countGoal+' в день',x.id):hint('Для связи нужно одно активное направление с единицей «событий».'))+
   head('Зачёт событий')+hint(l.reviewOnly?'Все новые события ждут подтверждения.':'За текущий открытый день баллы начисляются автоматически. Смена даты, похожие записи, ручной ввод, удаления или больше 25 новых событий требуют проверки.')+
   btn('linkMode',l.reviewOnly?'Включить автозачёт':'Всегда спрашивать','','secondary fill')+
   hint('По 1 XP за событие, до 5 XP за день. Правки старых записей не дают опыта. Проверка при открытии и возврате, затем раз в минуту в активном приложении.')+
   btn('linkToggle',l.enabled?'Приостановить':'Возобновить','','secondary fill')+
   btn('linkRemove','Отключить хронологию','','link danger')),'linkNarrow')
}
function opRow(o){
 const detail=linkDate(o.date)+' · '+(o.undone?'Отменено':linkKind[o.kind])+(o.rows?.length?' · '+o.rows.length+' соб.':'')
 return cardLink('linkDetail',I(o.undone?'back':o.kind==='skip'?'next':o.kind==='note'?'pen':'check'),E(o.title),E(detail),o.id)
}
function historyPanel(){
 const log=operations(db)
 return '<div class="switches">'+btn('linkLog','История','','chip '+(linkView==='log'?'on':''))+btn('linkRetro','Работы по дням','','chip '+(linkView==='recap'?'on':''))+'</div>'+
 (linkView==='log'?panel(head('История и отмена')+hint('В карточке записи можно посмотреть детали или отменить действие.')+(log.length?log.map(opRow).join(''):hint('Операций пока нет. Работы с 15 декабря доступны в ретроспективе сайта.'))):recapPanel())
}
function recapPanel(){
 const done=recap.filter(i=>handled(db,i.code)).length
 const chart='<div class="linkBars">'+days.map(d=>btn('linkDay','<b>'+(d.rows.length?'+'+d.rows.length:'·')+'</b><i style="height:'+(3+72*d.rows.length/26)+'px"></i><span>'+d.date.slice(-2)+'</span>',d.date,'linkDay'+(focusDate===d.date?' marked':''))).join('')+'</div>'
 const summary=panel(fold('Рост хронологии · 46 → 99',hint('15–23 декабря 2026 · до 02:02 МСК 23-го')+chart+
  hint('Нажатие на столбец открывает день, повторное — весь период.')+
  '<details><summary>Что вошло в обзор</summary>'+hint('В обзоре сопоставлены снимки сайта на конец каждого дня по Москве. В начале уже было 100 персонажей и 46 событий. К моменту среза — 100 персонажей и 99 событий. Из 259 изменений исключены 26 автоматических сборок. Связанные правки собраны в работы. Первая версия горизонта вышла 14 декабря и в зачёт не входит.')+
  hint('Дата публикации может отличаться от дня работы. В пределах периода можно выбрать предыдущий день. Прошлые планы не дополняются, исходные отчёты сохраняются.')+'</details>'),'compact')
 const list=days.slice().reverse().filter(d=>!focusDate||d.date===focusDate).map(d=>{
  const items=recap.filter(i=>i.date===d.date&&(linkFilter==='all'||!handled(db,i.code)))
  if(!items.length)return ''
  return panel(head(linkDate(d.date),'<a class="link" target="_blank" rel="noopener noreferrer" href="https://github.com/AlexandraHaffman/divided-world/compare/'+d.base+'...'+d.head+'">Изменения<svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 13 13 3M5 3h8v8"/></svg></a>')+
   sub(d.commits+' '+plural(d.commits,'обновление','обновления','обновлений')+' · '+d.total+' в хронологии')+
   items.map(i=>{const op=handled(db,i.code)
    return cardLink(op?'linkDetail':'linkPick',I(i.rows?'calendar':'orbit'),E(i.category)+(op?' · '+linkKind[op.kind]:''),E(i.title),op?.id||i.code)
   }).join(''))
 }).join('')
 return summary+'<div class="line linkFilters"><b>Разобрано · '+done+' / '+recap.length+'</b>'+btn('linkFilter',linkFilter==='all'?'Только новые':'Показать все','','quiet')+'</div><div class="stack">'+(list||panel('В выбранном периоде всё разобрано.'))+'</div>'
}
function reviewPanel(){
 const l=db.timelineLink,rows=l?.pending||[]
 return panel(head('События на проверке',pill(rows.length))+
  (rows.length?hint('Выбрать события, которые ещё не учтены в дневном плане.')+
   btn('linkReview','Разобрать события','','primary fill')+
   rows.map(r=>'<div class="compactLine">'+E(r.title)+(l.visible.includes(r.id)?'':' · нет на сайте')+'</div>').join(''):
   hint('Очередь пуста. Здесь появятся события, для которых нужно уточнить дату или исключить повтор.'))+
   cardLink('linkRetro',I('chart'),'Работы с запуска','Отдельный разбор за 15–23 декабря'))
}
const linkName=s=>normalizeQuery(s).replace(/[«»"“”]/g,'').replace(/[‐‑–—]/g,'-').replace(/\s+/gu,' ').trim()
function proposal(item){
 const all=containers().filter(e=>e.aspects.includes('art'))
 const category=linkName(item.category)
 const site='сайт разделенного мира',world='разделенный мир'
 const aliases={
  'главное меню':[site,'сайт'],
  'карта':[site,'сайт'],
  'сайт':[site],
  'мисс 2061':['мисс разделенный мир','miss 2061','miss разделенный мир'],
  'персонажи':['персонажи разделенного мира'],
  'белая зона':['3d-модели фракций','фракции'],
  'япония':['3d-модели фракций','фракции'],
  'тенебрион':['фракции']
 }
 // Exact names keep the world, its website and the contest distinct.
 const candidates=item.models?['3d-модели фракций','3d модели фракций',category]:category==='сайт'?[site,category]:[category,...(aliases[category]||[])]
 if(category!=='мисс 2061')candidates.push(world)
 let match
 for(const name of candidates){
  const hits=all.filter(x=>linkName(x.title)===name)
  if(!hits.length)continue
  if(hits.length===1)match=hits[0]
  break
 }
 const weight=item.models>1?4:['Фракции','Белая зона','Япония','Тенебрион'].includes(item.category)?3:2
 return {mode:'credit',date:item.date,parent:match?key(match):'',weight}
}
function queueItems(){
 return days.slice().reverse().flatMap(d=>recap.filter(i=>i.date===d.date&&!handled(db,i.code))).sort((a,b)=>Number(!!a.rows)-Number(!!b.rows))
}
function proposalsForDay(date){
 return queueItems().filter(x=>x.date===date&&!x.rows)
}
function previewBatch(list){
 const draft=structuredClone(db)
 const names=list.map(item=>{
  const params=proposal(item)
  retrospective(draft,item.code,params)
  return [item.category,containers().find(e=>key(e)===params.parent)?.title||'Творчество']
 })
 return {names,delta:build(verify(draft),today()).xp-model.xp}
}
function matchNotice(matches){
 if(!matches.length)return ''
 const exact=matches[0].exact
 const row=({event:e,viaNote})=>'<div class="matchedWork"><small>'+linkDate(e.date)+'</small><div>'+E(e.title)+
  (viaNote?(e.note.length>140?fold('Совпадение в описании','<small>'+E(e.note)+'</small>'):'<small>'+E(e.note)+'</small>'):'')+'</div></div>'
 return '<aside class="linkMatches"><b>'+I('repeat')+(exact?'Название уже есть в журнале':matches.length===1?'Похожая запись':'Похожие записи')+'</b>'+
  row(matches[0])+(matches.length>1?fold('Ещё совпадения · '+(matches.length-1),matches.slice(1).map(row).join('')):'')+'</aside>'
}
function batchSelection(date){
 const all=proposalsForDay(date),list=all.filter(item=>!relatedWork(db,item,date).length)
 return {list,held:all.length-list.length}
}
function workHeader(item){
 return '<div class="offerSky"><div class="offerDate">'+I('calendar')+linkDate(item.date)+'</div>'+
  '<h2>'+E(item.category)+'</h2></div><p class="offerTitle">'+E(item.title)+'</p>'
}
function linkQueue(){
 const items=queueItems(),i=items[0],l=db.timelineLink,waiting=l?.pending.length
 const status=!l?'Подключить хронологию':!l.enabled?'Хронология на паузе':!linkTarget(db)?'Проверить подключение':fmt(l.visible.length)+' в хронологии'
 const date=linkDay(db),{task,count,manual}=planCounts(db,date)
 const summary=task?linkDate(date)+' · '+count+' / '+task.countGoal+(manual?' · вручную '+manual:''):getDay(db,date)?.status==='open'?'Нет задачи на '+linkDate(date):'Нет открытого дня'
 const timeline=panel(!l?cardLink('linkSetup',I('orbit'),'Подключить хронологию','Автоматически учитывать события в плане'):
  !l.enabled||!linkTarget(db)?cardLink('linkTab',I('orbit'),status,'Управление связью','sources'):
  waiting?cardLink('linkReview',I('repeat'),'Сверить с планом · '+waiting,summary):
  cardLink('linkTab',I('calendar'),'Хронология · '+l.visible.length,summary+' · '+(linkError?'Нет связи':l.reviewOnly?'С проверкой':'Авто'),'overview'),'compact linkUtilities')
 const footer=panel(cardLink('linkLog',I('clock'),'История и отмена')+
  fold(I('orbit')+'Сайт и подключение',cardLink('linkTab',I('orbit'),status,'Управление связью','sources')+
  cardLink('linkTab',I('chart'),'Обзор','Проверить обновления сайта','overview')+
  cardLink('linkRetro',I('list'),'Все работы','По дням с 15 по 23 декабря')),'compact linkUtilities')
 if(!i)return timeline+panel(head('Работы разобраны',I('check'))+hint('Все решения сохранены в истории.'))+footer
 const {list,held}=batchSelection(i.date),done=recap.length-items.length
 const matches=i.rows?[]:relatedWork(db,i,i.date),exact=matches[0]?.exact
 const preview=i.rows||exact?null:previewBatch([i])
 const meta=preview?'<div class="offerMeta">'+I('orbit')+'<span>'+E(preview.names[0][1])+
  (i.models?'<small>Серия из '+i.models+' моделей</small>':'')+'</span><strong>'+(preview.delta>0?'+':'')+fmt(preview.delta)+' <em>XP</em></strong></div>':''
 const decision=i.rows?hint('Выбрать события, которые ещё не попали в журнал.')+btn('linkPick','Проверить события',i.code,'primary fill'):
  meta+matchNotice(matches)+
  (preview&&closed(getDay(db,i.date))?'<small class="offerClosed">'+I('clock')+'Итоги закрытого дня пересчитаются</small>':'')+
  (exact?btn('linkPass','Уже учтено · пропустить',i.code,'secondary fill'):
   btn('linkAccept',I('check')+(matches.length?'Зачесть отдельно':'Зачесть'),i.code,'primary fill'))+
  '<div class="offerActions">'+btn('linkPick',I('pen')+'Изменить',i.code,'link')+
   (exact?'':btn('linkPass','Пропустить'+I('next'),i.code,'link'))+'</div>'+
  (list.length>1?btn('linkBatch',I('list')+'<span>'+(held?'Без совпадений':'Все работы')+' за '+linkDate(i.date)+'</span><b>'+list.length+'</b>'+I('next'),i.date,'linkBundle'):'')
 const progress='<div class="offerProgress"><span>Работы сайта</span><strong>'+done+' / '+recap.length+'</strong></div>'+bar(done,recap.length)
 return timeline+panel(progress+workHeader(i)+decision,'offer')+footer
}
actions.linkAccept=code=>{
 const item=recap.find(i=>i.code===code)
 if(item.rows||relatedWork(db,item,item.date)[0]?.exact)return actions.linkPick(code)
 save(v=>retrospective(v,code,proposal(item)),'Зачтено · Отмена в истории LINK')
}
actions.linkPass=code=>save(v=>retrospective(v,code,{mode:'skip'}),'Пропущено · Отмена в истории LINK')
actions.linkBatch=date=>{
 const {list,held}=batchSelection(date),{names,delta}=previewBatch(list)
 if(!list.length)return actions.linkOpen()
 modal('Работы за '+linkDate(date),
 (held?hint('Оставлено на отдельную проверку из-за сходства с журналом · '+held):'')+
 list.map((item,k)=>'<div class="linkBatchItem"><small>'+E(names[k][1])+'</small><b>'+E(item.category)+'</b><div>'+E(item.title)+'</div></div>').join('')+
 metrics(stat('Изменение XP',(delta>0?'+':'')+fmt(delta)))+
 (closed(getDay(db,date))?hint('Итоги закрытого дня будут пересчитаны.'):''),
 ()=>save(v=>{for(const item of list)retrospective(v,item.code,proposal(item))},'Зачтено · '+list.length),'Зачесть все · '+list.length)
}
function linkPage(){
 const main=linkTab==='queue'
 return '<div class="linkPage">'+pageHead('<span class="linkWordmark"><svg aria-hidden="true" viewBox="0 0 42 32" fill="none" stroke="currentColor" stroke-width="1.5"><g transform="rotate(-32 21 16)"><ellipse cx="14" cy="16" rx="12" ry="9"/><ellipse cx="28" cy="16" rx="12" ry="9"/><path d="M12 16h18" opacity=".65"/></g></svg>AEON LINK</span>',main?backTo():btn('linkOpen',I('back')+'К работам','','link'))+
 (main?'<div class="stack linkNarrow">'+linkQueue()+'</div>':({overview:linkOverview,review:reviewPanel,history:historyPanel,sources:sourcePanel}[linkTab]()))+'</div>'
}
actions.linkTab=v=>{linkTab=v;nav('link')}
actions.linkOpen=()=>{actions.linkTab('queue');syncLink()}
actions.linkLog=()=>{linkView='log';actions.linkTab('history')}
actions.linkRetro=()=>{linkView='recap';focusDate='';actions.linkTab('history')}
actions.linkDay=d=>{focusDate=focusDate===d?'':d;draw()}
actions.linkFilter=()=>{linkFilter=linkFilter==='all'?'new':'all';draw()}
actions.linkMode=()=>save(v=>{v.timelineLink.reviewOnly=!v.timelineLink.reviewOnly},'Режим зачёта изменён')
function linkDelta(draft,d){
 const next=build(verify(draft),today())
 const change=next.xp-model.xp
 const prev=model.byDate.get(d)?.score,after=next.byDate.get(d)?.score
 return metrics(stat('Изменение XP',(change>0?'+':'')+fmt(change))+stat('Всего XP',fmt(next.xp)))+
  (prev!=null&&after!==prev?hint('Оценка дня · '+prev+' → '+after):'')+
  (closed(getDay(db,d))?hint('День завершён. Итоги пересчитаются, сохранённый отчёт останется прежним.'):'')
}
actions.linkDetail=k=>{
 const o=operations(db).find(r=>r.id===k)
 if(!o)return
 const when=new Date(o.at).toLocaleString('ru',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})
 const event=o.event&&db.events.find(e=>e.id===o.event)
 const parent=event&&containers().find(e=>key(e)===event.parent)
 modal(o.undone?'Операция отменена':linkKind[o.kind],head(E(o.title))+hint('День работы · '+dateLabel(o.date)+(parent?' · '+E(parent.title):'')+'\nОперация · '+E(when))+
  (o.rows||[]).map(r=>'<div class="compactLine">'+E(r.title)+'</div>').join('')+
  (o.overlap?hint('Уже было в плане · '+o.overlap+'. Добавлено · '+(o.rows.length-o.overlap)+'.'):'')+
  (event&&!o.undone?hint('За всю запись в журнале · '+fmt(model.paid.get(event.id))+' XP'):'')+
  (o.undone?hint('Отменено · '+E(new Date(o.undone).toLocaleString('ru'))):
   o.event&&!event?hint('Запись уже удалена из журнала.'):
   btn('linkUndo',o.kind==='skip'?'Отменить пропуск':o.kind==='note'?'Убрать заметку':'Отменить начисление',o.id,'secondary fill')))
}
actions.linkUndo=k=>{
 const o=operations(db).find(r=>r.id===k),draft=structuredClone(db)
 undoOperation(draft,k)
 modal('Отменить операцию?',head(E(o.title))+hint(o.code?'Работу можно будет разобрать повторно.':db.timelineLink?'События вернутся на проверку. Автоматического повторного зачёта не будет.':'Связь отключена. Очередь проверки недоступна.')+
  linkDelta(draft,o.date)+btn('linkDetail','Назад',k,'link'),()=>save(v=>undoOperation(v,k),'Операция отменена'),'Подтвердить отмену')
}
actions.linkPick=code=>editLink(code)
function editLink(code,previous={}){
 const item=recap.find(i=>i.code===code),timeline=!!item.rows
 const all=containers()
 const suggested=proposal(item)
 const selectedParent=previous.parent??suggested.parent
 const selectedAspect=previous.aspect||'art'
 const dates=[item.date,shift(item.date,-1)].filter(d=>d>='2026-12-15'&&d<=today())
 const used=new Set(db.events.flatMap(e=>e.timelineIds||[]))
 const can=!timeline||db.timelineLink&&linkTarget(db)
 const remaining=item.rows?.filter(r=>!used.has(r.id))||[]
 modal(item.category,head(E(item.title))+
  select('День работы','when',dates.map(d=>[d,dateLabel(d)]),previous.date||item.date)+
  (timeline&&can?hint('Творчество › '+E(linkTarget(db).title)):'')+
  '<div id="priorWork" aria-live="polite"></div>'+
  (timeline?hint('Выбрать только новые для журнала события. Они уже в исходном числе на сайте, поэтому общий счётчик не вырастет. До 5 XP за день.')+
   (!can?hint('Для зачёта подключить хронологию. Сохранить заметку можно и без связи.'):'')+
   btn('linkAll','Выбрать все','','link')+
   remaining.map((r,i)=>check('row'+i,r.title,previous.ids?.includes(r.id))).join(''):
   '<div class="attach">'+inp('destination',selectedParent,'hidden')+inp('linkAspect',selectedAspect,'hidden')+
    '<span id="linkDestLabel">Аспект и проект</span><button type="button" id="linkDestination" aria-haspopup="dialog" aria-labelledby="linkDestLabel linkDestText"><span id="linkDestText"></span>'+I('down')+'</button><small id="linkCross"></small></div>'+
   select('Объём работы','effort',[[1,'Небольшой · 10 XP'],[2,'Обычный · 30 XP'],[3,'Сложный · 70 XP'],[4,'Крупный · 160 XP']],previous.weight??suggested.weight))+
  hint('Заметка сохранится в Хронике без XP.')+
  (can?btn('linkProposal','Предпросмотр зачёта',code,'primary fill'):'')+
  btn('linkMemo','Сохранить заметкой',code,'secondary fill')+
  btn('linkIgnore','Пропустить без зачёта',code,'link'))
 const form=$('form')
 if(!timeline){
  const f=form.elements
  const setDestination=(aspect,id)=>{
   f.destination.value=id
   f.linkAspect.value=aspect
   $('linkDestText').textContent=destinationPath(all,aspect,id)
   const extra=aspect!=='art'?aspect:all.find(x=>key(x)===id)?.aspects.find(k=>k!=='art')
   $('linkCross').textContent=extra?'Творчество + '+A[extra].name+' · один зачёт XP':''
  }
  setDestination(selectedAspect,selectedParent)
  $('linkDestination').onclick=()=>pickDestination(all,f.linkAspect.value,f.destination.value,setDestination)
 }
 function prior(){
  const rows=remaining.filter((r,i)=>form.elements['row'+i].checked)
  const target=timeline?{rows:rows.length?rows:remaining}:item
  $('priorWork').innerHTML=matchNotice(relatedWork(db,target,form.elements.when.value))
 }
 form.onchange=prior;prior()
 form.dataset.ids=JSON.stringify(remaining.map(r=>r.id))
}
function decideRetro(code,mode){
 const item=recap.find(i=>i.code===code),form=$('form'),f=form.elements
 const params={mode,aspect:f.linkAspect?.value||'art',date:mode==='skip'?item.date:f.when.value,parent:item.rows?db.timelineLink?.parent:f.destination?.value,
  weight:Number(f.effort?.value||1),ids:JSON.parse(form.dataset.ids).filter((k,i)=>f['row'+i].checked)}
 const draft=structuredClone(db),op=retrospective(draft,code,params)
 const skipped=(item.rows?.length||0)-params.ids.length
 const matches=mode==='credit'?relatedWork(db,item.rows?{rows:op.rows}:item,params.date):[]
 modal(({credit:'Зачесть работу?',skip:'Пропустить работу?',note:'Сохранить заметку?'})[mode],head(E(op.title))+hint(dateLabel(op.date))+matchNotice(matches)+
  (mode!=='skip'&&skipped?hint('Не выбрано · '+skipped+'. После подтверждения вся группа закроется. Решение можно отменить в истории.'):'')+
  (mode==='credit'?hint(E(destinationPath(containers(),params.aspect,params.parent)))+
   hint(draft.events.at(-1).aspects.map(a=>A[a].name).join(' + ')+' · без новой задачи'):'')+
  linkDelta(draft,op.date)+'<button type="button" class="link" id="backToOffer">Назад</button>',()=>save(v=>retrospective(v,code,params),'Решение сохранено'),matches.length?'Зачесть отдельно':'Подтвердить')
 $('backToOffer').onclick=()=>editLink(code,{...params,date:f.when.value})
}
actions.linkProposal=code=>decideRetro(code,'credit')
actions.linkMemo=code=>decideRetro(code,'note')
actions.linkIgnore=code=>decideRetro(code,'skip')
actions.linkRemove=()=>modal('Отключить хронологию?',hint('Записи, опыт и ежедневный счётчик сохранятся. Очередь проверки и список известных номеров будут удалены. При новом подключении весь сайт станет исходной точкой.'),()=>{
 save(v=>{delete v.timelineLink},'Хронология отключена')
},'Отключить')
actions.linkToggle=()=>{
 save(v=>{v.timelineLink.enabled=!v.timelineLink.enabled;v.timelineLink.date=''})
 if(db.timelineLink.enabled)syncLink(true)
}
actions.linkReview=()=>{
 const l=db.timelineLink,rows=l.pending
 if(!rows.length)return actions.linkOpen()
 const dates=[...new Set(db.tasks.filter(t=>t.parent===l.parent&&t.microCount&&t.date<=today()).map(t=>t.date))].sort().reverse().filter(d=>taskFor(db,d)&&getDay(db,d))
 const active=linkDay(db)
 function labelDay(d){
  const {count}=planCounts(db,d)
  return dateLabel(d)+' · уже '+fmt(count)+(closed(getDay(db,d))?' · завершён':'')
 }
 modal('Сверить с планом',
  (dates.length?select('День работы','when',dates.map(d=>[d,labelDay(d)]),dates.includes(active)?active:dates[0]):hint('Для зачёта начать день с задачей «Хронология».'))+
  '<div id="pendingMatches" aria-live="polite"></div>'+btn('linkAll','Выбрать все','','link')+
  rows.map((r,i)=>check('row'+i,r.title+(!l.visible.includes(r.id)?' · нет на сайте':''))).join('')+
  (dates.length?btn('linkAdd','Проверить итог','','primary fill'):'')+
  btn('linkSkip','Пропустить отмеченные без XP','','link'))
 const form=$('form')
 form.onchange=()=>{
  const selected=rows.filter((r,i)=>form.elements['row'+i].checked)
  form.querySelector('[data-do="linkAll"]').textContent=selected.length===rows.length?'Снять выделение':'Выбрать все'
  const day=form.elements.when?.value
  const manual=day&&planCounts(db,day).manual
  $('pendingMatches').innerHTML=day?(manual?hint('Вручную внесено · '+manual+'. Отметить и эти события, если они есть в списке. На следующем шаге указать, сколько уже учтено.'):'')+
   matchNotice(relatedWork(db,{rows:selected.length?selected:rows},day)):''
 }
 form.onchange()
}
actions.linkAll=()=>{
 const boxes=[...$('form').querySelectorAll('input[type=checkbox]')],all=boxes.every(b=>b.checked)
 boxes.forEach(b=>b.checked=!all)
 const toggle=$('form').querySelector('[data-do="linkAll"]')
 if(toggle)toggle.textContent=all?'Выбрать все':'Снять выделение'
 $('form').onchange?.()
}
function confirmLink(add){
 const form=$('form').elements,rows=db.timelineLink.pending.filter((r,i)=>form['row'+i].checked),ids=rows.map(r=>r.id)
 if(!ids.length)throw Error('Нет выбранных событий.')
 const d=add?form.when.value:null
 const {manual,count}=d?planCounts(db,d):{}
 const max=Math.min(manual,ids.length)
 modal(add?'Сверить с планом':'Пропустить события?',(d?sub(dateLabel(d))+matchNotice(relatedWork(db,{rows},d))+
  (manual?hint('В плане вручную · '+manual+'. Выбрано на сайте · '+ids.length+'.')+
   num('Сколько из выбранных уже внесено вручную?', 'overlap',max,max,0,true)+
   hint('Если это другие события, указать 0.'):'')+
  '<div id="syncTotal" aria-live="polite"></div>'+
  (closed(getDay(db,d))?hint('Итог завершённого дня изменится.'):''):hint('Убрать из очереди без изменения журнала · '+ids.length))+
  btn('linkReview','Назад','','link'),f=>{
   const overlap=Number(f.overlap||0)
   save(v=>resolve(v,ids,d,overlap),d?'Хронология · в плане '+(count+ids.length-overlap):'Пропущено без XP')
   if(page==='link')actions.linkOpen()
  },d?'Подтвердить':'Пропустить')
 if(d){
  const input=$('form').elements.overlap
  const render=()=>{
   const extra=ids.length-Number(input?.value||0)
   $('syncTotal').innerHTML=input&&!input.validity.valid?hint('Указать число от 0 до '+max+'.'):
    metrics(stat('Было',fmt(count))+stat('Добавится','+'+fmt(extra))+stat('Итого',fmt(count+extra)))+
     (!extra?hint('События свяжутся с планом без повторного начисления XP.'):'')
  }
  if(input)input.oninput=render
  render()
 }
}
actions.linkAdd=()=>confirmLink(true)
actions.linkSkip=()=>confirmLink(false)
actions.linkCheck=()=>{if(S.open)close();syncLink(true)}
async function syncLink(manual=false){
 if(errLoad||!db?.timelineLink?.enabled||linkBusy)return
 if(!manual&&(document.hidden||document.querySelector('dialog[open]')||Date.now()-linkAttempt<5000||!linkTarget(db)))return
 const rev=db.revision,priorError=linkError
 linkBusy=true;linkAttempt=Date.now()
 if(manual&&page==='link'&&linkTab==='overview')draw()
 const active=()=>rev===db.revision&&!document.hidden&&!document.querySelector('dialog[open]')
 try{
  const items=await fetchTimeline(db.timelineLink.visible)
  if(!active()){linkAttempt=0;return}
  const link=db.timelineLink,date=linkDay(db)
  if(!manual&&link.recapChecked&&link.date===date&&items.length===link.visible.length&&items.every((e,i)=>e.id===link.visible[i])){
   linkError='';linkChecked=Date.now();return
  }
  let n=0
  db=write(db,v=>{n=reconcile(v,items,date)})
  linkError=''
  refresh();draw()
  if(n)toast('Хронология · +'+n+' в план за '+linkDate(date))
  else if(manual)toast(db.timelineLink.pending.length?'Есть события для проверки':'Новых событий нет')
 }catch(e){linkError=e.message;if(manual)toast(e.message)}
 finally{
  linkBusy=false
  if(!S.open&&(page==='link'&&linkTab==='overview'||priorError!==linkError&&['home','link'].includes(page)))draw()
 }
}
S.addEventListener('close',()=>{if(!linkAttempt||Date.now()-linkAttempt>=60000)syncLink()})
window.addEventListener('pageshow',()=>syncLink())
window.addEventListener('online',()=>{linkAttempt=0;syncLink()})
document.addEventListener('visibilitychange',()=>{if(!document.hidden){linkAttempt=0;syncLink()}})
setInterval(()=>syncLink(),60000)

let localDate=today()
function reactivate(){
 if(errLoad||S.open||document.querySelector('.observatory[open]'))return
 try{
  const changed=read().revision!==db.revision
  if(changed||localDate!==today()){
   if(changed)db=read()
   const active=db.days.find(d=>d.status==='open')
   if(active)selected=active.date
   else if(localDate===selected)selected=today()
   if(month===localDate.slice(0,7)+'-01')month=today().slice(0,7)+'-01'
   localDate=today();refresh();draw()
  }
 }catch(e){fail(e)}
}
window.addEventListener('storage',e=>{if(e.key===dbKey)reactivate()})
window.addEventListener('pageshow',reactivate)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)reactivate()})
setInterval(()=>{if(!document.hidden&&localDate!==today())reactivate()},30000)
const desk=workspace({state:()=>({db,model,selected}),actions,save,draw,modal,close,toast,btn,field,select,num,check,textarea,hint,fold,treePanel,containers,nav,fail})
try{
 db=read()
 selected=db.days.find(d=>d.status==='open')?.date||today()
 refresh()
 initCeremonies()
 const p=url.searchParams.get('page')
 if(p==='link'&&url.searchParams.get('view')==='recap'){linkTab='history';linkView='recap'}
 if(p==='areas'&&Object.hasOwn(A,url.searchParams.get('aspect')))nav('area',url.searchParams.get('aspect'))
 else nav(Object.hasOwn(pages,p)&&p!=='map'?p:'home')
 try{newDawn()}catch{$('sunrise')?.remove()}
 if(page==='profile'&&url.searchParams.get('signature')==='1')actions.signature()
 const returnDate=url.searchParams.get('summary')
 if(returnDate&&closed(model.byDate.get(returnDate)?.day))actions.dayInfo(returnDate)
 if(url.searchParams.has('setup'))actions.setup()
 else if(url.searchParams.has('guide'))openGuide(url.searchParams.get('guide'))
 const edit=db.events.find(e=>e.id===url.searchParams.get('edit'))
 if(edit)eventEditor(edit)
 const branch=db.events.find(e=>e.id===url.searchParams.get('branch')&&['topic','project'].includes(e.kind))
 if(branch)url.searchParams.has('story')?projectHistory(branch.id):actions.childLog(branch.id)
 if(url.searchParams.get('link')==='timeline')db.timelineLink?actions.linkOpen():actions.linkSetup()
 else queueMicrotask(()=>syncLink())
}catch(e){
 errLoad=true
 P.innerHTML=panel(head('Не удалось открыть журнал')+hint(E(e.message))+hint('Проверить доступ к хранилищу браузера. Записи не перезаписаны.')+'<a class="secondary" href="./">Повторить</a>')
}

