import {countEpisodes,suggestions} from './rest-core.js'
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
 return {...basic(x,kind),seasons:kind==='tv'?seasonSizes(x):undefined,genres:names(x.genres),overview:(x.overview||'').slice(0,4000),
  info:[kind==='tv'?(x.number_of_seasons?'Сезонов · '+x.number_of_seasons+' / Серий · '+x.number_of_episodes:''):x.runtime?x.runtime+' мин':'',names(makers)].filter(Boolean).join(' · '),
  cast:names(x.credits?.cast?.slice(0,5)),score:x.vote_count?x.vote_average.toFixed(1):'',
  status:'want',rating:0,note:'',collection:'',progress:'',history:[]}
}
function seasonSizes(x){
 const list=[]
 for(const s of x.seasons||[])if(s.season_number>0)list[s.season_number-1]=s.episode_count
 return Array.from(list,n=>Number.isInteger(n)?n:0)
}
export function cinema({logMedia,music,actions,items,modal,save,btn,act,I,field,select,check,today,draw,close,toast}){
 let sound=false
 actions.tmMode=k=>{sound=k==='music';draw()}
 let query='',hits=[]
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
  const picks=suggestions(items()),list=items(),views=list.reduce((n,x)=>n+x.history.length,0)
  return '<section class="tmPage"><div class="line">'+btn('area',I('back')+'Отдых','rest','link')+btn('tmSetup','TMDB · '+(token()?'Настройки':'Подключить'),'','quiet')+'</div>'+tabs+
   '<div class="tmHero">'+picture(list[0]?.backdrop,true)+'<div><h1>Медиатека</h1><p>'+(list.length?'В коллекции · '+list.length+' &nbsp; Просмотров · '+views:'Фильмы и сериалы')+'</p>'+btn('tmSearch',I('plus')+'Добавить','','primary')+'</div></div>'+
   (picks.length?'<h3>На вечер · из твоих планов</h3><div class="tmGrid rtPicks">'+picks.map(t=>card(t.x)).join('')+'</div>':'')+
   (list.length?'<div class="tmBar"><select aria-label="Формат" id="tmKind"><option value="">Все виды</option><option value="movie">Фильмы</option><option value="tv">Сериалы</option></select>'+
    '<select aria-label="Статус просмотра" id="tmStatus"><option value="">Все статусы</option>'+Object.entries(states).map(([k,t])=>'<option value="'+k+'">'+t+'</option>').join('')+'</select>'+
    '<button type="button" aria-label="Только любимые" aria-pressed="false" data-do="tmFilter">♡</button></div>'+
    '<input type="search" id="tmLocal" placeholder="Название, подборка, жанр" aria-label="Поиск в медиатеке">'+
    '<div class="tmGrid">'+list.map(card).join('')+'</div><p id="tmEmpty" hidden>Нет совпадений</p>':'')+'</section>'
 }
 function refine(){
  const local=document.getElementById('tmLocal')
  if(!local)return
  const q=local.value.toLowerCase().trim(),kind=document.getElementById('tmKind').value,status=document.getElementById('tmStatus').value
  const fav=document.querySelector('.tmBar button').getAttribute('aria-pressed')==='true'
  document.querySelectorAll('.tmGrid:not(.rtPicks) button').forEach(b=>{
   const x=find(b.dataset.id)
   b.hidden=!!((fav&&!x.favorite)||(kind&&kind!==(tv(x)?'tv':'movie'))||(status&&status!==x.status)||![x.title,x.original,x.collection,x.genres,x.cast].join(' ').toLowerCase().includes(q))
  })
  document.querySelector('#tmEmpty').hidden=!!document.querySelector('.tmGrid:not(.rtPicks) button:not([hidden])')
 }
 document.addEventListener('input',e=>{if(e.target.id==='tmLocal')refine()})
 document.addEventListener('change',e=>{if(e.target.matches('.tmBar select'))refine()})
 document.addEventListener('error',e=>{
  if(e.target.matches?.('.tmPoster img,.tmHero img,.tmDetail>img,.tmCredit img'))e.target.remove()
 },true)
 actions.tmFilter=()=>{
  const b=document.querySelector('.tmBar button'),on=b.getAttribute('aria-pressed')!=='true'
  b.setAttribute('aria-pressed',String(on));b.textContent=on?'♥':'♡';refine()
 }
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
  let counts=x.seasons||[],replays=[...(x.replays||[])]
  const prev=x.progress?.match(/(\d+)\D+(\d+)/)
  const nums=(a,b,s,e)=>'<div class="pair">'+field('Сезон',a,s||'','number','min="1" max="999"')+field('Серия',b,e||'','number','min="1" max="99999"')+'</div>'
  modal(old?'В медиатеке':'В коллекцию',(old?'':btn('tmSearch',I('back')+'Результаты поиска','','link'))+
   '<div class="tmDetail">'+picture(x.backdrop,true)+poster(x)+'<div><small>'+E(caption(x))+(x.score?' · TMDB '+E(x.score):'')+'</small><h2>'+E(x.title)+'</h2><small>'+E(x.original!==x.title?x.original:'')+'</small></div></div>'+
   '<p>'+E(x.genres)+'</p><small>'+E(x.info)+'</small>'+
   '<details class="tmSynopsis"><summary>О фильме или сериале</summary><p>'+E(x.overview||'Описание на русском пока недоступно.')+'</p><small>'+E(x.cast)+'</small></details>'+
   '<div class="pair">'+select('Статус','status',Object.entries(states),x.status)+select('Личная оценка','rating',[[0,'—'],...Array.from({length:10},(_,i)=>[10-i,(10-i)+' / 10'])],x.rating)+'</div>'+
   '<div class="tmLove">'+check('favorite','♥  В любимых',x.favorite)+'</div>'+
   (tv(x)?'<h3>Последняя просмотренная серия</h3>'+nums('season','episode',prev?.[1],prev?.[2])+
   '<small id="rtCount"></small>'+(!prev&&x.progress?'<p>'+E(x.progress)+'</p>':'')+
   btn('rtSeasons','Обновить сезоны из TMDB','','link')+feedback()+
   '<details id="rtRepeat"><summary>Пересмотры · '+replays.length+'</summary><div id="rtReplays"></div>'+nums('repeatS','repeatE')+
   field('Дата пересмотра','repeatDay',today(),'date','max="'+today()+'"')+btn('addReplay','＋ Сохранить пересмотр','','quiet')+'</details>':'')+
   check('restToday','Записать в Отдых за сегодня')+
   '<div id="tmDates"></div>'+btn('tmDate',I('plus')+'Дата просмотра (по желанию)','','link')+
   field('Подборка','collection',x.collection,'text','maxlength="80" placeholder="Например, космическая фантастика"')+
   '<label>Впечатления<textarea name="note" maxlength="2000">'+E(x.note)+'</textarea></label>'+
   (old?btn('tmRemove','Убрать из медиатеки',x.id,'link'):''),
   (f,form)=>{
    const dates=[...form.querySelectorAll('[name=viewDate]')].map(i=>i.value).sort()
    if(new Set(dates).size!==dates.length)throw Error('Эта дата уже есть в истории.')
    const row={...x,favorite:!!f.favorite,status:f.status,rating:+f.rating,note:f.note.trim(),collection:f.collection.trim(),progress:f.progress?.trim()||'',history:dates}
    if(tv(x)){
     row.seasons=counts;row.replays=replays
     if(f.season||f.episode){
      if(!f.season||!f.episode)throw Error('Укажи сезон и серию вместе.')
      row.progress='Сезон '+f.season+', серия '+f.episode
      if(counts.length)row.episodesSeen=countEpisodes(counts,+f.season,+f.episode)
     }else{
      row.progress=prev?'':x.progress;delete row.episodesSeen
     }
    }
    if(tv(x)&&row.episodesSeen&&row.episodesSeen===counts.reduce((s,n)=>s+n,0))row.status='done'
    else if(tv(x)&&row.episodesSeen&&row.status==='want')row.status='watch'
    if(f.restToday&&!row.history.includes(today()))row.history.push(today())
    save(v=>{if(f.restToday)logMedia(v,row,tv(x)?'series':'movie',today());v.cinema=[row,...(v.cinema||[]).filter(i=>i.id!==x.id)]},old?'Карточка обновлена':'Добавлено в медиатеку')
   },old?'Сохранить':'Добавить в медиатеку')
  const form=document.getElementById('form'),box=form.querySelector('#tmDates')
  if(tv(x)){
   const el=form.elements,h=form.querySelector('#rtCount')
   const update=()=>{
    try{
     const total=counts.reduce((s,n)=>s+n,0)
     h.textContent=!total?'Для подсчёта обнови сезоны':(el.season.value||el.episode.value?countEpisodes(counts,+el.season.value,+el.episode.value):el.status.value==='done'?total:0)+' из '+total+' серий · без спецвыпусков'
    }catch(e){h.textContent=e.message}
   }
   el.episode.oninput=el.season.oninput=el.status.onchange=update;update()
   actions.rtSeasons=()=>run(()=>request('tv/'+x.id.slice(3)),data=>{counts=seasonSizes(data);update()})
   if(old&&token()&&!counts.length)actions.rtSeasons()
   const render=()=>{
    form.querySelector('#rtRepeat summary').textContent='Пересмотры · '+replays.length
    form.querySelector('#rtReplays').innerHTML=replays.map((r,i)=>btn('rmReplay',r.s+' × '+r.e+' · '+E(r.date)+' ×',String(i),'link')).join('')
   }
   actions.rmReplay=i=>{replays.splice(+i,1);render()}
   actions.addReplay=()=>{
    const s=+el.repeatS.value,e=+el.repeatE.value,date=el.repeatDay.value
    if(!date||date>today()||!Number.isInteger(s)||!Number.isInteger(e)||s<1||e<1)throw Error('Укажи сезон, серию и дату.')
    if(counts.length)countEpisodes(counts,s,e)
    if(!replays.some(r=>r.s===s&&r.e===e&&r.date===date))replays.push({s,e,date})
    el.repeatS.value=el.repeatE.value='';render()
   }
   render()
  }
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

// Fixed seed per artist. Render only visible batches, with a bounded in-memory cache.
const prints=new Map()
function sleeve(name,rank=0,large=false){
 const key=rank+'|'+large+'|'+name
 if(prints.has(key))return prints.get(key)
 let seed=2166136261
 for(const c of name.toLowerCase().trim())seed=Math.imul(seed^c.codePointAt(0),16777619)>>>0
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const kind=rank?[0,1,2,3,4,5,6,7,8,9,17,14][rank-1]:seed%24
 const hue=rank?(rank===1?39:rank===2?223:239+6*Math.sin(rank*4)):[182,195,219,245,268,292,326,352,25,40][Math.floor(rand()*10)]
 const canvas=document.createElement('canvas'),s=rank?480:large?320:132
 canvas.width=canvas.height=s
 const c=canvas.getContext('2d'),tau=Math.PI*2
 c.scale(s/100,s/100)
 const ink='#06091c',tone=(l,d=0,a=1)=>rank
  ? 'hsla('+(rank===1&&l<45?234:hue+d*.16)+','+(rank===1?48:42)+'%,'+(l<45?l*.7:l*.97)+'%,'+a+')'
  : 'hsla('+(hue+d)+',85%,'+l+'%,'+a+')'
 function grad(g,...p){p.forEach((v,i)=>g.addColorStop(i/(p.length-1),v));return g}
 function disc(x,y,r,f){c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
 function glow(x,y,r,d=0,a=.6){disc(x,y,r,grad(c.createRadialGradient(x,y,0,x,y,r),tone(82,d,a),tone(55,d,a*.36),tone(40,d,0)))}
 function line(points,color,w=.5){c.beginPath();for(const [x,y] of points)c.lineTo(x,y);c.strokeStyle=color;c.lineWidth=w;c.stroke()}
 function star(x,y,r){if(rank)r*=.58;glow(x,y,r*3);line([[x-r,y],[x+r,y]],'#fff9',r*.09);line([[x,y-r*1.5],[x,y+r*1.5]],'#fff9',r*.09);disc(x,y,r*.2,'white')}
 const x=38+rand()*24,y=34+rand()*12,tilt=(rand()-.5)*1.3
 c.fillStyle=grad(c.createLinearGradient(0,0,25,100),ink,tone(22),tone(10,36));c.fillRect(0,0,100,100)
 for(let i=0;i<8;i++)glow(rand()*100,rand()*100,10+rand()*50,rand()*80-40,.21)
 for(let i=0;i<(rank?640:135);i++)disc(rand()*100,rand()*100,.06+rand()**5*.6,'#ffffffaa')
 for(let i=0;i<4;i++)star(rand()*100,rand()*100,1+rand()*2)
 function planet(a,b,r,ring=false){
  glow(a,b,r*1.8)
  disc(a,b,r,grad(c.createLinearGradient(a-r*.6,b-r*.8,a+r*.6,b+r*.8),tone(95),tone(50),tone(17,hue<60?-24:35),ink,ink))
  c.save();c.translate(a,b);c.rotate(-.43+tilt*.3)
  if(ring)for(let i=0;i<22;i++){
   c.beginPath();c.ellipse(0,0,r*(1.4+i*.035),r*(.25+i*.009),0,-.12,3.26);c.strokeStyle=tone(i%4?81:98,0,rand()*.85);c.lineWidth=.85;c.stroke()
  }
  c.restore()
 }
 function hills(base){
  for(let j=0;j<4;j++){
   c.beginPath();c.moveTo(0,100);let z=0
   for(let i=0;i<=100;i++){z=z*.83+rand()*3-1.5;c.lineTo(i,base+j*8+z+7*Math.sin(i/15+j+tilt))}
   c.lineTo(100,100);c.fillStyle=tone(25-j*7,20,.94);c.fill()
  }
 }
 c.save()
 switch(kind){
 case 0:case 10:case 11:
  planet(x,49,kind===11?35:23,kind!==11)
  if(kind===10)hills(72)
  else {planet(76,73,6);star(28,27,6)}
  break
 case 1:case 12:case 13:{
  c.translate(50,50);c.rotate(tilt-.5);c.scale(1,kind===12?.93:.55)
  glow(0,0,60)
  for(let i=0;i<(rank?5800:1700);i++){
   const r=rand()**1.5*56,t=r*.09+(i%3)*tau/3+rand()**2*1.8
   disc(Math.cos(t)*r,Math.sin(t)*r,rand()*.88,tone(95-r*.7,i%2?34:-14,rand()*.86))
  }
  glow(0,0,19);disc(0,0,kind===13?13:4,kind===13?ink:'white');break}
 case 2:case 14:case 15:
  glow(x,y,49);disc(x,y,29,tone(94));disc(x+(kind===14?12:2),y-2,28,ink);star(x-21,y+19,7)
  if(kind===15)hills(62)
  else for(let j=0;j<100;j++){const v=65+rand()*35,w=rand()**2*25;line([[x-w+rand()*6,v],[x+w,v]],tone(83,0,rand()*.6),.5)}
  break
 case 3:case 16:
  for(let j=0;j<3;j++)for(let i=0;i<101;i+=.25){
   const b=39+13*Math.sin(i*.065+tilt+j*.65)+j*7
   line([[i,b-36],[i,b]],grad(c.createLinearGradient(0,b-36,0,b),tone(55,0,0),tone(72,40*j,.12+.07*Math.sin(i*.22)+rand()*.05)),1.1)
  }
  if(kind===16)planet(68,31,13)
  hills(63);break
 case 4:case 17:case 18:
  for(let i=0;i<13;i++){
   const a=i?rand()*100:38,b=i?rand()*66:53
   line([[a,b],[a+65,b-50]],grad(c.createLinearGradient(a,b,a+65,b-50),'white',tone(68),tone(45,0,0)),i?.55:3)
   star(a,b,i?1.4:9)
  }
  if(kind===17)planet(63,117,57)
  else if(kind===18)hills(65)
  break
 case 5:case 19:
  planet(45,123,72);star(47,51,13)
  if(kind===19)planet(68,24,14,true)
  else for(let i=0;i<3;i++)planet(25+i*21,27,4+i*2)
  break
 case 6:case 20:
  glow(50,50,59)
  for(let i=0;i<210;i++){
   const t=i*.03,r=24+Math.sin(t*5+tilt)*5+rand()*12
   glow(50+r*Math.cos(t),50+r*Math.sin(t),rand()*16,Math.sin(t)*38,.28)
  }
  if(kind===20)disc(50,50,21,ink)
  else star(50,50,11)
  break
 case 7:case 21:
  for(let j=0;j<39;j++)line(Array.from({length:51},(_,i)=>[i*2,50+Math.sin(i*.14+j*.055+tilt)*(9+j*.45)+j*.66-12]),tone(81,j*1.6,.6),.48)
  if(kind===21)hills(74)
  else planet(53,42,16)
  break
 case 8:case 22:{
  const points=Array.from({length:7},(_,i)=>[13+12*i,20+rand()*52])
  line(points,tone(90),1);for(const [a,b] of points)star(a,b,rand()*4+4)
  if(kind===22)hills(75)
  break}
 case 9:case 23:
  glow(x,52,55);disc(x,52,32,grad(c.createLinearGradient(0,20,0,84),rank?'#dce4ff':'#fff7dd',tone(64),tone(43,38)))
  for(let i=0;i<10;i++)line([[0,50+i*4],[100,50+i*4]],tone(16,32),.6+i*.3)
  if(kind===23)hills(64)
  else for(let i=-6;i<=6;i++)line([[50+i*5,78],[50+i*18,100]],tone(78,35),.45)
 }
 c.restore()
 const html='<img alt="" class="muSky" src="'+canvas.toDataURL('image/jpeg',.91)+'">'
 if(prints.size>=140)prints.delete(prints.keys().next().value)
 prints.set(key,html)
 return html
}
export function artists({feature=()=>"",history=()=>[],I,songs,select,draw,items,actions,btn,act,modal,save,check,field}){
 const norm=s=>s.toLowerCase().trim().replace(/\s+/g,' ')
 const pick=id=>items().find(x=>x.id===id)
 const pinned=x=>x?.pin&&songs().find(t=>t.id===x.pin&&t.by.includes(x.id))?.title
 const pinMenu=(related,x)=>select('Песня на обложке','pin',[['','Автоматически'],...related.slice().sort((a,b)=>a.title.localeCompare(b.title,'ru')).map(t=>[t.id,t.title])],x?.pin||'')
 const place=n=>n>=3&&n<=5?3:n
 const label=n=>place(n)+(n>=3&&n<=5?' · '+['слева','центр','справа'][n-3]:'')
 function panorama(){
  const waves=Array.from({length:11},(_,i)=>'<path d="M-5 '+(92+i*3)+' Q65 '+(30+i*5)+' 150 '+(96-i)+' T305 '+(92+i*3)+'" opacity="'+(.25+i*.055)+'"/>').join('')
  const keys=Array.from({length:59},(_,i)=>{
   const h=7+32*Math.pow(Math.sin(i*Math.PI/14),4)+8*Math.cos(i*4)
   return '<path d="M'+(5+i*5)+' 132v-'+Math.round(h)+'" stroke-width="1.2"/>'
  }).join('')
  return '<svg class="muPanorama" aria-hidden="true" viewBox="0 0 300 178" preserveAspectRatio="none" fill="none" stroke="#ffe0bd" stroke-width=".55">'+
   '<g opacity=".62">'+waves+keys+'</g><g transform="translate(150 70)"><circle r="39" stroke-dasharray=".6 2"/><circle r="35"/><circle r="30" fill="#12112b" stroke-width="1.4"/><circle r="25" opacity=".5"/><path fill="#fff3db" d="M0 -37 Q2 -2 17 0 Q2 2 0 37 Q-2 2 -17 0 Q-2 -2 0 -37Z"/></g>'+
   [50,250].map(x=>'<g transform="translate('+x+' 71) scale('+(x===50?1:-1)+' 1)"><circle r="20" stroke-dasharray=".7 2"/><path fill="#ffe2bd" d="M5 -15 A16 16 0 1 0 5 15 A18 18 0 0 1 5 -15Z"/><path d="M0 -32V-19M0 19V31"/></g>').join('')+'</svg>'
 }
 function gallery(){
  const ranked=items().filter(x=>x.rank)
  const seat=n=>{
   const x=ranked.find(a=>a.rank===n),num=String(n).padStart(2,'0')
   const song=x&&(pinned(x)||x.edition||x.tracks?.trim().split('\n')[0]||songs().find(t=>t.by.includes(x.id))?.title)
   const title='<strong>'+E(x?.name||'Выбрать')+'</strong>'
   if(place(n)===3)return act('seat',title+(pinned(x)?'<small>'+E(song)+'</small>':''),'muWing',String(n))
   return act('seat',sleeve(x?.name||'AEON',n)+'<span class="muLabel"><em>'+num+'</em>'+title+(song?'<small>'+E(song)+'</small>':'')+'</span>'+(x?'':'<span class="muPlus">＋</span>'),'muSeat '+(x?'taken':'free'),String(n))
  }
  return '<div class="muHeading"><h2>Мой пантеон</h2><span>'+ranked.length+' / 12</span>'+btn('muPaste',ranked.length?'Изменить список':'Вставить список','','link')+'</div><div class="muHall">'+seat(1)+seat(2)+
   '<div class="muTrio">'+panorama()+'<em>03 · ТРИПТИХ</em>'+[3,4,5].map(seat).join('')+'</div>'+[6,7,8,9,10,11,12].map(seat).join('')+'</div>'
 }
 actions.muPaste=()=>modal('Мой пантеон','<label>12 исполнителей по порядку<textarea rows="9" name="names" required placeholder="По одному в строке"></textarea></label><p>Строки 3–5 разделят третье место. Для подписи укажите её после знака |.</p>',f=>{
  const rows=f.names.split(/\r?\n/).map(s=>s.trim()).filter(Boolean).map(s=>s.split('|').map(v=>v.trim()))
  if(rows.length!==12||rows.some(([name,edition,...rest])=>!name||name.length>96||edition?.length>80||rest.length)||new Set(rows.map(([name])=>norm(name))).size!==12)throw Error('Нужны 12 разных исполнителей, по одному в строке.')
  const list=rows.map(([name,edition],i)=>{
   const matches=items().filter(x=>norm(x.name)===norm(name))
   if(matches.length>1)throw Error('В медиатеке есть одноимённые исполнители. Уточните названия.')
   return {name,edition,rank:i+1,id:matches[0]?.id}
  })
  modal('Сохранить пантеон?',list.map(x=>'<div class="muConfirm"><b>'+place(x.rank)+'</b>'+E(x.name)+(x.edition?' · '+E(x.edition):'')+(x.id?'':' · новый')+'</div>').join('')+'<p>Текущая расстановка заменится. Песни и отметки останутся.</p>',()=>save(v=>{
   v.artists??=[]
   for(const a of v.artists)a.rank=0
   for(const row of list){
    let a=v.artists.find(t=>t.id===row.id)
    if(!a){a={id:crypto.randomUUID(),name:row.name,albums:'',tracks:'',note:'',favorite:false};v.artists.push(a)}
    a.rank=row.rank
    if(row.edition!==undefined)a.edition=row.edition
   }
  },'Пантеон сохранён'),'Сохранить')
 },'Проверить')
 actions.seat=k=>{
  const n=Number(k),old=items().find(a=>a.rank===n)
  const related=old?songs().filter(t=>t.by.includes(old.id)):[]
  const picker=related.length?pinMenu(related,old)+btn('muPin','Сохранить выбор',old.id,'quiet fill'):''
  modal('Место № '+label(n),picker+(old?btn('artist','Карточка · '+E(old.name),old.id,'secondary fill')+btn('vacate','Освободить место',k,'link'):'')+
   '<input type="search" id="muFind" placeholder="Поиск исполнителя" aria-label="Поиск исполнителя"><div id="muMatches"></div>'+btn('newSeat','+ Новый исполнитель',k,'quiet fill'))
  const input=document.getElementById('muFind')
  function refresh(){
   const q=norm(input.value)
   const choices=items().filter(a=>a!==old&&norm(a.name).includes(q)).sort((a,b)=>Number(norm(b.name)===q)-Number(norm(a.name)===q)||a.name.localeCompare(b.name,'ru'))
   document.getElementById('muMatches').innerHTML=choices.slice(0,20).map(a=>btn('place',sleeve(a.name)+E(a.name)+(a.rank?' · № '+label(a.rank):''),k+'|'+a.id,'muChoice')).join('')+(choices.length>20?'<p>Уточните имя, чтобы сузить поиск.</p>':!choices.length?'<p>Совпадений нет</p>':'')
  }
  input.oninput=refresh;refresh()
 }
 actions.muPin=id=>{
  const value=document.querySelector('#form [name=pin]').value
  save(v=>{v.artists.find(a=>a.id===id).pin=value},'Обложка обновлена')
 }
 actions.newSeat=k=>actions.artist('',Number(k))
 actions.vacate=k=>modal('Освободить место № '+label(Number(k))+'?','Исполнитель и треки останутся в медиатеке.',()=>save(v=>{v.artists.find(a=>a.rank===Number(k)).rank=0},'Место свободно'),'Освободить')
 actions.place=value=>{
  const n=Number(value.split('|')[0]),id=value.slice(value.indexOf('|')+1),x=pick(id),old=items().find(a=>a.rank===n)
  const apply=()=>save(v=>{
   if(old)v.artists.find(a=>a.id===old.id).rank=x.rank||0
   v.artists.find(a=>a.id===id).rank=n
  },'Пантеон обновлён')
  if(!old&&!x.rank)return apply()
  modal('Изменить пантеон?','<p>'+E(x.name)+' → № '+label(n)+'</p>'+(old?'<p>'+E(old.name)+(x.rank?' → № '+label(x.rank):' останется в медиатеке вне пантеона.')+'</p>':'<p>Место № '+label(x.rank)+' освободится.</p>'),apply,'Подтвердить')
 }
 actions.artist=(id,slot=0)=>{
  const x=pick(id),related=songs().filter(t=>t.by.includes(id))
  const notes=(name,title)=>'<label>'+title+'<textarea rows="2" maxlength="1500" name="'+name+'">'+E(x?.[name])+'</textarea></label>'
  modal(x?'Исполнитель':'Новый исполнитель','<div class="tmArt" id="artistCover">'+sleeve(x?.name||'AEON',0,true)+'</div>'+
   field('Исполнитель или группа','artistName',x?.name||'','text','maxlength="96" required placeholder="Название"')+
   '<div class="tmLove">'+check('favorite','♥  В любимых',x?.favorite)+'</div>'+
   select('Мой пантеон','rank',[[0,'Без места'],...Array.from({length:12},(_,i)=>[i+1,label(i+1)+' · '+(items().find(a=>a.rank===i+1)?.name||'Свободно')])],x?.rank||Number(slot)||0)+
   (related.length?pinMenu(related,x):'')+
   field('Подпись в пантеоне','edition',x?.edition||'','text','maxlength="80"')+
   (related.length?'<details class="tmSynopsis"><summary>В коллекции · '+related.length+'</summary>'+related.map(t=>songRow(t,true)).join('')+'</details>':'')+
   notes('albums','Альбомы')+notes('tracks','Любимые песни')+notes('note','Впечатления')+
   (x&&!related.length?btn('artistRemove','Удалить карточку',id,'link'):''),
   f=>{
    const name=f.artistName.trim()
    if(!name)throw Error('Не указано имя исполнителя.')
    if(items().some(t=>t.id!==id&&norm(t.name)===norm(name)))throw Error('Этот исполнитель уже в медиатеке.')
    const rank=Number(f.rank)
    if(rank&&items().some(t=>t.id!==id&&t.rank===rank))throw Error('Это место занято. Сначала нужно освободить его в карточке исполнителя.')
    const record={rank,pin:related.find(t=>t.id===f.pin)?.id||'',edition:f.edition.trim(),id:x?.id||crypto.randomUUID(),name,albums:f.albums.trim(),tracks:f.tracks.trim(),note:f.note.trim(),favorite:!!f.favorite}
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
   timer=setTimeout(()=>{if(box.isConnected)box.innerHTML=sleeve(e.target.value.trim()||'AEON',0,true)},160)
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
 function reconcile(pack){
  const invalid=()=>{throw Error('Не удалось проверить файл сверки. Данные не изменены.')}
  if(!Array.isArray(pack.tracks)||!pack.tracks.length||pack.tracks.length>5000||!/^\d{4}-\d\d-\d\d$/.test(pack.snapshot))invalid()
  const current=songs(),next=structuredClone(current),ids=new Set(),origins=new Map(),claimed=new Set()
  const known=new Map(next.filter(t=>t.yandex).map(t=>[t.yandex.id,t]))
  for(const t of next){
   if(origins.has(t.origin))origins.set(t.origin,null)
   else origins.set(t.origin,t)
  }
  let updated=0,skipped=0,matched=0
  const pending=[]
  for(const x of pack.tracks){
   if(typeof x?.id!=='string'||!/^\d{1,20}$/.test(x.id)||ids.has(x.id)||typeof x.title!=='string'||!x.title.trim()||x.title.length>250||
    !Array.isArray(x.likes)||!x.likes.length||x.likes.length>500||x.likes.some(d=>typeof d!=='string'||!Number.isFinite(Date.parse(d))||new Date(d).toISOString()!==d))invalid()
   ids.add(x.id)
   const origin=x.pos?'Яндекс Музыка · '+pack.snapshot+' · № '+x.pos+' · '+Math.floor(x.sec/60)+':'+String(x.sec%60).padStart(2,'0'):''
   const base=origins.get(origin)
   const t=known.get(x.id)||(x.part!==2&&base)
   const yandex={id:x.id,title:x.title,likes:[...new Set(x.likes)].sort()}
   if(!t){
    if(x.pos&&(!base||x.part!==2)){skipped++;continue}
    pending.push({base,yandex});continue
   }
   if(claimed.has(t.id)||(t.yandex&&t.yandex.id!==x.id))invalid()
   claimed.add(t.id)
   if(x.pos&&x.part!==2)matched++
   if(t.yandex)yandex.likes=[...new Set([...t.yandex.likes,...yandex.likes])].sort()
   if(JSON.stringify(t.yandex)!==JSON.stringify(yandex)){
    t.yandex=yandex;updated++
    if(x.part===1&&t.title===x.original)t.title=x.title
   }
  }
  if(!matched||matched<pack.tracks.filter(x=>x.pos&&x.part!==2).length*.9)
   throw Error('Открой сверку в браузере с исходной коллекцией Яндекс Музыки.')
  const loose=new Set(next.filter(t=>!t.yandex).map(t=>norm(t.title)))
  for(const {base,yandex} of pending){
   if(loose.has(norm(yandex.title))||(base&&!claimed.has(base.id))){skipped++;continue}
   next.push({id:crypto.randomUUID(),title:yandex.title,credits:base?.credits||'',by:base?.by.slice()||[],
    origin:'Яндекс Музыка · ID '+yandex.id,review:true,manualStars:true,favorite:false,yandex})
  }
  const count=next.length-current.length
  const notice=skipped?'<p>Пропущено · '+skipped+' (удалённые или неоднозначные записи)</p>':''
  const unique=new Set(history().map(r=>r.id)),logs=[]
  if(pack.history!==undefined){
   if(!Array.isArray(pack.history)||pack.history.length>10000)invalid()
   for(const h of pack.history){
    if(!/^\d{1,20}$/.test(h?.id)||typeof h.title!=='string'||h.title.length>250||!Number.isFinite(Date.parse(h.timestamp)))invalid()
    const ms=Date.parse(h.timestamp),id=h.id+'_'+ms
    if(!unique.has(id))logs.push({id,title:h.title,track:String(h.id),date:new Date(ms+10800000).toISOString().slice(0,10)})
    unique.add(id)
   }
  }
  if(!updated&&!count&&!logs.length)return modal('Сверка','Новых изменений нет.'+notice)
  modal('Сверка с Яндекс Музыкой','<p>Обновятся даты · '+updated+'<br>Новых треков · '+count+'<br>Новых воспроизведений · '+logs.length+
   '<br>Из них без исполнителя · '+next.slice(current.length).filter(t=>!t.by.length).length+'</p>'+notice+
   '<p>Даты лайков появятся в карточках треков. Избранное, Пантеон и XP сохранятся.</p>',()=>{
    if(songs()!==current)throw Error('Открой файл заново.')
    save(v=>{v.songs=next;v.listens=[...(v.listens||[]),...logs].sort((a,b)=>a.date.localeCompare(b.date))},'Сверка завершена')
   },'Применить сверку')
 }
 function likeInfo(y){
  if(!y)return ''
  const dates=y.likes.map(d=>new Date(d).toLocaleDateString('ru-RU',{timeZone:'Europe/Moscow'}))
  return '<p>Добавлено в «Мне нравится» · '+dates[0]+(dates.length>1?'<br>Последний лайк · '+dates[dates.length-1]+' · всего '+dates.length:'')+
   '</p><a target="_blank" rel="noopener noreferrer" href="https://music.yandex.ru/track/'+y.id+'">Открыть в Яндекс Музыке ↗</a>'
 }
 actions.musicImport=pack=>{
    if(pack?.app==='aeon-music'&&pack.version===2)return reconcile(pack)
    const {added,tracks,skipped}=prepare(pack)
    if(!tracks.length)return modal('Музыка','Все треки уже в медиатеке.')
    modal('Яндекс Музыка · Мне нравится','<p>Новых треков · '+tracks.length+'<br>Новых исполнителей · '+added.length+'<br>Уже есть · '+skipped+'<br>К проверке · '+tracks.filter(t=>t.review).length+'</p><p>Песни добавятся без отметки «Любимые». Мой пантеон, XP и история дней останутся без изменений.</p>',()=>{
     mode='songs';reset()
     save(v=>{v.artists=[...(v.artists||[]),...added];v.songs=[...(v.songs||[]),...tracks]},'Добавлено треков · '+tracks.length)
    },'Добавить в медиатеку')
 }
 function songRow(t,compact=false){
  const content='<span class="muText"><b>'+E(t.title)+'</b><small>'+E(t.credits||'Уточнить исполнителя')+'</small></span>'+(t.review?'<span class="muReview" aria-label="Проверить">◇</span>':'')
  if(compact)return act('song',content,'songRow',t.id)
  return '<div class="muSong">'+act('song',sleeve(t.credits||t.title)+content,'songRow',t.id)+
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
  modal(x?'Карточка трека':'Новый трек',(x?'<small>'+E(x.origin)+'</small>'+likeInfo(x.yandex):'')+
   field('Название','title',x?.title||'','text','required maxlength="250"')+
   field('Исполнители через запятую','credits',x?.credits||'','text','required maxlength="500"')+
   check('favorite','♥ В любимых',x?.favorite??false)+check('review','Требует проверки',x?.review)+
   (x?btn('rtPlay','Отметить прослушивание за выбранный день',id,'quiet fill')+btn('deleteSong','Удалить трек',id,'link'):''),f=>{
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
    const row={...x,title,credits,by:[...new Set(by)],id:x?.id||crypto.randomUUID(),favorite:!!f.favorite,manualStars:true,review:!!f.review,origin:x?.origin||'Добавлено вручную'}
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
  const row=x=>act('artist',sleeve(x.name)+'<span class="muText"><b>'+(x.rank?'№ '+label(x.rank)+' · ':'')+(x.favorite?'♥ ':'')+E(x.name)+'</b><small>'+E(pinned(x)||x.preview||(x.albums||x.tracks).split('\n')[0]||'Карточка исполнителя')+'</small></span><span class="muCount">'+(x.n||'')+'</span>'+I('next'),'tmTile',x.id)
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
   feature()+btn('rtStats','Саундтрек месяца','','link')+'<div class="tmModes">'+[['artists','Исполнители'],['songs','Треки'],['top','Мой пантеон']].map(([k,t])=>btn('musicMode',t,k,mode===k?'quiet':'link')).join('')+'</div>'+
   (mode==='top'?gallery():
   '<input type="search" id="tmArtists" aria-label="Поиск музыки" placeholder="'+(mode==='songs'?'Название или исполнитель':'Исполнитель, альбом, песня')+'" value="'+E(query)+'"><div class="tmTabs muTools">'+
   (mode!=='top'?btn('musicFav','♡ Любимые · '+(mode==='songs'?favorites:items().filter(x=>x.favorite).length),'',onlyFav?'quiet active':'link'):'')+
   (mode==='songs'?btn('musicVerify','◇ Проверить · '+tracks.filter(t=>t.review).length,'',onlyCheck?'quiet active':'link'):btn('artist','+ Исполнитель','','quiet'))+'</div><div id="musicResults">'+results()+'</div>')
 }
 return page
}
