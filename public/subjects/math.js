;(() => {
  const rows = [
    ['倒着数的脚步','每拍向左走两格，倒推三拍会在哪里？','把拍数从负数移到正数，观察箭头何时掉头。','规定向右为正。每拍位移为 −2，倒推三拍相当于撤销三次向左移动，因此位移为 +6。两负相乘得正，异号相乘得负。','从原点倒推三拍，坐标是多少？','+6','−6','−5','相对拍数','倒推 4 拍','前进 4 拍'],
    ['把骰子拆成一条街','平铺时隔着 B 的 A、C 两面合起来会相邻吗？','跟着 B 两侧的折痕，把四面长条收成盒子，留意 A 和 C 的位置。','以 B 为底，A 和 C 沿相反两侧向上折，成为相对的侧壁。第四个面 D 盖到 B 上方。展开图上隔一个面的直条能帮我们找对面。','沿长条 A—B—C—D 折好后，哪个面正对 B？','D','A','C','合拢程度','六面展开','合成方盒'],
    ['河边只停一次','从营地到草场，中途必须去直河岸取水，停在哪里路最短？','左右移动取水点，比较金色折线与营地镜像到草场的直线。','营地到河岸任一点的距离等于它的镜像到该点的距离。把第一段翻到河对面，折线拉直时总长最小。最优点由交点决定，不必在正中。','河岸上哪一点让绕行最少？','镜像与草场连线经过的点','营地的垂足','两处垂足的中点','取水位置','上游','下游'],
    ['把斜边放进方框','直角边改变后，中间斜着的小正方形还剩多大？','固定外框边长 10，滑动分割点，观察四个三角形与中间方块。','四角的直角三角形全等，中间四边相等，相邻锐角互余，因此中间是正方形。外框面积减四个三角形面积，得 c²=(a+b)²−2ab=a²+b²。','a=3、b=7 时，中间面积是多少？','58','21','100','直角边 a','2','8'],
    ['同一个截距的直线束','哪些直线从左往右看会下坡？','保持截距为 1，转动斜率，比较横向增加 1 格时纵向的改变量。','直线 y=kx+1 都过 (0,1)。横坐标增加 1，纵坐标就增加 k。若 k<0，图象下降。k=0 是常函数的分界情况。','当 k=−2 时，从 x=0 走到 x=1，y 怎样变？','减少 2','增加 1','减少 1','斜率 k','−2','+2'],
    ['石凳上的小瓢虫','长 6、宽 3、高 2 的石凳，怎样沿正面和顶面爬到对角？','移动两面交界处的过路点，试着把两段轨迹接成一条直线。','播放至两面展开后，正面高 2 与顶面宽 3 拼成 5，长仍为 6。对角线长 √61。相似三角形给出过棱位置为 6×2÷5=2.4。','只经过这两个面，最短距离是多少？','√61','7','11','过棱位置','距左端 0','距左端 6'],
    ['移动的看台','在同一段圆弧上换座位，看同一条弦的张角会变吗？','拖动圆上的观测点 P，比较蓝色圆心角与金色圆周角。','P 始终在优弧上，所对的劣弧 AB 没变。圆周角等于同弧所对圆心角的一半，因此开口方向虽变，大小仍为 50°。','若同弧的圆心角改为 120°，圆周角是多少？','60°','120°','240°','看台方位','左看台','右看台'],
    ['抛物线搬家记','顶点向右搬两格，括号里面应填加号还是减号？','沿水平方向移动蓝线，对照虚线母图象，找最低点。','y=(x−h)² 在 x=h 时取最小值 0。顶点从 (0,0) 变为 (h,0)，形状不变。向右平移 2 格时，括号内应写 x−2。','y=(x+3)² 的顶点在哪里？','(−3,0)','(3,0)','(0,3)','平移量 h','左移 3','右移 3'],
    ['缺角方砖补几块','x²+6x+4=0 中，哪一个数能把左边的前两项配成平方？','把两条宽 3 的边拼在示意方块旁，补足右下角，观察等号两边。','把 4 移项得 x²+6x=−4。两边同时加 9 得 (x+3)²=5，开方有正负两种可能，故 x=−3±√5。拼图只表示代数恒等式。','配平方后等号右边是多少？','5','9','13','两侧同加','加 0','加 9'],
    ['恒定积的长方形','横坐标翻倍时，反比例曲线上点的纵坐标怎样变？','沿第一象限移动点，观察投影构成的矩形面积和第三象限的对应点。','曲线 y=6/x 上所有点都满足 xy=6，x 不能为零。正数 x 翻倍时，y 减半。另一支图象在第三象限，关于原点对称。','当 x 从 2 增至 4 时，y 从 3 变成多少？','1.5','6','1','横坐标 x','1','6'],
    ['一圈纸帽的弧长','母线固定为 6，帽口半径变大，纸样要剪得更宽吗？','展开纸帽的侧面，改变帽口半径，核对金色弧和底面周长。','扇形半径是母线长 6，弧长等于底面周长 2πr。弧占整圆的 r/6，因此圆心角是 360°×r/6。','帽口半径为 2 时，纸样圆心角多大？','120°','60°','180°','帽口半径 r','1','5'],
    ['数轴上的镜面翻转','已知 −1<2，同时乘负数后，谁在右边？','拖动下方的 A 或 B，观察共同乘数经过零时，哪一个点移到了右边。','同乘正数保持左右顺序，同乘负数既缩放又关于原点翻折，不等号要反向。乘数为零时两点重合，严格不等式不再成立。','两边同乘 −3 后得到什么？','3>−6','3<−6','−3>6','共同乘数','−3','+3']
  ]

  // Each target evaluates the actual mathematical quantity, not a pixel coordinate.
  const tasks = [
    ['让终点落在 +6', '先看每拍的方向', '倒推时箭头反向', '负数 × 负数为正', t=>Math.round((t-.5)*8)+3],
    ['把 D 面盖到 B 上方', '找出 B 的四个邻面', '绕四条底棱翻起', 'D 与 B 彼此平行', t=>t-1],
    ['找出 450 米的路线', '把营地映到对岸', '镜像到河岸等距', '折线拉直最短', t=>Math.abs(t-.4)<.005?0:t-.4],
    ['让中央面积为 58', '外框面积为 100', '四角共占 2ab', '余下 a² + b²', t=>Math.abs(Math.round(6*t)-3)-2],
    ['让直线经过 (1, 0)', '横向前进一格', '纵向变化等于 k', '代入 0 = k + 1', t=>Math.round(t*16)-4],
    ['找到过棱最短路线', '正面绕棱翻开', '宽与高拼成 5', '过棱点占全长 2/5', t=>Math.abs(t-.4)<.005?0:t-.4],
    ['把 P 移到弧顶', '锁定绿色劣弧', '观察圆心角 100°', '所对圆周角为 50°', t=>t-.5],
    ['把顶点移到 (2, 0)', '最低点的 y 为 0', '令 x − h = 0', '顶点就在 (h, 0)', t=>Math.round(12*t)-10],
    ['拼出完整正方形', '先把常数移到右边', '两条边各宽 3', '两侧同加 3²', t=>Math.round(t*9)-9],
    ['让矩形的高为 1.5', '横纵坐标之积为 6', '用面积除以高', '横坐标应为 4', t=>t-.6],
    ['把纸样变成半圆', '整圆弧长为 12π', '帽口周长为 2πr', '圆心角为 60° × r', t=>t-.5],
    ['让 A 在 B 右侧', '先比较 −1 和 2', '同乘 0 时重合', '同乘负数时翻转', t=>Math.round(6*(t-.5))<0?0:1]
  ]

  const oppositeFace={A:'C',B:'D',C:'A',D:'B',E:'F',F:'E'}
  const dots={A:1,B:2,C:6,D:5,E:3,F:4}
  function seatAngle(t,snap){
    const angle=192+t*156
    return snap&&Math.abs(angle-330)<1?330:angle
  }
  const variants=[
    ['让终点落在 −4','确定向右为正','每拍向左两格','总位移除以每拍位移',t=>Math.round((t-.5)*8)-2],
    ['停在 45° 半折状态','完全展开为 0°','合拢时转过 90°','取两角度的中点',t=>Math.round(90*t)-45],
    ['比最短多走约 10 米','先求最短路 450 米','多走量等于总长减 450','允许上下相差 1 米',t=>{
      const x=64+500*t
      return Math.max(0,Math.abs(Math.hypot(120-x,108)+Math.hypot(480-x,162)-460)-1)
    }],
    ['找出最小中央面积','外框面积不变','让四角总面积最大','a 和 b 越近越好',t=>Math.round(6*t)-3],
    ['让直线经过 (2, 4)','纵向从 1 变到 4','横向从 0 变到 2','斜率等于纵差除横差',t=>Math.round(t*16)-14],
    ['让前段长恰好为 2','正面高度是 2','水平位移会增加长度','过棱点应在起点正上方',t=>t],
    ['转到右侧 330° 处','从右侧水平线计角','画面按顺时针计角','比较此时的圆周角',t=>seatAngle(t,true)-330],
    ['让曲线经过 (−1, 0)','最低点的 y 为 0','向左平移一格','括号内应写 x + 1',t=>Math.round(12*t)-4],
    ['让等号右边恰好为 0','常数移到右侧得 −4','等号两侧加相同数','开始时右边缺少 4',t=>Math.round(9*t)-4],
    ['让矩形的高为 3','矩形的面积为 6','面积等于宽乘高','用面积除以 3',t=>t-.2],
    ['让纸样占整圆三分之一','求 360° 的三分之一','弧长也为整圆三分之一','底面半径是母线的 1/3',t=>t-.25],
    ['让两个点刚好重合','原来两数并不相等','要让差的绝对值为 0','唯一的共同乘数是 0',t=>Math.round(6*(t-.5))]
  ]
  rows.forEach((row,index)=>row.push([tasks[index][0],variants[index][0]]))

  // A second, independent cursor inspects a point without changing the function.
  // Constrain its domain to the visible plot, and never bridge the pole at x = 0.
  const tracePoint=(i,t,u)=>{
    const k=Math.round(t*16)/4-2,h=Math.round(t*12)/2-3
    if(i===9){
      const x=(u<0?-1:1)*Math.max(1,Math.min(6,Math.round(Math.abs(u)*10)/10))
      return [x,6/x]
    }
    if(i===7){
      const d=Math.max(-2.5,Math.min(2.5,Math.round((u-h)*10)/10))
      return [h+d,d*d]
    }
    const lo=Math.max(-6,k>0?-5/k:k<0?3/k:-6),hi=Math.min(6,k>0?3/k:k<0?-5/k:6)
    const x=Math.max(Math.ceil(lo*10)/10,Math.min(Math.floor(hi*10)/10,Math.round(u*10)/10))
    return [x,k*x+1]
  }
  // Each tray piece is a scaled copy of its corresponding rigid triangle. The
  // board has no rotation control, so the corner orientation fixes the slot.
  function trayGeometry(t,round=0){
    const a=2+Math.round(t*6),b=10-a,left=45,top=107,unit=29,d=a*unit,h=b*unit,N=10*unit
    const point=(x,y)=>[x+left,y+top]
    const tiles=[[[0,0],[d,0],[0,h]],[[N,h],[N,N],[d,h]],[[d,h],[0,h],[d,0]],[[d,N],[d,h],[N,N]]].map(p=>p.map(v=>point(...v)))
    const order=[[3,1,2],[2,3,1],[1,3,2],[3,2,1],[1,2,3],[2,1,3]][round%6]
    const slots=[2,1,3].map((k,j)=>{
      const p=tiles[k],x=(p[0][0]+p[1][0]+p[2][0])/3,y=(p[0][1]+p[1][1]+p[2][1])/3
      return {kind:'slot',k,letter:'ABC'[j],p,x,y}
    })
    const pieces=order.map((k,j)=>({kind:'piece',k,n:j+1,x:477,y:139+111*j,w:176,h:98,p:tiles[k]}))
    return {a,b,unit,left,top,d,h,N,tiles,slots,pieces}
  }
  function trayHit(x,y,targets){
    for(const q of targets){
      if(q.kind==='piece'&&Math.abs(x-q.x)<q.w/2&&Math.abs(y-q.y)<q.h/2)return q
      if(q.kind==='slot'){
        const [r,a,b]=q.p
        const u=a[0]!==r[0]?(x-r[0])/(a[0]-r[0]):(y-r[1])/(a[1]-r[1])
        const v=b[0]!==r[0]?(x-r[0])/(b[0]-r[0]):(y-r[1])/(b[1]-r[1])
        if(u>=0&&v>=0&&u+v<=1)return q
      }
    }
    return null
  }
  // A point at fraction u has arclength 2πru from the cut. Every intermediate
  // cone keeps the same slant length and the same total arclength.
  function paperGeometry(t,opening=0){
    const r=1+t*4,open=Math.min(1,Math.max(0,opening)),rho=r+(6-r)*open
    const spread=2*Math.PI*r/rho,height=Math.sqrt(Math.max(0,36-rho*rho))
    const point=u=>[rho*Math.cos((u-.5)*spread),rho*Math.sin((u-.5)*spread),0]
    return {r,rho,spread,height,point,tip:[0,0,height],angle:60*r,open}
  }
  function rimHit(x,y,targets,side='',limit=22){
    let hit=null,best=limit
    for(const q of targets){
      if(q.kind!=='rim'||side&&q.side!==side)continue
      for(const [j,p] of q.points.entries()){
        const d=Math.hypot(x-p[0],y-p[1]);if(d>=best)continue
        best=d;hit={side:q.side,fraction:j/(q.points.length-1)}
      }
    }
    return hit
  }
  function draw(c,i,t,phase=0,view={}) {
    const W='#132e54',B='#0760da',G='#008379',Y='#b85404',P='#7043cb',M='#526986',D='#c6d9ee'
    const rad=Math.PI/180, fmt=x=>Number(x.toFixed(2)).toString().replace('-', '−')
    const txt=(s,x,y,color=W,size=22,align='center')=>{
      c.font=`600 ${size}px "Segoe UI","Microsoft YaHei",sans-serif`;c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(s,x,y)
    }
    function path(points,color=B,fill='',width=3,dash=false){
      c.beginPath();for(const [x,y] of points)c.lineTo(x,y)
      if(fill){c.closePath();c.fillStyle=fill;c.fill()}
      c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dash?[7,7]:[]);c.stroke();c.setLineDash([])
    }
    const line=(x,y,a,b,col=D,w=2,dash=false)=>path([[x,y],[a,b]],col,'',w,dash)
    const dot=(x,y,col=Y,r=7)=>{c.beginPath();c.arc(x,y,r+2,0,Math.PI*2);c.fillStyle='#ffffff';c.fill();c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
    function arc(x,y,r,start,end,col,width=3){c.beginPath();c.arc(x,y,r,start*rad,end*rad);c.strokeStyle=col;c.lineWidth=width;c.stroke()}
    const at=(x,y,r,a)=>[x+r*Math.cos(a*rad),y+r*Math.sin(a*rad)]
    function axis(x,y,step,n,m,bottom=-m){
      const l=x-n*step,r=x+n*step,top=y-m*step,base=y-bottom*step
      panel(l,top,r-l,base-top,0,'#fcfeff')
      for(let k=-n;k<=n;k++){
        const px=x+k*step
        line(px,top,px,base,k?'#d9e6f4':'#6e839b',k?1:1.8)
        if(!(k%2))label(fmt(k),px,base+20,M,17,'center')
        if(k)line(px,y-3,px,y+3,'#6886a2',1.4)
      }
      for(let k=bottom;k<=m;k++){
        const py=y-k*step
        if(k)line(l,py,r,py,'#d9e6f4',1)
        if(!(k%2))label(fmt(k),l-14,py,M,17,'right')
        if(k)line(x-3,py,x+3,py,'#6886a2',1.4)
      }
      line(l,y,r+6,y,'#6e839b',1.8);path([[r,y-4],[r+6,y],[r,y+4]],M,'',1.8)
      path([[x-4,top+3],[x,top-4],[x+4,top+3]],M,'',1.8)
      txt('x',r+22,y,M,19);txt('y',x,top-19,M,19)
    }
    const panel=(x,y,w,h,r,col)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill()}
    const paint=(x,y,u,v,a,b)=>{const g=c.createLinearGradient(x,y,u,v);g.addColorStop(0,a);g.addColorStop(1,b);return g}
    const task=(view.variant?variants:tasks)[i].slice()
    let met=Math.abs(task[4](t))<1e-6
    if(i===1&&view.pips&&!view.variant)task.splice(0,4,'把 5 点面盖到 2 点面上方','找出 2 点面的四个邻面','绕四条底棱翻起','5 点面与 2 点面相对')
    if(i===1&&view.guess){
      met=!!view.face&&oppositeFace[view.face]===view.candidate
      task.splice(0,4,view.face?`找出 ${view.face} 的对面`:'选一个面开始','先选定一个面','收拢后观察四个邻面','对面没有公共棱')
    }
    if(i===3&&view.puzzle){
      met=view.placed===7
      task.splice(0,4,'使三块都归位','找出每一块的直角','对齐长度与方向','比较两块空白面积')
    }
    const step=view.step??(phase>0?Math.min(3,1+Math.floor(phase/3)):0)
    const label=(s,x,y,col=M,size=20,align='left')=>{
      c.font=`500 ${size}px "Segoe UI","Microsoft YaHei",sans-serif`;c.textAlign=align;c.textBaseline='middle';c.fillStyle=col;c.fillText(s,x,y)
    }
    function note(a,b,d,e){
      if(view.detail)Object.assign(view.detail,{metrics:[[a,b],[d,e]],steps:task.slice(1,4),step,goal:met?'操作验证通过':task[0]})
      const status=`${a} ${b} · ${d} ${e} · ${met?'已达成':task[0]}`
      if(view.modelOnly)return status
      label(a,616,115);txt(b,616,157,B,29,'left');line(616,190,856,190,'#e2eaf3',1)
      label(d,616,222);txt(e,616,260,W,26,'left')
      for(let j=1;j<=3;j++){
        const y=292+j*43,selected=j===step
        if(j<3)line(628,y,628,y+43,D,1)
        dot(628,y,selected?B:'#e8f1fb',13);txt(j,628,y,selected?'#fff':B,17);label(task[j],655,y,selected?B:M,20)
      }
      return status
    }
    c.lineCap='round';c.lineJoin='round'
    c.fillStyle='#fff';c.fillRect(0,0,900,520)
    const haze=c.createRadialGradient(305,225,20,305,245,303)
    haze.addColorStop(0,'#e8f3ff');haze.addColorStop(.8,'#f7fbff');haze.addColorStop(1,'#ffffff')
    c.fillStyle=haze;c.fillRect(0,0,611,520)
    if(!view.clean)txt(rows[i][0],33,37,W,23,'left')
    if(!view.modelOnly&&met)path([[618,39],[624,45],[634,32]],G,'',3)
    if(!view.modelOnly)label(met?'操作验证通过':task[0],met?647:616,38,met?G:B,20)
    const foot=s=>{if(view.detail)view.detail.caption=s;if(!view.modelOnly)label(s,450,479,'#405671',21,'center')}
    function cast(x,y,width,height){
      for(let j=14;j>0;j--){
        c.beginPath();c.ellipse(x,y,width*j/14,height*j/14,0,0,2*Math.PI);c.fillStyle=`rgba(24,65,120,${.002*(15-j)})`;c.fill()
      }
    }
    const handle=(x,y,col=B)=>{dot(x,y,col,11);dot(x,y,'#ffffff',4)}
    // Orthographic camera in model coordinates. Sort whole faces back to front.
    function space(vertices,azimuth,elevation,frame,freedom=1){
      azimuth+=(view.yaw||0)*freedom
      elevation=Math.max(.12,Math.min(Math.PI/2,elevation+(view.pitch||0)*freedom))
      const cs=Math.cos(azimuth),sn=Math.sin(azimuth),co=Math.cos(elevation),si=Math.sin(elevation)
      const turn=([x,y,z])=>[x*cs-y*sn,(x*sn+y*cs)*si-z*co,(x*sn+y*cs)*co+z*si]
      const cloud=vertices.map(turn),range=k=>{const v=cloud.map(p=>p[k]);return [Math.min(...v),Math.max(...v)]}
      const [l,r]=range(0),[u,b]=range(1),scale=Math.min(frame[0]/(r-l),frame[1]/(b-u),frame[2]||Infinity)
      return v=>{const [x,y,z]=turn(v);return [(frame[3]??295)+(x-(r+l)/2)*scale,259+(y-(b+u)/2)*scale,z]}
    }
    function solid(faces,project){
      const visible=faces.map(([v,col,label])=>{
        const p=v.map(project),avg=k=>p.reduce((s,q)=>s+q[k],0)/p.length
        return {p,col,label,x:avg(0),y:avg(1),z:avg(2)}
      }).sort((a,b)=>a.z-b.z)
      for(const {p,col,x,y,label} of visible){
        if(label)view.targets?.push({kind:'face',label,p})
        const interpolate=(u,v)=>[0,1].map(k=>p[0][k]+(p[1][k]-p[0][k])*u+(p[3][k]-p[0][k])*v)
        const inset=d=>[[d,d],[1-d,d],[1-d,1-d],[d,1-d],[d,d]].map(q=>interpolate(...q))
        const color=label&&view.guess?(label===view.face?'#1677d9':label===view.candidate?met?'#009a84':'#bc5938':'#718ba8'):col
        path(p.map(([x,y])=>[x,y+3]),'#7293b9','#597ba0',1.7)
        path(p,'#7295b2',color,2.2)
        const glaze=c.createLinearGradient(x-68,y-88,x+76,y+94)
        glaze.addColorStop(0,'#ffffff6e');glaze.addColorStop(.5,'#ffffff0a');glaze.addColorStop(1,'#00235838')
        path(p,'#deefffff',glaze,1.6);path([p[0],p[1]],'#ffffffad','',2)
        if(label){
          path(inset(.035),'#e0f3ff80','',1)
          if(t<.97){
            if(label==='B')path(inset(.011),'#f9fdffde','',1.6,true)
            else if(label==='D')path([p[0],p[1]],'#3e638c','',1.5,true)
          }
          if(view.pips){
            const n=dots[label],map=n%2?[[.5,.5]]:[]
            if(n>=2)map.push([.26,.26],[.74,.74])
            if(n>=4)map.push([.26,.74],[.74,.26])
            if(n===6)map.push([.5,.26],[.5,.74])
            for(const [u,v] of map){
              const circle=(du,dv)=>Array.from({length:21},(_,k)=>interpolate(u+du+.081*Math.cos(k*Math.PI/10),v+dv+.081*Math.sin(k*Math.PI/10)))
              path(circle(0,.012),'#3352865c','#183a743e',1);path(circle(0,0),'#e6f4ff','#f8fcff',.8)
            }
          }
          if(view.face===label)path(inset(.02),'#ffbd42','#ffde7028',4)
        }else{
          // Register divisions to each physical plane, so they survive unfolding.
          if(col===B||col===G){
            for(let k=1;k<6;k++)path([interpolate(k/6,0),interpolate(k/6,1)],'#eaf7ff64','',1.3)
            const n=col===B?3:2
            for(let k=1;k<n;k++)path([interpolate(0,k/n),interpolate(1,k/n)],'#eaf7ff64','',1.3)
          }
          for(let k=0;k<105;k++){
            const [x,y]=interpolate((k*.618033+.1)%1,(k*.32827+.05)%1)
            c.fillStyle=k%3?'#ffffff21':'#0822471f';c.fillRect(x,y,1.2+k%3*.4,1.1)
          }
        }
      }
      if(view.pips)return
      // A face may be foreshortened or covered as it swings through the view.
      // Draw a label only when its full footprint remains visible on that face.
      function inside(p,x,y){
        let within=false
        for(let a=0,b=p.length-1;a<p.length;b=a++){
          const [u,v]=p[a],[w,z]=p[b]
          if((v>y)!==(z>y)&&x<(w-u)*(y-v)/(z-v)+u)within=!within
        }
        return within
      }
      const corners=[[-11,-14],[-11,14],[11,14],[11,-14],[0,0]],occupied=[]
      for(let j=visible.length-1;j>=0;j--){
        const {p,label,x,y}=visible[j]
        if(!label||occupied.some(q=>Math.abs(q.x-x)<26&&Math.abs(q.y-y)<31))continue
        if(corners.every(([u,v])=>inside(p,x+u,y+v)&&!visible.slice(j+1).some(f=>inside(f.p,x+u,y+v)))){
          txt(label,x,y,'#ffffff',24);occupied.push({x,y})
        }
      }
    }
    if(i===0||i===11){
      const n=Math.round((i?6:8)*(t-.5)),x=k=>300+k*30
      const orb=(x,y,r,col,light)=>{
        cast(x,y+r+4,r*1.36,r*.31)
        const g=c.createRadialGradient(x-r*.41,y-r*.47,r*.06,x,y,r)
        g.addColorStop(0,'#ffffff');g.addColorStop(.25,light);g.addColorStop(.7,col);g.addColorStop(.97,'#143972');g.addColorStop(1,'#ffffff')
        dot(x,y,g,r);arc(x,y,r*.78,191,272,'#ffffffae',1.6)
      }
      const ruler=(y,show=true)=>{
        line(42,y,559,y,'#c2d4e7',7);line(42,y-1,556,y-1,'#f9fdff',3)
        path([[553,y-6],[564,y],[553,y+6]],M,M,1.4)
        for(let j=-8;j<=8;j++){
          const half=j%2?6:10
          line(x(j),y-half,x(j),y+half,j?'#65809c':'#113657',j?1.3:2.4)
          if(show&&!(j%2))label(fmt(j),x(j),y+34,j?M:W,19,'center')
        }
      }
      if(!i){
        const v=-2*n,s=Math.sign(v),steps=Math.abs(n),base=255,color=n<0?B:G
        ruler(base);line(x(0),165,x(0),base-8,D,1.5,true)
        if(steps){
          const u=phase*.72%1,k=Math.floor(u*steps),a=u*steps-k
          line(x(0),base,x(v),base,color,4)
          for(let j=0;j<steps;j++){
            const origin=x(2*j*s),jump=p=>[origin+60*s*p,base-8-184*p*(1-p)]
            const trail=Array.from({length:33},(_,q)=>jump(q/32))
            path(trail,color+'19','',10);path(trail,j===k?color:'#6685a8','',j===k?3.4:2)
            const [X,Z]=jump(.87)
            path([[X-8*s,Z-7],[X,Z],[X+2*s,Z-11]],color,'',2.7)
            if(j)dot(origin,base,'#6e94ba',4.5)
            if(j===k&&phase>0){
              for(let l=6;l>=1;l--)if(a>l*.045)dot(...jump(a-l*.045),color+'6e',5-l*.64)
              orb(...jump(a),8.5,color,'#9be8ff')
            }
          }
          dot(x(0),base,M,5)
          line(x(v),159,x(v),228,'#c28337',1.6,true)
        }
        const name=n===0?'原点':n<0?'倒推':'前进'
        txt(`${name}${steps?' '+steps+' 拍':''}`,300,103,color,25)
        txt(`终点 ${v>0?'+':''}${fmt(v)}`,x(v),146,Y,21)
        orb(x(v),base,15,'#e28210','#ffdc86')
        for(let j=-4;j<=4;j++){
          const cx=300+58*j,active=n===j
          if(active){panel(cx-24,346,48,54,14,color);txt(fmt(j),cx,373,'#fff',22)}
          else {label(fmt(j),cx,373,M,20,'center');line(cx,345,cx,352,D,2)}
        }
        label('相对拍数',300,427,M,18,'center')
        foot(n===0?'拍数为 0，位置不变':n<0?'每拍向左两格，倒放时每拍向右两格':'从原点出发，每前进一拍就向左两格')
        return note('相对拍数',fmt(n),'总位移',`−2 × (${fmt(n)}) = ${fmt(v)}`)
      }
      // Both points share one scale factor. Dragging either point solves for it.
      const upper=145,lower=327,before=[-1,2],after=[-n,2*n],names=['A','B'],colors=[G,'#c36014']
      const curved=(x0,x1,u)=>[x0+(x1-x0)*u*u*(3-2*u),upper+u*(lower-upper)]
      ruler(upper,false);ruler(lower)
      line(x(0),upper+17,x(0),lower-17,'#799bb7',1.5,true)
      if(view.paths!==false)for(const j of [0,1]){
        const curve=Array.from({length:49},(_,k)=>curved(x(before[j]),x(after[j]),k/48))
        path(curve,colors[j]+'18','',13);path(curve,colors[j],'',2.3,true)
        const u=phase>0?(phase*.38)%1:.42
        dot(...curved(x(before[j]),x(after[j]),u),colors[j],5.5)
      }
      for(const j of [0,1]){
        const lo=x(after[j]),hi=x(before[j]),col=colors[j]
        orb(hi,upper,11,col,j?'#ffdb82':'#85f3d7');txt(`${names[j]}  ${fmt(before[j])}`,hi,105,col,20)
        if(n){
          orb(lo,lower,15,col,j?'#ffdb82':'#85f3d7');txt(`${names[j]}  ${fmt(after[j])}`,lo,406,col,21)
        }
        view.targets?.push({kind:'number',letter:names[j],x:lo,y:lower,value:after[j]})
      }
      if(!n){
        arc(300,lower,18,90,270,G,6);arc(300,lower,18,-90,90,'#c36014',6)
        txt('A 和 B 重合',300,407,B,21)
      }
      label('原位置',49,103,M,19);label('同乘',49,212,M,18);txt(fmt(n),60,250,B,32)
      foot(n===0?'共同乘数为 0，两点都落在原点':n<0?'两条轨迹交叉，较小的数移到了较大数的右边':'两条轨迹保持原来的左右顺序')
      return note('共同乘数',fmt(n),'变换后的顺序',`${fmt(-n)} ${n>0?'<':n?'>' :'='} ${fmt(2*n)}`)
    }
    if(i===1){
      // Fold the four side walls about B. D has a second hinge on C.
      const a=t*Math.PI/2,h=Math.sin(a),q=Math.cos(a),yaw=-.29+Math.sin(phase*.55)*.55

      const wall=(u,v)=>[[-.5,-.5,0],[-.5,.5,0],u,v]
      const A=wall([-.5-q,.5,h],[-.5-q,-.5,h]),C=A.map(([x,y,z])=>[-x,y,z])
      const Dface=[C[3],C[2],...[.5,-.5].map(y=>[.5+q+Math.cos(2*a),y,h+Math.sin(2*a)])]
      const E=A.map(([x,y,z])=>[y,x,z]),F=E.map(([x,y,z])=>[x,-y,z])
      const base=[A[0],A[1],C[1],C[0]]
      const faces=[[base,B,'B'],[E,P,'E'],[C,G,'C'],[A,G,'A'],[F,P,'F'],[Dface,B,'D']]
      const project=space(faces.flatMap(f=>f[0]),yaw,1.02-.44*t,[510,328,174])
      cast(298,430,217,14);solid(faces,project)
      const opposite=oppositeFace[view.face]
      if(view.guess){
        const a=view.face,b=view.candidate
        foot(!a?'点选任意一面，以它作为参照':!b?'选第二个面验证猜想，试试把盒子折起来':met?`${a} 与 ${b} 互为对面，折起后没有公共棱`:`${a} 和 ${b} 折起后有一条公共棱，再选一次`)
        return note('侧面折角',`${Math.round(90*t)}°`,a?'已选面':'观察方法',a?`${a}    ${b||'？'}`:'点击两个面')
      }
      if(view.pips){
        foot(opposite?`${dots[view.face]} 点与 ${dots[opposite]} 点相对，和为 7`:'这个骰子的每一对相对面点数之和均为 7，点选一面试试')
        return note('侧面折角',`${Math.round(90*t)}°`,opposite?`${dots[view.face]} 点的对面`:'三组相对面',opposite?`${dots[opposite]} 点`:'1/6   2/5   3/4')
      }
      foot(opposite?`已选 ${view.face} 面，沿折痕收拢，再旋转验证 ${opposite} 面的位置`:'同色的两面彼此相对，播放时从不同方向观察折痕')
      return note('侧面折角',`${Math.round(90*t)}°`,opposite?`${view.face} 面的对面`:'三组相对面',opposite||'A/C   B/D   E/F')
    }
    if(i===2){
      const x=Math.abs(t-.4)<.005?264:64+500*t, len=Math.hypot(120-x,108)+Math.hypot(480-x,162)
      c.save();c.beginPath();c.roundRect(25,74,554,365,28);c.clip()
      c.fillStyle=paint(25,83,363,444,'#e6f4d8','#c5e4d1');c.fillRect(24,73,556,370)
      for(let j=0;j<19;j++){
        const xs=Array.from({length:61},(_,k)=>[12+10*k,48+j*22+18*Math.sin(j*.32+k*.2)+12*Math.sin(k*.39)])
        path(xs,'#8dcaa269','',1)
      }
      for(let j=0;j<57;j++){
        const x=31+(j*103%546),y=j%2?317+(j*149%123):90+(j*47%129)
        if((x>80&&x<165)||(x>=415&&y<170)||(x<176&&y>340))continue
        cast(x+5,y+4,15,6);dot(x,y,'#6aac83',6+j%4);dot(x-1.5,y-2,'#91c896',4+j%3)
      }
      path([[16,234],[586,234],[586,310],[16,310]],'#f6f0d6','#fdf3cc')
      panel(12,243,590,60,0,paint(0,243,0,304,'#6dd3e8','#aedff4'));c.restore()
      for(let j=0;j<23;j++){
        const px=46+(j*68+phase*17)%474,py=254+(j*19)%37
        line(px,py,px+14,py,'#ffffffa6',2)
      }
      for(const [px,py] of [[63,185],[87,207],[497,188],[529,213],[502,392],[440,368],[354,398]]){
        line(px,py,px,py+9,'#896749',4);path([[px-10,py],[px,py-26],[px+10,py]],G,'#32aa92',1)
      }
      path([[89,162],[109,134],[129,162]],Y,'#ffbf60',2);path([[98,162],[109,147],[117,162]],Y,Y)
      line(46,273,565,273,B,3);line(120,165,120,381,M,2,true)
      const reveal=step===0||step>=2
      if(reveal)line(120,381,480,111,G,3,true)
      if(step===3||met)dot(264,273,G,10)
      path([[120,165],[x,273],[480,111]],Y,'',4);line(120,381,x,273,Y,2,true)
      const tr=(phase*.32)%1,walk=tr*len,first=Math.hypot(x-120,108)
      const p=walk<first?walk/first:(walk-first)/(len-first)
      if(phase>0)dot(walk<first?120+(x-120)*p:x+(480-x)*p,walk<first?165+108*p:273-162*p,B)
      dot(120,165);handle(x,273,Y);dot(480,111);dot(120,381,G);txt('营地',120,112);txt('草场',525,111);txt('镜像',120,413,G)
      foot(Math.abs(len-450)<.005?'450 米 · 两段连成直线，交点距营地垂足 144 米':`第一段 ${fmt(first)} 米  +  第二段 ${fmt(len-first)} 米  ≈  ${fmt(len)} 米`)
      return note('路线总长',`${fmt(len)} 米`,'距最短路线多',`${fmt(len-450)} 米`)
    }
    if(i===3){
      // A physical tile is translated without changing its lengths or turning it.
      const a=2+Math.round(t*6),b=10-a,total=a*a+b*b,q=view.dissection??(view.step===3?1:0)
      const swatches=[['#7dc6ff','#075fc7','#064594'],['#7ee4ed','#149dba','#067688'],['#6aaaff','#215fcd','#123883'],['#88f0dc','#149e92','#096e71']]
      function triangle(p,k,lift=0){
        const [o,u,v]=p,[light,dark,edge]=swatches[k]
        const offset=(x,y)=>p.map(([a,b])=>[a+x,b+y])
        if(lift)path(offset(lift*.42,lift+4),'#153e7014','#153e7022',1)
        if(lift>1)path(offset(0,4),edge,edge,1.4)
        const dx=u[0]+v[0]-2*o[0],dy=u[1]+v[1]-2*o[1]
        const g=c.createLinearGradient(o[0],o[1],o[0]+dx*.51,o[1]+dy*.51)
        g.addColorStop(0,light);g.addColorStop(.44,light);g.addColorStop(1,dark)
        path([...p,o],'#ffffff',g,1.9)
        const inset=(r,s)=>[o[0]+Math.sign(u[0]-o[0])*r+Math.sign(v[0]-o[0])*s,o[1]+Math.sign(u[1]-o[1])*r+Math.sign(v[1]-o[1])*s]
        const m=Math.min(13,Math.hypot(u[0]-o[0],u[1]-o[1])*.19,Math.hypot(v[0]-o[0],v[1]-o[1])*.19)
        path([inset(m,0),inset(m,m),inset(0,m)],'#ffffffdb','',m<8?1.2:2)
        line(...u,...v,'#ffffff95',1.2)
      }
      function gold(x,y,w,letter,number,detail=false){
        const g=c.createLinearGradient(x,y,x+w*.45,y+w)
        g.addColorStop(0,'#fff2ba');g.addColorStop(.53,'#ffd36b');g.addColorStop(1,'#ffab38')
        panel(x,y,w,w,1,g);line(x+1,y+1,x+w-1,y+1,'#fff6d9',2);line(x+1,y+w-1,x+w-1,y+w-1,'#e9982c',2)
        if(detail){
          for(let j=1;j<number;j++){
            const d=j*w/number;line(x+d,y+1,x+d,y+w-1,'#b571203f',1);line(x+1,y+d,x+w-1,y+d,'#b571203f',1)
          }
        }
        txt(detail?`${number*number}`:letter,x+w/2,y+w/2,'#894807',Math.min(34,w*.45))
      }
      function board(x,y,size){
        cast(x+size*.5,y+size+8,size*.62,13)
        panel(x-6,y-4,size+12,size+15,8,'#abbed5');panel(x-6,y-7,size+12,size+14,8,paint(x,y,x+size,y+size,'#f8fdff','#c9dcf0'))
        panel(x-2,y-2,size+4,size+4,3,'#91b0d0');panel(x,y,size,size,1,'#f3f8ff')
      }
      if(view.puzzle){
        const {left,top,d,h,N,tiles,slots,pieces}=trayGeometry(t,view.round)
        const used=view.placed||0,count=[1,2,3].filter(k=>used&(1<<(k-1))).length
        const done=count===3,selected=pieces.find(p=>p.k===view.chosen)
        board(left,top,N)
        for(const [u,v,w,n,s] of [[left,top+h,d,a,'a²'],[left+d,top,h,b,'b²']]){
          if(done)gold(u,v,w,s,n,view.squares)
          else{
            panel(u,v,w,w,0,paint(u,v,u+w,v+w,'#fff8e7','#ffe0a3'))
            txt(s,u+w/2,v+w/2,'#ad6e1a',Math.min(30,w*.44))
          }
        }
        triangle(tiles[0],0)
        for(const slot of slots){
          const {p,k,letter,x,y}=slot
          if(used&(1<<(k-1))){triangle(p,k);continue}
          view.targets?.push(slot)
          const hover=view.hover===letter,miss=view.miss===letter
          const tint=miss?'#b04c15':hover?'#115cc3':'#6686ac'
          path([...p,p[0]],tint,miss?'#ffead4':hover?'#cde5ff':'#e6effa',hover?3:1.6,true)
          dot(x,y,tint,14);txt(letter,x,y,'#fff',17)
        }
        for(const piece of pieces){
          const {k,x,y,w,h,n,p}=piece,on=k===view.chosen,locked=!!(used&(1<<(k-1)))
          const l=x-w/2
          panel(l,y-h/2+3,w,h,15,'#2445750d');panel(l,y-h/2,w,h,15,on?'#e4f1ff':locked?'#edf7f6':'#ffffff')
          if(on){c.beginPath();c.roundRect(l,y-h/2,w,h,15);c.strokeStyle=B;c.lineWidth=2.3;c.stroke()}
          dot(l+30,y,locked?G:on?B:'#dae9fb',17);txt(n,l+30,y,locked||on?'#fff':B,20)
          if(locked){path([[x+5,y],[x+18,y+12],[x+42,y-13]],G,'',5);continue}
          view.targets?.push(piece)
          const center=[(p[1][0]+p[2][0])/2,(p[1][1]+p[2][1])/2]
          triangle(p.map(([u,v])=>[x+24+(u-center[0])*.34,y+(v-center[1])*.34]),k,2)
        }
        if(view.carry&&selected){
          const slot=slots.find(v=>v.k===selected.k),[cx,cy]=view.carry
          c.save();c.beginPath();c.rect(0,55,602,393);c.clip();c.globalAlpha=.76
          triangle(slot.p.map(([x,y])=>[x-slot.x+cx,y-slot.y+cy]),slot.k,10);c.restore()
        }
        label(`a = ${a}`,left+d/2,78,B,19,'center');label(`b = ${b}`,left+d+h/2,78,G,19,'center')
        label(done?'重新分成两个正方形':'固定左上角的三角形',left+N/2,429,M,18,'center')
        const caption=done?`四块合计 ${2*a*b}，剩下 ${a}² + ${b}² = ${total}，与原来的 c² 相等`:view.miss?'两条直角边的朝向不吻合。保留这块，试试别处。':selected?`已选第 ${selected.n} 块，找到直角朝向相同的空位`:'从右边选一块，拖到左板或再点一个空位'
        foot(caption)
        return note('已归位',`${count} / 3`,done?'剩余面积':'单个三角形面积',done?`${a*a} + ${b*b} = ${total}`:fmt(a*b/2))
      }
      const d=a*31,h=b*31,o=[140,105],N=310,place=(x,y)=>[o[0]+x,o[1]+y]
      const origins=[[0,0],[N,q*h],[N-h*q,N-d*q],[q*d,N]]
      board(...o,N)
      if(q===0){
        const inner=[place(d,0),place(N,d),place(h,N),place(0,h)]
        path(inner,'#e4a23c',paint(155,110,392,411,'#fff0b1','#ffb642'),2)
        txt(view.squares?total:'c²',295,260,'#824008',38)
      }else if(q===1){
        gold(...place(0,h),d,'a²',a,view.squares);gold(...place(d,0),h,'b²',b,view.squares)
      }
      for(const k of [0,1,3,2]){
        const [x,y]=origins[k],u=[1,0,-1,0][k],v=[0,1,0,-1][k]
        const point=(m,n)=>place(x+m*u-n*v,y+m*v+n*u)
        const tri=[point(0,0),point(d,0),point(0,h)]
        triangle(tri,k,k&&q>0&&q<1?10*Math.sin(Math.PI*q):0)
        if((q===0||q===1)&&step===2){
          const [x,y]=point(d/3,h/3);dot(x,y,'#154476',15);txt(k+1,x,y,'#fff',18)
        }
      }
      if(step===1||view.squares){
        for(let j=1;j<10;j++){
          const x=140+j*31,y=105+j*31,col=step===1?'#18437a40':'#28588220'
          line(x,106,x,414,col,1);line(141,y,449,y,col,1)
        }
        if(step===1)path([[140,105],[450,105],[450,415],[140,415],[140,105]],B,'',2.4)
      }
      handle(140+d,105,B);txt(a,140+d/2,80,B);txt(b,450-h/2,80,B)
      label('外框',74,215,M,19,'center');txt('100',74,249,B,24)
      label('四块',516,258,M,19,'center');txt(2*a*b,516,292,G,24)
      foot(q===1?`同样四个三角形，空出的面积为 ${a}² + ${b}² = ${total}`:q?'平移三块，保持各块的形状与面积不变':step===1?'外框边长为 10，共有 100 个单位方格':step===2?`四个全等直角三角形共占 4 × ${a} × ${b} ÷ 2 = ${2*a*b}`:`10² − 4 × (${a} × ${b} ÷ 2) = ${total}`)
      return note('两条直角边',`${a} 和 ${b}`,q===1?'两个正方形面积和':q?'外框面积减四块面积':'中间正方形面积',`${a}² + ${b}² = ${total}`)
    }
    if([4,7,9].includes(i)){
      const step=i===9?26:38,ox=300,oy=i===7?371:268
      const p=(x,y)=>[ox+x*step,oy-y*step]
      function inspect(){
        const [x,y]=tracePoint(i,t,view.traceX??1),[a,b]=p(x,y)
        line(...p(x,0),a,b,P,2.2,true);line(...p(0,y),a,b,P,2.2,true)
        arc(a,b,20,0,360,'#763dca34',8);handle(a,b,P)
        const readout=`(${fmt(x)}, ${fmt(y)})`,x0=a<ox?367:91,y0=b<oy-40?295:147
        panel(x0+1,y0+4,139,48,14,'#2d337f13');panel(x0,y0,139,48,14,'#282b4d')
        txt(readout,x0+69.5,y0+24,'#fff',18)
        if(i===4)foot(`x = ${fmt(x)} 时，y = ${fmt(Math.round(t*16)/4-2)} × (${fmt(x)}) + 1 ≈ ${fmt(y)}`)
        if(i===7)foot(`点与对称轴相距 ${fmt(Math.abs(x-(Math.round(t*12)/2-3)))} 格，纵坐标为 ${fmt(y)}`)
        if(i===9)foot(`这点的横纵坐标之积为 6。x 不能为 0，坐标显示近似值。`)
        return note('取点横坐标 x',fmt(x),'对应纵坐标 y',fmt(y))
      }
      if(i===7){
        axis(ox,oy,step,6,7,-1)
        const h=Math.round(12*t)/2-3,curve=d=>Array.from({length:101},(_,k)=>{const x=k/20-2.5;return p(x+d,x*x)})
        const parent=curve(0),shifted=curve(h)
        path(parent,'#7e93b0','',2.5,true)
        if(h!==0){
          dot(...p(0,0),'#879ab4',6)
          for(const x of [-1.5,1.5])line(...p(x,x*x),...p(x+h,x*x),'#76bebd',1.7,true)
        }
        path(shifted,'#1e82ff21','',11);path(shifted,B,'',4);handle(...p(h,0))
        if(h!==0){line(...p(0,2),...p(h,2),G,3);const [a,b]=p(h,2),dir=Math.sign(h);path([[a-10*dir,b-7],[a,b],[a-10*dir,b+7]],G)}
        if(view.inspect)return inspect()
        foot(h===0?'y = x²    ·    两条曲线完全重合':`y = (x ${h>0?'−':'+'} ${fmt(Math.abs(h))})²    ·    开口不变，顶点${h>0?'右':'左'}移 ${fmt(Math.abs(h))} 格`)
        return note('水平位移',fmt(h),'顶点坐标',`(${fmt(h)}, 0)`)
      }
      axis(ox,oy,step,i===9?8:6,i===9?6:4)
      if(i===4){
        const k=Math.round(t*16)/4-2,y=1+k
        const lo=Math.max(-6,k>0?-5/k:k<0?3/k:-6),hi=Math.min(6,k>0?3/k:k<0?-5/k:6)
        const segment=[p(lo,k*lo+1),p(hi,k*hi+1)],target=view.variant?p(2,4):p(1,0)
        if(k!==0)path([p(0,1),p(1,1),p(1,y)],'#e4a232','#fac95455',1.7)
        path(segment,'#2484ec1a','',12);path(segment,B,'',4);path([p(0,1),p(1,1),p(1,y)],'#e28712','',3)
        if(k!==0)line(...p(1,1),...p(1,0),'#9aa9b8',1.4,true)
        arc(...target,14,0,360,'#0ca9937a',2)
        dot(...target,G,7);dot(...p(0,1),G);handle(...p(1,y),Y)
        if(view.inspect)return inspect()
        const expression=k===0?'1':`${k===1?'':k===-1?'−':fmt(k)}x + 1`
        foot(`y = ${expression}    ·    横向增加 1，纵向变化 ${fmt(k)}`)
        return note('斜率 k',fmt(k),'直线走势',k>0?'上升':k<0?'下降':'水平')
      }
      const x=1+5*t,y=6/x
      for(const s of [-1,1]){
        const curve=Array.from({length:141},(_,j)=>{const u=(1+j/20)*s;return p(u,6/u)})
        path(curve,'#2484ec1a','',10);path(curve,B,'',4)
        if(s<0){path([p(-x,0),p(-x,-y),p(0,-y)],G,'',2,true);dot(...p(-x,-y),G)}
      }
      if(view.inspect)return inspect()
      const left=ox,top=oy-step*y,u=x*step,v=y*step
      path([[left,top],[left+u,top],[left+u,oy],[left,oy]],'#e58f1d',paint(left,top,left+u,oy,'#ffce7190','#ffb84542'),2.3)
      txt('6',left+u/2,top+v/2,'#925207',20);handle(...p(x,y),Y);foot(`宽 ${fmt(x)}  ×  高 ${fmt(y)}  ≈  6    ·    坐标显示近似值`)
      return note('横坐标 x',fmt(x),'纵坐标 6 ÷ x',fmt(y))
    }
    if(i===5){
      const x=Math.abs(t-.4)<.005?2.4:6*t,unfold=view.unfold??(1-Math.cos(Math.min(phase/5,1)*Math.PI))/2
      // Rotate the front face about the shared edge without changing either length.
      const a=unfold*Math.PI/2,front=u=>[u,2*Math.sin(a),-2*Math.cos(a)]
      const hinge=[[0,0,0],[6,0,0]],rear=[[6,-3,0],[0,-3,0]]
      const faces=[[[...hinge,...rear],B],[[...hinge,front(6),front(0)],G]]
      if(unfold<.99)faces.push([[[6,0,0],[6,-3,0],[6,-3,-2],[6,0,-2]],'#95b5d3'])
      const project=space(faces.flatMap(f=>f[0]),.36*(1-unfold),.53+(Math.PI/2-.53)*unfold,[466,276],1-unfold)
      cast(305,406,210,13);solid(faces,project)
      if(view.targets)view.targets.push({kind:'edge',a:project(hinge[0]),b:project(hinge[1])})
      const take=p=>project(p).slice(0,2),route=u=>[take(front(0)),take([u,0,0]),take(rear[0])]
      path(route(2.4),'#e1fbff','',3,true);path(route(x),'#ffbf40','',5)
      for(const point of route(x))dot(...point,Y,6)
      handle(...route(x)[1],Y)
      const [u,v]=route(x)[0]
      c.beginPath();c.ellipse(u,v,10,8,-.8,0,Math.PI*2);c.fillStyle='#e64432';c.fill();c.strokeStyle='#602532';c.lineWidth=1;c.stroke()
      line(u-6,v+6,u+6,v-6,'#4e2330',1.5)
      for(const [dx,dy] of [[-5,0],[4,1],[0,-4],[1,4],[7,-7]]){c.beginPath();c.arc(u+dx,v+dy,dx===7?4:1.8,0,Math.PI*2);c.fillStyle='#222b42';c.fill()}
      txt('顶面 6 × 3',165,99,B);txt('正面 6 × 2',421,99,G)
      txt(unfold<.99?'播放观察两面展开':'展开后 · 尝试将两段接成直线',296,425,M,20)
      foot(view.variant?`正面路程 ${fmt(Math.hypot(x,2))}  ·  顶面路程 ${fmt(Math.hypot(6-x,3))}`:'浅色虚线为最短路线，移动金色折点与它重合')
      return note('过棱处距左端',fmt(x),view.variant?'正面前段长度':'展开路径总长',fmt(Math.hypot(x,2)+(view.variant?0:Math.hypot(6-x,3))))
    }
    if(i===6){
      const span=Math.round(Math.min(150,Math.max(40,view.arc??100))),start=90-span/2,end=90+span/2
      const O=[300,257],polar=a=>at(...O,143,a),A=polar(start),H=polar(end),theta=seatAngle(t,view.variant),Q=polar(theta)
      const angle=p=>Math.atan2(p[1]-Q[1],p[0]-Q[0])/rad
      function fan(p,r,a,b,col){
        c.beginPath();c.moveTo(...p);c.arc(...p,r,a*rad,b*rad);c.closePath();c.fillStyle=col+'35';c.fill();arc(...p,r,a,b,col,3)
      }
      cast(300,422,183,19)
      for(const [r,col] of [[161,'#c1d5e9'],[159,'#fafdff'],[149,'#e9f3fc'],[144,'#fff']]){
        c.beginPath();c.arc(...O,r,0,Math.PI*2);c.fillStyle=col;c.fill()
      }
      for(let k=0;k<120;k++){
        const a=k*3;line(...at(...O,k%5?151:146,a),...at(...O,156,a),k%5?'#b6cce1':'#6088af',k%5?1:1.6)
      }
      arc(...O,143,0,360,'#a7c4de',1.5);arc(...O,143,192,348,'#ffb15f',3)
      arc(...O,143,start,end,G,8)
      path([A,Q,H],'#eba24b',paint(...Q,300,401,'#ffdb8980','#ffefbe05'),2)
      path([A,O,H],'#2e83d6','#84cbff4a',2)
      path([A,Q,H],Y,'',3);path([A,O,H],B,'',3);line(...A,...H,G,3)
      fan(Q,38,angle(A),angle(A)+span/2,Y);fan(O,36,start,end,B)
      for(const p of [A,H])dot(...p,G);dot(...O,B);handle(...Q,Y)
      txt('P',...at(...O,181,theta),Y);txt('A',...at(...O,179,start));txt('B',...at(...O,179,end));txt('O',300,232,B)
      label('圆周角',66,169,M,18,'center');txt(`${fmt(span/2)}°`,66,202,Y,29)
      label('圆心角',533,270,M,18,'center');txt(`${span}°`,533,303,B,29)
      if(!view.variant){task[2]=`观察圆心角 ${span}°`;task[3]=`所对圆周角为 ${fmt(span/2)}°`}
      foot(span===100?'P 在优弧上移动，绿色劣弧 AB 保持不变':`绿色劣弧改变，圆心角 ${span}° 对应的圆周角为 ${fmt(span/2)}°`)
      return note('P 的方位角',`${fmt(theta)}°`,'圆周角 ∠APB',`${span}° ÷ 2 = ${fmt(span/2)}°`)
    }
    if(i===8){
      const n=Math.round(t*9),mask=view.free&&Number.isInteger(view.tiles)?view.tiles:(1<<n)-1
      // The top faces keep their original areas. Thickness is painted below each face.
      const slab=(x,y,w,h,tone,top,edge,text,color,size)=>{
        const r=w<50?7:11
        panel(x,y+6,w,h,r,edge);panel(x,y+3,w,h,r,tone)
        panel(x,y,w,h,r,paint(x,y,x+w*.5,y+h,top,tone))
        c.beginPath();c.roundRect(x+1,y+1,w-2,h-2,r-1);c.strokeStyle='#ffffffa6';c.lineWidth=1.6;c.stroke()
        line(x+r,y+3,x+w-r,y+3,'#ffffff45',2)
        txt(text,x+w/2,y+h/2,color,size)
      }
      const dim=(x,y,w,v,name)=>{
        const mark=(a,b,d,e)=>line(x+a*w-b*v,y+a*v+b*w,x+d*w-e*v,y+d*v+e*w,'#8fa9bd',1.4)
        mark(0,-.03,0,.03);mark(0,0,.36,0);mark(.64,0,1,0);mark(1,-.03,1,.03)
        label(name,x+w*.5,y+v*.5,M,20,'center')
      }
      cast(294,412,199,21);panel(140,100,308,316,17,'#c3d7e8');panel(140,97,308,316,17,'#e1ecf6')
      panel(145,103,298,304,14,'#b4c9dd');panel(146,106,296,299,12,'#eff6fd')
      dim(150,76,158,0,'x');dim(309,76,129,0,'3');dim(116,110,0,159,'x');dim(116,269,0,129,'3')
      slab(151,111,156,155,'#1972e1','#75bfff','#185bbe','x²','#ffffff',36)
      slab(310,111,127,155,'#17a89d','#8fefe1','#16857c','3x','#083d48',29)
      slab(151,270,156,126,'#17a89d','#8fefe1','#16857c','3x','#083d48',29)
      for(let j=0;j<9;j++){
        const x=311+j%3*43,y=270+Math.floor(j/3)*43
        if(mask&(1<<j))slab(x,y,39,37,'#ffab37','#ffe29b','#dc7c0b','1','#753900',20)
        else{
          panel(x,y+3,39,38,7,'#c1d4e6');panel(x+1,y+5,37,36,7,'#d9e8f5')
          line(x+14,y+23,x+25,y+23,'#849fb8',2);line(x+19.5,y+17.5,x+19.5,y+28.5,'#849fb8',2)
        }
      }
      if(step===2)for(const [x,y,w,h] of [[310,111,127,155],[151,270,156,126]]){
        c.beginPath();c.roundRect(x+1,y+1,w-2,h-2,10);c.strokeStyle='#08736b';c.lineWidth=3;c.stroke()
      }
      if(step===3||n===9){c.beginPath();c.roundRect(307,266,133,139,10);c.strokeStyle='#dc8811';c.lineWidth=2.5;c.setLineDash([5,5]);c.stroke();c.setLineDash([])}
      foot(n===9?'(x + 3)² = 5      →      x = −3 ± √5':`x² + 6x + ${n} = ${fmt(n-4)}`)
      return note('还缺的小方块',`${9-n} 块`,'等号右边',`−4 + ${n} = ${fmt(n-4)}`)
    }
    const {r,angle,open,point,tip,rho,height,spread}=paperGeometry(t,view.open)
    const n=120,m=Math.min(1,Math.max(0,view.mark??.5)),measuring=!!view.measuring
    const samples=f=>Array.from({length:n+1},(_,k)=>f(k/n)),sheet=samples(point)
    const project=space([...sheet,tip],(-.5+.35*phase)*(1-open),.38+(Math.PI/2-.38)*open,[213,246,45,137],1-open)
    const crown=project(tip),rim=sheet.map(project),x=426,y=249,R=125
    const theta=u=>(u-.5)*angle,circle=u=>at(x,y,R,theta(u)),sweep=samples(circle)
    if(measuring&&view.targets)view.targets.push({kind:'rim',side:'cone',points:rim},{kind:'rim',side:'flat',points:sweep})
    const gold='#ee9111',warm='#ffcf50',deep='#184882',laurel='#008872'
    cast(136,397,106,14)
    // For a convex cone, back-facing patches are visible only through the cut.
    // Sort them first, then draw the near surface on top, with grain lines running
    // along the generators. A hidden measuring mark is indicated by a dotted edge.
    const facets=[]
    for(let j=0;j<n;j++){
      const a=rim[j],b=rim[j+1],ux=a[0]-crown[0],uy=a[1]-crown[1],vx=b[0]-crown[0],vy=b[1]-crown[1]
      const front=ux*vy-uy*vx>0,orientation=((j+.5)/n-.5)*spread+((view.yaw||0)-.5+.35*phase)*(1-open)
      const crossLight=Math.sin(orientation-.55),light=.22+.78*(.5+.5*crossLight),lit=light*height/6+rho*.056
      const spec=Math.max(0,Math.cos(orientation-1.15))**16*height/6
      const color=(base,shine)=>`rgb(${base.map((v,k)=>Math.round(Math.min(255,v+shine[k]*lit+[77,65,23][k]*spec))).join(',')})`
      const tint=front?color([17,79,164],[44,103,86]):color([9,50,108],[8,48,69])
      facets.push({a,b,tint,front,j,z:a[2]+b[2]})
    }
    const partial=u=>u<=m+1e-8
    const pos=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
    const paintOrder=facets.slice().sort((a,b)=>Number(a.front)-Number(b.front)||a.z-b.z)
    for(const {a,b,tint,j,front} of paintOrder){
      path([crown,a,b,crown],tint,tint,.82)
      if(!(j%10))path([crown,a],front?'#ffffff71':'#d0eeff37','',1.05)
      for(const f of [.333,.667,.965])path([pos(crown,a,f),pos(crown,b,f)],f===.965?'#ffffffb6':'#ffffff31','',f===.965?1.4:1)
      const marked=measuring&&partial((j+.5)/n)
      path([a,b],marked?laurel:gold,'',4.5);path([a,b],marked?'#7bf4db':warm,'',1.8)
      if((j===0||j===n-1)&&open>.001)path([crown,j===0?a:b],'#fff2bd','',2.5)
    }
    if(view.wire||measuring){
      for(let j=0;j<n;j+=4){
        if(facets[j].front)continue
        path([rim[j],rim[j+2]],measuring&&partial(j/n)?'#6ff5d5':'#ffdf91','',1.8)
      }
      if(view.wire){
        const origin=project([0,0,0]),end=project(point(.5))
        path([crown,origin,end],'#0d3977','',2.2,true);dot(...origin.slice(0,2),deep,3.6)
      }
    }
    if(!open){
      const cut=facets[0].front?0:n-1
      path([crown,rim[cut]],'#fff2b3','',2,!facets[cut].front)
    }
    dot(crown[0],crown[1],deep,3.6)
    // A fine, fixed protractor makes the missing sector apparent at any radius.
    cast(x,y+139,113,11)
    for(const [radius,color] of [[141,'#c0d3e6'],[139.5,'#fdfefe'],[132,'#e2eef8'],[128,'#f7fbff']]){
      c.beginPath();c.arc(x,y,radius,0,Math.PI*2);c.fillStyle=color;c.fill()
    }
    for(let k=0;k<72;k++){
      const a=k*5;line(...at(x,y,k%6?132:129,a),...at(x,y,137,a),k%6?'#adc6dc':'#547aa1',k%6?1:1.8)
    }
    arc(x,y,124,0,360,'#b8cfe3',1)
    const coating=c.createLinearGradient(x-107,y-75,x+122,y+112)
    coating.addColorStop(0,'#cbe9ff');coating.addColorStop(.46,'#9bd5ff');coating.addColorStop(1,'#448de1')
    c.beginPath();c.moveTo(x,y);c.arc(x,y,R,theta(0)*rad,theta(1)*rad);c.closePath();c.fillStyle=coating;c.fill();c.strokeStyle='#286dba';c.lineWidth=1.8;c.stroke()
    for(let j=1;j<12;j++)line(x,y,...circle(j/12),'#f2fbff90',1)
    for(const f of [.333,.667,.965])arc(x,y,R*f,theta(0),theta(1),'#ffffff99',1.2)
    arc(x,y,R,theta(0),theta(1),gold,5);arc(x,y,R,theta(0),theta(1),warm,1.9)
    const portion=measuring?m:1
    if(measuring){
      path([[x,y],circle(m)],'#006f64','',2.4,true)
      if(m>0){arc(x,y,R,theta(0),theta(m),laurel,7);arc(x,y,R,theta(0),theta(m),'#6ff5d5',2.1)}
      dot(...circle(0),laurel,5);handle(...circle(m),laurel)
      const v=project(point(m));handle(v[0],v[1],laurel)
    }else handle(...circle(1),Y)
    if(portion>0)arc(x,y,26,theta(0),theta(portion),deep,2.4)
    dot(x,y,deep,4.5)
    const capName=open===1?'平铺纸样':open>0?'展开中':'圆锥'
    txt(capName,138,82,B,21);txt('等长的纸边',427,82,B,21)
    label(`帽口半径 ${fmt(r)}`,137,426,W,20,'center');label('扇形半径 6',426,426,W,20,'center')
    if(measuring){
      const amount=fmt(2*r*m),partialAngle=fmt(angle*m)
      foot(`从切口量到绿点，占整条纸边的 ${fmt(m*100)}%    ·    展开前后弧长相同`)
      return note('量过的弧长',m?`${amount}π`:'0','这段弧所对的圆心角',`${partialAngle}°`)
    }
    foot(`底面周长 ${fmt(2*r)}π = 扇形弧长    ·    圆心角 = 360° × ${fmt(r)} ÷ 6`)
    return note('底面周长',`${fmt(2*r)}π`,'扇形圆心角',`${fmt(angle)}°`)
  }
  draw.faceAt=(x,y,targets)=>{
    const hit=targets.findLast(face=>{
      if(face.kind!=='face')return false
      let inside=false
      const p=face.p
      for(let a=0,b=p.length-1;a<p.length;b=a++){
        const [u,v]=p[a],[w,z]=p[b]
        if((v>y)!==(z>y)&&x<(w-u)*(y-v)/(z-v)+u)inside=!inside
      }
      return inside
    })
    return hit?.label
  }
  draw.paperGeometry=paperGeometry
  draw.rimHit=rimHit
  draw.trayGeometry=trayGeometry
  draw.trayHit=trayHit
  draw.tracePoint=tracePoint
  draw.spatial=[1,5,10]
  draw.cellAt=(x,y)=>x<309||x>=438||y<269||y>=398?-1:Math.floor((x-309)/43)+3*Math.floor((y-269)/43)
  // Inverse coordinates in the same units as draw(). A null leaves the camera free.
  draw.position=(i,x,y,t,targets=[],letter)=>{
    if(x>589||y<62||y>446)return null
    const clamp=v=>Math.max(0,Math.min(1,v))
    const snap=(v,values,r=.017)=>values.find(x=>Math.abs(x-v)<r)??v
    switch(i){
      case 0:return y>331&&y<412?clamp(.5+Math.round((x-300)/58)/8):clamp(.5-(x-300)/480)
      case 2:return clamp((x-64)/500)
      case 3:return clamp(((x-140)/31-2)/6)
      case 4:return clamp(.5+(230-y)/152)
      case 5:{
        const edge=targets.find(v=>v.kind==='edge');if(!edge)return null
        const {a,b}=edge,dx=b[0]-a[0],dy=b[1]-a[1],n=dx*dx+dy*dy
        if(n<400)return null
        const u=clamp(((x-a[0])*dx+(y-a[1])*dy)/n)
        return Math.hypot(x-a[0]-u*dx,y-a[1]-u*dy)<26?u:null
      }
      case 6:{const a=Math.atan2(y-257,x-300)*180/Math.PI;return snap(clamp(((a>90?a:a+360)-192)/156),[.5,138/156])}
      case 7:return clamp(.5+(x-300)/228)
      case 8:{
        const n=draw.cellAt(x,y)+1;if(!n)return null
        return (n===Math.round(9*t)?n-1:n)/9
      }
      case 9:return snap(clamp(((x-300)/26-1)/5),[0,.2,.4,.6,.8,1],.029)
      case 10:{if(x<268)return null;return snap(clamp((Math.abs(Math.atan2(y-249,x-426))*6/Math.PI-1)/4),[0,.25,.5,.75,1])}
      case 11:return y>265?clamp(.5+(x-300)/(letter==='A'?-180:360)):null
      default:return null
    }
  }
  window.OrbitSubject('math',rows,draw)
})()
