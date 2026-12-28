// The map, WebGL dust, hit testing and labels stay frozen between gestures.
// Only a bounded set of lights is composited on this transparent canvas.
const tau=2*Math.PI
function sprite(color){
 const c=document.createElement('canvas')
 c.width=c.height=128
 const ctx=c.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64)
 for(const [r,a] of [[0,'ff'],[.11,'bd'],[.32,'54'],[.65,'16'],[1,'00']])g.addColorStop(r,color+a)
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
 return c
}
export class Aurora{
 constructor(canvas){
  const c=document.createElement('canvas')
  c.setAttribute('aria-hidden','true')
  c.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
  canvas.after(c)
  this.layer=c;this.ctx=c.getContext('2d')
  this.sprites=new Map()
  this.slow=false
  this.last=0;this.clock=0
  this.cancel=()=>{clearTimeout(this.timer);cancelAnimationFrame(this.frame)}
  document.addEventListener('visibilitychange',()=>{if(document.hidden)this.cancel()})
  window.addEventListener('pagehide',this.cancel)
 }
 begin(scene){
  this.cancel()
  this.scene=scene
  this.links=[];this.stars=[];this.suns=[]
  const {w,h,opts}=scene,c=this.layer
  const ratio=Math.min(opts.economy?1:1.35,Math.sqrt(770000/(w*h)),devicePixelRatio||1)
  if(c.width!==Math.round(w*ratio)||c.height!==Math.round(h*ratio)){
   c.width=Math.round(w*ratio);c.height=Math.round(h*ratio)
  }
  this.ctx.setTransform(ratio,0,0,ratio,0,0)
  this.ctx.globalCompositeOperation='lighter'
 }
 shine(color,x,y,r,alpha){
  if(!this.sprites.has(color))this.sprites.set(color,sprite(color))
  this.ctx.globalAlpha=Math.min(1,alpha)
  this.ctx.drawImage(this.sprites.get(color),x-r,y-r,2*r,2*r)
 }
 start(t,moving){
  this.since=t
  this.stars.sort((a,b)=>b.rank-a.rank)
  this.links.sort((a,b)=>b.rank-a.rank)
  this.paint(t,moving)
 }
 paint(t,moving=false){
  const {opts,cam,w,h,active}=this.scene,ctx=this.ctx
  const idle=t-this.since
  const lean=opts.economy||this.slow||moving||idle>12000
  const animate=opts.motion&&opts.speed>0&&!document.hidden
  const before=performance.now()
  this.clock+=Math.min(.24,(t-this.last)/1000)*opts.speed
  this.last=t
  const time=animate?this.clock:0
  ctx.clearRect(0,0,w,h)
  if(!animate||(!this.stars.length&&!this.links.length&&!this.suns.length))return
  const zoom=Math.min(1,Math.max(0,(cam.zoom-1)/2))
  for(let i=0;i<Math.min(this.stars.length,lean?10:24);i++){
   const {x,y,r,color,seed,hub}=this.stars[i]
   const beat=.5+.5*Math.sin(time*(.82+seed*.4)+seed*31)
   const light=opts.glow*(.22+.42*beat)
   this.shine(color,x,y,r*(.66+.23*beat),light)
   if(!hub||!opts.gas||active)continue
   const radius=Math.min(148,r*(1.16+.68*zoom))
   const count=lean?14:38
   for(let j=0;j<count;j++){
    const u=(j*.618+time*.044+seed)%1
    const a=seed*11+j*2.4+u*1.83
    const d=radius*(.12+u)
    const X=x+d*Math.cos(a),Y=y+d*(Math.sin(a)*.56-Math.cos(a)*.33)
    const v=Math.sin(u*Math.PI)*light
    this.shine(color,X,Y,j%4?2.3+d*.013:radius*.34,v*(j%4?.94:.14))
   }
  }
  for(let i=0;i<Math.min(this.links.length,lean?6:15);i++){
   const {p,q,mx,my,seed,col,dist}=this.links[i]
   const u=(time/(3.8+dist*.006)+seed*17)%1,v=1-u
   const x=v*v*p.x+2*v*u*mx+u*u*q.x,y=v*v*p.y+2*v*u*my+u*u*q.y
   const a=Math.sin(Math.PI*u)*opts.glow
   const angle=Math.atan2(v*(my-p.y)+u*(q.y-my),v*(mx-p.x)+u*(q.x-mx))
   ctx.save();ctx.translate(x,y);ctx.rotate(angle)
   ctx.scale(1,.12)
   this.shine(col,-6,0,Math.min(26,dist*.19),.8*a)
   ctx.restore()
   this.shine(col,x,y,9,a*.73)
   this.shine('#ffffff',x,y,3.8,a)
  }
  ctx.globalAlpha=1
  for(const s of this.suns)s.draw(ctx,s.x,s.y,s.r,time*.16+cam.yaw)
  const elapsed=performance.now()-before
  if(elapsed>9)this.slow=true
  if(moving||idle>=(opts.economy?8000:60000)||document.querySelector('dialog[open]:not(.detail)'))return
  const delay=opts.economy?120:idle>12000?155:this.slow||active?88:51
  this.timer=setTimeout(()=>{this.frame=requestAnimationFrame(now=>this.paint(now))},delay)
 }
}
