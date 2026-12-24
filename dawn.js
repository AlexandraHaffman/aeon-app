import {derive,A} from './core.js'
import {getLayout,edge} from './space.js'

export const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
export function sunrise(date){
 const cover=document.getElementById('sunrise')
 if(!cover)return
 const coast=document.querySelector('.hero .coast')
 if(!coast||calm()){cover.remove();return}
 let short=false
 try{
  short=localStorage.getItem('aeon.dawn')===date
  localStorage.setItem('aeon.dawn',date)
 }catch{}
 if(!short){
  const dust=document.createElement('em')
  dust.style.boxShadow=Array.from({length:145},(_,i)=>
   (i*61.803%100)+'vw '+(i*31.416%100)+'vh '+(i%4===0?'2px':'0')+' rgba(212,224,255,'+(.15+i%7*.09)+')').join(',')
  cover.append(dust)
 }
 const duration=short?320:2480
 cover.className=short?'brief':'dawn'
 const finish=()=>cover.remove()
 cover.onclick=finish
 cover.onkeydown=e=>{if(e.key==='Escape')finish()}
 setTimeout(finish,duration)
}

export function changes(facts,date,start=date){
 const before=derive(facts.filter(e=>e.date<start))
 const graph=derive(facts.filter(e=>e.date<=date))
 const stars=new Map(),edges=new Set()
 let added=0
 for(const n of graph.nodes.values()){
  const old=before.nodes.get(n.id)
  if(!old)added++
  else if(old.history.length===n.history.length&&old.mass===n.mass&&old.results===n.results&&old.branches===n.branches)continue
  stars.set(n.id,stars.size)
 }
 for(const {a,b} of graph.links){
  if(before.nodes.get(a.id)?.near.has(b.id))continue
  edges.add(edge(a.id,b.id))
 }
 return {graph,stars,edges,added}
}

export function fragment({graph,stars,edges}){
 const {positions}=getLayout(graph,1080,620)
 const points=[...stars.keys()].map(id=>positions.get(id))
 const bounds=k=>points.reduce(([lo,hi],p)=>[Math.min(lo,p[k]),Math.max(hi,p[k])],[Infinity,-Infinity])
 const [l,r]=bounds('x'),[t,b]=bounds('y')
 const scale=Math.min(1.35,276/(r-l),80/(b-t))
 const xy=n=>{
  const p=positions.get(n.id)
  return [160+(p.x-(l+r)/2)*scale,55+(p.y-(t+b)/2)*scale]
 }
 let svg='<svg aria-hidden="true" viewBox="0 0 320 110"><defs>'+Object.values(A).map(a=>'<radialGradient id="aura-'+a.id+'"><stop stop-color="white"/><stop offset=".09" stop-color="'+a.color+'" stop-opacity=".85"/><stop offset=".35" stop-color="'+a.color+'" stop-opacity=".23"/><stop offset="1" stop-color="'+a.color+'" stop-opacity="0"/></radialGradient>').join('')+'</defs>'
 for(const {a,b} of graph.links){
  if(!stars.has(a.id)&&!stars.has(b.id))continue
  svg+='<path d="M'+xy(a)+'L'+xy(b)+'" stroke="'+(edges.has(edge(a.id,b.id))?'#c5caffaf':'#a8bfff45')+'" stroke-width=".7"/>'
 }
 for(const n of graph.nodes.values()){
  const [x,y]=xy(n)
  if(x<0||x>320||y<0||y>110)continue
  svg+=stars.has(n.id)?'<g transform="translate('+x+' '+y+')" color="'+A[n.aspects[0]].color+'"><circle r="32" fill="url(#aura-'+n.aspects[0]+')"/><path fill="white" d="M0 -9Q.6 0 7 0Q0 .6 0 9Q-.6 0 -7 0Q0 -.6 0 -9"/></g>':'<circle cx="'+x+'" cy="'+y+'" r="1" fill="#b0c9ff70"/>'
 }
 return svg+'</svg>'
}
