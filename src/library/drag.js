import {increment} from './parameters.js'
const limit=x=>Math.max(0,Math.min(1,x))
const horizontal=(x1,x2,description,minY=60,maxY=433)=>({description,at(x,y,t,start){if(start&&(x<x1-53||x>x2+53||y<minY||y>maxY))return;return (x-x1)/(x2-x1)}})
const math={
 0:{description:'上下拖动潜水员或点选时间轴',at:(x,y,t,start)=>x>466&&y>331&&y<464?(x-500)/336:start&&x>461?undefined:(y-80)/360},
 1:horizontal(210,700,'左右拖动改变折起角度',35,517),
 2:horizontal(170,666,'沿河岸拖动 P 点',137,378),
 3:horizontal(323,431,'拖动横边右端',174,448),
 4:horizontal(100,572,'拖动里程线'),
 5:horizontal(225,674,'左右拖动展开纸盒',42,519),
 6:{description:'沿圆周拖动小船',at(x,y,t,start){const d=Math.hypot(x-353,y-258);if(d<19||start&&d>265)return;const u=Math.atan2(258-y,x-353)/(2*Math.PI);return u<0?1+u:u}},
 7:horizontal(258,642,'横向拖动喷泉顶点',45,397),
 8:{description:'点右下方小格填补拼图',at(x,y,t,start){if(x<291||x>=421||y<287||y>=417)return;const i=Math.max(0,Math.min(2,Math.floor((x-298)/39)))+3*Math.max(0,Math.min(2,Math.floor((y-294)/39)))+1;return (start&&Math.round(9*t)===i?i-1:i)/9}},
 9:horizontal(221,539,'拖动右上角改变温室宽度'),
 10:horizontal(96,424,'左右拖动扇形改变圆心角',43,519),
 11:horizontal(120,780,'拖动乙的黄色点',285,425),
}
const targets={}
function map(group,numbers,target){for(const index of numbers)targets[`${group}-${index}`]=target}
for(const [k,v]of Object.entries(math))targets['math-'+k]=v
map('physics',[6,17,33,50,53,58,59,63,64,70,72,78,79,82,85,92,93,94,95,96,99,100,101,102,103],horizontal(140,755,'横向拖动图线读数点'))
map('physics',[62],horizontal(127,412,'沿电流标尺拖动旋钮',268,408))
map('physics',[97],{description:'上下移动磁体',at:(x,y,t,start)=>start&&(x<150||x>586||y<195)?undefined:(y-244)/124})
map('physics',[43],horizontal(205,695,'横向拖动调节电荷，点金属球中心放电',40,407))
map('physics',[1],horizontal(314,722,'拖动右端读长度',122,326))
map('physics',[83],horizontal(280,790,'拖动线圈右端',122,326))
map('chem',[11,24,62,65,76,92,97],horizontal(135,774,'在图上移动读数线'))
map('chem',[38,40,51,80],horizontal(310,584,'沿箭头移动电子',150,300))
map('chem',[49,66,70],horizontal(216,684,'沿外电路追踪电子',65,212))
map('bio',[4],horizontal(119,797,'在曲线上选取温度'))
map('bio',[2],horizontal(92,808,'拖动时间线'))
map('geo',[0],horizontal(120,780,'沿纬线移动定位点'))
map('geoPlus',[9],horizontal(120,780,'沿赤道移动观测站'))
map('geoPlus',[10],{description:'在土层上点选深度',at:(x,y,t,start)=>start&&x>620?undefined:(y-76)/360})
export function bindCanvas(canvas,course,getValue,setValue,surface){
 const item=surface||targets[course.id];if(!item)return ''
 canvas.classList.add('l12-movable');canvas.tabIndex=0;canvas.setAttribute('role','slider');canvas.setAttribute('aria-label',course.title+'，'+item.description+'，也可用方向键调整');canvas.setAttribute('aria-valuemin','0');canvas.setAttribute('aria-valuemax','100');canvas.setAttribute('aria-valuenow',String(Math.round(100*getValue())))
 let pointer=null
 const change=(e,start=false)=>{const {left,top,width,height}=canvas.getBoundingClientRect(),k=Math.min(width/900,height/520);if(k<=0)return false
  const x=(e.clientX-left-width/2)/k+450,y=(e.clientY-top-height/2)/k+260
  if(start&&(x<0||x>900||y<0||y>520))return false
  const value=item.at(x,y,getValue(),start);if(!Number.isFinite(value))return false
  setValue(limit(value));return true}
 canvas.onpointerdown=e=>{if(e.button!==0||pointer!=null)return;if(change(e,true)){e.preventDefault();pointer=e.pointerId;canvas.setPointerCapture(pointer)}}
 canvas.onpointermove=e=>{if(pointer!==e.pointerId)return;e.preventDefault();change(e)}
 canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>{if(pointer===e.pointerId)pointer=null}
 canvas.onkeydown=e=>{const delta=(item.increment||increment(course))*(e.shiftKey?5:1),key=e.key;if(!['Home','End','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(key))return;e.stopPropagation();e.preventDefault();setValue(limit(key==='Home'?0:key==='End'?1:getValue()+delta*(['ArrowRight','ArrowUp'].includes(key)?1:-1)))}
 return item.description
}
