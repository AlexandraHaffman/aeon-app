// Numeric values are kept together so the calibration can change independently of the facts.
export const rules={
 version:'12.2', ranks:[0,40,60,75,85,95,99],multipliers:[0,.4,1,1.5,2,2.25,2.5],
 sleep:[[0,2],[60,8],[120,15],[180,25],[240,40],[300,55],[360,72],[390,82],[420,88],[450,94],[480,100]],
 nap:[[0,0],[30,5],[60,10],[90,15],[120,20],[180,28]],
 load:[0,3,6,10,20,30],cap:[100,80,55,30],
 xp:[0,10,30,70,160],dailyRoutineCap:30,repeat:[1,.55,.25,.1],milestone:500,
 rewards:{day:[12,0],week:[75,2],month:[215,5],quarter:[450,10],year:[1250,25]},
 debt:{q:200,s:8},levelBase:500,levelSlope:75,stale:{work:8,sport:18,learn:9,art:30,money:45},
 extraPrice:1,soft:45
}
export const ranks=['FADED','COMMON','RARE','EPIC','LEGENDARY','MYTHIC','DIVINE']
export const titles=['GENESIS','FORMATION','EVOLUTION','EXPANSION','HARMONY','RESONANCE','ASCENSION','APOGEE','TRANSCENDENCE','ETERNITY','AEON']
export const moods=['Восторг','Радость','Вдохновение','Удовлетворение','Спокойствие','Скука','Апатия','Тревога','Раздражение','Печаль','Усталость']
export const tension=['Не отмечено','Минимальное','Низкое','Умеренное','Высокое','Предельное']
export const contexts=['Обычный режим','Дежурство','Командировка','Отпуск','Поездка','Чрезвычайные обстоятельства','Особый контекст']
export const health=['Без ограничений','Недомогание','Болезнь','Травма']
export const tiers=['Импульс','Разгон','Взлёт','Высота','Зенит']
export const fun={threads:'Лента Threads',shorts:'Shorts и Reels',mobile:'Мобильные игры',pc:'Компьютерные игры'}
export const trade={
 play:{name:'Ещё 30 минут',desc:'Дополнительные минуты развлечений сегодня. Доступны до конца дня.',unit:'q',price:20},
 shield:{name:'Защита серии',desc:'Один пропуск привычки сохранит серию. Выполнение в истории останется пропуском.',unit:'q',price:85},
 ice:{name:'Ледяное сияние',desc:'Холодный голубой акцент для Горизонта.',unit:'q',price:180,rare:'SELECT',color:'#68d8ff'},
 rose:{name:'Закат Венеры',desc:'Розовый акцент для Горизонта.',unit:'q',price:300,rare:'EXCLUSIVE',color:'#ff85be'},
 spark:{name:'Искра',desc:'Лицензия на небольшую покупку.',unit:'s',price:2},
 ray:{name:'Луч',desc:'Лицензия на среднюю покупку.',unit:'s',price:6},
 radiance:{name:'Сияние',desc:'Лицензия на крупную покупку.',unit:'s',price:15}
}
export const types={
 work:{job:'Рабочая задача',process:'Улучшение процесса',check:'Проверка'},
 sport:{run:'Бег',strength:'Силовая тренировка',nfp:'Контроль НФП',other:'Другая тренировка'},
 learn:{spanish:'Испанский язык',ai:'ИИ-навыки',course:'Другое направление'},
 art:{write:'Писательство',illustrate:'Иллюстрация',world:'Работа над миром',site:'Сайт',craft:'Печатное издание',other:'Другой результат'},
 money:{expense:'Расход',income:'Доход',saving:'В накопления',withdraw:'Из накоплений'},
 media:{post:'Публикация',series:'Серия материалов',stats:'Статистика аудитории',contact:'Общение'},
 home:{routine:'Домашнее дело',upgrade:'Обустройство',repair:'Ремонт'},
 rest:{leisure:'Отдых',...fun,trip:'Поездка',show:'Концерт или спектакль'}
}
export const expenseCats=['Продукты','Кафе и рестораны','Транспорт','Дом и быт','Подписки и услуги','Отдых и развлечения','Одежда и личное','Здоровье','Поездки','Работа и канцелярия','Подарки','Крупные покупки','Сладости','Прочее']
export const rankIndex=score=>score==null?-1:rules.ranks.findLastIndex(t=>score>=t)
export const rank=score=>ranks[rankIndex(score)]??'Без оценки'
export const title=level=>titles[Math.min(10,Math.floor(level/10))]
export const step=level=>rules.levelBase+(level-1)*rules.levelSlope
