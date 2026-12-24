(()=>{
 const api=window.aeonUpdate={build:'20261224-evolution-11',status:'Подключение…',ready:false}
 let registration,applying=false
 const signal=(status,ready=false)=>{
  Object.assign(api,{status,ready})
  window.dispatchEvent(new Event('aeon-update'))
 }
 const pending=()=>signal('Обновление готово',true)
 function watch(worker){
  if(!worker)return
  const changed=()=>{
   if(worker.state==='installed'&&navigator.serviceWorker.controller)pending()
   if(worker.state==='activating'&&!applying)signal('Подключение…')
   if(worker.state==='activated'&&!applying)signal('Доступно без сети')
   if(worker.state==='redundant'&&!applying)signal('Загрузка прервалась. Повторите проверку.')
  }
  worker.addEventListener('statechange',changed)
  changed()
 }
 api.check=async()=>{
  if(registration?.waiting)return pending()
  if(!navigator.onLine)return signal('Нет сети. Проверьте позже.')
  signal('Проверяем обновления…')
  try{
   if(!registration)await register()
   await registration.update()
   if(registration.waiting)pending()
   else signal(registration.installing?'Загружаем файлы…':'Установлена последняя версия')
  }catch{signal('Нет связи с сайтом. Повторите позже.')}
 }
 api.apply=()=>{
  if(!registration?.waiting)return api.check()
  applying=true
  signal('Обновляем…')
  registration.waiting.postMessage('AEON_ACTIVATE')
  setTimeout(()=>{if(applying){applying=false;signal('Закройте AEON и откройте снова.')}},10000)
 }
 async function register(){
  registration=await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'})
  registration.addEventListener('updatefound',()=>{signal('Загружаем файлы…');watch(registration.installing)})
  if(registration.waiting)pending()
  else if(registration.installing)watch(registration.installing)
  else signal('Доступно без сети')
 }
 if(!('serviceWorker' in navigator&&window.isSecureContext))return signal('Обновление недоступно в этом браузере')
 navigator.serviceWorker.addEventListener('controllerchange',()=>{
  if(applying)location.reload()
  else signal('Доступно без сети')
 })
 register().catch(()=>signal('Не удалось проверить версию'))
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&registration&&navigator.onLine&&!applying)api.check()})
 window.addEventListener('online',()=>{if(!applying)api.check()})
})()
