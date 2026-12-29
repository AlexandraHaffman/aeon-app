import {esc as E} from './ui.js'
const authKey='aeon.tmdb.read',states={want:'В планах',watch:'Идёт просмотр',done:'Просмотрено'}
const credits='<footer class="tmCredit"><a href="https://www.themoviedb.org/" target="_blank" rel="noopener noreferrer"><img width="78" alt="TMDB" src="https://www.themoviedb.org/assets/2/v4/logos/v2/blue_short-8e7b30f73a4020692ccca9c88bafe5dcb6f8a62a4c6bc55cd9ba82bb2cd95f6c.svg"></a> Данные и изображения · TMDB<br>This product uses the TMDB API but is not endorsed or certified by TMDB.</footer>'
const tv=x=>x.id.startsWith('tv-')
const type=x=>tv(x)?'Сериал':'Фильм'
const caption=x=>[type(x),x.year].filter(Boolean).join(' · ')
function token(){try{return sessionStorage.getItem(authKey)||localStorage.getItem(authKey)||''}catch{return ''}}
async function request(path,params={},key=token()){
 const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),15000)
 try{
  const url=new URL('https://api.themoviedb.org/3/'+path)
  url.search=new URLSearchParams({language:'ru-RU',...params})
  const res=await fetch(url,{headers:{Authorization:'Bearer '+key},cache:'no-store',redirect:'error',signal:abort.signal})
  if(!res.ok)throw Error(res.status===401?'Неверный токен. Для доступа нужен API Read Access Token.':res.status===429?'Слишком много запросов. Повторная попытка возможна через минуту.':'TMDB не ответил · '+res.status)
  return await res.json()
 }catch(e){throw Error(e.name==='Error'?e.message:'Нет связи с TMDB. Для повторной попытки нужно подключение к интернету.')}
 finally{clearTimeout(timer)}
}
const picture=(path,wide=false)=>/^\/[\w.-]+\.(jpg|png|webp)$/i.test(path)?'<img loading="lazy" alt="" referrerpolicy="no-referrer" src="https://image.tmdb.org/t/p/'+(wide?'w780':'w342')+path+'">':''
const poster=x=>'<span class="tmPoster">'+picture(x.poster)+(x.favorite?'<i aria-label="Любимое">♥</i>':'')+(x.rating?'<b>★ '+x.rating+'</b>':'')+'</span>'
function basic(x,kind){
 return {id:kind+'-'+x.id,title:x.title||x.name||x.original_title||x.original_name||'Без названия',original:x.original_title||x.original_name||'',year:(x.release_date||x.first_air_date||'').slice(0,4),poster:x.poster_path||'',backdrop:x.backdrop_path||''}
}
function details(x,kind){
 const names=list=>(list||[]).map(v=>v.name).join(', ')
 const makers=kind==='movie'?x.credits?.crew?.filter(p=>p.job==='Director'):x.created_by
 return {...basic(x,kind),genres:names(x.genres),overview:(x.overview||'').slice(0,4000),
  info:[kind==='tv'?(x.number_of_seasons?'Сезонов · '+x.number_of_seasons+' / Серий · '+x.number_of_episodes:''):x.runtime?x.runtime+' мин':'',names(makers)].filter(Boolean).join(' · '),
  cast:names(x.credits?.cast?.slice(0,5)),score:x.vote_count?x.vote_average.toFixed(1):'',
  status:'want',rating:0,note:'',collection:'',progress:'',history:[]}
}
export function cinema({music,actions,items,modal,save,btn,act,I,field,select,check,today,draw,close,toast}){
 let sound=false
 actions.tmMode=k=>{sound=k==='music';draw()}
 let filter='all',query='',hits=[]
 document.getElementById('sheet').addEventListener('close',()=>{
  const secret=document.querySelector('#form [name=tmSecret]')
  if(secret)secret.value=''
 })
 const find=id=>items().find(x=>x.id===id)
 const card=x=>act('tmOpen',poster(x)+'<strong>'+E(x.title)+'</strong><small>'+E([x.year,x.progress||states[x.status]].filter(Boolean).join(' · '))+'</small>','tmTile',x.id)
 function preview(){
  const list=items().slice(0,3)
  return act('nav','<span><b>Медиатека</b><small>'+('Кино · Сериалы · Музыка')+'</small></span><span class="tmFan">'+list.map(poster).join('')+'</span>'+I('next'),'tmPreview','cinema')
 }
 function page(){
  const tabs='<div class="tmModes">'+btn('tmMode','Кино и сериалы','films',sound?'link':'quiet')+btn('tmMode','Музыка','music',sound?'quiet':'link')+'</div>'
  if(sound)return '<section class="tmPage">'+btn('area',I('back')+'Отдых','rest','link')+tabs+music()+'</section>'
  const list=items(),views=list.reduce((n,x)=>n+x.history.length,0)
  const filtered=list.filter(x=>filter==='all'||filter==='heart'&&x.favorite||filter===x.status||filter===(tv(x)?'tv':'movie'))
  return '<section class="tmPage"><div class="line">'+btn('area',I('back')+'Отдых','rest','link')+btn('tmSetup','TMDB · '+(token()?'Настройки':'Подключить'),'','quiet')+'</div>'+tabs+
   '<div class="tmHero">'+picture(list[0]?.backdrop,true)+'<div><h1>Медиатека</h1><p>'+(list.length?'В коллекции · '+list.length+' &nbsp; Просмотров · '+views:'Фильмы и сериалы')+'</p>'+btn('tmSearch',I('plus')+'Добавить','','primary')+'</div></div>'+
   '<div class="tmTabs">'+Object.entries({all:'Все',heart:'♥ Любимые',...states,movie:'Фильмы',tv:'Сериалы'}).map(([k,s])=>btn('tmFilter',s,k,k===filter?'quiet active':'link')).join('')+'</div>'+
   (list.length?'<input type="search" id="tmLocal" placeholder="Название, подборка, жанр" aria-label="Поиск в медиатеке">':'')+
   '<div class="tmGrid">'+filtered.map(card).join('')+'</div><p id="tmEmpty" '+(filtered.length?'hidden':'')+'>'+(list.length?'Здесь пока нет совпадений.':'Фильмы и сериалы можно добавить через поиск.')+'</p>'+credits+'</section>'
 }
 document.addEventListener('input',e=>{
  if(e.target.id!=='tmLocal')return
  const q=e.target.value.toLowerCase().trim()
  document.querySelectorAll('.tmGrid button').forEach(b=>{
   const x=find(b.dataset.id)
   b.hidden=![x.title,x.original,x.collection,x.genres,x.cast].join(' ').toLowerCase().includes(q)
  })
  document.querySelector('#tmEmpty').hidden=!!document.querySelector('.tmGrid button:not([hidden])')
 })
 document.addEventListener('error',e=>{
  if(e.target.matches?.('.tmPoster img,.tmHero img,.tmDetail>img,.tmCredit img'))e.target.remove()
 },true)
 actions.tmFilter=k=>{filter=k;draw();document.querySelector('.tmTabs .active')?.scrollIntoView({block:'nearest',inline:'nearest'})}
 const feedback=()=>'<p id="tmMessage" role="status"></p>'
 async function run(job,then){
  const m=document.getElementById('tmMessage')
  if(!m||m.dataset.busy)return
  m.dataset.busy=1;m.textContent='Запрос к TMDB…'
  try{
   const result=await job()
   if(m.isConnected&&document.getElementById('sheet').open){m.textContent='';then(result)}
  }catch(e){m.textContent=e.message}
  finally{delete m.dataset.busy}
 }
 actions.tmSetup=()=>{
  modal('Подключение TMDB','<p>Для подключения нужен <b>API Read Access Token</b> из <a href="https://www.themoviedb.org/settings/api" target="_blank" rel="noopener noreferrer">настроек TMDB</a>.</p>'+
   field('Токен доступа','tmSecret','','password','required autocomplete="off" autocapitalize="none" spellcheck="false"')+
   check('remember','Запомнить в этом браузере')+
   '<small>По умолчанию действует в этой вкладке. Сохранённый токен доступен скриптам этого домена. В копию журнала он не входит. Поиск отправляет в TMDB только запрос и параметры каталога.</small>'+
   (token()?btn('tmForget','Отключить TMDB','','link'):'')+feedback()+credits,f=>{
    const key=f.tmSecret.trim().replace(/^Bearer\s+/i,'')
    if(!/^[\w.-]{40,}$/.test(key))throw Error('Нужен длинный токен для чтения.')
    run(()=>request('authentication',{},key),r=>{
     if(!r.success)throw Error('TMDB не подтвердил доступ.')
     const target=f.remember?localStorage:sessionStorage
     target.setItem(authKey,key)
     ;(f.remember?sessionStorage:localStorage).removeItem(authKey)
     draw();actions.tmSearch()
    })
   },'Проверить и подключить')
 }
 actions.tmForget=()=>{
  localStorage.removeItem(authKey);sessionStorage.removeItem(authKey)
  close();draw();toast('Токен удалён из этого браузера и вкладки')
 }
 function showHits(){
  const box=document.getElementById('tmHits')
  box.innerHTML=hits.map(x=>act('tmOpen',poster(x)+'<span>'+E(x.title)+'<small>'+E(caption(x))+(find(x.id)?' · В коллекции':'')+'</small></span>','tmHit',x.id)).join('')||'<p>Ничего не найдено. Можно искать по оригинальному названию.</p>'
 }
 actions.tmSearch=()=>{
  if(!token())return actions.tmSetup()
  modal('Поиск в TMDB','<div class="tmSearch"><input name="query" aria-label="Название фильма или сериала" type="search" required maxlength="150" placeholder="Фильм или сериал" value="'+E(query)+'"><button class="primary" type="submit">Найти</button></div>'+feedback()+'<div id="tmHits"></div>',f=>{
   const q=f.query.trim()
   if(!q)return
   run(()=>request('search/multi',{query:q,include_adult:'false'}),r=>{
    query=q;hits=r.results.filter(x=>['movie','tv'].includes(x.media_type)).map(x=>basic(x,x.media_type));showHits()
   })
  })
  document.querySelector('#form>button[type=submit]').remove()
  if(hits.length)showHits()
 }
 actions.tmOpen=id=>{
  const old=find(id)
  if(old)return edit(old)
  if(!hits.some(x=>x.id===id)||!/^(movie|tv)-\d+$/.test(id))return
  const [kind,n]=id.split('-')
  run(()=>request(kind+'/'+n,{append_to_response:'credits'}),x=>edit(details(x,kind)))
 }
 function edit(x){
  const old=!!find(x.id),history=[...x.history]
  modal(old?'В медиатеке':'В коллекцию',(old?'':btn('tmSearch',I('back')+'Результаты поиска','','link'))+
   '<div class="tmDetail">'+picture(x.backdrop,true)+poster(x)+'<div><small>'+E(caption(x))+(x.score?' · TMDB '+E(x.score):'')+'</small><h2>'+E(x.title)+'</h2><small>'+E(x.original!==x.title?x.original:'')+'</small></div></div>'+
   '<p>'+E(x.genres)+'</p><small>'+E(x.info)+'</small>'+
   '<details class="tmSynopsis"><summary>О фильме или сериале</summary><p>'+E(x.overview||'Описание на русском пока недоступно.')+'</p><small>'+E(x.cast)+'</small></details>'+
   '<div class="pair">'+select('Статус','status',Object.entries(states),x.status)+select('Личная оценка','rating',[[0,'—'],...Array.from({length:10},(_,i)=>[10-i,(10-i)+' / 10'])],x.rating)+'</div>'+
   '<div class="tmLove">'+check('favorite','♥  В любимых',x.favorite)+'</div>'+
   (tv(x)?field('Последняя серия','progress',x.progress,'text','maxlength="50" placeholder="Сезон 2, серия 5"'):'')+
   '<div id="tmDates"></div>'+btn('tmDate',I('plus')+'Дата просмотра (по желанию)','','link')+
   field('Подборка','collection',x.collection,'text','maxlength="80" placeholder="Например, космическая фантастика"')+
   '<label>Впечатления<textarea name="note" maxlength="2000">'+E(x.note)+'</textarea></label>'+
   (old?btn('tmRemove','Убрать из медиатеки',x.id,'link'):''),
   (f,form)=>{
    const dates=[...form.querySelectorAll('[name=viewDate]')].map(i=>i.value).sort()
    if(new Set(dates).size!==dates.length)throw Error('Эта дата уже есть в истории.')
    const row={...x,favorite:!!f.favorite,status:f.status,rating:+f.rating,note:f.note.trim(),collection:f.collection.trim(),progress:f.progress?.trim()||'',history:dates}
    filter='all'
    save(v=>{v.cinema=[row,...(v.cinema||[]).filter(i=>i.id!==x.id)]},old?'Карточка обновлена':'Добавлено в медиатеку')
   },old?'Сохранить':'Добавить в медиатеку')
  const form=document.getElementById('form'),box=form.querySelector('#tmDates')
  function addDate(date){
   box.insertAdjacentHTML('beforeend','<div class="tmDate">'+field('Дата просмотра','viewDate',date,'date','required max="'+today()+'"')+'<button type="button" aria-label="Убрать дату">×</button></div>')
   const row=box.lastElementChild
   row.querySelector('button').onclick=()=>row.remove()
  }
  history.forEach(addDate)
  actions.tmDate=()=>addDate(today())
 }
 actions.tmRemove=id=>{
  const x=find(id)
  modal('Убрать из медиатеки?', '<p>«'+E(x.title)+'» и история просмотров будут удалены.</p>'+btn('tmOpen','Отмена',id,'link'),()=>save(v=>{v.cinema=v.cinema.filter(i=>i.id!==id)},'Карточка удалена'),'Удалить')
 }
 return {page,preview}
}

// Deterministic line art, generated locally from the artist's name.
function sleeve(name){
 let seed=13
 for(const ch of name)seed=(Math.imul(seed,31)+ch.codePointAt(0))>>>0
 const n=3+seed%7,phase=seed%103,h=192+seed%107
 let lines=''
 for(let j=0;j<16;j++){
  let d=''
  for(let i=0;i<121;i++){
   const a=i*Math.PI/60
   const radius=51+j*1.85+12*Math.cos(n*a+phase+j*.13)+6*Math.sin(a*3-j*.21)
   d+=(i?'L':'M')+(100+radius*Math.cos(a)).toFixed(1)+' '+(100+radius*Math.sin(a)).toFixed(1)
  }
  lines+='<path stroke="hsl('+(h+j*2)+' 88% '+(66+j)+'%)" d="'+d+'Z"/>'
 }
 return '<svg aria-hidden="true" viewBox="0 0 200 200" class="tmSleeve" style="--h:'+h+'"><g stroke-width=".8" fill="none" opacity=".8">'+lines+'</g><circle cx="100" cy="100" r="26" fill="none" stroke="#fff6" stroke-width=".65"/><path fill="#f3f7ff" d="M100 79Q101 98 114 100Q101 102 100 121Q99 102 86 100Q99 98 100 79"/></svg>'
}
export function artists({I,items,actions,btn,act,modal,save,check,field}){
 const norm=s=>s.toLowerCase().trim().replace(/\s+/g,' ')
 const pick=id=>items().find(x=>x.id===id)
 actions.artist=id=>{
  const x=pick(id)
  const notes=(name,title)=>'<label>'+title+'<textarea rows="2" maxlength="1500" name="'+name+'">'+E(x?.[name])+'</textarea></label>'
  modal(x?'Исполнитель':'Новый исполнитель','<div class="tmArt" id="artistCover">'+sleeve(x?.name||'AEON')+'</div>'+
   field('Исполнитель или группа','artistName',x?.name||'','text','maxlength="96" required placeholder="Название"')+
   '<div class="tmLove">'+check('favorite','♥  В любимых',x?.favorite)+'</div>'+
   notes('albums','Альбомы')+notes('tracks','Любимые песни')+notes('note','Впечатления')+
   (x?btn('artistRemove','Удалить карточку',id,'link'):''),
   f=>{
    const name=f.artistName.trim()
    if(!name)throw Error('Не указано имя исполнителя.')
    if(items().some(t=>t.id!==id&&norm(t.name)===norm(name)))throw Error('Этот исполнитель уже в медиатеке.')
    const record={id:x?.id||crypto.randomUUID(),name,albums:f.albums.trim(),tracks:f.tracks.trim(),note:f.note.trim(),favorite:!!f.favorite}
    save(v=>{v.artists=[record,...(v.artists||[]).filter(t=>t.id!==id)]},'Исполнитель сохранён')
   })
  const box=document.getElementById('artistCover')
  let timer
  document.querySelector('[name=artistName]').oninput=e=>{
   clearTimeout(timer)
   timer=setTimeout(()=>{if(box.isConnected)box.innerHTML=sleeve(e.target.value.trim()||'AEON')},160)
  }
 }
 actions.artistRemove=id=>modal('Удалить исполнителя?',E(pick(id).name)+btn('artist','Отмена',id,'link'),()=>save(v=>{v.artists=v.artists.filter(t=>t.id!==id)},'Карточка удалена'),'Удалить')
 function page(){
  const list=[...items()].sort((a,b)=>Number(b.favorite)-Number(a.favorite)||a.name.localeCompare(b.name,'ru'))
  return '<div class="tmHero tmMusic">'+sleeve(list[0]?.name||'AEON')+'<div><h1>Музыка</h1><p>Исполнителей · '+list.length+'</p>'+btn('artist',I('plus')+'Исполнитель','','primary')+'</div></div>'+
   (list.length?'<input type="search" style="margin-top:18px" id="tmArtists" aria-label="Поиск музыки" placeholder="Исполнитель, альбом, песня">':'<p>Для начала достаточно названия группы или имени исполнителя. ЭОН создаст обложку прямо на устройстве.</p>')+
   '<div class="tmGrid">'+list.map(x=>act('artist','<span class="tmArt">'+sleeve(x.name)+'</span><strong>'+(x.favorite?'♥ ':'')+E(x.name)+'</strong><small>'+E((x.albums||x.tracks).split('\n')[0].slice(0,60))+'</small>','tmTile',x.id)).join('')+'</div>'
 }
 document.addEventListener('input',e=>{
  if(e.target.id!=='tmArtists')return
  const q=norm(e.target.value)
  document.querySelectorAll('.tmGrid button').forEach(b=>{
   const x=pick(b.dataset.id)
   b.hidden=!norm([x.name,x.albums,x.tracks].join(' ')).includes(q)
  })
 })
 return page
}
