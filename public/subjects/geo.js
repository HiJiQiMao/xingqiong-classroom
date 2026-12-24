// Original schematic diagrams. Station observations and local data are illustrative.
;(() => {
  const rows = `
沿北纬三十度读坐标|同一条纬线上的两个地点，怎样区分位置？|沿北纬 30° 移动定位点，观察它穿过本初子午线时经度的变化。|纬度表示离赤道的角距离，经度从本初子午线向东西两侧量起。经纬线的交点才能唯一确定这里的地点。|沿北纬 30° 向东越过 0° 经线，哪个读数改变？|经度|纬度|所在半球由北变南|观测点经度|西经 60°|东经 60°
把地轴带着走|地球走到轨道另一侧，北极还朝着原来的方向吗？|从春分转到夏至，再转到冬至，比较北端与太阳的位置。|一年内地轴在空间中的指向近似不变。公转改变了南北半球朝向太阳的程度，两半球因此季节相反。图中轨道和天体未按比例绘制。|北半球最倾向太阳的节气是？|夏至|冬至|秋分|公转进度|春分|次年春分
从山脚挑一条缓坡|走到同一高度，为什么两侧的路程差这么远？|把取样高度从山脚推向山顶，比较山体两侧的等高线间隔。|等高距相同的地图上，等高线越密，走同样的水平距离升得越多，坡度越大。图中每条闭合线表示一个海拔值。|从哪一侧登上图中的山更平缓？|西侧|东侧|两侧一样|取样海拔|100 m|500 m
海滩上的两只温度计|沙和水吸收相同热量时会升高相同的温度吗？|增加吸收的热量，比较等质量沙和水的升温幅度。|忽略散热，温升等于吸热量除以质量和比热容的乘积。示例各取 1 kg，水与沙的比热容分别取 4.2 和 0.84 kJ/(kg·℃)。|吸热量相等时，示例中沙的温升是水的几倍？|5 倍|2 倍|相同|各自吸热|0 kJ|21 kJ
一座小城的冷暖曲线|怎样从一排月份中读出年温差？|沿横轴逐月取样，先找最高点，再找最低点。|气温年较差是最高月均温和最低月均温的差。示例站 7 月为 27 ℃，1 月为 −3 ℃，跨过零线时要注意负号。|这座小城的气温年较差是多少？|30 ℃|24 ℃|27 ℃|月份|1 月|12 月
雨季集中在哪几个月|一根高柱能代表一整年的降水吗？|从 1 月移到 12 月，比较本月柱高和累计降水。|柱高代表本月降水量，年降水量需要把十二个月的降水量相加。图中为虚构观测站的月总量。|示例中降水最多的月份是？|7 月|1 月|12 月|月份|1 月|12 月
地图上的救援路线|图上向右上方走，实际离营地有多远？|沿直线移动队员，对照指北针和比例尺读距离。|示意图上北下南。路线向东北，按 1∶50 000 的比例尺，图上 1 cm 对应实地 0.5 km。屏幕缩放后以图内标尺为准。|图上距离 6 cm 对应的实地直线距离是多少？|3 km|30 km|0.3 km|图上距离|0 cm|10 cm
从雪峰走向海岸|沿一条简化的东西剖面，河水总体会流向哪里？|将标记从高原移到平原，留意跨越两次明显落差时的高度。|我国地势总体西高东低，分为三级阶梯。沿途也有山地与盆地，局地河流可转向。剖面只表达大势。|地势的大尺度倾斜让许多大河总体流向哪里？|东部海洋|西部高原|北部高山|剖面位置|西部内陆|东部海岸
水流穿过窄门|同一股水穿过变窄的河道会怎样？|缩小水流宽度，比较漂浮点通过中央窄段的速度。|假定水深 2 m、流量 400 m³/s 不变，平均流速等于流量除以过水断面面积。流速增加通常有利于输沙，实际还要看泥沙粒径和供给。|宽度减半且水深不变，平均流速怎样变化？|增至两倍|变成一半|不变|河道宽度|100 m|25 m
把一年刻成二十四格|相邻节气在黄道上相距多少度？|转动节气盘，找出春分到夏至之间的刻度数。|以太阳视黄经 0° 为春分，之后每增加 15° 到下一个节气。地球公转速度有变化，两个节气间的天数并非严格相同。|太阳视黄经增加 90° 跨过几个节气间隔？|6 个|4 个|12 个|太阳视黄经|0°|345°
一场雨冲走多少土|同样的坡度和雨强，裸坡与草坡的径流有何差别？|增加坡面植被，观察雨滴到达地面后带走的土粒。|植被截留降雨，枯落物减弱雨滴打击，根系有助于固土。示意颗粒用于比较侵蚀趋势，不能换算为实测泥沙量。|其他条件相同，哪种坡面更容易被雨水冲刷？|裸露坡面|草木覆盖的坡面|有枯落物的林地|植被覆盖|裸坡|草木茂盛
北纬四十度的白昼|白昼变长时，正午的太阳会怎样变化？|调节太阳直射纬度，比较日出和日落之间的金色弧段与正午太阳高度。|北纬 40° 的正午太阳高度为 90° 减去当地纬度与直射纬度差的绝对值。示意采用球形地球，忽略大气折射与地形遮挡。|直射赤道时，北纬 40° 的正午太阳高度是多少？|50°|40°|90°|直射纬度|南纬 23.44°|北纬 23.44°
一颗砂粒的漫长旅行|砂粒变成岩石后，还能再成为岩浆吗？|跟随亮点，从岩石破碎一路读到熔融和冷却。|岩石可风化剥蚀形成碎屑，经搬运、沉积和成岩形成沉积岩。岩石可发生变质或熔融，岩浆冷凝形成岩浆岩。图中仅展示一种路径。|岩浆变成岩浆岩需要经历什么？|冷却凝固|搬运沉积|继续熔融|追踪物质|岩浆岩|再成岩浆岩
海沟与山链的邻座关系|海底为什么会在大陆边缘突然下陷？|推进海洋板块，观察倾斜的板片、海沟和大陆侧山链。|大洋板块向大陆板块下方俯冲，交界处形成深海沟，大陆一侧常出现火山山链。剖面压缩了时间和空间尺度。|图中哪一部分向下俯冲？|大洋板块|整个大陆板块|两侧同时上拱|汇聚过程|初始|持续俯冲
读出岩层的弯曲|把岩层挤弯，怎样根据岩层年龄找背斜？|逐步增加挤压，沿中央拱起处从下向上读岩层颜色。|在未倒转的正常岩层中，背斜核部较老，两翼较新，向斜核部较新。侵蚀能改变地表起伏，判断时还需看岩层。|正常向斜的核部与两翼相比怎样？|较新|较老|年龄必相同|挤压程度|平直|明显褶皱
追踪被错开的标志层|岩层只有裂缝就能称作断层吗？|让右侧岩块沿倾斜界面下移，追踪同一条浅色岩层。|岩体沿破裂面出现明显相对位移才构成断层。这里的断层面向右下方倾斜，右侧上盘相对下移，是正断层。|判断出现断层的关键证据是？|同一岩层沿断面发生错移|岩石颜色有变化|岩体表面存在风化纹|相对位移|未错动|上盘下移
河谷从窄缝到宽底|下切减弱而侧蚀增强，剖面会怎样变化？|让河谷从陡窄过渡到宽缓，寻找河漫滩可能形成的位置。|在适宜条件下，初期下蚀占优势，河谷窄而深。随侧蚀和堆积增强，谷底拓宽，可形成河漫滩。这是简化演化路径。|哪一种作用直接促进河谷横向展宽？|侧蚀|冰川堆积|只发生垂直下切|河谷阶段|下蚀为主|侧蚀增强
冷空气到站前后|观察站先遇到雨，还是先感到冷空气完全控制？|让冷锋向右经过站点，对照锋线、降水区与地面气团位置。|冷空气主动楔入暖空气下方，暖空气被抬升。典型冷锋的降水主要在锋线附近及锋后，过境后常降温。|图中推动锋面移动的是哪一股空气？|冷空气|暖空气|均不移动|冷锋位置|站点以西|站点以东
气压带跟着太阳一起走吗|北半球夏季，赤道低压带可能移到哪里？|在两种季节间切换，观察不同纬度气压带的整体偏移。|理想化的气压带随太阳直射点移动，北半球夏季整体偏北、冬季偏南。实际带状分布还受海陆与地形影响。|北半球冬季气压带大体向哪边移动？|南移|北移|原地不动|季节过渡|北半球冬季|北半球夏季
沿海机场的季节风向|一年中陆地和海洋哪一边升温更快？|从冬季推到夏季，比较海陆近地面气压和风向的变化。|简化东亚季风模型中，夏季大陆较热，海洋气压相对较高，近地面风从海洋吹向大陆。冬季情况相反。图示忽略偏转。|图中哪一季的风更容易把海上水汽带到陆地？|夏季|冬季|两季都吹向海洋|海陆温差|陆地较冷|陆地较热
漂流浮标的环海航程|北半球副热带大洋里的浮标会沿什么方向绕行？|让浮标经过大洋西岸和东岸，对照暖流和寒流的方向。|北半球副热带大洋环流通常呈顺时针。大洋西侧的暖流向高纬输送热量，东侧的寒流向较低纬度流动。|图中大洋西岸的暖流向哪里流？|向北|向南|垂直下沉|浮标航程|出发|返回起点
太平洋的倾斜温跃层|当赤道信风减弱，东部海水的冷源会怎样？|观察东太平洋温跃层深度和冷水上涌的变化。|常态下偏东信风使暖表水偏聚西部。信风减弱时，东部温跃层常变深，上涌冷水的降温作用减弱，有利于东部海面增暖。|厄尔尼诺发展时，东部温跃层通常怎样变化？|加深|变浅并露出海面|完全消失|偏东信风|强于常年|弱于常年
沿山路穿过四季|沿同一座山往上走，什么时候会越过林线？|提高观察点的海拔，比较温度估值与山坡植被带。|图中假设山麓气温 24 ℃，平均每升高 100 m 降低 0.6 ℃。实际植被带还受水分、坡向和纬度影响，图中的界线只代表示例山。|按给定递减率，升高 2 000 m 降温多少？|12 ℃|6 ℃|24 ℃|海拔|0 m|5 000 m
旋转的地面气流|北半球的低压中心，是向外送风还是吸引气流？|将中心由低压调到高压，跟踪近地面气流的旋向和进出。|受气压梯度力、地转偏向力及摩擦等影响，北半球近地面低压周围气流逆时针辐合，高压周围顺时针辐散。|北半球近地面反气旋具有怎样的气流？|顺时针辐散|逆时针辐散|顺时针辐合|中心气压|相对低压|相对高压
水沿着石灰岩裂隙走|地下暗河的通道从哪里开始？|推进溶蚀过程，看细小裂隙怎样连成地下通道。|含二氧化碳的水可溶蚀石灰岩。长期作用下裂隙加宽，可形成溶洞与地下水道。图中地表和地下通道仅作示意。|裂隙不断扩大主要依靠哪一过程？|流水溶蚀|风力搬运|岩浆凝固|溶蚀历程|细小裂隙|连通洞穴
跟踪一滴越海的水|海面蒸发的水，怎样成为山区河流的源头？|让水滴沿环路运行，找出跨越海岸线的两个环节。|海水蒸发后，水汽可被输送到陆地上空，凝结并形成降水。径流再把部分水送回海洋。图中展示海陆间循环的一条路径。|把海上水汽带进大陆的环节是？|水汽输送|下渗|地表径流|水滴旅程|海面|返回海洋
港口的潮差日历|月亮绕地球转动时，哪几个位置潮差较大？|转动月球，从日地月近共线切换到日月方向相互垂直。|太阳和月球的引潮作用在朔、望附近更容易叠加，形成大潮。上弦和下弦附近常出现小潮。具体港口潮时受地形等影响。|月球与太阳在地球两侧且近乎共线时属于哪种情况？|大潮附近|小潮附近|潮汐消失|月球方位|朔|下一次朔
为什么晴夜地面冷得快|夜里没有日照，云层如何影响地面散热？|改变云量，比较向上的地面长波辐射与向下的大气逆辐射。|在地面温度等条件相近时，多云夜晚的大气逆辐射往往较强，地面净辐射损失较小。箭头宽度只表示相对强弱。|其他条件相似，哪种夜晚地面更容易快速降温？|晴朗少云|低云较多|云量对长波辐射没有作用|夜间云量|晴朗|多云
两块地面带动一圈风|同一高度，暖地和冷地之间的风是不是始终同向？|增大地面温差，对比近地面和高空气流的走向。|受热不均使暖侧空气上升、冷侧下沉。近地面风从冷侧流向暖侧，高空形成补偿气流。图中忽略地转偏向力。|高空补偿气流由哪边流向哪边？|从暖侧流向冷侧|从冷侧流向暖侧|只沿竖直方向运动|地面温差|无温差|温差大
沿地铁线读城市用地|同一块地，哪类活动更能承担这里的租金？|从市中心移向城郊，对比三条竞租线的相对高度。|在简化的单中心城市模型中，商业对中心可达性敏感，竞租能力随距离衰减较快。住宅与工业依次占优势。实际空间还受交通和规划影响。|在示例模型的中心点，哪一类竞租最高？|商业|住宅|工业|离中心距离|中心区|城郊
工厂该建在这条路上的哪里|只算运费，靠近矿山和靠近市场该选哪一边？|沿公路移动厂址，比较运入原料和运出成品的总运输量。|示例每批原料 3 t，成品 1 t，矿山到市场相距 100 km。假定单位吨千米费用相同且只考虑运输，厂址越靠近矿山，总运费越低。|工厂在中点时，每批运输周转量是多少？|200 t·km|100 t·km|150 t·km|距矿山|0 km|100 km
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
  const seasons =
    '春分 清明 谷雨 立夏 小满 芒种 夏至 小暑 大暑 立秋 处暑 白露 秋分 寒露 霜降 立冬 小雪 大雪 冬至 小寒 大寒 立春 雨水 惊蛰'.split(
      ' ',
    )
  const scale = (a, b, x) => a + x * (b - a),
    limit = (x, a = 0, b = 1) => max(a, min(b, x)),
    curve = (a, b, f, n = 72) =>
      Array.from({ length: n + 1 }, (_, j) => {
        let x = scale(a, b, j / n)
        return [x, f(x)]
      })
  const deg = (x, lat = false) =>
    x === 0 ? '0°' : (lat ? (x < 0 ? '南纬' : '北纬') : x < 0 ? '西经' : '东经') + abs(x) + '°'
  // Positions on the orthographically rendered cross sections, in the same
  // 900 × 520 coordinates used for hit testing, exports and the reading lens.
  const fieldPlates={
    0:'longitudes',1:'sun planet',6:'survey',9:'sun',26:'sun satellite planet',3:'shore',7:'transect',10:'slope forest storm',17:'station storm cloud',
    19:'coast',22:'summit',25:'shore cloud storm',27:'station cloud',28:'coast',
    29:'city',30:'corridor foundry',21:'storm cloud',24:'station limestone storm',
    8:'basin',11:'station sun',12:'granite sands sandstone gneiss melt',13:'limestone storm',14:'limestone',15:'limestone',16:'limestone',18:'planet',20:'basin'
  }
  const waterTrail=[
    [[158,355],[136,284],[153,208],[164,116]],
    [[164,116],[293,91],[483,90],[625,111]],
    [[625,111],[625,141],[619,171],[607,221]],
    [[607,221],[575,244],[563,270],[508,292],[489,337],[426,363]],
    [[426,363],[352,368],[246,368],[158,355]],
  ]
  const waterPlaces=['蒸发','水汽输送','降水','陆面汇流','入海']
  const ridgeTrail=[[77,373],[116,342],[183,317],[199,276],[263,247],[270,226],[337,208],[355,161],[401,129],[420,88],[451,61]]
  const onRoute=(points,t)=>{
    const u=limit(t)*(points.length-1),j=min(points.length-2,Math.floor(u))
    return points[j].map((x,a)=>scale(x,points[j+1][a],u-j))
  }
  function nearestRoute(trails,x,y,t,start){
    let best=Infinity,value=t
    for(const [i,points] of trails.entries())for(let j=1;j<points.length;j++){
      const [u,v]=points[j-1],dx=points[j][0]-u,dy=points[j][1]-v
      const a=limit(((x-u)*dx+(y-v)*dy)/(dx*dx+dy*dy))
      const d=(x-u-a*dx)**2+(y-v-a*dy)**2
      const key=(i+(j-1+a)/(points.length-1))/trails.length
      if(d<best||d===best&&abs(key-t)<abs(value-t)){best=d;value=key}
    }
    return !start||best<=83**2?value:undefined
  }
  const groundPoint=x=>x<315?210+5*cos(x*.049):x<344?210+3.47*(x-315):x<558?310+3*cos(x*.061):x<588?310+2.76*(x-558):392+3*sin(x*.072)
  function touchField(i){
    const control=(description,at,increment)=>({description,at,increment})
    const along=(a,b,title,step)=>control(title,(x,y,t,start)=>start&&(y<14||y>505)?undefined:(x-a)/(b-a),step)
    const orbit=(cx,cy,rx,ry,direction=1,offset=0)=>(x,y,t,start)=>{
      const u=(x-cx)/rx,v=(y-cy)/ry
      if(start&&Math.hypot(u,v)<.31)return
      const a=(direction*Math.atan2(v,u)/TAU+offset+1)%1
      return a<.018&&t>.81?1:a
    }
    switch(i){
      case 0:return along(120,780,'沿北纬 30° 拖动定位点',1/120)
      case 1:return control('沿轨道拖动地球，观察地轴指向',orbit(450,260,303,142,-1,.5))
      case 2:return control('在等高线或东西坡上点选海拔',(x,y)=>{
        let best=Infinity,value=0
        for(let a=0;a<=4;a++)for(let k=0;k<120;k++){
          const w=k*TAU/120,X=415+31*a+(314-48*a)*cos(w),Y=255+(184-28*a)*sin(w)*(1+.09*cos(4*w)),d=(X-x)**2+(Y-y)**2
          if(d<best){best=d;value=a/4}
        }
        return value
      },.25)
      case 4:case 5:return along(111,782,'拖过十二个月，比较观测值',1/11)
      case 6:return control('沿救援线移动队员，读出图上距离和实地距离',(x,y)=>((x-219)*400-(y-362)*250)/(400**2+250**2))
      case 8:return control('向中央收窄河岸，或沿下方标尺拖动',(x,y)=>y>393?(x-162)/576:(129-abs(y-235))/96.75)
      case 11:return control('沿正午方向拖动太阳，或在南北标尺上选点',(x,y)=>y>445?(x-119)/662:((375-y)/3.89-26.56)/46.88)
      case 12:return control('点选岩石标本，或沿环路追踪物质',(x,y,t,start)=>nearestRoute([[[450,74],[724,196],[621,388],[279,388],[176,196],[450,74]]],x,y,t,start),.2)
      case 13:return control('向下拖动海沟，或沿下方标尺推进俯冲',(x,y)=>y>456?(x-135)/630:(y-255)/41)
      case 14:return control('向上拖动岩层拱顶，或向中央挤压两端',(x,y)=>abs(x-450)<75?(193-y)/77:1-abs(x-450)/394)
      case 15:return control('沿断层面下移上盘，对齐或错开浅蓝色标志层',(x,y)=>(y-260)/79)
      case 16:return control('拖动河谷边界，改变谷底宽度',(x,y)=>(abs(x-450)-33)/179)
      case 18:return control('上下移动气压带，观察赤道低压带的季节偏移',(x,y)=>.5+Math.asin(limit((253-y)/195,-1,1))/R/16)
      case 20:return control('沿顺时针洋流拖动浮标',orbit(450,254,266,148,1,.5))
      case 23:return along(165,735,'从低压调到高压，比较气旋与反气旋')
      case 24:return control('沿地下水路扩展溶洞，或拖动下方标尺',(x,y,t,start)=>{
        if(y>457)return(x-135)/630
        if(x<441&&y<307){const v=nearestRoute([[[359,122],[354,185],[397,205],[396,236],[440,307]]],x,y,t,start);return v==null?undefined:v*.24}
        const v=nearestRoute([[[440,305],[541,337],[678,357],[839,363]]],x,y,t,start)
        return v==null?undefined:.24+.72*v
      })
      case 9:return control('点选节气，或沿圆盘旋转选取黄经',(x,y,t,start)=>{
        const q=orbit(450,260,254,221,-1)(x,y,0,start)
        return q==null?undefined:round(q*24)%24/23
      },1/23)
      case 26:return control('沿轨道拖动月球，比较朔、望和两次弦月',orbit(405,248,192,183,-1,.5))
      case 3:return control('上下拖动沙或水的温度计，改变吸热量',(x,y,t,start)=>y>435?(x-135)/630:x<385?(335-y)/43:(335-y)/215)
      case 7:return along(88,778,'沿剖面从雪峰走向海岸，比较三级阶梯')
      case 10:return control('在坡面上向右拖动，增加植被覆盖',(x,y)=>y>455?(x-160)/577:(x-56)/553)
      case 17:return along(225,752,'向右拖动冷锋，经过中央的观测站')
      case 19:return along(115,785,'左右拖动切换海陆温差，比较盛行风向')
      case 21:return control('横向移动雨云或上下移动温跃层',(x,y)=>x>680&&y>223&&y<443?(y-272.5)/81.5:(x-164)/437)
      case 22:return control('沿山路移动观测点，或在右侧按海拔定位',(x,y,t,start)=>{
        if(x>565)return (373-y)/312
        return nearestRoute([ridgeTrail],x,y,t,start)??(373-y)/312
      },.02)
      case 25:return control('沿环路拖动水滴，或点云层、坡面与海水',(x,y,t,start)=>nearestRoute(waterTrail,x,y,t,start))
      case 27:return along(89,809,'拖动改变夜间云量，比较地表的净散热')
      case 28:return along(104,796,'拖动改变温差，观察近地面与高空气流')
      case 29:return along(91,810,'沿地铁线移动，比较三条竞租曲线')
      case 30:return along(126,774,'沿公路移动厂址，比较原料和成品的运输量')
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
    function label(txt, x, y, c = snow, size = 22, align = 'center', maxWidth = 800) {
      if(cover)return
      g.fillStyle = c
      g.textAlign = align
      g.font = `${size >= 25 ? 650 : 530} ${size}px -apple-system,"PingFang SC",sans-serif`
      g.fillText(txt, x, y, maxWidth)
    }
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
    function sun(x, y, r) {
      glow(x, y, r * 2.4, '#ffbd45')
      dot(x, y, r, gradient(y - r, y + r, '#fff9cf', '#ffca53', '#ff8720'))
      for (let j = 0; j < 12; j++) {
        let a = (TAU * j) / 12 + s * 0.08
        line(x + cos(a) * (r + 6), y + sin(a) * (r + 6), x + cos(a) * (r + 13), y + sin(a) * (r + 13), gold, 3)
      }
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
    function tree(x, y, k = 1) {
      g.save()
      g.translate(x, y)
      g.scale(k, k)
      line(0, 0, 0, -21, '#c3905e', 6)
      for (let j = 0; j < 3; j++)
        poly(
          [
            [-16 + j * 3, -11 - j * 10],
            [0, -40 - j * 10],
            [16 - j * 3, -11 - j * 10],
          ],
          ['#157d69', '#31a383', '#71dca4'][j],
        )
      g.restore()
    }
    function house(x, y, k = 1) {
      g.save()
      g.translate(x, y)
      g.scale(k, k)
      box(-24, -36, 48, 36, '#d2e3e8')
      poly(
        [
          [-31, -36],
          [0, -60],
          [31, -36],
        ],
        warm,
      )
      box(-14, -18, 12, 18, '#355070')
      box(7, -29, 11, 12, gold)
      g.restore()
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
    function orb(cx, cy, rx, ry, a) {
      return [cx + rx * cos(a), cy + ry * sin(a)]
    }
    const north = (x, y) => {
      arrow(x, y + 28, x, y - 22, snow, 2)
      label('N', x, y - 42)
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
      const m=60,L=round((2*t-1)*m),X=450+330*L/m,ref=30,Y=245-2.58*ref
      // Equirectangular texture. Clip the exact ±110° × ±75° source window to the chart.
      const W=220*330/m
      g.save();g.beginPath();g.roundRect(70,51.5,760,387,9);g.clip()
      if(!plate('longitudes',450-W/2,51.5,W,387))box(70,51.5,760,387,'#c7e9fb')
      box(70,51.5,760,387,'#ffffff33')
      for(let n=-2;n<=2;n++)line(70,245+n*77.4,830,245+n*77.4,n?'#ffffffad':'#164570cd',n?1.6:2)
      for(let n=-3;n<=3;n++)line(450+110*n,51.5,450+110*n,438.5,n?'#ffffffbb':'#19466ad5',n?1.6:2.4)
      for(const [x,y,a,b,c]of [[70,Y,830,Y,'#005f58'],[X,51.5,X,438.5,'#e46021']]){
        line(x,y,a,b,'#ffffffbe',6.4);line(x,y,a,b,c,3.8)
      }
      g.restore()
      for(let n=-2;n<=2;n++)text(n?abs(n)*30+'°'+(n<0?'N':'S'):'0°',61,245+n*77.4,n===-ref/30?mint:pale,18,'right')
      for(let n=-3;n<=3;n++)text(n?abs(n)*m/3+'°'+(n<0?'W':'E'):'0°',450+110*n,465,n===0?blue:pale,19)
      pin(X,Y);text(deg(L)+'    ·    '+'北纬 30°',450,27,'#12548a',23)
      return deg(L)+'，北纬 30°'
    }
    if (i === 1 || i === 9) {
      const disk=i===9,idx=disk?round(t*23):round(24*t)%24,k=disk?idx/24:t,cx=450,cy=260
      const pos=(v,r=0)=>[cx+(disk?206+r:303+r)*cos(TAU*v+(disk?0:PI)),cy-(disk?193+r:142+r)*sin(TAU*v+(disk?0:PI))]
      const [x,y]=pos(k)
      const star=(x,y,r)=>{glow(x,y,1.65*r,'#ffd360');if(!plate('sun',x-r,y-r,r*2,r*2))sun(x,y,r)}
      if(disk){
        for(let a=0;a<24;a++){
          const active=a===idx,b=a/24,c=active?'#d05d18':a%6?['#138565','#925a20','#ad4a35','#326aa2'][Math.floor(a/6)]:snow
          path(Array.from({length:16},(_,i)=>pos(b+(i-7.5)/384)),c+(active?'ff':'3d'),active?13:7)
          line(...pos(b,-12),...pos(b,a%6?-22:-31),c,active?4:2)
          const X=cx+292*cos(TAU*b),Y=cy-228*sin(TAU*b)
          text(seasons[a],X,Y,c,active?27:a%6?20:23,'center',active?700:540)
        }
        line(cx,cy,x,y,'#d69736',3);pin(x,y)
        dot(cx,cy,117,'#fff');star(cx,cy-40,49)
        text(seasons[idx],cx,cy+32,snow,31,'center',680)
        text('视黄经 '+idx*15+'°',cx,cy+71,blue,21)
        return seasons[idx]+' · 太阳视黄经 '+idx*15+'°'
      }
      oval(cx,cy,303,142,null,'#accce5',2.8)
      for(let a=0;a<24;a++){
        const b=a/24
        dot(...pos(b),a%6?3:5,a%6?'#93b6ce':'#0b72d2')
        if(a%6===0){
          const [u,v]=pos(b,72)
          text(seasons[a],u,v,blue,22)
          if(Math.hypot(pos(b)[0]-x,pos(b)[1]-y)>80){
            const [ex,ey]=pos(b);plate('planet',ex-21,ey-21,42,42,.41);line(ex,ey-29,ex,ey+29,'#30667679',2)
          }
        }
      }
      dash(()=>line(cx,cy,x,y,'#eb9c21',3));star(cx,cy,61)
      glow(x,y,60,'#8ddaff');if(!plate('planet',x-45,y-45,90,90))globe(x,y,45)
      line(x,y-60,x,y+56,'#ffffffba',6);arrow(x,y+56,x,y-61,'#00635e',3)
      // Place the pole legend in a fixed key clear of all four seasonal positions.
      arrow(99,460,99,401,mint,3);text('北端朝向固定',119,411,mint,19,'left')
      text(seasons[idx]+'附近',766,460,snow,23)
      return seasons[idx]+'附近 · 公转示意'
    }
    if (i === 2) {
      const n=round(t*4),paint=['#b6dcbd','#8bc6a2','#86b789','#b0b875','#e3c88a']
      const loc=(a,w)=>[415+31*a+(314-48*a)*cos(w),255+(184-28*a)*sin(w)*(1+.09*cos(4*w))]
      for(let a=0;a<=4;a++){
        const c=paint[a],ring=Array.from({length:91},(_,j)=>loc(a,j*TAU/90))
        poly(ring,c)
      }
      for(let a=0;a<=4;a++){
        const ring=Array.from({length:145},(_,j)=>loc(a,j*TAU/144))
        if(a===n)path(ring,'#fff',8)
        path(ring,a===n?'#d06513':'#3f6458',a===n?4.4:1.65)
        const [u,v]=loc(a,-PI/2)
        text((a+1)*100+' m',u,v+2,a===n?'#9f3b08':'#355349',a===n?21:18)
      }
      const left=101+79*n,right=729-17*n
      line(101,255,729,255,'#ffffffab',5);dash(()=>line(101,255,729,255,'#345266',1.8))
      for(let a=0;a<5;a++)for(const x of [101+79*a,729-17*a])dot(x,255,4,'#234258','#fff',1.4)
      pin(left,255);pin(right,255);text('山顶',538,228,snow,20)
      text('西坡',122,405,mint,22);text('东坡',767,405,blue,22);north(791,115)
      text('等高距 100 m',450,487,pale,20)
      return '等高线 '+(n+1)*100+' m · 等高距 100 m'
    }
    if (i === 3) {
      air('#cfeafa','#fffcf4',374);plate('shore')
      const q=21*t
      for(let j=0;j<2;j++){
        const x=j?463:207,k=j?25:5,T=k*t,c=j?'#d15129':'#1171ce',h=335-T*8.6
        // Same graduation length on both thermometers, same heat input.
        const glass=g.createLinearGradient(x-12,0,x+12,0)
        ;['#7e9cb180','#e6f5ff','#fff','#b7cfdc','#7995af8e'].forEach((v,n)=>glass.addColorStop(n/4,v))
        box(x-14,82,28,285,glass,14,'#6588a3');dot(x,365,20,glass,'#7895af')
        box(x-5,98,10,264,'#7c94aa71',5);box(x-5,h-4,10,364-h,c,5);dot(x,365,14,c);dot(x-3,360,4,'#ffffffae')
        for(let m=0;m<=25;m++){
          const Y=335-m*8.6
          line(x+17,Y,x+(m%5?24:33),Y,'#23445d',m%5?1.5:2.5)
          if(m%5===0)text(String(m),x+40,Y,snow,16,'left')
        }
        text((j?'沙':'水')+'  ·  1 kg',x,48,c,23)
        text('+'+T.toFixed(1)+' ℃',x-27,h,c,23,'right',650)
      }
      text('各吸热',97,480,pale,20);rail(135,765,480);text(q.toFixed(1)+' kJ',825,480,snow,24)
      return `各吸热 ${q.toFixed(1)} kJ · 水升温 ${(5*t).toFixed(1)} ℃ · 沙升温 ${(25*t).toFixed(1)} ℃`
    }
    if (i === 4 || i === 5) {
      const temp=i===4,n=round(11*t),data=temp?[-3,0,6,13,19,24,27,26,21,14,6,0]:[9,12,24,36,64,117,184,146,83,42,17,8]
      const X=j=>111+61*j,Y=v=>temp?379-8.8*v:431-v*1.58,tint=temp?'#c44a18':'#146bce'
      const sum=data.slice(0,n+1).reduce((a,b)=>a+b),hi=max(...data),lo=min(...data)
      notation((n+1)+' 月 · '+(temp?'月均温':'月降水量'),data[n]+(temp?' ℃':' mm'),92,32,tint,'left')
      notation(temp?'最高月均温':'累计降水量',temp?hi+' ℃':sum+' mm',450,32,snow)
      notation(temp?'最低月均温':'全年降水量',temp?lo+' ℃':data.reduce((a,b)=>a+b)+' mm',792,32,snow,'right')
      for(let k=0;k<(temp?7:6);k++){
        const v=k*(temp?5:40),y=Y(v)
        line(76,y,821,y,v===0?'#7994ae':'#d8e4ed',v===0?2.3:1.2)
        text(''+v,62,y,pale,18,'right')
      }
      if(temp){
        const pts=data.map((v,j)=>[X(j),Y(v)])
        poly([[X(0),Y(0)],...pts,[X(11),Y(0)]],gradient(Y(27),Y(0),'#f6a86e59','#efcf8a24','#cce6f816'))
        const colors=g.createLinearGradient(0,Y(27),0,Y(-3));colors.addColorStop(0,'#ef7841');colors.addColorStop(.52,'#18a198');colors.addColorStop(1,'#176ac9')
        path(pts,colors,5)
        dash(()=>line(X(n),Y(data[n]),X(n),431,'#965221',2))
        pts.forEach(([x,y])=>dot(x,y,5.7,'#fff',colors,2.9));pin(...pts[n])
        if(!cover){
          const m=811;line(m,Y(hi),m,Y(lo),'#799cb5',1.6)
          for(const v of [hi,lo])line(m-8,Y(v),m+8,Y(v),'#799cb5',2)
          text('温差',850,264,pale,18)
        }
      }else{
        data.forEach((v,j)=>{
          const x=X(j),y=Y(v),color=j===n?'#f88337':j<n?'#096fcf':'#98c8e4'
          box(x-18,y,36,431-y,gradient(y,431,color,color+'ca'),min(7,(431-y)*.37))
          if(j===n||v===hi)text(String(v),x,y-19,j===n?'#a84713':blue,19)
        })
      }
      for(let j=0;j<12;j++)text((j+1)+'月',X(j),465,j===n?tint:pale,j===n?22:18,'center',j===n?720:520)
      return (n+1)+' 月 · '+(temp?'月均温 '+data[n]+' ℃':'累计 '+sum+' mm')
    }
    if (i === 6) {
      g.save();g.beginPath();g.roundRect(54,38,792,438,8);g.clip()
      if(!plate('survey'))box(54,38,792,438,'#e5efde')
      g.restore()
      const [x,y]=onRoute([[219,362],[619,112]],t),c='#bb4219'
      line(219,362,619,112,'#fff9',6);dash(()=>line(219,362,619,112,'#223b46',2.2));line(219,362,x,y,c,5)
      for(let j=0;j<=10;j++){
        const a=219+40*j,b=362-25*j
        line(a-4,b-6,a+4,b+6,j/10<=t?c:snow,j%5?1.6:3)
      }
      house(204,363,.98);text('营地',204,392,snow,22);text('北',777,81,snow,20)
      arrow(777,162,777,103,snow,3)
      dot(619,112,10,snow,'#fff',2);text('目标',619,82,snow,20)
      pin(x,y);text((5*t).toFixed(2)+' km',x-51,y-42,'#833412',24)
      // This scale is derived from the diagonal survey route, including its vertical component.
      const d=Math.hypot(40,25)
      for(let j=0;j<4;j++)box(542+j*d,401,d,11,j%2?'#fff':ink)
      text('0',542,435,snow,19);text('2 km',542+4*d,435,snow,19);text('1 ∶ 50 000',542+2*d,374,snow,21)
      return '图上 '+(10*t).toFixed(1)+' cm · 实地 '+(5*t).toFixed(2)+' km'
    }
    if (i === 7) {
      const x=88+690*t,y=groundPoint(x),j=x<330?0:x<574?1:2
      const names=['第一级阶梯','第二级阶梯','第三级阶梯'],landforms=['高原与高山','高原与盆地','平原与丘陵']
      plate('transect')
      for(let n=0;n<3;n++){
        const X=[183,449,684][n],Y=[247,348,414][n],active=j===n
        text(names[n],X,Y,active?'#113452':'#523e2e',active?26:22,'center',active?680:530,220,false)
        if(n<2)text(landforms[n],X,Y+32,'#57483a',18,'center',540,205,false)
      }
      line(x,51,x,y,'#fffc',6);dash(()=>line(x,51,x,y,'#14435b',2));pin(x,y)
      text('西',55,51,pale);text('东',842,51,pale)
      if(x>570)text('近海',808,366,blue,19)
      rail(88,778,485);text('海岸',822,486,blue,18)
      return `${names[j]} · ${landforms[j]} · 地势示意`
    }
    if (i === 8) {
      const W=100-75*t,v=200/W
      const edge=x=>129-(100-W)*1.29*Math.exp(-(((x-450)/179)**4))
      const frame=curve(56,844,x=>235-edge(x),96).concat(curve(844,56,x=>235+edge(x),96))
      g.save();g.beginPath();g.rect(56,91,788,294);g.clip()
      plate('basin',0,31,900,519)
      path(frame,'#be9a6f',23);path(frame,'#eee0b5',12)
      poly(frame,gradient(106,364,'#74cbd8','#1888a9','#046992','#1788a8','#80cdd1'))
      g.restore()
      g.save();poly(frame,null,'#63b2c1');g.clip()
      for(let j=0;j<94;j++){
        const k=(j*.618034+.093*s)%1,f=(j*1.347+1.78)%2-1,x=58+786*k,y=235+edge(x)*f
        line(x,y,x+12+9*cos(j*2),y,'#e5ffff3f',1.9)
      }
      for(const k of [-.68,-.32,0,.32,.68]){
        const points=curve(67,834,x=>235+k*edge(x))
        path(points,'#d0e9f047',1.4)
        // Distance swept by a float is proportional to 1/width at fixed depth.
        const area=[0]
        for(let j=1;j<points.length;j++)area[j]=area[j-1]+edge(points[j][0])
        for(let n=0;n<9;n++){
          const f=((n+.43*k+1)/9+.149*s)%1*area.at(-1)
          const j=max(1,area.findIndex(a=>a>=f)),u=(f-area[j-1])/(area[j]-area[j-1]),x=scale(points[j-1][0],points[j][0],u)
          const y=235+k*edge(x)
          dot(x,y,4.7,k===0?'#ffb134':'#b9f5ff','#edfaff98',1.3)
          if(k===0)arrow(x+10,y,x+19+5*v,y,'#fff',2.8)
        }
      }
      g.restore()
      const b=edge(450)
      line(450,235-b,450,235+b,'#fff',3);pin(450,235-b);pin(450,235+b)
      notation('流量','400 m³/s',155,29,snow);notation('河宽',W.toFixed(1)+' m',450,29,blue);notation('平均流速',v.toFixed(2)+' m/s',744,29,mint)
      text('100 m',99,438,pale,18);rail(162,738,438);text('25 m',798,438,pale,18)
      text('断面面积  '+(2*W).toFixed(1)+' m²     ·     水深 2 m',450,482,pale,20)
      return '水宽 '+W.toFixed(1)+' m · 流速 '+v.toFixed(2)+' m/s'
    }
    if (i === 10) {
      air('#d1e4ef','#f2f6f8',361)
      for(let j=0;j<4;j++)weather(157+j*194,74+cos(j)*14,230,true,.87)
      for(let j=0;j<175;j++){
        const x=74+(j*113.725)%754,H=height(x)-108,y=92+((s*.87+j*.6180339)%1)*H
        line(x,y,x-3,y+9,'#0b72a24a',1.6)
      }
      function height(x){return min(379,175+(x-56)*.353)}
      const X=56+553*t
      plate('slope')
      if(t){g.save();g.beginPath();g.rect(0,0,X+(t>=.999?8:0),520);g.clip();plate('forest');g.restore()}
      for(let j=0;j<89;j++){
        const seed=(j*.618+1)%1
        if(seed>=1-t*.97)continue
        const u=(j*.3367+s*.4)%1,x=(1-u)*(74+seed*497)+u*692,y=height(x)+14+(j*3%19)+7*sin(13*u+j)
        dot(x,y,1.6+j%7*.37,'#925326c2')
      }
      for(let j=0;j<4;j++){
        const x=115+j*125,y=height(x)+15
        if(x>X)travel([[x,y],[x+62,y+22]],'#188fd1',3.5)
        else arrow(x,y+22,x,y+56,'#2169ba',3.8)
      }
      const y=height(X)+16
      dash(()=>line(X,119,X,437,'#ffffffff',4));dash(()=>line(X,119,X,437,'#99530b',2));pin(X,y)
      notation('植被覆盖',round(t*100)+'%',759,203,mint)
      text('坡脚汇水区',730,437,'#ffffff',20,'center',590,190,false)
      text('裸坡',106,489,pale,19);rail(160,737,488,t,mint);text('植被覆盖',801,489,mint,19)
      return '植被覆盖示意 · '+round(t*100)+'%'
    }
    if (i === 11) {
      const d=46.88*t-23.44,h=50+d,day=24*Math.acos(-Math.tan(40*R)*Math.tan(d*R))/PI
      const y=375,x=450,rx=day*22,alt=h*3.89
      air('#d8f0fe','#fff0cc',333)
      const arc=curve(x-rx,x+rx,z=>y-alt*(1-((z-x)/rx)**2))
      poly(arc,gradient(y-alt,y,'#f9c3448a','#faad1916'));path(arc,'#cb7119',3)
      plate('station',0,130,900,353)
      dash(()=>line(x,y,x,y-alt,'#ed7411',2));line(84,y,816,y,'#165667',2.3)
      for(let i=0;i<2;i++){
        const X=x+(i?rx:-rx)
        pin(X,y);text(i?'日落':'日出',X,406,snow,20)
      }
      glow(x,y-alt,69,'#ffc85f');if(!plate('sun',x-32,y-alt-32,64,64))sun(x,y-alt,21)
      text('正午 '+h.toFixed(1)+'°',450,y-alt-48,'#b25013',24)
      notation('直射纬度',deg(+d.toFixed(1),true),167,64,snow);notation('白昼长度',day.toFixed(1)+' 小时',739,64,blue)
      rail(119,781,484);text('南',81,484,pale,19);text('北',819,484,pale,19)
      return `直射纬度 ${deg(+d.toFixed(1),true)} · 白昼 ${day.toFixed(1)} 小时 · 正午太阳高度 ${h.toFixed(1)}°`
    }
    if (i === 12) {
      const names=['岩浆岩','碎屑物','沉积岩','变质岩','岩浆'],types=['granite','sands','sandstone','gneiss','melt']
      const notes=['风化与侵蚀','搬运、沉积与成岩','变质作用','熔融','冷却凝固']
      const v=5*t,k=Math.floor(v)%5,u=v-Math.floor(v)
      const route=[[450,74],[724,196],[621,388],[279,388],[176,196]],at=j=>route[(j+5)%5]
      for(let j=0;j<5;j++){
        const [x,y]=at(j),next=at(j+1),active=k===j,w=active?151:124
        const q=a=>[scale(x,next[0],a),scale(y,next[1],a)]
        travel([q(.316),q(.691)],active?'#1182b6':'#aac2ce',active?4:3,active?1:.23)
        const obj=art['relief-'+types[j]],r=obj?obj.height/obj.width:.71
        if(active)glow(x,y,w*.76,'#c7ecf4')
        oval(x,y+w*r*.438,w*.45,9,'#2735481d')
        plate(types[j],x-w/2,y-w*r/2,w,w*r)
        text(names[j],x,y+69,active?'#08648b':'#3c5364',active?24:21)
      }
      const A=at(k),B=at(k+1),prog=u
      if(u>.21&&u<.79)pin(scale(A[0],B[0],prog),scale(A[1],B[1],prog))
      text(t===1?'回到岩浆岩':notes[k],450,224,snow,27)
      text(t===1?'岩浆冷却，凝固成岩':names[k]+'  →  '+names[(k+1)%5],450,263,mint,20)
      text('一种可能的转化路径',450,491,pale,18)
      return t===1?'回到岩浆岩':names[k]+' → '+names[(k+1)%5]+' · '+notes[k]
    }
    if (i === 13) {
      air('#e1f2fb','#fff8ec',331)
      const bend=277+25*t,h=145-62*t,X=345+9*t,Y=255+41*t
      const wedge=[[56,219],[bend-42,219],[bend,225],[X,Y],[654,445],[627,466],[X-22,Y+43],[bend-24,265],[56,265]]
      const continental=[[X,Y],[417,191],[495,180],[549,h+23],[566,h+25],[625,169],[696,158],[734,168],[844,175],[844,334],[543,Y+(445-Y)*(543-X)/(654-X)]]
      const crust=(pts,dye)=>{
        poly(pts,dye);g.save();g.clip();plate('limestone',56,90,788,378,.27);g.restore()
      }
      poly([[56,146],[417,146],[417,218],[X,Y],[bend,225],[56,219]],gradient(146,301,'#65c3de','#297eae','#285d85'))
      crust(wedge,gradient(209,417,'#2d6e8e','#23577c','#0f4257'))
      crust(continental,gradient(136,338,'#d5ae76','#b76b4e','#7e483e'))
      path(continental.slice(0,8),'#6d7951',5);path([[56,148],[443,148]],'#0f98bf',2)
      travel([[82,241],[220,241]],'#36b2de',5)
      travel([[X+6,Y+31],[562,433]],'#3bafcb',4)
      travel([[805,237],[686,237]],'#a15125',5)
      const top=[559,h+23]
      if(t>.12){
        path([[522,362],[563,296],[555,202],top],'#f48332d9',4+12*t)
        glow(...top,31*t,'#fa5a19');weather(561,h-7,136,true,t*.67)
      }
      pin(X,Y);line(X,Y-18,370,91,'#486988',1.7);text('海沟',370,69,blue,21)
      text('火山山链',680,76,'#8c351b',22);text('大洋板块',151,312,blue,22);text('大陆板块',711,289,'#ffffff',23,'center',650,201,false)
      text('俯冲方向',383,412,snow,21);rail(135,765,491)
      return `汇聚进程 ${round(t*100)}% · ${t<.34?'大洋板块靠近大陆边缘':t<.7?'大洋板块向下俯冲':'海沟与山链相邻'}`
    }
    if (i === 14 || i === 15) {
      const fault=i===15,d=79*t,dx=d*.553
      const hues=['#779568','#dcb877','#b3705a','#8dcbd9','#5d7291','#ad6653']
      const y=(x,j)=>fault?106+44*j:193+35*j-(t*77)*cos((x-450)*.012)
      const edge=x=>y(x,0)
      const layer=(shape,k)=>{
        poly(shape,hues[k],'#5c382860',1.2);g.save();g.clip()
        plate('limestone',54,73,792,402,.168)
        g.restore()
      }
      air('#edf5ff','#f4faf3',189)
      if(fault){
        const seam=j=>330+44*.553*j-dx*.5
        for(let j=0;j<6;j++){
          const v=y(0,j),a=seam(j),b=seam(j+1)
          layer([[56,v],[a,v],[b,v+44],[56,v+44]],j)
          layer([[a+dx,v+d],[844,v+d],[844,v+d+44],[b+dx,v+d+44]],j)
        }
        const X=seam(3.5),Y=y(0,3.5)
        dash(()=>line(123,Y,X,Y,'#fff',3));dash(()=>line(X+dx,Y+d,767,Y+d,'#fff',3))
        line(seam(0),106,seam(6)+dx,370+d,'#3f4654',3.2)
        pin(X,Y);pin(X+dx,Y+d)
        text('下盘',181,76,snow,24);text('上盘',713,76+d,snow,24)
        text('标志层',216,Y,'#153a58',22)
        if(d>6)travel([[519,102],[519+dx,102+d]],'#cb5514',5)
        text(!d?'裂面两侧的标志层仍对齐':'沿断层面比较两端的相对高度',450,483,snow,21)
        return t===0?'裂隙 · 未错动':'上盘相对向下滑动 · 位移进度 '+round(100*t)+'%'
      }
      for(let j=5;j>=0;j--)layer(curve(56,844,x=>y(x,j),122).concat(curve(844,56,x=>y(x,j+1),122)),j)
      path(curve(56,844,edge,122),'#436646',3)
      for(const x of [184,450,716]){
        const focus=x===450
        if(t>.055){
          text(focus?'背斜':'向斜',x,edge(x)-28,focus?'#bd5419':blue,23)
          dash(()=>line(x,edge(x),x,y(x,6),'#ffffffe8',1.8))
        }
      }
      text('较老',450,y(450,5.5),'#fff',22,'center',620,100,false)
      text('较新',184,y(184,.5),'#fff',21,'center',620,100,false)
      travel([[63,99],[170,99]],'#157cb1',4);travel([[837,99],[730,99]],'#157cb1',4)
      return t<.02?'原始水平岩层':'同一条岩层连续弯曲 · 挤压 '+round(100*t)+'%'
    }
    if (i === 16) {
      air('#dff2f9','#f4f5ea',251)
      const d=33+179*t,Y=353+21*t
      const rock=x=>Y-(Y-121)*limit((abs(x-450)-d)/(126-49*t))+.84*sin(x*.082)
      const land=[[56,450],...curve(56,844,rock,232),[844,450]]
      poly(land,gradient(119,452,'#62745a','#d3b176','#ba8351','#6d4a39'))
      g.save();g.clip();plate('limestone',56,121,788,334,.324);g.restore();path(curve(56,844,rock,208),'#77994d',6)
      box(414,Y-8,72,24,'#188cb7',8);line(414,Y-8,486,Y-8,'#6ccbe0',3)
      if(t>.16){
        const w=166*t
        for(const j of [-1,1]){
          const x=450+j*(39+w/2)
          box(x-w/2,Y-1,w,16,'#e7c57d',6);tree(x,Y-2,.36+.322*t)
        }
      }
      travel([[450,174],[450,309]],blue,8-5*t);text('下蚀',450,139,blue,23)
      for(const sign of [-1,1]){
        const x=450+sign*(d+16)
        travel([[450+sign*29,Y-43],[x,Y-43]],'#c86e22',3+4*t)
        text('侧蚀',x+sign*47,Y-83,'#aa5718',21)
      }
      line(450-d,427,450+d,427,'#fff',3);pin(450-d,427);pin(450+d,427)
      const msg=t<.43?'谷地窄深':'谷底展宽，河滩发育'
      text(msg,450,488,snow,21);return msg+' · 进程 '+round(t*100)+'%'
    }
    if (i === 17) {
      const X=225+527*t,k=X<429?0:X<589?1:2
      air('#cee6ec','#f9eee6',328)
      g.save();g.beginPath();g.rect(56,24,788,348);g.clip()
      const front=curve(0,1,u=>336-282*u).map(([u,y])=>[X-212*u**.86,y])
      poly([[56,348],[56,36],[X-222,36],...front.slice().reverse(),[X,348]],gradient(52,353,'#badced68','#5bace196'))
      path(front,'#1477bd',4)
      for(let j=0;j<4;j++){
        const [x,y]=onRoute(front,(j+1)/5)
        poly([[x-8,y-11],[x+18,y-13],[x+8,y+11]],'#1477bd')
      }
      travel([[X-201,267],[X-92,267]],blue,5)
      travel([[X+82,270],[X+7,226],[X-28,178],[X-62,132]],'#ea6d31',5)
      rain(X-135,153,169,44,128);weather(X-112,123,266,true);weather(X+49,114,147,false,.84)
      g.restore();plate('station')
      text('冷气团',132,184,'#1263a6',22);text('暖气团',769,184,'#b94924',22)
      pin(X,334);text('观测站',450,398,'#41291d',20,'center',620,128,false)
      text(['锋前  ·  偏暖','锋面附近  ·  可能降水','锋后  ·  降温'][k],450,42,snow,24)
      rail(225,752,470);text('西',187,470);text('东',792,470)
      return ['冷锋接近','冷锋附近 · 可能降水','锋后冷空气控制'][k]
    }
    if (i === 18) {
      const x=311,y=253,r=195,d=(t-.5)*16,Y=a=>y-r*sin(a*R)
      glow(x,y,231,'#5aace7')
      if(!plate('planet',x-r,y-r,2*r,2*r))globe(x,y,r)
      g.save();g.beginPath();g.arc(x,y,r-1.7,0,TAU);g.clip()
      const band=(a,b,c)=>box(x-r,Y(b),2*r,Y(a)-Y(b),c)
        for(let j=-3;j<=3;j++){
          const a=abs(j)===3?j*30:j*30+d
          band(max(-90,a-9.5),min(90,a+9.5),abs(j)%2?'#ffae59a6':'#4ee3ffae')
        }
      dash(()=>line(x-r,y,x+r,y,'#fff',1.8));g.restore()
      const titles=['副极地低压','副热带高压','赤道低压','副热带高压','副极地低压']
      const mid=[60,30,0,-30,-60]
      mid.forEach((a,j)=>{
        const q=a+d,X=x+r*cos(q*R),cy=Y(q),color=j%2?'#be541d':'#166da6'
        const ey=89+81*j
        path([[X-15,cy],[532,cy],[579,ey],[617,ey]],'#7495a9',1.6);dot(X-14,cy,4,color,'#fff',1.5)
        text(titles[j],636,ey,color,23,'left')
      })
        text('北极高压',x,28,'#ad531d',19);text('南极高压',x,478,'#ad531d',19)
        pin(x-r*.52,Y(d));text(abs(d).toFixed(1)+'° '+(d>0?'向北':d<0?'向南':'居中'),692,475,blue,22)
      return '示意偏移 '+abs(d).toFixed(1)+'°'+(d>0?' 向北':d<0?' 向南':'')
    }
    if (i === 19 || i === 28) {
      const pair=i===28,v=pair?t:2*t-1,k=abs(v),fromLand=v<0
      const a=fromLand?655:291,b=fromLand?291:655
      air('#d5edf8','#f3faff',325)
      glow(a,262,121,'#f9a968');glow(b,263,124,'#6ebdfe')
      plate('coast')
      if(k>.001){
        const w=2.4+4.6*k
        travel([[a,239],[a-16,204],[a-15,153],[a,113]],'#d55a27',w,k)
        travel([[b,112],[b+13,154],[b+14,209],[b,239]],'#1266ce',w,k)
        travel([[scale(a,b,.1),99],[450,94],[scale(a,b,.9),99]],'#3f799b',w,k)
        travel([[scale(b,a,.1),249],[450,245],[scale(b,a,.9),249]],'#066d83',w,k)
        text('受热上升',a+(fromLand?89:-99),173,'#b24713',21)
        text('冷却下沉',b+(fromLand?-95:99),173,'#10549b',21)
        text('近地面',453,214,snow,19)
      }else text('温差为零，示意环流停滞',450,171,snow,25)
      text(pair?'高空气流与近地面气流':v<0?'冬季  ·  陆地较冷':v>0?'夏季  ·  陆地较热':'海陆温差接近零',450,41,snow,23)
      for(const [x,name,j] of [[285,'陆地',0],[687,'海洋',1]]){
        const isWarm=j===+fromLand
        text(name+(k>.001?'  ·  '+(isWarm?'低压':'高压'):''),x,416,j?'#fff':'#392d21',21,'center',610,270,false)
      }
      rail(pair?104:115,pair?796:785,477)
      return v>0?'近地面气流向左 · 海洋吹向陆地':v<0?'近地面气流向右 · 陆地吹向海洋':'示意环流停滞'
    }
    if (i === 20) {
      // Northern subtropical gyre, longitude wraps across the antimeridian.
      g.save();g.beginPath();g.roundRect(56,48,788,409,6);g.clip()
      box(56,48,788,409,gradient(47,460,'#b6e0ef','#4fb5cb','#0c76ab'))
      const coast=[[[56,48],[224,48],[191,82],[203,111],[162,132],[166,156],[119,181],[105,228],[137,244],[100,291],[106,364],[68,403],[56,411]],[[844,48],[768,48],[704,75],[761,119],[756,162],[799,182],[786,245],[816,292],[788,347],[784,390],[792,456],[844,456]]]
      for(const shore of coast){
        path(shore,'#b5f4dd87',17);poly(shore,'#94c78e');g.save();g.clip();plate('basin',0,-220,900,838,.61);g.restore()
      }
      for(let j=0;j<15;j++)line(65+55*j,48,65+55*j,457,'#d2edf13f',1.4)
      for(let j=0;j<8;j++)line(56,61+55*j,843,61+55*j,'#e0f8ff46',1.3)
      const at=u=>orb(450,254,266,148,PI+u*TAU)
      for(let j=0;j<12;j++){
        const c=j===0||j===1||j>9?'#ce4d24':j>3&&j<8?'#0056b6':'#116d78'
        travel(Array.from({length:11},(_,m)=>at((j+m*.094)/12)),c,4.1)
      }
      const [x,y]=at(t);pin(x,y);g.restore()
      text('北太平洋  ·  副热带环流示意',450,24,snow,21)
      text('暖流',262,251,'#ad3b1e',24);text('寒流',641,251,'#1348a2',24)
      text('西',117,427,snow);text('东',804,427,snow);north(450,259)
      text('浮标航程  '+round(t*100)+'%',450,485,pale,20)
      return '顺时针 · 已走完 '+round(100*t)+'%'
    }
    if (i === 21) {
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
      rail(164,601,482)
      return '东部温跃层相对'+(t>.5?'较深':t<.5?'较浅':'常态')
    }
    if (i === 22) {
      const m=round(5000*t),temp=24-.006*m,j=min(4,Math.floor(m/1000)),y=373-312*t
      const belts=['阔叶林','针叶林','高山草甸','裸岩','冰雪'],hues=['#10785a','#075b4b','#968322','#586e83','#408ec3']
      const [x,Y]=onRoute(ridgeTrail,t)
      plate('summit');path(ridgeTrail,'#ffffffc9',6);dash(()=>path(ridgeTrail,'#8b4a11',3))
      const X=783
      for(let k=0;k<5;k++){
        const y0=373-62.4*k
        line(X,y0-58,X,y0-4,hues[k],7)
        text(belts[k],X-15,y0-31,hues[k],k===j?23:18,'right',k===j?740:510)
        text((k+1)*1000+'',X+10,y0-62.4,snow,16,'left')
      }
      text('0 m',X+10,373,snow,17,'left')
      dash(()=>line(x,Y,X,y,'#ffffffea',4));dash(()=>line(x,Y,X,y,'#255673a9',2));pin(x,Y);dot(X,y,8,'#ff7a28','#fff',3)
      notation('海拔',m+' m',84,57,hues[j],'left')
      text('气温估值',308,424,'#443122',20,'right',570,135,false);text(temp.toFixed(1).replace('-','−')+' ℃',321,423,'#152f43',29,'left',675,210,false)
      text('山麓 24 ℃     ·     海拔每升高 100 m，气温约降低 0.6 ℃',450,486,pale,19)
      return '气温估值 '+temp.toFixed(1).replace('-','−')+' ℃ · '+m+' m · '+belts[j]
    }
    if (i === 23) {
      const low=t<.5,q=abs(2*t-1),cx=450,cy=221,c=low?'#126cc1':'#c2571a'
      const fog=g.createRadialGradient(cx,cy,2,cx,cy,356)
      fog.addColorStop(0,c+'32');fog.addColorStop(1,c+'00')
      oval(cx,cy,396,190,fog)
      for(let k=0;k<5;k++){
        const rx=71+k*66,ry=42+k*35
        oval(cx,cy,rx,ry,null,q?c+'6f':'#c5d2df',1.7)
      }
      if(q>.005){
        for(let j=0;j<6;j++){
          const pts=Array.from({length:37},(_,m)=>{const u=low?1-m/36:m/36;return orb(cx,cy,72+257*u,42+135*u,j*TAU/6+2.45*u)})
          travel(pts,c,2+3*q,q)
        }
      }
      text(q?low?'低压':'高压':'等压',450,cy,c,27)
      text('低压',98,471,blue,20);text('高压',802,471,'#b1531a',20);rail(165,735,470,t,q?c:pale)
      return q?(low?'逆时针辐合':'顺时针辐散'):'无压差'
    }
    if (i === 24) {
      const extent=t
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
        const seep=[[359,122],[354,185],[397,205],[396,236],[440,307]],exit=[[440,305],[541,337],[678,357],[839,363]]
        const u=limit((t-.24)/.72),trail=Array.from({length:41},(_,j)=>onRoute(exit,u*j/40))
        path(seep,'#093553',10+9*t);travel(seep,'#0c9bd6',3+3*t,.96)
        if(u>.01){path(trail,'#092842',14+13*u);travel(trail,'#10abd5',5+4*u,.91)}
        weather(312,68,159,true);rain(264,95,43,17,102)
        text('含 CO₂ 的水',163,97,blue,19);text('石灰岩',747,197,snow,21);pin(...(t<.24?onRoute(seep,t/.24):trail.at(-1)))
      rail(135,765,489)
      return `溶蚀进程 ${round(t*100)}% · ${t<.26?'水沿裂隙下渗':t<.79?'地下空洞扩大':'地下通道逐渐连通'}`
    }
    if (i === 25) {
      const n=min(4,Math.floor(t*5)),a=waterTrail[n],k=t*5-n
      air('#c7e6f9','#fbfcf2',346)
      sun(122,87,27);weather(287,122,174);weather(581,112,255,true)
      rain(544,145,83,43,122);plate('shore')
      waterTrail.forEach((route,j)=>travel(route,n===j?'#086fe5':'#408aab',n===j?7:3.4,n===j?1:.24))
      const [x,y]=onRoute(a,k)
      pin(x,y)
      ;[[108,239],[405,54],[726,92],[645,312],[281,413]].forEach(([X,Y],j)=>{
        const active=n===j
        text(waterPlaces[j],X,Y,j===4?'#fff':active?'#005bca':'#223e58',active?25:21,'center',active?720:530,160,j!==4)
      })
      return waterPlaces[n]
    }
    if (i === 26) {
      const a=TAU*t,cx=405,cy=248,x=cx-192*cos(a),y=cy+183*sin(a),range=Math.hypot(cos(2*a)+.46,sin(2*a))/1.46,spring=cos(2*a)>=-1e-9
      const names=['朔','上弦','望','下弦','朔'],j=round(t*4)
      glow(91,cy,89,'#ffcf3e');if(!plate('sun',41,cy-50,100,100))sun(91,cy,46)
      oval(cx,cy,192,183,null,'#c0d6e4',2)
      dash(()=>path([[91,cy],[cx,cy],[x,y]],'#6894b3',2))
      const phase=.5*Math.atan2(-sin(2*a),cos(2*a)+.46),amplitude=Math.sqrt(1+.46**2+.92*cos(2*a))
      oval(cx,cy,78+28*amplitude,77-5*amplitude,gradient(cy-85,cy+85,'#66c9ff65','#1695e5c4'),'#1595ce',2,phase)
      if(!plate('planet',cx-65,cy-65,130,130))globe(cx,cy,65)
      dot(x,y,30,'#eeeef4','#fff',4);if(!plate('satellite',x-29,y-29,58,58))dot(x,y,28,'#b2bfca')
      const labels=[[187,293],[405,481],[631,293],[405,22]]
      labels.forEach(([X,Y],k)=>text(names[k],X,Y,k===j%4?blue:pale,k===j%4?23:19))
      notation('相对潮差',round(range*100)+'%',775,83,blue);text(spring?'较大':'较小',775,157,pale,18)
      for(let k=0;k<23;k++)box(740,392-k*10,70,6,k<round(23*range)?gradient(183,400,'#0078d4','#3fbfce'):'#e3ecf2',3)
      text(abs(t*4-j)<.005?names[j]:names[j]+'附近',775,437,snow,22)
      return '相对潮差 '+round(100*range)+'% · '+(spring?'较大':'较小')+' · '+names[j]+(abs(t*4-j)<.005?'':'附近')
    }
    if (i === 27) {
      const skyColor=gradient(24,359,'#203657','#597b9a','#f7cda2')
      box(56,24,788,330,skyColor,5)
      for(let j=0;j<101;j++)dot(65+(j*179.52)%762,33+(j*221.26)%160,1.11+.61*sin(18*j),'#ffffffe8')
      dot(125,92,29,'#fff5df');dot(138,87,27,'#2f4a69')
      for(let j=0;j<6;j++)weather(142+j*119,96+26*sin(2*j),221,false,limit(t*6-j))
      plate('station')
      arrow(293,283,293,124,'#ff9457',11);arrow(597,124,597,283,'#9de9ff',4+11*t)
      text('地面长波辐射',179,208,'#fff4df',21,'center',600,194,false)
      text('大气逆辐射',711,210,'#efffff',21,'center',600,185,false)
      text(t>.5?'地面净散热较弱':'地面净散热较强',450,407,'#483221',23,'center',630,310,false)
      rail(89,809,479)
      return `云量示意 ${round(t*100)}% · ${t>.5?'地面净散热较弱':'地面净散热较强'}`
    }
    if (i === 29) {
      const rent=u=>[100-100*u,75-45*u,53-9*u],v=rent(t),top=max(...v),j=v.indexOf(top),x=91+t*719
      const names=['商业','住宅','工业'],hues=['#ce4a1d','#058760','#126fc8']
      for(let m=0;m<=4;m++){
        const y=231-40*m
        line(91,y,810,y,'#c1d6e66b',1.6);text(String(25*m),75,y,pale,16,'right')
      }
      for(let a=0;a<3;a++){
        const c=hues[a]
        line(91,231-1.6*rent(0)[a],810,231-1.6*rent(1)[a],c,a===j?4.6:2.8)
        text(names[a]+'  '+(+v[a].toFixed(1)),185+258*a,36,c,22,'center',a===j?720:540)
      }
      plate('city',0,127,900,376)
      const y=231-1.6*top
      line(x,y,x,415,'#fff9',6);dash(()=>line(x,y,x,416,hues[j],2.5));pin(x,y,hues[j])
      line(91,418,810,418,'#fdfaf4',10);line(91,418,810,418,'#264259',5)
      for(let a=0;a<11;a++)dot(91+a*71.9,418,6,'#edf4fa','#12334b',2)
      pin(x,418,hues[j]);text('中心区',93,477,pale,19);text('城郊',806,477,pale,19)
      const winners=names.filter((_,j)=>abs(v[j]-top)<1e-8).join('与')
      text('示意竞租  ·  '+winners+(winners.length>2?'持平':'占优'),450,479,hues[j],24)
      return `最高竞租 · ${winners} · 相对值 ${+top.toFixed(1)}`
    }
    if (i === 30) {
      const x=126+648*t,into=3*round(100*t),out=100-round(100*t)
      plate('corridor')
      notation('原料  ·  3 t',into+' t·km',182,45,'#aa5413')
      notation('成品  ·  1 t',out+' t·km',720,45,blue)
      notation('总周转量',(into+out)+' t·km',450,45,snow)
      // Segment lengths encode tonne-kilometres on one common scale.
      const end=126+2.16*into
      line(126,117,774,117,'#e2e9f0',10)
      if(into)line(126,117,end,117,'#eb8836',10)
      if(out)line(end,117,end+2.16*out,117,blue,10)
      if(t>0)line(126,358,x,358,'#d76528',5)
      if(t<1)line(x,358,774,358,'#086fe4',5)
      oval(x,346,86,11,'#26374830');plate('foundry',x-73,217,146,124)
      text(`厂址  ${round(100*t)} km`,x,184,snow,22)
      pin(x,359)
      text('矿山',126,408,'#342317',21,'center',640,110,false)
      text('市场',774,408,'#342317',21,'center',640,110,false)
      rail(126,774,472);text('0',91,472,pale,18);text('100 km',819,472,pale,18)
      return '总周转量 '+(into+out).toFixed(1)+' t·km'
    }
  }
  draw.assets=i=>(fieldPlates[i]?.split(' ')||[]).map(name=>'relief-'+name)
  draw.surface=touchField
  draw.cover=(g,i,t,s,art)=>{draw(g,i,t,s,art,4,true);return true}
  window.OrbitSubject('geo', rows, draw)
})()
