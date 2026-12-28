import {Aurora} from './aurora.js'
import {dust} from './stardust.js'
export const edge=(a,b)=>JSON.stringify([a,b].sort())
import {glyph} from './emblems.js'
import {aspects,A} from './core.js'
const pi=Math.PI, tau=2*pi, clamp=(x,l,h)=>Math.max(l,Math.min(h,x))
const mix=(a,b,t)=>a+(b-a)*t
function rand(key){
 let seed=2166136261
 for(let i=0;i<key.length;i++)seed=Math.imul(seed^key.charCodeAt(i),16777619)
 return ()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
}
const anchors={
 // Proportions in a camera-aligned view. Depth is in scene units.
 work:[-.755,-.235,-50,  -.49,-.795,-1],
 sport:[.738,.025,50, .48,-.073,1],
 learn:[-.307,-.589,110, .399,-.594,-1],
 art:[.035,-.023,45, -.42,-.305,1],
 media:[.467,-.65,-70, -.515,.22,1],
 home:[.43,.592,-98, .335,.36,1],
 money:[-.627,.489,25, -.431,.758,1],
 rest:[-.14,.602,-15,.39,.835,1]
}
const radii={work:91,sport:104,learn:117,art:137,media:92,home:93,money:87,rest:101}
const angles={work:.45,sport:-.61,learn:-.22,art:-.38,media:.34,home:.24,money:-.56,rest:.13}
const flat={x:0,y:0,z:0}
function surface(w,h=w){
 const c=document.createElement('canvas');c.width=w;c.height=h;return c
}
// The overview uses cached light profiles. In close-up a sphere samples a
// rotating surface map by longitude and latitude, with a luminous atmosphere.
function starTexture(col,kind){
 const c=surface(256),ct=c.getContext('2d')
 ct.translate(128,128)
 const g=ct.createRadialGradient(0,0,0,0,0,128)
 for(const [p,v] of [[0,'white'],[.047,'#fff'],[.085,col+'ff'],[.15,col+'9c'],[.29,col+'3b'],[.54,col+'13'],[1,col+'00']])g.addColorStop(p,v)
 ct.fillStyle=g;ct.fillRect(-128,-128,256,256)
 ct.globalCompositeOperation='lighter'
 const rng=rand(col+kind)
 function flare(angle,r,w,opacity){
  ct.save();ct.rotate(angle);ct.scale(r,w)
  const f=ct.createRadialGradient(0,0,0,0,0,1)
  f.addColorStop(0,'white');f.addColorStop(.24,col+'ca');f.addColorStop(1,col+'00')
  ct.globalAlpha=opacity;ct.fillStyle=f;ct.fillRect(-1,-1,2,2);ct.restore()
 }
 if(kind==='record')flare(1.25,127,5,1)
 if(kind==='project'){flare(0,121,4,.9);flare(pi/2,67,3,.65)}
 if(kind==='achievement')for(let i=0;i<3;i++)flare(i*pi/3+.18,123,4.6,1)
 if(kind==='topic')for(let i=0;i<24;i++)flare(rng()*pi,35+rng()*48,1+rng()*3,.23)
 return c
}
function photosphere(id,col){
 const rng=rand(id),rgb=col.match(/[\da-f]{2}/gi).map(v=>parseInt(v,16))
 const N=224,map=new Float32Array(512*256),noise=new Float32Array(256*256)
 for(let i=0;i<noise.length;i++)noise[i]=rng()
 const sample=(x,y)=>noise[(x&255)+((y&255)<<8)]
 function field(x,y){
  const u=Math.floor(x),v=Math.floor(y),a=x-u,b=y-v
  return mix(mix(sample(u,v),sample(u+1,v),a),mix(sample(u,v+1),sample(u+1,v+1),a),b)
 }
 for(let y=0;y<256;y++)for(let x=0;x<512;x++){
  const u=x+19*field(x/16,y/16)+5*field(x/4,y/4),v=y+21*field(x/16+80,y/16)+4*field(x/4+80,y/4)
  map[x+512*y]=.30*field(u/16,v/16)+.24*field(u/8,v/8)+.22*field(u/4,v/4)+.16*field(u/2,v/2)+.08*rng()
 }
 const canvas=surface(N),ctx=canvas.getContext('2d'),img=ctx.createImageData(N,N),data=img.data
 const points=[]
 for(let i=0;i<N*N;i++){
  const x=(i%N+.5-N/2)/108,y=(Math.floor(i/N)+.5-N/2)/108,r=Math.hypot(x,y)
  if(r>1)continue
  const z=Math.sqrt(1-r*r)
  data[4*i+3]=255*Math.min(1,(1-r)*108)
  points.push([4*i,Math.round(512*Math.atan2(x,z)/tau),Math.round(127+Math.asin(y)*80)*512,z])
 }
 const plumes=Array.from({length:180},()=>[rng()*tau,.08+rng()**4*.62,rng()*.31,rng()*tau])
 let last=-1
 return (dest,x,y,r,phase)=>{
  const offset=Math.round(phase*512/tau)
  if(last!==offset){
   for(const [i,u,v,z] of points){
    const value=map[v+((u+offset)&511)]
    const heat=clamp((value-.54)*2.3+.59*z*z+.64*Math.pow(1-z,6),0,1)
    for(let k=0;k<3;k++)data[i+k]=mix(rgb[k]*(.14+value*.93+.36*z),255,heat)
   }
   ctx.putImageData(img,0,0);last=offset
  }
  dest.save();dest.translate(x,y);dest.scale(r,r)
  dest.strokeStyle=col;dest.lineWidth=.009
  for(const [a,h,b,t] of plumes){
   const angle=a+.11*Math.sin(phase+t),height=1+h*(.77+.23*Math.cos(phase*4+t))
   dest.globalAlpha=.28+.22*Math.cos(t+phase)
   dest.beginPath();dest.moveTo(.98*Math.cos(angle),.98*Math.sin(angle))
   dest.quadraticCurveTo(height*Math.cos(angle-b),height*Math.sin(angle-b),Math.cos(angle+b),Math.sin(angle+b));dest.stroke()
  }
  dest.globalAlpha=1;dest.globalCompositeOperation='source-over'
  dest.drawImage(canvas,-112/108,-112/108,224/108,224/108);dest.restore()
 }
}
const dot=(ctx,x,y,r)=>{ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill()}
const lerp3=(a,b,t)=>({x:mix(a.x,b.x,t),y:mix(a.y,b.y,t),z:mix(a.z,b.z,t)})
export function getLayout(graph,W,H){
 const portrait=W/H<.92,tall=portrait?1:0
 const w0=portrait?374:1050, h0=portrait?610:610
 const ww=W-(portrait?18:114),hh=H-(portrait?177:159)
 const scale=Math.max(.19,Math.min(ww/w0,hh/h0))
 const halfW=Math.min(ww*.49/scale,w0*(portrait?.58:.63))
 const halfH=portrait?Math.max(40,H-245)*.485/scale:Math.min(hh*.48/scale,h0*.577)
 const camera=portrait?990:1660
 const centers=new Map(),positions=new Map()
 const viewD=graph.groups.size===1?0:1
 for(const [id,items] of graph.groups){
  let coord=anchors[id],depth=coord[2]*(portrait?.72:1)*viewD
  let ratio=1-depth/camera,rad=radii[id]*(portrait?.514:1)*ratio
  const mid={x:coord[tall*3]*halfW*ratio*viewD,y:coord[tall*3+1]*halfH*ratio*viewD,z:depth,r:rad,up:portrait?coord[4]<0:coord[1]<0,items}
  centers.set(id,mid)
 }
 for(const [a,c] of centers){
  const main=c.items.filter(n=>n.aspects.length===1&&n.kind!=='month')
  const count=main.length
  const busy=[]
  const place=(item,phi,d,depth,tweak=1)=>{
   const r=c.r* Math.max(.73,Math.min(1.24,Math.sqrt(c.items.length/26)))
   const rot=angles[a]
   let point,score=-1
   for(let n=0;n<20;n++){
    let angle=phi+Math.sin(n*2.7)*.16*n,dist=d*(1+(n%4)*.046)
    let xx=dist*Math.cos(angle)*1.05,yy=dist*Math.sin(angle)*.74
    const p={x:c.x+(xx*Math.cos(rot)-yy*Math.sin(rot))*r,y:c.y+(xx*Math.sin(rot)+yy*Math.cos(rot))*r,z:c.z+r*depth}
    let spacing=busy.reduce((best,b)=>Math.min(best,Math.hypot(p.x-b.x,p.y-b.y)),r*2)
    if(spacing>score){point=p;score=spacing}
    if(score>r*tweak*.21)break
   }
   busy.push(point);positions.set(item.id,point)
  }
  const ra=rand(a)()*tau
  main.forEach((n,j)=>{
   const rng=rand(n.id)
   place(n,ra+2.4*j+(rng()-.5)*.45,j===0?0:Math.sqrt(j/Math.max(9,count))*(.76+.28*rng()),j===0?0:(rng()-.5)*1.15,1.25)
  })
  const years={}
  for(const n of c.items.filter(n=>n.kind==='month'))(years[n.date.slice(0,4)]??=[]).push(n)
  Object.keys(years).forEach((y,k)=>{
   const group=years[y]
   group.forEach((n,j)=>{
    const rng=rand(n.id),t=(Number(n.date.slice(5,7))-1)/11,sign=k%2?1:-1
    place(n,ra+sign*(1.95*t+.6)+k*1.44+(.28*rng()),count||k||j?.45+t*.63+.23*rng():0,sign*(.19+.41*t)+rng()*.26,.76)
   })
  })
 }
 for(const n of graph.nodes.values())if(n.aspects.length===2){
  const [a,b]=n.aspects.map(k=>centers.get(k))
  const rng=rand(n.id),pt=lerp3(a,b,.33+rng()*.34)
  pt.y+=(rng()-.5)*a.r;pt.z+=a.r*.47;positions.set(n.id,pt)
 }
 // The optical centre leaves room for the controls on portrait screens.
 const origin={x:W*.5,y:H*.5-(portrait?33:0)}
 return {centers,positions,portrait,scale,camera,origin}
}
export class Space{
 constructor(canvas,dom,callbacks){
  this.cv=canvas;this.ctx=canvas.getContext('2d',{alpha:true})
  this.dom=dom;this.cb=callbacks;this.pointers=new Map()
  this.textures={};this.fog={};this.labels=[];this.hit=[];this.v={x:0,y:0};this.held=null
  this.resetCam();this.bloom=surface(1);this.dust=dust(canvas,()=>this.wake());this.aurora=new Aurora(canvas);this.opts={economy:false,glow:.85,density:.7,speed:1,motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,lines:true,labels:true,gas:true}
  const im=new Image()
  for(const a of aspects)this.textures[a.id]={}
  im.onload=()=>{
   const mask=surface(500),mc=mask.getContext('2d')
   mc.drawImage(im,0,0,500,500)
   const pixels=mc.getImageData(0,0,500,500)
   for(let i=0;i<pixels.data.length;i+=4)pixels.data[i+3]=pixels.data[i]
   mc.putImageData(pixels,0,0)
   for(const a of aspects){
    const c=surface(500),ctx=c.getContext('2d')
    ctx.drawImage(mask,0,0);ctx.globalCompositeOperation='source-in'
    ctx.fillStyle=a.color;ctx.fillRect(0,0,500,500)
    this.fog[a.id]=c
   }
   this.wake()
  }
  im.src='assets/gas.webp'
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)this.wake()})
  this.listen()
  new ResizeObserver(()=>this.resize()).observe(canvas)
  this.wake()
 }
 resetCam(){
  this.cam={yaw:0,pitch:0,zoom:1,aim:{...flat},dx:0,dy:0}
  this.target={...this.cam};this.v={x:0,y:0}
 }
 set(graph,base=graph){
  this.base=base
  this.graph=graph;this.active=null;this.group=null;this.hover=null;this.flash=null
  this.resize()
 }
 resize(){
  if(!this.graph)return
  const cv=this.cv,b=cv.getBoundingClientRect()
  this.w=b.width;this.h=b.height
  this.roof=Math.max(70,document.querySelector('header.chrome').getBoundingClientRect().bottom+24)
  this.floor=Math.min(this.h-80,document.querySelector('footer .summary').getBoundingClientRect().top-25||this.h-150)
  if(this.floor<this.roof+50)this.floor=this.h-120
  this.ratio=Math.min(devicePixelRatio||1,this.opts.economy?1.35:2)
  if(cv.width!==Math.floor(this.w*this.ratio)||cv.height!==Math.floor(this.h*this.ratio)){cv.width=this.w*this.ratio;cv.height=this.h*this.ratio}
  const demo=!!document.querySelector('#timeline')
  const height=this.h-(demo?Math.min(96,this.h*.117):24)
  if(this.base===this.graph)this.l=getLayout(this.graph,this.w,height)
  else{
   if(this.cachedBase!==this.base||this.layoutWidth!==this.w||this.layoutHeight!==height){
    this.cachedBase=this.base;this.layoutWidth=this.w;this.layoutHeight=height
    this.original=getLayout(this.base,this.w,height)
   }
   const centers=new Map()
   for(const [id,items] of this.graph.groups)centers.set(id,{...this.original.centers.get(id),items})
   this.l={...this.original,origin:{...this.original.origin},centers}
  }
  if(demo){
   this.roof+=26
   this.l.origin.y=(this.roof+this.floor)*.5
  }
  this.bloom.width=Math.ceil(this.w/9);this.bloom.height=Math.ceil(this.h/9)
  for(const [id,c] of this.l.centers)c.hub=c.items.find(v=>v.kind!=='month'&&v.aspects.length===1)
  for(const c of this.l.centers.values()){
   const months=c.items.filter(n=>n.kind==='month')
   const activity=months.reduce((sum,n)=>sum+n.history.length,0)
   c.growth=1-Math.exp(-(.015*c.items.length+.021*months.length+.002*activity))
   if(!c.hub)c.hub=months[0]
  }
  this.dust?.set(this.l,rand,A)
  if(this.active)this.focus(this.active)
  else if(this.group)this.see(this.group)
  this.wake()
 }
 wake(){if(!this.frame)this.frame=requestAnimationFrame(t=>this.tick(t))}
 home(){
  this.target={yaw:0,pitch:0,zoom:1,aim:{...flat},dx:0,dy:0}
  this.active=null;this.group=null;this.v={x:0,y:0};this.hover=null;this.wake()
 }
 see(a){
  const pos=this.l.centers.get(a)
  if(!pos)return
  this.flightUntil=performance.now()+1550
  this.group=a;this.active=null;this.hover=null
  // Fit sparse constellations to their actual footprint, excluding bridges.
  let rx=pos.r*.42,ry=pos.r*.42
  for(const n of pos.items){
   if(n.aspects.length!==1)continue
   const pt=this.l.positions.get(n.id)
   rx=Math.max(rx,Math.abs(pt.x-pos.x));ry=Math.max(ry,Math.abs(pt.y-pos.y))
  }
  const z=Math.min(this.w*.395/rx,(this.h-165)*.40/ry)/this.l.scale
  this.target={zoom:clamp(z,1.55,7.2),yaw:0,pitch:0,dx:0,dy:0,aim:pos}
  this.v={x:0,y:0};this.wake()
 }
 focus(id){
  const p=this.l.positions.get(id)
  if(!p)return
  const side=this.w>760,unit=this.l.scale
  const n=this.graph.nodes.get(id)
  const points=[...n.near].map(i=>this.l.positions.get(i)).filter(Boolean)
  let zoom=this.l.portrait?3.3:3.25
  for(const q of points){
   const w=(side?this.w-440:this.w)*.38,h=(side?this.h-170:this.h*.45)*.38
   zoom=Math.min(zoom,w/(Math.abs(q.x-p.x)*unit||1),h/(Math.abs(q.y-p.y)*unit||1))
  }
  this.flightUntil=performance.now()+1250
  this.active=id;this.hover=null;this.v={x:0,y:0}
  this.target={...this.target,zoom:Math.max(1.28,zoom),aim:p,dx:side?-207:0,dy:side?0:-this.h*.2}
  this.wake()
 }
 zoom(factor,from=this.l.origin,to=from){
  // Keep the point under the old midpoint under the new midpoint. Projection
  // already includes depth, so the same screen-space ratio holds for every star.
  const c=this.target,o=this.l.origin
  const next=clamp(c.zoom*factor,.55,12),change=next/c.zoom-1
  c.zoom=next
  this.pan((o.x+c.dx-from.x)*change+(to.x-from.x),
           (o.y+c.dy-from.y)*change+(to.y-from.y))
  this.wake()
 }
 pan(x,y){
  const t=this.target
  t.dx=clamp(t.dx+x,-this.w*t.zoom*.8,this.w*t.zoom*.8)
  t.dy=clamp(t.dy+y,-this.h*t.zoom*.8,this.h*t.zoom*.8)
 }
 rotate(x,y){
  this.target.yaw+=x*.006
  this.target.pitch-=y*.006
  this.wake()
 }
 listen(){
  const el=this.cv,ptr=this.pointers
  let left=0,top=0,pinched=false,label=null
  const xy=e=>({x:e.clientX-left,y:e.clientY-top})
  const updateBounds=()=>{
   const rect=el.getBoundingClientRect()
   left=rect.left;top=rect.top
  }
  const pinch=()=>{
   const [a,b]=ptr.values()
   return {x:(a.x+b.x)*.5,y:(a.y+b.y)*.5,d:Math.max(3,Math.hypot(a.x-b.x,a.y-b.y))}
  }
  const down=(e,button=null)=>{
   if(e.button>2||ptr.size>=2)return
   if(!ptr.size){
    this.flightUntil=0
    updateBounds()
    pinched=false;this.drag=false;this.held=xy(e)
    label=button?{...button.dataset}:null
   }
   el.setPointerCapture(e.pointerId);ptr.set(e.pointerId,xy(e))
   this.hover=null;this.v={x:0,y:0}
   if(ptr.size===2){
    // Interrupt any camera flight at its visible position, without a jump.
    this.target={...this.cam};pinched=true;this.drag=true;label=null
   }
   el.classList.add('drag');this.wake()
  }
  // Touching a caption must not split a pinch into a drag and a button click.
  this.dom.addEventListener('pointerdown',e=>{
   const button=e.target.closest('button')
   if(!button||e.pointerType==='mouse')return
   e.preventDefault();down(e,button)
  })
  el.addEventListener('pointerdown',e=>down(e))
  el.addEventListener('pointermove',e=>{
   const p=ptr.get(e.pointerId)
   if(!p){
    if(e.pointerType!=='mouse')return
    const node=this.pick(e.clientX-left,e.clientY-top,10)
    if(node!==this.hover){this.hover=node;el.style.cursor=node?'pointer':'';this.wake()}
    return
   }
   const pos=xy(e),dx=pos.x-p.x,dy=pos.y-p.y
   if(ptr.size===2){
    const prev=pinch();ptr.set(e.pointerId,pos);const next=pinch()
    this.zoom(next.d/prev.d,prev,next)
    // Follow the fingers directly, without a trailing animation on release.
    this.cam={...this.target}
   }else if(pinched){
    // The fingers rarely lift simultaneously. The last one cannot start a spin.
    ptr.set(e.pointerId,pos)
   }else{
    if(!this.drag&&Math.hypot(pos.x-this.held.x,pos.y-this.held.y)<5)return
    this.drag=true;ptr.set(e.pointerId,pos)
    if(e.shiftKey||e.buttons===2)this.pan(dx,dy)
    else{this.rotate(dx,dy);this.v={x:clamp(dx,-15,15),y:clamp(dy,-15,15)};this.vtime=performance.now()}
    this.wake()
   }
  })
  const finish=e=>{
   if(!ptr.has(e.pointerId))return
   ptr.delete(e.pointerId)
   if(!ptr.size){
    el.classList.remove('drag');if(performance.now()-this.vtime>66)this.v={x:0,y:0}
    if(e.type==='pointerup'&&!this.drag){
     if(label){
      if(label.group)this.cb.aspect(label.group)
      else this.cb.select(label.id)
     }else{
      const pos=xy(e),hit=this.pick(pos.x,pos.y,e.pointerType==='touch'?23:12)
      if(hit)this.cb.select(hit.id)
      else this.cb.empty()
     }
    }
    this.wake()
   }
  }
  for(const evt of ['pointercancel','lostpointercapture','pointerup'])el.addEventListener(evt,finish)
  el.addEventListener('pointerleave',()=>{this.hover=null;this.wake()})
  el.addEventListener('contextmenu',e=>e.preventDefault())
  const wheel=e=>{
   e.preventDefault();updateBounds()
   this.v={x:0,y:0}
   this.zoom(Math.exp(-clamp(e.deltaY,-120,120)*(e.ctrlKey?.012:.0026)),xy(e))
  }
  for(const layer of [el,this.dom])layer.addEventListener('wheel',wheel,{passive:false})
 }
 pick(x,y,range){
  let best=null,dist=range
  for(const it of this.hit){
   const d=Math.hypot(x-it.x,y-it.y)
   if(d<dist){dist=d;best=it.n}
  }
  return best
 }
 tick(t){
  this.frame=0
  if(!this.graph||document.hidden)return
  // Bound GPU work during automatic flights, including 120 Hz displays.
  const cadence=this.opts.economy?40:this.pointers.size?15:31
  if(t-this.time<cadence){this.wake();return}
  const c=this.cam,u=this.target
  const dt=clamp(t-(this.time||t-17),5,95)
  const inertial=!this.pointers.size&&this.opts.motion&&Math.abs(this.v.x)+Math.abs(this.v.y)>.17
  if(inertial){
   this.rotate(this.v.x*dt/22,this.v.y*dt/22);this.v.x*=Math.pow(.86,dt/16);this.v.y*=Math.pow(.86,dt/16)
  }
  const easing=this.pointers.size?34:this.flightUntil>t?325:112
  const f=this.opts.motion?1-Math.exp(-dt/easing):1
  let moving=inertial
  for(const k of ['yaw','pitch','zoom','dx','dy']){
   if(Math.abs(c[k]-u[k])>.0008){moving=true;c[k]=mix(c[k],u[k],f)}else c[k]=u[k]
  }
  if(Math.hypot(c.aim.x-u.aim.x,c.aim.y-u.aim.y,c.aim.z-u.aim.z)>.04){moving=true;c.aim=lerp3(c.aim,u.aim,f)}
  else c.aim=u.aim
  this.coarse=moving&&(this.opts.economy||this.graph.nodes.size>380&&dt>27)
  this.time=t
  this.aurora.begin(this)
  this.draw(t)
  this.aurora.start(t,moving)
  if(moving||(this.delta&&t<this.delta.end)||(this.flash&&t-this.flash.start<1600&&this.opts.motion))this.wake()
 }
 draw(t){
  const ctx=this.ctx,cam=this.cam,l=this.l,opts=this.opts,near=this.graph.nodes.get(this.active)?.near,active=this.active
  const {w,h}=this,cy=Math.cos(cam.yaw),sy=Math.sin(cam.yaw),cx=Math.cos(cam.pitch),sx=Math.sin(cam.pitch)
  const s=l.scale*cam.zoom,hover=this.hover
  const clock=opts.motion?t*.001*opts.speed:0
  this.dust?.draw(this,t,s,cy,sy,cx,sx)
  const project=pt=>{
   const x=pt.x-cam.aim.x,y=pt.y-cam.aim.y,z=pt.z-cam.aim.z
   const z1=z*cy-x*sy,Z=y*sx+z1*cx
   const k=l.camera/Math.max(150,l.camera-Z)
   return {x:l.origin.x+(x*cy+z*sy)*s*k+cam.dx,y:l.origin.y+(y*cx-z1*sx)*s*k+cam.dy,z:Z,k}
  }
  const sky=document.querySelector('#sky')
  sky.style.transform='translate3d('+(-sy*2.8+cam.dx/w*.64)+'%,'+(sx*3+cam.dy/h*.5)+'%,0) scale('+(1+cam.zoom*.009)+')'
  const visible=(p,d)=>p.x>-d&&p.y>-d&&p.x<w+d&&p.y<h+d
  const byId=new Map(),items=[]
  for(const n of this.graph.nodes.values()){
   const p=project(l.positions.get(n.id))
   p.n=n;p.hub=n===l.centers.get(n.aspects[0]).hub
   p.solo=l.centers.get(n.aspects[0]).items.length===1
   p.hot=active===n.id||n===hover
   p.lit=near?.has(n.id)||p.hot
   p.focus=n.aspects.includes(this.group)
   p.alpha=active&&!p.lit?.11:this.group&&!p.focus&&!p.hot?.17:1
   p.size=n.scale*(p.hub?1+.27*l.centers.get(n.aspects[0]).growth:1)
   if(this.delta&&!active&&!this.group){
    const index=this.delta.stars.get(n.id)
    if(index==null)p.alpha=.13
    else{
     const age=t-this.delta.start-index*this.delta.delay
     const f=clamp(age/970,0,1)
     p.alpha=.16+.84*Math.min(1,f*4)
     p.size*=1.24+.85*Math.sin(pi*f)
    }
   }
   byId.set(n.id,p);if(visible(p,125))items.push(p)
  }
  ctx.setTransform(this.ratio,0,0,this.ratio,0,0)
  ctx.clearRect(0,0,w,h)
  ctx.globalCompositeOperation='lighter'
  this.hit=[]
  const centers=[]
  for(const [a,c] of l.centers){
   const p=project(c),r=c.r*p.k*s
   centers.push({a,c,p,r})
   if(!opts.gas||!visible(p,r*2.65)||!this.fog[a])continue
   ctx.save();ctx.globalAlpha=(active?.14:this.group&&a!==this.group?.09:l.portrait?.44:.51)*(a==='home'?.57:1)*(.08+.92*c.growth)*Math.min(1,1.45/Math.sqrt(cam.zoom))
   ctx.translate(p.x,p.y);ctx.rotate(angles[a]+sy*.48)
   const size=Math.min(2000,r*(1.9+3.45*c.growth))
   ctx.drawImage(this.fog[a],-size/2,-size*.435,size,size*.87)
   ctx.restore()
   const core=byId.get(c.hub?.id)||p
   if(cam.zoom>1.3&&core.alpha>.4&&!active){
    // Offset, folded clouds around the busiest star. Draw only on camera updates.
    const f=clamp((cam.zoom-1.3)/2,0,1)*core.alpha
    const width=Math.min(640,1.9*r)
    ctx.save();ctx.translate(core.x,core.y);ctx.rotate(angles[a]+sy*.33)
    ctx.globalAlpha=f*(.2+.22*c.growth)
    ctx.drawImage(this.fog[a],-width*.53,-width*.24,width,width*.48)
    ctx.rotate(.58);ctx.scale(-1,1);ctx.globalAlpha=f*.22
    ctx.drawImage(this.fog[a],-width*.43,-width*.14,width*.85,width*.27)
    ctx.restore()
    // Wisps belong to the static exposure. They never enter the idle draw loop.
    const rng=rand(a+'wind')
    ctx.save();ctx.translate(core.x,core.y);ctx.rotate(angles[a]+sy*.48)
    const radius=Math.min(170,r*.69)
    const fade=ctx.createLinearGradient(-radius,0,radius,0)
    for(const [u,v] of [[0,'00'],[.32,'7c'],[.5,'ff'],[.73,'76'],[1,'00']])fade.addColorStop(u,A[a].color+v)
    ctx.strokeStyle=fade
    for(let j=0;j<52;j++){
     const v=j/52,tilt=(rng()-.5)*.045
     ctx.globalAlpha=f*(.035+rng()*.13)*opts.glow
     ctx.lineWidth=.25+rng()*.6;ctx.beginPath()
     for(let k=0;k<=64;k++){
      const u=k/32-1
      const y=.18*Math.sin(u*4+v*1.6)+.06*Math.sin(8*u-v*2)+tilt+.23*(v-.5)*Math.cos(6*u)
      ctx.lineTo(u*radius,(y-.1)*radius)
     }
     ctx.stroke()
    }
    ctx.restore()
   }
   const halo=Math.min(240,r*(.27+c.growth)*(.98+.02*Math.sin(clock)))
   if(halo>0){
    const g=ctx.createRadialGradient(core.x,core.y,0,core.x,core.y,halo)
    g.addColorStop(0,'white');g.addColorStop(.14,A[a].color+'b0');g.addColorStop(.43,A[a].color+'39');g.addColorStop(1,A[a].color+'00')
    ctx.globalAlpha=Math.min(1,opts.glow*(.13+.48*c.growth)*(core.alpha??1))
    ctx.fillStyle=g;ctx.fillRect(core.x-halo,core.y-halo,halo*2,halo*2)
   }
  }
  const z=cam.zoom,big=l.portrait,detail=clamp((z-1)/1.8,0,1)
  let index=0
  for(const {a,b,t:type} of this.graph.links){
   const p=byId.get(a.id),q=byId.get(b.id)
   const selected=p.hot||q.hot
   const seed=(++index*.61803399)%1
   if(!selected&&!this.delta&&seed>opts.density+(1-opts.density)*detail*opts.density)continue
   if(!selected&&active&&!opts.lines)continue
   const dist=Math.hypot(p.x-q.x,p.y-q.y)
   if(dist>Math.max(w,h)*2.5||Math.max(p.x,q.x)<0||Math.min(p.x,q.x)>w||Math.max(p.y,q.y)<0||Math.min(p.y,q.y)>h)continue
   const col=A[a.aspects[0]].color,other=A[b.aspects.find(k=>a.aspects.includes(k))||b.aspects[0]].color
   let alpha=type==='time'?.235:type==='month'?.17:.09
   if(type==='topic'&&(p.n.aspects.length===2||q.n.aspects.length===2))alpha=.19
   if(!selected&&!opts.lines)alpha*=Math.min(1,86*l.scale*(big?.68:1)*z/Math.max(1,dist))
   ctx.globalAlpha=selected?.91:opts.lines?(type==='time'?.43:.27)*Math.max(.32,Math.min(p.alpha,q.alpha)):(alpha+.14*detail)*Math.min(p.alpha,q.alpha)
   if(this.delta&&!active&&!this.group){
    ctx.globalAlpha=this.delta.edges.has(edge(a.id,b.id))?.85*Math.min(p.alpha,q.alpha):.055
   }
   if(!selected&&!this.delta)ctx.globalAlpha*=Math.min(1,.48+.49*detail+55/Math.max(100,this.graph.nodes.size))
   let stroke=col
   if(col!==other){
    stroke=ctx.createLinearGradient(p.x,p.y,q.x,q.y);stroke.addColorStop(0,col);stroke.addColorStop(1,other)
   }
   ctx.strokeStyle=stroke;ctx.lineWidth=selected?1.32:opts.lines?.86:.72
   ctx.beginPath();ctx.moveTo(p.x,p.y)
   const d=type==='time'?.08:.025
   const mx=(p.x+q.x)/2-(q.y-p.y)*d,my=(p.y+q.y)/2+(q.x-p.x)*d
   ctx.quadraticCurveTo(mx,my,q.x,q.y);ctx.stroke()
   if(dist>34&&(selected||opts.lines)&&!this.coarse&&Math.min(p.alpha,q.alpha)>.25){
    this.aurora.links.push({p,q,mx,my,col,dist,seed,rank:(selected?4:p.hub||q.hub?2:0)+seed})
   }
  }
  const basic=clamp(Math.sqrt(l.scale)*(big?.68:.97),.49,1.55)*Math.pow(z,.39)
  const crowd=clamp(Math.sqrt(65/Math.max(1,items.length))+.23*detail,.36,1)
  // Low-resolution emissive pass, upsampled additively for soft bloom.
  if(!this.coarse){
   const b=this.bloom,g=b.getContext('2d')
   g.clearRect(0,0,b.width,b.height);g.globalCompositeOperation='lighter'
   for(const p of items){
    if(p.alpha<.2||p.n.kind==='month')continue
    g.fillStyle=A[p.n.aspects[0]].color
    g.globalAlpha=p.alpha*(p.hub?.44:.15)*p.n.light
    dot(g,p.x/9,p.y/9,clamp(p.size*basic*(p.hub?1.45:.66),.48,4))
   }
   ctx.save();ctx.globalAlpha=.22*opts.glow
   ctx.imageSmoothingEnabled=true
   ctx.drawImage(b,0,0,w,h);ctx.restore()
  }
  const sorted=items.sort((p,q)=>Number(p.n.id===active)-Number(q.n.id===active)||p.z-q.z)
  for(const p of sorted){
   const {x,y,n,hot,alpha,k}=p
   if(alpha>.25||opts.lines)this.hit.push(p)
   const double=n.aspects.length===2
   const size=basic*p.size*k*(hot?1.26:p.hub?1:crowd)
   const hero=active===n.id
   const radius=(24+(p.hub?5:0)+n.glory*2)*Math.pow(size,.86)
   const phase=this.aurora.clock*.16
   if(hero&&this.sunId!==n.id){
    this.sunId=n.id;this.suns=n.aspects.map(a=>photosphere(n.id+a,A[a].color))
   }
   const effect=this.flash?.id===n.id&&opts.motion?(t-this.flash.start)/1450:2
   for(const [j,a] of n.aspects.entries()){
    const spread=hero?Math.min(64,w*.17):9*basic*crowd
    const X=x+(double?(j-.5)*spread:0),Y=y+(double?(.5-j)*spread*.4:0)
    const r=radius*(effect<1?1+(this.flash.nova?3.3:.73)*Math.sin(pi*Math.pow(effect,.37)):1)
    ctx.globalAlpha=alpha*(hot||effect<1?1:n.kind==='month'?.72+.26*detail:n.light)
    const texture=this.textures[a][n.kind]??=starTexture(A[a].color,n.kind)
    const extent=hero?(double?104:178):Math.max(r,Math.min(19*crowd,r*1.35))*Math.sqrt(opts.glow)
    ctx.globalAlpha*=Math.min(1,opts.glow)*(hero||hot||p.hub?1:.52+.48*crowd)
    ctx.drawImage(texture,X-extent,Y-extent,2*extent,2*extent)
    if(!hero&&alpha>.4&&n.kind!=='month'&&visible(p,50)){
     const col=A[a].color
     const hub=p.hub||p.hot
     const rad=clamp(extent*(hub?.72:.46),9,86)
     this.aurora.stars.push({x:X,y:Y,r:rad,color:col,hub,rank:size+(hub?8:0),seed:Math.abs(p.z*.037)%1})
     if(hub&&detail>.12){
      ctx.save();ctx.translate(X,Y);ctx.rotate(angles[a]*.39)
      ctx.globalAlpha=.46*detail*alpha
      const streak=ctx.createLinearGradient(-rad,0,rad,0)
      streak.addColorStop(0,col+'00');streak.addColorStop(.5,'white');streak.addColorStop(1,col+'00')
      ctx.fillStyle=streak;ctx.fillRect(-rad,-.45,rad*2,.9)
      ctx.restore()
     }
    }
    if(hero){
     this.aurora.suns.push({draw:this.suns[j],x:X,y:Y,r:double?20:clamp(w*.117,26,56)})
     if(!clock)this.suns[j](ctx,X,Y,double?20:clamp(w*.117,26,56),phase)
    }else{
     ctx.globalAlpha=alpha*(hot?1:n.light);ctx.fillStyle='#fff';dot(ctx,X,Y,Math.max(.75,1.56*size))
    }
   }
   if(effect<1){
    ctx.globalAlpha=(1-effect)*.56;ctx.drawImage(this.textures[n.aspects[0]][n.kind],x-95*effect,y-95*effect,190*effect,190*effect)
   }
  }
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'
  this.drawLabels(centers,sorted)
 }
 drawLabels(centers,items){
  const z=this.cam.zoom,sm=this.l.portrait,labels=[],occupied=[]
  const tools=document.querySelector("#zoom")?.getBoundingClientRect()
  const add=(id,x,y,text,color,aspect,force=false)=>{
   const width=(aspect?32:12)+Math.min(text.length*(sm?8.2:9.4),224),h=sm?28:32
   if(!force&&!aspect&&tools&&tools.top<y+20&&tools.bottom>y-20&&x+width/2>this.w-86)return
   if(!force&&(x<9||x>this.w-9||y<this.roof||y>this.floor))return
   x=clamp(x,width/2+5,this.w-width/2-5);y=clamp(y,this.roof,this.floor)
   if(this.active&&!force&&hot&&Math.abs(x-hot.x)<width*.5+59&&Math.abs(y-hot.y)<70)return
   if(!force&&!aspect&&items.some(o=>o.alpha>.4&&Math.abs(o.x-x)<width*.5+4&&Math.abs(o.y-y)<h*.5+3))return
   if(!force&&occupied.some(b=>Math.abs(b.y-y)<h&&Math.abs(b.x-x)<(b.width+width)*.5+6))return
   occupied.push({x,y,width});labels.push({id,x,y,text,color,aspect})
  }
  const hot=items.find(p=>p.hot)
  if(hot)add(hot.n.id,hot.x,hot.y-(this.active?84:34),hot.n.title,A[hot.n.aspects[0]].color,null,true)
  if(this.opts.labels){
   if(!this.active&&z<1.92&&!this.group){
    for(const {a,p,c,r} of centers){
     const delta=sm?Math.min(57,r*.85+8):Math.min(112,r*.76+16)
     if(p.x<0||p.x>this.w||p.y<0||p.y>this.h)continue
     const top=this.roof, base=this.floor
     let y=clamp(p.y+(c.up?-1:1)*delta,top,base)
     if(p.y>base+60||p.y<top-72)continue
     const pad=A[a].name.length*4.5+22
     const tx=clamp(p.x,pad,this.w-pad)
     for(const dy of [0,-15,15,-30,30,-45,45,-60,60]){
      const yy=y+dy
      if(yy<top||yy>base||occupied.some(o=>Math.abs(o.x-tx)<pad+o.width/2&&Math.abs(o.y-yy)<32))continue
      if(!items.some(o=>Math.abs(o.x-tx)<pad&&Math.abs(o.y-yy)<16)){y=yy;break}
     }
     add(a,p.x,y,A[a].name,A[a].color,a)
    }
   }else{
    const ordered=items.slice().sort((a,b)=>Number(b.hub)-Number(a.hub)||b.size-a.size)
    for(const p of ordered){
     if(p.hot||p.alpha<.5||p.n.kind==='month'&&z<3.7&&!p.lit&&!p.solo)continue
     if(labels.length>(sm?(this.active?3:6):14))break
     if(this.active&&(sm?p.y>this.h*.41:p.x>this.w-425))continue
     const before=labels.length,offset=Math.min(33,p.size*10+15)
     add(p.n.id,p.x,p.y+offset,p.n.title,A[p.n.aspects[0]].color)
     if(labels.length===before)add(p.n.id,p.x,p.y-offset,p.n.title,A[p.n.aspects[0]].color)
     if(p.hub&&labels.length===before){
      for(const dy of [-52,52,-76,76]){
       add(p.n.id,p.x,p.y+dy,p.n.title,A[p.n.aspects[0]].color)
       if(labels.length!==before)break
      }
     }
    }
   }
  }
  for(let i=0;i<labels.length;i++){
   let el=this.labels[i]
   const d=labels[i]
   if(!el){
    el=document.createElement('button')
    el.addEventListener('click',()=>el.dataset.group?this.cb.aspect(el.dataset.group):this.cb.select(el.dataset.id))
    this.dom.append(el);this.labels.push(el)
   }
   if(el.dataset.id!==d.id||el.textContent!==d.text){
    el.dataset.id=d.id;el.dataset.group=d.aspect||''
    el.className=d.aspect?'tag':'caption'
    el.style.setProperty('--tint',d.color)
    el.innerHTML=d.aspect?glyph(d.aspect):''
    el.append(document.createTextNode(d.text))
   }
   el.style.transform='translate3d('+d.x+'px,'+d.y+'px,0) translate(-50%,-50%)'
  }
  while(this.labels.length>labels.length)this.labels.pop().remove()
 }
}
