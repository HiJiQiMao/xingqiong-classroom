import {waveView} from './swell.js'

// Coordinates use metres, +Y up and +Z toward the visitor pier.
// Each real experiment has one home. The two math investigations are filed
// by application (jet engineering and marine navigation).
export const centers=[
 {id:'power',name:'动力工程中心',short:'动力工程',en:'ENGINEERING',at:[-17,3.7,11],size:[10.4,6.8],angle:-.31,
  pin:[.255,.512],accent:0xf4af44,sites:[12,5],lead:'观察活塞连杆，再让一束水沿抛物线落回水池。',
  eye:[-10,9.4,28],look:[-16,5.8,11],cue:'曲轴转过两圈，活塞完成几次往复？'},
 {id:'ocean',name:'海洋研究中心',short:'海洋研究',en:'MARINE SCIENCE',at:[-30,1.34,2],size:[9.6,8.8],angle:-.09,
  pin:[.13,.464],accent:0x39d6ec,sites:[8,1,2,6],lead:'从码头下潜，追踪折射的光，测量水压与浮力。',
  eye:[-40.9,6.81,23.45],look:[-30.46,2.51,6.61],fov:45,cue:'从水下向上看，光线为什么会在水面转弯？'},
 {id:'earth',name:'地球科学中心',short:'地球科学',en:'EARTH SCIENCE',at:[-19,6.05,-10.8],size:[10.8,7.6],angle:.35,
  pin:[.26,.332],accent:0x81d2a9,sites:[13,9,10],lead:'追踪海上的一滴水，进入地下溶洞，再沿山坡登顶。',
  eye:[-34,14.2,2],look:[-19,9.4,-10.6],cue:'海水蒸发以后，水汽如何抵达山地？'},
 {id:'sky',name:'天文观测中心',short:'天文观测',en:'OBSERVATORY',at:[13,7.25,-16.4],size:[9.4,9.4],angle:0,
  pin:[.697,.27],accent:0x9eacff,sites:[7],lead:'在地月模型旁改变月球位置，对照港湾的潮位尺。',
  eye:[26,16.2,-2.9],look:[13,12.1,-16.4],cue:'朔、望与上弦、下弦，哪组的潮差更大？'},
 {id:'life',name:'生命科学中心',short:'生命科学',en:'LIFE SCIENCE',at:[23,5.38,-6.7],size:[10.8,7.6],angle:-.33,
  pin:[.771,.4],accent:0x9bd075,sites:[3],lead:'换到显微镜下，改变外液浓度，观察原生质层与细胞壁。',
  eye:[36,10.4,7.9],look:[23,7.3,-6.7],cue:'细胞失水后，哪一层会先离开细胞壁？'},
 {id:'chem',name:'化学研究中心',short:'化学研究',en:'CHEMISTRY',at:[17,3.7,11],size:[10.4,6.8],angle:.31,
  pin:[.764,.52],accent:0x63b3fc,sites:[14,4,11],lead:'放大电极表面的气泡，观察晶体棱角，再打开一瓶汽水。',
  eye:[9.4,9.3,27],look:[17,5.8,11],cue:'相同条件下，两极收集到的气体体积相差多少？'}
]
export const mainViews=[
 {id:'bay',name:'基地全景',eye:[5.2,16.4,89],look:[0,3.74,1],fov:36.7,pin:[.5,.406]},
 {id:'pier',name:'登陆栈桥',eye:[0,5.26,35],look:[0,6.1,0],fov:56,pin:[.5,.78]},
 {id:'hall',name:'中央大厅',eye:[0,5.67,6.76],look:[0,7.05,-.97],fov:59,pin:[.5,.47]},
 {id:'deck',name:'空中俯瞰',eye:[1,81,20],look:[0,1,3.5],fov:51,pin:[.5,.42]},
 {id:'vessel',name:'科考船',eye:[55.8,7.7,27.3],look:[37,4.85,1.8],fov:41,pin:[.938,.43]}
]
export const vehicle={id:'sub',name:'XQ-02 潜水器',eye:[-37.92,5.16,19.25],look:[-30.75,2.24,11.5],fov:39}
export const optics={id:'optic',name:'望远镜指向',eye:[24.56,16.83,-4.2],look:[13,14.5,-16.4],fov:46}
export function sightLine(altitude,azimuth){
 const pitch=clamp(altitude,10,60)*Math.PI/180,yaw=clamp(azimuth,-48,48)*Math.PI/180
 return {pitch,yaw,x:Math.cos(pitch)*Math.sin(yaw),y:Math.sin(pitch),z:Math.cos(pitch)*Math.cos(yaw)}
}
export const sampler={id:'sampler',name:'船尾采水架',eye:[43.96,5.23,-20.75],look:[36.15,3.24,-11.51],fov:43}
export function cableState(position){
 const cable=1.6+clamp(position)*5.4
 // Measured from the stern pulley to the top shackle. The lowest hoop
 // sits 1.95 m below the shackle, subject to the current vessel attitude.
 return {cable,shackle:6.031-cable,base:6.031-cable-1.95}
}
export const viewpoints=Object.fromEntries([...mainViews,...centers,vehicle,sampler,optics,waveView].map(v=>[v.id,v]))
export const stationFor=site=>centers.find(c=>c.sites.includes(site))
// Shots follow real lines of sight. The approach, airlock and globe are on a
// single straight path. Elevated cuts keep the camera out of opaque rooms.
export const voyage=[
 ['bay',6.8,'抵达峡湾','晨光照亮海岸，六个研究中心围绕中央穹顶展开。'],
 ['pier',5.3,'沿栈桥登陆','穿过栈桥，前方的玻璃门会在靠近时打开。'],
 ['hall',8.3,'进入中央大厅','地球在穹顶下转动。这里连接着岛上的六个研究中心。'],
 ['power',7.4,'动力工程','两圈曲轴，四个冲程。进入剖面观察一次做功。'],
 ['ocean',7.4,'海洋研究','黄色潜水器停在船坞外，下一站潜进珊瑚海。'],
 ['earth',7.4,'地球科学','从海洋到雪山，跟随水汽跨过海岸线。'],
 ['sky',7.4,'天文观测','穹顶上的望远镜指向天空，月球也在牵引潮水。'],
 ['life',7.4,'生命科学','透过显微镜，观察植物细胞与外界的水分交换。'],
 ['chem',7.4,'化学研究','把视线移到电极上，看看两边气泡出现的速度。'],
 ['vessel',6.3,'东侧码头','科考船停靠在此。回到全景，选择你想亲自操作的实验。']
]
export const clamp=(v,min=0,max=1)=>Math.max(min,Math.min(max,v))
export const ease=v=>{const t=clamp(v);return t*t*(3-2*t)}
// Axis of the sliding leaves, their outer dimensions and the front handle.
// Coordinates are shared with the Blender travel inspection.
export const portal={z:10.117,y:5.103,rest:1.015,stroke:2.02,stile:.978,rail:.072,panel:1.962,glass:3.102,cap:1.519}
export const airlock=z=>ease((5.25-Math.abs(z-9.7))/2.8)
export const shortTurn=a=>Math.atan2(Math.sin(a),Math.cos(a))
export const canTrack=(from,to)=>from===to||(['pier','hall','bay'].includes(from)&&['pier','hall','bay'].includes(to))||from!=='hall'&&to!=='hall'&&from!=='pier'&&to!=='pier'
export function islandHeight(x,z){
 const q=x*x/1100+z*z/493
 const wave=.26*Math.sin(x*.84+z*.45)+.28*Math.sin(z*1.13-x*.46)+.4*Math.cos(x*.4+z*.38)
 const back=clamp((-z-1)/15)
 const base=(3.19+back*3.89+wave*(.4+Math.min(q,.9)))*clamp((1.07+.033*wave-q)*2.23,-.42,1)
 // The central lobby and the landing remain clear of the rock bed.
 const pier=2.88+Math.max(0,Math.abs(x)-3.14,9.5-z)*1.26
 const boat=-.52+1.32*Math.max(0,Math.abs(x+31)-6.63,Math.abs(z-4)-7.8)
 const deck=3.12+clamp((Math.hypot(x,z)-9)/4)*6
 let limit=Math.min(deck,pier,boat)
 for(const {at:[cx,cy,cz],size:[w,l]} of centers){
  const margin=Math.max(Math.abs(x-cx)-w*.53,Math.abs(z-cz)-l*.53)
  limit=Math.min(limit,cy-.78+1.38*Math.max(0,margin))
 }
 return Math.min(base,limit)
}

// Gauge pressure in kPa at the lowest hoop. Use the local free surface,
// never the length of cable paid out above the water.
export const seaGauge=height=>Math.max(0,-height)*1.025*9.8
// Hysteresis prevents a small wave from flipping the shot back and forth.
export const underwaterCamera=(following,previous,clearance)=>!!following&&clearance<(previous?.027:-.314)
export const wetLens=()=>({yaw:.592,pitch:.221,zoom:1})

export const moonTarget={altitude:36,azimuth:16}
export {moonNames as phases} from './lunar.js'
export function scopeOffset(altitude,azimuth){
 const a=sightLine(altitude,azimuth),b=sightLine(moonTarget.altitude,moonTarget.azimuth)
 const cosine=clamp(a.x*b.x+a.y*b.y+a.z*b.z,-1,1)
 return Math.acos(cosine)*180/Math.PI
}
