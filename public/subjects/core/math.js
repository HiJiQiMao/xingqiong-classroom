// 十二个独立数学问题。横纵轴采用同一标尺，除非标出两轴的单位。
;(() => {
  const rows = [
    ['倒放一段潜水录像','潜水员每秒下潜 3 米。把时间拨回 4 秒，他比现在高还是低？','以现在的高度为零，把时间从过去推到未来。对照左边深度尺与右侧算式。','向上为正，速度是 −3 m/s。倒回 4 秒时，时间差是 −4 s。高度变化为 (−3) × (−4) = 12 m。高度零点取在当前位置，不代表海面。','如果回到 2 秒前，相对现在的高度是多少？','+6 m','−6 m','+5 m','时间差','4 秒前','4 秒后'],
    ['为星图折一只灯箱','平铺时连在一起的面，折完后一定相邻吗？哪一面会盖住灯箱？','以深蓝色星面为底，缓慢抬起四壁，再合上带圆月的顶盖。找出与太阳相对的图案。','与底面相连的四个面折起后都和底面相邻。顶盖要经过两条折线才到达底面上方。相邻的两个面共用一条棱，两个相对面没有公共点。','底面上画着星星。折好后，和星星相对的是哪一面？','月亮','太阳','雨滴','折起角度','平铺 0°','成盒 90°'],
    ['只在岸边靠一次','林屋和灯塔都在河的北侧。中途要到直河岸取样，最短路线会经过岸边中点吗？','把岸边的样点移到蓝色虚线与岸的交点。比较两条线的总长度。','把林屋 A 对称到南侧 A′，岸上任一点 P 都满足 AP = A′P。由三角形两边之和不小于第三边，A′、P、B 共线时最短。两处距岸分别为 3 和 1 千米，交点从左端算起占 3/4。','两地的沿岸投影相距 8 km，最优点距左边投影多远？','6 km','4 km','2 km','样点位置','左端 0 km','右端 8 km'],
    ['给直角三角形贴瓷砖','两块直角边上的方砖，一共能铺满斜边上的大正方形吗？','保持竖边长 4 格，改变横边。逐格数两块小方形，再看斜边方形的面积。','直角三角形的两条直角边长为 a、b，斜边长为 c。三块正方形面积满足 a² + b² = c²。图上的数值可以验证猜想，普遍成立还需要证明。','横边 3 格、竖边 4 格，斜边对应的正方形面积是多少？','25 平方格','7 平方格','12 平方格','横边长度','2 格','6 格'],
    ['两种骑行计费方式','甲车每次开锁收 4 元，之后每千米 1 元。乙车免开锁费，每千米 2 元。何时换车更划算？','沿里程轴移动光标。先找两条直线相交的位置，再比较交点左右两种费用。','不考虑计费取整时，甲的费用 y=x+4，乙的费用 y=2x。解 x+4=2x 得 x=4。4 km 以前乙便宜，以后甲便宜。斜率描述费用随里程增加的速度。','骑行 7 km，哪辆车更便宜？','甲车便宜 3 元','乙车便宜 3 元','两车一样','骑行里程','0 km','8 km'],
    ['纸盒表面的一条金线','从纸盒正面左下角到顶面右后角，金线最少要多长？','长 8、深 3、高 3。限定只走正面和顶面，把顶面向上展开，对照金线在折痕两侧的方向。','展开不改变面内长度。长方形的宽为 3 + 3 = 6，长为 8。直线段最短，所需金线长度为 √(8² + 6²) = 10。折回后金线在空间中弯折，长度不变。','把纸盒合上后，金线经过折痕的位置距左端多少？','4','3','5','展开程度','合拢','完全展开'],
    ['灯塔照亮的那段弧','两座灯塔位置固定。船在圆周上移动时，两座塔的视角会突然变大吗？','让船从长弧驶向短弧。观察它经过灯塔时的特殊位置，比较两段弧上看到的角。','同弧所对的圆周角相等。本例短弧对应圆心角 120°，长弧上的船看到 60°。换到短弧上，所对的长弧为 240°，圆周角为 120°。船与灯塔重合时这个角没有定义。','船位于短弧内部时，视角是多少？','120°','60°','240°','航行角度','起航','绕行一周'],
    ['喷泉的落水点','一束喷泉的最高点原本在 (0,4)。喷口整体右移，水柱会变窄吗？','将水柱左右平移，比较浅色原图和现在的图。用两个落点的间距检查宽度。','用 y=−(x−h)²+4 模拟水柱。顶点在 (h,4)，令 y=0 得 x=h±2。两个落点的间距恒为 4，平移只改变位置。','向左平移 1 后，顶点横坐标是多少？','−1','1','−2','水平平移量','向左 3','向右 3'],
    ['等式两端的九枚筹码','怎样给 x²+6x+4=0 凑出一个完整的平方？','把常数项先移到右边，再让两边各增加相同筹码。观察右下角怎样拼成一个小正方形。','x²+6x=−4。一次项系数的一半为 3，平方为 9。两边同时加 9，得到 (x+3)²=5，故 x=−3±√5。拼图只表示恒等式，图中边长不代表负的方程根。','若一次项系数改为 8，要补多少个单位？','16','4','64','两侧各加','0 枚','9 枚'],
    ['十二平方米的温室','温室面积固定为 12 平方米，宽度每多一米，长度都减少一样多吗？','把宽度从 2 调到 3，再从 3 调到 4，比较右手边的长度变化。','宽 x、长 y 满足 xy=12，所以 y=12/x，x>0。从 2 到 3 米，长度由 6 降到 4 米。从 3 到 4 米，长度由 4 降到 3 米。宽度等量增加，长度的减小量不同。','宽度变为原来的 3 倍，长度变成原来的多少？','1/3','减少 3 米','3 倍','温室宽度','2 m','8 m'],
    ['灯罩的纸样有多大','把一张扇形纸卷成圆锥，哪一段最终成为底面周长？','固定母线长 8 cm，改变扇形圆心角。跟踪蓝色弧线卷成的圆。','扇形弧长是圆周长的 α/360，卷好后它等于底面周长。由 2πr=(α/360)×2π×8 得 r=8α/360。这里只计算侧面，不计粘贴边。','把 180° 的半圆卷好，底面半径是多少？','4 cm','8 cm','16 cm','扇形圆心角','90°','270°'],
    ['反向的温标','甲地比乙地冷。把两个读数都乘以相同的负数，谁反而排到了右边？','甲是 −2，乙是 3。拖动倍率经过 0，看清两个点先重合，再交换左右。','从 −2<3 出发，两边乘正数时次序不变，乘负数时次序反转，乘 0 时两点相等。共同乘数为负相当于先关于原点对称，再做正比例伸缩。','当倍率为 −2 时，得到哪个关系？','4 > −6','4 < −6','−4 < 6','共同倍率','−2','+2']
  ]
  const {PI,sin,cos,hypot,abs,round,min,max,sqrt,atan2}=Math,TAU=PI*2,D=PI/180
  const W='#102846',B='#075ed5',G='#007d6b',Y='#bc5207',P='#6443c2',M='#486787',K='#ffffff',ink='#0a3962',orange='#f68712'
  const n=(x,d=2)=>String(+x.toFixed(d)).replace('-','−'), sign=x=>x>0?'+'+n(x):n(x),wrap=x=>x<0?'('+n(x)+')':n(x)
  const series=(m,fn)=>Array.from({length:m},(_,j)=>fn(j))
  const pieces=[['math-dive','mini-diver'],[],['math-lagoon','math-bank','mini-cabin','mini-tower'],['mini-blue','mini-green'],['mini-bike'],[],['math-lagoon','math-bay','mini-boat','mini-tower'],['math-court'],['mini-blue','mini-purple','mini-gold'],['mini-greenhouse'],[],[]]
  const colors=['#1253bb','#dd7216','#07937f','#7855cd','#c43f69','#37489f']
  function draw(c,i,t,p=0,art={},step=4,cover=false){
    const part=step<4?step:3
    c.lineJoin=c.lineCap='round';c.textBaseline='middle';c.textAlign='center'
    function text(s,x,y,col=W,size=22,weight=540,align='center'){
      c.fillStyle=col;c.font=`${weight} ${size}px -apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif`;c.textAlign=align;c.fillText(String(s),x,y);c.textAlign='center'
    }
    function path(pts,col=W,w=2,fill,dash=false){
      c.beginPath();pts.forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y))
      if(fill){c.closePath();c.fillStyle=fill;c.fill()}
      if(col){if(dash)c.setLineDash(dash===true?[7,7]:dash);c.lineWidth=w;c.strokeStyle=col;c.stroke();if(dash)c.setLineDash([])}
    }
    const line=(x,y,X,Y,col,w,dash)=>path([[x,y],[X,Y]],col,w,null,dash)
    const graph=(fn,a,b,col,w=3,dash,k=92)=>path(series(k+1,j=>fn(a+(b-a)*j/k)),col,w,null,dash)
    function shape(col,edge,w){if(col){c.fillStyle=col;c.fill()}if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke()}}
    function ellipse(x,y,rx,ry,col,edge,w=2){c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);shape(col,edge,w)}
    const dot=(x,y,r,col,edge,w)=>ellipse(x,y,r,r,col,edge,w)
    function rect(x,y,w,h,col,edge,r=6,sw=1){c.beginPath();c.roundRect(x,y,w,h,r);shape(col,edge,sw)}
    function stops(g,colors){colors.forEach((k,j)=>g.addColorStop(j/(colors.length-1),k));return g}
    const fade=(x,y,u,v,...colors)=>stops(c.createLinearGradient(x,y,u,v),colors)
    function glow(x,y,w,h,col='#0c356b45'){
      c.save();c.translate(x,y);c.scale(w,h);dot(0,0,1,stops(c.createRadialGradient(0,0,0,0,0,1),[col,col.slice(0,7)+'00']));c.restore()
    }
    function clip(x,y,w,h,r=25){c.save();c.beginPath();c.roundRect(x,y,w,h,r);c.clip()}
    function photo(name,x,y,w,h,opacity=1){const im=art[name];if(!im)return false;c.save();c.globalAlpha*=opacity;c.drawImage(im,x,y,w,h);c.restore();return true}
    function specimen(name,x,y,w,alpha=1,shadow=true){
      const im=art[name];if(!im)return;const h=w*im.height/im.width
      if(shadow)glow(x,y+h*.424,w*.67,w*.099);photo(name,x-w/2,y-h/2,w,h,alpha)
    }
    function tile(name,x,y,w,h,col){if(!photo(name,x+.4,y+.4,w-.8,h-.8))rect(x+1,y+1,w-2,h-2,col,K,2)}
    function pin(x,y,col,active=false){
      if(active){dot(x,y,22,col+'31');dot(x,y,13,'#123b5754');dot(x,y-1,11.5,col,K,3);dot(x,y-1,4,K)}
      else dot(x,y,6.5,col,K,2.5)
    }
    function arrow(x,y,X,Y,col=B,w=2.35,r=10){
      const dx=X-x,dy=Y-y,L=hypot(dx,dy);if(L<1)return
      const u=dx/L*min(r,L*.64),v=dy/L*min(r,L*.64)
      line(x,y,X-u*.63,Y-v*.63,col,w);path([[X,Y],[X-u-v*.48,Y-v+u*.48],[X-u+v*.48,Y-v-u*.48]],null,0,col)
    }
    function sizeLine(x,y,X,Y,col=B){
      const a=atan2(Y-y,X-x),u=sin(a)*6,v=cos(a)*6
      line(x,y,X,Y,col,1.7);for(const [a,b]of [[x,y],[X,Y]])line(a-u,b+v,a+u,b-v,col,2)
    }
    function inset(s,x,y,col=W,size=20,bg='#fffffff2',pad=9){
      c.font=`600 ${size}px "Segoe UI","Microsoft YaHei",sans-serif`;const width=c.measureText(s).width+2*pad
      rect(x-width/2,y-size*.79,width,size*1.59,bg,null,8);text(s,x,y,col,size,600)
    }
    function lagoon(x,y,w,h){
      rect(x,y,w,h,fade(x,y,x+.72*w,y+h,'#ecfcfc','#a0def4'),null,0)
      photo('math-lagoon',x,y,w,h,.48)
      for(let j=0;j<27;j++){
        const q=j*57.13,l=(sin(p*1.37+q)+1)*.5,b=x+((.5+sin(q)*.45)*w),a=y+.96*h*(.5+.48*cos(j*83))
        line(b-l*11,a,b+l*11,a,'#ffffff8a',.8+l)
      }
    }
    if (i === 0) {
      const dt=round(8*t)-4,h=-3*dt,y=260-h*15,at=u=>668+u*42,band=dt<0?G:dt?B:W
      clip(7,6,439,508,28)
      rect(0,0,450,520,fade(0,0,0,511,'#94e1f7','#024a87'));photo('math-dive',-51,0,512,520)
      rect(7,3,200,520,fade(7,0,172,0,'#0126549f','#06396900'))
      for(let j=-12;j<=12;j++){
        const z=260-j*15,big=!(j%3)
        line(big?75:84,z,95,z,big?K:'#d2f4ffaa',big?2:1.5)
        if(big)text(sign(j),62,z,K,19,j===h?700:520,'right')
      }
      text('米',53,37,K,17);line(98,260,446,260,'#ffffffe5',2,true)
      if(part>=2&&dt){const g=520-y;line(99,g,415,g,'#b0f4ffbb',1.5,[3,6]);dot(405,g,7,'#acebff93',K)}
      if(part>0&&dt)for(let j=0;j<abs(dt);j++){
        const d=dt>0?1:-1,v=260+45*j*d
        arrow(405,v+d*4,405,v+d*39,'#ffe394',3,10)
      }
      if(h)line(95,y,402,y,'#ffffffc6',1.55,[4,6])
      pin(96,y,dt?orange:B,true)
      for(let j=0;j<11;j++){
        const k=(p*22+j*47)%123,a=367-8*sin(k*.066+j)+k*.05,b=y-k+1,r=1.6+j%4*.82
        dot(a,b,r,'#d3f9ff42','#d3fcffbc',.99);dot(a-r*.35,b-r*.35,r*.24,K)
      }
      specimen('diver',246,y,258,1,false);c.restore()
      if(cover)return true
      const title=dt<0?`${-dt} 秒前`:dt?`${dt} 秒后`:'现在'
      text(`相对高度   /   ${title}`,668,58,M,21)
      text(`${sign(h)} m`,668,133,band,64,650)
      text(`(−3)  ×  ${wrap(dt)}  =  ${n(h)}`,668,212,W,33,570)
      line(507,259,831,259,'#d5e4f0',1.4)
      const goal=[0,2,-2,-4][part]
      text(['此刻的高度记为零','每一秒下降 3 米','倒放时逐秒撤销下降','倒回四秒，沿刻度向上'][part],668,305,ink,21,540)
      if(dt)arrow(at(0),353,at(dt),353,band,3,12)
      line(at(-4),393,at(4),393,'#a5bfd0',2)
      for(let j=-4;j<=4;j++){
        const x=at(j);dot(x,393,3.4,j===dt?B:'#8facbf');if(j===goal)dot(x,393,14,null,'#8fc0ff',2)
        text(n(j),x,428,j===dt?band:M,19,j===dt?680:490)
      }
      pin(at(dt),393,band,true);text('相对时间（秒）',668,482,M,19)
      return `${title} · 相对高度 ${sign(h)} m`
    }
    if (i === 1) {
      // Orthographic projection of six rigid faces sharing five hinges. Sort in camera
      // depth, then paint each enamel panel in its own local frame, including the lid.
      const a=PI*t/2,u=cos(a),v=sin(a),yaw=-.04-.49*t,pitch=1.4-.82*t
      const A=[-.5,-.5,0],R=[.5,-.5,0],S=[.5,.5,0],L=[-.5,.5,0],Q=[.5+u,-.5,v],H=[.5+u,.5,v],end=.5+u+cos(2*a),high=v+sin(2*a)
      const project=([x,y,z])=>[x*cos(yaw)-y*sin(yaw),(x*sin(yaw)+y*cos(yaw))*sin(pitch)-z*cos(pitch),(x*sin(yaw)+y*cos(yaw))*cos(pitch)+z*sin(pitch)]
      const net=[[A,R,S,L],[[-.5-u,-.5,v],A,L,[-.5-u,.5,v]],[R,Q,H,S],[[-.5,-.5-u,v],[.5,-.5-u,v],R,A],[L,S,[.5,.5+u,v],[-.5,.5+u,v]],[Q,[end,-.5,high],[end,.5,high],H]]
      const faces=net.map((face,id)=>{const pts=face.map(project);return {id,pts,z:pts.reduce((z,a)=>z+a[2],0)/4}}).sort((a,b)=>a.z-b.z)
      const vertices=faces.flatMap(e=>e.pts),bounds=[0,1].map(j=>{const d=vertices.map(v=>v[j]);return [min(...d),max(...d)]})
      const scale=min((cover?770:535)/(bounds[0][1]-bounds[0][0]),(cover?460:390)/(bounds[1][1]-bounds[1][0]),cover?286:207)
      const center=cover?450:314,at=([x,y])=>[center+(x-(bounds[0][0]+bounds[0][1])/2)*scale,(cover?260:219)+(y-(bounds[1][0]+bounds[1][1])/2)*scale]
      const tags=['星星','太阳','云','雨滴','雪花','月亮']
      function emblem(id,r){
        if(id===0)path(series(10,j=>{const a=j*PI/5-PI/2;return [cos(a)*r*(j%2?.47:1),sin(a)*r*(j%2?.47:1)]}),K,1,K)
        if(id===1){dot(0,0,.5*r,K);for(let j=0;j<12;j++){c.rotate(PI/6);line(.71*r,0,r,0,K,.12*r)}}
        if(id===2){dot(-.43*r,.04*r,.42*r,K);dot(.05*r,-.24*r,.56*r,K);dot(.58*r,.07*r,.38*r,K);rect(-.46*r,0,1.07*r,.45*r,K,null,0)}
        if(id===3){c.beginPath();c.moveTo(0,-r);c.bezierCurveTo(.08*r,-.77*r,.68*r,-.17*r,.68*r,.2*r);c.arc(0,.2*r,.68*r,0,PI);c.bezierCurveTo(-.68*r,-.17*r,-.08*r,-.77*r,0,-r);shape(K)}
        if(id===4)for(let j=0;j<6;j++){c.rotate(PI/3);line(0,0,r,0,K,.13*r);path([[.77*r,-.29*r],[.5*r,0],[.77*r,.29*r]],K,.12*r)}
        if(id===5){c.beginPath();c.arc(0,0,.99*r,-.98,1.87,true);c.bezierCurveTo(-.26*r,.37*r,-.48*r,-.3*r,.54*r,-.82*r);shape(K);dot(.59*r,.05*r,.135*r,K);dot(.29*r,.34*r,.066*r,K)}
      }
      for(const {pts} of faces){const underside=pts.map(at).map(([x,y])=>[x+5,y+8]);path(underside,'#2765a20e',11,'#1639581a')}
      for(const {id,pts} of faces){
        const corners=pts.map(at),[[x,y],[X,Y],,[r,s]]=corners,det=(X-x)*(s-y)-(Y-y)*(r-x)
        path(corners,'#96abc6',4.5,'#eff8ff');if(abs(det)<12)continue
        c.save();c.transform((X-x)/128,(Y-y)/128,(r-x)/128,(s-y)/128,x,y)
        const bg=colors[id]
        rect(0,0,128,128,fade(9,6,120,128,['#438de9','#ffb841','#45d2ba','#ad9efc','#ff9c9e','#717fd5'][id],bg,['#113974','#bd511a','#056471','#563ca7','#a83d6e','#28386d'][id]),'#f2f7ff',5,1.7)
        rect(5,5,118,118,null,'#ffffff93',4,1);line(9,8,119,8,'#ffffff84',1)
        c.translate(64,64);if(det<0)c.scale(-1,1)
        for(let j=0;j<32;j++)dot(47*cos(j*TAU/32),47*sin(j*TAU/32),j%8===0?2.4:j%2?1:1.3,j%8?'#ebfcff94':'#fff6d6')
        emblem(id,31);c.restore()
      }
      const hinges=part===1?[[A,L],[R,S]]:part===2?[[Q,H]]:[]
      if(t<.79||part===2)for(const edge of hinges)path(edge.map(project).map(at),'#ffdb77',3.7,null,[6,5])
      if(cover)return true
      const pairs=[[0,5],[1,2],[3,4]],x=739
      text(['四壁围住星面','寻找相对的面','月亮转过两次','三组相对面'][part],x,59,W,23,610)
      for(const [j,[m,k]]of pairs.entries()){
        c.save();c.globalAlpha=part===3||part===0||part===1&&j===1||part===2&&j===0?1:.49
        const y=134+j*71
        for(const [v,X]of [[m,x-79],[k,x+79]]){
          c.save();c.translate(X,y);dot(0,0,21,colors[v]);emblem(v,12);c.restore()
          text(tags[v],X,y+33,colors[v],16,590)
        }
        text(part===0?'？':'↔',x,y,part===0?M:W,27);c.restore()
      }
      text(`侧壁 ${n(90*t,1)}°`,x,359,B,23,600);text(`顶盖 ${n(180*t,1)}°`,x,397,M,20)
      line(210,471,700,471,'#d6e3f5',5);line(210,471,210+t*490,471,B,5);pin(210+t*490,471,B,true)
      text('平铺',147,471,M,20);text('合拢',767,471,M,20)
      return `侧壁折起 ${n(t*90,1)}° · ${t>.999?'立方体闭合':'顶盖已转过 '+n(t*180,1)+'°'}`
    }
    if (i === 2) {
      const x=round(t*80)/10,px=170+62*x,y=266,A=[170,80],B0=[666,204],Q=[170,452],U=[px,y],opt=[542,y],ap=hypot(x,3),pb=hypot(8-x,1),length=ap+pb,extra=length-sqrt(80)
      clip(8,5,884,510,24);lagoon(6,265,888,255)
      if(!photo('math-bank',0,0,900,520))rect(0,0,900,y,'#e4f1d6',null,0)
      rect(0,0,900,520,'#ffffff2b');c.restore()
      line(12,y,888,y,ink,2.7)
      if(part===3){
        path([Q,[170,y],opt],null,0,'#005bec29');path([B0,[666,y],opt],null,0,'#08957332')
        for(const [X,d]of [[170,1],[666,-1]])path([[X+13*d,y],[X+13*d,y+13*d],[X,y+13*d]],ink,1.8)
        sizeLine(170,355,542,355,B);sizeLine(542,355,666,355,G)
        inset('6 km',357,355,B,18);inset('2 km',604,355,G,18)
      }
      line(170,80,170,part>0?452:y,ink,1.9,true);line(666,204,666,y,ink,1.9,true)
      if(part>=1){
        path([Q,U],K,6.5);path([Q,U],orange,4,null,true)
        inset('3 km',117,365,ink,18);specimen('cabin',105,452,94,.58,false);pin(...Q,B);inset('A′',207,466,ink,20)
      }
      if(part>=2){path([Q,B0],K,5.8);path([Q,B0],B,3,null,[10,6]);pin(...opt,B)}
      for(let j=0;j<9;j++){
        const u=170+j*62;line(u,y,u,y+10,ink,1.6);inset(j,u,297,j===6&&part>=2?B:ink,17,'#ffffffdf',6)
      }
      text('km',715,298,ink,18,600)
      inset('3 km',119,175,W,18);inset('1 km',725,232,W,18)
      specimen('cabin',99,78,113);specimen('tower',713,151,49)
      path([A,U,B0],K,8);path([A,U,B0],orange,4.4);pin(...A,B);pin(...B0,B);pin(...U,Y,true)
      inset('A',193,53,ink,19);inset('B',642,175,ink,19)
      if(cover)return true
      inset(`P   ${n(x)} km`,376,444,Y,22)
      rect(346,22,281,97,'#ffffffed',null,17);text('沿岸取样总路程',486,48,M,17,560);text(`${length.toFixed(3)} km`,486,88,B,32,650)
      const bottom=part===0?`PB  ${Number.isInteger(pb)?'=':'≈'}  ${n(pb,3)} km`:part===1?'P 到两处始终等距':x===6?'取样路线达到最短':`绕行多约 ${n(extra*1000,1)} 米`
      const label=part===0?`AP  ${Number.isInteger(ap)?'=':'≈'}  ${n(ap,3)} km`:part===1?`AP = A′P ${Number.isInteger(ap)?'=':'≈'} ${n(ap,3)} km`:part===2?'最短路程  √80 km':'最优位置比  6 ∶ 2'
      rect(538,386,326,105,'#ffffffef',null,17);text(label,701,416,W,20,560);text(bottom,701,459,x===6||part===1?G:Y,22,620)
      return `样点 ${n(x)} km · 路程约 ${length.toFixed(3)} km${x===6?'，达到最短':''}`
    }
    if (i === 3) {
      const a=round(t*4)+2,b=4,u=27,L=269,T=302,A=[L,T],U=[L+a*u,T],V=[L,T-b*u],s=a*a+b*b
      const corner=[L+b*u,T-u*(a+b)],E=[L+(a+b)*u,T-u*a],X=L+(a+b)*u/2,Z=T-(a+b)*u/2
      const gold=fade(L,corner[1],E[0],T,'#ffd661','#ffb222','#e9890f')
      function block(points,col,edge,dy=5){
        path(points.map(([x,y])=>[x+2,y+dy+4]),'#24477018',6,'#24477018')
        path(points.map(([x,y])=>[x,y+dy]),edge,1.6,edge)
        path(points,edge,1.5,col);path(points.map(([x,y])=>[x+.5,y-.8]),'#ffffffbb',1.1)
      }
      function grid(x,y,m,col,key){
        rect(x+1,y+6,u*m,u*m,col,null,4)
        for(let j=0;j<m;j++)for(let k=0;k<m;k++)tile(key,x+k*u,y+j*u,u,u,col)
        inset(m*m,x+u*m/2,y+u*m/2,col,22)
      }
      if(cover){c.save();c.translate(450,260);c.scale(1.06,1.06);c.translate(-325,-255)}
      grid(L,T,a,B,'blue');grid(L-4*u,T-4*u,4,G,'green')
      block([U,E,corner,V],gold,'#ca710c');block([A,V,U],fade(L,T-4*u,L+a*u,T,'#eaf9ff','#bcd9fc'),'#35628f',3)
      path([[L,T-15],[L+15,T-15],[L+15,T]],W,2);pin(...U,B,true)
      if(part>0){
        const d=hypot(a,b);c.save();c.translate(...U);c.rotate(atan2(-b,-a));c.beginPath();c.rect(0,0,d*u,d*u);c.clip()
        for(let k=1;k<d;k++){line(k*u,0,k*u,d*u,'#fff9de99',1.15);line(0,u*k,d*u,u*k,'#fff9de99',1.15)}c.restore()
      }
      inset(part===0?'?':part===2?'c²':s,X,Z,'#974700',28)
      sizeLine(135,T-b*u,135,T,G);inset('4',135,T-2*u,G,21)
      sizeLine(L,T+a*u+23,U[0],T+a*u+23,B);inset(a,(L+U[0])/2,T+a*u+23,B,21)
      if(cover){c.restore();return true}
      if(part<2){
        const mid=706
        text(part===0?'两块方砖有多少格？':'面积如何随边长变化？',mid,81,W,23,610)
        for(const [j,k,col]of [[0,a,B],[1,4,G]]){
          const y=155+j*65;text(`${k}²`,562,y,col,25,600);rect(596,y-10,185,20,'#ebf1f7',null,6);rect(596,y-10,185*k*k/36,20,col,null,6);text(k*k,820,y,col,24,640)
        }
        line(552,272,857,272,'#c9dbea',1.5)
        text(`${a}² + 4² = ${s}`,mid,335,W,35,620)
        if(part===0)text('斜边上能铺满吗？',mid,409,Y,22)
        else{text(`c² = ${s}`,mid,405,Y,34,640);text(a===6?'换一种边长再试':'这个例子也满足猜想',mid,466,M,19)}
      }else{
        const x=566,y=90,w=266,d=w/(a+b),cuts=[[x+d*a,y],[x+w,y+d*a],[x+d*b,y+w],[x,y+d*b]],corners=[[x,y],[x+w,y],[x+w,y+w],[x,y+w]]
        const tri=fade(x,y,x+w,y+w,'#accfff','#65a9f8','#4183dd')
        rect(x-7,y-7,w+14,w+18,'#dce6ee',null,11);rect(x-4,y-4,w+8,w+8,K,'#93b1c6',7,1.6)
        for(let j=0;j<4;j++){
          const pts=[cuts[j],corners[(j+1)%4],cuts[(j+1)%4]]
          block(pts,tri,'#3973b3',2)
          const g=pts.reduce(([x,y],[u,v])=>[x+u/3,y+v/3],[0,0]);text(part===2?['①','②','③','④'][j]:a*2,...g,'#072e69',21,600)
        }
        block(cuts,fade(x,y,x+w,y+w,'#ffde73','#ffb31b','#f0930b'),'#ce7705',2)
        for(const [j,[X,Y0]]of cuts.entries()){
          const corner=k=>{const [m,n]=cuts[(j+4+k)%4],f=12/hypot(m-X,n-Y0);return [(m-X)*f,(n-Y0)*f]}
          const [q,r]=corner(-1),[h,v]=corner(1);path([[X+q,Y0+r],[X+q+h,Y0+r+v],[X+h,Y0+v]],'#8e4a0c',1.7)
        }
        sizeLine(x,56,x+a*d,56,B);sizeLine(x+a*d,56,x+w,56,G)
        inset(`a = ${a}`,x+a*d/2,56,B,19);inset('b = 4',x+w-b*d/2,56,G,19)
        text(part===2?'c²':`c² = ${s}`,x+w/2,y+w/2,'#713000',part===2?37:26,650)
        text(part===2?'四条斜边围成正方形':`${a+b}² − 4 × ${2*a} = ${s}`,699,417,W,25,570)
        text(part===2?`外框边长  ${a} + 4 = ${a+b}`:'c² = a² + b²',699,466,B,part===2?22:30,620)
      }
      return `直角边 ${a} 和 4 · 斜边长${Number.isInteger(sqrt(s))?'为':'约'} ${n(sqrt(s))} 格`
    }
    if (i === 4) {
      const x=round(t*80)/10,X=v=>100+v*59,Z=v=>441-v*23,a=x+4,b=2*x,dx=abs(a-b),m=741
      const split=X(4),h=Z(8),hot=part>=2
      if(part===3){
        path([[X(0),Z(4)],[split,h],[X(0),Z(0)]],null,0,'#ff9e2226')
        path([[split,h],[X(8),Z(16)],[X(8),Z(12)]],null,0,'#086de425')
      }
      for(let j=0;j<=8;j++){line(X(j),Z(0),X(j),Z(16),j?'#dce6ef':M,j?1.15:1.8);text(j,X(j),470,M,19)}
      for(let j=0;j<=16;j+=2){line(X(0),Z(j),X(8),Z(j),j?'#dce6ef':M,j?1.15:1.8);text(j,74,Z(j),M,19)}
      text('费用 / 元',109,33,W,18);text('km',611,469,M,18)
      if(part===1)for(const [f,col]of [[v=>v+4,B],[v=>2*v,Y]]){
        const j=x>=4?1:6;path([[X(j),Z(f(j))],[X(j+1),Z(f(j))],[X(j+1),Z(f(j+1))]],col,2,col+'23')
        text(`+${f(1)-f(0)}`,X(j+1)+22,Z(f(j))-(f(1)-f(0))*10,col,18,620)
      }
      if(hot){line(split,h,split,441,G,2,true);line(100,h,split,h,G,2,true);inset('(4, 8)',split,215,G,19)}
      for(const [col,start,end] of [[B,4,12],['#eb770c',0,16]]){
        line(X(0),Z(start),X(8),Z(end),K,7);line(X(0),Z(start),X(8),Z(end),col,4);if(!part)pin(100,Z(start),col)
      }
      if(hot)pin(split,h,G)
      line(X(x),62,X(x),441,ink,1.8,[4,6]);pin(X(x),441,ink,true)
      if(x===4)pin(split,h,G,true)
      else{pin(X(x),Z(a),B);pin(X(x),Z(b),orange)}
      if(part!==0&&abs(x-4)>=1.5)sizeLine(X(x)+(x>4?-16:16),Z(a),X(x)+(x>4?-16:16),Z(b),G)
      specimen('bike',m,117,253)
      if(cover)return true
      text(`${n(x)} km`,m,239,W,32,650)
      for(const [k,y,col,j]of [[a,301,B,'甲'],[b,353,Y,'乙']]){
        dot(639,y,6.5,col);text(j,663,y,col,22,570);text(n(k)+' 元',839,y,col,24,630,'right')
      }
      line(626,389,853,389,'#cfdeef',1.4)
      text(!dx?'两车同价':`${x<4?'乙':'甲'}省 ${n(dx)} 元`,m,435,G,27,640)
      text(['开锁费相差 4 元','每千米相差 1 元','两条线交于 4 km','费用低的线在下方'][part],m,483,M,18)
      return `骑 ${n(x)} km · ${x===4?'两车同价':(x<4?'乙':'甲')+'车便宜 '+n(dx)+' 元'}`
    }
    if (i === 5) {
      const a=PI/2*t,L=135,R=583,h=243,w=56,depth=3*w,s=cos(a),v=sin(a),dx=99*s,dy=depth*v+74*s
      const A=[L,h+depth],H=[R,h],Z=[R+dx,h-dy],J=[L+dx,h-dy],U=[L,h],V=[R,h+depth],C=[(L+R)/2,h]
      const paper=(pts,g,edge)=>{
        path(pts.map(([x,y])=>[x+1,y+6]),edge,2,edge);path(pts,edge,1.8,g);path(pts,K,1)
        const [[x,y],[X,Y],,[xx,yy]]=pts
        for(let j=1;j<8;j++)line(x+(X-x)*j/8,y,xx+(X-x)*j/8,yy,'#ffffff82',1.2)
        for(const z of [1/3,2/3])line(x+(xx-x)*z,y+(yy-y)*z,X+(xx-x)*z,Y+(yy-y)*z,'#ffffff82',1.2)
      }
      if(t<.99){
        const Q=[R+dx,h+depth-74*s],K0=[R+dx,h-74*s]
        path([H,K0,Q,V],null,0,fade(R,h,R+105,h+depth,'#8cabc5c4','#dceaf566'))
        path([H,K0,Q,V],'#7190ac',1.9,null,true);line(...K0,...Z,'#7594b0',1.6,[4,6]);glow(R-138,423,342,27,'#2142743b')
      }
      paper([U,H,Z,J],fade(L,h-dy,R,h,'#95eedb','#34b79d','#0b8679'),'#056660')
      paper([U,H,V,A],fade(L,h,R,h+depth,'#9bdaff','#4a9deb','#1863bb'),'#135499')
      path([U,H],ink,2.6,null,true)
      sizeLine(L,444,R,444);inset('8',C[0],444,B,20)
      const mark=([x,y],[X,Y],d,color)=>{
        const q=atan2(Y-y,X-x),p=sin(q)*d,b=-cos(q)*d;sizeLine(x+p,y+b,X+p,Y+b,color);inset('3',(x+X)/2+p,(y+Y)/2+b,color,19)
      }
      mark(A,U,32,B);mark(U,J,32,G)
      if(part===2&&t>.98){sizeLine(L-76,h-depth,L-76,h+depth,P);inset('6',L-76,h,P,21)}
      path([A,C,Z],'#5e3d0c66',12);path([A,C,Z],'#a85700',8);path([A,C,Z],'#ffbf33',5.6);path([A,C,Z],'#fff1a4',1.9)
      for(const [pt,k] of [[A,'A'],[Z,'B']]){pin(...pt,Y);text(k,pt[0]+(pt===A?-21:21),pt[1]+(pt===A?18:-18),W,20,660)}
      pin(...C,Y,true)
      if(part>0){inset('5',L+116,h+86,Y,21);inset('5',(C[0]+Z[0])/2,h-dy/2,Y,21)}
      if(part===3){inset('4',L+112,h,ink,19);inset('4',R-112,h,ink,19)}
      if(cover)return true
      const x=775
      text(['限定路径','折痕两侧','展开成长方形','折痕中点'][part],x,170,W,22,600)
      text(['正面 ＋ 顶面','5 ＋ 5','8 × 6','8 ÷ 2'][part],x,222,part?B:G,part?31:21,620)
      line(683,263,863,263,'#c8dbea',1.3)
      text(part===3?'距左端':'金线总长',x,303,M,20);text(part===3?'4':'10',x,360,Y,45,660)
      line(225,490,674,490,'#d8e4f1',5);line(225,490,225+449*t,490,B,5);pin(225+449*t,490,B,true)
      text('合拢',165,490,M,19);text('展平',734,490,M,19)
      return `顶面展开 ${n(90*t,1)}° · 两段金线各长 5，合起来仍为 10`
    }
    if (i === 6) {
      const C=[353,258],r=194,deg=round(t*360),f=(q,d=r)=>[353+cos(q*D)*d,258-sin(q*D)*d],A=f(30),Z=f(150),U=f(deg),at=deg===30||deg===150,short=deg>30&&deg<150,angle=short?120:60
      clip(9,7,606,506,27);lagoon(9,7,606,506);photo('math-bay',0,0,900,520)
      dot(...C,r,'#ffffff2c','#ffffffcc',6);dot(...C,r,null,'#205d98',1.7)
      for(let j=0;j<72;j++)line(...f(j*5,r+4),...f(j*5,r+(j%6?9:15)),j%6?'#1b799bb3':ink,j%6?1.15:2)
      if(!at&&part>0){
        const a=short?150:30,b=short?390:150
        path([A,C,Z],K,4.3);path([A,C,Z],B,2.2,null,true)
        path([C,...series(91,j=>f(a+(b-a)*j/90,38))],B,1.9,'#086dfe30')
        graph(f0=>f(f0),a,b,'#ffffffcd',10);graph(f0=>f(f0),a,b,B,6.5);pin(...C,B)
      }
      const dir=([x,y])=>atan2(y-U[1],x-U[0]),distance=([x,y])=>hypot(x-U[0],y-U[1]),dist=min(distance(A),distance(Z))
      if(!at){
        const alpha=dir(A),beta=dir(Z),turn=atan2(sin(beta-alpha),cos(beta-alpha)),radius=min(48,dist*.64)
        path([A,U,Z],K,6.9);path([A,U,Z],'#e4750a',3.8)
        path([U,...series(44,j=>[U[0]+radius*cos(alpha+turn*j/43),U[1]+radius*sin(alpha+turn*j/43)])],Y,1.8,'#ffb52a90')
      }else path([A,Z],Y,3.2,null,true)
      specimen('tower',A[0]+27,A[1]-47,55);specimen('tower',Z[0]-27,Z[1]-47,55);pin(...A,B);pin(...Z,B)
      if(!at){
        const offset=dist>=75?0:(short?1:-1)*(deg<90?1:-1)*(75-dist)*.26
        const [x,y]=f(deg+offset,r+32);line(x,y,...U,'#88511e',1.55,[3,5]);specimen('boat',x,y,70)
      }
      pin(...U,Y,true);c.restore()
      if(cover)return true
      const m=760
      text(at?'船与灯塔重合':short?'船在短弧上':'船在长弧上',m,49,M,20)
      text(at?'无定义':angle+'°',m,121,Y,at?44:60,650)
      if(!at){
        const alpha=angle*D/2,x=m,y=263,r=74
        path([[x,y],...series(43,j=>[x+sin(alpha*(j/21-1))*r,y-cos(alpha*(j/21-1))*r])],Y,2,'#ffe7ac')
        for(const d of [-1,1])line(x,y,x+sin(alpha*d)*98,y-cos(alpha*d)*98,Y,3)
        pin(x,y,Y)
      }else specimen('tower',m,224,67)
      line(656,314,862,314,'#cfdfeb',1.55)
      text(at?'一条视线长度为零':part===0?'船位的圆心角':`所对${short?'长':'短'}弧`,m,360,W,21,590)
      text(at?'无法确定方向':part===0?`${deg}°`:`${2*angle}° ÷ 2 = ${angle}°`,m,411,B,at?21:25,610)
      text(at?'继续沿圆周移动':part===0?'由正右方逆时针计量':'选择不含小船的弧',m,474,M,18)
      return at?'船与灯塔重合，视角无定义':`船在${short?'短':'长'}弧上 · 两座灯塔的视角 ${angle}°`
    }
    if (i === 7) {
      const h=round(60*t)/10-3,X=u=>450+u*64,Z=u=>398-u*64,fn=(u,m=h)=>[X(m+u),Z(4-u*u)],a=X(h-2),b=X(h+2),cx=X(h)
      clip(7,6,886,509,27);rect(6,6,890,478,fade(0,32,0,390,'#daf2fc',K),null,0)
      photo('math-court',0,0,900,520,.8)
      rect(0,0,900,520,fade(0,10,0,477,'#ffffff3f','#ffffffb1','#ffffff81','#ffffff4c','#fffffffb'),null,0)
      for(let j=-5;j<=5;j++)line(X(j),Z(0),X(j),Z(5),j?'#36587743':'#1b4669aa',j?1:1.8)
      for(let j=0;j<=5;j++){line(X(-5),Z(j),X(5),Z(j),j?'#36587748':'#1a4567',j?1.1:2);text(j,94,Z(j),ink,19,580)}
      for(let j=-5;j<=5;j++){if(j===h-2||j===h+2)inset(n(j),X(j),428,G,20);else text(n(j),X(j),428,ink,19,540)}
      if(part&&h){
        graph(u=>fn(u,0),-2,2,K,6);graph(u=>fn(u,0),-2,2,'#567296cc',2.8,[6,5])
        if(abs(h)>.42)arrow(450,102,cx,102,B,2.9,11)
        pin(450,142,'#7a93a9')
      }
      line(cx,133,cx,Z(0),'#145d9cdb',1.8,true)
      // The centreline describes the exact parabola. Thin secondary jets and spray
      // have small, bounded perturbations that vanish at both landing points.
      const jet=series(117,j=>fn(-2+4*j/116))
      path(jet,null,0,fade(0,142,0,398,'#0098e955','#5fd5f408'))
      path(jet,'#e5fbfff3',20);path(jet,'#268cc1',15);path(jet,fade(0,142,0,398,'#84faff','#14beeb','#267ccc'),11)
      for(let j=0;j<10;j++){
        const f=j*.1-.45
        graph(u=>{const [x,y]=fn(u),q=(4-u*u)/4,w=sin(8*u+j*6.41-5*p)*1.26+f*13;return [x+q*w*2*u,y-q*w]},-2,2,j%2?'#e3ffffd6':'#116aad78',.88+j%3*.34,null,86)
      }
      for(let j=0;j<53;j++){
        const z=(p*.53+j*.1371)%1,u=4*z-2,[x,y]=fn(u),r=1.2+j%5*.41
        const delta=sin(j*1.713)*22*sin(PI*z),col=j%3?'#028fda99':K
        dot(x+u*delta*.57,y+delta,r,col)
      }
      path(jet,'#0566c4',2.7)
      for(const x of [a,b]){
        glow(x,398,54,16,'#048ad296')
        for(let j=0;j<4;j++){const d=(j*.25+p*.74)%1;ellipse(x,398,d*51+8,d*7+2,null,'#e5ffffd9',1.7)}
        for(let j=0;j<16;j++){
          const z=(p*.91+j*.104)%1,u=sin(j*252)*z*35;dot(x+u,397-100*z*(1-z)*(j%4+2)/5,2+j%3*.42,j%3?'#1bafe5':K)
        }
        pin(x,398,G)
      }
      pin(cx,142,B,true);c.restore()
      if(cover)return true
      inset(`(${n(h)}, 4)`,cx,43,B,23)
      if(part===3){sizeLine(a,474,b,474,G);inset('跨度 4',cx,474,G,21)}
      else if(!part)inset('顶点在对称轴上',450,478,ink,21)
      else inset(h?`每个点向${h<0?'左':'右'}平移 ${n(abs(h))} 个单位`:'和原图重合',450,478,ink,21)
      return `顶点 (${n(h)}, 4) · 落点 ${n(h-2)} 与 ${n(h+2)}`
    }
    if (i === 8) {
      const k=round(t*9),x=103,y=99,b=195,u=39,L=x+b,T=y+b,m=657
      rect(x-2,y+6,b+u*3+4,b+u*3+3,'#c0d0e1',null,9)
      rect(x-2,y-2,b+u*3+4,b+u*3+5,'#edf5ff',null,9)
      tile('blue',x,y,b,b,B);text('x²',x+b/2,y+b/2,K,46,620)
      for(let j=0;j<3;j++){
        tile('purple',L+j*u,y,u,b,P);tile('purple',x,T+j*u,b,u,P)
        text('x',L+u*(j+.5),y+b/2,K,22,570);text('x',x+b/2,T+u*(j+.5),K,22,570)
      }
      if(k<9)rect(L+2,T+2,3*u-4,3*u-4,'#e6eef6',null,3)
      for(let j=0;j<9;j++){
        const ix=j%3,iy=Math.floor(j/3),w=L+ix*u,h=T+iy*u
        if(j<k){tile('gold',w,h,u,u,orange);text(1,w+u/2,h+u/2,'#773400',20,600)}
        else{rect(w+1,h+1,u-2,u-2,j===k?'#fff3c4':'#f8fbff',j===k?'#df830c':'#cad9e8',6,1.5);if(j===k)text('+',w+u/2,h+u/2,Y,23)}
      }
      if(k===9)rect(x-3,y-3,8*u+6,8*u+6,null,G,8,2.1)
      if(part<2){
        for(const [u,v,title,col]of [[x,L,'x',B],[L,x+312,'3',P]]){
          sizeLine(u,y-27,v,y-27,col);inset(title,(u+v)/2,y-27,col,20)
          sizeLine(x-28,y+u-x,x-28,y+v-x,col);inset(title,x-28,y+(u+v)/2-x,col,20)
        }
      }else{
        sizeLine(x,67,x+312,67,G);inset('x + 3',x+156,67,G,21)
        sizeLine(x-36,y,x-36,y+312,G);inset('x + 3',x-36,y+156,G,19)
      }
      if(cover)return true
      text(['同减 4，保留含 x 的项','六条长方形，对半分','等号两边同步加 9','平方根有两个'][part],m,57,W,23,610)
      text(`x² + 6x${k?' + '+k:''} = ${n(k-4)}`,m,125,ink,32,610)
      if(part===3&&k===9){
        text('(x + 3)² = 5',m,189,G,30,600)
        for(const s of [-1,1]){
          const a=m+103*s;arrow(m+s*8,221,a,258,B,2.3,9)
          text('x + 3 = '+(s>0?'√5':'−√5'),a,293,B,21,590)
          text('−3 '+(s>0?'+':'−')+' √5',a,352,W,26,620)
        }
        text('两支都要保留',m,408,M,19)
      }else{
        const y=214
        for(let j=0;j<9;j++){
          const w=m+(j-4)*37
          if(j<k)tile('gold',w-17,y-17,34,34,orange)
          else rect(w-15,y-15,30,30,'#f3f7fd','#bacfe3',6)
        }
        text(`−4 + ${k} = ${n(k-4)}`,m,281,P,29,590)
        line(515,316,798,316,'#d2e0ec',1.7)
        text(k===9?'(x + 3)² = 5':`还差 ${9-k} 格`,m,372,k===9?G:Y,34,630)
        if(part===1)text('3 行 × 3 列',m,420,G,20)
      }
      text('图形解释配方恒等式，边长不代表方程的根。',450,484,M,19)
      return `两端各加 ${k} · 右边为 ${n(k-4)}${k===9?'，配方完成':''}`
    }
    if (i === 9) {
      const x=2+round(t*60)/10,y=12/x,X=u=>115+53*u,Z=u=>431-u*53,u=X(x),v=Z(y),m=732
      const initial=[2,2,3,2][part],x0=X(initial),y0=Z(12/initial)
      for(let j=0;j<=8;j++){
        line(X(j),Z(0),X(j),Z(7),j?'#dae7ef':M,j?1.2:1.8);text(j,X(j),458,M,20)
        if(j<=7){line(X(0),Z(j),X(8),Z(j),j?'#dae7ef':M,j?1.2:1.8);if(j)text(j,87,Z(j),M,20)}
      }
      text('长 / m',108,26,ink,19);text('宽 / m',532,493,ink,19)
      if(part&&x!==initial){
        rect(115,y0,x0-115,431-y0,'#2477ea10',null,0)
        path([[115,y0],[x0,y0],[x0,431]],'#6587ae',2.4,null,[6,5]);pin(x0,y0,ink)
      }
      rect(115,v,x*53,y*53,fade(116,v,u,431,'#00bba2aa','#8cd69e9d'),G,0,2.6)
      for(let j=1;j<x;j++)line(X(j),v,X(j),431,'#ffffffa3',1.4)
      for(let j=1;j<y;j++)line(115,Z(j),u,Z(j),'#ffffffa3',1.4)
      if(part>0){
        graph(z=>[X(z),Z(12/z)],12/7,8,B,3.9)
        if(abs(x-initial)>.35){
          const col=part===3?P:Y
          arrow(x0,y0,u,y0,col,2.4,10);arrow(u,y0,u,v,col,2.4,10)
        }
      }
      inset('12 m²',(u+115)/2,(v+431)/2,G,21);pin(u,v,Y,true)
      const name=`(${n(x)}, ${n(y)})`
      if(!cover)inset(name,min(523,u+47),v-34,B,19)
      specimen('greenhouse',m,133,258)
      if(cover)return true
      text(`宽 ${n(x)} m`,m,278,B,23,600);text(`长${abs(y-+y.toFixed(2))<1e-7?' ':'约 '}${n(y)} m`,m,323,G,23,600)
      line(623,366,840,366,'#d5e3ed',1.5)
      if(!part){text('宽 × 长',m,406,M,20);text('12 m²',m,458,G,36,640)}
      else if(part!==3){text(`和宽 ${initial} 米时比较`,m,405,M,19);text(x===initial?'长度相同':`长${x>initial?'减少':'增加'} ${n(abs(12/initial-y))} m`,m,455,Y,24,610)}
      else{text(`宽变为原来的 ${n(x/2)} 倍`,m,409,M,20);const k=round(x*10),gcd=(a,b)=>b?gcd(b,a%b):a,d=gcd(k,20);text(`长变为原来的 ${k===20?1:`${20/d}/${k/d}`} 倍`,m,458,P,21,600)}
      return `宽 ${n(x)} m · 长${abs(y-+y.toFixed(2))<1e-7?'':'约'} ${n(y)} m · 面积恒为 12 m²`
    }
    if (i === 10) {
      const alpha=90+round(180*t),a=alpha*D,ratio=alpha/360,r=8*ratio,h=sqrt(64-r*r),u=171,x=260,y=252
      const arc=(z,R=u)=>[x+R*sin(a*(z-.5)),y-R*cos(a*(z-.5))]
      const paper=[ [x,y],...series(129,j=>arc(j/128)) ]
      path(paper.map(([x,y])=>[x+2,y+6]),'#224e8c25',6,'#224e8c26')
      path(paper,P,2.4,fade(95,96,398,320,'#afa0fa','#7552d6','#472385'))
      for(let j=0;j<=24;j++){
        const k=j/24,edge=arc(k),center=arc(k,64)
        line(...center,...edge,'#ffffff57',j%3?.85:1.7)
        if(j<24&&j%2)path([[x,y],arc(k),arc(k+1/24)],null,0,'#ffffff0c')
      }
      for(const edge of [arc(0),arc(1)])line(x,y,...edge,'#7950c8',3)
      path([[x,y],...series(101,j=>arc(j/100,59))],K,2,'#f3f5ffdb')
      text(`${alpha}°`,x,y-33,P,22,640)
      const cx=663,base=342,R=25*r,H=25*h,sy=R*.26,ty=base-H
      glow(cx,base+sy*.86,R+54,25,'#2d4c854d')
      ellipse(cx,base,R,sy,'#d8eaff','#398ae0',2.9)
      const point=(z,rad=1)=>[cx+R*sin(z)*rad,ty+(H+sy*cos(z))*rad]
      const edge= Math.acos(-sy/H)
      path([[cx,ty],...series(92,j=>point(-edge+2*edge*j/91))],'#3870bf',1.6,fade(cx-R,base,cx+R,base,'#3152b3','#648af0','#bbd8ff','#729be9','#233f93'))
      for(let j=-6;j<=6;j++){
        const b=edge*j/6;line(cx,ty,...point(b),'#ffffff70',j?.9:1.8)
      }
      for(const z of [.14,.21,.86,.9])graph(b=>point(b,z),-edge,edge,'#ffffff94',1.9)
      graph(b=>arc(b),0,1,'#035fc7',8);graph(b=>point(b),-edge,edge,'#035fc7',7)
      for(let j=0;j<=24;j++){
        const z=j/24,v=(z-.5)*TAU
        dot(...arc(z),j%3?1.9:3.6,K);if(abs(v)<edge)dot(...point(v),j%3?1.9:3.6,K)
      }
      for(const edge of [arc(0),arc(1)])pin(...edge,B,true)
      if(part>0){line(cx,base,cx+R,base,'#ffe46a',6);dot(cx,base,5,Y,K);dot(cx+R,base,5,Y,K)}
      if(cover)return true
      const turn=(p*.35+.25)%1;dot(...arc(turn),6,orange,K);const dotAngle=TAU*(turn-.5);if(abs(dotAngle)<=edge)dot(...point(dotAngle),6,orange,K)
      const approx=abs(r-Number(n(r)))<.000001?'=':'≈'
      text(part===0?'扇形的蓝色弧':`母线长 8 cm`,x,40,W,22,590)
      text(['卷成圆锥的底边','底面周长 = 扇形弧长','底面变大，高度变小','底面半径随角度增大'][part],cx,40,ink,21,560)
      text(`弧长 ≈ ${n(8*a)} cm`,x,423,B,22,610)
      text(part>0?`r ${approx} ${n(r)} cm`:`周长 ≈ ${n(8*a)} cm`,cx,423,part?Y:B,24,630)
      line(96,482,424,482,'#dae5f5',5);line(96,482,96+328*t,482,B,5);pin(96+328*t,482,B,true)
      text('90°',49,482,M,18);text('270°',475,482,M,18)
      text(part===3?'r = 8 × α/360°':`高约 ${n(h)} cm`,cx,483,M,21)
      return `圆心角 ${alpha}° · 底面半径${approx==='≈'?'约':''} ${n(r)} cm，弧长与底面周长相等`
    }
    if (i === 11) {
      const k=round(40*t)/10-2,a=-2*k,b=3*k,X=u=>450+55*u,Z=159,T=369
      const axis=(y,m)=>{
        arrow(85,y,827,y,'#547189',2,12)
        for(let j=-6;j<=6;j++){
          const x=X(j),h=j===0?9:5
          line(x,y-h,x,y+h,j?M:W,j?1.5:2.4);text(n(j),x,y+29,m.includes(j)?W:M,19,m.includes(j)?680:480)
        }
      }
      text('−2   <   3',450,43,W,33,640)
      if(part===2||part===3){
        line(X(0),92,X(0),413,'#9cb4cb',1.65,true)
        for(const [v,col]of [[-2,B],[3,Y]])dot(X(-v),T,12,null,col+'88',1.7)
      }
      for(const [v,w,col,title]of [[-2,a,B,'甲'],[3,b,'#df730b','乙']]){
        const xx=X(v),end=X(w),p1=[xx,Z],p2=[end,T]
        path([[450,Z],p1,p2,[450,T]],null,0,fade(0,Z,0,T,col+'36',col+'0b',col+'30'))
        path([p1,p2],col,2.35,null,[6,6]);line(450,Z,xx,Z,col,5);line(450,T,end,T,col,5)
        inset(title,xx,112,col,21)
        if(abs(k)>.24)inset(title,end,324,col,20)
      }
      axis(Z,[-2,3]);axis(T,[a,b])
      pin(X(-2),Z,B);pin(X(3),Z,orange)
      if(k)pin(X(a),T,B);pin(X(b),T,k?Y:P,true)
      if(!k)inset('甲与乙重合',450,320,P,20)
      const m=694
      inset(`× ${wrap(k)}`,m,252,P,29)
      inset(!k?'到达原点':k>0?'次序相同':'次序反转',183,255,k<0?G:M,22)
      if(part===3&&k<0){
        for(const [u,col]of [[2,B],[-3,Y]])if(abs(1+k)>.26)arrow(X(u),349,X(-k*u),349,col,2.4,8)
      }
      text(`${n(a)}   ${a===b?'=':a>b?'>':'<'}   ${n(b)}`,450,470,k<0?G:P,36,650)
      return `共同倍率 ${n(k)} · ${k<0?'左右次序反转':!k?'两点重合':'左右次序不变'}`
    }
  }
  draw.assets=i=>pieces[i]||[]
  draw.cover=(c,i,t,p,art)=>{
    const frame=[[0,226,260,1],[1,450,260,1],[2,450,260,1],[3,450,260,1],[4,450,228,1],[5,400,261,1.10],[6,313,260,1.02],[7,450,247,1],[8,260,247,1.21],[9,444,260,1],[10,450,235,1.03],[11,450,260,1]][i]
    c.save();c.translate(450,260);c.scale(frame[3],frame[3]);c.translate(-frame[1],-frame[2]);draw(c,i,t,p,art,4,true);c.restore();return true
  }
  window.OrbitSubject('math',rows,draw)
})()
