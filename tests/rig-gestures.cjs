// Exercise picking through the real scene, without calling its handlers. Anchor
// coordinates are in the documented rig's world space. This also catches grips
// becoming hidden behind larger objects, missing mobile hits and camera drift.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
const touch=process.argv.includes('--touch'),folder=process.argv.includes('--folder'),selected=process.argv.filter(v=>/^[a-zA-Z]+-\d+$/.test(v))
const root=path.resolve(process.env.SITE_TEST||'dist'),shots=process.env.SHOTS,url=pathToFileURL(path.join(root,folder?'index.html':'星穹课堂 1.0.html')).href
const catalog=JSON.parse(fs.readFileSync(path.join(root,'runtime/catalog.json')))
const {sin,cos,PI}=Math
const settings={
 'physics-27':[.21,.19,8.71,5.85],'physics-29':[.253,.221,8.761,6.065],'physics-30':[.253,.221,8.761,6.065],
 'physics-31':[-.277,.129,8.917,5.872],'physics-32':[-.147,.136,7.891,5.982],
 'physics-1':[.134,.131,9.289,4.563],'physics-83':[.134,.131,9.289,4.563],
 'physics-16':[.16,.14,9.64,5.91],'physics-17':[.374,.311,8.018,5.398,[0,-.238,0]],'physics-18':[.156,.168,6.394,5.687],
 ...Object.fromEntries([20,21,68].map(k=>['physics-'+k,[.202,.086,7.23,5.88]])),
 'physics-19':[.209,.749,10.141,6.644],'physics-26':[.318,.282,9.527,6.554,[0,-.051,0]],
 'physics-66':[.152,.16,11.883,5.476],'physics-71':[.163,1.087,9.645,7.061,[0,-.277,0]],'physics-107':[.184,.179,10.475,6.143],
 ...Object.fromEntries([24,70].map(k=>['physics-'+k,[.234,.277,10.716,6.181,[0,.011,0]]])),
 'physics-33':[.202,.348,10.7,5.32,[0,-.31,0]],'physics-69':[.215,.135,6.595,6.365],'physics-77':[.215,.135,7.821,6.365],
 'physics-34':[.19,.12,9.33,5.6],'physics-88':[.19,.12,9.33,5.6],
 'physics-76':[.286,.813,8.377,6.016],'physics-106':[.286,.813,8.377,6.016],'physics-91':[.29,.387,9.33,7.21],
 'physics-74':[.187,.212,10.511,6.065],'physics-75':[.187,.212,10.511,6.065],'physics-87':[.187,.212,10.511,6.718],'physics-105':[.187,.212,8.19,6.718],
 'physics-73':[.202,.62,10.7,6.28,[0,-.31,0]],
 ...Object.fromEntries([2,22,72,86,103].map(k=>['physics-'+k,[.202,.348,10.7,5.32,[0,-.31,0]]])),
 'physics-15':[-.189,.116,10.156,5.967],'physics-28':[.219,.147,8.426,6.334,[0,.141,0]],
 'physics-40':[.28,.25,9.3,5.9],'physics-90':[-.686,.237,9.765,6.357],
 'physics-100':[.24,.656,10.29,5.922,[0,-.07,0]],'physics-101':[.25,.263,9.705,6.447],
 'physics-0':[.258,.165,8.92,6.319],'physics-6':[.183,.202,8.65,5.71],'physics-7':[.183,.202,8.65,5.71],
 'physics-3':[.199,.184,9.07,6.19,[0,.113,0]],'physics-4':[.286,.344,9.616,5.601],'physics-39':[.222,.242,8.558,5.96],
 'math-1':[-.39,.786,8.1,6.08],'math-3':[-.235,1.074,10.56,6.91,[.27,-.05,0]],
 'math-5':[.425,.392,8.98,6.17,[0,-.17,-.38]],'math-6':[.043,.948,8.59,7.37,[0,.18,0]],
 'math-7':[.121,.201,10.64,6.133,[0,.09,0]],'math-9':[.52,.49,8.95,5.845,[.04,-.155,0]],'math-10':[.088,.239,10.26,5.77],
 'geo-0':[0,.176,7.58,5.79],'geoPlus-9':[0,.176,7.58,5.79],'geoPlus-2':[.61,.053,7.58,5.79],
 'geo-1':[.39,.612,10.46,6.76],'geo-2':[.28,.474,9.82,6.42],
 'geo-14':[.34,.303,9.46,6.33,[0,-.12,0]],'geo-15':[.34,.303,9.46,6.33,[0,-.12,0]],'geoPlus-8':[.34,.303,9.46,6.33,[0,-.12,0]],
 'geo-16':[.32,.36,9.84,6.42,[0,-.144,0]],'geoPlus-10':[.33,.2,8.73,6.23,[0,.17,0]],
 'chem-31':[-.34,.29,5.88,5.97,[0,.36,0]],'chem-32':[.06,.39,7.34,5.57,[0,-.12,.42]],'chem-91':[.245,.326,9.52,6.67,[0,.14,0]],'chem-8':[-.219,.178,6.41,6.36,[0,.252,0]],'chem-25':[-.24,.29,6.38,5.26],
 'geoPlus-1':[-.22,.76,10,7.15,[0,.031,0]],'geoPlus-7':[-.326,.311,10.11,6.535,[0,-.18,0]],'geoPlus-6':[-.25,.19,9.474,6.785,[0,.035,0]],'geoPlus-11':[.224,.319,10.36,6.977,[0,.03,0]],'geo-24':[.281,.172,9.753,6.854,[0,.322,0]],
 'geo-9':[.28,.868,9.11,6.71],'geo-11':[.31,.476,9.562,6.26,[0,.15,0],1.06],'geo-26':[-.079,1.052,9.91,6.47,[-.541,0,0],1.04]
}
function projection(id,rect){
 const [a,b,w,h,center=[0,0,0],mag=1]=settings[id],s=mag*Math.min(rect.width/w,rect.height/h)
 return point=>{
  const [x,y,z]=point.map((v,i)=>v-center[i]);const u=cos(a)*x-sin(a)*z,v=cos(b)*y-sin(b)*(sin(a)*x+cos(a)*z)
  return [rect.x+rect.width/2+s*u,rect.y+rect.height/2-s*v]
 }
}
;(async()=>{
 const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',args:['--enable-unsafe-swiftshader']})
 const p=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1400,height:864},hasTouch:touch,isMobile:touch,offline:true,reducedMotion:'reduce',locale:'zh-CN'});p.setDefaultTimeout(7800)
 const dev=touch?await p.context().newCDPSession(p):null
 const d=p.locator('#lesson12'),model=d.locator('.l12-model canvas').first(),slider=d.locator('input[type=range]').first(),out=d.locator('.l12-readout')
 const faults=[],checks=[],seen=new Set();let id,at
 const pause=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
 const read=async()=>({v:Math.round(+(await slider.inputValue()))/1000,text:await out.textContent()})
 const save=async suffix=>{if(shots)await p.screenshot({path:path.join(shots,(touch?'phone':'desk')+'-'+id+'-'+suffix+'.jpg'),quality:93,animations:'disabled'})}
 const move=async points=>{
  const [x,y]=points[0]
  if(points.length===1){if(touch)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y);return}
  if(touch){
   const event=(type,x,y)=>dev.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,radiusX:2,radiusY:2,force:.71,id:1}]})
   await event('touchStart',x,y);for(const [a,b]of points.slice(1))await event('touchMove',a,b);await event('touchEnd')
  }else{
   await p.mouse.move(x,y);await p.mouse.down();for(const [a,b]of points.slice(1))await p.mouse.move(a,b);await p.mouse.up()
  }
 }
 const set=async t=>{await slider.evaluate((el,v)=>{el.value=String(1000*v);el.dispatchEvent(new Event('input',{bubbles:true}))},t);await pause()}
 const test=async(name,start,target,pattern,point,end,tolerance=.036)=>{
  await set(start)
  const points=!end?[at(point)]:Array.from({length:10},(_,j)=>at(typeof point==='function'?point(j/9):point.map((x,n)=>x+(end[n]-x)*j/9)))
  assert.ok(points.flat().every(Number.isFinite),'手势坐标必须是数字 '+id+' '+name)
  let hint='';if(!touch){await p.mouse.move(...points[0]);hint=await model.getAttribute('title')}
  await move(points);await pause();const {v,text}=await read();checks.push([id,name,v,text,hint]);seen.add(id)
  if(Math.abs(v-target)>tolerance||!pattern.test(text)){faults.push([id,name,target,v,text,hint]);await save('error-'+checks.length)}
 }
 p.on('pageerror',e=>faults.push([id,e.message]));p.on('request',r=>{if(/^https?:/.test(r.url())||(!folder&&r.url().startsWith('file:')&&r.url().split('#')[0]!==url))faults.push([id,r.url().slice(0,152)])})
 if(shots)fs.mkdirSync(shots,{recursive:true})
 try{
  await p.goto(url);await p.locator('.o12-showcase').waitFor();await p.locator('[data-d10-page=courses]').first().evaluate(b=>b.click())
  for(id of selected.length?selected:Object.keys(settings)){
   try{
    const item=catalog.find(c=>c.id===id);await p.locator('[data-o12-search]').fill(item.title);await p.locator(`[data-study="${id}"]`).first().click()
    await model.waitFor({state:'visible'});await model.scrollIntoViewIfNeeded();await pause();at=projection(id,await model.boundingBox())
    const globe=(lat,lon)=>[2.388*cos(lat*PI/180)*sin(lon*PI/180),2.388*sin(lat*PI/180),2.388*cos(lat*PI/180)*cos(lon*PI/180)]
    switch(id){
     case 'physics-27':await test('下沉探头',0,1,/1 m.*10 kPa/,[-.77,.52,.181],[-.77,-1.96,.181]);break
     case 'physics-29':await test('完全浸没',0,1,/1 L.*10 N/,[0,.903,.633],[0,-.623,.633]);break
     case 'physics-30':await test('更换液体',.5,1,/1200 kg.*12 N/,[-1.426,-1.658,1.495],[-.164,-1.658,1.495]);break
     case 'physics-31':await test('排出压载水',.5,0,/80 t.*向上 200 kN/,[-.142,-.804,.839],[-1.332,-.804,.839]);await test('注水至满载',0,1,/120 t.*向下 200 kN/,[.321,-.526,.67],[3.292,-.526,.67]);await test('回到悬浮',1,.5,/100 t.*悬浮/,[.721,-.805,.767]);break
     case 'physics-32':await test('上提密度计',0,1,/1200 kg.*66.67 cm³/,[0,-1.233,.355],[0,.168,.355]);break
     case 'physics-1':await test('拉长黄铜条',0,1,/9.00.*7.00 cm/,[-1.384,.42,.579],[3.532,.42,.579]);await test('从右端缩短',1,0,/3.00.*1.00 cm/,[3.033,.42,.579],[-1.936,.42,.579]);break
     case 'physics-83':await test('20 匝总宽',0,1,/16.0 mm.*0.8 mm/,[-1.753,.42,.579],[4.153,.42,.579]);break
     case 'physics-16':await test('在右盘加砝码',.5,1,/100 g.*右盘下沉/,[2.68,-.566,.445],[2.68,-1.327,.445]);await test('恢复平衡',1,.5,/60 g.*平衡/,[0,.68,.4]);break
     case 'physics-17':await test('放大铝块',.5,1,/20 cm³.*54.00 g/,[0,.435,.424],[0,1.406,.424]);await test('移除铝块',.25,0,/空盘调零/,[0,.214,.342],[0,-1.456,.342]);break
     case 'physics-18':await test('拉升水面',0,1,/75 mL.*35 cm³/,[0,-.167,.726],[0,1.723,.726]);break
     case 'physics-20':case 'physics-21':case 'physics-68':await test('向下拉长弹簧',.5,1,/伸长 10 cm/,[-.8,-.441,.11],[-.8,-1.533,.11]);await test('表尺回零',1,0,/伸长 0 cm/,[.787,.531,.039]);break
     case 'physics-19':await test('推近磁铁',0,1,/吸引强度 100%/,[-.651,.898,-2.409],[-.651,.898,-.944]);await test('移开磁铁',1,0,/磁铁移开/,[.651,.111,-1.378]);break
     case 'physics-24':await test('加大支持力',0,1,/支持力 25 N.*7.5 N/,[-1.57,-.426,.568],[-1.57,-2.377,.568]);break
     case 'physics-26':await test('挡块向外拉',0,1,/100 cm².*2 kPa/,[.432,-1.212,1.151],[3.29,-1.212,1.151]);break
     case 'physics-66':await test('向右拉乙',0,1,/甲 8 N.*乙 8 N/,[1.783,0,.32],[4.021,0,.32]);await test('推回甲表',1,0,/甲 0 N.*乙 0 N/,[-3.655,0,.32],[-1.335,0,.32]);break
     case 'physics-70':await test('临界静止',0,.6,/最大静摩擦/,[-1.57,-.426,.568]);await test('刚刚滑动',.6,.61,/6.1 N.*4 N/,[-1.57,-.426,.568]);await test('沿轨道拉木块',0,1,/10 N.*4 N/,[-1.57,-.426,.568],[1.933,-.426,.568]);break
     case 'physics-71':await test('拉开两力至反向',.5,1,/180°.*合力 0 N/,[-.097,.05,1.639],[-2.083,.05,2.341]);await test('夹角调回 120°',1,2/3,/120°.*合力 5 N/,[-1.735,.036,2.317]);break
     case 'physics-107':await test('给乙板开六条缝',1,0,/狭缝 0 条/,[3.354,.012,.021],[.484,.012,.021]);await test('逐条开槽',0,1/6,/狭缝 1 条/,[3.354,.012,.021]);break
     case 'physics-33':await test('提高初速看动能',0,1,/动能 25 J/,[-3.5,-.327,.44],[.56,-.327,.44]);break
     case 'physics-34':await test('沿弧线拖动摆球',.5,1,/动能占 0%.*势能占 100%/,[-.9,-1.43,0],[1.48,-1.43,0]);break
     case 'physics-69':await test('引导小球落地',.5,1,/时间 2 s.*下落 20 m/,[-.38,1.01,0],[-.38,-2.24,0]);break
     case 'physics-77':await test('向下调整势能',.5,0,/动能 0 J.*势能 100 J/,[-1.43,.035,0],[-1.43,2.25,0]);await test('上拉动能柱',.5,1,/动能 100 J.*势能 0 J/,[.805,-1.1,.27],[.805,.93,.27]);break
     case 'physics-88':await test('调整单摆长度',0,1,/周期 2.244 s/,[.103,1.221,0],[.103,-1.89,0]);break
     case 'physics-76':{
      const x=1.94*cos(.49),z=-1.94*sin(.49)
      await test('上拉改变角速度',0,1,/向心力 16 N/,[x,0,z],[x,2.44,z]);
      for(const [side,az,el,dx,dy]of [['top',0,PI/2,[x,0,z],[x,0,z-1.811]],['side',PI/2,0,[x,0,z],[x,1.87,z]]]){
       await d.locator(`[data-align=${side}]`).click();await pause();settings[id][0]=az;settings[id][1]=el;at=projection(id,await model.boundingBox())
       await test(side==='top'?'俯视上拉':'侧视上拉',0,1,/向心力 16 N/,dx,dy)
      }break
     }
     case 'physics-91':await test('向内收紧电子轨道',0,1,/半径为初始的 0.25 倍/,[2.34*cos(.842),0,2.34*sin(.842)],[.22,0,.19]);break
     case 'physics-106':{
      const x=cos(.49),z=-sin(.49)
      await test('点击对侧的参照球',1,.25,/半径 0.5 m.*向心力 2 N/,[-.97*x,0,-.97*z])
      await test('沿半径向外移动',.25,1,/半径 1.25 m.*向心力 5 N/,[.97*x,0,.97*z],[2.71*x,0,2.71*z]);
      await d.locator('[data-align=top]').click();await pause();settings[id][0]=0;settings[id][1]=PI/2;at=projection(id,await model.boundingBox())
      await test('俯视后移回内圈',1,0,/半径 0.25 m.*向心力 1 N/,[2.425*x,0,2.425*z],[.21*x,0,.21*z]);break
     }
     case 'physics-2':
      await test('切换车速',1,0,/平均速率 2 m/,[-3.5,-.327,.44]);await test('向右拖车缩短用时',1,0,/用时 1 s/,[-3.5,-.327,.44],[.56,-.327,.44]);break
     case 'physics-22':await test('向右拖车减弱阻力',1,0,/减速度 0 m/,[-3.5,-.327,.44],[.61,-.327,.44]);break
     case 'physics-72':await test('提重砝码',0,1,/质量 4 kg.*加速度 1.5 /,[-3.5,-.076,.178],[-3.5,1.416,.178]);break
     case 'physics-73':await test('改变第二辆车的加速度',0,1,/乙车 2.5 m/,[-3.5,-.327,1.289],[.615,-.327,1.289]);break
     case 'physics-86':await test('改变碰前速度',0,1,/甲 7 m.*总动量 7 /,[-3.5,-.327,.44],[.56,-.327,.44]);break
     case 'physics-103':await test('水平拖车改变合力',0,1,/合力 10 N.*加速度 5 /,[-3.5,-.327,.44],[.56,-.327,.44]);break
     case 'physics-74':case 'physics-75':await test('拉大抛出速度',0,1,/初速 10 m/,[-3.33,1.533,.389],[-1.03,1.533,.389]);break
     case 'physics-87':await test('拖蓝球改变射程',0,1,/甲 0.5 m.*乙 0.5 m/,[-2.755,2.235,.389],[.24,2.235,.389]);break
     case 'physics-105':await test('升高抛出点',0,1,/高度 9 m/,[-1.194,-1.697,.389],[-1.194,2.41,.389]);break
     case 'physics-0':
      await test('点红色气阀到临界压强',0,.75,/70 kPa.*持续沸腾/,[2.366,-.978,.52])
      await test('拖动表盘减压',0,1,/60 kPa.*持续沸腾/,[2.14,.546,.247],[4.81,.546,.247]);break
     case 'physics-3':
      await test('点泵上的开关抽气',1,0,/理想真空.*无空气传声/,[1.297,-1.402,.847])
      await test('向右恢复空气',0,1,/正常传声/,[1.311,-1.27,.785],[4.116,-1.27,.785]);break
     case 'physics-4':
      await test('拉长钢尺到两倍',0,2/3,/相对频率 0.25/, [.509,-.884,0],[2.629,-.884,0],.01);break
     case 'physics-6':
      await test('点记录仪平台中间',0,.5,/0 ℃.*冰水共存/,[1.935,-.288,-.067]);
      await test('沿曲线移入升温段',.5,1,/10 ℃.*液态水/,[1.935,-.288,-.067],[3.146,.352,-.067]);break
     case 'physics-7':
      await test('点旋钮停在平台起点',0,8/11,/100 ℃.*持续沸腾/,[-.982,-2.028,1.492],null,.002)
      await test('从起点拖到沸腾',0,1,/100 ℃.*持续沸腾/,[.755,-.928,-.067],[3.162,.352,-.067]);break
     case 'physics-39':
      await test('左杯旋钮设为 42 kJ',0,.5,/水升温 10 ℃.*油升温 20 ℃/,[-.998,-2.037,1.569]);
      await test('向上拖油杯',0,1,/水升温 20 ℃.*油升温 40 ℃/,[1.855,-1.27,1.23],[1.855,2.07,1.23]);break
     case 'physics-15':
      await test('点空镜架加矫正镜',0,1,/恰好矫正.*焦点落在视网膜上/,[-2.223,.13+.537*2.1,0]);
      await test('向左调回近视',1,0,/未矫正.*视网膜前/,[-2.223,.13,.47],[-4.355,.13,.47]);break
     case 'physics-28':
      await test('点旋钮到标准大气压',0,1,/760 mm/,[1.969,-1.318,.559]);
      await test('下拉半管汞柱',1,0,/380 mm/,[-1.88,2.291,0],[-1.88,.35,0]);break
     case 'physics-40':await test('右拖气室直到充分混合',0,1,/局部数量仍有起伏/,[-2.896,.28,1.221],[3.877,.28,1.221]);break
     case 'physics-90':
      await test('点光源换到 500 nm',0,1/3,/间距 1 mm/,[-3.45,.357,0]);
      await test('点接收屏换到 700 nm',1/3,1,/间距 1.4 mm/,[3.296,.41,.74]);break
     case 'physics-100':
      await test('选择一纳米',0,.25,/面积 100 cm².*1 nm/,[2.596,.809,.022]);
      await test('放大油膜面积',.25,1,/面积 250 cm².*0.4 nm/,[-.75,-.166,0],[.167,-.166,0]);break
     case 'physics-101':
      await test('点阴极到阈值',0,.25,/阈值.*初动能 0 eV/,[-1.473,.34,.434]);
      await test('向左拖到阈值以下',.625,0,/没有光电子/,[.571,-1.599,1.028],[-2.52,-1.599,1.028]);break
     case 'math-1':
      await test('点亮星面合拢灯箱',0,1,/闭合/,[-.866,0,0]);await test('向上拖动太阳面',0,.5,/45°/,[-2.598,0,0],[-2.598,.74,0]);break
     case 'math-3':
      await test('给横边增加两格',.25,.75,/41 平方格/,[1.78+.508*3,.03,-.68],[1.78+.508*5,.03,-.68],.01)
      await d.locator('[data-act=transformModel]').click();assert.match((await read()).text,/中央正方形.*41/)
      await test('重排后换回三格',.75,.25,/中央正方形.*25/,[1.78+.508*5,.03,-.68],[1.78+.508*3,.03,-.68],.01);break
     case 'math-5':
      await test('从顶面中部展开',0,.5,/两段各长 5/,[-1.6,0,-1.3],[-1.6,1.2,-1.3]);await test('轻点正面',.45,1,/展开 90°/,[-1.22,-1.2,0]);break
     case 'math-6':{
      const pos=q=>[2.7*cos(q*PI/180),.115,-2.7*sin(q*PI/180)]
      await test('长弧上的视角保持六十度',.75,.5,/60°/,q=>pos(270-90*q),true,.01)
      await test('点到左侧灯塔',.5,150/360,/无定义/,[3.18*cos(150*PI/180),.76,-1.59],null,.002)
      await test('进入短弧',150/360,.25,/120°/,pos(90),null,.012);break
     }
     case 'math-7':
      await test('右移两个单位',.5,5/6,/落点 0 和 4/,[0,2.05,0],[1.684,2.05,0],.008)
      await test('左移到负一',5/6,1/3,/落点 −3 和 1/,[1.684,2.05,0],[-.842,2.05,0],.008);break
     case 'math-9':
      await test('温室向右加宽两米',1/3,2/3,/宽 6 m · 长 2 m/,[1.756,-1.06+.073*.878,1.86*.878],[2.634,-1.06+.073*.878,1.86*.878],.008);break
     case 'math-10':
      await test('半圆展开为四分之三圆',.5,1,/半径 6 cm/,[-2.25,-.35,0],[-.55,-.35,0])
      await d.locator('[data-act=transformModel]').click();assert.match((await read()).text,/纸样摊平/)
      await d.locator('[data-act=transformModel]').click();assert.match((await read()).text,/底面周长均约/);break
     case 'geo-0':await test('过本初子午线',.5,.75,/东经/,q=>globe(30,30*q),true);break
     case 'geoPlus-9':await test('地方时向东',.5,.75,/1[45]:/,q=>globe(0,45*q),true);break
     case 'geoPlus-2':await test('从赤道到回归线',.5,1,/北纬/,q=>globe(23.44*q,0),true);break
     case 'geo-1':await test('地球沿公转轨道运行',0,.25,/夏至|直射北纬/,q=>[3.39*cos(q*PI/2),0,-3.39*sin(q*PI/2)],true);break
     case 'geo-2':await test('沿西坡上山',0,1,/500 m/,[-314/84,-1.19,0],[.11,.92,0]);break
     case 'geo-14':await test('上拱',0,1,/岩层连续弯曲/,[.201,-.422,1.87],[.201,.593,1.87]);break
     case 'geo-15':await test('向下错动',0,1,/正断层/,[1.1,-.0595,1.87],[1.42,-1.19,1.87]);break
     case 'geo-16':await test('谷底展宽',0,1,/河漫滩/,[.73,-.538,1.7],[2.86,-.538,1.7]);break
     case 'geoPlus-8':await test('拱顶剥蚀',0,1,/追踪谷地/,[0,2.113,0],[0,.12,0]);break
     case 'geoPlus-10':await test('下移取样尺',0,1,/基岩/,[0,1.28,1.43],[0,-2.155,1.43]);break
     case 'chem-31':await test('向下拉温度计',0,1,/硝酸钾晶体/,[-.87,2.375,-.4],[-.87,-.16,-.4]);break
     case 'chem-32':
      for(const j of [0,3,7,11,14])await test('点击比色块 '+j,j===7?0:.5,j/14,new RegExp('pH '+j+' '),[(j-7)*.386,-1.57,2.02])
      await test('拖过比色尺',0,1,/碱性/,[-2.702,-1.494,2.02],[2.782,-1.525,2.02]);break
     case 'chem-91':
      await test('点盐桥断开',1,0,/盐桥断开/,[0,1.436,0]);await test('点盐桥接通',0,1,/盐桥接通/,[0,2.386,.703]);await test('下拉盐桥',0,1,/盐桥接通/,[0,2.386,.703],[0,1.17,.703]);break
     case 'chem-8':await test('提起瓶盖',0,1,/气泡/,[0,1.985,0],[0,3.20,0]);await test('点瓶身',1,0,/溶在水中/,[0,0,0]);break
     case 'chem-25':await test('上提杯身增加水量',0,1,/总质量 150 g.*6.67%/,[.65,-1.04,.42],[.65,1.18,.42]);break
     case 'geoPlus-7':
      await test('提起海面',0,1,/住宅/,[-2.75,-1.087,-.34],[-2.75,.4,-.34]);await test('道路',1,.3,/达到道路/,[-.913,-.66,1.077]);await test('住宅',.3,.9,/住宅/,[.97,.356,1.69]);break
     case 'geoPlus-1':await test('弯曲河道',0,1,/凸岸/,[0,.393,0],[0,.393,-1.39]);break
     case 'geoPlus-6':await test('向下拉石钟乳',0,1,/石柱/,[0,.874,1.106],[0,-.727,1.106]);break
     case 'geoPlus-11':await test('点山坡切换夜晚',0,1,/沿坡下沉/,[2.12,.167,.45]);await test('拉动太阳',0,1,/沿坡下沉/,q=>[-1.627+3.254*q,1.761-1.024*sin(PI*q)**2,-.174],true);break
     case 'geo-24':await test('拉开裂隙',0,1,/地下水道/,[.145,-.369,1.725],[3.458,-.369,1.725]);break
     case 'geo-9':await test('节气盘点夏至',0,6/23,/夏至/,[0,0,-3.295]);await test('沿节气盘走到秋分',0,12/23,/秋分/,q=>[3.295*cos(PI*q),0,-3.295*sin(PI*q)],true);break
     case 'geo-11':await test('正午太阳移至最高处',0,1,/73.4°/,q=>{const a=(26.56+46.88*q)*PI/180;return [0,-1.132+3.16*sin(a),3.16*cos(a)]},true);break
     case 'geo-26':await test('拖至上弦',0,.25,/上弦/,q=>[.758-2.667*cos(PI*q*.5),0,2.667*sin(PI*q*.5)],true);await test('点击朔望',0,.5,/望/,[.758+2.667,0,0]);break
     default:throw Error('No gestures for '+id)
    }
    await save('after')
   }catch(e){faults.push([id,e.message.slice(0,245)]);await save('error')}
   if(await d.isVisible())await d.locator('[data-act=close]').first().click()
  }
  const result={touch,folder,models:seen.size,checks:checks.length,faults}
  if(shots)fs.writeFileSync(path.join(shots,(touch?'touch':'desktop')+'.json'),JSON.stringify({...result,readings:checks},null,2))
  console.log(JSON.stringify(result,null,2));assert.deepEqual(faults,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message.slice(0,133));process.exitCode=1})
