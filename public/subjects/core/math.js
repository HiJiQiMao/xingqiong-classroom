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
  const TAU=2*Math.PI, {sin,cos,hypot,round}=Math, W='#132e51',B='#0964ed',G='#00826e',Y='#c35c05',P='#6445d8',M='#526c8a',K='#ffffff'
  function draw(c,i,t,p=0,art={},step=4){
    const n=x=>String(+x.toFixed(2)).replace('-','−')
    c.lineCap=c.lineJoin='round';c.textAlign='center';c.textBaseline='middle'
    function text(s,x,y,col=W,size=24,width=860){c.fillStyle=col;c.font=`560 ${size}px -apple-system,"PingFang SC",sans-serif`;c.fillText(String(s),x,y,width)}
    function path(list,color=W,w=3,fill=null,dashed=false){c.beginPath();list.forEach(([x,y],k)=>k?c.lineTo(x,y):c.moveTo(x,y));if(fill){c.closePath();c.fillStyle=fill;c.fill()}if(color){c.setLineDash(dashed?[9,9]:[]);c.lineWidth=w;c.strokeStyle=color;c.stroke();c.setLineDash([])}}
    function dot(x,y,r,col,edge){c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=col;c.fill();if(edge){c.strokeStyle=edge;c.lineWidth=2;c.stroke()}}
    function rect(x,y,w,h,col,edge,r=8){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill();if(edge){c.strokeStyle=edge;c.lineWidth=2;c.stroke()}}
    const line=(x,y,X,Y,col,w,dashed)=>path([[x,y],[X,Y]],col,w,null,dashed)
    function graph(fn,a,b,color,w=4){path(Array.from({length:161},(_,j)=>fn(a+(b-a)*j/160)),color,w)}
    function pin(x,y,col,active=false){dot(x,y,active?19:12,col+'21');dot(x,y,active?10:6.8,col,K);if(active)dot(x,y,3.8,K)}
    function lift(x,y,w,h){const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'#10376a4d');g.addColorStop(.48,'#2d619e1c');g.addColorStop(1,'#3684d000');c.save();c.translate(x,y);c.scale(w,h);dot(0,0,1,g);c.restore()}
    function miniature(name,x,y,w,shadow=true,alpha=1){const im=art[name];if(!im)return;const h=w*im.height/im.width;c.save();c.globalAlpha=alpha;if(shadow)lift(x,y+h*.45,w*.65,w*.128);c.drawImage(im,x-w/2,y-h/2,w,h);c.restore()}
    function tile(name,x,y,w,h,color){const im=art[name];c.save();c.shadowColor='#1b497522';c.shadowBlur=4;c.shadowOffsetY=2;if(im)c.drawImage(im,x+.6,y+.6,w-1.2,h-1.2);else rect(x+1,y+1,w-2,h-2,color+'65',color,3);c.restore()}
    function fade(x,y,X,Y,...cols){const gr=c.createLinearGradient(x,y,X,Y);cols.forEach((k,i)=>gr.addColorStop(i/(cols.length-1),k));return gr}
    function atSea(x,y,w,h){const ocean=fade(x,y,x+w*.3,y+h,'#aedffb','#d3f1ff','#ecfaff','#f6fcff');c.fillStyle=ocean;c.fillRect(x,y,w,h)
     for(let j=0;j<46;j++){const X=x+((j*269.3+p*8)%w),Y=y+(j*39.79)%h;line(X,Y,X+10+10*(1+sin(j*9)),Y,'#ffffffac',1.2+j%2)}
     for(let j=0;j<4;j++)graph(z=>[z,y+7+9*j+2*sin(z/36+p+j*.5)],x,x+w,'#ffffff72',1.7)
    }
    function axes(x,y,u,x0,x1,y0,y1,sx=1,sy=sx){for(let j=x0;j<=x1;j+=sx){line(x+u*j,y-y0*u,x+u*j,y-y1*u,!j?M:'#d8e5f2',!j?2:1);if(j)text(j,x+u*j,y+22,M,19)}for(let j=y0;j<=y1;j+=sy){line(x+x0*u,y-j*u,x+x1*u,y-j*u,!j?M:'#d8e5f2',!j?2:1);if(j)text(j,x-24,y-j*u,M,19)}}
    if(i===0){const dt=round(8*t)-4,h=-3*dt,y=260-h*15
      c.save();c.beginPath();c.roundRect(38,22,391,476,30);c.clip()
      const ocean=fade(125,12,277,507,'#d6f6ff','#87ddf5','#378ed2','#185597');rect(32,18,412,495,ocean)
      for(let j=0;j<9;j++){const x=40+j*51;path([[x,0],[x+11+j*3,0],[x-80,399],[x-172,399]],null,0,fade(0,2,0,389,'#ffffff47','#ffffff00'))}
      for(let j=0;j<125;j++)dot(45+(j*131.75%381),40+(j*313.71%453),.65+j%3*.47,'#ddfeff61')
      rect(51,41,86,438,'#ffffffd6',null,19)
      for(let j=-12;j<=12;j++){const a=260-j*15;line(110,a,j%3===0?133:122,a,j===0?B:M,1.5);if(j%3===0)text(n(j),82,a,W,18)}
      line(137,260,421,260,'#ffffffd6',2,true);line(391,260,391,y,K,4);pin(391,y,B,true)
      for(let k=0;k<8;k++)dot(351+sin(k*7+p)*13,y-3-((k*17+p*12)%81),2+k%3,'#efffff79','#ffffffbc')
      miniature('diver',252,y,211,false);c.restore()
      text('相对当前的高度',656,111,M,23);text(`${h>0?'+':''}${n(h)} m`,656,190,B,60);line(512,254,800,254,'#dae6f3',1.6)
      text(`(−3) × (${n(dt)})`,656,315,W,38);text(dt<0?'回到过去':dt?'向前播放':'当前时刻',656,394,G)
      return `${dt<0?-dt+' 秒前':dt?dt+' 秒后':'现在'} · 相对高度 ${n(h)} m`
    }
    if(i===1){
      const a=t*TAU/4,u=100,tr=([x,y,z])=>[427+u*(x*.91-y*.36),280+u*(x*.26+y*.57-z*.82)]
      const A=[-.5,-.5,0],C=[.5,-.5,0],D=[.5,.5,0],F=[-.5,.5,0],s=sin(a),q=cos(a)
      const face=(pts,col,tag)=>{const pp=pts.map(tr);path(pp,col,2,col+'c9');const [x,y]=[0,1].map(k=>pp.reduce((n0,p0)=>n0+p0[k]/4,0));text(tag,x,y,K,21)}
      const p1=[.5+q,-.5,s],p2=[.5+q,.5,s]
      face([A,C,[.5,-.5-q,s],[-.5,-.5-q,s]],'#6054ac','雨');face([A,C,D,F],'#2867bc','★');face([A,F,[-.5-q,.5,s],[-.5-q,-.5,s]],'#be7731','日');face([C,D,p2,p1],'#368f77','云');face([D,F,[-.5,.5+q,s],[.5,.5+q,s]],'#ba5477','雪');face([p1,p2,[p2[0]+cos(a*2),.5,s+sin(a*2)],[p1[0]+cos(a*2),-.5,s+sin(a*2)]],'#425cb4','月')
      text('折线两侧的面绕公共棱转动',450,53,M);text('日 ↔ 云      雨 ↔ 雪      ★ ↔ 月',450,457,B)
      return `侧面折起 ${round(90*t)}° · ${t>.99?'六面闭合':'观察相对面'}`
    }
    if(i===2){const x=round(t*80)/10,px=170+x*62,y=266,A=[170,80],B0=[666,204],P0=[px,y],Q=[170,452],len=hypot(x,3)+hypot(8-x,1),gap=len-Math.sqrt(80)
      c.save();c.beginPath();c.roundRect(12,5,876,510,28);c.clip();atSea(10,y,888,255);c.fillStyle=fade(0,64,0,266,'#ffffff','#f4fbff','#def4ee');c.fillRect(10,0,889,y);c.restore()
      line(12,y,888,y,'#349a9f',2.5);line(170,80,170,266,M,1.5,true);line(666,204,666,266,M,1.5,true)
      for(let j=0;j<9;j++){const xx=170+j*62;line(xx,y,xx,y+10,M,1.4)}text('km',711,295,M,17)
      text('3 km',120,173,M,18);text('1 km',718,236,M,18)
      if(step>=1){path([A,Q],B,1.7,null,true);path([P0,Q],Y,2.6,null,true);miniature('cabin',105,449,92,false,.55);pin(...Q,B);text('A′',205,458,B,23)}
      if(step>=2){path([Q,B0],B,2.4,null,true);pin(542,266,B)}
      for(let j=0;j<9;j++){const xx=170+j*62;rect(xx-10,y+18,20,22,'#e4f7ff',null,5);text(j,xx,y+29,M,17)}
      miniature('cabin',103,73,116);miniature('tower',701,154,52)
      path([A,P0,B0],'#ffffffde',8);path([A,P0,B0],'#f57d19',4.7);pin(...A,B);pin(...B0,B);text('A',197,58,W,23);text('B',643,177,W,23)
      pin(px,y,Y,true);text(`P  ·  ${n(x)} km`,707,396,Y,25)
      text('总路程',694,27,M,19);text(`${len.toFixed(3)} km`,694,72,B,37)
      if(step>=2)text(x===6?'路径已拉直，距离最短':`多走 ${Math.max(1,round(gap*1000))} 米`,707,449,x===6?G:M,21)
      return `样点 ${n(x)} km · 路程约 ${len.toFixed(3)} km${x===6?'，达到最短':''}`
    }
    if(i===3){const a=round(4*t)+2,b=4,u=27,L=269,T=302,A=[L,T],B0=[L+a*u,T],C=[L,T-b*u]
      function grid(x,y,n0,col,key){for(let j=0;j<n0;j++)for(let k=0;k<n0;k++)tile(key,x+k*u,y+j*u,u,u,col);const center=[x+n0*u/2,y+n0*u/2];dot(...center,22,'#ffffffef');text(n0*n0,...center,col,24)}
      grid(L,T,a,B,'blue');grid(L-b*u,T-b*u,b,G,'green');path([A,B0,C],W,2.6,'#ffffff');path([[L,T-15],[L+15,T-15],[L+15,T]],W,2)
      const corner=[C[0]+b*u,C[1]-a*u],E=[B0[0]+b*u,B0[1]-a*u],U=L+(a+b)*u/2,V=T-(a+b)*u/2
      path([B0,C,corner,E],Y,2.5,fade(L,T-b*u,L+u*(a+b),T,'#ffe1a4','#fff4d6'))
      if(step>=1){text(a*a+b*b,U,V,Y,33)}else text('?',U,V,Y,34)
      pin(...B0,B,true);text('4',128,T-2*u,G,22);text(a,L+a*u/2,T+a*u+26,B,22)
      if(step===2||step===3){const l=594,h=104,Q=232,d=Q/(a+b),corner=[[l,h],[l+Q,h],[l+Q,h+Q],[l,h+Q]],P1=[[l+a*d,h],[l+Q,h+a*d],[l+b*d,h+Q],[l,h+b*d]]
       rect(l,h,Q,Q,'#ffedc6',Y,1);for(let k=0;k<4;k++)path([P1[k],corner[(k+1)%4],P1[(k+1)%4]],B,2,'#dceeff');text('c²',l+Q/2,h+Q/2,Y,32);text('a',l+a*d/2,h-22,B,21);text('b',l+Q-b*d/2,h-22,B,21);text('(a + b)² − 4 × ab/2',710,391,W,25);text('= a² + b²',710,438,B,30)
      }else{text('两块方砖的总面积',701,132,M,22);text(`${a}² + 4²`,701,214,W,41);text(`= ${a*a+b*b}`,701,285,B,46);text('平方格',701,351,M,20)}
      return `直角边 ${a} 和 4  ·  斜边长约 ${n(hypot(a,b))}`
    }
    if(i===4){const x=round(80*t)/10,X=v=>100+v*59,Y0=v=>441-v*23
      for(let j=0;j<=8;j++){line(X(j),Y0(0),X(j),Y0(16),'#dce7f2',1);text(j,X(j),468,M,20)}
      for(let j=0;j<=16;j+=4){line(100,Y0(j),580,Y0(j),'#d8e4f0',1);text(j,75,Y0(j),M,20)}
      text('费用 / 元',123,37,M,20);text('km',620,468,M,20);line(100,Y0(4),572,Y0(12),B,4);line(100,Y0(0),572,Y0(16),Y,4);line(X(x),69,X(x),441,W,2,true);pin(X(x),Y0(4+x),B);pin(X(x),Y0(2*x),Y);miniature('bike',737,125,218);text(`甲  ${n(4+x)} 元`,731,269,B,28);text(`乙  ${n(2*x)} 元`,731,320,Y,28);text(x===4?'费用相同':x<4?'乙更省':'甲更省',731,404,G,26);return `骑 ${n(x)} km · 相差 ${n(Math.abs(4-x))} 元`
    }
    if(i===5){const a=(1-t)*TAU/4,L=202,R=634,mid=256,U=162*1,dx=95*sin(a),dy=U*cos(a)+73*sin(a)
      path([[L,mid],[R,mid],[R,mid+U],[L,mid+U]],B,3,B+'33');path([[L,mid],[R,mid],[R+dx,mid-dy],[L+dx,mid-dy]],G,3,G+'40');line(L,mid,R,mid,W,2,true);path([[L,mid+U],[(L+R)/2,mid],[R+dx,mid-dy]],Y,5);pin(L,mid+U,Y);pin(R+dx,mid-dy,Y);pin(418,mid,Y)
      text('4',312,mid-22,W);text('4',518,mid-22,W);text('3',165,mid+U/2,B);text('3',L+dx/2-38,mid-dy/2,G);text('8',418,458,B);text('金线总长 10',450,44,Y,26)
      return `展开 ${round(t*90)}° · 金线长度保持为 10`
    }
    if(i===6){const C=[353,258],r=194,angle=round(t*360),f=deg=>[C[0]+r*cos(deg*TAU/360),C[1]-r*sin(deg*TAU/360)],A=f(30),Z=f(150),P0=f(angle),at=angle===30||angle===150,value=angle>30&&angle<150?120:60
      c.save();c.beginPath();c.arc(...C,r,0,TAU);c.clip();atSea(151,58,401,407);c.restore();dot(...C,r,'#d9f3ff08','#71b4eb')
      for(let j=0;j<72;j++){const [x,y]=f(j*5),k=j%6===0?1.049:1.023;line(x,y,C[0]+(x-C[0])*k,C[1]+(y-C[1])*k,j%6?'#87b7da':M,j%6?1:2)}
      if(step>=1){graph(f,30,150,B,6);path([A,C,Z],B,2,null,true);pin(...C,B);text('O',353,285,B,20)}
      if(step>=2&&value===120&&!at)graph(f,150,390,'#e19726',4)
      if(!at){path([A,P0,Z],'#f17714',3.3);const dir=([x,y])=>Math.atan2(y-P0[1],x-P0[0]),alpha=dir(A),beta=dir(Z),turn=Math.atan2(sin(beta-alpha),cos(beta-alpha)),rr=Math.min(38,hypot(A[0]-P0[0],A[1]-P0[1])*.56,hypot(Z[0]-P0[0],Z[1]-P0[1])*.56);path([P0,...Array.from({length:61},(_,j)=>[P0[0]+rr*cos(alpha+turn*j/60),P0[1]+rr*sin(alpha+turn*j/60)])],Y,2,'#ffb62e63')}
      miniature('tower',A[0]+26,A[1]-41,47);miniature('tower',Z[0]-26,Z[1]-41,47);pin(...A,B);pin(...Z,B)
      const dx=cos(angle*TAU/360),dy=-sin(angle*TAU/360);if(!at)miniature('boat',P0[0]+47*dx,P0[1]+34*dy,64)
      pin(...P0,Y,true);text('船上的视角',719,141,M,22);text(at?'未定义':value+'°',719,215,Y,54);line(618,282,820,282,'#cdddee',1.5);text(at?'船与灯塔重合':value===60?'船在长弧上':'船在短弧上',719,335,W,22);if(step>=1)text('短弧圆心角 120°',719,379,B,20);return at?'船与灯塔重合，角无定义':`船在${value===60?'长':'短'}弧 · 圆周角 ${value}°`
    }
    if(i===7){const h=round(60*t)/10-3,X=x=>450+x*64,Y0=y=>398-64*y;axes(450,398,64,-5,5,0,5)
      const f=u=>[X(h+u),Y0(4-u*u)];line(X(h),140,X(h),396,'#70b7ff',2,true);graph(u=>[X(u),Y0(4-u*u)],-2,2,'#b7cae7',4)
      path([...Array.from({length:121},(_,j)=>f(-2+j/30)),f(2)],null,1,fade(0,142,0,398,'#43caff50','#b0e6ff06'));graph(f,-2,2,'#27b8f6',10);graph(f,-2,2,B,3.3)
      for(let k=0;k<16;k++){const [x,y]=f(-2+4*((p*.235+k/16)%1));dot(x,y,3.4,K);dot(x-8,y+9,2,'#53bfff')}
      pin(...f(0),B,true);text(`(${n(h)}, 4)`,X(h),46,W,23);pin(...f(-2),G);pin(...f(2),G)
      const x1=X(h-2),x2=X(h+2);line(x1,459,x2,459,G,2);for(const x of [x1,x2])line(x,451,x,467,G,2);text('落点相距 4 个单位',X(h),488,G,21);return `顶点 (${n(h)}, 4) · 落点 ${n(h-2)} 与 ${n(h+2)}`
    }
    if(i===8){const k=round(t*9),x=103,y=99,b=195,u=39;tile('blue',x,y,b,b,B);text('x²',x+b/2,y+b/2,K,40)
      for(const j of [0,1,2]){tile('purple',x+b+u*j,y,u,b,P);tile('purple',x,y+b+u*j,b,u,P);text('x',x+b+u*(j+.5),y+b/2,K,22);text('x',x+b/2,y+b+u*(j+.5),K,22)}
      for(let j=0;j<9;j++){let X=x+b+(j%3)*u,Y0=y+b+Math.floor(j/3)*u;if(j<k){tile('gold',X,Y0,u,u,Y);text('1',X+u/2,Y0+u/2,'#7e4100',20)}else{rect(X+2,Y0+2,u-4,u-4,'#f5f9ff','#ccddf0',7);if(j===k)text('+',X+u/2,Y0+u/2,B,24)}}
      text('x',200,69,W);text('3',357,69,P);text('3',71,352,P);text('x',71,197,W)
      text(`x² + 6x + ${k} = ${n(-4+k)}`,661,193,W,31);text(k===9?'(x + 3)² = 5':`还差 ${9-k} 格`,661,274,B,34);text(k===9&&step>=3?'x = −3 ± √5':'等式两边各加 '+k,661,345,G,22);text('拼图只用来说明配方恒等式',450,471,M,20);return `两边同加 ${k} · 右边为 ${n(k-4)}`
    }
    if(i===9){const x=round(t*60)/10+2,y=12/x;axes(115,431,53,0,8,0,7);rect(115,431-y*53,x*53,y*53,fade(115,155,251,441,'#9defd981','#5cd1bb25'),G,2)
      if(step>0)graph(a=>[115+a*53,431-636/a],12/7,8,B,4.2);pin(115+x*53,431-y*53,Y,true);miniature('greenhouse',714,143,215);text('宽  '+n(x)+' m',714,289,B,24);text('长  '+n(y)+' m',714,341,G,24);text('12 m²',714,419,W,43);return `宽 ${n(x)} m · 长约 ${n(y)} m · 面积不变`
    }
    if(i===10){const alpha=round(t*180)+90,k=alpha/360,rr=8*k,r=164,h=Math.sqrt(64-rr*rr),point=v=>[260+r*sin(v),258-r*cos(v)],arc=Array.from({length:101},(_,j)=>point((j/100-.5)*TAU*k));path([[260,258],...arc],P,3,P+'33');path(arc,B,7);text(`${alpha}°`,260,204,Y,24);text('母线 8 cm',260,452,M)
      const R=rr*24,y=360;path([[663-R,y],[663,y-h*24],[663+R,y]],P,3,P+'40');c.beginPath();c.ellipse(663,y,R,R*.29,0,0,TAU);c.strokeStyle=B;c.lineWidth=5;c.stroke();line(663,y,663+R,y,Y,4);text(`r = ${n(rr)} cm`,663,452,Y);text('同一条蓝色边',658,74,B,24)
      return `圆心角 ${alpha}° · 底面半径 ${n(rr)} cm`
    }
    const k=round(t*40)/10-2,a=-2*k,b=3*k,X=x=>450+x*55
    for(let y of [159,369]){line(93,y,808,y,M,2);for(let j=-6;j<=6;j++){line(X(j),y-6,X(j),y+6,W,2);text(n(j),X(j),y+29,M,20)}}
    for(const [v,w,col,tag] of [[-2,a,B,'甲'],[3,b,Y,'乙']]){line(X(v),166,X(w),362,col+'99',3,true);pin(X(v),159,col);pin(X(w),369,col,tag==='乙');text(tag,X(v),122,col)}
    text('−2 < 3',450,59,W,34);text(`× (${n(k)})`,730,254,P,34);text(`${n(a)} ${a===b?'=':a>b?'>':'<'} ${n(b)}`,450,466,G,32);return `共同倍率 ${n(k)} · ${k<0?'方向反转':k===0?'两点重合':'方向保持'}`
  }
  window.OrbitSubject('math',rows,draw)
})()
