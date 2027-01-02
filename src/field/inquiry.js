import {fmt} from '../library/rigs/kit.js'

// A check is always explicit, so playback passing a target cannot finish a task.
// Conditions use the values that drive the scene, not its rendered pixels.
const near=(x,y)=>Math.abs(x-y)<.00001
const step=(instruction,match,hint,observation)=>({instruction,match,hint,observation})
export const tasks={
 'geo-25':{
  name:'一滴水的往返',
  steps:[
   step('从海面出发，找到水进入大气的那一段。',s=>s.i===0,'水在海面受热。找向上的那段路径。','海水蒸发，进入大气'),
   step('跟着水汽走，找到水从云中回到山地的过程。',s=>s.i===2,'看山坡上方的雨幕，水正在落下。','降水落向陆地'),
   step('继续沿河道走，直到这滴水回到海中。',s=>s.i===4,'沿着河谷向海岸的方向找。','径流最终入海')],
  why:'蒸发和水汽输送把水带向陆地，降水和径流让水再次回到海洋。'
 },
 'geoPlus-6':{
  name:'两端怎样相接',
  steps:[
   step('让洞顶和洞底都出现沉积，先保留一段空隙。',(s,t)=>t>.17&&t<.92,'向下拖动或选择「生长」，在相接前停下。','上端向下长，下端向上长'),
   step('继续沉积，让石钟乳与石笋连成石柱。',s=>Math.abs(s.high-s.low)<.0001,'观察两端的尖部，调到它们刚好相接。','两端相接成石柱')],
  why:'含有溶解矿物质的水滴在洞顶和落点都能留下沉积物，反复积累便可能相接。'
 },
 'geo-22':{
  name:'垂直温度计',
  steps:[
   step('沿山坡找到海拔 1 000 米，读出气温。',s=>s.metres===1000,'选「针叶林」或用方向键精调到 1 000 米。',s=>s.metres+' m · '+fmt(s.temperature,1)+' ℃'),
   step('再上升 1 000 米，比较两次温度。',s=>s.metres===2000,'从 1 000 米继续上升到 2 000 米。',s=>s.metres+' m · '+fmt(s.temperature,1)+' ℃')],
  why:'在本课的简化模型中，每升高 100 米，气温约降低 0.6 ℃。升高 1 000 米就降低约 6 ℃。'
 },
 'geo-26':{
  name:'码头的两条水痕',
  steps:[
   step('选上弦月，观察高低水痕之间的距离。',(s,t)=>near(t,.25),'上弦月的右半边亮，在朔与望的中间。',s=>s.name+' · '+fmt(s.relative*100,1)+'%'),
   step('换成满月，再看同一段石墙。',(s,t)=>near(t,.5),'满月对应「望」，这时整个月面明亮。',s=>s.name+' · '+fmt(s.relative*100,1)+'%')],
  why:'望时日、地、月近乎共线，引潮作用叠加，潮差比上弦时大。百分比只表示本模型中的相对潮差。'
 },
 'bio-0':{
  name:'洋葱细胞失水',
  steps:[
   step('先让水分进出接近平衡。',s=>s.d===0,'当内外溶液浓度相近时，仍有水分子双向运动。','进出接近平衡'),
   step('提高外液浓度，找出细胞壁与原生质层之间的空隙。',s=>s.d>0&&s.u>.35,'试试「较浓」或「更浓」，看中央紫色部分的边缘。','失水后出现间隙')],
  why:'水分净流出，液泡缩小。原生质层随之收缩，细胞壁较坚硬，外液进入两者之间。'
 },
 'physics-15':{
  name:'看清钟面',
  steps:[
   step('先取消矫正，观察焦点在视网膜的哪一侧。',s=>s.error>.999,'把矫正程度调回起点，观察焦点和白线。','焦点在视网膜前'),
   step('调整凹透镜，让焦点落在视网膜上。',s=>s.error<.0001,'继续增加矫正程度，直到焦点到达白线。','焦点落在视网膜上')],
  why:'凹透镜先使入射光发散，再经眼球折射，远处物体的像就能落到视网膜上。'
 },
 'physics-31':{
  name:'悬浮再下潜',
  steps:[
   step('调节压载水，让潜艇释放 1 秒后仍悬浮。',s=>s.net===0&&s.time>=.999,'艇体 80 t，排水质量 100 t。试着把压载水调到 20 t 再播放。','压载 20 t · 合力为零'),
   step('再加压载水，释放 1 秒，观察下沉。',s=>s.net<0&&s.dy<0&&s.time>=.999,'总质量大于 100 t 后，按播放观察 1 秒。',s=>'压载 '+fmt(s.mass-80)+' t · 下沉 '+fmt(-s.dy,3)+' m')],
  why:'潜艇完全浸没时排水体积不变。压载水增加后重力变大，超过浮力就会加速下沉。'
 },
 'physics-27':{
  name:'水深加倍',
  steps:[
   step('把探头的感压端送到水面下 0.5 米。',s=>near(s.pressure,5),'拖动探头对齐 0.5 米刻度，也可以点「半米」。','0.5 m · 5 kPa'),
   step('把水深增加一倍，再读一次压强。',s=>near(s.pressure,10),'0.5 米的两倍是 1 米。沿刻度向下拖。','1 m · 10 kPa')],
  why:'同一种液体中，水产生的压强与深度成正比。深度增加到两倍，水压也增加到两倍。'
 },
 'chem-31':{
  name:'从溶液到晶簇',
  steps:[
   step('回到降温前，观察尚未析晶的饱和溶液。',(s,t)=>t===0,'选择「饱和」，观察器皿底部。','降温前 · 饱和溶液'),
   step('开始降温，在第一批晶体出现后暂停。',(s,t)=>t>=.07&&t<=.32,'选择「晶核」，观察器皿底部最先出现的亮线。','降温初期 · 出现晶核'),
   step('继续降温，观察长大的晶簇。',(s,t)=>t>.90,'继续向右拖，直到晶体轮廓清楚。','继续降温 · 晶体长大')],
  why:'硝酸钾的溶解度随温度降低而减小，部分溶质从溶液中析出并形成晶体。'
 },
 'chem-8':{
  name:'气泡从哪里来',
  steps:[
   step('先密封汽水瓶，观察液体。',(s,t)=>t===0,'点「密封」恢复初始条件。','密封 · 瓶内分压较高'),
   step('打开瓶盖，观察液体内向上运动的气泡。',(s,t)=>t>=.6,'向上拖动瓶盖，或点「打开」。','开盖 · 二氧化碳逸出')],
  why:'开盖后液面上方二氧化碳分压下降，原本溶在汽水中的部分二氧化碳逸出。'
 },
 'math-6':{
  name:'同一对灯塔',
  steps:[
   step('把船开到长弧上，量两条视线的夹角。',s=>s.sight===60,'切到俯视测角，让船停在下方的圆弧上。','长弧上 · 60°'),
   step('保持灯塔不动，把船开到短弧上。',s=>s.sight===120,'拖到两个灯塔之间的上方圆弧。船不能与灯塔重合。','短弧上 · 120°')],
  why:'圆周角是所对弧度数的一半。船换到另一段弧，所对弧从 120° 变成 240°，视角变为 120°。'
 },
 'math-7':{
  name:'命中落水圈',
  steps:[
   step('让喷泉顶点对准中线，读出右侧落点。',s=>near(s.h,0),'拖动喷泉到中央，或切换坐标系找到 h = 0。','h = 0 · 右端 x = 2'),
   step('平移水柱，让右侧水花落到 x = 4 的圆环中。',s=>near(s.right,4),'右侧落点比顶点横坐标大 2。向右平移 2 个单位。','h = 2 · 右端 x = 4')],
  why:'顶点与两个落点都向右移动 2 个单位，最高点仍高 4 个单位，落点间距也保持为 4。'
 }
}
export function verifyStep(id,index,frame){
 const task=tasks[id],goal=task?.steps[index]
 if(!goal)return null
 const {state,t,phase}=frame
 if(!goal.match(state,t)){
  const release=id==='physics-31'&&(index===0?state.net===0:state.net<0)&&state.time<.999
  return {ok:false,hint:release?'条件已满足。播放到 1 秒后，再验证读数。':goal.hint,release}
 }
 const observation=typeof goal.observation==='function'?goal.observation(state):goal.observation
 return {ok:true,observation,sample:{value:t,reading:state.reading,caption:task.name+' · '+observation,
  ...(id==='physics-31'?{time:phase}:{})}}
}

// One transfer problem per scene. Each reveal restores a real apparatus
// setting and view, so its conclusion can be checked against the live reading.
export const variations={
 'geo-25':{
  prompt:'雨水落到山坡后，正在沿支流汇入干流。这是哪一段？',
  choices:['水汽输送','陆面汇流'],answer:1,value:.7,mode:1,
  reason:'水正沿地表向低处流。水汽输送发生在空中。'
 },
 'geoPlus-6':{
  prompt:'只看洞底的滴水落点，沉积物会往哪边生长？',
  choices:['向上','向下'],answer:0,value:.46,mode:0,
  reason:'洞底一层层留下沉积，石笋向上长。洞顶的石钟乳才向下长。'
 },
 'geo-22':{
  prompt:'海拔 2 000 米处是 12 ℃。按本课规律再升 500 米，气温约多少？',
  choices:['6 ℃','9 ℃'],answer:1,value:.5,mode:1,
  reason:'500 米分成 5 个百米，气温降低 5 × 0.6 = 3 ℃，还剩 9 ℃。'
 },
 'geo-26':{
  prompt:'换到看不见亮月面的朔日，潮差更接近哪一天？',
  choices:['望','上弦'],answer:0,value:0,mode:1,
  reason:'朔和望时日、地、月近乎共线。看曲线，两处都是高点。'
 },
 'bio-0':{
  prompt:'把刚失水的活细胞放入较稀的外液，水的净流向会怎样？',
  choices:['仍向外','改向内'],answer:1,value:.18,mode:0,
  reason:'外液比细胞液稀，水净流入。液泡增大，原生质层重新贴近细胞壁。'
 },
 'physics-15':{
  prompt:'只矫正一部分近视，远处物体的像落在视网膜的哪一侧？',
  choices:['前方','后方'],answer:0,value:.6,mode:1,
  reason:'凹透镜使焦点后移。矫正不足时，焦点还在视网膜前。'
 },
 'physics-31':{
  prompt:'悬浮时排出 5 t 压载水，完全浸没的潜艇从静止释放，会怎样？',
  choices:['继续悬浮','上浮'],answer:1,value:.375,mode:2,time:1,
  reason:'总质量降到 95 t，重力 950 kN。浮力仍为 1 000 kN，合力向上。'
 },
 'physics-27':{
  prompt:'探头从水下 1 米上提 25 厘米，水产生的压强是多少？',
  choices:['2.5 kPa','7.5 kPa'],answer:1,value:.75,mode:1,
  reason:'剩余水深是 0.75 米。压强减少 2.5 kPa，读数为 7.5 kPa。'
 },
 'chem-31':{
  prompt:'同一份热饱和硝酸钾溶液开始降温，最早析出的晶体什么样？',
  choices:['细小晶核','完整晶簇'],answer:0,value:.22,mode:0,
  reason:'先出现小晶核。继续降温，更多溶质析出，晶体逐渐长大。'
 },
 'chem-8':{
  prompt:'把镜头拉近，只松开瓶盖，汽水里的二氧化碳会怎样？',
  choices:['开始逸出','溶入更多'],answer:0,value:.28,mode:1,
  reason:'瓶口已漏气，液面上方二氧化碳分压降低，部分溶解气体逸出。'
 },
 'math-6':{
  prompt:'船再沿长弧航行，停在船位 210°。两塔的视角是多少？',
  choices:['120°','60°'],answer:1,value:210/360,mode:1,
  reason:'船仍在长弧上，圆周角所对的短弧仍是 120°，视角仍为 60°。'
 },
 'math-7':{
  prompt:'把顶点移到 x = −1，喷泉右侧的落点在哪里？',
  choices:['x = 1','x = 3'],answer:0,value:1/3,mode:1,
  reason:'右侧落点在顶点右边 2 个单位。−1 + 2 = 1，跨度仍为 4。'
 }
}
