import {A} from './core.js'
export const collection=[
 ['project','Завершённый проект','#ffb332','Завершить проект на 100%.'],
 ['record','Личный рекорд','#ff2558','Внести личный рекорд.'],
 ['run','Пять километров','#23cafa','Записать пробежку от 5 км.'],
 ['personal','Личное достижение','#20e1b4','Внести достижение. Цвет камня зависит от Аспекта.'],
 ['level','Рубеж развития','#9d71ff','Достичь уровня, кратного десяти.'],
 ['epoch','Первая Эпоха','#ffda7c','Открыть годовой отчёт с оценкой от 60.']
].map(([design,name,color,label])=>({design,name,color,label}))
export const tint=a=>['','#9eb3cd','#dd986b','#cdf3ff','#ffca68','#8ffbe9','#bc94ff','#fff2c9'][a.degree]||A[a.aspect]?.color||collection.find(d=>d.design===a.design)?.color||'#20e1b4'
const pi=Math.PI,tau=2*pi
const polar=(t,r,z)=>[Math.sin(t)*r,Math.cos(t)*r,z]
const plus=(a,b)=>a.map((v,i)=>v+b[i])
const rot=(p,t)=>[p[0]*Math.cos(t)+p[1]*Math.sin(t),p[1]*Math.cos(t)-p[0]*Math.sin(t),p[2]]
const gold=[252,180,79],silver=[186,214,249],steel=[73,89,129],onyx=[22,29,53],ice=[238,246,255]
function sculpture(a){
 if(a.mesh)return a.mesh
 const gem=tint(a).slice(1).match(/../g).map(x=>parseInt(x,16))
 const kind=a.design,metal=a.degree>=4||['project','epoch','level'].includes(kind)?gold:silver
 const faces=[]
 const tri=(a,b,c,m)=>faces.push([a,b,c,m])
 function band(a,b,m){
  a.forEach((v,i)=>{
   const j=(i+1)%a.length
   tri(v,b[i],b[j],m);tri(v,b[j],a[j],m)
  })
 }
 function profile(n,layers,angle=0,center=[0,0,0]){
  let first,prev
  for(const [r,z,m,twist=0] of layers){
   const ring=Array.from({length:n},(_,i)=>plus(center,polar(angle+tau*(i+twist)/n,r,z)))
   if(prev)band(prev,ring,m)
   else first=ring
   prev=ring
  }
  band(prev,first,layers[0][2])
 }
 // A closed, bevelled relief with independent front, edges and back.
 function relief(points,z,d,m,t=0,bevel=.82){
  const center=points.reduce((s,p)=>[s[0]+p[0]/points.length,s[1]+p[1]/points.length],[0,0])
  const layer=(k,h)=>points.map(p=>rot([center[0]+(p[0]-center[0])*k,center[1]+(p[1]-center[1])*k,h],t))
  const back=layer(bevel,z-d),front=layer(bevel,z+d),lo=layer(1,z-d*.52),hi=layer(1,z+d*.52)
  band(back,lo,m);band(lo,hi,m);band(hi,front,m)
  for(const cap of [front,back])for(let i=2;i<cap.length;i++)tri(cap[0],cap[i-1],cap[i],m)
 }
 function jewel(center,r,h,n,m,turn=0){
  profile(n,[[0,-h, m],[r*.92,-h*.19,m],[r,0,m],[r*.66,h*.72,m,.5],[r*.36,h,m],[0,h,m]],turn,center)
 }
 function repeat(n,f,offset=0){for(let i=0;i<n;i++)f(tau*i/n+offset,i)}
 function stroke(x,y,u,v,w,z,m){
  const t=Math.atan2(v-y,u-x),dx=Math.sin(t)*w,dy=-Math.cos(t)*w
  relief([[x+dx,y+dy],[u+dx,v+dy],[u-dx,v-dy],[x-dx,y-dy]],z,.054,m,0,.91)
 }
 const n=a.degree?4+a.degree*2:{project:6,record:4,run:12,personal:8,level:5,epoch:32}[kind]
 const R={project:.88,record:.99,run:.68,personal:.78,level:.9,epoch:.74}[kind]
 const angle=kind==='personal'?pi/8:0
 // Stepped setting, dark girdle, two polished rims.
 profile(n,[[R*.76,-.133,steel],[R*.96,-.133,metal],[R,-.094,metal],[R,-.055,metal],[R*.968,-.042,steel],[R*.968,.042,onyx],[R,.055,metal],[R,.1,metal],[R*.953,.15,metal],[R*.81,.15,gem],[R*.76,.106,metal]],angle)
 profile(n,[[0,-.116,steel],[R*.68,-.116,onyx],[R*.76,-.135,metal],[R*.83,-.089,steel],[R*.83,.067,onyx],[R*.713,.132,metal],[0,.132,onyx]],angle)
 repeat(n,(t,i)=>{
  if(n>16&&i%2)return
  jewel(polar(t,R*.888,.153),n>16?.025:.043,.035,5,ice,t)
  const l=R*Math.cos(pi/n)
  relief([[-.06,l*.945],[0,l*1.014],[.06,l*.945],[0,l*.9]],0,.036,gem,t+pi/n)
 },angle)
 if(kind==='project'){
  repeat(6,t=>{
   relief([[-.18,.74],[0,1.015],[.18,.74],[0,.65]],.02,.105,gold,t)
   jewel(polar(t,.85,.132),.075,.064,4,gem,t)
  })
  jewel([0,0,.124],.48,.10,6,gem)
  for(const [z,w,m] of [[.228,.081,onyx],[.28,.052,ice]]){
   stroke(-.29,.015,-.08,-.185,w,z,m);stroke(-.114,-.19,.281,.227,w,z,m)
  }
 }else if(kind==='record'){
  for(const sign of [-1,1])for(let i=0;i<3;i++){
   const k=i*.105
   relief([[sign*(.39+k),-.21+k],[sign*(.51+k),.08+k],[sign*(.75+k),.39+k],[sign*(.63+k),-.035+k]],-.035,.095,i===1?gem:metal)
  }
  jewel([0,0,.134],.535,.245,4,gem)
  for(const s of [-1,1])relief([[0,.32],[s*.27,-.146],[s*.104,-.055],[0,.109]],.329,.087,ice)
 }else if(kind==='run'){
  for(const sign of [-1,1])for(let i=0;i<3;i++){
   const y=.32-.18*i,x=.99-i*.10
   relief([[sign*.41,y-.14],[sign*x,y+.26],[sign*(x-.09),y-.01],[sign*.42,y-.29]],.01,.082,metal)
   relief([[sign*.54,y-.117],[sign*(x-.06),y+.188],[sign*(x-.13),y+.015]],.096,.026,gem)
  }
  profile(16,[[.35,.143,metal],[.44,.14,gem],[.396,.192,gem],[.35,.174,metal]])
  const line=[[.18,.24],[-.136,.24],[-.16,.025],[.085,.025],[.16,-.05],[.16,-.166],[.087,-.235],[-.16,-.235]]
  line.slice(1).forEach(([x,y],i)=>stroke(...line[i],x,y,.039,.216,ice))
 }else if(kind==='level'){
  repeat(5,t=>jewel(polar(t,.78,0),.18,.215,5,gem,t))
  for(let i=0;i<3;i++)for(const s of [-1,1]){
   const y=.39-i*.233
   relief([[0,y],[s*.315,y-.18],[s*.315,y-.315],[0,y-.123]],.19+i*.036,.07,i===0?gold:gem)
  }
 }else{
  const sun=kind==='epoch'
  repeat(sun?24:8,(t,i)=>{
   const r=sun?(i%2?.86:1.04):(i%2?.75:1.02),w=sun?.076:.142
   relief([[-w,.58],[0,r],[w,.58],[0,.49]],0,.078,i%2?steel:metal,t)
   const tip=polar(t,sun?.46:i%2?.36:.588,.19)
   const left=polar(t-.38,.224,.182),right=polar(t+.38,.224,.182)
   tri(left,tip,[0,0,.39],i%2?gem:metal);tri(right,tip,[0,0,.39],i%2?metal:gem)
  })
  if(sun)profile(32,[[.41,.138,metal],[.54,.136,gold],[.49,.192,metal],[.42,.19,gem]])
  jewel([0,0,.32],sun?.306:.21,.172,sun?12:6,gem)
 }
 // Reverse: compass rose with a central inset stone and radial engraving.
 profile(32,[[.294,-.117,steel],[.36,-.117,metal],[.342,-.156,metal],[.311,-.156,metal]])
 repeat(16,(t,i)=>{
  const r=i%4===0?.406:i%2?.21:.27
  const top=polar(t,r,-.171),c=[0,0,-.249]
  tri(polar(t-.42,.122,-.16),top,c,metal)
  tri(polar(t+.42,.122,-.16),top,c,steel)
  jewel(polar(t,.327,-.156),.016,.016,4,gem,t)
 })
 repeat(n,(t,i)=>{
  if(n>16&&i%2)return
  const d=R*.874
  relief([[-.052,d],[0,d+.052],[.052,d],[0,d-.052]],-.143,.018,onyx,t)
  jewel(polar(t,d,-.164),.032,.023,4,gem,t)
 },angle)
 if(a.degree)repeat(a.degree,(t,i)=>{jewel(polar(t,.47,-.235),.046,.058,5,gem,t)},0)
 const count={project:6,record:4,run:5,personal:8,level:10,epoch:12}[kind]
 repeat(count*4,(t,i)=>{
  const length=i%4?.043:.084
  relief([[-.008,.365],[0,.365+length],[.008,.365]],-.127,.018,i%4?steel:metal,t)
 })
 jewel([0,0,-.236],.106,.084,8,gem)
 return faces
}
// Orthogonal axes accumulated in screen space, so either drag works at the poles.
const identity=()=>[[1,0,0],[0,1,0],[0,0,1]]
function spin(matrix,x,y){
 const c=Math.cos(x),s=Math.sin(x),d=Math.cos(y),t=Math.sin(y)
 return matrix.map(([u,v,w])=>[u*c+w*s,v*d+(w*c-u*s)*t,(w*c-u*s)*d-v*t])
}
const initial=()=>spin(identity(),-.34,.22)
// Softbox reflections sampled along the facet. The table keeps drag rendering inexpensive.
const studio=Float32Array.from({length:4096},(_,i)=>{
 const h=i/1024-2
 return .49+.22*Math.sin(10*h)+.24*Math.cos(17*h)+
  .81*Math.exp(-((h-.43)**2)*268)+.64*Math.exp(-((h+.62)**2)*174)+
  .29*Math.exp(-((h-.11)**2)*1600)
})
function renderer(canvas,a){
 const mesh=sculpture(a),ctx=canvas.getContext('2d')
 const polished=!!a.mesh
 const bloom=polished?document.createElement('canvas'):null
 if(bloom)bloom.width=bloom.height=112
 let depth,img,picks
 if(a.mesh)canvas.pickPart=(x,y)=>picks?.[Math.floor(y*canvas.height)*canvas.width+Math.floor(x*canvas.width)]||0
 return (matrix,bob=0)=>{
  const N=canvas.width,C=N/2
  if(img?.width!==N){depth=new Float32Array(N*N);img=ctx.createImageData(N,N);if(a.mesh)picks=new Uint8Array(N*N)}
  picks?.fill(0)
  depth.fill(-20);const buf=img.data;buf.fill(0)
  const [U,V,W]=matrix
  const project=([x,y,z])=>{
   const X=U[0]*x+V[0]*y+W[0]*z,Y=U[1]*x+V[1]*y+W[1]*z,Z=U[2]*x+V[2]*y+W[2]*z
   const f=C*.90*5/(5-Z)
   return [C+f*X,C-f*Y+C*bob,Z*5/(5-Z)]
  }
  for(const [a,b,c,mat,part] of mesh){
   const [x,y,z]=project(a),[u,v,w]=project(b),[i,j,k]=project(c)
   const dx=u-x,dy=v-y,ex=i-x,ey=j-y,det=dx*ey-dy*ex
   if(Math.abs(det)<.01)continue
   const dzx=((w-z)*ey-(k-z)*dy)/det,dzy=((k-z)*dx-(w-z)*ex)/det
   const nx=-dzx*C*.9,ny=dzy*C*.9,len=Math.hypot(nx,ny,1)
   const X=nx/len,Y=ny/len,Z=1/len
   const h=(Y*.81-X*.52)*1024+2048
   const edge=(1-Z)**3,base=.07+.17*Z+.12*Y-.10*X
   const gloss=mat===onyx?.11:mat===steel?.29:1
   const inv=1024/C
   const chroma=Math.max(...mat)-Math.min(...mat)
   const crystal=polished&&part<=9&&chroma>79&&Math.max(...mat)>158
   const glow=crystal?(part===9?.31:.21):0
   const x0=Math.max(0,Math.floor(Math.min(x,u,i))),x1=Math.min(N-1,Math.ceil(Math.max(x,u,i)))
   const y0=Math.max(0,Math.floor(Math.min(y,v,j))),y1=Math.min(N-1,Math.ceil(Math.max(y,v,j)))
   for(let py=y0;py<=y1;py++)for(let px=x0;px<=x1;px++){
    const sx=px+.5-x,sy=py+.5-y
    const l=(sx*ey-sy*ex)/det,m=(sy*dx-sx*dy)/det
    if(l<0||m<0||l+m>1.000001)continue
    const D=z+sx*dzx+sy*dzy,p=py*N+px
    if(D<depth[p])continue
    if(picks)picks[p]=part
    depth[p]=D;const q=4*p
    const f=studio[(h+((px-C)*.22+(py-C)*.26)*inv)|0]
    const lit=polished?.23+.21*Z+.08*Y-.08*X+.55*f+glow*(1.15-Math.abs(l-m)*.55):base+.76*f
    const light=polished?(Math.max(0,f-.67)*75+edge*45)*gloss+glow*48:(Math.max(0,f-.74)*106+edge*59)*gloss
    buf[q]=mat[0]*lit+light;buf[q+1]=mat[1]*lit+light;buf[q+2]=mat[2]*lit+light*1.14;buf[q+3]=255
   }
  }
  ctx.putImageData(img,0,0)
  if(polished){
   const b=bloom.getContext('2d')
   b.clearRect(0,0,112,112)
   b.drawImage(canvas,0,0,112,112)
   ctx.save()
   ctx.globalCompositeOperation='lighter'
   ctx.globalAlpha=.09
   ctx.filter='blur('+Math.round(N/95)+'px)'
   ctx.drawImage(bloom,0,0,N,N)
   ctx.restore()
  }
 }
}
const previews=new Map()
export function medal(a){
 const key=a.design+tint(a)
 if(!previews.has(key)){
  const cv=document.createElement('canvas');cv.width=cv.height=216
  renderer(cv,a)(initial())
  previews.set(key,cv.toDataURL())
 }
 return '<img class="medal" alt="" style="--stone:'+tint(a)+'" src="'+previews.get(key)+'">'
}
export function stillModel(canvas,mesh){
 canvas.width=canvas.height=720
 renderer(canvas,{mesh})(spin(identity(),-.2,.17))
}
export function inspect(canvas,a,reveal=false){
 const draw=renderer(canvas,a),wrap=canvas.parentElement
 let matrix=a.matrix||(a.mesh?spin(identity(),-.2,.17):initial()),finger=null,frame=0,vx=0,vy=0,last=0
 const still=matchMedia('(prefers-reduced-motion: reduce)')
 let unveiling=reveal&&!still.matches,start=performance.now()
 let displayed=matrix
 let timer=0,visible=true,idleSince=performance.now(),pausedUntil=0
 function paint(){
  frame=0
  clearTimeout(timer)
  if(!canvas.isConnected||(!a.inline&&!canvas.closest('dialog[open]')))return
  const now=performance.now()
  const idle=a.inline&&!still.matches&&!document.hidden&&visible&&!document.querySelector('dialog[open]')&&!finger&&now>pausedUntil
  if(a.inline&&!still.matches&&visible&&!document.hidden)timer=setTimeout(request,idle?72:420)
  if(unveiling){
   const f=Math.min(1,(performance.now()-start)/2350)
   matrix=spin(initial(),-2.65*(1-f)**3,.28*(1-f))
   unveiling=f<1
   if(unveiling)request()
  }
  const moving=unveiling||finger||Math.hypot(vx,vy)>.002
  const size=moving?352:a.inline?512:a.mesh?896:640
  if(canvas.width!==size)canvas.width=canvas.height=size
  const t=(now-idleSince)/1000
  displayed=idle?spin(matrix,.36*Math.sin(.53*t),.105*Math.sin(.76*t)):matrix
  draw(displayed,idle?.022*Math.sin(.94*t):0)
  if(!finger&&moving){
   matrix=spin(matrix,vx,vy);vx*=.89;vy*=.89;request()
  }
 }
 function request(){if(!frame)frame=requestAnimationFrame(paint)}
 if(a.inline&&typeof IntersectionObserver!=='undefined'){
  const observer=new IntersectionObserver(([entry])=>{
   visible=entry.isIntersecting
   if(visible)request()
  })
  observer.observe(canvas)
  const watch=new MutationObserver(()=>{
   if(!canvas.isConnected){
    watch.disconnect();observer.disconnect();clearTimeout(timer)
    document.removeEventListener('visibilitychange',request)
   }
  })
  watch.observe(document.body,{childList:true,subtree:true})
  document.addEventListener('visibilitychange',request)
 }
 let down=null
 function pauseIdle(){
  if(!a.inline)return
  matrix=displayed
  pausedUntil=performance.now()+4000
  idleSince=pausedUntil
 }
 canvas.onpointerdown=e=>{
  if(finger||e.button!==0)return
  pauseIdle()
  down=e;unveiling=false;finger=e;vx=vy=0
  try{canvas.setPointerCapture(e.pointerId)}catch{}
 }
 canvas.onpointermove=e=>{
  if(e.pointerId!==finger?.pointerId)return
  if(a.mesh&&finger===down&&Math.hypot(e.clientX-down.clientX,e.clientY-down.clientY)<5)return
  const k=Math.PI*1.5/canvas.clientWidth,dx=(e.clientX-finger.clientX)*k,dy=(finger.clientY-e.clientY)*k
  matrix=spin(matrix,dx,dy);finger=e;last=performance.now()
  vx=Math.min(.09,Math.max(-.09,dx));vy=Math.min(.09,Math.max(-.09,dy));request()
 }
 canvas.onpointerup=canvas.onlostpointercapture=canvas.onpointercancel=e=>{
  if(e.pointerId!==finger?.pointerId)return
  if(a.onPick&&finger===down&&e.type==='pointerup'){
   const r=canvas.getBoundingClientRect()
   a.onPick(canvas.pickPart((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height))
  }
  if(a.inline)idleSince=pausedUntil=performance.now()+4000
  finger=down=null
  if(still.matches||e.type!=='pointerup'||performance.now()-last>65)vx=vy=0
  request()
 }
 function command(key){
  pauseIdle()
  vx=vy=0
  const angles={ArrowLeft:[-.34,0],ArrowRight:[.34,0],ArrowUp:[0,.34],ArrowDown:[0,-.34]}
  if(key==='Home')matrix=identity()
  else if(key==='End')matrix=spin(identity(),pi,0)
  else if(angles[key])matrix=spin(matrix,...angles[key])
  else return false
  unveiling=false;request();return true
 }
 canvas.onkeydown=e=>{if(command(e.key))e.preventDefault()}
 wrap.querySelectorAll('[data-turn]').forEach(b=>b.onclick=()=>command(b.dataset.turn))
 request.pose=()=>matrix
 paint()
 return request
}
