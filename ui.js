const paths={
 search:'<circle cx="10.6" cy="10.6" r="7.4"/><path d="m16 16 5 5"/>',
 down:'<path d="m5 9 7 7 7-7"/>',
 settings:'<path d="M3 7h3m5 0h10M3 17h10m5 0h3"/><circle cx="8.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>',
 plus:'<path d="M4 12h16M12 4v16"/>',minus:'<path d="M4 12h16"/>',
 center:'<circle cx="12" cy="12" r="7.7"/><path d="M12 1v6m11 5h-6m-5 11v-6M1 12h6"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
 orbit:'<ellipse cx="12" cy="12" rx="10.8" ry="4.6" transform="rotate(-40 12 12)"/><circle cx="12" cy="12" r="8.2"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="6" cy="6.5" r="1.4" fill="currentColor"/>',
 nodes:'<circle cx="5" cy="12" r="2.5"/><circle cx="18" cy="5" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m7.5 11 8.1-4.8M7.5 13l8.1 4.8"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="3.5"/><path d="M7.5 3v4m9-4v4M3 10h18M8 14h.5m3.5 0h.5M8 17.5h.5m3.5 0h.5M16 14h.5"/>',
 help:'<circle cx="12" cy="12" r="9.3"/><path d="M9.1 9.1c.4-3.6 6-3.6 5.8.2-.1 2.3-2.9 2-2.9 4.3M12 17h.01"/>',
 expand:'<path d="M3 9V4q0-1 1-1h5m6 0h5q1 0 1 1v5m0 6v5q0 1-1 1h-5m-6 0H4q-1 0-1-1v-5"/>',
 shrink:'<path d="M9 3v6H3m12-6v6h6m0 6h-6v6M3 15h6v6"/>',
 back:'<path d="m15 5-7 7 7 7"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',
 check:'<path d="m4 13 5 5 11-12"/>',
 star:'<path d="M12 1C13 9 15 11 23 12 15 13 13 15 12 23 11 15 9 13 1 12 9 11 11 9 12 1Z"/>'
}
export function icon(k){return '<svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+paths[k]+'</svg>'}
export const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
export {glyph} from './emblems.js'
export const $=id=>document.getElementById(id)
export const opts=(pairs,cur)=>pairs.map(([id,label])=>'<option value="'+esc(id)+'" '+(id===cur?'selected':'')+'>'+esc(label)+'</option>').join('')
export const dateLabel=d=>new Date(d+'T12:00:00').toLocaleDateString('ru-RU',{day:'numeric',month:'short',year:'numeric'})
