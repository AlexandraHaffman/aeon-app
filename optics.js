export const controls=[['glow','Свечение',.25,1.65],['density','Плотность связей',0,1],['speed','Скорость движения',0,2]]
export function sliders(opts){
 return controls.map(([key,label,min,max])=>'<label class="optics">'+label+'<input type="range" min="'+min+'" max="'+max+'" step=".05" data-optic="'+key+'" value="'+opts[key]+'"></label>').join('')
}
export function tune(el,space,save=()=>{}){
 for(const input of el.querySelectorAll('[data-optic]'))input.oninput=()=>{
  space.opts[input.dataset.optic]=+input.value
  space.wake();save()
 }
}
