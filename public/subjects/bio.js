// Five independently drawn, qualitative teaching models. Sizes and time are illustrative.
;(()=>{
const rows=[
['细胞壁里的一圈空隙','植物细胞失水时，外轮廓为何几乎不变？','让外界溶液逐渐变浓，比较细胞壁和细胞膜围成的区域。','假设外界溶质不易透过细胞膜。外液水势更低时，水净流出，原生质层逐渐与细胞壁分离。壁的形变小，液泡体积变化明显。','发生质壁分离时，先明显缩小的结构是哪个？','液泡','细胞壁','整块组织的外框','外液相对浓度','较稀','较浓'],
['穿过膜的两条路','同样顺着浓度差，为什么有的分子需要一扇门？','改变膜外相对浓度，观察两条路径的箭头何时反转。','示意两类不带电的粒子。脂溶性小分子可直接穿过脂双层，另一类借助特异性通道扩散。两者都能顺浓度梯度净移动，平衡时仍有双向运动。','通道开放，膜内外浓度相等时，哪种描述最准确？','双向运动，净通量为零','所有粒子都停止','必须消耗 ATP 才能扩散','膜外相对浓度','低于膜内','高于膜内'],
['沿轴突前进的电信号','一个电极记录到波峰时，另一个也处于波峰吗？','沿时间轴移动，追踪亮区经过 A、B 两个位置的顺序。','局部膜电位先去极化，随后复极化。相邻膜段依次产生动作电位，使兴奋沿轴突传导。这里画的是沿单一方向传播时两个位置的记录，曲线高度仅作示意。','相同形状的波峰先后到达 A 和 B，主要说明什么？','兴奋在传播','两点一直同步','整个轴突一直去极化','传播进程','靠近 A','越过 B'],
['一条赤道板，两组染色体','怎样从染色体的位置判断有丝分裂阶段？','拖动进程，先找排列最整齐的一帧，再看两组如何分开。','用两条已复制的染色体作例子。中期各染色体的着丝粒排在赤道板上，后期姐妹染色单体分离，分别成为两条染色体。植物细胞在末期形成细胞板。','着丝粒已分开，染色体正在向两极移动，处于哪一时期？','后期','中期','前期','分裂进程','前期','末期'],
['酶的曲线有个峰','温度越高，酶催化的反应一定越快吗？','移过曲线最高点，分别比较低温和高温两端。','这是某种假想酶在其他条件相同、相同观察时间下的相对速率曲线。低温使反应变慢，过高温度可使酶的空间结构改变，活性降低。不同酶的最适温度有差别。','为什么不能把图中的峰值温度套给所有酶？','不同酶的最适条件有差异','所有酶都在沸点最快','温度不影响酶促速率','模型温度','0 ℃','80 ℃']]
function draw(c,i,t,phase){
 const pi=Math.PI, A='#018676', B='#c3650d', F='#142f4c', V='#754dd7', K='#f6fbff', L='#126be7',p=phase
 c.lineCap='round';c.lineJoin='round';c.textAlign='center';c.textBaseline='middle'
 const path=(ps,color,w=2,fill=false)=>{c.beginPath();ps.forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y));if(fill){c.closePath();c.fillStyle=color;c.fill()}else{c.lineWidth=w;c.strokeStyle=color;c.stroke()}}
 const line=(x,y,X,Y,k,w)=>path([[x,y],[X,Y]],k,w)
 const text=(s,x,y,k=F,h=23)=>{c.font=`550 ${h}px -apple-system,"PingFang SC",sans-serif`;c.fillStyle=k;c.fillText(s,x,y)}
 const dot=(x,y,r,k)=>{let g=c.createRadialGradient(x-r*.3,y-r*.4,0,x,y,r);g.addColorStop(0,'#fff');g.addColorStop(.42,k);g.addColorStop(1,k+'66');c.beginPath();c.arc(x,y,r,0,pi*2);c.fillStyle=g;c.fill()}
 function box(x,y,w,h,r,bg,k,width=2){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=bg;c.fill();c.strokeStyle=k;c.lineWidth=width;c.stroke()}
 function arrow(x,y,X,Y,k){line(x,y,X,Y,k,4);const a=Math.atan2(Y-y,X-x);for(let j of [-1,1])line(X,Y,X-12*Math.cos(a+j*.56),Y-12*Math.sin(a+j*.56),k,4)}
 const samples=(fn)=>Array.from({length:241},(_,j)=>fn(j/240))
 if(i===0){const d=7+75*Math.max(0,(t-.5)/.5),R=80-d*.52
  box(168,65,564,383,73,'#e4f6f0','#5dba90',13);box(168,65,564,383,73,'#86e7c33b',A,3)
  box(168+d,65+d,564-d*2,383-d*2,R,'#28bfa94d',B,4);box(206+d,98+d,488-d*2,317-d*2,R*.72,'#53c9e251','#8adaff',3)
  for(let n=0;n<16;n++){const a=pi*n/8;dot(450+(264-d)*Math.sign(Math.cos(a))*Math.sqrt(Math.abs(Math.cos(a))),256+(174-d)*Math.sign(Math.sin(a))*Math.sqrt(Math.abs(Math.sin(a))),9,A)}
  text('液泡',450,258);text('细胞壁',92,108,A);line(137,108,174,108,A,2);text('细胞膜',803,352,B);line(758,352,725-d,339,B,2)
  for (let j=0;j<3;j++){const y=175+j*65, end=t>.5?830:652-d, start=t>.5?652-d:830;dot(start+(end-start)*((p*.56+j/3)%1),y,7,L);if(Math.abs(t-.5)>.02)arrow(start,y,end,y,L)}
  text('H₂O',809,135,L);text('外液',450,33,L);return Math.abs(t-.5)<=.02?'水分进出接近平衡':t<.5?'水分净流入，细胞保持膨胀':'水分净流出，液泡缩小'
 }
 if(i===1){text('膜外',86,90);text('膜内',86,393);for(let j=0;j<32;j++){let x=68+j*25;if(Math.abs(x-620)<62)continue;for(const s of [-1,1]){let y=251+s*37;for(const z of [-1,1])line(x+z*4,y,x+z*7,y-s*32,'#99abd3',3);dot(x,y,11,L)}}
 for(const x of [559,651])box(x,181,31,139,14,'#c3aeff',V,3)
 for(const [z,k] of [[0,A],[1,B]]){let x=z?620:288;for(let j=0;j<26;j++){let y=62+Math.floor(j/6)*23;for(const s of [-1,1]){if(j>=(s===1?14:Math.round(4+t*20)))continue;dot(x+(j%6-2.5)*43+6*Math.sin(p+j),s===1?489-y:y+6*Math.cos(j+p),7,k)}}
 if(Math.abs(t-.5)>.024){let f=t>.5?1:-1;arrow(x,251-f*85,x,251+f*85,k);dot(x,251+f*140*((p*.53)%1-.5),10,k)}text(z?'通道介导的扩散':'自由扩散',x,475,k)}return Math.abs(t-.5)<=.024?'双向动态平衡':t<.5?'两类粒子都净移向膜外':'两类粒子都净移向膜内'}
 if(i===2){const X=92+716*t;box(65,108,770,65,31,'#e6e3fa',V);const peak=u=>1.04*Math.exp(-((u/.041)**2))-.23*Math.exp(-(((u-.067)/.049)**2));for(let x=92;x<810;x+=11)dot(x,141,6+7*Math.exp(-(((x-X)/53)**2)),Math.abs(x-X)<53?B:V)
 arrow(380,49,516,49,A);text('传播方向',450,80,A,20);for(const [n,u,k] of [['A',.25,A],['B',.68,B]]){const x=92+716*u;text(n,x,81,k);line(x,100,x,184,k,3);let y=n==='A'?302:431;line(92,y,808,y,'#577195');text(n,61,y,k);path(samples(a=>[92+716*a,y-76*peak(a-u)]),k,4);dot(X,y-76*peak(t-u),9,k)}line(X,203,X,459,F,2);text('记录时间 →',450,488);return t<.25?'信号正接近 A':t<.68?'A 已出现波峰，B 尚未出现':'两个位置先后出现波峰'}
 if(i===3){let a=Math.min(1,t*4),b=Math.min(1,Math.max(0,(t-.46)/.38));box(115,63,670,396,42,'#20867f36',A,7);c.setLineDash([8,9]);line(450,91,450,431,'#a7cbef',2);c.setLineDash([]);text('赤道板位置',450,32,F,21)
 for(const s of [-1,1]){if(t>.8){c.beginPath();c.ellipse(450+s*182,250,90,154,0,0,pi*2);c.fillStyle='#75d4ff25';c.fill();c.strokeStyle=L;c.stroke()}
 for(const [j,k] of [[-1,V],[1,B]]){let x=450+83*j*(1-a)+s*b*184,y=249+j*68;if(t<.83)for(let n=-1;n<=1;n++)line(450+s*294,250+n*43,x,y,'#3cb8af96',2)
 path([[x+s*(30-b*60),y-42],[x,y],[x+s*(30-b*60),y+42]],k,13);dot(x,y,8,F)}}
 if(t>.81)line(450,261-192*(t-.81)/.19,450,261+192*(t-.81)/.19,A,9);let label=t<.25?'前期向中期过渡':t<.46?'中期 · 排列在赤道板上':t<.84?'后期 · 分向两极':'末期 · 细胞板形成';text(label,450,492,A);return label}
 const f=x=>Math.exp(-(((x-.5)/(x<.5?.29:.176))**2)),pos=x=>[119+678*x,403-298*f(x)];text('相对反应速率',187,48,L);text('温度 / ℃',763,480,L);for(let n=0;n<=4;n++){line(119,403-n*74.5,797,403-n*74.5,'#d5e5f4');text(n*25+'%',68,403-n*74.5,F,20);text(n*20,119+678*n/4,435,F,21)}
 const pts=samples(pos);let g=c.createLinearGradient(0,98,0,403);g.addColorStop(0,'#52eed676');g.addColorStop(1,'#50adff08');path([[119,403],...pts,[797,403]],g,0,true);path(pts,A,5);let [x,y]=pos(t);line(x,y,x,403,B,2);dot(x,y,13,B);text('示例峰值 40 ℃',461,67,B);return `${(80*t).toFixed(1)} ℃  ·  相对速率 ${(100*f(t)).toFixed(1)}%`
}
window.OrbitSubject('bio',rows,draw)
})()
