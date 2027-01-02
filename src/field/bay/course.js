import {engine,enginePose} from './engine.js'
import {watercycle,watercyclePose} from './watercycle.js'
import {electrolysis,electrolysisPose} from './electrolysis.js'
import {engineState} from '../../library/rigs/laws.js'
import {tubeMeasures} from '../../library/rigs/gas-lab.js'
import {fieldState,bound} from '../state.js'
import {reef,reefPose} from './reef.js'
import {cavern,cavernPose} from './cavern.js'
import {alpine,alpinePose} from './alpine.js'
import {soda,sodaPose} from './soda.js'
export const refracted=angle=>Math.asin(Math.sin(angle*Math.PI/180)/1.33)*180/Math.PI
export const sites=[
 {id:null,tag:'总览',name:'海湾科考站',english:'MARINE RESEARCH STATION',focus:[0,2.46,0],eye:[13.4,13.73,25.1],fov:43},
 {id:'physics-31',tag:'浮力',name:'潜艇怎样悬浮',english:'BALLAST LAB',focus:[-9.51,3.34,-.2],eye:[-6.12,5.75,8.82],fov:41,action:'压载水',t:.5,step:1,max:40,unit:'t',stops:[['上浮',.25],['悬浮',.5],['下沉',.75]],modes:['外观','压载舱','受力','拆解']},
 {id:'physics-27',tag:'水压',name:'潜入水下测压',english:'WATER PRESSURE',focus:[-2.77,3.4,-.17],eye:[-1.28,4.81,7.46],fov:39,action:'探头深度',t:.5,step:1,max:100,unit:'cm',stops:[['水面',0],['半米',.5],['一米',1]],modes:['测压台','刻度特写']},
 {id:'bio-0',tag:'显微',name:'洋葱细胞失水',english:'MICROSCOPY',focus:[2.84,3.25,0],eye:[5.87,4.93,6.44],fov:37,action:'外液相对浓度',t:.73,step:1,max:100,unit:'%',stops:[['较稀',.15],['平衡',.5],['较浓',.9]],modes:['显微镜','细胞内部']},
 {id:'chem-31',tag:'结晶',name:'晶体怎样长大',english:'CRYSTALLIZATION',focus:[9.5,3.14,-.26],eye:[12.35,5.41,7.46],fov:36,action:'降温进度',t:.75,step:1,max:100,unit:'%',stops:[['饱和',0],['晶核',.22],['晶簇',1]],modes:['结晶台','微距']},
 {id:'math-7',tag:'喷泉',name:'喷泉的落水点',english:'PARABOLIC JET',focus:[20.7,3.34,.12],eye:[24.76,6.85,12.74],fov:37,action:'水平平移 h',t:.5,min:-3,step:.1,max:3,unit:'',stops:[['左移',1/6],['居中',.5],['右移',5/6]],modes:['喷泉','正视标尺']},
 {id:'math-6',tag:'灯塔',name:'从海上测量夹角',english:'NAVIGATION',focus:[0,1.02,26.9],eye:[14.3,23.38,50.55],fov:46,action:'船位角度',t:.75,step:1,max:360,unit:'°',stops:[['长弧',.75],['短弧',.25],['浮标 A',1/12]],modes:['海湾','俯视测角','跟船']},
 {id:'geo-26',tag:'潮汐',name:'月相与潮差',english:'TIDAL OBSERVATORY',focus:[-20.99,3.24,0],eye:[-24.36,7.79,13.27],fov:38,action:'月球公转角',t:.125,step:1,max:360,unit:'°',stops:[['朔',0],['上弦',.25],['望',.5],['下弦',.75]],modes:['观测台','潮位尺']},
 {id:'physics-11',tag:'珊瑚海',name:'光在水面转弯',english:'CORAL REEF',action:'入射角',t:.6,step:1,max:75,unit:'°',stops:[['垂直',0],['斜入',.6],['大角度',1]],modes:['潜水','看光路','小丑鱼'],pose:reefPose,create:reef},
 {id:'geoPlus-6',tag:'溶洞',name:'从水滴到石柱',english:'LIMESTONE CAVE',action:'沉积进程',t:.57,step:1,max:100,unit:'%',stops:[['初始',0],['生长',.57],['相接',1]],modes:['洞厅','滴水','仰望'],pose:cavernPose,create:cavern},
 {id:'geo-22',tag:'雪山',name:'乘缆车穿过四季',english:'ALPINE TRANSECT',action:'海拔',t:.53,step:10,max:5000,unit:'m',stops:[['山脚',0],['半山',.5],['雪峰',1]],modes:['全景','随车','俯瞰'],pose:alpinePose,create:alpine},
 {id:'chem-8',tag:'汽水',name:'打开一瓶汽水',english:'CARBONATION',action:'开盖进程',t:.65,step:1,max:100,unit:'%',stops:[['密封',0],['松盖',.22],['起泡',.65],['敞开',1]],modes:['整瓶','瓶口','微距'],pose:sodaPose,create:soda},
 {id:'physics-42',tag:'发动机',name:'四冲程发动机',english:'FOUR-STROKE ENGINE',action:'曲轴转角',t:428/720,step:1,max:720,unit:'°',stops:[['吸气',.125],['压缩',.375],['做功',428/720],['排气',.875]],modes:['剖面','燃烧室','曲柄','拆解'],pose:enginePose,create:engine,seconds:9},
 {id:'geo-25',tag:'水循环',name:'一滴水的旅程',english:'WATER CYCLE',action:'水循环进程',t:.31,step:.1,max:100,unit:'%',stops:[['蒸发',.095],['输送',.31],['降水',.5],['汇流',.715],['入海',.91]],modes:['全景','跟随','俯瞰'],pose:watercyclePose,create:watercycle,seconds:17},
 {id:'chem-4',tag:'电解水',name:'电解水实验',english:'WATER ELECTROLYSIS',action:'收集的氢气',t:2/3,step:.1,max:6,unit:'格',stops:[['通电前',0],['初现气泡',.1],['半程',.5],['读数',1]],modes:['实验台','量气管','电极','分子'],pose:electrolysisPose,create:electrolysis,seconds:8}
]
export const viewAt=(i,t,phase,mode,art)=>{
 const site=sites[i],n=(site.max-(site.min||0))/site.step
 t=Math.round(bound(t)*n)/n
 let state
 if(i===8)state={incident:t*75,refracted:refracted(t*75)}
 else if(i===12)state=engineState(t)
 else if(i===14){
  const [hydrogen,oxygen]=tubeMeasures(t)
  state={hydrogen,oxygen}
 }else state=fieldState(site.id,t,phase,art)
 return {mode,t,phase,state}
}
// Continuous physical motion between adjacent ruler marks. Readouts and
// transfers still use the snapped course value, including both endpoints.
export function visualFrame(i,frame){
 if(frame.position==null)return frame
 const t=frame.position
 return i===8?{...frame,t,state:{incident:t*75,refracted:refracted(t*75)}}:{...frame,t}
}
export function framing(i,frame,open){
 const site=sites[i]
 if(site.pose)return site.pose(visualFrame(i,frame))
 let {eye,focus,fov}=site
 const m=frame?.mode
 if(i===0&&open){eye=[2.81,13.42,25.32];focus=[0,2.14,-.49];fov=41}
 if(i===1&&m===1){eye=[-9.36,3.91,8.028];focus=[-9.64,3.35,2.995];fov=30}
 if(i===1&&m===2){eye=[-10.04,3.91,7.32];focus=[-9.61,3.38,.12];fov=35}
 if(i===1&&m===3){eye=[-7.52,6.19,13.83];focus=[-9.79,4.02,2.88];fov=38}
 if(i===2&&m===1){eye=[-1.61,3.56,5.68];focus=[-2.18,3.26,.62];fov=37}
 if(i===3&&m===1){eye=[3.38,3.57,5.49];focus=[2.89,3.17,1.681];fov=36.5}
 if(i===4&&m===1){eye=[9.92,4.29,3.41];focus=[9.48,3.19,-.18];fov=36}
 if(i===5&&m===1){eye=[20.7,3.38,13.73];focus=[20.7,3.38,0];fov=31}
 if(i===6&&m===1){eye=[0,40,27.01];focus=[0,0,27];fov=41}
 if(i===6&&m===2){
  const a=(frame.angle??frame.state.deg)*Math.PI/180,x=11.7*Math.cos(a),z=27-11.7*Math.sin(a)
  eye=[x*1.55,5.63,27+(z-27)*1.55]
  focus=[x*.28,1.04,24.6+(z-27)*.24];fov=58
 }
 if(i===7&&m===1){eye=[-18.19,4.26,6.82];focus=[-18.75,3.1,0];fov=36}
 return {eye,focus,fov}
}
