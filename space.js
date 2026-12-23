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
function starTexture(col,kind){
 const c=surface(256),ct=c.getContext('2d')
 ct.translate(128,128)
 function glow(radius,colors){
  const g=ct.createRadialGradient(0,0,0,0,0,radius)
  colors.forEach(([p,v])=>g.addColorStop(p,v))
  ct.fillStyle=g;ct.fillRect(-radius,-radius,2*radius,2*radius)
 }
 glow(128,[[0,'#ffffff'],[.033,'#ffffff'],[.068,col+'ef'],[.16,col+'89'],[.33,col+'32'],[.65,col+'0d'],[1,col+'00']])
 ct.globalCompositeOperation='lighter'
 const beams={
  record:[[1.25,124,7],[1.25+pi/2,44,3]],
  achievement:Array.from({length:3},(_,i)=>[pi*(i/3+.16),108,5]),
  project:[[0,118,5],[pi/2,88,5]],
  topic:[],month:[]
 }
 for(const [rot,len,w] of beams[kind]){
  ct.save();ct.rotate(rot)
  const g=ct.createLinearGradient(-len,0,len,0)
  ;[[0,col+'00'],[.24,col+'bd'],[.5,'white'],[.76,col+'bd'],[1,col+'00']].forEach(x=>g.addColorStop(...x))
  ct.fillStyle=g;ct.beginPath();ct.moveTo(-len,0);ct.lineTo(0,-w);ct.lineTo(len,0);ct.lineTo(0,w);ct.fill()
  ct.restore()
 }
 if(kind==='topic'||kind==='project'){
  ct.strokeStyle=col+'dd';ct.lineWidth=4
  ct.beginPath()
  if(kind==='topic')ct.ellipse(0,0,66,23,-.52,0,tau)
  else ct.arc(0,0,43,0,tau)
  ct.stroke()
 }
 glow(30,[[0,'white'],[.205,'white'],[.5,col+'70'],[1,col+'00']])
 return c
}
const dot=(ctx,x,y,r)=>{ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill()}
const lerp3=(a,b,t)=>({x:mix(a.x,b.x,t),y:mix(a.y,b.y,t),z:mix(a.z,b.z,t)})
export function getLayout(graph,W,H){
 const portrait=W/H<.92,tall=portrait?1:0
 const w0=portrait?374:1050, h0=portrait?610:610
 const ww=W-(portrait?18:114),hh=H-(portrait?177:159)
 const scale=Math.max(.19,Math.min(ww/w0,hh/h0))
 const halfW=Math.min(ww*.49/scale,w0*(portrait?.58:.63))
 const halfH=portrait?(H-245)*.505/scale:Math.min(hh*.48/scale,h0*.577)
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
  this.resetCam();this.opts={motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,lines:false,labels:true,gas:true}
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
  this.ratio=Math.min(devicePixelRatio||1,2)
  cv.width=this.w*this.ratio;cv.height=this.h*this.ratio
  this.l=getLayout(this.graph,this.w,this.h)
  if(this.base!==this.graph){
   const original=getLayout(this.base,this.w,this.h)
   this.l.positions=original.positions
   for(const [id,c] of this.l.centers)this.l.centers.set(id,{...original.centers.get(id),items:c.items})
  }
  for(const [id,c] of this.l.centers)c.hub=c.items.find(v=>v.kind!=='month'&&v.aspects.length===1)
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
  this.group=a;this.active=null;this.hover=null
  const z=Math.min(this.w*.40,(this.h-165)*.43)/pos.r/this.l.scale
  this.target={zoom:clamp(z,1.9,5.8),yaw:0,pitch:0,dx:0,dy:0,aim:pos}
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
  this.target.pitch=clamp(this.target.pitch-y*.006,-1.49,1.49)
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
  if(!this.graph)return
  const c=this.cam,u=this.target
  const dt=clamp(t-(this.time||t-17),5,50)
  const inertial=!this.pointers.size&&this.opts.motion&&Math.abs(this.v.x)+Math.abs(this.v.y)>.17
  if(inertial){
   this.rotate(this.v.x*dt/22,this.v.y*dt/22);this.v.x*=Math.pow(.86,dt/16);this.v.y*=Math.pow(.86,dt/16)
  }
  const f=this.opts.motion?1-Math.exp(-dt/(this.pointers.size?34:112)):1
  let moving=inertial
  for(const k of ['yaw','pitch','zoom','dx','dy']){
   if(Math.abs(c[k]-u[k])>.0008){moving=true;c[k]=mix(c[k],u[k],f)}else c[k]=u[k]
  }
  if(Math.hypot(c.aim.x-u.aim.x,c.aim.y-u.aim.y,c.aim.z-u.aim.z)>.04){moving=true;c.aim=lerp3(c.aim,u.aim,f)}
  else c.aim=u.aim
  this.time=t
  this.draw(t)
  if(moving||(this.flash&&t-this.flash.start<1600&&this.opts.motion))this.wake()
 }
 draw(t){
  const ctx=this.ctx,cam=this.cam,l=this.l,opts=this.opts,near=this.graph.nodes.get(this.active)?.near,active=this.active
  const {w,h}=this,cy=Math.cos(cam.yaw),sy=Math.sin(cam.yaw),cx=Math.cos(cam.pitch),sx=Math.sin(cam.pitch)
  const s=l.scale*cam.zoom,hover=this.hover
  const project=pt=>{
   const x=pt.x-cam.aim.x,y=pt.y-cam.aim.y,z=pt.z-cam.aim.z
   const z1=z*cy-x*sy,Z=y*sx+z1*cx
   const k=l.camera/(l.camera-Z)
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
   p.size=n.scale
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
   ctx.save();ctx.globalAlpha=(active?.14:this.group&&a!==this.group?.09:l.portrait?.26:.41)*(a==='home'?.57:1)*clamp(c.items.length/14,.3,1)*Math.min(1,1.45/Math.sqrt(cam.zoom))
   ctx.translate(p.x,p.y);ctx.rotate(angles[a]+sy*.48)
   const size=Math.min(2000,r*5.75)
   ctx.drawImage(this.fog[a],-size/2,-size*.435,size,size*.87)
   ctx.restore()
  }
  const z=cam.zoom,big=l.portrait,detail=clamp((z-1)/1.8,0,1)
  for(const {a,b,t:type} of this.graph.links){
   const p=byId.get(a.id),q=byId.get(b.id)
   const selected=p.hot||q.hot
   if(!selected&&active&&!opts.lines)continue
   const dist=Math.hypot(p.x-q.x,p.y-q.y)
   if(dist>Math.max(w,h)*2.5||Math.max(p.x,q.x)<0||Math.min(p.x,q.x)>w||Math.max(p.y,q.y)<0||Math.min(p.y,q.y)>h)continue
   const col=A[a.aspects[0]].color,other=A[b.aspects.find(k=>a.aspects.includes(k))||b.aspects[0]].color
   let alpha=type==='time'?.235:type==='month'?.17:.09
   if(type==='topic'&&(p.n.aspects.length===2||q.n.aspects.length===2))alpha=.19
   if(!selected&&!opts.lines)alpha*=Math.min(1,86*l.scale*(big?.68:1)*z/Math.max(1,dist))
   ctx.globalAlpha=selected?.91:opts.lines?(type==='time'?.63:.43)*Math.max(.32,Math.min(p.alpha,q.alpha)):(alpha+.14*detail)*Math.min(p.alpha,q.alpha)
   let stroke=col
   if(col!==other){
    stroke=ctx.createLinearGradient(p.x,p.y,q.x,q.y);stroke.addColorStop(0,col);stroke.addColorStop(1,other)
   }
   ctx.strokeStyle=stroke;ctx.lineWidth=selected?1.32:opts.lines?1:.82
   ctx.beginPath();ctx.moveTo(p.x,p.y)
   const d=type==='time'?.08:.025
   ctx.quadraticCurveTo((p.x+q.x)/2-(q.y-p.y)*d,(p.y+q.y)/2+(q.x-p.x)*d,q.x,q.y);ctx.stroke()
  }
  const basic=clamp(Math.sqrt(l.scale)*(big?.68:.97),.49,1.55)*Math.pow(z,.39)
  const sorted=items.sort((p,q)=>p.z-q.z)
  for(const p of sorted){
   const {x,y,n,hot,alpha,k}=p
   if(alpha>.25||opts.lines)this.hit.push(p)
   const double=n.aspects.length===2
   const size=basic*p.size*k*(hot?1.26:1)
   const radius=(22+(p.hub?6:0)+n.glory*2)*size
   const effect=this.flash?.id===n.id&&opts.motion?(t-this.flash.start)/1450:2
   for(const [j,a] of n.aspects.entries()){
    const X=x+(double?(j-.5)*10*basic:0),Y=y+(double?(.5-j)*4*basic:0)
    const r=radius*(effect<1?1+(this.flash.nova?3.3:.73)*Math.sin(pi*Math.pow(effect,.37)):1)
    ctx.globalAlpha=alpha*(hot||effect<1?1:n.kind==='month'?.72+.26*detail:n.light)
    const texture=this.textures[a][n.kind]??=starTexture(A[a].color,n.kind)
    const extent=n.kind==='month'?r:Math.max(r,Math.min(22,r*1.5))
    ctx.drawImage(texture,X-extent,Y-extent,2*extent,2*extent)
    ctx.fillStyle=A[a].color;dot(ctx,X,Y,Math.max(.89,2.35*size))
    ctx.fillStyle='#ffffff';dot(ctx,X,Y,Math.max(.58,1.55*size))
    if(n.glory&&n.kind!=='month'){
     ctx.globalAlpha=alpha*(.22+.1*n.glory);ctx.strokeStyle=A[a].color;ctx.lineWidth=.85
     ctx.beginPath();ctx.ellipse(X,Y,Math.min(46,r*.32),Math.min(17,r*.115),-.49,0,tau);ctx.stroke()
    }
    if(p.hub||hot){
     ctx.globalAlpha=.22*alpha;ctx.strokeStyle=A[a].color;ctx.lineWidth=.85;ctx.beginPath();ctx.arc(X,Y,r*.205,0,tau);ctx.stroke()
    }
   }
   if(hot||effect<1){
    ctx.globalAlpha=effect<1?1-effect:.85;ctx.strokeStyle='#e0e7ff';ctx.lineWidth=1
    ctx.beginPath();ctx.arc(x,y,effect<1?effect*94:Math.max(15,10*size+7),0,tau);ctx.stroke()
   }
  }
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'
  this.drawLabels(centers,sorted)
 }
 drawLabels(centers,items){
  const z=this.cam.zoom,sm=this.l.portrait,labels=[],occupied=[]
  const add=(id,x,y,text,color,aspect,force=false)=>{
   const width=(aspect?32:12)+Math.min(text.length*(sm?8.2:9.4),224),h=sm?28:32
   if(!force&&(x<9||x>this.w-9||y<70||y>this.h-(sm?143:91)))return
   x=clamp(x,width/2+5,this.w-width/2-5);y=clamp(y,77,this.h-82)
   if(this.active&&!force&&hot&&Math.abs(x-hot.x)<width*.5+29&&Math.abs(y-hot.y)<40)return
   if(!force&&occupied.some(b=>Math.abs(b.y-y)<h&&Math.abs(b.x-x)<(b.width+width)*.5+6))return
   occupied.push({x,y,width});labels.push({id,x,y,text,color,aspect})
  }
  const hot=items.find(p=>p.hot)
  if(hot)add(hot.n.id,hot.x,hot.y-(hot.hub?46:32),hot.n.title,A[hot.n.aspects[0]].color,null,true)
  if(this.opts.labels){
   if(!this.active&&z<1.92&&!this.group){
    for(const {a,p,c,r} of centers){
     const delta=sm?Math.min(57,r*.85+8):Math.min(112,r*.76+16)
     if(p.x<0||p.x>this.w||p.y<0||p.y>this.h)continue
     const top=sm?86:98, base=this.h-(sm?155:132)
     let y=clamp(p.y+(c.up?-1:1)*delta,top,base)
     if(p.y>base+36||p.y<top-38)continue
     if(!sm&&z<1.2&&a!=='art'){
      for(let i=0;i<5&&items.some(o=>Math.abs(o.x-p.x)<78&&Math.abs(o.y-y)<14);i++)y=clamp(y+(c.up?-8:8),top,base)
     }
     add(a,p.x,y,A[a].name,A[a].color,a)
    }
   }else{
    const ordered=items.slice().sort((a,b)=>b.size-a.size)
    for(const p of ordered){
     if(p.hot||p.alpha<.5||p.n.kind==='month'&&z<3.7&&!p.lit&&!p.solo)continue
     if(labels.length>(sm?(this.active?3:6):14))break
     if(this.active&&(sm?p.y>this.h*.41:p.x>this.w-425))continue
     add(p.n.id,p.x,p.y+Math.min(33,p.size*10+13),p.n.title,A[p.n.aspects[0]].color)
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
