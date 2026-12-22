;(() => {
  const rows=[
    ['一段河床的泥沙账','上游送来的泥沙少了，下游河床一定会降低吗？','固定黄河某段的来沙量，调节出沙量，找出河床由淤转冲的分界。','忽略支流等来源，河段存沙变化等于入沙减出沙。出沙多于入沙时，差额由冲刷河床补充。调水调沙要兼顾水量和来沙，图中数值为假设。','某时段入沙 60 份、出沙 80 份，河段净变化是多少？','减少 20 份','增加 20 份','增加 140 份','出沙量','20 份','100 份'],
    ['沙洲为什么换边','一条蛇形河道，两块沙洲为什么不在同一岸？','逐渐增大弯曲度，从上游顺流追踪两处弯道的外岸。','弯道主流通常偏向凹岸，冲刷较强。凸岸附近流速较低，容易形成边滩。连续反向弯曲时，凸岸也会换边。','弯道里哪一处更容易长出边滩？','凸岸近水处','凹岸冲刷处','河道任意处都相同','河道弯曲度','近直线','连续河曲'],
    ['谁能等到太阳当头','北纬 30° 的城市到夏至能看见太阳直射吗？','让地球走完从春分起的一年，追踪金色直射点与两条回归线。','地轴倾斜且公转中指向近似不变，直射点在南北回归线间往返。北纬 30° 在北温带，夏至正午太阳也未到天顶。','图中哪条纬线一年通常能迎来两次直射？','北纬 10°','北纬 30°','南纬 45°','年内位置','春分','次年春分'],
    ['同纬度的两座海港','沿同一纬线横穿副热带大洋，海水输送的热量方向相同吗？','把观察船从大洋西侧移到东侧，按箭头追溯海水来源。','北半球副热带大洋环流通常呈顺时针。大洋西侧的暖流把低纬热量带向较高纬，东侧寒流多由较高纬流向低纬，沿岸气候还会受风和地形影响。','图中从较低纬流向较高纬的是哪一支？','大洋西侧暖流','大洋东侧寒流','两支都向赤道','观测船所在海区','大洋西侧','大洋东侧'],
    ['太平洋的暖水向哪走','赤道东太平洋的冷水为什么有时难以到达表层？','从偏强信风调到偏弱信风，对照温跃层倾斜和东侧上升流。','信风偏强时，暖水更集中于西部，东部温跃层较浅，冷水更易上涌。偏弱时暖水向东扩展，东部温跃层加深，利于出现厄尔尼诺型暖异常。这里只比较典型状态。','厄尔尼诺型状态下，东部最可能出现什么变化？','温跃层加深','冷水上涌增强','表层温度必降','赤道信风','偏强','偏弱'],
    ['雪退后多了多少热','同样的阳光照在新雪和裸地上，地面吸收量能差多少？','固定到达地面的短波辐射为 100 份，调节地表反射率。','在这个不透光地表模型中，地面吸收与反射的短波之和为 100。地表吸收短波后能以长波向外辐射，近地面大气会吸收其中一部分。','反射率从 70% 降到 30%，吸收量怎样变化？','增加 40 份','减少 40 份','保持原值','地表反射率','深色地表 10%','积雪 90%'],
    ['从落水洞追踪一滴雨','石灰岩山地的小溪突然没了，它可能从哪里再出现？','沿裂隙下行，追踪水流从地表进入洞穴，再到山脚。','含二氧化碳的水沿裂隙溶蚀可溶性岩石，通道逐渐扩大。水流可经落水洞转入地下，在与地表相交处形成泉。','断流下方出现与上游相通的泉，最支持哪种推断？','存在地下通道','河水全部蒸发','岩层完全隔水','示踪水的位置','坡面','山脚泉口'],
    ['海岸的备用通道','如果只有一条路连着粮仓，积水会怎样影响供应？','抬升示意水位，比较低路、高路与粮仓先后受到的影响。','低洼交通线可能早于仓库本身受淹。把仓储和运输网络放在一起看，才能判断供应风险。图示为假想剖面，不能当成具体地区的水位预报。','低路被淹而高路仍通，哪项设计减少了供应中断风险？','设置不同高程的备用路线','把两条路都移到最低处','只统计仓库数量','情景水位','0 米','4 米'],
    ['山脊下的老岩层','看到谷地就能断定地下是向斜吗？','先辨认拱起岩层的核部，再增强顶部侵蚀，观察山脊变谷地。','岩层未倒转时，背斜核部岩层较老。顶部裂隙发育处可能受到较强侵蚀而成为谷地。构造类型应结合岩层弯曲与新老关系判断。','哪条证据更能确认一处背斜？','核部较老、两翼较新','地表是一座山','有一条小河','核部侵蚀量','几乎未蚀','顶部成谷'],
    ['两个港口的正午差','同一时刻，东边港口的日影为什么已经转过去了？','固定甲港地方时为 12 点，让乙港在东西两侧移动。','地球自西向东自转，24 小时转约 360°。经度相差 15°，地方时相差 1 小时，偏东者较早迎来正午。这里计算太阳地方时。','乙港在甲港以东 30°，此时乙港地方时为多少？','14 时','10 时','12 时','乙港相对经度','偏西 60°','偏东 60°'],
    ['把草地切开来看','土壤颜色更深，就能说母岩一定不同吗？','保持母质一致，增加植物残体输入，观察表层与下部的差别。','母质提供矿物基础。生物残体经分解和转化形成土壤有机质，其他条件相近时，表层腐殖质增多往往使颜色加深。水分和矿物等也会影响颜色。','母质相同的两块地，哪种变化能使表土有机质积累更多？','有机质输入超过分解损失','只增加砾石量','移走所有残体','有机质净积累','少','多'],
    ['谷底小镇的风向标','晴朗山谷里，沿坡小旗为什么会在入夜后转向？','从白天移向夜间，比较坡面与同高度空气的温差和风向。','白天坡面受热较快，邻近空气沿坡上升，形成谷风。夜间坡面冷却，较冷空气沿坡下滑，形成山风。此处忽略背景风。','夜间坡面明显变冷时，近坡风往哪里吹？','沿坡吹向谷底','沿坡吹向山顶','一定自西向东','坡面相对温度','白天偏暖','夜间偏冷'],
    ['气象图上的疏与密','同样相差 4 百帕，等压线变密后风为什么常会加快？','缩小相邻等压线的实际距离，比较气压梯度力箭头。','单位距离气压差越大，水平气压梯度力越强，方向垂直等压线指向低压。风向还受地转偏向力和摩擦力影响，不能直接把力当作风。','相同气压差下，间距减半，气压梯度大小怎样变？','增至两倍','减至一半','方向必定反转','等压线间距','200 千米','50 千米'],
    ['雨落进两种街区','同样下一场雨，为什么铺满硬地的街区往往更快积水？','把一部分草地变成硬地，对照径流、下渗和其他去向。','本次降雨按事件结束时的去向分账。硬化地面使下渗减少，其他条件不变时地表径流增大，可能增加排水压力。示例不代表固定比例。','总雨量 100 份，径流 55 份，截留等占 15 份，下渗多少？','30 份','45 份','70 份','硬地覆盖','草地为主','硬地为主'],
    ['从赤道到极地换三次车','近地面空气从副热带出发，会一路吹到北极吗？','沿北半球纬度带移动定位针，比较三圈环流的近地面风向。','理想三圈环流中，赤道与副极地附近空气上升，副热带与极地附近下沉。北半球近地面依次是东北信风、盛行西风和极地东风。实际风带随季节移动。','北纬 45° 的理想近地面风带是哪一带？','盛行西风带','东北信风带','极地东风带','北纬','0°','90°']
  ]
  const bend=y=>19*(1-Math.cos(Math.max(0,200-y,y-320)/50))
  // Ideal local solar time, level horizon, no refraction. Return a unit vector in
  // east, north and up. Day length follows from the zero of the up component.
  function sky(latitude,declination,hour){
    const deg=Math.PI/180,phi=latitude*deg,delta=declination*deg,H=(hour-12)*15*deg
    const s=Math.sin(phi)*Math.sin(delta),a=Math.cos(phi)*Math.cos(delta)
    const east=-Math.cos(delta)*Math.sin(H),north=Math.cos(phi)*Math.sin(delta)-Math.sin(phi)*Math.cos(delta)*Math.cos(H)
    const up=Math.min(1,Math.max(-1,s+a*Math.cos(H))),altitude=Math.asin(up)/deg
    const daylight=Math.abs(a)+Math.abs(s)<1e-10?null:s+a<1e-10?0:s-a>=-1e-10?24:24*Math.acos(-s/a)/Math.PI
    return {east,north,up,altitude,daylight,shadow:up<1e-9?null:Math.hypot(east,north)/up}
  }
  function draw(c,i,t,phase=0,view={}){
    const ink='#112f47',muted='#40627a',blue='#0869b7',ice='#80d7ff',teal='#007d69',white='#fff',red='#cf4e32',gold='#ffba28'
    const pi=Math.PI,rad=pi/180,sin=Math.sin,cos=Math.cos,n=Math.round
    const box=(x,y,w,h,col,r=0)=>{c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
    const shade=(a,b,y=80,y2=432)=>{const g=c.createLinearGradient(0,y,0,y2);g.addColorStop(0,a);g.addColorStop(1,b);return g}
    const text=(s,x,y,col=ink,size=22,align='center')=>{c.font=`600 ${size}px "Segoe UI","Microsoft YaHei",sans-serif`;c.fillStyle=col;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y)}
    const path=(pts,col,w=0)=>{c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);if(w){c.lineWidth=w;c.strokeStyle=col;c.stroke()}else{c.fillStyle=col;c.closePath();c.fill()}}
    const line=(x,y,a,b,col,w=3)=>path([[x,y],[a,b]],col,w)
    const dot=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,2*pi);c.fill()}
    function arrow(x,y,a,b,col,w=5){
      const angle=Math.atan2(b-y,a-x),d=Math.min(17,Math.hypot(b-y,a-x)*.34)
      const wing=s=>[a-d*cos(angle+s*.51),b-d*sin(angle+s*.51)]
      line(x,y,a-.48*d*cos(angle),b-.48*d*sin(angle),col,w);path([[a,b],wing(1),wing(-1)],col)
    }
    const samples=(count,fn)=>Array.from({length:count+1},(_,k)=>fn(k/count))

    function result(label,value,caption){
      if(view.detail)Object.assign(view.detail,{metrics:[[label,value]],caption})
      c.restore();box(18,449,864,58,white,16);text(label,39,479,muted,20,'left');text(value,325,479,blue,24);text(caption,861,479,ink,21,'right')
      return `${label} ${value} · ${caption}`
    }
    c.lineJoin='round';c.lineCap='round';box(0,0,900,520,white)
    if(!view.clean){text(rows[i][0],34,36,ink,23,'left');text(draw.spatial.includes(i)?'地理空间模型':'地理探究',862,36,muted,18,'right')}
    if(draw.spatial.includes(i)){
      function report(label,value,label2,value2,caption){
        if(view.detail)Object.assign(view.detail,{metrics:[[label,value],[label2,value2]],caption})
        if(view.modelOnly)return `${label} ${value} · ${label2} ${value2} · ${caption}`
        for(const [k,v,y,col] of [[label,value,134,blue],[label2,value2,263,ink]]){
          text(k,610,y,muted,19,'left');text(v,610,y+48,col,v.length>7?26:33,'left')
        }
        line(610,224,856,224,'#d5e4f2',1)
        text(caption,450,481,muted,20);return `${label} ${value} · ${label2} ${value2} · ${caption}`
      }
      function extra(s,y=379,col=teal,size=19){
        if(view.detail)view.detail.extra=s
        if(!view.modelOnly)text(s,610,y,col,size,'left')
      }
      const shadow=(x,y,w,h)=>{for(let j=12;j>0;j--){c.beginPath();c.ellipse(x,y,w*j/12,h*j/12,0,0,pi*2);c.fillStyle=`rgba(27,57,102,${(13-j)*.0025})`;c.fill()}}
      if(i===2||i===9||i===14){
        const lat=i===2?Math.asin(sin(23.44*rad)*sin(2*pi*t))/rad:0,lon=i===9?n(t*120)-60:0
        if(i===2&&view.horizon){
          const place=view.probe?.lat??30,hour=view.hour??12,solar=sky(place,lat,hour),{east,north,up,altitude,daylight}=solar
          const az=view.yaw??-.27,tilt=Math.min(.77,Math.max(.21,.54+(view.pitch||0)*.53))
          const ca=cos(az),sa=sin(az),ct=cos(tilt),st=sin(tilt),cx=299,cy=267,R=177
          const project=(x,y,z)=>[cx+x*ca+y*sa,cy-(y*ca-x*sa)*st-z*ct,(y*ca-x*sa)*ct-z*st]
          const coord=a=>`${Math.abs(a).toFixed(1)}°${Math.abs(a)<.05?'':a>0?'N':'S'}`
          const time=v=>{const minutes=n(v*60);return `${String(Math.floor(minutes/60)).padStart(2,'0')}:${String(minutes%60).padStart(2,'0')}`}
          const ring=(r,z=0)=>samples(120,u=>project(r*sin(2*pi*u),r*cos(2*pi*u),z))
          const lit=up>1e-9,metal=shade('#eeffff','#5783ae',cy-30,cy+125)
          const track=samples(144,j=>{const q=sky(place,lat,24*j);return {...q,p:project(R*q.east,R*q.north,R*q.up),hour:j*24}})
          const glass=c.createRadialGradient(cx-52,cy-67,18,cx,cy,R)
          glass.addColorStop(0,'#ffffff14');glass.addColorStop(.78,lit?'#6fb0f42a':'#4f79ad33');glass.addColorStop(1,'#4e9ee64d')
          shadow(cx,cy+16,215,st*221)
          const base=ring(R+15,-11),edge=ring(R+15),face=ring(R+9)
          path(base,'#486f9e');path(base,'#96b4d6',3)
          path([...edge.slice(0,121),...base.slice().reverse()],metal)
          path(edge,'#799cc6');path(edge,'#bbcde2',2)
          path(face,shade(lit?'#e7f4fd':'#84a2bf',lit?'#ffffff':'#d7e6f2',161,375));path(face,'#e2f6ff',2)
          for(const r of [47,91,136,172])path(ring(r),'#6497bb66',1)
          for(let j=0;j<72;j++){
            const a=j*5*rad
            path([project(176*sin(a),176*cos(a),0),project((j%6?170:161)*sin(a),(j%6?170:161)*cos(a),0)],'#447098ab',j%6?1:2.3)
          }
          for(let j=0;j<6;j++)path([project(156*sin(j*pi/6),156*cos(j*pi/6),0),project(-156*sin(j*pi/6),-156*cos(j*pi/6),0)],'#5486ab4c',1.2)
          const dome=samples(90,j=>[cx+R*cos(j*pi),cy-R*sin(j*pi)])
          const arc=samples(90,j=>[cx-R*cos(j*pi),cy+R*st*sin(j*pi)])
          path([...dome,...arc],glass);path(dome,'#8ab8df88',1.6)
          for(const a of [0,pi/4,pi/2,3*pi/4]){
            const meridian=samples(60,k=>project(R*cos(k*pi)*cos(a),R*cos(k*pi)*sin(a),R*sin(k*pi)))
            path(meridian,'#759ab54d',1.25)
          }
          for(let k=1;k<track.length;k++){
            const q=track[k],prior=track[k-1],above=q.up>1e-9
            if(!above)continue
            path([prior.p,q.p],'#f7b2443f',8);path([prior.p,q.p],'#e78915',2.7)
            if(k%6===0){dot(q.p[0],q.p[1],k%18===0?4.3:2.8,'#fff6d9');dot(q.p[0],q.p[1],k%18===0?3.2:1.8,'#bf6806')}
            view.targets?.push({kind:'sunpath',x:q.p[0],y:q.p[1],hour:q.hour})
          }
          const gnomon=49,peg=project(0,0,gnomon),sun=project(east*R,north*R,up*R)
          if(lit){
            const factor=Math.min(gnomon/up,164/Math.max(.00001,Math.hypot(east,north)))
            const last=project(-east*factor,-north*factor,0)
            path([[cx,cy],last],'#31477735',12);path([[cx,cy],last],'#314777a6',6)
            dot(last[0],last[1],4,'#425c87')
            c.setLineDash([4,5]);path([sun,[cx,cy]],'#b66511bb',1.65);c.setLineDash([])
          }
          path(ring(12),'#7096b1');path(ring(10,3),'#f6fafc')
          const chrome=c.createLinearGradient(cx-5,0,cx+5,0);chrome.addColorStop(0,'#233f62');chrome.addColorStop(.3,'#9dc6dc');chrome.addColorStop(.52,'#f5fdff');chrome.addColorStop(1,'#2f4c6e')
          box(cx-5,peg[1],10,cy-peg[1],chrome,3);dot(cx,peg[1],5,'#426085');dot(cx-1,peg[1]-1,2,white)
          if(lit){
            const [x,y]=sun,g=c.createRadialGradient(x,y,2,x,y,42)
            g.addColorStop(0,'#fffde9');g.addColorStop(.4,'#ffb32a8e');g.addColorStop(1,'#ffbe3800');dot(x,y,42,g)
            dot(x,y,13,'#f8a01f');dot(x,y,11,shade('#fffceb','#ffbc25',y-11,y+10));dot(x-4,y-5,3,'#ffffe8')
          }
          for(const [x,y,label] of [[0,1,'北'],[0,-1,'南'],[-1,0,'西'],[1,0,'东']]){
            const [a,b]=project(221*x,221*y,0)
            if(!lit||Math.hypot(a-sun[0],b-sun[1])>29)text(label,a,b,label==='北'?red:muted,18)
          }
          const span=daylight==null?'地平线临界':daylight===0?'极夜':daylight===24?'极昼':`${Math.floor(n(daylight*60)/60)} 时 ${n(daylight*60)%60} 分`
          const status=!lit?'无直射光':solar.shadow<.005?'日影近零':`影长约为杆高 ${solar.shadow>99?'99 倍以上':solar.shadow.toFixed(2)+' 倍'}`
          extra(`${coord(place)}　${time(hour)}`,379,teal,19)
          const state=report('此时太阳高度',`${(Math.abs(altitude)<.05?0:altitude).toFixed(1)}°`,'理论昼长',span,`${status} · 日影超出盘面时截断 · 采用太阳地方时`)
          return `${state} · ${coord(place)} ${time(hour)}`
        }
        const cx=297,cy=244,r=172,azimuth=view.yaw??-.27,pitch=i===14?Math.max(.08,.58+(view.pitch||0)):(view.pitch||0)+.17,heading=105*rad+azimuth
        const point=(la,lo)=>{
          const a=la*rad,b=lo*rad-azimuth,u=cos(a)*sin(b),v=sin(a),w=cos(a)*cos(b)
          return [cx+r*u,cy-r*(v*cos(pitch)-w*sin(pitch)),w*cos(pitch)+v*sin(pitch)]
        }
        const g=c.createRadialGradient(cx,cy,r-3,cx,cy,r+41);g.addColorStop(0,'#8bcaff9e');g.addColorStop(.32,'#d7f0ff75');g.addColorStop(1,'#ffffff00');dot(cx,cy,r+42,g)
        shadow(cx,434,158,16)
        const ocean=c.createRadialGradient(cx-65,cy-87,9,cx,cy,r);ocean.addColorStop(0,'#76cafa');ocean.addColorStop(.77,'#2779bd');ocean.addColorStop(1,'#18548d');dot(cx,cy,r,ocean)
        view.globe?.(c,{cx,cy,r,heading,pitch,latitude:lat*rad,solarLongitude:105*rad,illumination:view.light!==false,clouds:view.clouds!==false})
        // Draw only the part of each geodesic on the visible hemisphere.
        function trace(fn,col,w=1){
          let pts=[]
          for(let j=0;j<=128;j++){
            const p=fn(j/128)
            if(p[2]>=0)pts.push(p)
            if(p[2]<0||j===128){if(pts.length>1)path(pts,col,w);pts=[]}
          }
        }
        const parallel=(a,col,w)=>trace(u=>point(a,u*360-180),col,w)
        if(view.grid!==false){
          for(let j=-180;j<180;j+=30)trace(u=>point(180*u-90,j),'#ffffff64',1)
          for(let j=-60;j<=60;j+=30)parallel(j,'#ffffff64',1)
        }
        const marker=(a,b,col)=>{
          const [x,y,z]=point(a,b);if(z<0)return false
          dot(x,y,15,col+'41');dot(x,y,8,white);dot(x,y,5,col);return true
        }
        view.targets?.push({kind:'planet',cx,cy,r,pitch,azimuth})
        if(i===14){
          const latitude=n(90*t),belt=Math.floor(latitude/30),border=latitude%30===0
          const bands=['东北信风带','盛行西风带','极地东风带'],cells=['低纬环流','中纬环流','高纬环流']
          const pressure=['赤道低气压带','副热带高气压带','副极地低气压带','极地高气压带']
          const wind=border?pressure[belt]:bands[belt]
          for(const a of [0,30,60])parallel(a,'#f4fdffdb',1.8)
          // Direction of near-surface motion follows the meridional and zonal components.
          for(let m=0;m<3;m++){
            if(!border&&m===belt)for(let j=2;j<=28;j+=2)parallel(30*m+j,'#fff17836',5)
            if(view.wind===false)continue
            const v=m===1?1:-1
            for(let k=0;k<8;k++){
              const track=u=>point(30*m+15+v*(u-.5)*16,k*45+v*(u-.5)*(m===2?32:21))
              const lineData=samples(12,track)
              if(lineData.some(pt=>pt[2]<.125))continue
              const col=!border&&m===belt?'#ffcf49':'#f3fbff'
              path(lineData,'#0c4e89a1',5);path(lineData,col,2.3)
              const a=lineData[10],b=lineData[12],phi=Math.atan2(b[1]-a[1],b[0]-a[0])
              const tip=q=>[b[0]-10*cos(phi+q*.48),b[1]-10*sin(phi+q*.48)]
              path([tip(-1),b,tip(1)],col,2.7)
              const pulse=track((phase*.43+k*.23)%1);dot(pulse[0],pulse[1],2.5,col)
            }
          }
          parallel(latitude,'#ffae2d',3);marker(latitude,azimuth/rad,'#ff9b18')
          extra(border?(belt%2?'下沉气流':'上升气流'):`${cells[belt]} · ${belt===1?'向东北':'向西南'}`)
          return report('北纬',`${latitude}°`,border?'气压带':'近地面风带',wind,border?'俯视北半球 · 理想模型把气压带中心放在整 30° 处':view.wind===false?'金线标示当前纬度，打开气流方向比较风向':'沿金线看近地面气流 · 风向按来向命名，箭头指向去向')
        }
        if(view.probe)marker(view.probe.lat,view.probe.lon,'#ff6162')
        if(i===2){
          for(const a of [23.44,0,-23.44])parallel(a,'#e2f6ffd0',1.5)
          parallel(view.probe?.lat??30,'#75e8f6',2);parallel(lat,'#ffca51',2.3)
          const visible=marker(lat,0,'#ffab19')
          const season=['春分','夏至','秋分','冬至','春分'][n(4*t)]
          const place=view.probe?.lat??30,altitude=90-Math.abs(lat-place)
          extra(`正午太阳高度 ${altitude.toFixed(1)}°`,380,teal,20)
          const coord=a=>`${Math.abs(a).toFixed(1)}°${Math.abs(a)<.05?'':a>0?'N':'S'}`
          return report('太阳直射纬度',coord(lat),view.probe?'所选地点纬度':'参照纬线',coord(place),altitude<0?'极夜 · 所选地点正午的太阳仍在地平线下':`${season}附近 · 金线标示直射纬线，${visible?'直射点在可见一面':'直射点在背面，转动地球寻找'}`)
        }
        for(const [a,col] of [[0,white],[lon,'#ffca51']]){trace(u=>point(180*u-90,a),col,2.6);marker(0,a,col)}
        const timeFor=a=>{const minutes=(720+n(a*4)+1440)%1440;return `${String(Math.floor(minutes/60)).padStart(2,'0')}:${String(minutes%60).padStart(2,'0')}`}
        const time=timeFor(lon)
        extra(`甲港 12:00    ·    乙港 ${time}`,380)
        return report('相对经度',`${Math.abs(lon)}°${lon>0?' E':lon<0?' W':''}`,'乙港地方时',time,view.probe?`所选地点相差 ${Math.abs(view.probe.lon).toFixed(1)}°，太阳地方时约 ${timeFor(view.probe.lon)}`:'白线为甲港经线，金线为乙港经线 · 每 1° 相差 4 分钟')
      }
      if([0,1,3,4,5,6,7,11,13].includes(i)){
        const az=(i===3?.18:i===4?.3:.52)+(view.yaw||0),rise=Math.min(1.25,Math.max(.27,(i===3?1.03:i===4?.43:.61)+(view.pitch||0)))
        const ca=cos(az),sa=sin(az),cr=cos(rise),sr=sin(rise),X=193,Y=136
        const scale=Math.min(1.18,264/(X*Math.abs(ca)+Y*Math.abs(sa)),190/((X*Math.abs(sa)+Y*Math.abs(ca))*sr+112*cr))
        const project=([x,y,z=0])=>[297+scale*(x*ca-y*sa),252+scale*((x*sa+y*ca)*sr-(z-19)*cr),(x*sa+y*ca)*cr+z*sr]
        const p=(x,y,z=0)=>project([x,y,z]),point=(x,y,z)=>p(x,y,z).slice(0,2)
        const surface=(list,col,w=0)=>path(list.map(project),col,w),segment=(a,b,col,w=1)=>surface([a,b],col,w)
        const square=(x,y,w,h,z,col)=>surface([[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z]],col)
        const lattice=(a,b,j)=>a.map((v,k)=>v+(b[k]-v)*j)
        function block(x,y,z,w,h,H,colors){
          const bottom=[[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z]],top=bottom.map(([x,y])=>[x,y,z+H])
          for(const [j,col] of [[ca>=0?2:0,colors[1]],[sa>=0?1:3,colors[2]]]){
            const a=(j+1)%4;surface([bottom[j],bottom[a],top[a],top[j]],col)
          }
          surface(top,colors[0]);surface([...top,top[0]],'#ffffff6a',.9)
        }
        const objects=[]
        const place=(x,y,z,fn)=>objects.push({depth:p(x,y,z)[2],fn})
        function tree(x,y,z,size){
          place(x,y,z,()=>{
            segment([x,y,z],[x,y,z+size*.96],'#8b7351',size*.13*scale)
            const [u,v]=p(x,y,z+size*.96),r=size*.49*scale
            for(const [dx,dy,m] of [[-.31,-.03,.83],[.27,0,.8],[0,-.5,.84]]){
              const a=u+dx*r,b=v+dy*r,g=c.createRadialGradient(a-r*.32,b-r*.41,0,a,b,r*m)
              g.addColorStop(0,'#b1de73');g.addColorStop(.55,'#64bb76');g.addColorStop(1,'#217b63');dot(a,b,r*m,g)
            }
          })
        }
        function house(x,y,z,w,h,H){
          place(x,y,z,()=>{
            const x0=x-w/2,y0=y-h/2
            block(x0,y0,z,w,h,H,['#f5fbff','#dae5ef','#91abc3'])
            const corners=[[x0,y0,z],[x0+w,y0,z],[x0+w,y0+h,z],[x0,y0+h,z]]
            for(const side of [ca>=0?2:0,sa>=0?1:3]){
              const a=corners[side],b=corners[(side+1)%4],cols=side%2?3:4
              for(let j=0;j<cols;j++)for(let k=0;k<Math.floor(H/12);k++){
                const origin=lattice(a,b,(j+.2)/cols),end=lattice(a,b,(j+.8)/cols)
                origin[2]+=7+12*k;end[2]=origin[2];segment(origin,end,i===11&&t>.54?'#ffcb68':'#557ca3',4*scale)
              }
            }
            block(x0-1,y0-1,z+H,w+2,h+2,3,['#f6faff','#9db8ce','#65859f'])
            block(x-6,y-5,z+H+3,12,10,4,['#d9e5ef','#98b2c4','#7994aa'])
          })
        }
        function drawObjects(){for(const {fn} of objects.sort((a,b)=>a.depth-b.depth))fn()}
        function disc(x,y,z,r,col){surface(samples(24,u=>[x+r*cos(u*2*pi),y+r*sin(u*2*pi),z]),col)}
        function route(pts,color,w){
          const projected=pts.map(project),b=projected.at(-1),a=projected.at(-2)
          const length=Math.max(1,Math.hypot(b[0]-a[0],b[1]-a[1])),ux=(b[0]-a[0])/length,uy=(b[1]-a[1])/length
          const tip=(dx,dy)=>[b[0]-dx*ux-dy*uy,b[1]-dx*uy+dy*ux]
          path(projected.slice(0,-1).concat([tip(Math.min(9,length),0)]),color,w)
          path([tip(0,0),tip(15,-7.5),tip(11,0),tip(15,7.5)],color)
          const u=(phase*.38%1)*(pts.length-1),j=Math.floor(u),v=lattice(projected[j],projected[j+1],u-j)
          dot(v[0],v[1],3,white)
        }
        shadow(304,410,226,30)
        if(i===0){
          // Fixed sediment input, variable output. The dotted bed is a reference plane.
          const out=n(20+80*t),net=60-out,front=ca>0?1:-1,near=front*Y,far=-front*Y
          const bed=x=>-6+net*.92*(.4+.6*Math.cos(x/137)**2)+2.3*sin(x/23)+1.3*sin(x/9)
          const trace=(y,v=0)=>samples(88,r=>{const x=2*X*r-X;return [x,y,bed(x)+v]})
          block(-X,-Y,-85,2*X,2*Y,26,['#b78755','#b8916e','#84674b'])
          const edge=sa>0?X:-X,layer=(y,q,col)=>surface([...trace(y,q),[X,y,-59],[-X,y,-59]],col)
          for(const [q,col,side] of [[0,'#e6bf84','#b99459'],[-8,'#d8a864','#b28142'],[-19,'#ba8257','#945e3a']]){
            surface([[edge,near,-59],[edge,far,-59],[edge,far,bed(edge)+q],[edge,near,bed(edge)+q]],side)
            layer(near,q,col)
          }
          surface([...trace(far),...trace(near).reverse()],'#e2b374')
          for(let j=0;j<156;j++){
            const x=(j*71)%380-190,y=(j*37)%251-125,z=bed(x)
            dot(...point(x,y,z+.1),1+j%3*.5,j%2?'#eac992':'#9367356e')
            dot(...point(x,near,-56+(z+54)*(j*53%100)/100),.6+j%3*.42,j%2?'#61371344':'#ffecc469')
          }
          const inside=far*.63
          block(-X,Math.min(far,inside),-58,2*X,Math.abs(far-inside),135,['#93c47a','#936344','#bb8b56'])
          for(let j=0;j<18;j++){
            const x=-172+j*20,y=far*(.78+.1*sin(j*21));disc(x+3,y+4,77,9,'#195b4830');tree(x,y,77,10+6*(j%3))
          }
          drawObjects()
          if(!view.bare){
            const level=59
            surface([[edge,inside,level],[edge,near,level],[edge,near,bed(edge)],[edge,inside,bed(edge)]],'#368bc582')
            surface([[X,near,level],[-X,near,level],...trace(near)],shade('#6ecfeeb3','#328cb4a8'))
            square(-X,Math.min(inside,near),2*X,Math.abs(inside-near),level,'#37b8dd8c')
            for(let k=0;k<34;k++){
              const x=-192+((k*71.153+phase*26)%367),y=front*(-76+(k*47.863)%205)
              segment([x,y,level+.6],[x+5+k%13,y,level+.6],'#ccf8ffc4',1.4)
            }
            for(let j=0;j<100;j++){
              const x=-X+(phase*53+j*147.437)%(2*X),z=bed(x)
              if((j*97)%100>=(x<0?60:out))continue
              dot(...point(x,front*((j*71)%196-72),z+4+(50-z)*(j*17%103)/103),2.15,'#fff1be')
            }
          }
          if(view.baseline!==false){
            c.setLineDash([7,5]);segment([-X,near,-6],[X,near,-6],'#274a67',2.1);segment([edge,near,-6],[edge,far,-6],'#274a67',2.1);c.setLineDash([])
          }
          for(const [x,v,col] of [[-180,60,'#0c648e'],[42,out,'#136d68']]){
            const len=40+v*.95;route([[x,0,76],[x+len*.53,0,76],[x+len,0,76]],col,3+v*.043)
          }
          extra('入沙固定为 60 份')
          return report('出沙量',`${out} 份`,'河段存沙',`${net>0?'+':''}${net} 份`,(net===0?'冲淤平衡':net>0?'入多出少，净淤积':'出多入少，净冲刷')+(view.baseline===false?'':' · 虚线为原河床平均高度'))
        }
        if(i===3){
          const coast=(a,y)=>a*(154+9*sin(y/26+a)+7*cos(y/13+1.7*a))
          block(-X,-Y,-44,X*2,Y*2,50,[shade('#228fc4','#7ce1ea',100,356),'#2a92c3','#226a9c'])
          for(let j=0;j<94;j++){
            const x=(j*74.3+20*phase)%348-178,y=j*67.9%256-126
            segment([x,y,7],[x+5+j%9,y,7],'#e0fcff61',1.2)
          }
          for(const sign of [-1,1]){
            for(const [d,color] of [[12,'#9be5e8'],[6,'#f5dfad'],[0,'#8ebd73']]){
              const shore=samples(72,u=>{const y=(u*2-1)*Y;return [coast(sign,y)-d*sign,y,8]})
              surface([...shore,[X*sign,Y,8],[X*sign,-Y,8]],color)
            }
            for(let j=0;j<16;j++){
              const y=(j*73%242)-121,x=coast(sign,y)+sign*(10+j%7)
              disc(x+1,y+2,9,7,'#2a814c55');tree(x,y,9,7+j%6)
            }
          }
          drawObjects()
          // North is the far side at the default camera. Keep the compass attached to the model.
          const loops=[[[ -92,89,10],[-118,35,10],[-116,-39,10],[-88,-89,10]],
            [[-80,-91,10],[-6,-102,10],[84,-92,10]],[[91,-89,10],[116,-40,10],[118,29,10],[92,89,10]],[[80,92,10],[0,101,10],[-81,92,10]]]
          if(view.flow!==false)for(const [j,points] of loops.entries()){
            surface(points,'#ffffffaa',10*scale);route(points,j===0?'#dc5134':j===2?'#0965bf':'#166d9a',5.8*scale)
          }
          const north=point(0,-59,12),south=point(0,-24,12);arrow(...south,...north,'#135780',3)
          const labelP=point(0,-74,12);text('北',...labelP,'#153c5d',18)
          const x=-117+234*t
          c.setLineDash([5,5]);segment([-117,0,12],[117,0,12],white,2);c.setLineDash([])
          view.targets?.push({kind:'course',a:point(-117,0,12),b:point(117,0,12)})
          for(let k=0;k<3;k++){
            const q=x-23-k*12;if(q<-147)break
            segment([q,0,7],[q-9,6,7],'#ffffff99',1.6);segment([q,0,7],[q-9,-6,7],'#ffffff99',1.6)
          }
          const hull=[[x-20,-9,15],[x+11,-9,15],[x+24,0,15],[x+11,9,15],[x-20,9,15]]
          surface(hull,'#193f65');surface(hull,'#fff',2);segment([x,0,15],[x,0,55],ink,2)
          surface([[x,0,54],[x+19,0,21],[x,0,21]],'#ffdf7b');surface([[x-2,0,52],[x-2,0,21],[x-17,0,21]],white)
          const area=t<.27?'西部暖流':t>.73?'东部寒流':'大洋中部'
          extra('北半球 · 船沿同一纬线前进')
          return report('航线进度',`${n(t*100)}%`,'所在海区',area,t<.27?'西部暖流由低纬流向高纬':t>.73?'东部寒流由高纬流向低纬':'副热带大洋环流理想示意 · 沿虚线拖动帆船')
        }
        if(i===4){
          const top=61,floor=-84,near=ca>=0?Y:-Y,far=-near,edge=sa>0?X:-X
          const west=n(189-94*t),east=n(30+128*t),boundary=x=>top-.64*(west+(east-west)*(x+X)/(2*X))
          const layer=(a,b)=>{
            const u=boundary(a[0]),v=boundary(b[0])
            surface([[...a,floor],[...b,floor],[...b,v],[...a,u]],shade('#37bbde','#10467d',136,373))
            surface([[...a,u],[...b,v],[...b,top],[...a,top]],shade('#ffc366','#f16c37',169,351))
            segment([...a,u],[...b,v],'#fff',2.5)
          }
          layer([-X,near],[X,near]);layer([edge,far],[edge,near])
          square(-X,-Y,X*2,Y*2,top,shade('#f69c43','#ffe084',133,286))
          for(let j=0;j<60;j++){
            const x=X-6-(j*89.23+phase*21)%(2*X-19),y=j*93.79%255-127
            segment([x,y,top+.3],[x-10,y,top+.3],'#fff6b797',1.6)
          }
          for(const sign of [-1,1]){
            const x=sign*(X-28)
            for(let j=0;j<=10;j++){
              const z=top-12.8*j;segment([x,near,z],[x+(j%5?6:13)*sign,near,z],'#ffffffbf',1.2)
            }
            if(view.flow!==false)route([[135,sign*66,103],[46-t*16,sign*66,103],[-162+163*t,sign*66,103]],'#107abc',7-3*t)
          }
          if(view.flow!==false)for(const x of [80,121,158]){
            route([[x-11,near,floor+11],[x,near,boundary(x)-10],[x,near,boundary(x)+8]],'#88edff',5-2.7*t)
          }
          for(const sign of [-1,1]){
            const [x,y]=p(sign*160,0,top+3);dot(x,y,16,'#ffffffe3');text(sign<0?'西':'东',x,y,ink,18)
          }
          extra('橙色为暖水 · 蓝色为冷水')
          return report('西部温跃层',`${west} 格深`,'东部温跃层',`${east} 格深`,t<.3?'偏强信风 · 东部冷水上涌增强':t>.7?'偏弱信风 · 东部暖水层增厚':'接近中间状态 · 白线示意温跃层位置')
        }
        if(i===5){
          const reflected=n(10+80*t),absorbed=100-reflected,h=-8,sun=[-123,-31,131],bounce=[116,24,131]
          block(-X,-Y,-68,2*X,2*Y,18,['#ad825c','#ae8159','#835e42'])
          block(-X,-Y,-50,2*X,2*Y,42,['#83674c','#987254','#805536'])
          const drift=(x,y)=>.12*sin(x*.055)+.09*sin(y*.06)+.1*cos(.1*y-.043*x)
          for(let j=0;j<82;j++){
            const x=-181+j*139%363,y=-128+j*83%248
            disc(x,y,h+.1,2+j%5,'#502d2239')
          }
          // Show an illustrative change in cover. The readout is the prescribed albedo.
          if(t>0){
            const edge=samples(68,u=>{const y=Y*(2*u-1);return [X*(1-2*t+Math.sin(t*pi)*drift(.63*y,y)),y,h+.5]})
            surface([...edge,[X,Y,h+.5],[X,-Y,h+.5]],shade('#cde3f2','#f8fcff',160,332))
            surface(edge,'#c4d9e7',3)
            for(let j=0;j<63;j++){
              const y=j*67%248-124,x=X*(1-2*t+Math.sin(t*pi)*drift(.63*y,y)),q=x+(X-x)*(j*47%61)/61
              if(q<X-11&&q>x+4)segment([q,y,h+1],[q+7,y,h+1],j%3?'#bad4e67c':'#ffffffe1',1.7)
            }
          }
          for(let j=0;j<15;j++){
            const x=-178+24*j,y=-109+8*sin(37*j),z=h+3
            disc(x+5,y+4,z,10,'#22414c25');tree(x,y,z,15+7*sin(j*.7))
          }
          drawObjects()
          const origin=[0,0,h+1],spot=(a,b,v)=>lattice(a,b,v),ray=(a,b,col,w)=>{
            surface([a,b],col+'26',w*2.2);route([a,spot(a,b,.58),b],col,w)
          }
          const [sx,sy]=p(...sun),light=c.createRadialGradient(sx-7,sy-7,1,sx,sy,23)
          light.addColorStop(0,'#fffbd3');light.addColorStop(.53,'#ffd05a');light.addColorStop(1,'#ffa329')
          ray(sun,origin,'#e79421',6);ray(origin,bounce,'#147bd7',1.4+reflected*.069)
          disc(0,0,h+2,20,'#ffc43981');disc(0,0,h+3,9,'#fff6bc')
          const front=ca>=0?Y:-Y
          c.setLineDash([5,5]);segment(origin,[0,front,h+1],'#087e69',2);c.setLineDash([])
          ray([0,front,h+1],[0,front,-59],'#007562',1.6+absorbed*.07)
          if(view.infrared!==false){
            const wave=samples(48,u=>[141+6*sin(8*pi*u+phase),81,h+104*u])
            route(wave,'#de5141',3)
          }
          dot(sx,sy,35,'#ffcc5722');dot(sx,sy,27,'#ffbe503d');dot(sx,sy,23,light)
          extra(`短波吸收 ${absorbed} 份`)
          return report('地表反射率',`${reflected}%`,'短波反射',`${reflected} 份`,`短波收支 100 = ${reflected} + ${absorbed}`+(view.infrared===false?'':' · 红色波纹另示长波辐射'))
        }
        if(i===6){
          // The cross-section passes through both openings. The tracer follows the
          // same world-space polyline when the exposed side of the model changes.
          const floor=-86,side=ca>=0?1:-1,back=-side*Y,front=view.whole?side*Y:0,edge=sa>0?X:-X
          const roof=(x,y=0)=>{
            const h=x<-115?25+(-115-x)*.48:x<118?25-.18*(x+115)+Math.sin((x+115)*pi/233)**1.2*(40+63*cos((x+24)/27)**2):25-.18*233-(x-118)*.18
            return h+(7*sin(y/35+x/39)+5*cos(y/21-x/32))*Math.abs(y)/Y
          }
          const stream=[[-X,0,roof(-X)],[-115,0,25],[-107,0,-11],[-43,0,-20],[-18,0,-47],[69,0,-51],[118,0,roof(118)],[X,0,roof(X)]]
          const cross=(y,k=0)=>samples(96,u=>{const x=-X+2*X*u;return [x,y,roof(x,y)+k]})
          const across=(x,k=0)=>samples(36,u=>{const y=back+(front-back)*u;return [x,y,roof(x,y)+k]})
          for(let j=0;j<16;j++){
            const y=back+(front-back)*j/16,v=back+(front-back)*(j+1)/16
            const strip=[...cross(y),...cross(v).reverse()],tone=n(7*sin(j*.53))
            surface(strip,`rgb(${132+tone},${184+tone},${126+tone})`);surface(strip,'#92bb84',.75)
            surface(strip,shade('#f7fdb354','#246b6d4d',99,290))
          }
          for(let j=0;j<58;j++){
            const x=j*67%356-178,y=back+(front-back)*(.04+(j*47%92)/100)
            if(Math.abs(y)<15||Math.abs(x+35)<25)continue
            const z=roof(x,y);disc(x+2,y+1,z+1,7,'#1c634239');tree(x,y,z,8+j%11)
          }
          drawObjects()
          function outcrop(crown,a,b,dark){
            const area=[...crown,b,a];surface(area,dark?'#958576':'#c1aa92')
            c.save();c.beginPath();for(const [x,y,z] of area)c.lineTo(...point(x,y,z));c.closePath();c.clip()
            for(let j=0;j<13;j++){
              const stratum=k=>samples(45,u=>{const [x,y]=lattice(a,b,u);return [x,y,floor+19*k-x*.156+3*sin((x+y)/54)+3*cos((x-y)/31+k)]})
              surface([...stratum(j-2),...stratum(j-1).reverse()],['#573e2e17','#f5e6c23a','#78534117'][j%3]);surface(stratum(j-1),'#5a443e64',1.2)
            }
            for(let j=0;j<142;j++){
              const v=lattice(a,b,(j*37%143)/143);v[2]+=j*67%183
              dot(...point(...v),.4+j%3*.41,j%2?'#f9e8cb85':'#534c412e')
            }
            c.restore();surface(crown,dark?'#5b8766':'#70a763',4)
          }
          outcrop(across(edge),[edge,back,floor],[edge,front,floor],true)
          outcrop(cross(front),[-X,front,floor],[X,front,floor],false)
          const cave=stream.slice(1,-1)
          if(!view.whole){
            surface(cave,'#75594c',29*scale);surface(cave,'#313545',23*scale)
            for(const j of [1,2,4])for(const k of [.19,.46,.73]){
              const [x,y,z]=lattice(stream[j+1],stream[j+2],k)
              surface([[x-4,y,z+14],[x+3,y,z+14],[x,y,z+5]],'#d0c1a6')
            }
            surface(cave,ice,6*scale);surface(cave,'#138ed1',3.2*scale)
          }
          for(const j of [0,6]){
            const channel=stream.slice(j,j+2);surface(channel,ice,9*scale);surface(channel,'#087ebc',4*scale)
          }
          for(const k of [1,6]){const [x,y,z]=stream[k];disc(x,y,z,8,'#374054');disc(x,y,z+.5,4,'#a7eeff')}
          const z=Math.abs(t*7-n(t*7))<.007?n(t*7):t*7,j=Math.min(6,Math.floor(z)),tracer=lattice(stream[j],stream[j+1],z-j)
          for(const k of [0,1,3,4,5,6,7]){
            if(view.whole&&k>1&&k<6)continue
            const [x,y]=p(...stream[k]);view.targets?.push({kind:'water-stop',x,y,t:k/7})
            if(k>=3&&k<=5)dot(x,y,3.1,white)
          }
          if(!view.whole||z<=1||z>=6){
            const [x,y]=p(...tracer);dot(x,y,17,'#ffad393d');dot(x,y,10,white);dot(x,y,7,'#ff9a1e')
          }
          extra(view.whole?'地表观察 · 暗河被遮挡':'纵剖面 · 橙点为示踪水')
          const part=z===1?'落水洞':j<1?'坡面径流':j<2?'沿裂隙下渗':j<6?'地下暗河':z===6?'山脚泉口':'地表溪流'
          return report('示踪进程',`${n(t*100)}%`,'水流位置',part,view.whole&&z>1&&z<6?'水在地下流动，关闭完整山体即可追踪':'上游落水洞与下游泉口之间有溶蚀通道')
        }
        if(i===13){
          const runoff=n(20+60*t),infiltration=85-runoff
          block(-X,-Y,-64,2*X,2*Y,18,['#ccaa82','#cfa67c','#aa7c56'])
          block(-X,-Y,-46,2*X,2*Y,42,['#ce9562','#d8a26e','#b07b54'])
          block(-X,-Y,-4,2*X,2*Y,4,['#a1cf88','#60965d','#437949'])
          for(const sign of [-1,1]){
            const s=sign===-1?-Y:19
            for(let col=0;col<4;col++){
              const x=-178+col*92,y=s+10+(sign<0?0:5),index=(sign+1)*2+col
              const paved=Math.max(0,Math.min(1,(t-index/8)*8))
              if(paved>0){
                square(x,y,78*paved,95,.1,'#bacade')
                for(let j=1;j<5;j++)segment([x,y+19*j,.2],[x+78*paved,y+19*j,.2],'#d2e1ec',.9)
              }
              if([0,2,5,7].includes(index)){
                square(x+14,y+15,53,49,.4,'#173e6833');house(x+35,y+38,1,47,40,33+12*(index%4))
              }
              for(let j=0;j<5;j++){
                const dx=j===4?69:10+14*j,dy=j===4?18:78+5*sin(j)
                if(dx<78*paved)continue
                disc(x+dx+3,y+dy+3,.2,10,'#15463632');tree(x+dx,y+dy,.5,11+5*((index+j)%3))
              }
              if(!view.dry&&paved>.45)route([[x+27,y+44,2],[x+27,sign*41,2],[x+27,sign*17,2]],'#1583da',2.6)
            }
          }
          square(-X,-17,X*2,34,.8,'#637a8f');for(let j=-X;j<X-7;j+=19)segment([j,0,1],[j+9,0,1],'#fafbff',2)
          if(!view.dry){
            for(const y of [-14,14])route([[-X+5,y,1],[111,y,1],[X-5,y,1]],'#62defc',1.3+5*t)
            const edge=ca>0?Y:-Y
            for(let j=0;j<Math.round(infiltration/6);j++){
              const x=176-j*32
              arrow(...point(x,edge,-8),...point(x,edge,-40),'#94ebff',3)
            }
          }
          drawObjects()
          if(!view.dry)for(let j=0;j<89;j++){
            const x=(j*103%367)-183,y=(j*67%249)-124,z=112-((j*19+phase*84)%103)
            segment([x,y,z],[x-2,y,z-8],'#399fe594',1.5)
          }
          extra(`硬化进度 ${n(t*100)}%`,376,teal,20)
          return report('地表径流',`${runoff} 份`,'下渗',`${infiltration} 份`,`同一场雨 · 径流 ${runoff} + 下渗 ${infiltration} + 截留等 15 = 100`)
        }
        if(i===1){
          const amp=15+58*t,Yriver=x=>amp*sin(pi*x/X)
          block(-X,-Y,-50,X*2,Y*2,45,['#9ec77e','#cb9e70','#9b7650'])
          block(-X,-Y,-5,X*2,Y*2,5,['#bbd998','#829d56','#557f5b'])
          const bank=(offset,k)=>samples(94,u=>{const x=(2*u-1)*X;return [x,Yriver(x)+offset+k*sin(pi*x/X),.3]})
          surface([...bank(-32,0),...bank(32,0).reverse()],'#f3dfaa');surface([...bank(-25,0),...bank(25,0).reverse()],'#59bbe3')
          for(let j=0;j<41;j++){
            const x=(j*113)%355-178,y=j*47%251-125
            if(Math.abs(Yriver(x)-y)<45)continue
            disc(x+2,y+3,.5,8,'#4d8b6738');tree(x,y,.5,10+j%8)
          }
          for(const sign of [-1,1]){
            const edge=(u,s)=>{const x=sign*X*.5+103*(u-.5);return [x,Yriver(x)-sign*(s?28:25-(6+t*11)*sin(pi*u)),1]}
            surface([...samples(24,q=>edge(q,true)),...samples(24,q=>edge(q,false)).reverse()],'#ffe19a')
            surface(samples(21,q=>{const v=edge(q,false);v[1]=Yriver(v[0])+sign*25;return v}),'#cc5b2c',3)
          }
          const flowline=bank(0,7*t)
          for(let j=0;j<3;j++)route(flowline.slice(3+31*j,30+31*j),white,2.7)
          drawObjects();extra('沙色为凸岸边滩',379,'#956119')
          return report('河曲幅度',`${n(amp)} 格`,'红线所示','凹岸冲刷','沿白色箭头顺流观察，凸岸在相邻弯道换边')
        }
        if(i===7){
          const h=n(t*40)/10,stage=h<1?0:h<3?1:h<4?2:3
          block(-X,-Y,-55,2*X,2*Y,55,['#bcd18c','#d2aa7d','#a97b5d'])
          const terraces=[[-112,12,1],[12,105,3],[105,193,4]]
          if(sa<0)terraces.reverse()
          for(const [a,b,v] of terraces){
            block(a,-Y,0,b-a,2*Y,21*v,['#add790','#95b275','#789769'])
            if(v!==4){
              const x=(a+b)/2
              square(x-13,-Y,26,2*Y,v*21+.2,'#607186');for(let j=-Y;j<Y-10;j+=23)segment([x,j,v*21+.4],[x,j+11,v*21+.4],'#fff9db',2)
              for(let j=0;j<6;j++)tree(x+28,-108+42*j,v*21,15)
            }
          }
          house(148,0,84,57,95,44);drawObjects()
          const right=h<1?-112:h<3?12:h<4?105:X
          block(-X,-Y,-55,right+X,2*Y,55+21*h+.8,['#2aa7ebb2','#268ad2ad','#1560a8ad'])
          for(let j=0;j<43;j++){
            const x=-X+7+((j*79+phase*16)%(right+X-26)),y=-Y+8+j*53%245
            segment([x,y,h*21+1],[x+10,y,h*21+1],'#a3eaff',1.6)
          }
          extra('低路 1 m　备用路 3 m')
          return report('水位',`${h.toFixed(1)} m`,'高于水面的道路',`${Math.max(0,2-stage)} 条`,['两条路线均高于水面','低路达到水位，备用路仍通','两条路线均受影响','水位抵达仓库地坪'][stage])
        }
        const k=1-2*t,alt=x=>-8+102*(Math.max(0,Math.abs(x)-42)/151)**1.3
        const front=ca>=0?Y:-Y,back=-front
        block(-X,-Y,-52,2*X,2*Y,44,['#9fc893','#cb9367','#865e42'])
        for(let q=0;q<40;q++){
          const j=sa>0?q:39-q,x=-X+j*X/20,u=x+X/20
          const top=[[x,-Y,alt(x)],[x,Y,alt(x)],[u,Y,alt(u)],[u,-Y,alt(u)]]
          const col=`rgb(${n(113+28*cos(j*.12)-t*41)},${n(186+22*sin(j*.4)-t*77)},${n(105+9*cos(j*.23)+17*t)})`
          surface(top,col);surface(top,col,1);surface([[x,front,-8],[x,front,alt(x)],[u,front,alt(u)],[u,front,-8]],'#b88053')
        }
        const edge=sa>0?X:-X;surface([[edge,front,-8],[edge,front,alt(edge)],[edge,back,alt(edge)],[edge,back,-8]],'#976345')
        for(let j=-2;j<=2;j++)house(j%2?17:-16,j*48,-8,28,29,24)
        for(let j=0;j<26;j++){const x=(j%2?1:-1)*(60+(j*37)%119),y=(j*47)%215-106;tree(x,y,alt(x),9+j%9)}
        drawObjects()
        if(Math.abs(k)>.02)for(const sign of [-1,1])for(const row of [-70,70]){
          const curve=samples(9,u=>{const x=sign*(26+145*(k>0?u:1-u));return [x,row,alt(x)+39]})
          route(curve,k>0?'#ec722d':'#197cd1',3+2*Math.abs(k))
        }
        const label=k>.02?'谷风':k<-.02?'山风':'转换时刻'
        extra(k>0?'白天 · 坡面偏暖':k<0?'夜间 · 坡面偏冷':'热力差异接近零')
        return report('坡面温差',`${k>0?'+':''}${(k*5).toFixed(1)} ℃`,'局地风向',label,k>.02?'近地面沿两坡上升':k<-.02?'近地面沿两坡下沉':'热力差异接近零')
      }
      // Geological block. Topography is sampled in world space before the camera turns.
      const soil=i===10,angle=.46+(view.yaw||0),tilt=Math.min(1.22,Math.max(.09,.37+(view.pitch||0)))
      const width=soil?322:376,depth=soil?193:169,gap=view.layers??0
      const colors=soil?['#7fa644','#a27a51',`rgb(${n(141-55*t)},${n(104-47*t)},${n(76-34*t)})`,'#b77f55','#e6bb88']:['#98b968','#e8c575','#d78e5a','#b96750','#a26158','#604d62']
      const levels=colors.length
      const project=([x,y,z])=>[x*cos(angle)-y*sin(angle),(x*sin(angle)+y*cos(angle))*sin(tilt)-z*cos(tilt),(x*sin(angle)+y*cos(angle))*cos(tilt)+z*sin(tilt)]
      const arch=x=>78*Math.exp(-((x/94)**2))
      function level(x,y,k){
        if(soil)return [105,99,84,60-54*t,-40,-112][k]+(k===levels?0:1.7*sin(x/12)+1.3*cos(y/9))
        const surface=35+arch(x)-(99*t*Math.exp(-((x/53)**2)))+3*cos(y/23+x/49)
        return k===0?surface:k===levels?-117:Math.min(surface,30+arch(x)-[0,0,29,59,89,121][k])
      }
      const extents=[[-1,-1],[1,-1],[1,1],[-1,1]].flatMap(([x,y])=>[-1,1].map(z=>project([x*width/2,y*depth/2,z*(117+gap*16*(levels-1)/2)])))
      const scale=Math.min(516/Math.max(...extents.map(v=>2*v[0])),367/Math.max(...extents.map(v=>2*v[1])))
      function P(x,y,z){const [u,v,d]=project([x,y,z]);return [303+scale*u,248+scale*v,d]}
      shadow(300,433,227,19)
      const sx=Math.sign(sin(angle))||1,sy=Math.sign(cos(angle))||1
      const X=width/2,Y=depth/2
      for(let k=levels-1;k>=0;k--){
        const offset=(.5*(levels-1)-k)*gap*16,face=(x,y,d=0)=>P(x,y,level(x,y,k+d)+offset)
        if(k===0||gap>0){
          for(let j=0;j<18;j++){
            const y=sy*(j/9-1)*Y,dy=sy*Y/9
            const a=samples(44,u=>face(X*(2*u-1),y)),b=samples(44,u=>face(X*(2*u-1),y+dy))
            const area=[...a,...b.reverse()];path(area,colors[k]);path(area,colors[k],1)
            path(area,shade('#ffffff52','#24444c1d',85,330))
          }
        }
        for(const front of [true,false]){
          const edge=(u,d)=>front?face((2*u-1)*X,sy*Y,d):face(sx*X,(2*u-1)*Y,d)
          const top=samples(56,u=>edge(u,0)),bottom=samples(56,u=>edge(u,1))
          const area=top.concat([...bottom].reverse());path(area,colors[k]);path(area,front?'#301f160e':'#38261e44');path(top,'#fff2d5ac',1.15)
          for(let j=0;j<88;j++){
            const a=top[(j*17+k*3)%56],b=bottom[(j*17+k*3)%56],u=.12+.73*((j*89)%101)/101
            if(b[1]-a[1]>6)dot(a[0],a[1]*(1-u)+b[1]*u,(j%4)*.39+.32,j%3?'#4b312e44':'#ffedc583')
          }
        }
      }
      if(soil){
        for(let j=0;j<317;j++){
          const x=X*((j*71%317)/159-1),y=Y*((j*113%317)/159-1),p=P(x,y,level(x,y,0)+gap*8*(levels-1));line(p[0],p[1],p[0]+2*sin(j),p[1]-scale*(4+j%8),j%3?'#7aa744':'#487e3b',1.5)
        }
        return report('有机质净积累',`${n(t*100)} 格`,'腐殖质层厚度',`${n(24+t*54)} 格`,'保持母质一致 · 深棕色层为腐殖质层，表层为植被与枯落物')
      }
      return report('顶部侵蚀',`${n(t*100)}%`,'构造类型','背斜',t>.8?'背斜成谷 · 两翼较新，核部仍为老岩层':'转动观察两翼，对照核部与顶部的不同变化')
    }
    // Two-dimensional map so the pressure gradient can be measured perpendicular to the isobars.
    c.save();c.beginPath();c.roundRect(18,75,864,360,22);c.clip()
    const dir=view.reverse?-1:1,distance=n(200-150*t),spacing=distance*1.28
    const tone=c.createLinearGradient(450-dir*303,0,450+dir*303,0)
    tone.addColorStop(0,'#f9eddd');tone.addColorStop(.5,'#eef6f5');tone.addColorStop(1,'#dcf0ff')
    box(16,70,870,370,tone)
    for(let j=0;j<21;j++){
      const coast=samples(80,u=>[16+870*u,69+j*19+21*sin(j*.35+u*18)+5*sin(j*.73+u*47)])
      path(coast,'#7999a61c',.9)
    }
    for(let j=-6;j<=6;j++){
      const x=450+j*spacing
      if(x<0||x>900)continue
      const curve=samples(48,u=>{const y=71+372*u;return [x+bend(y),y]})
      path(curve,Math.abs(j)>1?'#5894be4a':j?'#4889b7':'#075686',Math.abs(j)>1?1.5:3.2)
      if(Math.abs(j)>1)continue
      const a=x+bend(124);box(a-29,109,58,30,'#ffffffee',7);text(1012-4*j*dir,a,124,ink,19)
    }
    for(const sign of [-1,1]){
      const x=450+sign*dir*347,col=sign<0?'#ac5025':'#2964ad'
      dot(x,204,33,'#ffffffbd');text(sign<0?'高':'低',x,204,col,28)
    }
    const end=450+dir*12200/distance
    arrow(450,245,end,245,red,7);dot(450,245,11,white);dot(450,245,7,red)
    for(const sign of [-1,1]){const x=450+sign*spacing;dot(x,245,11,white);dot(x,245,7,blue)}
    if(view.ruler!==false){
      const y=320,x=450+bend(y)
      line(x,y,x+dir*spacing,y,ink,1.8)
      for(const a of [x,x+dir*spacing])line(a,y-8,a,y+8,ink,2)
      const cx=x+dir*spacing/2
      box(cx-64,333,128,38,white,12);text(`${distance} 千米`,cx,352,ink,21)
    }
    text('单位　百帕',103,400,muted,18)
    box(290,380,320,39,'#ffffffeb',12);text(`水平气压梯度力  ${dir>0?'→':'←'}  指向低压`,450,400,red,19)
    return result('间距',`${distance} 千米`,`每百千米气压差 ${(400/distance).toFixed(2)} 百帕`)
  }
  draw.comparison=(i,current,first)=>{
    const tasks={
      12:['记录相邻两条等压线距离 200 千米时的梯度','把间距缩小一半，调到 100 千米','同样相差 4 百帕，间距从 200 千米减到 100 千米，每百千米气压差从 2 变为 4 百帕。',0,2/3],
      3:['把船移到西部暖流一侧','将船驶到东部寒流一侧','同一纬度，大洋西侧暖流自较低纬度而来，东侧寒流从较高纬度而来。',0,1],
      4:['先观察偏强信风下的温跃层','再把信风减弱到右端','信风减弱时，东部暖水层加厚，冷水上涌减弱。图中高度只用于比较。',0,1],
      5:['先将地表反射率调到 70%','把反射率降低到 30%','相同的 100 份入射短波中，吸收量从 30 份变为 70 份，增加 40 份。',.75,.25],
      14:['先把纬度调到北纬 15°','向北移到北纬 45°','近地面在北纬 15° 以东北信风为主，北纬 45° 则处于盛行西风带。',15/90,45/90],
      0:['先把出沙量降到 20 份','再把出沙量升到 100 份','入沙固定为 60 份。净淤积 40 份和净冲刷 40 份位于平衡状态两侧。',0,1],
      6:['先记录水从坡面出发时的位置','追踪水穿过石灰岩，到达下游出露点','上游溪水经落水洞进入地下，沿溶蚀通道从低处出露。地表看不到水的部分也可以相通。',0,1],
      1:['观察接近直线的河道','把河道调整到最大弯曲度','同一条河流中，连续两个弯道的凸岸边滩并不在同一侧。',0,1],
      7:['将水位调到低路高程 1 米','将水位提高到备用路高程 3 米','备用路在低路受淹后仍提供了 2 米的高程余量。',.25,.75],
      11:['先记录白天最暖时的坡面','再记录夜间最冷时的坡面','沿坡风随温差变号而换向，谷风上坡、山风下坡。',0,1],
      13:['记录草地最多时的收支','把可铺区域全部硬化','径流增加 60 份，下渗同步减少 60 份，总降雨量保持不变。',0,1],
      2:['让直射点到达北回归线','让直射点到达南回归线','同一参照纬线上的正午太阳高度随季节变化。',.25,.75],
      8:['记录几乎没有侵蚀的地表','让顶部逐渐侵蚀成谷地','地表形态改变，未倒转的背斜仍保持核部老、两翼新。',0,1],
      9:['把乙港放到甲港以西 30°','再移到甲港以东 30°','两地经度相差 60°，对应的地方时从 10 时变为 14 时。',.25,.75],
      10:['记录积累量最少时的剖面','比较积累量最多时的剖面','下层母质相同，有机质积累会改变表土厚度与颜色。',0,1]
    }
    if(!tasks[i])return null
    const [a,b,why,low,high]=tasks[i],match=(v,x)=>Math.abs(v-x)<.0041
    if(i===2){
      const noon=sample=>!sample.view?.horizon||Math.abs((sample.view.hour??12)-12)<1/120
      const latitude=sample=>sample.view?.probe?.lat??30
      if(!first||!match(first.t,low)||!noon(first))return {step:1,instruction:noon(current)?'选夏至，记下此地的正午太阳高度':'点「正午」，再把年内位置调到夏至',ready:noon(current)&&match(current.t,low)}
      if(!noon(current))return {step:2,instruction:'把太阳地方时调回正午，再比较两季太阳高度。',ready:false}
      if(Math.abs(latitude(current)-latitude(first))>1e-6)return {step:2,instruction:'观测纬度变了。点「还原条件」回到第一次的地点，再选冬至。',ready:false}
    }
    if(!first||!match(first.t,low))return {step:1,instruction:a,ready:match(current.t,low)}
    const done=match(current.t,high)
    return {step:done?3:2,instruction:done?why:b,ready:done}
  }
  draw.spatial=[0,1,2,3,4,5,6,7,8,9,10,11,13,14]
  draw.sky=sky
  draw.locate=(x,y,targets)=>{
    const g=targets.find(q=>q.kind==='planet');if(!g)return null
    const u=(x-g.cx)/g.r,v=(g.cy-y)/g.r,w2=1-u*u-v*v;if(w2<0)return null
    const w=Math.sqrt(w2),s=Math.sin(g.pitch),c=Math.cos(g.pitch)
    return {lat:Math.asin(Math.min(1,Math.max(-1,w*s+v*c)))*180/Math.PI,lon:(((Math.atan2(u,w*c-v*s)+g.azimuth)*180/Math.PI+180)%360+360)%360-180}
  }
  draw.position=(i,x,y,t,targets=[])=>{
    if(y<75||y>435)return null
    if(i===3){
      const line=targets.find(q=>q.kind==='course');if(!line)return null
      const {a,b}=line,dx=b[0]-a[0],dy=b[1]-a[1],len=dx*dx+dy*dy
      if(len<900)return null
      const ratio=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/len))
      return Math.hypot(x-a[0]-ratio*dx,y-a[1]-ratio*dy)<22?ratio:null
    }
    return i===12?Math.max(0,Math.min(1,(256-Math.abs(x-450-bend(y)))/192)):null
  }
  window.OrbitSubject('geoPlus',rows,draw)
})()
