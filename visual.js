import {icon,esc} from './ui.js'
const paths={
 horizon:'M2 16h20M5 20h14M6 16a6 6 0 1 1 12 0M12 3v2M3.5 7 5 8.5M20.5 7 19 8.5',
 grid:'M12 2q1 9 10 10-9 1-10 10Q11 13 2 12 11 11 12 2ZM3 3v4M1 5h4m15 11v6m-3-3h6',
 chart:'M4 19V9m5 10V4m6 15v-6m5 6V7',
 store:'M5 8h14l2 13H3L5 8ZM8 10V7a4 4 0 1 1 8 0v3',
 more:'M4 11a1 1 0 1 1 0 2 1 1 0 0 1 0-2Zm8 0a1 1 0 1 1 0 2 1 1 0 0 1 0-2Zm8 0a1 1 0 1 1 0 2 1 1 0 0 1 0-2Z',
 menu:'M3 5h18M3 12h18M3 19h18',
 next:'m9 5 7 7-7 7',
 go:'m10 5 7 7-7 7',
 xp:'M12 2 3 7v10l9 5 9-5V7L12 2Zm-4 8 4-2 4 2v4l-4 2-4-2v-4ZM3 7l5 3m8 0 5-3M12 16v6',
 q:'M12 2 3 7v10l9 5 9-5V7L12 2ZM8 12l4-5 4 5-4 5Z',
 orb:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM6.5 12A5.5 5.5 0 0 1 12 6.5M17 13a5 5 0 0 1-4 4.5',
 bolt:'M13 2 4 14h7l-1 8L20 9h-7l0-7Z',
 pen:'m5 15 12-12 4 4L9 19l-6 2ZM14 6l4 4',
 moon:'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Zm-4-11v6m-3-3h6',
 pulse:'M2 12h5l3-8 4 16 3-8h5',
 flag:'M5 22V4c5-5 9 5 15 0v10c-6 5-10-5-15 0',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l3 2',
 repeat:'M4 12V9a4 4 0 0 1 4-4h12m-4-3 4 3-4 3m4 4v3a4 4 0 0 1-4 4H4m4-3-4 3 4 3',
 book:'M5 3h15v18H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM8 3v18m4-13h5m-5 4h3',
 task:'M21 11v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h10M8 11l4 4 9-11',
 bag:'M3 7h18v13H3ZM8 7V4h8v3M3 12h18m-9-2v4',
 shield:'M12 2 4 5v6q0 7 8 11 8-4 8-11V5Zm-4 10 3 3 5-6',
 heart:'M12 21 3.5 12a5.7 5.7 0 0 1 8.5-7.5A5.7 5.7 0 0 1 20.5 12Z',
 target:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0Zm-5 0a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
 cup:'M7 4h10v6a5 5 0 0 1-10 0ZM7 6H3q0 7 5 7m9-7h4q0 7-5 7m-4 2v5m-5 1h10',
 list:'M8 5h13M8 12h13M8 19h13M3 5h.1M3 12h.1M3 19h.1'
}
export const I=(k)=>paths[k]?'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>':icon(k)
export const act=(key,html,cls='',v='',label='')=>'<button type="button" data-do="'+key+'" data-id="'+esc(v)+'" class="'+cls+'" '+(label?'aria-label="'+esc(label)+'" title="'+esc(label)+'"':'')+'>'+html+'</button>'
export const ico=(k,i,name,v='')=>act(k,I(i),'icon',v,name)
export const ring=(n,col='var(--accent)')=>'<svg class="ring" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="22" stroke="#b59afe22"/><circle cx="26" cy="26" r="22" stroke="'+col+'" pathLength="100" stroke-dasharray="'+Math.min(100,n)+' 100" stroke-linecap="round" transform="rotate(-90 26 26)"/></svg>'
export function sigil(level){
 const pts=(r,angle=0)=>Array.from({length:6},(_,k)=>[50+r*Math.sin(Math.PI*k/3+angle),50-r*Math.cos(Math.PI*k/3+angle)].join(',')).join(' ')
 return '<svg class="sigil" viewBox="0 0 100 100" fill="none" stroke="currentColor" aria-hidden="true"><polygon points="'+pts(47)+'" opacity=".48"/><polygon points="'+pts(40,.52)+'" opacity=".45"/><polygon points="'+pts(34)+'" fill="#8a5bff1c" stroke-width="1.6"/><text x="50" y="60" fill="white" stroke="none" text-anchor="middle" font-size="30">'+level+'</text></svg>'
}
// The energy dial is live vector geometry, including the physical resource arc.
export function cosmos(hp){
 let seed=4413
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const stars=Array.from({length:135},()=>'<circle cx="'+Math.round(r()*700)+'" cy="'+Math.round(r()*360)+'" r="'+(.3+r()**3*1.1).toFixed(1)+'" opacity="'+(.24+.76*r()).toFixed(2)+'"/>').join('')
 const ticks=Array.from({length:120},(_,i)=>'<path transform="rotate('+i*3+')" d="M0 -151v'+(i%5?4:9)+'" opacity="'+(i%5?.35:.75)+'"/>').join('')
 const flare=(x,y,s)=>'<g transform="translate('+x+' '+y+') scale('+s+')"><circle r="39" fill="url(#haze)"/><path fill="white" d="M-42 0Q-2-1-1-3L0-23 1-3Q2-1 42 0 2 1 1 3L0 23-1 3Q-2 1-42 0"/><circle r="3" fill="white"/></g>'
 return `<svg class="skyArt" viewBox="0 0 700 360" aria-hidden="true">
 <defs>
 <radialGradient id="haze"><stop stop-color="#fcf6ff"/><stop offset=".1" stop-color="#d6bfff"/><stop offset=".3" stop-color="#9d68ff" stop-opacity=".7"/><stop offset="1" stop-color="#6235ff" stop-opacity="0"/></radialGradient>
 <radialGradient id="atmos"><stop offset=".42" stop-color="#8b4aff" stop-opacity=".88"/><stop offset=".53" stop-color="#754cff" stop-opacity=".35"/><stop offset="1" stop-color="#734dff" stop-opacity="0"/></radialGradient>
 <radialGradient id="orbBody" cx=".7" cy=".82" r=".94"><stop stop-color="#05091c"/><stop offset=".45" stop-color="#090f2a"/><stop offset=".7" stop-color="#171d53"/><stop offset=".85" stop-color="#5743be"/><stop offset="1" stop-color="#af8fff"/></radialGradient>
 <radialGradient id="rim" cx=".53" cy=".56" r=".57"><stop offset=".72" stop-color="#040718" stop-opacity=".76"/><stop offset=".9" stop-color="#5a56fc" stop-opacity=".18"/><stop offset=".975" stop-color="#c0a6ff" stop-opacity=".82"/><stop offset="1" stop-color="white"/></radialGradient>
 <linearGradient id="trail"><stop stop-color="#9674ff" stop-opacity="0"/><stop offset=".4" stop-color="#c7baff"/><stop offset=".7" stop-color="#af86ff"/><stop offset="1" stop-color="#ccdcff" stop-opacity=".18"/></linearGradient>
 <clipPath id="orbClip"><circle r="114"/></clipPath></defs>
 <g fill="#d5d7ff">${stars}</g><g transform="translate(406 184)">
 <circle r="277" fill="url(#atmos)"/>
 <g fill="none" stroke="#a3adff" stroke-opacity=".32">
 <circle r="134"/><circle r="161"/><circle r="194" opacity=".55"/><circle r="237" opacity=".45"/>
 <ellipse rx="322" ry="65" transform="rotate(-17)"/><ellipse rx="277" ry="83" transform="rotate(19)" opacity=".42"/></g>
 <g stroke="#d4c0ff" stroke-width="1">${ticks}</g>
 <circle r="114" fill="url(#orbBody)"/><g clip-path="url(#orbClip)" opacity=".83"><image href="assets/veil.webp" preserveAspectRatio="xMidYMid slice" x="-149" y="-144" width="322" height="280" transform="rotate(-8)" style="mix-blend-mode:screen"/><image href="assets/gas.webp" x="-175" y="-245" width="331" height="333" opacity=".72" transform="rotate(-14)" style="mix-blend-mode:screen"/></g>
 <circle r="114" fill="url(#rim)" stroke="#cabaff" stroke-opacity=".58"/>
 <path d="M-299 90A322 65 -17 0 0 309 -94" stroke="url(#trail)" stroke-width="1.45" fill="none"/>
 ${hp==null?'':'<circle r="134" transform="rotate(-90)" fill="none" stroke="#e0d6ff" stroke-width="3.6" stroke-linecap="round" pathLength="100" stroke-dasharray="'+hp+' 100"/>'}
 ${flare(-78,-83,1.82)}${flare(130,32,.85)}${flare(-192,28,.48)}${flare(180,-115,.48)}
 <circle cx="-120" cy="109" r="3" fill="#decbff"/><circle cx="10" cy="-161" r="2.8" fill="#f3f4ff"/>
 </g></svg>`
}
