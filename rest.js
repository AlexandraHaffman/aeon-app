import {esc as E,dateLabel} from './ui.js'
import {charge,setCost,freeCost} from './connections.js'
import {milestones,vinyl} from './rest-core.js'
import {album} from './rest-album.js'
import {records} from './rest-vinyl.js'

const kinds={book:'Книги',game:'Игры',show:'Афиша',trip:'Атлас',leisure:'Свободное время'}
const normalize=s=>s.trim().replace(/\s+/g,' ').toLowerCase()
const byDate=(x,y)=>y.date.localeCompare(x.date)
const day=d=>d.split('-').reverse().join('.')
const notes=(label,value='',name='note')=>'<label>'+label+'<textarea name="'+name+'" maxlength="1000">'+E(value)+'</textarea></label>'
const days=(a,b)=>Math.round((Date.parse(a)-Date.parse(b))/86400000)
const uid=()=>crypto.randomUUID()
const titles={show:'Событие',trip:'Поездка',leisure:'Впечатление'}
const tags=[['walk','Прогулка'],['friends','Встреча'],['quiet','Тихий вечер'],['recover','Восстановление'],['other','Другое']]
export function rest(ui){
 const {get,actions,modal,act,btn,cardLink:row,I,field,select,check,save,today,selected,nav,landscapeNow,sleep}=ui
 const events=()=>get().events.filter(e=>e.aspects[0]==='rest'&&e.kind==='activity').sort(byDate)
 const media=()=>get().pastimes||[]
 const plans=()=>get().outings||[]
 const feature=records(ui)
 album({...ui,events})
 const choice=(k,icon,name,info='',v='')=>row(k,I(icon),name,info,v)
 const card=(k,i,n,t,v='')=>act(k,I(i)+'<b>'+n+'</b><small>'+E(t)+'</small>','rtTile',v)
 function scene(){
  const [s,l]=landscapeNow(),counts=new Map()
  for(const x of events().filter(x=>days(today(),x.date)<31)){
   const k=x.restKind||x.type
   counts.set(k,(counts.get(k)||0)+1)
  }
  const main=[...counts].sort((a,b)=>b[1]-a[1])[0]?.[0]
  const value=get().settings.restScene
  return /^(book|music|[0-3]-[0-3])$/.test(value)?value:main==='music'?'music':main==='book'||(!main&&l===3)?'book':s+'-'+l
 }
 function background(k){
  return 'background-image:linear-gradient(90deg,#050c21ec,transparent 90%),url(assets/'+(k.includes('-')?'horizon-'+k:'haven')+'.webp);background-position:center '+(k==='music'?'bottom':k==='book'?'top':'center')+';background-size:'+(k.includes('-')?'cover':'100% 200%')
 }
 actions.restScene=()=>{
  const keys=['book','music',...Array.from({length:16},(_,i)=>Math.floor(i/4)+'-'+i%4)]
  modal('Пейзаж',btn('rtPin','Авто · сезон, время и вид отдыха','','quiet fill')+'<div class="rtScenes">'+keys.map(k=>act('rtPin','<span style="'+background(k)+'">'+(scene()===k?'✦':'')+'</span>','',k,'Закрепить пейзаж')).join('')+'</div>')
 }
 actions.rtPin=k=>save(v=>{v.settings.restScene=k},k?'Пейзаж закреплён':'Автоматическая смена')
 const upcoming=date=>plans().filter(e=>e.date>=date&&days(e.date,date)<=1).sort((a,b)=>byDate(b,a))
 function reminders(date){
  return upcoming(date).map(x=>choice('rtTicket','calendar',E(x.title),(x.date===date?'Сегодня':'Завтра')+' · '+E(x.time||x.place||titles[x.type]),x.id)).join('')
 }
 function page(){
  const db=get(),wins=milestones(db,today()),n=plans().filter(e=>e.type==='show').length
  return '<section class="rtHero" style="'+background(scene())+'">'+btn('restScene',I('settings')||'···','','rtCorner')+'<small>'+dateLabel(selected())+'</small><h1>Отдых</h1>'+btn('restLog',I('plus')+'Запись','','primary')+'</section>'+
   '<div class="rtBlock">'+choice('nap','moon','Дневной сон',sleep())+choice('rtLibrary','book','Медиатека','Кино · Музыка · Книги · Игры')+'</div>'+
   '<div class="rtTiles">'+card('rtList','calendar','Афиша',n?'В планах · '+n:'События и билеты','show')+card('rtList','orbit','Путешествия',plans().some(e=>e.type==='trip')?'В планах · '+plans().filter(e=>e.type==='trip').length:'Маршруты и открытки','trip')+
   card('rtList','horizon','Впечатления','Прогулки и встречи','leisure')+card('restAlbum','star','Воспоминания','Фотоальбомы')+
   card('rtStats','chart','Итоги','Ритм отдыха')+card('rtWins','cup','Достижения','Открыто · '+wins.filter(x=>x.date).length+' / '+wins.length)+'</div>'+feature()
 }
 actions.restLog=()=>modal('Отдых · '+dateLabel(selected()),choice('nap','moon','Дневной сон',sleep())+
  choice('rtLibrary','book','Медиатека','Кино, музыка, книги и игры')+
  choice('rtNew','horizon','Свободное время','Прогулка, встреча, восстановление','leisure')+
  choice('rtNew','calendar','Культурное событие','Концерт, театр, выставка','show')+choice('rtNew','orbit','Поездка','','trip')+
  choice('restAlbum','star','Фотографии')+choice('restFun','grid','Цифровой отдых','Минуты по желанию'))
 actions.rtLibrary=()=>modal('Медиатека',choice('rtMedia','star','Кино и сериалы','В коллекции · '+(get().cinema||[]).length,'films')+
  choice('rtMedia','repeat','Музыка','Треков · '+(get().songs||[]).length,'music')+
  ['book','game'].map(k=>choice('pastList',k==='book'?'book':'grid',kinds[k],'В коллекции · '+media().filter(x=>x.kind===k).length,k)).join('')+feature())
 actions.rtMedia=k=>{actions.tmMode(k);nav('cinema')}
 actions.rtWins=()=>modal('Достижения',milestones(get(),today()).map(x=>'<div class="rtWin '+(x.date?'won':'')+'">'+I(x.date?'star':'orbit')+'<span><b>'+(!x.date&&x.secret?'Скрытое достижение':x.name)+'</b><small>'+(!x.date&&x.secret?'Откроется после находки':x.info)+(x.date?' · '+day(x.date):'')+'</small></span></div>').join('')+btn('nav',I('orbit')+'Нексус','map','quiet fill'))
 const stamp=x=>'<small>'+day(x.date)+(x.time?' · '+E(x.time):'')+'</small><b>'+E(x.title)+'</b><span>'+E(x.place||titles[x.type])+'</span>'
 actions.rtList=k=>{
  const list=events().filter(e=>e.type===k&&(!e.restKind||['show','trip','leisure'].includes(e.restKind)))
  const next=plans().filter(e=>e.type===k).sort((a,b)=>byDate(b,a))
  modal(kinds[k],btn('rtNew','＋ '+titles[k],k,'primary')+
   (next.length?'<h3>В планах</h3>'+next.map(x=>act('rtTicket',stamp(x),'rtTicket',x.id)).join(''):'')+
   (list.length?'<h3>'+(k==='trip'?'Штампы':k==='show'?'Мои билеты':'Воспоминания')+'</h3>'+list.map(x=>act('rtTicket',stamp(x),'rtTicket '+k,x.id)).join(''):'')+
   (!next.length&&!list.length?'<p>'+(k==='leisure'?'Можно оставить только название и дату.':'Будущие события появятся на Горизонте за день до начала.')+'</p>':''))
 }
 actions.rtTicket=id=>{
  const x=plans().find(e=>e.id===id)||events().find(e=>e.id===id),plan=plans().includes(x)
  if(!x)return
  modal(titles[x.type],'<div class="rtTicket '+x.type+'">'+stamp(x)+'</div><p>'+E(x.note||'')+'</p>'+
   (charge(get(),x)?'<p>Расход · '+charge(get(),x).amount+' ₽</p>':'')+
   (plan?(x.date<=today()?btn('rtAttend','Отметить посещение',id,'primary fill'):'<small>На Горизонте за день до события</small>'):
    choice('restAlbum','star','Фотографии','',x.id)+(x.type==='trip'?btn('postcard','Посмотреть открытку',id,'quiet fill'):''))+
   btn('rtChange','Изменить',id,'link')+btn(plan?'rtCancel':'deleteEvent','Удалить',id,'link'))
 }
 actions.postcard=id=>{
  const x=events().find(e=>e.id===id)
  modal('Открытка','<section class="rtPost" style="'+background(Math.floor(+x.date.slice(5,7)%12/3)+'-2')+'"><small>'+day(x.date)+'</small><h2>'+E(x.title)+'</h2>'+E(x.place||'')+'</section><p>'+E(x.note||'')+'</p>'+btn('rtTicket','‹ К поездке',id,'link'))
 }
 actions.rtCancel=id=>modal('Убрать из планов?','Запись исчезнет из афиши и Горизонта.',()=>save(v=>{v.outings=v.outings.filter(x=>x.id!==id)}),'Убрать')
 actions.rtNew=k=>edit(k)
 actions.rtChange=id=>{const x=plans().find(e=>e.id===id)||events().find(e=>e.id===id);if(!x.restKind&&!plans().includes(x))return actions.event(id);edit(x.type,x)}
 actions.rtAttend=id=>{const x=plans().find(e=>e.id===id);edit(x.type,x,true)}
 function edit(k,x={},attend=false){
  const trip=k==='trip',free=k==='leisure',plan=plans().includes(x),paid=charge(get(),x),d=x.date||selected()
  modal(titles[k],field(trip?'Город или маршрут':free?'Название':'Что за событие','title',x.title,'text','required maxlength="90"')+
   (free?select('Вид отдыха','tag',tags,x.tag):field(trip?'Места и события':'Площадка','place',x.place,'text','maxlength="180"'))+
   '<div class="pair">'+field('Дата','date',d,'date','required '+(free||attend||x.id&&!plan?'max="'+today()+'"':''))+field('Время','time',x.time,'time')+'</div>'+
   (!free&&!attend&&(!x.id||plan)?check('plan','Только запланировать',plan):'')+
   notes('Впечатления',x.note)+field('Минуты по желанию','minutes',x.minutes,'number','min="1" max="1440"')+
   '<div id="rtPay">'+field('Расход, ₽ · по желанию','amount',paid?.amount,'number','min="0.01" step=".01" max="1000000000"')+'<div id="rtFree"></div></div>'+
   (paid?'<small>Если очистить сумму, платёж останется в Финансах отдельно.</small>':'')+
   '<small id="rtExplain"></small>',(f,form)=>{
    const pending=f.date>today()||!!f.plan
    const a={id:x.id||uid(),title:f.title.trim(),note:f.note.trim(),time:f.time,date:f.date,place:f.place||'',tag:f.tag||'',type:k}
    if(!a.title)throw Error('Нужно название')
    if(f.minutes)a.minutes=+f.minutes
    if(pending&&f.amount)throw Error('Очисти сумму. Записать расход можно при посещении.')
    save(v=>{
     v.outings=(v.outings||[]).filter(t=>t.id!==a.id)
     if([...v.events.filter(t=>t.aspects[0]==='rest'),...v.outings].some(t=>t.id!==a.id&&t.date===a.date&&t.type===k&&normalize(t.title)===normalize(a.title)&&(t.time||'')===a.time))throw Error('Это уже записано. Проверь дату и время.')
     if(pending){v.outings.push(a);return}
     Object.assign(a,{weight:0,kind:'activity',source:'aeon',restKind:k,aspects:['rest'],created:x.created||new Date().toISOString()})
     const i=v.events.findIndex(t=>t.id===a.id)
     if(i<0)v.events.push(a);else v.events[i]=a
     if(f.costId&&f.amount)throw Error('Выбери существующую трату или введи новую сумму.')
     if(!paid||Number(f.amount)!==paid.amount||paid.date!==a.date)setCost(v,a,{hasCost:!!(f.amount||f.costId),costId:f.costId,costValue:f.amount,costCategory:paid?.category||'Отдых и развлечения',costNote:paid?.note,costImpulse:paid?.impulse})
    },pending?'Добавлено в планы':'Впечатление сохранено')
   })
  const form=document.getElementById('form')
  function refresh(){
   const date=form.elements.date.value,pending=date>today()||form.elements.plan?.checked
   document.getElementById('rtPay').hidden=!!pending&&!form.elements.amount.value
   document.getElementById('rtExplain').textContent=pending?'В планах · без списаний и XP':''
   const freeRows=get().events.filter(e=>freeCost(e)&&e.date===date)
   document.getElementById('rtFree').innerHTML=!paid&&!pending&&freeRows.length?select('Или связать с тратой','costId',[['','Не связывать'],...freeRows.map(e=>[e.id,e.title+' · '+e.amount+' ₽'])],''):''
  }
  form.elements.date.onchange=refresh;if(form.elements.plan)form.elements.plan.onchange=refresh;refresh()
 }
 const states=k=>[['want',k==='book'?'Хочу прочитать':'Хочу сыграть'],['active',k==='book'?'Читаю':'Играю'],['paused','Отложено'],['done',k==='book'?'Прочитано':'Пройдено']]
 const cover=x=>'<span class="rtCover '+x.kind+'">'+(x.cover?'<img alt="" src="'+E(x.cover)+'">':I(x.kind==='book'?'book':'grid'))+'</span>'
 actions.pastList=k=>{
  const rows=media().filter(x=>x.kind===k)
  modal(kinds[k],btn('pastEdit','＋ '+(k==='book'?'Книга':'Игра'),k,'primary')+rows.map(x=>row('pastEdit',cover(x),E(x.title),(x.favorite?'♥ · ':'')+Object.fromEntries(states(k))[x.status]+' · '+E(x.progress||x.genre||'')+(x.rating?' ★ '+x.rating:''),x.id)).join(''))
 }
 actions.pastEdit=id=>{
  const x=media().find(y=>y.id===id)||{kind:id},k=x.kind,book=k==='book'
  modal(book?'Книга':'Игра',field('Название','title',x.title,'text','required maxlength="90"')+field(book?'Автор':'Жанр','genre',x.genre,'text','maxlength="120"')+
   '<div class="pair">'+select('Статус','status',states(k),x.status)+select('Оценка','rating',Array.from({length:11},(_,i)=>[i,i?i+' / 10':'—']),x.rating)+'</div>'+
   field(book?'Где остановилась · страница или %':'Прогресс или кампания','progress',x.progress,'text','maxlength="80"')+
   check('favorite','В любимых',x.favorite)+'<details><summary>Обложка и описание</summary>'+cover(x)+'<input type="file" accept="image/*" name="coverFile">'+notes('Описание',x.description,'description')+'</details>'+
   notes('Впечатления',x.note)+check('log','Записать в Отдых · '+dateLabel(selected()))+
   (book?'<small>Книга остаётся в коллекции. Для учебного чтения используй «Познание» без второй записи.</small>':'')+
   (x.id?btn('pastRemove','Убрать из коллекции',x.id,'link'):''),async(f,form)=>{
    if(form.dataset.busy)return
    form.dataset.busy=1
    try{
     const item={id:x.id||uid(),kind:k,title:f.title.trim(),genre:f.genre.trim(),status:f.status,progress:f.progress,rating:+f.rating,note:f.note,description:f.description,favorite:!!f.favorite,cover:x.cover||''}
     if(!item.title)throw Error('Нужно название')
     if(f.coverFile?.size){
      const url=URL.createObjectURL(f.coverFile),img=new Image()
      try{
       img.src=url;await img.decode()
       const c=document.createElement('canvas'),s=Math.min(1,270/Math.max(img.height,img.width))
       c.width=img.width*s;c.height=img.height*s;c.getContext('2d').drawImage(img,0,0,c.width,c.height)
       item.cover=c.toDataURL('image/jpeg',.72)
      }finally{URL.revokeObjectURL(url)}
     }
     if(!form.isConnected||!form.closest('dialog').open)return
     save(v=>{
      const list=(v.pastimes||[]).filter(y=>y.id!==item.id)
      if(list.some(y=>y.kind===k&&normalize(y.title)===normalize(item.title)&&normalize(y.genre)===normalize(item.genre)))throw Error('В коллекции уже есть такая карточка.')
      v.pastimes=[item,...list]
      if(f.log)logMedia(v,item,k,selected())
     },'Сохранено')
    }catch(e){delete form.dataset.busy;ui.fail(e)}
   })
 }
 actions.pastRemove=id=>modal('Убрать из коллекции?','Записи в Хронике сохранятся.',()=>save(v=>{v.pastimes=v.pastimes.filter(x=>x.id!==id)}),'Убрать')
 function logMedia(v,x,k,date){
  const same=v.events.find(e=>e.date===date&&(e.mediaId===x.id||e.aspects.some(a=>a==='rest'||a==='learn')&&normalize(e.title)===normalize(x.title)))
  if(same){
   if(same.mediaId===x.id){same.finished=x.status==='done';same.note=(x.note||'').slice(0,1000)}
   return
  }
  v.events.push({id:uid(),kind:'activity',type:'leisure',restKind:k,mediaId:x.id,title:x.title.slice(0,90),date,created:new Date().toISOString(),aspects:['rest'],note:(x.note||'').slice(0,1000),finished:x.status==='done',weight:0,source:'aeon'})
 }

 actions.rtStats=(month='')=>{
  month=month||today().slice(0,7)
  const db=get(),filter=x=>x.date.startsWith(month),rows=events().filter(filter),daily=db.days.filter(filter)
  const n=daily.filter(x=>x.nap>0),p=daily.filter(x=>x.distraction==='yes')
  const history=(db.listens||[]).filter(filter),songs=db.songs||[],freq=new Map()
  for(const x of history)freq.set(x.track,(freq.get(x.track)||0)+1)
  const top=[...freq].sort((a,b)=>b[1]-a[1]).slice(0,5)
  const stat=(l,v)=>'<div class="rtWin"><span>'+l+'</span><b>'+v+'</b></div>'
  const views=(db.cinema||[]).flatMap(x=>x.history).filter(d=>d.startsWith(month)).length
  const repeats=(db.cinema||[]).flatMap(x=>x.replays||[]).filter(filter).length
  modal('Итоги отдыха','<input type="month" id="rtMonth" value="'+month+'" max="'+today().slice(0,7)+'">'+
   stat('Дни с впечатлениями',new Set(rows.map(x=>x.date)).size)+stat('Поездки и события',rows.filter(e=>['trip','show'].includes(e.type)).length)+stat('Просмотры с датой',views)+stat('Пересмотры серий',repeats)+stat('Дневной сон',n.reduce((s,x)=>s+x.nap,0)+' мин')+stat('Отвлеклась от планов',p.length+' дн.')+
   btn('restFilm','Воспоминания месяца',month+'-01|'+month+'-31','quiet fill')+
   '<h3>Саундтрек месяца</h3>'+(top.length?'<small>В выгрузке Яндекса · '+history.length+' записей · '+day(history[0].date)+' — '+day(history.at(-1).date)+'</small>'+top.map(([id,n])=>{
    const song=songs.find(t=>t.yandex?.id===id),title=history.find(x=>x.track===id).title
    return song?choice('song','repeat',E(title),E(song.credits)+' · '+n,song.id):stat(E(title),n)
   }).join(''):'<p>Истории воспроизведений за этот месяц пока нет.</p>')+
   stat('Первых лайков в Яндексе',songs.filter(t=>t.yandex&&new Date(Date.parse(t.yandex.likes[0])+10800000).toISOString().startsWith(month)).length))
  document.getElementById('rtMonth').onchange=e=>{if(e.target.value)actions.rtStats(e.target.value)}
 }
 actions.rtPlay=id=>{
  const song=get().songs.find(t=>t.id===id)
  save(v=>logMedia(v,song,'music',selected()),'Музыка учтена за день')
 }
 return {page,reminders,feature,logMedia}
}
