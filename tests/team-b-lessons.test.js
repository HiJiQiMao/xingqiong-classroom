import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { register } from '../src/library/registry.js'

const groups = {math:12, geoPlus:15, english:20, chem:100}
const all = new Map()
for (const [name,count] of Object.entries(groups)) {
  const file = `public/subjects/${name}.js`
  runInNewContext(readFileSync(file,'utf8'),{window:{OrbitSubject(key,rows,draw){
    assert.equal(key,name); assert.equal(rows.length,count); assert(!all.has(key))
    register(key,rows,draw); all.set(key,{rows,draw})
  }}},{filename:file,timeout:3000})
  assert(all.has(name))
}

test('课程索引中 147 个互动拓展位置各有一课、独立标题、独立问题和解析',()=>{
  const map = readFileSync('docs/topic-map-12.md','utf8')
  for (const [name,count] of Object.entries(groups)) {
    const section = map.split(`## ${name} · `)[1].split('\n## ')[0]
    const ids = Array.from(section.matchAll(/^\| (\d+) \|/gm),m=>+m[1])
    assert.deepEqual(ids,Array.from({length:count},(_,j)=>j))
  }
  const rows = [...all.values()].flatMap(v=>v.rows)
  assert.equal(rows.length,147)
  for(const k of [0,1,3,4]) assert.equal(new Set(rows.map(row=>row[k])).size,147,`重复字段 ${k}`)
  for(const row of rows){
    assert.equal(new Set(row.slice(5,8)).size,3)
    assert.notEqual(row[9],row[10]); assert(row[3].length>25)
    assert(!row.slice(0,11).some(s=>/TODO|待补|占位符/.test(s)))
  }
})

// Strict Canvas double for offline Node CI. The optional Chrome test measures actual glyphs.
function probe(){
  let depth=0
  const marks=[]
  const numberCheck=(...values)=>{
    if(values.some(n=>typeof n==='number'&&!Number.isFinite(n)))throw Error(`非有限数值 ${values}`)
  }
  const gradient=(...args)=>{numberCheck(...args);return {addColorStop:numberCheck}}
  const ctx={createLinearGradient:gradient,createRadialGradient:gradient,
    beginPath(){},closePath(){},stroke(){},fill(){},clip(){},setLineDash(){},
    save(){depth++},restore(){assert(depth>0);depth--},
    measureText(s){return {width:String(s).length*19}},
    fillText(s,x,y){assert(String(s).trim());assert(!/NaN|undefined|Infinity/.test(s));assert(x>=0&&x<=900&&y>=0&&y<=520,`${s}: ${x},${y}`); marks.push(String(s))}
  }
  for(const method of ['moveTo','lineTo','arc','ellipse','fillRect','roundRect','strokeRect','bezierCurveTo','quadraticCurveTo'])ctx[method]=(...args)=>{
    numberCheck(...args)
    const required={arc:5,ellipse:7,moveTo:2,lineTo:2,bezierCurveTo:6,quadraticCurveTo:4}[method]??4
    for(let j=0;j<required;j++)assert(Number.isFinite(args[j]),`${method} 参数 ${j+1} 无效 ${args[j]}`)
    if(method==='arc'||method==='ellipse')assert(args[2]>=0&&(method!=='ellipse'||args[3]>=0))
  }
  return {ctx,marks,depth:()=>depth}
}
function paint(name,index,t,phase=0,view={}){
  const {ctx,marks,depth}=probe()
  try{
    const state=all.get(name).draw(ctx,index,t,phase,view)
    assert.equal(typeof state,'string'); assert(state.trim()); assert(!/undefined|NaN|Infinity/.test(state)); assert.equal(depth(),0)
    return {state,marks}
  }catch(e){throw Error(`${name}[${index}] @ ${t}, ${phase}s: ${e.message}`,{cause:e})}
}
for(const [name,{rows}] of all){
  test(`${name} 每课滑杆 101 个位置、三种播放时间、无不可用数值及未还原画布状态`,()=>{
    const problems=[]
    for (let i=0;i<rows.length;i++)try{
      const states=new Set()
      for(let j=0;j<=100;j++)states.add(paint(name,i,j/100,[0,1.6,9][j%3]).state)
      assert(states.size>1,`${name}[${i}] 读数不变`)
    }catch(e){problems.push(e.message)}
    assert.equal(problems.length,0,problems.join('\n'))
  })
}

test('数学操作目标均可达成，偏离目标时不误判',()=>{
  const hit=[.125,1,.4,.167,.25,.4,.5,.833,1,.6,.5,0]
  hit.forEach((t,i)=>{
    assert.match(paint('math',i,t).state,/已达成/)
    assert.doesNotMatch(paint('math',i,t>.5?0:1).state,/已达成/)
  })
  assert.match(paint('math',2,.4).state,/450 米/)
  assert.match(paint('math',5,.4,7).state,/7.81/)
})
test('地理模型的守恒、地方时、临界位置',()=>{
  assert.match(paint('geoPlus',0,.5).state,/冲淤平衡/)
  assert.match(paint('geoPlus',2,.25).state,/23.4°N/)
  assert.match(paint('geoPlus',2,.75).state,/23.4°S/)
  assert.match(paint('geoPlus',9,.75).state,/14:00/)
  assert.match(paint('geoPlus',14,.5).state,/盛行西风/)
})
test('英语每篇三幕切换，三段原文均显示，解析与题目齐全',()=>{
  for(let i=0;i<20;i++){
    const cards=[0,.5,1].map(t=>paint('english',i,t));assert.equal(new Set(cards.map(p=>p.state)).size,3)
    for(const {marks} of cards)assert(marks.join(' ').match(/\b[a-z]+\b/ig).length>=20)
    assert.match(all.get('english').rows[i][4],/\?$/)
  }
})
test('化学计量、守恒、曲线交点、酸碱等量点与误差传播',()=>{
  const state=(i,t)=>paint('chem',i,t).state
  assert.match(state(4,1),/8 格.*4 格/)
  assert.match(state(24,.5),/40 g.*40 g/)
  assert.match(state(31,.875),/25 份.*35 份/)
  assert.match(state(55,2/3),/27 个.*3 倍/)
  assert.match(state(65,.5),/7.00/)
  assert.match(state(75,.2),/36%/)
  assert.match(state(78,.9),/20.40 mL.*2%/)
  for(let n=0;n<=20;n++){
    const t=n/20
    for(const [index,total] of [[5,80],[31,60],[43,100],[71,100]]){
      const parts=[...state(index,t).matchAll(/(\d+) 份/g)].map(m=>Number(m[1]));assert.equal(parts[0]+parts[1],total)
    }
    const parts=[...state(64,t).matchAll(/(\d+) 个/g)].map(m=>Number(m[1]));assert.equal(2*parts[0]+parts[1],12)
  }
})

test('数学变式任务每课都有可操作的解，且能识别不达标的状态',()=>{
  for(let i=0;i<12;i++){
    const readings=Array.from({length:101},(_,k)=>paint('math',i,k/100,2,{variant:true}).state)
    const goals=all.get('math').rows[i][11]
    assert.notEqual(goals[0],goals[1]);assert(readings.some(s=>s.includes('已达成')),`变式 ${i} 缺少可达解`)
    assert(readings.some(s=>s.includes(goals[1])),`变式 ${i} 未拒绝偏离目标的状态`)
  }
})

test('英语 60 个线索词组逐字出现在对应原句，遮盖后读数不泄露答案',()=>{
  for(const [i,r] of all.get('english').rows.entries()){
    assert.equal(new Set(r[12].map(p=>p[0])).size,3)
    r[11].forEach((sentence,j)=>{
      const [phrase,meaning]=r[12][j]
      assert(sentence.toLowerCase().includes(phrase.toLowerCase()),`${i} ${phrase}`)
      const {state,marks}=paint('english',i,j/2,0,{hide:true})
      assert(marks.join(' ').includes('_______'));assert(state.includes(meaning)&&!state.includes(phrase))
    })
  }
})

test('三维模型按空间向量测角，旋转与俯仰不改变结果',()=>{
  for(const [index,t,angle] of [[58,.5,109.5],[72,.5,107],[72,1,104.5]]){
    for(const yaw of [-1.4,0,1.3,2.7]){
      const targets=[],{state}=paint('chem',index,t,0,{pair:[1,2],pitch:yaw*.16,yaw,targets})
      assert(Math.abs(Number(state.match(/夹角 ([\d.]+)°/)[1])-angle)<.2,state)
      assert(targets.every(v=>v.x>25&&v.x<600&&v.y>55&&v.y<430))
    }
  }
})

test('球面逆投影、过棱定位、切块闭合与可见面的读数',()=>{
  const targets=[],render=all.get('geoPlus').draw
  paint('geoPlus',2,.25,0,{yaw:Math.PI/6,pitch:-.17,targets})
  const point=render.locate(297,244,targets);assert(Math.abs(point.lat)<.001);assert(Math.abs(point.lon-30)<.001)
  assert.equal(render.locate(100,244,targets),null)
  assert.match(paint('geoPlus',2,.25,0,{probe:point}).marks.join(' '),/正午太阳高度 66.6°/)
  assert.match(paint('chem',55,1,0,{gap:0}).state,/原来的 1 倍/)
  assert.match(paint('chem',55,1,0,{gap:.12}).state,/原来的 4 倍/)
  const edge=[];paint('math',5,.4,0,{yaw:1.3,pitch:-.45,unfold:1,targets:edge})
  const [{a,b}]=edge;assert.equal(a[1],b[1]);assert(Math.abs(all.get('math').draw.position(5,a[0]+.4*(b[0]-a[0]),a[1],0,edge)-.4)<1e-10)
})

test('所有空间实验都有可完成的探究目标，记录第一组后不能原地过关',()=>{
  for(const key of ['chem','geoPlus']){
    const {draw}=all.get(key)
    for(const i of draw.spatial){
      const values=Array.from({length:101},(_,n)=>({t:n/100,view:{}}))
      values.push({t:.67,view:{gap:0}},{t:.67,view:{gap:.4,cuts:true}},
        {t:0,view:{pair:[1,2]}},{t:0,view:{pair:[1,2],yaw:1}},{t:1,view:{pair:[1,2]}})
      const first=values.find(v=>draw.comparison(i,v)?.ready)
      assert(first,`${key} ${i} 缺少第一组`)
      assert.equal(draw.comparison(i,first,first).step,2)
      const second=values.find(v=>draw.comparison(i,v,first).step===3)
      assert(second,`${key} ${i} 缺少第二组`)
      assert.notEqual(draw.comparison(i,first).instruction,draw.comparison(i,second,first).instruction)
    }
  }
})

test('折盒六面任意两面均可验证，旋转不改变对面，猜测不会提前显示答案',()=>{
  const other={A:'C',B:'D',C:'A',D:'B',E:'F',F:'E'}
  for(const [face,answer] of Object.entries(other)){
    for(const candidate of Object.keys(other))if(candidate!==face){
      for(const t of [0,.5,1]){
        const {state}=paint('math',1,t,1,{guess:true,face,candidate,yaw:t*3})
        assert.equal(state.includes('已达成'),candidate===answer)
      }
    }
    const {state}=paint('math',1,.25,0,{guess:true,face})
    assert(!state.includes(answer));assert(!state.includes('已达成'))
  }
  assert.match(paint('math',1,.25,0,{pips:true,face:'F'}).state,/4 点的对面 3 点/)
})
test('看台移动时，实际圆周角与读数均为相应圆心角的一半',()=>{
  for(const arc of [40,55,60,90,100,120,149,150])for(const t of [0,.1,.5,.8,1]){
    const {ctx}=probe(),points=[],arcs=[]
    ctx.arc=(x,y,r,a,b)=>{if(r===38||r===36)arcs.push((b-a)*180/Math.PI);if(r===7||r===11)points.push([x,y])}
    const detail={},state=all.get('math').draw(ctx,6,t,0,{arc,detail})
    assert(state.includes(`${arc}° ÷ 2 = ${arc/2}°`));assert(detail.steps[1].includes(`${arc}°`))
    const [a,b,,q]=points,v=s=>[s[0]-q[0],s[1]-q[1]],u=v(a),w=v(b)
    const angle=Math.acos((u[0]*w[0]+u[1]*w[1])/Math.hypot(...u)/Math.hypot(...w))*180/Math.PI
    assert(Math.abs(angle-arc/2)<1e-6);assert.equal(arcs.length,4)
    for(const [k,v] of arcs.entries())assert(Math.abs(v-(k<2?angle:arc))<1e-6)
  }
  const detail={};paint('math',6,.5,0,{detail});assert(detail.steps[1].includes('100°'))
})

test('地理学科全课对照，多圈转动后经度与地方时稳定，俯仰不改变航线位置',()=>{
  const {rows,draw}=all.get('geoPlus')
  assert.equal(draw.spatial.length,14)
  for(let i=0;i<rows.length;i++)assert(draw.comparison(i,{t:0,view:{}}))
  for(const rounds of [-101,-7,-1,0,2,87]){
    const targets=[];paint('geoPlus',9,0,0,{yaw:rounds*Math.PI*2+Math.PI/6,pitch:-.17,targets})
    const probe=draw.locate(297,244,targets);assert(Math.abs(probe.lon-30)<1e-9,String(probe.lon))
    assert.match(paint('geoPlus',9,.75,0,{probe}).state,/地方时约 14:00/)
    const ship=[];paint('geoPlus',3,0,0,{yaw:rounds*.91,pitch:-.42,targets:ship})
    const {a,b}=ship.find(o=>o.kind==='course')
    for(const t of [0,.2,.5,.8,1])assert(Math.abs(draw.position(3,a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,0,ship)-t)<1e-9)
  }
  assert.match(paint('geoPlus',2,.75,0,{probe:{lat:80,lon:0}}).state,/极夜/)
  for(let j=0;j<=100;j++){
    const detail={};paint('geoPlus',5,j/100,0,{detail})
    assert.equal(parseInt(detail.metrics[1][1])+Number(detail.extra.match(/(\d+) 份/)[1]),100)
  }
  for(const [deg,band] of [[0,'赤道低气压'],[15,'东北信风'],[30,'副热带高气压'],[45,'盛行西风'],[60,'副极地低气压'],[75,'极地东风'],[90,'极地高气压']]){
    assert(paint('geoPlus',14,deg/90).state.includes(band))
  }
})

test('粒子舱转动与计数相互独立，双向扩散、气样组成和可逆反应守恒',()=>{
  const chambers=all.get('chem').draw.chambers
  for(const i of chambers)for(const t of [0,.25,.51,.75,1]){
    const data=[0,-.93,1.87].map(yaw=>{
      const targets=[],detail={};const {state}=paint('chem',i,t,1.7,{yaw,pitch:.25,targets,detail})
      const cloud=targets.filter(q=>q.kind==='gas');assert(cloud.length>=7)
      assert.equal(new Set(cloud.map(v=>v.id)).size,cloud.length)
      const [a,b]=detail.metrics.map(q=>parseInt(q[1]))
      if(i===15)assert.equal(a+b,48)
      if(i===10)assert.equal(cloud.length,48)
      if(i===62||i===63)assert.equal(a+b,cloud.length)
      if(i===64)assert.equal(a*2+b,12)
      if(i===89)assert.equal(a,b)
      return {state,x:cloud.find(q=>q.id===0).x}
    })
    assert.equal(new Set(data.map(q=>q.state)).size,1);assert.equal(new Set(data.map(q=>q.x)).size,3)
  }
  for(const phase of [0,1,5,30,107]){
    assert.match(paint('chem',10,0,phase).state,/ 0 对/);assert.match(paint('chem',10,1,phase).state,/ 12 对/)
  }
})

test('扩展交互状态与基本播放器共用绘图，参数完整且关键数据能独立排版',()=>{
  for(const [key,{draw,rows}] of all){
    for(const [i,r] of rows.entries())for(const t of [0,.34,.52,.79,1]){
      const detail={},extra={detail,targets:[],clean:true,section:true,plane:false,grid:false,wind:false,flow:false,baseline:false,
        layers:.85,yaw:-7.5,pitch:.35,bare:true,whole:true,dry:true,reverse:true,infrared:false,tracked:2,isolate:true,
        free:true,tiles:341,frame:true,pair:[1,2],packed:true,variant:true,arc:149,step:3,symbols:true,dissection:.45,open:.78,
        pips:i===1&&t<.35,guess:i===1&&t>.5,face:'C',candidate:'A',seeking:t>.5,hide:t<=.5,solved:[2]}
      const {state}=paint(key,i,t,3.4,extra)
      if(key==='english')assert.equal(r[13].length,4)
      else{
        assert(detail.metrics.length>=1&&detail.caption,`${key} ${i} ${state}`)
        for(const [k,v] of detail.metrics){assert(k);assert.notEqual(v,undefined)}
      }
      if(draw.spatial?.includes(i))assert(key!=='english')
    }
  }
})

test('电化学模型旋转后极性、产物和通路状态不变，电极始终可以点选',()=>{
  const {draw}=all.get('chem')
  for(const i of draw.cells)for(const t of [0,.25,.5,.75,1]){
    const expected=paint('chem',i,t).state
    for(const yaw of [-3,-1.5,0,1.2,3.25]){
      const targets=[],detail={}
      const info=paint('chem',i,t,4,{yaw,pitch:.75,targets,detail,pole:1,charge:false})
      assert.equal(info.state,expected)
      const studs=targets.filter(q=>q.kind==='electrode');assert.equal(studs.length,2)
      for(const q of studs)assert(q.x>40&&q.x<568&&q.y>145&&q.y<386)
      if(i===87)assert(detail.caption.includes(t<.5?'析出铜':'产生氢气'))
    }
  }
  assert.match(paint('chem',66,.75).state,/196.2.*190.5/)
  assert.match(paint('chem',91,.5).state,/不能维持/);assert.match(paint('chem',91,1).state,/可以维持/)
})
test('喷泉中两相的粒子标记总和为 20，显色和压差分开观察',()=>{
  for(const i of [53,88])for(const t of [0,.1,.3,.4,.65,.8,1])for(const phase of [0,1.1,4.6]){
    const targets=[],{state}=paint('chem',i,t,phase,{yaw:phase,pitch:.55,targets})
    const dots=targets.filter(x=>x.kind==='tracer'),gas=dots.filter(q=>q.gas).length
    assert.equal(dots.length,20);assert(dots.every(q=>Math.hypot(q.x-309,q.y-209)<=119))
    if(i===53){assert.equal(gas,Math.round(20-16*t));assert(state.includes(`进入水中 ${20-gas} 个`))}
    else if(t>=1/3){assert.equal(gas,8);assert(state.includes(t<2/3?'易溶':'碱性'))}
  }
})

test('图上取点不改变函数，三个坐标系边界均有有效值，反比例不经过原点',()=>{
  const {draw}=all.get('math')
  for(const i of [4,7,9])for(const t of [0,.125,.25,.5,.75,.875,1])for(const traceX of [-20,-4,-2.1,-1,-.1,0,.4,1,1.6,2,3.1,5.5,19]){
    const [x,y]=draw.tracePoint(i,t,traceX),detail={}
    assert(Math.abs(x)<=6&&Math.abs(y)<=7)
    if(i===4){assert(Math.abs(y)<=4);assert.equal(y,(Math.round(16*t)/4-2)*x+1)}
    if(i===7)assert(Math.abs(y-(x-(Math.round(12*t)/2-3))**2)<1e-8)
    if(i===9){assert(x!==0);assert(Math.abs(x*y-6)<1e-8)}
    const {state}=paint('math',i,t,0,{inspect:true,traceX,detail});assert(state.includes('取点横坐标'))
    assert(detail.caption&&detail.metrics.length===2)
  }
})
test('两条数轴可以从拍数、终点、A 或 B 反求控制量',()=>{
  const {draw}=all.get('math')
  for(let n=-4;n<=4;n++){
    const t=.5+n/8
    assert.equal(draw.position(0,300+58*n,373,0),t)
    assert.equal(draw.position(0,300-60*n,255,0),t)
  }
  for(let n=-3;n<=3;n++){
    const t=.5+n/6,targets=[];paint('math',11,t,0,{targets})
    for(const q of targets)assert.equal(draw.position(11,q.x,q.y,t,targets,q.letter),t)
  }
})

test('看图选句的插画画布不暴露原文、选中词或句子答案',()=>{
  for(const [i,r] of all.get('english').rows.entries())for(const beat of [0,1,2]){
    const {marks,state}=paint('english',i,beat/2,.3,{match:true,matched:5})
    assert.match(state,/已完成 2 \/ 3/)
    assert(!marks.some(line=>line===r[11][beat]||line===r[12][beat][0]))
  }
})

test('地面日照盘遵循日出日落对称、极昼极夜、正午高度与直射无影',()=>{
  const {sky}=all.get('geoPlus').draw
  assert(Math.abs(sky(30,23.44,12).altitude-83.44)<1e-7)
  assert(sky(23.44,23.44,12).shadow<1e-7)
  assert.equal(sky(75,23.44,1).daylight,24);assert.equal(sky(75,-23.44,12).daylight,0)
  assert.equal(sky(90,0,12).daylight,null)
  const compare=all.get('geoPlus').draw.comparison,sample=(t,lat,hour)=>({t,view:{probe:{lat},hour,horizon:true}}),first=sample(.25,30,12)
  assert(!compare(2,sample(.25,30,9)).ready);assert(compare(2,first).ready)
  assert.equal(compare(2,sample(.75,75,12),first).step,2);assert.equal(compare(2,sample(.75,30,16),first).step,2)
  assert.equal(compare(2,sample(.75,30,12),first).step,3)
  for(const lat of [-89,-66,-30,0,30,66,89])for(const dec of [-23.44,0,23.44]){
    const am=sky(lat,dec,9),pm=sky(lat,dec,15)
    assert(am.east>0&&pm.east<0);assert(Math.abs(am.altitude-pm.altitude)<1e-7)
    assert(Math.abs(am.daylight+sky(-lat,dec,9).daylight-24)<1e-7)
    if(lat===0||dec===0)assert(Math.abs(am.daylight-12)<1e-7)
    for(const hour of [0,6,9,12,16,19,24]){
      const view={horizon:true,probe:{lat,lon:0},hour,yaw:hour,pitch:lat/100,detail:{}}
      const {state}=paint('geoPlus',2,dec>0?.25:dec<0?.75:0,0,view)
      assert(state.includes('理论昼长'));assert(view.detail.extra);assert.equal(view.detail.metrics.length,2)
    }
  }
})

test('气体与固体、溶液之间的标记数量在视角变化时守恒，水柱读数可反推',()=>{
  const {draw}=all.get('chem')
  for(const i of [0,5,8])for(let n=0;n<=16;n++)for(const yaw of [-1.1,.82,2.25]){
    const targets=[],t=n/16
    paint('chem',i,t,1.43,{targets,yaw,pitch:.75})
    const dots=targets.filter(q=>q.kind==='volume-marker')
    assert.equal(dots.length,i===5?16:20)
    assert.equal(dots.filter(q=>q.bound).length,i===0?(t>=1/3&&t<2/3?4:0):n)
    assert(dots.every(q=>q.x>30&&q.x<590&&q.y>78&&q.y<424))
  }
  for(let n=0;n<=10;n++){
    const targets=[],t=n/10;paint('chem',1,t,0,{targets})
    const focus=targets.find(q=>q.kind==='magnifier')
    assert(Math.abs(draw.position(1,focus.x,focus.y,t,targets)-t)<1e-7)
  }
})

test('勾股平移拼板在七组边长、六种排列下始终保持全等，全部放对才算通过',()=>{
  const {draw}=all.get('math')
  for(let j=0;j<7;j++){
    const t=j/6,a=j+2,b=10-a,orders=new Set()
    for(let round=0;round<6;round++){
      const {tiles,pieces,slots,left,top,unit,N}=draw.trayGeometry(t,round)
      orders.add(pieces.map(q=>q.k).join())
      let area=0
      for(const [r,u,v] of tiles){
        for(const [x,y] of [r,u,v])assert(x>=left&&x<=left+N&&y>=top&&y<=top+N)
        const [x,y]=[u[0]-r[0],u[1]-r[1]],[p,q]=[v[0]-r[0],v[1]-r[1]]
        assert.equal(Math.hypot(x,y),a*unit);assert.equal(Math.hypot(p,q),b*unit);assert(x*p+y*q===0)
        area+=Math.abs(x*q-y*p)/(2*unit*unit)
      }
      assert.equal(100-area,a*a+b*b)
      for(const target of [...pieces,...slots])assert.equal(draw.trayHit(target.x,target.y,[...pieces,...slots]),target)
      for(let placed=0;placed<8;placed++){
        const detail={},targets=[],state=paint('math',3,t,1,{round,puzzle:true,placed,detail,targets,squares:true}).state
        const count=placed.toString(2).replaceAll('0','').length
        assert.equal(state.includes('已达成'),placed===7);assert.equal(targets.length,6-2*count)
        if(placed===7)assert.equal(detail.metrics[1][1],`${a*a} + ${b*b} = ${a*a+b*b}`)
        for(const q of targets)assert(!(placed&(1<<(q.k-1))))
      }
    }
    assert.equal(orders.size,6)
  }
})

test('纸帽展开时所有母线长都为 6，纸边长和量过的比例在投影中不变',()=>{
  const {draw}=all.get('math')
  for(const t of [0,.03,.25,.5,.89,1])for(const open of [0,.17,.53,.99,1]){
    const {point,tip,height,rho,angle,spread}=draw.paperGeometry(t,open),r=1+4*t
    assert.equal(angle,60*r);assert(Math.abs(rho*spread-2*Math.PI*r)<1e-12)
    if(!open)assert(Math.hypot(...point(0).map((x,j)=>x-point(1)[j]))<1e-10)
    if(open===1)assert.equal(height,0)
    for(let n=0;n<=24;n++)assert(Math.abs(Math.hypot(...point(n/24).map((x,j)=>x-tip[j]))-6)<1e-10)
    const targets=[],{state}=paint('math',10,t,0,{open,targets,measuring:true,mark:.5,yaw:.61,pitch:.3})
    assert(state.includes(`${Number(r.toFixed(2))}π`)&&state.includes(`${Number((angle/2).toFixed(2))}°`))
    const scale=targets.find(q=>q.side==='flat').points
    for(const j of [0,1,30,60,90,119,120])assert.equal(draw.rimHit(...scale[j],targets).fraction,j/120)
    assert.equal(draw.rimHit(426,249,targets),null)
  }
})
