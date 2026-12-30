import {vinyl,editions,anniversary} from './rest-core.js'
import {esc as E} from './ui.js'
const covers=['rammstein','diaryofdreams','ария','epica','nightwish','withintemptation','корольишут','scorpions','rihanna','queen','bearwolf','арктида']
const index=r=>covers.indexOf(r.name.toLowerCase().replace(/[^a-zа-я0-9]/g,''))
function disc(r,n=r.stage){
 const i=index(r)
 return '<span class="rtDisc d'+n+'" style="--dx:'+(i%3*50)+'%;--dy:'+Math.floor(i/3)*100/3+'%"><i class="'+(i<0?'rtBlank':'')+'">'+(i<0?E(r.name.slice(0,1)):'')+'</i></span>'
}
export function records({get,actions,today,modal,act,btn,save,I}){
 const shelf=()=>vinyl(get(),today())
 const pin=r=>{
  const db=get(),a=db.artists?.find(x=>x.id===r.id)
  return db.songs?.find(t=>t.id===a?.pin)?.title||a?.edition||db.songs?.find(t=>t.by.includes(r.id))?.title||''
 }
 function feature(){
  const rows=shelf(),r=rows.find(x=>x.id===get().settings.showDisc)||rows[0]
  if(!r)return btn('vinyl','Коллекционные издания','','secondary fill')
  return act('vinyl','<span><small>КОЛЛЕКЦИЯ · '+rows.length+'</small><b>Винил</b><em>'+E(r.name)+'</em></span>'+disc(r),'rtFeature')
 }
 actions.vinyl=()=>{
  const rows=shelf(),trio=[3,4,5].map(i=>rows.find(r=>index(r)===i))
  const films=(get().cinema||[]).filter(x=>x.rating>=9&&x.status==='done')
  const books=(get().pastimes||[]).filter(x=>x.kind==='book'&&x.rating>=9&&x.status==='done')
  const tile=r=>act('disc',disc(r)+'<b>'+E(r.name)+'</b><small>'+E(editions[r.stage][1])+'</small>','rtSleeve',r.id)
  modal('Полка · '+rows.length+' '+Icount(rows.length),
   (rows.length?'<div class="rtRack">'+rows.filter(r=>!trio.includes(r)).slice(0,2).map(tile).join('')+'</div>'+
    (trio.every(Boolean)?act('rtTrio','<span>Симфонический триптих ↗</span>','rtTriptych')+'<div class="rtRack rtTriple">'+trio.map(tile).join('')+'</div>':'')+
    '<div class="rtRack">'+rows.filter(r=>!trio.includes(r)).slice(2).concat(trio.every(Boolean)?[]:trio.filter(Boolean)).map(tile).join('')+'</div>':'<p>Первая пластинка появится, когда исполнитель войдёт в «Мой пантеон».</p>')+
    (books.length+films.length?'<h3>Особые издания</h3><div class="rtRack">'+[...books,...films].map(x=>act(x.kind?'pastEdit':'rtMovieCard','<span class="rtRelic '+(x.kind?'':'film')+'">'+I(x.kind?'book':'star')+'<b>'+E(x.title)+'</b></span>','rtSleeve',x.id)).join('')+'</div>':'')+
    '<p>Стаж идёт, пока исполнитель в Пантеоне. При возвращении он продолжится с прежней отметки. Книги и кино получают особое издание после завершения с оценкой от 9.</p>')
 }
 function Icount(n){return n%10===1&&n!==11?'пластинка':n%10>=2&&n%10<=4&&(n<10||n>20)?'пластинки':'пластинок'}
 actions.rtMovieCard=id=>actions.tmOpen(id)
 actions.rtTrio=()=>modal('Симфонический триптих','<div class="rtWide"><div class="rtTriptych"></div></div><small>Листай панораму в сторону</small><div class="rtRack rtTriple">'+[3,4,5].map(i=>shelf().find(r=>index(r)===i)).filter(Boolean).map(r=>act('disc',disc(r)+'<b>'+E(r.name)+'</b>','rtSleeve',r.id)).join('')+'</div>'+btn('vinyl','‹ На полку','','link'))
 actions.disc=id=>{
  const r=shelf().find(x=>x.id===id)
  const next=editions[r.stage+1],left=next?(Date.parse(anniversary(r.first,next[0]))-Date.parse(r.first))/86400000-r.n:0
  modal(r.name,'<div class="rtPlayer"><div id="rtSpinner">'+disc(r)+'</div><h3>'+E(pin(r))+'</h3><p>Стаж · '+r.n+' дн. · '+(r.rank?'В Пантеоне':'На паузе')+'</p>'+
    '<b id="rtGrade"></b><input type="range" min="0" max="7" value="'+r.stage+'" id="rtRange" aria-label="Просмотр ступеней"><small>'+(next?'До следующей ступени · '+left+' дн.':'Все ступени открыты')+'</small></div>'+
    '<div class="line">'+btn('vinyl','‹ На полку','','link')+btn('showDisc','На витрину',id,'quiet')+'</div>'+(r.rank?btn('seat','Выбрать песню',String(r.rank),'link'):''))
  const range=document.getElementById('rtRange'),box=document.getElementById('rtSpinner')
  let angle=0,previous
  range.oninput=()=>{
   const n=+range.value
   document.getElementById('rtGrade').textContent=(n===r.stage?'Сейчас':'Пример')+' · '+editions[n][1]+' · '+(editions[n][0]?editions[n][0]+' мес.':'Старт')
   box.innerHTML=disc(r,n)
  }
  range.oninput()
  const polar=e=>{const b=box.getBoundingClientRect();return Math.atan2(e.clientY-b.y-b.height/2,e.clientX-b.x-b.width/2)}
  box.onpointerdown=e=>{box.setPointerCapture(e.pointerId);previous=polar(e)}
  box.onpointermove=e=>{
   if(!box.hasPointerCapture(e.pointerId))return
   angle+=polar(e)-previous;previous=polar(e)
   box.style.setProperty('--spin',angle+'rad')
  }
 }
 actions.showDisc=id=>save(v=>{v.settings.showDisc=id},'Витрина обновлена')
 return feature
}
