import {key} from './core.js'
import {moveStart} from './rhythm.js'
import {checkTree,verify} from './archive.js'

// Release days follow the original publication history in Moscow time.
export const releases=[
 {
  "id": "release_f594a574c481",
  "date": "2026-12-13",
  "title": "Первый запуск",
  "note": "Горизонт и Нексус открылись в одном приложении. Галактика стала личной, появилось руководство с поиском по 25 темам.",
  "commits": [
   "f594a574c481",
   "f31c76ef6f56"
  ]
 },
 {
  "id": "release_127d8516e182",
  "date": "2026-12-14",
  "title": "Первые шаги",
  "note": "Интерактивная настройка, быстрые кнопки, подсказки по нажатию и поиск проектов внутри Аспектов.",
  "commits": [
   "127d8516e182",
   "4daf9c38f6e7"
  ]
 },
 {
  "id": "release_01939fdb0f5f",
  "date": "2026-12-15",
  "title": "План недели",
  "note": "Первая зарядка с таймером, планирование недели, продление режима дня и проверка обновлений прямо в Эоне.",
  "commits": [
   "01939fdb0f5f",
   "c8c051b4f400"
  ]
 },
 {
  "id": "release_3cbbf6e102a1",
  "date": "2026-12-16",
  "title": "Цели и точка отсчёта",
  "note": "Дневные цели, статистика текстов и публикаций. Уже начатый проект можно внести с текущей готовностью без начисления XP.",
  "commits": [
   "3cbbf6e102a1",
   "4cf80b7d9487"
  ]
 },
 {
  "id": "release_aab03947ed6e",
  "date": "2026-12-16",
  "title": "Свободный ритм тренировок",
  "note": "Плавающий цикл тренировок с днями отдыха. Испанский можно добавить в открытый день, сохранив остальное расписание.",
  "commits": [
   "aab03947ed6e",
   "c1a091b0d580"
  ]
 },
 {
  "id": "release_2458f674ed46",
  "date": "2026-12-17",
  "title": "Анимированные итоги дня",
  "note": "Появились анимация ранга с повтором, прирост рукописи, счётчики задач, направления и языковые профили.",
  "commits": [
   "2458f674ed46",
   "0da45a992e08",
   "3aa581b2c402",
   "2ef8ea598929"
  ]
 },
 {
  "id": "release_474783ebdb43",
  "date": "2026-12-17",
  "title": "12.1 · Опыт и ранг дня",
  "note": "Опыт за результаты и оценка дня стали рассчитываться отдельно. Прошлые итоги сохранены.",
  "commits": [
   "474783ebdb43"
  ]
 },
 {
  "id": "release_308e9e95f3c4",
  "date": "2026-12-19",
  "title": "Растущие звёзды",
  "note": "Дерево направлений, короткая запись, рост звёзд в Нексусе и церемония повышения уровня с повтором.",
  "commits": [
   "308e9e95f3c4",
   "42082d6861a6"
  ]
 },
 {
  "id": "release_ecee99fc8d0d",
  "date": "2026-12-19",
  "title": "Прогноз тренировок",
  "note": "Цикл тренировок можно запускать с открытого дня, видеть будущую нагрузку и запланировать отдых. Расписание стало компактнее.",
  "commits": [
   "ecee99fc8d0d",
   "d0da57fc729b"
  ]
 },
 {
  "id": "release_e2a805e18407",
  "date": "2026-12-23",
  "title": "Проекты на пересечении Аспектов",
  "note": "Быстрое создание проектов, общие направления, ежедневные счётчики и первая история проекта с фильтрами по дням.",
  "commits": [
   "e2a805e18407",
   "6905d1f4464a",
   "cbf9158e9dff",
   "d4ea6dc3c217"
  ]
 },
 {
  "id": "release_ee8e7d98eca0",
  "date": "2026-12-23",
  "title": "AEON LINK · Первый запуск",
  "note": "Подключение хронологии сайта, проверка спорных записей, четыре вкладки, ретроспектива и отмена начислений.",
  "commits": [
   "ee8e7d98eca0",
   "c500528f22b5"
  ]
 },
 {
  "id": "release_0c5961de8d79",
  "date": "2026-12-23",
  "title": "Артефакты и звёздные короны",
  "note": "Витрина наград, шесть вращаемых 3D-артефактов и новые силуэты звёзд. У выбранной звезды появилась вращающаяся фотосфера.",
  "commits": [
   "0c5961de8d79",
   "6953e1a9a280",
   "b4266f782c3a"
  ]
 },
 {
  "id": "release_9c21be8decc8",
  "date": "2026-12-23",
  "title": "Восемь панорам",
  "note": "Первой появилась багровая планета Атлетики. За ней все остальные Аспекты получили свои пейзажи, показатели и прямые ссылки.",
  "commits": [
   "9c21be8decc8",
   "5af09fceddd7"
  ]
 },
 {
  "id": "release_48e9771a6b18",
  "date": "2026-12-23",
  "title": "Горизонт · Смена сезонов",
  "note": "Шестнадцать сочетаний времени года и суток. Освещение меняется по местному времени.",
  "commits": [
   "48e9771a6b18"
  ]
 },
 {
  "id": "release_b682912487f5",
  "date": "2026-12-24",
  "title": "12.2 · Зачёт результатов",
  "note": "Компактный план и поиск действий. В Творчестве зачёт привязан к результату, в LINK появились вложенные проекты, масштаб серий и поиск совпадений.",
  "commits": [
   "b682912487f5",
   "db34cb932a83",
   "545d1392e52d",
   "ae3d2032aa91"
  ]
 },
 {
  "id": "release_bcb1d83d7470",
  "date": "2026-12-24",
  "title": "Хроника · Картина месяца",
  "note": "План дня, атмосфера, напряжение, фильтры рангов и усталость. Переход на сегодня учитывает открытый день. LINK сверяет счётчик с ручными записями.",
  "commits": [
   "bcb1d83d7470",
   "ad32e7ebdf3d",
   "5923a43c816a",
   "aeb187f1a61c"
  ]
 },
 {
  "id": "release_fa21e60c71c8",
  "date": "2026-12-24",
  "title": "Рассвет",
  "note": "Стартовая заставка с неподвижной искрой, переходы, звёздная шкала плана, сравнение дней и просмотр изменений Нексуса.",
  "commits": [
   "fa21e60c71c8",
   "1338a3b10bea"
  ]
 },
 {
  "id": "release_5c9ca7ea05e4",
  "date": "2026-12-24",
  "title": "Зенит",
  "note": "Пять этапов дневного плана, кинематографичные итоги недели, месяца, квартала и года, объёмное вручение артефактов.",
  "commits": [
   "5c9ca7ea05e4"
  ]
 },
 {
  "id": "release_38edc3706351",
  "date": "2026-12-24",
  "title": "Сигнатура · Первый кристалл",
  "note": "Личная 3D-модель из восьми лучей, вращение пальцем, одиннадцать ступеней развития и ежемесячные слепки.",
  "commits": [
   "38edc3706351",
   "cef744021a62"
  ]
 },
 {
  "id": "release_249a3e97fdc3",
  "date": "2026-12-24",
  "title": "Сигнатура · Живая туманность",
  "note": "Кристалл сменился плазменной формой. Она непрерывно меняется от первого до сотого уровня. В демо можно прокрутить пять лет развития.",
  "commits": [
   "249a3e97fdc3",
   "f6ac2adc0241",
   "f55d51defc49"
  ]
 },
 {
  "id": "release_e892cb3a0933",
  "date": "2026-12-25",
  "title": "Работа на Горизонте",
  "note": "Появились рабочие направления, дежурства и проверки. Рабочий план встроен в Горизонт.",
  "commits": [
   "e892cb3a0933"
  ]
 },
 {
  "id": "release_e86655d8783c",
  "date": "2026-12-28",
  "title": "NEXUS 2.0",
  "note": "Объёмная звёздная пыль, растущие туманности, полёт между Аспектами и пятилетнее демо. Световые потоки останавливаются в покое.",
  "commits": [
   "e86655d8783c",
   "dc36a908d669"
  ]
 },
 {
  "id": "release_056ac24bf72d",
  "date": "2026-12-28",
  "title": "Связанные события и история проектов",
  "note": "Одна запись объединяет дело и оплату. Проекты получили звёздную дорожку, памятные этапы, изображения и сверку начислений.",
  "commits": [
   "056ac24bf72d"
  ]
 }
]
releases.push({id:'release_history_20261228',date:'2026-12-28',title:'Эон хранит свою историю',note:'Проект AEON переехал в Пространство. В Познании он связан с искусственным интеллектом. История крупных обновлений собрана без повторных начислений.'})
const norm=s=>s.trim().toLowerCase().replace(/\s+/g,' ')
export function systemProject(db){
 const list=db.events.filter(e=>e.baseline&&['aeon','эон'].includes(norm(e.title)))
 return list.length===1?list[0]:null
}
export function organize(db){
 const project=systemProject(db)
 if(!project)throw Error('Нужен один исходный проект AEON.')
 if(project.releaseArchive)return project
 const old=key(project)
 const versions=db.events.filter(e=>e.kind==='project'&&key(e)===old)
 const topics=db.events.filter(e=>e.kind==='topic'&&e.aspects.includes('learn'))
 const find=names=>topics.find(e=>names.includes(norm(e.title)))
 let ai=find(['нейросети','нейронные сети'])||find(['искусственный интеллект','ии'])
 if(!ai){
  ai={id:'aeon_ai_topic',date:project.date,structure:true,title:'Искусственный интеллект',kind:'topic',aspects:['learn'],weight:0,source:'aeon'}
  db.events.push(ai)
 }
 const target=key({...project,aspects:['home','learn']})
 if(old!==target&&db.events.some(e=>key(e)===target))throw Error('В Пространстве уже есть одноимённый проект. Изменения отменены.')
 for(const e of versions){
  e.aspects=['home','learn']
  e.alsoUnder=[...new Set([...(e.alsoUnder||[]),key(ai)])].filter(k=>k!==e.parent)
 }
 if(old!==target){
  moveStart(db,old,target)
  for(const x of [...db.events,...db.tasks,...db.habits]){
   if(x.parent===old)x.parent=target
   if(x.alsoUnder?.includes(old))x.alsoUnder=x.alsoUnder.map(k=>k===old?target:k)
  }
 }
 const existing=db.events.filter(e=>e.parent===target).concat(versions.flatMap(v=>v.memories||[]))
 project.memories??=[]
 for(const m of releases){
  if(existing.some(e=>e.id===m.id||e.date===m.date&&norm(e.title)===norm(m.title)))continue
  project.memories.push({...m})
 }
 project.releaseArchive=true
 verify(db);checkTree(db.events)
 return project
}
