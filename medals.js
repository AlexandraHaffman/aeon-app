import {A} from "./core.js"
// Facets share a light source. Artwork is derived from the award, never stored.
const cuts={
 project:['#ffbd50',6,0,'M29 51l14 14 29-31M32 40l12 11 15-16'],
 record:['#ff4767',4,0,'M32 62l18-32 18 32-18-11zM44 66l6-5 6 5'],
 run:['#39dfff',8,22.5,'M60 32H41l-3 17q26-8 21 9-4 12-24 6M28 39h5m-8 8h6'],
 level:['#af92ff',5,0,'M32 48l18-15 18 15M32 62l18-15 18 15M45 66l5-4 5 4'],
 personal:['#50efcb',8,0,'M50 27l6 17 16 6-16 6-6 17-6-17-16-6 16-6z'],
 epoch:['#fce4a0',12,0,'M50 29v42M35 37l30 26M35 63l30-26M31 50h38']
}
export function medal(a,id){
 const [base,n,offset,mark]=cuts[a.design]||cuts.personal
 const color=A[a.aspect]?.color||base
 const point=(i,r)=>{
  const t=(360*i/n+offset)*Math.PI/180
  return [(50+Math.sin(t)*r).toFixed(2),(50-Math.cos(t)*r).toFixed(2)].join(',')
 }
 const loop=r=>Array.from({length:n},(_,i)=>point(i,r)).join(' ')
 let facets=''
 for(let i=0;i<n;i++){
  const p=point(i,45),q=point(i+1,45),u=point(i,34),v=point(i+1,34)
  facets+='<path d="M'+p+' L'+q+' '+u+'Z" fill="white" opacity="'+(.32+.3*Math.cos(2*Math.PI*i/n+.8))+'"/><path d="M'+u+' L'+v+' '+q+'Z" fill="#060c29" opacity="'+(i%2?.48:.23)+'"/>'
 }
 return `<svg class="medal" viewBox="0 0 100 100" aria-hidden="true" style="--stone:${color}">
 <defs><linearGradient id="${id}" x2=".45" y2="1"><stop stop-color="#fff"/><stop offset=".25" stop-color="${color}"/><stop offset=".63" stop-color="#27244f"/><stop offset="1" stop-color="${color}"/></linearGradient></defs>
 <polygon points="${loop(45)}" fill="url(#${id})" stroke="${color}"/>${facets}
 <polygon points="${loop(34)}" fill="#090e28" stroke="#fff" stroke-opacity=".8"/>
 <polygon points="${loop(30)}" fill="url(#${id})" fill-opacity=".29" stroke="${color}" stroke-width=".6"/>
 <path d="${mark}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
 <path d="M50 5L53 11L50 16L47 11Z" fill="white"/></svg>`
}
