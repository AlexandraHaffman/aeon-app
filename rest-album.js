import {esc as E} from './ui.js'
async function store(run,mode='readonly'){
 const db=await new Promise((ok,no)=>{
  const req=indexedDB.open('aeon.rest.photos',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('photos',{keyPath:'id'})
  req.onsuccess=()=>ok(req.result);req.onerror=()=>no(req.error)
 })
 try{return await new Promise((ok,no)=>{
  const t=db.transaction('photos',mode),q=run(t.objectStore('photos'))
  t.oncomplete=()=>ok(q?.result);t.onabort=()=>no(t.error)
 })}finally{db.close()}
}
async function small(file){
 const url=URL.createObjectURL(file)
 try{
  const img=new Image();img.src=url;await img.decode()
  const c=document.createElement('canvas'),s=Math.min(1,900/Math.max(img.width,img.height))
  c.width=Math.max(1,Math.round(img.width*s));c.height=Math.max(1,Math.round(img.height*s))
  c.getContext('2d').drawImage(img,0,0,c.width,c.height)
  return c.toDataURL('image/jpeg',.77)
 }finally{URL.revokeObjectURL(url)}
}
const all=()=>store(s=>s.getAll())
const error=e=>{const box=document.getElementById('error');if(box){box.hidden=false;box.textContent=e.message||'Не удалось открыть фото'}}
const photo=x=>'<img alt="" loading="lazy" src="'+E(x.src)+'">'
export function album({actions,modal,field,check,btn,act,today,selected,toast,events}){
 const requests=()=>document.getElementById('form')
 function update(fn,next){store(fn,'readwrite').then(next).catch(error)}
 actions.restAlbum=(id='')=>{
  const link=events().find(x=>x.id===id)
  modal(link?.title||'Фотографии',btn('photoAdd','＋ Фотографии',id,'primary')+'<div id="rtPics"></div><details><summary>Хранение и копия альбомов</summary><p>На этом устройстве в IndexedDB хранятся уменьшенные копии до 900 пикселей. Они не входят в обычную копию журнала.</p>'+btn('photoExport','Сохранить альбомы','','quiet')+'<label>Восстановить альбомы<input type="file" id="rtBackup" accept=".json"></label></details>')
  const box=document.getElementById('rtPics')
  all().then(rows=>{
   rows=rows.filter(x=>!id||x.link===id).sort((a,b)=>b.date.localeCompare(a.date))
   box.innerHTML=[...new Set(rows.map(x=>x.album))].map(k=>'<h3>'+E(k)+'</h3><div class="rtPhotos">'+rows.filter(x=>x.album===k).map(x=>act('photoView',photo(x)+(x.include?'<b>✦</b>':''),'',x.id)).join('')+'</div>').join('')||'<p>Добавь первый снимок. В итоги попадут только отмеченные звёздочкой.</p>'
  }).catch(error)
  document.getElementById('rtBackup').onchange=async e=>{
   try{
    const pack=JSON.parse(await e.target.files[0].text())
    if(pack.app!=='aeon-photos'||!Array.isArray(pack.rows)||pack.rows.some(x=>!x||!/^[-\w]+$/.test(x.id)||!/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(x.src)||typeof x.album!=='string'||typeof x.date!=='string'||typeof x.include!=='boolean'))throw Error('Нужна копия альбомов AEON.')
    const ids=new Set((await all()).map(x=>x.id))
    const rows=pack.rows.filter(x=>!ids.has(x.id))
    modal('Восстановить альбомы','Новых снимков · '+rows.length,()=>update(s=>rows.forEach(x=>s.put(x)),()=>actions.restAlbum()),'Добавить')
   }catch(e){error(e)}
  }
 }
 actions.photoExport=async()=>{
  try{
   const a=document.createElement('a'),rows=await all()
   a.download='AEON-photos-'+today()+'.json';a.href=URL.createObjectURL(new Blob([JSON.stringify({app:'aeon-photos',rows})],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
  }catch(e){error(e)}
 }
 actions.photoAdd=(link='')=>{
  const x=events().find(e=>e.id===link)
  modal('Новые снимки','<input required type="file" name="files" accept="image/*" multiple>'+field('Альбом','album',x?.title||'Воспоминания','text','required maxlength="90"')+field('Дата','date',x?.date||selected(),'date','required max="'+today()+'"')+check('include','Включить выбранные снимки в итоги'),async(f,form)=>{
   if(form.dataset.busy)return
   const files=Array.from(form.elements.files.files),batch=[]
   const button=form.querySelector('button[type=submit]')
   form.dataset.busy=1;button.disabled=true
   try{
    for(const file of files){
     button.textContent='Сжатие · '+(batch.length+1)+' / '+files.length
     batch.push({id:crypto.randomUUID(),date:f.date,link,album:f.album,include:!!f.include,src:await small(file)})
     if(!form.isConnected||!form.closest('dialog')?.open)return
    }
    await store(s=>batch.forEach(x=>s.add(x)),'readwrite')
    if(form.isConnected)actions.restAlbum(link)
   }catch(e){error(e);button.disabled=false;button.textContent='Повторить';delete form.dataset.busy}
  },'Сохранить копии')
 }
 actions.photoView=async id=>{
  try{
   const x=await store(s=>s.get(id))
   modal(x.album,'<div class="rtPicture">'+photo(x)+'</div>'+field('Альбом','album',x.album,'text','required maxlength="90"')+check('include','Включить в итоги',x.include)+btn('photoDelete','Удалить копию',id,'link'),f=>update(s=>s.put({...x,include:!!f.include,album:f.album}),()=>actions.restAlbum()))
  }catch(e){error(e)}
 }
 actions.photoDelete=id=>modal('Удалить копию?','Оригинал останется на устройстве.',()=>update(s=>s.delete(id),()=>actions.restAlbum()),'Удалить')
 actions.restFilm=async key=>{
  const [a,b]=key.split('|')
  try{
   const rows=(await all()).filter(x=>x.include&&x.date>=a&&x.date<=b).sort((x,y)=>x.date.localeCompare(y.date))
   if(!rows.length)return modal('Воспоминания','В этом периоде пока нет выбранных снимков.'+btn('restAlbum','Выбрать снимки','','quiet'))
   let i=0
   function show(){
    const x=rows[i]
    modal('Воспоминания · '+(i+1)+' / '+rows.length,'<div class="rtPicture rtMovie">'+photo(x)+'<strong>'+E(x.album)+'</strong><small>'+E(x.date.split('-').reverse().join('.'))+'</small></div><div class="line">'+btn('photoPrev','←','','quiet')+btn('photoPlay','Смотреть','','quiet')+btn('photoNext','→','','quiet')+'</div>')
   }
   actions.photoPrev=()=>{i=(i+rows.length-1)%rows.length;show()}
   actions.photoNext=()=>{i=(i+1)%rows.length;show()}
   actions.photoPlay=()=>{
    const form=requests(),p=form.querySelector('[data-do=photoPlay]')
    p.textContent='Пауза';p.dataset.do='photoPause'
    actions.photoPause=show
    setTimeout(()=>{if(form.isConnected&&form.closest('dialog')?.open){if(i+1<rows.length){i++;show();actions.photoPlay()}else show()}},4200)
   }
   show()
  }catch(e){error(e)}
 }
}
