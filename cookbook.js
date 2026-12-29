import {esc as E} from './ui.js'

const first=[
 {id:'salmon',title:'Сёмга с жареными овощами',method:'Сковорода · 2 порции',tried:true,favorite:false,
 ingredients:`2 стейка сёмги
3–4 картофелины
2 сладких перца
150 г шампиньонов
½ красной луковицы
8–10 черри и 2 зубчика чеснока
1½ ст. л. растительного масла для овощей и немного для рыбы
1 ч. л. паприки, ½ ч. л. орегано, по ⅓ ч. л. тимьяна и базилика, соль и перец
Соус · 190 г греческого йогурта, 2 ст. л. укропа, зубчик чеснока и 1½ ч. л. сока лимона`,
 steps:`Смешай йогурт с рубленым укропом, тёртым чесноком и лимонным соком. Посоли, поперчи и убери в холодильник.
Нарежь картошку небольшими кубиками. Обжарь на растительном масле почти до мягкости.
Добавь лук и шампиньоны на 5–7 минут. Затем положи перец и специи. Когда перец смягчится, добавь половинки черри и чеснок ещё на 4 минуты.
На другой сковороде разогрей растительное масло на среднем огне. Жарь стейки без крышки примерно по 3–4 минуты с каждой стороны. Толстым кускам дай больше времени, пока середина не станет непрозрачной и мякоть не начнёт легко разделяться на слои.
Подавай с горячими овощами и холодным соусом.`,
 note:'Проверь картошку вилкой до добавления грибов. Для рыбы достаточно растительного масла.'},
 {id:'apples',title:'Печёные яблоки с мёдом',method:'Аэрогриль · 2 порции',tried:false,favorite:false,
 ingredients:`2 яблока Голден
10 г сливочного масла
Щепотка корицы
2 ч. л. мёда
Ванильный пломбир по вкусу`,
 steps:`Разрежь яблоки пополам и ложкой убери сердцевины. Положи срезом вверх в жаропрочную форму для аэрогриля.
Разложи по углублениям масло и посыпь корицей.
Запекай при 170 °C. Через 12 минут проверь вилкой. Если мякоть ещё твёрдая, добавляй по 2–3 минуты до мягкости.
Дай яблокам немного остыть, полей мёдом и положи рядом пломбир.`,note:'Пробный режим. После первой партии запиши, сколько минут понадобилось.'}
]
const lines=s=>s.split('\n').map(x=>x.trim()).filter(Boolean)
const normal=s=>s.toLowerCase().replaceAll('ё','е')
function engraving(id){
 const motif=id==='apples'?'M61 46C24 24 20 78 43 93Q51 98 60 94Q72 99 78 93C98 74 98 27 61 46ZM61 46Q60 31 51 25M61 37Q65 19 84 24Q81 37 61 37M43 54Q34 62 41 76':
 id==='salmon'?'M23 66Q43 34 74 43L99 34L92 53L97 70L75 61Q53 83 23 66ZM40 50Q52 56 45 72M65 44L55 36L46 44M57 69L70 76L68 66M53 50Q60 54 54 60M62 48Q68 52 63 57M34 61h2':
 'M29 76H91M33 71C34 38 85 38 87 71ZM56 45a5 5 0 1 1 8 0M45 61Q48 54 56 53'
 return '<svg class="ckSeal" aria-hidden="true" viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-linecap="round"><circle cx="60" cy="60" r="56" opacity=".4"/><circle cx="60" cy="60" r="51" stroke-dasharray="1 5"/><path stroke-width="1.7" d="'+motif+'"/></svg>'
}
export function cookbook({actions,items,modal,save,btn,I,field,select,check,textarea,pair,draw}){
 const all=()=>items()??first
 const get=id=>all().find(x=>x.id===id)
 let tab=0,query=''
 const tabs=['Все','Хочу попробовать','Готовила','Любимые']
 const hero=()=>'<span class="ckHeading"><small>Пространство　/　Кухня</small><strong>Кулинарная книга</strong><span>Рецептов · '+all().length+'　 Любимых · '+all().filter(x=>x.favorite).length+'</span></span>'+engraving()
 const preview=()=>btn('nav',hero(),'kitchen','ckCover')
 function cards(){
  return all().filter(x=>(!tab||[true,!x.tried,x.tried,x.favorite][tab])&&normal([x.title,x.method,x.ingredients,x.note].join(' ')).includes(normal(query.trim()))).map(x=>
   btn('ckRead',engraving(x.id)+'<span><small>'+(x.favorite?'★　':'')+(x.tried?'Готовила':'Хочу попробовать')+'</small><strong>'+E(x.title)+'</strong>'+E(x.method)+'</span>'+I('next'),x.id,'ckCard')).join('')||'<p class="hint">Здесь пока пусто. Измени фильтр или добавь свой рецепт.</p>'
 }
 const page=()=>`<section class="ckBook"><div class="line">${btn('area',I('back')+'Пространство','home','link')}${btn('ckEdit',I('plus')+'Рецепт','','primary')}</div>
 <div class="ckCover">${hero()}</div>
 <input type="search" id="ckFind" value="${E(query)}" aria-label="Поиск рецептов" placeholder="Блюдо, продукт или техника">
 <div class="ckTabs">${tabs.map((t,i)=>btn('ckTab',t,String(i),i===tab?'primary':'quiet')).join('')}</div>
 <div id="ckList">${cards()}</div></section>`
 document.addEventListener('input',e=>{
  if(e.target.id==='ckFind'){query=e.target.value;document.getElementById('ckList').innerHTML=cards()}
 })
 actions.ckTab=i=>{tab=+i;draw()}
 const commit=(rows,msg)=>save(v=>{v.recipes=rows},msg)
 actions.ckRead=id=>{
  const x=get(id)
  const section=(name,s)=>'<h3>'+name+'</h3>'+lines(s).map((t,i)=>'<label class="ckStep"><input type="checkbox"><span>'+(name==='Шаги'?(i+1)+'. ':'')+E(t)+'</span></label>').join('')
  modal(x.title,'<div class="ckDetail"><small>'+E(x.method)+'</small><div class="ckTabs">'+
   btn('ckFav',x.favorite?'★ Любимое':'☆ В любимые',id,'quiet')+btn('ckEdit','Изменить',id,'quiet')+'</div>'+
   (x.note?'<p>'+E(x.note)+'</p>':'')+section('Продукты',x.ingredients)+section('Шаги',x.steps)+
   (x.tried?'':btn('ckTried','Я приготовила',id,'primary fill'))+'</div>')
 }
 actions.ckFav=id=>{
  const x=get(id)
  save(v=>{v.recipes=all().map(r=>r.id===id?{...r,favorite:!r.favorite}:r)},'',true)
  document.querySelector('#body [data-do="ckFav"]').textContent=x.favorite?'☆ В любимые':'★ Любимое'
 }
 actions.ckTried=id=>commit(all().map(x=>x.id===id?{...x,tried:true}:x),'В разделе «Готовила»')
 actions.ckDelete=id=>modal('Удалить рецепт?', '<p>'+E(get(id).title)+'</p>',()=>commit(all().filter(x=>x.id!==id),'Рецепт удалён'),'Удалить')
 actions.ckEdit=id=>{
  const x=get(id)||{}
  const area=(title,key,max)=>'<label>'+title+textarea(key,x[key]||'','',max)+'</label>'
  modal(x.id?'Изменить рецепт':'Новый рецепт',
   field('Блюдо','title',x.title,'text','required maxlength="96"')+
   field('Техника, время и порции','method',x.method,'text','maxlength="60" placeholder="Аэрогриль · 15 мин · 2 порции"')+
   area('Продукты · каждый с новой строки','ingredients',5000)+area('Шаги · каждый с новой строки','steps',5000)+area('Мои заметки','note',1500)+
   select('Статус','tried',[tabs[1],tabs[2]],x.tried?1:0)+check('favorite','Любимое',x.favorite)+(x.id?btn('ckDelete','Удалить рецепт',id,'link'):''),
   f=>{
    if(!f.title.trim()||!f.ingredients.trim()||!f.steps.trim())throw Error('Укажи название, продукты и шаги.')
    const row={id:x.id||crypto.randomUUID(),title:f.title.trim(),method:f.method.trim(),ingredients:f.ingredients.trim(),steps:f.steps.trim(),note:f.note.trim(),tried:f.tried==='1',favorite:!!f.favorite}
    tab=0;query=''
    commit(x.id?all().map(r=>r.id===id?row:r):[row,...all()],'Рецепт сохранён')
   })
 }
 return {page,preview}
}
