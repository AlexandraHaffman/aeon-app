export const weatherNames=['Ясно','Переменная облачность','Пасмурно','Дождь','Снег','Туман','Гроза','Мокрый снег']
export const months='Январь Февраль Март Апрель Май Июнь Июль Август Сентябрь Октябрь Ноябрь Декабрь'.split(' ')
const hours=[[7,10,16,19],[7,9,17,20],[6,9,18,21],[5,8,19,22],[4,8,20,23],[4,7,21,24],[4,8,21,24],[5,8,20,23],[6,9,18,21],[7,9,17,20],[7,10,16,19],[8,10,16,19]]
export function valley(m,h=new Date().getHours()){
 return {src:'assets/valley-'+String(m).padStart(2,'0')+'.webp',light:(hours[m-1].filter(t=>h>=t).length+3)%4}
}
export function classify(code,temp){
 if(code>=95)return 6
 if([56,57,66,67].includes(code)||temp>0&&temp<2&&[71,73,75,85,86].includes(code))return 7
 if(code>=71&&code<=77||code>=85)return 4
 if(code>=51)return 3
 if(code>=45)return 5
 return code===3?2:code?1:0
}
const key='aeon.atmosphere.v1'
let pending=false,live
try{live=JSON.parse(localStorage.getItem(key))}catch{}
export function forecast(){return live?.time&&Date.now()-live.time<3600000?live:null}
export function forgetWeather(){live=null;try{localStorage.removeItem(key)}catch{}}
export async function syncSky(enabled,done){
 if(!enabled()||pending||!navigator.onLine||document.hidden||Date.now()-(live?.checked||0)<1800000)return
 pending=true
 const checked=Date.now()
 live={...live,checked}
 try{
  const {coords}=await new Promise((ok,no)=>navigator.geolocation.getCurrentPosition(ok,no,{timeout:10000,maximumAge:1800000}))
  if(!enabled())return
  const url='https://api.open-meteo.com/v1/forecast?latitude='+coords.latitude.toFixed(1)+'&longitude='+coords.longitude.toFixed(1)+'&current=temperature_2m,weather_code,wind_speed_10m'
  const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),10000)
  try{
   const r=await fetch(url,{signal:ac.signal,referrerPolicy:'no-referrer',cache:'no-store'})
   if(!r.ok||!enabled())return
   const {current:c}=await r.json()
   if(!enabled()||!Number.isFinite(c.weather_code)||!Number.isFinite(c.temperature_2m))return
   live={checked,time:Date.now(),temp:Math.round(c.temperature_2m),wind:c.wind_speed_10m>22,kind:classify(c.weather_code,c.temperature_2m)}
  }finally{clearTimeout(timer)}
 }catch{}finally{
  pending=false
  if(enabled()){try{localStorage.setItem(key,JSON.stringify(live))}catch{};done()}
 }
}
