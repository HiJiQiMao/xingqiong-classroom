import {changeScore} from './classroom.js'
const text=(s,n)=>typeof s==='string'?s.trim().slice(0,n):''
export function questionSpec(value){
  const prompt=text(value?.prompt,280),options=Array.isArray(value?.options)?value.options.map(v=>text(v,150)):[]
  const index=value?.correct
  if(!prompt||options.length<2||options.length>4||options.some(o=>!o)||new Set(options).size!==options.length||!Number.isInteger(index)||!options[index])throw Error('请填写问题、不同的选项和验证答案')
  const result={prompt,options,correct:index,explain:text(value.explain,540)}
  if(value.custom===true)result.custom=true
  if(value.demo&&typeof value.demo==='object'){
    const {from,to,stop}=value.demo
    if([from,to].every(t=>Number.isFinite(t)&&t>=0&&t<=1))result.demo={from,to}
    if(Number.isInteger(stop)&&stop>=0&&stop<=10)result.demo={stop}
  }
  return result
}
export function mixChoices(spec,random=Math.random){
  const source=questionSpec(spec),list=source.options.slice(),answer=list[source.correct]
  for(let i=list.length-1;i>0;i--){const j=Math.max(0,Math.min(i,Math.floor(random()*(i+1))));[list[i],list[j]]=[list[j],list[i]]}
  return {...source,options:list,correct:list.indexOf(answer)}
}
export function makeRound(id,spec,participants){
  if(!id||typeof id!=='string'||id.length>96||!Array.isArray(participants)||!participants.length||participants.length>4)throw Error('请检查参加人数')
  const roster=participants.map(({label,type,index})=>{
    if(!label||!['person','group','guest'].includes(type)||!Number.isInteger(index)||index<0)throw Error('参与者信息有误')
    return {label:text(label,40),index,type,answer:null}
  })
  if(new Set(roster.map(p=>p.type+'-'+p.index)).size!==roster.length)throw Error('同一位参与者不能重复加入')
  return {id,spec:questionSpec(spec),roster,phase:'predict'}
}
export function lock(round,who,answer){
  if(round.phase!=='predict'||!Number.isInteger(who)||!Number.isInteger(answer)||!round.spec.options[answer])return false
  const p=round.roster[who]
  if(!p||p.answer!==null)return false
  p.answer=answer;return true
}
export function startObservation(round){
  if(round.phase!=='predict'||!round.roster.every(p=>p.answer!==null))return false
  round.phase='observe';return true
}
export function settleRound(round,c){
  if(round.phase!=='observe'||c.rounds.includes(round.id)||round.roster.some(p=>p.answer==null))return false
  const rewards=[]
  for(const item of round.roster){
    const hit=item.answer===round.spec.correct
    if(hit&&item.type!=='guest'&&changeScore(c,item.type,item.index,1)>0)rewards.push({type:item.type,index:item.index})
  }
  c.rounds=[...c.rounds.slice(-99),round.id];round.phase='explain';round.rewards=rewards;return true
}

// Curated predictions and the experiment state used for observation. Other
// topics carry their own question, three choices and textbook explanation.
const demos={
 'physics-31':['潜艇完全浸没，排开 100 t 水。总质量从 80 t 增至 120 t，释放后会怎样？',['下沉','悬浮','上浮'],0,'完全浸没且排水量不变。质量增大后重力超过浮力，合力向下。',0,1],
 'physics-35':['其余条件不变，把右力臂调至 3 m，杠杆会怎样？',['左端下沉','保持平衡','右端下沉'],1,'两侧力矩都是 12 N·m，杠杆平衡。',.25,.5],
 'physics-70':['水平拉力刚超过 6 N，木块开始滑动。此时摩擦力约为多少？',['0 N','4 N','6.1 N'],1,'超过最大静摩擦力后，进入滑动摩擦阶段。此模型滑动摩擦力为 4 N。',.5,.61],
 'physics-72':['合力固定为 6 N，小车质量增到 4 kg，加速度是多少？',['6 m/s²','1.5 m/s²','24 m/s²'],1,'由 a = F/m 得到 6 ÷ 4 = 1.5 m/s²。',0,1],
 'physics-74':['同一高度同时释放，一球水平抛出、一球自由下落。忽略空气阻力，谁先落地？',['平抛球','自由落体球','同时落地'],2,'竖直方向的初速度均为零，加速度相同，落地时间相同。',0,1],
 'physics-88':['小角度摆动，摆长由 0.25 m 增到 1 m，周期怎么变？',['变成两倍','变成四倍','不变'],0,'周期正比于摆长的平方根，摆长变为四倍时，周期变为两倍。',0,.75],
 'bio-0':['植物细胞外液浓度明显增大时，原生质层会怎样？',['紧贴细胞壁膨胀','逐渐与细胞壁分离'],1,'水向外净移动，液泡缩小，原生质层与细胞壁发生分离。',.14,.92],
 'bio-1':['膜两侧浓度相等时，微粒还会通过膜吗？',['全部停止','仍会双向移动'],1,'微粒仍在运动，两侧通过膜的平均速率相等，净移动为零。',.1,.5],
 'math-1':['正方体展开图完全折起时，相邻两个面夹角是多少？',['45°','90°','180°'],1,'沿着折痕转过 90°，相邻两个面互相垂直。',0,1],
 'math-9':['面积为 12 m² 的长方形，宽改为 6 m，长是多少？',['2 m','3 m','6 m'],0,'长 = 面积 ÷ 宽 = 12 ÷ 6 = 2 m。',1/6,2/3],
 'chem-32':['把指示剂移到 pH 11 的样品旁，它属于哪类溶液？',['酸性','中性','碱性'],2,'在常温下，pH 大于 7 的水溶液呈碱性。',3/14,11/14],
 'geo-11':['在北纬 40°，太阳直射点从南回归线移向北回归线，白昼总体怎样变化？',['变长','变短','不变'],0,'北半球逐渐向太阳倾斜，该纬度圈处于昼半球的弧段变长。',0,1],
}
export function predictionFor(id,row){
 const special=demos[id]
 if(special){const [prompt,options,correct,explain,from,to]=special;return questionSpec({prompt,options,correct,explain,demo:{from,to}})}
 return questionSpec({prompt:row[4],options:row.slice(5,8),correct:0,explain:row[3]})
}
const stationDemos={
 planets:['同绕地球运动，把轨道由 200 km 升到 2000 km，卫星绕行一周的时间会怎样变化？',['更短','更长','不变'],1,'轨道半径变大，线速度变小，而一周的路程更长。',2],
 projectile:['从同一高度同时释放两球，一球水平抛出、一球自由下落。忽略空气阻力，落地先后如何？',['金球先到','蓝球先到','同时落地'],2,'两个球的竖直运动完全相同。水平方向的初速度只改变水平射程。',2],
 lever:['左边 3 N × 4 cm，右边 2 N × 6 cm。释放后会怎样？',['左沉','平衡','右沉'],1,'两侧力矩相同，均为 12 N·cm。',1],
 pendulum:['同一地点、摆长与小摆角相同。摆球从 100 g 换成 500 g，周期会怎样？',['不变','变长','变短'],0,'理想小角度单摆的周期取决于摆长和重力加速度。',2],
 bend:['光从 n = 1.50 的介质射向空气，入射角调到 42°，会看到什么？',['发生全反射','折射角为 42°','光沿原路返回'],0,'临界角约为 41.81°，42° 已超过临界角，光发生全反射。',2],
 ohm:['将 10 Ω 和 5 Ω 串联，接 6 V 电源，闭合开关后电流是多少？',['0.2 A','0.4 A','0.6 A'],1,'总电阻是 15 Ω，电流为 6 V ÷ 15 Ω = 0.4 A。',1],
}
export function stationQuestion(id){const [prompt,options,correct,explain,stop]=stationDemos[id];return questionSpec({prompt,options,correct,explain,demo:{stop}})}
