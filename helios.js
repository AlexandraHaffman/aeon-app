import {structure,colors} from './celestial-engine.js'
// Orthographic solar globe. Bake turbulent plasma once, sample in sphere coordinates.
const {sin,cos,PI,sqrt}=Math,tau=PI*2
let crystal
function crystalSurface(){
 if(crystal)return crystal
 const data=new Uint8ClampedArray(1024*512*4)
 const noise=new Float32Array(65536)
 let seed=873
 for(let i=0;i<noise.length;i++)noise[i]=(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296-.5
 function field(x,y,period){
  const u=Math.floor(x),v=Math.floor(y),a=x-u,b=y-v,k=(v&255)*256,l=((v+1)&255)*256,i=u&(period-1)&255,j=(u+1)&(period-1)&255
  const p=a*a*(3-2*a),q=b*b*(3-2*b)
  return (noise[k+i]*(1-p)+noise[k+j]*p)*(1-q)+(noise[l+i]*(1-p)+noise[l+j]*p)*q
 }
 for(let y=0;y<512;y++)for(let x=0;x<1024;x++){
  const i=4*(y*1024+x)
  const u=x+field(x/64,y/64,16)*79+field(x/16,y/16,64)*11
  const v=y+field(u/64,y/64,16)*62+field(u/8,y/8,128)*6
  const p=field(u/32,v/32,32)
  const h=p+.52*field(u/16,v/16,64)+.27*field(u/8,v/8,128)+.16*field(u/4,v/4,256)+.09*field(u/2,v/2,512)
  const ridge=Math.max(0,1-Math.abs(h)*5),b=.45+h*.85+ridge*ridge*.57+noise[(x+y*1024)&65535]*.06
  data[i]=43+199*b+45*ridge;data[i+1]=24+160*b+90*ridge;data[i+2]=84+184*b;data[i+3]=255
 }
 return crystal=new Uint32Array(data.buffer)
}
let surface
function plasma(){
 if(surface)return surface
 let seed=812
 const noise=Float32Array.from({length:65536},()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)-.5)
 function field(x,y){
  const u=Math.floor(x),v=Math.floor(y),a=x-u,b=y-v,k=(v&255)*256,l=((v+1)&255)*256,i=u&255,j=(u+1)&255
  return (noise[k+i]*(1-a)+noise[k+j]*a)*(1-b)+(noise[l+i]*(1-a)+noise[l+j]*a)*b
 }
 const pixels=new Uint8ClampedArray(512*256*4)
 for(let y=0;y<256;y++)for(let x=0;x<512;x++){
  const i=4*(512*y+x)
  const u=x+field(x/32,y/32)*28+field(x/8,y/8)*6,v=y+field(x/16,y/16)*14
  const p=.47+field(u/32,v/32)*.47+field(u/8,v/8)*.49+field(u/4,v/4)*.37+field(u/2,v/2)*.49+field(x,y)*.49
  pixels[i]=128+p*355;pixels[i+1]=p*326-24;pixels[i+2]=Math.pow(Math.max(0,p),3)*304;pixels[i+3]=255
 }
 surface=new Uint32Array(pixels.buffer)
 return surface
}
export function helios(canvas,full=false){
 const ctx=canvas.getContext('2d')
 if(!ctx)return ()=>{}
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),seed=+canvas.dataset.day
 const size=canvas.width=canvas.height=full?1024:480
 const score=+canvas.dataset.score/100,level=+canvas.dataset.level
 const radius=.74+score*.2+level*.018,accent=canvas.dataset.tint
 const delta=(+(canvas.dataset.from??canvas.dataset.score)/100-score)*.26
 const family=+canvas.dataset.family||0,base=colors[family],still=canvas.dataset.still==='1'
 const detail=full&&family===19&&!!canvas.closest('.observatory')
 const original=detail?crystalSurface():plasma(),tex=family&&!detail?new Uint32Array(original.length):original
 if(family&&!detail){
  const rgb=[1,3,5].map(i=>parseInt(base.slice(i,i+2),16))
  const src=new Uint8ClampedArray(original.buffer),dst=new Uint8ClampedArray(tex.buffer)
  for(let i=0;i<dst.length;i+=4){
   const b=src[i+1]/255
   for(let j=0;j<3;j++)dst[i+j]=rgb[j]*(.32+b*.9)+src[i+2]*.73
   dst[i+3]=255
  }
 }
 const map=document.createElement('canvas'),n=map.width=map.height=full?352:144
 const painter=map.getContext('2d'),buf=painter.createImageData(n,n),pix=new Uint32Array(buf.data.buffer)
 const points=[]
 for(let i=0;i<n*n;i++){
  const x=(i%n+.5)*2/n-1,y=(Math.floor(i/n)+.5)*2/n-1,z=1-x*x-y*y
  if(z>0)points.push(i,x,y,sqrt(z))
 }
 const initialZoom=full?1.14:1,view={detail,turn:0,tilt:.24,zoom:initialZoom}
 const rnd=i=>{const f=sin(i*543.1+seed)*6239;return f-Math.floor(f)}
 function glow(x,y,r,color){
  const g=ctx.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)
 }
 function disc(x,y,r,col){
  ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill()
 }
 function paint(t){
  const tilt=view.tilt,ct=cos(tilt),st=sin(tilt),az=view.turn+t*.024
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,size,size)
  if(full){
   for(let j=0;j<390;j++){
    const x=(rnd(j+15)*size+view.turn*8+size*100)%size
    const y=(rnd(j+333)*size+view.tilt*8+size)%size
    disc(x,y,.4+1.35*rnd(j),j%9?'#dce6ff55':'#f3d9aeaa')
   }
  }
  ctx.translate(size/2,size/2)
  const scale=size/6.2*(radius+(still||reduced.matches?0:delta*Math.max(0,1-t/.9)**2))*view.zoom
  ctx.scale(scale,scale);ctx.rotate(-.34+.09*sin(seed)+view.turn*.24)
  glow(0,0,2.5,base+'84');glow(0,0,1.9,accent+(detail?'53':'99'))
  function orbit(front){
   for(let j=0;j<21;j++){
    const r=1.38+j*.061+rnd(j)*.04
    ctx.beginPath()
    ctx.ellipse(0,0,r,r*Math.max(.015,Math.abs(st)),0,front===(st>=0)?0:PI,front===(st>=0)?PI:tau)
    ctx.lineWidth=j%6===0?.016:.006
    ctx.strokeStyle=j%6===0?'#ffe0a6ce':j%4===0?accent+'bf':'#ffce845c';ctx.stroke()
   }
   for(let j=0;j<540;j++){
    const a=rnd(j)*tau+t*(.034+rnd(j+1)*.025)+view.turn
    if((sin(a)>0)!==front)continue
    const r=1.39+rnd(j+53)*1.21
    disc(cos(a)*r,sin(a)*r*st+.045*(rnd(j+15)-.5),.004+rnd(j+93)*.01,'#fff0c5ad')
   }
   const a=2.15+t*.085+view.turn
   if((sin(a)>0)===front){
    const x=2.49*cos(a),y=2.49*sin(a)*st
    glow(x,y,.27,'#ffd181dd');disc(x,y,.106,'#ffdaa0');disc(x+x*.012,y+y*.01,.097,'#672d19')
   }
  }
  if(!family)orbit(false)
  else{
   structure(ctx,family,t,view,rnd,disc,glow,score)
   if(family===6||family===13)return
   if(family===18){glow(0,0,1.42,'#fff1c8ff');disc(0,0,1.02,'#ffe7c0');disc(0,0,.98,'#070514');return}
   const r=family===15?.32:family===19?(detail?.54:.38):[5,7,10,14,16].includes(family)?.57:.84
   if(family===15)ctx.translate(-.76,.04)
   ctx.scale(r,r)
  }
  if(level>1){
   for(let j=0;j<level-1;j++){
    const a=1.8+j*tau/(level-1)+t*.045
    glow(cos(a)*1.24,sin(a)*1.24,.32,accent+'af')
   }
  }
  for(let j=0;j<65+level*14;j++){
   const a=rnd(j)*tau+t*.025,h=1.03+rnd(j+24)*(.25+.21*score)+.053*sin(t*.4+j)
   ctx.save();ctx.rotate(a);ctx.beginPath();ctx.moveTo(.92,-.22)
   ctx.bezierCurveTo(h,-.38,h+.1,.12,.91,.24)
   ctx.strokeStyle=j%4?base+'55':detail?'#dceaffbb':'#fff6bbcc';ctx.lineWidth=.004+rnd(j+21)*.012;ctx.stroke();ctx.restore()
  }
  const width=detail?1024:512
  for(let j=0;j<points.length;j+=4){
   const y=points[j+2],z=points[j+3],lat=y*ct-z*st
   const u=(Math.atan2(points[j+1],z*ct+y*st)+az)*width/tau+width
   pix[points[j]]=tex[(u&(width-1))+width*Math.min(width/2-1,Math.floor((lat+1)*width/4))]
  }
  painter.putImageData(buf,0,0);ctx.drawImage(map,-1,-1,2,2)
  const g=ctx.createRadialGradient(0,0,.4,0,0,1.03)
  g.addColorStop(0,base+'22');g.addColorStop(.83,base+'10');g.addColorStop(.97,'#fff4c9fa');g.addColorStop(1,'#ffab63aa')
  if(detail){
   const limb=ctx.createRadialGradient(-.15,-.18,.18,0,0,1.015)
   limb.addColorStop(0,'#ffd9ff33');limb.addColorStop(.67,'#59177714');limb.addColorStop(.93,'#150932a6');limb.addColorStop(.99,'#fdeaff');limb.addColorStop(1,'#c1dfff77')
   disc(0,0,1.015,limb)
  }else disc(0,0,1.015,g)
  for(let j=0;j<16;j++){
   const a=rnd(j+12)*tau+t*.025
   glow(cos(a),sin(a),.13+.16*rnd(j),family?'#ffffffb0':'#fff4b8db')
  }
  if(!family)orbit(true)
 }
 let timer,active=true,dirty=true,time=0
 function frame(){
  clearTimeout(timer)
  if(!active||!canvas.isConnected)return
  if(!document.hidden&&(full||!document.querySelector('.observatory[open],.cinema[open]')&&(canvas.closest('dialog[open]')||!document.querySelector('dialog[open]')&&canvas.getBoundingClientRect().bottom>0))){
   if(dirty||!still&&!reduced.matches){paint(time);dirty=false}
   if(!still&&!reduced.matches)time+=full?.05:.1
  }
  if(!still&&!reduced.matches)timer=setTimeout(frame,document.hidden?1000:full?50:100)
 }
 function refresh(){dirty=true;frame()}
 reduced.addEventListener('change',refresh)
 frame()
 if(full&&canvas.closest('dialog')){
  const fingers=new Map()
  const dist=()=>{const [a,b]=fingers.values();return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}
  const zoom=k=>{view.zoom=Math.min(3,Math.max(.7,view.zoom*k))}
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,e)}
  canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>fingers.delete(e.pointerId)
  canvas.onpointermove=e=>{
   const prev=fingers.get(e.pointerId)
   if(!prev)return
   if(fingers.size>1){const d=dist();fingers.set(e.pointerId,e);zoom(dist()/d)}
   else{
    view.turn+=(e.x-prev.x)*.012
    view.tilt=Math.max(-1.51,Math.min(1.51,view.tilt+(e.y-prev.y)*.011))
    fingers.set(e.pointerId,e)
   }
   refresh()
  }
  canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.002));refresh()}
  canvas.closest('dialog').querySelectorAll('[data-zoom]').forEach(b=>b.onclick=()=>{
   const factor=+b.dataset.zoom
   if(factor)zoom(factor)
   else Object.assign(view,{turn:0,tilt:.24,zoom:initialZoom})
   refresh()
  })
 }
 return ()=>{active=false;clearTimeout(timer);reduced.removeEventListener('change',refresh)}
}
