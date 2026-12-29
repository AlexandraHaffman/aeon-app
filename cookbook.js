import {esc as E,dateLabel} from './ui.js'
import {today} from './archive.js'

const charSiu={id:'char-siu',title:'Чар сиу · свинина в медовой глазури',method:'Аэрогриль · 3 порции · 180 °C',tried:false,favorite:false,
 ingredients:`500–600 г свиной шеи без кости
2 ст. л. соевого соуса
2 ст. л. соуса хойсин
2 ст. л. мёда
3 зубчика чеснока
½ ч. л. китайской смеси «Пять специй»
1 ч. л. кунжутного масла
1 ст. л. устричного соуса`,
 steps:`Измельчить чеснок. Смешать с мёдом, соусами, маслом и специями. До контакта с мясом отложить 2 ст. л. глазури в отдельную ёмкость, накрыть и убрать в холодильник.
Нарезать свиную шею длинными полосками толщиной 3–4 см. Покрыть оставшимся маринадом и оставить под крышкой в холодильнике на 8–12 часов.
Дать излишкам маринада стечь. Маринад от сырого мяса выбросить. Разложить полоски на решётке в один слой с промежутками.
Запекать при 180 °C около 20–25 минут. В середине приготовления перевернуть полоски.
Смазать отложенной глазурью. Подрумянить при 190 °C ещё 2–4 минуты. Следить за цветом корочки, мёд быстро темнеет.
Проверить термометром самую толстую часть каждой полоски. Если внутри меньше 63 °C, продолжить при 160 °C до достижения этой температуры. Переложить на чистую тарелку и дать отдохнуть минимум 3 минуты.
Нарезать поперёк волокон. Подать с рисом, огурцами, зелёным луком и кунжутом.`,
 note:'Кантонская кухня · 叉烧 · Char siu. Маринование занимает 8–12 часов. Остатки подойдут для лапши или жареного риса с яйцом.'}
const appleDraft={id:'apples',title:'Печёные яблоки с мёдом',method:'Аэрогриль · 2 порции',tried:false,favorite:false,
 ingredients:`2 яблока Голден
10 г сливочного масла
Щепотка корицы
2 ч. л. мёда
Ванильный пломбир по вкусу`,
 steps:`Разрезать яблоки пополам и ложкой убрать сердцевины. Положить срезом вверх в жаропрочную форму для аэрогриля.
Разложить по углублениям масло и посыпать корицей.
Запекать при 170 °C. Через 12 минут проверить вилкой. Если мякоть ещё твёрдая, добавлять по 2–3 минуты до мягкости.
Дать яблокам немного остыть, полить мёдом и положить рядом пломбир.`,note:'Пробный режим. Время первой партии можно сохранить в истории.'}
const bakedApples={id:'apples',title:'Печёные яблоки с мёдом, корицей и пломбиром',method:'Аэрогриль · 5 порций',tried:true,favorite:false,
 ingredients:`5 яблок среднего размера, лучше плотных
25 г сливочного масла
5 ч. л. мёда
5 небольших щепоток молотой корицы
Ванильный сахар · по ⅛ ч. л. на яблоко
Ванильный пломбир для подачи`,
 steps:`Вымыть яблоки. Срезать верхушки толщиной около 1 см и сохранить их. Ложкой удалить семечки и жёсткие перегородки. Оставить на дне 1–1,5 см мякоти, чтобы сироп остался внутри.
В каждое углубление положить 5 г сливочного масла и 1 ч. л. мёда. Добавить щепотку корицы и ⅛ ч. л. ванильного сахара. Оставить место для сока и накрыть срезанными верхушками.
Поставить три яблока в круглую форму на решётку. Выбрать режим «Выпечка» без пара и нижнего ТЭНа. Запекать при 170 °C около 20 минут. Мякоть должна легко прокалываться сбоку.
Дать яблокам постоять 5–10 минут. Переложить на тарелки и собрать сироп из формы.
В прогретом аэрогриле запекать оставшиеся два яблока при 170 °C около 15 минут. Мягкие плоды проверить раньше. Если мякоть плотная, добавить 3–5 минут.
Подать тёплыми с кусочком ванильного пломбира рядом. Полить сиропом из формы.`,
 note:'Плотные яблоки лучше держат форму. В крупном яблоке сироп может подняться до краёв, поэтому крышечку снимать осторожно.'}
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
 steps:`Смешать йогурт с рубленым укропом, тёртым чесноком и лимонным соком. Посолить, поперчить и убрать в холодильник.
Нарезать картошку небольшими кубиками. Обжарить на растительном масле почти до мягкости.
Добавить лук и шампиньоны на 5–7 минут. Затем положить перец и специи. Когда перец станет мягче, добавить половинки черри и чеснок ещё на 4 минуты.
На другой сковороде разогреть растительное масло на среднем огне. Жарить стейки без крышки примерно по 3–4 минуты с каждой стороны. Толстым кускам дать больше времени, пока середина не станет непрозрачной и мякоть не начнёт легко разделяться на слои.
Подавать с горячими овощами и холодным соусом.`,
 note:'Перед добавлением грибов картофель должен легко прокалываться вилкой. Для рыбы достаточно растительного масла.'},
 bakedApples,
 charSiu
]
// Match only untouched bundled text from the first release. Never rewrite the archive on load.
const previousDefaults={
  "salmon": {
    "steps": "Смешай йогурт с рубленым укропом, тёртым чесноком и лимонным соком. Посоли, поперчи и убери в холодильник.\nНарежь картошку небольшими кубиками. Обжарь на растительном масле почти до мягкости.\nДобавь лук и шампиньоны на 5–7 минут. Затем положи перец и специи. Когда перец смягчится, добавь половинки черри и чеснок ещё на 4 минуты.\nНа другой сковороде разогрей растительное масло на среднем огне. Жарь стейки без крышки примерно по 3–4 минуты с каждой стороны. Толстым кускам дай больше времени, пока середина не станет непрозрачной и мякоть не начнёт легко разделяться на слои.\nПодавай с горячими овощами и холодным соусом.",
    "note": "Проверь картошку вилкой до добавления грибов. Для рыбы достаточно растительного масла."
  },
  "apples": {
    "steps": "Разрежь яблоки пополам и ложкой убери сердцевины. Положи срезом вверх в жаропрочную форму для аэрогриля.\nРазложи по углублениям масло и посыпь корицей.\nЗапекай при 170 °C. Через 12 минут проверь вилкой. Если мякоть ещё твёрдая, добавляй по 2–3 минуты до мягкости.\nДай яблокам немного остыть, полей мёдом и положи рядом пломбир.",
    "note": "Пробный режим. После первой партии запиши, сколько минут понадобилось."
  }
}
function forDisplay(x){
 const stock=x?.id==='apples'?appleDraft:first.find(r=>r.id===x?.id)
 if(!stock||!previousDefaults[x.id])return x
 const old=previousDefaults[x.id]
 return {...x,steps:x.steps===old.steps?stock.steps:x.steps,note:x.note===old.note?stock.note:x.note}
}
const noteFor=x=>x.note
function updateApple(x){
 if(x.id!=='apples'||x.ingredients!==appleDraft.ingredients||
    ![appleDraft.steps,previousDefaults.apples.steps].includes(x.steps))return x
 const next={...x,ingredients:bakedApples.ingredients,steps:bakedApples.steps,tried:true}
 for(const key of ['title','method','note']){
  if(x[key]===appleDraft[key]||x[key]===previousDefaults.apples[key])next[key]=bakedApples[key]
 }
 return next
}
const lines=s=>s.split('\n').map(x=>x.trim()).filter(Boolean)
const normal=s=>s.toLowerCase().replaceAll('ё','е')
function engraving(id){
 const motif=id==='apples'?'M61 46C24 24 20 78 43 93Q51 98 60 94Q72 99 78 93C98 74 98 27 61 46ZM61 46Q60 31 51 25M61 37Q65 19 84 24Q81 37 61 37M43 54Q34 62 41 76':
 id==='salmon'?'M23 66Q43 34 74 43L99 34L92 53L97 70L75 61Q53 83 23 66ZM40 50Q52 56 45 72M65 44L55 36L46 44M57 69L70 76L68 66M53 50Q60 54 54 60M62 48Q68 52 63 57M34 61h2':
 'M29 76H91M33 71C34 38 85 38 87 71ZM56 45a5 5 0 1 1 8 0M45 61Q48 54 56 53'
 return '<svg class="ckSeal" aria-hidden="true" viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-linecap="round"><circle cx="60" cy="60" r="56" opacity=".4"/><circle cx="60" cy="60" r="51" stroke-dasharray="1 5"/><path stroke-width="1.7" d="'+motif+'"/></svg>'
}
const series=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
function plate(id){
 const fish=id==='salmon'
 if(!fish&&id!=='apples')return engraving()
 const leaf='<path fill="#7ba35c" d="M0 0 Q-13 -16 2 -29 Q14 -14 0 0"/><path d="M0 3L1 -24" stroke="#d8dfa4" stroke-width=".8"/>'
 const dish=fish?`
 <g transform="rotate(-28 70 70)">
 ${series(10,i=>`<g transform="translate(${36+i*7} ${40+i%3*4}) rotate(${i*62})">${leaf}</g>`)}
 <path fill="#9d4128" d="M22 63Q62 45 109 52L119 84Q75 99 25 85Z"/>
 <path fill="#ed8656" stroke="#ffbf79" stroke-width="2" d="M23 60Q56 43 108 50L118 76Q83 89 26 80Z"/>
 ${series(7,i=>`<path transform="translate(${29+i*11} ${58-Math.min(i,4)*2})" fill="none" d="M0 0Q12 9 5 ${21+Math.min(i,4)*2}" stroke="#ffcea1" stroke-width="2.3"/>`)}
 ${series(4,i=>`<path d="M${34+i*20} 77l12 -22" stroke="#8e3525" opacity=".7" stroke-width="4"/>`)}
 <g transform="translate(88 92) rotate(23)"><circle r="20" fill="#eaa537" stroke="#ffeebc" stroke-width="4"/>${series(8,i=>`<path transform="rotate(${i*45})" d="M0 0V18" stroke="#fff2c7" stroke-width="1.8"/>`)}</g>
 ${series(3,i=>`<g transform="translate(${38+i*14} ${95+i%2*9})"><circle r="8" fill="#c54229"/><circle cx="-2" cy="-3" r="3" fill="#ff9871"/></g>`)}
 </g>`:`
 ${series(2,i=>`<g transform="translate(${i?87:51} ${i?84:55}) rotate(${i?33:-24})">
 <path d="M0 -24C-49 -48 -43 33 0 34C45 32 48 -46 0 -24" fill="#b35024" stroke="#8c361e" stroke-width="3"/>
 <path d="M0 -24C-43 -49 -45 25 0 26C39 28 47 -48 0 -24" fill="#ffca6d" stroke="#f89538" stroke-width="3"/>
 <ellipse rx="12" ry="14" fill="#b75c23"/><ellipse cy="3" rx="9" ry="10" fill="#ec8a27"/>
 <path d="M-25 -8Q-27 5 -17 12M-6 0q3 -7 9 -4" fill="none" stroke="#ffefbb" stroke-width="3" stroke-linecap="round"/>
 ${series(17,j=>`<circle cx="${19*Math.cos(j*7)}" cy="${16*Math.sin(j*5)}" r="1" fill="#9f4820"/>`)}</g>`)}
 <circle cx="91" cy="44" r="21" fill="#dcc9a8"/><circle cx="89" cy="41" r="19" fill="#fff1d5"/><path d="M74 39q14 -19 29 -2M82 54q12 6 21 -7" fill="none" stroke="#edd9af" stroke-width="3"/>
 <g transform="translate(49 91) rotate(-72)">${leaf}</g><g transform="translate(49 91) rotate(-131)">${leaf}</g>`
 return `<svg class="ckPlate" aria-hidden="true" viewBox="0 0 140 140"><circle cx="70" cy="70" r="68" fill="#293045" stroke="#dab587" stroke-width="1.4"/><circle cx="70" cy="70" r="64" fill="#131d2a" stroke="#d5bb8d" stroke-dasharray="1 3"/><circle cx="70" cy="70" r="54" fill="#1c2637" stroke="#0005" stroke-width="3"/>${dish}</svg>`
}
export function cookbook({actions,items,edition,modal,save,btn,I,field,select,check,textarea,draw}){
 const all=()=>{
  const rows=items()?.map(updateApple)
  if(!rows)return first
  if(edition()>=2||rows.some(x=>x.id===charSiu.id||/чар[ -]?сиу|char[ -]?siu|叉烧/i.test(x.title)))return rows
  return [...rows,charSiu]
 }
 const get=id=>all().find(x=>x.id===id)
 let tab=0,query=''
 const tabs=['Все','В планах','Приготовлено','Любимые']
 const progress=new Map()
 const sessionKey=id=>'aeon.kitchen.'+id+(id==='apples'&&get(id)?.steps===bakedApples.steps?'.whole':'')
 function state(x){
  if(!progress.has(x.id)){
   let p
   try{p=JSON.parse(sessionStorage.getItem(sessionKey(x.id)))}catch{}
   progress.set(x.id,p&&Array.isArray(p.checked)&&Number.isInteger(p.at)&&p.at>=0&&p.at<lines(x.steps).length?p:{checked:[],at:0})
  }
  return progress.get(x.id)
 }
 function sync(id,clear=false){
  const key=sessionKey(id)
  if(clear)progress.delete(id)
  try{if(clear)sessionStorage.removeItem(key);else sessionStorage.setItem(key,JSON.stringify(progress.get(id)))}catch{}
  const list=document.getElementById('ckList')
  if(list)list.innerHTML=cards()
 }
 const hero=()=>'<span class="ckHeading"><small>Пространство　/　Кухня</small><strong>Кулинарная книга</strong><span>Рецептов · '+all().length+'　 Приготовлено · '+all().filter(x=>x.tried).length+'</span></span>'+engraving()
 const preview=()=>btn('nav',hero(),'kitchen','ckCover')
 const status=x=>x.tried?'Приготовлено':'В планах'
 const stars=c=>c?.rating?'　★ '+c.rating+'/5':''
 const meta=x=>[x.method,x.steps.match(/\d{2,3}\s*°[СC]/)?.[0]].filter((v,i)=>v&&(!i||!x.method.includes(v))).join(' · ')
 function cards(){
  const terms=normal(query.trim()).split(/\s+/)
  return all().filter(x=>{
   if(![true,!x.tried,x.tried,x.favorite][tab])return false
   const index=normal([x.title,meta(x),x.ingredients,x.steps,x.note,...(x.cooks||[]).map(c=>c.note)].join(' '))
   return terms.every(t=>index.includes(t))
  }).map(x=>{
   const p=state(x),last=x.cooks?.[0]
   const sub=p.active?'Продолжить · шаг '+(p.at+1)+' из '+lines(x.steps).length:last?dateLabel(last.date)+stars(last):status(x)
   return '<article class="ckTile '+(x.id==='apples'?'ckFruit':'')+'">'+
    btn('ckRead','<span><small>'+E(sub)+'</small><strong>'+E(x.title)+'</strong>'+E(meta(x))+'</span>'+plate(x.id),x.id,'ckCard')+
    btn('ckFav','<span aria-label="'+(x.favorite?'Из любимых':'В любимые')+'">'+(x.favorite?'★':'☆')+'</span>',x.id,'ckStar'+(x.favorite?' on':''))+'</article>'
  }).join('')||'<div class="ckEmpty">'+(query.trim()?'Совпадений нет':tab===3?'Звёздочка на карточке добавляет блюдо в любимые.':tab===1?'Здесь появятся рецепты со статусом «В планах».':tab===2?'Здесь появятся приготовленные блюда.':'Новый рецепт можно добавить кнопкой «+ Рецепт».')+(tab||query?btn('ckClear','Показать все','','link'):'')+'</div>'
 }
 const page=()=>`<section class="ckBook"><div class="line">${btn('area',I('back')+'Пространство','home','link')}${btn('ckEdit',I('plus')+'Рецепт','','primary')}</div>
 <div class="ckCover">${hero()}</div>
 <div class="ckSearch">${I('search')}<input type="search" id="ckFind" value="${E(query)}" aria-label="Поиск рецептов" placeholder="Блюдо, продукт или техника"></div>
 <div class="ckFilters">${tabs.map((t,i)=>btn('ckTab',t,String(i),i===tab?'chosen':'')).join('')}</div>
 <div id="ckList">${cards()}</div></section>`
 document.addEventListener('input',e=>{
  if(e.target.id==='ckFind'){query=e.target.value;document.getElementById('ckList').innerHTML=cards()}
 })
 actions.ckTab=i=>{tab=+i;draw()}
 actions.ckClear=()=>{query='';tab=0;draw()}
 const commit=(rows,msg,stay=false)=>save(v=>{v.recipes=rows;v.recipeEdition=2},msg,stay)
 function list(x,k){
  const p=state(x)
  return lines(x[k]).map((t,i)=>{
   const key=k+i
   return `<label class="ckStep"><input type="checkbox" data-ck="${key}" ${p.checked.includes(key)?'checked':''}><span>${k==='steps'?(i+1)+'. ':''}${E(t)}</span></label>`
  }).join('')
 }
 const count=x=>state(x).checked.filter(k=>String(k).startsWith('ingredients')).length+' / '+lines(x.ingredients).length
 document.addEventListener('change',e=>{
  const key=e.target.dataset.ck
  if(!key)return
  const x=get(e.target.closest('[data-dish]').dataset.dish),p=state(x)
  p.checked=p.checked.filter(k=>k!==key)
  if(e.target.checked)p.checked.push(key)
  document.querySelectorAll('.ckCount').forEach(s=>s.textContent=count(x))
  sync(x.id)
 })
 const notes=x=>x.cooks?.length?'<details class="ckJournal"><summary>История · '+x.cooks.length+'</summary>'+x.cooks.map((c,i)=>'<p><b>'+dateLabel(c.date)+stars(c)+'</b>'+E(c.note)+btn('ckAmend','Исправить',x.id+'/'+i,'link')+'</p>').join('')+'</details>':''
 actions.ckRead=id=>{
  const x=forDisplay(get(id)),p=state(x)
  modal(x.title,`<div class="ckDetail" data-dish="${E(id)}">
   <div class="ckInfo">${plate(id)}<div><small>${status(x)}${stars(x.cooks?.[0])}</small><br>${E(meta(x).replace(' °',' °'))}</div></div>
   ${btn('ckCook',p.active?'Продолжить · шаг '+(p.at+1):'Готовить по шагам',id,'ckGo')}
   <div class="ckTabs">${btn('ckFav',x.favorite?'★ Любимое':'☆ В любимые',id,'quiet')+btn('ckEdit','Изменить',id,'quiet')}</div>
   ${notes(x)}${noteFor(x)?'<p>'+E(x.note)+'</p>':''}
   <details open><summary>Продукты <span class="ckCount">${count(x)}</span></summary>${list(x,'ingredients')}</details>
   <details open><summary>Шаги</summary>${list(x,'steps')}</details>
   ${btn('ckTried','Приготовлено',id,'ckGo')+btn('ckReset','Сбросить отметки',id,'link')}</div>`)
 }
 actions.ckReset=id=>{sync(id,true);actions.ckRead(id)}
 actions.ckFav=id=>{
  const x=get(id)
  commit(all().map(r=>r.id===id?{...r,favorite:!r.favorite}:r),'',true)
  const button=document.querySelector('#body [data-do="ckFav"]')
  if(button)button.textContent=x.favorite?'☆ В любимые':'★ Любимое'
 }
 actions.ckCook=id=>{
  const x=forDisplay(get(id)),p=state(x),steps=lines(x.steps)
  p.at=Math.max(0,Math.min(steps.length-1,p.at))
  p.active=true;sync(id)
  modal(x.title,`<div class="ckDetail ckCooking" data-dish="${E(id)}">
    <small>Шаг ${p.at+1} из ${steps.length}</small>
    <div class="ckMeter">${steps.map((_,i)=>'<i class="'+(i<=p.at?'lit':'')+'"></i>').join('')}</div>
    <div class="ckInstruction">${E(steps[p.at]).replace(/\d+(?:[–-]\d+)?\s*(?:°[СC]|минут[уы]?|мин\.)/g,'<mark>$&</mark>')}</div>
    <div class="ckTabs">${btn(p.at?'ckPrev':'ckRead',p.at?'Назад':'К рецепту',id,'quiet')+btn(p.at===steps.length-1?'ckTried':'ckNext',p.at===steps.length-1?'Готово':'Дальше',id,'ckGo')}</div>
    <details><summary>Продукты <span class="ckCount">${count(x)}</span></summary>${list(x,'ingredients')}</details>
    ${x.cooks?.[0]?.note?'<p>В прошлый раз · '+E(x.cooks[0].note)+'</p>':''}
    ${noteFor(x)?'<p>'+E(x.note)+'</p>':''}
    ${btn('ckRead','Весь рецепт',id,'link')}</div>`)
 }
 actions.ckNext=id=>{
  const p=state(get(id))
  if(!p.checked.includes('steps'+p.at))p.checked.push('steps'+p.at)
  p.at++;actions.ckCook(id)
 }
 actions.ckPrev=id=>{state(get(id)).at--;actions.ckCook(id)}
 actions.ckAmend=key=>{
  const [id,index]=key.split('/'),x=get(id),c=x.cooks[index]
  modal(dateLabel(c.date),select('Личная оценка','rating',ratings,c.rating)+
   '<label>Заметка на будущее'+textarea('note',c.note,'',800)+'</label>'+btn('ckForget','Удалить эту запись',key,'link'),f=>{
    const cooks=x.cooks.slice()
    cooks[index]={...c,rating:+f.rating,note:f.note.trim()}
    commit(all().map(r=>r.id===id?{...r,cooks}:r),'Запись обновлена')
    actions.ckRead(id)
   })
 }
 actions.ckForget=key=>{
  const [id,index]=key.split('/')
  modal('Удалить запись?', '<p>'+E(get(id).title)+' · '+dateLabel(get(id).cooks[index].date)+'</p>',()=>{
   commit(all().map(r=>r.id===id?{...r,cooks:r.cooks.filter((_,i)=>i!==+index)}:r),'Запись удалена')
   actions.ckRead(id)
  },'Удалить')
 }
 const ratings=['Без оценки','★','★★','★★★','★★★★','★★★★★']
 actions.ckTried=id=>{
  const x=get(id)
  modal('Результат приготовления',`<div class="ckDetail"><div class="ckInfo">${plate(id)}<b>${E(x.title)}</b></div></div>`+
   select('Личная оценка','rating',ratings,0)+
   '<label>Заметка на будущее'+textarea('note','','Время, температура, что изменить…',800)+'</label>',f=>{
    const entry={date:today(),rating:+f.rating,note:f.note.trim()}
    tab=0;query=''
    commit(all().map(r=>r.id===id?{...r,tried:true,cooks:[entry,...(r.cooks||[])]}:r),'Сохранено в истории рецепта')
    sync(id,true)
   },'Сохранить результат')
 }
 actions.ckDelete=id=>modal('Удалить рецепт?', '<p>'+E(get(id).title)+' · вместе с историей приготовления</p>',()=>{commit(all().filter(x=>x.id!==id),'Рецепт удалён');sync(id,true)},'Удалить')
 actions.ckEdit=id=>{
  const x=forDisplay(get(id))||{}
  const area=(title,key,max)=>'<label>'+title+textarea(key,x[key]||'','',max)+'</label>'
  modal(x.id?'Изменить рецепт':'Новый рецепт',
   field('Блюдо','title',x.title,'text','required maxlength="96"')+
   field('Техника, время и порции','method',x.method,'text','maxlength="60" placeholder="Аэрогриль · 15 мин · 2 порции"')+
   area('Продукты · каждый с новой строки','ingredients',5000)+area('Шаги · каждый с новой строки','steps',5000)+area('Заметки','note',1500)+
   select('Статус','tried',['В планах',tabs[2]],x.tried?1:0)+check('favorite','Любимое',x.favorite)+(x.id?btn('ckDelete','Удалить рецепт',id,'link'):''),
   f=>{
    if(!f.title.trim()||!f.ingredients.trim()||!f.steps.trim())throw Error('Для сохранения нужны название, продукты и шаги.')
    const row={...x,id:x.id||crypto.randomUUID(),title:f.title.trim(),method:f.method.trim(),ingredients:f.ingredients.trim(),steps:f.steps.trim(),note:f.note.trim(),tried:f.tried==='1',favorite:!!f.favorite}
    tab=0;query=''
    commit(x.id?all().map(r=>r.id===id?row:r):[row,...all()],'Рецепт сохранён')
    if(x.id&&(row.ingredients!==x.ingredients||row.steps!==x.steps))sync(id,true)
   })
 }
 return {page,preview}
}
