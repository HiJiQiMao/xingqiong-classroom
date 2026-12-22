// Verify document wiring without a browser, external DOM or network access.
// Run with node tests/team-b-preview.cjs and a host installation of @napi-rs/canvas.
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const vm=require('node:vm')
function run(path='docs/team-b-preview.html'){
  const {createCanvas}=require('@napi-rs/canvas')
  const html=readFileSync(path,'utf8'), listeners={},nodes={},animations=new Map()
  let next=0,now=0,narrow=false,width=900,resize
  class Element {
    constructor(tag){
      this.tag=tag;this.children=[];this.dataset={};this.attrs={};this.style={setProperty(k,v){this[k]=v}};this.value='';this.textContent=''
      const set=new Set()
      this.classList={toggle:(name,on=!set.has(name))=>{if(on)set.add(name);else set.delete(name);return on},contains:name=>set.has(name)}
    }
    getContext(){return share.getContext('2d')}
    get childElementCount(){return this.children.length}
    append(...args){this.children.push(...args)}
    replaceChildren(...args){this.children=args}
    setAttribute(k,v){this.attrs[k]=v}
    addEventListener(k,f){this['on'+k]=f}
    click(){if(!this.disabled)this.onclick()}
    querySelector(selector){return this.children.find(el=>el.attrs?.['aria-current']==='true')}
    getBoundingClientRect(){
      if(this.tag==='canvas'&&!this.style['--frame-ratio'])return {width:321,height:178,left:0,top:0}
      const [w,h]=(this.style['--frame-ratio']||'900 / 520').split(' / ').map(Number)
      return {width,height:width*h/w,left:0,top:0}
    }
    focus(){document.activeElement=this} scrollIntoView(){} setPointerCapture(){}
  }
  for(const [,tag,id] of html.matchAll(/<(\w+)[^>]*\sid="([^"]+)"/g))nodes[id]=new Element(tag)
  const markup=html.slice(0,html.indexOf('<script>'))
  const ids=Array.from(markup.matchAll(/\sid="([^"]+)"/g),m=>m[1])
  assert.equal(ids.length,new Set(ids).size,'Duplicate element id')
  for(const [,list] of markup.matchAll(/\s(?:aria-(?:describedby|labelledby|controls)|for)="([^"]+)"/g)){
    for(const id of list.split(' '))assert(nodes[id],`Unknown labelled element ${id}`)
  }
  assert.match(markup,/connect-src 'none'/)
  assert.match(markup,/\[hidden\]\{display:none!important\}/)
  const document={body:new Element('body'),documentElement:new Element('html'),addEventListener:(k,fn)=>listeners[k]=fn,
    createElement:tag=>new Element(tag),createTextNode:s=>s,getElementById:id=>{assert(nodes[id],`missing element ${id}`);return nodes[id]}}
  const share=createCanvas(1024,760),canvas=createCanvas(900,520),board=nodes.board
  board.getContext=()=>canvas.getContext('2d');nodes.speed.value='1'
  const env={document,location:{hash:''},matchMedia:query=>({get matches(){return query.includes('830')&&narrow}}),ResizeObserver:class{constructor(f){resize=f}observe(){}},devicePixelRatio:1,
    addEventListener:(k,fn)=>listeners[k]=fn,scrollTo(){},requestAnimationFrame:fn=>{animations.set(++next,fn);return next},
    cancelAnimationFrame:id=>animations.delete(id),performance:{now:()=>now}}
  env.window=env;vm.createContext(env)
  for(const [,src,body] of html.matchAll(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g)){
    if(src&&src!=='team-b-earth.js')assert(/^\.\.\/public\/subjects\/\w+\.js$/.test(src))
    vm.runInContext(src?readFileSync(join('docs',src),'utf8'):body,env,{filename:src||'team-b-preview.html',timeout:3000})
  }
  const modules=vm.runInContext('modules',env)
  assert.equal(nodes.subjects.childElementCount,4)
  assert.equal(nodes.landing.hidden,false);assert.equal(nodes.lesson.hidden,true)
  assert.equal(nodes['shelf-grid'].childElementCount,12)
  assert(nodes['shelf-grid'].children[0].children[0].children[0].width>=648,'fallback must paint without IntersectionObserver')
  let observer
  env.IntersectionObserver=class {
    constructor(callback,options){observer=this;this.callback=callback;this.targets=[];assert.equal(options.rootMargin,'550px 0px')}
    observe(canvas){this.targets.push(canvas)}
    disconnect(){this.disconnected=true}
    show(target,isIntersecting){this.callback([{target,isIntersecting}])}
  }
  nodes.shelves.children[1].click();assert.equal(nodes['shelf-count'].textContent,'67 节')
  const stale=observer,oldImage=stale.targets[0]
  stale.show(oldImage,true);assert.equal(animations.size,1)
  nodes.shelves.children[6].click();assert(stale.disconnected);assert.equal(animations.size,0)
  stale.show(oldImage,true);assert.equal(animations.size,0)
  assert.equal(observer.targets.length,12)
  const image=observer.targets[0],tick=()=>{const [k,f]=animations.entries().next().value;animations.delete(k);f(now+=17)}
  assert.equal(image.width,1);observer.show(image,true);tick();assert(image.width>=648)
  observer.show(image,false);assert.equal(image.width,1);observer.show(image,true);tick();assert(image.width>=648)
  assert.equal(observer.targets[1].width,1);assert.equal(nodes['shelf-count'].textContent,'147 节')
  const firstItem=nodes['shelf-grid'].children[0]
  nodes.more.click();assert.equal(nodes['shelf-grid'].childElementCount,24);assert.equal(nodes['shelf-grid'].children[0],firstItem)
  assert.equal(observer.targets.length,24);assert.equal(observer.targets[0],image)
  const searchFor=q=>{nodes.discover.value=q;nodes.discover.oninput();return nodes['shelf-grid'].children.map(n=>n.children[1].textContent)}
  const carbon=searchFor('co2');assert(carbon.includes('瓶壁凹下去的原因'));assert.deepEqual(carbon,searchFor('CO₂'))
  assert(!searchFor('O₂').includes('瓶壁凹下去的原因'));assert(searchFor('电解 H₂O').includes('水中藏着几份气体'))
  assert(searchFor('数学　勾股定理').includes('把斜边放进方框'));assert(searchFor('二次函数').includes('抛物线搬家记'))
  assert(searchFor('厄尔尼诺').includes('太平洋的暖水向哪走'));assert.equal(searchFor('没有这堂课').length,0)
  nodes.discover.value='a slow reply';nodes.discover.oninput();assert.equal(nodes['shelf-grid'].childElementCount,1)
  nodes.discover.value='火星车';nodes.discover.oninput();assert.equal(nodes['shelf-grid'].childElementCount,1)
  nodes.hero.click();assert.equal(env.location.hash,'#geoPlus/3');listeners.hashchange();assert(nodes.landing.hidden);assert.equal(nodes.control.value,250);assert.match(nodes.status.textContent,/23.4°N/)
  nodes.control.oninput({target:{valueAsNumber:250}});nodes.exam.open=true
  nodes.back.click();listeners.hashchange();assert(!nodes.landing.hidden);nodes.resume.click();listeners.hashchange();assert.equal(nodes.name.textContent,'谁能等到太阳当头')
  assert.equal(nodes.control.value,250);assert(nodes.exam.open)
  const open=(key,id)=>{env.location.hash=`#${key}/${id+1}`;listeners.hashchange()}
  const go=(key,id)=>{open(key,id);nodes.reset.click()} // isolated exercise, after testing restoration separately
  open('math',3);nodes.control.oninput({target:{valueAsNumber:667}});nodes.exam.open=true
  open('english',12);assert(!nodes.exam.open);open('math',3);assert.equal(nodes.control.value,667);assert(nodes.exam.open)
  nodes.exam.open=false
  const slide=v=>nodes.control.oninput({target:{valueAsNumber:v*1000}})
  const coverEvent=x=>({isPrimary:true,button:0,pointerId:2,clientX:x,clientY:105})
  nodes.back.click();listeners.hashchange();nodes.discover.value='';nodes.discover.oninput()
  for(const [n,hash,value] of [[1,'#chem/59',20],[2,'#math/2',230],[3,'#geoPlus/7',70],[4,'#chem/56',670],[5,'#english/4',500],[0,'#geoPlus/3',250]]){
    nodes.shelves.children[n].click();const hero=nodes.hero
    hero.onpointerdown(coverEvent(450));hero.onpointermove(coverEvent(200));hero.onpointerup(coverEvent(200))
    hero.onclick({detail:1});assert.equal(env.location.hash,'#home','drag accidentally entered course')
    hero.onkeydown({key:'ArrowRight',preventDefault(){}});hero.onkeydown({key:'ArrowLeft',preventDefault(){}})
    hero.onclick({detail:0});assert.equal(env.location.hash,hash);listeners.hashchange();assert.equal(nodes.control.value,value)
    if(n===2)assert.match(nodes.status.textContent,/1\/6/)
    nodes.back.click();listeners.hashchange();assert(!nodes.landing.hidden)
  }
  let lessons=0
  for(const [key,{rows}] of modules){
    for(const [i,r] of rows.entries()){
      go(key,i);lessons++
      assert.equal(nodes.name.textContent,r[0]);assert.equal(nodes.variable.textContent,r[8]);assert.equal(nodes.quiz.textContent,r[4]);assert.equal(nodes.reason.textContent,r[3]);assert.equal(nodes.explain.open,false)
      assert.equal(nodes.options.childElementCount,3);assert.equal(nodes.control.value,0);assert.equal(animations.size,0)
      const options=nodes.options.children.map(n=>n.children[1])
      assert.deepEqual(options.toSorted(),r.slice(5,8).join('|').split('|').toSorted())
      const wrong=options.indexOf(r[6]),correct=options.indexOf(r[5])
      nodes.options.children[wrong].click();assert.equal(nodes.options.children[wrong].className,'incorrect')
      nodes.options.children[correct].click();assert.equal(nodes.options.children[correct].className,'correct');assert(nodes.explain.open)
      const states=new Set()
      for (const v of [0,.5,1]){slide(v);states.add(nodes.status.textContent)}
      assert(states.size>=2,`${key} ${i} slider did not change readout`)
      if(key==='math'){nodes.challenge.children[2].click();assert.equal(nodes.challenge.children[2].attrs['aria-pressed'],'true');nodes.challenge.children[1].click()}
      nodes.pin.click();assert.equal(nodes.snapshot.childElementCount,2)
      if(i===0){
        nodes.split.click();assert(!nodes.reference.hidden);assert(nodes.frame.classList.contains('paired'))
        const saved=nodes.reference.attrs['aria-label'];slide(.5);assert.equal(saved,nodes.reference.attrs['aria-label'])
        listeners.keydown({key:'Escape'});assert(nodes.reference.hidden);assert(!nodes.frame.classList.contains('paired'))
      }
      nodes.reset.click();assert.equal(nodes.control.value,0)
      nodes.snapshot.children[1].children[0].click();assert.equal(nodes.control.value,1000)
      nodes.snapshot.children[1].children[1].click();assert.equal(nodes.snapshot.childElementCount,0)
      nodes.zoom200.click();assert(nodes.frame.classList.contains('zoom'));listeners.keydown({key:'Escape'});assert(!nodes.frame.classList.contains('zoom'))
      if(key==='english'){assert.equal(nodes['active-data'].childElementCount,4);nodes['active-data'].children[2].click();assert.equal(nodes.control.value,500)}
      nodes.reset.click()
      for(const b of nodes.viewbar.children){
        if(b.tag==='button')b.click()
        else {assert.equal(b.tag,'label');b.children[1].oninput({target:{valueAsNumber:.5}})}
      }
      nodes.play.click();assert.equal(animations.size,1)
      for(const [n,fn] of animations){animations.delete(n);fn(now+=17);break}
      assert.equal(animations.size,1)
    }
  }
  for(const [key,id,count] of [['english',17,3],['chem',0,3],['chem',20,4],['chem',48,7],['chem',87,2],['chem',90,3],['math',0,9],['math',4,17],['math',7,13],['math',11,7]]){
    go(key,id);assert(nodes.reduce.disabled)
    const visited=new Set([nodes.status.textContent])
    for(let n=1;n<count;n++){
      assert(!nodes.increase.disabled);nodes.increase.click();visited.add(nodes.status.textContent)
    }
    assert.equal(visited.size,count,`${key}/${id} cannot reach all stops`);assert(nodes.increase.disabled)
    for(let n=1;n<count;n++)nodes.control.onkeydown({key:'ArrowLeft',preventDefault(){}})
    assert.equal(nodes.control.value,0);assert(nodes.reduce.disabled)
  }
  // At each non-default step make sure the rounded slider value really changes the lesson.
  for(const [key,{rows}] of modules){
    for(let i=0;i<rows.length;i++){
      if(key==='english')continue
      go(key,i);const values=new Set([nodes.status.textContent]);nodes.increase.click()
      if(nodes.control.value===10)continue
      let count=1
      while(true){
        assert(count<=180,`${key}/${i} runaway step count`)
        assert(!values.has(nodes.status.textContent),`${key}/${i} repeated readout after step ${count}`)
        values.add(nodes.status.textContent)
        if(nodes.increase.disabled)break
        count++;nodes.increase.click()
      }
      assert.equal(nodes.control.value,1000)
    }
  }
  go('english',0);slide(.32);assert(nodes.reduce.disabled);nodes.increase.click();assert.equal(nodes.control.value,500)
  go('chem',91);slide(.61);nodes.increase.click();assert.match(nodes.status.textContent,/分杯有盐桥/)
  assert.equal(lessons,147);go('math',1);assert.equal(animations.size,0)
  // Point fixtures use the subject's full drawing coordinates. Convert them into
  // the CSS box of the current model, just as a pointer on a real screen would.
  const pointer=(x,y)=>{
    const bounds=board.getBoundingClientRect(),[w,h]=board.dataset.aspect.split('/').map(Number)
    const [left,top]=w===606?[0,53]:w===870?[15,73]:w===304?[24,88]:[0,0]
    return {isPrimary:true,pointerId:1,button:0,clientX:(x-left)*bounds.width/w,clientY:(y-top)*bounds.height/h}
  }
  assert(nodes.settings.hidden);nodes.display.click();assert.equal(nodes.display.attrs['aria-expanded'],'true');assert(!nodes['camera-tools'].hidden)
  const take=canvas.toBuffer('image/png');nodes['camera-tools'].children[1].click();assert(!take.equals(canvas.toBuffer('image/png')))
  nodes['camera-tools'].children[2].click();nodes.zoom200.click();assert.equal(nodes['display-hint'].textContent,'2×')
  listeners.keydown({key:'Escape'});assert.equal(nodes['display-hint'].textContent,'');assert(!nodes.settings.hidden)
  listeners.keydown({key:'Escape'});assert(nodes.settings.hidden);assert.equal(nodes.display.attrs['aria-expanded'],'false')
  const before=canvas.toBuffer('image/png');board.onpointerdown(pointer(200,200));board.onpointermove(pointer(251,188));board.onpointermove(pointer(341,148));assert.equal(animations.size,1);board.onpointerup(pointer(341,148));assert(!before.equals(canvas.toBuffer('image/png')))
  function tap(x,y){board.onpointerdown(pointer(x,y));board.onpointerup(pointer(x,y))}
  go('math',1);const faces=[];modules.get('math').draw(canvas.getContext('2d'),1,0,0,{targets:faces})
  const face=faces.find(a=>a.label==='B');tap(...[0,1].map(k=>face.p.reduce((sum,p)=>sum+p[k]/4,0)));assert.match(nodes.status.textContent,/B 面的对面 D/)
  const tool=title=>nodes.viewbar.children.find(b=>b.textContent===title).click()
  tool('我来找对面');tool('A');tool('B');assert(!nodes.status.textContent.includes('已达成'));tool('C');assert(nodes.status.textContent.includes('已达成'))
  tool('骰子点数');assert.match(nodes.status.textContent,/1\/6/)
  go('math',0);tap(126,373);assert.match(nodes.status.textContent,/已达成/);tap(180,255);assert.match(nodes.status.textContent,/总位移 .* = −4/)
  go('math',11);tool('同乘 2');board.onpointerdown(pointer(240,327));board.onpointermove(pointer(360,327));board.onpointerup(pointer(360,327));assert.match(nodes.status.textContent,/2 > −4/)
  board.onpointerdown(pointer(180,327));board.onpointermove(pointer(420,327));board.onpointerup(pointer(420,327));assert.match(nodes.status.textContent,/−2 < 4/)
  go('math',4);slide(.875);tool('取点读数');tap(376,116);assert.match(nodes.status.textContent,/x 2 .*y 4/);assert.equal(nodes.control.value,875)
  go('math',7);slide(.5);tool('取点读数');tap(224,210);assert.match(nodes.status.textContent,/x −2 .*y 4/)
  go('math',9);tool('取点读数');tap(274,333);assert.match(nodes.status.textContent,/x −1 .*y −6/);tool('向右取点');assert.match(nodes.status.textContent,/x 1 .*y 6/);tool('结束取点')
  go('math',6);tool('120°');slide(.77);assert.match(nodes.status.textContent,/60°/);tap(300,115);assert.match(nodes.status.textContent,/已达成/)
  go('math',3);slide(.17);assert(nodes.frame.classList.contains('bench'))
  const proof=nodes['active-data'].children[5]
  assert.equal(proof.children.length,3);proof.children[2].click();assert.match(nodes.status.textContent,/两个正方形面积和.*58/)
  proof.children[0].click();assert.equal(proof.children[0].attrs['aria-pressed'],'true')
  nodes.viewbar.children[3].children[1].oninput({target:{valueAsNumber:1}});assert.match(nodes.status.textContent,/两个正方形面积和.*58/)
  tool('自己拼图');assert.match(nodes.status.textContent,/0 \/ 3/)
  const tray=modules.get('math').draw.trayGeometry(.167),[A,B,C]=tray.slots
  tap(477,139);tap(A.x,A.y);assert.match(nodes['active-data'].children[3].textContent,/不吻合/);assert.match(nodes.status.textContent,/0 \/ 3/)
  tap(C.x,C.y);assert.match(nodes.status.textContent,/1 \/ 3/)
  board.onpointerdown(pointer(477,250));board.onpointermove(pointer(B.x,B.y));board.onpointerup(pointer(B.x,B.y))
  assert.match(nodes.status.textContent,/2 \/ 3/);nodes.pin.click()
  for(const key of ['3','a'])board.onkeydown({key,preventDefault(){}})
  assert.match(nodes.status.textContent,/9 \+ 49 = 58.*已达成/)
  slide(.5);assert.match(nodes.status.textContent,/25 \+ 25 = 50/)
  nodes.snapshot.children[1].children[0].click();assert.match(nodes.status.textContent,/2 \/ 3/)
  tool('3');tool('放入 A');assert.match(nodes.status.textContent,/已达成/)
  tool('换序再拼');assert.match(nodes.status.textContent,/0 \/ 3/);tool('回到证明')
  nodes.snapshot.children[1].children[1].click()
  go('math',2);tap(264,273);assert.match(nodes.status.textContent,/已达成/)
  go('math',8);tap(420,382);assert.match(nodes.status.textContent,/已达成/);tap(420,382);assert.match(nodes.status.textContent,/1 块/)
  nodes.reset.click();nodes.viewbar.children.find(b=>b.textContent==='自由拼放').click()
  tap(420,382);assert.match(nodes.status.textContent,/还缺的小方块 8 块/)
  board.onpointerdown(pointer(319,287));board.onpointermove(pointer(421,287));board.onpointerup(pointer(421,287))
  assert.match(nodes.status.textContent,/还缺的小方块 5 块/);nodes.pin.click();tap(420,382);assert.match(nodes.status.textContent,/还缺的小方块 6 块/)
  nodes.snapshot.children[1].children[0].click();tap(420,382);assert.match(nodes.status.textContent,/还缺的小方块 6 块/)
  nodes.snapshot.children[1].children[1].click();slide(1);assert.match(nodes.status.textContent,/已达成/)
  go('math',10);slide(.5);tool('沿弧测量');assert.match(nodes.status.textContent,/3π.*90°/)
  const outline=[];modules.get('math').draw(canvas.getContext('2d'),10,.5,0,{measuring:true,targets:outline})
  const edge=outline.find(q=>q.side==='flat').points
  tap(...edge[30]);assert.match(nodes.status.textContent,/1.5π.*45°/)
  board.onpointerdown(pointer(...edge[30]));board.onpointermove(pointer(...edge[82]));board.onpointerup(pointer(...edge[90]))
  assert.match(nodes.status.textContent,/4.5π.*135°/);tool('整条弧');assert.match(nodes.status.textContent,/6π.*180°/)
  nodes.viewbar.children[3].children[1].oninput({target:{valueAsNumber:1}});assert.match(nodes.status.textContent,/6π.*180°/)
  tool('沿弧测量');assert.match(nodes.status.textContent,/底面周长 6π/)
  go('math',5);nodes.viewbar.children.find(b=>b.textContent==='立体 / 平面').click();tap(261.9,286.6);assert.match(nodes.status.textContent,/7.81/)
  go('chem',20);tap(108,202);nodes.keep.click();assert.match(nodes['compare-step'].textContent,/2 \/ 2/);tap(520,202);assert.match(nodes['compare-step'].textContent,/已完成/);nodes.keep.click();tap(520,202);assert.match(nodes.status.textContent,/铜/)
  const angle=canvas.toBuffer('image/png');board.onpointerdown(pointer(240,218));board.onpointermove(pointer(360,135));board.onpointerup(pointer(360,135))
  assert.match(nodes.status.textContent,/铜/);assert(!angle.equals(canvas.toBuffer('image/png')))
  nodes.viewbar.children[0].click();assert.equal(nodes.viewbar.children[0].attrs['aria-pressed'],'true')
  go('geoPlus',12);tool('200 千米');nodes.keep.click();tool('100 千米');assert.match(nodes['compare-step'].textContent,/已完成/);tool('交换高低压');assert.match(nodes.status.textContent,/4.00 百帕/)
  go('geoPlus',14);tool('北纬 15°');assert.match(nodes.status.textContent,/东北信风/);tool('北纬 75°');assert.match(nodes.status.textContent,/极地东风/)
  go('geoPlus',3);const route=[];modules.get('geoPlus').draw(canvas.getContext('2d'),3,0,0,{targets:route})
  const {a:west,b:east}=route.find(q=>q.kind==='course');board.onpointerdown(pointer(...west));board.onpointermove(pointer(...east));board.onpointerup(pointer(...east));assert.match(nodes.status.textContent,/东部寒流/)
  go('geoPlus',0);tool('出沙 60 份');assert.match(nodes.status.textContent,/冲淤平衡/);tool('出沙 100 份');assert.match(nodes.status.textContent,/净冲刷/)
  go('geoPlus',6);tool('落水洞');assert.match(nodes.status.textContent,/落水洞/);tool('完整山体');tool('地下暗河');assert.match(nodes.status.textContent,/地下暗河/)
  const stream=[];modules.get('geoPlus').draw(canvas.getContext('2d'),6,.5,0,{targets:stream})
  const spring=stream.find(a=>a.t===6/7);tap(spring.x,spring.y);assert.match(nodes.status.textContent,/山脚泉口/)
  go('geoPlus',2);tap(297,244);assert.match(nodes.status.textContent,/所选地点纬度/)
  tool('地面日照');tool('夏至');tool('北纬 30°');tool('正午');assert.match(nodes.status.textContent,/83.4°/)
  const solar=[];modules.get('geoPlus').draw(canvas.getContext('2d'),2,.25,0,{targets:solar,horizon:true})
  const am=solar.find(q=>q.hour===9),pm=solar.find(q=>q.hour===15);tap(am.x,am.y);assert.match(nodes.status.textContent,/09:00/)
  board.onpointerdown(pointer(am.x,am.y));board.onpointermove(pointer(pm.x,pm.y));board.onpointerup(pointer(pm.x,pm.y));assert.match(nodes.status.textContent,/15:00/)
  tool('北纬 75°');assert.match(nodes.status.textContent,/极昼/);tool('冬至');assert.match(nodes.status.textContent,/极夜/)
  tool('播放一天');tick();assert.equal(nodes.control.value,750);tool('暂停观察');tool('返回地球');assert.match(nodes.status.textContent,/75.0°N/)
  go('geoPlus',9);tap(297,244);assert.match(nodes.status.textContent,/所选地点相差/)
  go('chem',65);nodes.search.value='CH₄';nodes.search.oninput();assert(nodes.contents.children.some(b=>b.children[1]==='四条键不在一张纸上'));nodes.search.value='';nodes.search.oninput();tap(320.5,215);assert.match(nodes.status.textContent,/7.00/)
  go('chem',55);slide(.67);const split=nodes.viewbar.children[0].children[1]
  split.oninput({target:{valueAsNumber:0}});assert.match(nodes.status.textContent,/原来的 1 倍/)
  split.oninput({target:{valueAsNumber:.5}});assert.match(nodes.status.textContent,/原来的 3 倍/)
  go('chem',13);tap(309,144);assert.match(nodes.status.textContent,/缺少条件 可燃物/);tap(309,266);assert.match(nodes.status.textContent,/满足条件 3 项/)
  go('chem',10);const beads=[];modules.get('chem').draw(canvas.getContext('2d'),10,0,0,{targets:beads})
  const chosen=beads.filter(q=>q.kind==='gas').at(-1);tap(chosen.x,chosen.y);assert.match(nodes.status.textContent,/追踪/)
  tool('突出选中');slide(1);tool('定值观察');assert.equal(animations.size,1)
  for(let n=0;n<5;n++){const [key,fn]=animations.entries().next().value;animations.delete(key);fn(now+=33);assert.equal(nodes.control.value,1000)}
  tool('暂停观察');assert.equal(animations.size,0);tool('取消标记');assert(!nodes.status.textContent.includes('追踪'))
  go('chem',0);tap(322,394);assert.match(nodes.status.textContent,/约 4 格/);tool('重新合计');assert.match(nodes.status.textContent,/约 5 格/)
  go('chem',1);tap(408,348-16*7.9);assert.match(nodes.status.textContent,/16%/);tool('不漏气');assert.match(nodes.status.textContent,/21%/)
  go('chem',5);tool('转移一半');assert.match(nodes.status.textContent,/72 份.*8 份/)
  go('chem',8);tool('末态');assert.match(nodes.status.textContent,/4 个.*16 个/)
  go('chem',90);tap(384,170);assert.match(nodes.status.textContent,/1 \/ 1 组/);nodes.keep.click();tool('混合样本');assert.match(nodes.status.textContent,/0 \/ 3 组/)
  tap(249,180);tap(249,180);assert.match(nodes.status.textContent,/1 \/ 3 组/);tool('中间谱线');tap(517,260);assert.match(nodes['compare-step'].textContent,/已完成/)
  tool('清除标注');assert.match(nodes.status.textContent,/0 \/ 3 组/);tool('钾');assert.match(nodes.status.textContent,/0 \/ 2 组/)
  go('chem',88);tool('水柱上升');assert.match(nodes.status.textContent,/易溶/);nodes.keep.click();tool('溶液显色');assert.match(nodes.status.textContent,/呈碱性/);assert.match(nodes['compare-step'].textContent,/已完成/)
  go('chem',49);tap(248,119);assert.match(nodes.status.textContent,/闭合/);tap(248,119);assert.match(nodes.status.textContent,/断开/)
  go('chem',91);tool('分杯');assert.match(nodes.status.textContent,/不能维持/);nodes.keep.click();tool('接入盐桥');assert.match(nodes['compare-step'].textContent,/已完成/)
  go('chem',87);const poles=[];modules.get('chem').draw(canvas.getContext('2d'),87,0,0,{targets:poles})
  const cathode=poles.find(q=>q.kind==='electrode'&&q.side===1);tap(cathode.x,cathode.y);assert.equal(nodes.viewbar.children.find(n=>n.textContent==='阴极').attrs['aria-pressed'],'true')
  tool('食盐水');assert.match(nodes.status.textContent,/阴极生成 氢气/);tool('氯化铜');assert.match(nodes.status.textContent,/阴极生成 铜/)
  go('chem',58);const marks=[];modules.get('chem').draw(canvas.getContext('2d'),58,0,0,{targets:marks})
  for(const {x,y} of marks.filter(a=>[2,4].includes(a.k)))tap(x,y)
  assert.match(nodes.status.textContent,/选中两键的空间夹角 109.5°/);nodes.pin.click();nodes.reset.click()
  assert.doesNotMatch(nodes.status.textContent,/选中两键/);nodes.snapshot.children[1].children[0].click();assert.match(nodes.status.textContent,/选中两键/)
  go('english',0);nodes['active-data'].children[3].click();assert.equal(nodes.control.value,1000)
  for(let i=0;i<20;i++){
    go('english',i);nodes.viewbar.children[1].click();assert(!nodes.evidence.hidden)
    const [,evidence,hint,reason]=modules.get('english').rows[i][13]
    nodes['word-bank'].children[(evidence+1)%3].click();assert.equal(nodes['word-feedback'].textContent,hint)
    nodes['active-data'].children[1+evidence].click();assert(nodes['word-feedback'].textContent.includes(reason))
    nodes.viewbar.children[0].click();assert.equal(nodes.viewbar.children[0].attrs['aria-pressed'],'true');assert(nodes.evidence.hidden);slide(0)
    for(let j=0;j<3;j++){
      const word=modules.get('english').rows[i][12][j][0],bank=nodes['word-bank']
      bank.children.find(b=>b.textContent!==word).click();assert.match(nodes['word-feedback'].textContent,/表示/)
      bank.children.find(b=>b.textContent===word).click()
      if(j<2)bank.children[0].click();else assert.match(nodes['word-feedback'].textContent,/全部还原/)
    }
  }
  for(let i=0;i<20;i++){
    go('english',i);slide(0);tool('看图选句');assert(nodes.frame.classList.contains('matching'))
    const lines=modules.get('english').rows[i][11],block=nodes['active-data']
    for(let j=0;j<3;j++){
      assert.equal(block.childElementCount,4);assert.equal(nodes.control.value,j*500)
      block.children.find(n=>n.children?.[1]===lines[(j+1)%3]).click();assert.match(block.children[0].textContent,/再看看/)
      block.children.find(n=>n.children?.[1]===lines[j]).click();assert.match(block.children[0].textContent,j===2?/全部配对/:/配对正确/)
      if(j===1){nodes.pin.click();nodes.split.click();assert.equal(nodes['reference-data'].childElementCount,4);nodes.split.click()}
      block.children[4].click()
    }
    assert.match(nodes.status.textContent,/已完成 0/);tool('回到故事');assert(!nodes.frame.classList.contains('matching'))
  }
  nodes.search.value='library';nodes.search.oninput();assert(nodes.contents.childElementCount>0);assert(nodes.contents.childElementCount<20)
  nodes.focus.click();assert(document.body.classList.contains('focus'));listeners.keydown({key:'Escape'});assert(!document.body.classList.contains('focus'))
  nodes.folder.click();assert(document.body.classList.contains('folded'));nodes.folder.click();assert(!document.body.classList.contains('folded'))
  narrow=true;width=360;resize()
  const data=nodes['active-data']
  for(const [key,{rows}] of modules)for(const [i,r] of rows.entries()){
    go(key,i);slide(.5);assert(!data.hidden);assert(nodes.frame.classList.contains('condensed'))
    if(key==='english'){
      assert(nodes.frame.classList.contains('story'));assert.equal(data.children.length,4)
      nodes.viewbar.children[1].click();data.children[1+r[13][1]].click();assert(nodes['word-feedback'].textContent.includes(r[13][3]))
      nodes.viewbar.children[0].click();nodes['word-bank'].children[0].click();slide(0)
    }else{
      const metrics=data.children[0].children
      assert(metrics[0].textContent&&metrics[1].textContent,`${key} ${i} empty metric`)
      assert(data.children[3].textContent,`${key} ${i} missing caption`)
    }
    nodes.pin.click();nodes.split.click();assert(!nodes['reference-wrap'].hidden);assert(!nodes['reference-data'].hidden)
    nodes.split.click();assert(nodes['reference-wrap'].hidden);nodes.snapshot.children[1].children[1].click()
  }
  go('math',2);tap(264,273);assert.match(nodes.status.textContent,/已达成/)
  go('math',8);tap(420,382);assert.match(nodes.status.textContent,/已达成/)
  go('geoPlus',2);tap(297,244);assert.match(nodes.status.textContent,/所选地点纬度/);assert.match(data.children[2].textContent,/正午太阳高度/)
  go('chem',58);for(const {x,y} of marks.filter(a=>[2,4].includes(a.k)))tap(x,y)
  assert.match(nodes.status.textContent,/空间夹角 109.5°/)
  nodes.zoom150.click();assert(!data.hidden);assert.equal(board.dataset.aspect,'606/398');nodes.fit.click();assert(!data.hidden)
  width=920;resize();assert(!data.hidden);assert(nodes.frame.classList.contains('bench'));assert.match(nodes.status.textContent,/空间夹角 109.5°/)
  nodes.folder.click();assert(document.body.classList.contains('browse'));assert(nodes.top.inert&&nodes.review.inert)
  const currentTitle=nodes.name.textContent;nodes.subjects.children[0].click();assert.equal(nodes.contents.childElementCount,12);assert.equal(currentTitle,nodes.name.textContent)
  listeners.keydown({key:'Escape'});assert(!document.body.classList.contains('browse'));assert.equal(document.activeElement,nodes.folder);assert(!nodes.top.inert)
  listeners.keydown({key:'/',preventDefault(){}});assert.equal(document.activeElement,nodes.search);nodes.search.value='CH₄';nodes.search.oninput()
  nodes.search.onkeydown({key:'Escape',preventDefault(){},stopPropagation(){}});assert.equal(nodes.search.value,'');assert(document.body.classList.contains('browse'));nodes.close.click()
  nodes.play.click();document.hidden=true;listeners.visibilitychange();assert.equal(animations.size,0)
  console.log('Preview wiring: all 147 courses in 900 and 360 px simulated frames, 441 options, play/reset, orbit drag, sentence selection, search and Escape passed')
}
module.exports=run
if(!process.env.NODE_TEST_CONTEXT&&require.main===module)run(process.argv[2])
