;(() => {
  // Each paragraph is split into three beats. The captions point to evidence, not translations.
  const stories = [
    ['会唱歌的楼梯','The Singing Stairs','从校门去排练室，要在哪里转弯？','沿路线找表示方位的词，留意最后一句。',
      ['I hear a piano as I walk past the school gate.','I turn left at the library and go up the blue stairs.','The music room is above the art room, on my right.'],
      ['past｜经过','turn left｜向左转','above｜在上方'],'Where does the narrator turn left?','At the library.','At the gate.','In the art room.','第二句的 at the library 指明转弯处。校门是起点，美术室用来说明音乐室的位置。'],
    ['七点四十的约定','Ten Free Minutes','早晨空出来的十分钟去了哪里？','移动钟针，分别找吃饭、等车和读书的时间。',
      ['I finish breakfast at seven thirty.','Our school bus comes at seven forty.','I read a funny story while I wait for the bus.'],
      ['finish｜结束','comes at｜到达时间','while｜在……期间'],'How long can the child read before the bus comes?','Ten minutes.','Thirty minutes.','Forty minutes.','从七点半吃完饭到七点四十分校车到达，恰好十分钟。while 把读书和等车放在同一个时段。'],
    ['最后一支蜡烛','A Wish for Two','为什么只剩一支蜡烛，大家却唱了两次歌？','依次找出两位过生日的人和同一个日期。',
      ['It is my birthday, and Dad saves one candle.','“Happy birthday, Grandma!” I say on a video call.','We share a birthday, so we sing the song twice.'],
      ['saves｜留出','video call｜视频通话','share｜共同拥有'],'Who has a birthday on the same day as the speaker?','Grandma.','Dad.','A classmate.','说话者先说明今天是自己的生日，又通过视频祝奶奶生日快乐。末句的 we 指说话者和奶奶。'],
    ['月光下的访客','A Night Visitor','怎样知道窗外的小动物常在夜里活动？','切换白天、傍晚和夜间，比较三个时段的动作。',
      ['By day, a little owl sleeps in the old tree.','At sunset, it opens two round eyes.','After dark, it flies low over the field to look for food.'],
      ['by day｜白天','at sunset｜日落时','after dark｜天黑后'],'When does the owl look for food?','After dark.','At noon.','During its daytime sleep.','第三句把寻找食物和 after dark 连在一起。睁开眼睛和出去找食物是两个不同动作。'],
    ['窗内窗外同一刻','One Rainy Minute','三件事是先后发生，还是同时发生？','把视线从窗内移到窗外，找出正在进行的动作。',
      ['It is four o’clock, and I am drawing a rainy street.','Outside, two girls are jumping in a pool of rainwater.','At the same time, my brother is taking a photo of them.'],
      ['am drawing｜正在画','are jumping｜正在跳','them｜指两个女孩'],'What is the brother doing while the girls are jumping?','Taking a photo.','Drawing the street.','Looking for a pool.','at the same time 说明同时发生。my brother 对应 is taking，them 指上句的两个女孩。'],
    ['没赶上的小船','The Last Boat','错过小船为什么变成旅途中的惊喜？','找出原计划、改变后的路线和意外收获。',
      ['We got to the lake too late for the last boat.','Instead, we walked home along the water.','On the way, we saw a family of ducks under a bridge.'],
      ['too late｜来迟了','instead｜换个办法','on the way｜途中'],'Why did the family walk home?','The last boat had left.','They lost their tickets.','The bridge was closed.','too late for the last boat 表明他们没赶上末班船。看到小鸭子发生在步行途中，不能倒过来当成原因。'],
    ['我自己的节奏','My Own Pace','最后一名为什么还在笑？','沿跑道观察比较对象从别人变成了谁。',
      ['Last spring, I stopped twice in the school race.','This year I ran slowly, but I did not stop once.','I came last and smiled. I was proud of my own progress.'],
      ['last spring｜去年春天','did not stop once｜一次也没停','progress｜进步'],'What made the runner proud this year?','Finishing without a stop.','Winning first place.','Running twice in one day.','前后两年分别停了两次和零次。虽然名次靠后，跑者仍为自己能坚持跑完而开心。'],
    ['留着一只空碗','The Empty Bowl','春节餐桌上，空碗和门口的脚步声有什么关系？','从空碗读到开门声，找出谁终于到家了。',
      ['At our Spring Festival dinner, one bowl was still empty.','Mum kept the soup warm for my sister, a nurse.','When the door opened, she came in wearing her red scarf.'],
      ['still｜仍然','kept｜保持','she｜代词回指'],'Who was the empty bowl for?','The speaker’s sister.','A new neighbor.','The speaker’s mother.','第二句说妈妈在为当护士的姐姐留汤。最后的 she 接续这个等待中的人物，空碗便有了主人。'],
    ['花粉的顺风车','A Yellow Passenger','蜜蜂采食时还悄悄带走了什么？','跟随黄色小点，找出出发地、载体和目的地。',
      ['A bee lands on a squash flower to drink nectar.','Yellow pollen sticks to the tiny hairs on its body.','Some of it reaches the next flower as the bee lands again.'],
      ['nectar｜花蜜','sticks to｜附着于','it｜指花粉'],'What carries pollen between the flowers in this story?','The hairs on the bee.','The roots of the plant.','The sunlight.','蜜蜂为花蜜而来，花粉附在体表的细毛上。末句 some of it 中的 it 回指 pollen。'],
    ['周末修车铺','A Plan on Wheels','想开修车铺，眼下先做什么？','按计划发生的先后，把梦想和本周行动分开。',
      ['One day I hope to open a small bike shop.','First, I am going to learn how to fix a flat tire this Saturday.','If that goes well, I will help at the school bike club next month.'],
      ['one day｜将来某天','this Saturday｜本周六','if｜如果'],'What is the first step in the plan?','Learning to fix a tire.','Opening a shop.','Joining a race.','梦想虽先被提到，时间却在将来。First 和 this Saturday 共同锁定第一步是学习补胎。'],
    ['把一句话听完整','The Long Pause','怎样知道朋友想要建议还是只想有人听？','关注对话中问题的变化和朋友的直接回答。',
      ['Mia put down her violin and went quiet.','I almost offered advice, but I asked what she needed instead.','“Just listen,” she said, and told me about her first concert.'],
      ['went quiet｜安静下来','almost｜差一点','just listen｜听我说就好'],'How did the narrator help Mia?','By giving her time to talk.','By playing her violin.','By giving concert tickets.','almost 表明建议还没有说出口。Mia 直接表达了倾诉的需要，叙述者留给了她说话的机会。'],
    ['厨房的红色脚印','A Trail of Red','番茄酱是怎样一路跑到门口的？','沿地面红点回看，区分意外、经过和证据。',
      ['A jar of tomato sauce slipped from my hands and broke.','The cat ran through a splash near the kitchen door.','A line of red paw prints ended under the dining table.'],
      ['slipped｜滑落','through｜穿过','paw prints｜爪印'],'What explains the red marks under the table?','The cat walked through the sauce.','The cat painted the table.','The jar rolled under it.','罐子摔碎解释了酱汁的来源。第二句写猫跑过溅出的酱汁，第三句的爪印把原因和结果连起来。'],
    ['在半山腰转身','A Different Summit','没有登顶为什么仍是一次好决定？','在登山图上寻找改变计划的天气线索。',
      ['Our team planned to reach the top before lunch.','Halfway up, thick fog hid the next trail sign.','We turned back together. The mountain could wait for a clearer day.'],
      ['planned to｜原计划','hid｜遮住了','turned back｜折返'],'What changed the team’s plan?','They could no longer see the next sign.','They forgot to pack lunch.','They reached the top early.','雾遮住了下一块路标，队伍随后决定折返。午饭只是原计划中的时间参照。'],
    ['暴雨后的手写地图','The Dry Route','大雨过后，一张手绘地图帮了谁？','从被淹的路读到干燥的路线，找地图的用途。',
      ['After the flood, the road beside our library was under water.','Neighbors marked a dry route to the community hall on a map.','New families used it to find the hall and collect blankets.'],
      ['under water｜被水淹没','marked｜标出','used it｜使用地图'],'Why did the neighbors draw a route?','To help families get to the hall.','To build a new library.','To show where the rain began.','地图标出通往社区大厅的干燥路线。第三句中领取毯子的人正是这张地图的使用者。'],
    ['篱笆上的小门','The Garden Gate','两座花园为什么多了一道小门？','观察从传递工具到共建小门，推断两人的关系。',
      ['At first, Jo and I passed garden tools over the fence.','Then we started meeting there to trade seeds and stories.','By autumn we had built a little gate so we could visit each other.'],
      ['at first｜起初','trade｜交换','so we could｜为了能够'],'What does the gate suggest about the two gardeners?','They had become closer friends.','They wanted a taller fence.','They had stopped gardening.','先借工具，再交换种子和故事，最后为方便互访修门。这一串行为表现了逐渐加深的友谊。'],
    ['两盘种子的秘密','The Seed Notebook','研究者怎样知道水分是不是造成差异的原因？','对比两组记录，找出保持相同与刻意改变的条件。',
      ['Researcher Lin put ten bean seeds in each of two trays.','Both trays got equal light and warmth, but only tray A got water.','A week later, eight seeds in A had sprouted and none in B had.'],
      ['each｜每一盘','but only｜唯一差别','sprouted｜发芽了'],'Which factor did Lin deliberately change?','Water supply.','Number of seeds.','Amount of light.','两组的种子数、光照和温度一致。but only 表明供水是主动改变的因素，发芽数是观察结果。'],
    ['纤维留下的字','A Page in the Museum','纸如何让零散的纤维变成书写的平面？','沿展柜说明分辨原料、变化和最后用途。',
      ['A museum display tells how early Chinese papermakers reused old cloth.','In the model, wet fibers spread across a screen and lock together as they dry.','What once formed a shirt can now hold a written poem.'],
      ['reused｜再次利用','as they dry｜干燥时','hold｜承载'],'What connects the shirt and the page in the display?','Fibers from old cloth.','The color of the ink.','The name of a poet.','第一句交代旧布被重新利用。中间句用纤维结合解释变化，末句把衣物和纸张的用途联系起来。'],
    ['火星车迟到的回信','A Slow Reply','控制室为什么没有马上再发一条指令？','看信号从地球到火星车再返回，区分单程和往返。',
      ['In our Mars simulation, a radio message takes eight minutes each way.','At noon, we ask the rover for a picture, and it replies as soon as the request arrives.','Before the picture comes back, we have time to finish a short puzzle.'],
      ['each way｜每个方向','as soon as｜一……就','comes back｜返回'],'When can the picture first reach Earth in this simulation?','At 12:16.','At 12:08.','At 12:04.','模拟设定每个方向花八分钟。请求中午发出，加上去程和回程共十六分钟，最早在 12:16 收到图片。'],
    ['从雨棚到鼓点','The Bus Stop Beat','一段鼓点最早来自哪里？','按顺序分清生活中的声音、记录方式和作品。',
      ['While waiting for a bus, Ray heard rain tapping on a metal roof.','He copied the uneven rhythm by tapping two fingers on his bag.','That evening, the same pattern opened his new piece for drums.'],
      ['tapping｜轻敲','copied｜模仿','pattern｜节奏型'],'What first inspired Ray’s new music?','Rain striking a roof.','A concert on a bus.','A drummer in the street.','雨滴敲打金属顶棚是最早的声音。敲书包是在模仿它，晚上的鼓曲则是最终作品。'],
    ['跑道边的掌声','Beyond the Finish Line','校运会上的哪一个举动体现了奥运精神？','对比成绩公布前后的动作，从细节推断人物态度。',
      ['At our school’s Olympic Day, Nia lost the final by a single step.','She took a breath, then walked across the track to congratulate her rival.','Later they compared their starts and agreed to train together.'],
      ['by a single step｜差一步','congratulate｜祝贺','together｜一起'],'Which action best shows respect for a competitor?','Congratulating the winner.','Losing by one step.','Taking a deep breath.','差一步落败只说明比赛结果。向对手祝贺直接体现尊重，后来约好一起训练又体现了友谊。']
  ]
  const rows=stories.map(([title,,hook,guide,paragraph,hints,question,answer,b,c,reason])=>
    [title,hook,guide,reason,question,answer,b,c,'阅读线索','第一幕','第三幕',paragraph,hints.map(h=>h.split('｜'))])
  const evidence=[
    ['哪一句交代音乐教室和美术教室的上下关系？',2,'找表示垂直位置的词。','above 把音乐教室放在美术教室上方。'],
    ['哪一句告诉我们等车时做了什么？',2,'只报出时刻的句子还没有说这段时间怎样利用。','while 连接了读故事与等车两个同时发生的动作。'],
    ['哪一句明确说两人生日在同一天？',2,'能证明两人共用一个生日的词是什么？','share a birthday 直接表明同一天过生日。'],
    ['哪一句写了猫头鹰从睡眠转向清醒的时刻？',1,'找眼睛发生变化的那一刻。','At sunset 指日落时，opens 写出睁眼的动作。'],
    ['哪一句能确定最后的 them 指谁？',1,'代词前面有一组复数人物。','two girls 是前文中被拍照的两个人。'],
    ['哪一句解释了为什么没有乘船？',0,'找原计划没能实现的原因。','too late for the last boat 说明已经错过末班船。'],
    ['哪一句只交代了去年跑步的情形？',0,'注意题目要找去年的记录。','Last spring 指去年的春天，twice 表示停了两次。'],
    ['哪一句交代迟到的人做什么工作？',1,'职业和被等待的人在同一句里。','a nurse 补充说明 my sister 的身份。'],
    ['哪一句说明花粉如何附在蜜蜂身上？',1,'找花粉第一次碰到载体的过程。','sticks to the tiny hairs 指花粉黏在身体的细毛上。'],
    ['哪一句里的计划需要满足一个条件？',2,'一个计划能否执行取决于此前的结果。','If that goes well 表示前一件事顺利才会继续。'],
    ['哪一句说明说话人差点给建议，后来改变了主意？',1,'留意表示差一点的词。','almost 和 instead 说明最终选择了先问需要。'],
    ['哪一句说明红色痕迹来自哪里？',0,'找出红色液体最先洒出来的原因。','番茄酱瓶摔破，能解释后面脚印为什么是红的。'],
    ['哪一句写了最初的登山目标？',0,'分清原计划和后来作出的决定。','planned to reach the top 表示原计划登顶。'],
    ['哪一句说明地图后来帮到了哪些人？',2,'找真正使用路线的人。','New families 使用了地图并领到毛毯。'],
    ['哪一句告诉我们两人为什么要建小门？',2,'哪一处说出了目的？','so we could visit each other 表明建门是为了方便来往。'],
    ['哪一句能判断两盘种子的光照条件相同？',1,'发芽结果和实验条件需要分开找。','equal light and warmth 表示光照和温度相同。'],
    ['哪一句说出了造纸原料过去的用途和新用途？',2,'找一句同时出现旧物与新用途的话。','shirt 与 written poem 形成从衣物到承载文字的用途变化。'],
    ['哪一句给出信号单程所需的时间？',0,'找出可用于往返计算的时间单位。','eight minutes each way 指每个方向各八分钟。'],
    ['哪一句说明创作者用什么方法记住节奏？',1,'找出听见声音后模仿它的动作。','two fingers on his bag 写出用手指在包上敲出节奏。'],
    ['哪一句说明赛后两人愿意继续合作？',2,'向对手祝贺与约定共同训练是两个动作。','agreed to train together 表明两人约好一起训练。']
  ]
  rows.forEach((row,i)=>row.push(evidence[i]))
  function draw(c,i,t,phase=0,view={}){
    const [,title,,,paragraph,hints]=stories[i],beat=Math.min(2,Math.floor(t*3))
    const ink='#142d48',blue='#125bc1',muted='#4d657d',paper='#ffffff',amber='#ffba44',teal='#008779',rose='#df5057',plum='#6654bd'
    const base=[blue,teal,plum,rose][i%4],waves=Math.sin(phase*2),pi=Math.PI
    const rect=(x,y,w,h,r,col)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill()}
    const oval=(x,y,w,h,col,angle=0)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,angle,0,2*pi);c.fill()}
    const dot=(x,y,r,col)=>oval(x,y,r,r,col)
    const stroke=(pts,col,width=4,fill=false)=>{c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);c.strokeStyle=col;c.lineWidth=width;if(fill){c.fillStyle=col;c.fill()}else c.stroke()}
    const pen=(x,y,a,b,col,w=4)=>stroke([[x,y],[a,b]],col,w)
    const text=(s,x,y,col=ink,size=22,align='left',weight=600)=>{c.fillStyle=col;c.font=`${weight} ${size}px "Segoe UI","Microsoft YaHei",sans-serif`;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y)}
    const grad=(a,b)=>{const g=c.createLinearGradient(0,94,0,386);g.addColorStop(0,a);g.addColorStop(1,b);return g}
    const shade=(x,y,w,h,a,b)=>{const g=c.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
    const soft=(x,y,r,from,to)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,from);g.addColorStop(1,to);dot(x,y,r,g)}
    const filled=(p,col)=>{c.beginPath();p.forEach(([x,y])=>c.lineTo(x,y));c.closePath();c.fillStyle=col;c.fill()}
    function child(x,y,p=0,gesture='stand'){
      const walk=gesture==='run'?Math.sin(phase*5+.9+p*2.3):gesture==='jump'?.72:0
      const suit=p?'#eb8040':'#2162b8',hair=p?'#513348':'#2b3850',skin=p?'#dc9267':'#ffce9b'
      if(gesture!=='screen')oval(x+3,y+71,23,5,'#20345226')
      for(const side of [-1,1]){
        const foot=x+side*(7+walk*15),leg=y+64-Math.abs(walk)*6+side*walk*7
        stroke([[x+side*6,y+43],[x+side*6+walk*7,y+54],[foot,leg]],hair,7)
        pen(foot-1,leg,foot+6,leg+1,paper,6);pen(foot-2,leg+3,foot+7,leg+4,suit,2)
      }
      if(i===12)rect(x-21,y+13,21,33,8,'#a2473d')
      rect(x-14,y+13,28,33,8,shade(x-11,y+13,26,31,p?'#ffc563':'#59b3f4',suit))
      pen(x-11,y+38,x+11,y+38,'#ffffff6c',2)
      for(const sign of [-1,1]){
        const wave=gesture==='wave'&&sign>0,high=wave||gesture==='jump'
        const u=x+sign*(high?23:19)+walk*8,v=y+(wave?0:high?9:34)+sign*walk*9
        stroke([[x+10*sign,y+21],[x+18*sign,y+(high?17:27)],[u,v]],suit,6);dot(u,v,3.7,skin)
      }
      if(p)oval(x-11,y-4,10,18,hair,.25)
      dot(x,y-2,15,hair);oval(x+1,y+1,13,14,skin)
      for(const sign of [-1,1]){dot(x+14*sign,y+3,3,skin);dot(x+sign*4+2,y+2,1.4,ink);oval(x+sign*8+1,y+5,2.9,1.9,'#eb806869')}
      c.beginPath();c.arc(x+2,y+4,3.2,.5,2.63);c.strokeStyle='#964d44';c.lineWidth=1.25;c.stroke()
      oval(x-5,y-10,12,6.2,hair,-.4);oval(x+8,y-10,8,5.4,hair,.54)
      if(p)dot(x-10,y-12,3,rose)
      if(i===7){pen(x-12,y+14,x+12,y+14,rose,7);pen(x+7,y+14,x+12,y+29,rose,6)}
    }
    function flower(x,y,col){
      pen(x,y,x,377,'#367959',4)
      for(const sign of [-1,1]){
        const a=y+36+sign*13;oval(x+sign*14,a,21,8,shade(x,a-14,10,21,'#87c972','#25855e'),-sign*.62)
        pen(x,a+10,x+sign*26,a-8,'#c2e87b',1.4)
      }
      for(let k=0;k<9;k++){
        const a=k*2*pi/9,px=x+Math.cos(a)*21,py=y+Math.sin(a)*21
        oval(px,py,19,10,shade(px-10,py-10,22,21,'#ffd7b7',col),a)
      }
      dot(x,y,15,'#f7a02b');for(let k=0;k<24;k++)dot(x+Math.cos(2.4*k)*Math.sqrt(k)*2.5,y+Math.sin(2.4*k)*Math.sqrt(k)*2.5,1.6,k%2?'#fcd959':'#c67823')
    }
    function house(x,y,col){
      oval(x,y+65,50,8,'#29507429');rect(x-36,y,72,63,5,shade(x-35,y,65,51,'#fffdf7','#f5d9ba'))
      filled([[x-46,y],[x,y-33],[x+46,y]],col);pen(x-43,y,x,y-34,'#ffffff7a',2)
      rect(x-11,y+25,22,38,3,col);dot(x+5,y+44,1.6,amber)
      for(const side of [-1,1]){const xx=x+side*24;rect(xx-7,y+11,14,16,1,'#7cc7dd');pen(xx,y+11,xx,y+27,paper,1.7);pen(xx-7,y+20,xx+7,y+20,paper,1.7)}
    }
    const sun=(x,y)=>{soft(x,y,71,'#ffce77dd','#ffecad00');dot(x,y,23,shade(x,y-22,0,41,'#fff8d2','#ffb33a'))}
    const rain=(qty=24)=>{for(let k=0;k<qty;k++){const x=44+k*79%259,y=98+(k*31+phase*72)%232;pen(x,y,x-5,y+12,'#72a6d6',3)}}
    c.lineJoin='round';c.lineCap='round';c.fillStyle=paper;c.fillRect(0,0,900,520)
    if(!view.modelOnly){text(title,27,44,ink,29);text(view.seeking?'找证据':view.hide?'选词还原':'故事精读',856,44,muted,19,'right',500)}
    c.save();c.beginPath();c.roundRect(24,88,304,306,23);c.clip()
    const night=i===17||(i===3&&beat===2)
    rect(24,88,304,306,0,night?grad('#15254b','#55418c'):grad(['#bfe0ff','#a2ded5','#d6cdf9','#ffd1c9'][i%4],'#fff5dc'))
    if(i===3&&beat===1)rect(24,88,304,306,0,grad('#7b79cb','#ffb877'))
    if([2,7,10,11,16].includes(i)){
      rect(24,88,304,306,0,grad('#bedde3','#fff1d9'))
      for(let j=0;j<10;j++)pen(31+32*j,90,31+32*j,320,'#ffffff4a',3)
      rect(24,280,304,114,0,grad('#f0c68c','#c98f61'))
      for(let j=0;j<7;j++)pen(28,287+j*19,328,287+j*19,'#92604749',1)
      soft(92,126,121,'#fffad6a6','#fffce400')
    }
    if([8,14,15].includes(i)){
      sun(263,135);rect(24,321,304,88,0,shade(0,320,0,78,'#b5d974','#5da874'))
      for(let j=0;j<78;j++){
        const x=28+j*83%298,y=331+(j*19%68);oval(x,y,5,19,j%2?'#68a675':'#85b669',Math.sin(j))
        if(j%5===0)dot(x,y-11,3,whitePaint(j))
      }
      function whitePaint(j){return j%2?'#fff4cb':'#f7d35d'}
    }
    if(night)for(let j=0;j<81;j++)dot(30+j*59%287,98+j*43%284,.35+(j%4)*.52,paper)
    if([0,3,4,5,9,12,14].includes(i)){
      for(let k=0;k<3;k++){
        const edge=Array.from({length:55},(_,j)=>[23+6*j,285+k*44+18*Math.cos(j/8+k)+21*Math.sin(j/11+2*k)])
        stroke([...edge,[350,404],[21,404]],(night?['#39356a','#2b325a','#243452']:['#a5cdc1','#84b7a5','#55a084'])[k],0,true)
      }
      if(!night)for(const [x,y] of [[63,152],[205,128],[310,186]])for(let k=0;k<3;k++)oval(x+21*k,y+8*Math.cos(2.8*k),25,9+k*2,'#ffffff81')
    }
    if(i===0){
      house(95,186,blue);rect(182,115,118,191,7,paper);rect(195,130,90,67,6,plum);rect(195,220,90,67,6,'#cee1ff')
      pen(229,151,229,176,paper,3);pen(252,145,252,170,paper,3);pen(229,151,252,145,paper,5);oval(224,177,7.5,5,paper,-.4);oval(247,171,7.5,5,paper,-.4);text('ART',240,254,blue,23,'center');rect(58,186,74,26,6,paper);text('BOOKS',94,199,ink,18,'center')
      stroke([[63,342],[150,342],[150,310],[166,310],[166,269],[180,269],[180,215],[180,163],[208,163]],blue,7)
      if(!beat){
        for(const x of [54,109]){rect(x-8,277,16,81,4,'#456984');rect(x-11,272,22,10,3,'#fcf6e5')}
        pen(58,288,104,288,'#375a73',7);for(let j=0;j<5;j++)pen(62+j*10,288,62+j*10,331,'#375a73',3)
      }else if(beat===1){
        stroke([[151,297],[151,233],[128,233]],'#ffb71d',6);filled([[109,233],[130,220],[130,246]],'#f0a215')
      }else{
        pen(303,272,303,162,teal,5);filled([[303,147],[293,165],[313,165]],teal)
      }
      dot([63,150,208][beat],[342,310,163][beat],10,amber)
    } else if(i===1){
      const mins=beat===0?30:40
      if(!beat){
        rect(24,88,304,306,0,shade(94,88,126,304,'#f9dfaf','#d59e70'))
        for(let j=0;j<21;j++)pen(25,96+15*j,325,96+15*j,j%4?'#98684126':'#8d573a63',j%4?1:1.8)
        for(let j=0;j<7;j++)pen(49+j*15,96,112+j*15,390,'#fff1c14d',9)
        oval(146,226,97,94,'#6c402951');dot(140,218,94,'#f1faf7');dot(140,218,86,'#77b1b3');dot(140,218,83,'#fffaf0')
        rect(83,156,93,104,17,'#985225');rect(88,162,84,94,15,shade(99,165,42,86,'#fec26d','#cd763c'))
        for(let j=0;j<53;j++)dot(98+j*29%69,171+j*13%75,.5+(j%3)*.35,'#a0532566')
        for(let j=0;j<9;j++)oval(134+18*Math.cos(j*2.4),202+18*Math.sin(j*2.4),20,18,'#fffdf0')
        dot(134,203,20,shade(124,188,21,31,'#ffe373','#f79815'));oval(128,195,7,3,'#fffacd',-.65)
        for(let k=0;k<6;k++){const a=.3+k*.32,x=140+62*Math.cos(a),y=218+62*Math.sin(a);oval(x,y,14,9,k%2?'#448261':'#8fbd5c',a)}
        dot(186,259,13,rose);dot(181,254,4,'#ffafa1')
        dot(266,150,38,'#9e6b4a55');rect(290,137,23,24,9,paper);dot(263,145,37,paper);dot(263,145,31,'#edb047');dot(263,145,28,'#ffcb57');oval(254,131,11,4,'#fff7ce99',-.5)
        rect(261,212,9,77,4,shade(261,212,9,0,'#73889c',paper));oval(265,209,12,21,shade(254,201,20,15,'#9bacba',paper))
      }else{
        rect(24,88,304,306,0,grad('#90d3f2','#ffefc7'));sun(258,143)
        for(let j=0;j<14;j++){
          const x=19+j*24,y=167+Math.sin(j*3.9)*26
          rect(x,y,29,85,2,j%2?'#9cb4b3':'#b9c7b6');for(let k=0;k<6;k++)rect(x+4+k%2*10,y+6+Math.floor(k/2)*14,6,9,1,'#ffefd2ba')
          dot(x+12,218,20+j%4*3,'#528e75')
        }
        rect(24,231,304,163,0,shade(0,229,0,156,'#556c81','#253b52'));pen(30,239,322,239,'#f0ddbf',4)
        for(let j=0;j<5;j++)pen(36+j*77,292,77+j*77,292,'#f6edc1',5)
        if(beat===1){
          oval(176,279,142,15,'#15263f88');rect(48,155,249,112,19,'#bd6c1a');rect(48,150,249,110,19,shade(93,155,9,105,'#ffe781','#ffac23'))
          rect(52,182,239,48,6,'#384757');rect(65,158,91,17,5,'#172d46');text('BUS',110,166,'#ffe378',15,'center')
          for(let j=0;j<6;j++){
            const x=59+j*39
            rect(x,185,31,40,3,shade(x,190,22,30,'#96dfec','#376a8e'))
            pen(x+7,217,x+21,191,'#d5fdff55',4);pen(x+13,218,x+27,192,'#d5fdff55',1.7)
          }
          pen(51,239,284,239,'#674834',3);rect(44,246,13,11,3,rose);rect(282,244,16,13,3,'#fffedd')
          for(const x of [95,254]){dot(x,262,24,'#162941');dot(x,262,15,'#8b99a8');dot(x,262,9,'#e5e9eb');dot(x,262,4,'#596e81')}
        }else{
          rect(184,134,9,130,3,'#41556d');rect(150,115,77,50,10,blue);rect(161,122,55,28,6,paper);rect(167,128,43,12,4,'#5791d2')
          for(const x of [171,205])dot(x,151,4,ink)
          filled([[46,190],[166,206],[184,315],[53,291]],'#cf5333');filled([[166,206],[295,171],[301,280],[184,315]],'#ae392a')
          filled([[53,180],[106,177],[167,197],[184,304],[118,284],[60,279]],shade(75,225,100,0,'#fffceb','#ecd3ad'))
          filled([[167,197],[231,167],[289,161],[296,273],[236,280],[184,304]],shade(189,211,53,0,'#c49872','#fffbea'))
          for(let j=0;j<6;j++)pen(187+j*2,208+13*j,272+j*2,182+13*j,'#a08066',2)
          dot(112,223,28,'#ffb632');for(const x of [103,122])dot(x,216,3,ink);stroke([[99,226],[111,237],[125,225]],ink,3)
          for(const s of [-1,1])oval(176+s*112,284,17,37,'#f3b180',s*.27)
        }
      }
      // The wait scene does not invent an exact time that is absent from the text.
      if(beat!==2){
        const hand=(a,r,col)=>pen(109,343,109+r*Math.sin(a),343-r*Math.cos(a),col,3.2)
        rect(71,307,209,72,36,'#1b3350');dot(109,343,30,paper)
        for(let k=0;k<12;k++)dot(109+25*Math.cos(k*pi/6),343+25*Math.sin(k*pi/6),1.6,muted)
        hand((7+mins/60)*pi/6,14,ink);hand(mins*pi/30,22,rose);dot(109,343,3,amber);text(`7:${mins}`,204,343,paper,31,'center')
      }
    } else if(i===2){
      rect(48,118,256,133,17,ink);rect(57,127,238,115,12,'#e1ebff')
      if(beat){
        rect(57,127,238,115,12,grad('#e1ebff','#ffe5bf'));oval(175,238,65,33,plum)
        dot(175,175,34,'#adb4c3');dot(175,182,28,'#ffcd9d');oval(163,156,21,10,'#e7edf2',-.41);oval(188,154,20,11,'#e7edf2',.4)
        for(const k of [-1,1]){dot(175+k*12,181,10,ink);dot(175+k*12,181,8,'#ffdbb6');dot(175+k*12,181,2,ink)}
        pen(172,180,178,180,ink,2);stroke([[169,197],[175,200],[181,197]],rose,2)
        if(beat===2)for(let k=0;k<18;k++)dot(39+k*67%270,92+(k*43+phase*32)%183,4,[rose,amber,paper][k%3])
      }else{rect(57,127,238,115,12,'#3c5274');dot(176,181,22,'#57bf8c');oval(176,183,12,5,paper,.55)}
      oval(176,356,123,23,'#94544867');oval(176,348,121,22,'#fff4dd');rect(76,301,200,51,8,'#d76b83');oval(176,345,100,18,'#d76b83');oval(176,302,100,22,'#fff8ed')
      for(let j=0;j<7;j++){const x=89+29*j,y=313+10*Math.cos((j-3)*.5);dot(x,y,8,'#fff8ed');dot(x,y-6,6,rose)}
      rect(170,248,12,52,4,plum);soft(176,235,29,'#ffc83ea0','#ff9b4200');oval(176,235,8,15,amber,waves*.2)
    } else if(i===7){
      rect(103,110,152,189,5,'#904936');rect(111,118,136,178,3,beat===2?'#455774':'#b75c34')
      if(beat===2){dot(213,153,16,'#fff1d7');child(175,175,1,'wave')}
      else{rect(124,130,108,87,5,'#a94a2d');dot(226,233,5,amber)}
      for(const x of [64,286]){pen(x,88,x,127,'#82422a',3);oval(x,144,26,32,rose);oval(x,144,14,32,'#ff7149');rect(x-13,113,26,6,3,amber);pen(x,176,x,196,amber,4)}
      if(beat===1){
        // The soup stays in the pot until the guest arrives.
        oval(247,315,71,14,'#59363752');pen(185,263,310,263,ink,11)
        rect(199,244,98,67,20,shade(207,241,81,62,'#f4fbff','#506b82'));oval(248,244,49,17,ink);oval(248,246,44,14,'#ffae39')
        for(let j=0;j<7;j++)oval(219+j*10,246+Math.sin(j*7)*6,6,2.7,j%2?teal:'#fff1ca',j)
      }
      const bx=beat===1?122:177
      oval(bx,361,104,18,'#86432950');oval(bx,352,99,18,'#fff1d7');oval(bx,317,84,43,shade(bx-38,298,15,64,'#fa8066','#c73b39'));oval(bx,301,89,34,paper);oval(bx,301,80,25,shade(bx-36,276,12,51,'#d7b295','#fff6e9'))
      if(beat===2){oval(bx,302,78,24,'#ffbe47');for(let j=0;j<11;j++)oval(115+j*12,295+Math.sin(j*7)*10,7,4,j%2?teal:'#fff1ca',j)}
      if(beat)for(let j=0;j<3;j++)stroke(Array.from({length:24},(_,k)=>[(beat===1?248:bx)+(j-1)*21+Math.sin(k*.4+phase)*4,(beat===1?232:278)-k*1.8]),'#fff6dfd9',3)
    } else if(i===3){
      // Three original light studies. Sky, distant tree line, forest floor and the
      // wing silhouette change independently as the story moves into the night.
      const dusk=beat===1,colors=[['#6db7e0','#fff4c4','#568a70','#226451','#183c34'],['#544e9a','#ffa971','#815684','#56386d','#281d45'],['#062454','#3b91a8','#205076','#153555','#0a1e39']][beat]
      rect(24,88,304,306,0,grad(colors[0],colors[1]))
      if(dusk)rect(24,88,304,195,0,shade(0,88,0,184,'#544783','#ffae68'))
      const lampX=night?260:dusk?250:229,lampY=night?147:dusk?198:146
      soft(lampX,lampY,118,night?'#8adfff82':'#fff191cd','#fff8c500')
      if(night){
        for(let j=0;j<103;j++){
          const x=24+(j*67.12)%305,y=89+(j*j*31.3)%178
          dot(x,y,.28+j%4*.24,j%3?'#e0f8ffd0':'#ffffff6a')
          if(!(j%21)){pen(x-3,y,x+3,y,'#b2f5ff90',.8);pen(x,y-4,x,y+4,'#b2f5ff90',.8)}
        }
        dot(lampX,lampY,30,shade(244,122,19,53,'#fffdee','#b3eafb'))
        for(let j=1;j<18;j++)dot(260+Math.sqrt(j)*5.5*Math.cos(2.4*j),147+Math.sqrt(j)*5.5*Math.sin(2.4*j),j%4+1,'#6abed229')
      }else{dot(lampX,lampY,27,shade(0,lampY-23,0,45,'#fffee4','#ffd388'))}
      for(let k=0;k<28;k++){
        const x=29+k*97%308,y=133+(k*73)%155
        oval(x,y,11+k%6*9,.6+k%5*.6,night?'#a4dbef1d':'#fffbdda1',-.055)
      }
      for(let k=0;k<3;k++){
        const h=x=>252+46*k+Math.cos(x*.039+k)*12+Math.sin(x*.018-1.7*k)*22
        const edge=Array.from({length:80},(_,j)=>[24+j*4,h(24+j*4)])
        filled([...edge,[350,400],[16,400]],colors[k+2])
        for(let j=0;j<39;j++){
          const x=27+j*8.2,y=h(x),size=(2+k)*(4+(j*19%11)*.97)
          for(let l=0;l<3;l++){
            const top=y-size*(1-l*.21),w=size*(.109+.065*l)
            filled([[x,top],[x-w,top+size*.63],[x,top+size*.61],[x+w,top+size*.63]],colors[k+2])
          }
        }
        for(let l=0;l<9;l++)oval(24+l*41,283+46*k+11*Math.sin(l),34,6,'#b7efea13')
      }
      const bark=shade(26,130,69,11,'#140f20','#714636')
      filled([[23,86],[94,88],[75,182],[84,254],[72,303],[97,394],[22,394]],bark)
      const branch=(pts,r)=>{stroke(pts,night?'#15243b':'#482637',r);stroke(pts.map(([x,y])=>[x,y-r*.38]),night?'#507191':'#b27450',r*.1)}
      branch([[48,293],[91,309],[155,305],[192,296],[215,298]],15)
      branch([[127,307],[136,283],[131,274]],5);branch([[190,297],[220,277],[236,277]],5)
      for(let k=0;k<16;k++){
        const x=30+k*2.6
        stroke(Array.from({length:12},(_,j)=>[x+Math.sin(j+k*.3)*6,113+j*27]),k%3?'#f4aa723b':'#26183885',.8+k%3)
      }
      for(let j=0;j<105;j++){
        const a=j*2.4,d=Math.sqrt(j)*11.5,x=57+d*Math.cos(a),y=97+d*.58*Math.sin(a)
        oval(x,y,14+j%7,6+j%4,shade(x-8,y-3,10,14,colors[j%2+3],colors[j%2+2]),a)
      }
      for(let j=0;j<16;j++){
        const x=61+j*17,y=324+(j*41)%68
        pen(x,401,x-8,y,night?'#071935':'#13362f',2)
        for(const sign of [-1,1])oval(x-6+6*sign,y+15+sign*5,13,4,night?'#0d2446':'#234332',-sign*.76)
      }
      if(night)for(let j=0;j<13;j++){
        const x=76+43*j%246,y=290+((j*37)%92)+Math.sin(phase*1.6+j)*4
        soft(x,y,8,'#e8ee79bb','#d8f66900');dot(x,y,1.45,'#fcffd5')
      }
      const x=night?186:149,y=night?226+waves*5:240,wing=night?Math.cos(phase*4.6+1.42):0
      // The fan opens at the shoulder. Each primary feather has a separate tip and shaft.
      for(const sign of [-1,1]){
        if(night){
          for(let k=0;k<11;k++){
            const u=k/10,x0=x+sign*31,y0=y+4+k*1.4
            const x1=x+sign*(121-59*u+15*Math.sin(u*pi)),y1=y-57+96*u-(37-23*u)*wing
            const a=Math.atan2(y1-y0,x1-x0),r=Math.hypot(y1-y0,x1-x0)
            oval((x0+x1)/2,(y0+y1)/2,r*.54,9.3,shade(x0,y0,x1-x0,y1-y0,'#a56e54','#362441'),a)
            for(const m of [.69,.79,.9])oval(x0+(x1-x0)*m,y0+(y1-y0)*m,1.9,6.6,'#f0b68288',a)
          }
          for(let k=0;k<7;k++)oval(x+sign*(39+k*6),y+1-k*3-(k*3)*wing,18,9,k%2?'#b27650':'#865052',-sign*(.4+wing*.42))
        }else for(let k=-1;k<2;k++)pen(x+sign*15+k*6,293,x+sign*14+k*5,305,'#feb046',4)
      }
      oval(x,y+17,43,night?41:48,shade(x-35,y-29,67,93,'#c5875a','#422737'))
      oval(x,y+25,32,night?30:37,shade(0,y+11,0,58,'#fff3c4','#ce8050'))
      for(let j=0;j<15;j++){
        const px=x+11*(j%5-2),py=y+22+Math.floor(j/5)*10+2*Math.cos(j)
        stroke([[px-3,py],[px,py+3],[px+3,py]],'#97553fc9',2)
      }
      for(const sign of [-1,1]){
        const a=x+sign*36
        filled([[a-sign*18,y-43],[a+12*sign,y-61],[a+5*sign,y-12]],'#82462e')
        if(!night)oval(x+sign*38,y+24,11,28,shade(0,y-1,0,46,'#9a5c3e','#553044'),sign*.18)
      }
      oval(x,y-16,50,40,shade(x-40,y-51,58,65,'#c08457','#68393b'))
      for(const sign of [-1,1]){
        const a=x+sign*21,b=y-15
        oval(a,b,24,26,shade(a,b-24,0,47,'#ffeeac','#f9cf8e'),-sign*.34)
        if(beat){
          dot(a,b,17,'#342031');dot(a,b,14,shade(a,b-14,0,28,'#fff090','#e68828'));dot(a,b,11,'#1b1728')
          dot(a-4,b-5,4,paper);dot(a+4,b+3,1.4,'#96f9f8')
        }else stroke(Array.from({length:17},(_,k)=>[a-11+k*1.375,b+6*Math.sin(pi*k/16)]),'#47312f',3.5)
        for(let j=0;j<5;j++)oval(x+sign*(4+j*7),y-39-j*1.2,6,2,'#fdd390a6',-sign*.73)
      }
      filled([[x-8,y+1],[x+7,y+1],[x,y+14]],'#ffa41a');filled([[x-8,y+1],[x,y+1],[x,y+14]],'#d16d1b')
      if(night)soft(302,128,94,'#d4f7ff44','#ffffff00')
    } else if(i===4){
      rain();oval(161,322,116,26,'#7bb6de');child(121,235+waves*8,0,'jump');child(201,225-waves*8,1,'jump')
      if(beat===0){rect(45,120,262,234,6,'#fff7e3');house(158,220,blue);rain(13);pen(251,166,164,308,amber,13)}
      if(beat===2){c.lineWidth=10;c.strokeStyle=ink;c.strokeRect(64,162,223,175);dot(258,184,10,rose)}
    } else if(i===5){
      rect(24,247,304,158,0,shade(0,247,0,154,'#85d9ea','#4386bb'));sun(103,162)
      for(let j=0;j<36;j++){const x=30+(j*71+phase*12)%283,y=255+j*37%139;pen(x,y,x+9+j%13,y,'#f4fcff82',1.7)}
      c.beginPath();c.arc(195,294,89,pi,2*pi);c.lineWidth=24;c.strokeStyle='#a76c50';c.stroke()
      if(!beat){stroke([[33,233],[120,233],[94,261],[54,261]],paper,1,true);pen(79,233,79,176,ink);stroke([[79,175],[79,224],[110,224]],amber,1,true)}
      else if(beat===1)child(186,123);else for(let j=0;j<3;j++){const x=100+j*69,y=309+j*14;oval(x,y,23,13,amber);dot(x+14,y-15,12,amber);dot(x+16,y-18,3,ink);pen(x+24,y-13,x+31,y-13,rose)}
    } else if(i===6||i===19){
      for(let j=0;j<21;j++){const x=30+j*15;rect(x,162+j%4*9,13,54,3,['#96b9c8','#b2ccd9','#d9e4e3'][j%3])}
      rect(24,200,304,30,0,'#7cb781');rect(24,213,304,185,0,shade(24,216,28,180,'#e98567','#ba4c43'));for(let j=0;j<4;j++)pen(20,220+j*54,329,220+j*54,paper,3)
      pen(260,215,260,394,paper,7);child([89,212,277][beat],193,0,beat===2?'wave':'run');child(i===6?290:[120,250,234][beat],247,1,beat===2?'wave':'run')
      if(i===6){for(const x of [88,175]){dot(x,344,18,paper);if(!beat){pen(x-5,336,x-5,352,rose);pen(x+5,336,x+5,352,rose)}else stroke([[x-9,344],[x-1,351],[x+10,337]],teal)}}
      else if(beat)pen([212,277][beat-1],229,[250,234][beat-1],277,amber,8)
    } else if(i===8){
      const route=Array.from({length:35},(_,k)=>[99+4.37*k,204-49*Math.sin(k/34*pi)-13*k/34]);c.setLineDash([4,7]);stroke(route,'#6c785e88',2);c.setLineDash([])
      flower(88,252,rose);flower(263,240,plum);const x=[100,177,248][beat],y=[204,153,191][beat]+waves*4
      oval(x-5,y-17,20,12,'#fffef8dd',.6+waves*.34);oval(x+8,y-17,20,12,'#fffef8dd',-.6-waves*.34)
      for(let k=-1;k<=1;k++)pen(x+k*10,y+9,x+k*13-7,y+21,ink,2.6)
      oval(x,y,27,16,shade(x,y-14,0,28,'#ffdf7d','#ea852a'));pen(x-10,y-12,x-10,y+12,ink,6);pen(x+4,y-12,x+4,y+12,ink,6);dot(x+17,y-4,3,ink)
      if(beat)for(let j=0;j<7;j++)dot(x-21+j*6,y+16+j%2*6,4,'#ef9417')
    } else if(i===9){
      if(!beat)house(176,158,blue)
      oval(176,360,132,13,'#194d443d')
      for(const x of [100,251]){dot(x,293,59,ink);dot(x,293,50,'#edfaff99');for(let j=0;j<12;j++)pen(x,293,x+50*Math.cos(j*pi/6),293+50*Math.sin(j*pi/6),'#769aa8',1.2);dot(x,293,6,teal)}
      stroke([[100,293],[147,210],[184,293],[100,293],[147,210],[221,210],[184,293],[221,210],[251,293]],teal,6);pen(132,207,157,207,ink,7);pen(221,210,214,174,ink);pen(214,174,241,174,ink,7)
      if(beat===1){dot(74,337,14,rose);pen(75,336,111,371,amber,8)}else if(beat===2){child(101,125);child(257,125,1)}
    } else if(i===10){
      child(94,232);child(255,232,1);rect(beat===1?138:42,118,172,81,22,paper)
      text(['…','What helps?','Just listen.'][beat],beat===1?224:128,159,ink,23,'center');oval(175,314,25,38,'#b86935');pen(175,315,175,234,ink,8);pen(146,242,216,339,'#895038',4)
    } else if(i===11){
      oval(104,305,82,24,'#8743382f');oval(115,293,73,29,shade(65,276,52,43,'#ff6954','#ba292d'))
      for(let j=0;j<11;j++)dot(69+Math.cos(j*2.4)*39,284+Math.sin(j*2.4)*41,2+j%4,rose)
      filled([[45,245],[53,185],[67,192],[79,178],[98,206],[117,185],[121,242],[116,261],[49,261]],'#d1eeffb3')
      filled([[52,232],[70,235],[87,225],[113,230],[114,256],[54,256]],rose)
      for(let j=0;j<4;j++)filled([[66+j*28,269],[72+j*28,249],[79+j*28,272]],'#f7fcff99')
      if(beat===1){
        const x=246,y=177
        stroke([[x+14,y+24],[x+45,y+5],[x+42,y-22],[x+31,y-18]],'#665168',11)
        oval(x,y+19,39,20,'#675066');dot(x-32,y,22,'#675066')
        for(const k of [-1,1]){const a=x-32+k*12;filled([[a-7,y-11],[a+7,y-11],[a+k*3,y-31]],'#675066');dot(a-k*5,y,3,'#fde391');pen(x+k*23,y+25,x+k*25,y+41,'#675066',9)}
      }
      for(let j=0;j<beat*3;j++){
        const x=144+j*26,y=292-j*18+j%2*21;dot(x,y,7,rose);for(let k=-1;k<2;k++)dot(x+k*6,y-10+Math.abs(k)*2,3,rose)
      }
      if(beat===2){pen(210,161,210,225,ink,9);pen(306,161,306,225,ink,9);pen(198,160,318,160,ink,14)}
    } else if(i===12){
      const fog=beat===1
      rect(24,88,304,306,0,grad(fog?'#a2b6cf':'#669fd7','#ffefcc'))
      soft(111,157,94,'#ffe99fc4','#ffffff00');dot(111,157,20,'#fffad7')
      for(let k=0;k<3;k++){
        const skyline=Array.from({length:102},(_,j)=>[22+3.1*j,198+58*k+22*Math.sin(.058*j+2.3*k)+18*Math.cos(.14*j-2*k)+3*Math.cos(.56*j)])
        filled([...skyline,[340,401],[20,401]],['#a4bdcf','#578199','#27495e'][k])
      }
      const ridge=[[16,368],[63,262],[110,245],[148,175],[166,178],[211,112],[234,153],[254,166],[286,248],[331,274],[351,404],[16,404]]
      filled(ridge,shade(170,110,25,280,'#416b92','#152f44'))
      filled([[20,360],[63,262],[110,245],[148,175],[166,178],[211,112],[201,168],[166,209],[174,234],[135,279],[124,315]],'#88b1bc')
      filled([[148,175],[166,178],[211,112],[239,159],[254,166],[267,203],[227,169],[241,212],[204,156],[198,174],[192,168],[165,194]],'#fff5dd')
      filled([[211,112],[233,151],[219,143],[237,169],[215,152]],'#a5c2dd')
      for(let j=0;j<22;j++){
        const x=139+6*j,y=193+22*Math.cos(j*3)+26*Math.abs(j-11)/11
        pen(x,y,x+7*(j<10?-1:1),y+13+j%5*6,'#c7d8db5c',1+j%2)
      }
      filled([[24,324],[117,259],[177,233],[215,218],[209,266],[338,300],[338,398],[24,398]],shade(0,220,0,170,'#529886','#153e48'))
      for(let j=0;j<73;j++){
        const x=27+j*57%300,y=309+j*29%89,r=2+j%5
        oval(x,y,r*1.55,r,'#94bb938a',-.61)
      }
      const trail=[[35,388],[127,364],[213,337],[176,317],[120,287],[204,245],[184,220],[197,197],[194,168]]
      for(let j=0;j<trail.length-1;j++)stroke(trail.slice(j,j+2),'#f9ce8d',16-j*1.65)
      for(let j=0;j<3;j++){
        const [x,y]=[[57,346],[278,297],[237,345]][j]
        for(let k=0;k<3;k++)filled([[x,y-72+17*k],[x-17-4*k,y-32+15*k],[x+17+4*k,y-32+15*k]],k===1?'#295554':'#194446')
      }
      pen(190,205,190,165,'#714636',5);filled([[176,165],[208,165],[217,174],[208,183],[176,183]],'#f8bd55')
      if(beat){
        for(let j=0;j<50;j++){
          const x=28+j*57%307+waves*3,y=97+j*41%117
          soft(x,y,34+j%4*15,fog?'#eaedf6ef':'#dceaf3df','#eaf5ff00')
        }
        if(fog)rect(24,88,304,174,0,shade(0,166,0,94,'#d5e2ebba','#d5e2eb00'))
      }
      if(beat===2){
        stroke([[207,204],[211,244],[153,244]],paper,7);filled([[133,244],[157,229],[157,259]],paper)
        child(180,262,0,'wave');child(125,282,1)
      }else if(fog){child(123,198,1);child(174,210,0)}
      else{child(141,267,1);child(199,250,0);pen(211,112,211,94,ink,2);filled([[211,95],[233,99],[211,105]],rose)}
    } else if(i===13){
      rect(24,88,304,306,0,'#c8e5d1')
      for(let k=0;k<5;k++){
        for(let j=0;j<5;j++)rect(54+k*64,104+j*63,39,34,3,(k+j)%3?'#b2c7c8':'#8bb6a6')
        pen(43+k*64,90,43+k*64,394,paper,10);pen(24,94+k*62,328,94+k*62,paper,9)
      }
      const flood=[[15,204],[95,218],[131,254],[205,250],[234,264]]
      stroke(flood,'#94d5ed',52);stroke(flood,shade(30,180,159,108,'#41a9dc','#4888c9'),43)
      for(let k=0;k<19;k++){
        const x=31+k*11,y=205+(x<92?(x-15)*.18:x<131?14+x-95:48)+7*Math.sin(k*8+phase*.8)
        pen(x,y,x+7,y,'#b9efff',2)
      }
      house(209,149,plum);house(89,303,rose)
      for(const [x,y] of [[147,124],[37,295],[163,306],[298,149],[292,235],[231,366]]){
        oval(x+3,y+5,12,10,'#24674b38');dot(x,y,11,'#48916c');dot(x-3,y-4,8,'#73ba73')
      }
      if(beat){
        const detour=[[91,369],[107,375],[171,375],[171,342],[299,342],[299,218],[209,218]]
        stroke(detour,paper,15);stroke(detour,'#096b58',8)
        for(const [x,y] of [[203,342],[299,274]])dot(x,y,3,'#d5fff3')
        stroke([[220,209],[209,218],[220,227]],'#096b58',6)
        if(beat===2){dot(209,218,15,paper);dot(209,218,10,amber);stroke([[204,218],[208,222],[216,214]],ink,2.8)}
      }
    } else if(i===14){
      flower(81,245,rose);flower(275,210,plum)
      for(let k=0;k<9;k++)if(beat<2||k<3||k>5)rect(34+k*32,259,25,112,5,'#ac795a')
      if(beat===0){pen(138,228,193,296,ink,8);oval(136,226,15,24,teal,-.65)}else{child(142,189);child(217,189,1)}
    } else if(i===15){
      for(let j=0;j<2;j++){
        const x=50+j*137;rect(x,160,114,167,12,'#935735');text('AB'[j],x+57,355,ink,24,'center')
        for(let k=0;k<10;k++){const a=x+22+(k%3)*34,b=187+Math.floor(k/3)*39;oval(a,b,9,6,amber,.4);if(!j&&beat===2&&k<8){pen(a,b,a,b-17,teal,3);oval(a+6,b-16,10,6,'#84ed81',-.6)}}
      }
      if(beat===1)for(let j=0;j<5;j++)oval(69+j*19,119+j%2*19,5,10,blue)
    } else if(i===16){
      if(!beat)stroke([[131,149],[83,178],[53,247],[104,267],[122,234],[122,344],[235,344],[235,234],[254,267],[301,247],[270,178],[219,149],[200,173],[154,173]],blue,1,true)
      else{rect(85,131,182,227,6,paper);if(beat===1){for(let j=0;j<80;j++){const x=96+j*43%132,y=145+j*71%189;pen(x,y,x+25,y+Math.sin(j)*10,j%2?teal:amber,2)}}else for(let j=0;j<6;j++)pen(105,173+j*26,222+j%3*13,173+j*26,ink,3)}
    } else if(i===17){
      const planet=(x,y,r,colors)=>{
        const g=c.createRadialGradient(x-r*.48,y-r*.44,1,x,y,r)
        colors.forEach((col,j)=>g.addColorStop(j/(colors.length-1),col));dot(x,y,r,g)
      }
      planet(92,177,52,['#6ae4d7','#367be4','#082969','#081435'])
      if(view.globe)view.globe(c,{cx:92,cy:177,r:52,heading:1.74+.56*t,pitch:.18,latitude:.24,illumination:true,clouds:true})
      else for(let k=0;k<12;k++)oval(76+k*2,154+k*3,15-4*Math.sin(k),5,'#92c99ab0',-.45)
      planet(246,304,65,['#fff1c7','#ea8556','#c6533e','#9e3834','#6a2a30','#321e41'])
      for(let j=0;j<82;j++){
        const a=j*2.4,r=56*Math.sqrt(j/82),x=246+Math.cos(a)*r,y=304+Math.sin(a)*r
        oval(x,y,1+j%7,1+j%3,j%2?'#5f192822':'#ffe2bf32',-.4)
      }
      oval(223,261,15,5,'#ffe5d48f',-.5);c.setLineDash([4,5]);pen(92,177,246,304,'#ffffffca',2);c.setLineDash([])
      const d=1-Math.abs(1-t*2),x=92+154*d,y=177+127*d
      dot(x,y,16,amber+'47');dot(x,y,8,amber);dot(x,y,3,paper);text(`12:${String(Math.round(t*16)).padStart(2,'0')}`,278,117,paper,22,'center')
    } else {
      rain(16);stroke([[39,197],[175,151],[308,197]],ink,10);pen(63,194,63,359,ink,8)
      if(beat) {rect(112,260,145,80,20,beat===1?teal:rose);oval(184,263,73,19,paper);pen(141,196,164,246+waves*10,ink,6);pen(233,198,211,247-waves*10,ink,6)}
      for(let j=0;j<5;j++)dot(117+j*36,369,[6,13,6,6,13][j],beat===2?plum:blue)
    }
    // A common light direction and paper grain tie each illustration together.
    rect(24,88,304,306,0,shade(50,90,212,291,'#fff7e620','#0825450d'))
    for(let k=1;k<=175;k++){const v=Math.sin(k*54.324)*11631,u=Math.sin(k*91.53)*9283;dot(25+(u-Math.floor(u))*302,89+(v-Math.floor(v))*303,.64,k%2?'#05163411':'#ffffff38')}
    c.restore()
    if(view.match)return `看图选句 · 已完成 ${[0,1,2].filter(k=>view.matched&(1<<k)).length} / 3`
    const [clue,gloss]=hints[beat].split('｜'),missing=view.hide&&!view.solved?.includes(beat)
    const state=view.seeking?'请根据问题点选支持判断的原句':missing?`第 ${beat+1} 幕 · ${gloss} · 请还原原文`:`第 ${beat+1} 幕 · ${clue} · ${gloss}`
    if(view.modelOnly)return state
    paragraph.forEach((sentence,j)=>{
      const y=88+j*137,active=beat===j
      if(active)rect(348,y,530,126,16,'#f2f7fd')
      if(j>0)pen(368,y-5,859,y-5,'#ecf0f5',1)
      text('0'+(j+1),377,y+63,active?base:'#899bae',17,'center',600)
      c.font='500 23px "Segoe UI",sans-serif'
      const lines=[]; let line=''
      const key=hints[j].split('｜')[0],mark=sentence.search(new RegExp('\\b'+key+'\\b','i'))
      if(view.hide&&mark>=0&&!(view.solved||[]).includes(j))sentence=sentence.slice(0,mark)+'_______'+sentence.slice(mark+key.length)
      for(const w of sentence.split(' ')){
        const next=line?`${line} ${w}`:w
        if(c.measureText(next).width>445){lines.push(line);line=w}else line=next
      }
      lines.push(line)
      let index=0
      lines.forEach((l,k)=>{
        const cy=y+63+(k-(lines.length-1)/2)*31
        if(active&&!view.seeking&&mark>=0&&(!view.hide||view.solved?.includes(j))){
          const left=Math.max(0,mark-index),right=Math.min(l.length,mark+key.length-index)
          if(right>left){
            const x=406+c.measureText(l.slice(0,left)).width
            rect(x-2,cy-13,c.measureText(l.slice(left,right)).width+4,27,5,'#ffecac')
          }
        }
        text(l,406,cy,active?ink:muted,23,'left',500);index+=l.length+1
      })
    })
    rect(24,408,304,80,17,paper)
    if(view.seeking){
      text('找出原文证据',176,432,base,21,'center');text('直接点选句子',176,464,ink,20,'center')
    }else if(missing){
      text('选择缺少的词组',176,432,base,20,'center');text(gloss,176,464,ink,20,'center')
    }else{text(clue,176,432,base,22,'center');text(gloss,176,464,ink,20,'center')}
    return state
  }
  draw.titles=stories.map(story=>story[1])
  window.OrbitSubject('english',rows,draw)
})()
