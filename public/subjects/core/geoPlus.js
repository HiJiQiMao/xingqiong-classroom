// Original schematic diagrams. Station observations and local data are illustrative.
;(() => {
  const rows = `
水库放水与河床收支|下游带走的泥沙从哪里来？|保持来沙量不变，调节示意出库流量，比较进沙量和出沙量。|河段泥沙收支等于进入量减去输出量。调水调沙可以利用水流携沙能力促使河床冲刷，实际效果还受来沙、河形与调度约束。图中指数为教学假设。|若出沙量持续大于来沙量，河床整体趋向怎样变化？|发生冲刷|泥沙堆积|保持不变|调水强度|小流量|大流量
弯道沙洲长在哪一岸|从空中观察河流转弯，哪一岸的岸线容易后退？|增加弯曲程度，沿主流线找凹岸和凸岸。|在典型曲流河段，近凹岸的水流通常较快，侵蚀较强。凸岸流速相对小，常有泥沙堆积，形成边滩。|哪里更容易形成边滩？|凸岸|凹岸|两岸都只侵蚀|河道形态|近直线|弯曲显著
太阳能照到头顶的地方|为什么温带的正午也会留下影子？|在南北回归线之间移动直射点，查看地球五带的位置。|太阳直射点始终位于南北回归线之间。两条回归线是热带的南北界线，极圈划分温带和寒带。|图中哪条纬线一年内可能有太阳直射？|北纬 10°|北纬 40°|南纬 70°|直射点|南回归线|北回归线
海岸与外海的温差|一股海流能改变沿岸空气的温度吗？|在寒流和暖流之间切换，比较沿岸海水与同纬度外海的示例温差。|暖流通常向较冷海区输送热量，寒流作用相反。海气交换可影响沿岸温湿条件，陆地实际气候还受风向等因素制约。|同纬度下，岸边有暖流经过时，沿岸常出现哪种趋势？|增温增湿|必然降雪|全年无降水|沿岸海水|比外海冷|比外海暖
太平洋上空的雨云搬家|赤道暖水区东移，强对流区会跟着移动吗？|把海温异常从冷位相调向暖位相，观察对流云团重心。|通常赤道太平洋西部暖、东部冷。厄尔尼诺期间中东部异常增暖，强对流区域常东移，拉尼娜期间东西差异常扩大。图中不代表一次具体事件。|从常态向厄尔尼诺发展，强对流区常往哪边移动？|向东|向西|总在北极上空|海温异常|拉尼娜|厄尔尼诺
把一束阳光分成三份|地表为什么收不到全部入射阳光？|逐渐增加云量，读取反射、空气吸收和地表吸收三个份额。|大气上界入射短波按 100 份计，部分返回太空，部分被大气吸收，余下部分被地表吸收。图中是假定收支，未计长波项。|图中反射 40 份、大气吸收 20 份，地表吸收几份？|40 份|60 份|80 份|反射条件|少云|多云
洞顶的钟乳石从哪里来|溶洞扩大时，为什么洞内又能长出石柱？|让滴水沉积过程向前推进，观察洞顶与洞底的两处增长。|含碳酸氢钙的水进入溶洞后，二氧化碳逸出可促使碳酸钙沉积。向下生长的是石钟乳，向上生长的是石笋，两者相连可成石柱。|洞底向上生长的沉积体叫什么？|石笋|石钟乳|落水洞|滴水沉积|开始沉积|上下相接
海岸社区的安全余量|同一场风暴叠加不同背景海平面，哪些地方会先受影响？|保持风暴增水不变，提高背景海平面，查看低地道路与房屋的相对位置。|本例固定风暴增水 0.80 m，道路、住宅地基、观景台分别高出初始平均海平面 1.10、1.70 和 2.80 m。平均海平面上升会抬高极端水位，增加低地受淹风险。图中为假设剖面，未考虑海堤、排水和波浪，不能用于实际预警。|相同风暴增水下，哪一处最先达到受淹条件？|海拔最低的连通道路|山顶房屋|较高的观景台|背景海平面变化|0 m|上升 1 m
山脊为何变成谷地|岩层的拱起一定会成为山峰吗？|推进差异侵蚀，对比拱顶高度和岩层弯曲方向。|背斜顶部常因张裂而易被侵蚀，有时逐渐形成低地。判断构造要看岩层形态和年龄，地表高低只能提供线索。|剥蚀后拱起的岩层上方出现谷地，构造叫什么？|背斜|向斜|断层|侵蚀过程|初始|强烈侵蚀
太阳钟与两座城市|同一时刻向东走，当地太阳时会提前还是落后？|固定 0° 经线地方时为 12 时，沿赤道移动观测站。|地球每 24 小时自转约 360°。每向东 15°，当地正午约提前 1 小时到来，同一时刻的地方时读数则增加 1 小时。这里比较的是地方时，未采用法定时区。|0° 经线为 12 时，东经 45° 的地方时是多少？|15 时|9 时|12 时 45 分|站点经度|西经 90°|东经 90°
从落叶往下挖一铲|土壤最上层和深处的颜色为何不同？|向下移动取样标尺，逐层辨认有机质、淀积物和母质。|示例森林土壤表层有机质丰富，颜色较深。水分向下迁移可使部分物质在下方淀积。成土母质、气候、生物、地形和时间都会影响剖面。|示例剖面中哪一层有机质更丰富？|腐殖质层|母质层|完整基岩|取样深度|地表|120 cm
山谷里的风为何会掉头|白天升温快的山坡，到夜晚会怎样？|从白天切换到夜晚，沿两侧山坡追踪空气运动。|白天山坡较同高度谷地上空气温高，空气沿坡上升形成谷风。夜晚坡面辐射冷却，较冷空气沿坡下沉形成山风。|夜间山坡冷却时，近坡面的空气通常向哪里流？|沿坡下沉|沿坡上升|只绕山顶旋转|坡面热状况|白天|夜晚
风如何穿过等压线|北半球的风为何有时几乎平行于等压线？|在平直等压线模型中逐渐增大摩擦，比较风向与等压线的夹角。|北半球自由大气在平直等压线附近可近似地转平衡。近地面摩擦使风速减小，地转偏向力随之减小，风斜穿等压线吹向低压一侧。|近地面风穿过等压线时偏向哪一侧？|低压侧|高压侧|永远完全平行|摩擦影响|可忽略|较强
雨落在草地还是广场|同样一场雨，为什么铺装后水更快流进排水沟？|提高不透水面积占比，比较地表径流与下渗的分配。|本例把 100 份降雨简化分成径流和下渗，忽略蒸发与暂存。铺装比例增加，下渗空间缩小，径流份额上升。数值为假设。|若下渗 35 份，按本例还剩多少份进入径流？|65 份|35 份|100 份|不透水面|全为草地|完全铺装
从赤道沿经线走到北极|纬度变化时，近地面风向在哪些地方发生转换？|把观测点向北推，跟踪三圈环流中的上升、下沉和近地面气流。|在理想年平均模型中，赤道和约 60° 附近气流上升，约 30° 和极地附近下沉。低纬、中纬、高纬环流相邻衔接，箭头画出南北分量。|北纬 30° 至 60° 之间主要是哪一风带？|盛行西风带|东北信风带|极地东风带|观测纬度|赤道|北极
`
    .trim()
    .split('\n')
    .map((line) => line.split('|'))
  const PI = Math.PI,
    R = PI / 180,
    TAU = 2 * PI,
    { sin, cos, round, abs, min, max } = Math
  const snow = '#143355',
    pale = '#536f8d',
    gold = '#bd5809',
    mint = '#00846d',
    blue = '#1061e1',
    warm = '#d54530',
    ink = '#1b3956',
    grid = '#a3bfde65'
  const scale = (a, b, x) => a + x * (b - a),
    limit = (x, a = 0, b = 1) => max(a, min(b, x)),
    curve = (a, b, f, n = 72) =>
      Array.from({ length: n + 1 }, (_, j) => {
        let x = scale(a, b, j / n)
        return [x, f(x)]
      })
  const deg = (x, lat = false) =>
    x === 0 ? '0°' : (lat ? (x < 0 ? '南纬' : '北纬') : x < 0 ? '西经' : '东经') + abs(x) + '°'
  // This file is also loaded directly from file: in the offline edition. All
  // indices here are local to these fifteen primary lessons, including hit tests.
  const fieldPlates=['basin','basin','planet sun','coast','storm cloud','sun cloud station','limestone station','flood storm','limestone','longitudes','profile','sun satellite valley','basin','grass paved storm','planet']
  const onRoute=(points,t)=>{
    const u=limit(t)*(points.length-1),j=min(points.length-2,Math.floor(u))
    return points[j].map((x,a)=>scale(x,points[j+1][a],u-j))
  }
  function touchField(i){
    const handle=(description,at,increment)=>({description,at,increment})
    const along=(a,b,title,step)=>handle(title,x=>(x-a)/(b-a),step)
    switch(i){
      case 0:return handle('拖动闸门旁的水位线，或横向调节出库流量',(x,y)=>y>=441?(x-139)/622:x<282?(303-y)/157:(x-262)/522,1/70)
      case 1:return handle('把河流中央的弯道向上拉，或拖动下方标尺',(x,y)=>y>439?(x-155)/590:(256-y)/126)
      case 2:return handle('向北或向南拖动直射点，在回归线之间取样',(x,y)=>.5+Math.asin(limit((253-y)/195,-1,1))/R/46.88)
      case 3:return handle('沿温度计上下拖动，比较近岸和外海水温',(x,y)=>y>447?(x-126)/648:(296-y)/174)
      case 4:return along(164,601,'把强对流云团拖向东太平洋')
      case 5:return along(135,765,'向右扩展云层，比较三路辐射',1/40)
      case 6:return handle('下拉中央石钟乳，或沿底部标尺推进沉积',(x,y)=>y>454?(x-135)/630:(y-215)/113)
      case 7:return handle('向上提起海面，观察道路、房屋和观景台',(x,y)=>y>447?(x-166)/568:(381-y)/104,1/100)
      case 8:return handle('向下侵蚀背斜拱顶，比较地表和内部岩层',(x,y)=>y>443?(x-140)/620:(y-102)/157)
      case 9:return along(120,780,'沿赤道移动观测站，比较两座太阳钟',1/180)
      case 10:return handle('在土层上选择取样深度，也可点右侧的层名',(x,y)=>{
        if(x>590){const j=limit(Math.floor((y-47)/84),0,4);return [5,23,52,85,111][j]/120}
        return (y-76)/360
      },1/120)
      case 11:return along(152,748,'移动日月交接的时间标记，观察坡风反转')
      case 12:return handle('向低压侧转动风向箭头，或拖动摩擦标尺',(x,y)=>y>420?(x-148)/604:Math.atan2(328-y,max(1,x-254))/.64)
      case 13:return along(56,844,'沿草地拖动铺装边界，比较径流与下渗',1/100)
      case 14:return along(107,793,'在经线上从赤道向北极移动',1/90)
    }
  }

  function draw(g, i, t, s, art={}, step=4, cover=false) {
    t = limit(t)
    s = s || 0
    g.lineCap = g.lineJoin = 'round'
    g.textBaseline = 'middle'
    const gradient = (y, b, ...colors) => {
      let q = g.createLinearGradient(0, y, 0, b)
      colors.forEach((c, k) => q.addColorStop(k / (colors.length - 1), c))
      return q
    }
    function path(points, color, w = 2, fill, close = false) {
      g.beginPath()
      points.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y)))
      if (close) g.closePath()
      if (fill) {
        g.fillStyle = fill
        g.fill()
      }
      if (color) {
        g.lineWidth = w
        g.strokeStyle = color
        g.stroke()
      }
    }
    const line = (x, y, X, Y, c = pale, w = 2) =>
        path(
          [
            [x, y],
            [X, Y],
          ],
          c,
          w,
        ),
      poly = (pts, c, b = null, w = 2) => path(pts, b, w, c, true)
    function box(x, y, w, h, c, r = 0, b = null) {
      g.beginPath()
      g.roundRect(x, y, w, h, r)
      g.fillStyle = c
      g.fill()
      if (b) {
        g.strokeStyle = b
        g.lineWidth = 1.4
        g.stroke()
      }
    }
    function oval(x, y, rx, ry, c, b, w = 2, a = 0) {
      g.beginPath()
      g.ellipse(x, y, rx, ry, a, 0, TAU)
      if (c) {
        g.fillStyle = c
        g.fill()
      }
      if (b) {
        g.strokeStyle = b
        g.lineWidth = w
        g.stroke()
      }
    }
    const dot = (x, y, r, c, b, w = 2) => oval(x, y, r, r, c, b, w)
    const dash = (fn) => {
      g.setLineDash([7, 8])
      fn()
      g.setLineDash([])
    }
    function glow(x, y, r, c) {
      let q = g.createRadialGradient(x, y, 0, x, y, r)
      q.addColorStop(0, c + '9c')
      q.addColorStop(1, c + '00')
      dot(x, y, r, q)
    }
    function arrow(x, y, X, Y, c = snow, w = 4) {
      let a = Math.atan2(Y - y, X - x),
        p = 11 + w * 1.3
      line(x, y, X - cos(a) * p * 0.6, Y - sin(a) * p * 0.6, c, w)
      poly(
        [
          [X, Y],
          [X - p * cos(a - 0.46), Y - p * sin(a - 0.46)],
          [X - p * cos(a + 0.46), Y - p * sin(a + 0.46)],
        ],
        c,
      )
    }
    function cloud(x, y, k = 1) {
      g.save()
      g.translate(x + sin(s * 0.58 + x) * 4, y)
      g.scale(k, k)
      let c = gradient(-36, 18, '#f9fdff', '#99c6e4')
      dot(-28, -1, 21, c)
      dot(2, -10, 30, c)
      dot(35, 0, 19, c)
      box(-43, -2, 88, 22, c, 10)
      g.restore()
    }
    function rain(x, y, h, n, w) {
      for (let j = 0; j < n; j++) {
        let Y = y + ((j * 0.618 + s * 0.83) % 1) * h,
          X = x + ((((j * 31) % n) + 0.5) * w) / n
        line(X, Y, X - 4, Y + 11, '#267accac', 3)
      }
    }
    function globe(x, y, r) {
      glow(x, y, r * 1.24, blue)
      let q = g.createRadialGradient(x - r * 0.3, y - r * 0.4, 0, x, y, r)
      q.addColorStop(0, '#3bb8dd')
      q.addColorStop(1, '#144485')
      dot(x, y, r, q, '#85e4ff', 2)
      g.save()
      g.clip()
      for (let a of [-0.66, 0, 0.66])
        oval(x, y + r * a, r * Math.sqrt(1 - a * a), r * 0.08, null, '#b7ebff79', 1.5)
      for (let d of [0.4, 0.8]) oval(x, y, r * d, r, null, '#b7ebff79', 1.5)
      g.restore()
    }
    function plate(name,x=0,y=0,w=900,h=520,opacity=1){
      const bitmap=art['relief-'+name]
      if(!bitmap)return false
      g.save();g.globalAlpha*=limit(opacity);g.drawImage(bitmap,x,y,w,h);g.restore()
      return true
    }
    function air(c='#c7e8fa',deep='#edf6fa',h=395){
      box(56,24,788,h,gradient(24,24+h,'#ffffff',c,deep),5)
    }
    function weather(x,y,width,dark=false,opacity=1){
      const w=width,h=width*(dark?.398:.451)
      if(!plate(dark?'storm':'cloud',x-w/2+sin(s*.34+x)*3,y-h/2,w,h,opacity))cloud(x,y,width/135)
    }
    function pin(x,y,c='#ff8128'){
      dot(x,y,18,c+'43');dot(x,y,10.5,c,'#fff',3);dot(x-1.8,y-2.7,3,'#fff9')
    }
    function text(value,x,y,c=snow,size=22,alignment='center',weight=590,w=418,edge=true){
      if(cover)return
      g.save();g.font=`${weight} ${size}px -apple-system,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif`;g.textAlign=alignment
      if(edge){g.lineWidth=5;g.strokeStyle='#fffffff5';g.strokeText(value,x,y,w)}
      g.fillStyle=c;g.fillText(value,x,y,w);g.restore()
    }
    function notation(name,value,x,y,c=snow,align='center'){
      text(name,x,y,pale,18,align,540);text(value,x,y+32,c,28,align,660)
    }
    function rail(a,b,y,value=t,c='#1167da'){
      if(cover)return
      line(a,y,b,y,'#d8e4ed',5);if(value>0)line(a,y,scale(a,b,value),y,c,5)
      dot(scale(a,b,value),y,10,c,'#fff',3)
    }
    function travel(points,c,width=5,strength=1){
      if(strength<=0)return
      g.save();g.globalAlpha=limit(strength*2+.32)
      path(points,'#ffffffd9',width+4);path(points,c,width)
      const end=points.at(-1),back=points.at(-2)
      arrow(...back,...end,c,width)
      for(let j=0;j<4;j++)dot(...onRoute(points,(j*.25+s*.22*strength)%1),width*.42,'#fff')
      g.restore()
    }
    if (i === 0) {
      const out=round(15+70*t),amount=50-out,height=303-157*t,v=1+2*t
      const state=amount>0?'淤积':amount<0?'冲刷':'进出相等'
      g.save();g.beginPath();g.rect(56,98,788,316);g.clip()
      plate('basin',56,36,788,448,.65)
      const bed=x=>335+amount*-1.27*Math.exp(-(((x-547)/175)**2))+3*sin(x*.034)+2*cos(x*.067)
      poly([[56,145],[212,145],[224,227],[844,227],[844,415],[56,415]],gradient(144,368,'#83d6ef','#169ec5','#125889'))
      const base=curve(56,844,bed)
      poly([...base,[844,418],[56,418]],gradient(313,414,'#d2af78','#945939'),'#9a6e4d')
      for(let j=0;j<3;j++)path(base.map(([x,y])=>[x,y+12+12*j]),'#493e264f',1.4)
      dash(()=>line(293,335,809,335,'#fff',2.5))
      for(let j=0;j<100;j++){
        const x=260+((j*.618+s*.143*v)%1)*593
        if(j>=out)continue
        const y=246+(bed(x)-253)*((j*.1912+.28)%1)**.69
        dot(x,y,2.23+(j%3)*.84,'#ffd396')
      }
      for(let j=0;j<29;j++){
        const x=66+((j*.637+s*.062)%1)*132,y=246+75*(j*.483%1)
        dot(x,y,3,'#ffd59e')
      }
      for(let j=0;j<10;j++){
        const x=237+((j*.73+s*.175*v)%1)*585,y=230+j%3*5
        line(x,y,x+15+8*v,y,'#e7fcffc5',2.7)
      }
      const wall=g.createLinearGradient(179,0,275,0)
      ;['#51697b','#c9d5dd','#90a2b1','#435464'].forEach((c,j)=>wall.addColorStop(j/3,c))
      poly([[184,102],[221,102],[266,366],[180,366]],wall,'#72889a')
      box(181,216,75,96,gradient(215,311,'#426e82','#168ac0','#105581'))
      box(178,height-117,64,117,wall,5,'#506476');for(let j=0;j<6;j++)line(184,height-13-17*j,235,height-13-17*j,'#536475',2)
      pin(210,height);travel([[285,193],[450+314*t,193]],'#116f99',4+4*t)
      g.restore()
      notation('每期来沙','50 份',155,29,snow);notation('河床收支',(amount>0?'+':'')+amount+'  ·  '+state,450,29,amount>0?gold:blue);notation('每期出沙',out+' 份',744,29,mint)
      text('初始河床',727,360,snow,18);text('小',108,467,pale,20);rail(139,761,467);text('大',793,467,pale,20)
      return `${!amount?state:'河床'+state} · 出沙 ${out} 份 · 收支 ${amount>0?'+':''}${amount}`
    }
    if (i === 1) {
      const phase=x=>(x-450)*.00833,mid=x=>256-126*t*cos(phase(x)),main=x=>mid(x)-33*t*cos(phase(x))
      const frame=curve(29,870,mid,151)
      g.save();g.beginPath();g.roundRect(56,42,788,389,8);g.clip()
      plate('basin',56,35,788,450)
      path(frame,'#86552d88',135);path(frame,'#dfc086',126);path(frame,'#f0dfac',119)
      path(frame,'#59c1c7',108);path(frame,'#199cb4',87);path(frame,'#08799f',66)
      for(let j=-1;j<=1;j++){
        const a=450+Math.PI/.00833*j,dir=j?-1:1
        const beach=u=>mid(u)+dir*(52-32*t*Math.exp(-(((u-a)/101)**2)))
        const sand=curve(a-177,a+177,beach).concat(curve(a+177,a-177,x=>mid(x)+dir*58))
        poly(sand,'#e8ce96');path(curve(a-177,a+177,beach),'#feeabe',3.7)
        for(let k=0;k<53;k++){
          const x=a+117*sin(k*4.88),y=scale(beach(x),mid(x)+dir*57,(k*.618)%1)
          dot(x,y,1.5,'#ae8c5c')
        }
      }
      const current=curve(56,844,main,127)
      path(current,'#e7fbff93',2.1)
      for(let k=0;k<8;k++){
        const a=(k*.125+s*.093)%1
        arrow(...onRoute(current,a),...onRoute(current,a+.035),'#f0fcff',3)
      }
      for(let k=0;k<97;k++){
        const x=56+((k*.633+s*(.086+.069*(k%4)/4))%1)*787,b=(k%4-1.5)*12
        line(x,main(x)*.5+mid(x)*.5+b,x+7,main(x+7)*.5+mid(x+7)*.5+b,'#e1fdff91',1.9)
      }
      pin(450,mid(450));g.restore()
      if(t>.015){
        text('凹岸  ·  侵蚀',450,mid(450)-81,'#aa430e',22);text('凸岸  ·  堆积',450,mid(450)+86,mint,22)
      }else text('主流由左向右',450,141,snow,23)
      text('近直',107,473,pale,19);rail(155,745,473);text('弯曲',793,473,pale,19)
      return t<.015?'河道近直 · 主流由左向右':`弯曲程度 ${round(t*100)}% · 凹岸侵蚀，凸岸堆积`
    }
    if (i === 2) {
      const x=311,y=253,r=195,d=(t-.5)*46.88,Y=a=>y-r*sin(a*R)
      glow(x,y,231,'#5aace7')
      if(!plate('planet',x-r,y-r,2*r,2*r))globe(x,y,r)
      g.save();g.beginPath();g.arc(x,y,r-1.7,0,TAU);g.clip()
      const band=(a,b,c)=>box(x-r,Y(b),2*r,Y(a)-Y(b),c)
      for(const [a,b,c] of [[-90,-66.56,'#c7e5f8'],[-66.56,-23.44,'#60dc8b'],[-23.44,23.44,'#f5be60'],[23.44,66.56,'#60dc8b'],[66.56,90,'#c7e5f8']])band(a,b,c+'76')
      for(const a of [-66.56,-23.44,23.44,66.56])dash(()=>line(99,Y(a),517,Y(a),'#ffffffbb',2))
      dash(()=>line(x-r,y,x+r,y,'#fff',1.8));g.restore()
      const titles=['北寒带','北温带','热带','南温带','南寒带']
      const mid=[72,43,0,-43,-72]
      mid.forEach((a,j)=>{
        const q=a,X=x+r*cos(q*R),cy=Y(q),color=(j===2?'#bf5918':j%2?'#00725a':'#1363ae')
        const ey=89+81*j
        path([[X-15,cy],[532,cy],[579,ey],[617,ey]],'#7495a9',1.6);dot(X-14,cy,4,color,'#fff',1.5)
        text(titles[j],636,ey,color,23,'left')
      })
      glow(57,Y(d),48,'#ffd787');plate('sun',27,Y(d)-30,60,60);travel([[89,Y(d)],[x-r*cos(d*R),Y(d)]],'#e88310',4)
      pin(x-r*cos(d*R),Y(d));text('直射 '+deg(+d.toFixed(2),true),675,473,snow,22)
      return '太阳直射 '+deg(+d.toFixed(2),true)
    }
    if (i === 3) {
      const delta=+(10*t-5).toFixed(1),C=delta>0?'#c44e24':delta<0?'#125aae':'#087f85',water=18+delta
      air('#c7e4f5','#f7fbfa',396);plate('coast')
      const at=q=>296-17.4*(q-13)
      for(const [X,v,name,c]of [[577,water,'近岸',C],[757,18,'外海','#087f85']]){
        const y=at(v)
        const glass=g.createLinearGradient(X-17,0,X+17,0)
        ;['#466d88','#dbe6ec','#fff','#abc8d3','#7b9eb3'].forEach((k,j)=>glass.addColorStop(j/4,k))
        box(X-14,101,28,241,glass,14,'#728aa6');box(X-6,115,12,220,'#2947654f',6)
        box(X-5,y-4,10,341-y,c,5);dot(X,342,19,c,'#fff',4);dot(X-5,336,4,'#ffffff99')
        for(let j=13;j<=23;j++)line(X+17,at(j),X+(j===18?38:27),at(j),'#295476',j===18?3:1.5)
        text(name,X,38,pale,18);text(v.toFixed(1)+' ℃',X,73,c,26)
      }
      dash(()=>line(524,209,801,209,'#4676857f',1.7));pin(577,at(water),C)
      if(delta){
        const dir=delta>0?-1:1
        for(let n=0;n<3;n++){
          const x=544+48*n
          travel([[x,395],[x-5,420],[x+25,432]].map(([u,v])=>[u,414+dir*(v-414)]),delta>0?'#fa9f67':'#b2e6ff',3.8)
        }
      }
      notation('近岸相对外海',(delta>0?'+':'')+delta.toFixed(1)+' ℃',254,101,C)
      text(delta>0?'暖流经过  ·  海面偏暖':delta<0?'寒流经过  ·  海面偏冷':'同纬度  ·  水温相同',254,191,snow,22)
      text('寒流',89,482,blue,19);rail(126,774,482,t,C);text('暖流',814,482,warm,19)
      return '近岸温差 '+delta.toFixed(1)+' ℃ · 近岸 '+water.toFixed(1)+' ℃'
    }
    if (i === 4) {
      const X=164+t*437,west=409-87*t,east=264+92*t
      const base=x=>scale(west,east,(x-56)/788)
      const water=curve(56,844,x=>198+2.49*sin(x*.18+s)+1.32*sin(x*.079+3*s),174)
      air('#bfe2fb','#e3f9fc',215)
      poly([...water,[844,455],[56,455]],gradient(195,455,'#67d5e5','#2376a8','#133d6e'))
      poly([...water,[844,east],[56,west]],gradient(194,435,'#e87c42','#ffb771','#ffdfb0'))
      path(water,'#077aa4',2.1)
      const p=curve(56,844,base)
      path(p,'#ffffff77',14);path(p,'#d1fbff',4)
      for(let j=0;j<8;j++){
        const a=(j*.142+s*.134)%1,u=(j*.063+s*.073)%1
        path([[788-649*a,220+j*3],[772-661*a,220+j*3]],'#fff8',2.3)
        line(87+u*721,441-j*2,111+u*721,441-j*2,'#a1ddf566',2)
      }
      rain(X-92,143,46,24,172);weather(X,124,231,true);weather(X+52,98,182,false,.81)
      travel([[802,59],[230+234*t,59]],'#007f91',8-5*t)
      text('偏东信风',123,53,snow,21)
      travel([[751,420],[751,base(751)+27]],'#1163ba',8-5.5*t)
      text('温跃层',435,base(435),snow,22);pin(810,base(810))
      text('西部',153,255,'#853410',21);text('东部',753,255,'#853410',21)
      text('东部冷水上涌',630,419,'#fff',19,'center',560,174,false)
      rail(164,601,482);text('拉尼娜',104,482,blue,18);text('厄尔尼诺',678,482,gold,18);pin(X,144)
      return '强对流区偏向'+(t>.55?'中东部':'西部')
    }
    if (i === 5) {
      const reflect=round(15+40*t),taken=20,soil=100-reflect-taken
      air('#cfe6fb','#e8f7fb',352);plate('station',0,40,900,449)
      const sunX=157
      glow(sunX,84,91,'#ffc547');plate('sun',100,27,114,114)
      const vector=(x,y,X,Y,w,c)=>{
        const theta=Math.atan2(Y-y,X-x),len=Math.hypot(Y-y,X-x),r=w*.48+6
        g.save();g.translate(x,y);g.rotate(theta)
        const q=g.createLinearGradient(0,-w/2,0,w/2)
        ;[c+'75',c,c+'be'].forEach((v,n)=>q.addColorStop(n/2,v))
        poly([[0,-w/2],[len-r*1.3,-w/2],[len-r*1.3,-r],[len,0],[len-r*1.3,r],[len-r*1.3,w/2],[0,w/2]],q,'#fff',1.7)
        for(let i=0;i<4;i++){
          const x=((i/4+s*.246)%1)*(len-r*1.4)
          line(x,0,x+6,0,'#ffffffc4',2.4)
        }
        g.restore()
      }
      vector(203,113,361,199,49,'#efa31e');vector(435,184,640,58,.49*reflect,'#247bc4')
      vector(450,202,607,202,.49*taken,'#ae4c87');vector(393,226,518,342,.49*soil,'#ce5b1a')
      weather(393,206,120+176*t,false,.95)
      text('入射 100 份',345,75,snow,22);text('反射 '+reflect+' 份',729,57,blue,22)
      text('大气吸收 '+taken+' 份',718,203,'#973863',22);text('地表吸收 '+soil+' 份',639,325,'#954211',22)
      rail(135,765,477);text('少云',94,477,pale,19);text('多云',807,477,pale,19)
      return `反射 ${reflect} 份 · 大气吸收 ${taken} 份 · 地表吸收 ${soil} 份`
    }
    if (i === 6) {
      const extent=1
      air('#d8edfa','#fdfefe',115)
      // Crop a real render of the undulating surface to make space for the section.
      g.save();g.beginPath();g.rect(56,16,788,164);g.clip()
      plate('station',0,-141,900,413);g.restore()
      if(!plate('limestone',56,157,788,302))box(56,157,788,302,'#7f7067')
      const a=428-290*extent,b=452+295*extent
      const roundSide=x=>Math.sqrt(max(0,1-((2*x-a-b)/(b-a))**8))
      const roof=x=>309-(7+93*extent*(.96+.054*sin(x*.059)+.046*cos(x*.179)))*roundSide(x)
      const floor=x=>309+(7+94*extent*(.92+.04*sin(x*.069)+.025*cos(x*.203)))*roundSide(x)
      const hollow=curve(a,b,roof,126).concat(curve(b,a,floor,126))
      poly(hollow,gradient(210,419,'#13253b','#20394b','#102740'),'#53483a',3)
      const lengths=[.33,.52,.42,1,.69,.36,.27]
        for(let j=0;j<7;j++){
          const x=219+j*77,top=roof(x),bottom=floor(x),h=(bottom-top)*t*lengths[j],w=(15+j%2*13)*Math.sqrt(t),peak=top+.61*h,base=bottom-.39*h
          if(h>.4){
            const rock=g.createLinearGradient(x-w,0,x+w,0);['#6a5544','#b78f63','#ffdeb1','#cc985f','#675449'].forEach((col,i)=>rock.addColorStop(i/4,col))
            poly([[x-w,top-6],[x-w*.48,top+.15*h],[x-2,peak],[x+2,peak],[x+w*.4,top+.17*h],[x+w,top-4]],rock)
            poly([[x-1.15*w,bottom+2],[x-.71*w,bottom-.14*h],[x-5,base+4],[x+1,base],[x+6,base+4],[x+w*.68,bottom-.15*h],[x+w,bottom+1]],rock)
          }
          if(peak+8<base)oval(x,peak+3+(base-peak-6)*((j*.681+s*.815)%1),2.3,3.8,'#7be3ff')
        }
        text('石钟乳  ↓',280,243,'#fff5e0',21,'center',570,140,false)
        text('石笋  ↑',603,368,'#ffefde',21,'center',570,140,false)
        if(t>.985)text('石柱',450,309,snow,22)
      pin(450,scale(roof(450),floor(450),.61*t))
      rail(135,765,489)
      return `沉积进程 ${round(t*100)}% · ${t>=1?'上下相接成石柱':'石钟乳向下，石笋向上'}`
    }
    if (i === 7) {
      // A common vertical datum for all locations. Fixed 0.80 m surge and a
      // 0–1 m background rise. Only terrain connected to the shoreline floods.
      const rise=round(t*100),Y=381-1.04*rise,where=rise>=90?2:rise>=30?1:0
      const edge=where===0?305+rise*1.27:where===1?430+1.3*(rise-30):609+1.14*(rise-90)
      air('#d9e8f7','#edf5f8',382);plate('flood')
      weather(179,199,243,true,.81);rain(92,235,61,39,196)
      g.save();g.beginPath();g.rect(56,225,788,220);g.clip()
      const surface=curve(56,edge,x=>Y+1.24*sin(x*.23+s*2.33)+1.45*sin(.092*x+s*.78),145)
      const shore=[[56,428],[246,425],[342,351],[430,351],[508,288],[609,288],[698,203]].filter(([x])=>x<edge)
      poly([...surface,...shore.reverse()],gradient(Y,430,'#62cee7cc','#137aaada','#0c5381ec'))
      path(surface,'#fff',4.8);path(surface,'#0b8abc',2.7)
      for(let n=0;n<52;n++){
        const x=57+((n*.622+s*.07)%1)*(edge-56),h=Y+((n*.41+.023*s)%1)*(421-Y)
        if(x+16<min(243,edge)||x+16<edge-(h-Y)*1.28&&((x+16<331&&h>352)||(x>441&&h<348)))line(x,h,x+14,h,'#d6faff7a',2)
      }
      g.restore()
      pin(167,Y);dash(()=>line(56,381,302,381,'#25578090',1.6))
      for(const [x,y,n,z] of [[387,350,'低地道路',30],[557,288,'住宅地基',90],[744,174,'观景台',200]]){
        const touched=rise>=z,c=touched?'#ac3c0b':'#135a49'
        dot(x,y,5,touched?'#ee6032':'#07936e','#fff',2)
        text(n,x,y+28,c,20);text((.8+z/100).toFixed(2)+' m',x,y+54,c,19)
      }
      notation('风暴水位',(.8+rise/100).toFixed(2)+' m',172,54,blue)
      text(['道路仍高于水面','水位抵达道路','住宅地基也达到受淹条件'][where],499,67,where?gold:mint,22)
      rail(166,734,480);text('+0 m',117,480,pale,19);text('+1 m',790,480,pale,19)
      return `背景上升 ${(rise/100).toFixed(2)} m · 风暴水位 ${(.8+rise/100).toFixed(2)} m · ${['未达道路','达到道路','达到住宅'][where]}`
    }
    if (i === 8) {
      const hues=['#769d69','#dabb88','#ba8262','#9bd2df','#6b7e9b','#b36c54','#e0c49a']
      const bed=(x,j)=>193+33*j-91*cos((x-450)*.012),wear=x=>102+157*t*Math.exp(-(((x-450)/113)**2))
      const y=(x,j)=>max(bed(x,j),wear(x)),edge=x=>y(x,0)
      air('#deecfd','#fff',180)
      g.save();g.beginPath();g.rect(56,52,788,375);g.clip()
      for(let j=hues.length-1;j>=0;j--){
        const shape=curve(56,844,x=>y(x,j),122).concat(curve(844,56,x=>j===6?431:y(x,j+1),122))
        poly(shape,hues[j],'#5c382860',1.2);g.save();g.clip();plate('limestone',54,83,792,365,.24);g.restore()
      }
      path(curve(56,844,edge,122),'#3c7756',3.5)
      dash(()=>path(curve(56,844,x=>bed(x,0),118),'#627b96',2.8));g.restore()
      if(t>.23)travel([[450,108],[450,edge(450)-5]],'#d16a22',4)
      text('原地表',450,65,pale,20);pin(450,edge(450))
      text('背斜核部',450,298,snow,20);text(t>.23?'观察岩层弯曲方向':'初始拱起',157,118,snow,21)
      rail(140,760,472);text('初始',97,472,pale,19);text('剥蚀',802,472,pale,19)
      return '剥蚀 '+round(100*t)+'% · '+(t>.55?'沿出露岩层判断构造':'观察拱顶逐渐降低')
    }
    if (i === 9) {
      const L=round(180*t)-90,X=450+330*L/90,when=720+4*L
      const hm=q=>String(Math.floor(q/60)).padStart(2,'0')+':'+String(q%60).padStart(2,'0')
      function clock(x,time,color){
        const y=116
        dot(x,y,90,'#f6faff','#c9d8e1',1.7);dot(x,y,82,'white','#d8e6f2',1.4)
        const circle=(j,r)=>[x+r*sin(TAU*j),y-r*cos(TAU*j)]
        for(let j=0;j<60;j++)line(...circle(j/60,j%5?72:66),...circle(j/60,75),j%5?'#92a2b2':'#283f59',j%5?1:3.3)
        for(let j=0;j<4;j++)text(String(j===0?12:j*3),...circle(j/4,54),snow,16)
        line(x,y,...circle(time/720,38),snow,6);line(x,y,...circle(time/60,60),color,3.5);dot(x,y,5,color,'#fff',1.4)
      }
      clock(212,720,blue);clock(687,when,gold)
      text('0°  ·  12:00',212,231,blue,23);text(deg(L)+'  ·  '+hm(when),687,231,gold,23)
      text(!L?'地方时相同':`往${L>0?'东':'西'} ${abs(L)}°`,450,91,snow,23)
      text(!L?'两站重合':`${L>0?'＋':'−'} ${abs(L)*4} 分钟`,450,132,blue,26)
      g.save();g.beginPath();g.roundRect(70,261,760,184,6);g.clip()
      if(!plate('longitudes',450-110*330/90,78,220*330/90,550))box(70,261,760,184,'#bde8fc')
      for(let n=-6;n<=6;n++)line(450+55*n,261,450+55*n,445,n?'#fff9':'#0c60ca',n?1.45:3.3)
      line(70,353,830,353,'#fff',5);line(70,353,830,353,'#09584b',2.8)
      line(X,261,X,445,'#fff',6);line(X,261,X,445,'#c34e10',3)
      if(abs(L)>7)travel([[450,386],[X,386]],L<0?'#2169c2':'#ba510d',3)
      pin(450,353,'#0076dc');pin(X,353);g.restore()
      for(let j=-3;j<=3;j++)text(deg(30*j),450+110*j,477,j?pale:blue,18)
      return `地方时 ${hm(when)} · ${!L?'与 0° 经线相同':(L>0?'比原点多 ':'比原点少 ')+4*abs(L)+' 分钟'}`
    }
    if (i === 10) {
      const z=round(120*t),h=[0,10,37,68,103,120],names=['枯落物层','腐殖质层','淀积层','母质层','基岩']
      const tags=['残叶和细枝','有机质积累','物质向下迁移后富集','未完全风化的碎石','较完整的岩石']
      const Y=76+3*z,idx=h.slice(1,5).filter(v=>z>=v).length
      const photo=plate('profile',105,20,477,416)
      for(let j=0;j<5;j++){
        const a=76+3*h[j],b=76+3*h[j+1],active=idx===j,y=89+84*j,c=active?'#b04a0b':pale
        if(!photo)box(105,a,477,b-a,['#bd9754','#644637','#b5774a','#a98d77','#728099'][j])
        if(!active)box(105,a,477,b-a,'#192b3925')
        if(j>0)dash(()=>line(105,a,581,a,'#fff7',1.6))
        path([[544,(a+b)/2],[591,(a+b)/2],[620,y],[642,y]],active?'#ee7c29':'#8fa8bd',active?3:1.5)
        dot(544,(a+b)/2,4,active?'#fa8129':'#fff')
        text(names[j],655,y,active?c:snow,active?25:21,'left',active?700:570)
        text(tags[j],655,y+30,c,17,'left',540)
      }
      for(let j=0;j<=24;j++){
        const v=76+15*j
        line(j%4?93:83,v,104,v,j%4?'#91a6b2':snow,1.75)
        if(j%4===0)text(String(5*j),74,v,pale,17,'right')
      }
      line(105,Y,582,Y,'#fff',5);line(105,Y,582,Y,'#ed7724',2.6);pin(307,Y)
      text('取样深度  '+z+' cm',312,476,snow,24)
      return z+' cm · '+names[idx]+' · '+tags[idx]
    }
    if (i === 11) {
      const night=t>.5,v=abs(1-2*t),c=night?'#1978ce':'#c34d1f',X=152+596*t
      air('#bce3f8','#fff9e6',376)
      const dusk=limit(1-v*1.8)
      box(56,24,788,376,gradient(24,387,`rgba(248,185,139,${dusk*.49})`,`rgba(255,140,81,${dusk*.91})`))
      g.save();g.globalAlpha=limit((t-.28)/.72)
      box(56,24,788,376,gradient(24,400,'#11294c','#344670','#799db9'))
      for(let j=0;j<109;j++)dot(64+771*(j*.3829%1),33+211*(j*.5681%1),j%6?.76:1.48,'#ffffffce')
      g.restore()
      const orbY=94+177*(1-v**1.3),orbX=night?450+113*(1-v):450-113*(1-v)
      g.save();g.globalAlpha=limit(v*5);glow(orbX,orbY,63,night?'#ceddea':'#ffbc5c')
      plate(night?'satellite':'sun',orbX-32,orbY-32,64,64);g.restore()
      plate('valley');g.save();g.globalAlpha=.55*limit((t-.32)/.68);g.beginPath()
      const ridge=[[56,126],[97,167],[246,199],[324,242],[431,322],[487,322],[699,181],[839,145]]
      poly([...ridge,[844,460],[56,460]],gradient(150,461,'#163868','#11234d'));g.restore()
      if(v>.015){
        for(const side of [-1,1]){
          const points=[[59,308],[79,290],[139,235],[217,177],[323,106]].map(([x,y])=>[450+x*side,y])
          travel(night?points.reverse():points,c,3.25+3.1*v,v)
        }
      }
      text(v<=.015?'温差接近零':night?'夜间  ·  山风':'白天  ·  谷风',450,44,night?'#13375a':gold,24)
      text(v<=.015?'山谷风微弱':night?'冷空气沿坡下沉':'暖空气沿坡上升',450,366,snow,22)
      text('白天',107,488,pale,18);rail(152,748,488,t,c);text('夜晚',791,488,pale,18)
      return v<=.015?'昼夜交替 · 坡风暂时减弱':night?'夜晚 · 沿坡下沉':'白天 · 沿坡上升'
    }
    if (i === 12) {
      // Linear drag equilibrium. In the north, a rightward wind curves towards
      // its right. Drag increases the cross-isobar component towards low pressure.
      const a=t*.64,B=431*cos(a),p=[254,328],x=p[0]+B*cos(a),y=p[1]-B*sin(a)
      g.save();g.beginPath();g.roundRect(139,35,705,372,8);g.clip()
      plate('basin',139,17,705,409,.25);box(139,35,705,372,gradient(35,407,'#c7e9f598','#f5f5eb66','#ffe0af88'))
      for(let j=0;j<6;j++)line(139,68+65*j,844,68+65*j,'#50779075',1.8)
      if(t>0){
        const points=curve(0,1,u=>u).map(([u])=>[254+143*cos(u*a),328-143*sin(u*a)])
        poly([p,...points],'#f7992c40');path(points,'#bc6d16',2.7)
      }
      travel([p,[254,92]],blue,5);travel([p,[x,y]],'#dd5f15',6);pin(x,y);dot(...p,7,snow,'#fff',2)
      g.restore()
      for(let j=0;j<6;j++)text((996+4*j)+' hPa',120,68+65*j,pale,17,'right')
      text('低压侧',754,68,'#075a9f',20);text('高压侧',754,393,gold,20)
      text('气压梯度力',338,110,blue,20);text('风向',x+32,y-13,'#a64710',21,'left')
      text('夹角  '+round(a/R)+'°',441,366,snow,23)
      rail(148,752,466);text('无摩擦',94,466,pale,19);text('较强',806,466,pale,19)
      return '示意夹角 '+round(a/R)+'° · 上方为低压'
    }
    if (i === 13) {
      const flow=round(20+70*t),soak=100-flow,X=56+t*788,Y=268+.099*(X-56)
      air('#b8dced','#f1f8fa',308)
      g.save();g.beginPath();g.rect(56,99,788,287);g.clip()
      for(let j=0;j<128;j++){
        const x=66+(j*.6180339%1)*770,y=124+((s*1.09+j*.391)%1)*(129+.098*(x-56))
        line(x,y,x-2,y+10,'#3276b5b7',2)
      }
      g.restore()
      for(let j=0;j<4;j++)weather(213+155*j,112,269,true,.96)
      g.save();g.beginPath();g.rect(56,198,788*t,258);g.clip();plate('paved');g.restore()
      g.save();g.beginPath();g.rect(X,198,844-X,258);g.clip();plate('grass');g.restore()
      travel([[86,286],[798,360]],'#076f9f',2.7+.108*flow,flow/91)
      if(soak>0){
        for(let j=0;j<8;j++){
          const x=96+j*96,y=292+.099*(x-56),power=x<X?.125:.95
          travel([[x,y],[x,y+43+31*power]],'#155dc8',1.8+3.3*power,power)
        }
      }
      line(X,Y-47,X,Y+68,'#fff',6);line(X,Y-47,X,Y+68,'#e76513',2.8);pin(X,Y)
      text('降水 100 份',450,34,snow,22)
      text('不透水面 '+round(100*t)+'%',243,191,snow,21);text('草地 '+(100-round(100*t))+'%',685,217,mint,21)
      const boundary=56+7.88*soak
      box(56,459,788,7,'#138698',3.5);box(56,459,7.88*soak,7,blue,3.5);dot(boundary,462,6,'#fff',blue,2)
      text('下渗 '+soak+' 份',56,490,blue,22,'left');text('地表径流 '+flow+' 份',844,490,'#067680',22,'right')
      return `地表径流占 ${flow}% · 下渗 ${soak} 份`
    }
    if (i === 14) {
      const phi=round(t*90),X=107+686*phi/90,stage=min(2,Math.floor(phi/30)),names=['东北信风带','盛行西风带','极地东风带']
      const xAt=q=>107+686*q/90,base=x=>341+((x-450)/73)**2
      const seam=curve(56,844,base)
      poly([...seam,[844,421],[56,421]],gradient(341,420,'#308bb7','#1c76a8','#224270'))
      g.save();g.clip();plate('planet',-577,342,2054,2054,.72);g.restore()
      air('#d4edfc','#f6fcff',314)
      path(seam,'#4c99bc',3.8)
      for(let j=0;j<3;j++){
        const a=xAt(j*30),b=xAt((j+1)*30),mid=(a+b)*.5,reverse=j%2,c=stage===j?'#067959':'#59829d'
        const stream=Array.from({length:87},(_,k)=>{
          const q=TAU*(k/86),u=cos(q),v=sin(q),smooth=x=>Math.sign(x)*abs(x)**.69
          return [mid+92*smooth(u),216+91*smooth(v)]
        })
        if(reverse)stream.reverse()
        poly(stream,stage===j?'#5ddcbc34':'#ffffff74',c+'87',2)
        for(const q of [.22,.72])travel([onRoute(stream,q-.074),onRoute(stream,q),onRoute(stream,q+.076)],c,4.5)
        for(let n=0;n<8;n++)dot(...onRoute(stream,(n/8+s*.134)%1),3,c)
        text(names[j],mid,220,c,21);text(['低纬环流','中纬环流','高纬环流'][j],mid,267,c,17)
      }
      for(let j=0;j<=3;j++){
        const x=xAt(j*30),up=j%2===0,c=up?'#c8551a':'#1768c8'
        travel(up?[[x,318],[x,85]]:[[x,85],[x,318]],c,4.2)
        text(up?'上升':'下沉',x,52,c,22);text(j?j*30+'°N':'赤道',x,394,'#fff',19,'center',590,136,false)
      }
      dash(()=>line(X,330,X,456,'#d98010',2.8));pin(X,base(X));rail(107,793,458,phi/90)
      const reading=phi%30?names[stage]:['赤道低压带','副热带高压带','副极地低压带','极地高压带'][phi/30]
      text((!phi?'赤道':'北纬 '+phi+'°')+'  ·  '+reading,450,492,snow,22)
      return `北纬 ${phi}° · ${reading} · 仅示南北分量`
    }
  }
  draw.assets=i=>(fieldPlates[i]?.split(' ')||[]).map(name=>'relief-'+name)
  draw.surface=touchField
  draw.cover=(g,i,t,s,art)=>{draw(g,i,t,s,art,4,true);return true}
  window.OrbitSubject('geoPlus', rows, draw)
})()
