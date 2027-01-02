import {createElement,ArrowLeft,ArrowUpRight,Compass,Globe,FlaskConical,Orbit,Sun,Moon,Map,Maximize,Scan,RotateCcw,Play,Pause,ChevronRight,ChevronLeft,House,X,Ship,Footprints,MapPin,Navigation,Telescope,Leaf,Waves,Cog,Mountain,Gauge,ChevronDown,LayoutGrid,Move3d,Plus,Minus} from 'lucide'
import {centers,mainViews,viewpoints,voyage,cableState,moonTarget} from './plan.js'
import {lunarView,moonTrack} from './lunar.js'
import {desks} from './instruments.js'
import {levelMarkup} from './depth-meter.js'
import {centerFace,shortcuts,stopTabs} from './destinations.js'
import {inspections,nearText} from './closeup.js'
import {sites} from '../course.js'
import {subjectAt} from '../directory.js'

export const svg=(icon,n=19)=>createElement(icon,{width:n,height:n,'stroke-width':1.78,'aria-hidden':true}).outerHTML
const icons={bay:Compass,pier:Footprints,hall:Globe,vessel:Ship,deck:Map,power:Cog,earth:Mountain,chem:FlaskConical,ocean:Waves,sky:Telescope,life:Leaf}
const button=(action,icon,name,body=true,cls='')=>`<button class="${cls}" type="button" title="${name}" aria-label="${name}" data-coast="${action}">${svg(icon)}${body?'<span>'+name+'</span>':''}</button>`
export const iconText=(action,label)=>svg(action,19)+'<span>'+label+'</span>'
export const iconOnly=(el,icon,label)=>{
 const current=el.getAttribute('aria-label')
 if(current===label)return
 el.innerHTML=svg(icon)
 el.setAttribute('aria-label',label);el.title=label
}
export const functions={Sun,Moon,Play,Pause,ChevronDown}
export const centerButton=(c,i)=>`<button type="button" data-point="${c.id}" class="co-door" aria-label="${c.name}">
 ${centerFace(c)}</button>`
export function campusMarkup(){
 return `<div class="co-photo"><img alt="" decoding="async"></div>
 <section class="co-welcome" aria-label="星穹国际科考站入口">
  <div class="co-boarding-scene" aria-hidden="true"><img alt="" decoding="async"></div>
  <div class="co-brow">${button('exit',ArrowLeft,'返回课堂')}<span>${svg(Orbit,25)}<b>星穹课堂</b></span></div>
  <div class="co-welcome-body"><div class="co-code"><i></i> ORBIT 　/　 FIELD STATION</div>
   <h1>星穹国际科考站</h1>
   <div class="co-entry-actions">
    ${button('explore',Compass,'自由探索',true,'co-primary')}
    ${button('catalog',LayoutGrid,'学科实验')}
    ${button('cruise',Play,'沉浸巡航')}
   </div>
  </div>
  <small class="co-stamp">海岸基地　 /　 06 个中心　 14 个实验</small>
  <div class="co-loading" hidden role="status"><i></i><span>正在进入海岸基地</span></div>
 </section>
 <section class="co-live" hidden aria-label="探索海岸基地">
  <div class="co-touch" tabindex="0" role="group" aria-label="拖动环视，双指或滚轮缩放。方向键切换视点，空格暂停，按 Esc 返回。"></div>
  <div class="co-veil" hidden></div>
  <div class="co-pins" aria-label="六个研究中心">
   ${centers.map((c,i)=>`<button type="button" data-pin="${c.id}" data-point="${c.id}" title="${c.name}" aria-label="${c.name}"><b>0${i+1}</b><span>${c.short}</span><i></i></button>`).join('')}
  </div>
  <div class="co-head" role="toolbar">
   <div>${button('landing',ArrowLeft,'科考站入口')}<b class="co-place" aria-live="polite"></b></div>
   <div>
    ${button('catalog',LayoutGrid,'学科实验',true,'co-catalog')}
    ${button('light',Moon,'切换至蓝调时刻',false,'co-gl')}
    ${button('quality',Gauge,'三维画质',false,'co-gl')}
    ${button('full',Maximize,'切换全屏',false,'co-gl')}
    ${button('clean',Scan,'纯净画面',false,'co-gl')}
    ${button('exit',X,'返回课堂',false)}
   </div>
  </div>
  ${button('restore',Scan,'恢复界面',false,'co-restore')}
  <div class="co-aft" role="group" aria-label="海上观测" hidden>
   <button type="button" data-point="sampler">${svg(Ship,20)}船尾采水架${svg(ArrowUpRight,17)}</button>
   <button type="button" data-point="buoy">${svg(Waves,20)}测浪浮标${svg(ArrowUpRight,17)}</button>
  </div>
  <div class="co-exhibits" role="group" aria-label="中央大厅展台" hidden>
   ${button('west',ChevronLeft,'上一处展台',false)}
   <button type="button" class="co-planet" data-coast="solar">${svg(Sun,19)}<span>昼夜与季节</span>${svg(ArrowUpRight,17)}</button>
   ${button('east',ChevronRight,'下一处展台',false)}
  </div>
  <div class="co-path" hidden>
   ${button('walk',Footprints,'沿桥漫步')}
   <input type="range" min="0" max="1000" value="0" aria-label="栈桥位置">
   <output title="到大厅展位的距离">28.2 m</output>
   <button type="button" data-coast="hallway" aria-label="直接进入中央大厅" title="直接进入中央大厅">${svg(ArrowUpRight,19)}</button>
  </div>
  <button type="button" class="co-takeover" data-coast="takeover" hidden>${svg(Move3d,18)}自由操控</button>
  <div class="co-hint"></div>
  <div class="co-scale co-gl">
   ${button('zoom-in',Plus,'拉近镜头',false)}${button('zoom-out',Minus,'拉远镜头',false)}
   ${button('reset',RotateCcw,'复位视角',false)}${button('pause',Pause,'暂停环境',false)}
  </div>
  <div class="co-foot">
   <div role="navigation" class="co-views" aria-label="基地视角">
   ${mainViews.map(v=>`<button type="button" data-point="${v.id}" title="${v.name}">${svg(icons[v.id])}<span>${v.name}</span></button>`).join('')}
   </div>
   <div class="co-choose">
    ${button('centers',MapPin,'研究中心',true,'co-primary')}
    ${button('cruise',Play,'巡航',true,'co-gl')}
   </div>
  </div>
  <aside class="co-drawer" aria-label="选择研究中心" hidden>
   <div class="co-drawer-top">${stopTabs()}${button('hide',X,'收起研究中心',false)}</div>
   <div class="co-doors">${centers.map(centerButton).join('')}</div>
   <div class="co-shortcuts" aria-label="仪器直达" hidden>${shortcuts()}</div>
  </aside>
  <aside class="co-zone" hidden aria-label="中心实验"></aside>
  <button type="button" data-coast="more" class="co-more" aria-label="向下查看更多实验内容" hidden>更多${svg(ChevronDown,16)}</button>
  <section class="co-film" aria-label="沉浸巡航" hidden>
   <div class="co-film-copy" aria-live="polite"></div>
   <div class="co-strip">
    <div>${button('previous',ChevronLeft,'上一站',false)}${button('play',Pause,'暂停巡航',false)}${button('next',ChevronRight,'下一站',false)}</div>
    <div class="co-ticks">${voyage.map(([id,,title],i)=>`<button type="button" data-shot="${i}" aria-label="跳到${title}" title="${title}"><i></i></button>`).join('')}</div>
    ${button('take',Compass,'自由探索',true,'co-primary')}
   </div>
  </section>
  <div class="co-flat" hidden>本机未启用三维图形，可从导览图进入互动图解。</div>
 </section>`
}
export function opticsMarkup(scope){
 return `<div class="co-number"><span>04　/　OPTICS</span>${button('sky',X,'返回天文观测中心',false)}</div>
  <h2>${scope.viewer?'目镜寻月':'望远镜指向'}</h2>
  ${scope.viewer?`<div class="co-scope-note">教学模拟 · 月面放大显示 <br>目标高度 ${moonTarget.altitude}°，转台偏角 ${moonTarget.azimuth}°</div>`:'<p>转台改变朝向，光轴与水平线的夹角就是高度角。</p>'}
  ${[['altitude','高度角',10,60],['azimuth','转台偏角',-48,48]].map(([id,label,lo,hi])=>`<label class="co-hoist">
   <span>${label} <output>${Math.round(scope[id])}°</output></span><input type="range" data-optic="${id}" min="${lo}" max="${hi}" aria-label="${label}" value="${Math.round(scope[id])}">
  </label>`).join('')}
  ${scope.viewer?`${moonTrack(scope.degrees)}<div class="co-switches">
   <button type="button" data-coast="phase" title="切换模拟月相">月相 · ${lunarView(scope.degrees).name}</button>
   <button type="button" data-coast="lock">对准月球</button></div>
   <button type="button" data-coast="viewer" class="co-cover" aria-pressed="true">${svg(ChevronLeft,17)}返回望远镜</button>`:`
  <div class="co-switches"><button type="button" data-coast="guide" aria-pressed="${scope.guide}">${scope.guide?'隐藏光轴':'显示光轴'}</button>
   <button type="button" data-coast="angle">对准 45°</button></div>
  <div class="co-switches">
   <button type="button" class="co-cover" data-coast="shutter" aria-pressed="${scope.closed}"><span>${scope.closed?'开启穹顶':'收镜关顶'}</span></button>
   <button type="button" class="co-eyes" data-coast="viewer" aria-pressed="false">${svg(Telescope,17)}目镜寻月</button>
  </div>`}
  <button type="button" class="co-go" data-experiment="7">${svg(Globe)}${scope.viewer?'带着月相看潮差':'进入月相与潮差'}${svg(ArrowUpRight,16)}</button>
  <div class="co-next">${button('sky',ChevronLeft,'天文观测中心')}${button('overview',Compass,'全景')}</div>`
}
import {samplerTabs,samplerTools} from './sampling-panel.js'
export function samplerMarkup(gear){
 return `<div class="co-number"><span>01　/　ORBIT</span>${button('vessel',X,'返回科考船',false)}</div>
  <h2>船尾采水架</h2>${samplerTabs()}
  <p class="co-info">先看吊环离水面多高，再放缆。缆绳长 7 米时，采水器也在水下 7 米吗？</p>
  <button type="button" class="co-cover co-depth" data-coast="dive" aria-pressed="false">${svg(Waves,18)}<span>下放并水下跟拍</span></button>
  <label class="co-hoist"><span>放缆长度 <output>${cableState(gear.position).cable.toFixed(2)} m</output></span>
    <input aria-label="采水器放缆长度" type="range" data-cable min="0" max="100" step="1" value="${Math.round(gear.position*100)}"></label>
  <div class="co-switches"><button type="button" data-coast="lower">下放</button><button type="button" data-coast="lift">回收</button></div>
  <div class="co-gauge">底环相对水面 <strong></strong></div>
  <div class="co-pressure">海水压强估算 <output></output></div>
  ${levelMarkup()}${samplerTools()}
  <button type="button" class="co-go" data-experiment="2">${svg(FlaskConical)}转到淡水压强实验${svg(ArrowUpRight,16)}</button>
  <div class="co-next">${button('vessel',ChevronLeft,'科考船')}${button('overview',Compass,'全景')}</div>`
}
export function vehicleMarkup(state){
 return `<div class="co-number"><span>02　/　XQ–02</span>${button('ocean',X,'返回海洋研究中心',false)}</div>
  <h2>潜水器近看</h2>
  <p class="co-instruction">${nearText.wide}</p>
  <div class="co-optics" role="group" aria-label="选择潜水器近景">${inspections.map(({key,name})=>`<button type="button" data-detail="${key}" aria-pressed="${key==='wide'}">${name}</button>`).join('')}</div>
  <label class="co-hoist"><span>吊架升降 <output>${Math.round(state.lift*100)}%</output></span>
    <input aria-label="潜水器吊架升降" type="range" data-hoist min="0" max="100" step="1" value="${Math.round(state.lift*100)}"></label>
  <div class="co-switches">
   <button type="button" data-coast="grip" aria-pressed="${!!state.clamp}">${state.clamp?'松开夹爪':'收拢夹爪'}</button>
   <button type="button" data-coast="motor" aria-pressed="${!!state.motor}">${state.motor?'停止桨叶':'转动桨叶'}</button>
  </div>
  <button type="button" class="co-go" data-experiment="1">${svg(FlaskConical)}进入浮力实验${svg(ArrowUpRight,16)}</button>
  <div class="co-next">${button('ocean',ChevronLeft,'海洋研究中心')}${button('overview',Compass,'全景')}</div>`
}
export function zoneMarkup(c,flat){
 const n=centers.indexOf(c)+1
 return `<div class="co-number"><span>0${n}　/　${c.en}</span>${button('overview',X,'返回基地全景',false)}</div>
  <h2>${c.name}</h2><p>${c.lead}</p>
  ${desks[c.id]&&!flat?`<button class="co-go" data-workshop="${c.id}" type="button">${svg(Move3d)}${desks[c.id].verb}${svg(ArrowUpRight,16)}</button>`:''}
  ${c.id==='ocean'&&!flat?`<button class="co-go" data-point="sub" type="button">${svg(Move3d)}近看 XQ-02 潜水器${svg(ArrowUpRight,16)}</button>`:''}
  ${c.id==='sky'&&!flat?`<button class="co-go" data-point="optic" type="button">${svg(Telescope)}操控天文望远镜${svg(ArrowUpRight,16)}</button>`:''}
  <div class="co-sites">${c.sites.map(s=>`<button type="button" data-experiment="${s}">
    <img alt="" data-cover="bay-scene-${sites[s].id}.webp"><span><small>${subjectAt(s)} · ${sites[s].modes.length} 个视角</small><b>${sites[s].name}</b></span>${svg(ArrowUpRight,18)}
   </button>`).join('')}</div>
  <div class="co-next">${button('overview',Compass,'基地全景')}<button type="button" data-point="${centers[n%6].id}">下一中心${svg(ChevronRight,16)}</button></div>`
}
export function filmMarkup(index){
 const [id,,name,story]=voyage[index],site=viewpoints[id].sites?.[0]
 return `<span>${String(index+1).padStart(2,'0')}　/　${voyage.length}</span>
 <h2>${name}</h2><p>${story}</p>
 ${site?`<button type="button" data-experiment="${site}">${svg(FlaskConical,18)}进入实验${svg(ArrowUpRight,16)}</button>`:''}`
}
