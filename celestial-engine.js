export const families=['Гелиос','Вега','Аврора','Феникс','Эфир','Спираль','Диада','Медуза','Призма','Роза','Каскад','Ковчег','Корона','Маятник','Соты','Кит','Песочные часы','Архипелаг','Сингулярность','Разлом','Сверхновая']
export const colors='ffb459 6ecaff 67ffca ff7932 c88aff 95caff ffaf65 96acff a4cbff ff809f 77faff ffc068 f4d297 80c6ff ffaf4e 75bfff ff9977 fdc180 ffaa69 d7b5ff ffbe85'.split(' ').map(s=>'#'+s)
export const cycle=[0,4,11,2,6,8,3,7,5,9,1,10]
export function normal(date){
 const w=Math.floor((Date.parse(date)-Date.UTC(2026,11,28))/604800000)
 return cycle[(w%12+12)%12]
}
export function occasion(db,date){
 const s=db.settings.sky||{},key=date.slice(5),year=date.slice(0,4)
 if(s.noHolidays)return
 const personal=(s.dates||[]).find(x=>x.on&&[+year,+year-1].some(y=>{
  const begin=y+'-'+x.day,ms=Date.parse(begin)
  return Number.isFinite(ms)&&new Date(ms).toISOString().slice(0,10)===begin&&date>=begin&&Date.parse(date)-ms<x.span*86400000
 }))
 if(personal)return {name:personal.name,family:personal.family,day:personal.day}
 if(s.birthday===key)return {name:'С днём рождения!',family:20,day:key}
 if(key===db.since.slice(5)&&date>db.since)return {name:'Годовщина AEON',family:18,day:key}
 if(key==='01-01')return {name:'С Новым годом!',family:20,day:key}
 if(key==='12-31')return {name:'С наступающим!',family:19,day:key}
 if(key<='01-10')return {name:'С Новым годом!',family:normal(date),day:'01-01'}
 const n=Math.round((Date.parse(date)-Date.parse(db.since))/86400000)+1
 if(n>0&&n%100===0)return {name:n+' дней с AEON',family:12+(n/100-1)%6,day:key}
 const seasonal={'03-20':12,'06-21':15,'09-22':13,'12-21':16,'04-12':17,'08-12':14}
 if(seasonal[key]!=null)return {name:'Особая звезда',family:seasonal[key],day:key}
}
// Each family has a native luminous structure. The globe is rendered independently.
export function structure(c,id,t,v,rand,dot,glow,power){
 const {sin,cos,PI}=Math,T=2*PI,a=colors[id],phase=v.turn+t*.06
 c.save()
 c.globalCompositeOperation='lighter'
 c.rotate(.31+v.turn*.2)
 c.scale(1,.9+sin(v.tilt)*.24)
 const strand=(fn,k=100,width=.009,tint=a+'88')=>{
  c.beginPath()
  for(let i=0;i<=k;i++){const [x,y]=fn(i/k);c.lineTo(x,y)}
  c.lineWidth=width;c.strokeStyle=tint;c.stroke()
 }
 const circle=(r,h=r,y=0,x=0,col=a+'ad')=>strand(f=>[x+cos(T*f)*r,y+h*sin(T*f)],75,.011,col)
 const polar=(r,u)=>[r*cos(u),r*sin(u)]
 const point=(x,y,r=.07,b=a)=>{glow(x,y,r*3,b+'cd');dot(x,y,r,b);dot(x,y,r*.6,'#fffceb')}
 const star=(x,y,r,b=a)=>{point(x,y,r,b);strand(f=>[x+(f-.5)*r*9,y],2,.012);strand(f=>[x,y+(f-.5)*r*9],2,.012)}
 if(id===1||id===20){
  for(let j=0;j<(id===1?150:410);j++){
   let u=id===1?Math.floor(rand(j)*4)*PI/2+(rand(j+20)-.5)**3*.72:rand(j)*T
   let r=.9+rand(j+44)**3*(id===1?2.45:2.2)
   strand(f=>polar(f*r,u+.03*sin(j+f*3+phase)),9,.005+rand(j)*.009,a+'56')
  }
  if(id===20){
   for(let i=0;i<34;i++)strand(f=>polar(1.4+.12*sin(15*f+i*.14+phase)+.27*sin(f*39+phase+i*.17)+i*.019,T*f),136,.013,i%4?'#ff66363a':'#ffe6c3b0')
   for(let j=0;j<175;j++)dot(...polar(1+rand(j+50)*1.7,j),.016,'#ffc4adcd')
   for(let j=0;j<11;j++)circle(2.83,.014*j,0,0,'#ffb16890')
  }
 }else if(id===15){
  c.save()
  c.rotate(.07*Math.sin(phase*2))
  for(let i=0;i<64;i++){
   const h=i/63,b=.15*Math.sin(phase*2+i*.03)
   c.beginPath()
   c.moveTo(-2.87,.14)
   c.bezierCurveTo(-2.88,-1.08+h*.3,-1.34,-1.29+h*1.84,.36,-.29+h*.9)
   c.bezierCurveTo(1,.09+h*.6,1.58,.85+b,2.14,-.1+b)
   c.bezierCurveTo(2.07,-.41,1.29,-.36,1.15,-1.12+b+h*.53)
   c.bezierCurveTo(1.63,-.83+h*.53,1.98,-.97,2.21,-.5+b)
   c.bezierCurveTo(2.39,-1.19+h*.41,2.7,-1.04,2.97,-1.34+h*.41)
   c.bezierCurveTo(2.96,-.64,2.7,-.38,2.32,-.1+b)
   c.bezierCurveTo(1.84,1.37-h*.4,1.16,.93,.12,.97-h*.4)
   c.bezierCurveTo(-1.3,1.23-h*.4,-2.61,.91-h*.43,-2.87,.14)
   c.strokeStyle=i%12?a+'29':'#bde6ffab';c.lineWidth=.009;c.stroke()
   c.beginPath();c.moveTo(-1.42,.27);c.bezierCurveTo(-1.33,.81,-.95+h*.3,1.45,-.08,1.64);c.quadraticCurveTo(-.45,1.3,-.56,.58);c.stroke()
  }
  star(-2.1,.14,.042,'#d7faff')
  for(let i=0;i<130;i++)dot(rand(i+1)*3-2.56,rand(i+8)*.9-.53,.012,'#bde6ffca')
  c.restore()
 }else if(id===2||id===3){
  for(const s of [-1,1])for(let i=0;i<100;i++){
   const h=i/100,q=rand(i),k=i%8
   if(id===3){
    c.beginPath();c.moveTo(0,.35)
    c.bezierCurveTo(s*1.49,-1.28+h*2.7,s*1.91,(h-.66)*1.38+sin(phase+k)*.15,s*(2.1+q*.88-.66*h),-2.35+2.18*h+.15*sin(phase*2+h))
    c.strokeStyle=k?'#ff8b3344':'#ffc95fcf';c.lineWidth=k?.012:.017;c.stroke()
    strand(f=>[s*(f*(.92+q)+.36*sin(f*4+h)),f*f*(.65+h*.87)+.33],25,.007,'#fe6b3652')
   }else strand(f=>[s*(f*(1.73+1.23*q)+.045),sin(6*f+phase+h*.47)*.76+1.9*(h-.55)+.15*sin(18*f+h+q)],60,.012,k?a+'35':'#cdffeca8')
  }
 }else if(id===4||id===9){
  for(let j=0;j<52;j++){
   const p=j/52
   strand(f=>{let u=T*f+phase*.4;return polar((id===9?1.38+Math.sin(7*u+phase+p*3)*.65:1.55+cos(u*3+phase+p*7)*.81)+.33*p,u+.35*p)},190,.009,a+'55')
  }
 }else if(id===5){
  c.rotate(phase*.47)
  for(let j=0;j<2000;j++){
   const r=.18+rand(j)*2.65,u=r*2.35+PI*(j%2)+rand(j+11)**3*1.7
   dot(...polar(r,u),.003+rand(j+2)*.027,j%5?a+'ae':'#fff3d4')
  }
 }else if(id===6){
  const [x,y]=polar(1.42,phase+.55)
  for(let j=0;j<26;j++)strand(f=>{const h=sin(f*PI)*sin(f*7+j*.2)*.33;return [x*(2*f-1)-h*y,y*(2*f-1)+h*x]},42,.008,'#fff0c358')
  point(x,y,.51,'#62b9ff');point(-x,-y,.51,'#ffa947')
  for(let i=0;i<5;i++){circle(.6+i*.06,.66,y,x,'#8adbff77');circle(.6+i*.06,.66,-y,-x)}
 }else if(id===7){
  for(let i=0;i<65;i++){
   const h=(i-32)/32
   strand(f=>[h*(1.9-f*1.37)+sin(6*f+phase+i*.11)*.19,2.77*f-.62+h*h*.9],52,.009,a+'5d')
   strand(f=>[cos(PI*f)*2.49,-sin(PI*f)*(1.55+h*.48)],62,.011,a+'4a')
  }
 }else if(id===8||id===14){
  for(let k=0;k<6;k++){
   let [x,y]=polar(id===14?1.48:2.23,k*PI/3+phase*.26)
   if(id===14)strand(f=>{let [u,w]=polar(.85,f*T+phase*.26+PI/6);return [u+x,w+y]},6,.026)
   else for(let j=0;j<6;j++){let [u,w]=polar(2.23,j*PI/3+phase*.26);strand(f=>[x+(u-x)*f,y+(w-y)*f],2,.013,['#ffa2b8a0','#94f8ffac','#cfbaffbf'][j%3])}
   star(x,y,.058)
  }
 }else if(id===10||id===16){
  for(let s of id===10?[1]:[-1,1]){
   for(let j=0;j<5;j++)circle(.43+j*.47,.11+j*.045,s*(j*.62-.74))
   for(let i=0;i<44;i++)strand(f=>[(.12+f*1.95)*sin(f*5+i+phase),s*f*2.17],42,.008,a+'4b')
  }
 }else if(id===11||id===17){
  for(let i=0;i<155;i++){
   const u=id===11?.05+rand(i)*3.02:rand(i)*T,[x,y]=polar(1.64+rand(i+7)*.84,u+phase*.14)
   const r=.03+rand(i+29)**3*.32
   c.beginPath();c.moveTo(x-r,y);c.lineTo(x+r*.6,y-r);c.lineTo(x+r,y+r*.7);c.closePath()
   c.fillStyle=i%3?'#3f2a29':'#855033';c.fill();c.strokeStyle=a+'a4';c.lineWidth=.009;c.stroke()
   if(i%5===0)point(x,y,r*.28)
  }
 }else if(id===12||id===13){
  for(let j=0;j<7;j++){
   const x=(j-3)*.62,y=id===12?-.85-1.42*cos(x*.72):.54+cos(x+phase)*.53
   if(id===13){strand(f=>[x+(1-f)*.32*sin(phase+j),-2.45+(2.45+y)*f],3);point(x,y,.24)}
   else {star(x,y,.15);strand(f=>[x*f,y*f],2,.012)}
  }
  if(id===12)circle(1.95,.36,-1.05)
 }else if(id===18){
  for(let j=0;j<46;j++){
   const r=1.25+j*.035
   circle(r,.18+j*.005,0,0,a+'60')
   strand(f=>[(2*f-1)*r,-1.36*Math.exp(-((f-.5)**2)*14)+.008*j],85,.009,a+'62')
  }
 }else if(id===19&&v.detail){
  c.rotate(-.43)
  // Vary depth with the gesture, keeping the luminous spine in the centre.
  const roll=sin(v.tilt-.24),swivel=sin(v.turn),light=cos(phase)
  for(let i=0;i<78;i++){
   const depth=rand(i+112),side=i%2?1:-1
   const x=(rand(i+32)-.5)*5.48+.38*depth*swivel
   const y=side*(.29+rand(i+29)*.94)+depth*.46*roll
   const r=.036+rand(i+9)**2*.51
   c.save();c.translate(x,y);c.rotate(-.14+.68*(rand(i+4)-.5)+depth*.31*swivel)
   c.scale(r,r*(.44+.68*depth))
   c.globalAlpha=(.26+.73*depth)*Math.min(1,Math.max(0,(3.12-Math.abs(x))/.7))
   const tint=c.createLinearGradient(-1,0,.91,.34)
   tint.addColorStop(0,'#defaff96');tint.addColorStop(.4,side>0?'#ab69f33d':'#3aaaff47')
   tint.addColorStop(.8,'#433c9721');tint.addColorStop(1,'#e1ccffbf')
   c.beginPath();c.moveTo(-1,0);c.lineTo(.92,-.42);c.lineTo(.24,.48);c.closePath()
   c.fillStyle=tint;c.fill()
   c.strokeStyle='#c2d5ffbc';c.lineWidth=.007/r;c.stroke()
   c.beginPath();c.moveTo(-1,0);c.lineTo(.19,.04+.09*light);c.lineTo(.92,-.42)
   c.fillStyle=i%3?'#8db4ff39':'#fbdaff55';c.fill()
   c.lineTo(.24,.48);c.lineTo(.19,.04+.09*light)
   c.strokeStyle='#ffeaff85';c.lineWidth=.004/r;c.stroke()
   if(i%5===0)star(.92,-.42,.018/r)
   c.restore()
  }
  for(const [color,faint] of [['#8feaff','#8feaff96'],['#ed9aff','#ed9affaa'],['#fff2e4','#fff2e4c9']]){
   const g=c.createLinearGradient(-3.28,0,3.28,0)
   for(const [at,col] of [[0,color+'00'],[.15,faint],[.5,color],[.85,faint],[1,color+'00']])g.addColorStop(at,col)
   const warm=color==='#fff2e4',off=warm?0:color==='#8feaff'?1:-1
   for(let j=0;j<(warm?3:18);j++){
    const k=j/17
    strand(f=>{
     const x=(f-.5)*6.56,e=sin(PI*f)**.55
     const y=.18*sin(12*f+phase)+.077*sin(25*f+phase*.47)
     return [x,y+e*(off*(.049+k*.24)*cos(10*f+phase*.64+k*1.1)+(warm?j*.012:off*.029*sin(32*f+k*4)))]
    },136,warm?.012:.007,g)
   }
  }
  for(let i=0;i<360;i++){
   const f=rand(i+399),h=rand(i+711),x=(f-.5)*6.36
   const y=.18*sin(12*f+phase)+.077*sin(25*f+phase*.47)+(h-.5)*(.21+rand(i+111)*.91)
   c.globalAlpha=sin(f*PI)*.85
   if(i%43===0)star(x,y,.026)
   else dot(x,y,.003+rand(i+73)**3*.012,i%2?'#ffdab4':'#c3eeff')
  }
  c.globalAlpha=1
 }else if(id===19){
  c.rotate(-.43)
  for(let i=0;i<96;i++){
   let x=rand(i+32)*5.45-2.72,y=(i%2?1:-1)*(.3+rand(i+29)*.87),r=.02+rand(i+9)**2*.56
   c.beginPath();c.moveTo(x-r,y+.26*r);c.lineTo(x+r*.75,y-.38*r);c.lineTo(x+.13*r,y+.45*r);c.closePath()
   c.fillStyle=i%2?'#8754bd31':'#54aaff40';c.fill()
   c.strokeStyle=i%4?'#b9d1ff80':'#fff2e9';c.lineWidth=.012;c.stroke()
  }
  for(let i=0;i<85;i++){
   let x=rand(i)*5.8-2.9,y=(rand(i+12)-.5)*2.86,w=rand(i+25)*.72
   strand(f=>[x+f*w,y-f*.21],2,.01,i%2?'#ffdab488':'#b77cffbf')
   if(i%3===0)star(x,y,.034)
  }
  for(let j=0;j<28;j++)strand(f=>[(f-.5)*6.56,.18*sin(12*f+phase)+.18*sin(f*24+j*.16)+j*.014],68,.018,j%2?'#d375ff7c':'#67c9ff70')
 }
 for(let i=0;i<65+power*130;i++){
  const [x,y]=polar(rand(i+70)*2.94,rand(i)*T+phase*.2)
  dot(x,y,.005+.012*rand(i+66),a+'bd')
 }
 c.restore()
}
