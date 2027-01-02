// One destination per real bench. The thumbnails are rendered from the
// standalone page by scripts/coast-previews.cjs. No new WebGL surfaces.
export const instruments=[
 ['power','手摇发电机','转动线圈'],
 ['earth','降雨沙盘','改变风向'],
 ['chem','晶体观察槽','降温析晶'],
 ['polar','偏光转台','转动晶片'],
 ['sampler','分层采水','封存水样'],
 ['buoy','测浪浮标','波峰与波谷'],
 ['sub','潜水器','操控夹爪'],
 ['life','双目显微镜','观察气孔'],
 ['optic','天文望远镜','目镜寻月'],
 ['shadow','立竿测影','跟踪影尖']
]
const labels=Object.fromEntries(instruments.map(([k,name])=>[k,name]))
const front=id=>id==='ocean'?'sub':id==='sky'?'optic':id
const preview=k=>`<img alt="" width="60" height="60" decoding="async" data-cover="coast-stop-${k}.webp">`
export const centerFace=c=>`${preview(front(c.id))}<span><b>${c.short}</b><small>${labels[front(c.id)]}</small></span>`
export const shortcuts=()=>instruments.map(([key,title,activity])=>
 `<button type="button" data-stop="${key}" aria-label="${title}，${activity}">${preview(key)}
 <span><b>${title}</b><small>${activity}</small></span></button>`).join('')
export const stopTabs=()=>`<div role="group" aria-label="科考站导航" class="co-stop-tabs">
 <button type="button" data-shelf="centers" aria-pressed="true">研究中心</button>
 <button type="button" data-shelf="devices" aria-pressed="false">仪器直达</button></div>`

export function switchStops(drawer,kind,flat){
 const buttons=[...drawer.querySelectorAll('[data-shelf]')]
 const labs=drawer.querySelector('.co-doors')
 const activities=drawer.querySelector('.co-shortcuts')
 const second=kind==='devices'&&!flat
 buttons[0].setAttribute('aria-pressed',String(!second))
 buttons[1].setAttribute('aria-pressed',String(second))
 buttons[1].hidden=flat
 labs.hidden=second;activities.hidden=!second
 drawer.scrollTop=0
 return second?activities:labs
}
