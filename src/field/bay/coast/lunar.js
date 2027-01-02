// Orbit convention shared with geo-26. Zero is conjunction, measured from
// the Sun-Earth line. Each degree maps to the same value on the tide dial.
export const moonNames=['新月','蛾眉月','上弦','盈凸','满月','亏凸','下弦','残月']
export function lunarView(value){
 const degrees=Number.isFinite(value)?Math.max(0,Math.min(360,Math.round(value))):135
 const radians=degrees*Math.PI/180
 // Use exact names only at the four cardinal phases. The intervals between
 // them describe the direction of change as well as the illuminated side.
 const j=degrees%90?2*Math.floor(degrees/90)+1:(degrees/45)%8
 const lit=(1-Math.cos(radians))*.5
 return {degrees,lit,name:moonNames[j],lightAngle:Math.PI-radians,t:degrees/360,
  next:degrees>=315?0:45*(Math.floor(degrees/45)+1)}
}
export function moonTrack(value){
 const m=lunarView(value)
 return `<label class="co-hoist co-lunar"><span>公转角 <output data-lunar-info>${label(m)}</output></span>
 <input type="range" data-lunar aria-label="模拟月球公转角" value="${m.degrees}" min="0" max="360" step="1"></label>`
}
const label=m=>m.degrees+'° · 亮面 '+Math.round(m.lit*100)+'%'
export function showLunar(panel,scope,degrees){
 const m=lunarView(degrees)
 scope.degrees=m.degrees
 const track=panel.querySelector('[data-lunar]')
 if(!track)return
 if(+track.value!==m.degrees)track.value=m.degrees
 track.setAttribute('aria-valuetext',m.name+'，'+label(m))
 panel.querySelector('[data-lunar-info]').textContent=label(m)
 panel.querySelector('[data-coast=phase]').textContent='月相 · '+m.name
}
