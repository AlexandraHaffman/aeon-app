// Additive, depth-projected dust behind the selectable stars. No journal nodes here.
const vertex=`
attribute vec3 pos;
attribute vec4 tint;
attribute float radius;
uniform vec4 rotation;
uniform vec3 aim;
uniform vec2 viewport,origin;
uniform float lens,scale,time,dpr;
varying vec4 light;
void main(){
 vec3 p=pos-aim;
 p.xz=mat2(rotation.x,-rotation.y,rotation.y,rotation.x)*p.xz;
 p.yz=mat2(rotation.z,rotation.w,-rotation.w,rotation.z)*p.yz;
 float k=lens/max(150.,lens-p.z);
 vec2 pt=origin+p.xy*k*scale;
 gl_Position=vec4((pt/viewport*2.-1.)*vec2(1.,-1.),0.,1.);
 gl_PointSize=clamp(radius*dpr*sqrt(scale*k),1.,96.);
 light=tint*(.87+.13*cos(time+pos.x*.25+pos.z));
}`
const fragment=`
precision mediump float;
varying vec4 light;
void main(){
 vec2 uv=gl_PointCoord*2.-1.;
 float a=max(0.,1.-dot(uv,uv));
 gl_FragColor=vec4(light.rgb*light.a*a*a*a,0.);
}`
export function dust(canvas,wake){
 const layer=document.createElement('canvas')
 layer.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;mix-blend-mode:screen'
 let gl
 try{gl=layer.getContext('webgl',{alpha:false,antialias:false,depth:false})}catch{}
 if(!gl)return null
 let program,buffer,uniform,groups=[],data
 function init(){
  program=gl.createProgram()
  for(const [kind,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
   const shader=gl.createShader(kind)
   gl.shaderSource(shader,src);gl.compileShader(shader)
   gl.attachShader(program,shader);gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))return false
  gl.useProgram(program)
  buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
  for(const [name,n,offset] of [['pos',3,0],['tint',4,12],['radius',1,28]]){
   const loc=gl.getAttribLocation(program,name)
   gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,n,gl.FLOAT,false,32,offset)
  }
  uniform=Object.fromEntries('viewport origin lens scale rotation aim time dpr'.split(' ').map(k=>[k,gl.getUniformLocation(program,k)]))
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE)
  if(data)gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW)
  return true
 }
 if(!init())return null
 canvas.before(layer)
 layer.onwebglcontextlost=e=>{e.preventDefault();layer.hidden=true}
 layer.onwebglcontextrestored=()=>{if(init())wake()}
 return {
  set(map,rand,A){
   const pts=[],rng=rand('deep-field')
   groups=[]
   for(let j=0;j<1750;j++)pts.push((rng()-.5)*1900,(rng()-.5)*1900,(rng()-.5)*980,.69,.79,1,.08+.56*rng(),1+2.6*rng())
   groups.push([0,1750])
   for(const [id,c] of map.centers){
    const start=pts.length/8,random=rand(id+'-dust')
    const rgb=A[id].color.slice(1).match(/../g).map(v=>parseInt(v,16)/255)
    const phase=random()*6.28
    for(let i=0;i<3400*c.growth;i++){
     const u=random(),r=(.09+u*1.35)*c.r*(.42+.69*c.growth)
     const a=phase+u*3.6+(i%3)*2.094+(random()+random()-1)*.92
     const x=Math.cos(a)*r,y=Math.sin(a)*r*.58
     pts.push(c.x+x*.91+y*.41,c.y+y*.91-x*.41,c.z+(random()+random()-1)*r*.48,
      ...rgb,i%18?.14+random()*.46:.014,i%18?1+random()*2.2:18+random()*38)
    }
    groups.push([start,pts.length/8-start,id])
   }
   data=new Float32Array(pts);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW)
  },
  draw(scene,t,scale,cy,sy,cx,sx){
   const {cam,l,w,h,opts,group,active}=scene
   layer.hidden=!opts.gas||!l.centers.size||gl.isContextLost()
   if(layer.hidden)return
   const ratio=Math.min(scene.ratio,1.6)
   if(layer.width!==Math.round(w*ratio)||layer.height!==Math.round(h*ratio)){
    layer.width=Math.round(w*ratio);layer.height=Math.round(h*ratio)
   }
   gl.viewport(0,0,layer.width,layer.height);gl.clear(gl.COLOR_BUFFER_BIT)
   gl.uniform4f(uniform.rotation,cy,sy,cx,sx)
   gl.uniform2f(uniform.viewport,w,h);gl.uniform2f(uniform.origin,l.origin.x+cam.dx,l.origin.y+cam.dy)
   gl.uniform3f(uniform.aim,cam.aim.x,cam.aim.y,cam.aim.z)
   gl.uniform1f(uniform.time,opts.motion?t*.0007*opts.speed:0)
   gl.uniform1f(uniform.lens,l.camera);gl.uniform1f(uniform.scale,scale);gl.uniform1f(uniform.dpr,ratio)
   for(const [start,count,id] of groups){
    const detail=active||id&&group&&id!==group?.13:scene.coarse?.56:1
    gl.drawArrays(gl.POINTS,start,Math.floor(count*detail))
   }
  }
 }
}
