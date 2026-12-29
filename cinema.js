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

// Small, deterministic sleeves. No network, animations or stored image data.
function sleeve(name){
 let seed=2166136261
 for(const c of name)seed=Math.imul(seed^c.codePointAt(0),16777619)>>>0
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const hue=[205,260,226,314,178,38,243,345,193][Math.floor(rand()*9)]
 const x=27+Math.round(rand()*46),y=23+Math.round(rand()*28),r=13+Math.round(rand()*20)
 const eclipse=rand()>.5
 let sky='',land=''
 for(let i=0;i<24;i++)sky+='<circle cx="'+Math.floor(rand()*100)+'" cy="'+Math.floor(rand()*70)+'" r="'+(rand()>.9?1.1:.43)+'"/>'
 for(let i=0;i<4;i++){
  const h=57+i*9,phase=rand()*6
  let d='M0 100'
  for(let j=0;j<=100;j+=2)d+='L'+j+' '+Math.round(h+10*Math.sin(phase+j/18)+rand()*6)
  land+='<path d="'+d+'V100Z" fill="hsl('+hue+' 36% '+(35-9*i)+'%)" opacity=".91"/>'
 }
 return '<svg class="muSky" viewBox="0 0 100 100" aria-hidden="true" style="--h:'+hue+';--x:'+x+'%;--y:'+y+'%"><g fill="#fff">'+sky+'</g><circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="hsl('+hue+' 84% 88%)"/>'+
  (eclipse?'<circle cx="'+(x+3)+'" cy="'+(y-2)+'" r="'+(r-.6)+'" fill="#12152e"/>':'')+
  (rand()>.48?'<ellipse cx="'+x+'" cy="'+y+'" rx="'+(r*1.65)+'" ry="5" transform="rotate(-25 '+x+' '+y+')" stroke="#fffe" fill="none"/>':'')+land+'</svg>'
}
export function artists({I,songs,select,draw,items,actions,btn,act,modal,save,check,field}){
 const norm=s=>s.toLowerCase().trim().replace(/\s+/g,' ')
 const pick=id=>items().find(x=>x.id===id)
 actions.artist=id=>{
  const x=pick(id),related=songs().filter(t=>t.by.includes(id))
  const notes=(name,title)=>'<label>'+title+'<textarea rows="2" maxlength="1500" name="'+name+'">'+E(x?.[name])+'</textarea></label>'
  modal(x?'Исполнитель':'Новый исполнитель','<div class="tmArt" id="artistCover">'+sleeve(x?.name||'AEON')+'</div>'+
   field('Исполнитель или группа','artistName',x?.name||'','text','maxlength="96" required placeholder="Название"')+
   '<div class="tmLove">'+check('favorite','♥  В любимых',x?.favorite)+'</div>'+
   select('Личная десятка','rank',[[0,'Без места'],...Array.from({length:10},(_,i)=>[i+1,(i+1)+' · '+(items().find(a=>a.rank===i+1)?.name||'Свободно')])],x?.rank||0)+
   (related.length?'<details class="tmSynopsis"><summary>В коллекции · '+related.length+'</summary>'+related.map(t=>songRow(t,true)).join('')+'</details>':'')+
   notes('albums','Альбомы')+notes('tracks','Любимые песни')+notes('note','Впечатления')+
   (x&&!related.length?btn('artistRemove','Удалить карточку',id,'link'):''),
   f=>{
    const name=f.artistName.trim()
    if(!name)throw Error('Не указано имя исполнителя.')
    if(items().some(t=>t.id!==id&&norm(t.name)===norm(name)))throw Error('Этот исполнитель уже в медиатеке.')
    const rank=Number(f.rank)
    if(rank&&items().some(t=>t.id!==id&&t.rank===rank))throw Error('Это место занято. Сначала нужно освободить его в карточке исполнителя.')
    const record={rank,id:x?.id||crypto.randomUUID(),name,albums:f.albums.trim(),tracks:f.tracks.trim(),note:f.note.trim(),favorite:!!f.favorite}
    save(v=>{
     v.artists=[record,...(v.artists||[]).filter(t=>t.id!==id)]
     if(x&&x.name!==name)for(const song of v.songs||[]){
      if(song.by.includes(id))song.credits=song.credits.split(', ').map(n=>norm(n)===norm(x.name)?name:n).join(', ')
     }
    },'Исполнитель сохранён')
   })
  const box=document.getElementById('artistCover')
  let timer
  document.querySelector('[name=artistName]').oninput=e=>{
   clearTimeout(timer)
   timer=setTimeout(()=>{if(box.isConnected)box.innerHTML=sleeve(e.target.value.trim()||'AEON')},160)
  }
 }
 actions.artistRemove=id=>modal('Удалить исполнителя?',E(pick(id).name)+btn('artist','Отмена',id,'link'),()=>save(v=>{v.artists=v.artists.filter(t=>t.id!==id)},'Карточка удалена'),'Удалить')
 let mode='artists',query='',limit=18,onlyFav=false,onlyCheck=false
 const signature=(title,credits)=>norm(title)+'\n'+norm(credits)
 function prepare(pack){
  if(pack?.app!=='aeon-music'||pack.version!==1||!Array.isArray(pack.tracks)||!pack.tracks.length||pack.tracks.length>5000)throw Error('Нужен файл музыкальной коллекции AEON в формате JSON.')
  const names=new Map(items().map(x=>[norm(x.name),x.id]))
  const hashes=new Set(songs().map(x=>signature(x.title,x.credits))),known=new Set(songs().map(x=>x.origin))
  const added=[],tracks=[]
  const valid=(s,n)=>typeof s==='string'&&s.trim()&&s.length<=n
  for(const x of pack.tracks){
   if(!valid(x?.title,250)||!valid(x.credits,500)||!Array.isArray(x.artists)||!x.artists.length||x.artists.length>25||!x.artists.every(s=>valid(s,96))||!Number.isSafeInteger(x.positions?.[0])||!Number.isSafeInteger(x.second)||!valid(pack.snapshot,10))throw Error('В файле есть некорректная запись. Изменения не внесены.')
   const origin='Яндекс Музыка · '+pack.snapshot+' · № '+x.positions[0]+' · '+Math.floor(x.second/60)+':'+String(x.second%60).padStart(2,'0')
   const key=signature(x.title,x.credits)
   if(known.has(origin)||hashes.has(key))continue
   const by=x.artists.map(name=>{
    const k=norm(name)
    if(!names.has(k)){
     const id=crypto.randomUUID()
     names.set(k,id);added.push({name:name.trim(),id,albums:'',tracks:'',note:'',favorite:false})
    }
    return names.get(k)
   })
   tracks.push({id:crypto.randomUUID(),title:x.title.trim(),credits:x.credits.trim(),by:[...new Set(by)],origin,review:!!x.review,favorite:false,manualStars:true})
   hashes.add(key);known.add(origin)
  }
  return {added,tracks,skipped:pack.tracks.length-tracks.length}
 }
 actions.musicImport=pack=>{
    const {added,tracks,skipped}=prepare(pack)
    if(!tracks.length)return modal('Музыка','Все треки уже в медиатеке.')
    modal('Яндекс Музыка · Мне нравится','<p>Новых треков · '+tracks.length+'<br>Новых исполнителей · '+added.length+'<br>Уже есть · '+skipped+'<br>К проверке · '+tracks.filter(t=>t.review).length+'</p><p>Песни добавятся без отметки «Любимые». Личная десятка, XP и история дней останутся без изменений.</p>',()=>{
     mode='songs';reset()
     save(v=>{v.artists=[...(v.artists||[]),...added];v.songs=[...(v.songs||[]),...tracks]},'Добавлено треков · '+tracks.length)
    },'Добавить в медиатеку')
 }
 function songRow(t,compact=false){
  const content='<span class="muText"><b>'+E(t.title)+'</b><small>'+E(t.credits)+'</small></span>'+(t.review?'<span class="muReview" aria-label="Проверить">◇</span>':'')
  if(compact)return act('song',content,'songRow',t.id)
  return '<div class="muSong">'+act('song',sleeve(t.credits)+content,'songRow',t.id)+
   '<button type="button" class="muHeart" data-do="musicHeart" data-id="'+E(t.id)+'" aria-label="Любимый трек · '+E(t.title)+'" aria-pressed="'+t.favorite+'"><svg viewBox="0 0 24 24" width="21" height="21"><path d="M12 21C9 18 2 14 2 8.3A5.4 5.4 0 0 1 12 5.4A5.4 5.4 0 0 1 22 8.3C22 14 15 18 12 21Z" stroke="currentColor" stroke-width="1.5"/></svg></button></div>'
 }
 actions.musicHeart=id=>{
  const y=window.scrollY
  save(v=>{
   const t=v.songs.find(s=>s.id===id)
   t.favorite=!t.favorite;t.manualStars=true
  })
  window.scrollTo(0,y)
 }
 actions.song=id=>{
  const x=songs().find(t=>t.id===id)
  modal(x?'Карточка трека':'Новый трек',(x?'<small>'+E(x.origin)+'</small>':'')+
   field('Название','title',x?.title||'','text','required maxlength="250"')+
   field('Исполнители через запятую','credits',x?.credits||'','text','required maxlength="500"')+
   check('favorite','♥ В любимых',x?.favorite??false)+check('review','Требует проверки',x?.review)+
   (x?btn('deleteSong','Удалить трек',id,'link'):''),f=>{
    const title=f.title.trim(),credits=f.credits.trim()
    if(!title||!credits)throw Error('Не указано название или исполнитель.')
    if(songs().some(t=>t.id!==id&&signature(title,credits)===signature(t.title,t.credits)))throw Error('Такой трек уже есть в коллекции.')
    const added=[]
    const by=credits===x?.credits?x.by:credits.split(',').map(s=>s.trim()).filter(Boolean).map(name=>{
     if(name.length>96)throw Error('Слишком длинное имя исполнителя.')
     let a=[...items(),...added].find(t=>norm(t.name)===norm(name))
     if(!a){a={id:crypto.randomUUID(),name,albums:'',tracks:'',note:'',favorite:false};added.push(a)}
     return a.id
    })
    if(!by.length)throw Error('Не указан исполнитель.')
    const row={title,credits,by:[...new Set(by)],id:x?.id||crypto.randomUUID(),favorite:!!f.favorite,manualStars:true,review:!!f.review,origin:x?.origin||'Добавлено вручную'}
    save(v=>{
     v.artists=[...(v.artists||[]),...added]
     v.songs=x?v.songs.map(t=>t.id===id?row:t):[row,...(v.songs||[])]
    },'Трек сохранён')
   })
 }
 actions.deleteSong=id=>modal('Удалить трек?',E(songs().find(t=>t.id===id).title)+btn('song','Отмена',id,'link'),()=>save(v=>{v.songs=v.songs.filter(t=>t.id!==id)},'Трек удалён'),'Удалить')
 function reset(){limit=18;onlyCheck=false;onlyFav=false;query=''}
 actions.musicMode=k=>{mode=k;reset();draw()}
 actions.musicFav=()=>{onlyFav=!onlyFav;limit=18;draw()}
 actions.musicVerify=()=>{onlyCheck=!onlyCheck;limit=18;draw()}
 actions.musicMore=()=>{
  const existing=document.querySelectorAll('#musicResults .tmTile, #musicResults .muSong').length
  limit+=mode==='songs'?50:18
  const grid=document.querySelector('#musicResults .tmGrid, #musicResults .songList')
  const temp=document.createElement('template')
  temp.innerHTML=results(existing)
  grid.append(...temp.content.querySelector('.tmGrid,.songList').children)
  if(!temp.content.querySelector('[data-do=musicMore]'))document.querySelector('[data-do=musicMore]').remove()
 }
 function results(offset=0){
  const q=norm(query)
  let list
  if(mode==='songs'){
   list=songs().filter(t=>(!onlyFav||t.favorite)&&(!onlyCheck||t.review)&&norm(t.title+' '+t.credits).includes(q))
  }else{
   const first=new Map(),counts=new Map(),matches=new Set()
   for(const t of songs())for(const k of t.by){
    if(!first.has(k))first.set(k,t.title)
    counts.set(k,(counts.get(k)||0)+1)
    if(q&&norm(t.title).includes(q))matches.add(k)
   }
   list=items().filter(x=>(mode!=='top'||x.rank)&&(!onlyFav||x.favorite)&&(matches.has(x.id)||norm([x.name,x.tracks,x.albums].join(' ')).includes(q)))
    .map(x=>({...x,preview:first.get(x.id),n:counts.get(x.id)||0})).sort((a,b)=>mode==='top'?a.rank-b.rank:Number(b.favorite)-Number(a.favorite)||b.n-a.n||a.name.localeCompare(b.name,'ru'))
  }
  if(!list.length)return '<p>'+(mode==='top'&&!q?'Места с 1 по 10 выбираются вручную в карточках исполнителей. Количество песен на них не влияет.':'Нет совпадений. Можно изменить фильтр или добавить запись.')+'</p>'
  const row=x=>act('artist',sleeve(x.name)+'<span class="muText"><b>'+(x.rank?'№ '+x.rank+' · ':'')+(x.favorite?'♥ ':'')+E(x.name)+'</b><small>'+E(x.preview||(x.albums||x.tracks).split('\n')[0]||'Карточка исполнителя')+'</small></span><span class="muCount">'+(x.n||'')+'</span>'+I('next'),'tmTile',x.id)
  return (query||onlyFav||onlyCheck?'<small>Найдено · '+list.length+'</small>':'')+'<div class="'+(mode==='songs'?'songList':'tmGrid')+'">'+list.slice(offset,limit).map(mode==='songs'?t=>songRow(t):row).join('')+'</div>'+(list.length>limit?btn('musicMore','Показать ещё','','secondary fill'):'')
 }
 function render(){document.getElementById('musicResults').innerHTML=results()}
 document.addEventListener('input',e=>{
  if(e.target.id!=='tmArtists')return
  query=e.target.value;limit=18;render()
 })
 function page(){
  const tracks=songs(),favorites=tracks.filter(t=>t.favorite).length
  return '<div class="tmHero tmMusic"><span aria-hidden="true" class="muVinyl"></span><div><h1>Музыка</h1><p>Треков · '+tracks.length+' &nbsp; Исполнителей · '+items().length+'</p>'+btn('song',I('plus')+'Трек','','primary')+'</div></div>'+
   '<div class="tmModes">'+[['artists','Исполнители'],['songs','Треки'],['top','Моя десятка']].map(([k,t])=>btn('musicMode',t,k,mode===k?'quiet':'link')).join('')+'</div>'+
   '<input type="search" id="tmArtists" aria-label="Поиск музыки" placeholder="'+(mode==='songs'?'Название или исполнитель':'Исполнитель, альбом, песня')+'" value="'+E(query)+'"><div class="tmTabs muTools">'+
   (mode!=='top'?btn('musicFav','♡ Любимые · '+(mode==='songs'?favorites:items().filter(x=>x.favorite).length),'',onlyFav?'quiet active':'link'):'')+
   (mode==='songs'?btn('musicVerify','◇ Проверить · '+tracks.filter(t=>t.review).length,'',onlyCheck?'quiet active':'link'):btn('artist','+ Исполнитель','','quiet'))+'</div><div id="musicResults">'+results()+'</div>'
 }
 return page
}
