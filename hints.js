import {A,key,aspects} from './core.js'
import {icon,esc,glyph} from './ui.js'

function popup(name,html){
 const d=document.createElement('dialog')
 d.className='aidBox'
 d.setAttribute('aria-label',name)
 d.innerHTML='<div class="aidHead"><h2>'+esc(name)+'</h2><button type="button" aria-label="Закрыть">'+icon('close')+'</button></div>'+html
 document.body.append(d)
 d.querySelector('button').onclick=()=>d.close()
 d.onclick=e=>{
  if(e.target!==d)return
  const r=d.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()
 }
 d.onclose=()=>d.remove()
 d.showModal()
 return d
}

// Browse a local copy. Only a final selection changes the underlying form.
export function destinationPath(nodes,aspect,id){
 const index=new Map(nodes.filter(x=>x.aspects.includes(aspect)).map(x=>[key(x),x]))
 const names=[],seen=new Set()
 while(index.has(id)&&!seen.has(id)){
  seen.add(id)
  const x=index.get(id)
  names.unshift(x.title)
  id=x.parent
 }
 return [A[aspect].name,...(names.length?names:['Без проекта'])].join(' › ')
}
export function pickDestination(nodes,aspect,current,choose){
 const d=popup('Выберите Аспект','<div class="destNav"></div><div class="destRows"></div>')
 d.classList.add('destPicker')
 const title=d.querySelector('h2'),nav=d.querySelector('.destNav'),list=d.querySelector('.destRows')
 const finish=(a,id)=>{choose(a,id);d.close()}
 const group=a=>nodes.filter(x=>x.aspects.includes(a))
 const norm=s=>s.toLowerCase().replaceAll('ё','е').trim()
 const arrow='<span class="destArrow">'+icon('back')+'</span>'
 function reset(name){
  nav.replaceChildren();list.replaceChildren();list.scrollTop=0
  title.textContent=name
  title.tabIndex=-1;title.focus({preventScroll:true})
 }
 function first(){
  reset('Выберите Аспект')
  const rows=aspects.filter(a=>a.id==='art'||group(a.id).length)
  rows.sort((a,b)=>Number(b.id===aspect)-Number(a.id===aspect))
  list.innerHTML=rows.map(({id,name})=>'<button type="button" data-aspect="'+id+'">'+glyph(id)+'<span>'+name+'</span><small>'+group(id).length+'</small>'+arrow+'</button>').join('')
  list.onclick=e=>{
   const b=e.target.closest('[data-aspect]')
   if(b)projects(b.dataset.aspect,[])
  }
 }
 function projects(a,trail){
  const entries=group(a).sort((x,y)=>x.title.localeCompare(y.title,'ru'))
  const here=trail.at(-1),ids=new Set(entries.map(key)),seen=new Set(trail.map(key))
  const children=x=>entries.filter(y=>!seen.has(key(y))&&(y.parent===key(x)||y.alsoUnder?.includes(key(x))))
  const local=here?children(here):entries.filter(x=>!ids.has(x.parent))
  reset(here?.title||A[a].name)
  const back=trail.length>1?trail.at(-2).title:here?A[a].name:'Аспекты'
  nav.innerHTML='<button type="button" class="destBack">'+icon('back')+'<span>'+esc(back)+'</span></button>'+
   (!here&&entries.length?'<input type="search" aria-label="Поиск внутри Аспекта" placeholder="Поиск в Аспекте" autocomplete="off">':'')
  nav.querySelector('button').onclick=()=>here?projects(a,trail.slice(0,-1)):first()
  const input=nav.querySelector('input')
  function render(){
   const q=norm(input?.value||'')
   const rows=q?entries.filter(x=>norm(x.title).includes(q)):local
   const self=here?'<button type="button" class="destSelf" data-pick-here>'+icon('check')+'<span>Выбрать '+(here.kind==='topic'?'это направление':'этот проект')+'</span></button>':''
   list.innerHTML=self+rows.map(x=>{
    const id=key(x),count=q?0:children(x).length
    const info=q?destinationPath(entries,a,id).split(' › ').slice(0,-1).join(' › '):(x.kind==='topic'?'Направление':'Проект')+(count?' · Внутри '+count:'')
    return '<button type="button" data-target="'+esc(id)+'" aria-current="'+(a===aspect&&id===current)+'"><span>'+esc(x.title)+'<small>'+esc(info)+'</small></span>'+(a===aspect&&id===current?icon('check'):'')+(count?arrow:'')+'</button>'
   }).join('')+(!rows.length?'<p>'+(q?'Ничего не найдено':'Здесь пока нет проектов и направлений.')+'</p>':'')+
    (!q&&!here&&a==='art'?'<button type="button" class="destSelf" data-clear>Творчество без проекта</button>':'')
   list.scrollTop=0
   list.onclick=e=>{
    const b=e.target.closest('button')
    if(!b)return
    if(b.hasAttribute('data-clear'))return finish('art','')
    if(b.hasAttribute('data-pick-here'))return finish(a,key(here))
    const x=rows.find(y=>key(y)===b.dataset.target)
    if(!x)return
    if(!q&&children(x).length)projects(a,[...trail,x])
    else finish(a,key(x))
   }
  }
  if(input)input.oninput=render
  render()
 }
 first()
}

// Keep the real value in the form. Browsing, changing filters and cancelling never modify it.
export const parentField='<div class="attach"><input type="hidden" name="parent" id="parent"><span>Проект или направление</span><button type="button" aria-haspopup="dialog" data-parent></button></div>'
export function bindParent(events,base,areas){
 const value=document.getElementById('parent'),button=document.querySelector('[data-parent]')
 if(!button)return
 const index=new Map(),self=base&&key(base)
 for(const e of events){
  if(e.kind!=='project'&&e.kind!=='topic')continue
  const id=key(e)
  if(id===self)continue
  if(!index.has(id)||index.get(id).date<=e.date)index.set(id,e)
 }
 if(!index.size&&!base?.parent){button.parentElement.hidden=true;return}
 function ancestors(id){
  const chain=[],seen=new Set([id])
  for(let k=index.get(id)?.parent;k&&!seen.has(k);k=index.get(k)?.parent){
   seen.add(k);chain.unshift(k)
  }
  return chain
 }
 const path=id=>ancestors(id).map(k=>index.get(k)?.title).filter(Boolean)
 function choose(id){
  value.value=id
  value.dispatchEvent(new Event('input',{bubbles:true}))
  const selected=index.get(id)
  const title=selected?[...path(id),selected.title].join(' › '):(id?'Сохранённая связь':'Нет')
  button.innerHTML='<span>'+esc(title)+'</span>'+icon('down')
  button.setAttribute('aria-label','Проект или направление · '+title)
 }
 choose(base?.parent||'')
 button.onclick=()=>{
  const active=areas().filter(Boolean)
  const related=e=>e.aspects.some(a=>active.includes(a))
  const rows=[...index].sort(([,a],[,b])=>Number(a.progress===100)-Number(b.progress===100)||b.date.localeCompare(a.date)||a.title.localeCompare(b.title,'ru'))
  const d=popup('Проект или направление',
   '<div class="aidFilter"><input type="search" aria-label="Поиск по названию" placeholder="Поиск по названию" autocomplete="off">'+
   '<div class="aidModes"><button type="button">По Аспектам</button><button type="button">Все</button></div>'+
   '<p></p><button class="detach" type="button">Без связи</button></div><div class="aidList"></div>')
  const query=d.querySelector('input'),[local,all]=d.querySelectorAll('.aidModes button'),list=d.querySelector('.aidList')
  const open=new Set([...ancestors(value.value),value.value])
  let global=!!index.get(value.value)&&!related(index.get(value.value))
  const normalize=s=>s.trim().toLowerCase().replaceAll('ё','е')
  function render(){
   const term=normalize(query.value)
   // A search also finds projects outside the current Aspects.
   const showAll=global||!!term
   local.setAttribute('aria-pressed',String(!showAll))
   all.setAttribute('aria-pressed',String(showAll))
   d.querySelector('p').textContent=showAll?'Все Аспекты':active.map(a=>A[a].name).join(' · ')
   const visible=rows.filter(([id,e])=>(showAll||related(e))&&normalize(e.title).includes(term)&&(!self||!ancestors(id).includes(self)))
   const ids=new Set(visible.map(([id])=>id)),children=new Map(),seen=new Set()
   for(const [id,e] of visible){
    const parent=!term&&ids.has(e.parent)?e.parent:''
    if(!children.has(parent))children.set(parent,[])
    children.get(parent).push(id)
   }
   const output=[],stack=(children.get('')||[]).map(id=>[id,0]).reverse()
   while(stack.length){
    const [id,level]=stack.pop()
    if(seen.has(id))continue
    seen.add(id)
    const e=index.get(id),kids=children.get(id)||[],expanded=open.has(id)
    const desc=e.kind==='topic'?'Направление':e.ongoing?'В развитии':e.progress===100?'Завершён':'Проект · '+e.progress+'%'
    const toggle=kids.length?'<button type="button" class="twig" data-fold="'+esc(id)+'" aria-label="'+esc((expanded?'Свернуть ':'Раскрыть ')+e.title)+'" aria-expanded="'+expanded+'">'+icon('down')+'</button>':'<i></i>'
    const info=[desc,...(term?path(id):[]),...(showAll||e.aspects.length>1?[e.aspects.map(a=>A[a].name).join(' + ')]:[])].join(' · ')
    output.push('<div class="treeLine" style="--indent:'+Math.min(5,level)*13+'px">'+toggle+
     '<button type="button" data-choice="'+esc(id)+'" aria-pressed="'+(value.value===id)+'"><span>'+esc(e.title)+'</span><small>'+esc(info)+'</small></button></div>')
    if(expanded)for(let i=kids.length-1;i>=0;i--)stack.push([kids[i],level+1])
   }
   list.innerHTML=output.join('')||
    '<p>'+(showAll?'Совпадений нет. Попробуйте другое название.':'Здесь пока нет проектов и направлений. Посмотрите «Все» или оставьте запись без связи.')+'</p>'
   list.scrollTop=0
  }
  local.onclick=()=>{global=false;query.value='';render()}
  all.onclick=()=>{global=true;render()}
  query.oninput=render
  d.querySelector('.detach').onclick=()=>{choose('');d.close()}
  list.onclick=e=>{const b=e.target.closest('button');if(!b)return
   if(b.hasAttribute('data-fold')){
    const k=b.dataset.fold,top=list.scrollTop
    if(open.has(k))open.delete(k);else open.add(k)
    render();list.scrollTop=top
    Array.from(list.querySelectorAll('[data-fold]')).find(el=>el.dataset.fold===k)?.focus({preventScroll:true})
   }else{choose(b.dataset.choice);d.close()}}
  render()
 }
}

const kindTips={
 activity:'Разовое занятие, например поездка или урок. Можно связать с проектом. Процент его готовности останется прежним.',
 project:'Дело с конечным результатом. Укажите общую готовность. Для продолжения используйте то же название и те же Аспекты.',
 achievement:'Отдельный результат, который хочется сохранить как самостоятельную звезду в Нексусе.',
 record:'Лучший результат с измеримым значением. Одинаковые названия и Аспекты объединяют историю рекорда.',
 topic:'Долгосрочное направление без конечного процента, например изучение языка. К нему можно привязывать занятия.'
}
const fieldTips={
 repeatContext:'Сохранить текущий режим на период. В любой день его можно изменить отдельно.',
 through:'Включая последний день. На следующий день снова действует обычный режим, если не задан другой интервал.',
 wordGoal:'Количество слов за день. Для дополнения записи снова нажмите квадрат задачи и укажите новый итог.',
 writingProject:'Выбранный проект будет подставляться при выполнении задачи в плане.',
 start:'С этого дня новые задачи будут добавляться при запуске дня по выбранному расписанию.',
 second:'Выберите, если занятие относится сразу к двум Аспектам. Оно получит дополнительную связь в Нексусе. Дополнительные XP не начисляются. Покупки в поездке записываются отдельно в Финансах.',
 parent:'Связывает запись с существующим проектом или направлением в Нексусе. Сначала видны проекты выбранных Аспектов. «Все» и поиск охватывают весь журнал. Для самостоятельного события оставьте «Нет».',
 baseline:'Готовность к началу учёта. Эта запись сохранит проект без XP, наград и зачёта дня. Для новых результатов снимите отметку.',
 linkWriting:'Привязать проект к шаблону писательства и применить его цель к совпадающей задаче открытого дня. Уже внесённые слова сохранятся.',
 progress:'Сколько готово от всего проекта на эту дату. Если было 60% и сделана ещё десятая часть, укажите 70%. При 100% проект считается завершённым.',
 title:'Короткое название для Хроники и Нексуса. Для продолжения проекта сохраняйте название и набор Аспектов.',
 skill:'Под этим названием собирается практика в Мастерстве. Используйте одно и то же название для занятий одним навыком.',
 effort:'Награда за всю карточку. Одна сложная работа даёт 70 XP, крупная серия — 160 XP. Не учитывайте отдельно уже зачтённые части.',
 weight:'Масштаб влияет на базовый опыт. Рутина даёт 0 XP, небольшой результат 10, обычный 30, значимый 70, крупный 160. В Творчестве за одно название в одном проекте в один день учитывается максимум. Другие работы не теряют XP за общий навык. Финансы и отдых опыта не дают.',
 task:'Свяжите результат с задачей того же дня. Задача закроется без повторной записи. Для спонтанного занятия оставьте «Вне плана».',
 a:'Выберите сферу жизни, к которой относится запись. Она определяет, где искать результат.',
 trainingMode:'По дням недели занятия появляются в выбранные дни. Плавающий цикл чередует силовую и бег после реальных тренировок. День отдыха выбирается в плане дня.',
 cycleFirst:'Занятие, с которого начнётся новый цикл. После первой тренировки очередь зависит от записанных результатов.',
 weeklyMorning:'Добавлять зарядку при открытии дня, даже в день отдыха от тренировок.',
 syncSpanish:'Поставить недельную цель по испанскому равной числу выбранных дней при этом сохранении.',
 tier:'Уровень плана зависит от выполнения главного квеста и доли выполненных задач с учётом сложности.',
 atTime:'Время в плане дня. Уведомления не отправляются.',
 taskMode:'Разовая закрывается отметкой, поэтапная позволяет сохранять проценты, количественная закрывается при достижении цели.',
 countGoal:'Сколько нужно сделать за день. Можно перевыполнить план.',
 countUnit:'Что считаем, например страницы или повторы. Для текста в Творчестве укажите «слов», для публикаций в Присутствии — «постов».',
 due:'Крайний срок. Поле «В план на» задаёт день, когда предстоит заняться задачей.',
 date:'Дата, под которой появится запись. Для прошедшего события выберите день, когда оно произошло.',
 time:'Время события в Хронике. При записи задним числом можно заменить текущее время.',
 note:'Необязательные детали для себя. Можно оставить воспоминание или пояснить результат.',
 fresh:'Сколько новых слов изучено за занятие. Введите число один раз.',
 reviews:'Сколько слов повторено. Повторы не увеличивают размер словаря.',
 learned:'Необязательная отметка о проверке знания слов. Не прибавляет их к словарю повторно.',
 drills:'Число выполненных упражнений в этом занятии.',
 minutes:'Общая длительность в минутах. Например, для четырёх часов введите 240.',
 amount:'Введите положительную сумму в рублях. Вид операции определит, как изменится остаток.',
 category:'Уточняет группу записи. Для сравнения похожих занятий или расходов выбирайте одну категорию.',
 impulse:'Отметьте спонтанную покупку, чтобы видеть такие траты отдельно в аналитике.',
 license:'Используйте приобретённую лицензию один раз для подходящей покупки. Сумма всё равно учитывается в расходах.',
 budget:'Подтверждение, что покупка укладывается в реальный бюджет. Игровая лицензия сама по себе денег не добавляет.',
 load:'Физическая нагрузка уменьшает запас HP за день. Выберите по ощущениям, отдельно от сложности результата.',
 distance:'Длина пробежки в километрах. Вместе со временем нужна для расчёта темпа.',
 runMin:'Полное число минут пробежки. Один час и пять минут — 65.',
 runSec:'Остаток секунд после полных минут, от 0 до 59.',
 sets:'Укажите число повторений в каждом подходе через пробел. Например, 8 7 5 даст 20 повторений за три подхода.',
 mode:'Как построено упражнение. При увеличении или снижении повторов по ступеням выберите «Лесенка».',
 exercise:'Название движения или норматива. Используйте одно название, чтобы сравнивать результаты.',
 quality:'Для самостоятельной работы выберите «Практика», для изучения материала — «Знакомство», для контрольного задания — «Проверка знаний». Знакомство не добавляет Мастерство.',
 count:'Сколько единиц выполнено за это занятие. В тесте это общее число заданий, включая ошибки.',
 correct:'Сколько заданий выполнено верно из общего числа за эту попытку.',
 posts:'Укажите, сколько постов опубликовано. Изменение этой записи заменяет её число. Новые записи прибавляются к итогу.',
 words:'Число слов за эту сессию. Значения из отдельных записей складываются.',
 result:'Запишите измеримый итог с единицами, например время забега или число повторений.',
 bed:'Время засыпания перед этим днём. Для расчёта HP также заполните пробуждение.',
 wake:'Время пробуждения. AEON учитывает переход через полночь.',
 noSleep:'Выберите, если сна действительно не было. При неизвестном времени оставьте оба поля пустыми.',
 nap:'Суммарное время дневного сна в минутах. Учитывается при расчёте HP.',
 context:'Режим дня задаёт доступность Аспектов. В отпуске по умолчанию приостановлена Работа, в поездке — Пространство. Отдых и Финансы остаются доступны.',
 health:'Самочувствие задаёт ограничения на день. Если выбрано недомогание, болезнь или травма, уточните степень.',
 severity:'Степень ограничения снижает максимум HP. При тяжёлой степени Атлетика ставится на паузу.',
 quest:'Выберите одну важную задачу дня. Для любого уровня плана её нужно выполнить.',
 morning:'Добавляет зарядку в план при открытии дня. Она учитывается с минимальным весом.',
 choice:'Перенос создаст задачу на другую дату. Объективная причина исключает задачу из оценки. Пропуск сохраняет её невыполненной.',
 tension:'Субъективное напряжение за день для истории самочувствия. Само по себе баллы не снижает.',
 sweet:'Приблизительная отметка за весь день. «Не отмечено» оставляет поле пустым, а 0 означает день без сладкого.',
 breach:'Отмечайте только существенное нарушение с последствиями без объективной причины. Возможен штраф. Отдых и обычный перенос сюда не относятся.',
 cash:'Остаток до первой внесённой операции. AEON прибавляет доходы и вычитает расходы и чистые накопления.',
 reserve:'Месячная цель по резерву. Чистые накопления сначала заполняют её.',
 buffer:'Дополнительная цель на месяц. Сюда относятся накопления сверх резерва.',
 total:'Общий дневной лимит лент и игр. Действует одновременно с отдельными лимитами. Поездки сюда не входят.'
}

const actions={
 areaTools:'Создайте проект, направление, регулярную задачу, достижение или рекорд в этом Аспекте.',
 linkAccept:'Если показана похожая запись, убедитесь, что это разные работы. Отменить зачёт можно в истории LINK.',
 linkPass:'Убрать работу из очереди без начисления. Её можно вернуть в истории LINK.',
 linkBatch:'Сначала откроется список работ с общим изменением опыта. Работы с возможными дублями останутся на отдельную проверку.',
 linkTab:'Переключайте обзор, очередь, историю операций и настройки источника. Проверка событий доступна на вкладке «На проверке».',
 linkMode:'Оставьте автоматический зачёт для однозначных случаев или проверяйте каждое новое событие вручную.',
 linkRetro:'Разбор публикаций сайта по дням с 15 декабря. Просмотр не меняет ни журнал, ни опыт.',
 linkDetail:'Открыть состав операции. Перед отменой появится расчёт изменения опыта.',
 linkUndo:'Отменить только выбранную операцию. События подключённой хронологии вернутся на проверку.',
 linkProposal:'Покажет влияние на опыт. Прошлые события уже входят в исходное число, поэтому счётчик не удвоится.',
 linkIgnore:'Закройте эту группу, если вы уже внесли работу вручную. Пропуск можно отменить в истории LINK.',
 linkMemo:'Сохранить в Хронике без опыта и без изменения плана.',
 linkPick:'Откройте подборку, чтобы сверить её с журналом, выбрать день работы и принять решение.',
 linkDay:'Фильтр по дате публикации. Повторное нажатие покажет весь период.',
 linkOpen:'Свяжите счётчик с опубликованной хронологией «Разделённого мира». Проверки работают при открытом приложении и доступе к сети.',
 linkPreview:'Чтение сайта без записи в журнал. Перед подключением вы увидите число событий и выбранную цель.',
 linkSetup:'Выберите существующую Хронологию или создайте её вместе со счётчиком.',
 linkCheck:'Сверить номера с сайтом. Новые события текущего открытого дня попадут в план автоматически, если нет сомнений в дате и ручных отметок.',
 linkToggle:'Во время паузы ЭОН не обращается к сайту. После возобновления новые события сначала попадут на проверку.',
 linkRemove:'Остановить синхронизацию и забыть список номеров. Расписание и зачтённые результаты сохранятся.',
 linkReview:'Отметьте события за один день. LINK предложит вычесть уже внесённое вручную из прибавки.',
 linkAll:'Отметить все события в очереди или снять все отметки.',
 linkAdd:'Сверьте количество уже внесённых событий. До подтверждения итог дня не изменится.',
 linkSkip:'Убрать выбранные события из очереди без опыта и изменений плана. При повторной проверке они не вернутся.',
 start:'Откройте день, чтобы учесть сон, режим и регулярные задачи. Для прошедшей даты можно восстановить известные факты.',
 chooseDate:'Переход к другой дате для просмотра или дополнения журнала.',
 dayInfo:'Оценка, опыт и награда за день. Разверните «Как рассчитаны итоги», чтобы увидеть вклад Аспектов.',
 health:'Здесь можно уточнить время сна, самочувствие и режим дня. HP пересчитаются.',
 quick:'Добавьте то, что уже произошло. Для будущего дела используйте «Задача».',
 task:'Запланируйте дело на выбранную дату. Если результат уже записан, создавать задачу задним числом не обязательно.',
 taskEdit:'Откройте задачу, чтобы уточнить план, прогресс или причину переноса.',
 tier:fieldTips.tier,quest:fieldTips.quest,pickQuest:fieldTips.quest,createQuest:fieldTips.quest,
 resolve:fieldTips.choice,closingTask:fieldTips.choice,
 done:'Отметка выполнения или переход к вводу результата. Уже отмеченную задачу не нужно ещё раз записывать через «+».',
 finish:'Проверка результатов, состояния и впечатлений. Итог сохранится на последнем шаге.',
 closeState:'Перейти к оценке самочувствия и напряжения перед закрытием дня.',
 log:'Запишите состоявшееся занятие или операцию в этом Аспекте. Если задача уже есть в плане, её можно связать с результатом.',
 event:'Посмотреть или исправить эту запись. После сохранения итоги и карта пересчитаются.',
 project:'Создайте проект с процентом готовности, отдельное достижение, рекорд или направление.',
 projectArea:kindTips.project,
 note:'Воспоминание или важное событие для Хроники. Само по себе не даёт XP и не создаёт звезду.',
 dailyGoals:'Настраивает ежедневную публикацию и 300 слов для текущего текста, включая субботу и воскресенье. Перед сохранением покажет обе задачи.',
 volumeScope:'Выберите площадку, текст или общий итог. Неделя считается с понедельника, месяц с первого числа. Фактический результат может превышать цель.',
 restWorkout:'Сохранить очередь и серию. Сегодня тренировка исключается из плана, зарядка остаётся. До завершения дня решение можно отменить.',
 returnWorkout:'Вернуть тренировку и отменить день отдыха.',
 swapWorkout:'Разовая замена. Следующая тренировка будет зависеть от того, что записано сегодня.',
 basePreset:'Заполнить форму с ежедневной основой и плавающим циклом. Можно поменять любую настройку перед сохранением.',
 weekPlan:'Создаёт регулярные задачи. Снимите отметку у ненужных занятий. Уже открытый день можно оставить без изменений.',
 diagnostics:'Показывает настройки и сводные показатели для проверки. Передача происходит только через буфер обмена по вашему выбору.',
 copyCheck:'Копирует текст сводки в буфер обмена. Вставьте его в личный диалог.',
 checkRelease:'Проверяет доступность новой сборки при подключении к сети.',
 applyRelease:'Перезапускает AEON с загруженным обновлением. Журнал остаётся на устройстве.',
 planSpanish:'Добавляет занятие в уже открытый день. Можно сразу выбрать все семь дней недели. Остальное расписание сохранится.',
 spanish:'Внесите занятие испанским. Открытая задача из недельного шаблона будет выбрана автоматически.',
 habits:'Расписание повторяющихся задач. Зарядка включается отдельно в «Нормах и целях».',
 habit:'Выберите дни недели, когда дело должно появляться в плане.',
 stopHabit:'Остановить добавление этой задачи в будущие дни.',
 intervals:'Один режим на несколько дней, например отпуск или командировка. Можно указать даты заранее.',
 interval:'Укажите начало и конец периода, чтобы применить один контекст к нескольким дням.',
 more:'Открывает Хронику, отчёты, расписание, настройки и другие разделы.',
 guide:'Открывает пошаговое руководство и поиск по темам.',
 setup:'Пошаговая настройка режима, целей и быстрых кнопок. Данные журнала сохраняются.',
 goals:'Настройте зарядку, дни практики, бюджет и лимиты развлечений.',
 export:'Скачает копию журнала. Сохраните её перед сменой устройства или очисткой данных браузера.',
 import:'Открывает выбор файла. Перед загрузкой можно проверить число записей и выбрать способ восстановления.',
 merge:'Добавляет недостающие записи, сохраняя текущие настройки и данные с совпадающими идентификаторами.',
 replace:'После подтверждения полностью заменит журнал данными из выбранного файла.',
 deleteEvent:'Удалит результат после подтверждения. Итоги пересчитаются, связанная задача вернётся в план.',
 removeNote:'Удаление личного события из Хроники.',
 agenda:'Показывает дела, поставленные на будущие даты.',
 backlog:'Незавершённые дела прошлых дней. Их можно перенести или снять с плана.',
 period:'Выберите длительность периода для анализа результатов.',
 report:'Показывает данные за период. У сохранённых отчётов можно сравнить исходный итог с пересчётом.',
 original:'Переключает исходный отчёт и актуальные расчёты. Повторной награды за период не будет.',
 ledger:'История начислений и списаний игровой валюты.',
 buy:'Проверьте стоимость и действие покупки. Используется игровая валюта AEON.',
 theme:'Применяет выбранное оформление интерфейса.',
 redeem:'Использовать предмет из инвентаря. Перед применением проверьте, для какой цели он нужен.',
 close:'Закрывает окно. Несохранённые изменения формы будут потеряны.',
 search:'Найдите звезду по названию или записи. Можно уточнить Аспект и тип.',
 time:'Выбор периода показывает, как росла карта. Данные вне периода остаются в журнале.',
 lines:'Показывает или скрывает линии между связанными звёздами. Сами связи сохраняются.',
 aspects:'Выберите Аспект, чтобы рассмотреть его область карты.',
 settings:'Параметры отображения Нексуса и работа с копиями журнала.',
 add:'Новая запись для карты. Для следующего этапа проекта откройте его звезду и добавьте результат.',
 update:'Добавляет очередной результат к существующей истории, сохраняя название и Аспекты.',
 hide:'Скрывает управление для просмотра галактики на весь экран.',
 reset:'Возвращает общий вид галактики.',plus:'Приблизить карту для просмотра отдельных звёзд.',minus:'Отдалить карту для общего обзора.',
 space:'Проведите пальцем для поворота, сведите или разведите два пальца для масштаба. Коснитесь звезды для просмотра истории.'
}
const pages={
 home:'План, состояние и факты выбранного дня. Здесь открывают день и подводят итоги.',
 areas:'Все сферы жизни. В каждой доступны её записи, показатели и проекты.',
 log:'Хроника хранит личные события и результаты по датам. Здесь можно исправить запись.',
 history:'Календарь, итоги дней и сравнение результатов за периоды.',
 settings:actions.goals+' Здесь же можно сохранить копию журнала.',
 shop:'Атриум позволяет потратить игровую валюту. Баланс в рублях ведётся отдельно в Финансах.',
 vault:'Приобретённые предметы и доступные оформления.',
 profile:'Уровень, накопленный опыт, Мастерство и серии занятий.'
}
function explain(el){
 const {do:action,id,pick}=el.dataset
 const code=el.name||el.id
 const name=({eA:'a',eB:'second',etype:'kind',ename:'title',edate:'date',main:'quest'})[code]||code
 const label=el.closest('label')
 const title=el.getAttribute('aria-label')||label?.firstChild?.textContent?.trim()||label?.innerText?.trim()||el.innerText?.trim().split('\n')[0]||el.placeholder||'Подсказка'
 let tip=fieldTips[name]||actions[action||el.id]
 if(action==='nav')tip=pages[id]
 if(el.dataset.mode!==undefined)tip=fieldTips.context
 if(el.dataset.count)tip='Настройте цель от 0 до 7 дней практики в неделю. Расписание выбирается отдельно в Привычках.'
 if(el.dataset.pref)tip=({labels:'Названия на карте. Звёзды останутся видны и без подписей.',gas:'Фон Нексуса. Можно убрать туманности, чтобы видеть только звёзды.',motion:'Плавность движения карты при навигации.',lines:actions.lines})[el.dataset.pref]
 if(el.dataset.n)tip='Открывает карточку звезды с историей результатов и связанными записями.'
 if(el.dataset.edit)tip=actions.event
 if(el.dataset.year!==undefined)tip='Показать рост карты за выбранный год.'
 if(el.closest('#panel')&&name==='time')tip=actions.time
 if(name==='end')tip='Последняя дата, когда действует выбранный режим. Она тоже входит в период.'
 if(name==='reason')tip='Необязательное пояснение, почему задача перенесена или снята с плана.'
 if(name==='to')tip='Когда задача снова появится в плане.'
 if(name==='tone')tip='Как это событие повлияло на настроение. Оценка дня от этой отметки не меняется.'
 if(name==='followers'||name==='views')tip='Сохраните показатель площадки на момент записи для сравнения со следующими результатами.'
 if(name==='scrub')tip='Проведите по шкале, чтобы увидеть карту на выбранный месяц.'
 if(name==='play')tip='Показывает появление звёзд по месяцам.'
 if(name==='apply')tip='Оставить на карте выбранный период.'
 if(name==='clearTime')tip='Вернуть на карту все месяцы и годы.'
 if(name==='back'||name==='setupBack')tip='Вернуться к предыдущему шагу.'
 if(name==='heading')tip=actions.aspects
 if(name==='query')tip=actions.search
 if(name==='instructions'||name==='help')tip=actions.guide
 if(name==='brand')tip=pages.home
 if(name==='fullSettings')tip=pages.settings
 if(name==='remove')tip=actions.deleteEvent
 if(action==='area')tip=A[id]?.desc+'. Откройте Аспект, чтобы увидеть статистику и последние записи.'
 if(pick!==undefined)tip='Кнопка этого Аспекта на Горизонте. Выберите четыре часто используемых Аспекта.'
 if(el.id==='linkDestination')tip='Выберите Аспект и откройте нужную ветку. Поиск показывает только проекты и направления этого Аспекта.'
 if(el.matches('[data-parent]'))tip=fieldTips.parent
 if(name==='kind')tip=el.selectedOptions[0].textContent+' — '+kindTips[el.value]+'\n\n'+Object.entries(kindTips).filter(([k])=>k!==el.value).map(([k])=>({activity:'Дело',project:'Проект',topic:'Направление',achievement:'Достижение',record:'Рекорд'})[k]+' — '+({activity:'разовое занятие',project:'общая готовность',topic:'группа записей',achievement:'отдельная звезда',record:'лучший показатель'})[k]).join('\n')
 if(name==='type'){
  const money={expense:'Расход уменьшает остаток.',income:'Доход увеличивает остаток.',saving:'Переводит деньги из остатка в накопления.',withdraw:'Возвращает деньги из накоплений в доступный остаток.'}
  tip=money[el.value]||(el.querySelector('[value=trip]')?'Для выезда выберите «Поездка», для прогулки — «Отдых». Только лента, короткие видео и игры расходуют лимиты. Название само по себе вид отдыха не меняет.':'Выберите вид занятия. От него зависят поля ниже и показатели, которые попадут в статистику.')
 }
 if(name.endsWith('Tier'))tip=fieldTips.tier
 if(name==='progress'&&el.type==='range')tip='Укажите, какая часть этой задачи уже выполнена. Для полного завершения используйте отметку выполнения в плане.'
 if(name==='mood')tip='Выберите общее настроение вечера. Это необязательная отметка для истории дня, без влияния на баллы.'
 if(name.startsWith('allow_'))tip='Снимите отметку, если сегодня этот Аспект недоступен. Его задачи не войдут в расчёт, но результат можно записать.'
 if(/^(wk|run|strength|spanish|post|write)\d$/.test(name))tip='Отметьте дни недели, в которые задача должна появляться автоматически.'
 if(['threads','shorts','mobile','pc'].includes(name))tip='Дневной лимит этого развлечения в минутах. Одновременно действует общий лимит.'
 if(['artGoal','languageGoal'].includes(name))tip='Сколько дней в неделю хочется заниматься. Несколько занятий за один день считаются одним днём практики.'
 if(el.matches('a[href*="nexus"]'))tip='Откроет Нексус — трёхмерную карту проектов, занятий и связей между Аспектами.'
 if(el.tagName==='SUMMARY')tip=({'Связи и подробности':'Здесь можно указать дополнительный Аспект и связать запись с проектом. Для обычной записи этот раздел можно пропустить.','Доступность Аспектов':'Отметьте доступные сегодня сферы. Снятая отметка исключит задачи Аспекта из оценки дня.'})[title]||'Открывает дополнительные сведения. Повторное нажатие свернёт раздел.'
 if(el.type==='submit')tip=el.closest('form')?.querySelector('#specific,#etype')?'Сохранит результат, пересчитает показатели и обновит Нексус. Для одной операции достаточно одной записи.':/Удалить|Заменить/.test(title)?'Подтверждает изменение данных. Для отмены закройте окно.':'Подтверждает введённые значения и завершает текущий шаг.'
 if(!tip&&el.matches('select'))tip='Доступные варианты — '+Array.from(el.options,o=>o.textContent).join(', ')+'.'
 return [title,tip||el.querySelector('small')?.textContent||'Подробности об этом разделе можно найти в руководстве AEON через значок «?» в верхней части экрана.']
}

let stop
export function askAboutControl(){
 if(stop){stop();return}
 const sheet=document.querySelector('#sheet[open],#panel[open]')
 const root=sheet||document.body
 const message=document.createElement('button')
 message.type='button'
 message.className='aidPrompt'
 message.innerHTML='<span>Коснитесь кнопки или поля</span>'+icon('close')
 message.setAttribute('aria-label','Коснитесь кнопки или поля. Отменить подсказку')
 if(sheet)sheet.firstElementChild.after(message)
 else root.append(message)
 root.classList.add('asking')
 const abort=new AbortController()
 const listen=(target,type,fn)=>target.addEventListener(type,fn,{capture:true,signal:abort.signal})
 const cancel=()=>{abort.abort();message.remove();root.classList.remove('asking');stop=null}
 stop=cancel
 if(sheet)listen(sheet,'close',cancel)
 const block=e=>{e.preventDefault();e.stopImmediatePropagation()}
 listen(document,'keydown',e=>{if(e.key==='Escape'){block(e);cancel()}else if(e.key==='Enter'&&e.target.matches('input,textarea,select')){block(e);e.target.click()}else if(e.target.matches('select,input,textarea')&&e.key!=='Tab')block(e)})
 listen(document,'submit',block)
 listen(document,'pointerdown',e=>{if(e.target.closest('canvas,#labels'))e.stopImmediatePropagation()})
 listen(document,'mousedown',e=>{if(e.target.closest('input,select,textarea'))block(e)})
 listen(document,'click',e=>{
  block(e)
  if(message.contains(e.target)||e.target.closest('.askAid')||e.target===sheet){cancel();return}
  let el=e.target.closest('button,a,summary,label,input,select,textarea,canvas')
  if(!el)return
  if(el.tagName==='LABEL')el=el.control||el
  const [title,tip]=explain(el)
  cancel()
  const d=popup(title,'<p class="aidText">'+esc(tip)+'</p><div class="aidFoot"><button type="button">Ещё подсказка</button><button type="button">Понятно</button></div>')
  const [more,ok]=d.querySelectorAll('.aidFoot button')
  more.onclick=()=>{d.close();askAboutControl()}
  ok.onclick=()=>d.close()
 })
}

const dismiss=globalThis.document?.querySelector('#dismiss,#close')
if(dismiss){
 const b=document.createElement('button')
 b.type='button';b.className='icon askAid';b.innerHTML=icon('help')
 b.setAttribute('aria-label','Подсказки по кнопкам и полям')
 b.onclick=askAboutControl
 dismiss.before(b)
}
