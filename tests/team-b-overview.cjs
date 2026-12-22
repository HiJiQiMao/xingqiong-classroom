// Compose a local overview from the very same scenes used by the teaching page.
const {load,planet}=require('./team-b-gallery.cjs')
const {writeFileSync}=require('node:fs')
const path=require('node:path')
async function render(){
  const {createCanvas}=require('@napi-rs/canvas'),globe=await planet()
  const spec=[
    ['地球与阳光','geoPlus',2,.25,{yaw:-.61},'拖动地球，选点测算正午太阳高度'],
    ['甲烷的空间结构','chem',58,.02,{frame:true,pair:[2,4],pitch:-.31},'选两条键，转动模型测量夹角'],
    ['一张纸的六个面','math',1,.58,{pips:true,yaw:.38},'从展开图折起，找出相对面'],
    ['山体下的暗河','geoPlus',6,.57,{yaw:-.1},'沿地下通道追踪一滴雨'],
    ['两杯之间的盐桥','chem',91,1,{yaw:.13,pitch:.14},'对比盐桥接入前后的电流'],
    ['月光下的访客','english',3,1,{},'看图选句，再到原文里找证据']
  ]
  const W=1560,H=1156,canvas=createCanvas(W*2,H*2),ctx=canvas.getContext('2d')
  ctx.scale(2,2);ctx.fillStyle='white';ctx.fillRect(0,0,W,H)
  function text(str,x,y,size,color,weight=500){
    ctx.font=`${weight} ${size}px "Segoe UI","Microsoft YaHei",sans-serif`;ctx.fillStyle=color;ctx.textBaseline='middle';ctx.fillText(str,x,y)
  }
  text('星穹课堂',60,65,42,'#132439',600);text('互动微课',260,68,24,'#677f97')
  text('数学   /   化学   /   地理拓展   /   英语',1113,66,21,'#3c5e82')
  ctx.fillStyle='#d6e1ea';ctx.fillRect(60,123,W-120,1)
  for(const [index,[name,key,i,t,view,sub]] of spec.entries()){
    const col=index%3,row=Math.floor(index/3),x=60+col*491,y=146+row*467
    const box=key==='english'?[24,88,304,306]:[0,53,606,398],scale=key==='english'?1.015:.748
    ctx.save()
    ctx.translate(x+229-box[2]*scale/2,y+165-box[3]*scale/2);ctx.scale(scale,scale)
    ctx.beginPath();ctx.rect(0,0,box[2],box[3]);ctx.clip();ctx.translate(-box[0],-box[1]);load(key).draw(ctx,i,t,0,{...view,globe,clean:true})
    ctx.restore()
    text('0'+(index+1),x+10,y+358,21,'#0869d5',600);text(name,x+60,y+358,28,'#1c3047',600)
    text(sub,x+60,y+401,20,'#526a82')
  }
  ctx.fillStyle='#d6e1ea';ctx.fillRect(60,H-74,W-120,1)
  text('地球纹理来自 Solar System Scope，按 CC BY 4.0 使用并进行球面投影与光照处理。',60,H-37,16,'#546a7f')
  text('www.solarsystemscope.com/textures/     ·     creativecommons.org/licenses/by/4.0/',866,H-37,16,'#546a7f')
  const dir=process.env.ORBIT_PREVIEW_DIR||'docs',file=path.join(dir,'team-b-课堂画面.png')
  writeFileSync(file,canvas.toBuffer('image/png'));console.log(file)
}
if(!process.env.NODE_TEST_CONTEXT&&require.main===module)render().catch(err=>{console.error(err);process.exitCode=1})
