// A few distant lights, drawn outside the interactive object. The visible
// lunar orbit, relative motion and observation guides all live in WebGL.
export function exhibitionPlate(){
 return `<svg class="sq-orbit-plate" aria-hidden="true" viewBox="0 0 960 660" fill="none" xmlns="http://www.w3.org/2000/svg">
   <defs><linearGradient id="sq-intensity" x1="0" y1="0" x2="1" y2="1"><stop stop-color="white" stop-opacity="0"/><stop offset=".48" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity=".12"/></linearGradient>
   <path id="sq-star" d="M0-11Q1-1 10 0 1 1 0 11 -1 1-10 0-1-1 0-11" fill="#fff"/></defs>
   <g stroke="url(#sq-intensity)" stroke-width="1.5"><ellipse cx="486" cy="326" rx="387" ry="374"/><ellipse cx="486" cy="326" rx="465" ry="438" opacity=".52"/></g>
   <g fill="white"><circle cx="831" cy="156" r="4"/><circle cx="168" cy="280" r="2.5"/><circle cx="871" cy="475" r="3"/><circle cx="773" cy="485" r="1.8"/><circle cx="199" cy="79" r="3.5"/><circle cx="874" cy="217" r="1.8"/></g>
   <use href="#sq-star" transform="translate(739 93) scale(.83)"/><use href="#sq-star" transform="translate(115 230) scale(.62)"/><use href="#sq-star" transform="translate(846 401)"/>
 </svg>`
}

// Pick one real recent visit across all 325 courses, including classic scenes.
// No placeholder dates or invented progress for a fresh browser profile.
export function visits(byId,classic,progress,limit=4){
 const rows=[]
 for(const c of byId.values()){
  const saved=progress?.[c.id]
  let date=typeof saved?.date==='number'?saved.date:0,index=0
  if(c.legacy){
   let latest=0
   c.legacy.scenes.forEach((_,i)=>{
    const value=classic?.[c.id+'-'+i]?.date
    if(Number.isFinite(value)&&value>latest){latest=value;index=i}
   })
   date=Math.max(latest,Number.isFinite(date)?date:0)
  }
  if(!(Number.isFinite(date)&&date>0))continue
  const detail=c.legacy?c.legacy.scenes[index].name:c.group==='english'?`第 ${1+Math.round(Math.max(0,Math.min(1,Number(saved.value)||0))*2)} 幕`:c.book||c.topic
  rows.push({c,index,date,detail,correct:saved?.correct})
 }
 return rows.sort((a,b)=>b.date-a.date).slice(0,limit)
}
